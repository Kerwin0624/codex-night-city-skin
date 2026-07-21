# Codex Night City Skin

Unofficial **cyberpunk / Night City** skin pack for the official Codex Desktop app on macOS.

This repo is a clean public release of a customized Codex Dream Skin setup. It keeps the practical safety model from Dream Skin, then adds the Night City HUD overlay, darker glass panels, readability fixes, icon alignment fixes, and regression tests used during local validation.

> Not affiliated with OpenAI. Codex and ChatGPT are trademarks of their respective owners.

## What it does

- Applies a full-window Codex theme through local loopback CDP.
- Does **not** modify the official app bundle, `app.asar`, or code signature.
- Keeps route-specific readability fixes for home, task, scheduled-task, plugin, PR, search, composer, attachment, and summary surfaces.
- Includes a one-command Night City reapply script with backup and rollback support.
- Excludes private wallpapers. Bring your own image.

## Requirements

- macOS
- Official Codex Desktop / ChatGPT desktop app installed and launched at least once
- Codex config at `~/.codex/config.toml`
- No global Node.js requirement; scripts validate and use the signed Node bundled in the official app

## Install

```bash
git clone https://github.com/Kerwin0624/codex-night-city-skin.git
cd codex-night-city-skin

# Optional static/runtime checks
./tests/run-tests.sh

# Install the Dream Skin engine without launching Codex
./scripts/install-dream-skin-macos.sh --no-launch
```

The installer creates Desktop launchers:

- `Codex Dream Skin.command`
- `Codex Dream Skin - Customize.command`
- `Codex Dream Skin - Verify.command`
- `Codex Dream Skin - Restore.command`

## Apply the Night City overlay

After installation, start/apply Dream Skin once. Then run:

```bash
./scripts/reapply-night-city.sh
```

If you want the script to verify that the active background still matches a specific local image, set:

```bash
NIGHT_CITY_BACKGROUND="/path/to/your/background.jpg" ./scripts/reapply-night-city.sh
```

The public repo intentionally does not bundle the private background used in the original local customization.

## Update later

```bash
cd codex-night-city-skin
git pull --ff-only
./scripts/install-dream-skin-macos.sh --no-launch
./scripts/reapply-night-city.sh
```

## Rollback

Fast rollback to the previous Night City application:

```bash
ls -td ~/.codex/recovery/night-city-backups/* | head -1
```

Each `reapply-night-city.sh` run writes a backup folder containing the previous CSS and theme JSON files plus `manifest.sha256`.

Full restore to official appearance:

```bash
~/.codex/codex-dream-skin-studio/scripts/restore-dream-skin-macos.sh --restore-base-theme
```

Or double-click:

```text
~/Desktop/Codex Dream Skin - Restore.command
```

The restore launcher from upstream may restart Codex when used with its default Desktop command. If you want a no-restart recovery path, prefer the command-line `--restore-base-theme` form above.

## Security boundary

The skin works by injecting CSS/JS into the already-running Codex renderer through Chromium DevTools Protocol on `127.0.0.1`. It validates:

1. the official app bundle identity and Apple signing Team ID;
2. the signed bundled Node runtime;
3. the debug port owner;
4. expected `app://` renderer targets;
5. local theme/image size and path safety.

While a themed session is running, treat the local debugging port as sensitive. Do not run untrusted local software that could attach to it.

## Repository layout

```text
assets/night-city-override.css       Night City visual layer and UI fixes
scripts/apply-night-city.mjs         Atomic CSS/theme updater
scripts/reapply-night-city.sh        Backup, apply, hot-reapply, verify
tests/night-city-theme.test.mjs      Regression tests for Night City selectors
scripts/*.sh / assets/*.js           Upstream Dream Skin macOS runtime
```

## License and provenance

MIT — see `LICENSE`.

This project is derived from [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin). Additional notices are in `NOTICE.md`.

Private user images and third-party character/person likeness artwork are not covered by the software license and are not included in this repository.
