// Gap Factory (U.S.) rules (SPEC D-63). Every value here comes from sources/gap-factory-us-return-policy.md:
// Part A rule IDs (GF-Rxx, the Gap Factory section of gapfactory.com's Return Policy FAQ and its how-to pages) or
// Part B app items (GFA1, GFI1–GFI11). No Gap or Old Navy rule is used (D-22), even where the wording matches.

export const RETAILER = "Gap Factory (U.S.)";
export const POLICY_URL = "https://www.gapfactory.com/customerService/info.do?cid=1192798";
export const ONLINE_HOWTO_URL = "https://www.gapfactory.com/customerService/info.do?cid=3040268";
export const INSTORE_HOWTO_URL = "https://www.gapfactory.com/customerService/info.do?cid=3040267";
// The FAQ has a brand selector (Gap Factory / Banana Republic Factory); the Gap Factory section is the one used.
export const POLICY_LINK_LABEL = "Gap Factory Return Policy FAQ (Gap Factory tab)";
export const POLICY_VERIFIED = "2026-12-07";

// GF-R01 + GFA1: start date + 30 calendar days, inclusive. GF-R03 + GFI5: Encore Premier 45, All-Access 60 (returns).
export const WINDOW_DAYS = 30;
export const TIER_DAYS = { none: 30, premier: 45, all_access: 60 };
// GF-R02 + GFI2: purchases October 15 – December 24 → returns through January 15 of the following year (or the
// standard date if later). Verified for the 2026 season only; other years have no known closing date (revised GFQ2).
export const HOLIDAY = { fromMonthDay: "10-15", toMonthDay: "12-24", untilMonthDay: "01-15", verifiedSeasons: [2026] };
// GF-R06 + GFI8: items returned by mail only. GF-R07: in-store purchases can't be returned by mail.
export const MAIL_ONLY_TYPES = ["swimwear", "maternity", "mail_only"];

export const REQUIREMENTS = {
  "GF-R08:proof:in_store": "Proof of purchase: the store receipt or the original credit card used.",
  "GF-R08:proof:online": "Proof of purchase: the shipping confirmation email or the original credit card used.",
  "GF-R08:phone": "Bring the Rewards phone number used for the purchase (Gap Factory's in-store return page lists it as proof).",
  "GF-R04:condition": "Unwashed and unworn, in original condition.",
  "GF-R07:brand": "Return or exchange at a Gap Factory store (not Gap, Old Navy, Banana Republic, Banana Republic Factory or Athleta), or by mail for online orders.",
  "GF-R07:instore": "In-store purchases can't be returned by mail.",
  "GF-R06:mail": "This item can be returned only by mail, not in a store.",
  "GF-R09:exchange": "An exchange is a return first, then a new purchase. A discounted item keeps its discount only for the same style in another size or color.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "GF-R05": "Gap Factory doesn't accept returns or exchanges of Final Sale or Encore Market items.",
  "GF-R05:mask": "Gap Factory lists masks as final sale: they can't be returned or exchanged.",
  "GF-R04": "Gap Factory only accepts items that are unwashed and unworn.",
  "GF-R04:defective": "Gap Factory accepts damaged or defective items at any time.",
  "GF-R08": "Gap Factory refunds require proof of purchase (the holiday return period requires it too).",
  GFI2: "This purchase falls in Gap Factory's October 15 – December 24 holiday period, but the holiday terms were only verified for the 2026 season. That year's terms decide how long returns stay open; confirm with Gap Factory.",
  GFI3: "Gap Factory's holiday rule says items \"may be returned\" until a later date; it doesn't say whether exchanges get that extra time. Confirm with Gap Factory.",
  "GFI3:year": "This purchase falls in Gap Factory's October 15 – December 24 holiday period, but the holiday terms were only verified for the 2026 season, and the rule names returns only. Confirm with Gap Factory whether an exchange is still possible.",
  GFI4: "Gap Factory's holiday rule depends on when an online order was \"purchased\": counting from the order date and from the delivery date gives different deadlines here, so confirm with Gap Factory.",
  GFI5: "Gap Factory's longer Encore windows are described for returns only; whether an exchange gets the extra days isn't stated. Confirm with Gap Factory.",
  GFI7: "This item is final sale, which Gap Factory says can't be returned or exchanged, but Gap Factory also accepts damaged or defective items at any time. The two point to different outcomes; confirm with Gap Factory.",
  GFI8: "Gap Factory says this item can be returned only by mail, but also that in-store purchases can't be returned by mail. Confirm with a Gap Factory store how it can be returned or exchanged.",
  GFI9: "Without proof of purchase there's no refund, and Gap Factory doesn't say whether an exchange is possible. Confirm with a Gap Factory store.",
};

export const CLOSED_NO_DATE = {
  GFI3: "The standard exchange window and the latest possible holiday date have both passed. No exact closing date is shown because it's unclear whether the holiday rule covers exchanges.",
  GFI4: "The return window has passed under every reading of Gap Factory's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  GFI5: "The standard window and the longest possible Encore window have both passed. No exact closing date is shown because the Encore window or its use for exchanges isn't confirmed.",
};

export const NOT_SUPPORTED = {
  GFI8: "Swimwear and sunglasses (unless damaged or defective) aren't part of this calculator yet: they have tag, liner or receipt conditions. Check Gap Factory's policy (link below).",
  GFI10: "Version one covers gapfactory.com U.S. orders and Gap Factory stores in the U.S. Banana Republic Factory, other Gap Inc. brands, third-party sellers, external marketplaces, Shopify orders, gifts and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Gap Factory store in the U.S., or gapfactory.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (Gap Factory counts online orders from delivery)",
  orderDate: "the order date (Gap Factory's holiday rule may depend on it)",
  encoreTier: "whether this purchase qualifies for a longer Encore window (Premier or All-Access Cardmember, signed in online or phone number given in store)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn and unwashed, worn or washed, or damaged/defective)",
  proof: "whether you have proof of purchase (online: the shipping confirmation email or the original credit card; the Rewards phone number counts only for in-store purchases)",
};

export const GFA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (45 for Encore Premier and 60 for All-Access returns). Gap Factory's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): items bought October 15 – December 24 may be returned through January 15 of the following year, or 30 days from delivery or purchase, whichever is later.";
// D-43 convention: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  tier: "At least until this date. A Premier (45 days) or All-Access (60 days) Encore return window may give you longer.",
  tier_exchange: "At least until this date (the standard 30-day window). Gap Factory's longer Encore windows are described for returns only, so an exchange after this date needs confirmation.",
  holiday: "At least until this date (the standard window). Gap Factory's holiday rule could allow longer; that part isn't certain here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const MRC_NOTE =
  "This return relies on your Encore window after day 30, so Gap Factory issues a Merchandise Return Card (store credit), not a refund to your original payment.";
// GFQ5 (author's clarification): before day 30 the two periods are both named.
export const mrcSplitNote = (refundThrough, mrcFrom, until) =>
  `Refund to your original payment if you return it by ${refundThrough}. From ${mrcFrom} through ${until} the return relies on your Encore window and gets a Merchandise Return Card (store credit), not a refund.`;
export const SCOPE_NOTE =
  "Version one covers gapfactory.com U.S. orders and Gap Factory stores in the U.S. (GFI10). Online orders are counted from delivery (GFI1). Gap Factory items go back only to Gap Factory, never to Gap. The store makes the final decision.";
