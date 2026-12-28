// Athleta (U.S.) rules engine (SPEC D-62). Pure, no DOM.
// evaluateAthletaReceipt(receipt, asOf) → per-item return (refund, or Merchandise Return Card) and exchange results,
// same unit shape as the other engines. Every branch cites sources/athleta-us-return-policy.md (AT-Rxx, ATA1,
// ATI1–ATI12). Only the shared date helpers and the policy-free bounds helper are reused; no Gap or Old Navy rule is
// applied (D-22).
//
// ATQ3 (author, 2026-12-09: option A): holiday exchanges (ATI3) and the online holiday date (ATI4) show a lower bound, then
// Needs confirmation, then Not eligible with no date; reminders only for a confirmed deadline.
// Scored by tests/athleta/cases-supplemental.json.
import { isIsoDate, addDays } from "./engine.js";
import { bounds } from "./bounds.js";
import { WINDOW_DAYS, TIER_DAYS, HOLIDAY, GUARANTEE_DAYS } from "./rules/athleta.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text: id }, cites);
const ruleNo = (id, text = id, cites = [id]) => unit("not_eligible", { kind: "rule", id, text }, cites);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// ATI11: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const TIERS = ["none", "premier", "all_access"];

// AT-R02 + ATI2: an October 15 – December 24 purchase → January 15 of the following year; verified for 2026 only.
function holidayFor(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(y) };
}

// ATI2 / ATI4 (ATQ3): the possible holiday dates under each reading of "purchased".
function holidayCandidates(readings, start) {
  const opts = new Set();
  let unverified = false, unknownOrder = false;
  const statuses = [];
  for (const r of readings) {
    if (r === "?") {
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
  return { options, unverified, unknownOrder, readingsDiffer: new Set(statuses).size > 1 };
}

// ATI12: requirements shown under "What you'll need"; none changes a deadline.
function requirementsFor(action, channel) {
  const reqs = ["AT-R09:proof", "AT-R04:condition", "AT-R08:brand"];
  if (channel === "in_store") reqs.push("AT-R08:instore");
  if (channel === "online" && action === "return") reqs.push("AT-R11:fee");
  if (action === "exchange") reqs.push("AT-R10:exchange");
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const hc = holidayCandidates(ctx.readings, ctx.start);
  const dims = [];
  let fixedUntil = null;
  if (action === "return") {
    // ATI5: Encore tier not known → 30, 45 or 60 days (the shopper can confirm it).
    if (ctx.tier === "unsure") dims.push({ id: "ATI5", kind: "missing", field: "encoreTier", options: [30, 45, 60] });
    if (hc.options.length === 1) fixedUntil = hc.options[0];
    else if (hc.unknownOrder && !hc.unverified && !hc.readingsDiffer) dims.push({ id: "ATI4", kind: "missing", field: "orderDate", options: hc.options });
    else dims.push({ id: hc.unverified ? "ATI2" : "ATI4", kind: "ambiguity", options: hc.options, holiday: true });
  } else {
    // ATI5 (ATQ4): the Encore extension names returns only → an exchange after day 30 is open through that extension.
    const ext = ctx.tier === "unsure" ? 60 : TIER_DAYS[ctx.tier];
    if (ext > WINDOW_DAYS) dims.push({ id: "ATI5", kind: "ambiguity", options: [WINDOW_DAYS, ext] });
    // ATI3 (ATQ3): the holiday rule says "returned"; for an exchange it is only a possible extension.
    const latest = hc.options.filter(Boolean).sort().at(-1);
    if (latest) dims.push({ id: "ATI3", kind: "ambiguity", options: [null, latest], holiday: true });
  }
  const holDim = dims.find((d) => d.holiday || d.field === "orderDate");
  const deadlineOf = (c) => {
    const days = action === "return" ? (c.ATI5 ?? TIER_DAYS[ctx.tier] ?? WINDOW_DAYS) : (c.ATI5 ?? WINDOW_DAYS);
    const std = addDays(ctx.start, days);
    const until = holDim ? c[holDim.id] : fixedUntil;
    return until && until > std ? until : std;
  };
  const priority = action === "return" ? ["ATI5", "ATI2", "ATI4"] : ["ATI3", "ATI5"];
  const b = bounds(dims, deadlineOf, asOf, priority);
  const holidayDates = new Set([fixedUntil, ...(holDim?.options ?? [])].filter(Boolean));

  const cites = ["AT-R01", ctx.channel === "online" ? "ATI1" : null, "ATA1"].filter(Boolean);
  if (action === "return" && ["premier", "all_access"].includes(ctx.tier)) cites.push("AT-R03", "ATI5");
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && holidayDates.has(date));
  if (byHoliday || (b.atLeast && holDim)) cites.push("AT-R02", "ATI2", action === "return" ? (ctx.channel === "online" ? "ATI4" : null) : "ATI3");
  const cc = [...new Set(cites.filter(Boolean))];

  if (b.status === "needs_confirmation") {
    return b.kind === "missing" ? missing(b.fields, cc) : unclear(b.id, [...new Set([...cc, b.id])]);
  }
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cc, b.basis])]);
  }
  // AT-R03 (ATQ4): a return relying on the Encore extension after day 30 is a Merchandise Return Card, unless the
  // holiday rule (AT-R02) surely covers that day.
  const holidayCovers = Boolean(fixedUntil && fixedUntil >= asOf);
  const mrc = action === "return" && ["premier", "all_access"].includes(ctx.tier) && asOf > addDays(ctx.start, WINDOW_DAYS) && !holidayCovers;
  const NOTE_FOR = { ATI5: "tier", ATI2: "holiday", ATI3: "holiday", ATI4: "holiday" };
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx.channel),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    ...(action === "return" ? { mrc } : {}),
  });
}

