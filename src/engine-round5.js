import {addDays, isIsoDate} from "./engine.js";

// Holiday intervals refer to purchase/order date except for Talbots online (shipment).
export const policies = {
  skims: {days:30, holiday:["2026-10-29","2026-12-31","2027-02-01"]},
  fabletics: {days:30, online:"deliveryDate"},
  loft: {days:30, online:"shippedDate", lateCredit:true, holiday:["2026-11-12","2026-12-24","2027-01-31"]},
  "ann-taylor": {days:30, online:"shippedDate", lateCredit:true, holiday:["2026-11-12","2026-12-24","2027-01-31"]},
  talbots: {days:30, holiday:["2026-11-09","2026-12-24","2027-01-31"]},
  "lucky-brand": {days:60, holiday:["2026-10-01","2026-12-31","2027-01-31"]},
  "banana-republic-factory": {days:30, online:"deliveryDate"},
  "jcrew-factory": {days:30, holiday:["2026-11-04","2026-12-08","2027-01-08"]},
  aerie: {days:30},
  "nordstrom-rack": {days:40, holiday:["2026-10-05","2026-12-24","2027-01-18"]}
};

function result(status, message, fields = {}) {
  return {status, message, deadline:null, closedOn:null, notes:[], cites:[], reason:{kind:"rule"}, ...fields};
}
const confirm = message => result("needs_confirmation", message);
const excluded = message => result("not_eligible", message);
const later = (a,b) => a > b ? a : b;

