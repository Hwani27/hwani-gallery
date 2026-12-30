/* ===== TweenFX — 경량 CSS/Canvas 연출 트윈 헬퍼 (칼퇴 보드게임) =====
   외부 라이브러리 없이 Web Animations(CSS transform·opacity)와 화면 고정 Canvas 하나로 짧은 연출만 담당.
     TweenFX.winBounce(el)                  승리 바운스 — 요소가 탱글탱글 튀고 금빛 링·스파크
     TweenFX.checkmate({x,y,r,el})          체크메이트 강조 — 충격파 링·섬광 + 문구 펄스
     TweenFX.flipWave(points,{cell,step})   리버시 뒤집기 강조 — 뒤집힌 칸 순서대로 링·스파크
     TweenFX.resultCard(card,{kind})        짧은 결과 카드 연출 — 제목·전적·버튼 차례로 등장
     TweenFX.pulse(el,{strong})             문구·배지에 짧은 강조 펄스
     TweenFX.skip()                         진행 중인 연출을 즉시 끝내고 원래 상태로 되돌린다
   DOM 연출은 WAAPI(fill:'none'/'backwards')만 쓴다 — 인라인 스타일·클래스를 남기지 않아 스킵·종료 뒤에도
   화면·입력이 원래 그대로다. Canvas는 pointer-events:none, 할 일이 없으면 rAF를 멈추고 숨긴다.
   A11y '모션 줄이기' / prefers-reduced-motion 이면 아무것도 하지 않는다. */
