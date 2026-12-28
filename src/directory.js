// #8: U.S. store directory (D-17), policy-link display (D-19) and product search links (D-18).
// Pure, no DOM, no network: the store list is passed in (checked-in data/stores.json).

export const POLICY_STATUSES = ["verified", "needs_review", "unverified"];
export const CALCULATOR_VALUES = ["supported", "none"];

const norm = (s) => String(s ?? "").trim().toLowerCase();

export function searchStores(stores, query) {
  const typed = norm(query);
  const q = ({ "a&f": "abercrombie", "alo yoga": "alo", "abercrombie and fitch": "abercrombie" })[typed] ?? typed;
  if (!q) return [];
  // #12: exact name matches first, then names starting with the query, then other matches (stable).
  const rank = (s) => (norm(s.store) === q ? 0 : norm(s.store).startsWith(q) ? 1 : 2);
  return stores.filter((s) => norm(s.store).includes(q) || norm(s.id).includes(q))
    .map((s, i) => [s, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map(([s]) => s);
}

export const findStore = (stores, id) => stores.find((s) => s.id === id) ?? null;

export const hasCalculator = (store) => store?.calculator === "supported";

// D-19: only a verified URL is presented as the official policy link.
export const policyLink = (store) => (store?.policyUrlStatus === "verified" ? store.policyUrl : null);

// D-18: query = selected retailer + confirmed item name or SKU. Nothing else goes into the URL:
// only the name and sku fields are read, so order or transaction numbers are never sent.
// MS-7 v1 (default): the SKU is used when entered. MS-7 v2 (store.searchPrefers === "name",
// lululemon): the item name is used when entered; a SKU alone is a best-effort lookup.
export function searchTerm(store, { name = "", sku = "" } = {}) {
  const n = String(name || "").trim();
  const k = String(sku || "").trim();
  if (!store) return null;
  if (store.searchPrefers === "name") {
    if (n) return { term: n, kind: "name" };
    if (k) return { term: k, kind: "sku", bestEffort: true };
    return null;
  }
  if (k) return { term: k, kind: "sku" };
  if (n) return { term: n, kind: "name" };
  return null;
}

export function searchQuery(store, item) {
  const t = searchTerm(store, item);
  return t ? `${store.store} ${t.term}` : "";
}

export function searchUrl(store, item) {
  const q = searchQuery(store, item);
  if (!q || !store.searchUrlTemplate) return null;
  return store.searchUrlTemplate.replace("{q}", encodeURIComponent(q));
}

const onDomain = (url, domain) => {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === domain || u.hostname.endsWith(`.${domain}`));
  } catch { return false; }
};
const ISO = /^\d{4}-\d{2}-\d{2}$/;

// → list of problems (empty when the record is valid)
export function validateStore(s) {
  const p = [];
  for (const k of ["id", "store", "market", "officialDomain", "policyUrl", "policyUrlStatus", "calculator", "searchUrlTemplate"]) {
    if (typeof s?.[k] !== "string" || !s[k]) p.push(`${k} missing`);
  }
  if (p.length) return p;
  if (s.market !== "US") p.push("market must be US");
  if (!onDomain(s.policyUrl, s.officialDomain)) p.push("policyUrl not https on officialDomain");
  if (!POLICY_STATUSES.includes(s.policyUrlStatus)) p.push("bad policyUrlStatus");
  if (s.policyUrlStatus !== "unverified" && !ISO.test(s.checkedOn ?? "")) p.push("checkedOn required");
  if (!CALCULATOR_VALUES.includes(s.calculator)) p.push("bad calculator");
  if (s.calculator === "supported" && !s.rulesModule) p.push("rulesModule required");
  if (s.searchPrefers !== undefined && !["name", "sku"].includes(s.searchPrefers)) p.push("bad searchPrefers");
  if (!s.searchUrlTemplate.includes("{q}") || !onDomain(s.searchUrlTemplate.replace("{q}", "x"), s.officialDomain)) p.push("bad searchUrlTemplate");
  return p;
}

// Directory coverage and calculator coverage, reported separately (D-17).
export function coverage(stores) {
  return {
    directory: stores.length,
    policyVerified: stores.filter((s) => s.policyUrlStatus === "verified").length,
    policyNeedsReview: stores.filter((s) => s.policyUrlStatus === "needs_review").length,
    policyUnverified: stores.filter((s) => s.policyUrlStatus === "unverified").length,
    calculatorSupported: stores.filter(hasCalculator).length,
  };
}
