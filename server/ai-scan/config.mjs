// #33 / D-29: AI scan settings, read only from server environment variables (see .env.example).
// AI scan is OFF unless the selected live provider has a server-side key. Keys are never returned
// to the browser or written to logs; only a provider label and model name are.
import { MODELS, worstCaseCostUsd } from "./pricing.mjs";
import { geminiProvider } from "./providers/gemini.mjs";
import { openAiProvider } from "./providers/openai.mjs";
import { mockProvider } from "./providers/mock.mjs";

const num = (v, d) => (v === undefined || v === "" || Number.isNaN(Number(v)) ? d : Number(v));

export function loadConfig(env = process.env) {
  const providerId = (env.AI_SCAN_PROVIDER ?? "").trim().toLowerCase();
  const base = {
    enabled: false, reason: null, providerId: providerId || null,
    maxOutputTokens: Math.min(num(env.AI_SCAN_MAX_OUTPUT_TOKENS, 1024), 4096),
    timeoutMs: Math.min(num(env.AI_SCAN_TIMEOUT_MS, 30000), 120000),
    maxImageBytes: Math.min(num(env.AI_SCAN_MAX_IMAGE_BYTES, 6_000_000), 15_000_000),
    budgetUsd: num(env.AI_SCAN_BUDGET_USD, 5),
    maxCallsSetting: num(env.AI_SCAN_MAX_CALLS, 300),
    perTesterPerMinute: num(env.AI_SCAN_PER_TESTER_PER_MINUTE, 4),
    perTesterPerDay: null,
    // PR #34: screenshot scans per day for the whole preview (each screenshot = one scan), and screenshots per scan.
    scansPerDay: null,
    maxImagesPerScan: null,
    maxInFlight: num(env.AI_SCAN_MAX_IN_FLIGHT, 2),
    usageFile: env.AI_SCAN_USAGE_FILE || ".private/ai-scan-usage.json",
    saveRawDir: env.AI_SCAN_SAVE_RAW_DIR || null, // off by default; must be a git-ignored folder if used
  };
  const off = (reason) => ({ ...base, reason });
  if (!providerId) return off("Set AI_SCAN_PROVIDER in .env.local and restart to enable AI scan.");

  let provider, priceKey;
  if (providerId === "gemini") {
    if (!env.GEMINI_API_KEY) return off("AI scan is set to Gemini, but GEMINI_API_KEY isn't set on the server.");
    priceKey = env.GEMINI_MODEL || "gemini-3.5-flash-lite"; // 2.5 Flash-Lite refuses new projects (live check, 2026-11-30)
    provider = geminiProvider({ apiKey: env.GEMINI_API_KEY, model: priceKey });
  } else if (providerId === "openai") {
    if (!env.OPENAI_API_KEY) return off("AI scan is set to OpenAI, but OPENAI_API_KEY isn't set on the server.");
    priceKey = env.OPENAI_MODEL || "gpt-4.1-mini";
    provider = openAiProvider({ apiKey: env.OPENAI_API_KEY, model: priceKey });
  } else if (providerId === "mock") {
    provider = mockProvider({ fixture: env.AI_SCAN_MOCK_FIXTURE || null, delayMs: num(env.AI_SCAN_MOCK_DELAY_MS, 400) });
  } else {
    return off(`Unknown AI_SCAN_PROVIDER "${providerId.slice(0, 20)}" (use gemini, openai, or mock).`);
  }

  let price = { inputPerM: 0, outputPerM: 0 };
  if (providerId !== "mock") {
    const known = MODELS[priceKey];
    const envIn = num(env.AI_SCAN_PRICE_INPUT_PER_M, NaN), envOut = num(env.AI_SCAN_PRICE_OUTPUT_PER_M, NaN);
    if (known && known.provider === providerId) price = { inputPerM: known.inputPerM, outputPerM: known.outputPerM };
    else if (!Number.isNaN(envIn) && !Number.isNaN(envOut)) price = { inputPerM: envIn, outputPerM: envOut };
    else return off(`No price is known for model "${priceKey.slice(0, 40)}". Set AI_SCAN_PRICE_INPUT_PER_M and AI_SCAN_PRICE_OUTPUT_PER_M so the spend cap works.`);
  }
  const worstCase = providerId === "mock" ? 0 : worstCaseCostUsd(price, providerId, base.maxOutputTokens);
  // Conservative cap: never more calls than the budget covers at twice the worst-case cost of one call.
  const budgetCalls = worstCase > 0 ? Math.floor(base.budgetUsd / (2 * worstCase)) : Infinity;
  const maxCalls = Math.max(0, Math.min(base.maxCallsSetting, budgetCalls));
  return { ...base, enabled: true, reason: null, provider, price, worstCaseUsd: worstCase, maxCalls };
}
