// Chapter 7 · 营销顾问团 (global beats 160–187, local 0–14s)
// beat 160 (0s) table + 12 silhouettes sit down · 168 (4s) highlight sweep over name plates
// 172 (6s) three bubbles argue · 180 (10s) sign 「模拟 · 非本人」
(function () {
  // 12 advisors, as listed in skills/marketing-council/references/advisors/
  const NAMES = [
    'Claude Hopkins', 'David Ogilvy', 'Eugene Schwartz', 'Seth Godin',
    'Gary Halbert', 'Rory Sutherland', 'Byron Sharp', 'Alex Hormozi',
    'Russell Brunson', 'April Dunford', 'Ann Handley', 'Gary Vaynerchuk',
  ];
  const KEY = { 1: 1, 3: 1, 7: 1, 9: 1 }; // Ogilvy, Godin, Hormozi, Dunford
  const TX = 960, TY = 665, RX = 870, RY = 185; // table ellipse
  const SIT0 = 0.35, SITD = 0.26; // sit-down schedule
  const SWEEP0 = 4.15, SWEEP1 = 5.75; // highlight sweep
  const ARGUE = 6.0, SIGN = 10.0;

  function seat(i) {
    const x = TX + (i - 5.5) * 142;
    const u = (x - TX) / RX;
    const yb = TY - RY * Math.sqrt(Math.max(0, 1 - u * u));
    const row = i % 2;
    let plateY = yb + (row ? 156 : 74), px = x;
    if (i === 0) { plateY = yb + 40; px = x + 40; }
    if (i === 1) plateY = yb + 172;
    if (i === 11) { plateY = TY + RY * Math.sqrt(Math.max(0, 1 - u * u)) - 44; px = x - 60; }
    return { x, px, yb, base: yb + 62, plateY };
  }

  function silhouette(ctx, k, x, y, s, col, rot) {
    k.at(ctx, x, y, { s, rot }, (c) => {
      k.paper(c, (p) => {
        p.beginPath();
        p.moveTo(-58, 40); p.lineTo(-54, -70);
        p.quadraticCurveTo(-52, -112, -10, -116);
        p.lineTo(10, -116);
        p.quadraticCurveTo(52, -112, 54, -70);
        p.lineTo(58, 40); p.closePath();
      }, col);
      k.circle(c, 0, -160, 40, col);
    });
  }

  function plate(ctx, k, x, y, name, o) {
    const size = 26;
    const w = k.measure(ctx, name, { size, font: 'sans' }) + 30;
    k.at(ctx, x, y, { s: o.s, rot: o.rot }, (c) => {
      k.rect(c, -w / 2 + 6, 6, w - 12, 14, k.C.paperDark, { r: 4 });
      k.rect(c, -w / 2, -24, w, 44, o.hi ? k.C.mustard : k.C.card, { r: 6 });
      k.text(c, name, 0, -1, { size, font: 'sans', color: k.C.ink });
    });
  }

  MS.chapter({
    id: 7, title: '营销顾问团', dur: 14,
    captions: [
      [0.4, 3.95, '还有一张卡，能召集一桌大师。'],
      [4.0, 5.95, '12 位营销名家的思路。'],
      [6.0, 9.95, '让他们吵一架，你看清取舍。'],
      [10.0, 13.6, '注意：是模拟，不是本人。'],
    ],
    cues: [
      ...NAMES.map((_, i) => [SIT0 + i * SITD, 'chair', 0.9, 1 + (i % 3) * 0.12]),
      [4.0, 'whoosh', 0.6, 1.1],
      ...[1, 3, 7, 9].map((i) => [SWEEP0 + (i / 11) * (SWEEP1 - SWEEP0), 'blip', 0.7, 1 + i * 0.03]),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [ARGUE + n * 0.5, 'chatter', 0.8, [1, 1.35, 0.78][n % 3]]),
      [SIGN, 'pop', 0.9, 1],
      [SIGN + 0.05, 'stamp', 0.6, 1],
    ],
    draw(ctx, t, k) {
      const C = k.C;
      const cols = [C.ink, C.plum, C.cobalt, C.tealDark, C.ink, C.plum, C.cobalt, C.tealDark, C.ink, C.plum, C.cobalt, C.tealDark];
      // speaking advisors: idx -> bubble
      const SPEAK = [
        { i: 3, s: '先找最小受众', fill: C.coral, color: C.ink, bx: 610, by: 165 },
        { i: 1, s: '先做调研', fill: C.cobalt, color: C.card, bx: 360, by: 235 },
        { i: 7, s: '把报价做到没法拒绝', fill: C.leaf, color: C.ink, bx: 950, by: 120 },
      ];
      const argueOn = t >= ARGUE && t < SIGN + 0.1;
      const turn = argueOn ? Math.floor((t - ARGUE) / 0.5) % 3 : -1;
      const turnP = argueOn ? ((t - ARGUE) % 0.5) / 0.5 : 0;

      // camera: gentle zoom + pan during sweep
      const zin = k.easeInOut(k.seg(t, 4.0, 4.4)) * (1 - k.easeInOut(k.seg(t, 5.8, 6.2)));
      const z = 1 + 0.28 * zin;
      const panP = k.easeInOut(k.seg(t, 4.1, 5.85));
      const half = 960 / z;
      const camX = k.lerp(half, 1920 - half, panP);
      const fx = k.lerp(960, camX, zin);
      const fy = k.lerp(540, 600, zin);
      ctx.save();
      ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-fx, -fy);

      // sweep position (index space)
      const hIdx = t >= SWEEP0 - 0.2 && t <= SWEEP1 + 0.3 ? k.lerp(-0.6, 11.6, k.seg(t, SWEEP0 - 0.1, SWEEP1 + 0.1)) : -99;

      // --- silhouettes (behind table)
      for (let i = 0; i < 12; i++) {
        const st = seat(i);
        const t0 = SIT0 + i * SITD;
        if (t < t0) continue;
        const p = k.seg(t, t0, t0 + 0.28);
        const drop = (1 - k.easeOutBack(p)) * -90;
        const sq = Math.sin(k.seg(t, t0 + 0.2, t0 + 0.45) * Math.PI) * 0.06;
        let bob = 0, rot = k.boil(t, i + 1) * 0.008;
        const sp = SPEAK.findIndex((q) => q.i === i);
        if (sp >= 0 && argueOn) {
          if (sp === turn) bob = Math.sin(turnP * Math.PI) * 10;
          rot += (sp === turn ? Math.sin(turnP * Math.PI) * 0.05 : 0) * (i < 5 ? 1 : -1);
        }
        k.at(ctx, st.x, st.base + drop - bob, { sx: 1 + sq, sy: 1 - sq }, (c) => {
          silhouette(c, k, 0, 0, 1.2, cols[i], rot);
        });
      }

      // --- table
      k.paper(ctx, (p) => { p.beginPath(); p.ellipse(TX, TY + 26, RX, RY, 0, 0, Math.PI * 2); }, C.tealDark, { shadow: false });
      k.paper(ctx, (p) => { p.beginPath(); p.ellipse(TX, TY, RX, RY, 0, 0, Math.PI * 2); }, C.sand, { sy: 12 });
      // council card lying at table centre (plum tab = 策略)
      k.card(ctx, TX, TY + 105, 150, 96, { tab: C.plum, rot: -0.06 + k.boil(t, 40) * 0.008 });

      // --- name plates (pop with each sitter)
      for (let i = 0; i < 12; i++) {
        const st = seat(i);
        const t0 = SIT0 + i * SITD + 0.08;
        if (t < t0) continue;
        const pp = k.pop(t, t0, 0.3);
        const near = Math.max(0, 1 - Math.abs(hIdx - i) / 0.9);
        const keyHold = KEY[i] ? k.seg(t, SWEEP0 + (i / 11) * (SWEEP1 - SWEEP0) - 0.1, SWEEP0 + (i / 11) * (SWEEP1 - SWEEP0) + 0.1) * (1 - k.seg(t, 6.0, 6.35)) : 0;
        const lift = Math.max(near * (KEY[i] ? 1 : 0.5), keyHold);
        plate(ctx, k, st.px, st.plateY - lift * 16, NAMES[i], {
          s: pp * (1 + lift * (KEY[i] ? 0.42 : 0.15)),
          rot: k.boil(t, i + 20) * 0.01,
          hi: near > 0.35 || keyHold > 0.5,
        });
      }

      // --- bubbles arguing
      if (t >= ARGUE - 0.05) {
        const out = 1 - k.easeIn(k.seg(t, SIGN - 0.35, SIGN - 0.05));
        // draw non-active first so active sits on top
        const order = [0, 1, 2].sort((a, b) => (a === turn) - (b === turn));
        for (const j of order) {
          const q = SPEAK[j];
          const st = seat(q.i);
          const pin = k.pop(t, ARGUE + j * 0.12, 0.35);
          if (pin <= 0 || out <= 0) continue;
          const active = j === turn;
          const pulse = active ? 1 + Math.sin(turnP * Math.PI) * 0.14 : 0.92;
          // bump: neighbours get shoved away from the speaker
          let dx = 0;
          if (turn >= 0 && !active) {
            const a = SPEAK[turn];
            dx = Math.sign(q.bx - a.bx) * Math.sin(turnP * Math.PI) * 26;
          }
          const size = 44;
          const w = k.measure(ctx, q.s, { size, font: 'sans' }) + 70;
          const headY = st.base - 1.2 * 200;
          const bx = q.bx + dx, by = q.by;
          k.at(ctx, bx, by, { s: pin * pulse * out, rot: k.boil(t, 50 + j) * 0.012 + (active ? 0 : (j - 1) * 0.03) }, (c) => {
            k.bubble(c, 0, 0, w, 96, (st.x - bx) * 0.8, headY - by + 4, { fill: q.fill, text: q.s, size, color: q.color });
          });
        }
      }

      // --- sign on table corner
      if (t >= SIGN) {
        const ps = k.pop(t, SIGN, 0.4);
        const nod = Math.sin(k.seg(t, 11.0, 11.5) * Math.PI) * 0.06;
        k.at(ctx, 1320, 800, { s: ps, rot: -0.05 + nod + k.boil(t, 70) * 0.008 }, (c) => {
          // tent-card legs
          k.paper(c, (p) => { p.beginPath(); p.moveTo(-170, 40); p.lineTo(170, 40); p.lineTo(150, 62); p.lineTo(-150, 62); p.closePath(); }, C.paperDark);
          k.rect(c, -185, -58, 370, 104, C.card, { r: 8 });
          k.rect(c, -185, -58, 18, 104, C.plum, { r: 4, shadow: false });
          k.text(c, '模拟 · 非本人', 10, -4, { size: 48, font: 'hand', color: C.ink });
        });
      }

      ctx.restore();
    },
  });
})();
