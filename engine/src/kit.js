// Shared drawing kit — paper cut-out style. All coordinates in 1920x1080 logical space.
(function () {
  const MS = (window.MS = window.MS || { chapters: [] });
  const TAU = Math.PI * 2;
  const W = (MS.project && MS.project.width) || 1920, H = (MS.project && MS.project.height) || 1080;

  const C = {
    paper: '#D7E3E8',
    paperDark: '#C3D3DA',
    ink: '#1E2A44',
    card: '#FFFBF0',
    rule: '#9CC3E6',
    margin: '#E46A6A',
    teal: '#2E9C92',
    tealDark: '#227A72',
    mustard: '#F2B33D',
    coral: '#EF7F72',
    cobalt: '#4A63C4',
    leaf: '#79B356',
    plum: '#8E5BA8',
    sky: '#A9D2EA',
    sand: '#E8CFA0',
    white: '#FFFFFF',
    shadow: 'rgba(30,42,68,0.18)',
  };

  const FIELDS = [
    { name: 'SEO 与内容', color: C.leaf },
    { name: '转化', color: C.coral },
    { name: '文案', color: C.mustard },
    { name: '投放与测量', color: C.cobalt },
    { name: '增长与留存', color: C.teal },
    { name: '销售', color: C.sand },
    { name: '策略', color: C.plum },
  ];

  const FONTS = {
    hand: '"ZCOOL KuaiLe", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    sans: '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    mono: '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace',
  };

  // ---------- math / easing ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => clamp((t - a) / (b - a)); // 0..1 progress of t within [a,b]
  const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const easeIn = (p) => p * p * p;
  const easeOutBack = (p) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  };
  // pop-in scale: 0 before t0, overshoots, settles to 1 after ~dur
  const pop = (t, t0, dur = 0.35) => {
    if (t < t0) return 0;
    return easeOutBack(seg(t, t0, t0 + dur));
  };
  // deterministic hash noise
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  // "boil": stop-motion jitter value in -1..1, changes `fps` times per second
  const boil = (t, seed = 0, fps = 8) => hash(Math.floor(t * fps) * 13.37 + seed * 7.1) * 2 - 1;
  // stepped time for stop-motion feel
  const step = (t, fps = 12) => Math.floor(t * fps) / fps;
  // smooth oscillation
  const wave = (t, period = 1, phase = 0) => Math.sin(((t / period) + phase) * TAU);
  // beat helpers: 120 BPM
  const BEAT = 0.5;

  // ---------- text ----------
  const usedChars = (MS.usedChars = MS.usedChars || {});
  function font(size, family = 'sans', weight = 700) {
    return `${weight} ${size}px ${FONTS[family] || family}`;
  }
  function text(ctx, s, x, y, o = {}) {
    const fam = o.font || 'sans';
    const size = o.size || 40;
    const weight = o.weight || (fam === 'hand' ? 400 : 700);
    (usedChars[fam] = usedChars[fam] || new Set());
    for (const ch of String(s)) usedChars[fam].add(ch);
    ctx.save();
    ctx.font = font(size, fam, weight);
    ctx.fillStyle = o.color || C.ink;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.baseline || 'middle';
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (o.rot) {
      ctx.translate(x, y);
      ctx.rotate(o.rot);
      ctx.fillText(s, 0, 0);
    } else ctx.fillText(s, x, y);
    ctx.restore();
  }
  function measure(ctx, s, o = {}) {
    ctx.save();
    ctx.font = font(o.size || 40, o.font || 'sans', o.weight || (o.font === 'hand' ? 400 : 700));
    const w = ctx.measureText(s).width;
    ctx.restore();
    return w;
  }

  // ---------- paper primitives ----------
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // Draw a filled paper shape with drop shadow. pathFn(ctx) must build the path.
  function paper(ctx, pathFn, fill, o = {}) {
    ctx.save();
    if (o.shadow !== false) {
      ctx.save();
      ctx.translate(o.sx ?? 5, o.sy ?? 7);
      pathFn(ctx);
      ctx.fillStyle = C.shadow;
      ctx.fill();
      ctx.restore();
    }
    pathFn(ctx);
    ctx.fillStyle = fill;
    ctx.fill();
    if (o.edge !== false) {
      ctx.lineWidth = o.edgeW || 1.5;
      ctx.strokeStyle = 'rgba(30,42,68,0.22)';
      ctx.stroke();
    }
    ctx.restore();
  }
  function rect(ctx, x, y, w, h, fill, o = {}) {
    paper(ctx, (c) => rr(c, x, y, w, h, o.r ?? 10), fill, o);
  }
  function circle(ctx, x, y, r, fill, o = {}) {
    paper(ctx, (c) => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, fill, o);
  }
  function line(ctx, pts, o = {}) {
    ctx.save();
    ctx.strokeStyle = o.color || C.ink;
    ctx.lineWidth = o.w || 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (o.dash) ctx.setLineDash(o.dash);
    if (o.dashOffset) ctx.lineDashOffset = o.dashOffset;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (o.curve && pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.restore();
  }
  // transform helper: draw fn inside translate/rotate/scale around (x,y)
  function at(ctx, x, y, o, fn) {
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    const s = o.s ?? 1;
    if (s !== 1 || o.sx || o.sy) ctx.scale(o.sx ?? s, o.sy ?? s);
    if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
    fn(ctx);
    ctx.restore();
  }

  // index card (no face). centered at (x,y), w x h
  function card(ctx, x, y, w, h, o = {}) {
    at(ctx, x, y, o, (c) => {
      const fill = o.fill || C.card;
      const d = Math.min(w, h) * 0.18; // dog-ear size
      const path = (cc) => {
        cc.beginPath();
        cc.moveTo(-w / 2, -h / 2);
        cc.lineTo(w / 2 - d, -h / 2);
        cc.lineTo(w / 2, -h / 2 + d);
        cc.lineTo(w / 2, h / 2);
        cc.lineTo(-w / 2, h / 2);
        cc.closePath();
      };
      paper(c, path, fill, o);
      if (o.lines !== false) {
        c.save();
        path(c); c.clip();
        c.globalAlpha = 0.6; c.strokeStyle = o.ruleColor || C.rule; c.lineWidth = Math.max(1.5, h / 90);
        const top = -h / 2 + h * 0.2;
        for (let yy = top; yy < h / 2 - 4; yy += h / 9) { c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(w / 2, yy); c.stroke(); }
        c.strokeStyle = C.margin; c.lineWidth = Math.max(1.5, h / 100);
        c.beginPath(); c.moveTo(-w / 2, top - h / 18); c.lineTo(w / 2, top - h / 18); c.stroke();
        c.restore();
      }
      // folded corner
      c.beginPath();
      c.moveTo(w / 2 - d, -h / 2); c.lineTo(w / 2 - d, -h / 2 + d); c.lineTo(w / 2, -h / 2 + d); c.closePath();
      c.fillStyle = o.foldColor || '#E9E1C9'; c.fill();
      c.strokeStyle = 'rgba(30,42,68,0.22)'; c.lineWidth = 1.5; c.stroke();
      if (o.tab) { // colored tab stripe on top
        c.save(); path(c); c.clip();
        c.fillStyle = o.tab; c.fillRect(-w / 2, -h / 2, w, h * 0.12); c.restore();
      }
      if (o.label) text(c, o.label, 0, o.labelY ?? 0, { size: o.labelSize || Math.round(h * 0.16), font: o.labelFont || 'hand', color: o.labelColor || C.ink });
    });
  }

  // ---------- face parts ----------
  function eye(c, x, y, r, o = {}) {
    if (o.closed) {
      line(c, [[x - r, y], [x, y + r * 0.35], [x + r, y]], { w: r * 0.28, curve: true });
      return;
    }
    c.beginPath(); c.ellipse(x, y, r * 0.85, r, 0, 0, TAU); c.fillStyle = C.white; c.fill();
    c.lineWidth = r * 0.12; c.strokeStyle = C.ink; c.stroke();
    const lx = (o.look?.[0] || 0) * r * 0.35, ly = (o.look?.[1] || 0) * r * 0.35;
    c.beginPath(); c.arc(x + lx, y + ly, r * 0.48, 0, TAU); c.fillStyle = C.ink; c.fill();
    c.beginPath(); c.arc(x + lx - r * 0.18, y + ly - r * 0.2, r * 0.16, 0, TAU); c.fillStyle = C.white; c.fill();
  }
  function mouth(c, x, y, w, kind = 'smile') {
    c.save();
    c.strokeStyle = C.ink; c.fillStyle = C.ink; c.lineWidth = w * 0.16; c.lineCap = 'round';
    if (kind === 'smile') { c.beginPath(); c.arc(x, y - w * 0.3, w * 0.55, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    else if (kind === 'grin') { c.beginPath(); c.arc(x, y - w * 0.15, w * 0.6, 0, Math.PI); c.closePath(); c.fill(); c.beginPath(); c.arc(x, y + w * 0.2, w * 0.25, Math.PI, 0); c.fillStyle = C.coral; c.fill(); }
    else if (kind === 'open') { c.beginPath(); c.ellipse(x, y, w * 0.32, w * 0.4, 0, 0, TAU); c.fill(); }
    else if (kind === 'o') { c.beginPath(); c.arc(x, y, w * 0.18, 0, TAU); c.fill(); }
    else if (kind === 'flat') { c.beginPath(); c.moveTo(x - w * 0.35, y); c.lineTo(x + w * 0.35, y); c.stroke(); }
    else if (kind === 'frown') { c.beginPath(); c.arc(x, y + w * 0.45, w * 0.5, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
    c.restore();
  }

  // ---------- characters ----------
  // Kaka: walking index card. origin = ground point between feet. Card ~ 170w x 220h at s=1.
  function kaka(ctx, x, y, s = 1, o = {}) {
    const t = o.t || 0;
    const W = 170, H = 220;
    const walk = o.walk;
    const bob = walk != null ? Math.abs(Math.sin(walk * Math.PI)) * 8 : 0;
    const legH = 52;
    at(ctx, x, y, { s, rot: o.rot || 0, sx: (o.flip ? -s : s) * (o.squash ? 1 + o.squash : 1), sy: s * (o.squash ? 1 - o.squash : 1), alpha: o.alpha }, (c) => {
      // legs
      const lp = walk != null ? Math.sin(walk * Math.PI) * 16 : 0;
      line(c, [[-30, -legH], [-30 + lp, -6]], { w: 7 });
      line(c, [[30, -legH], [30 - lp, -6]], { w: 7 });
      c.fillStyle = C.ink;
      c.beginPath(); c.ellipse(-30 + lp + 6, -5, 14, 7, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(30 - lp + 6, -5, 14, 7, 0, 0, TAU); c.fill();
      c.save();
      c.translate(0, -legH - H / 2 + 6 - bob);
      c.rotate((o.lean || 0));
      // arms (behind card edges)
      const arm = (side, ang) => {
        const sx = side * (W / 2 - 4), sy = 10;
        const a = Math.PI / 2 - side * (Math.PI / 2 - (ang ?? 0.35));
        // ang: 0 = down, PI/2 = horizontal out, PI = up
        const angle = side > 0 ? Math.PI / 2 - (ang ?? 0.35) : Math.PI / 2 + (ang ?? 0.35);
        const L = 62;
        const ex = sx + Math.cos(angle) * L, ey = sy + Math.sin(angle) * L;
        line(c, [[sx, sy], [ex, ey]], { w: 7 });
        c.beginPath(); c.arc(ex, ey, 11, 0, TAU); c.fillStyle = C.ink; c.fill();
        void a;
      };
      arm(-1, o.armL);
      arm(1, o.armR);
      card(c, 0, 0, W, H, { lines: !o.back ? true : false, fill: o.fill || C.card, tab: o.tab });
      if (o.back) {
        text(c, 'SKILL.md', 0, -62, { size: 30, font: 'mono', weight: 700 });
        line(c, [[-62, -36], [62, -36]], { w: 3, color: C.rule });
        text(c, 'name:', -64, -8, { size: 21, font: 'mono', align: 'left', weight: 500, color: C.cobalt });
        if (o.backName) text(c, o.backName, -64, 20, { size: 19, font: 'mono', align: 'left', weight: 700 });
        text(c, 'description:', -68, 52, { size: 18, font: 'mono', align: 'left', weight: 500, color: C.cobalt });
        if (o.backDesc) text(c, o.backDesc, -64, 80, { size: 17, font: 'sans', align: 'left', weight: 500 });
      } else {
        const blink = o.blink || (t ? (t % 3.3 > 3.18) : false);
        const brow = o.brow || 0;
        eye(c, -36, -22, 26, { look: o.look, closed: blink || o.eyesClosed });
        eye(c, 36, -22, 26, { look: o.look, closed: blink || o.eyesClosed });
        // brows
        line(c, [[-56, -62 - brow * 10], [-18, -58 - brow * 14]], { w: 6 });
        line(c, [[18, -58 - brow * 14], [56, -62 - brow * 10]], { w: 6 });
        // cheeks
        c.globalAlpha = 0.35; c.fillStyle = C.coral;
        c.beginPath(); c.arc(-58, 16, 11, 0, TAU); c.fill(); c.beginPath(); c.arc(58, 16, 11, 0, TAU); c.fill();
        c.globalAlpha = 1;
        mouth(c, 0, 30, 44, o.mouth || 'smile');
      }
      if (o.hat) hat(c, 0, -H / 2 + 4, 0.9, o.hat);
      c.restore();
    });
  }

  function hat(c, x, y, s, color) {
    at(c, x, y, { s }, (cc) => {
      paper(cc, (p) => { p.beginPath(); p.moveTo(-60, 0); p.lineTo(60, 0); p.lineTo(40, -14); p.lineTo(-40, -14); p.closePath(); }, color);
      paper(cc, (p) => { rr(p, -36, -58, 72, 48, 10); }, color);
      cc.fillStyle = 'rgba(255,255,255,0.55)'; cc.fillRect(-36, -26, 72, 9);
    });
  }

  // Robot "小A". origin = ground center. ~ 260 tall at s=1.
  function robot(ctx, x, y, s = 1, o = {}) {
    const t = o.t || 0;
    at(ctx, x, y, { s, rot: o.rot || 0, alpha: o.alpha }, (c) => {
      const bob = o.bob != null ? o.bob : 0;
      // legs
      rect(c, -48, -40, 30, 40, C.tealDark, { r: 8 });
      rect(c, 18, -40, 30, 40, C.tealDark, { r: 8 });
      c.translate(0, -bob);
      // body
      rect(c, -75, -150, 150, 115, C.teal, { r: 26 });
      circle(c, 0, -95, 14, C.mustard, { shadow: false });
      // arms
      const armA = (side, ang) => {
        const sx = side * 72, sy = -125;
        const angle = side > 0 ? Math.PI / 2 - (ang ?? 0.3) : Math.PI / 2 + (ang ?? 0.3);
        const L = 70;
        const ex = sx + Math.cos(angle) * L, ey = sy + Math.sin(angle) * L;
        line(c, [[sx, sy], [ex, ey]], { w: 10, color: C.tealDark });
        circle(c, ex, ey, 14, C.tealDark, { shadow: false, edge: false });
      };
      armA(-1, o.armL); armA(1, o.armR);
      // head
      c.save();
      c.translate(0, -160);
      c.rotate(o.tilt || 0);
      line(c, [[0, -112], [0, -146]], { w: 6 });
      circle(c, 0, -152, 13, o.antenna || C.coral);
      circle(c, 0, -60, 92, C.teal);
      // screen
      paper(c, (p) => rr(p, -66, -102, 132, 86, 30), C.ink, { shadow: false });
      const ex = 26, ey = -60;
      const eyes = o.eyes || 'dot';
      const blink = t && (eyes === 'dot') && t % 3.7 > 3.58;
      c.fillStyle = C.sky; c.strokeStyle = C.sky; c.lineWidth = 7; c.lineCap = 'round';
      if (blink || eyes === 'closed') {
        line(c, [[-ex - 11, ey], [-ex + 11, ey]], { w: 7, color: C.sky });
        line(c, [[ex - 11, ey], [ex + 11, ey]], { w: 7, color: C.sky });
      } else if (eyes === 'star') {
        star(c, -ex, ey, 18, C.mustard, { shadow: false, edge: false, rot: t * 2 });
        star(c, ex, ey, 18, C.mustard, { shadow: false, edge: false, rot: -t * 2 });
      } else if (eyes === 'happy') {
        line(c, [[-ex - 12, ey + 4], [-ex, ey - 8], [-ex + 12, ey + 4]], { w: 7, color: C.sky });
        line(c, [[ex - 12, ey + 4], [ex, ey - 8], [ex + 12, ey + 4]], { w: 7, color: C.sky });
      } else if (eyes === 'q') {
        text(c, '?', 0, ey + 2, { size: 64, color: C.mustard, font: 'sans', weight: 900 });
      } else if (eyes === 'sad') {
        line(c, [[-ex - 12, ey - 6], [-ex + 10, ey + 2]], { w: 7, color: C.sky });
        line(c, [[ex + 12, ey - 6], [ex - 10, ey + 2]], { w: 7, color: C.sky });
      } else {
        const lx = (o.look?.[0] || 0) * 8, ly = (o.look?.[1] || 0) * 6;
        c.beginPath(); c.arc(-ex + lx, ey + ly, 11, 0, TAU); c.fill();
        c.beginPath(); c.arc(ex + lx, ey + ly, 11, 0, TAU); c.fill();
      }
      if (o.mouth !== false) {
        const m = o.mouth || 'smile';
        if (m === 'smile') { c.beginPath(); c.arc(0, -40, 12, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
        else if (m === 'o') { c.beginPath(); c.arc(0, -32, 6, 0, TAU); c.fill(); }
        else if (m === 'flat') line(c, [[-10, -30], [10, -30]], { w: 6, color: C.sky });
      }
      // hats stack
      (o.hats || []).forEach((col, i) => hat(c, (i % 2 ? 6 : -6) * (i > 0 ? 1 : 0), -146 - i * 46, 0.85, col));
      c.restore();
    });
  }

  // simple paper person. origin ground. ~ 200 tall at s=1
  function person(ctx, x, y, s = 1, o = {}) {
    const col = o.color || C.cobalt;
    const walk = o.walk;
    at(ctx, x, y, { s, alpha: o.alpha, sx: o.flip ? -s : s, sy: s }, (c) => {
      const lp = walk != null ? Math.sin(walk * Math.PI) * 14 : 0;
      line(c, [[-16, -60], [-16 + lp, -4]], { w: 9 });
      line(c, [[16, -60], [16 - lp, -4]], { w: 9 });
      paper(c, (p) => { p.beginPath(); p.moveTo(-28, -150); p.lineTo(28, -150); p.lineTo(48, -55); p.lineTo(-48, -55); p.closePath(); }, col);
      const head = (cc) => {
        circle(cc, 0, -192, 42, o.skin || '#F6D2B4');
        // hair
        paper(cc, (p) => { p.beginPath(); p.arc(0, -196, 43, Math.PI * 1.05, Math.PI * 1.95); p.closePath(); }, o.hair || C.ink, { shadow: false });
        const m = o.mood || 'neutral';
        if (m === 'yawn') {
          line(cc, [[-20, -190], [-8, -190]], { w: 5 }); line(cc, [[8, -190], [20, -190]], { w: 5 });
          cc.beginPath(); cc.ellipse(0, -170, 9, 12, 0, 0, TAU); cc.fillStyle = C.ink; cc.fill();
        } else {
          cc.fillStyle = C.ink;
          cc.beginPath(); cc.arc(-15, -190, 5.5, 0, TAU); cc.fill();
          cc.beginPath(); cc.arc(15, -190, 5.5, 0, TAU); cc.fill();
          if (m === 'happy' || m === 'nod') { cc.beginPath(); cc.arc(0, -178, 12, 0.15 * Math.PI, 0.85 * Math.PI); cc.lineWidth = 5; cc.strokeStyle = C.ink; cc.lineCap = 'round'; cc.stroke(); }
          else if (m === 'frown') { cc.beginPath(); cc.arc(0, -160, 12, 1.2 * Math.PI, 1.8 * Math.PI); cc.lineWidth = 5; cc.strokeStyle = C.ink; cc.stroke(); }
          else line(cc, [[-8, -172], [8, -172]], { w: 5 });
        }
      };
      c.save();
      if (o.headRot) { c.translate(0, -150); c.rotate(o.headRot); c.translate(0, 150); }
      head(c);
      c.restore();
      // arms
      const aL = o.armL ?? 0.2, aR = o.armR ?? 0.2;
      const arm = (side, ang) => {
        const sx = side * 30, sy = -140;
        const angle = side > 0 ? Math.PI / 2 - ang : Math.PI / 2 + ang;
        const ex = sx + Math.cos(angle) * 62, ey = sy + Math.sin(angle) * 62;
        line(c, [[sx, sy], [ex, ey]], { w: 9 });
      };
      arm(-1, aL); arm(1, aR);
    });
  }

  function star(ctx, x, y, r, fill, o = {}) {
    paper(ctx, (c) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU - Math.PI / 2 + (o.rot || 0);
        const rr2 = i % 2 ? r * 0.45 : r;
        c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
      }
      c.closePath();
    }, fill, o);
  }

  // speech bubble centered at (x,y) with tail toward (tx,ty)
  function bubble(ctx, x, y, w, h, tx, ty, o = {}) {
    paper(ctx, (c) => {
      rr(c, x - w / 2, y - h / 2, w, h, o.r ?? 28);
      const bx = clamp(tx, x - w / 2 + 40, x + w / 2 - 40);
      const by = ty > y ? y + h / 2 - 2 : y - h / 2 + 2;
      c.moveTo(bx - 22, by); c.lineTo(tx, ty); c.lineTo(bx + 22, by); c.closePath();
    }, o.fill || C.card, o);
    if (o.text) text(ctx, o.text, x, y + (o.dy || 0), { size: o.size || 44, font: o.font || 'sans', color: o.color || C.ink, weight: o.weight });
  }

  // paper strip with a word on it (slips of paper the robot prints)
  function strip(ctx, x, y, s, o = {}) {
    const size = o.size || 44;
    const w = (o.w || measure(ctx, s, { size, font: o.font || 'sans' }) + size * 1.2);
    const h = size * 1.7;
    at(ctx, x, y, { rot: o.rot || 0, s: o.scale ?? 1, alpha: o.alpha }, (c) => {
      paper(c, (p) => {
        p.beginPath();
        p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2);
        // torn right edge
        for (let i = 0; i <= 6; i++) p.lineTo(w / 2 + (i % 2 ? -6 : 3), -h / 2 + (h * i) / 6);
        p.lineTo(-w / 2, h / 2);
        for (let i = 6; i >= 0; i--) p.lineTo(-w / 2 + (i % 2 ? 6 : -3), -h / 2 + (h * i) / 6);
        p.closePath();
      }, o.fill || C.card);
      text(c, s, 0, 2, { size, font: o.font || 'sans', color: o.color || C.ink, weight: o.weight });
      if (o.strike) line(c, [[-w / 2 + 10, 0], [-w / 2 + 10 + (w - 20) * o.strike, 0]], { w: 7, color: C.coral });
    });
  }

  // paper-cut hand pointing down with index finger, fingertip at (x,y)
  function hand(ctx, x, y, s = 1, o = {}) {
    at(ctx, x, y, { s, rot: o.rot || 0 }, (c) => {
      paper(c, (p) => { rr(p, -22, -120, 44, 112, 22); }, o.skin || '#F6D2B4');
      paper(c, (p) => { rr(p, -60, -230, 120, 130, 40); }, o.skin || '#F6D2B4');
      paper(c, (p) => { rr(p, -70, -330, 140, 110, 12); }, o.sleeve || C.cobalt);
    });
  }

  // gear centered at (x,y)
  function gear(ctx, x, y, r, rot, fill, o = {}) {
    const teeth = o.teeth || 10;
    paper(ctx, (c) => {
      c.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a0 = rot + (i / (teeth * 2)) * TAU, a1 = rot + ((i + 1) / (teeth * 2)) * TAU;
        const rad = i % 2 ? r : r * 1.18;
        c.lineTo(x + Math.cos(a0) * rad, y + Math.sin(a0) * rad);
        c.lineTo(x + Math.cos(a1) * rad, y + Math.sin(a1) * rad);
      }
      c.closePath();
      c.moveTo(x + r * 0.35, y);
      c.arc(x, y, r * 0.35, 0, TAU, true);
    }, fill, o);
  }

  // confetti burst of paper bits around (x,y), p = 0..1 progress
  function burst(ctx, x, y, p, o = {}) {
    if (p <= 0 || p >= 1) return;
    const n = o.n || 14;
    const cols = o.colors || [C.mustard, C.coral, C.leaf, C.cobalt, C.plum];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i + (o.seed || 0)) * 0.5;
      const d = easeOut(p) * (o.r || 160) * (0.6 + hash(i * 3.3) * 0.6);
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + p * p * 60;
      ctx.save(); ctx.globalAlpha = 1 - p; ctx.translate(px, py); ctx.rotate(a + p * 6);
      ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
  }

  // ---------- background paper texture (generated once) ----------
  let bgTex = null;
  function background(ctx, o = {}) {
    if (!bgTex) {
      bgTex = document.createElement('canvas');
      bgTex.width = 960; bgTex.height = 540;
      const b = bgTex.getContext('2d');
      b.fillStyle = C.paper; b.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 9000; i++) {
        const x = hash(i * 1.7) * 960, y = hash(i * 9.1 + 3) * 540;
        b.fillStyle = hash(i * 4.3) > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(30,42,68,0.05)';
        b.fillRect(x, y, 1 + hash(i) * 1.5, 1 + hash(i * 2) * 1.5);
      }
      for (let i = 0; i < 40; i++) { // fibers
        b.strokeStyle = 'rgba(30,42,68,0.05)'; b.lineWidth = 0.8;
        const x = hash(i * 5.5) * 960, y = hash(i * 7.7) * 540, a = hash(i * 2.2) * TAU;
        b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); b.stroke();
      }
    }
    ctx.drawImage(bgTex, 0, 0, W, H);
    if (o.tint) { ctx.save(); ctx.globalAlpha = o.tintAlpha ?? 0.25; ctx.fillStyle = o.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }

  // ground: a long paper strip the characters stand on
  function ground(ctx, y = 820, color = C.paperDark) {
    paper(ctx, (c) => { c.beginPath(); c.moveTo(-20, y); for (let x = 0; x <= W + 40; x += 120) c.lineTo(x, y + (hash(x) - 0.5) * 6); c.lineTo(W + 40, H + 20); c.lineTo(-20, H + 20); c.closePath(); }, color, { sy: -4, sx: 0 });
  }

  MS.k = {
    C, FIELDS, FONTS, TAU, BEAT, W, H,
    clamp, lerp, seg, easeInOut, easeOut, easeIn, easeOutBack, pop, hash, boil, step, wave,
    font, text, measure, rr, paper, rect, circle, line, at, card, eye, mouth,
    kaka, robot, person, hat, star, bubble, strip, hand, gear, burst, background, ground,
  };

  // Chapter registration. def = {id, title, dur, captions:[[t0,t1,text]], cues:[[t,sfx,vol?,pitch?]], draw(ctx,t,k)}
  MS.chapter = (def) => { MS.chapters[def.id - 1] = def; };
})();
