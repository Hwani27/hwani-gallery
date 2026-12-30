/* ===== 설정 · 안내 (홈·모드·게임 화면 공통) =====
   앱인토스 심사 요건(B3 확률 공개 · B4 고객문의/약관 · B1 종료 확인)을 한 곳에서 처리한다.
   - 사운드 · 진동 토글 (진동은 Haptics 하나로 Toss.haptic 과 navigator.vibrate 를 함께 끈다)
   - 행운 상자 확률 안내
   - 고객문의 · 이용약관 · 개인정보처리방침
   - 초기 화면 뒤로가기 → "게임을 종료할까요?" 확인 모달
   토스 SDK가 없는 웹/PWA 빌드에서도 그대로 동작하도록 자체 CSS와 DOM만 쓴다. */
(function () {
  'use strict';
  if (window.SettingsUI) return;

  var CONTACT = 'papalog27@gmail.com';
  var VERSION = '1.1.0';
  // 홈 화면에는 core.js 가 없을 수 있으니 빌드가 심은 APP_PLATFORM 을 먼저 본다
  var PLATFORM = window.APP_PLATFORM || window.PLATFORM || (window.Toss && window.Toss.inToss ? 'toss' : 'web');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  // 홈 화면에는 chest.js 가 없으므로 같은 표를 기본값으로 들고 있다 (core.js CHEST_TABLE 과 같은 값)
  var DEFAULT_TABLE = [
    { w: 46, rar: '일반', pts: 10 }, { w: 24, rar: '일반', pts: 20 },
    { w: 14, rar: '희귀', hint: 2, pts: 15 }, { w: 9, rar: '희귀', pts: 50 },
    { w: 5, rar: '영웅', hint: 5, pts: 60 }, { w: 2, rar: '전설', pts: 200, hint: 10 }
  ];
  var oddsRows = function () {
    var table = window.CHEST_TABLE || DEFAULT_TABLE;
    var total = table.reduce(function (a, t) { return a + t.w; }, 0) || 100;
    return table.map(function (t) {
      var prize = [t.pts ? '+' + t.pts + ' 코인' : '', t.hint ? '오늘 힌트 +' + t.hint : ''].filter(Boolean).join(' · ');
      return { rar: t.rar, pct: Math.round(t.w / total * 1000) / 10, prize: prize };
    });
  };

  /* ---------------- style (한 번만 주입) ---------------- */
  function style() {
    if ($('#suStyle')) return;
    var st = el('style'); st.id = 'suStyle';
    st.textContent = [
      '.su-layer{position:fixed;inset:0;z-index:9600;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .22s;font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif}',
      '.su-layer.show{opacity:1;pointer-events:auto}',
      '.su-layer.mid{align-items:center;padding:20px}',
      '.su-box{width:min(460px,100%);max-height:86vh;overflow:auto;border-radius:24px 24px 0 0;background:linear-gradient(180deg,#241d14,#17120c);border:1px solid rgba(255,226,170,.16);color:#f6eedb;padding:10px 16px calc(16px + var(--sab,env(safe-area-inset-bottom,0px)));box-shadow:0 -12px 40px rgba(0,0,0,.55);transform:translateY(20px);transition:transform .22s}',
      '.su-layer.show .su-box{transform:none}',
      '.su-layer.mid .su-box{border-radius:24px;transform:scale(.96)}',
      '.su-layer.mid.show .su-box{transform:none}',
      '.su-grab{width:44px;height:4px;border-radius:99px;background:rgba(255,255,255,.22);margin:4px auto 10px}',
      '.su-h{display:flex;align-items:center;gap:8px;margin:2px 4px 12px;font-size:19px;font-weight:900}',
      '.su-sec{margin:14px 4px 8px;font-size:14px;letter-spacing:.06em;color:#f0cf7a;font-weight:800}',
      '.su-row{display:flex;align-items:center;gap:12px;width:100%;padding:12px;margin-bottom:8px;border-radius:15px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);color:inherit;font-family:inherit;text-align:left;cursor:pointer}',
      '.su-row .t{flex:1;min-width:0}',
      '.su-row b{display:block;font-size:14.5px;font-weight:900}',
      '.su-row small{display:block;margin-top:2px;font-size:14px;color:#f3ead6;line-height:1.45;white-space:normal}',
      '.su-row .ic{font-size:19px;width:26px;text-align:center;flex:0 0 26px}',
      '.su-row .go{font-size:16px;color:#b9ab8d}',
      '.su-sw{position:relative;flex:0 0 50px;width:50px;height:30px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.12);cursor:pointer;padding:0}',
      '.su-sw.on{background:linear-gradient(180deg,#ffe39a,#d6a440);border-color:transparent}',
      '.su-sw i{position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.35);transition:left .16s}',
      '.su-sw.on i{left:22px}',
      '.su-sw:disabled{opacity:.45}',
      '.su-close{display:block;width:100%;margin-top:12px;padding:13px;border-radius:14px;border:1px solid rgba(255,226,170,.18);background:transparent;color:inherit;font-family:inherit;font-weight:800;font-size:14px;cursor:pointer}',
      '.su-note{margin:8px 4px 0;font-size:14px;line-height:1.5;color:#f3ead6}',
      '.su-acts{display:grid;gap:8px;margin-top:14px}',
      '.su-acts button{min-height:48px;border-radius:15px;border:1px solid rgba(255,226,170,.18);background:rgba(255,255,255,.05);color:inherit;font-family:inherit;font-weight:900;font-size:15px;cursor:pointer}',
      '.su-acts button.pri{border:0;min-height:54px;font-size:16px;background:linear-gradient(180deg,#ffe39a,#d6a440);color:#2a1d08}',
      '.su-chips{display:flex;flex-direction:column;gap:6px;margin:10px 0 4px}',
      '.su-chips span{display:flex;justify-content:space-between;gap:10px;padding:9px 11px;border-radius:11px;background:#1a140e;font-size:14px;font-weight:700;white-space:normal}',
      '.su-chips span i{font-style:normal;color:#f0cf7a;font-weight:900;white-space:nowrap}',
      '.su-body{font-size:15px;line-height:1.65;color:#f6eedb;max-height:52vh;overflow:auto;padding:2px 2px 4px}',
      '.su-body h4{margin:14px 0 4px;font-size:15px;color:#f0cf7a}',
      '.su-body p{margin:0 0 6px}',
      '.su-body ol{margin:4px 0 8px;padding-left:18px}',
      '.su-body li{margin-bottom:4px}',
      '.su-toast{position:fixed;left:50%;bottom:calc(26px + var(--sab,env(safe-area-inset-bottom,0px)));transform:translate(-50%,10px);z-index:9700;max-width:86vw;padding:10px 16px;border-radius:14px;background:rgba(20,16,12,.95);border:1px solid rgba(255,226,170,.25);color:#f6eedb;font-size:13px;font-weight:700;opacity:0;pointer-events:none;transition:.2s;font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo",system-ui,sans-serif}',
      '.su-toast.show{opacity:1;transform:translate(-50%,0)}',
      '.su-row.danger b{color:#ffb3a4}',
      '.su-row.col{flex-direction:column;align-items:stretch;gap:8px}',
      '.su-rhead{display:flex;align-items:center;gap:12px}',
      '.su-seg{display:flex;gap:4px;padding:3px;border-radius:12px;background:rgba(255,255,255,.07)}',
      '.su-seg button{flex:1;min-height:34px;padding:0 4px;border-radius:9px;border:0;background:transparent;color:#cbbf9f;font:800 13px/1 inherit;cursor:pointer}',
      '.su-seg button.on{background:linear-gradient(180deg,#ffe39a,#d6a440);color:#2a1d08;box-shadow:0 2px 8px rgba(0,0,0,.3)}',
      '.su-gear{position:absolute;top:calc(8px + var(--ux-st, var(--sat, env(safe-area-inset-top,0px))));right:12px;z-index:40;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;padding:0;border:1px solid rgba(240,207,122,.5);background:#1a140e;color:#f0cf7a;cursor:pointer;font-family:inherit}',
      '.su-gear svg{display:block}',
      '.hh .su-gear{position:absolute;top:0;right:0}',
      '.hh{position:relative}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------------- toast ---------------- */
  var toastT = 0;
  function toast(msg) {
    style();
    var t = $('#suToast');
    if (!t) { t = el('div', 'su-toast'); t.id = 'suToast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------------- settings state ---------------- */
  function soundOn() {
    try { if (typeof SFX !== 'undefined' && SFX.isOn) return !!SFX.isOn(); var v = localStorage.getItem('sfx_on'); return v !== '0'; } catch (e) { return true; }
  }
  /* ---- Phase 5: 소리 단계(0 끔 · 1 작게 · 2 보통 · 3 크게) & 접근성 설정 ---- */
  function sfxLvGet() {
    try { if (window.A11y && A11y.sfxVol) return A11y.sfxVol(); var v = parseInt(localStorage.getItem('sfx_vol'), 10); return (v >= 0 && v <= 3) ? v : 2; } catch (e) { return 2; }
  }
  function bgmLvGet() {
    try { if (window.A11y && A11y.bgmVol) return A11y.bgmVol(); var v = parseInt(localStorage.getItem('bgm_vol'), 10); return (v >= 0 && v <= 3) ? v : 2; } catch (e) { return 2; }
  }
  function sfxLvSet(n) {
    try {
      if (window.A11y && A11y.setSfxVol) A11y.setSfxVol(n);
      else { localStorage.setItem('sfx_vol', String(n)); localStorage.setItem('sfx_on', n > 0 ? '1' : '0'); if (typeof SFX !== 'undefined' && SFX.setVol) SFX.setVol(n); }
    } catch (e) {}
    $$('[id$="SndBtn"],#soundToggle').forEach(function (b) { b.textContent = n > 0 ? '🔊' : '🔇'; });
    if (n > 0) { try { if (typeof SFX !== 'undefined' && SFX.select) SFX.select(); } catch (e) {} }
  }
  function bgmLvSet(n) { try { if (window.A11y && A11y.setBgmVol) A11y.setBgmVol(n); else localStorage.setItem('bgm_vol', String(n)); } catch (e) {} }
  function a11yGet(k) {
    try { if (window.A11y) return k === 'cb' ? A11y.cb() : k === 'hc' ? A11y.hc() : k === 'lh' ? !!(A11y.lh && A11y.lh()) : A11y.motion(); return localStorage.getItem('a11y_' + k) === '1'; } catch (e) { return false; }
  }
  function a11ySet(k, v) {
    try {
      if (window.A11y) A11y.set(k, v);
      else { localStorage.setItem('a11y_' + k, v ? '1' : '0'); document.documentElement.classList.toggle('a11y-' + k, !!v); }
    } catch (e) {}
  }
  /* 글자 크기 3단계: 보통 · 크게 · 아주 크게(창·안내·상태 줄 확대) */
  function fsRow() {
    var r = el('div', 'su-row col');
    r.innerHTML = '<div class="su-rhead"><span class="ic">🔠</span><span class="t"><b></b><small></small></span></div><div class="su-seg" role="group"></div>';
    var title = '글자 크기';
    r.querySelector('b').textContent = title; r.querySelector('small').textContent = '안내 창·결과·설정 글씨를 키워요';
    var seg = r.querySelector('.su-seg'); seg.setAttribute('aria-label', title);
    var cur = function () { return window.A11y && A11y.fontSize ? A11y.fontSize() : 0; };
    ['보통', '큼', '아주 큼'].forEach(function (lb, i) {
      var b = el('button', cur() === i ? 'on' : '', lb); b.type = 'button';
      b.setAttribute('aria-pressed', cur() === i ? 'true' : 'false');
      b.onclick = function () {
        if (window.A11y && A11y.setFontSize) A11y.setFontSize(i);
        $$('button', seg).forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      };
      seg.appendChild(b);
    });
    return r;
  }
  function segRow(icon, title, sub, get, set) {
    var r = el('div', 'su-row col');
    r.innerHTML = '<div class="su-rhead"><span class="ic"></span><span class="t"><b></b><small></small></span></div><div class="su-seg" role="group"></div>';
    r.querySelector('.ic').textContent = icon;
    r.querySelector('b').textContent = title; r.querySelector('small').textContent = sub;
    var seg = r.querySelector('.su-seg'); seg.setAttribute('aria-label', title);
    var LVL = ['끔', '작게', '보통', '크게'];
    LVL.forEach(function (lb, i) {
      var b = el('button', get() === i ? 'on' : '', lb); b.type = 'button';
      b.setAttribute('aria-label', title + ' ' + lb); b.setAttribute('aria-pressed', get() === i ? 'true' : 'false');
      b.onclick = function () {
        set(i);
        $$('button', seg).forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      };
      seg.appendChild(b);
    });
    return r;
  }
  function setSound(on) {
    try {
      // SFX는 core.js 최상위 const라 window.SFX가 없다 — 예전엔 설정에서 소리를 꺼도 새로고침 전까지 계속 났다
      if (typeof SFX !== 'undefined' && SFX.isOn) { if (SFX.isOn() !== on) SFX.toggle(); if (on && SFX.select) SFX.select(); }
      else localStorage.setItem('sfx_on', on ? '1' : '0');
    } catch (e) {}
    // 화면에 있는 사운드 버튼 라벨도 같이 맞춘다
    $$('[id$="SndBtn"],#soundToggle').forEach(function (b) { b.textContent = on ? '🔊' : '🔇'; });
  }
  var vibSupported = function () { try { return window.Haptics ? Haptics.supported() : (typeof navigator.vibrate === 'function'); } catch (e) { return false; } };
  var vibOn = function () { try { return window.Haptics ? Haptics.on() : localStorage.getItem('uix_vib') !== 'false'; } catch (e) { return true; } };
  var setVib = function (v) { try { if (window.Haptics) Haptics.set(v); else localStorage.setItem('uix_vib', JSON.stringify(!!v)); } catch (e) {} };

  /* ---------------- generic modal ---------------- */
  var suModalSeq = 0, suSheetSeq = 0;
  function modal(o) {
    style();
    var layer = $('#suModal');
    if (!layer) { layer = el('div', 'su-layer mid'); layer.id = 'suModal'; document.body.appendChild(layer); }
    var seq = ++suModalSeq;
    var box = el('div', 'su-box');
    box.innerHTML = '<div class="su-h"><span>' + (o.icon || '⚙️') + '</span><span></span></div>' +
      '<div class="su-body"></div><div class="su-chips"></div><div class="su-acts"></div>';
    box.querySelector('.su-h span:last-child').textContent = o.title || '';
    var body = box.querySelector('.su-body');
    if (o.html) body.innerHTML = o.html; else if (o.sub) body.innerHTML = '<p>' + o.sub + '</p>'; else body.style.display = 'none';
    var chips = box.querySelector('.su-chips');
    (o.chips || []).forEach(function (c) {
      var s = el('span');
      s.innerHTML = '<b></b><i></i>';
      s.querySelector('b').textContent = c.label; s.querySelector('i').textContent = c.value;
      chips.appendChild(s);
    });
    if (!(o.chips || []).length) chips.style.display = 'none';
    var acts = box.querySelector('.su-acts');
    (o.actions || [{ label: '확인' }]).forEach(function (a, i) {
      var list = o.actions || [];
      var b = el('button', (a.pri || list.length === 1) ? 'pri' : '', a.label);
      b.type = 'button';
      b.onclick = function () { closeModal(); if (a.fn) a.fn(); };
      acts.appendChild(b);
    });
    layer.innerHTML = ''; layer.appendChild(box);
    requestAnimationFrame(function () { if (seq !== suModalSeq) return; layer.classList.add('show'); });
    return layer;
  }
  function closeModal() { suModalSeq++; var m = $('#suModal'); if (m) m.classList.remove('show'); }
  var modalOpen = function () { var m = $('#suModal'); return !!(m && m.classList.contains('show')); };

  /* ---------------- sheet ---------------- */
  var sheet = null, sheetBuilt = false;
  function buildSheet() {
    if (sheetBuilt) return sheet;
    style();
    sheet = el('div', 'su-layer'); sheet.id = 'suSheet';
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    document.body.appendChild(sheet);
    sheetBuilt = true;
    return sheet;
  }
  function switchRow(icon, title, sub, get, set, disabled) {
    var r = el('div', 'su-row');
    r.innerHTML = '<span class="ic"></span><span class="t"><b></b><small></small></span>';
    r.querySelector('.ic').textContent = icon;
    r.querySelector('b').textContent = title; r.querySelector('small').textContent = sub;
    var sw = el('button', 'su-sw' + (get() ? ' on' : ''));
    sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', title);
    sw.setAttribute('aria-checked', get() ? 'true' : 'false');
    if (disabled) sw.disabled = true;
    sw.innerHTML = '<i></i>';
    sw.onclick = function () { set(!get()); sw.classList.toggle('on', !!get()); sw.setAttribute('aria-checked', get() ? 'true' : 'false'); };
    r.appendChild(sw);
    return r;
  }
  function linkRow(icon, title, sub, fn, cls) {
    var r = el('button', 'su-row' + (cls ? ' ' + cls : '')); r.type = 'button';
    r.innerHTML = '<span class="ic"></span><span class="t"><b></b><small></small></span><span class="go">›</span>';
    r.querySelector('.ic').textContent = icon;
    r.querySelector('b').textContent = title; r.querySelector('small').textContent = sub;
    r.onclick = fn;
    return r;
  }
  function render() {
    var s = buildSheet();
    var box = el('div', 'su-box');
    box.innerHTML = '<div class="su-grab"></div><div class="su-h"><span>⚙️</span><span>설정</span></div>';
    box.appendChild(el('div', 'su-sec', '소리'));
    box.appendChild(segRow('🔊', '효과음', '착수·승리·버튼 소리', sfxLvGet, sfxLvSet));
    box.appendChild(segRow('🎵', '배경음악', '대국 중 은은한 음악', bgmLvGet, bgmLvSet));
    box.appendChild(switchRow('📳', '진동', vibSupported() ? '두거나 이길 때 짧게 떨려요' : '이 기기는 진동을 지원하지 않아요', vibOn, setVib, !vibSupported()));
    if (window.Haptics && Haptics.setSoft && vibSupported()) box.appendChild(switchRow('🪶', '진동 약하게', '진동을 짧고 가볍게', function () { return Haptics.isSoft(); }, function (v) { Haptics.setSoft(v); }, !vibOn()));
    box.appendChild(el('div', 'su-sec', '화면'));
    box.appendChild(switchRow('🔋', '배터리 절약 (30fps)', '기본은 초당 30장이에요. 끄면 초당 60장으로 더 부드럽게 그려요', function () { return window.FPS30 ? FPS30.on() : true; }, function (v) { if (window.FPS30) FPS30.set(v); }));
    box.appendChild(el('div', 'su-sec', '접근성'));
    box.appendChild(fsRow());
    box.appendChild(switchRow('🎨', '색약 친화 마커', '힌트·마지막 수·장기 말을 색과 모양으로 함께 표시', function () { return a11yGet('cb'); }, function (v) { a11ySet('cb', v); }));
    box.appendChild(switchRow('🔳', '고대비 보드', '판과 돌의 명암 대비를 높여요', function () { return a11yGet('hc'); }, function (v) { a11ySet('hc', v); }));
    box.appendChild(switchRow('✋', '왼손 모드', '원카드 칼퇴 버튼과 가로 화면 도구 줄을 왼쪽으로', function () { return a11yGet('lh'); }, function (v) { a11ySet('lh', v); }));
    box.appendChild(switchRow('🎞️', '모션 줄이기', '화면 흔들림·전환 애니메이션을 줄여요', function () { return a11yGet('motion'); }, function (v) { a11ySet('motion', v); }));
    if (window.I18N) box.appendChild(linkRow('🌐', '언어 · Language', langLabel(), function () { langModal(); }));
    box.appendChild(linkRow('🎁', '행운 상자 확률', '어떤 보상이 몇 %로 나오는지', function () { oddsModal(); }));
    var data = el('div', 'su-sec', '데이터 관리'); box.appendChild(data);
    if (!(window.Toss && window.Toss.inToss)) box.appendChild(linkRow('📦', '기록 옮기기', '백업 코드로 다른 기기에 옮겨요', function () { backupModal(); }));
    box.appendChild(linkRow('🧹', '기록 지우기', '코인·레이팅·출석·이어두기 기록을 모두 지워요', resetModal, 'danger'));
    var sec = el('div', 'su-sec', '안내 · 문의'); box.appendChild(sec);
    box.appendChild(linkRow('✉️', '고객문의', CONTACT, function () { contactModal(); }));
    box.appendChild(linkRow('📄', '이용약관', '게임 이용 조건', function () { policyModal('terms'); }));
    box.appendChild(linkRow('🔒', '개인정보처리방침', '어떤 정보를 어디에 저장하는지', function () { policyModal('privacy'); }));
    var note = el('p', 'su-note');
    note.textContent = '칼퇴 보드게임 v' + VERSION + ' · ' + (PLATFORM === 'toss' ? '앱인토스 미니앱' : (window.Toss && window.Toss.inToss ? '안드로이드 앱' : '웹 버전')) + ' · 하루에 모을 수 있는 행운 상자는 최대 5개예요.';
    box.appendChild(note);
    var c = el('button', 'su-close', '닫기'); c.type = 'button'; c.onclick = close; box.appendChild(c);
    s.innerHTML = ''; s.appendChild(box);
    var sseq = ++suSheetSeq;
    requestAnimationFrame(function () { if (sseq === suSheetSeq) s.classList.add('show'); });
  }
  function open() { render(); }
  function close() {
    // 위에 떠 있는 안내 창을 먼저 닫고, 없으면 설정 시트를 닫는다. 한 번에 한 겹만.
    if (modalOpen()) { closeModal(); return; }
    suSheetSeq++;
    if (sheet) sheet.classList.remove('show');
  }
  function isOpen() {
    var s = $('#suSheet'); if (s && s.classList.contains('show')) return true;
    return modalOpen();
  }

  /* ---------------- language (i18n.js) ---------------- */
  var LANG_NAMES = { ko: '한국어', en: 'English', ja: '日本語', zh: '繁體中文' };
  function langLabel() {
    var I = window.I18N, name = LANG_NAMES[I.lang] || '한국어';
    return I.mode === 'auto' ? '기기 언어 따르기 · ' + name : name;
  }
  function langModal() {
    var I = window.I18N;
    var mark = function (m) { return I.mode === m ? ' ✓' : ''; };
    modal({
      icon: '🌐', title: '언어 · Language',
      actions: [
        { label: '한국어' + mark('ko'), pri: I.mode === 'ko', fn: function () { I.set('ko'); } },
        { label: 'English' + mark('en'), pri: I.mode === 'en', fn: function () { I.set('en'); } },
        { label: '日本語' + mark('ja'), pri: I.mode === 'ja', fn: function () { I.set('ja'); } },
        { label: '繁體中文' + mark('zh'), pri: I.mode === 'zh', fn: function () { I.set('zh'); } },
        { label: '기기 언어 따르기' + mark('auto'), pri: I.mode === 'auto', fn: function () { I.set('auto'); } }
      ]
    });
  }

  /* ---------------- odds ---------------- */
  function oddsModal() {
    var rows = oddsRows();
    modal({
      icon: '🎁', title: '행운 상자 확률',
      html: '<p>상자를 하나 열 때 아래 확률로 결과가 정해져요. 가중치 합이 100이라 표의 숫자가 곧 확률(%)이에요.</p>',
      chips: rows.map(function (r) { return { label: r.rar + ' · ' + r.prize, value: r.pct + '%' }; }),
      actions: [{ label: '확인' }]
    });
  }

  /* ---------------- contact / policy ---------------- */
  function contactModal() {
    modal({
      icon: '✉️', title: '고객문의',
      html: '<p>게임을 하다가 생긴 문제, 오류 제보, 건의는 아래 메일로 보내 주세요. 보통 2영업일 안에 답장드려요.</p>' +
        '<p><b>' + CONTACT + '</b></p><p>메일 앱이 열리지 않으면 주소를 복사해 보내 주세요.</p>',
      actions: [
        { label: '메일 쓰기', pri: true, fn: function () { try { location.href = 'mailto:' + CONTACT + '?subject=' + encodeURIComponent('[칼퇴 보드게임] 문의'); } catch (e) {} } },
        { label: '주소 복사', fn: function () { copy(CONTACT); } },
        { label: '닫기' }
      ]
    });
  }
  function copy(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { toast('복사했어요'); }, function () { toast(text); }); return; }
    } catch (e) {}
    toast(text);
  }
  var POLICY = {
    terms: {
      title: '이용약관',
      html: '<p>시행일 2026년 11월 20일 · 제공자 김정환</p>' +
        '<h4>1. 서비스</h4><p>칼퇴 보드게임(이하 "게임")은 오목·장기·바둑·체스·원카드 보드게임을 ' + (PLATFORM === 'toss' ? '앱인토스 미니앱으로' : '앱과 웹으로') + ' 무료 제공합니다.</p>' +
        '<h4>2. 게임 재화</h4><ol><li>코인·레이팅·출석 기록은 게임 안에서만 쓰는 재화이며 현금으로 환전하거나 다른 사람에게 양도할 수 없습니다.</li><li>광고 시청 보상은 광고를 끝까지 본 경우에만 지급됩니다.</li></ol>' +
        '<h4>3. 이용자의 의무</h4><p>비정상적인 방법으로 기록을 조작하거나 다른 이용자의 이용을 방해하는 행위는 제한될 수 있습니다.</p>' +
        '<h4>4. 서비스 변경·중단</h4><p>점검, 정책 변경, 플랫폼 사정으로 서비스 내용이 바뀌거나 중단될 수 있으며, 중요한 변경은 앱 안에서 알립니다.</p>' +
        '<h4>5. 문의</h4><p>' + CONTACT + '</p>'
    },
    privacy: {
      title: '개인정보처리방침',
      html: '<p>시행일 2026년 11월 20일 · 제공자 김정환</p>' +
        '<h4>1. 수집하는 정보</h4><p>게임은 회원가입·로그인 없이 이용할 수 있으며, 이름·전화번호·이메일 같은 개인정보를 직접 수집하지 않습니다.</p>' +
        '<h4>2. 기기에 저장되는 정보</h4><p>코인·레이팅·출석·이어두기 기록·설정값은 기기 저장소에만 저장됩니다(' + (PLATFORM === 'toss' ? '토스가 제공하는 앱 저장소' : '앱·브라우저 저장소') + '). 개발자 서버로 전송하지 않습니다.</p>' +
        '<h4>3. 광고</h4>' + (PLATFORM === 'toss'
          ? '<p>광고는 토스 인앱광고로 제공되며, 광고 처리에 필요한 정보는 토스(비바리퍼블리카)의 정책을 따릅니다.</p>'
          : '<p>앱의 광고는 Google AdMob으로 제공됩니다. 광고를 보여 주고 성과를 측정하기 위해 광고 ID 같은 기기 정보가 Google에 전달될 수 있으며, 이 정보는 Google의 개인정보처리방침을 따릅니다. 기기 설정에서 광고 ID를 재설정하거나 맞춤 광고를 끌 수 있습니다. 브라우저에서 여는 웹 버전에는 광고가 없습니다.</p>') +
        '<h4>4. 친구 대국 링크</h4><p>친구에게 보내는 링크에는 대국 수순과 임의로 만든 초대 코드만 담기고, 이름·연락처 등 개인을 알아볼 수 있는 정보는 포함되지 않습니다.</p>' +
        '<h4>5. 보관·삭제</h4><p>저장 정보는 앱을 삭제하거나 설정 → 기록 지우기를 누르면 함께 지워집니다. 삭제 요청과 문의는 아래 메일로 받습니다.</p>' +
        '<h4>6. 문의</h4><p>' + CONTACT + '</p>'
    }
  };
  function policyModal(kind) {
    var p = POLICY[kind] || POLICY.terms;
    modal({
      icon: kind === 'privacy' ? '🔒' : '📄', title: p.title, html: p.html,
      actions: [{ label: '닫기' }]
    });
  }

  /* ---------------- exit confirmation (B1) ---------------- */
  function exitNow() {
    try { if (window.Resume && Resume.touch) Resume.touch(); } catch (e) {}
    try { if (window.Meta && Meta.save) Meta.save(); } catch (e) {}
    setTimeout(function () {
      // 토스: SDK 의 화면 닫기로 미니앱을 끝낸다 (history.back 만으로는 홈으로 돌아가기만 할 수 있다)
      var t = window.Toss;
      if (window.PLATFORM === 'toss' && t && typeof t.exit === 'function') {
        Promise.resolve(t.exit()).then(function (ok) { if (!ok) { try { history.back(); } catch (e) {} } }, function () { try { history.back(); } catch (e) {} });
        return;
      }
      try { if (window.PLATFORM !== 'toss' && window.close) window.close(); } catch (e) {}
      try { history.back(); } catch (e) {}
    }, 50);
  }
  function confirmExit() {
    modal({
      icon: '👋', title: '게임을 종료할까요?',
      html: '<p>지금 나가도 진행 중인 대국은 홈 화면의 <b>이어서 두기</b>로 다시 이어서 둘 수 있어요.</p>',
      actions: [
        { label: '계속 하기', pri: true },
        { label: '종료하기', fn: exitNow }
      ]
    });
  }

  /* ---------------- 기록 지우기 (초기화) ----------------
     앱이 기기에 남기는 기록을 한 번에 비우고 처음 상태로 되돌린다.
     - core.js 의 Store 는 'minigames_v1_' 접두사를 쓴다(코인·레이팅·출석·이어두기·회사 생활 앨범·상자·기록).
     - 테마·설정류는 접두사 없이 저장된다(omok_theme, sfx_on, uix_vib, gq_mode, app_lang …).
     - 설정 화면은 홈 화면에서도 열리므로 core.js/Store 없이 동작해야 한다.
     - 토스 앱 저장소(Store)는 지우기 API 대신 'null' 문자열로 덮어 둔다. Store.get 은 JSON.parse('null') → null 로 읽어 없는 키와 같게 다룬다. */
  var STORE_PREFIX = 'minigames_v1_';
  var PLAIN_KEYS = ['sfx_on', 'uix_vib', 'gq_mode', 'app_lang', 'uno_rules', 'sfx_vol', 'bgm_vol'];
  function isRecordKey(k) {
    if (!k) return false;
    if (k.indexOf(STORE_PREFIX) === 0) return true;
    if (PLAIN_KEYS.indexOf(k) >= 0) return true;
    if (k.indexOf('uix_') === 0) return true;
    // kaltoe_(오늘의 목표·난이도 코치·빠른 대국)·office_·coach_tut_ 도 기록이라 지우기·옮기기에 같이 들어가요
    return /^(omok|othello|janggi|baduk|chess|uno|app|kaltoe|office|coach_tut)_/.test(k);
  }
  function storedKeys() {
    var keys = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (isRecordKey(k)) keys.push(k); } } catch (e) {}
    // 토스 저장소에만 남아 있고 이 기기 localStorage 에는 없는 키(예: 다른 기기에서 이어서 플레이)도 지운다.
    ['app_wallet'].concat(['omok', 'othello', 'janggi', 'baduk', 'chess', 'uno'].map(function (id) { return id + '_meta'; })).forEach(function (k) {
      var f = STORE_PREFIX + k; if (keys.indexOf(f) < 0) keys.push(f);
    });
    return keys;
  }
  function clearRecords() {
    var keys = storedKeys();
    keys.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    // 토스 앱 저장소에는 Store 접두사가 붙은 키만 들어간다. 삭제 API 대신 'null'로 덮어 둔다.
    // (웹·브라우저 빌드는 localStorage 만 쓰므로 위에서 지운 것으로 끝난다.)
    var t = window.Toss;
    if (t && t.inToss && t.storage && t.storage.set) keys.forEach(function (k) {
      if (k.indexOf(STORE_PREFIX) === 0) { try { t.storage.set(k, 'null'); } catch (e) {} }
    });
  }
  /* ---------------- 기록 옮기기(백업 코드) — 웹·구글 플레이판 전용 ----------------
     토스 앱 안의 기록은 토스 계정을 따라가므로 이 메뉴가 필요 없어요.
     코드 = "KALTOE1." + base64(JSON{v,k:{키:값}}) + "." + 체크섬. 이 기기 localStorage 의 기록 키만 담아요. */
  function b64e(str) { return btoa(unescape(encodeURIComponent(str))); }
  function b64d(str) { return decodeURIComponent(escape(atob(str))); }
  function sum(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h.toString(36); }
  function backupCode() {
    var o = { v: 1, at: Date.now(), k: {} };
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (isRecordKey(k) && !/~[bx]$/.test(k)) o.k[k] = localStorage.getItem(k); } } catch (e) {}
    var body = b64e(JSON.stringify(o));
    return 'KALTOE1.' + body + '.' + sum(body);
  }
  function readBackup(code) {
    var m = /^KALTOE1\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)$/.exec(String(code || '').replace(/\s+/g, ''));
    if (!m || sum(m[1]) !== m[2]) return null;
    try { var o = JSON.parse(b64d(m[1])); return o && o.v === 1 && o.k && typeof o.k === 'object' ? o : null; } catch (e) { return null; }
  }
  function backupModal() {
    var code = backupCode();
    modal({
      icon: '📦', title: '기록 옮기기',
      html: '<p>다른 기기나 브라우저로 기록을 옮길 수 있어요. 아래 코드를 복사해 두었다가 새 기기에서 「코드 붙여넣기」를 누르세요.</p>' +
        '<textarea id="suBkCode" readonly rows="4" style="width:100%;box-sizing:border-box;font:12px/1.35 ui-monospace,monospace;border-radius:10px;padding:8px;resize:none"></textarea>' +
        '<p style="opacity:.7;font-size:12px">코드를 다른 사람에게 주면 그 사람이 내 기록을 그대로 갖게 돼요.</p>',
      actions: [
        { label: '닫기' },
        { label: '코드 붙여넣기', fn: restoreModal },
        { label: '코드 복사', pri: true, fn: function () {
          var done = function () { toast('백업 코드를 복사했어요'); };
          try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(done, function () { toast('복사가 막혀 있어요. 코드를 길게 눌러 복사해 주세요.'); backupModal(); }); return; } } catch (e) {}
          toast('복사가 막혀 있어요. 코드를 길게 눌러 복사해 주세요.'); backupModal();
        } }
      ]
    });
    var ta = document.getElementById('suBkCode'); if (ta) { ta.value = code; ta.onclick = function () { ta.select(); }; }
  }
  function restoreModal() {
    modal({
      icon: '📥', title: '코드 붙여넣기',
      html: '<p>다른 기기에서 복사한 백업 코드를 붙여 넣으세요.</p><p style="color:#f0b45a">지금 이 기기의 기록은 코드의 기록으로 바뀌어요.</p>' +
        '<textarea id="suBkIn" rows="4" placeholder="KALTOE1. 로 시작하는 코드" style="width:100%;box-sizing:border-box;font:12px/1.35 ui-monospace,monospace;border-radius:10px;padding:8px;resize:none"></textarea>',
      actions: [
        { label: '취소' },
        { label: '불러오기', pri: true, fn: function () {} }
      ]
    });
    var ta = document.getElementById('suBkIn');
    var btn = document.querySelector('#suModal .su-acts button.pri');
    if (btn && ta) btn.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      var o = readBackup(ta.value);
      if (!o) { toast('코드가 맞지 않아요. 처음부터 끝까지 다 붙여 넣었는지 확인해 주세요.'); return; }
      closeModal();
      clearRecords();
      Object.keys(o.k).forEach(function (k) { if (isRecordKey(k)) { try { localStorage.setItem(k, o.k[k]); } catch (er) {} } });
      toast('기록을 불러왔어요. 다시 시작해요.');
      setTimeout(function () { try { location.reload(); } catch (er) {} }, 700);
    };
  }
  function doReset() {
    clearRecords();
    toast('기록을 지웠어요. 처음부터 다시 시작해요.');
    setTimeout(function () { try { location.reload(); } catch (e) {} }, 700);
  }
  function resetModal() {
    modal({
      icon: '🧹', title: '기록을 지울까요?',
      html: '<p>코인·레이팅·출석·이어두기 기록, 회사 생활 앨범(장면·엔딩), 행운 상자, 테마가 모두 사라지고 처음 상태로 돌아가요.</p>' +
        '<p>기록은 이 기기에만 저장되므로 되돌릴 수 없어요. 토스 리더보드에 이미 올라간 점수는 남아요.</p>',
      actions: [
        { label: '취소' },
        { label: '계속', pri: true, fn: resetConfirm }
      ]
    });
  }
  function resetConfirm() {
    modal({
      icon: '⚠️', title: '정말 모두 지울까요?',
      html: '<p>한 번 더 확인할게요. 지금 누르면 바로 지워지고 되돌릴 수 없어요.</p>',
      actions: [
        { label: '취소', pri: true },
        { label: '모두 지우기', fn: doReset }
      ]
    });
  }

  /* ---------------- gear entry points ---------------- */
  function gearButton(cls) {
    var b = el('button', 'su-gear ' + (cls || ''));
    b.type = 'button'; b.setAttribute('aria-label', '설정'); b.title = '설정';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M19.4 13.5a7.6 7.6 0 0 0 .1-3l2-1.6-2-3.5-2.5 1a7 7 0 0 0-2.6-1.5L14 2h-4l-.4 2.9a7 7 0 0 0-2.6 1.5l-2.5-1-2 3.5 2 1.6a7.6 7.6 0 0 0 .1 3l-2 1.6 2 3.5 2.5-1a7 7 0 0 0 2.6 1.5L10 22h4l.4-2.9a7 7 0 0 0 2.6-1.5l2.5 1 2-3.5-2-1.6zM12 15.2A3.2 3.2 0 1 1 12 8.8a3.2 3.2 0 0 1 0 6.4z"/></svg>';
    b.onclick = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } open(); };
    return b;
  }
  function mount() {
    style();
    var hh = $('.hh');
    if (hh && !$('.su-gear', hh)) hh.appendChild(gearButton('su-gear-home'));
    $$('.setupmodal, #setup').forEach(function (m) {
      if (!$('.su-gear', m)) m.appendChild(gearButton('su-gear-setup'));
    });
  }
  function homeBack() {
    var sc = document.getElementById('hScore'); if (sc) { sc.classList.remove('show'); setTimeout(function () { sc.remove(); }, 180); return true; }
    if (window.Quick && Quick.closeTop && Quick.closeTop()) return true;
    var sheet = document.getElementById('ofSheet');
    if (sheet && sheet.classList.contains('show') && window.Office && Office.closeTop()) return true;
    if (isOpen()) { close(); return true; }
    confirmExit(); return true;
  }

  // 토스 내비 뒤로가기와 안드로이드 하드웨어 뒤로가기(WebView history)가 같은 한 겹을 닫게 한다.
  // 화면이 한 겹 깊어지면 history 를 쌓고, 얕아지면 그 칸만 뺀다.
  function installNav() {
    if (window.__kaltoeNavOn) return;
    window.__kaltoeNavOn = true;
    document.documentElement.classList.add(PLATFORM === 'toss' ? 'platform-toss' : 'platform-web');
    if (!window.__kaltoeOnBack) window.__kaltoeOnBack = homeBack;
    var stack = 0, lock = false, queued = false;
    function shown(id) {
      var el = document.getElementById(id);
      return !!(el && el.classList.contains('show') && !ancestorHidden(el));
    }
    function ancestorHidden(el) {
      for (var n = el; n && n !== document.body; n = n.parentElement) {
        if (n.classList.contains('hidden')) return true;
        if (n.style && n.style.display === 'none') return true;
        try { if (getComputedStyle(n).display === 'none') return true; } catch (e) { return true; }
      }
      return false;
    }
    function tutorialOpen() {
      var nodes = document.querySelectorAll('.unotut.show');
      for (var i = 0; i < nodes.length; i++) if (!ancestorHidden(nodes[i])) return true;
      return false;
    }
    function subOpen() {
      var ids = ['diffBox', 'stageBox', 'trainBox', 'omokDiff', 'janggiDiff', 'badukDiff', 'othelloDiff'];   // 사다리(*Stages)는 모드 화면의 일부
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (!el || ancestorHidden(el)) continue;
        if (el.classList.contains('hidden')) continue;
        if (el.classList.contains('show') || el.classList.contains('subpanel') || /Stages$|Diff$/.test(el.id)) {
          try { if (getComputedStyle(el).display === 'none') continue; } catch (e) { continue; }
          return true;
        }
      }
      return false;
    }
    function inGame() {
      var id = window.GAME_ID;
      if (!id || id === 'home') return false;
      var el = document.getElementById(id === 'chess' ? 'setup' : id + 'Setup');
      if (!el) return false;
      return el.classList.contains('hidden') || el.style.display === 'none';
    }
    function depth() {
      var n = 0;
      if (document.body.classList.contains('tg-reviewing')) n++;
      if (shown('suModal')) n++;
      if (shown('suSheet')) n++;
      if (shown('tgScene')) n++;
      if (shown('tgModal')) n++;
      if (shown('tgSheet')) n++;
      if (document.body.classList.contains('uix-res-on')) n++;
      if (shown('uixSheet')) n++;
      if (shown('promo')) n++;
      if (shown('ofSheet')) n++;
      if (shown('ofCut')) n++;
      if (document.getElementById('kcOverlay')) n++;                      // 사원증 카드
      if (shown('hScore')) n++;                                           // 홈 종합 점수
      if (window.Quick && Quick.anyOpen && Quick.anyOpen()) n++;          // 빠른 한판 팝업·결과·시트
      if (tutorialOpen()) n++;
      if (subOpen()) n++;
      else if (inGame() && !tutorialOpen()) n++;
      return n;
    }
    window.__kaltoeDepth = depth;
    function sync() {
      if (lock) return;
      var d = depth();
      if (d === stack) return;
      if (d > stack) {
        while (stack < d) {
          stack++;
          lock = true;
          try { history.pushState({ kb: stack }, ''); } catch (e) {}
          lock = false;
        }
        return;
      }
      stack--;
      lock = true;
      try { history.back(); } catch (e) { lock = false; }
    }
    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; sync(); });
    }
    window.addEventListener('popstate', function () {
      if (lock) { lock = false; schedule(); return; }
      if (depth() <= 0) { stack = 0; return; }
      lock = true;
      try { if (window.__kaltoeOnBack) window.__kaltoeOnBack(); } catch (e) {}
      stack = depth();
      lock = false;
    });
    window.__kaltoeStack = function () { return stack; };   // 홈 복귀 때 쌓인 칸 수만큼 한 번에 돌아간다 (NAV_JS)
    try { history.replaceState({ kb: 0 }, ''); } catch (e) {}
    var mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var t = recs[i].target;
        if (!t || t.nodeType !== 1) continue;
        if (t === document.body) { schedule(); return; }
        var id = t.id || '';
        if (/Setup$|^setup$|Diff$|Stages$|Box$|Scene$|Modal$|Sheet$|promo|Tutorial/.test(id)) { schedule(); return; }
        var c = t.classList;
        if (c && (c.contains('show') || c.contains('hidden') || c.contains('subpanel') || c.contains('unotut') || c.contains('su-layer') || c.contains('tg-modal') || c.contains('tg-sheet') || c.contains('uix-sheet') || c.contains('uix-result'))) { schedule(); return; }
      }
    });
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    setTimeout(schedule, 60);
    setTimeout(schedule, 900);
  }

  function boot() {
    mount();
    setTimeout(mount, 700);          // 늦게 그려지는 모드 화면 대비
    // 홈 화면(합본)은 meta.js 가 없으니 여기서 뒤로가기를 잡는다 (B1)
    try {
      var t = window.Toss;
      if (t && t.onBack && !window.Meta) t.onBack(homeBack);
    } catch (e) {}
    installNav();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.SettingsUI = { open: open, close: close, isOpen: isOpen, confirmExit: confirmExit, oddsModal: oddsModal, policy: policyModal, contact: contactModal, toast: toast, mount: mount, odds: oddsRows, reset: resetModal, CONTACT: CONTACT };
})();
