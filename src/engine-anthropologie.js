// Anthropologie (U.S.) rules engine (SPEC D-56, D-43). Pure, no DOM.
// evaluateAnthropologieReceipt(receipt, asOf) → per-item return and exchange results, same unit shape as the other
// engines, plus a refund line on the return unit (ANI2, ANI4, ANI9). Every branch cites
// sources/anthropologie-us-return-policy.md (AN-Rxx, ANA1, ANI1–ANI11).
// Only the shared date helpers are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { REFUND_DAYS, HOLIDAY } from "./rules/anthropologie.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id.split(":")[0]]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = []) => unit("needs_confirmation", { kind: "policy_ambiguity", id }, [...new Set([...cites, id])]);
const ruleNo = (id, cites = []) => unit("not_eligible", { kind: "rule", id }, [...new Set([id, ...cites])]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// ANI11: online_gap is the form's "anthropologie.com" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// ANA1: one year = the same month and day next year; February 29 → February 28.
export function addOneYear(iso) {
  const y = Number(iso.slice(0, 4)) + 1;
  const md = iso.slice(5) === "02-29" ? "02-28" : iso.slice(5);
  return `${y}-${md}`;
}

// AN-R04 + ANI4: a qualifying purchase (order date online, purchase date in store, October 1 – December 31) whose
// day 30 falls before January 31 of the next year. Returns the January 31 date, or null.
function holidayUntil(seasonDate, d30) {
  const m = seasonDate.slice(5, 7);
  if (m < HOLIDAY.fromMonth || m > HOLIDAY.toMonth) return null;
  const year = seasonDate.slice(0, 4);
  const until = `${Number(year) + 1}-${HOLIDAY.untilMonthDay}`;
  return d30 < until ? { until, verified: year === HOLIDAY.verifiedYear } : null;
}

function requirementsFor(action, channel) {
  const reqs = ["AN-R01:proof", "AN-R02:tags"];
  if (action === "return") { reqs.push(channel === "in_store" ? "AN-R08:store" : "AN-R08:online"); if (channel === "online") reqs.push("AN-R09:mail"); }
  else reqs.push(channel === "in_store" ? "AN-R10:store" : "AN-R10:online");
  return reqs;
}

// ANI2, ANI4, ANI9: how an eligible return is paid. kind: original | at_least | needs_confirmation | credit.
function refundLine(receipt, ctx, asOf) {
  const d30 = addDays(ctx.start, REFUND_DAYS);
  const hol = holidayUntil(ctx.seasonDate, d30);
  const r = (kind, extra = {}) => ({ kind, until: null, basis: null, reminder: false, ...extra });
  if (receipt.giftCard === "all") return { refund: r("credit", { giftCard: true }), cites: ["AN-R11", "ANI9"] };
  if (asOf <= d30) {
    if (receipt.giftCard !== "no") return { refund: r("needs_confirmation", { basis: "gift_card" }), cites: ["AN-R03", "AN-R11", "ANI9"] };
    if (hol) return { refund: r("at_least", { until: d30, basis: "holiday", holidayUntil: hol.until, verified: hol.verified }), cites: ["AN-R03", "AN-R04", "ANI4"] };
    return { refund: r("original", { until: d30, reminder: true }), cites: ["AN-R03", "ANI2"] };
  }
  if (hol && asOf <= hol.until) return { refund: r("needs_confirmation", { basis: "holiday", holidayUntil: hol.until, verified: hol.verified }), cites: ["AN-R03", "AN-R04", "ANI4"] };
  return { refund: r("credit"), cites: ["AN-R03", "ANI2"] };
}

export function evaluateAnthropologieItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("ANI11:elsewhere"));
  // AN-R07 (ANQ6): a Home Outlet purchase is final sale; this takes precedence over the defect reading (ANI7).
  if (channel === "in_store" && receipt.storeType === "home_outlet") return both(ruleNo("AN-R07", ["ANI11"]));
  if (item.type === "furniture") return both(notSupported("ANI11:furniture")); // AN-R13
  if (item.type === "wedding") return both(notSupported("ANI11:wedding")); // AN-R14
  if (item.issue === "arrived") return both(notSupported("ANI7:arrival")); // AN-R12

  // AN-R01: a receipt or AnthroPerks lookup is required.
  if (receipt.proof === "no") return both(ruleNo("AN-R01", ["ANI8"]));

  // ANI7 (ANQ5): a defect is decided before the exclusions and the condition rule.
  const defective = item.issue === "defective";
  const exclusion = item.finalSale === "yes" ? "AN-R05" : item.type === "excluded" ? "AN-R06" : null;
  if (!defective) {
    if (exclusion) return both(ruleNo(exclusion, ["ANI5"]));
    if (item.condition === "worn") return both(ruleNo("AN-R02", ["ANI6"]));
  }

  // Dates (ANI1): in store, the purchase date; online, the delivery date (the order date decides the holiday banner).
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel };
  const fields = [];
  if (!channel) fields.push("channel");
  else if (channel === "in_store") { if (!ok(receipt.purchaseDate)) fields.push("purchaseDate"); else { ctx.start = receipt.purchaseDate; ctx.seasonDate = receipt.purchaseDate; } }
  else {
    if (!ok(receipt.orderDate)) fields.push("orderDate");
    if (!ok(receipt.deliveryDate) || (isIsoDate(receipt.orderDate) && receipt.deliveryDate < receipt.orderDate)) fields.push("deliveryDate");
    if (!fields.length) { ctx.start = receipt.deliveryDate; ctx.seasonDate = receipt.orderDate; }
  }
  if (fields.length) return both(missing(fields, ["ANI1"]));

  const y1 = addOneYear(ctx.start);
  const base = ["AN-R02", "AN-R03", channel === "online" ? "ANI1" : null, "ANA1"].filter(Boolean);
  // AN-R03: after one year, no returns or exchanges (defective items included, ANI7).
  if (asOf > y1) return both(unit("not_eligible", { kind: "window_closed" }, base, { closedOn: y1, a1: true }));

  if (defective && (exclusion || item.condition === "worn")) return both(unclear("ANI7", ["AN-R02", exclusion].filter(Boolean)));

  const open = [];
  if (item.finalSale !== "no") open.push("finalSale");
  if (item.condition !== "unworn") open.push("condition");
  if (receipt.proof !== "yes") open.push("proof");
  if (open.length) return both(missing(open));

  const { refund, cites: refundCites } = refundLine(receipt, ctx, asOf);
  const extra = defective ? { defective: true } : {};
  const ret = unit("eligible", { kind: "rule" }, [...new Set([...base, "ANI2", ...refundCites])], {
    deadline: y1, a1: true, requirements: requirementsFor("return", channel), refund, creditOnly: refund.kind === "credit", ...extra,
  });
  const exc = unit("eligible", { kind: "rule" }, [...base, "AN-R10", "ANI3"], {
    deadline: y1, a1: true, requirements: requirementsFor("exchange", channel), ...extra,
  });
  return { return: ret, exchange: exc };
}

export function evaluateAnthropologieReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateAnthropologieItem(receipt, item, asOf) }));
  return { asOf, items };
}
