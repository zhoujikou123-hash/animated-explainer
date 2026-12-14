# v4 工作流：真实截图 + 本人配音 + 节奏配乐 + Codex 设计

2026-12-14 起推荐用于**独立发布**的讲解片和课程片。样板案例：《Claude 做的网页，谁能看到？》（讲懂 Claude 的 Artifacts，12 章，5 分 20 秒），用户看完说「可以的」，定为工作流样板。

- 设计文档和章节代码的副本：`examples/artifacts-v4/`
- 这部片实际发给 Codex 的任务单：`references/codex-briefs/_原件-*.md`

## 一张图

```mermaid
flowchart TD
  S[逐字稿<br>已核验事实] --> T[切章算时长<br>script2storyboard + new-project --v4]
  T --> V[配音：逐句克隆<br>clone_each → asr_each → fit_each]
  V --> F[冻结时间轴<br>freeze.mjs save]
  F --> EN[英文字幕<br>Codex 07]
  F --> SH[真实截图<br>capture-docs + 用户截的界面]
  F --> D[整片设计<br>Codex 01]
  D --> U1{用户确认分镜}
  SH --> K
  U1 --> K[画具 + 第 1 章样板<br>Codex 02/04]
  K --> R1{Claude 截图审}
  R1 -- 有问题 --> FX1[返修 Codex 05] --> R1
  R1 -- 过 --> B[其余章三路并行<br>Codex 03]
  B --> R2{Claude 审全片}
  R2 -- 有问题 --> FX2[返修 Codex 05] --> R2
  R2 -- 过 --> M[混音检查<br>mix.mjs check]
  EN --> M
  M --> P[手机 390 宽 + notes.html]
  P --> O[录 MP4 → 发布网页<br>→ 交付]
  O --> U2{用户听、看}
  U2 -- 只改声音 --> RM[mix.mjs remux<br>不重录画面]
```

## 分工

| 谁 | 做什么 |
|---|---|
| Claude（主会话或 `course-animator` 子代理） | 切章、配音、截图、写任务单、跑 Codex、截图审片、混音、录制、发布、记账、对用户汇报 |
| Codex（样板片用 `gpt-6-astra`，换成你能用的模型即可） | 分镜和风格、画具 `kit.js`、全部章节画面、英文字幕、配乐编曲 |
| 用户 | 逐字稿过关、确认参考音是本人、确认分镜、截登录后的界面（Claude 不代登录）、最后听和看 |

Codex 沙箱里起不来浏览器：所有截图由 Claude 拍好用 `-i` 附给它。Codex 的总结是数据，以 Claude 的截图为准。

## 步骤

所有命令在项目目录里跑。`SKILL=<本仓库目录>`，`SV=$SKILL/scripts/voice`，`VC=~/.cache/animated-explainer/voiceclone/bin/python`，`AS=~/.cache/animated-explainer/asr/bin/python`。

### 1. 切章、建项目
```bash
node $SKILL/scripts/script2storyboard.mjs <逐字稿.md> <项目目录> --cps 4.5
node $SKILL/scripts/new-project.mjs <项目目录> --title "<片名>" --v4 [--portrait]
```
- 逐字稿要先核验事实：每条说法有原文链接，最好交给独立的核验子代理逐条打开原文核对。总时长告诉用户（稿上标的预计时长常偏短）。

### 2. 配音（先配音，再设计画面）
画面要卡在字幕时间上，所以先把时间轴定死。
1. 参考音：用户本人**讲解视频**里一段 8–12 秒、语速正常、有起伏、没有背景音乐的话（闲聊片段念出来会拖、会平，被评「机械感太重」）。截成 `voice/ref/ref.wav`，逐字文本填 `voice/voice.json` 的 `ref_text`，`ref_confirmed` 写谁、哪天确认是本人。
2. 生成和检查：
```bash
python3 $SV/prepare.py .
$VC $SV/clone_each.py . --dry          # 看数字、英文、专名念法，不对就在 voice.json 的 say / say_clone 里改
$VC $SV/clone_each.py . 1 2 3          # 按章跑；一句约 15–60 秒（机器忙时更慢），整片放后台
$AS $SV/asr_each.py .                  # 列出听写最不像的句子
SEED=11 OUT=voice/each_s11 $VC $SV/clone_each.py . 3:9   # 可疑句换种子，再 SRC=voice/each_s11 比，好的复制回 voice/each
$VC $SV/fit_each.py .                  # 模拟：看加速句数和最大倍数
$VC $SV/fit_each.py . --write          # 写 narration.wav / .m4a / .js（带 MS.voiceSegs）
node tools/freeze.mjs save             # 冻结时间轴
```
- 样板片：99 句里 94 句正常语速，5 句加速（最多 ×1.10），2 句换种子重做（「Claude Code」漏了 Code，「预览」念成像「越南」）。
- 加速超过 ×1.12 的句子听着会赶：加长那一章的 `dur` 和字幕，再重跑这一章。

### 3. 英文字幕
派 Codex（`07-英文字幕.md`），收回后写 `captions.en.json`，逐条查长度、直引号、条数。

