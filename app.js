import {categories as round9, evaluateReceipt as evaluateRound9, onlineFields as round9Fields} from "./src/engine-round9.js";
import {categories as round8, evaluateReceipt as evaluateRound8, onlineFields as round8Fields, shippingStores} from "./src/engine-round8.js";
import {categories as round7, evaluateReceipt as evaluateRound7} from "./src/engine-round7.js";
import {categories as round6} from "./src/round6-options.js";
import {evaluateReceipt as evaluateRound6} from "./src/engine-round6.js";
import {policies as previousRound, evaluateReceipt as evaluateRound5} from "./src/engine-round5.js";
import { evaluateBeanReceipt } from "./src/engine-ll-bean.js";
import * as BEAN from "./src/rules/ll-bean.js";
import { reminderButton } from "./src/accounts.js";
import { photoControl } from "./src/product-photo.js";
import { addFieldHelp } from "./src/field-help.js";
// UI: manual entry → per-item results (#1), per-item actions: .ics export and Keep history (#4).
// Manual calculations run locally. Optional services depend on the selected edition.
import { evaluateReceipt, isIsoDate, addDays } from "./src/engine.js";
import {
  POLICY_URL, HOWTO_URL, POLICY_VERIFIED, REQUIREMENTS, REASONS, NOT_SUPPORTED,
  FIELD_LABELS, A1_LABEL, I1_LABEL, STORE_DECIDES, NON_MEMBER, CLOSED_NO_DATE, DATE_CONFLICTS,
} from "./src/rules/gap.js";
import { canExport, canRemind, exportBlockReason, buildIcs, icsFilename, utcStamp, reminderWording, reminderItemNote } from "./src/ics.js";
import { makeKeepEntry, makeDirectoryEntry, loadHistory, saveEntry, deleteEntry, clearHistory } from "./src/history.js";
import { createReview } from "./src/scan/review.js";
import { setupAiScan } from "./src/ai-scan/ui.js";
import { planFormMerge } from "./src/scan/merge.js";
import { newId } from "./src/uuid.js";
import { rowAnswers } from "./src/scan/row-answers.js";
import { formatDateInput, deleteAcrossSlash, normalizeDateInput, isoToDisplay } from "./src/date-mask.js";
import { parseDate, invalidDateMessage } from "./src/dates.js";
import { searchStores, findStore, hasCalculator, policyLink, searchUrl, searchTerm } from "./src/directory.js";
import storeData from "./data/stores.json" with { type: "json" };
import { evaluateLululemonReceipt } from "./src/engine-lululemon.js";
import * as LU from "./src/rules/lululemon.js";
import { evaluateAloReceipt } from "./src/engine-alo.js";
import * as ALO from "./src/rules/alo.js";
import { evaluateAbercrombieReceipt } from "./src/engine-abercrombie.js";
import * as AF from "./src/rules/abercrombie.js";
import { evaluateNikeReceipt } from "./src/engine-nike.js";
import * as NK from "./src/rules/nike.js";
import { evaluateHollisterReceipt } from "./src/engine-hollister.js";
import * as HCO from "./src/rules/hollister.js";
import { evaluateOldNavyReceipt } from "./src/engine-old-navy.js";
import * as ONV from "./src/rules/old-navy.js";
import { evaluateUnderArmourReceipt } from "./src/engine-under-armour.js";
import * as UA from "./src/rules/under-armour.js";
import { evaluateJCrewReceipt } from "./src/engine-jcrew.js";
import * as JC from "./src/rules/jcrew.js";
import { evaluateAmericanEagleReceipt } from "./src/engine-american-eagle.js";
import * as AE from "./src/rules/american-eagle.js";
import { evaluateZaraReceipt } from "./src/engine-zara.js";
import * as ZA from "./src/rules/zara.js";
import { evaluateHmReceipt } from "./src/engine-hm.js";
import * as HM from "./src/rules/hm.js";
import { evaluatePatagoniaReceipt } from "./src/engine-patagonia.js";
import * as PT from "./src/rules/patagonia.js";
import { evaluateMadewellReceipt } from "./src/engine-madewell.js";
import * as MW from "./src/rules/madewell.js";
import { evaluateUniqloReceipt } from "./src/engine-uniqlo.js";
import * as UQ from "./src/rules/uniqlo.js";
import { evaluateAdidasReceipt } from "./src/engine-adidas.js";
import * as AD from "./src/rules/adidas.js";
import { evaluateLevisReceipt } from "./src/engine-levis.js";
import * as LVS from "./src/rules/levis.js";
import { evaluateGapFactoryReceipt } from "./src/engine-gap-factory.js";
import * as GFR from "./src/rules/gap-factory.js";
import * as TH from "./src/engine-tommy-hilfiger.js";
import * as RL from "./src/engine-ralph-lauren.js";
import * as COL from "./src/engine-columbia.js";
import * as EXP from "./src/engine-express.js";
import { evaluateNorthFaceReceipt } from "./src/engine-the-north-face.js";
import * as TNF from "./src/rules/the-north-face.js";
import { evaluateAritziaReceipt } from "./src/engine-aritzia.js";
import * as AR from "./src/rules/aritzia.js";
import { evaluateVuoriReceipt } from "./src/engine-vuori.js";
import { evaluateEverlaneReceipt } from "./src/engine-everlane.js";
import { evaluateLandsEndReceipt } from "./src/engine-lands-end.js";
import * as LE from "./src/rules/lands-end.js";
import { evaluateReceipt as evaluateReformation } from "./src/engine-reformation.js";
import * as RF from "./src/rules/reformation.js";
import { evaluateReceipt as evaluateQuince } from "./src/engine-quince.js";
import * as QC from "./src/rules/quince.js";
import * as EV from "./src/rules/everlane.js";
import * as CK from "./src/rules/calvin-klein.js";
import { evaluateCalvinKleinReceipt } from "./src/engine-calvin-klein.js";
import * as GS from "./src/rules/guess.js";
import { evaluateGuessReceipt } from "./src/engine-guess.js";
import * as VU from "./src/rules/vuori.js";
import { evaluateAthletaReceipt } from "./src/engine-athleta.js";
import * as ATH from "./src/rules/athleta.js";
import { evaluateUrbanOutfittersReceipt } from "./src/engine-urban-outfitters.js";
import * as UOS from "./src/rules/urban-outfitters.js";
import { evaluateFreePeopleReceipt } from "./src/engine-free-people.js";
import * as FPR from "./src/rules/free-people.js";
import { evaluateAnthropologieReceipt } from "./src/engine-anthropologie.js";
import * as AN from "./src/rules/anthropologie.js";
import { evaluateBananaRepublicReceipt } from "./src/engine-banana-republic.js";
import * as BR from "./src/rules/banana-republic.js";

// #8: U.S. store directory (D-17). Gap stays the default, so the Gap flow starts as before.
const STORES = storeData.stores;
const portable = document.documentElement.hasAttribute("data-portable");
let currentStore = null;
let attempted = false;
// #24: which calculator (if any) handles the selected store.
const sharedCategories = {...round6, ...round7, ...round8, ...round9};
const sharedPolicies = {...round9Fields, ...round8Fields, ...Object.fromEntries(Object.keys(round7).map(id => [id, {online:id === "eddie-bauer" ? "deliveryDate" : "orderDate"}])), ...previousRound, ...Object.fromEntries(Object.keys(round6).map(id => [id, {
  online: ["outdoor-voices","nordstrom","zumiez","pacsun"].includes(id) ? "orderDate" : "deliveryDate"
}]))};
const OWN_CALCULATORS = [...Object.keys(sharedPolicies), "lands-end", "ll-bean", "reformation", "quince", "calvin-klein", "guess", "tommy-hilfiger","ralph-lauren", "columbia", "express", "aritzia", "the-north-face", "everlane", "lululemon", "alo", "abercrombie", "nike", "hollister", "old-navy", "under-armour", "jcrew", "american-eagle", "zara", "hm", "patagonia", "madewell", "uniqlo", "adidas", "levis", "gap-factory", "vuori", "athleta", "urban-outfitters", "free-people", "anthropologie", "banana-republic"]; // D-56; D-61 (Banana Republic); D-22, D-26, D-35, D-36, D-63, D-41, D-42, D-52, D-47, D-49, D-62, D-57, D-46, D-45, D-53, D-48, D-44, D-51, D-50, D-60, D-55
const mode = () => (!hasCalculator(currentStore) ? "directory" : OWN_CALCULATORS.includes(currentStore.id) ? currentStore.id : "gap");

const $ = (sel, el = document) => el.querySelector(sel);
const form = $("#receipt-form");
const itemsEl = $("#items");
const resultsEl = $("#results");
let generation = 0; // bumps on every check and every edit; stale buttons compare against it

function getStorage() {
  try { return window.localStorage; } catch { return null; }
}

// ---- setup ----------------------------------------------------------------
const policyList = $("#policy-list");
for (const store of [...STORES].sort((a,b) => a.store.localeCompare(b.store, "en"))) {
  const row = el("li");
  row.append(link(store.policyUrl, store.store), el("span", { class: "muted small" }, formatDate(store.checkedOn)));
  policyList.append(row);
}
$("#asOf").value = isoToDisplay(localToday());
const urlAsOf = new URLSearchParams(location.search).get("asOf");
if (isIsoDate(urlAsOf)) $("#asOf").value = isoToDisplay(urlAsOf);
addFieldHelp(form);
setupDateMasks();
setupEntryMode();

addItem();
setupStorePicker();
$("#add-item").addEventListener("click", () => addItem(true));
form.addEventListener("change", syncChannel);
syncChannel();
form.addEventListener("submit", (e) => { e.preventDefault(); check(); });
// Enter inside the scan review (date or item-name boxes) must not run the check; Apply is that step.
// (Enter in a text box "presses" the form's default button, so this has to stop the key itself.)
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target instanceof HTMLInputElement && e.target.closest("#ai-panel, #ocr-review")) e.preventDefault();
});
// Audit #2: once any entry changes, earlier results no longer match the inputs. Hide them.
const staleNote = $("#stale-note");
const markStale = () => {
  generation++; // any old export/Keep button is now invalid, even if somehow still on screen
  if (!resultsEl.hidden) { resultsEl.hidden = true; resultsEl.replaceChildren(); staleNote.hidden = false; }
};
renderHistory();

// #5: OCR suggestions fill only the date and item names, and only on Apply.
// #33: one review for both scans. Apply goes through the same date handling as typing (planOcrApply → parseDate),
// and asks before replacing anything already typed (planFormMerge). MS-8: never the delivery date.
const review = createReview({
  markStale,
  // D-37: the store name read from the image, matched against the directory. It is only compared with the selected
  // store (a mismatch opens a reminder with "Switch to …"); the scan never changes the store by itself.
  currentStoreLabel: () => currentStore?.store ?? "the selected store",
  addItem(name) { addItem(); const li = itemsEl.lastElementChild; $(".f-name", li).value = name; $(".f-aloType", li).value = ""; syncAloExchangeFor(li); markStale(); },
  matchStore(name) {
    const norm = s => String(s).toLowerCase().replace(/^https?:\/\/(www\.)?|^www\./, "").replace(/\.com\/?$/, "").replace(/\s*\(?(u\.s\.|usa|us)\)?$/i, "").replace(/[^a-z0-9]/g, "");
    const key = norm(name);
    const aliases = { af: "abercrombie", abercrombieandfitch: "abercrombie", aloyoga: "alo", lululemonathletica: "lululemon", shoplululemon: "lululemon" };
    const hit = STORES.find(store => norm(store.store) === key || store.id === key || store.id === aliases[key]);
    if (!hit) return null;
    return { label: `${hit.store} (U.S.)`, current: hit.id === currentStore?.id, use: () => setStore(hit.id) };
  },
  applySuggestions(plan, applyMode = null) {
    const current = { purchaseDate: $("#purchaseDate").value, orderDate: $("#orderDate").value,
      names: [...itemsEl.querySelectorAll(".f-name")].map((x) => x.value.trim()).filter(Boolean) };
    const merge = planFormMerge(current, plan);
    // PR #34: the store from the image is part of Apply. If the shopper picked a different store, that is a typed entry too.
    const conflicts = merge.conflicts;
    if (!applyMode && conflicts.length) return { needsConfirm: true, conflicts };
    const use = applyMode === "keep" ? merge.keep : merge.replace;
    if (use.purchaseDate) {
      if ($("#purchaseDateUnsure").checked) $("#purchaseDateUnsure").checked = false;
      $("#purchaseDate").value = isoToDisplay(use.purchaseDate); // used if the shopper chooses "in store"
    }
    if (plan.deliveredOn && !$("#deliveryDate").value) {
      $("#deliveryDate").value = isoToDisplay(plan.deliveredOn);
      $("#deliveryDateUnknown").checked = false;
    }
    if (use.orderDate) $("#orderDate").value = isoToDisplay(use.orderDate); // used if the shopper chooses "online"
    // Replace: the scanned rows replace the list. Keep: typed rows stay exactly as they are (answers included); blank
    // rows go, and only new scanned rows are added. Final Sale follows its own review row, never a name match.
    const rows = applyMode === "keep" ? use.added : use.items;
    if (rows) {
      if (applyMode === "keep") [...itemsEl.children].filter((li) => !$(".f-name", li).value.trim()).forEach((li) => li.remove());
      else itemsEl.replaceChildren();
      rows.forEach(({ name: n, finalSale, exchangeOnly, visual, sku, thumbnail }) => {
        addItem();
        const li = itemsEl.lastElementChild;
        $(".f-name", li).value = n;
        $(".f-sku", li).value = sku || "";
        if (thumbnail) {
          li.orderPhoto = {name:n, sku:sku || "", storeId:currentStore?.id, thumbnail};
          refreshPhotoControl(li);
        }
        if (visual) { li.dataset.visual = visual; li.dataset.visualName = n; }
        // D-32, D-33, #35: each store's answer from this row's own ticks (src/scan/row-answers.js).
        for (const [cls, value] of Object.entries(rowAnswers({ finalSale, exchangeOnly }))) $(`.${cls}`, li).value = value;
        if (sharedPolicies[mode()] && (finalSale || exchangeOnly)) {
          $(".f-r5-state", li).value = finalSale ? "final" : "unknown";
        }
        syncAloExchangeFor(li);
      });
    }
    // D-32: where it was bought, only if the shopper hasn't chosen yet.
    if (plan.channel && !form.channel.value) form.querySelector(`input[name="channel"][value="${plan.channel === "online" ? "online_gap" : "in_store"}"]`).checked = true;
    syncChannel();
    markStale();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    // What the receipt can't settle, asked for in the form.
    const todo = [];
    if (!form.channel.value) todo.push("where you bought it");
    // Only stores whose rules use the delivery date ask for it (Alo counts online orders from the order date, ALI1).
    // A&F (AFI1) and Nike (NI1) also count online orders from delivery.
    const online = form.channel.value && form.channel.value !== "in_store";
    if (["gap", "lululemon", "nike"].includes(mode()) && online && !$("#deliveryDate").value) todo.push("the delivery date");
    if (mode() === "abercrombie" && online && !$("#deliveryDate").value) todo.push("the delivery date (and, if you have it, the estimated delivery date from your order confirmation)");
    if (mode() === "abercrombie" && !$("#afVip").value) todo.push("whether you had VIP myAbercrombie status on the order date");
    // #35 / D-33: rows without a kept Final Sale tick stay unconfirmed for A&F, so ask.
    const unconfirmed = (rows ?? []).filter((r) => !r.finalSale).length;
    if (mode() === "abercrombie" && unconfirmed) todo.push(`whether ${unconfirmed === 1 ? "1 item is" : `${unconfirmed} items are`} marked final sale (or a custom or personalized product)`);
    if (mode() === "lululemon" && !$("#luluMember").value) todo.push("whether you're a lululemon member");
    // D-41 (HI1, HI6, HI7) and D-42 (ONI1, ONI5, ONI6).
    if (mode() === "hollister" && online && !$("#deliveryDate").value) todo.push("the delivery date (and the estimated delivery date from your order confirmation)");
    if (mode() === "hollister" && !$("#hcoGold").value) todo.push("whether you had Gold status in Hollister House Rewards on the order date");
    if (mode() === "old-navy" && online && !$("#deliveryDate").value) todo.push("the delivery date");
    if (mode() === "old-navy" && !$("#onEncore").value) todo.push("whether this purchase has a longer Encore return window");
    // D-52 (UAI1): Under Armour counts online orders from the order date, so it asks for that, never the delivery date.
    if (mode() === "under-armour" && online && !$("#orderDate").value) todo.push("the order date");
    if (mode() === "jcrew" && !$("#jcPoints").value) todo.push("whether you paid in part with J.Crew loyalty points"); // D-47 (JCI5)
    if (mode() === "zara" && online && !$("#shipmentDate").value) todo.push("the shipment date (the date of Zara's shipping confirmation email), if you have it");
    if (mode() === "hm" && online && !$("#deliveryDate").value) todo.push("the delivery date (or the pickup date for a Free In-Store Pickup order)");
    if (mode() === "hm") todo.push("whether each item is from a designer collaboration or special collection");
    // D-48 (MWI1, MWI5): Madewell counts online orders from the order date and asks about exclusions per item.
    if (mode() === "madewell" && online && !$("#orderDate").value) todo.push("the order date");
    if (mode() === "madewell") todo.push("whether each item is final sale, monogrammed or personalized, or altered (hemming counts)");
    // D-44 (UQI1, UQI2): UNIQLO counts online orders from the shipped date, which a receipt photo may not show.
    if (mode() === "uniqlo" && online && !$("#shippedDate").value) todo.push("the shipped date (from your shipping confirmation or Purchase History)");
    // D-51 (ADI1, ADI6, ADI7, ADI12).
    if (mode() === "adidas" && online && !$("#deliveryDate").value) todo.push("the delivery date (and the order date)");
    if (mode() === "adidas" && online && !$("#adPrime").value) todo.push("whether you ordered with Buy with Prime");
    if (mode() === "adidas" && form.channel.value === "in_store" && !$("#adStoreOrder").value) todo.push("how you got the item from the store (carried out, or a store-tablet order shipped to you)");
    if (mode() === "levis" && online && !$("#deliveryDate").value) todo.push("the delivery date (Levi's counts online orders from delivery)"); // D-50 (LVI1)
    // D-55 (UO-R03, UOI8): UO counts online orders from delivery; an in-store purchase needs an explicit receipt answer.
    // D-56 (ANI1, ANI9): Anthropologie counts online orders from delivery and asks about gift-card payment once per receipt.
    // D-61 (BRI1, BRI5, BRI7).
    if (mode() === "everlane" && online && !$("#shippedDate").value) todo.push("the ship date from your shipment confirmation, or indicate that it is unknown");
    if (mode() === "vuori" && online && !$("#orderDate").value) todo.push("the order date (Vuori counts online orders from the order date)"); // D-60 (VUI1)
    if (mode() === "vuori" && !$("#vuAmazonPay").value) todo.push("whether you paid with Amazon Pay"); // D-60 (VUI4)
    if (mode() === "athleta" && online && !$("#deliveryDate").value) todo.push("the delivery date"); // D-62 (ATI1, ATI5)
    if (mode() === "athleta" && !$("#atEncore").value) todo.push("whether this purchase has a longer Encore return window");
    if (mode() === "urban-outfitters" && online && !$("#deliveryDate").value) todo.push("the delivery date (Urban Outfitters counts online orders from delivery)");
    if (mode() === "urban-outfitters" && form.channel.value === "in_store") todo.push("whether you have the store receipt");
    if (mode() === "free-people" && online && !$("#deliveryDate").value) todo.push("the delivery date (and, if you have it, the order date: it decides Free People's 2026 holiday refund)"); // FPI1, FPI5
    if (mode() === "anthropologie" && online && !$("#deliveryDate").value) todo.push("the delivery date (Anthropologie counts online orders from delivery)");
    if (mode() === "anthropologie" && !$("#anGiftCard").value) todo.push("whether you paid with an Anthropologie gift card");
    if (mode() === "banana-republic" && online && !$("#deliveryDate").value) todo.push("the delivery date");
    if (mode() === "banana-republic" && !$("#brEncore").value) todo.push("whether this purchase has a longer Encore return window");
    if (["hollister", "old-navy", "under-armour", "jcrew", "american-eagle", "hm", "uniqlo", "adidas", "levis", "gap-factory", "vuori", "athleta", "urban-outfitters", "free-people", "anthropologie", "banana-republic", "everlane"].includes(mode()) && unconfirmed) todo.push(`whether ${unconfirmed === 1 ? "1 item is" : `${unconfirmed} items are`} marked final sale`);
    // D-63 (GFI1, GFI5, GFI6).
    if (mode() === "gap-factory" && online && !$("#deliveryDate").value) todo.push("the delivery date");
    if (mode() === "gap-factory" && !$("#gfEncore").value) todo.push("whether this purchase has a longer Encore return window");
    // Nike asks a condition only for jewelry and LEGO sets (NK-R04, NK-R05); every item needs its item type.
    // D-53 (PTI8): Patagonia's item type starts blank on every row, scanned rows included; never assumed to be new gear.
    if (mode() === "patagonia") todo.push("the item type of each item (new Patagonia clothing or gear, Worn Wear, Provisions, wetsuit or waders)");
    todo.push(mode() === "nike" ? "the item type of each item (shoes, clothing or gear; Custom Jersey By You; jewelry; LEGO set)" : "each item's condition");
    const eo = (rows ?? []).filter((r) => r.exchangeOnly).length;
    if (mode() === "alo" && eo) todo.push(`what you'd exchange ${eo === 1 ? "the Exchange Only item" : `the ${eo} Exchange Only items`} for`);
    return { applied: true, todo };
  },
});
function resetReceipt() {
  attempted = false;
  for (const radio of form.querySelectorAll("[name=channel]")) radio.checked = false;
  for (const id of ["purchaseDate","orderDate","estimatedDeliveryDate","deliveryDate","shippedDate"]) {
    $("#" + id).value = "";
    $("#" + id + "-error").hidden = true;
  }
  for (const id of ["purchaseDateUnsure","deliveryDateUnknown","shippedDateUnknown"]) $("#" + id).checked = false;
  for (const id of ["ckMember","thMember","thRoute","thProof","rlPayment","rlFulfillment","rlProof","evPayment","afVip","luluMember","nikeStoreType","hcoGold","onEncore","atEncore","brEncore","jcPoints","proofOfPurchase","zaWritten","hmFulfillment","uqReceipt","uqPayInStore","adStoreOrder","adPrime","gfEncore","gfProof","coRoute","coProof","coPayment","coGroup","coCount","exRoute","exRetail","exProof","exPieces","exReplacement","arGift","arPayment","arFulfillment","tnMobilePay","tnMember","tnGiftCard","vuAmazonPay","uoReceipt","fpReceipt","anStoreType","anGiftCard"]) $("#" + id).selectedIndex = 0;
  for (const id of ["shipmentDate","writtenDate"]) { $("#" + id).value = ""; $("#" + id + "-error").hidden = true; }
  itemsEl.replaceChildren();
  addItem();
  syncChannel();
  refreshRequired();
  markStale();
  staleNote.hidden = true;
}
if (!portable) setupAiScan({ resetReceipt, review, onManual: () => { form.querySelector('input[name="entry"][value="manual"]').click(); review.close(); $("#purchaseDate").focus(); } });
form.addEventListener("input", markStale);
form.addEventListener("change", (e) => { if (e.target.name !== "entry") markStale(); }); // switching scan/manual changes no entry

