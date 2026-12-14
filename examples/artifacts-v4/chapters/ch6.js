// STYLE v3. Local time is the only animation input.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.34,
    2.49,
    "它不是一开始就长这样"
  ],
  [
    2.51,
    3.46,
    "2024 年 6 月"
  ],
  [
    3.44,
    6.63,
    "Artifacts 跟 Claude 3.5 Sonnet"
  ],
  [
    6.61,
    7.26,
    "一起上线"
  ],
  [
    7.28,
    9.93,
    "那时候，它是对话旁边的一个窗口"
  ],
  [
    9.91,
    12.67,
    "你看着 Claude 写，边看边改"
  ],
  [
    12.69,
    15.88,
    "今年 9 月 16 号以前在对话里做的"
  ],
  [
    15.86,
    17.36,
    "官方现在叫旧版"
  ],
  [
    17.34,
    19.26,
    "旧版还能用，也能分享"
  ],
  [
    19.24,
    21.05,
    "但是不能再新做了"
  ],
  [
    21.07,
    24.76,
    "从一个预览窗口，变成一张有主人的网页"
  ],
  [
    24.74,
    27.62,
    "多出来的，就是地址、版本和权限"
  ]
];
  const cues = [[2.51,'tick',.12,1],[19.24,'catch',.12,.9],[21.07,'swish',.10,1]];
  const hint = (c,k) => k.text(c,'示意',1780,155,{size:36,weight:500,align:'right',color:k.C.muted});
  function calendar(c,t,k) {
    if(t<2.51) {
      hint(c,k);
      k.at(c,0,0,{alpha:.28},g=>k.browser(g,770,220,950,460));
    }
    const p=k.easeOut(k.seg(t,.34,.77));
    k.rect(c,490,225+(1-p)*36,1040,425,k.C.card,{r:24});
    k.rect(c,490,225+(1-p)*36,1040,72,k.C.coral,{r:24,shadow:false,edge:false});
    [620,1400].forEach(x=>k.line(c,[[x,207],[x,249]],{w:12}));
    if(t>=2.51) k.text(c,'2024 年 6 月',1010,371,{size:60,font:'mono',weight:500});
    else {
      [0,1,2].forEach(i=>k.line(c,[[640,370+i*65],[1320-i*90,370+i*65]],{w:14,color:k.C.gray}));
    }
    if(t>=3.44) {
      k.text(c,'Artifacts',735,524,{size:48});
      k.text(c,'Claude 3.5 Sonnet',1215,524,{size:42});
      k.line(c,[[690,574],[1320,574]],{color:k.C.leaf,w:6});
    }
    const a=k.seg(t,2.51,2.94);
    k.person(c,280,790,1.12,{pose:'screen',mood:t>=3.44?'happy':'serious',arm:a,gazeX:4,gazeY:-3});
  }
  function preview(c,t,k) {
    hint(c,k);
    k.rect(c,450,210,1230,510,k.C.card,{r:36});
    k.workWindow(c,490,250,410,415,{progress:1,cursor:false,rows:5});
    const p=t<9.91?.52:k.lerp(.52,1,k.seg(t,9.91,11.5));
    k.browser(c,950,250,680,415,{progress:p,chart:k.seg(t,11.5,12.4)});
    if(t>=9.91) k.cursor(c,1240+100*k.seg(t,9.91,11.5),545-35*k.seg(t,11.5,12.4),1);
    k.person(c,250,790,1.08,{pose:t>=9.91?'point':'look',mood:t>=12.4?'happy':'serious',gazeX:4,gazeY:-3});
  }
  function legacy(c,t,k) {
    hint(c,k);
    const dated=t<15.86, blocked=t>=19.24;
    if(dated) {
      k.text(c,'2026 年 9 月 16 日以前',960,232,{size:54,font:'mono',weight:500});
      k.line(c,[[380,298],[1530,298]],{w:5,color:k.C.disabled});
      k.line(c,[[1530,278],[1530,318]],{w:5,color:k.C.disabled});
    } else k.text(c,'旧版',760,227,{size:60});
    k.browser(c,410,340,710,360);
    if(t>=17.34) {
      k.link(c,1035,392,.65);
      k.person(c,1240,800,.94,{friend:true,facing:-1,mood:'happy',pose:'look',gazeX:4});
    }
    if(blocked) {
      k.browser(c,1390,340,390,360,{progress:0});
      k.lock(c,1585,560,1.15);
      k.text(c,'不能再新做',1560,245,{size:46});
    }
    k.person(c,230,790,1.04,{pose:blocked?'rest':'screen',mood:blocked?'serious':'happy',gazeX:4,gazeY:-3,
      arm:1-k.seg(t,19.24,19.64)});
  }
  function present(c,t,k) {
    hint(c,k);
    k.text(c,'有主人的网页',1050,172,{size:60});
    // The existing preview remains lit; no migration arrow is drawn.
    k.browser(c,130,250,320,270);
    k.browser(c,520,245,1120,475);
    const p=k.seg(t,21.07,21.47);
    if(p>0) k.at(c,0,0,{alpha:p},g=>k.link(g,1515,296,.8));
    if(t>=22.0) {
      k.rect(c,1340,381,240,170,k.C.paper,{r:24,shadow:false,edgeW:3});
      [0,1,2].forEach(i=>k.rect(c,1370,411+i*40,180,17,i===2?k.C.leaf:k.C.gray,{r:7,shadow:false,edge:false}));
    }
    if(t>=23.1) {
      k.rect(c,1350,590,210,86,k.C.mustard,{r:22,shadow:false,edgeW:4});
      k.person(c,1400,656,.19,{pose:'rest'});
      k.person(c,1490,656,.19,{friend:true,pose:'rest'});
    }
    k.person(c,290,800,.96,{pose:'screen',mood:t>=23.5?'happy':'serious',gazeX:4,gazeY:-3});
  }
  function recap(c,t,k) {
    const items=[['地址',460],['版本',960],['权限',1460]];
    items.forEach(([label,x],i)=>{
      k.rect(c,x-200,270,400,320,k.C.card,{r:32});
      if(i===0) k.link(c,x,425,2.2);
      if(i===1) {
        [0,1,2].forEach(j=>{
          k.rect(c,x-135+j*94,345,75,125,k.C.paper,{r:12,shadow:false,edgeW:4});
          k.line(c,[[x-120+j*94,378],[x-78+j*94,378]],{w:6,color:j===2?k.C.leaf:k.C.gray});
        });
      }
      if(i===2) {
        k.person(c,x-65,510,.67,{mood:'serious'});
        k.lock(c,x+80,427,1.35);
      }
      if(t>=24.74+i*.55) k.text(c,label,x,660,{size:60});
    });
    k.person(c,230,805,.72,{pose:'count',mood:'happy',arm:k.seg(t,26,26.4)});
  }
  // First show the source page; its target paragraph is below the first screen.
  // Then cut to the supplied scrolled image and push into the complete paragraph.
  // Local evidence layout: source pixels remain intact, with a padded card.
  // 1536 / 990 gives 1.55x: source x-height ~13 px becomes ~20 px.
  function quoteCard(c,k,id,crop,label,marks,elapsed) {
    const [sx,sy,sw,sh]=crop;
    const scale=Math.min(1536/sw,540/sh,id==='n21a'?2:10);
    const w=sw*scale, h=sh*scale, height=Math.max(300,h+64);
    const x=(1920-w)/2, y=440-height/2, iy=y+(height-h)/2;
    const bg='#FAF9F6';
    k.rect(c,x,y,w,height,bg,{r:24,edgeW:2});
    c.save(); k.rr(c,x,y,w,height,24); c.clip();
    c.drawImage(MS.img[id],sx,sy,sw,sh,x,iy,w,h);
    const highlights=marks??MS.imgMeta[id].highlight??[];
    c.save(); c.globalCompositeOperation='multiply';
    c.globalAlpha*=.7*k.clamp(elapsed/.3); c.fillStyle='#FFE45C';
    highlights.forEach(([hx,hy,hw,hh])=>{
      const l=Math.max(sx,hx),r=Math.min(sx+sw,hx+hw);
      const top=Math.max(sy,hy),bottom=Math.min(sy+sh,hy+hh);
      if(r>l&&bottom>top)c.fillRect(x+(l-sx)*scale,iy+(top-sy)*scale,(r-l)*scale,(bottom-top)*scale);
    });
    c.restore();
    // Existing edge-fade treatment, outside the complete highlighted lines.
    [false,true].forEach(bottom=>{
      const edge=bottom?iy+h:iy, inner=edge+(bottom?-24:24);
      const g=c.createLinearGradient(0,edge,0,inner);
      g.addColorStop(0,bg);g.addColorStop(1,bg+'00');
      c.fillStyle=g;c.fillRect(x,Math.min(edge,inner),w,24);
    });
    c.restore();
    const lw=k.measure(c,label,{size:32,weight:700})+32;
    k.rect(c,x,y-58,lw,46,k.C.paper,{r:14,edgeW:2,shadow:false});
    k.text(c,label,x+16,y-35,{size:32,align:'left'});
  }
  function realEvidence(c,t,k) {
    const shots = [[1.26, 4, "n21a", [1450, 395, 300, 100], "news-head"], [4, 7.28, "n21b", [530, 410, 840, 130], null], [11.44, 17.34, "w23", [480, 330, 990, 210], "what-head"], [17.34, 19.24, "w24", [480, 330, 990, 210], null]];
    const row=shots.find(r=>t>=r[0]&&t<r[1]);
    if(!row) return false;
    const [start,end,id,crop,head]=row, age=t-start;
    const label=id.startsWith('n')?'原文 · anthropic.com（2024）':id.startsWith('c')?'原文 · code.claude.com':'原文 · support.claude.com';
    const marks=id==='s04'?[[522,432,374,29]]:
      id==='w37'?(t<30.88?[[1041,432,78,29]]:[[1247,432,195,29]]):undefined;
    if(head&&age<.8) k.shot(c,head,{x:192,y:180,w:1536,h:540,src:[0,0,1920,945],label,highlight:[]});
    else quoteCard(c,k,id,crop,label,marks,
      id==='w36'?1:t-(id==='w37'&&t>=30.88?30.88:start+(head?1.25:0)));
    k.person(c,100,820,.65,{pose:'screen',mood:'serious',gazeX:4,gazeY:-3});
    k.person(c,1820,820,.65,{friend:true,facing:-1,pose:'look',mood:'serious'});
    if(id==='w36') k.text(c,'主人或编辑者改页面后，能读到',1040,760,{size:36,weight:500});
    return true;
  }
  function scene(c,t,k) {
    if(t<7.28) calendar(c,t,k);
    else if(t<12.69) preview(c,t,k);
    else if(t<21.07) legacy(c,t,k);
    else if(t<24.74) present(c,t,k);
    else recap(c,t,k);
  }

  MS.chapter({ id: 6, title: "前世今生", dur: 28, captions, cues,
    draw(ctx, t, k) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, k.W, Math.min(879, k.H)); ctx.clip();
      ctx.scale(k.W / 1920, k.H / 1080);
      // Opt in locally: leave the shared kit and other chapters untouched.
      const base = k;
      k = { ...base,
        browser: (c,x,y,w,h,o={}) => base.browser(c,x,y,w,h,{...o,rich:true}),
        person: (c,x,y,s,o={}) => base.person(c,x,y,s,{...o,
          hair:o.friend?'bun':'tuft',alive:true,t,seed:x/300})
      };
      k.room(ctx,t,{variant:'desk',windowSide:'left',floorPlant:false});
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<2.6)||(t>=7.3&&t<24.8))) { k.deskProps(ctx,t,1030,791,1.15); }
      k.pet(ctx,t,180,488,1.05,{reactAt:11.6,pose:'lie'});
      const evidence=realEvidence(ctx,t,k);
      if(!evidence) scene(ctx, t, k);
      // Understanding the preview, not celebrating a migration or new permission.
      if(!evidence) k.reaction(ctx,365,500,'bulb',t-11.6,{s:1.05});
      ctx.restore();
    }
  });
})();
