/** @param {string} input */
export function productUrl(input) {
  const url = new URL(input);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    !url.hostname.includes(".") ||
    /(?:\.local|\.localhost|\.internal|\.\d+)\.?$/i.test(url.hostname)
  )
    throw new Error("Invalid product address");
  url.hash = "";
  return url.href;
}

/** @param {string} input */
export async function scrapeProduct(input) {
  const url = productUrl(input);
  if (!process.env.FIRECRAWL_API_KEY) throw new Error("Scraping unavailable");
  const response = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(45000),
    headers: {
      Authorization: "Bearer " + process.env.FIRECRAWL_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      maxAge: 0,
      formats: [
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
  if (!response.ok) throw new Error("Price check failed");
  const item = (await response.json()).data?.json;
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

