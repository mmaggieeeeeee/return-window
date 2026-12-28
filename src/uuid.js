// #30: ids for reminder files (.ics UID) and Keep entries.
// crypto.randomUUID exists only in secure contexts (HTTPS or localhost). A phone on the same Wi-Fi loads the app
// over plain http from a LAN address, where it is missing and the reminder and Keep buttons failed.
// crypto.getRandomValues works in any context, so it builds an RFC 4122 version-4 UUID instead. Pure; no DOM.
export function newId(c = globalThis.crypto) {
  if (typeof c?.randomUUID === "function") return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // variant 10xx
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
