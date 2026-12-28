// J.Crew (U.S.) rules engine (SPEC D-47, D-43). Pure, no DOM.
// evaluateJCrewReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/jcrew-us-return-policy.md (JC-Rxx, JCA1, JCI1–JCI10).
// Only the shared date helpers and the policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, HOLIDAY_2026, UNVERIFIED_HOLIDAY_MONTHS } from "./rules/jcrew.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = []) => unit("needs_confirmation", { kind: "policy_ambiguity", id }, [...new Set([...cites, id])]);
// Reason code = the rule ID with its variant (e.g. JC-R06:category); cites carry the bare rule ID.
const ruleNo = (id, cites = []) => unit("not_eligible", { kind: "rule", id }, [...new Set([id.split(":")[0], ...cites])]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// JCI9: online_gap is the form's generic "online" choice; online_third_party is "elsewhere" (Factory, Marketplace, phone,
// store-placed delivery orders, gifts, outside the U.S.).
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// JC-R03 + JCI3: the fixed 2026 holiday date, or (other years, November–December) an unverified possible extension.
function holidayFor(start) {
  if (start >= HOLIDAY_2026.from && start <= HOLIDAY_2026.to) return { until: HOLIDAY_2026.until };
  const y = start.slice(0, 4), m = start.slice(5, 7);
  if (y !== HOLIDAY_2026.from.slice(0, 4) && UNVERIFIED_HOLIDAY_MONTHS.includes(m)) return { unverified: true };
  return null;
}

function requirementsFor(action, receipt, channel) {
  const reqs = ["JC-R01:proof", "JC-R01:condition"];
  if (channel === "in_store") reqs.push("JC-R09:cash"); // JCI8 (JC-R09): cash purchases need a government-issued ID and the original receipt
  if (action === "return") reqs.push(channel === "in_store" ? "JC-R07:store" : "JC-R07:online");
  else reqs.push(channel === "in_store" ? "JC-R04:store" : "JC-R04:online");
  return reqs;
}

// The window shared by return and exchange (JC-R01, JC-R03, JC-R04 "follow our normal return eligibility policy").
function windowUnit(action, ctx, receipt, asOf) {
  const std = addDays(ctx.start, WINDOW_DAYS);
  const hol = holidayFor(ctx.start);
  const cites = ["JC-R01", ctx.channel === "online" ? "JCI1" : null, "JCA1"].filter(Boolean);
  if (action === "exchange") cites.push("JC-R04", ctx.channel === "in_store" ? "JCI6" : null);
  if (hol?.until) {
    // 2026 season: a definitive date, always later than the standard one (latest standard date 2027-01-07).
    const c = [...cites.filter((x) => x !== "JCA1"), "JC-R03", "JCI3"].filter(Boolean);
    if (asOf > hol.until) return unit("not_eligible", { kind: "window_closed" }, c, { closedOn: hol.until });
    return unit("eligible", { kind: "rule" }, c, { deadline: hol.until, requirements: requirementsFor(action, receipt, ctx.channel), holiday: true });
  }
  // JCI3 (other years): the standard date is a lower bound; after it, Needs confirmation with no known end (OPEN).
  const dims = hol?.unverified ? [{ id: "JCI3", kind: "ambiguity", options: [null, OPEN] }] : [];
  const b = bounds(dims, (c) => c.JCI3 ?? std, asOf);
  const cc = [...cites, ...(hol?.unverified ? ["JC-R03", "JCI3"] : [])].filter(Boolean);
  if (b.status === "needs_confirmation") return unclear(b.id, cc);
  if (b.status === "not_eligible") return unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: true });
  return unit("eligible", { kind: "rule" }, cc, {
    deadline: b.deadline, a1: true, atLeast: b.atLeast, requirements: requirementsFor(action, receipt, ctx.channel),
    mayExtend: b.atLeast ? ["holiday"] : [],
  });
}

export function evaluateJCrewItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("JCI9"));
  if (item.type === "fine_jewelry") return both(notSupported("JCI9")); // JC-R09, JCQ7

  // JC-R01: a return or exchange must include proof of purchase.
  if (receipt.proof === "no") return both(ruleNo("JC-R01:proof", ["JCI8"]));

  const cond = item.condition; // "unworn" | "worn" | "defective" | other = not answered / not sure
  const condKnown = ["unworn", "worn", "defective"].includes(cond);
  const swim = item.type === "swimwear";
  // JC-R06 + JCI7: explicit exclusions.
  const excludedBy = item.finalSale === "yes" ? "JC-R06" : item.excluded === "yes" ? "JC-R06:category" : swim && item.liner === "no" ? "JC-R06:swim" : null;
  if (excludedBy) {
    if (cond === "defective") return both(unclear("JCI4", ["JC-R01", "JC-R06"])); // JCQ4: defective vs exclusion
    if (condKnown) return both(ruleNo(excludedBy, ["JCI7"]));
    return both(missing(["condition"]));
  }
  if (cond === "worn") return both(ruleNo("JC-R01:condition"));

  const fields = [];
  if (!channel) fields.push("channel");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel };
  if (channel === "in_store") { if (!ok(receipt.purchaseDate)) fields.push("purchaseDate"); else ctx.start = receipt.purchaseDate; }
  else if (channel === "online") { if (!ok(receipt.orderDate)) fields.push("orderDate"); else ctx.start = receipt.orderDate; } // JCI1
  if (item.finalSale !== "no") fields.push("finalSale");
  if (item.excluded !== "no") fields.push("excluded");
  if (swim && item.liner !== "yes") fields.push("liner");
  if (!condKnown) fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");
  if (fields.length) return both(missing(fields));

  const ret = windowUnit("return", ctx, receipt, asOf);
  let exc = windowUnit("exchange", ctx, receipt, asOf);
  // JC-R04 + JCI5 (JCQ5): loyalty points exclude the exchange; unknown → Needs confirmation while it could still matter.
  if (receipt.loyaltyPoints === "yes") exc = ruleNo("JC-R04:points", ["JCI5"]);
  else if (exc.status === "eligible") {
    const extra = [];
    if (receipt.loyaltyPoints !== "no") extra.push("loyaltyPoints");
    // JC-R05 vs JC-R04: the FAQ's full-price limit applies to online purchases only (JCI6); the pages differ.
    if (channel === "online" && item.fullPrice !== "yes" && item.fullPrice !== "no") extra.push("fullPrice");
    if (extra.length) exc = missing(extra, ["JC-R04", "JC-R05", "JCI5"]);
    else if (channel === "online" && item.fullPrice === "no") exc = unclear("JCI5", ["JC-R04", "JC-R05"]);
  }
  return { return: ret, exchange: exc };
}

export function evaluateJCrewReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateJCrewItem(receipt, item, asOf) }));
  return { asOf, items };
}
