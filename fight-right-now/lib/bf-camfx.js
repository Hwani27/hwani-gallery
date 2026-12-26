/*!
 * BFCamFX — 지금 바로 파이트! 순수 코드 키프레임·카메라 펀치 헬퍼 (v1.0.0)
 *
 * 외부 3D 툴(Blender·Mixamo·Spline)이나 라이브러리 없이, 배열 키프레임 트랙과
 * 2차 댐핑 스프링만으로 카메라 컷·줌·로우 앵글·셰이크를 계산하는 순수 함수 모음.
 * THREE / DOM 에 의존하지 않으므로 Node 에서도 그대로 시험할 수 있다.
 *
 *   track(keys)                 키프레임 트랙 컴파일  [{ t, v:[...], e:'outCubic' }]
 *   sampleTrack(track, t, out)  트랙 샘플링 (프레임 또는 초 단위 시간)
 *   clip({ name, tracks })      이름 붙은 트랙 묶음
 *   sampleClip(clip, t, out)    클립 샘플링 → { 트랙이름: [값...] }
 *   spring({ w, z })            펀치 임펄스용 스프링 (fov 줌인 / 롤)
 *   punchImpulse(lvl, opts)     강타 레벨·치명타·가드에 따른 펀치 임펄스 프리셋
 *   shakeOffset(phase, amp)     결정적(재현 가능) 셰이크 오프셋
 *   player()                    프레임 기반 클립 플레이어 (재생·스킵·완료 콜백)
 */
