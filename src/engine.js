// Pure rules engine (no DOM). evaluateReceipt(receipt, asOf) → per-item return/exchange results.
// Implements SPEC §4.1. Dates are ISO calendar strings (YYYY-MM-DD); no time-zone arithmetic.
import {
  WINDOW_DAYS, HOLIDAY, HOLIDAY_MONTH_DAY, SUPPORTED_BRAND, SUPPORTED_CATEGORY,
} from "./rules/gap.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(s) {
  if (typeof s !== "string" || !ISO.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const maxDate = (a, b) => (a >= b ? a : b);
const inRange = (d, r) => d >= r.from && d <= r.to;
const inHolidayMonthDay = (d) => d.slice(5) >= HOLIDAY_MONTH_DAY.from && d.slice(5) <= HOLIDAY_MONTH_DAY.to;
const jan15After = (d) => `${Number(d.slice(0, 4)) + 1}-01-15`;

// ---- unit builders --------------------------------------------------------
const notSupported = (id) =>
  ({ status: "not_supported", deadline: null, closedOn: null, reason: { kind: "not_supported", id }, cites: [], a1: false });
const missing = (fields, detail) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "missing_input", fields, ...(detail ? { detail } : {}) }, cites: [], a1: false });
const unclear = (id) =>
  ({ status: "needs_confirmation", deadline: null, closedOn: null, reason: { kind: "policy_ambiguity", id }, cites: [id], a1: false });
const ruleNo = (id) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "rule", id }, cites: [id], a1: false });
// D-13 / D-15: every open reading has closed, but the exact closing date depends on that reading.
const closedNoDate = (basis) =>
  ({ status: "not_eligible", deadline: null, closedOn: null, reason: { kind: "window_closed", basis }, cites: ["GAP-R01", "GAP-R03", basis], a1: false });

// D-12: on an exchange, proof of purchase is the refund step of "return + new purchase" (R07 + R08).
function requirementsFor(channel, condition, exchange) {
  const proofAndPlace = channel === "in_store" ? ["GAP-R07", "GAP-R10"] : ["GAP-R07", "GAP-R09"];
  const base = condition === "defective" ? proofAndPlace : ["GAP-R04", ...proofAndPlace];
  const requirements = exchange ? [...base, "GAP-R08"] : base;
  const requirementCites = Object.fromEntries(requirements.map((r) => [r, [r]]));
  if (exchange) {
    if (requirements.includes("GAP-R08")) requirementCites["GAP-R07"] = ["GAP-R07", "GAP-R08"];
    else { requirements.splice(requirements.indexOf("GAP-R07"), 1); delete requirementCites["GAP-R07"]; }
  }
  return { requirements, requirementCites };
}

function windowResult(deadline, cites, a1, asOf, req) {
  if (asOf <= deadline)
    return { status: "eligible", deadline, closedOn: null, reason: { kind: "rule" }, cites, a1, ...req };
  return { status: "not_eligible", deadline: null, closedOn: deadline, reason: { kind: "window_closed" }, cites, a1 };
}

// ---- receipt-level checks -------------------------------------------------
function scopeProblem(receipt, item) {
  if (receipt.brand && receipt.brand !== SUPPORTED_BRAND) return "brand";
  if (receipt.channel === "online_third_party") return "channel";
  if (item.category && item.category !== SUPPORTED_CATEGORY) return "category";
  return null;
}

// Fields needed to date the window, with validity checks against asOf (SPEC §4.1 step 2, D-14).
function dateFieldProblems(receipt, asOf) {
  const fields = [];
  let detail;
  const ok = (v) => isIsoDate(v) && v <= asOf;
  if (!receipt.brand) fields.push("brand");
  if (receipt.channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
  } else if (receipt.channel === "online_gap") {
    const { orderDate: o, deliveryDate: d } = receipt;
    if (isIsoDate(o) && isIsoDate(d) && d < o) {
      fields.push("orderDate", "deliveryDate"); detail = "delivery_before_order"; // check both dates
    } else {
      if (!ok(o)) fields.push("orderDate");
      if (isIsoDate(d) && d > asOf) { fields.push("deliveryDate"); detail = "delivery_after_as_of"; } // has it arrived?
      else if (!ok(d)) fields.push("deliveryDate");
    }
  } else {
    fields.push("channel");
  }
  return { fields, detail };
}

