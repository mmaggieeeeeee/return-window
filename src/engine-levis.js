// Levi's (U.S.) rules engine (SPEC D-50, D-43 convention). Pure, no DOM.
// evaluateLevisReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/levis-us-return-policy.md (LV-Rxx, LVA1, LVI1–LVI11).
// Only the shared date helpers and the policy-free bounds helper are reused; no other store's rule is applied (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds } from "./bounds.js";
import { WINDOW_DAYS, HOLIDAY } from "./rules/levis.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id) => unit("not_supported", { kind: "not_supported", id }, [id]);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, text = id, cites = [id]) => unit("needs_confirmation", { kind: "policy_ambiguity", id, text }, cites);
const ruleNo = (id, text = id) => unit("not_eligible", { kind: "rule", id, text }, [id]);
const both = (u) => ({ return: u, exchange: structuredClone(u) });

// LVI10 (LVQ7): Levi's Outlet stores use the in-store rules. online_gap / online_third_party are the form's generic choices.
const CHANNEL = { in_store: "in_store", outlet: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const CONDITIONS = ["new", "worn", "no_tags"];

// LV-R02 + LVI2: November 9 – December 24, 2026, inclusive; no other season (LVQ3).
const inHoliday = (d) => d >= HOLIDAY.from && d <= HOLIDAY.to;

function requirementsFor(action, ctx) {
  const online = ctx.channel === "online";
  const reqs = [];
  if (ctx.noReceipt) reqs.push("LV-R07:noreceipt");
  else reqs.push(online ? "LV-R07:order" : "LV-R07:receipt");
  reqs.push(ctx.defect ? "LV-R12:tags" : "LV-R03:condition");
  reqs.push(online ? "LV-R08:online" : "LV-R08:store");
  if (ctx.issue === "damaged_wrong" && online) reqs.push("LV-R14:replace");
  if (action === "exchange") {
    reqs.push("LV-R06:exchange");
    if (online) reqs.push("LV-R06:online14");
    if (ctx.noReceipt) reqs.push("LV-R07:noreceipt:exchange");
  }
  if (online) reqs.push("LV-R09:mail", "LV-R11:fee"); // LVI9, LVI11
  return reqs;
}

function windowUnit(action, ctx, asOf) {
  const dims = [];
  let days = WINDOW_DAYS;
  let holiday = false;
  // LVI8: a worn defective item with tags gets the documented 30 days only (LV-R12), with no holiday extension.
  const plain30 = ctx.defect && ctx.condition === "worn";
  if (!plain30) {
    if (ctx.qualifies === true) holiday = true;
    // LVI2 (LVQ2): the order date is unknown and could make this a holiday purchase.
    else if (ctx.qualifies === null) dims.push({ id: "LVI2", kind: "missing", field: "orderDate", options: [WINDOW_DAYS, HOLIDAY.days] });
    // LVI7 (LVQ4): without a receipt the no-receipt page states 30 days; the holiday's 60 is only possible.
    if (holiday && ctx.noReceipt) { holiday = false; dims.push({ id: "LVI7", kind: "ambiguity", options: [WINDOW_DAYS, HOLIDAY.days] }); }
    else if (holiday) days = HOLIDAY.days;
  }
  const b = bounds(dims, (c) => addDays(ctx.start, c.LVI2 ?? c.LVI7 ?? days), asOf, ["LVI2", "LVI7"]);

  const cites = ["LV-R01", ctx.channel === "online" ? "LVI1" : null, "LVA1"];
  if (holiday || dims.length) cites.push("LV-R02", "LVI2");
  if (ctx.noReceipt) cites.push("LV-R07", "LVI7");
  if (ctx.defect) cites.push("LV-R12", "LVI8", ctx.issue === "damaged_wrong" && ctx.channel === "online" ? "LV-R14" : null);
  if (action === "exchange") cites.push("LV-R06", "LVI6");
  const cc = (more = []) => [...new Set([...cites, ...more].filter(Boolean))];

  if (b.status === "needs_confirmation") {
    return b.kind === "missing" ? missing(b.fields, cc()) : unclear(b.id, "LVI7:holiday", cc([b.id]));
  }
  if (b.status === "not_eligible") {
    // LVI8 (LVQ5): once the window has closed, a defective item has only the warranty route left.
    if (ctx.defect) return { ...notSupported("LVI8"), cites: ["LV-R12", "LV-R13", "LVI8"] };
    return b.closedOn
      ? unit("not_eligible", { kind: "window_closed" }, cc(), { closedOn: b.closedOn, a1: true })
      : unit("not_eligible", { kind: "window_closed", basis: b.basis }, cc([b.basis]));
  }
  const reason = ctx.defect
    ? { kind: "rule", id: "LV-R12", text: ctx.issue === "damaged_wrong" ? "LV-R12:damaged" : "LV-R12" }
    : ctx.noReceipt ? { kind: "rule", id: "LV-R07", text: "LV-R07:noreceipt" } : { kind: "rule" };
  const NOTE_FOR = { LVI2: "orderDate", LVI7: "noReceiptHoliday" };
  return unit("eligible", reason, cc(["LVI9"]), {
    deadline: b.deadline, a1: true, atLeast: b.atLeast, via: ctx.channel, holiday,
    requirements: requirementsFor(action, ctx), defect: ctx.defect,
    mayExtend: b.atLeast ? [...new Set(b.mayExtend.map((id) => NOTE_FOR[id]).filter(Boolean))] : [],
    ...(action === "return" ? { storeCredit: Boolean(ctx.noReceipt) } : {}),
  });
}

export function evaluateLevisItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  if (channel === "elsewhere") return both(notSupported("LVI10"));
  const issue = ["defective", "damaged_wrong"].includes(item.issue) ? item.issue : "none";
  const defect = issue !== "none";
  const fs = item.finalSale; // "yes" | "no" | other = not answered / not sure
  const cond = CONDITIONS.includes(item.condition) ? item.condition : null;

  // LV-R04 / LV-R15: Final Sale has no exceptions; a defective Final Sale item goes to Customer Service (LVI8).
  if (fs === "yes") return defect ? both(unclear("LVI8", "LVI8", ["LV-R15", "LVI8"])) : both(ruleNo("LV-R04"));
  // LVI8: whether a defect has a window depends on Final Sale, so an unknown answer decides the result.
  if (defect && fs !== "no") return both(missing(["finalSale"]));
  // LV-R03 + LVI4: anything but new, with no defect → not accepted (either way on Final Sale).
  if (!defect && (cond === "worn" || cond === "no_tags")) return both(ruleNo("LV-R03"));
  // LVI8: a defect with the tags off has only the warranty route (LV-R12 requires the tags; LV-R13 warranty).
  if (defect && cond === "no_tags") return both({ ...notSupported("LVI8"), cites: ["LV-R12", "LV-R13", "LVI8"] });

  // LVI7 (LVQ4): proof of purchase.
  const noReceipt = receipt.proof === "no";
  if (noReceipt && channel === "online") return both(unclear("LVI7", "LVI7:online", ["LV-R07", "LVI7"]));
  if (noReceipt && channel === "in_store") {
    if (defect) return both(unclear("LVI7", "LVI7:defect", ["LV-R07", "LVI7"]));
    if (item.type === "underwear") return both(ruleNo("LV-R07", "LV-R07:underwear"));
    if (item.saleItem === "yes") return both(ruleNo("LV-R07", "LV-R07:sale"));
  }

  const fields = [];
  if (!channel) fields.push("channel");
  if (fs !== "no") fields.push("finalSale");
  if (!cond) fields.push("condition");
  if (!["yes", "no"].includes(receipt.proof)) fields.push("proof");
  if (noReceipt && channel === "in_store" && item.saleItem !== "no") fields.push("saleItem");
  const ok = (v) => isIsoDate(v) && v <= asOf;
  const ctx = { channel, defect, issue, condition: cond, noReceipt };
  if (channel === "in_store") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
    else { ctx.start = receipt.purchaseDate; ctx.qualifies = inHoliday(receipt.purchaseDate); }
  } else if (channel === "online") {
    // LVI1 (LVQ1): online windows start on the delivery date; the order date never starts one.
    const order = isIsoDate(receipt.orderDate) ? receipt.orderDate : null;
    if (!ok(receipt.deliveryDate)) fields.push("deliveryDate");
    else if (order && order > receipt.deliveryDate) fields.push("orderDate", "deliveryDate"); // delivered before ordered: check both
    else {
      ctx.start = receipt.deliveryDate;
      // LVI2: the order date decides; unknown → possible only if delivered on or after the window's first day.
      ctx.qualifies = order ? inHoliday(order) : receipt.deliveryDate < HOLIDAY.from ? false : null;
    }
  }
  if (fields.length) return both(missing(fields));

  // LVI5: customized products not marked Final Sale.
  if (item.type === "customized") {
    return channel === "in_store"
      ? { return: ruleNo("LV-R05"), exchange: unclear("LVI5", "LVI5", ["LV-R05", "LV-R04", "LVI5"]) }
      : both(unclear("LVI5", "LVI5", ["LV-R05", "LV-R04", "LVI5"]));
  }
  return { return: windowUnit("return", ctx, asOf), exchange: windowUnit("exchange", ctx, asOf) };
}

export function evaluateLevisReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateLevisItem(receipt, item, asOf) }));
  return { asOf, items };
}
