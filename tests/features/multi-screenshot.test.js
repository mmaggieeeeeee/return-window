// PR #34: several screenshots of one receipt or order in one scan. Allowance: 20 screenshot scans per day for the
// preview (each screenshot = one scan; a batch of 3 uses 3), checked before anything is sent. One provider call per
// batch, with the screenshots as pages; the server merges a row seen twice where screenshots overlap, keeps separate
// purchases that share a name, and leaves an unclear repeat unticked for review. Mocked providers only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { validateScanResult, openAiSchema, geminiSchema } from "../../server/ai-scan/schema.mjs";
import { PROMPT, PROMPT_VERSION } from "../../server/ai-scan/prompt.mjs";
import { buildGeminiRequest } from "../../server/ai-scan/providers/gemini.mjs";
import { buildOpenAiRequest } from "../../server/ai-scan/providers/openai.mjs";
import { loadConfig } from "../../server/ai-scan/config.mjs";
import { createAiScanHandler } from "../../server/ai-scan/handler.mjs";
import { UsageStore, Limiter } from "../../server/ai-scan/limits.mjs";
import { aiSuggestions } from "../../src/ai-scan/suggest.js";

const NOW = Date.parse("2026-12-01T19:30:00Z");
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)]);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(200, 2)]);
const b64 = (b) => b.toString("base64");

// ---- allowance ---------------------------------------------------------------------------------------------------
const limits = (over = {}) => ({ maxCalls: 300, budgetUsd: 5, worstCaseUsd: 0.00371, perTesterPerMinute: 4, maxInFlight: 2, scansPerDay: 20, ...over });

test("allowance: 20 screenshot scans a day, seeded from the usage already recorded today", () => {
  // The preview's real usage file on 2026-12-01: 18 single-screenshot calls on 11-30 and 9 today.
  const store = new UsageStore("x", { persist: false });
  store.data = { version: 1, calls: 27, reservedUsd: 0, spentUsd: 0.0318, byTesterDay: { "7657635f:2026-11-30": 18, "7657635f:2026-12-01": 9 } };
  const lim = new Limiter(limits(), store, () => NOW);
  assert.deepEqual(lim.allowance(), { scansPerDay: 20, scansUsedToday: 9, scansLeftToday: 11, resetsAt: "2026-12-02T00:00:00.000Z" });
  assert.equal(lim.check("7657635f", 11), null, "a batch that fits");
  const over = lim.check("7657635f", 12);
  assert.equal(over.code, "allowance");
  assert.match(over.message, /needs 12 scans.*11 left today/);
  lim.begin("7657635f", 3); lim.end(0.003, 3);
  assert.deepEqual([store.data.calls, lim.allowance().scansUsedToday, lim.allowance().scansLeftToday], [28, 12, 8], "one call, three scans");
  const tomorrow = new Limiter(limits(), store, () => Date.parse("2026-12-02T00:00:01Z"));
  assert.equal(tomorrow.allowance().scansLeftToday, 20);
});

// ---- endpoint: a batch of screenshots ---------------------------------------------------------------------------
function req(body, { type = "application/json", code = "abc" } = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
  const r = Readable.from([buf]); r.method = "POST"; r.url = "/api/ai-scan";
  r.headers = { host: "127.0.0.1:8095", "content-type": type, "content-length": String(buf.length) };
  return r;
}
function res() { const o = { status: 0, body: "" }; o.writeHead = (s) => { o.status = s; return o; }; o.end = (b) => { o.body = b ?? ""; o.json = b ? JSON.parse(b) : null; }; return o; }
function handler(over = {}, answer = { document_type: "store_receipt", store_name: "ALO", store_source_text: "ALO", items: [], purchase_date: null, purchase_date_source_text: null,
  order_date: null, order_date_source_text: null, delivery_date: null, delivery_date_source_text: null }) {
  const seen = [];
  const provider = { id: "gemini", label: "Google Gemini", model: "gemini-3.5-flash-lite", scan: async (a) => { seen.push(a); return { text: JSON.stringify(answer), usage: { inputTokens: 3000, outputTokens: 300 } }; } };
  const config = { enabled: true, providerId: "gemini", provider, price: { inputPerM: 0.3, outputPerM: 2.5 }, worstCaseUsd: 0.00371,
    maxCalls: 300, budgetUsd: 5, perTesterPerMinute: 4, perTesterPerDay: 20, scansPerDay: 20, maxImagesPerScan: 5, maxInFlight: 2, timeoutMs: 500,
    maxOutputTokens: 1024, maxImageBytes: 5000, saveRawDir: null, ...over };
  const store = new UsageStore("x", { persist: false });
  return { h: createAiScanHandler(config, { log: () => {}, store, now: () => NOW }), seen, store };
}
const post = async (h, body, opts) => { const r = res(); await h(req(body, opts), r, "/api/ai-scan"); return r; };
const status = async (h) => { const r = res(); const q = Readable.from([]); q.method = "GET"; q.headers = { host: "127.0.0.1:8095" }; await h(q, r, "/api/ai-scan/status"); return r.json; };

