/* ==========================================================================
   EV 배터리팩 3D 분해 스튜디오 — UI · 인터랙션
   ========================================================================== */
(function () {
  'use strict';

  var D = window.STUDIO_DATA;
  var UI = D.ui;
  var app = document.getElementById('app');
  var canvas = document.getElementById('gl');

  var state = {
    lang: 'ko',
    selected: null,
    labels: true,
    explode: 0,
    flow: 'cooling',
    capture: false,
    ready: false,
    chem: 'ncm'
  };

  var studio = null;
  var labelEls = {};

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function t(k) {
    var d = UI[state.lang] || UI.ko;
    return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : k;
  }
  function loc(o) { return o && (o[state.lang] || o.ko) || ''; }
  function fmt(n) { return typeof n === 'number' ? n.toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US') : n; }

  /* ------------------------------------------------------------------ i18n */
  function applyLang() {
    document.documentElement.lang = state.lang;
    app.setAttribute('data-lang', state.lang);
    $$('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    });
    document.title = state.lang === 'ko'
      ? 'EV 배터리팩 3D 분해 스튜디오 · Battery Lab'
      : 'EV Battery Pack 3D Teardown Studio · Battery Lab';
    $('#langBtn').textContent = state.lang === 'ko' ? 'EN' : '한';
    $('#partCount').textContent = String(D.parts.length);
    renderPartList();
    renderChem();
    renderFlowMeta();
    if (state.selected) renderDetail(state.selected);
    updateCaptureMeta();
    if (window.__studio) window.__studio.lang = state.lang;
  }

  /* -------------------------------------------------------------- explode */
  function setExplode(v, fromSlider) {
    state.explode = v;
    studio.setExplode(v / 100);
    var out = $('#explodeVal');
    out.textContent = Math.round(v) + '%';
    var range = $('#explodeRange');
    if (!fromSlider) range.value = String(v);
    range.style.setProperty('--fill', v + '%');
    var btn = $('#explodeToggle');
    btn.setAttribute('aria-pressed', v > 50 ? 'true' : 'false');
    btn.textContent = v > 50 ? (state.lang === 'ko' ? '조립하기' : 'Assemble') : t('explodeAll');
    updateCaptureMeta();
  }

  /* ----------------------------------------------------------------- flow */
  function setFlow(id) {
    state.flow = id;
    studio.setFlow(id === 'off' ? null : id);
    $$('.flow-chip').forEach(function (c) {
      c.classList.toggle('is-on', c.getAttribute('data-flow') === id);
    });
    renderFlowMeta();
    if (window.__studio) window.__studio.flow = id;
  }

  function renderFlowMeta() {
    var box = $('#flowMeta');
    if (!box) return;
    if (state.flow === 'off') {
      box.innerHTML = '<p class="hint">' + (state.lang === 'ko'
        ? '흐름 애니메이션을 껐습니다. 부품과 적층 구조만 봅니다.'
        : 'Flow animation is off. Only parts and stacking are shown.') + '</p>';
      return;
    }
    var f = D.flows[state.flow];
    if (!f) return;
    var html = '<div class="flow-title"><span>' + loc(f.label) + '</span><b>' + loc(f.badge) + '</b></div>' +
      '<p class="flow-desc">' + loc(f.desc) + '</p>';
    f.paths.forEach(function (p) {
      html += '<div class="fp"><i style="background:' + f.color + ';box-shadow:0 0 8px ' + f.color + '99"></i>' +
        '<span>' + loc(p.label) + '</span><b>' + loc(p.value) + '</b></div>';
    });
    html += '<div class="flow-legend"><span><i class="lg" style="background:' + f.color + '"></i>' +
      (state.flow === 'cooling' ? t('legendCool') : t('legendPower')) + '</span></div>';
    box.innerHTML = html;
  }

  /* ---------------------------------------------------------------- chem */
  function setChem(key) {
    state.chem = key;
    $$('.chem-card').forEach(function (c) {
      c.classList.toggle('is-on', c.getAttribute('data-chem') === key);
    });
    $$('.chem-row').forEach(function (r) {
      r.setAttribute('data-pick', key);
    });
    renderChem();
    if (window.__studio) window.__studio.chem = key;
  }

  function renderChem() {
    var box = $('#chemTable');
    if (!box) return;
    var html = '<div class="chem-head"><span class="chem-th">' + t('chemTrait') + '</span>' +
      '<span class="chem-th lfp">LFP</span><span class="chem-th ncm">NCM</span></div>';
    D.chem.rows.forEach(function (row) {
      html += '<div class="chem-row">' +
        '<span class="chem-k">' + loc(row.k) + '</span>' +
        '<span class="chem-v lfp">' + loc(row.lfp) + '</span>' +
        '<span class="chem-v ncm">' + loc(row.ncm) + '</span></div>';
    });
    box.innerHTML = html;
    var cars = $('#chemCars');
    if (cars) {
      cars.innerHTML = D.chem[state.chem].cars.map(function (c) {
        return '<li>' + loc(c) + '</li>';
      }).join('');
      $('#chemCarsTitle').textContent = state.lang === 'ko'
        ? '대표 차종 · ' + loc(D.chem[state.chem].name)
        : 'Representative models · ' + loc(D.chem[state.chem].name);
    }
    var note = $('#chemNote');
    if (note) note.textContent = loc(D.chem.note);
  }

  /* --------------------------------------------------------------- parts UI */
  function renderPartList() {
    var list = $('#partList');
    if (!list) return;
    var html = '';
    D.parts.forEach(function (p) {
      var on = state.selected === p.id;
      html += '<button class="part-chip is-' + p.cat + (on ? ' is-on' : '') + '" data-part="' + p.id + '" role="listitem" type="button">' +
        '<i></i>' + loc(p.name) + '</button>';
    });
    list.innerHTML = html;
    $('#partCount').textContent = String(D.parts.length);
  }

  function selectPart(id) {
    var p = D.parts.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    state.selected = id;
    studio.selectPart(id);
    renderDetail(id);
    renderPartList();
    refreshLabels(true);
    var chip = $('.part-chip[data-part="' + id + '"]');
    if (chip && chip.scrollIntoView) chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    var det = $('#detailPanel');
    det.hidden = false;
    det.classList.remove('is-in');
    void det.offsetWidth;
    det.classList.add('is-in');
    updateInsets();
    if (window.__studio) window.__studio.selected = id;
  }

  function closeDetail() {
    state.selected = null;
    studio.clearSelection();
    $('#detailPanel').hidden = true;
    renderPartList();
    refreshLabels(true);
    updateInsets();
    if (window.__studio) window.__studio.selected = null;
  }

  function stepPart(dir) {
    var idx = -1;
    D.parts.forEach(function (p, i) { if (p.id === state.selected) idx = i; });
    idx = idx < 0 ? 0 : (idx + dir + D.parts.length) % D.parts.length;
    selectPart(D.parts[idx].id);
  }

  function renderDetail(id) {
    var p = D.parts.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var idx = -1;
    D.parts.forEach(function (x, i) { if (x.id === id) idx = i; });
    $('#detailCat').textContent = loc(p.catName);
    $('#detailIdx').textContent = (idx >= 0 ? String(idx + 1) : '—') + ' / ' + D.parts.length;
    $('#detailName').textContent = loc(p.name);
    $('#detailNameEn').textContent = loc(p.sub);
    $('#detailSum').textContent = loc(p.sum);

    var specs = '';
    p.specs.forEach(function (s) {
      specs += '<tr><th>' + loc(s.k) + '</th><td>' + loc(s.v) + '</td></tr>';
    });
    $('#detailSpecs').innerHTML = specs;
    $('#detailRole').textContent = loc(p.role);
    $('#detailPros').innerHTML = (p.pros[state.lang] || p.pros.ko).map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('#detailCons').innerHTML = (p.cons[state.lang] || p.cons.ko).map(function (x) { return '<li>' + x + '</li>'; }).join('');

    var cmp = p.compare;
    var titleEl = $('#compareTitle');
    if (!cmp) {
      $('#compareBars').innerHTML = '<p class="hint">—</p>';
      $('#compareCap').textContent = '';
      titleEl.textContent = '';
    } else {
      titleEl.textContent = loc(cmp.title || { ko: '비교', en: 'Comparison' });
      $('#compareCap').textContent = loc(cmp.cap);
      if (cmp.type === 'bars') {
        var rows = '';
        cmp.rows.forEach(function (r) {
          var pct = Math.max(2, Math.min(100, (r.value / cmp.max) * 100));
          rows += '<div class="cbar is-' + (r.kind || 'base') + '">' +
            '<span class="cname">' + loc(r.name) + '</span>' +
            '<span class="ctrack"><i class="cfill" style="width:' + pct.toFixed(1) + '%"></i></span>' +
            '<span class="cval">' + fmt(r.value) + ' ' + cmp.unit + '</span></div>';
        });
        $('#compareBars').innerHTML = rows;
      } else {
        var head = '<div class="pair-head"><span></span>';
        (cmp.head || []).forEach(function (h) { head += '<span class="ph">' + loc(h) + '</span>'; });
        head += '</div>';
        var pairs = '';
        cmp.rows.forEach(function (r) {
          pairs += '<div class="pair-row"><span class="plabel">' + loc(r.label) + '</span>' +
            '<span class="pval">' + loc(r.a) + '</span>' +
            '<span class="pval">' + loc(r.b) + '</span></div>';
        });
        $('#compareBars').innerHTML = head + pairs;
      }
    }
  }

  /* --------------------------------------------------------------- labels */
  function ensureLabel(id) {
    if (labelEls[id]) return labelEls[id];
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'lbl';
    el.setAttribute('data-part', id);
    el.innerHTML = '<i></i><span></span>';
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      selectPart(id);
    });
    $('#labels').appendChild(el);
    labelEls[id] = el;
    return el;
  }

  function refreshLabels() {
    var show = state.labels && !state.capture && state.ready;
    var layer = $('#labels');
    layer.style.display = show ? '' : 'none';
    if (!show) return;
    var pts = studio.labelPoints();
    pts.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    var boxes = [];
    var seen = {};
    pts.forEach(function (p) {
      var el = ensureLabel(p.id);
      var w = Math.max(52, loc(p.name).length * 7 + 20), h = 24;
      var shift = 0, bx, by, clash = true;
      var tries = [0, 26, 52, -26, 78];
      for (var ti = 0; ti < tries.length; ti++) {
        shift = tries[ti];
        bx = p.x - w / 2; by = p.y - h - shift;
        clash = boxes.some(function (b) {
          return !(bx + w < b.x || b.x + b.w < bx || by + h < b.y || b.y + b.h < by);
        });
        if (!clash) break;
      }
      if (clash) { el.classList.add('is-hidden'); return; }
      boxes.push({ x: bx, y: by, w: w, h: h });
      seen[p.id] = true;
      var part = D.parts.filter(function (x) { return x.id === p.id; })[0];
      el.className = 'lbl is-' + (part ? part.cat : 'structure') + (p.selected ? ' is-on' : '');
      el.querySelector('span').textContent = loc(p.name);
      el.style.transform = 'translate(-50%,-100%) translate(' + p.x.toFixed(1) + 'px,' + (p.y - shift).toFixed(1) + 'px)';
      el.style.left = '0px';
      el.style.top = '0px';
    });
    Object.keys(labelEls).forEach(function (id) {
      if (!seen[id]) labelEls[id].classList.add('is-hidden');
    });
  }

  /* ------------------------------------------------------------- capture */
  function enterCapture() {
    state.capture = true;
    app.classList.add('is-capture');
    document.body.classList.add('is-capture');
    studio.setInsets(0, 0, 0, 0);
    $('#captureFrame').hidden = false;
    $('#labels').style.display = 'none';
    updateCaptureMeta();
    toast(toastText('captureOn'), 2200);
  }
  function exitCapture() {
    state.capture = false;
    app.classList.remove('is-capture');
    document.body.classList.remove('is-capture');
    $('#captureFrame').hidden = true;
    updateInsets();
    refreshLabels();
    toast(toastText('captureOff'));
  }
  function updateCaptureMeta() {
    var title = state.lang === 'ko' ? 'EV 배터리팩 분해 뷰' : 'EV battery pack teardown';
    $('#capTitle').textContent = title;
    var d = new Date();
    var stamp = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    $('#capMeta').textContent = (state.lang === 'ko' ? '84 kWh급 콘셉트 · 분해 ' : '84 kWh-class concept · exploded ') +
      Math.round(state.explode) + '% · ' + stamp;
  }

  function savePng() {
    var data = studio.snapshot();
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      var x = c.getContext('2d');
      x.drawImage(img, 0, 0);
      var grad = x.createLinearGradient(0, c.height - 190, 0, c.height);
      grad.addColorStop(0, 'rgba(4,6,9,0)');
      grad.addColorStop(1, 'rgba(4,6,9,0.86)');
      x.fillStyle = grad;
      x.fillRect(0, c.height - 190, c.width, 190);
      var pad = Math.round(c.width * 0.045);
      x.fillStyle = 'rgba(255,255,255,0.6)';
      x.font = '600 ' + Math.round(c.width * 0.011) + 'px monospace';
      x.fillText('BATTERY LAB · TEARDOWN STUDIO', pad, c.height - pad - 58);
      x.fillStyle = '#f2f8ff';
      x.font = '700 ' + Math.round(c.width * 0.024) + 'px "Pretendard","Malgun Gothic",sans-serif';
      x.fillText($('#capTitle').textContent, pad, c.height - pad - 22);
      x.fillStyle = 'rgba(255,255,255,0.62)';
      x.font = '500 ' + Math.round(c.width * 0.0115) + 'px monospace';
      x.fillText($('#capMeta').textContent, pad, c.height - pad);
      var a = document.createElement('a');
      a.download = 'ev-battery-pack-' + Date.now() + '.png';
      a.href = c.toDataURL('image/png');
      a.click();
      toast(toastText('saved'));
    };
    img.src = data;
  }

  /* -------------------------------------------------------------- insets */
  function updateInsets() {
    if (!studio) return;
    var mobile = window.matchMedia('(max-width: 860px)').matches;
    var l = 0, r = 0, top = 64, b = 0;
    if (mobile) {
      top = 92;
      var dp0 = $('#detailPanel');
      if (dp0 && !dp0.hidden) {
        b = Math.min(dp0.offsetHeight || window.innerHeight * 0.58, window.innerHeight * 0.7);
      } else {
        var sheet = $('#panelLeft');
        var sh = sheet.classList.contains('is-collapsed') ? 84 : Math.min(sheet.offsetHeight || 0, window.innerHeight * 0.46);
        b = sh + 62;
      }
    } else {
      var pl = $('#panelLeft');
      l = pl && pl.offsetWidth ? pl.offsetWidth + 26 : 0;
      var dp = $('#detailPanel');
      if (dp && !dp.hidden) r = dp.offsetWidth + 26;
      b = 82;
    }
    studio.setInsets(l, r, top, b);
  }

  /* --------------------------------------------------------------- stats */
  function updateStatsChip() {
    if (!studio) return;
    var s = studio.stats();
    $('#statFps').textContent = s.fps;
    $('#statTri').textContent = s.triangles > 999 ? (s.triangles / 1000).toFixed(1) + 'k' : s.triangles;
    $('#statCall').textContent = s.calls;
    $('#statExp').textContent = s.explode + '%';
  }

  /* --------------------------------------------------------------- toast */
  var toastTimer = null;
  function toastText(key) {
    var d = D.toast[state.lang] || D.toast.ko;
    return d[key] || key;
  }
  function toast(msg, ms) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, ms || 1800);
  }

  /* ------------------------------------------------------------ fullscreen */
  function toggleFullscreen() {
    var d = document;
    if (!d.fullscreenElement && !d.webkitFullscreenElement) {
      var req = app.requestFullscreen || app.webkitRequestFullscreen;
      if (!req) { toast(toastText('fsOff')); return; }
      req.call(app).catch(function () { toast(toastText('fsOff')); });
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    }
  }

  /* ------------------------------------------------------------- UI events */
  function bindUI() {
    var range = $('#explodeRange');
    range.addEventListener('input', function () { setExplode(Number(range.value), true); });
    $('#explodeToggle').addEventListener('click', function () {
      var to = state.explode > 50 ? 0 : 100;
      setExplode(to);
      toast(to > 50 ? toastText('exploded') : toastText('assembled'), 1200);
    });

    $('#flowChips').addEventListener('click', function (e) {
      var b = e.target.closest('.flow-chip');
      if (!b) return;
      var id = b.getAttribute('data-flow');
      if (id === 'off') { setFlow('off'); toast(toastText('flowOff'), 1200); return; }
      setFlow(id);
      // 흐름이 팩 내부에 있으므로, 닫혀 있으면 적당히 벌려 보이게 한다
      if (state.explode < 55) setExplode(55);
    });

    $('#partList').addEventListener('click', function (e) {
      var b = e.target.closest('.part-chip');
      if (b) selectPart(b.getAttribute('data-part'));
    });

    $('#detailClose').addEventListener('click', closeDetail);
    $('#prevPart').addEventListener('click', function () { stepPart(-1); });
    $('#nextPart').addEventListener('click', function () { stepPart(1); });

    $('#viewGrid').addEventListener('click', function (e) {
      var b = e.target.closest('.view-btn');
      if (!b) return;
      $$('.view-btn').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      studio.view(b.getAttribute('data-view'));
    });

    $('#chemCards').addEventListener('click', function (e) {
      var b = e.target.closest('.chem-card');
      if (b) setChem(b.getAttribute('data-chem'));
    });

    $('#autoRotate').addEventListener('change', function (e) { studio.setAutoRotate(e.target.checked); });
    $('#showStats').addEventListener('change', function (e) { $('#statsChip').classList.toggle('is-off', !e.target.checked); });

    $('#partList').addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        this.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    $('#shotBtn').addEventListener('click', function () { state.capture ? exitCapture() : enterCapture(); });
    $('#capExit').addEventListener('click', exitCapture);
    $('#capSave').addEventListener('click', savePng);
    $('#fsBtn').addEventListener('click', toggleFullscreen);

    $('#labelBtn').addEventListener('click', function () {
      state.labels = !state.labels;
      $('#labelBtn').setAttribute('aria-pressed', state.labels ? 'true' : 'false');
      refreshLabels();
    });
    $('#langBtn').addEventListener('click', function () {
      state.lang = state.lang === 'ko' ? 'en' : 'ko';
      applyLang();
      setExplode(state.explode);
      toast(state.lang === 'ko' ? D.toast.ko.langKo : D.toast.en.langEn, 1200);
    });

    $('#helpBtn').addEventListener('click', function () { $('#helpModal').hidden = false; });
    $('#helpClose').addEventListener('click', function () { $('#helpModal').hidden = true; });
    $('#helpModal').addEventListener('click', function (e) { if (e.target === $('#helpModal')) $('#helpModal').hidden = true; });

    // 캔버스 클릭 → 부품 선택
    var downAt = null;
    canvas.addEventListener('pointerdown', function (e) { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    canvas.addEventListener('pointerup', function (e) {
      if (!downAt) return;
      var moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
      var dt = performance.now() - downAt.t;
      if (moved < 8 && dt < 600) {
        var id = studio.pick(e.clientX, e.clientY);
        if (id) selectPart(id); else if (state.selected) closeDetail();
      }
      downAt = null;
    });

    // 모바일 시트 · 탭
    function isMobile() { return window.matchMedia('(max-width: 860px)').matches; }
    $('#sheetHandle').addEventListener('click', function () {
      $('#panelLeft').classList.toggle('is-collapsed');
      setTimeout(updateInsets, 340);
    });
    $$('.sheet-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.sheet-tab').forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        $$('.sec[data-pane]').forEach(function (s) {
          s.classList.toggle('is-pane-on', s.getAttribute('data-pane') === b.getAttribute('data-sheet'));
        });
        $('#panelLeft').classList.remove('is-collapsed');
        setTimeout(updateInsets, 340);
      });
    });
    if (isMobile()) {
      $('#panelLeft').classList.add('is-collapsed');
      $$('.sec[data-pane]').forEach(function (s) { s.classList.toggle('is-pane-on', s.getAttribute('data-pane') === 'pack'); });
    }

    // 키보드
    window.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      var k = e.key.toLowerCase();
      if (k === 'l') { $('#labelBtn').click(); }
      else if (k === 'c') { state.capture ? exitCapture() : enterCapture(); }
      else if (k === 'f') { toggleFullscreen(); }
      else if (k === 'e') { $('#explodeToggle').click(); }
      else if (k === '1') { setFlow('cooling'); }
      else if (k === '2') { setFlow('charge'); }
      else if (k === '3') { setFlow('off'); }
      else if (k === '?' || (k === '/' && e.shiftKey)) { $('#helpModal').hidden = !$('#helpModal').hidden; }
      else if (k === 'escape') {
        if (!$('#helpModal').hidden) $('#helpModal').hidden = true;
        else if (state.capture) exitCapture();
        else if (state.selected) closeDetail();
      }
      else if (k === 'arrowright') { stepPart(1); e.preventDefault(); }
      else if (k === 'arrowleft') { stepPart(-1); e.preventDefault(); }
    });

    window.addEventListener('resize', function () {
      studio.resize(window.innerWidth, window.innerHeight);
      updateInsets();
    });
  }

  /* --------------------------------------------------------------- animate */
  var lastLabelT = 0;
  function tick(ts) {
    requestAnimationFrame(tick);
    if (!state.ready) return;
    if (!ts || ts - lastLabelT > 46) {
      lastLabelT = ts || 0;
      refreshLabels();
    }
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    studio = window.STUDIO3D.create(canvas);
    window.__studio = {
      ready: false,
      lang: state.lang,
      studio: studio,
      stats: function () { return studio.stats(); },
      setExplode: function (v) { setExplode(v); },
      select: function (id) { selectPart(id); },
      close: function () { closeDetail(); },
      setFlow: function (f) { setFlow(f); },
      chem: 'ncm',
      setChem: function (k) { setChem(k); },
      labels: function (on) { state.labels = on; $('#labelBtn').setAttribute('aria-pressed', on ? 'true' : 'false'); refreshLabels(); },
      snapshot: function () { return studio.snapshot(); },
      bench: function (n) { return studio.bench(n); },
      parts: function () { return D.parts.map(function (p) { return p.id; }); },
      view: function (v) { studio.view(v); }
    };

    var loaderBar = $('#loaderBar'), loaderStep = $('#loaderStep');
    studio.build(function (i, total, label) {
      loaderBar.style.width = Math.round((i / total) * 100) + '%';
      loaderStep.textContent = label + ' …';
    }).then(function () {
      state.ready = true;
      loaderBar.style.width = '100%';
      loaderStep.textContent = state.lang === 'ko' ? '스튜디오 준비 완료' : 'Studio ready';
      setTimeout(function () { $('#loader').classList.add('is-done'); }, 240);
      setExplode(0);
      studio.view('overview');
      updateInsets();
      renderPartList();
      renderChem();
      setFlow('cooling');
      applyLang();
      studio.start();
      tick();
      setInterval(updateStatsChip, 500);
      window.__studio.ready = true;
      document.body.classList.add('is-ready');
    });
  }

  bindUI();
  boot();
})();
