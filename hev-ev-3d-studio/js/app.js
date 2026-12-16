/* ==========================================================================
   HEV vs EV 구동계 3D 분해 스튜디오 — UI · 인터랙션
   ========================================================================== */
(function () {
  'use strict';

  var D = window.STUDIO_DATA;
  var UI = D.ui;
  var app = document.getElementById('app');
  var canvas = document.getElementById('gl');

  var state = {
    lang: 'ko',
    mode: 'compare',
    flow: 'ev-drive',
    selected: null,
    walk: false,
    capture: false,
    labels: true,
    explode: 0,
    ready: false
  };

  var studio = null;
  var labelEls = {};
  var lastStats = { fps: 0, triangles: 0, calls: 0 };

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
      ? 'HEV vs EV 구동계 3D 분해 스튜디오 · Powertrain Lab'
      : 'HEV vs EV Powertrain 3D Teardown Studio · Powertrain Lab';
    $('#langBtn').textContent = state.lang === 'ko' ? 'EN' : '한';
    $('#partCount').textContent = String(currentParts().length);
    syncModeUI(state.mode);
    renderFlow();
    renderPartList();
    if (state.selected) renderDetail(state.selected);
    updateCaptureMeta();
    updateStatsChip();
    if (window.__studio) window.__studio.lang = state.lang;
  }

  /* ------------------------------------------------------------------ mode */
  function currentParts() {
    if (state.mode === 'hev') return D.parts.hev;
    if (state.mode === 'ev') return D.parts.ev;
    return D.parts.hev.concat(D.parts.ev);
  }

  function syncModeUI(mode) {
    state.mode = mode;
    app.setAttribute('data-mode', mode);
    $$('.mode-btn').forEach(function (b) {
      var on = b.getAttribute('data-mode-btn') === mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.pt-card').forEach(function (c) {
      var id = c.getAttribute('data-pt');
      c.classList.toggle('is-on', mode === 'compare' || mode === id);
    });
    renderPartList();
    renderFlow();
    updateStatsChip();
    refreshLabels(true);
  }

  function setMode(mode, quiet) {
    if (state.walk) exitWalk();
    studio.setMode(mode);
    syncModeUI(mode);
    // 보이는 베이에 맞춰 흐름 시나리오 유지
    var fb = D.flows[state.flow] && D.flows[state.flow].bay;
    if (mode !== 'compare' && fb !== mode) {
      setFlow(mode === 'hev' ? 'hev-boost' : 'ev-drive', true);
    }
    if (state.selected) {
      var p = studio.parts[state.selected];
      if (!p || (p.bay === 'hev' && mode === 'ev') || (p.bay === 'ev' && mode === 'hev')) closeDetail();
    }
    if (!quiet) toast(t('modeNames') ? UI[state.lang].modeNames[mode] : mode);
  }

  /* ------------------------------------------------------------------ flow */
  function setFlow(id, silent) {
    state.flow = id;
    studio.setFlow(id, silent);
    if (!silent) {
      var m = studio.mode;
      if (m !== state.mode) syncModeUI(m);
    }
    renderFlow();
    if (window.__studio) window.__studio.flow = id;
  }

  function renderFlow() {
    var f = D.flows[state.flow];
    if (!f) return;
    $$('.flow-chip').forEach(function (c) {
      c.classList.toggle('is-on', c.getAttribute('data-flow') === state.flow);
    });
    $('#flowTitle').textContent = loc(f.label);
    $('#flowBadge').textContent = typeof f.badge === 'string' ? f.badge : loc(f.badge);
    $('#flowDesc').textContent = loc(f.desc);
    var colors = { ev: '#6ef0ff', hev: '#ffb457', mech: '#ffc98a', charge: '#8cfbdc' };
    var html = '';
    f.paths.forEach(function (p) {
      var c = colors[p.color] || colors.ev;
      html += '<div class="fp"><i style="background:' + c + ';box-shadow:0 0 8px ' + c + '99"></i>' +
        '<span>' + loc(p.label) + '</span>' +
        '<span class="fp-bar"><u style="width:' + Math.round(p.pct) + '%;background:' + c + '"></u></span>' +
        '<b>' + p.value + '</b></div>';
    });
    $('#flowPaths').innerHTML = html;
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
    btn.textContent = v > 50 ? (state.lang === 'ko' ? '조립하기' : 'Assemble') : (state.lang === 'ko' ? '전체 분해' : 'Explode all');
    updateCaptureMeta();
  }

  /* --------------------------------------------------------------- parts UI */
  function renderPartList() {
    var list = $('#partList');
    var parts = currentParts();
    var html = '';
    parts.forEach(function (p, i) {
      var on = state.selected === p.id;
      html += '<button class="part-chip is-' + p.bay + (on ? ' is-on' : '') + '" data-part="' + p.id + '" role="listitem" type="button">' +
        '<i></i>' + (state.mode === 'compare' ? '<b>' + p.bay.toUpperCase() + '</b>' : '') + loc(p.name) + '</button>';
    });
    list.innerHTML = html;
    $('#partCount').textContent = String(parts.length);
    $('#partbar').style.display = parts.length ? '' : 'none';
  }

  function selectPart(id) {
    if (state.walk) exitWalk();
    var p = studio.parts[id];
    if (!p) return;
    if (state.mode !== 'compare' && state.mode !== p.bay) setMode(p.bay, true);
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
    var parts = currentParts();
    if (!parts.length) return;
    var idx = parts.findIndex(function (p) { return p.id === state.selected; });
    idx = idx < 0 ? 0 : (idx + dir + parts.length) % parts.length;
    selectPart(parts[idx].id);
  }

  function renderDetail(id) {
    var p = D.parts.hev.concat(D.parts.ev).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var parts = currentParts();
    var idx = parts.findIndex(function (x) { return x.id === id; });
    $('#detailCat').textContent = loc(p.cat);
    $('#detailIdx').textContent = (idx >= 0 ? String(idx + 1) : '—') + ' / ' + parts.length;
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
    if (!cmp) {
      $('#compareBars').innerHTML = '<p class="hint">—</p>';
      $('#compareCap').textContent = '';
    } else if (cmp.type === 'bars') {
      $('#compareCap').textContent = loc(cmp.cap) + (cmp.invert ? ' ↓' : '');
      var rows = '';
      cmp.rows.forEach(function (r) {
        var raw = (r.value / cmp.max) * 100;
        var pct = cmp.invert ? Math.max(4, 100 - raw) : Math.max(2, raw);
        pct = Math.min(100, pct);
        rows += '<div class="cbar is-' + (r.kind || 'base') + '">' +
          '<span class="cname">' + loc(r.name) + '</span>' +
          '<span class="ctrack"><i class="cfill" style="width:' + pct.toFixed(1) + '%"></i></span>' +
          '<span class="cval">' + fmt(r.value) + ' ' + cmp.unit + '</span></div>';
      });
      $('#compareBars').innerHTML = rows;
    } else {
      $('#compareCap').textContent = loc(cmp.cap);
      var pairs = '<div class="pair-head"><span></span><span class="ph hev">HEV</span><span class="ph ev">EV</span></div>';
      cmp.rows.forEach(function (r) {
        pairs += '<div class="pair-row"><span class="plabel">' + loc(r.label) + '</span>' +
          '<span class="pval phev">' + loc(r.hev) + '</span>' +
          '<span class="pval pev">' + loc(r.ev) + '</span></div>';
      });
      $('#compareBars').innerHTML = pairs;
    }
    $('#prevPart').disabled = false;
    $('#nextPart').disabled = false;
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

  function refreshLabels(force) {
    var show = state.labels && !state.walk && !state.capture && state.ready;
    var layer = $('#labels');
    layer.style.display = show ? '' : 'none';
    if (!show) return;
    var pts = studio.labelPoints();
    // 겹침 정리: 위에서부터 차례로, 이미 놓인 라벨과 겹치면 숨긴다
    pts.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    var boxes = [];
    var seen = {};
    pts.forEach(function (p) {
      var el = ensureLabel(p.id);
      var w = Math.max(48, loc(p.name).length * 6.6 + 20), h = 26;
      var bx = p.x - w / 2, by = p.y - h;
      var clash = boxes.some(function (b) {
        return !(bx + w < b.x || b.x + b.w < bx || by + h < b.y || b.y + b.h < by);
      });
      if (clash) { el.classList.add('is-hidden'); return; }
      boxes.push({ x: bx, y: by, w: w, h: h });
      seen[p.id] = true;
      el.classList.toggle('is-' + p.bay, true);
      el.classList.toggle('is-on', p.selected);
      el.querySelector('span').textContent = loc(p.name);
      el.style.transform = 'translate(-50%,-100%) translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
      el.style.left = '0px';
      el.style.top = '0px';
      el.classList.remove('is-hidden');
    });
    Object.keys(labelEls).forEach(function (id) {
      if (!seen[id]) labelEls[id].classList.add('is-hidden');
    });
  }

  /* ------------------------------------------------------------- walk mode */
  function enterWalk() {
    state.walk = true;
    studio.enterWalk();
    app.classList.add('is-walk');
    document.body.classList.add('is-walk');
    $('#walkHud').hidden = false;
    $('#walkBtn').setAttribute('aria-pressed', 'true');
    state.selected = null;
    studio.clearSelection();
    $('#detailPanel').hidden = true;
    $('#joystick').hidden = !isTouch();
    refreshLabels(true);
    toast(toastText('walkOn'), 2600);
  }

  function exitWalk() {
    if (!state.walk) return;
    state.walk = false;
    studio.exitWalk();
    app.classList.remove('is-walk');
    document.body.classList.remove('is-walk');
    $('#walkHud').hidden = true;
    $('#walkBtn').setAttribute('aria-pressed', 'false');
    studio.setWalkVector(0, 0);
    refreshLabels(true);
    if (window.__studio) window.__studio.walking = false;
  }

  function isTouch() {
    return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  }

  function updateWalkHud() {
    if (!state.walk) return;
    var s = studio.stats();
    $('#walkPos').textContent = 'x ' + s.walk.x.toFixed(1) + ' · z ' + s.walk.z.toFixed(1);
    drawMinimap(s);
  }

  function drawMinimap(s) {
    var c = $('#minimap'), x = c.getContext('2d');
    var w = c.width, h = c.height;
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(8,12,17,0.5)';
    x.fillRect(0, 0, w, h);
    function mx(wx) { return (wx + 9.5) / 19 * w; }
    function mz(wz) { return (8.8 - wz) / 15.6 * h; }
    // grid
    x.strokeStyle = 'rgba(255,255,255,0.06)';
    x.lineWidth = 1;
    for (var gx = -9; gx <= 9; gx += 3) {
      x.beginPath(); x.moveTo(mx(gx), 0); x.lineTo(mx(gx), h); x.stroke();
    }
    for (var gz = -6; gz <= 9; gz += 3) {
      x.beginPath(); x.moveTo(0, mz(gz)); x.lineTo(w, mz(gz)); x.stroke();
    }
    // bays
    ['hev', 'ev'].forEach(function (id) {
      var b = D.bays[id];
      x.fillStyle = id === 'hev' ? 'rgba(255,163,60,0.18)' : 'rgba(69,224,255,0.18)';
      x.strokeStyle = id === 'hev' ? 'rgba(255,163,60,0.7)' : 'rgba(69,224,255,0.7)';
      var bw = 2.9 / 19 * w, bh = 5.5 / 15.6 * h;
      x.fillRect(mx(b.x) - bw / 2, mz(b.z) - bh / 2, bw, bh);
      x.strokeRect(mx(b.x) - bw / 2, mz(b.z) - bh / 2, bw, bh);
    });
    // player
    var px = mx(s.walk.x), py = mz(s.walk.z);
    x.save();
    x.translate(px, py);
    x.rotate(-s.walk.yaw + Math.PI);
    x.fillStyle = '#eaf6ff';
    x.beginPath(); x.moveTo(0, -7); x.lineTo(4.6, 5); x.lineTo(0, 2.4); x.lineTo(-4.6, 5); x.closePath(); x.fill();
    x.restore();
    x.strokeStyle = 'rgba(234,246,255,0.35)';
    x.beginPath(); x.arc(px, py, 7, 0, Math.PI * 2); x.stroke();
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
    refreshLabels(true);
    toast(toastText('captureOff'));
  }
  function updateCaptureMeta() {
    var m = UI[state.lang].modeNames[state.mode] || state.mode;
    var title = state.lang === 'ko'
      ? (state.mode === 'hev' ? 'HEV 직병렬 하이브리드 · 구동계 분해 뷰'
        : state.mode === 'ev' ? 'EV 순수 전기 · 스케이트보드 플랫폼'
          : 'HEV vs EV 구동계 분해 뷰')
      : (state.mode === 'hev' ? 'HEV series-parallel hybrid · teardown'
        : state.mode === 'ev' ? 'EV battery electric · skateboard platform'
          : 'HEV vs EV powertrain teardown');
    $('#capTitle').textContent = title;
    var d = new Date();
    var stamp = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    $('#capMeta').textContent = m + ' · ' + (state.lang === 'ko' ? '분해 ' : 'exploded ') + Math.round(state.explode) + '% · ' + stamp;
  }

  function savePng() {
    var data = studio.snapshot();
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      var x = c.getContext('2d');
      x.drawImage(img, 0, 0);
      // caption bar
      var grad = x.createLinearGradient(0, c.height - 190, 0, c.height);
      grad.addColorStop(0, 'rgba(4,6,9,0)');
      grad.addColorStop(1, 'rgba(4,6,9,0.86)');
      x.fillStyle = grad;
      x.fillRect(0, c.height - 190, c.width, 190);
      var pad = Math.round(c.width * 0.045);
      x.fillStyle = 'rgba(255,255,255,0.6)';
      x.font = '600 ' + Math.round(c.width * 0.011) + 'px monospace';
      x.fillText('POWERTRAIN LAB · R&D STUDIO', pad, c.height - pad - 58);
      x.fillStyle = '#f2f8ff';
      x.font = '700 ' + Math.round(c.width * 0.024) + 'px "Pretendard","Malgun Gothic",sans-serif';
      x.fillText($('#capTitle').textContent, pad, c.height - pad - 22);
      x.fillStyle = 'rgba(255,255,255,0.62)';
      x.font = '500 ' + Math.round(c.width * 0.0115) + 'px monospace';
      x.fillText($('#capMeta').textContent, pad, c.height - pad);
      var a = document.createElement('a');
      a.download = 'hev-ev-powertrain-' + Date.now() + '.png';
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
    var l = 0, r = 0, t = 72, b = 0;
    if (mobile) {
      t = 96;
      var dp0 = $('#detailPanel');
      if (dp0 && !dp0.hidden) {
        b = Math.min(dp0.offsetHeight || window.innerHeight * 0.6, window.innerHeight * 0.72);
      } else {
        var sheet = $('#panelLeft');
        var sh = sheet.classList.contains('is-collapsed') ? 84 : Math.min(sheet.offsetHeight || 0, window.innerHeight * 0.5);
        b = sh + 66;
      }
    } else {
      var pl = $('#panelLeft');
      l = pl && pl.offsetWidth ? pl.offsetWidth + 26 : 0;
      var dp = $('#detailPanel');
      if (dp && !dp.hidden) r = dp.offsetWidth + 26;
      b = 84;
    }
    studio.setInsets(l, r, t, b);
  }

  /* --------------------------------------------------------------- stats */
  function updateStatsChip() {
    if (!studio) return;
    var s = studio.stats();
    lastStats = s;
    $('#statFps').textContent = s.fps;
    $('#statTri').textContent = s.triangles > 999 ? (s.triangles / 1000).toFixed(1) + 'k' : s.triangles;
    $('#statCall').textContent = s.calls;
    $('#statMode').textContent = (s.mode || '').toUpperCase() + (state.walk ? ' · WALK' : '');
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
      var el = app;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) { toast(toastText('fsOff')); return; }
      req.call(el).catch(function () { toast(toastText('fsOff')); });
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    }
  }

  /* ------------------------------------------------------------- UI events */
  function bindUI() {
    $$('.mode-btn').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode-btn')); });
    });
    $$('.pt-card').forEach(function (c) {
      c.addEventListener('click', function () {
        var id = c.getAttribute('data-pt');
        setMode(state.mode === id ? 'compare' : id);
      });
    });

    var range = $('#explodeRange');
    range.addEventListener('input', function () { setExplode(Number(range.value), true); });
    $('#explodeToggle').addEventListener('click', function () {
      var to = state.explode > 50 ? 0 : 100;
      setExplode(to);
      toast(to > 50 ? t('exploded') : t('assembled'), 1200);
    });

    $('#flowChips').addEventListener('click', function (e) {
      var b = e.target.closest('.flow-chip');
      if (b) setFlow(b.getAttribute('data-flow'));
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

    $('#autoRotate').addEventListener('change', function (e) { studio.setAutoRotate(e.target.checked); });
    $('#showStats').addEventListener('change', function (e) { $('#statsChip').classList.toggle('is-off', !e.target.checked); });
    $('#realModels').addEventListener('change', function (e) { studio.setRealModels(e.target.checked); });
    $('#bodyShell').addEventListener('change', function (e) { studio.setBodyShell(e.target.checked); });

    $('#partList').addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        this.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    $('#walkBtn').addEventListener('click', function () { state.walk ? exitWalk() : enterWalk(); });
    $('#walkExit').addEventListener('click', exitWalk);
    $('#shotBtn').addEventListener('click', function () { state.capture ? exitCapture() : enterCapture(); });
    $('#capExit').addEventListener('click', exitCapture);
    $('#capSave').addEventListener('click', savePng);
    $('#fsBtn').addEventListener('click', toggleFullscreen);

    $('#labelBtn').addEventListener('click', function () {
      state.labels = !state.labels;
      $('#labelBtn').setAttribute('aria-pressed', state.labels ? 'true' : 'false');
      refreshLabels(true);
    });
    $('#langBtn').addEventListener('click', function () {
      state.lang = state.lang === 'ko' ? 'en' : 'ko';
      applyLang();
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
      if (moved < 8 && dt < 600 && !state.walk && !state.capture) {
        var id = studio.pick(e.clientX, e.clientY);
        if (id) selectPart(id); else if (state.selected) closeDetail();
      }
      downAt = null;
    });

    // 모바일 시트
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
      $$('.sec[data-pane]').forEach(function (s) { s.classList.toggle('is-pane-on', s.getAttribute('data-pane') === 'pt'); });
    }

    // 키보드
    window.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      var k = e.key.toLowerCase();
      if (k === 'g') { state.walk ? exitWalk() : enterWalk(); }
      else if (k === 'l') { $('#labelBtn').click(); }
      else if (k === 'c') { state.capture ? exitCapture() : enterCapture(); }
      else if (k === 'f') { toggleFullscreen(); }
      else if (k === 'e') { $('#explodeToggle').click(); }
      else if (k === '?' || (k === '/' && e.shiftKey)) { $('#helpModal').hidden = !$('#helpModal').hidden; }
      else if (k === 'escape') {
        if (!$('#helpModal').hidden) $('#helpModal').hidden = true;
        else if (state.capture) exitCapture();
        else if (state.walk) exitWalk();
        else if (state.selected) closeDetail();
      }
      else if (k === '1') setMode('hev');
      else if (k === '2') setMode('ev');
      else if (k === '3') setMode('compare');
      else if (k === 'arrowright') stepPart(1);
      else if (k === 'arrowleft') stepPart(-1);
    });

    window.addEventListener('resize', function () {
      studio.resize(window.innerWidth, window.innerHeight);
      updateInsets();
    });

    // 조이스틱
    var stick = $('#joystick'), knob = $('#stickKnob');
    var stickActive = false;
    function stickMove(e) {
      if (!stickActive) return;
      var r = stick.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
      var len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      knob.style.transform = 'translate(' + (dx * 30) + 'px,' + (dy * 30) + 'px)';
      studio.setWalkVector(dx, dy);
    }
    stick.addEventListener('pointerdown', function (e) {
      stickActive = true;
      stick.setPointerCapture && stick.setPointerCapture(e.pointerId);
      stickMove(e);
    });
    stick.addEventListener('pointermove', stickMove);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      stick.addEventListener(ev, function () {
        stickActive = false;
        knob.style.transform = 'translate(0,0)';
        studio.setWalkVector(0, 0);
      });
    });
  }

  /* --------------------------------------------------------------- animate */
  var lastLabelT = 0;
  function tick(ts) {
    requestAnimationFrame(tick);
    if (!state.ready) return;
    if (!ts || ts - lastLabelT > 46) {
      lastLabelT = ts || 0;
      refreshLabels(false);
    }
    updateWalkHud();
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    studio = window.STUDIO3D.create(canvas);
    window.__studio = {
      ready: false,
      lang: state.lang,
      state: state,
      studio: studio,
      stats: function () { return studio.stats(); },
      setMode: function (m) { setMode(m); },
      setFlow: function (f) { setFlow(f); },
      setExplode: function (v) { setExplode(v); },
      select: function (id) { selectPart(id); },
      close: function () { closeDetail(); },
      walk: function (on) { on ? enterWalk() : exitWalk(); },
      capture: function (on) { on ? enterCapture() : exitCapture(); },
      snapshot: function () { return studio.snapshot(); },
      bench: function (n) { return studio.bench(n); },
      labels: function (on) { state.labels = on; $('#labelBtn').setAttribute('aria-pressed', on ? 'true' : 'false'); refreshLabels(true); },
      parts: function () { return currentParts().map(function (p) { return p.id; }); }
    };

    var loaderBar = $('#loaderBar'), loaderStep = $('#loaderStep');
    studio.build(function (i, total, label) {
      loaderBar.style.width = Math.round((i / total) * 100) + '%';
      loaderStep.textContent = label + ' …';
    }).then(function () {
      state.ready = true;
      loaderBar.style.width = '100%';
      loaderStep.textContent = '스튜디오 준비 완료';
      setTimeout(function () { $('#loader').classList.add('is-done'); }, 260);
      setExplode(0);
      updateInsets();
      syncModeUI('compare');
      renderFlow();
      renderPartList();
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