test("endpoint: three screenshots go in one provider call and use three scans", async () => {
  const { h, seen, store } = handler();
  const r = await post(h, { images: [{ type: "image/jpeg", data: b64(JPEG) }, { type: "image/png", data: b64(PNG) }, { type: "image/jpeg", data: b64(JPEG) }] });
  assert.equal(r.status, 200, r.body);
  assert.equal(seen.length, 1);
  assert.deepEqual(seen[0].images.map((i) => i.mime), ["image/jpeg", "image/png", "image/jpeg"]);
  assert.equal(store.data.calls, 1);
  assert.equal(r.json.meta.scansUsed, 3);
  assert.equal(r.json.meta.scansLeftToday, 17);
  const s = await status(h);
  assert.deepEqual([s.scansPerDay, s.scansLeftToday, s.maxImagesPerScan], [20, 17, 5]);
  // A single raw image (the earlier request shape) still works and uses one scan.
  const one = await post(h, JPEG, { type: "image/jpeg" });
  assert.equal(one.status, 200); assert.equal(one.json.meta.scansLeftToday, 16);
});

test("endpoint: a batch over today's allowance, too many images, or a non-image is refused before any provider call", async () => {
  const { h, seen, store } = handler();
  store.data.byTesterDay["other:2026-12-01"] = 19; // 1 left today, preview-wide
  const over = await post(h, { images: [{ type: "image/jpeg", data: b64(JPEG) }, { type: "image/jpeg", data: b64(JPEG) }] });
  assert.equal(over.status, 429); assert.equal(over.json.error.code, "allowance");
  assert.match(over.json.error.message, /needs 2 scans.*1 left today/);
  const exact = await post(h, { images: [{ type: "image/jpeg", data: b64(JPEG) }] });
  assert.equal(exact.status, 200, "a batch that uses exactly what's left is allowed");
  assert.equal((await post(h, { images: [{ type: "image/jpeg", data: b64(JPEG) }] })).json.error.code, "allowance", "0 left");
  const b = handler();
  const six = await post(b.h, { images: Array.from({ length: 6 }, () => ({ type: "image/jpeg", data: b64(JPEG) })) });
  assert.equal(six.json.error.code, "too_many_images");
  const fake = await post(b.h, { images: [{ type: "image/jpeg", data: b64(JPEG) }, { type: "image/png", data: b64(Buffer.alloc(300, 7)) }] });
  assert.equal(fake.json.error.code, "unsupported_type");
  assert.equal(seen.length, 1); assert.equal(b.seen.length, 0);
});

test("providers: one request carries every screenshot, in order", () => {
  const images = [{ base64: "AAA", mime: "image/jpeg" }, { base64: "BBB", mime: "image/png" }];
  const g = JSON.parse(buildGeminiRequest({ model: "m", apiKey: "k", images, maxOutputTokens: 1024 }).init.body);
  assert.deepEqual(g.contents[0].parts.slice(1).map((p) => p.inline_data.data), ["AAA", "BBB"]);
  const o = JSON.parse(buildOpenAiRequest({ model: "m", apiKey: "k", images, maxOutputTokens: 1024 }).init.body);
  assert.deepEqual(o.input[0].content.slice(1).map((p) => p.image_url), ["data:image/jpeg;base64,AAA", "data:image/png;base64,BBB"]);
});

test("config: screenshot counts are uncapped including with legacy daily settings", () => {
  const c = loadConfig({ AI_SCAN_PROVIDER: "mock" });
  assert.deepEqual([c.scansPerDay, c.maxImagesPerScan], [null, null]);
  assert.equal(loadConfig({ AI_SCAN_PROVIDER: "mock", AI_SCAN_SCANS_PER_DAY: "3" }).scansPerDay, null);
});

// ---- one review from several pages ----------------------------------------------------------------------------
const base = { document_type: "store_receipt", store_name: "ALO", store_source_text: "ALO", purchase_date: "2026-11-06", purchase_date_source_text: "DATE: 11/06/2026 15:20",
  order_date: null, order_date_source_text: null, delivery_date: null, delivery_date_source_text: null };
