// American Eagle (U.S.) rules engine (SPEC D-49). Pure, no DOM.
// evaluateAmericanEagleReceipt(receipt, asOf) → per-item return and exchange results, same unit shape as the other
// engines. Every branch cites sources/american-eagle-us-return-policy.md (AE-Rxx, AEA1, AEI1–AEI14).
// Only the shared date helpers and the policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds } from "./bounds.js";
import { REFUND_DAYS, RETURN_DAYS, EXCHANGE_DAYS, ONLINE_EXTRA_DAYS, HOLIDAY } from "./rules/american-eagle.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text: id }, cites);
const ruleNo = (id, cites = [id]) => unit("not_eligible", { kind: "rule", id, text: id }, cites);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// AEI13: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// AE-R06 + AEI4: a purchase on or after Oct. 23 → Feb. 1 of the following year; verified for the 2026 season only.
function holidayFor(date) {
  const md = date.slice(5), y = Number(date.slice(0, 4));
  if (md < HOLIDAY.fromMonthDay) return null;
  return { until: `${y + 1}-${HOLIDAY.untilMonthDay}`, verified: HOLIDAY.verifiedSeasons.includes(y) };
}

// The possible holiday dates for one reading of "purchased" (null = the rule doesn't apply under that reading).
const readingOptions = (h) => (!h ? [null] : h.verified ? [h.until] : [null, h.until]);

// AEI4 / AEI7: the possible holiday return dates, and which open item (if any) decides between them.
function holidayDim(ctx, asOf) {
  const opts = new Set(readingOptions(holidayFor(ctx.start)));
  let unverified = Boolean(holidayFor(ctx.start) && !holidayFor(ctx.start).verified), deliveryUnknown = false;
  if (ctx.channel === "online") {
    if (ctx.delivery) {
      const h = holidayFor(ctx.delivery);
      if (h && !h.verified) unverified = true;
      readingOptions(h).forEach((o) => opts.add(o));
    } else {
      // AEI7: no delivery date entered. If the order came before Oct. 23 and that day has come, delivery may have been on
      // or after it, so the delivery reading stays open.
      const y = ctx.start.slice(0, 4), oct = `${y}-${HOLIDAY.fromMonthDay}`;
      if (ctx.start < oct && oct <= asOf) {
        const h = holidayFor(oct);
        if (!h.verified) unverified = true;
        deliveryUnknown = true;
        opts.add(null); opts.add(h.until);
      }
    }
  }
  const options = [...opts].map((o) => o ?? "").sort().map((o) => o || null);
  if (options.length === 1) return { fixed: options[0], options };
  if (unverified) return { options, dim: { id: "AEI4", kind: "ambiguity", options } };
  if (deliveryUnknown) return { options, dim: { id: "AEI7", kind: "missing", field: "deliveryDate", options } };
  return { options, dim: { id: "AEI7", kind: "ambiguity", options } };
}

