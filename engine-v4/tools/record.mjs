// node tools/record.mjs [out.mp4] [fps] [fromT] [toT] — frame-exact MP4 with offline-rendered audio.
// 音轨过限幅（真峰值约 -1.6 dB）。录完跑 node tools/mix.mjs check 看配乐够不够响；只改了声音时用 mix.mjs remux，不用重录画面。
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { ROOT, launch, devUrl, ffmpegPath, loadProject } from './lib.mjs';
const proj = loadProject();
const [outArg, fpsS = '30', fromS, toS] = process.argv.slice(2);
const out = path.resolve(ROOT, outArg || `dist/${proj.output || proj.title || 'video'}.mp4`);
const fps = +fpsS, FF = ffmpegPath();
const b = await launch();
const p = await b.newPage({ viewport: { width: proj.width || 1920, height: proj.height || 1080 } });
p.on('pageerror', e => console.log('PAGEERR', String(e)));
await p.goto(devUrl('render=1'));
await p.waitForFunction(() => window.__done, null, { timeout: 90000 });
const total = await p.evaluate(() => MS.total());
const from = fromS ? +fromS : 0, to = toS ? +toS : total;
const wavPath = path.join(ROOT, 'dist/.audio.wav');
const b64 = await p.evaluate(async () => {
  const u8 = await MS.audio.renderOffline();
  let s = ''; const CH = 0x8000;
  for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
  return btoa(s);
});
fs.mkdirSync(path.dirname(wavPath), { recursive: true });
fs.writeFileSync(wavPath, Buffer.from(b64, 'base64'));
const ff = spawn(FF, ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'mjpeg', '-i', '-',
  '-ss', String(from), '-i', wavPath, '-t', String(to - from),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-af', 'volume=0.5dB,alimiter=limit=0.74:attack=1:release=60:level=false', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'pipe'] });
let ferr = ''; ff.stderr.on('data', d => { ferr = (ferr + d).slice(-6000); });
const n = Math.round((to - from) * fps);
for (let i = 0; i < n; i++) {
  const url = await p.evaluate((T) => { MS.frame(T); return document.getElementById('render').toDataURL('image/jpeg', 0.92); }, from + i / fps);
  const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 300 === 0) console.log('frame', i, '/', n);
}
ff.stdin.end();
const code = await new Promise(r => ff.on('close', r));
fs.rmSync(wavPath, { force: true });
await b.close();
if (code) { console.log(ferr); process.exit(1); }
console.log('saved', out);
