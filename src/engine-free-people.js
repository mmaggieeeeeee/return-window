// Free People (U.S.) rules engine (SPEC D-57, D-43). Pure, no DOM.
// evaluateFreePeopleReceipt(receipt, asOf) → per-item return and exchange results, same unit shape as the other engines,
// plus return-only fields: payout ("refund" | "egift_card" | "merch_credit"), creditUntil (the one-year date shown next to
// a refund date) and payoutOpen (a refund may still apply after the refund date: "orderDate" or "FPI5").
// Every branch cites sources/free-people-us-return-policy.md (FP-Rxx, FPA1, FPI1–FPI9). Only the shared date helpers are
// reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { REFUND_DAYS, HOLIDAY } from "./rules/free-people.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields });
const unclear = (id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id }, cites);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id, text }, [id.split(":")[0]]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// FPI9: online_gap is the form's generic "online" choice; online_third_party / elsewhere = bought somewhere else.
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const NOT_SUPPORTED_TYPES = ["fp_mart", "beauty", "swimwear", "intimates", "furniture"]; // FPI9 (FPQ7)

// FPA1 (FPQ3): the same calendar date one year later; February 29 → February 28.
export function oneYearAfter(iso) {
  const y = Number(iso.slice(0, 4)) + 1;
  const md = iso.slice(5) === "02-29" ? "02-28" : iso.slice(5);
  return `${y}-${md}`;
}

