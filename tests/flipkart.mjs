import assert from "node:assert/strict";
import {
  productUrl,
  listingPrice,
  scrapeProduct,
  currencyCode,
} from "../lib/firecrawl.js";
const url =
  "https://www.flipkart.com/demo/p/itm123?pid=TEST&lid=SELLER&marketplace=FLIPKART";
assert.equal(
  productUrl(url + "&q=secret&ssid=sample&ov_redirect=true#ref"),
  url,
);
assert.equal(productUrl(url.replaceAll("&", "\\&")), url);
assert.equal(
  productUrl("https://example.com/demo?q=test"),
  "https://example.com/demo?q=test",
);
const row = {
  name: "Controller",
  sku: "TEST",
  "@type": "Product",
  offers: { price: 1999, priceCurrency: "INR" },
};
const html =
  '<div>₹1,799 with card</div><script type="application/ld+json" nonce="123">' +
  JSON.stringify([row]) +
  "</script>";
assert.equal(listingPrice(html, "TEST").currentPrice, 1999);
assert.equal(listingPrice(html, "OTHER"), null);
assert.equal(currencyCode("₹"), "INR");
assert.equal(currencyCode("$"), "$");
process.env.FIRECRAWL_API_KEY = "stub";
global.fetch = async (address, opts) => {
  if (address === url) {
    assert.equal(opts.redirect, "error");
    return new Response("", { status: 503 });
  }
  const body = JSON.parse(opts.body);
  assert.equal(body.location.country, "IN");
  return Response.json({
    data: {
      json: {
        productName: "Controller",
        currentPrice: 1999,
        currencyCode: "₹",
      },
    },
  });
};
assert.equal((await scrapeProduct(url)).currencyCode, "INR");
console.log("Flipkart normalization, offer matching and rupee fallback passed");
let tries = 0;
global.fetch = async (address) => {
  if (address === url) return new Response("", { status: 503 });
  if (++tries === 1) return new Response("", { status: 500 });
  return Response.json({ data: { rawHtml: html } });
};
assert.equal((await scrapeProduct(url)).currentPrice, 1999);
assert.equal(tries, 2);
console.log("Temporary provider failure retried once");
