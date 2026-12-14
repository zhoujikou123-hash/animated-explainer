// Chapter 2 — 卡卡登场 (global beats 24–51, local 0–14s)
MS.chapter({
  id: 2, title: '卡卡登场', dur: 14,
  captions: [
    [0.5, 1.9, '认识一下：卡卡。'],
    [2.0, 5.85, '一张卡，就是一个技能文件。'],
    [6.0, 9.85, 'AI 读了这张卡，就会这门手艺。'],
    [10.0, 13.5, '不用训练模型，读一读就会。'],
  ],
  cues: [
    [0.5, 'pop', 1.0],
    [1.0, 'boing', 0.35, 1.3],
    [2.0, 'flip', 0.9],
    [3.0, 'tick', 0.5], [4.0, 'tick', 0.5],
    [5.0, 'flip', 0.8, 1.1],
    [5.5, 'boing', 0.6],
    [6.0, 'arp', 1.0],
    [6.0, 'pop', 0.8, 0.8],
    [6.25, 'stamp', 0.5],
    [7.0, 'swish', 0.5],
    [10.0, 'sparkle', 1.0],
    [10.0, 'ding', 0.8],
  ],
  draw(ctx, t, k) {
    const C = k.C;
    const GY = 830;
    const wob = (seed) => k.boil(t, seed) * 0.01;
    k.ground(ctx, GY);

    // ---- robot: slides to centre after it learns ----
    const RS = 1.15;
    const slide = k.easeInOut(k.seg(t, 7.0, 8.0));
    const RX = k.lerp(600, 900, slide);
    const hop = Math.abs(Math.sin(k.seg(t, 7.0, 8.0) * Math.PI * 2)) * 30 * (slide > 0 && slide < 1 ? 1 : 0);
    const learned = t >= 6.0;
    const star = t >= 10.0;
    const land = learned ? 1 - k.easeOut(k.seg(t, 6.0, 6.35)) : 0;     // head squash on impact
    const cheer = star ? k.easeOutBack(k.seg(t, 10.0, 10.3)) : 0;
    let eyes = 'dot';
    if (learned) eyes = 'happy';
    if (star) eyes = 'star';
    const kakaX = 1340;
    const look = t < 5.5 ? [0.9, 0] : [0.5, -0.8];
    const RY = GY - hop - (star ? Math.abs(Math.sin((t - 10) * Math.PI * 2)) * 18 * (1 - k.seg(t, 11, 12)) : 0);
    k.robot(ctx, RX, RY, RS, {
      t: star ? t % Math.PI : (learned ? 1 : t), eyes, look,   // t % PI: no blink, seamless star spin
      tilt: wob(1) + land * 0.12 * Math.sin((t - 6) * 30),
      armL: star ? k.lerp(0.4, 2.6, cheer) : (learned ? 0.6 : 0.3),
      armR: star ? k.lerp(0.4, 2.6, cheer) : (learned ? 0.6 : 0.3),
      hats: learned ? [C.mustard] : [],
      mouth: t >= 5.4 && t < 6 ? 'o' : 'smile',
    });
    const headX = RX, headY = RY - RS * 220;       // robot head centre
    const hatY = RY - RS * 330;                     // around hat top

    // hat pop-in burst + tag
    if (learned) {
      k.burst(ctx, headX, hatY + 20, k.seg(t, 6.0, 6.7), { n: 16, r: 200, seed: 3 });
      const tp = k.pop(t, 6.25, 0.35);
      k.strip(ctx, headX + 250, hatY + 10 + wob(9) * 100, '文案专家', { size: 42, font: 'hand', rot: 0.08 + wob(8), scale: tp, fill: C.mustard });
    }
    // star moment: little stars around the head
    if (star) {
      const angs = [-1.1, -0.82, -0.55, -0.3, 0.18];
      for (let i = 0; i < 5; i++) {
        const p = k.pop(t, 10.0 + i * 0.08, 0.4);
        const a = angs[i] * Math.PI + k.wave(t, 3, i * 0.2) * 0.05;
        const r = 230 + (i % 2) * 40;
        k.star(ctx, headX + Math.cos(a) * r, headY - 40 + Math.sin(a) * r * 0.8, 26 * p, C.mustard, { rot: t * 0.8 + i });
      }
    }

    // ---- paper slit in the floor ----
    const slitOpen = 1 - k.easeIn(k.seg(t, 5.6, 6.1));
    if (slitOpen > 0) {
      ctx.save();
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.ellipse(kakaX, GY + 6, 130 * slitOpen, 16 * slitOpen, 0, 0, k.TAU);
      ctx.fill();
      ctx.restore();
    }

    // ---- Kaka ----
    if (t < 6.0) {
      let x = kakaX, y = GY, s = 1.2, rot = wob(2), fx = 1, back = false;
      let armL = 0.3, armR = 0.3, mouth = 'smile', brow = 0, clip = false;
      // rise from slit
      const rise = k.easeOutBack(k.seg(t, 0.5, 0.95));
      if (t < 0.95) { y = GY + (1 - rise) * 330; clip = true; mouth = 'open'; brow = 1; }
      // wave
      if (t >= 0.95 && t < 2.0) { armR = 2.5 + k.wave(t, 0.35) * 0.4; mouth = 'grin'; brow = 0.5; }
      // flip to back + zoom up
      const f1 = k.seg(t, 2.0, 2.5), f2 = k.seg(t, 5.0, 5.45);
      const zoom = k.easeInOut(f1) * (1 - k.easeInOut(f2));
      s = k.lerp(1.2, 2.1, zoom);
      x = k.lerp(kakaX, 1300, zoom);
      if (t >= 2.0 && t < 5.45) {
        const p = t < 5.0 ? f1 : f2;
        fx = Math.abs(Math.cos(p * Math.PI));
        const showBack = t < 5.0 ? p >= 0.5 : p < 0.5;
        back = showBack;
        if (fx < 0.04) fx = 0.04;
      }
      if (back) { rot = wob(3) * 0.5; y = GY - Math.abs(k.wave(t, 1.2)) * 6; }
      // jump into robot head
      if (t >= 5.5) {
        const p = k.seg(t, 5.5, 6.0);
        const e = k.easeInOut(p);
        x = k.lerp(kakaX, headX, e);
        y = k.lerp(GY, headY + 30, e) - Math.sin(p * Math.PI) * 200;
        s = k.lerp(1.2, 0.2, p);
        rot = -p * Math.PI * 2;
        armL = armR = 2.4; mouth = 'open'; brow = 1;
      } else if (t >= 5.45) { mouth = 'grin'; brow = 0.6; armL = armR = 1.2; y = GY + 8; }
      ctx.save();
      if (clip) { ctx.beginPath(); ctx.rect(0, 0, 1920, GY + 6); ctx.clip(); }
      ctx.translate(x, 0); ctx.scale(fx, 1); ctx.translate(-x, 0);
      const cy = y - s * 160;                        // spin around the card centre
      ctx.translate(x, cy); ctx.rotate(rot); ctx.translate(-x, -cy);
      k.kaka(ctx, x, y, s, {
        t, rot: 0, armL, armR, mouth, brow, back,
        backName: 'copywriting', backDesc: '写营销文案',
        look: t < 2 ? [-0.6, 0] : [-0.8, 0.2],
      });
      ctx.restore();
    }
  },
});
