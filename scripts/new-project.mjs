#!/usr/bin/env node
// 新建动画项目：node new-project.mjs <项目目录> [--title 标题] [--chapters 9] [--portrait] [--v4]
// --v4：用 engine-v4（2026-12-14 Artifacts 片的引擎：真实截图 shot()、中英双语字幕、120 BPM 节奏配乐 + 配音闪避、混音检查）。
//       STYLE.md 不复制模板，由 Codex 按 references/codex-briefs/01-film-design.md 从零写。
// 目录里已有 storyboard.json（script2storyboard.mjs 生成）时，按它建章节占位并填好字幕和时长。
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dir = path.resolve(args[0] || '');
const val = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
if (!args[0]) { console.log('用法: node new-project.mjs <项目目录> [--title 标题] [--chapters N] [--portrait] [--v4]'); process.exit(1); }
const V4 = args.includes('--v4'); const ENGINE = V4 ? 'engine-v4' : 'engine';
fs.mkdirSync(dir, { recursive: true });
for (const sub of ['src', 'tools']) {
  fs.mkdirSync(path.join(dir, sub), { recursive: true });
  for (const f of fs.readdirSync(path.join(SKILL, ENGINE, sub))) {
    const dst = path.join(dir, sub, f);
    if (sub === 'src' && fs.existsSync(dst)) continue; // 不覆盖项目里改过的 src
    fs.copyFileSync(path.join(SKILL, ENGINE, sub, f), dst);
  }
}
for (const sub of ['chapters', 'shots', 'dist', ...(V4 ? ['real/docs', 'real/ui', 'real/use'] : [])]) fs.mkdirSync(path.join(dir, sub), { recursive: true });
const sbPath = path.join(dir, 'storyboard.json');
const sb = fs.existsSync(sbPath) ? JSON.parse(fs.readFileSync(sbPath, 'utf8')) : null;
const portrait = args.includes('--portrait');
const projPath = path.join(dir, 'project.json');
if (!fs.existsSync(projPath)) {
  const title = val('title') || sb?.title || path.basename(dir);
  fs.writeFileSync(projPath, JSON.stringify({
    title, eyebrow: '', lede: '', aria: `动画讲解：${title}`,
    width: portrait ? 1080 : 1920, height: portrait ? 1920 : 1080,
    posterT: null, music: true, musicVolume: V4 ? 1.77 : 0.9, ...(V4 ? { sfxVolume: 2.39, voiceVolume: 1 } : {}), output: title, notesFile: 'notes.html',
  }, null, 2));
  fs.writeFileSync(path.join(dir, 'notes.html'), '    <section>\n      <h2>视频里的事实</h2>\n      <ul>\n        <li>（填写，附来源）</li>\n      </ul>\n    </section>\n    <section>\n      <h2>为了好懂做的简化</h2>\n      <ol>\n        <li>（填写）</li>\n      </ol>\n    </section>\n');
}
const chapters = sb ? sb.chapters : Array.from({ length: +(val('chapters') || 9) }, (_, i) => ({ id: i + 1, title: `第 ${i + 1} 章`, dur: 12, captions: [[0.5, 11.5, `第 ${i + 1} 章占位`]] }));
for (const c of chapters) {
  const f = path.join(dir, 'chapters', `ch${c.id}.js`);
  if (fs.existsSync(f)) continue;
  fs.writeFileSync(f, `// PLACEHOLDER — 子代理按 STORYBOARD 第 ${c.id} 章替换 draw() 和 cues；captions/dur 来自分镜，改动要同步分镜
MS.chapter({ id: ${c.id}, title: ${JSON.stringify(c.title)}, dur: ${c.dur},
  captions: ${JSON.stringify(c.captions)},
  cues: [],
  draw(ctx, t, k) { k.text(ctx, ${JSON.stringify(`第 ${c.id} 章 · ${c.title}`)}, k.W / 2, k.H * 0.42, ${V4 ? '{ size: 80 }' : "{ size: 80, font: 'hand' }"}); } });
`);
}
if (!V4) fs.copyFileSync(path.join(SKILL, 'references', 'STYLE.paper-cutout.md'), path.join(dir, 'STYLE.md'));
else if (!fs.existsSync(path.join(dir, 'STYLE.md'))) fs.writeFileSync(path.join(dir, 'STYLE.md'), '# 风格指南\n\n（由 Codex 按 skill 的 references/codex-briefs/01-film-design.md 从零写。质量样板：examples/artifacts-v4/STYLE.md。）\n');
console.log(`项目就绪：${dir}\n  ${chapters.length} 章占位；下一步：cd 到项目，node tools/build.mjs && node tools/shoot.mjs "sheet=all" shots/contact-all.png`);
