// Timeline, captions, transitions, controls, dev/contact-sheet/render modes.
(function () {
  const MS = window.MS;
  const k = MS.k, C = k.C;
  const W = k.W, H = k.H, WIPE = 0.18;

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

  // Bilingual captions: MS.captionsEn = {"1": [["中文","English"], ...]} (captions.en.json). No entry → Chinese only.
  function captionEn(ci, idx, zh) {
    const e = MS.captionsEn && MS.captionsEn[ci + 1];
    if (!e) return '';
    if (!e[idx] || e[idx][0] !== zh) { console.error(`captions.en.json 第 ${ci + 1} 章第 ${idx + 1} 条和中文字幕对不上：${zh}`); return ''; }
    return e[idx][1];
  }
  // Frozen captions: fixed-size text, word wrapping, no animation or squeezing.
  function captionLayout(ctx, zh, en) {
    const width = (str, size, weight) => k.measure(ctx, str, { size, weight });
    const wrap = (str, size, weight, words) => {
      const parts = words ? str.split(' ') : Array.from(str);
      const join = words ? ' ' : '';
      return parts.reduce((lines, part) => {
        const last = lines[lines.length - 1];
        if (last && width(last + join + part, size, weight) > 1696) return [...lines, part];
        return [...lines.slice(0, -1), last ? last + join + part : part];
      }, ['']);
    };
    // Measure ink bounds, not font em boxes: Noto's ascent differs by glyph.
    const ink = (str, size, weight) => {
      ctx.save(); ctx.font = k.font(size, 'sans', weight); ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText(str); ctx.restore();
      return { ascent: m.actualBoundingBoxAscent ?? size * .9,
        descent: m.actualBoundingBoxDescent ?? size * .15 };
    };
    let z = [zh], e = en ? [en] : [], zs = 60, es = 44;
    if (width(zh, zs, 700) > 1696 || (en && width(en, es, 500) > 1696)) {
      zs = 52; es = 40;
      z = wrap(zh, zs, 700, false); e = en ? wrap(en, es, 500, true) : [];
    }
    const rows = [...z.map(v => ink(v, zs, 700)), ...e.map(v => ink(v, es, 500))];
    const top = 882, height = 172;
    const used = rows.reduce((sum, r) => sum + r.ascent + r.descent, 0);
    const gap = (height - used) / (rows.length + 1);
    let y = top + gap;
    const baselines = rows.map(r => { const baseline = y + r.ascent; y += r.ascent + r.descent + gap; return baseline; });
    const zy = baselines.slice(0, z.length), ey = baselines.slice(z.length);
    const valid = gap >= 16 && z.length <= 2 && e.length <= 2 &&
      z.every(v => width(v, zs, 700) <= 1696) && e.every(v => width(v, es, 500) <= 1696);
    const w = k.clamp(Math.max(...z.map(v => width(v, zs, 700)), ...e.map(v => width(v, es, 500))) + 96, 760, 1792);
    return { z, e, zs, es, zy, ey, top, height, w, valid };
  }
  MS.captionLayout = captionLayout;
  function drawCaption(ctx, ci, c, t) {
    const idx = (c.captions || []).findIndex(x => t >= x[0] && t < x[1]);
    if (idx < 0) return;
    const zh = c.captions[idx][2], en = captionEn(ci, idx, zh);
    const l = captionLayout(ctx, zh, en);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 880, W, H - 880); ctx.clip();
    ctx.shadowColor = 'rgba(73,54,47,.08)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    k.rr(ctx, (W-l.w)/2, l.top, l.w, l.height, 28);
    ctx.fillStyle = C.card; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(73,54,47,.12)'; ctx.lineWidth = 2; ctx.stroke();
    l.z.forEach((v,i) => k.text(ctx,v,W/2,l.zy[i],{size:l.zs,weight:700,baseline:'alphabetic'}));
    l.e.forEach((v,i) => k.text(ctx,v,W/2,l.ey[i],{size:l.es,weight:500,baseline:'alphabetic',color:C.muted}));
    ctx.restore();
  }

  function drawChip(ctx, i, c, t) {
    const p = k.seg(t, 0, 0.18) * (1-k.seg(t, 2.75, 3));
    if (p <= 0) return;
    const s = `${String(i+1).padStart(2,'0')}  ${c.title}`;
    const w = k.measure(ctx,s,{size:34,weight:700})+48;
    k.at(ctx,64,48,{alpha:p},g => {
      k.rect(g,0,0,w,60,C.mustard,{r:22,shadow:false,edge:false});
      g.save(); g.font=k.font(34,'sans',700); g.textBaseline='alphabetic';
      const m=g.measureText(s); g.restore();
      const baseline=30+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
      k.text(g,s,24,baseline,{size:34,weight:700,align:'left',baseline:'alphabetic'});
    });
  }

  function drawWipe(ctx, T, loc) {
    const {i,c,t} = loc;
    const alpha = t < WIPE && i > 0 ? 1-t/WIPE :
      (t > c.dur-WIPE && i < MS.chapters.length-1 ? (t-c.dur+WIPE)/WIPE : 0);
    if (alpha <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,880); ctx.clip();
    ctx.globalAlpha *= alpha; ctx.fillStyle=C.paper; ctx.fillRect(0,0,W,880); ctx.restore();
  }

  // Final frame fade (paper folds up) handled by chapter 9 itself.
  function renderAt(ctx, T, o = {}) {
    T = k.clamp(T, 0, total() - 1e-4);
    const loc = locate(T);
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    k.background(ctx);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, 880); ctx.clip();
    try { loc.c.draw(ctx, loc.t, k); } catch (e) { console.error('chapter', loc.i + 1, e); k.text(ctx, 'ERR ch' + (loc.i + 1) + ': ' + e.message, 960, 540, { size: 30, color: C.coral }); }
    ctx.restore();
    if (o.chrome !== false) {
      drawChip(ctx, loc.i, loc.c, loc.t);
      drawCaption(ctx, loc.i, loc.c, loc.t);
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
    const fams = { hand: ['700 40px "Noto Sans SC"'], sans: ['700 40px "Noto Sans SC"', '500 40px "Noto Sans SC"'], mono: ['500 40px "JetBrains Mono"'] };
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
  async function preloadImages() {
    const entries=await Promise.all(Object.entries(MS.imgSrc||{}).map(async ([id,src])=>{
      const img=new Image(); img.src=src;
      try { await img.decode(); } catch(error) { throw new Error('截图解码失败 '+id+': '+error.message); }
      return [id,img];
    }));
    MS.img=Object.fromEntries(entries);
  }
  MS.ready = (async () => { await preloadImages(); await (document.fonts ? document.fonts.ready : 0); await preloadFonts(); await MS.audio.loadVoice(); })();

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
      if (root.classList.contains('loading')) return;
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
      MS.capScaleEn = k.clamp((W * 0.365) / Math.max(1, stage.clientWidth), 1, 1.5);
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
    btn.disabled=true; scrub.disabled=true;
    MS.ready.then(() => {
      root.classList.remove('loading'); T=0; btn.disabled=false; scrub.disabled=false;
      requestAnimationFrame(loop);
    }).catch(error=>{ clock.textContent=error.message; console.error(error); });
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (qs.has('sheet')) return sheet(qs.get('sheet'));
    if (qs.has('ch') || qs.has('T')) return still();
    if (qs.has('render')) return renderMode();
    const root = document.querySelector('#player');
    if (root) player(root);
  });
})();
