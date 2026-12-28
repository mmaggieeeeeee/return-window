import {addDays, isIsoDate} from "./engine.js";

function answer(status, id) {
  return {status, deadline:null, closedOn:null, a1:false, atLeast:false, notes:[], cites:["D-72"],
    reason:{kind:status === "not_supported" ? "not_supported" : "rule",id}};
}
function timed(deadline,asOf,notes,creditOnly) {
  const closed = asOf > deadline;
  return {...answer(closed ? "not_eligible":"eligible"), reason:{kind:closed ? "window_closed":"rule"},
    deadline:closed ? null : deadline, closedOn:closed ? deadline : null, notes, creditOnly};
}
function evaluate(receipt,item,asOf,action) {
  if (!["online_gap","online","in_store"].includes(receipt.channel)) return answer("not_supported","outside");
  if (item.condition === "defect") return answer("needs_confirmation","defect");
  if (item.category === "excluded") return answer("not_eligible","excluded");
  if (item.sale === "final") return answer("not_eligible","final");
  if (item.sale !== "ordinary") return answer("needs_confirmation","saleUnknown");
  if (!item.category || item.category === "unknown") return answer("needs_confirmation","category");
  if (item.condition !== "good") return answer(item.condition === "used" ? "not_eligible" : "needs_confirmation",item.condition === "used" ? "condition" : "conditionUnknown");
  const retail = receipt.channel === "in_store";
  if (action === "exchange" && ["already","other","outside"].includes(item.swap)) return answer("not_eligible","variant");
  if (action === "exchange" && retail) return answer("needs_confirmation","store");
  if (action === "exchange" && item.swap !== "size") return answer("needs_confirmation","exchangeUnknown");
  const date = retail ? receipt.purchaseDate : (item.deliveryDate || receipt.deliveryDate);
  if (!isIsoDate(date) || date > asOf) return answer("needs_confirmation","date");
  const notes = action === "exchange" ? ["Start the exchange within 30 days; return the original item within the delivery-based period to avoid a charge."] :
    [retail ? "Bring the item to a Reformation store." : "Drop off and obtain the carrier scan, or take the item to a store, by the deadline. Creating a label alone is insufficient.",
     "Original-payment refunds are available. Optional RefCredit is a separate choice. A U.S. mail return generally has an $8 fee per order, with published exceptions."];
  return timed(addDays(date,30),asOf,notes,false);
}
export function evaluateReceipt(receipt,asOf) {
  if (!isIsoDate(asOf)) throw new Error("Expected an ISO check date");
  return {asOf,items:(receipt.items ?? []).map(item => ({id:item.id,name:item.name,return:evaluate(receipt,item,asOf,"return"),exchange:evaluate(receipt,item,asOf,"exchange")}))};
}
