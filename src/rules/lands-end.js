export const POLICY_URL = "https://www.landsend.com/us-returns/";
export const FULL_POLICY = "https://support.landsend.com/kb/helpcenter/content/403200000026301/Return-Policy";
export const POLICY_VERIFIED = "2026-12-10";
export const FIELD_LABELS = {};
export const REQUIREMENTS = {};
export const NOT_SUPPORTED = {outside: "Purchases from another seller, business or school contracts, and purchases outside the U.S. have separate terms."};
export const REASONS = {
  outside: NOT_SUPPORTED.outside, personalized: "Personalized items are excluded. Hemming or a school logo alone does not count as personalization.",
  outlet: "Retail Last Chance and Outlet items are excluded.", final: "Items marked Final Sale are excluded.",
  condition: "Retail merchandise must be sellable, smoke-free, unworn and unwashed.",
  noProof: "A refund requires proof of purchase. Neither the shopper nor the store could locate it.",
  unknownFinal: "If marked Final Sale, the item is excluded. Otherwise the standard rules for this item and its purchase channel apply.",
  lookup: "Ask Lands' End to look up your purchase. The result depends on whether proof can be found.",
  category: "Check the item's own policy with Lands' End. Some third-party brands require another return route.",
  carryOut: "The 90-day policy counts from shipment. Ask the store which deadline applies to your carry-out purchase.",
  unknownCondition: "Check the item's condition and ask the store about the carry-out deadline.",
  shipment: "Check the shipment confirmation for a valid ship date on or before the date checked.",
  late: "The 90-day period for Lands' End to receive this return has passed.",
  received: "Lands' End must receive your item by the deadline. Allow time for transit.",
  reorder: "For a different size or color, use the return result to check eligibility and place a new order. You can call Lands' End for reorder assistance."
};
export function payout(unit) {
  return ({logo_credit:"School-logo uniforms qualify for merchandise credit only.", elective_credit:"You chose merchandise credit. Original payment is also available when the payment method permits it.", original:"Refund to the original payment method when available."})[unit.payout] || "";
}
