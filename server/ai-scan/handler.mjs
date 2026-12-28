// #33 / D-29: the AI scan endpoint for the test server (scripts/serve.mjs).
//   GET  /api/ai-scan/status  → { enabled, provider label, model, reason?, limits }  (no secrets)
//   POST /api/ai-scan         → body: the image bytes (image/jpeg, image/png or image/webp), or (PR #34) JSON
//                               { images: [{ type, data (base64) }] }: screenshots of one receipt, in page order;
//                               Each screenshot is one scan of the daily allowance.
//                               → { ok: true, result, meta } | { ok: false, error: { code, message, retryAfter } }
// One call to the configured provider per request; no second model. The image is not stored. Logs carry no image,
// no model text, and no key: only time, a short tester hash, provider, model, outcome, latency, tokens and cost.
import { createHmac, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { validateScanResult } from "./schema.mjs";
import { UsageStore, Limiter } from "./limits.mjs";
import { costUsd } from "./pricing.mjs";
import { ScanError } from "./errors.mjs";
import { PROMPT_VERSION } from "./prompt.mjs";

const TYPES = { "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/webp": (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" };

const send = (res, status, obj, headers = {}) => {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(obj));
};
const fail = (res, e) => send(res, e.status ?? 502, { ok: false, error: { code: e.code, message: e.message, retryAfter: e.retryAfter ?? null } },
  e.retryAfter ? { "Retry-After": String(e.retryAfter) } : {});

async function readBody(req, limit) {
  const chunks = []; let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new ScanError("too_large", "The image is too large. Try a smaller photo or a screenshot.", { status: 413 });
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

export function createAiScanHandler(config, { fetchImpl = fetch, now = () => Date.now(), log = console.log, store } = {}) {
  const usage = store ?? new UsageStore(config.usageFile, { persist: true });
  const rateLimitSalt = randomBytes(32);
  const limiter = new Limiter(config, usage, now);

  return async function handle(req, res, path) {
    if (path === "/api/ai-scan/status") {
      if (req.method !== "GET") return send(res, 405, { ok: false, error: { code: "method", message: "Use GET." } });
      return send(res, 200, config.enabled
        ? { enabled: true, provider: config.provider.label, providerId: config.provider.id, model: config.provider.model, needsCode: false,
            remainingCalls: limiter.remaining().calls, maxImageBytes: config.maxImageBytes, promptVersion: PROMPT_VERSION,
            ...limiter.allowance(), maxImagesPerScan: config.maxImagesPerScan === undefined ? 5 : config.maxImagesPerScan }
        : { enabled: false, reason: config.reason });
    }
    if (path !== "/api/ai-scan") return send(res, 404, { ok: false, error: { code: "not_found", message: "Not found." } });
    if (req.method !== "POST") return send(res, 405, { ok: false, error: { code: "method", message: "Use POST." } });

    // Same-origin only: a page on another site can't spend this preview's budget.
    const origin = req.headers.origin;
    if (origin && origin !== `http://${req.headers.host}` && origin !== `https://${req.headers.host}`) {
      return fail(res, new ScanError("forbidden", "Requests from other sites aren't allowed.", { status: 403 }));
    }
    if (!config.enabled) return fail(res, new ScanError("disabled", config.reason ?? "AI scan isn't enabled on this preview.", { status: 503 }));
    const tester = createHmac("sha256", rateLimitSalt).update(req.socket?.remoteAddress ?? "local").digest("hex").slice(0, 16);

    const mime = String(req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    const maxImages = config.maxImagesPerScan === undefined ? 5 : config.maxImagesPerScan;
    let images; // [{ base64, mime }]
    if (mime === "application/json") {
      // A batch: base64 grows the bytes by a third, plus a little JSON.
      let raw;
      try { raw = await readBody(req, Math.min(64 * 1024 * 1024, Math.ceil(config.maxImageBytes * (maxImages ?? Infinity) * 1.4) + 4096)); } catch (e) { return fail(res, e); }
      let list;
      try { list = JSON.parse(raw.toString("utf8")).images; } catch { list = null; }
      if (!Array.isArray(list) || !list.length) return fail(res, new ScanError("unsupported_type", "Choose at least one JPEG, PNG or WebP screenshot.", { status: 400 }));
      if (maxImages !== null && list.length > maxImages) return fail(res, new ScanError("too_many_images", `Send at most ${maxImages} screenshots at a time.`, { status: 413 }));
      images = [];
      for (const x of list) {
        const t = String(x?.type ?? "").toLowerCase();
        const buf = typeof x?.data === "string" ? Buffer.from(x.data, "base64") : Buffer.alloc(0);
        if (!TYPES[t] || buf.length < 100 || !TYPES[t](buf)) return fail(res, new ScanError("unsupported_type", "One of the files isn't a readable JPEG, PNG or WebP image.", { status: 415 }));
        if (buf.length > config.maxImageBytes) return fail(res, new ScanError("too_large", "One of the images is too large. Try a smaller photo or a screenshot.", { status: 413 }));
        images.push({ base64: buf.toString("base64"), mime: t });
      }
    } else {
      if (!TYPES[mime]) return fail(res, new ScanError("unsupported_type", "Use a JPEG, PNG or WebP image.", { status: 415 }));
      const declared = Number(req.headers["content-length"] ?? 0);
      if (declared > config.maxImageBytes) return fail(res, new ScanError("too_large", "The image is too large. Try a smaller photo or a screenshot.", { status: 413 }));
      let body;
      try { body = await readBody(req, config.maxImageBytes); } catch (e) { return fail(res, e); }
      if (body.length < 100 || !TYPES[mime](body)) return fail(res, new ScanError("unsupported_type", "That file isn't a readable JPEG, PNG or WebP image.", { status: 415 }));
      images = [{ base64: body.toString("base64"), mime }];
    }
    const n = images.length;

    const blocked = limiter.check(tester, n);
    if (blocked) return fail(res, new ScanError(blocked.code, blocked.message, { status: blocked.status, retryAfter: blocked.retryAfter }));

    limiter.begin(tester, n);
    const started = now();
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), config.timeoutMs);
    let outcome = "ok", tokens = { inputTokens: 0, outputTokens: 0 }, cost = null;
    try {
      let answer;
      try {
        // More pages can list more items: allow more output, up to 4,096 tokens.
        const maxOutputTokens = Math.min(4096, config.maxOutputTokens + 512 * (n - 1));
        answer = await config.provider.scan({ images, imageBase64: images[0].base64, mime: images[0].mime, signal: ac.signal, maxOutputTokens, fetchImpl });
      } catch (e) {
        if (e?.name === "AbortError" || ac.signal.aborted) throw new ScanError("timeout", "The scan took too long. Try again, or enter the details by hand.", { status: 504 });
        if (e instanceof ScanError) throw e;
        throw new ScanError("provider_error", "The scan service couldn't be reached.", { status: 502 });
      }
      tokens = answer.usage ?? tokens;
      cost = config.providerId === "mock" ? 0 : costUsd(config.price, tokens);
      if (config.saveRawDir) {
        mkdirSync(config.saveRawDir, { recursive: true });
        writeFileSync(join(config.saveRawDir, `${new Date(started).toISOString().replace(/[:.]/g, "-")}-${config.provider.id}.json`), answer.text);
      }
      const today = new Date(now()).toISOString().slice(0, 10);
      const v = validateScanResult(answer.text, { today });
      if (!v.ok) throw new ScanError("malformed", "The scan service's answer couldn't be used. Try again, or enter the details by hand.", { status: 502 });
      send(res, 200, { ok: true, result: v.result,
        meta: { provider: config.provider.label, model: config.provider.model, latencyMs: now() - started, inputTokens: tokens.inputTokens, outputTokens: tokens.outputTokens, costUsd: cost,
          scansUsed: n, scansLeftToday: limiter.allowance().scansLeftToday } });
    } catch (e) {
      outcome = e.code ?? "error";
      if (e.detail?.usage) { tokens = e.detail.usage; cost = config.providerId === "mock" ? 0 : costUsd(config.price, tokens); }
      fail(res, e instanceof ScanError ? e : new ScanError("provider_error", "The scan failed.", { status: 502 }));
    } finally {
      clearTimeout(timer);
      limiter.end(cost, n);
      log(`${new Date(now()).toISOString()} ai-scan tester=${tester} provider=${config.provider.id} model=${config.provider.model} outcome=${outcome} ms=${now() - started} in=${tokens.inputTokens} out=${tokens.outputTokens} usd=${(cost ?? n * config.worstCaseUsd).toFixed(5)} scans=${n} today=${limiter.allowance().scansUsedToday}/${limiter.scansPerDay()} calls=${usage.data.calls}`);
    }
  };
}
