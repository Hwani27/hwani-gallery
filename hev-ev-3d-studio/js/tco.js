/* ==========================================================================
   HEV vs EV 구동계 3D 분해 스튜디오 — 유지비(TCO) 시뮬레이터
   · 계산은 전부 순수 함수(calc)로 두고, DOM 은 그 결과를 그리기만 한다.
   · node 로 숫자 검증: require('./tco.js').calc(...)  (아래 UMD 꼬리 참고)
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./tco-data.js'));
    return;
  }
  var api = factory(root.STUDIO_TCO_DATA);
  root.STUDIO_TCO = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', api.boot);
    else api.boot();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (DATA) {
  'use strict';

  /* ------------------------------------------------------------- 상수·세제 */
  var YEARS = 5;
  var HEV_CC_WON = 140;      // 비영업용 승용 1,600cc 이하 cc당 세액
  var EDU_RATE = 1.3;        // 지방교육세 30%
  var EV_TAX_WON = 100000;   // 그 밖의 승용차(전기차) 정액

  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  /* 내연차 차령 경감: 3년차 5% … 12년 이상 50% (지방세법 §127①2호) */
  function ageFactor(year) {
    if (year < 3) return 1;
    var cut = Math.min(50, 5 * (year - 2));
    return 1 - cut / 100;
  }
  function hevTaxYear(cc, year) {
    return cc * HEV_CC_WON * ageFactor(year) * EDU_RATE;
  }
  function evTaxYear() { return EV_TAX_WON * EDU_RATE; }

  function taxSeries(cc, firstYearValue, ev) {
    var out = [];
    for (var y = 1; y <= YEARS; y++) {
      out.push(ev ? firstYearValue : firstYearValue * ageFactor(y));
    }
    return out;
  }

  /* ---------------------------------------------------------------- 계산부 */
  /**
   * @param {object} inp  표시 단위 입력값 (km, 원/L, 원/kWh, %, 만원)
   * @param {object} h    HEV 차종 { kmPerL, cc }
   * @param {object} e    EV 차종  { kwh, km }
   */
  function calc(inp, h, e) {
    var km = Math.max(0, num(inp.annualKm));
    var fuel = num(inp.fuelPrice);
    var slow = num(inp.slowPrice);
    var fast = num(inp.fastPrice);
    var ratio = Math.min(100, Math.max(0, num(inp.fastRatio))) / 100;

    var kpl = h.kmPerL;
    var kpk = e.km / e.kwh;                    // km/kWh (배터리→바퀴 환산)
    var blended = slow * (1 - ratio) + fast * ratio;

    var hevEnergy = km / kpl * fuel;           // 원/년
    var evKwh = km / kpk;                      // kWh/년
    var evEnergy = evKwh * blended;

    var taxHev1 = inp.taxHev != null && inp.taxHev !== ''
      ? num(inp.taxHev) * 10000
      : hevTaxYear(h.cc, 1);
    var taxEv1 = inp.taxEv != null && inp.taxEv !== ''
      ? num(inp.taxEv) * 10000
      : evTaxYear();

    var insHev = num(inp.insHev) * 10000;
    var insEv = num(inp.insEv) * 10000;
    var mHev = num(inp.maintHev) * 10000;
    var mEv = num(inp.maintEv) * 10000;

    var taxHevSeq = taxSeries(h.cc, taxHev1, false);
    var taxEvSeq = taxSeries(null, taxEv1, true);

    var hevAnnual = hevEnergy + taxHev1 + insHev + mHev;
    var evAnnual = evEnergy + taxEv1 + insEv + mEv;

    var sum = function (a) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return t; };

    var hev5 = hevEnergy * YEARS + sum(taxHevSeq) + (insHev + mHev) * YEARS;
    var ev5 = evEnergy * YEARS + sum(taxEvSeq) + (insEv + mEv) * YEARS;

    /* 손익분기용 분해 */
    var varHev = kpl > 0 ? fuel / kpl : 0;     // 원/km
    var varEv = kpk > 0 ? blended / kpk : 0;
    var fixedHev = taxHev1 + insHev + mHev;
    var fixedEv = taxEv1 + insEv + mEv;
    var fixedGap = fixedHev - fixedEv;         // +면 고정비는 EV가 싸다
    var slope = varHev - varEv;                // +면 km당 비용도 EV가 싸다
    var saving = hevAnnual - evAnnual;         // +면 EV가 연간 저렴

    var beKm = slope !== 0 ? -fixedGap / slope : null;   // 이 주행거리에서 연간 비용이 같아진다
    var beElec = evKwh > 0 ? (hevEnergy + fixedGap) / evKwh : null;
    var beFuel = km > 0 ? (evAnnual - fixedHev) * kpl / km : null;
    var gapWon = num(inp.priceGap) * 10000;
    var payback = (gapWon > 0 && saving > 0) ? gapWon / saving : null;

    return {
      years: YEARS,
      km: km, kpl: kpl, kpk: kpk, blended: blended,
      hevEnergy: hevEnergy, evEnergy: evEnergy, evKwh: evKwh,
      taxHev1: taxHev1, taxEv1: taxEv1, taxHevSum: sum(taxHevSeq), taxEvSum: sum(taxEvSeq),
      insHev: insHev, insEv: insEv, mHev: mHev, mEv: mEv,
      hevAnnual: hevAnnual, evAnnual: evAnnual,
      hev5: hev5, ev5: ev5,
      savingAnnual: saving, saving5: hev5 - ev5,
      varHev: varHev, varEv: varEv,
      fixedHev: fixedHev, fixedEv: fixedEv, fixedGap: fixedGap, slope: slope,
      beKm: beKm, beElec: beElec, beFuel: beFuel, priceGap: gapWon, payback: payback,
      hevPerKm: km > 0 ? hevAnnual / km : 0,
      evPerKm: km > 0 ? evAnnual / km : 0
    };
  }

  /* -------------------------------------------------------------- 표시 도구 */
  var st = { lang: 'ko', hev: 'grandeur-hev', ev: 'ioniq5', vals: {}, open: false, last: null, taxEdited: { hev: false, ev: false } };

  function T() { return DATA.t[st.lang] || DATA.t.ko; }
  function loc(o) { return o && (o[st.lang] || o.ko) || ''; }
  function locale() { return st.lang === 'ko' ? 'ko-KR' : 'en-US'; }
  function won(n) { return Math.round(n).toLocaleString(locale()) + (st.lang === 'ko' ? '원' : ' KRW'); }
  function man(n) {
    if (st.lang === 'ko') {
      var m = n / 10000;
      var s = Math.abs(m) >= 100 ? Math.round(m).toLocaleString(locale()) : m.toFixed(1).replace(/\.0$/, '');
      return s + '만원';
    }
    var mm = n / 1e6;
    return (Math.abs(mm) >= 10 ? mm.toFixed(1) : mm.toFixed(2)).replace(/\.?0+$/, '') + 'M KRW';
  }
  function manNum(n) { // 표 안 숫자(단위는 캡션에) — 항상 소수 1자리
    var m = n / 10000;
    return m.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  function sign(n) { return n > 0 ? '+' : (n < 0 ? '−' : ''); }
  function fill(tpl, map) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; });
  }
  function hevCar() { return byId(DATA.cars.hev, st.hev); }
  function evCar() { return byId(DATA.cars.ev, st.ev); }
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  /* ------------------------------------------------------------- 입력 정의 */
  var FIELDS = [
    { id: 'annualKm', g: 'drive', key: 'fAnnualKm', unit: 'uKmYear', min: 1000, max: 80000, step: 500, dp: 0, slider: true },
    { id: 'fuelPrice', g: 'energy', key: 'fFuel', unit: 'uWonL', min: 800, max: 3000, step: 1, dp: 0, slider: true },
    { id: 'slowPrice', g: 'energy', key: 'fSlow', unit: 'uWonKwh', min: 0, max: 700, step: 0.1, dp: 1, slider: true },
    { id: 'fastPrice', g: 'energy', key: 'fFast', unit: 'uWonKwh2', min: 0, max: 800, step: 0.1, dp: 1, slider: true },
    { id: 'fastRatio', g: 'energy', key: 'fRatio', unit: 'uPct', min: 0, max: 100, step: 1, dp: 0, slider: true },
    { id: 'insHev', g: 'fixed', key: 'fInsHev', unit: 'uManYear', min: 0, max: 400, step: 1, dp: 0 },
    { id: 'insEv', g: 'fixed', key: 'fInsEv', unit: 'uManYear', min: 0, max: 400, step: 1, dp: 0 },
    { id: 'maintHev', g: 'fixed', key: 'fMaintHev', unit: 'uManYear', min: 0, max: 400, step: 1, dp: 0 },
    { id: 'maintEv', g: 'fixed', key: 'fMaintEv', unit: 'uManYear', min: 0, max: 400, step: 1, dp: 0 },
    { id: 'taxHev', g: 'tax', key: 'fTaxHev', unit: 'uManYear', min: 0, max: 400, step: 0.1, dp: 1, auto: 'hev' },
    { id: 'taxEv', g: 'tax', key: 'fTaxEv', unit: 'uManYear', min: 0, max: 200, step: 0.1, dp: 1, auto: 'ev' },
    { id: 'priceGap', g: 'tax', key: 'fGap', unit: 'uMan', min: -5000, max: 8000, step: 1, dp: 0 }
  ];

  function defaults() {
    var v = {};
    for (var k in DATA.defaults) if (Object.prototype.hasOwnProperty.call(DATA.defaults, k)) v[k] = DATA.defaults[k];
    v.taxHev = round1(hevTaxYear(hevCar().cc, 1) / 10000);
    v.taxEv = round1(evTaxYear() / 10000);
    return v;
  }
  function round1(n) { return Math.round(n * 10) / 10; }

  /* 세액은 화면에 만원 단위로 보여주되, 손대지 않았으면 제도 계산값을 그대로 쓴다 */
  function calcInput() {
    var v = {};
    for (var k in st.vals) if (Object.prototype.hasOwnProperty.call(st.vals, k)) v[k] = st.vals[k];
    if (!st.taxEdited.hev) v.taxHev = null;
    if (!st.taxEdited.ev) v.taxEv = null;
    return v;
  }

  /* ------------------------------------------------------------------ DOM */
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  var built = false;

  function buildInputs() {
    var box = $('#tcoInputs');
    if (!box || built) return;
    var t = T();
    var html = '';

    /* 차종 */
    html += '<div class="tco-group">' +
      '<h3>' + t.gCar + '</h3>' +
      '<div class="tco-cars" data-side="hev">' +
      '<span class="tco-side"><i class="dot dot-hev"></i>HEV</span>' +
      DATA.cars.hev.map(function (c) {
        return '<button class="tco-car is-hev" type="button" data-side="hev" data-car="' + c.id + '">' + loc(c.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="tco-cars" data-side="ev">' +
      '<span class="tco-side"><i class="dot dot-ev"></i>EV</span>' +
      DATA.cars.ev.map(function (c) {
        return '<button class="tco-car is-ev" type="button" data-side="ev" data-car="' + c.id + '">' + loc(c.name) + '</button>';
      }).join('') + '</div>' +
      '<p class="tco-cap" id="tcoSpecHev"></p>' +
      '<p class="tco-cap" id="tcoSpecEv"></p>' +
      '</div>';

    var wide = window.matchMedia && window.matchMedia('(min-width: 861px)').matches;
    ['drive', 'energy', 'fixed', 'tax'].forEach(function (g) {
      var head = { drive: t.gDrive, energy: t.gEnergy, fixed: t.gFixed, tax: t.gTax }[g];
      var open = wide || g === 'drive';
      html += '<details class="tco-group" data-group="' + g + '"' + (open ? ' open' : '') + '>' +
        '<summary><span class="tco-sum-t">' + head + '</span><em class="tco-sum-v" data-sum="' + g + '"></em></summary>';
      FIELDS.filter(function (f) { return f.g === g; }).forEach(function (f) {
        var id = 'tco-' + f.id;
        html += '<div class="tco-field" data-field="' + f.id + '">' +
          '<label for="' + id + '">' + t[f.key] + '</label>' +
          '<input id="' + id + '" class="tco-num" type="number" inputmode="decimal" step="' + f.step + '" min="' + f.min + '" max="' + f.max + '" aria-label="' + t[f.key] + '">' +
          '<span class="u">' + t[f.unit] + '</span>' +
          (f.slider ? '<input class="range tco-range" type="range" min="' + f.min + '" max="' + f.max + '" step="' + f.step + '" aria-label="' + t[f.key] + '" data-range="' + f.id + '">' : '') +
          '</div>';
      });
      if (g === 'tax') {
        html += '<p class="tco-cap" id="tcoTaxHev"></p><p class="tco-cap" id="tcoTaxEv"></p>' +
          '<p class="tco-cap" id="tcoGapHint"></p>';
      }
      html += '</details>';
    });

    box.innerHTML = html;
    built = true;

    box.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('.tco-car') : null;
      if (!b) return;
      var side = b.getAttribute('data-side');
      var id = b.getAttribute('data-car');
      if (side === 'hev') { st.hev = id; st.taxEdited.hev = false; st.vals.taxHev = round1(hevTaxYear(hevCar().cc, 1) / 10000); }
      else { st.ev = id; st.taxEdited.ev = false; st.vals.taxEv = round1(evTaxYear() / 10000); }
      syncInputs();
      renderOut();
    });

    box.addEventListener('input', function (ev) {
      var tgt = ev.target;
      if (!tgt || !tgt.dataset) return;
      if (tgt.dataset.range) {
        var id = tgt.dataset.range;
        st.vals[id] = num(tgt.value);
        var field = box.querySelector('#tco-' + id);
        if (field) field.value = fmtVal(id, st.vals[id]);
        var fs = fieldById(id);
        if (fs) tgt.style.setProperty('--fill', ((Math.min(fs.max, Math.max(fs.min, num(tgt.value))) - fs.min) / (fs.max - fs.min) * 100).toFixed(1) + '%');
        renderOut();
      } else if (tgt.classList && tgt.classList.contains('tco-num')) {
        var f = fieldById(tgt.id.replace('tco-', ''));
        if (!f) return;
        var v = parseFloat(tgt.value);
        st.vals[f.id] = isFinite(v) ? v : 0;
        if (f.id === 'taxHev') st.taxEdited.hev = true;
        if (f.id === 'taxEv') st.taxEdited.ev = true;
        var r = box.querySelector('[data-range="' + f.id + '"]');
        if (r && isFinite(v)) r.value = String(Math.min(f.max, Math.max(f.min, v)));
        renderOut();
      }
    });

    box.addEventListener('change', function (ev) {
      var tgt = ev.target;
      if (!tgt || !tgt.classList || !tgt.classList.contains('tco-num')) return;
      var f = fieldById(tgt.id.replace('tco-', ''));
      if (!f) return;
      var v = parseFloat(tgt.value);
      if (!isFinite(v)) v = DATA.defaults[f.id];
      v = Math.min(f.max, Math.max(f.min, v));
      st.vals[f.id] = v;
      syncInputs();
      renderOut();
    });
  }

  function fieldById(id) {
    for (var i = 0; i < FIELDS.length; i++) if (FIELDS[i].id === id) return FIELDS[i];
    return null;
  }
  function fmtVal(id, v) {
    var f = fieldById(id);
    if (!f) return String(v);
    return f.dp ? Number(num(v).toFixed(f.dp)).toString() : String(Math.round(num(v)));
  }

  function syncInputs() {
    var box = $('#tcoInputs');
    if (!box) return;
    var t = T();
    FIELDS.forEach(function (f) {
      var n = box.querySelector('#tco-' + f.id);
      if (n) n.value = fmtVal(f.id, st.vals[f.id]);
      var r = box.querySelector('[data-range="' + f.id + '"]');
      if (r) {
        var v = Math.min(f.max, Math.max(f.min, num(st.vals[f.id])));
        r.value = String(v);
        r.style.setProperty('--fill', ((v - f.min) / (f.max - f.min) * 100).toFixed(1) + '%');
      }
    });
    /* 헤더 */
    var kk = $('#tcoKicker'), tt = $('#tcoTitle'), ss = $('#tcoSub'), rr = $('#tcoReset'), cc = $('#tcoClose'), bt = $('#tcoBtn .btn-txt');
    if (kk) kk.textContent = t.kicker;
    if (tt) tt.textContent = t.title;
    if (ss) ss.textContent = t.sub;
    if (rr) rr.textContent = t.reset;
    if (cc) cc.setAttribute('aria-label', t.close);
    if (bt) bt.textContent = t.open;

    /* 차종 그룹 제목 */
    var carH = box.querySelector('.tco-group > h3');
    if (carH) carH.textContent = t.gCar;
    /* 차종 상태 */
    var chips = box.querySelectorAll('.tco-car');
    for (var i = 0; i < chips.length; i++) {
      var side = chips[i].getAttribute('data-side');
      var cid = chips[i].getAttribute('data-car');
      var on = cid === (side === 'hev' ? st.hev : st.ev);
      chips[i].classList.toggle('is-on', on);
      chips[i].textContent = loc(byId(side === 'hev' ? DATA.cars.hev : DATA.cars.ev, cid).name);
    }
    var hs = $('#tcoSpecHev'), es = $('#tcoSpecEv');
    if (hs) hs.textContent = loc(hevCar().spec);
    if (es) es.textContent = loc(evCar().spec);
    var th = $('#tcoTaxHev'), te = $('#tcoTaxEv'), gh = $('#tcoGapHint');
    if (th) th.textContent = fill(t.taxFormulaHev, { cc: hevCar().cc.toLocaleString(locale()), v: st.vals.taxHev });
    if (te) te.textContent = t.taxFormulaEv;
    if (gh) gh.textContent = t.gapHint;
    /* 그룹 제목·라벨 언어 반영 */
    var groups = box.querySelectorAll('.tco-group > summary .tco-sum-t');
    var heads = [t.gDrive, t.gEnergy, t.gFixed, t.gTax];
    for (var g = 0; g < groups.length && g < heads.length; g++) groups[g].textContent = heads[g];
    var sums = {
      drive: fmtVal('annualKm', st.vals.annualKm) + ' ' + t.uKmYear,
      energy: fmtVal('fuelPrice', st.vals.fuelPrice) + t.uWonL + ' · ' + fmtVal('slowPrice', st.vals.slowPrice) + '/' + fmtVal('fastPrice', st.vals.fastPrice) + ' · ' + fmtVal('fastRatio', st.vals.fastRatio) + '%',
      fixed: t.rIns + ' ' + fmtVal('insHev', st.vals.insHev) + '/' + fmtVal('insEv', st.vals.insEv) + ' · ' + t.legendMaint + ' ' + fmtVal('maintHev', st.vals.maintHev) + '/' + fmtVal('maintEv', st.vals.maintEv),
      tax: fmtVal('taxHev', st.vals.taxHev) + '/' + fmtVal('taxEv', st.vals.taxEv) + ' · ' + fmtVal('priceGap', st.vals.priceGap) + t.uMan
    };
    Object.keys(sums).forEach(function (g) {
      var e2 = box.querySelector('[data-sum="' + g + '"]');
      if (e2) e2.textContent = sums[g];
    });
    FIELDS.forEach(function (f) {
      var lb = box.querySelector('label[for="tco-' + f.id + '"]');
      if (lb) lb.textContent = t[f.key];
      var u = box.querySelector('[data-field="' + f.id + '"] .u');
      if (u) u.textContent = t[f.unit];
      var r = box.querySelector('[data-range="' + f.id + '"]');
      if (r) r.setAttribute('aria-label', t[f.key]);
    });
  }

  /* ------------------------------------------------------------- 결과 렌더 */
  function renderOut() {
    var out = $('#tcoOut');
    if (!out) return;
    var t = T();
    var h = hevCar(), e = evCar();
    var r = calc(calcInput(), h, e);
    st.last = r;

    var html = '';

    /* ① 연간 비용 표 */
    var rows = [
      { k: t.rEnergy, a: r.hevEnergy, b: r.evEnergy },
      { k: t.rTax, a: r.taxHev1, b: r.taxEv1 },
      { k: t.rIns, a: r.insHev, b: r.insEv },
      { k: t.rMaint, a: r.mHev, b: r.mEv }
    ];
    var tb = rows.map(function (x) {
      var d = x.a - x.b;
      return '<tr><th>' + x.k + '</th><td>' + manNum(x.a) + '</td><td>' + manNum(x.b) + '</td>' +
        '<td class="' + (d > 0 ? 'pos' : (d < 0 ? 'neg' : '')) + '">' + sign(d) + manNum(Math.abs(d)) + '</td></tr>';
    }).join('');
    var dt = r.hevAnnual - r.evAnnual;
    tb += '<tr class="is-total"><th>' + t.rTotal + '</th><td>' + manNum(r.hevAnnual) + '</td><td>' + manNum(r.evAnnual) + '</td>' +
      '<td class="' + (dt > 0 ? 'pos' : (dt < 0 ? 'neg' : '')) + '">' + sign(dt) + manNum(Math.abs(dt)) + '</td></tr>';

    html += '<section class="tco-sec"><h3 class="tco-sec-h"><span class="n">01</span>' + t.s1 + '</h3>' +
      '<div class="tco-tblwrap"><table class="tco-tbl"><thead><tr><th>' + t.cItem + '</th>' +
      '<th><i class="dot dot-hev"></i>HEV</th><th><i class="dot dot-ev"></i>EV</th><th>' + t.cDiff + '</th></tr></thead>' +
      '<tbody>' + tb + '</tbody></table></div>' +
      '<p class="tco-note">' + t.unitManYear + ' · ' + t.needHev + ' ' + r.kpl.toFixed(1) + ' km/L · ' +
      t.needEv + ' ' + r.kpk.toFixed(2) + ' km/kWh · ' + t.mixed + ' ' + Math.round(r.blended) + (st.lang === 'ko' ? '원/kWh' : ' KRW/kWh') + '</p>' +
      '</section>';

    /* ② 5년 누적 막대 */
    var maxT = Math.max(r.hev5, r.ev5) || 1;
    var partsHev = [
      { v: r.hevEnergy * YEARS, c: 'var(--hev)' },
      { v: r.taxHevSum, c: '#7f8ea6' },
      { v: r.insHev * YEARS, c: '#a48bff' },
      { v: r.mHev * YEARS, c: '#5fe0a0' }
    ];
    var partsEv = [
      { v: r.evEnergy * YEARS, c: 'var(--ev)' },
      { v: r.taxEvSum, c: '#7f8ea6' },
      { v: r.insEv * YEARS, c: '#a48bff' },
      { v: r.mEv * YEARS, c: '#5fe0a0' }
    ];
    function bar(name, cls, parts, total) {
      var segs = parts.map(function (p) {
        var w = Math.max(0, p.v) / maxT * 100;
        return w <= 0 ? '' : '<i style="width:' + w.toFixed(2) + '%;background:' + p.c + '"></i>';
      }).join('');
      return '<div class="tco-bar"><span class="nm"><i class="dot dot-' + cls + '"></i>' + name + '</span>' +
        '<span class="tco-track">' + segs + '</span><b class="tot">' + man(total) + '</b></div>';
    }
    html += '<section class="tco-sec"><h3 class="tco-sec-h"><span class="n">02</span>' + t.s2 + '</h3>' +
      '<div class="tco-bars">' + bar('HEV', 'hev', partsHev, r.hev5) + bar('EV', 'ev', partsEv, r.ev5) + '</div>' +
      '<div class="tco-legend">' +
      '<span><i style="background:var(--hev)"></i>' + t.legendEnergy + '</span>' +
      '<span><i style="background:#7f8ea6"></i>' + t.legendTax + '</span>' +
      '<span><i style="background:#a48bff"></i>' + t.legendIns + '</span>' +
      '<span><i style="background:#5fe0a0"></i>' + t.legendMaint + '</span>' +
      '</div><p class="tco-note">' + t.tblNote + '</p></section>';

    /* ③ 5년 차이 */
    var d5 = r.saving5;
    var evBetter = d5 > 0;
    html += '<section class="tco-sec"><h3 class="tco-sec-h"><span class="n">03</span>' + t.s3 + '</h3>' +
      '<div class="tco-diff ' + (evBetter ? 'is-ev' : 'is-hev') + '">' +
      '<b>' + man(Math.abs(d5)) + '</b>' +
      '<p>' + fill(evBetter ? t.diffEv : t.diffHev, { v: man(Math.abs(d5)) }) + '</p>' +
      '<em>' + fill(evBetter ? t.diffEvSub : t.diffHevSub, { a: man(Math.abs(r.savingAnnual)), m: man(Math.abs(r.savingAnnual) / 12) }) + '</em>' +
      '</div></section>';

    /* ④ 손익분기 */
    var be = [];
    if (r.beKm != null && r.beKm > 0) {
      be.push([t.beKm, fill(t.beKmAt, { v: Math.round(r.beKm).toLocaleString(locale()) }), r.slope > 0 ? t.beKmAtNote : t.beKmAtNoteNeg]);
    } else if (r.slope > 0 || (r.slope === 0 && r.fixedGap >= 0)) {
      be.push([t.beKm, t.beKmAllEv, fill(t.beKmAllEvNote, { v: man(Math.abs(r.fixedGap)) })]);
    } else {
      be.push([t.beKm, t.beKmAllHev, t.beKmAllHevNote]);
    }
    if (r.beElec != null && isFinite(r.beElec)) {
      be.push([t.beElec, Math.round(r.beElec).toLocaleString(locale()) + (st.lang === 'ko' ? '원/kWh' : ' KRW/kWh'),
        fill(t.beElecNote, { v: Math.round(r.blended).toLocaleString(locale()) + (st.lang === 'ko' ? '원/kWh' : ' KRW/kWh') })]);
    }
    if (r.beFuel != null && isFinite(r.beFuel) && r.beFuel > 0) {
      be.push([t.beFuel, Math.round(r.beFuel).toLocaleString(locale()) + (st.lang === 'ko' ? '원/L' : ' KRW/L'),
        fill(t.beFuelNote, { v: Math.round(num(st.vals.fuelPrice)).toLocaleString(locale()) + (st.lang === 'ko' ? '원/L' : ' KRW/L') })]);
    }
    if (r.priceGap > 0) {
      if (r.payback != null) be.push([t.beGap, fill(t.beGapYears, { v: (r.payback).toFixed(1) }),
        fill(t.beGapNote, { v: man(Math.abs(r.savingAnnual)) })]);
      else be.push([t.beGap, t.beGapNever, t.beGapNeverNote]);
    } else {
      be.push([t.beGap, t.beGapNone, t.gapNoneNote]);
    }
    html += '<section class="tco-sec"><h3 class="tco-sec-h"><span class="n">04</span>' + t.s4 + '</h3>' +
      '<div class="tco-be">' + be.map(function (x) {
        return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b><em>' + x[2] + '</em></div>';
      }).join('') + '</div></section>';

    /* ⑤ km당 원가 */
    var diffPerKm = r.hevPerKm - r.evPerKm;
    html += '<section class="tco-sec"><h3 class="tco-sec-h"><span class="n">05</span>' + t.s5 + '</h3>' +
      '<div class="tco-km">' +
      '<div><i class="dot dot-hev"></i><span>HEV</span><b>' + Math.round(r.hevPerKm).toLocaleString(locale()) + ' ' + t.perKm + '</b></div>' +
      '<div><i class="dot dot-ev"></i><span>EV</span><b>' + Math.round(r.evPerKm).toLocaleString(locale()) + ' ' + t.perKm + '</b></div>' +
      '</div>' +
      '<p class="tco-note">' + (diffPerKm > 0
        ? fill(t.perKmNote, { v: Math.round(diffPerKm).toLocaleString(locale()) + (st.lang === 'ko' ? '원' : ' KRW') })
        : fill(t.perKmNoteHev, { v: Math.round(Math.abs(diffPerKm)).toLocaleString(locale()) + (st.lang === 'ko' ? '원' : ' KRW') })) +
      ' · ' + fill(t.perKmMonth, { v: 'EV ' + man(r.evAnnual / 12) + ' · HEV ' + man(r.hevAnnual / 12) }) + '</p></section>';

    /* 면책·출처 */
    html += '<section class="tco-sec tco-foot"><p class="tco-disclaim">' + t.disclaim + '</p>' +
      '<p class="tco-note">' + t.deriv + ' ' + t.srcTax + ' ' + t.srcNote + '</p>' +
      '<h4>' + t.srcTitle + '</h4><ul class="tco-src">' +
      DATA.fees.map(function (f) {
        return '<li><a href="' + f.url + '" target="_blank" rel="noopener">' + loc(f.label) + '</a>' +
          '<span>' + loc(f.value) + ' · ' + f.date + '</span></li>';
      }).join('') + '</ul></section>';

    out.innerHTML = html;
  }

  /* --------------------------------------------------------------- 열고 닫기 */
  function open() {
    var m = $('#tcoModal');
    if (!m) return;
    st.lang = (document.documentElement.lang === 'en') ? 'en' : 'ko';
    buildInputs();
    syncInputs();
    renderOut();
    m.hidden = false;
    st.open = true;
    document.body.classList.add('is-tco');
    var b0 = $('#tcoBtn');
    if (b0) b0.setAttribute('aria-pressed', 'true');
    var c = $('#tcoClose');
    if (c) c.focus();
  }
  function close() {
    var m = $('#tcoModal');
    if (!m) return;
    m.hidden = true;
    st.open = false;
    document.body.classList.remove('is-tco');
    var b1 = $('#tcoBtn');
    if (b1) { b1.setAttribute('aria-pressed', 'false'); b1.focus(); }
  }
  function reset() {
    st.hev = 'grandeur-hev';
    st.ev = 'ioniq5';
    st.taxEdited = { hev: false, ev: false };
    st.vals = defaults();
    syncInputs();
    renderOut();
  }

  /* ------------------------------------------------------------------- boot */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    st.lang = (document.documentElement.lang === 'en') ? 'en' : 'ko';
    st.vals = defaults();
    buildInputs();
    syncInputs();
    renderOut();

    var btn = $('#tcoBtn');
    if (btn) btn.addEventListener('click', function () { st.open ? close() : open(); });
    var cls = $('#tcoClose');
    if (cls) cls.addEventListener('click', close);
    var rst = $('#tcoReset');
    if (rst) rst.addEventListener('click', reset);
    var modal = $('#tcoModal');
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) close(); });

    /* 모달이 열려 있을 때 Esc 는 모달만 닫는다(뒤쪽 스튜디오 단축키로 새지 않게 캡처 단계에서 처리) */
    window.addEventListener('keydown', function (e) {
      if (!st.open || e.key !== 'Escape') return;
      close();
      e.stopImmediatePropagation();
      e.preventDefault();
    }, true);
    window.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (st.open || tag === 'input' || tag === 'textarea') return;
      if ((e.key || '').toLowerCase() === 't') { e.preventDefault(); open(); }
    });

    /* 스튜디오의 한/영 전환에 맞춰 다시 그린다 (app.js 는 건드리지 않는다) */
    if (window.MutationObserver) {
      var last = document.documentElement.lang || 'ko';
      new MutationObserver(function () {
        var lang = document.documentElement.lang || 'ko';
        if (lang === last) return;
        last = lang;
        st.lang = lang === 'en' ? 'en' : 'ko';
        var bt = $('#tcoBtn .btn-txt');
        if (bt) bt.textContent = T().open;
        syncInputs();
        renderOut();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  return {
    boot: boot,
    calc: calc,
    open: open,
    close: close,
    reset: reset,
    state: st,
    defaults: function () { return defaults(); },
    set: function (id, v) {
      st.vals[id] = v;
      if (id === 'taxHev') st.taxEdited.hev = true;
      if (id === 'taxEv') st.taxEdited.ev = true;
      syncInputs(); renderOut();
    },
    setCar: function (side, id) { if (side === 'hev') st.hev = id; else st.ev = id; syncInputs(); renderOut(); },
    result: function () { return st.last; },
    DATA: DATA
  };
});
