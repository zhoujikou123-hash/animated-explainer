// Chapter 8 · 自己会转的循环 (global beats 188–215, local 0–14s)
// 188 (0s) gear ratchets + weekly calendar · 192/196 (2s/4s) two quiet rounds: magnifier → 「没事」 stamp
// 200 (6s) red light → draft → walks to the door with 「同意?」 button → doorbell
// 208 (10s) paper hand presses the button, door swings open, burst, gear resumes
(function () {
  const GROUND = 860;
  const RS = 1.05; // robot scale
  const GX = 320, GY = 320, GR = 140; // big gear
  const SGX = 505, SGY = 468, SGR = 58; // small gear
  const CAL = { x: 70, y: 580, w: 490, h: 220 };
  const BOARD = { x: 600, y: 500, w: 220, h: 250 };
  const DOOR = { x: 1440, y: 360, w: 280, h: 500 };
  const BTN = { x: 1580, y: 610, r: 64 };
  const RED = 6.0, WALK0 = 7.5, WALK1 = 8.7, PRESS = 10.0, OPEN0 = 10.1, OPEN1 = 10.55;
  const DAYS = ['一', '二', '三', '四', '五', '六', '日'];

  // active beat counter: gear ratchets 0–6s, halts while waiting, resumes after the door opens
  function beats(t) {
    if (t < RED) return t / 0.5;
    if (t < 10.5) return RED / 0.5;
    return RED / 0.5 + (t - 10.5) / 0.5;
  }
  function gearRot(k, t) {
    const b = beats(t);
    const n = Math.floor(b), f = b - n;
    return (n + k.easeOutBack(k.seg(f, 0, 0.3))) * (Math.PI / 2);
  }
  // per-round arm choreography (round start T0), returns {ang, item}
  function roundArm(k, t, T0) {
    const p = t - T0;
    if (p < 0 || p > 1.8) return null;
    let ang, item = null;
    if (p < 0.3) { ang = k.lerp(0.3, 2.0, k.easeOut(p / 0.3)); item = 'mag'; }
    else if (p < 0.85) { ang = 2.0 + Math.sin((p - 0.3) / 0.55 * Math.PI * 2) * 0.12; item = 'mag'; }
    else if (p < 1.0) { ang = k.lerp(2.0, 2.55, k.easeOut((p - 0.85) / 0.15)); item = p < 0.9 ? 'mag' : 'stamp'; }
    else if (p < 1.08) { ang = k.lerp(2.55, 2.22, k.easeIn((p - 1.0) / 0.08)); item = 'stamp'; }
    else if (p < 1.12) { ang = 2.22; item = 'stamp'; }
    else { ang = k.lerp(2.22, 0.3, k.easeOut(Math.min(1, (p - 1.12) / 0.3))); item = null; }
    return { ang, item };
  }
  function handPos(rx, bob, ang, side) {
    const a = side < 0 ? Math.PI / 2 + ang : Math.PI / 2 - ang;
    return [rx + RS * (side * 72 + Math.cos(a) * 70), GROUND + RS * (-bob - 125 + Math.sin(a) * 70)];
  }
  function ring(ctx, x, y, r, color, w) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  MS.chapter({
    id: 8, title: '自己会转的循环', dur: 14,
    captions: [
      [0.4, 1.95, '有些活，要一直做。'],
      [2.0, 5.95, '循环卡让 AI 每周自己查一遍。'],
      [6.0, 13.6, '但花钱、发布之前，要你点头。'],
    ],
    cues: [
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => [n * 0.5, 'tick', 0.8, n % 4 === 0 ? 0.8 : 1]),
      [2.0, 'blip', 0.6, 1], [3.0, 'stamp', 1, 1],
      [4.0, 'blip', 0.6, 1.1], [5.0, 'stamp', 1, 0.95],
      [6.0, 'beep', 0.9, 0.8], [6.5, 'beep', 0.9, 0.8], [7.0, 'beep', 0.9, 0.8],
      [6.6, 'scribble', 0.9, 1],
      [7.4, 'pop', 0.8, 0.9],
      [8.75, 'doorbell', 1, 1],
      [9.45, 'whoosh', 0.6, 1],
      [10.0, 'click', 1, 1],
      [10.15, 'pop', 0.9, 1.2], [10.2, 'success', 0.7, 1],
      [10.75, 'swish', 0.7, 1.1],
      ...[21, 22, 23, 24, 25, 26].map((n) => [n * 0.5, 'tick', 0.8, n % 4 === 0 ? 0.8 : 1]),
    ],
    draw(ctx, t, k) {
      const C = k.C;
      const wob = (s) => k.boil(t, s) * 0.01;

      // ---------- gears ----------
      const rot = gearRot(k, t);
      k.at(ctx, GX, GY, { rot: wob(1) }, (c) => {
        k.gear(c, 0, 0, GR, rot, C.mustard, { teeth: 10 });
        k.circle(c, 0, 0, 22, C.ink, { shadow: false });
      });
      k.at(ctx, SGX, SGY, { rot: wob(2) }, (c) => {
        k.gear(c, 0, 0, SGR, -rot * (GR / SGR) + 0.3, C.cobalt, { teeth: 7 });
        k.circle(c, 0, 0, 12, C.ink, { shadow: false });
      });

      // ---------- weekly calendar ----------
      const cw = CAL.w / 7;
      k.at(ctx, CAL.x + CAL.w / 2, CAL.y + CAL.h / 2, { rot: wob(3) * 0.6 }, (c) => {
        const ox = -CAL.w / 2, oy = -CAL.h / 2;
        k.rect(c, ox, oy, CAL.w, CAL.h, C.card, { r: 10 });
        k.rect(c, ox, oy, CAL.w, 22, C.margin, { r: 6, shadow: false });
        // marker on current day
        const dayF = t < 4 ? 0 : t < 6 ? k.easeOutBack(k.seg(t, 4, 4.3)) + 0 : t < 12 ? 1 + k.easeOutBack(k.seg(t, 6, 6.3)) : 2 + k.easeOutBack(k.seg(t, 12, 12.3));
        k.rect(c, ox + 6 + dayF * cw, oy + 30, cw - 12, CAL.h - 40, C.mustard, { r: 10 });
        for (let d = 0; d < 7; d++) {
          const cx = ox + cw * (d + 0.5);
          if (d > 0) k.line(c, [[ox + cw * d, oy + 40], [ox + cw * d, oy + CAL.h - 14]], { w: 2, color: C.rule });
          k.text(c, DAYS[d], cx, oy + 70, { size: 36, font: 'hand' });
        }
        // results under each checked day
        const check = (d, t0, col) => {
          const p = k.seg(t, t0, t0 + 0.2);
          if (p <= 0) return;
          const cx = ox + cw * (d + 0.5), cy = oy + 150;
          const pts = [[cx - 18, cy], [cx - 4, cy + 16], [cx + 22, cy - 18]];
          const q = p < 0.5 ? [pts[0], [k.lerp(pts[0][0], pts[1][0], p * 2), k.lerp(pts[0][1], pts[1][1], p * 2)]]
            : [pts[0], pts[1], [k.lerp(pts[1][0], pts[2][0], (p - 0.5) * 2), k.lerp(pts[1][1], pts[2][1], (p - 0.5) * 2)]];
          k.line(c, q, { w: 8, color: col });
        };
        check(0, 3.0, C.leaf);
        check(1, 5.0, C.leaf);
        if (t >= RED && t < OPEN0) {
          const on = Math.floor((t - RED) / 0.25) % 2 === 0 || t > 7.6;
          if (on) k.circle(c, ox + cw * 2.5, oy + 150, 18, C.coral, { shadow: false });
        }
        check(2, OPEN0 + 0.1, C.leaf);
      });

      // ---------- data board with lamp ----------
      const B = BOARD;
      k.line(ctx, [[B.x + 40, B.y + B.h - 10], [B.x + 20, GROUND]], { w: 6 });
      k.line(ctx, [[B.x + B.w - 40, B.y + B.h - 10], [B.x + B.w - 20, GROUND]], { w: 6 });
      k.at(ctx, B.x + B.w / 2, B.y + B.h / 2, { rot: wob(4) * 0.6 }, (c) => {
        k.rect(c, -B.w / 2, -B.h / 2, B.w, B.h, C.card, { r: 8 });
        k.line(c, [[-B.w / 2 + 20, 30], [B.w / 2 - 20, 30]], { w: 4 });
        const round = t < 4 ? 0 : t < 6 ? 1 : 2;
        for (let j = 0; j < 4; j++) {
          let h = 46 + k.hash(j * 3.1 + round * 7.7) * 36;
          let col = C.cobalt;
          if (round === 2 && j === 3) { h = 46 + 90 * k.easeOutBack(k.seg(t, RED, RED + 0.3)); col = C.coral; }
          k.rect(c, -B.w / 2 + 26 + j * 44, 30 - h, 32, h, col, { r: 4, shadow: false });
        }
      });
      // lamp on top
      const lampOn = t >= RED && (Math.floor((t - RED) / 0.25) % 2 === 0 || t > 7.6);
      const lampCol = t >= OPEN0 + 0.1 ? C.leaf : lampOn ? C.coral : C.sand;
      k.line(ctx, [[B.x + B.w / 2, B.y], [B.x + B.w / 2, B.y - 18]], { w: 6 });
      k.circle(ctx, B.x + B.w / 2, B.y - 34, 24, lampCol);
      if (lampOn && t < OPEN0) {
        for (let r = 0; r < 5; r++) {
          const a = -Math.PI / 2 + (r - 2) * 0.6;
          const lx = B.x + B.w / 2, ly = B.y - 34;
          k.line(ctx, [[lx + Math.cos(a) * 38, ly + Math.sin(a) * 38], [lx + Math.cos(a) * 58, ly + Math.sin(a) * 58]], { w: 6, color: C.coral });
        }
      }
      // 「没事」 stamp marks
      [3.0, 5.0].forEach((ts, j) => {
        if (t < ts || t > ts + 0.95) return;
        const ps = 1 + (1 - k.easeOut(k.seg(t, ts, ts + 0.12))) * 0.5;
        const a = 1 - k.seg(t, ts + 0.7, ts + 0.95);
        k.at(ctx, B.x + 138 + j * 6, B.y + 192, { s: ps, rot: -0.14 + j * 0.1, alpha: a }, (c) => {
          c.save(); c.strokeStyle = C.leaf; c.lineWidth = 6;
          k.rr(c, -72, -32, 144, 64, 10); c.stroke(); c.restore();
          k.text(c, '没事', 0, 2, { size: 46, font: 'hand', color: C.leaf });
        });
      });

      // ---------- door ----------
      const D = DOOR;
      const openP = k.seg(t, OPEN0, OPEN1);
      const panelSx = 1 - 0.86 * k.easeOutBack(openP);
      k.rect(ctx, D.x - 20, D.y - 20, D.w + 40, D.h + 20, C.plum, { r: 8 });
      k.rect(ctx, D.x, D.y, D.w, D.h, C.ink, { r: 4, shadow: false });
      if (openP > 0) {
        // light beyond the door
        k.rect(ctx, D.x + 8, D.y + 8, D.w - 16, D.h - 8, C.sky, { r: 4, shadow: false });
        k.circle(ctx, D.x + D.w * 0.62, D.y + 150, 46, C.mustard, { shadow: false });
      }
      const btnP = k.pop(t, 7.4, 0.35);
      const press = t >= PRESS && t < PRESS + 0.25 ? 1 - Math.abs((t - PRESS) / 0.25 - 0.5) * 2 : 0;
      k.at(ctx, D.x, D.y, { sx: panelSx, sy: 1, rot: wob(5) * 0.4 }, (c) => {
        k.rect(c, 0, 0, D.w, D.h, C.sand, { r: 6, sx: 8, sy: 6 });
        k.rect(c, 26, 26, D.w - 52, 150, C.sand, { r: 6, sx: 2, sy: 3 });
        k.circle(c, D.w - 34, D.h * 0.6, 12, C.ink, { shadow: false });
        if (btnP > 0) {
          k.at(c, D.w / 2, 100, { s: btnP }, (cc) => {
            k.text(cc, '同意?', 0, 2, { size: 52, font: 'hand' });
          });
          const bx = BTN.x - D.x, by = BTN.y - D.y;
          k.at(c, bx, by, { s: btnP, sx: btnP * (1 + press * 0.08), sy: btnP * (1 - press * 0.18) }, (cc) => {
            k.circle(cc, 0, 8, BTN.r, C.tealDark, { shadow: false });
            k.circle(cc, 0, 0, BTN.r, t >= PRESS ? C.leaf : C.mustard);
            // user avatar (generic, faceless)
            k.circle(cc, 0, -12, 22, C.card, { shadow: false });
            k.paper(cc, (p) => { p.beginPath(); p.arc(0, 36, 34, Math.PI, 0); p.closePath(); }, C.card, { shadow: false });
          });
        }
      });
      // doorbell rings
      if (t >= 8.75 && t < 9.6) {
        const p = k.seg(t, 8.75, 9.6);
        for (let r = 0; r < 2; r++) {
          const q = (p * 2 + r * 0.5) % 1;
          ctx.save(); ctx.globalAlpha = 1 - q;
          ring(ctx, BTN.x, BTN.y, BTN.r + 14 + q * 60, C.ink, 5);
          ctx.restore();
        }
      }

      // ---------- robot ----------
      const walkP = k.easeInOut(k.seg(t, WALK0, WALK1));
      const rx = k.lerp(900, 1165, walkP);
      const walking = t > WALK0 && t < WALK1;
      const hop = t > 11.4 && t < 12.0 ? Math.sin(k.seg(t, 11.4, 12.0) * Math.PI) * 30 : 0;
      const bob = walking ? Math.abs(Math.sin((t - WALK0) * Math.PI * 4)) * 10 : 0;
      let armL = 0.3, armR = 0.3, item = null;
      for (const T0 of [2, 4]) { const r = roundArm(k, t, T0); if (r) { armL = r.ang; item = r.item; } }
      let eyes = 'dot', look = [0, 0], mouth = 'smile';
      if (t >= 2 && t < 5.9) { look = [-1, 0.4]; mouth = 'flat'; }
      if (t >= RED && t < 6.6) { mouth = 'o'; look = [-1, -0.6]; }
      const holdDraft = t >= 6.55 && t < 10.75;
      if (holdDraft) armR = 1.25;
      if (t >= WALK1 && t < OPEN0) { look = [1, -0.2]; mouth = 'flat'; }
      if (t >= OPEN0 + 0.2) { eyes = 'happy'; mouth = 'smile'; }
      if (t >= 10.75 && t < 11.2) armR = k.lerp(1.6, 0.3, k.seg(t, 10.75, 11.2));
      k.robot(ctx, rx, GROUND - hop, RS, {
        t, bob, armL, armR, eyes, look, mouth,
        tilt: (walking ? Math.sin((t - WALK0) * Math.PI * 4) * 0.05 : 0) + k.boil(t, 9) * 0.01,
      });
      // hand-held items
      if (item) {
        const [hx, hy] = handPos(rx, bob, armL, -1);
        if (item === 'mag') {
          const lx = hx - 62, ly = hy - 70;
          k.line(ctx, [[hx, hy], [lx + 30, ly + 34]], { w: 12, color: C.ink });
          ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = C.sky;
          ctx.beginPath(); ctx.arc(lx, ly, 46, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          ring(ctx, lx, ly, 46, C.ink, 9);
        } else {
          k.at(ctx, hx - 34, hy + 6, { rot: 0.05 }, (c) => {
            k.rect(c, -10, -46, 20, 52, C.sand, { r: 6 });
            k.circle(c, 0, -54, 18, C.mustard);
            k.rect(c, -42, 6, 84, 24, C.plum, { r: 5 });
          });
        }
      }
      // draft card (written at the red light, carried to the door, sent through)
      if (t >= 6.55 && t < 11.35) {
        const [hx, hy] = handPos(rx, bob, armR, 1);
        let x = hx + 20, y = hy - 70, s = k.pop(t, 6.55, 0.35), a = 1;
        if (t >= 10.75) {
          const p = k.easeInOut(k.seg(t, 10.75, 11.3));
          x = k.lerp(x, D.x + D.w * 0.55, p); y = k.lerp(y, D.y + 260, p) - Math.sin(p * Math.PI) * 120;
          s *= 1 - p * 0.7; a = 1 - k.seg(t, 11.15, 11.35);
        }
        k.at(ctx, x, y, { s, alpha: a, rot: -0.08 + k.boil(t, 12) * 0.01 }, (c) => {
          k.card(c, 0, 0, 180, 124, { tab: C.coral, lines: false });
          k.text(c, '草稿', 0, -10, { size: 44, font: 'hand' });
          const wp = k.seg(t, 6.6, 7.3);
          if (wp > 0) k.line(c, [[-60, 32], [-60 + 120 * wp, 32]], { w: 5, color: C.rule });
          if (wp > 0.5) k.line(c, [[-60, 48], [-60 + 160 * (wp - 0.5), 48]], { w: 5, color: C.rule });
        });
      }

      // burst when the door opens
      k.burst(ctx, D.x + D.w / 2, BTN.y - 40, k.seg(t, 10.15, 11.0), { n: 18, r: 260, seed: 8 });

      // ---------- the user's paper hand ----------
      if (t >= 9.45 && t < 10.9) {
        let fy;
        if (t < PRESS) fy = k.lerp(-60, BTN.y - 4, k.easeInOut(k.seg(t, 9.45, PRESS)));
        else if (t < PRESS + 0.25) fy = BTN.y - 4 + Math.sin(k.seg(t, PRESS, PRESS + 0.25) * Math.PI) * 6;
        else fy = k.lerp(BTN.y - 4, -140, k.easeIn(k.seg(t, PRESS + 0.25, 10.9)));
        k.hand(ctx, BTN.x, fy, 1.05, { rot: 0.04 });
      }
    },
  });
})();
