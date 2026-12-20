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
  // 메뉴 뒤 배경: 부장님 몰래 딴짓하기의 사무실 (office-bg.js — 정지 화면, 여유 있는 기기는 살아 있는 3D)
  if (window.OfficeBg) OfficeBg.mount(document.body);
  // 제목 아래 시계: 지금 시각(한국 시간)과 칼퇴(18시)까지 남은 시간. 17~18시의 '칼퇴 타임' 안내도 여기서 한다.
  function clock() {
    const el = document.getElementById('hClock'); if (!el) return;
    const d = new Date(Date.now() + 9 * 3600e3), h = d.getUTCHours(), m = d.getUTCMinutes();
    const now = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    let tail;
    if (h >= 9 && h < 18) { const left = (18 - h) * 60 - m; tail = left >= 60 ? '칼퇴까지 ' + Math.floor(left / 60) + '시간 ' + (left % 60) + '분' : '칼퇴까지 ' + left + '분'; if (h === 17) tail += ' · 18시부터 코인 2배'; }
    else if (h === 18) tail = '칼퇴 타임 · 19시까지 코인 2배';
    else if (h >= 19) tail = '퇴근했어요 · 오늘도 칼퇴';
    else tail = '출근 전 · 9시 출근';
    el.innerHTML = '<span>지금</span><b>' + now + '</b><span>' + tail + '</span>';
    el.hidden = false;
  }
  clock(); setInterval(clock, 20000);
  // 게임 줄 아이콘 (선 아이콘, 글자색을 따른다)
  const SV = a => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + a + '</svg>';
  const GICON = {
    omok: SV('<path d="M4 8h16M4 12h16M4 16h16M8 4v16M12 4v16M16 4v16"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="16" cy="8" r="2.6" fill="#1e1812"/>'),
    janggi: SV('<path d="M8.5 3.5h7l5 5v7l-5 5h-7l-5-5v-7z"/><path d="M9 10h6M12 8v8M9.5 14h5"/>'),
    baduk: SV('<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/><circle cx="9.2" cy="9.2" r="2.3" fill="currentColor"/><circle cx="14.8" cy="14.8" r="2.3" fill="#1e1812"/>'),
    chess: SV('<path d="M12 3v3M10.5 4.5h3"/><path d="M8.5 9.5c0-1.8 1.6-3 3.5-3s3.5 1.2 3.5 3c0 2-1.6 2.5-1.6 4.5h-3.8c0-2-1.6-2.5-1.6-4.5z"/><path d="M8 14h8l1 3H7zM6 20.5h12"/>'),
    uno: SV('<rect x="9" y="4" width="10" height="14" rx="2" transform="rotate(12 14 11)"/><rect x="5" y="6" width="10" height="14" rx="2"/><path d="M8 10h4M8 13h2.5"/>')
  };
  const CHEV = '<svg class="gc" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
    const bar = $('#hBar'); if (bar) bar.style.width = Math.max(4, Math.min(100, cv * 10)) + '%';
    const h = new Date(Date.now() + 9 * 3600e3).getUTCHours();
    $('#hKal').hidden = true; void h;  // 칼퇴 타임 안내는 제목 아래 시계(#hClock)가 맡는다 $('#hKal').innerHTML = h === 18 ? '🏃 <b>칼퇴 타임</b> · 19시까지 모든 코인 2배!' : '⏰ 18시부터 <b>칼퇴 타임</b> · 코인 2배';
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
      const badge = r ? '<i class="rs">이어하기</i>' : (g.isNew ? '<i class="nw">NEW</i>' : (!played.length && g.id === 'omok' ? '<i class="nw">처음 추천</i>' : ''));
      return `<button type="button" class="hg" data-g="${g.id}" style="--ac:${g.ac}"><span class="gi">${GICON[g.id] || g.ic}</span><span class="gt"><b>${g.name}</b><small>${sub}</small></span>${badge}${CHEV}</button>`;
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
  // PC 키보드: Enter 로 이어서/처음 시작 진행, ESC 로 열린 시트 닫기 (입력창 포커스 시 제외)
  document.addEventListener('keydown', e => {
    const t = e.target, typing = !!(t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]'));
    if (typing) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      const sc = document.getElementById('hScore'); if (sc) { const b = sc.querySelector('button'); if (b) b.click(); return; }
      if (window.Quick && Quick.closeTop && Quick.closeTop()) return;
      if (window.SettingsUI && SettingsUI.isOpen && SettingsUI.isOpen()) { SettingsUI.close(); return; }
      return;
    }
    if (e.key !== 'Enter' && e.key !== 'NumpadEnter') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const ae = document.activeElement, tag = ae && ae.tagName;
    if (tag === 'BUTTON' || tag === 'A') return;                // 포커스된 카드·버튼은 브라우저가 누른다
    if (document.querySelector('.qk-sheet.show')) return;       // 빠른 한판 시트가 열려 있으면 그 안에서 고른다
    const sc = document.getElementById('hScore');
    if (sc) { const b = sc.querySelector('button'); if (b) { e.preventDefault(); b.click(); } return; }
    const cont = document.getElementById('hCont');
    if (cont && !cont.hidden) { e.preventDefault(); cont.click(); return; }
    const first = document.querySelector('.hg'); if (first) { e.preventDefault(); first.click(); }
  });
  window.addEventListener('pageshow', render);   // coming back from a game refreshes coins and ranks
  render();
  const t = T(); if (t && t.log) t.log('home_open', {});
})();
