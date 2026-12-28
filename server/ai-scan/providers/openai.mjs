// #33: OpenAI adapter (Responses API, image input + Structured Outputs json_schema strict). One request per scan;
// no retries, no fallback model. store: false so the request isn't kept for later retrieval.
// Not yet verified against the live API from this project (no key configured): see the PR and results record.
import { PROMPT } from "../prompt.mjs";
import { openAiSchema } from "../schema.mjs";
import { ScanError } from "../errors.mjs";

export const OPENAI_ENDPOINT = "https://api.openai.com/v1/responses";

export function buildOpenAiRequest({ model, apiKey, imageBase64, mime, images, maxOutputTokens }) {
  const pages = images ?? [{ base64: imageBase64, mime }];
  return {
    url: OPENAI_ENDPOINT,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        input: [{ role: "user", content: [
          { type: "input_text", text: PROMPT },
          ...pages.map((p) => ({ type: "input_image", image_url: `data:${p.mime};base64,${p.base64}`, detail: "high" })),
        ] }],
        text: { format: { type: "json_schema", name: "receipt_scan", strict: true, schema: openAiSchema() } },
        max_output_tokens: maxOutputTokens,
        temperature: 0,
        store: false,
      }),
    },
  };
}

export function parseOpenAiResponse(json) {
  const usage = { inputTokens: json?.usage?.input_tokens ?? 0, outputTokens: json?.usage?.output_tokens ?? 0 };
  if (json?.status === "incomplete") {
    const reason = json?.incomplete_details?.reason;
    if (reason === "max_output_tokens") throw new ScanError("truncated", "The answer was cut off (output limit).", { detail: { usage } });
    throw new ScanError("blocked", `The provider stopped (${String(reason ?? "incomplete").slice(0, 30)}).`, { detail: { usage } });
  }
  if (json?.status && json.status !== "completed") throw new ScanError("provider_error", `The provider returned status ${String(json.status).slice(0, 20)}.`, { detail: { usage } });
  let text = "";
  for (const item of json?.output ?? []) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) {
      if (c.type === "refusal") throw new ScanError("blocked", "The provider declined to read this image.", { detail: { usage } });
      if (c.type === "output_text") text += c.text ?? "";
    }
  }
  text = text.trim();
  if (!text) throw new ScanError("empty", "The provider returned no answer.", { detail: { usage } });
  return { text, usage };
}

export function openAiProvider({ apiKey, model }) {
  return {
    id: "openai", label: "OpenAI", model,
    async scan({ imageBase64, mime, images, signal, maxOutputTokens, fetchImpl = fetch }) {
      const { url, init } = buildOpenAiRequest({ model, apiKey, imageBase64, mime, images, maxOutputTokens });
      const res = await fetchImpl(url, { ...init, signal });
      const body = await res.text();
      if (!res.ok) {
        const retryAfter = res.headers?.get?.("retry-after") ?? null;
        if (res.status === 429) throw new ScanError("provider_busy", "The provider is rate-limiting this preview. Try again shortly.", { status: 429, retryAfter });
        throw new ScanError("provider_error", `The provider returned an error (HTTP ${res.status}).`, { status: 502, detail: { httpStatus: res.status } });
      }
      let json; try { json = JSON.parse(body); } catch { throw new ScanError("malformed", "The provider's answer wasn't JSON."); }
      return parseOpenAiResponse(json);
    },
  };
}
