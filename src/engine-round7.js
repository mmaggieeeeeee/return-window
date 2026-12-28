import {addDays, isIsoDate} from "./engine.js";

const boutiques = {wrongLocation:"Outlet / boutique mismatch", excluded:"As-is, gift card or gift box", specialRoute:"Airport, cruise, BorderFree or promotional event"};
export const categories = {
  carters:{fault:"Quality defect or Skip Hop claim"},
  "hanna-andersson":{excluded:"Price before promotional discounts ends in .79, or gift card",bundle:"Incomplete set or bundle",fault:"Quality commitment or damage"},
  bonobos:{altered:"Washed, worn or altered"},
  torrid:{excluded:"Earrings, cosmetics, panties, lingerie sets, tights or physical gift card",clearance:"Clearance",shoe:"Footwear",fault:"Missing or damaged delivery"},
  "lane-bryant":{member:"Rewards member paying with Lane Bryant Credit Card", giftCard:"Paid with gift card"},
  "eddie-bauer":{size:"First exchange for another size, same style and color",otherSwap:"Different style/color or already exchanged",missing:"Missing delivery item"},
  chicos:{...boutiques,ending98:"Price ends in .98"},
  "white-house-black-market":boutiques,
  soma:{...boutiques,bra:"Full-price bra under the risk-free guarantee",different:"Exchange for a different item"},
  kohls:{card:"Ordinary merchandise paid with Kohl's Card",short:"Premium electronics, watch or mattress",sephora:"Sephora at Kohl's",registry:"Baby registry",excluded:"Beverage, trading cards, blind box or open breast pump/accessories",market:"Marketplace or exclusively online"}
};
const unit = (status,message,extra={}) => ({status,message,deadline:null,closedOn:null,notes:[],cites:[],reason:{kind:"rule"},...extra});
const check = message => unit("needs_confirmation",message);
const deny = message => unit("not_eligible",message);

