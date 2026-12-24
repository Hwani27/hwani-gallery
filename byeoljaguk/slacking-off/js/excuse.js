/* ===== 선생님 몰래 딴짓하기 — 🚨 3초 변명 찬스 =====
   발각 순간, 게임오버 대신 3.0초 안에 변명을 고르는 구간.
   딴짓 모드(점프 / 메신저 / 카드 교환 / 숏폼 / 쇼핑 / 낮잠 / 간식 / 낚시 / 웹툰) × 선생님(잼선생님 / 잼교장선생님)마다
   밈 변명 세트를 두고, 매번 정답 1 + 웃긴 오답 2 를 섞어서 낸다. 스테이지당 1회. */
var EXCUSES = {
  jump: {
    jambujang: [
      { ok: '체육 시간 점프 연습입니다', wrong: ['몸풀기 운동 중이었습니다', '태블릿가 절로 떴습니다'], reaction: '점프로 준비물 확인한다고? 뭐, 요즘은 그렇다더라' },
      { ok: '체육 시간 동작 테스트 중입니다', wrong: ['점프는 수업의 기본입니다', '마우스가 미끄러졌습니다'], reaction: '테스트면 봐주지. 체육복은 입고 해' },
      { ok: '준비물 확인용 동작 검증입니다', wrong: ['선생님 따라 하는 중입니다', '이거 게임 아닙니다(아님)'], reaction: '동작 검증? 전학생이 열정이 넘치네' }
    ],
    jamsajang: [
      { ok: '학생 건강 증진 프로그램입니다', wrong: ['점프로 숙제 결심 중입니다', '화면이 제 발로 움직였습니다'], reaction: '건강? 학교 이미지에 좋군. 계속하게' },
      { ok: '과학 시간 아이디어 검증 중입니다', wrong: ['교장선생님 닮아서 뜁니다', '수업 준비 운동입니다'], reaction: '몸으로 검증? 열정은 인정하지' },
      { ok: '수업 게임화 리서치입니다', wrong: ['옆 반 벤치마킹입니다(게임)', '알 바 없어서 뛰었습니다'], reaction: '게임화? 요즘 유행이지. 발표하게' }
    ]
  },
  chart: {
    jambujang: [
      { ok: '카드 시세 조사 중입니다', wrong: ['카드로 용돈 불리는 중입니다', '차트가 저를 부릅니다'], reaction: '카드 가격? 그건 필요하지' },
      { ok: '성적 그래프 예측 중입니다', wrong: ['카드 시세 감상 중입니다', '손가락이 자동으로 눌렀습니다'], reaction: '예측? 내 수업 자료에 있던 건데' },
      { ok: '옆 반 카드 가격 점검입니다', wrong: ['차트로 사주 봤습니다', '그래프 색이 예뻐서요'], reaction: '옆 반? 그건 내 관심사지' }
    ],
    jamsajang: [
      { ok: '성적 그래프를 눈으로 검증 중입니다', wrong: ['카드 교환 계산 중입니다', '차트가 춤춰서요'], reaction: '눈으로 검증? 참 신기하군' },
      { ok: '카드 수요 지표 확인입니다', wrong: ['사주로 이번 달 봤습니다', '그래프 구경 중입니다'], reaction: '수요 지표? 내일 발표하게' },
      { ok: '한정판 카드 사례 분석입니다', wrong: ['교환 타이밍입니다', '차트 게임입니다(아님)'], reaction: '카드 사례? 좋아, 계속 보게' }
    ]
  },
  nap: {
    jambujang: [
      { ok: '눈 감고 발표 내용 구상 중이었습니다', wrong: ['꿈에서 숙제 검사받는 중이었습니다', '베개가 저를 당겼습니다'], reaction: '구상? 눈 감으면 잘 떠오르긴 하지' },
      { ok: '명상으로 집중력 충전 중입니다', wrong: ['코골이 연습 중입니다', '어젯밤 잠 보충입니다(진짜)'], reaction: '명상? 요즘 학교들도 그런다더라' },
      { ok: '태블릿 블루라이트 휴식 중입니다', wrong: ['책상이 너무 편해서요', '선생님 목소리가 자장가라서요'], reaction: '눈 건강? 그래, 1분만이다' }
    ],
    jamsajang: [
      { ok: '수면과 집중력 리서치 중입니다', wrong: ['교장선생님 꿈 꾸는 중입니다', '눈꺼풀이 숙제를 안 내 줍니다'], reaction: '수면과 집중력? 흥미롭군, 발표하게' },
      { ok: '아이디어 숙성 중입니다', wrong: ['잠깐 기절했습니다', '침 흘린 거 아닙니다'], reaction: '숙성? 좋은 걸로 부탁하네' },
      { ok: '파워 낮잠 15분 실험 중입니다', wrong: ['15시간 실험 중입니다', '그냥 졸렸습니다'], reaction: '파워 낮잠? 실리콘밸리식이군' }
    ]
  },
  snack: {
    jambujang: [
      { ok: '급식 메뉴 시식 중이었습니다', wrong: ['점심이 부족했습니다', '간식이 제 손에 붙었습니다'], reaction: '급식 메뉴? 나는 돈가스로 해 줘' },
      { ok: '급식실 간식 품질 점검입니다', wrong: ['선생님 간식인 줄 몰랐습니다', '배꼽시계가 울렸습니다'], reaction: '품질 점검? 그 젤리 맛있지' },
      { ok: '친구 선물 고르는 중입니다', wrong: ['다이어트는 내일부터입니다', '씹는 소리 아닙니다'], reaction: '선물? 내 것도 하나 골라 봐' }
    ],
    jamsajang: [
      { ok: '급식 만족도 조사입니다', wrong: ['교장선생님 과자인 줄 몰랐습니다', '혈당이 떨어졌습니다'], reaction: '복지 조사? 결과 기대하지' },
      { ok: '급식 맛 테스트 중입니다', wrong: ['그냥 배고팠습니다', '김밥이 굴러왔습니다'], reaction: '맛 테스트? 내 것도 남겨 두게' },
      { ok: '학급 간식 예산 검토 중입니다', wrong: ['예산 다 먹었습니다', '한 입만 먹었습니다(열 입)'], reaction: '예산 검토? 꼼꼼하군' }
    ]
  },
  toon: {
    jambujang: [
      { ok: '웹툰 원작 드라마 감상문 준비입니다', wrong: ['다음 화가 너무 궁금해서요', '손가락이 스크롤을 못 멈춥니다'], reaction: '감상문? 주인공이 누구지' },
      { ok: '수업용 만화 자료 조사입니다', wrong: ['주인공이 저랑 닮아서요', '명장면이라 어쩔 수 없었습니다'], reaction: '교육 자료? 쉬운 건 좋지' },
      { ok: '학생 공감 콘텐츠 리서치입니다', wrong: ['정주행 300화째입니다', '결말만 보려 했습니다'], reaction: '공감 콘텐츠? 요즘 애들 생각 좀 알아 와' }
    ],
    jamsajang: [
      { ok: '캐릭터 그리기 수행평가 준비입니다', wrong: ['교장선생님 닮은 악역 보는 중입니다', '무료 회차라서요'], reaction: 'IP 협업? 그건 큰 그림이군' },
      { ok: '교내 신문 만화 연재 기획입니다', wrong: ['댓글 읽는 중입니다', '쿠키 굽는 중입니다(웹툰)'], reaction: '교내 신문 연재? 내가 주인공이면 하지' },
      { ok: '스토리텔링 수업 사례 분석입니다', wrong: ['그냥 재밌어서요', '반전에 놀랐습니다'], reaction: '스토리텔링? 숙제로 정리해 오게' }
    ]
  },
  fish: {
    jambujang: [
      { ok: '현장학습 장소 사전 답사 영상입니다', wrong: ['물고기가 먼저 물었습니다', '찌가 저를 불렀습니다'], reaction: '현장학습? 낚시터면 나도 가지' },
      { ok: '과학 시간 물고기 관찰 중입니다', wrong: ['월척 인증하려던 참입니다', '손맛 연구 중입니다'], reaction: '관찰? 기록은 남겼나' },
      { ok: '인내심 교육 영상입니다', wrong: ['선생님 낚시 영상 따라 하기입니다', '고기가 안 물어서 답답했습니다'], reaction: '인내심? 그건 나한테 배워야지' }
    ],
    jamsajang: [
      { ok: '학교 동아리 활성화 기획 중입니다', wrong: ['교장선생님 배 타는 날 고르는 중입니다', '찌만 봤습니다(진짜)'], reaction: '동호회? 낚시회면 회장 시켜 주게' },
      { ok: '집중력 훈련 프로그램 검토입니다', wrong: ['잡은 물고기 이름 짓는 중입니다', '물멍이 공부에 좋답니다'], reaction: '집중력? 결과로 보여 주게' },
      { ok: '환경 수업 리서치입니다', wrong: ['방생 중이었습니다', '그냥 손맛입니다'], reaction: '환경 수업? 흥미롭군, 발표하게' }
    ]
  },
  chat: {
    jambujang: [
      { ok: '조별 과제 카톡 회신 중입니다', wrong: ['전 친구한테 차단당해습니다', '메신저가 저를 이겼습니다'], reaction: '조별 과제? 그럼 나한테도 보여 봐' },
      { ok: '학급 공지 전달 중입니다', wrong: ['단톡방이 너무 시끄러워서요', '제 손가락이 자동으로 눌렀습니다'], reaction: '공지? 그건 반장 일인데…' },
      { ok: '학급 일정 조율 메시지입니다', wrong: ['읽음 표시가 무서워서요', '이모지가 너무 귀여워서요'], reaction: '일정? 그건 내가 잡는 건데' }
    ],
    jamsajang: [
      { ok: '발표 순서를 조율 중입니다', wrong: ['교장선생님 말씀 기다리는 중입니다', '톡이 저를 부릅니다'], reaction: '일정? 그건 비서가 하지' },
      { ok: '조별 과제 기록 정리 중입니다', wrong: ['단톡방 구경 중입니다', '알림이 100개라서요'], reaction: '기록? 성실하군. 계속하게' },
      { ok: '메신저로 숙제를 독려 중입니다', wrong: ['하교 얘기 중입니다', '제가 채팅방 주인입니다'], reaction: '독려? 그건 내 말이지' }
    ]
  },
  video: {
    jambujang: [
      { ok: '수업 숏폼 자료 리서치입니다', wrong: ['고양이가 너무 귀여워서요', '알고리즘이 저를 붙잡았습니다'], reaction: '리서치? 그럼 숙제로 내놔' },
      { ok: '수업 영상 검수 중입니다', wrong: ['3초만 보려다 30분…', '다음 영상이 안 넘어갑니다'], reaction: '검수? 참 열정적이군' },
      { ok: '유튜브 수업 자료 확인 중입니다', wrong: ['학교 계정으로 구독 중입니다', '쇼츠가 수업을 방해합니다'], reaction: '자료? 그건 수업 시간에 보자' }
    ],
    jamsajang: [
      { ok: '숏폼 트렌드 분석 중입니다', wrong: ['교장선생님 영상 찾는 중입니다', '숏폼은 인생의 낙입니다'], reaction: '분석? 교장선생님도 배워야겠군' },
      { ok: '학교 홍보 영상 점검입니다', wrong: ['고양이 영상만 봤습니다', '제 손가락이 넘겼습니다'], reaction: '점검? 그 정도면 됐네' },
      { ok: '학교 홍보 영상 소재 수집입니다', wrong: ['웃긴 영상 저장 중입니다', '알고리즘이 저를 붙잡았습니다'], reaction: '소재? 그건 내가 고르지' }
    ]
  },
  shop: {
    jambujang: [
      { ok: '학급 비품 최저가 비교 중입니다', wrong: ['제 생일 선물 고르는 중입니다', '장바구니가 절로 채워집니다'], reaction: '비품? 반장 담당인데… 싸면 좋지' },
      { ok: '현장학습 장소 견적 내는 중입니다', wrong: ['할인 구경만 했습니다(3개 담음)', '쇼핑은 수업의 연장입니다'], reaction: '현장학습? 중요한 일정이지. 몇 명 기준인가' },
      { ok: '친구 선물 견적 맞추는 중입니다', wrong: ['제 지갑이 열렸습니다', '할인율이 너무 예뻐서요'], reaction: '친구 선물? 그건 내 일이 아닌데' }
    ],
    jamsajang: [
      { ok: '연말 친구 선물 리서치입니다', wrong: ['교장선생님 선물 고르는 중입니다', '할인은 인생의 낭만입니다'], reaction: '선물? 아끼는 모습 보기 좋군' },
      { ok: '학용품 가격 비교로 용돈 절약 중입니다', wrong: ['제 쇼핑몰 적립금 확인입니다', '장바구니 정리 중입니다'], reaction: '용돈 절약? 그 정신이면 충분해' },
      { ok: '선생님 간식 준비 중입니다', wrong: ['충동구매 참는 연습입니다', '세일이 수업을 방해합니다'], reaction: '간식? 내 취향도 물어봐야지' }
    ]
  }
};