// #29 (PR #32 review): every typed date shows MM/DD/YYYY and gets its slashes as you type. parseDate still decides
// what the text means when the form is checked (an invalid date such as 02/30/2026 is reported then).
function setupDateMasks() {
  const isDate = (t) => t instanceof HTMLInputElement && t.classList.contains("date-text");
  const put = (t, { value, caret }) => {
    t.value = value;
    if (document.activeElement === t) t.setSelectionRange(caret, caret);
  };
  document.addEventListener("beforeinput", (e) => {
    if (!isDate(e.target)) return;
    const forward = e.inputType === "deleteContentForward";
    if (!forward && e.inputType !== "deleteContentBackward") return;
    const r = deleteAcrossSlash(e.target.value, e.target.selectionStart, e.target.selectionEnd, forward);
    if (!r) return;
    e.preventDefault();
    put(e.target, formatDateInput(r.raw, r.caret));
    e.target.dispatchEvent(new Event("input", { bubbles: true }));
  }, true);
  document.addEventListener("input", (e) => {
    if (!isDate(e.target)) return;
    const t = e.target;
    const next = formatDateInput(t.value, t.selectionStart ?? t.value.length);
    if (next.value !== t.value) put(t, next);
  }, true);
  document.addEventListener("focusout", (e) => {
    if (!isDate(e.target)) return;
    const v = normalizeDateInput(e.target.value);
    if (v !== e.target.value) { e.target.value = v; e.target.dispatchEvent(new Event("input", { bubbles: true })); }
  }, true);
}

// "Scan a receipt" or "Enter manually": both lead to the same fields; scanning only shows the upload first.
// "AI scan" or "Enter manually": both lead to the same fields; AI scan only shows its upload first (the on-device scan was removed, D-31).
function setupEntryMode() {
  const sync = () => {
    $("#ai-panel").hidden = form.entry.value !== "ai";
  };
  form.querySelectorAll('input[name="entry"]').forEach((r) => r.addEventListener("change", () => {
    sync();
    if (form.entry.value === "ai") ($("#ai-ready").hidden ? $("#ai-disclosure") : $("#ai-file")).focus?.();
  }));
  sync();
}
$("#add-item").addEventListener("click", markStale);
itemsEl.addEventListener("click", (e) => { if (e.target.closest(".remove")) markStale(); });

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function showRound5(node, id) {
  const section = node.querySelector(".r5-only");
  if (section.dataset.store !== id) {
    section.querySelectorAll("select").forEach(field => { field.selectedIndex = 0; });
    section.dataset.store = id;
    section.querySelector(".kohls-ready input").value = "";
    const group = section.querySelector(".round6-category");
    group.dataset.r5Special = sharedCategories[id] ? id : "";
    const select = group.querySelector("select");
    select.replaceChildren(new Option("Choose…",""), new Option(({reebok:"Ordinary clothing or accessories",rei:"Ordinary gear, nonmember",skechers:"Shipped guest order, ordinary policy",kohls:"Ordinary merchandise, paid without a Kohl’s Card", "lane-bryant":"Ordinary purchase without the Rewards member card extension", "eddie-bauer":"Regular return; exchange details unknown"})[id] || "Ordinary eligible merchandise","ordinary"));
    for (const [value,label] of Object.entries(sharedCategories[id] || {})) select.add(new Option(label,value));
    select.add(new Option("Other or unsure","unsure"));
    group.querySelector("input").value = "";
    select.onchange = () => {
      const extra = group.querySelector(".r6-date-label");
      const labels = {started:"Date return was registered",instant:"Instant Refund selection date",extended:"New handoff deadline in your confirmation",label:"Return request date",registry:"Registry event date", plan:"Protection plan incident date"};
      const delivered = ["issue","furnIssue","scheduled","vendorFurniture","mattress","light","door","tech","jewelry","rebag","lids","market","finish","toys"].includes(select.value);
      const label = labels[select.value] || (delivered && form.channel.value === "in_store" ? "Delivery date for this item" : "");
      extra.hidden = !label;
      extra.firstChild.textContent = label;
    };
  }
  section.hidden = !sharedPolicies[id];
  const fulfillment = section.querySelector(".kohls-fulfillment");
  fulfillment.hidden = id !== "kohls" || form.channel.value !== "online_gap";
  const fulfillmentField = fulfillment.querySelector("select");
  fulfillmentField.onchange = () => { fulfillment.querySelector(".kohls-ready").hidden = fulfillmentField.value !== "pickup"; };
  fulfillmentField.onchange();
  section.querySelector("[data-pacsun-route]").hidden = id !== "pacsun";
  if (sharedCategories[id]) section.querySelector(".round6-category select").onchange();
  section.querySelectorAll("[data-factory-state]").forEach(option => { option.hidden = id !== "banana-republic-factory"; });
  node.querySelectorAll("[data-r5-special]").forEach(group => { group.hidden = group.dataset.r5Special !== id; });
}
function addItem(focus = false) {
  const node = $("#item-template").content.firstElementChild.cloneNode(true);
  $(".remove", node).addEventListener("click", () => {
    if (itemsEl.children.length > 1) { node.remove(); renumber(); }
  });
  $(".th-only", node).hidden = mode() !== "tommy-hilfiger" || !["online_gap"].includes(form.channel.value);
  $(".rl-only", node).hidden = mode() !== "ralph-lauren" || !["in_store","online_gap"].includes(form.channel.value);
  $(".gap-only", node).hidden = mode() !== "gap";
  $(".lulu-only", node).hidden = mode() !== "lululemon";
  $(".alo-only", node).hidden = mode() !== "alo";
  // Any change of item type clears the "exchange for" answer: Exchange Only always starts blank, and no other type keeps one.
  $(".f-aloType", node).addEventListener("change", () => { $(".f-aloExchangeFor", node).value = ""; syncAloExchangeFor(node); });
  syncAloExchangeFor(node);
  $(".af-only", node).hidden = mode() !== "abercrombie";
  $(".nike-only", node).hidden = mode() !== "nike";
  $(".hco-only", node).hidden = mode() !== "hollister";
  $(".on-only", node).hidden = mode() !== "old-navy";
  $(".ua-only", node).hidden = mode() !== "under-armour";
  $(".jc-only", node).hidden = mode() !== "jcrew";
  // D-47 (JCI7): the liner question only for a swimsuit; changing the type clears it. Fine jewelry is Not supported (JCI9).
  $(".f-jcType", node).addEventListener("change", () => { $(".f-jcLiner", node).value = ""; syncJCrewItem(node); });
  syncJCrewItem(node);
  $(".ae-only", node).hidden = mode() !== "american-eagle";
  $(".za-only", node).hidden = mode() !== "zara";
  // D-46 (ZAI6): the packaging question is asked only for accessories; changing the type clears it.
  $(".f-zaType", node).addEventListener("change", () => { $(".f-zaPackaging", node).value = ""; syncZaraPackaging(node); });
  syncZaraPackaging(node);
  $(".hm-only", node).hidden = mode() !== "hm";
  $(".pt-only", node).hidden = mode() !== "patagonia";
  $(".mw-only", node).hidden = mode() !== "madewell";
  $(".uq-only", node).hidden = mode() !== "uniqlo";
  $(".ad-only", node).hidden = mode() !== "adidas";
  syncAdExchangeRequest(node);
  $(".lv-only", node).hidden = mode() !== "levis";
  $(".gf-only", node).hidden = mode() !== "gap-factory";
  $(".tn-only", node).hidden = mode() !== "the-north-face" || form.channel.value !== "online_gap";
  $(".lands-only", node).hidden = mode() !== "lands-end";
  $(".lands-carry", node).hidden = form.channel.value !== "in_store";
  $(".rf-only", node).hidden = mode() !== "reformation";
  showRound5(node, mode());
  $(".qc-only", node).hidden = mode() !== "quince";
  $(".gs-only", node).hidden = mode() !== "guess" || !["online_gap", "in_store"].includes(form.channel.value);
  $(".gs-only", node).querySelectorAll("[data-online-only]").forEach(label => { label.hidden = form.channel.value !== "online_gap"; });
  $(".ck-only", node).hidden = mode() !== "calvin-klein" || !["online_gap", "in_store"].includes(form.channel.value);
  $(".ck-only", node).querySelectorAll("[data-online-only]").forEach(label => { label.hidden = form.channel.value !== "online_gap"; });
  $(".ev-only", node).hidden = mode() !== "everlane";
  $(".f-evType", node).addEventListener("change", () => {
    $(".ev-packaging", node).hidden = $(".f-evType", node).value !== "underwear";
  });
  $(".bean-only", node).hidden = mode() !== "ll-bean";
  syncBeanRoute(node);
  $(".f-beanPayment", node).addEventListener("change", () => syncBeanRoute(node));
  $(".co-only", node).hidden = mode() !== "columbia";
  $(".ex-only", node).hidden = mode() !== "express";
  $(".ar-only", node).hidden = mode() !== "aritzia";
  $(".vu-only", node).hidden = mode() !== "vuori";
  $(".at-only", node).hidden = mode() !== "athleta";
  // D-62 (ATI7): the Give-it-a-Workout question is asked only for a worn item; changing the condition clears it.
  $(".f-atCondition", node).addEventListener("change", () => { $(".f-atGuarantee", node).value = ""; syncAthletaGuarantee(node); });
  syncAthletaGuarantee(node);
  $(".uo-only", node).hidden = mode() !== "urban-outfitters";
  $(".fp-only", node).hidden = mode() !== "free-people";
  $(".an-only", node).hidden = mode() !== "anthropologie"; // D-56
  $(".br-only", node).hidden = mode() !== "banana-republic";
  // D-36 (NK-R04, NK-R05): the condition question is asked only for jewelry and LEGO sets; changing the type clears it.
  $(".f-nikeType", node).addEventListener("change", () => { $(".f-nikeCondition", node).value = ""; syncNikeCondition(node); });
  syncNikeCondition(node);
  const slot = document.createElement("div");
  slot.className = "item-photo";
  $(".f-sku", node).closest("label").after(slot);
  for (const field of node.querySelectorAll(".f-name, .f-sku")) {
    field.addEventListener("input", () => refreshPhotoControl(node));
  }
  refreshPhotoControl(node);
  addFieldHelp(node);
  itemsEl.append(node);
  renumber();
  refreshRequired();
  if (focus) $(".f-name", node).focus();
}

// Alo: "exchange for" is asked only for an item marked Exchange Only. Any other type hides it and clears a stale choice,
// so switching back to Exchange Only starts blank (the shopper answers again).
function syncAloExchangeFor(li) {
  $(".f-aloParts", li).closest("label").hidden = !["bag","sunglasses"].includes($(".f-aloType", li).value);
  const show = $(".f-aloType", li).value === "exchange_only";
  $(".alo-exchange-for", li).hidden = !show;
  if (!show) $(".f-aloExchangeFor", li).value = "";
}

function renumber() {
  [...itemsEl.children].forEach((li, i) => {
    $(".item-num", li).textContent = `Item ${i + 1}`;
    $(".remove", li).hidden = itemsEl.children.length === 1;
  });
}

// D-47: J.Crew item questions. The liner is asked for swimsuits (JC-R06); full price only for online purchases (JC-R05, JCI5).
function syncJCrewItem(li) {
  $(".jc-liner", li).hidden = $(".f-jcType", li).value !== "swimwear";
  $(".jc-online-only", li).hidden = form.channel.value !== "online_gap";
}

function syncZaraPackaging(li) {
  $(".za-packaging", li).hidden = $(".f-zaType", li).value !== "accessory";
}

function syncNikeCondition(li) {
  $(".nike-condition", li).hidden = !["jewelry", "lego"].includes($(".f-nikeType", li).value);
}

function syncAthletaGuarantee(li) {
  $(".at-guarantee", li).hidden = $(".f-atCondition", li).value !== "worn";
}

// D-51 (ADI3, ADI12): an adidas store-tablet order shipped home is an online order (delivery and order dates).
function adTablet() { return mode() === "adidas" && form.channel.value === "in_store" && $("#adStoreOrder").value === "tablet"; }
// D-51 (ADI3): the exchange-request date is asked only for online adidas orders (including store-tablet orders).
function syncAdExchangeRequest(li) {
  const show = mode() === "adidas" && (form.channel.value === "online_gap" || adTablet());
  $(".ad-exchange-req", li).hidden = !show;
  if (!show) $(".f-adExchangeRequested", li).value = "";
}
function syncChannel() {
  const ch = form.channel.value;
  itemsEl.querySelectorAll(".lands-carry").forEach(label => { label.hidden = mode() !== "lands-end" || ch !== "in_store"; });
  const gsChannel = mode() === "guess";
  itemsEl.querySelectorAll(".gs-only").forEach(group => {
    group.hidden = !gsChannel || !["online_gap", "in_store"].includes(ch);
    group.querySelectorAll("[data-online-only]").forEach(label => { label.hidden = ch !== "online_gap"; });
  });
  const ckChannel = mode() === "calvin-klein";
  itemsEl.querySelectorAll(".ck-only").forEach(group => {
    group.hidden = !ckChannel || !(ch === "online_gap");
    group.querySelectorAll("[data-online-only]").forEach(label => { label.hidden = ch !== "online_gap"; });
  });
  $("#ck-member").hidden = !ckChannel || ch !== "online_gap";
  const thActive = mode() === "tommy-hilfiger" && ch === "online_gap";
  document.querySelectorAll(".th-receipt, #items .th-only").forEach(group => { group.hidden = !thActive; });
  const rlActive = mode() === "ralph-lauren" && ["online_gap","in_store"].includes(ch);
  document.querySelectorAll(".rl-receipt, #items .rl-only").forEach(group => { group.hidden = !rlActive; });
  $("#rlFulfillment").closest("label").hidden = ch !== "online_gap";
  $("#coCount-label").hidden = ch !== "online_gap";
  $("#coGroup-label").hidden = ch !== "online_gap";
  const courtesy = mode() === "express" && ch === "in_store" && $("#exProof").value === "none";
  $("#exPieces-label").hidden = !courtesy;
  $("#exReplacement-label").hidden = !courtesy;
  const northFaceOnline = mode() === "the-north-face" && ch === "online_gap";
  document.querySelectorAll(".tn-receipt, #items .tn-only").forEach(group => { group.hidden = !northFaceOnline; });
  if (mode() === "the-north-face") $("#proof-row").hidden = !northFaceOnline;
  $("#ad-store-order").hidden = !(mode() === "adidas" && ch === "in_store");
  $("#ad-prime").hidden = !(mode() === "adidas" && ch === "online_gap");
  for (const li of itemsEl.children) syncAdExchangeRequest(li);
  $("#nike-store").hidden = !(mode() === "nike" && ch === "in_store"); // NI7
  $("#an-store").hidden = !(mode() === "anthropologie" && ch === "in_store"); // D-56 (AN-R07)
  $("#af-estimated").hidden = !["abercrombie", "hollister"].includes(mode()); // AFI1, HI1 (inside the online dates)
  $("#actual-delivery").hidden = (sharedPolicies[mode()] && sharedPolicies[mode()].online !== "deliveryDate") || ["alo", "under-armour", "jcrew", "patagonia", "madewell", "uniqlo", "vuori", "tommy-hilfiger","ralph-lauren","the-north-face","everlane","aritzia","lands-end","ll-bean","calvin-klein","guess","columbia"].includes(mode()); // VUI1: Vuori counts from the order date; // ALI1, UAI1, JCI1: order date only; ALI1, PTI2 (Patagonia counts from the order date); ALI1; MWI1 (Madewell counts from the order date); UQI1: UNIQLO never counts from delivery
  itemsEl.querySelectorAll("li").forEach((li) => { if ($(".jc-only", li)) syncJCrewItem(li); });
  $("#ae-delivery-hint").hidden = mode() !== "american-eagle"; // AEI1, AEI7: optional, holiday reading only
  $("#za-shipment").hidden = mode() !== "zara"; // ZAI1
  $("#za-written-date").hidden = !(mode() === "zara" && $("#zaWritten").value === "yes"); // ZAI2
  $("#pt-order-hint").hidden = mode() !== "patagonia";
  // D-55 (UOI7): Urban Outfitters asks the shipping date (optional) for the defect report deadline.
  const uoShip = mode() === "urban-outfitters" && ch === "online_gap";
  const arOnline = mode() === "aritzia" && ch === "online_gap";
  $("#ar-fulfillment").hidden = !arOnline;
  $("#uq-shipped").hidden = !(["victorias-secret",...shippingStores,"bonobos","kohls","mango","pacsun","loft","ann-taylor","talbots"].includes(mode()) || mode() === "uniqlo" || mode() === "everlane" || mode() === "lands-end" || (ckChannel && ch === "online_gap") || (gsChannel && ch === "online_gap") || mode() === "tommy-hilfiger" || mode() === "ralph-lauren" || uoShip || (arOnline && $("#arFulfillment").value === "shipped"));
  $('label[for="shippedDate"]').firstChild.textContent = uoShip ? "Shipping date (from your shipping confirmation; optional, used only for a damaged or defective item) " : "Shipped date (from your shipping confirmation or Purchase History) ";
  $("#uo-receipt").hidden = !(mode() === "urban-outfitters" && ch === "in_store"); // UOI8
  $("#uq-receipt").hidden = !(mode() === "uniqlo" && ch === "in_store"); // UQI9
  $("#fp-receipt").hidden = !(mode() === "free-people" && ch === "in_store"); // FPI8: store purchases only
  $("#uq-payinstore").hidden = !(mode() === "uniqlo" && ch === "online_gap"); // UQ-R15
  $("#store-dates").hidden = mode() === "calvin-klein" || mode() === "guess" || mode() === "tommy-hilfiger" || mode() === "the-north-face" || ch !== "in_store" || adTablet() || mode() === "everlane" || mode() === "lands-end";
  $("#online-dates").hidden = ch !== "online_gap" && !adTablet();
  // D-50 (LVI7): Levi's asks "bought on sale?" only for an in-store purchase without a receipt.
  const lvSale = mode() === "levis" && ch === "in_store" && $("#proofOfPurchase").value === "no";
  itemsEl.querySelectorAll(".lv-sale").forEach((d) => { d.hidden = !lvSale; });
  $("#purchaseDate").disabled = $("#purchaseDateUnsure").checked;
  $("#deliveryDate").disabled = $("#deliveryDateUnknown").checked;
  const hmPickup = mode() === "hm" && $("#hmFulfillment").value === "pickup";
  $("#hm-fulfillment").hidden = mode() !== "hm";
  $('label[for="deliveryDate"]').firstChild.textContent = hmPickup ? "Pickup date " : "Delivery date ";
  $("#deliveryDateUnknown").nextSibling.textContent = hmPickup ? " I don't know the pickup date" : " I don't know the delivery date";
  syncHmPrice();
}

// D-45 (HMI3, HMQ1): "What did you pay?" is asked only when a purchase, order or delivery/pickup date falls in a
// recorded holiday season whose terms depend on price (HM-R10: November 1 – December 25, 2026, full-price items).
// Other years have no recorded terms (HMI6), so price can't change their result and the question stays hidden.
// Online orders check both dates (HMI4); with no order date, a delivery/pickup on December 26 – January 31 could
// still belong to the season just before it, as the engine assumes.
function syncBeanRoute(row) {
  $(".bean-route", row).hidden = $(".f-beanPayment", row).value !== "paypal";
}

function syncAritziaGift() {
  const ids = form.channel.value === "in_store" ? ["purchaseDate"] : ["orderDate", "shippedDate"];
  const dates = ids.filter(id => !$("#" + id).disabled).map(id => parseDate($("#" + id).value).iso);
  $("#ar-gift").hidden = mode() !== "aritzia" || !dates.some(AR.giftSeason);
}
function syncHmPrice() {
  const ch = form.channel.value;
  const ids = ch === "in_store" ? ["purchaseDate"] : ch === "online_gap" ? ["orderDate", "deliveryDate"] : [];
  const read = (id) => { const p = parseDate($("#" + id).value); return p.status === "ok" ? p.iso : null; };
  const inRecordedSeason = (iso) => Boolean(iso && HM.HOLIDAY.seasons[iso.slice(0, 4)]
    && iso.slice(5) >= HM.HOLIDAY.fromMonthDay && iso.slice(5) <= HM.HOLIDAY.toMonthDay);
  const dates = ids.map(read);
  if (ch === "online_gap" && !dates[0] && dates[1]) {
    const d = dates[1], md = d.slice(5), y = Number(d.slice(0, 4));
    if (md > HM.HOLIDAY.toMonthDay) dates.push(`${y}-${HM.HOLIDAY.toMonthDay}`);
    else if (md <= "01-31") dates.push(`${y - 1}-${HM.HOLIDAY.toMonthDay}`);
  }
  const holiday = mode() === "hm" && dates.some(inRecordedSeason);
  itemsEl.querySelectorAll(".hm-price").forEach((l) => { l.hidden = !holiday; });
  $("#shippedDate").disabled = $("#shippedDateUnknown").checked;
}

// ---- store directory (#8) -------------------------------------------------
function setupStorePicker() {
  const input = $("#store-search");
  const list = $("#store-results");
  input.addEventListener("input", () => {
    list.replaceChildren();
    if (currentStore && input.value !== currentStore.store) {
      currentStore = null;
      syncStoreMode();
      markStale();
    }
    if (!input.value.trim()) return;
    const hits = searchStores(STORES, input.value);
    if (!hits.length) { list.append(el("li", { class: "small muted" }, "Not in the directory yet.")); return; }
    for (const s of hits) {
      const b = el("button", { type: "button", class: "secondary", "data-store": s.id },
        `${s.store} (U.S.)${hasCalculator(s) ? "" : ": policy link only, no deadline"}`);
      b.addEventListener("click", () => { setStore(s.id); });
      const li = el("li");
      li.append(b);
      list.append(li);
    }
  });
  input.addEventListener("keydown", event => {
    if (event.key !== "Enter" || !list.children.length) return;
    event.preventDefault();
    const hits = searchStores(STORES,input.value);
    if (hits.length === 1 || hits[0]?.store.toLowerCase() === input.value.trim().toLowerCase()) setStore(hits[0].id);
  });
  // #12: a Gap sister brand chosen in the Gap form's brand menu has its own policy (GAP-R10), so switch to
  // that brand's directory entry instead of showing a Gap result. The engine itself is unchanged.
  $("#brand").addEventListener("change", (e) => {
    const sister = STORES.find((s) => s.gapBrandOption && s.gapBrandOption === e.target.value);
    if (!sister) return;
    e.target.value = "gap";
    setStore(sister.id, `${sister.store} has its own return policy, so this switched from Gap to ${sister.store}.`);
  });
  syncStoreMode();
}

function setStore(id, note = "") {
  currentStore = findStore(STORES, id) ?? currentStore;
  $("#store-search").value = currentStore.store;
  $("#store-results").replaceChildren();
  syncStoreMode(note);
  refreshRequired();
  markStale();
}

function orderPhoto(row) {
  const source = row.orderPhoto;
  if (!source || source.storeId !== currentStore?.id || source.name !== $(".f-name",row).value.trim() ||
      source.sku !== $(".f-sku",row).value.trim()) return null;
  const figure = document.createElement("figure");
  figure.className = "order-photo";
  const image = document.createElement("img");
  image.src = source.thumbnail;
  image.alt = source.name;
  figure.append(image, el("figcaption", {}, "From your order"));
  return figure;
}

