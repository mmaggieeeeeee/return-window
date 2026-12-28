// Banana Republic (U.S.) rules engine (SPEC D-61, D-43). Pure, no DOM.
// evaluateBananaRepublicReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the
// other engines. Every branch cites sources/banana-republic-us-return-policy.md (BR-Rxx, BRA1, BRI1–BRI12, B2b).
// Only the shared date helpers and the policy-free bounds helper are reused; no Gap or Old Navy rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds } from "./bounds.js";
import { WINDOW_DAYS, TIER_DAYS, HOLIDAY } from "./rules/banana-republic.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, text) => unit("needs_confirmation", { kind: "missing_input", fields, ...(text ? { text } : {}) });
const unclear = (id) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text: id }, [id]);
const ruleNo = (id, text = id, cites = [id]) => unit("not_eligible", { kind: "rule", id, text }, cites);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// BRI11: online_gap is the form's generic "online" choice; online_third_party / elsewhere is "bought elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const TIERS = ["none", "premier", "all_access"];
const ENCORE = ["premier", "all_access"];

// BR-R02 + BRI2 (B2b): an October 15 – December 24 purchase → January 15 of the following year; 2026 season only.
function holidayFor(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(y) };
}

// BRI2 / BRI4: the possible holiday dates under each reading of "purchased" (null = the rule doesn't apply).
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

// BRI12: requirements shown with an eligible result (conditional ones only where they apply).
function requirementsFor(action, channel, mrc) {
  const reqs = [channel === "in_store" ? "BR-R08:proof:in_store" : "BR-R08:proof:online", "BR-R04:condition", "BR-R07:brand"];
  if (channel === "in_store") reqs.push("BR-R07:instore");
  else reqs.push("BR-R11:mail");
  if (action === "return") reqs.push(mrc ? "BR-R03:mrc" : "BR-R10:refund");
  if (action === "exchange") reqs.push("BR-R09:exchange");
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const hc = holidayCandidates(ctx.readings, ctx.start);
  const dims = [];
  let fixedUntil = null;
  if (action === "return") {
    // BRI5: Encore tier not known → 30, 45 or 60 days (the shopper can confirm it).
    if (ctx.tier === "unsure") dims.push({ id: "BRI5", kind: "missing", field: "encoreTier", options: [30, 45, 60] });
    if (hc.options.length === 1) fixedUntil = hc.options[0];
    else if (hc.unknownOrder && !hc.unverified && !hc.readingsDiffer) dims.push({ id: "BRI4", kind: "missing", field: "orderDate", options: hc.options });
    else dims.push({ id: hc.unverified ? "BRI2" : "BRI4", kind: "ambiguity", options: hc.options, holiday: true });
  } else {
    // BRI5 (BRQ4): the Encore extension names returns only → an exchange after day 30 is open through that extension.
    const ext = ctx.tier === "unsure" ? 60 : TIER_DAYS[ctx.tier];
    if (ext > WINDOW_DAYS) dims.push({ id: "BRI5", kind: "ambiguity", options: [WINDOW_DAYS, ext] });
    // BRI3 (BRQ3): the holiday rule says "returned"; for an exchange it is only a possible extension.
    const latest = hc.options.filter(Boolean).sort().at(-1);
    if (latest) dims.push({ id: "BRI3", kind: "ambiguity", options: [null, latest], holiday: true });
  }
  const holDim = dims.find((d) => d.holiday || d.field === "orderDate");
  const deadlineOf = (c) => {
    const days = action === "return" ? (c.BRI5 ?? TIER_DAYS[ctx.tier] ?? WINDOW_DAYS) : (c.BRI5 ?? WINDOW_DAYS);
    const std = addDays(ctx.start, days);
    const until = holDim ? c[holDim.id] : fixedUntil;
    return until && until > std ? until : std;
  };
  const priority = action === "return" ? ["BRI5", "BRI2", "BRI4"] : ["BRI3", "BRI5"];
  const b = bounds(dims, deadlineOf, asOf, priority);
  const holidayDates = new Set([fixedUntil, ...(holDim?.options ?? [])].filter(Boolean));

  const cites = ["BR-R01", ctx.channel === "online" ? "BRI1" : null, "BRA1"].filter(Boolean);
  if (action === "return" && ENCORE.includes(ctx.tier)) cites.push("BR-R03", "BRI5");
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && holidayDates.has(date));
  if (byHoliday || (b.atLeast && holDim)) cites.push("BR-R02", "BRI2", action === "return" ? (ctx.channel === "online" ? "BRI4" : null) : "BRI3");
  if (action === "return" && ENCORE.includes(ctx.tier) && fixedUntil) cites.push("BRI6");
  const cc = [...new Set(cites.filter(Boolean))];

  if (b.status === "needs_confirmation") {
    return b.kind === "missing" ? { ...missing(b.fields), cites: cc } : { ...unclear(b.id), cites: [...new Set([...cc, b.id])] };
  }
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cc, b.basis])]);
  }
  // BR-R03 + BRI5: a return after day 30 that relies on the Encore extension is a Merchandise Return Card.
  // BRI6 (author decision, B2b): through the holiday date (January 15 inclusive, or day 30 if later) a qualifying 2026
  // holiday return is an ordinary refund, even after day 30; from the next day the MRC applies inside the Encore window.
  const holidayCovers = Boolean(fixedUntil && fixedUntil >= asOf);
  const mrc = action === "return" && ENCORE.includes(ctx.tier) && asOf > addDays(ctx.start, WINDOW_DAYS) && !holidayCovers;
  const NOTE_FOR = { BRI5: "tier", BRI2: "holiday", BRI3: "holiday", BRI4: "holiday" };
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx.channel, mrc),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    ...(action === "return" ? { mrc } : {}),
  });
}

