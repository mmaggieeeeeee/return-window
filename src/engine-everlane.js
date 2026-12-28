import { addDays, isIsoDate } from "./engine.js";
import { HOLIDAY } from "./rules/everlane.js";

const unit = (status, reason, cites, extra = {}) => ({
  status, deadline: null, closedOn: null, a1: false, atLeast: false, reason, cites, ...extra,
});
const decision = (status, id, ...cites) => unit(status, { kind: "rule", id }, cites);
const unsure = (id, ...cites) => decision("needs_confirmation", id, ...cites);
const no = (id, ...cites) => decision("not_eligible", id, ...cites);

function windowFor(action, receipt, item, asOf) {
  if (receipt.channel === "in_store") {
    return action === "return" ? unsure("storeWindow", "EVI4") : no("storeExchange", "EV-R05", "EVI5");
  }
  const shipped = receipt.shippedDate;
  const ordered = receipt.orderDate;
  if ((shipped && (!isIsoDate(shipped) || shipped > asOf)) || (ordered && (!isIsoDate(ordered) || ordered > asOf)) || (ordered && shipped && shipped < ordered)) {
    return unsure("conflict", "EVI1");
  }
  if (!shipped && !ordered) return unsure("needShip", "EV-R01", "EVI1");
  const holiday = shipped && shipped >= HOLIDAY.first && shipped <= HOLIDAY.last;
  const holidayReturn = holiday && action === "return";
  const deadline = holidayReturn ? HOLIDAY.deadline : addDays(shipped || ordered, 30);
  const cites = ["EV-R01", holidayReturn ? "EV-R02" : "EVA1"];
  if (!shipped) cites.push("EVI1");
  if (action === "exchange") cites.push("EV-R05", "EVI3");
  const atLeast = !shipped || Boolean(holiday && !holidayReturn);
  if (asOf > deadline) {
    if (item.defect === "yes") return unsure("defect", "EVI6");
    if (!shipped) return unsure("needShip", "EVI1");
    if (atLeast) return unsure("holidayExchange", "EVI3");
    return unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: deadline, a1: !holidayReturn });
  }
  return unit("eligible", {kind: "rule"}, cites, {deadline, atLeast, holidayReturn, fromOrder: !shipped, a1: !holidayReturn});
}

export function evaluateEverlaneItem(receipt, item, asOf) {
  const both = (answer) => ({return: answer, exchange: {...answer}});
  if (!["in_store","online","online_gap"].includes(receipt.channel)) {
    const known = ["online_third_party","elsewhere"].includes(receipt.channel);
    return both(known ? unit("not_supported", {kind:"not_supported",id:"outside"}, ["EVI12"]) : unsure("channel","EVI12"));
  }
  // EVQ5 requires evaluating defects before the ordinary exclusions.
  const defect = item.defect === "yes";
  const result = {};
  for (const action of ["return", "exchange"]) {
    const window = windowFor(action, receipt, item, asOf);
    let answer = window;
    if (defect && (item.finalSale === "yes" || window.reason.id === "defect")) answer = unsure("defect", "EVI6");
    else if (item.type === "gift_card") answer = no("giftCard","EV-R04");
    else if (item.finalSale === "yes") answer = no("final","EV-R04");
    else if (item.type === "underwear" && item.packaging === "opened") answer = no("opened","EV-R04","EVI7");
    else if (["worn","missing_tags"].includes(item.condition)) answer = no("condition","EV-R03");
    else if (action === "exchange" && receipt.channel === "in_store") answer = window;
    else if (item.finalSale !== "no") answer = unsure("finalUnknown","EVI8");
    else if (!["general","underwear"].includes(item.type)) answer = unsure("category","EVI7");
    else if (item.type === "underwear") answer = unsure("underwear","EV-R04","EVI7");
    else if (item.condition !== "original") answer = unsure("conditionUnknown","EV-R03");
    else if (!["yes","no"].includes(item.defect) && window.status !== "eligible") answer = unsure("defectUnknown","EVI6");
    const requirements = [receipt.channel === "in_store" ? "store" : "online", "condition"];
    if (action === "exchange" && receipt.channel !== "in_store") requirements.push("exchange");
    const creditOnly = action === "return" && receipt.payment === "credit" && answer.status === "eligible";
    result[action] = {...answer, defect, payment: receipt.payment, creditOnly, requirements,
      futureHoliday: isIsoDate(receipt.shippedDate) && receipt.shippedDate.slice(0,4) > "2026" && ["11","12"].includes(receipt.shippedDate.slice(5,7))};
  }
  return result;
}
export function evaluateEverlaneReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  return {asOf, items: (receipt.items ?? []).map(item => ({id:item.id, name:item.name ?? "", ...evaluateEverlaneItem(receipt,item,asOf)}))};
}