function refreshPhotoControl(row) {
  const slot = $(".item-photo", row);
  slot.replaceChildren();
  if (!currentStore || !hasCalculator(currentStore)) return;
  const photo = orderPhoto(row);
  if (photo) slot.append(photo);
  slot.append(photoControl(currentStore, () => {
    const name = $(".f-name", row).value.trim();
    return {name, sku: $(".f-sku", row).value.trim(),
      visual: row.dataset.visualName === name ? row.dataset.visual : ""};
  }));
}

function syncStoreMode(note = "") {
  for (const row of itemsEl.children) refreshPhotoControl(row);
  form.querySelectorAll("fieldset.step:not(:first-of-type)").forEach(f => { f.hidden = !currentStore; });
  $("#gap-brand").hidden = !currentStore || mode() !== "gap";
  if (!currentStore) { $("#store-current").textContent = ""; return; }
  const m = mode();
  const gap = m === "gap";
  const lulu = m === "lululemon";
  const alo = m === "alo";
  const af = m === "abercrombie";
  const nike = m === "nike";
  const hco = m === "hollister";
  const onv = m === "old-navy";
  const ua = m === "under-armour";
  const jc = m === "jcrew";
  const ae = m === "american-eagle";
  const za = m === "zara";
  const hm = m === "hm";
  const pt = m === "patagonia";
  const mw = m === "madewell";
  const uq = m === "uniqlo";
  const ad = m === "adidas";
  const lvs = m === "levis";
  const gfy = m === "gap-factory";
  const th = m === "tommy-hilfiger";
  const rl = m === "ralph-lauren";
  const co = m === "columbia";
  const ex = m === "express";
  const tnf = m === "the-north-face";
  const lands = m === "lands-end";
  const gs = m === "guess";
  const ck = m === "calvin-klein";
  const ev = m === "everlane";
  const bean = m === "ll-bean";
  const ar = m === "aritzia";
  const vu = m === "vuori";
  const ath = m === "athleta";
  const uo = m === "urban-outfitters";
  const fpp = m === "free-people";
  const an = m === "anthropologie";
  const brv = m === "banana-republic";
  $("#store-current").textContent = (note ? `${note} ` : "") + (gap
    ? `Selected: ${currentStore.store} (U.S.)`
    : lulu
      ? `Selected: lululemon (U.S.). Deadlines are calculated from lululemon's U.S. policy (checked ${formatDate(LU.POLICY_VERIFIED)}).`
      : alo
        ? `Selected: Alo (U.S.). Deadlines are calculated from Alo's U.S. policy (checked ${formatDate(ALO.POLICY_VERIFIED)}). Online orders count from the order date.`
        : af
          ? `Selected: Abercrombie & Fitch (U.S.). Deadlines are calculated from A&F's U.S. policy (checked ${formatDate(AF.POLICY_VERIFIED)}). Online orders count from delivery.`
          : nike
            ? `Selected: Nike (U.S.). Deadlines are calculated from Nike's U.S. policy (checked ${formatDate(NK.POLICY_VERIFIED)}). Online orders count from delivery.`
            : hco
              ? `Selected: Hollister (U.S.). Deadlines are calculated from Hollister's U.S. policy (checked ${formatDate(HCO.POLICY_VERIFIED)}). Online orders count from delivery.`
              : onv
                ? `Selected: Old Navy (U.S.). Deadlines are calculated from Old Navy's U.S. policy (checked ${formatDate(ONV.POLICY_VERIFIED)}). Online orders count from delivery.`
                : ua
                  ? `Selected: Under Armour (U.S.). Deadlines are calculated from Under Armour's U.S. policy (checked ${formatDate(UA.POLICY_VERIFIED)}). Online orders count from the order date.`
                : jc
                  ? `Selected: J.Crew (U.S.). Deadlines are calculated from J.Crew's U.S. policy (checked ${formatDate(JC.POLICY_VERIFIED)}). Online orders count from the order date.`
                : ae
                  ? `Selected: American Eagle (U.S.). Deadlines are calculated from American Eagle's U.S. policy (checked ${formatDate(AE.POLICY_VERIFIED)}). Online orders count from the order date.`
                : za
                  ? `Selected: Zara (U.S.). Deadlines are calculated from Zara's U.S. policy (checked ${formatDate(ZA.POLICY_VERIFIED)}). Online orders count from the shipment date.`
                : hm
                ? `Selected: H&M (U.S.). Deadlines are calculated from H&M's U.S. policy (checked ${formatDate(HM.POLICY_VERIFIED)}). Online orders count from delivery, or from pickup.`
                : pt
                  ? `Selected: Patagonia (U.S.). Results come from Patagonia's U.S. policy (checked ${formatDate(PT.POLICY_VERIFIED)}). Patagonia sets no return deadline; the one-year mark counts from the order or purchase date.`
              : mw
                ? `Selected: Madewell (U.S.). Deadlines are calculated from Madewell's U.S. policy (checked ${formatDate(MW.POLICY_VERIFIED)}). Online orders count from the order date.`
                : uq
                  ? `Selected: UNIQLO (U.S.). Deadlines are calculated from UNIQLO's U.S. policy (checked ${formatDate(UQ.POLICY_VERIFIED)}). Online orders count from the shipped date.`
              : ad
                ? `Selected: adidas (U.S.). Deadlines are calculated from adidas's U.S. policy (checked ${formatDate(AD.POLICY_VERIFIED)}). Online exchanges count from delivery; online return deadlines aren't shown while adidas's start date is unsettled.`
                : lvs
                  ? `Selected: Levi's (U.S.). Deadlines are calculated from Levi's U.S. policy (checked ${formatDate(LVS.POLICY_VERIFIED)}). Online orders count from delivery.`
                : gfy
                  ? `Selected: Gap Factory (U.S.), not Gap. Deadlines are calculated from Gap Factory's U.S. policy (checked ${formatDate(GFR.POLICY_VERIFIED)}). Online orders count from delivery.`
                : th ? "Selected: Tommy Hilfiger (U.S.). Online deadlines count from shipping confirmation."
                : rl ? "Selected: Ralph Lauren (U.S.). Ordinary returns count from shipment or in-store purchase."
                : co ? "Selected: Columbia (U.S.). Check the purchase details below for return and exchange deadlines."
              : ex ? "Selected: Express (U.S.). Check the purchase details below for return and exchange deadlines."
              : tnf ? "Selected: The North Face (U.S.). Online orders have separate in-store return, mail return and exchange results."
                : bean ? "Selected: L.L.Bean (U.S.). The ordinary window runs through the purchase anniversary."
                : ar ? "Selected: Aritzia (U.S.). Boutique purchases count from purchase and shipped orders from shipment."
                : vu
                  ? `Selected: Vuori (U.S.). Deadlines are calculated from Vuori's U.S. policy (checked ${formatDate(VU.POLICY_VERIFIED)}). Online orders count from the order date; the return must reach Vuori within 120 days.`
              : ath
                ? `Selected: Athleta (U.S.). Deadlines are calculated from Athleta's U.S. policy (checked ${formatDate(ATH.POLICY_VERIFIED)}). Online orders count from delivery.`
                : uo
                  ? `Selected: Urban Outfitters (U.S.). Deadlines are calculated from Urban Outfitters' U.S. policy (checked ${formatDate(UOS.POLICY_VERIFIED)}). Online orders count from delivery.`
                : fpp
                  ? `Selected: Free People (U.S.). Deadlines are calculated from Free People's U.S. policy (checked ${formatDate(FPR.POLICY_VERIFIED)}). Online orders count from delivery; the order date decides the 2026 holiday refund.`
                : an
                  ? `Selected: Anthropologie (U.S.). Deadlines are calculated from Anthropologie's U.S. policy (checked ${formatDate(AN.POLICY_VERIFIED)}). Online orders count from delivery.`
                : brv
                  ? `Selected: Banana Republic (U.S.). Deadlines are calculated from Banana Republic's U.S. policy (checked ${formatDate(BR.POLICY_VERIFIED)}). Online orders count from delivery. Banana Republic Factory isn't covered.`
            : lands ? "Selected: Lands\u0027 End (U.S.). Shipped returns must reach Lands\u0027 End within 90 days of shipment." : m === "reformation" ? "Selected: Reformation (U.S.). Check each item using its own delivery or purchase details."
                            : sharedPolicies[m] ? `Selected: ${currentStore.store} (U.S.).` : m === "quince" ? "Selected: Quince (U.S.). Check each item using its own delivery or purchase details."
: gs ? "Selected: GUESS (U.S.). Online deadlines count from shipment."
            : ck ? "Selected: Calvin Klein (U.S.). Online mail deadlines are based on warehouse receipt."
            : ev ? `Selected: Everlane (U.S.). Online windows use the shipment date. Check store-purchase deadlines with Everlane.`
            : `Selected: ${currentStore.store} (U.S.). Rules for ${currentStore.store} aren't supported yet: you can save the purchase and open the official policy, but no deadline is calculated.`);
  $("#gap-brand").hidden = !gap;
  $("#lulu-member").hidden = !lulu;
  $("#af-vip").hidden = !af;
  $("#hco-gold").hidden = !hco;
  $("#on-encore").hidden = !onv;
  $("#gf-encore").hidden = !gfy;
  $("#gf-proof").hidden = !gfy;
  $("#br-encore").hidden = !brv;
  $("#jc-points").hidden = !jc;
  $("#at-encore").hidden = !ath;
  $("#an-giftcard").hidden = !an; // D-56 (ANI9)
  $("#za-written").hidden = !za;
  $("#ev-payment").hidden = !ev;
  $("#co-receipt").hidden = !co;
  $("#ex-receipt").hidden = !ex;
  $("#ar-receipt").hidden = !ar;
  $("#vu-amazon").hidden = !vu; // D-60 (VUI4)
  $("#proof-row").hidden = !(hco || onv || ua || jc || ae || za || hm || pt || mw || ad || lvs || vu || ath || an || brv || ar);
  $("#proof-label").textContent = brv
    ? "Do you have proof of purchase (the receipt, the shipping confirmation email, the original credit card, or in store your Rewards phone number)?"
    : onv || ath
    ? "Do you have proof of purchase (the receipt, the shipping confirmation email, or the original credit card)?"
    : ua
      ? "Do you have proof of purchase (the receipt, gift receipt or order confirmation email)?"
    : jc
      ? "Do you have proof of purchase (the receipt or the order confirmation)?"
    : ae
      ? "Do you have proof of purchase (a receipt, invoice, order history page or order email)?"
    : za
      ? "Do you have the receipt, your Zara QR, or the order in your Zara account or email?"
    : hm ? "Do you have the receipt, or the e-receipt from your shipping confirmation email?"
    : pt
    ? "Do you have proof of purchase (the receipt, or the order number and email)?"
    : mw
    ? "Do you still have the receipt or order confirmation? (A cash purchase needs the original receipt.)"
    : ad ? "Do you have the original store receipt or the order confirmation?"
    : lvs ? "Do you have the receipt (store purchase) or the order confirmation or order number (online order)?"
    : vu ? "Do you have proof of purchase (your order number or store receipt)?"
    : an ? "Do you have the original sales receipt or order confirmation, or can the store look the purchase up in AnthroPerks?"
      : "Do you still have the receipt, invoice or order confirmation?";
  $("#third-party-choice").hidden = !(sharedPolicies[m] || gap || lulu || alo || af || nike || hco || onv || ua || jc || ae || za || hm || pt || mw || uq || ad || lvs || gfy || vu || ath || uo || fpp || an || brv || ar || ev || lands || tnf || gs || ck || th || rl || co || ex);
  if (!(sharedPolicies[m] || gap || lulu || alo || af || nike || hco || onv || ua || jc || ae || za || hm || pt || mw || uq || ad || lvs || gfy || vu || ath || uo || fpp || an || brv || ar || ev || lands || tnf || gs || ck || th || rl || co || ex) && form.channel.value === "online_third_party") form.querySelector('input[value="online_third_party"]').checked = false;
  $('.ch-text[data-ch="in_store"]').textContent = gap ? "In a Gap store" : lulu ? "In a lululemon store (not an outlet store)" : alo ? "In an ALO store in the U.S." : af ? "In an Abercrombie & Fitch or abercrombie kids store in the U.S. (not an outlet)" : nike ? "In a Nike store in the U.S." : hco ? "In a Hollister store in the U.S. (not an outlet)" : onv ? "In an Old Navy store in the U.S. (not an Old Navy Outlet)" : gfy ? "In a Gap Factory store in the U.S." : ath ? "In an Athleta store in the U.S. (not an outlet)" : ua ? "In a UA Brand House or Factory House store in the U.S." : jc ? "In a J.Crew store in the U.S. (not J.Crew Factory)" : ae ? "In an American Eagle store in the U.S. (not AE Factory, Aerie or Offline)" : za ? "In a Zara store in the U.S. (not Puerto Rico)" : hm ? "In an H&M store in the U.S. (not Puerto Rico)" : pt ? "In a Patagonia-owned store in the U.S. (not an authorized dealer)" : mw ? "In a Madewell store in the U.S." : uq ? "In a UNIQLO store in the U.S." : ad ? "At an adidas store in the U.S. (including a store-tablet order)" : lvs ? "In a Levi's® or Levi's® Outlet store in the U.S." : vu ? "In a Vuori store in the U.S. (owned & operated; not an outlet or warehouse sale)" : uo ? "In an Urban Outfitters store in the U.S." : fpp ? "In a Free People store in the U.S. (not FP Movement)" : an ? "In an Anthropologie store in the U.S. (including a Home Outlet)" : brv ? "In a Banana Republic store in the U.S. (not Banana Republic Factory)" : gs ? "In a GUESS store in the U.S." : ck ? "In a Calvin Klein store in the U.S." : ev ? "In an Everlane store in the U.S." : `In a ${currentStore.store} store`;
  $('.ch-text[data-ch="online_gap"]').textContent = gap ? "Online, shipped and sold by Gap" : lulu ? "Online from shop.lululemon.com" : alo ? "Online at aloyoga.com (U.S.)" : af ? "Online at abercrombie.com (U.S.)" : nike ? "Online at nike.com (U.S.)" : hco ? "Online at hollisterco.com (U.S., USD)" : onv ? "Online at oldnavy.gap.com (U.S.)" : gfy ? "Online at gapfactory.com (U.S.), sold by Gap Factory" : ath ? "Online at athleta.gap.com (U.S.)" : ua ? "Online at ua.com (U.S.), including store pickup" : jc ? "Online at jcrew.com (U.S., shipped to a U.S. address)" : ae ? "Online at ae.com (U.S.)" : za ? "Online at zara.com/us or the Zara app" : hm ? "Online at hm.com (U.S.), delivered or Free In-Store Pickup" : pt ? "Online at patagonia.com (U.S.)" : mw ? "Online at madewell.com or by phone, shipped to a U.S. address" : uq ? "Online at uniqlo.com (U.S.)" : ad ? "Online at adidas.com or in the adidas app (U.S.)" : lvs ? "Online at levi.com (U.S.)" : vu ? "Online at vuoriclothing.com (U.S.)" : uo ? "Online at urbanoutfitters.com, in the UO app or by phone (shipped in the U.S.)" : fpp ? "Online at freepeople.com (U.S.)" : an ? "Online at anthropologie.com, in the app or by phone, shipped to a U.S. address" : brv ? "Online at bananarepublic.gap.com (U.S.)" : gs ? "Online from guess.com (U.S.)" : ck ? "Online from calvinklein.us (U.S.)" : ev ? "Online from everlane.com, shipped to a U.S. address" : `Online from ${currentStore.store}`;
  $('.ch-text[data-ch="online_third_party"]').textContent = sharedPolicies[m] ? 'Another seller or outside the United States' : lulu
    ? "Elsewhere: a lululemon outlet store, a third-party seller or marketplace"
    : alo
      ? "Elsewhere: outside the U.S., another retailer or marketplace, or a gift"
      : af
        ? "Elsewhere: an A&F outlet, a gift receipt, outside the U.S., or another retailer"
        : nike
          ? "Elsewhere: another retailer or marketplace, outside the U.S., or a gift"
          : hco
            ? "Elsewhere: a Hollister outlet, a gift receipt, outside the U.S., or another retailer"
            : onv
              ? "Elsewhere: an Old Navy Outlet, a third-party seller or marketplace, a gift, or outside the U.S."
              : ua
                ? "Elsewhere: a gift, a purchase in Canada or outside the U.S., or another retailer"
              : jc
                ? "Elsewhere: J.Crew Factory, a Marketplace vendor, a phone order, an order placed in a store for delivery, a gift, or outside the U.S."
              : ae
                ? "Elsewhere: AE Factory, Aerie or Offline, a third-party app, a gift receipt, a cash/debit ship-home or Same Day Delivery order, or outside the U.S."
              : za
                ? "Elsewhere: a gift receipt, Puerto Rico or outside the U.S., an order placed on a store device and paid at the till, or Pre-Owned"
              : hm
              ? "Elsewhere: a gift receipt, an H&M store in Puerto Rico, or outside the U.S."
              : pt
              ? "Elsewhere: an authorized dealer, a gift, a Corporate, Team or Pro order, or outside the U.S."
              : mw
                ? "Elsewhere: an international order, a gift receipt, or another retailer"
              : uq
                ? "Elsewhere: an online gift return to the sender, another seller or marketplace, or outside the U.S."
              : ad
                ? "Elsewhere: another retailer or marketplace, a gift, or outside the U.S."
              : lvs
                ? "Elsewhere: another retailer (Macy's, Kohl's, Amazon…), or outside the U.S."
              : lands ? "Elsewhere: another seller, business or school contracts, or outside the U.S."
              : gs ? "Elsewhere, including another retailer or an international purchase"
              : ck ? "Elsewhere, including another retailer or an international purchase"
              : ev
                ? "Elsewhere: gifts, third-party sellers, purchases outside the U.S., repairs or special programs"
              : gfy
                ? "Elsewhere: Banana Republic Factory, a third-party seller or marketplace, a gift, or outside the U.S."
              : ar ? "Elsewhere, outside the U.S., received as a gift, or combining orders in one mail return"
              : vu
                ? "Elsewhere: a Vuori outlet, warehouse sale or event, a gift return, an authorized retailer, or outside the U.S."
              : ath
                ? "Elsewhere: an Athleta outlet, a third-party seller, marketplace or Shopify order, a gift, a Preloved item, or outside the U.S."
              : uo
                ? "Elsewhere: a DoorDash order, a gift, an international order, or a UO store in Canada or Europe"
              : fpp
                ? "Elsewhere: an FP Movement store, a boutique or department store, a gift, or outside the U.S."
              : an
                ? "Elsewhere: a pop-up, a gift or registry purchase, Curated by Anthropologie, DoorDash, a store in Canada, or outside the U.S."
              : brv
                ? "Elsewhere: Banana Republic Factory, a third-party seller or marketplace, a gift, or outside the U.S."
                : "Online, from a third-party seller or marketplace";
  if (th) {
    $('.ch-text[data-ch="in_store"]').textContent = "Originally purchased at a Tommy Hilfiger store";
    $('.ch-text[data-ch="online_gap"]').textContent = "Purchased directly from tommy.com in the U.S.";
    $('.ch-text[data-ch="online_third_party"]').textContent = "Other seller, marketplace, or outside the U.S.";
  }
  if (rl) {
    $('.ch-text[data-ch="in_store"]').textContent = "Purchased at a U.S. Ralph Lauren retail store";
    $('.ch-text[data-ch="online_gap"]').textContent = "Purchased directly from RalphLauren.com in the U.S.";
    $('.ch-text[data-ch="online_third_party"]').textContent = "Other seller, Factory Store, or outside the U.S.";
  }
  if (tnf) {
    $('.ch-text[data-ch="in_store"]').textContent = "Purchased in a The North Face store or Outlet";
    $('.ch-text[data-ch="online_gap"]').textContent = "Ordered from thenorthface.com (U.S.), including store pickup";
    $('.ch-text[data-ch="online_third_party"]').textContent = "Other seller or market, Renewed, gift return or warranty claim";
    $("#proof-label").textContent = "Do you have your order number or confirmation email?";
  }
  itemsEl.querySelectorAll(".gap-only").forEach((d) => { d.hidden = !gap; });
  itemsEl.querySelectorAll(".lulu-only").forEach((d) => { d.hidden = !lulu; });
  itemsEl.querySelectorAll(".alo-only").forEach((d) => { d.hidden = !alo; });
  itemsEl.querySelectorAll(".af-only").forEach((d) => { d.hidden = !af; });
  itemsEl.querySelectorAll(".nike-only").forEach((d) => { d.hidden = !nike; });
  itemsEl.querySelectorAll(".hco-only").forEach((d) => { d.hidden = !hco; });
  itemsEl.querySelectorAll(".on-only").forEach((d) => { d.hidden = !onv; });
  itemsEl.querySelectorAll(".ua-only").forEach((d) => { d.hidden = !ua; });
  itemsEl.querySelectorAll(".jc-only").forEach((d) => { d.hidden = !jc; });
  itemsEl.querySelectorAll(".ae-only").forEach((d) => { d.hidden = !ae; });
  itemsEl.querySelectorAll(".za-only").forEach((d) => { d.hidden = !za; });
  itemsEl.querySelectorAll(".hm-only").forEach((d) => { d.hidden = !hm; });
  itemsEl.querySelectorAll(".pt-only").forEach((d) => { d.hidden = !pt; });
  itemsEl.querySelectorAll(".mw-only").forEach((d) => { d.hidden = !mw; });
  itemsEl.querySelectorAll(".uq-only").forEach((d) => { d.hidden = !uq; });
  itemsEl.querySelectorAll(".ad-only").forEach((d) => { d.hidden = !ad; });
  itemsEl.querySelectorAll(".lv-only").forEach((d) => { d.hidden = !lvs; });
  itemsEl.querySelectorAll(".gf-only").forEach((d) => { d.hidden = !gfy; });
  itemsEl.querySelectorAll(".lands-only").forEach(group => { group.hidden = !lands; });
  itemsEl.querySelectorAll(".rf-only").forEach(group => { group.hidden = m !== "reformation"; });
  for (const row of itemsEl.children) showRound5(row, m);
  itemsEl.querySelectorAll(".qc-only").forEach(group => { group.hidden = m !== "quince"; });
  itemsEl.querySelectorAll(".ev-only").forEach((d) => { d.hidden = !ev; });
  itemsEl.querySelectorAll(".bean-only").forEach(d => { d.hidden = !bean; });
  itemsEl.querySelectorAll(".co-only").forEach(d => { d.hidden = !co; });
  itemsEl.querySelectorAll(".ex-only").forEach(d => { d.hidden = !ex; });
  itemsEl.querySelectorAll(".ar-only").forEach(d => { d.hidden = !ar; });
  itemsEl.querySelectorAll(".vu-only").forEach((d) => { d.hidden = !vu; });
  itemsEl.querySelectorAll(".at-only").forEach((d) => { d.hidden = !ath; });
  itemsEl.querySelectorAll(".uo-only").forEach((d) => { d.hidden = !uo; });
  itemsEl.querySelectorAll(".fp-only").forEach((d) => { d.hidden = !fpp; });
  itemsEl.querySelectorAll(".an-only").forEach((d) => { d.hidden = !an; });
  itemsEl.querySelectorAll(".br-only").forEach((d) => { d.hidden = !brv; });
  syncChannel();
}

// ---- read form → dates (D-20) and receipt ---------------------------------
const DATE_FIELDS = { purchaseDate: "Purchase date", orderDate: "Order date", deliveryDate: "Delivery date", estimatedDeliveryDate: "Estimated delivery date", shipmentDate: "Shipment date", writtenDate: "Return-by date", shippedDate: "Shipped date", asOf: "Check as of" };

