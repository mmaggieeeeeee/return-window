// adidas (U.S.) rules engine (SPEC D-51). Pure, no DOM.
// evaluateAdidasReceipt(receipt, asOf) → per-item return (refund) and exchange results, same unit shape as the other
// engines. Every branch cites sources/adidas-us-return-policy.md (AD-Rxx, ADA1, ADI1–ADI12).
// Only the shared date helpers and the policy-free bounds helper are reused (D-22).
import { isIsoDate, addDays } from "./engine.js";
import { bounds, OPEN } from "./bounds.js";
import { WINDOW_DAYS, DROP_OFF_DAYS, PROMO } from "./rules/adidas.js";

const unit = (status, reason, cites = [], extra = {}) =>
  ({ status, deadline: null, closedOn: null, reason, cites, a1: false, atLeast: false, ...extra });
const notSupported = (id, cites = [id]) => unit("not_supported", { kind: "not_supported", id }, cites);
const missing = (fields, cites = []) => unit("needs_confirmation", { kind: "missing_input", fields }, cites);
const unclear = (id, cites = []) => unit("needs_confirmation", { kind: "policy_ambiguity", id }, [...new Set([...cites, id])]);
const ruleNo = (id, cites = [id]) => unit("not_eligible", { kind: "rule", id }, cites);
const both = (u) => ({ return: u, exchange: structuredClone(u) });
const max = (...d) => d.filter(Boolean).sort().at(-1);

// ADI12: online_gap is the form's "online" choice; online_third_party is "elsewhere".
const CHANNEL = { in_store: "in_store", online: "online", online_gap: "online", elsewhere: "elsewhere", online_third_party: "elsewhere" };
const inPromo = (d) => d >= PROMO.from && d <= PROMO.to; // AD-R09 + ADI4: by order (or purchase) date

// ADI4: a window that the 2026–27 holiday period may lengthen. std = certain standard deadline; promo = null (no
// holiday) | { kind: "ambiguity" | "missing" }. No latest holiday date is assumed (D-51 revision): the start of the
// 60 days is unresolved, so the upper reading is OPEN and the window never closes on an assumed bound.
function windowed(std, promo, asOf, cites, extra) {
  const dims = promo ? [{ id: "ADI4", kind: promo.kind, field: "orderDate", options: [null, OPEN] }] : [];
  const b = bounds(dims, (c) => max(std, c.ADI4), asOf);
  const cc = [...new Set([...cites, ...(promo ? ["AD-R09", "ADI4"] : [])])];
  if (b.status === "needs_confirmation") return b.kind === "missing" ? missing(b.fields, cc) : unclear("ADI4", cc);
  if (b.status === "not_eligible") {
    return b.closedOn ? unit("not_eligible", { kind: "window_closed" }, cc, { closedOn: b.closedOn, a1: true, ...extra.closed })
      : unit("not_eligible", { kind: "window_closed", basis: "ADI4" }, cc, extra.closed);
  }
  return unit("eligible", { kind: "rule" }, cc, { deadline: b.deadline, a1: true, atLeast: b.atLeast,
    mayExtend: b.atLeast ? ["holiday"] : [], requirements: extra.requirements, ...extra.open });
}

// ADI1 (ADQ2): the online return start date is OPEN (receipt vs purchase), so no return date is shown unless both
// readings agree; after the later reading → Not eligible, unless the holiday period (ADI4) could still apply.
function onlineReturn(ctx, asOf) {
  const { order, delivery, promo } = ctx;
  const hi = addDays(delivery, WINDOW_DAYS);
  const agree = order === delivery;
  const cites = ["AD-R01", "ADI1", "ADA1", ...(ctx.tablet ? ["ADI12"] : [])];
  if (agree) return windowed(hi, promo, asOf, cites.filter((c) => c !== "ADI1"), { requirements: ["AD-R01:portal", "AD-R03:condition"] });
  const cc = [...cites, ...(promo ? ["AD-R09", "ADI4"] : [])];
  if (asOf <= hi) return unclear("ADI1", cc);
  if (promo) return promo.kind === "missing" ? missing(["orderDate"], cc) : unclear("ADI4", cc); // no assumed cutoff
  return unit("not_eligible", { kind: "window_closed", basis: "ADI1" }, cc);
}

