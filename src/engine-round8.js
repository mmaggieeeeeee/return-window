import {addDays, isIsoDate} from "./engine.js";

// Ordinary direct U.S. purchases. The evidence and dated exceptions are in sources/round8.
const purchase = "orderDate", ship = "shippedDate", delivery = "deliveryDate";
const policies = {
  "new-balance": [ship,45], puma:[delivery,30], reebok:[delivery,30], arcteryx:[purchase,null],
  jjill:[ship,60], "vineyard-vines":[purchase,60], "brooks-brothers":[purchase,60],
  "duluth-trading":[purchase,"year"], spanx:[delivery,30], carhartt:[purchase,180],
  vans:[purchase,30], timberland:[ship,30], sorel:[purchase,60], rei:[purchase,90],
  "dicks-sporting-goods":[ship,90], "foot-locker":[ship,45], skechers:[ship,45],
  crocs:[purchase,30], "dr-martens":[purchase,30], boden:[delivery,30]
};
export const categories = {
  "new-balance":{}, puma:{launch:"Designated 15-day launch",excluded:"Custom item, gift card or bodywear"},
  reebok:{shoe:"Footwear in original box",instant:"Instant Refund already selected",extended:"Reshop granted an extension",label:"Existing return label"},
  arcteryx:{excluded:"Outlet, ReBIRD Resale, harness or underwear",fault:"Outlet or resale item arrived damaged, defective or misdescribed"},
  jjill:{}, "vineyard-vines":{excluded:"Clearance, Whale of a Sale, outlet or customized",size:"Same item, different size"},
  "brooks-brothers":{}, "duluth-trading":{fault:"Materials or workmanship defect"},
  spanx:{}, carhartt:{}, vans:{}, timberland:{}, sorel:{}, rei:{member:"Ordinary gear, Co-op member",exception:"Electronics, Re/Supply or special category"},
  "dicks-sporting-goods":{exception:"Restricted or special category"}, "foot-locker":{},
  skechers:{member:"Shipped order, Plus member",pickup:"Store pickup",holiday:"Confirmed qualifying guest holiday purchase",excluded:"Preorder",payLater:"Guest order paid with Klarna or Cash App Afterpay"},
  crocs:{fault:"Damaged during shipping"}, "dr-martens":{outlet:"Outlet purchase"},
  boden:{excluded:"Missing swim hygiene strip or broken earring seal",fault:"Faulty item under quality guarantee",sale:"Sale-period purchase",cash:"Ordered in store for delivery, paid cash"}
};
export const shippingStores = Object.keys(policies).filter(id => policies[id][0] === ship || id === "boden");
export const onlineFields = Object.fromEntries(Object.entries(policies).map(([id,[anchor]]) =>
  [id,{online:id === "crocs" ? delivery : anchor}]));
