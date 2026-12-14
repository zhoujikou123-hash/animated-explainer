// 冻结时间轴：配音定稿后，章节的 title / dur / captions 就不能再改（画面卡在字幕时间上，配音卡在字幕开始时间上）。
//   node tools/freeze.mjs save    把现在各章的 title、dur、captions 存进 timeline.lock.json
//   node tools/freeze.mjs check   对比现在的章节和 timeline.lock.json，列出不一致（每轮 Codex 改完都跑）
import fs from 'fs'; import path from 'path'; import { ROOT } from './lib.mjs';
const [cmd = 'check'] = process.argv.slice(2);
const chs = [], MS = { chapter: (c) => chs.push(c), chapters: [] };
const files = fs.readdirSync(path.join(ROOT, 'chapters')).filter((f) => /^ch\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2)));
for (const f of files) new Function('MS', 'window', fs.readFileSync(path.join(ROOT, 'chapters', f), 'utf8'))(MS, { MS });
const now = chs.map((c) => ({ id: c.id, title: c.title, dur: c.dur, captions: c.captions }));
const lock = path.join(ROOT, 'timeline.lock.json');
if (cmd === 'save') { fs.writeFileSync(lock, JSON.stringify(now, null, 1)); console.log(`存好 ${now.length} 章、${now.reduce((n, c) => n + c.captions.length, 0)} 条字幕 → timeline.lock.json`); process.exit(0); }
if (!fs.existsSync(lock)) { console.log('还没有 timeline.lock.json：配音定稿后先跑 node tools/freeze.mjs save'); process.exit(1); }
const old = JSON.parse(fs.readFileSync(lock, 'utf8')); let bad = 0;
if (old.length !== now.length) { bad++; console.log(`章数 ${now.length}，锁定的是 ${old.length}`); }
old.forEach((o, i) => {
  const c = now[i]; if (!c) return;
  if (c.title !== o.title || c.dur !== o.dur) { bad++; console.log(`第 ${i + 1} 章标题或时长变了：${c.title} ${c.dur} ≠ ${o.title} ${o.dur}`); }
  if (c.captions.length !== o.captions.length) { bad++; console.log(`第 ${i + 1} 章字幕条数变了：${c.captions.length} ≠ ${o.captions.length}`); return; }
  c.captions.forEach((x, j) => { if (JSON.stringify(x) !== JSON.stringify(o.captions[j])) { bad++; console.log(`第 ${i + 1} 章第 ${j + 1} 条字幕变了：${JSON.stringify(x)}`); } });
});
console.log(bad ? `✗ ${bad} 处不一致` : `✓ ${now.length} 章和锁定的时间轴一致`); process.exit(bad ? 1 : 0);
