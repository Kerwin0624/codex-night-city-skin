# Changelog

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
