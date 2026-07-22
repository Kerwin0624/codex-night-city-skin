# Codex Night City Skin

一套给 macOS 官方 Codex Desktop / ChatGPT Desktop 用的非官方赛博朋克皮肤。

这个版本来自我本机调出来的 **Night City / 银翼杀手 2049 氛围灵感**：深色玻璃、霓虹青、玫红 HUD、低亮度任务页、可读性修复、图标对齐修复，以及一套可回滚的一键脚本。

> 非 OpenAI 官方项目。Codex、ChatGPT、Blade Runner 2049 / 银翼杀手 2049 等名称归各自权利方所有；这里仅用于描述视觉灵感与兼容目标。

![Blade Runner 2049 Night City background](assets/backgrounds/blade-runner-2049-still.jpg)

## 效果定位

- 背景气质：Blade Runner 2049 / Night City / cyberpunk noir。
- UI 方向：深色模式优先，半透明磨砂玻璃，不牺牲正文可读性。
- 交互原则：保留 Codex 原生 DOM、侧边栏、输入框、菜单、任务内容和快捷键，不用整张截图盖住界面。
- 安全边界：通过本机 loopback CDP 注入 CSS/JS，不修改官方 `.app`、`app.asar` 或代码签名。

## 内置背景图

仓库已包含一张用户提供的《银翼杀手 2049》剧照背景：

```text
assets/backgrounds/blade-runner-2049-still.jpg
```

注意：这张图不是 MIT 代码授权的一部分，见 `NOTICE.md`。如果你 fork 或商用，请自行确认图片使用权。

## 环境要求

- macOS
- 已安装并至少启动过一次官方 Codex Desktop / ChatGPT Desktop
- 存在 `~/.codex/config.toml`
- 不要求全局安装 Node.js；脚本会校验并使用官方 app 内置签名 Node

## 安装

```bash
git clone https://github.com/Kerwin0624/codex-night-city-skin.git
cd codex-night-city-skin

# 可选：先跑测试
./tests/run-tests.sh

# 安装皮肤引擎，但不自动启动/重启 Codex
./scripts/install-dream-skin-macos.sh --no-launch
```

安装后会生成桌面入口：

- `Codex Dream Skin.command`
- `Codex Dream Skin - Customize.command`
- `Codex Dream Skin - Verify.command`
- `Codex Dream Skin - Restore.command`

## 使用内置背景图

先用 Dream Skin 的换图脚本把仓库内置背景导入主题库：

```bash
~/.codex/codex-dream-skin-studio/scripts/customize-theme-macos.sh \
  --image "$PWD/assets/backgrounds/blade-runner-2049-still.jpg" \
  --name "Blade Runner 2049 Night City" \
  --no-apply
```

然后启动或重新应用 Dream Skin：

```bash
~/Desktop/Codex\ Dream\ Skin.command
```

最后叠加 Night City HUD：

```bash
./scripts/reapply-night-city.sh
```

如果你希望一键脚本校验当前背景没有被换掉，可以显式指定本地图片：

```bash
NIGHT_CITY_BACKGROUND="$PWD/assets/backgrounds/blade-runner-2049-still.jpg" \
  ./scripts/reapply-night-city.sh
```

你也可以替换成自己的图片：

```bash
~/.codex/codex-dream-skin-studio/scripts/customize-theme-macos.sh \
  --image "/path/to/your/background.jpg" \
  --name "My Night City" \
  --no-apply
```

## 后续更新

```bash
cd codex-night-city-skin
git pull --ff-only
./scripts/install-dream-skin-macos.sh --no-launch
./scripts/reapply-night-city.sh
```

## ChatGPT 高频更新下的稳定策略

ChatGPT Desktop 更新后，先判断“运行通道是否兼容”，不要先改 CSS，也不要反复重启：