function decide(id,r,it,today,exchange) {
  const online = r.channel === "online_gap";
  const purchase = online ? r.orderDate : r.purchaseDate;
  const mail = it.route === "mail";
  const s = it.special;
  if ((!online && r.channel !== "in_store") || it.route === "other") return unit("not_supported","Check the original seller or location.");
  if (["eddie-bauer","hanna-andersson"].includes(id) && !online) return unit("not_supported","This policy covers direct website orders.");
  if (s === "fault" || s === "missing") return check(id === "carters" ? "Bring Carter's or OshKosh defects and proof to a store. Use the Skip Hop claim form for Skip Hop." : "Contact customer care about the delivery or quality claim. Confirm the remedy and applicable deadline.");
  if (it.state === "final" || ["clearance","excluded","altered","ending98","bundle"].includes(s)) return deny("This item or incomplete set is excluded from this request.");
  const coveredBra = id === "soma" && s === "bra";
  if ((!coveredBra && it.state !== "standard") || !["mail","store"].includes(it.route) || (s !== "ordinary" && !Object.hasOwn(categories[id],s))) return check("Confirm the item category, condition and location.");
  if (s === "wrongLocation") return deny("Use the same outlet or full-price channel as the original purchase.");
  if (s === "specialRoute") return check("Check the original location or event-specific instructions before returning.");
  if (!online && mail && ["carters","torrid","lane-bryant"].includes(id)) return deny("Bring the store purchase back to a participating store.");
  if (exchange && mail && ["lane-bryant","kohls"].includes(id)) return deny("Exchanges are handled in store.");
  if (id === "torrid" && it.proof === "none") return deny("Provide the receipt, packing slip or order confirmation for this return.");
  if (!["original","gift"].includes(it.proof)) return check("Ask the store to look up your purchase or confirm discretionary credit.");
  const gift = it.proof === "gift";
  const timed = (anchor,days,message,options={}) => {
    if (!isIsoDate(anchor) || anchor > today || (online && isIsoDate(purchase) && purchase > anchor)) return check("Confirm the qualifying date on your receipt or order.");
    let end = addDays(anchor,days);
    if (options.until && options.until > end) end = options.until;
    if (today > end) return unit("not_eligible","The published window has passed. "+message,{closedOn:end});
    return unit("eligible",message,{deadline:end,creditOnly:!!options.credit && !exchange});
  };
  const standard = exchange ? "Exchange through the selected route, subject to stock." : "Return through the selected route.";
  switch (id) {
    case "carters":
      if (exchange) return check("Confirm the ordinary exchange window with Carter's.");
      return timed(purchase,90,gift ? "Gift refund by merchandise credit." : "Return for an original-payment refund.",{credit:gift});
    case "hanna-andersson":
      if (exchange || !mail) return check("Confirm this exchange or in-person route with Hanna.");
      return timed(purchase,60,gift ? "Return for a Hanna eGift card." : "Return the complete item or set by mail.",{credit:gift,until:purchase >= "2026-10-01" && purchase <= "2026-11-30" ? "2027-01-30" : null});
    case "bonobos": {
      if (gift || !online) return check("Confirm gift instructions or the shipment date for this purchase.");
      const refund = timed(r.shippedDate,45,"Return for an original-payment refund.");
      if (!exchange && !refund.closedOn) return refund;
      return timed(r.shippedDate,90,exchange ? standard : "Return for store credit.",{credit:!exchange});
    }
    case "torrid":
      if (s === "shoe" && !mail) return deny("Footwear must be returned by mail.");
      if (mail) return check("Torrid gives 60 days from purchase but describes both initiation and receipt. Confirm the mail cutoff with Torrid.");
      if (gift) return check("Confirm the gift refund or exchange with Torrid.");
      return timed(purchase,60,standard);
    case "lane-bryant": {
      const credit = gift || s === "giftCard";
      const result = timed(purchase,gift || s !== "member" ? 45 : 60,credit && !exchange ? "Return for merchandise credit." : standard,{credit});
      if (result.closedOn && !exchange && !mail && !gift) return unit("eligible","Bring proof for discretionary merchandise credit at the lowest selling price.",{creditOnly:true,noSetDeadline:true});
      return result;
    }
    case "eddie-bauer":
      if (!mail || gift) return check("Confirm the route and gift terms for this online order.");
      if (exchange && s === "otherSwap") return deny("Only one exchange for a different size of the same style and color is offered.");
      if (exchange && s !== "size") return check("Select whether this is the first exchange for another size.");
      if (!isIsoDate(purchase) || (purchase.slice(5) >= "11-18" && purchase.slice(5) <= "12-25")) return check("Verify whether the undated holiday extension applies to this order.");
      return timed(r.deliveryDate,30,standard);
    case "kohls": {
      if (s === "market") return exchange ? deny("Online exclusives and Marketplace items cannot be exchanged.") : check("Confirm this item's seller and return terms.");
      if (online && !["ship","pickup"].includes(it.fulfillment)) return check("Confirm how the order was fulfilled.");
      if (!isIsoDate(purchase)) return check("Enter the purchase date to check holiday coverage.");
      const short = ["short","sephora"].includes(s);
      if (short && gift) return check("Confirm the receipt or account lookup for this category.");
      const holidayStart = s === "sephora" ? "2026-10-30" : "2026-10-04";
      const anchor = !online ? purchase : it.fulfillment === "pickup" ? it.readyDate : r.shippedDate;
      return timed(anchor,s === "registry" ? 365 : short ? 30 : s === "card" ? 120 : 90,exchange ? "Even exchange in store for an available size or color at the same ticketed price." : standard,{until:purchase >= holidayStart && purchase <= "2026-12-30" ? "2027-01-31" : null});
    }
    default:
      if (s === "different" && exchange) return deny("Order the different item separately and return the original.");
      if (coveredBra && exchange && it.state !== "standard") return check("Confirm exchange eligibility for a worn bra under the full-price return guarantee.");
      return timed(purchase,60,gift && !exchange ? (id === "white-house-black-market" ? "Return for merchandise credit." : "Merchandise credit may be issued.") : standard,{credit:gift && id === "white-house-black-market"});
  }
}
export function evaluateReceipt(id,receipt,asOf) {
  if (!Object.hasOwn(categories,id) || !isIsoDate(asOf)) throw Error("Invalid retailer or check date");
  return {asOf,items:receipt.items.map(item=>({id:item.id,name:item.name,return:decide(id,receipt,item,asOf,false),exchange:decide(id,receipt,item,asOf,true)}))};
}