// ADI3: request deadline (delivery + 30) vs drop-off deadline (request + 10, once the shopper has requested it).
function onlineExchange(ctx, item, asOf) {
  const { delivery, promo } = ctx;
  const std = addDays(delivery, WINDOW_DAYS);
  const cites = ["AD-R04", "ADI3", "ADA1", ...(ctx.tablet ? ["ADI12"] : [])];
  const req = item.exchangeRequested;
  if (req == null || req === "") {
    return windowed(std, promo, asOf, cites, { requirements: ["AD-R04:start", "AD-R03:condition"], open: { phase: "request" }, closed: { phase: "request" } });
  }
  if (!isIsoDate(req) || req > asOf || req < delivery) return missing(["exchangeRequested"], cites);
  if (req > std) return unclear("ADI3", cites);
  const drop = addDays(req, DROP_OFF_DAYS);
  if (asOf > drop) return unit("not_eligible", { kind: "window_closed" }, cites, { closedOn: drop, a1: true, phase: "drop_off" });
  return unit("eligible", { kind: "rule", id: "AD-R04", text: "AD-R04:dropoff" }, cites,
    { deadline: drop, a1: true, phase: "drop_off", requestDeadline: std, requirements: ["AD-R04:carrier", "AD-R03:condition"] });
}

export function evaluateAdidasItem(receipt, item, asOf) {
  const channel = CHANNEL[receipt.channel];
  const store = receipt.storeOrder; // "carried" | "tablet" | "outlet" | other = not sure
  // ADI12: outside scope; ADI6: Buy with Prime; ADI9 / ADI10: separate processes and special categories.
  if (channel === "elsewhere") return both(notSupported("ADI12"));
  if (channel === "in_store" && store === "outlet") return both(notSupported("ADI12"));
  if (channel === "online" && receipt.prime === "yes") return both(notSupported("ADI6", ["AD-R05", "ADI6"]));
  if (item.type === "defect_claim") return both(notSupported("ADI9"));
  if (["limited", "guarantee"].includes(item.type)) return both(notSupported("ADI10"));

  const fields = [];
  if (!channel) fields.push("channel");
  if (channel === "online" && receipt.prime !== "no") fields.push("prime");
  if (channel === "in_store" && !["carried", "tablet"].includes(store)) fields.push("storeOrder");
  if (!fields.length) {
    if (item.type === "personalized") return both(ruleNo("AD-R07", ["AD-R07", "ADI10"])); // ADI10
    if (item.finalSale === "yes") return both(ruleNo("AD-R06", ["AD-R06", "ADI7"])); // ADI7
    if (item.condition === "not_original") return both(ruleNo("AD-R03", ["AD-R03", "ADI8"])); // ADI8
    if (receipt.proof === "no") return both(unclear("ADI11", ["AD-R13"])); // ADI11 (ADQ10)
  }
  if (item.finalSale !== "no") fields.push("finalSale");
  if (item.condition !== "original") fields.push("condition");
  if (receipt.proof !== "yes") fields.push("proof");

  const ok = (v) => isIsoDate(v) && v <= asOf;
  const online = channel === "online" || (channel === "in_store" && store === "tablet"); // ADI12: tablet = online
  const ctx = { tablet: channel === "in_store" && store === "tablet" };
  if (channel === "in_store" && store === "carried") {
    if (!ok(receipt.purchaseDate)) fields.push("purchaseDate");
  } else if (online) {
    if (!ok(receipt.deliveryDate)) fields.push("deliveryDate");
    else {
      ctx.delivery = receipt.deliveryDate;
      ctx.order = ok(receipt.orderDate) && receipt.orderDate <= receipt.deliveryDate ? receipt.orderDate : null;
      if (ctx.order) ctx.promo = inPromo(ctx.order) ? { kind: "ambiguity" } : null; // ADI4
      else ctx.promo = ctx.delivery >= PROMO.from ? { kind: "missing" } : null; // the order could be in the period
    }
  }
  if (fields.length) return both(missing([...new Set(fields)]));

  if (!online) {
    // ADI2 (ADQ4): store returns and exchanges, purchase date + 30; ADI4 may lengthen a 2026–27 holiday purchase.
    const start = receipt.purchaseDate;
    const promo = inPromo(start) ? { kind: "ambiguity" } : null;
    const std = addDays(start, WINDOW_DAYS);
    const cites = ["AD-R02", "ADI2", "ADA1"];
    return {
      return: windowed(std, promo, asOf, cites, { requirements: ["AD-R02:receipt", "AD-R03:condition"] }),
      exchange: windowed(std, promo, asOf, cites, { requirements: ["AD-R02:store", "AD-R02:receipt", "AD-R03:condition"] }),
    };
  }
  return { return: onlineReturn(ctx, asOf), exchange: onlineExchange(ctx, item, asOf) };
}

export function evaluateAdidasReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date (YYYY-MM-DD)");
  const items = (receipt.items ?? []).map((item) => ({ id: item.id, name: item.name ?? "", ...evaluateAdidasItem(receipt, item, asOf) }));
  return { asOf, items };
}
