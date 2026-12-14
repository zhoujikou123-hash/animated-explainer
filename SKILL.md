---
name: animated-explainer
description: 做一部完全由代码绘制和播放的动画讲解片（不用图像生成器、不用素材库）：吉祥物带剧情、合成配乐和音效、短字幕，输出可交互网页和 MP4。两个入口：从一个话题或 GitHub 项目出发（先研究再写分镜），或从一篇已核验的口播逐字稿出发（脚本自动切章、算时长、生成字幕）。自带纸片拼贴风格的绘图工具包、播放器、联系表截图和逐帧录制工具。流程：分镜给用户确认 → 风格指南 → 子代理并行做章节并自查截图 → 联系表审片 → 手机宽度测试 → 可选配音（edge-tts，或用户本人声音克隆 F5-TTS，本机生成，按配音重排字幕）→ 发布 Artifact + MP4。2026-12-14 起独立发布的片子默认走 v4 工作流（references/workflow-v4.md）：真实截图混插画、本人声音逐句克隆、120 BPM 节奏配乐、整片设计交给 Codex；课程片用 course-animator 子代理按课出教案和成片。用户说「做个动画讲解」「把这个项目/这篇逐字稿做成视频」「脚本视频」「用代码做个讲解动画」「给动画配音」「用我的声音配音」「做课程动画」「课程动漫教学」「animated explainer」「/animated-explainer」时使用。
argument-hint: "<话题 | GitHub 链接 | 逐字稿.md> [受众] [横屏|竖屏] [网页|视频|两者]"
---

# 代码动画讲解片（Animated Explainer）

一部全部由代码画出、由代码播放的动画讲解片。不用图像生成器、图库、素材视频或现成音频（用户指定的音轨和第 4 节的配音除外）。

本 skill 自带可直接复用的引擎（`engine/`）和脚本（`scripts/`），不要从零重写。样例成片：`examples/marketingskills/`（9 章，2 分钟，纸片拼贴风格）。

## 先选工作流

| 情况 | 走哪条 |
|---|---|
| 片子要**独立发布**（有配音、双语字幕），或讲一个产品、一门课 | **v4（推荐）**：读 `references/workflow-v4.md`。`new-project.mjs --v4` 用 `engine-v4/`；真实截图（`tools/capture-docs.mjs`、`kit.shot()`）；配音用 `scripts/voice/clone_each.py → asr_each.py → fit_each.py`；画面全部交给 Codex（任务单模板在 `references/codex-briefs/`）；`tools/freeze.mjs` 锁时间轴；`tools/mix.mjs` 查混音、只换音轨。样板：`examples/artifacts-v4/`。 |
| 课程：一门课拆成几节，每节一部片 | v4 + 子代理 `course-animator`（课程动漫教学）：每节先出教案和讲课稿（停下核验、确认），再按 v4 出片。主会话负责核验、用户确认点、发布。见下面「1C」。 |
| 给本人口播当演示画面（无配音）、快速出一版 | 下面第 0–5 节的原流程（`engine/`，纸片拼贴，Claude 子代理画章节）。 |

## 1C. 课程模式（course-animator）

1. 收集：课程名、学员是谁（已经会什么、卡在哪）、素材（文档链接、笔记、已有讲稿）、节数、每节时长（默认 3–5 分钟）、画幅。缺的用一条 AskUserQuestion 问完。
2. 派 `course-animator`，模式「教案」：出 `课程大纲.md` 和每节 `第N节_讲课稿.md`（学习目标、先猜、主线、例子、常见误解、小测、讲课逐字稿 + 来源链接）。几节可以并行派几个。
3. 主会话：每节讲课稿交独立的事实核验子代理逐条打开原文核对（子代理不能再派子代理；没有核验子代理就主会话自己核），改到通过；把大纲和第 1 节稿给用户确认。
4. 派 `course-animator`，模式「出片」，一节一个：按 `references/workflow-v4.md` 做到联系表和 MP4。分镜确认点：它在 Codex 写完 STORYBOARD 后停下回报，主会话给用户看，确认后再派「出片」续做。
5. 主会话发布网页（Artifact 或任意静态托管）、交付 MP4。

