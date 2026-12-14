// STYLE v3. Local time is the only animation input.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.34,
    3.01,
    "除了显示内容，页面还能多做几件事"
  ],
  [
    2.99,
    5.31,
    "页面可以自己调 Claude"
  ],
  [
    5.29,
    6.83,
    "不用 API key"
  ],
  [
    6.85,
    9.7,
    "用量算在每个访客自己的套餐里"
  ],
  [
    9.68,
    10.71,
    "不算你的"
  ],
  [
    10.73,
    14.06,
    "页面能连你在 Claude 里连好的应用"
  ],
  [
    14.04,
    15.71,
    "比如日历、Slack"
  ],
  [
    15.69,
    17.83,
    "谁打开，就用谁自己的连接"
  ],
  [
    17.85,
    20.64,
    "只有开了实时共享的看板例外"
  ],
  [
    20.62,
    23.94,
    "页面还能存数据，分个人的和共享的"
  ],
  [
    23.96,
    26.0,
    "日记只有你自己看得到"
  ],
  [
    25.98,
    27.91,
    "排行榜大家都看得到"
  ],
  [
    27.93,
    30.88,
    "默认一个页面，最多存 100 MB"
  ],
  [
    30.86,
    32.62,
    "或者 2.5 万条记录"
  ]
];
  const cues=[[2.99,'blip',.10,1],[10.73,'click',.12,1],[20.62,'catch',.12,1],[27.93,'tick',.12,1]];
  const hint=(c,k)=>k.text(c,'示意',1780,155,{size:36,weight:500,align:'right',color:k.C.muted});
  function bubble(c,k,x,y) {
    k.rect(c,x,y,170,82,k.C.card,{r:24,edgeW:4,shadow:false});
    k.line(c,[[x+28,y+81],[x+17,y+96],[x+20,y+75]],{w:4});
    k.line(c,[[x+28,y+36],[x+137,y+36]],{w:8,color:k.C.gray});
  }
  function apps(c,k,x,y,w,h,chat=false) {
    k.rect(c,x,y,w,h,k.C.card,{r:26,edgeW:4});
    k.rect(c,x+18,y+18,w-36,35,k.C.paper,{r:12,edge:false,shadow:false});
    if(chat) {
      k.rect(c,x+30,y+78,w*.62,55,k.C.coral,{r:18,shadow:false,edgeW:3});
      k.rect(c,x+w*.35,y+150,w*.55,55,k.C.paper,{r:18,shadow:false,edgeW:3});
    } else {
      [0,1,2].forEach(row=>[0,1,2].forEach(col=>k.rect(c,x+30+col*(w-60)/3,y+78+row*(h-100)/3,(w-90)/3,(h-130)/3,row===1&&col===1?k.C.leaf:k.C.paper,{r:8,shadow:false,edgeW:2})));
    }
  }
  function intro(c,t,k) {
    hint(c,k);
    k.browser(c,450,220,1170,490,{progress:0});
    [0,1,2].forEach(i=>{
      k.rect(c,510+i*350,355,300,265,i===0?k.C.paper:k.C.card,{r:26,edgeColor:i===0?k.C.ink:k.C.disabled,shadow:false,edgeW:4});
      if(i===0) bubble(c,k,565,425);
      if(i===1) {
        k.line(c,[[905,415],[1105,415]],{w:6,color:k.C.disabled});
        [0,1,2].forEach(j=>k.line(c,[[905+j*100,415],[905+j*100,555]],{w:4,color:k.C.disabled}));
        k.line(c,[[905,485],[1105,485]],{w:4,color:k.C.disabled});
      }
      if(i===2) k.rect(c,1295,405,130,155,k.C.card,{r:14,shadow:false,edgeColor:k.C.disabled,edgeW:4});
    });
    k.person(c,245,790,1.08,{pose:'screen',mood:'expect',gazeX:4});
  }
  function call(c,t,k) {
    hint(c,k);
    k.text(c,t<5.29?'Claude':'不用 API key',1320,190,{size:t<5.29?48:60});
    k.browser(c,410,270,750,430,{progress:t<4.2?.35:1});
    k.workWindow(c,1280,290,450,340,{progress:k.seg(t,3.55,4.35),cursor:t<4.35,rows:4});
    if(t<4.35) {
      const p=k.easeInOut(k.seg(t,2.99,3.65));
      bubble(c,k,k.lerp(850,1260,p),k.lerp(530,410,p));
    } else {
      const p=k.easeInOut(k.seg(t,4.35,4.85));
      k.rect(c,k.lerp(1280,920,p),k.lerp(470,550,p),120,55,k.C.leaf,{r:18,shadow:false,edgeW:3});
    }
    k.person(c,235,790,1.04,{pose:'point',mood:t>=4.85?'happy':'expect',gazeX:4});
  }
  function usage(c,t,k) {
    hint(c,k);
    k.text(c,t<9.68?'每个访客自己的套餐':'不算你的',960,205,{size:60});
    const xs=[420,960,1500];
    xs.forEach((x,i)=>{
      k.browser(c,x-215,290,430,300);
      k.person(c,x-80,815,.78,{below:{y:290,h:300},friend:i===1,fill:i===2?k.C.leaf:k.C.mustard,
        mood:i===0?'serious':'happy',pose:i===0&&t>=9.68?'rest':'screen'});
      k.rect(c,x+25,693,180,30,k.C.paper,{r:14,shadow:false,edgeW:3});
      const amount=i===0?.28:k.lerp(.28,.6,k.seg(t,7+i*.35,7.6+i*.35));
      k.rect(c,x+30,698,170*amount,20,i===0?k.C.mustard:i===1?k.C.coral:k.C.leaf,{r:9,shadow:false,edge:false});
      if(i===0&&t>=9.68) k.line(c,[[x+15,746],[x+215,746]],{w:5,color:k.C.mustard});
    });
  }
  function connected(c,t,k) {
    hint(c,k);
    const products=t>=14.04;
    if(!products) k.text(c,'连好的应用',1080,190,{size:60});
    k.line(c,[[1110,470],[1260,470]],{w:6,color:k.C.leaf});
    k.browser(c,430,280,680,400);
    if(products) {
      apps(c,k,1230,310,240,280);
      apps(c,k,1510,310,270,280,true);
      k.text(c,'日历',1350,244,{size:42});
      k.text(c,'Slack',1645,244,{size:42});
    } else apps(c,k,1260,310,450,330);
    k.person(c,245,790,1.05,{pose:'screen',mood:'happy',gazeX:4});
  }
  function ownConnection(c,k) {
    hint(c,k); k.text(c,'自己的连接',960,190,{size:60});
    [0,1].forEach(i=>{
      const x=160+i*880;
      k.line(c,[[x+430,440],[x+530,440]],{w:6,color:i?k.C.coral:k.C.mustard});
      k.browser(c,x,290,430,340);
      apps(c,k,x+530,340,240,270,!!i);
      k.person(c,x+200,815,.64,{below:{y:290,h:340},friend:!!i,mood:'happy',pose:'screen'});
    });
  }
  function shared(c,t,k) {
    hint(c,k);
    k.text(c,'实时共享',1260,196,{size:56});
    k.text(c,'编辑者的连接',445,196,{size:48});
    // A single editor-to-app connection. Only result panels reach visitors.
    k.line(c,[[440,405],[555,405]],{w:6,color:k.C.leaf});
    apps(c,k,140,290,300,280);
    k.browser(c,555,270,500,340,{chart:1});
    k.person(c,740,815,.64,{below:{y:270,h:340},fill:k.C.leaf,mood:'serious',pose:'screen'});
    k.line(c,[[790,695],[820,655]],{w:6});
    [0,1].forEach(i=>{
      const y=255+i*285;
      k.browser(c,1300,y,460,240,{chart:1});
      k.person(c,1180,y+235,.64,{friend:!i,mood:'happy',pose:'look',gazeX:4});
      const p=k.seg(t,17.85+i*.35,18.6+i*.35);
      // The moving object has the same chart as the page; it is not a key or account.
      // Route above each visitor's head, then enter the result screen from the side.
      const rail=y+40;
      const px=k.lerp(1100,1280,k.seg(p,.25,.85));
      const py=p<.85?k.lerp(420,rail,k.seg(p,0,.25)):k.lerp(rail,y+140,k.seg(p,.85,1));
      if(p<1) k.at(c,px,py,{alpha:1-p},g=>{
        k.rect(g,-40,-35,80,70,k.C.card,{r:12,shadow:false,edgeW:3});
        [0,1,2].forEach(j=>k.rect(g,-26+j*18,15-j*9,12,15+j*9,j===1?k.C.coral:k.C.leaf,{r:3,shadow:false,edge:false}));
      });
    });
  }
  function diary(c,k,x,y,w,h) {
    k.rect(c,x,y,w,h,k.C.paper,{r:18,shadow:false,edgeW:3});
    k.line(c,[[x+38,y+25],[x+38,y+h-25]],{w:4,color:k.C.coral});
    [0,1,2].forEach(i=>k.line(c,[[x+65,y+40+i*48],[x+w-30-(i%2)*45,y+40+i*48]],{w:8,color:k.C.gray}));
  }
  function ranking(c,k,x,y,w,h) {
    [0,1,2].forEach(i=>{
      const yy=y+i*h/3;
      k.circle(c,x+25,yy+22,17,i===0?k.C.mustard:k.C.paper,{shadow:false,edgeW:3});
      k.rect(c,x+65,yy+8,w-90-i*30,25,i===0?k.C.leaf:k.C.gray,{r:10,shadow:false,edge:false});
    });
  }
  function storage(c,t,k) {
    hint(c,k);
    const personal=t>=23.96&&t<25.98, sharedRank=t>=25.98;
    if(!personal&&!sharedRank) {
      k.text(c,'个人的',590,210,{size:56});
      k.text(c,'共享的',1390,210,{size:56});
    } else k.text(c,personal?'日记':'排行榜',960,210,{size:60});
    [0,1].forEach(i=>{
      const x=170+i*870;
      k.browser(c,x,290,710,330,{progress:0});
      if(personal&&i) k.lock(c,x+355,485,1.4);
      else if(personal||(!sharedRank&&!i)) diary(c,k,x+70,407,570,180);
      else ranking(c,k,x+80,410,550,170);
      k.person(c,x+170,815,.64,{below:{y:290,h:330},friend:!!i,mood:personal&&i?'serious':'happy',pose:personal?'rest':'screen'});
    });
  }
  function capacity(c,t,k) {
    k.rect(c,470,230,1130,470,k.C.card,{r:24});
    const both=t>=30.86;
    if(!both) k.text(c,'默认',1035,318,{size:42});
    k.text(c,'100 MB',920,424,{size:60,font:'mono',weight:500});
    if(both) {
      k.text(c,'2.5 万条记录',920,550,{size:56,font:'mono',weight:500});
      k.text(c,'先到为准',1050,738,{size:60});
      k.line(c,[[1260,422],[1330,422],[1330,550],[1260,550]],{w:5});
      k.line(c,[[1330,486],[1435,486]],{w:5});
      k.circle(c,1480,486,38,k.C.paper,{shadow:false,edgeW:5});
      k.line(c,[[1458,486],[1502,486]],{w:6});
    }
    k.person(c,255,790,1.1,{pose:both?'invite':'point',mood:'serious',gazeX:4});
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
    const shots = [[4.06, 6.85, "w30", [475, 410, 990, 165], "what-head"], [6.85, 9.68, "w31", [475, 375, 990, 165], null], [15.71, 17.85, "w33", [480, 402, 990, 235], null], [17.85, 20.62, "w34", [480, 365, 990, 235], null], [23.96, 26, "w36", [480, 330, 990, 215], null], [27.93, 32.62, "w37", [475, 410, 990, 100], null]];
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
    if(id==='w36') {
      const reminder='主人或编辑者改页面后，能读到';
      const width=k.measure(c,reminder,{size:36,weight:500})+40;
      k.rect(c,960-width/2,660,width,56,k.C.paper,{r:14,edgeW:2,shadow:false});
      k.text(c,reminder,960,688,{size:36,weight:500});
    }
    return true;
  }
  function scene(c,t,k) {
    if(t<2.99) intro(c,t,k);
    else if(t<6.85) call(c,t,k);
    else if(t<10.73) usage(c,t,k);
    else if(t<15.69) connected(c,t,k);
    else if(t<17.85) ownConnection(c,k);
    else if(t<20.62) shared(c,t,k);
    else if(t<27.93) storage(c,t,k);
    else capacity(c,t,k);
  }

  MS.chapter({ id: 8, title: "页面还能做什么", dur: 33, captions, cues,
    draw(ctx, t, k) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, k.W, Math.min(879, k.H)); ctx.clip();
      ctx.scale(k.W / 1920, k.H / 1080);
      const base = k;
      k = { ...base,
        browser: (c,x,y,w,h,o={}) => base.browser(c,x,y,w,h,{...o,rich:true}),
        person: (c,x,y,s,o={}) => base.person(c,x,y,s,{...o,
          hair:o.friend?'bun':o.fill===base.C.leaf?'cap':'tuft',alive:true,t,seed:x/300})
      };
      k.room(ctx,t,{variant:'meeting',windowSide:false,floorPlant:false});
      // Keep the props clear of per-person usage bars and the shared-result route.
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<6.9)||(t>=10.7&&t<15.7)||(t>=23.96&&t<26))) { k.deskProps(ctx,t,(t>=6.85&&t<10.73)||t>=27.93?555:910,770,.85,{avoid:t>=27.93?[{x:460,y:230,w:1140,h:550}]:[]}); }
      k.pet(ctx,t,1830,760,.8,{reactAt:4.85,pose:'sit',perch:'cabinet',facing:-1});
      const evidence=realEvidence(ctx,t,k);
      if(!evidence) scene(ctx, t, k);
      if(!evidence) k.reaction(ctx,355,505,'bulb',t-4.85,{s:1.05});
      ctx.restore();
    }
  });
})();
