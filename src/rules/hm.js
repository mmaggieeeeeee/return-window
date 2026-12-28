// H&M (U.S.) rules (SPEC D-45). Every value here comes from sources/hm-us-return-policy.md:
// Part A rule IDs (HM-Rxx, H&M's official U.S. pages) or Part B app items (HMA1, HMI1–HMI13). No other store's rule is used (D-22).

export const RETAILER = "H&M (U.S.)";
export const POLICY_URL = "https://www2.hm.com/en_us/customer-service/returns.html";
export const POLICY_LINK_LABEL = "H&M Returns & Refunds";
// HMI9 (HMQ5): damaged, defective or wrong items are routed to H&M Customer Service.
export const CONTACT_URL = "https://www2.hm.com/en_us/customer-service/contact.html";
export const CONTACT_LINK_LABEL = "H&M Customer Service";
export const POLICY_VERIFIED = "2026-12-05";

// HM-R01–R04 + HMA1: start date + 30 calendar days, inclusive.
export const WINDOW_DAYS = 30;
// HM-R10: full-price items purchased November 1 – December 25, 2026 → returns through January 31, 2027.
// The wording is dated: only the 2026 season has a recorded cutoff (HMI6, HMQ4).
export const HOLIDAY = { fromMonthDay: "11-01", toMonthDay: "12-25", seasons: { 2026: "2027-01-31" } };

export const REQUIREMENTS = {
  "HM-R06:proof": "A valid receipt: the store receipt, or for online orders the e-receipt in your shipping confirmation email.",
  "HM-R05:condition": "Unworn, unwashed, not altered or damaged, with all labels and tags attached.",
  "HM-R03:payment": "Bring the original payment method; it must be present for an in-store purchase.",
  "HM-R03:instore": "Return in person at an H&M store in the U.S. (not Puerto Rico). In-store purchases can't be mailed back.",
  "HM-R04:online": "Return free at an H&M store in the U.S. (not Puerto Rico), or by mail through H&M's Returns Portal: postmarked by this date, with $5.99 deducted from the refund.",
  "HM-R14:pickup": "Return in store only: Free In-Store Pickup orders can't be returned by mail.",
  "HM-R04:exchange": "Exchange in an H&M store in the U.S. only, for an item of the same value. Online exchanges aren't offered: return the item and place a new order.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "HM-R05": "H&M only accepts items that are unworn, unwashed and unaltered, with all labels and tags attached.",
  "HM-R06": "H&M doesn't accept returns or exchanges without a valid receipt.",
  "HM-R07": "H&M doesn't accept returns or exchanges of items marked Final Sale.",
  "HM-R08": "H&M lists this kind of item as final sale (hosiery, underwear other than bras, bodysuits, swimwear without its hygienic seal, earrings, face masks, Pre-Loved items, gift cards): it can't be returned or exchanged.",
  HMI3: "H&M's 2026 holiday return period covers full-price items. Items bought with a discount code or in a sitewide promotion follow \"the same return policy as full-priced items\", but whether that includes the holiday period isn't stated (and if you're not sure what you paid, it can't be settled here). Confirm with H&M.",
  HMI4: "H&M's holiday period depends on when an online order was \"purchased\": counting from the order date and from the delivery date gives different deadlines here, so confirm with H&M.",
  HMI5: "H&M's holiday rule says items \"may be returned\" until a later date; it doesn't say whether exchanges get that extra time. Confirm with an H&M store.",
  HMI6: "This purchase falls in H&M's November 1 – December 25 holiday dates, but H&M's holiday terms were only recorded for the 2026 season. Check H&M's holiday return terms for that season.",
  HMI9: "H&M's pages give no time limit for damaged, defective or wrong items, and don't say whether a final-sale item is an exception. Contact H&M Customer Service: damaged online orders go back to H&M's warehouse (not a store), and missing or wrong items are handled by Customer Service.",
};

export const CLOSED_NO_DATE = {
  HMI3: "The standard window and H&M's latest possible holiday return date have both passed. No exact closing date is shown because it isn't settled whether the holiday period covered this price.",
  HMI4: "The return window has passed under every reading of H&M's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  HMI5: "The standard exchange window and H&M's latest possible holiday date have both passed. No exact closing date is shown because it's unclear whether the holiday rule covers exchanges.",
};

export const NOT_SUPPORTED = {
  HMI10: "H&M says designer collaborations and special collections (Elie Saab H&M included) may have a different return policy, so this calculator doesn't compute them. Check H&M's policy (link below).",
  HMI13: "Version one covers hm.com U.S. orders and H&M stores in the U.S. (not Puerto Rico): clothing, shoes and accessories. H&M HOME, Beauty and cosmetics, gift receipts, Puerto Rico store purchases and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an H&M store in the U.S., or hm.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (H&M counts online orders from delivery)",
  pickupDate: "the date you picked up your Free In-Store Pickup order (it counts as the delivery date)",
  orderDate: "the order date (H&M's holiday period may depend on it)",
  fulfillment: "whether your online order was delivered or picked up in a store",
  pricePaid: "what you paid for the item (full price, marked down, or with a discount code or promotion): H&M's holiday period covers full-price items",
  collab: "whether the item is from a designer collaboration or special collection",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unworn with tags, worn or washed, or damaged/defective)",
  proof: "whether you have a valid receipt (store receipt, or the e-receipt in your shipping confirmation email)",
};

export const HMA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive. H&M's wording is \"30 days\" / \"within 30 days\".";
export const HOLIDAY_LABEL =
  "H&M holiday rule (2026 season): full-price items bought November 1 – December 25, 2026 may be returned with a valid receipt through January 31, 2027, for a refund to the original payment method.";
// D-43 convention: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  price: "At least until this date (the standard window). If H&M's holiday period covers what you paid, a return may be possible for longer.",
  holiday_reading: "At least until this date (the standard window). H&M's holiday period could allow longer, depending on how H&M dates this online order.",
  holiday_exchange: "At least until this date (the standard window). H&M's holiday period may also cover exchanges; that isn't stated.",
  other_year: "At least until this date (the standard window). H&M's holiday terms for that season may allow longer; they aren't recorded here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const SCOPE_NOTE =
  "Version one covers hm.com U.S. orders and H&M stores in the U.S., not Puerto Rico (HMI13). Online orders count from delivery, or from pickup for Free In-Store Pickup (HMI1, HMI12). H&M may refuse excessive returns and makes the final decision (HM-R17).";
