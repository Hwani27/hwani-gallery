/* 별자국 그래픽 그레이드 v2 (2026-12-17)
   갤러리에는 Vite 빌드 번들만 있어 렌더러/셰이더 내부를 직접 고칠 수 없다.
   번들을 수정하지 않고, 번들이 뜨기 전에 주입하는 오버레이/후킹만으로
   끌어올릴 수 있는 최대치를 노린다. 해상도(픽셀 비율)는 절대 낮추지 않는다.

   1) WebGL 후킹
      - 컨텍스트 힌트: 안티앨리어싱(미지정 시), 고성능 GPU 선호
      - 텍스처 이방성 필터링을 기기 최대치(최대 16x)로 상향:
        texParameter 로 낮게 지정돼도 끌어올리고, 업로드/밉맵 생성 시점에
        바인딩된 텍스처에 직접 적용한다 (three.js 기본 anisotropy=1 보완)
      - 밉맵 최소 필터를 트라이리니어(LINEAR_MIPMAP_LINEAR)로 상향
        (밉맵이 없는 텍스처를 깨뜨리지 않도록, 이미 밉맵 필터인 경우와
         generateMipmap 호출 시점에만 적용)
      - clearColor 를 읽어 우주/지표면 씬을 추정해 색 그레이드를 적응시킨다
   2) 후처리 오버레이 (전부 3D 캔버스 바로 위, DOM UI 아래에 깐다)
      - 캔버스 전용 색 그레이드 (채도/대비/밝기/따뜻함, 씬별 보간)
      - 비네트 + 스플릿토닝, 모서리 AO 음영, 방향성 조명 그라데이션,
        상단 림라이트, 대기 산란 글로우, 절제된 렌즈 플레어
      - 가장자리만 살짝 흐려지는 피사계 심도 느낌 (backdrop-filter + 마스크)
      - 별 반짝임/먼지 파티클 (우주=별, 지표면=따뜻한 먼지), 미세 필름 그레인
   3) 성능 가드
      - 프레임 시간을 재서 떨어지면 오버레이 단계만 축소한다.
        게임 캔버스 해상도는 건드리지 않는다. 회복되면 단계도 회복한다.
      - prefers-reduced-motion 이면 반짝임/드리프트 애니메이션을 끈다.
   끄려면 ?grade=off / 강제 단계는 ?grade=low|high / 상태 확인은 ?grade=debug
   상태는 window.__byeolGrade 로도 노출한다. */
