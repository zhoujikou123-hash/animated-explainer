// Build dev.html (separate scripts) and dist/index.html (single inlined file for the Artifact).
import fs from 'fs'; import path from 'path'; import { ROOT, loadProject } from './lib.mjs';
const proj = loadProject();
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let shell = fs.readFileSync(path.join(ROOT, 'src/shell.html'), 'utf8');
const notes = proj.notesFile ? fs.readFileSync(path.join(ROOT, proj.notesFile), 'utf8') : (proj.notesHtml || '');
shell = shell.replaceAll('{{TITLE}}', esc(proj.title || '动画讲解'))
  .replaceAll('{{EYEBROW}}', proj.eyebrowHtml || esc(proj.eyebrow || ''))
  .replaceAll('{{LEDE}}', esc(proj.lede || ''))
  .replaceAll('{{ARIA}}', esc(proj.aria || proj.title || '动画讲解'))
  .replaceAll('{{NOTES}}', notes);
const chs = fs.readdirSync(path.join(ROOT, 'chapters')).filter(f => /^ch\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2)));
const projJs = `window.MS = { chapters: [], project: ${JSON.stringify({ width: proj.width || 1920, height: proj.height || 1080, posterT: proj.posterT, music: proj.music, musicVolume: proj.musicVolume, sfxVolume: proj.sfxVolume, voiceVolume: proj.voiceVolume })} };`;
// Real screenshots (optional): real/use/index.json + jpgs from tools/prep-real.mjs → MS.imgMeta / MS.imgSrc
const idxFile=path.join(ROOT,'real/use/index.json');
const imageIndex=fs.existsSync(idxFile)?JSON.parse(fs.readFileSync(idxFile,'utf8')):{items:[]};
const imgMeta=Object.fromEntries(imageIndex.items.map(item=>[item.id,item]));
const imgSrc=Object.fromEntries(imageIndex.items.map(item=>{
  if(!/^[a-z0-9-]+\.jpg$/.test(item.file)) throw new Error('Invalid screenshot filename');
  return [item.id,'data:image/jpeg;base64,'+fs.readFileSync(path.join(ROOT,'real/use',item.file)).toString('base64')];
}));
const imageJs=`\nwindow.MS.imgMeta=${JSON.stringify(imgMeta).replace(/</g,'\\u003c')};\nwindow.MS.imgSrc=${JSON.stringify(imgSrc)};`;
// Bilingual captions (optional): captions.en.json → MS.captionsEn
const enFile = path.join(ROOT, 'captions.en.json');
const enJs = fs.existsSync(enFile) ? `\nwindow.MS.captionsEn = ${JSON.stringify(JSON.parse(fs.readFileSync(enFile, 'utf8')))};` : '';
const voice = fs.existsSync(path.join(ROOT, 'voice/narration.js')) ? ['voice/narration.js'] : [];
const order = ['src/kit.js', 'src/audio.js', ...voice, ...chs.map(f => 'chapters/' + f), 'src/player.js'];
fs.writeFileSync(path.join(ROOT, 'dev.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
  shell.replace('<!--SCRIPTS-->', `<script>${projJs}${enJs}${imageJs}</script>\n` + order.map(f => `<script src="${f}"></script>`).join('\n')));
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const inl = shell.replace('<!--SCRIPTS-->', () => `<script>${projJs}${enJs}${imageJs}</script>\n` + order.map(f => `<script>\n${fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<\/script/g, '<\\/script')}\n</script>`).join('\n'));
// Artifact 上限 16 MiB；留余量，超 12 MB 就报错（截图缩小或降 JPEG 质量，见 prep-real.mjs）
if(Buffer.byteLength(inl)>12*1000*1000) throw new Error('dist/index.html exceeds 12 MB');
fs.writeFileSync(path.join(ROOT, 'dist/index.html'), inl);
console.log('built', chs.length, 'chapters;', (Buffer.byteLength(inl) / 1024).toFixed(0) + 'KB → dist/index.html');
