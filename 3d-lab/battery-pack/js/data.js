/* ==========================================================================
   EV 배터리팩 3D 분해 스튜디오 — 콘텐츠 데이터
   · 팩 용량·차종 수치는 HEV vs EV 스튜디오의 실차 데이터 범위
     (현대·기아 공식 제원, 테슬라 환경부 인증, 2025~26년형) 안에서만 사용
   · 부품 역할 설명은 일반 공학 사실. 셀 수·형식·전압 등은 '콘셉트'로 표기
   ========================================================================== */
(function () {
  'use strict';

  var D = {};

  /* ---------------------------------------------------------------- UI 문구 */
  D.ui = {
    ko: {
      title: 'EV 배터리팩 3D 분해 스튜디오',
      kicker: 'BATTERY LAB · TEARDOWN STUDIO',
      labels: '라벨', shot: '촬영',
      tabPack: '팩', tabFlow: '흐름', tabChem: '화학', tabCam: '카메라',
      secInfo: '팩 개요', secExplode: '분해 뷰', secFlow: '에너지 · 냉각 흐름',
      secChem: 'LFP vs NCM', secCam: '카메라 · 뷰',
      packConcept: '84 kWh급 콘셉트',
      infoCapacity: '팩 용량', infoModules: '모듈 구성', infoCooling: '냉각', infoCase: '하우징',
      infoCapacityV: '84 kWh급', infoModulesV: '6 블록 (콘셉트)', infoCoolingV: '액냉 · 냉각수', infoCaseV: '알루미늄',
      conceptNote: '수치는 84 kWh급 콘셉트 팩 기준입니다. 실제 셀 수·모듈 구성·전압은 차종마다 다릅니다.',
      explodeAll: '전체 분해', explodeLabel: '부품 간격',
      explodeHint: '슬라이더를 올리면 커버·셀·냉각판이 층층이 벌어지며 팩 내부 적층 순서가 드러납니다.',
      flowCooling: '냉각 순환', flowCharge: '충전 전류', flowOff: '끄기',
      legendCool: '냉각수', legendPower: '충전 전력',
      viewOverview: '전체', viewFront: '정면', viewSide: '측면', viewTop: '탑뷰', viewClose: '부품 클로즈업',
      autoRotate: '자동 회전', showStats: '성능 계측 표시',
      camHint: '마우스 드래그로 회전, 휠·핀치로 확대합니다. 부품을 클릭하면 그 부품으로 카메라가 이동합니다.',
      specTitle: '핵심 제원', roleTitle: '역할', tradeoffTitle: '장점과 한계',
      compareSrc: '차종 용량 출처: 현대·기아 공식 제원, 테슬라 환경부 인증(2025~26년형). 제원은 트림에 따라 달라집니다.',
      chemSrc: '화학 특성은 일반 공학 기술, 차종 용량은 위 출처와 같습니다.',
      prevPart: '이전 부품', nextPart: '다음 부품',
      partrail: '부품', partrailHint: '부품을 누르면 카메라가 그 부품으로 이동합니다',
      savePng: 'PNG 저장', exitShot: '나가기',
      helpTitle: '이 스튜디오에서 할 수 있는 것',
      h1t: '분해 뷰', h1d: '슬라이더로 상부 커버부터 하부 케이스까지 층층이 벌려 팩 적층 구조를 확인합니다.',
      h2t: '흐름 애니메이션', h2d: '냉각수 순환과 충전 전류가 3D 배관·버스바 위를 따라 흐르는 것을 볼 수 있습니다.',
      h3t: '부품 상세', h3d: '부품을 클릭하면 카메라가 포커스하고 제원·역할·장단점·설계 선택 비교가 열립니다.',
      h4t: 'LFP vs NCM', h4d: '두 셀 화학의 특성과 국내에서 볼 수 있는 대표 차종 용량을 나란히 비교합니다.',
      h5t: '촬영 · 전체화면', h5d: 'UI를 숨긴 깔끔한 화면을 PNG로 저장하고 전체화면으로 띄웁니다.',
      helpFoot: '검증 환경: 데스크톱 Chromium · 390×844 모바일. 삼각형·드로우콜·FPS는 실측값입니다.',
      uTri: '삼각형', uCall: '드로우콜',
      modeNames: { pack: '배터리팩 분해' },
      chemLfp: 'LFP', chemNcm: 'NCM',
      chemLfpLong: '리튬인산철', chemNcmLong: '니켈·코발트·망간',
      chemTrait: '특성', chemPick: '화학을 눌러 강조해 볼 수 있습니다.',
      flowSpeed: '속도', flowPathTitle: '경로'
    },
    en: {
      title: 'EV Battery Pack 3D Teardown Studio',
      kicker: 'BATTERY LAB · TEARDOWN STUDIO',
      labels: 'Labels', shot: 'Capture',
      tabPack: 'Pack', tabFlow: 'Flow', tabChem: 'Chemistry', tabCam: 'Camera',
      secInfo: 'Pack overview', secExplode: 'Exploded view', secFlow: 'Energy & coolant flow',
      secChem: 'LFP vs NCM', secCam: 'Camera · views',
      packConcept: '84 kWh-class concept',
      infoCapacity: 'Pack energy', infoModules: 'Modules', infoCooling: 'Cooling', infoCase: 'Housing',
      infoCapacityV: '84 kWh class', infoModulesV: '6 blocks (concept)', infoCoolingV: 'Liquid coolant', infoCaseV: 'Aluminium',
      conceptNote: 'Figures describe an 84 kWh-class concept pack. Real cell count, module layout and voltage differ by model.',
      explodeAll: 'Explode all', explodeLabel: 'Part spacing',
      explodeHint: 'Raise the slider to lift the lid, cells and cold plate apart and reveal the pack stacking order.',
      flowCooling: 'Coolant loop', flowCharge: 'Charging current', flowOff: 'Off',
      legendCool: 'Coolant', legendPower: 'Charging power',
      viewOverview: 'Overview', viewFront: 'Front', viewSide: 'Side', viewTop: 'Top', viewClose: 'Part close-up',
      autoRotate: 'Auto-rotate', showStats: 'Show render stats',
      camHint: 'Drag to orbit, wheel or pinch to zoom. Click a part to fly the camera to it.',
      specTitle: 'Specifications', roleTitle: 'Role', tradeoffTitle: 'Strengths & limits',
      compareSrc: 'Vehicle capacity sources: Hyundai/Kia official specs, Tesla Korean MoE certification (2025–26 models). Figures vary by trim.',
      chemSrc: 'Chemistry traits are general engineering knowledge; vehicle capacities use the same sources.',
      prevPart: 'Previous', nextPart: 'Next',
      partrail: 'Parts', partrailHint: 'Select a part to fly the camera to it',
      savePng: 'Save PNG', exitShot: 'Exit',
      helpTitle: 'What you can do here',
      h1t: 'Exploded view', h1d: 'Slide the lid, cells and cold plate apart to read the pack stacking order.',
      h2t: 'Flow animation', h2d: 'Follow coolant through the cold plate and charging current through the contactor and busbars.',
      h3t: 'Part detail', h3d: 'Click a part to focus the camera and open specs, role, trade-offs and design comparisons.',
      h4t: 'LFP vs NCM', h4d: 'Compare the two cell chemistries and the capacities of representative Korean-market models.',
      h5t: 'Capture · fullscreen', h5d: 'Save a clean UI-free frame as PNG or present it fullscreen.',
      helpFoot: 'Verified on desktop Chromium and a 390×844 mobile viewport. Triangles, draw calls and FPS are measured.',
      uTri: 'triangles', uCall: 'draw calls',
      modeNames: { pack: 'Battery pack teardown' },
      chemLfp: 'LFP', chemNcm: 'NCM',
      chemLfpLong: 'Lithium iron phosphate', chemNcmLong: 'Nickel cobalt manganese',
      chemTrait: 'Trait', chemPick: 'Tap a chemistry to highlight it.',
      flowSpeed: 'Speed', flowPathTitle: 'Path'
    }
  };

  D.toast = {
    ko: {
      captureOn: '촬영 모드 — UI를 숨겼습니다. PNG로 저장하세요.',
      captureOff: '촬영 모드를 종료했습니다.',
      saved: 'PNG를 저장했습니다.',
      exploded: '전체 분해 100%', assembled: '조립 0%',
      langKo: '한국어로 표시합니다.', langEn: 'Switched to English.',
      fsOff: '전체화면을 지원하지 않는 환경입니다.',
      flowOff: '흐름 애니메이션을 껐습니다.'
    },
    en: {
      captureOn: 'Capture mode — UI hidden. Save as PNG.',
      captureOff: 'Capture mode closed.',
      saved: 'PNG saved.',
      exploded: 'Exploded 100%', assembled: 'Assembled 0%',
      langKo: '표시 언어를 한국어로 바꿨습니다.', langEn: 'Switched to English.',
      fsOff: 'Fullscreen is not available here.',
      flowOff: 'Flow animation off.'
    }
  };

  /* ------------------------------------------------------------ 카테고리 색 */
  D.cats = {
    structure: { color: '#9aa8b8' },
    energy: { color: '#45e0ff' },
    electrical: { color: '#ffc36b' },
    control: { color: '#9d8cff' },
    thermal: { color: '#5ef2c0' },
    safety: { color: '#ff8f7a' }
  };

  /* ------------------------------------------------------------------ 부품 */
  var parts = [
    {
      id: 'pack-lid', cat: 'structure', catName: { ko: '구조', en: 'Structure' },
      name: { ko: '상부 커버', en: 'Upper cover' },
      sub: { ko: 'SEALED LID · LOAD PATH', en: 'SEALED LID · LOAD PATH' },
      sum: {
        ko: '팩의 뚜껑. 내부를 물·먼지로부터 밀봉하고 차체 하중과 충돌 하중을 팩 골격으로 전달합니다.',
        en: 'The pack lid. It seals the interior from water and dust and carries body and crash loads into the pack structure.'
      },
      specs: [
        { k: { ko: '구성', en: 'Construction' }, v: { ko: '알루미늄 판재 + 보강 리브', en: 'Aluminium sheet with ribs' } },
        { k: { ko: '체결', en: 'Fastening' }, v: { ko: '주변부 볼트 체결', en: 'Bolted flange' } },
        { k: { ko: '실링', en: 'Sealing' }, v: { ko: '개스킷 + 씰런트', en: 'Gasket + sealant' } },
        { k: { ko: '기능', en: 'Function' }, v: { ko: '밀봉 · 하중 전달 · 차음', en: 'Sealing · load path · NVH' } }
      ],
      role: {
        ko: '커버는 팩을 닫는 판이면서 차체 바닥의 일부입니다. 리브로 판 강성을 올려 바닥 진동과 소음을 줄이고, 충돌 시 상부에서 들어오는 하중을 주변 프레임으로 나눠 전달합니다. 정비 때는 볼트를 풀어 팩 내부를 열 수 있어야 하므로, 개봉 후 재실링 품질이 팩의 방수 성능을 좌우합니다.',
        en: 'The cover is both a lid and part of the vehicle floor. Ribs raise panel stiffness to cut floor vibration and noise, and crash loads arriving from above are spread into the surrounding frame. Because it must open for service, the quality of re-sealing after opening decides the pack’s water-tightness.'
      },
      pros: {
        ko: ['리브 구조로 얇고 가벼우면서 강성 확보', '볼트 개방 방식이라 정비 접근이 쉬움', '커버 하면에 단열·차음 레이어를 추가하기 쉬움'],
        en: ['Ribs give stiffness at low weight', 'Bolted lid keeps service access simple', 'Easy to add insulation and NVH layers underneath']
      },
      cons: {
        ko: ['개봉 후 실링 품질 관리가 어려움', '알루미늄 대형 판재는 성형·원가 부담', '리브 형상에 따라 팩 높이가 늘어남'],
        en: ['Re-sealing quality is hard to control', 'Large aluminium panels cost more to form', 'Ribs add pack height']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '알루미늄 커버 vs 복합재 커버', en: 'Aluminium vs composite lid' },
        head: [{ ko: '알루미늄', en: 'Aluminium' }, { ko: '복합재', en: 'Composite' }],
        rows: [
          { label: { ko: '강성', en: 'Stiffness' }, a: { ko: '높음 · 리브 성형', en: 'High, ribbed' }, b: { ko: '설계에 따라 낮음', en: 'Lower by design' } },
          { label: { ko: '무게', en: 'Weight' }, a: { ko: '보통', en: 'Moderate' }, b: { ko: '가벼움', en: 'Light' } },
          { label: { ko: '열 차단', en: 'Heat shielding' }, a: { ko: '전도로 열이 전달', en: 'Conducts heat' }, b: { ko: '단열에 유리', en: 'Better insulator' } },
          { label: { ko: '재활용', en: 'Recycling' }, a: { ko: '용이', en: 'Easy' }, b: { ko: '어려움', en: 'Harder' } }
        ]
      },
      explode: [0, 1.02, 0],
      focus: { dist: 4.4, theta: 0.85, phi: 0.92 },
      anchor: [0, 0.03, 0]
    },
    {
      id: 'cell-array', cat: 'energy', catName: { ko: '에너지', en: 'Energy' },
      name: { ko: '셀 어레이 (모듈)', en: 'Cell array (modules)' },
      sub: { ko: 'CELL MODULES · 84 kWh CLASS CONCEPT', en: 'CELL MODULES · 84 kWh CLASS CONCEPT' },
      sum: {
        ko: '팩 무게와 원가의 큰 부분을 차지하는 셀 묶음. 모듈 단위로 나눠 조립·감시·정비합니다.',
        en: 'The cell blocks that make up much of the pack’s weight and cost, split into modules for assembly, monitoring and service.'
      },
      specs: [
        { k: { ko: '구성', en: 'Layout' }, v: { ko: '모듈 6블록 (콘셉트)', en: '6 module blocks (concept)' } },
        { k: { ko: '화학', en: 'Chemistry' }, v: { ko: 'NCM 또는 LFP 선택', en: 'NCM or LFP' } },
        { k: { ko: '공칭 용량', en: 'Nominal energy' }, v: { ko: '84 kWh급 (콘셉트)', en: '84 kWh class (concept)' } },
        { k: { ko: '냉각 접촉', en: 'Cooling contact' }, v: { ko: '모듈 하면 ↔ 냉각판', en: 'Module base ↔ cold plate' } },
        { k: { ko: '감시', en: 'Monitoring' }, v: { ko: 'CMU가 전압·온도 수집', en: 'CMU samples V and T' } }
      ],
      role: {
        ko: '셀을 직렬·병렬로 묶어 고전압을 만들고, 모듈로 나눠 조립과 교체를 쉽게 합니다. 모듈 하면을 냉각판에 넓게 접촉시켜 발열을 빼고, 모듈 사이에는 열확산을 늦추는 배리어를 넣습니다. 셀은 온도와 충전 상태가 조금만 달라도 수명이 갈리므로, 같은 모듈 안에서 온도를 고르게 유지하는 것이 팩 설계의 핵심입니다.',
        en: 'Cells are stacked in series and parallel to build high voltage, then split into modules that are easier to assemble and replace. Module bases sit on the cold plate for a wide heat path, with barriers between modules to slow propagation. Because small differences in temperature and state of charge change cell life, keeping temperatures even inside a module is central to pack design.'
      },
      pros: {
        ko: ['모듈 단위 정비·교체가 가능', '냉각판과 넓은 면으로 접촉해 열 배출이 좋음', '화학·용량을 차종에 맞춰 고를 수 있음'],
        en: ['Modules can be serviced or replaced individually', 'Wide contact with the cold plate aids heat removal', 'Chemistry and capacity can be chosen per model']
      },
      cons: {
        ko: ['모듈 하우징·버스바가 무게와 원가를 더함', '셀 간 편차 관리(밸런싱)가 필요', '충격 시 셀 변형을 막는 구조가 추가로 필요'],
        en: ['Module housings and busbars add weight and cost', 'Cell-to-cell balancing is required', 'Extra structure is needed to protect cells in a crash']
      },
      compare: {
        type: 'bars', unit: 'kWh', max: 90, invert: false,
        title: { ko: '실차 팩 용량 비교', en: 'Real-world pack energy' },
        cap: { ko: '탑재 배터리 용량 (kWh) · 국내 판매 사양', en: 'Installed pack energy (kWh), Korean-market specs' },
        rows: [
          { name: { ko: '레이 EV (LFP)', en: 'Ray EV (LFP)' }, value: 35.2, kind: 'base' },
          { name: { ko: '모델 Y RWD (LFP)', en: 'Model Y RWD (LFP)' }, value: 62.1, kind: 'base' },
          { name: { ko: '모델 Y LR (NCM)', en: 'Model Y LR (NCM)' }, value: 81.6, kind: 'base' },
          { name: { ko: '아이오닉 5 (NCM)', en: 'IONIQ 5 (NCM)' }, value: 84.0, kind: 'ev' }
        ]
      },
      explode: [0, 0.24, 0],
      focus: { dist: 4.4, theta: 0.9, phi: 0.85 },
      anchor: [0, 0.07, 0]
    },
    {
      id: 'busbar', cat: 'electrical', catName: { ko: '전기', en: 'Electrical' },
      name: { ko: '버스바', en: 'Busbar' },
      sub: { ko: 'HIGH-CURRENT INTERCONNECT', en: 'HIGH-CURRENT INTERCONNECT' },
      sum: {
        ko: '모듈과 모듈, 팩과 차량을 잇는 굵은 도체. 큰 전류를 낮은 손실로 나릅니다.',
        en: 'Thick conductors linking module to module and pack to vehicle, carrying high current with low loss.'
      },
      specs: [
        { k: { ko: '재질', en: 'Material' }, v: { ko: '구리 또는 알루미늄', en: 'Copper or aluminium' } },
        { k: { ko: '절연', en: 'Insulation' }, v: { ko: '절연 코팅·부싱', en: 'Coating / bushing' } },
        { k: { ko: '접속', en: 'Joint' }, v: { ko: '볼트 체결 · 용접', en: 'Bolted or welded' } },
        { k: { ko: '역할', en: 'Duty' }, v: { ko: '모듈 간 직병렬 연결', en: 'Series/parallel links' } }
      ],
      role: {
        ko: '버스바는 셀에서 나온 전류를 모아 고전압 배선으로 넘깁니다. 단면적을 넓게 잡아 저항과 발열을 줄이고, 접속부는 볼트 체결이나 용접으로 단단히 고정합니다. 접속 저항이 조금만 커져도 충전·가속 때 열이 몰리므로, 체결 토크와 접촉면 관리가 안전 점검의 핵심 항목입니다.',
        en: 'Busbars collect current from the cells and hand it to the HV wiring. Large cross-sections keep resistance and heat low, and joints are bolted or welded firmly. Even a small rise in contact resistance concentrates heat during charging or acceleration, so torque and contact-surface control are key safety checks.'
      },
      pros: {
        ko: ['낮은 저항으로 충전·가속 손실 감소', '단단한 체결로 진동에 강함', '모듈 교체 시 분리·재조립이 명확'],
        en: ['Low resistance cuts charging and acceleration losses', 'Rigid joints resist vibration', 'Clear to detach when swapping modules']
      },
      cons: {
        ko: ['구리는 무겁고 가격 변동이 큼', '접속부 부식·풀림 점검이 필요', '절연 거리 확보를 위한 설계 여유가 필요'],
        en: ['Copper is heavy and price-volatile', 'Joints need corrosion and torque checks', 'Clearance for insulation adds design space']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '구리 버스바 vs 알루미늄 버스바', en: 'Copper vs aluminium busbar' },
        head: [{ ko: '구리', en: 'Copper' }, { ko: '알루미늄', en: 'Aluminium' }],
        rows: [
          { label: { ko: '전도율', en: 'Conductivity' }, a: { ko: '높음', en: 'High' }, b: { ko: '낮음 · 단면 확대 필요', en: 'Lower, needs more area' } },
          { label: { ko: '무게', en: 'Weight' }, a: { ko: '무거움', en: 'Heavy' }, b: { ko: '가벼움', en: 'Light' } },
          { label: { ko: '원가', en: 'Cost' }, a: { ko: '높고 변동 큼', en: 'Higher, volatile' }, b: { ko: '낮음', en: 'Lower' } },
          { label: { ko: '접속', en: 'Joining' }, a: { ko: '용접·볼트 모두 쉬움', en: 'Easy to weld or bolt' }, b: { ko: '산화막 제거 필요', en: 'Oxide removal needed' } }
        ]
      },
      explode: [0, 0.52, 0],
      focus: { dist: 3.6, theta: 0.62, phi: 0.8 },
      anchor: [0.55, 0.01, 0]
    },
    {
      id: 'bms', cat: 'control', catName: { ko: '제어', en: 'Control' },
      name: { ko: 'BMS · CMU', en: 'BMS · CMU' },
      sub: { ko: 'BATTERY MANAGEMENT SYSTEM', en: 'BATTERY MANAGEMENT SYSTEM' },
      sum: {
        ko: '셀 전압·온도·전류를 감시하고 충방전 한계를 정하는 팩의 두뇌입니다.',
        en: 'The pack’s brain: it watches cell voltage, temperature and current and sets charge and discharge limits.'
      },
      specs: [
        { k: { ko: '감시', en: 'Sensing' }, v: { ko: '셀 전압 · 온도 · 전류', en: 'Cell V, T, current' } },
        { k: { ko: '통신', en: 'Comms' }, v: { ko: 'CAN · 데이지체인', en: 'CAN / daisy chain' } },
        { k: { ko: '보호', en: 'Protection' }, v: { ko: '과충전 · 과방전 · 과열', en: 'Over-charge, over-discharge, over-temp' } },
        { k: { ko: '위치', en: 'Location' }, v: { ko: '팩 단부 · 모듈 측면', en: 'Pack end, module side' } }
      ],
      role: {
        ko: 'CMU가 모듈마다 셀 전압과 온도를 읽어 BMS로 보내면, BMS는 충전 상태와 건강 상태를 계산하고 컨택터·충전기를 제어합니다. 셀 간 전압 차이를 밸런싱으로 줄이고, 한계를 넘으면 출력을 낮추거나 회로를 끊습니다. 배터리 안전 규정은 열폭주 징후를 얼마나 빨리 감지하는지를 중요하게 봅니다.',
        en: 'CMUs read cell voltage and temperature at each module and send them to the BMS, which estimates state of charge and health and controls the contactors and charger. It balances cell-to-cell differences and, past a limit, derates output or opens the circuit. Battery safety rules focus on how quickly thermal-runaway signs are detected.'
      },
      pros: {
        ko: ['셀 편차와 이상 징후를 조기에 감지', '충전·출력 한계를 실시간으로 조정', '고장 이력을 남겨 정비 판단에 활용'],
        en: ['Detects cell imbalance and faults early', 'Adjusts charge and output limits in real time', 'Logs faults for service decisions']
      },
      cons: {
        ko: ['센서·배선이 늘어나 팩 부품 수 증가', '소프트웨어 검증과 사이버 보안 부담', '고전압 환경에서의 절연 설계가 까다로움'],
        en: ['More sensors and wiring raise part count', 'Software validation and cyber-security burden', 'Isolation design in HV environments is demanding']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '중앙 집중 BMS vs 분산 CMU', en: 'Centralised BMS vs distributed CMU' },
        head: [{ ko: '중앙 집중', en: 'Centralised' }, { ko: '분산 CMU', en: 'Distributed CMU' }],
        rows: [
          { label: { ko: '배선', en: 'Wiring' }, a: { ko: '길고 많음', en: 'Long, many runs' }, b: { ko: '짧고 단순', en: 'Short, simple' } },
          { label: { ko: '정비', en: 'Service' }, a: { ko: '한 곳에서 교체', en: 'Swap one unit' }, b: { ko: '모듈별 교체', en: 'Swap per module' } },
          { label: { ko: '확장', en: 'Scaling' }, a: { ko: '채널 추가 필요', en: 'Needs more channels' }, b: { ko: '모듈 추가로 확장', en: 'Adds with modules' } },
          { label: { ko: '원가', en: 'Cost' }, a: { ko: '낮음', en: 'Lower' }, b: { ko: '높음', en: 'Higher' } }
        ]
      },
      explode: [0, 0.36, -0.34],
      focus: { dist: 3.2, theta: 1.0, phi: 0.9 },
      anchor: [0, 0.04, 0]
    },
    {
      id: 'cooling', cat: 'thermal', catName: { ko: '열관리', en: 'Thermal' },
      name: { ko: '냉각 플레이트', en: 'Cold plate' },
      sub: { ko: 'COOLANT WATER JACKET', en: 'COOLANT WATER JACKET' },
      sum: {
        ko: '모듈 아래에 깔린 냉각수 통로. 충전과 주행에서 생긴 열을 팩 밖으로 실어냅니다.',
        en: 'Coolant channels under the modules that carry charging and driving heat out of the pack.'
      },
      specs: [
        { k: { ko: '매체', en: 'Medium' }, v: { ko: '냉각수 (글리콜 혼합)', en: 'Coolant (glycol mix)' } },
        { k: { ko: '구조', en: 'Construction' }, v: { ko: '압출 알루미늄 채널', en: 'Extruded aluminium channels' } },
        { k: { ko: '접촉', en: 'Interface' }, v: { ko: '열전도 패드로 모듈과 결합', en: 'Thermal pad to modules' } },
        { k: { ko: '포트', en: 'Ports' }, v: { ko: '팩 측면 입·출구', en: 'Side inlet / outlet' } }
      ],
      role: {
        ko: '냉각 플레이트는 모듈 하면 전체를 받치며 냉각수를 흘려 셀 온도를 일정하게 유지합니다. 급속 충전처럼 열이 많이 나는 순간에는 유량을 늘리고, 겨울에는 히터로 냉각수를 데워 팩을 충전 가능한 온도까지 올립니다. 같은 판이 냉각과 가열을 모두 맡는 것이 일반적입니다.',
        en: 'The cold plate supports the whole module base and runs coolant through it to hold cell temperature steady. It raises flow during heat-heavy moments such as fast charging, and in winter a heater warms the coolant to bring the pack up to a chargeable temperature. The same plate usually handles both cooling and heating.'
      },
      pros: {
        ko: ['급속 충전·고부하에서도 온도 상승을 억제', '겨울철 히터로 충전·주행 성능 확보', '모듈 하면 전체를 균일하게 냉각'],
        en: ['Limits temperature rise in fast charging and hard driving', 'Heats the pack in winter for usable charging', 'Cools the whole module base evenly']
      },
      cons: {
        ko: ['냉각수 배관·펌프·라디에이터가 추가로 필요', '누설 시 절연 안전 확보가 어려움', '판 두께와 무게가 팩에 더해짐'],
        en: ['Adds hoses, pump and radiator', 'Leaks threaten HV isolation safety', 'Plate thickness and weight add to the pack']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '공랭 vs 액냉', en: 'Air cooling vs liquid cooling' },
        head: [{ ko: '공랭', en: 'Air' }, { ko: '액냉', en: 'Liquid' }],
        rows: [
          { label: { ko: '냉각 성능', en: 'Heat removal' }, a: { ko: '낮음 · 외기 영향', en: 'Lower, weather-dependent' }, b: { ko: '높고 균일', en: 'High and even' } },
          { label: { ko: '구조', en: 'Complexity' }, a: { ko: '단순', en: 'Simple' }, b: { ko: '펌프·배관 필요', en: 'Pump and plumbing' } },
          { label: { ko: '무게·원가', en: 'Weight / cost' }, a: { ko: '가벼움 · 저렴', en: 'Light, cheap' }, b: { ko: '무겁고 고가', en: 'Heavy, costly' } },
          { label: { ko: '급속 충전', en: 'Fast charging' }, a: { ko: '연속 고출력에 불리', en: 'Weak for repeated fast charging' }, b: { ko: '유리', en: 'Favoured' } }
        ]
      },
      explode: [0, 0.08, 0],
      focus: { dist: 4.2, theta: 1.15, phi: 0.62 },
      anchor: [0, 0.02, 0.5]
    },
    {
      id: 'tray', cat: 'structure', catName: { ko: '구조', en: 'Structure' },
      name: { ko: '하부 케이스', en: 'Lower case' },
      sub: { ko: 'STRUCTURAL TRAY', en: 'STRUCTURAL TRAY' },
      sum: {
        ko: '팩의 바닥이자 골격. 셀과 냉각판을 담고 충돌 하중을 차체로 넘깁니다.',
        en: 'The pack floor and frame: it holds the cells and cold plate and passes crash loads into the body.'
      },
      specs: [
        { k: { ko: '재질', en: 'Material' }, v: { ko: '알루미늄 압출·판재', en: 'Extruded / sheet aluminium' } },
        { k: { ko: '역할', en: 'Duty' }, v: { ko: '충돌 하중 분산 · 방수', en: 'Crash load spread, sealing' } },
        { k: { ko: '실링', en: 'Sealing' }, v: { ko: '플랜지 + 씰런트', en: 'Flange + sealant' } },
        { k: { ko: '부가', en: 'Features' }, v: { ko: '마운트 너트 · 배수 플러그', en: 'Mount nuts, drain plug' } }
      ],
      role: {
        ko: '하부 케이스는 바닥판과 측벽, 내부 크로스 멤버로 팩의 뼈대를 만듭니다. 측면 충돌 때 셀까지 하중이 닿지 않도록 벽 두께와 멤버 위치를 정하고, 아래쪽은 돌출물·노면 충격을 견디게 설계합니다. 커버와 만나는 플랜지는 실런트로 밀봉하며, 조립 후에는 누설·절연 검사를 거칩니다.',
        en: 'The lower case builds the pack skeleton from a floor pan, side walls and internal cross members. Wall thickness and member placement keep side impacts away from the cells, while the underside is designed for road debris and impacts. The flange that meets the cover is sealed with sealant, and leakage and isolation are tested after assembly.'
      },
      pros: {
        ko: ['구조 부재를 겸해 별도 프레임을 줄임', '압출재로 형상·길이 대응이 쉬움', '바닥 방수와 배수 구조를 함께 설계'],
        en: ['Doubles as structure, cutting separate frames', 'Extrusions adapt easily to shape and length', 'Floor sealing and drainage designed together']
      },
      cons: {
        ko: ['충돌·진동 요구를 모두 맞추려면 두꺼워짐', '실런트 공정 품질 편차 관리 필요', '수리 시 케이스 자체 교체가 어려움'],
        en: ['Meeting crash and vibration needs adds thickness', 'Sealant process variation must be controlled', 'Hard to replace the case itself in repair']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '알루미늄 케이스 vs 스틸 케이스', en: 'Aluminium vs steel case' },
        head: [{ ko: '알루미늄', en: 'Aluminium' }, { ko: '스틸', en: 'Steel' }],
        rows: [
          { label: { ko: '무게', en: 'Weight' }, a: { ko: '가벼움', en: 'Light' }, b: { ko: '무거움', en: 'Heavy' } },
          { label: { ko: '성형 자유도', en: 'Forming' }, a: { ko: '압출로 유리', en: 'Good with extrusion' }, b: { ko: '프레스로 유리', en: 'Good with stamping' } },
          { label: { ko: '원가', en: 'Cost' }, a: { ko: '높음', en: 'Higher' }, b: { ko: '낮음', en: 'Lower' } },
          { label: { ko: '부식', en: 'Corrosion' }, a: { ko: '강함', en: 'Resistant' }, b: { ko: '도장·방청 필요', en: 'Coating needed' } }
        ]
      },
      explode: [0, -0.12, 0],
      focus: { dist: 4.4, theta: 0.95, phi: 0.72 },
      anchor: [0, -0.01, 0.62]
    },
    {
      id: 'hv-box', cat: 'electrical', catName: { ko: '전기', en: 'Electrical' },
      name: { ko: 'HV 커넥터 · 컨택터', en: 'HV connector & contactor' },
      sub: { ko: 'HV JUNCTION · CONTACTOR · FUSE', en: 'HV JUNCTION · CONTACTOR · FUSE' },
      sum: {
        ko: '팩과 차량을 잇는 고전압 관문. 사고나 이상 시 전류를 즉시 끊습니다.',
        en: 'The HV gateway between pack and vehicle, cutting current immediately in a crash or fault.'
      },
      specs: [
        { k: { ko: '구성', en: 'Contents' }, v: { ko: '커넥터 · 메인 컨택터 · 퓨즈', en: 'Connector, main contactor, fuse' } },
        { k: { ko: '부가', en: 'Also' }, v: { ko: '프리차지 회로 · 서비스 플러그', en: 'Pre-charge, service plug' } },
        { k: { ko: '역할', en: 'Duty' }, v: { ko: '팩 전원 개폐 · 과전류 보호', en: 'On/off and over-current protection' } },
        { k: { ko: '위치', en: 'Location' }, v: { ko: '팩 측면 · 단부', en: 'Pack side / end' } }
      ],
      role: {
        ko: 'HV 커넥터는 팩과 차량 배선을 기밀하게 잇고, 메인 컨택터는 시동·충전 때만 회로를 닫습니다. 프리차지 회로는 큰 커패시터를 천천히 충전해 접점 스파크를 막고, 퓨즈는 단락 전류를 끊습니다. 정비 전에는 서비스 플러그를 빼 팩 전압을 나눠 안전한 상태로 만듭니다.',
        en: 'The HV connector joins pack and vehicle wiring in a sealed way; the main contactor closes only for driving or charging. A pre-charge circuit fills the large capacitors slowly to avoid contactor arcing, and a fuse opens on short-circuit current. Before service, the plug is pulled to split pack voltage into a safe state.'
      },
      pros: {
        ko: ['사고·이상 시 고전압을 빠르게 차단', '퓨즈·프리차지로 접점과 회로를 보호', '서비스 플러그로 정비 안전 확보'],
        en: ['Cuts HV quickly in a crash or fault', 'Fuse and pre-charge protect contacts', 'Service plug makes maintenance safer']
      },
      cons: {
        ko: ['접점 마모·용접(스턱) 점검이 필요', '커넥터 실링과 절연 거리 확보가 까다로움', '고전압 부품이라 원가·검사 부담이 큼'],
        en: ['Contacts wear and can stick-weld', 'Sealing and isolation distance are demanding', 'HV parts raise cost and inspection load']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '400V급 vs 800V급 시스템', en: '400 V-class vs 800 V-class' },
        head: [{ ko: '400V급', en: '400 V class' }, { ko: '800V급', en: '800 V class' }],
        rows: [
          { label: { ko: '같은 전류로 전력', en: 'Power at same current' }, a: { ko: '기준', en: 'Baseline' }, b: { ko: '약 2배', en: 'About double' } },
          { label: { ko: '케이블·버스바', en: 'Cables / busbars' }, a: { ko: '굵고 무거움', en: 'Thick and heavy' }, b: { ko: '가늘고 가벼움', en: 'Thinner, lighter' } },
          { label: { ko: '충전 인프라', en: 'Charging infrastructure' }, a: { ko: '넓게 보급', en: 'Widely available' }, b: { ko: '고전압 충전기 필요', en: 'Needs HV chargers' } },
          { label: { ko: '절연 설계', en: 'Isolation design' }, a: { ko: '상대적으로 수월', en: 'Easier' }, b: { ko: '더 까다로움', en: 'Harder' } }
        ]
      },
      explode: [0, 0.3, 0.42],
      focus: { dist: 2.8, theta: 0.35, phi: 0.95 },
      anchor: [0, 0.09, 0]
    },
    {
      id: 'barrier', cat: 'safety', catName: { ko: '안전', en: 'Safety' },
      name: { ko: '단열 · 열확산 방지재', en: 'Thermal barrier' },
      sub: { ko: 'PROPAGATION SHIELD', en: 'PROPAGATION SHIELD' },
      sum: {
        ko: '모듈 사이와 커버 안쪽에 넣어 열폭주가 옆으로 번지는 시간을 벌어주는 재료입니다.',
        en: 'Material between modules and under the cover that buys time before thermal runaway spreads.'
      },
      specs: [
        { k: { ko: '재질', en: 'Material' }, v: { ko: '운모 · 세라믹 · 에어로겔 계열', en: 'Mica, ceramic, aerogel' } },
        { k: { ko: '위치', en: 'Location' }, v: { ko: '모듈 사이 · 커버 하면', en: 'Between modules, under lid' } },
        { k: { ko: '역할', en: 'Duty' }, v: { ko: '열 차단 · 절연 · 방염', en: 'Heat shielding, isolation, flame' } },
        { k: { ko: '두께', en: 'Thickness' }, v: { ko: '차종별 설계', en: 'Model-specific' } }
      ],
      role: {
        ko: '한 셀이 열폭주를 일으키면 이웃 모듈로 열이 옮겨 붙는 것을 최대한 늦춰야 합니다. 배리어는 복사열과 분출 가스를 막고, 동시에 절연 거리를 확보합니다. 국제 규정은 한 셀에서 열폭주가 시작돼도 승객이 대피할 시간을 주는 것을 요구하므로, 배리어의 위치와 두께는 안전 인증의 핵심 변수입니다.',
        en: 'If one cell goes into thermal runaway, heat must be slowed before it reaches the next module. The barrier blocks radiant heat and vented gas while adding isolation distance. Regulations ask for enough time for occupants to leave after a cell enters runaway, so barrier placement and thickness are central to safety certification.'
      },
      pros: {
        ko: ['열확산을 늦춰 대피 시간을 확보', '절연 거리와 방염을 함께 담당', '커버 하면에 넣으면 상부 열 차단에도 유리'],
        en: ['Slows propagation and buys evacuation time', 'Provides isolation and flame resistance', 'Under the lid it also shields upward heat']
      },
      cons: {
        ko: ['두께만큼 팩 에너지 밀도가 줄어듦', '재료·공정 원가 상승', '습기·진동에 따른 성능 저하 관리 필요'],
        en: ['Thickness costs energy density', 'Higher material and process cost', 'Moisture and vibration can degrade it']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '운모 배리어 vs 에어로겔 배리어', en: 'Mica vs aerogel barrier' },
        head: [{ ko: '운모', en: 'Mica' }, { ko: '에어로겔', en: 'Aerogel' }],
        rows: [
          { label: { ko: '절연', en: 'Isolation' }, a: { ko: '높음', en: 'High' }, b: { ko: '높음', en: 'High' } },
          { label: { ko: '단열', en: 'Insulation' }, a: { ko: '보통', en: 'Moderate' }, b: { ko: '매우 높음', en: 'Very high' } },
          { label: { ko: '두께', en: 'Thickness' }, a: { ko: '얇게 가능', en: 'Can be thin' }, b: { ko: '두꺼워지기 쉬움', en: 'Tends to be thicker' } },
          { label: { ko: '원가', en: 'Cost' }, a: { ko: '상대적으로 낮음', en: 'Lower' }, b: { ko: '높음', en: 'Higher' } }
        ]
      },
      explode: [0, 0.38, 0],
      focus: { dist: 3.8, theta: 1.25, phi: 0.98 },
      anchor: [0, 0.01, 0]
    },
    {
      id: 'mount', cat: 'structure', catName: { ko: '구조', en: 'Structure' },
      name: { ko: '마운트 빔', en: 'Mount beam' },
      sub: { ko: 'MOUNT BEAM · CROSS MEMBER', en: 'MOUNT BEAM · CROSS MEMBER' },
      sum: {
        ko: '팩을 차체에 묶는 보강 빔. 하중을 차체 여러 지점으로 나눠 전달합니다.',
        en: 'Reinforcing beams that tie the pack to the body and spread loads across several mounting points.'
      },
      specs: [
        { k: { ko: '재질', en: 'Material' }, v: { ko: '알루미늄 압출', en: 'Extruded aluminium' } },
        { k: { ko: '체결', en: 'Fastening' }, v: { ko: '볼트 · 리벳', en: 'Bolts and rivets' } },
        { k: { ko: '역할', en: 'Duty' }, v: { ko: '장착 강성 · 하중 분산', en: 'Mount stiffness, load spread' } },
        { k: { ko: '위치', en: 'Location' }, v: { ko: '팩 좌우 · 전후 크로스', en: 'Pack sides and cross members' } }
      ],
      role: {
        ko: '마운트 빔은 팩 무게와 충돌 하중을 차체 마운트로 나눠 전달합니다. 마운트 지점을 여러 곳에 두면 한 곳에 힘이 몰리지 않고, 빔이 팩 단면을 잡아주어 바닥 진동도 줄어듭니다. 볼트 체결 순서와 토크를 지키지 않으면 팩에 뒤틀림이 남아 실링이 상할 수 있습니다.',
        en: 'Mount beams spread pack weight and crash loads into the body mounts. Several attachment points keep force from concentrating, and beams brace the pack section to reduce floor vibration. If bolt order and torque are not respected, the pack can stay distorted and the seal can suffer.'
      },
      pros: {
        ko: ['하중을 여러 지점으로 나눠 차체 피로 감소', '팩 단면 강성을 보강', '정비 시 팩 분리·재장착이 명확'],
        en: ['Load spread lowers body fatigue', 'Braces the pack section', 'Clear to drop and refit the pack in service']
      },
      cons: {
        ko: ['빔·볼트가 무게와 원가를 더함', '체결 순서·토크 관리가 필요', '차체 쪽 마운트 보강도 함께 필요'],
        en: ['Beams and bolts add weight and cost', 'Bolt order and torque need control', 'Body-side mounts need reinforcement too']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '팩 일체 마운트 vs 서브프레임', en: 'Integrated mounts vs subframe' },
        head: [{ ko: '팩 일체', en: 'Integrated' }, { ko: '서브프레임', en: 'Subframe' }],
        rows: [
          { label: { ko: '무게', en: 'Weight' }, a: { ko: '가벼움', en: 'Light' }, b: { ko: '무거움', en: 'Heavy' } },
          { label: { ko: '장착 강성', en: 'Mount stiffness' }, a: { ko: '팩 구조에 의존', en: 'Depends on pack' }, b: { ko: '별도 확보 용이', en: 'Easier to guarantee' } },
          { label: { ko: '정비', en: 'Service' }, a: { ko: '팩 단위 탈거', en: 'Pack-off service' }, b: { ko: '프레임 단위 분리', en: 'Frame-level removal' } },
          { label: { ko: '원가', en: 'Cost' }, a: { ko: '낮음', en: 'Lower' }, b: { ko: '높음', en: 'Higher' } }
        ]
      },
      explode: [0, -0.06, 0],
      focus: { dist: 4.2, theta: 0.5, phi: 0.7 },
      anchor: [-1.2, 0, 0]
    },
    {
      id: 'harness', cat: 'control', catName: { ko: '제어', en: 'Control' },
      name: { ko: '센싱 하네스', en: 'Sensing harness' },
      sub: { ko: 'VOLTAGE · TEMPERATURE LOOM', en: 'VOLTAGE · TEMPERATURE LOOM' },
      sum: {
        ko: '셀 전압·온도 센서 신호를 CMU로 모으는 얇은 배선입니다.',
        en: 'Thin wiring that gathers cell voltage and temperature signals into the CMU.'
      },
      specs: [
        { k: { ko: '신호', en: 'Signals' }, v: { ko: '전압 · 온도 센서', en: 'Voltage, temperature' } },
        { k: { ko: '경로', en: 'Route' }, v: { ko: '모듈 → CMU → BMS', en: 'Module → CMU → BMS' } },
        { k: { ko: '고정', en: 'Routing' }, v: { ko: '클립 · 가이드', en: 'Clips and guides' } },
        { k: { ko: '역할', en: 'Duty' }, v: { ko: '감시 신호 수집', en: 'Collect sensing signals' } }
      ],
      role: {
        ko: '하네스는 모듈마다 붙은 온도 센서와 전압 탭을 CMU까지 끌어옵니다. 고전압 버스바와 간섭하지 않도록 거리를 두고, 진동에 마모되지 않게 클립으로 고정합니다. 배선이 끊기면 BMS가 셀 상태를 볼 수 없어 출력이 제한되므로, 조립 후 연속성 검사를 반드시 거칩니다.',
        en: 'The harness carries each module’s temperature sensors and voltage taps to the CMU. It is routed clear of the HV busbars and clipped against vibration wear. If a wire breaks, the BMS loses sight of a cell and limits output, so continuity is always checked after assembly.'
      },
      pros: {
        ko: ['모듈별 센서를 유연하게 배치', '표준 커넥터·클립으로 정비가 쉬움', '설계 변경 시 경로 수정이 간단'],
        en: ['Flexible sensor placement per module', 'Standard connectors and clips ease service', 'Route changes are simple at design stage']
      },
      cons: {
        ko: ['배선이 많아 팩 내부가 복잡해짐', '마모·단선 시 셀 감시 공백 발생', '커넥터 접촉 불량이 오진을 만들 수 있음'],
        en: ['Many wires crowd the pack', 'Wear or breakage leaves sensing gaps', 'Poor connector contact can cause false faults']
      },
      compare: {
        type: 'pair',
        title: { ko: '설계 선택 비교', en: 'Design trade-off' },
        cap: { ko: '와이어 하네스 vs FPC', en: 'Wire harness vs FPC' },
        head: [{ ko: '와이어', en: 'Wire' }, { ko: 'FPC', en: 'FPC' }],
        rows: [
          { label: { ko: '유연성', en: 'Flexibility' }, a: { ko: '높음', en: 'High' }, b: { ko: '보드 형상에 맞춤', en: 'Formed to the board' } },
          { label: { ko: '부품 수', en: 'Part count' }, a: { ko: '많음', en: 'Many' }, b: { ko: '적음', en: 'Few' } },
          { label: { ko: '조립', en: 'Assembly' }, a: { ko: '수작업 비중 큼', en: 'Labour-heavy' }, b: { ko: '일체 조립 유리', en: 'Easier to integrate' } },
          { label: { ko: '수리', en: 'Repair' }, a: { ko: '부분 교체 쉬움', en: 'Easy partial replacement' }, b: { ko: '모듈 단위 교체', en: 'Module-level swap' } }
        ]
      },
      explode: [0, 0.62, 0.12],
      focus: { dist: 3.4, theta: 1.35, phi: 0.85 },
      anchor: [-0.3, 0.02, 0]
    }
  ];

  D.parts = parts;

  /* ------------------------------------------------------------- 화학 비교 */
  D.chem = {
    lfp: {
      key: 'lfp',
      name: { ko: 'LFP', en: 'LFP' },
      long: { ko: '리튬인산철', en: 'Lithium iron phosphate' },
      color: '#5ef2c0',
      cars: [
        { ko: '기아 레이 EV 35.2 kWh', en: 'Kia Ray EV 35.2 kWh' },
        { ko: '테슬라 모델 Y RWD 62.1 kWh', en: 'Tesla Model Y RWD 62.1 kWh' }
      ]
    },
    ncm: {
      key: 'ncm',
      name: { ko: 'NCM', en: 'NCM' },
      long: { ko: '니켈·코발트·망간', en: 'Nickel cobalt manganese' },
      color: '#45e0ff',
      cars: [
        { ko: '현대 아이오닉 5 84.0 kWh', en: 'Hyundai IONIQ 5 84.0 kWh' },
        { ko: '테슬라 모델 Y LR 81.6 kWh', en: 'Tesla Model Y LR 81.6 kWh' }
      ]
    },
    rows: [
      { k: { ko: '에너지 밀도', en: 'Energy density' }, lfp: { ko: '낮음', en: 'Lower' }, ncm: { ko: '높음', en: 'Higher' } },
      { k: { ko: '수명 (사이클)', en: 'Cycle life' }, lfp: { ko: '김', en: 'Long' }, ncm: { ko: '보통', en: 'Moderate' } },
      { k: { ko: '열 안정성', en: 'Thermal stability' }, lfp: { ko: '높음', en: 'High' }, ncm: { ko: '상대적으로 낮음', en: 'Lower' } },
      { k: { ko: '저온 성능', en: 'Cold performance' }, lfp: { ko: '약함', en: 'Weaker' }, ncm: { ko: '양호', en: 'Better' } },
      { k: { ko: '원가 · 공급', en: 'Cost & supply' }, lfp: { ko: '낮음 · 안정적', en: 'Lower, stable' }, ncm: { ko: '높음 · 변동', en: 'Higher, volatile' } }
    ],
    note: {
      ko: '화학 특성은 일반 공학 기술입니다. 차종 용량은 현대·기아 공식 제원, 테슬라 환경부 인증(2025~26년형) 기준이며 트림에 따라 달라집니다.',
      en: 'Chemistry traits are general engineering knowledge. Vehicle capacities come from Hyundai/Kia official specs and Tesla Korean MoE certification (2025–26 models) and vary by trim.'
    }
  };

  /* ---------------------------------------------------------------- 흐름 */
  D.flows = {
    cooling: {
      id: 'cooling', color: '#5ef2c0', accent: '#45e0ff',
      label: { ko: '냉각 순환', en: 'Coolant loop' },
      badge: { ko: '냉각수', en: 'Coolant' },
      desc: {
        ko: '냉각수 입구 → 냉각 플레이트 채널 → 출구. 셀에서 올라온 열을 팩 밖 열교환기로 실어냅니다.',
        en: 'Coolant inlet → cold-plate channels → outlet, carrying cell heat out to the vehicle heat exchanger.'
      },
      paths: [
        {
          label: { ko: '입구 → 냉각 채널', en: 'Inlet → channels' }, value: { ko: '유입', en: 'In' }, pct: 100,
          nodes: [
            { part: 'cooling', at: [-1.24, 0.012, 0.52] },
            { part: 'cooling', at: [-0.62, 0.012, 0.52] },
            { part: 'cooling', at: [-0.62, 0.012, -0.52] },
            { part: 'cooling', at: [0, 0.012, -0.52] }
          ]
        },
        {
          label: { ko: '채널 → 출구', en: 'Channels → outlet' }, value: { ko: '유출', en: 'Out' }, pct: 100,
          nodes: [
            { part: 'cooling', at: [0, 0.012, -0.52] },
            { part: 'cooling', at: [0.62, 0.012, -0.52] },
            { part: 'cooling', at: [0.62, 0.012, 0.52] },
            { part: 'cooling', at: [1.24, 0.012, 0.52] }
          ]
        }
      ]
    },
    charge: {
      id: 'charge', color: '#ffc36b', accent: '#ff8a4c',
      label: { ko: '충전 전류', en: 'Charging current' },
      badge: { ko: '충전 전력', en: 'Charging power' },
      desc: {
        ko: 'HV 커넥터 → 컨택터 → 버스바 → 셀 모듈. 충전기의 전력이 팩 안으로 들어오는 경로입니다.',
        en: 'HV connector → contactor → busbar → cell modules: the path charger power takes into the pack.'
      },
      paths: [
        {
          label: { ko: '커넥터 → 컨택터', en: 'Connector → contactor' }, value: { ko: '유입', en: 'In' }, pct: 100,
          nodes: [
            { part: 'hv-box', at: [0.34, 0.06, 0.18] },
            { part: 'hv-box', at: [0.1, 0.02, 0.06] },
            { part: 'busbar', at: [1.0, 0.005, 0.0] }
          ]
        },
        {
          label: { ko: '버스바 → 셀 모듈', en: 'Busbar → modules' }, value: { ko: '분배', en: 'Split' }, pct: 100,
          nodes: [
            { part: 'busbar', at: [0.7, 0.005, 0] },
            { part: 'busbar', at: [0.0, 0.005, 0] },
            { part: 'cell-array', at: [-0.6, 0.07, 0.4] }
          ]
        }
      ]
    }
  };

  window.STUDIO_DATA = D;
})();
