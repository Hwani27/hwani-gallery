/* ===== 칼퇴 보드게임 — 도감(컬렉션) · 칭호 · 배지 · 표창장 =====
   한 화면에서 모은 것을 한눈에 본다.
   · 직급별 상대 도감: 잼꼬마→잼사장 10명 — 격파 여부 · 격파일 · 상대 전적(게임별 기록 합산)
   · 칭호·배지: 직급 칭호 · 특별 칭호 · 일일 퍼즐 스트릭 배지(3·7·14·30일)
   · 표창장: 조건을 달성하면 자동으로 펼쳐지는 표창장(자랑하기 포함)
   홈(합본 지갑)과 모든 게임(Meta.data)에서 같은 데이터로 연다. */
(function () {
  'use strict';
  if (window.Collection) return;
  var T = function (s) {
    var out;
    try { out = window.I18N && I18N.t ? I18N.t(s) : s; } catch (e) { out = s; }
    if (arguments.length > 1) {
      for (var i = 1; i < arguments.length; i++) out = out.split('{' + (i - 1) + '}').join(String(arguments[i]));
    }
    return out;
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]; }); };
  var GAME_NAMES = { omok: '오목', othello: '오셀로', janggi: '장기', baduk: '바둑', chess: '체스', uno: '원카드' };
  var GAME_IC = { omok: '⚫', othello: '⚪', janggi: '將', baduk: '◍', chess: '♛', uno: '🃏' };
  var ROSTER = [
    { s: 1, ic: '🧒', name: '잼꼬마', tag: '1단계 · 방금 룰 배운 초딩', props: '🧢 모자 · 🎒 배낭' },
    { s: 2, ic: '🧑‍🎓', name: '잼인턴', tag: '2단계 · 열정만 만렙 인턴', props: '🎒 배낭 · 🪪 사원증' },
    { s: 3, ic: '👨‍💼', name: '잼사원', tag: '3단계 · 칼퇴가 목표인 신입', props: '🪪 사원증 · 👔 넥타이' },
    { s: 4, ic: '🧑‍💻', name: '잼대리', tag: '4단계 · 일 다 하는 실세', props: '👓 안경 · 📄 서류 뭉치' },
    { s: 5, ic: '🤵', name: '잼과장', tag: '5단계 · 회의를 사랑하는 중간관리자', props: '☕ 커피머그' },
    { s: 6, ic: '🧔', name: '잼차장', tag: '6단계 · 노련한 숨은 고수', props: '🥸 콧수염 · 🧭 회중시계' },
    { s: 7, ic: '👔', name: '잼부장', tag: '7단계 · 팀을 이끄는 승부사', props: '😠 굵은 눈썹 · 💼 서류가방' },
    { s: 8, ic: '🕴️', name: '잼이사', tag: '8단계 · 큰 그림을 보는 임원', props: '💠 넥타이핀 · ✨ 금장' },
    { s: 9, ic: '🎩', name: '잼상무', tag: '9단계 · 냉철한 승부의 신', props: '👓 안경 · ⌚ 금장 커프스' },
    { s: 10, ic: '👑', name: '잼사장', tag: '10단계 · 회사의 최종 보스', props: '👑 왕관 · 🎖️ 금 숄더' }
  ];
  // 직급마다 다른 자리 그림 (2026-12-23): 놀이 자리, 복사기, 책상, 쪽지 벽, 회의실, 서류장, 창가, 세계 지도, 밤 도시, 사장실
  var SCENES = [
    '<path fill="#2f5d73" d="M0 0h160v84h-160z"/><path fill="#a87a4c" d="M0 66h160v18h-160z"/><path fill="#8fd0e6" d="M18 14h34v26h-34z"/><path fill="#2f5d73" d="M33 14h3v26h-3z"/><path fill="#e0604f" d="M112 54h12v12h-12z"/><path fill="#f0c04a" d="M125 54h12v12h-12z"/><path fill="#4aa36a" d="M118 42h12v12h-12z"/><circle cx="96" cy="24" r="8" fill="#f07a8a"/><path fill="#d9c9b0" d="M95 32h1v30h-1z"/><circle cx="142" cy="28" r="7" fill="#f0c04a"/><path fill="#d9c9b0" d="M141 35h1v18h-1z"/>',
    '<path fill="#37506b" d="M0 0h160v84h-160z"/><path fill="#4b5563" d="M0 66h160v18h-160z"/><path fill="#cfd6dd" d="M100 36h42v30h-42z"/><path fill="#e8edf2" d="M96 30h50v7h-50z"/><path fill="#55606e" d="M104 42h18v5h-18z"/><path fill="#6fd08a" d="M128 42h8v5h-8z"/><path fill="#fff" d="M92 52h10v2h-10z"/><path fill="#fff" d="M86 60h16v3h-16z"/><path fill="#fff" d="M78 70h16v3h-16z"/><path fill="#f3efe4" d="M58 75h16v3h-16z"/><path fill="#24384d" d="M18 14h40v20h-40z"/><path fill="#7f95ab" d="M22 18h32v3h-32z"/><path fill="#7f95ab" d="M22 24h22v3h-22z"/>',
    '<path fill="#4a3f5c" d="M0 0h160v84h-160z"/><path fill="#6b4a2c" d="M0 66h160v18h-160z"/><circle cx="132" cy="20" r="12" fill="#fffaf0"/><path fill="#d9473a" d="M131 10h2v10h-2z"/><path fill="#2b2a33" d="M131 20h2v8h-2z"/><path fill="#1d2430" d="M84 34h34v22h-34z"/><path fill="#5fb3e0" d="M87 37h28v16h-28z"/><path fill="#1d2430" d="M99 56h4v5h-4z"/><path fill="#b98a54" d="M76 61h72v5h-72z"/><path fill="#e0604f" d="M126 54h7v7h-7z"/><path fill="#f0a46a" d="M18 16h30v30h-30z"/><path fill="#6a4a68" d="M18 32h30v14h-30z"/><path fill="#4a3f5c" d="M32 16h2v30h-2z"/>',
    '<path fill="#3b4a3f" d="M0 0h160v84h-160z"/><path fill="#5a4630" d="M0 66h160v18h-160z"/><path fill="#ffd76a" d="M20 10h13v11h-13z"/><path fill="#a8d88a" d="M38 10h13v11h-13z"/><path fill="#8fd0e6" d="M56 10h13v11h-13z"/><path fill="#f08a7a" d="M74 10h13v11h-13z"/><path fill="#ffd76a" d="M92 10h13v11h-13z"/><path fill="#a8d88a" d="M110 10h13v11h-13z"/><path fill="#8fd0e6" d="M128 10h13v11h-13z"/><path fill="#8fd0e6" d="M20 25h13v11h-13z"/><path fill="#f08a7a" d="M38 25h13v11h-13z"/><path fill="#ffd76a" d="M56 25h13v11h-13z"/><path fill="#a8d88a" d="M74 25h13v11h-13z"/><path fill="#8fd0e6" d="M92 25h13v11h-13z"/><path fill="#f08a7a" d="M110 25h13v11h-13z"/><path fill="#ffd76a" d="M128 25h13v11h-13z"/><path fill="#ffd76a" d="M20 40h13v11h-13z"/><path fill="#a8d88a" d="M38 40h13v11h-13z"/><path fill="#8fd0e6" d="M56 40h13v11h-13z"/><path fill="#f08a7a" d="M74 40h13v11h-13z"/><path fill="#ffd76a" d="M92 40h13v11h-13z"/><path fill="#a8d88a" d="M110 40h13v11h-13z"/><path fill="#8fd0e6" d="M128 40h13v11h-13z"/><path fill="#b98a54" d="M92 60h52v6h-52z"/><path fill="#f3efe4" d="M100 50h16v10h-16z"/><path fill="#e2dccb" d="M102 44h16v6h-16z"/><path fill="#1d2430" d="M124 48h12v12h-12z"/>',
    '<path fill="#2e4a5a" d="M0 0h160v84h-160z"/><path fill="#7a5636" d="M0 66h160v18h-160z"/><path fill="#f6f8f6" d="M66 8h82v38h-82z"/><path fill="#9aa6b0" d="M66 46h82v3h-82z"/><path d="M74 38l14-10 12 6 16-16 14 5" fill="none" stroke="#e0604f" stroke-width="3"/><path fill="#5b7a8c" d="M74 14h26v3h-26z"/><path fill="#5b7a8c" d="M74 20h18v3h-18z"/><path fill="#c9924e" d="M56 56h104v6h-104z"/><path fill="#8a6238" d="M70 62h5v14h-5z"/><path fill="#8a6238" d="M142 62h5v14h-5z"/><path fill="#f3efe4" d="M118 48h8v8h-8z"/><path fill="#d9e2ea" d="M121 42h2v5h-2z"/>',
    '<path fill="#4a3426" d="M0 0h160v84h-160z"/><path fill="#33261b" d="M0 66h160v18h-160z"/><path fill="#2e2018" d="M62 6h90v60h-90z"/><path fill="#b84a32" d="M66.0 10h6v14h-6z"/><path fill="#c9a04a" d="M73.5 10h6v14h-6z"/><path fill="#7a4a6a" d="M81.0 10h6v14h-6z"/><path fill="#2a6d7d" d="M88.5 10h6v14h-6z"/><path fill="#5a6b3a" d="M96.0 10h6v14h-6z"/><path fill="#b84a32" d="M103.5 10h6v14h-6z"/><path fill="#c9a04a" d="M111.0 10h6v14h-6z"/><path fill="#7a4a6a" d="M118.5 10h6v14h-6z"/><path fill="#2a6d7d" d="M126.0 10h6v14h-6z"/><path fill="#5a6b3a" d="M133.5 10h6v14h-6z"/><path fill="#b84a32" d="M141.0 10h6v14h-6z"/><path fill="#5a6b3a" d="M66.0 30h6v14h-6z"/><path fill="#b84a32" d="M73.5 30h6v14h-6z"/><path fill="#c9a04a" d="M81.0 30h6v14h-6z"/><path fill="#7a4a6a" d="M88.5 30h6v14h-6z"/><path fill="#2a6d7d" d="M96.0 30h6v14h-6z"/><path fill="#5a6b3a" d="M103.5 30h6v14h-6z"/><path fill="#b84a32" d="M111.0 30h6v14h-6z"/><path fill="#c9a04a" d="M118.5 30h6v14h-6z"/><path fill="#7a4a6a" d="M126.0 30h6v14h-6z"/><path fill="#2a6d7d" d="M133.5 30h6v14h-6z"/><path fill="#5a6b3a" d="M141.0 30h6v14h-6z"/><path fill="#2a6d7d" d="M66.0 50h6v14h-6z"/><path fill="#5a6b3a" d="M73.5 50h6v14h-6z"/><path fill="#b84a32" d="M81.0 50h6v14h-6z"/><path fill="#c9a04a" d="M88.5 50h6v14h-6z"/><path fill="#7a4a6a" d="M96.0 50h6v14h-6z"/><path fill="#2a6d7d" d="M103.5 50h6v14h-6z"/><path fill="#5a6b3a" d="M111.0 50h6v14h-6z"/><path fill="#b84a32" d="M118.5 50h6v14h-6z"/><path fill="#c9a04a" d="M126.0 50h6v14h-6z"/><path fill="#7a4a6a" d="M133.5 50h6v14h-6z"/><path fill="#2a6d7d" d="M141.0 50h6v14h-6z"/><path fill="#7a5636" d="M62 25h90v3h-90z"/><path fill="#7a5636" d="M62 45h90v3h-90z"/><circle cx="38" cy="20" r="9" fill="#c9a04a"/><circle cx="38" cy="20" r="6.5" fill="#fff7e3"/><path fill="#2b1a02" d="M37.5 15h1v5h-1z"/><path fill="#c9a04a" d="M37 29h2v8h-2z"/>',
    '<path fill="#4f3a3a" d="M0 0h160v84h-160z"/><path fill="#5b3a2a" d="M0 66h160v18h-160z"/><path fill="#f39a5c" d="M64 8h84v42h-84z"/><path fill="#ffc98a" d="M64 32h84v18h-84z"/><path fill="#6a4a68" d="M72 34h14v16h-14z"/><path fill="#5a3f63" d="M90 26h12v24h-12z"/><path fill="#6a4a68" d="M108 36h18v14h-18z"/><path fill="#5a3f63" d="M130 30h12v20h-12z"/><path fill="#4f3a3a" d="M105 8h3v42h-3z"/><path fill="#c9704a" d="M28 56h14v14h-14z"/><path fill="#4aa36a" d="M35 58C20 50 18 34 22 26c8 6 12 14 13 22 1-10 6-18 14-22 2 12-2 24-14 32z"/>',
    '<path fill="#1f3a4d" d="M0 0h160v84h-160z"/><path fill="#4a3426" d="M0 66h160v18h-160z"/><path fill="#c9a04a" d="M60 8h90v44h-90z"/><path fill="#bfe0ea" d="M63 11h84v38h-84z"/><path fill="#6aa36a" d="M68 20l14-4 8 6-4 10-10 4-8-6zM100 16l18-2 8 8-6 12-14-2-8-8zM128 32l12-2 4 8-10 6-8-6z"/><path d="M80 28l30-6 24 14" fill="none" stroke="#e0604f" stroke-width="2" stroke-dasharray="4 3"/><circle cx="80" cy="28" r="2.6" fill="#e0604f"/><circle cx="134" cy="36" r="2.6" fill="#e0604f"/><path fill="#7a5636" d="M18 48h24v18h-24z"/><circle cx="30" cy="42" r="7" fill="#5b8fb0"/><path fill="#c9a04a" d="M29 34h2v16h-2z"/>',
    '<path fill="#141c30" d="M0 0h160v84h-160z"/><path fill="#2b2340" d="M0 66h160v18h-160z"/><path fill="#26345a" d="M58 32h16v34h-16z"/><path fill="#1f2b4c" d="M76 18h12v48h-12z"/><path fill="#2d3d68" d="M90 38h18v28h-18z"/><path fill="#26345a" d="M110 14h14v52h-14z"/><path fill="#1f2b4c" d="M126 28h20v38h-20z"/><path fill="#2d3d68" d="M148 20h12v46h-12z"/><path fill="#ffd76a" d="M60.0 30h3v3h-3z"/><path fill="#ffd76a" d="M71.5 47h3v3h-3z"/><path fill="#ffd76a" d="M83.0 34h3v3h-3z"/><path fill="#ffd76a" d="M94.5 51h3v3h-3z"/><path fill="#ffd76a" d="M106.0 38h3v3h-3z"/><path fill="#ffd76a" d="M117.5 55h3v3h-3z"/><path fill="#ffd76a" d="M129.0 42h3v3h-3z"/><path fill="#ffd76a" d="M140.5 59h3v3h-3z"/><path fill="#ffd76a" d="M152.0 46h3v3h-3z"/><circle cx="136" cy="12" r="6" fill="#fff3c4"/><path fill="#4a5578" d="M54 0h2v66h-2z"/><path fill="#4a5578" d="M106 0h2v66h-2z"/><path fill="#c9a04a" d="M18 54h30v4h-30z"/><path fill="#7fd0e6" d="M26 44h12v10h-12z"/>',
    '<path fill="#3a1f28" d="M0 0h160v84h-160z"/><path fill="#5a2a2a" d="M0 66h160v18h-160z"/><path fill="#ffb870" d="M76 6h58v44h-58z"/><circle cx="105" cy="34" r="12" fill="#ffe9b0"/><path fill="#6a3f58" d="M76 40h58v10h-58z"/><path fill="#a8323a" d="M64 4h20c2 20-4 36-14 50h-6zM146 4h-20c-2 20 4 36 14 50h6z"/><path fill="#c9a04a" d="M60 2h90v5h-90z"/><path fill="#7a4a24" d="M58 54h96v12h-96z"/><path fill="#b98a54" d="M58 54h96v3h-96z"/><path fill="#e7bd63" d="M92 46h28v8h-28z"/><path fill="#7a4a12" d="M97 49h18v2h-18z"/>'
  ];
  var CAREER = ['인턴', '사원', '주임', '대리', '과장', '차장', '부장', '이사', '상무', '전무', '사장'];
  var BADGES = [
    { id: 'daily3', n: 3, ic: '🔥', name: '3일 연속', title: '', coins: 15 },
    { id: 'daily7', n: 7, ic: '🏅', name: '7일 개근', title: '개근왕', coins: 30 },
    { id: 'daily14', n: 14, ic: '💎', name: '14일 연속', title: '', coins: 50 },
    { id: 'daily30', n: 30, ic: '👑', name: '한 달 개근', title: '칼퇴 달인', coins: 100 }
  ];
  var SPECIAL = [
    { id: 'king7', ic: '🏅', name: '개근왕', cond: '오늘의 문제 7일 연속 풀기', badge: 'daily7' },
    { id: 'master30', ic: '👑', name: '칼퇴 달인', cond: '오늘의 문제 30일 연속 풀기', badge: 'daily30' },
    { id: 'chicken', ic: '🍗', name: '치킨집 사장', cond: '잼사장을 꺾고 사직서 내기', end: 'quit' },
    { id: 'honorary', ic: '🎖️', name: '명예 회장', cond: '여섯 게임의 잼사장 모두 격파', end: 'hidden' },
    // 게임별 마스터: 그 게임의 승진 도전 10단계(잼사장)를 이기면 열린다. 이미 남아 있는 승리 기록만 읽는다.
    { id: 'm_omok', ic: '⚫', name: '오목 마스터', cond: '오목에서 잼사장 이기기', game: 'omok' },
    { id: 'm_janggi', ic: '將', name: '장기 마스터', cond: '장기에서 잼사장 이기기', game: 'janggi' },
    { id: 'm_baduk', ic: '◍', name: '바둑 마스터', cond: '바둑에서 잼사장 이기기', game: 'baduk' },
    { id: 'm_chess', ic: '♛', name: '체스 마스터', cond: '체스에서 잼사장 이기기', game: 'chess' },
    { id: 'm_othello', ic: '⚪', name: '오셀로 마스터', cond: '오셀로에서 잼사장 이기기', game: 'othello' },
    { id: 'm_uno', ic: '🃏', name: '원카드 마스터', cond: '원카드에서 잼사장 이기기', game: 'uno' }
  ];
  var root = null, curTab = 'opp', api = null, curModel = null;

  function dayStr(n) {
    n = +n; if (!(n > 0)) return '';
    try {
      var d = new Date(n * 864e5);
      return d.getUTCFullYear() + '.' + String(d.getUTCMonth() + 1).padStart(2, '0') + '.' + String(d.getUTCDate()).padStart(2, '0');
    } catch (e) { return ''; }
  }
  function todayStr() {
    var d = new Date(Date.now() + 9 * 3600e3);
    return d.getUTCFullYear() + '.' + String(d.getUTCMonth() + 1).padStart(2, '0') + '.' + String(d.getUTCDate()).padStart(2, '0');
  }
  function walletOf(opts) {
    if (opts && opts.wallet) return opts.wallet;
    try {
      if (window.Meta && Meta.data) {
        var d = Meta.data;
        return { points: d.points, growth: d.growth || {}, records: d.records || {}, rec: d.rec || {}, games: d.games || {} };
      }
    } catch (e) {}
    try { return JSON.parse(localStorage.getItem('minigames_v1_app_wallet') || '{}') || {}; } catch (e) { return {}; }
  }
  function recTxt(w, l, d) {
    if (!(w || l || d)) return '';
    var s = T('{0}승 {1}패', w, l);
    if (d) s = T('{0}승 {1}패 {2}무', w, l, d);
    var n = w + l + d;
    return s + ' · ' + T('승률 {0}%', n ? Math.round(w / n * 100) : 0);
  }
  // 칭호 달기 (2026-12-23): 모은 특별 칭호 하나를 골라 홈·모드 화면 사원증과 사원증 그림에 붙인다. 아직 못 모은 칭호는 달 수 없다
  var WEAR = 'kaltoe_title';
  function worn(w) {
    var id = ''; try { id = localStorage.getItem(WEAR) || ''; } catch (e) {}
    if (!id) return null;
    var hit = buildModel(w || walletOf({})).specials.filter(function (s) { return s.id === id && s.got; })[0];
    return hit ? { id: hit.id, ic: hit.ic, name: hit.name } : null;
  }
  function wear(id) {
    var on = ''; try { on = localStorage.getItem(WEAR) || ''; } catch (e) {}
    var off = on === id;
    try { if (off) localStorage.removeItem(WEAR); else localStorage.setItem(WEAR, id); } catch (e) {}
    try { window.dispatchEvent(new Event('kaltoe-title')); } catch (e) {}
    return !off;
  }
  function buildModel(w) {
    var g = (w && w.growth) || {};
    var recs = (w && w.records) || {};
    var byOpp = recs.byOpp || {}, byGame = recs.byGame || {};
    var pz = g.puzzle || {}, badges = pz.badges || {};
    var story = g.story || {}, boss = story.boss || {}, end = story.end || {};
    var career = Math.max(0, Math.min(10, g.career | 0));
    var nick = (g.nick && String(g.nick).trim()) || T('신입');
    var curTitle = g.title || '';
    var cards = g.cards || {};
    var desk = g.desk || {};
    var owned = desk.owned ? (Array.isArray(desk.owned) ? desk.owned : Object.keys(desk.owned)) : [];
    var placed = desk.placed ? (Array.isArray(desk.placed) ? desk.placed : Object.keys(desk.placed).filter(function (k) { return desk.placed[k]; })) : [];

    var opps = ROSTER.map(function (c) {
      var wc = 0, lc = 0, dc = 0, per = [];
      Object.keys(byOpp).forEach(function (k) {
        var i = k.indexOf(':'); if (i < 0) return;
        var game = k.slice(0, i), opp = k.slice(i + 1);
        if (opp !== c.name) return;
        var r = byOpp[k] || {};
        var rw = r.w | 0, rl = r.l | 0, rd = r.d | 0;
        wc += rw; lc += rl; dc += rd;
        if (rw || rl || rd) per.push({ game: game, w: rw, l: rl, d: rd });
      });
      var day = cards[c.name] | 0;
      var cleared = !!day || wc > 0;
      return { s: c.s, ic: c.ic, name: c.name, tag: c.tag, props: c.props, w: wc, l: lc, d: dc, per: per, cleared: cleared, played: (wc + lc + dc) > 0, day: day };
    });
    var clearedCount = opps.filter(function (o) { return o.cleared; }).length;

    var badgeList = BADGES.map(function (b) { var day = badges[b.id] | 0; return { id: b.id, n: b.n, ic: b.ic, name: b.name, title: b.title, coins: b.coins, got: !!day, day: day }; });
    var badgeCount = badgeList.filter(function (b) { return b.got; }).length;
    var streak = pz.n | 0;

    var careerTitles = CAREER.map(function (t, i) { return { name: t, got: i <= career, current: (curTitle === t) || (!curTitle && i === career) }; });
    var specials = SPECIAL.map(function (s) {
      var got = false, day = 0;
      if (s.badge) { got = !!badges[s.badge]; day = badges[s.badge] | 0; }
      else if (s.end === 'quit') { got = !!end.quit || curTitle === '치킨집 사장'; day = end.quit | 0; }
      else if (s.end === 'hidden') { got = !!end.hidden || curTitle === '명예 회장' || Object.keys(boss).length >= 6; day = end.hidden | 0; }
      else if (s.game) { var bw = byOpp[s.game + ':잼사장']; got = !!boss[s.game] || !!(bw && (bw.w | 0) > 0); }
      return { id: s.id, ic: s.ic, name: s.name, cond: s.cond, got: got, day: day };
    });
    var titleCount = careerTitles.filter(function (t) { return t.got; }).length + specials.filter(function (s) { return s.got; }).length;
    var titleTotal = careerTitles.length + specials.length;
    var pzTitle = pz.title || '';
    var currentTitles = [];
    if (curTitle) currentTitles.push({ ic: '🏆', name: curTitle });
    if (pzTitle && pzTitle !== curTitle) currentTitles.push({ ic: '🏆', name: pzTitle });
    if (!currentTitles.length) currentTitles.push({ ic: '🪪', name: CAREER[career] || CAREER[0] });

    var aiRec = (w && w.rec) || {};
    var aiWins = Math.max(0, aiRec.w | 0);
    var totalGames = 0;
    try {
      var gs = (w && w.games) || {};
      Object.keys(gs).forEach(function (id) { totalGames += (gs[id] && gs[id].games) | 0; });
    } catch (e) {}
    if (!totalGames) Object.keys(byGame).forEach(function (k) { var r = byGame[k] || {}; totalGames += (r.w | 0) + (r.l | 0) + (r.d | 0); });
    var bossGames = Object.keys(boss).length;
    var bossOpp = opps[9];

    var certs = [
      { id: 'first_win', ic: '🏅', name: '첫 승리 표창장', reason: '첫 AI 대국 승리', hint: 'AI 대국에서 한 번 이기기', got: aiWins >= 1, now: aiWins, need: 1 },
      { id: 'ladder', ic: '📜', name: '승진 완주 표창장', reason: '승진 도전 10단계 완주', hint: '승진 도전 10단계까지 클리어', got: career >= 10, now: career, need: 10 },
      { id: 'champion', ic: '👑', name: '잼사장 격파 표창장', reason: '잼사장 격파', hint: '잼사장을 한 번 이기기', got: bossGames >= 1 || bossOpp.cleared || curTitle === '치킨집 사장' || curTitle === '명예 회장' },
      { id: 'allboss', ic: '🏢', name: '6게임 정복 표창장', reason: '여섯 게임 잼사장 모두 격파', hint: '여섯 게임의 잼사장 모두 격파', got: bossGames >= 6, now: bossGames, need: 6 },
      { id: 'collector', ic: '📚', name: '상대 도감 완성 표창장', reason: '직급 상대 10명 모두 격파', hint: '직급 상대 10명을 모두 이기기', got: clearedCount >= 10, now: clearedCount, need: 10 },
      { id: 'daily7', ic: '🔥', name: '7일 개근 표창장', reason: '오늘의 문제 7일 연속', hint: '오늘의 문제 7일 연속 풀기', got: !!badges.daily7, day: badges.daily7 | 0, now: streak, need: 7 },
      { id: 'daily30', ic: '💎', name: '한 달 개근 표창장', reason: '오늘의 문제 30일 연속', hint: '오늘의 문제 30일 연속 풀기', got: !!badges.daily30, day: badges.daily30 | 0, now: streak, need: 30 },
      { id: 'decor', ic: '🪴', name: '인테리어 표창장', reason: '내 책상 소품 4종 배치', hint: '내 책상 소품 4종 이상 배치', got: owned.length >= 4, now: owned.length, need: 4 },
      { id: 'veteran', ic: '🎖️', name: '백전노장 표창장', reason: '모든 게임 100판 완주', hint: '모든 게임을 합쳐 100판 두기', got: totalGames >= 100, now: totalGames, need: 100 }
    ];
    var certCount = certs.filter(function (c) { return c.got; }).length;
    return { growth: g, nick: nick, career: career, curTitle: curTitle, pzTitle: pzTitle, currentTitles: currentTitles,
      opps: opps, clearedCount: clearedCount, badges: badgeList, badgeCount: badgeCount, streak: streak,
      careerTitles: careerTitles, specials: specials, titleCount: titleCount, titleTotal: titleTotal,
      certs: certs, certCount: certCount, deskOwned: owned.length, deskPlaced: placed };
  }

  function style() {
    if (document.getElementById('colStyle')) return;
    var st = document.createElement('style'); st.id = 'colStyle';
    st.textContent =
      '.col-ov{position:fixed;inset:0;z-index:8800;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.66);opacity:0;transition:opacity .2s;font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;color:#f6eedb;box-sizing:border-box}' +
      '.col-ov *{box-sizing:border-box}' +
      '.col-ov.show{opacity:1}' +
      '.col-box{width:min(480px,100%);max-height:90vh;display:flex;flex-direction:column;border-radius:24px;background:linear-gradient(180deg,#261c13 0%,#140f0a 100%);border:1px solid rgba(240,207,122,.45);box-shadow:0 24px 64px rgba(0,0,0,.6);overflow:hidden;transform:translateY(18px) scale(.98);transition:transform .24s cubic-bezier(.2,1.1,.35,1)}' +
      '.col-ov.show .col-box{transform:none}' +
      '.col-head{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;padding:14px 16px 8px}' +
      '.col-head b{font-size:19px;font-weight:900;color:#f0cf7a}' +
      '.col-head small{flex-basis:100%;order:3;font-size:12px;line-height:1.4;color:#c9bb9f;font-weight:700}' +
      '.col-x{margin-left:auto;order:2;flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#f6eedb;font-size:16px;font-weight:800;cursor:pointer}' +
      '.col-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 14px 10px}' +
      '.col-sum>div{padding:8px 4px;border-radius:12px;text-align:center;background:rgba(255,255,255,.05);border:1px solid rgba(255,226,170,.14)}' +
      '.col-sum b{display:block;font-size:16px;font-weight:900;color:#ffe39a}' +
      '.col-sum small{font-size:11px;color:#cdbfa3;font-weight:700;white-space:nowrap}' +
      '.col-tabs{display:flex;gap:6px;padding:0 14px 10px}' +
      '.col-tab{flex:1;min-height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#d8ccb5;font:inherit;font-size:13px;font-weight:800;cursor:pointer}' +
      '.col-tab.on{background:linear-gradient(180deg,#ffe39a,#e7bd63);color:#2b1a02;border-color:#f0cf7a}' +
      '.col-body{flex:1;overflow:auto;padding:2px 14px 16px;-webkit-overflow-scrolling:touch}' +
      '.col-note{margin:2px 2px 10px;font-size:12.5px;line-height:1.5;color:#c9bb9f}' +
      '.col-opps{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.col-opp{position:relative;padding:10px;border-radius:16px;background:#1c1814;border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:2px;min-width:0}' +
      '.col-opp.ok{border-color:rgba(240,207,122,.6);background:linear-gradient(160deg,rgba(240,207,122,.16),#1c1814 58%)}' +
      '.col-opp.lock .col-cast{filter:grayscale(1) brightness(.72);opacity:.8}.col-opp.lock .col-o-top svg{filter:grayscale(.85) brightness(.5)}' +
      '.col-o-top{position:relative;height:92px;margin:-10px -10px 6px;border-radius:15px 15px 0 0;overflow:hidden}.col-o-top svg{position:absolute;inset:0;width:100%;height:100%}.col-o-top .col-stamp,.col-o-top .col-lock{position:absolute;right:8px;top:8px}' +
      '.col-cast{position:absolute;left:8px;bottom:5px;width:58px;height:72px}' +
      '.col-stamp{font-size:11px;font-weight:900;padding:3px 6px;border-radius:8px;color:#2b1a02;background:linear-gradient(180deg,#ffe39a,#e7bd63);transform:rotate(-8deg);border:1px solid #8a6a2a;white-space:nowrap}' +
      '.col-lock{font-size:11px;font-weight:800;padding:3px 6px;border-radius:8px;color:#e6dac2;background:rgba(18,13,8,.78);white-space:nowrap}' +
      '.col-o-name{font-size:14px;font-weight:900;color:#fff}.col-opp.lock .col-o-name{color:#cfc3ad}' +
      '.col-o-tag{font-size:11px;line-height:1.3;color:#b9ab8d;font-weight:600}' +
      '.col-o-prop{font-style:normal;font-size:11.5px;font-weight:800;color:#ffd28a;line-height:1.35}' +
      '.col-o-rec{font-size:12px;font-weight:800;color:#f0e4c9;margin-top:3px;line-height:1.35}' +
      '.col-o-rec span{font-weight:600;color:#b9ab8d}' +
      '.col-games{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}' +
      '.col-g{font-style:normal;font-size:10px;font-weight:800;padding:1px 5px;border-radius:5px;background:rgba(240,207,122,.14);color:#f0cf7a}' +
      '.col-o-date{font-size:10.5px;color:#9d8f74;font-weight:700}' +
      '.col-sec{margin:12px 2px 6px;font-size:13px;font-weight:900;color:#ffd28a;display:flex;align-items:center;gap:6px}' +
      '.col-sec small{font-size:11px;color:#9d8f74;font-weight:700;margin-left:auto}' +
      '.col-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}' +
      '.col-chip{font-size:12.5px;font-weight:800;padding:7px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#1c1814;color:#c4b797;display:inline-flex;align-items:center;gap:4px}' +
      '.col-chip.got{color:#ffe39a;border-color:rgba(240,207,122,.5);background:rgba(240,207,122,.12)}' +
      '.col-chip.now{background:linear-gradient(180deg,#ffe39a,#e7bd63);color:#2b1a02;border-color:#f0cf7a}' +
      '.col-wear{font-family:inherit;min-height:40px;cursor:pointer}' +
      '.col-chip small{font-size:11px;opacity:.88;font-weight:700}' +
      '.col-badges{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}' +
      '.col-badge{padding:10px;border-radius:14px;background:#1c1814;border:1px solid rgba(255,255,255,.12)}' +
      '.col-badge.got{border-color:rgba(240,207,122,.55);background:linear-gradient(160deg,rgba(240,207,122,.14),#1c1814 60%)}' +
      '.col-badge .bt{display:flex;align-items:center;gap:6px}' +
      '.col-badge .bi{font-size:22px;line-height:1;filter:grayscale(1);opacity:.55}' +
      '.col-badge.got .bi{filter:none;opacity:1}' +
      '.col-badge b{font-size:13px;color:#fff;display:block}' +
      '.col-badge small{font-size:11px;color:#b9ab8d;display:block;line-height:1.35;font-weight:600}' +
      '.col-badge .bp{height:5px;border-radius:99px;background:rgba(255,255,255,.1);margin-top:6px;overflow:hidden}' +
      '.col-badge .bp i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#f07a3a,#ffc46e)}' +
      '.col-badge .bd{font-size:10.5px;color:#ffd28a;font-weight:800;margin-top:4px;display:block}' +
      '.col-cert{position:relative;padding:16px 16px 12px;border-radius:14px;background:linear-gradient(160deg,#fff7e3,#f1dfb2);color:#3b2405;border:2px solid #c9a04a;box-shadow:0 8px 20px rgba(0,0,0,.35);margin-bottom:10px;text-align:center;overflow:hidden}' +
      '.col-cert::before{content:"";position:absolute;inset:6px;border:1px solid rgba(138,90,18,.35);border-radius:9px;pointer-events:none}' +
      '.col-cert-k{display:block;font-size:11px;font-weight:900;letter-spacing:.42em;color:#8a5a12;margin-bottom:4px}' +
      '.col-cert-name{display:block;font-size:19px;font-weight:900;color:#3b2405;line-height:1.25}' +
      '.col-cert-to{margin:6px 0 2px;font-size:14px;font-weight:900;color:#5a3608}' +
      '.col-cert-reason{margin:2px 0 8px;font-size:12.5px;font-weight:700;line-height:1.45;color:#4a2f06}' +
      '.col-cert-foot{display:block;margin:6px 60px 0 0;font-size:11px;line-height:1.5;color:#6b4a17;font-weight:700;text-align:left}' +
      '.col-cert-foot span{display:block}' +
      '.col-cert-foot em{display:block;font-style:normal;font-weight:900;text-align:left}' +
      '.col-cert-seal{position:absolute;right:10px;bottom:50px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e85a4a,#a42a22);color:#fff5e6;display:grid;place-items:center;font-weight:900;font-size:11px;line-height:1.1;transform:rotate(-12deg);opacity:.92;border:2px solid #fff3e0;text-align:center}' +
      '.col-cert-share{position:relative;margin-top:10px;min-height:38px;padding:0 16px;border:0;border-radius:11px;background:#3b2405;color:#ffe9b8;font:inherit;font-size:13px;font-weight:900;cursor:pointer}' +
      '.col-cert.lock{padding:11px 12px;background:#1c1814;border:1px dashed rgba(255,255,255,.18);color:#9d8f74;box-shadow:none;text-align:left;display:flex;align-items:center;gap:8px;border-radius:12px}' +
      '.col-cert.lock::before{display:none}' +
      '.col-cert.lock .cl-ic{font-size:18px;filter:grayscale(1);opacity:.6}' +
      '.col-cert.lock b{display:block;font-size:13px;color:#e6dac2}' +
      '.col-cert.lock small{display:block;font-size:11.5px;line-height:1.4;color:#b9ab8d;font-weight:700}' +
      '.col-cert.lock>span:nth-child(2){flex:1;min-width:0}' +
      '.cl-bar{display:block;height:5px;margin-top:6px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}.cl-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#f07a3a,#ffc46e)}' +
      '.cl-n{flex:none;font-style:normal;font-size:12px;font-weight:900;color:#ffd28a;font-variant-numeric:tabular-nums}' +
      '.col-toast{position:fixed;left:50%;bottom:calc(60px + var(--sab,0px));transform:translate(-50%,10px);z-index:8900;padding:10px 16px;border-radius:99px;background:#f0cf7a;color:#1a140e;font-size:13px;font-weight:900;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo",system-ui,sans-serif}' +
      '.col-toast.show{opacity:1;transform:translate(-50%,0)}' +
      '@media (max-width:360px){.col-o-tag{display:none}}' +
      '@media (min-width:900px) and (orientation:landscape){.col-ov{padding:20px}.col-box{width:min(560px,100%);max-height:88vh}.col-opps{grid-template-columns:repeat(3,1fr)}}';
    (document.head || document.documentElement).appendChild(st);
  }

  function toast(msg, ms) {
    try {
      var el = document.getElementById('colToast');
      if (!el) { el = document.createElement('div'); el.id = 'colToast'; el.className = 'col-toast'; document.body.appendChild(el); }
      el.textContent = msg; el.classList.add('show');
      clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, ms || 2200);
    } catch (e) {}
  }

  function oppRecHtml(o) {
    if (!o.played) return '<span>' + esc(T('아직 대결 전')) + '</span>';
    var h = '<b>' + esc(recTxt(o.w, o.l, o.d)) + '</b>';
    if (o.per.length) {
      h += '<div class="col-games">' + o.per.map(function (r) {
        var nm = T(GAME_NAMES[r.game] || r.game);
        return '<i class="col-g">' + esc((GAME_IC[r.game] || '') + ' ' + nm + ' ' + recTxt(r.w, r.l, r.d)) + '</i>';
      }).join('') + '</div>';
    }
    return h;
  }

  function tabOpp(m) {
    var h = '<p class="col-note">' + esc(T('잼꼬마부터 잼사장까지 10명의 직급 상대를 이기면 도감이 채워져요 · {0}/10', m.clearedCount)) + '</p><div class="col-opps">';
    m.opps.forEach(function (o) {
      var tag = o.played && !o.cleared ? '도전 중' : (o.cleared ? '격파' : '미도전');
      var cls = o.cleared ? 'ok' : 'lock';
      h += '<div class="col-opp ' + cls + '" data-rank="' + o.s + '">' +
        '<div class="col-o-top"><svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (SCENES[o.s - 1] || '') + '</svg><canvas class="col-cast" data-rank="' + o.s + '" width="58" height="72" aria-hidden="true"></canvas>' +
        '<span class="' + (o.cleared ? 'col-stamp' : 'col-lock') + '">' + esc(T(tag)) + '</span></div>' +
        '<b class="col-o-name">' + o.ic + ' ' + esc(T(o.name)) + '</b>' +
        '<small class="col-o-tag">' + esc(T(o.tag)) + '</small>' +
        '<em class="col-o-prop">' + esc(T(o.props)) + '</em>' +
        '<div class="col-o-rec">' + oppRecHtml(o) + '</div>' +
        (o.day ? '<span class="col-o-date">' + esc(T('격파일 {0}', dayStr(o.day))) + '</span>' : '') +
        '</div>';
    });
    return h + '</div>';
  }

  function tabTitles(m) {
    var h = '';
    h += '<div class="col-sec">' + esc(T('내 칭호')) + '</div><div class="col-chips">';
    m.currentTitles.forEach(function (t) { h += '<span class="col-chip now">' + t.ic + ' ' + esc(T(t.name)) + '</span>'; });
    h += '</div>';
    h += '<div class="col-sec">' + esc(T('직급 칭호')) + '<small>' + esc(T('{0} / {1}', m.careerTitles.filter(function (x) { return x.got; }).length, m.careerTitles.length)) + '</small></div><div class="col-chips">';
    m.careerTitles.forEach(function (t, i) {
      var cls = t.current ? 'col-chip now' : (t.got ? 'col-chip got' : 'col-chip');
      var tip = t.got ? '' : T('승진 도전 {0}단계 클리어', i);
      h += '<span class="' + cls + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + (t.got ? '' : '🔒 ') + esc(T(t.name)) + '</span>';
    });
    h += '</div>';
    h += '<div class="col-sec">' + esc(T('특별 칭호')) + '<small>' + esc(T('{0} / {1}', m.specials.filter(function (x) { return x.got; }).length, m.specials.length)) + '</small></div><div class="col-chips">';
    if (m.specials.some(function (x) { return x.got; })) h += '<p class="col-note" style="flex-basis:100%;margin:0 0 2px">' + esc(T('모은 칭호를 누르면 사원증에 달 수 있어요')) + '</p>';
    var on = worn(walletOf(api)); on = on ? on.id : '';
    m.specials.forEach(function (s) {
      if (s.got) {
        h += '<button type="button" class="col-chip got col-wear' + (on === s.id ? ' now' : '') + '" data-wear="' + s.id + '" aria-pressed="' + (on === s.id) + '">' + s.ic + ' ' + esc(T(s.name)) + (on === s.id ? '<small>· ' + esc(T('다는 중')) + '</small>' : '') + '</button>';
        return;
      }
      h += '<span class="col-chip' + (s.got ? ' got' : '') + '" title="' + esc(T(s.cond)) + '">' + (s.got ? s.ic : '🔒') + ' ' + esc(T(s.name)) +
        (s.got ? '' : '<small>· ' + esc(T(s.cond)) + '</small>') + '</span>';
    });
    h += '</div>';
    h += '<div class="col-sec">' + esc(T('연속 출석 배지')) + '<small>' + esc(T('{0} / {1}', m.badgeCount, m.badges.length)) + '</small></div><div class="col-badges">';
    m.badges.forEach(function (b) {
      var pct = Math.max(0, Math.min(100, Math.round(m.streak / b.n * 100)));
      h += '<div class="col-badge' + (b.got ? ' got' : '') + '"><div class="bt"><span class="bi">' + b.ic + '</span><span><b>' + esc(T(b.name)) + '</b>' +
        '<small>' + esc(T('{0}일 연속으로 오늘의 문제 풀기', b.n)) + '</small></span></div>' +
        (b.got ? '<span class="bd">' + esc(T('획득일 {0}', dayStr(b.day))) + (b.title ? ' · ' + esc(T('칭호 「{0}」', T(b.title))) : '') + '</span>'
          : '<div class="bp"><i style="width:' + pct + '%"></i></div><span class="bd">' + esc(T('연속 {0}일 / {1}일', m.streak, b.n)) + '</span>') +
        '</div>';
    });
    h += '</div>';
    return h;
  }

  function tabCerts(m) {
    var h = '<p class="col-note">' + esc(T('해금된 표창장 {0} / {1} · 조건을 달성하면 자동으로 발급돼요', m.certCount, m.certs.length)) + '</p>';
    var today = todayStr();
    m.certs.filter(function (c) { return c.got; }).forEach(function (c) {
      h += '<div class="col-cert" data-cert="' + c.id + '">' +
        '<span class="col-cert-k">' + esc(T('표 창 장')) + '</span>' +
        '<b class="col-cert-name">' + c.ic + ' ' + esc(T(c.name)) + '</b>' +
        '<p class="col-cert-to">' + esc(T('{0} 님', m.nick)) + '</p>' +
        '<p class="col-cert-reason">' + esc(T('위 사람은 {0}의 공로가 현저하므로 이에 표창합니다.', T(c.reason))) + '</p>' +
        '<div class="col-cert-foot"><span>' + esc(T('발급일 {0}', today)) + '</span><em>' + esc(T('보드게임 주식회사 대표이사 잼사장')) + '</em></div>' +
        '<div class="col-cert-seal">' + esc(T('직인')) + '</div>' +
        '<button type="button" class="col-cert-share" data-share="' + c.id + '">📣 ' + esc(T('자랑하기')) + '</button>' +
        '</div>';
    });
    m.certs.filter(function (c) { return !c.got; }).forEach(function (c) {
      h += '<div class="col-cert lock" data-cert="' + c.id + '"><span class="cl-ic">' + c.ic + '</span><span><b>🔒 ' + esc(T(c.name)) + '</b><small>' + esc(T('조건 · {0}', T(c.hint))) + '</small>' +
        (c.need > 1 ? '<i class="cl-bar" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, Math.round((c.now || 0) / c.need * 100))) + '%"></i></i>' : '') + '</span>' +
        (c.need > 1 ? '<em class="cl-n">' + Math.min(c.now || 0, c.need) + '/' + c.need + '</em>' : '') + '</div>';
    });
    return h;
  }

  function paint() {
    if (!root || !curModel) return;
    var m = curModel;
    root.querySelector('.col-sum').innerHTML =
      '<div><b>' + m.clearedCount + '/10</b><small>' + esc(T('상대 도감')) + '</small></div>' +
      '<div><b>' + m.titleCount + '/' + m.titleTotal + '</b><small>' + esc(T('칭호')) + '</small></div>' +
      '<div><b>' + m.badgeCount + '/' + m.badges.length + '</b><small>' + esc(T('배지')) + '</small></div>' +
      '<div><b>' + m.certCount + '/' + m.certs.length + '</b><small>' + esc(T('표창장')) + '</small></div>';
    root.querySelectorAll('.col-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === curTab); });
    var body = root.querySelector('.col-body');
    body.innerHTML = curTab === 'title' ? tabTitles(m) : curTab === 'cert' ? tabCerts(m) : tabOpp(m);
    body.scrollTop = 0;
    if (window.Cast3D) body.querySelectorAll('canvas.col-cast').forEach(function (cv) {
      try { Cast3D.draw2d(cv, +cv.dataset.rank || 1, { decor: m.deskPlaced }); } catch (e) {}
    });
  }

  function shareCert(cert) {
    if (!cert || !curModel) return;
    var msg = '📜 [표창장] ' + T(cert.name) + '\n' + curModel.nick + ' · ' + T(cert.reason) + '\n' + T('칼퇴 보드게임');
    try { if (api && api.onShare) { var r = api.onShare(msg, cert); if (r && r.then) r.then(function () {}); return; } } catch (e) {}
    try { if (window.Meta && Meta.share) { Meta.share(msg); return; } } catch (e) {}
    try {
      if (navigator.share) { navigator.share({ text: msg }).catch(function () {}); return; }
      if (navigator.clipboard) { navigator.clipboard.writeText(msg).then(function () { toast(T('복사했어요')); }, function () {}); return; }
    } catch (e) {}
    toast(T('표창장을 자랑해 보세요'));
  }

  function logTab(tab) { try { var t = window.Toss; if (t && t.log) t.log('collection_open', { tab: tab || curTab }); } catch (e) {} }

  function open(opts) {
    api = opts || {};
    style();
    if (root) { try { close(); } catch (e) {} }
    curModel = buildModel(walletOf(api));
    curTab = api.tab || 'opp';
    root = document.createElement('div');
    root.className = 'col-ov'; root.id = 'colOverlay';
    root.innerHTML =
      '<div class="col-box" role="dialog" aria-modal="true" aria-label="' + esc(T('📚 도감')) + '">' +
        '<div class="col-head"><b>' + esc(T('📚 도감')) + '</b><small>' + esc(T('직급별 상대 · 칭호 · 배지 · 표창장')) + '</small><button type="button" class="col-x" aria-label="' + esc(T('닫기')) + '">✕</button></div>' +
        '<div class="col-sum"></div>' +
        '<div class="col-tabs" role="tablist">' +
          '<button type="button" class="col-tab" data-tab="opp" role="tab">' + esc(T('직급별 상대')) + '</button>' +
          '<button type="button" class="col-tab" data-tab="title" role="tab">' + esc(T('칭호·배지')) + '</button>' +
          '<button type="button" class="col-tab" data-tab="cert" role="tab">' + esc(T('표창장')) + '</button>' +
        '</div>' +
        '<div class="col-body"></div>' +
      '</div>';
    document.body.appendChild(root);
    paint();
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t === root) { close(); return; }
      if (t.closest && t.closest('.col-x')) { close(); return; }
      var tb = t.closest && t.closest('.col-tab');
      if (tb) { curTab = tb.dataset.tab; paint(); logTab(curTab); return; }
      var wb = t.closest && t.closest('[data-wear]');
      if (wb) { var isOn = wear(wb.dataset.wear); paint(); toast(T(isOn ? '칭호를 달았어요' : '칭호를 뗐어요')); var nb = root.querySelector('[data-wear="' + wb.dataset.wear + '"]'); if (nb) nb.focus(); return; }
      var sb = t.closest && t.closest('[data-share]');
      if (sb) {
        var cert = curModel && curModel.certs.filter(function (c) { return c.id === sb.dataset.share; })[0];
        shareCert(cert); return;
      }
    });
    requestAnimationFrame(function () { if (root) root.classList.add('show'); });
    logTab(curTab);
    return root;
  }
  function close() {
    if (!root) return;
    var r = root; root = null;
    r.classList.remove('show');
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 220);
  }
  function isOpen() { return !!root; }

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && root) { e.preventDefault(); e.stopPropagation(); close(); }
  }, true);

  window.Collection = {
    open: open, close: close, worn: worn, isOpen: isOpen, toast: toast, model: function (w) { return buildModel(w || walletOf({})); },
    ROSTER: ROSTER, CAREER: CAREER, BADGES: BADGES, SPECIAL: SPECIAL, dayStr: dayStr
  };
})();
