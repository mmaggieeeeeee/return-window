// Nike (U.S.) rules (SPEC D-36). Every value here comes from sources/nike-us-return-policy.md:
// Part A rule IDs (NK-Rxx, Nike's wording) or Part B app items (NA1, NI1–NI9).

export const RETAILER = "Nike (U.S.)";
export const POLICY_URL = "https://www.nike.com/help/a/returns-policy";
export const HOW_TO_URL = "https://www.nike.com/help/a/how-to-return";
export const POLICY_VERIFIED = "2026-12-01";

// NK-R01 + NA1: start date + 60 calendar days, inclusive (store purchase date; online: delivery date, NI1).
export const WINDOW_DAYS = 60;

export const ITEM_TYPES = ["general", "custom_jersey", "jewelry", "lego"];

export const REQUIREMENTS = {
  "NK-R02": "Proof of purchase: your order number, the order barcode, or the original store receipt.",
  "NK-R04": "Nike jewelry: unworn, in original condition, with the box, pouch, inserts and tags.",
  "NK-R05": "Nike x LEGO brick sets: sealed and unopened.",
  "NK-R07": "Return at a Nike store (not a Nike Clearance store) or ship it back; a shipped return must reach UPS within 21 days of starting it.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "NK-R03": "Nike says Custom Jersey By You soccer jerseys can't be returned.",
  "NK-R04": "Nike only accepts jewelry back unworn, in original condition, with all the original packaging.",
  "NK-R05": "Nike only accepts LEGO brick sets back sealed and unopened.",
  "NK-R06": "Nike Clearance store purchases are final: they can't be returned or exchanged.",
  NI3: "Nike's return pages don't define a \"Final Sale\" label outside Nike Clearance stores, so what it means for this item isn't clear. Confirm with Nike.",
  NI4: "Nike's rule about Custom Jersey By You jerseys names returns only. It doesn't say whether an exchange is possible, so confirm with Nike.",
  NI5: "Nike's condition rule for this item names returns only. It doesn't say whether an exchange is possible, so confirm with Nike.",
};

export const NOT_SUPPORTED = {
  NI9: "Version one covers nike.com U.S. orders and Nike stores in the U.S. Nike items bought at another retailer go back to that retailer; Hyperice items, purchases outside the U.S. and gifts aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Nike store, a Nike Clearance store, or nike.com)",
  purchaseDate: "the purchase date on your receipt",
  deliveryDate: "the delivery date (Nike counts online orders from delivery)",
  type: "what kind of item it is",
  condition: "whether the item still meets Nike's condition for it (jewelry unworn with all packaging; LEGO sets sealed)",
};

export const NA1_LABEL =
  "This date uses the app's counting convention: start date + 60 calendar days, inclusive. Nike's wording is \"within 60 days\".";
export const EXCEPTIONS_NOTE =
  "Nike says some exceptions apply and may limit returns or exchanges, so check with Nike if you're unsure (NI2).";
export const WARRANTY_NOTE =
  "Past 60 days, a defective or flawed item may still be covered by Nike's warranty (NK-R08).";
export const SCOPE_NOTE =
  "Version one covers nike.com U.S. orders and Nike stores in the U.S. (NI9). Online orders are counted from delivery (NI1); no holiday extension is assumed (NI8).";
