/* 지금 바로 쏴! — 프레임이 계속 낮으면 '그래픽 낮음'을 한 번 제안해요(강제로 바꾸지 않아요).
 * 작전 중 8초 동안 평균 38fps 미만이면 화면 위에 작은 안내와 [낮음으로 바꾸기] 버튼을 띄워요.
 * 한 번 띄우면 다시 묻지 않아요(srn_perf_asked). */
(function () {
  "use strict";
  var KEY = "srn_perf_asked";
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var KO = /^ko/i.test(document.documentElement.lang || "ko");
  var frames = 0, t0 = 0, last = 0, done = false;
  function storyOn() { var m = document.getElementById("mgStory"); if (!m) return false; var cs = getComputedStyle(m); return cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity > 0.05; }
  function tick(t) {
    if (done) return;
    requestAnimationFrame(tick);
    var r = window.RAIL, P = window.MGPost;
    /* (v134) a stalled tab, the story overlay or a frame gap over half a
       second restarts the window: those used to read as "0 fps" */
    var gap = last ? t - last : 0; last = t;
    if (!r || !r.active || document.hidden || !P || P.pref !== "mid" || storyOn() || (window.__tut && window.__tut.on && window.__tut.step <= 4) || gap > 500) { frames = 0; t0 = 0; return; }
    if (!t0) { t0 = t; frames = 0; return; }
    frames++;
    if (t - t0 >= 8000) {
      var fps = frames * 1000 / (t - t0);
      frames = 0; t0 = t;
      if (fps < 38 && fps >= 5) ask(Math.round(fps));
    }
  }
  function ask(fps) {
    done = true;
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    var box = document.createElement("div");
    box.setAttribute("role", "status");
    box.style.cssText = "position:fixed;left:50%;top:calc(var(--sat,0px) + 112px);transform:translateX(-50%);z-index:2147482000;display:flex;gap:10px;align-items:center;width:max-content;max-width:min(420px,calc(100vw - 24px - var(--sal,0px) - var(--sar,0px)));box-sizing:border-box;padding:10px 12px;border-radius:14px;background:rgba(18,20,16,.92);border:1px solid rgba(214,190,120,.5);color:#f3ecd6;font:600 13px/1.35 system-ui,sans-serif";
    var msg = document.createElement("span");
    msg.textContent = KO ? "화면이 끊겨요(" + fps + "fps). 그래픽을 낮추면 부드러워져요." : "Choppy (" + fps + " fps). Lower graphics for smoother play.";
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = KO ? "낮음으로 바꾸기" : "Set to low";
    b.style.cssText = "flex:none;padding:7px 10px;border-radius:10px;border:0;background:#d6be78;color:#1a1a12;font:800 12px system-ui,sans-serif";
    var x = document.createElement("button");
    x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", KO ? "닫기" : "Close");
    x.style.cssText = "flex:none;border:0;background:none;color:#f3ecd6;font:700 14px system-ui;padding:4px";
    function close() { if (box.parentNode) box.parentNode.removeChild(box); }
    b.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
    x.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
    b.addEventListener("click", function (e) { e.stopPropagation(); try { window.MGPost.setQuality("low"); } catch (er) {} close(); });
    x.addEventListener("click", function (e) { e.stopPropagation(); close(); });
    box.appendChild(msg); box.appendChild(b); box.appendChild(x);
    document.body.appendChild(box);
    setTimeout(close, 12000);
  }
  requestAnimationFrame(tick);
})();
