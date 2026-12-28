// Under Armour (U.S.) rules (SPEC D-52, D-43). Every value here comes from sources/under-armour-us-return-policy.md:
// Part A rule IDs (UA-Rxx, Under Armour's official Help Center) or Part B app items (UAA1, UAI1–UAI10).
// No other store's rule is used (D-22).

export const RETAILER = "Under Armour (U.S.)";
export const POLICY_URL = "https://help.underarmour.com/s/article/Under-Armour-Return-Policy";
export const HOLIDAY_URL = "https://help.underarmour.com/s/article/extended-holiday-returns-exchanges-policy";
export const POLICY_VERIFIED = "2026-12-05";

// UA-R02 + UAA1: start date + 60 calendar days, inclusive. UA-R04 + UAI2: purchases November 1 – December 31 get 90
// (returns and exchanges). Verified for the 2026 season only (UAQ2).
export const WINDOW_DAYS = 60;
export const HOLIDAY = { fromMonthDay: "11-01", toMonthDay: "12-31", days: 90, verifiedSeasons: [2026] };

export const REQUIREMENTS = {
  "UA-R05:proof": "Proof of purchase (receipt, gift receipt or order confirmation email). In store, bring a valid photo ID and the original form of payment.",
  "UA-R06:condition": "Not worn, used, washed, altered or opened, with all original tags.",
  "UA-R06:footwear": "Footwear: include the original shoe box, in its original condition.",
  "UA-R08:factory": "Factory House purchases can be returned or exchanged only at a Factory House (or by mail), not at a Brand House.",
  "UA-R08:mail": "A store purchase returned by mail is refunded as a UA e-gift card.",
  "UA-R08:online": "Online orders: return by mail (Happy Returns or UPS) or in a store. Under Armour's pages disagree on whether Factory House stores take online orders (one page names Brand House only), so check with the location first. This doesn't change the deadline.",
  "UA-R09:shipping": "Original shipping fees aren't refunded.",
  "UA-R03:exchange": "Exchanges are for another size or color of the same item. If the store doesn't have it, it processes a return instead.",
  "UA-R07:reason": "Under Armour says gear can't be returned for personal reasons unrelated to product performance or satisfaction (guidance only).",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "UA-R06": "Under Armour doesn't accept gear that has been worn, used, washed or altered, or has had its tags removed.",
  "UA-R10": "Under Armour says all SportsMask and SportsMask Gaiter sales are final: they can't be returned or exchanged.",
  UAI2: "This purchase falls in Under Armour's November 1 – December 31 holiday period, but Under Armour's holiday window for that year is unverified (it was only checked for the 2026 season). Day 60 has passed, so confirm with Under Armour whether a return or exchange is still possible.",
  "UAI4:return": "Under Armour requires proof of purchase. A store may still accept the return; if it does, the refund is a UA Gift Card at the item's last known selling price. Confirm with an Under Armour store.",
  UAI4: "Under Armour requires proof of purchase, so whether this exchange is possible isn't settled. Confirm with an Under Armour store.",
  UAI6: "This item is defective but has been worn or used. Under Armour points defects to its return policy, which excludes worn or used gear, so confirm with Under Armour.",
  UAI7: "This item is marked final sale. Under Armour's return and exchange policy has no final-sale rule apart from SportsMask products, so confirm with Under Armour.",
};

// UAI2 (corrected 2026-12-06): an unverified holiday year never closes without a confirmed date, so no entry is needed.
export const CLOSED_NO_DATE = {};

export const NOT_SUPPORTED = {
  UAI10: "Version one covers U.S. purchases from ua.com, UA Brand House and UA Factory House. Gifts, purchases in Canada or elsewhere outside the U.S., gear from other retailers and warranty-only equipment (headphones, hydration products, third-party equipment) aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (ua.com, or a UA Brand House or Factory House store in the U.S.)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date (Under Armour counts online orders from the order date)",
  finalSale: "whether the item is marked final sale",
  condition: "the item's condition (new with tags, worn or used, or damaged/defective)",
  proof: "whether you have proof of purchase (receipt, gift receipt or order confirmation email)",
};

export const UAA1_LABEL =
  "This date uses the app's counting convention: purchase or order date + 60 calendar days, inclusive (90 for purchases November 1 – December 31, 2026). Under Armour's wording is \"within 60 days of purchase\".";
export const HOLIDAY_LABEL =
  "Holiday period (2026 season): purchases made November 1 – December 31 get 90 days instead of 60, for returns and exchanges.";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date (day 60). Under Armour's November – December holiday period could allow longer, but Under Armour's holiday window for that year is unverified.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const SCOPE_NOTE =
  "Version one covers U.S. purchases from ua.com, UA Brand House and UA Factory House (UAI10). Online orders count from the order date (UAI1). The store makes the final decision.";
