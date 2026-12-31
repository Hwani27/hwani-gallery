/* CrazyGames SDK v3 공통 어댑터 — 《지금 바로 점프!》 · 《지금 바로 쏴!》 CG 빌드 전용
 * =============================================================================
 * tools/crazygames-pack.mjs 가 만든 CG 빌드의 index.html <head> 에서
 *   <script>window.CG_PORTAL_CONFIG={game:"jump"|"shoot", ads:false, dataPrefixes:[...]};</script>
 *   <script src="./crazygames-adapter.js"></script>
 * 순서로 로드됩니다. 원본 웹 갤러리(baro-baro-jump/ · shoot-right-now/)에는 이 파일이 없습니다.
 *
 * ── 동작 요약 (공식 문서 https://docs.crazygames.com/sdk/intro/ · SDK v3, 2026-12-30 확인)
 *   · window.CrazyGames.SDK.init()            → 반드시 await (2.5초 타임아웃, 실패해도 게임은 그대로 진행)
 *   · SDK.game.loadingStart/Stop, gameplayStart/Stop
 *   · SDK.ad.requestAd('midgame' | 'rewarded', {adStarted, adFinished, adError})   ※ 'midroll' 아님
 *   · SDK.ad.hasAdblock(), SDK.banner.requestBanner({id,width,height})
 *   · SDK.game.settings.muteAudio + addSettingsChangeListener(fn)
 *   · SDK.data.getItem/setItem/removeItem/clear
 *   · SDK.user.systemInfo.locale / device.type
 *
 * ── Basic Launch(광고 비활성) 기본값: ads=false
 *   · Portal.adEnabled=false → 보상형/전면/배너는 모두 no-op(항상 false 를 resolve)
 *   · 점프: window.CGToss 셰임에 showRewarded 를 아예 넣지 않아 게임의 revAvail() 이 false
 *           → 이어하기 버튼이 생성되지 않고, 행운 상자(.lb7-ad)·코인 2배([data-jb="2x"]) 버튼은
 *             CSS 로 숨긴다(효과 없는 보상형 버튼 금지 규칙 대응).
 *   · 쏴:   window.MGAds.available() === false → 부활/보급/2배 버튼·전면·배너가 모두 숨는다.
 *   · Full Launch 빌드에서 CFG.ads=true 로 바꾸면 같은 어댑터가 SDK 광고로 동작한다.
 *     (로컬 확인용: ?portal=crazygames&ads=on / ?portal=crazygames&ads=off)
 *
 * ── 활성 조건
 *   ?portal=crazygames 이거나 호스트가 *.crazygames.com / *.crazygames.dev / *.crazygames.org 일 때만 SDK 와 연동.
 *   그 밖(파일 열기, 일반 정적 서버)에서는 SDK 호출은 no-op 이지만, 게임 드라이버(셰임·광고버튼 숨김·MGAds)는
 *   그대로 설치되어 CG 빌드가 어디서 열려도 "죽은 광고 버튼"이 보이지 않는다.
 *
 * ── 게임 JS 치환 (packager 가 CG 빌드에서만 적용)
 *   점프: Toss 전역 참조 → window.CGToss 치환 · 쏴: ads.js 제거 후 이 어댑터가 window.MGAds 를 구현
 */
