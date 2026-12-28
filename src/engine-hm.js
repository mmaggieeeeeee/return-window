// H&M (U.S.) rules engine (SPEC D-45). Pure, no DOM.
// evaluateHmReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other engines.
// Every branch cites sources/hm-us-return-policy.md (HM-Rxx, HMA1, HMI1–HMI13). Only the shared date helpers and the
// policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, HOLIDAY } from "./rules/hm.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text: id }, cites);
const ruleNo = (id) => unit("not_eligible", { kind: "rule", id, text: id }, [id]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// HMI13: online_gap is the form's generic "online" choice; online_third_party is "elsewhere" (gift receipt, Puerto Rico, abroad).
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// HM-R10 + HMI6: "V:<until>" for the recorded 2026 season, "OTHER" for November 1 – December 25 of any other year, null otherwise.
function season(date) {
  const md = date.slice(5), y = date.slice(0, 4);
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return HOLIDAY.seasons[y] ? `V:${HOLIDAY.seasons[y]}` : "OTHER";
}

// HMI4: the holiday dates each reading of "purchased" could give. An unknown order date (online) could fall in the season
// that contains the start date, or in the season just before a start date between December 26 and January 31.
function readingValues(r, start) {
  if (r !== "?") {
    const s = season(r);
    return s === null ? [null] : s === "OTHER" ? [null, OPEN] : [s.slice(2)];
  }
  let s = season(start);
  if (!s) {
    const md = start.slice(5);
    if (md > HOLIDAY.toMonthDay) s = season(`${start.slice(0, 4)}-${HOLIDAY.toMonthDay}`);
    else if (md <= "01-31") s = season(`${Number(start.slice(0, 4)) - 1}-${HOLIDAY.toMonthDay}`);
  }
  return s === null ? [null] : s === "OTHER" ? [null, OPEN] : [null, s.slice(2)];
}

function holidayPicture(ctx) {
  const known = ctx.readings.filter((r) => r !== "?").map((r) => readingValues(r, ctx.start));
  const all = ctx.readings.map((r) => readingValues(r, ctx.start));
  // HMI3 (HMQ1): a marked-down item gets no 2026 holiday date. Other years ignore price (HMI6: terms not recorded).
  const strip = (vals) => vals.map((v) => (v && v !== OPEN && ctx.price === "markdown" ? null : v));
  const set = new Set(all.flatMap(strip));
  const knownSet = new Set(known.flatMap(strip));
  const fromUnknownOrderOnly = ctx.readings.includes("?") && knownSet.size === 1 && set.size > 1;
  const options = [...set].sort((a, b) => (a ?? "") < (b ?? "") ? -1 : 1);
  return { options, other: set.has(OPEN), fromUnknownOrderOnly, latest: options.filter(Boolean).at(-1) ?? null };
}

const NOTE_FOR = { HMI3: "price", HMI4: "holiday_reading", HMI5: "holiday_exchange", HMI6: "other_year" };

function requirementsFor(action, ctx) {
  const reqs = ["HM-R06:proof", "HM-R05:condition"];
  if (action === "exchange") reqs.push("HM-R04:exchange");
  else if (ctx.channel === "in_store") reqs.push("HM-R03:payment", "HM-R03:instore");
  else reqs.push(ctx.pickup ? "HM-R14:pickup" : "HM-R04:online");
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const hp = holidayPicture(ctx);
  const std = addDays(ctx.start, WINDOW_DAYS);
  const dims = [];
  let fixed = null;
  if (hp.other) {
    // HMI6 (HMQ4, amended): the standard window is the minimum; no cutoff for that season is recorded.
    dims.push({ id: "HMI6", kind: "ambiguity", options: [null, OPEN] });
  } else if (action === "return") {
    if (hp.options.length === 1) fixed = hp.options[0];
    else dims.push(hp.fromUnknownOrderOnly
      ? { id: "HMI4", kind: "missing", field: "orderDate", options: hp.options, reading: true }
      : { id: "HMI4", kind: "ambiguity", options: hp.options, reading: true });
    // HMI3 (HMQ1): code / promotion / not sure → open reading; unanswered → missing input.
    if (hp.latest && ctx.price !== "full") {
      dims.push(["promo", "unsure"].includes(ctx.price)
        ? { id: "HMI3", kind: "ambiguity", options: [false, true], price: true }
        : { id: "HMI3", kind: "missing", field: "pricePaid", options: [false, true], price: true });
    }
  } else if (hp.latest) {
    // HMI5 (HMQ2): the holiday sentence names returns; for an exchange it is only a possible extension.
    dims.push({ id: "HMI5", kind: "ambiguity", options: [null, hp.latest] });
  }
  const readingDim = dims.find((d) => d.reading);
  const priceDim = dims.find((d) => d.price);
  const deadlineOf = (c) => {
    let until = hp.other ? c.HMI6 : action === "return" ? (readingDim ? c.HMI4 : fixed) : (c.HMI5 ?? null);
    if (priceDim && c.HMI3 === false) until = null; // HMI3: under the "not covered" reading, no holiday date
    return until && until > std ? until : std; // HMI4: the later of the standard deadline and the holiday date
  };
  const b = bounds(dims, deadlineOf, asOf, action === "return" ? ["HMI6", "HMI4", "HMI3"] : ["HMI6", "HMI5"]);

  const cites = ctx.channel === "in_store" ? ["HM-R03", "HMA1"] : ctx.pickup ? ["HM-R14", "HMI12", "HMA1"] : ["HM-R04", "HMI1", "HMA1"];
  if (action === "exchange") cites.push("HMI2");
  const holidayDates = new Set(Object.values(HOLIDAY.seasons));
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && holidayDates.has(date) && date !== std);
  if (byHoliday || (b.atLeast && dims.length) || b.status !== "eligible") {
    if (dims.length || fixed) cites.push("HM-R10", ...dims.map((d) => d.id));
  }
  const cc = [...new Set(cites)];

  if (b.status === "needs_confirmation") {
    return b.kind === "missing" ? missing(b.fields, cc) : unclear(b.id, [...new Set([...cc, b.id])]);
  }
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cc, b.basis])]);
  }
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
  });
}

