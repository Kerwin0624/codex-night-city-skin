import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const start = await fs.readFile(path.join(root, "scripts", "start-dream-skin-macos.sh"), "utf8");
const common = await fs.readFile(path.join(root, "scripts", "common-macos.sh"), "utf8");

assert.equal(
  common.split('/usr/bin/open -na "$CODEX_BUNDLE" --args').length - 1,
  1,
  "The CDP launcher must create exactly one new ChatGPT instance.",
);
assert.doesNotMatch(
  start,
  /\/usr\/bin\/open -na "\$CODEX_BUNDLE"/,
  "The post-launch activation step must not create a second ChatGPT instance.",
);
assert.match(
  start,
  /launch_codex_with_cdp "\$PORT"[\s\S]*\/usr\/bin\/open "\$CODEX_BUNDLE"/,
  "After launching with CDP, the script may only activate the existing instance.",
);

console.log("PASS: skin startup creates one CDP instance and only re-activates that instance.");