```mermaid
flowchart LR
  A1[话题 / GitHub 项目] --> R[研究 + 核对事实]
  A2[逐字稿.md<br>已核验事实] --> S2S[script2storyboard<br>切章·算时长·字幕]
  R --> SB[STORYBOARD.md]
  S2S --> SB
  SB --> U{用户确认}
  U --> NP[new-project<br>复制引擎·章节占位]
  NP --> P[子代理并行做章节<br>每个自查截图]
  P --> CS[联系表审片 + 修弱镜头]
  CS --> M[手机宽度测试]
  M --> V{配音?}
  V -- 无：给本人口播当画面 --> OUT
  V -- edge-tts / 本人声音克隆 --> VO[配音 + 对齐<br>按配音重排字幕·重拍联系表]
  VO --> OUT[发布 Artifact + 录 MP4<br>发联系表]
```

## 路径约定

- `SKILL=<本仓库所在目录>`（装成 Claude Code skill 时一般是 `~/.claude/skills/animated-explainer`）
- 项目目录：用户指定的位置；没指定时放在当前工作目录下的 `<slug>-video/`。
- 运行时（playwright 等）装在 `~/.cache/animated-explainer`，不进 skill 目录。第一次使用先跑 `bash $SKILL/scripts/setup.sh`。
- 配音的 Python 环境也在 `~/.cache/animated-explainer/` 下（`voiceclone/`、`asr/`），见第 4 节。

## 0. 收集参数

从参数和对话里取下面的项。缺的用默认值；输入（话题 / 链接 / 逐字稿）缺失时必须先问。会改变结果的项（受众、画幅、输出）不全时，用一条 AskUserQuestion 一次问完。

| 参数 | 默认值 | 说明 |
|---|---|---|
| 输入 | 必填 | 话题、GitHub 链接或逐字稿路径 |
| 受众 | 话题模式：4–12 岁儿童；逐字稿模式：讲述人的观众（按稿子定） | 一个场景只讲一个意思，用大白话 |
| 画幅 | 16:9 | 竖屏 9:16 用 `--portrait`。给口播当演示画面用 16:9；独立发小红书或抖音用 9:16 |
| 时长 | 话题模式约 2 分钟，6–9 章；逐字稿模式按字数算 | |
| 风格 | 纸片拼贴（引擎自带） | 换别的风格要重写 `src/kit.js` 的原语和 `STYLE.md` |
| 吉祥物 | 按话题起一个 | 形状简单、脸大、表情清楚，贯穿全片 |
| 输出 | 网页 + MP4 | |
| 声音 | 合成配乐 + 音效，卡节拍（120 BPM） | 配口播用时，在 `project.json` 里把 `music` 设为 false，或把 `musicVolume` 调到 0.3 左右 |
| 配音 | 无（给本人口播当画面） | 另两种：edge-tts、用户本人声音克隆。见第 4 节 |
| 语言 | 中文 | |

## 1A. 话题模式：研究 + 分镜

1. 研究。GitHub 项目要 clone 到 scratchpad 逐个文件核对（数量要自己数，例如 `ls skills | wc -l`），不要信网页摘要。其他话题查一手来源，记下链接。
2. 写 `<项目目录>/STORYBOARD.md`，结构照 `examples/marketingskills/STORYBOARD.md`：
   - 第 0 节：基本设定表。替用户做的假设标 ★。
   - 第 1 节：节拍网格（120 BPM，1 拍 = 0.5 秒），每章的起止时间和拍号。
   - 第 2 节：每章一张表，列出「拍 | 画面 | 字幕 | 声音」。每章开头写「一个意思」。字幕每条不超过 18 个字。
   - 第 3 节：事实核对表，每条都有来源。
   - 第 4 节：为了好懂做的简化。
   - 第 5 节：需要用户拍板的点。
3. **停下。** 把分镜摘要和文件路径给用户，等用户确认后再往下做。

## 1B. 逐字稿模式：从口播稿生成分镜

前提：逐字稿已经核验过事实（每条说法都有原文链接，最好由独立的核验子代理逐条打开原文核对）。稿件不能有「⚠️ 未通过核验」的标题。

