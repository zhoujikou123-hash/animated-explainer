// STYLE v3 · chapter-local room, detail and deterministic reactions.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.34,
    1.95,
    "我们来看它怎么走"
  ],
  [
    1.93,
    2.74,
    "第一步，写"
  ],
  [
    2.72,
    6.21,
    "你提需求，Claude 写出一整页网页"
  ],
  [
    6.23,
    9.0,
    "文字、图、按钮，都在这一页里"
  ],
  [
    8.98,
    10.35,
    "第二步，发布"
  ],
  [
    10.37,
    13.55,
    "Claude 把它发到 claude.ai"
  ],
  [
    13.53,
    14.96,
    "给你一个私人链接"
  ],
  [
    14.94,
    17.34,
    "官方说的，它一开始只对你可见"
  ],
  [
    17.36,
    18.84,
    "你不分享，谁都看不到"
  ],
  [
    18.82,
    21.87,
    "Claude Code 的文档还写了一句"
  ],
  [
    21.89,
    25.67,
    "内容适合做成网页，Claude 可以自己发"
  ],
  [
    25.65,
    28.24,
    "我的理解是，反正只有你看得到"
  ],
  [
    28.22,
    29.12,
    "风险很小"
  ]
];
  function hint(ctx,k){k.text(ctx,'示意',1780,155,{size:36,weight:500,align:'right'});}
  function flower(ctx,k,x,y){
    for(let i=0;i<6;i++){const a=i*Math.PI/3;k.ellipse(ctx,x+42*Math.cos(a),y+42*Math.sin(a),29,29,k.C.coral,{shadow:false,edgeW:4});}
    k.circle(ctx,x,y,26,k.C.mustard,{shadow:false});
    k.line(ctx,[[x,y+70],[x,y+145]],{w:8,color:k.C.leaf});
  }
  function pair(ctx,t,k){
    k.browser(ctx,140,180,760,370);k.browser(ctx,1020,180,760,370,{locked:true});
    k.person(ctx,250,818,1,{below:{y:180,h:370},pose:'invite'});
    k.person(ctx,1670,818,1,{below:{y:180,h:370},friend:true,facing:-1,mood:'confused',pose:'look',lean:-.06*Math.sin(Math.PI*k.seg(t,15,15.55))});
    k.text(ctx,'只有你',960,730,{size:64});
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
    if(t>=13.69&&t<17.36) {
      evidenceCard(ctx,t,k,'s02',{src:[470,270,1010,210],
        head:{id:'share-head',src:[0,0,1920,945],to:[470,396,1010,210]},
        elapsed:t-13.69,headHold:.8,zoomDuration:.45,highlightTime:t-14.94});
    } else if(t>=18.84&&t<21.89) {
      evidenceCard(ctx,t,k,'code-head',{src:[510,220,850,320],highlight:[],
        head:{id:'code-head',src:[0,0,1920,945],to:[510,220,850,320]},
        elapsed:t-18.84,headHold:.8,zoomDuration:.45});
    } else if(t>=21.89&&t<25.65) {
      evidenceCard(ctx,t,k,'c03',{src:[510,335,850,260],
        highlight:[[544.5,432,732,30],[544.5,474,54,30]],highlightTime:t-21.89});
    } else return false;
    return true;
  }
  function product(ctx,t,k) {
    if(!((t>=2.72&&t<13.69)||(t>=17.36&&t<18.84))||!MS.imgMeta?.['product-page-header'])return false;
    evidenceCard(ctx,t,k,'product-page-header',{label:'实拍 · claude.ai',highlight:[]});return true;
  }
  MS.chapter({id:3,title:'写和发布',dur:29.5,captions,
    cues:[[1.93,'tick',.12,1],[10.37,'catch',.16,1],[21.89,'catch',.12,1]],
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
      k.room(ctx,t,{variant:'desk',windowSide:false,floorPlant:false});
      if(evidence(ctx,t,k)||product(ctx,t,k)){ctx.restore();return;}
      // Keep the low work window and both privacy screens unobstructed.
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<15)||(t>=18.8&&t<29.5))) { k.deskProps(ctx,t,t>=14.96&&t<18.84?1120:800,790,1.05); }
      k.pet(ctx,t,1830,760,.85,{reactAt:10.37,pose:'sit',perch:'cabinet',facing:-1});
      // Behind the foreground: links, locks and version text stay fully clear.
      k.celebrate(ctx,t,{at:10.37,x:1015,y:450,seed:3,count:40,rx:655,ry:320});

      if(t<6.23){
        hint(ctx,k);const p=k.seg(t,2.74,5.95);
        k.workWindow(ctx,330,200,500,440,{label:t>=2.74?'Claude':'',progress:t<2.74?.18+.22*k.seg(t,0,1.95):.4+.6*p,rows:6,cursor:p<1});
        k.browser(ctx,900,200,880,540,{progress:p});
        if(t<3.5){
          // Layout placeholders show where the request will become a page.
          k.at(ctx,0,0,{alpha:.5*(1-k.seg(t,2.74,3.5))},g=>{
            k.rect(g,950,330,420,28,k.C.gray,{shadow:false,edge:false,r:8});
            k.rect(g,950,395,390,135,k.C.paper,{shadow:false,edgeW:3});
            k.rect(g,1380,330,330,270,k.C.paper,{shadow:false,edgeW:3});
            k.rect(g,950,570,200,62,k.C.paper,{shadow:false,edgeW:3});
          });
          k.line(ctx,[[840,510],[884,510]],{w:6,color:k.C.leaf});
          k.line(ctx,[[871,496],[886,510],[871,524]],{w:6,color:k.C.leaf});
        }
        k.person(ctx,210,810,1.05,{pose:'screen',mood:p<1?'expect':'happy'});
        if(t>=1.95&&t<2.74)k.text(ctx,'写',580,160,{size:60});
        if(t<3.5){const q=k.easeOut(k.seg(t,2.74,3.4));k.rect(ctx,350+130*q,690-200*q,360,100,k.C.card,{r:28});k.line(ctx,[[385+130*q,740-200*q],[385+225*(.18+.82*k.seg(t,0,1.6))+130*q,740-200*q]],{w:10,color:k.C.gray});k.cursor(ctx,650+100*q,760-200*q,.8);}
      }else if(t<14.96){
        hint(ctx,k);k.browser(ctx,440,200,1150,540,{address:t>=10.37&&t<13.55?'claude.ai':''});
        k.person(ctx,260,790,1.08,{pose:'screen',mood:'serious',gazeX:4});
        if(t<9){
          k.rect(ctx,1130,310,385,360,k.C.card,{shadow:false,edge:false});flower(ctx,k,1315,430);
          const x=t<7.1?650:t<8?1315:620, y=t<7.1?355:t<8?430:610;
          k.cursor(ctx,x+75,y+40,1);
        }else if(t<10.37)k.text(ctx,'发布',1015,150,{size:60});
        if(t>=10.37){k.lock(ctx,1660,410,.9);k.link(ctx,1490,252,.65);}
        if(t>=13.55)k.text(ctx,'私人链接',1015,150,{size:60});
      }else if(t<18.84){hint(ctx,k);pair(ctx,t,k);
      }else if(t<21.89){
        k.rect(ctx,620,185,840,600,k.C.card,{r:24});k.text(ctx,'Claude Code',1040,265,{size:60});
        for(let i=0;i<5;i++)k.line(ctx,[[700,365+i*70],[1350-(i%2)*160,365+i*70]],{w:15,color:k.C.gray});
        k.person(ctx,350,800,1.15,{pose:'look',mood:'serious'});
      }else if(t<25.65){
        hint(ctx,k);k.text(ctx,'可以自己发',1050,155,{size:60});const p=k.seg(t,21.89,23.1);
        k.workWindow(ctx,340,240,470,400,{progress:p,rows:5,cursor:p<1});
        k.browser(ctx,890,220,850,500,{progress:p});
        if(t>=23.1){k.link(ctx,1610,272,.75);k.lock(ctx,1795,450,.85);}
        k.person(ctx,210,805,1.02,{pose:'rest',mood:'serious'});
      }else{
        k.at(ctx,0,0,{alpha:.2},g=>{k.browser(g,520,210,1100,520);k.lock(g,1690,450,.9);});
        k.card(ctx,1030,440,600,180,'我的理解',{fill:k.C.coral,size:64});
        k.person(ctx,330,790,1.2,{pose:'rest',mood:'happy',nod:.05*Math.sin(Math.PI*k.seg(t,25.67,26.2))});
      }
      k.reaction(ctx,365,487,'bulb',t-10.37,{s:1.1});
      // Publishing succeeds, but the adjacent lock remains closed throughout.
      ctx.restore();
    }
  });
})();
