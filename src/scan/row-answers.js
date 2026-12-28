// What "Apply scanned information" writes into one item row's store answers (D-32, D-33, #35). Pure, no DOM.
// Keyed by the form's field class. Fields not listed are left at their default:
// Gap, lululemon and A&F Final Sale start at "Choose…" (not confirmed); Nike's label question starts at "No". Vuori (D-60, VUI5) starts at "Choose…" too.
//   kept Final Sale tick  → "yes" in every store's Final Sale answer (A&F: AF-R07 / AFI6; Nike: NI3, the rules then ask);
//   kept Exchange Only    → Alo's item type only (no other store has that status);
//   neither (left/cleared) → not confirmed; Alo's item type is set to "Choose…" because it would otherwise default to
//                            "Clothing or accessories", which means not Final Sale (D-33).
// A row's answers come only from its own review row, never from another row with the same name.
export function rowAnswers({ finalSale = false, exchangeOnly = false } = {}) {
  if (finalSale) return { "f-rf-sale": "final", "f-qc-sale": "final", "f-finalSale": "yes", "f-luluFinalSale": "yes", "f-aloType": "final_sale", "f-afFinalSale": "yes", "f-nikeFinalSale": "yes", "f-hcoFinalSale": "yes", "f-onFinalSale": "yes", "f-jcFinalSale": "yes", "f-hmFinalSale": "yes", "f-lvFinalSale": "yes", "f-uaFinalSale": "yes", "f-aeFinalSale": "yes", "f-uqFinalSale": "yes", "f-adFinalSale": "yes", "f-gfFinalSale": "yes", "f-arPrice": "final", "f-vuFinalSale": "yes", "f-atFinalSale": "yes", "f-uoFinalSale": "yes", "f-fpFinalSale": "yes", "f-anFinalSale": "yes", "f-brFinalSale": "yes", "f-gsFinalSale": "yes", "f-evFinalSale": "yes", "f-landsFinalSale": "yes", "f-tnFinalSale": "yes", "f-thFinalSale": "yes" };
  if (exchangeOnly) return { "f-aloType": "exchange_only" };
  return { "f-aloType": "" };
}
