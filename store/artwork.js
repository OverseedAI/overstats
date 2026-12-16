// Render the store assets offline with the unpacked extension enabled.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const dir = resolve("extension");
const ctx = await chromium.launchPersistentContext("", {
  channel: "chromium",
  executablePath: process.env.CHROMIUM,
  headless: true,
  args: ["--disable-extensions-except=" + dir, "--load-extension=" + dir],
});
try {
  const p = await ctx.newPage();
  const icon =
    "data:image/svg+xml;base64," +
    readFileSync("store/icon.svg").toString("base64");
  for (const n of [16, 32, 48, 128]) {
    const data = await p.evaluate(
      async ({ n, icon }) => {
        const c = document.createElement("canvas");
        c.width = c.height = n;
        const img = new Image();
        img.src = icon;
        await img.decode();
        const pad = n === 128 ? 16 : 0;
        c.getContext("2d").drawImage(img, pad, pad, n - pad * 2, n - pad * 2);
        return c.toDataURL().split(",")[1];
      },
      { n, icon },
    );
    writeFileSync("extension/icons/" + n + ".png", Buffer.from(data, "base64"));
  }
  const base =
    "body{margin:0;font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif} *{box-sizing:border-box}";
  for (const [width, height, name] of [
    [440, 280, "small"],
    [1400, 560, "marquee"],
  ]) {
    await p.setViewportSize({ width, height });
    await p.setContent(
      `<style>${base} body{background:#112541;color:white;display:grid;place-content:center;text-align:center;height:100vh;font-size:${height / 6}px;letter-spacing:-.05em;font-weight:750}img{margin:0 auto;width:2.3em}small{color:#74f0cf;font-weight:500;font-size:.4em;letter-spacing:0;margin-top:.5em}</style><img src="${icon}">Overstats<small>Post views at a glance</small>`,
    );
    await p.screenshot({ path: "store/" + name + ".png" });
  }
  const samples = [
    [
      "M",
      "Mira Chen",
      "miramakes",
      "2h",
      "I turned a week of walking routes into a print. You can tell exactly where I stop for coffee.",
      12400,
      83,
      6,
      260,
      14,
      32,
    ],
    [
      "J",
      "Jon Bell",
      "jonbuilds",
      "5h",
      "Just shipped offline mode. Try it on your next flight and let me know what breaks.",
      3860,
      42,
      3,
      113,
      8,
      17,
    ],
    [
      "A",
      "Ari Park",
      "ariwrites",
      "8h",
      "What’s one tiny feature you wish every app had? I’ll go first. Undo for at least 30 seconds.",
      27500,
      128,
      31,
      842,
      96,
      54,
    ],
  ];
  const glyphs = [
    "M20 11a8 8 0 0 1-8 8l-6 3 1-4a8 8 0 1 1 13-7Z",
    "M2 8l4-4 4 4M6 4v12q0 3 3 3h3m10-3-4 4-4-4m4 4V8q0-3-3-3h-3",
    "M12 21C-8 8 6-2 12 6c6-8 20 2 0 15Z",
    "M6 3h12v18l-6-4-6 4Z",
    "M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6",
  ];
  function feed(dark) {
    return `<!doctype html><meta charset="utf-8"><style>${base}
body{background:${dark ? "#081626" : "#e4f6f1"};color:${dark ? "#f4f7fa" : "#10233d"};display:flex;align-items:center;justify-content:center;height:100vh;gap:56px}
aside{width:342px}header{display:flex;gap:12px;align-items:center;font-size:26px;letter-spacing:-1px;font-weight:700}
h1{font-size:54px;line-height:1.04;letter-spacing:-2.5px;margin:32px 0 22px}
aside p{font-size:21px;line-height:1.45;margin:0}
small{display:block;font-size:14px;margin-top:32px;opacity:.76}
main{width:600px;background:${dark ? "#000" : "white"};border-radius:20px;box-shadow:0 18px 45px #021d3817;zoom:1.19}
article{display:flex;gap:12px;padding:20px;border-bottom:1px solid ${dark ? "#282d33" : "#e6ebee"};font-size:15px}
article:last-child{border:0}section{flex:1}i{border-radius:50%;width:42px;height:42px;color:white;display:grid;place-items:center;font:600 19px Arial}
section p{line-height:1.34;margin:5px 0 15px}a,section span,footer{color:${dark ? "#8997a5" : "#536471"};text-decoration:none}
section a{float:right}
footer{display:flex;align-items:center;justify-content:space-between;font-size:13px}
svg{vertical-align:middle;margin-right:6px}footer div:nth-child(4){margin-left:35px}footer div:last-child{margin-left:-70px}
</style><aside><header><img width="48" src="${icon}">Overstats</header>
<h1>${dark ? "See views as you scroll." : "How often do views turn into likes?"}</h1>
<p>${dark ? "Compare views, bookmarks, quotes and like rate under each post on X." : "Check the like rate on each post. Hover over it to see the exact numbers."}</p><small>Example feed with sample data</small></aside>
<main>${samples.map(([letter, name, handle, time, body, , , , likes, replies, reposts], i) => `<article data-testid="tweet"><i style="background:${["#3364b6", "#b54c3e", "#24796e"][i]}">${letter}</i><section><strong>${name}</strong> <span>@${handle}</span><a href="/${handle}/status/${i + 1}"><time>${time}</time></a><p>${body}</p><footer role="group">${glyphs.map((d, j) => `<div ${j === 0 ? 'data-testid="reply"' : ""}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${d}"/></svg>${[replies, reposts, likes, "", ""][j]}</div>`).join("")}</footer></section></article>`).join("")}</main>`;
  }
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "x.com") return route.abort();
    if (url.pathname === "/i/api/graphql/demo/HomeTimeline")
      return route.fulfill({
        json: {
          data: samples.map((s, i) => ({
            rest_id: String(i + 1),
            views: { count: String(s[5]) },
            legacy: {
              bookmark_count: s[6],
              quote_count: s[7],
              favorite_count: s[8],
            },
          })),
        },
      });
    return route.fulfill({
      contentType: "text/html",
      body: feed(url.pathname === "/dark"),
    });
  });
  for (const mode of ["dark", "light"]) {
    await p.goto("https://x.com/" + mode);
    await p.evaluate(async () => {
      await fetch("/i/api/graphql/demo/HomeTimeline");
    });
    await p.locator(".overstats-row").nth(2).waitFor({ timeout: 4000 });
    assert.match(
      await p.locator(".overstats-row").first().innerText(),
      /12.4K views/,
    );
    await p.screenshot({ path: "store/" + mode + ".png" });
    if (mode === "dark") {
      // Share the same feed in a wider social card without the vertical padding.
      await p.screenshot({
        path: "site/preview.png",
        clip: { x: 0, y: 65, width: 1280, height: 670 },
      });
    }
  }
} finally {
  await ctx.close();
}
