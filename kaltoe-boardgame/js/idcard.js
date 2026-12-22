/* ===== 칼퇴 보드게임 — 승진 사원증 · 명패 공유 카드 (1080×1350) =====
   · 대국 승리(결과 카드) · 직급 승진(인사 발령) · 언제든(명함첩) 한 장으로 남긴다.
   · 카드에는 직급 명패, 성명, AI 대국 전적·승률, 최고 연승, 레이팅, 발급일이 들어간다.
   · 저장(그림 내려받기 / 길게 눌러 저장)과 링크 복사를 한 화면에서 한다.
   값은 합본 지갑(app_wallet)의 growth·rec 한 곳에서만 읽는다 — 게임마다 따로 세지 않는다. */
(function () {
  'use strict';
  if (window.KaltoeCard) return;

  var W = 1080, H = 1350;
  var TITLES = ['인턴', '사원', '주임', '대리', '과장', '차장', '부장', '이사', '상무', '전무', '사장'];
  var GOLD = ['#ffeab4', '#e7bd63', '#a5771f'];
  var bank = null;                                  // 열려 있는 카드 화면

  function T(s) { try { return window.I18N ? I18N.t(s) : s; } catch (e) { return s; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]; }); }
  function data() { try { return (window.Meta && Meta.data) || {}; } catch (e) { return {}; } }
  function growth() { var d = data(); return d.growth || {}; }
  function deskPlaced() {
    var ds = growth().desk || {}, p = ds.placed || {};
    return Array.isArray(p) ? p : Object.keys(p).filter(function (k) { return p[k]; });
  }
  function careerStage() { return Math.max(0, Math.min(10, growth().career || 0)); }
  function careerTitle() {
    var g = growth();
    return g.title || TITLES[careerStage()] || TITLES[0];
  }
  function nick() { var n = growth().nick; return n && String(n).trim() ? String(n).trim() : T('신입'); }
  function rec() {
    var r = data().rec || {};
    var w = Math.max(0, r.w | 0), l = Math.max(0, r.l | 0), d = Math.max(0, r.d | 0);
    var n = w + l + d;
    return { w: w, l: l, d: d, n: n, rate: n ? Math.round(w / n * 100) : 0 };
  }
  function bestStreak() {
    try { return Math.max(0, Math.max.apply(null, [0].concat(Object.values(data().cpu.best || {}).map(Number)))); } catch (e) { return 0; }
  }
  function rating() {
    try { var r = data().prog && data().prog.r; return r ? Math.round(r) : 0; } catch (e) { return 0; }
  }
  function kstDate() {
    var t = new Date(Date.now() + 9 * 3600e3);
    return t.getUTCFullYear() + '.' + String(t.getUTCMonth() + 1).padStart(2, '0') + '.' + String(t.getUTCDate()).padStart(2, '0');
  }
  function serial() {
    var r = rec(), n = (r.w * 37 + r.l * 11 + careerStage() * 53 + 1043) % 9000;
    return 'JAM-' + String(1000 + n);
  }

  /* ---------- 그리기 도우미 ---------- */
  function F(size, weight) { return (weight || 900) + ' ' + size + 'px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'; }
  function rr(x, l, t, w, h, r) {
    x.beginPath();
    x.moveTo(l + r, t);
    x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
    x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r);
    x.closePath();
  }
  function fitSize(x, s, size, weight, maxW) {
    var sz = size;
    x.font = F(sz, weight);
    if (maxW) while (sz > 12 && x.measureText(s).width > maxW) { sz -= 2; x.font = F(sz, weight); }
    return sz;
  }
  function text(x, s, px, py, size, weight, fill, align, maxW) {
    var sz = fitSize(x, s, size, weight, maxW);
    x.fillStyle = fill; x.textAlign = align || 'center';
    x.fillText(s, px, py);
    return sz;
  }
  function goldFill(x, top, bottom) {
    var g = x.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, GOLD[0]); g.addColorStop(.45, GOLD[1]); g.addColorStop(1, GOLD[2]);
    return g;
  }
  /* 사원증 사진: 홈 사원증과 같은 복셀 캐릭터를 2D 스틸로 그린다 */
  function portrait(rank) {
    var cv = document.createElement('canvas');
    cv.width = 280; cv.height = 340;
    try { if (window.Cast3D) Cast3D.draw2d(cv, Math.max(1, Math.min(10, rank || 1)), { decor: deskPlaced() }); } catch (e) {}
    return cv;
  }

  /* ---------- 카드 한 장 ---------- */
  function draw(o) {
    o = o || {};
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    var kind = o.kind || 'card';
    var stage = careerStage();
    var title = o.title || careerTitle();
    var name = nick();
    var worn = window.Collection && Collection.worn ? Collection.worn() : null;
    var r = rec();

    // 배경
    var bg = x.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#261b0f'); bg.addColorStop(.46, '#17100a'); bg.addColorStop(1, '#0a0705');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    var gl = x.createRadialGradient(W / 2, 260, 30, W / 2, 260, 700);
    gl.addColorStop(0, 'rgba(240,207,122,.20)'); gl.addColorStop(1, 'rgba(240,207,122,0)');
    x.fillStyle = gl; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(240,207,122,.045)'; x.lineWidth = 2;
    for (var gx = 0; gx < W; gx += 60) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (var gy = 0; gy < H; gy += 60) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    // 이중 테두리
    x.strokeStyle = 'rgba(240,207,122,.62)'; x.lineWidth = 6; rr(x, 34, 34, W - 68, H - 68, 30); x.stroke();
    x.strokeStyle = 'rgba(240,207,122,.20)'; x.lineWidth = 2; rr(x, 56, 56, W - 112, H - 112, 24); x.stroke();

    // 머리글
    text(x, 'B O A R D   G A M E   C O .', W / 2, 144, 26, 800, '#c39a3e');
    var kicker = o.kicker || (kind === 'promote' ? '인 사 발 령' : kind === 'win' ? '오늘의 대국' : '사 원 증');
    text(x, T(kicker), W / 2, 206, 30, 900, '#f0cf7a');

    // 큰 제목 — 직급(승진) 또는 결과 한마디 (긴 글자는 폭에 맞춰 줄인다)
    var big = T(o.big || (kind === 'promote' ? title : '칼퇴 성공'));
    text(x, big, W / 2, 372, 150, 900, goldFill(x, 200, 400), 'center', W - 220);
    var sub = o.sub || (kind === 'promote' ? '승진을 축하합니다' : kind === 'win' ? '오늘은 내가 먼저 들어갑니다' : '보드게임 주식회사');
    text(x, T(sub), W / 2, 440, 32, 700, '#dbcdaa', 'center', W - 200);

    // 사원증 판
    var py = 492, ph = 468;
    x.fillStyle = goldFill(x, py, py + ph);
    rr(x, 78, py, W - 156, ph, 32); x.fill();
    x.fillStyle = 'rgba(0,0,0,.10)';
    rr(x, 92, py + 14, W - 184, ph - 28, 24); x.fill();
    text(x, T('보 드 게 임   주 식 회 사   ·   사 원 증'), W / 2, py + 50, 23, 800, '#4a2f06');

    // 사진 + 이름
    var phX = 124, phY = py + 82, phW = 268, phH = 330;
    x.fillStyle = '#f4ecdb'; rr(x, phX, phY, phW, phH, 18); x.fill();
    var pc = portrait(kind === 'promote' ? stage + 1 : stage);
    try { x.drawImage(pc, 0, 0, pc.width, pc.height, phX + 10, phY + 8, phW - 20, phH - 16); } catch (e) {}
    x.strokeStyle = 'rgba(74,47,6,.28)'; x.lineWidth = 3; rr(x, phX, phY, phW, phH, 18); x.stroke();
    text(x, name, phX + phW / 2, phY + phH + 42, 32, 900, '#3b2405', 'center', phW + 40);

    // 적힌 칸
    var fx = 446, fw = W - 78 - 34 - fx, rowY = py + 92, rowH = 66;
    var rows = [
      [T('성명'), T(name) + (worn ? '  ' + worn.ic + ' ' + T(worn.name) : '')],
      [T('직급'), T(title)],
      [T('소속'), T('보드게임 주식회사')],
      [T('사번'), serial()],
      [T('발급일'), kstDate()]
    ];
    rows.forEach(function (row, i) {
      var y = rowY + i * rowH;
      text(x, row[0], fx, y, 21, 800, 'rgba(59,36,5,.62)', 'left');
      text(x, row[1], fx, y + 34, 30, 900, '#3b2405', 'left', fw);
      if (i < rows.length - 1) {
        x.strokeStyle = 'rgba(59,36,5,.16)'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(fx, y + 46); x.lineTo(fx + fw, y + 46); x.stroke();
      }
    });

    // 명패 — 직급을 가운데에 새기고 오른쪽에 작은 「명패」 표시
    var by = 1002, bh = 104;
    x.fillStyle = goldFill(x, by, by + bh);
    rr(x, 150, by, W - 300, bh, 16); x.fill();
    x.strokeStyle = 'rgba(74,47,6,.35)'; x.lineWidth = 3; rr(x, 162, by + 12, W - 324, bh - 24, 10); x.stroke();
    text(x, T(title), W / 2, by + 70, 54, 900, '#3b2405', 'center', 600);
    text(x, T('명 패'), 196, by + 64, 22, 800, 'rgba(59,36,5,.55)', 'left');

    // 전적·승률
    var sy = 1150, cells = [
      [T('전적'), r.n ? T(r.w + '승 ' + r.l + '패' + (r.d ? ' ' + r.d + '무' : '')) : T('첫 판을 기다리는 중')],
      [T('승률'), r.n ? r.rate + '%' : '—'],
      [T('최고 연승'), bestStreak() ? T(bestStreak() + '연승') : '—'],
      [T('레이팅'), rating() ? rating().toLocaleString() : '—']
    ];
    cells.forEach(function (c, i) {
      var cx = 150 + (W - 300) * (i + .5) / 4;
      text(x, c[0], cx, sy, 20, 800, '#9d8f74');
      text(x, c[1], cx, sy + 46, c[1].length > 11 ? 22 : 32, 900, '#f3e6c6', 'center', (W - 300) / 4 - 12);
    });
    // 연속 출석(일일 퍼즐 스트릭) 배지 · 칭호 — 3·7·14·30일 달성 보상
    var pz = growth().puzzle || {}, bgd = pz.badges || {};
    var bGot = ((window.Meta && Meta.STREAK_BADGES) || []).filter(function (b) { return bgd[b.id]; });
    var rowY = 1222;
    if (pz.title || bGot.length) {
      var bparts = [];
      if (pz.title) bparts.push('🏆 ' + T('칭호') + ' ' + T(pz.title));
      bGot.forEach(function (b) { bparts.push(b.ic + ' ' + T(b.name)); });
      text(x, T('연속 출석'), 150, rowY, 19, 800, '#9d8f74', 'left');
      text(x, bparts.join('  ·  '), 238, rowY, 23, 900, '#ffe39a', 'left', W - 300 - 96);
      rowY += 24;
    }
    // 내 책상에 배치한 소품 — 홈에서 코인으로 산 3D 소품 이름을 사원증에도 새긴다
    var DESK = (window.Cast3D && Cast3D.DESK) || [], dPlaced = deskPlaced();
    var placedItems = DESK.filter(function (it) { return dPlaced.indexOf(it.id) >= 0; });
    if (placedItems.length) {
      text(x, T('내 책상'), 150, rowY, 19, 800, '#9d8f74', 'left');
      var dparts = placedItems.slice(0, 4).map(function (it) { return it.ic + ' ' + T(it.name); });
      if (placedItems.length > 4) dparts.push('+' + (placedItems.length - 4));
      text(x, dparts.join('  ·  '), 238, rowY, 22, 900, '#ffe39a', 'left', W - 300 - 96);
      rowY += 24;
    }
    // 아래 구분선 하나만 — 승률은 숫자로 이미 보인다
    var barY = 1254, barW = W - 300;
    x.strokeStyle = 'rgba(240,207,122,.22)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(150, barY); x.lineTo(150 + barW, barY); x.stroke();

    text(x, T(window.PLATFORM === 'toss' ? '칼퇴 보드게임 · 토스에서 「칼퇴 보드게임」' : '칼퇴 보드게임 · 구글 플레이에서 「칼퇴 보드게임」'), W / 2, 1286, 24, 800, 'rgba(240,207,122,.8)', 'center', W - 200);
    return cv.toDataURL('image/png');
  }

  /* ---------- 링크 · 저장 ---------- */
  function link() {
    if (window.APP_PLATFORM === 'toss') return 'intoss://' + (window.APP_NAME || 'kaltoe-boardgame');
    try {
      var p = location.pathname;
      if (/\/(omok|othello|janggi|baduk|chess|uno)\/index\.html$/.test(p)) return new URL('../', location.href).toString();
      var u = new URL(location.href); u.search = ''; u.hash = '';
      return u.toString();
    } catch (e) { return location.href; }
  }
  function shareText(o) {
    var kind = (o && o.kind) || 'card';
    var head = nick() + ' · ' + T(o && o.title ? o.title : careerTitle());
    var line = kind === 'promote' ? ' ' + T('승진') + ' 🎉'
      : kind === 'win' ? ' ' + T('칼퇴 성공') + ' 🏃'
      : ' ' + T('명패') + ' 🏅';
    var r = rec();
    var tail = r.n ? '\n' + T('AI 대국 ' + r.w + '승 ' + r.l + '패 · 승률 ' + r.rate + '%') : '';
    return head + line + tail + '\n' + T('칼퇴 보드게임') + ' — ' + link();
  }
  function copy(text) {
    return new Promise(function (resolve) {
      var done = function (ok) { resolve(!!ok); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); }); return; }
      } catch (e) {}
      done(fallback(text));
      function fallback(t) {
        try {
          var a = document.createElement('textarea');
          a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
          document.body.appendChild(a); a.select(); var ok = document.execCommand('copy'); a.remove(); return ok;
        } catch (e) { return false; }
      }
    });
  }
  function save(url, name) {
    try {
      var a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      toast(T('그림을 저장했어요 · 안 되면 그림을 길게 눌러 저장해 주세요'), 3000);
    } catch (e) { toast(T('그림을 길게 눌러 저장해 주세요')); }
  }
  function toast(msg, ms) { try { if (window.Meta) Meta.toast(msg, ms); } catch (e) {} }

  /* ---------- 화면 ---------- */
  function close() {
    if (!bank) return;
    var b = bank; bank = null;
    b.classList.remove('show');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 220);
  }

  function open(o) {
    o = o || {};
    close();
    var url;
    try { url = draw(o); } catch (e) { console.warn('[idcard] draw', e); toast(T('카드를 만들지 못했어요')); return null; }
    var box = document.createElement('div');
    box.className = 'kc-ov';
    box.id = 'kcOverlay';
    box.innerHTML =
      '<div class="kc-box" role="dialog" aria-label="' + esc(T('사원증 카드')) + '">' +
        '<div class="kc-head"><b>🏅 ' + esc(T('승진 사원증 · 명패 카드')) + '</b><button type="button" class="kc-x" aria-label="' + esc(T('닫기')) + '">✕</button></div>' +
        '<p class="kc-note">' + esc(T('1080×1350 그림 · 그림을 길게 눌러 저장할 수도 있어요')) + '</p>' +
        '<div class="kc-scroll"><img class="kc-img" alt="' + esc(T('승진 사원증 카드')) + '" src="' + url + '"></div>' +
        '<div class="kc-acts">' +
          '<button type="button" class="pri kc-save">⬇️ ' + esc(T('저장하기')) + '</button>' +
          '<button type="button" class="kc-copy">🔗 ' + esc(T('링크 복사')) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);
    bank = box;
    requestAnimationFrame(function () { box.classList.add('show'); });

    box.querySelector('.kc-x').onclick = close;
    box.onclick = function (e) { if (e.target === box) close(); };
    box.querySelector('.kc-save').onclick = function () {
      save(url, 'kaltoe-idcard-' + kstDate().replace(/\./g, '') + '.png');
      log('idcard_save', o);
    };
    box.querySelector('.kc-copy').onclick = function () {
      var text = shareText(o);
      copy(text).then(function (ok) {
        if (ok) { toast(T('자랑 문구와 링크를 복사했어요')); log('idcard_copy', o); return; }
        try { if (window.Toss && Toss.share) { Toss.share(text); log('idcard_share', o); return; } } catch (e) {}
        toast(T('복사하지 못했어요 · 그림을 길게 눌러 저장해 주세요'));
      });
    };
    log('idcard_open', o);
    return { url: url, w: W, h: H };
  }
  function log(n, o) {
    try { var t = window.Toss; if (t && t.log) t.log(n, { kind: (o && o.kind) || 'card', game: window.GAME_ID || '' }); } catch (e) {}
  }

  /* ---------- 붙이는 곳 ---------- */
  // ① 대국 승리 → 결과 카드에 「사원증 카드」 버튼
  try {
    if (window.Meta && Meta.addResultButton) Meta.addResultButton(function (R, btn, last) {
      if (!last || !last.info || last.info.result !== 'win') return;
      var info = last.info;
      btn('', 'score', T('사원증 카드'), 'idcard', function () {
        open({
          kind: info.mode === 'arcade' ? 'promote' : 'win',
          title: info.mode === 'arcade' ? careerTitle() : undefined,
          kicker: info.mode === 'arcade' ? '승 진' : '오늘의 대국',
          sub: info.mode === 'arcade' ? T('승진을 축하합니다') : T('오늘은 내가 먼저 들어갑니다')
        });
      });
    });
  } catch (e) { console.warn('[idcard] result button', e); }

  window.KaltoeCard = {
    open: open,
    close: close,
    draw: draw,
    rec: rec,
    careerTitle: careerTitle,
    shareText: shareText,
    link: link,
    size: function () { return { w: W, h: H }; }
  };
})();