// Holiday status (GAP-R03 with I1, I3, I5) and J = Jan 15 after the purchase: the latest date
// an open holiday reading could allow.
function holidayStatus(receipt) {
  const online = receipt.channel === "online_gap";
  const purchased = online ? receipt.orderDate : receipt.purchaseDate;
  if (inRange(purchased, HOLIDAY)) return { status: "verified", J: HOLIDAY.returnThrough };
  if (inHolidayMonthDay(purchased)) return { status: "unverified", J: jan15After(purchased), id: "I5" };
  if (online && inHolidayMonthDay(receipt.deliveryDate) && purchased < receipt.deliveryDate) {
    // Ordered before Oct 15, delivered Oct 15–Dec 24 of the same season.
    const d = receipt.deliveryDate;
    return inRange(d, HOLIDAY)
      ? { status: "unclear", J: HOLIDAY.returnThrough, id: "I3" }
      : { status: "unverified", J: jan15After(d), id: "I5" };
  }
  return { status: "none" };
}

// ---- one item -------------------------------------------------------------
export function evaluateItem(receipt, item, asOf) {
  const scope = scopeProblem(receipt, item);
  if (scope) return both(notSupported(scope));

  const fs = item.finalSale; // "yes" | "no" | other = unknown
  const cond = item.condition; // "unworn" | "worn" | "defective" | other = unknown
  const fsKnown = fs === "yes" || fs === "no";
  const condKnown = ["unworn", "worn", "defective"].includes(cond);

  // Final sale (GAP-R05), with the defective conflict (C2). No date is needed on this branch.
  if (fs === "yes") {
    if (!condKnown) return both(missing(["condition"]));
    if (cond === "defective") return both(unclear("C2"));
    return both(ruleNo("GAP-R05"));
  }

  const fields = fsKnown ? [] : ["finalSale"];
  if (cond === "worn") return both(ruleNo("GAP-R04")); // not eligible whether or not it is final sale
  if (cond === "defective") {
    if (fields.length) return both(missing(fields)); // final sale would make it C2
    const cites = ["GAP-R06"];
    return {
      return: { status: "eligible", deadline: "any_time", closedOn: null, reason: { kind: "rule" }, cites, a1: false, ...requirementsFor(receipt.channel, cond, false) },
      exchange: { status: "eligible", deadline: "any_time", closedOn: null, reason: { kind: "rule" }, cites, a1: false, ...requirementsFor(receipt.channel, cond, true) },
    };
  }
  if (!condKnown) fields.push("condition");
  const dates = dateFieldProblems(receipt, asOf);
  fields.push(...dates.fields);
  if (fields.length) return both(missing(fields, dates.detail));

  // Unworn, unwashed, not final sale, all dates known: compute windows.
  const online = receipt.channel === "online_gap";
  const start = online ? receipt.deliveryDate : receipt.purchaseDate;
  const d30 = addDays(start, WINDOW_DAYS); // GAP-R01 + A1
  const std = online ? ["GAP-R01", "I4", "A1"] : ["GAP-R01", "A1"];
  const reqR = requirementsFor(receipt.channel, cond, false);
  const reqE = requirementsFor(receipt.channel, cond, true);
  const h = holidayStatus(receipt);
  const extensionCouldMatter = h.status !== "none" && d30 < h.J;

  let ret;
  if (h.status === "verified") {
    const deadline = maxDate(h.J, d30);
    const usesA1 = d30 > h.J;
    const cites = usesA1 ? ["GAP-R03", "I1", ...(online ? ["I4"] : []), "A1"] : ["GAP-R03", "I1"];
    ret = windowResult(deadline, cites, usesA1, asOf, reqR);
  } else if (extensionCouldMatter) {
    ret = asOf <= h.J ? unclear(h.id) : closedNoDate(h.id); // I3 / I5
  } else {
    ret = windowResult(d30, std, true, asOf, reqR);
  }

  let exc;
  if (extensionCouldMatter) {
    const id = h.status === "verified" ? "I2" : h.id;
    exc = asOf <= h.J ? unclear(id) : closedNoDate(id); // D-13
  } else {
    exc = windowResult(d30, std, true, asOf, reqE);
  }
  return { return: ret, exchange: exc };
}

function both(unit) {
  return { return: unit, exchange: structuredClone(unit) };
}

export function evaluateReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateItem(receipt, item, asOf) }));
  return { asOf, items };
}
