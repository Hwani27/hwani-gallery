/* 지금 바로 쏴! (Shoot Right Now) — platform.js (v76)
   Web-side glue for the Android WebView wrapper plus browser comforts:
     2. Back button  : window.MGBack() -> true when the game handled "back"
                       (combat -> pause menu, overlay -> close one level,
                        title -> exit-confirm dialog -> MGNative.exitApp()).
                       On the web the browser back button does the same via a
                       history sentinel + popstate. On the bare title screen the
                       sentinel is dropped, so one more back leaves the page.
                       Inside Apps in Toss all of this is off (Toss has its own
                       navigation and forbids custom back handling).
     3. Screen awake : Screen Wake Lock while a mission runs (re-acquired when
                       the page is visible again, released on pause/title),
                       plus MGNative.keepScreenOn(bool) when present.
        Background  : hidden / pagehide / blur -> pause combat, suspend every
                       WebAudio context, pause <audio>/<video>. On return the
                       game stays paused (the player taps RESUME) and audio is
                       restored.
     7. Loading      : splash with progress until scripts + title assets are in.
     8. Store trust  : settings sheet (privacy policy, open-source licenses,
                       reset data) + in-app review hook after a mid-campaign
                       clear, on the result card only.
   Native hooks are looked up on window.MGNative first, then window.Android.
   See ANDROID_HOOKS.md. */

/* (v103) 옛 안드로이드 시스템 바 대비.
   앱이 화면 끝까지(edge-to-edge) 그리는데 옛 WebView 는 env(safe-area-inset-*) 를 0 으로 준다.
   그러면 아래 버튼이 내비게이션 바·작업 표시줄에, 위 글자가 상태 표시줄에 가린다.
   페이지가 화면 전체를 차지하고(innerHeight ≈ screen 높이) 바 크기가 0 으로 보이면
   --native-inset-top 24px, --native-inset-bottom 48px(태블릿 56px)을 넣는다.
   네이티브가 값을 넣었거나, 앱이 WebView 를 바 안쪽에 두면(1.0.8 webWrap) 아무것도 안 한다. */
