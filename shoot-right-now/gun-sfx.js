/* Procedural gun kit for 지금 바로 쏴!.
   Layers (written from scratch, no sample or third-party audio code):
   a supersonic crack, a low chest thump, a short mid bark, a mechanical
   slide tick, a brass clink, and a concrete-street tail on a reverb send.
   Rides the jump engine's own audio bus so the game's mute switch and
   master volume still apply. */
(function () {
  let ctx = null;
  let bus = null;
  let comp = null;
  let wetGain = null;
  let conv = null;
  let shaper = null;

  function muted() {
    try {
      if (typeof AFX !== "undefined" && AFX.on && !AFX.on()) return true;
    } catch (e) {}
    try {
      if (typeof SFX !== "undefined" && SFX.isOn && !SFX.isOn()) return true;
    } catch (e) {}
    return false;
  }

  function impulse(c, seconds, decay, spread) {
    const n = Math.max(1, Math.floor(c.sampleRate * seconds));
    const buf = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const early = i < c.sampleRate * 0.045 && Math.random() < 0.02 ? 0.7 : 0;
        d[i] = ((Math.random() * 2 - 1) * Math.pow(1 - t, decay) + early) * spread;
      }
    }
    return buf;
  }

  function ac() {
    if (!ctx) {
      let engineCtx = null;
      try {
        if (typeof AFX !== "undefined" && AFX.ac) engineCtx = AFX.ac();
      } catch (e) {}
      const AC = window.AudioContext || window.webkitAudioContext;
      /* (v81) creation can throw (no AudioContext at all, or the browser
         refusing a new one): return null and let every effect bail out
         silently instead of taking the frame down with it. */
      try { ctx = engineCtx || new AC(); } catch (e) { return null; }
      if (!ctx) return null;
      let dest = null;
      try {
        if (typeof AFX !== "undefined" && AFX.sfxBus) dest = AFX.sfxBus();
      } catch (e) {}
      setTimeout(() => loadSamples(ctx), 0);
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 14;
      comp.ratio.value = 6.5;
      comp.attack.value = 0.002;
      comp.release.value = 0.22;
      const out = ctx.createGain();
      out.gain.value = 0.92;
      bus = ctx.createGain();
      bus.gain.value = 1;
      // soft limiter before the game bus
      shaper = ctx.createWaveShaper();
      const curve = new Float32Array(512);
      for (let i = 0; i < 512; i++) {
        const x = (i / 511) * 2 - 1;
        curve[i] = Math.tanh(x * 2.4);
      }
      shaper.curve = curve;
      shaper.oversample = "2x";
      bus.connect(comp);
      comp.connect(shaper);
      shaper.connect(out);
      out.connect(dest || ctx.destination);

      // small concrete-street tail
      conv = ctx.createConvolver();
      try {
        conv.buffer = impulse(ctx, 0.85, 3.4, 0.55);
      } catch (e) {}
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 260;
      wetGain = ctx.createGain();
      wetGain.gain.value = 0.17;
      bus.connect(conv);
      conv.connect(hp);
      hp.connect(wetGain);
      wetGain.connect(comp);
    }
    /* (v153) iOS answers "interrupted" after a call or Siri, not "suspended" */
    if (ctx.state === "suspended" || ctx.state === "interrupted") { const q = ctx.resume(); if (q && q.catch) q.catch(() => {}); }
    return ctx;
  }

  /* (v26) recorded sounds, when there are any: sfx/manifest.json maps a key
     to a file in sfx/ ({"loop_rotor": "heli.ogg", "explosion": ["a.ogg","b.ogg"]}).
     Every key that has a file plays it; every key without one keeps the
     synthesized sound, so the folder can be filled in one file at a time. */
  const SMP = { buf: {}, tried: false };
  function loadSamples(c) {
    if (SMP.tried || typeof fetch === "undefined") return;
    SMP.tried = true;
    fetch("sfx/manifest.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).then((m) => {
      Object.keys(m || {}).forEach((k) => {
        [].concat(m[k]).forEach((f) => {
          fetch("sfx/" + f).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).then((buf) => {
            (SMP.buf[k] = SMP.buf[k] || []).push(buf);
          }).catch(() => {});
        });
      });
    }).catch(() => {});
  }
  function hasSample(k) { return !!(SMP.buf[k] && SMP.buf[k].length); }
  function playSample(k, gain, rate, dest) {
    const L = SMP.buf[k];
    if (!L || !L.length || !ctx) return false;
    const src = ctx.createBufferSource();
    src.buffer = L[(Math.random() * L.length) | 0];
    src.playbackRate.value = rate || 1;
    const g = ctx.createGain(); g.gain.value = gain == null ? 0.8 : gain;
    src.connect(g); g.connect(dest || bus);
    src.start();
    return true;
  }

  function noise(c, seconds) {
    const n = Math.max(1, Math.floor(c.sampleRate * seconds));
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function band(c, t, dur, type, freq, q, gain, attack, decay, dest, q2) {
    const src = c.createBufferSource();
    src.buffer = noise(c, Math.max(dur, 0.02));
    src.playbackRate.value = 0.92 + Math.random() * 0.16;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (q2) f.frequency.exponentialRampToValueAtTime(Math.max(60, q2), t + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.03);
    return src;
  }

  function thump(c, t, f0, f1, dur, gain, dest, type, bend) {
    const o = c.createOscillator();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t + (bend || dur));
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
    return o;
  }

  function ping(c, t, freq, dur, gain, dest) {
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function shot() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const v = 0.93 + Math.random() * 0.14;
    // supersonic crack
    band(c, t, 0.05, "highpass", 4200 * v, 0.6, 0.95, 0.0008, 0.022, bus, 2600);
    band(c, t, 0.1, "bandpass", 2600 * v, 0.9, 0.6, 0.001, 0.045, bus);
    // mid bark of the muzzle
    band(c, t + 0.002, 0.14, "bandpass", 1100 * v, 0.7, 0.5, 0.002, 0.07, bus, 700);
    // low chest thump plus a pitched body drop
    thump(c, t, 168 * v, 46, 0.16, 0.85, bus, "sine");
    thump(c, t, 96 * v, 40, 0.22, 0.35, bus, "triangle");
    band(c, t, 0.2, "lowpass", 420 * v, 0.6, 0.34, 0.002, 0.14, bus);
    // slide cycling and a brass casing tick
    band(c, t + 0.028, 0.03, "bandpass", 3300, 3.2, 0.2, 0.001, 0.02, bus);
    ping(c, t + 0.036, 5200 * v, 0.045, 0.05, bus);
    ping(c, t + 0.055, 7400 * v, 0.03, 0.028, bus);
    // concrete street tail
    band(c, t + 0.02, 0.4, "lowpass", 1500, 0.5, 0.22, 0.01, 0.33, bus, 500);
  }

  function dryFire() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    band(c, t, 0.022, "highpass", 4600, 0.8, 0.34, 0.0006, 0.012, bus);
    band(c, t + 0.004, 0.03, "bandpass", 2200, 2.4, 0.2, 0.0008, 0.016, bus);
    ping(c, t, 3100, 0.03, 0.07, bus);
    thump(c, t, 320, 180, 0.03, 0.06, bus);
  }

  /* the pump gun: a deep, wide blast with a long tail, then the pump */
  function shotgun() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    thump(c, t, 120, 46, 0.12, 0.34, bus);
    band(c, t, 0.24, "lowpass", 1800, 0.7, 0.9, 0.001, 0.2, bus);
    band(c, t + 0.005, 0.12, "bandpass", 3200, 0.9, 0.5, 0.001, 0.1, bus);
    band(c, t + 0.34, 0.05, "bandpass", 1700, 2.2, 0.3, 0.001, 0.04, bus);
    band(c, t + 0.44, 0.05, "bandpass", 2300, 2.2, 0.34, 0.001, 0.04, bus);
    ping(c, t + 0.445, 3100, 0.04, 0.06, bus);
  }
  /* the sub-machine gun: a short, tight crack, light enough to stack */
  function smg() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    thump(c, t, 200, 80, 0.04, 0.16, bus);
    band(c, t, 0.06, "bandpass", 2600, 0.9, 0.5, 0.0006, 0.05, bus);
    band(c, t, 0.03, "highpass", 5200, 0.7, 0.24, 0.0005, 0.02, bus);
  }
  /* a pane going: a bright crack, then a shower of little tinkling pings */
  function glass() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    band(c, t, 0.05, "highpass", 3800, 0.7, 0.5, 0.0005, 0.03, bus);
    band(c, t + 0.01, 0.18, "bandpass", 6200, 1.4, 0.22, 0.002, 0.14, bus);
    for (let i = 0; i < 9; i++) {
      ping(c, t + 0.04 + i * 0.035 + Math.random() * 0.03, 3200 + Math.random() * 4200, 0.03 + Math.random() * 0.03, 0.05 + Math.random() * 0.06, bus);
    }
  }
  /* a shop sign torn loose: a metal clank and a clatter */
  function clank() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    ping(c, t, 820, 0.12, 0.22, bus);
    ping(c, t + 0.01, 1330, 0.08, 0.16, bus);
    thump(c, t, 180, 90, 0.08, 0.14, bus, "triangle");
    band(c, t + 0.02, 0.08, "bandpass", 2400, 2.0, 0.2, 0.001, 0.06, bus);
  }

  /* (v26) a motorcycle that sounds like one: not a buzzing saw but a train
     of exhaust pops. A pulse wave (many equal harmonics) at the firing rate,
     a soft clip, a low exhaust resonance and a puff of noise gated by every
     pop; the firing rate is the rev. */
  let pulseWave = null;
  function bikeVoice(c, out, nodes, base) {
    if (!pulseWave) {
      const N = 28, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
      for (let n = 1; n <= N; n++) re[n] = 1 / (1 + n * 0.09) * (n % 2 ? 1 : 0.8);
      pulseWave = c.createPeriodicWave(re, im);
    }
    const st = (o) => { o.start(); nodes.push(o); return o; };
    const fire = c.createOscillator(); fire.setPeriodicWave(pulseWave); fire.frequency.value = base; st(fire);
    const sh = c.createWaveShaper();
    const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 2.2); } sh.curve = cv;
    const pre = c.createGain(); pre.gain.value = 0.09;
    const body = c.createBiquadFilter(); body.type = "lowpass"; body.frequency.value = 820; body.Q.value = 0.9;
    const pipe = c.createBiquadFilter(); pipe.type = "peaking"; pipe.frequency.value = 150; pipe.Q.value = 1.2; pipe.gain.value = 9;
    const g = c.createGain(); g.gain.value = 0.55;
    fire.connect(pre); pre.connect(sh); sh.connect(body); body.connect(pipe); pipe.connect(g); g.connect(out);
    /* exhaust breath: noise opened by each pop */
    const nz = c.createBufferSource(); nz.buffer = noise(c, 2); nz.loop = true; st(nz);
    const nb = c.createBiquadFilter(); nb.type = "bandpass"; nb.frequency.value = 1300; nb.Q.value = 0.8;
    const gate = c.createGain(); gate.gain.value = 0;
    const pop = c.createOscillator(); pop.type = "square"; pop.frequency.value = base; st(pop);
    const pg = c.createGain(); pg.gain.value = 0.06; pop.connect(pg); pg.connect(gate.gain);
    nz.connect(nb); nb.connect(gate); gate.connect(out);
    /* a rider never holds the throttle dead still */
    const wob = c.createOscillator(); wob.type = "sine"; wob.frequency.value = 2.3; st(wob);
    const wg = c.createGain(); wg.gain.value = base * 0.035; wob.connect(wg); wg.connect(fire.frequency); wg.connect(pop.frequency);
    return { fire, pop };
  }
  function motor() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    if (playSample("bike_pass", 0.7, 0.95 + Math.random() * 0.1)) return;
    const t = c.currentTime;
    const out = c.createGain(), nodes = [];
    out.connect(bus);
    const v = bikeVoice(c, out, nodes, 30);
    /* blip, first gear, second gear, roll off */
    [v.fire.frequency, v.pop.frequency].forEach((f) => {
      f.setValueAtTime(30, t);
      f.linearRampToValueAtTime(58, t + 0.35);
      f.linearRampToValueAtTime(72, t + 0.9);
      f.linearRampToValueAtTime(52, t + 1.0);
      f.linearRampToValueAtTime(80, t + 1.7);
      f.linearRampToValueAtTime(36, t + 2.3);
    });
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.5, t + 0.1);
    out.gain.setValueAtTime(0.5, t + 1.8);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    nodes.forEach((n) => { try { n.stop(t + 2.5); } catch (e) {} });
  }

  /* (v21) looping engines: rotor thump for helicopters, a diesel growl for
     tanks and APCs, a buzzing two-stroke for bikes, the jeep's own motor.
     The game calls loop(id, kind, gain) every frame for every running
     engine; one not refreshed for 0.4 s fades out by itself. */
  const LOOPS = {};
  let loopTimer = null;
  function makeLoop(c, kind) {
    const out = c.createGain();
    out.gain.value = 0.0001;
    out.connect(bus);
    const nodes = [];
    if (hasSample("loop_" + kind)) {
      const L = SMP.buf["loop_" + kind];
      const src = c.createBufferSource(); src.buffer = L[0]; src.loop = true;
      src.loopStart = 0; src.start(0, Math.random() * L[0].duration); nodes.push(src);
      src.connect(out);
      return { out, nodes, kind, seen: 0, a: null, smp: src };
    }
    const osc = (type, f) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(); nodes.push(o); return o; };
    const lp = (f, q) => { const b = c.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = f; b.Q.value = q || 0.8; return b; };
    if (kind === "rotor") {
      /* blade slap: filtered noise chopped by an 11 Hz square, plus a low whine */
      const src = c.createBufferSource(); src.buffer = noise(c, 2); src.loop = true; src.start(); nodes.push(src);
      const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 380; bp.Q.value = 0.7;
      const chop = c.createGain(); chop.gain.value = 0.5;
      const lfo = osc("square", 11); const lfoG = c.createGain(); lfoG.gain.value = 0.5; lfo.connect(lfoG); lfoG.connect(chop.gain);
      src.connect(bp); bp.connect(chop); chop.connect(out);
      const wh = osc("sawtooth", 62); const wf = lp(240); const wg = c.createGain(); wg.gain.value = 0.35; wh.connect(wf); wf.connect(wg); wg.connect(out);
    } else if (kind === "diesel") {
      const a = osc("sawtooth", 38), b = osc("square", 19.5);
      const f = lp(300, 2.4); const g = c.createGain(); g.gain.value = 0.7;
      const lfo = osc("sine", 7); const lg = c.createGain(); lg.gain.value = 0.25; lfo.connect(lg); lg.connect(g.gain);
      a.connect(f); b.connect(f); f.connect(g); g.connect(out);
      const src = c.createBufferSource(); src.buffer = noise(c, 2); src.loop = true; src.start(); nodes.push(src);
      const nf = lp(180); const ng = c.createGain(); ng.gain.value = 0.35; src.connect(nf); nf.connect(ng); ng.connect(out);
    } else if (kind === "bike") {
      const v = bikeVoice(c, out, nodes, 46);
      return { out, nodes, kind, seen: 0, a: v.fire, b: v.pop, base: 46 };
    } else {
      /* jeep */
      const base = kind === "jeep" ? 52 : 88;
      const a = osc("sawtooth", base), b = osc("square", base / 2);
      const f = lp(kind === "jeep" ? 620 : 1100, 3); const g = c.createGain(); g.gain.value = 0.6;
      const lfo = osc("sine", kind === "jeep" ? 5 : 9); const lg = c.createGain(); lg.gain.value = base * 0.06; lfo.connect(lg); lg.connect(a.frequency);
      a.connect(f); b.connect(f); f.connect(g); g.connect(out);
    }
    return { out, nodes, kind, seen: 0, a: nodes[0] };
  }
  function loopTick() {
    const c = ctx;
    if (!c) return;
    const now = performance.now();
    Object.keys(LOOPS).forEach((id) => {
      const L = LOOPS[id];
      if (now - L.seen > 400) {
        try { L.out.gain.setTargetAtTime(0.0001, c.currentTime, 0.12); } catch (e) {}
        if (now - L.seen > 1500) {
          L.nodes.forEach((n) => { try { n.stop(); } catch (e) {} });
          try { L.out.disconnect(); } catch (e) {}
          delete LOOPS[id];
        }
      }
    });
    if (!Object.keys(LOOPS).length) { clearInterval(loopTimer); loopTimer = null; }
  }
  function loop(id, kind, gain, pitch) {
    if (muted()) { stopLoops(); return; }
    let c = null;
    try { c = ac(); } catch (e) { return; }
    let L = LOOPS[id];
    if (!L) { L = LOOPS[id] = makeLoop(c, kind); }
    L.seen = performance.now();
    const gv = Math.max(0.0001, Math.min(0.5, gain || 0));
    try { L.out.gain.setTargetAtTime(gv, c.currentTime, 0.08); } catch (e) {}
    if (pitch && L.smp) { try { L.smp.playbackRate.setTargetAtTime(Math.max(0.5, Math.min(2, pitch)), c.currentTime, 0.1); } catch (e) {} }
    if (pitch && L.a && L.a.frequency && kind !== "rotor") {
      try {
        const f = (L.base || (kind === "jeep" ? 52 : kind === "diesel" ? 38 : 88)) * pitch;
        L.a.frequency.setTargetAtTime(f, c.currentTime, 0.1);
        if (L.b) L.b.frequency.setTargetAtTime(f, c.currentTime, 0.1);
      } catch (e) {}
    }
    if (!loopTimer) loopTimer = setInterval(loopTick, 200);
  }
  function stopLoops() {
    Object.keys(LOOPS).forEach((id) => {
      const L = LOOPS[id];
      L.nodes.forEach((n) => { try { n.stop(); } catch (e) {} });
      try { L.out.disconnect(); } catch (e) {}
      delete LOOPS[id];
    });
  }

  function reload() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    // magazine release
    band(c, t, 0.03, "bandpass", 2600, 2.6, 0.24, 0.0008, 0.018, bus);
    ping(c, t + 0.005, 3600, 0.03, 0.05, bus);
    // magazine pulled and seated
    band(c, t + 0.1, 0.06, "bandpass", 1500, 1.2, 0.22, 0.002, 0.04, bus);
    thump(c, t + 0.15, 210, 120, 0.07, 0.16, bus, "triangle");
    band(c, t + 0.152, 0.05, "bandpass", 900, 1.8, 0.28, 0.001, 0.03, bus);
    // slide rack: chk - clack
    band(c, t + 0.26, 0.035, "bandpass", 3400, 2.2, 0.3, 0.0008, 0.022, bus, 2400);
    ping(c, t + 0.262, 2900, 0.04, 0.07, bus);
    band(c, t + 0.33, 0.05, "bandpass", 2100, 2.6, 0.34, 0.0008, 0.03, bus);
    ping(c, t + 0.334, 4300, 0.06, 0.1, bus);
    thump(c, t + 0.336, 260, 140, 0.06, 0.12, bus, "sine");
    // recoil spring ring out
    ping(c, t + 0.37, 1700, 0.12, 0.03, bus);
  }

  /* (v96) 무기 교체: 팔이 옷을 스치고, 빼는 소리 한 번 · 새 총을 물리는 소리 한 번.
     어느 방향으로 바꿔도 같은 두 박자라 '바뀐 순간'이 귀로 들린다. */
  function swap() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    // out: cloth and a light rattle as the gun leaves the hand
    band(c, t, 0.06, "bandpass", 780, 0.9, 0.15, 0.005, 0.06, bus);
    thump(c, t + 0.01, 190, 96, 0.08, 0.1, bus, "triangle");
    // in: the new gun's bolt, then the hand seating it
    band(c, t + 0.07, 0.028, "bandpass", 3100, 2.4, 0.26, 0.0008, 0.02, bus, 2300);
    ping(c, t + 0.073, 3400, 0.03, 0.06, bus);
    band(c, t + 0.115, 0.045, "bandpass", 2200, 2.6, 0.3, 0.0008, 0.03, bus);
    ping(c, t + 0.12, 4400, 0.05, 0.09, bus);
    thump(c, t + 0.122, 250, 130, 0.06, 0.1, bus, "sine");
  }

  /* an enemy rifle from across the street: a sharper, harder crack than the
     player's pistol, with the tail the walls throw back */
  function rifle() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const v = 0.94 + Math.random() * 0.12;
    band(c, t, 0.045, "highpass", 5200 * v, 0.7, 0.85, 0.0006, 0.02, bus, 3000);
    band(c, t, 0.1, "bandpass", 3000 * v, 0.8, 0.62, 0.001, 0.05, bus);
    band(c, t + 0.002, 0.16, "bandpass", 900 * v, 0.6, 0.42, 0.002, 0.09, bus, 600);
    thump(c, t, 150 * v, 44, 0.18, 0.72, bus, "sine");
    thump(c, t, 84 * v, 36, 0.26, 0.3, bus, "triangle");
    band(c, t + 0.03, 0.5, "lowpass", 1200, 0.5, 0.2, 0.012, 0.42, bus, 420);
    ping(c, t + 0.05, 5600 * v, 0.05, 0.035, bus);
  }

  function hit() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    /* (v94) a touch louder: on a phone speaker the hit tick used to sit under
       the rifle crack and the player could not hear a round land */
    band(c, t, 0.05, "bandpass", 1800, 1.4, 0.4, 0.0008, 0.03, bus, 900);
    band(c, t, 0.08, "lowpass", 700, 0.9, 0.34, 0.001, 0.05, bus);
    thump(c, t, 520, 150, 0.09, 0.3, bus, "triangle");
    ping(c, t + 0.008, 1200, 0.05, 0.07, bus);
  }

  /* (v94) a kill: the hit lands twice — a body thump and a short low tail —
     so "he is down" is heard, not only read on the hit marker */
  function kill() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    band(c, t, 0.04, "bandpass", 1500, 1.2, 0.42, 0.0008, 0.03, bus, 700);
    band(c, t, 0.1, "lowpass", 620, 0.8, 0.4, 0.001, 0.07, bus);
    thump(c, t, 380, 92, 0.16, 0.5, bus, "sine");
    thump(c, t + 0.085, 240, 70, 0.2, 0.32, bus, "triangle");
    ping(c, t + 0.01, 900, 0.06, 0.06, bus);
    band(c, t + 0.05, 0.28, "lowpass", 380, 0.5, 0.14, 0.01, 0.2, bus, 160);
  }

  /* (v69) the sniper: one heavy crack with a long tail down the street, a
     lower boom than the rifle and a rolling echo behind it */
  function snipe() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const v = 0.96 + Math.random() * 0.08;
    band(c, t, 0.04, "highpass", 6200 * v, 0.9, 0.9, 0.0005, 0.02, bus, 3200);
    band(c, t, 0.12, "bandpass", 2400 * v, 0.9, 0.7, 0.001, 0.07, bus);
    band(c, t + 0.004, 0.22, "bandpass", 760 * v, 0.55, 0.5, 0.002, 0.14, bus, 500);
    thump(c, t, 190 * v, 40, 0.24, 0.92, bus, "sine");
    thump(c, t, 74 * v, 30, 0.34, 0.42, bus, "triangle");
    band(c, t + 0.05, 0.85, "lowpass", 900, 0.4, 0.16, 0.02, 0.7, bus, 320);
    ping(c, t + 0.06, 6400 * v, 0.04, 0.03, bus);
  }

  /* (v95) an enemy locking on: two short, dry pips above the radio band —
     audible on a phone speaker, never louder than the rifle that follows.
     Rate-limited by the caller, so six men aiming at once beep once. */
  function warn(k) {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    /* (v119) the closer the shot (smaller k), the higher the pip climbs */
    const u = k != null && isFinite(k) ? Math.max(0.82, Math.min(1.28, 1.3 - k * 0.42)) : 1;
    band(c, t, 0.045, "bandpass", 2500 * u, 3.4, 0.11, 0.001, 0.038, bus);
    ping(c, t, 1660 * u, 0.045, 0.085, bus);
    ping(c, t + 0.078, 2260 * u, 0.05, 0.07, bus);
    band(c, t + 0.078, 0.09, "bandpass", 240, 1.1, 0.09, 0.005, 0.07, bus);
  }

  /* (v95) a counter kill: three layers — the round landing, a bright gold
     metallic ring over it (it counted for more than one man), and a fast
     rising shimmer that says "you read him". Deliberately the brightest cue
     in the mix, so the reward reads through a busy firefight. */
  function counter() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    band(c, t, 0.05, "bandpass", 1900, 1.2, 0.46, 0.0008, 0.03, bus, 820);
    thump(c, t, 430, 108, 0.15, 0.52, bus, "sine");
    thump(c, t + 0.03, 240, 90, 0.2, 0.26, bus, "triangle");
    ping(c, t, 1180, 0.09, 0.15, bus);
    ping(c, t + 0.03, 1770, 0.12, 0.13, bus);
    ping(c, t + 0.06, 2650, 0.16, 0.105, bus);
    ping(c, t + 0.095, 3540, 0.2, 0.062, bus);
    band(c, t + 0.012, 0.34, "highpass", 5200, 0.7, 0.1, 0.004, 0.3, bus, 4200);
  }

  /* (v97) 방패에 맞은 탄: 강철판이 튕겨 나가는 소리 — 짧고 단단한 "팅"에
     삐잉 하는 금속 잔향을 얹는다. 총성에 묻히지 않게 배음이 높고 짧다. */
  function ting() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const v = 0.94 + Math.random() * 0.12;
    band(c, t, 0.03, "highpass", 5200 * v, 0.8, 0.32, 0.0005, 0.02, bus);
    ping(c, t, 2450 * v, 0.13, 0.2, bus);
    ping(c, t + 0.004, 3680 * v, 0.1, 0.13, bus);
    ping(c, t + 0.012, 5160 * v, 0.07, 0.08, bus);
    thump(c, t, 320, 150, 0.06, 0.13, bus, "triangle");
  }

  /* (v168) voices of the things there are to shoot: a temple bell, the
     air-raid siren, water and rockets, loudspeaker feedback, bees */
  function bell() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    [[98, 0.2, 2.6], [196, 0.24, 2.2], [235, 0.12, 1.7], [294, 0.1, 1.5], [466, 0.08, 1.0], [698, 0.05, 0.6]].forEach((q) => ping(c, t, q[0] * (0.995 + Math.random() * 0.01), q[2], q[1], bus));
    band(c, t, 0.05, "bandpass", 900, 0.8, 0.2, 0.001, 0.05, bus);
  }
  function sweep(type, pts, vol, lp) {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), end = pts[pts.length - 1][0];
    o.type = type; o.frequency.setValueAtTime(pts[0][1], t); pts.slice(1).forEach((p) => o.frequency.linearRampToValueAtTime(p[1], t + p[0]));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08); g.gain.setValueAtTime(vol, t + end * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + end);
    f.type = "lowpass"; f.frequency.value = lp; o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + end + 0.05);
  }
  function wail() { sweep("sawtooth", [[0, 240], [1.3, 620], [2.0, 620], [3.4, 250]], 0.07, 1500); sweep("sawtooth", [[0, 300], [1.3, 770], [2.0, 770], [3.4, 310]], 0.045, 1700); }
  function screech() { sweep("square", [[0, 900], [0.25, 2300], [0.6, 2050], [1.3, 2450], [1.8, 1100]], 0.035, 5200); }
  function buzz() { sweep("sawtooth", [[0, 190], [0.2, 236], [0.45, 205], [0.7, 244], [0.95, 196]], 0.05, 1300); }
  function whoosh() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    band(c, t, 0.7, "bandpass", 700 + Math.random() * 500, 0.7, 0.2, 0.06, 0.6, bus);
    band(c, t + 0.05, 0.6, "highpass", 2600, 0.5, 0.06, 0.08, 0.5, bus);
  }

  /* (v97) 자폭 드론의 접근 경고: 조여 오는 두 음 사이렌. distance(0~1)가
     가까울수록 음이 올라간다. 드론이 부를 때만 울리므로 남발되지 않는다. */
  function siren(near) {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const k = Math.max(0, Math.min(1, near || 0));
    const f = 760 + k * 620;
    const o = c.createOscillator();
    o.type = "square";
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * 1.34, t + 0.1);
    o.frequency.linearRampToValueAtTime(f, t + 0.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 + k * 0.05, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f * 1.6; bp.Q.value = 1.1;
    o.connect(bp); bp.connect(g); g.connect(bus);
    o.start(t); o.stop(t + 0.26);
  }

  /* (v97) 변압기가 터질 때의 전기 아크: 푸른 지직임 여러 갈래 + 짧은 폭음 */
  function zap() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 5; i++) {
      band(c, t + i * 0.035, 0.06, "bandpass", 2600 + Math.random() * 3600, 3.5, 0.16, 0.0005, 0.04, bus);
    }
    band(c, t, 0.2, "highpass", 4200, 0.7, 0.22, 0.001, 0.12, bus);
    ping(c, t, 1900, 0.12, 0.1, bus);
    thump(c, t, 120, 46, 0.26, 0.4, bus, "sine");
  }

  /* a headshot: a bright, short metallic tink two octaves above the hit
     thud, so a skull hit is heard before it is read on the screen */
  function crit() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const v = 0.98 + Math.random() * 0.05;
    band(c, t, 0.03, "highpass", 6200 * v, 0.9, 0.42, 0.0006, 0.018, bus);
    ping(c, t, 1760 * v, 0.075, 0.12, bus);
    ping(c, t + 0.045, 2640 * v, 0.11, 0.1, bus);
    ping(c, t + 0.085, 3520 * v, 0.09, 0.055, bus);
    thump(c, t, 640, 240, 0.06, 0.14, bus, "triangle");
  }

  /* ---- (v119) combat feedback layer: combo ladder, combo break, fever, boss klaxon, player hit ---- */
  let lastComboUp = 0;
  /* a rising tick as the streak climbs; each tier lifts the note, so the ear
     hears "the number went up" before the HUD chip is glanced at */
  function comboUp(n) {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const now = performance.now();
    if (now - lastComboUp < 46) return;
    lastComboUp = now;
    const k = Math.max(0, (n || 1) - 1);
    const tier = k >= 23 ? 3 : k >= 15 ? 2 : k >= 7 ? 1 : 0;
    const base = [660, 784, 880, 1046][tier];
    const t = c.currentTime;
    ping(c, t, base, 0.07, 0.1 + tier * 0.018, bus);
    ping(c, t + 0.04, base * 1.5, 0.09, 0.075 + tier * 0.016, bus);
    band(c, t, 0.03, "bandpass", 3200, 2.6, 0.045, 0.0006, 0.022, bus);
    if (tier >= 2) ping(c, t + 0.08, base * 2, 0.11, 0.05 + (tier - 2) * 0.02, bus);
  }
  /* the streak died to the clock or to a hit: a short, soft step down */
  function comboBreak() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    ping(c, t, 520, 0.09, 0.075, bus);
    ping(c, t + 0.07, 350, 0.13, 0.065, bus);
    band(c, t, 0.12, "lowpass", 700, 0.8, 0.09, 0.002, 0.08, bus);
  }
  /* fever ignites: a bright fanfare arpeggio over a low push */
  function fever() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const notes = [523, 659, 784, 1046, 1318, 1568];
    for (let i = 0; i < notes.length; i++) {
      const tt = t + i * 0.055;
      ping(c, tt, notes[i], 0.22, 0.13 - i * 0.008, bus);
      ping(c, tt, notes[i] * 2, 0.1, 0.035, bus);
    }
    thump(c, t, 150, 60, 0.4, 0.5, bus, "sine");
    band(c, t + 0.05, 0.55, "highpass", 4800, 0.7, 0.11, 0.02, 0.45, bus, 6500);
    band(c, t + 0.02, 0.4, "bandpass", 1400, 0.6, 0.12, 0.01, 0.3, bus, 2600);
  }
  /* boss warning / phase klaxon: three two-tone sweeps with a low throb */
  function bossAlarm() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.3;
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(392, tt);
      o.frequency.linearRampToValueAtTime(587, tt + 0.12);
      o.frequency.linearRampToValueAtTime(392, tt + 0.24);
      const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 760; bp.Q.value = 1.6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.exponentialRampToValueAtTime(0.15, tt + 0.015);
      g.gain.setValueAtTime(0.15, tt + 0.19);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.26);
      o.connect(bp); bp.connect(g); g.connect(bus);
      o.start(tt); o.stop(tt + 0.3);
      ping(c, tt, 784, 0.12, 0.06, bus);
    }
    thump(c, t, 110, 44, 0.8, 0.42, bus, "sine");
    band(c, t, 0.7, "lowpass", 520, 0.7, 0.16, 0.01, 0.6, bus, 220);
  }
  /* the player is hit: a chest-level thud, a rag of noise and a short ring */
  function hurt() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    thump(c, t, 130, 42, 0.26, 0.8, bus, "sine");
    thump(c, t, 260, 90, 0.1, 0.3, bus, "triangle");
    band(c, t, 0.14, "bandpass", 520, 0.8, 0.5, 0.001, 0.1, bus, 260);
    band(c, t, 0.05, "highpass", 3600, 0.8, 0.22, 0.0008, 0.03, bus);
    ping(c, t + 0.01, 1900, 0.14, 0.05, bus);
  }

  /* ------------------------------------------------------------------
     Voice: hit and death grunts — "윽!" when a soldier is only winged,
     a falling "으악!" when the round puts him down.

     No samples: a sawtooth glottal source with a pitch envelope and a
     slow vibrato feeds three parallel bandpass formant resonators, so the
     vowel itself is synthesised. The death cry starts on a closed 으 and
     glides its formants to an open 악 while the pitch collapses, then the
     breath runs out into a chest rattle.
     (v33) back by request: this synthesized voice, not the recordings.
     ------------------------------------------------------------------ */
  const FORMANTS = {
    eu: [318, 1265, 2390],   // 으 / 윽
    a:  [790, 1215, 2520]    // 아 / 악
  };
  let lastGruntAt = 0;
  let liveGrunt = 0;

  function playHitGrunt(fatal) {
    if (muted()) return false;
    let c = null;
    try { c = ac(); } catch (e) { return false; }
    if (!c) return false;
    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (nowMs - lastGruntAt < (fatal ? 70 : 45)) return false;
    if (liveGrunt > 4) return false;
    lastGruntAt = nowMs;
    liveGrunt++;

    fatal = !!fatal;
    const t = c.currentTime + 0.02;
    const pv = 0.88 + Math.random() * 0.27;          // 0.88 ~ 1.15
    const dur = fatal ? 0.62 + Math.random() * 0.12 : 0.22 + Math.random() * 0.06;
    const base = (fatal ? 134 : 156) * pv;

    // --- glottal source: pitch jumps on the hit, then collapses
    const glottal = c.createOscillator();
    glottal.type = "sawtooth";
    glottal.frequency.setValueAtTime(base * 1.06, t);
    if (fatal) {
      glottal.frequency.linearRampToValueAtTime(base * 1.26, t + 0.06);
      glottal.frequency.exponentialRampToValueAtTime(base * 0.66, t + dur * 0.72);
      glottal.frequency.exponentialRampToValueAtTime(base * 0.42, t + dur);
    } else {
      glottal.frequency.exponentialRampToValueAtTime(base * 0.72, t + dur);
    }
    // a second source a hair flat thickens it into a human throat
    const glottal2 = c.createOscillator();
    glottal2.type = "sawtooth";
    glottal2.detune.value = -9;
    glottal2.frequency.setValueAtTime(base * 1.06, t);
    if (fatal) {
      glottal2.frequency.linearRampToValueAtTime(base * 1.26, t + 0.06);
      glottal2.frequency.exponentialRampToValueAtTime(base * 0.66, t + dur * 0.72);
      glottal2.frequency.exponentialRampToValueAtTime(base * 0.42, t + dur);
    } else {
      glottal2.frequency.exponentialRampToValueAtTime(base * 0.72, t + dur);
    }
    // voice wobble
    const vib = c.createOscillator();
    vib.frequency.value = 6.2 + Math.random() * 2.8;
    const vibGain = c.createGain();
    vibGain.gain.value = base * (fatal ? 0.05 : 0.032);
    vib.connect(vibGain);
    vibGain.connect(glottal.frequency);

    const src = c.createGain();
    src.gain.value = 0.62;
    glottal.connect(src);
    glottal2.connect(src);

    // --- breath through the open throat
    const breath = c.createBufferSource();
    breath.buffer = noise(c, Math.max(dur, 0.06));
    const bf = c.createBiquadFilter();
    bf.type = "bandpass";
    bf.frequency.setValueAtTime(1500 * pv, t);
    bf.Q.value = 1.1;
    if (fatal) bf.frequency.exponentialRampToValueAtTime(680, t + dur);
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.exponentialRampToValueAtTime(fatal ? 0.15 : 0.09, t + 0.02);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.82);
    breath.connect(bf);
    bf.connect(bg);
    bg.connect(bus);

    // --- vowel envelope
    const out = c.createGain();
    const lvl = fatal ? 0.46 : 0.3;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(lvl, t + 0.014);
    out.gain.setValueAtTime(lvl, t + Math.max(0.02, dur * 0.55));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(bus);

    // --- formants 으 → 악 (the death cry opens into the 악)
    const V1 = FORMANTS.eu.map((f) => f * pv);
    const V2 = FORMANTS.a.map((f) => f * pv);
    for (let i = 0; i < 3; i++) {
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = i === 0 ? 5.5 : 8.5;
      f.frequency.setValueAtTime(V1[i], t);
      if (fatal) f.frequency.exponentialRampToValueAtTime(V2[i], t + 0.16);
      const g = c.createGain();
      g.gain.value = (i === 0 ? 1 : i === 1 ? 0.58 : 0.22) * (fatal ? 1 : 0.92);
      src.connect(f);
      f.connect(g);
      g.connect(out);
    }

    // the catch in the throat that opens the word
    band(c, t, 0.03, "bandpass", 700 * pv, 2.2, fatal ? 0.18 : 0.22, 0.001, 0.02, bus);
    // the rattle at the bottom of the scream
    if (fatal) {
      band(c, t + dur * 0.55, 0.24, "bandpass", 620, 1.4, 0.09, 0.02, 0.2, bus, 380);
      thump(c, t + dur * 0.5, 112 * pv, 60, 0.34, 0.14, bus, "triangle");
    }

    const stopAt = t + dur + 0.08;
    [glottal, glottal2, vib, breath].forEach((n) => {
      try { n.start(t); n.stop(stopAt); } catch (e) {}
    });
    const ms = Math.max(60, (dur + 0.15) * 1000);
    setTimeout(() => { liveGrunt = Math.max(0, liveGrunt - 1); }, ms);
    return true;
  }

  /* (v70) the RPG: the tube's deep thump, the motor's rising hiss as the
     rocket leaves, a metal clank and the tail of the launch down the street */
  function rpg() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const v = 0.96 + Math.random() * 0.08;
    thump(c, t, 132 * v, 42, 0.22, 0.9, bus, "sine");
    thump(c, t, 68 * v, 32, 0.44, 0.52, bus, "triangle");
    band(c, t, 0.12, "lowpass", 820, 0.8, 0.5, 0.002, 0.09, bus);
    /* the motor: a hiss that climbs, then thins out behind the rocket */
    band(c, t + 0.03, 0.62, "highpass", 1500 * v, 0.6, 0.26, 0.012, 0.5, bus, 9000);
    band(c, t + 0.06, 0.5, "bandpass", 2800, 0.9, 0.1, 0.05, 0.4, bus);
    ping(c, t + 0.02, 420 * v, 0.07, 0.05, bus);
    band(c, t + 0.1, 0.8, "lowpass", 700, 0.5, 0.12, 0.03, 0.7, bus, 240);
  }

  function boom() {
    if (muted()) return;
    const c = ac(); if (!c) return;
    if (playSample("explosion", 0.95, 0.85 + Math.random() * 0.3)) return;
    const t = c.currentTime;
    // ignition crack
    band(c, t, 0.06, "highpass", 3200, 0.6, 0.8, 0.0008, 0.03, bus);
    band(c, t, 0.2, "bandpass", 1400, 0.7, 0.5, 0.002, 0.1, bus, 600);
    // low body
    thump(c, t, 98, 26, 0.75, 0.95, bus, "sine", 0.5);
    thump(c, t + 0.01, 62, 22, 0.95, 0.5, bus, "triangle");
    band(c, t, 0.7, "lowpass", 380, 0.6, 0.55, 0.004, 0.55, bus, 120);
    // debris crackle
    for (let i = 0; i < 9; i++) {
      const dt = 0.12 + Math.random() * 0.75;
      band(c, t + dt, 0.05, "bandpass", 1800 + Math.random() * 2600, 2.2, 0.04 + Math.random() * 0.09, 0.001, 0.03, bus);
    }
    // heavy room tail
    band(c, t + 0.03, 0.9, "lowpass", 900, 0.5, 0.3, 0.02, 0.8, comp);
  }


  /* ------------------------------------------------------------------
     (v107) Built-in BGM — ten stage themes, a boss arrangement of each,
     and the title / menu theme. Everything is synthesised here from
     oscillators, filtered noise and a tempo delay (no samples, no
     third-party audio code).

     Each song is an 8-bar loop (128 sixteenth steps) that follows its own
     chord progression. Layers:
       · bass  — sub sine + filtered saw + a short pluck for small speakers
       · pad   — detuned chord swell that follows the bar's chord
       · arp   — chord-tone pluck / bell figure (8th or 16th notes)
       · lead  — a two-bar melody written as scale degrees of the bar's
                 chord, so every phrase stays consonant as the harmony
                 moves; timbre per song (saw / sq / tri / bell / tine)
       · drums — kick, snare with ghost notes, hats, open hat, rim, toms,
                 crash and a rolling fill at the end of each half
     Boss mode raises the tempo, doubles the hats, adds extra kicks, a low
     brass stab on the downbeat and a double-time arp. The bus runs through
     a DynamicsCompressor and a soft-clip WaveShaper and then a master gain
     that fades in / out for pause, mute and song changes.
     ------------------------------------------------------------------ */
  const _ = null;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  /* scale offsets from a chord root, indexed by scale degree 0..15
     (0 root, 1 2nd, 2 3rd, 3 4th, 4 5th, 5 6th, 6 7th, 7 octave, 8 9th...) */
  const QUAL = {
    m:   [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24, 26],
    M:   [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24, 26],
    sus: [0, 2, 5, 7, 10, 12, 14, 17, 19, 22, 24, 26, 29, 31, 34, 36],
    dim: [0, 2, 3, 5, 6, 8, 9, 12, 14, 15, 17, 18, 20, 21, 24, 26]
  };
  /* chord tones (semitones from the root) for pads, arps and brass stabs */
  const CHORD = {
    m: [0, 3, 7, 10], M: [0, 4, 7, 11], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
    sus: [0, 5, 7, 10], dim: [0, 3, 6, 9], "5": [0, 7, 12, 19]
  };
  const KITS = {
    drive:   { kick: [0, 4, 8, 12], snare: [4, 12], ghost: [7, 15], hat: 2, ohat: [14], crash: 1 },
    march:   { kick: [0, 6, 8, 14], snare: [4, 12], ghost: [2, 10, 15], hat: 2, ohat: [14], crash: 1 },
    gallop:  { kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], ghost: [10, 15], hat: 2, ohat: [14], crash: 1 },
    half:    { kick: [0, 10], snare: [8], ghost: [14], rim: [4, 12], hat: 2, ohat: [14], crash: 1, snareG: 0.16 },
    creep:   { kick: [0, 8], snare: [], ghost: [12], rim: [4, 12, 15], hat: 4, tok: [2, 6, 10, 14], crash: 0 },
    assault: { kick: [0, 4, 8, 12, 14], snare: [4, 12], ghost: [2, 6, 10, 15], hat: 2, ohat: [14], crash: 1 },
    title:   { kick: [0, 8], kickG: 0.3, snare: [], ghost: [12], ghostG: 0.045, rim: [4, 12], hat: 2, hatG: 0.42, ohat: [14], crash: 0, fill: false }
  };
  /* 16-step bass grooves: 0 rest, 1 root, 2 octave up, 3 fifth */
  const BASSES = {
    drive:   [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 2, 0],
    march:   [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0],
    gallop:  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 2, 0],
    half:    [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    creep:   [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 3, 0],
    assault: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 2, 3],
    title:   [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
  };
  /* Melodies: scale degrees of each bar's chord (0 root, 2 3rd, 4 5th, 7 octave,
     8 9th, 9 10th), two bars per phrase. form = [A, A, B, A] across 8 bars. */
  const SONGS = {
    seoul: {
      bpm: 138, roots: [40, 36, 43, 38, 40, 36, 43, 47], q: ["m", "M", "M", "M", "m", "M", "M", "m"],
      form: [0, 0, 1, 0],
      mel: [
        [2, _, _, 4, _, _, 6, _, 5, _, 4, _, 2, _, 1, _, 2, _, _, 4, _, _, 7, _, 6, _, 4, _, 2, _, 1, 0],
        [4, _, _, 6, _, _, 8, _, 7, _, 6, _, 4, _, 2, _, 4, _, _, 5, _, _, 7, _, 8, _, 7, _, 4, _, 2, _]
      ],
      lead: "saw", leadLen: 2.3, arp: 0.5, arpRate: 2, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.35, padT: "tri", bass: "drive", kit: "drive"
    },
    fall: {
      bpm: 116, roots: [38, 34, 43, 45, 38, 34, 41, 45], q: ["m", "M", "m", "M", "m", "M", "M", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [2, _, _, _, 4, _, _, _, 6, _, _, _, 5, _, 4, _, 2, _, _, _, 4, _, _, _, 7, _, _, _, 5, _, _, _],
        [4, _, _, _, 6, _, _, _, 8, _, _, _, 7, _, 6, _, 4, _, _, _, 6, _, _, _, 7, _, 6, _, 4, _, _, _]
      ],
      lead: "bell", leadLen: 5.2, arp: 0.42, arpRate: 4, arpT: "bell", arpShape: [0, 2, 1, 3],
      pad: 0.95, padT: "saw", bass: "half", kit: "half"
    },
    retreat: {
      bpm: 132, roots: [45, 41, 48, 43, 45, 41, 38, 40], q: ["m", "M", "M", "M", "m", "M", "m", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [7, _, 7, 8, _, 7, 6, _, 5, _, 4, _, 5, _, 6, _, 7, _, 4, _, 7, _, 9, _, 8, _, 7, _, 4, _, 2, _],
        [6, _, 6, 7, _, 6, 5, _, 4, _, 2, _, 4, _, 5, _, 6, _, 6, 7, _, 6, 5, _, 4, _, 2, _, 4, _, 2, _]
      ],
      lead: "sq", leadLen: 1.6, arp: 0.45, arpRate: 2, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.24, padT: "tri", bass: "march", kit: "march"
    },
    heritage: {
      bpm: 140, roots: [45, 41, 50, 43, 45, 41, 50, 40], q: ["m", "M", "m", "M", "m", "M", "m", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [0, _, 2, _, 4, _, 5, _, 4, _, 2, _, 0, _, 1, _, 0, _, 2, _, 5, _, 4, _, 2, _, 0, _, 1, _, 0, _],
        [4, _, 5, _, 7, _, 5, _, 4, _, 2, _, 4, _, 5, _, 5, _, 4, _, 2, _, 1, _, 2, _, 4, _, 5, _, 7, _]
      ],
      lead: "saw", leadLen: 2.0, arp: 0.36, arpRate: 2, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.3, padT: "tri", bass: "gallop", kit: "gallop", tok: true
    },
    perimeter: {
      bpm: 146, roots: [36, 44, 39, 46, 36, 44, 41, 43], q: ["m", "M", "M", "M", "m", "M", "m", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [7, _, 7, 8, _, 7, 6, _, 5, _, 4, _, 5, _, 6, _, 7, _, 8, _, 9, _, 8, _, 7, _, 4, _, 6, _, 5, _],
        [9, _, 8, _, 7, _, 6, _, 7, _, 8, _, 9, _, 10, _, 9, _, 8, _, 7, _, 6, _, 5, _, 6, _, 7, _, 9, _]
      ],
      lead: "saw", leadLen: 1.8, arp: 0.55, arpRate: 1, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.3, padT: "tri", bass: "assault", kit: "march"
    },
    landing: {
      bpm: 150, roots: [38, 36, 34, 36, 38, 36, 34, 45], q: ["m", "M", "M", "M", "m", "M", "M", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [4, _, 4, 5, 6, _, 4, _, 7, _, 6, _, 5, _, 4, _, 5, _, 5, 6, 7, _, 5, _, 8, _, 7, _, 6, _, 5, _],
        [7, _, 6, _, 5, _, 4, _, 5, _, 6, _, 7, _, 9, _, 8, _, 7, _, 6, _, 5, _, 5, _, 6, _, 7, _, 5, _]
      ],
      lead: "sq", leadLen: 2.0, arp: 0.55, arpRate: 1, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.4, padT: "tri", bass: "drive", kit: "assault"
    },
    dmz: {
      bpm: 126, roots: [47, 43, 50, 45, 47, 43, 40, 42], q: ["m", "M", "M", "M", "m", "M", "m", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [2, _, _, 3, _, _, 5, _, 4, _, _, 3, _, _, 2, _, 3, _, _, 5, _, _, 4, _, 2, _, _, 1, _, _, 2, _],
        [5, _, _, 4, _, _, 3, _, 4, _, _, 5, _, _, 7, _, 6, _, _, 5, _, _, 4, _, 3, _, _, 4, _, _, 5, _]
      ],
      lead: "tri", leadLen: 4.6, arp: 0.45, arpRate: 4, arpT: "bell", arpShape: [0, 2, 1, 3],
      pad: 0.85, padT: "saw", bass: "creep", kit: "creep", leadG: 0.9
    },
    summit: {
      bpm: 134, roots: [42, 38, 45, 40, 42, 38, 47, 49], q: ["m", "M", "M", "M", "m", "M", "m", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [2, _, 4, _, 5, _, 4, _, 2, _, 0, _, 1, _, 2, _, 4, _, 6, _, 5, _, 4, _, 2, _, 1, _, 2, _, 4, _],
        [7, _, 6, _, 5, _, 4, _, 5, _, 6, _, 7, _, 8, _, 8, _, 7, _, 6, _, 4, _, 4, _, 5, _, 6, _, 7, _]
      ],
      lead: "saw", leadLen: 2.2, arp: 0.55, arpRate: 2, arpT: "bell", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.85, padT: "tri", bass: "march", kit: "march"
    },
    pyongyang: {
      bpm: 142, roots: [43, 39, 46, 41, 43, 39, 48, 38], q: ["m", "M", "M", "M", "m", "M", "m", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [0, _, 2, _, 4, _, 3, 2, 1, _, 0, _, 1, _, 0, _, 2, _, 5, _, 6, _, 5, _, 4, _, 2, _, 1, _, 2, _],
        [6, _, 7, _, 5, _, 3, _, 4, _, 5, _, 6, _, 8, _, 7, _, 6, _, 5, _, 1, _, 4, _, 6, _, 8, _, 6, _]
      ],
      lead: "saw", leadLen: 2.2, arp: 0.45, arpRate: 2, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.6, padT: "saw", bass: "march", kit: "march", bassG: 1.12, tok: true
    },
    paektu: {
      bpm: 148, roots: [40, 36, 38, 47, 40, 36, 41, 47], q: ["m", "M", "M", "m", "m", "M", "M", "M"],
      form: [0, 0, 1, 0],
      mel: [
        [0, _, 2, _, 4, _, 7, _, 8, _, 7, _, 4, _, 0, _, 2, _, 4, _, 6, _, 7, _, 5, _, 4, _, 2, _, 0, _],
        [7, _, _, 8, _, _, 9, _, 8, _, 7, _, 6, _, 5, _, 6, _, _, 7, _, _, 9, _, 8, _, 7, _, 6, _, 4, _]
      ],
      lead: "saw", leadLen: 2.2, arp: 0.6, arpRate: 1, arpT: "pluck", arpShape: [0, 1, 2, 3, 2, 1, 2, 3],
      pad: 0.7, padT: "saw", bass: "assault", kit: "gallop", bassG: 1.06
    },
    /* (v107) title / menu: the dusk city diorama — deep green and gold,
       calm on the surface with a held breath underneath. 94 BPM, warm
       pad, tine arpeggio and a sparse motif over i–VI–III–VII. */
    title: {
      bpm: 94, roots: [40, 36, 43, 38, 40, 36, 45, 47], q: ["m", "maj7", "M", "M", "m", "maj7", "m", "m"],
      form: [0, 0, 1, 0],
      mel: [
        [2, _, _, 4, _, _, 7, _, 6, _, 4, _, 2, _, 0, _, 2, _, _, 4, _, _, 8, _, 7, _, 4, _, 2, _, 2, _],
        [4, _, _, 6, _, _, 8, _, 7, _, 6, _, 4, _, 1, _, 2, _, _, 4, _, _, 6, _, 5, _, 4, _, 2, _, 1, _]
      ],
      lead: "tine", leadLen: 6.0, leadG: 0.9, arp: 0.62, arpRate: 2, arpT: "tine", arpShape: [0, 2, 1, 3, 2, 1, 3, 2],
      pad: 1.0, padT: "tri", bass: "title", bassT: "sub", kit: "title", arpOct: 1
    }
  };

  const SEQ = {
    on: false, boss: false, song: "seoul", step: 0, next: 0, timer: null, ctx: null,
    bus: null, send: null, delay: null, out: null, comp: null, an: null
  };
  const BGM_VOL = 0.62;

  function musicOk() {
    try { if (typeof BGM !== "undefined" && BGM.isOn && !BGM.isOn()) return false; } catch (e) {}
    try { if (typeof AFX !== "undefined" && AFX.on && !AFX.on()) return false; } catch (e) {}
    return !muted();
  }

  /* one 2 s noise buffer per context, shared by every drum and pluck */
  let mNoiseBuf = null;
  function noiseBuf(c) {
    if (!mNoiseBuf || mNoiseBuf.sampleRate !== c.sampleRate) {
      const n = Math.floor(c.sampleRate * 2);
      mNoiseBuf = c.createBuffer(1, n, c.sampleRate);
      const d = mNoiseBuf.getChannelData(0);
      let x = 0x2f6e2b1;
      for (let i = 0; i < n; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; d[i] = (x >>> 0) / 2147483648 - 1; }
    }
    return mNoiseBuf;
  }

  function ensureChain(c) {
    if (SEQ.ctx === c && SEQ.bus) return;
    SEQ.ctx = c;
    mNoiseBuf = null;
    const bus = c.createGain(); bus.gain.value = 1;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 20; comp.ratio.value = 4.5; comp.attack.value = 0.005; comp.release.value = 0.24;
    const sh = c.createWaveShaper();
    const cv = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; cv[i] = Math.tanh(x * 1.3) * 0.94; }
    sh.curve = cv; sh.oversample = "2x";
    const lim = c.createGain(); lim.gain.value = 1;
    const out = c.createGain(); out.gain.value = 0.0001;
    let an = null;
    try { an = c.createAnalyser(); an.fftSize = 2048; } catch (e) {}
    bus.connect(comp); comp.connect(sh); sh.connect(lim); lim.connect(out);
    /* (v107) the analyser sits after the master gain so bgmLevel() reports
       the level actually sent to the output (post-fader) */
    if (an) { out.connect(an); an.connect(c.destination); } else out.connect(c.destination);
    /* tempo delay send for leads, arps, pads and brass */
    const send = c.createGain(); send.gain.value = 1;
    const delay = c.createDelay(1.2); delay.delayTime.value = 0.32;
    const dlp = c.createBiquadFilter(); dlp.type = "lowpass"; dlp.frequency.value = 2300;
    const fb = c.createGain(); fb.gain.value = 0.24;
    const wet = c.createGain(); wet.gain.value = 0.34;
    send.connect(delay); delay.connect(dlp); dlp.connect(fb); fb.connect(delay); dlp.connect(wet); wet.connect(bus);
    SEQ.bus = bus; SEQ.send = send; SEQ.delay = delay; SEQ.out = out; SEQ.comp = comp; SEQ.an = an;
  }

  /* ---- voices ---- */
  function mNoise(t, dur, type, freq, q, gain, sweep, dest) {
    const c = SEQ.ctx;
    const src = c.createBufferSource(); src.buffer = noiseBuf(c);
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 0.8;
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(90, sweep), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest || SEQ.bus);
    src.start(t, Math.random() * 1.4, dur + 0.03);
  }
  function mTone(t, type, midi, dur, peak, o) {
    o = o || {};
    const c = SEQ.ctx;
    const src = c.createOscillator(); src.type = type;
    src.frequency.setValueAtTime(hz(midi), t);
    if (o.glide) src.frequency.exponentialRampToValueAtTime(hz(o.glide), t + (o.glideT || dur));
    if (o.detune) src.detune.setValueAtTime(o.detune, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + (o.attack || 0.008));
    if (o.hold) g.gain.setValueAtTime(Math.max(0.0002, peak), t + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let tail = src;
    if (o.cut) {
      const f = c.createBiquadFilter(); f.type = "lowpass";
      f.frequency.setValueAtTime(o.cut, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(160, o.cut * (o.cutK || 0.45)), t + dur);
      f.Q.value = o.q || 0.7;
      src.connect(f); tail = f;
    }
    tail.connect(g);
    g.connect(o.dest || SEQ.bus);
    if (o.send) { const s = c.createGain(); s.gain.value = o.send; g.connect(s); s.connect(SEQ.send); }
    src.start(t); src.stop(t + dur + 0.04);
    return src;
  }
  function drKick(t, g) {
    const c = SEQ.ctx;
    const o = c.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(148, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.13);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g || 0.5, t + 0.004);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(gn); gn.connect(SEQ.bus); o.start(t); o.stop(t + 0.3);
    mNoise(t, 0.012, "highpass", 3600, 0.7, (g || 0.5) * 0.2);
  }
  function drSnare(t, g) {
    g = g || 0.2;
    mNoise(t, 0.13, "bandpass", 1850, 0.8, g, 1200);
    mTone(t, "triangle", 55, 0.085, g * 0.55, { glide: 38, attack: 0.002, cut: 800, send: 0.06 });
  }
  function drHat(t, g, open) { mNoise(t, open ? 0.14 : 0.035, "highpass", open ? 6800 : 7800, 0.8, g || 0.045); }
  function drRim(t, g) { mNoise(t, 0.02, "bandpass", 2600, 3.2, g || 0.1); mTone(t, "sine", 86, 0.04, (g || 0.1) * 0.5, { attack: 0.002 }); }
  function drTom(t, f, g) {
    const c = SEQ.ctx;
    const o = c.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g || 0.16, t + 0.004); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(gn); gn.connect(SEQ.bus); o.start(t); o.stop(t + 0.3);
  }
  function drCrash(t, g) { mNoise(t, 0.6, "highpass", 4600, 0.6, g || 0.07, 7000); mNoise(t, 0.3, "bandpass", 8200, 0.7, (g || 0.07) * 0.6); }

  function mBass(t, root, kind, dur, g) {
    const c = SEQ.ctx;
    const subM = root < 36 ? root + 12 : root;
    const sawM = root < 40 ? root + 12 : root;
    const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(hz(subM), t);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(0.23 * g, t + 0.008);
    gn.gain.setValueAtTime(0.23 * g, t + dur * 0.55);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.15);
    o.connect(gn); gn.connect(SEQ.bus); o.start(t); o.stop(t + dur * 1.2 + 0.05);
    const o2 = c.createOscillator(); o2.type = "sawtooth"; o2.frequency.setValueAtTime(hz(sawM), t);
    const f = c.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(620, t); f.frequency.exponentialRampToValueAtTime(190, t + dur); f.Q.value = 1.1;
    const g2 = c.createGain(); g2.gain.setValueAtTime(0.0001, t);
    g2.gain.exponentialRampToValueAtTime((kind === "sub" ? 0.08 : 0.17) * g, t + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
    o2.connect(f); f.connect(g2); g2.connect(SEQ.bus); o2.start(t); o2.stop(t + dur + 0.04);
    if (kind !== "sub") mTone(t, "square", sawM + 12, Math.min(0.12, dur), 0.04 * g, { attack: 0.004, cut: 900 });
  }
  function mPad(t, root, qName, dur, gain, timbre) {
    const c = SEQ.ctx;
    const tones = CHORD[qName] || CHORD.m;
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.7, dur * 0.3));
    out.gain.setValueAtTime(gain, t + dur * 0.86);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.45);
    const lp = c.createBiquadFilter(); lp.type = "lowpass";
    lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(800, t + dur + 0.4); lp.Q.value = 0.6;
    lp.connect(out); out.connect(SEQ.bus);
    const sg = c.createGain(); sg.gain.value = 0.5; out.connect(sg); sg.connect(SEQ.send);
    for (let i = 0; i < 4; i++) {
      const o = c.createOscillator(); o.type = timbre === "saw" ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(hz(root + tones[i]), t); o.detune.setValueAtTime(i % 2 ? 6 : -6, t);
      const og = c.createGain(); og.gain.value = i === 0 ? 0.55 : 0.4;
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.5);
    }
  }
  function mPluck(t, midi, timbre, gain) {
    const c = SEQ.ctx;
    if (timbre === "bell" || timbre === "tine") {
      const dur = timbre === "bell" ? 0.42 : 0.62;
      const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(hz(midi), t);
      const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.setValueAtTime(hz(midi) * (timbre === "tine" ? 2 : 2.01), t);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const g2 = c.createGain(); g2.gain.value = 0.26;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(SEQ.bus);
      const sg = c.createGain(); sg.gain.value = 0.45; g.connect(sg); sg.connect(SEQ.send);
      o.start(t); o2.start(t); o.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
      return;
    }
    const f = c.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(timbre === "sq" ? 2600 : 3200, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.16);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    f.connect(g); g.connect(SEQ.bus);
    const sg = c.createGain(); sg.gain.value = 0.35; g.connect(sg); sg.connect(SEQ.send);
    const o = c.createOscillator(); o.type = timbre === "sq" ? "square" : "triangle";
    o.frequency.setValueAtTime(hz(midi), t);
    o.connect(f); o.start(t); o.stop(t + 0.24);
  }
  function mLead(t, midi, dur, timbre, g) {
    const c = SEQ.ctx;
    g = g || 1;
    if (timbre === "saw") {
      [-7, 7].forEach((dt, i) => {
        const o = c.createOscillator(); o.type = "sawtooth";
        o.frequency.setValueAtTime(hz(midi), t); o.detune.setValueAtTime(dt, t);
        const f = c.createBiquadFilter(); f.type = "lowpass";
        f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(1300, t + dur); f.Q.value = 0.8;
        const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
        gn.gain.exponentialRampToValueAtTime((i ? 0.055 : 0.075) * g, t + 0.012);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(f); f.connect(gn); gn.connect(SEQ.bus);
        const sg = c.createGain(); sg.gain.value = 0.32; gn.connect(sg); sg.connect(SEQ.send);
        o.start(t); o.stop(t + dur + 0.04);
      });
      return;
    }
    if (timbre === "sq") {
      const o = c.createOscillator(); o.type = "square"; o.frequency.setValueAtTime(hz(midi), t);
      const o2 = c.createOscillator(); o2.type = "triangle"; o2.frequency.setValueAtTime(hz(midi - 12), t);
      const f = c.createBiquadFilter(); f.type = "lowpass";
      f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(900, t + dur);
      const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(0.085 * g, t + 0.01);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const g2 = c.createGain(); g2.gain.value = 0.5;
      o.connect(f); o2.connect(g2); g2.connect(f); f.connect(gn); gn.connect(SEQ.bus);
      const sg = c.createGain(); sg.gain.value = 0.3; gn.connect(sg); sg.connect(SEQ.send);
      o.start(t); o2.start(t); o.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
      return;
    }
    if (timbre === "tri") {
      const o = c.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(hz(midi), t);
      const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.setValueAtTime(hz(midi + 12), t);
      const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(1, t + Math.min(0.06, dur * 0.3));
      gn.gain.setValueAtTime(1, t + dur * 0.6);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const g1 = c.createGain(); g1.gain.value = 0.1 * g; const g2 = c.createGain(); g2.gain.value = 0.025 * g;
      o.connect(g1); o2.connect(g2); g1.connect(gn); g2.connect(gn); gn.connect(SEQ.bus);
      const sg = c.createGain(); sg.gain.value = 0.4; gn.connect(sg); sg.connect(SEQ.send);
      o.start(t); o2.start(t); o.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
      return;
    }
    /* bell / tine timbre */
    const durB = dur * (timbre === "tine" ? 1.9 : 1.6);
    const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(hz(midi), t);
    const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.setValueAtTime(hz(midi) * (timbre === "tine" ? 2 : 2.76), t);
    const o3 = c.createOscillator(); o3.type = "triangle"; o3.frequency.setValueAtTime(hz(midi), t);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(0.1 * g, t + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + durB);
    const g2 = c.createGain(); g2.gain.value = 0.26; const g3 = c.createGain(); g3.gain.value = 0.45;
    o.connect(gn); o2.connect(g2); g2.connect(gn); o3.connect(g3); g3.connect(gn); gn.connect(SEQ.bus);
    const sg = c.createGain(); sg.gain.value = 0.5; gn.connect(sg); sg.connect(SEQ.send);
    o.start(t); o2.start(t); o3.start(t);
    o.stop(t + durB + 0.05); o2.stop(t + durB + 0.05); o3.stop(t + durB + 0.05);
  }
  function mBrass(t, root, qName, dur, gain) {
    const c = SEQ.ctx;
    const tones = CHORD[qName] || CHORD.m;
    const f = c.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(760, t); f.frequency.exponentialRampToValueAtTime(300, t + dur); f.Q.value = 1;
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(gain, t + 0.025);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(gn); gn.connect(SEQ.bus);
    const sg = c.createGain(); sg.gain.value = 0.25; gn.connect(sg); sg.connect(SEQ.send);
    for (let i = 0; i < 3; i++) {
      const o = c.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(hz(root + tones[i]), t); o.detune.setValueAtTime(i % 2 ? 5 : -5, t);
      o.connect(f); o.start(t); o.stop(t + dur + 0.05);
    }
  }

  /* ---- sequencer ---- */
  function seqBpm(SG) {
    if (SEQ.boss && SEQ.song !== "title") return SG.bpmBoss || Math.min(SG.bpm + 14, Math.round(SG.bpm * 1.12));
    return SG.bpm;
  }
  function scaleNote(degree, root, qName) {
    const sc = QUAL[qName] || QUAL.m;
    const d = Math.max(0, Math.min(sc.length - 1, degree | 0));
    let base = root;
    while (base < 60) base += 12;
    while (base > 71) base -= 12;
    return base + sc[d];
  }
  function scheduleStep(step, t, spb) {
    const SG = SONGS[SEQ.song] || SONGS.seoul;
    const bars = SG.roots.length;
    const st = step % (bars * 16);
    const s = st % 16;
    const bar = Math.floor(st / 16);
    const root = SG.roots[bar];
    const qn = SG.q[bar];
    const chord = CHORD[qn] || CHORD.m;
    const boss = !!SEQ.boss && SEQ.song !== "title";
    const barDur = spb * 16;

    /* drums */
    const K = KITS[SG.kit || "drive"];
    if (K) {
      const kickG = K.kickG || 0.5;
      const ks = boss ? [0, 3, 6, 8, 11, 14] : K.kick;
      if (ks.indexOf(s) >= 0) drKick(t, s === 0 ? kickG : kickG * 0.86);
      if (K.snare && K.snare.indexOf(s) >= 0) drSnare(t, K.snareG || 0.2);
      if (K.ghost && K.ghost.indexOf(s) >= 0) drSnare(t, K.ghostG || 0.06);
      if (K.rim && K.rim.indexOf(s) >= 0) drRim(t, 0.11);
      if (K.tok && K.tok.indexOf(s) >= 0) mNoise(t, 0.03, "bandpass", 2100, 4, 0.055);
      if (SG.tok && (s === 0 || s === 8)) mNoise(t, 0.05, "bandpass", 520, 2.4, 0.08);
      const hatEvery = boss ? 1 : (K.hat || 2);
      if (s % hatEvery === 0) drHat(t, (s % 4 === 2 ? 0.042 : 0.026) * (K.hatG || 1) * (boss ? 1.15 : 1), false);
      if (K.ohat && K.ohat.indexOf(s) >= 0) drHat(t, 0.05 * (K.hatG || 1), true);
      if (K.crash && s === 0 && (bar === 0 || (bar === 4 && bars >= 8))) drCrash(t, bar === 0 ? 0.075 : 0.05);
      if (K.fill !== false && (bar === 3 || bar === 7) && s >= 12) {
        if (s >= 14) drTom(t, s === 14 ? 120 : 92, 0.13 + (s - 14) * 0.03);
        else drSnare(t, 0.09 + (s - 12) * 0.025);
      }
      if (boss && (s === 7 || s === 15)) drSnare(t, 0.1);
    }

    /* bass */
    const BP = BASSES[SG.bass || "drive"];
    const bn = BP ? BP[s] : 0;
    if (bn) {
      const off = bn === 2 ? 12 : bn === 3 ? 7 : 0;
      mBass(t, root + off, SG.bassT || "saw", spb * (SG.bassLen || 1.6), (SG.bassG || 1) * (boss ? 1.08 : 1));
    }

    /* chord pad at the top of each bar */
    if (s === 0 && SG.pad) mPad(t, root + 12, qn, barDur, 0.052 * SG.pad, SG.padT || "tri");

    /* arpeggio */
    if (SG.arp) {
      const rate = SG.arpRate || 2;
      if (s % rate === 0) {
        const shape = SG.arpShape || [0, 1, 2, 3, 2, 1, 2, 3];
        const idx = Math.floor(s / rate) % shape.length;
        const ci = shape[idx];
        const oct = (SG.arpOct && bar % 2 === 1) ? 12 : 0;
        const note = root + 12 + chord[ci % chord.length] + (ci >= chord.length ? 12 : 0) + oct;
        const lvl = 0.06 * SG.arp * (idx === 0 ? 1.15 : 1);
        mPluck(t, note, SG.arpT || "pluck", lvl);
        if (boss) mPluck(t + spb * 0.5, note + 12, SG.arpT || "pluck", lvl * 0.55);
      }
    }

    /* lead melody (scale degrees of the bar's chord) */
    const ph = (SG.form || [0, 0, 1, 0])[Math.floor(bar / 2) % 4];
    const mel = SG.mel[ph];
    const deg = mel ? mel[(bar % 2) * 16 + s] : null;
    if (deg != null) {
      const note = scaleNote(deg, root, qn);
      const d = spb * (SG.leadLen || 2.3);
      mLead(t, note, d, SG.lead || "saw", SG.leadG || 1);
      if (boss) mLead(t, note - 12, d * 0.8, "sq", 0.38);
    }

    /* boss: low brass stabs */
    if (boss) {
      if (s === 0) mBrass(t, root + 12, qn, barDur * 0.42, 0.085);
      if (bar % 2 === 1 && s === 8) mBrass(t, root + 12, qn, barDur * 0.2, 0.05);
    }
  }

  function applyTempo(c) {
    if (!SEQ.delay || !c) return;
    const SG = SONGS[SEQ.song] || SONGS.seoul;
    const spb = 60 / seqBpm(SG) / 4;
    try { SEQ.delay.delayTime.setTargetAtTime(Math.max(0.1, Math.min(0.7, spb * 3)), c.currentTime, 0.08); } catch (e) {}
  }
  function seqTick() {
    const c = SEQ.ctx;
    if (!SEQ.on || !c) return;
    if (c.state === "suspended" || c.state === "interrupted") { try { c.resume().catch(() => {}); } catch (e) {} return; }
    const SG = SONGS[SEQ.song] || SONGS.seoul;
    const spb = 60 / seqBpm(SG) / 4;
    const total = SG.roots.length * 16;
    if (SEQ.next < c.currentTime - 0.2) SEQ.next = c.currentTime + 0.05;
    while (SEQ.next < c.currentTime + 0.18) {
      try { scheduleStep(SEQ.step, SEQ.next, spb); } catch (e) { try { window.__bgmErr = String(e && e.stack || e); } catch (x) {} }
      SEQ.next += spb;
      SEQ.step = (SEQ.step + 1) % total;
    }
  }
  function startBgm(c) {
    const t = c.currentTime + 0.08;
    if (!SEQ.on) {
      try {
        SEQ.out.gain.cancelScheduledValues(t);
        SEQ.out.gain.setValueAtTime(0.0001, t);
        SEQ.out.gain.exponentialRampToValueAtTime(BGM_VOL, t + 0.6);
      } catch (e) {}
      SEQ.step = 0; SEQ.next = t; SEQ.on = true;
    } else {
      try { SEQ.out.gain.setTargetAtTime(BGM_VOL, c.currentTime, 0.2); } catch (e) {}
    }
    applyTempo(c);
    if (!SEQ.timer) SEQ.timer = setInterval(seqTick, 40);
    seqTick();
  }
  function bgm(on, boss) {
    let c = null;
    try { c = ac(); } catch (e) { return; }
    if (!c) return;
    if (!on) {
      SEQ.on = false;
      if (SEQ.timer) { clearInterval(SEQ.timer); SEQ.timer = null; }
      if (SEQ.out) { try { SEQ.out.gain.cancelScheduledValues(c.currentTime); SEQ.out.gain.setTargetAtTime(0.0001, c.currentTime, 0.1); } catch (e) {} }
      return;
    }
    if (!musicOk()) return;
    ensureChain(c);
    if (!SONGS[SEQ.song]) SEQ.song = "seoul";
    SEQ.boss = !!boss && SEQ.song !== "title";
    startBgm(c);
  }
  function menu(on) {
    if (!on) { bgm(false); return; }
    if (!musicOk()) return;
    let c = null;
    try { c = ac(); } catch (e) { return; }
    if (!c) return;
    ensureChain(c);
    if (SEQ.song !== "title") { SEQ.song = "title"; SEQ.step = 0; if (SEQ.on) SEQ.next = c.currentTime + 0.06; }
    SEQ.boss = false;
    startBgm(c);
  }
  function song(k) {
    if (!SONGS[k]) k = "seoul";
    if (SEQ.song === k) return;
    SEQ.song = k;
    if (SEQ.on && SEQ.ctx) { SEQ.step = 0; SEQ.next = SEQ.ctx.currentTime + 0.06; applyTempo(SEQ.ctx); }
  }
  function bgmLevel() {
    const s = SEQ;
    if (!s.an) return null;
    try {
      const buf = new Float32Array(s.an.fftSize);
      s.an.getFloatTimeDomainData(buf);
      let peak = 0, sum = 0;
      for (let i = 0; i < buf.length; i++) { const v = buf[i]; if (Math.abs(v) > peak) peak = Math.abs(v); sum += v * v; }
      return { peak: +peak.toFixed(4), rms: +Math.sqrt(sum / buf.length).toFixed(4), state: s.ctx && s.ctx.state, song: s.song, boss: !!s.boss, on: !!s.on, step: s.step, out: s.out ? +s.out.gain.value.toFixed(3) : 0, err: (typeof window !== "undefined" && window.__bgmErr) || null };
    } catch (e) { return null; }
  }

  if (typeof document !== "undefined") {
    const wake = () => {
      if (SEQ.ctx && SEQ.on && (SEQ.ctx.state === "suspended" || SEQ.ctx.state === "interrupted")) SEQ.ctx.resume().catch(() => {});
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
    window.addEventListener("focus", wake);
    window.addEventListener("pointerdown", wake, { passive: true });
  }

  const api = {
    bgm,
    shot,
    rifle,
    snipe,
    rpg,
    dry: dryFire,
    glass,
    shotgun,
    smg,
    clank,
    motor,
    loop,
    stopLoops,
    song,
    /* (v154) the soundtrack page: what there is to play */
    songs: () => Object.keys(SONGS),
    songBpm: (k) => (SONGS[k] ? SONGS[k].bpm : 0),
    menu,
    bgmLevel,
    reload,
    swap,
    hit,
    kill,
    crit,
    warn,
    counter,
    ting,
    bell, wail, screech, buzz, whoosh,
    siren,
    zap,
    boom,
    comboUp,
    comboBreak,
    fever,
    bossAlarm,
    hurt,
    playHitGrunt,
    grunt: playHitGrunt,
    unlock() {
      try {
        ac();
        if (typeof AFX !== "undefined" && AFX.warm) AFX.warm();
      } catch (e) {}
    }
  };
  /* (v139) voice cap: a chain of explosions or a crowd of hits used to start
     dozens of noise/oscillator voices in the same instant (crackle, CPU
     spikes on phones). Each one-shot kind may start at most `n` times per
     90 ms, and all capped one-shots together at most 14 per 120 ms; the
     extras are dropped, which the ear does not notice inside the burst. */
  const LIM = { t: [], k: {} };
  function capped(name, fn, n) {
    if (typeof fn !== "function") return fn;
    return function () {
      try {
        const now = (ctx && ctx.currentTime) || performance.now() / 1000;
        const g = LIM.t; while (g.length && now - g[0] > 0.12) g.shift();
        const q = LIM.k[name] || (LIM.k[name] = []); while (q.length && now - q[0] > 0.09) q.shift();
        if (q.length >= n || g.length >= 14) { LIM.dropped = (LIM.dropped || 0) + 1; return; }
        q.push(now); g.push(now);
      } catch (e) {}
      return fn.apply(this, arguments);
    };
  }
  [["shot", 4], ["hit", 3], ["kill", 2], ["crit", 2], ["boom", 2], ["zap", 2], ["ting", 2], ["counter", 2], ["hurt", 2], ["playHitGrunt", 2], ["grunt", 2]].forEach(([k, n]) => { api[k] = capped(k, api[k], n); });
  api.voiceStats = () => ({ dropped: LIM.dropped || 0 });
  window.GunSFX = api;
  try {
    if (typeof SFX !== "undefined") {
      SFX.pistol = shot;
      SFX.pistolDry = dryFire;
      SFX.pistolReload = reload;
      SFX.pistolHit = api.hit;
      SFX.pistolBoom = api.boom;
      SFX.hitGrunt = api.playHitGrunt;
    }
  } catch (e) {}
})();