// → { values: { field: iso|null }, invalid: [field] }. Invalid is kept apart from missing (MS-9).
function readDates() {
  const ch = form.channel.value || null;
  const active = ["asOf"];
  if (ch === "in_store" && !["the-north-face","everlane","lands-end","guess","calvin-klein","tommy-hilfiger"].includes(mode()) && !$("#purchaseDateUnsure").checked && !adTablet()) active.push("purchaseDate");
  if (ch === "online_gap" || ch === "online_third_party" || adTablet()) {
    active.push("orderDate");
    if (!["alo", "under-armour", "jcrew", "patagonia", "madewell", "uniqlo", "vuori", "tommy-hilfiger","ralph-lauren","the-north-face","everlane","aritzia","lands-end","ll-bean","calvin-klein","guess","columbia"].includes(mode()) && !$("#deliveryDateUnknown").checked) active.push("deliveryDate"); // ALI1, PTI2
    if ((["victorias-secret",...shippingStores,"bonobos","kohls","mango","pacsun","loft","ann-taylor","talbots","uniqlo", "urban-outfitters", "everlane", "lands-end", "guess","calvin-klein", "tommy-hilfiger","ralph-lauren"].includes(mode()) || (mode() === "aritzia" && $("#arFulfillment").value === "shipped")) && !$("#shippedDateUnknown").checked) active.push("shippedDate"); // UQI1; UOI7 (optional)
    if (["abercrombie", "hollister"].includes(mode())) active.push("estimatedDeliveryDate"); // AFI1, HI1
    if (mode() === "zara") active.push("shipmentDate"); // ZAI1
  }
  if (mode() === "zara" && $("#zaWritten").value === "yes") active.push("writtenDate"); // ZAI2
  const values = {}, invalid = [];
  for (const f of Object.keys(DATE_FIELDS)) {
    const err = $(`#${f}-error`);
    err.hidden = true; err.textContent = "";
    if (!active.includes(f)) continue;
    const raw = $(`#${f}`).value;
    const p = parseDate(raw);
    if (p.status === "invalid") { invalid.push(f); err.textContent = invalidDateMessage(DATE_FIELDS[f], raw); err.hidden = false; }
    values[f] = p.status === "ok" ? p.iso : null;
  }
  return { values, invalid };
}

function readItems() {
  return [...itemsEl.children].map((li, i) => ({
    id: `item-${i + 1}`,
    typedName: $(".f-name", li).value.trim(),
    name: $(".f-name", li).value.trim() || `Item ${i + 1}`,
    sku: $(".f-sku", li).value.trim() || null,
    category: $(".f-category", li).value,
    finalSale: $(".f-finalSale", li).value || null,
    condition: $(".f-condition", li).value || null,
  }));
}

function readReceipt(d) {
  const ch = form.channel.value || null;
  const r = { brand: $("#brand").value, channel: ch, items: readItems() };
  if (ch === "in_store") r.purchaseDate = $("#purchaseDateUnsure").checked ? "unsure" : d.purchaseDate;
  if (ch === "online_gap" || ch === "online_third_party") {
    r.orderDate = d.orderDate;
    r.deliveryDate = $("#deliveryDateUnknown").checked ? "unknown" : d.deliveryDate;
  }
  return r;
}

// A purchase from a store without supported rules: entered values only, no engine (D-17).
function readDirectoryReceipt(d) {
  const ch = form.channel.value || null;
  const channel = ch === "in_store" ? "in_store" : ch === "online_gap" ? "online" : null;
  return {
    storeId: currentStore.id,
    channel,
    purchaseDate: channel === "in_store" && !$("#purchaseDateUnsure").checked ? d.purchaseDate : null,
    orderDate: channel === "online" ? d.orderDate : null,
    deliveryDate: channel === "online" && !$("#deliveryDateUnknown").checked ? d.deliveryDate : null,
    items: readItems(),
  };
}

// ---- results --------------------------------------------------------------
function refreshRequired() {
  syncAritziaGift();
  syncHmPrice(); // D-45: the price question shows only for holiday dates, so it is required only then
  const required = new Set([$("#store-search")]);
  const channel = form.channel.value;
  if (currentStore) {
    form.querySelectorAll(".f-name").forEach(field => required.add(field));
    if (hasCalculator(currentStore)) {
      form.querySelectorAll('[name="channel"]').forEach(field => required.add(field));
      if (channel !== "online_third_party") {
        for (const field of form.querySelectorAll("select")) if (!field.closest("[hidden]")) required.add(field);
        if (channel === "in_store" && !["the-north-face","everlane","lands-end","guess","calvin-klein","tommy-hilfiger"].includes(mode()) && !$("#purchaseDateUnsure").checked && !adTablet()) required.add($("#purchaseDate"));
        if (channel === "online_gap" || adTablet()) {
          if ((sharedPolicies[mode()] && sharedPolicies[mode()].online !== "deliveryDate") || ["gap","alo","under-armour","jcrew","american-eagle","madewell","vuori","anthropologie"].includes(mode())) required.add($("#orderDate")); // VUI1 // D-56 (ANI4): the order date decides the holiday banner // AEI1: American Eagle counts from the order date
          if (!$("#actual-delivery").hidden && !["alo","under-armour","jcrew","american-eagle","zara","patagonia","madewell","uniqlo","vuori","tommy-hilfiger","ralph-lauren","the-north-face","everlane","aritzia","lands-end","ll-bean","calvin-klein","guess","columbia"].includes(mode()) && !$("#deliveryDateUnknown").checked) required.add($("#deliveryDate")); // AEI7: optional; PTI2: Patagonia's order date may be left blank (Needs confirmation)
          if (["victorias-secret",...shippingStores,"bonobos","mango","pacsun","loft","ann-taylor","talbots","uniqlo","everlane","guess","calvin-klein"].includes(mode()) && !$("#shippedDateUnknown").checked) required.add($("#shippedDate")); // UQI2: or tick "don't know"
        }
        if (mode() === "zara" && $("#zaWritten").value === "yes") required.add($("#writtenDate")); // ZAI2
      }
    }
  }
  const missing = [];
  for (const field of form.querySelectorAll("input,select")) {
    field.required = required.has(field);
    const empty = field.id === "store-search" ? !currentStore : field.name === "channel" ? !channel : !field.value.trim();
    const invalid = field.required && empty;
    if (invalid) missing.push(field);
    if (attempted && invalid) field.setAttribute("aria-invalid","true");
    else field.removeAttribute("aria-invalid");
  }
  if (!missing.length || !attempted) $("#form-errors").hidden = true;
  return missing;
}
form.addEventListener("input", refreshRequired);
form.addEventListener("change", refreshRequired);
refreshRequired();
function check() {
  // Settle the field being edited first (e.g. the keyboard's Go key submits from a date field). Its change event and the
  // MM/DD/YYYY tidy-up then happen now, not when focus later moves to the results, which would mark them stale.
  if (form.contains(document.activeElement)) document.activeElement.blur();
  attempted = true;
  const missing = refreshRequired();
  if (missing.length) {
    resultsEl.hidden = true;
    $("#form-errors").textContent = "Fill in the highlighted fields to check your items. Choose ‘Not sure’ where available.";
    $("#form-errors").hidden = false;
    missing[0].focus();
    return;
  }
  const { values, invalid } = readDates();
  const formErrors = $("#form-errors");
  if (invalid.length) {
    // MS-9: an invalid date blocks the calculation until it is corrected.
    generation++;
    resultsEl.hidden = true; resultsEl.replaceChildren(); staleNote.hidden = true;
    formErrors.textContent = "Fix the date marked above. No results are calculated until it is corrected.";
    formErrors.hidden = false;
    $(`#${invalid[0]}`).focus();
    return;
  }
  formErrors.hidden = true;
  const asOf = values.asOf ?? localToday();
  const gen = ++generation;
  resultsEl.replaceChildren();
  const h = el("h2", { tabindex: "-1", id: "results-title" }, "Results");
  const sub = el("p", { class: "muted" }, `Checked as of ${formatDate(asOf)}.`);
  resultsEl.append(h, sub);
  if (mode() in NEW_STORES) {
    const cfg = NEW_STORES[mode()];
    const receipt = cfg.read(values);
    const { items } = cfg.evaluate(receipt, asOf);
    items.forEach((it,i) => resultsEl.append(describeActions(storeItemCard(cfg,it,receipt,gen),receipt,i,asOf,cfg.evaluate,u=>storeReason(cfg,u),it)));
    resultsEl.append(el("p", { class: "muted small" }, cfg.R.SCOPE_NOTE));
  } else if (mode() === "alo") {
    const receipt = readAloReceipt(values);
    const { items } = evaluateAloReceipt(receipt, asOf);
    items.forEach((it,i) => resultsEl.append(describeActions(aloItemCard(it,receipt,gen),receipt,i,asOf,evaluateAloReceipt,aloReason,it)));
    resultsEl.append(el("p", { class: "muted small" }, ALO.SCOPE_NOTE));
  } else if (mode() === "lululemon") {
    const receipt = readLuluReceipt(values);
    const { items } = evaluateLululemonReceipt(receipt, asOf);
    items.forEach((it,i) => resultsEl.append(describeActions(luluItemCard(it,receipt,gen),receipt,i,asOf,evaluateLululemonReceipt,luluReason,it)));
    resultsEl.append(el("p", { class: "muted small" }, receipt.member ? LU.STORE_DECIDES : `${LU.NON_MEMBER} ${LU.STORE_DECIDES}`));
  } else if (mode() === "gap") {
    const receipt = readReceipt(values);
    const { items } = evaluateReceipt(receipt, asOf);
    items.forEach((it,i) => resultsEl.append(describeActions(itemCard(it,receipt,gen),receipt,i,asOf,evaluateReceipt,reasonText,it)));
    resultsEl.append(el("p", { class: "muted small" }, `${NON_MEMBER} ${STORE_DECIDES}`));
  } else {
    const receipt = readDirectoryReceipt(values);
    receipt.items.forEach((item) => resultsEl.append(directoryCard(item, receipt, gen)));
  }
  if (!portable && resultsEl.querySelector("[data-reminder-item]")) resultsEl.append(reminderButton(resultsEl));
  resultsEl.hidden = false;
  staleNote.hidden = true;
  h.focus({ preventScroll: true });
  resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function searchLink(item) {
  const fields = { name: item.typedName, sku: item.sku };
  const href = searchUrl(currentStore, fields);
  if (!href) return null;
  const t = searchTerm(currentStore, fields);
  const p = el("p", { class: "small" });
  const a = link(href, `Search ${currentStore.store} for "${t.term}"`);
  a.classList.add("item-search");
  p.append(a, el("span", { class: "muted" }, " (opens the store's site; sends only the store name and this item)"));
  // MS-7 v2: a SKU-only lookup is best effort.
  if (t.bestEffort) p.append(el("span", { class: "sku-hint" }, ` SKU search is best effort. If ${currentStore.store} shows no results, enter the item name and press Check my items again.`));
  return p;
}

function directoryCard(item, receipt, gen) {
  const card = el("article", { class: "card dir-card" });
  card.append(el("h3", {}, item.name));
  const facts = [];
  if (item.sku) facts.push(`SKU ${item.sku}`);
  if (receipt.channel === "in_store") facts.push(receipt.purchaseDate ? `Purchased ${formatDate(receipt.purchaseDate)}` : "Purchase date not entered");
  if (receipt.channel === "online") {
    facts.push(receipt.orderDate ? `Ordered ${formatDate(receipt.orderDate)}` : "Order date not entered");
    facts.push(receipt.deliveryDate ? `Delivered ${formatDate(receipt.deliveryDate)}` : "Delivery date not entered");
  }
  if (!receipt.channel) facts.push("Where you bought it: not chosen");
  card.append(el("p", { class: "small" }, `${currentStore.store} · ${facts.join(" · ")}`));
  card.append(el("p", { class: "strong no-deadline" }, "No deadline calculated"));
  card.append(el("p", { class: "dir-note" }, `Rules for ${currentStore.store} aren't supported yet, so no deadline is calculated and no reminder is offered. Check the store's official policy.`));
  const pol = policyLink(currentStore);
  const lp = el("p", { class: "small" });
  if (pol) lp.append(link(pol, `${currentStore.store} official return policy`), ` · checked ${formatDate(currentStore.checkedOn)}`);
  else lp.append(el("span", { class: "muted" }, "Policy link awaiting review."));
  card.append(lp);
  const s = searchLink(item);
  if (s) card.append(s);
  card.append(directoryKeepBlock(item, receipt, gen, pol));
  return card;
}

function directoryKeepBlock(item, receipt, gen, pol) {
  const box = el("div", { class: "keep" });
  const btn = el("button", { type: "button", class: "secondary keep-btn" }, "Keep this item (save a short note in this browser)");
  const msg = el("p", { class: "small muted", role: "status" });
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const storage = getStorage();
    const entry = makeDirectoryEntry(currentStore, receipt, item, localToday(), newId(), pol);
    const res = storage ? saveEntry(storage, entry) : { ok: false, error: "storage unavailable" };
    msg.textContent = res.ok ? "Saved to this browser. See Saved items below." : `Couldn't save in this browser (${res.error}).`;
    if (res.ok) btn.disabled = true;
    renderHistory();
  });
  box.append(btn, msg);
  return box;
}

const STATUS_TEXT = {
  eligible: "Eligible",
  not_eligible: "Not eligible",
  needs_confirmation: "Needs confirmation",
  not_supported: "Not supported",
};

function refundMethod(unit, item) {
  if (unit.status !== "eligible") return "";
  // D-49: American Eagle's refund type (full / credit / store confirms) has its own wording, so it comes before creditOnly.
  if (mode() === "american-eagle") return unit.refund ? AE.REFUND_TEXT[unit.refund](formatDate(unit.refundUntil)) : ""; // AE-R01, AEI3, AEI5
  // D-55 (UOI2): Urban Outfitters names its credit (e-merchandise credit or UO Gift Card), so it also comes before creditOnly.
  if (mode() === "urban-outfitters") return unit.creditOnly ? UOS.CREDIT_METHOD : unit.creditUntil ? UOS.REFUND_METHOD : "Original form of payment, with the store receipt";
  if (mode() === "ll-bean") return BEAN.PAYOUT[unit.payout] ?? "";
  if (mode() === "guess" && unit.creditOnly) return "Electronic merchandise return card";
  if (mode() === "guess" && unit.paymentUnknown) return "Confirm the original payment method";
  if (unit.creditOnly) return "Merchandise credit only";
  if (unit.mrc) return "Merchandise Return Card (store credit) after day 30";
  if (unit.requirements?.includes("LU-R09:return")) {
    return item.finalSale === "unsure" && item.type !== "sale" ? "Gift card only if marked Final Sale" : "In-store return for a gift card only";
  }
  if (mode() === "alo") return "Original payment method · split payments refund the gift card first";
  if (mode() === "abercrombie") return "Original payment method available";
  if (mode() === "uniqlo") return unit.requirements?.includes("UQ-R09:mail") ? "Original payment method, minus the $7 label fee (plus applicable tax) if you use UNIQLO's prepaid label" : "Original form of payment";
  if (["hollister", "old-navy", "adidas", "athleta", "banana-republic"].includes(mode())) return unit.deadline === "any_time" || unit.phase === "drop_off" ? "" : "Original form of payment";
  if (mode() === "under-armour") return "Original form of payment (UA-R09; some payment types, e.g. PayPal in store, get a UA Gift Card)";
  if (mode() === "zara") return unit.defectClaim ? "Zara inspects the item and chooses the remedy (replacement or refund)" : "Original payment method (gift-card purchases: a gift card)";
  if (mode() === "hm") return "Original payment method (H&M gift card purchases: a new e-gift card)"; // HM-R15
  if (mode() === "madewell") return "Original form of payment (gift card purchases: a new gift card)"; // MW-R03
  if (mode() === "levis") return unit.storeCredit ? LVS.STORE_CREDIT_METHOD : LVS.REFUND_METHOD[unit.via] ?? ""; // D-50 (LVI7)
  // D-63 (GFQ5): the Encore part of a Gap Factory return is a Merchandise Return Card, never a refund.
  if (mode() === "gap-factory") return unit.deadline === "any_time" ? "" : unit.mrcFrom ? `Original form of payment through ${formatDate(addDays(unit.mrcFrom, -1))}, then a Merchandise Return Card` : "Original form of payment";
  if (mode() === "tommy-hilfiger") return unit.route === "mail" ? "Refund less the $4.95 prepaid mail label fee" : "Refund or store credit according to payment and return details";
  if (mode() === "ralph-lauren") return unit.payout === "credit" ? "Virtual gift card only" : unit.payout === "unknown" ? "Payout depends on the original tender" : "Original payment method";
  if (mode() === "the-north-face") return unit.giftCard === "yes" ? "Gift card for the amount paid with a gift card" : unit.giftCard === "no" ? "Original payment method" : "Original payment method, with any gift-card portion returned to a gift card";
  if (mode() === "lands-end") return LE.payout(unit);
  if (mode() === "reformation") return unit.notes?.at(-1) || "";
  if (mode() === "quince") return unit.notes?.at(-1) || "";
  if (mode() === "everlane") return EV.payout(unit);
  if (mode() === "columbia") return unit.payout ?? "";
  if (mode() === "express") return unit.payout ?? "";
  if (mode() === "aritzia") return NEW_STORES.aritzia.payoutLine(unit);
  if (mode() === "vuori") return NEW_STORES.vuori.payoutLine(unit); // D-60 (VUI4)
  if (mode() === "free-people") return unit.payout === "refund" ? "Refund to original form of payment" : FPR.CREDIT_SHORT[unit.payout] ?? ""; // FPI2
  return "";
}

function describeActions(card, receipt, index, asOf, evaluate, explain, result) {
  const item = receipt.items[index];
  const row = itemsEl.children[index];
  const crop = orderPhoto(row);
  card.querySelector("h3").after(...(crop ? [crop] : []), photoControl(currentStore, () => ({name: item.typedName, sku: item.sku, visual: row.dataset.visualName === item.typedName ? row.dataset.visual : ""})));
  const field = mode() === "nike" ? "finalSaleLabel" : mode() === "alo" ? "type" : "finalSale";
  const scenarios = item[field] === "unsure" ? [true,false].map(isFinal => {
    const value = field === "type" ? (isFinal ? "final_sale" : "general") : (isFinal ? "yes" : "no");
    return evaluate({...receipt,items:[{...item,[field]:value}]},asOf).items[0];
  }) : null;
  for (const [i,box] of [...card.querySelectorAll(".unit")].entries()) {
    const action = box.dataset.action || (i === 0 ? "return" : "exchange");
    box.dataset.action = action;
    if (result[action]?.status === "eligible" && isIsoDate(result[action].deadline) && !(NEW_STORES[mode()]?.lowerBoundNoReminder && !canRemind(result[action]))) {
      box.dataset.reminderItem = currentStore.store + " · " + item.name + (NEW_STORES[mode()]?.reminderSuffix?.(action, result[action]) ?? reminderItemNote(action, { defectClaim: Boolean(result[action].defectClaim), dropOff: result[action].phase === "drop_off" }));
      box.dataset.deadline = result[action].deadline;
    }
    const method = action === "return" ? refundMethod(result.return,item) : "";
    if (method) box.querySelector(".unit-head").after(el("p",{class:"refund-method"},method));
    if (scenarios) {
      const list = el("div",{class:"sale-scenarios"});
      scenarios.forEach((scenario,j) => {
        const unit = scenario[action];
        const label = j === 0 ? "If marked Final Sale" : field === "type" ? "If regular clothing or accessories" : "If not marked Final Sale";
        const line = el("p");
        line.append(el("strong",{},label + ": "),STATUS_TEXT[unit.status] + ". " + explain(unit));
        if (action === "return" && j === 0 && unit.requirements?.includes("LU-R09:return")) line.append(" In-store gift card only.");
        if (unit.creditOnly) line.append(" Merchandise credit only.");
        list.append(line);
      });
      box.querySelector(".unit-head").after(list);
    }
  }
  return card;
}

function itemCard(it, receipt, gen) {
  const card = el("article", { class: "card" });
  card.append(el("h3", {}, it.name));
  card.append(unitBlock("Return", it.return, receipt, it, gen));
  card.append(unitBlock("Exchange", it.exchange, receipt, it, gen));
  card.append(keepBlock(it, receipt, gen));
  const src = receipt.items.find((x) => x.id === it.id);
  const s = src && searchLink(src);
  if (s) card.append(s);
  const links = el("p", { class: "small" });
  links.append(link(POLICY_URL, "Gap Return Policy FAQ"), " · ", link(HOWTO_URL, "How to Return or Exchange"),
    ` · verified ${formatDate(POLICY_VERIFIED)}`);
  card.append(links);
  return card;
}

function unitBlock(title, u, receipt, it, gen) {
  const box = el("section", { class: `unit s-${u.status}` });
  const head = el("div", { class: "unit-head" });
  head.append(el("span", { class: "unit-title" }, title), el("span", { class: "badge" }, STATUS_TEXT[u.status]));
  box.append(head);

  // Dates appear only on definitive answers (D-8: never on Needs confirmation).
  if (u.status === "eligible") {
    box.append(el("p", { class: "deadline" },
      u.deadline === "any_time" ? `${title} at any time.` : `${title} on or before ${formatDate(u.deadline)}.`));
  } else if (u.status === "not_eligible" && u.closedOn) {
    box.append(el("p", { class: "deadline" }, `The window closed on ${formatDate(u.closedOn)}.`));
  }
  box.append(exportControl(title, u, it, gen)); // #29: the reminder action sits right under the deadline

  box.append(el("p", {}, reasonText(u)));

  if (u.requirements?.length) {
    const ul = el("ul", { class: "reqs" });
    const where = receipt.channel === "in_store" ? "store" : "online";
    for (const id of u.requirements) {
      const basis = u.requirementCites?.[id] ?? [id];
      const key = id !== "GAP-R07" ? id : basis.includes("GAP-R08") ? `GAP-R07:exchange:${where}` : `GAP-R07:${where}`;
      ul.append(el("li", {}, `${REQUIREMENTS[key]} (${basis.join(" + ")})`));
    }
    box.append(el("p", { class: "small strong" }, "What you'll need:"), ul);
  }
  if (u.status !== "needs_confirmation" && u.cites.includes("I1")) box.append(el("p", { class: "small note" }, I1_LABEL));
  if (u.a1) box.append(el("p", { class: "small note" }, A1_LABEL));
  if (u.cites.length) box.append(el("p", { class: "small muted" }, `Based on: ${u.cites.join(", ")} (see the policy record)`));
  return box;
}

// ---- actions (#4) ---------------------------------------------------------
const BLOCK_TEXT = {
  any_time: "No calendar reminder: there is no deadline (accepted at any time).",
  needs_confirmation: "No calendar reminder until this is confirmed.",
  not_eligible: "No calendar reminder: not eligible.",
  not_supported: "No calendar reminder: not supported in version one.",
};

function isCurrent(gen) {
  if (gen === generation && !resultsEl.hidden) return true;
  staleNote.hidden = false;
  return false;
}

