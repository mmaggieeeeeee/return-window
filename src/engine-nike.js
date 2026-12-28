// Nike (U.S.) rules engine (SPEC D-36). Pure, no DOM.
// evaluateNikeReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/nike-us-return-policy.md (NK-Rxx, NA1, NI1–NI9).
// Only the shared date helpers are reused; no other store's rule is applied.
import { isIsoDate, addDays } from "./engine.js";
import { WINDOW_DAYS, ITEM_TYPES } from "./rules/nike.js";

const notSupported = (id) =>
  ({ status: "not_supported", deadline: null, closedOn: null, reason: { kind: "not_supported", id }, cites: [id], a1: false });
const missing = (fields) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "missing_input", fields }, cites: [], a1: false });
const unclear = (id) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "policy_ambiguity", id }, cites: [id], a1: false });
const ruleNo = (id) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "rule", id }, cites: [id], a1: false });
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// NI7: a Nike store (Nike Factory stores included), a Nike Clearance store, nike.com, or elsewhere (NI9).
const CHANNEL = { in_store: "in_store", clearance: "clearance", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const CONDITION_RULE = { jewelry: "NK-R04", lego: "NK-R05" };

export function evaluateNikeItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("NI9"));
  if (channel === "clearance") return both(ruleNo("NK-R06")); // NK-R06: final, no date needed

  const type = ITEM_TYPES.includes(item.type) ? item.type : null;
  // NK-R03 + NI4: the jersey rule names returns only.
  if (type === "custom_jersey") return { return: ruleNo("NK-R03"), exchange: unclear("NI4") };
  // NI3: a "Final Sale" label isn't defined by Nike's pages outside Clearance stores. A discount alone changes nothing.
  if (item.finalSaleLabel === "yes" || item.finalSaleLabel === "unsure") return both(unclear("NI3"));
  // NK-R04 / NK-R05 + NI5: jewelry and LEGO conditions name returns only.
  let ret = null, exc = null;
  const fields = [];
  if (CONDITION_RULE[type]) {
    if (item.condition === "not_met") { ret = ruleNo(CONDITION_RULE[type]); exc = unclear("NI5"); }
    else if (item.condition !== "met") fields.push("condition");
  }
  if (!channel) fields.push("channel");
  if (!type) fields.push("type");
  // NI6: otherwise "for any reason" within 60 days; worn or used items are not excluded.
  const ok = (v) => isIsoDate(v) && v <= asOf;
  let start = null;
  if (channel === "in_store") { if (ok(receipt.purchaseDate)) start = receipt.purchaseDate; else fields.push("purchaseDate"); }
  if (channel === "online") { if (ok(receipt.deliveryDate)) start = receipt.deliveryDate; else fields.push("deliveryDate"); } // NI1

  const finish = (unit, action) => {
    if (unit) return unit;
    if (fields.length) return missing(fields);
    const deadline = addDays(start, WINDOW_DAYS); // NA1
    const cites = channel === "online" ? ["NK-R01", "NI1", "NA1"] : ["NK-R01", "NA1"];
    if (asOf > deadline) return { status: "not_eligible", deadline: null, closedOn: deadline, reason: { kind: "window_closed" }, cites, a1: true };
    const requirements = ["NK-R02", ...(CONDITION_RULE[type] ? [CONDITION_RULE[type]] : []), ...(action === "return" ? ["NK-R07"] : [])];
    return { status: "eligible", deadline, closedOn: null, reason: { kind: "rule" }, cites, a1: true, requirements };
  };
  return { return: finish(ret, "return"), exchange: finish(exc, "exchange") };
}

export function evaluateNikeReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateNikeItem(receipt, item, asOf) }));
  return { asOf, items };
}
