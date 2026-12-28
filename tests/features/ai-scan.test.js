// #33 / D-29: AI scan. Everything here is offline: providers are called through mocked fetch, never the network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { validateScanResult, datesInText, openAiSchema, geminiSchema } from "../../server/ai-scan/schema.mjs";
import { buildGeminiRequest, parseGeminiResponse, geminiProvider } from "../../server/ai-scan/providers/gemini.mjs";
import { buildOpenAiRequest, parseOpenAiResponse, openAiProvider } from "../../server/ai-scan/providers/openai.mjs";
import { MOCK_ANSWER } from "../../server/ai-scan/providers/mock.mjs";
import { loadConfig } from "../../server/ai-scan/config.mjs";
import { createAiScanHandler } from "../../server/ai-scan/handler.mjs";
import { UsageStore } from "../../server/ai-scan/limits.mjs";
import { imageTokens, worstCaseCostUsd, MODELS } from "../../server/ai-scan/pricing.mjs";
import { aiSuggestions, aiSourceText } from "../../src/ai-scan/suggest.js";
import { planOcrApply } from "../../src/scan/apply.js";
import { planFormMerge } from "../../src/scan/merge.js";
import { isoToDisplay } from "../../src/date-mask.js";

const TODAY = "2026-12-04";
const answer = (over = {}) => ({ ...MOCK_ANSWER, ...over });
const validate = (o) => validateScanResult(JSON.stringify(o), { today: TODAY });

// ---- validation ----------------------------------------------------------------------------------------------
test("a well-formed answer becomes suggestions with source text", () => {
  const v = validate(answer());
  assert.equal(v.ok, true);
  assert.deepEqual(v.result.dates.purchase, { iso: "2026-11-20", source: "DATE: 11/20/2026 14:22" });
  assert.deepEqual(v.result.items.map((i) => i.name), ["CREWNECK TEE", "SWEATER CLEARANCE"]);
  assert.equal(v.result.store.name, "Gap");
  assert.equal(v.result.empty, false);
});

test("malformed answers are rejected, not guessed at", () => {
  assert.equal(validateScanResult("not json").ok, false);
  assert.equal(validateScanResult("[]").ok, false);
  assert.equal(validateScanResult(JSON.stringify({ items: [] })).ok, false, "missing fields");
  assert.equal(validate(answer({ document_type: "receipt" })).ok, false, "unknown document type");
  assert.equal(validate(answer({ items: "TEE" })).ok, false, "items not a list");
});

test("a date needs a real calendar date AND a source text that shows it with a year", () => {
  const d = (over) => validate(answer(over)).result.dates.purchase;
  assert.equal(d({ purchase_date: "2026-02-30", purchase_date_source_text: "02/30/2026" }), null, "no such date");
  assert.equal(d({ purchase_date: "2026-12-02", purchase_date_source_text: null }), null, "no source");
  assert.equal(d({ purchase_date: "2026-12-02", purchase_date_source_text: "DATE: 12/03/2026" }), null, "source shows another date");
  assert.equal(d({ purchase_date: "2026-12-02", purchase_date_source_text: "Dec 2" }), null, "no year in the source");
  assert.equal(d({ purchase_date: "12/02/2026", purchase_date_source_text: "12/02/2026" }), null, "not ISO");
  assert.equal(d({ purchase_date: "2027-01-05", purchase_date_source_text: "01/05/2027" }), null, "future date");
  assert.deepEqual(d({ purchase_date: "2026-12-02", purchase_date_source_text: "Dec 2, 2026 6:41 PM" }), { iso: "2026-12-02", source: "Dec 2, 2026 6:41 PM" });
  assert.deepEqual(d({ purchase_date: "2026-12-02", purchase_date_source_text: "12/02/26 18:41" }), { iso: "2026-12-02", source: "12/02/26 18:41" });
});

