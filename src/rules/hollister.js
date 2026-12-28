// Hollister (U.S.) rules (SPEC D-41, D-43). Every value here comes from sources/hollister-us-return-policy.md:
// Part A rule IDs (HCO-Rxx, Hollister's wording) or Part B app items (HA1, HI1–HI12). No A&F rule is used.

export const RETAILER = "Hollister (U.S.)";
export const ONLINE_POLICY_URL = "https://www.hollisterco.com/shop/us/help/online-return-exchange-policy";
export const INSTORE_POLICY_URL = "https://www.hollisterco.com/shop/us/help/instore-return-exchange-policy";
export const POLICY_VERIFIED = "2026-12-05";

// HCO-R01–HCO-R03 + HA1: start date + 30 calendar days, inclusive. HCO-R04: Gold members get 60.
export const WINDOW_DAYS = 30;
export const GOLD_DAYS = 60;
// HCO-R05 + HI3: purchases November 1 – December 31 → refund through January 31 of the following year.
// Verified for the 2026 season only; any other year's season is unverified (HQ2).
export const HOLIDAY = { fromMonthDay: "11-01", toMonthDay: "12-31", untilMonthDay: "01-31", verifiedSeasons: [2026] };

export const REQUIREMENTS = {
  "HCO-R08:proof": "Your receipt, invoice or order confirmation.",
  "HCO-R08:tags": "If the item came with a tag that must stay attached, keep it on.",
  "HCO-R01:condition": "The item in its original condition.",
  "HCO-R10:usd": "Returning or exchanging an online order in a U.S. store? It must have been placed in USD.",
  "HCO-R03:store": "Bring it to a Hollister store in the U.S. with the original sales receipt.",
  "HCO-R02:scope": "Online exchanges are for a new size, color or length of the same item at an equal price. If that's out of stock, you can return it for a refund.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "HCO-R06": "Hollister doesn't accept returns or exchanges of products marked final sale.",
  "HCO-R08": "Hollister doesn't accept returns or exchanges without the receipt, invoice or order confirmation (the holiday refund also requires it).",
  HI2: "Hollister's in-store policy page gives a 30-day window for returns but no window for exchanging in-store purchases, so confirm with a Hollister store.",
  HI3: "This purchase falls in Hollister's November–December holiday period, but the holiday terms were only verified for the 2026 season. The refund period may be longer; confirm with Hollister.",
  HI5: "Hollister's holiday rule depends on when an online order was \"purchased\": counting from the order date and from the delivery date gives different refund deadlines here, so confirm with Hollister.",
  HI8: "Final-sale items can't be returned or exchanged, but Hollister excludes faulty, damaged or not-as-described merchandise from that rule without giving a window. Confirm with Hollister.",
  HI9: "Hollister only accepts returns of items in their original condition.",
  "HI9:exchange": "Hollister states the original-condition requirement for returns; its exchange answer doesn't say whether worn or washed items can be exchanged. Confirm with Hollister.",
  "HI9:defective": "Hollister's pages don't give a window for damaged, defective or not-as-described items, so confirm with Hollister.",
};

export const CLOSED_NO_DATE = {
  HI3: "Every possible refund window has passed, including the longest holiday reading. No exact closing date is shown because this year's holiday terms aren't verified.",
  HI5: "The refund window has passed under every reading of Hollister's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  HI6: "Both possible windows have passed: 30 days, and the 60 days Gold members get. No exact closing date is shown because Gold status isn't confirmed.",
};

export const NOT_SUPPORTED = {
  HI10: "Hollister x Target Dorm & Home items are outside this apparel calculator.",
  HI11: "Version one covers hollisterco.com U.S. orders and Hollister retail stores in the U.S. Outlet purchases, gift receipts, store-placed cash orders, personal care items and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Hollister store in the U.S., or hollisterco.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the actual delivery date of your last shipment (Hollister counts from the later of the estimated and actual delivery dates)",
  estimatedDeliveryDate: "the estimated delivery date on your order confirmation (Hollister counts from the later of the estimated and actual delivery dates)",
  orderDate: "the order date (Hollister's holiday rule may depend on it)",
  gold: "whether you had Gold status in Hollister House Rewards on the order date (Gold members get 60 days)",
  finalSale: "whether the item is marked final sale",
  condition: "the item's condition (original condition, worn or washed, or damaged/defective)",
  proof: "whether you still have the receipt, invoice or order confirmation",
};

export const HA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (60 for Gold members). Hollister's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): Hollister accepts merchandise bought November 1 – December 31 for a full refund through January 31 of the following year.";
// D-43: what could make an "at least" date longer. Shown with the date; such a date gets no reminder.
export const AT_LEAST_NOTES = {
  estimate: "At least until this date. Hollister counts from the later of the estimated and actual delivery dates; add the missing date to see whether you have longer.",
  gold: "At least until this date. If you had Gold status on the order date, you have 60 days.",
  holiday: "At least until this date (the standard window). Hollister's holiday rule could allow a refund until a later date; that part isn't certain here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const CREDIT_ONLY_NOTE =
  "After 30 days, a Gold return gets merchandise credit, not a refund to your original payment.";
export const SCOPE_NOTE =
  "Version one covers hollisterco.com U.S. orders and Hollister retail stores in the U.S. (HI11). Online orders are counted from delivery (HI1). The store makes the final decision.";
