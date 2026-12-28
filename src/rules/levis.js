// Levi's (U.S.) rules (SPEC D-50, D-43 convention). Every value here comes from sources/levis-us-return-policy.md:
// Part A rule IDs (LV-Rxx, Levi's official U.S. Help Center) or Part B app items (LVA1, LVI1–LVI11).
// No other store's rule is used (D-22).

export const RETAILER = "Levi's (U.S.)";
export const POLICY_URL = "https://help.levi.com/hc/en-us/articles/360052069812-Levi-s-Return-Policy";
export const ORDERED_URL = "https://help.levi.com/hc/en-us/articles/360052069852-How-to-return-and-exchange-items-you-ve-ordered";
export const NO_RECEIPT_URL = "https://help.levi.com/hc/en-us/articles/40688624782221-How-to-return-or-exchange-an-item-in-store";
export const WARRANTY_URL = "https://help.levi.com/hc/en-us/articles/360025163192-Levi-s-warranty-program";
export const DAMAGED_URL = "https://help.levi.com/hc/en-us/articles/5347308665101-I-received-a-damaged-or-wrong-item-for-my-order-What-do-I-do";
export const POLICY_VERIFIED = "2026-12-05";

// LV-R01 + LVA1: start date + 30 calendar days, inclusive. LV-R02 + LVI2: purchases November 9 – December 24, 2026
// (inclusive) get 60 days for returns and exchanges; any other date, other years included, gets 30 (LVQ3).
export const WINDOW_DAYS = 30;
export const HOLIDAY = { from: "2026-11-09", to: "2026-12-24", days: 60 };

export const REQUIREMENTS = {
  "LV-R03:condition": "Unworn, unwashed and unaltered, in original condition, with the original tags attached.",
  "LV-R12:tags": "The original tags still attached.",
  "LV-R07:receipt": "Your receipt (a refund goes to your original form of payment).",
  "LV-R07:order": "Your order number and email, or your Red Tab™ account; bring the order confirmation email or order number to a store.",
  "LV-R07:noreceipt": "No receipt: a store associate may ask for your name and contact details, and you sign the return receipt.",
  "LV-R07:noreceipt:exchange": "Without a receipt, an exchange is for an item of equal or greater value (you pay any difference).",
  "LV-R08:store": "Return or exchange at a Levi's® or Levi's® Outlet store in the U.S.",
  "LV-R08:online": "Return or exchange in any Levi's® store in the U.S. (free, refunded the same day), or start it in Levi's returns portal for mail or drop-off.",
  "LV-R09:mail": "By mail: Levi's says items that arrive after the return period aren't processed, so ship promptly. Starting a request on the last day doesn't guarantee a refund.",
  "LV-R11:fee": "Mail returns are free for Red Tab™ members; otherwise Levi's deducts a $7.50 fee from the refund. In-store returns are free.",
  "LV-R06:exchange": "Exchanges are only for a different size of the same style and color (one size adjustment per item). For another style or color, return it and buy again.",
  "LV-R06:online14": "After you start an online exchange, send the original item within 14 days, or the exchange is cancelled.",
  "LV-R14:replace": "Damaged or wrong item: in the returns portal, choose a replacement in the same or another size (damaged) or the correct item (wrong item). If it isn't available, return it for a full refund. No return shipping fee.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "LV-R04": "Levi's doesn't accept returns or exchanges of items marked Final Sale.",
  "LV-R03": "Levi's only accepts items that are unworn, unwashed and unaltered, with the original tags attached.",
  "LV-R05": "Levi's says customized products bought in a store can't be returned.",
  "LV-R07:underwear": "Without a receipt, Levi's doesn't accept underwear for a return or exchange.",
  "LV-R07:sale": "Without a receipt, Levi's doesn't accept sale items for a return or exchange.",
  "LV-R07:noreceipt": "Without a receipt, Levi's may give store credit (a gift card or credit) at the item's current selling price, or an exchange, within 30 days of purchase.",
  "LV-R12": "Levi's accepts a defective item that still has its original tags through its normal return and exchange process.",
  "LV-R12:damaged": "Levi's handles a damaged or wrong item through its normal return and exchange process (see the replacement steps below).",
  LVI5: "Levi's says customized products bought in a store can't be returned, and lists customized or embroidered products among items that may be Final Sale. Whether this one can be exchanged (or returned, for an online order) isn't stated; confirm with Levi's.",
  LVI7: "Levi's doesn't say how this purchase is handled without proof of purchase here. Confirm with Levi's.",
  "LVI7:holiday": "Levi's no-receipt article states 30 days, and its holiday article doesn't establish whether the 60-day holiday extension applies without a receipt. Confirm with a Levi's store. (LVD4)",
  "LVI7:defect": "Levi's no-receipt article doesn't establish how Levi's handles a defective, damaged or wrong item brought to a store without a receipt. Confirm with a Levi's store. (LVD2)",
  "LVI7:online": "Levi's starts online returns and exchanges from the order number and email. Without proof of purchase, confirm with Levi's Customer Service.",
  LVI8: "This item is marked Final Sale, which Levi's never accepts for a return or exchange, but Levi's asks you to contact Customer Service about a Final Sale item that arrives defective, damaged or incorrect. Contact Levi's.",
};