export function evaluateHmItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("HMI13"));
  if (["home", "beauty"].includes(item.type)) return both(notSupported("HMI13")); // HM-R13, HM-R08/R09
  if (item.collab === "yes") return both(notSupported("HMI10")); // HMI10 (HMQ6), HM-R11
  if (item.collab !== "no") return both(missing(["collab"], ["HMI10"]));
  // HMI7: final-sale categories are Not eligible, except a damaged or defective item, which HMI9 routes below ("final sale included").
  if (["hygiene", "preloved", "gift_card"].includes(item.type) && item.condition !== "defective") return both(ruleNo("HM-R08"));
  if (receipt.proof === "no") return both(ruleNo("HM-R06")); // HMI11

  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "defective" | other
  const condKnown = ["unworn", "worn", "defective"].includes(cond);
  // HMI9 (HMQ5): damaged, defective or wrong → Needs confirmation for both, final sale included; no date, no reminder.
  if (cond === "defective") return both(unclear("HMI9", ["HM-R12", "HMI9"]));
  if (fs === "yes") return condKnown ? both(ruleNo("HM-R07")) : both(missing(["condition"])); // HMI7; a defect would change it
  if (cond === "worn") return both(ruleNo("HM-R05")); // HMI8

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, price: ["full", "markdown", "promo", "unsure"].includes(item.pricePaid) ? item.pricePaid : null };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else { ctx.start = receipt.purchaseDate; ctx.readings = [receipt.purchaseDate]; }
  } else if (channel === "online") {
    // HMI1: delivered orders count from delivery; HMI12 (HMQ7): pickup orders from the actual pickup date.
    const fulfillment = receipt.fulfillment ?? "delivery";
    if (!["delivery", "pickup"].includes(fulfillment)) fields.push("fulfillment");
    else {
      ctx.pickup = fulfillment === "pickup";
      const startField = ctx.pickup ? "pickupDate" : "deliveryDate";
      const start = receipt[startField];
      const order = isIsoDate(receipt.orderDate) ? receipt.orderDate : null;
      if (!ok(start)) fields.push(startField);
      else if (order && (order > start || order > asOf)) fields.push("orderDate", startField); // HMI1: check both dates
      else { ctx.start = start; ctx.readings = [order ?? "?", start]; } // HMI4
    }
  }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
}

export function evaluateHmReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateHmItem(receipt, item, asOf) }));
  return { asOf, items };
}
