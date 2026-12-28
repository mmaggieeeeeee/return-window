import { afterDays, withHoliday, windowResult, outside, confirm, denied } from "./retail-window.js";
import { isIsoDate } from "./engine.js";
export const LINKS=[
  ["https://www.ralphlauren.com/support?a=Holiday-Returns-and-Exchanges-Policy---id--XQjSJDtDQnu81JuT4jv6xA","Ralph Lauren U.S. return and exchange policy"],
  ["https://www.ralphlauren.com/returns/pdp-returns-popup.html","Ralph Lauren product-page return terms"]
];
export const POLICY_VERIFIED="2026-12-10";
export const SCOPE_NOTE="For purchases directly from U.S. Ralph Lauren retail stores or RalphLauren.com. Contact the original seller about Factory or third-party purchases.";
export const AT_LEAST_NO_REMINDER="Confirm the exact deadline before setting a reminder.";
const holidayStart="2026-10-13",holidayEnd="2026-12-23",lastDay="2027-01-31";
function check(r,it,asOf,exchange) {
  if(!["online","in_store"].includes(r.channel))return outside(SCOPE_NOTE);
  if(it.type==="excluded")return denied("This category is excluded from returns and exchanges under the published policy.");
  if(it.condition==="fails")return denied("The item must meet the condition and original-tag requirements. Watches and fine jewelry also require all protective materials.");
  if(exchange){
    if(r.initiated===true)return confirm("For an exchange already initiated, the product notice asks for dispatch within four business days and receipt within 14 days. The support article gives 30 days for receipt. Confirm the instructions on your exchange.");
    if(r.fulfillment==="pickup" || ["excluded","gift_card"].includes(r.payment) || r.exchange==="different")return denied("Pickup and ship-to-store orders, excluded payment methods, and requests for a different item or price do not qualify for exchange.");
  }
  if(r.proof!=="yes" || it.condition!=="meets")return confirm("Check the invoice or purchase receipt and the item's condition before returning or exchanging it.");
  if(r.purchase && r.purchase>asOf || (r.channel==="online" && r.shipped && (r.shipped>asOf || r.purchase && r.shipped<r.purchase)))return confirm("Check the purchase and shipment dates.");
  if(it.type==="limited")return confirm("The product notice gives seven days from shipment for limited editions. The support article gives 7 to 14 business days for select styles. Confirm the deadline for this style.");
  const holiday=isIsoDate(r.purchase)&&r.purchase>=holidayStart&&r.purchase<=holidayEnd;
  if(it.type==="watch"){
    if(exchange || r.channel!=="online")return confirm("The ten-day provision is for returns of shipped watches or fine jewelry. Confirm the applicable route with Ralph Lauren.");
    const deadline=afterDays(r.shipped,10);
    if(!deadline)return confirm("Check the shipment date with Ralph Lauren for the ten-day specialty return.");
    if((holiday || !r.purchase) && asOf>deadline)return confirm("The standard ten-day specialty window has passed. Confirm holiday eligibility for this watch or fine jewelry.");
    const result=windowResult([deadline],asOf,"Watches and fine jewelry in perfect condition have a ten-day return window from shipment. Contact Ralph Lauren to arrange a return.");
    if((holiday || !r.purchase) && deadline<lastDay && result.status==="eligible") result.atLeast=true;
    return result;
  }
  if(exchange){
    if(!holiday || r.exchange!=="same" || r.fulfillment==="unknown" || r.payment==="unknown")return confirm("The ordinary policy allows same-item, same-price size or color exchanges, but does not clearly specify an initial request deadline. Confirm the deadline and payment eligibility.");
    return windowResult([lastDay],asOf,"The 2026 extended holiday exchange period applies to an eligible same-item, same-price size or color change.");
  }
  const base=afterDays(r.channel==="in_store"?r.purchase:r.shipped,30);
  if(r.fulfillment==="pickup" && holiday && !base)return windowResult([lastDay],asOf,"The 2026 holiday policy permits an eligible pickup order to be returned by mail or in store.");
  return windowResult(withHoliday([base],r.purchase,holidayStart,holidayEnd,lastDay),asOf,"The standard return period is 30 days from shipment or in-store purchase. Eligible 2026 holiday purchases also qualify for extended returns.");
}
export function evaluateReceipt(r,asOf){
  if(!isIsoDate(asOf))throw Error("Invalid check date");
  return {asOf,items:r.items.map(it=>{
    const details={...r,exchange:it.exchange ?? r.exchange,initiated:it.initiated ?? r.initiated};
    const ret=check(details,it,asOf,false);
    ret.payout=["gift_card","gift_receipt"].includes(r.payment) ? "credit" : r.payment==="unknown" ? "unknown" : "original";
    return {id:it.id,name:it.name,return:ret,exchange:check(details,it,asOf,true)};
  })};
}