const it = (page, printed_name, row_detail = null, fs = null, eo = null) => ({ printed_name, final_sale_label: fs, exchange_only_label: eo, page, row_detail });
const scan = (items) => validateScanResult(JSON.stringify({ ...base, items }), { today: "2026-12-01" }).result;

test("pages: a row seen at the end of one screenshot and the start of the next is listed once", () => {
  const r = scan([it(1, "AIRBRUSH LEGGING", "SZ S 88.00", null, "EXCHANGE ONLY"), it(1, "ACCOLADE HOODIE", "SZ M 69.00", "FINAL SALE"),
    it(2, "ACCOLADE HOODIE", "SZ M 69.00", "FINAL SALE"), it(2, "RIBBED TANK", "SZ S 33.60"), it(3, "RIBBED TANK", "SZ S 33.60"), it(3, "AIRBRUSH LEGGING", "SZ M 64.00", "FINAL SALE")]);
  assert.deepEqual(r.items.map((i) => [i.name, i.finalSale, i.exchangeOnly === true]),
    [["AIRBRUSH LEGGING", false, true], ["ACCOLADE HOODIE", true, false], ["RIBBED TANK", false, false], ["AIRBRUSH LEGGING", true, false]]);
  assert.deepEqual(r.items.map((i) => i.pages), [[1], [1, 2], [2, 3], [3]]);
  assert.equal(r.pageCount, 3);
});

test("pages: separate purchases that share a name stay separate; a label cut off on one copy is kept from the other", () => {
  const r = scan([it(1, "AIRBRUSH LEGGING", "SZ S 88.00", null, "EXCHANGE ONLY"), it(1, "AIRBRUSH LEGGING", "SZ M 64.00"),
    it(2, "AIRBRUSH LEGGING", "SZ M 64.00", "FINAL SALE"), it(2, "AIRBRUSH LEGGING", "SZ L 64.00")]);
  // Page 1's last row and page 2's first row are the same line (same detail); the label was below the fold on page 1.
  assert.deepEqual(r.items.map((i) => [i.name, i.finalSale, i.exchangeOnly === true, i.pages]),
    [["AIRBRUSH LEGGING", false, true, [1]], ["AIRBRUSH LEGGING", true, false, [1, 2]], ["AIRBRUSH LEGGING", false, false, [2]]]);
});

test("pages: an unclear repeat (same name at the boundary, no detail to compare) is kept but left unticked for review", () => {
  const r = scan([it(1, "LOGO TEE"), it(1, "CREW SOCK"), it(2, "CREW SOCK"), it(2, "BEANIE")]);
  assert.deepEqual(r.items.map((i) => i.name), ["LOGO TEE", "CREW SOCK", "CREW SOCK", "BEANIE"]);
  assert.equal(r.items[2].possibleRepeat, true);
  assert.ok(!r.items[1].possibleRepeat);
  const s = aiSuggestions(r);
  assert.equal(s.items[2].possibleRepeat, true);
  // Conflicting labels on the two copies of one line: merged, left Not confirmed.
  const c = scan([it(1, "WARRIOR MAT", "88.00", "FINAL SALE"), it(2, "WARRIOR MAT", "88.00", null, "EXCHANGE ONLY")]);
  assert.equal(c.items.length, 1);
  assert.deepEqual([c.items[0].finalSale, c.items[0].exchangeOnly === true, c.items[0].labelConflict], [false, false, { finalSaleSource: "FINAL SALE", exchangeOnlySource: "EXCHANGE ONLY" }]);
});

test("pages: a single screenshot (or an answer without pages) is unchanged", () => {
  const r = scan([{ printed_name: "AIRLIFT LEGGING", final_sale_label: "FINAL SALE" }, { printed_name: "AIRLIFT LEGGING", final_sale_label: null }]);
  assert.deepEqual(r.items.map((i) => [i.name, i.finalSale]), [["AIRLIFT LEGGING", true], ["AIRLIFT LEGGING", false]]);
  assert.ok(r.items.every((i) => !i.possibleRepeat));
});

test("scan prompt treats the images as pages of one receipt; schema has page and row_detail", () => {
  assert.match(PROMPT_VERSION, /^p6-/);
  assert.match(PROMPT, /pages of the same receipt or order/);
  assert.match(PROMPT, /row_detail/);
  assert.deepEqual(openAiSchema().properties.items.items.required, ["printed_name", "final_sale_label", "exchange_only_label", "page", "row_detail", "visual_hint", "sku", "photo_box"]);
  assert.ok(geminiSchema().properties.items.items.properties.page);
});
