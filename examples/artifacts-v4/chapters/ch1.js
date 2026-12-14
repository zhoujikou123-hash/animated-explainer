// Chapter 1 · STYLE v3. Every pose and transition is a function of local time.
(function () {
  const MS = window.MS;
  const captions = [
    [0.34, 3.09, "你让 Claude 做了一张网页"],
    [3.07, 5.44, "发出去，别人到底能不能看到？"],
    [5.42, 7.42, "哈喽大家好，我是几口"],
    [7.44, 8.31, "我先说结论"],
    [8.29, 11.03, "Artifact 现在就是一张网页"],
    [11.01, 14.2, "它放在 claude.ai 上，有自己的链接"],
    [14.22, 15.91, "一开始，只有你能打开"],
    [15.89, 19.16, "Claude 可以自己发，也可以自己改"],
    [19.18, 22.77, "但是给谁看，要你打开页面，自己点分享"],
    [22.75, 25.22, "看完这期，你能把它怎么走"],
    [25.2, 26.62, "用四步讲清楚"]
  ];
  const cues = [[0.34, 'catch', 0.16, 1], [11.01, 'click', 0.12, 1],
    [15.89, 'flip', 0.10, 1], [20.30, 'click', 0.18, 1], [25.20, 'tick', 0.12, 1]];

  function ch1Hint(ctx, k) {
    k.text(ctx, '示意', 1780, 155, { size: 36, weight: 500, align: 'right', color: k.C.muted });
  }
  function ch1Pair(ctx, k, options = {}) {
    k.browser(ctx, 140, 180, 760, 370, { chart: options.chart ?? 0, share: options.share });
    k.browser(ctx, 1020, 180, 760, 370, { chart: options.chart ?? 0, locked: !options.allowed });
    k.person(ctx, 250, 818, 1.02, { below: {y:180,h:370}, mood: options.youMood || 'serious', pose: options.pose || 'screen',
      arm: options.arm ?? 0, gazeX: 3, gazeY: -3, nod: options.nod || 0 });
    k.person(ctx, 1750, 818, 1.02, { below: {y:180,h:370}, friend: true, facing: -1, gazeX: 3, gazeY: -3,
      pose: options.allowed ? 'invite' : 'look', mood: options.allowed ? 'happy' : 'confused',
      lean: options.lean || 0, nod: options.nod || 0, bounce: options.bounce || 0 });
  }
  // Pending product IDs: page-header, share-dialog, access-scope; keep existing illustration until supplied.
  function ch1Product(ctx,t,k) {
    const id=t>=19.18&&t<22.77?'product-share-dialog':
      t>=7.44&&t<8.31?'product-page-header':null;
    if(!id||!MS.imgMeta?.[id]) return false;
    k.shot(ctx,id,{x:320,y:220,w:1380,h:470,label:'实拍 · claude.ai'});
    k.person(ctx,205,820,.85,{mood:'serious',pose:'screen'});
    return true;
  }
  function ch1Evidence(ctx,t,k) {
    const ui=t<5.44;
    const id=ui?'u01-logged-out':t<14.22?'c01':t<17.81?'c03':'c11';
    const crop=ui?[373,270,1174,400]:id==='c01'?[510,405,850,190]:
      id==='c03'?[510,335,850,260]:[510,290,850,190];
    const markStart=id==='c01'?(t<11.03?9.56:11.03):id==='c03'?15.91:17.81;
    k.shot(ctx,id,{x:320,y:220,w:1380,h:470,src:crop,
      label:ui?'实拍 · 未登录打开私人链接':'原文 · code.claude.com',
      background:ui?'#202020':'#FFFFFF',dim:0,
      head:id==='c01'?{id:'code-head',src:[0,0,1920,945],to:[510,750,850,190]}:undefined,
      elapsed:t-8.31,headHold:.8,zoomDuration:.45,
      highlight:ui?[]:id==='c01'?(t<11.03?[[697.5,432,355,30]]:[[795,474,282,30]]):
        id==='c03'?[[633,432,376,30]]:undefined,
      highlightTime:t-markStart,highlightDuration:.3});
    k.person(ctx,205,820,.85,{mood:ui?'confused':'serious',pose:'screen',gazeX:4,gazeY:-4});
    k.person(ctx,1790,820,.75,{friend:true,facing:-1,mood:ui?'confused':'serious',pose:'look'});
  }
  function ch1Intro(ctx, t, k) {
    const p = k.seg(t, 0.18, 2.7);
    ch1Hint(ctx, k);
    k.workWindow(ctx, 330, 180, 540, 480, { label: 'Claude', progress: p, rows: 8, cursorScale: 1.1, cursor: t < 2.7 });
    k.browser(ctx, 920, 180, 880, 540, { progress: k.easeOut(p) });
    k.rect(ctx, 898, 728, 924, 30, k.C.card, { r: 14, edgeW: 5 });
    k.line(ctx, [[1260, 739], [1440, 739]], { w: 5, color: k.C.gray });
    k.person(ctx, 210, 810, 1.2, { mood: p < 1 ? 'expect' : 'happy', pose: 'cheeks', lean: .035, gazeX: 4, gazeY: -4 });
  }
  function ch1Question(ctx, t, k) {
    ch1Hint(ctx, k);
    ch1Pair(ctx, k, { lean: Math.sin(Math.PI * k.seg(t, 3.24, 3.8)) * -0.065 });
    k.text(ctx, '谁能看到？', 960, 735, { size: 64 });
    k.link(ctx, 1790, 690, 0.9);
  }
  function ch1Name(ctx, t, k) {
    const p = k.easeOut(k.seg(t, 5.44, 5.84));
    k.at(ctx, 960, 400, { s: 1, alpha: 0.23 }, (g) => {
      k.browser(g, -830, -210, 760, 350);
      k.browser(g, 70, -210, 760, 350, { locked: true });
    });
    k.card(ctx, 960, 400 + (1 - p) * 32, 430, 180, '几口', { fill: k.C.coral, size: 64 });
    k.person(ctx, 500, 790, 1.2, { mood: 'invite', pose: 'wave', arm: Math.sin(Math.PI * k.seg(t, 5.8, 6.35)) });
  }
  function ch1MainPage(ctx, t, k) {
    ch1Hint(ctx, k);
    const close = k.easeOut(k.seg(t, 7.44, 8.31));
    const address = t >= 11.03;
    k.at(ctx, 1040, 465, { sx: 1 + close * 0.08, sy: 1 + close * 0.04 }, (g) => {
      k.browser(g, -575, -270, 1150, 540, {
        progress: t < 8.31 ? 1 : k.seg(t, 8.31, 9.45),
        address: address ? 'claude.ai' : '',
        label: t >= 8.31 && !address ? 'Artifact' : ''
      });
      if (address) k.link(g, 430, -218, 0.65);
    });
    const nod = Math.sin(Math.PI * k.seg(t, 9.45, 9.95)) * 0.07;
    k.person(ctx, 260, 790, 1.08, { mood: address ? 'serious' : 'happy', pose: address ? 'screen' : 'invite', gazeX: 4, gazeY: -4, bounce: -nod * .35, nod, arm: k.seg(t, 11.03, 11.4) });
    if (address) k.person(ctx, 1730, 790, 0.85, { friend: true, facing: -1, mood: 'expect', pose: 'look', gazeX: 4, gazeY: -4 });
  }
  function ch1Private(ctx, k) {
    ch1Hint(ctx, k);
    ch1Pair(ctx, k);
    k.text(ctx, '只有你', 960, 730, { size: 64 });
  }
  function ch1Claude(ctx, t, k) {
    ch1Hint(ctx, k);
    const update = k.easeOut(k.seg(t, 17.1, 18.35));
    ch1Pair(ctx, k, { chart: update });
    k.workWindow(ctx, 680, 630, 560, 190, { label: 'Claude', progress: t < 17.1 ? k.seg(t, 15.91, 16.7) : k.seg(t, 17.1, 18.35), cursor: t < 18.35 });
    if (t >= 17.1 && t < 18.35) k.cursor(ctx, 645, 400 - update * 70, 0.8);
  }
  function ch1Avatar(ctx, k, x, y, color) {
    k.ellipse(ctx, x, y - 14, 13, 14, k.C.card, { shadow: false, edgeW: 3 });
    k.rect(ctx, x - 23, y + 3, 46, 30, color, { r: 14, shadow: false, edgeW: 3 });
  }
  function ch1Settings(ctx, t, k) {
    const open = k.easeOut(k.seg(t, 20.30, 20.58));
    if (!open) return;
    k.at(ctx, 620, 390 + (1 - open) * 24, { alpha: open, s: 1.6 }, (g) => {
      g.translate(-510, -325);
      k.rect(g, 510, 325, 350, 215, k.C.card, { r: 24, edgeW: 4 });
      [0, 1].forEach((i) => {
        const selected = i === 1 && t >= 20.85;
        k.rect(g, 535, 344 + i * 91, 300, 73, selected ? k.C.leaf : k.C.paper, { r: 20, shadow: false, edgeW: 3 });
        ch1Avatar(g, k, 580, 375 + i * 91, i ? k.C.coral : k.C.mustard);
        if (i) ch1Avatar(g, k, 627, 466, k.C.mustard);
        k.ellipse(g, 794, 381 + i * 91, 12, 12, k.C.card, { shadow: false, edgeW: 3 });
        if (selected) k.ellipse(g, 794, 472, 6, 6, k.C.ink, { edge: false, shadow: false });
      });
    });
  }
  function ch1Share(ctx, t, k) {
    ch1Hint(ctx, k);
    const allowed = t >= 21.05;
    // A dedicated close-up makes the human action the largest detail.
    k.browser(ctx, 140, 180, 1100, 370, { chart: 1, share: true, sharePressed: t >= 20.30 });
    k.browser(ctx, 1350, 220, 430, 350, { chart: 1, locked: !allowed });
    const reaction = Math.sin(Math.PI * k.seg(t, 21.05, 21.55));
    k.person(ctx, 270, 820, 1.08, { below: {y:180,h:370}, mood: allowed ? 'happy' : 'serious', pose: 'screen',
      gazeX: 4, gazeY: -4, nod: reaction * .09, arm: k.seg(t, 19.18, 19.7) });
    k.person(ctx, 1750, 820, 1.04, { below: {y:220,h:350}, friend: true, facing: -1, mood: allowed ? 'happy' : 'confused',
      pose: allowed ? 'invite' : 'look', gazeX: 3, gazeY: -4, nod: reaction * .1, bounce: -reaction * .025 });
    ch1Settings(ctx, t, k);
    if (t < 21.2) {
      const reach = k.easeInOut(k.seg(t, 19.18, 19.7));
      const p = k.easeInOut(k.seg(t, 20.58, 20.85));
      k.cursor(ctx, k.lerp(k.lerp(890, 1101, reach), 1074.4, p),
        k.lerp(k.lerp(500, 320, reach), 625.2, p), 1.25);
    }
  }
  function ch1Arrow(ctx, k, x, p) {
    if (p <= 0) return;
    k.at(ctx, 0, 0, { alpha: p }, (g) => {
      k.line(g, [[x - 12, 435], [x + 12, 435]], { w: 4, color: k.C.muted });
      k.line(g, [[x + 4, 427], [x + 12, 435], [x + 4, 443]], { w: 4, color: k.C.muted });
    });
  }
  function ch1Recap(ctx, t, k) {
    ch1Hint(ctx, k);
    [345, 755, 1165, 1575].forEach((x, i) => {
      const p = k.easeOut(k.seg(t, 22.77 + i * 0.08, 23.09 + i * 0.08));
      k.at(ctx, x, 435 + (1 - p) * 28, { alpha: 1, sx: 370 / 330, sy: 370 / 260 }, (g) => {
        // All four populated cards are present from the cut; only settle in sequence.
        if (i === 0) {
          k.rect(g, -165, -130, 330, 260, k.C.card, { r: 32, edgeW: 5 });
          k.rect(g, -128, -77, 256, 115, k.C.paper, { r: 24, edgeW: 3, shadow: false });
          k.line(g, [[-91, -30], [76, -30]], { w: 9, color: k.C.gray });
          k.line(g, [[-91, 1], [24, 1]], { w: 9, color: k.C.gray });
          k.cursor(g, 65, 65, 0.75);
        } else {
          k.browser(g, -165, -130, 330, 260, { chart: i >= 2 ? 1 : 0 });
          if (i === 1) k.link(g, 94, -104, 0.45);
          if (i === 2) k.cursor(g, 74, 70, 0.75);
          if (i === 3) {
            k.rect(g, -70, 10, 140, 86, k.C.paper, { r: 20, edgeW: 3, shadow: false });
            ch1Avatar(g, k, -26, 45, k.C.mustard);
            ch1Avatar(g, k, 27, 45, k.C.coral);
          }
        }
      });
    });
    const count = t >= 25.22;
    [550, 960, 1370].forEach((x, i) => ch1Arrow(ctx, k, x, k.seg(t, 25.22 + i * 0.1, 25.52 + i * 0.1)));
    k.person(ctx, 1575, 820, 0.64, { below: {y:250,h:398}, mood: 'happy', pose: count ? 'count' : 'invite', arm: k.seg(t, 25.22, 25.7) });
    if (count) k.text(ctx, '四步', 960, 730, { size: 64 });
  }
  MS.chapter({ id: 1, title: '开头', dur: 27, captions, cues,
    draw(ctx, t, k) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, k.W, Math.min(880, k.H)); ctx.clip();
      // Design coordinates scale with the common 1920 × 1080 stage.
      ctx.scale(k.W / 1920, k.H / 1080);
      // Explicit wrappers opt this sample into v3 without changing chapters 2–12.
      const base = k;
      k = { ...base,
        browser: (c,x,y,w,h,o={}) => base.browser(c,x,y,w,h,{...o,rich:true}),
        person: (c,x,y,s,o={}) => base.person(c,x,y,s,{...o,hair:o.friend?'bun':'tuft',alive:true,t,seed:x/300})
      };
      const main=t>=7.44&&t<14.22;
      const cabinetX=main||t>=22.77?650:t<3.09?490:1220;
      k.room(ctx,t,{variant:'living',windowSide:main||t<3.09?'left':false,cabinetX,floorPlant:false});
      // Hide the entire prop set while foreground windows cover its bounds.
      if(!((t>=0&&t<3.1)||(t>=7.4&&t<14.3)||(t>=15.9&&t<19.2))) { k.deskProps(ctx,t,cabinetX+18,832,1.5); }
      k.pet(ctx,t,t>=5.44&&t<7.44?300:main?92:460,844,1.5,{reactAt:[11.03,21.05],pose:'lie'});
      const evidence=(t>=3.09&&t<5.44)||(t>=8.31&&t<14.22)||(t>=15.91&&t<19.18);
      const product=ch1Product(ctx,t,k);
      if(product) { /* ready for supplied product screenshots */ }
      else if(evidence) ch1Evidence(ctx,t,k);
      else if (t < 3.09) ch1Intro(ctx, t, k);
      else if (t < 5.44) ch1Question(ctx, t, k);
      else if (t < 7.44) ch1Name(ctx, t, k);
      else if (t < 14.22) ch1MainPage(ctx, t, k);
      else if (t < 15.91) ch1Private(ctx, k);
      else if (t < 19.18) ch1Claude(ctx, t, k);
      else if (t < 22.77) ch1Share(ctx, t, k);
      else ch1Recap(ctx, t, k);
      // Success bursts encircle the windows; solid reactions stay beside the actors.
      if(!evidence&&!product) k.reaction(ctx,370,492,'bulb',t-11.03,{s:1.15});
      if(!product) k.reaction(ctx,1610,626,'heart',t-21.05,{s:1.15});
      if(!evidence&&!product) k.celebrate(ctx,t,{at:11.03,x:1040,y:455,seed:1,duration:.8,count:56,rx:700,ry:345});
      if(!product) k.celebrate(ctx,t,{at:21.05,x:960,y:440,seed:8,duration:.8,count:56,rx:870,ry:340});
      ctx.restore();
    }
  });
})();
