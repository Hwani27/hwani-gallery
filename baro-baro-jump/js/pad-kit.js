/* pad-kit.js — 게임패드(엑스박스·스위치 프로·듀얼센스 표준 배치) 공용 모듈.
 *
 * - 메뉴 화면: 십자키·왼쪽 스틱으로 보이는 버튼 사이를 옮겨 다니고 A로 누르고 B로 뒤로(Escape).
 * - 게임 화면: 게임마다 PadKit.start({ ... })에 넘긴 연결 함수로 조작해요.
 * - 진동: navigator.vibrate 호출을 패드 진동으로도 보내요. 사용자가 화면을 한 번도
 *   건드리기 전의 vibrate 호출은 브라우저가 막고 콘솔 오류를 남기므로 미리 걸러요.
 *
 * 쓰는 법:
 *   PadKit.start({
 *     lang: "ko" | "en",
 *     inGame: () => boolean,              // 지금 조작 화면인지(아니면 메뉴 이동)
 *     menuRoot: () => Element | null,     // 메뉴 이동 범위(없으면 document)
 *     onFrame: (pad, edge, held) => void  // 게임 화면일 때 매 프레임
 *   });
 * pad.axes: [lx, ly, rx, ry], edge(i): 이번 프레임에 눌림, held(i): 누르고 있음, up(i): 이번에 뗌
 * 버튼 번호(표준): 0 A · 1 B · 2 X · 3 Y · 4 LB · 5 RB · 6 LT · 7 RT · 8 Back · 9 Start · 12~15 십자키(상하좌우)
 */
