// Timeline, captions, transitions, controls, dev/contact-sheet/render modes.
(function () {
  const MS = window.MS;
  const k = MS.k, C = k.C;
  const W = k.W, H = k.H, WIPE = 0.25;
  const WIPE_COLORS = [C.mustard, C.coral, C.leaf, C.cobalt, C.teal, C.plum, C.sand, C.sky];

  const total = () => MS.chapters.reduce((a, c) => a + (c ? c.dur : 0), 0);
  function locate(T) {
    let acc = 0;
    for (let i = 0; i < MS.chapters.length; i++) {
      const c = MS.chapters[i]; if (!c) continue;
      if (T < acc + c.dur || i === MS.chapters.length - 1) return { i, c, t: Math.min(T - acc, c.dur - 1e-4), start: acc };
      acc += c.dur;
    }
  }
  MS.starts = () => { const s = []; let a = 0; MS.chapters.forEach((c) => { s.push(a); a += c ? c.dur : 0; }); return s; };

  function drawCaption(ctx, c, t) {
    const caps = c.captions || [];
    const cap = caps.find((x) => t >= x[0] && t < x[1]);
    if (!cap) return;
    const [t0, t1, s] = cap;
    const pin = k.easeOutBack(k.seg(t, t0, t0 + 0.3));
    const pout = 1 - k.seg(t, t1 - 0.18, t1);
    const size = Math.round(56 * (MS.capScale || 1));
    const h = Math.round(104 * (MS.capScale || 1));
    const tw = k.measure(ctx, s, { size, font: 'sans', weight: 900 });
    const w = tw + 110, y = H - h / 2 - 38;
    k.at(ctx, W / 2, y + (1 - pin) * 40, { alpha: Math.min(pin * 1.4, pout), rot: k.boil(t0, 9) * 0.006 }, (g) => {
      k.paper(g, (p) => {
        p.beginPath();
        const n = Math.ceil(w / 40);
        p.moveTo(-w / 2, -h / 2);
        for (let i = 1; i <= n; i++) p.lineTo(-w / 2 + (w * i) / n, -h / 2 + (k.hash(i + t0) - 0.5) * 7);
        for (let i = n; i >= 0; i--) p.lineTo(-w / 2 + (w * i) / n, h / 2 + (k.hash(i * 3 + t0) - 0.5) * 7);
        p.closePath();
      }, C.card);
      k.text(g, s, 0, 3, { size, font: 'sans', weight: 900 });
    });
  }

  function drawChip(ctx, i, c, t) {
    const p = k.seg(t, 0.15, 0.55) * (1 - k.seg(t, 2.6, 3.0));
    if (p <= 0) return;
    const s = `${String(i + 1).padStart(2, '0')}  ${c.title}`;
    const w = k.measure(ctx, s, { size: 34, font: 'hand' }) + 60;
    k.at(ctx, 60 + (k.easeOut(p) - 1) * 300 + w / 2, 70, { rot: -0.02, alpha: p }, (g) => {
      k.rect(g, -w / 2, -32, w, 64, C.ink, { r: 6 });
      k.text(g, s, 0, 2, { size: 34, font: 'hand', color: C.card });
    });
  }

  function drawWipe(ctx, T, loc) {
    const { i, c, t } = loc;
    let x = null, col;
    if (t < WIPE && i > 0) { x = -k.easeIn(t / WIPE) * (W + 200); col = WIPE_COLORS[(i - 1) % WIPE_COLORS.length]; }
    else if (t > c.dur - WIPE && i < MS.chapters.length - 1) { x = (1 - k.easeOut((t - (c.dur - WIPE)) / WIPE)) * (W + 200); col = WIPE_COLORS[i % WIPE_COLORS.length]; }
    if (x == null) return;
    k.paper(ctx, (p) => {
      p.beginPath(); p.moveTo(x - 60, -20);
      for (let yy = 0; yy <= H + 20; yy += 60) p.lineTo(x + (k.hash(yy + i) - 0.5) * 40, yy);
      p.lineTo(x + W + 400, H + 20); p.lineTo(x + W + 400, -20); p.closePath();
    }, col, { sx: -10, sy: 0 });
  }

  // Final frame fade (paper folds up) handled by chapter 9 itself.
  function renderAt(ctx, T, o = {}) {
    T = k.clamp(T, 0, total() - 1e-4);
    const loc = locate(T);
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    k.background(ctx);
    ctx.save();
    try { loc.c.draw(ctx, loc.t, k); } catch (e) { console.error('chapter', loc.i + 1, e); k.text(ctx, 'ERR ch' + (loc.i + 1) + ': ' + e.message, 960, 540, { size: 30, color: C.coral }); }
    ctx.restore();
    if (o.chrome !== false) {
      drawChip(ctx, loc.i, loc.c, loc.t);
      drawCaption(ctx, loc.c, loc.t);
    }
    if (o.wipe !== false) drawWipe(ctx, T, loc);
    ctx.restore();
    return loc;
  }
  MS.renderAt = renderAt;
  MS.total = total;

  // ---------- font preloading: dry-run every chapter to collect glyphs ----------
  async function preloadFonts() {
    if (!document.fonts) return;
    const cv = document.createElement('canvas'); cv.width = Math.round(W / 4); cv.height = Math.round(H / 4);
    const cx = cv.getContext('2d'); cx.scale(0.25, 0.25);
    const T = total();
    for (let x = 0; x < T; x += 0.25) { try { renderAt(cx, x); } catch (e) {} }
    const fams = { hand: ['400 40px "ZCOOL KuaiLe"'], sans: ['700 40px "Noto Sans SC"', '900 40px "Noto Sans SC"', '500 40px "Noto Sans SC"'], mono: ['700 40px "JetBrains Mono"', '500 40px "JetBrains Mono"'] };
    const jobs = [];
    for (const f in fams) {
      const set = MS.usedChars[f]; if (!set) continue;
      const str = [...set].join('');
      // sans also used for chips/captions in hand? load both broadly
      for (const spec of fams[f]) jobs.push(document.fonts.load(spec, str).catch(() => {}));
    }
    await Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 8000))]);
    await document.fonts.ready;
  }
  MS.ready = (async () => { await (document.fonts ? document.fonts.ready : 0); await preloadFonts(); await MS.audio.loadVoice(); })();

  // ---------- modes ----------
  const qs = new URLSearchParams(location.search);

  function mountCanvas(el) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    el.appendChild(cv);
    return cv;
  }

  // contact sheet: ?sheet=N (one chapter, 12 frames) or ?sheet=all (whole film, 4 per chapter)
  async function sheet(which) {
    await MS.ready;
    const frames = [];
    const starts = MS.starts();
    if (which === 'all') {
      MS.chapters.forEach((c, i) => c && [0.2, 0.42, 0.64, 0.86].forEach((f) => frames.push({ T: starts[i] + c.dur * f, label: `${i + 1} · ${(c.dur * f).toFixed(1)}s` })));
    } else {
      const i = +which - 1, c = MS.chapters[i];
      const n = +(qs.get('n') || 12);
      for (let j = 0; j < n; j++) { const t = (c.dur * (j + 0.5)) / n; frames.push({ T: starts[i] + t, label: `${i + 1} · ${t.toFixed(2)}s` }); }
    }
    const portrait = H > W;
    const cols = which === 'all' ? (portrait ? 9 : 6) : (portrait ? 6 : 4), tw = portrait ? 270 : 480, th = portrait ? 480 : 270, pad = 8, lh = 30;
    const rows = Math.ceil(frames.length / cols);
    const out = document.createElement('canvas');
    out.width = cols * (tw + pad) + pad; out.height = rows * (th + lh + pad) + pad;
    out.id = 'sheet';
    const o = out.getContext('2d'); o.fillStyle = '#222'; o.fillRect(0, 0, out.width, out.height);
    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const fc = full.getContext('2d');
    frames.forEach((f, j) => {
      renderAt(fc, f.T);
      const x = pad + (j % cols) * (tw + pad), y = pad + Math.floor(j / cols) * (th + lh + pad);
      o.drawImage(full, x, y, tw, th);
      o.fillStyle = '#eee'; o.font = '600 20px Menlo, monospace'; o.textBaseline = 'top'; o.fillText(f.label, x + 4, y + th + 5);
    });
    document.body.innerHTML = ''; document.body.appendChild(out);
    document.body.style.background = '#222';
    window.__done = true;
  }

  // still frame: ?ch=N&t=x  (or ?T=x global)
  async function still() {
    await MS.ready;
    const cv = mountCanvas(document.body);
    cv.id = 'still';
    const starts = MS.starts();
    const T = qs.has('T') ? +qs.get('T') : starts[+qs.get('ch') - 1] + +(qs.get('t') || 0);
    renderAt(cv.getContext('2d'), T);
    document.body.style.margin = 0;
    window.__done = true;
  }

  // render mode for video export: page exposes MS.frame(T) -> draws into #render canvas
  async function renderMode() {
    await MS.ready;
    const cv = mountCanvas(document.body); cv.id = 'render';
    const ctx = cv.getContext('2d');
    MS.frame = (T) => { renderAt(ctx, T); };
    window.__done = true;
  }

  // ---------- interactive player ----------
  function player(root) {
    const stage = root.querySelector('.stage');
    stage.style.setProperty('--ar', `${W} / ${H}`);
    if (H > W) stage.style.maxWidth = '420px';
    const cv = mountCanvas(stage);
    const ctx = cv.getContext('2d');
    const btn = root.querySelector('#play');
    const scrub = root.querySelector('#scrub');
    const clock = root.querySelector('#clock');
    const chipsEl = root.querySelector('#chapters');
    const muteBtn = root.querySelector('#mute');
    const TT = total();
    scrub.max = TT; scrub.step = 0.01;
    let T = 0, playing = false, ac = null, master = null, nodes = [], t0Perf = 0, offset = 0, muted = false;
    const starts = MS.starts();

    MS.chapters.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.id = 'chap-' + (i + 1);
      b.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span>${c.title}</span>`;
      b.addEventListener('click', () => { seek(starts[i] + 0.01); if (!playing) play(); });
      chipsEl.appendChild(b);
    });
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    function stopAudio() { nodes.forEach((n) => { try { if (n.stop) n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} }); nodes = []; }
    function startAudio() {
      if (muted) return;
      try {
        if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = MS.audio.makeMaster(ac); }
        if (ac.state === 'suspended') ac.resume();
        offset = ac.currentTime + 0.08 - T;
        nodes = MS.audio.schedule(ac, master.input, T, offset);
      } catch (e) { console.warn(e); }
    }
    function now() {
      if (!playing) return T;
      if (ac && !muted && nodes.length) return ac.currentTime - offset;
      return (performance.now() - t0Perf) / 1000;
    }
    function play() {
      if (T >= TT - 0.05) T = 0;
      playing = true; btn.setAttribute('aria-label', '暂停'); btn.dataset.state = 'playing';
      t0Perf = performance.now() - T * 1000;
      startAudio();
    }
    function pause() { T = now(); playing = false; stopAudio(); btn.setAttribute('aria-label', '播放'); btn.dataset.state = 'paused'; }
    function seek(x) {
      const was = playing; if (was) { playing = false; stopAudio(); }
      T = k.clamp(x, 0, TT - 0.01);
      if (was) play();
    }
    btn.addEventListener('click', () => (playing ? pause() : play()));
    cv.addEventListener('click', () => (playing ? pause() : play()));
    scrub.addEventListener('input', () => seek(+scrub.value));
    muteBtn.addEventListener('click', () => {
      muted = !muted; muteBtn.dataset.muted = muted; muteBtn.setAttribute('aria-label', muted ? '打开声音' : '静音');
      if (playing) { T = now(); stopAudio(); t0Perf = performance.now() - T * 1000; if (!muted) startAudio(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' && e.code !== 'Space') return;
      if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
      if (e.code === 'ArrowRight') seek(now() + 5);
      if (e.code === 'ArrowLeft') seek(now() - 5);
    });

    let lastChap = -1;
    let started = false;
    const POSTER = (MS.project && MS.project.posterT) || Math.min(TT * 0.3, 35);
    function loop() {
      MS.capScale = k.clamp((W * 0.365) / Math.max(1, stage.clientWidth), 1, 1.45);
      let t = now();
      if (playing) started = true;
      if (!started && t === 0) {
        renderAt(ctx, POSTER, { chrome: false });
        requestAnimationFrame(loop);
        return;
      }
      if (playing && t >= TT) { T = TT - 0.01; pause(); t = T; }
      const loc = renderAt(ctx, t);
      scrub.value = t;
      scrub.style.setProperty('--p', (t / TT) * 100 + '%');
      clock.textContent = `${fmt(t)} / ${fmt(TT)}`;
      if (loc.i !== lastChap) {
        chipsEl.querySelectorAll('.chip').forEach((b, j) => b.classList.toggle('on', j === loc.i));
        lastChap = loc.i;
      }
      requestAnimationFrame(loop);
    }
    root.classList.add('loading');
    renderAt(ctx, 0);
    MS.ready.then(() => { root.classList.remove('loading'); T = 0; });
    requestAnimationFrame(loop);
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (qs.has('sheet')) return sheet(qs.get('sheet'));
    if (qs.has('ch') || qs.has('T')) return still();
    if (qs.has('render')) return renderMode();
    const root = document.querySelector('#player');
    if (root) player(root);
  });
})();
