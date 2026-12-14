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
  function guestComparison(c,t,k) {
    // One continuous source/context label, one screenshot and one illustrative page.
    k.shot(c,'u01-logged-out',{x:160,y:240,w:700,h:420,src:[780,330,360,310],
      background:'#202020',highlight:[],label:'私人链接实拍 / 公开链接示意'});
    k.browser(c,1020,240,740,420);
    k.rect(c,1048,510,684,125,k.C.card,{r:20,shadow:false,edge:false});
    [1070,1410].forEach(x=>{
      k.rect(c,x,535,300,78,k.C.gray,{r:18,shadow:false,edgeColor:k.C.disabled,edgeW:4});
      k.line(c,[[x+25,574],[x+265,574]],{w:7,color:k.C.disabled});
    });
    k.person(c,205,820,.58,{pose:'screen',mood:'serious'});
    k.person(c,1790,820,.58,{friend:true,facing:-1,pose:'look',mood:'serious'});
  }
  function hint(c,k) { k.text(c,'示意',1780,155,{size:36,weight:500,align:'right'}); }
  function person(c,k,o={}) { k.person(c,260,810,1.08,{pose:'screen',mood:'serious',...o}); }
  function settings(c,k,t,start,candidate=false) {
    const p=k.easeOut(k.seg(t,start,start+.35));
    if(!p) return;
    k.at(c,-280,28*(1-p),{alpha:p},g=>{
      k.rect(g,1060,355,450,360,k.C.card,{r:28});
      [0,1,2].forEach(i=>{
        g.save(); if(candidate&&i===2) g.setLineDash([12,10]);
        k.rect(g,1090,385+i*98,390,78,k.C.paper,{r:18,shadow:false,edgeW:3,edgeColor:i===2?k.C.disabled:k.C.ink});
        g.restore();
        k.circle(g,1135,424+i*98,13,k.C.card,{edgeW:3,shadow:false});
        k.line(g,[[1180,424+i*98],[1430,424+i*98]],{color:k.C.gray,w:8});
      });
    });
  }
  function entry(c,t,k) {
    hint(c,k); person(c,k);
    k.browser(c,440,220,1150,510,{address:t>=2.02?'claude.ai/artifacts':''});
    if(t<2.02) {
      [385,510].forEach(y=>k.rect(c,1660,y,70,70,k.C.card,{r:14,shadow:false,edgeW:4}));
      k.cursor(c,1745,t<1?425:550,1);
    } else if(t<5.61) {
      // Keep the exact whitelisted URL; load the gallery beneath it.
      k.rect(c,470,325,1090,365,k.C.card,{r:18,edge:false,shadow:false});
      [0,1,2].forEach(i=>{
        const x=490+i*345, p=k.easeOut(k.seg(t,2.12+i*.55,3.25+i*.55));
        k.rect(c,x,355,315,280,k.C.paper,{r:28,edgeColor:k.C.gray});
        [0,1,2].forEach(j=>k.line(c,[[x+28,400+j*48],[x+28+(j===0?230:175)*p,400+j*48]],{w:12,color:k.C.gray}));
        const ready=k.easeOut(k.seg(t,4.1+i*.35,4.7+i*.35));
        if(ready>0) k.at(c,0,0,{alpha:ready},g=>k.browser(g,x,355,315,280,{chart:i*.3}));
      });
      if(t<3.2) k.line(c,[[1260,252],[1260,291]],{w:4});
      k.cursor(c,1280,295,1);
    } else {
      k.rect(c,470,325,1090,365,k.C.card,{r:18,edge:false,shadow:false});
      [0,1,2].forEach(i=>k.browser(c,490+i*345,355,315,280,{chart:i*.3}));
    }
  }
  function share(c,t,k) {
    hint(c,k); person(c,k);
    k.browser(c,440,220,1150,510,{share:t<9.99,sharePressed:t>=8.2});
    if(t>=9.99) k.text(c,'你的套餐',1015,180,{size:60});
    settings(c,k,t,8.2,true);
    if(t<8.55) { const p=k.easeInOut(k.seg(t,7.54,8.2)); k.cursor(c,k.lerp(1100,1451,p),k.lerp(600,360,p),1.2); }
    k.person(c,1730,810,.85,{friend:true,facing:-1,pose:'look',mood:'expect'});
  }
  function guest(c,t,k) {
    hint(c,k); person(c,k,{pose:'point'});
    if(t<17.22) k.text(c,'无痕窗口',960,180,{size:54});
    k.browser(c,440,260,1150,450);
    k.text(c,'未登录',1390,312,{size:42});
    k.rect(c,470,535,1090,145,k.C.card,{r:20,shadow:false,edge:false});
    [510,1040].forEach((x,i)=>{
      k.rect(c,x,565,480,86,k.C.gray,{r:20,shadow:false,edgeColor:k.C.disabled,edgeW:4});
      k.line(c,[[x+30,603],[x+360,603]],{w:7,color:k.C.disabled});
      if(i) k.rect(c,x+398,583,48,42,k.C.gray,{r:8,shadow:false,edgeColor:k.C.disabled,edgeW:3});
    });
    k.cursor(c,1015,661,1);
  }
  function finish(c,t,k) {
    hint(c,k);
    k.text(c,t<22.96?'让 Claude 去发':'分享你自己点',1020,180,{size:60});
    const p=k.easeOut(k.seg(t,20.44,21.3));
    k.workWindow(c,380,300,480,390,{progress:p,cursor:t<21.3});
    k.browser(c,920,260,810,420,{progress:p});
    person(c,k,{pose:t<22.96?'rest':'screen',mood:t>=23.55?'happy':'serious'});
    if(t>=22.96) {
      // Unlabelled share control: the only text is the whitelisted sentence.
      k.rect(c,1450,365,220,82,k.C.mustard,{r:22,shadow:false,edgeW:4});
      k.link(c,1560,405,.8);
      settings(c,k,t,23.2);
      if(t<23.55) {const q=k.easeOut(k.seg(t,22.96,23.2)); k.cursor(c,1490+65*q,490-80*q,1.1);}
      k.person(c,1780,815,.65,{friend:true,facing:-1,pose:'look',mood:'expect'});
    }
  }
  MS.chapter({ id: 11, title: "落点", dur: 24.5,
    captions: [[0.3, 2.0, "今天就能做两件事"], [2.02, 5.63, "第一，打开 claude.ai/artifacts"], [5.61, 7.52, "看看你做过的东西都在这"], [7.54, 10.01, "第二，挑一个页面，点「分享」"], [9.99, 12.35, "看看你的套餐能选哪几档"], [12.37, 15.03, "发公开链接以前，我的建议是"], [15.01, 17.24, "先用无痕窗口打开一次"], [17.22, 20.42, "没登录的人看到什么，你就知道了"], [20.44, 22.98, "记住一句话。让 Claude 去发"], [22.96, 24.12, "分享你自己点"]],
    cues: [[2.02, "tick", 0.12, 1], [8.2, "click", 0.16, 1], [15.01, "click", 0.12, 1], [20.44, "catch", 0.12, 1], [23.2, "click", 0.16, 1]],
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
      k.room(ctx,t,{variant:'living',windowSide:t>=15.03&&t<20.44?false:'left',cabinetX:450,floorPlant:false});
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<20.5))) { k.deskProps(ctx,t,468,832,1.1); }
      k.pet(ctx,t,t>=15.03&&t<20.44?390:180,t>=15.03&&t<20.44?844:488,1.05,{reactAt:21.3,pose:'sit'});
      if(t>=15.03&&t<20.44) {
        guestComparison(ctx,t,k); ctx.restore(); return;
      }
      if(t>=21.73) {
        documentShot(ctx,t,k,'s04',21.73,[475,330,460,145],
          {headId:'share-head',highlight:[[522,432,374,29]]});
        ctx.restore(); return;
      }
      const productId=t>=2.02&&t<7.54?'product-artifacts-list':
        t>=7.54&&t<12.37?'product-share-dialog':null;
      if(productId&&MS.imgMeta?.[productId]) {
        k.shot(ctx,productId,{x:192,y:210,w:1536,h:530,label:'实拍 · claude.ai'});
        k.person(ctx,205,820,.85,{pose:'screen',mood:'serious'});
        ctx.restore(); return;
      }
      if(t<7.54) entry(ctx,t,k);
      else if(t<12.37) share(ctx,t,k);
      else if(t<15.03) {
        k.at(ctx,0,0,{alpha:.3},g=>k.browser(g,440,220,1150,510));
        k.text(ctx,'我的建议',960,380,{size:64});
        k.rect(ctx,1110,580,390,110,k.C.paper,{r:26}); k.link(ctx,1305,635,1);
        person(ctx,k,{pose:'wave',mood:'serious'});
      } else if(t<20.44) guest(ctx,t,k);
      else finish(ctx,t,k);
      k.reaction(ctx,350,525,'bulb',t-5.61,{s:1.05});
      // Publishing completes here; merely opening share settings is not a success event.
      k.celebrate(ctx,t,{at:21.3,x:1325,y:460,seed:11,count:34,rx:455,ry:260});
      ctx.restore();
    }
  });
})();
