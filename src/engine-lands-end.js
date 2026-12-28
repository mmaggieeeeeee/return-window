import { addDays, isIsoDate } from "./engine.js";

function outcome(status, id, rule, extra = {}) {
  return {status, reason: {kind: "rule", id}, cites: [rule], deadline: null, closedOn: null, payout: null, requirements: [], ...extra};
}

function evaluateReturn(receipt, item, asOf) {
  if (["personalized", "outlet"].includes(item.type)) return outcome("not_eligible", item.type, item.type === "outlet" ? "LE-R05" : "LE-R04");
  if (item.finalSale === "yes") return outcome("not_eligible", "final", "LE-R05");
  if (receipt.channel === "in_store" && item.condition === "unsellable") return outcome("not_eligible", "condition", "LE-R06");
  if (item.proof === "none") return outcome("not_eligible", "noProof", "LE-R02");
  if (item.finalSale !== "no") return outcome("needs_confirmation", "unknownFinal", "LE-R05");
  if (!["receipt", "located"].includes(item.proof)) return outcome("needs_confirmation", "lookup", "LE-R02");
  if (!["ordinary", "logo_uniform", "plain_uniform", "hemmed"].includes(item.type)) return outcome("needs_confirmation", "category", "LE-R07");
  if (receipt.channel === "in_store") return outcome("needs_confirmation", item.condition === "sellable" ? "carryOut" : "unknownCondition", "LE-R06");
  if (!isIsoDate(receipt.shipped) || receipt.shipped > asOf) return outcome("needs_confirmation", "shipment", "LE-R01");
  const deadline = addDays(receipt.shipped, 90);
  if (asOf > deadline) return outcome("not_eligible", "late", "LE-R01", {closedOn: deadline});
  const payout = item.type === "logo_uniform" ? "logo_credit" : item.refund === "credit" ? "elective_credit" : "original";
  return outcome("eligible", "received", item.type === "logo_uniform" ? "LE-R03" : "LE-R01", {deadline, payout, creditOnly: payout === "logo_credit"});
}

export function evaluateLandsEndReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("Invalid check date");
  return {asOf, items: receipt.items.map(item => {
    if (!["online_gap", "in_store"].includes(receipt.channel)) {
      const unsupported = outcome("not_supported", "outside", "LE-R07");
      return {id: item.id, name: item.name, return: unsupported, exchange: {...unsupported}};
    }
    return {id: item.id, name: item.name, return: evaluateReturn(receipt, item, asOf),
      exchange: outcome("not_eligible", "reorder", "LE-R08")};
  })};
}
