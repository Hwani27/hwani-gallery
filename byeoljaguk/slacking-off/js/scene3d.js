/* ===== 선생님 몰래 딴짓하기 — 3D 복셀 씬 =====
   OfficeScene : 상단 교실 복도(잼선생님·잼교장선생님·잼짝꿍 걷기/감시/발각 연출)
   MiniScene   : 중앙 태블릿 안 3D 딴짓 창(점프 / 카드 시세 / 할인 박스 격파 / 낮잠 / 간식)
   Slack3D     : 두 씬을 하나의 rAF 루프로 돌리는 컨트롤러 */
var Slack3D = (function () {
  'use strict';

  var office = null, mini = null, rafId = 0, lastTs = 0, started = false;

  /* 별자국 규칙: 포인트 조명을 쓰지 않는다. 원작의 형광등·문가·노을·태블릿·스탠드·상자 조명은
     발광(emissive) 재질·가산 발광 스프라이트·천장 방향광(lampFill)이 대신한다. */
  var _lampCol = null;
  function setLampColor(mat, hex) {
    if (!mat || !mat.emissive) return;
    mat.emissive.setHex(hex);
    if (mat.emissive.convertSRGBToLinear) mat.emissive.convertSRGBToLinear();
  }
  function setLampHSL(mat, h, s, l) {
    if (!mat || !mat.emissive || !THREE.Color) return;
    if (!_lampCol) _lampCol = new THREE.Color();
    _lampCol.setHSL(h, s, l);
    if (_lampCol.convertSRGBToLinear) _lampCol.convertSRGBToLinear();
    mat.emissive.copy(_lampCol);
  }

  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (document.hidden) return;
    if (office && office.frame) office.frame(dt);
    if (mini && mini.frame) mini.frame(dt);
  }

  /* =========================================================
     교실 씬
     ========================================================= */
  function OfficeScene(host) {
    this.host = host;
    this.ok = false;
    this.t = 0;
    this.stage = 'mon';
    this.checker = 'jambujang';
    this.mode = 'idle';
    this.zoom = 0; this.zoomTarget = 0;
    this.shake = 0;
    this.burst = null;
    var self = this;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    } catch (e) {
      try { this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }); } catch (e2) { return; }
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.ACESFilmicToneMapping) { this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.04; }
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'gl-canvas';
    host.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0a0f18, 8, 20); this.scene.fog.color.convertSRGBToLinear();
    this.camera = new THREE.PerspectiveCamera(41, 2.4, 0.4, 60);
    this.cameraBase = { x: 0.18, y: 2.02, z: 4.7, ly: 1.04, fov: 41 };
    this.camera.position.set(this.cameraBase.x, this.cameraBase.y, this.cameraBase.z);
    this.camera.lookAt(new THREE.Vector3(0, this.cameraBase.ly, -1.6));

    this.build();
    this.burst = new VX.Burst(this.scene);
    this.chars = {};
    this.makeChars();
    this.gait = 1;
    this.gazeDeg = 70;
    this.buildGaze();

    this.ok = true;
    this.resize();
    this._resize = function () { self.resize(); };
    window.addEventListener('resize', this._resize);
    window.addEventListener('orientationchange', this._resize);
    if (window.ResizeObserver) {
      try { this._ro = new ResizeObserver(this._resize); this._ro.observe(host); } catch (e) {}
    }
  }

  OfficeScene.prototype.resize = function () {
    if (!this.ok || !this.host) return;
    var w = this.host.clientWidth || 1, h = this.host.clientHeight || 1;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  OfficeScene.prototype.build = function () {
    var S = this.scene;
    var floorTex = VX.tileTex();
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(4.2, 8);
    var floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.52, metalness: 0.08 });
    this.floorMat = floorMat;
    /* CC0 타일 사진이 도착하면 바닥만 갈아 끼운다 (색은 교실 야간 톤으로) */
    if (window.TX) TX.want(floorMat, 'tile', [4.2, 8], 'both', 0xaebdd8);
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 15.4), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -1.4);
    floor.receiveShadow = true;
    S.add(floor);

    // 복도 카펫
    VX.box(S, 1.55, 0.012, 8.6, 0x8a6a48, 0.05, 0.012, -2.7, { cast: false, receive: true, tex: 'wood', tr: [1.6, 8] }); // 교실 가운데 통로(마루)
    VX.box(S, 1.62, 0.006, 0.08, 0x3c5a86, 0.05, 0.022, 1.55, { cast: false });
    VX.box(S, 1.62, 0.006, 0.08, 0x3c5a86, 0.05, 0.022, -6.9, { cast: false });
    // 벽 포스터
    VX.box(S, 0.05, 0.78, 0.62, 0xdfe7f4, -3.55, 1.72, -2.6, { cast: false });
    VX.box(S, 0.02, 0.62, 0.46, 0x1f4f7a, -3.5, 1.72, -2.6, { emissive: 0x153a5a, emissiveIntensity: 0.25, cast: false });
    var ceil = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 15.4), VX.mat(0x141b26, { rough: 1, tex: 'concrete', tm: 'relief', tr: [5, 9] }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, 3.05, -1.4);
    S.add(ceil);

    // 벽
    VX.box(S, 7.6, 3.05, 0.24, 0x4a5548, 0, 1.52, -7.2, { tex: 'plaster', tr: [3.4, 1.4] }); // 교실 앞벽
    VX.box(S, 0.24, 3.05, 15.4, 0x46523f, -3.7, 1.52, -1.4, { tex: 'plaster', tr: [7, 1.4] });
    VX.box(S, 0.24, 3.05, 15.4, 0x46523f, 3.7, 1.52, -1.4, { tex: 'plaster', tr: [7, 1.4] });
    VX.box(S, 7.6, 0.14, 0.1, 0x475570, 0, 0.08, -7.06);
    // 벽 하단 몰딩
    VX.box(S, 0.06, 1.0, 15.2, 0x6b7a5a, -3.56, 0.5, -1.4, { cast: false }); // 교실 벽 하단
    VX.box(S, 0.06, 1.0, 15.2, 0x6b7a5a, 3.56, 0.5, -1.4, { cast: false });

    // 교무실 문
    VX.box(S, 1.62, 2.3, 0.16, 0x4d5d78, -1.35, 1.15, -7.06, { tex: 'wood', tm: 'relief', tr: [1.4, 2] });
    VX.box(S, 1.3, 2.08, 0.1, 0x36445b, -1.35, 1.04, -7.0, { tex: 'wood', tm: 'relief', tr: [1.2, 1.8] });
    VX.box(S, 0.98, 0.7, 0.04, 0x7fb6d6, -1.35, 1.62, -6.94, { rough: 0.25, metal: 0.2 });
    VX.box(S, 0.06, 0.9, 0.03, 0x2b374a, -1.35, 0.62, -6.94);
    VX.box(S, 0.1, 0.1, 0.16, 0xd7a93f, -1.95, 1.0, -6.9, { metal: 0.7, rough: 0.3 });
    var doorSign = VX.flatText('교무실', { w: 512, h: 128, color: '#ffe6a6', bg: 'rgba(16,22,32,.9)', stroke: 'rgba(255,210,74,.7)', lw: 6, wu: 0.86, hu: 0.22 });
    doorSign.position.set(-2.55, 2.08, -7.06);
    S.add(doorSign);

    // 벽시계
    var clockTex = VX.canvasTex(192, 192, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      g.beginPath(); g.arc(96, 96, 82, 0, Math.PI * 2); g.fillStyle = '#e9eef8'; g.fill();
      g.lineWidth = 8; g.strokeStyle = '#2a3342'; g.stroke();
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2;
        g.beginPath(); g.moveTo(96 + Math.cos(a) * 62, 96 + Math.sin(a) * 62);
        g.lineTo(96 + Math.cos(a) * 72, 96 + Math.sin(a) * 72);
        g.lineWidth = 6; g.strokeStyle = '#3b4758'; g.stroke();
      }
      g.strokeStyle = '#1f2733'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(96, 96); g.lineTo(96 + Math.cos(-2.4) * 42, 96 + Math.sin(-2.4) * 42); g.stroke();
      g.lineWidth = 6;
      g.beginPath(); g.moveTo(96, 96); g.lineTo(96 + Math.cos(0.9) * 58, 96 + Math.sin(0.9) * 58); g.stroke();
      g.beginPath(); g.arc(96, 96, 7, 0, Math.PI * 2); g.fillStyle = '#c23b45'; g.fill();
    });
    var clock = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
    clock.position.set(1.0, 2.78, -7.05); clock.scale.set(0.72, 0.72, 1);
    S.add(clock);

    var sign = VX.flatText('수업 중 딴짓 금지', { w: 512, h: 160, color: '#ffe27a', bg: 'rgba(18,24,34,.92)', stroke: 'rgba(255,210,74,.55)', lw: 6, wu: 1.24, hu: 0.38 });
    sign.position.set(-2.55, 1.55, -7.05); sign.scale.set(0.72, 0.72, 1);
    S.add(sign);


    /* ===== 교실 앞: 큰 칠판 + 교탁 ===== */
    var boardTex = VX.canvasTex(1024, 384, function (g, w, h) {
      g.fillStyle = '#1e4d3a'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.02 + (i % 5) * 0.012) + ')'; g.fillRect((i * 173) % w, (i * 97) % h, 46, 7); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.strokeRect(18, 18, w - 36, h - 36);
      g.fillStyle = 'rgba(255,255,240,.95)'; g.font = 'bold 54px sans-serif'; g.fillText('오늘의 수업', 52, 84);
      g.font = '40px sans-serif'; g.fillStyle = 'rgba(255,240,180,.95)';
      g.fillText('수학 3단원 · 분수의 덧셈', 52, 152);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '44px sans-serif';
      g.fillText('1/2 + 1/3 = ?', 52, 232);
      g.fillText('숙제: 연습문제 1~5번', 52, 312);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4;
      g.beginPath(); g.arc(830, 150, 74, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(830, 150); g.lineTo(830, 76); g.moveTo(830, 150); g.lineTo(894, 188); g.stroke();
      g.font = '34px sans-serif'; g.fillStyle = 'rgba(180,255,210,.9)';
      g.fillText('딴짓 금지!', 748, 300);
      g.fillStyle = 'rgba(255,255,255,.85)';
      g.beginPath(); g.arc(620, 92, 5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(660, 70, 4, 0, Math.PI * 2); g.fill();
    });
    VX.box(S, 4.3, 1.66, 0.09, 0x8a6a48, 1.0, 1.78, -7.08, { tex: 'wood', tr: [4, 1.4] }); // 칠판 틀
    var board = new THREE.Mesh(new THREE.PlaneGeometry(4.05, 1.45), new THREE.MeshBasicMaterial({ map: boardTex }));
    board.position.set(1.0, 1.78, -7.02); S.add(board);
    VX.box(S, 4.3, 0.06, 0.16, 0xa07a52, 1.0, 0.92, -7.0); // 분필 받침
    VX.box(S, 0.16, 0.035, 0.05, 0xffffff, -0.4, 0.97, -7.0, { cast: false }); // 분필
    VX.box(S, 0.2, 0.05, 0.07, 0x5a4632, 2.3, 0.98, -7.0, { cast: false }); // 칠판지우개
    /* 교탁 (선생님 동선 x -0.25/1.55 을 막지 않게 오른쪽 앞) */
    VX.box(S, 1.25, 0.08, 0.62, 0x9a744e, 2.72, 0.86, -6.35, { tex: 'wood', tr: [1.2, 0.6] });
    VX.box(S, 1.1, 0.78, 0.5, 0x7d5c3c, 2.72, 0.42, -6.35, { tex: 'wood', tr: [1.1, 0.8] });
    VX.box(S, 0.42, 0.05, 0.3, 0xd94f4f, 2.45, 0.93, -6.35, { cast: false }); // 출석부
    VX.box(S, 0.34, 0.04, 0.25, 0xf2ead2, 2.95, 0.92, -6.3, { cast: false }); // 교과서
    VX.box(S, 0.11, 0.11, 0.11, 0xe23b3b, 3.18, 0.96, -6.5, { cast: false }); // 사과
    VX.box(S, 0.03, 0.09, 0.03, 0x4a6b3a, 3.18, 1.05, -6.5, { cast: false });
    /* 왼쪽 벽 시간표·급훈 */
    var tt = VX.flatText('시간표', { w: 384, h: 512, color: '#2b3a2b', bg: 'rgba(242,238,214,.96)', stroke: 'rgba(90,120,80,.8)', lw: 8, wu: 0.62, hu: 0.84 });
    tt.position.set(-3.55, 1.95, -4.6); tt.rotation.y = Math.PI / 2; S.add(tt);
    var motto = VX.flatText('급훈 · 바르게 · 슬기롭게', { w: 768, h: 128, color: '#ffe9a8', bg: 'rgba(30,60,44,.94)', stroke: 'rgba(255,220,120,.6)', lw: 5, wu: 1.7, hu: 0.3 });
    motto.position.set(-3.55, 2.55, -1.2); motto.rotation.y = Math.PI / 2; S.add(motto);

    // 형광등 — 원작의 형광등·문가 포인트 조명 자리는 형광등 상자의 발광(emissive)과
    // 천장에서 내려오는 따뜻한 방향광(lampFill)이 대신한다(포인트 조명 0).
    this.lamps = [];
    for (var zi = 0; zi < 3; zi++) {
      var z = 1.2 - zi * 3.2;
      var lampBox = VX.box(S, 1.8, 0.09, 0.3, 0xfff2c4, 0, 3.0, z, { emissive: 0xfff0c0, emissiveIntensity: 1.5, cast: false });
      lampBox.material = lampBox.material.clone();
      this.lamps.push(lampBox.material);
    }
    var lampFill = new THREE.DirectionalLight(0xffe7b8, 0.3);
    lampFill.position.set(0, 8, 0);
    lampFill.target.position.set(0, 0, -1.4);
    S.add(lampFill);
    S.add(lampFill.target);
    this.lampFill = lampFill;

    /* ---- 분위기 조명 레이어: 빛 웅덩이 · 태블릿 글로우 · 노을 창 · 바닥 반사 스트릭 ----
       실제 라이트를 늘리지 않고 가산 블렌딩 데칼로 만든다(모바일 성능 보호). */
    var glowTex = VX.canvasTex(128, 128, function (g, w, h) {
      var rg = g.createRadialGradient(64, 64, 2, 64, 64, 62);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(0.45, 'rgba(255,255,255,.42)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    });
    this.glowTex = glowTex;
    this.pools = [];
    var self2 = this;
    function pool(x, z, sx, sz, color, opacity, y) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz),
        new THREE.MeshBasicMaterial({ map: glowTex, color: color, transparent: true, opacity: opacity,
          blending: THREE.AdditiveBlending, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y == null ? 0.026 : y, z);
      m.renderOrder = 2;
      S.add(m);
      self2.pools.push({ mesh: m, base: opacity });
      return m;
    }
    this.pool = pool;
    /* 형광등 아래 빛 웅덩이 + 천장 글로우 */
    this.lampGlows = [];
    for (var pi = 0; pi < 3; pi++) {
      var pz = 1.2 - pi * 3.2;
      pool(0, pz, 4.6, 3.1, 0xffdf9e, 0.16);
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe9b0, transparent: true,
        opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.set(3.1, 0.85, 1);
      halo.position.set(0, 2.96, pz);
      halo.renderOrder = 3;
      S.add(halo);
      this.lampGlows.push(halo);
    }
    /* 교무실 문 앞 따뜻한 웅덩이 */
    pool(-1.3, -6.2, 2.6, 1.9, 0xffc98a, 0.15);

    /* 오른쪽 벽 노을 창: 그라데이션 하늘 + 건물 실루엣, 빛줄기와 바닥 웅덩이 */
    var sunsetTex = VX.canvasTex(256, 192, function (g, w, h) {
      var lg = g.createLinearGradient(0, 0, 0, h);
      lg.addColorStop(0, '#3a4a7a'); lg.addColorStop(0.42, '#c65a4a');
      lg.addColorStop(0.72, '#ff9a4a'); lg.addColorStop(1, '#ffd27a');
      g.fillStyle = lg; g.fillRect(0, 0, w, h);
      var sg = g.createRadialGradient(168, 128, 4, 168, 128, 74);
      sg.addColorStop(0, 'rgba(255,244,200,.98)'); sg.addColorStop(0.25, 'rgba(255,190,110,.75)');
      sg.addColorStop(1, 'rgba(255,150,80,0)');
      g.fillStyle = sg; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(38,32,54,.92)';
      var bx = [0, 34, 66, 108, 142, 188, 222], bh = [64, 92, 52, 108, 70, 96, 58];
      for (var bi = 0; bi < bx.length; bi++) g.fillRect(bx[bi], h - bh[bi], 30, bh[bi]);
      g.fillStyle = 'rgba(255,214,130,.9)';
      for (var wi = 0; wi < 46; wi++) g.fillRect((wi * 53) % w, h - 8 - ((wi * 37) % 86), 3, 4);
    });
    var winG = new THREE.Group();
    winG.position.set(3.56, 1.86, -4.55);
    winG.rotation.y = -Math.PI / 2;
    S.add(winG);
    VX.box(winG, 2.06, 1.36, 0.07, 0x2b3648, 0, 0, 0, { cast: false });
    var pane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2),
      new THREE.MeshBasicMaterial({ map: sunsetTex }));
    pane.position.z = 0.045;
    winG.add(pane);
    VX.box(winG, 0.05, 1.2, 0.03, 0x2b3648, -0.32, 0, 0.06, { cast: false });
    VX.box(winG, 0.05, 1.2, 0.03, 0x2b3648, 0.32, 0, 0.06, { cast: false });
    VX.box(winG, 1.9, 0.05, 0.03, 0x2b3648, 0, 0, 0.06, { cast: false });
    var winGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff9a54, transparent: true,
      opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
    winGlow.scale.set(2.9, 2.0, 1);
    winGlow.position.set(3.35, 1.86, -4.55);
    winGlow.renderOrder = 3;
    S.add(winGlow);
    this.winGlow = winGlow;
    /* 노을빛이 바닥에 길게 깔리는 웅덩이/반사 스트릭 */
    pool(2.35, -4.55, 2.7, 2.1, 0xff8f4a, 0.17);
    pool(1.55, -4.55, 1.7, 1.25, 0xffb066, 0.1);
    /* 노을 포인트 조명 자리는 창 발광 판·winGlow 스프라이트·바닥 웅덩이(pool)가 대신한다(포인트 조명 0). */

    // 학생 책상 줄 (앞줄) — 책상 2개씩, 교과서·필통·책가방
    var bookCols = [0xd94f4f, 0x3a78c8, 0xf2b544, 0x4ea35c, 0x9a6ac8, 0xe87aa0];
    function studentDesk(x, z, ci) {
      VX.box(S, 0.92, 0.06, 0.58, 0xc9a06a, x, 0.74, z, { tex: 'wood', tr: [0.9, 0.55] });
      VX.box(S, 0.8, 0.1, 0.46, 0xa87f4e, x, 0.65, z, { cast: false });
      [[-0.4, -0.23], [0.4, -0.23], [-0.4, 0.23], [0.4, 0.23]].forEach(function (o) {
        VX.box(S, 0.05, 0.72, 0.05, 0x6a7a86, x + o[0], 0.36, z + o[1]);
      });
      VX.box(S, 0.4, 0.035, 0.3, bookCols[ci % 6], x - 0.14, 0.79, z, { cast: false }); // 교과서
      VX.box(S, 0.34, 0.02, 0.26, 0xf7f2e2, x - 0.14, 0.815, z, { cast: false });
      VX.box(S, 0.24, 0.06, 0.1, bookCols[(ci + 2) % 6], x + 0.28, 0.8, z - 0.14, { cast: false }); // 필통
      VX.box(S, 0.3, 0.42, 0.16, bookCols[(ci + 3) % 6], x + 0.58, 0.24, z + 0.1, { cast: false }); // 책가방
      VX.box(S, 0.2, 0.06, 0.05, 0x3a3a3a, x + 0.58, 0.48, z + 0.1, { cast: false });
      /* 학교 의자 */
      VX.box(S, 0.46, 0.05, 0.42, 0xb98d58, x, 0.45, z + 0.52, { tex: 'wood' });
      VX.box(S, 0.46, 0.42, 0.05, 0xb98d58, x, 0.78, z + 0.72, { tex: 'wood' });
      [[-0.19, 0.36], [0.19, 0.36], [-0.19, 0.68], [0.19, 0.68]].forEach(function (o) {
        VX.box(S, 0.04, 0.45, 0.04, 0x6a7a86, x + o[0], 0.22, z + o[1]);
      });
    }
    [-1, 1].forEach(function (sx, si) {
      studentDesk(sx * 2.05, 1.9, si * 2);
      studentDesk(sx * 3.05, 1.9, si * 2 + 1);
    });

    // 학생 책상 뒷줄
    [-1, 1].forEach(function (sx, si) {
      studentDesk(sx * 2.2, -3.4, si * 2 + 3);
      studentDesk(sx * 3.12, -3.4, si * 2 + 4);
    });

    // 왼쪽 큐비클. 태블릿 화면은 복도(+X)를 보고, 빈 의자는 그 화면을 본다.
    (function () {
      var dx = -2.85;
      VX.box(S, 1.0, 0.07, 1.3, 0x7a5b3e, dx, 0.72, -0.4, { tex: 'wood', tr: [1, 1.3] });
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx - 0.42, 0.36, -0.9);
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx + 0.42, 0.36, -0.9);
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx - 0.42, 0.36, 0.1);
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx + 0.42, 0.36, 0.1);
      VX.box(S, 0.06, 0.42, 0.06, 0x1d2430, dx + 0.2, 0.94, -0.15);
      VX.box(S, 0.3, 0.09, 0.44, 0x3a78c8, dx + 0.22, 0.82, -0.15, { cast: false }); // 쌓인 교과서
      VX.box(S, 0.26, 0.05, 0.38, 0xf2b544, dx + 0.22, 0.89, -0.15, { cast: false });
      var mg = new THREE.Sprite(new THREE.SpriteMaterial({ map: self2.glowTex, color: 0x6fc2f2, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false }));
      mg.scale.set(0.95, 0.72, 1); mg.position.set(dx + 0.34, 1.08, -0.15); mg.renderOrder = 3; S.add(mg);
      (self2.monGlows = self2.monGlows || []).push(mg);
      VX.box(S, 0.34, 0.34, 0.34, 0xcfd8e6, dx + 0.1, 0.85, 0.18);
    })();
    /* Right-hand stations face the hallway camera. Local +Z is the look direction:
       monitor back is toward the camera, the screen and keyboard are in front of the face,
       and the chair back is behind the sitter. Tops stay under the eyes. */
    this.seats = {
      jamintern: { x: 1.72, z: 0.62, yaw: -0.42 },
      jamdaeri: { x: 3.28, z: -0.28, yaw: -0.32 }
    };
    var station = function (seat, screen) {
      var g = new THREE.Group();
      g.position.set(seat.x, 0, seat.z);
      g.rotation.y = seat.yaw;
      S.add(g);
      /* Desk top y=1.00 is seated waist (hip ~0.76). Monitor is about one adult head (0.46). */
      VX.box(g, 1.05, 0.07, 0.62, 0x7a5b3e, 0, 0.96, 0.78, { tex: 'wood', tr: [1, 0.6] });
      VX.box(g, 0.06, 0.92, 0.06, 0x4f3d29, -0.44, 0.46, 0.96);
      VX.box(g, 0.06, 0.92, 0.06, 0x4f3d29, 0.44, 0.46, 0.96);
      VX.box(g, 0.06, 0.92, 0.06, 0x4f3d29, -0.44, 0.46, 0.58);
      VX.box(g, 0.06, 0.92, 0.06, 0x4f3d29, 0.44, 0.46, 0.58);
      VX.box(g, 0.08, 0.16, 0.08, 0x1d2430, 0, 1.08, 0.98);
      VX.box(g, 0.52, 0.05, 0.38, 0xd94f4f, 0, 1.02, 0.92, { cast: false }); // 펼친 교과서 표지
      VX.box(g, 0.46, 0.03, 0.32, 0xf7f2e2, 0, 1.05, 0.92, { cast: false }); VX.box(g, 0.03, 0.035, 0.32, 0xd8cdb2, 0, 1.055, 0.92, { cast: false });
      var mg3 = new THREE.Sprite(new THREE.SpriteMaterial({ map: self2.glowTex, color: 0x7cc4f5, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
      mg3.scale.set(0.6, 0.4, 1); mg3.position.set(0, 1.12, 0.92); mg3.material.opacity = 0.1; mg3.renderOrder = 3; g.add(mg3);
      (self2.monGlows = self2.monGlows || []).push(mg3);
      VX.box(g, 0.38, 0.025, 0.14, 0x232a34, 0, 1.01, 0.58);
      VX.officeChair(S, seat.x, seat.z, seat.yaw);
    };
    station(this.seats.jamintern, 0x3a78c8);
    station(this.seats.jamdaeri, 0x3a78c8);
    VX.officeChair(S, -2.15, -0.15, -Math.PI / 2);

    // 교실 뒤 사물함
    VX.box(S, 0.6, 1.5, 0.9, 0x7a9a6a, 3.15, 0.75, -2.2, { tex: 'metal', tm: 'relief', tr: [0.6, 1.4] }); [0.42, 0.95].forEach(function (yy) { VX.box(S, 0.04, 0.42, 0.34, 0x5f7f52, 2.84, yy, -2.42, { cast: false }); VX.box(S, 0.04, 0.42, 0.34, 0x8ab07a, 2.84, yy, -1.98, { cast: false }); });
    VX.box(S, 0.62, 0.05, 0.92, 0x7b8ba6, 3.15, 0.63, -2.2, { cast: false });
    VX.box(S, 0.62, 0.05, 0.92, 0x7b8ba6, 3.15, 0.95, -2.2, { cast: false });

    // 화분
    var plant = new THREE.Group();
    plant.position.set(-3.05, 0, -6.35);
    S.add(plant);
    VX.box(plant, 0.44, 0.44, 0.44, 0x9a6644, 0, 0.22, 0);
    VX.box(plant, 0.48, 0.07, 0.48, 0x7a4f36, 0, 0.45, 0);
    VX.box(plant, 0.12, 0.7, 0.12, 0x4a6b3a, 0, 0.8, 0);
    var leaf = [[0, 1.25, 0.34, 0.42], [-0.24, 1.05, 0.3, 0.4], [0.24, 1.08, 0.32, 0.4], [0, 1.5, 0.3, 0.36]];
    leaf.forEach(function (L) {
      VX.box(plant, 0.4, 0.14, 0.3, 0x3f8f4e, L[0], L[1], 0).rotation.z = L[2];
    });
    VX.box(plant, 0.26, 0.24, 0.26, 0x4ea35c, 0.3, 1.28, 0.05).rotation.z = -0.5;
    VX.box(plant, 0.26, 0.24, 0.26, 0x4ea35c, -0.32, 1.3, 0.05).rotation.z = 0.5;

    // 교실 책장 · 청소함
    VX.box(S, 0.6, 1.35, 0.55, 0x8a6a48, -3.05, 0.68, -4.4, { tex: 'wood' }); [0.45, 0.85, 1.2].forEach(function (yy, ri) { for (var bi2 = 0; bi2 < 5; bi2++) VX.box(S, 0.07, 0.3, 0.3, bookCols[(ri + bi2) % 6], -2.72, yy, -4.58 + bi2 * 0.1, { cast: false }); });
    VX.box(S, 0.4, 0.28, 0.4, 0x4ea35c, -3.05, 1.52, -4.4, { cast: false }); // 화분
    VX.box(S, 0.14, 0.1, 0.1, 0xf2b544, -3.05, 0.2, -4.12, { cast: false });
    VX.box(S, 0.95, 0.62, 0.66, 0xb8c2d2, 2.95, 0.31, -3.6);
    VX.box(S, 0.7, 0.08, 0.4, 0x8b96a8, 2.95, 0.66, -3.45);
    VX.box(S, 0.5, 0.04, 0.34, 0xffffff, 2.95, 0.72, -3.42, { cast: false });

    // 조명
    var hemi = new THREE.HemisphereLight(0x9fb8e0, 0x241f1a, 0.5);
    S.add(hemi);
    this.hemi = hemi;
    this.amb = new THREE.AmbientLight(0x7f8fb0, 0.22);
    S.add(this.amb);
    var dir = new THREE.DirectionalLight(0xfff1d2, 0.82);
    this.dir = dir;
    /* 태블릿 빛은 청색 가산 스프라이트(monGlows)와 발광 화면이 대신한다(포인트 조명 0). */
    this.tension = 0;
    dir.position.set(2.6, 6.2, 3.2);
    dir.castShadow = true;
    dir.shadow.mapSize.set(512, 512);
    dir.shadow.camera.near = 0.5;
    dir.shadow.camera.far = 18;
    dir.shadow.camera.left = -5;
    dir.shadow.camera.right = 5;
    dir.shadow.camera.top = 6;
    dir.shadow.camera.bottom = -3;
    dir.shadow.bias = -0.0012;
    dir.shadow.normalBias = 0.03;
    S.add(dir);
    S.add(dir.target);
    dir.target.position.set(0, 1, -2);
  };

  OfficeScene.prototype.makeChars = function () {
    var S = this.scene;
    var defs = {
      jambujang: {
        name: '잼선생님', color: '#ffd24a',
        look: { suit: 0x243656, shirt: 0xf7f4ee, shoe: 0x141820, tie: 0xb4332a, hair: 0x1a1614, badge: 0xf0cf7a, scale: 1.0, pat: 2, boss: true },
        start: { x: -0.25, z: -6.15 }
      },
      jamsajang: {
        name: '잼교장선생님', color: '#bda8ff',
        look: { suit: 0x3b3160, tie: 0xd7a93f, hair: 0xa9aebb, bald: true, badge: 0xbda8ff, scale: 1.04 },
        start: { x: 1.55, z: -6.35 }
      },
      jamdaeri: {
        name: '잼짝꿍', color: '#69d8ff',
        look: { suit: 0x3f7893, shirt: 0xdff4ff, tie: false, hair: 0x4a3524, badge: 0x69d8ff, scale: 0.94 },
        start: { x: 1.35, z: 1.55 }
      },
      /* 엔딩 컷신용 주인공(잼전학생) — 평소엔 숨겨 두고 하교 연출에서만 걷는다 */
      jamintern: {
        name: '잼전학생', color: '#ffb3c8',
        look: { suit: 0x3f6fd8, shirt: 0xdfe9ff, shoe: 0x191a20, tie: false, hair: 0x2a231d, badge: 0x8fd0ff, scale: 0.98, pat: 1 },
        start: { x: 2.35, z: 1.5 }
      }
    };
    for (var k in defs) {
      (function (key, d) {
        var root = VX.humanoid(d.look);
        root.position.set(d.start.x, 0, d.start.z);
        root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
        S.add(root);
        var lb = VX.label(d.name, d.color, { w: 0.92 });
        lb.position.set(0, 2.42, 0);
        root.add(lb);
        var mk = VX.mark('!');
        mk.position.set(0.34, 2.12, 0);
        mk.visible = false;
        root.add(mk);
        var ch = {
          key: key, name: d.name, color: d.color, root: root, ud: root.userData,
          label: lb, mark: mk, walk: 0, moving: false, speed: 0, scan: 0,
          target: { x: d.start.x, z: d.start.z }, facing: 0, faceT: 0,
          visible: key !== 'jamsajang' && key !== 'jamintern', mode: 'far'
        };
        // 잼짝꿍 치킨(수요일)
        if (key === 'jamdaeri') {
          var chk = new THREE.Group();
          var drum = VX.box(chk, 0.16, 0.2, 0.16, 0xa8622c, 0, 0, 0);
          VX.box(chk, 0.05, 0.14, 0.05, 0xf2ead2, 0, -0.14, 0);
          drum.castShadow = false;
          chk.position.set(0.1, -0.66, 0.02);
          ch.ud.armR.add(chk);
          chk.visible = false;
          ch.chicken = chk;
          lb.position.set(0, 2.3, 0);
        }
        ch.root.visible = ch.visible;
        this.chars[key] = ch;
      }).call(this, k, defs[k]);
    }
  };

  OfficeScene.prototype.setStage = function (kind) {
    this.stage = kind;
    if (this.chars.jamdaeri && this.chars.jamdaeri.chicken) this.chars.jamdaeri.chicken.visible = (kind === 'chart');
  };

  /* 선생님 시선(감시 부채꼴) — 요일마다 각도가 넓어진다(52°→100°) */
  OfficeScene.prototype.buildGaze = function () {
    if (!this.scene) return;
    if (this.gazeMesh) {
      try { this.scene.remove(this.gazeMesh); this.gazeMesh.geometry.dispose(); } catch (e) {}
      this.gazeMesh = null;
    }
    var half = (this.gazeDeg || 70) * Math.PI / 360;
    var geo = new THREE.RingGeometry(0.28, 3.2, 28, 1, -Math.PI / 2 - half, half * 2);
    var mat = new THREE.MeshBasicMaterial({
      color: 0xff6a74, transparent: true, opacity: 0.22,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    var m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.028;
    m.visible = false;
    this.scene.add(m);
    this.gazeMesh = m;
  };

  OfficeScene.prototype.setPace = function (gait, gaze) {
    if (!this.ok) return;
    this.gait = Math.max(0.6, Math.min(1.6, Number(gait) || 1));
    var deg = Math.max(30, Math.min(130, Number(gaze) || 70));
    if (Math.abs(deg - (this.gazeDeg || 70)) > 0.5) {
      this.gazeDeg = deg;
      this.buildGaze();
    }
  };

  /* 연출: 위기 경보 · 들킴 · 하교 때 카메라가 반응한다 */
  OfficeScene.prototype.drama = function (kind) {
    if (!this.ok) return;
    this.dramaKind = kind;
    this.dramaT = 0;
    this.dramaDur = kind === 'caught' ? 1.5 : kind === 'clear' ? 1.7 : 1.0;
    if (kind === 'caught') this.shake = Math.max(this.shake, 0.36);
    else if (kind === 'crisis' || kind === 'hush') this.shake = Math.max(this.shake, 0.16);
    if (kind === 'clear' && this.burst) {
      var cols = [0xffd24a, 0x7fe3aa, 0x8fd0ff, 0xff9b3d, 0xff6f9b];
      for (var i = 0; i < 5; i++) {
        try {
          this.burst.spawn((Math.random() - 0.5) * 2.6, 2.3 + Math.random() * 0.7, -0.5,
            cols[i % cols.length], 12, { size: 0.06, speed: 3.0, life: 1.5 });
        } catch (e) {}
      }
    }
  };

  OfficeScene.prototype.reset = function () {
    this.zoom = 0; this.zoomTarget = 0; this.shake = 0;
    this.tension = 0;
    this.mode = 'idle';
    this.cineKind = null; this.cineT = 0;
    var c = this.chars;
    for (var k in c) {
      c[k].mark.visible = false;
      c[k].scan = 0;
      c[k].target = { x: c[k].root.position.x, z: c[k].root.position.z };
      c[k].moveSpeed = 0;
      if (k === 'jambujang') { c[k].root.position.set(-0.25, 0, -6.15); c[k].visible = false; }
      if (k === 'jamsajang') { c[k].root.position.set(1.55, 0, -6.35); c[k].visible = false; }
      if (k === 'jamdaeri') { c[k].root.position.set(1.35, 0, 1.55); c[k].visible = true; }
      if (k === 'jamintern') { c[k].root.position.set(2.35, 0, 1.5); c[k].visible = false; }
      c[k].root.visible = c[k].visible;
      c[k].root.rotation.y = 0;
      c[k].ud.head.rotation.set(0, 0, 0);
      c[k].ud.torso.rotation.set(0, 0, 0);
    }
    this.setCamera(0);
  };

  OfficeScene.prototype.begin = function (bosses) {
    this.reset();
    this.mode = 'play';
    this.bosses = bosses || ['jambujang'];
    var b = this.chars[this.checker];
    if (b) { b.visible = true; b.root.visible = true; b.root.position.set(-0.25, 0, -6.15); }
    if (this.bosses.length > 1) {
      var s = this.chars.jamsajang;
      s.visible = true; s.root.visible = true;
      s.root.position.set(1.55, 0, -6.35);
    }
    this.setBoss(this.checker, 'far', 0.4);
  };

  OfficeScene.prototype.setBoss = function (who, pos, dur) {
    if (!this.ok) return;
    this.checker = who;
    var b = this.chars[who];
    if (!b) return;
    b.visible = true;
    b.root.visible = true;
    b.mark.visible = (pos === 'warn' || pos === 'peek' || pos === 'rush');
    b.scan = (pos === 'warn') ? 1 : 0;
    var other = this.chars[who === 'jambujang' ? 'jamsajang' : 'jambujang'];
    if (other && this.bosses && this.bosses.length > 1 && other !== b) {
      other.visible = true;
      other.root.visible = true;
      other.mark.visible = false;
      other.target = { x: other.key === 'jamsajang' ? 1.55 : -0.25, z: -6.35 };
      other.moveSpeed = 1.6;
      other.mode = 'far';
    } else if (other) {
      other.root.visible = false;
    }
    var tg, speed;
    if (pos === 'far') {
      tg = { x: who === 'jamsajang' ? 1.55 : -0.25, z: -6.15 };
      speed = 3.2; b.scan = 0;
    } else if (pos === 'warn') {
      tg = { x: -0.42, z: -0.92 };
      speed = 6.0;
      dur = dur || 1.2;
      // 경고 시간 안에 문 앞까지 도착하도록 속도 조정
      var d0 = Math.abs(tg.z - b.root.position.z) + Math.abs(tg.x - b.root.position.x);
      speed = Math.max(3.6, d0 / Math.max(0.5, dur * 0.82));
    } else if (pos === 'peek') {
      tg = { x: -0.2, z: 0.18 };
      speed = 5.2;
    } else if (pos === 'near') {
      tg = { x: -0.72, z: -1.5 };
      speed = 3.4;
    } else if (pos === 'leave') {
      tg = { x: -2.9, z: -3.2 };
      speed = 3.2;
    } else if (pos === 'rush') {
      // 물 마시러 간 줄 알았는데… 옆문에서 급복귀
      b.root.position.set(3.35, 0, -3.05);
      tg = { x: -0.34, z: -0.95 };
      speed = 7.6;
      b.scan = 1;
    } else if (pos === 'coffee') {
      tg = { x: -3.0, z: -3.4 };
      speed = 3.0;
      b.scan = 0;
    } else if (pos === 'sneak') {
      // 뒤에서 소리 없이 접근 — 경고 표시는 reveal() 전까지 숨김
      b.root.position.set(-3.35, 0, 1.45);
      tg = { x: 0.14, z: 1.2 };
      var dd = Math.abs(tg.z - b.root.position.z) + Math.abs(tg.x - b.root.position.x);
      speed = Math.max(1.6, dd / Math.max(0.6, (dur || 1.4) * 0.88));
      b.mark.visible = false;
      b.scan = 0;
    } else {
      b.root.visible = false;
      return;
    }
    b.target = tg;
    /* 순찰 속도(gait)는 이동 단계에만 적용 — 경고 창 시간은 그대로 둔다 */
    if (pos === 'far' || pos === 'leave' || pos === 'coffee' || pos === 'near') speed *= (this.gait || 1);
    b.moveSpeed = speed;
    b.mode = pos;
  };

  OfficeScene.prototype.reveal = function () {
    var b = this.chars[this.checker];
    if (!b) return;
    b.mark.visible = true;
    b.scan = 1;
    this.shake = 0.24;
  };

  OfficeScene.prototype.beginCaught = function () {
    this.mode = 'caught';
    this.zoomTarget = 1;
    this.shake = 0.32;
    var b = this.chars[this.checker];
    if (b) {
      b.mark.visible = true;
      b.target = { x: 0.1, z: 0.75 };
      b.moveSpeed = 9;
      b.mode = 'caught';
      b.scan = 0;
    }
    this.burst.spawn(-0.2, 1.5, 0.8, 0xff5c66, 8, { size: 0.07, speed: 2.6 });
  };

  OfficeScene.prototype.setCamera = function (k) {
    var b = this.cameraBase;
    this.camera.fov = b.fov - 12 * k;
    this.camera.position.set(b.x - 0.1 * k, b.y - 0.3 * k, b.z - 0.85 * k);
    var ly = b.ly + 0.34 * k;
    this.camera.lookAt(new THREE.Vector3(0.05 * k, ly, -1.1));
    this.camera.updateProjectionMatrix();
  };

  /* =========================================================
     컷신 카메라 — 스테이지 인트로(3 앵글 컷) / 엔딩(회전·줌아웃)
     실제 OfficeScene 캔버스 위에서 실시간으로 돌린다.
     ========================================================= */
  OfficeScene.prototype.showChar = function (k, v) {
    var c = this.chars[k];
    if (!c) return null;
    c.visible = !!v;
    c.root.visible = !!v;
    return c;
  };

  function cLerp(a, b, k) { return a + (b - a) * k; }
  function cEase(k) { return k * k * (3 - 2 * k); }

  function shot(p0, p1, l0, l1, f0, f1) {
    return { p0: p0, p1: p1, l0: l0, l1: l1, f0: f0, f1: f1 };
  }

  /* 인트로 3앵글: ① 교실 전체 와이드 → ② 복도 끝 선생님 줌인 → ③ 책상 오버더숄더 */
  var CINE_INTRO = [
    shot([-2.45, 2.7, 7.15], [-1.7, 2.42, 6.1], [-0.1, 1.12, -1.5], [-0.3, 1.2, -2.7], 49, 43),
    shot([1.25, 2.2, 4.5], [0.52, 1.74, 2.8], [-0.35, 1.3, -3.4], [-0.45, 1.36, -2.05], 43, 31),
    shot([-0.15, 2.15, 5.7], [0.1, 2.02, 5.25], [2.45, 1.28, 0.05], [2.5, 1.24, -0.05], 40, 36)
  ];
  /* 엔딩 3앵글: ① 선생님 로우앵글 → ② 잼전학생 하교 트래킹 → ③ 회전·줌아웃 와이드 */
  var CINE_END = [
    shot([0.45, 1.4, 1.75], [0.2, 1.45, 1.15], [-0.85, 1.5, -2.2], [-0.8, 1.45, -2.05], 48, 42),
    shot([3.25, 1.9, 5.45], [3.05, 1.82, 5.1], [-1.15, 1.02, -2.1], [-1.05, 1.0, -2.35], 42, 38),
    shot([3.3, 2.5, 5.7], [2.3, 3.4, 5.3], [-1.0, 0.95, -2.0], [-0.8, 0.9, -2.35], 44, 54)
  ];

  OfficeScene.prototype.setCine = function (kind, dur) {
    if (!this.ok) return;
    this.cineKind = kind;
    this.cineT = 0;
    this.cineStartT = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    this.cineDur = dur || (kind === 'end' ? 4.9 : 4.3);
    this.cineShots = (kind === 'end') ? CINE_END : CINE_INTRO;
    this.zoom = 0; this.zoomTarget = 0; this.shake = 0;
    this.cineHold = null;
    this._cineStop = 0;
    this.confettiT = 0;
    var c = this.chars, two = !!(this.bosses && this.bosses.length > 1);
    for (var lk in c) { if (c[lk].label) c[lk].label.visible = false; }
    try { if (this.renderer) this.renderer.toneMappingExposure = 1.16; } catch (e) {}
    this.tension = 0;
    for (var cli = 0; cli < (this.lamps || []).length; cli++) {
      this.lamps[cli].emissiveIntensity = 1.5;
      setLampColor(this.lamps[cli], 0xfff0c0);
    }
    if (this.lampFill) this.lampFill.intensity = 0.3;
    if (this.scene.fog) { this.scene.fog.near = 8; this.scene.fog.far = 20; }
    if (kind === 'intro') {
      /* 교실 전체가 살아 움직인다: 선생님 복도 진입, 짝꿍은 지나가고, 전학생은 샤프질 중 */
      this.showChar('jambujang', true);
      this.showChar('jamdaeri', true);
      this.showChar('jamsajang', two);
      this.showChar('jamintern', true);
      if (c.jambujang) {
        c.jambujang.root.position.set(-0.32, 0, -5.9);
        c.jambujang.root.rotation.y = 0;
        c.jambujang.target = { x: -0.5, z: -1.35 };
        c.jambujang.moveSpeed = 2.1;
        c.jambujang.mode = 'cine';
        c.jambujang.scan = 0;
        c.jambujang.mark.visible = false;
      }
      if (c.jamsajang) {
        c.jamsajang.root.position.set(1.75, 0, -5.5);
        c.jamsajang.target = { x: 1.5, z: -1.7 };
        c.jamsajang.moveSpeed = 1.8;
        c.jamsajang.mode = 'cine';
        c.jamsajang.mark.visible = false;
      }
      if (c.jamdaeri && this.seats) {
        var sd = this.seats.jamdaeri;
        c.jamdaeri.root.position.set(sd.x, 0, sd.z);
        c.jamdaeri.root.rotation.y = sd.yaw;
        c.jamdaeri.target = { x: sd.x, z: sd.z };
        c.jamdaeri.moveSpeed = 0;
        c.jamdaeri.mode = 'sit';
        if (c.jamdaeri.mark) c.jamdaeri.mark.visible = false;
      }
      if (c.jamintern && this.seats) {
        var si = this.seats.jamintern;
        c.jamintern.root.position.set(si.x, 0, si.z);
        c.jamintern.root.rotation.y = si.yaw;
        c.jamintern.target = { x: si.x, z: si.z };
        c.jamintern.moveSpeed = 0;
        c.jamintern.mode = 'type';
      }
      return;
    }
    if (kind === 'end') {
      /* 금요일·토요일 하교 — 카메라 회전·줌아웃 + 잼전학생이 복도를 걸어 나간다 */
      this.showChar('jambujang', true);
      this.showChar('jamsajang', true);
      this.showChar('jamdaeri', true);
      var me = this.showChar('jamintern', true);
      if (c.jambujang) {
        c.jambujang.root.position.set(-1.78, 0, -2.3);
        c.jambujang.root.rotation.y = 0;
        c.jambujang.target = { x: -1.78, z: -2.3 };
        c.jambujang.moveSpeed = 0;
        c.jambujang.mode = 'cine';
        c.jambujang.scan = 0;
        c.jambujang.mark.visible = false;
      }
      if (c.jamsajang) {
        c.jamsajang.root.position.set(1.62, 0, -3.1);
        c.jamsajang.root.rotation.y = 0;
        c.jamsajang.target = { x: 1.62, z: -3.1 };
        c.jamsajang.moveSpeed = 0;
        c.jamsajang.mode = 'cine';
        if (c.jamsajang.mark) c.jamsajang.mark.visible = false;
      }
      if (c.jamdaeri) {
        c.jamdaeri.root.position.set(2.62, 0, -0.55);
        c.jamdaeri.root.rotation.y = 0;
        c.jamdaeri.target = { x: 2.62, z: -0.55 };
        c.jamdaeri.moveSpeed = 0;
        c.jamdaeri.mode = 'cine';
      }
      if (me) {
        me.root.position.set(2.3, 0, 1.9);
        me.root.rotation.y = Math.PI;
        me.target = { x: -0.6, z: -1.2 };
        me.moveSpeed = 1.9;
        me.mode = 'go';
        me.scan = 0;
      }
    }
  };

  OfficeScene.prototype.clearCine = function () {
    this.cineKind = null; this.cineT = 0; this.cineHold = null;
    this.zoom = 0; this._cineStop = 0;
    var c = this.chars;
    if (c.jamintern) { c.jamintern.visible = false; c.jamintern.root.visible = false; }
    for (var i = 0; i < (this.lamps || []).length; i++) {
      var L = this.lamps[i];
      L.emissiveIntensity = 1.5;
      setLampColor(L, 0xfff0c0);
    }
    if (this.lampFill) this.lampFill.intensity = 0.3;
    for (var lk2 in c) { if (c[lk2].label) c[lk2].label.visible = true; }
    try { if (this.renderer) this.renderer.toneMappingExposure = 1.04; } catch (e) {}
    this.setCamera(0);
  };

  /* 두 번째 선생님(잼교장선생님) 합동 감시 표시 */
  OfficeScene.prototype.markSecond = function (who, on) {
    if (!this.ok) return;
    var b = this.chars[who];
    if (!b) return;
    b.visible = true;
    b.root.visible = true;
    b.mark.visible = !!on;
    if (on) {
      b.scan = 1;
      b.mode = 'warn';
      b.target = { x: 1.42, z: -1.15 };
      b.moveSpeed = 3.4;
    }
  };

  OfficeScene.prototype.cineCamera = function (k) {
    k = Math.max(0, Math.min(1, k));
    var shots = this.cineShots;
    if (!shots || !shots.length) return;
    var n = shots.length;
    var idx = Math.min(n - 1, Math.floor(k * n));
    var s = shots[idx];
    var local = Math.max(0, Math.min(1, k * n - idx));
    var e = cEase(local);
    if (s.orbit) {
      /* 마지막 앵글: 살짝 회전하며 줌아웃 + 상승 */
      var a = s.a0 + (s.a1 - s.a0) * e;
      var r = s.r0 + (s.r1 - s.r0) * e;
      var c0 = s.center;
      var px = c0[0] + Math.sin(a) * r;
      var pz = c0[2] + Math.cos(a) * r;
      this.camera.fov = s.f0 + (s.f1 - s.f0) * e;
      this.camera.position.set(px, s.y0 + (s.y1 - s.y0) * e, pz);
      this.camera.lookAt(new THREE.Vector3(c0[0], c0[1] + 0.12 * e, c0[2]));
      this.camera.updateProjectionMatrix();
      return;
    }
    var px2 = cLerp(s.p0[0], s.p1[0], e) + Math.sin(this.t * 2.1) * 0.007;
    var py2 = cLerp(s.p0[1], s.p1[1], e) + Math.cos(this.t * 1.7) * 0.005;
    var pz2 = cLerp(s.p0[2], s.p1[2], e);
    this.camera.fov = cLerp(s.f0, s.f1, e);
    this.camera.position.set(px2, py2, pz2);
    this.camera.lookAt(new THREE.Vector3(
      cLerp(s.l0[0], s.l1[0], e),
      cLerp(s.l0[1], s.l1[1], e),
      cLerp(s.l0[2], s.l1[2], e)
    ));
    this.camera.updateProjectionMatrix();
  };

  /* 3D 캐릭터 머리 위 좌표 → 화면 비율(0~1). HUD 대사 말풍선을 붙인다. */
  OfficeScene.prototype.anchor = function (who) {
    var c = this.chars[who];
    if (!this.ok || !c || !c.root.visible) return { on: false, x: 0.5, y: 0.45 };
    var v = new THREE.Vector3();
    c.root.getWorldPosition(v);
    v.y += 2.62;
    v.project(this.camera);
    if (v.z > 1) return { on: false, x: 0.5, y: 0.45 };
    return { on: true, x: Math.max(0.14, Math.min(0.86, (v.x + 1) / 2)), y: Math.max(0.2, Math.min(0.8, (1 - v.y) / 2)) };
  };

  OfficeScene.prototype.update = function (dt) {
    var self = this;
    this.t += dt;
    // 카메라 줌
    this.zoom += (this.zoomTarget - this.zoom) * Math.min(1, dt * 6);
    this.setCamera(this.zoom);
    if (this.cineKind) {
      if (this.cineHold != null) {
        this.cineT = this.cineHold * this.cineDur;
      } else {
        /* 실제 시각 기준으로 진행 — 프레임이 느려도 컷신 길이가 늘어지지 않는다 */
        var pnow = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
        this.cineT = Math.min(this.cineDur, Math.max(0, pnow - (this.cineStartT || pnow)));
      }
      this.cineCamera(this.cineDur > 0 ? this.cineT / this.cineDur : 1);
    }
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 1.4);
      var s = this.shake * 0.11;
      this.camera.position.x += (Math.random() - 0.5) * s;
      this.camera.position.y += (Math.random() - 0.5) * s;
    }

    for (var k in this.chars) {
      var c = this.chars[k];
      if (!c.root.visible) continue;
      var dx = c.target.x - c.root.position.x;
      var dz = c.target.z - c.root.position.z;
      var d = Math.sqrt(dx * dx + dz * dz);
      var moving = d > 0.05;
      if (moving) {
        var sp = c.moveSpeed || 2.4;
        var step = Math.min(d, sp * dt);
        c.root.position.x += dx / d * step;
        c.root.position.z += dz / d * step;
        c.walk += dt * (5.2 + sp * 1.5);
        // 진행 방향으로 몸 돌리기 (카메라 쪽 = 0)
        var want = dz < -0.02 ? Math.PI : (Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : 0);
        var diff = ((want - c.root.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        c.root.rotation.y += diff * Math.min(1, dt * 9);
      } else if (c.mode !== 'go' && c.mode !== 'type' && c.mode !== 'sit') {
        c.root.rotation.y += (0 - c.root.rotation.y) * Math.min(1, dt * 5);
      }
      c.moving = moving;

      var swing = moving ? Math.sin(c.walk) * 0.72 : Math.sin(this.t * 2.1 + (k === 'jamsajang' ? 2 : 0)) * 0.05;
      c.ud.legL.rotation.x = swing;
      c.ud.legR.rotation.x = -swing;
      c.ud.armL.rotation.x = moving ? -swing * 0.85 : Math.sin(this.t * 1.7) * 0.05;
      c.ud.armR.rotation.x = moving ? swing * 0.85 : -Math.sin(this.t * 1.5) * 0.05;
      c.ud.armL.rotation.z = 0.03;
      c.ud.armR.rotation.z = -0.03;
      c.ud.model.position.y = moving ? Math.abs(Math.sin(c.walk)) * 0.035 : 0;

      // 감시: 문 앞 정지 후 좌우로 고개
      if (c.scan && !moving) {
        c.ud.head.rotation.y = Math.sin(this.t * 3.4) * 0.62;
        c.ud.head.rotation.x = 0.06;
        c.ud.torso.rotation.x = 0.04;
        c.ud.armL.rotation.x = Math.sin(this.t * 2.2) * 0.12;
        c.ud.armR.rotation.x = -Math.sin(this.t * 2.2) * 0.12;
      } else if (c.mode === 'peek' && !moving) {
        c.ud.torso.rotation.x = 0.28;
        c.ud.head.rotation.x = -0.1;
        c.ud.head.rotation.y = Math.sin(this.t * 5) * 0.18;
        c.ud.torso.position.y = 0.76 + Math.sin(this.t * 4) * 0.012;
      } else if (c.mode === 'caught' && !moving) {
        c.ud.torso.rotation.x = -0.06;
        c.ud.head.rotation.z = Math.sin(this.t * 16) * 0.1;
        c.ud.head.rotation.x = -0.12;
        c.ud.armL.rotation.x = -0.9 + Math.sin(this.t * 12) * 0.18;
        c.ud.armR.rotation.x = -0.9 + Math.cos(this.t * 12) * 0.18;
        c.ud.armL.rotation.z = -1.25 - Math.sin(this.t * 10) * 0.1;
        c.ud.armR.rotation.z = 1.25 + Math.sin(this.t * 10) * 0.1;
        c.ud.model.position.y = Math.abs(Math.sin(this.t * 8)) * 0.06;
      } else if (c.mode === 'leave' && moving) {
        // 지나가는 척하다가 뒤돌아보기
        c.ud.head.rotation.y = Math.sin(this.t * 3.2) * 1.1;
        c.ud.head.rotation.z = 0.06;
      } else if ((c.mode === 'type' || c.mode === 'sit') && !moving) {
        /* Cushion top is y=0.70. A milder knee bend keeps the shoe soles on the floor. */
        var typing = c.mode === 'type';
        c.ud.head.rotation.x = typing ? 0.24 : 0.1;
        c.ud.head.rotation.y = Math.sin(this.t * (typing ? 0.8 : 1.1)) * (typing ? 0.1 : 0.16);
        c.ud.head.rotation.z = 0;
        c.ud.torso.rotation.x = typing ? 0.06 : 0;
        c.ud.torso.position.y = 0.76;
        c.ud.armL.rotation.x = (typing ? -0.88 : -0.5) + Math.sin(this.t * (typing ? 9 : 2.1)) * (typing ? 0.13 : 0.05);
        c.ud.armR.rotation.x = (typing ? -0.88 : -0.42) + Math.cos(this.t * (typing ? 9.6 : 1.8)) * (typing ? 0.13 : 0.05);
        c.ud.armL.rotation.z = 0.2; c.ud.armR.rotation.z = -0.2;
        c.ud.legL.rotation.x = -0.4; c.ud.legR.rotation.x = -0.4;
        c.ud.model.position.y = 0.02;
      } else {
        c.ud.head.rotation.y += (0 - c.ud.head.rotation.y) * Math.min(1, dt * 5);
        c.ud.head.rotation.x += (0 - c.ud.head.rotation.x) * Math.min(1, dt * 5);
        c.ud.head.rotation.z += (0 - c.ud.head.rotation.z) * Math.min(1, dt * 5);
        c.ud.torso.rotation.x += (0 - c.ud.torso.rotation.x) * Math.min(1, dt * 5);
        c.ud.torso.position.y = 0.76;
      }

      // 잼짝꿍: 수요일엔 치킨 흔들기. 의자에 앉은 컷신에서는 앉은 자세를 유지한다.
      if (k === 'jamdaeri' && c.mode !== 'type' && c.mode !== 'sit') {
        c.ud.armR.rotation.x = -1.25 + Math.sin(this.t * 3.1) * 0.18;
        c.ud.armR.rotation.z = 0.32;
        c.ud.armL.rotation.x = -0.35 + Math.sin(this.t * 2.6 + 1) * 0.12;
        c.ud.head.rotation.y = Math.sin(this.t * 1.3) * 0.28;
        c.ud.legL.rotation.x = 0; c.ud.legR.rotation.x = 0;
        c.ud.model.position.y = Math.sin(this.t * 2.4) * 0.02;
        if (c.chicken) {
          c.chicken.visible = (this.stage === 'chart');
          c.chicken.rotation.z = Math.sin(this.t * 5) * 0.4;
        }
      }
      // 경고 마크 통통
      if (c.mark.visible) {
        c.mark.position.y = 2.12 + Math.sin(this.t * 8) * 0.05;
      }
    }

    /* ---- 선생님 접근 긴장 조명: 기존 감시 상태(mode)에 연동 ----
       warn/peek/rush/sneak/caught일수록 형광등이 차갑게 어두워지고 가끔 깜빡이며,
       안개가 좁아지고 태블릿 빛만 상대적으로 도드라진다. 컷신 중에는 건너뛴다. */
    if (!this.cineKind) {
      var bz2 = this.chars[this.checker];
      var tTarget = 0;
      if (bz2 && bz2.root.visible && this.mode === 'play') {
        if (bz2.mode === 'warn') tTarget = 0.55;
        else if (bz2.mode === 'peek' || bz2.mode === 'rush') tTarget = 0.85;
        else if (bz2.mode === 'sneak') tTarget = bz2.mark.visible ? 0.9 : 0.45;
        else if (bz2.mode === 'near') tTarget = 0.4;
        /* 가까울수록 더 긴장 */
        var bd = Math.sqrt(Math.pow(bz2.root.position.x - 0.4, 2) + Math.pow(bz2.root.position.z - 1.2, 2));
        if (tTarget > 0) tTarget = Math.min(1, tTarget + Math.max(0, (4.5 - bd)) * 0.07);
      }
      if (this.mode === 'caught') tTarget = 1;
      this.tension = (this.tension || 0) + (tTarget - (this.tension || 0)) * Math.min(1, dt * 3.2);
      var tn = this.tension;
      var flick = tn > 0.55 && Math.sin(this.t * 47) > 0.93 ? 0.55 : 1;
      for (var tli = 0; tli < (this.lamps || []).length; tli++) {
        var TL = this.lamps[tli];
        TL.emissiveIntensity = 1.5 * (1 - tn * 0.42) * flick;
        setLampHSL(TL, 0.105 - tn * 0.045, 0.62 - tn * 0.3, 0.72 - tn * 0.1);
      }
      if (this.lampFill) this.lampFill.intensity = 0.3 * (1 - tn * 0.42) * flick;
      for (var tgi = 0; tgi < (this.lampGlows || []).length; tgi++) {
        this.lampGlows[tgi].material.opacity = 0.34 * (1 - tn * 0.5) * flick;
      }
      for (var tpi = 0; tpi < (this.pools || []).length; tpi++) {
        this.pools[tpi].mesh.material.opacity = this.pools[tpi].base * (1 - tn * 0.38) * flick;
      }
      if (this.hemi) this.hemi.intensity = 0.5 * (1 - tn * 0.35);
      if (this.amb) this.amb.intensity = 0.22 * (1 - tn * 0.3);
      if (this.dir) this.dir.intensity = 0.82 * (1 - tn * 0.3);
      if (this.scene.fog) { this.scene.fog.near = 8 - tn * 2.6; this.scene.fog.far = 20 - tn * 5; }
      if (this.renderer) this.renderer.toneMappingExposure = 1.04 - tn * 0.13;
      if (this.winGlow) this.winGlow.material.opacity = 0.3 * (1 - tn * 0.4);
    }
    /* 태블릿 빛 깜빡임(화면 내용 바뀌는 느낌) — 아래 monGlows 가산 스프라이트가 대신한다 */
    for (var mgi = 0; mgi < (this.monGlows || []).length; mgi++) {
      this.monGlows[mgi].material.opacity = 0.2 + Math.sin(this.t * 7.1 + mgi * 1.7) * 0.045 + (this.tension || 0) * 0.06;
    }

    /* ---- 컷신 연출: 고개 돌리기 · 조명 변화 · 파티클 ---- */
    if (this.cineKind) {
      var p = Math.min(1, this.cineT / Math.max(0.001, this.cineDur));
      var bj = this.chars.jambujang;
      if (this.cineKind === 'intro') {
        if (bj && bj.root.visible) {
          if (p >= 0.28 && !this._cineStop) {
            this._cineStop = 1;
            bj.target = { x: bj.root.position.x, z: bj.root.position.z };
            bj.moveSpeed = 0;
          }
          if (p > 0.58 && this._cineStop === 1) {
            this._cineStop = 2;
            bj.target = { x: -0.5, z: -1.35 };
            bj.moveSpeed = 1.55;
          }
          if (p >= 0.28 && p <= 0.6) {
            bj.ud.head.rotation.y = Math.sin(this.t * 2.6) * 0.72;
            bj.ud.head.rotation.x = 0.06;
          }
        }
        var jd = this.chars.jamdaeri;
        if (jd && jd.root.visible && p > 0.3) jd.ud.head.rotation.y = Math.sin(this.t * 1.5) * 0.5;
      } else if (this.cineKind === 'end') {
        /* 하교 연출: 형광등이 밝아지고 따뜻해지며, 파티클이 터진다 */
        for (var li = 0; li < (this.lamps || []).length; li++) {
          var L = this.lamps[li];
          L.emissiveIntensity = 1.5 + p * 2.55;
          setLampHSL(L, 0.105, 0.62, 0.58 + p * 0.1);
        }
        if (this.lampFill) this.lampFill.intensity = 0.3 + p * 0.51;
        this.confettiT = (this.confettiT || 0) - dt;
        if (this.confettiT <= 0) {
          this.confettiT = 0.16;
          var me2 = this.chars.jamintern;
          if (me2 && me2.root.visible) {
            var cols2 = [0xffd24a, 0xff6b8a, 0x8fd0ff, 0x8bf0b8];
            this.burst.spawn(me2.root.position.x, 1.5 + Math.random() * 0.95, me2.root.position.z, cols2[(Math.random() * cols2.length) | 0], 7, { size: 0.075, speed: 1.9, life: 0.95 });
          }
        }
        if (bj && bj.root.visible) bj.ud.head.rotation.y = Math.sin(this.t * 1.2) * 0.35;
      }
    }
    /* 시선 부채꼴: 경고 중인 선생님 발밑에 표시 */
    if (this.gazeMesh) {
      var bz = this.chars[this.checker];
      var show = bz && bz.root.visible &&
        (bz.mode === 'warn' || bz.mode === 'peek' || bz.mode === 'rush' || bz.mode === 'sneak' || bz.mode === 'caught');
      this.gazeMesh.visible = !!show;
      if (show) {
        this.gazeMesh.position.x += (bz.root.position.x - this.gazeMesh.position.x) * Math.min(1, dt * 12);
        this.gazeMesh.position.z += (bz.root.position.z - this.gazeMesh.position.z) * Math.min(1, dt * 12);
        var pulse = 0.2 + 0.12 * (0.5 + 0.5 * Math.sin(this.t * 5));
        if (this.gazeMesh.material) this.gazeMesh.material.opacity = pulse;
      }
    }

    /* 연출 카메라: 경보·발각·하교 순간의 푸시/풀백 */
    if (this.dramaKind) {
      this.dramaT += dt;
      var dp = this.dramaT / (this.dramaDur || 1);
      if (dp >= 1) { this.dramaKind = null; }
      else {
        var e = Math.sin(Math.min(1, dp) * Math.PI);
        var dc = this.camera;
        if (this.dramaKind === 'crisis' || this.dramaKind === 'hush') {
          dc.position.z -= 0.55 * e;
          dc.position.y += 0.05 * e;
        } else if (this.dramaKind === 'caught') {
          dc.position.z += 0.55 * e;
          dc.position.x += Math.sin(dp * 22) * 0.045 * e;
          dc.fov += 5 * e;
        } else if (this.dramaKind === 'clear') {
          dc.fov -= 7 * e;
          dc.position.y += 0.2 * e;
          dc.position.z -= 0.3 * e;
        } else {
          dc.position.z += 0.16 * e;
        }
        dc.updateProjectionMatrix();
      }
    }
    this.burst.update(dt);
  };

  OfficeScene.prototype.frame = function (dt) {
    if (!this.ok || this.active === false) return;
    this.frames = (this.frames || 0) + 1;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  };

  OfficeScene.prototype.snapshot = function (pose) {
    if (!this.ok) return '';
    try {
      if (pose === 'hero') {
        var b = this.chars.jambujang;
        b.visible = true; b.root.visible = true;
        b.root.position.set(-0.42, 0, -0.92);
        b.root.rotation.y = 0;
        b.mark.visible = true;
        b.scan = 1;
        this.zoom = 0.22; this.setCamera(0.22);
        this.frame(0.016);
        this.renderer.render(this.scene, this.camera);
        var url = this.canvas.toDataURL('image/png');
        b.visible = false; b.root.visible = false; b.mark.visible = false;
        this.zoom = 0; this.setCamera(0);
        return url;
      }
      this.renderer.render(this.scene, this.camera);
      return this.canvas.toDataURL('image/png');
    } catch (e) { return ''; }
  };

  OfficeScene.prototype.setActive = function (on) { this.active = !!on; };

  /* 컷신 정지화면(고해상도) — 인트로·엔딩 오버레이 배경으로 쓴다 */
  OfficeScene.prototype.cineShot = function (kind) {
    if (!this.ok) return '';
    try {
      var portrait = (window.innerHeight || 0) >= (window.innerWidth || 0);
      var cw = portrait ? 780 : 980, ch = portrait ? 975 : 552;
      this.renderer.setSize(cw, ch, false);
      this.camera.aspect = cw / ch;
      this.camera.updateProjectionMatrix();
      if (kind === 'intro') {
        this.setCine('intro', 2);
        this.cineT = 1.0;
        this.cineCamera(0.52);
      } else if (kind === 'boss') {
        this.setCine('end', 2);
        if (this.chars.jambujang) { this.chars.jambujang.mark.visible = true; this.chars.jambujang.scan = 1; }
        if (this.chars.jamsajang) { this.chars.jamsajang.mark.visible = true; this.chars.jamsajang.scan = 1; }
        this.cineT = 0.9;
        this.cineCamera(0.16);
      } else {
        this.setCine('end', 2);
        var me = this.chars.jamintern;
        if (me) {
          me.root.position.set(0.55, 0, 2.35);
          me.root.rotation.y = 0;
          me.target = { x: 0.55, z: 2.35 };
          me.mode = 'go';
          me.ud.legL.rotation.x = 0.5;
          me.ud.legR.rotation.x = -0.4;
          me.ud.armL.rotation.x = -0.35;
          me.ud.armR.rotation.x = 0.35;
          me.ud.model.position.y = 0.03;
        }
        this.cineT = 2;
        this.cineCamera(1);
      }
      this.renderer.render(this.scene, this.camera);
      var url = this.canvas.toDataURL('image/png');
      this.resize();
      this.camera.aspect = (this.host.clientWidth || 1) / (this.host.clientHeight || 1);
      this.camera.updateProjectionMatrix();
      return url;
    } catch (e) {
      try { this.resize(); } catch (e2) {}
      return '';
    }
  };

  /* =========================================================
     태블릿 안 3D 미니게임
     ========================================================= */
  function MiniScene(host) {
    this.host = host;
    this.ok = false;
    this.kind = 'jump';
    this.active = true;
    this.t = 0;
    this.ev = [];
    this.intensity = 0.45;
    this.shake = 0;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { try { this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false }); } catch (e2) { return; } }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.ACESFilmicToneMapping) { this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.02; }
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'gl-canvas';
    host.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.4, 80);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.burst = new VX.Burst(this.scene);

    this.hemi = new THREE.HemisphereLight(0xcfe4ff, 0x2a2a30, 0.28);
    this.scene.add(this.hemi);
    var dir = new THREE.DirectionalLight(0xfff3dd, 0.95);
    dir.position.set(3, 6, 5);
    dir.castShadow = true;
    dir.shadow.mapSize.set(512, 512);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 20;
    dir.shadow.camera.left = -5;
    dir.shadow.camera.right = 5;
    dir.shadow.camera.top = 5;
    dir.shadow.camera.bottom = -3;
    dir.shadow.bias = -0.0015;
    this.scene.add(dir);
    this.dir = dir;

    this.ok = true;
    this.buildStage('jump');
    this.resize();
    var self = this;
    this._resize = function () { self.resize(); };
    window.addEventListener('resize', this._resize);
    window.addEventListener('orientationchange', this._resize);
    if (window.ResizeObserver) {
      try { this._ro = new ResizeObserver(this._resize); this._ro.observe(host); } catch (e) {}
    }
  }

  MiniScene.prototype.resize = function () {
    if (!this.ok) return;
    var w = this.host.clientWidth || 1, h = this.host.clientHeight || 1;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    if (this.kind === 'chart') this.camera.fov = this.chartFov();
    this.camera.updateProjectionMatrix();
  };

  MiniScene.prototype.clear = function () {
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.parts = {};
    this.state = {};
  };

  /* 미니게임 → 게임 로직 이벤트 큐 */
  MiniScene.prototype.emit = function (e) {
    if (!e) return;
    if (this.ev.length > 60) this.ev.shift();
    this.ev.push(e);
  };
  MiniScene.prototype.poll = function () {
    var e = this.ev;
    this.ev = [];
    return e;
  }; 

  MiniScene.prototype.setActive = function (on) { this.active = !!on; };

  /* 원작 포인트 조명 자리를 대신하는 가산 발광 스프라이트(빛 번짐) */
  MiniScene.prototype.addGlow = function (color, x, y, z, sx, sy) {
    if (!this._glowTex) {
      this._glowTex = VX.canvasTex(128, 128, function (g, w, h) {
        var rg = g.createRadialGradient(64, 64, 2, 64, 64, 62);
        rg.addColorStop(0, 'rgba(255,255,255,1)');
        rg.addColorStop(0.45, 'rgba(255,255,255,.42)');
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.fillRect(0, 0, w, h);
      });
    }
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._glowTex, color: color, transparent: true, opacity: 0.33, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(sx || 2.6, sy || 2.6, 1);
    sp.position.set(x, y, z);
    sp.renderOrder = 3;
    this.root.add(sp);
    return sp;
  };

  MiniScene.prototype.frame = function (dt) {
    if (!this.ok || !this.active) return;
    this.t += dt;
    if (this.kind === 'jump') this.updateJump(dt);
    else if (this.kind === 'chart') this.updateChart(dt);
    else if (this.kind === 'chat') this.updateChat(dt);
    else if (this.kind === 'video') this.updateVideo(dt);
    else if (this.kind === 'nap') this.updateNap(dt);
    else if (this.kind === 'snack') this.updateSnack(dt);
    else if (this.kind === 'fish') this.updateFish(dt);
    else if (this.kind === 'toon') this.updateToon(dt);
    else this.updateShop(dt);
    this.burst.update(dt);
    var bx = this.camera.position.x, by = this.camera.position.y;
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 1.7);
      this.camera.position.x = bx + (Math.random() - 0.5) * this.shake * 0.34;
      this.camera.position.y = by + (Math.random() - 0.5) * this.shake * 0.26;
    }
    this.renderer.render(this.scene, this.camera);
    this.camera.position.x = bx;
    this.camera.position.y = by;
  };

  MiniScene.prototype.buildStage = function (kind) {
    this.kind = kind;
    this.clear();
    this.ev = [];
    this.shake = 0;
    this.anim = null;
    this.hemi.intensity = (kind === 'shop' || kind === 'chat') ? 0.3 : kind === 'chart' ? 0.22 : kind === 'video' ? 0.26 : kind === 'fish' ? 0.5 : kind === 'toon' ? 0.55 : 0.3;
    this.dir.intensity = (kind === 'shop' || kind === 'chat') ? 1.0 : kind === 'chart' ? 0.9 : kind === 'video' ? 0.85 : 0.95;
    if (kind === 'jump') this.buildJump();
    else if (kind === 'chart') this.buildChart();
    else if (kind === 'chat') this.buildChat();
    else if (kind === 'video') this.buildVideo();
    else if (kind === 'nap') this.buildNap();
    else if (kind === 'snack') this.buildSnack();
    else if (kind === 'fish') this.buildFish();
    else if (kind === 'toon') this.buildToon();
    else this.buildShop();
  };

  /* ---------- 몰래 낮잠: 숨결 리듬에 맞춰 탭(박자 판정은 게임 로직이 하고 여기선 연출만) ---------- */
  MiniScene.prototype.buildNap = function () {
    this.scene.background = new THREE.Color(0x101830);
    this.scene.fog = new THREE.Fog(0x101830, 9, 22);
    this.camera.fov = 42;
    this.camera.position.set(3.1, 2.05, 1.9);
    this.camera.lookAt(-0.1, 0.95, -0.15);
    this.camera.updateProjectionMatrix();
    this.camX = 3.1; this.camY = 2.05; this.camZ = 1.9;
    this.dir.position.set(-2, 5, 3);

    var R = this.root;
    // 바닥·벽·창밖 밤하늘
    VX.box(R, 10, 0.2, 8, 0x2a2f45, 0, -0.1, -1, { cast: false, tex: 'wood', tr: [5, 4] });
    VX.box(R, 10, 6, 0.2, 0x1b2236, 0, 2.9, -3.2, { cast: false, tex: 'plaster', tr: [4, 2.4] });
    VX.box(R, 2.6, 1.6, 0.06, 0x0b1430, -1.6, 2.4, -3.06, { emissive: 0x1a2c5a, emissiveIntensity: 0.5, cast: false });
    for (var i = 0; i < 9; i++) {
      VX.box(R, 0.05, 0.05, 0.02, 0xfff4c8, -2.7 + Math.random() * 2.2, 1.8 + Math.random() * 1.2, -3.0, { emissive: 0xfff0b0, emissiveIntensity: 1.3, cast: false });
    }
    // 책상·태블릿·의자
    VX.box(R, 2.2, 0.1, 1.2, 0x7a5a3e, 0, 0.82, -0.5, { tex: 'wood', tr: [2, 1] });
    VX.box(R, 0.1, 0.8, 0.1, 0x4a3a2a, -1.0, 0.4, -0.05);
    VX.box(R, 0.1, 0.8, 0.1, 0x4a3a2a, 1.0, 0.4, -0.05);
    VX.box(R, 0.1, 0.8, 0.1, 0x4a3a2a, -1.0, 0.4, -0.95);
    VX.box(R, 0.1, 0.8, 0.1, 0x4a3a2a, 1.0, 0.4, -0.95);
    VX.box(R, 0.9, 0.6, 0.06, 0x111620, 0.45, 1.25, -0.95);
    var screen = VX.box(R, 0.82, 0.52, 0.02, 0x2a5aa0, 0.45, 1.25, -0.91, { emissive: 0x3a78d0, emissiveIntensity: 0.55, cast: false });
    screen.material = screen.material.clone();
    this.napScreen = screen;
    VX.box(R, 0.12, 0.2, 0.12, 0x111620, 0.45, 0.95, -0.95);
    VX.box(R, 0.7, 0.08, 0.7, 0x2b3448, 0, 0.62, 0.48);
    VX.box(R, 0.08, 0.6, 0.08, 0x1b2232, 0, 0.3, 0.48);
    // 베개(책상 위)
    VX.box(R, 0.62, 0.14, 0.42, 0xe8ecf6, -0.05, 0.94, -0.28, { rough: 0.9 });
    // 엎드려 자는 잼전학생
    var p = VX.humanoid({ suit: 0x3f6fd8, shirt: 0xdfe9ff, shoe: 0x191a20, tie: false, hair: 0x2a231d, scale: 0.78, badge: 0x8fd0ff, pat: 1 });
    p.position.set(-0.05, 0.2, 0.4);
    p.rotation.y = Math.PI;
    R.add(p);
    var ud = p.userData;
    ud.legL.rotation.x = -1.45;
    ud.legR.rotation.x = -1.45;
    ud.torso.rotation.x = 1.05;
    ud.head.rotation.x = 0.3;
    ud.armL.rotation.x = -1.0; ud.armL.rotation.z = -0.25;
    ud.armR.rotation.x = -1.0; ud.armR.rotation.z = 0.25;
    this.sleeper = p;
    // 머리 위 숨결 고리(박자에 맞춰 커졌다 작아짐)
    this.zs = [];
    this.napPulse = 0;
    this.napSnore = 0;
    /* 스탠드 조명 자리 — 따뜻한 가산 발광 스프라이트(포인트 조명 0) */
    var lampSp = this.addGlow(0xffc98a, -0.8, 1.6, 0.2, 2.8, 2.8);
    lampSp.material.opacity = 0.33;
    this.napLamp = lampSp.material;
    this.state = { perfect: 0, good: 0, snore: 0 };
  };

  MiniScene.prototype.updateNap = function (dt) {
    if (!this.sleeper) return;
    var ud = this.sleeper.userData;
    // 느린 숨결: 등이 오르내립니다.
    var br = Math.sin(this.t * 2.4) * 0.04;
    ud.torso.rotation.x = 1.05 + br;
    ud.head.rotation.z = Math.sin(this.t * 1.2) * 0.04;
    if (this.napPulse > 0) this.napPulse = Math.max(0, this.napPulse - dt * 2.5);
    if (this.napSnore > 0) {
      this.napSnore = Math.max(0, this.napSnore - dt * 1.6);
      ud.head.rotation.x = 0.3 + Math.sin(this.t * 40) * 0.08 * this.napSnore;
    } else ud.head.rotation.x = 0.3;
    if (this.napLamp) this.napLamp.opacity = (0.6 + this.napPulse * 0.5) * 0.55;
    if (this.napScreen && this.napScreen.material) this.napScreen.material.emissiveIntensity = 0.55 + this.napSnore * 0.8;
    for (var i = this.zs.length - 1; i >= 0; i--) {
      var z = this.zs[i];
      z.userData.life -= dt;
      z.position.y += dt * 0.55;
      z.position.x += Math.sin(this.t * 3 + i) * dt * 0.15;
      z.material.opacity = Math.max(0, Math.min(1, z.userData.life / 0.6));
      if (z.userData.life <= 0) { this.root.remove(z); this.zs.splice(i, 1); }
    }
  };

  /* 판정(perfect/good/snore)을 받아 Z 가 피어오르거나 코골이로 들썩입니다. */
  MiniScene.prototype.napHit = function (q) {
    if (!this.sleeper) return;
    var hx = -0.15, hy = 1.35, hz = -0.15;
    if (q === 'snore') {
      var s = VX.label('드르렁!', '#ff7a7a', { w: 1.0 });
      s.position.set(hx + 0.3, hy + 0.3, hz);
      s.userData.life = 1.1;
      this.root.add(s);
      this.zs.push(s);
      this.napSnore = 1;
      this.shake = 0.3;
      this.burst.spawn(hx, hy, hz, 0xff7a7a, 8, { size: 0.06, speed: 1.8, life: 0.45 });
      this.state.snore++;
      return;
    }
    var big = q === 'perfect';
    var z = VX.label(big ? 'Z z z' : 'z', big ? '#bfe3ff' : '#8fb8e8', { w: big ? 0.9 : 0.5, bg: 'rgba(8,12,20,0)' });
    z.position.set(hx + Math.random() * 0.2, hy, hz);
    z.userData.life = big ? 1.5 : 1.1;
    this.root.add(z);
    this.zs.push(z);
    this.napPulse = big ? 1 : 0.6;
    this.burst.spawn(hx, hy + 0.1, hz, big ? 0xbfe3ff : 0x8fb8e8, big ? 14 : 7, { size: 0.06, speed: big ? 1.8 : 1.2, life: 0.6 });
    this.state[big ? 'perfect' : 'good']++;
  };

  /* ---------- 몰래 간식: 컨베이어로 지나가는 간식을 집기 존에서 탭(숙제장·선생님 물컵은 집으면 안 됨) ---------- */
  var SNACK_ZONE = 0.42;
  MiniScene.prototype.buildSnack = function () {
    this.scene.background = new THREE.Color(0x2a1d16);
    this.scene.fog = new THREE.Fog(0x2a1d16, 10, 24);
    this.camera.fov = 44;
    this.camera.position.set(0, 2.5, 4.4);
    this.camera.lookAt(0, 0.7, -0.3);
    this.camera.updateProjectionMatrix();
    this.camX = 0; this.camY = 2.5; this.camZ = 4.4;
    this.dir.position.set(1.5, 6, 4);

    var R = this.root;
    VX.box(R, 12, 6, 0.2, 0x3a2a20, 0, 2.6, -2.6, { cast: false, tex: 'plaster', tr: [5, 2.4] });
    VX.box(R, 7.2, 0.5, 1.6, 0x5a4230, 0, 0.0, -0.3, { tex: 'wood', tr: [4, 1] });
    // 벨트
    VX.box(R, 7.0, 0.08, 0.9, 0x2b2b30, 0, 0.29, -0.3, { cast: false });
    this.belt = [];
    for (var i = 0; i < 18; i++) {
      this.belt.push(VX.box(R, 0.06, 0.012, 0.86, 0x4a4a52, -3.4 + i * 0.4, 0.336, -0.3, { cast: false }));
    }
    // 집기 존(바닥 빛 + 표지)
    this.zone = VX.box(R, SNACK_ZONE * 2, 0.012, 0.92, 0xffd24a, 0, 0.345, -0.3, { emissive: 0xffb200, emissiveIntensity: 0.55, cast: false });
    this.zone.material = this.zone.material.clone();
    this.zone.material.transparent = true;
    this.zone.material.opacity = 0.55;
    var tag = VX.label('여기서 집기!', '#ffd24a', { w: 1.2 });
    tag.position.set(0, 2.05, -0.6);
    R.add(tag);
    // 집게(젓가락)
    var chop = new THREE.Group();
    chop.position.set(0.05, 1.6, -0.1);
    VX.box(chop, 0.05, 1.0, 0.05, 0xd8b07a, -0.06, 0, 0);
    VX.box(chop, 0.05, 1.0, 0.05, 0xd8b07a, 0.06, 0, 0);
    chop.rotation.z = 0.12;
    R.add(chop);
    this.chop = chop;
    this.chopT = 0;
    this.snacks = [];
    this.snackSpawn = 0.4;
    this.snackSpeed = 1.35 + (this.intensity || 0.4) * 0.6;
    this.state = { eaten: 0, bad: 0, miss: 0 };
  };

  var SNACK_KINDS = [
    { k: 'kimbap', good: true }, { k: 'cookie', good: true }, { k: 'jelly', good: true },
    { k: 'onigiri', good: true }, { k: 'paper', good: false }, { k: 'mug', good: false }
  ];
  MiniScene.prototype.addSnack = function () {
    var R = this.root;
    var pickK = Math.random() < 0.28 ? SNACK_KINDS[4 + (Math.random() < 0.55 ? 0 : 1)] : SNACK_KINDS[Math.floor(Math.random() * 4)];
    var g = new THREE.Group();
    g.position.set(-3.6, 0.36, -0.3);
    if (pickK.k === 'kimbap') {
      VX.box(g, 0.34, 0.3, 0.3, 0x1c2a1c, 0, 0.15, 0);
      VX.box(g, 0.36, 0.2, 0.2, 0xf4f1e8, 0, 0.15, 0, { cast: false });
      VX.box(g, 0.37, 0.08, 0.08, 0xf2a03a, 0, 0.15, 0, { cast: false });
    } else if (pickK.k === 'cookie') {
      VX.box(g, 0.4, 0.08, 0.4, 0xb9773a, 0, 0.04, 0);
      VX.box(g, 0.07, 0.03, 0.07, 0x4a2a14, -0.08, 0.1, 0.05, { cast: false });
      VX.box(g, 0.07, 0.03, 0.07, 0x4a2a14, 0.1, 0.1, -0.06, { cast: false });
    } else if (pickK.k === 'jelly') {
      VX.box(g, 0.16, 0.16, 0.16, 0xff5c7a, -0.1, 0.08, 0, { emissive: 0x6a1020, emissiveIntensity: 0.3 });
      VX.box(g, 0.16, 0.16, 0.16, 0x5ad07a, 0.1, 0.08, 0.04, { emissive: 0x104a20, emissiveIntensity: 0.3 });
      VX.box(g, 0.16, 0.16, 0.16, 0xffd24a, 0, 0.22, 0, { emissive: 0x6a4a00, emissiveIntensity: 0.3 });
    } else if (pickK.k === 'onigiri') {
      VX.box(g, 0.34, 0.26, 0.2, 0xf6f4ee, 0, 0.13, 0);
      VX.box(g, 0.22, 0.1, 0.21, 0xf6f4ee, 0, 0.3, 0);
      VX.box(g, 0.16, 0.18, 0.22, 0x1c2a1c, 0, 0.09, 0, { cast: false });
    } else if (pickK.k === 'paper') {
      VX.box(g, 0.42, 0.14, 0.32, 0xf2f2f2, 0, 0.07, 0, { rough: 0.9 });
      VX.box(g, 0.12, 0.02, 0.12, 0xd92340, 0.1, 0.15, 0.05, { cast: false, emissive: 0x6a0010, emissiveIntensity: 0.4 });
      var pl = VX.label('숙제', '#ff7a7a', { w: 0.42 });
      pl.position.set(0, 0.42, 0);
      g.add(pl);
    } else {
      VX.box(g, 0.24, 0.3, 0.24, 0x2f4a7a, 0, 0.15, 0);
      VX.box(g, 0.06, 0.16, 0.1, 0x2f4a7a, 0.16, 0.16, 0);
      var ml = VX.label('선생님 물컵', '#ff7a7a', { w: 0.62 });
      ml.position.set(0, 0.52, 0);
      g.add(ml);
    }
    g.userData.good = pickK.good;
    g.userData.k = pickK.k;
    R.add(g);
    this.snacks.push(g);
  };

  MiniScene.prototype.updateSnack = function (dt) {
    if (!this.belt) return;
    var v = this.snackSpeed;
    for (var i = 0; i < this.belt.length; i++) {
      var b = this.belt[i];
      b.position.x += v * dt;
      if (b.position.x > 3.6) b.position.x -= 7.2;
    }
    this.snackSpawn -= dt;
    if (this.snackSpawn <= 0) {
      this.addSnack();
      this.snackSpawn = 0.7 + Math.random() * 0.55;
    }
    for (var j = this.snacks.length - 1; j >= 0; j--) {
      var s = this.snacks[j];
      if (s.userData.picked) {
        s.userData.picked -= dt;
        s.position.y += dt * 2.6;
        s.scale.multiplyScalar(1 - dt * 2.2);
        if (s.userData.picked <= 0) { this.root.remove(s); this.snacks.splice(j, 1); }
        continue;
      }
      s.position.x += v * dt;
      s.rotation.y = Math.sin(this.t * 2 + j) * 0.12;
      if (s.position.x > 3.7) { this.root.remove(s); this.snacks.splice(j, 1); }
    }
    // 집게: 탭하면 내려왔다 올라갑니다.
    if (this.chopT > 0) {
      this.chopT = Math.max(0, this.chopT - dt);
      var k = 1 - this.chopT / 0.28;
      this.chop.position.y = 1.6 - Math.sin(k * Math.PI) * 0.95;
    } else this.chop.position.y = 1.6 + Math.sin(this.t * 2) * 0.03;
    if (this.zone) this.zone.material.opacity = 0.45 + Math.sin(this.t * 5) * 0.1;
  };

  /* 탭: 집기 존 안에서 가운데에 가장 가까운 것을 집습니다. */
  MiniScene.prototype.tapSnack = function () {
    if (!this.snacks) return { act: 'none' };
    if (this.chopT > 0.12) return { act: 'busy' };
    this.chopT = 0.28;
    var best = null, bd = 9;
    for (var i = 0; i < this.snacks.length; i++) {
      var s = this.snacks[i];
      if (s.userData.picked) continue;
      var d = Math.abs(s.position.x);
      if (d < SNACK_ZONE + 0.08 && d < bd) { bd = d; best = s; }
    }
    if (!best) {
      this.emit({ k: 'snackMiss' });
      return { act: 'miss' };
    }
    var p = best.position;
    if (best.userData.good) {
      best.userData.picked = 0.4;
      var perfect = bd < 0.14;
      this.burst.spawn(p.x, p.y + 0.2, p.z, perfect ? 0xffd24a : 0xffe7b0, perfect ? 16 : 9, { size: 0.07, speed: perfect ? 2.6 : 1.8, life: 0.55 });
      if (perfect) this.shake = 0.18;
      this.state.eaten++;
      this.emit({ k: perfect ? 'snackPerfect' : 'snackGood', what: best.userData.k });
      return { act: perfect ? 'perfect' : 'good' };
    }
    best.userData.picked = 0.4;
    this.burst.spawn(p.x, p.y + 0.2, p.z, 0xff5c66, 10, { size: 0.07, speed: 2.2, life: 0.5 });
    this.shake = 0.32;
    this.state.bad++;
    this.emit({ k: 'snackBad', what: best.userData.k });
    return { act: 'bad' };
  };



  /* ---------- 몰래 낚시: 찌가 쑥 들어가는 순간(입질) 탭해서 낚아채기 ---------- */
  /* 기다림 → (가짜 입질: 찌가 살짝 까딱) → 진짜 입질: 찌가 쑥! 이때 탭. 빨간 '숙제' 봉투가 걸리면 탭하지 말 것. */
  MiniScene.prototype.buildFish = function () {
    this.scene.background = new THREE.Color(0x8ec8e8);
    this.scene.fog = new THREE.Fog(0x8ec8e8, 9, 22);
    this.camera.fov = 44;
    this.camera.position.set(0, 2.3, 4.6);
    this.camera.lookAt(0, 0.5, -0.8);
    this.camera.updateProjectionMatrix();
    this.camX = 0; this.camY = 2.3; this.camZ = 4.6;
    this.dir.position.set(-2, 6, 3);
    var R = this.root;
    // 먼 산·나무, 호수, 선착장
    VX.box(R, 14, 2.2, 0.3, 0x5c8f5a, 0, 1.0, -6, { cast: false });
    VX.box(R, 9, 3.2, 0.3, 0x4c7a4c, -3, 1.4, -6.4, { cast: false });
    for (var t = 0; t < 7; t++) {
      var tx = -5 + t * 1.7, tz = -4.6 - (t % 2) * 0.5;
      VX.box(R, 0.18, 0.7, 0.18, 0x6a4a2a, tx, 0.35, tz, { cast: false });
      VX.box(R, 0.7, 0.8, 0.7, 0x3e7a3a, tx, 1.0, tz, { cast: false });
    }
    this.water = VX.box(R, 14, 0.1, 9, 0x2f7fb0, 0, 0, -1.6, { cast: false, emissive: 0x0c3050, emissiveIntensity: 0.35 });
    this.water.material = this.water.material.clone();
    VX.box(R, 2.2, 0.16, 1.4, 0x8a6a46, 1.6, 0.18, 2.4, { tex: 'wood', tr: [2, 1] });
    for (var w = 0; w < 4; w++) VX.box(R, 0.14, 0.6, 0.14, 0x5a4430, 0.7 + (w % 2) * 1.8, -0.1, 1.85 + Math.floor(w / 2) * 1.1, { cast: false });
    // 물결 반짝이
    this.glints = [];
    for (var g = 0; g < 14; g++) {
      var gl = VX.box(R, 0.3, 0.012, 0.04, 0xe8f6ff, -5 + Math.random() * 10, 0.06, -5 + Math.random() * 5.5, { cast: false, emissive: 0xffffff, emissiveIntensity: 0.6 });
      gl.material = gl.material.clone();
      gl.material.transparent = true;
      this.glints.push(gl);
    }
    // 낚싯대(오른쪽 아래에서 앞으로)와 줄
    var rod = new THREE.Group();
    rod.position.set(1.7, 0.55, 2.3);
    VX.box(rod, 0.07, 0.07, 2.4, 0x2a2a30, 0, 0, -1.2);
    VX.box(rod, 0.14, 0.14, 0.3, 0xd8b07a, 0, 0, 0.05);
    rod.rotation.x = 0.42;
    rod.rotation.y = 0.3;
    R.add(rod);
    this.rod = rod;
    this.rodTip = new THREE.Object3D();
    this.rodTip.position.set(0, 0, -2.4);
    rod.add(this.rodTip);
    // 찌(빨강/흰)
    var bob = new THREE.Group();
    VX.box(bob, 0.16, 0.12, 0.16, 0xf4f4f4, 0, 0.0, 0);
    VX.box(bob, 0.16, 0.14, 0.16, 0xe8343c, 0, 0.13, 0, { emissive: 0x5a0008, emissiveIntensity: 0.3 });
    VX.box(bob, 0.04, 0.16, 0.04, 0xf4f4f4, 0, 0.28, 0);
    bob.position.set(0.1, 0.06, -0.9);
    R.add(bob);
    this.bob = bob;
    var lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xf4f4f4 }));
    R.add(this.line);
    // 물속 그림자(다가오는 물고기 / 숙제 봉투)
    this.shadow = VX.box(R, 0.5, 0.012, 0.22, 0x0e2a40, 0, 0.065, -0.9, { cast: false });
    this.shadow.material = this.shadow.material.clone();
    this.shadow.material.transparent = true;
    this.shadow.material.opacity = 0;
    var tag = VX.label('찌가 쑥! → 탭', '#ffffff', { w: 1.4 });
    tag.position.set(-0.6, 1.5, -3.2);
    R.add(tag);
    this.paperTag = VX.label('숙제 봉투! 참아!', '#ff7a7a', { w: 1.6 });
    this.paperTag.position.set(0.1, 0.9, -0.9);
    this.paperTag.visible = false;
    R.add(this.paperTag);
    this.catchG = null;
    this.fish = { st: 'wait', t: 1.2 + Math.random() * 1.2, what: 'fish', twitch: 0 };
    this.state = { caught: 0, bad: 0, lost: 0 };
  };

  MiniScene.prototype.fishWindow = function () { return 0.62 - (this.intensity || 0.4) * 0.22; };

  MiniScene.prototype.updateFish = function (dt) {
    if (!this.bob) return;
    var f = this.fish;
    f.t -= dt;
    var base = 0.06 + Math.sin(this.t * 2.1) * 0.025;
    var dunk = 0;
    if (f.st === 'wait') {
      // 그림자가 찌 쪽으로 슬금슬금
      this.shadow.material.opacity = Math.max(0, 0.55 - f.t * 0.25);
      this.shadow.position.x = 0.1 - Math.max(0, f.t) * 0.6;
      this.shadow.material.color.setHex(f.what === 'paper' ? 0x7a1a20 : 0x0e2a40);
      // 가짜 입질: 살짝 까딱
      if (f.twitch > 0) { f.twitch -= dt; dunk = Math.sin((0.25 - f.twitch) / 0.25 * Math.PI) * 0.05; }
      else if (Math.random() < dt * 0.5 && f.t > 0.6) f.twitch = 0.25;
      if (f.t <= 0) {
        f.st = 'bite';
        f.t = this.fishWindow();
        f.age = 0;
        this.burst.spawn(this.bob.position.x, 0.1, this.bob.position.z, 0xe8f6ff, 10, { size: 0.05, speed: 1.6, life: 0.4 });
        this.emit({ k: 'fishBite', what: f.what });
      }
    } else if (f.st === 'bite') {
      f.age += dt;
      dunk = 0.2 + Math.sin(f.age * 30) * 0.03;
      this.paperTag.visible = f.what === 'paper';
      if (f.t <= 0) {
        // 놓쳤어요(물고기는 달아나고, 봉투는 참았으니 그냥 가라앉아요)
        this.emit({ k: f.what === 'paper' ? 'fishDodge' : 'fishLost' });
        if (f.what !== 'paper') this.state.lost++;
        this.nextFish();
      }
    } else if (f.st === 'reel') {
      if (this.catchG) {
        var k = 1 - f.t / 0.7;
        this.catchG.position.set(0.1 + k * 1.4, 0.2 + Math.sin(k * Math.PI) * 1.6, -0.9 + k * 2.6);
        this.catchG.rotation.z += dt * 9;
      }
      if (f.t <= 0) {
        if (this.catchG) { this.root.remove(this.catchG); this.catchG = null; }
        this.nextFish();
      }
    }
    if (f.st !== 'bite') this.paperTag.visible = false;
    this.bob.position.y = base - dunk;
    this.bob.visible = f.st !== 'reel';
    // 줄
    var tip = new THREE.Vector3();
    this.rodTip.getWorldPosition(tip);
    this.root.worldToLocal(tip);
    var pts = this.line.geometry.attributes.position;
    pts.setXYZ(0, tip.x, tip.y, tip.z);
    pts.setXYZ(1, this.bob.position.x, this.bob.position.y + 0.3, this.bob.position.z);
    pts.needsUpdate = true;
    this.rod.rotation.x = 0.42 + (f.st === 'reel' ? 0.35 : 0) + Math.sin(this.t * 1.3) * 0.01;
    for (var i = 0; i < this.glints.length; i++) this.glints[i].material.opacity = 0.35 + Math.sin(this.t * 2.2 + i * 1.7) * 0.3;
  };

  MiniScene.prototype.nextFish = function () {
    var f = this.fish;
    f.st = 'wait';
    f.t = 1.1 + Math.random() * 1.8 - (this.intensity || 0.4) * 0.4;
    f.what = Math.random() < 0.22 ? 'paper' : 'fish';
    f.twitch = 0;
    this.shadow.material.opacity = 0;
  };

  /* 탭: 입질 중이면 낚아채고, 아니면 헛챔질(첨벙) */
  MiniScene.prototype.tapFish = function () {
    if (!this.fish) return { act: 'none' };
    var f = this.fish;
    if (f.st === 'reel') return { act: 'busy' };
    if (f.st !== 'bite') {
      this.burst.spawn(this.bob.position.x, 0.1, this.bob.position.z, 0xe8f6ff, 8, { size: 0.06, speed: 1.8, life: 0.4 });
      this.emit({ k: 'fishEarly' });
      f.t = Math.max(f.t, 0.9);
      return { act: 'early' };
    }
    var p = this.bob.position;
    f.st = 'reel';
    f.t = 0.7;
    var g = new THREE.Group();
    if (f.what === 'paper') {
      VX.box(g, 0.42, 0.3, 0.06, 0xf2f2f2, 0, 0, 0);
      VX.box(g, 0.12, 0.12, 0.07, 0xd92340, 0.1, 0.05, 0, { emissive: 0x6a0010, emissiveIntensity: 0.4 });
    } else {
      var big = f.age < 0.2;
      var c = big ? 0xffc23a : (Math.random() < 0.5 ? 0x7ab8d8 : 0xb8c4cc);
      var s = big ? 1.5 : 1;
      VX.box(g, 0.5 * s, 0.2 * s, 0.1 * s, c, 0, 0, 0, { emissive: big ? 0x6a4a00 : 0x000000, emissiveIntensity: 0.3 });
      VX.box(g, 0.16 * s, 0.24 * s, 0.06 * s, c, -0.3 * s, 0, 0);
      VX.box(g, 0.05 * s, 0.05 * s, 0.11 * s, 0x111111, 0.17 * s, 0.04 * s, 0);
    }
    g.position.set(p.x, 0.2, p.z);
    this.root.add(g);
    this.catchG = g;
    if (f.what === 'paper') {
      this.burst.spawn(p.x, 0.3, p.z, 0xff5c66, 10, { size: 0.07, speed: 2.2, life: 0.5 });
      this.shake = 0.32;
      this.state.bad++;
      this.emit({ k: 'fishBad' });
      return { act: 'bad' };
    }
    var perfect = f.age < 0.2;
    this.burst.spawn(p.x, 0.3, p.z, perfect ? 0xffd24a : 0xe8f6ff, perfect ? 18 : 10, { size: 0.07, speed: perfect ? 2.8 : 2, life: 0.6 });
    if (perfect) this.shake = 0.2;
    this.state.caught++;
    this.emit({ k: perfect ? 'fishPerfect' : 'fishGood' });
    return { act: perfect ? 'perfect' : 'good' };
  };


  /* ---------- 몰래 웹툰: 위로 흘러가는 컷이 '읽기 창'에 오면 탭(명장면은 크게, 광고·수업 메일은 금지) ---------- */
  var TOON_ZONE = 0.42;
  var TOON_SCENES = [
    { t: '두근…', c: 0xf6c9d6 }, { t: '!!', c: 0xcfe3f6 }, { t: '설마…?', c: 0xe2d6f6 },
    { t: '하하하', c: 0xf6ecc9 }, { t: '쿵!', c: 0xd6f0dc }, { t: '……', c: 0xdfe4ea }
  ];
  MiniScene.prototype.buildToon = function () {
    this.scene.background = new THREE.Color(0x1d1f2a);
    this.scene.fog = new THREE.Fog(0x1d1f2a, 10, 24);
    this.camera.fov = 44;
    this.camera.position.set(0, 0.3, 5.2);
    this.camera.lookAt(0, 0.3, 0);
    this.camera.updateProjectionMatrix();
    this.camX = 0; this.camY = 0.3; this.camZ = 5.2;
    this.dir.position.set(1, 3, 6);
    var R = this.root;
    // 휴대폰(책상 아래 몰래)
    VX.box(R, 2.5, 5.6, 0.18, 0x15161c, 0, 0.3, -0.25, { cast: false });
    VX.box(R, 2.3, 5.3, 0.02, 0xf4f4f6, 0, 0.3, -0.14, { cast: false });
    // 읽기 창(노란 테두리)
    var fr = new THREE.Group();
    VX.box(fr, 2.34, 0.06, 0.04, 0xffd24a, 0, TOON_ZONE + 0.03, 0, { emissive: 0xffb200, emissiveIntensity: 0.6, cast: false });
    VX.box(fr, 2.34, 0.06, 0.04, 0xffd24a, 0, -TOON_ZONE - 0.03, 0, { emissive: 0xffb200, emissiveIntensity: 0.6, cast: false });
    fr.position.set(0, 0.3, 0.06);
    R.add(fr);
    this.toonFrame = fr;
    var tag = VX.label('읽기 창에서 탭', '#ffd24a', { w: 1.3 });
    tag.position.set(0, 3.35, 0.2);
    R.add(tag);
    this.panels = [];
    this.toonSpawn = 0;
    this.toonSpeed = 0.95 + (this.intensity || 0.4) * 0.55;
    this.toonN = 0;
    this.state = { read: 0, bad: 0, miss: 0 };
  };

  MiniScene.prototype.addPanel = function () {
    var r = Math.random();
    var k = r < 0.16 ? 'best' : r < 0.27 ? 'ad' : r < 0.39 ? 'mail' : 'cut';
    this.toonN++;
    var g = new THREE.Group();
    var col = k === 'best' ? 0xffe9a8 : k === 'ad' ? 0xffc2e0 : k === 'mail' ? 0xffd2d2 : TOON_SCENES[this.toonN % TOON_SCENES.length].c;
    var bg = VX.box(g, 2.1, 0.82, 0.03, col, 0, 0, 0, { cast: false, emissive: k === 'best' ? 0x6a4a00 : 0x000000, emissiveIntensity: k === 'best' ? 0.35 : 0 });
    bg.material = bg.material.clone();
    // 컷 속 인물(아주 단순한 복셀 얼굴 둘)
    if (k === 'cut' || k === 'best') {
      VX.box(g, 0.34, 0.34, 0.04, 0xf2c9a0, -0.55, -0.05, 0.03, { cast: false });
      VX.box(g, 0.34, 0.12, 0.05, 0x2a2018, -0.55, 0.14, 0.04, { cast: false });
      VX.box(g, 0.34, 0.34, 0.04, 0xf2c9a0, 0.55, -0.05, 0.03, { cast: false });
      VX.box(g, 0.34, 0.12, 0.05, 0x7a3a2a, 0.55, 0.14, 0.04, { cast: false });
    }
    var text = k === 'best' ? '★ 명장면 ★' : k === 'ad' ? '광고 · 건너뛰기' : k === 'mail' ? '📧 숙제 검사' : TOON_SCENES[this.toonN % TOON_SCENES.length].t;
    var lb = VX.label(text, k === 'best' ? '#b07a00' : k === 'ad' ? '#c2307a' : k === 'mail' ? '#d92340' : '#2a2f3a', { w: k === 'cut' ? 0.8 : 1.3, bg: 'rgba(255,255,255,.92)' });
    lb.position.set(0, 0.22, 0.06);
    lb.renderOrder = 10;
    g.add(lb);
    g.position.set(0, -2.6, -0.1);
    g.userData.k = k;
    this.root.add(g);
    this.panels.push(g);
  };

  MiniScene.prototype.updateToon = function (dt) {
    if (!this.panels) return;
    var v = this.toonSpeed;
    this.toonSpawn -= dt;
    if (this.toonSpawn <= 0) {
      this.addPanel();
      this.toonSpawn = 1.02 / v;
    }
    for (var j = this.panels.length - 1; j >= 0; j--) {
      var p = this.panels[j];
      if (p.userData.read) {
        p.userData.read -= dt;
        p.scale.setScalar(1 + (0.35 - Math.max(0, p.userData.read)) * 0.15);
      }
      p.position.y += v * dt;
      var y = p.position.y - 0.3;
      if (p.userData.k === 'best' && !p.userData.done && y > TOON_ZONE + 0.3) {
        p.userData.done = true;
        this.state.miss++;
        this.emit({ k: 'toonMiss' });
      }
      if (p.position.y > 3.1) { this.root.remove(p); this.panels.splice(j, 1); }
    }
    if (this.toonFrame) this.toonFrame.children.forEach(function (c, i) { c.material.emissiveIntensity = 0.45 + Math.sin(this.t * 5 + i) * 0.15; }, this);
  };

  MiniScene.prototype.tapToon = function () {
    if (!this.panels) return { act: 'none' };
    var best = null, bd = 9;
    for (var i = 0; i < this.panels.length; i++) {
      var p = this.panels[i];
      if (p.userData.done) continue;
      var d = Math.abs(p.position.y - 0.3);
      if (d < TOON_ZONE + 0.1 && d < bd) { bd = d; best = p; }
    }
    if (!best) {
      this.emit({ k: 'toonEmpty' });
      return { act: 'miss' };
    }
    best.userData.done = true;
    best.userData.read = 0.35;
    var k = best.userData.k;
    var bp = best.position;
    if (k === 'ad' || k === 'mail') {
      this.burst.spawn(bp.x, bp.y, 0.3, 0xff5c66, 10, { size: 0.07, speed: 2.2, life: 0.5 });
      this.shake = k === 'mail' ? 0.32 : 0.18;
      this.state.bad++;
      this.emit({ k: 'toonBad', what: k });
      return { act: 'bad' };
    }
    var center = bd < 0.16;
    this.burst.spawn(bp.x, bp.y, 0.3, k === 'best' ? 0xffd24a : 0xbfe0ff, k === 'best' ? 18 : 8, { size: 0.07, speed: k === 'best' ? 2.6 : 1.6, life: 0.55 });
    if (k === 'best') this.shake = 0.2;
    this.state.read++;
    this.emit({ k: k === 'best' ? 'toonBest' : 'toonRead', center: center });
    return { act: k === 'best' ? 'perfect' : 'good' };
  };

  /* ---------- 월요일: 공책·우유 장애물 타이밍 점프 (러너) ---------- */
  var JUMP_X = -0.62, JUMP_Z = 0.55;
  MiniScene.prototype.buildJump = function () {
    this.scene.background = new THREE.Color(0x1b3557);
    this.scene.fog = new THREE.Fog(0x1b3557, 10, 24);
    this.camera.fov = 46;
    this.camera.position.set(0.25, 2.55, 6.05);
    this.camera.lookAt(-0.1, 1.0, -0.35);
    this.camera.updateProjectionMatrix();
    this.camX = 0.25; this.camY = 2.55; this.camZ = 6.05;
    this.dir.position.set(2.5, 6, 4);

    var R = this.root;
    // 별
    for (var i = 0; i < 22; i++) {
      VX.box(R, 0.09, 0.09, 0.09, 0xfff4c8, -4 + Math.random() * 8, 2.6 + Math.random() * 3.2, -5 - Math.random() * 6, { emissive: 0xfff0b0, emissiveIntensity: 1.4, cast: false });
    }
    // 바닥 플랫폼(흙 블록 5칸 + 잔디 윗면)
    for (var g = 0; g < 5; g++) {
      var x = -1.44 + g * 0.72;
      VX.box(R, 0.72, 0.5, 6.6, 0x7a5636, x, 0.0, -1.1, { tex: 'dirt', tr: [0.7, 3.2] });
      VX.box(R, 0.72, 0.1, 6.6, g % 2 ? 0x4c9e58 : 0x57ad62, x, 0.3, -1.1, { cast: false, tex: 'grass', tr: [0.7, 3.2] });
    }
    VX.box(R, 3.9, 0.4, 6.8, 0x3d2c1e, 0.1, -0.45, -1.1, { cast: false });
    // 달리는 느낌: 바닥 줄무늬가 카메라 쪽으로 흐른다
    this.stripes = [];
    for (var s = 0; s < 11; s++) {
      var st = VX.box(R, 3.44, 0.012, 0.1, 0x9fd0f2, 0.06, 0.362, 2.2 - s * 0.78, { cast: false, emissive: 0x2f6f9a, emissiveIntensity: 0.32 });
      this.stripes.push(st);
    }
    // 구름
    [[-2.6, 3.55, -6.4], [-2.25, 3.7, -6.4], [0.4, 3.8, -6.8], [0.75, 3.65, -6.8]].forEach(function (c) {
      VX.box(R, 0.5, 0.3, 0.4, 0xc9dbf2, c[0], c[1], c[2], { emissive: 0x7f95b8, emissiveIntensity: 0.18, cast: false });
    });

    // 플레이어 (잼전학생)
    this.player = VX.humanoid({ suit: 0x3f6fd8, shirt: 0xdfe9ff, shoe: 0x191a20, tie: false, cap: 0x2b3a6a, hair: 0x2a231d, scale: 0.66, badge: 0x8fd0ff, pat: 1 });
    this.baseY = 0.35;
    this.player.position.set(JUMP_X, this.baseY, JUMP_Z);
    this.player.rotation.y = Math.PI;
    R.add(this.player);
    this.pud = this.player.userData;
    this.state = { px: JUMP_X, py: 0, vy: 0, jumps: 0, landed: 0 };

    // 장애물·코인
    this.obs = [];
    this.coinMat = VX.mat(0xffb200, { metal: 0.25, rough: 0.42, emissive: 0x8a5200, emissiveIntensity: 0.42 });
    this.coinGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 16);
    this.spawnT = 1.05;
    this.speed = 2.55 + (this.intensity || 0.4) * 0.9;
    this.runPhase = 0;
    this.hitFlash = 0;
    this.addObstacle();

    // 코스 안내 표지
    var guide = VX.label('⬆ 점프로 넘어!', '#9fe0ff', { w: 1.5 });
    guide.position.set(1.55, 3.05, -5.2);
    R.add(guide);
  };

  MiniScene.prototype.addObstacle = function () {
    var R = this.root;
    var g = new THREE.Group();
    g.position.set(JUMP_X, this.baseY, -4.9);
    var kind = Math.random() < 0.58 ? 'paper' : 'coffee';
    if (kind === 'paper') {
      for (var i = 0; i < 3; i++) VX.box(g, 0.62, 0.15, 0.52, 0xeef1f7, 0, 0.075 + i * 0.16, 0, { rough: 0.92 });
      VX.box(g, 0.64, 0.028, 0.54, 0x9fb0c8, 0, 0.152, 0, { cast: false });
      VX.box(g, 0.64, 0.028, 0.54, 0x9fb0c8, 0, 0.312, 0, { cast: false });
      VX.box(g, 0.22, 0.05, 0.02, 0x4a76a8, 0, 0.238, 0.272, { cast: false });
    } else {
      VX.box(g, 0.34, 0.4, 0.34, 0xf7f9fe, 0, 0.2, 0, { rough: 0.8 });
      VX.box(g, 0.36, 0.07, 0.36, 0x6d4a2f, 0, 0.43, 0, { rough: 0.7 });
      VX.box(g, 0.06, 0.2, 0.06, 0x6d4a2f, 0.17, 0.3, 0, { cast: false });
      VX.box(g, 0.14, 0.06, 0.02, 0x3f8ff0, 0, 0.24, 0.176, { cast: false });
    }
    var coin = new THREE.Group();
    var co = new THREE.Mesh(this.coinGeo, this.coinMat);
    co.rotation.x = Math.PI / 2;
    coin.add(co);
    coin.position.set(0, 1.62, 0);
    g.add(coin);
    R.add(g);
    this.obs.push({ g: g, coin: coin, kind: kind, z: -4.9, done: false, taken: false, t: 0, wob: 0, spin: Math.random() * 3 });
  };

  MiniScene.prototype.updateJump = function (dt) {
    var s = this.state;
    if (!s) return;
    // 물리
    if (s.py > 0 || s.vy > 0) {
      s.vy -= 15.5 * dt;
      s.py += s.vy * dt;
      if (s.py <= 0) {
        s.py = 0; s.vy = 0; s.jumps = 0;
        this.burst.spawn(this.player.position.x, 0.08, JUMP_Z - 0.3, 0x9fdc9f, 4, { size: 0.06, speed: 1.2, life: 0.35 });
      }
    }
    this.player.position.y = this.baseY + s.py;
    var air = s.py > 0.05;
    this.runPhase += dt * (air ? 5.5 : 15);
    // 달리기 / 점프 자세
    if (air) {
      this.pud.armL.rotation.z = 0.95 + Math.sin(this.t * 10) * 0.18;
      this.pud.armR.rotation.z = -0.95 - Math.sin(this.t * 10) * 0.18;
      this.pud.armL.rotation.x = -0.65;
      this.pud.armR.rotation.x = -0.65;
      this.pud.legL.rotation.x = 0.62;
      this.pud.legR.rotation.x = -0.5;
      this.pud.head.rotation.z = s.vy > 0 ? 0.08 : 0;
    } else {
      var sw = Math.sin(this.runPhase);
      this.pud.legL.rotation.x = sw * 0.85;
      this.pud.legR.rotation.x = -sw * 0.85;
      this.pud.armL.rotation.x = -sw * 0.7;
      this.pud.armR.rotation.x = sw * 0.7;
      this.pud.armL.rotation.z = 0.12;
      this.pud.armR.rotation.z = -0.12;
      this.pud.head.rotation.z = 0;
      this.pud.model.position.y = Math.abs(Math.cos(this.runPhase)) * 0.03;
    }

    // 바닥 줄무늬 스크롤
    for (var i = 0; i < this.stripes.length; i++) {
      var st = this.stripes[i];
      st.position.z += this.speed * dt;
      if (st.position.z > 2.4) st.position.z -= 8.6;
    }

    // 장애물 생성
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.addObstacle();
      var base = 1.72 - (this.intensity || 0) * 0.55;
      this.spawnT = Math.max(0.95, base) + Math.random() * 0.34;
    }

    // 장애물 이동·판정
    for (var k = this.obs.length - 1; k >= 0; k--) {
      var o = this.obs[k];
      o.z += this.speed * dt;
      o.g.position.z = o.z;
      if (!o.done) {
        o.t += dt;
        o.coin.rotation.y += dt * 3.2;
        o.coin.position.y = 1.62 + Math.sin(this.t * 3 + o.spin) * 0.05;
        if (o.z >= JUMP_Z - 0.12) {
          o.done = true;
          if (s.py >= 0.5) {
            var perfect = s.py >= 0.95;
            o.taken = true;
            this.burst.spawn(JUMP_X, 1.95, JUMP_Z, 0xffcf3d, perfect ? 14 : 8, { size: perfect ? 0.09 : 0.07, speed: perfect ? 2.8 : 2.1, life: 0.55 });
            if (perfect) this.burst.spawn(JUMP_X, 1.25, JUMP_Z, 0x8fd0ff, 8, { size: 0.05, speed: 1.8, life: 0.45 });
            this.emit({ k: perfect ? 'jumpPerfect' : 'jumpClear' });
          } else {
            o.wob = 1;
            this.hitFlash = 0.45;
            this.shake = 0.34;
            this.burst.spawn(JUMP_X, 0.75, JUMP_Z, 0xff5c66, 12, { size: 0.08, speed: 2.6, life: 0.5 });
            this.emit({ k: 'jumpHit' });
          }
        }
      }
      if (o.taken) {
        o.coin.position.y += dt * 2.4;
        o.coin.scale.setScalar(Math.max(0.001, o.coin.scale.x - dt * 2.6));
      }
      if (o.wob > 0) {
        o.wob -= dt * 1.7;
        o.g.rotation.z = Math.sin(this.t * 24) * 0.22 * Math.max(0, o.wob);
        o.g.rotation.x = -0.55 * Math.max(0, o.wob);
      }
      if (o.z > 2.7) {
        this.root.remove(o.g);
        this.obs.splice(k, 1);
      }
    }
    if (this.hitFlash > 0) {
      this.hitFlash -= dt;
      if (this.hitFlash <= 0 && this.scene.background) this.scene.background.setHex(0x1b3557);
      else if (this.scene.background) this.scene.background.setHex(0x3a1b2a);
    }
  };

  MiniScene.prototype.tapJump = function () {
    var s = this.state;
    if (!s) return { act: 'none' };
    /* 착지 전 연속 광클 불가 — 땅에 있을 때만 점프 */
    if (s.py > 0.001) return { act: 'air' };
    s.vy = 6.35; s.jumps = 1;
    this.burst.spawn(this.player.position.x, 0.1, JUMP_Z - 0.2, 0x8fd0ff, 5, { size: 0.05, speed: 1.5, life: 0.35 });
    return { act: 'jump', py: s.py };
  };

  MiniScene.prototype.jumpState = function () {
    if (this.kind !== 'jump' || !this.state) return null;
    var next = null, best = 99;
    for (var i = 0; i < this.obs.length; i++) {
      var o = this.obs[i];
      if (o.done) continue;
      var d = JUMP_Z - o.z;
      if (d > 0 && d < best) { best = d; next = o; }
    }
    return {
      py: this.state.py, air: this.state.py > 0.001,
      next: next ? { z: next.z, dist: best, kind: next.kind } : null,
      obstacles: this.obs.length, speed: this.speed
    };
  };

  /* ---------- 수요일: 3D 한정판 카드 교환 (실시간 시세 차트 · 구매 → 고점 되팔기) ---------- */
  var P_LO = 0.955, P_HI = 1.045, Y_LO = 0.3, Y_HI = 2.8;
  /* 가격 → 화면 y. 표시 창(this.win)은 매 프레임 데이터에 맞춰 부드럽게 줌한다. */
  MiniScene.prototype.pY = function (p) {
    var w = this.win || { lo: 0.99, hi: 1.01 };
    var k = (p - w.lo) / Math.max(1e-6, w.hi - w.lo);
    return Y_LO + Math.max(0, Math.min(1, k)) * (Y_HI - Y_LO);
  };

  MiniScene.prototype.chartFov = function () {
    var a = this.camera.aspect || 1;
    return a > 1.65 ? 26 : a > 1.3 ? 29 : a > 1.02 ? 34 : 40;
  };

  MiniScene.prototype.buildChart = function () {
    this.scene.background = new THREE.Color(0x081a26);
    this.scene.fog = new THREE.Fog(0x081a26, 13, 28);
    this.camera.fov = this.chartFov();
    this.camera.position.set(0, 1.55, 5.12);
    this.camera.lookAt(0, 1.4, -1.25);
    this.camera.updateProjectionMatrix();
    this.dir.position.set(2.5, 6, 4.5);

    var R = this.root;
    // 차트 배경판 + 가로 가격 그리드
    VX.box(R, 9.2, 5.8, 0.2, 0x061520, 0, 1.9, -3.5, { cast: false, tex: 'metal', tm: 'relief', tr: [7, 4] });
    for (var gw = 0; gw < 6; gw++) {
      VX.box(R, 7.4, 0.014, 0.02, 0x1b5f7e, 0, 0.3 + gw * 0.5, -3.36, { emissive: 0x1f7a9a, emissiveIntensity: 0.3, cast: false });
    }
    VX.box(R, 7.4, 0.12, 1.5, 0x0a2130, 0, -0.02, -1.6, { cast: false, tex: 'concrete', tr: [3, 1] });
    VX.box(R, 7.2, 0.03, 0.06, 0xffd24a, 0, 0.09, -2.86, { cast: false, emissive: 0xd9a000, emissiveIntensity: 0.7 });
    var tick = VX.flatText('한정판 카드 · 시세', {
      w: 512, h: 96, wu: 1.5, hu: 0.28, color: '#ffe08a',
      bg: 'rgba(8,14,22,.82)', stroke: 'rgba(255,210,74,.45)', lw: 6
    });
    tick.position.set(-1.62, 2.98, -3.15);
    R.add(tick);

    /* 캔들 — 빨강(상승)/파랑(하락) 두 재질을 갈아 끼운다 */
    this.cUp = VX.mat(0xff5c66, { rough: 0.5, emissive: 0x8a1220, emissiveIntensity: 0.45 });
    this.cDown = VX.mat(0x3f8ff0, { rough: 0.5, emissive: 0x123a7a, emissiveIntensity: 0.4 });
    this.candles = [];
    for (var b = 0; b < 12; b++) {
      var x = -1.815 + b * 0.33;
      var body = VX.box(R, 0.3, 1, 0.24, this.cUp, x, 1, -1.35, { cast: false });
      var wick = VX.box(R, 0.055, 1, 0.055, this.cUp, x, 1, -1.35, { cast: false, emissive: 0x3a0a12, emissiveIntensity: 0.2 });
      body.receiveShadow = false;
      this.candles.push({ m: body, w: wick, x: x });
    }
    VX.box(R, 6.0, 0.06, 0.42, 0x16465e, 0, 0.03, -1.35, { cast: false });

    /* 익절 존 — 목표 판매 구간 */
    this.tpZone = VX.box(R, 4.6, 1, 0.1, 0xff5c66, 0, 1.6, -2.9, { cast: false, opacity: 0.14, emissive: 0xff2a3a, emissiveIntensity: 0.5 });
    this.tpZone.receiveShadow = false;
    this.tpEdge = VX.box(R, 4.6, 0.04, 0.12, 0xff7a86, 0, 2.3, -2.88, { cast: false, emissive: 0xff5c66, emissiveIntensity: 0.9 });
    this.tpLabel = VX.label('🎯 대박 존', '#ff9aa2', { w: 1.05 });
    this.tpLabel.position.set(-1.55, 2.3, -2.7);
    R.add(this.tpLabel);

    /* 현재가 라인 + 코인 마커 + 구매 기준선 */
    this.priceLine = VX.box(R, 4.6, 0.022, 0.34, 0xfff2a0, 0, 1.4, -1.05, { cast: false, opacity: 0.6, emissive: 0xffd24a, emissiveIntensity: 0.9 });
    this.priceLine.receiveShadow = false;
    var coin = new THREE.Group();
    var co = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 18), VX.mat(0xffc222, { metal: 0.3, rough: 0.38, emissive: 0x6b4200, emissiveIntensity: 0.45 }));
    co.rotation.x = Math.PI / 2;
    coin.add(co);
    coin.position.set(1.86, 1.4, -1.15);
    R.add(coin);
    this.coinMark = coin;
    this.entryLine = VX.box(R, 4.6, 0.02, 0.26, 0xffd24a, 0, 1.2, -1.4, { cast: false, opacity: 0.55, emissive: 0xffd24a, emissiveIntensity: 0.7 });
    this.entryLine.receiveShadow = false;
    this.entryLine.visible = false;

    this.coin = {
      price: 1.0, entry: 0, pos: false, hold: 0, v: 0, base: 1.0,
      hist: [], sampleT: 0.55, spikeIn: 2.6, spikeT: 0,
      last: null, peak: 1.0
    };
    var seedP = 1.0;
    for (var i0 = 0; i0 < 12; i0++) {
      var o0 = seedP;
      seedP = 1.0 + Math.sin(i0 * 0.62) * 0.0035 + Math.cos(i0 * 1.7) * 0.0016 + (Math.random() - 0.5) * 0.0012;
      this.coin.hist.push({ o: o0, c: seedP });
    }
    this.win = { lo: 0.994, hi: 1.006 };
    this.frozen = false;
    this.state = { buys: 0, sells: 0, tpHits: 0 };
  };

  MiniScene.prototype.updateChart = function (dt) {
    var c = this.coin;
    if (!c) return;
    if (!this.frozen) {
      /* 가격 모델: 평균 회귀 + 랜덤 변동 + 주기적 급등(빨간 불기둥) */
      c.spikeIn -= dt;
      if (c.spikeT > 0) {
        c.spikeT -= dt;
        /* 급등: 목표 고점(현재가 +1.2~2.4%)까지 밀어 올린다 → 익절 존에 닿는다 */
        c.v += (0.8 + Math.random() * 0.55) * dt;
        if (c.spikePeak) c.v += Math.max(0, c.spikePeak - c.price) * 6.0 * dt;
      } else if (c.spikeIn <= 0) {
        c.spikeT = 0.7 + Math.random() * 0.45;
        c.spikeIn = 1.4 + Math.random() * 1.2;
        c.spikePeak = c.price * (1.012 + Math.random() * 0.012);
      }
      c.v += (Math.random() - 0.5) * 0.7 * dt;
      c.v += (1.0 - c.price) * 3.0 * dt;
      c.v *= Math.max(0, 1 - 2.2 * dt);
      c.price += c.v * dt;
      /* 기준가(EMA): 몇 초 흐름의 평균 — 현재가가 기준가보다 얼마나 위/아래인지로 바닥·고점을 판단 */
      c.base += (c.price - c.base) * Math.min(1, dt * 0.55);
      if (c.spikeT <= 0) {
        /* 급등이 아닐 땐 기준가 근처에서만 논다 → 구매 타이밍을 읽기 쉽게 */
        if (c.price > 1.021) { c.price = 1.021; c.v = Math.min(c.v, 0); }
        if (c.price < 0.984) { c.price = 0.984; c.v = Math.max(c.v, 0); }
      }
      if (c.price > P_HI - 0.003) { c.price = P_HI - 0.003; c.v = Math.min(c.v, 0); }
      if (c.price < P_LO + 0.003) { c.price = P_LO + 0.003; c.v = Math.max(c.v, 0); }
      if (c.pos) {
        c.hold += dt;
        if (c.price > c.peak) c.peak = c.price;
      }
      c.sampleT -= dt;
      if (c.sampleT <= 0) {
        c.sampleT = 0.55;
        var prev = c.hist.length ? c.hist[c.hist.length - 1].c : c.price;
        c.hist.push({ o: prev, c: c.price });
        while (c.hist.length > 12) c.hist.shift();
      }
    }

    /* 표시 창: 캔들이 화면을 채우도록 부드럽게 줌 (익절 존은 최대한만 포함) */
    var mn = c.price, mx = c.price;
    var startI = Math.max(0, c.hist.length - 8);
    for (var q0 = startI; q0 < c.hist.length; q0++) {
      var h0 = c.hist[q0];
      if (h0.o < mn) mn = h0.o;
      if (h0.c < mn) mn = h0.c;
      if (h0.o > mx) mx = h0.o;
      if (h0.c > mx) mx = h0.c;
    }
    var dataSpan = Math.max(0.024, mx - mn);
    if (c.pos) {
      if (c.entry < mn) mn = c.entry;
      var cap = mn + Math.max(dataSpan * 2.2, 0.0052);
      mx = Math.min(Math.max(mx, c.entry * 1.032), cap);
    }
    var span = Math.max(0.020, mx - mn);
    var mid = (mn + mx) / 2;
    if (c.pos) mid = (mid + c.entry * 1.012) / 2;
    var pad = span * 0.08;
    var kz = Math.min(1, dt * 3.0);
    this.win.lo += ((mid - span / 2 - pad) - this.win.lo) * kz;
    this.win.hi += ((mid + span / 2 + pad) - this.win.hi) * kz;

    /* 캔들 그리기 (최신 봉이 오른쪽) */
    var n = c.hist.length;
    for (var i = 0; i < this.candles.length; i++) {
      var cd = this.candles[i], hi = i - (12 - n);
      if (hi < 0) { cd.m.visible = false; cd.w.visible = false; continue; }
      var s = c.hist[hi];
      var yo = this.pY(s.o), yc = this.pY(s.c), top = Math.max(yo, yc), bot = Math.min(yo, yc);
      var h = Math.max(0.07, top - bot);
      var up = s.c >= s.o;
      cd.m.visible = true; cd.w.visible = true;
      cd.m.material = up ? this.cUp : this.cDown;
      cd.w.material = cd.m.material;
      cd.m.scale.y = h;
      cd.m.position.y = (top + bot) / 2;
      var wh = Math.max(h + 0.06, 0.14);
      cd.w.scale.y = wh;
      cd.w.position.y = (top + bot) / 2;
    }

    /* 현재가 라인 · 코인 마커 */
    var py = this.pY(c.price);
    if (this.priceLine) this.priceLine.position.y += (py - this.priceLine.position.y) * Math.min(1, dt * 14);
    if (this.coinMark) {
      this.coinMark.position.y += (py - this.coinMark.position.y) * Math.min(1, dt * 14);
      this.coinMark.rotation.z += dt * (this.frozen ? 0.4 : 1.6);
    }

    /* 익절 존 · 구매 기준선 */
    var zLoY, zHiY;
    if (c.pos) {
      zLoY = this.pY(c.entry * 1.006); zHiY = this.pY(c.entry * 1.016);
      if (zLoY > zHiY) { var tt = zLoY; zLoY = zHiY; zHiY = tt; }
      if (zHiY - zLoY < 0.12) zHiY = zLoY + 0.12;
      this.entryLine.visible = true;
      this.entryLine.position.y = this.pY(c.entry);
    } else {
      zHiY = Y_HI; zLoY = Y_HI - 0.3;
      this.entryLine.visible = false;
    }
    if (this.tpZone) {
      this.tpZone.position.y = (zLoY + zHiY) / 2;
      this.tpZone.scale.y = Math.max(0.05, zHiY - zLoY);
      this.tpEdge.position.y = zHiY;
      this.tpLabel.position.y = zHiY;
      var hot = c.pos && c.price >= c.entry * 1.006;
      if (this.tpZone.material && this.tpZone.material.emissiveIntensity != null) {
        this.tpZone.material.emissiveIntensity = hot ? 1.35 : 0.6;
        this.tpZone.material.opacity = hot ? 0.2 : 0.1;
      }
    }
    /* 차트 읽기용: 기준가(EMA) 대비 현재가 위치 — ±0.6%를 0~1로 사상 (0=바닥, 1=고점) */
    var dev = c.base ? (c.price / c.base - 1) : 0;
    c.band = Math.max(0, Math.min(1, 0.5 + dev / 0.012));
    c.mom = c.v;
    this.state.price = c.price;
  };

  MiniScene.prototype.coinTap = function () {
    var c = this.coin;
    if (!c || !this.ok) return { act: 'none' };
    var res;
    if (!c.pos) {
      c.pos = true; c.entry = c.price; c.hold = 0; c.peak = c.price;
      this.burst.spawn(1.86, this.pY(c.price), -1.2, 0xffd24a, 9, { size: 0.06, speed: 2.0, life: 0.5 });
      this.state.buys++;
      res = { act: 'buy', price: c.price, entry: c.entry, ret: 0 };
    } else {
      var ret = c.price / c.entry - 1;
      var q = ret >= 0.006 ? 'tp' : ret >= 0.002 ? 'up' : ret > -0.002 ? 'flat' : 'loss';
      if (c.hold < 0.6) q = 'fast';
      var gained = c.price - c.entry;
      c.pos = false;
      var pyy = this.pY(c.price);
      this.burst.spawn(1.86, pyy, -1.2, q === 'loss' ? 0x3f8ff0 : q === 'tp' ? 0xff3d55 : 0xff9b3d,
        q === 'tp' ? 20 : 10, { size: q === 'tp' ? 0.1 : 0.07, speed: q === 'tp' ? 3.4 : 2.2, life: 0.6 });
      if (q === 'tp') this.burst.spawn(0, pyy, -0.8, 0xffd24a, 16, { size: 0.08, speed: 3.0, life: 0.7 });
      this.state.sells++;
      if (q === 'tp') this.state.tpHits++;
      res = { act: 'sell', price: c.price, entry: c.entry, ret: ret, quality: q, hold: c.hold, gained: gained };
    }
    c.last = res;
    return res;
  };

  MiniScene.prototype.coinState = function () {
    var c = this.coin;
    if (!c) return null;
    return {
      price: c.price, entry: c.pos ? c.entry : 0, pos: c.pos, hold: c.hold,
      ret: c.pos ? c.price / c.entry - 1 : 0, frozen: !!this.frozen,
      band: c.band == null ? 0.5 : +c.band.toFixed(3),
      mom: +(c.mom || 0).toFixed(4), peak: c.peak || c.price,
      last: c.last, buys: (this.state && this.state.buys) || 0,
      sells: (this.state && this.state.sells) || 0, tpHits: (this.state && this.state.tpHits) || 0
    };
  };

  /* 테스트·검증용: 가격/포지션을 직접 세팅 */
  MiniScene.prototype.coinDebug = function (o) {
    var c = this.coin;
    if (!c) return null;
    o = o || {};
    if (o.price != null) { c.price = o.price; c.v = 0; }
    if (o.pos != null) {
      c.pos = !!o.pos;
      if (c.pos && !c.entry) { c.entry = c.price; c.hold = 0.9; }
    }
    if (o.entry != null) c.entry = o.entry;
    if (o.hold != null) c.hold = o.hold;
    if (o.freeze != null) this.frozen = !!o.freeze;
    return this.coinState();
  };

  MiniScene.prototype.tapChart = function () { return this.coinTap(); };
  MiniScene.prototype.setFrozen = function (v) { this.frozen = !!v; };

  /* ---------- 금요일: 3D 할인 박스 격파 ---------- */
  MiniScene.prototype.buildShop = function () {
    this.scene.background = new THREE.Color(0x281a42);
    this.scene.fog = new THREE.Fog(0x281a42, 11, 26);
    this.camera.fov = 40;
    this.camera.position.set(0, 2.05, 6.0);
    this.camera.lookAt(0, 1.15, -0.4);
    this.camera.updateProjectionMatrix();
    this.dir.position.set(2, 6, 4);

    var R = this.root;
    // 카운터
    VX.box(R, 5.4, 0.5, 1.9, 0x5a4230, 0, -0.25, -0.7, { tex: 'wood', tr: [4, 1.4] });
    VX.box(R, 5.5, 0.08, 2.0, 0x7a5a3e, 0, 0.02, -0.7, { tex: 'wood', tr: [4, 1.5] });
    // 뒷 진열대 + 매장 벽
    VX.box(R, 12, 8, 0.2, 0x1e1334, 0, 2.4, -3.6, { cast: false, tex: 'plaster', tr: [5, 3.2] });
    VX.box(R, 2.6, 0.1, 0.5, 0xffd8a8, -1.4, 3.15, -3.3, { emissive: 0xffc890, emissiveIntensity: 0.8, cast: false });
    VX.box(R, 2.6, 0.1, 0.5, 0xffd8a8, 1.4, 3.15, -3.3, { emissive: 0xffc890, emissiveIntensity: 0.8, cast: false });
    VX.box(R, 5.2, 2.2, 0.24, 0x3a2a4a, 0, 1.1, -3.0);
    var cols = [0xd92340, 0x1a86bf, 0xd9a000, 0x1f9a63, 0x6544cc, 0xd9661a];
    for (var s = 0; s < 3; s++) {
      for (var q = 0; q < 9; q++) {
        VX.box(R, 0.34, 0.34, 0.22, cols[(s * 3 + q) % cols.length], -2.2 + q * 0.55, 0.55 + s * 0.62, -2.86, { emissive: cols[(s * 3 + q) % cols.length], emissiveIntensity: 0.12 });
      }
    }
    VX.box(R, 5.2, 0.06, 0.3, 0x886a9a, 0, 0.24, -2.86);
    var saleSign = VX.label('🔥 문구점 할인 오늘만!', '#ff9b3d', { w: 1.7 });
    saleSign.position.set(0, 2.35, -2.84);
    R.add(saleSign);

    // 박스 더미
    this.stack = [];
    var boxCols = [0xd92340, 0x1a86bf, 0xd9a000, 0x1f9a63, 0x6544cc, 0xd9661a];
    var layout = [
      [0, 0.3, 0], [-0.62, 0.3, 0], [0.62, 0.3, 0], [-0.31, 0.87, 0], [0.31, 0.87, 0], [0, 1.44, 0]
    ];
    for (var i = 0; i < layout.length; i++) {
      var gb = new THREE.Group();
      gb.position.set(layout[i][0], layout[i][1], layout[i][2]);
      VX.box(gb, 0.58, 0.54, 0.58, boxCols[i % boxCols.length], 0, 0, 0, { rough: 0.7, tex: 'wood', tm: 'relief', tr: [0.6, 0.6] });
      VX.box(gb, 0.6, 0.06, 0.1, 0xfff3d0, 0, 0.02, 0, { cast: false });
      VX.box(gb, 0.1, 0.58, 0.6, 0xfff3d0, 0, 0, 0, { cast: false });
      R.add(gb);
      this.stack.push(gb);
    }
    // 가격표
    var tag = VX.label('₩ 9,900', '#ffd24a', { w: 0.72 });
    tag.position.set(0.95, 1.85, 0.15);
    R.add(tag);

    // 망치
    var hammer = new THREE.Group();
    hammer.position.set(1.72, 1.95, 0.5);
    hammer.rotation.z = -0.5;
    R.add(hammer);
    VX.box(hammer, 0.12, 0.92, 0.12, 0x8a6a48, 0, -0.46, 0);
    VX.box(hammer, 0.46, 0.26, 0.26, 0xb8c2d2, 0, -0.98, 0, { metal: 0.5, rough: 0.4, tex: 'metal', tm: 'relief', tr: [0.5, 0.4] });
    VX.box(hammer, 0.14, 0.1, 0.3, 0x6d7688, 0.28, -0.98, 0);
    this.hammer = hammer;
    this.swing = 0; this.smashT = 0;

    // 쇼핑 카트
    var cart = new THREE.Group();
    cart.position.set(-1.95, 0.42, 0.85);
    R.add(cart);
    VX.box(cart, 0.62, 0.36, 0.44, 0x9fb0c8, 0, 0.15, 0, { metal: 0.35, rough: 0.4, tex: 'metal', tm: 'relief', tr: [0.6, 0.4] });
    VX.box(cart, 0.5, 0.06, 0.34, 0x6d7688, 0, 0.34, 0);
    VX.box(cart, 0.05, 0.5, 0.05, 0x6d7688, -0.3, -0.12, 0.16);
    VX.box(cart, 0.05, 0.5, 0.05, 0x6d7688, 0.3, -0.12, 0.16);
    this.cart = cart;

    this.state = { smashed: 0, perfect: 0, good: 0, miss: 0 };
    this.pendingQ = 'good';
    // 타이밍 미터용 골드 발광 — 가산 발광 스프라이트가 대신한다(포인트 조명 0)
    var glowSp = this.addGlow(0xffd24a, 0, 1.5, 1.6, 3.4, 3.4);
    this.glow = glowSp.material;
    this.glowI = 0.55;
  };

  MiniScene.prototype.updateShop = function (dt) {
    if (!this.stack) return;
    // 망치 스윙
    if (this.swing > 0) {
      this.swing -= dt;
      var k = 1 - Math.max(0, this.swing) / 0.26;
      this.hammer.rotation.z = -0.5 - Math.sin(k * Math.PI) * 2.0;
      if (!this.hitDone && k > 0.45) { this.hitDone = true; this.doSmash(); }
    } else {
      this.hammer.rotation.z += (-0.5 - this.hammer.rotation.z) * Math.min(1, dt * 7);
      this.hitDone = false;
    }
    if (this.dropBox && this.dropBox.userData.drop != null) {
      var dropper = this.dropBox;
      dropper.position.y = Math.max(dropper.userData.ty, dropper.position.y - dt * 6.5);
      if (dropper.position.y <= dropper.userData.ty) dropper.position.y = dropper.userData.ty;
    }
    // 가격표 통통
    this.cart.position.y = 0.42 + Math.sin(this.t * 2.2) * 0.02;
    if (this.glow) { this.glowI += (0.55 - this.glowI) * Math.min(1, dt * 3); this.glow.opacity = Math.min(0.95, this.glowI * 0.6); }
  };

  MiniScene.prototype.tapShop = function () {
    return this.smash('good');
  };

  /* 게임 로직이 계산한 판정(perfect/good/miss)을 받아 타격 연출만 담당 */
  MiniScene.prototype.smash = function (q) {
    if (!this.stack) return null;
    if (this.swing > 0) return null;
    this.pendingQ = q === 'perfect' ? 'perfect' : q === 'miss' ? 'miss' : 'good';
    this.swing = 0.26;
    this.hitDone = false;
    return { q: this.pendingQ };
  };

  MiniScene.prototype.doSmash = function () {
    if (!this.stack || !this.stack.length) return;
    var q = this.pendingQ || 'good';
    var top = this.stack.pop();
    var p = top.position;
    this.root.remove(top);
    if (q === 'perfect') {
      this.burst.spawn(p.x, p.y, p.z, 0xffd24a, 22, { size: 0.1, speed: 3.4, life: 0.75 });
      this.burst.spawn(p.x, p.y + 0.25, p.z, 0xff5c66, 14, { size: 0.08, speed: 2.8, life: 0.6 });
      this.burst.spawn(p.x, p.y - 0.2, p.z, 0x8fd0ff, 10, { size: 0.06, speed: 2.4, life: 0.5 });
      this.shake = 0.42;
      this.state.perfect++;
      if (this.glow) { this.glowI = 1.5; this.glow.opacity = 0.9; }
    } else if (q === 'good') {
      this.burst.spawn(p.x, p.y, p.z, 0xffd24a, 12, { size: 0.09, speed: 2.8, life: 0.65 });
      this.state.good++;
    } else {
      this.burst.spawn(p.x, p.y, p.z, 0x7f8a9a, 6, { size: 0.06, speed: 1.7, life: 0.45 });
      this.shake = 0.12;
      this.state.miss++;
    }
    this.state.smashed++;
    // 새 박스 낙하
    var cols = [0xd92340, 0x1a86bf, 0xd9a000, 0x1f9a63, 0x6544cc, 0xd9661a];
    var gb = new THREE.Group();
    gb.position.set(p.x, 2.6, p.z);
    gb.userData.ty = p.y;
    gb.userData.drop = 1;
    VX.box(gb, 0.58, 0.54, 0.58, cols[Math.floor(Math.random() * cols.length)], 0, 0, 0, { rough: 0.7 });
    VX.box(gb, 0.6, 0.06, 0.1, 0xfff3d0, 0, 0.02, 0, { cast: false });
    VX.box(gb, 0.1, 0.58, 0.6, 0xfff3d0, 0, 0, 0, { cast: false });
    this.root.add(gb);
    this.stack.push(gb);
    this.dropBox = gb;
    // 가격표 위치 갱신
    this.cart.children[0] && (this.cart.children[0].rotation.y = Math.sin(this.t) * 0.1);
  };

  /* ---------- 화요일: 골라치는 학급 메신저 (친구 톡 vs 선생님 지시) ---------- */
  var CHAT_CARDS = [
    { k: 'good', who: '잼짝꿍', t: '급식 뭐 나오지?', c: 0x2fae7a },
    { k: 'good', who: '잼짝꿍', t: 'ㅋㅋㅋ 이 짤 봐', c: 0x3f8ff0 },
    { k: 'good', who: '잼전학생', t: '하교 가능?', c: 0x2fa6c4 },
    { k: 'good', who: '잼짝꿍', t: '선생님 물 마시러 갔대', c: 0x2fae7a },
    { k: 'good', who: '잼짝꿍', t: '할인 떴다 ㄱㄱ', c: 0x3f8ff0 },
    { k: 'good', who: '잼짝꿍', t: '이거 웃겨 죽음', c: 0x2fae7a },
    { k: 'bad', who: '잼선생님', t: '숙제 오늘까지', c: 0xe03c4a },
    { k: 'bad', who: '잼선생님', t: '방과후 준비해라', c: 0xe03c4a },
    { k: 'bad', who: '잼선생님', t: '조회 시간 소집', c: 0xd9384a },
    { k: 'bad', who: '잼교장선생님', t: '주말 토요일 등교 가능?', c: 0xe0592f }
  ];

  /* 메시지 카드 한 장 = 캔버스 스프라이트 (테두리 색 + 종류 배지 + 이름 + 본문) */
  function chatSprite(text, accent, who, bad) {
    var w = 512, h = 150;
    var hex = '#' + ('000000' + (accent >>> 0).toString(16)).slice(-6);
    var tex = VX.canvasTex(w, h, function (g) {
      g.clearRect(0, 0, w, h);
      VX.roundRect(g, 6, 6, w - 12, h - 12, 26);
      g.fillStyle = bad ? 'rgba(46,14,22,.97)' : 'rgba(14,28,30,.97)';
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = hex;
      g.stroke();
      // 왼쪽 프로필 원
      g.beginPath(); g.arc(56, 62, 27, 0, Math.PI * 2);
      g.fillStyle = hex; g.fill();
      g.fillStyle = 'rgba(12,18,28,.92)';
      g.beginPath(); g.arc(47, 58, 4, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(65, 58, 4, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(56, 66, 9, 0, Math.PI, false);
      g.lineWidth = 3.5; g.strokeStyle = 'rgba(12,18,28,.92)'; g.stroke();
      // 이름 + 종류 배지
      g.fillStyle = hex;
      g.font = '900 22px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(who, 94, 40);
      var badge = bad ? '📌 숙제 지시' : '💬 답장 OK';
      g.font = '900 18px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      var bw = g.measureText(badge).width + 20;
      VX.roundRect(g, w - 16 - bw, 26, bw, 28, 14);
      g.fillStyle = bad ? 'rgba(224,60,74,.22)' : 'rgba(47,174,122,.2)';
      g.fill();
      g.strokeStyle = hex; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = hex;
      g.fillText(badge, w - 6 - bw, 40);
      // 본문
      g.fillStyle = '#f4f8ff';
      g.font = '900 34px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      g.fillText(text, 94, 98);
    });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(2.06, 0.6, 1);
    return sp;
  }

  MiniScene.prototype.buildChat = function () {
    this.scene.background = new THREE.Color(0x121a2a);
    this.scene.fog = new THREE.Fog(0x121a2a, 13, 28);
    this.camera.fov = 44;
    this.camera.position.set(0.05, 2.05, 6.4);
    this.camera.lookAt(0, 2.0, -0.6);
    this.camera.updateProjectionMatrix();
    this.camX = 0.05; this.camY = 2.05; this.camZ = 6.4;
    this.dir.position.set(2, 6, 4);

    var R = this.root;
    // 책상 + 폰 본체
    VX.box(R, 6.4, 0.3, 3.6, 0x1d2130, 0, -0.78, -0.6, { cast: false, tex: 'wood', tr: [4, 2] });
    VX.box(R, 3.2, 4.8, 0.24, 0x0c0f1a, 0, 2.05, -1.75, { rough: 0.6 });
    VX.box(R, 3.0, 4.6, 0.05, 0x16243c, 0, 2.05, -1.6, { emissive: 0x1d3a63, emissiveIntensity: 0.34, cast: false });
    VX.box(R, 3.0, 0.1, 0.18, 0x39456a, 0, 4.48, -1.68, { cast: false });

    // 상단 대화방 헤더
    var hd = VX.label('단톡방 · 딴짓', '#8fd0ff', { w: 1.5 });
    hd.position.set(-0.5, 4.24, -1.5);
    R.add(hd);
    var nb = VX.label('새 메시지 3', '#ffd24a', { w: 0.86 });
    nb.position.set(1.02, 4.24, -1.5);
    R.add(nb);
    this.newBadge = nb;

    // 캐릭터(잼짝꿍) 옆에서 폰 보는 자세
    var me = VX.humanoid({ suit: 0x3f7893, shirt: 0xdff4ff, tie: false, hair: 0x4a3524, scale: 0.62, badge: 0x69d8ff });
    me.position.set(-2.35, 0, -1.0);
    me.rotation.y = 0.55;
    R.add(me);
    this.me = me;
    this.meUd = me.userData;

    // 카드 3칸 (위에서 아래로 흐르는 대화 목록)
    this.cards = [];
    this.slotY = [3.05, 1.92, 0.79];
    this.cardN = 0;
    this.badInRow = 0;
    for (var i = 0; i < 3; i++) this.spawnCard(i);

    // 타이핑 점
    this.typing = new THREE.Group();
    this.typing.position.set(0.42, 0.32, 0.32);
    R.add(this.typing);
    for (var d = 0; d < 3; d++) VX.box(this.typing, 0.09, 0.09, 0.09, 0x8fd0ff, d * 0.16 - 0.16, 0, 0, { emissive: 0x2f6f9a, emissiveIntensity: 0.7, cast: false });

    this.state = { pops: 0, bad: 0, miss: 0 };
  };

  MiniScene.prototype.nextChatCard = function () {
    /* 빨강(숙제 지시)·초록(친구 톡)이 번갈아 나오게 — 연속 빨강은 최대 1장 */
    var badChance = 0.34 + (this.intensity || 0) * 0.14;
    var wantBad = this.badInRow < 1 && Math.random() < badChance;
    var pool = [];
    for (var i = 0; i < CHAT_CARDS.length; i++) {
      if ((CHAT_CARDS[i].k === 'bad') === wantBad) pool.push(CHAT_CARDS[i]);
    }
    if (!this.deck) { this.deck = { good: [], bad: [] }; }
    var key = wantBad ? 'bad' : 'good';
    if (!this.deck[key] || !this.deck[key].length) {
      this.deck[key] = pool.slice();
      for (var d = this.deck[key].length - 1; d > 0; d--) {
        var j = (Math.random() * (d + 1)) | 0, t = this.deck[key][d];
        this.deck[key][d] = this.deck[key][j]; this.deck[key][j] = t;
      }
    }
    var card = this.deck[key].pop() || pool[0] || CHAT_CARDS[0];
    var guard = 0;
    while (guard++ < 6 && this.cards && this.cards.some(function (c) { return c && c.alive && c.text === card.t; })) {
      card = this.deck[key].length ? this.deck[key].pop() : pool[(Math.random() * pool.length) | 0];
    }
    this.badInRow = card.k === 'bad' ? this.badInRow + 1 : 0;
    return card;
  };

  MiniScene.prototype.spawnCard = function (slot) {
    var card = this.nextChatCard();
    var g = new THREE.Group();
    var sp = chatSprite(card.t, card.c, card.who, card.k === 'bad');
    g.add(sp);
    g.position.set(0, this.slotY[slot], 0.34);
    g.scale.setScalar(0.9);
    this.root.add(g);
    var rec = {
      g: g, sp: sp, slot: slot, baseY: this.slotY[slot], type: card.k,
      who: card.who, text: card.t, t: 0, alive: true, wait: 0, nx: 0.5, ny: 0.5
    };
    this.cards[slot] = rec;
    this.cardN++;
    return rec;
  };

  MiniScene.prototype.updateChat = function (dt) {
    if (!this.cards) return;
    var v = new THREE.Vector3();
    for (var i = 0; i < this.cards.length; i++) {
      var m = this.cards[i];
      if (!m) continue;
      if (!m.alive) {
        m.wait -= dt;
        if (m.wait <= 0) this.spawnCard(i);
        continue;
      }
      m.t += dt;
      m.g.position.y = m.baseY + Math.sin(this.t * 1.6 + i * 0.9) * 0.012;
      m.g.scale.setScalar(Math.min(1, 0.9 + m.t * 1.6));
      // 화면 좌표(0~1)를 매 프레임 갱신 → 탭 히트 테스트에 쓴다
      v.set(m.g.position.x, m.g.position.y, m.g.position.z);
      v.project(this.camera);
      m.nx = (v.x + 1) / 2;
      m.ny = (1 - v.y) / 2;
      if (m.t > 4.6) {
        this.root.remove(m.g);
        m.alive = false;
        m.wait = 0.95;
        if (m.type === 'good') { this.state.miss++; this.emit({ k: 'chatMiss' }); }
        else { this.emit({ k: 'chatDodge' }); }
      }
    }
    for (var d = 0; d < this.typing.children.length; d++) {
      var b = this.typing.children[d];
      b.position.y = Math.sin(this.t * 8 + d * 0.7) * 0.06;
    }
    if (this.newBadge) this.newBadge.visible = Math.sin(this.t * 2.2) > -0.4;
    if (this.meUd) {
      this.meUd.head.rotation.x = 0.16 + Math.sin(this.t * 1.6) * 0.05;
      this.meUd.head.rotation.y = Math.sin(this.t * 0.9) * 0.12;
      this.meUd.armR.rotation.x = -1.25 + Math.sin(this.t * 3.4) * 0.1;
      this.meUd.armL.rotation.x = -0.9;
    }
  };

  /* 탭 위치(0~1)로 카드를 골라 답장 */
  MiniScene.prototype.tapChatAt = function (nx, ny) {
    if (!this.cards) return { act: 'none' };
    var hit = -1, best = 9;
    for (var i = 0; i < this.cards.length; i++) {
      var m = this.cards[i];
      if (!m || !m.alive) continue;
      var dx = Math.abs(nx - m.nx), dy = Math.abs(ny - m.ny);
      if (dx < 0.44 && dy < 0.115) {
        var d = dx + dy;
        if (d < best) { best = d; hit = i; }
      }
    }
    if (hit < 0) return { act: 'none', cards: this.cards.length };
    var c = this.cards[hit];
    var p = c.g.position;
    if (c.type === 'good') {
      this.burst.spawn(p.x, p.y, p.z, 0x2fae7a, 12, { size: 0.07, speed: 2.4, life: 0.55 });
      this.burst.spawn(p.x, p.y + 0.1, p.z, 0xffffff, 5, { size: 0.05, speed: 1.8, life: 0.4 });
      this.state.pops++;
      this.emit({ k: 'chatGood', text: c.text });
    } else {
      this.burst.spawn(p.x, p.y, p.z, 0xff3d55, 16, { size: 0.09, speed: 3.0, life: 0.6 });
      this.shake = 0.32;
      this.state.bad++;
      this.emit({ k: 'chatBad', text: c.text, who: c.who });
    }
    this.root.remove(c.g);
    c.alive = false;
    c.wait = 0.95;
    this.badInRow = c.type === 'bad' ? 1 : 0;
    return { act: c.type, text: c.text, who: c.who, slot: hit };
  };

  MiniScene.prototype.chatState = function () {
    if (!this.cards) return null;
    var out = [];
    for (var i = 0; i < this.cards.length; i++) {
      var m = this.cards[i];
      if (m && m.alive) out.push({ type: m.type, text: m.text, ny: +m.ny.toFixed(3), nx: +m.nx.toFixed(3), t: +m.t.toFixed(2) });
    }
    return { cards: out, pops: this.state.pops, bad: this.state.bad, miss: this.state.miss };
  };

  /* ---------- 목요일: 몰래 숏폼 — ⬆ 다음 / ➡ 좋아요 / ⬅ 광고 스킵 ---------- */
  var SHORT_LINES = [
    { t: '고양이 3초 요리', c: 0xe0592f, e: 1 },
    { t: '전학생 브이로그', c: 0x3f8ff0, e: 2 },
    { t: '학생 밈 모음', c: 0x7a63e0, e: 3 },
    { t: '하교 노하우', c: 0x2fae7a, e: 4 },
    { t: '급식 리뷰', c: 0xd98a2b, e: 5 },
    { t: '몰래 보는 중', c: 0xd94f8f, e: 2 },
    { t: '월요일 공감', c: 0x2fa6c4, e: 1 },
    { t: '하교길 ASMR', c: 0x9a68d8, e: 6 }
  ];
  var SHORT_ADS = [
    { t: '새 학용품 15초 광고', c: 0xd9a000, e: 7 },
    { t: '키 크는 우유 광고', c: 0xc98a2a, e: 7 },
    { t: '학원 비교 광고', c: 0xb8862a, e: 7 }
  ];
  var MISSION_UI = {
    up: { ic: '▲', label: '다음 영상', hint: '위로 스와이프' },
    right: { ic: '♥', label: '좋아요', hint: '오른쪽 스와이프' },
    left: { ic: '↥', label: '광고 스킵', hint: '왼쪽 스와이프' },
    down: { ic: '▼', label: '저장', hint: '아래로 스와이프' },
    trap: { ic: '✋', label: '기다리기', hint: '넘기지 말고 기다려' },
    dodge: { ic: '▼', label: '숨기', hint: '아래로 급히!' }
  };
  var SEQ_POOL = [['right', 'up'], ['left', 'up'], ['down', 'right'], ['up', 'down']];

  function shortSprite(text, accent, kind) {
    var ad = kind === 7;
    var w = 384, h = 128;
    var tex = VX.canvasTex(w, h, function (g) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = ad ? 'rgba(38,28,8,.94)' : 'rgba(8,10,18,.9)';
      VX.roundRect(g, 8, 8, w - 16, h - 16, 18);
      g.fill();
      if (ad) { g.strokeStyle = '#ffd24a'; g.lineWidth = 4; g.stroke(); }
      var cx = 52, cy = 64, col = '#' + ('000000' + (accent >>> 0).toString(16)).slice(-6);
      g.fillStyle = col;
      if (ad) {
        g.fillRect(cx - 26, cy - 20, 52, 40);
        g.fillStyle = '#2a1f08';
        g.font = '900 26px system-ui,-apple-system,sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('AD', cx, cy);
      } else if (kind === 1) { g.beginPath(); g.arc(cx, cy, 24, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(cx - 8, cy - 7, 3, 0, Math.PI * 2); g.fillStyle = '#0b0f18'; g.fill(); }
      else if (kind === 2) { g.fillRect(cx - 22, cy - 24, 44, 48); g.fillStyle = '#0b0f18'; g.fillRect(cx - 10, cy - 8, 20, 4); }
      else if (kind === 3) { g.beginPath(); g.moveTo(cx - 24, cy + 20); g.lineTo(cx - 8, cy - 22); g.lineTo(cx + 10, cy + 10); g.lineTo(cx + 24, cy - 12); g.lineTo(cx + 24, cy + 20); g.closePath(); g.fill(); }
      else if (kind === 4) { g.fillRect(cx - 24, cy - 6, 48, 12); g.fillRect(cx - 6, cy - 24, 12, 48); }
      else if (kind === 5) { g.beginPath(); g.arc(cx, cy + 6, 18, 0, Math.PI); g.fill(); g.fillRect(cx - 22, cy - 14, 44, 8); }
      else { g.beginPath(); g.moveTo(cx - 12, cy - 20); g.lineTo(cx + 22, cy); g.lineTo(cx - 12, cy + 20); g.closePath(); g.fill(); }
      g.fillStyle = '#f2f6ff';
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = '900 34px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      g.fillText(text, 96, 56);
      g.fillStyle = 'rgba(200,215,240,.75)';
      g.font = '800 22px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      g.fillText(ad ? '광고 · 건너뛰기 가능' : '@jam_official · 조회 ' + (12 + text.length * 7) + '만', 96, 92);
    });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(1.42, 0.47, 1);
    return sp;
  }

  MiniScene.prototype.buildVideo = function () {
    this.scene.background = new THREE.Color(0x1b1226);
    this.scene.fog = new THREE.Fog(0x1b1226, 14, 30);
    this.camera.fov = 41;
    this.camera.position.set(0, 1.95, 6.05);
    this.camera.lookAt(0, 1.9, -0.8);
    this.camera.updateProjectionMatrix();
    this.camX = 0; this.camY = 1.95; this.camZ = 6.9;
    this.dir.position.set(2, 6, 4);

    var R = this.root;
    // 세로 폰: 뒤판 + 화면 + 앞쪽 베젤(카드가 화면 밖으로 나가면 베젤이 가린다)
    VX.box(R, 2.4, 4.3, 0.22, 0x0b0c14, 0, 1.95, -1.66, { rough: 0.55 });
    VX.box(R, 2.06, 3.96, 0.05, 0x120d1c, 0, 1.95, -1.60, { cast: false });
    VX.box(R, 0.2, 4.3, 0.17, 0x0b0c14, -1.1, 1.95, -1.36, { cast: false });
    VX.box(R, 0.2, 4.3, 0.17, 0x0b0c14, 1.1, 1.95, -1.36, { cast: false });
    VX.box(R, 2.4, 0.22, 0.17, 0x0b0c14, 0, 4.0, -1.36, { cast: false });
    VX.box(R, 2.4, 0.22, 0.17, 0x0b0c14, 0, -0.1, -1.36, { cast: false });
    VX.box(R, 0.3, 0.05, 0.08, 0x39456a, 0, 4.0, -1.28, { cast: false });
    // 오른쪽 좋아요·댓글 기둥
    VX.box(R, 0.26, 0.26, 0.26, 0x2a1a34, 1.26, 1.45, -1.2, { cast: false });
    VX.box(R, 0.2, 0.2, 0.2, 0xd94f8f, 1.26, 1.45, -1.12, { emissive: 0x8a1f4a, emissiveIntensity: 0.5, cast: false });
    VX.box(R, 0.24, 0.24, 0.24, 0x22283c, 1.26, 0.92, -1.2, { cast: false });
    VX.box(R, 0.24, 0.24, 0.24, 0x22283c, 1.26, 0.44, -1.2, { cast: false });
    // 진행 바
    VX.box(R, 0.9, 0.05, 0.1, 0x3a2a4a, 0, -0.36, -1.2, { cast: false });
    this.vBar = VX.box(R, 0.02, 0.05, 0.11, 0xffd24a, -0.44, -0.36, -1.19, { emissive: 0xd9a000, emissiveIntensity: 0.7, cast: false });

    // 숏폼 카드 2장(보이는 1장 + 아래 대기 1장, 베젤 뒤에서 올라온다)
    this.cards = [];
    this.cardIdx = 0;
    this.mIdx = 0;
    this.anim = null;
    this.lastMission = '';
    var c0 = this.makeShort(1.95);
    var c1 = this.makeShort(-4.6);
    c1.g.visible = false;
    this.cards.push(c0, c1);
    this.likeN = 0;
    var like = VX.label('♥ 0', '#ff9bd0', { w: 0.72 });
    like.position.set(1.26, 2.02, -1.1);
    R.add(like);
    this.likeLabel = like;

    this.missionTag = null;

    this.state = { swipes: 0, right: 0, left: 0 };
  };

  /* 검증용: 다음 카드의 미션을 강제한다 */
  MiniScene.prototype.forceNext = function (o) {
    if (!o) { this.forced = null; return; }
    var d = o.dir || (o.trap ? 'trap' : o.dodge ? 'dodge' : 'up');
    this.forced = { dir: d, seq: o.seq ? o.seq.slice() : null, trap: !!o.trap, dodge: !!o.dodge };
  };
  /* 검증용: 지금 앞 카드를 강제 미션으로 갈아 끼운다 */
  MiniScene.prototype.forceNow = function (o) {
    if (!this.cards || !this.ok) return false;
    this.forceNext(o);
    for (var i = 0; i < this.cards.length; i++) {
      try { this.root.remove(this.cards[i].g); } catch (e) {}
    }
    var c = this.makeShort(1.95);
    this.cards = [c];
    var nc = this.makeShort(-4.6);
    nc.targetY = -4.6;
    nc.g.visible = false;
    this.cards.push(nc);
    this.anim = null;
    return true;
  };

  MiniScene.prototype.nextMission = function () {
    /* 미션 구성: 위주 + 좋아요/광고/저장 · 연속 패턴 · 트랩(숙제) · 긴급 회피를 섞는다. */
    var st = this.state || { swipes: 0 };
    if (this.forced) {
      var ff = this.forced;
      this.forced = null;
      var outF = { dir: ff.dir || 'up', seq: ff.seq || null, trap: !!ff.trap, dodge: !!ff.dodge };
      if (outF.seq && outF.seq.length) outF.dir = outF.seq[0];
      this.lastMission = outF.dir;
      return outF;
    }
    var n = st.swipes || 0;
    var last = this.lastMission || '';
    var roll = Math.random();
    var out = { dir: 'up', seq: null, trap: false, dodge: false };
    if (n >= 2 && last !== 'trap' && roll < 0.13) { out.trap = true; out.dir = 'trap'; }
    else if (n >= 3 && last !== 'dodge' && roll > 0.13 && roll < 0.25) { out.dodge = true; out.dir = 'dodge'; }
    else if (n >= 3 && roll >= 0.25 && roll < 0.43) {
      var sq = SEQ_POOL[(Math.random() * SEQ_POOL.length) | 0];
      out.seq = sq.slice();
      out.dir = sq[0];
    } else {
      var r2 = Math.random();
      out.dir = r2 < 0.4 ? 'up' : r2 < 0.58 ? 'right' : r2 < 0.74 ? 'left' : 'down';
      if (out.dir === last) out.dir = 'up';
    }
    this.lastMission = out.dir;
    return out;
  };

  MiniScene.prototype.makeShort = function (y) {
    var miss = this.nextMission();
    var mission = miss.dir;
    var ad = mission === 'left';
    var pool = ad ? SHORT_ADS : SHORT_LINES;
    var line = pool[this.cardIdx++ % pool.length];
    if (miss.trap) line = { t: '숙제 검사 · 긴급', c: 0xb8412f, e: 7 };
    else if (miss.dodge) line = { t: '선생님 등장!', c: 0xd94f4f, e: 6 };
    var g = new THREE.Group();
    g.position.set(0, y, -1.52);
    // 영상 배경(색 그라데이션 3단) + 테두리
    var base = new THREE.Color(ad ? 0x3a2a08 : line.c);
    for (var b = 0; b < 3; b++) {
      var col = base.clone().offsetHSL(b * 0.02, 0, 0.18 - b * 0.15).getHex();
      VX.box(g, 1.9, 1.26, 0.05, col, 0, 1.26 - b * 1.26, 0, { emissive: col, emissiveIntensity: 0.12, cast: false });
    }
    VX.box(g, 1.94, 3.82, 0.03, 0x101018, 0, 0, -0.04, { cast: false });
    // 종류별 복셀 소품
    var prop = new THREE.Group();
    prop.position.set(0, 0.35, 0.08);
    g.add(prop);
    var white = 0xf4f7ff, dark = 0x14161f;
    if (miss.trap) {              // 숙제 검사 공책: 숙제장 더미 + 빨간 도장
      VX.box(prop, 0.72, 0.5, 0.14, white, 0, 0, 0, { cast: false });
      VX.box(prop, 0.62, 0.07, 0.16, 0xc9d4e4, 0, 0.12, 0.02, { cast: false });
      VX.box(prop, 0.2, 0.2, 0.16, 0xd93a3a, 0.24, -0.14, 0.06, { cast: false, emissive: 0x6a0a0a, emissiveIntensity: 0.4 });
    } else if (miss.dodge) {      // 선생님 등장: 붉은 경고판
      VX.box(prop, 0.86, 0.56, 0.14, 0x2a0d10, 0, 0, 0, { cast: false, emissive: 0x6a0a12, emissiveIntensity: 0.55 });
      VX.box(prop, 0.1, 0.34, 0.16, 0xff6b6b, 0, 0.04, 0.02, { cast: false, emissive: 0x8a1a1a, emissiveIntensity: 0.7 });
      VX.box(prop, 0.1, 0.1, 0.16, 0xff6b6b, 0, -0.26, 0.02, { cast: false, emissive: 0x8a1a1a, emissiveIntensity: 0.7 });
    } else if (ad) {                     // 광고: 상자 + AD
      VX.box(prop, 0.66, 0.66, 0.2, 0xd9a000, 0, 0, 0, { cast: false, emissive: 0x6b4a00, emissiveIntensity: 0.25 });
      VX.box(prop, 0.5, 0.14, 0.22, 0x2a1f08, 0, 0, 0.02, { cast: false });
      VX.box(prop, 0.14, 0.5, 0.22, 0x2a1f08, 0, 0, 0.02, { cast: false });
    } else if (line.e === 1) {    // 고양이
      VX.box(prop, 0.62, 0.5, 0.16, white, 0, 0, 0, { cast: false });
      VX.box(prop, 0.12, 0.18, 0.06, white, -0.2, 0.3, 0, { cast: false });
      VX.box(prop, 0.12, 0.18, 0.06, white, 0.2, 0.3, 0, { cast: false });
      VX.box(prop, 0.07, 0.07, 0.04, dark, -0.15, 0.06, 0.09, { cast: false });
      VX.box(prop, 0.07, 0.07, 0.04, dark, 0.15, 0.06, 0.09, { cast: false });
      VX.box(prop, 0.07, 0.05, 0.04, 0xe08a9a, 0, -0.03, 0.09, { cast: false });
    } else if (line.e === 2) {    // 사람
      VX.box(prop, 0.3, 0.3, 0.16, 0xf0c49b, 0, 0.22, 0, { cast: false });
      VX.box(prop, 0.46, 0.44, 0.16, 0x2b3650, 0, -0.16, 0, { cast: false });
      VX.box(prop, 0.1, 0.18, 0.04, 0xf4f7ff, 0, 0.02, 0.09, { cast: false });
    } else if (line.e === 3) {    // 밈(지그재그)
      for (var i = 0; i < 4; i++) VX.box(prop, 0.16, 0.16, 0.12, i % 2 ? 0xffd24a : 0xff6b8a, -0.3 + i * 0.2, i % 2 ? 0.1 : -0.1, 0, { cast: false });
    } else if (line.e === 4) {    // 플러스(노하우)
      VX.box(prop, 0.5, 0.14, 0.14, 0x8bf0b8, 0, 0, 0, { cast: false });
      VX.box(prop, 0.14, 0.5, 0.14, 0x8bf0b8, 0, 0, 0, { cast: false });
    } else if (line.e === 5) {    // 그릇(급식)
      VX.box(prop, 0.56, 0.14, 0.18, 0xf4f7ff, 0, -0.06, 0, { cast: false });
      VX.box(prop, 0.36, 0.16, 0.1, 0xd98a2b, 0, 0.1, 0, { cast: false });
    } else {                       // 재생(삼각형)
      VX.box(prop, 0.16, 0.16, 0.12, 0xf4f7ff, -0.08, 0, 0, { cast: false });
      VX.box(prop, 0.16, 0.16, 0.12, 0xf4f7ff, 0.1, 0.08, 0, { cast: false });
      VX.box(prop, 0.16, 0.16, 0.12, 0xf4f7ff, 0.1, -0.08, 0, { cast: false });
    }
    // 자막·채널
    var cap = shortSprite(line.t, line.c, ad ? 7 : line.e);
    cap.position.set(0, -1.28, 0.06);
    g.add(cap);
    // 미션 배지 (카드 위쪽, 방향 아이콘) — 연속·트랩·회피는 문구와 색이 다르다
    var badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.badgeTex(miss), transparent: true, depthWrite: false }));
    badge.scale.set(1.34, 0.44, 1);
    badge.position.set(0, 1.62, 0.12);
    g.add(badge);
    this.root.add(g);
    return {
      g: g, targetY: y, c: line.c, cap: line.t, out: false, outDir: '',
      mission: mission, ad: ad, badge: badge,
      seq: miss.seq ? miss.seq.slice() : null, trap: !!miss.trap, dodge: !!miss.dodge,
      waitT: 0, waitAt: (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000,
      waitNeed: miss.trap ? 1.4 : miss.dodge ? 1.15 : 0
    };
  };

  /* 미션 배지 텍스처: 방향/연속/트랩/회피 */
  MiniScene.prototype.badgeTex = function (miss) {
    var txt, col, line2;
    if (miss.trap) { txt = '✋ 기다려'; col = 'rgba(52,38,8,.94)'; line2 = '#ffd24a'; }
    else if (miss.dodge) { txt = '▼ 숨기!'; col = 'rgba(64,10,16,.94)'; line2 = '#ff9aa1'; }
    else if (miss.seq && miss.seq.length > 1) {
      txt = miss.seq.map(function (d) { return d === 'up' ? '▲' : d === 'right' ? '♥' : d === 'left' ? '⏭' : '▼'; }).join(' ');
      txt += ' 연속';
      col = 'rgba(20,32,54,.94)'; line2 = '#8fd0ff';
    } else if (miss.dir === 'right') { txt = '♥ 좋아요'; col = 'rgba(64,16,40,.94)'; line2 = '#ff9bd0'; }
    else if (miss.dir === 'left') { txt = '⏭ AD SKIP'; col = 'rgba(52,38,8,.94)'; line2 = '#ffd24a'; }
    else if (miss.dir === 'down') { txt = '▼ 저장'; col = 'rgba(10,32,48,.94)'; line2 = '#8fd0ff'; }
    else { txt = '▲ NEXT'; col = 'rgba(10,32,48,.94)'; line2 = '#8fd0ff'; }
    return VX.canvasTex(256, 84, function (gg, w, h) {
      gg.clearRect(0, 0, w, h);
      VX.roundRect(gg, 4, 4, w - 8, h - 8, 22);
      gg.fillStyle = col; gg.fill();
      gg.strokeStyle = line2; gg.lineWidth = 4; gg.stroke();
      gg.fillStyle = line2;
      gg.font = '900 38px "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
      gg.textAlign = 'center'; gg.textBaseline = 'middle';
      gg.fillText(txt, w / 2, h / 2 + 2);
    });
  };

  MiniScene.prototype.updateVideo = function (dt) {
    if (!this.cards) return;
    for (var i = 0; i < this.cards.length; i++) {
      var c = this.cards[i];
      /* 트랩(숙제 메시지)은 기다리면 안전 통과, 긴급 회피는 시간 안에 내리지 못하면 발각 */
      if (!c.out && i === 0 && c.waitNeed > 0) {
        /* 벽시계 기준 — 프레임이 느린 기기에서도 기다리는 시간은 같다 */
        var nowS = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
        /* 위장(공부하는 척) 중에는 화면을 못 보므로 카드 타이머도 멈춘다 */
        if (this.frozen) c.waitAt = (c.waitAt || nowS) + dt;
        c.waitT = Math.max(c.waitT, nowS - (c.waitAt || nowS));
        if (c.badge && c.waitNeed > 0) {
          var left = Math.max(0, c.waitNeed - c.waitT);
          if (c.badge.material && c.badge.material.color) {
            c.badge.material.color.setRGB(1, 1 - left / c.waitNeed * 0.35, 1 - left / c.waitNeed * 0.35);
          }
        }
        if (c.waitT >= c.waitNeed) {
          c.out = true; c.outDir = 'up'; c.autoOut = true;
          this.anim = { t: 0 };
          if (this.cards[1]) this.cards[1].targetY = 1.95;
          if (c.trap) this.burst.spawn(0, 1.2, -1.1, 0x7fe3aa, 10, { size: 0.06, speed: 2.2, life: 0.6 });
          else this.burst.spawn(0, 1.0, -1.1, 0xff6b6b, 10, { size: 0.07, speed: 2.4, life: 0.6 });
          this.emit({ k: c.trap ? 'videoTrapPass' : 'videoDodgeMiss' });
        }
      }
      if (c.out) {
        if (c.outDir === 'up') {
          c.g.position.y += dt * 10;
          c.g.scale.setScalar(Math.max(0.2, c.g.scale.x - dt * 2.2));
        } else if (c.outDir === 'right') {
          c.g.position.x += dt * 5.0;
          c.g.position.y += dt * 0.9;
          c.g.rotation.z -= dt * 2.2;
        } else if (c.outDir === 'left') {
          c.g.position.x -= dt * 5.0;
          c.g.position.y += dt * 0.6;
          c.g.rotation.z += dt * 2.2;
        } else {
          /* down: 화면 아래로 급히 내려 숨기기 */
          c.g.position.y -= dt * 9.5;
          c.g.scale.setScalar(Math.max(0.2, c.g.scale.x - dt * 1.4));
        }
      } else {
        c.g.position.y += (c.targetY - c.g.position.y) * Math.min(1, dt * 10);
        c.g.scale.setScalar(1);
        c.g.visible = c.g.position.y + 1.92 > -0.25;
      }
      if (i === 0 && !c.out) c.g.position.x = Math.sin(this.t * 0.8) * 0.03;
    }
    // 화면 정리
    if (this.cards[0] && this.cards[0].out) {
      var d0 = this.cards[0];
      var far = d0.outDir === 'up' ? d0.g.position.y > 6.2
        : d0.outDir === 'down' ? d0.g.position.y < -5.6
          : Math.abs(d0.g.position.x) > 3.6;
      if (far) {
        var done = this.cards.shift();
        this.root.remove(done.g);
        var nc = this.makeShort(-4.6);
        nc.targetY = -4.6;
        nc.g.visible = false;
        this.cards.push(nc);
        this.anim = null;
      }
    }
    // 좋아요 라벨 통통
    if (this.likeLabel) this.likeLabel.position.y = 2.02 + Math.sin(this.t * 3) * 0.02;
    if (this.vBar) {
      var p = 0.02 + ((this.state.swipes % 10) / 10) * 0.9;
      this.vBar.scale.x = p / 0.02;
      this.vBar.position.x = -0.44 + p / 2;
    }
  };

  /* 방향 스와이프 — 맞으면 카드가 그 방향으로 날아가고, 틀리면 흔들린다.
     down = 저장 · trap(숙제 메시지)은 넘기면 실패 · dodge(선생님)는 아래로 숨기기 · seq = 연속 패턴 */
  MiniScene.prototype.swipeDir = function (dir) {
    if (!this.cards) return { ok: false, busy: true };
    if (this.anim) return { ok: false, busy: true };
    var c = this.cards[0];
    if (!c) return { ok: false, busy: true };
    /* 트랩 카드: 어떤 스와이프든 실패 — 참고 기다리는 게 정답 */
    if (c.trap) {
      c.out = true; c.outDir = dir === 'left' ? 'left' : dir === 'right' ? 'right' : 'up';
      this.anim = { t: 0 };
      if (this.cards[1]) this.cards[1].targetY = 1.95;
      this.shake = 0.3;
      this.burst.spawn(0, 1.2, -1.1, 0xff5c66, 12, { size: 0.08, speed: 2.6, life: 0.5 });
      return { ok: false, reason: 'trap', want: 'wait' };
    }
    /* 긴급 회피 카드: 아래로만 */
    if (c.dodge) {
      if (dir !== 'down') {
        this.shake = 0.24;
        this.burst.spawn(0, 1.4, -1.2, 0xff7a86, 6, { size: 0.05, speed: 1.6, life: 0.35 });
        return { ok: false, reason: 'wrong', want: 'down' };
      }
      c.out = true; c.outDir = 'down';
      this.anim = { t: 0 };
      if (this.cards[1]) this.cards[1].targetY = 1.95;
      this.state.swipes++;
      this.burst.spawn(0, 0.6, -1.1, 0x8fd0ff, 14, { size: 0.07, speed: 2.8, life: 0.6 });
      return { ok: true, dir: 'down', mission: 'down', act: 'dodge' };
    }
    /* 연속 패턴: 순서대로 밀어야 카드가 넘어간다 */
    if (c.seq && c.seq.length >= 1) {
      if (dir !== c.seq[0]) {
        this.shake = 0.2;
        this.burst.spawn(0, 1.4, -1.2, 0xff7a86, 5, { size: 0.05, speed: 1.4, life: 0.35 });
        return { ok: false, reason: 'seq', want: c.seq[0] };
      }
      c.seq.shift();
      this.state.swipes++;
      this.burst.spawn(dir === 'right' ? 1.0 : dir === 'left' ? -0.6 : 0, 1.3, -1.1, 0x8fd0ff, 8, { size: 0.06, speed: 2.2, life: 0.45 });
      if (c.seq.length >= 1) {
        if (c.badge) {
          try {
            c.badge.material.map.dispose();
            c.badge.material.map = this.badgeTex({ dir: c.seq[0], seq: c.seq });
            c.badge.material.needsUpdate = true;
          } catch (e) {}
        }
        return { ok: true, mission: dir, dir: dir, seqLeft: c.seq.length, seq: c.seq.slice() };
      }
      /* 마지막 단계까지 완료 → 카드 넘김 */
      c.out = true; c.outDir = dir;
      this.anim = { t: 0 };
      if (this.cards[1]) this.cards[1].targetY = 1.95;
      this.burst.spawn(0, 1.4, -1.1, 0xffd24a, 14, { size: 0.07, speed: 2.8, life: 0.6 });
      return { ok: true, mission: c.mission, dir: dir, seqLeft: 0, act: 'seqDone' };
    }
    if (dir !== c.mission) {
      this.shake = 0.2;
      this.nudgeDir = dir;
      this.nudgeT = 0.32;
      this.burst.spawn(0, 1.4, -1.2, 0xff7a86, 5, { size: 0.05, speed: 1.4, life: 0.35 });
      return { ok: false, dir: dir, want: c.mission };
    }
    c.out = true;
    c.outDir = dir;
    this.anim = { t: 0 };
    if (this.cards[1]) this.cards[1].targetY = 1.95;
    this.state.swipes++;
    if (dir === 'down') {
      this.state.down = (this.state.down || 0) + 1;
      this.burst.spawn(0, 0.7, -1.1, 0x8fd0ff, 10, { size: 0.06, speed: 2.2, life: 0.5 });
    }
    if (dir === 'right') {
      this.likeN++;
      this.state.right++;
      this.burst.spawn(1.05, 1.3, -1.1, 0xff6fb2, 12, { size: 0.07, speed: 2.6, life: 0.6 });
      if (this.likeLabel) {
        this.likeLabel.material.map.dispose();
        var n = this.likeN;
        this.likeLabel.material.map = VX.canvasTex(256, 72, function (g, w, h) {
          g.clearRect(0, 0, w, h);
          VX.roundRect(g, 8, 10, w - 16, h - 20, 18);
          g.fillStyle = 'rgba(30,12,26,.86)'; g.fill();
          g.strokeStyle = '#ff9bd0'; g.lineWidth = 4; g.stroke();
          g.fillStyle = '#ff9bd0';
          g.font = '800 34px system-ui,-apple-system,sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('♥ ' + n, w / 2, h / 2 + 1);
        });
        this.likeLabel.material.needsUpdate = true;
      }
    } else if (dir === 'left') {
      this.state.left++;
      this.burst.spawn(-0.4, 1.2, -1.1, 0xffd24a, 10, { size: 0.06, speed: 2.2, life: 0.55 });
    } else {
      this.burst.spawn(0, 0.1, -1.15, c.c, 8, { size: 0.06, speed: 2.0, life: 0.5 });
    }
    var next = this.cards[1] ? this.cards[1].mission : '';
    return { ok: true, dir: dir, mission: c.mission, next: next, ad: c.ad };
  };

  MiniScene.prototype.mission = function () {
    if (!this.cards || !this.cards[0]) return { dir: 'up', ad: false };
    var c = this.cards[0];
    var dir = c.seq && c.seq.length ? c.seq[0] : c.mission;
    return {
      dir: dir, ad: !!c.ad, title: c.cap, trap: !!c.trap, dodge: !!c.dodge,
      seq: c.seq ? c.seq.slice() : null, step: c.seq ? c.seq.length : 0,
      left: c.waitNeed > 0 ? +Math.max(0, c.waitNeed - c.waitT).toFixed(2) : null,
      ui: MISSION_UI[c.trap ? 'trap' : c.dodge ? 'dodge' : dir]
    };
  };

  MiniScene.prototype.videoState = function () {
    if (!this.cards) return null;
    return {
      mission: this.mission(), swipes: this.state.swipes, right: this.state.right,
      left: this.state.left, down: this.state.down || 0, like: this.likeN,
      trapsSeen: this.state.traps || 0
    };
  };

  /* =========================================================
     컨트롤러
     ========================================================= */
  function init(opts) {
    try {
      if (opts.officeEl) office = new OfficeScene(opts.officeEl);
      if (opts.miniEl) mini = new MiniScene(opts.miniEl);
    } catch (e) {
      if (window.console && console.warn) console.warn('[3D]', e && e.message);
    }
    if (!started) { started = true; rafId = requestAnimationFrame(loop); }
    return { office: !!(office && office.ok), mini: !!(mini && mini.ok) };
  }

  function setBoss(who, pos, dur) { if (office && office.ok) office.setBoss(who, pos, dur); }
  function begin(bosses) { if (office && office.ok) office.begin(bosses); }
  function setStage(kind) {
    if (office && office.ok) office.setStage(kind);
    if (mini && mini.ok) mini.buildStage(kind);
  }
  function caught() { if (office && office.ok) office.beginCaught(); }
  function reveal() { if (office && office.ok) office.reveal(); }
  function release() { if (office && office.ok) office.reset(); }
  function tap(nx, ny) {
    if (!mini || !mini.ok) return;
    if (mini.kind === 'jump') mini.tapJump();
    else if (mini.kind === 'chart') mini.tapChart();
    else if (mini.kind === 'chat') mini.tapChatAt(nx == null ? 0.5 : nx, ny == null ? 0.5 : ny);
    else if (mini.kind === 'video') return;
    else if (mini.kind === 'snack') mini.tapSnack();
    else if (mini.kind === 'fish') mini.tapFish();
    else if (mini.kind === 'toon') mini.tapToon();
    else if (mini.kind === 'nap') return;
    else mini.smash('good');
  }
  function swipe(dir) {
    if (!mini || !mini.ok) return { ok: false, busy: true };
    if (mini.kind === 'video') return mini.swipeDir(dir || 'up');
    tap();
    return { ok: false, busy: true };
  }
  function coinTap() { return (mini && mini.ok && mini.kind === 'chart') ? mini.coinTap() : { act: 'none' }; }
  function coinState() { return (mini && mini.ok && mini.kind === 'chart') ? mini.coinState() : null; }
  function coinDebug(o) { return (mini && mini.ok) ? mini.coinDebug(o) : null; }
  function setFrozen(v) { if (mini && mini.ok) mini.setFrozen(v); }
  function cine(kind, dur) { if (office && office.ok) office.setCine(kind, dur); }
  function cineOff() { if (office && office.ok) office.clearCine(); }
  function cineShot(kind) { return (office && office.ok) ? office.cineShot(kind) : ''; }
  function secondMark(who, on) { if (office && office.ok) office.markSecond(who, on); }
  function setMiniActive(on) { if (mini && mini.ok) mini.setActive(on); }
  function setActive(on) { if (office && office.ok) office.active = !!on; }
  function snapshot(pose) { return (office && office.ok) ? office.snapshot(pose) : ''; }
  /* 컷신: 교실 캔버스를 전체 화면 레이어로 옮겨 실시간 3D로 돌린다 */
  var officeHome = null;
  function cineMount(el) {
    if (!office || !office.ok || !el || !office.canvas) return false;
    if (!officeHome) officeHome = office.host;
    try {
      el.appendChild(office.canvas);
      office.host = el;
      office.resize();
      return true;
    } catch (e) { return false; }
  }
  function cineUnmount() {
    if (!office || !office.ok || !office.canvas) return false;
    var h = officeHome || (typeof document !== 'undefined' ? document.getElementById('office3d') : null);
    if (!h) return false;
    try {
      h.appendChild(office.canvas);
      office.host = h;
      office.resize();
      return true;
    } catch (e) { return false; }
  }
  function anchor(who) { return (office && office.ok) ? office.anchor(who) : { on: false, x: 0.5, y: 0.45 }; }
  function cineResize() { if (office && office.ok) office.resize(); }
  function cineFreeze(k) {
    if (!office || !office.ok || !office.cineKind) return false;
    office.cineHold = Math.max(0, Math.min(1, Number(k) || 0));
    office.cineT = office.cineHold * office.cineDur;
    office.cineCamera(office.cineHold);
    return true;
  }

  function cineProgress() {
    if (!office || !office.ok || !office.cineKind) return 1;
    return Math.max(0, Math.min(1, office.cineT / Math.max(0.001, office.cineDur)));
  }
  function pollEvents() { return (mini && mini.ok) ? mini.poll() : []; }
  function setIntensity(v) { if (mini && mini.ok) mini.intensity = Math.max(0, Math.min(1, Number(v) || 0)); }
  function setPace(gait, gaze) { if (office && office.ok) office.setPace(gait, gaze); }
  function drama(kind) { if (office && office.ok) office.drama(kind); }
  function gazeState() { return (office && office.ok) ? { deg: office.gazeDeg, gait: office.gait, on: !!(office.gazeMesh && office.gazeMesh.visible) } : null; }
  function tapJump() { return (mini && mini.ok && mini.kind === 'jump') ? mini.tapJump() : { act: 'none' }; }
  function tapChat(nx, ny) { return (mini && mini.ok && mini.kind === 'chat') ? mini.tapChatAt(nx, ny) : { act: 'none' }; }
  function smash(q) { return (mini && mini.ok && mini.kind === 'shop') ? mini.smash(q) : null; }
  function napHit(q) { if (mini && mini.ok && mini.kind === 'nap') mini.napHit(q); }
  function tapSnack() { return (mini && mini.ok && mini.kind === 'snack') ? mini.tapSnack() : { act: 'none' }; }
  function tapFish() { return (mini && mini.ok && mini.kind === 'fish') ? mini.tapFish() : { act: 'none' }; }
  function tapToon() { return (mini && mini.ok && mini.kind === 'toon') ? mini.tapToon() : { act: 'none' }; }
  function toonState() { return (mini && mini.ok && mini.kind === 'toon' && mini.panels) ? mini.panels.map(function (p) { return [+(p.position.y - 0.3).toFixed(2), p.userData.k, !!p.userData.done]; }) : null; }
  function fishState() { return (mini && mini.ok && mini.kind === 'fish' && mini.fish) ? { st: mini.fish.st, t: mini.fish.t, what: mini.fish.what, age: mini.fish.age || 0 } : null; }
  function swipeDir(dir) { return (mini && mini.ok && mini.kind === 'video') ? mini.swipeDir(dir) : { ok: false, busy: true }; }
  function mission() { return (mini && mini.ok && mini.kind === 'video') ? mini.mission() : null; }
  function jumpState() { return (mini && mini.ok) ? mini.jumpState() : null; }
  function chatState() { return (mini && mini.ok) ? mini.chatState() : null; }
  function videoState() { return (mini && mini.ok) ? mini.videoState() : null; }
  function status() {
    return {
      office: !!(office && office.ok), mini: !!(mini && mini.ok),
      kind: mini ? mini.kind : '', active: mini ? mini.active : false,
      boss: office ? office.checker : '', mode: office ? office.mode : ''
    };
  }

  return {
    init: init, setBoss: setBoss, begin: begin, setStage: setStage, caught: caught, reveal: reveal,
    release: release, tap: tap, setMiniActive: setMiniActive, setActive: setActive, snapshot: snapshot,
    status: status,
    swipe: swipe, coinTap: coinTap, coinState: coinState, coinDebug: coinDebug, setFrozen: setFrozen,
    cine: cine, cineOff: cineOff, cineShot: cineShot, secondMark: secondMark,
    cineMount: cineMount, cineUnmount: cineUnmount, anchor: anchor, cineResize: cineResize, cineProgress: cineProgress, cineFreeze: cineFreeze,
    pollEvents: pollEvents, setIntensity: setIntensity, setPace: setPace, drama: drama, gazeState: gazeState,
    tapJump: tapJump, tapChat: tapChat, smash: smash, swipeDir: swipeDir, mission: mission,
    napHit: napHit, tapSnack: tapSnack, tapFish: tapFish, fishState: fishState, tapToon: tapToon, toonState: toonState,
    jumpState: jumpState, chatState: chatState, videoState: videoState,
    office: function () { return office; }, mini: function () { return mini; }
  };
})();
