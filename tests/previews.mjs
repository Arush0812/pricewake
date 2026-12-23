import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
  const photo = "https://example.org/store/photo.png";
  await page.route(photo, (route) =>
    route.fulfill({
      path: "public/models/camera.png",
      contentType: "image/png",
    }),
  );
  await page.getByText("Add product", { exact: true }).click();
  for (const [name, value] of Object.entries({
    name: "Pocket projector",
    url: "https://example.org/projector",
    price: "500",
    image: photo,
  }))
    await page.locator("[name=" + name + "]").fill(value);
  await page.getByText("Save price").click();
  await page.locator(".cover img").waitFor();
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector(".cover img")?.naturalWidth > 0,
  );
  const transform = () =>
    page.locator(".pack").evaluate((el) => getComputedStyle(el).transform);
  const start = await transform();
  await page.locator(".display-case").hover({ position: { x: 180, y: 40 } });
  await page.waitForTimeout(400);
  assert.notEqual(await transform(), start);
  await page.route(photo, (route) => route.fulfill({ status: 404 }));
  await page.reload();
  await page.locator(".cover strong").waitFor();
  assert.equal(
    await page.locator(".cover strong").innerText(),
    "Pocket projector",
  );
  console.log(
    "New product photo, persistence, rotation and broken image fallback passed",
  );
} finally {
  await browser.close();
}
