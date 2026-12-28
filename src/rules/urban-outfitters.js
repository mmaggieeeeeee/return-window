// Urban Outfitters (U.S.) rules (SPEC D-55, D-43 convention). Every value here comes from
// sources/urban-outfitters-us-return-policy.md: Part A rule IDs (UO-Rxx, urbanoutfitters.com help pages) or Part B app
// items (UOA1, UOI1–UOI10). No other store's rule is used (D-22), including Anthropologie's and Free People's.

export const RETAILER = "Urban Outfitters (U.S.)";
export const POLICY_URL = "https://www.urbanoutfitters.com/help/return-policy";
export const HOLIDAY_URL = "https://www.urbanoutfitters.com/help/holiday-shipping-returns";
export const POLICY_VERIFIED = "2026-12-07";

// UO-R01 + UOA1: refund to the original payment through start + 30 calendar days, inclusive.
export const WINDOW_DAYS = 30;
// UO-R02 + UOI3: "after one year" — start + 365 days and the calendar anniversary, both read.
export const YEAR_DAYS = 365;
// UO-R08 + UOA1: product issues reported within 30 days of the shipping date, inclusive.
export const REPORT_DAYS = 30;
// UO-R09 + UOI5: purchases 2026-10-01 – 2026-12-24 → refund through 2027-01-31 (2026 season only).
export const HOLIDAY = { from: "2026-10-01", to: "2026-12-24", until: "2027-01-31", fromMonthDay: "10-01", toMonthDay: "12-24" };

export const REQUIREMENTS = {
  "UO-R06:condition": "Unused (UO accepts unused or defective merchandise).",
  "UO-R04:store": "Return or exchange in person at a UO store in the U.S. or Canada (free), with the packing list, receipt or order confirmation email.",
  "UO-R11:mail": "Or by mail: a $5 restocking fee comes off most mailed returns, shipping fees aren't refunded, and prepaid labels are only for orders shipped to the continental U.S.",
  "UO-R10:sendback": "If you start an exchange by mail, send the item back within 30 days of starting it, or UO may charge you. This is a send-back step, not the deadline to request the exchange.",
  "UO-R05:receipt": "The store receipt. Take the item to any UO store.",
  "UO-R08:report": "Start from your order details page (or contact UO) to report the problem.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "UO-R07": "Urban Outfitters doesn't accept returns or exchanges of final sale items.",
  "UO-R06": "Urban Outfitters accepts only unused (or defective) merchandise.",
  "UO-R04:receipt": "Urban Outfitters says returns without a receipt will not be accepted.",
  UOI1: "Urban Outfitters publishes no return or exchange window for in-store purchases (only for its 2026 holiday period). Ask the store before you rely on a date.",
  "UOI1:after": "This was a 2026 holiday purchase, and the holiday return date has passed. UO says a merchandise credit for the amount paid is issued after that date when the item comes back with the original sales receipt, but it gives no closing date for that credit. Confirm with a UO store.",
  UOI3: "Urban Outfitters stops returns and exchanges \"after one year\". Counting 365 days and counting to the same date next year differ by one day here (February 29 falls in between), and today is that day. Confirm with Urban Outfitters.",
  "UOI7:remedy": "Urban Outfitters asks for damaged or defective items to be reported within 30 days of the shipping date, but it doesn't say whether a defect report ends in a refund, a credit or an exchange. Report it in time and confirm the remedy with UO.",
  "UOI7:late": "Urban Outfitters asks for product issues to be reported within 30 days of the shipping date, and that has passed. UO doesn't say whether a defect found later is still accepted within the year. Confirm with Urban Outfitters.",
  "UOI7:final": "This item is marked final sale, which UO says can't be returned or exchanged, and UO's final-sale rule has no exception for defects. Confirm with Urban Outfitters.",
  "UOI7:instore": "Urban Outfitters publishes no rule for damaged or defective items bought in a store. Confirm with the store.",
  UOI8: "Without the receipt, a return isn't accepted, and UO doesn't say whether an exchange is possible. Confirm with a UO store.",
  "UO-R08:report": "Urban Outfitters asks for damaged, defective or incorrect items to be reported within 30 days of the shipping date.",
};