1. 运行：
   ```bash
   node $SKILL/scripts/script2storyboard.mjs <逐字稿.md> <项目目录> --cps 4.5
   ```
   脚本按【…】分章，按每秒 4.5 字估算时长并取整到拍，再把每句切成不超过 18 字的字幕，按字数分配时间。输出 `storyboard.json` 和 `STORYBOARD.md` 骨架。
2. 填写骨架里的「画面」「声音」两列，以及「一个意思」「基本设定」「简化」三处。画面里出现的数字、名字、引语，只能用逐字稿里核验过的内容。
3. 时长和字幕以逐字稿为准。要改字幕，先改逐字稿，再重新生成骨架。
4. 告诉用户脚本算出的总时长。逐字稿上标的「预计时长」常常偏短。
5. **停下**，等用户确认。

## 2. 建项目 + 风格 + 并行做章节

1. 建项目（复制引擎，按 storyboard.json 或章节数建占位）：
   ```bash
   node $SKILL/scripts/new-project.mjs <项目目录> --title "<片名>" [--chapters 9] [--portrait]
   ```
   生成的东西：`src/`（kit、audio、player、shell）、`tools/`（build、shoot、record）、`chapters/chN.js` 占位、`project.json`、`notes.html`、`STYLE.md`。
2. 改 `project.json` 里的 title、eyebrow、lede、posterT，再改 `notes.html`（视频里的事实 + 简化说明）。需要新角色或新道具时，加进 `src/kit.js`，并同步改 `STYLE.md`。改完先画一张角色测试图，自己看一眼。
3. 做章节，两种方式选一种：
   - **并行（推荐）**：用 Agent 工具一条消息派多个子代理，每个负责 1–2 章。prompt 按 `references/chapter-agent-prompt.md` 填写，也可以直接派 `script-video` agent，在 prompt 里注明章节范围。
   - **单个 agent**：派 `script-video` agent，进入「制作」模式，按顺序做完全部章节。
   - 没有 Agent 工具的环境（例如 Codex）：自己按章节逐个做，每章都跑一遍下面第 3 节的自查。
4. 子代理改了 kit 的坑，或者报告 kit 缺功能的，由主会话统一改 `src/kit.js`。子代理不改共享文件。

## 3. 联系表审片 + 修正 + 手机测试

在项目目录里运行：
```bash
node tools/build.mjs && node tools/shoot.mjs "sheet=all" shots/contact-all.png
```
其他用法：`"sheet=3&n=16"` 拍单章 16 帧；`"ch=3&t=9"` 拍单帧；`"" shots/phone.png 390` 拍手机宽度的整页。

审联系表时检查：
- 一个画面是否只讲一个意思，文字是否不超过 3 处。
- 吉祥物是否每章都出现，表情能否看清。
- 风格是否统一。
- 字幕和画面是否对得上。
- 画面里的事实是否与分镜一致。
- 是否有空镜，第一帧和封面帧（`posterT`）是否好看。

修掉弱镜头后重拍联系表。手机宽度（390px）要满足：没有横向滚动，字幕看得清，控件能点。

## 4. 配音（可选）

画面和字幕定稿后再配音。配音对齐会按配音的实际长度改写每章字幕的时间，所以配完要重新 build、重拍联系表。

### 4.1 三种选择

| 选择 | 用在哪 | 怎么做 |
|---|---|---|
| 无配音（默认） | 片子给本人口播当画面 | 跳过本节。引擎没有 `voice/narration.js` 时和以前完全一样 |
| edge-tts | 要很快出一版，不在意声音 | 微软在线语音，默认「晓晓」。要联网。用户评价过「AI 味太浓」，不要默认推荐 |
| 本人声音克隆 | 片子要独立发布，用用户本人的声音 | F5-TTS 在本机生成，要用户本人的一段录音。用户采用过这种 |

用户要配音但没说哪种：用 AskUserQuestion 问，「本人声音克隆」放第一个。

