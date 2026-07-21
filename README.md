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
scripts/*.sh / assets/*.js           上游 Dream Skin macOS 运行时
```

## 授权与来源

代码采用 MIT 协议，见 `LICENSE`。

本项目基于 [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin) 的 macOS 部分改造，附加说明见 `NOTICE.md`。

电影剧照、第三方角色/真人肖像素材不包含在本仓库 MIT 代码授权范围内；本仓库内置背景的额外说明见 `NOTICE.md`。