function evaluate(store, receipt, item, asOf, exchange) {
  const policy = policies[store];
  const online = receipt.channel === "online_gap";
  if (!online && receipt.channel !== "in_store") return result("not_supported","Use the original seller’s policy.");
  if (exchange && store === "lucky-brand") return excluded("Lucky Brand offers no direct exchanges. Return the item and place a new order for another size, color or fit.");
  const factory = store === "banana-republic-factory";
  if (factory && item.state === "market") return excluded("Encore Market purchases are final sale.");
  if (factory && item.state === "conflict") return confirm("Contact Banana Republic Factory about a damaged or defective final-sale item.");
  if (item.state === "final") return excluded("This item is final sale.");
  if (store === "aerie" && online && item.special === "pending") return confirm("Online returns open after the entire order has shipped.");
  if (item.state !== "standard" && !(factory && item.state === "defect")) return confirm("Check the retailer’s terms for this item’s category, condition or sale label.");
  if (store === "skims" && exchange) return excluded("SKIMS offers a return for a refund or credit toward another order. Direct U.S. exchanges are unavailable.");
  if (store === "fabletics" && ["points","scrubs"].includes(item.special)) return excluded("Points redemptions and custom-embroidered scrubs are excluded.");
  if (store === "fabletics" && exchange && item.special === "inseam") return excluded("Short and Tall bottoms qualify only for returns.");
  if (item.special === "unsure" && !factory) return confirm("Confirm the item or purchase details with the retailer.");
  if (store === "skims" && !online && item.route === "mail" && item.special !== "email") return confirm("To return a store purchase online, SKIMS requires an email linked at purchase.");
  if (!online && item.route === "mail" && ["loft","ann-taylor","jcrew-factory","nordstrom-rack","lucky-brand","aerie","banana-republic-factory"].includes(store)) return excluded("Return this store purchase in a participating store.");
  if (item.route === "other") return result("not_supported","Use an authorized return location for this retailer.");
  if (online && item.route === "store" && item.special === "mailOnly") return excluded("This purchase must be returned by mail.");
  if (exchange && item.route === "mail" && (policy.lateCredit || ["nordstrom-rack","aerie"].includes(store))) return excluded("Merchandise exchanges are handled in store.");
  if (exchange && store === "aerie" && !["original","gift"].includes(item.proof)) return confirm(item.proof === "none" ? "A store may exchange this item for another size without proof. Confirm the exchange deadline." : "In store, you can exchange for equal or lesser value. Confirm the exchange deadline.");
  if (store === "jcrew-factory" && item.special === "cashMissing") return excluded("Cash purchases require the original receipt and government-issued ID.");
  if (item.proof === "none" && store === "lucky-brand" && !online) return excluded("An original sales receipt is required for an in-store purchase.");
  if (item.proof === "none" && policy.lateCredit) {
    if (online && exchange) return confirm("Without proof of an online purchase, the policy describes merchandise credit. Confirm a direct exchange.");
    return result("eligible","Current selling price as merchandise credit or an eligible in-store exchange, subject to final-sale exclusions.",{creditOnly:!exchange,noSetDeadline:true});
  }
  if (factory && item.state === "defect" && ["original","gift"].includes(item.proof)) return result("eligible","Damaged or defective merchandise may be returned or exchanged at any time.",{noSetDeadline:true});
  if (!["original","gift"].includes(item.proof)) return confirm("Ask the retailer to verify proof of purchase and available refund or exchange options.");
  if (item.proof === "gift" && !policy.lateCredit && !["talbots","aerie","skims","banana-republic-factory"].includes(store)) return confirm("Confirm gift receipt terms and refund method with the retailer.");
  const purchase = online ? receipt.orderDate : receipt.purchaseDate;
  const anchor = online && policy.online ? receipt[policy.online] : purchase;
  if (!isIsoDate(anchor) || anchor > asOf || (online && purchase && (!isIsoDate(purchase) || anchor < purchase))) return confirm("Check the purchase and applicable shipment or delivery date.");
  if (store === "aerie" && exchange) {
    const deadline = addDays(anchor,online ? 67 : 60);
    return asOf <= deadline ? result("eligible","Exchange in store with proof for an item of equal or lesser value.",{deadline}) : result("not_eligible","The standard in-store exchange window has passed.",{closedOn:deadline});
  }
  let end = addDays(anchor,policy.days + (online && store === "aerie" ? 7 : 0));
  const holidayDate = store === "talbots" && online ? receipt.shippedDate : purchase;
  if (policy.holiday) {
    const [start,last,extended] = policy.holiday;
    if (!isIsoDate(holidayDate) || holidayDate > asOf || (online && holidayDate < purchase)) return confirm("Check the date used to determine holiday eligibility.");
    if (holidayDate >= start && holidayDate <= last && item.special !== "collab") {
      if (exchange && ["talbots","nordstrom-rack"].includes(store)) {
        if (asOf > end && asOf <= extended) return confirm("The holiday extension explicitly covers returns. Confirm a holiday exchange with the store.");
      } else end = later(end,extended);
    }
  }
  let creditOnly = !exchange && item.proof === "gift";
  let message = exchange ? "Eligible for a merchandise exchange." : creditOnly ? "Gift returns receive merchandise credit." : "Within the published return window.";
  if (policy.lateCredit && online && item.route === "mail") message += " The retailer must receive the item by the refund deadline.";
  if (store === "jcrew-factory" && online) message += exchange ? " Request the exchange by the deadline." : " Request the return in time for receipt and processing by the deadline.";
  if (!exchange && online && item.route === "mail" && ["nordstrom-rack","banana-republic-factory"].includes(store)) message += " This is the policy window. Confirm mailing time before sending.";
  if (!exchange && online && item.route === "mail" && store === "lucky-brand") message += " Start your return in the portal by this date and keep the UPS drop-off receipt. Lucky Brand does not specify whether starting the request alone meets its deadline.";
  if (asOf > end && policy.lateCredit) return result("eligible","Current selling price as merchandise credit or an in-store exchange.",{noSetDeadline:true,creditOnly:!exchange});
  if (factory && !exchange && isIsoDate(purchase) && purchase.slice(5) >= "10-15" && purchase.slice(5) <= "12-24") {
    end = later(end, String(Number(purchase.slice(0,4))+1)+"-01-15");
  }
  if (factory && !exchange && asOf > end && online && !purchase) return confirm("Enter the order date to check the holiday return window.");
  if (factory && !exchange && asOf > end && item.special === "unsure" && asOf <= addDays(anchor,60)) return confirm("Confirm the Encore tier linked at purchase for an extended credit return.");
  if (asOf > end && factory && !exchange && ["premier","allAccess"].includes(item.special)) {
    end = later(end, addDays(anchor,item.special === "premier" ? 45 : 60));
    creditOnly = true;
    message = "Extended member return for a Merchandise Return Card.";
  }
  if (asOf > end && store === "aerie") {
    end = addDays(anchor,online ? 67 : 60);
    creditOnly = true;
    message = "Return for merchandise credit.";
    if (purchase >= "2026-10-23" && end < "2027-02-01" && asOf > end) {
      end = "2027-02-01"; creditOnly = false;
      message = "Holiday return with proof of purchase. Confirm the refund method.";
    }
  }
  if (asOf > end) {
    return result("not_eligible","The published window has passed.",{closedOn:end});
  }
  return result("eligible",message,{deadline:end,creditOnly});
}

export function evaluateReceipt(store,receipt,asOf) {
  if (!isIsoDate(asOf)) throw new Error("Expected an ISO check date");
  return {asOf,items:receipt.items.map(item => ({id:item.id,name:item.name,
    return:evaluate(store,receipt,item,asOf,false),exchange:evaluate(store,receipt,item,asOf,true)}))};
}
