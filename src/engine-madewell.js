// Madewell (U.S.) rules engine (SPEC D-48, D-43). Pure, no DOM.
// evaluateMadewellReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/madewell-us-return-policy.md (MW-Rxx, MWA1, MWI1–MWI13).
// Only the shared date helpers and the policy-free bounds helper are reused; no J.Crew rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds } from "./bounds.js";
import { WINDOW_DAYS, HOLIDAY } from "./rules/madewell.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text: id }, cites);
const ruleNo = (id, text, cites) => unit("not_eligible", { kind: "rule", id, text: text ?? id }, cites ?? [id]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// MWI11: the form's generic "online" choice is madewell.com; "elsewhere" covers international orders, gifts, others.
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const EXCLUSION_TEXT = { final_sale: "MW-R05", personalized: "MW-R05:personalized", altered: "MW-R05:altered" };

const inHoliday = (d) => d >= HOLIDAY.from && d <= HOLIDAY.to; // MW-R04: November 4 – December 8, 2026, inclusive

function requirementsFor(action, channel, item) {
  const reqs = ["MW-R01:proof", "MW-R01:condition"];
  if (item.type === "swim_intimates") reqs.push("MW-R06:tags");
  reqs.push(channel === "in_store" ? "MW-R08:store" : "MW-R08:online");
  if (action === "exchange" && channel === "online") reqs.push("MW-R07:online"); // MWI9 (MWQ7): online exchanges only
  return reqs;
}

function windowUnit(action, ctx, item, asOf) {
  const std = addDays(ctx.start, WINDOW_DAYS); // MWA1
  const holiday = inHoliday(ctx.start);
  const cites = ["MW-R01", "MWI1", "MWA1"];
  if (action === "return") cites.splice(1, 0, "MW-R02", "MWI2");
  if (item.condition === "defective") cites.push("MWI6");
  const extras = { requirements: requirementsFor(action, ctx.channel, item), defective: item.condition === "defective" };
  if (action === "return") extras.mailNote = ctx.channel === "online"; // MWI2: online orders can be mailed back

  // MW-R04 + MWI3 (MWQ3): online orders placed in the interval → January 8, 2027, definitive (later than any standard
  // date in the interval: December 8 + 30 = January 7).
  if (holiday && ctx.channel === "online") {
    const hc = [...cites, "MW-R04", "MWI3"].filter((id) => id !== "MWA1");
    return asOf <= HOLIDAY.until
      ? unit("eligible", { kind: "rule" }, hc, { deadline: HOLIDAY.until, holiday: true, ...extras })
      : unit("not_eligible", { kind: "window_closed" }, hc, { closedOn: HOLIDAY.until });
  }
  // MWI3: a store purchase in the interval → the standard date is a lower bound; the extension may or may not apply.
  const dims = holiday ? [{ id: "MWI3", kind: "ambiguity", options: [null, HOLIDAY.until] }] : [];
  const b = bounds(dims, (c) => (c.MWI3 && c.MWI3 > std ? c.MWI3 : std), asOf, ["MWI3"]);
  const cc = holiday ? [...cites, "MW-R04", "MWI3"] : cites;
  if (b.status === "needs_confirmation") return unclear(b.id, cc);
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: true })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, cc);
  }
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: true, atLeast: b.atLeast, mayExtend: b.atLeast ? ["holiday"] : [], ...extras,
  });
}

export function evaluateMadewellItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  // MWI11: outside version one's scope.
  if (channel === "elsewhere") return both(notSupported("MWI11"));
  if (["beauty", "marketplace"].includes(item.type)) return both(notSupported("MWI11"));

  // MWI10: no proof of purchase → Not eligible for both (MW-R01; MW-R04 asks for it too).
  if (receipt.proof === "no") return both(ruleNo("MWI10", "MWI10", ["MW-R01", "MW-R09", "MWI10"]));

  // MWI5 (MWQ5): vintage is final sale in the store parts of MW-R05; online it isn't stated.
  if (item.type === "vintage") {
    if (channel === "in_store") return both(ruleNo("MW-R05", "MW-R05:vintage", ["MW-R05", "MWI5"]));
    if (channel === "online") return both(unclear("MWI5", ["MW-R05", "MWI5"]));
  }

  const ex = item.exclusion; // "no" | "final_sale" | "personalized" | "altered" | other = not answered / not sure
  const cond = item.condition; // "unworn" | "worn" | "damaged" | "defective" | "arrived_damaged" | other
  const condKnown = ["unworn", "worn", "damaged", "defective", "arrived_damaged"].includes(cond);
  // MWI13 (2026-12-06): the published policy doesn't address damage in transit → Needs confirmation for both, with no
  // date or reminder, whatever the window or exclusion. Proof of purchase still decides first (MWI10): unsure → ask.
  if (cond === "arrived_damaged") {
    if (receipt.proof !== "yes") return both(missing(["proof"]));
    return both(unclear("MWI13", ["MW-R01", "MWI6", "MWI13"]));
  }
  if (EXCLUSION_TEXT[ex]) {
    // MWI7 (MWQ6): excluded and defective → the two rules point different ways.
    if (cond === "defective") return both(unclear("MWI7", ["MW-R01", "MW-R05", "MWI7"]));
    if (condKnown) return both(ruleNo("MW-R05", EXCLUSION_TEXT[ex], ["MW-R05", "MWI5"]));
    return both(missing(["condition"]));
  }
  // MWI6: worn, washed or damaged after purchase → Not eligible (exchanges follow return eligibility, MW-R07).
  if (cond === "worn") return both(ruleNo("MW-R01", "MW-R01", ["MW-R01", "MWI6"]));
  if (cond === "damaged") return both(ruleNo("MW-R01", "MW-R01:damaged", ["MW-R01", "MWI6"]));
  // MWI8: swimwear, bodysuits and intimates need tags and liner.
  if (item.type === "swim_intimates" && item.tagsLiner === "no") return both(ruleNo("MW-R06", "MW-R06", ["MW-R06", "MWI8"]));

  const fields = [];
  if (!channel) fields.push("channel");
  if (ex !== "no") fields.push("exclusion");
  if (!condKnown) fields.push("condition");
  if (item.type === "swim_intimates" && item.tagsLiner !== "yes") fields.push("tagsLiner");
  if (receipt.proof !== "yes") fields.push("proof");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel };
  // MWI1 (MWQ1): store purchases count from the purchase date, online orders from the order date.
  if (channel === "in_store") { if (ok(receipt.purchaseDate)) ctx.start = receipt.purchaseDate; else fields.push("purchaseDate"); }
  if (channel === "online") { if (ok(receipt.orderDate)) ctx.start = receipt.orderDate; else fields.push("orderDate"); }
  if (fields.length) return both(missing(fields));
  return { return: windowUnit("return", ctx, item, asOf), exchange: windowUnit("exchange", ctx, item, asOf) };
}

export function evaluateMadewellReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateMadewellItem(receipt, item, asOf) }));
  return { asOf, items };
}
