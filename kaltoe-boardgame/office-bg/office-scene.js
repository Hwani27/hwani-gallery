/* ===== 칼퇴 보드게임 메뉴 배경 — 부장님 몰래 딴짓하기 사무실 3D 장면 =====
   원본: hwani-gallery/slacking-off/js/scene3d.js 의 OfficeScene 부분을 그대로 옮겼다
   (미니게임·컨트롤러는 빼고, 렌더러 옵션만 저전력·해상도 상한을 바꿀 수 있게 했다).
   돌리는 일은 office-bg.js 가 맡는다. */
var OfficeBgScene = (function () {
  'use strict';
  /* 메뉴·대기 화면에서 잼대리가 서는 자리. 가로 화면 카메라(사무실 오른쪽 앞)에서
     앞쪽 회색 파티션(z=1.85~1.95)이 몸통을 가로질러 관통한 것처럼 보이던 자리(1.35, 1.55)를
     파티션 앞쪽으로 조금 당기고 보도 안쪽으로 살짝 옮겼다. 파티션·책상 어느 것도 몸과 겹치지 않는다. */
  var JAMDAERI_HOME = { x: 1.28, z: 2.05 };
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
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.OBG_SNAP, powerPreference: 'low-power' });
    } catch (e) {
      try { this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }); } catch (e2) { return; }
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.OBG_DPR || 1.4));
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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.OBG_DPR || 1.4));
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
    /* CC0 타일 사진이 도착하면 바닥만 갈아 끼운다 (색은 사무실 야간 톤으로) */
    if (window.TX) TX.want(floorMat, 'tile', [4.2, 8], 'both', 0xaebdd8);
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 15.4), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -1.4);
    floor.receiveShadow = true;
    S.add(floor);

    // 복도 카펫
    VX.box(S, 1.55, 0.012, 8.6, 0x243a5c, 0.05, 0.012, -2.7, { cast: false, receive: true, tex: 'carpet', tr: [1.6, 8] });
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
    VX.box(S, 7.6, 3.05, 0.24, 0x252f3f, 0, 1.52, -7.2, { tex: 'plaster', tr: [3.4, 1.4] });
    VX.box(S, 0.24, 3.05, 15.4, 0x232d3c, -3.7, 1.52, -1.4, { tex: 'plaster', tr: [7, 1.4] });
    VX.box(S, 0.24, 3.05, 15.4, 0x232d3c, 3.7, 1.52, -1.4, { tex: 'plaster', tr: [7, 1.4] });
    VX.box(S, 7.6, 0.14, 0.1, 0x475570, 0, 0.08, -7.06);
    // 벽 하단 몰딩
    VX.box(S, 0.06, 1.0, 15.2, 0x323d4f, -3.56, 0.5, -1.4, { cast: false });
    VX.box(S, 0.06, 1.0, 15.2, 0x323d4f, 3.56, 0.5, -1.4, { cast: false });

    // 부장실 문
    VX.box(S, 1.62, 2.3, 0.16, 0x4d5d78, -1.35, 1.15, -7.06, { tex: 'wood', tm: 'relief', tr: [1.4, 2] });
    VX.box(S, 1.3, 2.08, 0.1, 0x36445b, -1.35, 1.04, -7.0, { tex: 'wood', tm: 'relief', tr: [1.2, 1.8] });
    VX.box(S, 0.98, 0.7, 0.04, 0x7fb6d6, -1.35, 1.62, -6.94, { rough: 0.25, metal: 0.2 });
    VX.box(S, 0.06, 0.9, 0.03, 0x2b374a, -1.35, 0.62, -6.94);
    VX.box(S, 0.1, 0.1, 0.16, 0xd7a93f, -1.95, 1.0, -6.9, { metal: 0.7, rough: 0.3 });
    /* 4개국어 간판 — 글자와 글꼴은 VX.textTex 가 현재 언어(I18N.t · Pretendard/KaltoeJP/KaltoeTC)로 그린다.
       간판 오른쪽 끝은 문틀에 가리므로 글자 폭을 좁혀(maxW) 어떤 언어든 글자가 다 보이게 한다. */
    var doorSign = VX.flatText('부장실', { w: 512, h: 128, color: '#ffe6a6', bg: 'rgba(16,22,32,.9)', stroke: 'rgba(255,210,74,.7)', lw: 6, wu: 0.86, hu: 0.22, maxW: 380 });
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
    clock.position.set(0.45, 2.3, -7.05);
    S.add(clock);
    // 회사 시각을 가리키게 다시 그린다 (office-bg.js 가 때맞춰 부른다)
    this.setClock = function (face) { face(clockTex.image.getContext('2d'), 192, { face: '#e9eef8', rim: '#2a3342', tick: '#3b4758', hand: '#1f2733', pin: '#c23b45' }); clockTex.needsUpdate = true; };

    var sign = VX.flatText('야근 금지', { w: 512, h: 160, color: '#ffe27a', bg: 'rgba(18,24,34,.92)', stroke: 'rgba(255,210,74,.55)', lw: 6, wu: 1.24, hu: 0.38 });
    sign.position.set(2.05, 2.16, -7.05);
    S.add(sign);

    // 형광등
    this.lamps = [];
    for (var zi = 0; zi < 3; zi++) {
      var z = 1.2 - zi * 3.2;
      VX.box(S, 1.8, 0.09, 0.3, 0xfff2c4, 0, 3.0, z, { emissive: 0xfff0c0, emissiveIntensity: 1.5, cast: false });
      var pl = new THREE.PointLight(0xffe7b8, 0.5, 9, 2);
      pl.position.set(0, 2.85, z);
      S.add(pl);
      this.lamps.push(pl);
    }
    // 문 앞 조명
    var doorLight = new THREE.PointLight(0xffd9a0, 0.45, 6, 2);
    doorLight.position.set(-1.3, 2.1, -6.4);
    S.add(doorLight);

    /* ---- 분위기 조명 레이어: 빛 웅덩이 · 모니터 글로우 · 노을 창 · 바닥 반사 스트릭 ----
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
    /* 부장실 문 앞 따뜻한 웅덩이 */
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
    var sunLight = new THREE.PointLight(0xff9a54, 0.38, 7, 2);
    sunLight.position.set(3.1, 1.9, -4.55);
    S.add(sunLight);
    this.sunLight = sunLight;

    // 파티션(앞쪽 큐비클)
    var partMat = 0x3f4c60;
    [-1, 1].forEach(function (sx) {
      var x = sx * 2.6;
      VX.box(S, 2.1, 0.82, 0.1, partMat, x, 0.42, 1.9, { tex: 'concrete', tr: [2, 0.8] });
      VX.box(S, 2.16, 0.06, 0.16, 0x4c5a70, x, 0.86, 1.9);
      VX.box(S, 1.8, 0.4, 0.03, 0x333f51, x, 0.46, 1.845, { cast: false });
      VX.box(S, 0.18, 0.18, 0.02, 0xffe27a, x - 0.5, 0.64, 1.84, { cast: false });
      VX.box(S, 0.16, 0.16, 0.02, 0x9ee0ff, x + 0.62, 0.68, 1.84, { cast: false });
    });

    // 중간 복도변 파티션(깊이감)
    [-1, 1].forEach(function (sx) {
      var x = sx * 2.75;
      VX.box(S, 1.5, 0.78, 0.09, 0x3a4659, x, 0.4, -3.4, { tex: 'concrete', tr: [1.6, 0.8] });
      VX.box(S, 1.56, 0.06, 0.14, 0x4b5870, x, 0.82, -3.4);
      VX.box(S, 1.2, 0.36, 0.02, 0x2f3a4b, x, 0.44, -3.455, { cast: false });
      VX.box(S, 0.34, 0.26, 0.2, 0x1d2430, x, 0.96, -3.45);
      VX.box(S, 0.3, 0.22, 0.02, 0x5f9bc4, x, 0.96, -3.335, { emissive: 0x2f6f9a, emissiveIntensity: 0.5, cast: false });
      var mg2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: self2.glowTex, color: 0x6fc2f2, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
      mg2.scale.set(0.72, 0.56, 1); mg2.position.set(x, 0.96, -3.28); mg2.renderOrder = 3; S.add(mg2);
      (self2.monGlows = self2.monGlows || []).push(mg2);
    });

    // 왼쪽 큐비클. 모니터 화면은 복도(+X)를 보고, 빈 의자는 그 화면을 본다.
    (function () {
      var dx = -2.85;
      VX.box(S, 1.0, 0.07, 1.3, 0x7a5b3e, dx, 0.72, -0.4, { tex: 'wood', tr: [1, 1.3] });
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx - 0.42, 0.36, -0.9);
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx + 0.42, 0.36, -0.9);
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx - 0.42, 0.36, 0.1);
      VX.box(S, 0.06, 0.72, 0.06, 0x4f3d29, dx + 0.42, 0.36, 0.1);
      VX.box(S, 0.06, 0.42, 0.06, 0x1d2430, dx + 0.2, 0.94, -0.15);
      VX.box(S, 0.08, 0.36, 0.58, 0x1d2430, dx + 0.22, 1.08, -0.15);
      VX.box(S, 0.02, 0.28, 0.5, 0x67b6e6, dx + 0.26, 1.08, -0.15, { emissive: 0x2f6f9a, emissiveIntensity: 0.55, cast: false });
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
      VX.box(g, 0.52, 0.46, 0.06, 0x1d2430, 0, 1.36, 1.02);
      VX.box(g, 0.44, 0.36, 0.015, screen, 0, 1.36, 0.985, { emissive: screen, emissiveIntensity: 0.4, cast: false });
      var mg3 = new THREE.Sprite(new THREE.SpriteMaterial({ map: self2.glowTex, color: 0x7cc4f5, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
      mg3.scale.set(0.95, 0.78, 1); mg3.position.set(0, 1.36, 0.92); mg3.renderOrder = 3; g.add(mg3);
      (self2.monGlows = self2.monGlows || []).push(mg3);
      VX.box(g, 0.38, 0.025, 0.14, 0x232a34, 0, 1.01, 0.58);
      VX.officeChair(S, seat.x, seat.z, seat.yaw);
    };
    station(this.seats.jamintern, 0x3a78c8);
    station(this.seats.jamdaeri, 0x3a78c8);
    VX.officeChair(S, -2.15, -0.15, -Math.PI / 2);

    // 복도 쪽 서류 캐비닛
    VX.box(S, 0.6, 1.15, 0.9, 0x59677e, 3.15, 0.58, -2.2, { tex: 'metal', tm: 'relief', tr: [0.6, 1.1] });
    VX.box(S, 0.62, 0.05, 0.92, 0x7b8ba6, 3.15, 0.63, -2.2, { cast: false });
    VX.box(S, 0.62, 0.05, 0.92, 0x7b8ba6, 3.15, 0.95, -2.2, { cast: false });

    // 화분
    var plant = new THREE.Group();
    plant.position.set(2.85, 0, -6.35);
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

    // 정수기 · 프린터
    VX.box(S, 0.6, 0.95, 0.55, 0xdfe6f2, -3.05, 0.47, -4.4);
    VX.box(S, 0.34, 0.5, 0.34, 0x7fb6e6, -3.05, 1.17, -4.4, { rough: 0.3 });
    VX.box(S, 0.14, 0.1, 0.1, 0x2a6fa8, -3.05, 0.78, -4.12);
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
    /* 모니터 빛이 얼굴·책상에 번지는 약한 청색광(하나만, 깜빡임은 update에서) */
    this.monLight = new THREE.PointLight(0x7cc4f5, 0.3, 3.4, 2);
    this.monLight.position.set(2.35, 1.45, 0.35);
    S.add(this.monLight);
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
        name: '잼부장', color: '#ffd24a',
        look: { suit: 0x243656, shirt: 0xf7f4ee, shoe: 0x141820, tie: 0xb4332a, hair: 0x1a1614, badge: 0xf0cf7a, scale: 1.0, pat: 2, boss: true },
        start: { x: -0.25, z: -6.15 }
      },
      jamsajang: {
        name: '잼사장', color: '#bda8ff',
        look: { suit: 0x3b3160, tie: 0xd7a93f, hair: 0xa9aebb, bald: true, badge: 0xbda8ff, scale: 1.04 },
        start: { x: 1.55, z: -6.35 }
      },
      jamdaeri: {
        name: '잼대리', color: '#69d8ff',
        look: { suit: 0x3f7893, shirt: 0xdff4ff, tie: false, hair: 0x4a3524, badge: 0x69d8ff, scale: 0.94 },
        start: { x: JAMDAERI_HOME.x, z: JAMDAERI_HOME.z }
      },
      /* 엔딩 컷신용 주인공(잼인턴) — 평소엔 숨겨 두고 칼퇴 연출에서만 걷는다 */
      jamintern: {
        name: '잼인턴', color: '#ffb3c8',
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
        // 잼대리 치킨(수요일)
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

  /* 부장님 시선(감시 부채꼴) — 요일마다 각도가 넓어진다(52°→100°) */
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

  /* 연출: 위기 경보 · 들킴 · 칼퇴 때 카메라가 반응한다 */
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
      if (k === 'jamdaeri') { c[k].root.position.set(JAMDAERI_HOME.x, 0, JAMDAERI_HOME.z); c[k].visible = true; c[k].target = { x: JAMDAERI_HOME.x, z: JAMDAERI_HOME.z }; }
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
      // 커피 타러 간 줄 알았는데… 옆문에서 급복귀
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

  /* 인트로 3앵글: ① 사무실 전체 와이드 → ② 복도 끝 부장님 줌인 → ③ 책상 오버더숄더 */
  var CINE_INTRO = [
    shot([-2.45, 2.7, 7.15], [-1.7, 2.42, 6.1], [-0.1, 1.12, -1.5], [-0.3, 1.2, -2.7], 49, 43),
    shot([1.25, 2.2, 4.5], [0.52, 1.74, 2.8], [-0.35, 1.3, -3.4], [-0.45, 1.36, -2.05], 43, 31),
    shot([-0.15, 2.15, 5.7], [0.1, 2.02, 5.25], [2.45, 1.28, 0.05], [2.5, 1.24, -0.05], 40, 36)
  ];
  /* 엔딩 3앵글: ① 부장님 로우앵글 → ② 잼인턴 퇴근 트래킹 → ③ 회전·줌아웃 와이드 */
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
      this.lamps[cli].intensity = 0.5;
      if (this.lamps[cli].color) this.lamps[cli].color.setHex(0xffe7b8);
    }
    if (this.scene.fog) { this.scene.fog.near = 8; this.scene.fog.far = 20; }
    if (kind === 'intro') {
      /* 사무실 전체가 살아 움직인다: 부장님 복도 진입, 대리는 지나가고, 인턴은 타자 중 */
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
      /* 금요일·토요일 퇴근 — 카메라 회전·줌아웃 + 잼인턴이 복도를 걸어 나간다 */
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
      L.intensity = 0.5;
      if (L.color) L.color.setHex(0xffe7b8);
    }
    for (var lk2 in c) { if (c[lk2].label) c[lk2].label.visible = true; }
    try { if (this.renderer) this.renderer.toneMappingExposure = 1.04; } catch (e) {}
    this.setCamera(0);
  };

  /* 두 번째 상사(잼사장) 합동 감시 표시 */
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

      // 잼대리: 수요일엔 치킨 흔들기. 의자에 앉은 컷신에서는 앉은 자세를 유지한다.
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

    /* ---- 부장님 접근 긴장 조명: 기존 감시 상태(mode)에 연동 ----
       warn/peek/rush/sneak/caught일수록 형광등이 차갑게 어두워지고 가끔 깜빡이며,
       안개가 좁아지고 모니터 빛만 상대적으로 도드라진다. 컷신 중에는 건너뛴다. */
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
        TL.intensity = 0.5 * (1 - tn * 0.42) * flick;
        if (TL.color) TL.color.setHSL(0.105 - tn * 0.045, 0.62 - tn * 0.3, 0.72 - tn * 0.1);
      }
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
      if (this.sunLight) this.sunLight.intensity = 0.38 * (1 - tn * 0.45);
      if (this.winGlow) this.winGlow.material.opacity = 0.3 * (1 - tn * 0.4);
    }
    /* 모니터 빛 깜빡임(화면 내용 바뀌는 느낌) */
    if (this.monLight) this.monLight.intensity = 0.3 + Math.sin(this.t * 9.3) * 0.035 + Math.sin(this.t * 23.7) * 0.025;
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
        /* 퇴근 연출: 형광등이 밝아지고 따뜻해지며, 파티클이 터진다 */
        for (var li = 0; li < (this.lamps || []).length; li++) {
          var L = this.lamps[li];
          L.intensity = 0.5 + p * 0.85;
          if (L.color) L.color.setHSL(0.105, 0.62, 0.58 + p * 0.1);
        }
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
    /* 시선 부채꼴: 경고 중인 상사 발밑에 표시 */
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

    /* 연출 카메라: 경보·발각·칼퇴 순간의 푸시/풀백 */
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

  return OfficeScene;
})();
