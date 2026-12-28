// #33 / D-29: the one response format both providers must return, and the server-side validation that turns a
// model's answer into suggestions. Pure (no I/O). Anything missing, unsupported or ambiguous becomes null.
import { isIsoDate } from "../../src/engine.js";

export const DOCUMENT_TYPES = ["store_receipt", "online_order", "delivery_notice", "other", "unreadable"];
const DATE_KINDS = ["purchase", "order", "delivery"];
export const MAX_ITEMS = 20;

// Field list in one place; the two providers need different schema dialects.
const FIELDS = {
  document_type: { kind: "enum", values: DOCUMENT_TYPES },
  store_name: { kind: "nstring" },
  store_source_text: { kind: "nstring" },
  items: { kind: "items" },
  purchase_date: { kind: "nstring" }, purchase_date_source_text: { kind: "nstring" },
  order_date: { kind: "nstring" }, order_date_source_text: { kind: "nstring" },
  delivery_date: { kind: "nstring" }, delivery_date_source_text: { kind: "nstring" },
};
const REQUIRED = Object.keys(FIELDS);

// OpenAI Structured Outputs (strict): every field required, null via a type union, no extra properties.
export function openAiSchema() {
  const p = {};
  for (const [k, f] of Object.entries(FIELDS)) {
    if (f.kind === "enum") p[k] = { type: "string", enum: f.values };
    else if (f.kind === "nstring") p[k] = { type: ["string", "null"] };
    else p[k] = { type: "array", items: { type: "object", additionalProperties: false, required: ["printed_name", "final_sale_label", "exchange_only_label", "page", "row_detail", "visual_hint", "sku", "photo_box"],
      properties: { printed_name: { type: "string" }, final_sale_label: { type: ["string", "null"] }, exchange_only_label: { type: ["string", "null"] },
        page: { type: ["integer", "null"] }, photo_box: {type:["array","null"],items:{type:"integer"}}, visual_hint: {type:["string","null"]}, sku:{type:["string","null"]}, row_detail: { type: ["string", "null"] } } } };
  }
  return { type: "object", additionalProperties: false, required: REQUIRED, properties: p };
}

// Gemini responseSchema (OpenAPI 3.0 subset): "nullable" instead of type unions.
export function geminiSchema() {
  const p = {};
  for (const [k, f] of Object.entries(FIELDS)) {
    if (f.kind === "enum") p[k] = { type: "STRING", enum: f.values };
    else if (f.kind === "nstring") p[k] = { type: "STRING", nullable: true };
    else p[k] = { type: "ARRAY", items: { type: "OBJECT", properties: { printed_name: { type: "STRING" }, final_sale_label: { type: "STRING", nullable: true },
      exchange_only_label: { type: "STRING", nullable: true }, page: { type: "INTEGER", nullable: true }, photo_box:{type:"ARRAY",nullable:true,items:{type:"INTEGER"}}, visual_hint:{type:"STRING",nullable:true}, sku:{type:"STRING",nullable:true}, row_detail: { type: "STRING", nullable: true } },
      required: ["printed_name", "final_sale_label", "exchange_only_label", "page", "row_detail", "visual_hint", "sku", "photo_box"] } };
  }
  return { type: "OBJECT", properties: p, required: REQUIRED, propertyOrdering: REQUIRED };
}

// ---- date support check ------------------------------------------------------------------------------------
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const pad = (n) => String(n).padStart(2, "0");
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const fullYear = (y) => (String(y).length === 2 ? 2000 + Number(y) : Number(y));

// Every complete calendar date written in the text (U.S. month-first numeric, ISO, or with a month name).
// A date without a year is not complete, so it never counts as support.
export function datesInText(text) {
  const s = String(text ?? "");
  const out = new Set();
  for (const m of s.matchAll(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/g)) out.add(iso(m[1], +m[2], +m[3]));
  for (const m of s.matchAll(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/g)) out.add(iso(fullYear(m[3]), +m[1], +m[2]));
  const mon = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
  for (const m of s.matchAll(new RegExp(`\\b${mon}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, "gi"))) out.add(iso(m[3], MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, +m[2]));
  for (const m of s.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${mon},?\\s+(\\d{4})\\b`, "gi"))) out.add(iso(m[3], MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[1]));
  return [...out].filter(isIsoDate);
}

// Words that mean "not (yet) delivered": a shipping date or an estimate is never an actual delivery.
const NOT_DELIVERED = /\b(ship(?:ped|s|ping)?|dispatch(?:ed)?|estimat\w*|expect\w*|scheduled|arriv\w*|eta|get it by|delivery by|deliver(?:s|ing)? by|between|out for delivery|on its way|in transit|by\s+(?:mon|tue|wed|thu|fri|sat|sun))/i;