export const CLOSED_NO_DATE = {
  LVI2: "Both possible windows have passed (30 days from delivery, or 60 days for an order placed November 9 – December 24, 2026). No exact closing date is shown because the order date wasn't given.",
  LVI7: "Not eligible under either window: both the 30-day no-receipt window and the 60-day holiday window have passed. No exact closing date is shown because Levi's doesn't say which applies without a receipt.",
};

export const NOT_SUPPORTED = {
  LVI8: "The return window for this item has closed or its tags are off. What remains is Levi's warranty route for manufacturing and material defects, which this calculator doesn't assess: Levi's reviews each claim, and only an approved claim leads to a one-time voucher, not a refund. See Levi's warranty program (link below). (LVD1)",
  LVI10: "Version one covers levi.com U.S. orders and Levi's® and Levi's® Outlet stores in the U.S. Purchases from other retailers (Macy's, Kohl's, Amazon…) go back to that retailer; purchases outside the U.S. aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Levi's or Levi's Outlet store in the U.S., or levi.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (Levi's counts online orders from delivery)",
  orderDate: "the order date (it decides whether Levi's 2026 holiday window applies; check that it isn't after the delivery date)",
  finalSale: "whether the item is marked Final Sale",
  condition: "the item's condition (new with tags; worn or washed; or tags removed)",
  proof: "whether you have the receipt or the order confirmation / order number",
  saleItem: "whether it was a sale item (Levi's doesn't take sale items back without a receipt)",
};

export const LVA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (60 for a purchase made November 9 – December 24, 2026). Levi's wording is \"within 30 days\" / \"within 60 days\".";
export const HOLIDAY_LABEL =
  "Levi's holiday policy: purchases made November 9 – December 24, 2026 can be returned or exchanged within 60 days of delivery (online) or purchase (in store).";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  orderDate: "This is the earliest possible deadline. If you ordered between November 9 and December 24, 2026, Levi's holiday policy gives 60 days from delivery; enter the order date for the exact deadline.",
  noReceiptHoliday: "This is the earliest possible deadline. Levi's no-receipt article states 30 days; its holiday article doesn't establish whether the 60-day extension applies without a receipt. Ask the store about anything later. (LVD4)",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is the earliest possible deadline, not the final one.";
export const STORE_CREDIT_METHOD = "Store credit (a gift card or credit) at the item's current selling price, not a refund to your original payment";
export const REFUND_METHOD = { in_store: "Refund to your original form of payment", online: "Refund to your original form of payment, or a gift card if you choose" };
export const WARRANTY_NOTE = "After this date, Levi's warranty route for manufacturing and material defects may still apply. Levi's reviews each claim; an approved claim leads to a one-time voucher, not a refund.";
// LVI9 (LVQ6): the date is labelled by what the shopper can do by then.
export const ACTION_TEXT = {
  return: { in_store: "Return it in a Levi's store", online: "Start your online return, or return it in a Levi's store,", credit: "Return it in a Levi's store for store credit" },
  exchange: { in_store: "Exchange it in a Levi's store", online: "Start your online exchange, or exchange it in a Levi's store," },
};
export const SCOPE_NOTE =
  "Covers levi.com U.S. orders and Levi's® and Levi's® Outlet stores in the U.S. (LVI10). Online orders count from delivery; the order date decides the 2026 holiday window (LVI1, LVI2). Red Tab™ membership changes only the mail-return fee. The store makes the final decision.";
