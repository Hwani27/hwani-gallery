/* ===== 접근성 · 사운드 단계 설정 (Phase 5) =====
   설정 시트(settings-ui.js)와 게임 화면이 함께 쓰는 작은 모듈.
   - 색약 친화 마커 (localStorage 'a11y_cb'): 힌트(초록) · 마지막 수(파랑) · 금수/나쁜 수(빨강)를
     색만으로 구분하지 않도록 색을 바꾸고(하늘 · 노랑 · 자홍) 마지막 수에 흰 십자 모양 표식을 더한다.
   - 고대비 보드 (localStorage 'a11y_hc'): 판 캔버스에 대비 필터를 걸고 UI 테두리를 밝힌다.
   - 모션 줄이기 (localStorage 'a11y_motion'): CSS 애니메이션·전환을 끄고, 3D 인트로·궤도·흔들림을 생략한다.
   - 소리 단계 (localStorage 'sfx_vol' · 'bgm_vol', 0~3): sfx-pack.js 가 읽어 GainNode 에 즉시 반영.
   값은 localStorage 에 저장하고 바꾸는 즉시 화면·소리에 반영한다. */
(function () {
  'use strict';
  if (window.A11y) return;
  var K = { cb: 'a11y_cb', hc: 'a11y_hc', motion: 'a11y_motion', lh: 'a11y_lh' };
  function read(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function readLv(k) { try { var v = parseInt(localStorage.getItem(k), 10); return (v >= 0 && v <= 3) ? v : 2; } catch (e) { return 2; } }
  function save(k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} }
  var FS_SEL = ['.su-box', '.tg-sheet-box', '.tg-toast', '.uix-res-card', '.rule-card', '.g2d .status', '#coachHint', '#coachTut'];
  function readFs() { try { var v = parseInt(localStorage.getItem('a11y_fs'), 10); return (v >= 0 && v <= 2) ? v : 0; } catch (e) { return 0; } }
  var st = { cb: read(K.cb), hc: read(K.hc), motion: read(K.motion), lh: read(K.lh), fs: readFs() };
  // 색약 친화 색: 빨강·초록을 구분하기 어려워도 서로 다른 밝기·색상(하늘 · 노랑 · 자홍)
  var PAL = { hint: 0x00b4ff, last: 0xffd400, bad: 0xe040fb, lastDom: '#ffd400' };
  var CSS = ''
    + '.a11y-hc canvas{filter:contrast(1.24) saturate(1.06) brightness(1.04)}'
    + '.a11y-hc .uix-glass,.a11y-hc .tg-card,.a11y-hc .uix-res-card,.a11y-hc .su-box,.a11y-hc .tg-sheet-box{border-color:rgba(255,255,255,.55)!important}'
    + '.a11y-hc .uix-pn,.a11y-hc .uix-ps,.a11y-hc .uix-title{text-shadow:0 1px 2px rgba(0,0,0,.85)}'
    + '.a11y-motion *,.a11y-motion *::before,.a11y-motion *::after{animation-duration:.001s!important;animation-delay:0s!important;transition-duration:.001s!important;scroll-behavior:auto!important}'
    + '.a11y-motion #uixCurtain{display:none!important}'
    // 왼손 모드: 원카드의 [칼퇴!]·[뽑기]와 다시 보기 버튼을 왼쪽으로, 가로로 든 폰에서는 도구 줄을 왼쪽·상대 정보를 오른쪽으로
    + '.a11y-lh .uix-unoact{right:auto!important;left:calc(12px + var(--ux-sl,0px))!important;align-items:flex-start}'
    + '.a11y-lh #uixReopen{right:auto!important;left:calc(12px + var(--ux-sl,0px))!important}'
    + '@media (max-width:600px){.a11y-lh .uix-unoact{flex-direction:row-reverse!important}}'
    + '@media (max-height:500px) and (orientation:landscape){'
    + '.a11y-lh .uix-dock{right:auto!important;left:calc(10px + var(--ux-sl,0px))!important}'
    + '.a11y-lh .uix-match,.a11y-lh .uix-status{left:auto!important;right:calc(10px + var(--ux-sr,0px))!important}'
    + '.a11y-lh .uix-unoact{left:calc(80px + var(--ux-sl,0px))!important;flex-direction:column!important}}'
    // 글자 크기 3단계(보통 · 크게 · 아주 크게): 글씨가 많은 창·안내·상태 줄만 확대(판과 3D 장면은 그대로)
    + FS_SEL.map(function (q) { return '.a11y-fs1 ' + q; }).join(',') + '{zoom:1.12}'
    + FS_SEL.map(function (q) { return '.a11y-fs2 ' + q; }).join(',') + '{zoom:1.25}'
    + '.a11y-fs1 .su-box,.a11y-fs1 .tg-sheet-box{max-width:calc(100vw / 1.12);max-height:calc(86vh / 1.12)}'
    + '.a11y-fs2 .su-box,.a11y-fs2 .tg-sheet-box{max-width:calc(100vw / 1.25);max-height:calc(86vh / 1.25)}';
  function inject() {
    if (document.getElementById('a11yCss')) return;
    try { var s = document.createElement('style'); s.id = 'a11yCss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); } catch (e) {}
  }
  function apply() {
    inject();
    try {
      var d = document.documentElement;
      d.classList.toggle('a11y-cb', !!st.cb);
      d.classList.toggle('a11y-hc', !!st.hc);
      d.classList.toggle('a11y-motion', !!(st.motion || prefersReduce()));
      d.classList.toggle('a11y-lh', !!st.lh);
      d.classList.toggle('a11y-fs1', st.fs === 1);
      d.classList.toggle('a11y-fs2', st.fs === 2);
    } catch (e) {}
  }
  function prefersReduce() {
    try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function set(key, v) {
    st[key] = !!v; save(K[key], v); apply();
    try { window.dispatchEvent(new CustomEvent('a11y-change', { detail: { key: key, value: !!v } })); } catch (e) {}
    return st[key];
  }
  function sfxVol() { return readLv('sfx_vol'); }
  function bgmVol() { return readLv('bgm_vol'); }
  function setSfxVol(n) {
    n = Math.max(0, Math.min(3, n | 0));
    try { localStorage.setItem('sfx_vol', String(n)); localStorage.setItem('sfx_on', n > 0 ? '1' : '0'); } catch (e) {}
    try { if (typeof SFX !== 'undefined' && SFX.setVol) SFX.setVol(n); } catch (e) {}
    return n;
  }
  function setBgmVol(n) {
    n = Math.max(0, Math.min(3, n | 0));
    try { localStorage.setItem('bgm_vol', String(n)); } catch (e) {}
    try { if (typeof SFX !== 'undefined' && SFX.setBgmVol) SFX.setBgmVol(n); } catch (e) {}
    return n;
  }
  var A11y = {
    cb: function () { return !!st.cb; },
    hc: function () { return !!st.hc; },
    motion: function () { return !!st.motion; },
    lh: function () { return !!st.lh; },
    reduceMotion: function () { return !!(st.motion || prefersReduce()); },
    set: set,
    fontSize: function () { return st.fs; },
    setFontSize: function (n) {
      st.fs = Math.max(0, Math.min(2, n | 0));
      try { localStorage.setItem('a11y_fs', String(st.fs)); } catch (e) {}
      apply();
      return st.fs;
    },
    col: function (kind) { return st.cb && PAL[kind] ? PAL[kind] : null; },
    palette: PAL,
    sfxVol: sfxVol, bgmVol: bgmVol, setSfxVol: setSfxVol, setBgmVol: setBgmVol,
    apply: apply,
    _keys: K
  };
  window.A11y = A11y;
  // 게임 코드에서 쓰는 색 도우미: 색약 친화 켜짐이면 바뀐 색, 아니면 원래 색
  window.acol = function (kind, orig) { return (window.A11y && A11y.col && A11y.col(kind)) || orig; };
  apply();
  try { window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', apply); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
