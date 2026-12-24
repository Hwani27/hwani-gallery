/* ===== 선생님 몰래 딴짓하기 — game.js =====
   흐름: 타이틀 → 스테이지 인트로 → 플레이(딴짓/위장) → 발각·방과후·하교 → 다음 날 → 엔딩
   판정: 선생님이 "본다"가 되는 순간 work 상태 + 공부 척도 55% 이상이면 통과, 아니면 즉시 발각.

   ─ 밸런스 곡선(월→토) ─
   days: warn(경고 1.72→1.24초) · gap(순찰 간격 6.6→4.6초) · gait(순찰 속도 0.86→1.22배)
         gaze(시선 각도 52°→100°) · gain(게이지 속도 1.16→0.85배) · secs(제한 46→51초)
   모두 하루에 0.05~0.10씩만 움직여 초반 급사·특정 요일 급등이 없도록 한다.
   ※ 시선 각도 = 3D 교실 바닥에 그려지는 선생님 감시 부채꼴(넓을수록 멀리서 본다). */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[(Math.random() * a.length) | 0]; };
  var now = function () { return performance.now() / 1000; };

  /* ③ 오늘의 챌린지: 날짜 시드 난수(BR)는 '선생님 순찰·접근·페인트' 패턴에만 쓴다.
     플레이어 입력은 이 난수를 소비하지 않으므로 같은 날 모든 유저가 같은 패턴을 겪는다. */
  function BR() { return S.br ? S.br() : Math.random(); }
  function brnd(a, b) { return a + BR() * (b - a); }

  /* ---------------- stages ---------------- */
  var STAGES = [
    {
      id: 'mon', day: '월요일', name: '잼선생님 순찰', tag: '쉬움', pips: 1,
      secs: 46, warn: 1.72, gap: [6.6, 9.4], turnback: 0, double: 0,
      gait: 0.86, gaze: 52, gain: 1.16, firstCheck: 4.8,
      temptation: false, suspicion: false, bosses: ['jambujang'],
      slack: 'jump', file: '수학_문제풀이_최종_진짜최종.xlsx', url: 'minigame.co.kr/block',
      desc: '선생님이 교실 뒤에서 다가온다. 다가오는 동안 재빨리 「공부하는 척!」.',
      story: [{ who: 'jambujang', line: '월요일 15:05. 마지막 수업, 교실 뒤에서 발소리가 들린다…' },
              { who: 'jamintern', line: '짝꿍, 나 오늘 4시에 진짜 갈 수 있는 거야?' }],
      rules: ['공책 더미·우유 잔이 다가온다. <b>타이밍 점프</b>로 넘어라!',
        '넘을 때 <b>공중 코인</b>을 먹으면 게이지 대폭 상승. 부딪히면 콤보 리셋·감점.']
    },
    {
      id: 'tue', day: '화요일', name: '잼선생님 물 급복귀', tag: '보통', pips: 2,
      secs: 46, warn: 1.62, gap: [6.0, 8.7], turnback: 0.1, double: 0, coffee: true,
      gait: 0.94, gaze: 62, gain: 1.09, firstCheck: 5.0,
      temptation: false, suspicion: false, bosses: ['jambujang'],
      slack: 'chat', file: '화요일_숙제_모음_최종.xlsx', url: 'talk.jam.co.kr/딴짓방',
      desc: '단톡방 알림이 쏟아진다. 선생님은 물 마시러 갔다… 생각보다 빨리 돌아온다.',
      story: [{ who: 'jamdaeri', line: '단톡방 터졌어 ㅋㅋ 선생님 물 마시러 감! 지금이야' },
              { who: 'jambujang', line: '…잠깐 교무실 다녀오지.' }],
      rules: ['💬 <b>친구 톡·꿀잼 짤</b>(초록·파랑)만 눌러 답장 → 콤보·게이지 상승.',
        '📌 <b>선생님 숙제 지시·방과후 알림</b>(빨강)을 누르면 의심도 급증! 읽고 골라라.']
    },
    {
      id: 'wed', day: '수요일', name: '잼짝꿍 유혹 공작', tag: '보통', pips: 2,
      secs: 47, warn: 1.52, gap: [5.6, 8.3], turnback: 0.18, double: 0.14,
      gait: 1.0, gaze: 72, gain: 1.02, firstCheck: 5.0,
      temptation: true, suspicion: false, bosses: ['jambujang'],
      slack: 'chart', file: '수요일_숙제_진짜마지막_v7_최종.xlsx', url: 'resell.jam.co.kr/figure',
      desc: '잼짝꿍가 옆에서 차트를 켜 준다. 그리고 선생님이 지나간 척하다 돌아본다.',
      story: [{ who: 'jamdaeri', line: '한정판 카드 시세 급등 중! 한 번만 사고 팔아 봐 👀' },
              { who: 'jambujang', line: '흠… 누가 카드 장사를 하나…' }],
      rules: ['차트 아래 <b>[🛒 사기]</b> 버튼으로 사고 → 시세가 올라가면 <b>[💸 팔기]</b> 버튼으로 팔기.',
        '<b>빨간 대박 존</b>에서 팔면 게이지·콤보 대폭 상승. 바닥권에서 사면 보너스, 고점 추격 구매는 의심! 위장 중엔 차트가 <b>정지</b>.']
    },
    {
      id: 'thu', day: '목요일', name: '잼교장선생님 뒤에서 접근', tag: '어려움', pips: 3,
      secs: 48, warn: 1.44, gap: [5.2, 7.9], turnback: 0.26, double: 0.2, stealth: 0.34,
      gait: 1.07, gaze: 82, gain: 0.96, firstCheck: 5.2,
      temptation: false, suspicion: false, bosses: ['jambujang', 'jamsajang'],
      slack: 'video', file: '목요일_발표자료_초안_진짜.xlsx', url: 'youtube.com/shorts',
      desc: '숏폼이 자동 재생된다. 그런데 발소리도 없이 등 뒤로 교장선생님이 다가온다.',
      story: [{ who: 'jamdaeri', line: '이거 3초만 보려다… 다음 영상이 안 멈춰 ㅋㅋ' },
              { who: 'jamsajang', line: '뒤에서 한참 봤네. …뭐 하고 있나.' }],
      rules: ['카드마다 방향 미션이 다르다: <b>⬆ 다음 · ⬇ 저장 · ➡ 좋아요 · ⬅ 광고 스킵</b>. 방향을 연속으로 요구하는 카드도 있다.',
        '<b>📌 숙제·선생님 메시지</b> 카드는 <b>그냥 넘기지 말고 기다려야</b> 한다. <b>😱 선생님 등장</b>엔 <b>아래로 급히 내려</b> 숨기기. (↑/↓/←/→ · W/S/A/D)']
    },
    {
      id: 'fri', day: '금요일', name: '선생님 + 교장선생님 더블 체크', tag: '어려움', pips: 3,
      secs: 49, warn: 1.34, gap: [4.9, 7.5], turnback: 0.32, double: 0.26,
      gait: 1.14, gaze: 92, gain: 0.9, firstCheck: 5.2,
      temptation: true, suspicion: true, bosses: ['jambujang', 'jamsajang'],
      slack: 'shop', file: '금요일_발표자료_이게진짜최종.xlsx', url: 'stationery.shop/할인',
      desc: '선생님과 교장선생님이 번갈아 온다. 경고가 짧고, 공부만 하면 의심도가 찬다.',
      story: [{ who: 'jambujang', line: '금요일 15:05. 이번 주도 여기서 끝내야지.' },
              { who: 'jamsajang', line: '교장선생님도 오늘은 늦게 가신다네. 큰 그림을 봐야지.' }],
      rules: ['왕복하는 <b>타이밍 바</b>가 황금 존에 들어올 때 탭!',
        '정중앙 <b>크리티컬</b>이면 게이지가 팍. 빗나가면 콤보 리셋.']
    },
    {
      id: 'sat', day: '토요일', name: '토요일 보충수업', tag: '보충수업', pips: 3,
      secs: 51, warn: 1.24, gap: [4.6, 7.1], turnback: 0.38, double: 0.32, coop: true,
      gait: 1.22, gaze: 100, gain: 0.85, firstCheck: 5.4,
      temptation: false, suspicion: true, coinMul: 2, bosses: ['jambujang', 'jamsajang'],
      slack: 'sat', file: '토요일_보충수업 숙제_이게진짜최종.xlsx', url: 'stationery.shop/주말할인',
      desc: '토요일 보충수업인데 선생님도 교장선생님도 나오셨다! 두 분이 번갈아, 때로는 같이 들이닥친다.',
      story: [{ who: 'jambujang', line: '토요일 보충수업인데 선생님이랑 교장선생님까지 나오셨다...' },
              { who: 'jamsajang', line: '"토요일에도 학교는 돌아가야지." …감시가 두 겹이다.' }],
      rules: ['잼선생님·잼교장선생님이 <b>교차·합동</b>으로 감시한다. 경고가 짧고 <b>의심도</b>까지 찬다.',
        '딴짓은 <b>10초마다 교체</b>(주말 올스타전). 클리어하면 <b>용돈 코인 2배</b>!']
    }
  ];

  /* ---------------- state ---------------- */
  var S = {
    mode: 'title',
    stage: 0, cfg: STAGES[0],
    baseScore: 0, score: 0,
    t: 0, left: 0,
    gauge: 0, combo: 0, comboAt: -9, taps: 0, bestCombo: 0,
    holding: false, work: false, acting: 0, locked: 0,
    phase: 'idle', phaseT: 0, warnDur: 0, warnLeft: 0, warnSurprise: false, warnBlind: 0, warnMode: 'walk',
    turnbackUsed: false, checker: 'jambujang', coffeeUsed: false,
    suspicion: 0, checks: 0, passes: 0,
    temptIn: 0, temptShown: false, temptHide: 0,
    chatIn: 9, footAcc: 0, typeAcc: 0, tickAt: 0,
    grace: 0, stageBest: 0, stats: null, rewarded: null,
    lastHint: '', excuse: null, excuseUsed: false,
    /* ② 도발 · ③ 오늘의 챌린지 · ① 성적표 */
    challenge: null, br: null, vsHit: false, dailyRec: null, paused: false,
    warnSeenAt: -9, warnNeedReact: false, events: [],
    /* 컷신·주말 올스타전·메뉴 */
    cutSeen: {}, cutSkip: null, cutTimer: 0, curMini: 'jump', satGameIn: 10, quitOpen: false,
    /* 아케이드 입력·과열·실시간 컷신 */
    tapLog: [], noiseAt: -9, noiseT: 0, noiseOff: 0, airHintAt: -9, emptyHintAt: -9, actAt: -9,
    smashPh: 0, smashCool: 0, perfectN: 0, goodN: 0, missN: 0, answers: 0, swipes: 0, chartHintAt: -9,
    cineWho: '', cineAnchorT: 0,
    /* 일주일 이야기: 한 주(월~금) 동안의 발각·방과후·변명 기록 → 엔딩 분기 */
    week: null,
    /* 그날의 딴짓(요일마다 두 가지 중 하나) · 몰래 낮잠 박자 */
    daySlack: 'jump', napT: 0, napHitBeat: -1,
    /* 리듬(딴짓 박자) · 몰아치기 잠금 · 매매 정지 */
    beatPhase: 0, beatOn: false, rhythmStreak: 0, rhythmBest: 0, beatHits: 0, beatMiss: 0,
    mashLockUntil: -9, mashN: 0, tradeLockUntil: -9, tradeBad: 0, tradeGood: 0,
    lastActAt: -9, actGap: 0, fxAt: -9, firstCheckAt: 0
  };
  var E = {};
  var lastTs = 0, rafId = 0;
  var runLog = [];
  var portRun = 0;

  /* ---------------- helpers ---------------- */
  function fmtClock(min) {
    var h = Math.floor(min / 60), m = Math.floor(min % 60);
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  /* BGM 전환 (sfx.js 의 프로시저럴 루프) */
  function bgmPlay(m) { try { SFX.bgm.start(m); } catch (e) {} }
  function bgmMode(m) { try { SFX.bgm.setMode(m); } catch (e) {} }
  function bgmWork(v) { try { SFX.bgm.setWork(!!v); } catch (e) {} }
  function bgmStop() { try { SFX.bgm.stop(); } catch (e) {} }
  function flash(color, ms) {
    var d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0;z-index:70;pointer-events:none;background:' + color + ';opacity:.55;transition:opacity .35s ease;';
    E.app.appendChild(d);
    void d.offsetWidth;
    d.style.opacity = '0';
    setTimeout(function () { d.remove(); }, ms || 380);
  }

  /* ---------------- 화면 연출(FX): 위기 경보 · 들킴 · 하교 ---------------- */
  var fxT = [];
  function fxStop() {
    for (var i = 0; i < fxT.length; i++) clearTimeout(fxT[i]);
    fxT = [];
    if (E.fx) E.fx.className = 'fxlayer';
    if (E.fxStamp) { E.fxStamp.textContent = ''; E.fxStamp.className = 'fx-stamp'; }
    if (E.fxConf) E.fxConf.innerHTML = '';
  }
  var FX_TEXT = {
    crisis: { t: '위기 경보', c: 'crisis', ms: 1100 },
    hush: { t: '…등 뒤', c: 'hush', ms: 1200 },
    caught: { t: '들켰다!', c: 'caught', ms: 1600 },
    save: { t: '변명 성공', c: 'save', ms: 1100 },
    clear: { t: '하교!', c: 'clear', ms: 1900 }
  };
  function fxFlash(kind) {
    if (!E.fx) return;
    var f = FX_TEXT[kind] || FX_TEXT.crisis;
    if (S.t - S.fxAt < 0.3) return;
    S.fxAt = S.t;
    fxStop();
    E.fx.className = 'fxlayer on ' + f.c;
    if (E.fxStamp) { E.fxStamp.textContent = f.t; E.fxStamp.className = 'fx-stamp ' + f.c; }
    if (kind === 'clear' && E.fxConf) {
      var html = '';
      for (var i = 0; i < 18; i++) {
        html += '<i style="left:' + (4 + Math.random() * 92).toFixed(1) + '%;animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's;background:' +
          ['#ffd24a', '#ff6f9b', '#8fd0ff', '#7fe3aa', '#ff9b3d'][i % 5] + '"></i>';
      }
      E.fxConf.innerHTML = html;
    }
    if (window.Slack3D && Slack3D.drama) { try { Slack3D.drama(kind); } catch (e) {} }
    fxT.push(setTimeout(function () { if (E.fx) E.fx.classList.remove('on'); }, f.ms));
    fxT.push(setTimeout(function () { if (E.fxConf) E.fxConf.innerHTML = ''; }, f.ms + 1400));
  }

  /* ---------------- boot ---------------- */
  function boot() {
    E.app = $('app');
    E.stageChip = $('stageChip');
    E.soundBtn = $('soundBtn');
    E.clock = $('clock');
    E.dayLeft = $('dayLeft');
    E.score = $('score');
    E.coin = $('coin');
    E.dayFill = $('dayFill');
    E.office = $('office');
    E.corridor = $('corridor');
    E.officeDay = $('officeDay');
    E.miniLabel = $('miniLabel');
    E.alert = $('alert');
    E.alertIc = $('alertIc');
    E.alertTx = $('alertTx');
    E.alertFill = $('alertFill');
    E.monitor = $('monitor');
    E.monitorWrap = document.querySelector('.monitor-wrap');
    E.cam = $('cam');
    E.slackView = $('slackView');
    E.excelView = $('excelView');
    E.eatView = $('eatView');
    E.mini = $('mini');
    E.floaters = $('floaters');
    E.hint = $('hint');
    E.gaugeFill = $('gaugeFill');
    E.gaugeVal = $('gaugeVal');
    E.combo = $('combo');
    E.actingRow = $('actingRow');
    E.actingFill = $('actingFill');
    E.actingVal = $('actingVal');
    E.susRow = $('susRow');
    E.susFill = $('susFill');
    E.susVal = $('susVal');
    E.workBtn = $('workBtn');
    E.wbHold = $('wbHold');
    E.toast = $('toast');
    E.overlay = $('overlay');
    E.xlFile = $('xlFile');
    E.winUrl = $('winUrl');
    E.xlSave = $('xlSave');
    E.xlFormula = $('xlFormula');
    E.xlGrid = $('xlGrid');
    E.bubble = $('bubble');
    E.menuBtn = $('menuBtn');
    E.coinHud = $('coinHud');
    E.chPrice = $('chPrice');
    E.chRet = $('chRet');
    E.chTip = $('chTip');
    E.mini3d = $('mini3d');
    /* 아케이드 UI */
    E.tradeRow = $('tradeRow');
    E.buyBtn = $('buyBtn');
    E.sellBtn = $('sellBtn');
    E.mission = $('mission');
    E.mIc = $('mIc');
    E.mTitle = $('mTitle');
    E.mSub = $('mSub');
    E.timing = $('timing');
    E.tMark = $('tMark');
    E.tLbl = $('tLbl');
    E.napRing = $('napRing');
    E.napOuter = $('napOuter');
    E.cine3d = $('cine3d');
    E.cineHost = $('cine3dHost');
    E.cineBub = $('cineBub');
    E.cineBubWho = $('cineBubWho');
    E.cineBubText = $('cineBubText');
    E.cineDay = $('cineDay');
    /* 연출 레이어 · 딴짓 박자 */
    E.fx = $('fxlayer');
    E.fxStamp = $('fxStamp');
    E.fxConf = $('fxConf');
    E.beat = $('beat');
    E.bMark = $('bMark');
    E.bZone = $('bZone');
    E.bStreak = $('bStreak');

    /* ② 도발 배너 (플레이 상단) */
    E.vsStrip = $('vsStrip');
    E.vsText = $('vsText');
    E.vsProg = $('vsProg');

    /* 바이럴 모듈 훅 */
    if (window.VIRAL) {
      VIRAL.onToast = function (t, ms) { toast(t, ms); };
      VIRAL.onUnlock = function (t) {
        try { SFX.earn(); } catch (err) {}
        unlockBanner(t);
      };
      try {
        var mx = 0;
        if (window.SHOP) { var uu = SHOP.status().up; for (var kk in uu) mx = Math.max(mx, uu[kk]); }
        if (mx >= 3) VIRAL.TITLES.note('maxlv', mx);
      } catch (err) {}
    }

    E.soundBtn.textContent = SFX.isOn() ? '🔊' : '🔇';
    E.soundBtn.setAttribute('aria-pressed', SFX.isOn() ? 'true' : 'false');

    buildExcel();
    bind();
    if (window.Slack3D) Slack3D.init({ officeEl: $('office3d'), miniEl: $('mini3d') });
    showTitle();
    rafId = requestAnimationFrame(loop);
  }

  /* ---------------- input ---------------- */
  function bind() {
    // 첫 제스처에서 오디오 잠금 해제
    var unlock = function () { SFX.unlock(); };
    document.addEventListener('pointerdown', unlock, { once: true });
    document.addEventListener('keydown', unlock, { once: true });

    E.soundBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var on = SFX.toggle();
      E.soundBtn.textContent = on ? '🔊' : '🔇';
      E.soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      toast(on ? '소리 켬' : '소리 끔', 1100);
    });

    /* 🏠 플레이 중이든 결과 화면이든 언제든 메뉴로 */
    if (E.menuBtn) E.menuBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      SFX.click();
      requestMenu();
    });

    /* 수요일 사기/팔기 2버튼 */
    if (E.buyBtn) E.buyBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (S.mode !== 'playing' || S.curMini !== 'chart' || S.work) return;
      coinTapAction('buy');
    });
    if (E.sellBtn) E.sellBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (S.mode !== 'playing' || S.curMini !== 'chart' || S.work) return;
      coinTapAction('sell');
    });

    var sw = { on: false, x0: 0, y0: 0, x1: 0, y1: 0, t0: 0, hintAt: -9 };
    E.monitor.addEventListener('pointerdown', function (e) {
      if (e.target.closest && (e.target.closest('.tempt') || e.target.closest('.trade'))) return;
      if (S.mode === 'playing' && isSwipeStage()) {
        e.preventDefault();
        sw.on = true; sw.x0 = e.clientX; sw.y0 = e.clientY;
        sw.x1 = e.clientX; sw.y1 = e.clientY; sw.t0 = now();
        try { E.monitor.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }
      e.preventDefault();
      var rect = E.monitor.getBoundingClientRect();
      slackTap(e.clientX - rect.left, e.clientY - rect.top, e.clientX, e.clientY);
    });
    /* 목요일 숏폼: 방향 스와이프 (↑ 다음 / → 좋아요 / ← 광고 스킵) */
    E.monitor.addEventListener('pointermove', function (e) {
      if (!sw.on) return;
      sw.x1 = e.clientX; sw.y1 = e.clientY;
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      E.monitor.addEventListener(ev, function (e) {
        if (!sw.on) return;
        sw.on = false;
        if (S.mode !== 'playing' || !isSwipeStage()) return;
        var dx = (e.clientX != null ? e.clientX : sw.x1) - sw.x0;
        var dy = (e.clientY != null ? e.clientY : sw.y1) - sw.y0;
        var ax = Math.abs(dx), ay = Math.abs(dy);
        if (Math.max(ax, ay) < 26) {
          if (now() - sw.hintAt > 2.4) {
            sw.hintAt = now();
            var m = null;
            try { m = Slack3D.mission(); } catch (err) {}
            toast(m && m.dir === 'right' ? '➡ 카드를 오른쪽으로 밀어 좋아요!'
              : m && m.dir === 'left' ? '⬅ 왼쪽으로 밀어 광고 스킵!'
                : m && m.down ? '⬇ 아래로 급히 내려 저장/숨기!'
                  : m && m.trap ? '✋ 이 카드는 넘기지 말고 기다려!'
                    : '⬆ 위로 밀어 다음 영상!', 1500);
          }
          return;
        }
        /* 네 방향: 좌우는 가로 우세, 위/아래는 dy 부호로 나눈다 */
        var sd = ay > ax ? (dy > 0 ? 'down' : 'up') : (dx > 0 ? 'right' : 'left');
        S.lastSwipeRaw = { dx: Math.round(dx), dy: Math.round(dy), ax: Math.round(ax), ay: Math.round(ay), dir: sd };
        slackSwipe(sd);
      });
    });

    E.workBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { E.workBtn.setPointerCapture(e.pointerId); } catch (err) {}
      startWork();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) {
      E.workBtn.addEventListener(ev, function () { endWork(); });
    });
    E.workBtn.addEventListener('pointerleave', function () { endWork(); });

    window.addEventListener('pointerup', function () { endWork(); });
    window.addEventListener('pointercancel', function () { endWork(); });

    window.addEventListener('keydown', function (e) {
      if (window.SHOP && SHOP.isOpen()) return;
      if (window.VIRAL && VIRAL.isModalOpen()) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;
        if (S.mode === 'playing') startWork();
        else if (S.mode === 'title' || S.mode === 'intro') advance();
        else if (S.mode === 'cut' && S.cutSkip) S.cutSkip();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (S.mode !== 'playing' || !isSwipeStage()) return;
        e.preventDefault();
        if (e.repeat) return;
        slackSwipe('up');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (S.mode !== 'playing' || !isSwipeStage()) return;
        e.preventDefault();
        if (e.repeat) return;
        slackSwipe('right');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (S.mode !== 'playing' || !isSwipeStage()) return;
        e.preventDefault();
        if (e.repeat) return;
        slackSwipe('left');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (S.mode !== 'playing' || !isSwipeStage()) return;
        e.preventDefault();
        if (e.repeat) return;
        slackSwipe('down');
      } else if (e.code === 'Escape') {
        if (S.mode === 'playing' || S.mode === 'intro' || S.mode === 'cut') requestMenu();
      }
    });
    window.addEventListener('keyup', function (e) {
      if (e.code === 'Space') endWork();
    });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  }

  /* ---------------- title / overlays ---------------- */
  function overlay(html) {
    E.overlay.classList.remove('ec');
    E.overlay.innerHTML = html;
    E.overlay.hidden = false;
  }
  function hideOverlay() { E.overlay.hidden = true; E.overlay.innerHTML = ''; E.overlay.classList.remove('ec'); }

  /* ---------------- 🏠 메뉴(타이틀) 복귀 ---------------- */
  function requestMenu() {
    if (S.mode === 'title') return;
    if (S.mode === 'playing' && !S.quitOpen) { showQuitConfirm(); return; }
    hardExit();
  }

  function showQuitConfirm() {
    S.paused = true;
    S.quitOpen = true;
    try { bgmMode('calm'); } catch (e) {}
    overlay(
      '<div class="ov-inner">' +
        '<span class="ov-tag">잠깐 멈춤</span>' +
        '<h2 class="ov-title sm">메뉴로 나갈까요?</h2>' +
        '<p class="ov-sub">이번 판 기록은 저장되지 않아요.<br>타이머·BGM·3D 연출은 바로 정지됩니다.</p>' +
        '<div class="ov-actions">' +
          '<button class="cta" id="stayBtn" type="button">계속하기</button>' +
          '<button class="cta ghost" id="quitBtn" type="button">🏠 메뉴로 나가기</button>' +
        '</div>' +
      '</div>'
    );
    $('stayBtn').addEventListener('click', function () {
      SFX.click();
      S.quitOpen = false;
      S.paused = false;
      hideOverlay();
      lastTs = 0;
      syncHUD();
    });
    $('quitBtn').addEventListener('click', function () { SFX.click(); S.quitOpen = false; hardExit(); });
  }

  /* 타이머·BGM·미니게임 3D·모달을 모두 정리하고 타이틀へ */
  function hardExit() {
    clearCutTimer();
    try { cineClose(); } catch (e) {}
    if (E.mission) E.mission.hidden = true;
    if (E.tradeRow) E.tradeRow.hidden = true;
    if (E.timing) E.timing.hidden = true;
    if (E.napRing) E.napRing.hidden = true;
    if (E.monitor) E.monitor.classList.remove('noisy');
    S.quitOpen = false;
    S.paused = false;
    S.holding = false;
    S.work = false;
    S.locked = 0;
    S.combo = 0;
    S.phase = 'idle';
    try { endWork(); } catch (e) {}
    bgmStop();
    try { if (window.ExcuseChance && ExcuseChance.isOpen()) ExcuseChance.reset(); } catch (e) {}
    try { hideTempt(true); } catch (e) {}
    try { if (window.VIRAL && VIRAL.isModalOpen()) VIRAL.closeModal(); } catch (e) {}
    try { if (window.SHOP && SHOP.isOpen()) SHOP.close(); } catch (e) {}
    E.overlay.classList.remove('cine-ov', 'ec');
    E.monitor.classList.remove('shake');
    E.monitor.dataset.mode = 'slack';
    E.cam.classList.remove('on');
    E.app.classList.remove('tense');
    if (E.toast) E.toast.hidden = true;
    if (window.Slack3D) {
      try {
        Slack3D.setFrozen(false);
        Slack3D.setMiniActive(false);
        Slack3D.cineOff();
        Slack3D.release();
      } catch (e) {}
    }
    showTitle();
  }

  function rankBarHTML() {
    var r = SHOP.rank(), nx = SHOP.nextRank();
    var s = '<span class="rank-badge"><b>' + r.emoji + '</b>' + r.name + '</span>' +
      '<span class="coin-chip">₩ ' + SHOP.balance().toLocaleString('ko-KR') + '</span>';
    if (nx) {
      s += '<span class="rank-next">다음 ' + nx.rank.emoji + ' ' + nx.rank.name +
        (nx.needsClears ? ' · 클리어 ' + nx.needsClears + '판' : '') +
        (nx.needsCoins ? ' · 코인 ' + SHOP.money(nx.needsCoins) : '') + '</span>';
    } else {
      s += '<span class="rank-next">최고 레벨 달성 👑</span>';
    }
    return s;
  }

  function showTitle() {
    if (typeof window.__slackPortTitle === 'function') { try { window.__slackPortTitle(); } catch (e) {} }
    S.mode = 'title';
    S.paused = false;
    bgmStop();
    if (window.Slack3D) { Slack3D.setActive(true); Slack3D.setMiniActive(true); Slack3D.cineOff(); Slack3D.setFrozen(false); }
    E.app.classList.remove('tense');
    E.stageChip.textContent = '월요일';
    if (E.menuBtn) E.menuBtn.hidden = true;
    if (E.coinHud) E.coinHud.hidden = true;
    if (E.mission) E.mission.hidden = true;
    if (E.tradeRow) E.tradeRow.hidden = true;
    if (E.timing) E.timing.hidden = true;
    if (E.napRing) E.napRing.hidden = true;
    resetBossVisual();
    S.challenge = null; S.dailyRec = null;
    updateVsStrip();
    var days = '';
    for (var i = 0; i < STAGES.length; i++) {
      days += stageRow(STAGES[i].day, STAGES[i].name, STAGES[i].pips, STAGES[i].tag, i);
    }
    var vInfo = window.VIRAL ? VIRAL.DAILY.info() : null;
    var virRow = window.VIRAL
      ? '<div class="viral-row">' +
          '<button class="vchip" id="dailyBtn" type="button"><span class="vic">📅</span><span class="vtx">' +
            '<b>오늘의 챌린지</b><small>최고 ' + (vInfo.best || 0).toLocaleString('ko-KR') + '점</small></span></button>' +
          '<button class="vchip" id="titlesBtn" type="button"><span class="vic">🎖️</span><span class="vtx">' +
            '<b>칭호 도감</b><small>' + VIRAL.TITLES.count() + ' / ' + VIRAL.TITLES.list.length + ' 해금</small></span></button>' +
          '<button class="vchip" id="dareBtn" type="button"><span class="vic">🥊</span><span class="vtx">' +
            '<b>친구 도발</b><small>링크 만들기</small></span></button>' +
        '</div>' +
        '<p class="ending-tally">엔딩 도감 <b>' + endingsSeen().length + ' / ' + ENDING_ORDER.length + '</b> · 한 주를 어떻게 보냈느냐에 따라 엔딩이 달라져요</p>'
      : '';
    overlay(
      '<div class="ov-inner title-inner">' +
        (window.VIRAL ? VIRAL.bannerHTML() : '') +
        '<div class="hero" aria-hidden="true">' +
          '<img class="hero-3d" id="hero3d" alt="잼선생님 복셀 캐릭터">' +
          '<span class="hero-chip">🍿 딴짓 92% · 하교까지 12분</span>' +
        '</div>' +
        '<div class="rankbar" id="rankBar">' + rankBarHTML() + '</div>' +
        '<h1 class="ov-title">선생님 몰래<br>딴짓하기</h1>' +
        '<p class="ov-sub">선생님 눈을 피해 <b>딴짓 게이지 100%</b>를 채우고,<br>4시 정각에 사라져라. 토요일 보충수업까지 6일 생존기.</p>' +
        '<div class="how">' +
          '<div class="how-i"><b>🎮</b><span>요일별 아케이드<small>타이밍·판단으로</small></span></div>' +
          '<div class="how-i"><b>📚</b><span>공부하는 척 꾹<small>선생님 눈 피하기</small></span></div>' +
          '<div class="how-i"><b>🛒</b><span>꿀템·레벨업<small>코인으로 강해지기</small></span></div>' +
        '</div>' +
        '<div class="ov-stage-list day5 day6">' + days + '</div>' +
        virRow +
        '<div class="cta-row">' +
          '<button class="cta ghost shop-btn" id="shopBtn" type="button">🛒 꿀템 상점</button>' +
          '<button class="cta" id="startBtn" type="button">등교하기</button>' +
        '</div>' +
        '<p class="ov-tiny">요일별 미니게임 = 딴짓 · 「공부하는 척!」 꾹 = 위장 (Space)</p>' +
      '</div>'
    );
    $('startBtn').addEventListener('click', function () { SFX.click(); startRun(); });
    var rowBtns = E.overlay.querySelectorAll('[data-stage]');
    for (var ri = 0; ri < rowBtns.length; ri++) {
      (function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          SFX.click();
          var si = parseInt(btn.getAttribute('data-stage'), 10) || 0;
          S.challenge = null; S.dailyRec = null; S.vsHit = false; S.score = 0;
          runLog = [];
          newWeek();
          enterStage(si, 0);
        });
      })(rowBtns[ri]);
    }
    $('shopBtn').addEventListener('click', function (e) {
      e.preventDefault();
      SFX.click();
      SHOP.onClose = function () { if (S.mode === 'title') showTitle(); };
      SHOP.open(E.overlay, function (r) { if (r && r.ok && r.level >= 3 && window.VIRAL) VIRAL.TITLES.note('maxlv', 3); });
    });
    var dBtn = $('dailyBtn');
    if (dBtn) dBtn.addEventListener('click', function (e) { e.preventDefault(); SFX.click(); showChallenge(); });
    var tBtn = $('titlesBtn');
    if (tBtn) tBtn.addEventListener('click', function (e) { e.preventDefault(); SFX.click(); if (window.VIRAL) VIRAL.openTitles(); });
    var rBtn = $('dareBtn');
    if (rBtn) rBtn.addEventListener('click', function (e) {
      e.preventDefault(); SFX.click();
      var best = window.SHOP ? SHOP.status().best : 0;
      if (window.VIRAL) VIRAL.openDare(best || 300);
    });
    try {
      var shot = Slack3D.snapshot('hero');
      var im = $('hero3d');
      if (shot && im) im.src = shot;
      Slack3D.setActive(false);
      Slack3D.setMiniActive(false);
    } catch (err) {}
    /* CC0 텍스처가 도착하면 타이틀 히어로도 같은 재질로 한 번 더 찍는다 */
    if (!showTitle._txHook) {
      showTitle._txHook = 1;
      window.addEventListener('txready', function () {
        if (S.mode !== 'title') return;
        var img = $('hero3d');
        if (!img) return;
        try { var s2 = Slack3D.snapshot('hero'); if (s2) img.src = s2; } catch (e) {}
        Slack3D.setActive(false);
      });
    }
  }
  function stageRow(day, name, pips, tag, idx) {
    var p = '';
    for (var i = 0; i < 3; i++) p += '<i class="' + (i < pips ? 'on' : '') + '"></i>';
    var inner = '<span class="d">' + day + '</span><span class="n">' + name + '</span>' +
      '<span class="p">' + tag + ' ' + p + '</span>';
    if (idx == null) return '<div class="ov-stage">' + inner + '</div>';
    var sat = idx === STAGES.length - 1;
    return '<button type="button" class="ov-stage has-go' + (sat ? ' sat' : '') + '" data-stage="' + idx + '">' +
      inner + '</button>';
  }

  function startRun() {
    S.challenge = null; S.dailyRec = null; S.vsHit = false;
    S.score = 0;
    runLog = [];
    newWeek();
    enterStage(0, 0);
  }

  /* ---------------- ③ 오늘의 챌린지 ---------------- */
  function showChallenge() {
    if (!window.VIRAL) return;
    var info = VIRAL.DAILY.info();
    var cfg = STAGES[info.stage];
    S.mode = 'daily';
    bgmStop();
    resetBossVisual();
    if (window.Slack3D) { Slack3D.setActive(true); Slack3D.setMiniActive(true); }
    overlay(
      '<div class="ov-inner">' +
        '<span class="ov-tag">📅 오늘의 챌린지 · ' + info.date + '</span>' +
        '<h2 class="ov-title sm">같은 선생님,<br>같은 순찰</h2>' +
        '<p class="ov-sub">오늘은 모두 <b>똑같은 선생님 패턴</b>으로 겨룹니다.<br>날짜가 같으면 순찰·접근·페인트 모션도 같아요.</p>' +
        '<div class="ov-stage-list">' + stageRow(cfg.day, cfg.name, cfg.pips, cfg.tag) + '</div>' +
        '<div class="daily-box">' +
          '<div class="dbr">오늘의 목표 점수<b>' + info.target.toLocaleString('ko-KR') + '점</b></div>' +
          '<div class="dbr">오늘 내 최고 기록<b>' + (info.best || 0).toLocaleString('ko-KR') + '점</b></div>' +
          '<div class="dbr">공정 모드<b>꿀템·레벨 효과 그대로</b></div>' +
          '<div class="dseed">시드 #' + info.seed + ' · ' + cfg.day + ' · 하루 한 번이 아니라 몇 번이든</div>' +
        '</div>' +
        '<button class="cta" id="dailyGo" type="button">🏁 챌린지 시작</button>' +
        '<button class="cta ghost" id="dailyBack" type="button">돌아가기</button>' +
      '</div>'
    );
    $('dailyGo').addEventListener('click', function () { SFX.click(); startChallenge(); });
    $('dailyBack').addEventListener('click', function () { SFX.click(); showTitle(); });
  }

  function startChallenge(date) {
    if (!window.VIRAL) return;
    var info = VIRAL.DAILY.info(date);
    S.challenge = { date: info.date, stage: info.stage, target: info.target };
    S.week = null;
    S.dailyRec = null; S.vsHit = false;
    S.score = 0;
    runLog = [];
    enterStage(info.stage, 0);
  }

  function enterStage(i, baseScore) {
    bgmStop();
    if (S.week) S.week.tries[i] = (S.week.tries[i] || 0) + 1;
    S.stage = i;
    S.cfg = STAGES[i];
    S.daySlack = chooseDaySlack(i);
    S.baseScore = baseScore;
    S.score = baseScore;
    S.mode = 'intro';
    resetStageState();
    E.stageChip.textContent = S.cfg.day;
    if (E.officeDay) E.officeDay.textContent = S.cfg.day;
    prepareStageVisual();
    syncHUD();
    /* 스토리 인트로 컷(스테이지당 1회) → 규칙 카드 → 등교! */
    if (!S.cutSeen[i]) showIntroCut(showStageRules);
    else showStageRules();
  }

  function showStageRules() {
    var cfg = S.cfg;
    S.mode = 'intro';
    var alt = S.daySlack !== cfg.slack && !!MODE_RULES[S.daySlack];
    var ruleRows = (alt ? MODE_RULES[S.daySlack] : cfg.rules).map(function (r) {
      return '<div class="ov-stage"><span class="n" style="white-space:normal;line-height:1.45">' + r + '</span></div>';
    }).join('');
    var tip = alt ? MODE_TIP[S.daySlack] : cfg.slack === 'chart' ? '아래 [🛒 사기] / [💸 팔기] 버튼 · 「공부하는 척!」 꾹 = 위장'
      : cfg.slack === 'video' ? '⬆/⬇/➡/⬅ 방향 스와이프 (W/S/A/D) · 카드는 순서대로 · 숙제 메시지는 참기'
        : cfg.slack === 'sat' ? '탭 = 딴짓(10초마다 교체) · 「공부하는 척!」 꾹 = 위장'
          : cfg.slack === 'jump' ? '화면 탭 = 타이밍 점프 · 「공부하는 척!」 꾹 = 위장'
            : cfg.slack === 'chat' ? '메시지 카드 탭 = 답장 · 「공부하는 척!」 꾹 = 위장'
              : '황금 존 타이밍 탭 = 상자 깨기 · 「공부하는 척!」 꾹 = 위장';
    overlay(
      '<div class="ov-inner">' +
        '<span class="ov-tag">' + cfg.day + ' · 15:05</span>' +
        '<h2 class="ov-title sm">' + cfg.name + '</h2>' +
        '<span class="mode-chip">오늘의 딴짓 · ' + (cfg.slack === 'sat' ? '주말 올스타' : (MINI_LABEL[S.daySlack] || '')) + '</span>' +
        '<p class="ov-sub">' + cfg.desc + '</p>' +
        aftermathRow() +
        '<div class="goal-row">' +
          '<span class="goal-chip">🎯 딴짓 100%</span>' +
          '<span class="goal-chip">⏱ ' + cfg.secs + '초</span>' +
          '<span class="goal-chip">' + (cfg.coinMul ? '💰 클리어 코인 ×' + cfg.coinMul : cfg.suspicion ? '👁 의심도 주의' : cfg.temptation ? '🍗 유혹 주의' : '👀 순찰 주의') + '</span>' +
        '</div>' +
        '<div class="ov-stage-list">' + ruleRows + '</div>' +
        '<button class="cta" id="goBtn" type="button">등교! </button>' +
        '<button class="cta ghost" id="backMenuBtn" type="button">🏠 메뉴로 돌아가기</button>' +
        '<p class="ov-tiny">' + tip + '</p>' +
      '</div>'
    );
    $('goBtn').addEventListener('click', function () { SFX.click(); beginPlay(); });
    $('backMenuBtn').addEventListener('click', function () { SFX.click(); hardExit(); });
    syncHUD();
  }

  /* ---------------- 실시간 3D 시네마틱 컷신 ---------------- */
  function clearCutTimer() {
    if (S.cutTimer) {
      if (S.cutTimer.length) {
        for (var i = 0; i < S.cutTimer.length; i++) clearTimeout(S.cutTimer[i]);
      } else clearTimeout(S.cutTimer);
      S.cutTimer = 0;
    }
    S.cutSkip = null;
  }

  function cineSpeak(who, line) {
    var c = CAST[who] || CAST.jambujang;
    S.cineWho = who;
    if (!E.cineBub) return;
    E.cineBubWho.textContent = c.name;
    E.cineBubWho.style.color = c.color;
    E.cineBubText.textContent = line;
    E.cineBub.hidden = false;
    E.cineBub.style.opacity = '1';
    E.cineBub.style.animation = 'none';
    void E.cineBub.offsetWidth;
    E.cineBub.style.animation = '';
  }

  /* 대사 말풍선을 3D 캐릭터 머리 위에 계속 붙여 둔다 */
  /* 컷신이 실제로 끝까지 재생됐는지(프레임 기준) 확인 — 느린 기기에서도 안전 */
  function cineTick(finish) {
    if (S.cineTickT) clearInterval(S.cineTickT);
    S.cineTickT = setInterval(function () {
      var p = 1;
      try { p = Slack3D.cineProgress(); } catch (e) {}
      if (p >= 0.995 && !S.cineHoldOn) finish();
    }, 90);
  }

  function cineAnchorLoop() {
    if (S.cineAnchorT) clearInterval(S.cineAnchorT);
    S.cineAnchorT = setInterval(function () {
      if (!E.cineBub || E.cineBub.hidden) return;
      var a = null;
      try { a = Slack3D.anchor(S.cineWho); } catch (e) {}
      if (!a || !a.on) { E.cineBub.style.opacity = '0'; return; }
      E.cineBub.style.opacity = '1';
      var bx = Math.max(0.3, Math.min(0.7, a.x));
      var by = Math.max(0.3, Math.min(0.78, a.y));
      E.cineBub.style.left = (bx * 100).toFixed(2) + '%';
      E.cineBub.style.top = (by * 100).toFixed(2) + '%';
    }, 70);
  }

  function cineClose() {
    if (S.cineAnchorT) { clearInterval(S.cineAnchorT); S.cineAnchorT = 0; }
    if (S.cineTickT) { clearInterval(S.cineTickT); S.cineTickT = 0; }
    if (E.cineBub) { E.cineBub.hidden = true; E.cineBub.style.opacity = '1'; }
    if (E.cine3d) { E.cine3d.classList.remove('on'); E.cine3d.hidden = true; }
    try { if (window.Slack3D) Slack3D.cineUnmount(); } catch (e) {}
    try { if (window.Slack3D) Slack3D.cineOff(); } catch (e) {}
  }

  /* 교실 3D 캔버스를 전체 화면 레이어로 옮겨 실시간 컷신 시작 */
  function cineStart(kind, cfg, dur) {
    hideOverlay();
    if (E.toast) E.toast.hidden = true;
    /* 먼저 레이어를 펼쳐 캔버스가 실제 크기를 갖게 한 뒤 옮긴다 */
    E.cine3d.hidden = false;
    E.cine3d.classList.remove('on');
    void E.cine3d.offsetWidth;
    var mounted = false;
    try {
      if (kind === 'intro') Slack3D.setStage(S.curMini);
      mounted = Slack3D.cineMount(E.cineHost);
      Slack3D.cine(kind, dur);
    } catch (e) { mounted = false; }
    if (!mounted) { E.cine3d.hidden = true; return false; }
    E.cine3d.classList.add('on');
    try { Slack3D.cineResize(); } catch (e) {}
    setTimeout(function () { try { Slack3D.cineResize(); } catch (e) {} }, 60);
    setTimeout(function () { try { Slack3D.cineResize(); } catch (e) {} }, 320);
    if (E.cineDay) {
      E.cineDay.textContent = kind === 'end'
        ? '엔딩 · ' + ((S.cfg && S.cfg.id === 'sat') ? '보충수업까지 완주' : '주간 완주')
        : cfg.day + ' · 15:05 · 별빛학교 3층';
    }
    return true;
  }

  function showIntroCut(done) {
    var cfg = S.cfg;
    var lines = (cfg.story && cfg.story.length) ? cfg.story : [{ who: cfg.bosses[0], line: cfg.desc }];
    var after = aftermathLine();
    if (after) lines = [after, lines[1] || lines[0]];
    S.mode = 'cut';
    S.cutSeen[S.stage] = true;
    bgmStop();
    try {
      Slack3D.begin(cfg.bosses);
      Slack3D.setActive(true);
      Slack3D.setMiniActive(true);
    } catch (e) {}
    if (!cineStart('intro', cfg, 4.4)) { done(); return; }
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearCutTimer();
      cineClose();
      done();
    }
    S.cutSkip = finish;
    var t = [];
    t.push(setTimeout(function () { if (!finished && !S.cineHoldOn) cineSpeak(lines[0].who, lines[0].line); }, 430));
    if (lines[1]) t.push(setTimeout(function () { if (!finished && !S.cineHoldOn) cineSpeak(lines[1].who, lines[1].line); }, 2380));
    t.push(setTimeout(function () { if (!finished && !S.cineHoldOn) finish(); }, 4560));
    S.cutTimer = t;
    cineAnchorLoop();
    cineTick(finish);
    var skip = $('cineSkip3d');
    if (skip) skip.onclick = function (e) { e.preventDefault(); e.stopPropagation(); finish(); };
    E.cine3d.onclick = function () { finish(); };
    try { SFX.story(); } catch (e) {}
  }

  function beginPlay() {
    if (S.week) { S.week.shown = S.week.last; S.week.last = null; }
    clearCutTimer();
    fxStop();
    hideOverlay();
    E.overlay.classList.remove('cine-ov');
    S.mode = 'playing';
    S.paused = false;
    S.grace = 0.9;
    lastTs = 0;
    if (E.menuBtn) E.menuBtn.hidden = false;
    E.app.classList.remove('tense');
    setAlert('calm', S.challenge ? '📅 오늘의 챌린지 · 모두 같은 순찰' : '평온 · 선생님은 교탁에…');
    if (S.challenge) E.stageChip.textContent = '📅 챌린지';
    updateVsStrip();
    bgmPlay('calm');
    Slack3D.begin(S.cfg.bosses);
    Slack3D.setStage(S.curMini);
    Slack3D.setFrozen(false);
    Slack3D.setMiniActive(true);
    Slack3D.setActive(true);
    setBossPos('far', 0.4);
    Bubble.hide();
    setTimeout(function () {
      if (S.mode !== 'playing') return;
      Bubble.say(S.cfg.bosses[0], 'calm');
    }, 900);
  }

  function advance() {
    if (S.mode === 'title') startRun();
    else if (S.mode === 'intro') beginPlay();
  }

  /* ---------------- stage lifecycle ---------------- */
  function resetStageState() {
    var cfg = S.cfg;
    S.t = 0; S.left = cfg.secs;
    S.gauge = 0; S.combo = 0; S.comboAt = -9; S.taps = 0; S.bestCombo = 0;
    S.holding = false; S.work = false; S.acting = 0; S.locked = 0;
    S.phase = 'idle'; S.phaseT = cfg.gap[1]; S.warnDur = cfg.warn; S.warnLeft = 0;
    S.warnBlind = 0; S.warnSurprise = false; S.warnMode = 'walk'; S.coffeeUsed = false;
    S.turnbackUsed = false; S.checker = cfg.bosses[0];
    S.suspicion = 0; S.checks = 0; S.passes = 0;
    S.temptIn = rnd(7, 10); S.temptShown = false;
    S.chatIn = 9; S.typeAcc = 0; S.tickAt = 0;
    S.grace = 0; S.stageBest = 0;
    S.excuse = null; S.excuseUsed = false; S.rewarded = null;
    if (S.week) S.week.dayExcuse = false;
    S.events = [];
    S.curMini = cfg.slack === 'sat' ? SAT_GAMES[0] : S.daySlack;
    S.napT = 0; S.napHitBeat = -1;
    S.satGameIn = 9.5;
    S.tapLog = []; S.noiseT = 0; S.noiseAt = -9;
    S.perfectN = 0; S.goodN = 0; S.missN = 0; S.answers = 0; S.swipes = 0;
    S.smashPh = Math.random() * 0.6; S.smashCool = 0;
    S.actAt = -9; S.airHintAt = -9; S.emptyHintAt = -9; S.chartHintAt = -9; S.noiseAt = -9;
    S.beatPhase = 0; S.beatOn = false; S.rhythmStreak = 0; S.beatHits = 0; S.beatMiss = 0;
    S.mashLockUntil = -9; S.mashN = 0; S.tradeLockUntil = -9; S.tradeBad = 0; S.tradeGood = 0;
    S.lastActAt = -9; S.fxAt = -9;
    S.firstCheckAt = cfg.firstCheck || 4.8;
    E.monitor.classList.remove('noisy');
    E.monitor.classList.remove('mash');
    fxStop();
    if (window.Slack3D) { try { Slack3D.setPace(cfg.gait || 1, cfg.gaze || 70); } catch (e) {} }
    if (window.Slack3D) { try { Slack3D.setIntensity(0.18 + S.stage * 0.14); } catch (e) {} }
    if (window.Slack3D) { Slack3D.setFrozen(false); }
    if (E.menuBtn) E.menuBtn.hidden = false;
    /* ③ 챌린지는 날짜 시드로 선생님 패턴을 고정한다(스테이지 시작마다 같은 시퀀스) */
    S.br = (S.challenge && window.VIRAL) ? VIRAL.DAILY.rng(S.challenge.date) : null;
    S.warnNeedReact = false; S.warnSeenAt = -9;
    if (window.ExcuseChance) ExcuseChance.reset();
    hideTempt();
    setWorkVisual(false, true);
    E.susRow.hidden = !cfg.suspicion;
    E.xlFile.textContent = cfg.file;
    if (E.winUrl) E.winUrl.textContent = cfg.url;
    E.monitor.dataset.mode = 'slack';
    E.cam.classList.remove('on');
    E.actingRow.hidden = true;
    if (E.susFill) E.susFill.style.width = '0%';
  }

  var SAT_GAMES = ['jump', 'shop', 'chat', 'fish', 'toon'];
  var MINI_LABEL = { jump: '🏃 공책 점프', chart: '🧸 카드 교환', chat: '💬 골라치는 메신저', video: '📱 3방향 숏폼', shop: '🎁 황금 존 스매시', nap: '😴 몰래 낮잠', snack: '🍙 몰래 간식', fish: '🎣 몰래 낚시', toon: '📖 몰래 웹툰' };
  /* 요일마다 딴짓 두 가지 중 하나가 나옵니다(오늘의 챌린지·토요일은 고정). */
  /* 값이 배열이면 그중 하나가 무작위로 나와요. */
  var DAY_ALT = { mon: ['snack', 'fish'], tue: ['nap', 'toon'], wed: ['snack', 'fish'], thu: ['nap', 'fish'], fri: 'toon' };
  var MODE_RULES = {
    nap: ['😴 숨결 고리가 <b>안쪽 원에 겹칠 때</b> 탭 → 깊은 잠, 게이지 상승.',
      '박자를 놓치고 아무 때나 누르면 <b>코골이!</b> 의심도가 확 오른다.'],
    snack: ['🍙 컨베이어의 간식이 <b>노란 집기 존</b>에 오면 탭해서 냠.',
      '📄 <b>숙제장·선생님 물컵</b>을 집으면 의심도 급증! 가운데서 집으면 보너스.'],
    toon: ['📖 위로 흘러가는 웹툰 컷이 <b>노란 읽기 창</b>에 오면 탭해서 정주행.',
      '★ <b>명장면</b>은 크게 오르고 놓치면 콤보가 끊긴다. <b>광고·숙제 검사 알림</b> 컷은 누르면 안 된다.'],
    fish: ['🎣 찌가 <b>쑥 들어가는 순간</b> 탭해서 낚아채기. 빨리 챌수록 황금 대어!',
      '살짝 까딱하는 건 가짜 입질. 헛챔질하면 첨벙! 빨간 <b>숙제 봉투</b>가 걸리면 참아야 한다.']
  };
  var MODE_TIP = {
    nap: '숨결 고리가 원에 겹칠 때 탭 · 「공부하는 척!」 꾹 = 위장',
    snack: '집기 존에 간식이 오면 탭 · 「공부하는 척!」 꾹 = 위장',
    toon: '읽기 창에 컷이 오면 탭 · 「공부하는 척!」 꾹 = 위장',
    fish: '찌가 쑥 들어가면 탭 · 「공부하는 척!」 꾹 = 위장'
  };
  function chooseDaySlack(i) {
    var cfg = STAGES[i];
    var alt = DAY_ALT[cfg.id];
    if (S.forceSlack && cfg.slack !== 'sat') return S.forceSlack;
    if (!alt || S.challenge) return cfg.slack;
    if (Array.isArray(alt)) alt = alt[Math.floor(Math.random() * alt.length)];
    if (S.week) {
      if (!S.week.modes) S.week.modes = {};
      if (!S.week.modes[i]) S.week.modes[i] = Math.random() < 0.5 ? alt : cfg.slack;
      return S.week.modes[i];
    }
    return Math.random() < 0.5 ? alt : cfg.slack;
  }

  function prepareStageVisual() {
    var kind = S.curMini;
    if (kind === 'jump') buildJump();
    else if (kind === 'chart') buildChart();
    else if (kind === 'chat') buildChat();
    else if (kind === 'video') buildVideo();
    else if (kind === 'nap' || kind === 'snack' || kind === 'fish' || kind === 'toon') { E.miniScore = $('miniScore'); if (E.miniScore) E.miniScore.textContent = '0'; }
    else buildShop();
    if (E.miniLabel) E.miniLabel.textContent = MINI_LABEL[kind] || kind;
    if (E.napRing) E.napRing.hidden = kind !== 'nap';
    E.slackView.hidden = false;
    E.eatView.hidden = true;
    E.excelView.hidden = true;
    E.monitor.dataset.mode = 'slack';
    E.cam.classList.remove('on');
    if (E.coinHud) E.coinHud.hidden = kind !== 'chart';
    if (E.officeDay) E.officeDay.textContent = S.cfg.day;
    Slack3D.setStage(kind);
    Slack3D.setMiniActive(true);
    if (E.mission) E.mission.hidden = true;
    if (E.tradeRow) E.tradeRow.hidden = true;
    if (E.timing) E.timing.hidden = true;
    if (E.napRing) E.napRing.hidden = true;
    updateMiniScore();
  }

  /* 토요일: 10초마다 딴짓 교체(주말 올스타전) */
  function cycleSatGame() {
    var i = SAT_GAMES.indexOf(S.curMini);
    S.curMini = SAT_GAMES[(i + 1) % SAT_GAMES.length];
    if (E.miniLabel) E.miniLabel.textContent = MINI_LABEL[S.curMini];
    Slack3D.setStage(S.curMini);
    Slack3D.setMiniActive(true);
    if (E.coinHud) E.coinHud.hidden = true;
    updateMiniScore();
    try { SFX.earn(); } catch (e) {}
    toast('🎲 주말 올스타전 · ' + MINI_LABEL[S.curMini], 1500);
  }

  /* ---------------- the loop ---------------- */
  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (S.mode === 'playing' && !S.paused) update(dt);
  }

  function update(dt) {
    var cfg = S.cfg;
    S.t += dt;
    S.left -= dt;

    if (S.left <= 0) { S.left = 0; syncHUD(); return timeoutStage(); }

    // 공부 척도
    if (S.holding) S.acting = Math.min(100, S.acting + dt * 340 * (window.SHOP ? SHOP.actingMul() : 1));
    else S.acting = Math.max(0, S.acting - dt * 280);
    if (!S.holding && S.work && S.acting <= 0.5) { S.work = false; setWorkVisual(false); }

    // 먹방 잠금
    if (S.locked > 0) {
      S.locked -= dt;
      if (S.locked <= 0) endLock();
    }

    // 콤보 감쇠 (카드 교환은 판매 간격이 길어 여유를 둔다)
    if (S.combo > 0 && S.t - S.comboAt > (S.cfg.slack === 'chart' ? 4.6 : 1.35)) S.combo = 0;

    // 토요일 주말 올스타전: 시간이 지나면 딴짓이 바뀐다
    if (S.cfg.slack === 'sat') {
      S.satGameIn -= dt;
      if (S.satGameIn <= 0) {
        S.satGameIn = 9.5;
        if (S.phase === 'idle') cycleSatGame();
      }
    }

    // 위장 중엔 게이지가 조금씩 식는다
    if (S.work) S.gauge = Math.max(0, S.gauge - 1.1 * (window.SHOP ? SHOP.decayMul() : 1) * dt);

    // 타자 소리
    if (S.work) {
      S.typeAcc -= dt;
      if (S.typeAcc <= 0) { S.typeAcc = 0.085; SFX.type(); typeStep(); }
    }

    // 과열(소음) 페널티 감쇠
    if (S.noiseT > 0) S.noiseT = Math.max(0, S.noiseT - dt);

    /* 딴짓 박자: 게이지가 찰수록 박자가 빨라진다(0.68→0.52초). 위장 중엔 박자도 멈춘다. */
    if (!S.work) {
      var bp = beatPeriod();
      S.beatPhase += dt / bp;
      if (S.beatPhase >= 1) { S.beatPhase -= Math.floor(S.beatPhase); }
      var on = Math.abs(S.beatPhase - 0.5) <= BEAT_WIN;
      if (on !== S.beatOn) S.beatOn = on;
    } else S.beatOn = false;

    // 몰아치기 잠금 해제
    if (S.mashLockUntil > 0 && S.t >= S.mashLockUntil) {
      S.mashLockUntil = -9; E.monitor.classList.remove('mash');
    }

    // 의심도 (금요일·토요일은 위장만 오래 해도 차오름 · 모든 요일 공통으로 소음에 반응)
    if (S.work && cfg.suspicion) S.suspicion += 8.5 * dt;
    else S.suspicion -= (S.work ? 0 : 13) * dt;
    S.suspicion = clamp(S.suspicion, 0, 100);
    if (S.suspicion >= 100) checkSuspicion();

    // 금요일: 황금 존 타이밍 바 왕복
    if (S.curMini === 'shop' && !S.work) {
      var spd = 0.26 + (S.gauge / 100) * 0.24 + (S.cfg.id === 'sat' ? 0.05 : 0);
      S.smashPh += dt * spd * Math.PI * 2;
    }
    if (S.smashCool > 0) S.smashCool = Math.max(0, S.smashCool - dt);
    // 몰래 낮잠: 숨결 박자 시계(위장 중엔 멈춤)
    if (S.curMini === 'nap' && !S.work) S.napT += dt;

    // 보스 상태 머신
    updateBoss(dt);

    /* 미니게임(3D)에서 올라온 판정 이벤트 반영 */
    if (window.Slack3D && Slack3D.pollEvents) {
      var evs = [];
      try { evs = Slack3D.pollEvents(); } catch (e) {}
      for (var ei = 0; ei < evs.length; ei++) {
        if (S.mode !== 'playing') break;
        applyMiniEvent(evs[ei]);
      }
    }

    // 유혹
    if (cfg.temptation) updateTemptation(dt);

    // 잡담
    S.chatIn -= dt;
    if (S.chatIn <= 0) {
      S.chatIn = rnd(9, 15);
      if (S.phase === 'idle' && !S.temptShown) {
        if (cfg.temptation && Math.random() < 0.5) Bubble.say('jamdaeri', 'calm');
        else Bubble.say(S.checker, 'calm');
      }
    }

    // 마지막 10초 틱
    if (S.left <= 10 && Math.floor(S.left) !== S.tickAt) {
      S.tickAt = Math.floor(S.left);
      SFX.tick();
    }

    syncHUD();

    /* ② 도발: 목표 점수 첫 돌파 순간 */
    if (window.VIRAL && VIRAL.VS && !S.vsHit && S.score > VIRAL.VS.score) vsBeaten();

    if (S.gauge >= 100) winStage();
  }

  /* ---------------- boss ---------------- */
  function updateBoss(dt) {
    var cfg = S.cfg;
    if (S.grace > 0) { S.grace -= dt; return; }

    if (S.phase === 'idle') {
      S.phaseT -= dt;
      if (S.phaseT <= 0) {
        /* 첫 순찰은 항상 늦게·평범하게 — 초반 급사 방지 */
        if (S.checks === 0 && S.t < (S.firstCheckAt || 4.8)) {
          S.phaseT = (S.firstCheckAt || 4.8) - S.t + 0.05;
          return;
        }
        if (cfg.coffee && !S.coffeeUsed && S.checks >= 1 && BR() < 0.5) beginCoffee();
        else if (cfg.stealth && S.checks >= 1 && BR() < 0.38) beginWarn(S.warnDur, false, 'stealth');
        else beginWarn(S.warnDur);
      }
    } else if (S.phase === 'coffee') {
      S.phaseT -= dt;
      if (S.phaseT <= 0) beginWarn(Math.max(0.62, cfg.warn * 0.44), true, 'rush');
    } else if (S.phase === 'warn') {
      S.warnLeft -= dt;
      if (S.warnBlind > 0) {
        /* 스텔스: 아직 아무 신호도 없다 */
        S.warnBlind -= dt;
        if (S.warnBlind <= 0) revealStealth();
      } else {
        S.footAcc -= dt;
        if (S.footAcc <= 0) {
          S.footAcc = Math.max(0.13, S.warnLeft * 0.34);
          SFX.foot(S.warnLeft < 0.5);
        }
        if (S.warnMode === 'rush') {
          setAlert('warn', S.warnLeft > 0.32 ? '물 마시러 간 줄 알았는데… 급복귀!!' : '옆문에서 들어왔다! 지금 위장!');
        } else if (S.warnMode === 'stealth') {
          setAlert('warn', S.warnLeft > S.warnDur * 0.3 ? '뒤에서 접근!! 공부하는 척!!' : '등 뒤에 서 있다!!');
        } else {
          setAlert('warn', S.warnLeft > S.warnDur * 0.45 ? '쿵쿵쿵… 복도에서 다가오는 중' : '문 앞에서 대기 중! 지금 위장!');
        }
        E.alertFill.style.width = ((1 - S.warnLeft / S.warnDur) * 100).toFixed(1) + '%';
      }
      if (S.warnLeft <= 0) resolveCheck();
    } else if (S.phase === 'pass') {
      S.phaseT -= dt;
      if (S.phaseT <= 0) {
        S.phase = 'idle';
        S.phaseT = (cfg.double && S.checks >= 3 && BR() < cfg.double) ? brnd(0.9, 1.3) : brnd(cfg.gap[0], cfg.gap[1]);
        S.turnbackUsed = false;
        setBossPos('far', 0.8);
        bgmMode('calm');
        setAlert('calm', '평온 · 선생님은 교탁에…');
        E.cam.classList.remove('on');
        E.monitor.dataset.mode = S.work ? 'work' : 'slack';
      }
    } else if (S.phase === 'feint') {
      S.phaseT -= dt;
      if (S.phaseT <= 0) beginWarn(Math.max(0.55, cfg.warn * 0.55), true);
    }
  }

  function beginWarn(dur, surprise, mode) {
    var cfg = S.cfg;
    mode = mode || (surprise ? 'surprise' : 'walk');
    dur = dur + (window.SHOP ? SHOP.warnBonus() : 0);
    S.phase = 'warn';
    S.warnMode = mode;
    S.warnDur = dur;
    S.warnLeft = dur;
    S.warnSurprise = mode === 'surprise' || mode === 'rush';
    S.footAcc = 0;
    S.warnBlind = 0;
    S.checker = (cfg.bosses.length > 1 && S.checks % 2 === 1) ? cfg.bosses[1] : cfg.bosses[0];
    S.events.push({ t: +S.t.toFixed(2), k: mode, d: +dur.toFixed(2), c: S.checker });
    /* 첫 순찰은 화면 연출(카메라 푸시 + 붉은 경보)을 한 번 보여 준다. 스텔스는 드러나는 순간에 따로 연출 */
    if (S.checks === 0 && mode !== 'stealth') fxFlash('crisis');
    if (mode === 'stealth') {
      /* 목요일: 발소리·시각 경고가 한 박자 늦게 뜨는 스텔스 접근.
         늦게 떠도 플레이어에게 최소 0.9초의 반응 시간은 남긴다(억울한 발각 방지). */
      S.warnBlind = Math.min(dur * (cfg.stealth || 0.4), Math.max(0, dur - 0.9));
      setBossPos('sneak', dur);
      E.monitor.dataset.mode = 'slack';
      setAlert('hush', '…등 뒤가 조용하다');
      Bubble.hide();
      return;
    }
    if (mode === 'rush') setBossPos('rush', dur);
    else setBossPos(surprise ? 'peek' : 'warn', surprise ? 0.12 : dur * 0.92);
    S.warnSeenAt = S.t; S.warnNeedReact = !S.work;
    E.cam.classList.add('on');
    E.monitor.dataset.mode = 'watch';
    E.app.classList.add('tense');
    SFX.warn();
    bgmMode('tense');
    setAlert('warn', surprise ? '기습 점검!! 공부하는 척!!' : '쿵쿵쿵… 선생님 접근 중!');
    if (surprise) flash('rgba(255,80,90,.35)', 260);
    Bubble.say(S.checker, 'approach', 1600);
    /* 토요일: 잼선생님·잼교장선생님 합동 감시 — 두 사람이 동시에 문 앞에 */
    if (cfg.coop && window.Slack3D && BR() < 0.5) {
      var other = cfg.bosses[0] === S.checker ? cfg.bosses[1] : cfg.bosses[0];
      if (other) {
        try { Slack3D.secondMark(other, true); } catch (e) {}
        toast('😱 선생님과 교장선생님이 함께 온다!', 1400);
      }
    }
  }

  /* 목요일 스텔스: 경고가 늦게 터진다 */
  function revealStealth() {
    S.warnBlind = 0;
    S.warnSeenAt = S.t; S.warnNeedReact = !S.work;
    if (window.Slack3D) Slack3D.reveal();
    E.cam.classList.add('on');
    E.monitor.dataset.mode = 'watch';
    E.app.classList.add('tense');
    SFX.warn();
    bgmMode('tense');
    flash('rgba(255,80,90,.28)', 240);
    fxFlash('hush');
    setAlert('warn', '뒤에서 접근!! 지금 위장!');
    Bubble.say(S.checker, 'behind', 1600);
  }

  /* 화요일: 물 마시러 갔다가 급복귀 */
  function beginCoffee() {
    var cfg = S.cfg;
    S.phase = 'coffee';
    S.coffeeUsed = true;
    S.phaseT = brnd(2.6, 3.8);
    S.events.push({ t: +S.t.toFixed(2), k: 'coffee', c: S.checker });
    S.warnBlind = 0;
    setBossPos('coffee', 0.9);
    E.monitor.dataset.mode = 'slack';
    E.app.classList.remove('tense');
    bgmMode('calm');
    setAlert('coffee', '☕ 물 마시러 감… 지금이 기회');
    Bubble.say(S.checker, 'coffee', 2200);
  }

  function resolveCheck() {
    if (S.mode !== 'playing') return;
    S.checks++;
    S.warnBlind = 0;
    var safe = S.work && S.acting >= 55;
    S.events.push({ t: +S.t.toFixed(2), k: safe ? 'pass' : 'caught' });
    E.app.classList.remove('tense');

    if (safe) {
      S.passes++;
      S.score += 120;
      setAlert('safe', '통과! 선생님이 고개를 끄덕였다');
      SFX.pass();
      Bubble.say(S.checker, 'pass');
      setBossPos('near', 0.2);
      E.monitor.dataset.mode = 'work';
      var cfg = S.cfg;
      if (!S.turnbackUsed && cfg.turnback && BR() < cfg.turnback) {
        S.turnbackUsed = true;
        S.phase = 'feint';
        S.phaseT = 0.62;
        setBossPos('leave', 0.5);
        Bubble.say(S.checker, 'turn', 2100);
        setTimeout(function () { if (S.mode === 'playing' && S.phase === 'feint') setAlert('calm', '어라… 지나간 줄 알았는데'); }, 300);
      } else {
        S.phase = 'pass';
        S.phaseT = 0.85;
      }
    } else {
      caught();
    }
  }

  function caught() {
    if (S.mode !== 'playing') return;
    /* 스테이지당 1회: 첫 발각은 3초 변명 찬스로 */
    if (window.ExcuseChance && !ExcuseChance.hasUsed()) { startExcuse(); return; }
    S.mode = 'caught';
    S.excuse = { reason: 'used', choice: null, said: '' };
    E.app.classList.remove('tense');
    bgmStop();
    if (window.Slack3D) { Slack3D.setFrozen(false); Slack3D.caught(); Slack3D.setMiniActive(false); }
    SFX.caught();
    E.monitor.classList.add('shake');
    setTimeout(function () { E.monitor.classList.remove('shake'); }, 400);
    flash('rgba(255,50,60,.5)', 420);
    fxFlash('caught');
    setBossPos('peek', 0.1);
    setAlert('watch', '발각!! (변명 찬스는 이미 썼다)');
    Bubble.say(S.checker, 'caught', 4000);
    E.cam.classList.add('on');
    S.work = false; S.holding = false;
    S.stats = snapshotStats('caught');
    if (window.VIRAL) VIRAL.TITLES.note('caught');
    setTimeout(showCaughtScreen, 780);
  }

  /* ---------------- 3초 변명 찬스 ---------------- */
  function startExcuse() {
    S.mode = 'excuse';
    S.work = false; S.holding = false;
    E.workBtn.classList.remove('on');
    setWorkVisual(false, true);
    E.app.classList.remove('tense');
    E.monitor.classList.add('shake');
    setTimeout(function () { E.monitor.classList.remove('shake'); }, 400);
    E.monitor.dataset.mode = 'watch';
    E.cam.classList.add('on');
    setAlert('watch', '발각!! 변명할 시간 3초!');
    if (window.Slack3D) { Slack3D.caught(); Slack3D.setMiniActive(false); }
    bgmMode('tense');
    Bubble.say(S.checker, 'caught', 3200);
    var boss = CAST[S.checker] || CAST.jambujang;
    var line = (boss.lines.excuse ? pick(boss.lines.excuse) : boss.lines.caught);
    ExcuseChance.open({
      boss: S.checker,
      kind: S.curMini,
      line: line,
      overlay: E.overlay,
      shot: function () { try { return Slack3D.snapshot(); } catch (e) { return ''; } },
      onPass: onExcusePass,
      onResume: resumeAfterExcuse,
      onFail: onExcuseFail
    });
  }

  function onExcusePass(res) {
    S.score += 50;
    S.excuse = { reason: 'pass', choice: res.choice, said: res.said };
    if (S.week) { S.week.excuse++; S.week.dayExcuse = true; }
    if (window.VIRAL) VIRAL.TITLES.note('excuse');
    setAlert('safe', '변명 성공! +50점 · 잠깐 무적');
    fxFlash('save');
    bgmMode('calm');
    SFX.earn();
    syncHUD();
  }

  function onExcuseFail(res) {
    S.excuse = res;
    S.stats = snapshotStats('caught');
    if (window.VIRAL) VIRAL.TITLES.note('caught');
    bgmStop();
    showCaughtScreen();
  }

  function resumeAfterExcuse() {
    if (S.mode !== 'excuse') return;
    S.mode = 'playing';
    S.grace = 1.5;
    S.phase = 'pass';
    S.phaseT = 1.0;
    S.turnbackUsed = true;
    S.work = false; S.holding = false; S.acting = 0;
    setWorkVisual(false, true);
    E.monitor.dataset.mode = 'slack';
    E.cam.classList.remove('on');
    E.monitor.classList.remove('shake');
    setAlert('calm', '변명 성공 · 다시 딴짓 모드');
    if (window.Slack3D) {
      Slack3D.release();
      Slack3D.setBoss(S.checker, 'far', 0.6);
      Slack3D.setActive(true);
      Slack3D.setMiniActive(true);
    }
    bgmMode('calm');
    S.lastHint = '';
    lastTs = 0;
    syncHUD();
    toast('변명 성공 +50점 · 1.5초 무적', 1500);
  }

  function timeoutStage() {
    S.mode = 'timeout';
    E.app.classList.remove('tense');
    bgmStop();
    SFX.overtime();
    setAlert('calm', '16:00 · 하교 시간');
    if (window.Slack3D) { Slack3D.setMiniActive(false); Slack3D.setFrozen(false); }
    Bubble.say(S.checker, 'overtime', 4000);
    S.work = false; S.holding = false;
    S.stats = snapshotStats('timeout');
    if (window.VIRAL) VIRAL.TITLES.note('overtime');
    setTimeout(showTimeoutScreen, 700);
  }

  function winStage() {
    if (S.mode !== 'playing') return;
    S.mode = 'clear';
    E.app.classList.remove('tense');
    bgmStop();
    SFX.clear();
    flash('rgba(120,255,190,.35)', 320);
    fxFlash('clear');
    setAlert('safe', '딴짓 100%! 가방 챙겨!');
    if (window.Slack3D) { Slack3D.setMiniActive(false); Slack3D.setFrozen(false); }
    Bubble.say(S.checker, 'clear', 3200);
    S.stats = snapshotStats('clear');
    if (window.VIRAL) {
      VIRAL.TITLES.note('clear');
      VIRAL.TITLES.note('combo', S.bestCombo);
      if (S.cfg.id === 'sat') VIRAL.TITLES.note('weekend');
    }
    if (S.cfg.id === 'sat') toast('💰 토요일 보충수업 클리어 · 용돈 코인 2배!', 2400);
    S.score += 300 + Math.round(S.left * 8) + S.bestCombo * 10;
    runLog.push({ id: S.cfg.id, day: S.cfg.day, score: S.score - S.baseScore, gauge: Math.round(S.gauge), combo: S.bestCombo });
    noteWeek(S.week && S.week.dayExcuse ? 'excuse' : 'clean');
    setTimeout(showClearScreen, 620);
  }

  function snapshotStats(result) {
    return {
      result: result, day: S.cfg.day, stage: S.stage,
      gauge: Math.round(S.gauge), combo: S.bestCombo, score: S.score - S.baseScore,
      left: Math.max(0, Math.ceil(S.left)), checks: S.checks, passes: S.passes,
      suspicion: Math.round(S.suspicion)
    };
  }

  /* ---------------- 레벨업 진급 · 용돈 코인 ---------------- */
  function award(st, cleared) {
    if (!window.SHOP) return null;
    if (S.rewarded) return S.rewarded;
    var base = SHOP.coinsFor(st, cleared);
    var mul = (S.cfg && S.cfg.coinMul) || 1;
    S.rewarded = SHOP.earn(base * mul, cleared);
    S.rewarded.base = base;
    S.rewarded.mul = mul;
    return S.rewarded;
  }
  function updateCoinHud() {
    if (E.coin && window.SHOP) setText(E.coin, '₩ ' + SHOP.balance().toLocaleString('ko-KR'));
  }
  function rewardRow() {
    var r = S.rewarded;
    if (!r || !window.SHOP) return '';
    var pr = r.promoted
      ? '<span class="promo">🎉 레벨업! ' + r.promoted.emoji + ' ' + r.promoted.name + '</span>'
      : '';
    return '<div class="reward-row">' + SHOP.rankBadge() +
      '<span class="rw-coins">₩ +' + r.coins.toLocaleString('ko-KR') + '</span>' +
      (r.mul > 1 ? '<span class="rw-mul">토요일 보충수업 ×' + r.mul + '</span>' : '') +
      '<span class="rw-bal">보유 ₩ ' + r.balance.toLocaleString('ko-KR') + '</span></div>' + pr;
  }

  /* ---------------- boss visuals ---------------- */
  function setBossPos(pos, dur) {
    if (window.Slack3D) Slack3D.setBoss(S.checker, pos, dur);
    E.cam.classList.remove('on');
  }
  function resetBossVisual() {
    if (window.Slack3D) Slack3D.release();
    E.cam.classList.remove('on');
  }

  function setAlert(mode, text) {
    E.alert.dataset.mode = mode;
    setText(E.alertTx, text);
    if (mode === 'calm') {
      E.alertIc.textContent = '😴';
      E.alertFill.style.width = '0%';
    } else if (mode === 'warn') {
      E.alertIc.textContent = '⚠️';
    } else if (mode === 'safe') {
      E.alertIc.textContent = '✅';
      E.alertFill.style.width = '100%';
    } else if (mode === 'watch') {
      E.alertIc.textContent = '🚨';
      E.alertFill.style.width = '100%';
    } else if (mode === 'coffee') {
      E.alertIc.textContent = '☕';
      E.alertFill.style.width = '0%';
    } else if (mode === 'hush') {
      E.alertIc.textContent = '🤫';
      E.alertFill.style.width = '0%';
    }
  }

  /* ---------------- slack / work ---------------- */
  function floatText(t, rx, ry) {
    if (!E.monitor) return;
    floater(t, E.monitor.clientWidth * rx, E.monitor.clientHeight * ry);
  }
  function coinWon(p) {
    return '₩ ' + Math.round(62480000 * p).toLocaleString('ko-KR');
  }

  /* ---------------- 게이지 · 과열(키보드 소음) ---------------- */
  function addGauge(v, fromAct) {
    if (!v) return;
    var g = v;
    /* 소음 페널티: 연타 후 1.3초간 딴짓 효율 급감 (actGain 이 이미 반영한 값은 건너뛴다) */
    if (g > 0 && S.noiseT > 0 && !fromAct) g *= 0.3;
    S.gauge = clamp(S.gauge + g, 0, 100);
    if (S.gauge >= 100) winStage();
  }

  function checkSuspicion() {
    if (S.mode !== 'playing' || S.suspicion < 100) return;
    S.suspicion = 34;
    try { SFX.tick(); } catch (e) {}
    toast('👀 의심도 폭발! 기습 점검!', 1500);
    if (S.phase === 'idle' || S.phase === 'pass') beginWarn(Math.max(0.55, S.cfg.warn * 0.62), true);
  }

  /* ---------------- 딴짓 박자(리듬) · 몰아치기 잠금 ---------------- */
  var BEAT_WIN = 0.15;                       // 박자 판정 폭(주기 대비 ±15%)
  function beatPeriod() {
    var p = 0.68 - 0.16 * (S.gauge / 100);
    if (S.cfg && S.cfg.id === 'sat') p -= 0.03;
    return p;
  }
  /* 박자에 맞춰 눌렀을 때만 리듬 콤보가 쌓이고, 최대 +30% 보너스가 붙는다 */
  function rhythmBonus() {
    var on = Math.abs(S.beatPhase - 0.5) <= BEAT_WIN;
    if (on) {
      S.beatHits++;
      S.rhythmStreak = Math.min(6, S.rhythmStreak + 1);
      S.rhythmBest = Math.max(S.rhythmBest, S.rhythmStreak);
    } else {
      S.beatMiss++;
      S.rhythmStreak = 0;
    }
    return on ? 1 + Math.min(0.3, S.rhythmStreak * 0.05) : 1;
  }
  /* 플레이어 행동이 만든 게이지에만 박자 보너스·소음 페널티를 곱한다.
     표시되는 +수치와 실제 상승량이 같도록 addGauge 에 '이미 반영됨'을 알린다. */
  function actGain(v) {
    var g = v * rhythmBonus();
    if (g > 0 && S.noiseT > 0) g *= 0.3;
    return g;
  }
  function mashLocked() { return S.t < S.mashLockUntil; }
  /* 광클릭 방지: 손이 너무 빨라지면 브레이크 — 0.8초간 게이지·거래가 잠기고 의심도가 오른다 */
  function mashBreak() {
    if (mashLocked()) return true;
    S.mashLockUntil = S.t + 0.8;
    S.mashN++;
    S.rhythmStreak = 0;
    E.monitor.classList.add('mash');
    S.noiseT = 1.0;
    S.suspicion = Math.min(100, S.suspicion + 7);
    toast('✋ 손이 너무 빨라! 잠깐 숨 고르기 (0.8초) · 의심도 +7', 1500);
    setAlert('hush', '…샤프 소리가 너무 빠르다');
    try { SFX.tick(); SFX.tick(); } catch (e) {}
    checkSuspicion();
    return true;
  }
  /* 박자 게이지 UI */
  function syncBeat() {
    if (!E.beat) return;
    var on = S.mode === 'playing' && !S.work;
    if (E.beat.hidden === on) E.beat.hidden = !on;
    if (!on) return;
    if (E.bMark) E.bMark.style.left = (S.beatPhase * 100).toFixed(1) + '%';
    if (E.bZone) E.bZone.style.left = ((0.5 - BEAT_WIN) * 100).toFixed(1) + '%';
    if (E.bZone) E.bZone.style.width = (BEAT_WIN * 200).toFixed(1) + '%';
    E.beat.classList.toggle('on', S.beatOn);
    E.beat.classList.toggle('lock', mashLocked());
    if (E.bStreak) {
      var mul = 1 + Math.min(0.3, S.rhythmStreak * 0.05);
      setText(E.bStreak, (mashLocked() ? '잠금' : '×' + mul.toFixed(2)));
    }
  }

  /* 초당 5회 초과 무지성 연타 → "샤프 소음이 커졌다!" 의심도↑ · 게이지 효율 급감 · 잠금 */
  function noteInput() {
    var t = now();
    S.tapLog.push(t);
    while (S.tapLog.length && t - S.tapLog[0] > 1) S.tapLog.shift();
    if (S.tapLog.length > 5 && t - S.noiseAt > 1.1) {
      S.noiseAt = t;
      S.noiseT = 1.3;
      S.suspicion = Math.min(100, S.suspicion + 8);
      E.monitor.classList.add('noisy');
      clearTimeout(S.noiseOff);
      S.noiseOff = setTimeout(function () { E.monitor.classList.remove('noisy'); }, 900);
      toast('⌨️ 샤프 소음이 커졌다! 의심도 +8 · 게이지 효율 급감', 1900);
      setAlert('hush', '…샤프 소리가 너무 크다');
      try { SFX.tick(); SFX.tick(); } catch (e) {}
      mashBreak();
      checkSuspicion();
      return false;
    }
    return true;
  }

  /* ---------------- 요일별 미니게임 → 게임 반영 ---------------- */
  function gainMul() {
    return (window.SHOP ? SHOP.gainMul() : 1) * (S.cfg && S.cfg.gain ? S.cfg.gain : 1);
  }

  function applyMiniEvent(e) {
    if (S.mode !== 'playing' || !e) return;
    var mul = gainMul(), g;
    if (e.k === 'jumpClear' || e.k === 'jumpPerfect') {
      var perfect = e.k === 'jumpPerfect';
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++;
      g = actGain((perfect ? 6.6 : 5.1) * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += perfect ? 150 : 100;
      try { perfect ? SFX.coinWin() : SFX.earn(); } catch (err) {}
      floatText((perfect ? '🪙 코인 +' : '+') + g.toFixed(1), 0.5, perfect ? 0.26 : 0.33);
      if (perfect) toast('🪙 공중 코인! +' + g.toFixed(1) + ' · 콤보 ' + S.combo, 1100);
      updateMiniScore();
    } else if (e.k === 'jumpHit') {
      S.combo = 0;
      addGauge(-2.6);
      S.suspicion = Math.min(100, S.suspicion + 6);
      try { SFX.coinLoss(); } catch (err) {}
      flash('rgba(255,90,100,.2)', 200);
      floatText('부딪힘 -2.6', 0.5, 0.42);
      toast('💥 장애물에 걸렸다! 콤보 리셋 · 게이지 -2.6', 1500);
      updateMiniScore();
      checkSuspicion();
    } else if (e.k === 'chatGood') {
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++; S.answers++;
      g = actGain((3.8 + Math.min(S.combo, 10) * 0.06) * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 90;
      try { SFX.earn(); } catch (err) {}
      floatText('답장 +' + g.toFixed(1), 0.5, 0.4);
      updateMiniScore();
    } else if (e.k === 'chatBad') {
      S.combo = 0;
      addGauge(-1.6);
      S.suspicion = Math.min(100, S.suspicion + 18);
      try { SFX.caught(); } catch (err) {}
      flash('rgba(255,60,70,.3)', 260);
      E.monitor.classList.add('shake');
      setTimeout(function () { E.monitor.classList.remove('shake'); }, 320);
      toast('📌 선생님 숙제 지시에 답장?! 의심도 +18', 1700);
      updateMiniScore();
      checkSuspicion();
    } else if (e.k === 'snackGood' || e.k === 'snackPerfect') {
      var sp = e.k === 'snackPerfect';
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++;
      if (sp) S.perfectN++;
      g = actGain((sp ? 5.4 : 3.6) * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += sp ? 140 : 90;
      try { sp ? SFX.coinWin() : SFX.earn(); } catch (err) {}
      floatText((sp ? '딱 맞게 냠 +' : '냠 +') + g.toFixed(1), 0.5, sp ? 0.3 : 0.36);
      updateMiniScore();
    } else if (e.k === 'snackBad') {
      S.combo = 0;
      addGauge(-1.8);
      S.suspicion = Math.min(100, S.suspicion + 16);
      try { SFX.caught(); } catch (err) {}
      flash('rgba(255,60,70,.28)', 240);
      E.monitor.classList.add('shake');
      setTimeout(function () { E.monitor.classList.remove('shake'); }, 300);
      toast(e.what === 'paper' ? '📄 숙제장를 집었다! 의심도 +16' : '☕ 선생님 물컵을 집었다! 의심도 +16', 1600);
      updateMiniScore();
      checkSuspicion();
    } else if (e.k === 'toonRead' || e.k === 'toonBest') {
      var tb = e.k === 'toonBest';
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++;
      if (tb || e.center) S.perfectN++;
      g = actGain((tb ? 6.6 : e.center ? 3.4 : 2.6) * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += tb ? 170 : e.center ? 80 : 60;
      try { tb ? SFX.coinWin() : SFX.earn(); } catch (err) {}
      floatText((tb ? '명장면! +' : '정주행 +') + g.toFixed(1), 0.5, tb ? 0.3 : 0.38);
      updateMiniScore();
    } else if (e.k === 'toonBad') {
      S.combo = 0;
      addGauge(e.what === 'mail' ? -2 : -1);
      S.suspicion = Math.min(100, S.suspicion + (e.what === 'mail' ? 15 : 6));
      try { SFX.caught(); } catch (err) {}
      flash('rgba(255,60,70,.28)', 240);
      E.monitor.classList.add('shake');
      setTimeout(function () { E.monitor.classList.remove('shake'); }, 300);
      toast(e.what === 'mail' ? '📧 숙제 검사 알림을 열었다! 의심도 +15' : '광고를 눌렀다! 광고 소리가 빵빵… 의심도 +6', 1600);
      updateMiniScore();
      checkSuspicion();
    } else if (e.k === 'toonMiss') {
      S.combo = 0;
      if (S.t - S.emptyHintAt > 2) { S.emptyHintAt = S.t; toast('명장면을 놓쳤다! ★컷은 꼭 읽기', 1200); }
    } else if (e.k === 'toonEmpty') {
      S.combo = 0;
      if (S.t - S.emptyHintAt > 2.2) { S.emptyHintAt = S.t; toast('읽기 창이 비었다! 컷이 노란 칸에 올 때 탭', 1200); }
    } else if (e.k === 'fishGood' || e.k === 'fishPerfect') {
      var fp = e.k === 'fishPerfect';
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++;
      if (fp) S.perfectN++;
      g = actGain((fp ? 7.2 : 4.8) * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += fp ? 180 : 110;
      try { fp ? SFX.coinWin() : SFX.earn(); } catch (err) {}
      floatText((fp ? '황금 대어! +' : '낚았다 +') + g.toFixed(1), 0.5, fp ? 0.3 : 0.36);
      updateMiniScore();
    } else if (e.k === 'fishBad') {
      S.combo = 0;
      addGauge(-2);
      S.suspicion = Math.min(100, S.suspicion + 15);
      try { SFX.caught(); } catch (err) {}
      flash('rgba(255,60,70,.28)', 240);
      E.monitor.classList.add('shake');
      setTimeout(function () { E.monitor.classList.remove('shake'); }, 300);
      toast('📄 숙제 봉투를 낚았다! 의심도 +15', 1600);
      updateMiniScore();
      checkSuspicion();
    } else if (e.k === 'fishEarly') {
      S.combo = 0;
      addGauge(-0.8);
      S.suspicion = Math.min(100, S.suspicion + 5);
      if (S.t - S.emptyHintAt > 1.6) { S.emptyHintAt = S.t; toast('첨벙! 헛챔질 · 찌가 쑥 들어갈 때까지 기다려', 1300); }
      checkSuspicion();
    } else if (e.k === 'fishLost') {
      S.combo = 0;
      if (S.t - S.emptyHintAt > 2.2) { S.emptyHintAt = S.t; toast('놓쳤다! 찌가 들어가면 바로 탭', 1100); }
    } else if (e.k === 'fishDodge') {
      addGauge(0.8);
      S.score += 20;
      floatText('숙제 봉투 패스 +0.8', 0.5, 0.4);
    } else if (e.k === 'fishBite') {
      try { SFX.tap(1); } catch (err) {}
    } else if (e.k === 'snackMiss') {
      S.combo = 0;
      if (S.t - S.emptyHintAt > 2.2) { S.emptyHintAt = S.t; toast('집기 존이 비었다! 간식이 노란 칸에 올 때 탭', 1200); }
    } else if (e.k === 'chatMiss') {
      addGauge(0.5);
    } else if (e.k === 'chatDodge') {
      addGauge(1.0);
      S.score += 10;
    } else if (e.k === 'videoTrapPass') {
      /* 숙제·선생님 메시지 카드를 참고 넘겼다 */
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++;
      g = actGain(3.4 * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 120;
      try { SFX.earn(); } catch (err) {}
      floatText('참았다 +' + g.toFixed(1), 0.5, 0.34);
      toast('✋ 숙제 메시지는 넘기지 않고 기다리기! +' + g.toFixed(1), 1300);
      updateMiniScore();
    } else if (e.k === 'videoDodgeMiss') {
      S.combo = 0;
      addGauge(-1.2);
      S.suspicion = Math.min(100, S.suspicion + 10);
      try { SFX.caught(); } catch (err) {}
      flash('rgba(255,60,70,.26)', 220);
      toast('😱 선생님이 화면을 봤다! 아래로 급히 내려 숨기기', 1600);
      checkSuspicion();
    }
  }

  function updateMiniScore() {
    if (!E.miniScore) return;
    var kind = S.curMini, t;
    if (kind === 'jump') t = S.taps + '개';
    else if (kind === 'chat') t = S.answers + '답장';
    else if (kind === 'shop') t = S.perfectN + ' PERFECT';
    else if (kind === 'video') t = S.taps + '편';
    else if (kind === 'nap') t = S.perfectN + ' 깊은 잠';
    else if (kind === 'snack') t = S.taps + '개 냠';
    else if (kind === 'fish') t = S.taps + '마리';
    else if (kind === 'toon') t = S.taps + '컷';
    else if (kind === 'chart') t = '';
    else t = S.taps + '개';
    if (t) setText(E.miniScore, t);
  }

  /* ---------------- 슬랙 입력 (요일별 손맛) ---------------- */
  function basicTap() {
    S.combo++;
    S.comboAt = S.t;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    var gain = actGain((0.9 + Math.min(S.combo, 15) * 0.06) * gainMul());
    addGauge(gain, true);
    if (S.mode !== 'playing') return;
    S.score += 8 + Math.min(S.combo, 15) * 2;
    S.taps++;
    SFX.tap(S.combo);
    miniTap();
    floatText('+' + gain.toFixed(1), 0.5, 0.42);
    updateMiniScore();
    syncHUD();
  }

  function slackTap(x, y, pageX, pageY) {
    if (S.mode !== 'playing' || S.work || S.locked > 0) return;
    if (mashLocked()) {
      if (S.t - S.emptyHintAt > 1.4) { S.emptyHintAt = S.t; toast('✋ 숨 고르는 중… 박자에 맞춰 천천히', 1000); }
      return;
    }
    var kind = S.curMini;
    if (kind === 'chart') { chartHint(); return; }
    if (kind === 'jump') { jumpTapAction(); return; }
    if (kind === 'chat') { chatTapAction(pageX, pageY); return; }
    if (kind === 'shop') { smashTapAction(); return; }
    if (kind === 'nap') { napTapAction(); return; }
    if (kind === 'snack') { snackTapAction(); return; }
    if (kind === 'toon') { if (!noteInput()) return; try { Slack3D.tapToon(); } catch (e) {} return; }
    if (kind === 'fish') { if (!noteInput()) return; try { Slack3D.tapFish(); } catch (e) {} return; }
    if (kind === 'video') return;
    noteInput();
    basicTap();
  }

  /* 월요일: 달리다가 타이밍 점프 — 착지 전 연타 불가 */
  function jumpTapAction() {
    if (!noteInput()) return;
    var r = null;
    try { r = Slack3D.tapJump(); } catch (e) {}
    if (r && r.act === 'air' && S.t - S.airHintAt > 2.4) {
      S.airHintAt = S.t;
      toast('공중에선 두 번 못 뛴다! 착지 후 장애물 타이밍에 점프', 1300);
    }
  }

  /* 화요일: 메시지 카드를 골라 답장 (초록·파랑만) */
  function chatTapAction(cx, cy) {
    if (!noteInput()) return;
    if (S.t - S.actAt < 0.35) return;
    var nx = 0.5, ny = 0.5;
    try {
      var box = E.mini3d ? E.mini3d.getBoundingClientRect() : E.monitor.getBoundingClientRect();
      if (box.width > 0 && box.height > 0) {
        nx = clamp((cx - box.left) / box.width, 0, 1);
        ny = clamp((cy - box.top) / box.height, 0, 1);
      }
    } catch (e) {}
    var res = null;
    try { res = Slack3D.tapChat(nx, ny); } catch (e) {}
    if (res && res.act !== 'none') { S.actAt = S.t; return; }
    if (S.t - S.emptyHintAt > 2.4) {
      S.emptyHintAt = S.t;
      toast('카드를 딱 눌러 답장! 초록·파랑만, 빨강(지시)은 무시', 1400);
    }
  }

  /* 금요일: 황금 존 타이밍 스매시 */
  function smashTapAction() {
    if (!noteInput()) return;
    if (mashLocked()) return;
    if (S.smashCool > 0) {
      if (S.t - S.emptyHintAt > 2.2) { S.emptyHintAt = S.t; toast('⏳ 쿨다운… 다음 황금 존을 보고 다시 탭!', 1100); }
      return;
    }
    var d = Math.abs(Math.sin(S.smashPh));
    var q = d < 0.12 ? 'perfect' : d < 0.46 ? 'good' : 'miss';
    S.smashCool = q === 'perfect' ? 0.55 : 0.75;
    try { Slack3D.smash(q); } catch (e) {}
    var mul = gainMul(), g;
    if (q === 'perfect') {
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo);
      S.perfectN++; S.taps++;
      g = actGain(5.6 * mul); addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 170;
      try { SFX.coinWin(); } catch (e) {}
      flash('rgba(255,210,74,.3)', 220);
      floatText('PERFECT +' + g.toFixed(1), 0.5, 0.34);
      toast('💥 황금 존 크리티컬! +' + g.toFixed(1) + ' · 콤보 ' + S.combo, 1300);
    } else if (q === 'good') {
      S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo);
      S.goodN++; S.taps++;
      g = actGain(2.8 * mul); addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 80;
      try { SFX.earn(); } catch (e) {}
      floatText('+' + g.toFixed(1), 0.5, 0.36);
    } else {
      S.combo = 0; S.missN++;
      addGauge(0.2);
      if (S.mode !== 'playing') return;
      try { SFX.tick(); } catch (e) {}
      toast('빗나갔다! 가운데 황금 존에 맞춰 탭', 1100);
    }
    updateMiniScore();
  }

  /* 수요일: 사기/팔기 버튼 — 차트 흐름(바닥·고점)을 보고 타이밍을 잡는 손맛 */
  function chartHint() {
    if (S.t - (S.chartHintAt || -9) < 2.4) return;
    S.chartHintAt = S.t;
    toast('아래 [🛒 사기] 로 사고 · 대박 존에서 [💸 팔기] 로 팔기!', 1500);
  }

  function coinTapAction(force) {
    var st = null;
    try { st = Slack3D.coinState(); } catch (e) {}
    if (!st) return;
    if (force === 'buy' && st.pos) return;
    if (force === 'sell' && !st.pos) return;
    if (mashLocked()) {
      if (S.t - S.emptyHintAt > 1.4) { S.emptyHintAt = S.t; toast('✋ 연타 금지! 차트를 보고 한 번만 누르세요', 1200); }
      return;
    }
    if (S.t < S.tradeLockUntil) {
      if (S.t - S.emptyHintAt > 1.2) { S.emptyHintAt = S.t; toast('⛔ 교환 정지 중… 손을 떼고 차트를 보세요', 1100); }
      return;
    }
    if (!noteInput()) return;
    var mul = (window.SHOP ? SHOP.gainMul() : 1) * (S.cfg && S.cfg.gain ? S.cfg.gain : 1);
    var band = (st.band == null) ? 0.5 : st.band;      // 0 = 바닥권, 1 = 고점권
    var r = null;
    try { r = Slack3D.coinTap(); } catch (e) {}
    if (!r || r.act === 'none') { basicTap(); return; }
    if (r.act === 'buy') {
      S.taps++;
      try { SFX.coinBuy(); } catch (e) {}
      floatText('사기 ' + coinWon(r.entry), 0.5, 0.34);
      if (band <= 0.32) {
        /* 바닥권 매수: 지금 오르는 중이면 보너스 */
        var bg = actGain(1.6 * mul);
        addGauge(bg, true);
        if (S.mode !== 'playing') return;
        S.tradeGood++;
        S.score += 40;
        try { SFX.earn(); } catch (e) {}
        toast('🟢 바닥권에서 샀다! 좋은 타이밍 · 게이지 +' + bg.toFixed(1) + ' · 대박 존에서 [💸 팔기]', 1700);
      } else if (band >= 0.72) {
        S.tradeBad++;
        S.suspicion = Math.min(100, S.suspicion + 4);
        toast('🔴 고점에서 추격 구매! 물리면 큰일 · 의심도 +4', 1600);
      } else {
        toast('🟡 사기 완료 · 대박 존(붉은 구간)에서 [💸 팔기]', 1500);
      }
      syncHUD();
      return;
    }
    var ret = r.ret || 0;
    var q = r.quality;
    var gain, add;
    if (q === 'tp') { gain = 9.2 + Math.min(4, Math.max(0, ret * 100)) * 0.9; add = 140; }
    else if (q === 'up') { gain = 4.2; add = 70; }
    else if (q === 'flat') { gain = 2.0; add = 20; }
    else if (q === 'fast') { gain = 1.6; add = 12; }
    else { gain = 1.2; add = 10; }
    gain = actGain(gain * mul);
    if (q === 'tp' || q === 'up') {
      S.combo++;
      S.comboAt = S.t;
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      if (q === 'tp') S.tradeGood++;
    } else if (q === 'loss' || q === 'fast') S.combo = 0;
    else S.comboAt = S.t;
    addGauge(gain, true);
    if (S.mode !== 'playing') return;
    S.score += add + Math.min(S.combo, 15) * 4;
    S.taps++;
    var pct = (ret >= 0 ? '+' : '') + (ret * 100).toFixed(2) + '%';
    if (q === 'tp') {
      try { SFX.coinWin(); } catch (e) {}
      flash('rgba(255,90,110,.28)', 240);
      floatText('대박 ' + pct + ' 🎯', 0.5, 0.34);
      toast('🎯 대박 존에서 팔았다! ' + pct + ' · 콤보 ' + S.combo + ' · 게이지 +' + gain.toFixed(1), 1600);
    } else if (q === 'up') {
      try { SFX.earn(); } catch (e) {}
      floatText('팔기 ' + pct, 0.5, 0.34);
    } else if (q === 'flat') {
      try { SFX.click(); } catch (e) {}
      floatText('팔기 ' + pct, 0.5, 0.34);
    } else if (q === 'fast') {
      try { SFX.tick(); } catch (e) {}
      toast('너무 성급하게 팔았다! 조금 더 버텨 봐', 1300);
    } else {
      try { SFX.coinLoss(); } catch (e) {}
      S.tradeBad++;
      S.tradeLockUntil = S.t + 0.9;
      floatText('손절 ' + pct, 0.5, 0.34);
      toast('📉 손해 보고 팔기 ' + pct + ' — 0.9초 교환 정지 · 다음 급등을 노려', 1600);
    }
    syncHUD();
  }

  /* 목요일: 3방향 숏폼 스와이프 */
  function isSwipeStage() {
    return S.mode === 'playing' && S.curMini === 'video';
  }
  function cfgSat() {
    return !!(S.cfg && S.cfg.slack === 'sat');
  }

  function slackSwipe(dir) {
    if (S.mode !== 'playing' || S.work || S.locked > 0) return;
    if (S.curMini !== 'video') { noteInput(); basicTap(); return; }
    if (mashLocked()) {
      if (S.t - S.emptyHintAt > 1.4) { S.emptyHintAt = S.t; toast('✋ 숨 고르는 중… 천천히 한 번만', 1000); }
      return;
    }
    /* 긴급 회피 카드는 쿨다운을 짧게 — 방금 스와이프했어도 숨길 수 있게 */
    var mm = null;
    try { mm = Slack3D.mission(); } catch (e) {}
    if (S.t - S.actAt < (mm && mm.dodge ? 0.18 : 0.5)) return;
    dir = dir || 'up';
    if (!noteInput()) return;
    var r = null;
    try { r = Slack3D.swipeDir(dir); } catch (e) {}
    if (!r || r.busy) return;
    S.lastSwipe = { dir: dir, r: r };
    S.actAt = S.t;
    var mul = gainMul(), g;
    if (!r.ok) {
      S.combo = 0;
      if (r.reason === 'trap') {
        S.suspicion = Math.min(100, S.suspicion + 14);
        addGauge(-1.6);
        if (S.mode !== 'playing') return;
        try { SFX.caught(); } catch (e) {}
        flash('rgba(255,60,70,.3)', 240);
        toast('📌 숙제·선생님 메시지를 넘겼다! 그냥 기다려야 했는데… 의심도 +14', 1900);
        checkSuspicion();
      } else if (r.reason === 'seq') {
        toast('➡ 방향이 틀렸다! 안내된 순서대로 이어서', 1100);
      } else {
        toast(r.want === 'up' ? '⬆ 이 카드는 위로!' : r.want === 'right' ? '➡ 이 카드는 오른쪽(좋아요)!'
          : r.want === 'left' ? '⬅ 이 카드는 왼쪽(광고 스킵)!' : '⬇ 이 카드는 아래(저장)!', 1200);
      }
      updateMissionBanner(true);
      return;
    }
    S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo);
    S.taps++; S.swipes++;
    if (r.seqLeft > 0) {
      /* 연속 스와이프 1단계: 카드가 화면에 남아 다음 방향을 기다린다 */
      g = actGain(1.5 * mul);
      addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 35;
      try { SFX.swipe(); } catch (e) {}
      floatText('연속! ' + r.seqLeft + '번 더', 0.5, 0.32);
      toast('🔁 연속 스와이프! 다음 방향까지 이어서', 900);
      updateMissionBanner(true);
      updateMiniScore();
      return;
    }
    if (r.act === 'dodge') {
      g = actGain(5.6 * mul); addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 180;
      try { SFX.coinWin(); } catch (e) {}
      flash('rgba(90,150,255,.24)', 220);
      floatText('⬇ 긴급 회피 +' + g.toFixed(1), 0.5, 0.3);
      toast('😱 선생님 등장! 아래로 싹 내려 숨었다 · +' + g.toFixed(1), 1400);
    } else if (r.act === 'trapClear') {
      g = actGain(4.2 * mul); addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 150;
      try { SFX.earn(); } catch (e) {}
      floatText('참았다 +' + g.toFixed(1), 0.5, 0.3);
    } else if (r.mission === 'up') { g = actGain(2.9 * mul); S.score += 70; floatText('▲ 다음 +' + g.toFixed(1), 0.5, 0.3); addGauge(g, true); }
    else if (r.mission === 'right') { g = actGain(3.5 * mul); S.score += 130; floatText('❤️ 좋아요 +' + g.toFixed(1), 0.5, 0.3); addGauge(g, true); }
    else if (r.mission === 'down') { g = actGain(4.6 * mul); S.score += 160; floatText('🔖 저장 +' + g.toFixed(1), 0.5, 0.3); addGauge(g, true); }
    else { g = actGain(4.0 * mul); S.score += 150; floatText('⏭ 광고 스킵 +' + g.toFixed(1), 0.5, 0.3); addGauge(g, true); }
    if (S.mode !== 'playing') return;
    try { SFX.swipe(); } catch (e) {}
    if (S.combo >= 6) toast('⚡ 콤보 ' + S.combo + ' · 손이 미끄러진다', 900);
    updateMiniScore();
  }

  var MISSION_TEXT = {
    up: { ic: '⬆', title: '위로 스와이프', sub: '다음 숏폼' },
    right: { ic: '➡', title: '오른쪽 스와이프', sub: '❤️ 좋아요' },
    left: { ic: '⬅', title: '왼쪽 스와이프', sub: '⏭ 광고 스킵' },
    down: { ic: '⬇', title: '아래로 스와이프', sub: '🔖 저장' },
    trap: { ic: '✋', title: '넘기지 말고 기다려', sub: '📌 숙제·선생님 메시지' },
    dodge: { ic: '⬇', title: '아래로 급히!', sub: '😱 선생님 등장 — 숨기' }
  };

  function updateMissionBanner(force) {
    if (!E.mission) return;
    var on = S.mode === 'playing' && S.curMini === 'video';
    if (E.mission.hidden === on) E.mission.hidden = !on;
    if (!on) return;
    var m = null;
    try { m = Slack3D.mission(); } catch (e) {}
    if (!m) return;
    var key = m.trap ? 'trap' : m.dodge ? 'dodge' : m.dir;
    var tag = key + '|' + (m.seq ? m.seq.join('') : '') + '|' + (m.step || 0);
    if (!force && E.mission.dataset.tag === tag) return;
    var txt = MISSION_TEXT[key] || MISSION_TEXT.up;
    E.mission.dataset.tag = tag;
    E.mission.dataset.dir = key;
    E.mission.classList.remove('in');
    void E.mission.offsetWidth;
    if (E.mIc) E.mIc.textContent = txt.ic;
    if (E.mTitle) E.mTitle.textContent = m.seq && m.seq.length > 1 ? '연속! ' + m.seq.map(function (d) { return MISSION_TEXT[d].ic; }).join(' ') : txt.title;
    if (E.mSub) E.mSub.textContent = m.seq && m.seq.length > 1 ? '순서대로 ' + m.seq.length + '번' : txt.sub + (m.ad ? ' · 광고' : '');
  }

  function miniTap() {
    updateMiniScore();
  }

  function startWork() {
    if (S.mode !== 'playing') return;
    if (S.locked > 0) {
      toast('🍗 간식 먹는 중… 손을 뗄 수 없다!', 1200);
      return;
    }
    if (S.holding) return;
    S.holding = true;
    noteReaction();
    if (!S.work) { S.work = true; setWorkVisual(true); SFX.click(); }
    E.workBtn.classList.add('on');
    E.actingRow.hidden = false;
  }
  function endWork() {
    if (!S.holding) { E.workBtn.classList.remove('on'); return; }
    S.holding = false;
    E.workBtn.classList.remove('on');
    bgmWork(false);
    // 짧은 유예 뒤 위장 해제 (탭 한 번도 살짝 먹히게)
    setTimeout(function () {
      if (!S.holding && S.acting <= 0.5 && S.work) {
        S.work = false;
        setWorkVisual(false);
      }
    }, 60);
  }
  function setWorkVisual(on, silent) {
    bgmWork(on);
    if (window.Slack3D) { try { Slack3D.setFrozen(!!on); } catch (e) {} }
    E.excelView.hidden = !on;
    E.slackView.hidden = on;
    E.eatView.hidden = true;
    E.actingRow.hidden = !on;
    E.monitor.dataset.mode = on ? 'work' : (S.locked > 0 ? 'eat' : 'slack');
    if (window.Slack3D) Slack3D.setMiniActive(!on && S.locked <= 0);
    E.app.classList.toggle('working', on);
    if (on) {
      E.xlSave.textContent = '저장 중…';
      E.xlSave.style.color = '#ffd24a';
      E.cam.classList.remove('on');
    } else {
      E.xlSave.textContent = '저장됨';
      E.xlSave.style.color = '#7fe3aa';
      if (!silent) SFX.click();
    }
  }

  /* ---------------- mini games (3D) ---------------- */
  function buildJump() {
    E.miniScore = $('miniScore');
    if (E.miniLabel) E.miniLabel.textContent = '🏃 공책 점프';
    if (E.miniScore) E.miniScore.textContent = '0';
  }
  function buildChart() {
    E.miniScore = $('miniScore');
    if (E.miniLabel) E.miniLabel.textContent = '🧸 카드 교환';
    if (E.miniScore) E.miniScore.textContent = '+0.0%';
  }
  function buildShop() {
    E.miniScore = $('miniScore');
    E.cartTotal = 0;
    if (E.miniLabel) E.miniLabel.textContent = '🎁 황금 존 스매시';
    if (E.miniScore) E.miniScore.textContent = '0개';
  }
  function buildChat() {
    E.miniScore = $('miniScore');
    if (E.miniLabel) E.miniLabel.textContent = '💬 골라치는 메신저';
    if (E.miniScore) E.miniScore.textContent = '0개';
  }
  function buildVideo() {
    E.miniScore = $('miniScore');
    if (E.miniLabel) E.miniLabel.textContent = '📱 3방향 숏폼';
    if (E.miniScore) E.miniScore.textContent = '0편';
  }
  function floater(text, x, y) {
    if (!E.floaters) return;
    var d = document.createElement('span');
    d.className = 'float-num';
    d.textContent = text;
    d.style.left = clamp(x + (Math.random() * 26 - 13), 18, E.monitor.clientWidth - 18) + 'px';
    d.style.top = clamp(y + (Math.random() * 14 - 7), 14, E.monitor.clientHeight - 14) + 'px';
    E.floaters.appendChild(d);
    setTimeout(function () { d.remove(); }, 720);
  }

  /* ---------------- excel ---------------- */
  var XF = [
    '=SUM(B2:B9)/12',
    '=IF(하교시간<16:00,"하교","방과후")',
    '=VLOOKUP(A3,성적!A:Z,7,0)',
    '=IF(준비물<0,"긴급",0)',
    '=SUMIF(선생님, "지나감", 딴짓)',
    '=ROUND(용돈*1.0,0)'
  ];
  var XF_IDX = 0, XF_CHAR = 0, XF_TARGET = XF[0];

  function buildExcel() {
    var head = '<div class="xl-cell hd"></div>';
    for (var c = 0; c < 6; c++) head += '<div class="xl-cell hd">' + String.fromCharCode(65 + c) + '</div>';
    var rows = '';
    var labels = ['성적', '목표', '달성', '준비물', '가격', '개수', '비고', '합계', '검토'];
    for (var r = 0; r < 9; r++) {
      rows += '<div class="xl-cell hd">' + (r + 1) + '</div>';
      for (var k = 0; k < 6; k++) {
        var v;
        if (k === 0) v = labels[r];
        else if (k === 5 && r % 3 === 0) v = '진짜최종';
        else v = (Math.floor(Math.random() * 900) + 100).toLocaleString('en-US');
        rows += '<div class="xl-cell' + (k === 0 ? '' : ' num') + '" data-cell="' + r + '-' + k + '">' + v + '</div>';
      }
    }
    E.xlGrid.innerHTML = head + rows;
    E.xlFormula.textContent = XF_TARGET;
    placeCursor(2, 3);
  }
  function placeCursor(r, c) {
    var cells = E.xlGrid.querySelectorAll('.xl-cell');
    for (var i = 0; i < cells.length; i++) cells[i].classList.remove('sel');
    var idx = 7 + r * 7 + c + 1;
    if (cells[idx]) cells[idx].classList.add('sel');
  }
  function typeStep() {
    XF_CHAR++;
    if (XF_CHAR > XF_TARGET.length) {
      XF_CHAR = 0;
      XF_IDX = (XF_IDX + 1) % XF.length;
      XF_TARGET = XF[XF_IDX];
      placeCursor(Math.floor(Math.random() * 9), 1 + Math.floor(Math.random() * 5));
    }
    E.xlFormula.textContent = XF_TARGET.slice(0, XF_CHAR);
  }

  /* ---------------- temptation ---------------- */
  function updateTemptation(dt) {
    if (S.temptShown) {
      S.temptHide -= dt;
      if (S.temptHide <= 0) hideTempt(false);
      return;
    }
    if (S.phase !== 'idle' || S.work || S.locked > 0) return;
    S.temptIn -= dt;
    if (S.temptIn <= 0) showTempt();
  }
  function showTempt() {
    hideTempt(true);
    S.temptShown = true;
    S.temptHide = 2.8;
    SFX.tempt();
    var line = pick(CAST.jamdaeri.lines.tempt);
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tempt';
    b.innerHTML = '<span class="t-ic">🍗</span><span class="t-tx"><b>잼짝꿍</b>' + line + '</span><span class="t-bonus">+12</span>';
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      takeTemptation();
    });
    E.monitorWrap.appendChild(b);
    E.temptEl = b;
  }
  function hideTempt(silent) {
    if (E.temptEl) { E.temptEl.remove(); E.temptEl = null; }
    if (S.temptShown && !silent) Bubble.say('jamdaeri', 'temptIgnored', 1800);
    S.temptShown = false;
    S.temptIn = rnd(7.5, 11.5);
  }
  function takeTemptation() {
    if (S.mode !== 'playing') return;
    hideTempt(true);
    S.locked = 1.5;
    S.gauge = Math.min(100, S.gauge + 12);
    S.score += 90;
    S.combo = 0;
    SFX.eat();
    Bubble.say('jamdaeri', 'temptTaken', 2000);
    setWorkVisual(false, true);
    E.slackView.hidden = true;
    E.eatView.hidden = false;
    E.monitor.dataset.mode = 'eat';
    if (window.Slack3D) Slack3D.setMiniActive(false);
    E.actingRow.hidden = true;
    toast('🍗 게이지 +12! 그런데 1.5초간 위장 불가…', 1600);
    if (S.gauge >= 100) winStage();
  }
  function endLock() {
    S.locked = 0;
    E.eatView.hidden = true;
    E.slackView.hidden = false;
    E.monitor.dataset.mode = 'slack';
    if (window.Slack3D) Slack3D.setMiniActive(true);
    SFX.click();
  }

  /* ---------------- HUD ---------------- */
  function syncHUD() {
    var cfg = S.cfg;
    var prog = clamp(1 - S.left / cfg.secs, 0, 1);
    E.dayFill.style.width = (prog * 100).toFixed(2) + '%';
    setText(E.clock, fmtClock(905 + prog * 55));
    setText(E.dayLeft, '하교까지 ' + Math.ceil(S.left) + '초');
    setText(E.score, S.score.toLocaleString('ko-KR') + '점');
    updateCoinHud();
    E.gaugeFill.style.width = S.gauge.toFixed(1) + '%';
    setText(E.gaugeVal, Math.floor(S.gauge) + '%');
    var hot = S.combo >= 8;
    setText(E.combo, '콤보 ' + S.combo + (hot ? ' 🔥' : ''));
    E.combo.classList.toggle('hot', hot);
    if (S.work || S.acting > 0) {
      E.actingRow.hidden = false;
      E.actingFill.style.width = S.acting.toFixed(0) + '%';
      setText(E.actingVal, Math.round(S.acting) + '%');
      E.wbHold.style.width = S.acting.toFixed(0) + '%';
    } else {
      E.actingRow.hidden = true;
      E.wbHold.style.width = '0%';
    }
    if (cfg.suspicion || S.suspicion > 0.5 || S.noiseT > 0) {
      E.susRow.hidden = false;
      E.susFill.style.width = S.suspicion.toFixed(0) + '%';
      setText(E.susVal, Math.round(S.suspicion) + '%');
    } else {
      E.susRow.hidden = true;
    }
    updateHint();
    updateVsStrip();
    syncCoinHud();
    syncMiniUI();
    syncBeat();
  }

  /* 요일별 아케이드 UI(사기/팔기 버튼 · 미션 배너 · 타이밍 바) */
  function syncMiniUI() {
    var playing = S.mode === 'playing';
    var kind = playing ? S.curMini : '';
    var chart = kind === 'chart';
    var video = kind === 'video';
    var shop = kind === 'shop';
    if (E.tradeRow) E.tradeRow.hidden = !chart;
    if (E.timing) E.timing.hidden = !shop;
    if (chart) {
      var st = null;
      try { st = Slack3D.coinState(); } catch (e) {}
      var pos = !!(st && st.pos);
      var busy = !!S.work || S.t < S.tradeLockUntil;
      if (E.buyBtn) {
        E.buyBtn.disabled = pos || busy;
        E.buyBtn.classList.toggle('on', !pos && !busy);
      }
      if (E.sellBtn) {
        E.sellBtn.disabled = !pos || busy;
        E.sellBtn.classList.toggle('on', pos && !busy);
      }
    }
    if (video) updateMissionBanner(false);
    else if (E.mission) E.mission.hidden = true;
    if (shop) updateTiming();
    updateNapRing();
  }

  /* 몰래 낮잠: 박자 길이(초) — 게이지가 찰수록 숨이 빨라집니다. */
  function napPeriod() { return 1.1 - (S.gauge / 100) * 0.3; }
  function updateNapRing() {
    if (!E.napRing) return;
    var on = S.mode === 'playing' && S.curMini === 'nap';
    E.napRing.hidden = !on;
    if (!on) return;
    var P = napPeriod();
    var k = (S.napT % P) / P;
    // 바깥 고리가 1.9배에서 1배(안쪽 원)로 줄어들고, 겹치는 순간이 박자입니다.
    var sc = 1 + (1 - k) * 0.9;
    E.napOuter.style.transform = 'translate(-50%,-50%) scale(' + sc.toFixed(3) + ')';
    var err = Math.min(k, 1 - k) * P;
    E.napRing.dataset.q = err < 0.09 ? 'perfect' : err < 0.2 ? 'good' : 'out';
  }

  function napTapAction() {
    noteInput();
    var P = napPeriod();
    var beat = Math.round(S.napT / P);
    if (beat === S.napHitBeat) return;
    var err = Math.abs(S.napT - beat * P);
    var q = err < 0.09 ? 'perfect' : err < 0.2 ? 'good' : 'snore';
    var mul = gainMul(), g;
    try { Slack3D.napHit(q); } catch (e) {}
    if (q === 'snore') {
      S.combo = 0; S.missN++;
      S.suspicion = Math.min(100, S.suspicion + 9);
      addGauge(-0.8);
      try { SFX.coinLoss(); } catch (e) {}
      flash('rgba(255,90,100,.18)', 180);
      if (S.t - S.emptyHintAt > 1.6) { S.emptyHintAt = S.t; toast('드르렁! 코골이에 의심도 +9 · 숨결에 맞춰 탭', 1300); }
      updateMiniScore();
      checkSuspicion();
      return;
    }
    S.napHitBeat = beat;
    S.combo++; S.comboAt = S.t; S.bestCombo = Math.max(S.bestCombo, S.combo); S.taps++;
    if (q === 'perfect') {
      S.perfectN++;
      g = actGain((4.6 + Math.min(S.combo, 12) * 0.08) * mul); addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 140;
      try { SFX.coinWin(); } catch (e) {}
      floatText('깊은 잠 +' + g.toFixed(1), 0.5, 0.34);
    } else {
      S.goodN++;
      g = actGain(2.6 * mul); addGauge(g, true);
      if (S.mode !== 'playing') return;
      S.score += 70;
      try { SFX.earn(); } catch (e) {}
      floatText('+' + g.toFixed(1), 0.5, 0.38);
    }
    updateMiniScore();
  }

  function snackTapAction() {
    noteInput();
    try { Slack3D.tapSnack(); } catch (e) {}
  }

  function updateTiming() {
    if (!E.tMark) return;
    var v = Math.sin(S.smashPh);
    var d = Math.abs(v);
    E.tMark.style.left = ((v + 1) / 2 * 100).toFixed(2) + '%';
    E.tMark.dataset.q = d < 0.12 ? 'perfect' : d < 0.46 ? 'good' : 'out';
    if (E.tLbl) {
      var lbl = d < 0.12 ? '🎯 PERFECT 존!' : d < 0.46 ? '성공 존 · 한 번 더' : '타이밍을 노려라';
      if (E.tLbl.textContent !== lbl) E.tLbl.textContent = lbl;
    }
  }

  /* 수요일 코인 단타 HUD (가격·수익률·포지션) */
  function syncCoinHud() {
    var on = S.mode === 'playing' && S.curMini === 'chart';
    if (E.coinHud) {
      E.coinHud.hidden = !on;
      if (on && E.monitor) {
        var wide = (E.monitor.clientWidth / Math.max(1, E.monitor.clientHeight)) > 1.55;
        E.coinHud.classList.toggle('wide', wide);
      }
    }
    if (!on) return;
    var st = null;
    try { st = Slack3D.coinState(); } catch (e) {}
    if (!st) return;
    if (E.chPrice) E.chPrice.textContent = coinWon(st.price);
    var pct = st.pos ? (st.price / st.entry - 1) * 100 : 0;
    var hide = !!S.work;
    if (E.chRet) {
      E.chRet.textContent = hide ? '⏸ 위장'
        : st.pos ? (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%' : '지켜보기';
      E.chRet.className = 'ch-ret' + (st.pos && !hide ? (pct >= 1.2 ? ' tp' : pct >= 0 ? ' win' : ' lose') : '');
    }
    if (E.chTip) {
      var band = (st.band == null) ? 0.5 : st.band;
      var lock = S.t < S.tradeLockUntil;
      E.chTip.textContent = lock ? '⛔ 교환 정지 중… 0.9초 뒤 다시'
        : hide ? '⏸ 위장 중 · 차트/포지션 정지'
          : st.pos ? (pct >= 1.0 ? '🎯 대박 존! 지금 [💸 팔기]' : '시세 상승 중 · 대박 존에서 [💸 팔기]')
            : band <= 0.32 ? '🟢 바닥권 · 지금 [🛒 사기] 유리'
              : band >= 0.72 ? '🔴 고점권 · 사기는 참고 눌러 내려오길'
                : '⏳ 지켜보기 · 반등할 때 [🛒 사기]';
    }
    if (E.miniScore) E.miniScore.textContent = st.pos ? '보유' : '지켜보기';
  }

  function updateHint() {
    var h, cls = '';
    if (S.locked > 0) { h = '🍗 간식 먹는 중… 이 1.5초엔 위장도 못 한다!'; cls = 'hot'; }
    else if (S.phase === 'warn' || S.phase === 'feint') {
      if (!S.work) { h = '지금이다! 「공부하는 척!」을 꾹 누르세요'; cls = 'hot'; }
      else if (S.acting < 55) { h = '척도가 부족해! 조금만 더 버텨…'; cls = 'hot'; }
      else { h = '좋아, 그대로 버텨… 샤프 소리만 들리게'; cls = 'good'; }
    } else if (S.work) { h = '샤프 소리로 위장 중 · 손 떼면 바로 딴짓 복귀'; cls = 'good'; }
    else if (S.curMini === 'chart') { h = '아래 [🛒 사기] → 대박 존에서 [💸 팔기] · 박자에 맞춰!'; cls = 'hot'; }
    else if (S.curMini === 'video') { h = '카드 안내대로 ⬆ / ⬇ / ➡ / ⬅ (W/S/A/D) · 숙제 메시지는 참기'; cls = 'hot'; }
    else if (S.curMini === 'jump') { h = '공책·우유가 오면 타이밍 점프! 공중 코인을 노려'; cls = 'hot'; }
    else if (S.curMini === 'chat') { h = '초록·파랑 카드만 눌러 답장! 빨강(지시)은 무시'; cls = 'hot'; }
    else if (S.curMini === 'shop') { h = '황금 존에 타이밍 바가 오면 탭! 정중앙 = 크리티컬'; cls = 'hot'; }
    else if (S.curMini === 'nap') { h = '숨결 고리가 안쪽 원에 겹칠 때 탭! 아무 때나 누르면 코골이'; cls = 'hot'; }
    else if (S.curMini === 'snack') { h = '노란 집기 존에 간식이 오면 탭! 숙제장·선생님 물컵은 금지'; cls = 'hot'; }
    else if (S.curMini === 'toon') { h = '컷이 노란 읽기 창에 오면 탭! 명장면은 꼭, 광고·메일 컷은 금지'; cls = 'hot'; }
    else if (S.curMini === 'fish') { h = '찌가 쑥 들어가는 순간 탭! 까딱은 가짜, 숙제 봉투는 참기'; cls = 'hot'; }
    else if (cfgSat()) { h = '주말 올스타전 · 탭으로 딴짓 (10초마다 교체)'; }
    else if (S.left <= 10) { h = '하교까지 ' + Math.ceil(S.left) + '초! 게이지를 채워!'; cls = 'hot'; }
    else { h = '박자에 맞춰 탭하면 보너스 · 광클릭하면 들킨다'; }
    if (h !== S.lastHint) {
      S.lastHint = h;
      E.hint.textContent = h;
      E.hint.className = 'hint ' + cls;
    }
  }

  var toastT = 0;
  function toast(text, ms) {
    E.toast.textContent = text;
    E.toast.hidden = false;
    E.toast.style.animation = 'none';
    void E.toast.offsetWidth;
    E.toast.style.animation = '';
    clearTimeout(toastT);
    toastT = setTimeout(function () { E.toast.hidden = true; }, ms || 1600);
  }

  /* ---------------- ① 성적표 · ② 도발 · ③ 챌린지 · ④ 칭호 ---------------- */
  function noteReaction() {
    if (!S.warnNeedReact || S.phase !== 'warn') return;
    var dt = S.t - S.warnSeenAt;
    S.warnNeedReact = false;
    if (dt >= 0 && dt <= 0.2 && window.VIRAL) VIRAL.TITLES.note('react', dt);
  }

  function updateVsStrip() {
    if (!E.vsStrip) return;
    if (!window.VIRAL || !VIRAL.VS || S.mode !== 'playing') { E.vsStrip.hidden = true; return; }
    E.vsStrip.hidden = false;
    var t = VIRAL.VS.score;
    var line = '🔥 ' + VIRAL.VS.name + ' 님의 도발 · 목표 ' + t.toLocaleString('ko-KR') + '점';
    if (E.vsText && E.vsText.textContent !== line) E.vsText.textContent = line;
    var prog = S.score.toLocaleString('ko-KR') + ' / ' + t.toLocaleString('ko-KR');
    if (E.vsProg && E.vsProg.textContent !== prog) E.vsProg.textContent = prog;
    E.vsStrip.classList.toggle('hit', S.score > t);
  }

  /* ② 도발 목표 첫 돌파 */
  function vsBeaten() {
    if (!window.VIRAL || !VIRAL.VS) return;
    S.vsHit = true;
    VIRAL.TITLES.note('dare');
    try { SFX.earn(); } catch (e) {}
    flash('rgba(255,210,74,.3)', 300);
    var gap = S.score - VIRAL.VS.score;
    toast('🥊 도발 격파! ' + VIRAL.VS.name + ' 님의 목표를 넘었다 (+' + gap.toLocaleString('ko-KR') + ')', 2600);
    var b = document.createElement('div');
    b.className = 'vs-win';
    b.textContent = '🔥 도발 격파 +' + gap.toLocaleString('ko-KR');
    E.app.appendChild(b);
    setTimeout(function () { b.classList.add('out'); }, 2300);
    setTimeout(function () { if (b.parentNode) b.remove(); }, 2800);
    updateVsStrip();
  }

  function vsResultRow(score) {
    if (!window.VIRAL || !VIRAL.VS) return '';
    var t = VIRAL.VS.score, win = score > t;
    return '<div class="vs-result ' + (win ? 'win' : 'lose') + '">' +
      (win ? '🥊 도발 격파! ' + esc(VIRAL.VS.name) + ' 님의 목표를 +' + (score - t).toLocaleString('ko-KR') + '점으로 넘었다'
        : '🥊 도발 실패 · 목표까지 ' + (t - score).toLocaleString('ko-KR') + '점 남았다') +
      '</div>';
  }

  /* ③ 오늘의 챌린지 결과 기록 */
  function challengeResult(cleared) {
    if (!S.challenge || !window.VIRAL) return '';
    if (!S.dailyRec) {
      S.dailyRec = VIRAL.DAILY.record(S.score, S.challenge.date, S.challenge.stage);
      if (cleared) VIRAL.TITLES.note('challenge');
    }
    var r = S.dailyRec;
    return '<div class="vs-result ' + (cleared ? 'win' : 'lose') + '">' +
      '📅 오늘의 챌린지 · 오늘 최고 ' + r.best.toLocaleString('ko-KR') + '점' +
      (r.isNew ? ' · 🎉 신기록!' : ' · 최고까지 ' + Math.max(0, r.best - S.score).toLocaleString('ko-KR') + '점') +
      '</div>';
  }

  /* 칭호 해금 배지 — 오버레이·모달 위에서도 보이게 */
  function unlockBanner(t) {
    if (!t || !E.app) return;
    if (S.mode === 'cut') return;
    var d = document.createElement('div');
    d.className = 'title-unlock';
    d.innerHTML = '<span>🎖️ 칭호 해금</span><b>' + t.icon + ' ' + t.name + '</b>';
    E.app.appendChild(d);
    setTimeout(function () { d.classList.add('out'); }, 2100);
    setTimeout(function () { if (d.parentNode) d.remove(); }, 2600);
  }

  /* ① 성적표 데이터 */
  function cardInfo(kind) {
    var st = S.stats || {};
    var t = (window.VIRAL && VIRAL.TITLES.best()) || null;
    var weekend = !!(S.cfg && S.cfg.id === 'sat');
    var status = kind === 'clear' ? (weekend ? '토요일 보충수업 하교' : '하교 성공')
      : kind === 'timeout' ? (weekend ? '보충수업 방과후' : '방과후')
        : (weekend ? '보충수업 발각' : '발각');
    return {
      kind: kind,
      name: window.VIRAL ? VIRAL.myName() : '김학생',
      rank: window.SHOP ? SHOP.rank().name : '전학생',
      title: t ? t.icon + ' ' + t.name : '아직 없음',
      score: S.score,
      gauge: st.gauge != null ? st.gauge : Math.round(S.gauge),
      combo: st.combo != null ? st.combo : S.bestCombo,
      day: S.cfg.day,
      status: status,
      date: window.VIRAL ? VIRAL.todayLabel() : '',
      serial: String(S.stage + 1).padStart(3, '0'),
      vs: (window.VIRAL && VIRAL.VS) ? {
        win: S.score > VIRAL.VS.score,
        target: VIRAL.VS.score,
        margin: Math.max(0, S.score - VIRAL.VS.score)
      } : null
    };
  }
  function openCard(kind) { if (window.VIRAL) VIRAL.openCard(cardInfo(kind)); }

  /* ---------------- 별자국 포트 — 한 판 결과 알림 ----------------
     결과 화면(발각·방과후·하교)이 뜰 때 한 번씩 부른다. 별자국 OfficeHideGame 이 받아
     completeArcade(별가루·단계·저장)로 넘긴다. 원작 화면·점수·흐름은 그대로다. */
  function portResult(kind) {
    var outcome = kind === 'clear' ? 'clear' : kind === 'timeout' ? 'overtime' : 'caught';
    var payload = {
      outcome: outcome,
      score: Math.max(0, Math.round(S.score - S.baseScore)),
      combo: S.bestCombo,
      taps: S.taps,
      passes: S.passes,
      checks: S.checks,
      gauge: Math.round(S.gauge),
      left: Math.max(0, Math.round(S.left * 10) / 10),
      stage: (S.cfg && S.cfg.id === 'sat') ? 5 : (S.stage + 1),
      day: S.cfg ? S.cfg.id : 'mon',
      saturday: !!(S.cfg && S.cfg.id === 'sat'),
      suspicion: Math.round(S.suspicion),
      excuseWin: !!(S.excuse && S.excuse.reason === 'pass') || !!(S.week && S.week.dayExcuse),
      clearBonus: 0,
      run: ++portRun
    };
    if (typeof window.__slackPortResult === 'function') {
      try { window.__slackPortResult(payload); } catch (e) {}
    }
    return payload;
  }

  /* ---------------- result screens ---------------- */
  function showCaughtScreen() {
    S.mode = 'caught';
    var st = S.stats;
    noteWeek('caught');
    bgmStop();
    award(st, false);
    var cutShot = '';
    try { cutShot = Slack3D.snapshot(); Slack3D.setActive(false); } catch (err) {}
    var ex = S.excuse;
    var exRow = '';
    if (ex && ex.reason === 'wrong') {
      exRow = '<div class="cut-excuse"><b>선택한 변명</b><q>' + esc(ex.choice) + '</q><small>' + esc(ex.said) + '</small></div>';
    } else if (ex && ex.reason === 'timeout') {
      exRow = '<div class="cut-excuse"><b>변명</b><q>3.0초 동안 아무 말도 못 했다</q><small>' + esc(ex.said) + '</small></div>';
    } else if (ex && ex.reason === 'used') {
      exRow = '<div class="cut-excuse"><b>변명 찬스</b><q>이 판엔 이미 썼다</q><small>같은 변명은 두 번 통하지 않는다</small></div>';
    }
    var head = (ex && ex.reason === 'timeout') ? '김학생… 3초 다 갔네?'
      : (ex && ex.reason === 'wrong') ? '김학생… 그게 변명이야?!'
        : '김학생… 지금 그게 뭐야?!';
    overlay(
      '<div class="ov-inner">' +
        (cutShot ? '<img class="cut-shot" src="' + cutShot + '" alt="발각 순간 3D 컷">' : '<div class="cut-emoji">👩‍🏫</div>') +
        '<span class="cut-stamp">발각!</span>' +
        '<h2 class="cut-title">' + head + '</h2>' +
        '<p class="cut-line">' + (st ? '딴짓 ' + st.gauge + '%에서 태블릿이 그대로 노출됐다. 선생님 표정이 굳었다.' : '') + '</p>' +
        exRow +
        statsRow(st, '발각') +
        challengeResult(false) +
        vsResultRow(S.score) +
        rewardRow() +
        '<div class="ov-actions">' +
          '<button class="cta ghost report-btn" id="cardBtn" type="button">📸 성적표 공유</button>' +
          '<button class="cta" id="retryBtn" type="button">다시 하기</button>' +
          '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>' +
        '</div>' +
      '</div>'
    );
    $('cardBtn').addEventListener('click', function () { SFX.click(); openCard('caught'); });
    $('retryBtn').addEventListener('click', function () { SFX.click(); enterStage(S.stage, S.baseScore); });
    $('homeBtn').addEventListener('click', function () { SFX.click(); hardExit(); });
    portResult('caught');
  }

  function showTimeoutScreen() {
    var st = S.stats;
    noteWeek('overtime');
    award(st, false);
    if (window.Slack3D) Slack3D.setActive(false);
    var weekend = !!(S.cfg && S.cfg.id === 'sat');
    overlay(
      '<div class="ov-inner">' +
        '<div class="cut-emoji">🌙</div>' +
        '<span class="cut-stamp yellow">방과후 당첨</span>' +
        '<h2 class="cut-title">' + (weekend ? '토요일 보충수업 · 해도 지고, 하교도 지고' : '16:00 · 해도 지고, 하교도 지고') + '</h2>' +
        '<p class="cut-line">공부하는 척만 하다간 하교는 없다. 딴짓은 해야 늘어난다.</p>' +
        statsRow(st, '남은 시간') +
        challengeResult(false) +
        vsResultRow(S.score) +
        rewardRow() +
        '<div class="ov-actions">' +
          '<button class="cta ghost report-btn" id="cardBtn" type="button">📸 성적표 공유</button>' +
          '<button class="cta" id="retryBtn" type="button">다시 하기</button>' +
          '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>' +
        '</div>' +
      '</div>'
    );
    $('cardBtn').addEventListener('click', function () { SFX.click(); openCard('timeout'); });
    $('retryBtn').addEventListener('click', function () { SFX.click(); enterStage(S.stage, S.baseScore); });
    $('homeBtn').addEventListener('click', function () { SFX.click(); hardExit(); });
    portResult('timeout');
  }

  function statsRow(st, mode) {
    if (!st) return '';
    if (mode === '발각') {
      return '<div class="cut-stats">' +
        '<div><b>' + st.gauge + '%</b><small>딴짓 게이지</small></div>' +
        '<div><b>' + st.combo + '</b><small>최고 콤보</small></div>' +
        '<div><b>' + st.left + '초</b><small>남은 시간</small></div>' +
      '</div>';
    }
    return '<div class="cut-stats">' +
      '<div><b>' + st.gauge + '%</b><small>딴짓 게이지</small></div>' +
      '<div><b>' + st.checks + '회</b><small>점검 통과</small></div>' +
      '<div><b>' + st.combo + '</b><small>최고 콤보</small></div>' +
    '</div>';
  }

  function showClearScreen() {
    var st = S.stats;
    award(st, true);
    if (window.SHOP) SHOP.noteBest(S.score);
    if (window.Slack3D) { Slack3D.setActive(false); Slack3D.setMiniActive(false); }
    var isDaily = !!S.challenge;
    var next = S.stage + 1;
    var last = next >= STAGES.length;
    var weekend = !!(S.cfg && S.cfg.id === 'sat');
    var head = weekend ? '토요일 16:00 · 보충수업 클리어'
      : last ? '16:00 · 교실 탈출' : S.cfg.day + ' 16:00 · 교실 탈출';
    var sub = weekend ? '토요일 보충수업까지 버텼다. 내일은 진짜 주말이다.'
      : '가방은 이미 쌌다. 복도로 조용히… 내일 또 온다.';
    if (isDaily) {
      head = '오늘의 챌린지 · ' + S.cfg.day + ' 클리어';
      sub = '같은 날 모두가 같은 순찰을 겪었다. 오늘의 기록을 남겨라.';
    }
    var acts = '<button class="cta ghost report-btn" id="cardBtn" type="button">📸 성적표 공유</button>';
    if (isDaily) {
      acts += '<button class="cta" id="dailyAgain" type="button">오늘의 챌린지 다시</button>' +
        '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>';
    } else if (weekend) {
      acts += '<button class="cta" id="endBtn" type="button">🏆 주말 엔딩 보기</button>' +
        '<button class="cta ghost" id="retryBtn" type="button">이 날 다시 하기</button>' +
        '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>';
    } else if (last) {
      acts += '<button class="cta" id="endBtn" type="button">🌇 주간 엔딩 보기</button>' +
        '<button class="cta ghost" id="retryBtn" type="button">이 날 다시 하기</button>' +
        '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>';
    } else {
      acts += '<button class="cta" id="nextBtn" type="button">다음 날: ' + STAGES[next].day + (STAGES[next].id === 'sat' ? ' 보충수업' : '') + ' →</button>' +
        (S.cfg.id === 'fri' ? '<button class="cta ghost" id="endBtn" type="button">🌇 주간 엔딩 보기</button>' : '') +
        '<button class="cta ghost" id="retryBtn" type="button">이 날 다시 하기</button>' +
        '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>';
    }
    overlay(
      '<div class="ov-inner">' +
        '<div class="cut-emoji">' + (weekend ? '🌞' : '🏃‍♂️') + '</div>' +
        '<span class="cut-stamp green">' + (weekend ? '주말 탈출' : '하교 성공') + '</span>' +
        '<h2 class="cut-title">' + head + '</h2>' +
        '<p class="cut-line">' + sub + '</p>' +
        '<div class="cut-stats">' +
          '<div><b>' + Math.round(S.gauge) + '%</b><small>딴짓 게이지</small></div>' +
          '<div><b>' + st.combo + '</b><small>최고 콤보</small></div>' +
          '<div><b>' + st.left + '초</b><small>남은 시간</small></div>' +
        '</div>' +
        (weekend ? '<div class="sat-bonus">💰 토요일 보충수업 보너스 · 용돈 코인 <b>2배</b></div>' : '') +
        challengeResult(true) +
        vsResultRow(S.score) +
        rewardRow() +
        '<div class="ov-actions">' + acts + '</div>' +
      '</div>'
    );
    $('cardBtn').addEventListener('click', function () { SFX.click(); openCard('clear'); });
    if (isDaily) {
      $('dailyAgain').addEventListener('click', function () { SFX.click(); startChallenge(); });
      $('homeBtn').addEventListener('click', function () { SFX.click(); hardExit(); });
    } else {
      if (weekend || last) $('endBtn').addEventListener('click', function () { SFX.click(); showEnding(weekend ? 'weekend' : 'week'); });
      if (!weekend && !last) {
        $('nextBtn').addEventListener('click', function () { SFX.click(); enterStage(next, S.score); });
        var fx = $('endBtn');
        if (fx) fx.addEventListener('click', function () { SFX.click(); showEnding('week'); });
      }
      $('retryBtn').addEventListener('click', function () { SFX.click(); beforeRetry(); enterStage(S.stage, S.baseScore); });
      $('homeBtn').addEventListener('click', function () { SFX.click(); hardExit(); });
    }
    portResult('clear');
  }

  function beforeRetry() {
    if (window.Slack3D) { Slack3D.setFrozen(false); }
    S.rewarded = null;
  }

  /* ---------------- 일주일 이야기 · 엔딩 분기 ---------------- */
  var ENDINGS = {
    legend: {
      emoji: '🏆', tone: 'yellow', stamp: '하교의 전설',
      title: '한 번도 안 들켰다.<br>학교에 전설이 생겼다.',
      line: '잼선생님: “학생… 공부는 대체 언제 한 건가?”<br>잼교장선생님: “그런데 성적은 왜 이렇게 좋지…?”',
      cine: [{ who: 'jambujang', line: '“…일주일 내내 4시 정각. 단 한 번도 못 잡았어.”' },
             { who: 'jamintern', line: '짝꿍, 나 이제 학교에서 전설이래!' }],
      hint: '한 주 동안 발각·방과후·변명 없이 하교'
    },
    truce: {
      emoji: '🎣', tone: 'green', stamp: '선생님과 화해',
      title: '알고 보니 선생님도<br>몰래 낚시 영상을 보고 있었다.',
      line: '잼선생님: “…이건 우리 둘만 아는 거다.”<br>잼전학생: “네! 내일도 4시에 같이 나가요.”',
      cine: [{ who: 'jambujang', line: '“그 변명들… 사실 다 알고 있었어. 나도 그랬거든.”' },
             { who: 'jamintern', line: '선생님 태블릿에… 낚시 영상이요?!' }],
      hint: '한 주에 변명 찬스를 두 번 넘게 성공'
    },
    report: {
      emoji: '📚', tone: 'red', stamp: '반성문 콜렉터',
      title: '하교는 했다.<br>반성문도 한 뭉치 쌓였다.',
      line: '잼선생님: “생활기록부에 이거 다 붙여 둘게.”<br>잼전학생: “그래도… 금요일엔 4시에 나왔잖아요?”',
      cine: [{ who: 'jambujang', line: '“반성문만 몇 장째인지 아나? 두께가 교과서보다 두껍네.”' },
             { who: 'jamintern', line: '그래도 금요일엔… 하교 성공이에요!' }],
      hint: '한 주에 발각·방과후을 네 번 넘게 겪고도 금요일 하교'
    },
    normal: {
      emoji: '🌇', tone: 'yellow', stamp: '5일 연속 하교',
      title: '주말이 왔다.<br>이번 주도 살아남았다.',
      line: '잼선생님: “…하교? 나 때는 말이야…”<br>잼전학생: “짝꿍 진짜 하교했어?!”',
      cine: [{ who: 'jambujang', line: '“…진짜 4시에 가는 사람이 있네.”' },
             { who: 'jamintern', line: '짝꿍, 나 진짜 4시에 하교해!' }],
      hint: '월~금을 모두 하교'
    },
    weekend: {
      emoji: '🌞', tone: 'yellow', stamp: '6일 보충수업 생존',
      title: '토요일 보충수업까지 끝냈다.<br>이제 진짜 주말이다.',
      line: '잼선생님: “토요일에도 학교는 돌아가야지…”<br>잼전학생: “짝꿍, 주말엔 진짜 쉬어!”',
      cine: [{ who: 'jambujang', line: '“…토요일까지 버텼다고?”' },
             { who: 'jamintern', line: '토요일 보충수업까지 살아남았어요! 이제 진짜 하교!' }],
      hint: '토요일 보충수업까지 클리어'
    }
  };
  var ENDING_ORDER = ['normal', 'legend', 'truce', 'report', 'weekend'];
  var ENDING_KEY = 'slackOff.endings.v1';

  function newWeek() {
    S.week = { caught: 0, overtime: 0, excuse: 0, clean: 0, tries: {}, last: null, shown: null, dayExcuse: false };
  }
  function noteWeek(kind) {
    var w = S.week;
    if (!w || S.challenge) return;
    if (kind === 'caught') w.caught++;
    else if (kind === 'overtime') w.overtime++;
    else if (kind === 'clean' && (w.tries[S.stage] || 0) <= 1) w.clean++;
    w.last = kind;
  }
  /* 전날(또는 방금 전 판)의 일이 다음 등교 첫 대사로 이어집니다. */
  var AFTERMATH = {
    clean: { who: 'jambujang', line: '어제 4시 정각에 사라졌다며? 오늘은 내가 지켜본다.' },
    excuse: { who: 'jambujang', line: '어제 그 변명… 아직도 곱씹는 중이야. 오늘은 안 속는다.' },
    caught: { who: 'jambujang', line: '반성문은 잘 받았다. 오늘은 정신 차리고 일하겠지?' },
    overtime: { who: 'jamdaeri', line: '어제 방과후에 남았지? 오늘은 꼭 4시에 나가자. 내가 망봐 줄게.' }
  };
  function aftermathLine() {
    var w = S.week;
    if (!w || S.challenge || !w.last) return null;
    return AFTERMATH[w.last] || null;
  }
  function aftermathRow() {
    var a = aftermathLine();
    if (!a) return '';
    var who = a.who === 'jamdaeri' ? '잼짝꿍' : '잼선생님';
    return '<div class="aftermath"><b>어제의 여파</b><span>' + who + ': “' + esc(a.line) + '”</span></div>';
  }
  function weekEnding() {
    var w = S.week;
    if (!w) return 'normal';
    var bad = w.caught + w.overtime;
    if (bad === 0 && w.excuse === 0 && w.clean >= 5) return 'legend';
    if (bad >= 4) return 'report';
    if (w.excuse >= 2) return 'truce';
    return 'normal';
  }
  function endingsSeen() {
    try {
      var v = JSON.parse(localStorage.getItem(ENDING_KEY) || '[]');
      return Array.isArray(v) ? v.filter(function (k) { return !!ENDINGS[k]; }) : [];
    } catch (e) { return []; }
  }
  function unlockEnding(kind) {
    var seen = endingsSeen();
    S.endNew = seen.indexOf(kind) < 0;
    if (!S.endNew) return;
    seen.push(kind);
    try { localStorage.setItem(ENDING_KEY, JSON.stringify(seen)); } catch (e) {}
  }
  function weekSummaryRow() {
    var w = S.week;
    if (!w || S.endKind === 'weekend') return '';
    return '<div class="week-sum">' +
      '<div><b>' + w.clean + '일</b><small>한 번에 하교</small></div>' +
      '<div><b>' + w.excuse + '번</b><small>변명 성공</small></div>' +
      '<div><b>' + (w.caught + w.overtime) + '번</b><small>발각·방과후</small></div>' +
    '</div>';
  }
  function endingBookRow() {
    var seen = endingsSeen();
    var cells = ENDING_ORDER.map(function (k) {
      var on = seen.indexOf(k) >= 0;
      return '<div class="eb-cell' + (on ? ' on' : '') + (k === S.endKind ? ' now' : '') + '">' +
        '<b>' + (on ? ENDINGS[k].stamp : '???') + '</b>' +
        '<small>' + (on ? '' : ENDINGS[k].hint) + '</small></div>';
    }).join('');
    return '<div class="ending-book"><div class="eb-head">' + (S.endNew ? '<em>새 엔딩!</em> ' : '') +
      '엔딩 도감 ' + seen.length + ' / ' + ENDING_ORDER.length + '</div><div class="eb-grid">' + cells + '</div></div>';
  }

  /* ---------------- 진짜 엔딩 컷신 (실시간 3D 회전·줌아웃 + 잼전학생 하교) ---------------- */
  function showEnding(kind) {
    kind = kind || ((S.cfg && S.cfg.id === 'sat') ? 'weekend' : 'week');
    S.endKind = kind === 'weekend' ? 'weekend' : weekEnding();
    unlockEnding(S.endKind);
    var EN = ENDINGS[S.endKind];
    S.mode = 'cut';
    bgmStop();
    if (window.VIRAL) VIRAL.TITLES.note(kind === 'weekend' ? 'weekend' : 'ending');
    try {
      Slack3D.begin(['jambujang', 'jamsajang']);
      Slack3D.setActive(true);
      Slack3D.setMiniActive(false);
    } catch (e) {}
    if (!cineStart('end', S.cfg, 5.2)) { showEndingScreen(kind); return; }
    var lines = EN.cine;
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearCutTimer();
      cineClose();
      showEndingScreen(kind);
    }
    S.cutSkip = finish;
    var t = [];
    t.push(setTimeout(function () { if (!finished && !S.cineHoldOn) cineSpeak(lines[0].who, lines[0].line); }, 420));
    t.push(setTimeout(function () { if (!finished && !S.cineHoldOn) cineSpeak(lines[1].who, lines[1].line); }, 2620));
    t.push(setTimeout(function () { if (!finished && !S.cineHoldOn) finish(); }, 5380));
    S.cutTimer = t;
    cineAnchorLoop();
    cineTick(finish);
    var skip = $('cineSkip3d');
    if (skip) skip.onclick = function (e) { e.preventDefault(); e.stopPropagation(); finish(); };
    E.cine3d.onclick = function () { finish(); };
    try { SFX.ending(); } catch (e) {}
  }

  function endingRows() {
    /* 같은 요일을 다시 해도 한 줄로만 남긴다 */
    var seen = {}, list = [];
    for (var i = 0; i < runLog.length; i++) {
      var r = runLog[i], k = r.id || r.day;
      if (seen[k] != null) { list[seen[k]] = r; continue; }
      seen[k] = list.length;
      list.push(r);
    }
    return list;
  }
  function endingRowHTML() {
    return endingRows().map(function (r) {
      return '<div class="ov-stage"><span class="d">' + r.day + '</span><span class="n">딴짓 ' + r.gauge + '% · 콤보 ' + r.combo + '</span><span class="p">' + r.score + '점</span></div>';
    }).join('');
  }

  function showEndingScreen(kind) {
    S.mode = 'ending';
    var weekend = kind === 'weekend';
    var EN = ENDINGS[S.endKind || (weekend ? 'weekend' : 'normal')];
    var rowsData = endingRows();
    var days = rowsData.length || (weekend ? 6 : 5);
    var total = S.score;
    var avg = total / Math.max(1, days);
    var rank = avg >= 840 ? 'S' : avg >= 640 ? 'A' : avg >= 440 ? 'B' : 'C';
    var coins = window.SHOP ? SHOP.status().totalCoins : 0;
    overlay(
      '<div class="ov-inner ending">' +
        '<div class="cut-emoji">' + EN.emoji + '</div>' +
        '<span class="cut-stamp ' + EN.tone + '">' + EN.stamp + '</span>' +
        '<h2 class="cut-title">' + EN.title + '</h2>' +
        '<p class="cut-line">' + EN.line + '</p>' +
        weekSummaryRow() +
        '<div class="ov-stage-list">' + endingRowHTML() + '</div>' +
        '<div class="cut-stats">' +
          '<div><b>' + rank + '</b><small>등급</small></div>' +
          '<div><b>' + total.toLocaleString('ko-KR') + '</b><small>총점</small></div>' +
          '<div><b>' + bestComboRun() + '</b><small>최고 콤보</small></div>' +
        '</div>' +
        '<div class="ending-sum">' +
          '<div><b>' + (window.SHOP ? SHOP.rank().emoji + ' ' + SHOP.rank().name : '전학생') + '</b><small>최종 레벨</small></div>' +
          '<div><b>₩ ' + coins.toLocaleString('ko-KR') + '</b><small>총 용돈 코인</small></div>' +
          '<div><b>' + days + '일</b><small>생존 기록</small></div>' +
        '</div>' +
        endingBookRow() +
        '<div class="ov-actions">' +
          '<button class="cta ghost report-btn" id="cardBtn" type="button">📸 성적표 공유</button>' +
          '<button class="cta ghost" id="homeBtn" type="button">🏠 메뉴로 돌아가기</button>' +
          '<button class="cta" id="againBtn" type="button">다시 도전</button>' +
        '</div>' +
      '</div>'
    );
    $('cardBtn').addEventListener('click', function () { SFX.click(); openCard('clear'); });
    $('homeBtn').addEventListener('click', function () { SFX.click(); hardExit(); });
    $('againBtn').addEventListener('click', function () { SFX.click(); startRun(); });
  }
  function bestComboRun() {
    var b = 0;
    for (var i = 0; i < runLog.length; i++) b = Math.max(b, runLog[i].combo);
    return b;
  }

  /* ---------------- 별자국 포트 브리지 (js/port-bridge.js 가 읽는다) ---------------- */
  window.SlackPort = {
    /* 별자국에서 고른 요일(0=월 … 5=토)로 바로 시작한다. 원작 타이틀을 건너뛰고 그날의 컷신 → 규칙 카드 → 등교! */
    startDay: function (i) {
      var idx = Math.max(0, Math.min(STAGES.length - 1, parseInt(i, 10) || 0));
      clearCutTimer();
      try { cineClose(); } catch (e) {}
      S.challenge = null; S.dailyRec = null; S.vsHit = false;
      S.score = 0; S.baseScore = 0; runLog = [];
      S.forceSlack = null;
      S.cutSeen = {};
      S.quitOpen = false; S.paused = false;
      newWeek();
      enterStage(idx, 0);
      return idx;
    },
    state: function () {
      return { mode: S.mode, stage: S.stage, day: S.cfg ? S.cfg.id : 'mon', sat: !!(S.cfg && S.cfg.id === 'sat'), paused: !!S.paused };
    },
    title: function () { showTitle(); }
  };

  /* ---------------- debug / test hook ---------------- */
  if (/[?&]debug=1(&|$)/.test(location.search)) window.__SLACK = {
    state: function () {
      return {
        mode: S.mode, stage: S.stage, day: S.cfg.day, gauge: S.gauge, left: S.left,
        combo: S.combo, work: S.work, holding: S.holding, acting: S.acting,
        phase: S.phase, score: S.score, suspicion: S.suspicion, locked: S.locked,
        checks: S.checks, passes: S.passes, taps: S.taps,
        curMini: S.curMini, paused: S.paused, quit: !!S.quitOpen, sat: S.satGameIn, t: +S.t.toFixed(2),
        swipes: S.swipes, answers: S.answers, perfect: S.perfectN
      };
    },
    tap: function () {
      var r = E.monitor.getBoundingClientRect();
      slackTap(r.width / 2, r.height / 2, r.left + r.width / 2, r.top + r.height / 2);
    },
    hold: startWork,
    release: endWork,
    warn: function (d) { beginWarn(d || 0.9, false); },
    check: function () { if (S.mode === 'playing') resolveCheck(); },
    catch: function () { caught(); },
    excuse: function () { return window.ExcuseChance ? ExcuseChance.status() : null; },
    pickExcuse: function (i) { return window.ExcuseChance ? ExcuseChance.pick(i) : false; },
    audio: function () { return { on: SFX.isOn(), bgm: SFX.bgm.status() }; },
    setGauge: function (v) { S.gauge = clamp(v, 0, 100); syncHUD(); if (S.gauge >= 100) winStage(); },
    grace: function (v) { S.grace = Math.max(0, Number(v) || 0); return S.grace; },
    win: function () { if (S.mode === 'playing') winStage(); },
    stage: function (i) { enterStage(i, 0); },
    /* 검증용: 그날 딴짓을 고정(nap/snack/…, null 이면 무작위) · 한 주 기록 · 엔딩 */
    forceMode: function (k) { S.forceSlack = k || null; },
    week: function () { return S.week ? JSON.parse(JSON.stringify(S.week)) : null; },
    newWeek: function () { newWeek(); runLog = []; S.score = 0; },
    ending: function (kind) { showEnding(kind || 'week'); return S.endKind; },
    napErr: function () { var P = napPeriod(); return { P: P, k: (S.napT % P) / P }; },
    fish: function () { try { return Slack3D.fishState(); } catch (e) { return null; } },
    toon: function () { try { return Slack3D.toonState(); } catch (e) { return null; } },
    snacks: function () { var m = Slack3D.mini(); return m && m.snacks ? m.snacks.map(function (x) { return [+x.position.x.toFixed(2), x.userData.k]; }) : []; },
    stageById: function (id) {
      for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i;
      return -1;
    },
    stages: function () { return STAGES.map(function (s) { return { id: s.id, day: s.day, name: s.name, secs: s.secs }; }); },
    /* 컷신·메뉴·스와이프·코인 */
    cut: function () { return { mode: S.mode, seen: Object.keys(S.cutSeen), open: !!S.cutSkip }; },
    skipCut: function () { if (S.cutSkip) S.cutSkip(); },
    resetCuts: function () { S.cutSeen = {}; return true; },
    menu: function () { requestMenu(); },
    menuForce: function () { hardExit(); },
    quitOpen: function () { return !!S.quitOpen; },
    swipe: function (d) { slackSwipe(d || 'up'); },
    coinTap: coinTapAction,
    /* 요일별 아케이드 검증용 */
    jump: function () { return window.Slack3D ? Slack3D.jumpState() : null; },
    chat: function () { return window.Slack3D ? Slack3D.chatState() : null; },
    chatTapAt: function (nx, ny) { return window.Slack3D ? Slack3D.tapChat(nx, ny) : null; },
    video: function () { return window.Slack3D ? Slack3D.videoState() : null; },
    mission: function () { return window.Slack3D ? Slack3D.mission() : null; },
    swipeDir: function (d) { return window.Slack3D ? Slack3D.swipeDir(d || 'up') : null; },
    timing: function () {
      return {
        ph: +S.smashPh.toFixed(3), sin: +Math.sin(S.smashPh).toFixed(3),
        cool: +S.smashCool.toFixed(2), hidden: E.timing ? E.timing.hidden : null,
        mark: E.tMark ? E.tMark.style.left : '', q: E.tMark ? E.tMark.dataset.q : ''
      };
    },
    setTiming: function (v) {
      var x = Math.max(-0.999, Math.min(0.999, Number(v) || 0));
      S.smashPh = Math.asin(x);
      return Math.sin(S.smashPh);
    },
    trade: function () {
      var st = null;
      try { st = Slack3D.coinState(); } catch (e) {}
      return {
        row: E.tradeRow ? !E.tradeRow.hidden : null,
        buyOn: E.buyBtn ? !E.buyBtn.disabled : null,
        sellOn: E.sellBtn ? !E.sellBtn.disabled : null,
        lock: +(Math.max(0, S.tradeLockUntil - S.t)).toFixed(2),
        good: S.tradeGood, bad: S.tradeBad,
        coin: st
      };
    },
    /* 밸런스 곡선·리듬·연출 검증용 */
    rhythm: function () {
      return {
        on: Math.abs(S.beatPhase - 0.5) <= BEAT_WIN, phase: +S.beatPhase.toFixed(3),
        streak: S.rhythmStreak, mul: +(1 + Math.min(0.3, S.rhythmStreak * 0.05)).toFixed(2),
        lock: +(Math.max(0, S.mashLockUntil - S.t)).toFixed(2), hits: S.beatHits, miss: S.beatMiss,
        period: +beatPeriod().toFixed(2)
      };
    },
    curve: function () {
      return STAGES.map(function (s) {
        return { id: s.id, day: s.day, secs: s.secs, warn: s.warn, gap: s.gap, gait: s.gait, gaze: s.gaze, gain: s.gain, double: s.double };
      });
    },
    fx: function () { return { cls: E.fx ? E.fx.className : '', stamp: E.fxStamp ? E.fxStamp.textContent : '' }; },
    setBeat: function (v) { S.beatPhase = Math.max(0, Math.min(0.999, Number(v) || 0)); S.beatOn = Math.abs(S.beatPhase - 0.5) <= BEAT_WIN; return S.beatOn; },
    videoForce: function (o) { try { Slack3D.mini().forceNext(o); } catch (e) {} return true; },
    videoForceNow: function (o) { try { Slack3D.mini().forceNow(o); } catch (e) {} return true; },
    lastSwipe: function () { return S.lastSwipe || null; },
    lastSwipeRaw: function () { return S.lastSwipeRaw || null; },
    actReset: function () { S.actAt = -9; S.emptyHintAt = -9; S.mashLockUntil = -9; return true; },
    videoCard: function () { try { var m = Slack3D.mini(); return (m && m.cards && m.cards[0]) ? { cap: m.cards[0].cap, out: m.cards[0].out } : null; } catch (e) { return null; } },
    mashBreak: mashBreak,
    tradeBuy: function () { coinTapAction('buy'); },
    tradeSell: function () { coinTapAction('sell'); },
    noise: function () {
      return { sus: +S.suspicion.toFixed(1), noiseT: +S.noiseT.toFixed(2), hits: S.tapLog.length, noisy: E.monitor.classList.contains('noisy') };
    },
    cineFreeze: function (k) { return window.Slack3D ? Slack3D.cineFreeze(k) : false; },
    cineHoldCut: function (on) { S.cineHoldOn = !!on; return S.cineHoldOn; },
    cineState: function () {
      var layer = $('cine3d');
      var bar = 0;
      try { var b0 = layer ? layer.querySelector('.cine-bar') : null; if (b0) bar = b0.getBoundingClientRect().height; } catch (e) {}
      var off = window.Slack3D ? Slack3D.office() : null;
      return {
        open: layer ? !layer.hidden : false,
        on: layer ? layer.classList.contains('on') : false,
        bar: Math.round(bar),
        mode: S.mode, cutOpen: !!S.cutSkip, who: S.cineWho,
        bub: E.cineBub ? { hidden: E.cineBub.hidden, left: E.cineBub.style.left, top: E.cineBub.style.top, text: E.cineBubText ? E.cineBubText.textContent : '' } : null,
        cam: (off && off.camera) ? { x: +off.camera.position.x.toFixed(2), y: +off.camera.position.y.toFixed(2), z: +off.camera.position.z.toFixed(2), fov: +off.camera.fov.toFixed(1) } : null,
        canvasIn: (off && off.host) ? off.host.id : '',
        active: off ? off.active : null,
        frames: off ? (off.frames || 0) : 0
      };
    },
    coin: function () { return Slack3D.coinState(); },
    coinDebug: function (o) { return Slack3D.coinDebug(o); },
    coinHud: function () {
      return {
        hidden: E.coinHud ? E.coinHud.hidden : null,
        price: E.chPrice ? E.chPrice.textContent : '',
        ret: E.chRet ? E.chRet.textContent : '',
        tip: E.chTip ? E.chTip.textContent : ''
      };
    },
    mini: function () { return { cur: S.curMini, label: E.miniLabel ? E.miniLabel.textContent : '' }; },
    satNext: cycleSatGame,
    endings: function (kind) { showEnding(kind); },
    endingScreen: function (kind) { showEndingScreen(kind || 'week'); },
    cine: function (kind) { return (window.Slack3D) ? Slack3D.cineShot(kind) : ''; },
    start: function () { startRun(); },
    go: beginPlay,
    skipTemptIn: function () { S.temptIn = 0; },
    takeTempt: takeTemptation,
    setLeft: function (v) { S.left = v; syncHUD(); },
    three: function () { return window.Slack3D ? Slack3D.status() : null; },
    /* ② 레벨업 · 상점 · 새 선생님 패턴 */
    shop: function () { return window.SHOP ? SHOP.status() : null; },
    openShop: function () {
      if (!window.SHOP) return false;
      SHOP.onClose = function () { if (S.mode === 'title') showTitle(); };
      SHOP.open(E.overlay);
      return SHOP.isOpen();
    },
    closeShop: function () { if (window.SHOP) SHOP.close(); },
    buy: function (id) { return window.SHOP ? SHOP.buy(id) : null; },
    coins: function (n, cleared) { return window.SHOP ? SHOP.earn(n || 0, !!cleared) : null; },
    shopReset: function () { return window.SHOP ? SHOP.reset() : null; },
    reward: function () { return S.rewarded; },
    claim: function (cleared) { return award(S.stats || snapshotStats('clear'), cleared !== false); },
    coffee: beginCoffee,
    stealth: function (d) { beginWarn(d || 1.6, false, 'stealth'); },
    rush: function (d) { beginWarn(d || 0.7, true, 'rush'); },
    reveal: revealStealth,
    boss: function () {
      return { phase: S.phase, mode: S.warnMode, blind: +S.warnBlind.toFixed(2), dur: +S.warnDur.toFixed(2), left: +S.warnLeft.toFixed(2), checker: S.checker };
    },
    tick: function (dt) {
      if (S.mode === 'playing') update(Math.max(0.001, Math.min(0.5, dt || 0.1)));
      return S.phase;
    },
    /* ① 성적표 · ② 도발 · ③ 오늘의 챌린지 · ④ 칭호 도감 */
    viral: function () {
      return window.VIRAL ? {
        vs: VIRAL.VS, daily: VIRAL.DAILY.info(), titles: VIRAL.TITLES.status(),
        modal: VIRAL.isModalOpen(), name: VIRAL.myName(), cardLen: (VIRAL.lastCard() || '').length
      } : null;
    },
    dailyInfo: function (d) { return window.VIRAL ? VIRAL.DAILY.info(d) : null; },
    daily: showChallenge,
    startDaily: function (d) { startChallenge(d); return S.challenge; },
    events: function () { return S.events.slice(); },
    openTitles: function () { if (window.VIRAL) VIRAL.openTitles(); return window.VIRAL ? VIRAL.TITLES.status() : null; },
    openDare: function (n) { if (window.VIRAL) VIRAL.openDare(n); },
    closeModal: function () { if (window.VIRAL) VIRAL.closeModal(); },
    card: function (kind) { openCard(kind || 'clear'); return window.VIRAL ? (VIRAL.lastCard() || '').length : 0; },
    note: function (ev, v) { return window.VIRAL ? VIRAL.TITLES.note(ev, v) : null; },
    setScore: function (v) { S.score = v; syncHUD(); },
    pause: function () { S.paused = true; },
    resume: function () { S.paused = false; },
    vsBreak: vsBeaten,
    pin: function (id) { return window.VIRAL ? VIRAL.TITLES.pin(id) : false; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
