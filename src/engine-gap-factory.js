// Gap Factory (U.S.) rules engine (SPEC D-63). Pure, no DOM.
// evaluateGapFactoryReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/gap-factory-us-return-policy.md (GF-Rxx, GFA1, GFI1–GFI11).
// Only the shared date helpers and the policy-free bounds helper are reused; no Gap or Old Navy rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, TIER_DAYS, HOLIDAY, MAIL_ONLY_TYPES } from "./rules/gap-factory.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields });
const unclear = (id, text = id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, cites);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id, text }, [id.split(":")[0]]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// GFI10: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const TIERS = ["none", "premier", "all_access"];

// GF-R02 + GFI2: an October 15 – December 24 purchase → January 15 of the following year in the verified 2026 season.
// Any other year's terms are unread, so its end is unknown (OPEN): January 15 passing alone closes nothing (revised GFQ2).
function holidayFor(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return HOLIDAY.verifiedSeasons.includes(y) ? { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: true } : { until: OPEN, verified: false };
}

// GFI2 / GFI4: the possible holiday end dates under each reading of "purchased" ("" = the rule doesn't apply).
function holidayCandidates(readings, start) {
  const opts = new Set();
  let unverified = false, unknownOrder = false;
  const statuses = [];
  for (const r of readings) {
    if (r === "?") { // online order date not given: it could fall either side of October 15
      unknownOrder = true;
      // A delivery from December 25 to January 15 could follow an order placed in that season. A later delivery's own
      // 30 days already run past January 15, so only these deliveries (and in-season ones) can reach a holiday date.
      const md = start.slice(5), y = Number(start.slice(0, 4));
      const h = holidayFor(start) ?? (md > HOLIDAY.toMonthDay ? holidayFor(`${y}-12-24`) : md <= HOLIDAY.untilMonthDay ? holidayFor(`${y - 1}-12-24`) : null);
      opts.add("");
      if (h) { if (!h.verified) unverified = true; opts.add(h.until); }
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

function requirementsFor(action, ctx, type) {
  const reqs = [ctx.proof === "phone" ? "GF-R08:phone" : `GF-R08:proof:${ctx.channel}`, "GF-R04:condition", "GF-R07:brand"];
  if (ctx.channel === "in_store") reqs.push("GF-R07:instore");
  if (MAIL_ONLY_TYPES.includes(type)) reqs.push("GF-R06:mail");
  if (action === "exchange") reqs.push("GF-R09:exchange");
  return reqs;
}

function windowUnit(action, ctx, asOf, type) {
  const hc = holidayCandidates(ctx.readings, ctx.start);
  const dims = [];
  let fixedUntil = null;
  if (action === "return") {
    // GFI5: Encore tier not known → 30, 45 or 60 days (the shopper can confirm it).
    if (ctx.tier === "unsure") dims.push({ id: "GFI5", kind: "missing", field: "encoreTier", options: [30, 45, 60] });
    if (hc.options.length === 1) fixedUntil = hc.options[0];
    else if (hc.unknownOrder && !hc.unverified && !hc.readingsDiffer) dims.push({ id: "GFI4", kind: "missing", field: "orderDate", options: hc.options });
    else dims.push({ id: hc.unverified ? "GFI2" : "GFI4", kind: "ambiguity", options: hc.options, holiday: true });
  } else {
    // GFI5: the Encore extension names returns only → an exchange after day 30 is open through that extension.
    const ext = ctx.tier === "unsure" ? 60 : TIER_DAYS[ctx.tier];
    if (ext > WINDOW_DAYS) dims.push({ id: "GFI5", kind: "ambiguity", options: [WINDOW_DAYS, ext] });
    // GFI3: the holiday rule says "returned"; for an exchange it is only a possible extension.
    const latest = hc.options.filter(Boolean).sort().at(-1);
    if (latest) dims.push({ id: "GFI3", kind: "ambiguity", options: [null, latest], holiday: true });
  }
  const holDim = dims.find((d) => d.holiday || d.field === "orderDate");
  const deadlineOf = (c) => {
    const days = action === "return" ? (c.GFI5 ?? TIER_DAYS[ctx.tier] ?? WINDOW_DAYS) : (c.GFI5 ?? WINDOW_DAYS);
    const std = addDays(ctx.start, days);
    const until = holDim ? c[holDim.id] : fixedUntil;
    return until && until > std ? until : std;
  };
  const priority = action === "return" ? ["GFI5", "GFI2", "GFI4"] : ["GFI3", "GFI5"];
  const b = bounds(dims, deadlineOf, asOf, priority);
  const holidayDates = new Set([fixedUntil, ...(holDim?.options ?? [])].filter((d) => d && d !== OPEN));

  const cites = ["GF-R01", ctx.channel === "online" ? "GFI1" : null, "GFA1"];
  if (action === "return" && ["premier", "all_access"].includes(ctx.tier)) cites.push("GF-R03", "GFI5");
  if (ctx.proof === "phone") cites.push("GF-R08", "GFI9");
  if (MAIL_ONLY_TYPES.includes(type)) cites.push("GF-R06", "GFI8");
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && holidayDates.has(date));
  if (byHoliday || (b.atLeast && holDim)) cites.push("GF-R02", "GFI2", action === "return" ? (ctx.channel === "online" ? "GFI4" : null) : "GFI3");
  const cc = [...new Set(cites.filter(Boolean))];

  if (b.status === "needs_confirmation") {
    if (b.kind === "missing") return { ...missing(b.fields), cites: cc };
    const text = b.id === "GFI3" && hc.unverified ? "GFI3:year" : b.id;
    return unclear(b.id, text, [...new Set([...cc, "GF-R02", b.id])]);
  }
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cc, b.basis])]);
  }
  // GF-R03 + GFI5 (GFQ5): a return made after day 30 that relies on the Encore extension gets a Merchandise Return
  // Card. A verified holiday date (GF-R02) covers the return through its own end, so the card starts only after both.
  let mrcFrom = null, mrc = false;
  if (action === "return" && ["premier", "all_access"].includes(ctx.tier)) {
    const day31 = addDays(ctx.start, WINDOW_DAYS + 1);
    const afterHoliday = fixedUntil ? addDays(fixedUntil, 1) : null;
    const from = afterHoliday && afterHoliday > day31 ? afterHoliday : day31;
    if (from <= b.deadline) { mrcFrom = from; mrc = asOf >= from; }
  }
  const NOTE_FOR = action === "return" ? { GFI5: "tier", GFI2: "holiday", GFI4: "holiday" } : { GFI5: "tier_exchange", GFI3: "holiday" };
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx, type),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    ...(action === "return" ? { mrc, mrcFrom } : {}),
  });
}

