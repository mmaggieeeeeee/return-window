import {addDays, isIsoDate} from "./engine.js";

export const categories = {
  jcpenney:{size:"Eligible online size exchange: single unit, same item and address",restricted:"Furniture, electronics or special merchandise"},
  dillards:{clearanceCenter:"Return to a Clearance Center",holiday:"Receipt confirms seasonal January 10 extension"},
  bloomingdales:{short:"Eligible 14-day CHANEL, Rebag or pre-owned purchase",restricted:"Furniture, mattress, rug or special designer policy",outlet:"Return regular-store purchase at outlet"},
  saks:{excluded:"Gourmet, personalized or required hygiene seal or dress tag missing",fault:"Arrived damaged or defective"},
  "neiman-marcus":{short:"CHANEL handbag, accessory, apparel or shoes",excluded:"Altered, special order, personalized, perishable or cloth face mask"},
  "victorias-secret":{clearance:"Ordinary sale or clearance in original condition"},
  ugg:{fault:"Warranty or workmanship claim"},
  aeropostale:{}, rue21:{excluded:"Clearance, intimate apparel or pierced jewelry"},
  "hot-topic":{collectible:"Collectible",excluded:"Online clearance, costume or costume-related item",restricted:"Other special category"},
  "tommy-bahama":{outlet:"Outlet purchase and outlet exchange for equal or greater value",swimOutlet:"Outlet swimwear"},
  lacoste:{holiday:"Order confirms the 2026 holiday offer",started:"Return already started: check shipping deadline"},
  bombas:{}
};
const rules = {
  jcpenney:["orderDate",60], dillards:["orderDate",30], bloomingdales:["deliveryDate",30],
  saks:["deliveryDate",30], "neiman-marcus":["deliveryDate",30], "victorias-secret":["shippedDate",30],
  ugg:["deliveryDate",30], aeropostale:["orderDate",60], rue21:["orderDate",14],
  "hot-topic":["orderDate",30], "tommy-bahama":["orderDate",45], lacoste:["deliveryDate",30], bombas:["orderDate",30]
};
export const onlineFields = Object.fromEntries(Object.entries(rules).map(([id,[field]]) =>
  [id,{online:["jcpenney","hot-topic"].includes(id) ? "deliveryDate" : field}]));
