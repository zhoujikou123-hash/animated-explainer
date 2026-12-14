// Synthesized score + SFX. Works on AudioContext and OfflineAudioContext.
// schedule(ac, dest, fromT, offset): plays everything with global time >= fromT,
// global time T maps to ac time (offset + T).
(function () {
  const MS = (window.MS = window.MS || { chapters: [] });
  const BPM = 120, BEAT = 60 / BPM;
  const totalDur = () => MS.chapters.reduce((a, c) => a + (c ? c.dur : 0), 0) || 120;
  const musicOn = () => !(MS.project && MS.project.music === false);

  let noiseBuf = null;
  function noise(ac) {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const len = ac.sampleRate * 1;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    return noiseBuf;
  }
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---- primitive voices ----
  function tone(ac, out, t, { f = 440, f2, type = 'sine', a = 0.005, d = 0.3, v = 0.3, glide = 0, filter, q = 1 }) {
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + (glide || d));
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    let node = o;
    if (filter) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filter; fl.Q.value = q; o.connect(fl); node = fl; }
    node.connect(g); g.connect(out);
    o.start(t); o.stop(t + a + d + 0.05);
  }
  function nz(ac, out, t, { d = 0.2, v = 0.3, type = 'bandpass', f = 2000, f2, q = 1, a = 0.003 }) {
    const s = ac.createBufferSource(); s.buffer = noise(ac);
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    s.connect(fl); fl.connect(g); g.connect(out);
    s.start(t, 0); // Fixed noise phase: identical live, seek and offline scheduling.
    s.stop(t + a + d + 0.05);
  }

  // ---- SFX library: (ac, out, t, vol, pitch) ----
  const SFX = {
    pop: (ac, o, t, v, p) => tone(ac, o, t, { f: 300 * p, f2: 900 * p, glide: 0.08, d: 0.12, v: 0.5 * v, type: 'sine' }),
    plop: (ac, o, t, v, p) => tone(ac, o, t, { f: 700 * p, f2: 200 * p, glide: 0.1, d: 0.14, v: 0.45 * v }),
    type: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.03, v: 0.35 * v, f: 3500 * p, q: 3 }); tone(ac, o, t, { f: 180, d: 0.03, v: 0.15 * v, type: 'square', filter: 900 }); },
    keys: (ac, o, t, v, p) => { for (let i = 0; i < 6; i++) SFX.type(ac, o, t + i * 0.125, v * 0.8, p * (1 + (i % 3) * 0.08)); },
    swish: (ac, o, t, v, p) => nz(ac, o, t, { d: 0.28, v: 0.25 * v, f: 800 * p, f2: 4000 * p, q: 0.8, a: 0.08 }),
    whoosh: (ac, o, t, v, p) => nz(ac, o, t, { d: 0.45, v: 0.3 * v, f: 3000 * p, f2: 400 * p, q: 0.7, a: 0.12 }),
    flip: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.06, v: 0.3 * v, f: 2500 * p, q: 1 }); nz(ac, o, t + 0.07, { d: 0.08, v: 0.25 * v, f: 1800 * p, q: 1 }); },
    shuffle: (ac, o, t, v, p) => { for (let i = 0; i < 10; i++) nz(ac, o, t + i * 0.045, { d: 0.04, v: 0.22 * v, f: (1800 + (i % 4) * 400) * p, q: 2 }); },
    ding: (ac, o, t, v, p) => { tone(ac, o, t, { f: 1318 * p, d: 0.9, v: 0.28 * v, type: 'sine' }); tone(ac, o, t, { f: 2637 * p, d: 0.5, v: 0.08 * v }); },
    chime: (ac, o, t, v, p) => [0, 4, 7, 12].forEach((s, i) => tone(ac, o, t + i * 0.06, { f: mtof(84 + s) * p, d: 0.7, v: 0.16 * v })),
    sparkle: (ac, o, t, v, p) => [0, 7, 12, 16, 19, 24].forEach((s, i) => tone(ac, o, t + i * 0.05, { f: mtof(79 + s) * p, d: 0.35, v: 0.13 * v, type: 'triangle' })),
    arp: (ac, o, t, v, p) => [0, 4, 7].forEach((s, i) => tone(ac, o, t + i * 0.12, { f: mtof(76 + s) * p, d: 0.4, v: 0.2 * v, type: 'triangle' })),
    thud: (ac, o, t, v, p) => { tone(ac, o, t, { f: 140 * p, f2: 45, glide: 0.25, d: 0.35, v: 0.7 * v }); nz(ac, o, t, { d: 0.08, v: 0.15 * v, type: 'lowpass', f: 600 }); },
    scribble: (ac, o, t, v, p) => { for (let i = 0; i < 8; i++) nz(ac, o, t + i * 0.07, { d: 0.06, v: 0.12 * v, f: (5000 + (i % 3) * 900) * p, q: 4, a: 0.02 }); },
    beep: (ac, o, t, v, p) => tone(ac, o, t, { f: 1046 * p, d: 0.08, v: 0.13 * v, type: 'square', filter: 3000 }),
    strike: (ac, o, t, v, p) => nz(ac, o, t, { d: 0.18, v: 0.3 * v, f: 1200 * p, f2: 5000 * p, q: 2, a: 0.01 }),
    catch: (ac, o, t, v, p) => { tone(ac, o, t, { f: inKey(48, p), d: 0.25, v: 0.35 * v, type: 'triangle', filter: 1500 }); nz(ac, o, t, { d: 0.04, v: 0.3 * v, f: 1500 }); },
    boing: (ac, o, t, v, p) => tone(ac, o, t, { f: 200 * p, f2: 600 * p, glide: 0.35, d: 0.45, v: 0.3 * v, type: 'triangle' }),
    question: (ac, o, t, v, p) => { tone(ac, o, t, { f: 392 * p, d: 0.12, v: 0.25 * v, type: 'triangle' }); tone(ac, o, t + 0.13, { f: 392 * p, f2: 660 * p, glide: 0.2, d: 0.25, v: 0.25 * v, type: 'triangle' }); },
    snip: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.03, v: 0.5 * v, f: 6000 * p, q: 5 }); nz(ac, o, t + 0.09, { d: 0.04, v: 0.5 * v, f: 7000 * p, q: 5 }); },
    success: (ac, o, t, v, p) => [60, 64, 67, 72].forEach((m) => tone(ac, o, t, { f: mtof(m + 12) * p, d: 0.9, v: 0.1 * v, type: 'triangle' })),
    clap: (ac, o, t, v, p) => { for (let i = 0; i < 3; i++) nz(ac, o, t + i * 0.125, { d: 0.09, v: 0.35 * v, f: 1300 * p, q: 1.2 }); },
    chair: (ac, o, t, v, p) => tone(ac, o, t, { f: 110 * p, f2: 70, d: 0.12, v: 0.4 * v, type: 'triangle' }),
    chatter: (ac, o, t, v, p) => { for (let i = 0; i < 7; i++) tone(ac, o, t + i * 0.08, { f: (500 + ((i * 137) % 400)) * p, d: 0.06, v: 0.12 * v, type: 'square', filter: 1800 }); },
    tick: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.02, v: 0.3 * v, f: 4500 * p, q: 6 }); tone(ac, o, t, { f: 1800 * p, d: 0.02, v: 0.06 * v }); },
    stamp: (ac, o, t, v, p) => { tone(ac, o, t, { f: 110 * p, f2: 60, d: 0.15, v: 0.6 * v }); nz(ac, o, t, { d: 0.06, v: 0.3 * v, type: 'lowpass', f: 1200 }); },
    doorbell: (ac, o, t, v, p) => { tone(ac, o, t, { f: 659 * p, d: 0.6, v: 0.25 * v }); tone(ac, o, t + 0.4, { f: 523 * p, d: 0.9, v: 0.25 * v }); },
    click: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.015, v: 0.32 * v, f: 2600 * p, q: 3 }); tone(ac, o, t, { f: 600 * p, d: 0.03, v: 0.1 * v, type: 'square', filter: 2000 }); },
    whoop: (ac, o, t, v, p) => tone(ac, o, t, { f: 300 * p, f2: 1200 * p, glide: 0.25, d: 0.3, v: 0.22 * v, type: 'triangle' }),
    zip: (ac, o, t, v, p) => tone(ac, o, t, { f: 600 * p, f2: 1800 * p, glide: 0.12, d: 0.14, v: 0.16 * v, type: 'sawtooth', filter: 2500 }),
    blip: (ac, o, t, v, p) => tone(ac, o, t, { f: inKey(72, p), d: 0.12, v: 0.18 * v, type: 'triangle' }),
  };

  // ---- score: one global 120 BPM grid, chapter-dependent orchestration ----
  const GRID = BEAT / 4, BAR = BEAT * 4;
  const snap = t => Math.round(t / GRID) * GRID;
  const DUCK = Math.pow(10, -8 / 20), RAMP = 0.1, GAP = 0.32;
  function inKey(midi, pitch = 1) {
    const target = midi + 12 * Math.log2(Math.max(0.01, pitch));
    const notes = Array.from({ length: 25 }, (_, i) => Math.floor(target) - 12 + i)
      .filter(n => [0, 2, 4, 5, 7, 9, 11].includes(((n % 12) + 12) % 12));
    return mtof(notes.reduce((a, b) => Math.abs(a - target) <= Math.abs(b - target) ? a : b));
  }
  const CHORDS = [
    { root: 36, notes: [60, 64, 67, 71] }, // Cmaj7
    { root: 33, notes: [57, 60, 64, 67] }, // Am7
    { root: 41, notes: [57, 60, 64, 65] }, // Fmaj7
    { root: 43, notes: [55, 59, 62, 67] }, // G
    { root: 40, notes: [55, 59, 62, 64] }, // Em7: darker, still C major
  ];
  const PROGRESSIONS = [[0, 1, 2, 3], [2, 0, 3, 1], [1, 2, 0, 3], [1, 4, 1, 4]];
  function chapterStarts() {
    return MS.chapters.reduce((s, c, i) => [...s, i ? s[i - 1] + (MS.chapters[i - 1]?.dur || 0) : 0], []);
  }
  function captionSegments() {
    const starts = chapterStarts();
    return MS.chapters.flatMap((c, i) => (c?.captions || []).map(([a, b]) => [starts[i] + a, starts[i] + b]));
  }
  function speechIntervals() {
    const source = Array.isArray(MS.voiceSegs) ? MS.voiceSegs : captionSegments();
    const valid = source.filter(s => Array.isArray(s) && Number.isFinite(s[0]) && Number.isFinite(s[1]))
      .map(([a, b]) => [Math.max(0, a), Math.min(totalDur(), b)])
      .filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
    // Bridge breathing gaps; never release and attack on every caption boundary.
    return valid.reduce((out, [a, b]) => {
      const last = out[out.length - 1];
      return last && a - last[1] <= GAP
        ? [...out.slice(0, -1), [last[0], Math.max(last[1], b)]] : [...out, [a, b]];
    }, []);
  }
  function duckPoints(speech) {
    const first = speech[0];
    const initial = first && first[0] < RAMP ? 1 + (DUCK - 1) * (1 - first[0] / RAMP) : 1;
    return [[0, initial], ...speech.flatMap(([a, b]) => [
      ...(a > RAMP ? [[a - RAMP, 1]] : []),
      ...(a > 0 ? [[a, DUCK]] : []), [b, DUCK], [b + RAMP, 1],
    ])];
  }
  function valueAt(points, t) {
    for (let i = 1; i < points.length; i++) {
      const [a, v] = points[i - 1], [b, w] = points[i];
      if (t <= b) return v + (w - v) * Math.max(0, (t - a) / (b - a));
    }
    return points[points.length - 1][1];
  }
  function automate(param, points, fromT, offset) {
    param.setValueAtTime(valueAt(points, fromT), offset + fromT);
    for (const [T, v] of points) if (T > fromT) param.linearRampToValueAtTime(v, offset + T);
  }
  const DRUMS = {
    kick: (ac, o, t, v = 1) => tone(ac, o, t, { f: 130, f2: 48, glide: 0.055, d: 0.19, v: 0.19 * v }),
    snare: (ac, o, t, v = 1) => {
      nz(ac, o, t, { f: 1600, q: 0.7, d: 0.095, v: 0.1 * v });
      tone(ac, o, t, { f: 185, d: 0.065, v: 0.045 * v, type: 'triangle', filter: 900 });
    },
    hat: (ac, o, t, v = 1) => nz(ac, o, t, { f: 6500, type: 'highpass', d: 0.035, v: 0.038 * v }),
  };
  function noteEvent(T, kind, chapter, notes, options) {
    return { T, kind, chapter, fn: (ac, o, t) => notes.forEach(n => tone(ac, o, t, { ...options, f: mtof(n) })) };
  }
  function musicEvents(end) {
    const starts = chapterStarts(), ev = [];
    const questionEnd = MS.chapters[0]?.captions?.[1]?.[1] || 3;
    const drumIn = Math.ceil(Math.max(3, questionEnd) / BEAT) * BEAT;
    const finalCaption = Math.max(0, ...captionSegments().map(s => s[1]));
    const lastSpeech = Math.max(finalCaption, ...speechIntervals().map(s => s[1]));
    const cadence = Math.floor(Math.max(starts[11] || 0, lastSpeech - 1.5) / BEAT) * BEAT;
    for (let T = 0; T < end; T += BEAT / 2) {
      const chapter = starts.reduce((n, s, i) => T >= s ? i + 1 : n, 1);
      const cold = chapter === 10, intro = T < drumIn, outro = chapter === 12;
      if (outro && T >= cadence) continue;
      const bar = Math.floor(T / BAR) - Math.floor(starts[chapter - 1] / BAR);
      const group = cold ? 3 : chapter <= 3 || chapter === 11 || outro ? 0 : chapter <= 6 ? 1 : 2;
      const chord = CHORDS[PROGRESSIONS[group][bar % 4]], step = Math.round(T / (BEAT / 2)) % 8;
      const first = T - starts[chapter - 1] < BEAT / 2;
      if (step === 0 || first) ev.push(noteEvent(T, 'chord', chapter, chord.notes,
        { type: cold || chapter <= 3 ? 'sine' : 'triangle', filter: cold ? 650 : 1300,
          a: 0.045, d: cold ? 1.5 : 1.25, v: intro ? 0.025 : 0.037 }));
      if (intro) continue;
      if (step === 0 || (!cold && step === 4))
        ev.push({ T, kind: 'kick', chapter, fn: (ac, o, t) => DRUMS.kick(ac, o, t, cold ? 0.6 : 1) });
      if (!cold && (step === 2 || step === 6))
        ev.push({ T, kind: 'snare', chapter, fn: DRUMS.snare });
      if ((!cold && (!outro || step % 2 === 1)) || (cold && step === 4))
        ev.push({ T, kind: 'hat', chapter, fn: (ac, o, t) => DRUMS.hat(ac, o, t, step % 2 ? 0.75 : 0.45) });
      if (step === 0 || (!cold && step === 4) || (!cold && !outro && step === 7 && bar % 2))
        ev.push(noteEvent(T, 'bass', chapter, [chord.root + (step === 7 ? 7 : 0)],
          { type: 'triangle', filter: 420, a: 0.012, d: 0.32, v: cold ? 0.1 : 0.15 }));
      if (!cold && !outro && chapter >= 4 && (step === 3 || (chapter >= 7 && step === 7)))
        ev.push(noteEvent(T, 'pluck', chapter, [chord.notes[bar % 4] + 12],
          { type: chapter <= 6 ? 'sine' : 'triangle', filter: 1800, d: 0.18, v: 0.04 }));
    }
    // Small eighth/sixteenth-note pickup, aligned with the existing paper swish.
    starts.slice(1).forEach((s, i) => {
      const boundary = Math.round(s / BEAT) * BEAT;
      [boundary - 0.25, boundary - 0.125].forEach((T, j) => {
        if (T >= drumIn && T < end) ev.push({ T, kind: 'fill', chapter: i + 1,
          fn: (ac, o, t) => (i === 8 || i === 9 ? DRUMS.hat : DRUMS.snare)(ac, o, t, j ? 0.45 : 0.3) });
      });
    });
    if (MS.chapters[11] && cadence < end) {
      ev.push(noteEvent(cadence, 'cadence', 12, [60, 64, 67, 72], { type: 'sine', a: 0.035, d: 1.6, v: 0.045 }));
      ev.push(noteEvent(cadence, 'bass', 12, [36], { type: 'triangle', filter: 400, d: 1.3, v: 0.12 }));
    }
    return ev.sort((a, b) => a.T - b.T);
  }
  function sfxEvents() {
    const starts = chapterStarts();
    const cues = MS.chapters.flatMap((c, i) => (c?.cues || []).flatMap(([t, name, vol = 1, pitch = 1]) => {
      if (!SFX[name] || !Number.isFinite(t) || t < 0 || t > c.dur) return [];
      const originalT = starts[i] + t;
      return [{ T: snap(originalT), originalT, kind: name, chapter: i + 1,
        fn: (ac, o, tt) => SFX[name](ac, o, tt, vol, pitch) }];
    }));
    return [...cues, ...starts.slice(1).map((s, i) => ({
      T: snap(s - 0.22), originalT: s - 0.22, kind: 'swish', chapter: i + 2,
      fn: (ac, o, tt) => SFX.swish(ac, o, tt, 0.32, 0.8),
    }))].filter(e => e.T >= 0 && e.T < totalDur()).sort((a, b) => a.T - b.T);
  }
  function buildPlan() {
    const speech = speechIntervals();
    const lastLine = Math.max(0, ...captionSegments().map(s => s[1]), ...speech.map(s => s[1]));
    const end = lastLine ? Math.min(totalDur(), lastLine + 0.2) : totalDur();
    return { music: musicEvents(end), sfx: sfxEvents(), speech, duck: duckPoints(speech), end };
  }

  // ---- narration: one pre-aligned track (MS.voiceB64, m4a) decoded once ----
  let voiceBuf = null, voiceP = null;
  function loadVoice() {
    if (voiceP) return voiceP;
    if (!MS.voiceB64) return (voiceP = Promise.resolve(null));
    voiceP = (async () => {
      try {
        const bin = atob(MS.voiceB64), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const dc = new OfflineAudioContext(1, 1, 48000);
        voiceBuf = await new Promise((res, rej) => { const p = dc.decodeAudioData(u8.buffer, res, rej); if (p && p.then) p.then(res, rej); });
      } catch (e) { console.warn('voice decode failed', e); voiceBuf = null; }
      return voiceBuf;
    })();
    return voiceP;
  }

  function schedule(ac, dest, fromT, offset) {
    const plan = buildPlan(), project = MS.project || {};
    const music = ac.createGain(), duck = ac.createGain(), fade = ac.createGain();
    music.gain.value = project.musicVolume ?? 0.28;
    music.connect(duck); duck.connect(fade); fade.connect(dest);
    const fx = ac.createGain(); fx.gain.value = project.sfxVolume ?? 0.6; fx.connect(dest);
    const nodes = [music, duck, fade, fx];
    if (voiceBuf && fromT < voiceBuf.duration) {
      const vg = ac.createGain(); vg.gain.value = project.voiceVolume ?? 1; vg.connect(dest);
      const src = ac.createBufferSource(); src.buffer = voiceBuf; src.connect(vg);
      src.start(Math.max(ac.currentTime, offset + fromT), Math.max(0, fromT));
      nodes.push(src, vg);
    }
    // Separate buses keep ducking independent of intro/outro, including seeks inside ramps.
    automate(duck.gain, plan.duck, fromT, offset);
    automate(fade.gain, [[0, 0], [0.8, 1], [Math.max(0.8, plan.end - 0.18), 1], [plan.end, 0]], fromT, offset);
    // Keep source handles so pause/seek also stops future sources (not only bus output).
    const track = fn => {
      const sources = [];
      const context = {
        sampleRate: ac.sampleRate,
        createOscillator: () => { const n = ac.createOscillator(); sources.push(n); return n; },
        createBufferSource: () => { const n = ac.createBufferSource(); sources.push(n); return n; },
        createGain: ac.createGain.bind(ac),
        createBiquadFilter: ac.createBiquadFilter.bind(ac),
        createBuffer: ac.createBuffer.bind(ac),
      };
      fn(context);
      return sources;
    };
    nodes.push(...track(context => {
      if (musicOn()) for (const e of plan.music) if (e.T >= fromT) e.fn(context, music, offset + e.T);
      for (const e of plan.sfx) if (e.T >= fromT) e.fn(context, fx, offset + e.T);
    }));
    return nodes;
  }

  function makeMaster(ac) {
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
    const g = ac.createGain(); g.gain.value = 0.9;
    comp.connect(g); g.connect(ac.destination);
    return { input: comp, out: g };
  }

  async function renderOffline(total = totalDur()) {
    const sr = 48000;
    const ac = new OfflineAudioContext(2, Math.ceil(sr * total), sr);
    const m = makeMaster(ac);
    await loadVoice();
    schedule(ac, m.input, 0, 0);
    const buf = await ac.startRendering();
    return encodeWav(buf);
  }
  function encodeWav(buf) {
    const ch = buf.numberOfChannels, len = buf.length, sr = buf.sampleRate;
    const data = new DataView(new ArrayBuffer(44 + len * ch * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); data.setUint32(4, 36 + len * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
    data.setUint32(24, sr, true); data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true);
    w(36, 'data'); data.setUint32(40, len * ch * 2, true);
    const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    let off = 44;
    for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); data.setInt16(off, s * 32767, true); off += 2; }
    return new Uint8Array(data.buffer);
  }

  MS.audio = { SFX, schedule, makeMaster, renderOffline, totalDur, BEAT, loadVoice, buildPlan };
})();
