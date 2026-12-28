import { afterDays, withHoliday, windowResult, outside, confirm, denied } from "./retail-window.js";
import { isIsoDate } from "./engine.js";
export const LINKS = [["https://help.usa.tommy.com/s/topic/0TO3t000000tPmoGAE/returns","Tommy Hilfiger U.S. returns and exchanges"]];
export const POLICY_VERIFIED="2026-12-10";
export const SCOPE_NOTE="For U.S. tommy.com apparel and footwear returned by mail or at a Tommy Hilfiger store.";
export const AT_LEAST_NO_REMINDER="Confirm the exact deadline before setting a reminder.";

function checkReturn(r,it,asOf) {
  if (it.finalSale==="yes") return denied("Final Sale items cannot be returned for a refund or credit.");
  if (it.condition==="fails") return denied("Apparel must be unworn with original tags. Footwear must be unworn and in its original shoebox.");
  const route=r.route==="store" ? "Take the order and return slip to a Tommy Hilfiger store by the deadline." : "The warehouse must receive the return by the deadline. The prepaid mail label costs $4.95, deducted from the refund.";
  if (r.shipped && ((r.purchase && r.shipped<r.purchase)||r.shipped>asOf) || r.purchase && r.purchase>asOf) return confirm("Check the purchase and shipping confirmation dates.");
  const days=r.member==="yes"?[45]:r.member==="no"?[30]:[30,45];
  const dates=withHoliday(days.map(n=>afterDays(r.shipped,n)),r.purchase,"2026-10-22","2026-12-24","2027-01-31");
  const result=windowResult(dates,asOf,"The standard window starts on shipment confirmation. Qualifying 2026 holiday purchases receive the later deadline. "+route);
  if(result.status==="not_eligible")return result;
  if(it.finalSale!=="no" || it.condition!=="meets")return confirm("Check the final-sale marking and the item's condition before returning it.");
  if(!(r.proof==="slip" || r.proof==="alternative" && r.route==="mail"))return confirm("A store requires the return slip. For mail, obtain the slip or include the alternate order and contact details listed in the policy.");
  result.route = r.route;
  return result;
}
export function evaluateReceipt(r,asOf) {
  if(!isIsoDate(asOf))throw Error("Invalid check date");
  return {asOf,items:r.items.map(it=>{
    const supported=r.channel==="online" && ["apparel","footwear"].includes(it.type);
    const unsupported=()=>outside("Check the seller's policy for this purchase. The published online policy covers apparel and footwear bought at tommy.com.");
    return {id:it.id,name:it.name,return:supported?checkReturn(r,it,asOf):unsupported(),exchange:supported?denied("Tommy Hilfiger does not offer direct exchanges online or in stores. You can return an eligible item and place a new order."):unsupported()};
  })};
}