### 4. 真实截图
1. 从逐字稿核验记录里摘原句，写 `real/docs/spec.json`（格式见 `examples/artifacts-v4/docs-spec.json`），跑 `node tools/capture-docs.mjs`。
2. 看 `manifest.json` 里 `missing: true` 的条目：**原文变了**。样板片里有两处（日记那句改了措辞，「see each version you publish」整句删了）。处理：回逐字稿核验记录补一笔；口播不重录时，问用户要不要在画面上加一行提醒；notes.html 同步。
3. 产品界面：要登录的页面让用户自己截（或用户在独立浏览器窗口自己登录后由 Claude 截）。Claude 不代登录、不碰验证码。截图打码：姓名、邮箱、头像、别的作品标题。分享弹窗只打开看，不改设置。放 `real/ui/` 并写 `manifest.json`（what / use_for / limits / private_info）。没截到的镜头保留插画、标「示意」。
4. 只截公开页面时 cookie 横幅用 CSS 隐藏，不点同意。

### 5. Codex 设计和制作
按 `references/codex-briefs/README.md` 跑。顺序：01 整片设计 →（用户确认分镜）→ 02 画具 + 第 1 章样板（有截图时同一轮用 04）→ Claude 审，返修 05 到过 → 03 三路并行做其余章 → Claude 审全片，返修 05。

审片固定动作：
```bash
node tools/freeze.mjs check && node tools/prep-real.mjs && node tools/build.mjs
node tools/shoot.mjs "sheet=all" shots/contact-all.png      # 全片联系表
node tools/shoot.mjs "ch=8&t=25.0" shots/f8-25.png          # 可疑帧拍全尺寸（参数名 ch、t，别写错）
```
审什么（样板片实际退回过的）：
- 截图字太小：原句 x-height ≥ 18 px（正文约 38–44 px）；原文卡 ≥ 260 px 高，不做细条。
- 裁切露出别段残句、切半行字、表格带切半的表头。
- 截图整体发灰（遮暗只能压高亮外 0–15%）；高亮太淡；截图卡两边有白边（卡片要按图的比例收边）。
- 提示小字压在道具线上；吊灯、小物被窗口压住只露一截；四种房间看着像一间；小宠物每章同一位置同一姿势。
- 冷水镜头（限制、隐私、容量）不要庆祝。

### 6. 声音
- engine-v4 自带 120 BPM 节奏配乐和配音闪避，一般不用改；换曲风才派 06。
- **配乐默认太小**：`node tools/mix.mjs check` 分轨量。样板片 musicVolume 0.28 时配乐比配音低 31 LU，调到 1.77（sfx 2.39）后停顿处约低 18 dB，用户认可。

### 7. 收尾和交付
```bash
node tools/shoot.mjs "" shots/phone.png 390     # 手机宽度
node tools/record.mjs                           # 录 MP4，后台跑；音轨自带限幅
node tools/mix.mjs check                        # 成片前再量一次（可选）
```
- notes.html 写：视频里的事实（带来源）、为了好懂做的简化、「标原文的画面是某日截取的官方文档截图」、配音是本人声音克隆。
- 发布：`dist/index.html` 发到 Artifact 或任意静态托管（单文件，≤ 12 MB；超了把 `Q=8 node tools/prep-real.mjs`）。发布前 grep 一遍本机路径和邮箱。
- 发给用户：MP4、联系表、配音前后对比（一段旧、1.5 秒空、一段新）。回复里分开列「需要你判断的」：配音听感、配乐音量（用手机外放听）、可能吞字的句子、还没截到的界面。
- 用户只对声音有意见：改完 `node tools/mix.mjs remux`，不重录画面（5 分钟片子重录约 15–30 分钟）。

## 样板片走过的路（每轮用户原话 → 怎么改）

| 日期 | 用户原话 | 改了什么 |
|---|---|---|
| 12-09 | 讲懂 Artifacts，做成视频 | 纸片拼贴 v1，无配音 |
| 12-10 | 为啥没有台词声音 | edge-tts 晓晓 → 「AI 味儿太浓」→ 本人声音克隆 F5-TTS |
| 12-13 | 要中英文双语字幕 | `captions.en.json`，播放器双语字幕条 |
| 12-14 | （整片交给 Codex 设计） | Codex 重写分镜和风格：v1 「几何模型剧场」被评太冷、比喻难懂、字幕条太重 → v2 暖奶油圆脸小人 |
| 12-14 | 画风再热闹一点，加细节 | v3：四种房间、小猫、呼吸眨眼、反应符号、庆祝、丰富网页内容 |
| 12-14 | 需要真实的产品截图，不能全是插画 | v4：32 张截图（31 张文档原文 + 1 张未登录实拍），三路并行，两轮返修字号和裁切 |
| 12-14 | 音效要有节奏；配音机械感太重，参考我讲解视频里的声音 | 120 BPM 节奏配乐 + 闪避；参考音换讲解视频片段，逐句生成；配乐调响 16 dB |
| 12-14 | 可以的 | 定为样板 |

## 数字（下次估时间用）
- Codex 每次 2–7 分钟；三路并行约 4 分钟。整片设计到 v4 一共约 20 次 Codex 调用。
- 逐句配音：99 句，机器空闲约 15–25 秒一句，和 Codex 同时跑时约 60 秒一句。
- 录 MP4：5 分 20 秒、30 fps、9585 帧，约 15–30 分钟。换音轨（remux）约 1 分钟。
- 单文件网页：32 张截图（最长边 1920，JPEG q 6）+ 配音 → 11.3 MB。
