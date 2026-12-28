// Athleta (U.S.) rules (SPEC D-62). Every value here comes from sources/athleta-us-return-policy.md:
// Part A rule IDs (AT-Rxx: the Athleta section of Gap Inc.'s Return Policy FAQ and Athleta's return pages) or
// Part B app items (ATA1, ATI1–ATI12). No Gap or Old Navy rule is used (D-22), even where the wording matches.

export const RETAILER = "Athleta (U.S.)";
export const POLICY_URL = "https://athleta.gap.com/customer-service/return-policy-faq?cid=3047332";
export const HOW_TO_URL = "https://athleta.gap.com/customerService/info.do?cid=79311";
export const POLICY_LINK_LABEL = "Athleta return policy FAQ (Athleta tab)";
export const POLICY_VERIFIED = "2026-12-07";

// AT-R01 + ATA1: start date + 30 calendar days, inclusive. AT-R03 + ATI5: Encore Premier 45, All-Access 60 (returns).
export const WINDOW_DAYS = 30;
export const TIER_DAYS = { none: 30, premier: 45, all_access: 60 };
// AT-R05 + ATI7: Give-it-a-Workout Guarantee, "within 30 days of the delivery date" (in store: from the purchase date).
export const GUARANTEE_DAYS = 30;
// AT-R02 + ATI2: purchases October 15 – December 24 → returns through January 15 of the following year (or the
// standard date if later). Verified for the 2026 season only (ATQ2).
export const HOLIDAY = { fromMonthDay: "10-15", toMonthDay: "12-24", untilMonthDay: "01-15", verifiedSeasons: [2026] };

export const REQUIREMENTS = {
  "AT-R09:proof": "Proof of purchase: the store receipt, the shipping confirmation email, or the original credit card.",
  "AT-R04:condition": "Unwashed and unworn, in original condition.",
  "AT-R08:brand": "Return or exchange at an Athleta store (not another Gap Inc. brand's store), or by mail for online orders.",
  "AT-R08:instore": "In-store purchases can't be returned by mail.",
  "AT-R11:fee": "Mail and Happy Returns drop-off returns are free for Encore Members; nonmembers pay a $6 fee, taken from the refund.",
  "AT-R10:exchange": "An exchange is a return first, then a new purchase. A discounted item keeps its discount only for the same style in another size or color. An exchange started online: send the original item back within 14 days so you aren't charged for it.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "AT-R06": "Athleta doesn't accept returns or exchanges of Final Sale or Encore Market items.",
  "AT-R06:mask": "Athleta lists masks as final sale: they can't be returned or exchanged.",
  "AT-R04": "Athleta only accepts items that are unwashed and unworn. (For a worn item that didn't perform, answer the Give-it-a-Workout question.)",
  "AT-R04:defective": "Athleta accepts damaged or defective items at any time.",
  "AT-R05:closed": "Worn or washed items aren't accepted, and the 30 days of Athleta's Give-it-a-Workout Guarantee have passed.",
  "AT-R09": "Athleta refunds require proof of purchase (the holiday return period requires it too).",
  ATI2: "This purchase falls in Athleta's October 15 – December 24 holiday period, but the holiday terms were only verified for the 2026 season. The return period may be longer; confirm with Athleta.",
  ATI3: "Athleta's holiday rule says items \"may be returned\" until a later date; it doesn't say whether exchanges get that extra time. Confirm with Athleta.",
  ATI4: "Athleta's holiday rule depends on when an online order was \"purchased\": counting from the order date and from the delivery date gives different deadlines here, so confirm with Athleta.",
  ATI5: "Athleta's longer Encore windows are described for returns only; whether an exchange gets the extra days isn't stated. Confirm with Athleta.",
  ATI7: "Athleta's Give-it-a-Workout Guarantee lets you return an item that doesn't perform within 30 days, but whether it \"doesn't perform\" is Athleta's call, so this can't be confirmed here. No deadline is shown; ask Athleta.",
  ATI8: "This item is final sale, which Athleta says can't be returned or exchanged, but Athleta also accepts damaged or defective items at any time. The two point to different outcomes; confirm with Athleta.",
  ATI10: "Without proof of purchase there's no refund, and Athleta doesn't say whether an exchange is possible. Confirm with an Athleta store.",
};

export const CLOSED_NO_DATE = {
  ATI2: "Every possible return window has passed, including the longest holiday reading. No exact closing date is shown because this year's holiday terms aren't verified.",
  ATI3: "The standard exchange window and the latest possible holiday date have both passed. No exact closing date is shown because it's unclear whether the holiday rule covers exchanges.",
  ATI4: "The return window has passed under every reading of Athleta's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  ATI5: "The standard window and the longest possible Encore window have both passed. No exact closing date is shown because the Encore window or its use for exchanges isn't confirmed.",
};

export const NOT_SUPPORTED = {
  ATI9: "Swimwear and sunglasses have extra conditions and aren't part of this calculator yet. Check Athleta's policy (link below).",
  ATI11: "Version one covers athleta.gap.com U.S. orders and Athleta stores in the U.S. Athleta outlets, third-party sellers, external marketplaces, Shopify orders, gifts, Preloved items and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an Athleta store in the U.S., or athleta.gap.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (Athleta counts online orders from delivery)",
  orderDate: "the order date (Athleta's holiday rule may depend on it)",
  encoreTier: "whether this purchase qualifies for a longer Encore window (Premier or All-Access Cardmember, signed in online or phone number given in store)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn and unwashed, worn or washed, or damaged/defective)",
  guarantee: "whether you're returning the worn item because it didn't perform (Athleta's Give-it-a-Workout Guarantee)",
  proof: "whether you have proof of purchase (receipt, shipping confirmation email, or the original credit card)",
};

export const ATA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (45 for Encore Premier and 60 for All-Access returns). Athleta's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): items bought October 15 – December 24 may be returned through January 15 of the following year, or 30 days from delivery or purchase, whichever is later.";
// D-43 convention: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  tier: "At least until this date. A Premier (45 days) or All-Access (60 days) Encore return window may give you longer.",
  holiday: "At least until this date (the standard window). Athleta's holiday rule could allow longer; that part isn't certain here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const MRC_NOTE =
  "After 30 days, an Encore return gets a Merchandise Return Card (store credit), not a refund to your original payment.";
export const SCOPE_NOTE =
  "Version one covers athleta.gap.com U.S. orders and Athleta stores in the U.S. (ATI11). Online orders are counted from delivery (ATI1). The store makes the final decision.";
