// Urban Outfitters (U.S.) rules engine (SPEC D-55, D-43 convention). Pure, no DOM.
// evaluateUrbanOutfittersReceipt(receipt, asOf) → per-item return and exchange results, same unit shape as the other
// engines, plus `report` (the deadline to report a defect, UOI7) or null. Every branch cites
// sources/urban-outfitters-us-return-policy.md (UO-Rxx, UOA1, UOI1–UOI10). Only the shared date helpers and the
// policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, YEAR_DAYS, REPORT_DAYS, HOLIDAY } from "./rules/urban-outfitters.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, ["UOI9"]);
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields });
const unclear = (id, text = id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, cites);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id, text }, [id]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// UOI9: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// UO-R09 + UOI5: the published holiday dates cover the 2026 season only.
const in2026Season = (d) => d >= HOLIDAY.from && d <= HOLIDAY.to;
const inOtherSeason = (d) => d.slice(5) >= HOLIDAY.fromMonthDay && d.slice(5) <= HOLIDAY.toMonthDay && !in2026Season(d);

// UO-R02 + UOI3: start + 365 days and the same calendar date next year (Feb 29 → Feb 28).
function yearOptions(start) {
  const plus = addDays(start, YEAR_DAYS);
  const md = start.slice(5);
  const anniv = `${Number(start.slice(0, 4)) + 1}-${md === "02-29" ? "02-28" : md}`;
  return [...new Set([plus, anniv])].sort();
}

// UOI5: the possible refund dates under each reading of "purchase made" (order date, delivery date).
function refundRange(start, orderDate) {
  const d30 = addDays(start, WINDOW_DAYS);
  const extended = HOLIDAY.until > d30 ? HOLIDAY.until : d30; // the later of January 31, 2027 and day 30
  const opts = new Set();
  let season = false;
  const reading = (d) => { if (in2026Season(d)) opts.add(extended); else { opts.add(d30); if (inOtherSeason(d)) season = true; } };
  reading(start);
  const orderUnknown = !isIsoDate(orderDate);
  if (!orderUnknown) reading(orderDate);
  else {
    // An unknown order date is on or before delivery; it could fall in a season only when delivery is from that
    // season's October 1 to December 31 (a later delivery's day 30 already passes January 31).
    opts.add(d30);
    const md = start.slice(5);
    if (md >= HOLIDAY.fromMonthDay) { if (start.startsWith("2026-")) opts.add(extended); else season = true; }
  }
  const sorted = [...opts].sort();
  const lower = sorted[0];
  const upper = season ? OPEN : sorted.at(-1);
  const why = season ? "season" : orderUnknown ? "orderDate" : "holiday";
  return { d30, lower, upper, why, holidayDate: lower === HOLIDAY.until && HOLIDAY.until > d30 };
}

const ONLINE_REQS = { return: ["UO-R06:condition", "UO-R04:store", "UO-R11:mail"], exchange: ["UO-R06:condition", "UO-R04:store", "UO-R10:sendback"] };

function onlineUnits(ctx, asOf) {
  const years = yearOptions(ctx.start);
  const yb = bounds([{ id: "UOI3", kind: "ambiguity", options: years }], (c) => c.UOI3 ?? years[0], asOf);
  const yearCites = ["UO-R01", "UO-R02", "UO-R03", "UOA1", "UOI3"];
  const yearUnit = (cites, extra) => {
    if (yb.status === "needs_confirmation") return unclear("UOI3", "UOI3", [...cites, "UOI3"]);
    if (yb.status === "not_eligible") {
      return yb.closedOn ? unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: yb.closedOn, a1: true })
        : unit("not_eligible", { kind: "window_closed", basis: "UOI3" }, cites);
    }
    return unit("eligible", { kind: "rule" }, cites, { deadline: yb.deadline, a1: true, atLeast: yb.atLeast, mayExtend: yb.atLeast ? ["year"] : [], ...extra });
  };
  const exchange = yearUnit([...yearCites, "UO-R10", "UOI4"], { requirements: ONLINE_REQS.exchange });

  const r = refundRange(ctx.start, ctx.orderDate);
  const holidayCites = r.upper !== r.lower || r.holidayDate ? ["UO-R09", "UOI5"] : [];
  if (asOf <= r.lower) {
    // UOI2: refund phase. The return switches to merchandise credit after `deadline`, until creditUntil.
    const atLeast = r.upper !== r.lower;
    return {
      return: unit("eligible", { kind: "rule" }, ["UO-R01", "UO-R03", "UOA1", "UOI2", ...holidayCites, "UO-R02", "UOI3"], {
        deadline: r.lower, a1: !r.holidayDate, atLeast, mayExtend: atLeast ? [r.why] : [], phase: "refund", holiday: r.holidayDate,
        creditUntil: yb.status === "eligible" ? yb.deadline : null, creditAtLeast: Boolean(yb.atLeast), refundUnsure: false,
        requirements: ONLINE_REQS.return,
      }),
      exchange,
    };
  }
  // UOI2 + UOI5: after the guaranteed refund date the return is merchandise credit; a refund needs confirmation while
  // another reading of the holiday rule could still allow it, and is gone once both possible refund dates have passed.
  const refundUnsure = asOf <= r.upper ? r.why : false;
  const ret = yearUnit([...yearCites, "UOI2", ...holidayCites], { phase: "credit", creditOnly: true, refundUnsure, requirements: ONLINE_REQS.return });
  if (ret.status === "eligible") { ret.creditUntil = ret.deadline; ret.creditAtLeast = ret.atLeast; }
  return { return: ret, exchange };
}

