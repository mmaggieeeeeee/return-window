// Old Navy (U.S.) rules engine (SPEC D-42, D-43). Pure, no DOM.
// evaluateOldNavyReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/old-navy-us-return-policy.md (ON-Rxx, ONA1, ONI1–ONI10).
// Only the shared date helpers and the policy-free bounds helper are reused; no Gap rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds } from "./bounds.js";
import { WINDOW_DAYS, TIER_DAYS, HOLIDAY } from "./rules/old-navy.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields });
const unclear = (id, text = id) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, [id]);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id, text }, [id.split(":")[0]]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// ONI9: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const TIERS = ["none", "premier", "all_access"];

// ON-R02 + ONI2: an October 15 – December 24 purchase → January 15 of the following year; verified for 2026 only.
function holidayFor(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(y) };
}

// ONI2 / ONI4: the possible holiday dates under each reading of "purchased" (null = the rule doesn't apply).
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

function requirementsFor(action, channel) {
  const reqs = ["ON-R09:proof", "ON-R04:condition", "ON-R08:brand"];
  if (channel === "in_store") reqs.push("ON-R08:instore");
  if (action === "exchange") reqs.push("ON-R10:exchange");
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const hc = holidayCandidates(ctx.readings, ctx.start);
  const dims = [];
  let fixedUntil = null;
  if (action === "return") {
    // ONI5: Encore tier not known → 30, 45 or 60 days (the shopper can confirm it).
    if (ctx.tier === "unsure") dims.push({ id: "ONI5", kind: "missing", field: "encoreTier", options: [30, 45, 60] });
    if (hc.options.length === 1) fixedUntil = hc.options[0];
    else if (hc.unknownOrder && !hc.unverified && !hc.readingsDiffer) dims.push({ id: "ONI4", kind: "missing", field: "orderDate", options: hc.options });
    else dims.push({ id: hc.unverified ? "ONI2" : "ONI4", kind: "ambiguity", options: hc.options, holiday: true });
  } else {
    // ONI5 (OQ4): the Encore extension names returns only → an exchange after day 30 is open through that extension.
    const ext = ctx.tier === "unsure" ? 60 : TIER_DAYS[ctx.tier];
    if (ext > WINDOW_DAYS) dims.push({ id: "ONI5", kind: "ambiguity", options: [WINDOW_DAYS, ext] });
    // ONI3 (OQ3): the holiday rule says "returned"; for an exchange it is only a possible extension.
    const latest = hc.options.filter(Boolean).sort().at(-1);
    if (latest) dims.push({ id: "ONI3", kind: "ambiguity", options: [null, latest], holiday: true });
  }
  const holDim = dims.find((d) => d.holiday || d.field === "orderDate");
  const deadlineOf = (c) => {
    const days = action === "return" ? (c.ONI5 ?? TIER_DAYS[ctx.tier] ?? WINDOW_DAYS) : (c.ONI5 ?? WINDOW_DAYS);
    const std = addDays(ctx.start, days);
    const until = holDim ? c[holDim.id] : fixedUntil;
    return until && until > std ? until : std;
  };
  const priority = action === "return" ? ["ONI5", "ONI2", "ONI4"] : ["ONI3", "ONI5"];
  const b = bounds(dims, deadlineOf, asOf, priority);
  const holidayDates = new Set([fixedUntil, ...(holDim?.options ?? [])].filter(Boolean));

  const cites = [ "ON-R01", ctx.channel === "online" ? "ONI1" : null, "ONA1"].filter(Boolean);
  if (action === "return" && ["premier", "all_access"].includes(ctx.tier)) cites.push("ON-R03", "ONI5");
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && holidayDates.has(date));
  if (byHoliday || (b.atLeast && holDim)) cites.push("ON-R02", "ONI2", action === "return" ? (ctx.channel === "online" ? "ONI4" : null) : "ONI3");
  const cc = [...new Set(cites.filter(Boolean))];

  if (b.status === "needs_confirmation") {
    return b.kind === "missing" ? { ...missing(b.fields), cites: cc } : { ...unclear(b.id), cites: [...new Set([...cc, b.id])] };
  }
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cc, b.basis])]);
  }
  // ON-R03 (OQ4): a return relying on the Encore extension after day 30 is a Merchandise Return Card, unless the
  // holiday rule (ON-R02) surely covers that day.
  const holidayCovers = Boolean(fixedUntil && fixedUntil >= asOf);
  const mrc = action === "return" && ["premier", "all_access"].includes(ctx.tier) && asOf > addDays(ctx.start, WINDOW_DAYS) && !holidayCovers;
  const NOTE_FOR = { ONI5: "tier", ONI2: "holiday", ONI3: "holiday", ONI4: "holiday" };
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx.channel),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    ...(action === "return" ? { mrc } : {}),
  });
}

export function evaluateOldNavyItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("ONI9"));
  // ONI6 / ON-R05: masks and Encore Market items are final sale; ONI8 (OQ6): special categories outside this batch,
  // including Kids' Guarantee claims (ON-R07), which the shopper picks as their own item type. Ordinary kids' items are "general".
  if (item.type === "mask") return both(ruleNo("ON-R05", "ON-R05:mask"));
  if (item.type === "encore_market") return both(ruleNo("ON-R05"));
  if (["swimwear", "sunglasses", "beauty", "kids_guarantee"].includes(item.type)) return both(notSupported("ONI8"));

  // ONI10: no proof → no refund (ON-R09; ON-R02 also requires it); the exchange isn't settled by the source.
  if (receipt.proof === "no") return { return: ruleNo("ON-R09"), exchange: unclear("ONI10") };

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "defective" | other
  const condKnown = ["unworn", "worn", "defective"].includes(cond);
  if (fs === "yes") {
    if (cond === "defective") return both(unclear("ONI7")); // OQ5: ON-R05 and ON-R04 point different ways
    if (condKnown) return both(ruleNo("ON-R05"));
    return both(missing(["condition"]));
  }
  if (cond === "worn") return both(ruleNo("ON-R04"));
  // ONI6 + ONI7: a defective item is "at any time" if not final sale but Needs confirmation if final sale, so an
  // unknown final-sale answer decides the result → Needs confirmation (final sale), no date, no reminder.
  if (cond === "defective" && fs !== "no") return both(missing(["finalSale"]));
  // ON-R04 + ONI7: damaged or defective (not final sale) → at any time; no date, so no reminder.
  if (cond === "defective") {
    return both(unit("eligible", { kind: "rule", id: "ON-R04", text: "ON-R04:defective" }, ["ON-R04", "ONI7"], { deadline: "any_time" }));
  }

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, tier: TIERS.includes(receipt.encoreTier) ? receipt.encoreTier : "unsure" };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else { ctx.start = receipt.purchaseDate; ctx.readings = [receipt.purchaseDate]; }
  } else if (channel === "online") {
    // ONI1 (OQ1): online windows start on the delivery date; the order date never starts one.
    if (!ok(receipt.deliveryDate)) fields.push("deliveryDate");
    else {
      ctx.start = receipt.deliveryDate;
      ctx.readings = [isIsoDate(receipt.orderDate) ? receipt.orderDate : "?", receipt.deliveryDate]; // ONI4
    }
  }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
}

export function evaluateOldNavyReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateOldNavyItem(receipt, item, asOf) }));
  return { asOf, items };
}