(function () {
  'use strict';
  if (window.TweenFX && window.TweenFX.__v) return;
  var live = [], parts = [], cv = null, ctx = null, raf = 0, DPR = 1;
  var byEl = (typeof WeakMap === 'function') ? new WeakMap() : null;

  function reduced() {
    try { return !!(window.A11y && window.A11y.reduceMotion && window.A11y.reduceMotion()) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  /* ---------- CSS 트윈 (WAAPI) ---------- */
  function track(a) { if (!a) return null; live.push(a); var off = function () { var i = live.indexOf(a); if (i >= 0) live.splice(i, 1); }; try { a.finished ? a.finished.then(off, off) : (a.onfinish = off); } catch (e) {} return a; }
  function anim(el, frames, opts) {
    if (reduced() || !(el && typeof el.animate === 'function')) return null;
    try { if (byEl) { var prev = byEl.get(el); if (prev) { try { prev.cancel(); } catch (e) {} } } var a = el.animate(frames, opts || {}); if (byEl) byEl.set(el, a); return track(a); } catch (e) { return null; }
  }
  function cancelAll() { for (var i = live.length - 1; i >= 0; i--) { try { live[i].cancel(); } catch (e) {} } live.length = 0; }

  /* ---------- Canvas 입자 트윈 ---------- */
  function ensureCanvas() {
    if (cv && cv.isConnected) return;
    cv = document.createElement('canvas'); cv.id = 'tweenFxCanvas'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:8550;display:none';
    (document.body || document.documentElement).appendChild(cv); ctx = cv.getContext('2d'); sizeCanvas();
    try { addEventListener('resize', sizeCanvas, { passive: true }); } catch (e) { addEventListener('resize', sizeCanvas, false); }
  }
  function sizeCanvas() { if (!cv) return; DPR = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.max(1, Math.round((window.innerWidth || 360) * DPR)); cv.height = Math.max(1, Math.round((window.innerHeight || 640) * DPR)); }
  function push(p) { if (reduced()) return; ensureCanvas(); if (!ctx) return; p.t0 = performance.now(); parts.push(p); if (cv.style.display === 'none') cv.style.display = 'block'; if (!raf) raf = requestAnimationFrame(step); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function drawPart(c, p, t) {
    var e = easeOut(t), a = Math.max(0, 1 - t) * (p.a == null ? 1 : p.a);
    if (p.k === 'flash') { c.globalAlpha = Math.pow(1 - t, 1.6) * a; c.fillStyle = p.c; c.fillRect(0, 0, window.innerWidth, window.innerHeight); }
    else {
      c.globalAlpha = a; c.fillStyle = p.c; c.strokeStyle = p.c;
      if (p.k === 'ring') { c.lineWidth = Math.max(1, p.w * (1 - t * 0.65)); c.beginPath(); c.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * e, 0, 6.2832); c.stroke(); }
      else if (p.k === 'disc') { c.beginPath(); c.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * e, 0, 6.2832); c.fill(); }
      else { var d = e * p.dist; c.beginPath(); c.arc(p.x + Math.cos(p.ang) * d, p.y + Math.sin(p.ang) * d + (p.grav || 0) * t * t, Math.max(0.5, p.r * (1 - t * 0.6)), 0, 6.2832); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  var fpsLast = 0;
  function step(now) {
    raf = 0; if (!ctx || !cv) return;
    // 배터리 절약(기본 30fps): 마지막으로 그린 뒤 1/30초가 지나기 전에는 건너뛰어요(입자 시계는 실제 시각 기준이라 속도는 그대로).
    if (window.FPS30 && FPS30.skip(now, fpsLast)) { raf = requestAnimationFrame(step); return; }
    fpsLast = now;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    var alive = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], t = (now - p.t0 - (p.delay || 0)) / p.dur;
      if (t < 0) { alive.push(p); continue; } if (t >= 1) continue;
      drawPart(ctx, p, t); alive.push(p);
    }
    parts = alive;
    if (parts.length) raf = requestAnimationFrame(step); else cv.style.display = 'none';
  }
  function burst(x, y, R, color, n) {
    push({ k: 'ring', x: x, y: y, r0: R * 0.25, r1: R * 2.5, dur: 560, c: color, w: Math.max(2, R * 0.13), a: 0.95 });
    push({ k: 'ring', x: x, y: y, r0: R * 0.18, r1: R * 1.7, dur: 430, delay: 80, c: '#fff', w: Math.max(1.5, R * 0.07), a: 0.75 });
    for (var i = 0; i < n; i++) push({ k: 'spark', x: x, y: y, ang: (Math.PI * 2 * i) / n + Math.random() * 0.5, dist: R * (1.2 + Math.random() * 1.3), r: Math.max(1.6, R * 0.075), dur: 480 + Math.random() * 180, c: i % 3 ? color : '#fff3c4', a: 0.95, grav: R * 0.45 });
  }

  /* ---------- 1) 승리 바운스 ---------- */
  function winBounce(target, opt) {
    if (reduced()) return false; opt = opt || {};
    var els = typeof target === 'string' ? [].slice.call(document.querySelectorAll(target)) : target && target.nodeType ? [target] : [].slice.call(target || []);
    if (!els.length) return false;
    for (var i = 0; i < els.length; i++) anim(els[i], [
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(-16px) scale(1.09) rotate(-1.4deg)', offset: 0.28 },
      { transform: 'translateY(2px) scale(.95) rotate(.8deg)', offset: 0.56 },
      { transform: 'translateY(-6px) scale(1.035) rotate(-.3deg)', offset: 0.78 },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: opt.dur || 820, delay: opt.delay || 0, easing: 'cubic-bezier(.28,.9,.32,1)', fill: 'none' });
    try { var r = els[0].getBoundingClientRect(); if (r.width > 0 && r.height > 0) burst(r.left + r.width / 2, r.top + r.height / 2, Math.max(30, Math.min(r.width, r.height) * 0.5), opt.color || '#ffe08a', 12); } catch (e) {}
    return true;
  }

  /* ---------- 2a) 체크메이트 강조 ---------- */
  function checkmate(opt) {
    if (reduced()) return false; opt = opt || {};
    var x, y, R;
    if (opt.x != null) { x = opt.x; y = opt.y; R = opt.r || 46; }
    else {
      var m = (opt.mount && document.querySelector(opt.mount + ' canvas')) || document.querySelector('.screen.active canvas') || document.querySelector('.screen.active');
      if (m) { var b = m.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; R = Math.max(46, Math.min(b.width, b.height) * 0.13); }
      else { x = window.innerWidth / 2; y = window.innerHeight / 2; R = 48; }
    }
    push({ k: 'flash', c: opt.flash || 'rgba(255,214,130,.16)', dur: 300, a: 0.95 });
    push({ k: 'ring', x: x, y: y, r0: R * 0.3, r1: R * 3.7, dur: 580, c: '#ffd86b', w: Math.max(3, R * 0.17), a: 1 });
    push({ k: 'ring', x: x, y: y, r0: R * 0.2, r1: R * 2.5, dur: 440, delay: 90, c: '#ff6a4a', w: Math.max(2, R * 0.11), a: 0.92 });
    push({ k: 'disc', x: x, y: y, r0: R * 0.2, r1: R * 1.55, dur: 270, c: 'rgba(255,240,190,.85)', a: 0.85 });
    for (var i = 0; i < 14; i++) push({ k: 'spark', x: x, y: y, ang: (Math.PI * 2 * i) / 14 + Math.random() * 0.4, dist: R * (1.6 + Math.random() * 1.9), r: Math.max(2, R * 0.09), dur: 480 + Math.random() * 220, c: i % 2 ? '#fff3c4' : '#ff9a6a', a: 1, grav: R * 0.5 });
    if (opt.el) pulse(opt.el, { strong: true, dur: 620 });
    return true;
  }

  /* ---------- 2b) 리버시 뒤집기 강조 ---------- */
  function flipWave(points, opt) {
    if (reduced() || !points || !points.length) return false; opt = opt || {};
    var cell = opt.cell || 34, base = opt.delay == null ? 250 : opt.delay, stepMs = opt.step == null ? 88 : opt.step;
    for (var i = 0, n = Math.min(points.length, 20); i < n; i++) {
      var p = points[i]; if (!p || p.x == null) continue;
      var d = base + (p.step || 0) * stepMs;
      push({ k: 'ring', x: p.x, y: p.y, r0: cell * 0.22, r1: cell * 1.02, dur: 420, delay: d, c: '#ffe27a', w: Math.max(2.5, cell * 0.12), a: 1 });
      push({ k: 'disc', x: p.x, y: p.y, r0: cell * 0.3, r1: cell * 0.52, dur: 240, delay: d, c: 'rgba(255,255,255,.55)', a: 0.6 });
      if (i % 2 === 0) push({ k: 'spark', x: p.x, y: p.y, ang: -Math.PI / 2 + (Math.random() - .5), dist: cell * 0.95, r: Math.max(1.5, cell * 0.055), dur: 420, delay: d, c: '#fff3c4', a: 0.9, grav: -cell * 0.3 });
    }
    return true;
  }

  /* ---------- 2c) 문구·배지 펄스 ---------- */
  function pulse(el, opt) {
    if (!el || reduced()) return false; opt = opt || {};
    anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(' + (opt.strong ? 1.22 : 1.12) + ')', offset: 0.3 }, { transform: 'scale(.97)', offset: 0.62 }, { transform: 'scale(1)' }], { duration: opt.dur || 520, easing: 'cubic-bezier(.2,1.2,.3,1)', fill: 'none' });
    return true;
  }

  /* ---------- 3) 짧은 결과 카드 연출 ---------- */
  function resultCard(card, opt) {
    if (!card || reduced()) return false; opt = opt || {};
    var title = card.querySelector('.uix-res-t');
    var stats = [].slice.call(card.querySelectorAll('.uix-res-st span'));
    var btns = [].slice.call(card.querySelectorAll('.uix-res-a button')), i;
    if (title) {
      if (opt.kind === 'win') winBounce(title, { dur: 840, delay: 60 });
      else anim(title, [{ opacity: 0, transform: 'translateY(10px) scale(.82)' }, { opacity: 1, transform: 'translateY(-3px) scale(1.05)', offset: 0.62 }, { opacity: 1, transform: 'none' }], { duration: 430, delay: 40, easing: 'cubic-bezier(.2,1.25,.35,1)', fill: 'backwards' });
    }
    for (i = 0; i < stats.length; i++) anim(stats[i], [{ opacity: 0, transform: 'translateY(9px) scale(.82)' }, { opacity: 1, transform: 'translateY(0) scale(1.07)', offset: 0.68 }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 220 + i * 45, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
    for (i = 0; i < btns.length; i++) anim(btns[i], [{ opacity: 0, transform: 'translateY(12px) scale(.97)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 280, delay: 300 + i * 45, easing: 'cubic-bezier(.2,1.1,.35,1)', fill: 'backwards' });
    return true;
  }

  /* ---------- 스킵·정리 ---------- */
  function skip() {
    cancelAll(); parts.length = 0;
    if (raf) { try { cancelAnimationFrame(raf); } catch (e) {} raf = 0; }
    if (ctx && cv) { try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); } catch (e) {} cv.style.display = 'none'; }
  }

  window.TweenFX = { __v: 1, winBounce: winBounce, checkmate: checkmate, flipWave: flipWave, pulse: pulse, resultCard: resultCard, skip: skip, active: function () { return live.length + parts.length; }, reduced: reduced };
})();