// The start date (ATI1): delivery date online, purchase date in store. → { start, readings } or { field }.
function startOf(receipt, channel, asOf) {
  const ok = (v) => isIsoDate(v) && v <= asOf;
  if (channel === "in_store") return ok(receipt.purchaseDate) ? { start: receipt.purchaseDate, readings: [receipt.purchaseDate] } : { field: "purchaseDate" };
  // ATI1 (ATQ1): online windows start on the delivery date; the order date never starts one.
  if (!ok(receipt.deliveryDate)) return { field: "deliveryDate" };
  return { start: receipt.deliveryDate, readings: [isIsoDate(receipt.orderDate) ? receipt.orderDate : "?", receipt.deliveryDate] }; // ATI4
}

export function evaluateAthletaItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("ATI11"));
  // ATI9 (ATQ7): swimwear and sunglasses have extra conditions (AT-R07) and are outside version one.
  if (["swimwear", "sunglasses"].includes(item.type)) return both(notSupported("ATI9"));

  // ATI6 / AT-R06: masks and Encore Market items are final sale in the source.
  const forcedFinal = item.type === "mask" || item.type === "encore_market";
  const fs = forcedFinal ? "yes" : item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "defective" | other
  const condKnown = ["unworn", "worn", "defective"].includes(cond);
  const finalId = item.type === "mask" ? "AT-R06:mask" : "AT-R06";
  // ATI8 (ATQ6): the defect decision comes before the final-sale exclusion: final sale + defective → Needs confirmation.
  if (fs === "yes") {
    if (cond === "defective") return both(unclear("ATI8", ["AT-R04", "AT-R06", "ATI8"]));
    if (condKnown) return both(ruleNo("AT-R06", finalId));
    return both(missing(["condition"]));
  }

  // ATI10 (ATQ8): no proof → no refund (AT-R09; AT-R02 also requires it); the exchange isn't settled by the source.
  if (receipt.proof === "no") return { return: ruleNo("AT-R09"), exchange: unclear("ATI10", ["AT-R09", "AT-R10", "ATI10"]) };

  // ATI6 + ATI8: a defective item is "at any time" if not final sale but Needs confirmation if final sale, so an
  // unknown final-sale answer decides the result → Needs confirmation (final sale), no date, no reminder.
  if (cond === "defective" && fs !== "no") return both(missing(["finalSale"]));
  // AT-R04 + ATI8: damaged or defective (not final sale) → at any time; no date, so no reminder.
  if (cond === "defective") {
    if (receipt.proof !== "yes") return both(missing(["proof"]));
    return both(unit("eligible", { kind: "rule", id: "AT-R04", text: "AT-R04:defective" }, ["AT-R04", "ATI8"], { deadline: "any_time" }));
  }

  if (cond === "worn") {
    // ATI7 (ATQ5): worn or washed is not accepted (AT-R04), except through the Give-it-a-Workout Guarantee (AT-R05):
    // reported as failing to perform → Needs confirmation through day 30 (from delivery online, purchase in store),
    // with no deadline and no reminder; after day 30 → Not eligible for that route, no closing date.
    if (item.guarantee === "no") return both(ruleNo("AT-R04"));
    const fields = [];
    if (!channel) fields.push("channel");
    if (fs !== "no") fields.push("finalSale");
    const s = channel ? startOf(receipt, channel, asOf) : {};
    if (s.field) fields.push(s.field);
    const closed = s.start && asOf > addDays(s.start, GUARANTEE_DAYS);
    if (closed && fs === "no") return both(ruleNo("AT-R05", "AT-R05:closed", ["AT-R04", "AT-R05", "ATI7"]));
    if (item.guarantee !== "yes") fields.unshift("guarantee");
    if (receipt.proof !== "yes") fields.push("proof");
    if (fields.length) return both(missing(fields));
    return both(unclear("ATI7", ["AT-R04", "AT-R05", "ATI7"]));
  }

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ctx = { channel, tier: TIERS.includes(receipt.encoreTier) ? receipt.encoreTier : "unsure" };
  if (channel) {
    const s = startOf(receipt, channel, asOf);
    if (s.field) fields.push(s.field);
    else Object.assign(ctx, s);
  }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
}

export function evaluateAthletaReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateAthletaItem(receipt, item, asOf) }));
  return { asOf, items };
}
