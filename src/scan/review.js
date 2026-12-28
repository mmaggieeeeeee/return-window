import { planOcrApply } from "./apply.js";

const el = (tag, attrs = {}, text) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };

// applySuggestions(plan, mode) → { needsConfirm: true, conflicts } | { applied: true, todo: [what the shopper still adds] }
// matchStore(name) → { label, current, use() } | null: the directory entry for a store name read from the image.
// currentStoreLabel() → the selected store's label (for the reminder).
export function createReview({ markStale, applySuggestions, matchStore = () => null, currentStoreLabel = () => "the selected store" }) {
  const panel = document.querySelector("#ocr-review");
  function close() { panel.hidden = true; panel.replaceChildren(); }
  async function show(files, {rawText, suggestions, status}) {
    close();
    const printed = suggestions.hints.store;
    const match = printed && matchStore(printed);
    if (!match?.current) {
      const dialog = el("dialog", {id:"store-mismatch","aria-label": "Receipt store reminder"});
      dialog.append(el("h2", {}, "A quick store reminder"),
        el("p", {}, printed ? "The receipt shows " + printed + ". You have " + currentStoreLabel() + " selected. Use the store where you bought these items for the right deadline." : "The store name isn’t clear in these screenshots. Take a moment to make sure " + currentStoreLabel() + " is the right store for this receipt."));
      if (match) {
        const change = el("button", {type:"button"}, "Switch to " + match.label);
        change.onclick = () => { match.use(); dialog.close("continue"); };
        dialog.append(change);
      }
      const keep = el("button", {type:"button"}, "Continue with " + currentStoreLabel());
      keep.onclick = () => dialog.close("continue");
      const cancel = el("button", {type:"button",class:"dialog-close","aria-label":"Cancel scan and close dialog"}, "×");
      cancel.onclick = () => dialog.close();
      dialog.append(keep,cancel);
      document.body.append(dialog);
      await new Promise(resolve => { dialog.onclose = resolve; dialog.showModal(); });
      dialog.remove();
      if (dialog.returnValue !== "continue") { status.textContent = "Scan cancelled."; return; }
    }
    const rows = suggestions.items.filter(item => !item.possibleRepeat);
    const plan = planOcrApply({dateText: suggestions.date.value, channel: suggestions.channel,
      names: rows.map(i => i.name), finalSale: rows.map(i => !!i.finalSale && !i.labelConflict),
      exchangeOnly: rows.map(i => !!i.exchangeOnly && !i.labelConflict)});
    if (suggestions.date.kind === "purchase") delete plan.fields.orderDate;
    if (suggestions.date.kind === "order") delete plan.fields.purchaseDate;
    plan.photoHints = rows.map(({visual,sku,thumbnail}) => ({visual,sku,thumbnail}));
    plan.deliveredOn = suggestions.deliveredOn;
    const result = applySuggestions(plan, "keep");
    status.textContent = "Receipt fields filled. You can edit them below. " + (result.todo ?? []).join("; ");
    const details = el("details");
    details.append(el("summary", {}, "See what the scanner read"), el("pre", {}, rawText));
    panel.append(details);
    panel.hidden = false;
  }
  return {show, close};
}
