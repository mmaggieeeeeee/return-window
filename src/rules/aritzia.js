export const SCOPE_NOTE = "For the original buyer of an Aritzia U.S. boutique or online purchase.";
export const POLICY_URL="https://www.aritzia.com/us/en/returns";
export const POLICY_VERIFIED="2026-12-07";
export function giftSeason(date) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const md=date.slice(5);
  return md >= "11-03" && md <= "12-27" ? date.slice(0,4) : null;
}
export const REASONS={
  final:"This item is final sale and cannot be returned or exchanged.",
  proofNo:"Aritzia requires a valid receipt or order confirmation.",
  conditionNo:"Aritzia requires unwashed, unworn items with the original tags, swim liner or shoe box as applicable.",
  pickup:"Aritzia does not specify which date starts the window for a pickup order. Ask Aritzia Concierge for the deadline.",
  fulfillment:"Confirm whether the online order was shipped or picked up in a boutique.",
  date:"Enter the purchase date for a boutique purchase or the shipping or order date for a shipped order.",
  shipping:"The order-date window has passed. Enter the shipping date to check whether the actual window is still open.",
  conflict:"The shipping date precedes the order date. Check both dates.",
  holiday:"Gift status, the purchase date, or the applicable season could change this result. Confirm the holiday terms with Aritzia.",
  defective:"Contact Aritzia Concierge about a defective, damaged or misdescribed item. The published terms give no claim deadline.",
  channel:"Select the purchase channel.",proof:"Confirm whether you have a valid receipt or order confirmation.",type:"Confirm the product category.",
  condition:"Confirm the item’s condition, including the original tags and any required swim liner or shoe box.",
  price:"If the item is final sale, neither action is available. A regular-price item can qualify for a refund, credit or exchange. A sale item marked under 50% off may qualify for credit or exchange.",
  allClosed:"Even the longest applicable regular-price window has passed; a final-sale item would also be ineligible."
};
export const NOT_SUPPORTED={scope:"This calculator covers the buyer’s own U.S. boutique purchases and U.S. online orders. Gift recipients, international purchases, third-party purchases, and combined mail returns from multiple orders require Aritzia’s guidance."};
export const REQUIREMENTS={
  "AR-R06":"Bring your valid receipt or order confirmation. Keep the original tags attached and the item unworn and unwashed.",
  "AR-R06:swim":"Keep the swimwear liner attached.","AR-R06:shoes":"Return shoes in their original box.",
  "AR-R01":"Use a U.S. boutique or the online mail-return process.",
  "AR-R04":"Take boutique purchases to a boutique in the same country.",
  "AR-R12":"Online exchanges require an available replacement in a new size, color or length and a default credit card. You can also exchange at a boutique. If the original is out of stock, you can return it instead of exchanging it."
};
export const MAIL_NOTE="For mail returns, Aritzia does not specify whether the request, carrier drop-off, or warehouse arrival must occur by the policy date. Confirm timing with Concierge. Guest mail returns carry an $8 fee plus tax.";
export const AT_LEAST_NO_REMINDER="Only a lower-bound date is known. Calendar and email reminders require a confirmed deadline.";
export const ARA1_LABEL="ARA1 — Aritzia day count: the purchase date for boutique purchases or shipping date for shipped orders is day zero. The last calendar day is included.";