test("delivery: only an actual delivery counts; shipped, estimated or expected dates are dropped", () => {
  const del = (src, date = "2026-11-28") => validate(answer({ delivery_date: date, delivery_date_source_text: src })).result.dates.delivery;
  assert.deepEqual(del("Delivered on Nov 28, 2026"), { iso: "2026-11-28", source: "Delivered on Nov 28, 2026" });
  assert.equal(del("Shipped Nov 28, 2026"), null);
  assert.equal(del("Estimated delivery: Nov 28, 2026"), null);
  assert.equal(del("Expected to arrive 11/28/2026"), null);
  assert.equal(del("Arrives by Fri, Nov 28, 2026"), null);
  assert.equal(del("Delivery by 11/28/2026"), null);
  assert.equal(del("Nov 28, 2026"), null, "no 'delivered' wording");
  const v = validate(answer({ delivery_date: "2026-11-28", delivery_date_source_text: "Shipped Nov 28, 2026" }));
  assert.ok(v.result.dropped.some((x) => /delivery/.test(x)));
});

test("items: printed names only; prices, totals, payment lines and codes without letters are left out", () => {
  const v = validate(answer({ items: [{ printed_name: "  CREWNECK   TEE " }, { printed_name: "TOTAL" }, { printed_name: "29.99" }, { printed_name: "000123456" },
    { printed_name: "VISA ****" }, { printed_name: "" }, { printed_name: "SKU 5551212 STRAIGHT JEANS" }] }));
  assert.deepEqual(v.result.items.map((i) => i.name), ["CREWNECK TEE", "SKU 5551212 STRAIGHT JEANS"]);
});

test("an answer with nothing usable is marked empty", () => {
  const v = validate({ document_type: "unreadable", store_name: null, store_source_text: null, items: [],
    purchase_date: null, purchase_date_source_text: null, order_date: null, order_date_source_text: null, delivery_date: null, delivery_date_source_text: null });
  assert.equal(v.ok, true);
  assert.equal(v.result.empty, true);
});

test("datesInText reads U.S. numeric, ISO and month-name dates, and needs a year", () => {
  assert.deepEqual(datesInText("Order placed: September 25, 2026"), ["2026-09-25"]);
  assert.deepEqual(datesInText("DATE 11/10/2026"), ["2026-11-10"]);
  assert.deepEqual(datesInText("2026-11-10"), ["2026-11-10"]);
  assert.deepEqual(datesInText("25 Sep 2026"), ["2026-09-25"]);
  assert.deepEqual(datesInText("Nov 10"), []);
  assert.deepEqual(datesInText("02/30/2026"), []);
});

test("both schema dialects list the same required fields", () => {
  assert.deepEqual(openAiSchema().required, geminiSchema().required);
  assert.equal(openAiSchema().additionalProperties, false);
  assert.deepEqual(openAiSchema().properties.purchase_date.type, ["string", "null"]);
  assert.equal(geminiSchema().properties.purchase_date.nullable, true);
});

// ---- adapters ------------------------------------------------------------------------------------------------
test("Gemini request: one call, key only in the header, image inline, JSON schema, output cap", () => {
  const { url, init } = buildGeminiRequest({ model: "gemini-2.5-flash-lite", apiKey: "KEY123", imageBase64: "QUJD", mime: "image/jpeg", maxOutputTokens: 1024 });
  assert.match(url, /\/models\/gemini-2\.5-flash-lite:generateContent$/);
  assert.equal(init.headers["x-goog-api-key"], "KEY123");
  assert.doesNotMatch(url + init.body, /KEY123/);
  const b = JSON.parse(init.body);
  assert.deepEqual(b.contents[0].parts[1], { inline_data: { mime_type: "image/jpeg", data: "QUJD" } });
  assert.equal(b.generationConfig.responseMimeType, "application/json");
  assert.equal(b.generationConfig.maxOutputTokens, 1024);
  assert.equal(b.generationConfig.temperature, 0);
  assert.deepEqual(b.generationConfig.thinkingConfig, { thinkingBudget: 0 });
  const later = JSON.parse(buildGeminiRequest({ model: "gemini-3.5-flash-lite", apiKey: "k", imageBase64: "x", mime: "image/png", maxOutputTokens: 512 }).init.body);
  assert.equal(later.generationConfig.thinkingConfig, undefined);
});

