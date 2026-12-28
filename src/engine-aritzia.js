import { addDays, isIsoDate } from "./engine.js";
import { giftSeason } from "./rules/aritzia.js";

const unit = (status, kind, id, extra = {}) => ({
  status, reason: { kind, id }, cites: [id], deadline: null, closedOn: null,
  a1: false, atLeast: false, ...extra,
});
const pair = (u) => ({ return: u, exchange: { ...u } });
const confirm = (id) => unit("needs_confirmation", "policy_ambiguity", id);
const denied = (id) => unit("not_eligible", "rule", id);

function windows(receipt, item, asOf, online) {
  const ship = online && isIsoDate(receipt.shippedDate) ? receipt.shippedDate : null;
  const order = online && isIsoDate(receipt.orderDate) ? receipt.orderDate : null;
  const start = online ? ship ?? order : receipt.purchaseDate;
  if (!isIsoDate(start)) return pair(confirm("date"));
  if (ship && order && ship < order) return pair(confirm("conflict"));
  const missingShip = online && !ship;
  const dateOrigin = online ? (ship ? "shipping" : "order") : "purchase";
  const rule = online ? (item.price === "regular" ? "AR-R02" : "AR-R03") : (item.price === "regular" ? "AR-R04" : "AR-R05");
  const source = online ? [order,ship].filter(Boolean) : [start];
  const year = source.map(giftSeason).find(Boolean);
  const uncertainPurchase = online && ((!order && !!year) || source.some(d=>giftSeason(d)!==year));
  const verifiedGift = year === "2026" && !uncertainPurchase && receipt.gift === "yes";
  const possibleGift = !!year && receipt.gift !== "no" && !verifiedGift;
  const jan10 = year ? String(Number(year)+1)+"-01-10" : null;
  const later = (a,b) => a > b ? a : b;
  const last = days => verifiedGift ? later(addDays(start,days),jan10) : addDays(start,days);
  const regular = item.price === "regular";
  const refund = last(14), end = last(regular ? 30 : 14);
  const uncertainEnd = possibleGift && jan10 > end;
  if (asOf > end) {
    if (missingShip || (uncertainEnd && asOf <= jan10)) return pair(confirm(missingShip ? "shipping" : "holiday"));
    return pair(unit("not_eligible","window_closed",rule,{closedOn: uncertainEnd ? null : end,a1:true}));
  }
  const common = { a1:true, dateOrigin, online, payment:receipt.payment, itemType:item.type,
    requirements:["AR-R06", ...(item.type === "swim" ? ["AR-R06:swim"] : item.type === "shoes" ? ["AR-R06:shoes"] : []), online ? "AR-R01" : "AR-R04"],
    cites:[rule,"ARA1",...(verifiedGift||possibleGift?["AR-R08","ARI11"]:[])] };
  const primaryRefund = regular && receipt.payment !== "gift_card" && asOf <= refund;
  const deadline = primaryRefund ? refund : end;
  const lower = missingShip || (possibleGift && jan10 > deadline);
  const ret = unit("eligible","rule",null,{...common,deadline,atLeast:lower,payout:primaryRefund?"refund":"credit",
    creditOnly:!primaryRefund, creditUntil:primaryRefund && end>refund ? end:null,
    uncertainty:lower?(missingShip?"shipping":"holiday"):null});
  const ex = unit("eligible","rule",null,{...common, deadline:end, atLeast:missingShip||uncertainEnd,
    uncertainty:missingShip?"shipping":uncertainEnd?"holiday":null,requirements:[...common.requirements,...(online?["AR-R12"]:[])]});
  return {return:ret,exchange:ex};
}

export function evaluateAritziaItem(receipt,item,asOf) {
  if (["online_third_party","elsewhere"].includes(receipt.channel)) return pair(unit("not_supported","not_supported","scope"));
  const online = ["online_gap","online"].includes(receipt.channel);
  if (!online && receipt.channel !== "in_store") return pair(confirm("channel"));
  if (online && receipt.fulfillment === "pickup") return pair(confirm("pickup"));
  if (online && receipt.fulfillment !== "shipped") return pair(confirm("fulfillment"));
  if (item.condition === "defective") return pair(confirm("defective"));
  if (["intimates","hosiery","personalized","gift_card"].includes(item.type) || item.price === "final") return pair(denied("final"));
  if (receipt.proof === "no") return pair(denied("proofNo"));
  if (item.condition === "worn") return pair(denied("conditionNo"));
  if (receipt.proof !== "yes") return pair(confirm("proof"));
  if (!["general","swim","shoes"].includes(item.type)) return pair(confirm("type"));
  if (item.condition !== "original") return pair(confirm("condition"));
  if (!["regular","under50"].includes(item.price)) {
    const broad=windows(receipt,{...item,price:"regular"},asOf,online);
    if (broad.exchange.status==="not_eligible") return pair(denied("allClosed"));
    return pair(confirm("price"));
  }
  return windows(receipt,item,asOf,online);
}
export function evaluateAritziaReceipt(receipt,asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO calendar date");
  return {asOf,items:(receipt.items??[]).map(item=>({id:item.id,name:item.name,...evaluateAritziaItem(receipt,item,asOf)}))};
}