function exportControl(title, u, it, gen) {
  const action = title.toLowerCase();
  if (!canExport(u)) {
    return el("p", { class: "small muted export-blocked", "data-action": action }, BLOCK_TEXT[exportBlockReason(u)] ?? "No calendar reminder.");
  }
  const btn = el("button", { type: "button", class: "export", "data-action": action,
    "aria-label": `Add ${action} deadline, ${formatDate(u.deadline)}, to calendar (.ics file)` }, "Add to calendar");
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const summary = `Last day to ${action}: ${it.name} (Gap)`;
    const description = [
      `Gap ${action} deadline (all-day): ${formatDate(u.deadline)}. This reminder alerts one day before.`,
      reasonText(u),
      ...(u.a1 ? [A1_LABEL] : []),
      `Policy: ${POLICY_URL} (verified ${POLICY_VERIFIED}). ${STORE_DECIDES}`,
    ].join("\n");
    const text = buildIcs({ uid: `${newId()}@return-window.local`, dtstamp: utcStamp(new Date()), date: u.deadline, summary, description });
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = el("a", { href: url, download: icsFilename(it.name, action, u.deadline) });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  return btn;
}

function keepBlock(it, receipt, gen) {
  const box = el("div", { class: "keep" });
  const btn = el("button", { type: "button", class: "secondary keep-btn" }, "Keep this item (save a short note in this browser)");
  const msg = el("p", { class: "small muted", role: "status" });
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const storage = getStorage();
    const item = receipt.items.find((x) => x.id === it.id) ?? { name: it.name };
    const res = storage ? saveEntry(storage, makeKeepEntry(receipt, item, localToday(), newId())) : { ok: false, error: "storage unavailable" };
    msg.textContent = res.ok ? "Saved to this browser. See Saved items below." : `Couldn't save in this browser (${res.error}).`;
    if (res.ok) btn.disabled = true;
    renderHistory();
  });
  box.append(btn, msg);
  return box;
}

function renderHistory() {
  const sec = $("#history");
  const storage = getStorage();
  const list = storage ? loadHistory(storage) : [];
  sec.replaceChildren(el("h2", {}, "Saved items"));
  if (!storage) { sec.append(el("p", { class: "muted small" }, "This browser is blocking local storage, so Keep can't save items here.")); return; }
  if (!list.length) { sec.append(el("p", { class: "muted small" }, "Nothing saved yet. Use \"Keep this item\" on a result.")); return; }
  const ul = el("ul", { class: "history" });
  for (const e of list) {
    const li = el("li", { "data-id": e.id });
    if (e.note) {
      // #8: directory-only purchase: entered dates only, never a computed date
      const parts = [e.itemName, e.store, `${e.dateLabel} ${e.date ? formatDate(e.date) : "(date not entered)"}`];
      if (e.deliveryDate) parts.push(`Delivered ${formatDate(e.deliveryDate)}`);
      parts.push(e.note, `saved ${formatDate(e.savedOn)}`);
      li.append(el("span", {}, parts.join(" · ")));
      if (e.policyUrl) li.append(" ", link(e.policyUrl, "policy"));
    } else {
      li.append(el("span", {}, `${e.itemName} · ${e.store} · ${e.dateLabel} ${e.date ? formatDate(e.date) : "(date unknown)"} · ${e.decision} · saved ${formatDate(e.savedOn)}`));
    }
    const del = el("button", { type: "button", class: "link" }, "Delete");
    del.addEventListener("click", () => { deleteEntry(storage, e.id); renderHistory(); });
    li.append(del);
    ul.append(li);
  }
  const clear = el("button", { type: "button", class: "link" }, "Delete all saved items");
  clear.addEventListener("click", () => { clearHistory(storage); renderHistory(); });
  sec.append(ul, clear);
}

function reasonText(u) {
  const r = u.reason;
  switch (r.kind) {
    case "missing_input":
      if (r.detail && DATE_CONFLICTS[r.detail]) return DATE_CONFLICTS[r.detail];
      return `To answer, we need ${r.fields.map((f) => FIELD_LABELS[f] ?? f).join("; and ")}.`;
    case "policy_ambiguity":
      return REASONS[r.id];
    case "not_supported":
      return NOT_SUPPORTED[r.id];
    case "window_closed":
      if (r.basis) return CLOSED_NO_DATE[r.basis];
      return "Gap's return and exchange window for this purchase has passed.";
    case "rule":
      if (r.id) return REASONS[r.id];
      if (u.deadline === "any_time") return REASONS["GAP-R06"];
      return u.cites.includes("GAP-R03")
        ? "Within Gap's holiday return period."
        : u.cites.includes("I4")
          ? "Within Gap's 30-day window, counted from the delivery date."
          : "Within Gap's 30-day window, counted from the purchase date.";
    default:
      return "";
  }
}

// ---- lululemon calculator (#24, D-22–D-25) ----------------------------------
// Separate from the Gap render path above, which is unchanged. Texts and IDs come from src/rules/lululemon.js.
function readLuluReceipt(d) {
  const ch = form.channel.value || null;
  const r = {
    channel: ch,
    items: [...itemsEl.children].map((li, i) => ({
      id: `item-${i + 1}`,
      typedName: $(".f-name", li).value.trim(),
      name: $(".f-name", li).value.trim() || `Item ${i + 1}`,
      sku: $(".f-sku", li).value.trim() || null,
      type: $(".f-luluType", li).value,
      condition: $(".f-luluCondition", li).value || null,
      tags: $(".f-luluTags", li).value || null,
      finalSale: $(".f-luluFinalSale", li).value, // "" = not answered yet (D-30, LI9)
    })),
    member: $("#luluMember").value || null, // D-30 (LI3): yes | no | unsure
  };
  if (ch === "in_store") r.purchaseDate = $("#purchaseDateUnsure").checked ? "unsure" : d.purchaseDate;
  if (ch === "online_gap" || ch === "online_third_party") {
    r.orderDate = d.orderDate;
    r.deliveryDate = $("#deliveryDateUnknown").checked ? "unknown" : d.deliveryDate;
  }
  return r;
}

function luluItemCard(it, receipt, gen) {
  const card = el("article", { class: "card lulu-card" });
  card.append(el("h3", {}, it.name));
  card.append(luluUnitBlock("Return", it.return, it, gen));
  card.append(luluUnitBlock("Exchange", it.exchange, it, gen));
  const box = el("div", { class: "keep" });
  const btn = el("button", { type: "button", class: "secondary keep-btn" }, "Keep this item (save a short note in this browser)");
  const msg = el("p", { class: "small muted", role: "status" });
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const storage = getStorage();
    const item = receipt.items.find((x) => x.id === it.id) ?? { name: it.name };
    const res = storage ? saveEntry(storage, makeKeepEntry(receipt, item, localToday(), newId(), "lululemon")) : { ok: false, error: "storage unavailable" };
    msg.textContent = res.ok ? "Saved to this browser. See Saved items below." : `Couldn't save in this browser (${res.error}).`;
    if (res.ok) btn.disabled = true;
    renderHistory();
  });
  box.append(btn, msg);
  card.append(box);
  const src = receipt.items.find((x) => x.id === it.id);
  const s = src && searchLink(src);
  if (s) card.append(s);
  const links = el("p", { class: "small" });
  links.append(link(LU.POLICY_URL, "lululemon Return Policy"), " · ", link(LU.RETURNS_URL, "Returns and Refunds"),
    ` · verified ${formatDate(LU.POLICY_VERIFIED)}`);
  card.append(links);
  return card;
}

function luluUnitBlock(title, u, it, gen) {
  const box = el("section", { class: `unit s-${u.status}` });
  const head = el("div", { class: "unit-head" });
  head.append(el("span", { class: "unit-title" }, title), el("span", { class: "badge" }, STATUS_TEXT[u.status]));
  box.append(head);
  // Dates appear only on definitive answers (D-8).
  if (u.status === "eligible") box.append(el("p", { class: "deadline" }, `${title} on or before ${formatDate(u.deadline)}.`));
  else if (u.status === "not_eligible" && u.closedOn) box.append(el("p", { class: "deadline" }, `The window closed on ${formatDate(u.closedOn)}.`));
  box.append(luluExportControl(title, u, it, gen)); // #29
  box.append(el("p", {}, luluReason(u)));
  if (u.requirements?.length) {
    const ul = el("ul", { class: "reqs" });
    for (const id of u.requirements) ul.append(el("li", {}, `${LU.REQUIREMENTS[id]} (${id.split(":")[0]})`));
    box.append(el("p", { class: "small strong" }, "What you'll need:"), ul);
  }
  if (u.status !== "needs_confirmation" && u.cites.includes("LU-R03")) box.append(el("p", { class: "small note" }, LU.HOLIDAY_LABEL));
  if (u.a1) box.append(el("p", { class: "small note" }, LU.LA1_LABEL));
  if (u.cites.length) box.append(el("p", { class: "small muted" }, `Based on: ${u.cites.join(", ")} (see the lululemon policy record)`));
  return box;
}

function luluReason(u) {
  const r = u.reason;
  switch (r.kind) {
    case "missing_input":
      if (r.detail && LU.DATE_CONFLICTS[r.detail]) return LU.DATE_CONFLICTS[r.detail];
      return `To answer, we need ${r.fields.map((f) => LU.FIELD_LABELS[f] ?? f).join("; and ")}.`;
    case "policy_ambiguity":
      return LU.REASONS[r.id];
    case "not_supported":
      return LU.NOT_SUPPORTED[r.id];
    case "window_closed":
      return r.basis ? LU.CLOSED_NO_DATE[r.basis] : "lululemon's window for this purchase has passed.";
    case "rule":
      if (r.id) return LU.REASONS[r.text ?? r.id];
      if (u.cites.includes("LU-R03")) return "Within lululemon's holiday return and exchange period.";
      if (u.cites.includes("LU-R10")) return "Within lululemon's 30-day footwear window, counted from the purchase date.";
      if (u.cites.includes("LI4")) return "Within lululemon's 30-day window (the order date and the delivery date give the same last day).";
      if (u.cites.includes("LU-R02") && !u.cites.includes("LU-R01")) return "Within lululemon's 30-day window, counted from the delivery date.";
      return "Within lululemon's 30-day window, counted from the purchase date.";
    default:
      return "";
  }
}

function luluExportControl(title, u, it, gen) {
  const action = title.toLowerCase();
  if (!canExport(u)) {
    return el("p", { class: "small muted export-blocked", "data-action": action }, BLOCK_TEXT[exportBlockReason(u)] ?? "No calendar reminder.");
  }
  const btn = el("button", { type: "button", class: "export", "data-action": action,
    "aria-label": `Add ${action} deadline, ${formatDate(u.deadline)}, to calendar (.ics file)` }, "Add to calendar");
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const summary = `Last day to ${action}: ${it.name} (lululemon)`;
    const description = [
      `lululemon ${action} deadline (all-day): ${formatDate(u.deadline)}. This reminder alerts one day before.`,
      luluReason(u),
      ...(u.a1 ? [LU.LA1_LABEL] : []),
      `Policy: ${LU.POLICY_URL} (verified ${LU.POLICY_VERIFIED}). ${LU.STORE_DECIDES}`,
    ].join("\n");
    const text = buildIcs({ uid: `${newId()}@return-window.local`, dtstamp: utcStamp(new Date()), date: u.deadline, summary, description });
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = el("a", { href: url, download: icsFilename(it.name, action, u.deadline) });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  return btn;
}

// ---- Alo calculator (#25, D-26, D-27) ----------------------------------------
// Separate from the Gap and lululemon render paths. Texts and IDs come from src/rules/alo.js.
function readAloReceipt(d) {
  const ch = form.channel.value || null;
  const r = {
    channel: ch,
    items: [...itemsEl.children].map((li, i) => ({
      id: `item-${i + 1}`,
      typedName: $(".f-name", li).value.trim(),
      name: $(".f-name", li).value.trim() || `Item ${i + 1}`,
      sku: $(".f-sku", li).value.trim() || null,
      type: $(".f-aloType", li).value,
      condition: $(".f-aloCondition", li).value || null,
      parts: $(".f-aloParts", li).value || null,
      // Only an Exchange Only item has this question; for any other type a leftover value is ignored.
      exchangeFor: $(".f-aloType", li).value === "exchange_only" ? $(".f-aloExchangeFor", li).value || null : null,
    })),
  };
  if (ch === "in_store") r.purchaseDate = $("#purchaseDateUnsure").checked ? "unsure" : d.purchaseDate;
  if (ch === "online_gap" || ch === "online_third_party") r.orderDate = d.orderDate; // ALI1: delivery date not used
  return r;
}

function aloItemCard(it, receipt, gen) {
  const card = el("article", { class: "card alo-card" });
  card.append(el("h3", {}, it.name));
  card.append(aloUnitBlock("Return (refund)", "return", it.return, it, gen));
  card.append(aloUnitBlock("Exchange", "exchange", it.exchange, it, gen));
  const box = el("div", { class: "keep" });
  const btn = el("button", { type: "button", class: "secondary keep-btn" }, "Keep this item (save a short note in this browser)");
  const msg = el("p", { class: "small muted", role: "status" });
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const storage = getStorage();
    const item = receipt.items.find((x) => x.id === it.id) ?? { name: it.name };
    const res = storage ? saveEntry(storage, makeKeepEntry(receipt, item, localToday(), newId(), "Alo")) : { ok: false, error: "storage unavailable" };
    msg.textContent = res.ok ? "Saved to this browser. See Saved items below." : `Couldn't save in this browser (${res.error}).`;
    if (res.ok) btn.disabled = true;
    renderHistory();
  });
  box.append(btn, msg);
  card.append(box);
  const src = receipt.items.find((x) => x.id === it.id);
  const s = src && searchLink(src);
  if (s) card.append(s);
  const links = el("p", { class: "small" });
  links.append(link(ALO.POLICY_URL, "Alo Returns & Support"), " · ", link(ALO.REFUND_POLICY_URL, "Refund policy"),
    ` · verified ${formatDate(ALO.POLICY_VERIFIED)}`);
  card.append(links);
  return card;
}

function aloUnitBlock(title, action, u, it, gen) {
  const box = el("section", { class: `unit s-${u.status}` });
  const head = el("div", { class: "unit-head" });
  head.append(el("span", { class: "unit-title" }, title), el("span", { class: "badge" }, STATUS_TEXT[u.status]));
  box.append(head);
  const verb = action === "return" ? (u.creditOnly ? "Return for merchandise credit" : "Return for a refund") : "Exchange";
  // Dates appear only on definitive answers (D-8).
  if (u.status === "eligible") box.append(el("p", { class: "deadline" }, `${verb} on or before ${formatDate(u.deadline)}.`));
  else if (u.status === "not_eligible" && u.closedOn) box.append(el("p", { class: "deadline" }, `The window closed on ${formatDate(u.closedOn)}.`));
  box.append(aloExportControl(action, u, it, gen)); // #29
  box.append(el("p", {}, aloReason(u)));
  const scopeNote = aloScopeNote(u);
  if (scopeNote) box.append(el("p", { class: "small note exchange-scope" }, scopeNote));
  if (u.holidayMayExtend) box.append(el("p", { class: "small note holiday-may-extend" }, ALO.HOLIDAY_MAY_EXTEND[u.holidayMayExtend]));
  if (u.requirements?.length) {
    const ul = el("ul", { class: "reqs" });
    for (const id of u.requirements) ul.append(el("li", {}, `${ALO.REQUIREMENTS[id]} (${id.split(":")[0]})`));
    box.append(el("p", { class: "small strong" }, "What you'll need:"), ul);
  }
  if (u.status !== "needs_confirmation" && u.cites.includes("ALO-R02")) box.append(el("p", { class: "small note" }, ALO.HOLIDAY_LABEL));
  if (u.a1) box.append(el("p", { class: "small note" }, ALO.AA1_LABEL));
  if (u.cites.length) box.append(el("p", { class: "small muted" }, `Based on: ${u.cites.join(", ")} (see the Alo policy record)`));
  return box;
}

// The exchange's scope: Exchange Only items, size only (ALO-R07); regular merchandise, general eligibility (ALO-R11).
function aloScopeNote(u) {
  if (u.exchangeScope === "same_item_other_size") return ALO.SIZE_ONLY_NOTE;
  return ALO.EXCHANGE_SCOPE_NOTES[u.exchangeScope] ?? null;
}

function aloReason(u) {
  const r = u.reason;
  switch (r.kind) {
    case "missing_input":
      return `To answer, we need ${r.fields.map((f) => ALO.FIELD_LABELS[f] ?? f).join("; and ")}.`;
    case "policy_ambiguity":
      return ALO.REASONS[r.id];
    case "not_supported":
      return ALO.NOT_SUPPORTED[r.id];
    case "window_closed":
      return r.basis ? ALO.CLOSED_NO_DATE[r.basis] : "Alo's window for this purchase has passed.";
    case "rule":
      if (r.id) return ALO.REASONS[r.text ?? r.id];
      if (u.cites.includes("ALO-R02")) return "Within Alo's 2026 holiday refund period.";
      if (u.cites.includes("ALI1")) return "Within Alo's 30-day window, counted from the order date.";
      return "Within Alo's 30-day window, counted from the purchase date.";
    default:
      return "";
  }
}

function aloExportControl(action, u, it, gen) {
  if (!canExport(u)) {
    return el("p", { class: "small muted export-blocked", "data-action": action }, BLOCK_TEXT[exportBlockReason(u)] ?? "No calendar reminder.");
  }
  const label = action === "return" ? "refund" : "exchange";
  const btn = el("button", { type: "button", class: "export", "data-action": action },
    "Add to calendar");
  btn.setAttribute("aria-label", `Add ${label} deadline, ${formatDate(u.deadline)}, to calendar (.ics file)`);
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const summary = `Last day to ${action === "return" ? "return for a refund" : "exchange"}: ${it.name} (Alo)`;
    const description = [
      `Alo ${label} deadline (all-day): ${formatDate(u.deadline)}. This reminder alerts one day before.`,
      aloReason(u),
      ...(aloScopeNote(u) ? [aloScopeNote(u)] : []),
      ...(u.holidayMayExtend ? [ALO.HOLIDAY_MAY_EXTEND[u.holidayMayExtend]] : []),
      ...(u.a1 ? [ALO.AA1_LABEL] : []),
      `Policy: ${ALO.POLICY_URL} (verified ${ALO.POLICY_VERIFIED}).`,
    ].join("\n");
    const text = buildIcs({ uid: `${newId()}@return-window.local`, dtstamp: utcStamp(new Date()), date: u.deadline, summary, description });
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = el("a", { href: url, download: icsFilename(it.name, label, u.deadline) });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  return btn;
}

// ---- Abercrombie & Fitch and Nike calculators (D-35, D-36) ------------------
// One render path for both; texts and IDs come only from each store's own rules module.
function readStoreDates(r, d, { estimated = false } = {}) {
  const ch = form.channel.value || null;
  if (ch === "in_store") r.purchaseDate = $("#purchaseDateUnsure").checked ? "unsure" : d.purchaseDate;
  if (ch === "online_gap" || ch === "online_third_party") {
    r.orderDate = d.orderDate;
    r.deliveryDate = $("#deliveryDateUnknown").checked ? "unknown" : d.deliveryDate;
    if (estimated) r.estimatedDeliveryDate = d.estimatedDeliveryDate;
  }
  return r;
}
const baseItem = (li, i) => ({ id: `item-${i + 1}`, typedName: $(".f-name", li).value.trim(), name: $(".f-name", li).value.trim() || `Item ${i + 1}`,
  sku: $(".f-sku", li).value.trim() || null });

const NEW_STORES = {
  abercrombie: {
    R: AF, name: "A&F", label: "Abercrombie & Fitch", evaluate: evaluateAbercrombieReceipt,
    read: (d) => readStoreDates({ channel: form.channel.value || null, vip: $("#afVip").value || null,
      items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), finalSale: $(".f-afFinalSale", li).value, condition: $(".f-afCondition", li).value || null })) },
    d, { estimated: true }),
    links: [[AF.ONLINE_POLICY_URL, "A&F online returns & exchanges"], [AF.INSTORE_POLICY_URL, "In-store returns & exchanges"]],
    dayLabel: AF.AFA1_LABEL,
    windowText: (u) => (u.cites.includes("AF-R06") ? "Within A&F's holiday refund period (purchases November 1 – December 31)."
      : `Within A&F's ${u.cites.includes("AF-R05") ? 60 : 30}-day window, counted from the ${u.cites.includes("AFI1") ? "delivery date" : "purchase date"}.`),
    notes: (u) => [
      ...(u.status === "eligible" && u.estimateMayExtend ? [AF.AT_LEAST_NOTE] : []),
      ...(u.status === "eligible" && u.vipMayExtend ? [AF.VIP_MAY_EXTEND_NOTE] : []),
      ...(u.creditOnly ? [AF.CREDIT_ONLY_NOTE] : []),
      ...(u.status !== "needs_confirmation" && u.cites.includes("AF-R06") ? [AF.HOLIDAY_LABEL] : []),
    ],
  },
  nike: {
    R: NK, name: "Nike", label: "Nike", evaluate: evaluateNikeReceipt,
    read: (d) => {
      const r = readStoreDates({ channel: form.channel.value || null,
        items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-nikeType", li).value, finalSaleLabel: $(".f-nikeFinalSale", li).value,
          condition: $(".f-nikeCondition", li).value || null })) }, d);
      if (r.channel === "in_store" && $("#nikeStoreType").value === "clearance") r.channel = "clearance"; // NI7, NK-R06
      return r;
    },
    links: [[NK.POLICY_URL, "Nike return policy"], [NK.HOW_TO_URL, "How to return or exchange"]],
    dayLabel: NK.NA1_LABEL,
    windowText: (u) => `Within Nike's 60-day window, counted from the ${u.cites.includes("NI1") ? "delivery date" : "purchase date"}.`,
    notes: (u) => [...(u.status === "eligible" ? [NK.EXCEPTIONS_NOTE] : []), ...(u.status === "not_eligible" && u.closedOn ? [NK.WARRANTY_NOTE] : [])],
  },
};