function requirementsFor(action, ctx, damaged) {
  const reqs = ["AE-R08:proof", "AE-R03:condition"];
  if (action === "return") reqs.push("AE-R10:where");
  if (action === "return" && ctx.channel === "in_store") reqs.push("AE-R10:instore");
  if (action === "exchange") reqs.push("AE-R07:exchange");
  if (damaged) reqs.push("AE-R09:damaged");
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const extra = ctx.channel === "online" ? ONLINE_EXTRA_DAYS : 0;
  const std = addDays(ctx.start, (action === "return" ? RETURN_DAYS : EXCHANGE_DAYS) + extra); // AE-R01 / AE-R07, AEI2
  const refundEnd = addDays(ctx.start, REFUND_DAYS + extra);
  const hol = holidayDim(ctx, asOf);
  const dims = [];
  let fixedUntil = null;
  if (action === "return") {
    if (hol.dim) dims.push(hol.dim); else fixedUntil = hol.fixed;
  } else {
    // AEI6 (AEQ5): the holiday rule says "returned"; for an exchange it is only a possible extension.
    const latest = hol.options.filter(Boolean).sort().at(-1);
    if (latest && latest > std) dims.push({ id: "AEI6", kind: "ambiguity", options: [null, latest] });
  }
  const holDim = dims[0];
  const deadlineOf = (c) => {
    const until = holDim ? c[holDim.id] : fixedUntil;
    return until && until > std ? until : std;
  };
  const b = bounds(dims, deadlineOf, asOf, action === "return" ? ["AEI7", "AEI4"] : ["AEI6"]);
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byHoliday = Boolean(date && date > std);

  const online = ctx.channel === "online";
  const cites = [action === "return" ? "AE-R01" : "AE-R07", online ? "AE-R02" : null, online ? "AEI1" : null, online ? "AEI2" : null, "AEA1"];
  if (byHoliday || holDim) cites.push("AE-R06", action === "return" ? "AEI4" : "AEI6", action === "return" && holDim?.id === "AEI7" ? "AEI7" : null);
  if (ctx.damaged) cites.push("AE-R09", "AEI9");
  // AEI12 (AEQ9): online returns that are Eligible or Needs confirmation show the "every item has shipped" note.
  const shipped = online && action === "return";
  const withShipped = (u) => (shipped && u.status !== "not_eligible" ? { ...u, shipped: true, cites: [...new Set([...u.cites, "AE-R04", "AEI12"])] } : u);
  const cc = () => [...new Set(cites.filter(Boolean))];

  if (b.status === "needs_confirmation") {
    return withShipped(b.kind === "missing" ? missing(b.fields, cc()) : unclear(b.id, [...new Set([...cc(), b.id])]));
  }
  if (b.status === "not_eligible") {
    // AEI9 (AEQ7): damaged on arrival → after the standard window, Needs confirmation (no window is stated).
    if (ctx.damaged) return withShipped(unclear("AEI9", cc()));
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc(), { closedOn: b.closedOn, a1: !byHoliday })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cc(), b.basis])]);
  }
  const extraFlags = {};
  if (action === "return") {
    // AE-R01 + AEI3: full refund through day 30 (37 online); merchandise credit after it. AEI5: a return that relies on
    // the holiday date after the full-refund days → the store confirms the refund type.
    const refund = asOf <= refundEnd ? "full" : byHoliday ? "store_confirms" : "credit";
    if (refund === "store_confirms") cites.push("AEI5");
    Object.assign(extraFlags, { refund, refundUntil: refundEnd, creditOnly: refund === "credit" });
  }
  return withShipped(unit("eligible", { kind: "rule" }, cc(), {
    deadline: b.deadline, a1: !byHoliday, atLeast: b.atLeast, requirements: requirementsFor(action, ctx, ctx.damaged),
    // AEI7: when only the missing delivery date could extend it, the note asks for that date; otherwise the holiday note.
    mayExtend: b.atLeast ? [holDim?.kind === "missing" && holDim.field === "deliveryDate" ? "delivery" : "holiday"] : [], holiday: byHoliday, ...extraFlags,
  }));
}

export function evaluateAmericanEagleItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("AEI13"));
  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "damaged_on_arrival" | other
  const condKnown = ["unworn", "worn", "damaged_on_arrival"].includes(cond);
  if (fs === "yes") {
    if (cond === "damaged_on_arrival") return both(unclear("AEI10", ["AE-R05", "AE-R09", "AEI10"])); // AEI10
    if (condKnown) return both(ruleNo("AE-R05", ["AE-R05", "AEI10"]));
    return both(missing(["condition"]));
  }
  // AE-R03 + AEI8 (AEQ6): worn, washed or damaged after purchase → neither a return nor an exchange.
  if (cond === "worn") return { return: ruleNo("AE-R03"), exchange: ruleNo("AE-R03", ["AE-R03", "AEI8"]) };
  // AEI11 (AEQ8): no proof → no return; a different-size exchange has no stated window → Needs confirmation, no date.
  if (receipt.proof === "no") return { return: ruleNo("AE-R08", ["AE-R08", "AEI11"]), exchange: unclear("AEI11", ["AE-R08", "AEI11"]) };

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!condKnown) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, damaged: cond === "damaged_on_arrival" };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else ctx.start = receipt.purchaseDate;
  } else if (channel === "online") {
    // AEI1 (AEQ1): online windows start on the order date. The delivery date is only a reading of AE-R06 (AEI7).
    if (!ok(receipt.orderDate)) fields.push("orderDate");
    else {
      ctx.start = receipt.orderDate;
      if (ok(receipt.deliveryDate) && receipt.deliveryDate >= receipt.orderDate) ctx.delivery = receipt.deliveryDate;
    }
  }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
}

export function evaluateAmericanEagleReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateAmericanEagleItem(receipt, item, asOf) }));
  return { asOf, items };
}
