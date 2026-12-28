import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import data from "../../data/stores.json" with { type: "json" };
import { searchStores, validateStore, hasCalculator, policyLink } from "../../src/directory.js";
import { evaluateReceipt } from "../../src/engine-round9.js";

test("The directory contains 100 distinct U.S. stores", () => {
  assert.equal(data.stores.length, 100);
  assert.equal(new Set(data.stores.map(s => s.id)).size, 100);
});

for (const store of data.stores) test(store.store + " has searchable, linked policy and calculator code", async () => {
  assert.deepEqual(validateStore(store), []);
  assert.equal(searchStores(data.stores, store.store)[0]?.id, store.id);
  assert.ok(policyLink(store));
  assert.ok(hasCalculator(store));
  await import("../../" + store.rulesModule);
});

test("The sample separates a dated return from an uncertain exchange", () => {
  const receipt = {
    channel: "online_gap", orderDate: "2026-03-01", deliveryDate: "2026-03-03",
    items: [{name:"Cotton shirt",state:"standard",proof:"original",route:"mail",special:"ordinary"}]
  };
  const [item] = evaluateReceipt("jcpenney",receipt,"2026-03-04").items;
  assert.equal(item.return.status,"eligible");
  assert.equal(item.return.deadline,"2026-04-30");
  assert.equal(item.exchange.status,"needs_confirmation");
  assert.equal(item.exchange.deadline,null);
});

test("The portable page embeds scripts, styles, and the MIT notice", () => {
  const html = readFileSync(new URL("../../Return-Window.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="en" data-portable>/);
  assert.doesNotMatch(html, /<script[^>]* src=|<link rel="stylesheet"/);
  assert.match(html, /Permission is hereby granted/);
});

test("Public credits consistently use the maintainer alias", () => {
  const alias = "maggi3e3";
  const read = path => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
  const credit = /^Built by .+$/m.exec(read("README.md"))?.[0];
  assert.ok(credit?.startsWith("Built by **" + alias + "** · "));
  for (const path of ["LICENSE", "Return-Window.html"]) {
    const notice = /^Copyright \(c\) \d{4} (.+)$/m.exec(read(path));
    assert.equal(notice?.[1], alias, path);
  }
});
