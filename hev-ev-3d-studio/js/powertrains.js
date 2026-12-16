/* ==========================================================================
   HEV vs EV 구동계 3D 분해 스튜디오 — 확장: 구동계 5종 비교 · 차종 프리셋
   · 기존 scene.js / app.js / data.js 는 건드리지 않고, 이 파일만으로 동작한다.
   · 수치는 2026-12-16 기준 공개 자료로 확인한 값만 사용한다. (출처는 화면 하단 표기)
   ========================================================================== */
(function () {
  'use strict';

  var L = function (ko, en) { return { ko: ko, en: en }; };
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ko'; }
  function t(o) { return o ? (o[lang()] || o.ko) : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------------------------------------------------------- 색/라벨 */
  var MK = { mech: '#ffa33c', elec: '#45e0ff', charge: '#8cfbdc' };

  /* ------------------------------------------------------- 구성 도식(SVG) */
  var DIAG = {
    hev: {
      label: L('HEV 구성 도식', 'HEV layout'),
      boxes: [
        { x: 8, y: 12, w: 64, h: 30, k: 'eng', m: L('엔진', 'Engine'), s: L('1.6T 180 PS', '1.6T 180 PS') },
        { x: 120, y: 12, w: 64, h: 30, k: 'mech', m: L('변속기', 'Gearbox'), s: L('6AT', '6AT') },
        { x: 232, y: 12, w: 56, h: 30, k: 'wheel', m: L('바퀴', 'Wheels') },
        { x: 8, y: 70, w: 64, h: 30, k: 'bat', m: L('배터리', 'Battery'), s: L('1.49 kWh', '1.49 kWh') },
        { x: 120, y: 70, w: 64, h: 30, k: 'elec', m: L('모터', 'Motor'), s: L('44.2 kW', '44.2 kW') }
      ],
      links: [
        { d: 'M72 27 H120', k: 'mech' },
        { d: 'M152 70 V42', k: 'elec' },
        { d: 'M72 85 H120', k: 'elec' },
        { d: 'M184 27 H232', k: 'mech' }
      ]
    },
    phev: {
      label: L('PHEV 구성 도식', 'PHEV layout'),
      boxes: [
        { x: 8, y: 12, w: 64, h: 30, k: 'eng', m: L('엔진', 'Engine'), s: L('180 PS', '180 PS') },
        { x: 120, y: 12, w: 64, h: 30, k: 'mech', m: L('변속기', 'Gearbox') },
        { x: 232, y: 12, w: 56, h: 30, k: 'wheel', m: L('바퀴', 'Wheels') },
        { x: 8, y: 70, w: 64, h: 30, k: 'bat', m: L('배터리', 'Battery'), s: L('8~32 kWh', '8–32 kWh') },
        { x: 120, y: 70, w: 64, h: 30, k: 'elec', m: L('모터', 'Motor') },
        { x: 208, y: 70, w: 80, h: 30, k: 'elec', m: L('충전구', 'Charge port') }
      ],
      links: [
        { d: 'M72 27 H120', k: 'mech' },
        { d: 'M152 70 V42', k: 'elec' },
        { d: 'M72 85 H120', k: 'elec' },
        { d: 'M184 27 H232', k: 'mech' },
        { d: 'M248 70 V58 H40 V70', k: 'charge' }
      ],
      notes: [{ x: 8, y: 113, text: L('플러그 충전', 'Plug-in charge') }]
    },
    erev: {
      label: L('EREV 구성 도식', 'EREV layout'),
      boxes: [
        { x: 8, y: 12, w: 64, h: 30, k: 'eng', m: L('엔진', 'Engine'), s: L('발전 전용', 'generator only') },
        { x: 104, y: 12, w: 64, h: 30, k: 'elec', m: L('발전기', 'Generator') },
        { x: 196, y: 12, w: 68, h: 30, k: 'bat', m: L('배터리', 'Battery'), s: L('EV의 절반 이하', '≤ half of EV') },
        { x: 104, y: 70, w: 64, h: 30, k: 'elec', m: L('모터', 'Motor') },
        { x: 200, y: 70, w: 60, h: 30, k: 'wheel', m: L('바퀴', 'Wheels') }
      ],
      links: [
        { d: 'M72 27 H104', k: 'mech' },
        { d: 'M168 27 H200', k: 'elec' },
        { d: 'M230 42 V55 H136 V70', k: 'elec' },
        { d: 'M168 85 H200', k: 'mech' }
      ],
      notes: [{ x: 8, y: 108, text: L('엔진은 바퀴를 돌리지 않는다', 'Engine never drives the wheels') }]
    },
    ev: {
      label: L('EV 구성 도식', 'EV layout'),
      boxes: [
        { x: 8, y: 12, w: 64, h: 30, k: 'elec', m: L('충전구', 'Charge port') },
        { x: 120, y: 12, w: 64, h: 30, k: 'none', m: L('엔진 없음', 'No engine'), none: true },
        { x: 8, y: 70, w: 64, h: 30, k: 'bat', m: L('배터리', 'Battery'), s: L('35~84 kWh', '35–84 kWh') },
        { x: 120, y: 70, w: 64, h: 30, k: 'elec', m: L('모터 · e-Axle', 'Motor / e-Axle') },
        { x: 232, y: 70, w: 56, h: 30, k: 'wheel', m: L('바퀴', 'Wheels') }
      ],
      links: [
        { d: 'M40 42 V70', k: 'charge' },
        { d: 'M72 85 H120', k: 'elec' },
        { d: 'M184 85 H232', k: 'mech' }
      ],
      notes: [{ x: 8, y: 108, text: L('감속 시 모터가 발전기로 회생', 'Regen braking on lift-off') }]
    },
    fcev: {
      label: L('FCEV 구성 도식', 'FCEV layout'),
      boxes: [
        { x: 8, y: 12, w: 62, h: 30, k: 'elec', m: L('수소탱크', 'H₂ tank'), s: L('6.69 kg', '6.69 kg') },
        { x: 96, y: 12, w: 66, h: 30, k: 'eng', m: L('연료전지', 'Fuel cell'), s: L('94 kW 스택', '94 kW stack') },
        { x: 198, y: 12, w: 62, h: 30, k: 'bat', m: L('배터리', 'Battery'), s: L('2.64 kWh', '2.64 kWh') },
        { x: 96, y: 70, w: 66, h: 30, k: 'elec', m: L('모터', 'Motor'), s: L('150 kW', '150 kW') },
        { x: 198, y: 70, w: 62, h: 30, k: 'wheel', m: L('바퀴', 'Wheels') }
      ],
      links: [
        { d: 'M70 27 H96', k: 'charge' },
        { d: 'M162 27 H198', k: 'elec' },
        { d: 'M229 42 V55 H129 V70', k: 'elec' },
        { d: 'M162 85 H198', k: 'mech' }
      ],
      notes: [{ x: 8, y: 108, text: L('배출은 물 · 수소 충전 5분', 'Exhaust is water · 5-min refuel') }]
    }
  };

  function svgDiagram(id) {
    var d = DIAG[id];
    var s = '<svg class="ty-svg" viewBox="0 0 300 116" role="img" aria-label="' + esc(t(d.label)) + '">';
    s += '<defs>';
    ['mech', 'elec', 'charge'].forEach(function (k) {
      s += '<marker id="ar-' + id + '-' + k + '" viewBox="0 0 8 8" refX="6.4" refY="4" markerWidth="5" markerHeight="5" orient="auto">' +
        '<path d="M0 0 L8 4 L0 8 z" fill="' + MK[k] + '"/></marker>';
    });
    s += '</defs>';
    d.links.forEach(function (lk) {
      s += '<path class="lk lk-' + lk.k + '" d="' + lk.d + '" marker-end="url(#ar-' + id + '-' + lk.k + ')"/>';
    });
    d.boxes.forEach(function (b) {
      s += '<rect class="bx bx-' + b.k + '" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="6"/>';
      var cx = b.x + b.w / 2;
      if (b.s) {
        s += '<text class="t-main" x="' + cx + '" y="' + (b.y + 13) + '">' + esc(t(b.m)) + '</text>';
        s += '<text class="t-sub" x="' + cx + '" y="' + (b.y + 23) + '">' + esc(t(b.s)) + '</text>';
      } else {
        s += '<text class="t-main" x="' + cx + '" y="' + (b.y + 18.5) + '">' + esc(t(b.m)) + '</text>';
      }
      if (b.none) {
        s += '<path class="x-mark" d="M' + (b.x + 6) + ' ' + (b.y + 6) + ' L' + (b.x + b.w - 6) + ' ' + (b.y + b.h - 6) +
          ' M' + (b.x + b.w - 6) + ' ' + (b.y + 6) + ' L' + (b.x + 6) + ' ' + (b.y + b.h - 6) + '"/>';
      }
    });
    (d.notes || []).forEach(function (n) {
      s += '<text class="t-note" x="' + n.x + '" y="' + n.y + '">' + esc(t(n.text)) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  /* ------------------------------------------------------------ 5종 데이터 */
  var TYPES = [
    {
      id: 'hev', code: 'HEV', mode: 'hev',
      name: L('하이브리드', 'Hybrid'),
      tag: L('직병렬 하이브리드', 'Series-parallel hybrid'),
      struct: [
        { k: L('엔진', 'Engine'), v: L('있음 · 바퀴 직결', 'Yes · drives wheels') },
        { k: L('모터', 'Motor'), v: L('구동 + 발전 겸용', 'Drive + generate') },
        { k: L('배터리', 'Battery'), v: L('1~2 kWh (그랜저·쏘렌토 1.49)', '1–2 kWh (1.49 here)') },
        { k: L('외부 충전', 'Plug-in'), v: L('없음 · 주유만', 'No · fuel only') }
      ],
      principle: L('엔진과 모터를 변속기에서 합쳐 굴리고, 남는 힘과 제동 에너지로 작은 배터리를 스스로 채운다.',
        'Engine and motor merge in the gearbox; surplus power and braking energy top up a small pack.'),
      pros: {
        ko: ['주유 3분 — 충전 계획이 필요 없다', '배터리가 작아 원가·무게 부담이 적다', '엔진 폐열로 겨울 난방을 해 배터리 소모가 적다'],
        en: ['A 3-minute refill — no charging plan', 'A small pack keeps cost and weight down', 'Engine waste heat warms the cabin in winter']
      },
      cons: {
        ko: ['전기만으로는 저속·짧은 구간만', '배출가스·소음·진동이 남는다', '외부 충전이 안 된다'],
        en: ['Electric running is brief and low-speed', 'Still emits, still makes noise', 'Cannot be plugged in']
      },
      models: [
        { n: L('그랜저 HEV', 'Grandeur HEV'), meta: L('239 PS · 18.4 km/L', '239 PS · 18.4 km/L'), s: 'sale' },
        { n: L('쏘렌토 HEV', 'Sorento HEV'), meta: L('235 PS · 15.7 km/L', '235 PS · 15.7 km/L'), s: 'sale' }
      ],
      src: L('출처: 현대 그랜저 하이브리드 카탈로그(239 PS · 18.4 km/L, 18인치 2WD), 기아 2027 쏘렌토 제원(235 PS · 15.7 km/L, 5인승 17·18인치 2WD), data.js 배터리·주행거리 비교값.',
        'Sources: Hyundai Grandeur Hybrid catalog (239 PS, 18.4 km/L, 18-inch 2WD); Kia 2027 Sorento spec (235 PS, 15.7 km/L); data.js for pack and range.')
    },
    {
      id: 'phev', code: 'PHEV', mode: 'hev',
      name: L('플러그인 하이브리드', 'Plug-in hybrid'),
      tag: L('직병렬 + 외부 충전', 'Series-parallel + plug'),
      struct: [
        { k: L('엔진', 'Engine'), v: L('있음 · 상황 따라 직결', 'Yes · part-time') },
        { k: L('모터', 'Motor'), v: L('구동 + 발전 겸용', 'Drive + generate') },
        { k: L('배터리', 'Battery'), v: L('8~32 kWh (국내 판매 기준)', '8–32 kWh (KR market)') },
        { k: L('외부 충전', 'Plug-in'), v: L('있음 · 완속 중심', 'Yes · mainly AC') }
      ],
      principle: L('플러그로 충전한 전기로 먼저 45~126 km를 달리고, 배터리가 떨어지면 HEV처럼 엔진과 모터가 함께 굴린다.',
        'Runs 45–126 km on plugged-in power first, then drives like an HEV with engine and motor together.'),
      pros: {
        ko: ['출퇴근 왕복이 전기 주행거리 안이면 기름을 거의 쓰지 않는다', '장거리는 주유로 해결해 충전 대기에서 자유롭다', 'HEV보다 모터가 맡는 구간이 길어 정숙하다'],
        en: ['A commute inside EV range uses almost no fuel', 'Long trips run on fuel, no queueing to charge', 'More electric running than an HEV']
      },
      cons: {
        ko: ['2026-12 기준 국내 판매는 전부 수입차', '배터리 무게로 방전 후 연비는 HEV보다 낮다', '충전을 안 하면 무거운 HEV가 된다'],
        en: ['All Korean-market PHEVs are imports (Dec 2026)', 'Heavier pack hurts economy once depleted', 'Without charging it is just a heavy HEV']
      },
      models: [
        { n: L('토요타 RAV4 PHEV', 'Toyota RAV4 PHEV'), meta: L('22.68 kWh · 전기 77 km', '22.68 kWh · 77 km EV'), s: 'sale' },
        { n: L('BYD 씨라이언 6 DM-i', 'BYD Sealion 6 DM-i'), meta: L('18.3 kWh · 약 70 km', '18.3 kWh · ~70 km'), s: 'sale' },
        { n: L('BMW 530e', 'BMW 530e'), meta: L('전기 73 km', '73 km EV'), s: 'sale' },
        { n: L('KGM 렉스턴 PHEV', 'KGM Rexton PHEV'), meta: L('2027-01 · 81 / 141 km', 'Jan 2027 · 81 / 141 km'), s: 'plan' }
      ],
      src: L('출처: 겟차 PHEV 12종 정리(2026-12-14) — 2026년 1~10월 국내 PHEV 판매 1만 849대가 전부 수입차. KGM 렉스턴 PHEV는 2027년 1월 출시 예정인 첫 국산 PHEV(18.4 kWh 81 km / 32.4 kWh 141 km).',
        'Sources: Getcha PHEV market round-up (14 Dec 2026): all 10,849 Korean PHEV sales Jan–Oct 2026 were imports. KGM Rexton PHEV is the first domestic PHEV, due Jan 2027 (18.4 kWh/81 km, 32.4 kWh/141 km).')
    },
    {
      id: 'erev', code: 'EREV', mode: 'ev',
      name: L('주행거리 연장형 전기차', 'Range-extender EV'),
      tag: L('직렬 하이브리드 · 발전 전용 엔진', 'Series hybrid · generator only'),
      struct: [
        { k: L('엔진', 'Engine'), v: L('있음 · 발전 전용 (바퀴 미연결)', 'Yes · generator only') },
        { k: L('모터', 'Motor'), v: L('구동 전담', 'Sole drive') },
        { k: L('배터리', 'Battery'), v: L('동급 EV의 절반 이하 (목표)', '≤ half of an EV (target)') },
        { k: L('외부 충전', 'Plug-in'), v: L('있음', 'Yes') }
      ],
      principle: L('바퀴는 모터만 굴리고, 배터리가 줄면 엔진이 발전기로 전기를 만들어 주행거리를 늘린다.',
        'Only the motor turns the wheels; when the pack drains, the engine generates electricity to extend range.'),
      pros: {
        ko: ['달리는 감각과 응답은 EV 그대로', '충전 인프라가 없어도 주유로 이어서 갈 수 있다', '배터리를 줄여 원가·무게를 낮출 수 있다'],
        en: ['Drives exactly like an EV', 'Keeps going on fuel where chargers are scarce', 'A smaller pack cuts cost and weight']
      },
      cons: {
        ko: ['2026-12 기준 국내 판매 모델이 없다', '엔진·발전기·탱크가 더해져 구조가 복잡하다', '배터리가 비면 발전 효율과 배출 성능에 의존한다'],
        en: ['No model on sale in Korea (Dec 2026)', 'Engine, generator and tank add complexity', 'Relies on generator efficiency once depleted']
      },
      models: [
        { n: L('국내 판매 모델 없음', 'None on sale in Korea'), meta: L('2026-12 기준', 'as of Dec 2026'), s: 'none' },
        { n: L('제네시스 GV70 EREV', 'Genesis GV70 EREV'), meta: L('2027 상반기 북미 목표 · 총 1,030 km', 'US H1 2027 · 1,030 km total'), s: 'plan' },
        { n: L('싼타페 EREV', 'Santa Fe EREV'), meta: L('2027 상반기 북미 목표 · 965 km', 'US H1 2027 · 965 km'), s: 'plan' }
      ],
      src: L('출처: 현대차 EREV 로드맵 보도(지피코리아 2026-11-25, 오토트리뷴 2026-11-27, 카티클 2026-11-19) — 2027년 상반기 북미 출시 목표, 총 주행 640마일(약 1,030 km) 이상. 배터리 용량과 국내 출시 일정은 미공개로 확인 필요.',
        'Sources: Hyundai EREV roadmap reports (GP Korea 25 Nov 2026, Auto Tribune 27 Nov 2026, Car-ticle 19 Nov 2026): US launch H1 2027, 640-mile (~1,030 km) combined target. Pack size and Korean launch are unannounced — to be confirmed.')
    },
    {
      id: 'ev', code: 'EV', mode: 'ev',
      name: L('순수 전기차', 'Battery electric'),
      tag: L('BEV · 플러그 충전', 'BEV · plug-in'),
      struct: [
        { k: L('엔진', 'Engine'), v: L('없음', 'None') },
        { k: L('모터', 'Motor'), v: L('e-Axle 구동 + 회생', 'e-Axle drive + regen') },
        { k: L('배터리', 'Battery'), v: L('35~84 kWh', '35–84 kWh') },
        { k: L('외부 충전', 'Plug-in'), v: L('있음 · 완속·급속', 'Yes · AC + DC') }
      ],
      principle: L('배터리 전기로 모터만 돌려 달리고, 감속할 때 모터가 발전기로 돌아서 배터리를 다시 채운다.',
        'The pack drives the motor alone, and the motor becomes a generator under deceleration to refill it.'),
      pros: {
        ko: ['주행 중 배출가스가 없다', '엔진·변속기·배기 계통이 없어 정비 항목이 적다', '800V 팩은 10→80%를 18분에 채운다'],
        en: ['Zero tailpipe emissions', 'No engine, gearbox or exhaust to service', 'An 800 V pack fills 10→80% in 18 minutes']
      },
      cons: {
        ko: ['급속 충전기 위치와 대기 시간을 따져야 한다', '저온에서 주행거리가 줄어든다', '배터리 원가와 무게가 그대로 실린다'],
        en: ['Charger siting and queues matter', 'Cold weather cuts range', 'Pack cost and mass stay on board']
      },
      models: [
        { n: L('아이오닉 5', 'IONIQ 5'), meta: L('84.0 kWh · 485 km', '84.0 kWh · 485 km'), s: 'sale' },
        { n: L('레이 EV', 'Ray EV'), meta: L('35.2 kWh · 205 km', '35.2 kWh · 205 km'), s: 'sale' },
        { n: L('모델 Y RWD', 'Model Y RWD'), meta: L('62.1 kWh · 400 km', '62.1 kWh · 400 km'), s: 'sale' },
        { n: L('모델 Y LR', 'Model Y LR'), meta: L('81.6 kWh · 500 km', '81.6 kWh · 500 km'), s: 'sale' }
      ],
      src: L('출처: data.js 비교값(현대 아이오닉 5, 기아 레이 EV, 테슬라 모델 Y 환경부 인증 2025~26년형), 현대·기아 공식 제원. 전비 5.2 km/kWh는 아이오닉 5 롱레인지 2WD 19인치 값입니다.',
        'Sources: data.js comparison values (Hyundai IONIQ 5, Kia Ray EV, Tesla Model Y MOE/KENCIS certification 2025–26). The 5.2 km/kWh figure is the IONIQ 5 Long Range 2WD on 19-inch wheels.')
    },
    {
      id: 'fcev', code: 'FCEV', mode: 'ev',
      name: L('수소연료전지차', 'Fuel-cell electric'),
      tag: L('FCEV · 수소 충전', 'FCEV · hydrogen'),
      struct: [
        { k: L('엔진', 'Engine'), v: L('없음 (연료전지 스택 94 kW)', 'None (94 kW stack)') },
        { k: L('모터', 'Motor'), v: L('150 kW 구동', '150 kW drive') },
        { k: L('배터리', 'Battery'), v: L('2.64 kWh 보조 + 수소 6.69 kg', '2.64 kWh + 6.69 kg H₂') },
        { k: L('외부 충전', 'Plug-in'), v: L('없음 · 수소 5분', 'No · 5-min H₂ fill') }
      ],
      principle: L('수소탱크의 수소를 연료전지에서 전기로 바꿔 모터를 돌리고, 배출은 물뿐이다.',
        'A fuel cell turns hydrogen from the tank into electricity for the motor; the only emission is water.'),
      pros: {
        ko: ['5분 충전으로 720 km를 달린다', '주행 중 배출은 물뿐이다', '영하 30℃에서도 시동된다'],
        en: ['720 km on a 5-minute fill', 'Water is the only emission', 'Starts at −30 °C']
      },
      cons: {
        ko: ['수소충전소가 적어 이동 반경이 좁다', '차량 가격과 수소 단가가 높다', '수소 생산·운송까지 보면 효율이 EV보다 낮다'],
        en: ['Few hydrogen stations limit travel', 'High vehicle and hydrogen cost', 'Lower well-to-wheel efficiency than a BEV']
      },
      models: [
        { n: L('현대 넥쏘', 'Hyundai NEXO'), meta: L('150 kW · 720 km (18인치)', '150 kW · 720 km (18-inch)'), s: 'sale' }
      ],
      src: L('출처: 현대자동차 넥쏘 카탈로그·보도자료(2025-06) — 모터 150 kW/350 Nm, 수소 6.69 kg, 1회 충전 720 km(18인치·107.6 km/kg), 연료전지 스택 94 kW, 고전압 배터리 2.64 kWh, 충전 5분 내외. 영하 30℃ 시동은 독일 사양표(2026-02) 기준.',
        'Sources: Hyundai NEXO catalog and press release (June 2025): 150 kW/350 Nm motor, 6.69 kg H₂, 720 km (18-inch, 107.6 km/kg), 94 kW stack, 2.64 kWh battery, ~5-minute fill. −30 °C cold start from the German spec sheet (Feb 2026).')
    }
  ];

  /* ------------------------------------------------------------ 비교 매트릭스 */
  var MATRIX = {
    cols: [
      { id: 'hev', code: 'HEV', tag: L('직병렬', 'series-parallel') },
      { id: 'phev', code: 'PHEV', tag: L('플러그인', 'plug-in') },
      { id: 'erev', code: 'EREV', tag: L('주행거리 연장', 'range extender') },
      { id: 'ev', code: 'EV', tag: L('순수 전기', 'battery EV') },
      { id: 'fcev', code: 'FCEV', tag: L('수소', 'hydrogen') }
    ],
    rows: [
      {
        label: L('엔진 → 바퀴', 'Engine → wheels'),
        cells: [L('상황 따라 직결', 'Part-time'), L('상황 따라 직결', 'Part-time'), L('없음 (발전 전용)', 'None (generator)'), L('없음', 'None'), L('없음 (연료전지)', 'None (fuel cell)')]
      },
      {
        label: L('구동 모터', 'Drive motor'),
        cells: [L('구동·발전', 'Drive + generate'), L('구동·발전', 'Drive + generate'), L('구동 전담', 'Sole drive'), L('구동·회생', 'Drive + regen'), L('150 kW 구동', '150 kW drive')]
      },
      {
        label: L('배터리', 'Battery'),
        cells: [L('1~2 kWh', '1–2 kWh'), L('8~32 kWh', '8–32 kWh'), L('EV의 절반 이하 목표', '≤ half of EV'), L('35~84 kWh', '35–84 kWh'), L('2.64 kWh + 수소 6.69 kg', '2.64 kWh + 6.69 kg H₂')]
      },
      {
        label: L('외부 충전', 'Plug-in'),
        cells: [L('없음 · 주유', 'No · fuel'), L('있음', 'Yes'), L('있음', 'Yes'), L('있음', 'Yes'), L('없음 · 수소 5분', 'No · 5-min H₂')]
      },
      {
        label: L('전기만 주행', 'EV-only range'),
        cells: [L('저속에서 짧게', 'Short, low speed'), L('45~126 km', '45–126 km'), L('미공개', 'Not published'), L('205~485 km', '205–485 km'), L('—', '—')]
      },
      {
        label: L('1회 총 주행', 'Range per fill'),
        cells: [L('900~958 km', '900–958 km'), L('전기 + 주유', 'EV + fuel'), L('1,030 km 목표', '1,030 km target'), L('205~485 km', '205–485 km'), L('720 km', '720 km')]
      },
      {
        label: L('국내 대표', 'In Korea'),
        cells: [L('그랜저·쏘렌토 HEV', 'Grandeur / Sorento HEV'), L('RAV4 PHEV · 씨라이언 6', 'RAV4 PHEV · Sealion 6'), L('없음 (2027 북미 예정)', 'None (US 2027)'), L('아이오닉 5 · 레이 EV · 모델 Y', 'IONIQ 5 · Ray EV · Model Y'), L('넥쏘', 'NEXO')]
      }
    ]
  };

  /* ------------------------------------------------------------ 차종 프리셋 */
  var PRESETS = [
    {
      id: 'grandeur', name: L('그랜저 HEV', 'Grandeur HEV'), cls: 'hev', type: 'HEV', mode: 'hev',
      body: L('준대형 세단 · 직병렬 하이브리드', 'Large sedan · series-parallel hybrid'),
      badge: L('판매 중', 'On sale'),
      specs: [
        { k: L('시스템 출력', 'System'), v: L('239 PS', '239 PS'), n: L('2026년형', '2026MY') },
        { k: L('엔진', 'Engine'), v: L('1.6 T-GDi 180 PS', '1.6 T-GDi 180 PS') },
        { k: L('모터', 'Motor'), v: L('47.7 kW', '47.7 kW') },
        { k: L('배터리', 'Battery'), v: L('1.49 kWh', '1.49 kWh') },
        { k: L('복합연비', 'Economy'), v: L('18.4 km/L', '18.4 km/L'), n: L('18인치 2WD', '18-inch 2WD') },
        { k: L('1회 주유', 'Range'), v: L('900 km', '900 km'), n: L('50 L 기준', '50 L basis') }
      ],
      part: 'hev-tank', chart: L('1회 주유·충전 주행거리', 'Range per fill'),
      match: ['그랜저 HEV', 'Grandeur HEV'],
      src: L('출처: data.js 비교값(배터리 1.49 kWh·1회 900 km), 현대 그랜저 하이브리드 카탈로그(239 PS·47.7 kW·18.4 km/L). 2025년형은 230 PS·44.2 kW·18.0 km/L.',
        'Sources: data.js (1.49 kWh, 900 km); Hyundai Grandeur Hybrid catalog (239 PS, 47.7 kW, 18.4 km/L). The 2025 model was 230 PS / 44.2 kW / 18.0 km/L.')
    },
    {
      id: 'sorento', name: L('쏘렌토 HEV', 'Sorento HEV'), cls: 'hev', type: 'HEV', mode: 'hev',
      body: L('중형 SUV · 6·7인승', 'Mid-size SUV · 6/7 seats'),
      badge: L('2027년형', '2027MY'),
      specs: [
        { k: L('시스템 출력', 'System'), v: L('235 PS', '235 PS') },
        { k: L('엔진', 'Engine'), v: L('1.6 T-GDi 180 PS', '1.6 T-GDi 180 PS') },
        { k: L('모터', 'Motor'), v: L('47.7 kW', '47.7 kW') },
        { k: L('배터리', 'Battery'), v: L('1.49 kWh', '1.49 kWh') },
        { k: L('복합연비', 'Economy'), v: L('15.7 km/L', '15.7 km/L'), n: L('5인승 2WD', '5-seat 2WD') },
        { k: L('1회 주유', 'Range'), v: L('958 km', '958 km'), n: L('67 L·19인치 기준', '67 L / 19-inch') }
      ],
      part: 'hev-tank', chart: L('1회 주유·충전 주행거리', 'Range per fill'),
      match: ['쏘렌토 HEV', 'Sorento HEV'],
      src: L('출처: data.js 비교값(배터리 1.49 kWh·1회 958 km), 기아 2027 쏘렌토 제원(235 PS·47.7 kW·15.7 km/L). 4WD 복합은 13.8 km/L.',
        'Sources: data.js (1.49 kWh, 958 km); Kia 2027 Sorento spec (235 PS, 47.7 kW, 15.7 km/L). AWD is 13.8 km/L.')
    },
    {
      id: 'ioniq5', name: L('아이오닉 5', 'IONIQ 5'), cls: 'ev', type: 'EV', mode: 'ev',
      body: L('중형 전기 SUV · E-GMP', 'Mid-size electric SUV · E-GMP'),
      badge: L('판매 중', 'On sale'),
      specs: [
        { k: L('모터', 'Motor'), v: L('168 kW 후륜', '168 kW rear'), n: L('AWD 239 kW·325 PS', 'AWD 239 kW') },
        { k: L('배터리', 'Battery'), v: L('84.0 kWh NCM', '84.0 kWh NCM') },
        { k: L('전비', 'Efficiency'), v: L('5.2 km/kWh', '5.2 km/kWh'), n: L('2WD 19인치', '2WD 19-inch') },
        { k: L('1회 충전', 'Range'), v: L('485 km', '485 km') },
        { k: L('급속', 'DC charge'), v: L('10→80% 18분', '10→80% 18 min'), n: L('350 kW', '350 kW') }
      ],
      part: 'ev-battery', chart: L('탑재 배터리 용량', 'Pack capacity'),
      match: ['아이오닉 5', 'IONIQ 5'],
      src: L('출처: data.js 비교값(84.0 kWh·485 km·18분·168/239 kW), 현대 아이오닉 5 공식 전비·주행거리(롱레인지 2WD 19인치). AWD 19인치는 4.8 km/kWh·451 km.',
        'Sources: data.js (84.0 kWh, 485 km, 18 min, 168/239 kW); Hyundai IONIQ 5 certified figures (Long Range 2WD 19-inch). AWD 19-inch is 4.8 km/kWh, 451 km.')
    },
    {
      id: 'rayev', name: L('레이 EV', 'Ray EV'), cls: 'ev', type: 'EV', mode: 'ev',
      body: L('경형 전기 · 도심용', 'City electric kei car'),
      badge: L('판매 중', 'On sale'),
      specs: [
        { k: L('모터', 'Motor'), v: L('64.3 kW', '64.3 kW') },
        { k: L('배터리', 'Battery'), v: L('35.2 kWh LFP', '35.2 kWh LFP') },
        { k: L('전비', 'Efficiency'), v: L('5.1 km/kWh', '5.1 km/kWh') },
        { k: L('1회 충전', 'Range'), v: L('205 km', '205 km') },
        { k: L('충전', 'Charging'), v: L('완속 7 kW', '7 kW AC'), n: L('150 kW 10→80% 40분', '150 kW DC 40 min') }
      ],
      part: 'ev-axle-rear', chart: L('구동모터 출력', 'Motor output'),
      match: ['레이 EV', 'Ray EV'],
      src: L('출처: data.js 비교값(64.3 kW·35.2 kWh·205 km·완속 7 kW·급속 40분), 기아 레이 EV 제원·환경부 공시 전비.',
        'Sources: data.js (64.3 kW, 35.2 kWh, 205 km, 7 kW AC, 40 min DC); Kia Ray EV spec and certified efficiency.')
    },
    {
      id: 'modely-rwd', name: L('모델 Y RWD', 'Model Y RWD'), cls: 'ev', type: 'EV', mode: 'ev',
      body: L('중형 전기 SUV · 후륜', 'Mid-size electric SUV · RWD'),
      badge: L('판매 중', 'On sale'),
      specs: [
        { k: L('배터리', 'Battery'), v: L('62.1 kWh LFP', '62.1 kWh LFP'), n: L('19인치', '19-inch') },
        { k: L('1회 충전', 'Range'), v: L('400 km', '400 km'), n: L('2026-09 인증', 'Sep 2026 cert.') },
        { k: L('전비', 'Efficiency'), v: L('5.6 km/kWh', '5.6 km/kWh') },
        { k: L('급속', 'DC charge'), v: L('최대 175 kW', '175 kW max') },
        { k: L('완속', 'AC charge'), v: L('최대 7 kW', '7 kW max') },
        { k: L('모터 출력', 'Motor'), v: L('제조사 미공개', 'Not published') }
      ],
      part: 'ev-battery', chart: L('탑재 배터리 용량', 'Pack capacity'),
      match: ['모델 Y RWD', 'Model Y RWD'],
      src: L('출처: data.js(배터리 62.1 kWh), 환경부 KENCIS 인증(2026-09-23, 상온 복합 400 km)·테슬라 코리아 제원(급속 175 kW·완속 7 kW·전비 5.6 km/kWh).',
        'Sources: data.js (62.1 kWh); KENCIS certification (23 Sep 2026, 400 km); Tesla Korea spec (175 kW DC, 7 kW AC, 5.6 km/kWh).')
    },
    {
      id: 'modely-lr', name: L('모델 Y Long Range', 'Model Y Long Range'), cls: 'ev', type: 'EV', mode: 'ev',
      body: L('중형 전기 SUV · 듀얼모터 AWD', 'Mid-size electric SUV · dual-motor AWD'),
      badge: L('2025년형 기준', '2025MY'),
      specs: [
        { k: L('배터리', 'Battery'), v: L('81.6 kWh NCM', '81.6 kWh NCM') },
        { k: L('1회 충전', 'Range'), v: L('500 km', '500 km'), n: L('2025-02 인증', 'Feb 2025 cert.') },
        { k: L('급속', 'DC charge'), v: L('최대 250 kW', '250 kW max') },
        { k: L('구동', 'Drive'), v: L('듀얼모터 AWD', 'Dual-motor AWD') }
      ],
      part: 'ev-battery', chart: L('탑재 배터리 용량', 'Pack capacity'),
      match: ['모델 Y LR', 'Model Y LR'],
      src: L('출처: data.js(배터리 81.6 kWh), 환경부 KENCIS 인증(2025-02-03, Long Range 상온 복합 500 km). 2026년형 Long Range AWD는 84.7 kWh·523 km로 인증값이 다릅니다.',
        'Sources: data.js (81.6 kWh); KENCIS (3 Feb 2025, Long Range 500 km). The 2026 Long Range AWD is certified at 84.7 kWh / 523 km.')
    }
  ];

  /* ------------------------------------------------------------- 화면 문구 */
  var UI = {
    ko: {
      btn: '5종', btnTitle: '구동계 5종 비교 (5)',
      title: '구동계 5종 비교', sub: 'HEV · PHEV · EREV · EV · FCEV — 구조, 작동 원리, 장단점, 국내 대표 모델',
      tabTypes: '구동계 5종', tabPresets: '차종 프리셋',
      jump: '스튜디오에서 보기 →', close: '닫기',
      lead: 'data.js의 국산 실차 6종입니다. 카드를 누르면 이 차종이 상세 패널의 비교 막대에서 강조됩니다.',
      modelsH: '국내 대표 모델', prosH: '장점', consH: '한계',
      structH: '구조 요약',
      srcTypes: '기준일 2026-12-16. 확인되지 않은 항목은 "확인 필요"로 표시했습니다. 제원은 트림·휠·인증 조건에 따라 달라집니다.',
      srcPresets: '모든 수치는 data.js 또는 제조사·환경부 공식 제원에서 그대로 가져왔습니다. 연비·전비와 1회 주행거리는 각각 공시값이라, 탱크·배터리 용량으로 단순히 나눈 값과는 다를 수 있습니다.',
      highlighted: '비교 막대에서 강조 중', goSee: '비교 막대에서 보기 →', again: '다시 보기 →',
      toast: ' — 상세 패널 비교 막대에서 강조했습니다.',
      badgeSale: '판매', badgePlan: '예정'
    },
    en: {
      btn: '5 types', btnTitle: 'Five powertrains (5)',
      title: 'Five powertrains compared', sub: 'HEV · PHEV · EREV · EV · FCEV — structure, principle, trade-offs and Korean-market models',
      tabTypes: 'Powertrain types', tabPresets: 'Vehicle presets',
      jump: 'Show in studio →', close: 'Close',
      lead: 'Six Korean-market cars from data.js. Pick a card and that car is highlighted in the comparison bars of the detail panel.',
      modelsH: 'Models in Korea', prosH: 'Strengths', consH: 'Limits',
      structH: 'Structure',
      srcTypes: 'As of 16 Dec 2026. Anything unconfirmed is marked "to be confirmed". Specs vary by trim, wheel and certification.',
      srcPresets: 'Every figure comes from data.js or manufacturer / Korean MoE certification data as published. Economy and range are separate certified values, so dividing one by tank or pack size will not match exactly.',
      highlighted: 'Highlighted in the bars', goSee: 'Show in comparison bars →', again: 'Show again →',
      toast: ' — highlighted in the detail panel comparison bars.',
      badgeSale: 'on sale', badgePlan: 'planned'
    }
  };
  function u(k) { return (UI[lang()] || UI.ko)[k]; }

  /* ---------------------------------------------------------------- DOM */
  var root = null, matrixEl, cardsEl, srcTypesEl, presetsEl, srcPresetsEl, leadEl, jumpBtn, closeBtn;
  var currentTab = 'types', active = null, lastFocus = null;

  function $(s, r) { return (r || document).querySelector(s); }

  function renderTexts() {
    var btns = document.querySelectorAll('[data-ptx-text]');
    for (var i = 0; i < btns.length; i++) {
      var k = btns[i].getAttribute('data-ptx-text');
      if (UI[lang()][k] != null) btns[i].textContent = UI[lang()][k];
    }
    var topBtn = $('#pt5Btn');
    if (topBtn) {
      topBtn.setAttribute('title', u('btnTitle'));
      var lab = topBtn.querySelector('.btn-txt');
      if (lab) lab.textContent = u('btn');
    }
    jumpBtn.textContent = u('jump');
    closeBtn.setAttribute('aria-label', u('close'));
  }

  function renderMatrix() {
    var html = '<table><thead><tr><th></th>';
    MATRIX.cols.forEach(function (c) {
      html += '<th class="t-' + c.id + '">' + esc(c.code) + '<span>' + esc(t(c.tag)) + '</span></th>';
    });
    html += '</tr></thead><tbody>';
    MATRIX.rows.forEach(function (r) {
      html += '<tr><th>' + esc(t(r.label)) + '</th>';
      r.cells.forEach(function (c) {
        html += '<td>' + esc(t(c)) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    matrixEl.innerHTML = html;
  }

  function renderCards() {
    var html = '';
    TYPES.forEach(function (ty) {
      html += '<article class="ty-card is-' + ty.id + '">';
      html += '<div class="ty-head"><span class="ty-code">' + esc(ty.code) + '</span>' +
        '<span class="ty-name">' + esc(t(ty.name)) + '</span>' +
        '<span class="ty-tag">' + esc(t(ty.tag)) + '</span></div>';
      html += svgDiagram(ty.id);
      html += '<dl class="strows">';
      ty.struct.forEach(function (s) {
        html += '<div class="strow"><dt>' + esc(t(s.k)) + '</dt><dd>' + esc(t(s.v)) + '</dd></div>';
      });
      html += '</dl>';
      html += '<p class="ty-principle">' + esc(t(ty.principle)) + '</p>';
      html += '<div class="ty-lists">';
      html += '<div><p class="ty-list-h">' + esc(u('prosH')) + '</p><ul class="ty-list ty-pros">';
      (ty.pros[lang()] || ty.pros.ko).forEach(function (x) { html += '<li>' + esc(x) + '</li>'; });
      html += '</ul></div>';
      html += '<div><p class="ty-list-h">' + esc(u('consH')) + '</p><ul class="ty-list ty-cons">';
      (ty.cons[lang()] || ty.cons.ko).forEach(function (x) { html += '<li>' + esc(x) + '</li>'; });
      html += '</ul></div></div>';
      html += '<div><p class="ty-list-h">' + esc(u('modelsH')) + '</p><div class="ty-models">';
      ty.models.forEach(function (m) {
        var badge = m.s === 'sale' ? u('badgeSale') : m.s === 'plan' ? u('badgePlan') : (lang() === 'ko' ? '미판매' : 'none');
        html += '<span class="md is-' + (m.s || 'sale') + '"><b>' + esc(typeof m.n === 'string' ? m.n : t(m.n)) + '</b>' +
          (m.meta ? '<span>' + esc(t(m.meta)) + '</span>' : '') +
          '<i>' + esc(badge) + '</i></span>';
      });
      html += '</div></div>';
      html += '<p class="ptx-src" style="margin-top:2px;padding-top:8px">' + esc(t(ty.src)) + '</p>';
      html += '</article>';
    });
    cardsEl.innerHTML = html;
  }

  function renderPresets() {
    var html = '';
    PRESETS.forEach(function (p) {
      var on = active && active.id === p.id;
      html += '<button class="ps-card is-' + p.cls + (on ? ' is-on' : '') + '" type="button" data-preset="' + p.id + '">';
      html += '<span class="ps-top"><span class="ps-type">' + esc(p.type) + '</span>' +
        '<span class="ps-name">' + esc(t(p.name)) + '</span>' +
        '<span class="ps-badge">' + esc(t(p.badge)) + '</span></span>';
      html += '<span class="ps-sub">' + esc(t(p.body)) + '</span>';
      html += '<span class="ps-specs">';
      p.specs.forEach(function (s) {
        html += '<span class="ps-row"><span class="ps-k">' + esc(t(s.k)) + '</span>' +
          '<span class="ps-v">' + esc(t(s.v)) + (s.n ? '<small>' + esc(t(s.n)) + '</small>' : '') + '</span></span>';
      });
      html += '</span>';
      html += '<span class="ps-foot"><em>' + esc(t(p.chart)) + '</em>' +
        (on ? '<span class="ps-on">· ' + esc(u('highlighted')) + '</span>' : '') +
        '<span class="ps-go">' + esc(on ? u('again') : u('goSee')) + '</span></span>';
      html += '</button>';
    });
    presetsEl.innerHTML = html;
    jumpBtn.hidden = !active;
    leadEl.textContent = u('lead');
    srcPresetsEl.innerHTML = esc(u('srcPresets')) + '<br>' +
      PRESETS.map(function (p) { return '<b>' + esc(t(p.name)) + '</b> — ' + esc(t(p.src)); }).join('<br>');
  }

  function renderAll() {
    renderTexts();
    renderMatrix();
    renderCards();
    renderPresets();
    srcTypesEl.textContent = u('srcTypes');
  }

  function setTab(id) {
    currentTab = id;
    var tabs = root.querySelectorAll('.ptx-tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-ptx-tab') === id;
      tabs[i].classList.toggle('is-on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var panes = root.querySelectorAll('.ptx-pane');
    for (var j = 0; j < panes.length; j++) {
      panes[j].classList.toggle('is-on', panes[j].getAttribute('data-ptx-pane') === id);
    }
    root.querySelector('.ptx-body').scrollTop = 0;
  }

  /* ------------------------------------------------------------ 강조 · 이동 */
  function applyHighlight() {
    var box = document.getElementById('compareBars');
    if (!box) return;
    var names = active ? active.match : null;
    var bars = box.querySelectorAll('.cbar');
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var nm = b.querySelector('.cname');
      var text = nm ? (nm.textContent || '').replace(/^\s+|\s+$/g, '') : '';
      var hit = false;
      if (names) {
        for (var j = 0; j < names.length; j++) {
          if (text.indexOf(names[j]) === 0) { hit = true; break; }
        }
      }
      if (hit) b.classList.add('is-hl'); else b.classList.remove('is-hl');
    }
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2200);
  }

  function applyPreset(p) {
    active = p;
    if (window.__studio && window.__studio.ready) {
      try { window.__studio.select(p.part); } catch (e) { /* 스튜디오 준비 전이면 무시 */ }
    }
    applyHighlight();
    renderPresets();
  }

  function openPanel(tab) {
    if (!root) return;
    lastFocus = document.activeElement;
    // 다른 모달(도움말 등)이 열려 있으면 닫고 시작한다
    var others = document.querySelectorAll('.modal');
    for (var i = 0; i < others.length; i++) others[i].hidden = true;
    root.hidden = false;
    document.body.classList.add('is-ptx-open');
    renderAll();
    setTab(tab || currentTab);
    if (active) applyHighlight();
    var shell = root.querySelector('.ptx-shell');
    if (shell && shell.focus) shell.focus();
  }

  function closePanel() {
    if (!root) return;
    root.hidden = true;
    document.body.classList.remove('is-ptx-open');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function jump() {
    var p = active;
    closePanel();
    if (p) toast(t(p.name) + u('toast'));
  }

  /* ---------------------------------------------------------------- 초기화 */
  function init() {
    root = document.getElementById('ptx');
    if (!root) return;
    matrixEl = document.getElementById('ptxMatrix');
    cardsEl = document.getElementById('ptxCards');
    srcTypesEl = document.getElementById('ptxSrc');
    presetsEl = document.getElementById('ptxPresets');
    srcPresetsEl = document.getElementById('ptxPresetSrc');
    leadEl = document.getElementById('ptxLead');
    jumpBtn = document.getElementById('ptxJump');
    closeBtn = document.getElementById('ptxClose');

    var topBtn = document.getElementById('pt5Btn');
    if (topBtn) topBtn.addEventListener('click', function () { openPanel('types'); });
    closeBtn.addEventListener('click', closePanel);
    jumpBtn.addEventListener('click', jump);

    root.addEventListener('click', function (e) {
      if (e.target === root) { closePanel(); return; }
      var tab = e.target.closest ? e.target.closest('.ptx-tab') : null;
      if (tab) { setTab(tab.getAttribute('data-ptx-tab')); return; }
      var card = e.target.closest ? e.target.closest('.ps-card') : null;
      if (card) {
        var id = card.getAttribute('data-preset');
        for (var i = 0; i < PRESETS.length; i++) {
          if (PRESETS[i].id === id) { applyPreset(PRESETS[i]); break; }
        }
      }
    });

    // 상세 패널 비교 막대가 다시 그려져도 강조를 유지한다 (언어 전환·부품 이동 포함)
    var bars = document.getElementById('compareBars');
    if (bars && window.MutationObserver) {
      new MutationObserver(function () { if (active) applyHighlight(); })
        .observe(bars, { childList: true, subtree: false });
    }
    // 언어 전환 감지
    var app = document.getElementById('app');
    if (app && window.MutationObserver) {
      new MutationObserver(function () {
        if (!root.hidden) renderAll();
        else if (active) applyHighlight();
      }).observe(app, { attributes: true, attributeFilter: ['data-lang'] });
    }

    // 키보드: 오버레이가 열려 있으면 스튜디오 단축키를 막는다 (capture 단계)
    window.addEventListener('keydown', function (e) {
      if (!root) return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
      if (root.hidden) {
        if (e.key === '5') { e.preventDefault(); openPanel(currentTab); }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePanel(); return; }
      if (e.key === 'Tab') {
        // 오버레이 안에서만 포커스가 돌게 한다
        var f = root.querySelectorAll('button:not([hidden]), [href], [tabindex]:not([tabindex="-1"])');
        var list = [];
        for (var i = 0; i < f.length; i++) {
          if (f[i].offsetParent !== null && !f[i].disabled) list.push(f[i]);
        }
        if (!list.length) return;
        var first = list[0], last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (e.key === '5') { e.preventDefault(); e.stopPropagation(); closePanel(); return; }
      var k = String(e.key).toLowerCase();
      if ('1234567890glcfe'.indexOf(k) >= 0 || e.key.indexOf('Arrow') === 0) {
        e.stopPropagation();
      }
    }, true);

    renderTexts();
    if (jumpBtn) jumpBtn.hidden = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
