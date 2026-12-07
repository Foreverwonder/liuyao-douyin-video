---
name: liuyao-douyin-video
description: >-
  End-to-end production runbook and reusable Remotion template for creating vertical
  9:16 (1080x1920) Neo-Chinese LiuYao (六爻) hexagram analysis explainer videos ready
  for Douyin/WeChat Channels/Bilibili. Use this skill whenever the user provides a
  hexagram reading, divination case, or real-life event correspondence and asks to
  turn it into a vertical narrated motion-graphics video.
---

# 六爻实证复盘 · 抖音竖屏动画视频制作 Skill

本 Skill 沉淀了从零制作高水准抖音竖屏六爻复盘视频的完整工程链路、电影级单镜头运镜架构、讲课式文案法则、去机械化音频配方以及避坑校验清单。

## 适用场景
当用户提供一组**六爻排盘数据**（起卦时间、四柱干支、旬空、神煞、本卦/变卦、六爻世应/伏神/动变）以及对应的**现实外应事件**，要求制作可直接发布抖音（9:16 竖屏、含配音/音效/字幕/运镜动画）的解说视频时启用本 Skill。

---

## 核心制作铁律（必读，避免反复返工）

1. **一镜到底单舞台原则（绝不让观众误以为“视频重播了”）**
   - 严禁把每幕写进各自独立的 `<Sequence>` 组件去渲染画面！在 Remotion 中，独立 `<Sequence>` 会导致 `useCurrentFrame()` 每幕归零（背景罗盘与光粒角度跳回 0°）、镜头缩放硬切回 `1.0`、以及幕间出现长静音断层。
   - **正确做法**：所有视觉层（[BackgroundLayer.tsx](./templates/src/components/BackgroundLayer.tsx)、`TopMetaBar`、`HexagramBoard`、`WorldSvg/Html`）必须放在同一个全局 `MasterStage` 中按全局时间 `gT` 连续渲染：
     - 使用单条连续的 `GLOBAL_CAMERA_KEYFRAMES`（经由 [camera.ts](./templates/src/camera.ts) 的 `Easing.inOut(Easing.cubic)` 平滑推拉摇移），跨幕时镜头从上一幕焦点直接平滑滑向下一幕，不回跳。
     - `HexagramBoard` 的聚光灯压暗使用连续浮点 `dimAmount`（0.55 秒渐变），不使用布尔跳变。
     - 底部卡片 `RealityCardSlot` 使用 `0.28s` 边界交叉淡入淡出，且**禁止提前剧透**（必须在口播讲到反转/结论时才切换文案）。
     - 幕间留白收紧为自然换气（`pad_before = 0.15s`，`pad_after = 0.25s`，仅第 8 幕结尾 `pad_after = 1.20s`）。

2. **老师讲课式文案与节奏（让零基础小白完全看懂）**
   - 语速控制：`edge-tts` 使用 `zh-CN-YunjianNeural`，`RATE = "+4%"`、`PITCH = "-2Hz"`（约 245 字/分钟，沉稳有悬念感、不赶拍）。
   - 遇到任何六爻/五行术语，必须在第一次出现时**用一句白话点透“为什么”**：
     - 强弱因果（例：*“为什么酉金偏弱？因为金去生水会消耗自身元气，眼下亥月水旺泄金……”*）
     - 月令帮扶（例：*“赶上亥月主场，同气相助，旺到极点”*）
     - 伏神（*“藏在后台的暗线”*）、驿马（*“代表奔跑与速度”*）、日破/六冲（*“能量正面撞散”*）、父母爻（*“代表文书、照片与图像”*）
   - 每幕之间穿插**设问引导**（*“那谁能救偏弱的酉金呢？”*、*“悬在半空的保底分到底有没有捞回来？”*、结尾留评论区互动问题），像老师带着学生思路一步步推演。

3. **抖音安全区与“零挡视野”布局**
   - 画幅 `1080×1920`，`30 fps`。
   - **避开抖音 UI**：主排盘与浮标约束在 `x: 52..972`（避开右侧点赞/评论/收藏栏），双行高亮字幕固定在 `y: 1546..1696`（避开底部标题与导航栏）。
   - **镜头放大时不挡文字**：
     - 放大局部（`1.32x–1.46x`）讲解某爻时，解释标签 `CalloutTag` 必须放在**该高亮爻上方或下方已被压暗的邻行空位**，绝对不要盖在本行干支或变爻上面。
     - 开场多张悬念卡同时展示时，先将排盘相机整体左移缩小（`focusX=745, zoom=0.72`），把右侧留空给卡片叠放，再平滑拉回居中。
     - 浮层卡片/总结卡必须使用实底深墨色（`#15171F` / `#161820`）+ 遮罩背板，避免底层文字透影造成重影。

4. **去机械化、灵动的新中式音频设计**
   - 严禁固定节拍器脉冲和反复高频金属“叮叮声”！
   - 使用 [generate_audio_fx.py](./scripts/generate_audio_fx.py)：
     - **BGM**：缓呼吸低频古琴底噪 + 带停顿和强弱起伏的自由节奏（rubato）五声音阶乐句，在悬念幕收紧、高潮幕自然推高。
     - **SFX**：用三种音高的温润檀木/围棋落子声（`wood1`–`wood3`）做引导，搭配低频空气滑动声（`whoosh`）跟拍运镜、干墨划纸声（`brush`）、重击（`impact`）、断裂（`snap`）、丝弦滑音琶音（`flow`）及机械钟表滴答（`tick`）；**圆润青铜钵音（`bowl`）全片仅在高潮点使用一次**。