(function () {
  "use strict";
  if (window.CGPortal && window.CGPortal.__loaded) return;

  var q = null;
  try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
  var forced = !!(q && q.get("portal") === "crazygames");
  var cgHost = /(^|\.)crazygames\.com$/i.test(location.hostname) ||
               /(^|\.)crazygames\.dev$/i.test(location.hostname) ||
               /(^|\.)crazygames\.org$/i.test(location.hostname);
  var active = forced || cgHost;

  /* 게임별 설정: <script>window.CG_PORTAL_CONFIG = {...}</script> 가 이 파일보다 먼저 실행됩니다. */
  var CFG = Object.assign({
    game: "",
    ads: false,               // ★ Basic Launch 기본: 광고 자리 자체를 내지 않는다
    initTimeoutMs: 2500,
    dataPrefixes: []
  }, window.CG_PORTAL_CONFIG || {});
  if (q && q.get("ads") === "on") CFG.ads = true;      // 로컬 QA 용 강제 스위치
  if (q && q.get("ads") === "off") CFG.ads = false;
  CFG.ads = !!CFG.ads;

  var Portal = {
    __loaded: true,
    active: active,
    game: CFG.game,
    sdkReady: false,
    environment: "none",
    adblock: null,
    muted: false,
    mutedAd: false,
    adBusy: false,
    adEnabled: !!(active && CFG.ads),
    hooks: { adBefore: null, adAfter: null },   // 게임별 일시정지/재개 훅(Full 단계)
    _q: [],            // init 전 이벤트 큐
    _lastGp: null,
    _muteListeners: [],
    _stateTimer: null
  };

  function log() {
    try {
      if (window.__CG_DEBUG || forced) console.debug.apply(console, ["[CGPortal]"].concat([].slice.call(arguments)));
    } catch (e) {}
  }

  function sdk() {
    try { return (window.CrazyGames && window.CrazyGames.SDK) || null; } catch (e) { return null; }
  }

  function whenReady(fn) {
    if (Portal.sdkReady) { try { fn(sdk()); } catch (e) { log("whenReady err", e); } }
    else Portal._q.push(fn);
  }

  /* ---------------- 1) SDK 스크립트 로드 + init ---------------- */
  Portal.init = function () {
    if (!active || Portal._initStarted) return;
    Portal._initStarted = true;

    // 로딩 시작은 SDK 준비 전이라도 큐에 쌓아 init 후 전달
    Portal.loadingStart();

    var done = false;
    function finish(ok) {
      if (done) return; done = true;
      if (!ok) { log("SDK init timeout/실패 — 게임은 그대로 진행"); return; }
      try {
        Portal.environment = sdk().environment || "unknown";
        if (Portal.environment !== "crazygames" && Portal.environment !== "local") {
          log("SDK environment =", Portal.environment, "(광고/이벤트는 no-op)");
        }
      } catch (e) {}
      Portal.sdkReady = true;
      var queued = Portal._q; Portal._q = [];
      queued.forEach(function (fn) { try { fn(sdk()); } catch (e) { log("queue err", e); } });
      initMute();
      initAdblock();
      if (CFG.dataPrefixes && CFG.dataPrefixes.length) Portal.data.install(CFG.dataPrefixes);
      log("ready", Portal.environment, "ads:", Portal.adEnabled);
    }

    function inject() {
      var S = sdk();
      if (S && typeof S.init === "function") {
        try {
          Promise.resolve(S.init()).then(function () { finish(true); }, function (e) { log("init reject", e); finish(false); });
        } catch (e) { log("init throw", e); finish(false); }
        return;
      }
      var sc = document.createElement("script");
      sc.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
      sc.async = true;
      sc.onload = function () {
        var S2 = sdk();
        if (S2 && typeof S2.init === "function") {
          Promise.resolve(S2.init()).then(function () { finish(true); }, function (e) { log("init reject", e); finish(false); });
        } else finish(false);
      };
      sc.onerror = function () { finish(false); };
      (document.head || document.documentElement).appendChild(sc);
    }

    setTimeout(function () { finish(false); }, CFG.initTimeoutMs);   // 절대 게임을 막지 않음
    inject();
  };

  /* ---------------- 2) 로딩 / 게임플레이 이벤트 ---------------- */
  function callGame(method) {
    if (!Portal.sdkReady) { Portal._q.push(function (S) { try { S.game[method](); } catch (e) {} }); return; }
    try { sdk().game[method](); } catch (e) { log(method, e); }
  }
  Portal.loadingStart = function () { callGame("loadingStart"); log("loadingStart"); };
  Portal.loadingStop = function () { callGame("loadingStop"); log("loadingStop"); };
  Portal.gameplayStart = function () {
    if (Portal._lastGp === "play") return;
    Portal._lastGp = "play";
    callGame("gameplayStart"); log("gameplayStart");
    try { window.__cgFirstGameplayAt = window.__cgFirstGameplayAt || performance.now(); } catch (e) {}
  };
  Portal.gameplayStop = function () {
    if (Portal._lastGp === "stop") return;
    Portal._lastGp = "stop";
    callGame("gameplayStop"); log("gameplayStop");
  };

  /* 상태 폴링 도우미:
   *   CGPortal.watchState(function(){ return stateString; }, { playing: [...], loading: [...], menu: [...] })
   * 상태가 바뀔 때만 start/stop. 첫 플레이 진입 때 loadingStop 도 함께 호출. */
  Portal.watchState = function (getState, map) {
    if (!active) return;
    var prev = null, firstPlay = false;
    function tick() {
      var s;
      try { s = String(getState() || ""); } catch (e) { return; }
      if (s === prev) return;
      var wasPlaying = prev !== null && (map.playing || []).indexOf(prev) >= 0;
      var isPlaying = (map.playing || []).indexOf(s) >= 0;
      prev = s;
      if (isPlaying && !wasPlaying) {
        if (!firstPlay) { firstPlay = true; Portal.loadingStop(); }
        Portal.gameplayStart();
      } else if (!isPlaying && wasPlaying) {
        Portal.gameplayStop();
      }
    }
    if (Portal._stateTimer) clearInterval(Portal._stateTimer);
    Portal._stateTimer = setInterval(tick, 150);
    tick();
  };

  /* ---------------- 3) 음소거 (settings.muteAudio) ---------------- */
  function applyMute(silent) {
    var m = !!Portal.muted;
    window.__cgMuteAudio = m;          // 게임 공통 전역 플래그 (게임별 1줄 패치가 이걸 봄)
    window.__cgMute = m;               // 쏴(engine.js SFX.isOn) 별칭
    try { if (typeof Portal._applyAudioGate === "function") Portal._applyAudioGate(m); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("cg-mute-change", { detail: m })); } catch (e) {}
    Portal._muteListeners.forEach(function (fn) { try { fn(m); } catch (e) {} });
    if (!silent) log("muteAudio =", m);
  }
  function initMute() {
    if (!Portal.sdkReady) { return; }
    try {
      var st = sdk().game.settings;
      var forcedMute = q && q.get("muteAudio") === "true";
      Portal.muted = forcedMute || !!(st && st.muteAudio);
      applyMute(true);
      if (typeof sdk().game.addSettingsChangeListener === "function") {
        sdk().game.addSettingsChangeListener(function (newSettings) {
          Portal.muted = !!(newSettings && newSettings.muteAudio);
          applyMute(false);
        });
      }
    } catch (e) { log("mute init", e); }
  }
  Portal.onMuteChange = function (fn) {
    if (typeof fn === "function") { Portal._muteListeners.push(fn); try { fn(!!Portal.muted); } catch (e) {} }
  };

  /* ---------------- 4) 광고 ---------------- */
  function initAdblock() {
    if (!Portal.sdkReady || !Portal.adEnabled) return;
    try {
      if (sdk().ad && typeof sdk().ad.hasAdblock === "function") {
        Promise.resolve(sdk().ad.hasAdblock()).then(function (v) { Portal.adblock = !!v; log("adblock:", Portal.adblock); }, function () {});
      }
    } catch (e) {}
  }

  function runAd(type, placement) {
    return new Promise(function (resolve) {
      if (!active || !Portal.adEnabled || !Portal.sdkReady) { resolve(false); return; }
      if (Portal.adBusy) { resolve(false); return; }          // 연쇄 광고 금지
      var S = sdk();
      if (!S || !S.ad || typeof S.ad.requestAd !== "function") { resolve(false); return; }
      Portal.adBusy = true;
      var settled = false;
      function finish(ok) {
        if (settled) return; settled = true;
        Portal.adBusy = false;
        Portal.mutedAd = false;
        try { if (typeof Portal.hooks.adAfter === "function") Portal.hooks.adAfter(ok, placement); } catch (e) {}
        resolve(!!ok);
      }
      try {
        S.ad.requestAd(type, {
          adStarted: function () {
            Portal.mutedAd = true;
            try { if (typeof Portal.hooks.adBefore === "function") Portal.hooks.adBefore(placement); } catch (e) {}
          },
          adFinished: function () { finish(true); },                      // 보상은 rewarded의 adFinished에서만
          adError: function (err) {
            log("adError", type, placement, err && err.code, err && err.message);
            if (err && err.code === "adblock") Portal.adblock = true;
            finish(false);
          }
        });
      } catch (e) {
        log("requestAd throw", e);
        finish(false);
      }
      // 안전 타임아웃(SDK가 콜백을 안 줄 때만)
      setTimeout(function () { if (!settled) { log("ad timeout", type, placement); finish(false); } }, 95000);
    });
  }

  Portal.showRewarded = function (placement) {
    if (!Portal.adEnabled) return Promise.resolve(false);   // Basic: 버튼 자체가 숨겨져야 함(게임 분기)
    return runAd("rewarded", placement || "rewarded");
  };
  Portal.showMidgame = function (placement) {
    if (!Portal.adEnabled) return Promise.resolve(false);
    return runAd("midgame", placement || "midgame");
  };

  /* ---------------- 5) 배너 (Full Launch, 메뉴 화면만) ---------------- */
  var bannerState = { shown: false, id: "cg-banner-host" };
  Portal.showBanner = function (w, h) {
    if (!active || !Portal.adEnabled || !Portal.sdkReady) return;
    var S = sdk(); if (!S || !S.banner || typeof S.banner.requestBanner !== "function") return;
    var host = document.getElementById(bannerState.id);
    if (!host) {
      host = document.createElement("div");
      host.id = bannerState.id;
      host.style.cssText = "position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:2147483000;display:flex;justify-content:center;align-items:flex-end;pointer-events:auto;";
      var inner = document.createElement("div");
      inner.id = bannerState.id + "-inner";
      inner.style.cssText = "width:" + w + "px;height:" + h + "px;";
      host.appendChild(inner);
      (document.body || document.documentElement).appendChild(host);
    }
    bannerState.shown = true;
    try { Promise.resolve(S.banner.requestBanner({ id: bannerState.id + "-inner", width: w, height: h })).catch(function (e) { log("banner err", e && e.code); }); } catch (e) {}
  };
  Portal.hideBanner = function () {
    bannerState.shown = false;
    var host = document.getElementById(bannerState.id);
    if (host && host.parentNode) host.parentNode.removeChild(host);
  };
  Portal.setBannerVisible = function (visible) {
    if (visible) {
      var mobile = (window.matchMedia && matchMedia("(max-width: 768px)").matches);
      Portal.showBanner(mobile ? 320 : 728, mobile ? 50 : 90);
    } else Portal.hideBanner();
  };

  /* ---------------- 6) Data 모듈 (localStorage 미러, 클라우드 저장) ---------------- */
  Portal.data = (function () {
    var installed = false, prefixes = [], ok = false;
    var realGet = null, realSet = null, realRemove = null;

    function allowed(k) {
      if (typeof k !== "string") return false;
      for (var i = 0; i < prefixes.length; i++) if (k.indexOf(prefixes[i]) === 0) return true;
      return false;
    }
    function sdkData() {
      try { var S = sdk(); return Portal.sdkReady && S && S.data ? S.data : null; } catch (e) { return null; }
    }
    function migrate() {
      // CrazyGames 권장: 기존 localStorage 값을 SDK data로 1회 복사(클라우드에 값이 있으면 클라우드 우선)
      var D = sdkData(); if (!D) return;
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (!allowed(k)) continue;
          var v = localStorage.getItem(k); if (v === null) continue;
          var cur = null; try { cur = D.getItem(k); } catch (e) {}
          if (cur === null || cur === undefined) { try { D.setItem(k, v); } catch (e2) {} }
          else if (cur !== v) { try { localStorage.setItem(k, cur); } catch (e3) {} }
        }
      } catch (e) { log("data migrate", e); }
    }
    function install(list) {
      prefixes = (list || []).slice();
      if (installed || !prefixes.length) return;
      installed = true;
      migrate();
      try {
        realGet = Storage.prototype.getItem;
        realSet = Storage.prototype.setItem;
        realRemove = Storage.prototype.removeItem;
        Storage.prototype.getItem = function (k) {
          if (allowed(k)) {
            var D = sdkData();
            if (D) { try { var v = D.getItem(k); if (v !== null && v !== undefined) return String(v); } catch (e) {} }
            return realGet.call(this, k);
          }
          return realGet.call(this, k);
        };
        Storage.prototype.setItem = function (k, v) {
          realSet.call(this, k, v);          // 로컬 미러(폴백)
          if (allowed(k)) {
            var D = sdkData();
            if (D) { try { D.setItem(k, String(v)); } catch (e) { log("data setItem", e && e.code); } }
          }
        };
        Storage.prototype.removeItem = function (k) {
          realRemove.call(this, k);
          if (allowed(k)) {
            var D = sdkData();
            if (D) { try { D.removeItem(k); } catch (e) {} }
          }
        };
      } catch (e) { log("data patch fail", e); }
      log("data installed for", prefixes.join(","));
    }
    return {
      install: install,
      getItem: function (k) {
        var D = sdkData();
        if (D && allowed(k)) { try { var v = D.getItem(k); if (v !== null && v !== undefined) return String(v); } catch (e) {} }
        return realGet ? realGet.call(localStorage, k) : localStorage.getItem(k);
      },
      setItem: function (k, v) {
        if (realSet) realSet.call(localStorage, k, v); else localStorage.setItem(k, v);
        var D = sdkData();
        if (D && allowed(k)) { try { D.setItem(k, String(v)); } catch (e) {} }
      },
      removeItem: function (k) {
        if (realRemove) realRemove.call(localStorage, k); else localStorage.removeItem(k);
        var D = sdkData();
        if (D && allowed(k)) { try { D.removeItem(k); } catch (e) {} }
      }
    };
  })();

  /* ---------------- 7) 편의 ---------------- */
  Portal.locale = function () {
    try { if (Portal.sdkReady && sdk().user && sdk().user.systemInfo && sdk().user.systemInfo.locale) return sdk().user.systemInfo.locale; } catch (e) {}
    return (navigator.languages && navigator.languages[0]) || navigator.language || "en";
  };
  Portal.deviceType = function () {
    try { if (Portal.sdkReady && sdk().user && sdk().user.systemInfo && sdk().user.systemInfo.device) return sdk().user.systemInfo.device.type; } catch (e) {}
    return "desktop";
  };

  /* =========================================================================
   * 게임 드라이버 — CG 빌드에서만 로드됨(packager 가 config.game 을 넣어 준다)
   * ========================================================================= */

  /* ---- 《지금 바로 점프!》 ----
   *  · 셰임 window.CGToss  (CG 빌드의 게임 JS 는 Toss 전역 대신 window.CGToss 를 본다)
   *      inToss:false → 토스 전용 분기(딥링크·약관 등)는 모두 꺼짐
   *      ads=off(Basic) → showRewarded 자체를 넣지 않음 → 게임 revAvail() 이 false → 이어하기 버튼 미생성
   *      ads=on(Full)   → showRewarded = Portal.showRewarded("jump-rewarded")
   *  · ads=off 면 행운 상자(.lb7-ad) · 코인 2배([data-jb="2x"]) 버튼을 CSS 로 숨긴다
   *  · 상태 폴링: window.__baApp.state()  (play/dying/cut/talk/intro/clear = 플레이, 나머지 = 메뉴) */
  function installJumpDriver() {
    var shim = {
      inToss: false,
      share: function (txt, link) {
        try {
          if (navigator.share) return navigator.share({ text: txt + "\n" + (link || location.href) });
        } catch (e) {}
        return Promise.resolve(false);
      },
      submitScore: function () { return false; },     // 게임센터 순위표 없음(버튼도 boardReady=false 로 숨김)
      openLeaderboard: function () { return false; }
    };
    if (Portal.adEnabled) {
      shim.showRewarded = function () { return Portal.showRewarded("jump-rewarded"); };
      shim.showAd = function () { return Portal.showMidgame("jump-world"); };
    }
    window.CGToss = shim;

    /* 토스 게임센터(gc7) 인라인 블록은 CG 빌드에서 뺐다.
     * 게임 설정 탭의 '기록 공유' 버튼이 GC7.share() 를 부르므로 최소 세임(순위표 없음)만 둔다.
     * 공유는 현재 URL 기준(Web Share → 클립보드 복사 순). */
    if (!window.GC7) {
      var gTotal = 0;
      var isEn = /^en/i.test((document.documentElement && document.documentElement.lang) || "en");
      var GT = isEn ? {
        share: "📣 Share my record", shared: "Shared!", copied: "Copied — paste it anywhere", fail: "Couldn't share.",
        line: function (s) { return "🦘 Jump Right Now\nWorld map " + s.cleared + (s.total ? "/" + s.total : "") + " stages cleared · ⭐ " + s.stars + " · " + s.score + " pts\nBlock-world jump action — come and play!"; }
      } : {
        share: "📣 기록 공유", shared: "기록을 공유했어요!", copied: "기록을 복사했어요 — 붙여 넣어 보세요", fail: "공유하지 못했어요.",
        line: function (s) { return "🦘 지금 바로 점프\n월드맵 " + s.cleared + (s.total ? "/" + s.total : "") + " 스테이지 클리어 · ⭐ " + s.stars + "개 · " + s.score + "점\n네모 세상 점프 액션, 같이 해 봐요!"; }
      };
      var gToastTimer = 0;
      var gToast = function (msg) {
        try {
          var el = document.getElementById("gc7Toast");
          if (!el) {
            el = document.createElement("div"); el.id = "gc7Toast";
            el.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:12000;max-width:min(88vw,420px);padding:12px 18px;border-radius:16px;background:rgba(14,10,28,.94);border:1px solid rgba(255,226,170,.38);color:#fff8ea;font:800 15px/1.4 'Pretendard',system-ui,sans-serif;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.55);opacity:0;transition:opacity .18s;pointer-events:none;word-break:keep-all;white-space:pre-line";
            document.body.appendChild(el);
          }
          el.textContent = msg; el.style.opacity = "1";
          clearTimeout(gToastTimer); gToastTimer = setTimeout(function () { el.style.opacity = "0"; }, 1900);
        } catch (e) {}
      };
      var gStats = function () {
        var score = 0, stars = 0, cleared = 0;
        try {
          var s = JSON.parse(localStorage.getItem("ba_stages_v1") || "null");
          var B = (s && s.best) || {};
          for (var k in B) {
            var b = B[k]; if (!b) continue;
            if (b.clear) cleared++;
            stars += Math.max(0, b.stars | 0);
            score += Math.max(0, b.score | 0);
          }
        } catch (e) {}
        return { score: score, stars: stars, cleared: cleared, total: gTotal };
      };
      var gShare = function () {
        var msg = GT.line(gStats());
        var url = location.origin + location.pathname;
        try {
          var clip = function () {
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(msg + "\n" + url).then(function () { gToast(GT.copied); }, function () { gToast(GT.fail); });
                return;
              }
            } catch (e) {}
            gToast(GT.fail);
          };
          if (navigator.share) {
            navigator.share({ text: msg + "\n" + url }).then(function () { gToast(GT.shared); }, clip);
            return;
          }
          clip();
        } catch (e) { gToast(GT.fail); }
      };
      window.GC7 = {
        setTotal: function (n) { if (+n > 0) gTotal = +n; },
        submit: function () { return false; },
        openBoard: function () {},
        share: gShare,
        stats: gStats,
        mapButtons: function (add) { if (typeof add === "function") add(GT.share, gShare); },
        resultButtons: function (add) { if (typeof add === "function") add(GT.share, gShare); }
      };
    }

    if (!Portal.adEnabled) {
      try {
        var st = document.createElement("style");
        st.id = "cg-ad-hide";
        /* 보상형 광고 자리: 행운 상자 광고 버튼 2종 + 클리어 카드의 '광고 보고 코인 2배' 버튼 */
        st.textContent = ".lb7-ad,[data-jb=\"2x\"]{display:none !important}";
        (document.head || document.documentElement).appendChild(st);
      } catch (e) {}
    }

    function stateOf() {
      /* window.__baApp 는 항상 설치되는 게임 상태 API(state/pause/resume). __ba 는 window.__BA_DEBUG 일 때만 생기므로 보조로만 쓴다. */
      try {
        if (window.__baApp && typeof window.__baApp.state === "function") return window.__baApp.state();
        if (window.__ba && typeof window.__ba.state === "function") return window.__ba.state();
        return "boot";
      } catch (e) { return "boot"; }
    }
    Portal.watchState(stateOf, {
      playing: ["play", "dying", "cut", "talk", "intro", "clear"],
      loading: ["boot"],
      menu: ["map", "select", "pause", "over", "end"]
    });

    Portal.onMuteChange(function () {
      try { if (window.BGM && typeof window.BGM.refresh === "function") window.BGM.refresh(); } catch (e) {}
      try { if (window.TT572 && typeof window.TT572.refreshExt === "function") window.TT572.refreshExt(); } catch (e) {}
    });
  }

  /* ---- 《지금 바로 쏴!》 ----
   *  · ads.js 를 CG 빌드에서 뺐으므로 window.MGAds 를 이 어댑터가 그대로 구현한다
   *      (rail.js 가 쓰는 공개면: available / show / showInterstitial / syncBanner / showBanner /
   *       hideBanner / mode(getter) / state / publisher / appId / rewardedUnit …)
   *  · ads=off(Basic) → available() === false → 부활·보급·오늘의 작전 2배 버튼, 전면, 배너가 모두 숨는다
   *  · ads=on(Full)   → show()=Portal.showRewarded, showInterstitial()=Portal.showMidgame
   *  · 상태 폴링: window.MG.state ("title"|"load"|"play") + 일시정지/결과/스토리/광고 중 = 메뉴 */
  function installShootDriver() {
    var adState = { mode: "off", shown: 0, earned: 0, lastPlacement: null, lastResult: null, lastError: null };
    function modeName() { return Portal.adEnabled ? "cg" : "off"; }

    function ftState() {
      if (Portal.adBusy) return "menu";
      try {
        if (document.getElementById("railPauseMenu")) return "menu";
        var rr = document.getElementById("railResult");
        if (rr && rr.classList && rr.classList.contains("show")) return "menu";
        if (window.__railPhase === "result") return "menu";
        if (document.body && document.body.classList && document.body.classList.contains("mgStoryOn")) return "menu";
      } catch (e) {}
      try { return (window.MG && window.MG.state) || "boot"; } catch (e) { return "boot"; }
    }

    window.MGAds = {
      publisher: "", appId: "", rewardedUnit: "", interstitialUnit: "", bannerUnit: "",
      tossGroup: "", tossInterstitialGroup: "", tossBannerGroup: "",
      state: adState,
      get mode() { return modeName(); },
      available: function () { return !!(Portal.adEnabled && !Portal.adBusy); },
      show: function (placement) {
        placement = placement || "rewarded";
        adState.mode = modeName();
        adState.lastPlacement = placement;
        adState.shown++;
        window.__adShows = adState.shown;
        var p;
        try { p = Portal.adEnabled ? Portal.showRewarded("shoot-" + placement) : Promise.resolve(false); }
        catch (e) { adState.lastError = "rewarded:" + e; p = Promise.resolve(false); }
        return Promise.resolve(p).then(function (ok) {
          if (ok) adState.earned++;
          adState.lastResult = !!ok;
          window.__adLastResult = !!ok;
          window.__adLastPlacement = placement;
          window.__adMode = adState.mode;
          return !!ok;
        });
      },
      showInterstitial: function (placement) {
        return Portal.adEnabled ? Portal.showMidgame("shoot-" + (placement || "next-op")) : Promise.resolve(false);
      },
      syncBanner: function (visible) {
        if (!Portal.adEnabled) return;             // Basic: 배너 없음
        try { Portal.setBannerVisible(!!visible); } catch (e) {}
      },
      showBanner: function (placement) { this.syncBanner(true, placement); },
      hideBanner: function () { this.syncBanner(false); },
      nativeResult: function () {}
    };

    Portal.watchState(ftState, {
      playing: ["play"],
      loading: ["boot", "load", "title"],
      menu: ["title"]
    });

    Portal.onMuteChange(function (m) {
      try {
        if (!window.GunSFX) return;
        if (m) {
          if (typeof window.GunSFX.bgm === "function") window.GunSFX.bgm(false);
          if (typeof window.GunSFX.stopLoops === "function") window.GunSFX.stopLoops();
        } else if (window.MG && window.MG.state === "play" && typeof window.GunSFX.bgm === "function") {
          window.GunSFX.bgm(true, window.__railPhase === "boss");
        }
      } catch (e) {}
    });
  }

  /* ---- 《별자국》 (StarTread) ----
   *  · 게임에 광고 버튼이 있을 때: 패키저가 빌드의 광고 모듈(chunk-65PWUV2I)을 Basic(ads=off)용으로 바꿔 두어
   *      보상형/전면/배너가 모두 no-op 이고 광고 자리(버튼·배너)가 뜨지 않는다. 이 어댑터는 SDK 이벤트·음소거·저장만 맡는다.
   *  · 상태: 게임이 앱 상태 API를 노출하지 않아 DOM 으로 판단한다.
   *      #boot 있음 = 로딩 · html[data-screen="home"](별빛마을 3D) 또는 .arcade-play/.minirace/.story-scene = 플레이 · 그 밖 = 메뉴
   *  · 음소거: 게임 설정(soundOn)과 별개로 CrazyGames settings.muteAudio 를 지키도록 Web Audio 컨텍스트를 추적해 suspend,
   *      HTMLMediaElement.play() 를 막는다(어댑터가 게임 스크립트보다 먼저 실행되므로 AudioContext 를 감쌀 수 있다).
   *  · 저장: localStorage 의 byeoljaguk.* · lumen.cg.* 키를 SDK data(클라우드 저장)로 미러링한다. */
  function installAudioGate() {
    if (window.__cgAudioGate) return;
    window.__cgAudioGate = true;
    var ctxs = [];
    Portal._audioCtxs = ctxs;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      var WrappedCtx = function () {
        var c = new (Function.prototype.bind.apply(Ctx, [null].concat([].slice.call(arguments))))();
        ctxs.push(c);
        try {
          var origResume = c.resume.bind(c);
          c.resume = function () { if (Portal.muted) return Promise.resolve(); return origResume(); };
        } catch (e) {}
        if (Portal.muted) { try { c.suspend(); } catch (e) {} }
        return c;
      };
      WrappedCtx.prototype = Ctx.prototype;
      try { Object.setPrototypeOf(WrappedCtx, Ctx); } catch (e) {}
      window.AudioContext = WrappedCtx;
      if (window.webkitAudioContext) window.webkitAudioContext = WrappedCtx;
    }
    try {
      var origPlay = HTMLMediaElement.prototype.play;
      if (!HTMLMediaElement.prototype.__cgPlayWrapped) {
        HTMLMediaElement.prototype.play = function () {
          if (Portal.muted) return Promise.resolve();
          return origPlay.apply(this, arguments);
        };
        HTMLMediaElement.prototype.__cgPlayWrapped = true;
      }
    } catch (e) {}
    Portal._applyAudioGate = function (m) {
      for (var i = 0; i < ctxs.length; i++) {
        try { if (m) ctxs[i].suspend(); else ctxs[i].resume(); } catch (e) {}
      }
      if (m) {
        try { document.querySelectorAll("audio,video").forEach(function (el) { try { el.pause(); } catch (e) {} }); } catch (e) {}
      }
    };
  }

  function installStarDriver() {
    installAudioGate();
    function stateOf() {
      try {
        if (document.getElementById("boot")) return "boot";
        var de = document.documentElement;
        var scr = de && de.dataset ? de.dataset.screen : "";
        if (scr === "home") return "play";
        if (document.querySelector(".arcade-play, .minirace, .story-scene")) return "play";
        return "menu";
      } catch (e) { return "boot"; }
    }
    Portal.watchState(stateOf, { playing: ["play"], loading: ["boot"], menu: ["menu"] });
  }

  window.CGPortal = Portal;
  try {
    if (CFG.game === "jump") installJumpDriver();
    else if (CFG.game === "shoot") installShootDriver();
    else if (CFG.game === "star") installStarDriver();
  } catch (e) { log("driver install err", e); }
  if (active) Portal.init();
})();
