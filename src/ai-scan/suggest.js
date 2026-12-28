// #33: turn a validated AI scan result (server/ai-scan/schema.mjs) into the same suggestion shape the local scan's
// review uses (src/scan/review.js): { date: { status, value, raw }, items: [{ name }], hints }. Pure, no DOM.
// - The review's one date box takes the purchase date (in store) or the order date (online). If both are present
//   and differ, it is left blank ("conflict"), as the local scan does.
// - MS-8: an actual delivery date is only a hint; it is never filled in for the shopper.
// - D-32: a printed "Final Sale" label is passed on as a per-item suggestion, and the document type as where it was
//   bought. The shopper confirms both; the rules engines decide eligibility. Nothing here decides policy.
import { isoToDisplay } from "../date-mask.js";

export function aiSuggestions(result) {
  const { purchase, order, delivery } = result?.dates ?? {};
  let date;
  if (purchase && order && purchase.iso !== order.iso) date = { status: "conflict" };
  else if (purchase || order) { const d = purchase ?? order; date = { status: "found", value: d.iso, raw: d.source, kind: purchase ? "purchase" : "order" }; }
  else date = { status: "none" };
  const online = Boolean(order) || ["online_order", "delivery_notice"].includes(result?.documentType);
  return {
    date,
    items: (result?.items ?? []).map((i) => ({ ...(i.finalSale ? { name: i.name, finalSale: true, finalSaleSource: i.finalSaleSource } : { name: i.name }),
      ...(i.crop ? {crop:i.crop} : {}), ...(i.visual ? {visual:i.visual} : {}), ...(i.sku ? {sku:i.sku} : {}),
      ...(i.exchangeOnly ? { exchangeOnly: true, exchangeOnlySource: i.exchangeOnlySource } : {}),
      ...(i.labelConflict ? { labelConflict: i.labelConflict } : {}), ...(i.nameTooLong ? { nameTooLong: true } : {}),
      ...(i.pages?.length > 1 ? { pages: i.pages } : {}), ...(i.possibleRepeat ? { possibleRepeat: true } : {}) })),
    deliveredOn: delivery?.iso ?? null,
    pageCount: result?.pageCount ?? 1,
    unplacedLabels: result?.unplacedLabels ?? [],
    channel: online ? "online" : result?.documentType === "store_receipt" ? "in_store" : null,
    hints: {
      channel: online ? "online" : null,
      deliveryText: delivery ? `${isoToDisplay(delivery.iso)} ("${delivery.source}")` : null,
      store: result?.store?.name ?? null,
    },
  };
}

// The "what was read" text shown under the review, from the sources the model quoted.
export function aiSourceText(result) {
  const lines = [];
  if (result?.store) lines.push(`Store: ${result.store.name}${result.store.source ? ` (from "${result.store.source}")` : ""}`);
  for (const [k, label] of [["purchase", "Purchase date"], ["order", "Order date"], ["delivery", "Delivered"]]) {
    const d = result?.dates?.[k];
    if (d) lines.push(`${label}: ${isoToDisplay(d.iso)} (from "${d.source}")`);
  }
  for (const i of result?.items ?? []) lines.push(`Item: ${i.name}${i.finalSale ? ` (labelled "${i.finalSaleSource}")` : ""}${i.exchangeOnly ? ` (labelled "${i.exchangeOnlySource}")` : ""}${i.labelConflict ? ` (two labels: "${i.labelConflict.finalSaleSource}" and "${i.labelConflict.exchangeOnlySource}")` : ""}`);
  for (const l of result?.unplacedLabels ?? []) lines.push(`Label not tied to one item: "${l}"`);
  if (result?.dropped?.length) lines.push(`Left out by the checks: ${result.dropped.join("; ")}`);
  return lines.join("\n");
}
