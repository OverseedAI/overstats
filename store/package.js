import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  renameSync,
} from "node:fs";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
const manifest = JSON.parse(readFileSync("extension/manifest.json"));
const files = [
  "manifest.json",
  ...Object.values(manifest.icons),
  ...manifest.content_scripts.flatMap((s) => [...s.js, ...s.css]),
];
assert.equal(manifest.manifest_version, 3);
assert.ok(manifest.icons[128]);
for (const [size, file] of Object.entries(manifest.icons)) {
  const png = readFileSync(join("extension", file));
  assert.equal(png.readUInt32BE(16), Number(size));
  assert.equal(png.readUInt32BE(20), Number(size));
}
mkdirSync("dist", { recursive: true });
const dir = mkdtempSync(resolve("dist", "check-"));
const name = "Overstats-" + manifest.version + ".zip";
const archive = join(dir, name);
const unpacked = join(dir, "unpacked");
try {
  execFileSync("zip", ["-Xq", archive, ...files], { cwd: "extension" });
  const entries = execFileSync("unzip", ["-Z1", archive], { encoding: "utf8" })
    .trim()
    .split("\n");
  assert.deepEqual(entries.sort(), files.sort());
  execFileSync("unzip", ["-q", archive, "-d", unpacked]);
  for (const file of files)
    assert.deepEqual(
      readFileSync(join(unpacked, file)),
      readFileSync(join("extension", file)),
    );
  execFileSync(process.execPath, ["test/browser.js", unpacked], {
    stdio: "inherit",
  });
  renameSync(archive, join("dist", name));
  console.log("Verified dist/" + name);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
