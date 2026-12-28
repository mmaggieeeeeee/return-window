// #8 / D-20: typed dates in two explicitly supported formats, parsed deliberately.
// Pure, no DOM. Invalid input is kept distinct from missing input.
import { isIsoDate } from "./engine.js";

export const DATE_FORMATS_LABEL = "MM/DD/YYYY or YYYY-MM-DD";

const ISO_TYPED = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;
const US_TYPED = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

// → { status: "ok", iso } | { status: "missing" } | { status: "invalid", reason }
export function parseDate(input) {
  const s = String(input ?? "").trim();
  if (!s) return { status: "missing" };
  let y, m, d;
  let match = s.match(ISO_TYPED);
  if (match) [, y, m, d] = match;
  else if ((match = s.match(US_TYPED))) [, m, d, y] = match;
  else return { status: "invalid", reason: "format" };
  const out = iso(y, Number(m), Number(d));
  if (Number(m) < 1 || Number(m) > 12) return { status: "invalid", reason: "month" };
  if (!isIsoDate(out)) return { status: "invalid", reason: "no_such_date" };
  return { status: "ok", iso: out };
}

export function invalidDateMessage(fieldLabel, input) {
  return `${fieldLabel}: "${String(input).trim()}" isn't a valid date. Use ${DATE_FORMATS_LABEL}.`;
}
