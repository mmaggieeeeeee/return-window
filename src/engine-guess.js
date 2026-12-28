import { addDays, isIsoDate } from "./engine.js";

function answer(status, id, details = {}) {
  return {status, deadline: null, closedOn: null, atLeast: false, reason: {kind: "rule", id}, cites: [], ...details};
}
const uncertain = id => answer("needs_confirmation", id);
const excluded = id => answer("not_eligible", id);
const unsupported = id => answer("not_supported", id);
function dated(asOf, deadline, details = {}) {
  return asOf > deadline ? answer("not_eligible", "closed", {closedOn: deadline, ...details})
    : answer("eligible", "within", {deadline, ...details});
}

function outcome(receipt, item, action, asOf) {
  if (receipt.channel === "online_third_party") return unsupported("otherSeller");
  if (receipt.channel === "in_store") return item.route === "mail" ? excluded("storeMail") : uncertain("storePurchase");
  if (receipt.channel !== "online_gap") return uncertain("channel");
  if (item.type === "gift_card") return excluded("giftCard");
  if (item.type === "kids" && item.route === "store") return excluded("kidsMail");
  if (item.type === "swim_missing") return excluded("liner");
  if (item.finalSale === "yes") return action === "return" ? excluded("finalSale") : uncertain("finalExchange");
  if (["worn", "missing_packaging"].includes(item.condition)) return excluded("condition");
  if (item.finalSale !== "no") return uncertain("unknownSale");
  if (!["original","defective"].includes(item.condition)) return uncertain("unknownCondition");
  if (item.type === "swim_unknown") return uncertain("unknownLiner");
  if (!["general","kids","swim_intact"].includes(item.type)) return uncertain("category");
  if (!["store","mail"].includes(item.route)) return uncertain("route");
  if (item.proof !== "invoice" && !(item.proof === "qr" && item.route === "store")) return uncertain("proof");
  if (!isIsoDate(receipt.shippedDate) || receipt.shippedDate > asOf) return uncertain("shipment");
  return dated(asOf, addDays(receipt.shippedDate, 30));
}
export function evaluateGuessReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("Invalid check date.");
  return {asOf, items: (receipt.items || []).map(item => {
    const result = {id:item.id, name:item.name};
    for (const action of ["return","exchange"]) {
      const unit = outcome(receipt,item,action,asOf);
      unit.cites = ["D-68"];
      unit.creditOnly = action === "return" && unit.status === "eligible" && item.payment === "credit";
      unit.paymentUnknown = action === "return" && unit.status === "eligible" && !["original","credit"].includes(item.payment);
      unit.courierExchange = action === "exchange" && item.route === "mail" && unit.status === "eligible";
      result[action] = unit;
    }
    return result;
  })};
}
