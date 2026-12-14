// STYLE v3 (legacy defaults preserved): warm web scenes, deterministic Canvas primitives in design pixels.
(function () {
  const MS = window.MS = window.MS || { chapters: [] };
  const W = MS.project?.width || 1920, H = MS.project?.height || 1080;
  const C = { paper:'#FFF4E3', ink:'#49362F', card:'#FFFCF5', mustard:'#F5BC73', coral:'#EFA69A', leaf:'#91AE96', gray:'#E2D8CF', muted:'#625047', disabled:'#A3968C', coralDark:'#B55E4C', shadow:'rgba(73,54,47,.10)' };
  const FONTS = { sans:'"Noto Sans SC", sans-serif', hand:'"Noto Sans SC", sans-serif', mono:'"JetBrains Mono", monospace' };
  const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
  const lerp = (a,b,p) => a+(b-a)*p;
  const seg = (t,a,b) => clamp((t-a)/(b-a));
  const easeOut = p => 1-(1-p)**3, easeIn = p => p**3;
  const easeInOut = p => p<.5 ? 2*p*p : 1-(-2*p+2)**2/2;
  const easeOutBack = p => 1+2.70158*(p-1)**3+1.70158*(p-1)**2;
  const hash = n => { const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); };
  const boil = (t,seed=0,fps=8) => hash(Math.floor(t*fps)*13.37+seed*7.1)*2-1;
  MS.usedChars = {};
  const font = (size,family='sans',weight=700) => `${weight} ${size}px ${FONTS[family] || family}`;
  function text(ctx,s,x,y,o={}) {
    const family=o.font || 'sans';
    MS.usedChars[family] ||= new Set();
    for(const ch of String(s)) MS.usedChars[family].add(ch);
    ctx.save(); ctx.font=font(o.size||40,family,o.weight||700);
    ctx.fillStyle=o.color||C.ink; ctx.textAlign=o.align||'center'; ctx.textBaseline=o.baseline||'middle';
    ctx.globalAlpha*=o.alpha ?? 1; ctx.fillText(s,x,y); ctx.restore();
  }
  function measure(ctx,s,o={}) { ctx.save(); ctx.font=font(o.size||40,o.font||'sans',o.weight||700); const w=ctx.measureText(s).width; ctx.restore(); return w; }
  function at(ctx,x,y,o,fn) { ctx.save(); ctx.translate(x,y); ctx.rotate(o.rot||0); ctx.scale(o.sx??o.s??1,o.sy??o.s??1); ctx.globalAlpha*=clamp(o.alpha??1); fn(ctx); ctx.restore(); }
  function rr(ctx,x,y,w,h,r=32) { ctx.beginPath(); ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2)); }
  function paper(ctx,path,fill,o={}) {
    ctx.save(); ctx.lineJoin='round'; ctx.lineCap='round'; path(ctx);
    if(o.shadow!==false) { ctx.shadowColor=C.shadow; ctx.shadowBlur=12; ctx.shadowOffsetY=8; }
    ctx.fillStyle=fill; ctx.fill(); ctx.shadowColor='transparent';
    if(o.edge!==false) { ctx.strokeStyle=o.edgeColor||C.ink; ctx.lineWidth=o.edgeW??5; ctx.stroke(); }
    ctx.restore();
  }
  const rect = (ctx,x,y,w,h,fill,o={}) => paper(ctx,c=>rr(c,x,y,w,h,o.r??32),fill,o);
  const ellipse = (ctx,x,y,rx,ry,fill,o={}) => paper(ctx,c=>{ c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); },fill,o);
  const circle = (ctx,x,y,r,fill,o={}) => ellipse(ctx,x,y,r,r,fill,o);
  function line(ctx,pts,o={}) {
    ctx.save(); ctx.strokeStyle=o.color||C.ink; ctx.lineWidth=o.w||5; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    if(o.curve&&pts.length===3) ctx.quadraticCurveTo(...pts[1],...pts[2]); else pts.slice(1).forEach(p=>ctx.lineTo(...p));
    ctx.stroke(); ctx.restore();
  }
  function card(ctx,x,y,w,h,label,o={}) { rect(ctx,x-w/2,y-h/2,w,h,o.fill||C.card,{r:28}); if(label) text(ctx,label,x,y,{size:o.size||60}); }
  // Reserve the entire pose (including raised hands and a small lean), plus a gap.
  // Window bounds and the foot anchor use the same design coordinate space.
  function belowWindow(bounds,x,y,s=1,gap=24) {
    return {x,y,s:Math.max(0,Math.min(s,(y-bounds.y-bounds.h-gap)/270))};
  }
  function person(ctx,x,y,s=1,o={}) {
    if(o.below) s=belowWindow(o.below,x,y,s,o.gap??24).s;
    const phase=(o.t??0)+(o.seed??0)*.73;
    const breath=o.alive ? .006*Math.sin(phase*1.8) : 0;
    const blink=o.alive && ((phase%4.1+4.1)%4.1)<.14;
    at(ctx,x,y,{sx:s*(o.facing||1),sy:s*(1+(o.bounce||0)+breath),rot:o.lean||0,alpha:o.background?.42:1},c=>{
      const fill=o.friend?C.coral:(o.fill||C.mustard), mood=o.mood||'serious';
      if(!o.background) ellipse(c,0,-2,68,10,C.shadow,{edge:false,shadow:false});
      [-30,30].forEach(xx=>{ line(c,[[xx,-49],[xx,-18]],{w:16}); ellipse(c,xx,-12,21,12,C.card,{shadow:false}); });
      rect(c,-62,-148,124,108,fill,{r:36,shadow:false});
      line(c,[[-23,-135],[0,-118],[23,-135]],{curve:true,w:4});
      rect(c,-29,-86,58,28,fill,{r:12,shadow:false,edgeW:3});
      if(o.hair) [-1,1].forEach(side=>{
        line(c,[[side*13,-124],[side*15,-101]],{w:3,color:C.card});
        circle(c,side*15,-101,3,C.ink,{edge:false,shadow:false});
      });
      const pose=o.pose||'rest';
      [-1,1].forEach(side=>{
        let ex=side*60,ey=-92;
        if(pose==='cheeks') {ex=side*45;ey=-178;}
        if(side===1&&['wave','point','count'].includes(pose)) {ex=pose==='point'?115:85;ey=pose==='point'?-150:-205;}
        if(pose==='look'&&side===1) {ex=48;ey=-165;}
        if(pose==='screen'&&side===1) {ex=98;ey=-215;}
        if(pose==='invite') {ex=side*96;ey=-113;}
        if(pose==='wave'&&side===1) ex+=(o.arm||0)*10;
        if(pose==='point'&&side===1) ex-=6*(1-(o.arm??1));
        // The elbow bows outward before the forearm rises; never a straight rod.
        const elbowX=side*(ey<-150?102:85), elbowY=ey<-150?-111:-100;
        const armPath=[[side*53,-126],[elbowX,elbowY],[ex,ey]];
        line(c,armPath,{curve:true,w:18,color:C.ink});
        line(c,armPath,{curve:true,w:10,color:fill});
        if(o.hair) line(c,[[ex-7,ey+10],[ex+7,ey+10]],{w:4,color:C.card});
        ellipse(c,ex,ey,11,9,fill,{shadow:false,edgeW:4});
        if(pose==='count'&&side===1) {
          for(let i=0;i<4;i++) line(c,[[ex-8+i*6,ey-3],[ex-9+i*6,ey-22-i%2*3]],{w:4});
          line(c,[[ex+10,ey],[ex+20-8*(o.arm||0),ey-13+12*(o.arm||0)]],{w:4});
        }
      });
      at(c,0,-194,{rot:o.nod||0},g=>{
        ellipse(g,0,0,56,50,C.card,{shadow:false});
        if(o.hair==='bun') circle(g,28,-53,19,C.ink,{shadow:false,edge:false});
        if(o.hair==='pigtails') [-1,1].forEach(side=>ellipse(g,side*52,-26,15,25,C.ink,{shadow:false,edge:false}));
        if(['tuft','bun','pigtails'].includes(o.hair)) paper(g,p=>{
          p.beginPath();p.moveTo(-44,-30);p.quadraticCurveTo(-25,-62,8,-49);
          p.quadraticCurveTo(35,-51,46,-29);p.lineTo(19,-34);p.lineTo(7,-25);
          p.lineTo(-5,-38);p.lineTo(-21,-27);p.lineTo(-23,-39);p.closePath();
        },C.ink,{edge:false,shadow:false});
        if(o.hair==='cap') rect(g,-48,-51,96,19,fill,{r:8,shadow:false,edgeW:3});
        if(o.accessory==='glasses') [-22,22].forEach(xx=>circle(g,xx,-7,14,C.card,{shadow:false,edgeW:3}));
        [-22,22].forEach(xx=>{
          if(blink) line(g,[[xx-5,-7],[xx+5,-7]],{w:3});
          else if(mood==='happy'||mood==='invite') line(g,[[xx-5,-6],[xx,-12],[xx+5,-6]],{curve:true,w:4});
          else ellipse(g,xx+(o.gazeX||0),-7+(o.gazeY||0),4.5,6.5,C.ink,{edge:false,shadow:false});
          const by=mood==='expect'?-30:(mood==='confused'&&xx<0?-31:-25);
          line(g,[[xx-9,by],[xx+9,by+(mood==='confused'?3:0)]],{w:4});
          ellipse(g,xx*1.55,16,8.5,4.5,'rgba(239,166,154,.45)',{edge:false,shadow:false});
        });
        if(mood==='expect') ellipse(g,0,22,6,8,C.ink,{edge:false,shadow:false});
        else if(mood==='happy'||mood==='invite') line(g,[[-12,19],[0,33],[12,19]],{curve:true,w:4});
        else line(g,[[-10,23],[10,mood==='confused'?19:23]],{w:4});
      });
    });
  }
  function cursor(ctx,x,y,s=1) { at(ctx,x,y,{s},c=>paper(c,p=>{p.beginPath();p.moveTo(0,0);p.lineTo(0,37);p.lineTo(11,27);p.lineTo(20,43);p.lineTo(29,38);p.lineTo(20,23);p.lineTo(35,21);p.closePath();},C.card,{edgeW:4,shadow:false})); }
  function lock(ctx,x,y,s=1) { at(ctx,x,y,{s},c=>{ c.save();c.strokeStyle=C.ink;c.lineWidth=6;c.beginPath();c.moveTo(-21,-10);c.lineTo(-21,-29);c.ellipse(0,-29,21,21,0,Math.PI,0);c.lineTo(21,-10);c.stroke();c.restore();rect(c,-34,-15,68,54,C.mustard,{r:16,shadow:false,edgeW:6});circle(c,0,7,5,C.ink,{shadow:false,edge:false});line(c,[[0,9],[0,20]],{w:5}); }); }
  function link(ctx,x,y,s=1) { at(ctx,x,y,{s,rot:-.5},c=>{rect(c,-38,-15,48,30,C.card,{r:15,shadow:false,edgeW:5});rect(c,-8,-15,48,30,C.card,{r:15,shadow:false,edgeW:5});line(c,[[-13,0],[13,0]],{w:5});}); }
  function pageContent(ctx,x,y,w,h,progress=1,chart=0,o={}) {
    const p=clamp(progress), flat={shadow:false,edge:false,r:12};
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h*p);ctx.clip();
    if(o.rich) { richPage(ctx,x,y,w,h,chart,o.layout||'dashboard'); ctx.restore(); return; }
    // Distinct title, small document icon, action arrow, and chart baseline.
    rect(ctx,x,y,w*.055,h*.12,C.leaf,{...flat,r:6});
    line(ctx,[[x+w*.014,y+h*.04],[x+w*.04,y+h*.04]],{w:Math.max(2,w*.003),color:C.card});
    rect(ctx,x+w*.075,y,w*.465,h*.11,C.ink,flat);
    rect(ctx,x,y+h*.22,w*.47,h*.055,C.gray,flat);
    rect(ctx,x,y+h*.34,w*.39,h*.055,C.gray,flat);
    rect(ctx,x,y+h*.64,w*.25,h*.18,C.mustard,{...flat,r:20});
    line(ctx,[[x+w*.06,y+h*.73],[x+w*.18,y+h*.73]],{w:Math.max(2,w*.004)});
    line(ctx,[[x+w*.15,y+h*.69],[x+w*.18,y+h*.73],[x+w*.15,y+h*.77]],{w:Math.max(2,w*.004)});
    rect(ctx,x,y+h*.92,w*.11,h*.035,C.leaf,flat);
    rect(ctx,x+w*.14,y+h*.92,w*.17,h*.035,C.gray,flat);
    rect(ctx,x+w*.61,y,w*.39,h*.88,C.paper,{...flat,r:24});
    const bx=x+w*.66, by=y+h*.7;
    line(ctx,[[bx-w*.01,by+h*.04],[x+w*.94,by+h*.04]],{w:Math.max(2,w*.003),color:C.gray});
    [0,1,2].forEach(i=>rect(ctx,bx+i*w*.095,by-h*(.2+i*.1+chart*(i===1?.14:.04)),w*.06,h*(.2+i*.1+chart*(i===1?.14:.04)),i===1?C.coral:C.leaf,{...flat,r:9}));
    ctx.restore();
  }
  function browser(ctx,x,y,w,h,o={}) {
    rect(ctx,x,y,w,h,C.card,{r:36,edgeW:6});
    rect(ctx,x+24,y+22,w-48,60,C.paper,{r:22,shadow:false,edge:false});
    if(o.address) text(ctx,o.address,x+w/2,y+52,{size:Math.min(44,w*.055),font:'mono',weight:500});
    else line(ctx,[[x+53,y+52],[x+w*.4,y+52]],{w:10,color:C.gray});
    if(o.locked) lock(ctx,x+w/2,y+h*.58,1.5);
    else {
      const titleSpace=o.label?80:0;
      pageContent(ctx,x+48,y+116+titleSpace,w-96,h-155-titleSpace,o.progress??1,o.chart??0,{rich:o.rich,layout:o.layout});
    }
    if(o.label) text(ctx,o.label,x+48,y+126,{size:60,align:'left'});
    if(o.share) {rect(ctx,x+w-246,y+96,214,88,o.sharePressed?C.ink:C.mustard,{r:22,shadow:false,edgeW:4});text(ctx,'分享',x+w-139,y+140,{size:52,color:o.sharePressed?C.mustard:C.ink});}
  }
  function workWindow(ctx,x,y,w,h,o={}) {
    rect(ctx,x,y,w,h,C.card,{r:32});
    if(o.label) text(ctx,o.label,x+30,y+40,{size:42,align:'left'});
    const p=clamp(o.progress??1), rows=o.rows||4;
    const spacing=Math.min(48,(h-135)/Math.max(1,rows-1));
    const active=Math.min(rows-1,Math.floor(p*rows));
    for(let i=0;i<rows;i++) {
      const amount=clamp(p*rows-i), yy=y+96+i*spacing;
      if(amount>0) line(ctx,[[x+32,yy],[x+32+(w-85)*(i%2?.72:1)*amount,yy]],{w:10,color:i===rows-1?C.leaf:C.gray});
    }
    if(o.cursor!==false) {
      const amount=clamp(p*rows-active), xx=x+32+(w-85)*(active%2?.72:1)*amount;
      line(ctx,[[xx,y+82+active*spacing],[xx,y+110+active*spacing]],{w:4,color:C.ink});
      cursor(ctx,xx+9,y+101+active*spacing,o.cursorScale||.8);
    }
  }

  // v3 coordinates: ALL new helpers use 1920x1080 design pixels; callers scale once.
  // person(...,{alive:true,t,seed,hair:'tuft'|'cap',accessory:'glasses'}) opts into idle life.
  // person(...,{background:true}) also removes foot shadow and lowers opacity to .42.
  // browser(...,{rich:true,layout:'dashboard'|'landscape'|'cards'|'donut'}) or
  // pageContent(...,progress,chart,{rich:true,layout}) preserves reveal clipping and old defaults.
  function richPage(ctx,x,y,w,h,chart,layout) {
    at(ctx,x,y,{sx:w/1000,sy:h/400},c=>{
      const f={edge:false,shadow:false,r:12};
      rect(c,0,0,510,128,C.paper,f);
      circle(c,447,32,19,C.mustard,f);
      paper(c,g=>{g.beginPath();g.moveTo(0,128);g.lineTo(126,25);g.lineTo(250,128);g.lineTo(352,52);g.lineTo(510,128);g.closePath();},'#BCD0BB',f);
      ellipse(c,91,28,42,12,C.card,f);
      [C.coral,C.mustard,C.leaf].forEach((color,i)=>circle(c,22+i*32,158,17,color,f));
      line(c,[[134,157],[416,157]],{w:13,color:C.ink});
      [0,1,2].forEach(i=>{
        rect(c,i*175,195,158,91,[C.paper,'#F8E1D6','#E6EDDE'][i],f);
        circle(c,i*175+29,222,12,[C.mustard,C.coral,C.leaf][i],f);
        line(c,[[i*175+18,258],[i*175+123,258]],{w:7,color:C.gray});
      });
      rect(c,0,320,248,62,C.mustard,f);
      line(c,[[55,351],[177,351]],{w:4});line(c,[[151,338],[177,351],[151,364]],{w:4});
      rect(c,600,0,400,382,C.paper,f);
      if(layout==='donut') {
        circle(c,800,150,92,C.leaf,f);circle(c,800,150,52,C.paper,f);
        [C.leaf,C.coral,C.mustard].forEach((color,i)=>{circle(c,650,280+i*28,8,color,f);line(c,[[678,280+i*28],[909-i*32,280+i*28]],{w:8,color:C.gray});});
      } else if(layout==='cards') {
        for(let i=0;i<4;i++) {rect(c,622+(i%2)*185,24+Math.floor(i/2)*170,166,145,i%2?'#F8E1D6':'#E6EDDE',f);circle(c,705+(i%2)*185,76+Math.floor(i/2)*170,26,C.card,f);}
      } else {
        if(layout==='landscape') {circle(c,910,56,23,C.mustard,f);ellipse(c,700,55,48,14,C.card,f);}
        [0,1,2].forEach(i=>rect(c,648+i*104,304-(90+i*45+chart*(i===1?56:16)),64,90+i*45+chart*(i===1?56:16),i===1?C.coral:C.leaf,f));
        line(c,[[630,320],[972,320]],{w:3,color:C.gray});
        line(c,[[652,118],[754,80],[860,98],[948,40]],{w:5,color:'#CBB39F'});
        [[652,118],[754,80],[860,98],[948,40]].forEach(([a,b])=>circle(c,a,b,6,C.card,f));
      }
    });
  }
  const BG={line:C.disabled,green:C.leaf,pink:C.coral,blue:C.gray};
  const soft={shadow:false,edgeW:4,edgeColor:BG.line,r:12};
  // room(ctx,t,{variant,windowSide:'left'|'right'|false,cabinetX=620,floorPlant=true}). FIRST layer.
  // Fixed decoration stays at margins/top, floor at y=826. Clip guarantees subtitle safety.
  // No canvas cache: ~150 simple paths, also identical commands in cold/warm renders.
  function room(ctx,t,o={}) {
    const v=o.variant||'living';
    ctx.save();ctx.beginPath();ctx.rect(0,0,1920,880);ctx.clip();
    const wall=v==='meeting'?C.card:v==='desk'?C.gray:C.paper;
    const panel=v==='living'?C.leaf:v==='desk'?C.mustard:v==='cafe'?C.coral:C.gray;
    rect(ctx,0,0,1920,827,wall,{edge:false,shadow:false,r:0});
    rect(ctx,0,560,1920,267,panel,{edge:false,shadow:false,r:0});
    for(let x=24;x<1920;x+=v==='meeting'?320:96)
      line(ctx,[[x,578],[x,812]],{w:3,color:BG.line});
    line(ctx,[[0,561],[1920,561]],{w:8,color:BG.line});
    line(ctx,[[0,574],[1920,574]],{w:4,color:C.paper});
    // Each room has a distinct silhouette; the upper-right text area stays empty.
    if(v==='cafe') {
      rect(ctx,460,0,1050,75,C.card,{...soft,r:0});
      for(let i=0;i<14;i++) rect(ctx,460+i*75,0,75,88,i%2?C.card:C.mustard,{edge:false,shadow:false,r:0});
      for(let i=0;i<14;i++) ellipse(ctx,497.5+i*75,88,37.5,15,i%2?C.card:C.mustard,{edge:false,shadow:false});
      line(ctx,[[460,0],[460,88]],{w:3,color:BG.line});
    }
    if(v==='desk') {
      rect(ctx,650,28,540,108,C.mustard,soft);
      [[685,45],[850,55],[1020,40]].forEach(([x,y])=>{
        rect(ctx,x,y,100,65,C.card,{...soft,r:4});circle(ctx,x+50,y+9,5,C.coral,{edge:false,shadow:false});
      });
      // Small task lamp, entirely above the presentation area.
      ellipse(ctx,1340,131,64,7,C.leaf,soft);
      line(ctx,[[1340,126],[1358,67],[1305,37]],{w:7,color:BG.line});
      circle(ctx,1284,71,12,C.mustard,{edge:false,shadow:false});
      paper(ctx,g=>{g.beginPath();g.moveTo(1285,30);g.lineTo(1316,43);g.lineTo(1310,77);g.lineTo(1256,57);g.closePath();},C.leaf,soft);
    }
    if(v==='meeting') {
      rect(ctx,650,20,760,80,C.gray,{...soft,r:7});
      rect(ctx,662,30,736,60,C.card,{edge:false,shadow:false,r:3});
      // Marker sketches are shapes only; the tray makes this a wall whiteboard.
      ellipse(ctx,755,60,27,18,C.card,{...soft,edgeColor:C.coral});
      line(ctx,[[811,60],[907,60]],{w:5,color:C.leaf});
      line(ctx,[[891,48],[907,60],[891,72]],{w:5,color:C.leaf});
      line(ctx,[[970,65],[997,39],[1024,65]],{curve:true,w:5,color:C.mustard});
      line(ctx,[[1024,65],[1051,83],[1078,55]],{curve:true,w:5,color:C.mustard});
      rect(ctx,676,100,708,13,C.gray,{...soft,r:3});
      [C.coral,C.leaf,C.mustard].forEach((color,i)=>{
        line(ctx,[[1160+i*65,97],[1202+i*65,97]],{w:7,color});
        line(ctx,[[1196+i*65,97],[1202+i*65,97]],{w:7,color:BG.line});
      });
    }
    if(o.windowSide!==false) at(ctx,o.windowSide==='right'?1500:0,0,{},c=>{
    rect(c,42,195,294,300,BG.blue,soft);
    c.save();c.beginPath();c.rect(50,203,278,284);c.clip();
    for(let i=0;i<3;i++) { const x=-80+(((t*5+i*165)%500+500)%500);ellipse(c,x,244+i*74,49,12,C.card,{edge:false,shadow:false});ellipse(c,x+15,235+i*74,25,17,C.card,{edge:false,shadow:false}); }
    c.restore();
    line(c,[[189,198],[189,490]],{w:3,color:BG.line});line(c,[[45,345],[333,345]],{w:3,color:BG.line});
    rect(c,26,490,328,15,C.paper,soft);
    });
    if(v==='living') {
      line(ctx,[[650,123],[1430,123]],{w:5,color:BG.line});
      for(let i=0;i<9;i++) rect(ctx,680+i*26,66-(i%3)*10,20,54+(i%3)*10,[C.leaf,C.coral,C.mustard][i%3],{...soft,r:3});
      rect(ctx,1020,40,104,73,C.card,soft);
      circle(ctx,1048,62,12,C.coral,{edge:false,shadow:false});
      line(ctx,[[1034,99],[1063,77],[1109,99]],{w:9,color:C.leaf});
      plant(ctx,1320,120,.65,{background:true});
      // Low sofa stays at the outer edge, clear of the content windows.
      rect(ctx,1765,648,145,151,C.coral,{...soft,r:28});
      rect(ctx,1765,748,145,43,C.paper,{...soft,r:18});
      [1765,1880].forEach(x=>rect(ctx,x,710,30,93,C.coral,soft));
      [1780,1884].forEach(x=>line(ctx,[[x,805],[x,821]],{w:6,color:BG.line}));
    }
    // No ceiling fixture: its cable would cross the hint/title reservation.
    rect(ctx,0,827,1920,53,C.paper,{edge:false,shadow:false,r:0});
    line(ctx,[[0,827],[1920,827]],{w:3,color:BG.line});
    if(v==='living') ellipse(ctx,1160,851,360,22,C.gray,{edge:false,shadow:false});
    if(v==='living') {
      const x=o.cabinetX??620;
      [x+22,x+368].forEach(xx=>rect(ctx,xx,832,20,46,BG.line,{edge:false,shadow:false,r:4}));
      line(ctx,[[x+32,862],[x+378,862]],{w:6,color:BG.line});
      rect(ctx,x-12,832,434,12,BG.pink,{...soft,r:4});
    }
    if(v==='desk') {line(ctx,[[390,791],[1450,791]],{w:5,color:BG.line});line(ctx,[[435,791],[435,875]],{w:4,color:BG.line});}
    if(v==='cafe') {
      ellipse(ctx,780,860,61,11,'#718F79',soft);
      rect(ctx,769,800,22,58,'#718F79',{...soft,r:5});
      ellipse(ctx,780,803,170,18,'#718F79',soft);
      rect(ctx,610,790,340,13,'#718F79',{edge:false,shadow:false,r:0});
      ellipse(ctx,780,790,170,18,'#BCD0BB',soft);
    }
    if(v==='meeting') {rect(ctx,500,770,890,52,BG.blue,soft);[570,970,1290].forEach(x=>line(ctx,[[x,823],[x,875]],{w:3,color:BG.line}));}
    if(o.floorPlant!==false) plant(ctx,91,813,.95,{background:true});
    ctx.restore();
  }
  // plant(ctx,x,y,s,{background:true}): bottom-of-pot anchor; margin/shelf decoration.
  function plant(ctx,x,y,s=1,o={}) {
    at(ctx,x,y,{s},c=>{const st=o.background?soft:{shadow:false,edgeW:3};const green=o.background?BG.green:C.leaf;
      [-1,1].forEach(side=>{line(c,[[0,-22],[side*25,-100]],{w:3,color:o.background?BG.line:C.leaf});for(let i=0;i<3;i++) ellipse(c,side*(12+i*6),-45-i*23,20,9,green,{edge:false,shadow:false});});
      rect(c,-28,-34,56,34,o.background?BG.pink:C.coral,{...st,r:9});});
  }
  // deskProps(ctx,t,x,y,s=1): bottom anchor; mug steam, note, headphones, no lettering.
  // Reserve x..x+260*s and y-100*s..y. Place outside faces/window controls.
  function deskProps(ctx,t,x,y,s=1,o={}) {
    // Include steam, stroke and headphone bounds. Hide the whole set on overlap.
    const box={x:x-4*s,y:y-120*s,w:264*s,h:124*s};
    if((o.avoid||[]).some(r=>box.x<r.x+r.w&&box.x+box.w>r.x&&box.y<r.y+r.h&&box.y+box.h>r.y)) return;
    at(ctx,x,y,{s},c=>{
      ellipse(c,58,-33,13,14,C.paper,soft);rect(c,0,-60,52,57,BG.pink,soft);
      for(let i=0;i<2;i++) {const p=((t*.28+i*.5)%1+1)%1;at(c,13+i*22,-65-p*32,{alpha:(1-p)*.6},g=>line(g,[[0,0],[8,-9],[0,-19]],{curve:true,w:3,color:BG.line}));}
      rect(c,88,-30,65,30,C.paper,{...soft,r:3});line(c,[[101,-20],[135,-20]],{w:3,color:BG.line});
      c.save();c.beginPath();c.arc(216,-28,29,Math.PI,0);c.strokeStyle=BG.line;c.lineWidth=7;c.stroke();c.restore();rect(c,183,-30,16,30,BG.green,soft);rect(c,238,-30,16,30,BG.green,soft);
    });
  }
  // pet(ctx,t,x,y,s=1,{reactAt}): original round oatmeal cat, bottom anchor.
  // Floor/table companion; reactAt accepts one time or an array. Each hop lasts .8s.
  function pet(ctx,t,x,y,s=1,o={}) {
    const events=Array.isArray(o.reactAt)?o.reactAt:[o.reactAt??-10];
    const response=Math.max(0,...events.map(start=>Math.sin(Math.PI*seg(t,start,start+.8))));
    const pose=o.pose||'sit';
    if(o.perch==='cabinet') {
      rect(ctx,x-65*s,y,150*s,70*s,C.mustard,soft);
      line(ctx,[[x-52*s,y+14*s],[x+72*s,y+14*s]],{w:3,color:BG.line});
    }
    at(ctx,x,y-response*19,{sx:s*(o.facing||1),sy:s},c=>{
      const lying=pose==='lie',stretch=pose==='stretch';
      line(c,[[35,-19],[85,-25],[68+8*Math.sin(t*1.2),stretch?-85:-66]],{curve:true,w:10,color:BG.line});
      ellipse(c,0,lying?-19:stretch?-32:-34,lying?58:stretch?54:38,lying?18:stretch?23:36,C.mustard,soft);
      if(stretch) line(c,[[-28,-26],[-61,-6],[-79,-6]],{w:12,color:C.mustard});
      at(c,stretch?-58:lying?-36:-16,lying?-32:stretch?-37:-69-response*4,{rot:.05*Math.sin(t*.8)+response*.12},g=>{
        paper(g,p=>{p.beginPath();p.moveTo(-30,5);p.lineTo(-29,-33);p.lineTo(-10,-18);p.lineTo(15,-19);p.lineTo(32,-34);p.lineTo(33,4);p.closePath();},C.mustard,soft);
        ellipse(g,1,1,33,24,C.mustard,soft);
        [-12,13].forEach(xx=>lying?line(g,[[xx-4,0],[xx,3],[xx+4,0]],{w:3,color:C.ink}):ellipse(g,xx,-1-response*3,3.5,5,C.ink,{edge:false,shadow:false}));
        circle(g,1,7,3,C.coralDark,{edge:false,shadow:false});
        [-1,1].forEach(side=>line(g,[[side*18,10],[side*35,7]],{w:2,color:BG.line}));
        line(g,[[-2,10],[3,13],[8,10]],{w:2,color:C.disabled});
      });
      (stretch?[-70,27]:[-24,3]).forEach(xx=>ellipse(c,xx,-5,13,6,C.paper,soft));
    });
  }
  // reaction(ctx,x,y,kind,age,{s=1,duration=.8}): centered PATH icon, age=t-eventTime.
  // kind heart/drop/bulb/note/spark; one at a time, placed above/aside face, never text.
  function reaction(ctx,x,y,kind,age,o={}) {
    const d=o.duration??.8;if(age<0||age>=d)return;
    at(ctx,x,y-12*age/d,{s:o.s??1,alpha:Math.min(1,age/.08,(d-age)/.12)},c=>{
      if(kind==='heart') paper(c,g=>{g.beginPath();g.moveTo(0,20);g.bezierCurveTo(-52,-9,-15,-39,0,-15);g.bezierCurveTo(15,-39,52,-9,0,20);},C.coral,{shadow:false,edgeW:3});
      else if(kind==='drop') paper(c,g=>{g.beginPath();g.moveTo(0,-25);g.bezierCurveTo(-39,20,28,37,0,-25);},'#B9CED0',{shadow:false,edgeW:3});
      else if(kind==='bulb') {circle(c,0,-8,20,C.mustard,{shadow:false,edgeW:3});line(c,[[-9,13],[-9,25],[9,25],[9,13]],{w:3});}
      else if(kind==='note') {line(c,[[0,13],[0,-23],[22,-28],[22,7]],{w:4});ellipse(c,-7,15,9,6,C.leaf,{shadow:false,edge:false});ellipse(c,15,9,9,6,C.leaf,{shadow:false,edge:false});}
      else paper(c,g=>{g.beginPath();[[0,-26],[7,-7],[26,0],[7,7],[0,26],[-7,7],[-26,0],[-7,-7]].forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();},C.mustard,{shadow:false,edgeW:3});
    });
  }
  // celebrate(ctx,t,{at,x,y,seed=0,duration=.8,count=14,rx=120,ry=120}): clipped ellipse burst.
  // Only confirmed publishing/sharing/merge success; NEVER limits/privacy/capacity.
  function celebrate(ctx,t,o={}) {
    const age=t-o.at,d=Math.min(1,Math.max(.6,o.duration??.8));if(age<0||age>=d)return;
    ctx.save();ctx.beginPath();ctx.rect(0,0,1920,880);ctx.clip();
    const p=age/d;
    const count=o.count??14,rx=o.rx??120,ry=o.ry??120;
    for(let i=0;i<count;i++) {
      const a=(i/count+hash(i+(o.seed??0))*.025)*Math.PI*2;
      const spread=(.72+.28*easeOut(p))*(.9+hash(i+80)*.1);
      at(ctx,o.x+Math.cos(a)*rx*spread,o.y+Math.sin(a)*ry*spread+p*p*18,
        {rot:a+p*2,alpha:Math.min(1,age/.06,(d-age)/.18)},
        c=>rect(c,-5,-10,10,20,['#E99A35','#E27F70','#6C9E7C','#D8AF4C'][i%4],{r:2,edge:false,shadow:false}));
    }
    ctx.restore();
  }
  // crowd(ctx,t,x,y,{count=4,s=.45,spacing=95,reactAt}): foot baseline, 3..6 representatives.
  // Group/team scenes only; count is illustrative. Draw BEFORE main actors and windows.
  function crowd(ctx,t,x,y,o={}) {
    const n=Math.min(6,Math.max(3,o.count??4));
    for(let i=0;i<n;i++) person(ctx,x+i*(o.spacing??95),y,o.s??.45,{background:true,alive:true,t,seed:i+3,fill:[C.leaf,C.coral,C.mustard][i%3],hair:['tuft','bun','pigtails','cap'][i%4],accessory:i%3===0?'glasses':undefined,mood:'happy',pose:'rest'});
    if(o.reactAt!==undefined)reaction(ctx,x+(n-1)*(o.spacing??95)/2,y-285*(o.s??.45),'heart',t-o.reactAt,{s:.6});
  }

  // Screenshot rectangles use prepared image pixels. All movement is a function of t.
  // Pure, explicit source introduction: no seen-source cache or previous frame.
  function shotView(id,o) {
    const elapsed=o.elapsed??0, hold=clamp(o.headHold??.8,.6,1);
    const duration=Math.max(.01,o.zoomDuration??.45);
    const introducing=o.head&&elapsed<hold+duration;
    const active=introducing?o.head.id:id, meta=MS.imgMeta?.[active];
    if(!meta) throw new Error('Unknown screenshot: '+active);
    const a=introducing?(o.head.src||[0,0,...meta.size]):(o.src||[0,0,...meta.size]);
    const b=introducing?o.head.to:(o.to||a);
    if(!b) throw new Error('head.to must match the final quote crop: '+id);
    const p=easeInOut(introducing?seg(elapsed,hold,hold+duration):clamp(o.t??0));
    return {active,meta,crop:a.map((v,i)=>lerp(v,b[i],p)),introducing,zoom:p};
  }
  function shotMarks(ctx,marks,box,o) {
    const [x,y,w,h]=box, dim=clamp(o.dim??0,0,.15);
    if(dim&&marks.length) {
      ctx.save();
      // Intersect complements, so overlapping highlights never become dim holes.
      marks.forEach(mark=>{ctx.beginPath();ctx.rect(x,y,w,h);ctx.rect(...mark);ctx.clip('evenodd');});
      ctx.fillStyle=`rgba(0,0,0,${dim})`;ctx.fillRect(x,y,w,h);ctx.restore();
    }
    if(!marks.length) return;
    const left=Math.min(...marks.map(r=>r[0])), right=Math.max(...marks.map(r=>r[0]+r[2]));
    const progress=o.highlightTime===undefined?1:clamp(o.highlightTime/clamp(o.highlightDuration??.3,.01,.4));
    ctx.save();ctx.beginPath();ctx.rect(left,y,(right-left)*progress,h);ctx.clip();
    ctx.globalCompositeOperation='multiply';ctx.globalAlpha*=.7;ctx.fillStyle='#FFE45C';
    ctx.beginPath();marks.forEach(mark=>ctx.rect(...mark));ctx.fill();ctx.restore();
  }
  function shotFade(ctx,box,fade,bg) {
    const [x,y,w,h]=box;
    const edges=typeof fade==='number'?[fade,fade]:(fade||[0,0]);
    edges.forEach((amount,i)=>{
      if(!amount) return;
      const size=Math.min(h/2,clamp(amount,40,60)), edge=i?y+h:y, inner=edge+(i?-size:size);
      const g=ctx.createLinearGradient(0,edge,0,inner);
      g.addColorStop(0,bg);g.addColorStop(1,bg+'00');
      ctx.fillStyle=g;ctx.fillRect(x,Math.min(edge,inner),w,size);
    });
  }
  function shot(ctx,id,o={}) {
    const {active,meta,crop,introducing,zoom}=shotView(id,o);
    const {x=320,y=180,w=1440,h=560,radius=24,label='',background='#FFFFFF'}=o;
    const [sx,sy,sw,sh]=crop;
    if(!crop.every(Number.isFinite)||sw<=0||sh<=0||sx<0||sy<0||sx+sw>meta.size[0]+.01||sy+sh>meta.size[1]+.01) throw new Error('Invalid screenshot crop: '+active);
    // Fit the CARD to the image, not an image inside a padded card. Never stretch.
    const scale=Math.min(w/sw,h/sh), dw=sw*scale, dh=sh*scale;
    const dx=x+(w-dw)/2, dy=y+(h-dh)/2, box=[dx,dy,dw,dh];
    rect(ctx,...box,background,{r:radius,edgeW:2});
    ctx.save();rr(ctx,...box,radius);ctx.clip();
    if(!MS.img?.[active]) throw new Error('Screenshot not decoded: '+active);
    ctx.drawImage(MS.img[active],sx,sy,sw,sh,...box);
    const marks=(introducing?[]:(o.highlight??meta.highlight??[])).map(([hx,hy,hw,hh])=>{
      const l=Math.max(sx,hx), top=Math.max(sy,hy), right=Math.min(sx+sw,hx+hw), bot=Math.min(sy+sh,hy+hh);
      return [dx+(l-sx)*scale,dy+(top-sy)*scale,Math.max(0,right-l)*scale,Math.max(0,bot-top)*scale];
    }).filter(r=>r[2]>0&&r[3]>0);
    shotMarks(ctx,marks,box,o);
    if(introducing) {
      ctx.save();ctx.globalAlpha*=Math.sin(Math.PI*zoom);
      shotFade(ctx,box,[50,0],background);ctx.restore();
      ctx.save();ctx.globalAlpha*=Math.max(1-zoom,Math.sin(Math.PI*zoom));
      shotFade(ctx,box,[0,50],background);ctx.restore();
    } else shotFade(ctx,box,o.fade,background);
    ctx.restore();
    ctx.save();rr(ctx,...box,radius);ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.stroke();ctx.restore();
    if(label) {
      const lw=measure(ctx,label,{size:32,weight:700})+32;
      rect(ctx,x,y-58,lw,46,C.paper,{r:14,edgeW:2,shadow:false});
      text(ctx,label,x+16,y-35,{size:32,align:'left'});
    }
  }

  function background(ctx) { ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H); }
  MS.k={shot,room,plant,deskProps,pet,reaction,celebrate,crowd,W,H,C,FONTS,clamp,lerp,seg,easeOut,easeIn,easeInOut,easeOutBack,hash,boil,font,text,measure,at,rr,paper,rect,ellipse,circle,line,card,belowWindow,person,cursor,lock,link,browser,workWindow,pageContent,background};
  MS.chapter = def => { MS.chapters[def.id-1]=def; };
})();
