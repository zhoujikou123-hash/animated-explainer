// STYLE v3 · chapter-local room, detail and deterministic reactions.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.34,
    1.67,
    "先说它是什么"
  ],
  [
    1.65,
    3.21,
    "官方的定义很宽"
  ],
  [
    3.19,
    5.98,
    "你会拿给别人看的东西，都算"
  ],
  [
    6.0,
    7.97,
    "设计稿、幻灯片、文档"
  ],
  [
    7.95,
    9.68,
    "数据看板、小工具"
  ],
  [
    9.66,
    10.17,
    "都行"
  ],
  [
    10.15,
    13.58,
    "它开在对话旁边，你能改，能回来找"
  ],
  [
    13.56,
    14.62,
    "也能分享"
  ]
];
  // Shared silhouettes make the five examples recognizable at both scales.
  function example(ctx,k,kind,x,y,w) {
    k.at(ctx,x,y,{s:w/400},g=>{
      const {C}=k, flat={shadow:false,edge:false,r:8};
      k.rect(g,0,0,400,260,C.paper,{r:16,shadow:false,edgeW:4});
      if(kind===0){
        // Design canvas: tool rail, palette, selected geometric composition.
        k.rect(g,12,12,42,236,C.card,flat);
        [C.mustard,C.coral,C.leaf].forEach((c,i)=>k.rect(g,21,28+i*57,24,35,c,flat));
        k.rect(g,75,25,300,210,C.card,{r:4,shadow:false,edgeW:3});
        k.rect(g,102,52,125,145,C.mustard,flat);
        k.circle(g,260,113,57,C.coral,{shadow:false,edgeW:3});
        k.paper(g,c=>{c.beginPath();c.moveTo(225,206);c.lineTo(337,206);c.lineTo(296,143);c.closePath();},C.leaf,{shadow:false,edgeW:3});
        [[95,45],[235,45],[95,204],[235,204]].forEach(([xx,yy])=>k.rect(g,xx-5,yy-5,10,10,C.card,{r:0,shadow:false,edgeW:2}));
      }else if(kind===1){
        // A 16:9 slide plus pagination dots, not a generic card.
        k.rect(g,20,10,360,202.5,C.card,{r:4,shadow:false,edgeW:3});
        k.line(g,[[44,42],[240,42]],{w:12});
        [0,1,2].forEach(i=>k.line(g,[[44,83+i*33],[190-i*12,83+i*33]],{w:7,color:C.gray}));
        [58,95,125].forEach((h,i)=>k.rect(g,242+i*38,185-h,25,h,[C.leaf,C.coral,C.mustard][i],flat));
        [0,1,2,3,4].forEach(i=>k.circle(g,152+i*24,237,6,i===1?C.mustard:C.gray,{shadow:false,edge:false}));
      }else if(kind===2){
        k.rect(g,110,10,180,240,C.card,{r:5,shadow:false,edgeW:3});
        k.line(g,[[130,40],[257,40]],{w:11});
        [0,1,2].forEach(group=>[0,1,2].forEach(i=>k.line(g,[[130,72+group*56+i*13],[265-(i===2?37:0),72+group*56+i*13]],{w:5,color:C.gray})));
      }else if(kind===3){
        // Metric tiles use abstract marks; no invented data or extra labels.
        [0,1,2].forEach(i=>{
          k.rect(g,18+i*126,15,112,62,C.card,{r:7,shadow:false,edgeW:2});
          k.line(g,[[32+i*126,31],[73+i*126,31]],{w:5,color:C.gray});
          k.line(g,[[32+i*126,54],[62+i*126,54]],{w:13,color:C.ink});
          k.line(g,[[82+i*126,57],[99+i*126,42]],{w:5,color:C.leaf});
        });
        k.rect(g,18,92,175,150,C.card,{r:6,shadow:false,edgeW:2});
        [45,78,106].forEach((h,i)=>k.rect(g,40+i*46,221-h,29,h,[C.mustard,C.coral,C.leaf][i],flat));
        k.rect(g,207,92,175,150,C.card,{r:6,shadow:false,edgeW:2});
        [130,172,214].forEach(yy=>k.line(g,[[223,yy],[364,yy]],{w:3,color:C.gray}));
        k.line(g,[[223,209],[258,166],[292,184],[326,131],[364,116]],{w:7,color:C.leaf});
      }else{
        // Input -> action button -> result panel.
        k.rect(g,25,25,238,62,C.card,{r:10,shadow:false,edgeW:3});
        k.line(g,[[42,56],[164,56]],{w:8,color:C.gray});
        k.line(g,[[180,40],[180,72]],{w:3});
        k.rect(g,280,25,95,62,C.mustard,{r:12,shadow:false,edgeW:3});
        k.line(g,[[301,56],[352,56]],{w:4});
        k.line(g,[[340,45],[353,56],[340,67]],{w:4});
        k.line(g,[[200,99],[200,125]],{w:4,color:C.leaf});
        k.rect(g,25,140,350,94,C.card,{r:12,shadow:false,edgeW:3});
        k.line(g,[[48,184],[62,199],[91,169]],{w:7,color:C.leaf});
        [0,1].forEach(i=>k.line(g,[[117,174+i*26],[330-i*55,174+i*26]],{w:9,color:i?C.gray:C.ink}));
      }
    });
  }
  function collection(ctx,k,p=1) {
    const spread=150+735*p;
    for(let i=0;i<5;i++)example(ctx,k,i,1015-spread/2+i*spread/4-92,390,184);
  }
  function content(ctx,t,k) {
    if(t<1.67)return;
    if(t<3.21){
      const p=k.easeOut(k.seg(t,1.67,2.65)), half=150+380*p;
      k.rect(ctx,1015-half,325,half*2,265,k.C.paper,{shadow:false,edgeW:4});
      collection(ctx,k,p);
      return;
    }
    if(t<6){k.pageContent(ctx,510,330,950,340,1);return;}
    if(t>=9.66){collection(ctx,k);return;}
    const kind=t<6.65?0:t<7.3?1:t<7.95?2:t<8.75?3:4;
    example(ctx,k,kind,735,310,560);
    if(kind===4)k.cursor(ctx,1170,390,1);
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
  function evidence(ctx,t,k) {
    if(t>=.40&&t<5.98) {
      evidenceCard(ctx,t,k,'w05',{src:[480,390,980,220],
        head:{id:'what-head',src:[0,0,1920,945],to:[480,438,980,220]},
        elapsed:t-.40,headHold:.8,zoomDuration:.45,highlightTime:t-1.65});
    } else if(t>=10.15&&t<13.56) {
      evidenceCard(ctx,t,k,'w07',{src:[480,365,980,220],highlightTime:t-10.15});
    } else return false;
    return true;
  }
  function product(ctx,t,k) {
    if(!((t>=6&&t<10.15)||(t>=13.56&&t<15))||!MS.imgMeta?.['product-editor'])return false;
    evidenceCard(ctx,t,k,'product-editor',{label:'实拍 · claude.ai',highlight:[]});return true;
  }
  MS.chapter({id:2,title:'它是什么',dur:15,captions,
    cues:[[6,'flip',.10,1],[13.56,'click',.12,1]],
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
      k.room(ctx,t,{variant:'cafe',windowSide:t<10.17?'left':false,floorPlant:false});
      if(evidence(ctx,t,k)||product(ctx,t,k)){ctx.restore();return;}
      // Foreground windows cover the tabletop throughout this chapter; omit its props.
      k.pet(ctx,t,t<10.17?180:450,t<10.17?488:844,1.05,{reactAt:8.75,pose:'sit'});

      k.text(ctx,'示意',1780,155,{size:36,weight:500,align:'right'});
      if(t<10.17){
        const dy=24*(1-k.easeOut(k.seg(t,.34,.74)));
        k.at(ctx,0,dy,{},g=>{k.browser(g,440,200,1150,540,{progress:0});content(g,t,k);});
        if(t<1.67)k.text(ctx,'Artifact',1015,440,{size:64});
        k.person(ctx,260,790,1.08,{pose:t<3.21?'invite':'screen',mood:t<3.21?'expect':'happy',gazeX:4});
        if(t>=3.21)k.person(ctx,1730,790,.85,{friend:true,facing:-1,pose:t>=8.75?'point':'look',mood:'happy'});
      }else{
        k.workWindow(ctx,340,220,520,470,{rows:6,progress:1,cursor:false});
        // A brief pullback and return keeps the same page visible.
        const pull=Math.sin(Math.PI*k.seg(t,11.65,13.3));
        k.at(ctx,1330,460,{s:1-.05*pull},g=>k.browser(g,-430,-260,860,520,{chart:k.seg(t,10.4,11.3),share:t>=13.58}));
        k.person(ctx,200,800,1.03,{pose:'screen',mood:'happy'});
        if(t<11.5)k.cursor(ctx,1170,520-60*k.seg(t,10.4,11.3),1);
        if(t>=13.58)k.cursor(ctx,1620,350,1.1);
      }
      k.reaction(ctx,1605,565,'bulb',t-8.75,{s:1.1});
      ctx.restore();
    }
  });
})();