test("Gemini response parsing: text and usage; blocked, truncated and empty answers are errors", () => {
  const ok = parseGeminiResponse({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "{\"a\":1}" }] } }], usageMetadata: { promptTokenCount: 1800, candidatesTokenCount: 120 } });
  assert.deepEqual(ok, { text: "{\"a\":1}", usage: { inputTokens: 1800, outputTokens: 120 } });
  assert.throws(() => parseGeminiResponse({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: "{" }] } }] }), { code: "truncated" });
  assert.throws(() => parseGeminiResponse({ promptFeedback: { blockReason: "SAFETY" } }), { code: "blocked" });
  assert.throws(() => parseGeminiResponse({ candidates: [{ finishReason: "SAFETY" }] }), { code: "blocked" });
  assert.throws(() => parseGeminiResponse({ candidates: [] }), { code: "empty" });
  assert.throws(() => parseGeminiResponse({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "  " }] } }] }), { code: "empty" });
});

test("OpenAI request: Responses API, image as data URL, strict JSON schema, output cap, store false", () => {
  const { url, init } = buildOpenAiRequest({ model: "gpt-4.1-mini", apiKey: "sk-TEST", imageBase64: "QUJD", mime: "image/png", maxOutputTokens: 800 });
  assert.equal(url, "https://api.openai.com/v1/responses");
  assert.equal(init.headers.Authorization, "Bearer sk-TEST");
  assert.doesNotMatch(init.body, /sk-TEST/);
  const b = JSON.parse(init.body);
  assert.equal(b.model, "gpt-4.1-mini");
  assert.deepEqual(b.input[0].content[1], { type: "input_image", image_url: "data:image/png;base64,QUJD", detail: "high" });
  assert.equal(b.text.format.type, "json_schema");
  assert.equal(b.text.format.strict, true);
  assert.equal(b.max_output_tokens, 800);
  assert.equal(b.store, false);
});

test("OpenAI response parsing: text and usage; refusal, cut-off and empty answers are errors", () => {
  const ok = parseOpenAiResponse({ status: "completed", output: [{ type: "message", content: [{ type: "output_text", text: "{\"a\":1}" }] }], usage: { input_tokens: 3000, output_tokens: 150 } });
  assert.deepEqual(ok, { text: "{\"a\":1}", usage: { inputTokens: 3000, outputTokens: 150 } });
  assert.throws(() => parseOpenAiResponse({ status: "incomplete", incomplete_details: { reason: "max_output_tokens" } }), { code: "truncated" });
  assert.throws(() => parseOpenAiResponse({ status: "completed", output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] }), { code: "blocked" });
  assert.throws(() => parseOpenAiResponse({ status: "completed", output: [] }), { code: "empty" });
  assert.throws(() => parseOpenAiResponse({ status: "failed" }), { code: "provider_error" });
});

const fakeFetch = (status, body, headers = {}) => async () => ({ ok: status >= 200 && status < 300, status, text: async () => body, headers: { get: (k) => headers[k.toLowerCase()] ?? null } });
for (const [name, make] of [["Gemini", () => geminiProvider({ apiKey: "k", model: "gemini-2.5-flash-lite" })], ["OpenAI", () => openAiProvider({ apiKey: "k", model: "gpt-4.1-mini" })]]) {
  test(`${name} adapter: HTTP 429 → busy with Retry-After, HTTP 500 → provider error, non-JSON → malformed`, async () => {
    const p = make();
    const args = { imageBase64: "x", mime: "image/jpeg", maxOutputTokens: 10 };
    await assert.rejects(p.scan({ ...args, fetchImpl: fakeFetch(429, "{}", { "retry-after": "7" }) }), { code: "provider_busy", retryAfter: "7" });
    await assert.rejects(p.scan({ ...args, fetchImpl: fakeFetch(500, "oops") }), { code: "provider_error" });
    await assert.rejects(p.scan({ ...args, fetchImpl: fakeFetch(200, "<html>") }), { code: "malformed" });
  });
}