var EXCUSE_FAIL_LINES = {
  jambujang: {
    wrong: ['그게 변명이야? 반성문 써.', '지금 나한테 장난치는 건가.', '좋아, 그 변명은 교무실에서 들어보자.'],
    timeout: ['3초 다 갔네. 말문이 막혔나? 반성문 써.', '시간 끌기는 통하지 않네. 앉아.', '침묵이 답인가? 그럼 방과후로 답하지.']
  },
  jamsajang: {
    wrong: ['변명이 아니라 자백이군. 반성문.', '교장선생님 앞에서 그 말을 하는 건가.', '흥미롭군. 방과후에 남아서 다시 생각해 보게.'],
    timeout: ['3초 동안 침묵? 그 침묵이 답이군.', '말이 없으면 반성문으로 쓰지.', '교장선생님을 기다리게 한 값은 방과후야.']
  }
};

var ExcuseChance = (function () {
  'use strict';

  var DUR = 3.0;
  var used = false, open = false, phase = 'idle';
  var left = 0, t0 = 0, raf = 0, tickN = 0;
  var opts = [], answer = -1, cur = null, hk = null, lastResult = null, shotSrc = '';

  function now() { return performance.now() / 1000; }
  function rint(n) { return (Math.random() * n) | 0; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pickLine(boss, reason) {
    var b = EXCUSE_FAIL_LINES[boss] || EXCUSE_FAIL_LINES.jambujang;
    var arr = b[reason] || b.wrong;
    return arr[rint(arr.length)];
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = rint(i + 1), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pool(kind, boss) {
    var k = EXCUSES[kind] || EXCUSES.jump;
    return k[boss] || k.jambujang;
  }

  /* 이번 판의 변명 3개(정답 1 + 오답 2)를 새로 섞는다 */
  function build(kind, boss) {
    var p = pool(kind, boss);
    cur = p[rint(p.length)];
    var list = [{ text: cur.ok, ok: true }];
    for (var i = 0; i < cur.wrong.length; i++) list.push({ text: cur.wrong[i], ok: false });
    shuffle(list);
    opts = list;
    answer = -1;
    for (var j = 0; j < list.length; j++) if (list[j].ok) answer = j;
  }

  function modalHTML(h) {
    var c = (window.CAST && CAST[h.boss]) || {};
    var rows = '';
    for (var i = 0; i < opts.length; i++) {
      rows += '<button class="ec-opt" type="button" data-i="' + i + '">' +
        '<span class="ec-n">' + (i + 1) + '</span><span class="ec-t">' + esc(opts[i].text) + '</span></button>';
    }
    return '<div class="ec-wrap" id="ecWrap">' +
      '<div class="ec-top">' +
        '<span class="ec-badge">🚨 3초 변명 찬스!</span>' +
        '<span class="ec-clock"><b id="ecLeft">3.0</b><small>초</small></span>' +
      '</div>' +
      '<div class="ec-shotbox">' +
        '<img class="ec-shot" id="ecShot" alt="">' +
        '<span class="ec-shot-ph" id="ecShotPh">📸 캡처 중…</span>' +
        '<span class="ec-shot-tag">방금 찍힌 ' + esc(c.name || '선생님') + ' 호통 컷</span>' +
      '</div>' +
      '<div class="ec-said">' +
        '<b id="ecWho" style="color:' + (c.color || '#ffd24a') + '">' + esc(c.name || '선생님') + '</b>' +
        '<p id="ecLine">' + esc(h.line || '변명해 봐. 3초 준다.') + '</p>' +
      '</div>' +
      '<div class="ec-bar"><i id="ecFill"></i></div>' +
      '<div class="ec-opts" id="ecOpts">' + rows + '</div>' +
      '<p class="ec-hint">정답을 고르면 살아납니다 · 3.0초 안에!</p>' +
    '</div>';
  }

  function cutShotHTML(kind) {
    if (!shotSrc) return '<div class="big">' + (kind === 'ok' ? '🤨👌' : '📝😡') + '</div>';
    return '<div class="ec-cutshot ' + kind + '">' +
      '<img src="' + shotSrc + '" alt="">' +
      '<span>📸 현장 컷</span></div>';
  }

  function passHTML(chosen) {
    var c = (window.CAST && CAST[hk.boss]) || {};
    return '<div class="ec-cut">' +
      cutShotHTML('ok') +
      '<span class="ec-stamp ok">변명 성공</span>' +
      '<h3>솔깃한 ' + esc(c.name || '선생님') + '</h3>' +
      '<p class="ec-quote">“' + esc(chosen.text) + '”<small>' + esc(cur.reaction) + '</small></p>' +
      '<span class="ec-reward">+50점 · 1.5초 무적 후 복귀</span>' +
    '</div>';
  }

  function failHTML(chosen, line) {
    var c = (window.CAST && CAST[hk.boss]) || {};
    var q = chosen ? '“' + esc(chosen.text) + '”' : '3.0초 동안… 아무 말도 못 했다';
    return '<div class="ec-cut">' +
      cutShotHTML('no') +
      '<span class="ec-stamp no">반성문 확정</span>' +
      '<h3>' + esc(c.name || '선생님') + '의 표정이 굳었다</h3>' +
      '<p class="ec-quote">' + q + '<small>' + esc(line) + '</small></p>' +
    '</div>';
  }

  function loop() {
    if (!open || phase !== 'choose') return;
    raf = requestAnimationFrame(loop);
    var rem = DUR - (now() - t0);
    if (rem < 0) rem = 0;
    left = rem;
    var fill = document.getElementById('ecFill');
    var cl = document.getElementById('ecLeft');
    if (fill) fill.style.width = (rem / DUR * 100).toFixed(1) + '%';
    if (cl) cl.textContent = rem.toFixed(1);
    var n = Math.ceil(rem * 2);
    if (n !== tickN && rem > 0) { tickN = n; SFX.excuseTick(n); }
    if (rem <= 0) fail('timeout', -1);
  }

  function onKey(e) {
    if (!open || phase !== 'choose') return;
    if (e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); pick(0); }
    else if (e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); pick(1); }
    else if (e.code === 'Digit3' || e.code === 'Numpad3') { e.preventDefault(); pick(2); }
  }

  function close() {
    open = false; phase = 'idle';
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (hk && hk.overlay) {
      hk.overlay.hidden = true;
      hk.overlay.innerHTML = '';
      hk.overlay.classList.remove('ec');
    }
    document.removeEventListener('keydown', onKey);
  }

  function success(chosen) {
    lastResult = { reason: 'pass', choice: chosen.text, said: cur.reaction };
    open = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    document.removeEventListener('keydown', onKey);
    SFX.excuseSigh();
    if (hk.overlay) hk.overlay.innerHTML = passHTML(chosen);
    if (hk.onPass) { try { hk.onPass(lastResult); } catch (e) {} }
    setTimeout(function () {
      close();
      if (hk.onResume) { try { hk.onResume(); } catch (e) {} }
    }, 1200);
  }

  function fail(reason, idx) {
    var chosen = idx >= 0 ? opts[idx] : null;
    var line = pickLine(hk.boss, reason);
    lastResult = { reason: reason, choice: chosen ? chosen.text : null, said: line };
    open = false; phase = 'settle';
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    document.removeEventListener('keydown', onKey);
    SFX.excuseBuzz();
    if (hk.overlay) hk.overlay.innerHTML = failHTML(chosen, line);
    setTimeout(function () {
      close();
      if (hk.onFail) { try { hk.onFail(lastResult); } catch (e) {} }
    }, 1250);
  }

  function pick(i) {
    if (!open || phase !== 'choose') return false;
    i = i | 0;
    if (i < 0 || i >= opts.length) return false;
    phase = 'settle';
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var chosen = opts[i];
    if (chosen.ok) success(chosen); else fail('wrong', i);
    return true;
  }

  function openChance(h) {
    if (open) return false;
    hk = h; used = true; open = true; phase = 'choose'; lastResult = null;
    build(h.kind, h.boss);
    var ov = h.overlay;
    ov.classList.add('ec');
    ov.innerHTML = modalHTML(h);
    ov.hidden = false;
    t0 = now(); left = DUR; tickN = 0;
    SFX.excuseOpen();
    var box = document.getElementById('ecOpts');
    if (box) {
      for (var i = 0; i < opts.length; i++) {
        (function (idx) {
          box.children[idx].addEventListener('pointerdown', function (e) {
            e.preventDefault(); e.stopPropagation(); pick(idx);
          });
        })(i);
      }
    }
    var im = document.getElementById('ecShot');
    var ph = document.getElementById('ecShotPh');
    shotSrc = '';
    if (im) im.addEventListener('load', function () { if (ph) ph.hidden = true; });
    setTimeout(function () {
      if (!im) return;
      var src = '';
      try { src = h.shot ? h.shot() : ''; } catch (e) { src = ''; }
      if (src) { shotSrc = src; im.src = src; }
      else if (ph) ph.textContent = '📸 컷 캡처 실패';
    }, 380);
    raf = requestAnimationFrame(loop);
    document.addEventListener('keydown', onKey);
    return true;
  }

  return {
    DUR: DUR,
    reset: function () {
      used = false; open = false; phase = 'idle'; left = 0;
      opts = []; answer = -1; cur = null; lastResult = null; tickN = 0;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    },
    open: openChance,
    pick: pick,
    hasUsed: function () { return used; },
    isOpen: function () { return open; },
    lastResult: function () { return lastResult; },
    status: function () {
      return {
        used: used, open: open, phase: phase, left: +left.toFixed(2),
        answer: answer, opts: opts.map(function (o) { return o.text; }),
        result: lastResult
      };
    }
  };
})();