1. 皮肤引擎、主题和状态必须放在 `ChatGPT.app` 之外的固定用户目录；不要修改 `app.asar`、官方签名或应用包内容。
2. 冷启动只允许一个操作持有启动锁；直接启动官方签名主程序并传入 loopback CDP 参数，普通 `open` 只负责激活已有窗口。watcher 用完全重定向、`nohup`、`disown` 的一次性 detached 进程承载，不提交 `launchctl submit` 任务。
3. 已有 9341 会话时只做热重载；没有经过验证的 CDP 会话时，最多在用户确认后启动一次，失败即停止并保留日志。watcher 可以 detached 运行但只允许一个实例且退出后不自动拉起；禁止 ChatGPT/app 的 detached/babysitter 重启循环。
4. 每次 ChatGPT 更新后依次检查官方签名、App/Node 版本、loopback 端口归属、renderer DOM marker、主题 revision、CSS/Chrome 注入标记，以及 watcher 的 PID/启动时间/Node 路径/注入器路径；全部通过才标记 active。页面一次性显示正常但 watcher 已退出时，必须判为异常。
5. 选择器优先使用稳定语义属性，并保留 selector escaping、Night City、单实例、shell 安全回归测试。DOM marker 不满足时进入安全失败，不盲目重复注入。
6. 只维护一个权威源码仓库和一个活动运行目录。升级采用“测试 → 备份 → 原子替换 → live doctor/verify → 失败回滚”，不要混用旧恢复脚本、隔离目录和多份 engine/state。

本仓库 `0.1.3`（Dream Skin engine `1.2.1`）已把新版启动参数、单实例锁、中文 locale PID 兼容、Bash 中文标点问题，以及“文件和文件夹”混合图标文字菜单行的对齐问题固化为回归测试。当前兼容基线见 [`references/compatibility.md`](references/compatibility.md)。

## 回滚

每次运行 `scripts/reapply-night-city.sh` 都会先写入备份：

```bash
ls -td ~/.codex/recovery/night-city-backups/* | head -1
```

备份里包含操作前的 CSS、主题 JSON 和 `manifest.sha256`。

恢复官方外观：

```bash
~/.codex/codex-dream-skin-studio/scripts/restore-dream-skin-macos.sh --restore-base-theme
```

也可以双击桌面入口：

```text
~/Desktop/Codex Dream Skin - Restore.command
```

注意：上游桌面恢复入口在某些模式下会重启 Codex。如果你想尽量避免重启，优先使用上面的命令行 `--restore-base-theme`。

## 安全模型

这套皮肤通过 Chromium DevTools Protocol 注入到已经运行的 Codex renderer，端口只绑定 `127.0.0.1`。脚本会校验：

1. 官方 app bundle 身份和 Apple Team ID；
2. 官方 app 内置签名 Node runtime；
3. debug port 归属；
4. 目标 renderer 是否为预期的 `app://` 页面；
5. 主题图片的路径、大小和像素限制。

主题运行期间，请不要运行不可信的本机软件去连接该调试端口。

## 项目结构

```text
assets/night-city-override.css       Night City 视觉层与 UI 修复
scripts/apply-night-city.mjs         原子更新 CSS / theme 的工具
scripts/reapply-night-city.sh        备份、应用、热更新、验证一键脚本
tests/night-city-theme.test.mjs      Night City selector / 可读性回归测试
tests/startup-single-instance.test.mjs 新版启动、单实例、locale 回归测试
tests/shell-safety.test.mjs           Bash 中文标点边界回归测试
scripts/*.sh / assets/*.js           上游 Dream Skin macOS 运行时
```

## 授权与来源

代码采用 MIT 协议，见 `LICENSE`。

本项目基于 [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin) 的 macOS 部分改造，附加说明见 `NOTICE.md`。

电影剧照、第三方角色/真人肖像素材不包含在本仓库 MIT 代码授权范围内；本仓库内置背景的额外说明见 `NOTICE.md`。
