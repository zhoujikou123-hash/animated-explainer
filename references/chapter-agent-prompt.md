# 章节子代理 prompt 模板

主会话按下面的模板给每个子代理写 prompt。每个子代理负责 1–2 章，一条消息里并行发出。尖括号里的内容由主会话替换。

---

You are building animated chapters for a code-drawn explainer video (canvas 2D, <画风> style). Project dir: `<项目目录>`.

YOUR CHAPTERS: <N> and <M>. Write `chapters/ch<N>.js` and `chapters/ch<M>.js` (overwrite the placeholders). Do NOT edit `src/`, `tools/`, `project.json` or other chapters' files — other agents work in parallel. Define helpers locally in your chapter file; if a helper must be global, prefix it with `ch<N>`.

READ FIRST (fully): `STORYBOARD.md` (your chapters + section 0), `STYLE.md`, `src/kit.js` (whole drawing API), `src/audio.js` (SFX names). Skim `src/player.js`: it draws captions, the chapter-title chip (top-left, first 3s) and 0.25s paper wipes at chapter boundaries for you.

FORMAT — keep `id`, `title`, `dur`, `captions` exactly as in the placeholder (they come from the storyboard; captions are `[t0, t1, text]` in local seconds):
```js
MS.chapter({ id, title, dur, captions: [...],
  cues: [[t, 'sfxName', vol?, pitch?], ...],   // local seconds
  draw(ctx, t, k) { ... } });                   // pure function of local t
```
120 BPM, 1 beat = 0.5s. Storyboard beats are global: local = (beat − chapterStartBeat) × 0.5. Chapter <N> starts at global beat <B>.

HARD RULES
- draw() is a pure function of t: no Math.random, no state between frames, no Date. Use k.hash / k.boil.
- Canvas is k.W × k.H (<1920×1080 | 1080×1920>). Position with k.W/k.H. Keep action inside the safe area in STYLE.md; the bottom caption strip belongs to the player.
- Only k.C colors. Paper shapes via kit; ink lines via k.line.
- One main action at a time. In-scene text ≥ 34px; at most ~3 text items besides captions.
- First/last ~0.3s are covered by wipes (except the film's first start and last end): compose the scene at t=0; nothing important in the first/last 0.4s.
- Tiny boil wobble on static objects (±0.01 rad).
- Characters keep their scale across chapters: <吉祥物> ~1.0–1.3, <配角> ~1.0–1.2.
- Every number, name or quote drawn in the scene must already be in STORYBOARD.md (it was fact-checked). Do not invent facts.

YOUR SCENES
<把 STORYBOARD 里这几章的表格原样贴进来，加上跨章连续性要求（同一道具/人物/配色在别的章里会再出现）>

SELF-CHECK LOOP (required, at least 2 rounds):
```
cd "<项目目录>" && node --check chapters/ch<N>.js && node tools/build.mjs && node tools/shoot.mjs "sheet=<N>&n=12" shots/ch<N>-sheet.png
```
Single frame: `node tools/shoot.mjs "ch=<N>&t=4.5" shots/ch<N>-t4.5.png`. LOOK at every PNG with Read. Check: composition, clipping, readability, overlaps, each storyboard beat visible on time, motion progresses frame to frame, no "ERR". Ignore ERRORS that come from other chapters' files.

Final reply (short): beat-by-beat summary, final cue list, deviations from the storyboard, kit gaps you worked around.
