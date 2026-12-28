// Source record: sources/everlane-us-return-policy.md (D-59).
export const POLICY_URL = "https://support.everlane.com/what-is-your-return-policy-H1fMnra0s";
export const EXCHANGE_URL = "https://support.everlane.com/en_us/can-i-make-an-exchange-HySMnBT0j";
export const POLICY_VERIFIED = "2026-12-07";
export const HOLIDAY = {first:"2026-11-15",last:"2026-12-22",deadline:"2027-01-22"};
export const DAY_LABEL = "EVA1: count 30 calendar days after the start date, including the last day.";
export const FIELD_LABELS = {};
export const NOT_SUPPORTED = {outside:"Gift returns, other sellers, warranty and repair claims, and purchases outside the U.S. have separate routes."};
export const REASONS = {
  storeWindow:"Everlane publishes a window from shipment. Ask the store which deadline applies to your store purchase.",
  storeExchange:"Everlane excludes direct exchanges for store purchases. Ask whether you can return this item for credit and buy the other size.",
  conflict:"Check your order and shipment dates. Shipment must follow or match the order and both dates must be on or before the check date.",
  needShip:"Enter the ship date from your shipment confirmation to determine the deadline.",
  holidayExchange:"Everlane published its January deadline for holiday returns. Ask whether an exchange is available after the standard exchange window.",
  defect:"Ask Everlane Customer Experience about this defective item. The published policy does not establish a defect exception.",
  defectUnknown:"Indicate whether the item is defective or damaged. A defect claim may require Everlane’s review.",
  channel:"Select where you bought the item.",giftCard:"Gift cards are excluded from returns and exchanges.",
  final:"Items marked Final Sale are excluded.", opened:"Everlane excludes underwear outside its original packaging.",
  condition:"Items must be unworn, unwashed, unaltered, and include their tags and original packaging.",
  finalUnknown:"If marked Final Sale, the item normally cannot be returned or exchanged. Otherwise the ordinary condition and deadline rules apply. Contact Everlane about a defect.",
  category:"Confirm whether this is underwear, a gift card or another item.",
  underwear:"Everlane’s main policy excludes underwear outside its original packaging, while other Everlane pages exclude all underwear. Check with Everlane about sealed packaging.",
  conditionUnknown:"Confirm that the item is unworn, unwashed and unaltered with tags and original packaging.",
};
export const REQUIREMENTS = {online:"Have the order number or order email. Start in Orders & Returns, at an Everlane store or at a Happy Returns Return Bar (up to nine items per request).",store:"You can ask at any Everlane store. Happy Returns requires the original store’s ZIP code.",condition:REASONS.condition,exchange:"Direct exchanges are for the same style in another size, color or inseam, subject to availability. Approved exchanges ship to the original address."};
export const AT_LEAST_NO_REMINDER = "This is a lower bound. Calendar and email reminders are available only for a confirmed deadline.";
export function payout(unit) {
  if (unit.payment === "credit") return "Everlane store credit only";
  if (unit.payment === "cash") return "Cash refunds depend on the return location. Stores that do not accept cash, mail returns and Return Bars issue store credit.";
  return unit.payment === "original" ? "Original form of payment" : "Original payment method or store credit, depending on how you paid";
}