function checkDate(kind, value, source, today) {
  if (value == null || value === "") return { value: null };
  const v = String(value).trim();
  const src = typeof source === "string" ? source.trim().slice(0, 160) : "";
  if (!isIsoDate(v)) return { value: null, dropped: `${kind}: "${v}" is not a calendar date` };
  if (!src) return { value: null, dropped: `${kind}: no source text` };
  if (!datesInText(src).includes(v)) return { value: null, dropped: `${kind}: the source text doesn't show ${v} with a year` };
  if (v < "2000-01-01" || (today && v > today)) return { value: null, dropped: `${kind}: ${v} is out of range` };
  if (kind === "delivery" && (!/\bdelivered\b/i.test(src) || NOT_DELIVERED.test(src))) {
    return { value: null, dropped: "delivery: source is not an actual delivery (shipping or estimate)" };
  }
  return { value: { iso: v, source: src } };
}

// Lines that are never item names, even if a model returns them.
const NOT_ITEM = /^(sub\s*total|total|tax|sales tax|change|cash|visa|mastercard|amex|debit|credit|balance|tender|discount|savings|you saved|bag fee|thank you|receipt|store|order|ship(ping)?|delivery|qty|quantity)\b/i;

// PR #34: item-row clean-up, narrow on purpose (tests/features/item-cleanup.test.js).
// A row that is only a size ("SZ S", "Size: M", "SZ 10", "SZ M/L") is a detail line of the item above, not an item.
const SIZE_ONLY = /^(?:sz|size)\s*[:.#-]?\s*(?:xxs|xs|s|m|l|xl|xxl|xxxl|[1-6]x|one\s*size|os|\d{1,2}(?:\.5)?|\d{1,2}\s*[x/]\s*\d{1,2}|(?:xs|s|m|l|xl)\s*\/\s*(?:s|m|l|xl|xxl))$/i;
// A row that is only an attribute with a colon ("Color: Black", "Inseam: 30") is not an item either.
const ATTR_ONLY = /^(?:colou?r|inseam|length|size|sz)\s*:/i;
// A fit qualifier alone on a row is the wrapped end of the title above ("Suit Up Trouser" / "(Regular)").
const FIT_ONLY = /^\((?:regular|short|tall|long|petite|plus)\)$/i;
// Where copied attributes start after a title: a quantity mark ("× 1"; ASCII "x 1" only at the very end), a separator
// then an attribute word, "Qty 1", "Color:", "Size:", "Inseam 30".
const ATTR_START = [
  /\s*×\s*\d+\b/,
  /\s+x\s*\d+\s*$/i,
  // The receipt size abbreviation SZ copied onto the title line, at the very end ("AIRLIFT LEGGING SZ S"). "Size" in a
  // title ("Kids PJ Set Size 6") and SZ anywhere else are left alone.
  /\s+sz\s*[:.]?\s*(?:xxs|xs|s|m|l|xl|xxl|xxxl|[1-6]x|one\s*size|os|\d{1,2}(?:\.5)?|(?:xs|s|m|l|xl)\s*\/\s*(?:s|m|l|xl|xxl))\s*$/i,
  /\s*(?:[|·•;,/–—]|\s-\s)\s*(?:qty|quantity|colou?r|size|sz|inseam|length)\b/i,
  /\s+(?:qty|quantity)\s*[:#]?\s*\d/i,
  /\s+(?:colou?r|size|inseam|length)\s*:/i,
  /\s+inseam\s*\d/i,
];
// A wrapped title continues on the next line unless that line is a detail: an attribute, a quantity mark, a price, a
// bare number, or a variant line such as "Black / XS" or "Athletic Heather Grey / XS / Regular 30"" (color / size).
const LINE_IS_DETAIL = /^\s*(?:(?:qty|quantity|colou?r|size|sz|inseam|length)\b|×\s*\d|[$€£]\s*\d|\d+(?:[.,]\d{2})?\s*$|[^/]{1,40}\s\/\s(?:xxs|xs|s|m|l|xl|xxl|xxxl|[1-6]x|one size|os|\d{1,2}(?:\.5)?)\b)/i;
// PR #34: a per-item restriction label counts only if it is a short label containing the phrase ("FINAL SALE",
// "*EXCHANGE ONLY*", "Final Sale - No Returns"), not a policy sentence, a discount, or a price.
const FINAL_SALE = /\bfinal\s*sale\b/i, EXCHANGE_ONLY = /\bexchange\s*only\b/i;
const LABEL_ONLY_ROW = /^[^a-z0-9]*(?:final\s*sale|exchange\s*only)[^a-z0-9]*$/i;
function readLabel(value, phrase) {
  const text = typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  if (!text) return { ok: false, text: "" };
  return { ok: phrase.test(text) && text.length <= 40 && text.split(" ").length <= 6, text };
}
export const MAX_NAME = 80; // a longer name is kept, but the shopper must shorten it in review before Apply
// The product title only: wrapped title lines joined; copied quantity, color, size and inseam cut. Title words stay.
export function cleanItemName(text) {
  const title = [];
  for (const line of String(text).split(/\r?\n/)) { if (title.length && LINE_IS_DETAIL.test(line)) break; title.push(line); }
  const name = title.join(" ").replace(/\s+/g, " ").trim();
  let cut = name.length;
  for (const re of ATTR_START) { const m = re.exec(name); if (m && m.index > 0 && m.index < cut) cut = m.index; }
  const head = name.slice(0, cut).replace(/[\s|·•;,/–—-]+$/, "").trim();
  return /[a-z]{2}/i.test(head) ? head : name;
}

// → { ok: true, result } | { ok: false, error }. `today` (YYYY-MM-DD) rejects future dates.
export function validateScanResult(raw, { today } = {}) {
  let o = raw;
  if (typeof o === "string") { try { o = JSON.parse(o); } catch { return { ok: false, error: "not JSON" }; } }
  if (!o || typeof o !== "object" || Array.isArray(o)) return { ok: false, error: "not an object" };
  for (const k of REQUIRED) if (!(k in o)) return { ok: false, error: `missing field ${k}` };
  if (!DOCUMENT_TYPES.includes(o.document_type)) return { ok: false, error: "bad document_type" };
  if (!Array.isArray(o.items)) return { ok: false, error: "items is not a list" };

  const dropped = [];
  const storeName = typeof o.store_name === "string" ? o.store_name.replace(/\s+/g, " ").trim().slice(0, 60) : "";
  const store = storeName ? { name: storeName, source: typeof o.store_source_text === "string" ? o.store_source_text.trim().slice(0, 120) : null } : null;

  const items = [];
  const unplacedLabels = [];
  for (const it of o.items) {
    const name = typeof it?.printed_name === "string" ? cleanItemName(it.printed_name) : "";
    if (!name) continue;
    // A line that is only a label ("EXCHANGE ONLY") is not an item, and which item it belongs to isn't clear: report it
    // for review and mark nothing.
    if (LABEL_ONLY_ROW.test(name)) { unplacedLabels.push(name.slice(0, 40)); continue; }
    // D-32 / PR #34: printed "Final Sale" and "Exchange Only" labels for this line, copied as printed. Anything else
    // (null, "Sale", a discount, a crossed-out price, a policy sentence) is not a label. Both on one line = conflict.
    const fsL = readLabel(it?.final_sale_label, FINAL_SALE), eoL = readLabel(it?.exchange_only_label, EXCHANGE_ONLY);
    const conflict = fsL.ok && eoL.ok;
    const finalSale = fsL.ok && !conflict, exchangeOnly = eoL.ok && !conflict;
    const labelled = fsL.ok || eoL.ok;
    if (!/[a-z]/i.test(name)) { dropped.push(`item without letters: "${name.slice(0, 30)}"`); continue; } // codes, prices
    if (NOT_ITEM.test(name)) { dropped.push(`not an item: "${name.slice(0, 30)}"`); continue; }
    // A size or attribute row is dropped only if it has no Final Sale label of its own, so a label is never lost or moved.
    if (!labelled && SIZE_ONLY.test(name)) { dropped.push(`size line: "${name.slice(0, 30)}"`); continue; }
    if (!labelled && ATTR_ONLY.test(name)) { dropped.push(`detail line: "${name.slice(0, 30)}"`); continue; }
    const prev = items.at(-1);
    if (!labelled && FIT_ONLY.test(name) && prev && !prev.name.toLowerCase().endsWith(name.toLowerCase())) {
      prev.name = `${prev.name} ${name}`; // the wrapped end of the title above; its Final Sale status is unchanged
      if (prev.name.length > MAX_NAME) prev.nameTooLong = true;
      continue;
    }
    if (fsL.text && !fsL.ok) dropped.push(`not a Final Sale label: "${fsL.text.slice(0, 30)}"`);
    if (eoL.text && !eoL.ok) dropped.push(`not an Exchange Only label: "${eoL.text.slice(0, 30)}"`);
    const row = finalSale ? { name, finalSale: true, finalSaleSource: fsL.text } : { name, finalSale: false };
    const box = it.photo_box;
    if (Number.isSafeInteger(it.page) && it.page >= 1 && Array.isArray(box) && box.length === 4 &&
        box.every(n => Number.isInteger(n) && n >= 0 && n <= 1000) && box[2] > box[0] && box[3] > box[1]) {
      row.crop = {page: it.page, box};
    }
    if (typeof it.visual_hint === "string") row.visual = it.visual_hint.replace(/[^a-z -]/gi," ").trim().slice(0,80);
    if (typeof it.sku === "string" && /^[a-z0-9][a-z0-9._-]{1,45}$/i.test(it.sku)) row.sku = it.sku;
    if (exchangeOnly) { row.exchangeOnly = true; row.exchangeOnlySource = eoL.text; }
    if (conflict) row.labelConflict = { finalSaleSource: fsL.text, exchangeOnlySource: eoL.text }; // left Not confirmed
    if (name.length > MAX_NAME) { row.name = name.slice(0, 200); row.nameTooLong = true; } // the shopper shortens it in review
    // PR #34: which screenshot (page) the row is on, and its own short detail (size, color, price), for merging pages.
    const page = Number.isSafeInteger(it?.page) && it.page >= 1 ? it.page : 1;
    const detail = typeof it?.row_detail === "string" ? it.row_detail.toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim().slice(0, 80) : "";
    Object.defineProperties(row, { _page: { value: page }, _detail: { value: detail },
      _fs: { value: fsL.ok ? fsL.text : null }, _eo: { value: eoL.ok ? eoL.text : null } }); // not serialized
    items.push(row);
  }
  const { items: merged, pageCount } = mergePages(items);

  const dates = {};
  for (const kind of DATE_KINDS) {
    const r = checkDate(kind, o[`${kind}_date`], o[`${kind}_date_source_text`], today);
    dates[kind] = r.value;
    if (r.dropped) dropped.push(r.dropped);
  }
  const empty = !store && !merged.length && !dates.purchase && !dates.order && !dates.delivery;
  return { ok: true, result: { documentType: o.document_type, store, items: merged.slice(0, MAX_ITEMS), itemLimitReached: merged.length >= MAX_ITEMS, dates, empty, dropped, unplacedLabels, pageCount } };
}

// PR #34: several screenshots of one receipt. Where two screenshots overlap, the same row shows up at the end of one
// page and the start of the next. Those rows are merged only when the names match and their own details (size, color,
// price) match, so separate purchases that share a name stay separate. A same-name row at the boundary with no detail
// to compare is kept, marked possibleRepeat (the review leaves it unticked). Labels: a label seen on either copy is
// kept (it may be cut off on one screenshot); different labels on the two copies are a conflict (Not confirmed).
const normName = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function similar(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - m[a.length][b.length] / Math.max(a.length, b.length) >= 0.85;
}
const sameRow = (a, b) => normName(a.name) === normName(b.name) && a._detail && b._detail && similar(a._detail, b._detail);
function withLabels(row, fs, eo) {
  const out = { name: row.name, finalSale: false, ...(row.crop ? {crop:row.crop} : {}), ...(row.visual ? {visual:row.visual} : {}), ...(row.sku ? {sku:row.sku} : {}) };
  if (fs && eo) out.labelConflict = { finalSaleSource: fs, exchangeOnlySource: eo };
  else if (fs) Object.assign(out, { finalSale: true, finalSaleSource: fs });
  else if (eo) Object.assign(out, { exchangeOnly: true, exchangeOnlySource: eo });
  if (row.nameTooLong) out.nameTooLong = true;
  return out;
}
export function mergePages(rows) {
  const pageList = [...new Set(rows.map((r) => r._page))].sort((a, b) => a - b);
  if (pageList.length <= 1) return { items: rows.map((r) => withLabels(r, r._fs, r._eo)), pageCount: 1 };
  const out = []; // { row, fs, eo, pages, possibleRepeat }
  let prevPage = [];
  for (const p of pageList) {
    const page = rows.filter((r) => r._page === p);
    // The longest run at the end of the previous page that repeats at the start of this one.
    let k = Math.min(prevPage.length, page.length);
    for (; k > 0; k--) if (page.slice(0, k).every((r, i) => sameRow(prevPage[prevPage.length - k + i].row, r))) break;
    for (let i = 0; i < k; i++) {
      const m = prevPage[prevPage.length - k + i];
      m.fs ??= page[i]._fs; m.eo ??= page[i]._eo; m.pages.push(p);
      m.row.crop ||= page[i].crop; m.row.visual ||= page[i].visual; m.row.sku ||= page[i].sku;
    }
    const added = page.slice(k).map((r) => ({ row: r, fs: r._fs, eo: r._eo, pages: [p] }));
    if (k === 0 && added.length && prevPage.length) {
      const last = prevPage.at(-1).row, first = added[0].row;
      if (normName(last.name) === normName(first.name) && (!last._detail || !first._detail)) added[0].possibleRepeat = true;
    }
    out.push(...added);
    prevPage = out.filter((m) => m.pages.includes(p));
  }
  return { items: out.map((m) => ({ ...withLabels(m.row, m.fs, m.eo), pages: m.pages, ...(m.possibleRepeat ? { possibleRepeat: true } : {}) })), pageCount: pageList.length };
}
