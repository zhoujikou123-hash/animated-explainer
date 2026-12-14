// Only supplied screenshots referenced by chapter code enter the single-file build.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT} from './lib.mjs';
// 输入：real/docs/manifest.json（capture-docs.mjs 生成）、real/ui/manifest.json（手工截的产品界面，可没有）。
// 只处理章节代码里以字符串出现的 id；缩到最长边 MAXPX，JPEG q:v=Q（数字越大越小越糊）。
// dist 超 12 MB 时先把 Q 调大到 7–8；别把 MAXPX 调到 1920 以下，章节里的裁切坐标按原尺寸算，缩小会报 Invalid screenshot crop。
const MAXPX=+(process.env.MAXPX||1920), Q=String(process.env.Q||6);
const man=group=>{const f=path.join(ROOT,'real',group,'manifest.json'); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')).items.filter(i=>!i.missing).map(item=>({...item,group})):[];};
const sources=['docs','ui'].flatMap(man);
const code=fs.readdirSync(path.join(ROOT,'chapters')).filter(f=>/^ch\d+\.js$/.test(f)).map(f=>fs.readFileSync(path.join(ROOT,'chapters',f),'utf8')).join('\n');
const literals=new Set([...code.matchAll(/['"]([a-z0-9-]+)['"]/g)].map(m=>m[1]));
const selected=sources.filter(item=>literals.has(item.id));
const out=path.join(ROOT,'real/use'); fs.mkdirSync(out,{recursive:true});
const entries=selected.map(item=>{
  if(!/^[a-z0-9-]+$/.test(item.id)||path.basename(item.file)!==item.file) throw new Error('Invalid screenshot path');
  const scale=Math.min(1,MAXPX/Math.max(...item.size));
  const size=item.size.map(v=>Math.round(v*scale));
  const file=item.id+'.jpg';
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',path.join(ROOT,'real',item.group,item.file),'-vf',`scale=${size[0]}:${size[1]}:flags=lanczos`,'-q:v',Q,'-frames:v','1',path.join(out,file)]);
  const factor=item.group==='docs'?2*scale:scale;
  const highlight=[...new Map((item.highlightCss||[]).map(r=>[JSON.stringify(r),r])).values()].map(r=>r.map(v=>v*factor));
  return {id:item.id,file,size,sourceSize:item.size,scale,url:item.url||'https://claude.ai',title:item.title||item.what,quote:item.quote||'',refs:item.refs||[],highlight,regions:Object.fromEntries(Object.entries(item.regions||{}).map(([key,r])=>[key,r.map(v=>v*scale)]))};
});
const keep=new Set(entries.map(e=>e.file));
for(const file of fs.readdirSync(out)) if(/^[a-z0-9-]+\.jpg$/.test(file)&&!keep.has(file)) fs.unlinkSync(path.join(out,file));
fs.writeFileSync(path.join(out,'index.json'),JSON.stringify({note:'Prepared image pixels; docs CSS multiplied by 2 then scaled. JPEG q:v='+Q+' (ffmpeg scale, lower = better).',items:entries},null,2)+'\n');
console.log(`Prepared ${entries.length} screenshots`);
