// Abercrombie & Fitch (U.S.) rules engine (SPEC D-35). Pure, no DOM.
// evaluateAbercrombieReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/abercrombie-us-return-policy.md (AF-Rxx, AFA1, AFI1–AFI10).
// Only the shared date helpers are reused; no other store's rule is applied.
import { isIsoDate, addDays } from "./engine.js";
import { WINDOW_DAYS, VIP_DAYS, HOLIDAY } from "./rules/abercrombie.js";

const notSupported = (id) =>
  ({ status: "not_supported", deadline: null, closedOn: null, reason: { kind: "not_supported", id }, cites: [id], a1: false });
const missing = (fields) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "missing_input", fields }, cites: [], a1: false });
const unclear = (id, text = id) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "policy_ambiguity", id, text }, cites: [id], a1: false });
const ruleNo = (id, text = id) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "rule", id, text }, cites: [id], a1: false });
const closedNoDate = (basis) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "window_closed", basis }, cites: [basis], a1: false });
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// AFI10: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const maxDate = (a, b) => (a > b ? a : b);

// AF-R06 + AFI2: a November 1 – December 31 purchase (any year) → refund through January 31 of the following year.
function holidayUntil(date) {
  const md = date.slice(5);
  if (md >= HOLIDAY.fromMonthDay && md <= HOLIDAY.toMonthDay) return `${Number(date.slice(0, 4)) + 1}-${HOLIDAY.untilMonthDay}`;
  return null;
}

function requirementsFor(action, channel) {
  const reqs = ["AF-R09:proof", "AFI8:condition", "AF-R09:tags"];
  if (channel === "online") reqs.push("AF-R11");
  else reqs.push("AF-R03:store");
  if (action === "exchange" && channel === "online") reqs.push("AF-R10"); // AFI9: online page only
  return reqs;
}

// One action's deadline candidates. Each candidate: { date, holiday } where holiday = the AF-R06 date set it.
// Readings: VIP unknown → 30 and 60 days (AFI5); online holiday → order-date and delivery-date readings (AFI4).
function candidates(action, ctx) {
  const out = [];
  for (const days of ctx.vipDays) {
    const std = addDays(ctx.start, days);
    if (action === "exchange") { out.push({ date: std, holiday: false, days, reading: "std" }); continue; }
    for (const r of ctx.readings) {
      const until = r === "?" ? undefined : holidayUntil(r);
      const opts = until === undefined ? [null, ctx.anyHoliday] : [until]; // unknown order date: holiday or not
      for (const u of opts) {
        const d = u && u > std ? u : std;
        out.push({ date: d, holiday: Boolean(u && u >= std), days, reading: r });
      }
    }
  }
  return out;
}

function unitFor(action, ctx, asOf) {
  const cites = ctx.channel === "online"
    ? [action === "return" ? "AF-R01" : "AF-R02", "AFI1", "AFA1"]
    : [action === "return" ? "AF-R03" : "AF-R04", "AFA1"];
  if (ctx.vip === "yes") cites.push("AF-R05");
  const extra = { requirements: requirementsFor(action, ctx.channel) };
  const cands = candidates(action, ctx);

  // AFI4: holiday readings that give different deadlines (VIP status fixed) → Needs confirmation, no date.
  for (const days of ctx.vipDays) {
    const set = new Set(cands.filter((c) => c.days === days).map((c) => c.date));
    if (set.size > 1) {
      if (!ctx.lowerBound && [...set].every((d) => asOf > d)) return closedNoDate("AFI4");
      return unclear("AFI4");
    }
  }
  const byDays = ctx.vipDays.map((days) => cands.find((c) => c.days === days));
  const first = byDays[0]; // the 30-day (or only) reading
  const make = (c, flags = {}) => {
    const a1 = !c.holiday;
    const cc = [...cites, ...(c.holiday ? ["AF-R06", "AFI2", "AFI3", ...(ctx.channel === "online" ? ["AFI4"] : [])] : [])];
    if (asOf <= c.date) {
      const creditOnly = action === "return" && ctx.vip === "yes" && asOf > addDays(ctx.start, WINDOW_DAYS) && !c.holiday;
      return { status: "eligible", deadline: c.date, closedOn: null, reason: { kind: "rule" }, cites: cc, a1, ...extra,
        ...(action === "return" ? { creditOnly } : {}), ...flags };
    }
    return { status: "not_eligible", deadline: null, closedOn: c.date, reason: { kind: "window_closed" }, cites: cc, a1 };
  };

  // AFI5: VIP status not known → 30-day deadline (with a note) while inside it; Needs confirmation while 60 could apply.
  if (byDays.length > 1) {
    const [c30, c60] = byDays;
    if (asOf <= c30.date) return make(c30, { atLeast: true, vipMayExtend: true, ...(ctx.lowerBound ? { estimateMayExtend: true } : {}) });
    if (asOf <= c60.date || ctx.lowerBound) return missing(ctx.lowerBound && asOf > c60.date ? ["estimatedDeliveryDate"] : ["vip"]);
    return closedNoDate("AFI5");
  }
  // AFI1: only one of the estimated / actual delivery dates → a lower bound; after it, the estimated date is needed.
  if (ctx.lowerBound) {
    if (asOf <= first.date) return make(first, { atLeast: true, estimateMayExtend: true });
    return missing([ctx.missingEstimate ? "estimatedDeliveryDate" : "deliveryDate"]);
  }
  return make(first);
}

export function evaluateAbercrombieItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("AFI10"));

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "original" | "not_original" | "defective" | other
  const condKnown = ["original", "not_original", "defective"].includes(cond);
  // AF-R07 / AFI6–AFI7: final sale (or custom / personalized), with the faulty-merchandise carve-out.
  if (fs === "yes") {
    if (cond === "defective") return both(unclear("AFI7"));
    if (condKnown) return both(ruleNo("AF-R07"));
    return both(missing(["condition"]));
  }
  if (cond === "not_original") return both(ruleNo("AFI8"));
  if (cond === "defective") return both(unclear("AFI8", "AFI8:defective"));

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, vip: receipt.vip, lowerBound: false, missingEstimate: false };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else { ctx.start = receipt.purchaseDate; ctx.readings = [receipt.purchaseDate]; }
  } else if (channel === "online") {
    // AFI1: the later of the estimated and the actual delivery date of the last shipment.
    const actual = ok(receipt.deliveryDate) ? receipt.deliveryDate : null;
    const est = isIsoDate(receipt.estimatedDeliveryDate) ? receipt.estimatedDeliveryDate : null;
    if (!actual && !est) fields.push("deliveryDate");
    else {
      ctx.start = actual && est ? maxDate(actual, est) : (actual ?? est);
      ctx.lowerBound = !(actual && est);
      ctx.missingEstimate = Boolean(actual && !est);
      // AFI4: the holiday rule's "purchased" = the order date or the (delivery) start date.
      ctx.readings = [isIsoDate(receipt.orderDate) ? receipt.orderDate : "?", ctx.start];
      ctx.anyHoliday = holidayUntil(ctx.start) ?? `${Number(ctx.start.slice(0, 4))}-${HOLIDAY.untilMonthDay}`;
    }
  }
  if (fields.length) return both(missing(fields));

  ctx.vipDays = receipt.vip === "yes" ? [VIP_DAYS] : receipt.vip === "no" ? [WINDOW_DAYS] : [WINDOW_DAYS, VIP_DAYS];
  return { return: unitFor("return", ctx, asOf), exchange: unitFor("exchange", ctx, asOf) };
}

export function evaluateAbercrombieReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateAbercrombieItem(receipt, item, asOf) }));
  return { asOf, items };
}
