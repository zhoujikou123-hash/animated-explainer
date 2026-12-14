# animated-explainer

**A Claude Code skill + agents that turn a script or a course into a fully code-drawn animated explainer**: canvas animation, real doc screenshots, voice-cloned narration, bilingual captions and beat-synced music. Exports an interactive single-file web page and an MP4.

把一篇讲稿或一门课，做成**全部由代码绘制**的动画讲解片：Canvas 动画、官方文档真实截图、本人声音克隆配音、中英双语字幕、卡拍子配乐。输出单文件可交互网页和 MP4。不用图像生成器、不用图库、不用素材视频。

> 文档和代码注释以中文为主。

## 能做什么

- **从讲稿出片**：按【…】切章，按每秒 4.5 字算时长，自动切字幕。
- **真实截图混插画**：Playwright 截官方文档原文，自动定位原句、黄色荧光笔扫出；推近、遮暗、渐隐都由代码画。
- **本人声音配音**：F5-TTS 本机逐句克隆，按字幕空位定语速，faster-whisper 听写回检，锁定时间轴。
- **节奏配乐**：Web Audio 合成 120 BPM 配乐，按章编曲，说话时自动闪避；音效吸附到拍点。
- **混音检查**：分轨测响度（LUFS / 真峰值），只改声音时不用重录画面。
- **课程模式**：`course-animator` agent 先按教学法出教案和讲课稿，再出片；一节一个实例，可并行。
- **双设计路线**：画面可以交给 Codex CLI 设计（v4，推荐），也可以由 Claude 子代理画（v1 纸片拼贴风格）。

## 工作流（v4）

```mermaid
flowchart TD
  S[讲稿<br>已核验事实] --> T[切章算时长<br>script2storyboard + new-project --v4]
  T --> V[逐句配音<br>clone_each → asr_each → fit_each]
  V --> F[锁时间轴<br>freeze.mjs]
  F --> D[Codex 整片设计<br>分镜 + 风格]
  F --> SH[真实截图<br>capture-docs]
  D --> U{你确认分镜}
  SH --> K
  U --> K[画具 + 样板章]
  K --> B[其余章并行]
  B --> R{截图审片<br>返修}
  R --> M[混音检查 mix.mjs]
  M --> O[录 MP4 + 单文件网页]
```

完整说明：[`references/workflow-v4.md`](references/workflow-v4.md)。给 Codex 的任务单模板：[`references/codex-briefs/`](references/codex-briefs/README.md)。

## 安装

```bash
git clone https://github.com/zhoujikou123-hash/animated-explainer.git ~/.claude/skills/animated-explainer
cp ~/.claude/skills/animated-explainer/agents/*.md ~/.claude/agents/      # 可选：课程 agent 和章节 agent
bash ~/.claude/skills/animated-explainer/scripts/setup.sh                 # 装 Playwright + ffmpeg 到 ~/.cache/animated-explainer
```

然后在 Claude Code 里说「把这篇逐字稿做成动画讲解」「做课程动画」，或直接 `/animated-explainer <讲稿.md>`。

### 依赖

| 用途 | 需要 | 必需？ |
|---|---|---|
| 搭建、截图、录 MP4 | Node.js ≥ 20、Playwright Chromium、ffmpeg | 必需（`setup.sh` 装） |
| 本人声音克隆 | [uv](https://github.com/astral-sh/uv)、Python 3.11/3.12、`f5-tts==1.2.0`（约 1.5 GB）+ 模型（约 1.3 GB） | 要配音时 |
| 听写回检 | `faster-whisper` + small 模型（约 460 MB） | 要配音时 |
| 快速配音 | `edge-tts ≥ 7.4.2`（联网） | 可选 |
| 画面设计 | [Codex CLI](https://github.com/openai/codex)（v4 路线） | 可选；不用就走 v1 路线 |

装环境的命令见 `SKILL.md` 第 4.2 节。所有运行时、Python 环境和模型都装在 `~/.cache/`，不进仓库目录。

## 快速开始

```bash
SKILL=~/.claude/skills/animated-explainer
node $SKILL/scripts/script2storyboard.mjs 讲稿.md my-video --cps 4.5
node $SKILL/scripts/new-project.mjs my-video --title "片名" --v4
cd my-video
node tools/build.mjs                                   # → dist/index.html
node tools/shoot.mjs "sheet=all" shots/contact-all.png # 全片联系表
node tools/record.mjs                                  # → dist/<片名>.mp4
```

讲稿格式：每个 `【章节名】` 是一章，一行一句；`> 📎 原文：[标题](链接)` 是来源，不会被念出来。

## 目录

```
SKILL.md                    skill 入口（Claude Code 读这个）
agents/                     course-animator（课程动画）、script-video（章节制作）
engine-v4/                  v4 引擎：kit（画具、截图卡）、player、audio（节奏配乐）、tools（build/shoot/record/mix/freeze/capture-docs/prep-real）
engine/                     v1 引擎：纸片拼贴风格
scripts/                    script2storyboard、new-project、setup、voice/（配音脚本）
references/                 workflow-v4、codex-briefs、pitfalls、风格指南
examples/artifacts-v4/      样板片《Claude 做的网页，谁能看到？》的分镜、风格、12 章代码（截图和配音没有随仓库发布，可用 docs-spec.json 重新截）
examples/marketingskills/   v1 样板片（9 章，纸片拼贴）
```

## 声音克隆的规矩

- 只克隆**你本人**的声音。脚本在没记录本人确认（`voice.json` 的 `ref_confirmed`）时会警告。
- 参考音和生成的音频都在本机，不上传。
- 参考音选讲解时的正常语速片段（8–12 秒、无背景音乐），闲聊片段念出来会显得机械。

## 许可

- 本仓库代码和文档：[MIT](LICENSE)。
- F5-TTS：代码是 MIT，**预训练权重是 CC-BY-NC-4.0**（训练数据 Emilia 的限制），商用前请自己看 [F5-TTS 仓库](https://github.com/SWivid/F5-TTS) 和 [模型卡](https://huggingface.co/SWivid/F5-TTS)。本仓库不包含任何模型权重。
- 截取第三方网页（例如官方文档）做讲解时，引用范围和署名由使用者自己把关。
