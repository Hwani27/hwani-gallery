/* ===== Meta layer — what makes people come back: points, CPU win streaks, daily challenge,
   Toss leaderboard, sharing, interstitial ads between games, Toss back button.
   Game-agnostic: each game passes its object (Omok / Janggi / Baduk) to Meta.init(). ===== */
const Meta = (function () {
  const ID = window.GAME_ID;
  const NAME = { omok: '오목', othello: '오셀로', janggi: '장기', baduk: '바둑', chess: '체스', uno: '원카드' }[ID] || ID;
  const setupEl = () => document.getElementById(ID === 'chess' ? 'setup' : ID + 'Setup');
  const isHidden = el => !el || el.classList.contains('hidden') || el.style.display === 'none';
  const LV0 = { 1: '쉬움', 2: '보통', 3: '어려움' };
  const LV = new Proxy(LV0, { get: (o, k) => (+k > 10 ? 'CPU ' + (k - 10) + '단계' : o[k]) });
  const KEY = 'meta';
  let G = null, d = null, daily = null; const endListeners = [], hubParts = [], resultBtns = [], resultStatFns = [];
  const T = () => window.Toss || null;

  const blank = () => ({ points: 0, finished: 0, sinceAd: 0, rec: { w: 0, l: 0, d: 0 }, records: { byGame: {}, byOpp: {} }, cpu: { streak: {}, best: {}, wins: {} }, stageFirst: {}, daily: { last: '', streak: 0, best: 0, total: 0 }, practice: { idx: 0, solved: 0 } });
  async function load() { const v = await Store.get(ID + '_' + KEY); d = Object.assign(blank(), v || {}); d.points = Number(d.points) || 0; d.cpu = Object.assign(blank().cpu, d.cpu || {}); d.daily = Object.assign(blank().daily, d.daily || {}); d.practice = Object.assign(blank().practice, d.practice || {}); d.records = Object.assign(blank().records, d.records || {}); await loadWallet(); }
  // 합본 앱(APP_MODE): 코인·출석·초대는 모든 게임이 같은 지갑을 쓴다; 게임별 레이팅은 홈 화면과 종합 순위표용
  const APP = !!window.APP_MODE; let wallet = null;
  async function loadWallet() { if (!APP) return; wallet = (await Store.get('app_wallet')) || { points: 0, growth: null, games: {} };
    d.points = Number(wallet.points) || 0; if (wallet.growth) d.growth = wallet.growth;
    // 전적(승·패·무)도 게임들이 같은 지갑을 쓴다 — 사원증 카드가 한 숫자로 나온다
    if (wallet.rec) d.rec = Object.assign({ w: 0, l: 0, d: 0 }, wallet.rec);
    if (wallet.records) d.records = Object.assign({ byGame: {}, byOpp: {} }, wallet.records); }
  function saveWallet() { if (!APP || !wallet) return; wallet.points = d.points; wallet.growth = d.growth || wallet.growth; wallet.last = ID;
    wallet.rec = d.rec || wallet.rec; wallet.records = d.records || wallet.records;
    const pr = d.prog; wallet.games = wallet.games || {};
    if (pr) wallet.games[ID] = { r: pr.r, best: pr.best, games: pr.games, rank: window.Progress && Progress.rankOf ? Progress.rankOf(Math.max(pr.r, pr.best || 0)).name : '' };
    Store.set('app_wallet', wallet); }
  // 종합 점수 = 플레이한 게임들의 레이팅 합 (여러 게임을 할수록 올라간다)
  function totalScore() { if (!APP || !wallet) return null; saveWallet(); return Object.values(wallet.games || {}).filter(g => g.games > 0).reduce((a, g) => a + g.r, 0); }
  const save = () => { Store.set(ID + '_' + KEY, d); saveWallet(); };

  // ---- dates in Korea time (the daily puzzle flips at midnight KST for everyone) ----
  function kstKey(offsetDays) { const t = new Date(Date.now() + 9 * 3600e3 + (offsetDays || 0) * 864e5); return t.toISOString().slice(0, 10); }
  function dayNumber() { return Math.floor((Date.now() + 9 * 3600e3) / 864e5); }

  // ---- points / leaderboard ----
  function addPoints(n) { if (!n) return; if (n > 0 && typeof window.COIN_MULT === 'function') n = Math.round(n * (window.COIN_MULT() || 1)); d.points += n; save(); const t = T(); if (t && !window.Progress) t.submitScore(d.points); }
  // 🪙 코인: the points balance is a currency spent on hints, themes, continues
  function spend(n, what) {
    if (d.points < n) { toast('🪙 코인이 부족해요 (보유 ' + (Number(d.points) || 0).toLocaleString() + ')'); return false; }
    d.points -= n; save(); renderHub(); if (typeof SFX !== 'undefined' && SFX.pop) SFX.pop();
    const t = T(); if (t) t.log('coin_spend', { game: ID, what: what || '', n }); return true;
  }

  // ---- 책상 꾸미기 (growth.desk) — 코인으로 소품을 사고 책상에 배치한다 (Cast3D.DESK) ----
  function deskState() { const g = d.growth = d.growth || {}; const ds = g.desk = g.desk || {}; ds.owned = ds.owned || {}; ds.placed = ds.placed || {}; return ds; }
  function buyDesk(id) {
    const items = (window.Cast3D && Cast3D.DESK) || []; const it = items.filter(x => x.id === id)[0]; if (!it) return false;
    const ds = deskState(); if (ds.owned[id]) return false;
    if (!spend(it.price, 'desk_' + id)) return false;
    ds.owned[id] = dayNumber(); ds.placed[id] = 1; save(); renderHub();
    toast(it.ic + ' ' + it.name + ' 구매 완료! 책상에 자리를 잡았어요', 2400);
    return true;
  }
  function toggleDesk(id) {
    const ds = deskState(); if (!ds.owned[id]) return false;
    if (ds.placed[id]) delete ds.placed[id]; else ds.placed[id] = 1;
    save(); renderHub(); if (window.Cast3D && Cast3D.setDesk) Cast3D.setDesk(null);
    return !!ds.placed[id];
  }

  // ---- toast ----
  let toastEl = null, toastT = 0;
  function toast(msg, ms) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'tg-toast'; document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), ms || 2200);
  }

  // ---- 단계별 메뉴 열기: 처음엔 '바로 한 판'과 '오늘의 문제'만, 판을 둘수록 하나씩 열린다 ----
  const UNLOCK = [   // [필요 횟수(대국+문제), 열리는 것들, 이름]
    [1, ['attend', 'stats', 'chest'], '출석 체크 · 코인'],
    [2, ['card:arcade', 'overtime'], '오늘의 특근'],
    [3, ['rush', 'card:pvp'], ID === 'uno' ? '하우스룰' : '퍼즐 러시'],
    [5, ['friend', 'invite'], '친구 대국'],
    [7, ['other'], '다른 게임'],
  ].filter(u => !(window.APP_MODE && u[1][0] === 'other'));
  const GATED = {}; UNLOCK.forEach(([n, acts]) => acts.forEach(a => { GATED[a] = n; }));
  // 합본 앱에서는 전적처럼 메뉴 열기도 여섯 게임이 함께 센다 — 오목을 열 판 둔 사람이 장기에서 출석을 다시 여는 일이 없게
  const sharedN = () => APP ? Object.values((d.records && d.records.byGame) || {}).reduce((a, r) => a + (r.w || 0) + (r.l || 0) + (r.d || 0), 0) : 0;
  const progressN = () => Math.max((d.finished || 0) + (d.daily.total || 0) + (d.practice.solved || 0), sharedN());
  const isOpen = a => !(a in GATED) || progressN() >= GATED[a] || !!(d.unlocked && d.unlocked[a]);
  function unlock(a) { d.unlocked = d.unlocked || {}; if (!d.unlocked[a]) { d.unlocked[a] = 1; save(); renderHub(); } }
  let fresh = {};
  function checkUnlocks(before) {
    const now = progressN(); const got = UNLOCK.filter(([n]) => before < n && now >= n);
    if (!got.length) return;
    got.forEach(([, acts]) => acts.forEach(a => { fresh[a] = 1; }));
    setTimeout(() => { toast('🔓 새 메뉴가 열렸어요 · ' + got.map(g => g[2]).join(', '), 3200); if (typeof SFX !== 'undefined' && SFX.levelup) SFX.levelup(); }, 1600);
  }
  function nextLock() { const n = progressN(); return UNLOCK.find(([k]) => n < k); }
  const MODE_CARDS = { arcade: ['승진 도전', '스테이지', '스테이지 모드', '아케이드'], pvp: ['사람 vs 사람'] };
  function gateModeCards(setup) {
    setup.querySelectorAll('[data-unlock]').forEach(e => { e.style.display = isOpen(e.dataset.unlock) ? '' : 'none'; });
    setup.querySelectorAll('h3').forEach(h => {
      const t = h.textContent.trim(); const k = Object.keys(MODE_CARDS).find(k => MODE_CARDS[k].includes(t)); if (!k) return;
      const card = h.closest('.card, .mcard, [class*=card]') || h.parentNode;
      card.style.display = isOpen('card:' + k) ? '' : 'none';
      card.classList.toggle('tg-new', !!fresh['card:' + k]);
    });
  }

  // ---- 전적: 게임별 · 상대별 승/패/무 누적 (지갑에 저장돼 네 게임이 함께 본다) ----
  function opponentOf(info) {
    if (info.mode === 'arcade') { const c = window.Characters && Characters.ofStrength(info.stage || 1); return c ? c.name : '승진 ' + (info.stage || 1) + '단계'; }
    if (info.mode === 'cpu') {
      if (info.level > 10) { const c = window.Characters && Characters.ofStrength(info.level - 10); return c ? c.name : 'CPU ' + (info.level - 10) + '단계'; }
      return 'CPU ' + (LV[info.level] || info.level);
    }
    return info.mode === 'mail' ? '친구' : '사람';
  }
  function bumpRec(map, key, result, extra) {
    const r = map[key] = Object.assign({ w: 0, l: 0, d: 0 }, map[key] || {}, extra || {});
    if (result === 'win') r.w++; else if (result === 'lose') r.l++; else r.d++;
    return r;
  }
  function recordGame(info) {
    d.records = Object.assign({ byGame: {}, byOpp: {} }, d.records || {});
    const opp = opponentOf(info);
    const ai = info.mode === 'cpu' || info.mode === 'arcade';
    const prev = d.records.byGame[ID] || {};
    const ex = { game: ID };
    // Phase 5 전적 통계: AI 대국만 최고 연승(연속 승) · 최단 승리(가장 적은 수로 이긴 판)를 쌓는다
    if (ai) {
      let ws = prev.wstreak || 0, bs = prev.bestStreak || 0, mw = prev.minWin || 0;
      if (info.result === 'win') { ws++; if (ws > bs) bs = ws; if (typeof info.plies === 'number' && info.plies > 0 && (!mw || info.plies < mw)) mw = info.plies; }
      else if (info.result === 'lose') ws = 0;
      ex.wstreak = ws; ex.bestStreak = bs; if (mw) ex.minWin = mw;
    }
    bumpRec(d.records.byGame, ID, info.result, ex);
    return bumpRec(d.records.byOpp, ID + ':' + opp, info.result, { game: ID, opp });
  }
  const recLine = r => r ? `${r.w}승 ${r.l}패${r.d ? ' ' + r.d + '무' : ''}` : '0승 0패';
  const winRate = r => { const n = r ? r.w + r.l + r.d : 0; return n ? Math.round(r.w / n * 100) : 0; };
  function gameStats(r) {
    r = r || {};
    return { w: r.w || 0, l: r.l || 0, d: r.d || 0, n: (r.w || 0) + (r.l || 0) + (r.d || 0), winRate: winRate(r), bestStreak: r.bestStreak || 0, minWin: r.minWin || 0 };
  }
  function recordSheet() {
    const recs = (d && d.records) || { byGame: {}, byOpp: {} };
    const GN = { omok: '오목', othello: '오셀로', janggi: '장기', baduk: '바둑', chess: '체스', uno: '원카드' };
    const ORDER = ['omok', 'othello', 'janggi', 'baduk', 'chess', 'uno'];
    const box = document.createElement('div');
    const games = Object.values(recs.byGame || {});
    const tot = games.reduce((a, r) => ({ w: a.w + r.w, l: a.l + r.l, d: a.d + r.d }), { w: 0, l: 0, d: 0 });
    const bestAll = games.reduce((m, r) => Math.max(m, r.bestStreak || 0), 0);
    const all = gameStats(tot), bar = r => `<span class="tg-wl" aria-hidden="true"><i class="w" style="flex:${r.w}"></i><i class="d" style="flex:${r.d}"></i><i class="l" style="flex:${r.l}"></i></span>`;
    let h = all.n ? `<div class="ye-nums"><div><b>${all.n}</b><small>둔 판</small></div><div><b>${all.winRate}%</b><small>승률</small></div><div><b>${bestAll}</b><small>최고 연승</small></div></div>
      <div class="tg-stat-sum">${bar(all)}<small>${recLine(tot)}</small></div>` : '<div class="ye-card"><b>아직 둔 판이 없어요</b><p>한 판 두면 여기에 기록이 쌓여요.</p></div>';
    if (window.YearEnd && all.n) h += '<button type="button" class="ye-open">🧾 연말 정산 보기</button>';
    const st = {}; ORDER.forEach(g => { st[g] = gameStats((recs.byGame || {})[g]); });
    const played = ORDER.filter(g => st[g].n).sort((a, b) => st[b].n - st[a].n), rest = ORDER.filter(g => !st[g].n);
    if (played.length) h += '<p class="tg-note"><b>게임별</b></p><div class="tg-stat-grid">' + played.map(g => {
      const q = st[g];
      const sub = `<span class="tg-st">${recLine(q)}</span>` + (q.bestStreak ? ` · <span class="tg-st">최고 ${q.bestStreak}연승</span>` : '') + (q.minWin ? ` · <span class="tg-st">최단 승리 ${q.minWin}수</span>` : '');
      return `<div class="tg-row tg-stat"><span class="t"><b>${GN[g]}</b><small>${sub}</small>${bar(q)}</span><em class="tg-rb">${q.winRate}%</em></div>`;
    }).join('') + '</div>';
    if (rest.length) {
      const go = typeof window.kaltoeGoGame === 'function';
      h += '<p class="tg-note"><b>아직 안 둔 게임</b></p><div class="tg-un">' + rest.map(g => go && g !== ID ? `<button type="button" data-un="${g}">${GN[g]}</button>` : `<span>${GN[g]}</span>`).join('') + '</div>';
    }
    const opps = Object.values(recs.byOpp || {}).sort((a, b) => (b.w + b.l + b.d) - (a.w + a.l + a.d));
    if (opps.length) h += '<p class="tg-note"><b>상대별</b></p>' + opps.map(r => `<div class="tg-row"><span class="t"><b>${r.opp}</b><small>${GN[r.game] || r.game} · ${recLine(r)} · 승률 ${winRate(r)}%</small></span></div>`).join('');
    box.innerHTML = h;
    const ye = box.querySelector('.ye-open'); if (ye) ye.onclick = () => YearEnd.open();
    box.querySelectorAll('[data-un]').forEach(b => { b.onclick = () => { closeSheet(); window.kaltoeGoGame(b.dataset.un, ''); }; });
    sheet('📊 전적 통계', box);
  }

  // ---- results from the game (called by the game's onEnd hook) ----
  let lastResult = null;
  function onGameEnd(info) {
    const pBefore = progressN(); d.finished++; d.sinceAd++;
    // 사원증 카드용 전적: 사람과의 한 화면 대국은 빼고 AI(CPU·스테이지) 대국만 센다
    if (info.mode === 'cpu' || info.mode === 'arcade') {
      d.rec = Object.assign({ w: 0, l: 0, d: 0 }, d.rec || {});
      if (info.result === 'win') d.rec.w++; else if (info.result === 'lose') d.rec.l++; else d.rec.d++;
    }
    const oppRec = recordGame(info);   // 게임별·상대별 전적 (사람/친구 대국 포함)
    let gained = 0, extra = [], streakBonus = null, consol = '';
    if (info.mode === 'cpu') {
      const lv = info.level, s = d.cpu.streak;
      if (info.result === 'win') {
        s[lv] = (s[lv] || 0) + 1; d.cpu.wins[lv] = (d.cpu.wins[lv] || 0) + 1;
        if (s[lv] > (d.cpu.best[lv] || 0)) { d.cpu.best[lv] = s[lv]; if (s[lv] >= 2) extra.push('최고 기록'); }
        gained = (lv > 10 ? Math.max(1, Math.round((lv - 10) * 0.9)) : ({ 1: 1, 2: 3, 3: 8 }[lv] || 1)) + Math.floor(s[lv] / 3);
      } else if (info.result === 'lose') s[lv] = 0;
      // 연승 보너스(난이도 상관없이 CPU 대국 연속 승리): 3·5·10연승, 그 뒤 5연승마다 한 번씩 코인을 더 준다.
      // 무승부는 연승을 끊지 않고, 지면 처음부터.
      if (info.result === 'win') {
        d.cpu.run = (d.cpu.run || 0) + 1;
        const n = d.cpu.run, bonus = n === 3 ? 5 : n === 5 ? 10 : n === 10 ? 20 : (n > 10 && n % 5 === 0) ? 20 : 0;
        if (bonus) { gained += bonus; streakBonus = { n: n, coins: bonus }; }
      } else if (info.result === 'lose') d.cpu.run = 0;
      // 무승부·끝까지 둔 패배도 조금 보상(기권은 제외): 무승부 +2, 끝까지 둔 패배 +1
      if (info.result === 'draw') { gained += 2; consol = '🤝 무승부 +2'; }
      else if (info.result === 'lose' && !info.resign) { gained += 1; consol = '💪 끝까지 둔 판 +1'; }
    } else if (info.mode === 'arcade' && info.result === 'win' && !d.stageFirst[info.stage]) {
      d.stageFirst[info.stage] = 1; gained = 2 * info.stage;
    }
    checkUnlocks(pBefore);
    const nxt = info.mode === 'arcade' ? Math.min(10, (info.stage || 1) + (info.result === 'win' ? 1 : 0)) : 0;
    const who = window.Characters && nxt ? Characters.ofStrength(nxt) : null;
    lastResult = { info, gained, extra, streakBonus, consol, next: who ? who.name : '', rating: 0, opp: opponentOf(info), oppRec: Object.assign({}, oppRec) };
    save(); addPoints(gained); renderHub();
    endListeners.forEach(f => { try { f(info); } catch (e) { console.error(e); } });
    const rate = window.Progress && Progress.lastChange ? Progress.lastChange() : 0;
    if (lastResult) lastResult.rating = rate || 0;
    window.__kaltoeHero = { rank: info.result === 'win' ? (nxt || 2) : 7, walk: info.result !== 'win', win: info.result === 'win', next: who ? who.name : '', coins: gained, rating: rate || 0 };
    if (window.Haptics) Haptics.fire(info.result === 'win' ? 'success' : 'basicMedium');
    else { const t = T(); if (t) t.haptic(info.result === 'win' ? 'success' : 'basicMedium'); }
    if (window.Resume) { try { Resume.clear(); } catch (e) {} }   // 끝난 대국은 이어두지 않는다
  }
  // chips on the result card
  function resultStats(g, kind) {
    const r = lastResult; if (!r) return [];
    const out = [];
    if (r.next && !(window.__kaltoeHero && window.__kaltoeHero.next)) out.unshift('다음 상대 ' + r.next);   // 제목 아래 줄에 이미 나온다
    if (r.rating) out.unshift((r.rating > 0 ? '+' : '') + r.rating + ' 레이팅');
    if (r.gained) out.unshift('+' + r.gained + ' 코인');
    if (r.streakBonus) out.unshift('🔥 ' + r.streakBonus.n + '연승 보너스 +' + r.streakBonus.coins);
    if (r.consol) out.unshift(r.consol);
    if (r.oppRec) out.push(r.opp + ' 상대 ' + recLine(r.oppRec));
    if (r.info.mode === 'cpu') { const s = d.cpu.streak[r.info.level] || 0; if (s >= 1) out.push(LV[r.info.level] + ' ' + s + '연승' + (r.extra.length ? ' · 최고' : '')); }
    resultStatFns.forEach(f => { try { const x = f(r); if (x) out.push(x); } catch (e) {} });
    return out;
  }
  function summaryText(r) {
    const info = r && r.info; if (!info) return '';
    const T = (s) => window.I18N ? I18N.t(s) : s;
    const ml = info.mode === 'arcade' ? T('승진 도전 ' + (info.stage || 1) + '단계')
      : info.mode === 'cpu' ? (info.level >= 11 ? T('레이팅전') : 'CPU ' + T(LV[info.level] || String(info.level)))
      : info.mode === 'pvp' ? T('2인 대전') : info.mode === 'mail' ? T('친구 대국') : '';
    const res = info.result === 'win' ? '🏆 ' + T('승리!') : info.result === 'lose' ? T('패배') : info.result === 'draw' ? T('무승부') : T('대국 종료');
    const lines = ['🎲 ' + T('칼퇴 보드게임') + ' · ' + T(NAME) + (ml ? ' · ' + ml : ''),
      res + (typeof info.plies === 'number' && info.plies > 0 ? ' · ' + T(info.plies + '수') : '')];
    if (r.opp) lines.push(T('상대: ' + r.opp));
    if (r.gained) lines.push('+' + r.gained + ' ' + T('코인'));
    if (r.rating) lines.push(T('레이팅') + ' ' + (r.rating > 0 ? '+' : '') + r.rating);
    if (r.next) lines.push(T('다음 상대: ' + r.next));
    return lines.join('\n');
  }
  function copySummary(r) {
    const text = summaryText(r); if (!text) return;
    const ok = () => toast('결과를 복사했어요. 친구에게 붙여넣기 해보세요');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, () => toast(text)); return; }
    } catch (e) {}
    toast(text);
  }
  // 대국 종료 결과 카드의 원탭 「다음 상대」: 승진 도전은 다음 스테이지 버튼이 이미 있고, 여기서는 CPU 난이도·레이팅전을 잇는다
  function nextOpponent(r) {
    const info = r && r.info; if (!info) return null;
    if (info.mode === 'cpu') {
      const lv = info.level;
      if (lv >= 11) return { fn: () => { if (window.Progress && Progress.playRated) Progress.playRated(); } };
      if (lv >= 1 && lv < 3) {
        let skip = false;
        try { const dc = JSON.parse(localStorage.getItem('kaltoe_dc') || '{}')[ID]; if (dc && dc.lv === lv && dc.w >= 3) skip = true; } catch (e) {}
        if (skip) return null;   // 같은 난이도 3연승이면 난이도 코치의 「더 어렵게 도전」과 겹치지 않게 한다
        return { fn: () => { try { if (G.startCpu) G.startCpu(lv + 1); else G.start('cpu', lv + 1); } catch (e) {} } };
      }
    }
    return null;
  }
  function resultButtons(R, btn) {
    offerRetry(R, btn);
    resultBtns.forEach(f => { try { f(R, btn, lastResult); } catch (e) { console.error(e); } });
    const r = lastResult; if (!r) return;
    // Phase 5: 결과 요약 복사(외부 링크 없음) · 다음 상대 원탭
    btn('', 'log', '결과 복사', 'copysum', () => copySummary(r));
    const no = nextOpponent(r);
    if (no) btn('', 'next', '다음 상대', 'nextopp', () => { try { if (window.UIX && UIX.closeResult) UIX.closeResult(true); } catch (e) {} try { no.fn(); } catch (e) {} });
    if (r.info.result !== 'win' || r.info.mode === 'mail') return;
    const s = r.info.mode === 'cpu' ? (d.cpu.streak[r.info.level] || 0) : 0;
    const msg = r.info.mode === 'cpu'
      ? `${NAME} CPU(${LV[r.info.level]})를 ${s > 1 ? s + '연승으로 ' : ''}이겼어요! 나랑 한 판 할래요?`
      : r.info.mode === 'arcade' ? `${NAME} 스테이지 ${r.info.stage} 클리어! 너도 깰 수 있어?` : `${NAME} 한 판 이겼어요!`;
    btn('', 'share', '자랑하기', 'share', () => share(msg));
  }
  // Registered below so a loss can offer the retry before the share button is the only extra.
  function offerRetry(R, btn) {
    const r = lastResult;
    if (!r || r.info.mode !== 'arcade' || r.info.result === 'win' || r.info.result === 'draw') return;
    if (!window.Monetize || !Monetize.reward) return;
    if (Monetize.adWord && !Monetize.adWord()) return;      // 광고가 없으면 '다시 하기'와 똑같은 단추라 두지 않는다
    btn('', 'play', (window.Monetize && Monetize.adWord ? Monetize.adWord() : '광고 보고 ') + '한 번 더', 'retry', () => {
      Monetize.reward('stage_retry').then(ok => {
        if (!ok) return;
        if (window.UIX && UIX.closeResult) UIX.closeResult(true);
        try { if (G.startStage) G.startStage(r.info.stage); else if (G.restart) G.restart(); } catch (e) {}
      });
    });
  }

  async function share(msg) {
    if (window.I18N) msg = I18N.t(msg);   // 영어 모드: 공유 문구도 번역
    const t = T();
    const path = window.PLATFORM === 'toss' ? 'intoss://' + (window.APP_NAME || ID) : location.href;
    const how = t ? await t.share(msg, path) : false;
    if (how === 'clipboard') toast('복사했어요. 친구에게 붙여넣기 해보세요');
  }

  // ---- interstitial between games (never mid-game, never on the first games) ----
  const AD_EVERY = 3;
  const seen = () => document.hidden ? new Promise(ok => { const go = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', go); ok(); } }; document.addEventListener('visibilitychange', go); }) : null;
  function wrapStart(name) {
    const orig = G[name]; if (typeof orig !== 'function') return;
    G[name] = function () {
      const args = arguments, t = T();
      // 퍼즐 러시는 문제를 자동으로 이어서 내므로, 그 사이에는 전면 광고를 끼우지 않는다 (사용자가 직접 시작한 판에만)
      const autoNext = name === 'startPuzzle' && window.Rush && Rush.active && Rush.active();
      if (!autoNext && t && d && d.sinceAd >= AD_EVERY && d.finished >= AD_EVERY && !(window.Monetize && Monetize.noAds())) {
        return Promise.resolve(t.showAd()).catch(() => false).then(async shown => {
          if (shown) { d.sinceAd = 0; save(); }
          await seen();
          return orig.apply(G, args);
        });
      }
      return orig.apply(G, args);
    };
  }

  // ---- hub on the mode screen: daily card + stats ----
  function setDaily(cfg) { daily = cfg; renderHub(); }
  // 일일 퍼즐 연속 출석(스트릭) 배지·칭호 보상 — 3·7·14·30일 달성 시 해금되고 growth(합본 지갑 공유)에 남는다
  const STREAK_BADGES = [
    { id: 'daily3', n: 3, ic: '🔥', name: '3일 연속', title: '', coins: 15 },
    { id: 'daily7', n: 7, ic: '🏅', name: '7일 개근', title: '개근왕', coins: 30 },
    { id: 'daily14', n: 14, ic: '💎', name: '14일 연속', title: '', coins: 50 },
    { id: 'daily30', n: 30, ic: '👑', name: '한 달 개근', title: '칼퇴 달인', coins: 100 },
  ];
  function puzzleGrowth() { const g = d.growth = d.growth || {}; const pz = g.puzzle = g.puzzle || { n: 0, best: 0, badges: {} }; pz.badges = pz.badges || {}; return pz; }
  function dailyState() {
    const today = kstKey(0), yest = kstKey(-1), x = d.daily;
    const live = x.last === today || x.last === yest ? x.streak : 0;
    const pz = (d.growth && d.growth.puzzle) || { badges: {} };
    const badges = pz.badges || {};
    const nx = STREAK_BADGES.find(b => !badges[b.id]) || null;
    return { today, solvedToday: x.last === today, streak: live, best: x.best, total: x.total, badges: badges,
      next: nx && nx.n > live ? nx : null, title: pz.title || '', badgeList: STREAK_BADGES.filter(b => badges[b.id]) };
  }
  function markDailySolved(extraPoints) {
    const st = dailyState(); if (st.solvedToday) return { first: false, streak: st.streak, badges: [] };
    const pBefore = progressN();
    const x = d.daily; x.streak = st.streak + 1; x.last = st.today; x.total++; if (x.streak > x.best) x.best = x.streak;
    const pz = puzzleGrowth(); pz.n = x.streak; pz.best = x.best; pz.last = x.last;
    const got = [];
    STREAK_BADGES.forEach(b => { if (x.streak >= b.n && !pz.badges[b.id]) { pz.badges[b.id] = dayNumber(); if (b.title) pz.title = b.title; got.push(b); } });
    const bonus = got.reduce((a, b) => a + (b.coins || 0), 0);
    save(); addPoints((extraPoints || 10) + Math.min(x.streak, 7) + bonus); checkUnlocks(pBefore); renderHub();
    if (got.length) { const tt = got.find(b => b.title); setTimeout(() => { toast('🎖 연속 ' + x.streak + '일 달성! ' + got.map(b => b.ic + ' ' + b.name).join(', ') + ' 배지 획득' + (tt ? ' · 칭호 「' + tt.title + '」' : ''), 3400); if (typeof SFX !== 'undefined' && SFX.achieve) SFX.achieve(); }, 900); }
    return { first: true, streak: x.streak, badges: got, title: pz.title };
  }

  function openCollection() {
    if (window.Collection && Collection.open) { Collection.open(); return; }
    toast('📚 도감을 불러오는 중이에요');
  }
  hubParts.push({ act: 'collection', html: () => '', click: openCollection });

  let hub = null;
  // 사무실 배경(office-bg.js)이 아직 안 왔으면 목록을 먼저 그리지 않는다. 먼저 그리면 제목 카드가 뒤늦게 끼어들며 화면이 아래로 밀렸다
  let pageReady = document.readyState === 'complete';
  if (!pageReady) document.addEventListener('DOMContentLoaded', () => { pageReady = true; try { renderHub(); } catch (e) {} });
  function renderHub() {
    if (!pageReady && !window.OfficeBg && menuMode()) return;
    if (!d) return;
    const setup = setupEl(); if (!setup) return;
    if (!hub) {
      hub = document.createElement('div'); hub.className = 'tg-hub';
      const modes = setup.querySelector('.modes,#modeCards'); modes.parentNode.insertBefore(hub, modes);
    }
    const st = dailyState();
    const bestStreak = Math.max(0, ...Object.values(d.cpu.best).map(Number));
    let h = '';
    const part = p => { if (!isOpen(p.act)) return ''; let x = ''; try { x = p.html(); } catch (e) {} return fresh[p.act] && x ? x.replace(/class="/, 'class="tg-new ') : x; };
    if (menuMode()) h = modeMenu(st);
    else {
    hubParts.filter(p => p.top).forEach(p => { h += part(p); });
    var commute = window.Office && Office.foldDaily && Office.foldDaily();
    if (daily && !commute) {
      h += `<button type="button" class="tg-daily${st.solvedToday ? ' done' : ''}" data-act="daily">
        <span class="tg-d-ic">${st.solvedToday ? '✓' : ''}</span>
        <span class="tg-d-t"><b>${daily.title || '오늘의 문제'}</b><small>${st.solvedToday ? (daily.doneSub || '오늘 완료') : daily.sub()}</small></span>
        <span class="tg-d-st">${st.streak ? '연속 ' + st.streak + '일' + (st.title ? ' · ' + st.title : '') : '시작'}</span></button>`;
    }
    hubParts.filter(p => !p.top).forEach(p => { h += part(p); });
    const nl = nextLock(); if (nl) h += `<div class="tg-lock">🔒 <b>${nl[2]}</b> · ${nl[0] - progressN()}판 더 두면 열려요</div>`;
    if (isOpen('stats')) h += `<div class="tg-stats"><button type="button" class="tg-coin" data-act="coins">🪙 <b>${(Number(d.points) || 0).toLocaleString()}</b> 코인</button>${bestStreak ? `<span>🔥 최고 ${bestStreak}연승</span>` : ''}${st.badgeList && st.badgeList.length ? `<span>🎖 배지 ${st.badgeList.length}</span>` : ''}<button type="button" data-act="rank">🏆 순위</button><button type="button" data-act="code">⌨️ 코드 입력</button></div>`;
    }
    hub.innerHTML = h; gateModeCards(setup);
    if (window.KaltoeOnboard) hub.querySelectorAll('[data-first]').forEach(b => b.onclick = e => { e.stopPropagation(); window.KaltoeOnboard.act(b.dataset.first); });
    if (menuMode() && window.OfficeBg) { if (!setup.classList.contains('has-obg')) { try { OfficeBg.mount(setup); } catch (e) {} } topCard(setup); }
    if (window.Cast3D) hub.querySelectorAll('canvas.cast-id').forEach(cv => { const g = (d.growth && d.growth.career) || 1; Cast3D.draw2d(cv, Math.max(1, g)); });
    hub.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.act; if (fresh[a]) { delete fresh[a]; }
      if (a === 'friend' && !isOpen('friend')) { const left = (GATED.friend || 5) - progressN(); toast(Math.max(1, left) + '판 더 두면 친구 대국이 열려요'); return; }
      if (a === 'records') { recordSheet(); return; }
      if (a === 'collection') { openCollection(); return; }
      if (a === 'rules') { openRules(); return; }
      if (a === 'life') { lifeSheet(); return; }
      if (a === 'local') { startLocal(); return; }
      if (a === 'quick') { quickSheet(); return; }
      if (a === 'train') { if (ID === 'baduk') G.openLife(); else { const c = setup.querySelector('#modeCards [data-mode="training"]'); if (c) c.click(); } return; }
      hubParts.forEach(p => { if (p.act === a) p.click(b); });
      if (a === 'daily' && daily) daily.open(st.solvedToday);
      // 문제 자료는 첫 화면 뒤에 온다 — 바로 누르면 잠깐 기다렸다가 시작
      if (a === 'practice') { let k = 0; (function w() { if (daily) daily.open(true); else if (++k < 50) setTimeout(w, 160); })(); }
      if (a === 'rank') { const t = T(); if (t && window.PLATFORM === 'toss') t.openLeaderboard().then(ok => { if (!ok) toast('순위는 토스 앱에서 볼 수 있어요'); }); else if (typeof recordSheet === 'function') recordSheet(); }
    });
  }
  // ---- 회사 생활: 메뉴 목록(menuMode)으로 바뀌며 갈 곳이 없어진 출석·사원증·상자·러시·초대·업적·테마·코인·코드 입력을 한 곳에 ----
  const LIFE = ['kaltoe', 'chest', 'attend', 'league', 'career', 'rush', 'invite'];
  const LIFE_MORE = [['collection', '📚 도감'], ['ach', '🏅 업적'], ['theme', '🎨 테마'], ['coins', '🪙 코인'], ['code', '⌨️ 코드 입력']];
  function lifeSide() {
    const cp = d.chest && d.chest.pending;
    if (cp > 0) return '상자 ' + cp + '개';
    const att = d.growth && d.growth.att;
    if (isOpen('attend') && !(att && att.last === kstKey())) return '출석 전';
    try { if (window.League && League.state().g) return '리그 ' + League.rank() + '위'; } catch (e) {}
    return '출석 · 사원증';
  }
  function lifeSheet() {
    const box = document.createElement('div'); box.className = 'tg-hub tg-life';
    let h = '';
    LIFE.forEach(a => { const p = hubParts.find(x => x.act === a); if (!p || !isOpen(a)) return; try { h += p.html() || ''; } catch (e) {} });
    const nl = nextLock(); if (nl) h += `<div class="tg-lock">🔒 <b>${nl[2]}</b> · ${nl[0] - progressN()}판 더 두면 열려요</div>`;
    const more = LIFE_MORE.filter(([a]) => (a !== 'theme' || ID !== 'uno') && (a !== 'coins' || isOpen('stats')) && hubParts.some(p => p.act === a));
    if (more.length) h += `<div class="tg-life-row">${more.map(([a, l]) => `<button type="button" data-act="${a}">${l}</button>`).join('')}</div>`;
    box.innerHTML = h || '<p class="tg-life-empty">한 판 두면 출석 체크와 코인이 열려요.</p>';
    if (window.Cast3D) box.querySelectorAll('canvas.cast-id').forEach(cv => { const g = (d.growth && d.growth.career) || 1; Cast3D.draw2d(cv, Math.max(1, g)); });
    box.querySelectorAll('[data-act]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const a = b.dataset.act; closeSheet();
      setTimeout(() => { hubParts.forEach(p => { if (p.act === a) p.click(b); }); renderHub(); }, 60);
    });
    sheet('🏢 회사 생활', box);
  }
  function menuMode() { return ID === 'omok' || ID === 'janggi' || ID === 'chess' || ID === 'baduk' || ID === 'uno' || ID === 'othello'; }
  // ---- 모드 메뉴 (2026-12-18 사무실 배경 + 유리 패널, 다섯 게임 같은 구성) ----
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 24}" height="${w || 24}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    min3: SV('<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M9.5 3.5h5"/>'),
    rated: SV('<path d="M4 19.5h16M6.5 16V11M11 16V7M15.5 16v-6M20 16V4.5"/>'),
    friend: SV('<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><circle cx="16.5" cy="8" r="2.6"/><path d="M15.5 13.3c2.7-.3 4.6 1.4 5 4.2"/>'),
    local: SV('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M6 12h12"/><circle cx="12" cy="7" r="1.6" fill="currentColor"/><circle cx="12" cy="17" r="1.6"/>'),
    tabletop: SV('<rect x="8.5" y="2.5" width="7" height="19" rx="2"/><path d="M4 8l2-2 2 2M4 16l2 2 2-2"/><path d="M20 8l-2-2-2 2M20 16l-2 2-2-2"/>'),
    rematch: SV('<path d="M12 21c-4 0-6.5-2.6-6.5-6 0-4.5 4-5.5 4-11 3.5 1.5 5 4.2 5 6.5.8-.5 1.3-1.300 1.5-2.300 1.700 1.800 2.500 4 2.500 6.300 0 3.700-2.500 6.500-6.500 6.500z"/>'),
    overtime: SV('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>'),
    quick: SV('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'),
    practice: SV('<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/><path d="M14 7l3 3M4 21.500h16"/>'),
    resume: SV('<path d="M8 5.5v13l10-6.5z"/>'),
    life: SV('<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 7.5h2M13 7.5h2M9 11h2M13 11h2M9 14.5h2M13 14.5h2M10.5 20.5v-3h3v3"/>', 22),
    train: SV('<path d="M9.5 3.5h5M10 3.5v5.2L5 18a1.8 1.8 0 0 0 1.6 2.5h10.8A1.8 1.8 0 0 0 19 18l-5-9.3V3.5"/><path d="M7.6 14h8.8"/>'),
    records: SV('<path d="M6 3.5h9l3 3v14H6z"/><path d="M9 10h6M9 13.5h6M9 17h3.5"/>', 22),
    rules: SV('<path d="M4 5.5c2.5-1 5.5-1 8 .8 2.5-1.8 5.5-1.8 8-.8v13c-2.5-1-5.5-1-8 .8-2.5-1.8-5.5-1.8-8-.8z"/><path d="M12 6.3v13"/>', 22),
    boss: SV('<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/><path d="M4 20 20 4"/>', 22),
    lock: SV('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', 18),
    collection: SV('<path d="M4 5.5c2.5-1 5.5-1 8 .8 2.5-1.8 5.5-1.8 8-.8v13c-2.5-1-5.5-1-8 .8-2.5-1.8-5.5-1.8-8-.8z"/><path d="M12 6.3v13"/><path d="M7 9.5h2M7 12.5h2M15 9.5h2M15 12.5h2"/>', 24)
  };
  const CHEV = '<svg class="tg-chev" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HEAD = {
    omok: ['GOMOKU', '오목', '가로·세로·대각선으로 5개 먼저 잇기'],
    janggi: ['JANGGI', '장기', '상대 궁을 먼저 잡으면 이겨요'],
    baduk: ['BADUK', '바둑', '9줄부터 시작하는 집 짓기'],
    chess: ['CHESS', '체스', '킹을 체크메이트하면 이겨요'],
    uno: ['ONE CARD', '원카드', '한 장 남으면 칼퇴!를 외쳐요'],
    othello: ['OTHELLO', '오셀로', '돌을 뒤집어 더 많이 차지하기']
  };
  // 오늘의 목표(daily-goals.js)가 등록돼 있으면 모드 메뉴 맨 위 목록 앞에 보여 줘요
  function goalsHtml() { const g = hubParts.find(p => p.act === 'goals'); if (!g) return ''; try { return g.html() || ''; } catch (e) { return ''; } }
  function modeMenu(st) {
    const row = (act, label, desc, end) => `<button type="button" class="tg-r" data-act="${act}"><span class="tg-ri">${IC[act] || IC.min3}</span><span class="tg-rt"><b>${label}</b>${desc ? `<small${desc.indexOf('<span>· ') > 0 ? ' class="tg-ds"' : ''}>${desc}</small>` : ''}</span>${end || ''}${CHEV}</button>`;
    const badge = t => t ? `<em class="tg-rb">${t}</em>` : '';
    let rows = '';
    const resume = hubParts.find(p => p.act === 'resume');
    if (resume) { let card = ''; try { card = resume.html() || ''; } catch (e) {} if (card) rows += row('resume', '이어하기', '두던 판으로 돌아가요', badge('계속')); }
    // 원카드도 다른 네 게임과 같은 목록·순서 (오늘의 문제 = 오늘의 칼퇴, 같이 두기 = 같이 하기)
    const card = ID === 'uno';
    const commute = window.Office && Office.foldDaily && Office.foldDaily();
    const streakDesc = (st.streak ? ' <span>· 🔥 ' + st.streak + '일 연속</span>' : '') + (st.next ? ' <span>· ' + (st.streak ? st.next.name + ' 배지까지 ' + (st.next.n - st.streak) + '일' : st.next.n + '일 이어 풀면 배지') + '</span>' : '') + (st.title ? ' <span>· 칭호 ' + st.title + '</span>' : '');
    if (commute) {
      const brief = Office.commuteBrief ? Office.commuteBrief() : '';
      rows += row('min3', '출퇴근 문제', '<span>오늘의 문제 3개 · 풀면 코인</span>' + streakDesc, badge(brief));
    } else if (daily) {
      const starBest = typeof daily.stars === 'function' ? daily.stars() : 0;
      rows += row('daily', '오늘의 문제', '<span>하루 한 문제 · 풀면 코인</span>' + (starBest ? ' <span>⭐ 오늘 난이도 ' + starBest + '/3</span>' : '') + streakDesc, badge(st.solvedToday ? (starBest ? '⭐'.repeat(starBest) : '완료') : (st.streak ? st.streak + '일' : '')));
    }
    // 문제 모음: 예전 모드 카드(.modes)를 이 목록으로 바꾸며 갈 곳이 없어졌던 체스 트레이닝과 바둑 사활 문제집
    if (ID === 'chess') rows += row('train', '트레이닝', '전술 13가지, 오프닝 8가지, 명국 6판');
    else if (ID === 'baduk') rows += row('train', '사활 문제집', '살리기·잡기 40문제');
    // 갈 곳이 없어졌던 것들: 오목·체스·장기의 연습 문제, 재대결, 오늘의 특근
    if (commute) rows += row('practice', '연습 문제', '쉬운 문제부터 차례로 풀어요', badge(d.practice.solved ? d.practice.solved + '문제' : ''));
    const fun = window.Fun && Fun.today ? Fun.today() : null;
    if (fun && fun.rematch) rows += row('rematch', '재대결 신청', `<span>${fun.rematch}</span> <span>· 이기면 코인 50</span>`, badge('수락'));
    const bdn = ID === 'baduk' && G.size && G.size() !== 9 ? `<span>${G.size()}줄</span> <span>· ` : '', bde = bdn ? '</span>' : '';   // 바둑: 아래에서 고른 판 크기를 목록에도
    const rating = d.prog && d.prog.r;
    const pay = rating && window.Office && Office.payText ? Office.payText(rating) : '';
    rows += row('quick', card ? '바로 한 판' : '자유 대국', card ? '인원·난이도·하우스룰 고르기' : ID === 'baduk' ? '판 크기와 난이도를 골라 한 판' : '난이도를 골라 편하게 한 판');
    rows += row('rated', '레이팅전', bdn + '<span>실력에 맞는 상대와 한 판</span>' + bde + (pay ? ' <span>· <span>' + pay + '</span></span>' : ''));
    if (fun && fun.ot && isOpen('overtime')) rows += row('overtime', '오늘의 특근', fun.done ? '완료! 내일 새 특근이 열려요' : `<span>${fun.ot}</span> <span>· 코인 60 + 상자</span>`, badge(fun.done ? '완료' : ''));
    rows += row('friend', '친구 대국', card ? '링크로 친구와 하기' : bdn + '<span>링크로 친구와 두기</span>' + bde, isOpen('friend') ? '' : `<span class="tg-lk">${IC.lock}</span>`);
    rows += row('local', card ? '같이 하기' : '같이 두기', card ? '한 화면에서 2~4명이 번갈아' : '한 화면에서 번갈아 두기');
    if (window.Tabletop && Tabletop.ok && Tabletop.ok()) rows += row('tabletop', '테이블탑 2인', '폰을 탁자에 두고 마주 앉아 대전');
    const colCards = Object.keys((d.growth && d.growth.cards) || {}).length;
    rows += row('collection', '도감', '직급별 상대 · 칭호 · 배지 · 표창장', badge(colCards ? colCards + '/10' : ''));
    const tile = (act, label, sub) => `<button type="button" class="tg-tile" data-act="${act}"><span class="tg-ri">${IC[act]}</span><span class="tg-rt"><b>${label}</b><small>${sub}</small></span></button>`;
    const myRec = d.records && d.records.byGame && d.records.byGame[ID];
    const tiles = tile('life', '회사 생활', lifeSide()) + tile('records', '전적', window.YearEnd && YearEnd.season() && myRec ? '연말 정산' : myRec ? recLine(myRec) : '기록 없음') + tile('rules', '규칙 배우기', '처음이면 여기부터');
    const on = window.Office && Office.bossOn && Office.bossOn();
    const boss = `<button type="button" class="tg-r tg-boss" data-act="boss"><span class="tg-ri">${IC.boss}</span><span class="tg-rt"><b>부장님 몰래</b><small>${on ? '켜짐 · 엑셀 화면으로 위장' : '켜면 엑셀 화면으로 위장'}</small></span><i class="tg-sw${on ? ' on' : ''}" aria-hidden="true"></i></button>`;
    return '<div class="tg-colL">' + (window.KaltoeOnboard && window.KaltoeOnboard.html ? (window.KaltoeOnboard.html() ? '<div class="tg-first">' + window.KaltoeOnboard.html() + '</div>' : '') : '') + goalsHtml() + `</div><div class="tg-colR"><div class="tg-menu">${rows}</div><div class="tg-tiles">${tiles}</div>${boss}</div>`;
  }
  // 제목 + 사무실이 비치는 빈 자리 + 승진 도전 카드. 단계 칸은 [단계 전체 보기]로 펼친다.
  function topCard(setup) {
    const lad = setup.querySelector('.ladder'); if (!lad) return;
    let top = setup.querySelector('.tg-top');
    if (!top) {
      top = document.createElement('div'); top.className = 'tg-top';
      lad.parentNode.insertBefore(top, lad);
      top.addEventListener('click', e => {
        const b = e.target.closest('[data-top]'); if (!b) return;
        if (b.dataset.top === 'go') { const c = curCell(lad); if (c) c.click(); }
        else { lad.classList.toggle('open'); paintTop(setup); if (lad.classList.contains('open')) lad.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      });
      new MutationObserver(() => { clearTimeout(top._t); top._t = setTimeout(() => paintTop(setup), 120); }).observe(lad, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    }
    paintTop(setup);
  }
  function stageNow(lad) { const m = ((lad.querySelector('.ladder-h span') || lad.querySelector('.ladder-h') || lad).textContent || '').match(/(\d+)/); return Math.max(1, Math.min(10, m ? +m[1] : 1)); }
  function curCell(lad) { const cells = lad.querySelectorAll('.scell,.stage-cell,.stagebtn'); return cells[stageNow(lad) - 1] || null; }
  function paintTop(setup) {
    const top = setup.querySelector('.tg-top'), lad = setup.querySelector('.ladder'); if (!top || !lad) return;
    const n = stageNow(lad), c = curCell(lad);
    const name = c && c.querySelector('b') ? c.querySelector('b').textContent.trim() : '';
    const lv = (c && c.querySelector('small') ? c.querySelector('small').textContent.trim() : '') || (n <= 3 ? '초급' : n <= 7 ? '중급' : '고급');
    const hd = HEAD[ID] || ['', '', ''];
    const open = lad.classList.contains('open');
    // 단계판: 이긴 상대(★) · 지금 상대(테두리) · 아직 안 만난 상대를 한눈에
    const cells = [].slice.call(lad.querySelectorAll('.scell,.stage-cell,.stagebtn')), done = !!(cells[9] && cells[9].classList.contains('cleared') && n === 10);
    cells.forEach((k, i) => { const now = !done && i === n - 1; if (k.classList.contains('now') !== now) k.classList.toggle('now', now); });
    const hs = lad.querySelector('.ladder-h span'), fin = window.I18N ? I18N.t('· 10단계 완주') : '· 10단계 완주';
    if (done && hs && hs.textContent !== fin) hs.textContent = fin;
    top.classList.add('tg-lift'); top.classList.toggle('tg-long', (window.I18N ? I18N.t(hd[1]) : hd[1]).length > 9);
    const sig = [n, name, lv, open, done].join('|'); if (top._sig === sig) return; top._sig = sig;
    top.innerHTML = `<div class="tg-head"><small>${hd[0]}</small><h2>${hd[1]}</h2><p>${hd[2]}</p></div><div class="tg-gap" aria-hidden="true"></div>
      <div class="tg-promo"><div class="tg-pt"><canvas class="tg-pc" width="48" height="58" aria-hidden="true"></canvas><span><small>승진 도전 · ${n}단계 / 10단계</small><b>${done ? '잼사장까지 모두 이겼어요' : (name ? '상대 ' + name : n + '단계 상대') + (lv ? ' · ' + lv : '')}</b><em>${done ? '아무 상대나 다시 겨뤄 보세요' : n === 10 ? '이기면 승진 도전 완주예요' : '이기면 다음 상대로 승진해요'}</em></span></div>
      <div class="tg-pbar" aria-hidden="true"><i style="width:${done ? 100 : Math.max(4, (n - 1) * 10)}%"></i></div>
      <div class="tg-pa"><button type="button" class="tg-go" data-top="go">도전하기</button><button type="button" class="tg-all" data-top="all">${open ? '단계 접기' : '단계 전체 보기'}</button></div></div>`;
    if (window.Cast3D) { try { Cast3D.draw2d(top.querySelector('canvas'), n); } catch (e) {} }
  }
  function openRules() {
    // 장기·바둑 강의와 원카드는 스크립트 최상위 const라 window에 안 붙는다 — window.X로 찾으면 늘 없어서
    // '규칙 배우기'를 눌러도 아무것도 안 열렸다. typeof로 찾는다.
    if (ID === 'janggi' && typeof JanggiTutorial !== 'undefined') { JanggiTutorial.open(); return; }
    if (ID === 'baduk' && typeof BadukTutorial !== 'undefined') { BadukTutorial.open(); return; }
    if (ID === 'uno' && typeof Uno !== 'undefined' && Uno.rulesSheet) { Uno.rulesSheet(); return; }
    if (window.RulesTour) RulesTour.open(ID);
  }
  // 자유 대국: 난이도(바둑은 판 크기도)를 골라 두기 — 예전 모드 카드가 목록으로 바뀌며 난이도 고르기와 원카드 인원 고르기로 가는 길이 없어졌었다
  const QUICK = { lv: 0, n: 9 };
  function quickSheet(local) {
    if (ID === 'uno') { Uno.quickSheet(); return; }
    const g = { omok: window.Omok, janggi: window.Janggi, baduk: window.Baduk, othello: window.Othello, chess: window.ChessApp }[ID] || G;
    if (!QUICK.lv) { const q = (d.prog && d.prog.r) || 0; QUICK.lv = q >= 1300 ? 3 : q >= 1050 ? 2 : 1; }
    const box = document.createElement('div'); box.className = 'tg-quick';
    const seg = (t, k, list) => `<p class="tg-note"><b>${t}</b></p><div class="tg-seg" role="group" aria-label="${t}">${list.map(([v, l, s]) => `<button type="button" data-q="${k}" data-v="${v}" aria-pressed="${QUICK[k] === v}"><b>${l}</b><small>${s}</small></button>`).join('')}</div>`;
    let h = '';
    if (ID === 'baduk') QUICK.n = g.size();
    if (ID === 'baduk') h += seg('판 크기', 'n', [[9, '9줄', '10분쯤'], [13, '13줄', '20분쯤'], [19, '19줄', '넉넉히']]);
    if (!local) h += seg('난이도', 'lv', [[1, '쉬움', '처음이라면'], [2, '보통', '규칙은 아는 분'], [3, '어려움', '제대로 승부']]);
    box.innerHTML = h + '<button type="button" class="ye-share" data-go>시작하기</button>';
    box.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => { QUICK[b.dataset.q] = +b.dataset.v; box.querySelectorAll('[data-q="' + b.dataset.q + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (typeof SFX !== 'undefined' && SFX.select) SFX.select(); }; });
    box.querySelector('[data-go]').onclick = () => { closeSheet(); setTimeout(() => {
      if (ID === 'baduk' && g.size() !== QUICK.n) g.setSize(QUICK.n);
      if (local) g.start('pvp'); else g.start('cpu', QUICK.lv);
    }, 80); };
    sheet(local ? '같이 두기' : '자유 대국', box);
  }
  function startLocal() {
    try {
      if (ID === 'omok') Omok.start('pvp');
      else if (ID === 'janggi') Janggi.start('pvp');
      else if (ID === 'baduk') quickSheet(true);
      else if (ID === 'chess') ChessApp.start('pvp');
      else if (ID === 'othello') Othello.start('pvp');
      else if (ID === 'uno') Uno.localSheet();
    } catch (e) {}
  }

  // ---- generic modal (puzzle results etc.) ----
  let modalSeq = 0, modalAt = 0;
  function modal({ icon, kicker, title, sub, chips, actions }) {
    let m = document.getElementById('tgModal');
    if (!m) { m = document.createElement('div'); m.id = 'tgModal'; m.className = 'tg-modal'; document.body.appendChild(m); }
    const seq = ++modalSeq; if (!modalAt) modalAt = Date.now();
    m.innerHTML = `<div class="tg-card"><div class="tg-emb">${icon}</div><div class="tg-k">${kicker || ''}</div><div class="tg-t"></div><div class="tg-s"></div>
      <div class="tg-chips">${(chips || []).map(c => `<span>${c}</span>`).join('')}</div><div class="tg-acts"></div></div>`;
    m.querySelector('.tg-t').textContent = title; m.querySelector('.tg-s').textContent = sub || '';
    const A = m.querySelector('.tg-acts');
    (actions || []).forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = i === 0 ? 'pri' : ''; b.textContent = a.label; b.onclick = () => { closeModal(); a.fn && a.fn(); }; A.appendChild(b); });
    // 닫은 뒤(또는 새 창을 연 뒤)에 예전 rAF 가 늦게 불어 "보이지 않던 창이 튀어나오는" 오작동을 막는다
    requestAnimationFrame(() => { if (seq !== modalSeq) return; m.classList.add('show'); try { const pb = m.querySelector('.tg-acts button.pri') || m.querySelector('.tg-acts button'); if (pb) pb.focus({ preventScroll: true }); } catch (e) {} });
    if (typeof SFX !== 'undefined' && SFX.pop) SFX.pop();
  }
  function closeModal() { modalSeq++; if (modalAt) { const dt = Date.now() - modalAt; modalAt = 0; try { if (window.UIX && UIX.shiftClock) UIX.shiftClock(dt); } catch (e) {} } const m = document.getElementById('tgModal'); if (m) { if (m.contains(document.activeElement)) { try { document.activeElement.blur(); } catch (e) {} } m.classList.remove('show'); } }
  const modalOpen = () => { const m = document.getElementById('tgModal'); return !!(m && m.classList.contains('show')); };

  // ---- bottom sheet with arbitrary content ----
  function sheet(title, body) {
    let m = document.getElementById('tgSheet');
    if (!m) { m = document.createElement('div'); m.id = 'tgSheet'; m.className = 'tg-sheet'; m.onclick = e => { if (e.target === m) closeSheet(); }; document.body.appendChild(m); }
    m.innerHTML = '<div class="tg-sheet-box"><div class="tg-grab"></div><h3></h3><div class="tg-sheet-body"></div><button type="button" class="tg-sheet-close">닫기</button></div>';
    m.querySelector('h3').textContent = title; m.querySelector('.tg-sheet-body').appendChild(body);
    m.querySelector('.tg-sheet-close').onclick = closeSheet;
    requestAnimationFrame(() => m.classList.add('show'));
    return m;
  }
  function closeSheet() { const m = document.getElementById('tgSheet'); if (m) m.classList.remove('show'); }
  const sheetOpen = () => { const m = document.getElementById('tgSheet'); return !!(m && m.classList.contains('show')); };
  const backHandlers = [];

  // A panel inside an already-open setup (난이도 · 스테이지 · 트레이닝) is not "in a game".
  function ancestorHidden(el) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.classList.contains('hidden')) return true;
      if ((n.style && n.style.display) === 'none') return true;
      try { if (getComputedStyle(n).display === 'none') return true; } catch (e) { return true; }
    }
    return false;
  }
  function closeTutorial() {
    const jt = document.getElementById('janggiTutorial');
    if (jt && jt.classList.contains('show') && typeof JanggiTutorial !== 'undefined') { JanggiTutorial.close(); return true; }
    const bt = document.getElementById('badukTutorial');
    if (bt && bt.classList.contains('show') && typeof BadukTutorial !== 'undefined') { BadukTutorial.close(); return true; }
    const ut = document.getElementById('unoTutorial');
    if (ut && ut.classList.contains('show') && typeof UnoTutorial !== 'undefined' && UnoTutorial.close) { UnoTutorial.close(); return true; }
    return false;
  }
  function closeSub() {
    const chess = [['diffBox', 'backBtn'], ['stageBox', 'stageBack'], ['trainBox', 'trainBack']];
    for (const [box, btn] of chess) {
      const el = document.getElementById(box);
      if (!el || !el.classList.contains('show') || ancestorHidden(el)) continue;
      const b = document.getElementById(btn);
      if (b) b.click();
      return true;
    }
    // 승진 도전 사다리(omok/janggi/baduk/unoStages)는 모드 화면의 일부라 '열린 한 겹'으로 세지 않는다.
    //   (세면 뒤로가기가 매번 openSetup 으로 제자리를 돌아 홈으로 못 간다)
    for (const id of ['omokDiff', 'janggiDiff', 'badukDiff', 'badukLife', 'othelloDiff']) {
      const el = document.getElementById(id);
      if (!el || el.classList.contains('hidden') || ancestorHidden(el)) continue;
      if (G && G.openSetup) G.openSetup();
      return true;
    }
    return false;
  }

  // ---- PC ESC 일시정지 창: 계속하기(기본) · 모드 선택 · 메인 메뉴 ----
  let escDepth = 0;
  function pauseModal() {
    modal({ icon: '⏸️', kicker: '일시정지', title: '잠깐 멈췄어요', sub: '계속 두거나, 모드 선택·메인 메뉴로 나갈 수 있어요.', actions: [
      { label: '계속하기' },
      { label: '모드 선택', fn: function () { try { if (G && G.openSetup) G.openSetup(); } catch (e) {} } },
      { label: '메인 메뉴', fn: function () { goHome(); } }
    ] });
  }

  // ---- platform back: one layer at a time.
  //   overlay (설정·장면·결과) → 튜토리얼 → 난이도/스테이지/트레이닝 → 대국 → 모드 화면 → 홈 → 종료 확인
  function onBack() {
    for (const f of backHandlers) { try { if (f()) return true; } catch (e) {} }
    // 맨 위에 뜨는 창부터: 사원증 카드 → 빠른 한판 팝업·결과·시트
    if (document.getElementById('kcOverlay') && window.KaltoeCard && KaltoeCard.close) { KaltoeCard.close(); return true; }
    if (window.Collection && Collection.isOpen && Collection.isOpen()) { Collection.close(); return true; }
    if (window.Quick && Quick.closeTop && Quick.closeTop()) return true;
    if (window.SettingsUI && SettingsUI.isOpen && SettingsUI.isOpen()) { SettingsUI.close(); return true; }
    const scene = document.getElementById('tgScene');
    if (scene && scene.classList.contains('show')) {
      // 장면의 '건너뛰기'와 같게 닫는다: 캐릭터 3D 정리(Cast3D.clear)와 장면 뒤 이어질 단계 시작(opts.done)을 빠뜨리지 않게
      const skip = scene.querySelector('.sc-skip');
      if (skip) skip.click(); else { scene.classList.remove('show'); scene.innerHTML = ''; }
      return true;
    }
    if (modalOpen()) { closeModal(); return true; }
    if (sheetOpen()) { closeSheet(); return true; }
    if (document.body.classList.contains('uix-res-on') && window.UIX && UIX.closeResult) { UIX.closeResult(true); return true; }
    const uix = document.getElementById('uixSheet');
    if (uix && uix.classList.contains('show')) { uix.classList.remove('show'); return true; }
    const promo = document.getElementById('promo');
    if (promo && promo.classList.contains('show')) { promo.classList.remove('show'); return true; }
    // 규칙 카드(오목·체스)·체스 테마·원카드 색 고르기·인사 발령 공문도 ESC 로 한 겹씩 닫는다
    const ruleL = document.getElementById('ruleLayer'); if (ruleL) { const x = ruleL.querySelector('.rule-x'); if (x) x.click(); else ruleL.remove(); return true; }
    const tbox = document.querySelector('#chessMount .themebox.show'); if (tbox) { tbox.classList.remove('show'); return true; }
    const cpick = document.getElementById('unoColorPicker'); if (cpick && cpick.offsetParent !== null && cpick.style.display !== 'none') { const x = cpick.querySelector('.uix-cp-x'); if (x) x.click(); else cpick.style.display = 'none'; return true; }
    const ntc = document.getElementById('tgNotice'); if (ntc && ntc.classList.contains('show')) { const b = ntc.querySelector('[data-n="close"]'); if (b) b.click(); else ntc.classList.remove('show', 'stamp'); return true; }
    if (closeTutorial()) return true;
    if (closeSub()) return true;
    if (isHidden(setupEl())) {
      // PC ESC: 대국 중에는 바로 모드 화면으로 나가지 않고 일시정지/나가기 확인을 먼저 띄운다
      if (escDepth > 0) { pauseModal(); return true; }
      if (G && G.openSetup) G.openSetup(); return true;
    }
    if (APP) { goHome(); return true; }
    // B1: 초기 화면에서는 바로 끄지 않고 "게임을 종료할까요?" 확인 모달을 먼저 띄운다 (앱인토스 심사 요건)
    if (window.SettingsUI && SettingsUI.confirmExit) { SettingsUI.confirmExit(); return true; }
    return false;
  }

  window.__tgSimEnd = info => onGameEnd(info);   // test hook (smoke tests)
  // 합본 앱은 홈이 바로 앞 히스토리. location 으로 홈을 또 쌓으면 안드로이드 뒤로가기가 게임으로 되돌아온다.
  function goHome() {
    if (typeof window.kaltoeGoHome === 'function') { window.kaltoeGoHome(); return; }   // build-app.mjs NAV_JS
    try { if (history.length > 1) { history.back(); return; } } catch (e) {}
    location.href = '../index.html';
  }
  window.__kaltoeOnBack = onBack;
  // PC ESC 키: 한 겹씩 뒤로. 대국 중이면 일시정지/나가기 확인을 띄운다 (uix.js keys → 여기)
  window.__kaltoeEscape = function () { escDepth++; try { return onBack(); } finally { escDepth--; } };
  let initP = null;
  function init(game) { if (!initP) initP = doInit(game); return initP; }
  async function doInit(game) {
    G = game; await load();
    if (G.onEnd) G.onEnd(onGameEnd);
    // B6: 전면 광고는 '새 대국 시작'에만 붙인다 — '다시 하기'(restart)는 방금 끝난 판을 다시 두는 것이라 광고를 끼우지 않는다
    ['start', 'startStage', 'startPuzzle'].forEach(wrapStart);
    window.UIX_RESULT_STATS = resultStats; window.UIX_RESULT_BUTTONS = resultButtons;
    const t = T(); if (t) { t.setAdGroup(window.AD_GROUP_ID || null); t.onBack(onBack); t.userKey(); }
    renderHub();
    if (window.SaveGuard && SaveGuard.fixed) setTimeout(() => toast('저장이 깨져서 직전 기록으로 되살렸어요', 3600), 900);
    // 홈의 출석·사원증 칸에서 들어오면 회사 생활을 바로 연다
    if (/[?&]life=1\b/.test(location.search)) setTimeout(() => { if (menuMode()) lifeSheet(); }, 700);
  }
  window.addEventListener('kaltoe-title', () => { try { renderHub(); } catch (e) {} });   // 칭호를 달거나 떼면 사원증 줄을 다시 그린다
  return { init, lifeSheet, setDaily, STREAK_BADGES, onEnd: f => endListeners.push(f), addHubPart: p => { hubParts.push(p); renderHub(); }, addResultButton: f => resultBtns.push(f), addResultStat: f => resultStatFns.push(f), onBack: f => backHandlers.push(f), sheet, closeSheet, NAME, ID, dailyState, markDailySolved, addPoints, spend, unlock, isOpen, checkUnlocks, desk: deskState, buyDesk, toggleDesk, openCollection, progressN: () => progressN(), toast, modal, closeModal, goHome, totalScore, APP, share, dayNumber, kstKey, rec: () => Object.assign({ w: 0, l: 0, d: 0 }, (d && d.rec) || {}), records: () => (d && d.records) || { byGame: {}, byOpp: {} }, recordSheet, summaryText, copySummary, get data() { return d; }, renderHub, save: () => save() };
})();

window.Meta = Meta;