**克隆前必须确认参考音是用户本人。** 用 AskUserQuestion 问：「这段录音是你本人的声音吗？」用户确认后，把谁、哪天确认写进 `voice/voice.json` 的 `ref_confirmed`（一句字符串，例 `"用户本人，2026-12-10 确认"`）。录音不是用户本人，或用户说不清：不克隆，改用 edge-tts 或无配音。`clone.py` 在 `ref_confirmed` 为空时会打印警告。

### 4.2 装环境（只装一次）

**下载前先告诉用户来源和大小，用户同意后再装。** 先查本机是否已有：
```bash
ls ~/.cache/animated-explainer/ ; ls ~/.cache/huggingface/hub | grep -E "F5-TTS|vocos|faster-whisper-small"
```

| 用途 | 来源 | 大小（约） |
|---|---|---|
| 克隆环境：`f5-tts==1.2.0`（带 torch） | PyPI | 装好 1.5 GB |
| F5-TTS 模型 `F5TTS_v1_Base`，第一次克隆时自动下载 | Hugging Face `SWivid/F5-TTS` | 1.3 GB |
| 声码器 vocos，同上自动下载 | Hugging Face `charactr/vocos-mel-24khz` | 52 MB |
| 语音识别环境：`faster-whisper` | PyPI | 装好 180 MB |
| 语音识别模型 small（`check_asr.py`、`ref.py --download` 时下载） | Hugging Face `Systran/faster-whisper-small` | 460 MB |
| edge-tts ≥ 7.4.2（`gen.py` 用 uvx 自动取） | PyPI | 几 MB |

```bash
VCD=~/.cache/animated-explainer/voiceclone
uv venv $VCD -p 3.11 && uv pip install --python $VCD/bin/python f5-tts==1.2.0
ASD=~/.cache/animated-explainer/asr
uv venv $ASD -p 3.11 && uv pip install --python $ASD/bin/python faster-whisper
```
包已在 uv 缓存里时，可以加 `--offline` 离线装。脚本还要 ffmpeg：`scripts/setup.sh` 装过就有。

### 4.3 步骤

所有脚本的第一个参数都是项目目录。先设好变量：
```bash
SV=$SKILL/scripts/voice
VC=~/.cache/animated-explainer/voiceclone/bin/python   # 克隆、对齐、嵌入（带 numpy）
AS=~/.cache/animated-explainer/asr/bin/python          # 语音识别
```
只用 edge-tts、没装克隆环境时，把下面的 `$VC` 换成 `uv run -p 3.11 --with numpy python`，例如 `uv run -p 3.11 --with numpy python $SV/align.py <项目目录> --write`。项目路径有空格或中文时加引号。

**共同的第 0 步：**
```bash
python3 $SV/prepare.py <项目目录>
```
生成 `voice/lines.json`（逐字稿一行 = 一句，对到连续几条字幕上；对不上的章按字幕逐条配）、`voice/chapters.json`（原始字幕快照）和 `voice/voice.json`（配置）。在 `voice.json` 的 `say` 里写念法替换，例如 `["claude.ai", "claude 点 ai"]`、`["100 MB", "一百兆"]`。替换只改读法，不改字幕。

**本人声音克隆：**
1. 参考音。先按 4.1 问用户录音是不是本人、写好 `ref_confirmed`。再从录音里挑一句 5–10 秒、吐字清楚、没有背景音乐的：
   ```bash
   $AS $SV/ref.py <项目目录> <录音> --list
   python3 $SV/ref.py <项目目录> <录音> <起秒> <止秒> "<这一句的逐字文本>"
   ```
   语音识别模型还没缓存时，`--list` 会报错：用户同意下载后加 `--download`（`check_asr.py` 同样）。逐字文本要和录音一字不差，以 `--list` 的结果为底稿，自己听一遍再改。
2. 看要念的文字，再生成：
   ```bash
   $VC $SV/clone.py <项目目录> --dry
   $VC $SV/clone.py <项目目录>
   ```
   `--dry` 检查数字、英文、专有名词的读法。阿拉伯数字会自动转汉字；转得不对的，在 `voice.json` 的 `say_clone` 里写替换。全片按 2–3 句一段生成，每段几秒钟；长片子用后台运行。