// ---- config and cost -----------------------------------------------------------------------------------------
test("AI scan stays off without live provider credentials and works without a shopper code", () => {
  assert.equal(loadConfig({}).enabled, false);
  assert.match(loadConfig({ AI_SCAN_PROVIDER: "gemini" }).reason, /GEMINI_API_KEY/);
  assert.equal(loadConfig({ AI_SCAN_PROVIDER: "openai", OPENAI_API_KEY: "k" }).enabled, true);
  assert.match(loadConfig({ AI_SCAN_PROVIDER: "gemini", GEMINI_API_KEY: "k", GEMINI_MODEL: "gemini-9-unknown" }).reason, /No price/);
  assert.match(loadConfig({ AI_SCAN_PROVIDER: "aws" }).reason, /Unknown/);
  const priced = loadConfig({ AI_SCAN_PROVIDER: "gemini", GEMINI_API_KEY: "k", GEMINI_MODEL: "gemini-9-unknown", AI_SCAN_PRICE_INPUT_PER_M: "1", AI_SCAN_PRICE_OUTPUT_PER_M: "2" });
  assert.equal(priced.enabled, true);
});

test("image tokens and the $5 call cap follow the published prices", () => {
  assert.equal(imageTokens("gemini", 300, 300), 258);
  assert.equal(imageTokens("gemini", 1200, 1600), 2 * 3 * 258);
  assert.equal(imageTokens("openai", 1024, 1024), Math.ceil(1024 * 1.62));
  assert.equal(imageTokens("openai", 4096, 4096), Math.ceil(4096 * 1.62), "scaled to 2048 first");
  for (const [model, env] of [["gemini-2.5-flash-lite", { AI_SCAN_PROVIDER: "gemini", GEMINI_API_KEY: "k", GEMINI_MODEL: "gemini-2.5-flash-lite" }],
    ["gemini-3.5-flash-lite", { AI_SCAN_PROVIDER: "gemini", GEMINI_API_KEY: "k", GEMINI_MODEL: "gemini-3.5-flash-lite" }],
    ["gpt-4.1-mini", { AI_SCAN_PROVIDER: "openai", OPENAI_API_KEY: "k" }]]) {
    const c = loadConfig({ ...env });
    const worst = worstCaseCostUsd(MODELS[model], MODELS[model].provider, 1024);
    assert.equal(c.worstCaseUsd, worst, model);
    assert.ok(c.maxCalls * c.worstCaseUsd <= 5 / 2 + 1e-9, `${model}: cap stays within half the budget`);
    assert.ok(c.maxCalls <= 300 && c.maxCalls > 0, model);
  }
});

// ---- endpoint ------------------------------------------------------------------------------------------------
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)]);
function req({ method = "POST", path = "/api/ai-scan", body = JPEG, type = "image/jpeg", origin, length } = {}) {
  const r = Readable.from(body ? [body] : []);
  r.method = method; r.url = path;
  r.headers = { host: "10.0.0.5:8090", "content-type": type, "content-length": String(length ?? body?.length ?? 0), ...(origin ? { origin } : {}) };
  return r;
}
function res() {
  const out = { status: 0, headers: {}, body: "" };
  out.writeHead = (s, h) => { out.status = s; out.headers = h ?? {}; return out; };
  out.end = (b) => { out.body = b ?? ""; out.json = b ? JSON.parse(b) : null; };
  return out;
}
function handlerWith(provider, over = {}) {
  const logs = [];
  const config = { enabled: true, providerId: provider.id, provider, price: { inputPerM: 0.1, outputPerM: 0.4 }, worstCaseUsd: 0.001,
    maxCalls: 100, budgetUsd: 5, perTesterPerMinute: 4, perTesterPerDay: 30, maxInFlight: 2, timeoutMs: 200, maxOutputTokens: 1024,
    maxImageBytes: 5000, saveRawDir: null, ...over };
  const store = new UsageStore("unused", { persist: false });
  const h = createAiScanHandler(config, { log: (l) => logs.push(l), store, now: () => Date.parse("2026-12-04T15:00:00Z") });
  return { h, logs, store, config };
}
const okProvider = (text = JSON.stringify(MOCK_ANSWER), usage = { inputTokens: 2000, outputTokens: 100 }) => ({ id: "gemini", label: "Google Gemini", model: "gemini-2.5-flash-lite", scan: async () => ({ text, usage }) });
const call = async (h, opts, path = opts?.path ?? "/api/ai-scan") => { const r = res(); await h(req(opts), r, path); return r; };

