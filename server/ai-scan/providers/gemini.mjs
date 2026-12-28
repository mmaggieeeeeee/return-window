// #33: Gemini adapter (REST generateContent, structured JSON output). One request per scan; no retries, no fallback model.
// Request shape from Google's Gemini API docs (inline image data, responseMimeType + responseSchema, maxOutputTokens).
// Not yet verified against the live API from this project (no key configured): see the PR and results record.
import { PROMPT } from "../prompt.mjs";
import { geminiSchema } from "../schema.mjs";
import { ScanError } from "../errors.mjs";

export const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

// images: [{ base64, mime }] in page order (PR #34); imageBase64 + mime is the single-image form.
export function buildGeminiRequest({ model, apiKey, imageBase64, mime, images, maxOutputTokens }) {
  const pages = images ?? [{ base64: imageBase64, mime }];
  const generationConfig = { temperature: 0, maxOutputTokens, responseMimeType: "application/json", responseSchema: geminiSchema() };
  // 2.5 Flash-Lite doesn't think by default; say so explicitly so thinking tokens can't eat the output cap.
  if (/^gemini-2\.5-flash-lite/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  return {
    url: `${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent`,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: PROMPT }, ...pages.map((p) => ({ inline_data: { mime_type: p.mime, data: p.base64 } }))] }],
        generationConfig,
      }),
    },
  };
}

// → { text, usage: { inputTokens, outputTokens } }; throws ScanError for blocked, truncated or empty answers.
export function parseGeminiResponse(json) {
  const usage = { inputTokens: json?.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: (json?.usageMetadata?.candidatesTokenCount ?? 0) + (json?.usageMetadata?.thoughtsTokenCount ?? 0) };
  if (json?.promptFeedback?.blockReason) throw new ScanError("blocked", "The provider declined to read this image.", { detail: { usage } });
  const c = json?.candidates?.[0];
  if (!c) throw new ScanError("empty", "The provider returned no answer.", { detail: { usage } });
  if (c.finishReason === "MAX_TOKENS") throw new ScanError("truncated", "The answer was cut off (output limit).", { detail: { usage } });
  if (c.finishReason && !["STOP", "FINISH_REASON_UNSPECIFIED"].includes(c.finishReason)) {
    throw new ScanError("blocked", `The provider stopped (${String(c.finishReason).slice(0, 30)}).`, { detail: { usage } });
  }
  const text = (c.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) throw new ScanError("empty", "The provider returned no answer.", { detail: { usage } });
  return { text, usage };
}

export function geminiProvider({ apiKey, model }) {
  return {
    id: "gemini", label: "Google Gemini", model,
    async scan({ imageBase64, mime, images, signal, maxOutputTokens, fetchImpl = fetch }) {
      const { url, init } = buildGeminiRequest({ model, apiKey, imageBase64, mime, images, maxOutputTokens });
      const res = await fetchImpl(url, { ...init, signal });
      const body = await res.text();
      if (!res.ok) {
        const retryAfter = res.headers?.get?.("retry-after") ?? null;
        if (res.status === 429) throw new ScanError("provider_busy", "The provider is rate-limiting this preview. Try again shortly.", { status: 429, retryAfter });
        throw new ScanError("provider_error", `The provider returned an error (HTTP ${res.status}).`, { status: 502, detail: { httpStatus: res.status } });
      }
      let json; try { json = JSON.parse(body); } catch { throw new ScanError("malformed", "The provider's answer wasn't JSON."); }
      return parseGeminiResponse(json);
    },
  };
}
