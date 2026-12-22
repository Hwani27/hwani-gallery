/* 지금 바로 쏴! — 작전 로딩 화면 (v151)
 * 1) 받는 중인 모델·텍스처 수를 세어요(window.__srnLoads). three.js 로더가 쓰는 DefaultLoadingManager 와
 *    rail.js 의 glbRead() 가 같은 숫자를 올리고 내려요.
 * 2) MGLoad.show / set / wait / hide — 작전을 누른 뒤 무대가 다 준비될 때까지 덮는 화면.
 *    순서는 engine.js loadStage() 에 있어요.
 * 그림은 전부 여기서 그린 SVG 예요(파일 요청 없음). 움직임은 transform·opacity 만 써서
 * 무대를 만드느라 화면 처리가 바쁠 때도 멈춰 보이지 않아요. */
(function () {
  "use strict";
  var KO = (document.documentElement.lang || "ko").toLowerCase().indexOf("ko") === 0;
  var L = window.__srnLoads = window.__srnLoads || { n: 0, total: 0, done: 0, at: 0 };
  L.stuck = 0;
  (function countLoader() {
    var M = window.THREE && window.THREE.DefaultLoadingManager;
    if (!M || M.__srn) return;
    M.__srn = 1;
    var s0 = M.itemStart, e0 = M.itemEnd;
    M.itemStart = function (u) { L.n++; L.total++; L.at = performance.now(); return s0.call(M, u); };
    M.itemEnd = function (u) { L.n = Math.max(0, L.n - 1); L.done++; L.at = performance.now(); return e0.call(M, u); };
  })();

  var CSS =
    "#mgLoad{position:fixed;inset:0;z-index:100000;overflow:hidden;display:flex;align-items:flex-start;justify-content:center;text-align:center;box-sizing:border-box;" +
    "padding:calc(env(safe-area-inset-top,0px) + 17vh) 24px 24px;color:#eef1e6;touch-action:none;-webkit-user-select:none;user-select:none;" +
    "background:radial-gradient(120% 70% at 50% 0%,#2b331a 0%,#141a10 46%,#0a0d08 100%);opacity:1;transition:opacity .38s ease}" +
    "#mgLoad.out{opacity:0;pointer-events:none}" +
    "#mgLoad .ldArt{position:absolute;left:0;right:0;bottom:0;width:100%;height:62%;pointer-events:none}" +
    "#mgLoad .ldIn{position:relative;width:min(420px,88vw)}" +
    "#mgLoad .ldK{margin:0 0 12px;font:800 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.3em;text-indent:.3em;color:#e2cd8c}" +
    "#mgLoad h2{margin:0;font-size:clamp(32px,9.4vw,54px);font-weight:900;letter-spacing:-.03em;line-height:1.08;color:#f0cf7a;text-shadow:0 4px 0 rgba(0,0,0,.45);word-break:keep-all}" +
    "#mgLoad .ldS{margin:10px 0 0;font-size:13px;line-height:1.4;color:#b9c2ab}" +
    "#mgLoad .ldBar{width:min(280px,70vw);height:8px;margin:26px auto 10px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;border:1px solid rgba(201,184,113,.35)}" +
    "#mgLoad .ldBar i{display:block;height:100%;width:100%;transform:scaleX(0);transform-origin:0 50%;background:linear-gradient(90deg,#8f9f55,#e0cf86);transition:transform .25s linear;will-change:transform}" +
    "#mgLoad .ldP{margin:0;font:800 12px/1 ui-monospace,monospace;letter-spacing:.18em;color:#b9c2ab}" +
    "#mgLoad .ldT{margin:14px auto 0;max-width:340px;min-height:2.9em;font-size:13px;line-height:1.45;color:#d9dcc9;word-break:keep-all}" +
    "#mgLoad .ldB{transform-box:fill-box;transform-origin:50% 100%;animation:ldSweep 6s ease-in-out infinite alternate;will-change:transform}" +
    "#mgLoad .ldB.b{animation-duration:7.5s;animation-direction:alternate-reverse}" +
    "#mgLoad .ldG{animation:ldGlow 2.6s ease-in-out infinite alternate}" +
    "@keyframes ldSweep{from{transform:rotate(-11deg)}to{transform:rotate(12deg)}}@keyframes ldGlow{from{opacity:.55}to{opacity:1}}" +
    "@media (orientation:landscape) and (max-height:520px){#mgLoad .ldBar{margin-top:14px}#mgLoad .ldT{margin:10px 0 0}#mgLoad{justify-content:flex-start;align-items:center;text-align:left;padding:16px 24px 16px calc(env(safe-area-inset-left,0px) + 7vw)}#mgLoad .ldIn{width:42vw}#mgLoad .ldK{text-indent:0}#mgLoad .ldBar{margin-left:0}" +
    "#mgLoad .ldArt{left:34%;width:66%;height:100%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 34%);mask-image:linear-gradient(90deg,transparent,#000 34%)}}" +
    "@media (prefers-reduced-motion:reduce){#mgLoad .ldB,#mgLoad .ldG{animation:none}#mgLoad{transition:none}}";

  /* dusk over the city: far skyline, near blocks with lit windows, the avenue
     and three block-built soldiers walking in */
  function art() {
    var s = 7, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    var far = "", near = "", win = "", x, w, h, i, j;
    for (x = -10; x < 810; x += w + 3) { w = 22 + r() * 34; h = 60 + r() * 120 * (1 - Math.max(0, 1 - Math.abs(x + w / 2 - 400) / 170) * 0.75); far += "M" + x.toFixed(0) + " 330v-" + h.toFixed(0) + "h" + w.toFixed(0) + "V330z"; }
    [[-20, 118, 236], [100, 74, 186], [176, 66, 138], [558, 68, 146], [628, 78, 196], [708, 112, 250]].forEach(function (b) {
      near += "M" + b[0] + " 400v-" + b[2] + "h" + b[1] + "V400z";
      for (i = b[0] + 10; i < b[0] + b[1] - 12; i += 17) for (j = 400 - b[2] + 14; j < 372; j += 21) if (r() < 0.3) win += "M" + i + " " + j + "h8v10h-8z";
    });
    var man = function (cx, y, k) {
      var q = function (a, b, c, d, f) { return '<rect x="' + (cx + a * k).toFixed(1) + '" y="' + (y + b * k).toFixed(1) + '" width="' + (c * k).toFixed(1) + '" height="' + (d * k).toFixed(1) + '" fill="' + f + '"/>'; };
      return q(-9, -26, 8, 26, "#232a18") + q(1, -26, 8, 26, "#28301b") + q(-11, -54, 22, 29, "#3d4928") + q(-8, -52, 16, 20, "#2b341c") +
        q(-17, -53, 6, 24, "#333d22") + q(11, -53, 6, 24, "#333d22") + q(-8, -72, 16, 17, "#8d6b4c") + q(-10, -76, 20, 12, "#56652f") + q(-11, -65, 22, 3, "#434f26") +
        q(12, -66, 3, 40, "#0d0f0a");
    };
    return '<svg class="ldArt" viewBox="0 0 800 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
      '<linearGradient id="ldSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a3a" stop-opacity="0"/><stop offset=".55" stop-color="#b4772f" stop-opacity=".34"/><stop offset="1" stop-color="#f0b254" stop-opacity=".78"/></linearGradient>' +
      '<linearGradient id="ldBm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe9b8" stop-opacity=".42"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="ldRd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d4a26"/><stop offset=".5" stop-color="#1d2013"/><stop offset="1" stop-color="#0a0d08"/></linearGradient>' +
      '<radialGradient id="ldSun"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".35" stop-color="#f6bd62" stop-opacity=".7"/><stop offset="1" stop-color="#f0a040" stop-opacity="0"/></radialGradient></defs>' +
      '<rect y="60" width="800" height="275" fill="url(#ldSky)"/>' +
      '<g transform="translate(262 330)"><path class="ldB" d="M-3 0L-34-310h68L3 0z" fill="url(#ldBm)"/></g><g transform="translate(540 330)"><path class="ldB b" d="M-3 0L-34-310h68L3 0z" fill="url(#ldBm)"/></g>' +
      '<circle class="ldG" cx="400" cy="318" r="120" fill="url(#ldSun)"/>' +
      '<path d="' + far + '" fill="#4a3d22"/><path d="' + near + '" fill="#14190e"/><path class="ldG" d="' + win + '" fill="#f0c873" opacity=".85"/>' +
      '<path d="M0 330h800v230H0z" fill="#10140b"/><path d="M372 330h56L700 560H100z" fill="url(#ldRd)"/>' +
      '<path d="M398 338h4l1 14h-6zM396 366h8l2 24h-12zM392 408h16l4 38h-24zM386 468h28l7 60h-42z" fill="#e0c37a" opacity=".5"/>' +
      '<path d="M96 400h70v26H96zM634 402h78v28h-78z" fill="#2a2f1a"/><path d="M84 426h96v30H84zM620 430h108v32H620z" fill="#22281580"/>' +
      '<ellipse cx="318" cy="484" rx="34" ry="6" opacity=".45"/><ellipse cx="482" cy="480" rx="34" ry="6" opacity=".45"/><ellipse cx="400" cy="524" rx="46" ry="8" opacity=".5"/>' +
      man(318, 482, 1.35) + man(482, 478, 1.3) + man(400, 522, 1.75) + "</svg>";
  }

  var TIPS = KO ? [
    "머리를 맞히면 더 큰 피해를 줘요.", "드럼통과 연료를 실은 차를 쏘면 주변 적까지 한꺼번에 날아가요.",
    "두 손을 든 민간인은 쏘지 마세요.", "적이 겨누면 엄폐하세요. 숨어 있는 동안 재장전돼요.",
    "보급품을 60% 넘게 모으면 별 하나를 받아요."
  ] : [
    "Headshots deal extra damage.", "Shoot drums and fuel cars to blow up everyone nearby.",
    "Never shoot civilians with their hands up.", "Take cover when they aim at you. You reload while hidden.",
    "Collect over 60% of the supplies to earn a star."
  ];
  var tipI = Math.floor(Math.random() * TIPS.length);
  var el = null, bar = null, pct = null, tip = null, esc = function (t) { return String(t == null ? "" : t).replace(/[<>&"]/g, ""); };

  function show(info) {
    if (!document.getElementById("mgLoadCss")) { var st = document.createElement("style"); st.id = "mgLoadCss"; st.textContent = CSS; document.head.appendChild(st); }
    if (el) el.remove();
    info = info || {};
    el = document.createElement("div");
    el.id = "mgLoad";
    el.setAttribute("role", "progressbar");
    el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", "100");
    el.setAttribute("aria-label", KO ? "작전 불러오는 중" : "Loading mission");
    el.innerHTML = art() + '<div class="ldIn"><p class="ldK">' + esc(info.kicker || "RAIL SHOOTER") + "</p><h2>" + esc(info.title || (KO ? "지금 바로 쏴!" : "Shoot Right Now")) + "</h2>" +
      '<p class="ldS">' + esc(info.sub || "") + '</p><div class="ldBar"><i></i></div><p class="ldP">0%</p><p class="ldT">' + esc(TIPS[tipI = (tipI + 1) % TIPS.length]) + "</p></div>";
    ["pointerdown", "pointerup", "touchstart", "mousedown", "click", "contextmenu"].forEach(function (k) {
      el.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable && k !== "click") e.preventDefault(); }, { passive: false });
    });
    document.body.appendChild(el);
    bar = el.querySelector("i"); pct = el.querySelector(".ldP"); tip = el.querySelector(".ldT");
    MG.busy = true;
    MG.at = 0;
  }
  /* k 0..1; ms: glide there over this long (the bar keeps moving on the
     compositor while the stage is being built) */
  function set(k, ms) {
    if (!el) return;
    k = Math.max(MG.at, Math.min(1, k)); MG.at = k;
    bar.style.transitionDuration = (ms || 250) + "ms";
    bar.style.transform = "scaleX(" + k.toFixed(3) + ")";
    pct.textContent = Math.round(k * 100) + "%";
    el.setAttribute("aria-valuenow", String(Math.round(k * 100)));
  }
  function hide() {
    var d = el;
    el = null; MG.busy = false;
    if (!d) return;
    d.classList.add("out");
    setTimeout(function () { d.remove(); }, 420);
  }
  /* let the browser put a frame on the glass. A hidden page has no frames, so
     a timer backs it up */
  function paint() {
    return new Promise(function (ok) {
      var over = false, end = function () { if (!over) { over = true; ok(); } };
      requestAnimationFrame(function () { requestAnimationFrame(end); });
      setTimeout(end, 300);
    });
  }
  /* until every file is in. It never hangs: a failed file counts as done (the
     stage keeps its stand-in), and when nothing at all arrives for `stall` ms,
     or after `cap` ms, the mission starts with what there is. */
  function wait(stall, cap, on) {
    return new Promise(function (ok) {
      var t0 = performance.now(), n0 = L.done, quiet = 0, told = false;
      L.at = Math.max(L.at, t0);
      (function poll() {
        var now = performance.now(), left = L.n - L.stuck;
        if (L.n < L.stuck) L.stuck = L.n;
        if (left <= 0) quiet++; else quiet = 0;
        if (on) { var d = L.done - n0; on(left <= 0 ? 1 : d / Math.max(1, d + left)); }
        if (quiet >= 2) { ok(true); return; }
        if (now - L.at > stall || now - t0 > cap) { L.stuck = L.n; window.__srnLoadGaveUp = L.n; ok(false); return; }
        if (!told && tip && now - t0 > 5000) { told = true; tip.textContent = KO ? "인터넷이 느려서 조금 더 걸리고 있어요." : "The connection is slow. Just a little longer."; }
        setTimeout(poll, 30);
      })();
    });
  }
  function visible() {
    return new Promise(function (ok) {
      if (!document.hidden) { ok(); return; }
      var f = function () { if (document.hidden) return; document.removeEventListener("visibilitychange", f); ok(); };
      document.addEventListener("visibilitychange", f);
    });
  }
  var MG = window.MGLoad = { busy: false, at: 0, show: show, set: set, hide: hide, paint: paint, wait: wait, visible: visible, art: art, css: CSS };
})();
