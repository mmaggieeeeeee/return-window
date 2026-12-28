import {addDays, isIsoDate} from "./engine.js";
import {categories} from "./round6-options.js";

const windows = {
  macys:["2026-10-05","2026-12-31","2027-01-31"],
  gymshark:["2026-11-01","2027-01-01","2027-01-31"],
  cos:["2026-11-24","2026-12-24","2027-01-24"],
  "other-stories":["2026-11-24","2026-12-24","2027-01-24"],
  zumiez:["2026-11-01","2026-12-24","2027-01-31"],
  mango:["2026-11-12","2027-01-12","2027-01-12"]
};
function unit(status,message,extras={}) {
  return {status,message,deadline:null,closedOn:null,notes:[],cites:[],reason:{kind:"rule"},...extras};
}
const confirm = msg => unit("needs_confirmation",msg);
const no = msg => unit("not_eligible",msg);
const outside = msg => unit("not_supported",msg);
const reorder = () => no("Return the eligible item and place a new order for the replacement.");
function decide(store,r,it,today,exchange) {
  const online = r.channel === "online_gap";
  const purchase = online ? r.orderDate : r.purchaseDate;
  const deliveredOn = online ? r.deliveryDate : it.eventDate;
  const delivery = online ? r.deliveryDate : purchase;
  const {special:s,route,proof,state} = it;
  const mail = route === "mail";
  const holiday = windows[store];
  if (!online && r.channel !== "in_store" || route === "other") return outside("Check the original seller or authorized location.");
  if (!online && ["outdoor-voices","forever-21"].includes(store)) return outside("This calculator covers direct U.S. website purchases.");
  if (s === "fault" && store === "other-stories") return confirm("Contact Customer Service before returning a faulty item. A separate deadline is unverified.");
  const issue = store === "macys" && ["issue","furnIssue","pool","plan","warranty","marketIssue"].includes(s);
  if (!issue && (state === "final" || s === "excluded" || s === "sale")) return no("This item is excluded from ordinary returns and exchanges.");
  if (!issue && state !== "standard" || !s || s === "unsure" || !route || !proof) return confirm("Confirm the item's condition, category and purchase details.");
  if (s !== "ordinary" && !Object.hasOwn(categories[store],s)) return confirm("Check the item category.");
  const timed = (anchor,days,message,extend=false,credit=false) => {
    if (!isIsoDate(anchor) || anchor > today || (online && isIsoDate(purchase) && anchor < purchase)) return confirm("Enter the applicable date to calculate this window.");
    let end = addDays(anchor,days);
    if (extend && holiday) {
      if (!isIsoDate(purchase)) return confirm("Enter the purchase or order date to check holiday eligibility.");
      if (purchase >= holiday[0] && purchase <= holiday[1] && holiday[2] > end) end = holiday[2];
    }
    return today <= end ? unit("eligible",message,{deadline:end,creditOnly:credit}) : unit("not_eligible","The published window has passed. "+message,{closedOn:end});
  };
  const standard = exchange ? "Exchange within the published window." : "Return within the published window.";
  if (store === "nordstrom") {
    if (s === "watch") return no("Watchfinder pre-owned merchandise is final sale.");
    if (s === "market") return exchange ? no("Marketplace purchases cannot be exchanged.") : confirm("Use the seller-specific window on your item page or order history.");
    if (s === "balsam") {
      const cutoff = isIsoDate(purchase) ? [addDays(purchase,30),purchase.slice(0,4)+"-12-24"].sort()[0] : "";
      return confirm("Call 1-888-282-6060 for the Balsam Hill label. "+(cutoff ? "Policy cutoff: "+cutoff+". " : "")+"Confirm whether the request, shipment or arrival must occur by the cutoff.");
    }
    if (s === "jewelry" && mail) return no("Bring fine jewelry to a Nordstrom fine jewelry department.");
    return confirm("Nordstrom reviews this request individually. "+({boutique:"Contact the original boutique.",casper:"Call customer care for Casper assistance.",carseat:"Keep the original box unopened."}[s] || "There is no verified fixed deadline."));
  }
  if (store === "macys") {
    if (issue) {
      if (s === "warranty" || s === "marketIssue") return confirm(s === "warranty" ? "Contact furniture warranty support for a coverage review." : "Report the issue through Contact the Seller in Order Details.");
      if (s === "pool") return confirm("Inspect and report at delivery or installation. Pool tables are nonrefundable.");
      if (exchange) return confirm("Contact support for a remedy. A replacement depends on review.");
      return {...timed(s === "plan" ? it.eventDate : deliveredOn,s === "plan" ? 15 : s === "furnIssue" ? 3 : 30,s === "plan" ? "File the protection-plan claim by this date." : "Report the delivery problem by this date. "+(s === "furnIssue" ? "Call 1-888-822-6229." : "Contact customer care at 1-800-289-6229.")),report:true};
    }
    if (s === "missingGift") return confirm("Return the promotional gift too. Macy’s may deny or reduce the refund.");
    if (s === "nectar") return confirm("Review Nectar’s 365-night manufacturer trial.");
    if (["door","tech"].includes(s) && (mail || exchange)) return no("Start the return in DoorDash and bring the barcode to Macy’s. Exchanges are unavailable.");
    if (["rebag","lids","vendorFurniture"].includes(s) && !mail || s === "lens" && online && !mail) return no("Return directly by the designated vendor or shipping route.");
    if (mail && (!online && !["vendorFurniture","light","scheduled","mattress"].includes(s) || ["backstage","backJewelry","burberry","longchamp"].includes(s))) return no("Use the designated store for this purchase.");
    if (s === "light" && !mail) return no("Lighting cannot be returned at the store. Contact Customer Care.");
    if (exchange && !["vuitton","burberry","backstage","backJewelry","lens","mattress"].includes(s)) return confirm("Confirm exchange eligibility for this item with Macy’s or the seller.");
    if (!["original","gift"].includes(proof)) return confirm(["backstage","backJewelry"].includes(s) ? "Discretionary credit may use the lowest price in the past 90 days." : "With no proof, gift or registry credit may use the lowest selling price in the past 180 days.");
    const info = {scheduled:"Request the preference return. A 15% restocking fee applies.",mattress:"Request one return or reselection for an undamaged mattress; schedule within 14 days of request.",door:"Start in DoorDash and bring the barcode to Macy’s for refund through DoorDash.",tech:"Bring all accessories and packaging with the DoorDash barcode.",rug:"Contact Customer Care for online rugs or return to the Rug Gallery for a store purchase.",light:"Contact Customer Care to start the lighting return.",market:"Return directly to the seller.",backJewelry:"Bring tagged jewelry in its packaging to the original Backstage store.",backstage:"Return at Macy’s Backstage.",jewelry:"Inspection may take 14 business days after return.",burberry:"Bring the item, tags and receipt to Herald Square.",longchamp:"Return at Herald Square.",promo:"Refund reflects the adjusted promotional price.",rebag:"Mail to ReBag with receipt, paperwork, packaging and tags.",lids:"Mail directly to Lids."};
    if (s === "registry") {
      if (!isIsoDate(it.eventDate) || !isIsoDate(purchase)) return confirm("Enter the purchase and registry event dates.");
      const anchor = purchase > it.eventDate ? purchase : it.eventDate;
      if (anchor > today) return unit("eligible","Gift registry return for store credit.",{deadline:addDays(anchor,90),creditOnly:true});
      return timed(anchor,90,"Gift registry return for store credit.",false,true);
    }
    const anchor = ["scheduled","vendorFurniture","mattress","light","door","tech","jewelry","rebag","lids","market","finish","toys"].includes(s) ? deliveredOn : ["excludedBrand","burberry","longchamp","vuitton","backstage","backJewelry"].includes(s) ? purchase : delivery;
    if (s === "tech" && purchase >= holiday[0] && purchase <= holiday[1] && isIsoDate(anchor) && today > addDays(anchor,14)) return confirm("Confirm whether the holiday extension covers DoorDash tech accessories.");
    return timed(anchor,({scheduled:3,mattress:120,tech:14,burberry:14})[s] || 30,info[s] || standard,["ordinary","promo","beauty","door","jewelry","backstage","backJewelry","finish"].includes(s),proof==="gift");
  }
  if (store === "forever-21" && (!mail || exchange)) return exchange ? reorder() : no("Return direct website orders by mail.");
  if (store === "gymshark" && ["pop","care"].includes(s)) return no("This purchase or item condition is excluded.");
  if (store === "gymshark" && exchange && (s === "pickup" || s === "color")) return s === "color" ? reorder() : no("Pickup-point orders cannot be exchanged.");
  if (store === "other-stories" && exchange && (online || proof !== "none")) return reorder();
  if (store === "other-stories" && !online && mail) return no("Bring your store purchase back to a store.");
  if (store === "cos" && exchange) return mail ? reorder() : confirm("COS offers in-store exchanges. We could not verify the exchange deadline. Bring your item to a COS store as soon as possible.");
  if (store === "pacsun" && exchange && online && (mail || route === "bar")) return reorder();
  if (!["original","gift"].includes(proof)) return confirm(store === "other-stories" && !online && proof === "none" ? "A store may exchange at the lower of the last sale and current prices. Confirm timing in store." : store === "zumiez" ? "Without proof, acceptance and gift credit at the current or lowest promotional price are discretionary." : "Ask the retailer to verify proof and available options.");
  if (proof === "gift" && store !== "zumiez") return confirm("Verify gift receipt terms with the retailer.");
  switch (store) {
    case "gymshark":
      if (exchange && !online) return confirm("Confirm the store exchange deadline.");
      return timed(delivery,30,exchange ? "Start a free same-item size exchange. Stock is not reserved." : standard,true);
    case "outdoor-voices":
      if (!mail) return outside("Use the website return service.");
      if (exchange && s === "different") return no("Only an even exchange of the same item for another size or color is available.");
      return timed(purchase,30,exchange ? "Free even exchange of the same item for another size or color." : "Original-payment refund less $7 return shipping.");
    case "mango":
      if (!online && mail) return no("Bring the purchase and receipt to a store.");
      if (s === "voucher") return exchange && !online ? confirm("Store gift voucher is exchange-only. Confirm the deadline.") : no("Gift vouchers cannot be refunded.");
      return timed(online && s !== "capsule" ? r.shippedDate : delivery,s === "capsule" ? 14 : 30,standard,!online && !exchange && s !== "capsule");
    case "cos":
      if (!online) return confirm("Confirm the store purchase return terms with COS.");
      return timed(s === "reduced" ? delivery : purchase,s === "reduced" ? 14 : 30,"Return for a full refund to the original payment method.",true);
    case "other-stories":
      return timed(delivery,14,mail ? "Register before mailing. $5 fee per order." : "Free in-store return. Bring the receipt or order confirmation.",true);
    case "forever-21":
      return timed(delivery,30,"Send the item back for a refund to the original payment method.");
    case "pacsun": {
      if (s === "essentials" && !isIsoDate(purchase)) return confirm("Confirm the purchase date for the Fear of God Essentials exclusion.");
      if (s === "essentials" && purchase > "2026-02-10") return no("Fear of God Essentials is final sale for this purchase date.");
      if (s === "footwear" && route === "bar") return no("Return footwear in store or by mail.");
      if (s === "swim" && route === "store") return no("Swimwear cannot be returned in store.");
      if (exchange || !online || route === "store") return confirm("Confirm the store route and applicable deadline with PacSun.");
      const ordinary = timed(r.shippedDate,30,"Mail return for an original-payment refund.");
      return ordinary.closedOn ? unit("eligible","Late returns receive an e-gift card. No final credit deadline is published.",{noSetDeadline:true,creditOnly:true}) : ordinary;
    }
    case "zumiez": {
      if (s === "clearance") return confirm("Check the item's clearance restrictions.");
      const credit = proof === "gift" || !online && mail;
      const ordinary = timed(purchase,30,exchange ? standard : credit ? "Return for a Zumiez gift card." : standard,true,!exchange && credit);
      if (ordinary.closedOn && s !== "snow" && !exchange) return unit("eligible",today <= addDays(purchase,90) ? "Gift card for the full purchase price." : "Gift card for the current retail or lowest promotional price.",{noSetDeadline:true,creditOnly:true});
      if (ordinary.deadline && today > addDays(purchase,30) && !exchange && !credit) ordinary.message="Holiday return accepted. Confirm the refund method.";
      return ordinary;
    }
  }
}
export function evaluateReceipt(store,receipt,asOf) {
  if (!Object.hasOwn(categories,store) || !isIsoDate(asOf)) throw new Error("Invalid retailer or check date");
  return {asOf,items:receipt.items.map(item=>({id:item.id,name:item.name,return:decide(store,receipt,item,asOf,false),exchange:decide(store,receipt,item,asOf,true)}))};
}
