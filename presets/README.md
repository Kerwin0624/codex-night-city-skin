# Preset packs

This directory holds bundled preset themes. Install seeds each `preset-*/` into the user theme library at:

```text
~/Library/Application Support/CodexDreamSkinStudio/themes/
```

This public Night City release keeps only the abstract / non-likeness demo preset:

- `preset-gothic-void-crusade/`

User-made `custom-*` themes are never touched by preset seeding.

## Preset structure

```text
preset-<slug>/
├── theme.json
└── background.jpg
```

Rules:

- directory name and `theme.json.id` must both be `preset-<slug>`;
- `image` must be a file in the same preset directory;
- use only original, authorized, CC0, public-domain, or clearly redistributable assets;
- do not bundle celebrity likenesses, copyrighted characters, screenshots, watermarks, or UI mockups.

Check a preset:

```bash
/Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node \
  scripts/injector.mjs --check-payload --theme-dir presets/preset-<slug>/
```
