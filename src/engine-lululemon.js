// lululemon (U.S.) rules engine (#24, SPEC D-22–D-25). Pure, no DOM.
// evaluateLululemonReceipt(receipt, asOf) → per-item return/exchange results, same unit shape as the Gap engine.
// Every branch cites sources/lululemon-us-return-policy.md (LU-Rxx, LA1, LI1–LI8).
// The Gap engine (src/engine.js) is not changed; only its date helpers are reused.
import { isIsoDate, addDays } from "./engine.js";
import { WINDOW_DAYS, HOLIDAY, HOLIDAY_MONTH_DAY, ITEM_TYPES } from "./rules/lululemon.js";

// ---- unit builders --------------------------------------------------------
const both = (unit) => ({ return: unit, exchange: structuredClone(unit) });
const notSupported = (id) =>
  ({ status: "not_supported", deadline: null, closedOn: null, reason: { kind: "not_supported", id }, cites: [id], a1: false });
const missing = (fields, detail) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "missing_input", fields, ...(detail ? { detail } : {}) }, cites: [], a1: false });
const unclear = (id) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "policy_ambiguity", id }, cites: [id], a1: false });
const ruleNo = (id, text = id) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "rule", id, text }, cites: [id], a1: false });
// D-24: every reading has closed, but the closing date differs between readings, so none is shown.
const closedNoDate = (basis) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "window_closed", basis }, cites: [basis], a1: false });

// ---- inputs ---------------------------------------------------------------
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

function dateProblems(channel, r, asOf) {
  const fields = [];
  let detail;
  const ok = (v) => isIsoDate(v) && v <= asOf;
  if (channel === "in_store") {
    if (!ok(r.purchaseDate)) fields.push("purchaseDate");
  } else {
    const { orderDate: o, deliveryDate: d } = r;
    if (isIsoDate(o) && isIsoDate(d) && d < o) {
      fields.push("orderDate", "deliveryDate"); detail = "delivery_before_order";
    } else {
      if (!ok(o)) fields.push("orderDate");
      if (isIsoDate(d) && d > asOf) { fields.push("deliveryDate"); detail = "delivery_after_as_of"; }
      else if (!ok(d)) fields.push("deliveryDate");
    }
  }
  return { fields, detail };
}

// ---- windows --------------------------------------------------------------
// LU-R03 + LI1: verified 2026 season; the same month-days in any other year are unverified.
function holidayFor(date) {
  if (date >= HOLIDAY.from && date <= HOLIDAY.to) return { verified: true, J: HOLIDAY.until };
  const md = date.slice(5);
  if (md >= HOLIDAY_MONTH_DAY.from && md <= HOLIDAY_MONTH_DAY.to)
    return { verified: false, J: `${Number(date.slice(0, 4)) + 1}-${HOLIDAY_MONTH_DAY.untilMonthDay}` };
  return null;
}

// One reading: the window starts on `start` (+30, LA1) and the purchase was "made" on `made`.
// LI2: when the holiday rule applies and start + 30 runs past January 23, both dates stay possible.
function readingDates(start, made) {
  const std = addDays(start, WINDOW_DAYS);
  const h = holidayFor(made);
  if (!h) return { dates: [std], holiday: null };
  if (h.verified) return { dates: std <= h.J ? [h.J] : [h.J, std], holiday: "verified" };
  return { dates: [std, h.J], holiday: "unverified" }; // LI1: unverified terms
}

// The readings that apply to an action (D-24, LI2, LI4, LI5). Each is [start date, date the purchase was "made"].
function readingsFor(action, channel, type, r) {
  if (channel === "in_store") return [[r.purchaseDate, r.purchaseDate]];
  const o = r.orderDate, d = r.deliveryDate;
  if (type === "footwear") return [[o, o], [d, d], [d, o]]; // LU-R10 vs LU-R02 (LI5)
  if (action === "return") return [[d, o], [d, d]]; // LU-R02: returns count from delivery; LU-R03 "made" unclear (LI2)
  return [[o, o], [d, d]]; // exchange start not stated for online orders (LI4)
}

function requirementsFor(action, type) {
  const reqs = ["LU-R04:condition", "LU-R04:tags", "LU-R04:packaging", "LU-R04:proof"];
  if (action === "return") reqs.push("LU-R06:return", "LU-R07");
  else reqs.push("LU-R06:exchange");
  if (type === "footwear") reqs.push("LU-R10");
  return reqs;
}

