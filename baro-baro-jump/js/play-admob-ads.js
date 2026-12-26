/* 지금 바로 점프 — 구글플레이(Android WebView) AdMob 광고 연결 (src/js/play-admob-ads.js)
   ==================================================================
   게임 코드(index.html · en.html)는 광고를 이미 한 곳에서만 부른다.

     · 이어하기     revAvail() / rev5Ad()      → window.Toss.showRewarded()
     · 행운 상자    lb7Ad()                    → window.Toss.showRewarded()

   그래서 이 파일은 「토스 브리지와 같은 자리」에 네이티브 AdMob을 꽂는다.
   게임 코드는 한 글자도 고치지 않는다.

   ■ 경로 (실행 중인 곳을 보고 정한다)
   1) 진짜 토스 (window.Toss.inToss === true)      → 손대지 않음 (토스 SDK 그대로)
   2) 구글플레이 앱 (window.AndroidAds 등이 있음)  → 아래 네이티브 규격으로 AdMob
   3) 그 밖 (GitHub Pages · PC 브라우저)           → window.Toss 를 만들지 않음 → 광고 자리 없음

   ■ 불러오는 자리
   index.html · en.html 에서 toss-bridge.js 바로 뒤, toss-jump-ads.js 바로 앞에 둔다.
   토스 밖에서는 toss-bridge.js 가 inToss=false 짜리 showRewarded 껍데기를 만들어 두기
   때문에, 그 껍데기를 네이티브 광고로 갈아 끼우는 것이 이 파일의 일이다(아래 install()).
   진짜 토스 안에서는 위 1)에서 먼저 빠져나오므로 토스 SDK는 그대로 남는다.
   inToss 는 false 로 두어 같은 페이지의 toss-jump-ads.js(전면·배너를 inToss 로 켜는 쪽)가
   잠잠하게 둔다 — 게임은 Toss.showRewarded 유무만 보고 이어하기 버튼을 띄운다.

   ■ 네이티브 규격 (toss-boardgames PR #17 · 지금 바로 쏴! ads.js 와 같은 규격)
     window.AndroidAds.showRewarded(id)      광고를 띄우고, 끝나면
     window.AndroidAds.showInterstitial(id)  window.__admobResult(id, true|false)
     window.AndroidAds.setBannerVisible(true|false)   (선택)
   · 콜백 이름을 받는 래퍼면 showRewarded(id, cbName) 뒤 window[cbName](true|false) 로 와도 된다.
   · 인터페이스 이름은 AndroidAds 말고도 playAdmobAds · MGAdsNative · AndroidAdMob · AdMob · Android 를 모두 받는다.
   · 광고 단위 ID는 네이티브가 들고 있는 것이 기본이다. JS에서 넘겨야 하는 빌드면
     window.JUMP_ADMOB = {appId:'ca-app-pub-…~…', rewardedUnit:'ca-app-pub-…/…', interstitialUnit:'ca-app-pub-…/…'}
     를 이 파일보다 먼저 넣어 두면 3번째 인자로 함께 넘어간다.

   ■ 배너 · 전면 (앱 안에서만)
   · 배너: 지도·스테이지 선택·일시정지/결과 화면(#baMap · #baSelect · #baOver)이 열린 동안만 켠다.
           네이티브 배너가 웹뷰 아래를 덮으므로 그동안은 화면 아래 여백을 준다.
   · 전면: 월드를 넘어갈 때(마지막 스테이지 클리어 후 「다음 스테이지」, 새 월드 첫 스테이지 시작)
           15초 간격 제한. 토스 판(toss-jump-ads.js)과 같은 자리·같은 조건이다.

   ■ 테스트 손잡이
   · ?ads=off   광고를 아예 붙이지 않는다 (이어하기 버튼도 뜨지 않음)
   · window.__jumpAds.state() · window.__jumpAds.rewarded() · window.__jumpAds.interstitial()
*/
(function () {
  "use strict";
  if (window.__jumpAdmobLoaded) return;
  window.__jumpAdmobLoaded = true;

  var q = null;
  try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
  var pref = (q && q.get("ads")) || "auto";          // auto | off
  if (pref === "off") { window.__jumpAdMode = "off"; return; }

  var cfg = window.JUMP_ADMOB || {};
  var MAX_WAIT = 120000;

  /* ---------- 1) 네이티브 인터페이스 찾기 ---------- */
  var NAMES = ["AndroidAds", "PlayAdmobAds", "playAdmobAds", "PlayAdMobAds", "MGAdsNative", "AndroidAdMob", "AdMob", "admob", "Android"];
  var R_METHODS = ["showRewarded", "showRewardedAd", "rewarded", "show"];
  var I_METHODS = ["showInterstitial", "showInterstitialAd", "interstitial", "showAd"];

  function findApi(methods) {
    for (var i = 0; i < NAMES.length; i++) {
      var api = window[NAMES[i]];
      if (!api) continue;
      for (var j = 0; j < methods.length; j++) {
        try { if (typeof api[methods[j]] === "function") return { api: api, fn: methods[j] }; } catch (e) {}
      }
    }
    return null;
  }

  /* 진짜 토스 판이면 아무 것도 하지 않는다 */
  var realToss = false;
  try { realToss = !!(window.Toss && window.Toss.inToss && typeof window.Toss.showRewarded === "function"); } catch (e) { realToss = false; }
  if (realToss) { window.__jumpAdMode = "toss"; return; }

  var rewardedApi = findApi(R_METHODS);
  var interstitialApi = findApi(I_METHODS);
  var bannerApi = findApi(["setBannerVisible", "showBanner", "hideBanner", "syncBanner"]);
  if (!rewardedApi) { window.__jumpAdMode = "web"; return; }   // 앱이 아니면 게임 코드 그대로

  /* ---------- 2) 네이티브 호출 → Promise<boolean> ---------- */
  var seq = 0;
  var pending = {};

  /* 네이티브가 결과를 돌려주는 창구 (play-admob-ads.js · toss-boardgames PR #17 규격) */
  window.__admobResult = function (id, ok) {
    var finish = pending[id];
    if (!finish) return;
    try { finish(ok === true || ok === "true" || ok === 1 || ok === "1"); } catch (e) {}
  };

  function call(target, unit) {
    if (!target) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var id = "j" + (++seq);
      var cbName = "__jumpAdCb" + seq;
      var settled = false;
      /* 광고가 화면을 덮고 있는 동안에는(숨은 상태) 포기하지 않고 더 기다린다 */
      var timer = setTimeout(function late() { if (document.hidden) { timer = setTimeout(late, 4000); return; } finish(false); }, MAX_WAIT);

      function finish(ok) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete pending[id];
        try { delete window[cbName]; } catch (e) { window[cbName] = null; }
        resolve(!!ok);
      }
      pending[id] = finish;
      window[cbName] = function (ok) { finish(ok === true || ok === "true" || ok === 1 || ok === "1"); };

      try {
        var api = target.api, fn = api[target.fn];
        var args = [id, cbName];
        if (unit) args.push(unit);
        var ret = fn.apply(api, args);
        if (ret && typeof ret.then === "function") {
          ret.then(function (v) { finish(v === true || v === "true" || v === 1 || v === "1"); }, function () { finish(false); });
        } else if (ret === true || ret === false || ret === "true" || ret === "false" || ret === 1 || ret === 0 || ret === "1" || ret === "0") {
          finish(ret);
        }
        /* 그 밖(undefined)이면 __admobResult 나 콜백을 기다린다 */
      } catch (e) {
        finish(false);
      }
    });
  }

  /* ---------- 3) 배너 ---------- */
  var bannerOn = false;
  function setBanner(show) {
    show = !!show;
    if (show === bannerOn) return;
    if (!bannerApi) { bannerOn = show; return; }
    bannerOn = show;
    try {
      var api = bannerApi.api;
      if (typeof api.setBannerVisible === "function") api.setBannerVisible(show);
      else if (show && typeof api.showBanner === "function") api.showBanner();
      else if (!show && typeof api.hideBanner === "function") api.hideBanner();
      else if (typeof api.syncBanner === "function") api.syncBanner(show);
    } catch (e) { bannerOn = !show; }
    try { document.documentElement.classList.toggle("jumpHasBanner", show); } catch (e) {}
  }

  function css() {
    if (document.getElementById("jumpAdCss")) return;
    var st = document.createElement("style");
    st.id = "jumpAdCss";
    /* 토스 판(toss-jump-ads.js)과 같은 여백 — 네이티브 배너가 버튼을 가리지 않게 */
    st.textContent = [
      "html.jumpHasBanner #baMap{padding-bottom:calc(118px + var(--sab,env(safe-area-inset-bottom,0px))) !important}",
      "html.jumpHasBanner #baMap .mp{max-height:calc(100dvh - 190px);overflow-y:auto}",
      "html.jumpHasBanner #baSelect{padding-bottom:calc(118px + var(--sab,env(safe-area-inset-bottom,0px))) !important}",
      "html.jumpHasBanner #baOver{padding-bottom:calc(108px + var(--sab,env(safe-area-inset-bottom,0px))) !important}",
      "html.jumpHasBanner #baOver .ba-panel{max-height:calc(100dvh - 132px - var(--sab,env(safe-area-inset-bottom,0px)));overflow-y:auto}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 4) 전면 (월드 넘어갈 때) ---------- */
  var adBusy = false;
  var lastInterstitialAt = 0;

  function shouldTriggerInterstitial(target) {
    if (!target || !target.closest) return null;

    var overBtn = target.closest("#baOver .ba-btns button.pri");
    if (overBtn) {
      var overEl = document.getElementById("baOver");
      var h2 = overEl && overEl.querySelector("h2");
      var title = h2 ? h2.textContent || "" : "";
      var txt = overBtn.textContent || "";
      if (/\d+-4\b/.test(title) && /다음|Next/i.test(txt)) return overBtn;
      return null;
    }

    var mapBtn = target.closest("#baMap .ba-btns button.pri");
    if (mapBtn) {
      var midEl = document.querySelector("#baMap .mid");
      var midTxt = midEl ? midEl.textContent || "" : "";
      if (/STAGE\s*(?:[2-9]|\d{2,})-1\b/i.test(midTxt)) return mapBtn;
      return null;
    }

    var selCard = target.closest("#baSelect .ba-card:not(.locked)");
    if (selCard) {
      var idEl = selCard.querySelector(".ba-id");
      var idTxt = idEl ? idEl.textContent || "" : "";
      if (/STAGE\s*(?:[2-9]|\d{2,})-1\b/i.test(idTxt)) return selCard;
      return null;
    }

    return null;
  }

  function pauseGame() { try { if (window.__appPause) window.__appPause(); } catch (e) {} }
  function resumeGame() { try { if (window.__appResume) window.__appResume(); } catch (e) {} }

  function wireInterstitial() {
    if (!interstitialApi) return;
    document.addEventListener("click", function (ev) {
      var triggerEl = shouldTriggerInterstitial(ev.target);
      if (!triggerEl) return;
      if (triggerEl.dataset.jumpAdDone === "1") { delete triggerEl.dataset.jumpAdDone; return; }
      if (adBusy) return;
      if (Date.now() - lastInterstitialAt < 15000) return;

      ev.preventDefault();
      ev.stopImmediatePropagation();
      adBusy = true;
      lastInterstitialAt = Date.now();
      pauseGame();
      call(interstitialApi, cfg.interstitialUnit).then(function () {
        adBusy = false;
        resumeGame();
        triggerEl.dataset.jumpAdDone = "1";
        try { triggerEl.click(); } catch (e) {}
      });
    }, true);
  }

  /* ---------- 5) 화면 따라 배너 켜고 끄기 ---------- */
  var watched = ["baMap", "baSelect", "baOver"];
  var watcher = null;
  function menuOpen() {
    for (var i = 0; i < watched.length; i++) {
      var el = document.getElementById(watched[i]);
      if (el && el.classList.contains("show")) return true;
    }
    return false;
  }
  function syncMenuBanner() { setBanner(menuOpen()); }
  function watchMenus() {
    css();
    syncMenuBanner();
    if (watcher) return;
    try {
      watcher = new MutationObserver(syncMenuBanner);
      watched.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) watcher.observe(el, { attributes: true, attributeFilter: ["class"] });
      });
    } catch (e) {}
    setInterval(syncMenuBanner, 1200);
  }

  /* ---------- 6) window.Toss 자리에 꽂기 ---------- */
  function install() {
    var T = window.Toss || (window.Toss = {});
    /* 다른 네이티브 브리지가 이미 잡고 있으면 건드리지 않는다 */
    if (T.nativeAdmob === true && typeof T.showRewarded === "function") return false;

    /* 여기 남아 있는 showRewarded 는 toss-bridge.js 가 만든 껍데기다.
       토스 밖에서는 inToss=false 라 실제 광고가 나가지 않으므로(호출하면 false)
       네이티브 광고로 갈아 끼운다. 진짜 토스는 위쪽 realToss 에서 이미 빠져나왔다. */
    T.showRewarded = function () { return call(rewardedApi, cfg.rewardedUnit); };
    T.showAd = function () { return call(interstitialApi, cfg.interstitialUnit); };
    T.syncBanner = function (id, slot, visible) { setBanner(!!visible); };
    T.setAdGroup = function () {};
    T.setRewardedGroup = function () {};
    /* T.inToss 는 건드리지 않는다 (토스 밖이면 false 그대로).
       같은 페이지에 있는 toss-jump-ads.js 는 T.inToss 를 보고 자기 전면·배너를 켜므로,
       여기서 true 로 바꾸면 월드 넘어가기 광고가 두 번 뜨고 클릭이 서로를 가로챈다.
       게임(revAvail)은 T.inToss 가 아니라 showRewarded 유무만 본다. */
    T.nativeAdmob = true;
    return true;
  }

  var installed = install();
  if (!installed) { window.__jumpAdMode = "other"; return; }

  wireInterstitial();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchMenus);
  else watchMenus();

  window.__jumpAdMode = "native";
  window.__jumpAds = {
    mode: function () { return window.__jumpAdMode; },
    rewarded: function () { return call(rewardedApi, cfg.rewardedUnit); },
    interstitial: function () { return call(interstitialApi, cfg.interstitialUnit); },
    banner: function (show) { setBanner(show); },
    state: function () {
      return {
        mode: window.__jumpAdMode,
        native: installed,
        rewarded: !!rewardedApi,
        interstitial: !!interstitialApi,
        bannerApi: !!bannerApi,
        bannerOn: bannerOn
      };
    }
  };
})();
