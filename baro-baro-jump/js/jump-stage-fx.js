/* 지금 바로 점프 — 스테이지 연출 보완 (ko/en 공용, v6.9.78)
 *
 * index.html(ko) · en.html(en) 이 함께 부르는 공용 스크립트. 페이지마다 복사하지 않는다.
 * 문구는 이 파일 안에서 <html lang> 으로 가른다(T).
 *
 *   1. 스테이지 진입 타이틀(tc53) — 본체가 그리는 타이틀 카드를 깔끔한 다크 카드로 다듬고
 *      약 1.1초(0.28s in + 정지 + 0.25s out)만 보여 주게 CSS로 덮어쓴다.
 *   2. 스타 코인 3/3 — 색 플래시 + 불꽃 파티클 + 팡파르 (JP2.debug().mask 가 7로 바뀌는 순간)
 *   3. 보스전 진입 — 짧은 줌+흔들림(__ba.camKick, 없으면 캔버스 CSS 펄스)
 *      드래곤 보스처럼 부술 수 있는 크리스탈이 있을 때 "빛나는 크리스탈을 먼저 부수세요" 한 줄.
 *   4. 클리어 — 본체의 짧은 슬로모(G.slow, jump-game.ko.js startClear)와 함께
 *      "클리어!" 텍스트 + 색 플래시 + 파티클 + 팡파르.
 *   5. 월드 2 첫 진입 → '찍기(↓)' 안내 배너 1회, 월드 3 첫 진입 → '벽점프' 안내 배너 1회.
 *
 * 게임 규칙(물리·점수·저장)은 건드리지 않는다. DOM·WebAudio·카메라 펄스만 쓴다.
 */
