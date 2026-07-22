# Changelog

## 0.1.3 — 2026-07-22

Night City package `0.1.3` continues to bundle Dream Skin engine `1.2.1`.

### Fixed

- Stop applying global centering and `margin: auto` to every button containing an SVG.
- Restore the native left-aligned icon, label, and spacing for mixed icon-and-text rows such as “文件和文件夹”.
- Keep the dedicated home-suggestion card icon alignment rules unchanged.

### Verification

- Added a regression assertion that rejects generic SVG-button centering rules.
- Verified the fix through the red/green Night City test, live computed layout, live Doctor, renderer verification, official app signature, and no-LaunchAgent checks on ChatGPT/Codex Desktop `26.715.72359`.

## 0.1.2 — 2026-07-22

Night City package `0.1.2` bundles Dream Skin engine `1.2.1`.

### Compatibility

- Verified against ChatGPT/Codex Desktop `26.715.71837` (build `5702`) after an update from `26.715.61943`.
- Launch the signed ChatGPT executable directly so `--remote-debugging-*` reaches the real process on current builds.
- Keep the LaunchServices path as a one-shot fallback only when direct execution produced no ChatGPT process; never create a second instance beside a live direct launch.

### Stability

- Serialize cold starts with a per-user state lock; a concurrent click now fails closed instead of racing for the same CDP port/watcher label.
- Persist process-start identity in the C locale while still accepting state written by older Chinese-locale builds.
- Brace shell variables before Chinese punctuation so Bash `set -u` cannot misread the punctuation as part of a variable name.
- Require the persisted watcher PID, start time, bundled Node path, injector path, and port to match before Doctor or a start/reapply operation reports an active session.
- Run the watcher as a fully redirected, disowned one-shot process; avoid `launchctl submit`, whose transient job can respawn an exited watcher.
- Check the repository default payload and the bundled presets independently, so a broken theme pack cannot hide behind another valid pack.

### Unchanged

- Night City CSS, the bundled/user-supplied background artwork, and the non-modification boundary for the official app/app.asar are unchanged. Artwork rights remain subject to the notices in `NOTICE.md`.

## 0.1.1 — 2026-07-21

### Added

- Add the user-provided Blade Runner 2049 / 银翼杀手 2049 still as the default Night City background preview.
- Localize README usage around the bundled background and document its non-MIT artwork boundary.

## 0.1.0 — 2026-07-21

Initial public Night City release.

### Added

- Night City HUD override layer.
- One-command `scripts/reapply-night-city.sh` with local backup, atomic CSS/theme updates, hot reapply, doctor checks, screenshot verification, and code-signature verification.
- Regression tests for Night City readability, selector escaping, and single-instance startup behavior.

### Changed

- Published as a clean standalone public repo instead of pushing local recovery changes to the upstream Dream Skin origin.
- Private local wallpaper is excluded. Use `NIGHT_CITY_BACKGROUND=/path/to/image` only when you want the reapply script to verify a specific local background.

### Fixed in the Night City layer

- Dark-theme readability for native text tokens.
- Search sticky strip glass/background.
- Summary and attachment tray dark glass.
- PR / Scheduled utility route backgrounds.
- Composer/input box glass surface and border.
- Home suggestion card and new-task icon alignment.
- Startup SIGPIPE handling in `common-macos.sh`.
