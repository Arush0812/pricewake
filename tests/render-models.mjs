import { chromium } from "playwright";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log(e.message));
  page.on("console", (m) => {
    if (m.type() === "warning" || m.type() === "error")
      console.log(m.text().slice(0, 170));
  });
  await page.goto("http://127.0.0.1:3000");
  for (const [i, kind] of [
    "headphones",
    "watch",
    "camera",
    "parcel",
  ].entries()) {
    if (i === 3) {
      await page.evaluate(() =>
        localStorage.setItem(
          "pricewake.items.v1",
          JSON.stringify([
            {
              id: "test",
              name: "Item",
              icon: "parcel",
              url: "https://example.org",
              current_price: 20,
              currency: "USD",
              history: [],
            },
          ]),
        ),
      );
      await page.reload();
    } else if (i) await page.locator(".product").nth(i).click();
    await page.waitForFunction(
      (k) =>
        document
          .querySelector(".sculpture")
          ?.style.backgroundImage.includes(k) &&
        document.querySelector("canvas")?.style.opacity === "1",
      kind,
      { timeout: 16000 },
    );
    await page.waitForTimeout(1200);
    const png = await page.locator("canvas").evaluate((c) => c.toDataURL());
    assert.ok(png.length > 5000);
    if (process.argv.includes("--save"))
      await writeFile(
        "public/models/" + kind + ".png",
        Buffer.from(png.split(",")[1], "base64"),
      );
    const canvas = page.locator("canvas");
    await canvas.hover({ position: { x: 12, y: 48 } });
    await page.waitForTimeout(600);
    assert.ok(
      await canvas.evaluate((c, first) => c.toDataURL() !== first, png),
      "Product should turn on hover",
    );
    await page.mouse.move(1, 1);
    console.log(kind, png.length);
  }
} finally {
  await browser.close();
}