function citesFor(action, channel, type, fromHoliday) {
  const online = channel === "online";
  if (fromHoliday) return ["LU-R03", "LI1", ...(online ? ["LI2"] : [])];
  const c = [];
  if (type === "footwear") c.push("LU-R10", ...(online ? ["LI5"] : []));
  else if (action === "return") c.push(...(online ? ["LU-R02"] : ["LU-R01", "LU-R02"]));
  else c.push("LU-R01", ...(online ? ["LI4"] : []));
  return [...c, "LA1"];
}

function windowUnit(action, channel, type, r, asOf) {
  const readings = readingsFor(action, channel, type, r).map(([s, m]) => readingDates(s, m));
  const dates = [...new Set(readings.flatMap((x) => x.dates))].sort();
  if (dates.length === 1) {
    const deadline = dates[0];
    const fromHoliday = readings.some((x) => x.holiday === "verified") && deadline === HOLIDAY.until;
    const cites = citesFor(action, channel, type, fromHoliday);
    const a1 = !fromHoliday;
    if (asOf <= deadline)
      return { status: "eligible", deadline, closedOn: null, reason: { kind: "rule" }, cites, a1, requirements: requirementsFor(action, type) };
    return { status: "not_eligible", deadline: null, closedOn: deadline, reason: { kind: "window_closed" }, cites, a1 };
  }
  // Readings disagree (D-24): no date. Which interpretation explains the disagreement:
  const id = readings.some((x) => x.holiday === "unverified") ? "LI1"
    : channel === "online" && type === "footwear" ? "LI5"
    : readings.some((x) => x.holiday) ? "LI2"
    : "LI4";
  return asOf <= dates[dates.length - 1] ? unclear(id) : closedNoDate(id);
}

// ---- one item -------------------------------------------------------------
export function evaluateLululemonItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("LI8"));

  const type = ITEM_TYPES.includes(item.type) ? item.type : null;
  if (type === "gift_card" || type === "customized") return both(ruleNo("LU-R05"));

  // D-30: a final-sale sale item is a "We Made Too Much" item or one the receipt/order marks Final Sale (LI9).
  // LU-R05: final sale unless the shopper is a member; LU-R09: members' terms (LI3). Membership not known → unclear.
  // item.finalSale undefined = not asked (key v1 cases); "" or null = asked but unanswered.
  const member = receipt.member; // "yes" | "no" | other = not known
  const marked = item.finalSale;
  let memberSale = false;
  if (type === "sale" || marked === "yes") {
    if (member === "no") return both(ruleNo("LU-R05", "LU-R05:sale"));
    if (member !== "yes") return both(unclear("LI3"));
    memberSale = true;
  } else if (marked === "unsure") {
    if (member !== "yes") return both(unclear("LI9"));
    memberSale = true; // a member can return either way; LU-R09's terms are shown
  }

  const cond = item.condition; // "unworn" | "worn" | "defective" | other = unknown
  const tags = item.tags; // "yes" | "no" | other = unknown
  if (cond === "defective") return both(unclear("LI7"));
  if (cond === "worn") return both(type === "footwear" ? unclear("LI6") : ruleNo("LU-R04", "LU-R04:condition"));
  if (tags === "no") return both(type === "footwear" ? unclear("LI6") : ruleNo("LU-R04", "LU-R04:tags"));

  const fields = [];
  if (!channel) fields.push("channel");
  if (!type) fields.push("type");
  if ((marked === "" || marked === null) && type !== "sale") fields.push("finalSale");
  if (cond !== "unworn") fields.push("condition");
  if (tags !== "yes") fields.push("tags");
  let detail;
  if (channel) {
    const p = dateProblems(channel, receipt, asOf);
    fields.push(...p.fields);
    detail = p.detail;
  }
  if (fields.length) return both(missing(fields, detail));

  const units = {
    return: windowUnit("return", channel, type, receipt, asOf),
    exchange: windowUnit("exchange", channel, type, receipt, asOf),
  };
  if (memberSale) { // LU-R09 (LI3): members' terms for sale items
    for (const [action, u] of Object.entries(units)) {
      u.cites = [...u.cites, "LU-R09", ...(marked === "yes" || marked === "unsure" ? ["LI9"] : []), "LI3"];
      if (u.requirements) u.requirements = [...u.requirements, `LU-R09:${action}`];
    }
  }
  return units;
}

export function evaluateLululemonReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateLululemonItem(receipt, item, asOf) }));
  return { asOf, items };
}
