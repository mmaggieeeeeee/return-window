// Anthropologie (U.S.) rules (SPEC D-56, D-43). Every value here comes from sources/anthropologie-us-return-policy.md:
// Part A rule IDs (AN-Rxx, Anthropologie's official U.S. Returns & Exchanges page) or Part B app items (ANA1, ANI1–ANI11).
// No other store's rule is used (D-22); Urban Outfitters and Free People have their own policies.

export const RETAILER = "Anthropologie (U.S.)";
export const POLICY_URL = "https://www.anthropologie.com/help/returns-exchanges";
export const POLICY_LINK_LABEL = "Anthropologie returns & exchanges";
export const POLICY_VERIFIED = "2026-12-07";

// AN-R03 + ANA1: a refund to the original payment through start + 30 calendar days, inclusive.
export const REFUND_DAYS = 30;
// AN-R04 + ANI4: orders placed October 1 – December 31 may be returned or exchanged through January 31 of the next year.
// The banner names no year; it was read during the 2026 season. Months are "MM".
export const HOLIDAY = { fromMonth: "10", toMonth: "12", untilMonthDay: "01-31", verifiedYear: "2026" };

export const REQUIREMENTS = {
  "AN-R01:proof": "The original sales receipt or order confirmation, or a purchase the store can look up in AnthroPerks.",
  "AN-R02:tags": "Unworn, unwashed and unaltered, with all tags attached, in the original packaging.",
  "AN-R08:store": "Bought in a store: return it to an Anthropologie store in the U.S. or Canada (not by mail, not a Home Outlet or pop-up).",
  "AN-R08:online": "Return by mail or at an Anthropologie store (not a Home Outlet or pop-up).",
  "AN-R09:mail": "By mail, $5.95 is deducted from a return (free for an exchange); free return labels only for orders shipped to the continental U.S.",
  "AN-R10:store": "Exchange in an Anthropologie store.",
  "AN-R10:online": "Online: the same item in another size or color (free label and shipping). For a different item, return this one and place a new order.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "AN-R01": "Anthropologie requires the original sales receipt or an AnthroPerks lookup for a return or an exchange.",
  "AN-R02": "Anthropologie only accepts items that are unworn, unwashed and unaltered, with all tags attached.",
  "AN-R05": "Anthropologie doesn't accept returns or exchanges of items marked \"Final Sale\".",
  "AN-R06": "Anthropologie doesn't accept returns or exchanges of fine jewelry, packaged food, menstrual cups, sexual-wellness personal devices or live plants.",
  "AN-R07": "Everything sold at an Anthropologie Home Outlet is sold as-is and is final sale, so it can't be returned or exchanged.",
  ANI7: "Anthropologie says defective items \"may still be accepted\", but this one is also worn, marked Final Sale or an excluded item, which the policy otherwise doesn't accept. Confirm with Anthropologie.",
};

export const CLOSED_NO_DATE = {};

export const NOT_SUPPORTED = {
  "ANI11:elsewhere": "Version one covers anthropologie.com, app and phone orders shipped in the U.S. and Anthropologie stores in the U.S. Pop-ups, gifts and registry purchases, Curated by Anthropologie, DoorDash, and purchases in Canada or outside the U.S. aren't computed. Check Anthropologie's policy (link below).",
  "ANI11:furniture": "Unlimited Furniture Delivery items have their own terms (30 days from delivery, returned through Anthropologie's delivery service). Version one doesn't compute them; contact Anthropologie's furniture specialists.",
  "ANI11:wedding": "Wedding gowns and bridal sets have their own terms (no window is stated, a restocking fee applies, made-to-order gowns are final sale). Version one doesn't compute them. Check Anthropologie's policy (link below).",
  "ANI7:arrival": "Damaged, missing or wrong items go through Anthropologie's claim process: submit a claim within 30 days of the shipping date. The app doesn't track that claim.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (an Anthropologie store in the U.S., or anthropologie.com)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date (it decides whether the holiday terms apply)",
  deliveryDate: "the delivery date (Anthropologie counts online orders from delivery)",
  finalSale: "whether the item is marked \"Final Sale\"",
  condition: "the item's condition (unworn, unwashed and unaltered with all tags attached, or not)",
  proof: "whether you have the original sales receipt or order confirmation, or an AnthroPerks lookup",
};

export const ANA1_LABEL =
  "These dates use the app's counting convention: day 30 = the start date + 30 calendar days, inclusive; one year = the same date next year (February 29 → February 28). The start is the purchase date, or the delivery date for an online order.";

// ANI2: the refund line of an eligible return (shown under the Return heading).
export const REFUND_LINE = (date) => `Last day for a refund to your original payment: ${date}. After that, a return gets merchandise credit.`;
export const REFUND_AT_LEAST_LINE = (date) => `Refund to your original payment: available at least through ${date}.`;
export const CREDIT_LINE = "Merchandise credit, not a refund.";
export const CREDIT_GIFT_CARD_LINE = "Merchandise credit, not a refund (purchases paid by gift card are refunded as merchandise credit).";
export const REFUND_NEEDS_CONFIRMATION = {
  holiday: "Refund method: needs confirmation. The holiday terms let this purchase be returned through January 31 but don't say whether that return is refunded to your original payment or given as merchandise credit. Confirm with Anthropologie; the return itself is still eligible.",
  gift_card: "Refund method: needs confirmation. You paid partly by gift card (or aren't sure), and Anthropologie doesn't say how a split payment is refunded. Gift card amounts come back as merchandise credit. Confirm with Anthropologie; the return itself is still eligible.",
};
export const HOLIDAY_NOTE = (until, verified) => (verified
  ? `Anthropologie's holiday terms: orders placed October 1 – December 31 can be returned or exchanged through ${until}. They don't say whether that extends the refund to your original payment, so no reminder is offered for the refund date.`
  : `Anthropologie's holiday terms for this season aren't verified (only the 2026 season was read). The 2026 terms allowed returns or exchanges through January 31; they don't say whether that extends the refund to your original payment, so no reminder is offered for the refund date.`);
export const DEADLINE_LINE = {
  return: (date) => `Last day to return for merchandise credit: ${date}.`,
  exchange: (date) => `Exchange on or before ${date}.`,
};
export const ICS_SUMMARY = {
  refund: (name, date) => `Return ${name} by ${date} for a refund to your original payment`,
  credit: (name, date) => `Return ${name} by ${date} (merchandise credit)`,
};
export const REMINDER_SUFFIX = {
  refund: " (last day for a refund to your original payment)",
  credit: " (last day to return for merchandise credit)",
};
export const REFUND_REMINDER_BUTTON = (date) => `Download refund-date reminder (.ics): ${date}`;
export const DEFECTIVE_NOTE = "Defective: Anthropologie says defective items may still be accepted. This item meets the usual conditions, so the usual dates apply.";

// D-43: an "at least" date gets no reminder. For this store only the holiday refund date is a lower bound.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date (day 30). Anthropologie's holiday terms could allow longer.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder for the refund date: it is a date you can rely on, not the final deadline.";
export const SCOPE_NOTE =
  "Version one covers anthropologie.com, app and phone orders shipped in the U.S. and Anthropologie stores in the U.S. (ANI11). Online orders count from the delivery date (ANI1). The store makes the final decision.";