(function () {
  "use strict";
  if (!/Android/i.test(navigator.userAgent || "")) return;
  const root = document.documentElement;
  let mine = false, probe = null;
  function envInsets() {
    if (!document.body) return null;
    if (!probe) {
      probe = document.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
        "padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
      document.body.appendChild(probe);
    }
    const cs = getComputedStyle(probe);
    return { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  }
  function clear() {
    if (!mine) return;
    root.style.removeProperty("--native-inset-top");
    root.style.removeProperty("--native-inset-bottom");
    root.classList.remove("mgBarGuard");
    mine = false;
  }
  function check() {
    const nativeSet = !mine && (root.style.getPropertyValue("--native-inset-top") || root.style.getPropertyValue("--native-inset-bottom"));
    if (nativeSet) return;
    const env = envInsets();
    if (!env) return;
    const sw = screen.width || 0, sh = screen.height || 0;
    const vw = window.innerWidth || 0, vh = window.innerHeight || 0;
    const long = Math.max(sw, sh), short = Math.min(sw, sh);
    const full = long > 0 && Math.max(vw, vh) >= long - 4 && Math.min(vw, vh) >= short - 4;
    if (!full || env.t > 0 || env.b > 0 || document.fullscreenElement) { clear(); return; }
    const tablet = short >= 600;
    root.style.setProperty("--native-inset-top", "24px");
    root.style.setProperty("--native-inset-bottom", tablet ? "56px" : "48px");
    root.classList.add("mgBarGuard");
    mine = true;
  }
  let tm = 0;
  function later() { clearTimeout(tm); tm = setTimeout(check, 120); }
  if (document.body) check(); else document.addEventListener("DOMContentLoaded", check);
  window.addEventListener("resize", later);
  window.addEventListener("orientationchange", later);
  document.addEventListener("fullscreenchange", later);
  window.MGBarGuard = { check: check, active: function () { return mine; } };
})();

(function () {
  "use strict";
  if (window.MGPlatform) return;
  var KO = (document.documentElement.lang || "ko").toLowerCase().indexOf("ko") === 0;
  var VERSION = "v76";

  /* (v74) one-time copy of pre-rename localStorage keys, then drop the old names */
  var STORAGE_MAP = [
    ["myeolgong_profile", "srn_profile"],
    ["myeolgong_sound", "srn_sound"],
    ["myeolgong_tut", "srn_tut"],
    ["myeolgong_story", "srn_story"],
    ["myeolgong_review", "srn_review"]
  ];
  (function migrateStorage() {
    try {
      for (var i = 0; i < STORAGE_MAP.length; i++) {
        var oldK = STORAGE_MAP[i][0], newK = STORAGE_MAP[i][1];
        var oldV = localStorage.getItem(oldK);
        if (oldV === null) continue;
        if (localStorage.getItem(newK) === null) localStorage.setItem(newK, oldV);
        localStorage.removeItem(oldK);
      }
    } catch (e) {}
  })();

  /* ---------------- native bridge ---------------- */
  function nativeFn(name) {
    var list = [window.MGNative, window.Android];
    for (var i = 0; i < list.length; i++) {
      try { if (list[i] && typeof list[i][name] === "function") return { obj: list[i], fn: list[i][name] }; } catch (e) {}
    }
    return null;
  }
  function callNative(name, arg) {
    var n = nativeFn(name);
    if (!n) return false;
    try { if (arguments.length > 1) n.fn.call(n.obj, arg); else n.fn.call(n.obj); return true; } catch (e) { return false; }
  }

  /* ---------------- Apps in Toss? (same signals ads.js uses) ---------------- */
  function isToss() {
    try { if (/[?&]ads=toss\b/.test(location.search)) return true; } catch (e) {}
    try { var T = window.Toss; if (T && T.inToss) return true; } catch (e) {}
    try {
      var A = window.AppsInToss;
      if (A && (typeof A.showFullScreenAd === "function" || typeof A.loadFullScreenAd === "function")) return true;
    } catch (e) {}
    return false;
  }

  /* ---------------- audio tracking (before gun-sfx.js runs) ---------------- */
  var ACTXS = [];
  ["AudioContext", "webkitAudioContext"].forEach(function (k) {
    var Orig = window[k];
    if (typeof Orig !== "function" || Orig.__mgTracked) return;
    var W = function () {
      var c = Reflect.construct(Orig, Array.prototype.slice.call(arguments), Orig);
      if (ACTXS.indexOf(c) < 0) ACTXS.push(c);
      if (bgAudio) { suspendedByUs.push(c); try { c.suspend().catch(function () {}); } catch (e) {} }
      return c;
    };
    try { Object.setPrototypeOf(W, Orig); } catch (e) {}
    W.prototype = Orig.prototype;
    W.__mgTracked = true;
    try { window[k] = W; } catch (e) {}
  });

  var bgAudio = false;          /* page is in the background */
  var suspendedByUs = [];
  var pausedMedia = [];
  function suspendAudio() {
    ACTXS.forEach(function (c) {
      try {
        if (c.state === "running") { suspendedByUs.push(c); c.suspend().catch(function () {}); }
      } catch (e) {}
    });
    try {
      document.querySelectorAll("audio,video").forEach(function (m) {
        if (!m.paused) { pausedMedia.push(m); try { m.pause(); } catch (e) {} }
      });
    } catch (e) {}
  }
  /* gun-sfx.js ac() calls ctx.resume() whenever a sound is requested, so a
     stray sound in the background would undo the suspend: hold it down. */
  (function () {
    /* (v81) the old code patched AudioContext.prototype only: on older
       iOS Safari only webkitAudioContext exists, so the guard never
       applied there. (Where both names are the same constructor, the
       flag keeps it from patching twice.) */
    try {
      ["AudioContext", "webkitAudioContext"].forEach(function (name) {
        var P = window[name] && window[name].prototype;
        if (!P || P.__mgBgGuard || typeof P.resume !== "function") return;
        var origResume = P.resume;
        P.resume = function () {
          if (bgAudio) { try { if (suspendedByUs.indexOf(this) < 0) suspendedByUs.push(this); } catch (e) {} return Promise.resolve(); }
          return origResume.apply(this, arguments);
        };
        P.__mgBgGuard = true;
      });
    } catch (e) {}
  })();
  function restoreAudio() {
    var list = suspendedByUs; suspendedByUs = [];
    list.forEach(function (c) { try { if (c.state === "suspended" || c.state === "interrupted") c.resume().catch(function () {}); } catch (e) {} });
    var media = pausedMedia; pausedMedia = [];
    media.forEach(function (m) { try { var p = m.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });
  }

  /* (v153) iOS stops the sound for a call, Siri or an alarm and leaves the
     context "interrupted" (or suspended) when the game is back in front. Any
     finger on the screen brings back whatever is not running. */
  function reviveAudio() {
    if (bgAudio) return;
    ACTXS.forEach(function (c) { try { if (c.state !== "running" && c.state !== "closed") { var q = c.resume(); if (q && q.catch) q.catch(function () {}); } } catch (e) {} });
  }
  ["touchend", "pointerup", "keydown"].forEach(function (n) { window.addEventListener(n, reviveAudio, { capture: true, passive: true }); });

  /* ---------------- state helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function isTitle() { var t = $("mgTitle"); return !!(t && t.classList.contains("show")); }
  function visible(el) {
    if (!el) return false;
    var cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden";
  }
  function combatRunning() {
    var pb = $("railPause");
    return !isTitle() && !!pb && visible(pb) && !$("railPauseMenu") && !$("railResult") && !$("railCont") && !$("mgStory");
  }

  /* ---------------- splash / loading ---------------- */
  var splash = null, bar = null, pct = null, shown = 0, done = false;
  function splashInit() {
    splash = $("mgSplash");
    if (!splash) return;
    bar = splash.querySelector("i");
    pct = splash.querySelector(".spPct");
    /* (v151) real progress: the scripts that have run, then the menu, then the
       pictures still on their way. The bar eases towards it. */
    var globals = ["THREE", "MGLoad", "MGPost", "MGStory", "MGProfile", "MG", "GunSFX", "RAIL"];
    var tick = setInterval(function () {
      if (done) { clearInterval(tick); return; }
      var n = 0, L = window.__srnLoads;
      globals.forEach(function (g) { if (window[g]) n++; });
      var goal = 8 + 62 * n / globals.length;
      if (n === globals.length) goal += L && L.total ? 26 * L.done / Math.max(L.total, 1) : 10;
      shown = Math.min(97, shown + Math.max(0.3, (goal - shown) * 0.3));
      if (goal > shown || shown < goal + 3) paint(shown);
    }, 80);
    var t0 = performance.now();
    var check = setInterval(function () {
      var now = performance.now();
      var menuReady = !!document.querySelector("#mgTitle .tWrap > *") || !!$("mgMenu") && $("mgMenu").children.length > 0;
      /* ready = the menu is there, its 3D backdrop has been drawn once and no
         picture is still coming (it used to wait for 0.7 s of silence) */
      var L = window.__srnLoads, idle = !L || L.n <= 0;
      var drawn = !!window.__mgTitleDrawn || !window.MG;
      if ((document.readyState === "complete" && menuReady && idle && drawn && now - t0 > 400) || now - t0 > 15000) {
        clearInterval(check);
        finishSplash();
      }
    }, 120);
  }
  function paint(v) {
    if (bar) bar.style.width = v.toFixed(1) + "%";
    if (pct) pct.textContent = Math.round(v) + "%";
  }
  function finishSplash() {
    if (done || !splash) { done = true; return; }
    done = true;
    paint(100);
    setTimeout(function () {
      splash.classList.add("out");
      setTimeout(function () { if (splash && splash.parentNode) splash.parentNode.removeChild(splash); }, 420);
      /* (v151) the first mission's files come down while the menu is read */
      setTimeout(function () { try { if (isTitle() && window.RAIL && window.RAIL.prefetch) window.RAIL.prefetch(); } catch (e) {} }, 900);
    }, 160);
  }

  /* ---------------- dialogs (same look as the game's modals) ---------------- */
  function dialog(id, html, bind) {
    var old = $(id); if (old) old.remove();
    var m = document.createElement("div");
    m.id = id;
    m.className = "mgPlatDlg";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="mc">' + html + "</div>";
    document.body.appendChild(m);
    var close = function () { m.remove(); };
    if (bind) bind(m, close);
    return m;
  }
  var BTN_CSS = "";

  /* exit confirm (title) */
  function showExit() {
    dialog("mgExit",
      '<p class="k">EXIT</p><h3>' + (KO ? "게임을 종료할까요?" : "Quit the game?") + "</h3>" +
      '<div class="foot"><button type="button" data-a="stay" class="primary">' + (KO ? "계속 플레이" : "KEEP PLAYING") + "</button>" +
      '<button type="button" data-a="exit">' + (KO ? "종료" : "QUIT") + "</button></div>",
      function (m, close) {
        m.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("button[data-a]");
          if (e.target === m) { close(); return; }
          if (!b) return;
          e.preventDefault(); e.stopPropagation();
          if (b.getAttribute("data-a") === "exit") {
            close();
            if (!callNative("exitApp")) leavePage();
          } else close();
        });
      });
  }

  /* settings sheet */
  var PRIVACY = KO ? "../shoot-right-now-privacy/" : "../shoot-right-now-privacy/#en";
  var LICENSES = [
    ["three.js r128", "MIT License", "https://github.com/mrdoob/three.js"],
    ["GLTFLoader (three.js r128 examples)", "MIT License", "https://github.com/mrdoob/three.js"],
    [KO ? "Blocky Characters 2.0 (캐릭터 모델) — Kenney" : "Blocky Characters 2.0 (character model) — Kenney", "CC0 1.0", "https://kenney.nl"],
    [KO ? "전차 · 권총 모델 — Quaternius" : "Tank and pistol models — Quaternius", "CC0 1.0", "https://quaternius.com"],
    [KO ? "헬기 · 돌격소총 모델 — 3DAssets.dev (폴백: Kazuma · Quaternius)" : "Helicopter and assault rifle models — 3DAssets.dev (fallback: Kazuma, Quaternius)", "CC0 1.0", "https://3dassets.dev"],
    [KO ? "실사 텍스처 — Poly Haven" : "Photo textures — Poly Haven", "CC0 1.0", "https://polyhaven.com"],
    [KO ? "녹음 효과음 (엔진 · 폭발) — CC0 음원" : "Recorded sound effects (engines, explosions) — CC0 audio", "CC0 1.0", ""]
  ];
  var LANG = (document.documentElement.lang || "ko").slice(0, 2).toLowerCase();
  function setLang(l) {
    if (l === LANG) return;
    try { localStorage.setItem("srn_lang", l); } catch (e) {}
    location.href = { ko: "index.html", en: "en.html", ja: "ja.html" }[l] + location.search;
  }
  function showSettings() {
    dialog("mgSettings",
      '<p class="k">SETTINGS</p><h3>' + (KO ? "설정 · 정보" : "Settings & info") + "</h3>" +
      '<div class="list">' +
      /* (v188) 언어 고르기: 고른 언어는 srn_lang 에 남고, index.html 이 읽어 그 언어판을 연다 */
      '<div class="lang" role="group" aria-label="' + (KO ? "언어" : "Language") + '">' + [["ko", "한국어"], ["en", "English"], ["ja", "日本語"]].map(function (l) {
        var on = l[0] === LANG;
        return '<button type="button" lang="' + l[0] + '" data-lang="' + l[0] + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : "") + ">" + l[1] + "</button>";
      }).join("") + "</div>" +
      '<a class="row" href="' + PRIVACY + '" target="_blank" rel="noopener"><span>' + (KO ? "개인정보처리방침" : "Privacy policy") + '</span><i>›</i></a>' +
      '<button class="row" type="button" data-a="lic"><span>' + (KO ? "오픈소스 라이선스" : "Open-source licenses") + '</span><i>›</i></button>' +
      '<button class="row" type="button" data-a="backup"><span>' + (KO ? "기록 백업 · 옮기기" : "Back up & move record") + '</span><i>›</i></button>' +
      '<button class="row danger" type="button" data-a="reset"><span>' + (KO ? "데이터 초기화" : "Reset data") + '</span><i>›</i></button>' +
      "</div>" +
      '<p class="ver">' + (KO ? "지금 바로 쏴!" : "Shoot Right Now") + " · " + VERSION + "</p>" +
      '<div class="foot"><button type="button" data-a="close" class="primary">' + (KO ? "닫기" : "CLOSE") + "</button></div>",
      function (m, close) {
        m.addEventListener("click", function (e) {
          var g = e.target.closest && e.target.closest("[data-lang]");
          if (g) { e.preventDefault(); e.stopPropagation(); setLang(g.getAttribute("data-lang")); return; }
          var b = e.target.closest && e.target.closest("[data-a]");
          if (e.target === m) { close(); return; }
          if (!b) return;
          e.preventDefault(); e.stopPropagation();
          var a = b.getAttribute("data-a");
          if (a === "lic") showLicenses();
          else if (a === "reset") showReset();
          else if (a === "backup") { close(); if (window.MGProfile && window.MGProfile.openBackup) window.MGProfile.openBackup(); }
          else close();
        });
      });
  }
  function showLicenses() {
    var rows = LICENSES.map(function (l) {
      var name = l[2] ? '<a href="' + l[2] + '" target="_blank" rel="noopener">' + l[0] + "</a>" : l[0];
      return '<li><span>' + name + "</span><b>" + l[1] + "</b></li>";
    }).join("");
    dialog("mgLicenses",
      '<p class="k">LICENSES</p><h3>' + (KO ? "오픈소스 라이선스" : "Open-source licenses") + "</h3>" +
      '<ul class="lic">' + rows + "</ul>" +
      '<p class="note">' + (KO ? "MIT 라이선스 전문은 각 프로젝트 페이지에서 볼 수 있어요. CC0 자산은 퍼블릭 도메인이라 출처 표기 의무는 없지만 감사의 뜻으로 적었어요." : "Full MIT license texts are on each project page. CC0 assets are public domain; credited here with thanks.") + "</p>" +
      '<div class="foot"><button type="button" data-a="close" class="primary">' + (KO ? "닫기" : "CLOSE") + "</button></div>",
      function (m, close) {
        m.addEventListener("click", function (e) {
          if (e.target === m || (e.target.closest && e.target.closest('[data-a="close"]'))) { e.preventDefault(); close(); }
        });
      });
  }
  var DATA_KEYS = ["srn_profile", "srn_daily", "srn_sound", "srn_haptics", "mgGfx", "srn_gfx", "srn_tut", "srn_story", "srn_review", "myeolgong_profile", "myeolgong_sound", "myeolgong_tut", "myeolgong_story", "myeolgong_review"];
  function showReset() {
    dialog("mgReset",
      '<p class="k">RESET</p><h3>' + (KO ? "데이터를 초기화할까요?" : "Reset all data?") + "</h3>" +
      '<p class="note">' + (KO ? "작전 기록·별·계급·포인트·보급품·스토리 기록과 소리·진동·그래픽 설정이 모두 처음 상태로 돌아가요. 되돌릴 수 없으니, 남기고 싶다면 먼저 기록 백업에서 코드를 복사해 두세요." : "Mission records, stars, rank, points, supplies, story progress and the sound, haptics and graphics settings all go back to the start. This cannot be undone, so copy a backup code first if you want to keep them.") + "</p>" +
      '<div class="foot"><button type="button" data-a="cancel" class="primary">' + (KO ? "취소" : "CANCEL") + "</button>" +
      '<button type="button" data-a="reset" class="danger">' + (KO ? "초기화" : "RESET") + "</button></div>",
      function (m, close) {
        m.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("button[data-a]");
          if (e.target === m) { close(); return; }
          if (!b) return;
          e.preventDefault(); e.stopPropagation();
          if (b.getAttribute("data-a") !== "reset") { close(); return; }
          try {
            var kill = DATA_KEYS.slice();
            for (var i = 0; i < localStorage.length; i++) {
              var k = localStorage.key(i);
              if (k && /^(myeolgong_|srn_|mg[A-Z])/.test(k) && kill.indexOf(k) < 0) kill.push(k);
            }
            kill.forEach(function (k) { localStorage.removeItem(k); });
          } catch (err) {}
          location.reload();
        });
      });
  }

  /* title footer links next to mgTut (replay training): privacy · licenses · reset.
     .mFoot is hidden on landscape phones (max-height 600), so the same three items
     are also reachable from the small gear in the title icon row. */
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l1.8-1.3-1.8-3.1-2.1.8a7.4 7.4 0 0 0-2.6-1.5L14.3 3h-4.6l-.4 2.4a7.4 7.4 0 0 0-2.6 1.5l-2.1-.8-1.8 3.1 1.8 1.3a7.6 7.6 0 0 0 0 3l-1.8 1.3 1.8 3.1 2.1-.8a7.4 7.4 0 0 0 2.6 1.5l.4 2.4h4.6l.4-2.4a7.4 7.4 0 0 0 2.6-1.5l2.1.8 1.8-3.1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  function ensureGear() {
    var icons = document.querySelector("#mgTitle .mIcons");
    if (!icons || $("mgSettingsBtn")) return;
    var b = document.createElement("button");
    b.id = "mgSettingsBtn";
    b.className = "mIco";
    b.type = "button";
    b.setAttribute("aria-label", KO ? "설정 · 정보" : "Settings & info");
    b.title = b.getAttribute("aria-label");
    b.innerHTML = GEAR;
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); showSettings(); });
    icons.appendChild(b);
  }
  var LINK_CSS = "background:none;border:0;color:#c9b871;font-family:inherit;font-weight:700;font-size:12px;line-height:1;text-decoration:underline;cursor:pointer;padding:6px";
  function ensureFootLinks() {
    var tut = $("mgTut");
    if (!tut || $("mgPrivLink") || !tut.parentNode) return;
    var foot = tut.parentNode;
    var a = document.createElement("a");
    a.id = "mgPrivLink";
    a.href = PRIVACY;
    a.target = "_blank";
    a.rel = "noopener";
    a.style.cssText = LINK_CSS;
    a.textContent = KO ? "개인정보처리방침" : "Privacy policy";
    var lic = document.createElement("button");
    lic.id = "mgLicLink";
    lic.type = "button";
    lic.style.cssText = LINK_CSS;
    lic.textContent = KO ? "오픈소스 라이선스" : "Licenses";
    lic.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); showLicenses(); });
    var rst = document.createElement("button");
    rst.id = "mgResetLink";
    rst.type = "button";
    rst.style.cssText = LINK_CSS;
    rst.textContent = KO ? "데이터 초기화" : "Reset data";
    rst.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); showReset(); });
    /* order: tut · privacy · licenses · reset */
    var anchor = tut;
    [a, lic, rst].forEach(function (el) { foot.insertBefore(el, anchor.nextSibling); anchor = el; });
  }

  /* ---------------- back button ---------------- */
  function clickIn(root, sel) {
    var b = root && root.querySelector(sel);
    if (!b) return false;
    b.click();
    return true;
  }
  function MGBack() {
    if (isToss()) return false;          /* Toss: its own navigation handles back */
    try {
      /* our own dialogs, topmost first */
      if ($("mgReset")) { $("mgReset").remove(); return true; }
      if ($("mgLicenses")) { $("mgLicenses").remove(); return true; }
      if ($("mgSettings")) { $("mgSettings").remove(); return true; }
      if ($("mgExit")) { $("mgExit").remove(); return true; }
      /* ad preview overlay: never skip an ad from back */
      if ($("mgAd")) return true;
      /* photo mode on the result card */
      var photo = $("railPhoto");
      if (photo) { if (!clickIn(photo, 'button[data-a="close"]')) photo.remove(); return true; }
      /* story cut-scene / ending */
      if ($("mgStory")) { if (window.__storySkip) window.__storySkip(); else $("mgStory").remove(); return true; }
      /* menu modals: depot, uniforms, story archive, rank perks */
      if ($("mgModal")) { $("mgModal").remove(); return true; }
      /* result card -> main menu (same route as its TITLE button, ads included) */
      var res = $("railResult");
      if (res) { if (!clickIn(res, 'button[data-act="title"]') && window.MG) window.MG.toTitle(); return true; }
      /* continue? -> pause menu on top of it (the countdown keeps its own rules) */
      if ($("railCont") && !$("railPauseMenu")) return true;
      /* pause menu -> resume */
      var pm = $("railPauseMenu");
      if (pm) { if (pm.__resume) pm.__resume(); else pm.remove(); return true; }
      /* in a mission -> pause */
      if (combatRunning()) {
        var pb = $("railPause");
        try { pb.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); } catch (e) {
          pb.dispatchEvent(new Event("pointerdown", { bubbles: true, cancelable: true }));
        }
        return true;
      }
      /* mission loading / intro without a story: hold */
      if (!isTitle()) return true;
      /* title -> exit confirm */
      showExit();
      return true;
    } catch (e) {
      window.__mgBackErr = String(e);
      return true;
    }
  }
  window.MGBack = MGBack;

  /* browser back button: keep one sentinel entry so "back" comes to us */
  var trapOff = /[?&]nobacktrap\b/.test(location.search);
  function trapEnabled() { return !trapOff && !isToss(); }
  function onSentinel() { try { return !!(history.state && history.state.mgTrap); } catch (e) { return false; } }
  function armTrap() {
    if (!trapEnabled()) return;
    if (bareTitle()) return;             /* nothing to handle: let back leave */
    try { if (!onSentinel()) history.pushState({ mgTrap: 1 }, ""); } catch (e) {}
  }
  var dropping = false, dropTimer = 0;
  function dropTrap() {
    /* step back off our own sentinel without the page reacting */
    if (!onSentinel() || dropping) return;
    dropping = true;
    skipPop = true;
    clearTimeout(dropTimer);
    dropTimer = setTimeout(function () { dropping = false; skipPop = false; }, 1500);
    try { history.back(); } catch (e) { dropping = false; skipPop = false; }
  }
  /* plain web "quit": step back past our sentinel (if any) to the previous page */
  function leavePage() {
    if (isToss()) return;
    trapOff = true;
    try {
      var n = onSentinel() ? 2 : 1;
      if (history.length > n) { history.go(-n); return; }
    } catch (e) {}
    /* (v81) a page opened directly has no history to go back to, so the
       exit button used to do nothing at all. Try closing the tab, and if
       the browser refuses, say so instead of staying silent. */
    try { window.close(); } catch (e) {}
    var ko = (document.documentElement.lang || "").startsWith("ko");
    var d = document.createElement("div");
    d.textContent = ko ? "이 페이지는 브라우저에서 직접 열려서 돌아갈 곳이 없어요 — 탭을 닫아 주세요" : "This page was opened directly, so there is nothing to go back to — please close the tab";
    d.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;max-width:88vw;padding:12px 16px;border-radius:12px;background:rgba(10,16,10,.92);border:2px solid #e8c860;color:#fff;font:700 14px/1.4 Pretendard,system-ui,sans-serif;text-align:center";
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3500);
  }
  function bareTitle() {
    return isTitle() && !$("mgExit") && !$("mgSettings") && !$("mgLicenses") && !$("mgReset") && !$("mgModal") && !$("mgStory") && !$("mgAd");
  }
  var skipPop = false;
  window.addEventListener("popstate", function () {
    if (skipPop) { skipPop = false; dropping = false; clearTimeout(dropTimer); syncTrap(); return; }
    if (!trapEnabled()) return;
    if (MGBack()) { armTrap(); return; }
    /* not handled (bare title): leave the page */
    if (history.length > 1) { try { history.back(); } catch (e) {} }
  });
  /* keep the sentinel in sync with the screen: armed while a mission/overlay is
     up, dropped (silently) once we are back on the bare title */
  function syncTrap() {
    if (!trapEnabled()) return;
    if (bareTitle()) dropTrap(); else armTrap();
  }
  setInterval(function () { if (!skipPop && !dropping) syncTrap(); }, 500);

  /* ---------------- screen wake lock ---------------- */
  var wl = null, wlWanted = false, nativeAwake = null;
  function setNativeAwake(on) {
    if (nativeAwake === on) return;
    if (callNative("keepScreenOn", !!on)) nativeAwake = on;
  }
  function acquireWake() {
    wlWanted = true;
    setNativeAwake(true);
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible" || wl) return;
    try {
      navigator.wakeLock.request("screen").then(function (s) {
        wl = s;
        s.addEventListener("release", function () { if (wl === s) wl = null; });
        if (!wlWanted) { try { s.release(); } catch (e) {} }
      }).catch(function () {});
    } catch (e) {}
  }
  function releaseWake() {
    wlWanted = false;
    setNativeAwake(false);
    if (wl) { var s = wl; wl = null; try { s.release(); } catch (e) {} }
  }
  function syncWake() {
    if (combatRunning() && !bgAudio) acquireWake(); else releaseWake();
  }

  /* ---------------- background / foreground ---------------- */
  function goBackground(why) {
    if (bgAudio) return;
    bgAudio = true;
    if (combatRunning()) {
      var pb = $("railPause");
      if (pb && !$("railPauseMenu")) {
        try { pb.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); } catch (e) {}
      }
    }
    suspendAudio();
    releaseWake();
    window.__mgBackground = why;
  }
  function goForeground() {
    if (!bgAudio) return;
    bgAudio = false;
    restoreAudio();
    syncWake();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) goBackground("visibility"); else goForeground();
  });
  window.addEventListener("pagehide", function () { goBackground("pagehide"); });
  window.addEventListener("pageshow", function () { if (!document.hidden) goForeground(); });
  window.addEventListener("blur", function () {
    /* a cross-origin ad iframe taking focus also blurs the window: ignore that */
    setTimeout(function () {
      if (document.activeElement && document.activeElement.tagName === "IFRAME") return;
      if (!document.hasFocus || !document.hasFocus()) goBackground("blur");
    }, 0);
  });
  window.addEventListener("focus", function () { if (!document.hidden) goForeground(); });

  /* ---------------- in-app review ---------------- */
  /* war order of the 23 operations (same as rail.js ORD) */
  var ORD = [6, 7, 8, 9, 10, 21, 17, 11, 12, 14, 1, 18, 16, 22, 2, 3, 13, 20, 4, 15, 19, 23, 5];
  var REVIEW_FROM = 2;             /* operation 1-3 (war-order index 2) or later */
  function reviewDone() { try { return localStorage.getItem("srn_review") === "1"; } catch (e) { return false; } }
  function hookRecord() {
    var P = window.MGProfile;
    if (!P || typeof P.record !== "function" || P.record.__mgHooked) return;
    var orig = P.record;
    var wrapped = function (r) {
      var out = orig.apply(this, arguments);
      try {
        if (r && r.cleared && !r.practice && !reviewDone()) {
          var i = ORD.indexOf(+r.stage);
          if (i >= REVIEW_FROM) scheduleReview(0);
        }
      } catch (e) {}
      return out;
    };
    wrapped.__mgHooked = true;
    P.record = wrapped;
  }
  function scheduleReview(tries) {
    setTimeout(function () {
      var res = $("railResult");
      var blocked = $("mgStory") || $("mgAd") || $("railPhoto") || bgAudio;
      if (res && !blocked) {
        if (callNative("requestReview")) { try { localStorage.setItem("srn_review", "1"); } catch (e) {} }
        window.__mgReviewAsked = nativeFn("requestReview") ? "native" : "web-noop";
        return;
      }
      if (tries < 40 && (res || $("mgStory") || tries < 10)) scheduleReview(tries + 1);
    }, 700);
  }

  /* ---------------- styles ---------------- */
  function css() {
    if ($("mgPlatCss")) return;
    var st = document.createElement("style");
    st.id = "mgPlatCss";
    st.textContent = [
      "#mgSplash{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;",
      "background:radial-gradient(120% 88% at 50% 0%,rgba(64,80,42,.62),rgba(8,11,6,.97) 62%),#0b0f08;color:#eef1e6;transition:opacity .4s ease}",
      "#mgSplash.out{opacity:0;pointer-events:none}",
      "#mgSplash .spK{margin:0 0 14px;font:800 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.34em;color:#c9b871}",
      "#mgSplash h1{margin:0;font-size:clamp(38px,11vw,64px);font-weight:900;letter-spacing:-.035em;line-height:1;text-shadow:0 4px 0 rgba(0,0,0,.5)}",
      "#mgSplash h1 em{font-style:normal;color:#c9b871}",
      "#mgSplash .spBar{width:min(280px,70vw);height:8px;margin:30px auto 10px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;border:1px solid rgba(201,184,113,.35)}",
      "#mgSplash .spBar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8f9f55,#e0cf86);transition:width .12s linear}",
      "#mgSplash .spPct{margin:0;font:800 12px/1 ui-monospace,monospace;letter-spacing:.18em;color:#b9c2ab}",
      ".mgPlatDlg{position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:calc(var(--sat) + 14px) calc(var(--sar) + 14px) calc(var(--sab) + 14px) calc(var(--sal) + 14px);color:#fff;",
      "font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',system-ui,-apple-system,sans-serif;text-align:center}",
      ".mgPlatDlg .mc{width:min(420px,100%);max-height:calc(100vh - 28px - var(--sat) - var(--sab));overflow:auto;border-radius:18px;border:1px solid rgba(201,184,113,.4);background:linear-gradient(180deg,#1c2414,#0e120a);padding:20px 18px 16px;box-shadow:0 18px 60px rgba(0,0,0,.55)}",
      ".mgPlatDlg .k{margin:0 0 8px;font:800 11px/1 ui-monospace,monospace;letter-spacing:.3em;color:#c9b871}",
      ".mgPlatDlg h3{margin:0 0 12px;font-size:22px;font-weight:900}",
      ".mgPlatDlg .note{margin:6px 2px 4px;font-size:13px;line-height:1.55;color:#c3cbb6;text-align:left}",
      ".mgPlatDlg .foot{display:flex;gap:8px;margin-top:14px}",
      ".mgPlatDlg .foot button{flex:1;min-height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;font-family:inherit;font-weight:800;font-size:15px;line-height:1;cursor:pointer;touch-action:manipulation}",
      ".mgPlatDlg .foot button.primary{border-color:#c9b871;background:linear-gradient(180deg,#4c5c2d,#2b3520)}",
      ".mgPlatDlg .foot button.danger{border-color:#c9705a;color:#ffd2c6}",
      ".mgPlatDlg .list{display:grid;gap:8px;margin-top:6px}",
      ".mgPlatDlg .lang{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}",
      ".mgPlatDlg .lang button{min-width:0;min-height:48px;padding:0 4px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font-family:inherit;font-weight:800;font-size:14px;line-height:1;cursor:pointer}",
      ".mgPlatDlg .lang button.on{border-color:#e2cd8c;background:rgba(226,205,140,.18);color:#ffe9a8}",
      ".mgPlatDlg .lang button:focus-visible{outline:2px solid #ffe9a8;outline-offset:2px}",
      ".mgPlatDlg .row{display:flex;align-items:center;justify-content:space-between;min-height:50px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font-family:inherit;font-weight:800;font-size:15px;line-height:1;cursor:pointer;text-decoration:none;touch-action:manipulation}",
      ".mgPlatDlg .row i{font-style:normal;color:#c9b871;font-size:20px}",
      ".mgPlatDlg .row.danger span{color:#ffd2c6}",
      ".mgPlatDlg .ver{margin:12px 0 0;font:700 11px/1 ui-monospace,monospace;letter-spacing:.16em;color:#7f8a73}",
      ".mgPlatDlg ul.lic{list-style:none;margin:6px 0 0;padding:0;text-align:left}",
      ".mgPlatDlg ul.lic li{display:flex;justify-content:space-between;gap:10px;padding:9px 2px;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px;line-height:1.4}",
      ".mgPlatDlg ul.lic a{color:#e6e2cf}",
      ".mgPlatDlg ul.lic b{flex:none;font:800 11px/1.6 ui-monospace,monospace;color:#c9b871}"
    ].join("");
    document.head.appendChild(st);
  }

  /* ---------------- boot ---------------- */
  css();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  function boot() {
    splashInit();
    armTrap();
    ensureGear();
    ensureFootLinks();
    hookRecord();
    try {
      /* (v153) in a fight the markers over the enemies change style every frame,
         and each change ran this check, computed styles and all, 60 times a
         second. Five times a second is plenty for what it looks after. */
      var moT = 0;
      new MutationObserver(function () {
        if (moT) return;
        moT = setTimeout(function () { moT = 0; ensureGear(); ensureFootLinks(); hookRecord(); syncWake(); }, 200);
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    } catch (e) {}
    setInterval(function () { ensureFootLinks(); hookRecord(); syncWake(); }, 1000);
  }

  window.MGPlatform = {
    version: VERSION,
    back: MGBack,
    audioContexts: function () { return ACTXS.map(function (c) { return c.state; }); },
    wake: function () { return { wanted: wlWanted, held: !!wl, native: nativeAwake }; },
    background: function () { return bgAudio; },
    settings: showSettings,
    licenses: showLicenses,
    dataKeys: DATA_KEYS
  };
})();
