// Vuori (U.S.) rules (SPEC D-60). Every value here comes from sources/vuori-us-return-policy.md:
// Part A rule IDs (VU-Rxx, Vuori's U.S. help center) or Part B app items (VUA1, VUI1–VUI11).
// No other store's rule is used (D-22).

export const RETAILER = "Vuori (U.S.)";
export const POLICY_URL = "https://help.vuoriclothing.com/en_us/what-is-your-return-policy-Sy8o6psIP";
export const HOW_TO_URL = "https://help.vuoriclothing.com/en_us/how-to-create-a-return-SkBv8QGVq";
export const POLICY_VERIFIED = "2026-12-07";

// VU-R01 + VUA1: day 0 = purchase date (order date online, VUI1); the return must reach Vuori by day 120, inclusive.
export const WINDOW_DAYS = 120;
// VU-R02 + VUI4: Amazon Pay refunds to the original payment through day 90; days 91–120 → Vuori gift card.
export const AMAZON_PAY_ORIGINAL_DAYS = 90;

export const REQUIREMENTS = {
  "VU-R03:proof": "Proof of purchase: your order number (online) or store receipt.",
  "VU-R03:condition": "Original condition (unless defective).",
  "VU-R03:defective": "A defective item doesn't need to be in original condition; choose \"The product is defective\" as the return reason.",
  "VU-R07:online": "By mail: a free prepaid label from Vuori's Return Portal (order number and order email). Ship early enough for the package to reach Vuori's returns facility by the date above: Vuori says transit usually takes under 5 business days, and up to 2 weeks from places like Hawaii and Florida. Or return it at a U.S. Vuori owned & operated store with your order number.",
  "VU-R07:instore": "Return it at any U.S. Vuori retail store.",
  "VU-R11:country": "Ship or return it within the U.S.",
  "VU-R02:amazon": "Paid with Amazon Pay: Vuori refunds to Amazon Pay only if the return reaches Vuori by day 90; on days 91–120 you get a Vuori gift card instead.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "VU-R04": "Vuori doesn't offer direct exchanges. To get a different size or color, return an eligible item and place a new order.",
  "VU-R05": "Vuori doesn't accept returns or exchanges of items marked Final Sale.",
  "VU-R05:defective": "Under Vuori's published U.S. return policy, items marked Final Sale can't be returned, even if defective. You can still contact Vuori support (support@vuori.com) about the defect.",
  "VU-R03:worn": "Vuori's return policy requires items in original condition (unless defective). Vuori says that if you've worn your gear and aren't satisfied, you can contact support@vuori.com and it may work with you on a resolution.",
  "VU-R03:proof": "Vuori requires valid proof of purchase, such as your order number, for a return.",
};

export const NOT_SUPPORTED = {
  VUI11: "Version one covers vuoriclothing.com U.S. orders and U.S. Vuori owned & operated stores. Outlet purchases, warehouse sales and events, gift returns, authorized retailers and purchases outside the U.S. aren't computed. Check Vuori's policy (link below).",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a U.S. Vuori store, or vuoriclothing.com)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date (Vuori counts online orders from the order date)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (original, worn or washed, or defective)",
  proof: "whether you have proof of purchase (your order number or store receipt)",
};

export const VUA1_LABEL =
  "This date uses the app's counting convention: the purchase date (the order date for online orders) is day 0, and the return must reach Vuori by day 120. Vuori's wording is \"within 120 days of your purchase date\".";
export const ORIGINAL_NOTE = "Refunds go to your original payment method (orders paid with a Vuori gift card go back to the gift card).";
export const GIFT_CARD_NOTE = "Paid with Amazon Pay and past day 90: Vuori issues a Vuori gift card, not a refund.";
export const SUPPORT_NOTE = "This is the outcome under Vuori's published U.S. return policy. You can contact Vuori support (support@vuori.com) about a defect.";
export const HOLIDAY_NOTE = "Vuori's U.S. pages give no holiday extension; the standard 120 days apply. Items bought in a holiday promotion are refunded at the discounted price paid.";
export const SCOPE_NOTE =
  "Version one covers vuoriclothing.com U.S. orders and U.S. Vuori owned & operated stores (VUI11). Online orders are counted from the order date (VUI1). Vuori offers no direct exchanges (VU-R04). The store makes the final decision.";