const holidays = {
  jcpenney:["2026-10-01","2027-01-31","2027-01-31"],
  bloomingdales:["2026-11-15","2026-12-25","2027-01-25"],
  "neiman-marcus":["2026-11-15","2026-12-15","2027-01-15"],
  saks:["2026-11-15","2026-12-15","2027-01-15"],
  "victorias-secret":["2026-10-28","2026-12-24","2027-01-30"],
  aeropostale:["2026-10-01","2026-12-31","2027-01-31"],
  "hot-topic":["2026-11-01","2026-12-24","2027-01-31"],
  "tommy-bahama":["2026-11-01","2026-12-24","2027-01-31"]
};
function result(status,message,extra={}) {
  return {status,message,deadline:null,closedOn:null,notes:[],cites:[],reason:{kind:"rule"},...extra};
}
const check = message => result("needs_confirmation",message);
const deny = message => result("not_eligible",message);
function decide(id,r,item,today,exchange) {
  const online = r.channel === "online_gap";
  const mail = item.route === "mail";
  const kind = item.special;
  if ((!online && r.channel !== "in_store") || item.route === "other") return result("not_supported","Check the original seller or U.S. purchase location.");
  if (kind === "fault") return check("Contact the retailer about the damage or warranty claim and its deadline.");
  if (item.state === "final" || kind === "excluded" || kind === "swimOutlet") return deny("This merchandise is final sale or excluded from this request.");
  if (!["mail","store"].includes(item.route) || item.state !== "standard" || (kind !== "ordinary" && !Object.hasOwn(categories[id],kind))) return check("Confirm the item, condition and return location.");
  if (kind === "restricted") return check("This category has special terms. Confirm the item-specific cutoff.");
  if (kind === "clearanceCenter" || (id === "bloomingdales" && kind === "outlet")) return deny("Use a participating full-price store or an eligible mail route.");
  if (id === "saks" && exchange && mail) return deny("Ask a Style Advisor in a Saks Fifth Avenue store for an exchange.");
  if (id === "tommy-bahama" && kind === "outlet" && !exchange) return deny("Outlet purchases are exchange-only. No refund or store credit.");
  if (id === "bombas" && online && !mail) return deny("Start the direct online order return online.");
  if (id === "rue21" && (online || mail)) return check("The 14-day exchange and gift-card policy is verified for store purchases. Check this order or route with rue21.");
  if (!online && ["dillards","lacoste","bombas"].includes(id)) return check("Confirm the policy for the original store purchase.");
  if (!online && mail) return check("Confirm whether the store purchase can be returned by mail.");
  if (online && !mail && id === "lacoste") return check("Confirm store acceptance or use the online return label.");
  if (item.proof !== "original" && !(item.proof === "gift" && ["aeropostale","jcpenney"].includes(id))) return check("Provide an original receipt or confirm gift, lookup or merchandise-credit terms.");
  const purchase = online ? r.orderDate : r.purchaseDate;
  const [field,ordinaryDays] = rules[id];
  let start = online ? r[field] : purchase, days = ordinaryDays;
  let action = exchange ? "Exchange" : "Return", creditOnly = false;
  let message = exchange ? "Exchange eligible merchandise, subject to stock." : "Return eligible merchandise with proof of purchase.";
  const valid = date => isIsoDate(date) && date <= today;
  if (!valid(purchase)) return check("Confirm the purchase or order date.");
  const promo = holidays[id];
  const seasonal = promo && purchase >= promo[0] && purchase <= promo[1];
  let extension = seasonal && !exchange ? promo[2] : null;
  if (id === "bombas") {
    if (exchange) return result("eligible","Request an exchange under the Happiness Guarantee. No final date is published.",{noSetDeadline:true});
    days = ["11","12"].includes(purchase.slice(5,7)) ? 60 : 30;
  } else if (id === "rue21") {
    creditOnly = !exchange;
    message = exchange ? "Bring the original receipt and tagged item for an exchange." : "Return for a gift card. Bring photo ID; cash refunds are unavailable.";
  } else if (id === "lacoste" && kind === "started" && !exchange) {
    action = "Ship return"; start = item.eventDate; days = 14;
    message = "Ship the registered return within 14 days of starting it.";
  } else if (id === "jcpenney" && exchange) {
    if (online && kind !== "size") return check("Confirm that the exchange is offered for this same-item size change and single-unit order.");
    start = online ? r.deliveryDate : purchase;
  } else if (id === "tommy-bahama" && kind === "outlet" && exchange) {
    if (online || mail) return check("Confirm the original outlet receipt and return in an outlet.");
    days = 30; message = "Exchange at a Tommy Bahama Outlet for equal or greater value.";
  } else if (exchange && !(id === "ugg" || (id === "aeropostale" && !mail))) {
    return check("Confirm exchange availability, route and cutoff with the retailer.");
  }
  if (kind === "short") {start = purchase; days = 14; extension = null;}
  if (kind === "collectible") {
    if (seasonal) return check("Confirm whether the collectible's seven-day limit qualifies for holiday extension.");
    start = online ? r.deliveryDate : purchase; days = 7;
  }
  if (id === "dillards" && mail) {action = "Warehouse must receive return";message = "Allow transit time so the online return reaches Dillard's by the cutoff.";}
  if (id === "hot-topic") {action = "Initiate return";message = "Start the return by this date.";}
  if (kind === "holiday" && id === "dillards") {
    if (purchase < "2026-11-01" || purchase > "2026-12-11") return check("Verify the holiday purchase dates on the receipt.");
    extension = "2027-01-10";
  }
  if (id === "neiman-marcus" && kind === "short" && purchase >= "2026-11-23" && purchase <= "2026-12-25") extension = "2027-01-08";
  if (kind === "holiday" && id === "lacoste") {
    if (purchase < "2026-11-01" || purchase > "2027-01-31") return check("Verify the qualifying holiday purchase date.");
    start = purchase; extension = "2027-01-31";
  }
  if (!valid(start) || start < purchase) return check("Confirm the qualifying receipt, shipment, delivery or return-start date.");
  const ordinary = addDays(start,days);
  let end = extension && extension > ordinary ? extension : ordinary;
  if (["saks","neiman-marcus"].includes(id) && extension) end = extension;
  if (today > end) {
    if (id === "bombas") return result("eligible","The refund period ended. Contact Bombas for store credit under the Happiness Guarantee.",{creditOnly:true,noSetDeadline:true});
    if (id === "aeropostale" && exchange && seasonal && today <= promo[2]) return check("Confirm whether the return extension also covers this exchange.");
    return result("not_eligible","The published window has closed. "+message,{closedOn:end});
  }
  if (id === "saks" && mail) message += " The mailed return fee is $9.95.";
  return result("eligible",message,{deadline:end,action,creditOnly});
}
export function evaluateReceipt(id,receipt,asOf) {
  if (!Object.hasOwn(rules,id) || !isIsoDate(asOf)) throw Error("Invalid retailer or check date");
  return {asOf,items:receipt.items.map(item=>({id:item.id,name:item.name,return:decide(id,receipt,item,asOf,false),exchange:decide(id,receipt,item,asOf,true)}))};
}
