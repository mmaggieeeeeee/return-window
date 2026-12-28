// #33: a test-only provider. Nothing leaves this computer and nothing is billed. It always returns the same
// fictional answer (or the fixture named by AI_SCAN_MOCK_FIXTURE), so the upload → review → form flow can be checked
// without a key. Enabled only with AI_SCAN_PROVIDER=mock, and labelled "Mock (test only)" in the page.
import { readFileSync } from "node:fs";

export const MOCK_ANSWER = {
  document_type: "store_receipt",
  store_name: "Gap", store_source_text: "GAP",
  items: [{ printed_name: "CREWNECK TEE", final_sale_label: null }, { printed_name: "SWEATER CLEARANCE", final_sale_label: "FINAL SALE" }],
  purchase_date: "2026-11-20", purchase_date_source_text: "DATE: 11/20/2026 14:22",
  order_date: null, order_date_source_text: null,
  delivery_date: null, delivery_date_source_text: null,
};

export function mockProvider({ fixture = null, delayMs = 400 } = {}) {
  const answer = fixture ? readFileSync(fixture, "utf8") : JSON.stringify(MOCK_ANSWER);
  return {
    id: "mock", label: "Mock (test only)", model: "mock",
    async scan({ signal }) {
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, delayMs);
        signal?.addEventListener("abort", () => { clearTimeout(t); reject(Object.assign(new Error("aborted"), { name: "AbortError" })); });
      });
      return { text: answer, usage: { inputTokens: 0, outputTokens: 0 } };
    },
  };
}
