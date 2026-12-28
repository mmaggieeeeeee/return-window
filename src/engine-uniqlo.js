// UNIQLO (U.S.) rules engine (SPEC D-44). Pure, no DOM.
// evaluateUniqloReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/uniqlo-us-return-policy.md (UQ-Rxx, UQA1, UQI1–UQI11).
// Only the shared date helpers are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { LAST_DAY_OFFSET, HOLIDAY } from "./rules/uniqlo.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = () => unit("not_supported", { kind: "not_supported", id: "UQI11" }, ["UQI11"]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = []) => unit("needs_confirmation", { kind: "policy_ambiguity", id }, [...new Set([...cites, id])]);
const ruleNo = (id, text = id, cites = [id]) => unit("not_eligible", { kind: "rule", id, text }, cites);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// The form's "online" choice is online_gap; "elsewhere" is online_third_party (UQI11).
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const INNERWEAR = ["innerwear_opened", "innerwear_unopened", "innerwear_unsure"];

// UQ-R04 + UQI3: a purchase (online: shipped) date in the 2026 holiday period.
const isHoliday = (start) => start >= HOLIDAY.from && start <= HOLIDAY.to;

function requirementsFor(action, ctx, item) {
  const reqs = [];
  if (action === "return") {
    if (ctx.channel === "online") reqs.push(ctx.payInStore ? "UQ-R15:payInStore" : "UQ-R09:mail");
    else reqs.push(ctx.receiptType === "gift" ? "UQ-R11:gift" : "UQ-R10:receipt", "UQ-R10:store");
    if (item.condition === "defective") reqs.push("UQ-R08:defective");
  } else if (ctx.channel === "online") reqs.push("UQ-R02:exchange");
  else reqs.push(ctx.receiptType === "gift" ? "UQ-R11:giftExchange" : "UQ-R03:exchange", "UQ-R10:store");
  reqs.push("UQ-R05:condition");
  return reqs;
}

// The date window for one action, once no exclusion or missing input decides the result.
function windowUnit(action, ctx, item, asOf) {
  const std = addDays(ctx.start, LAST_DAY_OFFSET); // UQA1
  const holiday = isHoliday(ctx.start);
  const cites = [ctx.channel === "online" ? "UQ-R01" : "UQ-R03", "UQI1", "UQA1"];
  if (action === "exchange" && ctx.channel === "online") cites[0] = "UQ-R02";
  const extra = { requirements: requirementsFor(action, ctx, item) };
  if (action === "return") {
    if (ctx.receiptType === "gift") { cites.push("UQ-R11", "UQI9"); extra.creditOnly = true; }
    if (item.condition === "defective") cites.push("UQ-R08", "UQI7");
    // UQ-R04 + UQI3: a holiday purchase may be returned until 2027-01-31 (always later than the UQA1 date).
    const deadline = holiday && HOLIDAY.until > std ? HOLIDAY.until : std;
    const byHoliday = deadline !== std;
    if (byHoliday) cites.push("UQ-R04", "UQI3");
    if (asOf <= deadline) return unit("eligible", { kind: "rule" }, cites, { deadline, a1: !byHoliday, ...extra });
    return unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: deadline, a1: !byHoliday });
  }
  if (ctx.receiptType === "gift") cites.push("UQ-R11");
  // UQI4 (UQQ2): the standard exchange window first; for a holiday purchase, Needs confirmation through the holiday
  // return date (the notice names returns only); then Not eligible with no exact closing date.
  if (asOf <= std) return unit("eligible", { kind: "rule" }, holiday ? [...cites, "UQ-R04", "UQI4"] : cites, { deadline: std, a1: true, holidayExchange: holiday, ...extra });
  if (!holiday) return unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: std, a1: true });
  if (asOf <= HOLIDAY.until) return unclear("UQI4", [...cites.filter((c) => c !== "UQA1"), "UQ-R04"]);
  return unit("not_eligible", { kind: "window_closed", basis: "UQI4" }, [...cites.filter((c) => c !== "UQA1"), "UQ-R04", "UQI4"]);
}

