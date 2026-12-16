import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(3500);
  const root = "https://overstats.overseed.ai/";
  const storeUrl =
    "https://chromewebstore.google.com/detail/overstats/pkopoafkkenneeejffgjobhbjmakjjik";
  if (!process.env.TEST_LIVE)
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      assert.equal(url.origin + "/", root);
      const file = url.pathname
        .replace(/^\/$/, "/index.html")
        .replace(/^\/privacy$/, "/privacy.html");
      return route.fulfill({ path: "site" + file });
    });
  for (const width of [320, 390, 860, 1280, 2880]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal((await page.goto(root)).status(), 200);
    assert(
      await page.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          document.images[0].naturalWidth > 0,
      ),
    );
    const install = page
      .locator(".intro")
      .getByRole("link", { name: "Add to Chrome", exact: true });
    await install.click({ trial: true });
    assert.equal(await install.getAttribute("href"), storeUrl);
    assert.doesNotMatch(
      await page.locator("body").innerText(),
      /chrome web store release is in preparation/i,
    );
    const toggle = page.getByRole("switch");
    await toggle.click();
    assert(await page.locator(".stats").isHidden());
    await toggle.click();
    assert(await page.locator(".stats").isVisible());
    await page.locator(".help").click();
    assert.equal(page.url(), root + "#support");
    assert(await page.locator(`#support a[href="${storeUrl}"]`).isVisible());
    await page.getByRole("link", { name: "Privacy", exact: true }).click();
    assert.equal(
      await page.locator("h1").innerText(),
      "Overstats privacy policy",
    );
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    await page.getByRole("link", { name: "Support", exact: true }).click();
    assert.equal(page.url(), root + "#support");
    console.log(width, "OK");
  }
} finally {
  await browser.close();
}
