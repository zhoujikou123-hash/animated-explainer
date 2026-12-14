// node tools/shoot.mjs <query> <out.png> [viewportWidth]
//   "sheet=all" whole-film contact sheet · "sheet=3&n=16" one chapter · "ch=2&t=4.5" one frame · "" the page itself
import { launch, devUrl } from './lib.mjs';
const [q = '', out = 'shots/shot.png', width] = process.argv.slice(2);
const b = await launch();
const p = await b.newPage({ viewport: { width: +(width || 1920), height: 1080 } });
const errs = [];
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', e => errs.push(String(e)));
await p.goto(devUrl(q));
if (q) {
  await p.waitForFunction(() => window.__done, null, { timeout: 90000 });
  const el = (await p.$('#sheet')) || (await p.$('#still'));
  await el.screenshot({ path: out });
} else { await p.waitForTimeout(3000); await p.screenshot({ path: out, fullPage: true }); }
if (errs.length) console.log('ERRORS:\n' + errs.join('\n'));
console.log('saved', out);
await b.close();
