# Notices

Codex Night City Skin is an **unofficial** customization project and is **not affiliated with, endorsed by, or sponsored by OpenAI**.

## Upstream

This repository is derived from the MIT-licensed macOS portion of [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin).

## Software license

The MIT License in `LICENSE` applies to the software source code in this repository: scripts, CSS, injectors, tests, and docs that describe the software.

It does **not** grant rights to:

- OpenAI or Codex trademarks, product names, logos, or trade dress;
- official Codex / ChatGPT application binaries, `.app` bundles, or `app.asar`;
- user-supplied wallpapers;
- third-party artwork, character likenesses, celebrity likenesses, franchise art, or other copyrighted imagery.

## Included background artwork

`assets/backgrounds/blade-runner-2049-still.jpg` is a user-provided Blade Runner 2049 / 银翼杀手 2049 still used as the Night City visual reference and default example background.

This image is **not** covered by the MIT software license. Downstream redistribution, forking, public display, or commercial use may require separate rights clearance from the relevant rights holders.

`assets/portal-hero.png` and `presets/preset-gothic-void-crusade/background.jpg` are bundled demonstration backgrounds from the upstream Dream Skin project. Replace them with your own authorized image before shipping a branded theme.

## Runtime

This project does not redistribute Node.js. At runtime it validates and uses the Node.js executable already signed and bundled inside the user's official Codex / ChatGPT desktop application.

## Security model

Themes are applied through Chromium DevTools Protocol on loopback only. While a themed session is running, treat the local debugging port as sensitive: do not run untrusted local software that could attach to it. Use Restore when you are done theming.
