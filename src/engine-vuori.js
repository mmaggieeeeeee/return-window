// Vuori (U.S.) rules engine (SPEC D-60). Pure, no DOM.
// evaluateVuoriReceipt(receipt, asOf) → per-item return and exchange results, same unit shape as the other engines.
// Every branch cites sources/vuori-us-return-policy.md (VU-Rxx, VUA1, VUI1–VUI11). Only the shared date helpers are
// reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { WINDOW_DAYS, AMAZON_PAY_ORIGINAL_DAYS } from "./rules/vuori.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = () => unit("not_supported", { kind: "not_supported", id: "VUI11" }, ["VUI11"]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const ruleNo = (text, cites) => unit("not_eligible", { kind: "rule", id: text.split(":")[0], text }, cites);

// VU-R04 + VUI3 (VUQ3): Vuori offers no direct exchanges → every in-scope exchange is Not eligible, no date.
const exchangeUnit = () => ruleNo("VU-R04", ["VU-R04", "VUI3"]);

// VUI11 (VUQ7): online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

function requirementsFor(ctx, defective) {
  const reqs = ["VU-R03:proof", defective ? "VU-R03:defective" : "VU-R03:condition", ctx.channel === "online" ? "VU-R07:online" : "VU-R07:instore", "VU-R11:country"];
  if (ctx.amazonPay !== "no") reqs.push("VU-R02:amazon");
  return reqs;
}

// VU-R01 + VUA1 + VUI2: the return must reach Vuori by day 120 (inclusive). VU-R02 + VUI4: the payout by day and answer.
function returnWindow(ctx, asOf, defective) {
  const deadline = addDays(ctx.start, WINDOW_DAYS);
  const cites = ["VU-R01", ctx.channel === "online" ? "VUI1" : null, "VUA1", "VUI2"];
  if (defective) cites.push("VU-R03", "VUI7");
  if (ctx.amazonPay !== "no") cites.push("VU-R02", "VUI4");
  // VUI10: a November/December purchase keeps the standard window (no holiday extension); the result says so.
  const holiday = ["11", "12"].includes(ctx.start.slice(5, 7));
  if (holiday) cites.push("VU-R12", "VUI10");
  const cc = cites.filter(Boolean);
  if (asOf > deadline) return unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: deadline, a1: true, defective });
  const day90 = addDays(ctx.start, AMAZON_PAY_ORIGINAL_DAYS);
  let payout = "original", originalUntil = null;
  if (ctx.amazonPay === "yes") {
    if (asOf <= day90) { payout = "original_then_gift_card"; originalUntil = day90; } else payout = "gift_card";
  } else if (ctx.amazonPay !== "no") { payout = "conditional"; originalUntil = day90; }
  return unit("eligible", { kind: "rule" }, cc, {
    deadline, a1: true, payout, originalUntil, giftCardOnly: payout === "gift_card", defective, holiday,
    requirements: requirementsFor(ctx, defective),
  });
}

function evaluateReturn(receipt, item, asOf, channel) {
  // VUI8: no proof → Not eligible (VU-R03).
  if (receipt.proof === "no") return ruleNo("VU-R03:proof", ["VU-R03", "VUI8"]);
  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "original" | "worn" | "defective" | other = not answered / not sure
  // VUI7 (VUQ6): defect is decided first. Final Sale + defective → Not eligible under the published U.S. policy.
  if (fs === "yes") return ruleNo(cond === "defective" ? "VU-R05:defective" : "VU-R05", cond === "defective" ? ["VU-R05", "VUI7"] : ["VU-R05", "VUI5"]);
  if (cond === "defective" && fs !== "no") return missing(["finalSale"], ["VU-R05", "VUI5", "VUI7"]);
  // VUI6 (VUQ5): worn, not defective → Not eligible whatever the Final Sale answer (both answers give Not eligible).
  if (cond === "worn") return ruleNo("VU-R03:worn", ["VU-R03", "VUI6"]);
  const defective = cond === "defective";

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!["original", "defective"].includes(cond)) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, amazonPay: ["yes", "no"].includes(receipt.amazonPay) ? receipt.amazonPay : "unsure" };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate"); else ctx.start = receipt.purchaseDate;
  } else if (channel === "online") {
    // VUI1 (VUQ1): online orders count from the order date; the delivery date is not used.
    if (!ok(receipt.orderDate)) fields.push("orderDate"); else ctx.start = receipt.orderDate;
  }
  if (fields.length) return missing(fields);
  return returnWindow(ctx, asOf, defective);
}

export function evaluateVuoriItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return { return: notSupported(), exchange: notSupported() };
  return { return: evaluateReturn(receipt, item, asOf, channel), exchange: exchangeUnit() };
}

export function evaluateVuoriReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateVuoriItem(receipt, item, asOf) }));
  return { asOf, items };
}
