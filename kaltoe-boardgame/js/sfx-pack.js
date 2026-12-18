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
  const MAT = { omok: 'stone', baduk: 'stone', janggi: 'chess', chess: 'chess', uno: 'card' }[ID] || 'stone';
  // 말을 고를 때도 놓을 때와 같은 '딱' 소리 (체스·장기). 오목·바둑의 select 는 힌트 표시용이라 그대로 둔다.
  const PIECE_SELECT = MAT === 'chess';
  // 돌 게임은 따낼 때도 오목처럼 놓는 소리 한 번만 (따내기 전용 소리를 겹치지 않는다).
  const STONE = MAT === 'stone';
  const VARIANTS = MAT === 'card' ? ['card1', 'card2', 'card3'] : [1, 2, 3].map(i => 'dak_' + MAT + i);
  const CAPTURE = MAT === 'card' ? 'card1' : 'dak_' + MAT + '_cap';
  const EXTRA = MAT === 'card' ? ['card_draw', 'card_shuffle'] : [];
  const NAMES = VARIANTS.concat(MAT === 'card' || MAT === 'stone' ? [] : [CAPTURE], EXTRA, ['select', 'tap', 'check', 'win', 'lose', 'draw', 'solve', 'levelup', 'achieve', 'reward', 'hint', 'pop']);

  let ctx = null, master = null; const buf = {};
  function ac() {
    if (ctx) return ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C();
    // gentle bus compression so every cue sits at the same loudness on phone speakers
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.003; comp.release.value = 0.15;
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(comp); comp.connect(ctx.destination);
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

  function play(name, opt) {
    if (!SFX.isOn || !SFX.isOn()) return false;
    const c = ac(), b = buf[name]; if (!c || !b) return false;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
    const s = c.createBufferSource(); s.buffer = b;
    const o = opt || {};
    if (o.vary) s.playbackRate.value = 1 + (Math.random() - .5) * o.vary;
    if (o.rate) s.playbackRate.value *= o.rate;
    const g = c.createGain(); g.gain.value = (o.gain ?? 1) * (o.vary ? 0.9 + Math.random() * 0.15 : 1);
    s.connect(g); g.connect(master); s.start();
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
  wrap('check', () => { haptic('basicMedium'); return play('check'); });
  wrap('win', () => play('win'));
  wrap('lose', () => play('lose'));
  wrap('draw', () => play('draw'));
  // new cues used by the meta layer
  SFX.shuffle = () => play(MAT === 'card' ? 'card_shuffle' : 'tap');
  ['tap', 'solve', 'levelup', 'achieve', 'reward', 'hint', 'pop'].forEach(k => { SFX[k] = () => play(k, k === 'tap' ? { vary: .1 } : null); });
  SFX.suspend = function () { try { ctx && ctx.suspend(); } catch (e) {} return orig.suspend && orig.suspend.apply(SFX, arguments); };
  SFX.resume = function () { try { ctx && ctx.state === 'suspended' && ctx.resume(); } catch (e) {} return orig.resume && orig.resume.apply(SFX, arguments); };

  // a soft tick on every meta-layer button (sheets, cards, modals)
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.tg-hub button, .tg-sheet button, .tg-modal button, .tg-rbar button, .tg-row');
    if (b) SFX.tap();
  }, true);
  window.addEventListener('pointerdown', () => { const c = ac(); if (c && c.state === 'suspended') c.resume(); }, { once: true });
})();