export function evaluateUniqloItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  // UQI11: outside the supported channels or item kinds.
  if (channel === "elsewhere") return both(notSupported());
  if (["re_uniqlo", "utme", "exchanged"].includes(item.type)) return both(notSupported());

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "new" | "worn" | "defective" | other
  const innerwear = INNERWEAR.includes(item.type);
  // UQI6: worn, washed, altered or missing tags → Not eligible for both (UQ-R05, UQ-R06).
  if (cond === "worn") return both(ruleNo("UQ-R05", "UQ-R05", ["UQ-R05", "UQ-R06", "UQI6"]));
  // UQI7 (UQQ4): a defective item that also falls under another exclusion → Needs confirmation for both.
  if (cond === "defective" && (fs === "yes" || innerwear)) return both(unclear("UQI7", ["UQ-R08", "UQ-R06"]));
  if (fs === "yes") return both(ruleNo("UQ-R06", "UQ-R06:final", ["UQ-R06", "UQI5"]));
  // UQI8 (UQQ5): online innerwear is excluded; in store, opened → Not eligible, sealed → Needs confirmation.
  if (innerwear) {
    if (channel === "online") return both(ruleNo("UQ-R06", "UQ-R06:innerwear", ["UQ-R06", "UQI8"]));
    if (channel === "in_store") {
      if (item.type === "innerwear_opened") return both(ruleNo("UQ-R07", "UQ-R07", ["UQ-R07", "UQI8"]));
      if (item.type === "innerwear_unopened") return both(unclear("UQI8", ["UQ-R06", "UQ-R07"]));
      return both(missing(["innerwearOpened"], ["UQI8"]));
    }
  }
  // UQI7: a defective store purchase isn't covered by any source → Needs confirmation for both.
  if (cond === "defective" && channel === "in_store") return both(unclear("UQI7", ["UQ-R08", "UQ-R06"]));

  const ctx = { channel, receiptType: receipt.receiptType, payInStore: receipt.payInStore === "yes" };
  // UQI9 (UQQ6): no original or gift receipt → no store refund (UQ-R10); the exchange is judged separately below.
  const noReceipt = channel === "in_store" && ctx.receiptType === "none";

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!["new", "defective"].includes(cond)) fields.push("condition");
  if (channel === "in_store" && !["original", "gift", "none"].includes(ctx.receiptType)) fields.push("receipt");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  if (channel === "in_store") { if (ok(receipt.purchaseDate)) ctx.start = receipt.purchaseDate; else fields.push("purchaseDate"); }
  // UQI1 + UQI2 (UQQ3): online windows start on the shipped date; without it the result (and whether the holiday
  // period applies) can't be settled → Needs confirmation, no date.
  if (channel === "online") { if (ok(receipt.shippedDate)) ctx.start = receipt.shippedDate; else fields.push("shippedDate"); }

  const ret = noReceipt ? ruleNo("UQ-R10", "UQ-R10", ["UQ-R10", "UQI9"])
    : fields.length ? missing(fields, channel === "online" && fields.includes("shippedDate") ? ["UQI2"] : []) : windowUnit("return", ctx, item, asOf);
  if (fields.length) return { return: ret, exchange: missing(fields, ret.cites.includes("UQI2") ? ["UQI2"] : []) };
  let exc = windowUnit("exchange", ctx, item, asOf);
  // UQI7: the defective-item FAQ describes the return only; an exchange the window would allow → Needs confirmation.
  if (cond === "defective" && exc.status === "eligible") exc = unclear("UQI7", ["UQ-R08", "UQ-R06"]);
  // UQI9: no receipt → an exchange the window would allow → Needs confirmation (the no-receipt route is on the Gift page).
  if (noReceipt && exc.status === "eligible") exc = unclear("UQI9", ["UQ-R10", "UQ-R11"]);
  return { return: ret, exchange: exc };
}

export function evaluateUniqloReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateUniqloItem(receipt, item, asOf) }));
  return { asOf, items };
}
