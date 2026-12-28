// adidas (U.S.) rules (SPEC D-51). Every value here comes from sources/adidas-us-return-policy.md: Part A rule IDs
// (AD-Rxx, read from archive captures of adidas's official U.S. help pages) or Part B items (ADA1, ADI1–ADI12).
// No other store's rule is used (D-22).

export const RETAILER = "adidas (U.S.)";
export const POLICY_URL = "https://www.adidas.com/us/help/returns-refunds/return-policy";
export const EXCHANGE_URL = "https://www.adidas.com/us/help/exchanges";
export const WARRANTY_URL = "https://www.adidas.com/us/help/us-products/what-is-the-warranty-on-my-products";
export const POLICY_VERIFIED = "2026-12-06";

// ADA1: start date + N calendar days, inclusive. AD-R01 / AD-R02 / AD-R04: 30 days; AD-R04: drop off within 10 days
// after the exchange request.
export const WINDOW_DAYS = 30;
export const DROP_OFF_DAYS = 10;
// AD-R09 + ADI4 (OPEN): orders placed October 29, 2026 – January 11, 2027 may get up to 60 days; start day unresolved,
// so no latest holiday date is derived from `days` (D-51 revision). `days` is kept for the record only.
export const PROMO = { from: "2026-10-29", to: "2027-01-11", days: 60 };

export const REQUIREMENTS = {
  "AD-R03:condition": "In its original state and packaging with every component; apparel with the original tags; footwear in the original shoe box.",
  "AD-R02:receipt": "The original store receipt.",
  "AD-R02:store": "Exchange in an adidas store: items bought in a store can only be exchanged by going back to the store.",
  "AD-R01:portal": "Start the return in adidas's online return portal (Order History or Order Tracker), with your order confirmation.",
  "AD-R04:start": "Start the exchange on adidas.com or in the app (a new size or color, free). An item can be exchanged only once.",
  "AD-R04:carrier": "Drop off the parcel with the carrier named on your exchange label.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "AD-R06": "adidas doesn't accept returns or exchanges of items marked final sale.",
  "AD-R03": "adidas only accepts items in their original state and packaging, with every component, tags and shoe box.",
  "AD-R07": "Personalized or customized items are made just for you: adidas doesn't take them back or exchange them (a manufacturing defect goes through the warranty claim instead).",
  "AD-R04:dropoff": "You've already requested this exchange: adidas asks you to drop off the parcel within 10 days after the request.",
  ADI1: "adidas's pages disagree on when an online return window starts: the current return policy counts 30 days from receipt (delivery), but another adidas page says 30 days from purchase (the order date). Until adidas settles this, no return deadline is shown. Check your order in Order History.",
  ADI3: "The exchange request date you entered is after the 30-day request window, so the drop-off deadline can't be confirmed. Check the exchange in Order History or ask adidas.",
  ADI4: "This purchase falls in adidas's 2026 holiday period, which may allow up to 60 days. adidas doesn't say what day the 60 days count from or which restrictions apply, so confirm with adidas.",
  ADI11: "Without the original receipt or order confirmation, a return or exchange is up to adidas (store returns without a receipt are at the manager's discretion). Confirm with adidas.",
};

export const CLOSED_NO_DATE = {
  ADI1: "The online return window has passed under both readings (from the order date and from delivery). No exact closing date is shown because adidas's pages disagree on the start date.",
};

export const NOT_SUPPORTED = {
  ADI6: "Buy with Prime orders follow a separate return policy, handled through Amazon: open your Amazon Prime order to start a return. Not calculated here.",
  ADI9: `Manufacturing-defect claims go through adidas's warranty process, which this calculator doesn't cover. See the adidas U.S. warranty article: ${WARRANTY_URL}. For an ordinary return of the same item, choose "Shoes, clothing or accessories".`,
  ADI10: "Limited or hype items (including CONFIRMED app exclusives) and performance-guarantee or trial claims have their own terms and aren't calculated yet.",
  ADI12: "This calculator covers adidas.com and adidas app orders in the U.S., adidas retail stores in the U.S., and store-tablet orders shipped home. Outlet stores, other retailers and marketplaces, gifts and purchases outside the U.S. aren't calculated.",
};

export const FIELD_LABELS = {
  channel: "where you bought it",
  purchaseDate: "the purchase date on your store receipt",
  deliveryDate: "the delivery date (adidas counts online exchanges from receipt of the order)",
  orderDate: "the order date (adidas's 2026 holiday period depends on when the order was placed)",
  storeOrder: "whether you carried the item out of the store or it was ordered on a store tablet and shipped to you",
  prime: "whether the order was placed with Buy with Prime",
  finalSale: "whether the item is marked final sale",
  condition: "whether the item is still in its original state and packaging",
  proof: "whether you have the original receipt or order confirmation",
  exchangeRequested: "the date you requested the exchange (a valid date, not in the future)",
};

export const ADA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (drop-off: request date + 10). adidas's wording is \"within 30 days\".";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date (the standard 30 days). adidas's 2026 holiday period could allow up to 60 days; that part isn't certain here.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const REQUEST_DEADLINE_NOTE = (date) => `Deadline to request an exchange: ${date}. The drop-off date above is separate.`;
export const SCOPE_NOTE =
  "Covers adidas.com and adidas app U.S. orders, adidas retail stores in the U.S., and store-tablet orders shipped home (ADI12). Online exchanges count from delivery (ADI3); online return deadlines aren't shown while adidas's start date is unsettled (ADI1). adidas makes the final decision.";
