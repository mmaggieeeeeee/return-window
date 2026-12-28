// #33 / D-29: prices used for the server-side spend cap. Checked 2026-11-30 on the providers' own pages:
//   Gemini: aistudio.google.com/docs/pricing, /docs/models/gemini-2.5-flash-lite, /docs/models/gemini-3.5-flash-lite,
//           /docs/tokens ("Images ≤384 pixels in both dimensions count as 258 tokens. Larger images are tiled into
//           768x768 pixel tiles, each counting as 258 tokens.")
//   OpenAI: developers.openai.com/api/docs/models/gpt-4.1-mini, /api/docs/pricing, /api/docs/guides/images-vision
//           (32 px patches, gpt-4.1-mini multiplier 1.62, 2048 px max dimension, 6,144-patch budget)
// USD per 1M tokens, standard paid tier. An unknown model has no entry, so the server refuses to enable it unless
// prices are given in the environment (AI_SCAN_PRICE_INPUT_PER_M / AI_SCAN_PRICE_OUTPUT_PER_M).
export const PRICES_CHECKED = "2026-11-30";

export const MODELS = {
  "gemini-2.5-flash-lite": { provider: "gemini", inputPerM: 0.10, outputPerM: 0.40,
    note: "Not deprecated; Google limits the 2.5 family to projects that used it before. If a new project can't call it, set GEMINI_MODEL=gemini-3.5-flash-lite." },
  "gemini-3.5-flash-lite": { provider: "gemini", inputPerM: 0.30, outputPerM: 2.50, note: "Google's current Flash-Lite; recommended for new projects." },
  "gpt-4.1-mini": { provider: "openai", inputPerM: 0.40, outputPerM: 1.60,
    note: "Deprecated by OpenAI; callable until Jan 14, 2027 (gpt-4.1-mini-2025-04-14), replacement named gpt-6-luna." },
};

// Image tokens for a w×h image, per the providers' published rules.
export function imageTokens(provider, w, h) {
  if (provider === "gemini") {
    if (w <= 384 && h <= 384) return 258;
    return Math.ceil(w / 768) * Math.ceil(h / 768) * 258;
  }
  if (provider === "openai") {
    // gpt-4.1-mini: images over 2048 px are scaled down; 32 px patches (budget 6,144), × 1.62.
    const s = Math.min(1, 2048 / Math.max(w, h));
    let patches = Math.ceil((w * s) / 32) * Math.ceil((h * s) / 32);
    patches = Math.min(patches, 6144);
    return Math.ceil(patches * 1.62);
  }
  return 0;
}

// Worst case for one call: the largest image the client sends (2048 px long edge, square), the prompt, and the
// full output-token cap. Used to size the call cap before anything is sent.
export const PROMPT_TOKENS_ALLOWANCE = 1500;
export function worstCaseCostUsd(price, provider, maxOutputTokens) {
  const input = imageTokens(provider, 2048, 2048) + PROMPT_TOKENS_ALLOWANCE;
  return (input * price.inputPerM + maxOutputTokens * price.outputPerM) / 1e6;
}

export function costUsd(price, usage) {
  return ((usage.inputTokens ?? 0) * price.inputPerM + (usage.outputTokens ?? 0) * price.outputPerM) / 1e6;
}
