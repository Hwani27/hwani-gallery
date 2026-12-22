/* ===== 효과음 팩 — recorded-style samples (tools/gen-sounds.py, tools/gen-place-sounds.py) replace the synth beeps =====
   Loaded right after core.js so the UI layer (uix.js) wraps these methods as before.
   Each game gets its own material: 돌(오목·바둑) · 체스 말(체스·장기) · 카드(원카드).
   Falls back to the original synth sound until a sample is decoded. */
(function () {
  if (typeof SFX === 'undefined') return;
  const ID = window.GAME_ID;
  // 놓는 소리 (tools/gen-place-sounds.py): 바둑돌·나무 말은 짧고 단단한 '딱', 원카드는 카드를 내려놓는 '착'.
  // 예전 공용 '톡'(deep_tok)은 낮은 울림이 길게 남아 '띵' 하고 들렸다.
  // 바둑은 오목과 똑같은 돌 소리, 장기는 체스와 똑같은 말 소리를 쓴다 (정환님 12-18).
  const MAT = { omok: 'stone', baduk: 'stone', othello: 'stone', janggi: 'chess', chess: 'chess', uno: 'card' }[ID] || 'stone';
  // 말을 고를 때도 놓을 때와 같은 '딱' 소리 (체스·장기). 오목·바둑의 select 는 힌트 표시용이라 그대로 둔다.
  const PIECE_SELECT = MAT === 'chess';
  // 돌 게임은 따낼 때도 오목처럼 놓는 소리 한 번만 (따내기 전용 소리를 겹치지 않는다).
  const STONE = MAT === 'stone';
  const VARIANTS = MAT === 'card' ? ['card1', 'card2', 'card3'] : [1, 2, 3].map(i => 'dak_' + MAT + i);
  const CAPTURE = MAT === 'card' ? 'card1' : 'dak_' + MAT + '_cap';
  const EXTRA = MAT === 'card' ? ['card_draw', 'card_shuffle'] : [];
  const NAMES = VARIANTS.concat(MAT === 'card' || MAT === 'stone' ? [] : [CAPTURE], EXTRA, ['select', 'tap', 'check', 'win', 'lose', 'draw', 'solve', 'levelup', 'achieve', 'reward', 'hint', 'pop']);

  let ctx = null, master = null, bgmBus = null; const buf = {};
  /* ---- Phase 5: SFX · BGM 개별 볼륨(0~3단계, localStorage 'sfx_vol' · 'bgm_vol') ----
     효과음은 master GainNode, 배경음악은 bgmBus GainNode 로 따로 나눠 즉시 반영한다. */
  const readLv = (k) => { try { const v = parseInt(localStorage.getItem(k), 10); return (v >= 0 && v <= 3) ? v : 2; } catch (e) { return 2; } };
  const SFX_GAIN = [0, .5, .85, 1.05], BGM_GAIN = [0, .5, .8, 1.05];
  let sfxLv = readLv('sfx_vol'), bgmLv = readLv('bgm_vol');
  const coreOn = SFX.isOn.bind(SFX), coreToggle = SFX.toggle.bind(SFX);
  function applyGains() {
    if (master) master.gain.value = 0.9 * SFX_GAIN[sfxLv];
    if (bgmBus) bgmBus.gain.value = BGM_GAIN[bgmLv];
  }
  SFX.isOn = function () { return coreOn() && sfxLv > 0; };
  SFX.vol = () => sfxLv;
  SFX.bgmVol = () => bgmLv;
  SFX.setVol = function (n) {
    n = Math.max(0, Math.min(3, n | 0)); sfxLv = n;
    try { localStorage.setItem('sfx_vol', String(n)); } catch (e) {}
    if (n > 0) { if (!coreOn()) SFX.setOn(true); } else if (coreOn()) SFX.setOn(false);
    applyGains(); return sfxLv;
  };
  SFX.setBgmVol = function (n) {
    n = Math.max(0, Math.min(3, n | 0)); bgmLv = n;
    try { localStorage.setItem('bgm_vol', String(n)); } catch (e) {}
    applyGains(); return bgmLv;
  };
  SFX.toggle = function () {
    if (SFX.isOn()) { SFX.setOn(false); }
    else { if (sfxLv === 0) { sfxLv = 2; try { localStorage.setItem('sfx_vol', '2'); } catch (e) {} } SFX.setOn(true); }
    applyGains(); return SFX.isOn();
  };
  function wakeAc(c) { if (c && c.state !== 'running' && c.state !== 'closed') { try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
  function ac() {
    if (ctx) return ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C();
    // gentle bus compression so every cue sits at the same loudness on phone speakers
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.003; comp.release.value = 0.15;
    master = ctx.createGain(); master.gain.value = 0.9 * SFX_GAIN[sfxLv]; master.connect(comp); comp.connect(ctx.destination);
    bgmBus = ctx.createGain(); bgmBus.gain.value = BGM_GAIN[bgmLv]; bgmBus.connect(master);
    return ctx;
  }
  async function load(name) {
    try {
      const r = await fetch((window.APP_MODE ? '../sfx/' : 'sfx/') + name + '.mp3'); const ab = await r.arrayBuffer();
      const c = ac(); if (!c) return;
      buf[name] = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
    } catch (e) { /* keep the synth fallback */ }
  }
  NAMES.forEach(load);

  /* 동시 재생 상한: 소리는 최대 8개까지 겹치고(넘으면 가장 오래된 것을 끊어요),
     같은 소리를 30ms 안에 또 내면 한 번으로 쳐요(연쇄 뒤집기·연타에서 소리가 뭉개지지 않게). */
  const LIVE_MAX = 8, live = [], lastAt = {};
  function play(name, opt) {
    if (!SFX.isOn || !SFX.isOn()) return false;
    const c = ac(), b = buf[name]; if (!c || !b) return false;
    const now = c.currentTime;
    if (lastAt[name] != null && now - lastAt[name] < 0.03) return true;
    lastAt[name] = now;
    while (live.length >= LIVE_MAX) { const old = live.shift(); try { old.stop(); } catch (e) {} }
    wakeAc(c);
    const s = c.createBufferSource(); s.buffer = b;
    const o = opt || {};
    if (o.vary) s.playbackRate.value = 1 + (Math.random() - .5) * o.vary;
    if (o.rate) s.playbackRate.value *= o.rate;
    const g = c.createGain(); g.gain.value = (o.gain ?? 1) * (o.vary ? 0.9 + Math.random() * 0.15 : 1);
    s.connect(g); g.connect(master); s.start();
    live.push(s); s.onended = () => { const i = live.indexOf(s); if (i >= 0) live.splice(i, 1); };
    return true;
  }
  const pick = a => a[(Math.random() * a.length) | 0];
  // 진동은 Haptics 하나로만 나간다 — 설정에서 끄면 Toss.haptic 도 navigator.vibrate 도 멈춘다
  const haptic = (t, pattern) => { try { if (window.Haptics) return Haptics.fire(t, pattern); window.Toss && Toss.inToss && Toss.haptic(t); } catch (e) {} };

  const orig = Object.assign({}, SFX);
  const wrap = (key, fn) => { SFX[key] = function () { if (!fn.apply(this, arguments)) return orig[key] && orig[key].apply(SFX, arguments); }; };
  // 원카드: place = 더미에서 한 장 끌어오기(스윽), move = 카드 내기(착)
  wrap('place', () => { haptic('tickWeak'); return MAT === 'card' ? play('card_draw', { vary: .06 }) : play(pick(VARIANTS), { vary: .05 }); });
  wrap('move', () => { haptic('tickWeak'); return play(pick(VARIANTS), { vary: .05 }); });
  wrap('capture', () => { haptic('basicWeak'); return STONE ? true : play(CAPTURE, { vary: .04 }); });
  wrap('select', () => { if (PIECE_SELECT) { haptic('tickWeak'); return play(pick(VARIANTS), { vary: .05 }); } return play('select', { vary: .08, gain: .8 }); });
  // 알림용 '띵' (부장님 출장·힌트 표시) — 말 고르는 소리와 따로 둔다
  SFX.chime = () => play('select', { vary: .08, gain: .8 });
  // ---- 스토리 연출용 합성 효과음 (샘플 없이 Web Audio 로 만든다) ----
  function synthTone(freq, at, dur, type, gain, slideTo) {
    const c = ac(); if (!c) return;
    wakeAc(c);
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.18, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master || c.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  // 사내 방송 딩동 차임벨 (E6 → C6 + 종소리 배음)
  SFX.broadcast = () => {
    if (!SFX.isOn()) return;
    [[1318.5, 0, .5], [1046.5, .38, .7]].forEach(pr => {
      synthTone(pr[0], pr[1], pr[2], 'sine', .22);
      synthTone(pr[0] * 2, pr[1], pr[2] * .55, 'sine', .07);
      synthTone(pr[0] * 3.01, pr[1], pr[2] * .3, 'triangle', .03);
    });
  };
  // 강조 대사 — 짧게 올라가는 두 음
  SFX.emphasis = () => {
    if (!SFX.isOn()) return;
    synthTone(660, 0, .12, 'triangle', .13);
    synthTone(990, .07, .16, 'triangle', .15);
  };
  /* ---- Phase 3: 핵심 순간 SFX 차별화 + 절차적 BGM 변주 (Web Audio 합성만 사용) ----
     착수·뒤집기(flip)·콤보(combo)·위협(threat)·긴장 상승(phaseUp)·보스 등장(bossIn)을 샘플과 별개로 둔다. */
  function sfxAc(){ return SFX.isOn() ? ac() : null; }
  SFX.flip = (n) => { const c = sfxAc(); if (!c) return; const f = 440 + (((n || 1) - 1) % 5) * 44; synthTone(f, 0, .055, 'triangle', .11, f * .72); };
  SFX.combo = (n) => { if (!SFX.isOn()) return; n = Math.max(2, Math.min(8, n || 2)); const base = 520 * Math.pow(2, Math.min(5, n - 2) / 12); synthTone(base, 0, .1, 'triangle', .12); synthTone(base * 1.5, .06, .14, 'triangle', .13); if (n >= 4) synthTone(base * 2, .12, .16, 'sine', .08); };
  SFX.zing = () => { const c = sfxAc(); if (!c) return; try { const t = c.currentTime; const buf = c.createBuffer(1, Math.max(1, c.sampleRate * .12), c.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3200, t + .12); f.Q.value = .8; const g = c.createGain(); g.gain.value = .12; s.connect(f).connect(g).connect(master || c.destination); s.start(t); } catch (e) {} synthTone(1320, 0, .08, 'triangle', .06, 1760); };
  SFX.threat = () => { if (!SFX.isOn()) return; synthTone(196, 0, .18, 'sawtooth', .1, 146); synthTone(147, .12, .26, 'sawtooth', .12, 110); };
  SFX.phaseUp = () => { if (!SFX.isOn()) return; synthTone(392, 0, .12, 'triangle', .07); synthTone(523.3, .09, .16, 'triangle', .08); };
  SFX.bossIn = (s) => { if (!SFX.isOn()) return; synthTone(s >= 10 ? 73.4 : 98, 0, .5, 'sawtooth', .1); synthTone(s >= 10 ? 110 : 146.8, .16, .55, 'triangle', .12); };
  // ---- 절차적 BGM — 국면 긴장도에 맞춰 템포·음색이 미묘하게 바뀐다 ----
  //   6무드: calm → mid → tense → crisis → boss → bossPeak. 8분음표 아르페지오 + 낮은 베이스.
  //   효과음 스위치(SFX.on)와 앱 백그라운드(suspend)에 함께 따라간다. 오디오 파일 없이 합성만 쓴다.
  const BGM = {
    calm:     { bpm: 76,  root: 220,   scale: [0, 3, 7, 10, 12, 15], pattern: [0, null, 2, null, 1, null, 3, null], bass: [0, null, null, null, 0, null, null, null], wave: 'sine',     bgain: .045, bwave: 'sine',     bvol: .05 },
    mid:      { bpm: 88,  root: 220,   scale: [0, 3, 7, 10, 12, 15], pattern: [0, 2, 1, null, 2, 3, 2, null],       bass: [0, null, null, null, 0, null, null, null], wave: 'triangle', bgain: .045, bwave: 'sine',     bvol: .055 },
    tense:    { bpm: 100, root: 233.1, scale: [0, 3, 5, 7, 10, 12],  pattern: [0, 1, 2, 3, 2, 1, 2, null],          bass: [0, null, null, 0, 0, null, null, 0],       wave: 'triangle', bgain: .05,  bwave: 'triangle', bvol: .06 },
    crisis:   { bpm: 114, root: 233.1, scale: [0, 1, 5, 7, 8, 12],   pattern: [0, 2, 3, 2, 1, 3, 4, 3],             bass: [0, null, 0, 0, 0, null, 0, 0],             wave: 'square',   bgain: .032, bwave: 'triangle', bvol: .065 },
    boss:     { bpm: 106, root: 174.6, scale: [0, 1, 3, 5, 7, 8, 10, 12], pattern: [0, 2, 1, 4, 3, 2, 4, 3],        bass: [0, null, 0, null, 0, null, 0, 1],          wave: 'sawtooth', bgain: .028, bwave: 'triangle', bvol: .07 },
    bossPeak: { bpm: 128, root: 174.6, scale: [0, 1, 3, 5, 7, 8, 10, 12], pattern: [0, 2, 4, 2, 3, 5, 4, 6],        bass: [0, 0, 0, 1, 0, 0, 0, 1],                   wave: 'sawtooth', bgain: .03,  bwave: 'square',   bvol: .06 }
  };
  const bgm = { mood: null, timer: 0, next: 0, step: 0 };
  function bgmNote(freq, at, dur, wave, gain) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = Math.max(c.currentTime + .005, at);
    o.type = wave || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain), t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(bgmBus || master || c.destination); o.start(t); o.stop(t + dur + .03);
  }
  function bgmStep(m, step, t) {
    const s = step % 8, idx = m.pattern[s];
    if (idx != null) { const semi = m.scale[idx % m.scale.length] + (idx >= m.scale.length ? 12 : 0); bgmNote(m.root * Math.pow(2, semi / 12), t, .42, m.wave, m.bgain); }
    const b = m.bass[s];
    if (b != null) { const semi = m.scale[b % m.scale.length] - 12; bgmNote(m.root * Math.pow(2, semi / 12), t, .5, m.bwave, m.bvol); }
  }
  function bgmSchedule() {
    if (!bgm.mood || bgmLv <= 0) return;
    const c = ac(); if (!c || c.state !== 'running') return;
    const m = BGM[bgm.mood]; if (!m) return;
    const now = c.currentTime, spb = 60 / m.bpm / 2;
    if (bgm.next < now) bgm.next = now + .06;
    let guard = 0;
    while (bgm.next < now + .4 && guard++ < 8) { bgmStep(m, bgm.step, bgm.next); bgm.step++; bgm.next += spb; }
  }
  SFX.bgm = function (mood) {
    if (!mood || mood === 'off' || !BGM[mood]) { bgm.mood = null; bgm.step = 0; if (bgm.timer) { clearInterval(bgm.timer); bgm.timer = 0; } return; }
    if (bgm.mood === mood) return;
    bgm.mood = mood; bgm.step = 0; bgm.next = 0;
    const c = ac(); if (c && c.state === 'running') bgm.next = c.currentTime + .06;
    if (!bgm.timer) bgm.timer = setInterval(bgmSchedule, 120);
    bgmSchedule();
  };
  SFX.bgmMood = () => bgm.mood;
  SFX.bgmStop = () => SFX.bgm('off');
  wrap('check', () => { haptic('basicMedium'); return play('check'); });
  wrap('win', () => { try { SFX.bgm && SFX.bgm('off'); } catch (e) {} return play('win'); });
  wrap('lose', () => { try { SFX.bgm && SFX.bgm('off'); } catch (e) {} return play('lose'); });
  wrap('draw', () => { try { SFX.bgm && SFX.bgm('off'); } catch (e) {} return play('draw'); });
  // new cues used by the meta layer
  SFX.shuffle = () => play(MAT === 'card' ? 'card_shuffle' : 'tap');
  ['tap', 'solve', 'levelup', 'achieve', 'reward', 'hint', 'pop'].forEach(k => { SFX[k] = () => play(k, k === 'tap' ? { vary: .1 } : null); });
  SFX.suspend = function () { try { ctx && ctx.suspend(); } catch (e) {} return orig.suspend && orig.suspend.apply(SFX, arguments); };
  SFX.resume = function () { wakeAc(ctx); return orig.resume && orig.resume.apply(SFX, arguments); };

  // a soft tick on every meta-layer button (sheets, cards, modals)
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.tg-hub button, .tg-sheet button, .tg-modal button, .tg-rbar button, .tg-row');
    if (b) SFX.tap();
  }, true);
  // 아이폰은 전화·시리 뒤에 소리가 'interrupted' 로 멈춘 채 남아요. 첫 터치뿐 아니라 누를 때마다 살펴서 다시 켜요.
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, () => { if (!document.hidden) wakeAc(ac()); }, { passive: true, capture: true }));
})();
