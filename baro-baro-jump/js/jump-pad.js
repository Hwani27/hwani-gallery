/* 지금 바로 점프 — 게임패드 연결(pad-kit.js 위에서). 키보드 입력을 그대로 흉내 내서 기존 조작 코드를 그대로 써요.
 * 게임: 스틱/십자키 이동 · A/B 점프 · X/Y 달리기 · RB TNT · LB 리모컨 TNT · Start 일시정지
 * 지도·대화: 십자키 이동 · A 결정(Enter) · B 건너뛰기(Escape) */
(function () {
  "use strict";
  if (!window.PadKit) return;
  var down = {};
  function set(code, on) {
    if (!!down[code] === !!on) return;
    down[code] = !!on;
    PadKit.key(on ? "keydown" : "keyup", code, code);
  }
  function releaseAll() { Object.keys(down).forEach(function (c) { if (down[c]) set(c, false); }); }
  function st() {
    // 게임 상태는 바깥에서 안 보이는 변수라 게임이 열어 둔 창구(window.__ba / __baApp)로 읽어요.
    try { if (window.__ba && window.__ba.state) return window.__ba.state() || ""; } catch (e) {}
    try { if (window.__baApp && window.__baApp.state) return window.__baApp.state() || ""; } catch (e) {}
    return "";
  }
  var EN = /en/i.test(document.documentElement.lang || "");
  PadKit.start({
    lang: EN ? "en" : "ko",
    hint: { ko: "A 점프 · X 달리기 · Start 일시정지", en: "A jump · X run · Start pause" },
    inGame: function () { var s = st(); var on = s === "play" || s === "map" || s === "cut" || s === "talk"; if (!on) releaseAll(); return on; },
    onFrame: function (pad, edge, held, up) {
      var s = st(), ax = pad.axes[0] || 0, ay = pad.axes[1] || 0, D = 0.4;
      var L = held(14) || ax < -D, R = held(15) || ax > D, U = held(12) || ay < -0.6, Dn = held(13) || ay > 0.6;
      if (s === "play") {
        set("ArrowLeft", L && !R);
        set("ArrowRight", R && !L);
        set("ArrowDown", Dn);
        set("Space", held(0) || held(1));
        set("KeyX", held(2) || held(3) || held(7));
        set("KeyE", held(5));
        set("KeyR", held(4));
        set("ArrowUp", false);
        if (edge(9)) { PadKit.key("keydown", "Escape", "Escape"); PadKit.key("keyup", "Escape", "Escape"); }
      } else {
        // 지도·대화 장면: 방향은 짧게 눌러 한 칸씩, A = Enter, B = 건너뛰기
        set("Space", false); set("KeyX", false);
        set("ArrowLeft", L); set("ArrowRight", R); set("ArrowUp", U); set("ArrowDown", Dn);
        if (edge(0)) { PadKit.key("keydown", "Enter", "Enter"); PadKit.key("keyup", "Enter", "Enter"); }
        if (edge(1) || edge(9)) { PadKit.key("keydown", "Escape", "Escape"); PadKit.key("keyup", "Escape", "Escape"); }
      }
    },
    onMenu: function (pad, edge) {
      // 일시정지 화면에서 Start = 이어하기
      if (edge(9) && st() === "pause") { PadKit.key("keydown", "Escape", "Escape"); PadKit.key("keyup", "Escape", "Escape"); }
    }
  });
})();

if (window.PadKit) PadKit.awake(function () { try { return window.__baApp && window.__baApp.state() === "play"; } catch (e) { return false; } });

/* 두 번째 패드를 꽂으면 '둘이 하기'(CO72)를 알려 줘요 */
addEventListener("gamepadconnected", function () {
  setTimeout(function () {
    try {
      var n = Array.from(navigator.getGamepads() || []).filter(function (p) { return p && p.connected; }).length;
      if (n < 2 || !window.PadKit || !PadKit.toast || !window.__co72 || window.__co72.on()) return;
      PadKit.toast(/en/i.test(document.documentElement.lang || "") ? "Second controller: press Start in a stage to join" : ((window.JPL10N && window.JPL10N.pad && window.JPL10N.pad.second) || "두 번째 패드: 스테이지에서 Start를 누르면 함께 뛰어요"));
    } catch (e) {}
  }, 50);
});

/* 콘솔 기준: 패드 연결이 끊기거나 PC 창이 다른 데로 가면 플레이를 일시정지해요. */
(function () {
  function pauseIfPlay() {
    try { if (window.__baApp && window.__baApp.state() === "play") window.__baApp.pause(); } catch (e) {}
  }
  addEventListener("gamepaddisconnected", pauseIfPlay);
  addEventListener("blur", function () { setTimeout(function () { if (!document.hasFocus()) pauseIfPlay(); }, 150); });
})();
