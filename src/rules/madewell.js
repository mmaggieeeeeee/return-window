// Madewell (U.S.) rules (SPEC D-48, D-43). Every value here comes from sources/madewell-us-return-policy.md:
// Part A rule IDs (MW-Rxx, madewell.com/c/returns/) or Part B app items (MWA1, MWI1–MWI13).
// No J.Crew rule is used (D-22), even though Madewell is part of J.Crew Group.

export const RETAILER = "Madewell (U.S.)";
export const POLICY_URL = "https://www.madewell.com/c/returns/";
export const POLICY_LINK_LABEL = "Madewell returns & exchanges";
export const POLICY_VERIFIED = "2026-12-05";

// MW-R01 + MWA1: the purchase or order date is day 0; deadline = that date + 30 calendar days, included.
export const WINDOW_DAYS = 30;
// MW-R04 + MWI3: online orders placed November 4 – December 8, 2026 (inclusive) → returns and exchanges until
// January 8, 2027. Only this season was read (MWI4: other years use the standard rule).
export const HOLIDAY = { from: "2026-11-04", to: "2026-12-08", until: "2027-01-08" };

export const REQUIREMENTS = {
  "MW-R01:proof": "Proof of purchase (the receipt or order confirmation). A cash purchase needs the original receipt.",
  "MW-R01:condition": "Unworn, unwashed and undamaged (or defective).",
  "MW-R06:tags": "Swimwear, bodysuits and intimates: original tags and protective liner intact.",
  "MW-R08:store": "Store purchases go back to a Madewell store only, not by mail.",
  "MW-R08:online": "Online orders go back to any Madewell store in the U.S. or by mail.",
  "MW-R07:online": "Online exchanges: same style number and color, in a different size.",
};

// Plain-language reasons. Needs-confirmation texts contain no day-level dates (D-8).
export const REASONS = {
  "MW-R05": "Madewell doesn't accept returns or exchanges of final sale items.",
  "MW-R05:personalized": "Madewell doesn't accept returns or exchanges of monogrammed or personalized items.",
  "MW-R05:altered": "Madewell treats altered items (including hemmed ones) as final sale: they can't be returned or exchanged.",
  "MW-R05:vintage": "Madewell's store policy says vintage items are final sale: they can't be returned or exchanged.",
  "MW-R01": "Madewell only accepts items that are unworn and unwashed.",
  "MW-R01:damaged": "Madewell only accepts undamaged items (or defective ones). Damage after purchase isn't covered.",
  "MW-R06": "Madewell accepts swimwear, bodysuits and intimates only with the original tags and protective liner intact.",
  MWI10: "Madewell requires proof of purchase for returns and exchanges (the holiday extension asks for it too).",
  MWI3: "Madewell's 2026 holiday extension is announced for \"orders placed\" during its holiday period, so it isn't clear that it covers store purchases. The standard 30-day window has passed; confirm with a Madewell store.",
  MWI5: "Madewell's store policy lists vintage items as final sale, but the online policy doesn't mention vintage. Confirm with Madewell before returning or exchanging it.",
  MWI7: "Madewell's policy mentions defective items, but it separately says final sale, monogrammed, personalized and altered items can't be returned or exchanged, and it doesn't say which rule applies. Contact Madewell and tell them about both the defect and that the item is final sale, monogrammed, personalized or altered; Madewell decides.",
  MWI13: "Madewell's published policy doesn't say how it handles an item that arrived damaged (damage in transit). Contact Madewell, tell them the item arrived damaged, and ask how to return or exchange it.",
};

export const CLOSED_NO_DATE = {
  MWI3: "The standard 30-day window and the latest possible holiday date have both passed. No exact closing date is shown because it isn't clear whether the holiday extension covered this store purchase.",
};

export const NOT_SUPPORTED = {
  MWI11: "Version one covers madewell.com orders shipped to a U.S. address and Madewell stores in the U.S. Beauty products, Marketplace items, international orders, gifts and gift receipts, gift cards and Preloved items aren't computed. Check Madewell's policy (link below).",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a Madewell store in the U.S., or madewell.com)",
  purchaseDate: "the purchase date on your receipt",
  orderDate: "the order date (Madewell counts online orders from the order date)",
  exclusion: "whether the item is final sale, monogrammed or personalized, or altered (hemming counts)",
  condition: "the item's condition (unworn and unwashed, worn or washed, damaged after purchase, defective, or arrived damaged)",
  tagsLiner: "whether the original tags and protective liner are still on",
  proof: "whether you have proof of purchase (the receipt or order confirmation)",
};

export const MWA1_LABEL =
  "This date uses the app's counting convention: the purchase or order date is day 0, and the deadline is 30 calendar days later (that day included). Madewell's wording is \"within 30 days of the original purchase\".";
export const HOLIDAY_LABEL =
  "Madewell's 2026 holiday extension: orders placed Nov 4 – Dec 8, 2026 can be returned or exchanged until Jan 8, 2027.";
// MWI2 (MWQ2): the refund date is the date Madewell must have received and processed the return.
export const REFUND_LINE = "Refund to your original payment: Madewell must receive and process the return on or before";
export const HOLIDAY_REFUND_LINE = "Return for a refund, under Madewell's holiday extension: on or before";
export const EXCHANGE_LINE = "Request the exchange on or before";
export const MAIL_NOTE =
  "Mailing it back? Transit and processing take time: Madewell says to allow up to two weeks to process a mailed return (three weeks in the holiday season). Madewell gives no guaranteed last day to request a return or mail the package, so send it well before this date, or return it in a Madewell store.";
export const HOLIDAY_RECEIPT_NOTE =
  "The holiday notice says returns are accepted until this date; it doesn't say whether a mailed return must arrive by then.";
// D-43: what could make an "at least" date longer. Such a date gets no reminder.
export const AT_LEAST_NOTES = {
  holiday: "At least until this date (the standard 30-day window). Madewell's 2026 holiday extension, announced for orders placed Nov 4 – Dec 8, might also cover this store purchase until Jan 8, 2027; that isn't certain.",
};
export const AT_LEAST_NO_REMINDER = "No calendar or email reminder: this is a date you can rely on, not the final deadline.";
export const DEFECTIVE_NOTE = "Defective item: Madewell accepts defective merchandise within the same 30-day window.";
export const REFUND_NOTE =
  "Madewell reviews every return and may refuse one that doesn't meet its requirements.";
export const SCOPE_NOTE =
  "Version one covers madewell.com orders shipped to a U.S. address and Madewell stores in the U.S. (MWI11). Online orders count from the order date (MWI1). No Insider tier changes the window. The store makes the final decision.";
