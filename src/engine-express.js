import { addDays, isIsoDate } from "./engine.js";
const result = (status, message, policyUrl, extra = {}) => ({
  status, reason: { kind: "rule", id: null }, message, policyUrl, deadline: null, closedOn: null,
  cites: [], requirements: [], a1: false, atLeast: false, ...extra
});
const pair = (value) => ({ return: value, exchange: { ...value } });
export const POLICY_URL = "https://www.express.com/g/returns-policy?sbatc=2";
export const STORE_POLICY = "https://www.express.com/g/store-policies?sbatc=1";
export function evaluateItem(r, item, asOf) {
  const online = r.channel === "online_gap";
  const ask = (message, url = POLICY_URL) => result("needs_confirmation",message,url);
  const no = (message, url = POLICY_URL) => result("not_eligible",message,url);
  if (!online && r.channel !== "in_store") return pair(result("not_supported","Check the seller's policy for Marketplace or international purchases.",POLICY_URL));
  const reorder = no("Online exchanges require a return and separate reorder.");
  const actions = (ret, ex = ret) => ({return:ret, exchange:online ? reorder : ex});
  if (!["store","mail","outlet"].includes(r.route) || !["regular","outlet"].includes(r.retail)) return actions(ask("Confirm the seller and return location."));
  if ((!online && r.route === "mail") || (r.retail === "regular" && r.route === "outlet") || (r.retail === "outlet" && r.route !== "outlet")) return actions(no("Use the matching U.S. retail or Factory Outlet store. In-store purchases cannot go back by mail."));
  const excluded = ["clearance","97","face"].includes(item.label);
  if (excluded && item.condition === "defective") return actions(ask("The defect exception concerns condition, while this product is excluded. Ask Express to confirm the outcome."));
  if (excluded) return actions(no("Clearance, .97-ending prices and face coverings are excluded."));
  if (item.condition === "worn") return actions(no("Regular merchandise must be unworn and unwashed."));
  if (item.label !== "ordinary" || !["original","defective"].includes(item.condition)) return actions(ask("Confirm the condition and whether this item is excluded."));
  const purchase = online ? r.orderDate : r.purchaseDate;
  const holiday = isIsoDate(purchase) && purchase >= "2026-11-15" && purchase <= "2026-12-31";
  const lastHoliday = "2027-01-31";
  const standard = online && isIsoDate(r.deliveryDate) ? addDays(r.deliveryDate,30) : null;
  if (online && isIsoDate(purchase) && isIsoDate(r.deliveryDate) && r.deliveryDate < purchase) return actions(ask("Check the purchase and delivery dates; delivery precedes purchase."));
  if (r.proof === "pending" || !["original","gift","none"].includes(r.proof)) return actions(ask("Confirm the receipt or have Express look up the original transaction.",holiday ? STORE_POLICY : POLICY_URL));
  if (r.proof === "none") {
    const noRefund = no("Express could not verify the transaction, so no refund is available.");
    if (!holiday || asOf > lastHoliday || online) return actions(noRefund,no("A courtesy exchange requires a qualifying holiday purchase.",STORE_POLICY));
    if (!["within","over"].includes(r.pieces) || !["enough","lower"].includes(r.replacement)) return actions(noRefund,ask("Confirm the number of pieces and the replacement value.",STORE_POLICY));
    if (r.pieces === "over" || r.replacement === "lower") return actions(noRefund,no("Use up to three pieces of equal or greater value and pay any difference.",STORE_POLICY));
    return actions(noRefund,result("eligible","Holiday courtesy exchange for up to three pieces. Pay any difference for a higher-value replacement.",STORE_POLICY,{deadline:lastHoliday}));
  }
  if ((!standard && !holiday) || (!isIsoDate(purchase) && (!standard || (asOf > standard && asOf <= lastHoliday && standard < lastHoliday)))) return actions(ask(online ? "Check the order and delivery dates to determine the applicable window." : "Express anchors the standard window to delivery. Ask the store to confirm the deadline for this store purchase."));
  if (r.proof === "gift" && !holiday) return actions(ask("The published gift-receipt credit rule specifies holiday purchases. Confirm the standard treatment with Express.",STORE_POLICY));
  const deadline = holiday && (r.proof === "gift" || !standard || lastHoliday > standard) ? lastHoliday : standard;
  if (online && (!isIsoDate(purchase) || !standard) && r.proof === "original") {
    const earliest = standard || deadline;
    if ((!standard || earliest < lastHoliday) && asOf <= earliest) {
      return actions(result("eligible","The missing order or delivery date could extend this window. Enter both dates for the exact deadline.",POLICY_URL,
        {deadline:earliest,atLeast:true,payout:"Original payment method"}));
    }
  }
  const ex = ask("Express does not specify the ordinary in-store exchange deadline here. Confirm directly with the store.",STORE_POLICY);
  if (asOf > deadline && online && !standard && r.proof === "original") return actions(ask("The holiday window ended. Enter the delivery date to check the remaining standard window."),ex);
  if (asOf > deadline) return actions(result("not_eligible","The applicable return window has closed.",POLICY_URL,{closedOn:deadline}),ex);
  const creditOnly = r.proof === "gift";
  return actions(result("eligible",holiday ? "The 2026 holiday policy extends qualifying purchases. Any later applicable standard delivery window is preserved." : "Express allows 30 calendar days from delivery.",holiday ? STORE_POLICY : POLICY_URL,
    {deadline,creditOnly,payout:creditOnly ? "Store credit only" : "Original payment method"}),ex);
}

export function evaluateReceipt(receipt,asOf) {
  if (!isIsoDate(asOf)) throw new Error("Expected ISO date");
  return {asOf,items:receipt.items.map(item=>({id:item.id,name:item.name,...evaluateItem(receipt,item,asOf)}))};
}
export const POLICY_VERIFIED = "2026-12-10";
export const SCOPE_NOTE = "U.S. purchases made directly from Express.";
export const AT_LEAST_NO_REMINDER = "Enter the missing date to get a confirmed deadline and enable reminders.";
