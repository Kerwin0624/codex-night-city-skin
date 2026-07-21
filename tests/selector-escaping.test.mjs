import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const expectations = new Map([
  ["assets/renderer-inject.js", 2],
  ["scripts/injector.mjs", 4],
]);

for (const [relative, expectedBackslashes] of expectations) {
  const source = fs.readFileSync(path.join(root, relative), "utf8");
  const matches = [...source.matchAll(/group(\\+)\/home-suggestions/g)];
  assert.ok(matches.length > 0, `${relative} must contain the home-suggestions selector.`);
  for (const match of matches) {
    assert.equal(
      match[1].length,
      expectedBackslashes,
      `${relative} must preserve the CSS escape across its evaluation layers.`,
    );
  }
}

console.log("PASS: home-suggestions selectors preserve one runtime CSS escape at each evaluation depth.");
