// STYLE v3. Local time is the only animation input.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.34,
    3.09,
    "在我看来，这个设计最值得看的"
  ],
  [
    3.07,
    4.35,
    "是边界画在哪"
  ],
  [
    4.33,
    6.96,
    "Claude 能写、能发、能改"
  ],
  [
    6.98,
    10.48,
    "可是让谁看到，文档写的是你自己去点"
  ],
  [
    10.5,
    11.92,
    "这几篇官方文档里"
  ],
  [
    11.9,
    15.01,
    "我没看到 Claude 替你分享的说法"
  ],
  [
    15.03,
    17.25,
    "Claude Code 的文档"
  ],
  [
    17.23,
    19.29,
    "还列了几种要先问你的情况"
  ],
  [
    19.27,
    19.92,
    "举两个"
  ],
  [
    19.94,
    23.49,
    "你已经公开分享的页面，Claude 改之前"
  ],
  [
    23.47,
    25.61,
    "每段对话至少问你一次"
  ],
  [
    25.63,
    29.4,
    "页面要连你的应用，或者给访客下载文件"
  ],
  [
    29.38,
    30.72,
    "发布前也会问"
  ],
  [
    30.7,
    34.29,
    "具体问不问，还要看你开的权限模式"
  ],
  [
    34.31,
    38.12,
    "我的理解是，看得见的人越多，它越小心"
  ]
];
  const cues = [[8,'click',.12,1],[23.47,'blip',.10,1]];
  const hint=(c,k)=>k.text(c,'示意',1780,155,{size:36,weight:500,align:'right',color:k.C.muted});
  function bubble(c,k,x,y,w=190) {
    k.rect(c,x,y,w,100,k.C.card,{r:30,edgeW:4});
    k.line(c,[[x+45,y+100],[x+28,y+120],[x+30,y+96]],{w:4});
    [0,1,2].forEach(i=>k.circle(c,x+w/2-28+i*28,y+50,5,k.C.muted,{shadow:false,edge:false}));
  }
  function doc(c,k,x,y,w,h) {
    k.rect(c,x,y,w,h,k.C.card,{r:18});
    [0,1,2,3].forEach(i=>k.line(c,[[x+40,y+70+i*55],[x+w-45-(i%2)*60,y+70+i*55]],{w:10,color:k.C.gray}));
  }
  function opening(c,t,k) {
    if(t<3.07) {
      hint(c,k); k.text(c,'在我看来',1010,170,{size:36,weight:500});
      k.browser(c,470,230,1120,480);
      k.person(c,260,790,1.12,{pose:'look',mood:'serious',gazeX:4,gazeY:-3});
    } else {
      // The work stays on the left; the user's share control stays on the right.
      k.text(c,'Claude',600,210,{size:52});
      k.workWindow(c,220,280,325,350,{progress:.75+.2*k.seg(t,3.07,4.33),cursor:true,rows:5});
      k.browser(c,590,280,420,350,{chart:k.seg(t,3.07,4.33)});
      k.link(c,940,332,.65);
      k.cursor(c,845,495,1);
      k.line(c,[[1080,240],[1080,775]],{w:9,color:k.C.leaf});
      k.browser(c,1180,280,580,350,{share:true});
      k.person(c,1380,810,1,{pose:'screen',mood:'serious',gazeX:4});
      // A line from the user's hand to the cursor assigns the action explicitly.
      k.line(c,[[1478,595],[1565,473]],{w:5,color:k.C.mustard});
      k.cursor(c,1575,425,1.25);

    }
  }
  function working(c,t,k) {
    hint(c,k);
    const p=k.seg(t,4.33,5.15), change=k.seg(t,5.85,6.6);
    k.workWindow(c,390,225,440,400,{label:'Claude',progress:p,cursor:t<6.6});
    k.browser(c,890,225,840,490,{progress:p,chart:change});
    if(t>=5.25) k.link(c,1620,277,.75);
    if(t>=5.85) k.cursor(c,1450,515-change*40,1);
    k.person(c,230,790,1.05,{pose:'look',mood:t>=6.6?'happy':'expect',gazeX:4});
  }
  function share(c,t,k) {
    hint(c,k);
    k.browser(c,430,210,1020,430,{share:true,sharePressed:t>=8});
    k.browser(c,1510,270,280,300,{locked:true});
    k.person(c,250,795,1.08,{pose:'screen',mood:'serious',gazeX:4,arm:k.seg(t,6.98,7.45)});
    k.person(c,1640,810,.8,{below:{y:270,h:300},friend:true,facing:-1,mood:'expect',pose:'look'});
    if(t>=8) {
      k.rect(c,970,430,400,180,k.C.card,{r:24});
      [0,1].forEach(i=>{
        k.person(c,1040+i*140,565,.32,{friend:!!i});
        k.circle(c,1090+i*140,517,15,k.C.card,{shadow:false,edgeW:3});
      });
    }
    k.cursor(c,1295,350,1.2);
  }
  function evidence(c,t,k) {
    const quote=t>=11.9;
    if(!quote) {
      k.text(c,'这几篇官方文档',1040,205,{size:60});
      [0,1,2].forEach(i=>doc(c,k,490+i*365,290,300,375));
    } else {
      // One text area, two lines at 48 px, held static for the whole sentence.
      doc(c,k,1370,325,330,365);
      k.rect(c,425,295,890,320,k.C.card,{r:28});
      k.text(c,'我没看到 Claude',870,405,{size:48});
      k.text(c,'替你分享的说法',870,485,{size:48});
    }
    k.person(c,235,790,1.13,{pose:quote?'invite':'look',mood:'serious',gazeX:4});
  }
  function codeDoc(c,t,k) {
    doc(c,k,520,230,1010,450);
    k.text(c,'Claude Code',1025,171,{size:52});
    if(t>=17.23) bubble(c,k,1260,470,220);
    if(t>=19.27) {
      k.rect(c,650,540,200,100,k.C.paper,{r:14,shadow:false,edgeW:3});
      k.rect(c,915,540,200,100,k.C.paper,{r:14,shadow:false,edgeW:3});
    }
    k.person(c,270,790,1.12,{pose:'look',mood:'serious',gazeX:4,gazeY:t>=17.23?-3:0});
  }
  function publicEdit(c,t,k) {
    hint(c,k); k.text(c,'Claude Code',545,170,{size:48});
    k.browser(c,380,240,1020,380);
    k.cursor(c,1150,450,1.2);
    k.browser(c,1490,265,300,300);
    k.person(c,1610,810,.82,{below:{y:265,h:300},friend:true,facing:-1,pose:'look',mood:'happy'});
    const ask=t>=23.47;
    k.text(c,ask?'每段对话至少问一次':'已公开分享',915,729,{size:ask?52:60});
    if(ask) bubble(c,k,530,410,230);
    k.person(c,220,790,1.06,{pose:ask?'invite':'look',mood:ask?'happy':'serious',gazeX:4,
      nod:ask?.07*Math.sin(Math.PI*k.seg(t,23.7,24.15)):0});
  }
  function alternatives(c,t,k) {
    k.text(c,'Claude Code',960,180,{size:52});
    doc(c,k,420,260,1250,450);
    k.rect(c,990,390,110,160,k.C.card,{r:12,edge:false,shadow:false});
    k.text(c,'或',1045,470,{size:60});
    // Illustrations inside a document, not a live download request.
    k.rect(c,490,365,180,200,k.C.paper,{r:22,shadow:false,edgeW:4});
    k.rect(c,775,365,180,200,k.C.paper,{r:22,shadow:false,edgeW:4});
    k.line(c,[[670,460],[775,460]],{w:6,color:k.C.leaf});
    k.line(c,[[510,405],[640,405]],{w:8,color:k.C.gray});
    k.person(c,1230,590,.75,{friend:true,mood:'serious',pose:'point'});
    k.rect(c,1375,375,165,195,k.C.paper,{r:16,shadow:false,edgeW:4});
    k.line(c,[[1458,404],[1458,492]],{w:6});
    k.line(c,[[1433,470],[1458,495],[1483,470]],{w:6});
    k.line(c,[[1410,525],[1505,525]],{w:6});
    const x=t<27.25?485:1150;
    k.line(c,[[x,640],[x+(t<27.25?475:400),640]],{w:6,color:k.C.leaf});
    k.person(c,245,790,1.03,{pose:'look',mood:'serious',gazeX:4});
  }
  function beforePublish(c,t,k) {
    hint(c,k); k.text(c,'Claude Code',550,170,{size:48});
    k.browser(c,450,245,1160,440,{progress:.65});
    k.text(c,'发布前会问',1020,738,{size:60});
    bubble(c,k,1090,365,260);
    k.cursor(c,1410,570,1);
    k.person(c,245,790,1.1,{pose:'look',mood:'serious',gazeX:4});
  }
  function mode(c,k) {
    k.at(c,0,0,{alpha:.2},g=>k.browser(g,480,240,1120,450));
    k.rect(c,560,320,960,300,k.C.card,{r:28});
    k.text(c,'Claude Code',1040,405,{size:48});
    k.text(c,'权限模式',1040,520,{size:64});
    k.cursor(c,1580,680,1);
    k.person(c,260,790,1.1,{pose:'look',mood:'serious',gazeX:4});
  }
  function interpretation(c,t,k) {
    k.text(c,'我的理解',960,200,{size:36,weight:500});
    [960,1450].forEach((x,i)=>{
      // Neutral content screens: no browser controls or implied new authorization.
      k.rect(c,x-175,330,350,245,k.C.card,{r:28});
      k.pageContent(c,x-140,370,280,160);
      k.person(c,x,810,.8,{below:{y:330,h:245},friend:!i,fill:k.C.leaf,mood:'expect',pose:'look'});
    });
    k.person(c,410,795,1.3,{pose:t<36?'look':'invite',mood:'serious',gazeX:4,
      nod:.045*Math.sin(Math.PI*k.seg(t,36,36.5))});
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
    const shots = [[5.73, 10.5, "s04", [480, 335, 990, 210], "share-head"], [18.69, 25.63, "c27", [535, 419, 805, 114], "code-head"], [29.4, 30.72, "c28", [535, 419, 805, 114], null], [30.72, 34.31, "c29", [530, 405, 820, 120], null]];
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
    if(t<4.33) opening(c,t,k);
    else if(t<6.98) working(c,t,k);
    else if(t<10.5) share(c,t,k);
    else if(t<15.03) evidence(c,t,k);
    else if(t<19.94) codeDoc(c,t,k);
    else if(t<25.63) publicEdit(c,t,k);
    else if(t<29.38) alternatives(c,t,k);
    else if(t<30.7) beforePublish(c,t,k);
    else if(t<34.31) mode(c,k);
    else interpretation(c,t,k);
  }

  MS.chapter({ id: 7, title: "边界画在哪", dur: 38.5, captions, cues,
    draw(ctx, t, k) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, k.W, Math.min(879, k.H)); ctx.clip();
      ctx.scale(k.W / 1920, k.H / 1080);
      const base = k;
      k = { ...base,
        browser: (c,x,y,w,h,o={}) => base.browser(c,x,y,w,h,{...o,rich:true}),
        pageContent: (c,x,y,w,h,p=1,chart=0,o={}) =>
          base.pageContent(c,x,y,w,h,p,chart,{...o,rich:true}),
        person: (c,x,y,s,o={}) => base.person(c,x,y,s,{...o,
          hair:o.friend?'bun':o.fill===base.C.leaf?'cap':'tuft',alive:true,t,seed:x/300})
      };
      k.room(ctx,t,{variant:'cafe',windowSide:false,floorPlant:false});
      const lowCaption=(t>=19.94&&t<25.63)||(t>=29.38&&t<30.7);
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<3.1)||(t>=4.3&&t<7)||(t>=25.6&&t<29.4)||(t>=30.7&&t<34.4))) { k.deskProps(ctx,t,655,799,lowCaption?.30:.95); }
      // A quiet attentive lean at the question, without a hop or success signal.
      const attention=Math.sin(Math.PI*k.seg(t,17.23,18.03));
      k.at(ctx,85,844,{rot:.035*attention},c=>k.pet(c,t,0,0,.85,{pose:'stretch'}));
      if(t>=34.31) k.crowd(ctx,t,1120,822,{count:3,s:.32,spacing:85});
      const evidence=realEvidence(ctx,t,k);
      if(!evidence) scene(ctx, t, k);
      if(!evidence) k.reaction(ctx,373,488,'bulb',t-17.23,{s:.75});
      ctx.restore();
    }
  });
})();