(function () {
  "use strict";
  if (window.PadKit) return;

  /* ---- 진동: 사용자 동작 전 호출 막기 + 패드로도 보내기 ---- */
  var nativeVibrate = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
  var lastPad = null;
  function rumble(ms) {
    try {
      var a = lastPad && lastPad.vibrationActuator;
      if (a && a.playEffect) a.playEffect("dual-rumble", { duration: Math.min(400, ms), strongMagnitude: 0.6, weakMagnitude: 0.8 });
    } catch (e) {}
  }
  try {
    navigator.vibrate = function (p) {
      var ms = Array.isArray(p) ? p.reduce(function (s, v, i) { return i % 2 ? s : s + (+v || 0); }, 0) : +p || 0;
      if (ms > 0) rumble(ms);
      var ua = navigator.userActivation;
      if (ua && !ua.hasBeenActive) return false;
      return nativeVibrate ? nativeVibrate(p) : false;
    };
  } catch (e) {}

  var cfg = null, prev = [], connected = false, raf = 0, toastEl = null, repeatT = 0, lastDir = "";
  var DEAD = 0.35;

  function toast(msg) {
    try {
      if (!toastEl) {
        toastEl = document.createElement("div");
        toastEl.setAttribute("role", "status");
        toastEl.style.cssText = "position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 14px);transform:translateX(-50%);z-index:2147483000;padding:8px 14px;border-radius:999px;background:rgba(20,24,32,.88);color:#fff;font:600 13px/1.3 system-ui,sans-serif;pointer-events:none;transition:opacity .3s;opacity:0";
        document.body.appendChild(toastEl);
      }
      toastEl.textContent = msg;
      toastEl.style.opacity = "1";
      clearTimeout(toastEl._t);
      toastEl._t = setTimeout(function () { toastEl.style.opacity = "0"; }, 2600);
    } catch (e) {}
  }

  /* ---- 메뉴 이동: 보이는 버튼 중 방향에 가장 가까운 것으로 ---- */
  function visible(el) {
    if (!el || el.disabled) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
    var cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.pointerEvents === "none" || +cs.opacity < 0.05) return false;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var top = document.elementFromPoint(cx, cy);
    return !top || el === top || el.contains(top) || top.contains(el);
  }
  function candidates() {
    var root = (cfg.menuRoot && cfg.menuRoot()) || document;
    var list = root.querySelectorAll("button, [role=button], a[href], input, select, [tabindex]:not([tabindex='-1'])");
    var out = [];
    for (var i = 0; i < list.length; i++) if (visible(list[i])) out.push(list[i]);
    return out;
  }
  function center(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function move(dir) {
    var list = candidates();
    if (!list.length) return;
    var cur = document.activeElement;
    if (!cur || list.indexOf(cur) < 0) { focus(list[0]); return; }
    var c = center(cur), best = null, bestS = 1e9;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el === cur) continue;
      var p = center(el), dx = p.x - c.x, dy = p.y - c.y;
      var main = dir === "L" ? -dx : dir === "R" ? dx : dir === "U" ? -dy : dy;
      var side = dir === "L" || dir === "R" ? Math.abs(dy) : Math.abs(dx);
      if (main <= 2) continue;
      var s = main + side * 2.2;
      if (s < bestS) { bestS = s; best = el; }
    }
    if (best) focus(best);
  }
  function focus(el) {
    try {
      el.setAttribute("data-pad-focus", "1");
      el.focus({ preventScroll: false });
      if (el.scrollIntoView) el.scrollIntoView({ block: "nearest", inline: "nearest" });
    } catch (e) {}
  }
  function key(type, code, k) {
    try { window.dispatchEvent(new KeyboardEvent(type, { code: code, key: k || code, bubbles: true, cancelable: true })); } catch (e) {}
  }
  function press(el) {
    if (!el) return;
    try {
      var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, buttons: 1 };
      el.dispatchEvent(new PointerEvent("pointerdown", o));
      el.dispatchEvent(new PointerEvent("pointerup", Object.assign({}, o, { buttons: 0 })));
      el.click();
    } catch (e) { try { el.click(); } catch (e2) {} }
  }

  function readPad() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) return pads[i];
    return null;
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    var pad = readPad();
    if (!pad) { prev = []; return; }
    lastPad = pad;
    var b = pad.buttons;
    var held = function (i) { return !!(b[i] && (b[i].pressed || b[i].value > 0.5)); };
    var edge = function (i) { return held(i) && !prev[i]; };
    var up = function (i) { return !held(i) && !!prev[i]; };
    var inGame = cfg.inGame ? !!cfg.inGame() : false;
    if (inGame) {
      if (document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute("data-pad-focus")) {
        try { document.activeElement.blur(); } catch (e) {}
      }
      try { cfg.onFrame && cfg.onFrame(pad, edge, held, up); } catch (e) { window.__padErr = String(e); }
    } else {
      var ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
      var dir = held(14) || ax < -0.6 ? "L" : held(15) || ax > 0.6 ? "R" : held(12) || ay < -0.6 ? "U" : held(13) || ay > 0.6 ? "D" : "";
      if (dir && (dir !== lastDir || t - repeatT > 220)) { move(dir); repeatT = t + (dir !== lastDir ? 160 : 0); }
      lastDir = dir;
      if (edge(0)) {
        var cur = document.activeElement;
        if (cur && cur !== document.body && visible(cur)) press(cur);
        else { var l = candidates(); if (l.length) focus(l[0]); key("keydown", "Enter", "Enter"); key("keyup", "Enter", "Enter"); }
      }
      if (edge(1) || edge(8)) { key("keydown", "Escape", "Escape"); key("keyup", "Escape", "Escape"); }
      if (cfg.onMenu) try { cfg.onMenu(pad, edge, held, up); } catch (e) {}
    }
    for (var j = 0; j < b.length; j++) prev[j] = held(j);
  }

  function start(c) {
    cfg = c || {};
    var ko = (cfg.lang || document.documentElement.lang || "ko").indexOf("ko") === 0;
    var PL = (window.JPL10N && window.JPL10N.pad) || null;
    var css = document.createElement("style");
    css.textContent = "[data-pad-focus]:focus{outline:3px solid #ffd84a!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(255,216,74,.28)!important}";
    document.head.appendChild(css);
    window.addEventListener("gamepadconnected", function (e) {
      connected = true;
      lastPad = e.gamepad;
      toast(PL ? PL.connected + ((PL.hint && PL.hint[PL.code]) || (cfg.hint && (cfg.hint[PL.code] || cfg.hint.en)) || PL.back) : (ko ? "게임패드 연결됨 — " + (cfg.hint && cfg.hint.ko || "A 결정 · B 뒤로") : "Controller connected — " + (cfg.hint && cfg.hint.en || "A select · B back")));
      if (!raf) raf = requestAnimationFrame(frame);
    });
    window.addEventListener("gamepaddisconnected", function () {
      if (!readPad()) { connected = false; toast(PL ? PL.disconnected : (ko ? "게임패드 연결이 끊겼어요" : "Controller disconnected")); }
    });
    if (readPad() && !raf) raf = requestAnimationFrame(frame);
  }

  /* ---- 화면 꺼짐 방지: 대국·플레이 중에만 켜 두고, 메뉴·백그라운드에서는 풀어요 ---- */
  var lock = null;
  function awake(fn) {
    if (!("wakeLock" in navigator)) return;
    setInterval(function () {
      var want = false;
      try { want = !document.hidden && !!fn(); } catch (e) {}
      if (want && !lock) {
        navigator.wakeLock.request("screen").then(function (l) { lock = l; l.addEventListener("release", function () { lock = null; }); }).catch(function () {});
      } else if (!want && lock) { try { lock.release(); } catch (e) {} lock = null; }
    }, 2000);
  }

  window.PadKit = { awake: awake, start: start, rumble: rumble, toast: toast, key: key, press: press, get connected() { return connected; }, DEAD: DEAD };
})();
