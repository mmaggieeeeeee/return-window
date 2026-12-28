// Free People (U.S.) rules (SPEC D-57, D-43). Every value here comes from sources/free-people-us-return-policy.md:
// Part A rule IDs (FP-Rxx, Free People's official Returns and Exchanges page) or Part B app items (FPA1, FPI1–FPI9).
// No Urban Outfitters, Anthropologie or other store rule is used (D-22).

export const RETAILER = "Free People (U.S.)";
export const POLICY_URL = "https://www.freepeople.com/help/returns-exchanges/";
export const POLICY_LINK_LABEL = "Free People returns & exchanges";
export const POLICY_VERIFIED = "2026-12-07";

// FP-R02 / FP-R03 + FPA1: refund to the original payment through start + 30 calendar days, inclusive.
export const REFUND_DAYS = 30;
// FP-R01 + FPA1 (FPQ3): returns and exchanges accepted through the same calendar date one year later (Feb 29 → Feb 28).
export const YEARS = 1;
// FP-R05 + FPI5 (FPQ5): purchases (online: the order date) October 1 – December 24 → refund through January 31 of the
// following year, or day 30 if later. Free People names 2026 dates only.
export const HOLIDAY = { fromMonthDay: "10-01", toMonthDay: "12-24", untilMonthDay: "01-31", verifiedSeasons: [2026] };

// What a return after the refund date gets (FP-R02 online, FP-R03 in store). Never called a refund (FPI2).
export const CREDIT_NAME = { egift_card: "a Free People e-gift card", merch_credit: "a Free People merchandise credit card" };
export const CREDIT_SHORT = { egift_card: "Free People e-gift card", merch_credit: "merchandise credit card" };

export const REQUIREMENTS = {
  "FP-R02:warehouse": "For a refund to your original payment by mail, Free People's warehouse must receive the item by the refund date. Mail it early, or return it at a Free People store.",
  "FP-R02:giftcard": "Paid with a gift card or e-gift card? The credit comes as a new Free People e-gift card.",
  "FP-R01:condition": "Unworn and unwashed (or defective), with the Free People price tickets attached.",
  "FP-R03:receipt": "The original store sales receipt, with the Free People price tickets attached. Return it to a Free People store (not by mail).",
  "FP-R05:holiday": "Holiday refund: original condition, the Free People price ticket attached, and the original sale receipt.",
  "FP-R10:where": "Return by mail with a prepaid label from Start A Return, or at any Free People store.",
  "FP-R06:exchange": "Online even exchange (another size or color) through Free People's returns portal. The item must reach the warehouse within 14 days of submitting the exchange, or the exchange order is cancelled.",
  "FP-R03:exchange": "In a Free People store, with the original store sales receipt and the price tickets attached.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "FP-R07": "Free People doesn't accept returns or exchanges of items marked Final Sale.",
  "FP-R07:nuuly": "Free People sells Nuuly Resale items as final sale: they can't be returned or exchanged.",
  "FP-R08": "Free People says items from its Vintage Loves and Vintage Revival lines can't be returned.",
  "FP-R01": "Free People only accepts items that are unworn and unwashed (or defective).",
  "FP-R03": "Free People store returns must come with the original store sales receipt.",
  FPI4: "After 30 days, Free People says an exchange request leads to an e-gift card being issued, and it doesn't say whether the exchange you asked for still goes ahead. Confirm with Free People before relying on an exchange. The return is answered separately.",
  FPI6: "This item is marked Final Sale, which Free People says can't be returned or exchanged, but Free People also accepts defective merchandise. The two point to different outcomes; confirm with Free People.",
};

export const NOT_SUPPORTED = {
  FPI9: "This calculator covers clothing, shoes and accessories bought at freepeople.com (U.S.) or in a Free People store in the U.S. FP Movement stores, FP Mart, Beauty & Wellness, swimwear, intimates, furniture and oversized items, gifts, boutiques or department stores and international orders aren't computed. Check Free People's policy (link below).",
  FPI6: "Missing, damaged-in-shipping or incorrect items from a freepeople.com order go through Free People's claims process (within 30 days of the shipment date), which this calculator doesn't cover.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Free People store in the U.S., or freepeople.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (Free People counts online orders from delivery); if it hasn't arrived yet, check back when it does",
  orderDate: "the order date (please check the order and delivery dates: the delivery date is earlier than the order date)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn and unwashed, worn or washed, or defective)",
  storeReceipt: "whether you have the original store sales receipt",
};

export const FPA1_LABEL =
  "Dates use the app's counting convention: the refund date is the start date + 30 calendar days, inclusive, and the last day to return is the same calendar date one year later. Free People's wording is \"within 30 days\" and \"after one year\".";
// For a credit date (e-gift card / merchandise credit card): credit wording only (FPI2).
export const FPA1_CREDIT_LABEL =
  "This date uses the app's counting convention: the same calendar date one year after the start date, inclusive (February 29 → February 28). Free People's wording is \"after one year\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026): purchases made October 1 – December 24, 2026 can be returned for the original form of payment through January 31, 2027. Online, the order date counts.";

// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  orderDate: "Refund at least until this date. If your order date falls in October 1 – December 24, 2026, Free People's holiday rule gives a refund until January 31, 2027. Add the order date to know for sure.",
  FPI5: "Refund at least until this date. Free People's holiday terms were only checked for the 2026 season; this season's terms could allow a refund until January 31. Confirm with Free People.",
  exchange: "At least until this date. After day 30 Free People's exchange wording is unclear, so an exchange may or may not still be possible.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";

// After the refund date, a refund may still be possible (payoutOpen). Shown with the credit deadline.
export const PAYOUT_OPEN = {
  orderDate: "A refund to your original payment may still apply until January 31, 2027 if your order date falls in October 1 – December 24, 2026 (Free People's holiday rule). Add the order date to know for sure.",
  FPI5: "This purchase falls in Free People's October 1 – December 24 holiday period, but the holiday terms were only checked for 2026. A refund until January 31 may still apply; confirm with Free People.",
};

export const SCOPE_NOTE =
  "Covers freepeople.com U.S. orders (counted from delivery) and Free People stores in the U.S. (counted from the purchase date). The store makes the final decision.";
