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

function returnOutcome(receipt, item, asOf) {
  if (receipt.channel === "in_store") return uncertain("storePurchase");
  if (receipt.channel !== "online_gap") return uncertain("channel");
  if (item.route === "soho") return excluded("soho");
  if (item.route === "store" && item.type === "other") return excluded("storeCategory");
  if (["worn","tags_missing"].includes(item.condition)) return excluded("condition");
  if (item.condition !== "original") return uncertain("unknownCondition");
  if (!["mail","store"].includes(item.route)) return uncertain("route");
  if (item.proof !== "slip" && !(item.proof === "details" && item.route === "mail")) return uncertain("proof");
  const {shippedDate, orderDate, member} = receipt;
  if (orderDate && (!isIsoDate(orderDate) || orderDate > asOf)) return uncertain("dates");
  if (shippedDate && (!isIsoDate(shippedDate) || shippedDate > asOf || (orderDate && shippedDate < orderDate))) return uncertain("dates");
  const holiday = orderDate >= "2026-10-22" && orderDate <= "2026-12-24";
  if (!shippedDate) return uncertain("shipment");
  const standard = addDays(shippedDate, member === "yes" ? 45 : 30);
  if (!["yes","no"].includes(member) && !holiday) return uncertain("member");
  if (!orderDate && shippedDate >= "2026-10-22" && shippedDate <= "2027-01-31") return uncertain("orderDate");
  if (holiday && !["yes","no"].includes(member) && addDays(shippedDate,45) > "2027-01-31") return uncertain("member");
  if (holiday && standard > "2027-01-31") return uncertain("overlap");
  if (item.route === "store") return uncertain("storeRoute");
  return dated(asOf, holiday ? "2027-01-31" : standard, {holiday});
}
export function evaluateCalvinKleinReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("Invalid check date.");
  return {asOf, items: (receipt.items || []).map(item => {
    const other = receipt.channel === "online_third_party";
    const ret = other ? unsupported("otherSeller") : returnOutcome(receipt,item,asOf);
    const exchange = other ? unsupported("otherSeller") : excluded("exchange");
    ret.cites = exchange.cites = ["D-69"];
    ret.mail = item.route === "mail";
    return {id:item.id,name:item.name,return:ret,exchange};
  })};
}