export function evaluateGapFactoryItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("GFI10"));
  const type = item.type ?? "general";
  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "defective" | other
  const condKnown = ["unworn", "worn", "defective"].includes(cond);

  // GF-R05 + GFI6: masks and Encore Market items are final sale. GFI7: final sale + defective → Needs confirmation.
  const finalByType = type === "mask" || type === "encore_market";
  if (finalByType || fs === "yes") {
    if (cond === "defective") return both(unclear("GFI7", "GFI7", ["GF-R05", "GF-R04", "GFI7"]));
    if (!condKnown) return both(missing(["condition"]));
    return both(type === "mask" ? ruleNo("GF-R05", "GF-R05:mask") : ruleNo("GF-R05"));
  }
  // GFI8: a mail-only item (GF-R06) bought in store can't be mailed back (GF-R07) → Needs confirmation, defective or not.
  if (MAIL_ONLY_TYPES.includes(type) && channel === "in_store") return both(unclear("GFI8", "GFI8", ["GF-R06", "GF-R07", "GFI8"]));

  // GFI9: proof of purchase. The Rewards phone number counts for in-store purchases only (the in-store page lists it).
  const proof = receipt.proof === "phone" && channel !== "in_store" ? "unsure" : receipt.proof;
  if (proof === "no") return { return: ruleNo("GF-R08"), exchange: unclear("GFI9", "GFI9", ["GF-R08", "GF-R09", "GFI9"]) };

  if (cond === "worn") return both(ruleNo("GF-R04"));
  // GFI6 + GFI7: a defective item is "at any time" if not final sale but Needs confirmation if final sale, so an
  // unknown final-sale answer decides the result → Needs confirmation (final sale), no date, no reminder.
  if (cond === "defective" && fs !== "no") return both(missing(["finalSale"]));
  // GF-R04 + GFI7: damaged or defective (not final sale) → at any time, checked before the special categories (GFI8);
  // GF-R06 names defective sunglasses explicitly. No date, so no reminder.
  if (cond === "defective") {
    const cites = ["GF-R04", "GFI7", ...(type === "sunglasses" ? ["GF-R06"] : [])];
    return both(unit("eligible", { kind: "rule", id: "GF-R04", text: "GF-R04:defective" }, cites, { deadline: "any_time" }));
  }

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  // GFI8: swimwear and sunglasses that aren't defective are outside this calculator (decided once the condition is known).
  if (!fields.length && channel && ["swimwear", "sunglasses"].includes(type)) return both(notSupported("GFI8"));
  if (proof !== "yes" && proof !== "phone") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, proof, tier: TIERS.includes(receipt.encoreTier) ? receipt.encoreTier : "unsure" };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else { ctx.start = receipt.purchaseDate; ctx.readings = [receipt.purchaseDate]; }
  } else if (channel === "online") {
    // GFI1 (GFQ1): online windows start on the delivery date; the order date never starts one.
    if (!ok(receipt.deliveryDate)) fields.push("deliveryDate");
    else {
      ctx.start = receipt.deliveryDate;
      ctx.readings = [isIsoDate(receipt.orderDate) ? receipt.orderDate : "?", receipt.deliveryDate]; // GFI4
    }
  }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, asOf, type), exchange: windowUnit("exchange", ctx, asOf, type) };
}

export function evaluateGapFactoryReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateGapFactoryItem(receipt, item, asOf) }));
  return { asOf, items };
}
