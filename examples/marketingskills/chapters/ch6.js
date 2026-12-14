// Chapter 6 · 卡里装了什么 (global beats 132–160, local t = (beat-132)*0.5)
MS.chapter({
  id: 6, title: '卡里装了什么', dur: 14,
  captions: [
    [0.4, 1.95, '打开一张卡看看。'],
    [2.0, 5.95, '规矩一：说清楚，别耍聪明。'],
    [6.0, 9.95, '规矩二：说具体的。'],
    [10.0, 13.6, '客户听得懂，才会留下。'],
  ],
  cues: [
    [0.6, 'flip', 1, 1.0],      // open the card
    [0.7, 'whoosh', 0.5, 1.0],
    [2.0, 'ding', 1, 1.0],       // beat 136: rule 1 lights up
    [2.05, 'scribble', 0.6, 1.0],
    [2.6, 'tick', 0.7, 1.0],
    [5.4, 'whoosh', 0.7, 1.1],   // slip flies in
    [6.0, 'plop', 0.6, 1.0],     // beat 144: slip lands
    [6.1, 'swish', 0.4, 1.4],    // scissors slide in
    [6.5, 'snip', 1, 1.0],       // beat 145: snip
    [6.65, 'swish', 0.5, 0.8],   // halves fall
    [7.5, 'pop', 0.9, 1.0],      // beat 147: new slip
    [7.5, 'success', 1, 1.0],
    [7.85, 'tick', 0.7, 1.0],
    [10.0, 'whoop', 0.5, 0.9],   // beat 152: customer walks in
    [11.0, 'clap', 1, 1.0],      // beat 154: nod + applause
    [11.5, 'clap', 0.8, 1.1],
  ],
  draw(ctx, t, k) {
    const C = k.C;
    const CX = 960, CY = 470, W = 1500, H = 760;
    const LEFT = CX - W / 2;                 // 210
    const TOP = CY - H / 2;                  // 90
    const BOX_X = 330, TEXT_X = 400;
    const ROW1 = 284, ROW2 = 537, ROW3 = 706;

    // ---------- intro: Kaka 文案 grows into the full card ----------
    const zp = k.easeInOut(k.seg(t, 0.6, 1.45));
    const KX = 960, KG = 840, KS = 1.6;
    const kakaCardY = KG - 156 * KS;
    if (zp < 1) {
      k.kaka(ctx, KX, KG + zp * 120, KS * (1 + zp * 0.8), {
        t, tab: C.mustard, alpha: 1 - k.seg(zp, 0, 0.45), brow: 0.4, mouth: 'smile',
        rot: k.boil(t, 3) * 0.01, armL: 0.35 + zp, armR: 0.35 + zp,
      });
      if (zp < 0.15) k.text(ctx, '文案', KX, kakaCardY - 205, { size: 48, font: 'hand', alpha: 1 - zp / 0.15 });
    }
    if (zp <= 0) return;

    const cs = k.lerp(170 * KS / W, 1, zp);
    const ccx = CX, ccy = k.lerp(kakaCardY, CY, zp);
    const rot = k.boil(t, 9) * 0.003 + (1 - zp) * 0.08;
    const content = k.seg(zp, 0.75, 1);       // contents fade in at the end of the zoom

    k.at(ctx, ccx, ccy, { s: cs, rot }, (c) => {
      // card drawn in local space centred on (0,0); translate content to world-ish coords
      k.card(c, 0, 0, W, H, { tab: C.mustard });
      if (content <= 0) return;
      c.save();
      c.globalAlpha *= content;
      c.translate(-CX, -CY);

      // title on tab
      k.text(c, '文案', LEFT + 90, TOP + H * 0.06 + 2, { size: 50, font: 'hand', align: 'left' });

      // checkbox helper
      const box = (y, checked) => {
        k.rect(c, BOX_X - 24, y - 24, 48, 48, C.card, { r: 6, sx: 3, sy: 4 });
        c.save(); c.strokeStyle = C.ink; c.lineWidth = 4; k.rr(c, BOX_X - 24, y - 24, 48, 48, 6); c.stroke(); c.restore();
        if (checked > 0) {
          k.at(c, BOX_X, y, { s: checked }, (cc) => {
            k.line(cc, [[-18, 0], [-5, 14], [22, -20]], { w: 9, color: C.leaf });
          });
        }
      };
      // faint handwriting placeholder
      const scribble = (y, x0, len, seed, alpha) => {
        const pts = [];
        for (let x = 0; x <= len; x += 18) pts.push([x0 + x, y + Math.sin(x * 0.11 + seed) * 7 + (k.hash(x + seed) - 0.5) * 6]);
        c.save(); c.globalAlpha *= alpha;
        k.line(c, pts, { w: 5, color: C.ink });
        c.restore();
      };

      // ---- row 1: 清楚，比聪明重要 ----
      const r1 = k.seg(t, 2.0, 2.6);
      box(ROW1, k.pop(t, 2.6));
      if (r1 <= 0) scribble(ROW1, TEXT_X, 560, 1, 0.22);
      else {
        const s1 = '清楚，比聪明重要';
        const w1 = k.measure(c, s1, { size: 64, font: 'hand' });
        // highlighter swipe (slightly ahead of the writing)
        const hp = k.easeOut(k.seg(t, 2.0, 2.45));
        c.save();
        c.globalAlpha *= 0.6;
        c.fillStyle = C.mustard;
        c.beginPath();
        c.moveTo(TEXT_X - 14, ROW1 - 30); c.lineTo(TEXT_X - 14 + (w1 + 30) * hp, ROW1 - 34);
        c.lineTo(TEXT_X - 10 + (w1 + 30) * hp, ROW1 + 32); c.lineTo(TEXT_X - 10, ROW1 + 30);
        c.closePath(); c.fill();
        c.restore();
        // written left → right
        c.save();
        c.beginPath(); c.rect(TEXT_X - 10, ROW1 - 60, (w1 + 20) * k.easeInOut(r1), 120); c.clip();
        k.text(c, s1, TEXT_X, ROW1 + 2, { size: 64, font: 'hand', align: 'left' });
        c.restore();
      }

      // ---- row 2: the slip gets replaced ----
      box(ROW2, k.pop(t, 7.85));
      if (t < 6.0) scribble(ROW2, TEXT_X, 460, 4, 0.22 * (1 - k.seg(t, 5.6, 6.0)));

      // ---- row 3: still to come ----
      box(ROW3, 0);
      scribble(ROW3, TEXT_X, 380, 7, 0.22);
      c.restore();
    });

    if (zp < 1) return;

    // ---------- row 2 action (world space, card is at rest now) ----------
    const OLD = '帮你省时间', NEW = '周报从 4 小时变 15 分钟';
    const SZ = 50;
    const wOld = k.measure(ctx, OLD, { size: SZ }) + SZ * 1.2;
    const oldX = TEXT_X + wOld / 2, oldY = ROW2;

    // old slip flies in, then gets cut
    if (t >= 5.4 && t < 6.5) {
      const p = k.easeOut(k.seg(t, 5.4, 6.0));
      const x = k.lerp(-300, oldX, p), y = k.lerp(300, oldY, p) - Math.sin(p * Math.PI) * 80;
      k.strip(ctx, x, y, OLD, { size: SZ, rot: (1 - p) * -0.5 + k.boil(t, 21) * 0.01 });
    } else if (t >= 6.5 && t < 8.0) {
      const p = k.seg(t, 6.55, 7.6);
      const fall = k.easeIn(p) * 420;
      const half = (side) => {
        ctx.save();
        const px = oldX + side * (20 + p * 120), py = oldY + fall;
        ctx.translate(px, py);
        ctx.rotate(side * p * 0.9);
        ctx.translate(-oldX, -oldY);
        ctx.beginPath();
        if (side < 0) ctx.rect(oldX - 400, oldY - 200, 400, 400);
        else ctx.rect(oldX, oldY - 200, 400, 400);
        ctx.clip();
        k.strip(ctx, oldX, oldY, OLD, { size: SZ, alpha: 1 - k.seg(p, 0.7, 1) });
        ctx.restore();
      };
      half(-1); half(1);
    }

    // scissors
    if (t >= 6.0 && t < 7.3) {
      const pin = k.easeOut(k.seg(t, 6.0, 6.4));
      const pout = k.easeIn(k.seg(t, 6.75, 7.25));
      const sx = k.lerp(1300, oldX, pin) + pout * 900;
      const sy = k.lerp(-150, oldY - 80, pin) - pout * 600;
      // blades: open, then close on the snip (6.5), then open again
      let open = 0.55;
      if (t > 6.38) open = k.lerp(0.55, 0.02, k.seg(t, 6.38, 6.5));
      if (t > 6.55) open = k.lerp(0.02, 0.45, k.seg(t, 6.55, 6.75));
      ch6DrawScissors(ctx, k, sx, sy, 0.95, open, Math.PI / 2); // pointing down across the slip
    }

    // new slip
    if (t >= 7.5) {
      const s = k.pop(t, 7.5, 0.4);
      const wNew = k.measure(ctx, NEW, { size: SZ }) + SZ * 1.2;
      k.strip(ctx, TEXT_X + wNew / 2, ROW2, NEW, { size: SZ, fill: C.leaf, scale: s, rot: k.boil(t, 31) * 0.01 });
    }

    // ---------- customer comes back (beat 152) ----------
    if (t >= 9.8) {
      const wp = k.seg(t, 9.8, 11.0);
      const px = k.lerp(2150, 1640, k.easeOut(wp));
      const walking = wp < 1;
      const nod = t > 11.0 ? Math.sin((t - 11.0) * Math.PI * 3) * 0.16 * (1 - k.seg(t, 13.0, 13.6) * 0.6) : 0;
      k.person(ctx, px, 870, 1.3, {
        color: C.cobalt, flip: true,
        walk: walking ? (t - 9.8) * 4 : undefined,
        mood: t > 10.9 ? 'nod' : 'neutral',
        headRot: nod,
        armL: t > 11 ? 0.5 + Math.abs(Math.sin((t - 11) * Math.PI * 3)) * 0.6 : 0.2,
        armR: 0.2,
      });
      k.burst(ctx, 1640, 560, k.seg(t, 11.0, 12.0), { n: 16, r: 190, seed: 6 });
    }
  },
});

// simple paper scissors: pivot at (x,y), blades point along angle `dir`
function ch6DrawScissors(ctx, k, x, y, s, open, dir) {
  const C = k.C;
  k.at(ctx, x, y, { s, rot: dir }, (c) => {
    const handle = (side) => {
      c.save();
      c.rotate(-side * open / 2);
      k.line(c, [[0, 0], [-58, side * 30]], { w: 12, color: C.coral });
      k.paper(c, (p) => {
        p.beginPath();
        p.arc(-82, side * 40, 30, 0, Math.PI * 2);
        p.moveTo(-82 + 15, side * 40);
        p.arc(-82, side * 40, 15, 0, Math.PI * 2, true);
      }, C.coral);
      c.restore();
    };
    const blade = (side) => {
      c.save();
      c.rotate(side * open / 2);
      k.paper(c, (p) => {
        p.beginPath();
        p.moveTo(-6, 0);
        p.lineTo(150, side * 2);
        p.quadraticCurveTo(70, side * -20, 0, side * -14);
        p.closePath();
      }, C.white);
      c.restore();
    };
    handle(1); handle(-1);
    blade(1); blade(-1);
    k.circle(c, 0, 0, 9, C.ink, { shadow: false });
  });
}
