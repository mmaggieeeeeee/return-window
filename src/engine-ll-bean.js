import { isIsoDate } from "./engine.js";

function outcome(status, kind, id, cite, extra = {}) {
  return {status, reason: {kind, id}, cites: [cite], deadline: null, closedOn: null, ...extra};
}
const uncertain = (id, cite) => outcome("needs_confirmation", "policy_ambiguity", id, cite);
const denied = (id, cite) => outcome("not_eligible", "rule", id, cite);

function evaluate(receipt, item, asOf) {
  if (!["online_gap", "in_store"].includes(receipt.channel) || ["partner", "clearance", "special"].includes(item.store)) {
    return outcome("not_supported", "not_supported", "seller", "LLB-R06");
  }
  if (!["regular", "outlet"].includes(item.store)) return uncertain("seller", "LLB-R06");
  if (item.reason === "personal") return denied("personal", "LLB-R05");
  if (item.condition === "dirty") return denied("dirty", "LLB-R05");
  if (["accident", "worn", "label", "disaster"].includes(item.condition)) return denied("excluded", "LLB-R05");
  if (!["ordinary","worn_once"].includes(item.condition)) return uncertain("condition","LLB-R05");
  if (!["fit","defect"].includes(item.reason)) return uncertain("reason","LLB-R05");
  if (!["yes","lookup"].includes(item.proof)) return uncertain("proof","LLB-R04");
  const start = receipt.channel === "online_gap" ? receipt.orderDate : receipt.purchaseDate;
  if (!isIsoDate(start) || start > asOf) return uncertain("date", "LLB-R01");
  if (start < "2018-02-09") return uncertain("legacy","LLB-R03");
  const nextYear = Number(start.slice(0,4)) + 1;
  const end = nextYear + (start.endsWith("-02-29") ? "-02-28" : start.slice(4));
  if (asOf > end) {
    if (item.reason === "defect") return uncertain("defect","LLB-R02");
    return outcome("not_eligible","window_closed",null,"LLB-R01",{closedOn:end});
  }
  return outcome("eligible","rule",null,"LLB-R01",{deadline:end,a1:true,defect:item.reason==="defect"});
}
function refund(payment, route) {
  if (payment === "card") return "original";
  if (["gift","gift_card","bucks"].includes(payment)) return payment;
  if (payment === "paypal") return route==="mail" ? "paypal_mail" : route==="store" ? "paypal_store" : "paypal_unknown";
  return "unknown";
}
export function evaluateBeanReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("Invalid as-of date");
  return {asOf,items:(receipt.items ?? []).map(item => {
    const both = evaluate(receipt,item,asOf);
    const payout = both.status==="eligible" ? refund(item.payment,item.route) : null;
    return {...item,return:{...both,payout,creditOnly:["gift","gift_card","bucks"].includes(payout)},exchange:{...both}};
  })};
}