(function () {
  "use strict";

  var params;
  try {
    params = new URLSearchParams(location.search);
  } catch (e) {
    params = { get: function () { return null; } };
  }
  if (params.get("grade") === "off") return;
  var debug = params.get("grade") === "debug";

  var reducedMotion = false;
  var coarsePointer = false;
  try {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  } catch (e) {}

  /* ---------- 상태 ---------- */
  var state = {
    version: 2,
    tier: 2,
    initialTier: 2,
    fps: 0,
    scene: "space",        /* "space" | "surface" (추정) */
    sceneMix: 0,           /* 0=우주, 1=지표면 */
    anisotropyMax: 0,
    texturesUpgraded: 0,
    minFilterUpgrades: 0,
    canvasFound: false,
    setTier: function (t) { setTier(t, true); },
  };
  window.__byeolGrade = state;

  function initialTier() {
    var g = params.get("grade");
    if (g === "high") return 3;
    if (g === "low") return 1;
    var cores = navigator.hardwareConcurrency || 4;
    var mem = navigator.deviceMemory || 4; /* 미지원 브라우저는 4로 가정 */
    if (cores <= 2 || mem <= 2) return 1;
    if (coarsePointer || cores <= 4 || mem <= 4) return 2;
    return 3;
  }
  state.tier = state.initialTier = initialTier();

  /* ================================================================
     1) WebGL 후킹
     ================================================================ */
  var ANISO_PNAME = 0x84fe; /* TEXTURE_MAX_ANISOTROPY_EXT */
  var TEXTURE_MIN_FILTER = 0x2801;
  var LINEAR_MIPMAP_LINEAR = 0x2703;
  var MIPMAP_FILTERS = { 0x2700: 1, 0x2701: 1, 0x2702: 1 }; /* NEAREST/LINEAR_MIPMAP_* */

  var sceneTarget = 0; /* clearColor 기반 씬 추정 목표값 */

  function classifyClearColor(r, g, b, a) {
    if (a !== undefined && a < 0.5) return; /* 투명 클리어는 정보 없음 */
    var lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    var sat = mx > 0 ? (mx - mn) / mx : 0;
    /* 밝은 하늘/지표면 클리어 컬러면 지표면, 어두운 우주색이면 우주.
       중간값은 이전 판정을 유지해 깜빡임을 막는다. */
    if (lum > 0.34 || (lum > 0.18 && sat > 0.3)) sceneTarget = 1;
    else if (lum < 0.12) sceneTarget = 0;
    state.sceneTarget = sceneTarget;
  }

  function instrumentContext(gl) {
    if (!gl || gl.__byeolGradeInstrumented) return;
    try {
      Object.defineProperty(gl, "__byeolGradeInstrumented", { value: true });
    } catch (e) { return; }

    /* 이방성 필터링 최대치 */
    var anisoMax = 0;
    try {
      var ext =
        gl.getExtension("EXT_texture_filter_anisotropic") ||
        gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic") ||
        gl.getExtension("MOZ_EXT_texture_filter_anisotropic");
      if (ext) {
        var cap = gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 0;
        var limit = (navigator.hardwareConcurrency || 4) <= 4 ? 8 : 16;
        anisoMax = Math.min(cap, limit);
        if (anisoMax > state.anisotropyMax) state.anisotropyMax = anisoMax;
      }
    } catch (e) {}

    var origTexParameterf = gl.texParameterf;
    var origTexParameteri = gl.texParameteri;
    var upgradedTextures = typeof WeakSet !== "undefined" ? new WeakSet() : null;

    /* 현재 바인딩 추적 (텍스처 유닛 + 타깃) */
    var activeUnit = 0x84c0; /* TEXTURE0 */
    var bound = {};          /* "unit:target" -> texture */
    var origActiveTexture = gl.activeTexture;
    var origBindTexture = gl.bindTexture;
    gl.activeTexture = function (unit) {
      activeUnit = unit;
      return origActiveTexture.call(gl, unit);
    };
    gl.bindTexture = function (target, tex) {
      bound[activeUnit + ":" + target] = tex;
      return origBindTexture.call(gl, target, tex);
    };

    function applyAnisotropy(target) {
      if (!anisoMax || anisoMax <= 1) return;
      try {
        origTexParameterf.call(gl, target, ANISO_PNAME, anisoMax);
        var tex = bound[activeUnit + ":" + target];
        if (tex && upgradedTextures && !upgradedTextures.has(tex)) {
          upgradedTextures.add(tex);
          state.texturesUpgraded++;
        }
      } catch (e) {}
    }

    /* 앱이 낮은 이방성/밉맵 필터를 지정해도 끌어올린다 */
    gl.texParameterf = function (target, pname, param) {
      if (pname === ANISO_PNAME && anisoMax && param < anisoMax) param = anisoMax;
      return origTexParameterf.call(gl, target, pname, param);
    };
    gl.texParameteri = function (target, pname, param) {
      if (pname === ANISO_PNAME && anisoMax && param < anisoMax) {
        param = anisoMax;
      } else if (
        pname === TEXTURE_MIN_FILTER &&
        MIPMAP_FILTERS[param]
      ) {
        param = LINEAR_MIPMAP_LINEAR;
        state.minFilterUpgrades++;
      }
      return origTexParameteri.call(gl, target, pname, param);
    };

    /* 업로드 시점에 바인딩된 텍스처에 이방성 적용.
       three.js 는 anisotropy>1 인 텍스처에만 파라미터를 걸어 주므로
       기본값 1 인 텍스처는 여기서 잡아야 한다. */
    ["texImage2D", "texStorage2D", "compressedTexImage2D", "copyTexImage2D"].forEach(
      function (name) {
        var orig = gl[name];
        if (typeof orig !== "function") return;
        gl[name] = function (target) {
          var out = orig.apply(gl, arguments);
          applyAnisotropy(target);
          return out;
        };
      }
    );

    /* 밉맵을 만든다는 건 밉맵 필터를 써도 안전하다는 뜻.
       최소 필터를 트라이리니어로 올리고 이방성도 적용한다. */
    var origGenerateMipmap = gl.generateMipmap;
    gl.generateMipmap = function (target) {
      var out = origGenerateMipmap.call(gl, target);
      try {
        origTexParameteri.call(gl, target, TEXTURE_MIN_FILTER, LINEAR_MIPMAP_LINEAR);
        state.minFilterUpgrades++;
      } catch (e) {}
      applyAnisotropy(target);
      return out;
    };

    /* 씬 추정용 clearColor 관찰 (값 자체는 바꾸지 않는다) */
    var origClearColor = gl.clearColor;
    gl.clearColor = function (r, g, b, a) {
      try { classifyClearColor(r, g, b, a); } catch (e) {}
      return origClearColor.call(gl, r, g, b, a);
    };

    /* WebGL1 전용 밉맵 품질 힌트 (WebGL2 에는 없는 타깃이라 건너뜀) */
    try {
      var isWebGL2 =
        typeof WebGL2RenderingContext !== "undefined" &&
        gl instanceof WebGL2RenderingContext;
      if (!isWebGL2 && gl.GENERATE_MIPMAP_HINT) {
        gl.hint(gl.GENERATE_MIPMAP_HINT, gl.NICEST);
      }
    } catch (e) {}
  }

  try {
    var proto = HTMLCanvasElement.prototype;
    var origGetContext = proto.getContext;
    if (!proto.__byeolGradePatched) {
      proto.__byeolGradePatched = true;
      proto.getContext = function (type, attrs) {
        var isGL =
          type === "webgl2" || type === "webgl" || type === "experimental-webgl";
        if (isGL) {
          attrs = Object.assign({}, attrs || {});
          if (attrs.antialias === undefined) attrs.antialias = true;
          if (attrs.powerPreference === undefined) attrs.powerPreference = "high-performance";
          if (attrs.failIfMajorPerformanceCaveat === undefined) {
            attrs.failIfMajorPerformanceCaveat = false;
          }
        }
        var ctx = origGetContext.call(this, type, attrs);
        if (isGL && ctx) {
          try { this.setAttribute("data-byeol-gl", "1"); } catch (e) {}
          try { instrumentContext(ctx); } catch (e) {}
        }
        return ctx;
      };
    }
  } catch (e) {}

  /* ================================================================
     2) 후처리 오버레이
     ================================================================ */
  var layers = {};       /* 이름 -> 엘리먼트 (전부 캔버스 형제로 삽입) */
  var layerOrder = [];
  var gameCanvas = null;
  var particles = null;  /* 파티클 시스템 */

  var CSS =
    /* 색 그레이드는 WebGL 캔버스에만. DOM UI 텍스트는 그대로 선명하게. */
    "canvas[data-byeol-gl='1'],canvas.byeol-gl-canvas{" +
    "filter:saturate(var(--bg-sat,1.14)) contrast(var(--bg-con,1.06))" +
    " brightness(var(--bg-bri,1.02)) sepia(var(--bg-warm,0));" +
    "transition:filter .9s ease;}" +
    ".byeol-layer{position:fixed;inset:0;z-index:0;pointer-events:none;" +
    "contain:strict;}" +
    /* 우주 톤: 비네트 + 차가운 그림자/따뜻한 하이라이트 스플릿토닝 */
    "#byeol-tone-space{mix-blend-mode:soft-light;background:" +
    "radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(2,6,18,.55) 100%)," +
    "linear-gradient(180deg,rgba(255,176,102,.10),transparent 32%,transparent 66%,rgba(38,64,140,.16));}" +
    /* 지표면 톤: 햇빛 방향의 따뜻한 그레이드 */
    "#byeol-tone-surface{mix-blend-mode:soft-light;background:" +
    "radial-gradient(ellipse at 50% 46%,transparent 56%,rgba(24,14,4,.42) 100%)," +
    "linear-gradient(180deg,rgba(255,196,120,.14),transparent 38%,transparent 70%,rgba(30,60,40,.12));}" +
    /* AO 느낌 모서리 음영 + 하단 그림자 대비 */
    "#byeol-ao{background:" +
    "radial-gradient(ellipse at 50% 50%,transparent 62%,rgba(0,0,0,.30) 100%)," +
    "linear-gradient(180deg,rgba(0,0,0,.10),transparent 18%,transparent 78%,rgba(0,0,0,.20));}" +
    /* 방향성 조명(좌상단) + 상단 림라이트 + 대기 산란(하단 지평선 글로우) */
    "#byeol-light{mix-blend-mode:screen;background:" +
    "radial-gradient(ellipse 90% 60% at 18% -10%,rgba(255,214,160,.16),transparent 60%)," +
    "linear-gradient(180deg,rgba(190,220,255,.12),transparent 12%)," +
    "radial-gradient(ellipse 120% 42% at 50% 112%,rgba(80,140,255,.14),transparent 65%);}" +
    "#byeol-light-surface{mix-blend-mode:screen;background:" +
    "radial-gradient(ellipse 90% 60% at 82% -10%,rgba(255,226,170,.20),transparent 60%)," +
    "linear-gradient(180deg,rgba(255,240,210,.10),transparent 14%)," +
    "radial-gradient(ellipse 120% 40% at 50% 112%,rgba(255,190,120,.10),transparent 65%);}" +
    /* 절제된 렌즈 플레어: 작은 코어 + 가로 아나모픽 스트릭 */
    "#byeol-flare{mix-blend-mode:screen;will-change:transform;background:" +
    "radial-gradient(circle at 76% 18%,rgba(255,244,214,.20),rgba(255,214,150,.07) 12%,transparent 26%)," +
    "linear-gradient(90deg,transparent 38%,rgba(160,200,255,.10) 62%,rgba(255,240,210,.14) 76%,rgba(160,200,255,.06) 88%,transparent 100%);" +
    "background-size:100% 100%,100% 3px;background-position:0 0,0 18%;background-repeat:no-repeat;}" +
    /* 가장자리 피사계 심도: 중앙은 투명 마스크, 가장자리만 backdrop 블러+글로우 */
    "#byeol-dof{-webkit-backdrop-filter:blur(2.5px) saturate(1.3) brightness(1.10);" +
    "backdrop-filter:blur(2.5px) saturate(1.3) brightness(1.10);" +
    "-webkit-mask-image:radial-gradient(ellipse at 50% 48%,transparent 56%,#000 94%);" +
    "mask-image:radial-gradient(ellipse at 50% 48%,transparent 56%,#000 94%);}" +
    "#byeol-grain{mix-blend-mode:overlay;opacity:.05;inset:-6%;}" +
    "#byeol-particles{position:fixed;inset:0;z-index:0;pointer-events:none;}" +
    "@keyframes byeol-flare-drift{from{transform:translate3d(-1.2%,.6%,0)}" +
    "to{transform:translate3d(1.2%,-.6%,0)}}" +
    "@keyframes byeol-grain-jitter{0%{transform:translate(0,0)}25%{transform:translate(-2%,1%)}" +
    "50%{transform:translate(1%,-2%)}75%{transform:translate(-1%,-1%)}100%{transform:translate(2%,2%)}}" +
    "#byeol-flare{animation:byeol-flare-drift 14s ease-in-out infinite alternate;}" +
    "#byeol-grain{animation:byeol-grain-jitter .9s steps(4) infinite;}" +
    "@media (prefers-reduced-motion: reduce){" +
    "#byeol-flare,#byeol-grain{animation:none;}" +
    "canvas[data-byeol-gl='1'],canvas.byeol-gl-canvas{transition:none;}}";

  function makeLayer(id) {
    var el = document.createElement("div");
    el.id = id;
    el.className = "byeol-layer";
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("data-byeol-overlay", "1");
    return el;
  }

  function makeGrain() {
    var el = makeLayer("byeol-grain");
    try {
      var c = document.createElement("canvas");
      c.width = c.height = 128;
      var g = c.getContext("2d");
      var img = g.createImageData(128, 128);
      for (var i = 0; i < img.data.length; i += 4) {
        var v = 96 + Math.random() * 64;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      el.style.backgroundImage = "url(" + c.toDataURL() + ")";
    } catch (e) {}
    return el;
  }

  /* ---------- 파티클: 별 반짝임(우주) + 먼지(지표면) ---------- */
  function makeParticles() {
    var canvas = document.createElement("canvas");
    canvas.id = "byeol-particles";
    canvas.setAttribute("aria-hidden", "true");
    canvas.setAttribute("data-byeol-overlay", "1");
    var ctx = canvas.getContext("2d");
    var stars = [], dust = [], sprite = null;
    var W = 0, H = 0;

    try {
      sprite = document.createElement("canvas");
      sprite.width = sprite.height = 32;
      var sg = sprite.getContext("2d");
      var grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      sg.fillStyle = grad;
      sg.fillRect(0, 0, 32, 32);
    } catch (e) {}

    var STAR_COLORS = ["255,255,255", "190,214,255", "255,241,208", "255,214,190"];
    function seed() {
      var areaScale = Math.min(1, (window.innerWidth * window.innerHeight) / 1100000);
      var base = [0, 40, 90, 150][state.tier] || 0;
      var n = Math.round(base * (0.45 + 0.55 * areaScale));
      stars = []; dust = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random(), y: Math.random(),
          r: 0.6 + Math.random() * 1.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.8,
          color: STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0],
          sparkle: Math.random() < 0.06,
        });
        dust.push({
          x: Math.random(), y: Math.random(),
          r: 1.2 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 0.006,
          vy: -(0.004 + Math.random() * 0.01),
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, state.tier >= 3 ? 1.5 : 1.25);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }
    function draw(now, mix) {
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      var t = now / 1000;
      var i, p, a;
      if (mix < 0.98) { /* 별 */
        for (i = 0; i < stars.length; i++) {
          p = stars[i];
          var tw = reducedMotion ? 0.75 : 0.55 + 0.45 * Math.sin(t * p.speed + p.phase);
          a = 0.5 * tw * (1 - mix);
          if (a <= 0.01) continue;
          var x = p.x * W, y = p.y * H, r = p.r * (2.6 + tw);
          ctx.globalAlpha = a;
          if (sprite) ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
          ctx.globalAlpha = Math.min(1, a * 1.6);
          ctx.fillStyle = "rgb(" + p.color + ")";
          ctx.beginPath();
          ctx.arc(x, y, p.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
          if (p.sparkle && tw > 0.82) { /* 십자 반짝임, 아주 가끔만 */
            var s = p.r * 7 * (tw - 0.82) * 5;
            ctx.globalAlpha = a * 0.8;
            ctx.strokeStyle = "rgba(" + p.color + ",1)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
            ctx.moveTo(x, y - s); ctx.lineTo(x, y + s);
            ctx.stroke();
          }
        }
      }
      if (mix > 0.02) { /* 따뜻한 먼지 */
        for (i = 0; i < dust.length; i++) {
          p = dust[i];
          if (!reducedMotion) {
            p.x += p.vx / 60 + Math.sin(t * 0.5 + p.phase) * 0.00012;
            p.y += p.vy / 60;
            if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
            if (p.x < -0.02) p.x = 1.02; else if (p.x > 1.02) p.x = -0.02;
          }
          a = 0.16 * mix * (0.6 + 0.4 * Math.sin(t * 0.8 + p.phase));
          if (a <= 0.01) continue;
          ctx.globalAlpha = a;
          ctx.fillStyle = "rgb(255,224,178)";
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    return { canvas: canvas, resize: resize, draw: draw, seed: seed };
  }

  /* ---------- 씬/단계 적용 ---------- */
  function lerp(a, b, t) { return a + (b - a) * t; }

  function applyGradeVars(mix) {
    /* 단계가 낮을수록 그레이드 강도도 원래 수준으로 되돌린다 */
    var strength = [0.55, 0.8, 1, 1][state.tier];
    var root = document.documentElement.style;
    root.setProperty("--bg-sat", lerp(1, lerp(1.16, 1.1, mix), strength).toFixed(3));
    root.setProperty("--bg-con", lerp(1, lerp(1.07, 1.05, mix), strength).toFixed(3));
    root.setProperty("--bg-bri", lerp(1, lerp(1.02, 1.03, mix), strength).toFixed(3));
    root.setProperty("--bg-warm", (lerp(0, 0.06, mix) * strength).toFixed(3));
  }

  function applyLayerOpacities(mix) {
    var t = state.tier;
    var set = function (name, v) {
      var el = layers[name];
      if (!el) return;
      el.style.opacity = v.toFixed(3);
      el.style.display = v <= 0.004 ? "none" : "";
    };
    set("toneSpace", (1 - mix) * [0.7, 0.9, 1, 1][t]);
    set("toneSurface", mix * [0.7, 0.9, 1, 1][t]);
    set("ao", [0.55, 0.8, 1, 1][t]);
    set("light", (1 - mix) * [0, 0.55, 0.85, 1][t]);
    set("lightSurface", mix * [0, 0.55, 0.85, 1][t]);
    set("flare", reducedMotion ? 0 : (1 - mix) * [0, 0, 0.5, 0.75][t]);
    set("dof", t >= 3 ? 1 : 0);
    set("grain", t >= 3 && !reducedMotion ? 0.05 : 0);
    if (particles) {
      particles.canvas.style.display = t >= 1 ? "" : "none";
    }
  }

  function setTier(t, manual) {
    t = Math.max(0, Math.min(3, t | 0));
    if (t === state.tier && !manual) return;
    state.tier = t;
    applyGradeVars(state.sceneMix);
    applyLayerOpacities(state.sceneMix);
    if (particles) particles.resize(); /* 파티클 수/해상도(오버레이 전용) 재조정 */
  }

  /* ---------- 캔버스 탐지 & 레이어 삽입 ----------
     레이어는 게임 캔버스 바로 뒤 형제로 넣는다. 뒤에 오는 DOM UI가
     자연스럽게 레이어 위에 그려지므로 UI는 건드리지 않는다. */
  function findGameCanvas() {
    var list = document.querySelectorAll("canvas");
    var best = null, bestArea = 0;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.getAttribute("data-byeol-overlay")) continue;
      var r = c.getBoundingClientRect();
      var area = r.width * r.height;
      var marked = c.getAttribute("data-byeol-gl") === "1";
      var bigEnough = r.width > 300 && area > window.innerWidth * window.innerHeight * 0.4;
      if ((marked || bigEnough) && area > bestArea) {
        best = c; bestArea = area;
      }
    }
    return best;
  }

  function attachLayers() {
    var canvas = findGameCanvas();
    if (canvas && canvas !== gameCanvas) {
      gameCanvas = canvas;
      state.canvasFound = true;
      if (canvas.getAttribute("data-byeol-gl") !== "1") {
        canvas.classList.add("byeol-gl-canvas");
      }
    }
    var anchor = gameCanvas && gameCanvas.isConnected ? gameCanvas : null;
    var parent = anchor ? anchor.parentNode : document.body;
    if (!parent) return;
    /* 캔버스와 같은 z-index 를 쓰면 DOM 순서상 캔버스 바로 위,
       뒤에 오는 UI 아래에 정확히 깔린다. */
    if (anchor) {
      try {
        var cz = window.getComputedStyle(anchor).zIndex;
        var lz = cz === "auto" || cz === "" ? "0" : cz;
        for (var j = 0; j < layerOrder.length; j++) {
          if (layers[layerOrder[j]]) layers[layerOrder[j]].style.zIndex = lz;
        }
      } catch (e) {}
    }
    var ref = anchor;
    for (var i = 0; i < layerOrder.length; i++) {
      var el = layers[layerOrder[i]];
      if (!el) continue;
      var wantNext = ref ? ref.nextSibling : null;
      if (el.parentNode !== parent || (ref && wantNext !== el)) {
        if (ref) parent.insertBefore(el, ref.nextSibling);
        else parent.appendChild(el);
      }
      ref = el;
    }
  }

  /* ---------- 메인 루프: 씬 보간 + 파티클(30fps) + 성능 가드 ---------- */
  var lastNow = 0, lastParticleDraw = 0, lastVarMix = -1;
  var frameEma = 16.7, evalAt = 0, goodEvals = 0, cooldownUntil = 0, startedAt = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    lastRafAt = now;
    if (!startedAt) startedAt = now;
    var dt = lastNow ? now - lastNow : 16.7;
    lastNow = now;
    if (document.hidden) return;

    /* 성능 측정 (탭 전환 등 큰 간격은 제외) */
    if (dt > 0 && dt < 250) frameEma = frameEma * 0.95 + dt * 0.05;
    state.fps = Math.round(1000 / Math.max(frameEma, 1));
    if (now - startedAt > 3000 && now >= evalAt && now >= cooldownUntil) {
      evalAt = now + 4000;
      if (state.fps < 42 && state.tier > 0) {
        setTier(state.tier - (state.fps < 26 && state.tier > 1 ? 2 : 1));
        cooldownUntil = now + 6000;
        goodEvals = 0;
      } else if (state.fps > 57 && state.tier < state.initialTier) {
        if (++goodEvals >= 3) {
          setTier(state.tier + 1);
          cooldownUntil = now + 6000;
          goodEvals = 0;
        }
      } else {
        goodEvals = 0;
      }
    }

    tick(now, dt);
  }

  var lastRafAt = 0, lastTickAt = 0;
  function tick(now, dt) {
    if (document.hidden) return;
    if (dt === undefined) dt = lastTickAt ? now - lastTickAt : 120;
    lastTickAt = now;
    /* 씬 보간 */
    var mix = state.sceneMix;
    if (Math.abs(mix - sceneTarget) > 0.001) {
      mix += (sceneTarget - mix) * Math.min(1, Math.max(dt, 1) / 900);
      state.sceneMix = mix;
      state.scene = mix > 0.5 ? "surface" : "space";
      applyLayerOpacities(mix);
      if (Math.abs(mix - lastVarMix) > 0.02) {
        lastVarMix = mix;
        applyGradeVars(mix);
      }
    }

    /* 파티클은 30fps 로 충분하다 */
    if (particles && state.tier >= 1 && now - lastParticleDraw >= 33) {
      lastParticleDraw = now;
      try { particles.draw(now, state.sceneMix); } catch (e) {}
    }
    if (debugBadge && now - debugAt > 500) {
      debugAt = now;
      debugBadge.textContent =
        "grade v2 · tier " + state.tier + " · " + state.fps + "fps · " +
        state.scene + " · aniso " + state.anisotropyMax + "x · tex " +
        state.texturesUpgraded;
    }
  }

  var debugBadge = null, debugAt = 0;

  function apply() {
    try {
      var style = document.createElement("style");
      style.id = "byeol-grade-style";
      style.textContent = CSS;
      document.head.appendChild(style);

      layers = {
        toneSpace: makeLayer("byeol-tone-space"),
        toneSurface: makeLayer("byeol-tone-surface"),
        ao: makeLayer("byeol-ao"),
        light: makeLayer("byeol-light"),
        lightSurface: makeLayer("byeol-light-surface"),
        flare: makeLayer("byeol-flare"),
        dof: makeLayer("byeol-dof"),
        grain: makeGrain(),
      };
      particles = makeParticles();
      layers.particles = particles.canvas;
      layerOrder = [
        "toneSpace", "toneSurface", "ao", "light", "lightSurface",
        "flare", "dof", "grain", "particles",
      ];

      if (debug) {
        debugBadge = document.createElement("div");
        debugBadge.setAttribute("data-byeol-overlay", "1");
        debugBadge.style.cssText =
          "position:fixed;left:8px;bottom:8px;z-index:9999;pointer-events:none;" +
          "background:rgba(0,0,0,.55);color:#cfe9ff;font:11px monospace;" +
          "padding:4px 8px;border-radius:6px;";
        document.body.appendChild(debugBadge);
      }

      applyGradeVars(0);
      applyLayerOpacities(0);
      attachLayers();
      particles.resize();

      var resizeTimer = null;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          try { particles.resize(); attachLayers(); } catch (e) {}
        }, 200);
      });

      /* 화면 전환으로 캔버스가 교체돼도 레이어를 다시 붙인다 */
      if (window.MutationObserver) {
        var pending = false;
        var mo = new MutationObserver(function () {
          if (pending) return;
          pending = true;
          setTimeout(function () {
            pending = false;
            try { attachLayers(); } catch (e) {}
          }, 120);
        });
        mo.observe(document.documentElement, { childList: true, subtree: true });
      }

      requestAnimationFrame(loop);
      /* 정적 화면이라 rAF 가 멈춰 있어도 씬 적응/파티클은 계속 돈다 */
      setInterval(function () {
        var now = performance.now();
        if (now - lastRafAt > 300) {
          try { tick(now); } catch (e) {}
        }
      }, 120);
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
