import {addDays, isIsoDate} from "./engine.js";

function answer(status, id) {
  return {status, deadline:null, closedOn:null, a1:false, atLeast:false, notes:[], cites:["D-73"],
    reason:{kind:status === "not_supported" ? "not_supported" : "rule",id}};
}
function timed(deadline,asOf,notes,creditOnly) {
  const closed = asOf > deadline;
  return {...answer(closed ? "not_eligible":"eligible"), reason:{kind:closed ? "window_closed":"rule"},
    deadline:closed ? null : deadline, closedOn:closed ? deadline : null, notes, creditOnly};
}
function evaluate(receipt,item,asOf,action) {
  if (!["online_gap","online","in_store"].includes(receipt.channel)) return answer("not_supported","outside");
  if (receipt.channel === "in_store") return answer("needs_confirmation","store");
  if (item.condition === "defect") return answer("needs_confirmation","defect");
  if (item.category === "other") return answer("not_supported","category");
  if (item.category === "excluded") return answer("not_eligible","excluded");
  if (item.sale === "final") return answer("not_eligible","final");
  if (item.sale !== "ordinary") return answer("needs_confirmation","saleUnknown");
  if (!item.category || item.category === "unknown") return answer("needs_confirmation","category");
  if (item.category === "ring" && item.condition === "used") return answer("needs_confirmation","ringCondition");
  if (item.condition !== "good" && !(item.category === "bedding" && item.condition === "used")) return answer(item.condition === "used" ? "not_eligible" : "needs_confirmation",item.condition === "used" ? "condition" : "conditionUnknown");
  const specialized = ["ring","stocked","custom","art","decor"].includes(item.category);
  if (action === "exchange" && specialized) return answer("needs_confirmation","exchange");
  const purchased = item.category === "ring" || item.category === "decor";
  const anchor = purchased ? receipt.orderDate : (item.deliveryDate || receipt.deliveryDate);
  if (!isIsoDate(anchor) || anchor > asOf) return answer("needs_confirmation","date");
  const days = {ring:60,stocked:30,custom:7,art:30}[item.category] || 365;
  const deadline = item.category === "decor" ? anchor.slice(0,4)+"-12-23" : addDays(anchor,days);
  const notes = [];
  if (item.category === "decor") notes.push("Initiate and postmark by December 23 of the purchase year.");
  if (["stocked","custom","art"].includes(item.category)) notes.push("A 15% restocking fee applies.");
  if (action === "return") {
    const cap = {paypal:180,afterpay:120,amazon:90}[item.payment];
    notes.push(cap ? "Your payment provider allows refunds for "+cap+" days. Beyond that period, Quince issues store credit. Ask Quince which transaction date starts your payment window." :
      item.payment === "credit" ? "Gift-card or store-credit purchases are refunded to that balance." :
      item.payment === "split" ? "Gift-card or credit value is restored first; the remaining eligible balance goes to the other tender." :
      item.payment === "card" ? "Refund to original payment." : "Refund method depends on the original payment.");
  }
  return timed(deadline,asOf,notes,action === "return" && item.payment === "credit");
}
export function evaluateReceipt(receipt,asOf) {
  if (!isIsoDate(asOf)) throw new Error("Expected an ISO check date");
  return {asOf,items:(receipt.items ?? []).map(item => ({id:item.id,name:item.name,return:evaluate(receipt,item,asOf,"return"),exchange:evaluate(receipt,item,asOf,"exchange")}))};
}
