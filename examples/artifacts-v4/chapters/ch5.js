// STYLE v3 · chapter-local room, detail and deterministic reactions.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.34,
    1.45,
    "第四步，分享"
  ],
  [
    1.43,
    3.85,
    "这一步，文档写的是你来点"
  ],
  [
    3.83,
    6.36,
    "打开这个页面，点「分享」"
  ],
  [
    6.38,
    9.76,
    "Pro、Max 这些个人付费版，能选两档"
  ],
  [
    9.74,
    12.43,
    "只有你，或者有链接的人都能看"
  ],
  [
    12.45,
    16.12,
    "还能按邮箱邀请具体的人，这个还在测试"
  ],
  [
    16.1,
    19.58,
    "团队版多一档，你们公司的人都能看"
  ],
  [
    19.6,
    22.6,
    "团队版的公开链接，默认是关的"
  ],
  [
    22.58,
    23.97,
    "要管理员打开"
  ],
  [
    23.95,
    26.04,
    "给别人的权限分三档"
  ],
  [
    26.02,
    27.97,
    "只能看，能评论，能改"
  ],
  [
    27.99,
    30.9,
    "团队版里，能改的人也能邀请别人"
  ],
  [
    30.88,
    33.58,
    "手机 App 里改不了分享设置"
  ],
  [
    33.56,
    35.62,
    "要用网页版或桌面版"
  ]
];
  function hint(ctx,k){k.text(ctx,'示意',1780,155,{size:36,weight:500,align:'right'});}
  function badge(ctx,k,x,y){k.rect(ctx,x-20,y-12,40,28,k.C.card,{r:7,shadow:false,edgeW:3});}
  function envelope(ctx,k,x,y,s=1){k.at(ctx,x,y,{s},g=>{k.rect(g,-90,-57,180,114,k.C.card,{r:16,shadow:false});k.line(g,[[-80,-45],[0,12],[80,-45]],{w:5});});}
  function bubble(ctx,k,x,y,s=1){k.at(ctx,x,y,{s},g=>{k.rect(g,-55,-35,110,70,k.C.card,{r:23,shadow:false,edgeW:4});k.line(g,[[-25,35],[-35,53],[-5,35]],{w:4});});}
  function eye(ctx,k,x,y,s=1){k.at(ctx,x,y,{s},g=>{k.ellipse(g,0,0,42,25,k.C.card,{shadow:false,edgeW:4});k.circle(g,0,0,10,k.C.ink,{shadow:false,edge:false});});}
  function pen(ctx,k,x,y,s=1){k.at(ctx,x,y,{s,rot:.5},g=>{k.rect(g,-9,-42,18,72,k.C.mustard,{r:5,shadow:false,edgeW:4});k.line(g,[[-8,30],[0,44],[8,30]],{w:4});});}
  function settings(ctx,k,t,labels=false){
    k.rect(ctx,435,270,1120,400,k.C.card,{r:30});
    [0,1].forEach(i=>{
      const focus=labels&&(i===0?t<10.95:t>=10.95);
      k.rect(ctx,465+i*545,300,515,335,focus?k.C.paper:k.C.card,{r:25,edgeW:focus?6:3,shadow:false});
      k.person(ctx,620+i*545,530,.65,{mood:'serious',pose:'rest'});
      if(i){k.person(ctx,1350,530,.65,{friend:true,mood:'serious'});k.link(ctx,1270,360,.65);}
      // Empty radio circles: the scene explains choices without choosing for the viewer.
      k.circle(ctx,910+i*545,345,16,k.C.card,{shadow:false,edgeW:3});
      if(labels)k.text(ctx,i?'有链接的人都能看':'只有你',722+i*545,585,{size:i?42:52});
    });
  }
  function switchControl(ctx,k,on){
    k.rect(ctx,720,350,390,160,k.C.card,{r:30});
    k.rect(ctx,810,395,210,72,on?k.C.leaf:k.C.gray,{r:36,shadow:false});
    k.circle(ctx,on?982:848,431,28,k.C.card,{shadow:false,edgeW:4});
  }
  // v4 evidence: chapter-local, deterministic; no shared helpers or other chapters changed.
  function evidenceCard(ctx,t,k,id,options={}) {
    k.shot(ctx,id,{x:192,y:190,w:1536,h:600,background:'#FFFFFF',dim:0,
      label:'原文 · '+(id.startsWith('c')?'code.claude.com':'support.claude.com'),
      highlightDuration:.3,fade:[40,40],...options});
    k.person(ctx,100,850,.55,{mood:'serious',pose:'screen',gazeX:4,gazeY:-4});
    k.person(ctx,1820,850,.55,{friend:true,facing:-1,mood:'serious',pose:'look'});
    k.pet(ctx,t,95,865,.45,{pose:'lie'});
  }
  // Fade only moving crop edges; opacity settles continuously at the quote.
  function movingEdges(ctx,k,wide,crop,p) {
    const rect=wide.map((v,i)=>k.lerp(v,crop[i],p));
    const scale=Math.min(1536/rect[2],600/rect[3]);
    const w=rect[2]*scale,h=rect[3]*scale,x=192+(1536-w)/2,y=190+(600-h)/2;
    ctx.save();k.rr(ctx,x,y,w,h,24);ctx.clip();
    [false,true].forEach(bottom=>{
      ctx.save();
      ctx.globalAlpha*=bottom?Math.max(1-p,Math.sin(Math.PI*p)):Math.sin(Math.PI*p);
      const edge=bottom?y+h:y,inner=edge+(bottom?-50:50);
      const gradient=ctx.createLinearGradient(0,edge,0,inner);
      gradient.addColorStop(0,'#FFFFFF');gradient.addColorStop(1,'#FFFFFF00');
      ctx.fillStyle=gradient;ctx.fillRect(x,Math.min(edge,inner),w,50);ctx.restore();
    });
    ctx.restore();
  }
  // When the quote is below the first screen, show that screen before cutting to
  // the scrolled source. Never pretend the two images have the same coordinates.
  function evidenceIntro(ctx,t,k,id,start,headId,crop,wide,highlight) {
    const age=t-start;
    if(age<.8) evidenceCard(ctx,t,k,headId,{src:[0,0,1920,945],highlight:[],fade:[0,50]});
    else {
      const progress=k.seg(age,.8,1.25);
      evidenceCard(ctx,t,k,id,{src:wide,to:crop,t:progress,
        highlight:age<1.25?[]:highlight,highlightTime:age-1.25});
      if(age<1.25)movingEdges(ctx,k,wide,crop,k.easeInOut(progress));
    }
  }
  function evidence(ctx,t,k) {
    if(t>=.20&&t<3.83) {
      evidenceIntro(ctx,t,k,'s04',.20,'share-head',[480,320,980,225],[470,330,1010,270],[[522,432,374,29]]);
    } else if(t>=12.45&&t<16.10) {
      evidenceCard(ctx,t,k,'s15',{src:[470,330,1010,300],
        highlight:[[517.5,432,174,29]],highlightTime:t-12.45});
    } else if(t>=18.35&&t<23.95) {
      evidenceIntro(ctx,t,k,'c17',18.35,'code-head',[510,335,850,350],[510,300,850,430]);
    } else if(t>=30.90&&t<35.62) {
      evidenceCard(ctx,t,k,'s20',{src:[480,385,980,175],
        highlight:t<33.58?undefined:[[517,468,405,29]],highlightTime:t-(t<33.58?30.90:33.58)});
    } else return false;
    return true;
  }
  function product(ctx,t,k) {
    if(!((t>=3.83&&t<12.45)||(t>=16.10&&t<18.35)||(t>=23.95&&t<30.90))||!MS.imgMeta?.['product-access-scope'])return false;
    evidenceCard(ctx,t,k,'product-access-scope',{label:'实拍 · claude.ai',highlight:[]});return true;
  }
  MS.chapter({id:5,title:'分享',dur:36,captions,
    cues:[[4.7,'click',.18,1],[12.45,'blip',.10,1],[22.58,'click',.14,1],[26.02,'tick',.12,1],[33.56,'click',.12,1]],
    draw(ctx,t,k){
      ctx.save();ctx.beginPath();ctx.rect(0,0,k.W,880);ctx.clip();ctx.scale(k.W/1920,k.H/1080);
      // Opt in locally: shared helpers and other chapters remain untouched.
      const base=k;
      k={...base,
        browser:(c,x,y,w,h,o={})=>base.browser(c,x,y,w,h,{...o,rich:true}),
        pageContent:(c,x,y,w,h,p=1,chart=0,o={})=>base.pageContent(c,x,y,w,h,p,chart,{...o,rich:true}),
        person:(c,x,y,s,o={})=>base.person(c,x,y,s,{...o,alive:true,t,seed:x/300,
          hair:o.friend?'bun':o.fill===base.C.leaf?'cap':'tuft'})
      };
      k.room(ctx,t,{variant:'cafe',windowSide:false,floorPlant:false});
      if(evidence(ctx,t,k)||product(ctx,t,k)){ctx.restore();return;}
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=1.4&&t<3.9)||(t>=6.4&&t<12.5)||(t>=24&&t<26.1)||(t>=30.9&&t<33.6))) { if(t<27.99||t>=30.9)k.deskProps(ctx,t,640,790,1.05); }
      k.pet(ctx,t,t>=12.45&&t<16.10?1785:1850,844,.85,{reactAt:4.7,pose:'lie',facing:-1});
      // Representatives stay on the internal-team side, away from the locked visitor.
      if((t>=16.10&&t<19.6)||(t>=27.99&&t<30.9)){
        const groupX=t<19.6?365:745;
        k.crowd(ctx,t,groupX,822,{count:3,s:.32,spacing:80});
        k.at(ctx,0,0,{alpha:.42},g=>{
          [0,1,2].forEach(i=>badge(g,k,groupX+i*80,793));
        });
      }

      if(t<26.04||t>=30.9)hint(ctx,k);
      if(t<6.38){
        k.browser(ctx,140,180,1100,370,{share:t<1.45||t>=3.83,sharePressed:t>=4.7});
        k.browser(ctx,1350,220,430,350,{locked:true});
        k.person(ctx,270,820,1.02,{below:{y:180,h:370},pose:'screen',mood:'serious',arm:k.seg(t,.34,.74)});
        k.person(ctx,1650,820,1,{below:{y:220,h:350},friend:true,facing:-1,pose:'look',mood:'expect',lean:-.04*Math.sin(Math.PI*k.seg(t,1.45,2))});
        if(t>=1.45&&t<3.83)k.at(ctx,0,0,{alpha:1-k.seg(t,1.45,2.1)},g=>k.workWindow(g,650,650,480,160,{progress:1,cursor:false}));
        if(t>=3.83){const p=k.easeOut(k.seg(t,3.83,4.7));k.cursor(ctx,k.lerp(900,1100,p),k.lerp(650,320,p),1.15);}
        if(t>=4.7){k.rect(ctx,600,370,570,150,k.C.card,{r:24});[0,1].forEach(i=>{k.circle(ctx,675+i*250,420,20,k.C.card,{shadow:false});k.line(ctx,[[650+i*250,475],[760+i*250,475]],{w:9,color:k.C.gray});});}
      }else if(t<12.45){
        k.browser(ctx,395,200,1200,510,{progress:0});settings(ctx,k,t,t>=9.76);
        if(t<9.76){k.text(ctx,'Pro',700,155,{size:60});k.text(ctx,'Max',1150,155,{size:60});}
        k.person(ctx,240,790,.95,{pose:'look',mood:'serious'});
      }else if(t<16.10){
        k.text(ctx,'邮箱邀请',960,230,{size:60});k.text(ctx,'测试中',1130,410,{size:36,weight:500});
        const p=k.easeInOut(k.seg(t,13.1,14.4));envelope(ctx,k,k.lerp(760,1060,p),530,1.4);
        k.person(ctx,490,790,1.35,{pose:'point',mood:'serious'});
        k.person(ctx,1470,790,1.35,{friend:true,facing:-1,pose:'invite',mood:'expect'});
        if(t<13.5)pen(ctx,k,730,510,1);
      }else if(t<19.6){
        k.text(ctx,'Team / Enterprise',550,155,{size:48});k.text(ctx,'公司的人',540,715,{size:52});
        k.browser(ctx,140,230,760,370);k.browser(ctx,1020,230,760,370,{locked:true});
        k.person(ctx,260,820,.7,{below:{y:230,h:370},fill:k.C.leaf,pose:'screen',mood:'happy'});badge(ctx,k,260,755);
        k.person(ctx,1670,820,.7,{below:{y:230,h:370},friend:true,facing:-1,pose:'look',mood:'confused'});
      }else if(t<23.95){
        if(t<22.6){k.text(ctx,'Team / Enterprise',900,230,{size:48});k.text(ctx,'公开链接默认关',920,600,{size:60});}
        else k.text(ctx,'管理员',900,230,{size:60});
        // Organization capability changes; the separate visitor page stays locked.
        switchControl(ctx,k,t>=22.85);
        k.browser(ctx,1300,260,460,300,{locked:true});
        k.browser(ctx,140,210,400,260);
        k.person(ctx,480,815,1.08,{pose:'screen',mood:'serious'});badge(ctx,k,480,720);
        if(t>=22.6)k.cursor(ctx,850+134*k.easeOut(k.seg(t,22.6,22.85)),445,1);
      }else if(t<26.04){
        k.text(ctx,'权限',1000,155,{size:60});k.browser(ctx,440,220,1000,450);
        eye(ctx,k,1600,310);bubble(ctx,k,1600,450);pen(ctx,k,1600,590);
        k.person(ctx,260,800,1,{pose:'screen'});k.person(ctx,1750,800,.7,{friend:true,facing:-1,pose:'look'});
      }else if(t<27.99){
        ['只能看','能评论','能改'].forEach((s,i)=>{
          const x=440+i*520;
          k.text(ctx,s,x,220,{size:60});
          k.rect(ctx,x-180,310,360,170,k.C.card,{r:24});
          k.line(ctx,[[x-130,360],[x+100,360]],{w:12,color:k.C.gray});
          k.person(ctx,x,800,1.05,{fill:i===2?k.C.leaf:i===1?k.C.coral:k.C.mustard,pose:i===2?'point':'look',mood:'serious'});
          eye(ctx,k,x-110,505,.65);
          if(i>=1)bubble(ctx,k,x,505,.65);
          if(i===2)pen(ctx,k,x+110,505,.8);
          if(i===1&&t>=26.65)bubble(ctx,k,x+120,420,.7);
          if(i===2&&t>=27.2){pen(ctx,k,x+90,415,.8);k.line(ctx,[[x-90,420],[x+45*k.seg(t,27.2,27.8),420]],{w:9,color:k.C.leaf});}
        });
      }else if(t<30.9){
        k.text(ctx,'团队版',960,185,{size:60});k.text(ctx,'能改',520,300,{size:52});k.text(ctx,'邀请别人',1320,300,{size:52});
        k.person(ctx,520,790,1.35,{fill:k.C.leaf,pose:'point',mood:'happy'});badge(ctx,k,520,670);pen(ctx,k,650,730,.85);
        k.person(ctx,1400,790,1.35,{friend:true,facing:-1,pose:'invite',mood:'expect'});badge(ctx,k,1400,670);
        envelope(ctx,k,k.lerp(760,1150,k.easeInOut(k.seg(t,28.3,29.8))),500,1.15);
      }else if(t<33.58){
        k.text(ctx,'手机 App',1020,185,{size:60});
        k.rect(ctx,750,250,540,540,k.C.card,{r:45});k.pageContent(ctx,800,330,440,250);
        k.rect(ctx,800,650,440,95,k.C.paper,{r:20,shadow:false});k.text(ctx,'分享设置',985,698,{size:42});k.lock(ctx,1185,697,.65);
        k.person(ctx,480,790,1.2,{pose:'point',mood:'confused',nod:.05*Math.sin(Math.PI*k.seg(t,31.4,31.9))});k.cursor(ctx,1080,720,.8);
      }else{
        k.text(ctx,'网页版',610,185,{size:60});k.text(ctx,'桌面版',1410,185,{size:60});
        k.browser(ctx,220,260,760,380);k.browser(ctx,1060,260,720,380);
        [610,1410].forEach(x=>{k.rect(ctx,x-130,455,260,120,k.C.card,{r:20,shadow:false});k.circle(ctx,x-70,495,12,k.C.card,{shadow:false,edgeW:3});k.line(ctx,[[x-30,495],[x+90,495]],{w:9,color:k.C.gray});k.circle(ctx,x-70,540,12,k.C.card,{shadow:false,edgeW:3});});
        k.cursor(ctx,1480,550,1);k.person(ctx,280,820,.65,{below:{y:260,h:380},pose:'screen',mood:'happy',nod:.07*Math.sin(Math.PI*k.seg(t,33.58,34.1))});
        k.rect(ctx,800,710,70,110,k.C.card,{r:14,shadow:false});
      }
      // Opening settings is not a successful share: no confetti or unlocked visitor.
      k.reaction(ctx,385,585,'bulb',t-4.7,{s:1.05});
      k.reaction(ctx,640,530,'drop',t-31.4,{s:.7,duration:.6});
      ctx.restore();
    }
  });
})();
