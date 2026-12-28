// J.Crew (U.S.) rules (SPEC D-47, D-43). Every value here comes from sources/jcrew-us-return-policy.md:
// Part A rule IDs (JC-Rxx, J.Crew's Returns & Exchanges and Customer Service pages) or Part B app items (JCA1, JCI1–JCI10).
// No other store's rule is used (D-22); J.Crew Factory and Madewell have their own policies.

export const RETAILER = "J.Crew (U.S.)";
export const POLICY_URL = "https://www.jcrew.com/help/returns-exchanges";
export const FAQ_URL = "https://www.jcrew.com/help/customer-service";
export const POLICY_VERIFIED = "2026-12-05";

// JC-R01 + JCA1: start date + 30 calendar days, inclusive. JCI1: online orders start on the order date.
export const WINDOW_DAYS = 30;
// JC-R03 + JCI3: purchases 2026-11-04 … 2026-12-08 (inclusive) → returns and exchanges through 2027-01-08 (inclusive).
// November–December purchases of any other year have unverified holiday terms (lower bound, then Needs confirmation).
export const HOLIDAY_2026 = { from: "2026-11-04", to: "2026-12-08", until: "2027-01-08" };
export const UNVERIFIED_HOLIDAY_MONTHS = ["11", "12"];

export const REQUIREMENTS = {
  "JC-R01:proof": "Proof of purchase (the receipt or the order confirmation).",
  "JC-R01:condition": "Unworn, unwashed and undamaged (or defective).",
  "JC-R07:store": "Store purchases go back to a J.Crew store (not by mail, and not to J.Crew Factory).",
  "JC-R09:cash": "If you paid in cash: a government-issued ID and the original receipt.", // JCI8: the form does not ask how you paid, so this is shown for every store purchase
  "JC-R07:online": "Return by mail or at any J.Crew store in the U.S. (not J.Crew Factory). The prepaid label deducts $7.50 from the refund.",
  "JC-R04:online": "Online exchange: the same style number and color in a different size. For anything else, return it and place a new order.",
  "JC-R04:store": "Exchange in a J.Crew store.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "JC-R06": "J.Crew doesn't accept returns or exchanges of final sale items.",
  "JC-R06:category": "J.Crew doesn't accept returns or exchanges of monogrammed, personalized, altered, vintage or lingerie items.",
  "JC-R06:swim": "J.Crew doesn't accept returns or exchanges of swimsuits without the hygienic liner in place.",
  "JC-R01:condition": "J.Crew only accepts items that are unworn, unwashed and undamaged (or defective).",
  "JC-R01:proof": "J.Crew requires proof of purchase for a return or an exchange.",
  "JC-R04:points": "J.Crew's exchange policy excludes items paid for with loyalty points. You can still return it and place a new order.",
  JCI3: "This purchase is from November or December of a year whose J.Crew holiday terms haven't been verified (only the 2026 season has). J.Crew may allow longer; confirm with J.Crew.",
  JCI4: "This item is defective, which J.Crew accepts, but it is also final sale or an excluded item (monogrammed, personalized, altered, vintage, lingerie, or a swimsuit without its liner), which J.Crew says can't be returned or exchanged. Confirm with J.Crew.",
  JCI5: "J.Crew's two official pages differ: the Customer Service FAQ limits exchanges to full-price online purchases, while the return policy page doesn't. Confirm with J.Crew before relying on an exchange. A return is still possible.",
};

export const CLOSED_NO_DATE = {};

export const NOT_SUPPORTED = {
  JCI9: "Version one covers jcrew.com U.S. orders and J.Crew retail stores in the U.S. J.Crew Factory, Marketplace items, phone orders, orders placed in a store for delivery, gifts, fine jewelry and purchases outside the U.S. aren't computed. Check J.Crew's policy (link below).",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a J.Crew store in the U.S., or jcrew.com)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date (J.Crew counts online orders from the purchase, not delivery)",
  finalSale: "whether the item is marked final sale",
  excluded: "whether the item is monogrammed, personalized, altered, vintage or lingerie",
  liner: "whether the swimsuit's hygienic liner is still in place",
  condition: "the item's condition (unworn and unwashed, worn/washed/damaged, or defective)",
  proof: "whether you have proof of purchase (the receipt or the order confirmation)",
  fullPrice: "whether you paid full price (J.Crew's FAQ limits online exchanges to full-price purchases)",
  loyaltyPoints: "whether you paid in part with J.Crew loyalty points (they rule out an exchange)",
};

export const JCA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive. J.Crew's wording is \"within 30 days of original purchase\".";
export const HOLIDAY_LABEL =
  "J.Crew holiday rule (2026): orders purchased November 4 – December 8, 2026 can be returned or exchanged until January 8, 2027.";
// JCI2 (JCQ2): the shown date is the deadline to request the return; the refund to the original payment depends on
// J.Crew receiving and processing it within 30 days. No promise of that refund from the request date alone.
export const REFUND_TIMING_NOTE =
  "This is the last day to request the return. J.Crew says a return must be received and processed within 30 days to be refunded to the original form of payment, so return it in a store or mail it early (processing can take 2–3 weeks).";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date (the standard 30 days). J.Crew's holiday terms for this season aren't verified and could allow longer.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const SCOPE_NOTE =
  "Version one covers jcrew.com U.S. orders and J.Crew retail stores in the U.S. (JCI9). Online orders are counted from the order date (JCI1). J.Crew may review or refuse any return (JC-R11); the store makes the final decision.";
