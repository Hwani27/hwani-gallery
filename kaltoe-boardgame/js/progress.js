/* ===== 성장·랭크 — 레이팅(급/단), 추천 상대, 업적, 주간 미션, 첫 5분, 테마 해금 =====
   Rating is Elo against the CPU: each CPU strength 1..10 has a rating, "추천 상대" picks the strength
   that matches yours, so every game is close. Ranks are 급/단 (체스는 리그 이름). The Toss
   leaderboard gets the rating. Board/stone themes unlock as you climb. */
const Progress = (function () {
  const ID = window.GAME_ID;
  const G = { omok: () => Omok, othello: () => Othello, janggi: () => Janggi, baduk: () => Baduk, chess: () => ChessApp, uno: () => Uno }[ID]();
  const T = () => window.Toss || null;
  const START = 1000;
  const oppRating = s => 650 + s * 130;                                   // CPU strength 1..10 → 780..1950
  const LV_S = { 1: 2, 2: 5, 3: 9 };                                       // 쉬움/보통/어려움 ≈ strength
  const strengthFor = r => Math.max(1, Math.min(10, Math.round((r - 650) / 130)));

  // ---- ranks ----
  function rankOf(r) {
    if (ID === 'chess' || ID === 'uno') {
      const L = ID === 'uno'   // 원카드: 회사 직급
        ? [['인턴', 0], ['사원', 900], ['주임', 1000], ['대리', 1100], ['과장', 1250], ['차장', 1400], ['부장', 1550], ['이사', 1700], ['상무', 1850], ['사장', 2000]]
        : [['브론즈', 0], ['실버', 1000], ['골드', 1200], ['플래티넘', 1400], ['다이아', 1600], ['마스터', 1800], ['그랜드마스터', 2000]];
      let i = 0; while (i + 1 < L.length && r >= L[i + 1][1]) i++;
      const lo = L[i][1], hi = i + 1 < L.length ? L[i + 1][1] : lo + 200;
      return { name: L[i][0], lo, hi, idx: i, dan: i >= (ID === 'uno' ? 5 : 3) };
    }
    if (r < 800) return { name: '입문', lo: 0, hi: 800, idx: 0, dan: false };
    if (r < 1400) { const k = Math.max(1, 18 - Math.floor((r - 800) / (600 / 18))); const lo = 800 + (18 - k) * 600 / 18; return { name: k + '급', lo, hi: lo + 600 / 18, idx: 19 - k, dan: false }; }
    const dn = Math.min(9, 1 + Math.floor((r - 1400) / 70)); const lo = 1400 + (dn - 1) * 70;
    return { name: dn + '단', lo, hi: dn === 9 ? lo + 200 : lo + 70, idx: 19 + dn, dan: true };
  }

  // ---- themes (unlocked by rank) ----
  const THEMES = [
    { id: 'classic', name: '비자나무', need: 0, wood: null, stones: null },
    { id: 'kaya', name: '황금 카야', need: 1100, price: 300, wood: { base: '#d9ab5c', dark: 'rgba(140,90,30,1)', light: 'rgba(250,224,160,1)' }, stones: null },
    { id: 'ebony', name: '흑단', need: 1400, price: 600, wood: { base: '#5a3a24', dark: 'rgba(30,16,8,1)', light: 'rgba(140,96,60,1)' }, stones: { black: 0x0d0e10, white: 0xfffaf0 } },
    { id: 'jade', name: '비취', need: 1600, price: 1000, wood: { base: '#c99a52', dark: 'rgba(120,70,20,1)', light: 'rgba(246,214,150,1)' }, stones: { black: 0x123527, bRough: .25, white: 0xdff5e6 } },
    { id: 'royal', name: '왕실', need: 1800, price: 2000, wood: { base: '#7a1f1f', dark: 'rgba(50,8,8,1)', light: 'rgba(190,90,70,1)' }, stones: { black: 0x1a1a1a, bMetal: .2, white: 0xfff2c4 } },
  ];
  const THEME_KEY = ID + '_theme';
  try { const th = THEMES.find(t => t.id === localStorage.getItem(THEME_KEY)); if (th && th.id !== 'classic') window.BOARD_THEME = { wood: th.wood, stones: th.stones }; } catch (e) {}
  const owned = () => (Meta.data.themes = Meta.data.themes || {});
  const unlocked = th => (p().best || START) >= th.need || !!owned()[th.id];

  // ---- state ----
  const p = () => { const d = Meta.data; if (!d.prog) d.prog = { r: START, best: START, games: 0, ach: {}, week: '', wk: {}, onboarded: false, history: [] }; return d.prog; };
  const weekKey = () => { const n = Meta.dayNumber() + 3; return String(Math.floor(n / 7)); };   // weeks start Monday (KST)
  const wk = () => { const s = p(); if (s.week !== weekKey()) { s.week = weekKey(); s.wk = {}; } return s.wk; };

  // ---- achievements ----
  const ACH = [
    ['first_win', '첫 승리', 'CPU를 처음 이겼어요', 10, 'win', 'wins', 1], ['streak3', '3연승', 'CPU를 3번 연속 이겼어요', 15, 'win', 'streak', 3], ['streak10', '10연승', '10번 연속 승리', 60, 'win', 'streak', 10],
    ['beat_hard', '고수 격파', '어려움 CPU를 이겼어요', 40, 'win', null, 0], ['daily7', '일주일 개근', '오늘의 문제 7일 연속', 40, 'puz', 'day', 7], ['daily30', '한 달 개근', '오늘의 문제 30일 연속', 150, 'puz', 'day', 30],
    ['puzzles50', '문제 해결사', '문제 50개 풀이', 60, 'puz', 'puz', 50], ['friend_win', '우정의 승부', '친구 대국에서 승리', 20, 'etc', 'friend', 1], ['review5', '복기하는 습관', 'AI 복기 5번', 15, 'etc', 'review', 5],
    ['dan', ID === 'chess' ? '플래티넘 진입' : '입단', ID === 'chess' ? '플래티넘 리그 도달' : '첫 단 달성', 80, 'rate', null, 0], ['games100', '백전노장', '100판 완주', 60, 'play', 'games', 100],
    // 29차: 50종으로. 새 저장 항목 없이 이미 쌓인 전적·문제·복기 기록만 읽는다 (묶음, 재는 값, 목표)
    ['games10', '적응 완료', '10판 완주', 5, 'play', 'games', 10],
    ['games30', '단골 손님', '30판 완주', 15, 'play', 'games', 30],
    ['games200', '판 위의 달인', '200판 완주', 80, 'play', 'games', 200],
    ['games300', '정년 보장', '300판 완주', 100, 'play', 'games', 300],
    ['wins5', '몸풀기 끝', 'CPU를 5번 이기기', 5, 'win', 'wins', 5],
    ['wins10', '두 자릿수 승리', 'CPU를 10번 이기기', 10, 'win', 'wins', 10],
    ['wins25', '승리의 맛', 'CPU를 25번 이기기', 20, 'win', 'wins', 25],
    ['wins50', '승부사', 'CPU를 50번 이기기', 40, 'win', 'wins', 50],
    ['wins100', '백승 클럽', 'CPU를 100번 이기기', 60, 'win', 'wins', 100],
    ['wins200', '이백승 클럽', 'CPU를 200번 이기기', 100, 'win', 'wins', 200],
    ['streak5', '5연승', 'CPU를 5번 연속 이기기', 25, 'win', 'streak', 5],
    ['streak7', '7연승', 'CPU를 7번 연속 이기기', 40, 'win', 'streak', 7],
    ['streak15', '15연승', 'CPU를 15번 연속 이기기', 90, 'win', 'streak', 15],
    ['upset', '하극상', '레이팅이 200 이상 높은 상대 이기기', 10, 'win', null, 0],
    ['rate1100', '실력 상승', '레이팅 1100 도달', 5, 'rate', 'best', 1100],
    ['rate1250', '탄탄한 실력', '레이팅 1250 도달', 20, 'rate', 'best', 1250],
    ['rate1600', '고수의 길', '레이팅 1600 도달', 100, 'rate', 'best', 1600],
    ['rate1800', '최고의 실력', '레이팅 1800 도달', 140, 'rate', 'best', 1800],
    ['puz1', '첫 정답', '문제 1개 풀이', 5, 'puz', 'puz', 1],
    ['puz10', '문제 풀이 습관', '문제 10개 풀이', 5, 'puz', 'puz', 10],
    ['puz25', '문제 탐구자', '문제 25개 풀이', 30, 'puz', 'puz', 25],
    ['puz100', '문제 박사', '문제 100개 풀이', 80, 'puz', 'puz', 100],
    ['puz200', '문제 은행', '문제 200개 풀이', 120, 'puz', 'puz', 200],
    ['star3', '완벽한 풀이', '오늘의 문제에서 별 3개 받기', 10, 'puz', 'star', 3],
    ['daily3', '사흘 개근', '오늘의 문제 3일 연속', 5, 'puz', 'day', 3],
    ['daily14', '보름 가까이', '오늘의 문제 14일 연속', 70, 'puz', 'day', 14],
    ['review1', '첫 복기', 'AI 복기 1번', 5, 'etc', 'review', 1],
    ['review20', '복기 장인', 'AI 복기 20번', 40, 'etc', 'review', 20],
    ['friend5', '단짝', '친구 대국에서 5번 승리', 40, 'etc', 'friend', 5],
  ];
  ['잼꼬마', '잼인턴', '잼사원', '잼대리', '잼과장', '잼차장', '잼부장', '잼이사', '잼상무', '잼사장'].forEach((n, i) =>
    ACH.push(['opp' + (i + 1), i === 9 ? '최종 보스 격파' : n + ' 격파', n + ' 이기기', [5, 5, 5, 5, 10, 10, 15, 15, 20, 30][i], 'opp', 'opp:' + n, 1]));
  const ACH_GROUPS = [['play', '꾸준함'], ['win', '승리'], ['opp', '상대 격파'], ['rate', '실력'], ['puz', '문제'], ['etc', '복기·친구']];
  function achVal(key) {
    const d = Meta.data, s = p(), rec = d.records || {}, by = rec.byGame || {}, op = rec.byOpp || {};
    if (key.startsWith('opp:')) return (op[ID + ':' + key.slice(4)] || {}).w || 0;
    switch (key) {
      case 'games': return s.games || 0;
      // 사람과 둔 판은 빼고 CPU·승진 도전 승리만 센다
      case 'wins': return Object.keys(op).reduce((n, k) => n + (k.startsWith(ID + ':') && !/:(친구|사람)$/.test(k) ? op[k].w || 0 : 0), 0);
      case 'streak': return (by[ID] || {}).bestStreak || 0;
      case 'best': return s.best || START;
      case 'puz': return ((d.daily || {}).total || 0) + ((d.practice || {}).solved || 0);
      case 'day': return (d.daily || {}).best || 0;
      case 'star': return Math.max(0, ...Object.values((d.daily || {}).stars || {}).map(Number));
      case 'review': return d.reviews || 0;
      case 'friend': return (op[ID + ':친구'] || {}).w || 0;
    }
    return 0;
  }
  // 한 번에 여러 개가 열리면 알림 하나로 묶는다
  let achQ = [], achT = 0;
  function award(id, late) {
    const s = p(); if (s.ach[id]) return false;
    const a = ACH.find(x => x[0] === id); if (!a) return false;
    s.ach[id] = Date.now(); Meta.save(); Meta.addPoints(a[3]);
    if (window.Monetize) Monetize.log('achievement', { id });
    achQ.push(a);
    if (!achT) achT = setTimeout(() => { const q = achQ; achQ = []; achT = 0; const c = q.reduce((n, x) => n + x[3], 0);
      Meta.toast(q.length > 1 ? '🏅 업적 ' + q.length + '개 달성 (+' + c + ' 코인)' : '🏅 업적 달성 · ' + q[0][1] + ' (+' + c + ' 코인)', 2800); if (SFX.achieve) SFX.achieve(); const t = T(); if (t) t.haptic('success'); }, 1400);
    if (!late) checkAch();
    return true;
  }
  function checkAch() { ACH.forEach(a => { if (a[5] && !p().ach[a[0]] && achVal(a[5]) >= a[6]) award(a[0], true); }); }

  // ---- weekly missions ----
  const MISSIONS = [['play', '이번 주 10판 두기', 10, 30], ['puzzle', '문제 5개 풀기', 5, 30], ['win', '추천 상대·보통 이상 3번 이기기', 3, 40]];
  function bump(key, n) {
    const w = wk(); const m = MISSIONS.find(x => x[0] === key); if (!m) return;
    const before = w[key] || 0; w[key] = before + (n || 1); Meta.save();
    if (before < m[2] && w[key] >= m[2]) { Meta.addPoints(m[3]); setTimeout(() => { Meta.toast('🎯 주간 미션 완료 · ' + m[1] + ' (+' + m[3] + ' 코인)', 2800); if (SFX.achieve) SFX.achieve(); }, 2200); }
    if (key === 'puzzle') checkAch();
  }

  // ---- rating update ----
  function onEnd(info) {
    const s = p();
    if (info.mode === 'mail') { if (info.result === 'win') award('friend_win'); bump('play'); s.games++; Meta.save(); checkAch(); return; }
    if (!(info.mode === 'cpu' || info.mode === 'arcade')) return;
    const strength = info.mode === 'arcade' ? info.stage : info.level > 10 ? info.level - 10 : LV_S[info.level] || 5;
    const opp = oppRating(strength), score = info.result === 'win' ? 1 : info.result === 'draw' ? .5 : 0;
    const K = s.games < 15 ? 40 : s.games < 50 ? 24 : 16;
    const exp = 1 / (1 + Math.pow(10, (opp - s.r) / 400));
    // 직급(랭크 이름)은 내려가지 않아요: 지금까지 닿은 최고 레이팅으로 정해요. 레이팅 숫자는 그대로 오르내려요.
    const before = s.r, rb = rankOf(Math.max(before, s.best || 0));
    s.r = Math.max(100, Math.round(s.r + K * (score - exp)));
    s.games++; s.best = Math.max(s.best, s.r);
    s.history = (s.history || []).concat([[Date.now(), s.r]]).slice(-60);
    lastDelta = s.r - before; Meta.save();
    const t = T(); if (t) { const tot = Meta.APP ? Meta.totalScore() : null; t.submitScore(tot != null ? tot : s.r); }
    bump('play'); if (score === 1 && strength >= 5) bump('win');
    if (score === 1) award('first_win');
    if (score === 1 && strength >= 9) award('beat_hard');
    const st = Math.max(0, ...Object.values(Meta.data.cpu.streak || {}).map(Number)); if (st >= 3) award('streak3'); if (st >= 10) award('streak10');
    if (s.games >= 100) award('games100');
    const ra = rankOf(Math.max(s.r, s.best || 0));
    if (ra.dan) award('dan');
    if (score === 1 && opp - before >= 200) award('upset');
    checkAch();
    if (ra.idx > rb.idx) setTimeout(() => celebrate(ra, before), 3600);
    Meta.renderHub();
  }
  let lastDelta = 0;

  // ---- UI ----
  function celebrate(ra, before) {
    confetti(); if (SFX.levelup) SFX.levelup();
    const newly = THEMES.filter(th => th.need > (before || 0) && th.need <= p().r && !th.premium);
    Meta.modal({ icon: ra.dan ? '🥋' : '⬆️', kicker: '승급!', title: ra.name, sub: '레이팅 ' + p().r + (newly.length ? '\n새 테마가 열렸어요: ' + newly.map(t => t.name).join(', ') : ''),
      actions: [{ label: '친구에게 자랑하기', fn: () => Meta.share(`${Meta.NAME} ${ra.name} 달성! 🎉 (레이팅 ${p().r}) 나랑 한 판 할래?`) }, newly.length ? { label: '테마 바꾸기', fn: themeSheet } : { label: '확인' }] });
  }
  // 이긴 판에 흩날리는 조각은 게임마다 다르다 — 돌·원반·카드·말 (좋아하는 게임으로 이긴 느낌)
  const BITS = {
    omok: ['stone', ['#17181c', '#f4f1ea']], baduk: ['stone', ['#17181c', '#f4f1ea']], othello: ['disc', ['#17181c', '#f4f1ea']],
    chess: ['glyph', ['#fff3d6', '#f0cf7a', '#c9d4ea'], ['♚', '♛', '♜', '♝', '♞', '♟']],
    janggi: ['piece', ['#c8322b', '#1f7a4d'], ['車', '包', '馬', '象', '士', '兵']],
    uno: ['card', ['#e5484d', '#f2b632', '#30a46c', '#3b82f6']]
  };
  function drawBit(g, q, B) {
    const R = q.r * 1.7;
    if (B[0] === 'card') { g.scale(Math.cos(q.a * .7), 1); g.fillStyle = '#fff'; g.fillRect(-R * .75, -R * 1.1, R * 1.5, R * 2.2); g.fillStyle = q.c; g.fillRect(-R * .6, -R * .95, R * 1.2, R * 1.9); return; }
    if (B[0] === 'glyph') { g.rotate(Math.sin(q.a * .5) * .5); g.fillStyle = q.c; g.font = Math.round(R * 2.6) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.t + '\uFE0E', 0, 0); return; }
    if (B[0] === 'piece') { g.rotate(Math.sin(q.a * .5) * .5); g.fillStyle = '#f1dcae'; g.strokeStyle = '#8a6330'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 8; i++) { const t = Math.PI / 8 + i * Math.PI / 4; g.lineTo(Math.cos(t) * R * 1.2, Math.sin(t) * R * 1.2); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = q.c; g.font = '900 ' + Math.round(R * 1.4) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.t, 0, 1); return; }
    const f = Math.cos(q.a), flat = B[0] === 'disc' ? Math.max(.12, Math.abs(f)) : .78;   // 오셀로 원반은 뒤집히며 색이 바뀐다
    g.scale(1, flat); g.fillStyle = B[0] === 'disc' ? B[1][f > 0 ? 0 : 1] : q.c; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.stroke();
    if (B[0] === 'stone') { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-R * .32, -R * .35, R * .24, 0, 7); g.fill(); }
  }
  function confetti(game) {
    if (document.documentElement.classList.contains('a11y-motion')) return;   // 모션 줄이기면 흩날리지 않는다
    const c = document.createElement('canvas'); c.className = 'tg-confetti'; document.body.appendChild(c);
    const W = c.width = innerWidth * 2, H = c.height = innerHeight * 2, g = c.getContext('2d'), B = BITS[game];
    const pick = L => L[(Math.random() * L.length) | 0];
    const P = Array.from({ length: B ? 70 : 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 26, vy: -Math.random() * 34 - 10, r: 6 + Math.random() * 8, a: Math.random() * 6, c: pick(B ? B[1] : ['#ffe39a', '#f0cf7a', '#8ff0a4', '#9cc5ff', '#ff9a9a', '#fff']), t: B && B[2] ? pick(B[2]) : '' }));
    const t0 = performance.now();
    (function f(t) { const k = (t - t0) / 1000; g.clearRect(0, 0, W, H);
      P.forEach(q => { q.vy += 1.1; q.x += q.vx; q.y += q.vy; q.a += B ? .12 : .2; g.save(); g.translate(q.x, q.y); g.globalAlpha = Math.max(0, 1 - k / 2.6); if (B) drawBit(g, q, B); else { g.rotate(q.a); g.fillStyle = q.c; g.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); } g.restore(); });
      if (k < 2.6) requestAnimationFrame(f); else c.remove(); })(t0);
  }
  function playRated() {
    const s = strengthFor(p().r);
    if (ID === 'chess') G.start('cpu', 10 + s); else G.start('cpu', 10 + s);
    if (window.Monetize) Monetize.log('rated_start', { strength: s, rating: p().r });
  }
  // 레이팅은 1000에서 시작하니 막대도 거기서부터 잰다 (시작하자마자 91%로 보이던 것)
  const achRatio = (a, v) => { const lo = a[5] === 'best' ? START : 0; return Math.max(0, Math.min(1, (v - lo) / (a[6] - lo))); };
  function achSheet() {
    const box = document.createElement('div'); const s = p();
    const nDone = ACH.filter(a => s.ach[a[0]]).length;
    const ACH_BOX = document.createElement('div');
    ACH_BOX.innerHTML = `<p class="tg-note">${nDone} / ${ACH.length} 달성</p>`;
    ACH_GROUPS.forEach(([g, gn]) => {
      const L = ACH.filter(a => a[4] === g), hd = document.createElement('p'); hd.className = 'tg-note'; hd.style.marginTop = '14px';
      hd.innerHTML = `<b>${gn}</b> <span>${L.filter(a => s.ach[a[0]]).length} / ${L.length}</span>`; ACH_BOX.appendChild(hd);
      L.slice().sort((x, y) => (x[6] || 1e9) - (y[6] || 1e9)).forEach(a => ACH_BOX.appendChild(achRow(a))); });
    function achRow(a) { const done = !!s.ach[a[0]], bar = !done && a[5] && a[6] > 1, v = bar ? Math.min(a[6], achVal(a[5])) : 0;
        const row = document.createElement('div'); row.className = 'tg-row' + (done ? '' : ' dim');
        row.innerHTML = `<span class="t"><b>${done ? '🏅' : '🔒'} ${a[1]}</b><small>${a[2]}</small>${bar ? `<small>${v} / ${a[6]}</small><span class="tg-prog"><i style="width:${Math.round(achRatio(a, v) * 100)}%"></i></span>` : ''}</span><span class="tg-pill ${done ? 'win' : ''}">🪙 +${a[3]}</span>`; return row; }
    // 곧 달성: 조금이라도 진행한 것 중 가장 가까운 세 개를 맨 위에
    const near = ACH.filter(a => !s.ach[a[0]] && a[5] && a[6] > 1).map(a => [achRatio(a, achVal(a[5])), a]).filter(x => x[0] >= .3 && x[0] < 1).sort((x, y) => y[0] - x[0]).slice(0, 3);
    if (near.length) { const hd = document.createElement('p'); hd.className = 'tg-note'; hd.style.marginTop = '14px'; hd.innerHTML = '<b>곧 달성</b>'; ACH_BOX.firstChild.after(hd, ...near.map(x => { const el = achRow(x[1]); el.classList.remove('dim'); return el; })); }
    const h = document.createElement('p'); h.className = 'tg-note'; h.innerHTML = '<b>이번 주 미션</b>'; box.appendChild(h);
    const w = wk(); MISSIONS.forEach(m => { const v = Math.min(m[2], w[m[0]] || 0); const row = document.createElement('div'); row.className = 'tg-row';
      row.innerHTML = `<span class="t"><b>${v >= m[2] ? '✅' : '🎯'} ${m[1]}</b><small>${v} / ${m[2]}</small><span class="tg-prog"><i style="width:${Math.round(v / m[2] * 100)}%"></i></span></span><span class="tg-pill ${v >= m[2] ? 'win' : ''}">🪙 +${m[3]}</span>`; box.appendChild(row); });
    box.appendChild(ACH_BOX);
    Meta.sheet('업적·주간 미션', box);
  }
  // 테마 미리 보기 그림: 실제 판과 같은 색으로 나뭇결·판 줄·돌(장기는 말)을 작게 그린다 (2026-12-23)
  function themeArt(cv, th) {
    const x = cv.getContext && cv.getContext('2d'); if (!x) return; const W = cv.width, H = cv.height;
    const wd = th.wood || { base: '#c08a48', dark: 'rgba(110,64,20,1)', light: 'rgba(240,206,140,1)' }, st = th.stones || {};
    const hex = v => '#' + (v || 0).toString(16).padStart(6, '0'), B = st.black ? hex(st.black) : '#16171a', Wt = st.white ? hex(st.white) : '#f6f2ea';
    x.fillStyle = wd.base; x.fillRect(0, 0, W, H);
    x.lineWidth = 1.5; for (let i = 0; i < 9; i++) { x.strokeStyle = i % 2 ? wd.dark : wd.light; x.globalAlpha = .22; x.beginPath(); const y = H * (i + .5) / 9; x.moveTo(0, y); x.bezierCurveTo(W * .3, y - 5 + i, W * .6, y + 6 - i, W, y); x.stroke(); }
    x.globalAlpha = .75; x.strokeStyle = wd.dark; x.lineWidth = 1.5; const s = H / 3;
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(s * (i + .5), 0); x.lineTo(s * (i + .5), H); x.stroke(); } for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, s * (i + .5)); x.lineTo(W, s * (i + .5)); x.stroke(); }
    x.globalAlpha = 1;
    const stone = (cx, cy, c, hi) => { const r = s * .43; x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(cx + 1.5, cy + 2.5, r, 0, 7); x.fill();
      const g = x.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r); g.addColorStop(0, hi); g.addColorStop(.55, c); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
    const man = (cx, cy, t, c) => { const r = s * .52; x.fillStyle = 'rgba(0,0,0,.35)'; oct(cx + 1.5, cy + 2.5, r); x.fillStyle = '#f0dcae'; oct(cx, cy, r); x.strokeStyle = '#8a5a1e'; x.stroke(); x.fillStyle = c; x.font = '900 ' + Math.round(r * 1.15) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy + 1); };
    const oct = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); x.fill(); };
    if (ID === 'janggi') { man(s * 1.1, s * 1.8, '楚', '#1f6b4a'); man(s * 2.9, s * 1.1, '漢', '#b3261e'); }
    else { stone(s * .5, s * 1.5, B, '#8a8f98'); stone(s * 1.5, s * .5, Wt, '#ffffff'); stone(s * 2.5, s * 1.5, B, '#8a8f98'); stone(s * 1.5, s * 2.5, Wt, '#ffffff'); stone(s * 3.5, s * .5, B, '#8a8f98'); }
  }
  function themeSheet() {
    if (ID === 'chess') { const b = document.getElementById('themeBtn') || document.querySelector('[data-act-theme]'); Meta.closeModal(); if (b) { b.click(); return; } Meta.toast('게임 화면의 더보기에서 테마를 바꿀 수 있어요'); return; }
    const box = document.createElement('div'); let cur = 'classic'; try { cur = localStorage.getItem(THEME_KEY) || 'classic'; } catch (e) {}
    THEMES.forEach(th => { const ok = unlocked(th); const b = document.createElement('button'); b.type = 'button'; b.className = 'tg-row' + (ok ? '' : ' dim');
      b.innerHTML = `<canvas class="tg-art" width="132" height="96" aria-hidden="true"></canvas><span class="t"><b>${th.name}</b><small>${ok ? (cur === th.id ? '사용 중' : '눌러서 적용') : '🪙 ' + th.price.toLocaleString() + '코인 또는 ' + rankOf(th.need).name + ' 달성'}</small></span><span class="tg-pill ${cur === th.id ? 'go' : ''}">${ok ? (cur === th.id ? '✓' : '적용') : '🪙 ' + th.price}</span>`;
      try { themeArt(b.querySelector('canvas'), th); } catch (e) {}
      b.onclick = () => { if (!ok) { if (Meta.spend(th.price, 'theme_' + th.id)) { owned()[th.id] = 1; Meta.save(); Meta.toast('🎨 ' + th.name + ' 테마를 열었어요!'); Meta.closeSheet(); setTimeout(themeSheet, 250); } return; }
        try { localStorage.setItem(THEME_KEY, th.id); } catch (e) {} if (window.Monetize) Monetize.log('theme', { id: th.id }); location.reload(); };
      box.appendChild(b); });
    Meta.sheet('보드·돌 테마', box);
  }

  // ---- first 5 minutes ----
  const RULES = {
    omok: ['가로·세로·대각선으로 내 돌 5개를 먼저 이으면 이겨요', '흑은 3-3, 4-4, 6목 자리에 둘 수 없어요 (금수)', '막히면 💡힌트 — 첫 판은 무제한이에요'],
    janggi: ['상대 궁(漢)을 외통으로 잡으면 이겨요', '말을 누르면 갈 수 있는 자리가 표시돼요', '처음이면 "장기 배우기"로 말 움직임부터 익혀요'],
    baduk: ['돌로 집(빈 땅)을 더 많이 둘러싸면 이겨요', '숨 쉴 곳(활로)이 모두 막힌 돌은 따내져요', '처음엔 9줄 바둑판으로 시작해요'],
    chess: ['상대 킹을 체크메이트하면 이겨요', '말을 누르면 갈 수 있는 칸이 표시돼요', '막히면 💡힌트 — 첫 판은 무제한이에요'],
    uno: ['같은 부서(색)나 같은 숫자 카드를 내요', '손패를 먼저 다 내면 칼퇴 — 한 장 남으면 [칼퇴!], 안 외치면 야근!', '🏖️반차 ↩️반려 📎+2 🌙+4 특수 카드로 상대를 괴롭혀요'],
    othello: ['돌을 뒤집어 끝에 더 많은 돌을 차지하면 이겨요', '흑과 백 사이에 상대 돌을 끼워 두면 그 줄이 모두 뒤집혀요', '모서리를 잡으면 돌이 뒤집히지 않는 안정돌! 둘 곳이 없으면 한 번 쉬어요'],
  }[ID] || [];
  // ---- 첫 방문 안내: 별도 환영 시트 + 모드 선택 대신, 모드 화면 맨 위 카드 하나로 통합 ----
  //  스토리(프롤로그)는 그대로 보여 주고, 카드의 「바로 한 판」을 누르면 모드 화면을 거치지 않고 바로 대국이 시작된다.
  const QUICKP = () => !!(window.KALTOE_QUICK_LV || /[?&]quick=\d/.test(location.search));
  const FIRSTP = () => /[?&]first=1\b/.test(location.search);
  function needsWelcome() { const s = p(); return !s.onboarded && !(Meta.data.finished > 0) && !QUICKP(); }
  function finishOnboard() { const s = p(); s.onboarded = true; Meta.save(); }
  function startFirstMatch() {
    finishOnboard(); try { Meta.renderHub(); } catch (e) {}
    try { G.start('cpu', 11); } catch (e) {}
    setTimeout(() => Meta.toast('💡 막히면 힌트를 눌러 보세요 — 첫 판은 무제한', 3200), 1200);
  }
  function onboardLearn() {
    finishOnboard(); try { Meta.renderHub(); } catch (e) {}
    try {
      if (ID === 'uno' && typeof UnoTutorial !== 'undefined') UnoTutorial.open();
      else if (ID === 'janggi' && typeof JanggiTutorial !== 'undefined') JanggiTutorial.open();
      else if (ID === 'chess') { const c = document.querySelector('#modeCards [data-mode="training"]'); if (c) c.click(); }
    } catch (e) {}
  }
  function welcomeHTML() {
    if (!needsWelcome()) return '';
    const rules = RULES.map(x => `<li>${x}</li>`).join('');
    let more = '';
    if (ID === 'uno') more = '<button type="button" class="tg-f1-mini" data-first="learn">📖 규칙 배우기</button>';
    else if (ID === 'janggi') more = '<button type="button" class="tg-f1-mini" data-first="learn">🐴 장기 배우기</button>';
    else if (ID === 'chess') more = '<button type="button" class="tg-f1-mini" data-first="learn">🎓 트레이닝으로 배우기</button>';
    return `<div class="tg-f1-head"><span class="tg-f1-ic">${{ omok: '⚫', othello: '⚪', janggi: '將', baduk: '◍', chess: '♛', uno: '🃏' }[ID] || '🎮'}</span><span class="tg-f1-t"><b>환영해요!</b><em>${Meta.NAME} 시작하기</em></span></div>` +
      `<ul class="tg-f1-rules">${rules}</ul>` +
      `<div class="tg-f1-act"><button type="button" class="tg-f1-go" data-first="go">▶ 바로 한 판 (쉬운 상대)</button>${more}</div>` +
      `<button type="button" class="tg-f1-later" data-first="hide">둘러볼게요</button>`;
  }
  function onboardAct(k) {
    if (k === 'go') startFirstMatch();
    else if (k === 'hide') { finishOnboard(); try { Meta.renderHub(); } catch (e) {} }
    else if (k === 'learn') onboardLearn();
  }
  window.KaltoeOnboard = { html: welcomeHTML, act: onboardAct, needs: needsWelcome };
  function onboarding() {
    if (QUICKP()) return;
    if (!FIRSTP()) return;                       // 보통 길: 모드 화면의 첫 방문 카드가 안내를 맡는다
    // 홈의 「처음이라면 · 한 판」 동선: 프롤로그(있으면)를 보고 난 뒤 바로 쉬운 상대와 한 판
    let n = 0;
    const waitFirst = () => {
      const sc = document.getElementById('tgScene');
      if (sc && sc.classList.contains('show')) { if (n++ < 1200) return setTimeout(waitFirst, 250); }
      startFirstMatch();
    };
    setTimeout(waitFirst, 900);
  }

  // 처음 5분: 아직 승진한 적이 없으면 첫 승리(또는 두 번째 판) 뒤 결과 화면에서 승진 도전 1단계로 바로 잇는다 → 세 판 안에 첫 승진
  Meta.addResultButton((R, btn, last) => {
    const i = last && last.info; if (!i || i.mode !== 'cpu' || typeof G.startStage !== 'function') return;
    const done = Meta.data.finished || 0; if (((Meta.data.growth || {}).career || 0) > 0 || done > 6 || !(i.result === 'win' || done >= 2)) return;
    const b = btn('pri', 'next', '첫 승진 도전하기', 'firststage', () => { if (window.UIX && UIX.closeResult) UIX.closeResult(true); if (Meta.unlock) Meta.unlock('card:arcade'); if (window.Monetize) Monetize.log('first_stage', {}); G.startStage(1); });
    if (b && b.parentNode) { const re = b.parentNode.querySelector('[data-act=rematch]'); if (re) re.classList.remove('pri'); b.parentNode.insertBefore(b, b.parentNode.firstChild); }
  });

  // ---- hub card ----
  Meta.addHubPart({
    act: 'rated', top: true,
    html: () => {
      const s = p(), rk = rankOf(Math.max(s.r, s.best || 0)), pct = Math.max(4, Math.min(100, Math.round((s.r - rk.lo) / (rk.hi - rk.lo) * 100)));
      const d = lastDelta ? ` <em class="${lastDelta > 0 ? 'up' : 'dn'}">(${lastDelta > 0 ? '+' : ''}${lastDelta})</em>` : '';
      const pay = window.Office ? Office.payText(s.r) : '';
      const bump = window.Office && lastDelta ? Office.payDelta(lastDelta) : '';
      return `<div class="tg-rank"><div class="tg-rank-top"><span class="tg-badge" aria-hidden="true"></span><span class="t"><b>${pay || rk.name}</b><small>${rk.name} · 레이팅 ${s.r}${d}${bump ? ' · ' + bump : ''} · ${s.games}판</small></span>
        <button type="button" data-act="ach">업적 ${Object.keys(s.ach).length}</button>${ID === 'uno' ? '' : '<button type="button" data-act="theme">테마</button>'}</div>
        <span class="tg-prog"><i style="width:${pct}%"></i></span>
        <button type="button" class="tg-btn pri tg-rated" data-act="rated">실력에 맞는 상대와 한 판</button></div>`;
    },
    click: playRated,
  });
  Meta.addHubPart({ act: 'ach', html: () => '', click: achSheet });
  Meta.addHubPart({ act: 'theme', html: () => '', click: themeSheet });
  Meta.onEnd(onEnd);

  // HUD names for the rated CPU ("CPU 6단계")
  const prevNames = window.UIX_SIDE_NAMES;
  window.UIX_SIDE_NAMES = g => {
    const r = prevNames && prevNames(g); if (r) return r;
    if (g !== ID) return null; const st = G.state(); if (st.mode !== 'cpu' || !(st.level > 10)) return null;
    const S = { omok: ['흑', '백'], othello: ['흑', '백'], janggi: ['초', '한'], baduk: ['흑', '백'], chess: ['은색', '검은색'] }[ID];
    if (!S) return null;   // 원카드는 자리 이름(잼 캐릭터)을 따로 쓴다
    return [['나', S[0]], ['CPU ' + (st.level - 10) + '단계', S[1]]];
  };
  const ready = Meta.init(G).then(() => { p(); Meta.renderHub(); onboarding(); });
  return { ready, rankOf, rating: () => p().r, lastChange: () => lastDelta || 0, award, bump, checkAch, themeSheet, achSheet, confetti, playRated };
})();

window.Progress = Progress;
