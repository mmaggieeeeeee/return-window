// Zara (U.S.) rules engine (SPEC D-46). Pure, no DOM.
// evaluateZaraReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/zara-us-return-policy.md (ZA-Rxx, ZAA1, ZAI1–ZAI11).
// Only the shared date helpers and the policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, CLAIM_MONTHS } from "./rules/zara.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields) => unit("needs_confirmation", { kind: "missing_input", fields });
const unclear = (id, text = id, cites = []) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, [...new Set([...cites, id])]);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id: id.split(":")[0], text }, [id.split(":")[0]]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// ZAI10: online_gap is the form's generic "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };

// ZAA1 (defect claims): start + n calendar months, same day of the month, or the month's last day when it doesn't exist.
export function addMonths(iso, n) {
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)) - 1, d = Number(iso.slice(8, 10));
  const total = m + n, ny = y + Math.floor(total / 12), nm = ((total % 12) + 12) % 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${String(nm + 1).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}
const plus = (start, f) => (start === OPEN ? OPEN : f(start));

function requirementsFor(action, item) {
  const reqs = ["ZA-R03:condition", "ZA-R04:proof", "ZA-R05:market"];
  reqs.push(...(action === "return" ? ["ZA-R06:where", "ZA-R08:refund"] : ["ZA-R07:exchange"]));
  if (item.type === "accessory") reqs.push("ZA-R09:accessory");
  return reqs;
}

// ZA-R01 / ZA-R02 + ZAA1, ZAI1, ZAI2, ZAI8: the standard (or printed, longer) window. Return and exchange are the same.
function windowUnit(action, ctx, item, asOf) {
  const dims = [];
  if (ctx.shipmentRange) dims.push({ id: "ZAI1", kind: "missing", field: "shipmentDate", options: ctx.shipmentRange });
  if (ctx.written === "unsure") dims.push({ id: "ZAI2", kind: "missing", field: "writtenPeriod", options: [null, OPEN] });
  const W = ctx.written === "yes" ? ctx.writtenDate : null;
  const deadlineOf = (c) => {
    const std = plus(c.ZAI1 ?? ctx.start, (s) => addDays(s, WINDOW_DAYS));
    const w = c.ZAI2 ?? W;
    return w && w > std ? w : std;
  };
  const b = bounds(dims, deadlineOf, asOf, ["ZAI1", "ZAI2"]);
  const date = b.status === "eligible" ? b.deadline : b.closedOn;
  const byWritten = Boolean(W && date === W);
  const cites = ["ZA-R01", ctx.channel === "online" ? "ZAI1" : null, byWritten ? null : "ZAA1",
    W || ctx.written === "unsure" ? "ZA-R02" : null, W || ctx.written === "unsure" ? "ZAI2" : null,
    action === "exchange" ? "ZAI8" : null].filter(Boolean);
  if (b.status === "needs_confirmation") return { ...missing(b.fields), cites };
  if (b.status === "not_eligible") {
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: b.closedOn, a1: !byWritten })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, [...new Set([...cites, b.basis])]);
  }
  const NOTE_FOR = { ZAI1: "shipment", ZAI2: "written" };
  const latest = b.atLeast && ctx.shipmentRange && b.upper !== OPEN && b.mayExtend.includes("ZAI1") && ctx.written !== "unsure" ? b.upper : null;
  return unit("eligible", { kind: "rule" }, cites, {
    deadline: b.deadline, a1: !byWritten, atLeast: b.atLeast, requirements: requirementsFor(action, item),
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    latest, written: byWritten,
  });
}

// ZA-R11 + ZAI5 (ZAQ4): a defect claim within start + 24 months. Online, "initial purchase" is read first as the order
// date (lower bound), then as the shipment date. Exchange: Needs confirmation while a claim is possible.
function defectUnits(ctx, asOf) {
  const dims = [];
  if (ctx.channel === "online") {
    dims.push({ id: "ZAI5", kind: "ambiguity", options: ["order", "shipment"] });
    if (ctx.shipmentRange) dims.push({ id: "ZAI1", kind: "missing", field: "shipmentDate", options: ctx.shipmentRange });
  }
  const deadlineOf = (c) => {
    const start = ctx.channel !== "online" ? ctx.start : c.ZAI5 === "order" ? ctx.orderDate : (ctx.shipmentDate ?? c.ZAI1);
    return plus(start, (s) => addMonths(s, CLAIM_MONTHS));
  };
  const b = bounds(dims, deadlineOf, asOf, ["ZAI1", "ZAI5"]);
  const cites = ["ZA-R11", "ZAI5", ctx.channel === "online" ? "ZAI1" : null, "ZAA1"].filter(Boolean);
  let ret;
  if (b.status === "eligible") {
    ret = unit("eligible", { kind: "rule", id: "ZA-R11", text: "ZA-R11:claim" }, cites, {
      deadline: b.deadline, a1: true, atLeast: b.atLeast, defectClaim: true, requirements: ["ZA-R11:claim", "ZA-R04:proof"],
      mayExtend: b.atLeast ? ["claimStart"] : [],
    });
  } else if (b.status === "needs_confirmation") {
    ret = b.kind === "missing" ? { ...missing(b.fields), cites } : unclear("ZAI5", "ZAI5:start", cites);
  } else {
    ret = b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: b.closedOn, a1: true })
      : unit("not_eligible", { kind: "window_closed", basis: "ZAI5" }, cites);
  }
  const exchange = ret.status === "not_eligible" ? structuredClone(ret) : unclear("ZAI5", "ZAI5:exchange", ["ZA-R11"]);
  return { return: ret, exchange };
}

