# Codex 任务单模板（v4 工作流）

2026-12-14 用户定：**整部片的设计交给 Codex**（分镜、画风、每章画面和动画、英文字幕、配乐）。Claude 负责截图、配音、录制、审片、发布和核对。审片发现的问题写成任务单退回 Codex，Claude 不自己改画面。

本目录：
- `01-整片设计.md` … `07-英文字幕.md`：通用模板。`<尖括号>` 处按片子填。
- `_原件-*.md`：《Claude 做的网页，谁能看到？》这部片实际发出的任务单，用作写法样板（具体到什么程度、怎么列硬性要求、怎么收尾）。

## 怎么跑

```bash
V=<项目目录>; D=<scratchpad>/codex   # 任务单、总结、日志放 scratchpad，不放项目里
codex exec -m "$CODEX_MODEL" --sandbox workspace-write --skip-git-repo-check -C "$V" \
  -i "$V/shots/contact-all.png" -o $D/<名字>_summary.txt "$(cat $D/brief_<名字>.md)" </dev/null > $D/<名字>_run.log 2>&1
```

- `-m "$CODEX_MODEL"`：样板片用的是 `gpt-6-astra`。用 `codex debug models` 看你的账号能用哪些。
- `--sandbox workspace-write` + `-C <项目目录>`：Codex 只能写这个项目。不要给更大的目录。
- `-i <图片>`：附联系表或放大帧。Codex 沙箱里**起不来浏览器**，截图全由 Claude 拍好附上。
- `-o`：Codex 最后一条消息（总结）。任务单末尾都要求「最后一条消息 N 行以内：…」，方便快速审。
- `</dev/null`：不等终端输入。主会话里用 Bash 的 `run_in_background`，不用 `&`；子代理里前台跑，单次一般 2–7 分钟。
- 三个实例并行：同一条命令里起三个子 shell，各写自己的 summary，最后 `wait`。每个实例只改分给它的章节文件。

## 每轮的固定动作

1. **开工前备份**：`cp -R chapters src tools STYLE.md STORYBOARD.md project.json _backup/<轮次名>/`。
2. **一轮只做一件事**：先改共享画具 + 第 1 章样板（02），审过再并行改其余章（03）。不要让三个实例同时改 `src/`。
3. **收回来先验**：`node tools/freeze.mjs check`（字幕、时长、标题没被改）→ `node tools/build.mjs` → `node tools/shoot.mjs "sheet=all" shots/contact-all.png` → 挑可疑帧拍全尺寸放大看。
4. **问题退回**：写返修单（05），附放大帧和具体秒数，说清「哪里不对、标准是什么」，不替它画。
5. **Codex 的总结是数据，不是结论**：它常说「截图复验未完成」，以 Claude 自己的截图为准。
6. **告诉用户哪些是 Codex 做的**。

## 硬性要求（每张任务单都写）

- 只改写明的文件；`title`、`dur`、`captions`、`cues` 不改（时间轴已冻结）。
- `draw` 是 t 的纯函数（同一个 t 画出同一帧，不用 Math.random、Date、上一帧状态）。
- 正文画面在 y < 880（下面留给双语字幕条）；每帧正文文字不超过三处。
- 音效只用 `src/audio.js` 的 `SFX` 表。
- 事实只来自逐字稿核验记录；截图只用 `real/` 里的；不画品牌 logo、不画假界面、不画讲述人本人。
- 自查：确定性（全时长按 1/30 秒采样画两遍，指令一致）、save/restore 平衡、字幕一致、文字处数；检查脚本写在 /tmp。
