/* 칼퇴 보드게임 — 구글플레이(Android) AdMob 광고 연결
 *
 * 이 파일은 앱(WebView) 안에서만 일한다. window.AndroidAds 가 없으면(일반 브라우저·토스 .ait)
 * 아무 것도 바꾸지 않고 끝난다 — 웹 판·토스 판은 지금과 똑같이 동작한다.
 *
 * 토스판(shared/toss-bridge.js = 토스 SDK)과 **같은 자리·같은 조건**에서 광고가 뜨도록
 * window.Toss 의 광고 메서드만 네이티브로 갈아 끼운다. 게임 코드(meta.js·monetize.js)는 손대지 않는다.
 *
 *   전면  Toss.showAd()      → meta.js: 판을 3번 끝낸 뒤 3판마다, 새 판을 시작할 때 (게임 중에는 없음)
 *   배너  Toss.syncBanner()  → monetize.js: 모드(설정) 화면이 열려 있는 동안만
 *   보상형 Toss.showRewarded() → monetize.js: 힌트·AI 복기 무료 횟수를 다 쓴 뒤 「🎬 광고 보고 … 더 받기」
 *
 * 네이티브는 전체화면 광고를 띄우기 전에 window.__appPause(), 닫힌 뒤 window.__appResume() 을 부른다.
 * (앱을 떠날 때와 같은 경로 — 효과음·배경 음을 멈추고 돌아오면 그대로 잇는다.)
 * 결과는 window.__admobResult(id, ok) 로 돌아온다.
 */
(function () {
  "use strict";

  var A = window.AndroidAds;
  if (!A || typeof A.showRewarded !== "function" || typeof A.showInterstitial !== "function") return;
  if (typeof A.setBannerVisible !== "function") return;

  var seq = 0;
  var pending = {};
  var watch = null;   // 지금 띄운 광고: 떠 있는 동안에는 시간 제한을 멈춘다

  /* 네이티브가 결과를 돌려주는 창구: window.__admobResult(id, ok) */
  window.__admobResult = function (id, ok) {
    var done = pending[id];
    if (!done) return;
    delete pending[id];
    try { done(!!ok); } catch (e) {}
  };

  /* 네이티브 호출 → Promise<boolean>. 응답이 없으면 timeout 뒤 false. */
  function call(method, timeoutMs) {
    return new Promise(function (resolve) {
      var id = "k" + (++seq);
      var settled = false, timer = 0;
      function arm(ms) {
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (settled) return;
          settled = true; watch = null;
          delete pending[id];
          resolve(false);
        }, ms);
      }
      arm(timeoutMs || 30000);
      watch = { show: function () { clearTimeout(timer); }, close: function () { if (!settled) arm(4000); } };
      pending[id] = function (ok) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(!!ok);
      };
      try {
        A[method](id);
      } catch (e) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete pending[id];
        resolve(false);
      }
    });
  }

  /* --- 배너: 화면 아래 네이티브 배너 ---------------------------------- */
  /* monetize.js 는 모드 화면(#omokSetup 등) 안에 div#tgBanner 를 만들어 두고 표시 여부만 알려 준다.
     앱에서는 그 div 대신 화면 아래 네이티브 배너를 켜고 끈다(.tg-banner 는 display:none 이라 빈 자리도 없다). */
  var bannerOn = false, adbTimer = 0;
  /* 네이티브 배너가 웹뷰를 줄이는지(레이아웃 안), 웹뷰 위를 덮는지(오버레이)는 앱 쪽 구현에 달렸다.
     배너를 켜기 전 높이와 켜고 난 뒤 높이를 비교해, 그대로면 덮는 것으로 보고 그만큼 아래쪽 UI 를 띄운다
     (meta.css 의 html.has-adb). 웹뷰가 줄었다면 페이지가 이미 줄어든 것이라 여백을 더 두지 않는다. */
  function setBanner(show) {
    show = !!show;
    if (show === bannerOn) return;
    var h0 = window.innerHeight;
    bannerOn = show;
    try { A.setBannerVisible(show); } catch (e) { bannerOn = !show; }
    clearTimeout(adbTimer);
    if (!bannerOn) { document.documentElement.classList.remove("has-adb"); return; }
    adbTimer = setTimeout(function () {
      var overlays = window.innerHeight > h0 - 4;
      document.documentElement.style.setProperty("--adb", (window.ADB_HEIGHT || 56) + "px");
      document.documentElement.classList.toggle("has-adb", overlays);
    }, 420);
  }
  /* 페이지를 옮기면(홈 ↔ 게임) 이전 페이지의 배너를 먼저 내린다. */
  window.addEventListener("pagehide", function () { setBanner(false); });

  /* --- Toss 어댑터 ---------------------------------------------------- */
  var T = (window.Toss = window.Toss || {});
  T.inToss = true;            // 앱 안: 광고가 붙어 있다 — monetize.js 의 광고 게이트(adsOK)가 열린다
  T.nativeAdmob = true;      // monetize.js 가 이걸 보고 'toss'(토스 SDK)가 아니라 'bridge'(이 어댑터)로 광고·배너를 부른다
                             //   광고 단위 ID(ADMOB_REWARD_UNIT 등)는 네이티브가 들고 있고, 필요하면 window.ADMOB_* 로 넘긴다
  T.setAdGroup = function () {};
  T.setRewardedGroup = function () {};
  T.showAd = function () { return call("showInterstitial", 60000); };
  T.showRewarded = function () { return call("showRewarded", 120000); };
  T.syncBanner = function (id, slot, visible) { setBanner(!!visible); };

  /* --- 오디오 정지·복귀 (네이티브가 광고 전후로 부른다) ---------------- */
  /* core.js 의 SFX 와 sfx-pack.js 가 같은 이름을 감싸 두어 두 오디오 컨텍스트를 함께 다룬다. */
  window.__appPause = function () {
    if (watch) watch.show();
    try { if (typeof SFX !== "undefined" && SFX && SFX.suspend) SFX.suspend(); } catch (e) {}
  };
  window.__appResume = function () {
    if (watch) watch.close();
    try { if (typeof SFX !== "undefined" && SFX && SFX.resume) SFX.resume(); } catch (e) {}
  };

  /* 시험용 손잡이 — 앱 화면에는 쓰지 않는다. */
  window.__kaltoeAds = {
    banner: function (show) { setBanner(!!show); },
    interstitial: function () { return call("showInterstitial", 60000); },
    rewarded: function () { return call("showRewarded", 120000); },
    state: function () { return { banner: bannerOn, inToss: T.inToss }; }
  };
})();
