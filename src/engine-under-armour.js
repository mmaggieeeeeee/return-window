// Under Armour (U.S.) rules engine (SPEC D-52, D-43). Pure, no DOM.
// evaluateUnderArmourReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/under-armour-us-return-policy.md (UA-Rxx, UAA1, UAI1–UAI10).
// Only the shared date helpers and the policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, HOLIDAY } from "./rules/under-armour.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, text = id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, cites);
const ruleNo = (id) => unit("not_eligible", { kind: "rule", id, text: id }, [id]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// UAI10: online_gap is the form's generic "online" choice; online_third_party is "elsewhere" (gifts, Canada, other retailers).
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const CONDITIONS = ["new", "worn", "defective", "defective_used"];

// UA-R04 + UAI2: a November 1 – December 31 purchase gets 90 days; verified for the 2026 season only.
function holidayFor(start) {
  const md = start.slice(5);
  if (md < HOLIDAY.fromMonthDay || md > HOLIDAY.toMonthDay) return null;
  return { verified: HOLIDAY.verifiedSeasons.includes(Number(start.slice(0, 4))) };
}

function requirementsFor(action, channel, type) {
  const reqs = ["UA-R05:proof", "UA-R06:condition"];
  if (type === "footwear") reqs.push("UA-R06:footwear");
  if (action === "exchange") reqs.push("UA-R03:exchange");
  if (channel === "in_store") reqs.push("UA-R08:factory", ...(action === "return" ? ["UA-R08:mail"] : []));
  else reqs.push("UA-R08:online", ...(action === "return" ? ["UA-R09:shipping"] : [])); // UAI9: routing never moves the date
  reqs.push("UA-R07:reason"); // UAI8: guidance only
  return reqs;
}

// UA-R02 / UA-R03 + UAI1, UAI3, UAA1: the same window for returns and size/color exchanges.
function windowUnit(action, ctx, asOf) {
  const hol = holidayFor(ctx.start);
  // UAI2 (corrected 2026-12-06): in an unverified holiday year day 60 is the confirmed minimum and the window has no known
  // end, so after day 60 it stays Needs confirmation (no date, no closing day) rather than closing after day 90.
  const dims = hol && !hol.verified ? [{ id: "UAI2", kind: "ambiguity", options: [WINDOW_DAYS, "open"] }] : [];
  const fixedDays = hol?.verified ? HOLIDAY.days : WINDOW_DAYS;
  const b = bounds(dims, (c) => (c.UAI2 === "open" ? OPEN : addDays(ctx.start, c.UAI2 ?? fixedDays)), asOf, ["UAI2"]);
  const cites = [action === "return" ? "UA-R02" : "UA-R03", "UAI1", "UAA1", action === "exchange" ? "UAI3" : null,
    hol ? "UA-R04" : null, hol ? "UAI2" : null, ctx.defective ? "UAI6" : null].filter(Boolean);

  if (b.status === "needs_confirmation") return unclear("UAI2", "UAI2", cites);
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: b.closedOn, a1: true })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, cites);
  }
  return unit("eligible", { kind: "rule" }, cites, {
    deadline: b.deadline, a1: true, atLeast: b.atLeast, holiday: Boolean(hol?.verified),
    mayExtend: b.atLeast ? ["holiday"] : [], requirements: requirementsFor(action, ctx.channel, ctx.type),
  });
}

export function evaluateUnderArmourItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("UAI10"));
  if (item.type === "sportsmask") return both(ruleNo("UA-R10")); // UAI7: SportsMask and Gaiters, all sales final
  if (item.type === "warranty_equipment") return both(notSupported("UAI10"));
  const cond = CONDITIONS.includes(item.condition) ? item.condition : null;
  if (cond === "worn") return both(ruleNo("UA-R06")); // UAI5

  // Inputs that only matter while the item would otherwise be Eligible (UAI4, UAI5, UAI7).
  const open = [];
  if (!cond) open.push("condition");
  if (!["yes", "no"].includes(item.finalSale)) open.push("finalSale");
  if (!["yes", "no"].includes(receipt.proof)) open.push("proof");

  const fields = [];
  if (!channel) fields.push("channel");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, type: item.type, defective: cond === "defective" || cond === "defective_used" };
  // UAI1 (UAQ1): in-store purchase date or online order date; the delivery date never starts the window.
  if (channel === "in_store") { if (ok(receipt.purchaseDate)) ctx.start = receipt.purchaseDate; else fields.push("purchaseDate"); }
  if (channel === "online") { if (ok(receipt.orderDate)) ctx.start = receipt.orderDate; else fields.push("orderDate"); }
  if (fields.length) return both(missing([...fields, ...open]));

  const result = { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
  for (const action of ["return", "exchange"]) {
    const w = result[action];
    if (w.status !== "eligible") continue; // a closed or unverified window isn't changed by proof, final sale or a defect
    const cites = w.cites.filter((c) => c !== "UAA1");
    if (open.includes("condition")) result[action] = missing(open, cites);
    else if (cond === "defective_used") result[action] = unclear("UAI6", "UAI6", [...cites, "UA-R12"]); // UAI6 (UAQ5)
    else if (open.length) result[action] = missing(open, cites);
    else if (receipt.proof === "no") result[action] = unclear("UAI4", action === "return" ? "UAI4:return" : "UAI4", [...cites, "UA-R05", "UAI4"]);
    else if (item.finalSale === "yes") result[action] = unclear("UAI7", "UAI7", [...cites, "UAI7"]);
  }
  return result;
}

export function evaluateUnderArmourReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateUnderArmourItem(receipt, item, asOf) }));
  return { asOf, items };
}
