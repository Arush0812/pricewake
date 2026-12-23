import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390, 768]) {
    const page = await browser.newPage({
      colorScheme: "light",
      reducedMotion: "reduce",
      viewport: { width, height: width === 390 ? 844 : 960 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const res = await page.goto(
      process.env.TEST_URL || "http://127.0.0.1:3000",
      { timeout: 90000 },
    );
    console.log(
      width,
      res.status(),
      (await page.locator("body").innerText()).slice(0, 150),
    );
    assert.equal(res.status(), 200);
    await page.locator(".recharts-area-curve").waitFor();
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      caret: "initial",
      path: "docs/after-" + width + ".png",
      fullPage: true,
    });
    const checkWidth = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await checkWidth();
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click({ timeout: 5000 });
    const snap = (name) =>
      page.screenshot({
        path: "docs/" + name + "-" + width + ".png",
        fullPage: name !== "form",
        animations: "disabled",
        caret: "initial",
      });
    await click("Use dark mode");
    await page.reload();
    await page
      .locator("html.dark .recharts-area-curve")
      .waitFor({ timeout: 6500 });
    await page.waitForLoadState("networkidle");
    await snap("dark");
    await checkWidth();
    await click("Increased");
    assert.equal(await page.locator("article").count(), 1);
    await click("All (3)");
    await page.locator("article .product").last().click();
    assert.match(await page.locator(".insight").innerText(), /Instant Camera/);
    await page.getByRole("searchbox").fill("missing");
    await click("Clear filters");
    await click("Use light mode");
    await click("How it works");
    await page.keyboard.press("Escape");
    await click("Add product");
    await page.locator("[name=url]").fill("https://example.org/watch");
    await page.locator("[name=name]").fill("QA Watch");
    await page.locator("[name=price]").fill("2000");
    await checkWidth();
    await page.locator("form input").first().blur();
    await snap("form");
    await click("Save price");
    await page
      .locator('.sculpture[style*="watch.png"]')
      .waitFor({ timeout: 5000 });
    await page.getByTitle("Record price").click({ timeout: 5000 });
    await page.locator("[name=price]").fill("1500");
    await click("Save price");
    await page.reload();
    await page
      .getByText("25.0%", { exact: false })
      .first()
      .waitFor({ timeout: 6000 });
    await checkWidth();
    assert.equal(await page.locator("article").count(), 1);
    await page.getByTitle("Remove product").click();
    await page
      .getByRole("dialog")
      .getByText("Remove product", { exact: true })
      .click();
    await page.getByText("Your watchlist is empty").waitFor({ timeout: 5000 });
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await snap("empty");
    const api = new URL("/api/cron/check-prices", page.url()).href;
    assert.equal((await page.request.post(api)).status(), 401);
    assert.equal((await page.request.get(api)).status(), 200);
    assert.equal(
      (
        await page.request.get(api, {
          headers: { authorization: "Bearer invalid" },
        })
      ).status(),
      401,
    );
    await page.goto(new URL("/auth/callback", page.url()).href);
    assert.ok(page.url().endsWith("/error"));
    await snap("error");
    await page.getByText("Back to Home").click();
    await page.waitForURL("**/");
    assert.deepEqual(errors, []);
    console.log("Watchlist, navigation, layout and API checks passed");
    await page.close();
  }
} finally {
  await browser.close();
}