// FP-R05 + FPI5: the holiday season a purchase date falls in (null = none).
function seasonOf(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(y) };
}
// The latest season an order delivered on `delivery` could have been placed in (orders come on or before delivery).
function latestSeasonBy(delivery) {
  const y = Number(delivery.slice(0, 4));
  const sy = delivery.slice(5) >= HOLIDAY.fromMonthDay ? y : y - 1;
  return { until: `${sy + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(sy) };
}

// Refund date (FP-R02 / FP-R03 / FP-R05, FPI5): { low, high, open } — high ≠ low only when a reading or input is open.
function refundDates(ctx) {
  const d30 = addDays(ctx.start, REFUND_DAYS);
  const later = (s) => (s.until > d30 ? s.until : d30);
  if (ctx.channel === "online" && !ctx.orderDate) {
    const s = latestSeasonBy(ctx.start); // FPQ5: the order date decides; here it is missing
    const high = later(s);
    return { low: d30, high, open: high !== d30 ? "orderDate" : null, holiday: false };
  }
  const s = seasonOf(ctx.channel === "online" ? ctx.orderDate : ctx.start);
  if (!s) return { low: d30, high: d30, open: null, holiday: false };
  if (s.verified) { const r = later(s); return { low: r, high: r, open: null, holiday: r !== d30 }; }
  const high = later(s); // other years: unverified terms (FPI5)
  return { low: d30, high, open: high !== d30 ? "FPI5" : null, holiday: false };
}

function returnUnit(ctx, asOf) {
  const year = oneYearAfter(ctx.start);
  const online = ctx.channel === "online";
  const credit = online ? "egift_card" : "merch_credit";
  const rd = refundDates(ctx);
  const cites = ["FP-R01", online ? "FP-R02" : "FP-R03", online ? "FPI1" : null, "FPA1", "FPI2"].filter(Boolean);
  if (rd.holiday || rd.open) cites.push("FP-R05", "FPI5");
  if (asOf > year) return unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: year, a1: true });
  const reqs = ["FP-R01:condition", online ? "FP-R10:where" : "FP-R03:receipt"];
  if (asOf <= rd.low) {
    if (online) reqs.unshift("FP-R02:warehouse");
    if (rd.holiday) reqs.push("FP-R05:holiday");
    reqs.push("FP-R02:giftcard");
    return unit("eligible", { kind: "rule" }, cites, {
      deadline: rd.low, a1: !rd.holiday, atLeast: rd.high !== rd.low, mayExtend: rd.high !== rd.low ? [rd.open] : [],
      requirements: reqs, payout: "refund", creditUntil: year, creditPayout: credit, payoutOpen: null,
    });
  }
  // After the refund date: return for credit through the one-year date (FP-R02 / FP-R03); a refund may still be open.
  const payoutOpen = asOf <= rd.high ? rd.open : null;
  if (payoutOpen === "FPI5" || (payoutOpen === "orderDate")) reqs.push("FP-R05:holiday");
  reqs.push("FP-R02:giftcard");
  return unit("eligible", { kind: "rule" }, cites, {
    deadline: year, a1: true, requirements: reqs, payout: credit, creditUntil: null, payoutOpen, mayExtend: [],
  });
}

function exchangeUnit(ctx, asOf) {
  const year = oneYearAfter(ctx.start);
  const d30 = addDays(ctx.start, REFUND_DAYS);
  const online = ctx.channel === "online";
  const cites = ["FP-R01", online ? "FP-R06" : "FP-R03", online ? "FPI1" : null, "FPA1", "FPI4"].filter(Boolean);
  if (asOf > year) return unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: year, a1: true });
  // FPI4 (FPQ4): eligible at least through day 30 (a lower bound: after it the wording is unclear), then Needs confirmation.
  if (asOf <= d30) {
    return unit("eligible", { kind: "rule" }, cites, {
      deadline: d30, a1: true, atLeast: true, mayExtend: ["exchange"],
      requirements: ["FP-R01:condition", online ? "FP-R06:exchange" : "FP-R03:exchange"],
    });
  }
  return unclear("FPI4", cites);
}

export function evaluateFreePeopleItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("FPI9"));
  // FP-R08 / FP-R07: lines that can't be returned; FPI9 (FPQ7): categories outside version one.
  if (item.type === "vintage") return both(ruleNo("FP-R08"));
  if (item.type === "nuuly_resale") return both(ruleNo("FP-R07", "FP-R07:nuuly"));
  if (NOT_SUPPORTED_TYPES.includes(item.type)) return both(notSupported("FPI9"));
  // FPI6 (FPQ6): shipping problems go through the claims process (FP-R12).
  if (item.condition === "shipping_issue") return both({ ...notSupported("FPI6"), cites: ["FP-R12", "FPI6"] });
  // FPI8 (FPQ8): store returns need the original store sales receipt (FP-R03).
  if (channel === "in_store" && receipt.storeReceipt === "no") return both({ ...ruleNo("FP-R03"), cites: ["FP-R03", "FPI8"] });

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "defective" | other
  const condKnown = ["unworn", "worn", "defective"].includes(cond);
  if (fs === "yes") {
    // FPI6: defect handled before the final-sale exclusion — FP-R07 and FP-R01 point different ways.
    if (cond === "defective") return both(unclear("FPI6", ["FP-R07", "FP-R01", "FPI6"]));
    if (condKnown) return both(ruleNo("FP-R07"));
    return both(missing(["condition"]));
  }
  if (cond === "worn") return both(ruleNo("FP-R01"));
  // Defective + final sale unknown: the answer decides between FPI6 and the ordinary windows → ask.
  if (cond === "defective" && fs !== "no") return both(missing(["finalSale"]));

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  if (channel === "in_store" && receipt.storeReceipt !== "yes") fields.push("storeReceipt");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else ctx.start = receipt.purchaseDate;
  } else if (channel === "online") {
    // FPI1 (FPQ1): online windows start on the delivery date. The order date only decides the holiday (FPI5).
    const order = isIsoDate(receipt.orderDate) && receipt.orderDate <= asOf ? receipt.orderDate : null;
    if (!ok(receipt.deliveryDate)) fields.push("deliveryDate");
    else if (order && receipt.deliveryDate < order) fields.push("orderDate", "deliveryDate"); // check both dates
    else { ctx.start = receipt.deliveryDate; ctx.orderDate = order; }
  }
  if (fields.length) return both(missing(fields));
  return { return: returnUnit(ctx, asOf), exchange: exchangeUnit(ctx, asOf) };
}

export function evaluateFreePeopleReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateFreePeopleItem(receipt, item, asOf) }));
  return { asOf, items };
}
