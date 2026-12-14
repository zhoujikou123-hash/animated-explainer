// Chapter 5 · 卡片会传球 (global beats 108–132, local t = (beat-108)*0.5)
MS.chapter({
  id: 5, title: '卡片会传球', dur: 12,
  captions: [
    [0.4, 1.95, '卡和卡之间会传球。'],
    [2.0, 7.95, '调研 → 写文案 → 改页面 → 做测试'],
    [8.0, 11.6, '测完了，再改。'],
  ],
  cues: [
    [1.45, 'swish', 0.6, 1.0],
    [2.0, 'catch', 1, 1.0],    // beat 112: card 1 gets 客户原话
    [2.8, 'swish', 0.5, 1.1],
    [3.5, 'catch', 1, 1.12],   // beat 115
    [4.3, 'swish', 0.5, 1.2],
    [5.0, 'catch', 1, 1.26],   // beat 118
    [5.8, 'swish', 0.5, 1.3],
    [6.5, 'catch', 1, 1.41],   // beat 121
    [7.65, 'plop', 0.6, 1.0],
    [8.0, 'boing', 1, 1.0],    // beat 124: kick back
    [9.0, 'catch', 1, 1.12],   // beat 126
    [9.2, 'whoop', 0.7, 1.0],
  ],
  draw(ctx, t, k) {
    const C = k.C;
    const GY = 800;              // ground line (feet)
    const S = 1.25;              // kaka scale
    const XS = [330, 750, 1170, 1590];
    const NAMES = ['客户调研', '文案', '转化优化', 'A/B 测试'];
    const TABS = [C.leaf, C.mustard, C.coral, C.cobalt];
    const REST_Y = 330;          // ball resting height above a card
    const BR = 78;               // ball radius

    // ---- ball timeline: catches + flights ----
    const CATCH = [2.0, 3.5, 5.0, 6.5];
    const LAUNCH = [null, 2.8, 4.3, 5.8];
    const WORDS = ['客户原话', '新文案', '新页面', '测试结果'];
    const arc = (x0, y0, x1, y1, h, p) => [k.lerp(x0, x1, p), k.lerp(y0, y1, p) - h * 4 * p * (1 - p)];

    let bx, by, spin = 0, word = WORDS[0], squashT = -9;
    if (t < 1.4) { bx = null; }
    else if (t < 2.0) { // drop in to card 1
      const p = k.easeInOut(k.seg(t, 1.4, 2.0)); // lobbed in from off-screen left (stays below the chip)
      [bx, by] = arc(-120, 420, XS[0], REST_Y, 180, p); spin = p * 3;
    } else if (t < 7.3) {
      // find current hop
      let i = 0;
      for (let j = 1; j < 4; j++) if (t >= LAUNCH[j]) i = j;
      if (i > 0 && t < CATCH[i]) { // in flight from i-1 to i
        const p = k.easeInOut(k.seg(t, LAUNCH[i], CATCH[i]));
        [bx, by] = arc(XS[i - 1], REST_Y, XS[i], REST_Y, 190, p);
        spin = p * Math.PI * 2;
        word = WORDS[i - 1];
      } else {
        const idx = (i > 0 && t >= CATCH[i]) ? i : 0;
        bx = XS[idx]; by = REST_Y + k.wave(t, 1.0) * 6; word = WORDS[idx];
        squashT = CATCH[idx];
      }
    } else if (t < 8.0) { // drop to card 4's feet with a bounce
      word = WORDS[3];
      const p = k.seg(t, 7.3, 7.65);
      const q = k.seg(t, 7.65, 8.0);
      const fx = 1440, fy = GY - BR;
      if (p < 1) { bx = k.lerp(XS[3], fx, p); by = k.lerp(REST_Y, fy, k.easeIn(p)); spin = -p; }
      else { bx = fx; by = fy - Math.sin(q * Math.PI) * 30; spin = -1; squashT = 7.65; }
    } else if (t < 9.0) { // big kick arc back to card 2
      word = WORDS[3];
      const p = k.easeOut(k.seg(t, 8.0, 9.0) * 0.85) / k.easeOut(0.85);
      [bx, by] = arc(1440, GY - BR, XS[1], REST_Y, 520, k.clamp(p));
      spin = -1 - p * Math.PI * 3;
    } else {
      bx = XS[1]; by = REST_Y + k.wave(t, 1.0) * 6; word = '再改一版'; squashT = 9.0;
    }

    // ---- loop arrow (after the kick lands) ----
    const drawLoop = () => {
      const lp = k.seg(t, 9.2, 10.2);
      if (lp <= 0) return;
      const cx = 1170, cy = 225, rx = 550, ry = 150;
      const a0 = Math.PI * 1.02;               // start left of card 2's ball, go clockwise over the top
      const span = Math.PI * 2 * 0.94 * k.easeInOut(lp);
      const pts = [];
      const N = 90;
      for (let i = 0; i <= N; i++) {
        const a = a0 + span * (i / N);
        pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      }
      k.line(ctx, pts, { w: 8, color: C.ink, dash: [26, 18], dashOffset: -t * 60 });
      const head = (a, sc) => {
        const ex = cx + Math.cos(a) * rx, ey = cy + Math.sin(a) * ry;
        const tx = -Math.sin(a) * rx, ty = Math.cos(a) * ry; // clockwise tangent
        const L = Math.hypot(tx, ty), ux = tx / L, uy = ty / L;
        k.paper(ctx, (c) => {
          c.beginPath();
          c.moveTo(ex + ux * 30 * sc, ey + uy * 30 * sc);
          c.lineTo(ex - ux * 14 * sc - uy * 24 * sc, ey - uy * 14 * sc + ux * 24 * sc);
          c.lineTo(ex - ux * 14 * sc + uy * 24 * sc, ey - uy * 14 * sc - ux * 24 * sc);
          c.closePath();
        }, C.ink);
      };
      head(a0 + span, 1);
      // fixed heads at top (→) and bottom (←) once the line has passed them
      if (span > Math.PI * 0.5 + 0.3) head(Math.PI * 1.5, k.pop(t, 9.2 + 0.25));
      if (span > Math.PI * 1.5 + 0.3) head(Math.PI * 2.5, k.pop(t, 9.2 + 0.7));
    };

    // ---- cards ----
    for (let i = 0; i < 4; i++) {
      const x = XS[i];
      // arms: raise around each catch for the receiver
      let arm = 0.35, brow = 0, mouth = 'smile', squash = 0, rot = k.boil(t, i + 1) * 0.01, look = [0, -0.6];
      const catches = [];
      if (i === 0) catches.push(CATCH[0]);
      else catches.push(CATCH[i]);
      if (i === 1) catches.push(9.0);
      for (const c of catches) {
        const up = k.seg(t, c - 0.45, c - 0.05) * (1 - k.seg(t, c + 0.35, c + 0.9));
        arm = Math.max(arm, k.lerp(0.35, 2.6, k.easeOut(up)));
        if (up > 0.3) { brow = Math.max(brow, 0.8 * up); mouth = 'open'; }
        const dt = t - c;
        if (dt >= 0 && dt < 0.4) squash = Math.max(squash, 0.09 * Math.sin((dt / 0.4) * Math.PI));
      }
      // thrower flick
      if (i < 3 && LAUNCH[i + 1]) {
        const L0 = LAUNCH[i + 1];
        const f = k.seg(t, L0 - 0.25, L0) * (1 - k.seg(t, L0 + 0.1, L0 + 0.5));
        arm = Math.max(arm, k.lerp(0.35, 2.9, f));
        if (f > 0.2) mouth = 'grin';
      }
      // eyes follow the ball
      if (bx != null) look = [k.clamp((bx - x) / 400, -1, 1), k.clamp((by - 520) / 200, -1, 0.3)];
      // card 4 kick
      if (i === 3) {
        const wind = k.seg(t, 7.4, 7.95);
        const kick = k.seg(t, 8.0, 8.15) * (1 - k.seg(t, 8.4, 9.0));
        rot += wind * 0.14 * (1 - k.seg(t, 7.95, 8.05)) - kick * 0.2;
        if (wind > 0.1 && t < 8.6) { mouth = t < 8 ? 'flat' : 'grin'; brow = t < 8 ? -0.6 : 0.6; }
        if (t > 6.6 && t < 7.4) { brow = -0.4; mouth = 'o'; }
      }
      // gentle loop dance at the end for cards 2–4
      let hop = 0;
      if (i > 0 && t > 10.2) hop = Math.max(0, Math.sin((t - 10.2) * Math.PI * 2 + i * 0.9)) * 12;
      k.kaka(ctx, x, GY - hop, S, { t: t + i * 0.7, tab: TABS[i], armL: arm, armR: arm, brow, mouth, squash, rot, look });
      k.text(ctx, NAMES[i], x, 432, { size: 40, font: 'hand', rot: k.boil(t, i + 11) * 0.012 });
    }

    drawLoop();

    // ---- ball ----
    if (bx != null) {
      const dt = t - squashT;
      const sq = dt >= 0 && dt < 0.35 ? 0.12 * Math.sin((dt / 0.35) * Math.PI) : 0;
      k.at(ctx, bx, by, { sx: 1 + sq, sy: 1 - sq }, (c) => {
        k.circle(c, 0, 0, BR, C.card);
        // crumpled creases
        c.save();
        c.rotate(spin);
        k.line(c, [[-54, -36], [-20, -50], [10, -60]], { w: 3, color: C.rule });
        k.line(c, [[30, 50], [52, 22], [58, -8]], { w: 3, color: C.rule });
        k.line(c, [[-50, 40], [-30, 58]], { w: 3, color: C.rule });
        c.restore();
        // word flips in at each catch
        const fl = dt >= 0 && dt < 0.2 ? Math.abs(Math.cos((dt / 0.2) * Math.PI)) : 1;
        k.at(c, 0, 0, { sx: 1, sy: Math.max(0.05, fl) }, (cc) => {
          k.text(cc, word, 0, 2, { size: 34, font: 'sans', weight: 900 });
        });
      });
    }
  },
});
