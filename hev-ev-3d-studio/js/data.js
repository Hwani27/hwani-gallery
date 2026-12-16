/* ==========================================================================
   HEV vs EV 구동계 3D 분해 스튜디오 — 콘텐츠 데이터
   · 제원 출처: 현대 그랜저 Hybrid 카탈로그, 기아 쏘렌토/레이 EV 제원,
     테슬라 모델 Y 환경부 인증, 아이오닉 5 카탈로그(2025~26년형 기준)
   ========================================================================== */
(function () {
  'use strict';

  var D = {};

  /* ---------------------------------------------------------------- UI 문구 */
  D.ui = {
    ko: {
      title: 'HEV vs EV 구동계 3D 분해 스튜디오',
      modeHev: 'HEV', modeEv: 'EV', modeCompare: '나란히',
      labels: '라벨', walk: '걷기', shot: '촬영',
      tabFlow: '동력 흐름', tabCam: '카메라',
      secPt: '파워트레인 선택', secExplode: '분해 뷰', secFlow: '동력 흐름 시뮬레이션', secCam: '카메라 · 뷰',
      hevLong: '직병렬 하이브리드', evLong: '순수 전기 (E-GMP)',
      hevNote: '엔진 + 모터, 주유로 달린다', evNote: '배터리 + e-Axle, 플러그로 달린다',
      sysPower: '시스템 출력', range: '1회 주행거리', refill: '충전·주유',
      explodeAll: '전체 분해', explodeLabel: '부품 간격',
      explodeHint: '슬라이더를 올리면 부품이 제자리에서 벌어지며 내부 결합 관계가 드러납니다.',
      flowEvDrive: 'EV 주행', flowHevRegen: 'HEV 회생제동', flowHevBoost: '엔진+모터 가속', flowEvCharge: '급속 충전',
      legendElec: '전기에너지', legendMech: '기계·열에너지', legendCharge: '충전 전력',
      viewOverview: '전체', viewFront: '정면', viewSide: '측면', viewTop: '탑뷰', viewClose: '부품 클로즈업',
      autoRotate: '자동 회전', showStats: '성능 계측 표시',
      realModels: '실사 모델 (GLB)', bodyShell: '반투명 차체',
      camHint: '마우스 드래그로 회전, 휠·핀치로 확대, 두 손가락으로 이동합니다.',
      specTitle: '핵심 제원', roleTitle: '역할', tradeoffTitle: '장점과 한계', compareTitle: '국산 실차 비교',
      compareSrc: '출처: 현대·기아 공식 제원, 환경부 KENCIS 인증(2025~26년형). 제원은 트림·휠에 따라 달라집니다.',
      prevPart: '이전 부품', nextPart: '다음 부품',
      partrail: '부품', partrailHint: '부품을 누르면 카메라가 그 부품으로 이동합니다',
      walkHelp: 'W A S D 이동 · 마우스 드래그 시선 · Shift 달리기 · G 종료',
      walkExit: '나가기 (G)', savePng: 'PNG 저장', exitShot: '나가기',
      helpTitle: '이 스튜디오에서 할 수 있는 것',
      h1t: '분해 뷰', h1d: '슬라이더로 부품을 벌려 내부 구조와 결합 관계를 확인합니다.',
      h2t: '동력 흐름', h2d: 'EV 주행·HEV 회생제동·엔진+모터 가속·급속 충전의 에너지 경로가 3D 케이블 위로 흐릅니다.',
      h3t: '부품 상세', h3d: '부품을 클릭하면 카메라가 포커스하고 제원·역할·장단점·국산 실차 비교가 열립니다.',
      h4t: '1인칭 걷기', h4d: 'G 키나 걷기 버튼으로 스튜디오 바닥을 걸어 다니며 플랫폼을 살펴봅니다. 모바일은 조이스틱.',
      h5t: '촬영 · 전체화면', h5d: 'UI를 숨긴 깨끗한 화면을 PNG로 저장하고, 전체화면으로 발표 화면처럼 띄웁니다.',
      helpFoot: '검증 환경: 데스크톱 Chromium · 390×844 모바일. 수치는 삼각형·드로우콜·FPS 실측값입니다.',
      uCmpShort: 'vs', uSp: '직병렬', uEvShort: '순수전기', uSysPs: 'PS 시스템', uKwhBatt: 'kWh 배터리', uKwRear: 'kW 후륜',
      uAbout: '약', uMinRefill: '분 주유', uMinFast: '분 급속', uTri: '삼각형', uCall: '드로우콜',
      partCountUnit: '개', modeNames: { hev: 'HEV 직병렬 하이브리드', ev: 'EV 순수 전기', compare: 'HEV vs EV 나란히' }
    },
    en: {
      title: 'HEV vs EV Powertrain 3D Teardown Studio',
      modeHev: 'HEV', modeEv: 'EV', modeCompare: 'Compare',
      labels: 'Labels', walk: 'Walk', shot: 'Capture',
      tabFlow: 'Power flow', tabCam: 'Camera',
      secPt: 'Choose powertrain', secExplode: 'Exploded view', secFlow: 'Power-flow simulation', secCam: 'Camera · views',
      hevLong: 'Series-parallel hybrid', evLong: 'Battery electric (E-GMP)',
      hevNote: 'Engine + motor, fill it up', evNote: 'Battery + e-Axle, plug it in',
      sysPower: 'System output', range: 'Range per fill', refill: 'Refill',
      explodeAll: 'Explode all', explodeLabel: 'Part spacing',
      explodeHint: 'Raise the slider to separate parts in place and reveal how they are packaged.',
      flowEvDrive: 'EV drive', flowHevRegen: 'HEV regen', flowHevBoost: 'Engine + motor', flowEvCharge: 'Fast charge',
      legendElec: 'Electrical energy', legendMech: 'Mechanical / heat', legendCharge: 'Charging power',
      viewOverview: 'Overview', viewFront: 'Front', viewSide: 'Side', viewTop: 'Top', viewClose: 'Part close-up',
      autoRotate: 'Auto-rotate', showStats: 'Show render stats',
      realModels: 'Real models (GLB)', bodyShell: 'Ghost body',
      camHint: 'Drag to orbit, wheel or pinch to zoom, two fingers to pan.',
      specTitle: 'Specifications', roleTitle: 'Role', tradeoffTitle: 'Strengths & limits', compareTitle: 'Korean-market comparison',
      compareSrc: 'Sources: Hyundai/Kia official specs, Korean MoE KENCIS certification (2025–26 models). Figures vary by trim and wheel.',
      prevPart: 'Previous', nextPart: 'Next',
      partrail: 'Parts', partrailHint: 'Select a part to fly the camera to it',
      walkHelp: 'W A S D move · drag to look · Shift run · G to exit',
      walkExit: 'Exit (G)', savePng: 'Save PNG', exitShot: 'Exit',
      helpTitle: 'What you can do here',
      h1t: 'Exploded view', h1d: 'Slide parts apart to inspect the internal packaging and connections.',
      h2t: 'Power flow', h2d: 'Energy paths for EV drive, HEV regen, combined acceleration and DC fast charging run along 3D cables.',
      h3t: 'Part detail', h3d: 'Click a part to focus the camera and open specs, role, trade-offs and Korean-market figures.',
      h4t: 'First-person walk', h4d: 'Press G or the walk button to walk the studio floor. On mobile, use the joystick.',
      h5t: 'Capture · fullscreen', h5d: 'Save a clean UI-free frame as PNG, or present it fullscreen.',
      helpFoot: 'Verified on desktop Chromium and a 390×844 mobile viewport. Figures are measured triangles, draw calls and FPS.',
      uCmpShort: '', uSp: 'series-parallel', uEvShort: 'battery EV', uSysPs: 'PS total', uKwhBatt: 'kWh pack', uKwRear: 'kW rear',
      uAbout: '~', uMinRefill: 'min to fill', uMinFast: 'min DC', uTri: 'triangles', uCall: 'draw calls',
      partCountUnit: '', modeNames: { hev: 'HEV series-parallel hybrid', ev: 'EV battery electric', compare: 'HEV vs EV side by side' }
    }
  };

  D.toast = {
    ko: {
      captureOn: '촬영 모드 — UI를 숨겼습니다. PNG로 저장하세요.',
      captureOff: '촬영 모드를 종료했습니다.',
      saved: 'PNG를 저장했습니다.',
      walkOn: '1인칭 워크 — 바닥을 걸어 다녀 보세요. G로 종료.',
      walkOff: '1인칭 워크를 종료했습니다.',
      exploded: '전체 분해 100%', assembled: '조립 0%',
      langKo: '한국어로 표시합니다.', langEn: 'Switched to English.',
      fsOff: '전체화면을 지원하지 않는 환경입니다.',
      copied: '현재 뷰를 PNG로 저장했습니다.'
    },
    en: {
      captureOn: 'Capture mode — UI hidden. Save as PNG.',
      captureOff: 'Capture mode closed.',
      saved: 'PNG saved.',
      walkOn: 'First-person walk — explore the floor. Press G to exit.',
      walkOff: 'Walk mode closed.',
      exploded: 'Exploded 100%', assembled: 'Assembled 0%',
      langKo: '표시 언어를 한국어로 바꿨습니다.', langEn: 'Switched to English.',
      fsOff: 'Fullscreen is not available here.',
      copied: 'Current view saved as PNG.'
    }
  };

  /* --------------------------------------------------------------- 동력 흐름 */
  D.flows = {
    'ev-drive': {
      bay: 'ev', color: 'ev', badge: '168 kW',
      label: { ko: 'EV 주행', en: 'EV drive' },
      desc: {
        ko: '배터리 → 리어 e-Axle → 바퀴. 모터가 단독으로 차를 움직이고, 프론트 e-Axle는 2WD에서 분리됩니다.',
        en: 'Battery → rear e-Axle → wheels. The motor alone drives the car; the front e-Axle decouples in 2WD.'
      },
      paths: [
        { label: { ko: '배터리 → 리어 e-Axle', en: 'Battery → rear e-Axle' }, value: '168 kW', pct: 100, color: 'ev', speed: 1.0,
          nodes: [{ part: 'ev-battery', at: [-0.45, 0.09, 0.55] }, { part: 'ev-battery', at: [0, 0.05, -0.1] }, { part: 'ev-axle-rear', at: [0, 0.06, 0.1] }] },
        { label: { ko: '감속기 → 바퀴 토크', en: 'Reduction → wheel torque' }, value: '350 Nm', pct: 84, color: 'ev', speed: 1.15,
          nodes: [{ part: 'ev-axle-rear', at: [0, 0.06, 0] }, { part: 'ev-axle-rear', at: [0.55, 0.02, 0] }, { part: 'ev-wheel-rl', at: [0, 0, 0] }] },
        { label: { ko: '모터 효율', en: 'Motor efficiency' }, value: '97 %', pct: 97, color: 'ev', speed: 0.8,
          nodes: [{ part: 'ev-axle-rear', at: [0.1, 0.16, 0] }, { part: 'ev-axle-front', at: [0, 0.1, 0] }] }
      ]
    },
    'hev-regen': {
      bay: 'hev', color: 'hev', badge: { ko: '44.2 kW 회수', en: '44.2 kW regen' },
      label: { ko: 'HEV 회생제동', en: 'HEV regenerative braking' },
      desc: {
        ko: '바퀴 → 구동모터(발전) → HPCU → 1.49kWh 배터리. 제동 에너지를 버리지 않고 다시 씁니다.',
        en: 'Wheels → motor as generator → HPCU → 1.49 kWh pack. Braking energy is recovered instead of wasted.'
      },
      paths: [
        { label: { ko: '바퀴 → 모터 발전', en: 'Wheels → generator' }, value: '44.2 kW', pct: 62, color: 'hev', speed: 1.12,
          nodes: [{ part: 'hev-wheel-fl', at: [0, 0, 0] }, { part: 'hev-trans', at: [0.6, 0.02, 0] }, { part: 'hev-motor', at: [0.19, 0.05, 0] }] },
        { label: { ko: '모터 → HPCU', en: 'Motor → HPCU' }, value: '3상 교류', pct: 74, color: 'mech', speed: 1.0,
          nodes: [{ part: 'hev-motor', at: [0, 0.16, 0] }, { part: 'hev-hpcu', at: [-0.12, -0.06, 0] }] },
        { label: { ko: 'HPCU → 배터리', en: 'HPCU → battery' }, value: '40 kW 충전', pct: 55, color: 'ev', speed: 0.9,
          nodes: [{ part: 'hev-hpcu', at: [0, -0.06, -0.16] }, { part: 'hev-battery', at: [0.1, 0.08, 0.18] }] }
      ]
    },
    'hev-boost': {
      bay: 'hev', color: 'hev', badge: '230 PS',
      label: { ko: '엔진 + 모터 가속', en: 'Engine + motor acceleration' },
      desc: {
        ko: '엔진 180PS와 모터 60PS를 변속기에서 합쳐 230PS로 바퀴를 돌립니다. 배터리는 순간 출력을 보탭니다.',
        en: 'Engine 180 PS and motor 60 PS merge in the gearbox for 230 PS at the wheels. The pack adds burst power.'
      },
      paths: [
        { label: { ko: '엔진 → 변속기', en: 'Engine → gearbox' }, value: '180 PS', pct: 88, color: 'mech', speed: 0.95,
          nodes: [{ part: 'hev-engine', at: [0.28, 0.02, 0] }, { part: 'hev-trans', at: [-0.36, 0.05, 0] }] },
        { label: { ko: '배터리 → HPCU → 모터', en: 'Battery → HPCU → motor' }, value: '44.2 kW', pct: 58, color: 'ev', speed: 1.3,
          nodes: [{ part: 'hev-battery', at: [0.2, 0.1, 0] }, { part: 'hev-hpcu', at: [0, -0.04, -0.1] }, { part: 'hev-motor', at: [-0.1, 0.14, 0] }] },
        { label: { ko: '합산 → 바퀴', en: 'Combined → wheels' }, value: '230 PS', pct: 100, color: 'hev', speed: 1.05,
          nodes: [{ part: 'hev-trans', at: [0.2, 0.04, 0] }, { part: 'hev-trans', at: [0.62, 0.0, 0] }, { part: 'hev-wheel-fr', at: [0, 0, 0] }] }
      ]
    },
    'ev-charge': {
      bay: 'ev', color: 'charge', badge: '350 kW',
      label: { ko: '급속 충전', en: 'DC fast charging' },
      desc: {
        ko: '충전기 → 충전 포트 → 배터리. 800V 팩이라 같은 전류로 두 배의 전력을 받아 10→80%를 18분에 채웁니다.',
        en: 'Charger → charge port → pack. The 800 V pack takes twice the power per amp, filling 10–80% in 18 minutes.'
      },
      paths: [
        { label: { ko: '충전기 → 포트', en: 'Charger → port' }, value: '350 kW', pct: 100, color: 'charge', speed: 1.5,
          nodes: [{ part: 'ev-charge', at: [0.55, 0.02, 0.3] }, { part: 'ev-charge', at: [0.06, 0.0, 0.1] }] },
        { label: { ko: '포트 → 배터리', en: 'Port → pack' }, value: '800 V', pct: 92, color: 'charge', speed: 1.2,
          nodes: [{ part: 'ev-charge', at: [0, 0, 0] }, { part: 'ev-battery', at: [0.62, 0.06, -0.7] }, { part: 'ev-battery', at: [0.2, 0.04, 0.2] }] },
        { label: { ko: '충전량 10→80%', en: 'Energy 10→80%' }, value: '58.8 kWh', pct: 70, color: 'charge', speed: 0.7,
          nodes: [{ part: 'ev-battery', at: [-0.5, 0.08, 0.7] }, { part: 'ev-battery', at: [-0.5, 0.08, -0.9] }] }
      ]
    }
  };

  /* ------------------------------------------------------------------ 부품 */
  var hev = [
    {
      id: 'hev-engine', bay: 'hev',
      cat: { ko: '엔진', en: 'Engine' },
      name: { ko: '1.6 T-GDi 엔진', en: '1.6 T-GDi Engine' },
      sub: { ko: 'SMARTSTREAM G1.6 TURBO · 1,598 cc', en: 'SMARTSTREAM G1.6 TURBO · 1,598 cc' },
      sum: {
        ko: '하이브리드의 주동력. 저부하에서는 모터에 일을 넘기고, 효율이 좋은 고속·고부하 영역만 맡습니다.',
        en: 'The hybrid’s main engine: it hands low-load work to the motor and keeps the efficient high-speed, high-load band.'
      },
      specs: [
        { k: { ko: '형식', en: 'Type' }, v: { ko: '직렬 4기통 터보', en: 'I4 turbo' } },
        { k: { ko: '배기량', en: 'Displacement' }, v: { ko: '1,598 cc', en: '1,598 cc' } },
        { k: { ko: '최고출력', en: 'Max power' }, v: { ko: '180 PS / 5,500 rpm', en: '180 PS / 5,500 rpm' } },
        { k: { ko: '최대토크', en: 'Max torque' }, v: { ko: '27.0 kgf·m', en: '27.0 kgf·m' } },
        { k: { ko: '연료', en: 'Fuel' }, v: { ko: '가솔린', en: 'Gasoline' } },
        { k: { ko: '위치', en: 'Layout' }, v: { ko: '전방 횡치', en: 'Front, transverse' } }
      ],
      role: {
        ko: '1,598cc 터보 엔진은 180PS를 냅니다. 출발과 정체 구간에서는 엔진을 끄고 모터로만 움직이며, 고속 정속 주행처럼 열효율이 높은 구간에서 직접 바퀴를 돌립니다. 남는 힘은 HSG로 배터리를 충전합니다.',
        en: 'The 1,598 cc turbo makes 180 PS. It shuts off for launches and traffic, letting the motor move the car, then drives the wheels directly at efficient highway cruise. Surplus power charges the pack through the HSG.'
      },
      pros: {
        ko: ['고속 항속 효율이 좋고 주유는 3분', '엔진 폐열로 겨울 난방을 해 배터리 소모가 적음', '구동계 원가가 EV보다 낮음'],
        en: ['Efficient at highway cruise; a 3-minute refill', 'Engine waste heat warms the cabin, saving battery', 'Lower drivetrain cost than a full EV']
      },
      cons: {
        ko: ['저속·정체 구간에서는 효율이 떨어짐', '배출가스·소음·진동이 남는 구조', '촉매·배기 부품이 추가로 필요'],
        en: ['Less efficient at low speed and in traffic', 'Still emits, still makes noise and vibration', 'Needs catalysts and exhaust hardware']
      },
      compare: {
        type: 'bars', unit: 'PS', max: 220, invert: false,
        cap: { ko: '엔진 최고출력 비교 (PS)', en: 'Engine output (PS)' },
        rows: [
          { name: { ko: '그랜저 HEV', en: 'Grandeur HEV' }, value: 180, kind: 'hev' },
          { name: { ko: '쏘렌토 HEV', en: 'Sorento HEV' }, value: 180, kind: 'hev' },
          { name: { ko: '그랜저 2.5 가솔린', en: 'Grandeur 2.5 gas' }, value: 198, kind: 'base' }
        ]
      },
      explode: [0, 1.15, 0.75],
      focus: { dist: 2.3, theta: 0.72, phi: 1.0 }
    },
    {
      id: 'hev-motor', bay: 'hev',
      cat: { ko: '전동', en: 'Electric' },
      name: { ko: '구동모터 · HSG', en: 'Drive motor & HSG' },
      sub: { ko: 'TMED 44.2 kW PMSM + 시동발전기', en: 'TMED 44.2 kW PMSM + starter-generator' },
      sum: {
        ko: '엔진과 변속기 사이에 끼어 출발·가속을 돕고, 제동할 때는 발전기로 돌아섭니다.',
        en: 'Sits between engine and gearbox to launch and assist, then becomes a generator under braking.'
      },
      specs: [
        { k: { ko: '최고출력', en: 'Max power' }, v: { ko: '44.2 kW (60 PS)', en: '44.2 kW (60 PS)' } },
        { k: { ko: '최대토크', en: 'Max torque' }, v: { ko: '264 Nm', en: '264 Nm' } },
        { k: { ko: '형식', en: 'Type' }, v: { ko: '영구자석 동기 (PMSM)', en: 'PMSM' } },
        { k: { ko: '배치', en: 'Layout' }, v: { ko: 'TMED · 엔진-모터-변속기 직결', en: 'TMED: engine-motor-gearbox' } },
        { k: { ko: 'HSG', en: 'HSG' }, v: { ko: '시동 + 발전 겸용', en: 'Start + generate' } },
        { k: { ko: '2026 그랜저', en: '2026 Grandeur' }, v: { ko: '47.7 kW 사양', en: '47.7 kW version' } }
      ],
      role: {
        ko: '44.2kW 모터가 변속기 입력측에 붙어 정차 출발과 저속 구간을 거의 혼자 담당합니다. 급가속에서는 엔진 출력에 60PS를 더하고, 감속 시에는 바퀴 힘으로 발전해 배터리를 채웁니다. 2026년형 그랜저는 이 모터를 47.7kW로 키워 시스템 239PS를 냅니다.',
        en: 'The 44.2 kW motor on the gearbox input handles launches and low speed almost alone, adds 60 PS under hard acceleration, and generates from wheel torque when slowing. The 2026 Grandeur raises it to 47.7 kW for a 239 PS system.'
      },
      pros: {
        ko: ['출발·저속을 전기로 처리해 연비와 정숙성 확보', '제동 에너지를 버리지 않고 회수', '엔진을 켜지 않고도 시동·발진 가능'],
        en: ['Electric launches improve economy and refinement', 'Recovers braking energy instead of wasting it', 'Can start and creep without the engine']
      },
      cons: {
        ko: ['출력이 작아 단독 EV 주행은 저속·짧은 구간', '작은 배터리 때문에 회수할 수 있는 양이 제한', '고속 구간에서는 모터가 거의 개입하지 못함'],
        en: ['Small output limits pure-electric running to low speed', 'The tiny pack caps how much can be recovered', 'Barely contributes at highway speed']
      },
      compare: {
        type: 'bars', unit: 'kW', max: 180, invert: false,
        cap: { ko: '구동모터 최고출력 (kW)', en: 'Traction motor output (kW)' },
        rows: [
          { name: { ko: '그랜저·쏘렌토 HEV', en: 'Grandeur/Sorento HEV' }, value: 44.2, kind: 'hev' },
          { name: { ko: '레이 EV', en: 'Ray EV' }, value: 64.3, kind: 'base' },
          { name: { ko: '아이오닉 5 후륜', en: 'IONIQ 5 rear' }, value: 168, kind: 'base' }
        ]
      },
      explode: [0.55, 0.28, 1.0],
      focus: { dist: 1.8, theta: 0.36, phi: 1.1 }
    },
    {
      id: 'hev-hpcu', bay: 'hev',
      cat: { ko: '전장', en: 'Electronics' },
      name: { ko: '인버터 · HPCU', en: 'Inverter / HPCU' },
      sub: { ko: 'HYBRID POWER CONTROL UNIT', en: 'HYBRID POWER CONTROL UNIT' },
      sum: {
        ko: '배터리의 직류를 모터용 3상 교류로 바꾸고 12V 전장까지 관리하는 통합 제어 장치입니다.',
        en: 'One box that converts DC to three-phase AC for the motor and manages the 12 V system too.'
      },
      specs: [
        { k: { ko: '통합 기능', en: 'Integrated' }, v: { ko: '인버터 + LDC + BMS', en: 'Inverter + LDC + BMS' } },
        { k: { ko: '냉각', en: 'Cooling' }, v: { ko: '수냉', en: 'Liquid-cooled' } },
        { k: { ko: '연결', en: 'Connection' }, v: { ko: '3상 고전압 케이블', en: '3-phase HV cable' } },
        { k: { ko: '위치', en: 'Position' }, v: { ko: '엔진룸 상단', en: 'Top of engine bay' } }
      ],
      role: {
        ko: '가속 시 배터리 전력을 모터로, 회생제동 시 모터 발전 전력을 배터리로 흘려보냅니다. 12V 배터리를 충전하는 LDC와 배터리 관리 기능을 한 상자에 모아 배선과 무게를 줄였습니다. 발열이 커서 엔진 냉각수와 별도의 루프로 식힙니다.',
        en: 'Routes pack power to the motor and regen power back to the pack. It also houses the LDC that charges the 12 V battery and the battery-management electronics, cutting wiring and weight. Because it runs hot, it has its own coolant loop.'
      },
      pros: {
        ko: ['인버터·LDC·BMS 통합으로 배선과 무게 절감', '고전압 부품을 한 곳에 모아 정비 동선 단순', '수냉으로 연속 부하에 강함'],
        en: ['Integration cuts wiring and weight', 'HV service points concentrated in one place', 'Liquid cooling sustains continuous load']
      },
      cons: {
        ko: ['고장 시 인버터와 12V 공급이 함께 멈춤', '엔진룸 고온에서 냉각 부담이 큼', 'EV의 ICCU보다 충전 기능이 없어 확장성이 낮음'],
        en: ['A failure takes down both inverter and 12 V supply', 'High engine-bay heat adds cooling load', 'No charging function, unlike an EV ICCU']
      },
      compare: {
        type: 'pair',
        cap: { ko: 'HEV HPCU vs EV ICCU 구성', en: 'HEV HPCU vs EV ICCU' },
        rows: [
          { label: { ko: '인버터', en: 'Inverter' }, hev: { ko: '모터 1대분', en: 'One motor' }, ev: { ko: '전·후륜 2대분', en: 'Front + rear' } },
          { label: { ko: 'DC-DC (LDC)', en: 'DC-DC (LDC)' }, hev: { ko: 'HPCU에 통합', en: 'Inside HPCU' }, ev: { ko: 'ICCU에 통합', en: 'Inside ICCU' } },
          { label: { ko: '완속 충전 OBC', en: 'On-board charger' }, hev: { ko: '없음 (외부 충전 불가)', en: 'None (no plug-in)' }, ev: { ko: 'ICCU에 통합', en: 'Inside ICCU' } }
        ]
      },
      explode: [0, 0.95, 0.35],
      focus: { dist: 1.5, theta: 0.9, phi: 0.92 }
    },
    {
      id: 'hev-battery', bay: 'hev',
      cat: { ko: '에너지', en: 'Energy' },
      name: { ko: '하이브리드 배터리 1.49 kWh', en: 'Hybrid battery 1.49 kWh' },
      sub: { ko: 'LITHIUM-ION POLYMER · UNDER 2ND ROW', en: 'LITHIUM-ION POLYMER · UNDER 2ND ROW' },
      sum: {
        ko: '충전구가 없는 대신 엔진과 회생제동으로만 채우는 1.49kWh 완충 버퍼입니다.',
        en: 'A 1.49 kWh buffer with no plug: it is filled only by the engine and by regenerative braking.'
      },
      specs: [
        { k: { ko: '용량', en: 'Capacity' }, v: { ko: '1.49 kWh', en: '1.49 kWh' } },
        { k: { ko: '화학', en: 'Chemistry' }, v: { ko: '리튬이온 폴리머', en: 'Li-ion polymer' } },
        { k: { ko: '위치', en: 'Position' }, v: { ko: '2열 시트 하부', en: 'Under 2nd row' } },
        { k: { ko: '충전원', en: 'Charged by' }, v: { ko: '엔진 · 회생제동', en: 'Engine, regen' } },
        { k: { ko: '외부 충전', en: 'Plug-in' }, v: { ko: '불가', en: 'Not supported' } }
      ],
      role: {
        ko: '2열 시트 아래에 눕혀 넣은 작은 팩입니다. EV처럼 외부에서 충전하지 않고 발전기와 제동 회수 전력으로만 채우기 때문에, 용량은 작지만 충·방전을 아주 자주 합니다. 이 버퍼가 있어야 엔진을 끄고 출발하고, 가속할 때 힘을 보탤 수 있습니다.',
        en: 'A small pack laid under the second row. It is never plugged in; the generator and regen top it up, so it cycles constantly despite its size. This buffer is what allows engine-off launches and torque fill.'
      },
      pros: {
        ko: ['무게·원가 부담이 작아 가격과 연비에 유리', '시트 아래 배치로 트렁크 공간을 지킴', '충·방전을 자주 해도 수명 설계가 단순'],
        en: ['Small weight and cost help price and economy', 'Under-seat packaging keeps the boot', 'Frequent shallow cycling is easy to manage']
      },
      cons: {
        ko: ['EV 주행 거리가 1~2km 수준에 그침', '고출력 가속을 오래 유지하기 어려움', '외부 충전이 안 돼 전기 요금 혜택이 없음'],
        en: ['EV range is only a kilometre or two', 'Cannot sustain repeated hard acceleration', 'No plug means no cheap home charging']
      },
      compare: {
        type: 'bars', unit: 'kWh', max: 90, invert: false,
        cap: { ko: '탑재 배터리 용량 (kWh)', en: 'Battery capacity (kWh)' },
        rows: [
          { name: { ko: '그랜저 HEV', en: 'Grandeur HEV' }, value: 1.49, kind: 'hev' },
          { name: { ko: '쏘렌토 HEV', en: 'Sorento HEV' }, value: 1.49, kind: 'hev' },
          { name: { ko: '레이 EV (LFP)', en: 'Ray EV (LFP)' }, value: 35.2, kind: 'base' },
          { name: { ko: '모델 Y RWD (LFP)', en: 'Model Y RWD (LFP)' }, value: 62.1, kind: 'base' },
          { name: { ko: '아이오닉 5 (NCM)', en: 'IONIQ 5 (NCM)' }, value: 84.0, kind: 'base' }
        ]
      },
      explode: [0, 0.75, -0.55],
      focus: { dist: 2.2, theta: 2.4, phi: 1.02 }
    },
    {
      id: 'hev-trans', bay: 'hev',
      cat: { ko: '구동', en: 'Drive' },
      name: { ko: '6단 자동변속기 · 감속기', en: '6-speed automatic & final drive' },
      sub: { ko: '6AT · TORQUE CONVERTER · FWD', en: '6AT · TORQUE CONVERTER · FWD' },
      sum: {
        ko: '모터와 엔진의 힘을 하나로 합쳐 6단 기어비로 바퀴에 전달합니다.',
        en: 'Combines engine and motor torque and sends it to the wheels through six ratios.'
      },
      specs: [
        { k: { ko: '형식', en: 'Type' }, v: { ko: '6단 자동 (토크컨버터)', en: '6-speed automatic' } },
        { k: { ko: '구동', en: 'Drive' }, v: { ko: '전륜 (FWD)', en: 'FWD' } },
        { k: { ko: '모터 위치', en: 'Motor position' }, v: { ko: '변속기 입력측', en: 'Gearbox input' } },
        { k: { ko: '통합', en: 'Integrated' }, v: { ko: '감속·차동기어', en: 'Final drive + diff' } }
      ],
      role: {
        ko: 'TMED 구조에서 모터가 변속기 앞에 직결되어, 엔진과 모터의 회전을 합쳐 6단 기어비로 바퀴에 전달합니다. 저속에서는 낮은 기어로 토크를 키우고, 고속에서는 높은 기어로 엔진 회전수를 낮춰 효율을 지킵니다. EV의 단속 감속기와 달리 변속 충격과 동력 손실이 남습니다.',
        en: 'In TMED the motor sits ahead of the gearbox, merging engine and motor speed into six ratios. Low gears multiply torque, tall gears drop engine rpm at cruise. Unlike an EV’s single-speed reduction, it brings shift shock and parasitic loss.'
      },
      pros: {
        ko: ['기어비로 엔진 효율 구간을 넓게 사용', '고속 항속에서 모터 회전수 부담이 작음', '경사로에서 토크 여유가 큼'],
        en: ['Ratios keep the engine in its efficient band', 'Low motor rpm at highway cruise', 'Plenty of torque margin on grades']
      },
      cons: {
        ko: ['변속 충격과 동력 손실이 단속 감속기보다 큼', '부품 수가 많아 무게·원가·정비 요소 증가', '오일 교환 등 소모성 정비가 필요'],
        en: ['More shift shock and loss than a single-speed', 'More parts, weight, cost and service items', 'Needs fluid changes']
      },
      compare: {
        type: 'pair',
        cap: { ko: 'HEV 변속기 vs EV 감속기', en: 'HEV gearbox vs EV reduction' },
        rows: [
          { label: { ko: '변속 단수', en: 'Ratios' }, hev: { ko: '6단 자동', en: '6-speed AT' }, ev: { ko: '단속 감속기 1단', en: 'Single speed' } },
          { label: { ko: '동력 손실', en: 'Losses' }, hev: { ko: '상대적으로 큼', en: 'Higher' }, ev: { ko: '작음', en: 'Lower' } },
          { label: { ko: '정비 요소', en: 'Service' }, hev: { ko: '오일·클러치', en: 'Fluid, clutches' }, ev: { ko: '감속기 오일만', en: 'Reduction oil only' } }
        ]
      },
      explode: [0.85, 0.15, 0.35],
      focus: { dist: 1.7, theta: 0.5, phi: 1.12 }
    },
    {
      id: 'hev-tank', bay: 'hev',
      cat: { ko: '에너지', en: 'Energy' },
      name: { ko: '연료탱크 50 L', en: 'Fuel tank 50 L' },
      sub: { ko: 'GASOLINE · 50 LITRES · 900 km', en: 'GASOLINE · 50 LITRES · 900 km' },
      sum: {
        ko: '이 차의 충전 인프라입니다. 가득 채우면 900km, 채우는 데 3분입니다.',
        en: 'This car’s charging network: 900 km per fill, and a fill takes three minutes.'
      },
      specs: [
        { k: { ko: '용량', en: 'Capacity' }, v: { ko: '50 L', en: '50 L' } },
        { k: { ko: '복합연비', en: 'Combined economy' }, v: { ko: '18.0 km/L (18인치)', en: '18.0 km/L (18")' } },
        { k: { ko: '1회 주유', en: 'Range' }, v: { ko: '약 900 km', en: '~900 km' } },
        { k: { ko: '위치', en: 'Position' }, v: { ko: '후석 하부', en: 'Under rear seat' } }
      ],
      role: {
        ko: '뒷좌석 아래·후륜 앞에 놓인 50L 탱크입니다. EV의 배터리 팩과 비슷한 자리를 차지하지만, 채우는 데 3분이면 되고 날씨의 영향을 거의 받지 않습니다. 연료가 줄면 무게도 함께 줄어 장거리에서 효율이 좋아집니다.',
        en: 'A 50 L tank under the rear seat, ahead of the rear axle. It occupies space similar to an EV pack but refills in three minutes and barely cares about the weather. Weight falls as fuel burns, helping long-run economy.'
      },
      pros: {
        ko: ['주유 3분, 1회 900km', '추위에도 주행거리 손실이 거의 없음', '충전기 없는 지역에서도 부담 없음'],
        en: ['3-minute fill, 900 km range', 'Almost no cold-weather range loss', 'Works where there are no chargers']
      },
      cons: {
        ko: ['연료비가 전기 충전보다 비쌈', '탱크·배관이 공간과 무게를 차지', '주행 중 배출가스가 발생'],
        en: ['Fuel costs more than home charging', 'Tank and plumbing take space and weight', 'Emits while driving']
      },
      compare: {
        type: 'bars', unit: 'km', max: 1000, invert: false,
        cap: { ko: '1회 주유·충전 주행거리 (km)', en: 'Range per fill / charge (km)' },
        rows: [
          { name: { ko: '쏘렌토 HEV', en: 'Sorento HEV' }, value: 958, kind: 'hev' },
          { name: { ko: '그랜저 HEV', en: 'Grandeur HEV' }, value: 900, kind: 'hev' },
          { name: { ko: '아이오닉 5', en: 'IONIQ 5' }, value: 485, kind: 'base' },
          { name: { ko: '레이 EV', en: 'Ray EV' }, value: 205, kind: 'base' }
        ]
      },
      explode: [0, 0.62, -0.95],
      focus: { dist: 2.1, theta: 2.9, phi: 1.12 }
    },
    {
      id: 'hev-exhaust', bay: 'hev',
      cat: { ko: '배기', en: 'Exhaust' },
      name: { ko: '배기계', en: 'Exhaust system' },
      sub: { ko: 'DOWNPIPE · CATALYST · MUFFLER', en: 'DOWNPIPE · CATALYST · MUFFLER' },
      sum: {
        ko: '촉매와 소음기로 배출가스와 소리를 다스립니다. EV에는 통째로 없는 부품입니다.',
        en: 'Catalyst and muffler handle emissions and noise — hardware an EV simply does not have.'
      },
      specs: [
        { k: { ko: '구성', en: 'Parts' }, v: { ko: '다운파이프·촉매·소음기', en: 'Downpipe, catalyst, muffler' } },
        { k: { ko: '재질', en: 'Material' }, v: { ko: '스테인리스', en: 'Stainless steel' } },
        { k: { ko: '위치', en: 'Position' }, v: { ko: '플로어 하부 우측', en: 'Underfloor, right' } },
        { k: { ko: '규제', en: 'Standard' }, v: { ko: '유로 6 대응', en: 'Euro 6' } }
      ],
      role: {
        ko: '다운파이프에서 촉매를 거쳐 소음기로 이어지는 배기 라인입니다. 냉간 시동 때 촉매를 빨리 데워야 규제를 맞출 수 있고, 배기 저항과 무게는 연비에 직접 영향을 줍니다. EV에는 이 라인과 촉매, 소음기가 모두 없습니다.',
        en: 'The line runs from downpipe through catalyst to muffler. Cold starts need fast catalyst light-off to meet limits, while backpressure and weight hurt economy. An EV has none of this.'
      },
      pros: {
        ko: ['부품이 단순하고 교체 비용이 낮음', '엔진 열을 난방과 촉매 승온에 재사용', '소음기를 키워 정숙성을 확보할 수 있음'],
        en: ['Simple parts with low replacement cost', 'Engine heat reused for cabin and catalyst', 'A larger muffler can buy refinement']
      },
      cons: {
        ko: ['배출가스·소음 규제 대응 부담', '무게와 배기 저항으로 연비 손실', '바닥 공간을 차지해 배터리 배치를 방해'],
        en: ['Emissions and noise compliance burden', 'Weight and backpressure cost economy', 'Eats floor space that an EV uses for cells']
      },
      compare: {
        type: 'pair',
        cap: { ko: 'HEV vs EV 배기 계통', en: 'HEV vs EV exhaust' },
        rows: [
          { label: { ko: '배기 라인', en: 'Exhaust line' }, hev: { ko: '있음', en: 'Fitted' }, ev: { ko: '없음', en: 'None' } },
          { label: { ko: '촉매·소음기', en: 'Catalyst / muffler' }, hev: { ko: '있음', en: 'Fitted' }, ev: { ko: '없음', en: 'None' } },
          { label: { ko: '주행 중 배출가스', en: 'Tailpipe emissions' }, hev: { ko: '발생', en: 'Yes' }, ev: { ko: '0', en: 'Zero' } }
        ]
      },
      explode: [0.95, 0.2, -0.5],
      focus: { dist: 2.4, theta: -0.6, phi: 1.25 }
    },
    {
      id: 'hev-cooling', bay: 'hev',
      cat: { ko: '열관리', en: 'Thermal' },
      name: { ko: '냉각 · 열관리', en: 'Cooling & thermal' },
      sub: { ko: 'RADIATOR · FAN · TWO COOLANT LOOPS', en: 'RADIATOR · FAN · TWO COOLANT LOOPS' },
      sum: {
        ko: '엔진과 전동부를 다른 온도로 관리하고, 겨울 난방은 엔진 폐열로 해결합니다.',
        en: 'Keeps engine and electrics at different temperatures, and warms the cabin with engine waste heat.'
      },
      specs: [
        { k: { ko: '구성', en: 'Parts' }, v: { ko: '라디에이터·팬·펌프·히터코어', en: 'Radiator, fan, pump, heater core' } },
        { k: { ko: '루프', en: 'Loops' }, v: { ko: '엔진 / 전동부 2계통', en: 'Engine + electrics' } },
        { k: { ko: '난방 열원', en: 'Cabin heat' }, v: { ko: '엔진 폐열', en: 'Engine waste heat' } }
      ],
      role: {
        ko: '엔진 냉각수 루프와 모터·HPCU 루프를 나눠 운영합니다. 겨울에는 엔진 폐열을 그대로 실내 난방에 쓰기 때문에, EV처럼 배터리 전력으로 난방하지 않아 주행거리 손실이 작습니다. 이 구조가 하이브리드가 추위에 강한 이유입니다.',
        en: 'Separate loops cool the engine and the motor/HPCU. In winter, engine waste heat warms the cabin directly, so range does not drop the way it can in an EV that heats with the pack. That is why hybrids shrug off the cold.'
      },
      pros: {
        ko: ['겨울 난방에 배터리를 쓰지 않음', '부품 온도를 좁은 범위로 유지', '엔진 예열 후에는 여유 있는 열관리'],
        en: ['No battery drain for cabin heat', 'Tight component temperature control', 'Comfortable thermal margin once warm']
      },
      cons: {
        ko: ['루프가 둘로 늘어 배관·호스가 복잡', '엔진 예열 전에는 효율과 난방이 모두 약함', '모터·인버터 냉각 부품이 추가로 필요'],
        en: ['Two loops mean complex plumbing', 'Weak efficiency and heat before warm-up', 'Extra hardware to cool motor and inverter']
      },
      compare: {
        type: 'pair',
        cap: { ko: 'HEV vs EV 열관리', en: 'HEV vs EV thermal' },
        rows: [
          { label: { ko: '난방 열원', en: 'Cabin heat' }, hev: { ko: '엔진 폐열', en: 'Engine waste heat' }, ev: { ko: '히트펌프 + PTC', en: 'Heat pump + PTC' } },
          { label: { ko: '배터리 냉각', en: 'Pack cooling' }, hev: { ko: '공랭 수준', en: 'Minimal' }, ev: { ko: '필수 (수냉)', en: 'Essential' } },
          { label: { ko: '겨울 손실', en: 'Winter loss' }, hev: { ko: '작음', en: 'Small' }, ev: { ko: '큼 (히트펌프로 완화)', en: 'Larger' } }
        ]
      },
      explode: [0.55, 0.7, 1.1],
      focus: { dist: 2.0, theta: 0.15, phi: 1.05 }
    },
    {
      id: 'hev-chassis', bay: 'hev',
      cat: { ko: '차체', en: 'Body' },
      name: { ko: '차체 · 서스펜션', en: 'Body & suspension' },
      sub: { ko: 'McPHERSON / MULTI-LINK · 1,670 kg', en: 'McPHERSON / MULTI-LINK · 1,670 kg' },
      sum: {
        ko: '엔진·모터·탱크를 얹는 내연기관 기반 플랫폼입니다. 배터리는 작아 바닥 구조를 바꾸지 않아도 됩니다.',
        en: 'An ICE-based platform carrying engine, motor and tank; the small pack means the floor need not change.'
      },
      specs: [
        { k: { ko: '구동', en: 'Drive' }, v: { ko: '전륜 (FWD)', en: 'FWD' } },
        { k: { ko: '서스펜션', en: 'Suspension' }, v: { ko: '맥퍼슨 / 멀티링크', en: 'MacPherson / multi-link' } },
        { k: { ko: '공차중량', en: 'Curb weight' }, v: { ko: '1,670 kg', en: '1,670 kg' } },
        { k: { ko: '휠베이스', en: 'Wheelbase' }, v: { ko: '2,895 mm', en: '2,895 mm' } }
      ],
      role: {
        ko: '전륜 맥퍼슨·후륜 멀티링크에 엔진 마운트와 배기 행거를 더한 구조입니다. 엔진과 변속기 질량이 앞쪽에 몰려 앞뒤 무게 배분이 앞으로 치우치고, 배터리 팩을 바닥에 깔 수 없습니다. 대신 기존 생산 라인을 그대로 쓸 수 있어 원가가 낮습니다.',
        en: 'MacPherson struts and a multi-link rear, plus engine mounts and exhaust hangers. Engine and gearbox mass sits up front, so weight bias is nose-heavy and the pack cannot go in the floor. In exchange, existing lines and tooling keep cost down.'
      },
      pros: {
        ko: ['내연기관 플랫폼을 크게 바꾸지 않고 개발', '생산 라인 재사용으로 원가가 낮음', '탱크·엔진 위치로 무게 배분 조정 가능'],
        en: ['Develops from an existing ICE platform', 'Shared lines keep costs low', 'Tank and engine placement can tune balance']
      },
      cons: {
        ko: ['배터리를 바닥에 못 깔아 무게중심이 높음', '실내 바닥 터널이 남아 공간 효율이 낮음', '전동화 전용 설계보다 강성 확보가 어려움'],
        en: ['Higher centre of gravity without a floor pack', 'Floor tunnel remains, reducing space', 'Less stiffness than a dedicated EV platform']
      },
      compare: {
        type: 'pair',
        cap: { ko: 'HEV vs EV 플랫폼', en: 'HEV vs EV platform' },
        rows: [
          { label: { ko: '플랫폼', en: 'Platform' }, hev: { ko: '내연기관 기반', en: 'ICE-based' }, ev: { ko: '전동화 전용 (E-GMP)', en: 'Dedicated EV' } },
          { label: { ko: '실내 바닥', en: 'Floor' }, hev: { ko: '터널 있음', en: 'Tunnel' }, ev: { ko: '평평', en: 'Flat' } },
          { label: { ko: '무게중심', en: 'Centre of gravity' }, hev: { ko: '높음', en: 'Higher' }, ev: { ko: '낮음', en: 'Lower' } }
        ]
      },
      explode: [0, 0.02, 0],
      focus: { dist: 5.6, theta: 0.85, phi: 0.95 }
    }
  ];

  var ev = [
    {
      id: 'ev-battery', bay: 'ev',
      cat: { ko: '에너지', en: 'Energy' },
      name: { ko: '배터리 팩 84.0 kWh', en: 'Battery pack 84.0 kWh' },
      sub: { ko: '800 V NCM · SKATEBOARD FLOOR PACK', en: '800 V NCM · SKATEBOARD FLOOR PACK' },
      sum: {
        ko: '차체 바닥 전체가 배터리인 스케이트보드 플랫폼의 핵심. 800V로 급속 충전을 빠르게 합니다.',
        en: 'The floor-wide pack at the heart of the skateboard platform; 800 V makes fast charging quick.'
      },
      specs: [
        { k: { ko: '용량', en: 'Capacity' }, v: { ko: '84.0 kWh', en: '84.0 kWh' } },
        { k: { ko: '화학', en: 'Chemistry' }, v: { ko: '리튬이온 NCM', en: 'Li-ion NCM' } },
        { k: { ko: '시스템 전압', en: 'System voltage' }, v: { ko: '800 V급', en: '800 V class' } },
        { k: { ko: '1회 충전', en: 'Range' }, v: { ko: '485 km (2WD 19″)', en: '485 km (2WD 19")' } },
        { k: { ko: '위치', en: 'Position' }, v: { ko: '차체 바닥 전체', en: 'Full floor' } },
        { k: { ko: '배터리 보증', en: 'Warranty' }, v: { ko: '10년 / 20만 km', en: '10 yr / 200,000 km' } }
      ],
      role: {
        ko: '셀 모듈을 알루미늄 팩에 담아 바닥에 깔았습니다. 무게중심이 낮아지고 앞뒤 배분이 50:50에 가까워지며, 실내 바닥이 평평해집니다. 800V 시스템은 같은 전류로 두 배의 전력을 보내 350kW 급속에서 10→80%를 18분에 채웁니다. 대신 팩 원가가 차 가격의 큰 부분을 차지합니다.',
        en: 'Cell modules sit in an aluminium pack spread across the floor, lowering the centre of gravity, approaching 50:50 balance and flattening the cabin floor. At 800 V the same current carries twice the power, so a 350 kW charger fills 10–80% in 18 minutes — but the pack is a large share of the car’s cost.'
      },
      pros: {
        ko: ['낮은 무게중심과 50:50에 가까운 배분', '800V로 10→80% 18분 급속 충전', '실내 바닥이 평평해 공간 활용이 좋음', '충격을 흡수하는 구조로 차체 강성에 기여'],
        en: ['Low centre of gravity, near 50:50 balance', '10–80% in 18 minutes at 800 V', 'Flat floor frees cabin space', 'Structural pack adds body stiffness']
      },
      cons: {
        ko: ['배터리 원가가 차 가격을 크게 올림', '저온에서 충전·주행 성능이 함께 저하', '사고 시 팩 보호를 위한 추가 구조가 필요'],
        en: ['Pack cost drives the price up', 'Cold weather hurts both charging and range', 'Needs extra crash structure']
      },
      compare: {
        type: 'bars', unit: 'kWh', max: 90, invert: false,
        cap: { ko: '탑재 배터리 용량 (kWh)', en: 'Battery capacity (kWh)' },
        rows: [
          { name: { ko: '그랜저 HEV', en: 'Grandeur HEV' }, value: 1.49, kind: 'hev' },
          { name: { ko: '레이 EV (LFP)', en: 'Ray EV (LFP)' }, value: 35.2, kind: 'base' },
          { name: { ko: '모델 Y RWD (LFP)', en: 'Model Y RWD (LFP)' }, value: 62.1, kind: 'base' },
          { name: { ko: '모델 Y LR (NCM)', en: 'Model Y LR (NCM)' }, value: 81.6, kind: 'base' },
          { name: { ko: '아이오닉 5 (NCM)', en: 'IONIQ 5 (NCM)' }, value: 84.0, kind: 'ev' }
        ]
      },
      explode: [0, 0.4, 0],
      focus: { dist: 3.2, theta: 0.9, phi: 0.82 }
    },
    {
      id: 'ev-axle-rear', bay: 'ev',
      cat: { ko: '구동', en: 'Drive' },
      name: { ko: '리어 e-Axle 168 kW', en: 'Rear e-Axle 168 kW' },
      sub: { ko: 'MOTOR · INVERTER · REDUCTION IN ONE UNIT', en: 'MOTOR · INVERTER · REDUCTION IN ONE UNIT' },
      sum: {
        ko: '모터·인버터·감속기를 한 몸으로 묶어 뒤바퀴로 168kW를 보냅니다.',
        en: 'Motor, inverter and reduction in one unit, sending 168 kW to the rear wheels.'
      },
      specs: [
        { k: { ko: '최고출력', en: 'Max power' }, v: { ko: '168 kW (229 PS)', en: '168 kW (229 PS)' } },
        { k: { ko: '최대토크', en: 'Max torque' }, v: { ko: '350 Nm', en: '350 Nm' } },
        { k: { ko: '구성', en: 'Layout' }, v: { ko: '모터 + 인버터 + 감속기', en: 'Motor + inverter + reduction' } },
        { k: { ko: '구동', en: 'Drive' }, v: { ko: '후륜 (RWD)', en: 'RWD' } },
        { k: { ko: '0→100 km/h', en: '0→100 km/h' }, v: { ko: '7.5초 (2WD LR)', en: '7.5 s (2WD LR)' } },
        { k: { ko: 'AWD 합산', en: 'AWD total' }, v: { ko: '239 kW / 605 Nm', en: '239 kW / 605 Nm' } }
      ],
      role: {
        ko: '영구자석 동기모터에 감속기와 인버터를 붙여 후륜 차축에 통째로 매달았습니다. 배터리의 800V 직류를 인버터가 교류로 바꿔 모터를 돌리고, 단속 감속기가 회전을 줄여 토크를 키웁니다. AWD는 앞축 74kW 유닛과 합쳐 239kW를 냅니다.',
        en: 'A permanent-magnet motor with reduction and inverter hangs on the rear axle as one unit. The inverter turns the pack’s 800 V DC into AC, and a single-speed reduction trades rpm for torque. With the 74 kW front unit, AWD totals 239 kW.'
      },
      pros: {
        ko: ['유닛 하나로 조립·정비가 단순', '저회전부터 최대 토크, 변속 충격 없음', '인버터를 모터에 붙여 케이블 손실 최소화'],
        en: ['One unit simplifies assembly and service', 'Full torque from low rpm, no shift shock', 'Inverter on the motor cuts cable losses']
      },
      cons: {
        ko: ['고속에서 모터 회전수·발열 부담', '감속기 1단이라 최고속이 제한', '고장 시 유닛 전체 교체 비용이 큼'],
        en: ['High motor rpm and heat at speed', 'Single speed caps top speed', 'A failure means replacing the whole unit']
      },
      compare: {
        type: 'bars', unit: 'kW', max: 260, invert: false,
        cap: { ko: '구동모터 출력 비교 (kW)', en: 'Traction motor output (kW)' },
        rows: [
          { name: { ko: '그랜저 HEV 모터', en: 'Grandeur HEV motor' }, value: 44.2, kind: 'hev' },
          { name: { ko: '레이 EV', en: 'Ray EV' }, value: 64.3, kind: 'base' },
          { name: { ko: '아이오닉 5 후륜', en: 'IONIQ 5 rear' }, value: 168, kind: 'ev' },
          { name: { ko: '아이오닉 5 AWD 합산', en: 'IONIQ 5 AWD total' }, value: 239, kind: 'ev' }
        ]
      },
      explode: [0, 0.25, -1.35],
      focus: { dist: 1.9, theta: 2.5, phi: 1.08 }
    },
    {
      id: 'ev-axle-front', bay: 'ev',
      cat: { ko: '구동', en: 'Drive' },
      name: { ko: '프론트 e-Axle 74 kW', en: 'Front e-Axle 74 kW' },
      sub: { ko: 'AWD ONLY · WITH DISCONNECTOR', en: 'AWD ONLY · WITH DISCONNECTOR' },
      sum: {
        ko: '앞바퀴를 굴리는 보조 유닛. 2WD에서는 디스커넥터가 모터를 떼어냅니다.',
        en: 'The auxiliary unit for the front wheels; in 2WD a disconnector uncouples the motor.'
      },
      specs: [
        { k: { ko: '최고출력', en: 'Max power' }, v: { ko: '74 kW (101 PS)', en: '74 kW (101 PS)' } },
        { k: { ko: '최대토크', en: 'Max torque' }, v: { ko: '255 Nm', en: '255 Nm' } },
        { k: { ko: '구성', en: 'Layout' }, v: { ko: '모터 + 감속기 + 디스커넥터', en: 'Motor + reduction + disconnector' } },
        { k: { ko: '적용', en: 'Fitted' }, v: { ko: 'AWD 사양', en: 'AWD only' } },
        { k: { ko: '합산 출력', en: 'Combined' }, v: { ko: '239 kW (325 PS)', en: '239 kW (325 PS)' } }
      ],
      role: {
        ko: 'AWD 사양에서만 앞축에 붙는 구동 유닛입니다. 평소에는 디스커넥터가 모터와 바퀴를 떼어내 모터를 끌고 다니는 저항과 전력 소모를 줄입니다. 눈길·빗길이나 급가속에서만 다시 물려 네 바퀴로 차를 당깁니다.',
        en: 'Fitted to the front axle only in AWD. Normally the disconnector uncouples motor and wheels to avoid spin losses and wasted power, re-engaging only on slippery roads or hard acceleration to pull with all four wheels.'
      },
      pros: {
        ko: ['필요할 때만 물려 2WD 효율을 유지', '눈길·빗길에서 앞축 견인 확보', '후륜 과출력 상황에서 안정성 보완'],
        en: ['Engages only when needed, keeping 2WD efficiency', 'Adds front traction on snow and rain', 'Stabilises the car when the rear is at its limit']
      },
      cons: {
        ko: ['AWD 사양에만 적용돼 선택 폭이 좁음', '무게와 원가가 늘어남', '2WD 대비 주행거리가 짧아짐'],
        en: ['AWD-only, so availability is limited', 'Adds weight and cost', 'Shorter range than 2WD']
      },
      compare: {
        type: 'bars', unit: 'kW', max: 180, invert: false,
        cap: { ko: '구동모터 출력 비교 (kW)', en: 'Traction motor output (kW)' },
        rows: [
          { name: { ko: '그랜저 HEV 모터', en: 'Grandeur HEV motor' }, value: 44.2, kind: 'hev' },
          { name: { ko: '레이 EV', en: 'Ray EV' }, value: 64.3, kind: 'base' },
          { name: { ko: '아이오닉 5 전륜', en: 'IONIQ 5 front' }, value: 74, kind: 'ev' },
          { name: { ko: '아이오닉 5 후륜', en: 'IONIQ 5 rear' }, value: 168, kind: 'base' }
        ]
      },
      explode: [0, 0.25, 1.35],
      focus: { dist: 1.9, theta: 0.55, phi: 1.08 }
    },
    {
      id: 'ev-iccu', bay: 'ev',
      cat: { ko: '전장', en: 'Electronics' },
      name: { ko: 'ICCU 통합 충전 제어', en: 'ICCU integrated charging control' },
      sub: { ko: 'OBC + LDC + DISTRIBUTION + V2L', en: 'OBC + LDC + DISTRIBUTION + V2L' },
      sum: {
        ko: '충전·변환·배전을 한 상자에 모은 장치. 완속 충전과 12V 공급, V2L을 맡습니다.',
        en: 'Charging, conversion and distribution in one box: AC charging, 12 V supply and V2L.'
      },
      specs: [
        { k: { ko: '통합 기능', en: 'Integrated' }, v: { ko: 'OBC + LDC + 배전 + V2L', en: 'OBC + LDC + distribution + V2L' } },
        { k: { ko: '완속 충전', en: 'AC charging' }, v: { ko: '11 kW (3상) / 7 kW', en: '11 kW (3-phase) / 7 kW' } },
        { k: { ko: 'V2L', en: 'V2L' }, v: { ko: '3.6 kW', en: '3.6 kW' } },
        { k: { ko: '충전 규격', en: 'Charging' }, v: { ko: '400V·800V 멀티', en: '400 V / 800 V multi' } }
      ],
      role: {
        ko: '외부 완속 충전 전력을 배터리에 넣고(OBC), 고전압을 12V로 낮추며(LDC), 차 밖으로 전기를 내보냅니다(V2L). 400V·800V 충전기를 모두 받는 회로가 들어 있어 충전기 사양을 가리지 않습니다. HEV의 HPCU에 해당하지만 충전 기능이 더해진 장치입니다.',
        en: 'It rectifies AC into the pack (OBC), drops HV to 12 V (LDC) and exports power to devices (V2L). Its multi-voltage stage accepts both 400 V and 800 V chargers. It is the EV counterpart of the HPCU, with charging added.'
      },
      pros: {
        ko: ['부품 통합으로 무게와 배선을 절감', 'V2L 3.6kW로 야외 전원 확보', '400V 충전기도 어댑터 없이 사용'],
        en: ['Integration saves weight and wiring', '3.6 kW V2L for outdoor power', 'Takes 400 V chargers without an adapter']
      },
      cons: {
        ko: ['고장 시 충전과 12V 공급이 함께 멈춤', '발열이 커 별도 냉각 루프가 필요', '완속 충전 출력이 11kW로 제한'],
        en: ['A failure takes down charging and 12 V', 'Needs its own cooling loop', 'AC charging capped at 11 kW']
      },
      compare: {
        type: 'bars', unit: 'kW', max: 12, invert: false,
        cap: { ko: '완속(AC) 충전 최대 출력 (kW)', en: 'Max AC charging power (kW)' },
        rows: [
          { name: { ko: '그랜저 HEV', en: 'Grandeur HEV' }, value: 0, kind: 'hev' },
          { name: { ko: '레이 EV', en: 'Ray EV' }, value: 7, kind: 'base' },
          { name: { ko: '아이오닉 5', en: 'IONIQ 5' }, value: 11, kind: 'ev' }
        ]
      },
      explode: [0.85, 0.55, 0.55],
      focus: { dist: 1.5, theta: 0.95, phi: 0.95 }
    },
    {
      id: 'ev-thermal', bay: 'ev',
      cat: { ko: '열관리', en: 'Thermal' },
      name: { ko: '히트펌프 · 열관리', en: 'Heat pump & thermal' },
      sub: { ko: 'HEAT PUMP · CHILLER · PRECONDITIONING', en: 'HEAT PUMP · CHILLER · PRECONDITIONING' },
      sum: {
        ko: '엔진 폐열이 없는 EV에서 난방과 배터리 온도를 함께 관리하는 장치입니다.',
        en: 'With no engine heat, this module handles cabin warmth and pack temperature together.'
      },
      specs: [
        { k: { ko: '구성', en: 'Parts' }, v: { ko: '히트펌프·컴프레서·칠러', en: 'Heat pump, compressor, chiller' } },
        { k: { ko: '냉각 대상', en: 'Cools' }, v: { ko: '배터리·모터·ICCU', en: 'Pack, motor, ICCU' } },
        { k: { ko: '난방', en: 'Heating' }, v: { ko: '히트펌프 + PTC 보조', en: 'Heat pump + PTC' } },
        { k: { ko: '기능', en: 'Feature' }, v: { ko: '배터리 프리컨디셔닝', en: 'Pack preconditioning' } }
      ],
      role: {
        ko: 'EV는 엔진 폐열이 없어 난방에 배터리 전력을 씁니다. 히트펌프는 바깥 공기에서 열을 끌어와 전기 히터보다 적은 전력으로 실내를 데웁니다. 급속 충전 전에는 팩 온도를 미리 맞춰 충전 속도를 지키고, 여름에는 배터리·모터·ICCU를 같은 루프로 식힙니다.',
        en: 'An EV heats with the pack because it has no engine heat. The heat pump pulls heat from outside air, using less power than a resistive heater. Before fast charging it preconditions the pack to protect charge speed, and in summer it cools pack, motor and ICCU on shared loops.'
      },
      pros: {
        ko: ['겨울 주행거리 손실을 줄임', '충전 전 온도 관리로 급속 충전 속도 유지', '배터리 수명에 유리한 온도 유지'],
        en: ['Cuts winter range loss', 'Preconditioning protects fast-charge speed', 'Keeps the pack in a healthy temperature band']
      },
      cons: {
        ko: ['부품이 많고 루프가 복잡해 원가 상승', '극한 한파에서는 PTC 보조가 필요', '정비 시 냉매·냉각수 관리가 까다로움'],
        en: ['Many parts and complex loops raise cost', 'Extreme cold still needs PTC backup', 'Refrigerant and coolant service is complex']
      },
      compare: {
        type: 'pair',
        cap: { ko: 'HEV vs EV 열관리', en: 'HEV vs EV thermal' },
        rows: [
          { label: { ko: '난방 열원', en: 'Cabin heat' }, hev: { ko: '엔진 폐열', en: 'Engine waste heat' }, ev: { ko: '히트펌프 + PTC', en: 'Heat pump + PTC' } },
          { label: { ko: '배터리 온도 관리', en: 'Pack thermal' }, hev: { ko: '거의 불필요', en: 'Minimal' }, ev: { ko: '필수', en: 'Essential' } },
          { label: { ko: '겨울 손실', en: 'Winter loss' }, hev: { ko: '작음', en: 'Small' }, ev: { ko: '히트펌프로 완화', en: 'Mitigated by heat pump' } }
        ]
      },
      explode: [-0.85, 0.55, 0.55],
      focus: { dist: 1.6, theta: -0.7, phi: 0.98 }
    },
    {
      id: 'ev-charge', bay: 'ev',
      cat: { ko: '충전', en: 'Charging' },
      name: { ko: '급속 충전 포트', en: 'DC fast-charge port' },
      sub: { ko: 'CCS1 · 350 kW · 10→80% IN 18 MIN', en: 'CCS1 · 350 kW · 10→80% IN 18 MIN' },
      sum: {
        ko: '350kW 급속에서 10→80% 18분. 800V 시스템이 만든 이 차의 가장 큰 무기입니다.',
        en: '10–80% in 18 minutes at 350 kW — the 800 V system’s headline advantage.'
      },
      specs: [
        { k: { ko: '급속 10→80%', en: 'DC 10→80%' }, v: { ko: '18분 (350 kW)', en: '18 min (350 kW)' } },
        { k: { ko: '50 kW 급속', en: '50 kW DC' }, v: { ko: '약 76분', en: '~76 min' } },
        { k: { ko: '완속 11 kW', en: 'AC 11 kW' }, v: { ko: '7시간 35분', en: '7 h 35 min' } },
        { k: { ko: '충전량', en: 'Energy added' }, v: { ko: '약 58.8 kWh', en: '~58.8 kWh' } },
        { k: { ko: '커넥터', en: 'Connector' }, v: { ko: 'DC콤보 (CCS1)', en: 'CCS1' } }
      ],
      role: {
        ko: '후측면 충전 포트에서 배터리까지 굵은 고전압 케이블이 이어집니다. 800V 팩은 같은 전류로 두 배의 전력을 받아 충전 시간을 줄입니다. 80%를 넘으면 충전 속도를 일부러 낮춰 셀 수명과 발열을 관리하고, 겨울에는 팩을 데운 뒤에야 최대 출력이 나옵니다.',
        en: 'A thick HV cable runs from the rear quarter port to the pack. At 800 V the same current delivers twice the power, cutting charge time. Above 80% the car deliberately tapers to protect cells and limit heat, and in winter full power arrives only after the pack warms.'
      },
      pros: {
        ko: ['휴게소 한 번에 80%까지', '400V 충전기도 어댑터 없이 사용', '충전 곡선 관리로 배터리 수명 보호'],
        en: ['Reach 80% in one motorway stop', 'Accepts 400 V chargers without an adapter', 'Tapering protects pack life']
      },
      cons: {
        ko: ['350kW 충전기 설치가 드묾', '저온에서는 충전 속도가 크게 저하', '충전 포트·케이블이 무겁고 값비쌈'],
        en: ['350 kW chargers are still rare', 'Cold packs charge far more slowly', 'HV port and cabling are heavy and costly']
      },
      compare: {
        type: 'bars', unit: '분', max: 80, invert: true,
        cap: { ko: '10→80% 충전 시간 (분, 짧을수록 좋음)', en: '10→80% charge time (min, lower is better)' },
        rows: [
          { name: { ko: '아이오닉 5 · 350kW', en: 'IONIQ 5 · 350 kW' }, value: 18, kind: 'ev' },
          { name: { ko: '레이 EV · 150kW', en: 'Ray EV · 150 kW' }, value: 40, kind: 'base' },
          { name: { ko: '아이오닉 5 · 50kW', en: 'IONIQ 5 · 50 kW' }, value: 76, kind: 'base' }
        ]
      },
      explode: [0.8, 0.45, -1.35],
      focus: { dist: 1.4, theta: 2.2, phi: 1.05 }
    },
    {
      id: 'ev-chassis', bay: 'ev',
      cat: { ko: '차체', en: 'Body' },
      name: { ko: '스케이트보드 섀시', en: 'Skateboard chassis' },
      sub: { ko: 'E-GMP · 3,000 mm WHEELBASE', en: 'E-GMP · 3,000 mm WHEELBASE' },
      sum: {
        ko: '배터리가 구조의 일부가 된 평평한 바닥. 그 위에 차체를 얹는 전동화 전용 플랫폼입니다.',
        en: 'A flat floor where the pack is part of the structure — a dedicated EV platform with the body on top.'
      },
      specs: [
        { k: { ko: '플랫폼', en: 'Platform' }, v: { ko: 'E-GMP', en: 'E-GMP' } },
        { k: { ko: '휠베이스', en: 'Wheelbase' }, v: { ko: '3,000 mm', en: '3,000 mm' } },
        { k: { ko: '구동', en: 'Drive' }, v: { ko: '후륜 · 사륜', en: 'RWD / AWD' } },
        { k: { ko: '서스펜션', en: 'Suspension' }, v: { ko: '맥퍼슨 / 멀티링크', en: 'MacPherson / multi-link' } },
        { k: { ko: '공차중량', en: 'Curb weight' }, v: { ko: '1,985~2,180 kg', en: '1,985–2,180 kg' } }
      ],
      role: {
        ko: '바닥 전체에 팩을 깔고 그 둘레에 알루미늄 사이드실을 넣어 강성을 확보합니다. 모터와 서스펜션을 앞뒤 차축에 직접 매달아 실내 공간을 비우고, 휠베이스 3,000mm에 바닥이 평평합니다. HEV 플랫폼과 가장 큰 차이가 여기서 나옵니다.',
        en: 'The pack fills the floor and aluminium side sills add stiffness around it. Motor and suspension mount directly on the axles, freeing cabin space; the wheelbase is 3,000 mm and the floor is flat. This is where the difference from an HEV platform is clearest.'
      },
      pros: {
        ko: ['평평한 실내 바닥과 넓은 실내', '배터리로 강성과 무게 배분을 확보', '모터·서스펜션 모듈화로 파생 차종이 쉬움'],
        en: ['Flat floor and a roomy cabin', 'Pack adds stiffness and balance', 'Modular axles make derivatives easy']
      },
      cons: {
        ko: ['차체가 무거워 타이어·브레이크 부담', '배터리 팩 교체·수리가 고가', '전용 라인 투자가 커 초기 가격이 높음'],
        en: ['Heavy body loads tyres and brakes', 'Pack repair is expensive', 'Dedicated tooling raises entry price']
      },
      compare: {
        type: 'pair',
        cap: { ko: '플랫폼 비교', en: 'Platform comparison' },
        rows: [
          { label: { ko: '플랫폼', en: 'Platform' }, hev: { ko: '내연기관 기반', en: 'ICE-based' }, ev: { ko: '전동화 전용', en: 'Dedicated EV' } },
          { label: { ko: '실내 바닥', en: 'Floor' }, hev: { ko: '터널 있음', en: 'Tunnel' }, ev: { ko: '평평', en: 'Flat' } },
          { label: { ko: '무게중심', en: 'Centre of gravity' }, hev: { ko: '높음', en: 'Higher' }, ev: { ko: '낮음', en: 'Lower' } }
        ]
      },
      explode: [0, 0.02, 0],
      focus: { dist: 6.0, theta: 0.9, phi: 0.95 }
    }
  ];

  /* 휠은 클릭 대상(앵커)으로만 등록 */
  D.wheels = [
    { id: 'hev-wheel-fl', bay: 'hev', name: { ko: '앞바퀴', en: 'Front wheel' } },
    { id: 'hev-wheel-fr', bay: 'hev', name: { ko: '앞바퀴', en: 'Front wheel' } },
    { id: 'ev-wheel-rl', bay: 'ev', name: { ko: '뒷바퀴', en: 'Rear wheel' } }
  ];

  D.bays = {
    hev: { x: -2.55, z: 0.0, color: 0xffa33c, label: { ko: 'HEV · 직병렬 하이브리드', en: 'HEV · Series-parallel hybrid' } },
    ev: { x: 2.55, z: 0.0, color: 0x45e0ff, label: { ko: 'EV · 순수 전기 E-GMP', en: 'EV · Battery electric E-GMP' } }
  };

  D.parts = { hev: hev, ev: ev };

  window.STUDIO_DATA = D;
})();
