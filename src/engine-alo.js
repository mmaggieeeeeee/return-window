// Alo (U.S.) rules engine (#25, SPEC D-26, D-27). Pure, no DOM.
// evaluateAloReceipt(receipt, asOf) → per-item refund ("return") and exchange results, same unit shape as the
// Gap and lululemon engines. Every branch cites sources/alo-us-return-policy.md (ALO-Rxx, AA1, ALI1–ALI8).
// The Gap and lululemon engines are not changed; only the shared date helpers are reused.
import { isIsoDate, addDays } from "./engine.js";
import { WINDOW_DAYS, HOLIDAY, HOLIDAY_MONTH_DAY, ITEM_TYPES } from "./rules/alo.js";

const notSupported = (id) =>
  ({ status: "not_supported", deadline: null, closedOn: null, reason: { kind: "not_supported", id }, cites: [id], a1: false });
const missing = (fields) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "missing_input", fields }, cites: [], a1: false });
const unclear = (id) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "policy_ambiguity", id }, cites: [id], a1: false });
const ruleNo = (id, text = id) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "rule", id, text }, cites: [id], a1: false });
const closedNoDate = (basis) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "window_closed", basis }, cites: [basis], a1: false });

const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// ALO-R02 + ALI7 (2026, Dec 10 included); ALI3: the same month-days in any other year are unverified.
function holidayFor(date) {
  if (date >= HOLIDAY.from && date <= HOLIDAY.to) return { verified: true, J: HOLIDAY.until };
  const md = date.slice(5);
  if (md >= HOLIDAY_MONTH_DAY.from && md <= HOLIDAY_MONTH_DAY.to)
    return { verified: false, J: `${Number(date.slice(0, 4)) + 1}-${HOLIDAY_MONTH_DAY.untilMonthDay}` };
  return null;
}

function requirementsFor(action, channel, type) {
  const reqs = ["ALO-R04:tags", "ALO-R04:unused", "ALO-R04:proof"];
  if (type === "bag") reqs.push("ALO-R05");
  if (type === "sunglasses") reqs.push("ALO-R06");
  if (action === "return") reqs.push(channel === "online" ? "ALO-R09" : "ALO-R10");
  else { if (type === "exchange_only") reqs.push("ALO-R07:size"); reqs.push("ALO-R11"); }
  return reqs;
}

function eligibleOrClosed(deadline, cites, a1, asOf, extra) {
  if (asOf <= deadline) return { status: "eligible", deadline, closedOn: null, reason: { kind: "rule" }, cites, a1, ...extra };
  return { status: "not_eligible", deadline: null, closedOn: deadline, reason: { kind: "window_closed" }, cites, a1 };
}

// AA1: purchase + 30 calendar days, inclusive. ALI1: online purchase date = order date.
function windowUnit(action, channel, type, purchase, asOf) {
  const std = addDays(purchase, WINDOW_DAYS);
  const h = holidayFor(purchase);
  const base = channel === "online" ? ["ALO-R01", "ALI1", "AA1"] : ["ALO-R01", "AA1"];
  const extra = { requirements: requirementsFor(action, channel, type),
    // ALO-R07: Exchange Only = another size of the same item. ALO-R11: any other item may be exchanged for a different size
    // or a different item, chosen in the return portal ("any_item" = general exchange eligibility, no specific replacement).
    ...(action === "exchange" ? { exchangeScope: type === "exchange_only" ? "same_item_other_size" : "any_item" } : {}) };
  if (!h) return eligibleOrClosed(std, base, true, asOf, extra);
  const last = std > h.J ? std : h.J;
  const id = h.verified ? "ALI2" : "ALI3";
  if (action === "exchange") {
    // D-28 (ALI2/ALI3 v2): the standard rule supports the exchange through purchase + 30 (AA1); after that the
    // holiday (or an unverified season's extension) could still matter, so Needs confirmation; then closed, no date.
    if (asOf <= std) return eligibleOrClosed(std, [...base, id], true, asOf, { ...extra, holidayMayExtend: id });
    return asOf <= last ? unclear(id) : closedNoDate(id);
  }
  if (!h.verified) return asOf <= last ? unclear("ALI3") : closedNoDate("ALI3"); // refund unchanged (v1)
  // ALO-R02: refund through January 10, 2027 (always later than purchase + 30 for Nov 8 – Dec 10 purchases).
  const cites = ["ALO-R02", ...(purchase === HOLIDAY.to ? ["ALI7"] : []), ...(channel === "online" ? ["ALI1"] : [])];
  return eligibleOrClosed(h.J, cites, false, asOf, extra);
}

function datesMissing(channel, r, asOf) {
  const ok = (v) => isIsoDate(v) && v <= asOf;
  if (channel === "in_store") return ok(r.purchaseDate) ? [] : ["purchaseDate"];
  return ok(r.orderDate) ? [] : ["orderDate"]; // ALI1: the delivery date isn't used
}

export function evaluateAloItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") { const u = notSupported("ALI6"); return { return: u, exchange: structuredClone(u) }; }

  const type = ITEM_TYPES.includes(item.type) ? item.type : null;
  const both = (u) => ({ return: u, exchange: structuredClone(u) });
  if (type === "final_sale") return both(ruleNo("ALO-R08"));
  if (item.condition === "defective") return both(unclear("ALI5"));
  if (item.condition === "used") return both(ruleNo("ALO-R04"));

  // Per-action outcomes fixed by a rule before any date is needed.
  let ret = null, exc = null;
  const retFields = [], excFields = [];
  if (type === "exchange_only") {
    ret = ruleNo("ALO-R07", "ALO-R07:return"); // ALI8: no refund
    if (item.exchangeFor === "different") exc = ruleNo("ALO-R07", "ALO-R07:different");
    else if (item.exchangeFor !== "size") excFields.push("exchangeFor");
  }
  if (type === "bag" || type === "sunglasses") {
    const rule = type === "bag" ? "ALO-R05" : "ALO-R06";
    if (item.parts === "no") { ret ??= ruleNo(rule); exc ??= unclear("ALI4"); } // ALI4: the rule names returns only
    else if (item.parts !== "yes") { retFields.push("parts"); excFields.push("parts"); }
  }

  const common = [];
  if (!channel) common.push("channel");
  if (!type) common.push("type");
  if (item.condition !== "unused") common.push("condition");
  if (channel) common.push(...datesMissing(channel, receipt, asOf));
  const purchase = channel === "online" ? receipt.orderDate : receipt.purchaseDate;

  const finish = (unit, action, fields) => {
    if (unit) return unit;
    const all = [...common, ...fields];
    if (all.length) return missing(all);
    return windowUnit(action, channel, type, purchase, asOf);
  };
  return { return: finish(ret, "return", retFields), exchange: finish(exc, "exchange", excFields) };
}

export function evaluateAloReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateAloItem(receipt, item, asOf) }));
  return { asOf, items };
}
