// Abercrombie & Fitch (U.S.) rules (SPEC D-35). Every value here comes from sources/abercrombie-us-return-policy.md:
// Part A rule IDs (AF-Rxx, A&F's wording) or Part B app items (AFA1, AFI1–AFI10).

export const RETAILER = "Abercrombie & Fitch (U.S.)";
export const ONLINE_POLICY_URL = "https://www.abercrombie.com/shop/us/help/online-return-exchange-policy";
export const INSTORE_POLICY_URL = "https://www.abercrombie.com/shop/us/help/instore-return-exchange-policy";
export const POLICY_VERIFIED = "2026-12-01";

// AF-R01–AF-R04 + AFA1: start date + 30 calendar days, inclusive. AF-R05: VIP members get 60.
export const WINDOW_DAYS = 30;
export const VIP_DAYS = 60;
// AF-R06 + AFI2: purchases November 1 – December 31 of any year, refund through January 31 of the following year.
export const HOLIDAY = { fromMonthDay: "11-01", toMonthDay: "12-31", untilMonthDay: "01-31" };

export const REQUIREMENTS = {
  "AF-R09:proof": "Your receipt, invoice or order confirmation.",
  "AFI8:condition": "The item in its original condition.",
  "AF-R09:tags": "If the item came with a tag that must stay attached, keep it on.",
  "AF-R11": "Returning or exchanging an online order in a U.S. store? It must have been placed in USD.",
  "AF-R03:store": "Bring it to an Abercrombie & Fitch or abercrombie kids store in the U.S. (in-store purchases can't be mailed back).",
  "AF-R10": "Online exchanges are for a new size, color or length of the same item. If that's out of stock, you can return it for a refund.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "AF-R07": "A&F doesn't accept returns or exchanges of products marked final sale, custom or personalized products.",
  AFI4: "A&F's holiday rule depends on when the order was \"purchased\": counting from the order date and from the delivery date gives different refund deadlines here, so confirm with A&F.",
  AFI7: "Final-sale items can't be returned or exchanged, but A&F excludes faulty or damaged merchandise from that rule without giving a window. Confirm with A&F.",
  AFI8: "A&F only accepts items in their original condition.",
  "AFI8:defective": "A&F's pages don't give a window for damaged or defective items, so confirm with A&F.",
};

export const CLOSED_NO_DATE = {
  AFI4: "The refund window has passed under every reading of A&F's holiday rule (order date or delivery date). No exact closing date is shown because the readings differ.",
  AFI5: "Both possible windows have passed: 30 days, and the 60 days VIP members get. No exact closing date is shown because VIP status isn't confirmed.",
};

export const NOT_SUPPORTED = {
  AFI10: "Version one covers abercrombie.com U.S. orders and A&F / abercrombie kids retail stores in the U.S. Outlet purchases, gift receipts, previously exchanged items and purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an A&F store in the U.S., or abercrombie.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date of your last shipment (A&F counts online orders from delivery)",
  estimatedDeliveryDate: "the estimated delivery date on your order confirmation (A&F counts from the later of the estimated and actual delivery dates)",
  vip: "whether you were a VIP myAbercrombie member on the order date (VIP members get 60 days)",
  finalSale: "whether the item is marked final sale, or is a custom or personalized product",
  condition: "the item's condition (original condition, worn or used, or damaged/defective)",
};

export const AFA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (60 for VIP members). A&F's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule: A&F accepts merchandise bought November 1 – December 31 for a full refund through January 31 of the following year.";
export const AT_LEAST_NOTE =
  "At least until this date. A&F counts from the later of the estimated and actual delivery dates; add the estimated delivery date from your order confirmation to see whether you have longer.";
export const VIP_MAY_EXTEND_NOTE =
  "This is the 30-day deadline. If you were a VIP myAbercrombie member on the order date, you have 60 days.";
export const CREDIT_ONLY_NOTE =
  "After 30 days, a VIP return gets merchandise credit (a gift card), not a refund to your original payment.";
export const SCOPE_NOTE =
  "Version one covers abercrombie.com U.S. orders and A&F / abercrombie kids retail stores in the U.S. (AFI10). Online orders are counted from delivery (AFI1).";