test("endpoint: a valid scan returns validated suggestions, tokens and cost; the log has no key, image or text", async () => {
  const { h, logs, store } = handlerWith(okProvider());
  const r = await call(h, {});
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.result.dates.purchase.iso, "2026-11-20");
  assert.equal(r.json.meta.inputTokens, 2000);
  assert.ok(Math.abs(r.json.meta.costUsd - (2000 * 0.1 + 100 * 0.4) / 1e6) < 1e-12);
  assert.equal(store.data.calls, 1);
  assert.equal(logs.length, 1);
  assert.doesNotMatch(logs[0], /abc|CREWNECK|11\/20|\/9j|base64/i);
  assert.match(logs[0], /outcome=ok/);
});

test("endpoint: status shows provider and model but no secrets; disabled preview explains why", async () => {
  const { h } = handlerWith(okProvider());
  const s = await call(h, { method: "GET", path: "/api/ai-scan/status", body: null });
  assert.equal(s.json.enabled, true);
  assert.equal(s.json.provider, "Google Gemini");
  assert.doesNotMatch(s.body, /abc|key/i);
  const off = createAiScanHandler({ ...loadConfig({}) }, { log: () => {}, store: new UsageStore("x", { persist: false }) });
  const r1 = res(); await off(req({ method: "GET", path: "/api/ai-scan/status", body: null }), r1, "/api/ai-scan/status");
  assert.deepEqual(r1.json, { enabled: false, reason: "Set AI_SCAN_PROVIDER in .env.local and restart to enable AI scan." });
  const r2 = res(); await off(req({}), r2, "/api/ai-scan");
  assert.equal(r2.status, 503); assert.equal(r2.json.error.code, "disabled");
});

test("endpoint: other-site origin, wrong type, fake image and oversize are refused before any provider call", async () => {
  let calls = 0;
  const { h, store } = handlerWith({ ...okProvider(), scan: async () => { calls++; return { text: "{}", usage: {} }; } });
  assert.equal((await call(h, { origin: "https://evil.example" })).status, 403);
  assert.equal((await call(h, { type: "application/pdf" })).json.error.code, "unsupported_type");
  assert.equal((await call(h, { body: Buffer.concat([Buffer.from("GIF89a"), Buffer.alloc(200)]) })).json.error.code, "unsupported_type");
  assert.equal((await call(h, { body: Buffer.alloc(6000, 0xff) })).status, 413);
  assert.equal((await call(h, { length: 999999 })).status, 413);
  assert.equal(calls, 0);
  assert.equal(store.data.calls, 0);
});

test("endpoint: per-tester minute limit, daily limit, and the preview-wide cap", async () => {
  const a = handlerWith(okProvider());
  for (let i = 0; i < 4; i++) assert.equal((await call(a.h, {})).status, 200);
  const limited = await call(a.h, {});
  assert.equal(limited.status, 429); assert.equal(limited.json.error.code, "rate_limited"); assert.ok(limited.json.error.retryAfter > 0);
  const b = handlerWith(okProvider(), { maxCalls: 2, perTesterPerMinute: 10 });
  await call(b.h, {}); await call(b.h, {});
  const capped = await call(b.h, {});
  assert.equal(capped.status, 503); assert.equal(capped.json.error.code, "cap_reached");
  const c = handlerWith(okProvider(), { perTesterPerMinute: 10, perTesterPerDay: 1 });
  await call(c.h, {});
  assert.equal((await call(c.h, {})).json.error.code, "rate_limited");
  // First call costs $0.00024 (its real usage); the next would need $0.00024 + $0.001 worst case > $0.0011.
  const d = handlerWith(okProvider(), { budgetUsd: 0.0011, worstCaseUsd: 0.001, perTesterPerMinute: 10 });
  assert.equal((await call(d.h, {})).status, 200);
  assert.ok(Math.abs(d.store.data.spentUsd - 0.00024) < 1e-12, "real usage is charged, not the worst case");
  assert.equal((await call(d.h, {})).json.error.code, "cap_reached", "spend so far plus one worst-case call would pass the budget");
});

