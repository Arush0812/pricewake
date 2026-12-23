export const key = "pricewake.items.v1";
export function samples() {
  /** @type {Array<[string,string,string,number[]]>} */
  const list = [
    [
      "Studio Pro Headphones",
      "sony.co.in",
      "headphones",
      [
        24990, 23990, 23990, 22990, 23490, 21990, 22990, 21990, 20990, 21490,
        19990, 19990, 18490,
      ],
    ],
    [
      "GPS Sport Watch",
      "garmin.co.in",
      "watch",
      [
        14999, 13999, 12999, 13999, 14499, 13999, 14999, 14499, 14999, 13999,
        12999, 12999, 13499,
      ],
    ],
    [
      "Instant Camera Mini",
      "instax.in",
      "camera",
      [
        8499, 7999, 7999, 7499, 7499, 7999, 7899, 7499, 6999, 7499, 7299, 6999,
        6499,
      ],
    ],
  ];
  return list.map(([name, host, icon, prices]) => ({
    id: icon,
    name,
    icon,
    url: "https://" + host + "/",
    currency: "INR",
    current_price: prices.at(-1),
    history: prices.map((price, i) => ({
      price,
      checked_at: new Date(
        Date.now() - (prices.length - i - 1) * 86400000,
      ).toISOString(),
    })),
  }));
}

/** @typedef {{id:string,name:string,url:string,currency:string,current_price:number,history:{price:number,checked_at:string}[]}} Item */
/** @param {Item[]} items @param {FormData} form */
export function record(items, form) {
  const url = new URL(String(form.get("url")));
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw Error("Use an HTTP or HTTPS product link without credentials.");
  url.hash = "";
  const current_price = Number(form.get("price"));
  const currency = String(form.get("currency"));
  const name = String(form.get("name") || "").trim();
  if (!name || !Number.isFinite(current_price) || current_price <= 0)
    throw Error("Enter a product name and a positive price.");
  const photo = String(form.get("image") || "").trim();
  if (photo && !/^https:\/\//i.test(photo))
    throw Error("Use an HTTPS image URL.");
  const old = items.find((i) => i.url === url.href);
  if (old && currency !== old.currency)
    throw Error("Keep the original currency when recording another price.");
  const history = old?.history || [];
  const item = {
    ...old,
    image_url: photo ? new URL(photo).href : null,
    id: old?.id || crypto.randomUUID(),
    url: url.href,
    currency,
    name,
    current_price,
    history:
      old?.current_price === current_price
        ? history
        : [
            ...history,
            { price: current_price, checked_at: new Date().toISOString() },
          ],
  };
  return [item, ...items.filter((i) => i !== old)];
}
/** @param {Item} item */
export function delta(item) {
  const prev = Number(item.history.at(-2)?.price);
  return prev ? (item.current_price / prev - 1) * 100 : 0;
}
/** @param {number} amount @param {string} currency */
export const money = (amount, currency) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
