// Chapter 9 — 一行命令装上 (ending). Local t: 0..12. Beat 216 = 0.0, 224 = 4.0, 228 = 6.0, 236 = 10.0.
(function () {
  const CMD = 'npx skills add coreyhaines31/marketingskills'; // verbatim from README (Option 1)
  const TYPE0 = 0.5, TYPE_DT = 0.05; // typing start, seconds per char
  const TYPE1 = TYPE0 + CMD.length * TYPE_DT; // ~2.7
  const ENTER = 3.0;
  const HOP0 = 4.2, HOP_DT = 0.22, HOP_DUR = 0.45, N = 7;
  const CLOSE0 = 10.55, CLOSE1 = 11.55;

  const cues = [];
  for (let i = 0; i < CMD.length; i++) {
    if (CMD[i] === ' ') continue;
    const h = Math.sin(i * 12.9898) * 43758.5453;
    cues.push([TYPE0 + i * TYPE_DT, 'type', 0.55, 0.85 + (h - Math.floor(h)) * 0.35]);
  }
  cues.push([ENTER, 'click', 0.9], [3.6, 'ding', 0.6], [3.75, 'whoosh', 0.7]);
  cues.push([4.0, 'pop', 0.5]);
  for (let i = 0; i < N; i++) cues.push([HOP0 + i * HOP_DT, i % 2 ? 'swish' : 'zip', 0.7, 1 + i * 0.07]);
  cues.push([4.35, 'stamp', 0.5], [6.0, 'whoop', 0.6], [10.0, 'whoop', 0.7, 1.2], [CLOSE0, 'whoosh', 0.8], [CLOSE1, 'pop', 1.0, 0.8], [CLOSE1 + 0.05, 'thud', 0.5]);

  // ----- terminal window -----
  function terminal(ctx, t, k) {
    const C = k.C;
    const out = k.easeIn(k.seg(t, 3.7, 4.15));
    if (out >= 1) return;
    const W = 1700, H = 380, cx = 960, cy = 430 - out * 800;
    k.at(ctx, cx, cy, { rot: k.boil(t, 1) * 0.006 - out * 0.12 }, (c) => {
      const x0 = -W / 2, y0 = -H / 2;
      k.rect(c, x0, y0, W, H, C.ink, { r: 22 });
      // title bar
      k.paper(c, (p) => { k.rr(p, x0, y0, W, 70, 22); p.rect(x0, y0 + 40, W, 30); }, C.cobalt, { shadow: false });
      [C.coral, C.mustard, C.leaf].forEach((col, i) => k.circle(c, x0 + 48 + i * 46, y0 + 35, 14, col, { shadow: false }));
      // command line
      const full = '$ ' + CMD;
      const size = Math.min(58, Math.floor(50 * (W - 150) / k.measure(c, full, { size: 50, font: 'mono' })));
      const tx = x0 + 75, ty = 10;
      k.text(c, '$', tx, ty, { size, font: 'mono', color: C.leaf, align: 'left' });
      const pre = k.measure(c, '$ ', { size, font: 'mono' });
      const n = Math.max(0, Math.min(CMD.length, Math.floor((t - TYPE0) / TYPE_DT) + 1));
      const typed = t < TYPE0 ? '' : CMD.slice(0, n);
      if (typed) k.text(c, typed, tx + pre, ty, { size, font: 'mono', color: C.card, align: 'left' });
      // cursor
      const cw = k.measure(c, 'm', { size, font: 'mono' });
      const curX = tx + pre + k.measure(c, typed || '', { size, font: 'mono' }) + 4;
      const typing = t >= TYPE0 && t < TYPE1;
      if (t < ENTER && (typing || Math.floor(t * 3) % 2 === 0)) {
        c.fillStyle = C.mustard; c.fillRect(curX, ty - size * 0.55, cw * 0.9, size * 1.1);
      }
      // install progress bar after Enter
      if (t >= ENTER) {
        const p = k.easeInOut(k.seg(t, ENTER + 0.05, 3.55));
        const bx = tx, by = 85, bw = W - 150, bh = 34;
        k.rect(c, bx, by, bw, bh, C.tealDark, { r: 17, shadow: false });
        if (p > 0.02) k.rect(c, bx, by, bw * p, bh, C.leaf, { r: 17, shadow: false });
        if (t > 3.6) k.star(c, bx + bw - 8, by + bh / 2, 34 * k.pop(t, 3.6), C.mustard, { rot: 0.2 });
      }
    });
  }

  // ----- backpack (robot-local coords) -----
  function backpack(c, k, gulp) {
    const C = k.C;
    k.at(c, -100, -110, { sx: 1 + gulp * 0.08, sy: 1 - gulp * 0.06 }, (g) => {
      k.rect(g, -58, -72, 116, 140, C.coral, { r: 22 });
      k.rect(g, -40, 4, 80, 50, C.margin, { r: 12, shadow: false });
      k.paper(g, (p) => { p.beginPath(); p.moveTo(-60, -66); p.quadraticCurveTo(0, -112, 60, -66); p.lineTo(60, -40); p.lineTo(-60, -40); p.closePath(); }, C.margin, { shadow: false });
      k.circle(g, 0, -34, 10, C.mustard, { shadow: false });
    });
  }

  function hopState(t, i) { return (t - (HOP0 + i * HOP_DT)) / HOP_DUR; }

  MS.chapter({
    id: 9, title: '一行命令装上', dur: 12,
    captions: [
      [0.4, 3.85, '一行命令，装上全部。'],
      [4.0, 5.9, '开源，免费。'],
      [6.0, 10.5, '把营销老手的经验，装进你的 AI。'],
    ],
    cues,
    draw(ctx, t, k) {
      const C = k.C;
      k.ground(ctx, 770);

      // ---------- stage 2+: robot, kaka, cards ----------
      if (t > 3.8) {
        const walkP = k.easeInOut(k.seg(t, 6.0, 9.6));
        const walking = t > 6.0 && t < 9.6;
        const rs = (1 - (1 - k.pop(t, 3.85, 0.4)) ) * k.lerp(1.1, 1.3, walkP);
        const rx = k.lerp(960, 880, walkP), ry = k.lerp(810, 862, walkP);
        const ks = k.pop(t, 3.95, 0.4) * k.lerp(1.1, 1.38, walkP);
        const kx = k.lerp(1300, 1270, walkP), ky = k.lerp(810, 866, walkP);

        // hats = cards already inside
        let inside = 0, gulp = 0;
        for (let i = 0; i < N; i++) {
          const h = hopState(t, i);
          if (h >= 1) inside++;
          if (h >= 1 && h < 1.5) gulp = Math.max(gulp, Math.sin((h - 1) * 2 * Math.PI) * (1.5 - h) * 2);
        }
        const HAT = [C.leaf, C.coral, C.mustard, C.cobalt, C.plum];
        const hats = HAT.slice(0, Math.ceil(inside * HAT.length / N));

        // robot + backpack
        const bob = walking ? Math.abs(Math.sin(t * 2 * Math.PI)) * 10 : 0;
        const waddle = walking ? Math.sin(t * 2 * Math.PI) * 0.035 : k.boil(t, 3) * 0.008;
        if (rs > 0) {
          k.at(ctx, rx, ry, { s: rs, rot: waddle }, (c) => {
            c.translate(0, -bob);
            backpack(c, k, gulp);
            k.robot(c, 0, 0, 1, {
              t, hats, eyes: inside >= N ? (t > 6.0 ? 'happy' : 'star') : 'dot',
              look: inside < N ? [-0.8, 0] : [0, 0],
              tilt: k.boil(t, 4) * 0.01, armR: t > 9.9 ? Math.PI - 0.5 + Math.sin((t - 9.9) * 12) * 0.3 : 0.3,
            });
            // strap over shoulder
            k.line(c, [[-60, -148], [-52, -70]], { w: 8 });
          });
        }

        // queue of little kakas hopping into the pack
        for (let i = 0; i < N; i++) {
          const h = hopState(t, i);
          if (h >= 1) continue;
          const qx = 690 - i * 88, qy = 810;
          const inX = (1 - k.easeOut(k.seg(t, 3.75 + i * 0.03, 4.25 + i * 0.03))) * -900;
          const tab = k.FIELDS[i].color;
          if (h < 0) {
            const arriving = t < 4.3 + i * 0.03;
            k.kaka(ctx, qx + inX, qy, 0.5, { t: t + i, tab, walk: arriving ? t * 4 + i * 0.3 : null, look: [1, 0], mouth: 'smile', rot: k.boil(t, 10 + i) * 0.01, armR: 0.3 + (arriving ? 0 : Math.max(0, Math.sin((t - 4) * 6 + i)) * 0.6) });
          } else {
            const tx = rx - 100 * rs, ty = ry - 190 * rs - bob * rs;
            const p = h;
            const x = k.lerp(qx, tx, p);
            const y = k.lerp(qy, ty, p) - 260 * 4 * p * (1 - p);
            const sc = 0.5 * (p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3 * 0.85);
            k.kaka(ctx, x, y, sc, { t, tab, mouth: 'open', brow: 1, armL: 2.6, armR: 2.6, rot: p * 0.5 });
          }
        }

        // big Kaka
        if (ks > 0) {
          let armR = 0.35, armL = 0.35, mouth = 'smile', brow = 0;
          if (t < 6.0) { armR = 2.2 + Math.sin(t * 9) * 0.35; mouth = 'open'; brow = 0.6; } // cheering cards in
          else if (t < 9.9) { armR = 2.4 + Math.sin(t * 7) * 0.4; mouth = 'grin'; brow = 0.5; } // waving while walking
          else { armR = 2.5 + Math.sin((t - 9.9) * 14) * 0.45; armL = 1.9 + Math.sin((t - 9.9) * 14 + 1) * 0.3; mouth = 'grin'; brow = 1; }
          k.kaka(ctx, kx, ky, ks, { t, walk: walking ? t * 2 : null, armR, armL, mouth, brow, look: t < 6 ? [-1, 0] : [0, 0.2], rot: walking ? 0 : k.boil(t, 6) * 0.01, tab: k.C.mustard });
        }

        // MIT tag
        const tp = k.pop(t, 4.35, 0.4);
        if (tp > 0) k.strip(ctx, 1650, 830, '「MIT 开源 · 免费」', { size: 40, font: 'hand', rot: -0.04 + k.boil(t, 8) * 0.008, scale: tp, fill: C.card });
      }

      // ---------- stage 1: terminal (in front) ----------
      terminal(ctx, t, k);

      // ---------- closing: paper folds in from top and bottom ----------
      if (t > CLOSE0) {
        const p = k.seg(t, CLOSE0, CLOSE1);
        const e = p < 1 ? k.easeIn(p) : 1;
        const jolt = t > CLOSE1 ? Math.sin((t - CLOSE1) * 30) * Math.exp(-(t - CLOSE1) * 10) * 10 : 0;
        const yT = k.lerp(-60, 548, e) + jolt, yB = k.lerp(1140, 532, e) - jolt;
        k.paper(ctx, (c) => {
          c.beginPath(); c.moveTo(-40, -60);
          c.lineTo(1960, -60);
          for (let x = 1960; x >= -40; x -= 80) c.lineTo(x, yT + (k.hash(x * 0.37) - 0.5) * 16);
          c.closePath();
        }, C.ink, { sx: 0, sy: 10 });
        k.paper(ctx, (c) => {
          c.beginPath(); c.moveTo(-40, 1140);
          c.lineTo(1960, 1140);
          for (let x = 1960; x >= -40; x -= 80) c.lineTo(x, yB + (k.hash(x * 0.91 + 5) - 0.5) * 16);
          c.closePath();
        }, C.ink, { sx: 0, sy: -8 });
        // sign-off
        const sp = k.pop(t, CLOSE1 + 0.05, 0.35);
        if (sp > 0) {
          k.at(ctx, 960, 540, { s: sp, rot: k.boil(t, 12) * 0.006 }, (c) => {
            k.star(c, -330, -55, 30, C.mustard, { rot: 0.3 });
            k.text(c, '卡卡的营销技能课', 0, -55, { size: 72, font: 'hand', color: C.card });
            k.text(c, 'github.com/coreyhaines31/marketingskills', 0, 45, { size: 34, font: 'mono', weight: 500, color: C.sky });
          });
        }
      }
    },
  });
})();
