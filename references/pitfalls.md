# 踩过的坑（2026-10-05 marketingskills 那一部）

## 工具链
- 系统没有 ffmpeg、没有 brew：用 `pip install --user imageio-ffmpeg` 自带的静态 ffmpeg。`scripts/setup.sh` 已处理。
- 新装的 playwright 版本会去找它自己那版 Chromium，下载不到就报错。`tools/lib.mjs` 会退回去用 `~/Library/Caches/ms-playwright` 里最新的一版。
- zsh 里 `echo =====` 会报错（`=` 展开），分隔线用 `echo '---'`。
- 路径里有中文和空格：node 里不要用 `new URL(import.meta.url).pathname`（会变成 %E9…），用 `fileURLToPath`。

## 画面
- 字体：Canvas 用 Google Fonts 时要先把用到的字加载完。player 会先把全片空跑一遍收集字符，再 `document.fonts.load`。章节里写字一律走 `k.text`，否则收不到。
- 第一帧是空纸会让封面和缩略图很难看。player 在没开始播放时画 `posterT` 那一帧（project.json 里可设）。
- 手机上 16:9 画面只有约 340px 宽，56px 字幕会缩到 10px。player 按画面实际宽度放大字幕（`capScale`，最多 1.45 倍）。
- 子代理常见偏差：一屏文字超过 3 处；为了对齐节拍把动作挤太快。审联系表时重点看这两点。
- 卡片背面等小区域的等宽字容易出界：kit 里改过一次 `description:` 的字号，新角色要自己量 `k.measure`。
- 机器人眨眼会盖掉 `q` / `star` 眼型：kit 已改为只在 `dot` 眼型时眨眼。

## 事实
- 子代理去仓库核对时，发现分镜里写的顾问名单有 2 人不在仓库里：凡是画面上出现的名单、数字，都要以原始文件为准，让子代理自己 ls / 打开核对。
- 核验子代理会出错：一次把技能数说成 60（依据网页摘要），用 GitHub API 复核是 50。和核验结果冲突时，自己拿一手来源再查一次，并写进核验记录。
- 逐字稿标的「预计时长」常常偏短：按 4.5 字/秒算，那篇「约 2 分钟」的稿子实际读要 4 分多。`script2storyboard.mjs` 会按字数重新算时长。

## 声音
- 只能确认没有爆音、没有静音（ffmpeg volumedetect）。好不好听要用户自己听，交付时要说明。
- 浏览器里声音必须由点击启动；导出 MP4 时用 OfflineAudioContext 离线渲染，与画面逐帧对齐。

## 配音（2026-12-09/10 artifacts-video 那一部）

- edge-tts 要 ≥ 7.4.2，旧版连微软服务会报 403。`gen.py` 默认用 `uvx --from 'edge-tts>=7.4.2' edge-tts`；用 `EDGE_TTS=<路径>` 指定别的版本前先查版本号。
- edge-tts「晓晓」被用户评为「AI 味太浓」。要配音时首选用户本人声音克隆。
- 新版 torchaudio 读音频文件要系统的 FFmpeg 动态库（走 torchcodec），本机没有就报错。`clone.py` 在加载 F5 前把 `torchaudio.load` 换成 soundfile 读文件，不用装 FFmpeg 库。
- F5-TTS 不会读阿拉伯数字，要先转汉字：`common.py` 的 `num2zh` 自动转（2024 年→二零二四年，16→十六，3.5→三点五，30%→百分之三十，2 个→两个）。生成前跑 `clone.py --dry` 看结果；转得不对的写进 `voice.json` 的 `say_clone`。
- 「」『』“” 会被 F5 念出声，`say_clone` 之后统一去掉。字幕里的引号不受影响。
- F5 默认语速比字幕的 4.5 字/秒慢，配音放不进字幕时间。`SPEED` 默认 1.12。
- F5 按段生成：一段 2–3 句、不超过 40 字（这一部用的取值，效果被采用）。分段表存在 `voice/clone/chunks.json`，`align.py --clone` 按它把几句合成一段对齐。
- 同一个 SEED、同样的文字，F5 在 mps 上的输出逐字节相同。所以某段念坏了，只换这段的 SEED 重做，其余段不变。
- 语音识别用本机缓存的 faster-whisper small（`~/.cache/huggingface/hub/models--Systran--faster-whisper-small`）。环境用 uv 建（Python 3.11），包已在 uv 缓存里时加 `--offline` 可离线装。坑：`uv run --offline --with faster-whisper` 会按缓存里的索引挑最新的 huggingface-hub，那一版的 wheel 不在缓存里就失败。这时把版本钉到缓存里有的（例如 `'huggingface-hub<2.6'`），或装成固定环境 `~/.cache/animated-explainer/asr`。
- `check_asr.py` 只比汉字。英文会被听成别的（Claude 听成 Cauda），数字读法也比不出来，这些要人听。相似度 ≥ 0.85 也可能有吞字或怪调，交付时要用户自己听一遍。
- 参考音的逐字文本要和录音一字不差；对不上时容易多念、漏念。录音里有背景音乐的句子不要选。
- `align.py --write` 会改 `chapters/chN.js` 的 captions，原件备份在 `voice/backup_chapters/`。以后重跑都从原件算，不会越改越偏。