test("endpoint: timeout → 504 and the worst-case cost is charged; malformed and failing answers → clear errors", async () => {
  const slow = { ...okProvider(), scan: ({ signal }) => new Promise((_, rej) => signal.addEventListener("abort", () => rej(Object.assign(new Error("aborted"), { name: "AbortError" })))) };
  const t = handlerWith(slow, { timeoutMs: 50 });
  const r = await call(t.h, {});
  assert.equal(r.status, 504); assert.equal(r.json.error.code, "timeout");
  assert.equal(t.store.data.spentUsd, 0.001);
  assert.equal(t.store.data.reservedUsd, 0);
  assert.equal((await call(handlerWith(okProvider("{not json")).h, {})).json.error.code, "malformed");
  assert.equal((await call(handlerWith(okProvider(JSON.stringify({ hello: 1 }))).h, {})).json.error.code, "malformed");
  const boom = { ...okProvider(), scan: async () => { throw new Error("socket hang up"); } };
  assert.equal((await call(handlerWith(boom).h, {})).json.error.code, "provider_error");
});

// ---- review → form -------------------------------------------------------------------------------------------
test("review suggestions: purchase or order date, conflicts left blank, delivery only as a hint", () => {
  const base = { documentType: "store_receipt", store: { name: "Gap" }, items: [{ name: "TEE" }], dates: { purchase: null, order: null, delivery: null } };
  assert.deepEqual(aiSuggestions({ ...base, dates: { ...base.dates, purchase: { iso: "2026-12-02", source: "12/02/2026" } } }).date,
    { status: "found", value: "2026-12-02", raw: "12/02/2026", kind: "purchase" });
  const online = aiSuggestions({ ...base, documentType: "online_order", dates: { purchase: null, order: { iso: "2026-09-25", source: "Order placed September 25, 2026" }, delivery: { iso: "2026-09-29", source: "Delivered Sep 29, 2026" } } });
  assert.equal(online.date.value, "2026-09-25");
  assert.equal(online.hints.channel, "online");
  assert.match(online.hints.deliveryText, /09\/29\/2026/);
  assert.equal(aiSuggestions({ ...base, dates: { purchase: { iso: "2026-12-02", source: "a" }, order: { iso: "2026-12-01", source: "b" }, delivery: null } }).date.status, "conflict");
  assert.equal(aiSuggestions(base).date.status, "none");
  assert.match(aiSourceText({ ...base, dropped: ["delivery: shipped"] }), /Left out by the checks/);
});

test("review → form: same date handling as typing; nothing typed is replaced without confirmation", () => {
  const s = aiSuggestions({ documentType: "store_receipt", store: null, items: [{ name: "CREWNECK TEE" }, { name: "SWIM TOP" }],
    dates: { purchase: { iso: "2026-12-02", source: "12/02/2026" }, order: null, delivery: null } });
  const plan = planOcrApply({ dateText: isoToDisplay(s.date.value), names: s.items.map((i) => i.name) });
  assert.deepEqual(plan, { ok: true, fields: { purchaseDate: "2026-12-02", orderDate: "2026-12-02" }, names: ["CREWNECK TEE", "SWIM TOP"], finalSale: [false, false], exchangeOnly: [false, false], channel: null });
  // Empty form: no conflicts; scanned values fill it.
  const empty = planFormMerge({ purchaseDate: "", orderDate: "", names: [] }, plan);
  assert.deepEqual(empty.conflicts, []);
  assert.deepEqual(empty.replace.names, ["CREWNECK TEE", "SWIM TOP"]);
  // Same date typed differently is not a conflict.
  assert.deepEqual(planFormMerge({ purchaseDate: "12/02/2026", orderDate: "", names: [] }, plan).conflicts, []);
  // Typed values that differ: the shopper is asked.
  const m = planFormMerge({ purchaseDate: "11/20/2026", orderDate: "", names: ["Denim jacket"] }, plan);
  assert.deepEqual(m.conflicts.map((c) => c.field), ["purchaseDate", "items"]);
  const rows = [{ name: "CREWNECK TEE", finalSale: false, exchangeOnly: false }, { name: "SWIM TOP", finalSale: false, exchangeOnly: false }];
  assert.deepEqual(m.keep, { purchaseDate: null, orderDate: "2026-12-02", names: ["Denim jacket", "CREWNECK TEE", "SWIM TOP"], added: rows });
  assert.deepEqual(m.replace, { purchaseDate: "2026-12-02", orderDate: "2026-12-02", names: ["CREWNECK TEE", "SWIM TOP"], items: rows });
  // An impossible date typed in the review is refused before anything changes.
  assert.deepEqual(planOcrApply({ dateText: "02/30/2026", names: [] }), { ok: false, error: "invalid_date" });
});

