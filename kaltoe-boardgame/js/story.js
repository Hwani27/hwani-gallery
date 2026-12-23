/* ===== 칼퇴 보드게임 — story scenes and endings =====
   One story shared by all five games of the combined app (오목·장기·바둑·체스·원카드). A stage scene plays every time that stage starts.
   - prologue: first time a game opens
   - pre-stage scene: before 승진 도전 stage N (the games call window.StoryGate from startStage)
   - post-win line: after beating stage N for the first time, then the 인사 발령 공문 (fun.js)
   - stage 10 → ending choice (🏢 사장 / 🍗 퇴사); all five games' 잼사장 beaten (BOSS_GAMES) → 👑 hidden ending
   Seen scenes and endings live in Meta.data.growth.story (shared across the combined app). */
const Story = (function () {
  const ID = window.GAME_ID;
  const ME = { ic: '🧑‍🎓', name: '나' };
  // line: [who, text]  who = character name | '나' | '방송' | '@' (place / narration)
  const S = {
    pro: { place: '보드게임 주식회사 로비 · 오전 8시 59분', bg: 'lobby', lines: [
      ['방송', '오늘도 전 직원 야근입니다. 파이팅!'], ['나', '(출근 첫날부터 야근이라고?)'],
      ['잼부장', '신입? 우리 회사는 승진을 보드게임으로 정해.'], ['잼부장', '칼퇴하고 싶으면… 올라와 봐.']] },
    1: { place: '인턴 자리', bg: 'desk', lines: [['잼꼬마', '니가 신입임? 나도 인턴임 ㅋ'], ['나', '(초등학생이 왜 회사에…?)'], ['잼꼬마', '우리 아빠가 사장인데 ㅇㅇ. 나 이기면 인정해 줌']], win: ['잼꼬마', '아빠한테 다 이를 거야! 메롱~'] },
    2: { place: '탕비실', bg: 'pantry', lines: [['잼인턴', '동기님도 정규직 전환 노리세요?'], ['나', '(정규직 자리가 하나뿐이라고?)'], ['잼인턴', '자리는 하나래요… 죄송하지만 제가 가져갈게요!']], win: ['잼인턴', '정규직은 동기님 거예요. 대신 커피는 제가 탈게요 ㅠ'] },
    3: { place: '오후 5시 59분 사무실', bg: 'desk', lines: [['잼사원', '여기서 칼퇴하면 찍혀요. 저도 1년째 못 해봤어요'], ['잼사원', '바꾸고 싶으면 위로 가야 돼요. 사장실까지요'], ['잼사원', '일단 저부터 이겨 보세요. 힘들 걸요?']], win: ['잼사원', '당신이라면… 진짜 칼퇴시켜 줄 수도 있겠다'] },
    4: { place: '모니터 두 대 켜진 자리', bg: 'desk', lines: [['잼대리', '요즘 신입이 실적을 올린다며?'], ['나', '(실적이라기보단… 칼퇴하려고요)'], ['잼대리', '이 회사 일은 내가 다 해. 자리 뺏기면 곤란하지'], ['잼대리', '정리해 드릴게요. 최종_최종으로']], win: ['잼대리', '…이제 내 일 좀 나눠 해주세요. 진심입니다'] },
    5: { place: '회의실 · 화이트보드 가득', bg: 'meeting', lines: [['잼과장', '자, 이 대국에 대한 킥오프 미팅부터 하죠'], ['나', '(벌써 7시인데…)'], ['잼과장', '야근이 왜 있냐고요? 회의가 길어서죠. 🙂']], win: ['잼과장', '…회의를 줄이는 방안에 대해 회의를 해보죠'] },
    6: { place: '옥상 흡연실 옆 벤치', bg: 'roof', lines: [['잼차장', '자네가 요즘 소문난 그 신입이구먼'], ['잼차장', '나도 한때 칼퇴를 꿈꿨지. 20년 전 얘기야'], ['나', '(20년째 꿈만 꾸셨다고요…?)'], ['잼차장', '나를 이기면 위로 올라가는 길을 알려주지']], win: ['잼차장', '잼부장을 조심하게. 그 친구가 야근을 만든 장본인이야'] },
    7: { place: '부장실 · 밤 9시', bg: 'night', lines: [['잼부장', '첫날 로비에서 본 신입이군. 여기까지 올 줄은 몰랐어'], ['잼부장', '칼퇴? 우리 때는 말이야, 퇴근이란 단어도 없었어'], ['잼부장', '결과로 증명하게']], win: ['잼부장', '…사실 나도 집에 가고 싶었네. 임원실 엘리베이터는 저쪽이야'] },
    8: { place: '임원 라운지 · 창밖 야경', bg: 'night', lines: [['잼이사', '칼퇴라… 흥미로운 아젠다군'], ['잼이사', '하지만 큰 그림으로 보면, 야근은 성장의 상징이지'], ['나', '(그 큰 그림에 우리 집은 없나요…)']], win: ['잼이사', '자네 같은 인재는 상무가 가만두지 않을 거야. 조심하게'] },
    9: { place: '불 꺼진 복도 · 자정', bg: 'dark', lines: [['잼상무', '…기다렸다'], ['잼상무', '사장을 끌어내리면 이 회사는 내 것. 야근은 두 배로 늘린다'], ['잼상무', '내 편에 서라. 아니면… 여기서 끝이다'], ['나', '(여기서 물러서면 야근 두 배다)']], win: ['잼상무', '…강하군. 사장님이 기다리실 거다'] },
    10: { place: '사장실 · 벽에 걸린 사훈 "전 직원 야근"', bg: 'boss', lines: [['잼사장', '여기까지 올라온 건 자네가 처음이군'], ['잼사장', '이 사훈, 내가 쓴 게 아니네. 30년 전 내 상사가 쓴 거지'], ['잼사장', '나도 인턴 땐 칼퇴를 꿈꿨어. 그런데 올라올수록 잊었지'], ['잼사장', '자네가 날 이긴다면… 그 꿈, 자네에게 맡기겠네']], win: ['잼사장', '자, 이 자리는 이제 자네 것일세. 어떻게 하겠나?'] },
    boss: { place: '로비 · 다음 날 오후 5시 59분', bg: 'lobby', ending: '🏢 사장 엔딩 · 오늘부터 6시 퇴근', lines: [
      ['방송', '전 직원, 6시에 퇴근합니다. 이건 사장 명령입니다'], ['@', '사훈 액자가 바뀌었다 — "전 직원 야근" → "전 직원 칼퇴"'],
      ['잼사원', '저… 1년 만에 해 떠 있을 때 퇴근해요 ㅠㅠ'], ['잼차장', '허허, 자네가 해냈구먼'], ['잼꼬마', '그럼 이제 나 학원 가도 됨?']] },
    quit: { place: '1년 뒤 · 동네 치킨집 「잼닭」', bg: 'chicken', ending: '🍗 퇴사 엔딩 · 치킨집 사장님', lines: [
      ['나', '사장 자리는 괜찮습니다. 저는… 그냥 칼퇴가 하고 싶었어요'], ['@', '1년 뒤, 동네에 치킨집 「잼닭」이 문을 열었다'],
      ['잼차장', '허허, 회사 때려치고 치킨집 하자던 말이 진짜가 됐구먼'], ['@', '가게 문 안내: 영업시간 ~ 저녁 6시 (칼퇴)']] },
    // 게임마다 하나씩: 그 게임에서 잼사원(3단계)을 처음 이긴 뒤 한 번 나온다 (2026-12-23)
    g_omok: { place: '탕비실 · 달력 뒷면', bg: 'pantry', name: '오목 이야기 · 달력 뒷면의 비밀', lines: [['잼사원', '이 달력 뒷면 보이세요? 격자가 딱 열다섯 줄이에요'], ['잼인턴', '점심마다 여기서 오목 두다 걸린 선배가 셋이래요'], ['나', '(걸린 사람은 어떻게 됐는데요…?)'], ['잼사원', '전부 승진했대요. 이상하죠?']] },
    g_janggi: { place: '옥상 평상 · 점심시간', bg: 'roof', name: '장기 이야기 · 끝까지 간 졸', lines: [['잼차장', '장기는 말일세, 졸 하나도 함부로 버리면 안 돼'], ['나', '(우리 팀에서 졸은 누구죠…?)'], ['잼차장', '허허, 끝까지 간 졸이 제일 무섭지. 자네처럼 말이야']] },
    g_baduk: { place: '회의실 · 불 꺼진 뒤', bg: 'meeting', name: '바둑 이야기 · 집을 짓는 게임', lines: [['잼과장', '바둑은 집을 짓는 게임이죠'], ['나', '(저는 집에 가고 싶은데요)'], ['잼과장', '…그 말, 회의록에는 안 적을게요']] },
    g_chess: { place: '임원 라운지 · 대리석 체스판', bg: 'night', name: '체스 이야기 · 폰의 꿈', lines: [['잼이사', '폰이 끝까지 가면 무엇이 되는지 아나?'], ['나', '(퇴근이요?)'], ['잼이사', '퀸이라네. 하지만 자네 답이 더 마음에 드는군']] },
    g_uno: { place: '휴게실 · 금요일 오후 5시', bg: 'pantry', name: '원카드 이야기 · 처음 외친 칼퇴', lines: [['잼꼬마', '한 장 남았는데 왜 칼퇴라고 안 외침?'], ['잼대리', '회사에서 그 말을 크게 외친 사람이 없었거든'], ['나', '(그럼 제가 처음으로 외쳐 볼게요)'], ['@', '그날 휴게실에 처음으로 "칼퇴!" 소리가 울렸다']] },
    g_othello: { place: '사무실 · 인사 이동 날', bg: 'desk', name: '리버시 이야기 · 인사 이동 날', lines: [['잼대리', '어제는 흰 명패, 오늘은 검은 명패. 인사 이동이 딱 리버시야'], ['나', '(뒤집힌 사람은 괜찮은 거예요?)'], ['잼대리', '모서리만 잡으면 안 뒤집혀. 그래서 다들 구석 자리를 노리지']] },
    hidden: { place: '꼭대기층 · 아무도 모르던 회장실', bg: 'gold', ending: '👑 히든 엔딩 · 회장님의 호출', lines: [
      ['잼회장', '오목, 장기, 바둑, 체스, 원카드에 리버시까지… 자네가 다 이겼다며?'], ['잼꼬마', '할아버지!! 이 형이 나 맨날 이겨!'],
      ['잼회장', '자네가 이 회사의 진짜 주인일세. 주 4일제, 해 보겠나?'], ['@', '사원증에 「명예 회장」이 새겨졌다']] },
  };
  // 히든 엔딩 조건: 합본 앱에 들어 있는 다섯 게임의 잼사장을 모두 격파
  const BOSS_GAMES = ['omok', 'janggi', 'baduk', 'chess', 'uno', 'othello'];
  // 원카드는 판을 '두지' 않으니 장면 대사의 '대국'을 '판'으로 읽는다
  const W = t => ID === 'uno' ? String(t).replace(/대국/g, '판') : t;
  const WHO = n => n === '나' ? ME : n === '방송' ? { ic: '📢', name: '사내 방송' } : n === '잼회장' ? { ic: '🧓', name: '잼회장' }
    : ((window.Characters && Characters.list.find(c => c.name === n)) || { ic: '💬', name: n });
  const st = () => { const d = Meta.data; d.growth = d.growth || {}; const g = d.growth; g.story = g.story || { seen: {}, end: {}, boss: {} }; return g.story; };
  const log = (n, p) => { const t = window.Toss; if (t) t.log(n, Object.assign({ game: ID }, p || {})); };

  // ---- scene player ----
  // 문맥에 맞는 말풍선·모션 감정 (놀람·분노·웃음·슬픔·의문)
  function moodOf(t) {
    if (/메롱|ㅋㅋ|ㅋ|ㅎㅎ|히히/.test(t)) return 'laugh';
    if (/[!！]/.test(t)) return /(두 배|내 것|끝이다|반칙|가만두지|잊었지|조심하게|야근!|멈춰|당장)/.test(t) ? 'angry' : 'shock';
    if (/[?？]|나요\?|군요\?/.test(t)) return 'question';
    if (/ㅠ|ㅜ|…|\.\.\./.test(t)) return 'sad';
    return '';
  }
  // 장면의 대화 상대(나·방송·해설이 아닌 첫 화자) — 투샷 오른쪽에 세운다
  function partnerOf(lines) {
    for (let k = 0; k < lines.length; k++) { const w = lines[k][0]; if (w !== '나' && w !== '방송' && w !== '@') return w; }
    return null;
  }
  const tr = s => { try { if (window.I18N && I18N.t) return I18N.t(s); } catch (e) {} return s; };
  const sfx = k => { try { if (typeof SFX !== 'undefined' && SFX[k]) SFX[k](); } catch (e) {} };

  // ---- scene player ----
  function play(key, opts) {
    const sc = S[key]; if (!sc) { opts && opts.done && opts.done(); return; }
    const lines = opts && opts.lines ? opts.lines : opts && opts.only ? [opts.only] : sc.lines;
    let el = document.getElementById('tgScene');
    if (!el) { el = document.createElement('div'); el.id = 'tgScene'; document.body.appendChild(el); }
    el.className = 'show bg-' + sc.bg; el.onclick = null;
    let i = 0, timer = null, typing = false, finishTyping = null;
    let mottoFlipped = false, flipJust = false;
    const ending = sc.ending && !(opts && opts.only) ? `<div class="sc-end">${sc.ending}</div>` : '';
    const partner = partnerOf(lines);
    const room = sc.bg === 'boss' ? 'boss' : sc.bg === 'night' || sc.bg === 'dark' ? 'night' : sc.bg === 'roof' ? 'roof' : 'desk';
    const rankOf = (name) => {
      if (name === '잼회장') return 10;
      const list = window.Characters && Characters.list;
      if (!list) return name === '나' ? 2 : 7;
      const hit = list.find(c => c.name === name);
      return hit ? hit.s[0] : (name === '나' ? 2 : 7);
    };
    const stopType = () => { if (timer) { clearInterval(timer); timer = null; } typing = false; };
    const startType = (targets, full, speed, onDone) => {
      stopType(); typing = true; let k = 0; const len = full.length;
      const paint = v => targets.forEach(n => { if (n) n.textContent = v; });
      const finish = () => { stopType(); paint(full); onDone && onDone(); };
      paint('');
      finishTyping = finish;
      if (!len) { finish(); return; }
      timer = setInterval(() => { k++; paint(full.slice(0, k)); if (k >= len) finish(); }, speed);
    };
    const close = () => { stopType(); if (window.Cast3D) Cast3D.clear(el.querySelector('.sc-stage')); el.className = ''; el.innerHTML = ''; el.onclick = null; opts && opts.done && opts.done(); };

    // 컷 포인트 연출 — 무대 위에 겹쳐 그리는 장식 (3D 캔버스와 별개로 DOM)
    const stageCut = (w, t, view) => {
      const cut = view.querySelector('.sc-cut'); if (!cut) return;
      let h = '';
      if (w === '방송') {
        h = '<div class="sc-onair"><div class="sc-onair-box"><div class="sc-spk"><i>📢</i><b></b><b class="w2"></b><b class="w3"></b></div>' +
          '<div class="sc-led"><div class="sc-led-h"><span class="sc-rec"></span><b>사내 방송</b><em>ON AIR</em></div><p class="sc-led-p"></p></div></div></div>';
      } else if (sc.bg === 'meeting') {
        h = '<div class="sc-prop sc-wb"><b>킥오프 미팅</b><span>야근 줄이기? · 회의 줄이기 · 회의를 줄이는 회의</span><i class="sc-pin">📌</i></div>';
      } else if (sc.bg === 'night' || sc.bg === 'dark') {
        const hm = /(\d+)시/.exec(sc.place);
        const hh = sc.bg === 'dark' ? '00:00' : (hm ? ('0' + hm[1]).slice(-2) + ':00' : '21:00');
        h = '<div class="sc-prop sc-clk"><b>' + hh + '</b><em>🌙 야근 중</em></div>';
      } else if (sc.bg === 'boss') {
        h = '<div class="sc-prop sc-motto"><span>사훈</span><b>전 직원 야근</b></div>';
      } else if (sc.bg === 'chicken') {
        h = '<div class="sc-prop sc-sign"><span>🍗</span><b>잼닭</b><em>치킨 · 호프</em></div>';
      } else if (sc.bg === 'gold') {
        h = '<div class="sc-prop sc-crown"><span>👑</span><i class="g1"></i><i class="g2"></i><i class="g3"></i></div>';
      } else if (key === 'boss' && sc.bg === 'lobby') {
        // 사장 엔딩: 사훈 액자가 "전 직원 야근" → "전 직원 칼퇴" 로 뒤집힌다
        h = '<div class="sc-prop sc-motto3d' + (mottoFlipped ? (flipJust ? ' flip' : ' flip done') : '') + '"><span>사훈</span><div class="sc-mt3"><b class="f">전 직원 야근</b><b class="k">전 직원 칼퇴</b></div></div>';
      }
      cut.innerHTML = h;
    };

    const draw = () => {
      const [w, t0] = lines[i], t = W(t0), who = WHO(w), nar = w === '@', onair = w === '방송';
      const lineMood = (nar || onair) ? '' : moodOf(t);
      // 무대(.sc-stage)는 장면 하나에 하나만 만든다: 대사마다 캔버스를 새로 만들면 WebGL 컨텍스트가
      // 한 줄에 하나씩 쌓여(모바일은 16개가 한도) 결국 보드 화면까지 하얗게 날아간다.
      let view = el.querySelector('.sc-stage');
      if (!view) {
        el.innerHTML = '<div class="sc-stage"></div>' + ending + '<div class="sc-dock"></div>';
        view = el.querySelector('.sc-stage');
        const cl = document.createElement('div'); cl.className = 'sc-cut'; view.appendChild(cl);
      }
      // 사장 엔딩의 사훈 액자 뒤집힘: 해설 줄에서 한 번만 애니메이션
      flipJust = false;
      if (key === 'boss' && sc.bg === 'lobby' && w === '@' && /사훈 액자/.test(t) && !mottoFlipped) { mottoFlipped = true; flipJust = true; setTimeout(() => sfx('emphasis'), 120); }
      stageCut(w, t, view);

      const dots = lines.map((_, k) => k === i ? '●' : '○').join(' ');
      const dock = el.querySelector('.sc-dock');
      dock.innerHTML = (nar ? '<div class="sc-nar"><span class="sc-nar-tx"></span></div>'
        : `<div class="sc-bub${partner ? '' : ' solo'}${w === '나' ? ' me' : ''}${onair ? ' pa' : ''}${lineMood ? ' em-' + lineMood : ''}"><b>${who.name}</b><p></p></div>`) +
        '<div class="sc-hint"></div>' +
        `<div class="sc-bar"><span class="sc-place">${sc.place}</span><button type="button" class="sc-skip">건너뛰기</button></div>`;
      const bub = dock.querySelector('.sc-bub');
      if (bub && lineMood) { bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); }
      const hint = dock.querySelector('.sc-hint');
      const hintFor = (tp) => {
        const tail = tp ? '화면을 누르면 바로 완성'
          : (i + 1 >= lines.length && typeof key === 'number' && !(opts && opts.only) ? (ID === 'uno' ? '화면을 누르면 카드 돌리기' : '화면을 누르면 대국 시작') : '화면을 누르면 다음');
        return dots + ' · ' + tail;
      };
      hint.textContent = hintFor(true);

      // 캐릭터 무대 — 왼쪽 나, 오른쪽 상대(투샷). 해설(@)·방송 컷은 캐릭터만 감추고 컨텍스트는 다음 줄이 이어 쓴다
      if (window.Cast3D) {
        if (nar || onair) Cast3D.clear(view, true);
        else if (partner) {
          const meTalk = w === '나', opTalk = w === partner;
          const tattle = w === '잼꼬마' && /이를|메롱/.test(t);
          Cast3D.showDuo(view, {
            left: { rank: rankOf('나'), talk: meTalk && !tattle, emotion: meTalk && !tattle ? lineMood : '', pose: '' },
            right: { rank: rankOf(partner), talk: opTalk && !tattle, emotion: opTalk && !tattle ? lineMood : '', pose: tattle ? 'tattle' : '' },
            active: meTalk ? 'l' : (opTalk ? 'r' : ''),
            office: true, room: room, motion: window.Cast3D.lowEnd() ? false : undefined
          });
        } else {
          Cast3D.show(view, { rank: rankOf(w), office: true, talk: true, motion: window.Cast3D.lowEnd() ? false : undefined, room: room });
        }
      }
      dock.querySelector('.sc-skip').onclick = e => { e.stopPropagation(); log('scene_skip', { key, at: i }); close(); };

      // 효과음: 사내 방송 차임벨 · 강조 대사
      if (onair) setTimeout(() => sfx('broadcast'), 60);
      else if (lineMood === 'shock' || lineMood === 'angry' || lineMood === 'laugh') setTimeout(() => sfx('emphasis'), 60);

      // 타자기 효과 (화면을 한 번 누르면 남은 글자 완성, 다시 누르면 다음 대사)
      const full = tr(t);
      const targets = nar ? [dock.querySelector('.sc-nar-tx')] : [dock.querySelector('.sc-bub p')];
      const led = view.querySelector('.sc-led-p'); if (led) targets.push(led);
      startType(targets, full, nar ? 16 : (full.length > 34 ? 24 : 30), () => { hint.textContent = hintFor(false); });
    };

    el.onclick = (e) => {
      if (e && e.target && e.target.closest && e.target.closest('.sc-skip')) return;
      if (typing) { if (finishTyping) finishTyping(); return; }
      i++;
      if (i >= lines.length) { close(); return; }
      draw(); if (typeof SFX !== 'undefined' && SFX.tap) SFX.tap();
    };
    draw(); log('scene_show', { key });
  }


  // ---- 재대결 대사: 같은 상대에게 지고 다시 오면(전적 기준) 다른 장면을 보여준다 ----
  const REMATCH = {
    1: [[['잼꼬마', '또 하시게요? 절대 못 이긴다니까요 ㅋ'], ['나', '(초딩한테 두 번 질 순 없어)'], ['잼꼬마', '아빠한테 이긴 얘기 다 했는데, 또 지면 창피하겠네']],
        [['잼꼬마', '또 왔네? 이쯤 되면 제 팬 아니에요?'], ['나', '(오늘은 진짜 이긴다)'], ['잼꼬마', '져도 울지 마세요. 학원 가야 돼서 빨리 끝낼게요']]],
    2: [[['잼인턴', '또 오셨어요? 정규직 자리는 제가 지킨다니까요'], ['나', '(커피값은 내가 낼게, 자리는 양보해)'], ['잼인턴', '동기님, 이번에도 죄송하게 됐어요']],
        [['잼인턴', '또또 오셨네요. 끈기는 정규직감이에요'], ['잼인턴', '그래도 자리는 하나라서요… 죄송해요!']]],
    3: [[['잼사원', '또 하시게요? 저도 칼퇴 못 해본 지 1년이라니까요'], ['나', '(오늘 이기면 둘 다 칼퇴하는 거예요)'], ['잼사원', '좋아요. 대신 봐주기는 없어요']],
        [['잼사원', '또 오셨네요. 우리 이러다 정들겠어요'], ['잼사원', '칼퇴의 길은 멀고도 험하네요. 가시죠']]],
    4: [[['잼대리', '또 하시게요? 절대 못 이긴다니까요'], ['잼대리', '이 판도 제가 정리해 드릴게요. 최종_최종으로요'], ['나', '(오늘은 진짜 최종이다)']],
        [['잼대리', '또 오셨어요? 버전이 몇 개째인지 아세요?'], ['나', '(최종_진짜최종_마지막이다)'], ['잼대리', '좋아요. 이번엔 제가 먼저 퇴근해 볼게요']]],
    5: [[['잼과장', '또 하시게요? 킥오프 미팅부터 다시 하죠'], ['나', '(회의는 짧게, 대국은 길게요)'], ['잼과장', '좋습니다. 안건은 하나, 절대 못 이긴다니까요']],
        [['잼과장', '재대결 안건이 또 올라왔네요'], ['잼과장', '결론부터 말하죠. 이번에도 제가 이깁니다']]],
    6: [[['잼차장', '또 왔구먼. 절대 못 이긴다니까'], ['나', '(20년 꿈, 제가 대신 이뤄드릴게요)'], ['잼차장', '허허, 그 패기면 한 판 더 어울려 주지']],
        [['잼차장', '자네 끈기는 부장감이야'], ['잼차장', '그래도 오늘은 내가 먼저 집에 가겠네']]],
    7: [[['잼부장', '또 하겠나? 절대 못 이긴다니까'], ['나', '(부장님도 집에 가고 싶으시잖아요)'], ['잼부장', '…그 말은 반칙일세. 한 판 하지']],
        [['잼부장', '또 왔군. 야근을 만든 장본인이라 불리던 나일세'], ['잼부장', '오늘 지면… 나도 칼퇴를 인정하지']]],
    8: [[['잼이사', '또 하시겠습니까? 큰 그림은 안 바뀝니다'], ['나', '(큰 그림에 제 퇴근도 넣어주세요)'], ['잼이사', '흥미롭군요. 아젠다로 올려보죠']],
        [['잼이사', '재대결이라… 리스크 관리가 안 되는군요'], ['잼이사', '좋습니다. 이번 판이 마지막 아젠다입니다']]],
    9: [[['잼상무', '또 왔나. 절대 못 이긴다니까'], ['나', '(야근 두 배는 막아야 해)'], ['잼상무', '…그 눈빛, 나쁘지 않군. 앉아라']],
        [['잼상무', '끈질기군. 내 편에 서라는 말은 취소다'], ['잼상무', '오늘은 정면으로 부딪혀 보자']]],
    10: [[['잼사장', '또 하겠나? 사장 자리는 쉽게 안 준다니까'], ['나', '(전 직원 칼퇴가 걸렸습니다)'], ['잼사장', '좋네. 그 꿈, 다시 한번 시험해 보지']],
         [['잼사장', '또 왔군. 자네 같은 신입은 30년 만에 처음이야'], ['잼사장', '오늘 이기면… 사훈을 바꿔도 좋네']]],
  };
  function variantLines(s) {
    const opp = window.Characters && Characters.ofStrength(s);
    if (!opp || !window.Meta || !Meta.records) return null;
    const r = (Meta.records().byOpp || {})[ID + ':' + opp.name];
    if (!r || !(r.w + r.l + r.d)) return null;              // 첫 대국: 원래 장면
    if (r.w > 0) return [[opp.name, '지난번엔 제가 방심했어요. 오늘은 다릅니다'], ['나', '(승자의 여유로 가보자)'], [opp.name, '자, 다시 한 판 하시죠']];
    const sets = REMATCH[s]; if (!sets) return null;
    const lines = (r.l >= 2 ? sets[1] : sets[0]).slice();
    if (r.l >= 3) lines.push([opp.name, '벌써 ' + (r.l + 1) + '번째 도전이네요. 끈기 하나는 인정해요']);
    return lines;
  }

  // ---- hooks ----
  let pass = 0;
  window.StoryGate = (s, go) => {
    if (!S[s]) return true;
    if (pass === s) { pass = 0; return true; }
    const g = st();
    if (!g.seen[s]) { g.seen[s] = 1; Meta.save(); }
    pass = s;
    play(s, { done: go, lines: variantLines(s) || undefined });
    return false;
  };
  function choice(done) {
    const box = document.createElement('div');
    box.innerHTML = `<p class="tg-note">👑 잼사장: "자, 이 자리는 이제 자네 것일세. 어떻게 하겠나?"</p>`;
    [['boss', '🏢 사장이 된다', '회사를 바꾸고 전 직원 칼퇴'], ['quit', '🍗 사직서를 낸다', '사장 자리 대신 내 칼퇴']].forEach(([k, t, sub]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tg-row';
      b.innerHTML = `<span class="t"><b>${t}</b><small>${sub}</small></span>`;
      b.onclick = () => { Meta.closeSheet(); log('ending_pick', { k }); setTimeout(() => ending(k, done), 250); };
      box.appendChild(b);
    });
    Meta.sheet('엔딩을 고르세요', box);
  }
  function ending(k, done) {
    const g = st(); const first = !g.end[k]; g.end[k] = Meta.dayNumber(); if (k === 'quit') Meta.data.growth.title = '치킨집 사장';
    if (k === 'boss' && Meta.data.growth.title === '치킨집 사장') Meta.data.growth.title = '';
    Meta.save(); log('ending_show', { k, first });
    play(k, { done: () => { if (first) Meta.toast('📔 엔딩을 회사 생활 앨범에 담았어요 (' + Object.keys(g.end).length + '/3)', 2600); done && done(k); } });
  }
  // called by fun.js after a first stage win (before the 인사 발령 공문)
  function afterWin(s, next) {
    const g = st(); const sc = S[s];
    if (s === 10) {
      const thenHidden = k => { g.boss[ID] = 1; Meta.save(); const all = BOSS_GAMES.every(x => g.boss[x]);
        if (all && !g.end.hidden) setTimeout(() => ending('hidden', () => { Meta.data.growth.title = '명예 회장'; Meta.save(); }), 600); next && next(k); };
      const picked = g.end.boss || g.end.quit;
      if (sc && sc.win) play(10, { only: sc.win, done: () => { if (picked) next && next(); else choice(thenHidden); } });
      else if (picked) next && next(); else choice(thenHidden);
      return;
    }
    const own = 'g_' + ID, tail = () => {
      if (s === 3 && S[own] && !g.seen[own]) { g.seen[own] = 1; Meta.save(); log('story_own', {}); setTimeout(() => play(own, { done: () => next && next() }), 250); }
      else next && next();
    };
    if (sc && sc.win) play(s, { only: sc.win, done: tail }); else tail();
  }
  // ---- 회사 생활 앨범 ----
  function album() {
    const g = st(); const box = document.createElement('div');
    const row = (k, t, sub, ok) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tg-row' + (ok ? '' : ' lock');
      b.innerHTML = `<span class="t"><b>${ok ? t : '🔒 ' + t}</b><small>${sub}</small></span><span class="tg-pill">${ok ? '보기' : ''}</span>`;
      b.onclick = () => { if (!ok) return; Meta.closeSheet(); setTimeout(() => play(k), 250); }; box.appendChild(b); };
    box.insertAdjacentHTML('beforeend', `<p class="tg-note">엔딩 ${Object.keys(g.end).length} / 3 · 장면은 처음 볼 때 자동으로 담겨요</p>`);
    row('boss', '🏢 사장 엔딩', '잼사장을 이기고 사장이 된다', !!g.end.boss);
    row('quit', '🍗 퇴사 엔딩', '잼사장을 이기고 사직서를 낸다', !!g.end.quit);
    row('hidden', '👑 히든 엔딩', BOSS_GAMES.length + '개 게임 모두에서 잼사장 격파 (' + BOSS_GAMES.filter(x => g.boss[x]).length + '/' + BOSS_GAMES.length + ')', !!g.end.hidden);
    row('pro', '프롤로그 · 첫 출근', '보드게임 주식회사 로비', !!g.seen.pro);
    for (let s = 1; s <= 10; s++) { const c = WHO(S[s].lines.find(l => l[0] !== '나')[0]); row(s, s + '단계 · ' + c.ic + ' ' + c.name, S[s].place, !!g.seen[s]); }
    BOSS_GAMES.forEach(id => { const k = 'g_' + id; row(k, S[k].name, g.seen[k] ? S[k].place : '이 게임에서 잼사원 이기기', !!g.seen[k]); });
    Meta.sheet('📔 회사 생활 앨범', box);
  }
  // prologue on the first visit (휴게실 빠른 한판으로 들어온 판에는 대사를 끼우지 않는다)
  const quickMatch = () => !!(window.KALTOE_QUICK_LV || /[?&]quick=\d/.test(location.search));
  Meta.init().then(() => { const g = st(); if (!g.seen.pro && !quickMatch()) { g.seen.pro = 1; Meta.save(); setTimeout(() => play('pro'), 700); } }).catch(() => {});
  return { play, afterWin, album, ending };
})();
window.Story = Story;
