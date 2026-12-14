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
    s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.05);
  }

  // ---- SFX library: (ac, out, t, vol, pitch) ----
  const SFX = {
    pop: (ac, o, t, v, p) => tone(ac, o, t, { f: 300 * p, f2: 900 * p, glide: 0.08, d: 0.12, v: 0.5 * v, type: 'sine' }),
    plop: (ac, o, t, v, p) => tone(ac, o, t, { f: 700 * p, f2: 200 * p, glide: 0.1, d: 0.14, v: 0.45 * v }),
    type: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.03, v: 0.35 * v, f: 3500 * p, q: 3 }); tone(ac, o, t, { f: 180, d: 0.03, v: 0.15 * v, type: 'square', filter: 900 }); },
    keys: (ac, o, t, v, p) => { for (let i = 0; i < 6; i++) SFX.type(ac, o, t + i * 0.075 + (i % 2) * 0.01, v * 0.8, p * (1 + (i % 3) * 0.08)); },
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
    catch: (ac, o, t, v, p) => { tone(ac, o, t, { f: 220 * p, d: 0.25, v: 0.35 * v, type: 'triangle', filter: 1500 }); nz(ac, o, t, { d: 0.04, v: 0.3 * v, f: 1500 }); },
    boing: (ac, o, t, v, p) => tone(ac, o, t, { f: 200 * p, f2: 600 * p, glide: 0.35, d: 0.45, v: 0.3 * v, type: 'triangle' }),
    question: (ac, o, t, v, p) => { tone(ac, o, t, { f: 392 * p, d: 0.12, v: 0.25 * v, type: 'triangle' }); tone(ac, o, t + 0.13, { f: 392 * p, f2: 660 * p, glide: 0.2, d: 0.25, v: 0.25 * v, type: 'triangle' }); },
    snip: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.03, v: 0.5 * v, f: 6000 * p, q: 5 }); nz(ac, o, t + 0.09, { d: 0.04, v: 0.5 * v, f: 7000 * p, q: 5 }); },
    success: (ac, o, t, v, p) => [60, 64, 67, 72].forEach((m) => tone(ac, o, t, { f: mtof(m + 12) * p, d: 0.9, v: 0.1 * v, type: 'triangle' })),
    clap: (ac, o, t, v, p) => { for (let i = 0; i < 3; i++) nz(ac, o, t + i * 0.16, { d: 0.09, v: 0.35 * v, f: 1300 * p, q: 1.2 }); },
    chair: (ac, o, t, v, p) => tone(ac, o, t, { f: 110 * p, f2: 70, d: 0.12, v: 0.4 * v, type: 'triangle' }),
    chatter: (ac, o, t, v, p) => { for (let i = 0; i < 7; i++) tone(ac, o, t + i * 0.08, { f: (500 + ((i * 137) % 400)) * p, d: 0.06, v: 0.12 * v, type: 'square', filter: 1800 }); },
    tick: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.02, v: 0.3 * v, f: 4500 * p, q: 6 }); tone(ac, o, t, { f: 1800 * p, d: 0.02, v: 0.06 * v }); },
    stamp: (ac, o, t, v, p) => { tone(ac, o, t, { f: 110 * p, f2: 60, d: 0.15, v: 0.6 * v }); nz(ac, o, t, { d: 0.06, v: 0.3 * v, type: 'lowpass', f: 1200 }); },
    doorbell: (ac, o, t, v, p) => { tone(ac, o, t, { f: 659 * p, d: 0.6, v: 0.25 * v }); tone(ac, o, t + 0.4, { f: 523 * p, d: 0.9, v: 0.25 * v }); },
    click: (ac, o, t, v, p) => { nz(ac, o, t, { d: 0.015, v: 0.5 * v, f: 3000 * p, q: 3 }); tone(ac, o, t, { f: 600 * p, d: 0.03, v: 0.1 * v, type: 'square', filter: 2000 }); },
    whoop: (ac, o, t, v, p) => tone(ac, o, t, { f: 300 * p, f2: 1200 * p, glide: 0.25, d: 0.3, v: 0.22 * v, type: 'triangle' }),
    zip: (ac, o, t, v, p) => tone(ac, o, t, { f: 600 * p, f2: 1800 * p, glide: 0.12, d: 0.14, v: 0.16 * v, type: 'sawtooth', filter: 2500 }),
    blip: (ac, o, t, v, p) => tone(ac, o, t, { f: 880 * p, d: 0.07, v: 0.18 * v, type: 'triangle' }),
  };

  // ---- music: C Am F G, 120 BPM, celesta arps + pluck bass + shaker ----
  const PROG = [
    { root: 48, notes: [60, 64, 67, 72] },  // C
    { root: 45, notes: [57, 60, 64, 69] },  // Am
    { root: 41, notes: [57, 60, 65, 69] },  // F
    { root: 43, notes: [55, 59, 62, 67] },  // G
  ];
  const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
  function musicEvents() {
    const ev = []; // {T, fn}
    const TOTAL = totalDur();
    const bars = Math.ceil(TOTAL / (BEAT * 4));
    const endBar = bars - 3;
    for (let bar = 0; bar < bars; bar++) {
      const T0 = bar * 4 * BEAT;
      const ch = PROG[bar % 4];
      const ending = bar >= endBar;        // last 3 bars: hold C
      const chord = ending ? PROG[0] : ch;
      const intro = bar < 2;
      const bassOn = bar >= Math.min(10, Math.round(bars * 0.17)) && bar < bars - 1;
      const shaker = bar >= Math.min(13, Math.round(bars * 0.22)) && bar < endBar;
      if (ending && bar > endBar) continue;
      if (ending) {
        // final sustained chord
        ev.push({ T: T0, fn: (ac, o, t) => chord.notes.forEach((m) => tone(ac, o, t, { f: mtof(m + 12), d: 3.6, v: 0.07, type: 'triangle' })) });
        ev.push({ T: T0, fn: (ac, o, t) => tone(ac, o, t, { f: mtof(36), d: 3.5, v: 0.18, type: 'triangle', filter: 400 }) });
        continue;
      }
      for (let i = 0; i < 8; i++) {
        if (intro && i % 2) continue;
        const n = chord.notes[ARP[i]] + 12;
        ev.push({ T: T0 + i * BEAT / 2, fn: (ac, o, t) => { tone(ac, o, t, { f: mtof(n), d: 0.45, v: 0.075, type: 'sine' }); tone(ac, o, t, { f: mtof(n + 12), d: 0.2, v: 0.02, type: 'sine' }); } });
      }
      if (bassOn) {
        [0, 2, 3.5].forEach((b, i) => ev.push({ T: T0 + b * BEAT, fn: (ac, o, t) => tone(ac, o, t, { f: mtof(chord.root + (i === 2 ? 7 : 0)), d: 0.4, v: 0.2, type: 'triangle', filter: 700, q: 2 }) }));
      }
      if (shaker) {
        for (let b = 0; b < 4; b++) ev.push({ T: T0 + b * BEAT + BEAT / 2, fn: (ac, o, t) => nz(ac, o, t, { d: 0.05, v: 0.04, type: 'highpass', f: 7000, a: 0.01 }) });
        ev.push({ T: T0, fn: (ac, o, t) => tone(ac, o, t, { f: 90, f2: 45, glide: 0.12, d: 0.15, v: 0.18 }) });
        ev.push({ T: T0 + 2 * BEAT, fn: (ac, o, t) => tone(ac, o, t, { f: 90, f2: 45, glide: 0.12, d: 0.15, v: 0.14 }) });
      }
    }
    return ev;
  }

  function chapterStarts() {
    const s = []; let acc = 0;
    for (const c of MS.chapters) { s.push(acc); acc += c ? c.dur : 0; }
    return s;
  }

  function sfxEvents() {
    const ev = [];
    const starts = chapterStarts();
    MS.chapters.forEach((c, i) => {
      if (!c || !c.cues) return;
      for (const cue of c.cues) {
        const [t, name, vol = 1, pitch = 1] = cue;
        const fn = SFX[name];
        if (!fn || t > c.dur) continue;
        ev.push({ T: starts[i] + t, fn: (ac, o, tt) => fn(ac, o, tt, vol, pitch) });
      }
    });
    // paper-wipe whoosh at every chapter boundary
    starts.slice(1).forEach((s) => ev.push({ T: s - 0.22, fn: (ac, o, tt) => SFX.swish(ac, o, tt, 0.8, 0.8) }));
    return ev;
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
    const music = ac.createGain(); music.gain.value = 0.9; music.connect(dest);
    const fx = ac.createGain(); fx.gain.value = (MS.project && MS.project.sfxVolume != null) ? MS.project.sfxVolume : 0.9; fx.connect(dest);
    const nodes = [music, fx];
    if (voiceBuf && fromT < voiceBuf.duration) {
      const vg = ac.createGain(); vg.gain.value = (MS.project && MS.project.voiceVolume != null) ? MS.project.voiceVolume : 1; vg.connect(dest);
      const src = ac.createBufferSource(); src.buffer = voiceBuf; src.connect(vg);
      src.start(Math.max(ac.currentTime, offset + fromT), Math.max(0, fromT));
      nodes.push(src, vg);
    }
    // fade music out at very end
    const TOTAL = totalDur();
    if (MS.project && MS.project.musicVolume != null) music.gain.value = MS.project.musicVolume;
    music.gain.setValueAtTime(music.gain.value, Math.max(0, offset + TOTAL - 4));
    music.gain.linearRampToValueAtTime(0.0001, offset + TOTAL);
    if (musicOn()) for (const e of musicEvents()) if (e.T >= fromT - 0.001) e.fn(ac, music, offset + e.T);
    for (const e of sfxEvents()) if (e.T >= fromT - 0.001) e.fn(ac, fx, offset + e.T);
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

  MS.audio = { SFX, schedule, makeMaster, renderOffline, totalDur, BEAT, loadVoice };
})();
