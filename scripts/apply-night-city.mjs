import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const START = "/* NIGHT CITY HUD START */";
const END = "/* NIGHT CITY HUD END */";
const LEGACY_START = "/* NIGHT CITY HUD OVERRIDE: START";
const LEGACY_END = "/* NIGHT CITY HUD OVERRIDE: END */";
const args = process.argv.slice(2);

function valuesFor(name) {
  const values = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] !== `--${name}`) continue;
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for --${name}`);
    values.push(path.resolve(value));
    index += 1;
  }
  return values;
}

function count(value, needle) {
  return value.split(needle).length - 1;
}

function assembledCss(current, override) {
  const starts = count(current, START);
  const ends = count(current, END);
  const legacyStarts = count(current, LEGACY_START);
  const legacyEnds = count(current, LEGACY_END);
  if (starts !== ends || starts > 1 || legacyStarts !== legacyEnds || legacyStarts > 1) {
    throw new Error("Target CSS contains malformed or duplicate Night City markers.");
  }

  let base = current;
  if (starts === 1 && legacyStarts === 1) {
    throw new Error("Target CSS contains both Night City marker formats.");
  }
  if (starts === 1 || legacyStarts === 1) {
    const markerStart = starts === 1 ? START : LEGACY_START;
    const markerEnd = starts === 1 ? END : LEGACY_END;
    const start = current.indexOf(markerStart);
    const end = current.indexOf(markerEnd, start);
    if (end < start) throw new Error("Target CSS contains an orphan Night City marker.");
    base = `${current.slice(0, start)}${current.slice(end + markerEnd.length)}`;
  }
  return `${base.trimEnd()}\n\n${override.trim()}\n`;
}

async function atomicWrite(file, value) {
  const stat = await fs.stat(file);
  if (!stat.isFile()) throw new Error(`Target is not a regular file: ${file}`);
  const existing = await fs.readFile(file, "utf8");
  if (existing === value) return false;
  const temporary = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporary, value, { mode: stat.mode & 0o777, flag: "wx" });
    await fs.rename(temporary, file);
    await fs.chmod(file, stat.mode & 0o777);
  } finally {
    await fs.rm(temporary, { force: true }).catch(() => {});
  }
  return true;
}

const overridePaths = valuesFor("override");
const cssTargets = valuesFor("css");
const themeTargets = valuesFor("theme");
if (overridePaths.length !== 1 || cssTargets.length < 1 || themeTargets.length < 1) {
  throw new Error(
    "Usage: apply-night-city.mjs --override <css> --css <target> [--css <target> ...] --theme <json> [--theme <json> ...]",
  );
}

const override = await fs.readFile(overridePaths[0], "utf8");
if (count(override, START) !== 1 || count(override, END) !== 1
  || override.indexOf(START) > override.indexOf(END)) {
  throw new Error("Canonical Night City override must contain one ordered START/END marker pair.");
}

let changedCss = 0;
for (const target of cssTargets) {
  const current = await fs.readFile(target, "utf8");
  if (await atomicWrite(target, assembledCss(current, override))) changedCss += 1;
}

let changedThemes = 0;
for (const target of themeTargets) {
  const theme = JSON.parse(await fs.readFile(target, "utf8"));
  if (!theme || typeof theme !== "object" || Array.isArray(theme)) {
    throw new Error(`Theme root must be an object: ${target}`);
  }
  const updated = {
    ...theme,
    appearance: "dark",
    brandSubtitle: "NIGHT CITY // CODEX",
    statusText: "NIGHT CITY ONLINE",
    colors: {
      ...(theme.colors ?? {}),
      background: "#030914",
      panel: "#020e19",
      panelAlt: "#071421",
      accent: "#00f0ff",
      accentAlt: "#75f8ff",
      secondary: "#ff2f8f",
      highlight: "#ff2f8f",
      text: "#effdff",
      muted: "#90b8c5",
      line: "rgba(0, 240, 255, .28)",
    },
  };
  const serialized = `${JSON.stringify(updated, null, 2)}\n`;
  if (await atomicWrite(target, serialized)) changedThemes += 1;
}

console.log(`Night City applied: ${changedCss} CSS target(s), ${changedThemes} theme target(s) changed.`);
