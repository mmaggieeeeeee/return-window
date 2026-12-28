import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateScanResult } from "../../server/ai-scan/schema.mjs";
import { aiSuggestions } from "../../src/ai-scan/suggest.js";
import { loadConfig } from "../../server/ai-scan/config.mjs";
import { Limiter, UsageStore } from "../../server/ai-scan/limits.mjs";

const fixture = JSON.parse(readFileSync(new URL("../ai-scan/mock-unknown-store.json", import.meta.url)));
for (const count of [19, 20, 21]) {
  test("Receipt item threshold at " + count, () => {
    const items = Array.from({length:count}, (_,i) => ({printed_name:"Cotton shirt " + i, page:1}));
    const {result} = validateScanResult({...fixture, items});
    assert.equal(result.items.length, Math.min(20,count));
    assert.equal(result.itemLimitReached, count >= 20);
  });
}
test("New preview accepts large page counts after twenty screenshots", () => {
  const c = loadConfig({AI_SCAN_PROVIDER:"mock"});
  assert.equal(c.maxImagesPerScan,null);
  const usage = new UsageStore(null,{persist:false});
  const limiter = new Limiter(c,usage);
  limiter.begin("test",25);
  limiter.end(0,25);
  assert.equal(limiter.check("test",21),null);
});
test("A shipping estimate cannot autofill actual delivery", () => {
  const {result} = validateScanResult({...fixture,delivery_date:"2026-11-22",delivery_date_source_text:"Estimated arrival November 22, 2026"});
  assert.equal(aiSuggestions(result).deliveredOn,null);
});
import { createReview } from "../../src/scan/review.js";

test("Matching merchants autofill immediately; a mismatch waits for the store decision", async () => {
  class Element {
    children = [];
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren() { this.children = []; }
    setAttribute() {}
    showModal() { this.open = true; }
    close(value) { this.returnValue = value; this.onclose(); }
    remove() {}
  }
  const panel = new Element();
  const body = new Element();
  const original = globalThis.document;
  globalThis.document = {body, querySelector: () => panel, createElement: () => new Element()};
  try {
    let selected = "Nike";
    const filled = [];
    const review = createReview({
      currentStoreLabel: () => selected,
      matchStore: name => ({label:name, current:name === selected, use:() => {selected=name;}}),
      applySuggestions: (plan, mode) => {filled.push({selected,plan,mode});return {};}
    });
    const scan = name => review.show([], {rawText:"Fixture",status:new Element(),suggestions:{
      hints:{store:name},date:{kind:"order",value:"2026-11-20"},channel:"online",
      items:[{name:"Cotton tee",finalSale:true}]
    }});
    await scan("Nike");
    assert.equal(body.children.length,0);
    assert.equal(filled[0].plan.fields.orderDate,"2026-11-20");
    assert.equal(filled[0].plan.fields.purchaseDate,undefined);
    const mismatch = scan("Alo");
    assert.equal(filled.length,1);
    const dialog = body.children.at(-1);
    assert.equal(dialog.open,true);
    dialog.children.find(node => node.textContent === "Switch to Alo").onclick();
    await mismatch;
    assert.equal(filled[1].selected,"Alo");
    assert.deepEqual(filled[1].plan.finalSale,[true]);
    const cancelled = scan("Gap");
    body.children.at(-1).close();
    await cancelled;
    assert.equal(filled.length,2);
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});
