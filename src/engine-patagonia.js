// Patagonia (U.S.) rules engine (SPEC D-53). Pure, no DOM.
// evaluatePatagoniaReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/patagonia-us-return-policy.md (PT-Rxx, PTA1, PTI1–PTI10).
// Only the shared date helper is reused; no other store's rule is applied (D-22). Patagonia sets no return deadline,
// so no unit ever carries a deadline date and none can be exported or reminded (PTI1, PTI9).
import { isIsoDate } from "./engine.js";
import { REVIEW_AFTER_YEARS } from "./rules/patagonia.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, noSetDeadline: false, reviewAfter: null, ...extra });
const notSupported = (text, id = text.split(":")[0]) => unit("not_supported", { kind: "not_supported", id, text }, [id]);
const MISSING_CITES = { channel: "PTI8", purchaseDate: "PTI2", orderDate: "PTI2", condition: "PT-R02", proof: "PTI6", type: "PTI8" };
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields }, [...new Set(fields.map((f) => MISSING_CITES[f]))]);
const unclear = (id, text = id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, cites);
const both = (r, e = structuredClone(r)) => ({ return: r, exchange: e });

// PTI8: "online" / "online_gap" = patagonia.com (U.S.); "elsewhere" / "online_third_party" = everything out of scope.
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const OUT_OF_SCOPE_TYPES = ["worn_wear", "provisions", "wetsuit", "waders"]; // PT-R09–PT-R12 → PTI8
const IN_SCOPE_TYPES = ["general"]; // PTI8: new Patagonia clothing or gear, sale items included (PT-R01, PTI7)

// PTA1: the same calendar date one year later; February 29 → February 28 (the earlier reading).
export function oneYearMark(iso) {
  const y = Number(iso.slice(0, 4)) + REVIEW_AFTER_YEARS;
  const md = iso.slice(5) === "02-29" ? "02-28" : iso.slice(5);
  return `${y}-${md}`;
}

function windowUnits(ctx, asOf) {
  const mark = oneYearMark(ctx.start);
  const base = ["PT-R02", "PT-R03", "PTA1", "PTI1", "PTI2"];
  const ex = [...base, "PT-R07", "PTI3"];
  if (asOf <= mark) {
    // PTI1: on or before the one-year mark → Eligible, "No set return deadline", no date (PTI9: no reminder).
    const extra = { a1: true, noSetDeadline: true, reviewAfter: mark };
    const reqs = ["PT-R02:condition", ctx.channel === "online" ? "PT-R05:online" : "PT-R05:instore"];
    return {
      return: unit("eligible", { kind: "rule", text: "PTI1:return" }, base, { ...extra, requirements: [...reqs, ...(ctx.channel === "online" ? ["PT-R06:refund"] : [])] }),
      exchange: unit("eligible", { kind: "rule", text: "PTI1:exchange" }, ex, { ...extra, requirements: [...reqs, "PT-R07:exchange"] }),
    };
  }
  // PTI1 + PT-R03: from the next day → Needs confirmation (Ironclad review), still "No set return deadline", no date (D-8).
  const extra = { a1: true, noSetDeadline: true };
  return {
    return: { ...unclear("PTI1", "PTI1", base), ...extra },
    exchange: { ...unclear("PTI1", "PTI1:exchange-after", ex), ...extra },
  };
}

export function evaluatePatagoniaItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  // PTI8: out-of-scope purchases and item types first, so no in-scope date can override them.
  if (channel === "elsewhere") return both(notSupported("PTI8:elsewhere"));
  if (OUT_OF_SCOPE_TYPES.includes(item.type)) return both(notSupported(`PTI8:${item.type}`));
  // PTI5 (PT-R04): a defect or performance problem is an Ironclad Guarantee claim, whatever the date.
  if (item.condition === "defective") return both(notSupported("PTI5"));
  // PTI8: only a recognized in-scope type can go further. A missing, blank or unrecognized type could be one of the
  // out-of-scope types above, so it asks for the item type (Needs confirmation, no date) instead of being treated as new gear.
  if (!IN_SCOPE_TYPES.includes(item.type)) return both(missing(["type"]));
  // PTI4 (PT-R02, PT-R03): not in new condition → Patagonia may review it; no date.
  if (item.condition === "worn") return both(unclear("PTI4", "PTI4", ["PT-R02", "PT-R03", "PTI4"]));
  // PTI6 (PT-R03): no proof of purchase → Patagonia may review it, even inside the first year.
  if (receipt.proof === "no") return both(unclear("PTI6", "PTI6", ["PT-R03", "PTI6"]));

  const fields = [];
  if (!channel) fields.push("channel");
  if (item.condition !== "new") fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  // PTI2: the year counts from the purchase date (in store) or the order date (online); the delivery date is never used.
  const start = channel === "in_store" ? receipt.purchaseDate : channel === "online" ? receipt.orderDate : null;
  if (channel && !ok(start)) fields.push(channel === "in_store" ? "purchaseDate" : "orderDate");
  if (fields.length) return both(missing(fields));
  return windowUnits({ channel, start }, asOf);
}

export function evaluatePatagoniaReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluatePatagoniaItem(receipt, item, asOf) }));
  return { asOf, items };
}
