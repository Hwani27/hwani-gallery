/* ==========================================================================
   HEV vs EV 구동계 3D 분해 스튜디오 — 유지비(TCO) 시뮬레이터 데이터
   · 차종 제원: js/data.js 와 같은 출처(현대·기아·테슬라 공식 제원, 2025~26년형)
   · 요금·세제 기본값: 2026-12-16 조사. 각 값에 기준일과 출처를 함께 둔다.
   · 보험료·정비비는 공개된 견적 범위 안에서 고른 '가정'값이다(공식 통계 아님).
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.STUDIO_TCO_DATA = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var D = {};

  D.meta = {
    asOf: '2026-12-16',
    years: 5,
    /* 5년 누적에서 자동차세만 차령 경감을 반영한다(내연차 3년차부터 연 5%, 전기차는 정액) */
    taxByAge: true
  };

  /* ------------------------------------------------------------------ 차종 */
  D.cars = {
    hev: [
      {
        id: 'grandeur-hev',
        name: { ko: '그랜저 HEV', en: 'Grandeur HEV' },
        kmPerL: 18.0,
        cc: 1598,
        spec: {
          ko: '1.6 T-GDi HEV · 복합 18.0 km/L(18인치) · 1,598cc',
          en: '1.6 T-GDi HEV · 18.0 km/L (18") · 1,598 cc'
        }
      },
      {
        id: 'sorento-hev',
        name: { ko: '쏘렌토 HEV', en: 'Sorento HEV' },
        kmPerL: 14.3,
        cc: 1598,
        spec: {
          ko: '1.6 T-GDi HEV · 복합 14.3 km/L · 1,598cc',
          en: '1.6 T-GDi HEV · 14.3 km/L · 1,598 cc'
        }
      }
    ],
    ev: [
      {
        id: 'ioniq5',
        name: { ko: '아이오닉 5', en: 'IONIQ 5' },
        kwh: 84.0, km: 485,
        spec: {
          ko: '84.0 kWh · 485 km (19인치) → 5.77 km/kWh 환산',
          en: '84.0 kWh · 485 km (19") → 5.77 km/kWh derived'
        }
      },
      {
        id: 'ray-ev',
        name: { ko: '레이 EV', en: 'Ray EV' },
        kwh: 35.2, km: 205,
        spec: {
          ko: '35.2 kWh LFP · 205 km → 5.82 km/kWh 환산',
          en: '35.2 kWh LFP · 205 km → 5.82 km/kWh derived'
        }
      },
      {
        id: 'model-y-rwd',
        name: { ko: '모델 Y RWD', en: 'Model Y RWD' },
        kwh: 62.1, km: 400,
        spec: {
          ko: '62.1 kWh LFP · 400 km → 6.44 km/kWh 환산',
          en: '62.1 kWh LFP · 400 km → 6.44 km/kWh derived'
        }
      },
      {
        id: 'model-y-lr',
        name: { ko: '모델 Y LR', en: 'Model Y LR' },
        kwh: 81.6, km: 500,
        spec: {
          ko: '81.6 kWh NCM · 500 km → 6.13 km/kWh 환산',
          en: '81.6 kWh NCM · 500 km → 6.13 km/kWh derived'
        }
      }
    ]
  };

  /* --------------------------------------------------------------- 기본값 */
  /* 단위: 연 주행거리 km, 유가 원/L, 전기 원/kWh, 비율 %, 보험·정비·차값 만원 */
  D.defaults = {
    annualKm: 15000,
    fuelPrice: 1833,      /* 오피넷 전국 평균 보통휘발유 1,833.01원/L (2026-12-15) */
    slowPrice: 295.0,     /* 기후부 공공 완속(30kW 미만) (2026-08-01 시행) */
    fastPrice: 348.4,     /* 기후부 공공 급속(100~200kW) (2026-08-01 시행) */
    fastRatio: 20,        /* 가정: 공공 급속 위주 이용자 20% */
    insHev: 110,          /* 가정: 30~40대 다이렉트 자차 포함 공개 견적 범위 73~125만원 */
    insEv: 120,           /* 가정: 아이오닉 5 공개 견적 119~140만원 */
    maintHev: 40,         /* 가정: 공개 자료 범위 35~55만원 */
    maintEv: 20,          /* 가정: 공개 자료 범위 12~25만원 */
    priceGap: 577         /* 아이오닉 5 롱레인지 5,410 − 그랜저 HEV 프리미엄 4,833 (2026-11 가격표) */
  };

  /* ------------------------------------------------------------ 요금 출처 */
  D.fees = [
    {
      id: 'fuel',
      label: { ko: '전국 평균 보통휘발유', en: 'National average gasoline' },
      value: { ko: '1,833.01원/L', en: 'KRW 1,833.01/L' },
      date: '2026-12-15',
      src: '한국석유공사 오피넷 평균판매가격',
      url: 'https://www.opinet.co.kr/user/dopttot/doptTotSelect.do'
    },
    {
      id: 'slow',
      label: { ko: '공공 완속 충전(30kW 미만)', en: 'Public slow charging (<30 kW)' },
      value: { ko: '295.0원/kWh', en: 'KRW 295.0/kWh' },
      date: '2026-08-01 시행',
      src: '기후에너지환경부 공공충전요금 5단계 개편',
      url: 'https://www.korea.kr/multi/visualNewsView.do?newsId=148967839'
    },
    {
      id: 'fast',
      label: { ko: '공공 급속 충전(100~200kW)', en: 'Public fast charging (100–200 kW)' },
      value: { ko: '348.4원/kWh', en: 'KRW 348.4/kWh' },
      date: '2026-08-01 시행',
      src: '기후에너지환경부 공공충전요금 5단계 개편',
      url: 'https://www.korea.kr/multi/visualNewsView.do?newsId=148967839'
    },
    {
      id: 'tax',
      label: { ko: '자동차세(비영업용 승용)', en: 'Vehicle tax (private passenger)' },
      value: { ko: 'cc당 140원 ×1.3 / 전기차 10만원 ×1.3', en: 'KRW 140/cc ×1.3 / EV flat 100k ×1.3' },
      date: '지방세법 §127 (2026 시행)',
      src: '지방세법 제127조·제151조',
      url: 'https://www.law.go.kr/법령/지방세법'
    }
  ];

  /* ---------------------------------------------------------------- 문구 */
  D.t = {
    ko: {
      kicker: 'TCO CALCULATOR · 5-YEAR OWNERSHIP',
      title: '유지비 시뮬레이터 — HEV vs EV 5년 총소유비용',
      sub: '차종과 조건을 바꾸면 연간 비용·5년 누적·손익분기가 바로 갱신됩니다.',
      open: '유지비',
      reset: '초기화',
      close: '닫기',
      gCar: '비교 차종',
      gDrive: '주행',
      gEnergy: '연료 · 충전',
      gFixed: '보험 · 정비',
      gTax: '세금 · 차값',
      fAnnualKm: '연 주행거리', uKmYear: 'km/년',
      fFuel: '휘발유 가격', uWonL: '원/L',
      fSlow: '완속 충전 단가', uWonKwh: '원/kWh',
      fFast: '급속 충전 단가', uWonKwh2: '원/kWh',
      fRatio: '급속 충전 비율', uPct: '%',
      fInsHev: 'HEV 보험료', fInsEv: 'EV 보험료', uManYear: '만원/년',
      fMaintHev: 'HEV 정비·소모품', fMaintEv: 'EV 정비·소모품',
      fTaxHev: 'HEV 자동차세', fTaxEv: 'EV 자동차세',
      fGap: '차값 차이 (EV − HEV)', uMan: '만원',
      taxFormulaHev: '배기량 {cc}cc × 140원 × 1.3 = {v}만원 (지방세법 §127, 차령 3년 미만)',
      taxFormulaEv: '전기차 정액 10만원 × 1.3 = 13만원 (차령 경감 없음)',
      gapHint: '제조사 가격표 시작가 기준(전기차 보조금·취득세 감면 미반영). 0이면 회수 기간을 계산하지 않습니다.',
      s1: '① 연간 비용', s2: '② 5년 누적 TCO', s3: '③ 5년 차이', s4: '④ 손익분기', s5: '⑤ 1km당 원가',
      rEnergy: '유류 · 전기', rTax: '자동차세', rIns: '보험료', rMaint: '정비 · 소모품', rTotal: '합계',
      cItem: '항목', cDiff: '차이 (HEV−EV)',
      unitManYear: '단위: 만원/년 · 합계는 1년차 기준',
      tblNote: '5년 누적에는 자동차세 차령 경감(3년차 −5% → 5년차 −15%)만 반영했습니다.',
      needHev: 'HEV 연비', needEv: 'EV 전비', mixed: '혼합 단가',
      beKm: '연 주행거리', beElec: '전기 평균 단가', beFuel: '휘발유 가격', beGap: '차값 차이 회수',
      beKmAllEv: '전 구간 EV 우세',
      beKmAllHev: '전 구간 HEV 우세',
      beKmAt: '{v} km/년',
      beKmAllEvNote: '연 0km에서도 세금·정비 차이로 EV가 {v} 유리합니다.',
      beKmAllHevNote: '전기 단가가 높아 주행거리와 무관하게 HEV가 유리합니다.',
      beKmAtNote: '이보다 많이 타면 EV, 적게 타면 HEV가 유리합니다.',
      beKmAtNoteNeg: '이보다 많이 타면 HEV, 적게 타면 EV가 유리합니다(전기 단가가 높은 경우).',
      beElecNote: '이 단가보다 비싸면 HEV가 유리합니다(현재 혼합 {v}).',
      beFuelNote: '이 가격보다 싸면 HEV가 유리합니다(현재 {v}).',
      beGapNote: '연 {v} 절약 기준. 보조금·취득세 감면을 넣으면 더 짧아집니다.',
      beGapNone: '계산 안 함',
      gapNoneNote: '차값 차이를 0으로 두면 계산하지 않습니다.',
      beGapNever: '회수 불가',
      beGapNeverNote: '연간 비용이 EV에서 더 들어 차값 차이를 회수하지 못합니다.',
      beGapYears: '{v}년',
      perKm: '원/km',
      perKmNote: 'EV가 1km당 {v} 저렴합니다. 많이 탈수록 격차가 커집니다.',
      perKmNoteHev: 'HEV가 1km당 {v} 저렴합니다.',
      perKmMonth: '월 환산 {v}',
      diffEv: 'EV가 5년간 {v} 적게 듭니다',
      diffHev: 'HEV가 5년간 {v} 적게 듭니다',
      diffEvSub: '연 {a} · 월 {m} 차이',
      diffHevSub: '연 {a} · 월 {m} 차이',
      legendEnergy: '에너지', legendTax: '자동차세', legendIns: '보험', legendMaint: '정비',
      disclaim: '제원·요금은 시점·지역·개인에 따라 달라지는 추정치이며 보험·정비·감가는 가정입니다. 감가상각·잔존가치·구매보조금·취득세는 계산에서 제외했습니다(순수 유지비 비교). 차값 차이는 ④ 회수 기간에만 사용했습니다.',
      srcTitle: '출처 · 기준일',
      srcNote: '가격·요금은 2026-12-16 조사 기준입니다.',
      srcTax: '보험료·정비비는 공개된 다이렉트 견적·정비 자료 범위에서 고른 가정값입니다.',
      deriv: '전비는 배터리 용량과 1회 충전 주행거리에서 환산했습니다(충전 손실 제외).'
    },
    en: {
      kicker: 'TCO CALCULATOR · 5-YEAR OWNERSHIP',
      title: 'Running-cost simulator — 5-year HEV vs EV TCO',
      sub: 'Change the cars or the assumptions and the annual cost, 5-year total and break-even update instantly.',
      open: 'Running cost',
      reset: 'Reset',
      close: 'Close',
      gCar: 'Cars compared',
      gDrive: 'Driving',
      gEnergy: 'Fuel · charging',
      gFixed: 'Insurance · service',
      gTax: 'Tax · price gap',
      fAnnualKm: 'Annual distance', uKmYear: 'km/yr',
      fFuel: 'Petrol price', uWonL: 'KRW/L',
      fSlow: 'Slow charging', uWonKwh: 'KRW/kWh',
      fFast: 'Fast charging', uWonKwh2: 'KRW/kWh',
      fRatio: 'Fast-charge share', uPct: '%',
      fInsHev: 'HEV insurance', fInsEv: 'EV insurance', uManYear: '10k KRW/yr',
      fMaintHev: 'HEV service', fMaintEv: 'EV service',
      fTaxHev: 'HEV vehicle tax', fTaxEv: 'EV vehicle tax',
      fGap: 'Price gap (EV − HEV)', uMan: '10k KRW',
      taxFormulaHev: '{cc} cc × KRW 140 × 1.3 = {v}k KRW (Local Tax Act §127, under 3 years old)',
      taxFormulaEv: 'EV flat 100k × 1.3 = 130k KRW (no age reduction)',
      gapHint: 'List starting prices (no EV subsidy or acquisition-tax relief). At 0 the payback is skipped.',
      s1: '① Annual cost', s2: '② 5-year TCO', s3: '③ 5-year difference', s4: '④ Break-even', s5: '⑤ Cost per km',
      rEnergy: 'Fuel · electricity', rTax: 'Vehicle tax', rIns: 'Insurance', rMaint: 'Service · consumables', rTotal: 'Total',
      cItem: 'Item', cDiff: 'Diff (HEV−EV)',
      unitManYear: 'unit: 10k KRW/yr · totals are year one',
      tblNote: '5-year totals apply only the vehicle-tax age reduction (year 3 −5% → year 5 −15%).',
      needHev: 'HEV economy', needEv: 'EV efficiency', mixed: 'blended rate',
      beKm: 'Annual distance', beElec: 'Average electricity', beFuel: 'Petrol price', beGap: 'Price-gap payback',
      beKmAllEv: 'EV ahead at any distance',
      beKmAllHev: 'HEV ahead at any distance',
      beKmAt: '{v} km/yr',
      beKmAllEvNote: 'Even at 0 km/yr the tax and service gap keeps EV ahead by {v}.',
      beKmAllHevNote: 'Electricity is expensive enough that HEV wins at every distance.',
      beKmAtNote: 'Above this, EV is cheaper; below it, HEV.',
      beKmAtNoteNeg: 'Above this HEV is cheaper, below it EV (electricity is pricey here).',
      beElecNote: 'Above this rate HEV wins (blended now {v}).',
      beFuelNote: 'Below this price HEV wins (now {v}).',
      beGapNote: 'At {v} saved per year. Subsidies and tax relief shorten it.',
      beGapNone: 'not calculated',
      gapNoneNote: 'Set a price gap to see the payback.',
      beGapNever: 'never',
      beGapNeverNote: 'EV costs more per year here, so the price gap never pays back.',
      beGapYears: '{v} yr',
      perKm: 'KRW/km',
      perKmNote: 'EV is {v} cheaper per km; the gap widens with distance.',
      perKmNoteHev: 'HEV is {v} cheaper per km.',
      perKmMonth: 'monthly {v}',
      diffEv: 'EV costs {v} less over 5 years',
      diffHev: 'HEV costs {v} less over 5 years',
      diffEvSub: '{a} per year · {m} per month',
      diffHevSub: '{a} per year · {m} per month',
      legendEnergy: 'Energy', legendTax: 'Tax', legendIns: 'Insurance', legendMaint: 'Service',
      disclaim: 'Specs and rates are estimates that vary by date, region and driver; insurance, service and depreciation are assumptions. Depreciation, residual value, purchase subsidies and acquisition tax are excluded (running costs only). The price gap is used only for the payback in ④.',
      srcTitle: 'Sources · as of',
      srcNote: 'Prices and rates checked on 2026-12-16.',
      srcTax: 'Insurance and service figures are assumptions inside published quote and service ranges.',
      deriv: 'EV efficiency is derived from pack size and range (charging losses excluded).'
    }
  };

  return D;
});
