// #33: what Apply does to entries the shopper already typed. Pure, no DOM.
// current: { purchaseDate, orderDate, names } as shown in the form (dates as typed, names non-empty only).
// plan: planOcrApply's { fields: { purchaseDate?, orderDate? } (ISO), names }.
// → { conflicts: [{ field, current, incoming }], replace: {...}, keep: {...} }
//   replace: scanned values win (items replace the item list);
//   keep:    typed values win; scanned values only fill empty dates, and scanned items are added after typed ones.
//            Typed item rows are left exactly as they are (their answers too); only the new rows are added.
// items (replace) / added (keep): [{ name, finalSale }] in review order, so a Final Sale tick stays on its own row.
import { parseDate } from "../dates.js";

const isoOf = (v) => { const p = parseDate(v); return p.status === "ok" ? p.iso : null; };
const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

export function planFormMerge(current, plan) {
  const conflicts = [];
  const fields = plan.fields ?? {};
  for (const f of ["purchaseDate", "orderDate"]) {
    const cur = String(current[f] ?? "").trim();
    if (fields[f] && cur && isoOf(cur) !== fields[f]) conflicts.push({ field: f, current: cur, incoming: fields[f] });
  }
  const typed = (current.names ?? []).map((n) => String(n).trim()).filter(Boolean);
  const incoming = plan.names ?? [];
  const sameItems = typed.length === incoming.length && typed.every((n, i) => norm(n) === norm(incoming[i]));
  if (typed.length && incoming.length && !sameItems) conflicts.push({ field: "items", current: typed, incoming });

  const rows = incoming.map((name, i) => ({ name, ...plan.photoHints?.[i], finalSale: plan.finalSale?.[i] === true, exchangeOnly: plan.exchangeOnly?.[i] === true }));
  const replace = { purchaseDate: fields.purchaseDate ?? null, orderDate: fields.orderDate ?? null, names: incoming.length ? incoming : null,
    items: incoming.length ? rows : null };
  const have = new Set(typed.map(norm));
  const added = rows.filter((r) => !have.has(norm(r.name)));
  const keep = {
    purchaseDate: !String(current.purchaseDate ?? "").trim() ? fields.purchaseDate ?? null : null,
    orderDate: !String(current.orderDate ?? "").trim() ? fields.orderDate ?? null : null,
    names: incoming.length ? [...typed, ...added.map((r) => r.name)] : null,
    added: incoming.length ? added : null,
  };
  return { conflicts, replace, keep };
}
