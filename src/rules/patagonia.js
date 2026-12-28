// Patagonia (U.S.) rules (SPEC D-53). Every value here comes from sources/patagonia-us-return-policy.md:
// Part A rule IDs (PT-Rxx, Patagonia's official U.S. Help Center pages) or Part B app items (PTA1, PTI1–PTI10).
// No other store's rule is used (D-22).

export const RETAILER = "Patagonia (U.S.)";
export const POLICY_URL = "https://help.patagonia.com/s/article/Return-Policy";
export const EXCHANGE_URL = "https://help.patagonia.com/s/article/How-to-Make-an-Exchange";
export const IRONCLAD_URL = "https://help.patagonia.com/s/article/Ironclad-Guarantee";
export const POLICY_VERIFIED = "2026-12-05";

// PT-R03 + PTA1: "after more than a year" → the one-year mark is the same calendar date one year after the start.
export const REVIEW_AFTER_YEARS = 1;

export const NO_SET_DEADLINE = "No set return deadline.";

export const REQUIREMENTS = {
  "PT-R02:condition": "New condition with the tags attached (Patagonia asks this for returns for fit or color, made in a timely manner).",
  "PT-R05:online": "Online: start the return on Patagonia's Returns page with your order number and email.",
  "PT-R05:instore": "In a Patagonia-owned store: bring proof of purchase and the original payment card if available.",
  "PT-R06:refund": "With an order number, the refund goes to your original form of payment less the $7.00 return label, or to a Patagonia merchandise credit with the label fee waived.",
  "PT-R07:exchange": "An exchange involves a return and a new order. Online: the same item in another size, inseam or color at the same price; the new item is held 14 days for your return to arrive. A different style or price goes through Customer Service or a Patagonia store.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  // Eligible inside the one-year mark (PTI1). Returns and exchanges get their own wording (PTI3).
  "PTI1:return": "Patagonia sets no return deadline. It asks that returns for fit or color be made in a timely manner.",
  "PTI1:exchange": "Patagonia sets no deadline. An exchange involves a return and a new order, so it follows the return: Patagonia asks that it be made in a timely manner.",
  PTI1: "It has been more than a year since the order or purchase date. Patagonia says such returns may be reviewed under its Ironclad Guarantee, and the outcome may be a merchandise credit or discount code. Confirm with Patagonia.",
  "PTI1:exchange-after": "It has been more than a year since the order or purchase date. An exchange involves a return and a new order, and Patagonia says returns after a year may be reviewed under its Ironclad Guarantee. Confirm with Patagonia.",
  PTI4: "Patagonia asks that returns for fit or color be in new condition with the tags attached. It doesn't say worn, washed or untagged items are refused; it may review them under its Ironclad Guarantee (normal wear and tear isn't covered). Confirm with Patagonia.",
  PTI6: "Patagonia says a return without proof of purchase may be reviewed under its Ironclad Guarantee, possibly for a merchandise credit at the last known sale price. Confirm with Patagonia.",
};

export const NOT_SUPPORTED = {
  "PTI8:worn_wear": "This calculator can't assess Worn Wear (used) purchases. Patagonia's pages disagree on whether Worn Wear returns can be made in stores; check Patagonia's Worn Wear return page.",
  "PTI8:provisions": "This calculator can't assess Patagonia Provisions food or drink purchases, which have their own 90-day terms (alcohol is final sale). Contact Patagonia Customer Service.",
  "PTI8:wetsuit": "This calculator can't assess wetsuit returns, which have their own rules (no size or fit return once used in the water). Check Patagonia's wetsuit returns page.",
  "PTI8:waders": "This calculator can't assess wader returns, which have their own rules (used waders are evaluated by Patagonia's Repairs team). Check Patagonia's wader returns page.",
  "PTI8:elsewhere": "This calculator only assesses purchases from patagonia.com (U.S.) or a Patagonia-owned store in the U.S. It can't assess authorized-dealer purchases, gifts, Corporate, Wholesale, Team or Pro orders, or purchases outside the U.S.",
  PTI5: "This calculator can't assess a defect or performance claim. That is an Ironclad Guarantee claim: Patagonia evaluates it and decides on a repair, replacement or refund. See the Ironclad Guarantee page.",
};

export const FIELD_LABELS = {
  type: "the item type (new Patagonia clothing or gear, Worn Wear, Provisions food or drink, a wetsuit or waders)",
  channel: "where you bought it (patagonia.com in the U.S., or a Patagonia-owned store in the U.S.)",
  purchaseDate: "the purchase date on your receipt (Patagonia's one-year mark counts from it)",
  orderDate: "the order date (Patagonia's one-year mark counts from it)",
  condition: "the item's condition (new with tags, worn or washed or tags removed, or a defect or performance problem)",
  proof: "whether you have proof of purchase (the receipt, or the order number and email)",
};

export const PTA1_LABEL =
  "One-year mark: the app counts \"more than a year\" from the order or purchase date, with the same calendar date one year later still inside the year (February 29 → February 28). This is not a deadline; Patagonia sets none.";
export const REVIEW_NOTE = (date) => `After ${date} (one year after the order or purchase date), Patagonia may review the return under its Ironclad Guarantee. This is information, not a deadline.`;
export const NO_REMINDER = "No calendar or email reminder: Patagonia sets no return deadline.";
export const SCOPE_NOTE =
  "Covers new Patagonia clothing and gear (sale items included) bought on patagonia.com (U.S.) or in a Patagonia-owned store in the U.S. (PTI8). Patagonia sets no return deadline; the store makes the final decision.";