// ---- Hollister and Old Navy calculators (D-41, D-42, D-43) -------------------
const lowerBoundNotes = (R, u) => (u.status === "eligible" && u.atLeast ? (u.mayExtend ?? []).map((m) => R.AT_LEAST_NOTES[m]).filter(Boolean) : []);
NEW_STORES.hollister = {
  R: HCO, name: "Hollister", label: "Hollister", evaluate: evaluateHollisterReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, gold: $("#hcoGold").value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-hcoType", li).value, finalSale: $(".f-hcoFinalSale", li).value,
      condition: $(".f-hcoCondition", li).value || null })) }, d, { estimated: true }),
  links: [[HCO.ONLINE_POLICY_URL, "Hollister online returns & exchanges"], [HCO.INSTORE_POLICY_URL, "In-store returns & exchanges"]],
  dayLabel: HCO.HA1_LABEL,
  windowText: (u) => (u.cites.includes("HCO-R05") && !u.a1 ? "Within Hollister's holiday refund period (2026 season: purchases November 1 – December 31)."
    : `Within Hollister's ${u.cites.includes("HCO-R04") ? 60 : 30}-day window, counted from the ${u.cites.includes("HI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(HCO, u),
    ...(u.creditOnly ? [HCO.CREDIT_ONLY_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("HCO-R05") && !u.a1 ? [HCO.HOLIDAY_LABEL] : []),
  ],
};
NEW_STORES["old-navy"] = {
  R: ONV, name: "Old Navy", label: "Old Navy", evaluate: evaluateOldNavyReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, encoreTier: $("#onEncore").value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-onType", li).value, finalSale: $(".f-onFinalSale", li).value,
      condition: $(".f-onCondition", li).value || null })) }, d),
  links: [[ONV.POLICY_URL, ONV.POLICY_LINK_LABEL]],
  dayLabel: ONV.ONA1_LABEL,
  windowText: (u) => (u.cites.includes("ON-R02") && !u.a1 ? "Within Old Navy's holiday return period (2026 season: purchases October 15 – December 24)."
    : `Within Old Navy's ${u.mrc || (u.cites.includes("ON-R03") && u.deadline) ? "Encore" : "30-day"} window, counted from the ${u.cites.includes("ONI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(ONV, u),
    ...(u.mrc ? [ONV.MRC_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("ON-R02") && !u.a1 ? [ONV.HOLIDAY_LABEL] : []),
  ],
};
// ---- Madewell calculator (D-48, D-43) ---------------------------------------
// MWI2 (MWQ2): the refund date is when Madewell must have received and processed the return; the exchange date is
// the last day to request the exchange. Online orders can go back by mail, so they get the transit/processing note.
const mwRefundDate = (action, u) => action === "return" && !u.holiday;
NEW_STORES.madewell = {
  R: MW, name: "Madewell", label: "Madewell", evaluate: evaluateMadewellReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => {
      const [type, tags] = $(".f-mwType", li).value.split(":"); // MWI8: "swim_intimates:yes|no|unsure"
      return { ...baseItem(li, i), type, ...(tags ? { tagsLiner: tags } : {}), exclusion: $(".f-mwExclusion", li).value || null,
        condition: $(".f-mwCondition", li).value || null };
    }) }, d),
  links: [[MW.POLICY_URL, MW.POLICY_LINK_LABEL]],
  dayLabel: MW.MWA1_LABEL,
  deadlineLine: (action, u) => {
    const date = formatDate(u.deadline);
    if (u.atLeast) return action === "return"
      ? `Refund to your original payment: eligible at least through ${date}, the date by which Madewell must receive and process the return.`
      : `Exchange: eligible at least through ${date}.`;
    if (u.holiday) return `${action === "return" ? MW.HOLIDAY_REFUND_LINE : "Exchange, under Madewell's holiday extension: request on or before"} ${date}.`;
    return `${action === "return" ? MW.REFUND_LINE : MW.EXCHANGE_LINE} ${date}.`;
  },
  windowText: (u) => (u.holiday ? "Within Madewell's 2026 holiday extension (online orders placed Nov 4 – Dec 8, 2026)."
    : `Within Madewell's 30-day window, counted from the ${u.cites.includes("MWI1") && u.requirements?.includes("MW-R08:online") ? "order date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(MW, u),
    ...(u.status === "eligible" && u.mailNote ? [MW.MAIL_NOTE] : []),
    ...(u.status === "eligible" && u.holiday && u.mailNote ? [MW.HOLIDAY_RECEIPT_NOTE] : []),
    ...(u.status === "eligible" && u.defective ? [MW.DEFECTIVE_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.holiday ? [MW.HOLIDAY_LABEL] : []),
    ...(u.status === "eligible" && u.mailNote !== undefined ? [MW.REFUND_NOTE] : []),
  ],
  reminderSuffix: (action, u) => (mwRefundDate(action, u) ? " (Madewell must receive and process the return by this date)" : ""),
  // MWI2: a refund date is when Madewell must have received and processed the return; other units use the shared wording.
  icsSummary: (action, u, it) => (mwRefundDate(action, u) ? `Madewell must receive and process your return: ${it.name}` : null),
};

// ---- Under Armour calculator (D-52, D-43) -----------------------------------
NEW_STORES["under-armour"] = {
  R: UA, name: "Under Armour", label: "Under Armour", evaluate: evaluateUnderArmourReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-uaType", li).value, finalSale: $(".f-uaFinalSale", li).value,
      condition: $(".f-uaCondition", li).value || null })) }, d),
  links: [[UA.POLICY_URL, "Under Armour return and exchange policy"], [UA.HOLIDAY_URL, "Extended holiday returns & exchanges"]],
  dayLabel: UA.UAA1_LABEL,
  windowText: (u) => `Within Under Armour's ${u.holiday ? "90-day holiday" : "60-day"} window, counted from the ${u.requirements?.includes("UA-R08:online") ? "order date" : "purchase date"}.`,
  notes: (u) => [...lowerBoundNotes(UA, u), ...(u.status === "eligible" && u.holiday ? [UA.HOLIDAY_LABEL] : [])],
};

// ---- J.Crew calculator (D-47, D-43) -----------------------------------------
NEW_STORES.jcrew = {
  R: JC, name: "J.Crew", label: "J.Crew", evaluate: evaluateJCrewReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value, loyaltyPoints: $("#jcPoints").value || null,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-jcType", li).value, liner: $(".f-jcLiner", li).value || null,
      finalSale: $(".f-jcFinalSale", li).value, excluded: $(".f-jcExcluded", li).value || null, condition: $(".f-jcCondition", li).value || null,
      fullPrice: $(".f-jcFullPrice", li).value || null })) }, d),
  links: [[JC.POLICY_URL, "J.Crew returns & exchanges"], [JC.FAQ_URL, "Customer Service FAQ"]],
  dayLabel: JC.JCA1_LABEL,
  windowText: (u) => (u.cites.includes("JC-R03") && !u.a1 ? "Within J.Crew's 2026 holiday period (orders purchased November 4 – December 8, 2026)."
    : `Within J.Crew's 30-day window, counted from the ${u.cites.includes("JCI1") ? "order date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(JC, u),
    // JCI2 (JCQ2): the date is the last day to request a return; the refund condition is explained separately.
    ...(u.status === "eligible" && u.requirements?.some((r) => r.startsWith("JC-R07")) ? [JC.REFUND_TIMING_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("JC-R03") && !u.a1 ? [JC.HOLIDAY_LABEL] : []),
  ],
};

// ---- American Eagle calculator (D-49) ---------------------------------------
NEW_STORES["american-eagle"] = {
  R: AE, name: "American Eagle", label: "American Eagle", evaluate: evaluateAmericanEagleReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), finalSale: $(".f-aeFinalSale", li).value, condition: $(".f-aeCondition", li).value || null })) }, d),
  links: [[AE.POLICY_URL, AE.POLICY_LINK_LABEL]],
  dayLabel: AE.AEA1_LABEL,
  // AE-R01 + AEI3: an Eligible return before the credit-only days is "Return" (refund type shown beside it), not "Return for a refund".
  returnVerb: (u) => (u.creditOnly ? null : "Return"),
  windowText: (u) => (u.holiday ? "Within American Eagle's holiday return period (2026 season: purchases on or after Oct. 23)."
    : `Within American Eagle's ${u.cites.includes("AE-R07") ? "60-day exchange" : "60-day return"} window, counted from the ${u.cites.includes("AEI1") ? "order date (7 extra days for online orders)" : "purchase date"}.`),
  notes: (u) => [
    ...(u.shipped ? [AE.SHIPPED_NOTE] : []),
    ...lowerBoundNotes(AE, u),
    ...(u.refund === "store_confirms" ? [AE.STORE_CONFIRMS_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.holiday ? [AE.HOLIDAY_LABEL] : []),
  ],
};

// ---- Zara calculator (D-46) -------------------------------------------------
NEW_STORES.zara = {
  R: ZA, name: "Zara", label: "Zara", evaluate: evaluateZaraReceipt, lowerBoundNoReminder: true,
  read: (d) => {
    const r = readStoreDates({ channel: form.channel.value || null, written: $("#zaWritten").value, proof: $("#proofOfPurchase").value,
      items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-zaType", li).value, packaging: $(".f-zaPackaging", li).value || null,
        sale: $(".f-zaSale", li).value || null, condition: $(".f-zaCondition", li).value || null })) }, d);
    if (r.channel === "online_gap" || r.channel === "online_third_party") r.shipmentDate = d.shipmentDate; // ZAI1
    if (r.written === "yes") r.writtenDate = d.writtenDate; // ZAI2
    return r;
  },
  links: [[ZA.POLICY_URL, "Zara: How to return"], [ZA.EXCHANGE_URL, "How to make an exchange"], [ZA.SPECIAL_URL, "Special return conditions"]],
  dayLabel: ZA.ZAA1_LABEL,
  windowText: (u) => (u.written ? "Within the longer return period printed on your Zara receipt, confirmation or order detail."
    : u.mayExtend?.includes("shipment") ? ZA.NO_SHIPMENT_WINDOW // ZAI1: no shipment date entered, so the date counts from the order date
    : `Within Zara's 30-day window, counted from the ${u.cites.includes("ZAI1") ? "shipment date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(ZA, u),
    ...(u.status === "eligible" && u.latest ? [ZA.LATEST_NOTE(formatDate(u.latest))] : []),
    ...(u.status !== "needs_confirmation" && u.written ? [ZA.WRITTEN_LABEL] : []),
  ],
};

// ---- H&M calculator (D-45) ---------------------------------------------------
NEW_STORES.hm = {
  R: HM, name: "H&M", label: "H&M", evaluate: evaluateHmReceipt, lowerBoundNoReminder: true,
  read: (d) => {
    const r = readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
      items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-hmType", li).value, collab: $(".f-hmCollab", li).value,
        finalSale: $(".f-hmFinalSale", li).value, condition: $(".f-hmCondition", li).value || null,
        pricePaid: $(".hm-price", li).hidden ? null : $(".f-hmPrice", li).value })) }, d);
    // HMI12 (HMQ7): a Free In-Store Pickup order counts from the actual pickup date (entered in the delivery-date box).
    if (r.channel === "online_gap" && $("#hmFulfillment").value === "pickup") { r.fulfillment = "pickup"; r.pickupDate = r.deliveryDate; delete r.deliveryDate; }
    return r;
  },
  links: [[HM.POLICY_URL, HM.POLICY_LINK_LABEL], [HM.CONTACT_URL, HM.CONTACT_LINK_LABEL]],
  dayLabel: HM.HMA1_LABEL,
  windowText: (u) => (u.cites.includes("HM-R10") && !u.a1 && u.deadline ? "Within H&M's 2026 holiday return period (full-price items bought November 1 – December 25, 2026)."
    : `Within H&M's 30-day window, counted from the ${u.cites.includes("HMI12") ? "pickup date" : u.cites.includes("HMI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(HM, u),
    ...(u.status !== "needs_confirmation" && u.cites.includes("HM-R10") && !u.a1 ? [HM.HOLIDAY_LABEL] : []),
  ],
};

// ---- Patagonia calculator (D-53) ------------------------------------------
// Patagonia sets no return deadline (PT-R02): units carry no date and never offer a calendar or email reminder (PTI1, PTI9).
NEW_STORES.patagonia = {
  R: PT, name: "Patagonia", label: "Patagonia", evaluate: evaluatePatagoniaReceipt, noDeadline: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-ptType", li).value, condition: $(".f-ptCondition", li).value || null })) }, d),
  links: [[PT.POLICY_URL, "Patagonia return policy"], [PT.EXCHANGE_URL, "How to make an exchange"], [PT.IRONCLAD_URL, "Ironclad Guarantee"]],
  dayLabel: PT.PTA1_LABEL,
  windowText: (u) => PT.REASONS[u.reason.text],
  notes: (u) => (u.status === "eligible" && u.reviewAfter ? [PT.REVIEW_NOTE(formatDate(u.reviewAfter))] : []),
};

// ---- UNIQLO calculator (D-44) ------------------------------------------------
NEW_STORES.uniqlo = {
  R: UQ, name: "UNIQLO", label: "UNIQLO", evaluate: evaluateUniqloReceipt, lowerBoundNoReminder: true,
  read: (d) => {
    const ch = form.channel.value || null;
    const r = readStoreDates({ channel: ch, receiptType: $("#uqReceipt").value, payInStore: $("#uqPayInStore").value,
      items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-uqType", li).value, finalSale: $(".f-uqFinalSale", li).value,
        condition: $(".f-uqCondition", li).value || null })) }, d);
    if (ch === "online_gap" || ch === "online_third_party") r.shippedDate = $("#shippedDateUnknown").checked ? "unknown" : d.shippedDate; // UQI1, UQI2
    return r;
  },
  links: [[UQ.POLICY_URL, "UNIQLO exchange & return overview"], [UQ.ONLINE_POLICY_URL, "Online orders policy"], [UQ.INSTORE_POLICY_URL, "Store purchases policy"]],
  dayLabel: UQ.UQA1_LABEL,
  windowText: (u) => (u.cites.includes("UQI3") ? "Within UNIQLO's 2026 holiday return period (purchases, or online orders shipped, November 13, 2026 – January 1, 2027)."
    : `Within UNIQLO's 30-day window, counted from the ${u.cites.includes("UQ-R03") ? "purchase date" : "shipped date"}${u.requirements?.includes("UQ-R08:defective") ? " (the item arrived defective: UNIQLO's FAQ uses the ordinary return procedure)" : ""}.`),
  notes: (u) => [
    ...(u.creditOnly ? [UQ.CREDIT_ONLY_NOTE] : []),
    ...(u.status === "eligible" && u.holidayExchange ? [UQ.HOLIDAY_EXCHANGE_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("UQ-R04") ? [UQ.HOLIDAY_LABEL] : []),
  ],
};

// ---- adidas calculator (D-51) ---------------------------------------------------
NEW_STORES.adidas = {
  R: AD, name: "adidas", label: "adidas", evaluate: evaluateAdidasReceipt, lowerBoundNoReminder: true,
  read: (d) => {
    const r = readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
      prime: form.channel.value === "online_gap" ? $("#adPrime").value || null : null,
      storeOrder: form.channel.value === "in_store" ? $("#adStoreOrder").value || null : null,
      items: [...itemsEl.children].map((li, i) => {
        const raw = $(".f-adExchangeRequested", li).value.trim();
        const p = raw ? parseDate(raw) : null;
        return { ...baseItem(li, i), type: $(".f-adType", li).value, finalSale: $(".f-adFinalSale", li).value,
          condition: $(".f-adCondition", li).value || null, exchangeRequested: p ? (p.status === "ok" ? p.iso : "invalid") : null };
      }) }, d);
    if (adTablet()) { // ADI12: a store-tablet order is read like an online order
      r.orderDate = d.orderDate;
      r.deliveryDate = $("#deliveryDateUnknown").checked ? "unknown" : d.deliveryDate;
    }
    return r;
  },
  links: [[AD.POLICY_URL, "adidas return policy"], [AD.EXCHANGE_URL, "Exchanges"], [AD.WARRANTY_URL, "Warranty"]],
  dayLabel: AD.ADA1_LABEL,
  windowText: (u) => (u.phase === "request" ? "Within adidas's 30-day exchange window, counted from delivery."
    : u.cites.includes("ADI2") ? "Within adidas's 30-day store window, counted from the purchase date."
      : "Within adidas's 30-day window (the order and delivery dates are the same day)."),
  deadlineText: (u) => (u.phase === "drop_off" && u.status === "eligible" ? `Drop off your exchange parcel on or before ${formatDate(u.deadline)}.`
    : u.phase === "drop_off" && u.closedOn ? `The drop-off window closed on ${formatDate(u.closedOn)}.`
      : u.phase === "request" && u.status === "eligible" && !u.atLeast ? `Request an exchange on or before ${formatDate(u.deadline)}.` : null),
  notes: (u) => [
    ...lowerBoundNotes(AD, u),
    ...(u.requestDeadline ? [AD.REQUEST_DEADLINE_NOTE(formatDate(u.requestDeadline))] : []),
  ],
};

// ---- Levi's calculator (D-50; D-43 lower-bound convention) ----------------------
NEW_STORES.levis = {
  R: LVS, name: "Levi's", label: "Levi's", evaluate: evaluateLevisReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-lvType", li).value, finalSale: $(".f-lvFinalSale", li).value,
      condition: $(".f-lvCondition", li).value || null, issue: $(".f-lvIssue", li).value, saleItem: $(".f-lvSale", li).value || null })) }, d),
  links: [[LVS.POLICY_URL, "Levi's return policy"], [LVS.ORDERED_URL, "How to return and exchange"], [LVS.WARRANTY_URL, "Warranty program"]],
  dayLabel: LVS.LVA1_LABEL,
  // LVI9 (LVQ6): the date names what the shopper can do by then.
  actionText: (action, u) => (action === "return" && u.storeCredit ? LVS.ACTION_TEXT.return.credit : LVS.ACTION_TEXT[action][u.via]),
  windowText: (u) => (u.holiday ? "Within Levi's 2026 holiday window: 60 days (purchases November 9 – December 24, 2026)."
    : `Within Levi's 30-day window, counted from the ${u.cites.includes("LVI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(LVS, u),
    ...(u.status === "eligible" && u.holiday ? [LVS.HOLIDAY_LABEL] : []),
    ...(u.status === "eligible" && u.defect ? [LVS.WARRANTY_NOTE] : []),
  ],
};

// ---- Gap Factory calculator (D-63) ---------------------------------------------
// GFQ5: a return that may rely on the Encore window after day 30 is never called a refund (deadline line; the card
// title and calendar text come from main's shared chain and reminderWording, with the MRC note in the description).
// Before day 30 both periods are named (mrcSplitNote).
const gfCredit = (u) => Boolean(u.mrc || u.mrcFrom);
NEW_STORES["gap-factory"] = {
  R: GFR, name: "Gap Factory", label: "Gap Factory", evaluate: evaluateGapFactoryReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, encoreTier: $("#gfEncore").value || null, proof: $("#gfProof").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-gfType", li).value, finalSale: $(".f-gfFinalSale", li).value,
      condition: $(".f-gfCondition", li).value || null })) }, d),
  links: [[GFR.POLICY_URL, GFR.POLICY_LINK_LABEL], [GFR.ONLINE_HOWTO_URL, "Returning online purchases"], [GFR.INSTORE_HOWTO_URL, "Returning in-store purchases"]],
  dayLabel: GFR.GFA1_LABEL,
  windowText: (u) => (u.cites.includes("GF-R02") && !u.a1 ? "Within Gap Factory's holiday return period (2026 season: purchases October 15 – December 24)."
    : `Within Gap Factory's ${u.mrc || (u.cites.includes("GF-R03") && u.mrcFrom) ? "Encore" : "30-day"} window, counted from the ${u.cites.includes("GFI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(GFR, u),
    ...(u.status === "eligible" && u.mrc ? [GFR.MRC_NOTE] : []),
    ...(u.status === "eligible" && !u.mrc && u.mrcFrom ? [GFR.mrcSplitNote(formatDate(addDays(u.mrcFrom, -1)), formatDate(u.mrcFrom), formatDate(u.deadline))] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("GF-R02") && !u.a1 ? [GFR.HOLIDAY_LABEL] : []),
  ],
  returnVerb: (u) => (u.mrc ? "Return for a Merchandise Return Card" : gfCredit(u) ? "Return" : "Return for a refund"),
};

// ---- Vuori calculator (D-60) -------------------------------------------------
// VUI2: one arrival deadline, "Must reach Vuori by [date]", also in calendar events and email reminders. VUI4: the payout
// is named by day and Amazon Pay answer; a Vuori gift card is never called a refund. VUI3: exchanges are never offered.
NEW_STORES.vuori = {
  R: VU, name: "Vuori", label: "Vuori", evaluate: evaluateVuoriReceipt,
  read: (d) => readStoreDates({ channel: form.channel.value || null, amazonPay: $("#vuAmazonPay").value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), finalSale: $(".f-vuFinalSale", li).value, condition: $(".f-vuCondition", li).value || null })) }, d),
  links: [[VU.POLICY_URL, "Vuori return policy"], [VU.HOW_TO_URL, "How to create a return"]],
  dayLabel: VU.VUA1_LABEL,
  windowText: (u) => `Within Vuori's 120-day window, counted from the ${u.cites.includes("VUI1") ? "order date" : "purchase date"}.`,
  deadlineLine: (action, u) => `Must reach Vuori by ${formatDate(u.deadline)}.`,
  reminderSuffix: (action, u) => (action === "return" && u?.status === "eligible" ? " (the return must reach Vuori by this date; ship early)" : ""),
  icsSummary: (action, u, it) => `Vuori return must reach Vuori today: ${it.name}`,
  icsLines: (action, u) => [`Must reach Vuori by ${formatDate(u.deadline)}.`, NEW_STORES.vuori.payoutLine(u)].filter(Boolean),
  payoutLine: (u) => {
    if (u.status !== "eligible") return "";
    if (u.payout === "gift_card") return "Vuori gift card only (not a refund)";
    if (u.payout === "original_then_gift_card") return `Original payment if Vuori receives it by ${formatDate(u.originalUntil)}; after that, a Vuori gift card (not a refund)`;
    if (u.payout === "conditional") return `Original payment method. If you paid with Amazon Pay: a Vuori gift card instead if it reaches Vuori after ${formatDate(u.originalUntil)}`;
    return "Original payment method";
  },
  notes: (u) => [
    ...(u.status === "eligible" && u.payout === "original" ? [VU.ORIGINAL_NOTE] : []),
    ...(u.status === "eligible" && u.giftCardOnly ? [VU.GIFT_CARD_NOTE] : []),
    ...(u.status === "not_eligible" && u.closedOn && u.defective ? [VU.SUPPORT_NOTE] : []),
    ...(u.status === "eligible" && u.holiday ? [VU.HOLIDAY_NOTE] : []), // VUI10: November/December purchases only
  ],
};

