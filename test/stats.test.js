import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const module = {};
vm.runInNewContext(readFileSync("extension/stats.js", "utf8"), { module });
const { collect, counts, metrics } = module.exports;
test("unwraps reposts and separates quoted posts, preserving long IDs", () => {
  const id = "2131167642253697511";
  const original = {
    rest_id: id,
    views: { count: "2000" },
    legacy: { favorite_count: 32, bookmark_count: 0, quote_count: 2 },
    quoted_status_result: {
      result: { rest_id: "44", legacy: { quote_count: 5 } },
    },
  };
  collect({
    data: [
      {
        rest_id: "3",
        legacy: {
          retweeted_status_result: { result: { tweet: original } },
          quote_count: 8,
        },
      },
    ],
  });
  assert.equal(counts.has("3"), false);
  assert.equal(counts.get("44").quotes, 5);
  assert.equal(
    metrics(counts.get(id), false)
      .map((x) => x[1])
      .join(),
    "2K,0,2,1.6%",
  );
  assert.equal(metrics(counts.get(id), true).length, 3);
});
test("distinguishes missing, invalid and zero values", () => {
  collect([
    { rest_id: "4", legacy: { quote_count: 0 }, views: { count: "bad" } },
    { rest_id: "5", views: { count: "0" }, legacy: { favorite_count: 0 } },
  ]);
  assert.equal(metrics(counts.get("4"), false)[0][0], "Quotes");
  assert.equal(metrics(counts.get("5"), false).length, 1);
  assert.equal(metrics(counts.get("5"), true).length, 0);
});