export function evaluateBananaRepublicItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  // BRI11 (BRQ9): Banana Republic Factory, third-party sellers, marketplaces, Shopify, gifts, outside the U.S.
  if (channel === "elsewhere") return both(notSupported("BRI11"));
  // BRI9 (BRQ6): swimwear and sunglasses have their own conditions (BR-R06), not computed in this version.
  if (["swimwear", "sunglasses"].includes(item.type)) return both(notSupported("BRI9"));

  // BRI10 (BRQ7): no proof → no refund (BR-R08; BR-R02 also requires it); the exchange isn't settled by the source.
  if (receipt.proof === "no") return { return: ruleNo("BR-R08", "BR-R08", ["BR-R08", "BRI10"]), exchange: unclear("BRI10") };

  // BRI7: Final Sale answer; masks and Encore Market items are final sale in the source (BR-R05).
  const excludedType = item.type === "mask" ? "BR-R05:mask" : item.type === "encore_market" ? "BR-R05:encore" : null;
  const fs = excludedType ? "yes" : item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "defective" | other
  const condKnown = ["unworn", "worn", "defective"].includes(cond);
  // BRI8 (BRQ5): the defect provision is checked before the final-sale exclusion; together they need confirmation.
  if (fs === "yes") {
    if (cond === "defective") return both(unclear("BRI8"));
    if (condKnown) return both(ruleNo("BR-R05", excludedType ?? "BR-R05", ["BR-R05", "BRI7"]));
    return both(missing(["condition"]));
  }
  if (cond === "worn") return both(ruleNo("BR-R04", "BR-R04", ["BR-R04", "BRI8"]));
  // BRI7 + BRI8: a defective item is "at any time" if not final sale but Needs confirmation if final sale, so an
  // unknown final-sale answer decides the result → Needs confirmation (final sale), no date, no reminder.
  if (cond === "defective" && fs !== "no") return both(missing(["finalSale"]));
  // BR-R04 + BRI8: damaged or defective (not final sale) → at any time; no date, so no reminder.
  if (cond === "defective") {
    return both(unit("eligible", { kind: "rule", id: "BR-R04", text: "BR-R04:defective" }, ["BR-R04", "BRI8"], { deadline: "any_time" }));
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
    // BRI1 (BRQ1): online windows start on the delivery date; the order date never starts one.
    if (isIsoDate(receipt.orderDate) && isIsoDate(receipt.deliveryDate) && receipt.deliveryDate < receipt.orderDate) {
      return both(missing(["orderDate", "deliveryDate"], "orderDate+deliveryDate")); // BRI1: check both dates
    }
    if (!ok(receipt.deliveryDate)) fields.push("deliveryDate"); // missing, or after asOf: has it arrived?
    else {
      ctx.start = receipt.deliveryDate;
      ctx.readings = [isIsoDate(receipt.orderDate) ? receipt.orderDate : "?", receipt.deliveryDate]; // BRI4
    }
  }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
}

export function evaluateBananaRepublicReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateBananaRepublicItem(receipt, item, asOf) }));
  return { asOf, items };
}
