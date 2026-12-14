// STYLE v3. Local-time-only animation; frozen narration metadata.
(function () {
  const MS = window.MS;
  // The quote is below the first viewport: show the real head, then zoom the scrolled image.
  function documentShot(c,t,k,id,start,src,options={}) {
    const elapsed=t-start, intro=elapsed<.8;
    const {headId='code-head',...extra}=options;
    k.shot(c,intro?headId:id,{x:192,y:210,w:1536,h:530,
      src:intro?[0,0,1920,945]:src,
      head:intro?undefined:{id,src:[0,0,1920,945],to:src},elapsed,
      label:headId==='code-head'?'原文 · code.claude.com':'原文 · support.claude.com',
      ...extra,highlight:intro?[]:extra.highlight,
      highlightTime:t-(start+1.25),fade:intro?[0,50]:[40,40]});
    k.person(c,205,820,.85,{pose:'screen',mood:'serious'});
    k.person(c,1790,820,.75,{friend:true,facing:-1,pose:'look',mood:'serious'});
  }
  function evidence(c,t,k) {
    if(t>=.90&&t<5.87) {
      documentShot(c,t,k,'c38',.90,[530,330,820,280]); return true;
    }
    if(t>=7.43&&t<12.91 || t>=17.43&&t<19.66) {
      const network=t<12.91;
      k.shot(c,network?'c39':'c38',{x:192,y:210,w:1536,h:530,
        src:network?(t<10.52?[530,418,820,145]:[530,565,820,235]):[530,330,820,280],label:'原文 · code.claude.com',
        highlight:network?(t<10.52?[[918,432,339,27],[956,462,212,27]]:
          [[786,577,426,27],[786,637,156,27]]):[[1014,474,283,30],[544,516,680,30]],
        fade:[40,40],highlightTime:t-(network?(t<10.52?7.43:10.52):17.43)});
    } else if(t>=31.29&&t<34.57) {
      k.shot(c,'what-head',{x:192,y:210,w:1536,h:530,src:[500,970,960,110],
        label:'原文 · support.claude.com',highlight:[[518,985,534,30]],
        head:{id:'what-head',src:[0,0,1920,1080],to:[500,970,960,110]},
        elapsed:t-31.29,highlightTime:t-32.54,fade:[0,0]});
    } else return false;
    k.person(c,205,820,.85,{pose:'screen',mood:'serious'});
    k.person(c,1790,820,.75,{friend:true,facing:-1,pose:'look',mood:'serious'});
    return true;
  }
  function hint(c,k) { k.text(c,'示意',1780,155,{size:36,weight:500,align:'right'}); }
  function bubble(c,k,x,y,fill) {
    k.rect(c,x,y,120,60,fill,{r:22,shadow:false,edgeW:4});
    k.line(c,[[x+30,y+60],[x+24,y+76],[x+48,y+60]],{w:4});
  }
  function feature(c,k,x,y,w,disabled,connector,label=false) {
    const ink=disabled?k.C.disabled:k.C.ink, fill=disabled?k.C.gray:k.C.paper;
    k.rect(c,x,y,w,86,fill,{r:18,shadow:false,edgeW:4,edgeColor:ink});
    if(label) {
      k.text(c,connector?'连接器':'Claude',x+w/2,y+43,{size:42});
    } else if(connector) {
      k.rect(c,x+22,y+22,45,42,fill,{r:8,shadow:false,edgeColor:ink,edgeW:3});
      k.line(c,[[x+28,y+34],[x+60,y+34]],{color:ink,w:3});
      k.line(c,[[x+83,y+44],[x+w-22,y+44]],{color:ink,w:4});
    } else {
      k.line(c,[[x+24,y+34],[x+w-50,y+34]],{color:ink,w:5});
      k.line(c,[[x+w-34,y+24],[x+w-24,y+34],[x+w-34,y+44]],{color:ink,w:4});
    }
  }
  function accessPage(c,k,x,disabled,comments,labels=false) {
    k.browser(c,x,235,760,390);
    // Identical basic content remains intact in both windows.
    k.rect(c,x+28,330,704,270,k.C.card,{edge:false,shadow:false,r:12});
    k.pageContent(c,x+48,340,664,80,1,0,{rich:true});
    k.rect(c,x+28,438,704,162,k.C.card,{edge:false,shadow:false,r:12});
    feature(c,k,x+48,445,300,disabled,false,labels); feature(c,k,x+380,445,330,disabled,true,labels);
    if(comments) {
      bubble(c,k,x+80,548,k.C.paper);
      k.line(c,[[x+102,568],[x+176,568]],{w:4,color:k.C.gray});
      k.line(c,[[x+102,585],[x+154,585]],{w:4,color:k.C.gray});
    }
  }
  function access(c,t,k) {
    hint(c,k);
    accessPage(c,k,140,false,true);
    accessPage(c,k,1020,t>=22.79,false,t>=24.52&&t<27.43);
    k.link(c,810,287,.65); k.link(c,1690,287,.65);
    k.person(c,270,817,.7,{below:{y:235,h:390},pose:'screen',mood:'serious'});
    k.person(c,1680,817,.7,{below:{y:235,h:390},friend:true,facing:-1,pose:'screen',mood:t>=22.79?'confused':'expect'});
    if(t<24.52) k.text(c,'没登录',1400,190,{size:42});
    else if(t<27.43) {
      // Labels live inside their corresponding disabled controls.
    } else if(t<28.59) {
      k.text(c,'不工作',1400,190,{size:52});
      const p=k.easeOut(k.seg(t,27.43,27.8)); k.cursor(c,1300-22*p,510-15*p,1);
    } else k.text(c,'评论看不到',1400,705,{size:52});
  }
  function loading(c,t,k) {
    hint(c,k); k.browser(c,700,235,1080,500);
    k.person(c,240,810,1.05,{pose:'point',mood:'serious'});
    if(t<10.5) {
      const p=k.easeOut(k.seg(t,7.41,8.05));
      [360,530].forEach((y,i)=>{
        k.line(c,[[430,y],[670,y]],{color:k.C.leaf,w:5});
        k.rect(c,490+210*p,y-35,86,70,k.C.card,{r:16,shadow:false});
        // Letter-like paths and code brackets are drawn shapes, not extra text.
        if(i===0) k.line(c,[[512+210*p,y+16],[533+210*p,y-18],[554+210*p,y+16]],{w:4});
        else { k.line(c,[[522+210*p,y-15],[510+210*p,y],[522+210*p,y+15]],{w:4}); k.line(c,[[548+210*p,y-15],[560+210*p,y],[548+210*p,y+15]],{w:4}); }
      });
      if(t>=7.41) {k.text(c,'Google Fonts',650,325,{size:42,align:'right'}); k.text(c,'公共代码站',650,495,{size:42,align:'right'});}
    } else {
      k.text(c,'别的外部请求',960,180,{size:60});
      k.line(c,[[420,470],[635,470]],{w:5,color:k.C.gray}); k.lock(c,675,470,.95);
      k.circle(c,450+140*k.easeOut(k.seg(t,10.5,10.95)),470,15,k.C.coral,{shadow:false});
      // The accepted loading paths and normal page remain visible.
      [330,650].forEach(y=>k.line(c,[[590,y],[760,y]],{w:5,color:k.C.leaf}));
    }
  }
  function download(c,t,k) {
    hint(c,k); k.text(c,'不能自己发起下载',960,180,{size:60});
    k.browser(c,200,260,1050,450);
    const p=k.easeOut(k.seg(t,12.91,13.5));
    k.rect(c,1110+p*80,390,110,140,k.C.card,{r:16});
    k.line(c,[[1275,460],[1410,460]],{w:6}); k.lock(c,1455,460,1);
    k.person(c,1700,805,1,{facing:-1,pose:'look',mood:'serious'});
  }
  function system(c,t,k) {
    const p=k.easeOut(k.seg(t,17.41,17.86));
    k.text(c,t<17.41?'带后台的系统':'自己部署',960,180,{size:64});
    k.rect(c,350,265,1280,470,k.C.paper,{r:36,edgeColor:p?k.C.leaf:k.C.gray});
    k.browser(c,410,310,750,360);
    k.rect(c,1260,340,270,295,k.C.card,{r:28});
    [0,1,2].forEach(i=>{k.rect(c,1290,375+i*75,210,48,k.C.gray,{r:12,shadow:false,edgeW:3}); k.circle(c,1465,399+i*75,6,k.C.leaf,{edge:false,shadow:false});});
    k.line(c,[[1160,515],[1260,515]],{w:5});
    k.person(c,230,810,1,{pose:t<17.41?'look':'point',mood:'serious'});
  }
  function templates(c,t,k) {
    k.text(c,'测试中',960,190,{size:60});
    [460,1030].forEach((x,i)=>{
      k.rect(c,x,295,440,355,k.C.card,{r:28});
      if(i===0) {for(let j=1;j<4;j++) {k.line(c,[[x+45,335+j*65],[x+395,335+j*65]],{w:3,color:k.C.gray}); k.line(c,[[x+45+j*85,335],[x+45+j*85,600]],{w:3,color:k.C.gray});}}
      else [[55,55],[220,90],[125,210]].forEach(([a,b],j)=>k.rect(c,x+a,295+b,130,85,j===1?k.C.coral:k.C.mustard,{r:16,shadow:false,edgeW:3}));
      if(t>=32.54) k.text(c,i?'白板模板':'表格',x+220,720,{size:48});
    });
    k.person(c,240,810,1,{pose:'invite',mood:'serious'});
  }
  function plans(c,t,k) {
    hint(c,k); k.text(c,'不同套餐，功能不一样',960,190,{size:60});
    [480,900,1320].forEach((x,i)=>{
      k.rect(c,x,310,330,370,k.C.card,{r:28});
      for(let j=0;j<3;j++) {
        k.line(c,[[x+115,390+j*90],[x+275,390+j*90]],{color:k.C.gray,w:8});
        if((i+j)%3!==0) k.line(c,[[x+42,390+j*90],[x+58,405+j*90],[x+87,373+j*90]],{w:5,color:k.C.leaf});
      }
    });
    k.person(c,250,810,1,{pose:'look',mood:'serious',gazeX:4});
  }
  MS.chapter({ id: 10, title: "冷水", dur: 38,
    captions: [[0.34, 2.15, "也别把它想得太神"], [2.13, 5.85, "第一，它就是一张网页，没有自己的后台"], [5.87, 7.43, "能从外面加载的"], [7.41, 10.52, "只有谷歌字体和几个公共代码站"], [10.5, 12.89, "别的外部请求，都会被拦"], [12.91, 15.5, "下载也不能由页面自己发起"], [15.48, 17.43, "真要做带后台的系统"], [17.41, 19.64, "官方建议你自己部署"], [19.66, 22.81, "第二，拿着公开链接、又没登录的人"], [22.79, 24.5, "看到的会少一截"], [24.52, 27.45, "用到 Claude 和连接器的部分"], [27.43, 28.61, "对他们不工作"], [28.59, 30.26, "评论，他们也看不到"], [30.28, 32.56, "第三，好些功能还在测试"], [32.54, 34.59, "比如表格和白板模板"], [34.57, 37.62, "不同套餐，能用的功能也不一样"]],
    cues: [[10.5, "catch", 0.12, 0.9]],
    draw(ctx, t, k) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, k.W, Math.min(880, k.H)); ctx.clip();
      ctx.scale(k.W / 1920, k.H / 1080);
      // Local adapters preserve each shot's timing, controls and chart progression.
      const base=k;
      k={...base,
        browser:(c,x,y,w,h,o={})=>base.browser(c,x,y,w,h,{...o,rich:true}),
        person:(c,x,y,s,o={})=>base.person(c,x,y,s,{...o,alive:true,t,seed:x/300,hair:o.friend?'bun':o.fill===base.C.leaf?'cap':'tuft'})
      };
      k.room(ctx,t,{variant:'desk',windowSide:t>=19.66&&t<30.28?false:'left',floorPlant:false});
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<19.7))) { k.deskProps(ctx,t,900,791,.9); }
      // A quiet lean acknowledges the disabled controls without a celebratory hop.
      const notice=Math.sin(Math.PI*k.seg(t,22.79,23.59));
      k.at(ctx,390,844,{rot:-.035*notice},g=>k.pet(g,t,0,0,1.1,{pose:'lie'}));
      if(evidence(ctx,t,k)) { ctx.restore(); return; }
      if(t>=19.66&&t<30.28&&MS.imgMeta?.['product-public-logged-out']) {
        k.shot(ctx,'product-public-logged-out',{x:192,y:210,w:1536,h:530,label:'实拍 · 公开链接未登录视图'});
        k.person(ctx,205,820,.85,{pose:'screen',mood:'serious'});
        ctx.restore(); return;
      }
      if(t<5.87) {
        hint(ctx,k); const p=k.easeOut(k.seg(t,.34,.74));
        k.browser(ctx,450,210+32*p,1100,460); k.rect(ctx,430,725,1140,24,k.C.card,{r:12});
        k.person(ctx,260,805,1.05,{pose:'screen',mood:t<.74?'expect':'serious'});
        if(t>=2.13) k.text(ctx,'没有自己的后台',1000,180,{size:60});
      } else if(t<12.91) loading(ctx,t,k);
      else if(t<15.48) download(ctx,t,k);
      else if(t<19.66) system(ctx,t,k);
      else if(t<30.28) access(ctx,t,k);
      else if(t<34.57) templates(ctx,t,k);
      else plans(ctx,t,k);
      k.reaction(ctx,1575,666,'drop',t-22.79,{s:.65,duration:.65});
      ctx.restore();
    }
  });
})();
