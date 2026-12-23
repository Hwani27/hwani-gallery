/* 지금 바로 쏴! — 게임패드 연결(pad-kit.js 위에서).
 * 오른쪽(또는 왼쪽) 스틱 조준 · RT/A 사격(누르고 있으면 연사) · LT 엄폐(누르고 있는 동안) · X 재장전
 * Y 무기 바꾸기 · RB 수류탄 · Start 일시정지 · 메뉴는 십자키 이동 + A 결정 + B 뒤로 */
(function () {
  "use strict";
  if (!window.PadKit) return;
  var aim = { x: innerWidth / 2, y: innerHeight / 2 }, firing = false, covering = false, last = 0;
  function R() { return window.RAIL; }
  function story() { var el = document.getElementById("mgStory"); return el && el.isConnected ? el : null; }
  // position:fixed 창은 offsetParent 가 늘 null 이라, 실제로 그려졌는지로 봐요.
  function shown(el) { if (!el) return false; var cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden" && el.getClientRects().length > 0; }
  function live() {
    var r = R();
    if (!r || !r.active) return false;
    if (shown(document.getElementById("railPauseMenu")) || shown(document.getElementById("railResult"))) return false;
    return true;
  }
  function pev(type, buttons) {
    try {
      window.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: aim.x, clientY: aim.y, pointerType: "mouse", pointerId: 7, isPrimary: true, button: 0, buttons: buttons }));
    } catch (e) {}
  }
  function stopFire() { if (firing) { firing = false; pev("pointerup", 0); } }
  function stopCover() {
    if (!covering) return;
    covering = false;
    var b = document.getElementById("railReload");
    try { (b || window).dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse", pointerId: 8 })); } catch (e) {}
  }
  var KO = /^ko/i.test(document.documentElement.lang || "ko");
  PadKit.start({
    lang: KO ? "ko" : "en",
    hint: { ko: "스틱 조준 · RT 사격 · LT 엄폐 · X 재장전 · 대사는 A", en: "Stick aim · RT fire · LT cover · X reload · A for dialogue" },
    inGame: function () { if (story()) { stopFire(); stopCover(); return true; } var on = live(); if (!on) { stopFire(); stopCover(); } return on; },
    onFrame: function (pad, edge, held) {
      var used = Math.hypot(pad.axes[0] || 0, pad.axes[1] || 0) > 0.3 || Math.hypot(pad.axes[2] || 0, pad.axes[3] || 0) > 0.3;
      for (var bi = 0; !used && bi < pad.buttons.length; bi++) used = held(bi);
      if (used && window.__srnPadSeen) window.__srnPadSeen(pad);
      // 이야기 장면: A = 다음 대사, B·Start = 건너뛰기
      var sty = story();
      if (sty) {
        var tgt = null;
        if (edge(0)) tgt = sty.querySelector(".sDlg") || sty;
        if (edge(1) || edge(9)) tgt = sty.querySelector(".sSkip");
        if (tgt) try { tgt.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "mouse", pointerId: 6, button: 0, buttons: 1 })); } catch (e) {}
        return;
      }
      var now = performance.now(), dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      // 조준: 오른쪽 스틱 우선, 없으면 왼쪽 스틱. 가운데로 갈수록 느리게(정밀), 끝까지 밀면 빠르게.
      var rx = pad.axes[2] || 0, ry = pad.axes[3] || 0;
      if (Math.hypot(rx, ry) < 0.18) { rx = pad.axes[0] || 0; ry = pad.axes[1] || 0; }
      var m = Math.hypot(rx, ry);
      if (m > 0.18) {
        var k = Math.pow((m - 0.18) / 0.82, 1.6) / m, sp = Math.max(innerWidth, innerHeight) * 1.35 * (window.__srnPadSens || 1); // (v142) 일시정지 메뉴 '패드 조준 감도'
        aim.x = Math.max(4, Math.min(innerWidth - 4, aim.x + rx * k * sp * dt));
        aim.y = Math.max(4, Math.min(innerHeight - 4, aim.y + ry * k * sp * dt));
        pev("pointermove", firing ? 1 : 0);
      }
      var fire = held(7) || held(0);
      if (fire && !firing) { firing = true; pev("pointermove", 0); pev("pointerdown", 1); }
      else if (!fire && firing) stopFire();
      var cov = held(6) || held(1);
      if (cov && !covering) {
        covering = true;
        var b = document.getElementById("railReload");
        if (b) try { b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "mouse", pointerId: 8, button: 0, buttons: 1 })); } catch (e) {}
      } else if (!cov && covering) stopCover();
      var r = R();
      if (edge(2) && r && r.reload) r.reload();
      if (edge(5) && r && r.grenade) r.grenade();
      if (edge(3)) { var sw = document.getElementById("railSwap"); if (sw) PadKit.press(sw); }
      if (edge(9)) { stopFire(); stopCover(); PadKit.key("keydown", "Escape", "Escape"); }
    }
  });
  addEventListener("resize", function () { aim.x = Math.min(aim.x, innerWidth - 4); aim.y = Math.min(aim.y, innerHeight - 4); });
})();

