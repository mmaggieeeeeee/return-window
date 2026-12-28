// Alo (U.S.) rules (#25, SPEC D-26, D-27). Every value here comes from sources/alo-us-return-policy.md:
// Part A rule IDs (ALO-Rxx, Alo's wording) or Part B app items (AA1, ALI1–ALI8).

export const RETAILER = "Alo (U.S.)";
export const POLICY_URL = "https://www.aloyoga.com/pages/returns-support";
export const REFUND_POLICY_URL = "https://www.aloyoga.com/policies/refund-policy";
export const POLICY_VERIFIED = "2026-11-30";

// ALO-R01 + AA1: purchase date + 30 calendar days, inclusive.
export const WINDOW_DAYS = 30;

// ALO-R02 + ALI7: holiday purchases Nov 8 – Dec 10, 2026 (Dec 10 per the refund policy), refund through Jan 10, 2027.
export const HOLIDAY = { from: "2026-11-08", to: "2026-12-10", until: "2027-01-10" };
export const HOLIDAY_MONTH_DAY = { from: "11-08", to: "12-10", untilMonthDay: "01-10" };

export const ITEM_TYPES = ["general", "bag", "sunglasses", "exchange_only", "final_sale"];

export const REQUIREMENTS = {
  "ALO-R04:tags": "Original tags attached.",
  "ALO-R04:unused": "Unused and in sellable condition.",
  "ALO-R04:proof": "Proof of purchase.",
  "ALO-R05": "Bag Collection: the original packaging, dust bag, crystal and authentication card.",
  "ALO-R06": "ALO Sunglasses: the original sunglasses case.",
  "ALO-R07:size": "Exchange Only: a different size of the same item only. Availability is subject to Alo's confirmation.",
  "ALO-R09": "Returning an online order at an ALO store in the U.S.? Bring the original order number.",
  "ALO-R10": "Returning an in-store purchase online? Use the email you gave at checkout.",
  "ALO-R11": "Start the exchange in Alo's online return portal. Stores can't process exchanges started in the portal.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "ALO-R04": "Alo only accepts merchandise that is unused, in sellable condition, with the original tags attached.",
  "ALO-R05": "Alo requires Bag Collection items to come back with the original packaging, dust bag, crystal and authentication card.",
  "ALO-R06": "Alo can't accept sunglasses returned without the original case.",
  "ALO-R07:return": "Exchange Only items can't be refunded or returned for store credit.",
  "ALO-R07:different": "Exchange Only items can only be exchanged for a different size of the same item, not for a different item.",
  "ALO-R08": "FINAL SALE items can't be refunded, exchanged or returned for store credit.",
  ALI2: "Alo's holiday rule extends refunds only and doesn't mention exchanges, so the exchange deadline for this holiday purchase isn't clear. Confirm with Alo.",
  ALI3: "This purchase falls in a holiday season Alo's pages don't cover (only the 2026 season is stated). A holiday extension could change the answer, so confirm with Alo.",
  ALI4: "Alo's rule about the missing parts or case names returns only. It doesn't say whether an exchange is possible, so confirm with Alo.",
  ALI5: "Alo's return pages don't cover damaged or defective items, so confirm with Alo.",
};

export const CLOSED_NO_DATE = {
  ALI2: "The exchange window has passed under every reading: 30 days from purchase, and the latest date the holiday rule could allow. No exact closing date is shown because Alo's holiday rule mentions refunds only.",
  ALI3: "Every possible window has passed: 30 days from purchase, and the latest date a holiday extension could allow. No exact closing date is shown because this season's holiday terms aren't on Alo's pages.",
};

export const NOT_SUPPORTED = {
  ALI6: "Version one covers aloyoga.com orders in the U.S. and ALO stores in the U.S. Purchases outside the U.S., from other retailers or marketplaces, and gifts aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an ALO store in the U.S. or aloyoga.com)",
  purchaseDate: "the purchase date (check your card statement if the receipt is unreadable)",
  orderDate: "the order date (Alo counts online orders from the purchase, which this app takes as the order date)",
  type: "what kind of item it is, including whether the receipt or order marks it FINAL SALE",
  condition: "the item's condition (unused with original tags, used or tags removed, or damaged/defective)",
  parts: "whether all the original parts are included (bag: packaging, dust bag, crystal, card; sunglasses: the case)",
  exchangeFor: "what you'd exchange it for (a different size of the same item, or a different item)",
};

export const AA1_LABEL =
  "This date uses the app's counting convention: purchase date + 30 calendar days, inclusive. Alo's wording is \"within 30 days of purchase\".";
export const HOLIDAY_LABEL =
  "Holiday rule: Alo accepts merchandise bought November 8 – December 10, 2026 for a refund through January 10, 2027.";
// D-28: a dated exchange for a purchase a holiday extension could cover. No day-level date in these texts.
export const HOLIDAY_MAY_EXTEND = {
  ALI2: "This is the standard 30-day exchange deadline. Alo's 2026 holiday rule names refunds only, so it may or may not give exchanges more time. Confirm with Alo if you need longer.",
  ALI3: "This is the standard 30-day exchange deadline. Alo's pages don't state this season's holiday terms (the 2026 rule isn't assumed to apply), so confirm with Alo if you need longer.",
};
// ALO-R11: regular merchandise. The date is the exchange window for this item, not a check that a replacement exists.
export const GENERAL_EXCHANGE_NOTE =
  "General exchange eligibility: this date is the window for exchanging this item, not a check of any specific replacement. Alo lets you exchange it for a different size or a different item: start the exchange in Alo's online return portal and check there which replacements are available (ALO-R11).";
export const EXCHANGE_SCOPE_NOTES = { any_item: GENERAL_EXCHANGE_NOTE };
export const SIZE_ONLY_NOTE =
  "Size exchange only: a different size of the same item, pending availability. Availability is subject to Alo's confirmation.";
export const SCOPE_NOTE =
  "Version one covers aloyoga.com orders and ALO stores in the U.S. (ALI6). Online orders are counted from the order date (ALI1).";
