// Zara (U.S.) rules (SPEC D-46). Every value here comes from sources/zara-us-return-policy.md:
// Part A rule IDs (ZA-Rxx, Zara's U.S. help center and Terms & Conditions §13) or Part B app items (ZAA1, ZAI1–ZAI11).
// No other store's rule is used (D-22).

export const RETAILER = "Zara (U.S.)";
export const POLICY_URL = "https://www.zara.com/us/en/help-center/HowToReturn";
export const EXCHANGE_URL = "https://www.zara.com/us/en/help-center/HowToExchange";
export const SPECIAL_URL = "https://www.zara.com/us/en/help-center/ReturnSpecialConditions";
export const RECEIPT_FINDER_URL = "https://www.zara.com/us/en/help-center/StoreReceiptFinder";
export const POLICY_VERIFIED = "2026-12-05";

// ZA-R01 + ZAA1: start + 30 calendar days, inclusive. ZA-R11 + ZAA1: defect claims within start + 24 months.
export const WINDOW_DAYS = 30;
export const CLAIM_MONTHS = 24;

export const REQUIREMENTS = {
  "ZA-R03:condition": "New, unworn, unwashed and unaltered, with all labels and internal tags attached.",
  "ZA-R04:proof": "The receipt or your Zara QR (in a store); online returns are requested in your Zara account or from the order email.",
  "ZA-R05:market": "Return or exchange in the U.S. (the market where you bought it).",
  "ZA-R06:where": "Free at any Zara store in the U.S.; online orders can also go to a drop-off point ($4.95 taken off the refund), dropped off before the window ends.",
  "ZA-R07:exchange": "Exchange for another size or color in a Zara store; an online exchange needs the unwanted item back within 14 days of the request.",
  "ZA-R08:refund": "Refund to the payment method you used; gift-card purchases go back to a gift card.",
  "ZA-R09:accessory": "Accessories go back with their original bag or cardboard intact.",
  "ZA-R11:claim": "Contact Zara promptly (phone or chat) or take it to a Zara store; Zara inspects the item and chooses the remedy (replacement or refund).",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "ZA-R03": "Zara only accepts items that are new, unworn, unwashed and unaltered, with all their labels.",
  "ZA-R09": "Zara doesn't accept returns or exchanges of personalized or customized items.",
  "ZA-R09:accessory": "Zara accepts accessories only with their original bag or cardboard intact.",
  "ZA-R11:claim": "Zara's terms allow a defect claim within 24 months of purchase. Zara inspects the item and chooses the remedy (replacement or refund).",
  ZAI4: "Zara's terms say sale merchandise is sold \"as-is\", but its return pages list no sale exclusion. Whether a sale item can be returned or exchanged isn't settled; confirm with Zara.",
  "ZAI5:exchange": "For a defective item Zara inspects it and chooses the remedy (replacement or refund); an exchange isn't promised. Confirm with Zara.",
  "ZAI5:start": "Zara counts the 24-month defect claim from the \"initial purchase\"; for an online order that could be the order date or the shipment date, and they give different limits here. Confirm with Zara.",
  "ZAI5:excluded": "This item is one Zara doesn't normally take back, but it's defective, and Zara's terms cover defective products. The two point to different outcomes; confirm with Zara.",
  ZAI7: "Zara doesn't accept returns without a receipt (or your Zara QR). If you lost a store receipt, Zara's receipt finder may recover it; then check again.",
};

export const CLOSED_NO_DATE = {
  ZAI1: "The window has passed even under the latest possible start (the delivery date). No exact closing date is shown because the shipment date isn't known.",
  ZAI5: "The 24-month defect claim period has passed under both readings (order date and shipment date). No exact closing date is shown because the readings differ.",
};

export const NOT_SUPPORTED = {
  ZAI6: "Swimwear, undergarments, fragrances, cosmetics, HOME items, packs, magazines and Re{form} items have special return conditions that aren't part of this calculator yet. Check Zara's Special return conditions page.",
  ZAI10: "Version one covers zara.com/us orders and Zara stores in the U.S. Gift-receipt returns, purchases in Puerto Rico or outside the U.S., Zara Home and Massimo Dutti items, online orders placed on a store device and paid at the till, and Pre-Owned items aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Zara store in the U.S., or zara.com/us)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date",
  shipmentDate: "the shipment date (the date of Zara's shipping confirmation email; Zara counts online returns from it)",
  deliveryDate: "the delivery date",
  writtenPeriod: "whether your receipt, order or shipping confirmation, or Zara order detail shows a later return-by date",
  writtenDate: "the return-by date printed on your Zara receipt, confirmation or order detail",
  sale: "whether you bought the item on sale (marked-down price)",
  condition: "the item's condition (new with all labels, worn or washed, or defective)",
  packaging: "whether the accessory still has its original bag or cardboard intact",
  proof: "whether you have the receipt, your Zara QR, or the order in your Zara account or email",
};

export const ZAA1_LABEL =
  "This date uses the app's counting convention: start date + 30 calendar days, inclusive (defect claims: start date + 24 calendar months). Zara's wording is \"30 days from\" the shipment date (online) or purchase date (in store).";
export const WRITTEN_LABEL = "This is the return-by date you entered from your Zara receipt, confirmation or order detail (a longer period specified in writing).";
// D-43 convention: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  shipment: "Earliest possible standard deadline (order date + 30). Zara counts from the shipment date, which may be later; enter it for the exact date.",
  written: "At least until this date (the standard window). Your Zara order detail or confirmation may show a later return-by date.",
  claimStart: "At least until this date (24 months from the order date). Counting from the shipment date could give a few more days.",
};
export const NO_SHIPMENT_WINDOW =
  "Within Zara's 30-day window. Zara counts from the shipment date, which isn't entered, so the date shown counts from the order date (the earliest possible start).";
export const LATEST_NOTE = (date) => `Latest possible standard deadline (delivery date + 30): ${date}.`;
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const SCOPE_NOTE =
  "Version one covers zara.com/us orders and Zara stores in the U.S. (ZAI10). Online orders are counted from the shipment date (ZAI1). The store makes the final decision.";
