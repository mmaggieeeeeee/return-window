// Old Navy (U.S.) rules (SPEC D-42, D-43). Every value here comes from sources/old-navy-us-return-policy.md:
// Part A rule IDs (ON-Rxx, the Old Navy section of Gap Inc.'s Return Policy FAQ) or Part B app items (ONA1, ONI1–ONI10).
// No Gap rule is used (D-22), even where the wording matches.

export const RETAILER = "Old Navy (U.S.)";
export const POLICY_URL = "https://athleta.gap.com/customer-service/return-policy-faq?cid=3047332";
export const POLICY_SECTION = "Old Navy section (choose \"Old Navy\" in the brand selector)";
// The FAQ is shared by Gap Inc. brands and opens on another brand's section, so the link says to pick Old Navy (#44 review).
export const POLICY_LINK_LABEL = "Old Navy return policy — select Old Navy";
export const POLICY_VERIFIED = "2026-12-05";

// ON-R01 + ONA1: start date + 30 calendar days, inclusive. ON-R03 + ONI5: Encore Premier 45, All-Access 60 (returns).
export const WINDOW_DAYS = 30;
export const TIER_DAYS = { none: 30, premier: 45, all_access: 60 };
// ON-R02 + ONI2: purchases October 15 – December 24 → returns through January 15 of the following year (or the
// standard date if later). Verified for the 2026 season only (OQ2).
export const HOLIDAY = { fromMonthDay: "10-15", toMonthDay: "12-24", untilMonthDay: "01-15", verifiedSeasons: [2026] };

export const REQUIREMENTS = {
  "ON-R09:proof": "Proof of purchase: the store receipt, the shipping confirmation email, or the original credit card.",
  "ON-R04:condition": "Unwashed and unworn, in original condition.",
  "ON-R08:brand": "Return or exchange at an Old Navy store (not another Gap Inc. brand's store), or by mail for online orders.",
  "ON-R08:instore": "In-store purchases can't be returned by mail.",
  "ON-R10:exchange": "An exchange is a return first, then a new purchase. A discounted item keeps its discount only for the same style in another size or color.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "ON-R05": "Old Navy doesn't accept returns or exchanges of Final Sale or Encore Market items.",
  "ON-R05:mask": "Old Navy lists masks as final sale: they can't be returned or exchanged.",
  "ON-R04": "Old Navy only accepts items that are unwashed and unworn.",
  "ON-R04:defective": "Old Navy accepts damaged or defective items at any time.",
  "ON-R09": "Old Navy refunds require proof of purchase (the holiday return period requires it too).",
  ONI2: "This purchase falls in Old Navy's October 15 – December 24 holiday period, but the holiday terms were only verified for the 2026 season. The return period may be longer; confirm with Old Navy.",
  ONI3: "Old Navy's holiday rule says items \"may be returned\" until a later date; it doesn't say whether exchanges get that extra time. Confirm with Old Navy.",
  ONI4: "Old Navy's holiday rule depends on when an online order was \"purchased\": counting from the order date and from the delivery date gives different deadlines here, so confirm with Old Navy.",
  ONI5: "Old Navy's longer Encore windows are described for returns only; whether an exchange gets the extra days isn't stated. Confirm with Old Navy.",
  ONI7: "This item is marked Final Sale, which Old Navy says can't be returned or exchanged, but Old Navy also accepts damaged or defective items at any time. The two point to different outcomes; confirm with Old Navy.",
  ONI10: "Without proof of purchase there's no refund, and Old Navy doesn't say whether an exchange is possible. Confirm with an Old Navy store.",
};

export const CLOSED_NO_DATE = {
  ONI2: "Every possible return window has passed, including the longest holiday reading. No exact closing date is shown because this year's holiday terms aren't verified.",
  ONI3: "The standard exchange window and the latest possible holiday date have both passed. No exact closing date is shown because it's unclear whether the holiday rule covers exchanges.",
  ONI4: "The return window has passed under every reading of Old Navy's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  ONI5: "The standard window and the longest possible Encore window have both passed. No exact closing date is shown because the Encore window or its use for exchanges isn't confirmed.",
};

export const NOT_SUPPORTED = {
  ONI8: "Swimwear, sunglasses, Old Navy Beauty Co products and Kids' Guarantee claims aren't part of this calculator yet. Check Old Navy's policy (link below; select Old Navy).",
  ONI9: "Version one covers oldnavy.gap.com U.S. orders and Old Navy stores in the U.S. Old Navy Outlet, third-party sellers, external marketplaces, gifts and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an Old Navy store in the U.S., or oldnavy.gap.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (Old Navy counts online orders from delivery)",
  orderDate: "the order date (Old Navy's holiday rule may depend on it)",
  encoreTier: "whether this purchase qualifies for a longer Encore window (Premier or All-Access Cardmember, signed in online or phone number given in store)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn and unwashed, worn or washed, or damaged/defective)",
  proof: "whether you have proof of purchase (receipt, shipping confirmation email, or the original credit card)",
};

export const ONA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (45 for Encore Premier and 60 for All-Access returns). Old Navy's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): items bought October 15 – December 24 may be returned through January 15 of the following year, or 30 days from delivery or purchase, whichever is later.";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  tier: "At least until this date. A Premier (45 days) or All-Access (60 days) Encore return window may give you longer.",
  holiday: "At least until this date (the standard window). Old Navy's holiday rule could allow longer; that part isn't certain here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const MRC_NOTE =
  "After 30 days, an Encore return is refunded as a Merchandise Return Card (store credit), not to your original payment.";
export const SCOPE_NOTE =
  "Version one covers oldnavy.gap.com U.S. orders and Old Navy stores in the U.S. (ONI9). Online orders are counted from delivery (ONI1). Ordinary kids' clothing uses the standard policy. The store makes the final decision.";
