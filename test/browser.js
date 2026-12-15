import { chromium } from "playwright";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const dir = resolve(process.argv[2] ?? "extension");
const ctx = await chromium.launchPersistentContext("", {
  channel: "chromium",
  headless: true,
  executablePath: process.env.CHROMIUM,
  args: ["--disable-extensions-except=" + dir, "--load-extension=" + dir],
});
try {
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const fixture = `<article data-testid="tweet"><a href="/hal/status/1"><time>Dec 9</time></a><div role="group"><button data-testid="reply">Reply</button></div></article>`;
  let requests = 0;
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/hal")
      return route.fulfill({ contentType: "text/html", body: fixture });
    if (!url.pathname.startsWith("/i/api/graphql/")) return route.abort();
    requests++;
    return route.fulfill({
      json: {
        data: {
          rest_id: url.searchParams.get("id"),
          views: { count: String(requests * 1000) },
          legacy: { bookmark_count: 7, quote_count: 2, favorite_count: 50 },
        },
      },
    });
  });
  await page.goto("https://x.com/hal");
  await page.evaluate(async () => {
    const r = await fetch("/i/api/graphql/test/UserTweets?id=1");
    await r.json();
  });
  const row = page.locator(".overstats-row");
  await row.waitFor();
  assert.equal(
    await row.innerText(),
    "1K views\n7 bookmarks\n2 quotes\n5% like rate",
  );
  await page.evaluate(
    () => (document.querySelector("a").href = "/hal/status/2"),
  );
  await row.waitFor({ state: "detached" });
  await page.evaluate(() => {
    const x = new XMLHttpRequest();
    x.open("GET", "/i/api/graphql/test/HomeTimeline?id=2");
    x.send();
  });
  await row.waitFor();
  assert.match(await row.innerText(), /2K views/);
  await page.evaluate(() =>
    document
      .querySelector('[role="group"]')
      .insertAdjacentHTML(
        "beforeend",
        '<a href="/hal/status/2/analytics">2K</a>',
      ),
  );
  await page.waitForFunction(
    () => document.querySelector(".overstats-row")?.children.length === 3,
  );
  assert.doesNotMatch(await row.innerText(), /views/);
  await page.evaluate((html) => (document.body.innerHTML = html), fixture);
  await row.waitFor();
  assert.match(await row.innerText(), /1K views/);
  assert.equal(requests, 2);
  assert.deepEqual(errors, []);
  console.log(
    "Extension passed fetch, XHR, recycled posts, native views and remount tests",
  );
} finally {
  await ctx.close();
}