function inStoreUnits(ctx, asOf) {
  // UOI1 (UOQ1): only the 2026 holiday period gives an in-store date (UO-R09).
  if (!in2026Season(ctx.start)) return both(unclear("UOI1", "UOI1", ["UO-R05", "UOI1"]));
  if (asOf > HOLIDAY.until) return both(unclear("UOI1", "UOI1:after", ["UO-R05", "UO-R09", "UOI1"]));
  const cites = ["UO-R05", "UO-R09", "UOI1", "UOI8"];
  return {
    return: unit("eligible", { kind: "rule" }, cites, { deadline: HOLIDAY.until, phase: "refund", holiday: true, creditUntil: null, creditAtLeast: false, refundUnsure: false, requirements: ["UO-R05:receipt", "UO-R06:condition"] }),
    exchange: unit("eligible", { kind: "rule" }, cites, { deadline: HOLIDAY.until, holiday: true, requirements: ["UO-R05:receipt", "UO-R06:condition"] }),
  };
}

export function evaluateUrbanOutfittersItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel] ?? null;
  const none = (u) => ({ ...u, report: null });
  if (channel === "elsewhere") return none(both(notSupported("UOI9")));
  // UOI9: UO MRKT seller items (UO-R12) and furniture (UO-R14) are outside version one.
  if (item.type === "mrkt" || item.type === "furniture") return none(both(notSupported("UOI9")));

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unused" | "used" | "defective" | other
  const condKnown = ["unused", "used", "defective"].includes(cond);
  const ok = (v) => isIsoDate(v) && v <= asOf;
  // UOI7: condition and defects first (before windows); UO-R07 final sale has no defect carve-out.
  if (fs === "yes") {
    if (cond === "defective") return none(both(unclear("UOI7", "UOI7:final", ["UO-R07", "UO-R08", "UOI7"])));
    if (condKnown) return none(both(ruleNo("UO-R07")));
    return none(both(missing(["condition"])));
  }
  if (cond === "used") return none(both(ruleNo("UO-R06")));
  if (cond === "defective") {
    if (fs !== "no") return none(both(missing(["finalSale"])));
    if (!channel) return none(both(missing(["channel"])));
    if (channel === "in_store") return none(both(unclear("UOI7", "UOI7:instore", ["UO-R05", "UOI7"])));
    if (!ok(receipt.shippedDate)) return none(both(missing(["shippedDate"])));
    const by = addDays(receipt.shippedDate, REPORT_DAYS); // UO-R08 + UOA1
    if (asOf > by) return none(both(unclear("UOI7", "UOI7:late", ["UO-R08", "UOA1", "UOI7"])));
    const report = unit("eligible", { kind: "rule", id: "UO-R08", text: "UO-R08:report" }, ["UO-R08", "UOA1", "UOI7"],
      { deadline: by, a1: true, phase: "report", requirements: ["UO-R08:report"] });
    return { ...both(unclear("UOI7", "UOI7:remedy", ["UO-R01", "UO-R08", "UOI7"])), report };
  }

  // UOI8: an in-store return without the receipt isn't accepted; the exchange isn't settled by the source.
  if (channel === "in_store" && receipt.receipt === "no") return none({ return: ruleNo("UO-R04", "UO-R04:receipt"), exchange: unclear("UOI8") });

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  const ctx = { channel };
  if (channel === "in_store") {
    if (receipt.receipt !== "yes") fields.push("receipt"); // UOI8: answered explicitly
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else ctx.start = receipt.purchaseDate;
  } else if (channel === "online") {
    // UO-R03: online windows start on the delivery date; the order date only decides the holiday reading (UOI5).
    const d = receipt.deliveryDate, o = receipt.orderDate;
    if (!isIsoDate(d)) fields.push("deliveryDate");
    else if (d > asOf) fields.push("arrival");
    else if (isIsoDate(o) && d < o) fields.push("checkDates");
    else { ctx.start = d; ctx.orderDate = isIsoDate(o) ? o : null; }
  }
  if (fields.length) return none(both(missing(fields)));
  return none(channel === "in_store" ? inStoreUnits(ctx, asOf) : onlineUnits(ctx, asOf));
}

export function evaluateUrbanOutfittersReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateUrbanOutfittersItem(receipt, item, asOf) }));
  return { asOf, items };
}