function decide(receipt, item, asOf, channel) {
  // ZAI6 / ZAI10 (ZAQ5, ZAQ7): categories outside this calculator.
  if (item.type === "special") return both(notSupported("ZAI6"));
  if (item.type === "home_md") return both(notSupported("ZAI10"));

  const cond = item.condition; // "new" | "worn" | "defective" | other = not sure / not answered
  const condKnown = ["new", "worn", "defective"].includes(cond);
  // ZA-R09 + ZAI6: personalized items are excluded; a defect points the other way (ZAI5).
  if (item.type === "personalized") {
    if (cond === "defective") return both(unclear("ZAI5", "ZAI5:excluded", ["ZA-R09", "ZA-R11"]));
    return both(condKnown ? ruleNo("ZA-R09") : missing(["condition"]));
  }
  if (cond === "worn") return both(ruleNo("ZA-R03")); // ZA-R03 + ZAI3
  if (item.type === "accessory" && item.packaging === "no") {
    if (cond === "defective") return both(unclear("ZAI5", "ZAI5:excluded", ["ZA-R09", "ZA-R11"]));
    return both(condKnown ? ruleNo("ZA-R09", "ZA-R09:accessory") : missing(["condition"]));
  }
  // ZA-R10 + ZAI4 (ZAQ3): "sold as-is" vs no sale exclusion on the help pages → Needs confirmation.
  if (item.sale === "yes") return both(condKnown ? unclear("ZAI4", "ZAI4", ["ZA-R10"]) : missing(["condition"]));

  const fields = [];
  if (!channel) fields.push("channel");
  if (item.sale !== "no") fields.push("sale");
  if (!condKnown) fields.push("condition");
  if (item.type === "accessory" && item.packaging !== "yes") fields.push("packaging");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const defective = cond === "defective";
  const ctx = { channel, written: ["yes", "no"].includes(receipt.written) ? receipt.written : "unsure" };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else ctx.start = receipt.purchaseDate;
  } else if (channel === "online") {
    const order = ok(receipt.orderDate) ? receipt.orderDate : null;
    const ship = ok(receipt.shipmentDate) ? receipt.shipmentDate : null;
    const deliv = ok(receipt.deliveryDate) ? receipt.deliveryDate : null;
    if (order && ship && ship < order) fields.push("orderDate", "shipmentDate"); // ZAI1: check both dates
    else if (ship && deliv && deliv < ship) fields.push("shipmentDate", "deliveryDate");
    else if (!ship && order && deliv && deliv < order) fields.push("orderDate", "deliveryDate");
    else if (defective && !order) fields.push("orderDate"); // ZAI5: the claim is counted from the order date first
    else if (!ship && !order) fields.push("shipmentDate");
    else {
      ctx.orderDate = order;
      ctx.shipmentDate = ship;
      if (ship) ctx.start = ship;
      else ctx.shipmentRange = [order, deliv ?? OPEN]; // ZAI1 (ZAQ1): earliest and latest possible shipment
    }
  }
  if (!defective && ctx.written === "yes") {
    if (ok(receipt.writtenDate) || isIsoDate(receipt.writtenDate)) ctx.writtenDate = receipt.writtenDate;
    else fields.push("writtenDate");
  }
  if (fields.length) return both(missing([...new Set(fields)]));
  if (defective) return defectUnits(ctx, asOf);
  return { return: windowUnit("return", ctx, item, asOf), exchange: windowUnit("exchange", ctx, item, asOf) };
}

// ZA-R04 + ZAI7 (ZAQ6): no proof → Needs confirmation (a lost store receipt can be recovered); not sure → ask.
// An item that is Not eligible (or Not supported) anyway keeps that result.
function withProof(u, proof) {
  if (!["eligible", "needs_confirmation"].includes(u.status) || proof === "yes") return u;
  if (proof === "no") return unclear("ZAI7", "ZAI7", ["ZA-R04"]);
  return u.reason.kind === "missing_input" ? missing([...new Set([...u.reason.fields, "proof"])]) : missing(["proof"]);
}

export function evaluateZaraItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("ZAI10"));
  const r = decide(receipt, item, asOf, channel);
  return { return: withProof(r.return, receipt.proof), exchange: withProof(r.exchange, receipt.proof) };
}

export function evaluateZaraReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateZaraItem(receipt, item, asOf) }));
  return { asOf, items };
}
