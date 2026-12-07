# liuyao-douyin-video

新中式六爻实证复盘 · 抖音 9:16 竖屏解说视频自动化制作 **Agent Skill**（基于 **Remotion + Edge TTS + FFmpeg**）。

输入一组六爻排盘数据与现实外应事件，即可按“一镜到底”单镜头运镜、老师讲课式节奏与去机械化新中式声效，生成可直接发布抖音的 `1080×1920` 30fps 成片。

---

## 核心特性

1. **一镜到底全局舞台（Single-Take `MasterStage`）**
   - 摒弃分幕 `<Sequence>` 导致背景罗盘回跳 0°、镜头缩放硬切回 `1.0` 的割裂感；
   - 全片共用一条连续的 `GLOBAL_CAMERA_KEYFRAMES` 相机轨，实现“讲到哪放大哪、逻辑从 A 推到 B 镜头就从 A 平滑移到 B”。
2. **老师讲课式文案与节奏**
   - `zh-CN-YunjianNeural`（`+4%` 语速）自然从容不赶拍；
   - 自动在术语首次出现时补上一句白话因果解释（如“金去生水消耗元气”“同气相助”“伏神暗线”“驿马逢冲”“出空填实”），并用设问引导观众思路。
3. **去机械化新中式声效**
   - 缓呼吸古琴底噪 + 自由节奏（rubato）五声音阶乐句；
   - 檀木落子声（3 种音高）、低频空气滑镜、干墨刷圈、丝弦滑音、太鼓重击与高潮单次青铜钵音。
4. **抖音安全区 & 零挡视野排版**
   - 右侧与底部避开抖音 UI；放大局部时标注避开本行干支；双行均衡高亮字幕不拆 `——`、不留孤立单字；
   - 输出前自动做 FFmpeg `-15 LUFS / 48kHz / faststart` 抖音响度标准化。

---

## 目录结构

```text
liuyao-douyin-video/
├── SKILL.md                          # Agent Skill 主指令与 5 步标准作业流程
├── references/
│   └── script_and_camera_blueprint.md # 8 幕讲课节奏与白话术语词库
├── scripts/
│   ├── generate_tts.py               # Edge TTS 配音 + 双行字幕时间轴生成
│   ├── generate_audio_fx.py          # 新中式 BGM 与 10 种有机音效合成
│   ├── render_previews.mjs           # 关键帧/跨幕转场帧抽帧自检
│   └── sync_github.ps1               # 一键提交并同步推送到 GitHub
└── templates/                        # 可直接复用的 Remotion 项目源码模板
    ├── remotion.config.ts
    ├── tsconfig.json
    └── src/
        ├── camera.ts                 # 平滑三次缓动 2D 虚拟相机轨
        ├── hexagramData.ts           # 排盘数据结构与新中式配色
        ├── layout.ts                 # 排盘坐标与 SVG 连线锚点
        ├── Composition.tsx           # 音频总轨与声效调度
        └── components/
            ├── MasterStage.tsx       # 一镜到底全局舞台与分镜编排
            ├── HexagramBoard.tsx     # 六爻矢量排盘（含能量条/日破印章/渐变聚光灯）
            ├── TopMetaBar.tsx        # 干支/旬空/神煞栏 + 全局进度细线
            ├── RealityCardSlot.tsx   # 现实外应卡片槽
            ├── SubtitleBar.tsx       # 关键词高亮 + 对称双行断句字幕
            ├── SvgEffects.tsx        # 手绘红圈/闪电/弧线箭头/手表/复古时钟
            └── BackgroundLayer.tsx   # 深玄墨底纹 + 连续旋转罗盘与光粒
```

---

## 快速安装为 Antigravity 全局 Skill

将本仓库克隆到 Antigravity 全局 Skills 目录即可自动被发现：

```powershell
git clone https://github.com/Foreverwonder/liuyao-douyin-video.git "$HOME\.gemini\config\skills\liuyao-douyin-video"
```

之后在任意对话中把新的六爻排盘数据与现实事件发给 Agent，并说：**“用 `liuyao-douyin-video` 这个 skill 帮我制作抖音解说视频”** 即可。

---

## 如何同步更新本 Skill 到 GitHub

- 方式一（在对话里直接说）：改完 Skill 后，对 Agent 说 **“把这次对 `liuyao-douyin-video` 的修改同步到 GitHub”** 即可。
- 方式二（本地一键脚本）：
  ```powershell
  .\scripts\sync_github.ps1 "描述本次更新内容"
  ```
