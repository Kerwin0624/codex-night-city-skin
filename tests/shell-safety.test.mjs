import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const files = [
  "scripts/apply-from-menubar-macos.sh",
  "menubar/codex_dream_skin.10s.sh",
];
const adjacentCjkPunctuation = /\$[A-Za-z_][A-Za-z0-9_]*[\u3000-\u9fff\uff00-\uffef]/u;

for (const relative of files) {
  const source = await fs.readFile(path.join(root, relative), "utf8");
  assert.doesNotMatch(
    source,
    adjacentCjkPunctuation,
    `${relative} must brace shell variables before Chinese punctuation under set -u`,
  );
}

console.log("PASS: shell variables are braced at Chinese-punctuation boundaries.");