// ---- Athleta calculator (D-62) ----------------------------------------------
NEW_STORES.athleta = {
  R: ATH, name: "Athleta", label: "Athleta", evaluate: evaluateAthletaReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, encoreTier: $("#atEncore").value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-atType", li).value, finalSale: $(".f-atFinalSale", li).value,
      condition: $(".f-atCondition", li).value || null, guarantee: $(".f-atGuarantee", li).value || null })) }, d),
  links: [[ATH.POLICY_URL, ATH.POLICY_LINK_LABEL], [ATH.HOW_TO_URL, "How to return or exchange"]],
  dayLabel: ATH.ATA1_LABEL,
  // ATI1 / lesson (a): name the start date actually used.
  windowText: (u) => (u.cites.includes("AT-R02") && !u.a1 ? "Within Athleta's holiday return period (2026 season: purchases October 15 – December 24)."
    : `Within Athleta's ${u.mrc || (u.cites.includes("AT-R03") && u.deadline) ? "Encore" : "30-day"} window, counted from the ${u.cites.includes("ATI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(ATH, u),
    ...(u.mrc ? [ATH.MRC_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("AT-R02") && !u.a1 ? [ATH.HOLIDAY_LABEL] : []),
  ],
};

// ---- Urban Outfitters calculator (D-55, D-43) -------------------------------
// UOI2: the online return is a refund to the original payment until the refund date, then merchandise credit (never a
// refund). UOI7: a defect gets a "Report the defect" deadline of its own. Every reminder names the deadline it is for.
const uoKind = (action, u) => (u.phase === "report" ? "report" : action === "exchange" ? "exchange" : u.creditOnly ? "credit" : "refund");
const uoEmail = (it, u, kind) => el("span", { hidden: "", class: "uo-reminder", "data-reminder-item": `${currentStore.store} · ${it.name}${UOS.REMINDER_SUFFIX[kind]}`, "data-action": "return", "data-deadline": u.deadline });
NEW_STORES["urban-outfitters"] = {
  R: UOS, name: "Urban Outfitters", label: "Urban Outfitters", evaluate: evaluateUrbanOutfittersReceipt, lowerBoundNoReminder: true,
  read: (d) => {
    const ch = form.channel.value || null;
    const r = readStoreDates({ channel: ch, receipt: $("#uoReceipt").value,
      items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-uoType", li).value, finalSale: $(".f-uoFinalSale", li).value,
        condition: $(".f-uoCondition", li).value || null })) }, d);
    if (ch === "online_gap") r.shippedDate = $("#shippedDateUnknown").checked ? "unknown" : d.shippedDate; // UOI7
    return r;
  },
  links: [[UOS.POLICY_URL, "Urban Outfitters return & exchange policy"], [UOS.HOLIDAY_URL, "Holiday return policy"]],
  dayLabel: UOS.UOA1_LABEL,
  deadlineLine: (action, u) => {
    const date = formatDate(u.deadline);
    if (action === "exchange") return u.atLeast ? `Exchange: eligible at least through ${date}.` : u.holiday ? `Exchange on or before ${date}.` : `Request an exchange on or before ${date}.`;
    if (u.creditOnly) return u.atLeast ? `Return for merchandise credit (not a refund): eligible at least through ${date}.` : `Return for merchandise credit (not a refund) on or before ${date}.`;
    const credit = u.creditUntil ? ` After that, a return gets merchandise credit instead (not a refund) ${u.creditAtLeast ? "at least through" : "until"} ${formatDate(u.creditUntil)}.` : "";
    return (u.atLeast ? `Refund to your original payment: guaranteed at least through ${date}.` : `Refund to your original payment: return on or before ${date}.`) + credit;
  },
  windowText: (u) => (u.holiday && !u.creditUntil && u.phase !== "credit" && !u.cites.includes("UO-R03")
    ? "Within Urban Outfitters' 2026 holiday period for store purchases (October 1 – December 24, 2026), with the store receipt."
    : u.phase === "refund" ? (u.holiday ? "Within Urban Outfitters' 2026 holiday refund period (purchases October 1 – December 24, 2026)." : "Within Urban Outfitters' 30-day refund window, counted from the delivery date.")
    : "Within Urban Outfitters' one-year limit for returns and exchanges, counted from the delivery date."),
  notes: (u) => [
    ...lowerBoundNotes(UOS, u),
    ...(u.status === "eligible" && u.refundUnsure ? [UOS.REFUND_UNSURE_NOTE[u.refundUnsure]] : []),
    ...(u.status === "eligible" && u.creditOnly ? [UOS.CREDIT_NOTE] : []),
    ...(u.status === "eligible" && u.holiday ? [UOS.HOLIDAY_LABEL] : []),
  ],
  reminderSuffix: (action, u) => UOS.REMINDER_SUFFIX[uoKind(action, u)],
  reminderWording: (action, itemName, dateText, u) => ({
    refund: { kind: "refund", button: `Download refund reminder (.ics): ${dateText}`, summary: `Return ${itemName} for a refund to your original payment by ${dateText}` },
    credit: { kind: "merchandise credit", button: `Download merchandise credit reminder (.ics): ${dateText}`, summary: `Return ${itemName} for merchandise credit by ${dateText}` },
    exchange: { kind: "exchange", button: `Download exchange reminder (.ics): ${dateText}`, summary: `Request an exchange of ${itemName} by ${dateText}` },
    report: { kind: "defect report", button: `Download defect report reminder (.ics): ${dateText}`, summary: `Report the defect: ${itemName} to Urban Outfitters by ${dateText}` },
  })[uoKind(action, u)],
  // UOI2: while the refund date is ahead, the one-year merchandise-credit date gets its own calendar and email reminder.
  extraExports: (action, u, it, gen) => {
    if (action !== "return" || u.status !== "eligible" || u.phase !== "refund" || !u.creditUntil || u.creditAtLeast) return [];
    const cu = { ...u, deadline: u.creditUntil, atLeast: false, phase: "credit", creditOnly: true, holiday: false, mayExtend: [] };
    return [storeExportControl(NEW_STORES["urban-outfitters"], action, cu, it, gen), uoEmail(it, cu, "credit")];
  },
  // UOI7: "Report the defect to UO by [date]" with its own reminder; the return and exchange units stay Needs confirmation.
  itemBlocks: (it, gen) => {
    if (!it.report) return [];
    const cfg = NEW_STORES["urban-outfitters"];
    const box = el("section", { class: "defect-report" });
    box.append(el("p", { class: "deadline" }, `Report the defect to UO by ${formatDate(it.report.deadline)}.`),
      el("p", { class: "reason" }, UOS.REASONS["UO-R08:report"]), el("p", { class: "small" }, `${UOS.REQUIREMENTS["UO-R08:report"]} (UO-R08)`),
      el("p", { class: "small note" }, UOS.UOA1_LABEL), el("p", { class: "small muted" }, `Based on: ${it.report.cites.join(", ")} (see the Urban Outfitters policy record)`),
      storeExportControl(cfg, "return", it.report, it, gen));
    box.append(uoEmail(it, it.report, "report")); // the reminder screen skips past dates, as for every other unit
    return [box];
  },
};

// ---- Free People calculator (D-57) --------------------------------------------
// FPI2: the return date is a refund (original payment) or, after it, a Free People e-gift card (online) / merchandise
// credit card (store), never called a refund. While the refund date is open the one-year credit date is shown too,
// with its own calendar and email reminder.
const fpStart = (u) => (u.cites.includes("FPI1") ? "delivery date" : "purchase date");
const fpCredit = (p) => FPR.CREDIT_NAME[p];
NEW_STORES["free-people"] = {
  R: FPR, name: "Free People", label: "Free People", evaluate: evaluateFreePeopleReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, storeReceipt: $("#fpReceipt").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-fpType", li).value, finalSale: $(".f-fpFinalSale", li).value,
      condition: $(".f-fpCondition", li).value || null })) }, d),
  links: [[FPR.POLICY_URL, FPR.POLICY_LINK_LABEL]],
  dayLabel: (u) => (u.payout && u.payout !== "refund" ? FPR.FPA1_CREDIT_LABEL : FPR.FPA1_LABEL),
  returnTitle: (u) => (u.payout === "refund" ? "Return (refund to original payment)" : u.payout ? `Return (${FPR.CREDIT_SHORT[u.payout]})` : "Return"),
  returnVerb: (u) => {
    if (!u.payout) return null;
    if (u.payout !== "refund") return `Return for ${fpCredit(u.payout)}`;
    return u.cites.includes("FPI1")
      ? "Refund to your original payment if the item reaches Free People's warehouse, or a Free People store,"
      : "Return for a refund to your original payment";
  },
  windowText: (u) => {
    if (u.payout === "refund") {
      return u.cites.includes("FP-R05") && !u.a1
        ? "Within Free People's 2026 holiday refund period (purchases October 1 – December 24, 2026; online, the order date counts)."
        : `Within Free People's 30-day refund window, counted from the ${fpStart(u)}.`;
    }
    if (u.payout) return `Day 30 after the ${fpStart(u)} has passed. Through one year after the ${fpStart(u)}, Free People takes returns for ${fpCredit(u.payout)}.`;
    return `Free People exchanges within 30 days of the ${fpStart(u)}${u.cites.includes("FPI1") ? " (an even exchange through the online returns portal)" : " (in a Free People store)"}.`;
  },
  notes: (u) => [
    ...lowerBoundNotes(FPR, u),
    ...(u.status === "eligible" && u.payoutOpen ? [FPR.PAYOUT_OPEN[u.payoutOpen]] : []),
    ...(u.payout === "refund" && u.cites.includes("FP-R05") && !u.a1 ? [FPR.HOLIDAY_LABEL] : []),
  ],
  // The calendar file for a credit date carries only credit wording.
  icsNotes: (u) => (u.payout === "refund" && u.cites.includes("FP-R05") && !u.a1 ? [FPR.HOLIDAY_LABEL] : []),
  // The button and file name come from the shared reminderWording (src/ics.js). The calendar title keeps the payout:
  // per the author's D-57 decision, a credit date is never called a refund.
  icsSummary: (action, u, it) => (action !== "return" || !u.payout ? null
    : u.payout === "refund" ? `Return ${it.name} for a refund to your original payment by ${formatDate(u.deadline)}`
    : `Return ${it.name} for ${fpCredit(u.payout)} by ${formatDate(u.deadline)}`),
  reminderSuffix: (action, u) => (action !== "return" || !u.payout ? null
    : u.payout === "refund" ? " (refund to original payment)" : ` (return for ${fpCredit(u.payout)})`),
  extra: (action, u, it, gen) => {
    if (action !== "return" || u.status !== "eligible" || u.payout !== "refund" || !u.creditUntil) return [];
    const cfg = NEW_STORES["free-people"];
    const cu = { ...u, deadline: u.creditUntil, atLeast: false, mayExtend: [], a1: true, payout: u.creditPayout, creditUntil: null, payoutOpen: null };
    const wrap = el("div", { class: "credit-deadline", "data-action": "return" });
    wrap.append(el("p", { class: "deadline" }, `After that, return for ${fpCredit(cu.payout)} on or before ${formatDate(cu.deadline)}.`));
    wrap.append(el("p", { class: "small note" }, FPR.FPA1_CREDIT_LABEL));
    wrap.append(storeExportControl(cfg, "return", cu, it, gen));
    if (canRemind(cu)) {
      wrap.dataset.reminderItem = `${currentStore.store} · ${it.name}${cfg.reminderSuffix("return", cu)}`;
      wrap.dataset.deadline = cu.deadline;
    }
    return [wrap];
  },
};

// ---- Anthropologie calculator (D-56; D-43 lower-bound convention) ----------------
// ANI2: the return unit's deadline is the last day for any return (one year, merchandise credit after day 30); its
// refund line says how the return is paid and, when the day-30 date is definitive, offers its own reminder.
const anHolidayNote = (u) => (u.refund?.holidayUntil ? [AN.HOLIDAY_NOTE(formatDate(u.refund.holidayUntil), u.refund.verified)] : []);
NEW_STORES.anthropologie = {
  R: AN, name: "Anthropologie", label: "Anthropologie", evaluate: evaluateAnthropologieReceipt, lowerBoundNoReminder: true,
  read: (d) => {
    const r = readStoreDates({ channel: form.channel.value || null, proof: $("#proofOfPurchase").value, giftCard: $("#anGiftCard").value || null,
      storeType: form.channel.value === "in_store" ? $("#anStoreType").value : null,
      items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-anType", li).value, finalSale: $(".f-anFinalSale", li).value,
        condition: $(".f-anCondition", li).value || null, issue: $(".f-anIssue", li).value })) }, d);
    return r;
  },
  links: [[AN.POLICY_URL, AN.POLICY_LINK_LABEL]],
  dayLabel: AN.ANA1_LABEL,
  deadlineLine: (action, u) => AN.DEADLINE_LINE[action](formatDate(u.deadline)),
  windowText: (u) => `Within Anthropologie's one-year window, counted from the ${u.cites.includes("ANI1") ? "delivery date" : "purchase date"}.`,
  notes: (u) => [...anHolidayNote(u), ...(u.status === "eligible" && u.defective ? [AN.DEFECTIVE_NOTE] : [])],
  reminderSuffix: (action) => (action === "return" ? AN.REMINDER_SUFFIX.credit : ""),
  icsSummary: (action, u, it) => (action === "return" ? AN.ICS_SUMMARY.credit(it.name, formatDate(u.deadline)) : null),
  // ANI2, ANI4, ANI9: the refund line under the Return heading, with the day-30 reminder when that date is definitive.
  unitExtra: (action, u, it, gen) => {
    if (action !== "return" || u.status !== "eligible" || !u.refund) return null;
    const f = u.refund;
    const box = el("div", { class: "refund-line" });
    const text = f.kind === "original" ? AN.REFUND_LINE(formatDate(f.until))
      : f.kind === "at_least" ? AN.REFUND_AT_LEAST_LINE(formatDate(f.until))
        : f.kind === "needs_confirmation" ? AN.REFUND_NEEDS_CONFIRMATION[f.basis]
          : f.giftCard ? AN.CREDIT_GIFT_CARD_LINE : AN.CREDIT_LINE;
    box.append(el("p", { class: `refund-method${f.kind === "at_least" ? " at-least" : ""}` }, text));
    if (f.kind === "at_least") box.append(el("p", { class: "small muted export-blocked", "data-refund": "at_least" }, AN.AT_LEAST_NO_REMINDER));
    if (f.kind === "original" && f.reminder) {
      // Its own email-reminder entry (src/accounts.js reads every [data-reminder-item]) and calendar file.
      box.dataset.reminderItem = currentStore.store + " · " + it.name + AN.REMINDER_SUFFIX.refund;
      box.dataset.action = "return";
      box.dataset.deadline = f.until;
      const btn = el("button", { type: "button", class: "secondary export refund-export", "data-action": "return" }, AN.REFUND_REMINDER_BUTTON(formatDate(f.until)));
      btn.addEventListener("click", () => {
        if (!isCurrent(gen)) return;
        const description = [text, `Anthropologie refund deadline (all-day): ${formatDate(f.until)}. This reminder alerts one day before.`,
          AN.ANA1_LABEL, `Policy: ${AN.POLICY_URL} (verified ${AN.POLICY_VERIFIED}).`].join("\n");
        const ics = buildIcs({ uid: `${newId()}@return-window.local`, dtstamp: utcStamp(new Date()), date: f.until, summary: AN.ICS_SUMMARY.refund(it.name, formatDate(f.until)), description });
        const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
        const a = el("a", { href: url, download: icsFilename(it.name, "refund", f.until) });
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      });
      box.append(btn);
    }
    return box;
  },
};

// ---- Banana Republic calculator (D-61; D-43 lower-bound convention) ------------
NEW_STORES["banana-republic"] = {
  R: BR, name: "Banana Republic", label: "Banana Republic", evaluate: evaluateBananaRepublicReceipt, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value || null, encoreTier: $("#brEncore").value || null, proof: $("#proofOfPurchase").value,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-brType", li).value, finalSale: $(".f-brFinalSale", li).value,
      condition: $(".f-brCondition", li).value || null })) }, d),
  links: [[BR.POLICY_URL, BR.POLICY_LINK_LABEL], [BR.QUICK_FACTS_URL, "Returns & Exchanges quick facts"]],
  dayLabel: BR.BRA1_LABEL,
  // Lesson (a): name the start date actually used (delivery date online, BRI1; purchase date in store).
  windowText: (u) => (u.cites.includes("BR-R02") && !u.a1 ? "Within Banana Republic's holiday return period (2026 season: purchases October 15 – December 24, returns through January 15)."
    : `Within Banana Republic's ${u.mrc || (u.cites.includes("BR-R03") && u.deadline) ? "Encore" : "30-day"} window, counted from the ${u.cites.includes("BRI1") ? "delivery date" : "purchase date"}.`),
  notes: (u) => [
    ...lowerBoundNotes(BR, u),
    ...(u.mrc ? [BR.MRC_NOTE] : []),
    ...(u.status !== "needs_confirmation" && u.cites.includes("BR-R02") && !u.a1 ? [BR.HOLIDAY_LABEL] : []),
  ],
};

NEW_STORES["the-north-face"] = {
  R: TNF, name: "The North Face", label: "The North Face", evaluate: evaluateNorthFaceReceipt, lowerBoundNoReminder: true,
  read: d => readStoreDates({
    channel: form.channel.value, proof: $("#proofOfPurchase").value, mobilePay: $("#tnMobilePay").value,
    member: $("#tnMember").value, giftCard: $("#tnGiftCard").value,
    items: [...itemsEl.children].map((li,i) => ({
      ...baseItem(li,i), washed: $(".f-tnWashed",li).value, used: $(".f-tnUsed",li).value,
      finalSale: $(".f-tnFinalSale",li).value, defective: $(".f-tnDefective",li).value,
    })),
  }, d),
  links: [[TNF.POLICY_URL, "The North Face U.S. return policy"], [TNF.MEMBER_URL, "XPLR Pass terms"]],
  dayLabel: TNF.DAY_LABEL, returnTitle: () => "Return in a store", returnVerb: () => "Return in a store",
  deadlineLine: (action,u) => action === "mail" ? "Eligible by mail at least through " + formatDate(u.deadline) + "." : "Return in a store by " + formatDate(u.deadline) + ".",
  reminderSuffix: () => " (take the online order back to a store)",
  icsSummary: (action,u,it) => "Last day to return in a The North Face store: " + it.name,
  icsLines: (action,u) => ["Take the online order back to a store by " + formatDate(u.deadline) + "."],
  notes: u => u.notes,
};

NEW_STORES["lands-end"] = {
  R: LE, name: "Lands' End", label: "Lands' End", evaluate: evaluateLandsEndReceipt,
  read: (d) => ({channel: form.channel.value || null, shipped: $("#shippedDateUnknown").checked ? null : d.shippedDate,
    items: [...itemsEl.children].map((li, i) => ({...baseItem(li, i), type: $(".f-landsType", li).value,
      finalSale: $(".f-landsFinalSale", li).value, proof: $(".f-landsProof", li).value,
      condition: $(".f-landsCondition", li).value, refund: $(".f-landsRefund", li).value}))}),
  links: [[LE.POLICY_URL, "Lands' End U.S. returns"], [LE.FULL_POLICY, "Lands' End full return policy"]],
  dayLabel: "Count 90 calendar days after shipment, including the final day.",
  windowText: () => LE.REASONS.received,
  returnTitle: u => u.creditOnly ? "Return (merchandise credit only)" : "Return",
  returnVerb: u => u.creditOnly ? "Return for merchandise credit" : "Return",
  icsSummary: (action, u, item) => "Return to Lands' End: " + item.name,
  icsLines: (action, u) => [LE.REASONS.received, LE.payout(u)],
  notes: () => [],
};

NEW_STORES["reformation"] = {
  R:RF,name:"Reformation",label:"Reformation",evaluate:evaluateReformation,lowerBoundNoReminder:true,
  read: d => ({channel:form.channel.value,purchaseDate: $("#purchaseDateUnsure").checked ? null : d.purchaseDate,
    orderDate:d.orderDate,deliveryDate:$("#deliveryDateUnknown").checked ? null : d.deliveryDate,
    items:[...itemsEl.children].map((li,i) => ({...baseItem(li,i),category:$(".f-rf-category",li).value,condition:$(".f-rf-condition",li).value,sale:$(".f-rf-sale",li).value,swap:$(".f-rf-swap",li).value,deliveryDate:$(".f-rf-delivery",li).value}))}),
  links:[[RF.POLICY_URL,"Reformation U.S. return policy"],["https://help.thereformation.com/en_us/what-is-your-exchange-policy-rkbviRlD6","Reformation exchange policy"]],
  dayLabel:RF.DAY_LABEL,windowText:()=>"Within the applicable Reformation window.",notes:u=>u.notes,
  reminderSuffix:()=>"",returnVerb:u=>u.creditOnly?"Return for store credit":"Return"
};

for (const id of Object.keys(sharedPolicies)) {
  NEW_STORES[id] = {
    ...((round8[id] || round9[id]) ? {reminderSuffix:(action,u)=>u.action ? " ("+u.action+")" : "", icsSummary:(action,u,item)=>(u.action || action)+" at "+currentStore.store+": "+item.name, icsLines:(_action,u)=>[u.message]} : {}),
    get name() { return currentStore.store; },
    get label() { return currentStore.store; },
    get links() { return [[currentStore.policyUrl, currentStore.store + " U.S. policy"]]; },
    R: {POLICY_VERIFIED:STORES.find(s => s.id === id).checkedOn, SCOPE_NOTE:"Direct U.S. purchases. The retailer determines final acceptance.", NO_SET_DEADLINE:"No final deadline is published for this option."},
    read: dates => ({...dates, channel:form.channel.value, items:[...itemsEl.children].map((row,i) => ({
      ...baseItem(row,i), fulfillment:row.querySelector(".f-kohls-fulfillment").value, readyDate:row.querySelector(".kohls-ready input").value, eventDate:row.querySelector(".round6-category input").value, state:row.querySelector(".f-r5-state").value, proof:row.querySelector(".f-r5-proof").value,
      route:row.querySelector(".f-r5-route").value, special:row.querySelector('[data-r5-special]:not([hidden]) select')?.value || ((round9[id] || round8[id] || round7[id]) ? "" : "ordinary")
    }))}),
    evaluate: (receipt, asOf) => (round9[id] ? evaluateRound9 : round8[id] ? evaluateRound8 : round7[id] ? evaluateRound7 : round6[id] ? evaluateRound6 : evaluateRound5)(id,receipt,asOf),
    notes: unit => unit.notes, returnVerb: unit => unit.report ? "Report the issue" : unit.creditOnly ? "Return for merchandise credit" : "Return"
  };
}
NEW_STORES["quince"] = {
  R:QC,name:"Quince",label:"Quince",evaluate:evaluateQuince,lowerBoundNoReminder:true,
  read: d => ({channel:form.channel.value,purchaseDate: $("#purchaseDateUnsure").checked ? null : d.purchaseDate,
    orderDate:d.orderDate,deliveryDate:$("#deliveryDateUnknown").checked ? null : d.deliveryDate,
    items:[...itemsEl.children].map((li,i) => ({...baseItem(li,i),category:$(".f-qc-category",li).value,condition:$(".f-qc-condition",li).value,sale:$(".f-qc-sale",li).value,payment:$(".f-qc-payment",li).value,deliveryDate:$(".f-qc-delivery",li).value}))}),
  links:[[QC.POLICY_URL,"Quince U.S. return policy"]],
  dayLabel:QC.DAY_LABEL,windowText:()=>"Within the applicable Quince window.",notes:u=>u.notes,
  reminderSuffix:()=>"",returnVerb:u=>u.creditOnly?"Return for store credit":"Return"
};

NEW_STORES["guess"] = {
  R: GS, name: "GUESS", label: "GUESS", evaluate: evaluateGuessReceipt,
  read: (dates) => ({channel: form.channel.value, shippedDate: $("#shippedDateUnknown").checked ? null : dates.shippedDate,
    items: [...itemsEl.children].map((li, i) => ({...baseItem(li, i),
      type: $(".f-gsType", li).value,
      condition: $(".f-gsCondition", li).value,
      finalSale: $(".f-gsFinalSale", li).value,
      payment: $(".f-gsPayment", li).value,
      proof: $(".f-gsProof", li).value,
      route: $(".f-gsRoute", li).value
    }))}),
  links: [[GS.POLICY_URL, "GUESS U.S. return and exchange policy"]],
  returnTitle: u => u.creditOnly ? "Return (electronic merchandise return card)" : "Return",
  returnVerb: u => u.creditOnly ? "Return for an electronic merchandise return card" : u.paymentUnknown ? "Return" : "Return for a refund",
  reminderSuffix: (action,u) => action === "return" && u.creditOnly ? " (electronic merchandise return card)" : "",
  notes: u => [u.courierExchange && "The courier exchange is a return and replacement. You pay for the new order separately. GUESS processes the original return after receipt.", u.creditOnly && "Your refund goes onto an electronic merchandise return card.", u.paymentUnknown && "Refunds follow the original payment method. A GUESS gift-card purchase is refunded as electronic merchandise credit."].filter(Boolean),
  icsSummary: (action,u,item) => (action === "exchange" ? "Exchange" : u.creditOnly ? "Return for an electronic merchandise return card" : "Return") + " at GUESS: " + item.name,
  icsLines: () => [],
};