/* (v150) 키보드 단축키(R·G·Q·Space·S)는 rail.js 가 혼자 맡아요. 여기서도 같은 키를 받던 탓에
 * G 한 번에 수류탄이 두 개 나가고, Space 를 떼면 누르고 있던 마우스 연사가 끊겼어요.
 * 여기서는 게임패드를 쓰는 동안 화면 버튼을 흐리게 하고, 그 위에 패드 버튼 글자를 또렷하게 띄워요. */
(function () {
  "use strict";
  var root = document.documentElement;
  var FADE = ["#railReload", "#railNade", "#railSwap"];
  var st = document.createElement("style");
  st.textContent =
    FADE.map(function (q) { return "html.pad-play " + q; }).join(",") + "{background:rgba(6,13,12,.26)!important;border-color:rgba(232,208,138,.2)!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
    "html.pad-play #railReload>svg,html.pad-play #railReload>.lb,html.pad-play #railNade>svg,html.pad-play #railNade>.lb{opacity:.34}html.pad-play #railSwap>.sw,html.pad-play #railSwap>.swArrow{opacity:.5}";
  document.head.appendChild(st);
  /* 표준 배치 번호는 같아도 글자는 패드마다 달라요: 2=왼쪽 버튼, 3=위쪽 버튼 */
  var XBOX = { reload: ["X", "blue"], swap: ["Y", "yellow"], nade: ["RB"], pause: ["☰"], fire: ["RT"], cover: ["LT"] };
  var SONY = { reload: ["□", "pink"], swap: ["△", "green"], nade: ["R1"], pause: ["OPT"], fire: ["R2"], cover: ["L2"] };
  var NIN = { reload: ["Y"], swap: ["X"], nade: ["R"], pause: ["＋"], fire: ["ZR"], cover: ["ZL"] };
  function family(id) {
    id = String(id || "");
    if (/054c|sony|dualsense|dualshock|playstation|wireless controller/i.test(id) && !/xbox/i.test(id)) return SONY;
    if (/057e|nintendo|switch|joy-?con|pro controller/i.test(id)) return NIN;
    return XBOX;
  }
  var shownFor = null;
  function glyphs(id) {
    var els = document.querySelectorAll(".pk.gp[data-pad]");
    if (!els.length || shownFor === id + "|" + els.length) return;
    shownFor = id + "|" + els.length;
    var f = family(id);
    for (var i = 0; i < els.length; i++) {
      var g = f[els[i].getAttribute("data-pad")]; if (!g) continue;
      els[i].textContent = g[0];
      if (g[1]) els[i].setAttribute("data-c", g[1]); else els[i].removeAttribute("data-c");
    }
  }
  function firstPad() { try { var p = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < p.length; i++) if (p[i] && p[i].connected) return p[i]; } catch (e) {} return null; }
  function on() { root.classList.add("pad-play"); var p = firstPad(); glyphs(p ? p.id : ""); }
  function off() { root.classList.remove("pad-play"); }
  addEventListener("gamepadconnected", on);
  addEventListener("gamepaddisconnected", function () { if (!firstPad()) off(); });
  addEventListener("touchstart", off, { passive: true, capture: true });
  /* 마우스·키보드로 돌아오면 키 안내로, 패드를 다시 만지면 패드 안내로 */
  addEventListener("mousedown", function (e) { if (e.isTrusted) off(); }, true);
  addEventListener("keydown", function (e) { if (e.isTrusted) off(); }, true);
  window.__srnPadGlyphs = function () { var p = firstPad(); if (p) glyphs(p.id); };
  window.__srnPadSeen = function (pad) { if (!root.classList.contains("pad-play")) root.classList.add("pad-play"); glyphs(pad && pad.id || ""); };
})();

if (window.PadKit) PadKit.awake(function () { return !!(window.RAIL && window.RAIL.active); });

/* 콘솔 기준: 패드 연결이 끊기거나 PC 창이 다른 데로 가면 작전을 일시정지해요(이미 멈춰 있으면 그대로). */
(function () {
  function pauseIfLive() {
    var r = window.RAIL; if (!r || !r.active) return;
    var m = document.getElementById("railPauseMenu");
    if (m && getComputedStyle(m).display !== "none" && m.getClientRects().length) return;
    if (window.PadKit) PadKit.key("keydown", "Escape", "Escape");
  }
  addEventListener("gamepaddisconnected", pauseIfLive);
  addEventListener("blur", function () { setTimeout(function () { if (!document.hasFocus()) pauseIfLive(); }, 150); });
})();