(function (root) {
  "use strict";

  var TAU = Math.PI * 2;

  /* ---------- easing ---------- */
  var EASE = {
    linear: function (t) { return t; },
    inQuad: function (t) { return t * t; },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    inOutQuad: function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    inCubic: function (t) { return t * t * t; },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOutCubic: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    outQuart: function (t) { return 1 - Math.pow(1 - t, 4); },
    outExpo: function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    smooth: function (t) { return t * t * (3 - 2 * t); },
    outBack: function (t) {
      var c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
  };

  function ease(e, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var f = typeof e === "function" ? e : (EASE[e] || EASE.linear);
    return f(t);
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function vlerp(a, b, t, out) {
    out = out || [];
    out.length = a.length;
    for (var i = 0; i < a.length; i++) out[i] = lerp(a[i], b[i], t);
    return out;
  }

  /* ---------- keyframe track ---------- */
  /* keys: [{ t:number, v:number[], e?:easing|string }] — t 오름차순으로 컴파일.
     구간 [k[i-1].t, k[i].t] 는 k[i].e 이징으로 보간한다. */
  function track(keys) {
    var K = (keys || []).map(function (k, i) {
      return { t: +k.t || 0, v: (k.v || []).slice(), e: k.e || (i ? "outCubic" : "linear") };
    }).sort(function (a, b) { return a.t - b.t; });
    if (!K.length) K.push({ t: 0, v: [0], e: "linear" });
    return { keys: K, t0: K[0].t, t1: K[K.length - 1].t, n: K[0].v.length };
  }

  function sampleTrack(tr, t, out) {
    var K = tr.keys, n = tr.n, i;
    out = out || new Array(n);
    out.length = n;
    if (t <= K[0].t) { for (i = 0; i < n; i++) out[i] = K[0].v[i]; return out; }
    var L = K[K.length - 1];
    if (t >= L.t) { for (i = 0; i < n; i++) out[i] = L.v[i]; return out; }
    var j = 1;
    while (j < K.length - 1 && K[j].t < t) j++;
    var a = K[j - 1], b = K[j], span = b.t - a.t;
    var u = span > 1e-9 ? ease(b.e, (t - a.t) / span) : 1;
    for (i = 0; i < n; i++) out[i] = lerp(a.v[i], b.v[i], u);
    return out;
  }

  /* ---------- clip (named tracks) ---------- */
  function clip(def) {
    def = def || {};
    var tracks = {}, dur = +def.dur || 0;
    var src = def.tracks || {};
    Object.keys(src).forEach(function (k) {
      var tr = (src[k] && !Array.isArray(src[k]) && src[k].keys) ? src[k] : track(src[k]);
      tracks[k] = tr;
      if (tr.t1 > dur) dur = tr.t1;
    });
    return {
      name: def.name || "",
      dur: def.dur != null ? +def.dur : dur,
      cut: !!def.cut,
      skippable: def.skippable !== false,
      tracks: tracks
    };
  }

  function sampleClip(cl, t, out) {
    out = out || {};
    Object.keys(cl.tracks).forEach(function (k) {
      out[k] = sampleTrack(cl.tracks[k], t, out[k]);
    });
    return out;
  }

  /* ---------- deterministic shake ---------- */
  /* trauma/amp 0..1, phase = 초. Math.random 을 쓰지 않아 같은 phase 는 같은 결과. */
  function shakeOffset(phase, amp) {
    var p = (phase || 0) * TAU;
    return {
      x: amp * 0.55 * Math.sin(p * 1.7 + 0.3) * Math.sin(p * 0.53 + 1.1),
      y: amp * 0.42 * Math.sin(p * 2.3 + 1.7),
      roll: amp * 0.05 * Math.sin(p * 1.3 + 2.1)
    };
  }

  /* ---------- punch spring (2차 댐핑) ---------- */
  /* kick(imp) → k 가 임펄스 방향으로 튀고 w/z 에 따라 복귀. fov 는 음수=줌인. */
  function spring(cfg) {
    cfg = cfg || {};
    var st = {
      k: 0, v: 0,
      w: cfg.w || 26, z: cfg.z == null ? 0.62 : cfg.z,
      min: cfg.min != null ? cfg.min : -24,
      max: cfg.max != null ? cfg.max : 8
    };
    st.kick = function (imp) { st.v += imp; };
    st.step = function (dt) {
      dt = clamp(dt, 0, 0.05);
      var a = -st.w * st.w * st.k - 2 * st.z * st.w * st.v;
      st.v += a * dt;
      st.k += st.v * dt;
      if (st.k < st.min) { st.k = st.min; if (st.v < 0) st.v = 0; }
      if (st.k > st.max) { st.k = st.max; if (st.v > 0) st.v = 0; }
      return st.k;
    };
    st.settle = function () { return Math.abs(st.k) < 0.01 && Math.abs(st.v) < 0.05; };
    st.reset = function () { st.k = 0; st.v = 0; };
    return st;
  }

  /* ---------- punch impulse preset ---------- */
  /* level(1..3) + opts{ch:치명타, heavy, super, blk:가드, dir:±1} → { fov, roll, shake, dolly } */
  function punchImpulse(lvl, o) {
    o = o || {};
    var L = clamp(lvl | 0, 1, 3);
    var fov = [0, 150, 300, 470][L];
    var roll = [0, 0.55, 1.05, 1.65][L];
    var shake = [0, 0.16, 0.32, 0.50][L];
    var dolly = [0, 0.30, 0.55, 0.80][L];
    if (o.ch) { fov = 640; roll = 2.1; shake = 0.72; dolly = 1; }
    else if (o.heavy) { fov *= 1.15; roll *= 1.15; shake *= 1.2; }
    if (o.super) { fov *= 1.1; roll *= 1.1; }
    if (o.blk) { fov *= 0.30; roll *= 0.28; shake *= 0.25; dolly *= 0.35; }
    if (o.dir) roll *= (o.dir < 0 ? -1 : 1);
    return { fov: fov, roll: roll, shake: shake, dolly: dolly };
  }

  /* ---------- frame-based clip player ---------- */
  function player() {
    var P = { cur: null, t: 0, speed: 1, onDone: null, done: false };
    P.play = function (cl, opt) {
      opt = opt || {};
      P.cur = cl;
      P.t = +opt.t || 0;
      P.speed = opt.speed || 1;
      P.onDone = opt.onDone || null;
      P.done = false;
      return P;
    };
    P.stop = function () { P.cur = null; P.done = false; P.onDone = null; };
    P.skip = function () {
      if (!P.cur) return false;
      P.t = P.cur.dur;
      P.done = true;
      var cb = P.onDone;
      P.onDone = null;
      if (cb) cb(P.cur);
      return true;
    };
    P.advance = function (dt) {
      if (!P.cur) return null;
      P.t += dt * P.speed;
      if (P.t >= P.cur.dur) {
        P.t = P.cur.dur;
        if (!P.done) {
          P.done = true;
          var cb = P.onDone;
          P.onDone = null;
          if (cb) cb(P.cur);
        }
      }
      return P.cur;
    };
    P.progress = function () { return P.cur && P.cur.dur > 0 ? clamp(P.t / P.cur.dur, 0, 1) : 0; };
    P.active = function () { return !!P.cur; };
    return P;
  }

  root.BFCamFX = {
    version: "1.0.0",
    EASE: EASE, ease: ease, lerp: lerp, clamp: clamp, vlerp: vlerp,
    track: track, sampleTrack: sampleTrack,
    clip: clip, sampleClip: sampleClip,
    shakeOffset: shakeOffset, spring: spring,
    punchImpulse: punchImpulse, player: player
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.BFCamFX;
})(typeof window !== "undefined" ? window : globalThis);