## v4（2026-12-14 Artifacts 片：真实截图、逐句配音、节奏配乐、Codex 设计）

- 配乐默认太小：`musicVolume` 0.28 时配乐比配音低 31 LU，等于没有。用 `node tools/mix.mjs check` 分轨量，配乐比配音低约 15 LU 才听得出节奏。用户说「音效要有节奏」时先查这个。
- 参考音选错片段会让整片发「机械」：闲聊片段语速慢、起伏小。换成本人讲解视频里正常语速的一段后，用户认可。不要靠 SPEED 整体加速再 atempo 压时长，改逐句生成、按空位定语速（`clone_each.py`）。
- 语音识别里「Claude」→「靠的」、人名昵称被听成同音字，都是正常误听；要查的是漏字和读错的词，换两三个种子挑听写最像的。
- `faster-whisper` 直接给文件路径会因为 av 库版本报 `metadata_errors`：先用 ffmpeg 解码成 16 kHz numpy 数组再传。
- Codex 沙箱里 Chromium 起不来，它申请提权也会被拒：截图全由 Claude 拍。Codex 总结里「截图复验未完成」是常态。
- 官方文档会悄悄改：12-09 核验过的两句，12-14 截图时一句改了措辞、一句整句删了。截图前先跑 `capture-docs.mjs`，看 `missing`，回核验记录补一笔。
- 截图缩小会让章节里的裁切坐标越界（报 `Invalid screenshot crop`）：`prep-real.mjs` 最长边保持 1920，网页超 12 MB 时只调 JPEG 质量 `Q`。
- 截图字太小是第一轮最大的问题：文档单行或两行原句做成细长条，手机上读不出。标准写进任务单（x-height ≥ 18 px，卡高 ≥ 260 px）。
- 要登录才能看到的产品界面：让用户自己登录、自己截图（或用户在自己的浏览器里登录后再截）。工具不代用户登录，不处理验证码和人机验证。Claude 桌面版内置浏览器窗格截图最大 800×500，不适合截高清产品界面。
- 录 MP4 时机器同时跑 F5（mps）会让截图偶发失败，重试即可。
- 配音别压成低码率 AAC：64k 原生 aac 的高频会一闪一闪地丢（birdies，听着像鸟叫），实测高频空洞 1.3%。苹果编码器可变码率（`-c:a aac_at -aac_at_mode vbr -q:a 2`，约 86k）降到 0.1%，5 分钟片子整页仍在 12 MB 内；`fit_each.py`、`align.py`、`embed.py` 已默认这样编码，没有 aac_at 时用 aac 128k。
- 参考音的止点要落在句末停顿里。截在字中间、逐字文本却写全了，模型会在每句开头补出那半个字：约 0.15 秒的短音，再空 0.3–0.5 秒才开口。查法：看每句前 0.3 秒有没有「短声 + 停顿」；有就把止点挪到下一个停顿，整片重新生成。
- 对比片段：旧配音和新配音各取同一段 24 秒，中间 1.5 秒空，做成一个 m4a 给用户听，比让用户自己切换网页版本省事。
- 语音识别环境 `~/.cache/animated-explainer/asr` 可以离线建：`uv venv <ASD> -p 3.12 --offline` + `uv pip install --offline --python <ASD>/bin/python faster-whisper numpy`，装到 faster-whisper 1.2.1。`mix.mjs check` 报的峰值是限幅前的，成片峰值看 record / remux 之后。
