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
  function hint(c,k) { k.text(c,'示意',1780,155,{size:36,weight:500,align:'right'}); }
  function pair(c,k,t,chart=0,you={},progress=1) {
    k.browser(c,440,215,1040,410,{chart,progress});
    k.rect(c,420,638,1080,24,k.C.card,{r:12});
    k.person(c,270,805,1.02,{pose:'screen',mood:'serious',gazeX:4,...you});
    k.person(c,1655,805,1.02,{friend:true,facing:-1,pose:'look',mood:'expect',gazeX:4});
  }
  function exported(c,t,k) {
    pair(c,k,t,0,{pose:'look',mood:'confused',nod:.07*Math.sin(Math.PI*k.seg(t,6.1,6.65))});
    k.text(c,'导出文件',960,180,{size:60});
    // Pop out, tuck into the envelope, then send above the recipient.
    const pop=k.easeOut(k.seg(t,4.95,5.65));
    const tuck=k.easeInOut(k.seg(t,5.65,6.3));
    const fly=k.easeInOut(k.seg(t,6.3,7.35));
    const ex=k.lerp(1120,1510,fly), ey=300-75*Math.sin(Math.PI*fly);
    k.rect(c,ex,ey,250,160,k.C.paper,{r:28});
    if(tuck<1) {
      const px=k.lerp(1060+90*pop,1175,tuck);
      const py=k.lerp(440-230*pop,340,tuck);
      c.save();
      c.beginPath(); c.rect(0,0,1920,ey+160); c.clip();
      k.at(c,px,py,{alpha:1-k.seg(tuck,.75,1)},g=>{
        k.rect(g,0,0,140,180,k.C.card,{r:18});
        k.line(g,[[28,45],[110,45]],{color:k.C.gray,w:8});
        k.line(g,[[28,77],[90,77]],{color:k.C.gray,w:8});
      });
      c.restore();
    }
    // Front pocket masks the lower part of the inserted sheet.
    k.rect(c,ex,ey+72,250,88,k.C.paper,{r:20,shadow:false});
    k.line(c,[[ex+28,ey+35],[ex+125,ey+95],[ex+222,ey+35]],{w:5});
  }
  function sameLink(c,t,k) {
    const edited=k.seg(t,8.45,8.9), reopened=t>=9.5;
    k.text(c,'同一个链接',960,180,{size:60});
    k.browser(c,140,250,760,340,{chart:edited});
    k.browser(c,1020,250,760,340,{chart:reopened?1:0});
    // The fixed message/link survives both explicit open gestures.
    k.rect(c,1080,680,400,100,k.C.paper,{r:28}); k.link(c,1280,730,1.1);
    k.person(c,265,815,.75,{below:{y:250,h:340},pose:'screen',mood:edited===1?'happy':'serious'});
    k.person(c,1700,815,.75,{below:{y:250,h:340},friend:true,facing:-1,pose:'screen',mood:reopened?'happy':'expect'});
    const p=k.easeInOut(k.seg(t,t<8.4?7.61:9.05,t<8.4?7.95:9.5));
    if(t<8.4||t>=9.05) k.cursor(c,k.lerp(1510,1290,p),k.lerp(800,730,p),1.1);
    if(t>=8.45&&t<9.05) k.cursor(c,660,450-edited*38,1);
  }
  function examples(c,t,k) {
    const p=k.easeOut(k.seg(t,10.44,10.84));
    [0,1,2].forEach(i=>{
      k.browser(c,440+i*290,225+i*40+(1-p)*28,680,390,{chart:i*.35,layout:i===1?'cards':'landscape'});
      if(t>=12.33&&i>0) k.link(c,1040+i*290,277+i*40,.65);
    });
    k.text(c,t<12.33?'讲解页':'Artifact',1020,755,{size:64});
    k.person(c,260,800,1.08,{pose:'invite',mood:'happy'});
  }
  MS.chapter({ id: 9, title: "对我们有什么用", dur: 15.5,
    captions: [[0.34, 2.12, "那对我们有什么用？"], [2.1, 4.97, "比如你给老板做一页复盘看板"], [4.95, 7.59, "以前要导出文件，再发过去"], [7.61, 10.46, "现在发一个链接，改了还是这个链接"], [10.44, 12.35, "我这两个月做的讲解页"], [12.33, 15.12, "好几个就是 Artifact"]],
    cues: [[4.95, "flip", 0.1, 1], [7.61, "click", 0.14, 1]],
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
      k.room(ctx,t,{variant:'meeting',windowSide:t>=6.36&&t<10.44?false:'left',floorPlant:false});
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=10.4&&t<15.5))) { k.deskProps(ctx,t,550,770,1.15); }
      k.pet(ctx,t,180,t>=6.36&&t<10.44?844:488,1.05,{reactAt:9.5,pose:'sit'});
      if(t>=6.36&&t<10.44) {
        documentShot(ctx,t,k,'c11',6.36,[530,285,820,200]);
        ctx.restore(); return;
      }
      const productId=(t>=2.10&&t<4.97)||(t>=10.44&&t<15.5)?'product-user-artifacts':null;
      if(productId&&MS.imgMeta?.[productId]) {
        k.shot(ctx,productId,{x:192,y:210,w:1536,h:530,label:'实拍 · 本人作品'});
        k.person(ctx,205,820,.85,{pose:'screen',mood:'serious'});
        ctx.restore(); return;
      }
      hint(ctx,k);
      if(t<4.95) { pair(ctx,k,t,k.easeInOut(k.seg(t,2.1,4.4)),{pose:t<2.1?'screen':'point',arm:k.seg(t,2.1,2.7)},k.easeOut(k.seg(t,.34,1.9))); if(t>=2.1) k.text(ctx,'复盘看板',960,180,{size:60}); }
      else if(t<7.61) exported(ctx,t,k);
      else if(t<10.44) sameLink(ctx,t,k);
      else examples(ctx,t,k);
      k.reaction(ctx,1585,627,'bulb',t-9.5,{s:1.05});
      ctx.restore();
    }
  });
})();
