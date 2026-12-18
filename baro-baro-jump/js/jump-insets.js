/* 지금 바로 점프 — 화면 가장자리 여백 대비책 (v6.9.8)

   구글 플레이 앱(안드로이드 WebView)은 상태 표시줄·내비게이션 바·태블릿 작업 표시줄 아래까지 그려질 수 있어요.
   새 WebView 는 env(safe-area-inset-*) 로 그 크기를 알려 주지만, 옛 기기의 WebView 는 0을 줘서
   아래 조작 버튼이 바에 가리고 위쪽 글자가 상태 표시줄과 겹쳐요.

   게임 CSS 는 env(safe-area-inset-top/bottom) 대신 var(--sat)/var(--sab) 를 써요.
   --sat/--sab 는 env() 값과 --native-inset-top/bottom 중 큰 값이에요.
   · 네이티브 래퍼가 WebView 에 여백(패딩)을 주면 WebView 가 화면보다 작아져 이 대비책은 꺼지고, 겹치지도 않아요.
   · 래퍼가 --native-inset-* 를 넣어 주면 그 값을 그대로 써요.
   · 둘 다 없는데 앱 WebView 가 화면 전체를 덮고 env() 도 0이면, 흔한 바 크기(위 24px·아래 48px, 태블릿 56px)를 넣어요.
   토스 앱과 일반 브라우저에서는 대비책이 켜지지 않아요. 별자국(toss-boardgames #141)과 같은 방식이에요. */
(function () {
  "use strict";
  var MARK = "data-inset-fallback";

  try {
    var st = document.createElement("style");
    st.id = "jumpInsets";
    st.textContent =
      ":root{--sat:max(env(safe-area-inset-top,0px),var(--native-inset-top,0px));" +
      "--sab:max(env(safe-area-inset-bottom,0px),var(--native-inset-bottom,0px))}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { /* 스타일을 못 넣어도 게임 CSS 는 env() 로 돌아가요 */ }

  function nativeApp() {
    try {
      if (window.Toss && window.Toss.inToss) return false;
      var ua = navigator.userAgent || "";
      if (/BlockGamesApp/.test(ua)) return true;
      var names = ["AndroidAds", "playAdmobAds", "MGAdsNative", "AndroidAdMob", "AdMob", "Android"];
      for (var i = 0; i < names.length; i++) if (window[names[i]]) return true;
      return /Android/.test(ua) && /; wv\)/.test(ua);
    } catch (e) { return false; }
  }

  function envInsets() {
    var probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
      "padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
    document.body.appendChild(probe);
    var cs = getComputedStyle(probe);
    var out = { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
    probe.remove();
    return out;
  }

  function apply() {
    var root = document.documentElement;
    var ours = root.hasAttribute(MARK);
    // 네이티브가 값을 넣어 줬다면(우리가 넣은 게 아니라면) 손대지 않아요.
    if (!ours && (root.style.getPropertyValue("--native-inset-bottom") || root.style.getPropertyValue("--native-inset-top"))) return;
    var sw = (window.screen && window.screen.width) || 0;
    var sh = (window.screen && window.screen.height) || 0;
    var fills = sw > 0 && sh > 0 && window.innerHeight >= sh - 2 && window.innerWidth >= sw - 2;
    var env = envInsets();
    if (nativeApp() && fills && env.top < 1 && env.bottom < 1) {
      var tablet = Math.min(sw, sh) >= 600;
      root.style.setProperty("--native-inset-top", "24px");
      root.style.setProperty("--native-inset-bottom", tablet ? "56px" : "48px");
      root.setAttribute(MARK, "1");
    } else if (ours) {
      root.style.removeProperty("--native-inset-top");
      root.style.removeProperty("--native-inset-bottom");
      root.removeAttribute(MARK);
    }
  }

  function run() {
    try { apply(); } catch (e) { /* 여백 계산을 못 해도 게임은 그대로 */ }
  }

  if (document.body) run();
  else document.addEventListener("DOMContentLoaded", run, { once: true });
  window.addEventListener("load", run);
  window.addEventListener("resize", run);
  window.addEventListener("orientationchange", function () { window.setTimeout(run, 300); });
})();
