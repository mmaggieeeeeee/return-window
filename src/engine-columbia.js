import { addDays, isIsoDate } from "./engine.js";
const result = (status, message, policyUrl, extra = {}) => ({
  status, reason: { kind: "rule", id: null }, message, policyUrl, deadline: null, closedOn: null,
  cites: [], requirements: [], a1: false, atLeast: false, ...extra
});
const pair = (value) => ({ return: value, exchange: { ...value } });
export const POLICY_URL = "https://help.columbia.com/s/article/Returns-COL-US";
export const HOLIDAY = "https://help.columbia.com/s/article/COL-US-Holiday-Return-Extension";
export const FAQ = "https://www.help.columbia.com/s/article/Online-Returns-FAQ-col";
export const EXCHANGE = "https://help.columbia.com/s/article/COL-US-exchange";

export function evaluateItem(r, item, asOf) {
  const online = r.channel === "online_gap";
  const ask = (message, url = POLICY_URL) => result("needs_confirmation", message, url);
  const no = (message, url = POLICY_URL) => result("not_eligible", message, url);
  if (!online && r.channel !== "in_store") return pair(result("not_supported","Use the retailer that sold this item for its own policy.", POLICY_URL));
  const reorder = no("Columbia handles online exchanges through a return and a separate order. Availability and price may change.", EXCHANGE);
  const actions = (ret, ex = ret) => ({ return:ret, exchange:online ? reorder : ex });
  const start = online ? r.orderDate ?? r.purchaseDate : r.purchaseDate;
  const end = isIsoDate(start) ? addDays(start,60) : null;
  if (!["mail","store"].includes(r.route)) return actions(ask("Select the return route to check its requirements."));
  if (!online && r.route === "mail") return actions(no("Return purchases made in a store to a Columbia store."));
  if (online && r.route === "store") {
    if (r.count === "large" || r.group === "partner") return actions(no("Use the mail route for ten or more items and for professional or partner purchases.",FAQ));
    if (r.group === "fan") return actions(ask("Columbia's FAQ gives conflicting in-store instructions for Fans & Followers orders. Confirm the route before visiting.",FAQ));
    if (r.count !== "small" || r.group !== "standard") return actions(ask("Confirm the number of items and the purchase program before taking an online return to a store.",FAQ));
  }
  if (item.condition === "damaged") return actions(online && end && asOf > end ?
    result("not_supported","Contact Columbia's warranty department about damage after the 60-day period.",FAQ) :
    ask("Contact Columbia customer care about the damage. The online FAQ directs customers to report damage within 60 days.",FAQ));
  if (item.condition === "no_box" || item.condition === "worn") return actions(no("Columbia requires unworn goods and the original shoe box in new condition for footwear."));
  if (item.condition === "tag_removed") return actions(ask("New clothing with a removed tag requires an inspection. Confirm with Columbia before returning it."));
  if (item.condition !== "original") return actions(ask("Check the tags, condition and original footwear packaging."));
  if (online && ["none","id"].includes(r.proof)) return actions(no("Bring online order confirmation or provide proof through your account."));
  if (!online && r.proof === "none") return actions(no("A store return without a receipt or account match requires government-issued photo ID."),ask("Ask the store whether a direct exchange can be processed without proof."));
  if (!["matched","id"].includes(r.proof)) return actions(ask("Confirm receipt, account match or photo ID with Columbia."));
  if (!end) return actions(ask("Enter the original purchase date to calculate the 60-day window."));
  const holiday = start >= "2026-10-12" && end < "2027-01-31";
  const last = holiday ? "2027-01-31" : end;
  if (asOf > last) return actions(result("not_eligible","The return window has closed.",holiday ? HOLIDAY : POLICY_URL,{closedOn:last}));
  const mail = online && r.route === "mail";
  let payout = "Original payment method";
  let creditOnly = false;
  if (!online && r.proof === "id") payout = "Lowest selling price in the past 60 days. Confirm the refund tender with the store.";
  else if (r.payment === "credit" || (online && !mail && ["paypal","klarna"].includes(r.payment))) {
    payout = "Merchandise credit only"; creditOnly = true;
  } else if (r.payment === "rewards") {
    payout = mail ? "Confirm the rewards portion with Columbia. Its policies describe both points and virtual merchandise credit." :
      online ? "Physical gift card for the reward portion; original method for any ordinary payment portion." : "Reward points go back to the member account.";
  } else if (!["paypal","klarna","card"].includes(r.payment)) payout = "Confirm the payout with Columbia. It depends on the original tender.";
  const cashCutoff = addDays(start,90);
  const changesTier = holiday && last > cashCutoff && !creditOnly && r.proof === "matched";
  if (changesTier && asOf > cashCutoff) { creditOnly=true; payout="Virtual merchandise credit only"; }
  const deadline = changesTier && asOf <= cashCutoff ? cashCutoff : last;
  const nextTier = changesTier && deadline < last ? "After day 90, virtual merchandise credit remains available through " + last + "." : null;
  const ret = result("eligible",mail ? "Columbia says the warehouse must receive and process your return by this date. Allow time for both. Its prepaid label costs $6." : "Take the item and your proof to the appropriate Columbia store by the applicable return deadline.",holiday ? HOLIDAY : mail || online ? FAQ : POLICY_URL,{deadline,payout,creditOnly,mail,nextTier});
  return actions(ret,holiday && asOf > end ? ask("The holiday extension describes returns. Confirm whether the store also extends exchanges.",HOLIDAY) : r.proof === "id" ? ask("Ask the store whether a direct exchange can be processed without proof.") :
    result("eligible","Request the in-store exchange within 60 days of the original purchase.",POLICY_URL,{deadline:end}));
}

export function evaluateReceipt(receipt,asOf) {
  if (!isIsoDate(asOf)) throw new Error("Expected ISO date");
  return {asOf,items:receipt.items.map(item=>({id:item.id,name:item.name,...evaluateItem(receipt,item,asOf)}))};
}
export const POLICY_VERIFIED = "2026-12-10";
export const SCOPE_NOTE = "U.S. purchases made directly from Columbia.";
