// STYLE v3 · chapter-local room, detail and deterministic reactions.
(function () {
  const MS = window.MS;
  const captions = [
  [
    0.31,
    1.13,
    "第三步，改"
  ],
  [
    1.11,
    4.31,
    "你说哪里不对，Claude 改完再发"
  ],
  [
    4.29,
    5.81,
    "还是同一个链接"
  ],
  [
    5.83,
    8.12,
    "每发一次，就多一个版本"
  ],
  [
    8.1,
    11.31,
    "那两个人同时改，会不会互相盖掉？"
  ],
  [
    11.29,
    13.46,
    "官方说的，会被拦下来"
  ],
  [
    13.48,
    14.85,
    "别人先发了新版"
  ],
  [
    14.83,
    17.35,
    "Claude 手里那份就旧了"
  ],
  [
    17.33,
    19.38,
    "它拿旧的去发，会被拒绝"
  ],
  [
    19.4,
    22.62,
    "它得把改动挪到新版本上，再发一次"
  ]
];
  function hint(ctx,k,version=false){k.text(ctx,version?'版本示例':'示意',1780,155,{size:36,weight:500,align:'right'});}
  // Additions occupy distinct rows; the green row never moves during the merge.
  function addition(ctx,k,x,y,w,color){
    k.rect(ctx,x,y,w,52,color,{r:12,shadow:false,edgeW:3});
    k.line(ctx,[[x+20,y+26],[x+w-25,y+26]],{w:7,color:k.C.ink});
  }
  function versionPage(ctx,k,x,y,w,h,o={}){
    k.browser(ctx,x,y,w,h,{progress:0});k.link(ctx,x+w-80,y+52,.65);
    k.line(ctx,[[x+50,y+135],[x+w*.55,y+135]],{w:18});
    k.line(ctx,[[x+50,y+180],[x+w*.7,y+180]],{w:11,color:k.C.gray});
    // Quiet page furniture above the change rows; never fill the merge destination.
    [0,1,2].forEach(i=>k.rect(ctx,x+w-190+i*45,y+110,32,58-i*12,
      i===1?k.C.coral:k.C.leaf,{r:6,shadow:false,edge:false}));
    k.line(ctx,[[x+w-205,y+184],[x+w-35,y+184]],{w:3,color:k.C.gray});
    if(o.green)addition(ctx,k,x+50,y+215,w-100,k.C.leaf);
    if(o.pink)addition(ctx,k,x+50,y+285,w-100,k.C.coral);
    if(o.version)k.text(ctx,o.version,x+w/2,y-38,{size:48,font:'mono',weight:500});
  }
  function arrow(ctx,k,x1,y,x2){k.line(ctx,[[x1,y],[x2,y]],{w:5});k.line(ctx,[[x2-14,y-13],[x2,y],[x2-14,y+13]],{w:5});}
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
    if(t>=3.06&&t<5.83) {
      evidenceIntro(ctx,t,k,'c11',3.06,'code-head',[510,290,850,190],[510,270,850,380]);
    } else if(t>=5.83&&t<8.10) {
      evidenceCard(ctx,t,k,'c12',{src:[510,405,850,235],
        highlight:[[665,432,248,30]],highlightTime:t-5.83});
    } else if((t>=11.31&&t<13.48)||(t>=17.35&&t<19.40)) {
      evidenceCard(ctx,t,k,'c13',{src:[510,350,850,205],highlightTime:t-(t<13.48?11.31:17.35)});
    } else return false;
    return true;
  }
  function product(ctx,t,k) {
    // Conflict and merge remain examples even when a version-entry screenshot arrives.
    if(!(t>=0&&t<3.06)||!MS.imgMeta?.['product-version'])return false;
    evidenceCard(ctx,t,k,'product-version',{label:'实拍 · claude.ai',highlight:[]});return true;
  }
  MS.chapter({id:4,title:'改',dur:23,captions,
    cues:[[1.11,'flip',.10,1],[4.29,'tick',.14,1],[5.83,'flip',.10,1],[13.48,'catch',.14,1],[17.33,'catch',.18,.85],[21.25,'click',.14,1]],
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
      k.room(ctx,t,{variant:'meeting',windowSide:t<8.10?'left':false,floorPlant:false});
      if(evidence(ctx,t,k)||product(ctx,t,k)){ctx.restore();return;}
      k.deskProps(ctx,t,1010,767,1.05,{avoid:t>=8.10&&t<19.4?[]:[{x:440,y:200,w:1240,h:620}]});
      k.pet(ctx,t,510,844,1.25,{reactAt:21.9,pose:'stretch'});
      // Behind the foreground: links, locks and version text stay fully clear.
      k.celebrate(ctx,t,{at:21.9,x:1100,y:450,seed:4,count:44,rx:650,ry:310});

      hint(ctx,k,t>=5.83);
      if(t<5.83){
        k.browser(ctx,440,200,1150,540,{chart:k.easeOut(k.seg(t,1.13,3.8))});k.link(ctx,1490,252,.7);
        k.person(ctx,260,790,1.08,{pose:'screen',mood:t<4.31?'serious':'happy'});
        if(t<1.13){k.text(ctx,'改',1020,150,{size:60});k.rect(ctx,488,562,264,69,k.C.coral,{r:20,shadow:false});}
        else if(t<4.31){
          k.workWindow(ctx,1050,610,500,200,{label:'Claude',progress:k.seg(t,1.13,3.8),rows:2,cursor:t<3.8});
          k.cursor(ctx,710,445-40*k.seg(t,1.13,3.8),.9);
        }else{k.text(ctx,'同一个链接',1000,150,{size:60});k.cursor(ctx,1510,290,1);}
      }else if(t<8.10){
        versionPage(ctx,k,440,200,1050,540,{green:true});
        k.text(ctx,'v1',1650,355,{size:48,font:'mono',weight:500});
        if(t>=6.55){k.line(ctx,[[1650,405],[1650,455]],{w:5});k.line(ctx,[[1638,443],[1650,455],[1662,443]],{w:5});k.text(ctx,'v2',1650,505,{size:48,font:'mono',weight:500});}
        k.person(ctx,260,790,1.08,{pose:'screen',mood:'happy'});
      }else if(t<19.4){
        const blocked=t>=11.31&&t<13.48, rejected=t>=17.35;
        const retreat=rejected?18*k.easeOut(k.seg(t,17.35,17.6)):0;
        versionPage(ctx,k,140-retreat,250,760,370,{pink:true,version:!blocked&&!rejected?'v1':''});
        versionPage(ctx,k,1020,250,760,370,{green:t>=13.48,version:t>=13.48?'v2':''});
        if(t<11.31)k.text(ctx,'互相盖掉？',1390,210,{size:60});
        if(blocked||rejected){
          k.lock(ctx,960,435,.8);arrow(ctx,k,865-retreat,500,925-retreat);
          k.text(ctx,rejected?'被拒绝':'会被拦下来',550,210,{size:60});
        }
        k.person(ctx,250,820,.62,{below:{y:250,h:370},pose:rejected?'look':'screen',mood:'confused',nod:rejected?.07*Math.sin(Math.PI*k.seg(t,17.35,17.9)):0});
        k.person(ctx,1660,820,.62,{below:{y:250,h:370},fill:k.C.leaf,pose:'screen',mood:t>=13.48?'happy':'serious'});
        // A work cursor and the other editor's pen distinguish the two sources.
        if(!rejected)k.cursor(ctx,810,565,.7);
        k.line(ctx,[[1700,691],[1740,656]],{w:9,color:k.C.leaf});
      }else{
        const zoom=k.easeInOut(k.seg(t,19.4,20.15));
        const x=k.lerp(1020,540,zoom),y=k.lerp(250,230,zoom),w=k.lerp(760,1120,zoom),h=k.lerp(370,510,zoom);
        // The old copy fades away; only its pink addition travels into the latest page.
        k.at(ctx,0,0,{alpha:1-zoom},g=>versionPage(g,k,122,250,760,370));
        versionPage(ctx,k,x,y,w,h,{green:true});
        const merge=k.easeInOut(k.seg(t,20.15,21.25));
        addition(ctx,k,k.lerp(172,x+50,merge),k.lerp(535,y+285,merge),k.lerp(660,w-100,merge),k.C.coral);
        if(t>=21.25)k.text(ctx,'v2→v3',1100,155,{size:48,font:'mono',weight:500});
        if(t>=21.25){
          const p=k.seg(t,21.25,21.9);k.line(ctx,[[x+50,y+h-65],[x+50+(w-100)*p,y+h-65]],{w:8,color:k.C.leaf});
        }
        k.person(ctx,290,825,.8,{pose:t<21.9?'look':'invite',mood:t<21.9?'serious':'happy',nod:.09*Math.sin(Math.PI*k.seg(t,21.9,22.4))});
      }
      k.reaction(ctx,360,575,'bulb',t-4.31,{s:1.1});
      // Wait until both additions are in place and the republish is complete.
      k.reaction(ctx,410,610,'bulb',t-21.9,{s:1.1});
      ctx.restore();
    }
  });
})();
