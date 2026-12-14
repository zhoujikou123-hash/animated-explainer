// 截官方文档原文：每条原句截一张 1280×720 视口（2 倍像素），记下原句在图里的位置。
// 用法：node tools/capture-docs.mjs   → real/docs/*.jpg + real/docs/manifest.json（先写 real/docs/spec.json）
import { launch, ROOT, ffmpegPath } from './lib.mjs';
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const OUT = path.join(ROOT, 'real/docs');
// 输入：real/docs/spec.json —— {"pages": {键: 链接}, "quotes": [[id, 页面键, 原句（… 表示中间可省略）, [核验记录编号]]]}
// 样例见 skill 的 examples/artifacts-v4/docs-spec.json。只截公开页面；要登录的界面让用户自己截（放 real/ui/）。
fs.mkdirSync(OUT, { recursive: true });
const SPEC = JSON.parse(fs.readFileSync(path.join(OUT, 'spec.json'), 'utf8'));
const PAGES = SPEC.pages;
const Q = SPEC.quotes;
const VW = 1280, VH = 720, DPR = 2;
const b = await launch();
const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR, locale: 'en-US', colorScheme: 'light',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' });
const manifest = [];
for (const [pk, url] of Object.entries(PAGES)) {
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1500);
  // 隐藏 cookie 横幅（不点同意），隐藏固定顶栏以免挡住正文
  await p.addStyleTag({ content: `[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],#onetrust-banner-sdk,#onetrust-consent-sdk,[aria-label*="cookie" i]{display:none!important}` });
  const title = await p.title();
  // 页头：第一屏
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  const headPng = path.join(OUT, `${pk}-head.png`);
  await p.screenshot({ path: headPng });
  manifest.push({ id: `${pk}-head`, page: pk, url, title, file: `${pk}-head.jpg`, kind: 'head', size: [VW*DPR, VH*DPR] });
  for (const [id, page, quote, refs] of Q.filter(q => q[1] === pk)) {
    const r = await p.evaluate(({ quote }) => {
      const norm = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
      const parts = quote.split('…').map(s => norm(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+').replace(/"/g, '["\u201C\u201D]').replace(/'/g, "['\u2018\u2019]"));
      const re = new RegExp(parts.join('[\\s\\S]{0,200}?'));
      const root = document.querySelector('main') || document.querySelector('article') || document.body;
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = []; let all = '';
      while (tw.nextNode()) { const n = tw.currentNode; const el = n.parentElement; if (!el || !el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; nodes.push([n, all.length]); all += n.data; }
      const m = re.exec(norm(all)); if (!m) return null;
      const s = m.index, e = s + m[0].length;
      const loc = off => { for (let i = nodes.length - 1; i >= 0; i--) if (nodes[i][1] <= off) return [nodes[i][0], off - nodes[i][1]]; };
      const [sn, so] = loc(s), [en, eo] = loc(e - 1);
      const range = document.createRange(); range.setStart(sn, so); range.setEnd(en, Math.min(eo + 1, en.data.length));
      const blk = sn.parentElement.closest('p,li,td,th,h1,h2,h3,h4,blockquote,dd,dt,div') || sn.parentElement;
      return { y: range.getBoundingClientRect().top + scrollY, blockText: blk.innerText.slice(0, 400), match: m[0] };
    }, { quote });
    if (!r) { console.log('NOT FOUND', id, quote); manifest.push({ id, page, url, quote, refs, missing: true }); continue; }
    const sy = Math.max(0, Math.round(r.y - VH * 0.4));
    await p.evaluate(y => window.scrollTo(0, y), sy); await p.waitForTimeout(250);
    const rects = await p.evaluate(({ quote }) => {
      // 重新定位（滚动后取视口坐标）
      const norm = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
      const parts = quote.split('…').map(s => norm(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+').replace(/"/g, '["\u201C\u201D]').replace(/'/g, "['\u2018\u2019]"));
      const re = new RegExp(parts.join('[\\s\\S]{0,200}?'));
      const root = document.querySelector('main') || document.querySelector('article') || document.body;
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = []; let all = '';
      while (tw.nextNode()) { const n = tw.currentNode; const el = n.parentElement; if (!el || !el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; nodes.push([n, all.length]); all += n.data; }
      const m = re.exec(norm(all)); const s = m.index, e = s + m[0].length;
      const loc = off => { for (let i = nodes.length - 1; i >= 0; i--) if (nodes[i][1] <= off) return [nodes[i][0], off - nodes[i][1]]; };
      const [sn, so] = loc(s), [en, eo] = loc(e - 1);
      const range = document.createRange(); range.setStart(sn, so); range.setEnd(en, Math.min(eo + 1, en.data.length));
      return [...range.getClientRects()].filter(x => x.width > 2).map(x => [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)]);
    }, { quote });
    const png = path.join(OUT, `${id}.png`);
    await p.screenshot({ path: png });
    manifest.push({ id, page, url, title, quote, refs, match: r.match, context: r.blockText, file: `${id}.jpg`, size: [VW*DPR, VH*DPR], cssViewport: [VW, VH], highlightCss: rects });
    console.log('ok', id, rects.length, 'rects');
  }
  await p.close();
}
await b.close();
// png → jpg（质量 88），删 png
const ff = ffmpegPath();
for (const f of fs.readdirSync(OUT).filter(f => f.endsWith('.png'))) {
  execFileSync(ff, ['-y', '-loglevel', 'error', '-i', path.join(OUT, f), '-q:v', '3', path.join(OUT, f.replace(/\.png$/, '.jpg'))]);
  fs.unlinkSync(path.join(OUT, f));
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ captured: new Date().toISOString(), note: 'highlightCss 是 CSS 像素（视口 1280×720）；图片是 2 倍像素 2560×1440', items: manifest }, null, 1));
console.log('done', manifest.length);
