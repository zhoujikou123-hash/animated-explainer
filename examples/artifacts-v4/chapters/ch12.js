// STYLE v3. Local-time-only animation; frozen narration metadata.
(function () {
  const MS = window.MS;
  // Flow illustrations intentionally have no address bar or product UI.
  function flow(c,k,x,y,s,i) {
    k.at(c,x,y,{s},g=>{
      k.rect(g,-165,-130,330,260,k.C.card,{r:28});
      if(i===0) {
        k.rect(g,-120,-75,240,110,k.C.paper,{r:20,shadow:false,edgeW:3});
        k.line(g,[[-85,-30],[70,-30]],{w:8,color:k.C.gray});
        k.line(g,[[-85,0],[30,0]],{w:8,color:k.C.gray}); k.cursor(g,60,60,.8);
      } else {
        k.rect(g,-112,-80,224,165,k.C.paper,{r:16,shadow:false,edgeW:3});
        k.line(g,[[-80,-40],[65,-40]],{w:8,color:k.C.gray});
        k.line(g,[[-80,-5],[35,-5]],{w:8,color:k.C.gray});
        if(i===1) k.link(g,65,50,.65);
        if(i===2) {k.line(g,[[-80,30],[35,30]],{w:10,color:k.C.leaf}); k.cursor(g,35,30,.85);}
        if(i===3) {
          k.rect(g,-60,25,120,55,k.C.mustard,{r:18,shadow:false,edgeW:3});
          k.person(g,-110,114,.34,{pose:'point',mood:'serious'}); k.cursor(g,20,49,.65);
        }
      }
    });
  }
  function four(c,k,y=450,s=1) { [330,750,1170,1590].forEach((x,i)=>flow(c,k,x,y,s,i)); }
  function covers(c,t,k) {
    const p=k.easeOut(k.seg(t,2.4,2.8));
    k.rect(c,480,265,440,440,k.C.card,{r:28});
    k.rect(c,1000,265,440,440,k.C.card,{r:28});
    [0,1,2,3].forEach(i=>flow(c,k,600+(i%2)*200,380+Math.floor(i/2)*180,.44,i));
    [0,1,2].forEach(i=>{
      k.rect(c,1050,415+i*78,38,38,k.C.paper,{r:8,shadow:false,edgeW:3});
      k.line(c,[[1115,434+i*78],[1380,434+i*78]],{w:8,color:k.C.gray});
    });
    if(t<3.79) k.text(c,'发链接前自查表',1220,330,{size:42});
    else {
      k.text(c,'粉丝群',1620,260,{size:60});
      k.person(c,1570,650,.78,{friend:true,pose:'rest',mood:'happy'});
      k.person(c,1730,720,.78,{fill:k.C.leaf,pose:'rest',mood:'happy'});
    }
    k.person(c,260,810,1,{pose:'point',mood:'happy',arm:p});
  }
  function invite(c,t,k) {
    k.text(c,'做过什么？',960,190,{size:64});
    k.rect(c,680,300,900,370,k.C.card,{r:36});
    k.rect(c,655,680,950,25,k.C.card,{r:12});
    [0,1,2].forEach(i=>{
      const p=k.easeOut(k.seg(t,5.06+i*.4,5.65+i*.4));
      k.at(c,0,24*(1-p),{alpha:p},g=>k.browser(g,720+i*275,355,250,250,{chart:i*.35}));
    });
    k.person(c,420,810,1.4,{pose:'invite',mood:'invite'});
  }
  function goodbye(c,t,k) {
    k.text(c,'评论区告诉我',1050,215,{size:64});
    k.rect(c,720,325,870,330,k.C.card,{r:48});
    k.line(c,[[900,655],[850,712],[990,655]],{w:6});
    [0,1,2].forEach(i=>{
      const p=k.seg(t,9.52+i*.4,10.12+i*.4), y=410+i*72;
      if(p>0) k.line(c,[[800,y],[800+(i===2?390:650)*p,y]],{w:12,color:k.C.gray});
      if(p>0&&p<1) k.line(c,[[810+(i===2?390:650)*p,y-16],[810+(i===2?390:650)*p,y+16]],{w:4});
    });
    k.person(c,420,810,1.4,{pose:'wave',mood:'invite',arm:Math.sin(Math.PI*k.seg(t,9.65,10.2))});
  }
  MS.chapter({ id: 12, title: "收尾", dur: 11.5,
    captions: [[0.34, 1.63, "这张四步流程图"], [1.61, 3.81, "加一页「发链接前自查表」"], [3.79, 5.08, "我放在粉丝群里"], [5.06, 8.0, "你用 Artifact 做过什么？"], [8.02, 9.54, "或者卡在哪一步？"], [9.52, 11.12, "评论区告诉我"]],
    cues: [[2.4, "flip", 0.1, 1]],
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
      k.room(ctx,t,{variant:'cafe',windowSide:false,floorPlant:false});
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=2.4&&t<5.1))) { k.deskProps(ctx,t,635,799,1.05); }
      k.pet(ctx,t,125,844,1.05,{reactAt:9.65,pose:'stretch'});
      // Extra listeners belong only to the fan-group shot, behind the two main friends.
      if(t>=3.79&&t<5.06) k.crowd(ctx,t,1490,808,{count:4,s:.40,spacing:105});
      if(t<2.4) {
        four(ctx,k);
        // The four icons persist; a single underline tracks the current step.
        const x=k.lerp(330,1590,k.easeInOut(k.seg(t,.25,2.15)));
        k.line(ctx,[[x-100,615],[x+100,615]],{w:12,color:k.C.mustard});
      } else if(t<5.06) covers(ctx,t,k);
      else if(t<8.02) invite(ctx,t,k);
      else if(t<9.52) {
        k.text(ctx,'卡在哪一步？',960,190,{size:64}); four(ctx,k,430,.9);
        k.person(ctx,960,820,.85,{pose:'invite',mood:'confused',gazeX:t<8.8?-4:4});
      } else goodbye(ctx,t,k);
      k.reaction(ctx,600,470,'heart',t-9.65,{s:1.05});
      ctx.restore();
    }
  });
})();
