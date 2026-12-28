// Gap (U.S.) rules. Every value here comes from sources/gap-us-return-policy.md:
// Part A rule IDs (GAP-Rxx) or Part B project items (A1, I1–I4, C1–C4). Nothing else.

export const RETAILER = "Gap (U.S.)";
export const POLICY_URL = "https://www.gap.com/customer-service/return-policy-faq?cid=1192370";
export const HOWTO_URL = "https://www.gap.com/customer-service/how-to-return-exchange-items?cid=81264";
export const POLICY_VERIFIED = "2026-11-29";

// GAP-R01 + A1: standard window length in calendar days.
export const WINDOW_DAYS = 30;

// GAP-R03 + I1: holiday purchase range and fixed return date, verified for the 2026 season only.
export const HOLIDAY = { from: "2026-10-15", to: "2026-12-24", returnThrough: "2027-01-15" };
// Month-day range used to detect a holiday-season purchase in a year I1 does not cover.
export const HOLIDAY_MONTH_DAY = { from: "10-15", to: "12-24" };

// §2.4 scope: what version one computes.
export const SUPPORTED_BRAND = "gap";
export const SUPPORTED_CATEGORY = "general";

// Requirements, each traceable to a Part A rule (GAP-R04, R07, R08, R09, R10).
export const REQUIREMENTS = {
  "GAP-R04": "Item must be unwashed and unworn, in its original condition.",
  "GAP-R07:store": "Bring proof of purchase: the store receipt or the original credit card used.",
  "GAP-R07:online": "Have proof of purchase: the shipping confirmation email (or the original credit card used).",
  // D-12: exchange = return (refund) + new purchase, so the refund step needs proof (R07 + R08).
  "GAP-R07:exchange:store": "For the refund step of the exchange (Gap handles an exchange as a return plus a new purchase), bring proof of purchase: the store receipt or the original credit card used.",
  "GAP-R07:exchange:online": "For the refund step of the exchange (Gap handles an exchange as a return plus a new purchase), have proof of purchase: the shipping confirmation email (or the original credit card used).",
  "GAP-R10": "Return or exchange at a Gap-brand store (not Gap Factory, Old Navy, Banana Republic, or Athleta).",
  // GAP-R09 covers in-store returns of online items only. Mail returns are not in Part A (audit #2).
  "GAP-R09": "You can return it at a Gap store, unless it was marked return-by-mail only.",
  "GAP-R08": "An exchange is processed as a return plus a new purchase. A promo discount carries over only to the same style in another size or color.",
};

// Plain-language reasons. Needs-confirmation texts deliberately contain no dates (D-8).
export const REASONS = {
  "GAP-R05": "Marked Final Sale. Gap does not accept returns or exchanges of final-sale items, by mail or in stores.",
  "GAP-R04": "Gap only accepts items in original condition, unwashed and unworn.",
  "GAP-R06": "Gap accepts damaged or defective items at any time.",
  "I2": "Gap's holiday extension mentions returns only. It doesn't say whether exchanges get the same extra time, so confirm with Gap (store associate or customer service) before counting on an exchange.",
  "I3": "This order was placed before Gap's holiday period but delivered during it. The policy doesn't say whether the order or the delivery decides the holiday extension, so confirm with Gap.",
  "C2": "This item is marked Final Sale (no returns or exchanges) and you reported it damaged or defective (accepted at any time). The policy doesn't say which rule wins, so confirm with Gap.",
  "I5": "This purchase falls in a holiday season whose extension terms were not verified (only the 2026 season was checked). A holiday extension could change the answer, so confirm the holiday terms with Gap.",
};

// D-13 / D-15: Not eligible with no closing date. Texts deliberately contain no dates.
export const CLOSED_NO_DATE = {
  I2: "Both possible exchange windows have passed: Gap's 30-day window and the latest date the holiday extension could allow. No exact closing date is shown because Gap's policy doesn't say whether the holiday extension covers exchanges.",
  I3: "Both possible windows have passed: Gap's 30-day window and the latest date the holiday extension could allow. No exact closing date is shown because the policy doesn't say whether the order date or the delivery date decides the holiday extension.",
  I5: "Both possible windows have passed: Gap's 30-day window and the latest date a holiday extension could allow. No exact closing date is shown because this season's holiday terms were not verified.",
};

// D-14: online date conflicts.
export const DATE_CONFLICTS = {
  delivery_before_order: "The delivery date you entered is before the order date. Please check both dates (the order confirmation and the delivery email or tracking page).",
  delivery_after_as_of: "The delivery date you entered is later than the date you're checking on. Has the item arrived yet? If it has, enter the actual delivery date. If not, check again once it arrives.",
};

export const NOT_SUPPORTED = {
  // Wording limited to GAP-R10 / GAP-R03 / GAP-R09 (audit #2).
  brand: "Version one covers only Gap-brand purchases. Gap's policy allows returns only at the brand where the item was bought.",
  channel: "Version one doesn't cover third-party-seller or marketplace orders. Gap's policy treats them differently: they are excluded from the holiday extension and from in-store returns.",
  category: "This category (swimwear, Gap Beauty, masks, maternity, sunglasses, or Encore Market) has special rules that version one does not compute.",
};

export const FIELD_LABELS = {
  brand: "the brand of the store or site",
  channel: "whether you bought it in a store or online",
  purchaseDate: "the purchase date (check your card statement if the receipt is unreadable)",
  orderDate: "the order date",
  deliveryDate: "the delivery date (check the carrier's tracking page or the delivery email)",
  finalSale: "whether the item or receipt says \"Final Sale\"",
  condition: "the item's condition (unworn and unwashed, worn or washed, or damaged/defective)",
};

export const A1_LABEL =
  "This date uses the project's counting assumption: start date + 30 calendar days. Gap's wording is \"within 30 days\".";
export const I1_LABEL =
  "Holiday extension: Gap says items purchased Oct 15–Dec 24 may be returned through January 15 of the following year, or within the normal 30 days if that is later.";
export const STORE_DECIDES =
  "Gap's FAQ notes that additional terms apply. The store makes the final decision.";
export const NON_MEMBER =
  "Assumes a regular (non-member) purchase. Encore member extensions and store-credit returns are not covered.";
