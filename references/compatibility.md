# Compatibility baseline

This file records verified baselines; it is not a hard-coded allowlist. A future version may still work when the runtime probes pass.

| Date | ChatGPT/Codex Desktop | Build | Bundled Node | Result |
| --- | --- | --- | --- | --- |
| 2026-07-22 | 26.715.71837 | 5702 | v24.14.0 arm64 | watcher-aware live Doctor and renderer verify passed after the wrapper/fallback reapply |
| 2026-07-21 | 26.715.61943 | previous baseline | signed bundled Node | Night City live verification passed before the app update |

The compatibility gate is capability-based:

- bundle id `com.openai.codex` and OpenAI Team ID validation;
- signed bundled Node runtime (major version 20 or newer);
- loopback CDP endpoint owned by the verified ChatGPT process;
- expected `app://` renderer and shell/sidebar/composer markers;
- matching theme id, payload revision, injected style, and non-interactive chrome;
- one ChatGPT main process, one detached watcher, and no app or watcher babysitter/restart loop.

An unknown app version is not automatically accepted or rejected by its number alone. It must pass the same probes. If it does not, the launcher stops after one attempt and preserves diagnostics instead of restarting repeatedly.

The 2026-07-22 baseline was observed for 30 seconds with one ChatGPT main process, a matching watcher identity, loopback CDP on 9341, `watcherAlive=true`, and renderer revision `44bec27fe21fe0052573`.
