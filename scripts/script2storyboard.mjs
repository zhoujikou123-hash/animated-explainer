#!/usr/bin/env node
// 逐字稿 → 分镜骨架。node script2storyboard.mjs <逐字稿.md> <项目目录> [--cps 4.5] [--min 6] [--max 18]
// 按【…】分章；时长 = 字数 / 语速，向上取整到整拍（0.5s）；字幕按标点切成 ≤18 字一条，按字数分配时间。
import fs from 'fs'; import path from 'path';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? +args[i + 1] : d; };
const [src, outDir] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!src || !outDir) { console.log('用法: node script2storyboard.mjs <逐字稿.md> <项目目录> [--cps 4.5] [--min 6] [--max 18]'); process.exit(1); }
const CPS = opt('cps', 4.5), MIN = opt('min', 6), MAXC = opt('max', 18);
let md = fs.readFileSync(src, 'utf8').replace(/^---[\s\S]*?\n---\n/, '');
md = md.split(/\n###\s*核验记录/)[0];
const title = (md.match(/^#\s+(.+)$/m) || [, path.basename(src, '.md')])[1].replace(/^.*?｜/, '').replace(/^逐字稿｜?/, '').trim();
const chapters = []; let cur = null;
for (const raw of md.split('\n')) {
  const line = raw.trim();
  const h = line.match(/^【(.+?)】(.*)$/);
  if (h) { cur = { section: h[1], lines: [], sources: [] }; chapters.push(cur); if (h[2].trim()) cur.lines.push(h[2].trim()); continue; }
  if (!cur || !line) continue;
  const link = line.match(/📎.*?\[(.+?)\]\((.+?)\)/);
  if (link) { cur.sources.push({ title: link[1], url: link[2] }); continue; }
  if (/^(#|>|\||台账 ID|预计时长)/.test(line)) continue;
  cur.lines.push(line);
}
const units = (s) => { let n = 0; for (const w of s.match(/[A-Za-z0-9.%$+\-/]+|[^\sA-Za-z0-9]/g) || []) n += /^[A-Za-z0-9]/.test(w) ? Math.max(1, Math.ceil(w.length / 3)) : (/[，。？！、；：,.!?;:「」“”"'（）()…—]/.test(w) ? 0.3 : 1); return n; };
const width = (s) => [...s].reduce((n, ch) => n + (/[\x00-\x7F]/.test(ch) ? 0.55 : 1), 0);
// 切一个过长的分句：分成宽度接近的 n 段，只在不拆开英文单词/数字的位置下刀
function hardSplit(p) {
  const n = Math.ceil(width(p) / MAXC), target = width(p) / n, chars = [...p], out = [];
  let buf = '', w = 0;
  for (let i = 0; i < chars.length; i++) {
    buf += chars[i]; w += width(chars[i]);
    const next = chars[i + 1];
    const inWord = next && /[A-Za-z0-9._%-]/.test(chars[i]) && /[A-Za-z0-9._%-]/.test(next);
    if (w >= target && !inWord && out.length < n - 1 && next) { out.push(buf.trim()); buf = ''; w = 0; }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}
function split(line) {
  const parts = line.split(/(?<=[，。？！；：,?!;])/).map(s => s.trim()).filter(Boolean);
  const out = []; let buf = '';
  for (const p of parts) {
    if (width((buf + p).replace(/[，。,]$/, '')) <= MAXC) buf += p;
    else { if (buf) out.push(buf); if (width(p) <= MAXC) buf = p; else { out.push(...hardSplit(p)); buf = ''; } }
  }
  if (buf) out.push(buf);
  return out.map(s => s.replace(/[，,。；;：:]$/, '').trim()).filter(s => s && !/^[，。？！、；：,.!?;:]+$/.test(s));
}
let t0 = 0;
const out = chapters.filter(c => c.lines.length).map((c, i) => {
  const chunks = c.lines.flatMap(split);
  const u = chunks.map(units), total = u.reduce((a, b) => a + b, 0);
  const speech = total / CPS;
  const dur = Math.max(MIN, Math.ceil((speech + 0.8) * 2) / 2);
  let t = 0.4; const scale = (dur - 0.8) / speech;
  const captions = chunks.map((s, j) => { const d = (u[j] / CPS) * scale; const cap = [+t.toFixed(2), +(t + d - 0.05).toFixed(2), s]; t += d; return cap; });
  const ch = { id: i + 1, title: c.section.replace(/^(事实|观点)：/, '').slice(0, 12), section: c.section, dur, startT: t0, lines: c.lines, captions, sources: c.sources };
  t0 += dur; return ch;
});
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'storyboard.json'), JSON.stringify({ title, source: path.resolve(src), cps: CPS, total: t0, chapters: out }, null, 2));
const beat = (s) => Math.round(s * 2);
let sb = `# STORYBOARD — 《${title}》\n\n> 由逐字稿自动生成骨架：${path.resolve(src)}\n> 语速 ${CPS} 字/秒，总长约 ${Math.floor(t0 / 60)} 分 ${Math.round(t0 % 60)} 秒，120 BPM（1 拍 = 0.5 秒）。\n> 「画面」「声音」两列由 agent 填写；字幕和时长来自逐字稿，改字幕请改逐字稿后重新生成。\n\n## 0. 基本设定\n\n| 项 | 设定 |\n|---|---|\n| 观众 | （填写） |\n| 画面比例 | 16:9（口播配画面）/ 9:16（竖屏独立成片） |\n| 画风 | （填写） |\n| 吉祥物 | （填写） |\n| 输出 | 网页 + MP4 |\n| 声音 | 合成配乐 + 音效；配口播时音乐调低或关掉 |\n\n## 1. 分章\n`;
for (const c of out) {
  sb += `\n### 第 ${c.id} 章 · ${c.section}（${fmt(c.startT)}–${fmt(c.startT + c.dur)}，拍 ${beat(c.startT)}–${beat(c.startT + c.dur) - 1}）\n**一个意思：**（填写）\n\n| 本章秒 | 全片拍 | 画面 | 字幕 | 声音 |\n|---|---|---|---|---|\n`;
  for (const [a, , s] of c.captions) sb += `| ${a} | ${beat(c.startT + a)} | （填写） | ${s} | |\n`;
  if (c.sources.length) sb += `\n来源：${c.sources.map(s => `[${s.title}](${s.url})`).join('；')}\n`;
}
sb += `\n## 2. 事实核对表\n\n（逐字稿已经核验过的，引用其核验记录；新加的画面内文字也要有来源）\n\n## 3. 为了好懂做的简化\n\n1. （填写）\n`;
function fmt(s) { return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`; }
fs.writeFileSync(path.join(outDir, 'STORYBOARD.md'), sb);
console.log(`${out.length} 章，共 ${t0}s → ${outDir}/storyboard.json + STORYBOARD.md`);
for (const c of out) console.log(`  ${c.id}. ${c.section}  ${c.dur}s  ${c.captions.length} 条字幕`);
