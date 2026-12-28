import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {evaluateReceipt} from "../../src/engine-round5.js";

const cases = JSON.parse(readFileSync(new URL("./boundaries.json",import.meta.url)));
for (const c of cases) test([c.store,c.item?.special,c.asOf,c.result].join(" "), () => {
  const receipt = {channel:"in_store",purchaseDate:"2026-03-01",...c.receipt,
    items:[{state:"standard",proof:"original",route:"store",special:"ordinary",...c.item}]};
  const [item] = evaluateReceipt(c.store,receipt,c.asOf).items;
  assert.deepEqual([item.return.status,item.return.deadline],[c.result,c.deadline]);
  if (c.exchange) assert.deepEqual([item.exchange.status,item.exchange.deadline],[c.exchange,c.exchangeDeadline]);
});