// ---- D-32: printed facts, rules decide ------------------------------------------------------------------------
test("D-32: only a printed 'Final Sale' label marks an item; other wording is not a label", () => {
  const v = validate(answer({ items: [
    { printed_name: "BeCalm Mid-Rise Straight-Leg Pant", final_sale_label: "Final Sale" },
    { printed_name: "Double-Knit High-Rise Pant", final_sale_label: "FINAL SALE" },
    { printed_name: "Logo Hoodie", final_sale_label: "Sale" },
    { printed_name: "Crew Socks", final_sale_label: null },
  ] }));
  assert.deepEqual(v.result.items, [
    { name: "BeCalm Mid-Rise Straight-Leg Pant", finalSale: true, finalSaleSource: "Final Sale" },
    { name: "Double-Knit High-Rise Pant", finalSale: true, finalSaleSource: "FINAL SALE" },
    { name: "Logo Hoodie", finalSale: false },
    { name: "Crew Socks", finalSale: false },
  ]);
  assert.ok(v.result.dropped.some((d) => /not a Final Sale label/.test(d)));
  assert.deepEqual(openAiSchema().properties.items.items.required, ["printed_name", "final_sale_label", "exchange_only_label", "page", "row_detail", "visual_hint", "sku", "photo_box"]);
});

test("D-32: an order screen with Final Sale labels → review → Apply plan → lululemon rules decide (the author's example)", async () => {
  const { evaluateLululemonItem } = await import("../../src/engine-lululemon.js");
  const v = validateScanResult(JSON.stringify({
    document_type: "online_order", store_name: "lululemon", store_source_text: "lululemon",
    items: [{ printed_name: "BeCalm Mid-Rise Straight-Leg Pant", final_sale_label: "Final Sale" }, { printed_name: "Double-Knit High-Rise Pant", final_sale_label: "Final Sale" }],
    purchase_date: null, purchase_date_source_text: null, order_date: "2026-11-10", order_date_source_text: "Order placed November 10, 2026",
    delivery_date: null, delivery_date_source_text: null }), { today: TODAY });
  const s = aiSuggestions(v.result);
  assert.equal(s.channel, "online");
  assert.deepEqual(s.items.map((i) => i.finalSale), [true, true]);
  const plan = planOcrApply({ dateText: isoToDisplay(s.date.value), names: s.items.map((i) => i.name), finalSale: s.items.map((i) => i.finalSale === true), channel: s.channel });
  assert.deepEqual(plan.finalSale, [true, true]);
  assert.equal(plan.channel, "online");
  // The shopper adds the delivery date, condition and tags, and answers membership; the engine decides.
  const receipt = { channel: "online", orderDate: plan.fields.orderDate, deliveryDate: "2026-11-14" };
  const item = { type: "general", finalSale: "yes", condition: "unworn", tags: "yes" };
  const nonMember = evaluateLululemonItem({ ...receipt, member: "no" }, item, TODAY);
  assert.deepEqual([nonMember.return.status, nonMember.return.reason.id, nonMember.exchange.status], ["not_eligible", "LU-R05", "not_eligible"]);
  const member = evaluateLululemonItem({ ...receipt, member: "yes" }, item, TODAY);
  assert.equal(member.return.status, "eligible");
  assert.ok(member.return.requirements.includes("LU-R09:return"));
});

