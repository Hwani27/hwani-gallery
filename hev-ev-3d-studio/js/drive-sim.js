/* ==========================================================================
   주행 시뮬레이터 — 가솔린 · HEV · PHEV · EV · FCEV(수소)
   · 도로 부하(구름·공기·가속·경사) 물리식으로 필요 동력을 구하고,
     속도·부하·배터리 잔량에 따라 엔진/모터/연료전지 분담을 나눈다.
   · 연비·전비·수소소비, 100km 비용, 누적 주행 에너지까지 계산한다.
   · 엔진음/모터음은 녹음 파일 없이 Web Audio 오실레이터+노이즈로 합성한다.
     (외부 음원을 쓰지 않으므로 저작권 문제가 없고, RPM·부하에 실시간 연동)
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  var TYPES = {
    gas:  { name: '가솔린', sub: '엔진 단독 · 8단 자동', color: '#f59e0b', mass: 1520, cdA: 0.62, crr: 0.0095,
            engKw: 147, motKw: 0, fcKw: 0, battKwh: 0, regenKw: 0 },
    hev:  { name: '하이브리드', sub: '직병렬 HEV · 1.49kWh', color: '#38bdf8', mass: 1620, cdA: 0.60, crr: 0.0090,
            engKw: 132, motKw: 44, fcKw: 0, battKwh: 1.49, regenKw: 35 },
    phev: { name: '플러그인 하이브리드', sub: 'PHEV · 13.8kWh · EV 우선', color: '#a78bfa', mass: 1780, cdA: 0.61, crr: 0.0092,
            engKw: 132, motKw: 80, fcKw: 0, battKwh: 13.8, regenKw: 60 },
    ev:   { name: '전기차', sub: 'EV · 84.0kWh · 후륜 e-Axle', color: '#22d3ee', mass: 1980, cdA: 0.58, crr: 0.0086,
            engKw: 0, motKw: 168, fcKw: 0, battKwh: 84.0, regenKw: 120 },
    fcev: { name: '수소차', sub: 'FCEV · 연료전지+버퍼배터리', color: '#34d399', mass: 1870, cdA: 0.60, crr: 0.0088,
            engKw: 0, motKw: 135, fcKw: 95, battKwh: 1.56, regenKw: 55 }
  };
  var CYCLES = {
    manual: { name: '수동', fn: null },
    city:   { name: '도심', fn: function (t) { return 32 + 26 * Math.sin(t * 0.16) + 12 * Math.sin(t * 0.53 + 1.7); } },
    hwy:    { name: '고속도로', fn: function (t) { return 104 + 14 * Math.sin(t * 0.07) + 5 * Math.sin(t * 0.31); } },
    hill:   { name: '언덕·급가속', fn: function (t) { return 58 + 42 * Math.sin(t * 0.11 + 0.6); } }
  };

  var state = {
    type: 'hev', cycle: 'city', playing: false, t: 0,
    speed: 0, accel: 0, grade: 0, soc: 62,
    distKm: 0, fuelL: 0, elecKwh: 0, h2Kg: 0, timeS: 0,
    fcSmooth: 0, hist: [], wheel: 0, road: 0, last: null, raf: 0,
    sound: false
  };

  /* ---------- 물리 / 분담 계산 ---------- */
  function compute(speedKmh, accel, gradePct) {
    var T = TYPES[state.type], v = speedKmh / 3.6;
    var fRoll = T.mass * 9.81 * T.crr;
    var fAero = 0.5 * 1.225 * T.cdA * v * v;
    var fAcc = T.mass * accel;
    var fGrade = T.mass * 9.81 * gradePct / 100;
    var wheelKw = (fRoll + fAero + fAcc + fGrade) * v / 1000 + (speedKmh > 1 ? 0.7 : 0); // 공조·전장 부하
    var eng = 0, mot = 0, fc = 0, regen = 0, mode = '';

    if (wheelKw < 0) {
      regen = Math.min(-wheelKw * 0.72, T.regenKw);
      mot = -regen; mode = T.regenKw ? '회생 제동 — 운동에너지를 배터리로 회수' : '엔진 브레이크 — 연료 차단(DFCO)';
    } else if (state.type === 'gas') {
      eng = wheelKw / 0.88; mode = '엔진 단독 구동';
    } else if (state.type === 'ev') {
      mot = wheelKw / 0.92; mode = '모터 단독 구동';
    } else if (state.type === 'fcev') {
      var want = clamp(wheelKw / 0.92, 0, T.fcKw);
      state.fcSmooth = lerp(state.fcSmooth, want, 0.09);
      fc = state.fcSmooth;
      mot = wheelKw / 0.92;
      mode = wheelKw > T.fcKw * 0.92 ? '연료전지 최대 + 버퍼배터리 부스트' : '연료전지 발전 → 모터 구동';
    } else if (state.type === 'hev') {
      var evOk = speedKmh < 52 && wheelKw < 24 && state.soc > 34;
      if (evOk) { mot = wheelKw / 0.92; mode = 'EV 모드 — 엔진 정지, 모터만으로 주행'; }
      else {
        eng = clamp(wheelKw * 0.82, 14, T.engKw);
        mot = Math.max(0, (wheelKw - eng * 0.9)) / 0.92;
        if (wheelKw < 30 && state.soc < 55) { eng += 12; mode = '엔진 구동 + 발전 충전'; }
        else mode = mot > 3 ? '엔진 + 모터 어시스트' : '엔진 중심 구동';
      }
    } else if (state.type === 'phev') {
      if (state.soc > 14 && wheelKw < 68) { mot = wheelKw / 0.92; mode = 'EV 우선 — 충전한 전기로 주행'; }
      else {
        eng = clamp(wheelKw * 0.72, 16, T.engKw);
        mot = Math.max(0, (wheelKw - eng * 0.9)) / 0.92;
        mode = state.soc <= 14 ? '배터리 소진 — HEV 모드로 전환' : '엔진 + 모터 합산 출력';
      }
    }

    var gear = speedKmh < 25 ? 1 : speedKmh < 45 ? 2 : speedKmh < 65 ? 3 : speedKmh < 90 ? 4 : speedKmh < 120 ? 5 : 6;
    var rpm = eng > 0.5 ? clamp(1050 + speedKmh * (26 - gear * 2.4) + accel * 620, 950, 5800) : 0;
    if (state.type === 'hev' || state.type === 'phev') rpm = eng > 0.5 ? clamp(1500 + eng * 21, 1400, 5200) : 0;
    var motRpm = Math.round(speedKmh * 92);

    var effBase = (state.type === 'hev' || state.type === 'phev') ? 0.24 : 0.165; // 앳킨슨 사이클 우위
    var engEff = clamp(effBase + eng / 320, effBase, 0.40);
    var fuelLh = eng > 0.5 ? eng / (engEff * 8.89) + 0.35 : 0; // 휘발유 8.89kWh/L + 공회전 손실
    var elecKw = mot > 0 ? mot : 0;
    var h2Kgh = fc > 0.5 ? fc / (0.55 * 33.3) : 0; // 수소 33.3kWh/kg, 스택 효율 55%
    var per100 = speedKmh > 4 ? 100 / speedKmh : 0;
    return {
      wheelKw: wheelKw, eng: eng, mot: mot, fc: fc, regen: regen, mode: mode,
      rpm: Math.round(rpm), motRpm: motRpm, gear: gear,
      fuelL100: fuelLh * per100, elecKwh100: elecKw * per100, h2Kg100: h2Kgh * per100,
      fuelLh: fuelLh, elecKw: elecKw, h2Kgh: h2Kgh
    };
  }

  /* ---------- 합성 사운드 (Web Audio, 외부 음원 없음) ---------- */
  var AC = null, snd = null;
  function buildSound() {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    var master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
    function osc(type, freq) { var o = AC.createOscillator(); o.type = type; o.frequency.value = freq; return o; }
    function gain(v) { var g = AC.createGain(); g.gain.value = v; return g; }
    var engFilter = AC.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 420; engFilter.Q.value = 2.2;
    var engGain = gain(0); engFilter.connect(engGain); engGain.connect(master);
    var engOsc = [osc('sawtooth', 60), osc('square', 30), osc('sawtooth', 121)];
    var engOscG = [gain(0.55), gain(0.5), gain(0.16)];
    engOsc.forEach(function (o, i) { o.connect(engOscG[i]); engOscG[i].connect(engFilter); o.start(); });
    var buf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    var d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    function noiseSrc() { var s = AC.createBufferSource(); s.buffer = buf; s.loop = true; return s; }
    var engNoiseF = AC.createBiquadFilter(); engNoiseF.type = 'bandpass'; engNoiseF.frequency.value = 700; engNoiseF.Q.value = 0.7;
    var engNoiseG = gain(0); var n1 = noiseSrc(); n1.connect(engNoiseF); engNoiseF.connect(engNoiseG); engNoiseG.connect(master); n1.start();
    var motGain = gain(0); motGain.connect(master);
    var motOsc = [osc('sine', 900), osc('sine', 1800), osc('triangle', 450)];
    var motOscG = [gain(0.5), gain(0.18), gain(0.22)];
    motOsc.forEach(function (o, i) { o.connect(motOscG[i]); motOscG[i].connect(motGain); o.start(); });
    var windF = AC.createBiquadFilter(); windF.type = 'lowpass'; windF.frequency.value = 500;
    var windG = gain(0); var n2 = noiseSrc(); n2.connect(windF); windF.connect(windG); windG.connect(master); n2.start();
    snd = { master: master, engOsc: engOsc, engFilter: engFilter, engGain: engGain,
            engNoiseF: engNoiseF, engNoiseG: engNoiseG, motOsc: motOsc, motGain: motGain,
            windF: windF, windG: windG };
  }
  function updateSound(r) {
    if (!AC || !snd) return;
    var t = AC.currentTime, on = state.sound && state.playing;
    snd.master.gain.setTargetAtTime(on ? 0.5 : 0, t, 0.12);
    if (!on) return;
    var fire = Math.max(18, r.rpm / 60 * 2); // 4기통 폭발 주파수
    var engOn = r.eng > 0.5 ? clamp(0.05 + r.eng / 420, 0, 0.34) : 0;
    snd.engOsc[0].frequency.setTargetAtTime(fire, t, 0.05);
    snd.engOsc[1].frequency.setTargetAtTime(fire / 2, t, 0.05);
    snd.engOsc[2].frequency.setTargetAtTime(fire * 2.01, t, 0.05);
    snd.engFilter.frequency.setTargetAtTime(320 + r.rpm * 0.42 + r.eng * 4, t, 0.08);
    snd.engGain.gain.setTargetAtTime(engOn, t, 0.09);
    snd.engNoiseF.frequency.setTargetAtTime(480 + r.rpm * 0.55, t, 0.1);
    snd.engNoiseG.gain.setTargetAtTime(engOn * 0.5, t, 0.1);
    var whine = 420 + state.speed * 26 + Math.abs(r.mot) * 6;
    snd.motOsc[0].frequency.setTargetAtTime(whine, t, 0.06);
    snd.motOsc[1].frequency.setTargetAtTime(whine * 2.003, t, 0.06);
    snd.motOsc[2].frequency.setTargetAtTime(whine / 2, t, 0.06);
    snd.motGain.gain.setTargetAtTime(clamp(Math.abs(r.mot) / 900, 0, 0.11) * (state.speed > 2 ? 1 : 0.25), t, 0.1);
    snd.windF.frequency.setTargetAtTime(300 + state.speed * 9, t, 0.15);
    snd.windG.gain.setTargetAtTime(clamp(state.speed / 2600, 0, 0.055), t, 0.15);
  }

  /* ---------- 화면 그리기 ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawScene(ctx, W, H, r) {
    var T = TYPES[state.type], sp = state.speed;
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1a30'); sky.addColorStop(0.55, '#12314f'); sky.addColorStop(0.78, '#1d4a63'); sky.addColorStop(1, '#0a1220');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (var i = 0; i < 46; i++) { var sx = (i * 173.3) % W, sy = (i * 67.7) % (H * 0.42); ctx.globalAlpha = 0.25 + (i % 5) / 7; ctx.fillRect(sx, sy, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    var mg = ctx.createRadialGradient(W * 0.86, H * 0.16, 4, W * 0.86, H * 0.16, 70);
    mg.addColorStop(0, 'rgba(254,249,195,.95)'); mg.addColorStop(0.25, 'rgba(254,240,138,.35)'); mg.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.16, 70, 0, 7); ctx.fill();
    function ridge(base, amp, color, speedK, seed) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 14) {
        var y = base - Math.abs(Math.sin((x + state.road * speedK + seed) * 0.011)) * amp
                     - Math.sin((x + state.road * speedK) * 0.033 + seed) * amp * 0.22;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    }
    ridge(H * 0.72, H * 0.20, 'rgba(17,42,66,.85)', 0.12, 40);
    ridge(H * 0.78, H * 0.13, 'rgba(11,30,48,.95)', 0.3, 190);
    var lampGap = 190, off = -(state.road % lampGap);
    for (var lx = off; lx < W + lampGap; lx += lampGap) {
      var ly = H * 0.79;
      ctx.strokeStyle = 'rgba(148,197,255,.5)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - H * 0.20); ctx.lineTo(lx + 20, ly - H * 0.20); ctx.stroke();
      var lg = ctx.createRadialGradient(lx + 22, ly - H * 0.20, 1, lx + 22, ly - H * 0.20, 44);
      lg.addColorStop(0, 'rgba(253,224,71,.85)'); lg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx + 22, ly - H * 0.20, 44, 0, 7); ctx.fill();
    }
    var roadY = H * 0.79;
    var rg = ctx.createLinearGradient(0, roadY, 0, H);
    rg.addColorStop(0, '#1c2735'); rg.addColorStop(1, '#070c14');
    ctx.fillStyle = rg; ctx.fillRect(0, roadY, W, H - roadY);
    ctx.fillStyle = 'rgba(125,211,252,.55)'; ctx.fillRect(0, roadY, W, 2);
    ctx.fillStyle = 'rgba(248,250,252,.82)';
    var dash = 64, doff = -(state.road * 2.6 % (dash * 2));
    for (var dx = doff; dx < W; dx += dash * 2) {
      ctx.save(); ctx.transform(1, 0, -0.35, 1, 0, 0);
      ctx.fillRect(dx, H * 0.905, dash, 5); ctx.restore();
    }
    if (sp > 55) {
      ctx.strokeStyle = 'rgba(186,230,253,' + clamp((sp - 55) / 260, 0, 0.4) + ')'; ctx.lineWidth = 1.6;
      for (var s2 = 0; s2 < 9; s2++) {
        var yy = H * (0.3 + s2 * 0.062), xx = W - ((state.road * (3 + s2 * 0.4) + s2 * 211) % (W + 260));
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 46 + sp * 0.5, yy); ctx.stroke();
      }
    }
    drawCar(ctx, W, H, r, T);
    ctx.fillStyle = 'rgba(4,10,18,.55)';
    roundRect(ctx, 14, 14, 210, 74, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(125,211,252,.35)'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '800 40px Pretendard, sans-serif';
    var spTxt = String(Math.round(sp));
    ctx.fillText(spTxt, 28, 58);
    ctx.font = '600 13px Pretendard, sans-serif'; ctx.fillStyle = '#9fc7e8';
    ctx.fillText('km/h', 34 + ctx.measureText(spTxt).width + 26, 58);
    ctx.font = '600 12.5px Pretendard, sans-serif'; ctx.fillStyle = '#c8d7ea';
    ctx.fillText(T.name + ' · 필요 동력 ' + Math.max(0, r.wheelKw).toFixed(0) + ' kW', 28, 79);
  }
  function drawCar(ctx, W, H, r, T) {
    var prof = { gas: [0.27, 0.30, 0.47], hev: [0.29, 0.34, 0.52], phev: [0.34, 0.26, 0.46],
                 ev: [0.31, 0.30, 0.50], fcev: [0.35, 0.28, 0.48] }[state.type] || [0.30, 0.30, 0.50];
    var cw = Math.min(W * 0.46, 430), ch = cw * prof[0];
    var x = W * 0.5 - cw / 2, ground = H * 0.905, y = ground - ch;
    y += state.playing ? Math.sin(state.t * 22) * clamp(state.speed / 90, 0, 1) * 1.1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.beginPath(); ctx.ellipse(W * 0.5, ground + 8, cw * 0.52, 13, 0, 0, 7); ctx.fill();
    var ug = ctx.createRadialGradient(W * 0.5, ground + 4, 8, W * 0.5, ground + 4, cw * 0.55);
    ug.addColorStop(0, T.color + '55'); ug.addColorStop(1, 'transparent');
    ctx.fillStyle = ug; ctx.beginPath(); ctx.ellipse(W * 0.5, ground + 4, cw * 0.55, 20, 0, 0, 7); ctx.fill();
    if (r.eng > 2) {
      for (var p = 0; p < 7; p++) {
        var px = x - 8 - ((state.t * 130 + p * 23) % 90), py = ground - ch * 0.16 - p * 2.2;
        ctx.fillStyle = 'rgba(203,213,225,' + (0.20 - p * 0.024) + ')';
        ctx.beginPath(); ctx.arc(px, py, 4 + p * 2.4, 0, 7); ctx.fill();
      }
    }
    var body = ctx.createLinearGradient(0, y, 0, ground);
    body.addColorStop(0, '#e8f2fb'); body.addColorStop(0.35, T.color); body.addColorStop(1, '#12263c');
    ctx.fillStyle = body; ctx.beginPath();
    ctx.moveTo(x + cw * 0.02, ground - ch * 0.18);
    ctx.quadraticCurveTo(x + cw * 0.03, y + ch * 0.52, x + cw * 0.16, y + ch * 0.46);
    ctx.quadraticCurveTo(x + cw * prof[1], y + ch * 0.10, x + cw * prof[2], y + ch * 0.06);
    ctx.quadraticCurveTo(x + cw * 0.68, y + ch * 0.08, x + cw * 0.80, y + ch * 0.38);
    ctx.quadraticCurveTo(x + cw * 0.97, y + ch * 0.48, x + cw * 0.985, ground - ch * 0.22);
    ctx.quadraticCurveTo(x + cw * 0.99, ground - ch * 0.10, x + cw * 0.94, ground - ch * 0.08);
    ctx.lineTo(x + cw * 0.06, ground - ch * 0.08);
    ctx.quadraticCurveTo(x + cw * 0.01, ground - ch * 0.10, x + cw * 0.02, ground - ch * 0.18);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.4; ctx.stroke();
    var glass = ctx.createLinearGradient(0, y, 0, y + ch * 0.5);
    glass.addColorStop(0, 'rgba(224,242,254,.95)'); glass.addColorStop(1, 'rgba(30,64,95,.9)');
    ctx.fillStyle = glass; ctx.beginPath();
    ctx.moveTo(x + cw * 0.30, y + ch * 0.42);
    ctx.quadraticCurveTo(x + cw * 0.40, y + ch * 0.15, x + cw * 0.50, y + ch * 0.13);
    ctx.lineTo(x + cw * 0.55, y + ch * 0.42); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + cw * 0.58, y + ch * 0.42); ctx.lineTo(x + cw * 0.58, y + ch * 0.14);
    ctx.quadraticCurveTo(x + cw * 0.70, y + ch * 0.17, x + cw * 0.77, y + ch * 0.42);
    ctx.closePath(); ctx.fill();
    if (state.speed > 1) {
      var beam = ctx.createLinearGradient(x + cw, 0, W, 0);
      beam.addColorStop(0, 'rgba(254,240,138,.34)'); beam.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = beam; ctx.beginPath();
      ctx.moveTo(x + cw * 0.97, ground - ch * 0.30);
      ctx.lineTo(W, ground - ch * 0.52); ctx.lineTo(W, ground + 6);
      ctx.lineTo(x + cw * 0.97, ground - ch * 0.16); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fef9c3'; ctx.beginPath();
    ctx.ellipse(x + cw * 0.965, ground - ch * 0.27, 7, 4.4, -0.25, 0, 7); ctx.fill();
    ctx.fillStyle = '#f87171'; ctx.fillRect(x + cw * 0.018, ground - ch * 0.30, 9, 5);
    // 차종별 디테일: 가솔린 그릴·배기구 / PHEV 충전구 / FCEV H2 배지·물방울
    ctx.font = '800 13px Pretendard, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.92)';
    if (state.type === 'gas') {
      ctx.fillStyle = 'rgba(15,23,42,.85)'; roundRect(ctx, x + cw * 0.93, ground - ch * 0.42, cw * 0.05, ch * 0.2, 3); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x - 4, ground - ch * 0.12, 12, 5);
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillText('GASOLINE', x + cw * 0.40, ground - ch * 0.16);
    } else if (state.type === 'phev') {
      ctx.strokeStyle = '#ddd6fe'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x + cw * 0.86, ground - ch * 0.44, 7, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ddd6fe'; ctx.fillText('PHEV ⚡', x + cw * 0.40, ground - ch * 0.16);
    } else if (state.type === 'fcev') {
      ctx.fillStyle = '#a7f3d0'; ctx.fillText('H₂ FCEV', x + cw * 0.40, ground - ch * 0.16);
      ctx.fillStyle = 'rgba(167,243,208,.8)';
      ctx.beginPath(); ctx.ellipse(x - 6, ground - ch * 0.08, 4, 6, 0, 0, 7); ctx.fill();
    } else if (state.type === 'hev') {
      ctx.fillText('HEV', x + cw * 0.44, ground - ch * 0.16);
    } else {
      ctx.fillText('EV', x + cw * 0.46, ground - ch * 0.16);
    }
    [0.20, 0.80].forEach(function (fx) {
      var wx = x + cw * fx, wy = ground - ch * 0.10, wr = ch * 0.21;
      ctx.fillStyle = '#05080e'; ctx.beginPath(); ctx.arc(wx, wy, wr + 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(wx, wy, wr, 0, 7); ctx.fill();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.4;
      for (var k = 0; k < 5; k++) {
        var a = state.wheel + k * Math.PI * 2 / 5;
        ctx.beginPath(); ctx.moveTo(wx, wy);
        ctx.lineTo(wx + Math.cos(a) * wr * 0.82, wy + Math.sin(a) * wr * 0.82); ctx.stroke();
      }
      ctx.fillStyle = T.color; ctx.beginPath(); ctx.arc(wx, wy, wr * 0.22, 0, 7); ctx.fill();
    });
    var src = r.regen > 1 ? '#a78bfa' : r.fc > r.eng && r.fc > 1 ? '#34d399' : r.mot > r.eng ? '#38bdf8' : '#fbbf24';
    ctx.fillStyle = src;
    for (var q = 0; q < 12; q++) {
      var qx = x + cw * 0.15 + ((state.t * (60 + state.speed * 2.2) + q * 47) % (cw * 0.72));
      var qy = ground - ch * 0.34 + Math.sin(q * 2.1 + state.t * 6) * 5;
      ctx.globalAlpha = 0.35 + (q % 4) / 6;
      ctx.beginPath(); ctx.arc(qx, qy, 2.4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawChart(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(148,197,255,.16)'; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(function (f) { ctx.beginPath(); ctx.moveTo(0, H * f); ctx.lineTo(W, H * f); ctx.stroke(); });
    var h = state.hist;
    if (h.length < 2) {
      ctx.fillStyle = '#7e93ad'; ctx.font = '12px Pretendard, sans-serif';
      ctx.fillText('주행 기록 — 속도(흰색)와 동력 분담이 여기에 쌓입니다', 14, 22); return;
    }
    var maxKw = 160;
    function X(i) { return W - (h.length - 1 - i) / 239 * W; }
    function stack(key, color, baseKey) {
      ctx.fillStyle = color; ctx.beginPath();
      ctx.moveTo(X(0), H - clamp(h[0][baseKey] / maxKw, 0, 1) * (H - 12) - 2);
      h.forEach(function (p, i) { ctx.lineTo(X(i), H - clamp((p[baseKey] + p[key]) / maxKw, 0, 1) * (H - 12) - 2); });
      for (var i = h.length - 1; i >= 0; i--) ctx.lineTo(X(i), H - clamp(h[i][baseKey] / maxKw, 0, 1) * (H - 12) - 2);
      ctx.closePath(); ctx.fill();
    }
    h.forEach(function (p) { p._b1 = p.eng; p._b2 = p.eng + p.mot; });
    stack('eng', 'rgba(249,115,22,.55)', '_zero');
    stack('mot', 'rgba(56,189,248,.55)', '_b1');
    stack('fc', 'rgba(52,211,153,.55)', '_b2');
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.beginPath();
    h.forEach(function (p, i) {
      var yy = H - clamp(p.speed / 190, 0, 1) * (H - 12) - 2;
      i ? ctx.lineTo(X(i), yy) : ctx.moveTo(X(i), yy);
    });
    ctx.stroke();
    ctx.fillStyle = '#9fc7e8'; ctx.font = '11px Pretendard, sans-serif';
    ctx.fillText('속도 · 엔진/모터/연료전지 분담 (kW)', 12, 16);
  }

  /* ---------- UI ---------- */
  var root, els = {};
  function ctl(id, label, min, max, step, unit) {
    return '<div class="dsim-ctl"><div class="dsim-ctl-top"><label>' + label + '</label>' +
      '<output data-out="' + id + '"></output></div>' +
      '<input type="range" data-ctl="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" data-unit="' + unit + '"></div>';
  }
  function stat(id, label, unit) {
    return '<div class="dsim-stat"><span>' + label + '</span><b data-stat="' + id + '">–</b><em>' + unit + '</em></div>';
  }
  function build() {
    root = document.createElement('div');
    root.className = 'dsim'; root.hidden = true; root.id = 'driveSim';
    root.innerHTML =
      '<div class="dsim-shell" role="dialog" aria-modal="true" aria-label="주행 시뮬레이터">' +
      '<header class="dsim-head"><div><div class="dsim-kicker">DRIVE SIMULATOR · 5 POWERTRAINS</div>' +
      '<h2 class="dsim-title">주행 시뮬레이션 — 동력 분담과 연비</h2>' +
      '<p class="dsim-sub">속도와 부하가 바뀌면 엔진·모터·연료전지가 일을 나누는 방식이 달라집니다. ' +
      '구름·공기저항·가속·경사 물리식으로 계산하고, 소리는 녹음 없이 합성으로 냅니다.</p></div>' +
      '<button class="dsim-close" type="button" aria-label="닫기">✕</button></header>' +
      '<div class="dsim-types">' + Object.keys(TYPES).map(function (k) {
        var T = TYPES[k];
        return '<button type="button" class="dsim-type" data-type="' + k + '" style="--tc:' + T.color + '">' +
          '<i></i><b>' + T.name + '</b><span>' + T.sub + '</span></button>';
      }).join('') + '</div>' +
      '<div class="dsim-main"><section>' +
      '<div class="dsim-stage"><canvas class="dsim-canvas"></canvas><canvas class="dsim-chart"></canvas>' +
      '<div class="dsim-split"><div class="dsim-split-top"><span>동력 분담</span><b class="dsim-mode-txt"></b></div>' +
      '<div class="dsim-bar"><i class="b-eng"></i><i class="b-mot"></i><i class="b-fc"></i><i class="b-reg"></i></div>' +
      '<div class="dsim-legend"><span><i style="background:#f59e0b"></i>엔진 <b class="lg-eng"></b></span>' +
      '<span><i style="background:#38bdf8"></i>모터 <b class="lg-mot"></b></span>' +
      '<span><i style="background:#34d399"></i>연료전지 <b class="lg-fc"></b></span>' +
      '<span><i style="background:#a78bfa"></i>회생 <b class="lg-reg"></b></span></div></div></div>' +
      '</section><aside class="dsim-side">' +
      '<div class="dsim-card"><h3>주행 조건</h3><div class="dsim-cycles">' +
      Object.keys(CYCLES).map(function (k) { return '<button type="button" class="dsim-cycle" data-cycle="' + k + '">' + CYCLES[k].name + '</button>'; }).join('') +
      '</div>' +
      ctl('speed', '속도', 0, 180, 1, 'km/h') + ctl('accel', '가속도', -3, 3.5, 0.1, 'm/s²') +
      ctl('grade', '경사', -8, 8, 0.5, '%') + ctl('soc', '배터리 잔량', 5, 100, 1, '%') +
      '<div class="dsim-actions"><button type="button" class="dsim-play">▶ 주행 시작</button>' +
      '<button type="button" class="dsim-ghost dsim-sound" aria-pressed="false" title="합성 엔진음/모터음">소리 켜기</button>' +
      '<button type="button" class="dsim-ghost dsim-reset">초기화</button></div></div>' +
      '<div class="dsim-card"><h3>실시간 수치</h3><div class="dsim-grid">' +
      stat('rpm', '엔진 회전수', 'rpm') + stat('motrpm', '모터 회전수', 'rpm') +
      stat('cons', '순간 소비', '') + stat('cost', '100km 비용', '원') +
      stat('co2', 'CO₂ (주행 중)', 'g/km') + stat('range', '예상 주행거리', 'km') +
      '</div></div>' +
      '<div class="dsim-card"><h3>누적 주행</h3><div class="dsim-grid">' +
      stat('dist', '거리', 'km') + stat('avg', '평균 소비', '') +
      stat('energy', '쓴 에너지', '') + stat('tcost', '누적 비용', '원') +
      '</div><p class="dsim-mode" style="margin:11px 0 0"></p></div>' +
      '<div class="dsim-card"><h3>에너지 가격 (직접 수정 가능)</h3><div class="dsim-prices">' +
      '<label>휘발유 원/L<input class="p-gas" type="number" value="1650" min="0"></label>' +
      '<label>전기 원/kWh<input class="p-elec" type="number" value="300" min="0"></label>' +
      '<label>수소 원/kg<input class="p-h2" type="number" value="9900" min="0"></label>' +
      '</div></div>' +
      '</aside></div>' +
      '<p class="dsim-note">계산 가정: 차종별 질량·공기저항(CdA)·구름저항, 엔진 열효율 최대 40%, 모터·인버터 92%, 연료전지 스택 55%. ' +
      '실차 인증 연비가 아닌 교육용 추정값입니다. 엔진음·모터음은 Web Audio 오실레이터와 노이즈로 실시간 합성한 소리라 ' +
      '외부 음원 저작권 문제가 없습니다. 3D 스튜디오 본체의 엔진·모터·배터리·차체는 CC0 GLB 실모델(models/SOURCES.md)입니다.</p>' +
      '</div>';
    document.body.appendChild(root);
    els.canvas = $('.dsim-canvas', root); els.chart = $('.dsim-chart', root);
    els.play = $('.dsim-play', root); els.sound = $('.dsim-sound', root);
    root.querySelectorAll('.dsim-type').forEach(function (b) {
      b.addEventListener('click', function () { setType(b.dataset.type); });
    });
    root.querySelectorAll('.dsim-cycle').forEach(function (b) {
      b.addEventListener('click', function () { setCycle(b.dataset.cycle); });
    });
    root.querySelectorAll('[data-ctl]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var v = parseFloat(inp.value);
        if (inp.dataset.ctl === 'speed') { state.speed = v; if (state.cycle !== 'manual') setCycle('manual'); }
        if (inp.dataset.ctl === 'accel') state.accel = v;
        if (inp.dataset.ctl === 'grade') state.grade = v;
        if (inp.dataset.ctl === 'soc') state.soc = v;
        syncOutputs(); render();
      });
    });
    root.querySelectorAll('.dsim-prices input').forEach(function (inp) {
      inp.addEventListener('input', render);
    });
    els.play.addEventListener('click', togglePlay);
    els.sound.addEventListener('click', function () {
      state.sound = !state.sound;
      if (state.sound && !AC) buildSound();
      if (AC && AC.state === 'suspended') AC.resume();
      els.sound.setAttribute('aria-pressed', state.sound);
      els.sound.textContent = state.sound ? '소리 끄기' : '소리 켜기';
      if (state.sound && !state.playing) togglePlay();
    });
    $('.dsim-reset', root).addEventListener('click', resetTrip);
    $('.dsim-close', root).addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) {
      if (root.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === ' ' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') { e.preventDefault(); togglePlay(); }
    });
    setType('hev'); setCycle('city');
    root.querySelector('[data-ctl=speed]').value = 42; state.speed = 42;
    root.querySelector('[data-ctl=soc]').value = state.soc;
    syncOutputs();
  }
  function setType(k) {
    state.type = k; state.fcSmooth = 0;
    root.querySelectorAll('.dsim-type').forEach(function (b) { b.classList.toggle('is-on', b.dataset.type === k); });
    root.querySelector('[data-ctl=soc]').disabled = !TYPES[k].battKwh;
    render();
  }
  function setCycle(k) {
    state.cycle = k;
    root.querySelectorAll('.dsim-cycle').forEach(function (b) { b.classList.toggle('is-on', b.dataset.cycle === k); });
    if (k === 'hill') { state.grade = 4; root.querySelector('[data-ctl=grade]').value = 4; }
    syncOutputs(); render();
  }
  function syncOutputs() {
    root.querySelectorAll('[data-ctl]').forEach(function (inp) {
      var out = root.querySelector('[data-out="' + inp.dataset.ctl + '"]');
      var v = inp.dataset.ctl === 'speed' ? state.speed : parseFloat(inp.value);
      out.textContent = (Math.round(v * 10) / 10) + ' ' + inp.dataset.unit;
    });
  }
  function resetTrip() {
    state.distKm = state.fuelL = state.elecKwh = state.h2Kg = state.timeS = 0;
    state.hist = []; render();
  }
  function togglePlay() {
    state.playing = !state.playing;
    els.play.textContent = state.playing ? '⏸ 일시정지' : '▶ 주행 시작';
    state.last = null;
    if (state.playing) { cancelAnimationFrame(state.raf); state.raf = requestAnimationFrame(frame); }
    else render();
  }
  function frame(now) {
    if (!state.playing || root.hidden) return;
    if (state.last == null) state.last = now;
    var dt = Math.min(0.05, (now - state.last) / 1000); state.last = now;
    step(dt); render();
    state.raf = requestAnimationFrame(frame);
  }
  function step(dt) {
    var simDt = dt * 6;
    state.t += simDt;
    if (state.cycle !== 'manual') {
      var target = clamp(CYCLES[state.cycle].fn(state.t), 0, 180);
      var prev = state.speed;
      state.speed = lerp(state.speed, target, clamp(dt * 1.6, 0, 1));
      state.accel = clamp((state.speed - prev) / 3.6 / Math.max(dt, 0.001) / 6, -3.4, 3.6);
      root.querySelector('[data-ctl=speed]').value = state.speed;
      root.querySelector('[data-ctl=accel]').value = state.accel;
      if (state.cycle === 'hill') {
        state.grade = 4.5 * Math.sin(state.t * 0.09);
        root.querySelector('[data-ctl=grade]').value = state.grade;
      } else if (state.grade !== 0) {
        state.grade = 0; root.querySelector('[data-ctl=grade]').value = 0;
      }
      syncOutputs();
    }
    var r = compute(state.speed, state.accel, state.grade);
    var hours = simDt / 3600;
    state.distKm += state.speed * hours;
    state.fuelL += r.fuelLh * hours;
    state.elecKwh += Math.max(0, r.elecKw) * hours - r.regen * hours;
    state.h2Kg += r.h2Kgh * hours;
    state.timeS += simDt;
    var T = TYPES[state.type];
    if (T.battKwh) {
      var netKw = (r.mot > 0 ? r.mot : 0) - r.regen - (state.type === 'fcev' ? r.fc : 0)
                - (state.type === 'hev' && r.eng > 0 && r.mot === 0 ? 6 : 0);
      state.soc = clamp(state.soc - netKw * hours / T.battKwh * 100, 5, 100);
      root.querySelector('[data-ctl=soc]').value = state.soc; syncOutputs();
    }
    state.wheel += state.speed / 3.6 / 0.33 * dt;
    state.road += state.speed / 3.6 * dt * 3.2;
    state.hist.push({ speed: state.speed, eng: r.eng, mot: Math.max(0, r.mot), fc: r.fc, _zero: 0 });
    if (state.hist.length > 240) state.hist.shift();
    updateSound(r);
  }
  function fmt(v, d) { return v == null || !isFinite(v) ? '–' : v.toLocaleString('ko-KR', { maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: 0 }); }
  function setStat(id, v) { var el = root.querySelector('[data-stat="' + id + '"]'); if (el) el.textContent = v; }
  function render() {
    if (!root || root.hidden) return;
    var r = compute(state.speed, state.accel, state.grade);
    var T = TYPES[state.type];
    [els.canvas, els.chart].forEach(function (c) {
      var w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = w * dpr; c.height = h * dpr; }
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    drawScene(els.canvas.getContext('2d'), els.canvas.clientWidth, els.canvas.clientHeight, r);
    drawChart(els.chart.getContext('2d'), els.chart.clientWidth, els.chart.clientHeight);
    var total = Math.max(1, r.eng + Math.max(0, r.mot) + r.fc + r.regen);
    $('.b-eng', root).style.width = r.eng / total * 100 + '%';
    $('.b-mot', root).style.width = Math.max(0, r.mot) / total * 100 + '%';
    $('.b-fc', root).style.width = r.fc / total * 100 + '%';
    $('.b-reg', root).style.width = r.regen / total * 100 + '%';
    $('.lg-eng', root).textContent = fmt(r.eng, 0) + 'kW';
    $('.lg-mot', root).textContent = fmt(Math.max(0, r.mot), 0) + 'kW';
    $('.lg-fc', root).textContent = fmt(r.fc, 0) + 'kW';
    $('.lg-reg', root).textContent = fmt(r.regen, 0) + 'kW';
    $('.dsim-mode-txt', root).textContent = r.mode;
    $('.dsim-mode', root).innerHTML = '<b>' + T.name + '</b> · ' + r.mode +
      (r.rpm ? ' · 엔진 ' + fmt(r.rpm, 0) + 'rpm' : ' · 엔진 정지');
    var pGas = parseFloat($('.p-gas', root).value) || 0,
        pElec = parseFloat($('.p-elec', root).value) || 0,
        pH2 = parseFloat($('.p-h2', root).value) || 0;
    var extElec = (state.type === 'ev' || state.type === 'phev') ? r.elecKwh100 : 0;
    var cost100 = r.fuelL100 * pGas + extElec * pElec + r.h2Kg100 * pH2;
    var cons = state.type === 'ev' ? fmt(r.elecKwh100) + ' kWh/100km'
      : state.type === 'fcev' ? fmt(r.h2Kg100, 2) + ' kg/100km'
      : state.type === 'phev' ? fmt(r.fuelL100, 2) + ' L + ' + fmt(r.elecKwh100) + ' kWh/100km'
      : r.fuelL100 > 0.05 ? fmt(r.fuelL100, 2) + ' L/100km (' + fmt(100 / r.fuelL100) + ' km/L)'
      : 'EV 주행 중 (연료 0)';
    var co2 = state.speed > 4 ? (r.fuelL100 * 2310 + extElec * 424) / 100 : 0;
    var range = state.type === 'gas' ? 50 / Math.max(r.fuelL100, 0.1) * 100
      : state.type === 'hev' ? 45 / Math.max(r.fuelL100, 0.1) * 100
      : state.type === 'phev' ? (T.battKwh * state.soc / 100) / Math.max(r.elecKwh100, 0.1) * 100 + 40 / Math.max(r.fuelL100, 1) * 100
      : state.type === 'ev' ? (T.battKwh * state.soc / 100) / Math.max(r.elecKwh100, 0.1) * 100
      : 5.6 / Math.max(r.h2Kg100, 0.05) * 100;
    setStat('rpm', r.rpm ? fmt(r.rpm, 0) : '정지');
    setStat('motrpm', fmt(r.motRpm, 0));
    setStat('cons', state.speed > 4 ? cons : '정차 중');
    setStat('cost', state.speed > 4 ? fmt(cost100, 0) : '–');
    setStat('co2', state.speed > 4 ? fmt(co2, 0) : '–');
    setStat('range', state.speed > 4 ? fmt(clamp(range, 0, 2000), 0) : '–');
    setStat('dist', fmt(state.distKm, 2));
    var avg = state.distKm > 0.05
      ? (state.fuelL > 0.001 ? fmt(state.fuelL / state.distKm * 100, 2) + ' L/100km ' : '') +
        (Math.abs(state.elecKwh) > 0.001 ? fmt(state.elecKwh / state.distKm * 100) + ' kWh/100km ' : '') +
        (state.h2Kg > 0.001 ? fmt(state.h2Kg / state.distKm * 100, 2) + ' kg/100km' : '')
      : '주행 시작 후 표시';
    setStat('avg', avg || '–');
    setStat('energy', [state.fuelL > 0.001 ? fmt(state.fuelL, 2) + 'L' : '',
                        Math.abs(state.elecKwh) > 0.001 ? fmt(state.elecKwh, 2) + 'kWh' : '',
                        state.h2Kg > 0.001 ? fmt(state.h2Kg, 3) + 'kg' : ''].filter(Boolean).join(' · ') || '–');
    setStat('tcost', fmt(state.fuelL * pGas +
      ((state.type === 'ev' || state.type === 'phev') ? Math.max(0, state.elecKwh) * pElec : 0) +
      state.h2Kg * pH2, 0));
    if (!state.playing) updateSound(r);
  }
  function open() {
    if (!root) build();
    root.hidden = false;
    render();
    if (!state.playing) togglePlay();
  }
  function close() {
    root.hidden = true;
    if (state.playing) togglePlay();
    if (AC && snd) snd.master.gain.setTargetAtTime(0, AC.currentTime, 0.05);
  }
  function init() {
    var btn = document.getElementById('driveSimBtn');
    if (btn) btn.addEventListener('click', open);
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'd' || e.key === 'D') && !/INPUT|TEXTAREA/.test(e.target.tagName)) open();
    });
    window.addEventListener('resize', function () { if (root && !root.hidden) render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
