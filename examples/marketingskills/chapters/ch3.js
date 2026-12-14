// Chapter 3 — 50 张卡，7 块地 (global beats 52–79, local 0–14s)
(function () {
  const COUNTS = [8, 6, 9, 5, 8, 9, 5]; // = 50, order = k.FIELDS
  const LAND = [5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0]; // landing beat per field
  const SCALE = [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888];
  const DARK = [false, false, false, true, true, false, true];
  const FW = 340, FH = 210, CW = 44, CH = 58; // field + slot card size
  const DW = 66, DH = 88; // deck/fan card size (kaka units)

  // card list: {f, j}; fan rank via deterministic shuffle
  const CARDS = [];
  COUNTS.forEach((n, f) => { for (let j = 0; j < n; j++) CARDS.push({ f, j }); });
  const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  CARDS.map((c, i) => ({ i, h: hsh(i * 3.7 + 1.3) })).sort((a, b) => a.h - b.h).forEach((o, r) => { CARDS[o.i].rank = r; });

  const D2R = Math.PI / 180;
  function ringPos(i) {
    const a = (-90 + (i - 2) * 360 / 7) * D2R;
    return { x: 960 + 700 * Math.cos(a), y: 465 + 290 * Math.sin(a), w: FW, h: FH };
  }
  const MAPC = { x: 880, y: 450 };
  function mapPos(i) {
    if (i <= 3) return { x: MAPC.x + (i - 1.5) * FW, y: MAPC.y - FH / 2, w: FW, h: FH };
    const col = { 6: 0, 5: 1, 4: 2 }[i];
    const bw = (FW * 4) / 3;
    return { x: MAPC.x + (col - 1) * bw, y: MAPC.y + FH / 2, w: bw, h: FH };
  }
  function slot(f, j) {
    const n = COUNTS[f], cols = Math.ceil(n / 2);
    const r = j < cols ? 0 : 1, c = r ? j - cols : j;
    const rc = r ? n - cols : cols;
    return { x: (c - (rc - 1) / 2) * 54, y: r ? 64 : 4 };
  }

  // kaka placement over time
  function kakaPose(t, k) {
    if (t < 3.4) return { x: 860, y: 830, s: 1.15, hop: 0 };
    const p = k.easeInOut(k.seg(t, 3.4, 4.1));
    return { x: k.lerp(860, 960, p), y: k.lerp(830, 600, p) - Math.sin(p * Math.PI) * 110, s: k.lerp(1.15, 0.85, p) };
  }

  function note(ctx, k, x, y, s, a) {
    k.at(ctx, x, y, { s, alpha: a, rot: -0.15 }, (c) => {
      c.fillStyle = k.C.ink;
      c.beginPath(); c.ellipse(0, 0, 13, 10, -0.4, 0, k.TAU); c.fill();
      k.line(c, [[11, -4], [11, -52], [30, -40]], { w: 5 });
    });
  }

  MS.chapter({
    id: 3, title: '50 张卡，7 块地', dur: 14,
    captions: [
      [0.4, 3.9, '这个项目里，有 50 张卡。'],
      [4.0, 9.9, '分成 7 块地。'],
      [10.0, 13.7, '写文案、改页面、投广告……都有。'],
    ],
    cues: [
      [0.5, 'whoop', 0.8, 1.3],
      [0.6, 'shuffle', 1],
      [1.2, 'shuffle', 0.7, 1.1],
      [2.0, 'ding', 0.9],
      [3.5, 'swish', 0.8],
      [4.0, 'flip', 0.9],
      ...LAND.map((L, i) => [L, 'blip', 1, SCALE[i]]),
      ...LAND.map((L, i) => [L, 'plop', 0.5, SCALE[i]]),
      [8.5, 'sparkle', 0.8],
      [10.0, 'whoosh', 0.8],
      [11.0, 'success', 1],
      [11.5, 'pop', 0.7, 1.0],
      [12.0, 'pop', 0.7, 1.12],
      [12.5, 'pop', 0.7, 1.26],
      [13.0, 'pop', 0.7, 1.33],
    ],
    draw(ctx, t, k) {
      const C = k.C, F = k.FIELDS;
      const kp = kakaPose(t, k);
      const camP = k.easeInOut(k.seg(t, 10.0, 11.0));
      const camS = k.lerp(1, 0.9, camP);

      // ---- fan / deck geometry (world coords) ----
      const spread = 1 - k.easeInOut(k.seg(t, 3.4, 4.0));
      const R = k.lerp(120, 300, spread);
      const pivot = { x: kp.x, y: kp.y - 156 * kp.s };
      function deckCard(c) {
        const r = c.rank;
        const ang = k.lerp(-72, 72, r / 49) * D2R * spread;
        const appear = 0.5 + r * 0.03;
        const ex = t < 3 ? k.easeOutBack(k.seg(t, appear, appear + 0.25)) : 1;
        const rr = R * ex * kp.s;
        const jx = (hsh(r * 9.1) - 0.5) * 8 * (1 - spread);
        return {
          x: pivot.x + Math.sin(ang) * rr + jx, y: pivot.y - Math.cos(ang) * rr - r * 0.5 * (1 - spread),
          rot: ang + (hsh(r * 5.3) - 0.5) * 0.1 * (1 - spread), s: kp.s * Math.min(1, ex * 1.2), vis: t >= appear,
        };
      }
      const fieldCur = (i) => {
        const a = ringPos(i), b = mapPos(i);
        return { x: k.lerp(a.x, b.x, camP), y: k.lerp(a.y, b.y, camP), w: k.lerp(a.w, b.w, camP), h: a.h };
      };
      const launch = (c) => LAND[c.f] - 0.65 + c.j * 0.022;

      // ---- world (camera) ----
      ctx.save();
      ctx.translate(MAPC.x, MAPC.y); ctx.scale(camS, camS); ctx.translate(-MAPC.x, -MAPC.y);

      // map backing sheet
      const sheetA = k.seg(t, 10.7, 11.0);
      if (sheetA > 0) {
        const sp = k.pop(t, 10.85, 0.4);
        k.at(ctx, MAPC.x, MAPC.y, { s: 0.96 + 0.04 * sp, alpha: sheetA, rot: k.boil(t, 31) * 0.004 }, (g) => {
          k.rect(g, -FW * 2 - 30, -FH - 30, FW * 4 + 60, FH * 2 + 60, C.card, { r: 14 });
        });
      }

      // fields
      if (t >= 4.0) {
        F.forEach((fd, i) => {
          const p = fieldCur(i);
          const sc = k.pop(t, 4.0 + i * 0.07, 0.4);
          const hl = [[2, 11.5], [1, 12.0], [3, 12.5], [4, 13.0]].find((h) => h[0] === i);
          const bump = hl ? Math.sin(k.seg(t, hl[1], hl[1] + 0.4) * Math.PI) * 0.09 : 0;
          const landBump = t >= LAND[i] && t < LAND[i] + 0.3 ? Math.sin(k.seg(t, LAND[i], LAND[i] + 0.3) * Math.PI) * 0.05 : 0;
          k.at(ctx, p.x, p.y, { s: sc * (1 + bump + landBump), rot: k.boil(t, i + 3) * 0.01 * (1 - camP) }, (g) => {
            k.rect(g, -p.w / 2 + 4, -p.h / 2 + 4, p.w - 8, p.h - 8, fd.color, { r: camP > 0.9 ? 4 : 16 });
            k.text(g, fd.name, 0, -62, { size: 38, font: 'hand', color: DARK[i] ? C.card : C.ink });
            // landed cards
            CARDS.forEach((c) => {
              if (c.f !== i || t < launch(c) + 0.65) return;
              const sl = slot(c.f, c.j);
              const lp = k.pop(t, launch(c) + 0.65, 0.25);
              k.card(g, sl.x, sl.y, CW, CH, { s: 0.6 + 0.4 * lp, rot: (hsh(c.j + c.f * 11) - 0.5) * 0.12, tab: fd.color, lines: false });
            });
          });
        });
      }
      ctx.restore();

      // fan / deck behind kaka (only cards not yet launched)
      if (t < 8.2) {
        CARDS.slice().sort((a, b) => a.rank - b.rank).forEach((c) => {
          if (t >= 4.0 && t >= launch(c)) return;
          const d = deckCard(c);
          if (!d.vis) return;
          k.card(ctx, d.x, d.y, DW, DH, { s: d.s, rot: d.rot + k.boil(t, c.rank) * 0.006, tab: F[c.f].color, lines: false });
        });
      }

      // badge "50"
      const bIn = k.pop(t, 0.45, 0.4), bOut = 1 - k.easeIn(k.seg(t, 3.3, 3.8));
      if (bIn > 0 && bOut > 0) {
        const cnt = CARDS.filter((c) => t >= 0.6 + c.rank * 0.03).length;
        const hit = k.pop(t, 2.0, 0.4);
        const big = t >= 2.0 ? 1 + 0.15 * Math.sin(k.seg(t, 2.0, 2.4) * Math.PI) : 1;
        k.at(ctx, 1540, 450, { s: bIn * bOut * big, rot: -0.04 + k.boil(t, 7) * 0.01 }, (g) => {
          k.circle(g, 0, 0, 190, C.mustard);
          k.text(g, String(cnt), 0, -22, { size: 170, font: 'hand' });
          k.text(g, '张卡', 0, 100, { size: 56, font: 'hand' });
          void hit;
        });
        if (t >= 2.0) k.burst(ctx, 1540, 450, k.seg(t, 2.0, 2.7), { r: 260, n: 18, seed: 3 });
      }

      // ---- kaka ----
      let kx = kp.x, ky = kp.y, ks = kp.s, walk = null, look = [0, 0], armL = 0.35, armR = 0.35, mouth = 'o', brow = 0, squash = 0;
      if (t < 3.4) {
        // whistling, presenting the fan
        mouth = 'o'; brow = 0.3;
        armR = 0.35 + 1.9 * k.easeOutBack(k.seg(t, 1.0, 1.4));
        look = [0.6, -0.3];
        ky += Math.abs(k.wave(t, 1)) * -6;
      } else if (t < 4.1) {
        mouth = 'open'; brow = 0.6; armL = 2.4; armR = 2.4;
      } else if (t < 8.3) {
        const cur = Math.min(6, Math.max(0, LAND.findIndex((L) => t < L + 0.05)));
        const fi = cur < 0 ? 6 : cur;
        const fp = ringPos(fi);
        const dx = fp.x - kx, dy = fp.y - (ky - 150), dl = Math.hypot(dx, dy) || 1;
        look = [dx / dl, dy / dl];
        const thr = Math.sin(k.seg(t, LAND[fi] - 0.65, LAND[fi] - 0.2) * Math.PI);
        if (fi % 2) armL = 0.35 + 2.3 * thr; else armR = 0.35 + 2.3 * thr;
        mouth = 'open'; brow = 0.3;
      } else if (t < 10.0) {
        // celebrate jump
        const jp = k.seg(t, 8.3, 8.9);
        ky -= Math.sin(jp * Math.PI) * 90;
        squash = t > 8.9 && t < 9.1 ? 0.08 : 0;
        armL = 2.6; armR = 2.6; mouth = 'grin'; brow = 0.8;
      } else {
        const wp = k.easeInOut(k.seg(t, 10.0, 11.0));
        kx = k.lerp(960, 1730, wp); ky = k.lerp(600, 840, wp); ks = 0.85;
        if (wp > 0 && wp < 1) { walk = (t - 10) * 4; mouth = 'smile'; }
        else { mouth = 'grin'; armL = 0.35 + 1.6 * k.easeOutBack(k.seg(t, 11.1, 11.5)); look = [-1, -0.2]; brow = 0.5; }
      }
      k.kaka(ctx, kx, ky, ks, { t, walk, look, armL, armR, mouth, brow, squash, rot: k.boil(t, 1) * 0.01 });
      if (t >= 8.4 && t < 9.4) k.burst(ctx, 960, 380, k.seg(t, 8.4, 9.3), { r: 220, n: 16, seed: 5 });

      // whistle notes
      if (t < 3.4) {
        for (let n = 0; n < 4; n++) {
          const t0 = 0.3 + n * 0.75, p = k.seg(t, t0, t0 + 1.4);
          if (p <= 0 || p >= 1) continue;
          const mx = kx + 60 * ks, my = ky - 126 * ks;
          note(ctx, k, mx + 40 + p * 140 + Math.sin(p * 6 + n) * 18, my - 20 - p * 160, 1.1, Math.sin(p * Math.PI) * 1.5);
        }
      }

      // flying cards (top layer)
      if (t >= 4.0 && t < 8.3) {
        CARDS.forEach((c) => {
          const L0 = launch(c), p = k.seg(t, L0, L0 + 0.65);
          if (p <= 0 || p >= 1) return;
          const d = deckCard(c);
          const fp = ringPos(c.f), sl = slot(c.f, c.j);
          const tx = fp.x + sl.x, ty = fp.y + sl.y;
          const e = k.easeInOut(p);
          const x = k.lerp(d.x, tx, e), y = k.lerp(d.y, ty, e) - Math.sin(p * Math.PI) * 140;
          const s = k.lerp(d.s * DW, CW, e) / CW;
          k.card(ctx, x, y, CW, CH, { s, rot: (1 - e) * (c.f % 2 ? 1 : -1) * k.TAU, tab: F[c.f].color, lines: false });
        });
      }
    },
  });
})();
