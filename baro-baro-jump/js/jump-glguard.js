/* 지금 바로 점프 — 그래픽(WebGL) 화면이 끊겼을 때 복구 안내.
 * 앱 전환·메모리 부족으로 3D 화면이 사라지면 브라우저에 복구를 요청하고, 2.5초 안에 돌아오지 않으면
 * '다시 불러오기' 버튼을 보여 줘요(저장된 기록은 그대로예요). */
(function () {
  "use strict";
  var EN = /en/i.test(document.documentElement.lang || "");
  var PL = (window.JPL10N && window.JPL10N.glguard) || null;
  var seen = new WeakSet(), box = null, timer = 0;
  function show() {
    if (box) return;
    box = document.createElement("div");
    box.setAttribute("role", "alertdialog");
    box.style.cssText = "position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(8,6,20,.86);color:#fff;font:700 15px/1.45 system-ui,sans-serif;text-align:center;padding:24px";
    var p = document.createElement("p");
    p.style.margin = "0";
    p.textContent = PL ? PL.interrupted : (EN ? "The game screen was interrupted. Your progress is saved." : "게임 화면이 잠시 끊겼어요. 기록은 저장돼 있어요.");
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = PL ? PL.reload : (EN ? "Reload" : "다시 불러오기");
    b.style.cssText = "padding:12px 22px;border-radius:999px;border:0;background:#ffd84a;color:#2a1a00;font:800 15px system-ui,sans-serif";
    b.addEventListener("click", function () { location.reload(); });
    box.appendChild(p); box.appendChild(b);
    document.body.appendChild(box);
    try { b.focus(); } catch (e) {}
  }
  function watch(c) {
    if (seen.has(c)) return;
    seen.add(c);
    c.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      window.__glLost = (window.__glLost || 0) + 1;
      clearTimeout(timer);
      timer = setTimeout(show, 2500);
    });
    c.addEventListener("webglcontextrestored", function () {
      clearTimeout(timer);
      // three.js 장면은 복구 후 재질·텍스처를 다시 올려야 해서, 화면이 비어 있으면 새로 불러오는 편이 안전해요.
      setTimeout(function () { if (window.__glNeedsReload !== false) show(); }, 400);
    });
  }
  function scan() { var l = document.getElementsByTagName("canvas"); for (var i = 0; i < l.length; i++) watch(l[i]); }
  scan();
  setInterval(scan, 3000);
})();
