// Chapter 1 — AI 不懂营销 (global beats 0–23, local 0–12s)
MS.chapter({
  id: 1, title: 'AI 不懂营销', dur: 12,
  captions: [
    [4.0, 7.8, 'AI 很会写。'],
    [8.0, 9.85, '可写出来的，都是空话。'],
    [10.0, 11.8, '它缺的不是文笔，是营销经验。'],
  ],
  cues: [
    [0.05, 'whoosh', 0.8],
    [0.9, 'pop', 0.9],
    [1.2, 'chatter', 0.6],
    [2.9, 'tick', 0.5], [3.3, 'tick', 0.5], [3.7, 'tick', 0.5],
    [4.0, 'keys', 0.9], [4.5, 'keys', 0.8, 1.05], [5.0, 'keys', 0.9], [5.5, 'keys', 0.8, 1.05],
    [6.0, 'keys', 0.9], [6.5, 'keys', 0.8, 1.05], [7.0, 'keys', 0.9], [7.5, 'keys', 0.8, 1.05],
    [4.3, 'pop', 0.6, 1.1], [5.3, 'pop', 0.6, 1.2], [6.3, 'pop', 0.6, 1.3], [7.3, 'pop', 0.6, 1.4],
    [8.0, 'swish', 0.8], [8.35, 'swish', 0.7, 1.1], [8.7, 'swish', 0.7, 0.9], [9.05, 'swish', 0.7, 1.2],
    [8.6, 'boing', 0.35, 0.6],
    [10.0, 'question', 1.0],
  ],
  draw(ctx, t, k) {
    const C = k.C;
    const GY = 830;                      // floor line
    const wob = (seed) => k.boil(t, seed) * 0.01;
    // opening: whole set slides up from below
    const rise = (1 - k.easeOutBack(k.seg(t, 0, 0.8))) * 760;

    ctx.save();
    ctx.translate(0, rise);
    k.ground(ctx, GY);

    // ---- robot on a stool behind the desk ----
    const RX = 680, RS = 1.15, RY = GY - 40;
    const typing = t >= 4 && t < 8;
    const tap = typing ? Math.floor(t * 8) % 2 : 0;
    const scratch = t >= 10;
    const scr = scratch ? k.easeOutBack(k.seg(t, 10, 10.3)) : 0;
    const look = t < 4 ? [0.7, -0.5] : (t < 8 ? [0.2, 0.7] : (t < 10 ? [0.9, 0.1] : [0, 0]));
    const eyes = t >= 10 ? 'q' : 'dot';
    const tilt = scratch ? -0.12 * scr + k.wave(t, 0.5) * 0.03 * scr : wob(1);
    // stool
    k.at(ctx, RX, 0, { rot: wob(6) * 0.4 }, (c) => {
      k.rect(c, -24, RY + 14, 48, GY - RY - 14, C.cobalt, { r: 4 });
      k.rect(c, -90, RY, 180, 22, C.cobalt, { r: 8 });
    });
    k.robot(ctx, RX, RY, RS, {
      t: scratch ? 1 : t, eyes, look, tilt,
      armL: t < 0.8 ? 0.3 : 0.95 + (typing && tap === 0 ? 0.22 : 0),
      armR: scratch ? k.lerp(0.95, 2.75, scr) + k.wave(t, 0.25) * 0.15 : (t < 0.8 ? 0.3 : 0.95 + (typing && tap === 1 ? 0.22 : 0)),
      bob: typing ? tap * 4 : 0,
      mouth: t >= 8 ? 'flat' : 'smile',
    });

    // desk
    k.at(ctx, RX, 0, { rot: wob(2) * 0.4 }, (c) => {
      k.rect(c, -320, 700, 640, 34, C.sand, { r: 6 });
      k.rect(c, -290, 734, 40, GY - 734, C.sand, { r: 4 });
      k.rect(c, 250, 734, 40, GY - 734, C.sand, { r: 4 });
    });

    // typewriter on desk (paper slot on top), low so the face stays clear
    const kick = typing ? tap * 3 : 0;
    k.at(ctx, RX, 700 + kick, { rot: wob(3) }, (c) => {
      k.rect(c, -34, -88, 68, 44, C.card, { r: 3 });            // paper in roller
      k.rect(c, -110, -58, 220, 20, C.ink, { r: 10 });           // roller
      k.rect(c, -130, -44, 260, 44, C.coral, { r: 12 });         // body
      for (let i = 0; i < 6; i++) k.circle(c, -80 + i * 32, -20, 8, C.card, { shadow: false });
    });
    ctx.restore();

    // ---- request bubble (from the boss, off-screen right) ----
    const bIn = k.pop(t, 0.9, 0.4), bOut = 1 - k.seg(t, 3.4, 3.8);
    if (bIn > 0 && bOut > 0) {
      k.at(ctx, 1240, 230, { s: bIn, alpha: bOut, rot: wob(4) }, (c) => {
        k.bubble(c, 0, 0, 540, 130, 250, -150, { text: '帮我写首页文案', size: 52 });
      });
    }

    // ---- customer: walks in, watches, yawns, walks away ----
    const CX0 = 1580;
    let cx = CX0, walk = null, flip = false, mood = 'neutral';
    if (t < 3.8) { const p = k.seg(t, 2.6, 3.8); cx = k.lerp(2080, CX0, k.easeOut(p)); walk = p < 1 ? t * 3 : null; flip = true; }
    if (t >= 8.4) mood = 'yawn';
    if (t >= 9.2) { const p = k.seg(t, 9.4, 10.6); cx = k.lerp(CX0, 2120, k.easeIn(p)); walk = t * 3; flip = false; }
    if (cx < 2060) {
      const yawnArm = t >= 8.4 && t < 9.4 ? 2.6 : 0.2;
      k.person(ctx, cx, GY, 1.25, {
        color: C.cobalt, mood, walk, flip,
        armL: 0.2, armR: yawnArm,
        headRot: t >= 8.4 && t < 9.4 ? -0.12 : wob(5) * 3,
      });
    }

    // ---- printed slips ----
    const words = ['赋能', '一站式', '行业领先', '帮你省时间'];
    const spots = [[1110, 310], [1380, 200], [1180, 490], [1440, 400]];
    const SRC = [RX, 600];
    words.forEach((w, i) => {
      const t0 = 4.3 + i * 1.0;
      if (t < t0) return;
      const fly = k.easeOutBack(k.seg(t, t0, t0 + 0.5));
      let x = k.lerp(SRC[0], spots[i][0], fly);
      let y = k.lerp(SRC[1], spots[i][1], fly) - Math.sin(fly * Math.PI) * 120;
      let rot = (k.hash(i + 2) - 0.5) * 0.18 + wob(10 + i) * 2;
      let sc = k.lerp(0.4, 1, Math.min(1, fly));
      // fall at beat 16+
      const f0 = 8.0 + i * 0.35;
      if (t > f0) {
        const p = k.seg(t, f0, f0 + 1.3);
        const rest = [[250, GY + 10], [1110, GY + 14], [1370, GY + 4], [1690, GY + 14]][i];
        y = k.lerp(spots[i][1], rest[1], k.easeIn(p) * 0.6 + p * 0.4);
        x = k.lerp(spots[i][0], rest[0], p) + Math.sin(p * Math.PI * 2.5 + i) * 60 * (1 - p);
        rot = Math.sin(p * Math.PI * 3 + i) * 0.5 * (1 - p) + (k.hash(i + 7) - 0.5) * 0.16 * p;
      }
      k.strip(ctx, x, y, w, { size: 52, rot, scale: sc, fill: C.card, color: C.ink });
    });

    // ---- big "?" above robot head ----
    if (t >= 10) {
      const p = k.pop(t, 10.0, 0.4);
      const hx = RX + 170, hy = RY - RS * 330;
      k.at(ctx, hx, hy, { s: p, rot: -0.15 + k.wave(t, 0.6) * 0.06 }, (c) => {
        k.circle(c, 0, 0, 62, C.mustard);
        k.text(c, '?', 0, 4, { size: 96, font: 'sans', weight: 900 });
      });
    }
  },
});
