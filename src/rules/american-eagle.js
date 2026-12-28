// American Eagle (U.S.) rules (SPEC D-49). Every value here comes from sources/american-eagle-us-return-policy.md:
// Part A rule IDs (AE-Rxx, ae.com's Return, Refund and Exchange Policy page) or Part B app items (AEA1, AEI1–AEI14).
// No other store's rule is used (D-22).

export const RETAILER = "American Eagle (U.S.)";
export const POLICY_URL = "https://www.ae.com/us/en/content/help/return-policy";
export const POLICY_LINK_LABEL = "American Eagle return, refund & exchange policy";
export const POLICY_VERIFIED = "2026-12-05";

// AE-R01 + AEA1: full refund through start + 30, any return through start + 60 (no returns after 60 days).
// AE-R07: exchanges through start + 60. AE-R02 / AE-R07 + AEI2: online orders get 7 more days on every window.
export const REFUND_DAYS = 30;
export const RETURN_DAYS = 60;
export const EXCHANGE_DAYS = 60;
export const ONLINE_EXTRA_DAYS = 7;
// AE-R06 + AEI4: purchases on or after Oct. 23 → returns through Feb. 1 of the following year, or the standard date if
// later. The page names Feb. 1, 2027, so only the 2026 season is verified (AEQ3).
export const HOLIDAY = { fromMonthDay: "10-23", untilMonthDay: "02-01", verifiedSeasons: [2026] };

export const REQUIREMENTS = {
  "AE-R08:proof": "Proof of purchase: a receipt, invoice, order history page or order email.",
  "AE-R03:condition": "Unworn, unwashed and undamaged, with hygienic liners in place for swimsuits and underwear. Tags aren't required.",
  "AE-R10:where": "Return at any AE, Aerie, Offline or AE Factory store in the U.S. Online orders can also be mailed back ($5, free for Real Rewards Level 3 and Credit Cardmembers).",
  "AE-R10:instore": "In-store purchases can't be returned online; return them in a store.",
  "AE-R07:exchange": "Exchange in an AE, Aerie or Offline store (no exchanges by mail), for any item of equal or lesser value.",
  "AE-R09:damaged": "Damaged when you received it: American Eagle accepts the return. If you have questions, contact AE Customer Service.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "AE-R05": "American Eagle doesn't accept returns or exchanges of items marked Final Sale.",
  "AE-R03": "American Eagle only accepts items that are unworn, unwashed and undamaged (hygienic liners in place for swimsuits and underwear), for returns and exchanges.",
  "AE-R08": "American Eagle needs proof of purchase for a return.",
  AEI4: "This purchase falls in American Eagle's holiday return period (on or after Oct. 23), but the holiday terms were only verified for the 2026 season. The return period may be longer; confirm with American Eagle.",
  AEI6: "American Eagle's holiday rule says items \"may be returned\" until a later date; it doesn't say whether exchanges get that extra time. Confirm with an American Eagle store.",
  AEI7: "American Eagle's holiday rule depends on when an online order was \"purchased\": counting the holiday from the order date or from the delivery date gives different deadlines here, so confirm with American Eagle.",
  AEI9: "The item was damaged when you received it. American Eagle accepts such returns but doesn't state a time limit, and the standard window has passed. Confirm with AE Customer Service.",
  AEI10: "This item is marked Final Sale, which American Eagle says can't be returned or exchanged, but it was damaged when you received it, and the policy doesn't say which rule wins. Confirm with AE Customer Service.",
  AEI11: "Without proof of purchase there's no return, but American Eagle allows an exchange for a different size. The policy doesn't state a time limit for that exchange, so the store confirms it.",
};

export const CLOSED_NO_DATE = {
  AEI4: "The standard window and the latest possible holiday date have both passed. No exact closing date is shown because this year's holiday terms aren't verified.",
  AEI6: "The standard exchange window and the holiday return date have both passed. No exact closing date is shown because it's unclear whether the holiday rule covers exchanges.",
  AEI7: "The return window has passed under both readings of American Eagle's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
};

export const NOT_SUPPORTED = {
  AEI13: "Version one covers ae.com U.S. orders and American Eagle stores in the U.S. AE Factory, Aerie and Offline purchases, third-party apps, gift receipts, in-store orders shipped home paid in cash or debit, Same Day Delivery orders and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an American Eagle store in the U.S., or ae.com)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date (American Eagle counts online orders from the purchase date)",
  // AEI7 (author, 2026-12-06): say why the delivery date helps; no shipping cutoff is guessed, and no deadline is named (D-8).
  deliveryDate: "the delivery date. The deadline counted from your order date has passed, but if the order arrived on or after Oct. 23, American Eagle's holiday rule may still allow a return. Entering the delivery date settles which applies",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn, unwashed and undamaged; worn, washed or damaged; or damaged when you received it)",
  proof: "whether you have proof of purchase (receipt, invoice, order history page or order email)",
};

export const AEA1_LABEL =
  "This date uses the app's counting convention: start date + 60 calendar days, inclusive (full refund through + 30), with 7 more days for online orders, counted from the order date. American Eagle's wording is \"within 30 days of the purchase date\" / \"within 60 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): items bought on or after Oct. 23, 2026 may be returned through Feb. 1, 2027, or 60 days from the date of purchase, whichever is later.";
// D-43 convention: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date (the standard window). American Eagle's holiday rule could allow longer; that part isn't certain here.",
  // AEI7: the order date starts the window; an order that arrived on or after Oct. 23 may fall under the holiday rule.
  delivery: "At least until this date, counted from your order date. If the order arrived on or after Oct. 23, American Eagle's holiday rule may allow longer: enter the delivery date to check.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
// AEI12 (author's wording, D-49).
export const SHIPPED_NOTE = "You can start this return once every item in your order has shipped.";
// AE-R01 + AEI3 / AEI5: refund type shown with an Eligible return.
export const REFUND_TEXT = {
  full: (date) => `Full refund to the original payment through ${date}; merchandise credit after that.`,
  credit: () => "Merchandise credit only (after the full-refund days).",
  store_confirms: () => "Refund or merchandise credit: the holiday rule doesn't say, so the store confirms.",
};
export const STORE_CONFIRMS_NOTE =
  "After the full-refund days, American Eagle's standard policy gives merchandise credit. The holiday rule doesn't say whether a holiday return gets a refund or merchandise credit; the store confirms.";
export const SCOPE_NOTE =
  "Version one covers ae.com U.S. orders and American Eagle stores in the U.S. (AEI13). Online orders are counted from the order date (AEI1). Aerie is not covered yet. The store makes the final decision.";
