// Hollister (U.S.) rules engine (SPEC D-41, D-43). Pure, no DOM.
// evaluateHollisterReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/hollister-us-return-policy.md (HCO-Rxx, HA1, HI1–HI12).
// Only the shared date helpers and the policy-free bounds helper are reused; no other store's rule is applied.
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, GOLD_DAYS, HOLIDAY } from "./rules/hollister.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields });
const unclear = (id, text = id) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, [id]);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id, text }, [id]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// HI11: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const NOTE_FOR = { HI1: "estimate", HI6: "gold", HI3: "holiday", HI5: "holiday" };
const PRIORITY = ["HI1", "HI6", "HI3", "HI5"];

// HCO-R05 + HI3: a November 1 – December 31 purchase → January 31 of the following year; verified for 2026 only.
function holidayFor(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(y) };
}

// HI3 / HI5: the possible holiday dates under each reading of "purchased" (null = the holiday rule doesn't apply).
function holidayDimension(readings, start) {
  const opts = new Set();
  let unverified = false, unknownOrder = false;
  const statuses = [];
  for (const r of readings) {
    if (r === "?") { // no order date: it could fall in a holiday season ending before the delivery
      unknownOrder = true;
      const h = holidayFor(start);
      opts.add(""); opts.add(h ? h.until : `${start.slice(0, 4)}-${HOLIDAY.untilMonthDay}`);
      continue;
    }
    const h = holidayFor(r);
    statuses.push(h ? h.until : "");
    if (!h) opts.add("");
    else if (h.verified) opts.add(h.until);
    else { unverified = true; opts.add(""); opts.add(h.until); }
  }
  const options = [...opts].sort().map((o) => o || null);
  if (options.length === 1) return { fixed: options[0] };
  const id = unverified ? "HI3" : "HI5";
  if (unknownOrder && !unverified && new Set(statuses).size <= 1) return { dim: { id: "HI5", kind: "missing", field: "orderDate", options }, untils: options };
  return { dim: { id, kind: "ambiguity", options }, untils: options };
}

function requirementsFor(action, channel) {
  const reqs = ["HCO-R08:proof", "HCO-R08:tags"];
  if (action === "return") reqs.push("HCO-R01:condition");
  if (channel === "online") reqs.push("HCO-R10:usd");
  else reqs.push("HCO-R03:store");
  if (action === "exchange" && channel === "online") reqs.push("HCO-R02:scope"); // HI10
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const dims = [];
  if (ctx.startOpen) dims.push({ id: "HI1", kind: "missing", field: ctx.startOpen, options: [ctx.start, OPEN] });
  if (ctx.days.length > 1) dims.push({ id: "HI6", kind: "missing", field: "gold", options: ctx.days });
  const hol = action === "return" ? holidayDimension(ctx.readings, ctx.start) : { fixed: null };
  if (hol.dim) dims.push(hol.dim);
  const deadlineOf = (c) => {
    if (c.HI1 === OPEN) return OPEN;
    const std = addDays(ctx.start, c.HI6 ?? ctx.days[0]);
    const until = hol.dim ? c[hol.dim.id] : hol.fixed;
    return until && until > std ? until : std;
  };
  const b = bounds(dims, deadlineOf, asOf, PRIORITY);
  const holidayDates = new Set([hol.fixed, ...(hol.untils ?? [])].filter(Boolean));

  const cites = ctx.channel === "online" ? [action === "return" ? "HCO-R01" : "HCO-R02", "HI1", "HA1"] : ["HCO-R03", "HA1"];
  if (ctx.gold === "yes") cites.push("HCO-R04", "HI6");
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && holidayDates.has(date));
  if (byHoliday || (b.atLeast && hol.dim)) cites.push("HCO-R05", "HI3", "HI4", ...(ctx.channel === "online" ? ["HI5"] : []));

  if (b.status === "needs_confirmation") {
    return b.kind === "missing" ? { ...missing(b.fields), cites } : { ...unclear(b.id), cites: [...new Set([...cites, b.id])] };
  }
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cites, b.basis])]);
  }
  // HCO-R04: a Gold return after day 30 gets merchandise credit, unless the holiday refund (HCO-R05) surely covers it.
  const holidayCovers = Boolean(hol.fixed && hol.fixed >= asOf);
  const creditOnly = action === "return" && ctx.gold === "yes" && asOf > addDays(ctx.start, WINDOW_DAYS) && !holidayCovers;
  return unit("eligible", { kind: "rule" }, cites, {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx.channel),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    ...(action === "return" ? { creditOnly } : {}),
  });
}

export function evaluateHollisterItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("HI11"));
  if (item.type === "dorm_home") return both(notSupported("HI10")); // HQ4
  if (item.type === "personal_care") return both(notSupported("HI11"));

  // HI12 / HCO-R08: no proof of purchase → no return or exchange (an explicit exclusion, before any window).
  if (receipt.proof === "no") return both(ruleNo("HCO-R08"));

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "original" | "worn" | "defective" | other
  const condKnown = ["original", "worn", "defective"].includes(cond);
  // HCO-R06 / HI7–HI8: final sale, with the faulty-merchandise carve-out.
  if (fs === "yes") {
    if (cond === "defective") return both(unclear("HI8"));
    if (condKnown) return both(ruleNo("HCO-R06"));
    return both(missing(["condition"]));
  }
  // HI9 (HQ3): worn or washed → return Not eligible, exchange Needs confirmation; defective handled apart.
  if (cond === "worn") return { return: ruleNo("HI9"), exchange: unclear("HI9", "HI9:exchange") };
  if (cond === "defective") return both(unclear("HI9", "HI9:defective"));

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, gold: receipt.gold, startOpen: null };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else { ctx.start = receipt.purchaseDate; ctx.readings = [receipt.purchaseDate]; }
  } else if (channel === "online") {
    // HI1: the later of the estimated and the actual delivery date of the last shipment.
    const actual = ok(receipt.deliveryDate) ? receipt.deliveryDate : null;
    const est = isIsoDate(receipt.estimatedDeliveryDate) ? receipt.estimatedDeliveryDate : null;
    if (!actual && !est) fields.push("deliveryDate");
    else {
      ctx.start = actual && est ? (actual > est ? actual : est) : (actual ?? est);
      if (!(actual && est)) ctx.startOpen = actual ? "estimatedDeliveryDate" : "deliveryDate";
      // HI5: the holiday rule's "purchased" = the order date or the delivery (start) date.
      ctx.readings = [isIsoDate(receipt.orderDate) ? receipt.orderDate : "?", ctx.start];
    }
  }
  if (fields.length) return both(missing(fields));

  ctx.days = receipt.gold === "yes" ? [GOLD_DAYS] : receipt.gold === "no" ? [WINDOW_DAYS] : [WINDOW_DAYS, GOLD_DAYS]; // HI6
  // HI2 (HQ1): no in-store exchange window is stated; the explicit exclusions above take precedence.
  const exchange = channel === "in_store" ? unclear("HI2") : windowUnit("exchange", ctx, asOf);
  return { return: windowUnit("return", ctx, asOf), exchange };
}

export function evaluateHollisterReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateHollisterItem(receipt, item, asOf) }));
  return { asOf, items };
}
