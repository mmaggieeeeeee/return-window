// lululemon (U.S.) rules (#24, SPEC D-22–D-25). Every value here comes from
// sources/lululemon-us-return-policy.md: Part A rule IDs (LU-Rxx) or Part B project items (LA1, LI1–LI8).

export const RETAILER = "lululemon (U.S.)";
export const POLICY_URL = "https://shop.lululemon.com/help/returns-and-refunds/policy";
export const RETURNS_URL = "https://shop.lululemon.com/help/returns-and-refunds";
export const POLICY_VERIFIED = "2026-11-30";

// LU-R01 / LU-R02 / LU-R10 + LA1: window length in calendar days.
export const WINDOW_DAYS = 30;

// LU-R03 + LI1: holiday purchase range and fixed date, verified for the 2026 season only.
export const HOLIDAY = { from: "2026-10-13", to: "2026-12-24", until: "2027-01-23" };
export const HOLIDAY_MONTH_DAY = { from: "10-13", to: "12-24", untilMonthDay: "01-23" };

export const ITEM_TYPES = ["general", "footwear", "sale", "gift_card", "customized"];

// Requirements shown on eligible results, each traceable to Part A.
export const REQUIREMENTS = {
  "LU-R04:condition": "The original item, unworn and unwashed.",
  "LU-R04:tags": "Hang tags still attached.",
  "LU-R04:packaging": "In its original packaging, if it came in one.",
  "LU-R04:proof": "Proof of purchase.",
  "LU-R06:return": "Return by mail or at a lululemon store. Outlet stores can't process returns.",
  "LU-R06:exchange": "Exchanges are made in a lululemon store.",
  "LU-R07": "Return it in the country where you bought it (the U.S.).",
  "LU-R10": "Shoes in their box.",
  "LU-R09:return": "Members: a sale item is refunded as a lululemon gift card.",
  "LU-R09:exchange": "Members: exchange sale items in a lululemon store.",
};

// Plain-language reasons. Needs-confirmation texts contain no dates (D-8).
export const REASONS = {
  "LU-R04:condition": "lululemon only accepts the original item, unworn and unwashed.",
  "LU-R04:tags": "lululemon requires the hang tags to be attached.",
  "LU-R05": "Gift cards and customized products are final sale at lululemon and can't be returned or exchanged.",
  LI1: "This purchase falls in a holiday season whose terms were not verified (only the 2026 season was checked). A holiday extension could change the answer, so confirm with lululemon.",
  LI2: "lululemon's holiday rule doesn't say whether the order date or the delivery date counts for an online order, or whether 30 days from delivery still apply once the holiday return date has passed. These readings give different last days here, so confirm with lululemon.",
  "LU-R05:sale": "Items marked Final Sale (lululemon's \"We Made Too Much\" sale items) are final sale for non-members and can't be returned or exchanged.",
  LI3: "\"We Made Too Much\" items marked Final Sale are final sale unless you're a lululemon member; members can exchange them in store or return them for a gift card. Answer \"lululemon member?\" above, or confirm with lululemon.",
  LI9: "If this item is marked Final Sale, lululemon won't take it back unless you're a member. Check the receipt or order for a \"Final Sale\" label, or confirm with lululemon.",
  LI4: "lululemon counts returns of online orders from the delivery date, but doesn't say which date starts the exchange window for an online order. The order date and the delivery date give different last days here, so confirm with lululemon.",
  LI5: "lululemon's footwear rule counts from the original purchase date, while online returns count from the delivery date. These give different last days here, so confirm with lululemon.",
  LI6: "lululemon accepts shoes that were tested out, but also requires unworn items with hang tags, and doesn't define \"tested out\". Confirm with lululemon.",
  LI7: "lululemon's return pages don't cover damaged or defective items, so confirm with lululemon.",
};

// Not eligible with no closing date: every reading has closed, but the exact date depends on the reading.
export const CLOSED_NO_DATE = {
  LI1: "Every possible window has passed: the 30-day window and the latest date a holiday extension could allow. No exact closing date is shown because this season's holiday terms were not verified.",
  LI2: "Every possible window has passed under each reading of lululemon's holiday rule. No exact closing date is shown because the readings give different dates.",
  LI4: "The exchange window has passed whether it counts from the order date or the delivery date. No exact closing date is shown because lululemon doesn't say which one applies.",
  LI5: "The window has passed whether it counts from the purchase (order) date or the delivery date. No exact closing date is shown because lululemon's rules point to different dates.",
};

export const DATE_CONFLICTS = {
  delivery_before_order: "The delivery date you entered is before the order date. Please check both dates (the order confirmation and the delivery email or tracking page).",
  delivery_after_as_of: "The delivery date you entered is later than the date you're checking on. Has the item arrived yet? If it has, enter the actual delivery date. If not, check again once it arrives.",
};

export const NOT_SUPPORTED = {
  LI8: "Version one covers lululemon store purchases (not outlet stores) and orders from shop.lululemon.com in the U.S. Outlet, third-party, marketplace and non-U.S. purchases, and gifts, aren't computed.",
};

export const FIELD_LABELS = {
  channel: "where you bought it (a lululemon store or shop.lululemon.com)",
  purchaseDate: "the purchase date (check your card statement if the receipt is unreadable)",
  orderDate: "the order date",
  deliveryDate: "the delivery date (check the carrier's tracking page or the delivery email)",
  type: "what kind of item it is",
  condition: "the item's condition (unworn and unwashed, worn or washed, or damaged/defective)",
  tags: "whether the hang tags are still attached",
  finalSale: "whether the receipt or order marks the item \"Final Sale\"",
};

export const LA1_LABEL =
  "This date uses the project's counting assumption: start date + 30 calendar days. lululemon's wording is \"within 30 days\".";
export const HOLIDAY_LABEL =
  "Holiday rule: lululemon says purchases made October 13 – December 24 can be returned or exchanged until January 23 (checked for the 2026 season).";
export const STORE_DECIDES =
  "lululemon handles every return case by case, at its discretion (LU-R11).";
// D-30: membership is now asked; this note is shown only when it wasn't answered.
export const NON_MEMBER =
  "Membership matters only for sale items marked Final Sale (LI3); answer \"lululemon member?\" if any item is one.";
