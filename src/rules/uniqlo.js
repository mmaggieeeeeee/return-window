// UNIQLO (U.S.) rules (SPEC D-44). Every value here comes from sources/uniqlo-us-return-policy.md:
// Part A rule IDs (UQ-Rxx, UNIQLO's official U.S. FAQ) or Part B app items (UQA1, UQI1–UQI11).
// No other store's rule is used (D-22).

export const RETAILER = "UNIQLO (U.S.)";
export const POLICY_URL = "https://faq-us.uniqlo.com/articles/en_US/FAQ/Returns-and-Exchanges/";
export const ONLINE_POLICY_URL = "https://faq-us.uniqlo.com/articles/en_US/FAQ/What-is-your-return-policy-for-online-orders/";
export const INSTORE_POLICY_URL = "https://faq-us.uniqlo.com/articles/en_US/Knowledge/What-is-your-store-return-policy/";
export const POLICY_VERIFIED = "2026-12-05";

// UQ-R01–R03 + UQA1: the start date is day 1 of 30, so the last day is start + 29 calendar days.
export const LAST_DAY_OFFSET = 29;
// UQ-R04 (limited-time notice, read 2026-12-05): purchases (online: shipped dates) 2026-11-13 – 2027-01-01 → returns
// until 2027-01-31. The notice names returns only (UQI4).
export const HOLIDAY = { from: "2026-11-13", to: "2027-01-01", until: "2027-01-31" };

export const REQUIREMENTS = {
  "UQ-R05:condition": "Brand-new: unused, unwashed, with all original tags and accessories (packaging may be opened).",
  "UQ-R09:mail": "Return by mail only, with UNIQLO's prepaid return label or QR code from Purchase History. When you use that prepaid label, a $7 return label fee plus any applicable state tax is deducted from your refund. Stores can't take online returns.",
  "UQ-R15:payInStore": "This Pay In-Store order can only be returned at the UNIQLO store where you paid, with the receipt.",
  "UQ-R08:defective": "Choose \"Damaged/Defective\" as the return reason; the item must still be in its original condition.",
  "UQ-R10:receipt": "Bring the original receipt (paper or e-receipt); the refund goes to the original form of payment.",
  "UQ-R10:store": "At a UNIQLO store in the U.S. (Ala Moana purchases only at UNIQLO Ala Moana, and mainland purchases not there).",
  "UQ-R11:gift": "Bring the gift receipt: the refund is a store merchandise gift card.",
  "UQ-R02:exchange": "Online exchange: the same product in a different color or size, paid by credit card only; a $7 return shipping fee (plus applicable tax in some states) applies. You can also exchange for a different size or color in a UNIQLO store.",
  "UQ-R03:exchange": "Exchange in a UNIQLO store for a different size or color of the same item.",
  "UQ-R11:giftExchange": "With the gift receipt, exchange in store for a different color or size, or for a different item.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "UQ-R06:final": "UNIQLO doesn't accept returns or exchanges of items marked Final Sale.",
  "UQ-R06:innerwear": "UNIQLO lists innerwear (underwear and bras) as items that can't be returned or exchanged; for online purchases this exclusion applies.",
  "UQ-R05": "UNIQLO only accepts items in brand-new condition: unused, unwashed, unaltered, with all tags and accessories.",
  "UQ-R07": "UNIQLO's store policy says undergarments can't be returned once removed from their packaging.",
  "UQ-R10": "UNIQLO requires the original receipt for all store returns, so a refund isn't possible without it.",
  UQI4: "This purchase falls in UNIQLO's limited-time holiday period, but the holiday notice explicitly extends returns only. The standard exchange window has passed; whether an exchange is still accepted until the holiday return date isn't stated. Confirm with UNIQLO.",
  UQI7: "UNIQLO's FAQ explains how to return an online item that arrived defective, but not how its exclusions (damaged items, final sale, innerwear) apply to an exchange, a store purchase, or an item that also falls under another exclusion. Confirm with UNIQLO.",
  UQI8: "UNIQLO's store page says undergarments can't be returned once removed from their packaging, while its overview lists innerwear as not returnable at all. For a sealed item the two pages point different ways. Confirm with a UNIQLO store.",
  // UQI9 (UQQ6): the no-receipt exchange sentence is on UNIQLO's Gift page (UQ-R11). The form asks which receipt you have,
  // not whether the item was a gift, so it can't tell whether that route applies: the option is stated conditionally.
  UQI9: "Without the original receipt, UNIQLO doesn't give a refund. For exchanges, UNIQLO's gift policy page says that without an original purchase receipt it accepts only the same item in a different color or size. That page is about gifts, and this check can't tell whether UNIQLO applies it to your purchase. If it does, you could exchange this item in a UNIQLO store for the same item in another color or size (in its original condition, with tags and packaging). Confirm with a UNIQLO store before you go.",
};

export const CLOSED_NO_DATE = {
  UQI4: "The standard exchange window and the holiday return date have both passed. No exact closing date is shown because it's unclear whether the holiday period covers exchanges.",
};

export const NOT_SUPPORTED = {
  UQI11: "This calculator covers ordinary uniqlo.com U.S. orders and UNIQLO stores in the U.S. Online gift returns (credited to the sender), RE.UNIQLO used or repaired items, UTme! custom items, items received in an exchange, other sellers and purchases outside the U.S. aren't computed. Check UNIQLO's policy (link below).",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a UNIQLO store in the U.S., or uniqlo.com)",
  purchaseDate: "the purchase date on your receipt",
  shippedDate: "the shipped date from your shipping confirmation or Purchase History (UNIQLO counts online orders from the shipped date, not the delivery date)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (brand-new with tags, worn/washed/altered, or arrived defective)",
  innerwearOpened: "whether the innerwear is still sealed in its original packaging",
  receipt: "which receipt you have (original receipt, gift receipt, or none)",
};

export const UQA1_LABEL =
  "Day count (UQA1): the start date is day 1 of 30, so the last day is the start date + 29 days, following UNIQLO's own example (shipped April 1 → last day April 30). Online orders count from the shipped date. Using the same count for store purchases is the app's interpretation of that online example.";
export const HOLIDAY_LABEL =
  "UNIQLO's 2026 holiday notice (Overview, In-store, Gift and How to Return pages, read 2026-12-05): products purchased 11/13/26 – 01/01/27 may be returned until 1/31/27; for online orders, eligibility is based on the shipment date.";
export const HOLIDAY_EXCHANGE_NOTE =
  "This is a holiday purchase, but UNIQLO's holiday notice mentions returns only, so the exchange date shown is the standard window.";
export const CREDIT_ONLY_NOTE = "With a gift receipt, UNIQLO refunds a return as a store merchandise gift card.";
export const AT_LEAST_NOTES = {}; // UQI2: an unknown shipped date gives Needs confirmation, never a lower bound.
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const SCOPE_NOTE =
  "Covers uniqlo.com U.S. orders (counted from the shipped date) and UNIQLO stores in the U.S. UNIQLO reserves the right to limit or deny exchanges or returns (UQ-R13): the store makes the final decision.";
