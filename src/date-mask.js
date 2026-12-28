// #29 (PR #32 review): typed dates are shown as MM/DD/YYYY, and the slashes are inserted as you type.
// Pure, no DOM. parseDate (src/dates.js) still decides what a date means: "11/15/2026" → 2026-11-15, and an
// invalid or incomplete date is reported when the form is checked (D-20). This module only shapes the text.
export const DISPLAY_FORMAT = "MM/DD/YYYY";

const SEP = /[/\-.\s]/;
const ISO_FULL = /^\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\s*$/;
// While typing, "2026-11-1" must not be taken as complete: only convert once month and day have two digits.
const ISO_TYPED_DONE = /^\s*(\d{4})[-/.](\d{2})[-/.](\d{2})\s*$/;
const MAX = [2, 2, 4];
const pad = (s) => String(s).padStart(2, "0");

// "2026-11-15" → "11/15/2026"; anything that isn't a complete ISO date comes back unchanged.
export function isoToDisplay(value) {
  const m = String(value ?? "").match(ISO_FULL);
  return m ? `${pad(m[2])}/${pad(m[3])}/${m[1]}` : String(value ?? "");
}

// Format what is in the field after an edit. raw: the field's text; caret: where the cursor is in raw.
// → { value, caret } (caret in the new value).
// - Digits fill MM, then DD, then YYYY. A slash is added when the next part starts (so "11152026" → "11/15/2026",
//   and backspacing "11/" back to "11" never fights the user). Extra year digits are ignored.
// - A typed "/", "-", "." or space after a one-digit month or day moves on to the next part ("1/5/2026").
// - A complete ISO date (typed or pasted, "2026-11-15") becomes "11/15/2026". While the text can only be the start
//   of an ISO date (it begins with a number above 12 and has no "/"), it is left as typed until complete;
//   a one-digit ISO month or day ("2026-1-5") is completed when the field is left (normalizeDateInput).
export function formatDateInput(raw, caret = String(raw ?? "").length) {
  raw = String(raw ?? "");
  caret = Math.max(0, Math.min(caret ?? raw.length, raw.length));
  if (ISO_TYPED_DONE.test(raw)) { const v = isoToDisplay(raw); return { value: v, caret: v.length }; }
  const digits = raw.replace(/\D/g, "");
  if (!raw.includes("/") && digits.length >= 2 && Number(digits.slice(0, 2)) > 12) {
    // Start of an ISO date (YYYY-…). Keep digits and "-" only; an 8-digit YYYYMMDD also completes.
    if (/^\d{8}$/.test(raw.trim())) { const t = raw.trim(); const v = `${t.slice(4, 6)}/${t.slice(6, 8)}/${t.slice(0, 4)}`; return { value: v, caret: v.length }; }
    let value = "", c = 0;
    for (let k = 0; k < raw.length && value.length < 10; k++) {
      if (/[\d-]/.test(raw[k])) { value += raw[k]; if (k < caret) c++; }
    }
    return { value, caret: c };
  }
  let out = "", field = 0, caretOut = null;
  const len = [0, 0, 0];
  for (let k = 0; k < raw.length; k++) {
    if (k === caret) caretOut = out.length;
    const ch = raw[k];
    if (/\d/.test(ch)) {
      if (len[field] === MAX[field]) { if (field === 2) continue; field++; out += "/"; }
      out += ch; len[field]++;
    } else if (SEP.test(ch) && field < 2 && (len[field] > 0 || (field === 1 && /\d/.test(raw.slice(k + 1))))) {
      // A separator ends the current part. If the day was emptied in a mid-date edit ("11//2026"), keep the empty
      // slot so the year stays where it is.
      field++; out += "/";
    }
  }
  if (caretOut === null) caretOut = out.length;
  return { value: out, caret: caretOut };
}

// Backspace or Delete next to a slash. At the very end, Backspace removes just the trailing slash. In the middle,
// it removes the digit beyond the slash (deleting only the slash would put it straight back).
// Returns null when the browser's own edit is fine.
export function deleteAcrossSlash(value, start, end, forward = false) {
  value = String(value ?? "");
  if (start !== end) return null;
  if (!forward && start === value.length && value.endsWith("/")) return { raw: value.slice(0, -1), caret: start - 1 };
  if (!forward && start >= 2 && value[start - 1] === "/") return { raw: value.slice(0, start - 2) + value.slice(start - 1), caret: start - 2 };
  if (forward && value[start] === "/" && start + 1 < value.length) return { raw: value.slice(0, start + 1) + value.slice(start + 2), caret: start + 1 };
  return null;
}

// On leaving the field: a complete date with a one-digit month or day gets its leading zero ("1/5/2026" → "01/05/2026").
export function normalizeDateInput(value) {
  const s = String(value ?? "").trim();
  if (ISO_FULL.test(s)) return isoToDisplay(s);
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${pad(m[1])}/${pad(m[2])}/${m[3]}` : s;
}