(function () {
  "use strict";

  var EN = false;
  try { EN = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0; } catch (e) {}

  var T = EN ? {
    tipPoundT: "New move · Ground Pound (↓)",
    tipPoundS: "Press ↓ in midair — smash bricks and tough foes in one hit!",
    tipWallT: "New move · Wall Jump",
    tipWallS: "Press Jump while touching a wall in midair — kick off walls to climb!",
    crystal: "Break the glowing crystals first",
    clear: "CLEAR!"
  } : ((window.JPL10N && window.JPL10N.stageFx) || {
    tipPoundT: "새 기술 · 찍기 (↓)",
    tipPoundS: "공중에서 ↓를 누르면 쿵! 내려찍어 벽돌과 단단한 적을 깨요",
    tipWallT: "새 기술 · 벽점프",
    tipWallS: "공중에서 벽에 닿았을 때 점프! 벽을 번갈아 차고 높이 올라가요",
    crystal: "빛나는 크리스탈을 먼저 부수세요",
    clear: "클리어!"
  });
  var TIP_KEY = { pound: "ba_tip78_pound", wall: "ba_tip78_wall" };

  var CSS = [
    "#jsfxLayer{position:absolute;inset:0;z-index:7;overflow:hidden;pointer-events:none;font-family:'Pretendard','Segoe UI',system-ui,sans-serif;}",
    "#jsfxLayer .jsfx-flash{position:absolute;inset:0;opacity:0;}",
    "#jsfxLayer .jsfx-ring{position:absolute;width:220px;height:220px;margin:-110px 0 0 -110px;border-radius:50%;border:3px solid rgba(255,224,138,.95);box-shadow:0 0 26px rgba(255,213,74,.85),inset 0 0 22px rgba(255,213,74,.45);opacity:0;}",
    "#jsfxLayer .jsfx-spark{position:absolute;width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 10px currentColor;opacity:0;will-change:transform,opacity;}",
    "#jsfxLayer .jsfx-spark.sq{border-radius:2px;}",
    "#jsfxLayer .jsfx-chip{position:absolute;left:50%;display:flex;align-items:center;gap:8px;opacity:0;max-width:94%;box-sizing:border-box;will-change:transform,opacity;}",
    "#jsfxLayer .jsfx-boss{top:23%;padding:10px 18px;border-radius:999px;background:linear-gradient(180deg,rgba(26,18,62,.93),rgba(10,8,28,.92));border:1px solid rgba(132,232,255,.7);color:#eafcff;font-size:clamp(14px,3.5vw,20px);font-weight:900;letter-spacing:.01em;white-space:nowrap;text-shadow:0 2px 8px rgba(0,0,0,.65);box-shadow:0 8px 26px rgba(0,0,0,.45),0 0 22px rgba(120,220,255,.4);}",
    "#jsfxLayer .jsfx-boss .ic{font-size:1.05em;filter:drop-shadow(0 0 6px rgba(140,230,255,.9));}",
    "#jsfxLayer .jsfx-tip{top:21%;align-items:flex-start;gap:10px;padding:11px 16px 12px;border-radius:16px;background:linear-gradient(135deg,rgba(42,28,8,.95),rgba(22,14,42,.93));border:1px solid rgba(255,214,120,.66);color:#fff6e0;white-space:normal;box-shadow:0 10px 28px rgba(0,0,0,.5),0 0 22px rgba(255,190,90,.25);}",
    "#jsfxLayer .jsfx-tip .ic{font-size:23px;line-height:1.15;filter:drop-shadow(0 0 6px rgba(255,200,90,.75));}",
    "#jsfxLayer .jsfx-tip b{display:block;font-size:15px;font-weight:900;color:#ffe08a;letter-spacing:.01em;}",
    "#jsfxLayer .jsfx-tip span{display:block;font-size:13px;font-weight:700;line-height:1.35;opacity:.95;margin-top:2px;word-break:keep-all;}",
    "#jsfxLayer .jsfx-clear{position:absolute;left:50%;top:30%;font-weight:900;font-size:clamp(42px,11vw,86px);letter-spacing:.06em;color:#fff;opacity:0;white-space:nowrap;transform:translate(-50%,-50%);text-shadow:0 0 30px rgba(255,214,90,.95),0 6px 0 rgba(160,60,10,.72),0 12px 30px rgba(0,0,0,.55);}",
    /* 좁은 세로 화면: 우측 상단 화질칩(#gqBtn 132~160px)·시점칩(#view7Btn 172~202px) 아래로 안내 배너를 내려 겹침 0 */
    "@media (max-width:640px) and (orientation:portrait){#jsfxLayer .jsfx-boss{top:max(23%,calc(212px + var(--sat,env(safe-area-inset-top,0px))));}#jsfxLayer .jsfx-tip{top:max(21%,calc(212px + var(--sat,env(safe-area-inset-top,0px))));}}",
    /* 스테이지 진입 타이틀(tc53): 본체 css53 보다 우선하도록 html body #blockaction #tc53 로 적는다 */
    "html body #blockaction #tc53{top:23%;}",
    "html body #blockaction #tc53 .bar{width:min(560px,90%);box-sizing:border-box;padding:12px 20px 13px;border-radius:14px;background:linear-gradient(135deg,rgba(16,11,40,.92),rgba(34,22,74,.86));border:1px solid rgba(255,224,150,.34);border-left:5px solid #ffd25a;box-shadow:0 14px 36px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transform:none;opacity:0;}",
    "html body #blockaction #tc53.show .bar{animation:jsfxTcIn .28s cubic-bezier(.2,1.15,.3,1) forwards,jsfxTcOut .25s ease-in .86s forwards;}",
    "html body #blockaction #tc53 .w{font-size:11px;font-weight:800;letter-spacing:.26em;color:#ffe08a;opacity:.95;text-shadow:none;}",
    "html body #blockaction #tc53 .id{font-size:clamp(24px,6vw,36px);line-height:1.05;margin:2px 0 1px;text-shadow:0 2px 12px rgba(255,200,100,.32);letter-spacing:.07em;}",
    "html body #blockaction #tc53 .nm{font-size:clamp(15px,3.6vw,20px);font-weight:800;text-shadow:none;}",
    "html body #blockaction #tc53 .sub{font-size:12px;font-weight:600;opacity:.86;margin-top:3px;text-shadow:none;}",
    "html body #blockaction #tc53 .lv{right:12px;top:11px;background:rgba(255,214,120,.14);border:1px solid rgba(255,214,120,.36);border-radius:999px;padding:2px 9px;font-size:13px;font-weight:800;}",
    "body.hold53 #blockaction #tc53 .bar{animation:none!important;transform:none!important;opacity:1!important;}",
    "@keyframes jsfxTcIn{from{opacity:0;transform:translateY(12px) scale(.975)}to{opacity:1;transform:none}}",
    "@keyframes jsfxTcOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-8px)}}",
    "@keyframes jsfxKick{0%{transform:scale(1)}16%{transform:scale(1.075) translate(3px,-2px)}30%{transform:scale(1.06) translate(-3px,2px)}46%{transform:scale(1.045) translate(2px,1px)}100%{transform:scale(1) translate(0,0)}}",
    "#blockaction.jsfx-kick #baMount canvas{animation:jsfxKick .46s cubic-bezier(.2,.7,.3,1);transform-origin:50% 55%;}",
    "@media (prefers-reduced-motion:reduce){html body #blockaction #tc53.show .bar{animation:jsfxTcIn .12s ease forwards,jsfxTcOut .12s ease .86s forwards;}#blockaction.jsfx-kick #baMount canvas{animation:none;}}"
  ].join("");

  /* ---- DOM ------------------------------------------------------------------ */
  function layer() {
    var root = document.getElementById("blockaction") || document.body;
    if (!root) return null;
    var l = document.getElementById("jsfxLayer");
    if (!l) {
      l = document.createElement("div");
      l.id = "jsfxLayer";
      l.setAttribute("aria-hidden", "true");
    }
    if (l.parentNode !== root) root.appendChild(l);
    return l;
  }

  function animate(el, frames, opts) {
    try { if (typeof el.animate === "function") return el.animate(frames, opts); } catch (e) {}
    return null;
  }

  function autoRemove(anim, el, fallbackMs) {
    var done = false;
    function rm() { if (done) return; done = true; try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }
    var t = fallbackMs || 1400;
    try {
      if (anim && anim.finished && anim.finished.then) anim.finished.then(rm, rm);
      else setTimeout(rm, t);
    } catch (e) { setTimeout(rm, t); }
    /* 애니메이션 finished 가 끝내 오지 않는 환경(탭 숨김·스로틀)에서도 DOM 이 남지 않게 */
    setTimeout(rm, t + 900);
  }

  function flash(bg, dur, peak) {
    var L = layer(); if (!L) return;
    var d = document.createElement("div");
    d.className = "jsfx-flash";
    d.style.background = bg;
    L.appendChild(d);
    var a = animate(d, [{ opacity: 0 }, { opacity: peak, offset: .16 }, { opacity: 0 }], { duration: dur, easing: "ease-out", fill: "forwards" });
    if (!a) d.style.opacity = "0";
    autoRemove(a, d, dur + 60);
  }

  function ring(xPct, yPct) {
    var L = layer(); if (!L) return;
    var r = document.createElement("div");
    r.className = "jsfx-ring";
    r.style.left = xPct + "%";
    r.style.top = yPct + "%";
    L.appendChild(r);
    var a = animate(r, [
      { transform: "scale(.25)", opacity: .95 },
      { transform: "scale(2.6)", opacity: 0 }
    ], { duration: 560, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" });
    if (!a) r.style.opacity = "0";
    autoRemove(a, r, 640);
  }

  function burst(xPct, yPct, count, colors, spread) {
    var L = layer(); if (!L) return;
    for (var i = 0; i < count; i++) {
      var s = document.createElement("i");
      s.className = "jsfx-spark" + (i % 3 === 0 ? " sq" : "");
      var col = colors[i % colors.length];
      var sz = 5 + Math.random() * 7;
      s.style.color = col;
      s.style.width = s.style.height = sz.toFixed(1) + "px";
      s.style.left = xPct + "%";
      s.style.top = yPct + "%";
      L.appendChild(s);
      var ang = Math.random() * Math.PI * 2;
      var dist = spread * (0.28 + Math.random() * 0.95);
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - spread * .12;
      var dx2 = dx * 1.18, dy2 = dy + spread * .45;
      var a = animate(s, [
        { transform: "translate(-50%,-50%) scale(.35)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx.toFixed(1) + "px), calc(-50% + " + dy.toFixed(1) + "px)) scale(1.15)", opacity: 1, offset: .42 },
        { transform: "translate(calc(-50% + " + dx2.toFixed(1) + "px), calc(-50% + " + dy2.toFixed(1) + "px)) scale(.15)", opacity: 0 }
      ], { duration: 640 + Math.random() * 380, delay: Math.random() * 60, easing: "cubic-bezier(.15,.72,.3,1)", fill: "forwards" });
      if (!a) { s.style.opacity = "0"; autoRemove(null, s, 900); }
      else autoRemove(a, s, 1250);
    }
  }

  function chipShow(el, ms) {
    var L = layer(); if (!L) return;
    L.appendChild(el);
    void el.offsetWidth;
    var a = animate(el, [
      { opacity: 0, transform: "translate(-50%,-10px) scale(.96)" },
      { opacity: 1, transform: "translate(-50%,0) scale(1)" }
    ], { duration: 230, easing: "cubic-bezier(.2,1.3,.4,1)", fill: "forwards" });
    if (!a) el.style.opacity = "1";
    setTimeout(function () {
      if (!el.parentNode) return;
      var b = animate(el, [
        { opacity: 1, transform: "translate(-50%,0)" },
        { opacity: 0, transform: "translate(-50%,-8px)" }
      ], { duration: 320, easing: "ease-in", fill: "forwards" });
      if (!b) el.style.opacity = "0";
      autoRemove(b, el, 360);
    }, ms);
  }

  function showBossNotice(text) {
    var el = document.createElement("div");
    el.className = "jsfx-chip jsfx-boss";
    var ic = document.createElement("span"); ic.className = "ic"; ic.textContent = "💎";
    var tx = document.createElement("span"); tx.textContent = text;
    el.appendChild(ic); el.appendChild(tx);
    chipShow(el, 2600);
  }

  function showTip(icon, title, sub) {
    var el = document.createElement("div");
    el.className = "jsfx-chip jsfx-tip";
    var ic = document.createElement("span"); ic.className = "ic"; ic.textContent = icon;
    var box = document.createElement("div");
    var b = document.createElement("b"); b.textContent = title;
    var sp = document.createElement("span"); sp.textContent = sub;
    box.appendChild(b); box.appendChild(sp);
    el.appendChild(ic); el.appendChild(box);
    chipShow(el, 3800);
  }

  function showClearText() {
    var L = layer(); if (!L) return;
    var el = document.createElement("div");
    el.className = "jsfx-clear";
    el.textContent = T.clear;
    L.appendChild(el);
    var a = animate(el, [
      { opacity: 0, transform: "translate(-50%,-50%) scale(.55)" },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1.05)", offset: .28 },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: .55 },
      { opacity: 0, transform: "translate(-50%,-50%) scale(1.14)" }
    ], { duration: 1200, easing: "ease-out", fill: "forwards" });
    if (!a) el.style.opacity = "0";
    autoRemove(a, el, 1300);
  }

  /* ---- 소리 (게임과 같은 ba_snd 설정을 따른다) ------------------------------- */
  var AC = null;
  function sndOn() { try { return localStorage.getItem("ba_snd") !== "0"; } catch (e) { return true; } }
  function ac() {
    if (!sndOn()) return null;
    try {
      if (!AC) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; AC = new A(); }
      if (AC.state === "suspended") { try { var p = AC.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      return AC;
    } catch (e) { return null; }
  }
  function tone(f0, f1, dur, type, gain, delay) {
    var c = ac(); if (!c) return;
    try {
      var t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || "triangle";
      o.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(gain || .06, t + .012);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + .04);
    } catch (e) {}
  }
  function shimmer(dur, gain, delay) {
    var c = ac(); if (!c) return;
    try {
      var t = c.currentTime + (delay || 0);
      var n = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var s = c.createBufferSource(); s.buffer = buf;
      var f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 5200;
      var g = c.createGain();
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(gain || .035, t + .02);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      s.connect(f); f.connect(g); g.connect(c.destination);
      s.start(t); s.stop(t + dur + .05);
    } catch (e) {}
  }
  function fanfareStar() {
    var notes = [659.25, 783.99, 987.77, 1318.51, 1567.98, 2093.0];
    for (var i = 0; i < notes.length; i++) tone(notes[i], notes[i], .2, "triangle", .07, i * .07);
    tone(329.63, 329.63, .36, "sine", .05, 0);
    tone(493.88, 493.88, .36, "sine", .04, 0);
    tone(1567.98, 2093.0, .24, "sine", .045, .42);
    shimmer(.26, .04, .16);
  }
  function fanfareClear() {
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    for (var i = 0; i < notes.length; i++) tone(notes[i], notes[i] * 1.01, .24, "triangle", .07, i * .085);
    tone(261.63, 261.63, .5, "sine", .05, 0);
    tone(392.0, 392.0, .5, "sine", .04, 0);
    shimmer(.34, .04, .2);
    shimmer(.2, .03, .55);
  }

  /* ---- 연출 ------------------------------------------------------------------ */
  function starAllFx() {
    flash("radial-gradient(circle at 50% 42%,rgba(255,250,220,.98),rgba(255,214,90,.6) 30%,rgba(120,230,255,.25) 58%,rgba(0,0,0,0) 78%)", 620, .9);
    ring(50, 42);
    burst(50, 42, 22, ["#ffe98a", "#fff6c8", "#ffd54a", "#aef0ff"], 150);
    burst(26, 32, 10, ["#ffd54a", "#fff6c8"], 110);
    burst(74, 32, 10, ["#aef0ff", "#ffe98a"], 110);
    fanfareStar();
  }

  function clearFx() {
    flash("radial-gradient(circle at 50% 40%,rgba(255,252,235,1),rgba(255,224,130,.75) 34%,rgba(160,220,255,.3) 62%,rgba(0,0,0,0) 80%)", 700, .95);
    ring(50, 38);
    burst(50, 38, 30, ["#ffe98a", "#ffffff", "#ffd54a", "#ffb347", "#aef0ff"], 190);
    burst(25, 30, 12, ["#ffe98a", "#ffffff", "#ffd54a"], 130);
    burst(75, 30, 12, ["#aef0ff", "#ffe98a", "#ffffff"], 130);
    showClearText();
    fanfareClear();
  }

  function camKick() {
    try {
      if (window.__ba && typeof window.__ba.camKick === "function") { window.__ba.camKick(18, 11); return true; }
    } catch (e) {}
    return false;
  }

  function bossKickFx(hasCrystal) {
    if (!camKick()) {
      try {
        var root = document.getElementById("blockaction");
        if (root) { root.classList.add("jsfx-kick"); setTimeout(function () { root.classList.remove("jsfx-kick"); }, 480); }
      } catch (e) {}
    }
    if (hasCrystal) setTimeout(function () { try { showBossNotice(T.crystal); } catch (e) {} }, 900);
  }

  /* ---- 스테이지 진입 · 기술 안내 배너 ----------------------------------------- */
  var S = { stage: null, prevMask: null, lastState: null, seenBoss: {}, bossPending: null, tcShow: false, tipped: {} };

  function tipSeen(kind) {
    if (S.tipped[kind]) return true;
    try { if (localStorage.getItem(TIP_KEY[kind]) === "1") { S.tipped[kind] = 1; return true; } } catch (e) {}
    return false;
  }
  function tipMark(kind) {
    S.tipped[kind] = 1;
    try { localStorage.setItem(TIP_KEY[kind], "1"); } catch (e) {}
  }
  function scheduleTip(kind) {
    if (tipSeen(kind)) return;
    tipMark(kind);
    setTimeout(function () {
      var st = null;
      try { st = window.__ba && window.__ba.state && window.__ba.state(); } catch (e) {}
      if (st !== "play" && st !== "intro") return;
      if (kind === "pound") showTip("⬇️", T.tipPoundT, T.tipPoundS);
      else showTip("🧗", T.tipWallT, T.tipWallS);
    }, 1500);
  }
  function worldOf(sid) { var m = /^(\d+)-/.exec(sid || ""); return m ? m[1] : ""; }
  function stageEnter(sid) {
    var w = worldOf(sid);
    if (w === "2") scheduleTip("pound");
    else if (w === "3") scheduleTip("wall");
  }

  function poll() {
    try {
      var B = window.__ba;
      if (!B || typeof B.state !== "function") return;
      var state = B.state();
      var active = state === "intro" || state === "play" || state === "clear" || state === "dying" || state === "over" || state === "pause";
      if (!active) {
        if (state === "select" || state === "map") S.seenBoss = {};
        S.lastState = state;
        return;
      }

      var dbg = null;
      try { if (window.JP2 && typeof window.JP2.debug === "function") dbg = window.JP2.debug(); } catch (e) {}
      var sid = dbg && dbg.stage ? dbg.stage : null;
      if (!sid) {
        var idEl = document.querySelector("#tc53 .id");
        if (idEl) sid = (idEl.textContent || "").trim() || null;
      }

      // 새 스테이지(또는 재시작 인트로) — 보스 감지 초기화 + 월드 기술 안내
      var tc = document.getElementById("tc53");
      var tcOn = !!(tc && tc.classList && tc.classList.contains("show"));
      var fresh = false;
      if (sid && sid !== S.stage) {
        S.stage = sid;
        S.prevMask = dbg && typeof dbg.mask === "number" ? (dbg.mask & 7) : null;
        S.seenBoss = {}; S.bossPending = null;
        fresh = true;
      }
      if (tcOn && !S.tcShow) { S.tcShow = true; S.seenBoss = {}; S.bossPending = null; fresh = true; }
      if (!tcOn && S.tcShow) S.tcShow = false;
      if (fresh && sid) stageEnter(sid);

      if (state === "over" || state === "dying") { S.seenBoss = {}; S.bossPending = null; }

      // 스타 코인 3/3
      if (dbg && typeof dbg.mask === "number") {
        var m = dbg.mask & 7;
        if (S.prevMask === null) S.prevMask = m;
        if (state === "play" && S.prevMask !== 7 && m === 7) { try { starAllFx(); } catch (e) {} }
        S.prevMask = m;
      }

      // 보스전 진입: 짧은 줌+흔들림 (+ 크리스탈이 있으면 한 줄 안내)
      var b = null;
      try { b = typeof B.boss === "function" ? B.boss() : null; } catch (e) {}
      if (b && b.alive && b.active) {
        var key = (sid || "?") + "|" + (b.kind || "boss");
        if (!S.seenBoss[key]) {
          S.seenBoss[key] = 1;
          var hasCrystal = false;
          try {
            var cr = typeof B.crystals === "function" ? B.crystals() : null;
            hasCrystal = !!(cr && cr.some && cr.some(function (c) { return c && c.alive; }));
          } catch (e) {}
          if (state === "intro") S.bossPending = { hasCrystal: hasCrystal };  // bossIntro53 카메라 연출 뒤에
          else bossKickFx(hasCrystal);
        }
      }
      if (S.bossPending && state === "play") {
        var p = S.bossPending; S.bossPending = null;
        bossKickFx(p.hasCrystal);
      }

      // 클리어 순간
      if (state === "clear" && S.lastState !== "clear") { try { clearFx(); } catch (e) {} }
      S.lastState = state;
    } catch (e) {}
  }

  /* ---- 부팅 ------------------------------------------------------------------ */
  var api = {
    version: "1.0",
    T: T,
    poll: poll,
    starAll: starAllFx,
    clear: clearFx,
    boss: bossKickFx,
    notice: showBossNotice,
    tip: showTip
  };
  function boot() {
    if (typeof document === "undefined") return;
    try {
      if (!document.getElementById("jsfxCss")) {
        var st = document.createElement("style");
        st.id = "jsfxCss";
        st.textContent = CSS;
        (document.head || document.documentElement).appendChild(st);
      }
    } catch (e) {}
    try { document.addEventListener("pointerdown", function () { ac(); }, { passive: true }); } catch (e) {}
    try { setInterval(poll, 90); } catch (e) {}
  }
  if (typeof window !== "undefined") window.JSFX = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})();
