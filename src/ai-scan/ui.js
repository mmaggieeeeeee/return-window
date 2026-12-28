import { cropOrderPhotos } from "./order-photos.js";
// #33 / D-29: the "AI scan" option. Browser-only.
// The screenshots go to the server (and from there to the one configured provider) only after the shopper has chosen
// AI scan, picked them, and pressed "Send to AI scan". Nothing else from the form is sent.
// PR #34: several screenshots of one receipt or order can be chosen, previewed and removed before sending; they are
// sent together as pages (one provider call) and use one scan each from the preview's daily allowance, which is shown
// before scanning. A batch that doesn't fit what's left today can't be sent.
import { prepareImage } from "./image.js";
import { aiSuggestions, aiSourceText } from "./suggest.js";

const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, text) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
async function toBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function setupAiScan({ resetReceipt, review, onManual }) {
  const panel = $("#ai-panel"), disclosure = $("#ai-disclosure"), ready = $("#ai-ready"), status = $("#ai-status");
  const file = $("#ai-file"), send = $("#ai-send"), actions = $("#ai-actions");
  const list = $("#ai-files"), allowance = $("#ai-allowance"), batch = $("#ai-batch");
  let info = { enabled: false, reason: "Checking whether AI scan is available…" };
  let busy = false;
  let chosen = []; // [{ file, url }] in page order

  const setActions = (buttons) => {
    actions.replaceChildren(...buttons.map(([label, fn, id]) => { const b = el("button", { type: "button", class: "secondary", id }, label); b.addEventListener("click", fn); return b; }));
  };
  const fits = () => chosen.length > 0;
  const syncSend = () => { send.disabled = busy || !info.enabled || !fits(); };

  function renderAllowance() { allowance.textContent = "Up to 20 items are detected per scan."; }
  function renderBatch() { batch.textContent = chosen.length ? chosen.length + " screenshot(s) selected." : "Choose pages of one receipt in order."; }
  function renderFiles() {
    list.replaceChildren(...chosen.map((c, i) => {
      const li = el("li", { class: "ai-file" });
      li.append(el("img", { src: c.url, alt: `Screenshot ${i + 1} (shown only on this device)`, class: "ai-thumb" }),
        el("span", { class: "small ai-file-name" }, `${i + 1}. ${c.file.name}`));
      const rm = el("button", { type: "button", class: "secondary ai-remove", "aria-label": `Remove screenshot ${i + 1}, ${c.file.name}` }, "Remove");
      rm.addEventListener("click", () => { URL.revokeObjectURL(c.url); chosen.splice(i, 1); onChange(); });
      li.append(rm);
      return li;
    }));
    list.hidden = !chosen.length;
  }
  // Nothing can be sent: offer manual entry right away (not only after a failed scan).
  function onChange() {
    review.close(); actions.replaceChildren();
    renderFiles(); renderBatch(); syncSend();
    status.textContent = chosen.length && fits() ? `Ready. Press "Send to AI scan" to scan ${chosen.length === 1 ? "this screenshot" : `these ${chosen.length} screenshots as one receipt`}.` : "";
  }

  async function loadStatus() {
    try {
      const r = await fetch("api/ai-scan/status", { cache: "no-store" });
      info = r.ok ? await r.json() : { enabled: false, reason: "AI scan isn't available on this copy of the app." };
    } catch { info = { enabled: false, reason: "AI scan isn't available on this copy of the app." }; }
    if (info.enabled) {
      disclosure.textContent = info.providerId === "mock" ? "Demo scan uses sample results." : "";
      ready.hidden = false;
    } else {
      disclosure.textContent = "AI scan is currently unavailable. You can enter your items manually.";
      ready.hidden = true;
    }
    renderAllowance(); renderBatch(); syncSend();
  }

  file.addEventListener("change", () => {
    const have = new Set(chosen.map((c) => `${c.file.name}|${c.file.size}|${c.file.lastModified}`));
    const refused = [];
    for (const f of file.files ?? []) {
      const k = `${f.name}|${f.size}|${f.lastModified}`;
      if (!f.type.startsWith("image/")) { refused.push(f.name); continue; }
      if (!have.has(k)) { chosen.push({ file: f, url: URL.createObjectURL(f) }); have.add(k); }
    }
    file.value = ""; // the list above is the selection; choosing again adds pages
    onChange();
    if (refused.length) status.textContent = `${refused.join(", ")} isn't an image, so it wasn't added. Choose photos or screenshots.`;
  });

  async function run() {
    if (busy || !chosen.length || !info.enabled || !fits()) return;
    const files = chosen.map((c) => c.file);
    busy = true; syncSend(); actions.replaceChildren(); review.close(); resetReceipt();
    const retry = ["Try again", run, "ai-retry"], manual = ["Enter the details by hand", () => onManual(), "ai-manual"];
    try {
      if (files.some((f) => !f.type.startsWith("image/"))) { status.textContent = "One of the files isn't an image. Choose photos or screenshots."; return; }
      status.textContent = files.length === 1 ? "Preparing the image…" : `Preparing ${files.length} screenshots…`;
      const images = [];
      try {
        for (const f of files) {
          const p = await prepareImage(f, { maxEdge: 2048, type: "image/jpeg", quality: 0.9, maxBytes: Math.min(info.maxImageBytes ?? 6e6, 6e6) });
          images.push({ type: p.type, data: await toBase64(p.blob) });
        }
      } catch (e) { status.textContent = e.message; setActions([manual]); return; }
      status.textContent = `Processing your AI scan…`;
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), 60000 + 15000 * (images.length - 1));
      let res, body;
      try {
        res = await fetch("api/ai-scan", { method: "POST", body: JSON.stringify({ images }), signal: ac.signal, cache: "no-store",
          headers: { "Content-Type": "application/json" } });
        body = await res.json().catch(() => null);
      } catch (e) {
        status.textContent = e?.name === "AbortError" ? "The scan took too long. Try again, or enter the details by hand." : "The scan couldn't reach the local server. Check the connection and try again.";
        setActions([retry, manual]); return;
      } finally { clearTimeout(t); }
      // For the evaluation scripts: what came back, in the server's validated form.
      status.dataset.outcome = body?.ok ? "ok" : (body?.error?.code ?? "error");
      status.dataset.meta = JSON.stringify(body?.meta ?? null);
      status.dataset.dates = JSON.stringify(body?.ok ? Object.fromEntries(Object.entries(body.result.dates).map(([k, v]) => [k, v?.iso ?? null])) : null);
      if (body?.meta?.scansLeftToday != null) { info.scansLeftToday = body.meta.scansLeftToday; info.remainingCalls = body.meta.scansLeftToday; }
      if (!body?.ok) {
        const err = body?.error ?? { code: "error", message: `The scan failed (HTTP ${res.status}).` };
        const message = /gemini|openai|google|provider|api.key/i.test(err.message) ? "AI scan is unavailable. Please try again later." : err.message;
        status.textContent = message + (err.retryAfter && err.code !== "allowance" ? ` (try again in about ${err.retryAfter} s)` : "");
        if (["cap_reached", "allowance", "disabled", "unsupported_type", "too_large", "too_many_images"].includes(err.code)) setActions([manual]);
        else setActions([retry, manual]);
        if (err.code === "allowance") await loadStatus();
        return;
      }
      const r = body.result;
      if (r.store?.name === "MULTIPLE RETAILERS") {
        const warning = "These pages show different retailers. Select screenshots from one retailer and scan again.";
        status.textContent = warning;
        window.alert(warning);
        return;
      }
      if (r.empty) {
        status.textContent = "The AI scan didn't find a store, a date or any items. Try sharper screenshots with the whole receipt in view, or enter the details by hand.";
        setActions([retry, manual]); return;
      }
      const s = aiSuggestions(r);
      await cropOrderPhotos(files, s.items);
      if (r.itemLimitReached) window.alert("This scan reached the 20-item limit. Check the filled items and enter any remaining items manually.");
      await review.show(files, {rawText: aiSourceText(r), suggestions: s, status});
    } finally {
      busy = false; renderAllowance(); renderBatch(); syncSend();
    }
  }
  send.addEventListener("click", run);
  loadStatus();
  return { panel, reload: loadStatus };
}
