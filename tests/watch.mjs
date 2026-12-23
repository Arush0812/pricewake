import assert from "node:assert/strict";
import { record, delta } from "../lib/watch.mjs";
const form = new FormData();
for (const [k, v] of Object.entries({
  name: "Boots",
  url: "https://example.org/item#detail",
  price: "99",
  currency: "USD",
}))
  form.set(k, v);
let items = record([], form);
assert.equal(items[0].url, "https://example.org/item");
items = record(items, form);
assert.equal(items[0].history.length, 1);
form.set("price", "49.5");
items = record(items, form);
assert.equal(items.length, 1);
assert.equal(delta(items[0]), -50);
form.set("currency", "INR");
assert.throws(() => record(items, form), /currency/);
form.set("price", "0");
assert.throws(() => record(items, form), /positive/);
form.set("url", "file:///invalid");
assert.throws(() => record(items, form), /HTTP/);
console.log("URL normalization, validation, deduplication and changes passed");
form.set("url", "https://example.org/mug");
form.set("name", "Travel Mug");
form.set("price", "20");
form.set("image", "https://example.org/mug.jpg");
assert.equal(record([], form)[0].image_url, "https://example.org/mug.jpg");
form.set("image", "file:///invalid");
assert.throws(() => record([], form), /HTTPS/);
