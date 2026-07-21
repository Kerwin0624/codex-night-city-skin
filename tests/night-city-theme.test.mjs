import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const overridePath = path.join(root, "assets", "night-city-override.css");
const sourceCssPath = path.join(root, "assets", "dream-skin.css");
const applyScript = path.join(root, "scripts", "apply-night-city.mjs");
const reapplyScript = path.join(root, "scripts", "reapply-night-city.sh");
const commonScript = path.join(root, "scripts", "common-macos.sh");
const tempRoot = await fs.mkdtemp(path.join("/tmp", "codex-night-city-test-"));

function count(haystack, needle) {
  return haystack.split(needle).length - 1;
}

function runApply(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [applyScript, ...args], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr || `apply-night-city exited with ${code}`));
    });
  });
}

try {
  const override = await fs.readFile(overridePath, "utf8");
  assert.equal(count(override, "/* NIGHT CITY HUD START */"), 1);
  assert.equal(count(override, "/* NIGHT CITY HUD END */"), 1);
  assert.match(override, /--nc-main-alpha:\s*\.34/);
  assert.match(override, /--nc-sidebar-alpha:\s*\.46/);
  assert.match(override, /--nc-card-alpha:\s*\.42/);
  assert.match(override, /--nc-composer-alpha:\s*\.58/);
  assert.match(override, /--nc-code-alpha:\s*\.70/);
  assert.match(
    override,
    /data-dream-art-wide="true"\] \.composer-surface-chrome\s*\{[\s\S]*?background:\s*linear-gradient\(180deg,[\s\S]*?rgb\(3 12 20 \/ \.50\)[\s\S]*?rgb\(18 6 23 \/ \.34\)[\s\S]*?border:\s*1px solid rgb\(117 248 255 \/ \.30\)[\s\S]*?backdrop-filter:\s*blur\(18px\) saturate\(116%\)/s,
    "Wide-artwork composer should use a softer natural Night City glass instead of a hard blue token slab.",
  );
  assert.match(
    override,
    /\.composer-surface-chrome \[class~="bg-token-foreground"\]\s*\{[\s\S]*?background:\s*linear-gradient\(135deg, rgb\(0 214 228 \/ \.86\), rgb\(255 47 143 \/ \.28\)\) !important;[\s\S]*?box-shadow:\s*0 8px 18px rgb\(0 240 255 \/ \.14\)/s,
    "Composer primary action should be bright enough but less flat and saturated than a solid cyan puck.",
  );
  assert.match(
    override,
    /#codex-dream-skin-chrome::after\s*\{[^}]*pointer-events:\s*none/s,
  );
  assert.match(
    override,
    /:has\(main\.main-surface:not\(\.dream-skin-home-shell\)\)[\s\S]*?main\.main-surface:not\(\.dream-skin-home-shell\)\s*\{[\s\S]*?rgb\(3 9 20 \/ var\(--nc-main-alpha\)\)/s,
    "Night City task pages must beat the upstream wide-artwork main-surface mask so the wallpaper stays visible.",
  );
  assert.match(
    override,
    /@layer utilities\s*\{[\s\S]*?\[class~="bg-token-dropdown-background"\][\s\S]*?background-color:\s*rgb\(2 14 25 \/ \.74\)\s*!important/s,
  );
  assert.match(
    override,
    /@layer utilities\s*\{[\s\S]*?data-dream-art-wide="true"\] \.composer-surface-chrome\s*\{[\s\S]*?background:\s*linear-gradient\(180deg,[\s\S]*?rgb\(3 12 20 \/ \.50\)[\s\S]*?border:\s*1px solid rgb\(117 248 255 \/ \.30\)[\s\S]*?backdrop-filter:\s*blur\(18px\) saturate\(116%\)/s,
    "Composer glass must also be overridden in the utilities layer so native bg-token-input utilities cannot win.",
  );
  assert.match(
    override,
    /:is\(\[data-dream-task-mode="ambient"\][\s\S]*?\[data-dream-art-task-mode="banner"\]\)\[data-dream-art-wide="true"\][\s\S]*?\[class~="bg-token-main-surface-primary"\]\[class~="h-full"\]\[class~="w-full"\][\s\S]*?background:\s*linear-gradient\([\s\S]*?rgb\(3 9 20 \/ \.24\)/s,
    "Utility routes in ambient and banner modes must use transparent Night City glass instead of a native opaque page surface.",
  );
  assert.match(
    override,
    /:is\(\[data-dream-task-mode="ambient"\][\s\S]*?\[data-dream-art-task-mode="banner"\]\)\[data-dream-art-wide="true"\][\s\S]*?div\.sticky:has\(input\[type="text"\]\)[\s\S]*?background:\s*rgb\(2 13 24 \/ \.36\)[\s\S]*?backdrop-filter:\s*blur\(14px\) saturate\(124%\)/s,
    "Scheduled-task search routes must convert the pure sticky search band into a translucent glass strip.",
  );
  assert.match(
    override,
    /main\.main-surface :is\(\s*\[class~="text-token-text-primary"\][\s\S]*?\[class~="text-token-text-tertiary"\]\s*\)\s*\{[\s\S]*?color:\s*var\(--ds-text\) !important/s,
    "Native text token utilities inside main surfaces must stay readable on the dark skin.",
  );
  assert.match(
    override,
    /:is\(\[class\*="summary" i\][\s\S]*?\[class\*="attachment" i\]\)\s*\{[\s\S]*?background:\s*rgb\(2 13 24 \/ \.50\) !important/s,
    "Summary and attachment trays must be pulled onto the same dark glass surface.",
  );
  assert.match(
    override,
    /:is\(button\[aria-label\], button:has\(svg\)\)\s*\{[\s\S]*?display:\s*inline-flex !important;[\s\S]*?align-items:\s*center !important;[\s\S]*?justify-content:\s*center !important/s,
    "Icon buttons must have an explicit centering context.",
  );
  assert.match(
    override,
    /:is\(button\[aria-label\], button:has\(svg\)\) svg\s*\{[\s\S]*?flex:\s*0 0 auto !important;[\s\S]*?display:\s*block !important/s,
    "SVG icons must not stretch or drift inside their buttons.",
  );
  assert.match(
    override,
    /\.dream-skin-home \.group\\\/home-suggestions button:has\(svg\)\s*\{[\s\S]*?display:\s*flex !important;[\s\S]*?flex-direction:\s*column !important;[\s\S]*?align-items:\s*center !important;[\s\S]*?justify-content:\s*center !important/s,
    "Home suggestion cards must keep a centered column layout instead of inheriting the global icon-button centering rule.",
  );
  assert.match(
    override,
    /\.dream-skin-home \.group\\\/home-suggestions button > span:first-child > span:first-child\s*\{[\s\S]*?display:\s*grid !important;[\s\S]*?place-items:\s*center !important;[\s\S]*?place-content:\s*center !important;[\s\S]*?justify-content:\s*center !important;[\s\S]*?flex:\s*0 0 38px !important/s,
    "Home suggestion icon slots must be fixed-size centered circles that override native justify-start.",
  );
  assert.match(
    override,
    /\.dream-skin-home \.group\\\/home-suggestions button svg\s*\{[\s\S]*?margin:\s*0 !important;[\s\S]*?transform:\s*none !important/s,
    "Home suggestion SVGs must not inherit auto margins from generic icon buttons.",
  );

  const targetCss = path.join(tempRoot, "dream-skin.css");
  const themePath = path.join(tempRoot, "theme.json");
  const originalTheme = {
    schemaVersion: 1,
    id: "custom-test",
    name: "赛博远征",
    image: "background.jpg",
    appearance: "auto",
    art: { safeArea: "none", taskMode: "banner", focusX: 0.5, focusY: 0.62 },
    colors: { legacy: "keep-me" },
  };
  await fs.writeFile(
    targetCss,
    "body { color: white; }\n\n/* NIGHT CITY HUD OVERRIDE: START\nold\n/* NIGHT CITY HUD OVERRIDE: END */\n",
  );
  await fs.writeFile(themePath, `${JSON.stringify(originalTheme, null, 2)}\n`);

  const args = ["--override", overridePath, "--theme", themePath, "--css", targetCss];
  await runApply(args);
  const firstCss = await fs.readFile(targetCss, "utf8");
  const firstThemeBytes = await fs.readFile(themePath, "utf8");
  const theme = JSON.parse(firstThemeBytes);

  assert.equal(count(firstCss, "/* NIGHT CITY HUD START */"), 1);
  assert.equal(count(firstCss, "/* NIGHT CITY HUD END */"), 1);
  assert.ok(firstCss.endsWith(`${override.trimEnd()}\n`));
  assert.equal(theme.appearance, "dark");
  assert.equal(theme.colors.accent, "#00f0ff");
  assert.equal(theme.colors.accentAlt, "#75f8ff");
  assert.equal(theme.colors.secondary, "#ff2f8f");
  assert.equal(theme.colors.highlight, "#ff2f8f");
  assert.equal(theme.colors.legacy, "keep-me");
  assert.equal(theme.brandSubtitle, "NIGHT CITY // CODEX");
  assert.equal(theme.statusText, "NIGHT CITY ONLINE");
  assert.deepEqual(theme.art, originalTheme.art);
  assert.equal(theme.image, originalTheme.image);
  assert.equal(theme.id, originalTheme.id);
  assert.equal(theme.name, originalTheme.name);

  await runApply(args);
  assert.equal(await fs.readFile(targetCss, "utf8"), firstCss);
  assert.equal(await fs.readFile(themePath, "utf8"), firstThemeBytes);

  const sourceCss = await fs.readFile(sourceCssPath, "utf8");
  assert.equal(count(sourceCss, "/* NIGHT CITY HUD START */"), 1);
  assert.equal(count(sourceCss, "/* NIGHT CITY HUD END */"), 1);

  const reapply = await fs.readFile(reapplyScript, "utf8");
  assert.match(reapply, /night-city-backups/);
  assert.match(reapply, /restore_backup/);
  assert.match(reapply, /hot_reapply_theme/);
  const hotReapplyAt = reapply.lastIndexOf("hot_reapply_theme");
  const explicitStopBeforeHot = reapply.indexOf("stop_recorded_injector ||");
  assert.equal(
    explicitStopBeforeHot,
    -1,
    "Night City reapply must not fail before hot refresh just because a recorded watcher identity is stale.",
  );
  assert.ok(hotReapplyAt >= 0);
  assert.match(reapply, /apply-night-city\.mjs/);
  assert.doesNotMatch(reapply, /app\.asar/);
  assert.doesNotMatch(reapply, /config\.toml/);
  assert.doesNotMatch(reapply, /launchctl|restart-existing/);

  const common = await fs.readFile(commonScript, "utf8");
  assert.match(
    common,
    /inj_pid="\$\(\{[\s\S]*?\/bin\/ps -axo pid=,command= \| \/usr\/bin\/awk[\s\S]*?\} \|\| true\)"/,
    "hot reapply must tolerate ps SIGPIPE after awk finds the first watcher under pipefail.",
  );
  assert.match(
    common,
    /codex_pid="\$\(codex_main_pids 2>\/dev\/null \| \/usr\/bin\/head -n 1 \|\| true\)"/,
    "hot reapply must tolerate head closing early while picking the first Codex PID under pipefail.",
  );

  console.log("PASS: Night City override is idempotent, dark, non-interactive, and preserves artwork metadata.");
} finally {
  await fs.rm(tempRoot, { recursive: true, force: true });
}
