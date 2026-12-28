// #8 (MS-8): what OCR Apply may write into the form. Pure.
// Only the purchase date and order date (as ISO) and item names. Never the delivery date.
import { parseDate } from "../dates.js";

// #33 / D-32: also passes on which items the shopper kept marked Final Sale, and where it was bought (if known).
// finalSale[i] belongs to names[i] (the review row), never to an item that only shares its name: two lines with the
// same printed name can differ, and a tick must not carry over to a neighbouring item. Unticked = false = "not marked by
// the scan", which Apply leaves unanswered in the form (it never becomes a "No").
// PR #34: exchangeOnly[i] likewise (Alo "Exchange Only"). A row ticked both ways is refused: the shopper picks one.
export function planOcrApply({ dateText = "", names = [], finalSale = [], exchangeOnly = [], channel = null } = {}) {
  const d = parseDate(dateText);
  if (d.status === "invalid") return { ok: false, error: "invalid_date" };
  const both = names.findIndex((n, i) => String(n).trim() && finalSale[i] === true && exchangeOnly[i] === true);
  if (both >= 0) return { ok: false, error: "both_labels", index: both };
  const fields = d.status === "ok" ? { purchaseDate: d.iso, orderDate: d.iso } : {};
  const rows = names.map((n, i) => ({ name: String(n).trim(), finalSale: finalSale[i] === true, exchangeOnly: exchangeOnly[i] === true })).filter((r) => r.name);
  return { ok: true, fields, names: rows.map((r) => r.name), finalSale: rows.map((r) => r.finalSale), exchangeOnly: rows.map((r) => r.exchangeOnly),
    channel: ["in_store", "online"].includes(channel) ? channel : null };
}
