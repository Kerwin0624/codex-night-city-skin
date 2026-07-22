import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const start = await fs.readFile(path.join(root, "scripts", "start-dream-skin-macos.sh"), "utf8");
const common = await fs.readFile(path.join(root, "scripts", "common-macos.sh"), "utf8");
const status = await fs.readFile(path.join(root, "scripts", "status-dream-skin-macos.sh"), "utf8");
const doctor = await fs.readFile(path.join(root, "scripts", "doctor-macos.sh"), "utf8");
const menubarApply = await fs.readFile(path.join(root, "scripts", "apply-from-menubar-macos.sh"), "utf8");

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

const launchBody = common.slice(common.indexOf("launch_codex_with_cdp()"));
const directLaunchAt = launchBody.indexOf('/usr/bin/nohup "$CODEX_EXE"');
const fallbackLaunchAt = launchBody.indexOf('/usr/bin/open -na "$CODEX_BUNDLE" --args');
assert.ok(directLaunchAt >= 0, "New ChatGPT builds must be launched directly so the CDP flags reach the real process.");
assert.ok(fallbackLaunchAt > directLaunchAt, "LaunchServices fallback must only be considered after direct execution.");
assert.match(
  launchBody.slice(directLaunchAt, fallbackLaunchAt),
  /if \/bin\/kill -0 "\$direct_pid" 2>\/dev\/null; then[\s\S]*?return 0;/,
  "A still-live direct process must block the LaunchServices fallback instead of creating a second instance.",
);
assert.match(
  launchBody.slice(directLaunchAt),
  /--remote-debugging-port="\$port"/,
  "The direct executable launch must receive the selected CDP port.",
);
const daemonBody = common.slice(
  common.indexOf("launch_injector_daemon()"),
  common.indexOf("ensure_node_runtime()"),
);
assert.doesNotMatch(
  daemonBody,
  /launchctl submit/,
  "The watcher must not use launchctl submit, whose inferred KeepAlive restarts an exited injector.",
);
assert.match(
  daemonBody,
  /nohup \/bin\/bash -c[\s\S]*?exec[\s\S]*?<\/dev\/null[\s\S]*?&/,
  "The detached watcher must exec through a shell wrapper with all standard descriptors redirected.",
);
assert.match(
  daemonBody,
  /disown "\$pid"/,
  "The detached watcher must be disowned before the menu-bar action exits.",
);
assert.match(
  common,
  /injector_process_pids\(\)[\s\S]*?--watch --port \$\{port\} --theme-dir/,
  "Duplicate-watcher detection must recognize stale runtimes by protocol and port, not only by the current install path.",
);
assert.match(
  common,
  /direct-exec|direct execution|directly/i,
  "The launcher should document why direct execution is preferred on updated builds.",
);
assert.match(
  common,
  /process_started_at\(\)[\s\S]*?LC_ALL=C[\s\S]*?lstart/,
  "Process identity timestamps must be locale-stable across Chinese and English shells.",
);
assert.match(
  common,
  /process_start_matches\(\)[\s\S]*?zh_CN\.UTF-8/,
  "Upgrades must still recognize watcher state written by the previous Chinese locale.",
);
assert.match(
  start,
  /acquire_start_lock[\s\S]*?release_start_lock/,
  "A start operation must be serialized and release its lock on every exit path.",
);
assert.match(
  common,
  /START_LOCK_DIR=.*\.start\.lock/,
  "The single-instance lock must live in the user-owned skin state directory.",
);
assert.match(
  status,
  /process_started_at_in_locale\(\)[\s\S]*?lstart[\s\S]*?LC_ALL=C/,
  "SwiftBar status must recognize both the new C-locale and legacy Chinese timestamps.",
);
assert.match(status, /process_start_matches\(\)[\s\S]*?zh_CN\.UTF-8/);
assert.match(
  status,
  /injector_identity_matches\(\)[\s\S]*?process_start_matches "\$pid" "\$expected_start"/,
  "SwiftBar identity checks must use the locale-compatible timestamp matcher.",
);
assert.match(
  doctor,
  /recorded_injector_process_matches\s+"\$watcher_pid"/,
  "A live doctor result must require the recorded watcher identity, not only a successful renderer probe.",
);
assert.match(
  common,
  /hot_reapply_theme\(\)[\s\S]*?recorded_injector_process_matches/,
  "Hot reapply must verify that the watcher remains alive before committing active state.",
);
assert.match(
  start,
  /recorded_injector_process_matches\s+"\$INJECTOR_PID"/,
  "Cold start must verify watcher identity before reporting an active skin.",
);
for (const [name, source] of [["status", status], ["menu-bar apply", menubarApply]]) {
  assert.doesNotMatch(source, /\/usr\/bin\/pgrep -x ChatGPT/, `${name} must not rely on pgrep's renamed process view`);
  assert.match(source, /ps -axo ucomm=/, `${name} must use the macOS ucomm process name`);
}

console.log("PASS: skin startup creates one CDP instance and only re-activates that instance.");