export const CLOSED_NO_DATE = {
  UOI3: "Both readings of UO's one-year limit (365 days, and the same date next year) have passed. No exact closing date is shown because the two differ by a day.",
};

export const NOT_SUPPORTED = {
  UOI9: "Version one covers urbanoutfitters.com, UO app and phone orders shipped in the U.S. and sold by Urban Outfitters, and UO stores in the U.S. UO MRKT seller items (returned to the seller), DoorDash orders, furniture, gifts, international orders and purchases in Canadian or European stores aren't computed. Check UO's policy (link below).",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a UO store in the U.S., or urbanoutfitters.com / the UO app / by phone)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (UO counts online orders from delivery)",
  checkDates: "a check of both dates: the delivery date is before the order date",
  arrival: "whether the order has arrived, and the actual delivery date (the date entered is after the check date)",
  shippedDate: "the shipping date (UO counts the time to report a damaged or defective item from it)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (unused, used, or damaged/defective)",
  receipt: "whether you have the store receipt (UO doesn't accept returns without one)",
};

export const UOA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive, for the refund and for reporting a defect; the one-year date is start + 365 days, matching the same date next year (UOI3). UO's wording is \"within 30 days\" and \"after one year\".";
export const HOLIDAY_LABEL =
  "Holiday rule (2026 season): purchases made October 1 – December 24, 2026 may be returned for a refund to the original payment through January 31, 2027.";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date, the guaranteed refund period. UO's 2026 holiday rule could extend the refund to January 31, 2027: it depends on whether UO counts the order date or the delivery date as the purchase date.",
  orderDate: "At least until this date, the guaranteed refund period. If you ordered between October 1 and December 24, 2026, UO's holiday rule extends the refund to January 31, 2027: add the order date to check.",
  season: "At least until this date, the guaranteed refund period. UO has published holiday dates only for 2026; a holiday rule for this season could give longer. Check UO's holiday page.",
  year: "At least until this date. UO's one-year limit could last one more day (365 days and the same date next year differ here).",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const REFUND_UNSURE_NOTE = {
  holiday: "Refund to your original payment: needs confirmation. UO's 2026 holiday rule may still allow it (it depends on whether UO counts the order date or the delivery date). Otherwise the return gets merchandise credit.",
  orderDate: "Refund to your original payment: needs confirmation. If you ordered between October 1 and December 24, 2026, UO's holiday rule allows it through January 31, 2027 (add the order date to check). Otherwise the return gets merchandise credit.",
  season: "Refund to your original payment: needs confirmation. UO has published holiday dates only for 2026; a holiday rule for this season could still allow a refund. Otherwise the return gets merchandise credit.",
};
export const CREDIT_NOTE =
  "After the refund date, UO gives merchandise credit, not a refund: an emailed e-merchandise credit for a mailed return, or a UO Gift Card for the price paid at a store.";
export const CREDIT_METHOD = "Merchandise credit only: an emailed e-merchandise credit (by mail) or a UO Gift Card (in a store). Not a refund.";
export const REFUND_METHOD = "Original form of payment until the refund date; merchandise credit after that.";
export const SCOPE_NOTE =
  "Version one covers urbanoutfitters.com, UO app and phone orders shipped in the U.S. and sold by Urban Outfitters, and UO stores in the U.S. (UOI9). Online orders are counted from delivery (UO-R03). The store makes the final decision.";

// Reminder and deadline wording (UOI2, UOI7): each reminder names the deadline the shopper picked.
export const REMINDER_SUFFIX = {
  refund: " (refund to your original payment: return by this date)",
  credit: " (merchandise credit, not a refund: return by this date)",
  exchange: " (last day to request an exchange)",
  report: " (report the defect to Urban Outfitters by this date)",
};
