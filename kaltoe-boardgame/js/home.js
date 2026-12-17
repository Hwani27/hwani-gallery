/* ===== 칼퇴 보드게임 홈 (합본 앱 첫 화면) =====
   Reads the shared wallet (coins, attendance) and each game's saved progress, then lets you pick a game.
   Every game is its own page next to this one (./<id>/index.html). */
(function () {
  // share links (intoss://<app>?g=<game>:<code>) land here — hand them to that game's page
  try { const q = new URLSearchParams(location.search).get('g'); const gid = q && q.split(':')[0];
    if (gid && (window.HOME_GAMES || []).some(g => g.id === gid)) { location.replace('./' + gid + '/index.html' + location.search); return; } } catch (e) {}
  // 홈을 떠날 때 시각을 남긴다: 게임 페이지가 '홈에서 들어왔는지' 알고 뒤로가기로 돌아올 수 있게 (build-app.mjs NAV_JS)
  addEventListener('pagehide', () => { try { sessionStorage.setItem('kaltoe_left_home', String(Date.now())); } catch (e) {} });
  // 뒤로가기 캐시(bfcache)로 홈이 다시 보일 때 떠날 때의 흐린 상태를 지운다
  addEventListener('pageshow', () => { document.body && document.body.classList.remove('leaving'); });
  const GAMES = window.HOME_GAMES || [];
  const PREFIX = 'minigames_v1_';
  const T = () => window.Toss || null;
  async function get(key) {
    try { const t = T(); const raw = t && t.storage ? await t.storage.get(PREFIX + key) : localStorage.getItem(PREFIX + key); return raw == null ? null : JSON.parse(raw); } catch (e) { return null; }
  }
  async function set(key, val) {
    try { const t = T(); if (t && t.storage) await t.storage.set(PREFIX + key, JSON.stringify(val)); else localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch (e) {}
  }
  // 이어하기는 게임별 키(resume_game_<id>)에 따로 저장된다. 예전 공용 키는 해당 게임 키로 옮긴다.
  async function loadResumes() {
    const fresh = r => r && r.v === 1 && r.at && (Date.now() - r.at) < 7 * 864e5 && Array.isArray(r.moves) && r.moves.length;
    const legacy = await get('resume_game');
    if (legacy) {
      if (fresh(legacy) && GAMES.some(g => g.id === legacy.g)) {
        const cur = await get('resume_game_' + legacy.g);
        if (!fresh(cur) || (legacy.at || 0) > (cur.at || 0)) await set('resume_game_' + legacy.g, legacy);
      }
      await set('resume_game', null);
    }
    const out = {};
    for (const g of GAMES) { const r = await get('resume_game_' + g.id); if (fresh(r) && r.g === g.id) out[g.id] = r; }
    return out;
  }
  const kst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const $ = s => document.querySelector(s);
  function go(id, from, q) {
    const t = T(); if (t) { t.haptic && t.haptic('tickWeak'); t.log && t.log('home_pick', { game: id, from }); }
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = './' + id + '/index.html' + (q || ''); }, 120);
  }
  async function render() {
    const w = (await get('app_wallet')) || { points: 0, games: {} };
    const games = w.games || {};
    const att = (w.growth && w.growth.att) || { n: 0, last: '' };
    const checked = att.last === kst();
    const gr = w.growth || {}, TITLES = ['인턴', '사원', '주임', '대리', '과장', '차장', '부장', '이사', '상무', '전무', '사장'];
    const cv = gr.career || 0, cards = Object.keys(gr.cards || {}).length;
    $('#hId').innerHTML = `<canvas class="ph cast-id" width="44" height="56" aria-hidden="true"></canvas><span class="t"><small>보드게임 주식회사 사원증</small><b>${(gr.nick || '신입').replace(/[<>&]/g, '')} · ${(gr.title || TITLES[cv]).replace(/[<>&]/g, '')}</b><em>${cv < 10 ? '<span class="row">승진 도전 ' + (cv + 1) + '단계</span><span class="row">깨면 ' + TITLES[cv + 1] + ' 승진</span>' : (gr.title === '명예 회장' ? '<span class="row">모든 게임의 잼사장을</span><span class="row">이겼어요</span>' : '<span class="row">다른 게임의 잼사장도</span><span class="row">이겨 보세요 (' + ['omok', 'janggi', 'baduk', 'chess'].filter(id => (gr.story && gr.story.boss || {})[id]).length + '/4)</span>')}</em></span><span class="cd">${cards}/10</span>`;
    if (window.Cast3D) Cast3D.draw2d($('#hId canvas'), Math.max(1, cv || 1));
    const h = new Date(Date.now() + 9 * 3600e3).getUTCHours();
    $('#hKal').hidden = !(h === 18 || h === 17); $('#hKal').innerHTML = h === 18 ? '🏃 <b>칼퇴 타임</b> · 19시까지 모든 코인 2배!' : '⏰ 18시부터 <b>칼퇴 타임</b> · 코인 2배';
    $('#hCoins').textContent = (w.points || 0).toLocaleString();
    $('#hAtt').textContent = checked ? att.n + '일차 출석 완료' : '오늘 출석 전';
    $('#hAttWrap').classList.toggle('todo', !checked);
    // 출석·사원증 칸: 누르면 마지막에 둔 게임의 '회사 생활'(출석 체크·사원증·행운 상자)로 간다
    const lifeGame = (GAMES.find(g => g.id === w.last) || GAMES[0] || { id: 'omok' }).id;
    const toLife = () => go(lifeGame, 'life', '?life=1');
    $('#hAttWrap').onclick = toLife; $('#hId').onclick = toLife; $('#hId').setAttribute('role', 'button');
    const played = GAMES.filter(g => games[g.id] && games[g.id].games > 0);
    const total = played.reduce((a, g) => a + games[g.id].r, 0);
    $('#hTotal').textContent = total ? total.toLocaleString() : '—';
    if (window.Office) Office.paintHome(w, games);
    // 이어서 두기: 게임별로 저장된 대국 중 가장 최근 것을 가장 먼저 보여준다 (resume.js 가 남긴 스냅샷).
    // 다른 게임의 대국은 아래 게임 카드의 '이어하기' 배지로 함께 보인다.
    const resumes = await loadResumes();
    const rs = Object.values(resumes).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
    const rsGame = rs ? GAMES.find(g => g.id === rs.g) : null;
    // 이어서 하기: the last game you played
    const last = GAMES.find(g => g.id === w.last);
    let promo = document.getElementById('hPromo');
    if (!promo) {
      promo = document.createElement('button');
      promo.id = 'hPromo'; promo.className = 'hpromo'; promo.type = 'button';
      const grid = document.getElementById('hGrid');
      grid.parentNode.insertBefore(promo, grid.previousElementSibling || grid);
    }
    const ladderGame = (rsGame && rsGame.id) || (last && last.id) || 'omok';
    const ladderName = (GAMES.find(g => g.id === ladderGame) || GAMES[0] || { name: '오목' }).name;
    promo.innerHTML = `<span class="ct"><small>승진 도전</small><b>${ladderName} · 10단계</b><em>잼꼬마부터 잼사장까지</em></span><span class="cg">▶</span>`;
    promo.onclick = () => go(ladderGame, 'ladder');
    // 처음 온 사람에게는 「처음이라면 · 오목부터 한 판」 하나만 — 같은 오목으로 가는 큰 버튼이 두 개 겹치지 않게
    promo.hidden = !rsGame && !last;
    const cont = $('#hCont');
    if (rsGame) {
      const MODES = { cpu: 'CPU', arcade: '스테이지', pvp: '2인', training: '트레이닝' };
      const LVS = { 1: '쉬움', 2: '보통', 3: '어려움' };
      const mode = rs.mode === 'arcade' ? '스테이지 ' + (rs.stage || 1) : [MODES[rs.mode] || '', LVS[rs.level] || ''].filter(Boolean).join(' ');
      cont.innerHTML = `<span class="ci">${rsGame.ic}</span><span class="ct"><small>이어서 두기</small><b>${rsGame.name}</b><em>${[mode, rs.moves.length + '수 진행'].filter(Boolean).join(' · ')}</em></span><span class="cg">▶</span>`;
      cont.hidden = false; cont.onclick = () => go(rsGame.id, 'resume', '?resume=1');
    } else if (last) {
      const s = games[last.id];
      cont.innerHTML = `<span class="ci">${last.ic}</span><span class="ct"><small>이어서 하기</small><b>${last.name}</b>${s && s.rank ? `<em>${s.rank} · 레이팅 ${s.r}</em>` : ''}</span><span class="cg">▶</span>`;
      cont.hidden = false; cont.onclick = () => go(last.id, 'continue');
    } else {
      cont.innerHTML = `<span class="ci">🎲</span><span class="ct"><small>처음이라면</small><b>오목부터 한 판</b><em>규칙이 가장 쉬워요</em></span><span class="cg">▶</span>`;
      cont.hidden = false; cont.onclick = () => go('omok', 'first');
    }
    $('#hGrid').innerHTML = GAMES.map(g => {
      const s = games[g.id];
      const r = resumes[g.id];
      const sub = r ? `<span class="row">이어서 두기</span><span class="row">${r.moves.length}수 진행</span>`
        : (s && s.games > 0 ? `<span class="row">${s.rank || ''}</span><span class="row">${window.Office ? Office.payText(s.r) : '연봉 ' + Math.max(1800, (s.r || 0) * 8 - 4000).toLocaleString() + '만원'}</span>` : g.tag);
      return `<button type="button" class="hg" data-g="${g.id}" style="--ac:${g.ac}">${g.isNew ? '<i class="nw">NEW</i>' : ''}${r ? '<i class="rs">이어하기</i>' : ''}<span class="gi">${g.ic}</span><b>${g.name}</b><small>${sub}</small></button>`;
    }).join('');
    document.querySelectorAll('.hg').forEach(b => { b.onclick = () => go(b.dataset.g, 'grid'); });
  }
  // 종합 점수: 토스에서는 리더보드, 구글플레이·웹에서는 게임별 레이팅을 보여 준다 (토스 전용 문구·먹통 버튼 방지)
  function scoreSheet() {
    const old = document.getElementById('hScore'); if (old) old.remove();
    get('app_wallet').then(w => {
      const games = (w && w.games) || {};
      const rows = GAMES.map(g => { const s = games[g.id]; return `<li><span>${g.ic} ${g.name}</span><b>${s && s.games > 0 ? s.r.toLocaleString() : '—'}</b></li>`; }).join('');
      const el = document.createElement('div'); el.id = 'hScore'; el.className = 'hscore';
      el.innerHTML = `<div class="hscore-box"><h3>종합 점수</h3><p>플레이한 게임 레이팅의 합이에요</p><ul>${rows}</ul><button type="button">닫기</button></div>`;
      el.onclick = e => { if (e.target === el || e.target.tagName === 'BUTTON') { el.classList.remove('show'); setTimeout(() => el.remove(), 180); } };
      document.body.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
    });
  }
  $('#hRank').onclick = () => {
    const t = T();
    if (window.APP_PLATFORM === 'toss' && t && t.openLeaderboard) { Promise.resolve(t.openLeaderboard()).then(ok => { if (ok === false) scoreSheet(); }).catch(scoreSheet); return; }
    scoreSheet();
  };
  window.addEventListener('pageshow', render);   // coming back from a game refreshes coins and ranks
  render();
  const t = T(); if (t && t.log) t.log('home_open', {});
})();
