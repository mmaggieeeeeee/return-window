export const POLICY_URL = "https://www.quince.com/shipping-returns";
export const POLICY_VERIFIED = "2026-12-10";
export const FIELD_LABELS = {};
export const REASONS = {
  "outside": "Check the seller’s policy for this purchase.",
  "category": "Check the retailer’s category-specific terms for this item.",
  "excluded": "This category is excluded from returns and exchanges.",
  "final": "Items marked final sale cannot be returned or exchanged.",
  "saleUnknown": "If marked Final Sale, this item is excluded. Otherwise, the ordinary category, condition and deadline rules apply.",
  "condition": "The item must meet the retailer’s condition and packaging requirements.",
  "conditionUnknown": "Confirm the condition, tags and required packaging.",
  "defect": "Contact the retailer about a wrong, damaged or defective item before relying on an ordinary deadline.",
  "store": "The published delivery-based policy does not establish a deadline for an original store purchase.",
  "date": "The applicable purchase or delivery date is missing, invalid or later than the date being checked.",
  "exchange": "The specific published window applies to returns. Confirm the exchange terms with the retailer.",
  "variant": "Only one exchange for a different size or color of the same style is available for continental U.S. shipped orders.",
  "exchangeUnknown": "Confirm this is the first exchange for the same style, another size or color, in the continental U.S.",
  "ringCondition": "Quince assesses worn jewelry and may deduct a refurbishment fee."
};
export const SCOPE_NOTE = "Quince direct U.S. purchases.";
export const DAY_LABEL = "Count calendar days from the applicable date, including the last day.";
export const NOT_SUPPORTED = {outside: REASONS.outside, category: REASONS.category};
