#!/bin/bash

set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
SOURCE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd -P)"
ENGINE_ROOT="$HOME/.codex/codex-dream-skin-studio"
STATE_ROOT="$HOME/Library/Application Support/CodexDreamSkinStudio"
RECOVERY_ROOT="$HOME/.codex/recovery"
OVERRIDE="$SOURCE_ROOT/assets/night-city-override.css"
APPLY="$SOURCE_ROOT/scripts/apply-night-city.mjs"
SOURCE_CSS="$SOURCE_ROOT/assets/dream-skin.css"
INSTALLED_CSS="$ENGINE_ROOT/assets/dream-skin.css"
ACTIVE_THEME="$STATE_ROOT/theme/theme.json"
BACKUP_ROOT="$RECOVERY_ROOT/night-city-backups"
PORT="9341"
BACKUP=""
BACKUP_READY="false"

log() { printf '[night-city] %s\n' "$*"; }
abort() { log "失败：$*" >&2; return 1; }

. "$ENGINE_ROOT/scripts/common-macos.sh"

restore_backup() {
  [ "$BACKUP_READY" = "true" ] || return 0
  log "检测到失败，恢复本次操作前的 CSS 与主题元数据。"
  /bin/cp -p "$BACKUP/source-dream-skin.css" "$SOURCE_CSS"
  /bin/cp -p "$BACKUP/installed-dream-skin.css" "$INSTALLED_CSS"
  /bin/cp -p "$BACKUP/active-theme.json" "$ACTIVE_THEME"
  /bin/cp -p "$BACKUP/library-theme.json" "$LIBRARY_THEME"
  if hot_reapply_theme "$PORT" 8000 >/dev/null 2>&1; then
    log "已热恢复到操作前的皮肤。"
  else
    log "CDP 当前不可用；文件已恢复，保留桌面原版恢复入口。"
  fi
}

on_error() {
  local code="$1"
  local line="$2"
  trap - ERR
  restore_backup || true
  log "操作在第 ${line} 行停止（退出码 ${code}）。"
  exit "$code"
}
trap 'on_error "$?" "$LINENO"' ERR

[ -x "$ENGINE_ROOT/scripts/common-macos.sh" ] || abort "Dream Skin 引擎缺少安全运行时脚本。"
[ -f "$OVERRIDE" ] || abort "Night City 覆盖层不存在。"
[ -f "$APPLY" ] || abort "Night City 原子应用工具不存在。"
[ -f "$SOURCE_CSS" ] || abort "维护源码 CSS 不存在。"
[ -f "$INSTALLED_CSS" ] || abort "已安装引擎 CSS 不存在。"
[ -f "$ACTIVE_THEME" ] || abort "活动主题元数据不存在。"

discover_codex_app
require_macos_runtime
PORT="$(state_field port 2>/dev/null || true)"
[ -n "$PORT" ] || PORT="9341"
case "$PORT" in *[!0-9]*|'') abort "活动 CDP 端口无效。" ;; esac

LIBRARY_THEME="$($NODE -e '
  const fs = require("node:fs");
  const path = require("node:path");
  const active = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  const root = process.argv[2];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(root, entry.name, "theme.json");
    try {
      const theme = JSON.parse(fs.readFileSync(candidate, "utf8"));
      if (theme.id === active.id) { process.stdout.write(candidate); break; }
    } catch {}
  }
' "$ACTIVE_THEME" "$STATE_ROOT/themes")"
[ -n "$LIBRARY_THEME" ] || abort "未找到与活动主题匹配的库主题副本。"

STAMP="$(/bin/date '+%Y%m%d-%H%M%S')"
BACKUP="$BACKUP_ROOT/$STAMP"
/bin/mkdir -p "$BACKUP"
/bin/chmod 700 "$BACKUP_ROOT" "$BACKUP"
/bin/cp -p "$SOURCE_CSS" "$BACKUP/source-dream-skin.css"
/bin/cp -p "$INSTALLED_CSS" "$BACKUP/installed-dream-skin.css"
/bin/cp -p "$ACTIVE_THEME" "$BACKUP/active-theme.json"
/bin/cp -p "$LIBRARY_THEME" "$BACKUP/library-theme.json"
/bin/chmod 600 "$BACKUP"/*
/usr/bin/shasum -a 256 "$BACKUP"/* > "$BACKUP/manifest.sha256"
/bin/chmod 600 "$BACKUP/manifest.sha256"
BACKUP_READY="true"
log "已备份：$BACKUP"

"$NODE" "$APPLY" \
  --override "$OVERRIDE" \
  --css "$SOURCE_CSS" \
  --css "$INSTALLED_CSS" \
  --theme "$ACTIVE_THEME" \
  --theme "$LIBRARY_THEME"

/usr/bin/cmp -s "$SOURCE_CSS" "$INSTALLED_CSS" || abort "源码 CSS 与已安装 CSS 不一致。"
if [ -n "${NIGHT_CITY_BACKGROUND:-}" ]; then
  [ -f "$NIGHT_CITY_BACKGROUND" ] || abort "NIGHT_CITY_BACKGROUND 指向的背景图不存在。"
  /usr/bin/cmp -s "$NIGHT_CITY_BACKGROUND" "$STATE_ROOT/theme/background.jpg" \
    || abort "活动背景已偏离 NIGHT_CITY_BACKGROUND 指定文件，停止热更新。"
fi

hot_reapply_theme "$PORT" 8000 || abort "已核验的 loopback CDP 热更新失败。"
"$ENGINE_ROOT/scripts/doctor-macos.sh" --require-live >/dev/null
"$ENGINE_ROOT/scripts/verify-dream-skin-macos.sh" --port "$PORT" \
  --screenshot "$RECOVERY_ROOT/Codex Night City Verification.png" >/dev/null
/usr/bin/codesign --verify --deep --strict "$CODEX_BUNDLE" >/dev/null 2>&1 \
  || abort "官方应用签名校验失败。"
[ -z "$(/usr/bin/find "$HOME/Library/LaunchAgents" -maxdepth 1 -type f -name '*dream-skin*' -print -quit 2>/dev/null)" ] \
  || abort "发现 Dream Skin LaunchAgent，停止交付。"

trap - ERR
log "Night City 已热更新；未重启 Codex，回滚备份：$BACKUP"