test("D-32: the review's store/channel suggestions never come from anything but the image's document type", () => {
  const base = { store: null, items: [], dates: { purchase: null, order: null, delivery: null } };
  assert.equal(aiSuggestions({ ...base, documentType: "store_receipt" }).channel, "in_store");
  assert.equal(aiSuggestions({ ...base, documentType: "delivery_notice" }).channel, "online");
  assert.equal(aiSuggestions({ ...base, documentType: "other" }).channel, null);
  assert.equal(planOcrApply({ dateText: "", names: [], channel: "elsewhere" }).channel, null, "only in_store or online");
});

// ---- PR #34 evaluation round: a Final Sale tick stays on its own row; unticked stays unanswered -----------------
test("D-32: a Final Sale tick never carries over to a neighbouring item, even one with the same printed name", () => {
  // Two lines print the same name; FINAL SALE is printed under the second only.
  const v = validate(answer({ items: [
    { printed_name: "CREWNECK TEE", final_sale_label: null },
    { printed_name: "CREWNECK TEE", final_sale_label: "FINAL SALE" },
    { printed_name: "SWIM TOP", final_sale_label: null },
  ] }));
  const s = aiSuggestions(v.result);
  assert.deepEqual(s.items.map((i) => Boolean(i.finalSale)), [false, true, false]);
  const plan = planOcrApply({ dateText: "", names: s.items.map((i) => i.name), finalSale: s.items.map((i) => i.finalSale === true) });
  assert.deepEqual(plan.finalSale, [false, true, false]);
  assert.deepEqual(planFormMerge({ purchaseDate: "", orderDate: "", names: [] }, plan).replace.items,
    [{ name: "CREWNECK TEE", finalSale: false, exchangeOnly: false }, { name: "CREWNECK TEE", finalSale: true, exchangeOnly: false }, { name: "SWIM TOP", finalSale: false, exchangeOnly: false }]);
  // A blank review row is dropped without shifting the ticks of the rows after it.
  assert.deepEqual(planOcrApply({ dateText: "", names: ["A", "  ", "B"], finalSale: [false, true, true] }).finalSale, [false, true]);
  // "Keep mine": a typed item that shares a ticked row's name is left alone (no tick is moved onto it); new rows keep their own tick.
  const keep = planFormMerge({ purchaseDate: "", orderDate: "", names: ["crewneck tee"] }, plan).keep;
  assert.deepEqual(keep.added, [{ name: "SWIM TOP", finalSale: false, exchangeOnly: false }]);
});

test("D-32: an unticked review box never becomes a confirmed 'No'; the rules still ask (lululemon LI9, Gap)", async () => {
  const { evaluateLululemonItem } = await import("../../src/engine-lululemon.js");
  const plan = planOcrApply({ dateText: "11/10/2026", names: ["Align Wide-Leg Pant"], finalSale: [false] });
  assert.deepEqual(plan.finalSale, [false]); // false = "the scan didn't mark it", carried as no value; Apply sets nothing
  assert.equal(planOcrApply({ dateText: "", names: ["X"] }).finalSale[0], false, "missing tick = not marked, not 'no'");
  const receipt = { channel: "online", orderDate: "2026-11-10", deliveryDate: "2026-11-14", member: "no" };
  const unanswered = evaluateLululemonItem(receipt, { type: "general", finalSale: "", condition: "unworn", tags: "yes" }, TODAY);
  assert.equal(unanswered.return.status, "needs_confirmation");
  assert.deepEqual(unanswered.return.reason.fields, ["finalSale"]);
  assert.equal(unanswered.return.deadline, null);
  const answeredNo = evaluateLululemonItem(receipt, { type: "general", finalSale: "no", condition: "unworn", tags: "yes" }, TODAY);
  assert.equal(answeredNo.return.deadline, "2027-01-23", "only the shopper's own 'No' gives a deadline");
});