5. **字幕断句规范**
   - 切分字幕块时使用 `re.split(r"(?<=[，。！？；：])|(?<=——)", text)`，防止将 `——` 拆散跨块。
   - [SubtitleBar.tsx](./templates/src/components/SubtitleBar.tsx) 内置对称双行断句与 `——` 保护，杜绝第二行出现 1～3 个孤立单字。

---

## 标准执行步骤

### 第 1 步：初始化工程与复制可复用模板
1. 在目标目录（如 `C:\Users\<USER>\.gemini\antigravity\scratch\<project-name>`）初始化 Remotion 项目：
   - Windows PowerShell 5.1 编码头：`$OutputEncoding = [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); chcp 65001 > $null`
   - 安装依赖：`npm init -y; npm install remotion @remotion/cli react react-dom typescript @types/react @types/react-dom`
2. 将本 Skill 下的模板文件复制到新项目对应目录：
   - `templates/tsconfig.json`、`templates/remotion.config.ts`
   - `templates/src/*`（`index.ts`、`Root.tsx`、`timeline.ts`、`camera.ts`、`layout.ts`、`components/*`）
   - `scripts/generate_audio_fx.py`、`scripts/render_previews.mjs`
3. 确认 Python 环境已安装最新版 `edge-tts`（`>= 7.4.2`，避免旧版 WebSocket 403 报错）与 `pydub`，且系统已安装 `ffmpeg`。

### 第 2 步：填入新卦排盘数据与编写讲课脚本
1. 编辑 `src/hexagramData.ts`：严格按用户提供的排盘数据填写 `HEXAGRAM_META` 与 `YAO_ROWS`（六爻至初爻从上往下排列，严禁篡改干支、六亲、伏神、世应、动变）。
2. 参考 [script_and_camera_blueprint.md](./references/script_and_camera_blueprint.md) 编写 `scripts/generate_tts.py` 中的 `SCENES`（口播纯文本，不含特殊读音符号）与 `DISPLAY_TEXTS`（带 `「」` 高亮引号的字幕文本）。
3. 运行生成配音、字幕时间轴与有机音频：
   ```powershell
   $env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
   python scripts/generate_tts.py
   if ($?) { python scripts/generate_audio_fx.py }
   ```
   检查输出的 `src/generated_timeline.json` 中各幕 `startSec`、`durationSec` 与分句时间戳。

### 第 3 步：编排单镜头运镜与分镜动效
1. 根据 `generated_timeline.json` 的真实时间戳，更新 `src/components/MasterStage.tsx` 中的 `GLOBAL_CAMERA_KEYFRAMES`、各幕高亮/Svg连线/Callout 动画与 `src/Composition.tsx` 中的 `SFX_EVENTS`（注意 `pad_before=0.15s` 对齐口播实词）。
2. 在 `src/components/SubtitleBar.tsx` 的 `KEYWORDS` 数组中补充本卦核心干支与术语高亮词（鎏金 `#D4AF37` / 朱砂红 `#D94436` / 玉青蓝 `#4A9FD8`）。

### 第 4 步：类型检查与抽帧视觉自检（关键防返工）
1. 运行 `npx tsc --noEmit` 确保零类型错误。
2. 更新 `scripts/render_previews.mjs` 的抽帧列表，覆盖每幕关键特写、文字标注、**幕间跨场转场帧**与总结卡，运行渲染并使用 `read_file` 逐张查看图片：
   - 检查文字有无与箭头/印章/行内干支重叠；
   - 检查手绘红圈与跨区连线起点终点是否对准；
   - 检查字幕是否有孤立单字换行或 `——` 被拆分；
   - 检查幕间转场是否平滑连贯无跳回。

### 第 5 步：全片渲染与抖音响度标准化
1. 渲染 1080×1920 30fps MP4：
   ```powershell
   npx remotion render src/index.ts LiuyaoReview out/raw-render.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=192k
   ```
2. 使用 FFmpeg 无损拷贝视频流并对音频做抖音平台标准响度标准化（`-15 LUFS`, `48kHz`, `moov` 前置秒开）：
   ```powershell
   ffmpeg -y -i out/raw-render.mp4 -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -movflags +faststart out/douyin-final.mp4
   ```
3. 终检：用 `ffprobe` 校验分辨率/帧率/编码/采样率，用 `ffmpeg -af volumedetect` 确认 `mean_volume` 在 `-18 dB` 左右且 `max_volume < -1.0 dB` 不削波，并从 `out/douyin-final.mp4` 再抽 3～5 帧实图查看确认无误后交付用户。

### 第 6 步：沉淀经验并同步到 GitHub
若本次制作过程中改进了本 Skill 的提示词、模板组件或脚本，完成后在本 Skill 目录执行 [sync_github.ps1](./scripts/sync_github.ps1)（或 `git add -A; git commit -m "..."; git push origin main`）将最新沉淀同步至 GitHub 仓库 `Foreverwonder/liuyao-douyin-video`。

