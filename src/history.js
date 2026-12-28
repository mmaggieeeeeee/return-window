// Keep history (#4). Stores a minimal item summary in the browser's localStorage.
// Pure apart from the storage object passed in (so Node tests can use a fake).
import { isIsoDate } from "./engine.js";

export const HISTORY_KEY = "returnWindow.history.v1";
export const HISTORY_FIELDS = ["id", "store", "itemName", "dateLabel", "date", "decision", "savedOn",
  // #8: directory-only purchases (no deadline is ever stored)
  "storeId", "sku", "deliveryDate", "policyUrl", "note"];
export const NO_DEADLINE_NOTE = "No deadline calculated";

// Only these fields are saved: no price, payment, order number, or other receipt details.
// #24: `store` names the calculator store (default Gap, so existing callers are unchanged).
export function makeKeepEntry(receipt, item, savedOn, id, store = "Gap") {
  const online = receipt.channel === "online_gap";
  const date = online ? receipt.deliveryDate : receipt.purchaseDate;
  return {
    id,
    store,
    itemName: String(item.name ?? "").slice(0, 80),
    dateLabel: online ? "Delivered" : "Purchased",
    date: isIsoDate(date) ? date : null,
    decision: "Keep",
    savedOn,
  };
}

// #8 (D-17): a purchase from a store without supported rules. Only entered values are kept.
export function makeDirectoryEntry(store, receipt, item, savedOn, id, policyUrl = null) {
  const online = receipt.channel === "online";
  const date = online ? receipt.orderDate : receipt.purchaseDate;
  return {
    id,
    store: store.store,
    storeId: store.id,
    itemName: String(item.name ?? "").slice(0, 80),
    sku: item.sku ? String(item.sku).slice(0, 40) : null,
    dateLabel: online ? "Ordered" : "Purchased",
    date: date ?? null,
    deliveryDate: online ? (receipt.deliveryDate ?? null) : null,
    policyUrl,
    decision: "Keep",
    note: NO_DEADLINE_NOTE,
    savedOn,
  };
}

// MS-9: dates are stored only as valid ISO dates or null; anything else is refused.
const dateOk = (v) => v == null || isIsoDate(v);

export function loadHistory(storage) {
  try {
    const raw = storage.getItem(HISTORY_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((e) => e && typeof e.id === "string") : [];
  } catch {
    return [];
  }
}

function write(storage, list) {
  try {
    storage.setItem(HISTORY_KEY, JSON.stringify(list));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err?.message ?? err) };
  }
}

export function saveEntry(storage, entry) {
  if (!dateOk(entry?.date) || !dateOk(entry?.deliveryDate)) return { ok: false, error: "invalid date" };
  const clean = Object.fromEntries(HISTORY_FIELDS.map((k) => [k, entry[k] ?? null]));
  return write(storage, [clean, ...loadHistory(storage)]);
}

export function deleteEntry(storage, id) {
  return write(storage, loadHistory(storage).filter((e) => e.id !== id));
}

export function clearHistory(storage) {
  try { storage.removeItem(HISTORY_KEY); return { ok: true }; }
  catch (err) { return { ok: false, error: String(err?.message ?? err) }; }
}
