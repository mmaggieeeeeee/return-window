// Calendar export (#4). Pure functions, no DOM. RFC 5545 all-day event + one display alarm.
import { isIsoDate, addDays } from "./engine.js";

// Export only when this specific action is Eligible with a concrete date (not "any_time").
export function canExport(unit) {
  return unit?.status === "eligible" && isIsoDate(unit.deadline);
}

// D-43 (Hollister, Old Navy): a date labelled only as a lower bound ("at least") gets no calendar or email reminder.
export function canRemind(unit) {
  return canExport(unit) && !unit.atLeast;
}

// Why export is blocked, as a reason code the UI can explain (CAL-1–CAL-4).
export function exportBlockReason(unit) {
  if (canExport(unit)) return null;
  if (unit?.status === "eligible" && unit.deadline === "any_time") return "any_time";
  return unit?.status ?? "unknown";
}

const compact = (iso) => iso.replaceAll("-", "");

// RFC 5545 §3.3.11 text escaping.
export function escapeText(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// RFC 5545 §3.1: fold lines longer than 75 octets (UTF-8) with CRLF + space.
export function foldLine(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts = [];
  let cur = "", limit = 75;
  for (const ch of line) {
    if (enc.encode(cur + ch).length > limit) { parts.push(cur); cur = ch; limit = 74; } // continuation lines start with a space
    else cur += ch;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

export function utcStamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

// date: ISO deadline (the engine's). Alert fires one calendar day before the all-day event starts.
export function buildIcs({ uid, dtstamp, date, summary, description }) {
  if (!isIsoDate(date)) throw new Error("buildIcs needs an ISO date");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Return Window//AI 1010 project//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${compact(date)}`,
    `DTEND;VALUE=DATE:${compact(addDays(date, 1))}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(`Reminder: ${summary} (tomorrow)`)}`,
    "TRIGGER;RELATED=START:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

// Shared reminder wording for the store calculators that use one export path (author, 2026-12-06, round 2 of #43):
// a return is a "return" reminder whatever the refund type (full refund, merchandise credit, store confirms); an
// exchange stays an "exchange" reminder. dateText is the date as shown on the page.
// A Zara defect claim (D-46, ZA-R05) is neither: its reminder names the claim (defectClaim: true).
// An adidas online exchange in its drop-off phase (D-51) names the drop-off (dropOff: true).
export function reminderWording(action, itemName, dateText, { defectClaim = false, dropOff = false } = {}) {
  if (defectClaim) return { kind: "defect claim", button: `Download defect claim reminder (.ics): ${dateText}`, summary: `Submit a defect claim for ${itemName} by ${dateText}` };
  if (dropOff && action === "exchange") return { kind: "exchange drop-off", button: `Download exchange drop-off reminder (.ics): ${dateText}`, summary: `Drop off the exchange parcel for ${itemName} by ${dateText}` };
  const kind = action === "exchange" ? "exchange" : "return";
  const verb = kind === "exchange" ? "Exchange" : "Return";
  return { kind, button: `Download ${kind} reminder (.ics): ${dateText}`, summary: `${verb} ${itemName} by ${dateText}` };
}

// Email reminders carry only "return" or "exchange"; for a defect claim or an exchange drop-off the
// item line says what must be done by the date, in the same words as the calendar reminder.
export function reminderItemNote(action, { defectClaim = false, dropOff = false } = {}) {
  const { kind } = reminderWording(action, "", "", { defectClaim, dropOff });
  if (kind === "defect claim") return " (defect claim: submit it by this date)";
  if (kind === "exchange drop-off") return " (exchange drop-off: drop off the parcel by this date)";
  return "";
}

export function icsFilename(itemName, action, date) {
  const slug = String(itemName).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
  return `return-window-${slug}-${action}-${date}.ics`;
}
