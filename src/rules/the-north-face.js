// D-54. Official U.S. online-order routes recorded in sources/the-north-face-us-return-policy.md.
export const POLICY_URL = "https://www.thenorthface.com/en-us/help/returns-policy";
export const MEMBER_URL = "https://www.thenorthface.com/en-us/xplr-pass";
export const POLICY_VERIFIED = "2026-12-07";
export const DAY_LABEL = "The in-store return window includes the day 30 calendar days after the online order date (TNFA1).";
export const SCOPE_NOTE = "These routes cover U.S. orders from thenorthface.com, including orders picked up in a store.";
export const AT_LEAST_NO_REMINDER = "The holiday mail date is a lower bound. The standard mail window is unpublished, so this date has no calendar or email reminder.";
export const NOT_SUPPORTED = { scope: "This calculator covers purchases on the U.S. The North Face website. Store and Outlet purchases, Renewed, gifts, warranty claims and other sellers or markets are outside its scope." };
export const FIELD_LABELS = { orderDate: "the order date from the website confirmation", channel: "where the item was purchased" };
export const REASONS = {
  condition: "Returns require unwashed, unaltered and unused items.",
  uncertainCondition: "Confirm whether the item is unwashed, unaltered and unused.",
  fieldTest: "The returns page requires unused items, while XPLR Pass invites members to field-test gear. Confirm with The North Face whether the field-testing terms apply.",
  payment: "Online orders paid with PayPal, Klarna or Apple Pay cannot be returned in a store.",
  uncertainPayment: "Confirm whether the order was paid with PayPal, Klarna or Apple Pay before returning it in a store.",
  detailsStore: "Without the order number or confirmation email, a store may offer a discretionary merchandise exchange. Contact the store about your options.",
  detailsMail: "Contact The North Face for return instructions if the order number or confirmation email is unavailable.",
  finalSale: "The item is or may be marked Final Sale. The published returns page does not explain this marking. Confirm the item's terms with The North Face.",
  mail: "The North Face does not publish a standard mail-return window on its U.S. returns page.",
  holidayMail: "This online order falls in the documented 2026 holiday season. The published holiday mail date is January 31, 2027.",
  exchange: "An online order can be exchanged at a The North Face Store or Outlet. The policy gives no exchange deadline.",
  standard: "For an online order taken back to a store, the return window runs from the order date.",
  holidayStore: "This online order receives the later of the January 31, 2027 holiday date and the standard in-store return date.",
};
export const REQUIREMENTS = {
  "TNF-R09:card": "For a card refund in store, bring the same card and its authorized cardholder. Otherwise the store may issue store credit.",
  "TNF-R10:gift": "The gift-card or rewards portion comes back as an e-gift card.",
};
export const WARRANTY = "If the item has a manufacturing defect, you can ask The North Face for a separate warranty review. Approval and timing depend on that review.";

