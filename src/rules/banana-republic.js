// Banana Republic (U.S.) rules (SPEC D-61, D-43). Every value here comes from sources/banana-republic-us-return-policy.md:
// Part A rule IDs (BR-Rxx, Banana Republic's own U.S. pages on bananarepublic.gap.com) or Part B app items
// (BRA1, BRI1–BRI12, and the author decisions in B2b). No Gap or Old Navy rule is used (D-22), even where the wording matches.

export const RETAILER = "Banana Republic (U.S.)";
export const POLICY_URL = "https://bananarepublic.gap.com/customerService/info.do?cid=80735&cs=return_policy_faq";
export const QUICK_FACTS_URL = "https://bananarepublic.gap.com/customerService/info.do?cid=80735";
export const POLICY_LINK_LABEL = "Banana Republic Return Policy FAQ";
export const POLICY_VERIFIED = "2026-12-07";

// BR-R01 + BRA1: start date + 30 calendar days, inclusive. BR-R03 + BRI5: Encore Premier 45, All-Access 60 (returns).
export const WINDOW_DAYS = 30;
export const TIER_DAYS = { none: 30, premier: 45, all_access: 60 };
// BR-R02 + BRI2 (author decision, B2b): purchases October 15 – December 24 → returns through January 15 (inclusive) of
// the following year, or the standard date if later. Applied to the 2026 season only.
export const HOLIDAY = { fromMonthDay: "10-15", toMonthDay: "12-24", untilMonthDay: "01-15", verifiedSeasons: [2026] };

// BRI12: "What you'll need". Texts only; none of them changes a status.
export const REQUIREMENTS = {
  "BR-R08:proof:in_store": "Proof of purchase: the store receipt, the original credit card, or your Rewards phone number.",
  "BR-R08:proof:online": "Proof of purchase: the shipping confirmation email or the original credit card.",
  "BR-R04:condition": "Unwashed and unworn, in original condition.",
  "BR-R07:brand": "Return or exchange at a Banana Republic store (not Banana Republic Factory or another Gap Inc. brand).",
  "BR-R07:instore": "In-store purchases can't be returned by mail.",
  "BR-R11:mail": "Online orders can also go back by mail: free for Encore Members, a $6 fee for non-members.",
  "BR-R10:refund": "Refunds go to the original payment (a gift card purchase to a new gift card; points back as points).",
  "BR-R03:mrc": "Returned more than 30 days after purchase (or delivery): you get a Merchandise Return Card, not a refund to your payment.",
  "BR-R09:exchange": "An exchange is a return first, then a new purchase. A discounted item keeps its discount only for the same style in another size or color.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "BR-R05": "Banana Republic doesn't accept returns or exchanges of Final Sale items.",
  "BR-R05:encore": "Banana Republic says Encore Market items are final sale: they can't be returned, exchanged or refunded.",
  "BR-R05:mask": "Banana Republic lists masks as final sale: they can't be returned or exchanged.",
  "BR-R04": "Banana Republic only accepts items that are unwashed and unworn.",
  "BR-R04:defective": "Banana Republic accepts damaged or defective items at any time.",
  "BR-R08": "Banana Republic refunds require proof of purchase (the holiday return period requires it too).",
  BRI2: "This purchase falls in Banana Republic's October 15 – December 24 holiday period, but the holiday terms were only verified for the 2026 season. The return period may be longer; confirm with Banana Republic.",
  BRI3: "Banana Republic's holiday rule says items \"may be returned\" until a later date; it doesn't say whether exchanges get that extra time. Confirm with Banana Republic.",
  BRI4: "Banana Republic's holiday rule depends on when an online order was \"purchased\": counting from the order date and from the delivery date gives different deadlines here, so confirm with Banana Republic.",
  BRI5: "Banana Republic's longer Encore windows are described for returns (for merchandise credit) only; whether an exchange gets the extra days isn't stated. Confirm with Banana Republic.",
  BRI8: "This item is final sale, which Banana Republic says can't be returned or exchanged, but Banana Republic also accepts damaged or defective items at any time. The two point to different outcomes; confirm with Banana Republic.",
  BRI10: "Without proof of purchase there's no refund, and Banana Republic doesn't say whether an exchange is possible. Confirm with a Banana Republic store.",
};

export const CLOSED_NO_DATE = {
  BRI2: "Every possible return window has passed, including the longest holiday reading. No exact closing date is shown because this year's holiday terms aren't verified.",
  BRI3: "The standard exchange window and the latest possible holiday date have both passed. No exact closing date is shown because it's unclear whether the holiday rule covers exchanges.",
  BRI4: "The return window has passed under every reading of Banana Republic's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  BRI5: "The standard window and the longest possible Encore window have both passed. No exact closing date is shown because the Encore window or its use for exchanges isn't confirmed.",
};

export const NOT_SUPPORTED = {
  BRI9: "Swimwear and sunglasses have their own Banana Republic return conditions and aren't part of this calculator yet. Check Banana Republic's Return Policy FAQ (link below).",
  BRI11: "This calculator covers bananarepublic.gap.com U.S. orders and Banana Republic stores in the U.S. Banana Republic Factory, third-party sellers, external marketplaces, Shopify orders, gifts and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Banana Republic store in the U.S., or bananarepublic.gap.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the actual delivery date (Banana Republic counts online orders from delivery; if it hasn't arrived yet, check back after it does)",
  orderDate: "the order date (Banana Republic's holiday rule may depend on it)",
  "orderDate+deliveryDate": "the order and delivery dates: the delivery date is before the order date, so please check both",
  encoreTier: "whether this purchase qualifies for a longer Encore window (Premier or All-Access Cardmember, signed in online or phone number given in store)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn and unwashed, worn or washed, or damaged/defective)",
  proof: "whether you have proof of purchase (receipt, shipping confirmation email, original credit card, or your Rewards phone number in store)",
};

export const BRA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (45 for Encore Premier and 60 for All-Access returns). Banana Republic's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): items bought October 15 – December 24 may be returned through January 15 of the following year, or 30 days from delivery or purchase, whichever is later. Through January 15 this is an ordinary refund, even after day 30.";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  tier: "At least until this date. A Premier (45 days) or All-Access (60 days) Encore window may give you longer.",
  holiday: "At least until this date (the standard window). Banana Republic's holiday rule could allow longer; that part isn't certain here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const MRC_NOTE =
  "This return is more than 30 days after purchase (or delivery), so Banana Republic issues a Merchandise Return Card (store credit), not a refund to your original payment.";
export const SCOPE_NOTE =
  "This calculator covers bananarepublic.gap.com U.S. orders and Banana Republic stores in the U.S. (BRI11). Online orders are counted from delivery (BRI1). Banana Republic Factory has its own policy. The store makes the final decision.";
