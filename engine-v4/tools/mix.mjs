// 混音检查和换音轨（2026-12-14 Artifacts 片总结出来的）。
//   node tools/mix.mjs check          分轨渲染 配乐 / 音效 / 配音，各量一次响度，给出调音建议
//   node tools/mix.mjs remux [mp4]    只重渲音轨，换进已录好的 MP4（画面不重录），加限幅，量成片
// 目标：配音约 -16 LUFS；配乐比配音低 13–18 LU（停顿处听得见节奏、说话时不抢）；成片 -16±1 LUFS，真峰值 ≤ -1 dBTP。
// 引擎的配乐和音效原始音量很小：Artifacts 片 musicVolume 0.28 时配乐比配音低 31 LU，几乎听不见，最后用 1.77 / sfx 2.39。
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync, spawnSync } from 'child_process';
import { ROOT, launch, devUrl, ffmpegPath, loadProject } from './lib.mjs';
const [cmd = 'check', mp4Arg] = process.argv.slice(2);
const FF = ffmpegPath(), proj = loadProject();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mix-'));

function loud(file) {
  const r = spawnSync(FF, ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  const s = r.stderr.slice(r.stderr.lastIndexOf('Summary'));
  const I = +(s.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], TP = +(s.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1];
  return { I, TP };
}
async function render(page, over) {
  const b64 = await page.evaluate(async (over) => {
    const P = MS.project, keep = { ...P }; Object.assign(P, over);
    const u8 = await MS.audio.renderOffline(); Object.assign(P, keep);
    let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s);
  }, over);
  const f = path.join(tmp, Math.random().toString(36).slice(2) + '.wav'); fs.writeFileSync(f, Buffer.from(b64, 'base64')); return f;
}
const b = await launch(); const p = await b.newPage();
await p.goto(devUrl('render=1')); await p.waitForFunction(() => window.__done, null, { timeout: 90000 });
const Z = 1e-6, mv = proj.musicVolume ?? 0.28, sv = proj.sfxVolume ?? 0.6;
if (cmd === 'check') {
  const v = loud(await render(p, { musicVolume: Z, sfxVolume: Z }));
  const m = loud(await render(p, { sfxVolume: Z, voiceVolume: Z }));
  const x = loud(await render(p, { musicVolume: Z, voiceVolume: Z }));
  const all = loud(await render(p, {}));
  console.log(`配音 ${v.I} LUFS | 配乐 ${m.I} LUFS（低 ${(v.I - m.I).toFixed(1)} LU）| 音效 ${x.I} LUFS | 合成 ${all.I} LUFS，峰值 ${all.TP} dB`);
  const gap = v.I - m.I;
  if (proj.music !== false && (gap > 18 || gap < 13)) {
    const want = mv * Math.pow(10, (gap - 15) / 20);
    console.log(`建议：project.json 的 musicVolume ${mv} → ${want.toFixed(2)}（让配乐比配音低约 15 LU）`);
  } else console.log('配乐音量合适。');
  console.log('音效：稀疏的短音，LUFS 偏低正常；配乐调好后自己听一遍，嫌不明显就把 sfxVolume 乘 1.5–4。');
} else if (cmd === 'remux') {
  const mp4 = path.resolve(ROOT, mp4Arg || `dist/${proj.output || proj.title || 'video'}.mp4`);
  if (!fs.existsSync(mp4)) throw new Error('没找到 ' + mp4);
  const wav = await render(p, {});
  const old = mp4 + '.old.mp4'; fs.renameSync(mp4, old);
  // 限幅到约 -2.6 dB 采样峰值，AAC 编码后真峰值约 -1.6 dB
  execFileSync(FF, ['-v', 'error', '-y', '-i', old, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-af', 'volume=0.5dB,alimiter=limit=0.74:attack=1:release=60:level=false', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
  const r = loud(mp4); console.log(`换好音轨：${mp4}\n成片 ${r.I} LUFS，真峰值 ${r.TP} dB（旧文件留在 ${path.basename(old)}，确认后删）`);
} else console.log('用法：node tools/mix.mjs check | remux [mp4]');
await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