3. 回听：
   ```bash
   $AS $SV/check_asr.py <项目目录>
   ```
   相似度 < 0.85 的段标「查」。自己听这些段。念错、吞字、怪调的，换种子只重做那一段（`11:5` 就是输出里的 `c11_05`）：
   ```bash
   SEED=11 $VC $SV/clone.py <项目目录> 11:5
   ```
   同一个 SEED 结果完全相同，其余段不受影响。整体太慢或太快，用 `SPEED`（默认 1.12）重做全部。
4. 对齐，先模拟再写入：
   ```bash
   $VC $SV/align.py <项目目录> --clone
   $VC $SV/align.py <项目目录> --clone --write
   $VC $SV/embed.py <项目目录> --clone
   ```
   模拟时看每章的「语速×」。超过 1.05，说明这章太挤：先用更高的 SPEED 只重做这一章（例 `SPEED=1.2 $VC $SV/clone.py <项目目录> 6`）；还挤，再加长这章的 `dur`，同步改分镜和动画。`--write` 第一次会把章节原件备份到 `voice/backup_chapters/`，以后重跑都从原件算。

**edge-tts：**
```bash
python3 $SV/speak_text.py <项目目录>
python3 $SV/gen.py <项目目录> [声音名]
$VC $SV/measure.py <项目目录>
$VC $SV/align.py <项目目录>
$VC $SV/align.py <项目目录> --write
$VC $SV/embed.py <项目目录>
```
声音名默认 `zh-CN-XiaoxiaoNeural`，在 `voice.json` 的 `edge_voice` 里改。

**配完以后（两种都要）：**
1. 在 `project.json` 里调音量：`"music": false`（或 `musicVolume` 0.3 左右），`"sfxVolume": 0.55`，`"voiceVolume": 1.0`。不写这两项时，音效 0.9、配音 1.0。
2. 重新 build，重拍联系表，看字幕和画面是否还对得上：
   ```bash
   node tools/build.mjs && node tools/shoot.mjs "sheet=all" shots/contact-all.png
   ```
   `build.mjs` 见到 `voice/narration.js` 就自动把配音打进网页和 MP4。
3. 改了字幕文字：同时改 `chapters/chN.js` 和 `voice/backup_chapters/chN.js`，再从 `prepare.py` 重跑，只重做受影响的段。

## 5. 发布与交付

1. `dist/index.html` 是单文件网页：有 Artifact 发布工具时发布为 HTML Artifact（icon 用 `film`），否则放到任意静态托管或直接发给用户。
2. 录 MP4，约 5 分钟，用后台运行：
   ```bash
   node tools/record.mjs
   ```
   录完用 ffmpeg 抽一帧看画面，再跑 `volumedetect` 看音量（峰值低于 0 dB，平均值不是 -91 dB 就说明有声音）。
3. 把联系表和 MP4 发给用户。
4. 回复格式：
   - 第一行：Artifact 链接 + 需要用户判断的事。
   - 简化清单。
   - 需要用户核查的点（必须包含「声音请自己听一遍」）。有配音时，再写上：数字、英文、专有名词的读法，以及 `check_asr.py` 标「查」后重做过的段。
   - 文件位置和重新出片的命令。

## 禁止

- 不用图像生成模型、图库图片、素材视频、网上下载的音频。
- 分镜没确认前不搭建。
- 不为了好看牺牲事实；必须简化的写进简化清单。
- 不把 node_modules 装进 skill 目录，Python 环境和模型也不装进 skill 目录。
- 不克隆用户本人以外的声音；没问过用户就不克隆。

## 参考

- `references/chapter-agent-prompt.md`：章节子代理的 prompt 模板。
- `references/pitfalls.md`：踩过的坑（工具链、字体、手机字幕、核验冲突、配音）。
- `scripts/voice/`：配音脚本。每个文件开头写了用法；`common.py` 是共用的念法替换和数字转汉字。
- `references/STYLE.paper-cutout.md`：纸片拼贴风格指南（新项目会复制一份）。
- `examples/marketingskills/`：完整样例（分镜、风格、9 章代码）。
