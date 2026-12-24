/** @param {string} input */
export function productUrl(input) {
  const url = new URL(input.replaceAll("\\&", "&"));
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    !url.hostname.includes(".") ||
    /(?:\.local|\.localhost|\.internal|\.\d+)\.?$/i.test(url.hostname)
  )
    throw new Error("Invalid product address");
  url.hash = "";
  if (isFlipkart(url)) {
    url.protocol = "https:";
    url.hostname = "www.flipkart.com";
    const original = url.searchParams;
    const params = new URLSearchParams();
    for (const key of ["pid", "lid", "marketplace"]) {
      const value = original.get(key);
      if (value) params.set(key, value);
    }
    url.search = params.toString();
  }
  return url.href;
}

/** @param {URL} url */
function isFlipkart(url) {
  return (
    ["www.flipkart.com", "flipkart.com", "m.flipkart.com"].includes(
      url.hostname,
    ) &&
    !url.port &&
    /^\/[^/]+\/p\/[a-z0-9]+\/?$/i.test(url.pathname)
  );
}

/** @param {string} html @param {string|null} pid */
export function listingPrice(html, pid) {
  for (const match of html.matchAll(
    /<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch {
      continue;
    }
    for (const item of [data?.["@graph"] ?? data].flat()) {
      if (
        item?.["@type"] !== "Product" ||
        !item.name?.trim() ||
        (pid && item.sku !== pid)
      )
        continue;
      const offer = Array.isArray(item.offers) ? item.offers[0] : item.offers;
      const price = Number(offer?.price);
      if (
        offer?.priceCurrency !== "INR" ||
        !Number.isFinite(price) ||
        price <= 0 ||
        /OutOfStock|Discontinued/i.test(offer.availability)
      )
        continue;
      const image = Array.isArray(item.image) ? item.image[0] : item.image;
      let productImageUrl = null;
      if (typeof image === "string" && image.startsWith("https://")) {
        try {
          productImageUrl = productUrl(image);
        } catch {}
      }
      return {
        productName: item.name,
        currentPrice: price,
        currencyCode: "INR",
        productImageUrl,
      };
    }
  }
  return null;
}

/** @param {unknown} value */
export function currencyCode(value) {
  const code = String(value ?? "")
    .trim()
    .toUpperCase();
  return /^(₹|RS\.?|INR|INR ₹|INDIAN RUPEES?)$/.test(code) ? "INR" : code;
}

/** @param {string} input */
export async function scrapeProduct(input) {
  const url = productUrl(input);
  const parsed = new URL(url);
  const flipkart = isFlipkart(parsed);
  if (flipkart) {
    // Only contact the canonical store host directly. Never follow a redirect.
    try {
      const page = await fetch(url, {
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(9000),
      });
      if (page.ok) {
        const product = listingPrice(
          await page.text(),
          parsed.searchParams.get("pid"),
        );
        if (product) return product;
      }
    } catch {
      /* Try the hosted extractor below. */
    }
  }
  if (!process.env.FIRECRAWL_API_KEY) throw new Error("Scraping unavailable");
  const signal = AbortSignal.timeout(45000);
  const request = (regional = true) =>
    fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST",
      cache: "no-store",
      signal,
      headers: {
        Authorization: "Bearer " + process.env.FIRECRAWL_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url,
        maxAge: 0,
        ...(flipkart && regional ? { location: { country: "IN" } } : {}),
        formats: [
          ...(flipkart ? ["rawHtml", "markdown"] : []),
          {
            type: "json",
            prompt:
              "Extract the product title, current selling price, ISO 4217 currency and main image URL. Exclude crossed-out prices and payment plans.",
            schema: {
              type: "object",
              properties: {
                productName: { type: "string" },
                currentPrice: { type: "number" },
                currencyCode: { type: "string" },
                productImageUrl: { type: "string" },
              },
              required: ["productName", "currentPrice", "currencyCode"],
            },
          },
        ],
      }),
    });
  let response = await request();
  if (flipkart && response.status >= 500 && !signal.aborted) {
    await response.body?.cancel();
    response = await request(false);
  }
  if (!response.ok) {
    console.warn("Price provider HTTP status", response.status);
    throw new Error("Price check failed");
  }
  const data = (await response.json()).data;
  const raw = data?.rawHtml || "";
  const item =
    flipkart &&
    /application\/ld\+json/i.test(raw) &&
    /"@type"\s*:\s*"Product"/i.test(raw)
      ? listingPrice(raw, parsed.searchParams.get("pid"))
      : data?.json;
  if (item) item.currencyCode = currencyCode(item.currencyCode);
  if (flipkart && item?.currencyCode !== "INR")
    throw new Error("Unverified Flipkart currency");
  if (
    !item?.productName?.trim() ||
    !Number.isFinite(item.currentPrice) ||
    item.currentPrice <= 0 ||
    !/^[A-Z]{3}$/.test(item.currencyCode)
  )
    throw new Error("Incomplete product");
  try {
    item.productImageUrl = productUrl(item.productImageUrl);
  } catch {
    item.productImageUrl = null;
  }
  return item;
}
