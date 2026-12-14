// Chapter 4 — 先填一张产品档案 (global beats 80–107, local 0–14s)
(function () {
  const CX = 960, BASE_Y = 600, CW = 460, CH = 520; // foundation card (bottom sits on BASE_Y)
  const LINES = [
    { s: '你卖什么', t0: 2.2, t1: 3.0, y: -40 },
    { s: '卖给谁', t0: 3.2, t1: 3.9, y: 76 },
    { s: '客户的原话', t0: 4.2, t1: 5.2, y: 192 },
  ];
  const TX = -180; // text left x (card-relative)
  const GROUND = 872, KS = 0.6, V = 700;
  const RX = 1600, RY = 815; // robot
  const kakaX = (t, i) => CX + V * (t - 6.5 - 0.5 * i);

  MS.chapter({
    id: 4, title: '先填一张产品档案', dur: 14,
    captions: [
      [0.4, 1.9, '有一张卡最特别。'],
      [2.0, 5.9, '它记下：你卖什么、卖给谁。'],
      [6.0, 9.9, '别的卡干活前，都先看它一眼。'],
      [10.0, 13.7, '你只用说一次。'],
    ],
    cues: [
      [0.5, 'swish', 0.6, 0.8],
      [1.0, 'thud', 1],
      ...LINES.map((L) => [L.t0, 'scribble', 1]),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => [6.5 + 0.5 * i, 'beep', 1, 1 + i * 0.06]),
      [10.0, 'pop', 0.8],
      [11.0, 'strike', 1],
      [11.5, 'whoosh', 0.5, 0.7],
    ],
    draw(ctx, t, k) {
      const C = k.C, F = k.FIELDS;
      const rise = t < 0.4 ? 0.06 : 0.06 + 0.94 * k.easeOutBack(k.seg(t, 0.4, 1.0));
      const lp = (L) => k.seg(t, L.t0, L.t1);

      // ---- robot (behind the queue) ----
      let eyes = 'dot', look = [-1, -0.3], armL = 0.3, armR = 0.3, bob = 0, tilt = 0, mouth = 'smile';
      if (t >= 10.0 && t < 11.5) { eyes = 'sad'; mouth = 'flat'; tilt = 0.06; armL = 0.15; armR = 0.15; }
      if (t >= 11.5) {
        const s = k.seg(t, 11.5, 12.3);
        eyes = s < 0.5 ? 'closed' : 'happy';
        bob = -Math.sin(s * Math.PI) * 18;
        armL = 0.3 + 0.9 * Math.sin(s * Math.PI); armR = armL;
        tilt = -0.05 * Math.sin(s * Math.PI);
      }
      if (t >= 6.2 && t < 10.0) {
        const nearest = [0, 1, 2, 3, 4, 5, 6].map((i) => kakaX(t, i)).filter((x) => x > 200 && x < 1900);
        if (nearest.length) look = [-0.6, 0.6];
      }
      k.robot(ctx, RX, RY, 1.05, { t, eyes, look, armL, armR, bob, tilt, mouth, rot: k.boil(t, 4) * 0.008 });

      // sigh puff
      if (t >= 11.6 && t < 12.8) {
        const p = k.seg(t, 11.6, 12.8);
        [0, 1, 2].forEach((j) => {
          const q = k.clamp(p * 1.3 - j * 0.15);
          if (q <= 0 || q >= 1) return;
          k.at(ctx, RX - 120 - q * 170 - j * 20, RY - 275 - q * 40 + j * 18, { alpha: 1 - q, s: 0.6 + q * 0.6 }, (g) => k.circle(g, 0, 0, 26 - j * 5, C.card));
        });
      }

      // ---- 「重复说明」 slip ----
      if (t >= 10.0) {
        const sp = k.pop(t, 10.0, 0.4);
        const strike = k.easeOut(k.seg(t, 11.0, 11.35));
        const drop = k.easeIn(k.seg(t, 12.4, 13.2));
        k.strip(ctx, RX + drop * 320, 370 - drop * 260, '重复说明', {
          size: 50, scale: sp, rot: -0.05 + drop * 0.9 + k.boil(t, 12) * 0.01, strike, alpha: 1 - drop, weight: 900,
        });
      }

      // ---- base + foundation card ----
      k.rect(ctx, CX - 290, BASE_Y - 4, 580, 50, C.sand, { r: 6 });
      k.at(ctx, CX, BASE_Y, { sx: 1, sy: rise, rot: k.boil(t, 2) * 0.006 }, (g) => {
        k.card(g, 0, -CH / 2, CW, CH, { tab: C.cobalt });
        k.text(g, 'product-marketing', -36, -CH + 32, { size: 32, font: 'mono', color: C.card });
        // handwriting, clipped write-on
        LINES.forEach((L) => {
          const p = lp(L);
          if (p <= 0) return;
          const y = -CH / 2 + L.y;
          g.save();
          g.fillStyle = C.ink;
          g.beginPath(); g.arc(TX - 26, y - 22, 7 * k.clamp(p * 4), 0, k.TAU); g.fill();
          const w = k.measure(g, L.s, { size: 58, font: 'hand' });
          g.beginPath(); g.rect(TX - 4, y - 80, (w + 12) * p, 110); g.clip();
          k.text(g, L.s, TX, y, { size: 58, font: 'hand', align: 'left', baseline: 'alphabetic' });
          g.restore();
        });
        // pencil
        const cur = LINES.find((L) => t >= L.t0 - 0.15 && t < L.t1 + 0.15);
        if (cur) {
          const p = lp(cur);
          const w = k.measure(g, cur.s, { size: 58, font: 'hand' });
          const px = TX + w * p, py = -CH / 2 + cur.y - 14 + Math.sin(t * 40) * 6;
          k.at(g, px, py, { rot: -0.7 }, (h) => {
            k.paper(h, (c) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(16, -26); c.lineTo(-16, -26); c.closePath(); }, C.sand);
            k.rect(h, -16, -150, 32, 124, C.mustard, { r: 3 });
            k.rect(h, -16, -172, 32, 26, C.coral, { r: 6 });
            h.fillStyle = C.ink; h.beginPath(); h.moveTo(0, 0); h.lineTo(6, -9); h.lineTo(-6, -9); h.closePath(); h.fill();
          });
        }
      });

      // ---- queue of cards glancing at the foundation ----
      if (t >= 5.0) {
        F.forEach((fd, i) => {
          const x = kakaX(t, i);
          if (x < -120 || x > 2040) return;
          const dx = x - CX, near = 1 - Math.min(1, Math.abs(dx) / 430);
          const headY = GROUND - 156 * KS;
          // dashed glance line
          if (near > 0) {
            k.line(ctx, [[CX + dx * 0.25, BASE_Y + 46], [x, GROUND - 268 * KS]], {
              w: 5, dash: [14, 12], dashOffset: -t * 60, color: C.ink,
            });
            void headY;
          }
          const tl = 6.5 + 0.5 * i;
          const g = k.seg(t, tl - 0.15, tl + 0.35);
          const glance = Math.sin(g * Math.PI);
          const lx = -dx / 600, ly = -1;
          const ll = Math.hypot(lx, ly);
          k.kaka(ctx, x, GROUND, KS, {
            t, walk: (t - i * 0.5) * 3.5, tab: fd.color,
            look: near > 0 ? [lx / ll, ly / ll] : [1, 0],
            brow: glance * 0.9, mouth: glance > 0.3 ? 'o' : 'smile', lean: -glance * 0.08,
          });
          if (glance > 0) k.star(ctx, x + 50, GROUND - 300 * KS - glance * 30, 16 * glance + 4, C.mustard, { rot: t * 3 });
        });
      }
    },
  });
})();