const unit = (status,message,extra={}) => ({status,message,deadline:null,closedOn:null,notes:[],cites:[],reason:{kind:"rule"},...extra});
const check = message => unit("needs_confirmation",message);
const deny = message => unit("not_eligible",message);
function monthsAfter(date,count) {
  const [year,month,day] = date.split("-").map(Number);
  const last = new Date(Date.UTC(year,month-1+count+1,0));
  last.setUTCDate(Math.min(day,last.getUTCDate()));
  return last.toISOString().slice(0,10);
}
function decide(id,r,it,today,exchange) {
  const online = r.channel === "online_gap";
  const special = it.special;
  const mail = it.route === "mail";
  if ((!online && r.channel !== "in_store") || it.route === "other") return unit("not_supported","Check the original seller or region.");
  if (exchange && online && ["carhartt","arcteryx","puma"].includes(id)) return deny("Return the item and place a new order.");
  if (id === "dr-martens" && online && !mail && it.route === "store") return deny("Stores cannot accept online purchases.");
  if (id === "boden" && exchange && special !== "sale") return deny("Boden offers returns and reordering for a different size.");
  if (special === "fault" && id === "arcteryx") return check("Contact the outlet or resale team about the exception and its deadline.");
  if (special === "excluded" || it.state === "final") return deny("Excluded from ordinary returns and exchanges.");
  if (it.state !== "standard" || !["mail","store"].includes(it.route) || (special !== "ordinary" && !Object.hasOwn(categories[id],special))) return check("Confirm the condition, item details and return location.");
  if (id === "rei" && exchange && mail) return deny("For mail service, return the original item and reorder.");
  if (!online && id === "new-balance" && mail) return deny("Return store purchases in person.");
  if (online && !mail && ["spanx","boden","sorel","carhartt","brooks-brothers"].includes(id)) return check("Confirm the accepting location for an online order, or use the returns portal.");
  if (special === "outlet" || special === "exception") return check("Confirm the original location or category-specific policy.");
  if (it.proof !== "original") return check("Confirm the receipt or gift return terms with the retailer.");
  if (!online && ["puma","spanx","carhartt","vans","timberland","sorel","boden"].includes(id)) return check("Confirm the original store's terms and return location.");
  if (!online && mail && ["reebok","dr-martens","vineyard-vines","skechers"].includes(id)) return deny("Bring the store purchase to a participating store.");
  if (online && id === "reebok" && !mail) return check("Use the Reebok.com return portal or confirm store acceptance.");
  if (online && id === "dr-martens") return check("U.S. online instructions give 30 days. Confirm the starting date.");
  if (special === "pickup") return check("Return pickup purchases in store. Confirm when the 45-day guest or 90-day Plus window starts.");
  if (special === "cash") return check("Return the cash purchase in person. Confirm which Boden location accepts it.");
  const order = online ? r.orderDate : r.purchaseDate;
  const [field,ordinaryDays] = policies[id];
  let start = online ? r[field] : order, days = ordinaryDays, fixed;
  let action = exchange ? "Exchange" : "Return";
  let message = action + " eligible merchandise through the selected route.";
  let creditOnly = false;
  const valid = date => isIsoDate(date) && date <= today;
  if (online && isIsoDate(order) && isIsoDate(start) && order > start) return check("Check the order and fulfillment dates.");
  if (id === "reebok") {
    if (exchange && online && special !== "shoe") return special === "ordinary" ? deny("Only footwear can be exchanged. Return apparel and reorder.") : check("Confirm whether the item is eligible footwear.");
    if (online && ["instant","extended","label"].includes(special)) {
      start = it.eventDate;
      days = special === "label" ? 28 : 7;
      if (special === "extended") { fixed = it.eventDate; start = order; }
      action = special === "label" ? "Use return label" : "Hand package to carrier";
      message = special === "extended" ? "Use the revised carrier handoff date in your Reshop confirmation." : special === "instant" ? "Hand off within seven days. An extension granted by Reshop changes the confirmation deadline." : "Request and label expire after 28 days. A replacement requires an open return window.";
    } else if (online) {
      if (!valid(order)) return check("Enter the order date to check holiday eligibility.");
      if (order >= "2026-11-01" && order <= "2026-12-31") { fixed = "2027-01-18"; start = order; }
      action = exchange ? "Start footwear exchange" : "Start return";
      message = action + " through the portal. Original-payment refunds carry a $5 handling fee; exchanges and credit are free.";
    } else if (exchange) return check("Confirm the store exchange policy.");
    else days = 60;
  } else if (id === "arcteryx") {
    if (!valid(order) || order < "2026-11-05" || order > "2027-01-24") return check("Confirm the ordinary return window with Arc'teryx.");
    fixed = "2027-01-24";
    message = "Holiday return for new tagged merchandise. Brand Store acceptance is discretionary.";
  } else if (id === "boden" && special === "fault") {
    if (!valid(r.shippedDate)) return check("Enter shipment date for the quality guarantee.");
    start = r.shippedDate;
    const six = monthsAfter(start,6);
    if (today === six) return check("Confirm refund or account credit at the six-month boundary.");
    fixed = monthsAfter(start,12);
    creditOnly = today > six;
    message = creditOnly ? "Quality claim for Boden account credit." : "Request a refund within six months. The displayed date is the outer quality guarantee cutoff for account credit.";
    action = "Quality guarantee ends";
  } else if (id === "crocs" && special === "fault") {
    start = r.deliveryDate; action = "Report shipping damage"; message = "Contact Crocs about a refund or exchange.";
  } else {
    const verifiedExchange = ["jjill","duluth-trading","spanx"].includes(id) || (id === "foot-locker" && !online && !mail);
    if (exchange && !verifiedExchange) return check("Confirm exchange timing and stock with the retailer.");
    if (id === "new-balance") {
      if (!valid(order)) return check("Enter purchase date to check the holiday extension.");
      if (order >= "2026-11-03" && order <= "2026-12-24") days = 60;
    }
    if (special === "launch") days = 15;
    if (id === "rei" && special === "member") days = "year";
    if (id === "skechers") {
      if (special === "member") days = 90;
      if (special === "holiday") {fixed = "2027-01-31"; start = order;}
      if (special === "payLater" && !mail) { creditOnly = true; message = "Exchange or merchandise credit in store. Mail for an original-payment refund."; }
    }
    if (id === "foot-locker" && online && mail) {action = "Warehouse must receive return"; message = "Allow transit time. Foot Locker must receive the package by this date.";}
    if (["vans","dr-martens"].includes(id)) {action = "Initiate return"; message = "Initiate the return by the deadline.";}
    if (id === "spanx") { action = "Check SPANX return window"; message = "Window runs from delivery. Confirm authorization and drop-off timing. A refund normally has a $7 shipping fee; exchanges, credit and qualifying rewards orders ship back free."; }
  }
  if (special === "extended" && (!isIsoDate(fixed) || fixed < start)) return check("Enter the revised deadline from the Reshop confirmation.");
  if (!valid(start)) return check("Confirm the qualifying purchase, shipment, delivery or request date.");
  const end = fixed || (days === "year" ? monthsAfter(start,12) : addDays(start,days));
  if (today > end) {
    if (id === "vineyard-vines" && online && !exchange) return unit("eligible","Late return for credit at the last retail value.",{creditOnly:true,noSetDeadline:true});
    if ((id === "boden" && special === "sale") || (id === "duluth-trading" && special === "fault")) return check("Contact the retailer about discretionary credit or exchange.");
    if (id === "skechers" && special === "ordinary" && valid(order) && today >= "2026-11-06" && today <= "2027-01-31") return check("Confirm whether your purchase qualifies for the January 31 holiday extension.");
    return unit("not_eligible","The published window has closed. "+message,{closedOn:end});
  }
  return unit("eligible",message,{deadline:end,creditOnly,action});
}
export function evaluateReceipt(id,receipt,asOf) {
  if (!Object.hasOwn(policies,id) || !isIsoDate(asOf)) throw Error("Invalid retailer or check date");
  return {asOf,items:receipt.items.map(item=>({id:item.id,name:item.name,return:decide(id,receipt,item,asOf,false),exchange:decide(id,receipt,item,asOf,true)}))};
}