NEW_STORES["calvin-klein"] = {
  R: CK, name: "Calvin Klein", label: "Calvin Klein", evaluate: evaluateCalvinKleinReceipt,
  read: (dates) => ({channel: form.channel.value, shippedDate: $("#shippedDateUnknown").checked ? null : dates.shippedDate,
    orderDate: dates.orderDate, member: $("#ckMember").value,
    items: [...itemsEl.children].map((li, i) => ({...baseItem(li, i),
      type: $(".f-ckType", li).value,
      condition: $(".f-ckCondition", li).value,
      proof: $(".f-ckProof", li).value,
      route: $(".f-ckRoute", li).value
    }))}),
  links: [[CK.POLICY_URL, "Calvin Klein U.S. return and exchange policy"]],
  returnVerb: () => "Warehouse must receive your return",
  notes: u => u.mail && u.status === "eligible" ? ["Allow transit time. A $4.95 processing fee applies to mailed returns."] : [],
  icsSummary: (action,u,item) => (action === "exchange" ? "Exchange" : "Warehouse receipt deadline") + " at Calvin Klein: " + item.name,
  icsLines: () => [],
};

NEW_STORES.everlane = {
  R: EV, name: "Everlane", label: "Everlane", evaluate: evaluateEverlaneReceipt, lowerBoundNoReminder: true,
  read: (d) => ({ channel: form.channel.value || null, payment: $("#evPayment").value,
    orderDate: d.orderDate, shippedDate: $("#shippedDateUnknown").checked ? null : d.shippedDate,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li, i), type: $(".f-evType", li).value,
      packaging: $(".f-evPackaging", li).value, condition: $(".f-evCondition", li).value,
      finalSale: $(".f-evFinalSale", li).value, defect: $(".f-evDefect", li).value })) }),
  links: [[EV.POLICY_URL, "Everlane return policy"], [EV.EXCHANGE_URL, "Everlane exchanges"]],
  dayLabel: EV.DAY_LABEL,
  windowText: (u) => u.holidayReturn ? "Within Everlane’s 2026 holiday return period." : "Within 30 days counted from your " + (u.fromOrder ? "order date. The shipment date could give you more time." : "ship date."),
  returnTitle: (u) => u.creditOnly ? "Return (store credit)" : "Return",
  returnVerb: (u) => u.creditOnly ? "Return for store credit" : ["cash","unsure"].includes(u.payment) ? "Return" : "Return for a refund",
  reminderSuffix: (action, u) => action === "return" && u.creditOnly ? " (return for store credit)" : "",
  icsSummary: (action, u, it) => (action === "return" ? (u.creditOnly ? "Return for store credit" : "Return") : "Exchange") + " at Everlane: " + it.name,
  icsLines: (action, u) => action === "return" ? [EV.payout(u)] : [],
  notes: (u) => [u.atLeast && (u.fromOrder ? "The shipment date could extend this window." : "The holiday extension is published for returns; ask Everlane about later exchanges."),
    u.defect && "Contact Everlane Customer Experience about the defect.", u.futureHoliday && "Check Everlane’s current holiday terms; only the 2026 extension is recorded."].filter(Boolean),
};

NEW_STORES["ll-bean"] = {
  R: BEAN, name: "L.L.Bean", label: "L.L.Bean", evaluate: evaluateBeanReceipt,
  links: [[BEAN.POLICY_URL, "L.L.Bean U.S. returns and exchanges"]],
  dayLabel: "The purchase anniversary is included. For February 29 purchases, use February 28 of the following year.",
  lowerBoundNoReminder: true,
  read: d => readStoreDates({channel: form.channel.value,
    items: [...itemsEl.children].map((li,i) => ({...baseItem(li,i),
      store: $(".f-beanStore",li).value, proof: $(".f-beanProof",li).value,
      condition: $(".f-beanCondition",li).value, reason: $(".f-beanReason",li).value,
      payment: $(".f-beanPayment",li).value, route: $(".f-beanRoute",li).value
    }))},d),
  windowText: () => "The ordinary return and exchange period runs through the purchase anniversary.",
  notes: u => u.defect ? ["After the anniversary, ask L.L.Bean about a material or workmanship defect. The retailer reviews the remedy."] : [],
};
NEW_STORES.aritzia = {
  R: AR, name: "Aritzia", label: "Aritzia", evaluate: evaluateAritziaReceipt,
  links: [[AR.POLICY_URL, "Aritzia U.S. return and exchange policy"]],
  dayLabel: AR.ARA1_LABEL, lowerBoundNoReminder: true,
  read: (d) => readStoreDates({ channel: form.channel.value, proof: $("#proofOfPurchase").value,
    fulfillment: $("#arFulfillment").value, payment: $("#arPayment").value, gift: $("#ar-gift").hidden ? "unsure" : $("#arGift").value,
    shippedDate: $("#shippedDateUnknown").checked ? null : d.shippedDate,
    items: [...itemsEl.children].map((li, i) => ({ ...baseItem(li,i), type: $(".f-arType",li).value,
      condition: $(".f-arCondition",li).value, price: $(".f-arPrice",li).value })) },d),
  windowText: u => "Aritzia counts this window from the " + u.dateOrigin + " date.",
  payoutLine: u => u.status !== "eligible" ? "" : u.creditOnly ? "Merchandise credit onto an Aritzia gift card" :
    ["paypal","bnpl"].includes(u.payment) && u.online ? "Refund to " + (u.payment === "paypal" ? "PayPal" : "your payment provider") + " by mail. In a boutique, exchange or merchandise credit only." :
    u.payment === "bnpl" ? "For Klarna, a boutique can refund to a credit or debit card, exchange, or issue merchandise credit. Instalments may still be due." :
    u.payment === "unsure" ? "Original payment method subject to payment restrictions. Gift-card payments receive merchandise credit." : "Original payment method",
  notes: u => [u.online && AR.MAIL_NOTE, u.payment === "bnpl" && "For a payment plan, confirm the reversal with your payment provider.",
    u.deadline === "2026-11-27" && "Boutiques do not process returns or exchanges on Nov 27. The policy date stays the same.", u.creditUntil && (u.atLeast ? "Merchandise credit is available at least through " : "After the refund tier, merchandise credit is available through ") + formatDate(u.creditUntil) + ".",
    u.creditOnly && u.uncertainty && u.payment !== "gift_card" && "A confirmed gift status or shipping date may also allow an original-payment refund.", u.uncertainty === "holiday" && AR.REASONS.holiday, u.uncertainty === "shipping" && "Enter the shipping date for the exact window."].filter(Boolean),
  reminderSuffix: (action,u) => " (" + (action === "exchange" ? "exchange" : u?.creditOnly ? "merchandise credit" : "refund") + (u?.online ? " policy window; confirm mail timing with Aritzia)" : " policy window)"),
  icsSummary: (action,u,it) => "Aritzia " + (action === "exchange" ? "exchange" : u.creditOnly ? "merchandise credit" : "refund") + " policy window: " + it.name,
  icsLines: (action,u) => [action === "return" && NEW_STORES.aritzia.payoutLine(u), u.online && AR.MAIL_NOTE].filter(Boolean)
};
NEW_STORES["tommy-hilfiger"] = {
  R: TH, name: "Tommy Hilfiger", label: "Tommy Hilfiger", evaluate: TH.evaluateReceipt,
  links: TH.LINKS, lowerBoundNoReminder: true,
  read: d => ({
    channel: ({online_gap:"online",in_store:"in_store"})[form.channel.value] || "elsewhere",
    purchase: form.channel.value === "in_store" ? d.purchaseDate : d.orderDate,
    shipped: $("#shippedDateUnknown").checked ? null : d.shippedDate,
    member: $("#thMember").value,
    route: $("#thRoute").value,
    proof: $("#thProof").value,
    items: [...itemsEl.children].map((li,i) => ({ ...baseItem(li,i),
      type: $(".f-thType",li).value,
      condition: $(".f-thCondition",li).value,
      finalSale: $(".f-thFinalSale",li).value
    })),
  }),
  notes: u => u.notes,
  extra: (_action,u) => u.status === "needs_confirmation" || u.atLeast ? TH.LINKS.map(([url,title]) => link(url,title)) : [],
  returnTitle: () => "Return", returnVerb: () => "Return",
  reminderSuffix: (_action,u) => u.route === "mail" ? " (warehouse must receive your return)" : " (return at a Tommy Hilfiger store)",
  icsLines: (_action,u) => [u.route === "mail" ? "The warehouse must receive the parcel by this date." : "Bring the item and slip to a Tommy Hilfiger store."]
};

NEW_STORES["ralph-lauren"] = {
  R: RL, name: "Ralph Lauren", label: "Ralph Lauren", evaluate: RL.evaluateReceipt,
  links: RL.LINKS, lowerBoundNoReminder: true,
  read: d => ({
    channel: ({online_gap:"online",in_store:"in_store"})[form.channel.value] || "elsewhere",
    purchase: form.channel.value === "in_store" ? d.purchaseDate : d.orderDate,
    shipped: $("#shippedDateUnknown").checked ? null : d.shippedDate,
    payment: $("#rlPayment").value,
    fulfillment: form.channel.value === "in_store" ? "store" : $("#rlFulfillment").value,
    proof: $("#rlProof").value,
    items: [...itemsEl.children].map((li,i) => ({ ...baseItem(li,i),
      type: $(".f-rlType",li).value,
      condition: $(".f-rlCondition",li).value,
      exchange: $(".f-rlExchange",li).value,
      initiated: $(".f-rlInitiated",li).value === "yes"
    })),
  }),
  notes: u => u.notes,
  extra: (_action,u) => u.status === "needs_confirmation" || u.atLeast ? RL.LINKS.map(([url,title]) => link(url,title)) : [],
  returnTitle: u => u.payout === "credit" ? "Return (virtual gift card)" : "Return",
  returnVerb: u => u.payout === "credit" ? "Return for a virtual gift card" : "Return",
  reminderSuffix: (action,u) => action === "return" && u.payout === "credit" ? " (virtual gift card)" : ""
};

NEW_STORES.columbia = {
  R: COL, name: "Columbia", label: "Columbia", evaluate: COL.evaluateReceipt, lowerBoundNoReminder: true,
  read: dates => readStoreDates({ channel: form.channel.value,
    route: $("#coRoute").value,
    proof: $("#coProof").value,
    payment: $("#coPayment").value,
    group: $("#coGroup").value,
    count: $("#coCount").value,
    items: [...itemsEl.children].map((li,i) => ({...baseItem(li,i), condition: $(".f-coCondition",li).value })) },dates),
  links: [[COL.POLICY_URL, "Columbia U.S. return policy"]],
  windowText: unit => unit.message,
  notes: unit => [unit.nextTier].filter(Boolean),
  returnVerb: unit => unit.creditOnly ? "Return for merchandise credit" : "Return",
  deadlineLine: (action,unit) => (unit.mail ? "Warehouse deadline" : action === "exchange" ? "Exchange by" : "Return by") + " " + formatDate(unit.deadline) + ".",
  reminderSuffix: (action,unit) => unit.mail ? " (warehouse deadline)" : unit.creditOnly ? " (merchandise credit)" : "",
  extra: (_action,unit) => [link(unit.policyUrl, "Columbia policy for this result")],
  icsLines: (_action,unit) => [unit.message,unit.payout,unit.nextTier,unit.policyUrl].filter(Boolean)
};

NEW_STORES.express = {
  R: EXP, name: "Express", label: "Express", evaluate: EXP.evaluateReceipt, lowerBoundNoReminder: true,
  read: dates => readStoreDates({ channel: form.channel.value,
    route: $("#exRoute").value,
    retail: $("#exRetail").value,
    proof: $("#exProof").value,
    pieces: $("#exPieces").value,
    replacement: $("#exReplacement").value,
    items: [...itemsEl.children].map((li,i) => ({...baseItem(li,i), label: $(".f-exLabel",li).value, condition: $(".f-exCondition",li).value })) },dates),
  links: [[EXP.POLICY_URL, "Express U.S. return policy"]],
  windowText: unit => unit.message,
  notes: unit => [unit.nextTier].filter(Boolean),
  returnVerb: unit => unit.creditOnly ? "Return for merchandise credit" : "Return",
  deadlineLine: (action,unit) => (unit.atLeast ? "Eligible at least through" : action === "exchange" ? "Exchange by" : "Return by") + " " + formatDate(unit.deadline) + ".",
  reminderSuffix: (action,unit) => unit.mail ? " (warehouse deadline)" : unit.creditOnly ? " (merchandise credit)" : "",
  extra: (_action,unit) => [link(unit.policyUrl, "Express policy for this result")],
  icsLines: (_action,unit) => [unit.message,unit.payout,unit.nextTier,unit.policyUrl].filter(Boolean)
};

function storeReason(cfg, u) {
  if (u.explanation) return u.explanation;
  if (u.message) return u.message;
  if (u.message) return u.message;
  const r = u.reason;
  switch (r.kind) {
    case "missing_input": if (r.text && cfg.R.FIELD_LABELS[r.text]) return `To answer, we need ${cfg.R.FIELD_LABELS[r.text]}.`; // BRI1: one "check both dates" text
      return `To answer, we need ${r.fields.map((f) => cfg.R.FIELD_LABELS[f] ?? f).join("; and ")}.`;
    case "policy_ambiguity": return cfg.R.REASONS[r.text ?? r.id];
    case "not_supported": return cfg.R.NOT_SUPPORTED[r.text ?? r.id];
    case "window_closed": return r.basis ? cfg.R.CLOSED_NO_DATE[r.basis] : `${cfg.name}'s window for this purchase has passed.`;
    case "rule": return r.id ? cfg.R.REASONS[r.text ?? r.id] : cfg.windowText(u);
    default: return "";
  }
}

function storeItemCard(cfg, it, receipt, gen) {
  const card = el("article", { class: `card ${mode()}-card` });
  card.append(el("h3", {}, it.name));
  for (const b of cfg.itemBlocks?.(it, gen) ?? []) card.append(b); // D-55 (UOI7): defect report deadline
  card.append(storeUnitBlock(cfg, cfg.returnTitle?.(it.return) ?? (it.return.creditOnly ? "Return (merchandise credit)" : it.return.mrc ? "Return (Merchandise Return Card)" : it.return.defectClaim ? "Return (defect claim)" : it.return.storeCredit ? "Return (store credit)" : it.return.giftCardOnly ? "Return (Vuori gift card)" : "Return"), "return", it.return, it, gen));
  if (it.mail) card.append(storeUnitBlock(cfg, "Return by mail", "mail", it.mail, it, gen));
  card.append(storeUnitBlock(cfg, "Exchange", "exchange", it.exchange, it, gen));
  const box = el("div", { class: "keep" });
  const btn = el("button", { type: "button", class: "secondary keep-btn" }, "Keep this item (save a short note in this browser)");
  const msg = el("p", { class: "small muted", role: "status" });
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const storage = getStorage();
    const item = receipt.items.find((x) => x.id === it.id) ?? { name: it.name };
    const res = storage ? saveEntry(storage, makeKeepEntry(receipt, item, localToday(), newId(), cfg.label)) : { ok: false, error: "storage unavailable" };
    msg.textContent = res.ok ? "Saved to this browser. See Saved items below." : `Couldn't save in this browser (${res.error}).`;
    if (res.ok) btn.disabled = true;
    renderHistory();
  });
  box.append(btn, msg);
  card.append(box);
  const src = receipt.items.find((x) => x.id === it.id);
  const s = src && searchLink(src);
  if (s) card.append(s);
  const links = el("p", { class: "small" });
  cfg.links.forEach(([href, text], i) => { if (i) links.append(" · "); links.append(link(href, text)); });
  links.append(` · verified ${formatDate(cfg.R.POLICY_VERIFIED)}`);
  card.append(links);
  return card;
}

function storeUnitBlock(cfg, title, action, u, it, gen) {
  const box = el("section", { class: `unit s-${u.status}`, "data-action": action });
  const head = el("div", { class: "unit-head" });
  head.append(el("span", { class: "unit-title" }, title), el("span", { class: "badge" }, STATUS_TEXT[u.status]));
  box.append(head);
  const extra = cfg.unitExtra?.(action, u, it, gen); // D-56 (ANI2): Anthropologie's refund line
  if (extra) box.append(extra);
  const verb = action === "return" ? (cfg.returnVerb?.(u) ?? (cfg.lowerBoundNoReminder && u.creditOnly ? "Return for merchandise credit" : u.mrc ? "Return for a Merchandise Return Card" : "Return for a refund")) : "Exchange";
  // Dates appear only on definitive answers (D-8). One chain: each unit gets at most one deadline line.
  const custom = cfg.deadlineText?.(u);
  const act = cfg.actionText && u.status === "eligible" ? cfg.actionText(action, u) : null; // D-50 (LVI9)
  if (u.status === "eligible" && u.defectClaim) box.append(el("p", { class: `deadline${u.atLeast ? " at-least" : ""}` }, `Eligible to submit a defect claim ${u.atLeast ? "at least " : ""}through ${formatDate(u.deadline)}.`)); // ZAI5
  else if (u.noSetDeadline) box.append(el("p", { class: "deadline no-set-deadline" }, cfg.R.NO_SET_DEADLINE)); // D-53 (PTI1): no date, in both outcomes
  else if (custom) box.append(el("p", { class: "deadline" }, custom)); // D-51: adidas drop-off and request phases
  else if (act && u.atLeast) box.append(el("p", { class: "deadline at-least" }, `${act.replace(/,$/, "")}: eligible at least through ${formatDate(u.deadline)}.`));
  else if (act) box.append(el("p", { class: "deadline" }, `${act} by ${formatDate(u.deadline)}.`));
  else if (u.status === "eligible" && u.deadline === "any_time") box.append(el("p", { class: "deadline" }, `${verb}: accepted at any time.`));
  else if (u.status === "eligible" && cfg.deadlineLine) box.append(el("p", { class: `deadline${u.atLeast ? " at-least" : ""}` }, cfg.deadlineLine(action, u))); // D-48 (MWI2)
  else if (u.status === "eligible" && u.atLeast && cfg.lowerBoundNoReminder) box.append(el("p", { class: "deadline at-least" }, `${verb}: eligible at least through ${formatDate(u.deadline)}.`)); // D-43
  else if (u.status === "eligible") box.append(el("p", { class: "deadline" }, `${verb} on or before ${formatDate(u.deadline)}.`));
  else if (u.status === "not_eligible" && u.closedOn) box.append(el("p", { class: "deadline" }, `The window closed on ${formatDate(u.closedOn)}.`));
  box.append(el("p", { class: "reason" }, storeReason(cfg, u)));
  for (const n of cfg.notes(u)) box.append(el("p", { class: "small note" }, n));
  if (u.requirements?.length) {
    const ul = el("ul", { class: "reqs" });
    for (const id of u.requirements) ul.append(el("li", {}, `${cfg.R.REQUIREMENTS[id]} (${id.split(":")[0]})`));
    box.append(el("p", { class: "small strong" }, "What you'll need:"), ul);
  }
  if (u.a1) box.append(el("p", { class: "small note" }, dayLabelOf(cfg, u)));
  if (u.cites.length) box.append(el("p", { class: "small muted" }, `Based on: ${u.cites.join(", ")} (see the ${cfg.label} policy record)`));
  box.append(storeExportControl(cfg, action, u, it, gen));
  for (const x of cfg.extraExports?.(action, u, it, gen) ?? []) box.append(x); // D-55 (UOI2): separate credit reminder
  for (const n of cfg.extra?.(action, u, it, gen) ?? []) box.append(n); // D-57 (FPI2): the credit date shown with a refund date
  return box;
}

function storeExportControl(cfg, action, u, it, gen) {
  if (cfg.noDeadline && u.status === "eligible") return el("p", { class: "small muted export-blocked", "data-action": action }, cfg.R.NO_REMINDER); // D-53 (PTI9)
  if (cfg.lowerBoundNoReminder && canExport(u) && !canRemind(u)) {
    return el("p", { class: "small muted export-blocked", "data-action": action }, cfg.R.AT_LEAST_NO_REMINDER); // D-43
  }
  if (!canExport(u)) {
    return el("p", { class: "small muted export-blocked", "data-action": action }, BLOCK_TEXT[exportBlockReason(u)] ?? "No calendar reminder.");
  }
  // Round 2 (author, 2026-12-06): "Download return reminder" / "Return [item] by [date]", whatever the refund type;
  // exchanges stay "exchange". One helper, so every store on this path uses the same wording.
  const wording = cfg.reminderWording?.(action, it.name, formatDate(u.deadline), u) ?? reminderWording(action, it.name, formatDate(u.deadline), { defectClaim: Boolean(u.defectClaim), dropOff: u.phase === "drop_off" }); // D-55: UO names the refund, credit or defect report deadline
  const label = wording.kind;
  const btn = el("button", { type: "button", class: "secondary export", "data-action": action }, wording.button);
  btn.addEventListener("click", () => {
    if (!isCurrent(gen)) return;
    const summary = cfg.icsSummary?.(action, u, it) ?? wording.summary; // MWI2: Madewell refund dates keep their own title
    const description = [
      ...(cfg.actionText ? [`${cfg.actionText(action, u)} by ${formatDate(u.deadline)}.`] : []),
      ...(cfg.icsLines?.(action, u) ?? []), // D-60 (VUI2, VUI4): arrival wording and payout first
      `${cfg.label} ${label} deadline (all-day): ${formatDate(u.deadline)}. This reminder alerts one day before.`,
      storeReason(cfg, u), ...(cfg.icsNotes ?? cfg.notes)(u), ...(u.a1 ? [dayLabelOf(cfg, u)] : []),
      `Policy: ${cfg.links[0][0]} (verified ${cfg.R.POLICY_VERIFIED}).`,
    ].join("\n");
    const text = buildIcs({ uid: `${newId()}@return-window.local`, dtstamp: utcStamp(new Date()), date: u.deadline, summary, description });
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = el("a", { href: url, download: icsFilename(it.name, label, u.deadline) });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  return btn;
}

// ---- helpers --------------------------------------------------------------
function formatDate(iso) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US",
    { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
function el(tag, attrs = {}, text) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}
function link(href, text) {
  const a = el("a", { href, target: "_blank", rel: "noopener" }, text);
  return a;
}
// D-57: a store's day-count label may depend on the unit (Free People: refund date vs one-year credit date).
function dayLabelOf(cfg, u) { return typeof cfg.dayLabel === "function" ? cfg.dayLabel(u) : cfg.dayLabel; }

if (location.hash === "#sample") {
  const sample = $("#sample");
  sample.textContent = "Start with a blank receipt";
  sample.removeAttribute("target");
  sample.href = location.href.split("#")[0];
  setStore("jcpenney");
  form.querySelector('input[name="channel"][value="online_gap"]').click();
  function setExample(selector, value) {
    const field = $(selector, form);
    if (!field) return;
    field.value = value;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }
  setExample("#asOf", "03/04/2026");
  setExample("#orderDate", "03/01/2026");
  setExample("#shippedDate", "03/02/2026");
  setExample("#deliveryDate", "03/03/2026");
  setExample("#proofOfPurchase", "yes");
  setExample(".f-name", "Cotton shirt");
  setExample(".f-r5-state", "standard");
  setExample(".f-r5-proof", "original");
  setExample(".f-r5-route", "mail");
  setExample("[data-r5-special]:not([hidden]) select", "ordinary");
  check();
  const exampleNote = el("p", { class: "example-note" }, "Sample receipt · March 4, 2026");
  const start = el("a", { href: sample.href }, "Check your own receipt");
  exampleNote.append("  ", start);
  resultsEl.before(exampleNote);
  exampleNote.scrollIntoView({ block: "start" });
}
