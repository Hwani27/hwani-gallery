/* ==========================================================================
   EV 배터리팩 3D 분해 스튜디오 — Three.js 스튜디오 엔진
   스케이트보드 팩 적층 · 분해 뷰 · 냉각/충전 흐름 · 부품 픽킹 · 라벨
   ========================================================================== */
(function () {
  'use strict';

  var D = window.STUDIO_DATA;
  var PI = Math.PI;

  /* ------------------------------------------------------------------ utils */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function damp(a, b, lambda, dt) { return lerp(a, b, 1 - Math.exp(-lambda * dt)); }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function canvasTexture(c, opts) {
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (opts && opts.repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(opts.repeat[0], opts.repeat[1]);
    }
    return t;
  }

  /* ------------------------------------------------------- procedural maps */
  function concreteCanvas() {
    var s = 1024, c = makeCanvas(s, s), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#1a1e24');
    g.addColorStop(0.5, '#14181d');
    g.addColorStop(1, '#101318');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    for (var i = 0; i < 90; i++) {
      var r = 40 + Math.random() * 190;
      var rad = x.createRadialGradient(Math.random() * s, Math.random() * s, 0, Math.random() * s, Math.random() * s, r);
      rad.addColorStop(0, 'rgba(255,255,255,' + (Math.random() * 0.045).toFixed(3) + ')');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rad; x.fillRect(0, 0, s, s);
    }
    var img = x.getImageData(0, 0, s, s), d = img.data;
    for (var j = 0; j < d.length; j += 4) {
      var n = (Math.random() - 0.5) * 11;
      d[j] += n; d[j + 1] += n; d[j + 2] += n;
    }
    x.putImageData(img, 0, 0);
    x.strokeStyle = 'rgba(8,10,13,0.5)'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(0, s / 2); x.lineTo(s, s / 2); x.stroke();
    x.beginPath(); x.moveTo(s / 2, 0); x.lineTo(s / 2, s); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.04)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, s / 2 + 4); x.lineTo(s, s / 2 + 4); x.stroke();
    return c;
  }

  function cellCanvas() {
    var s = 512, c = makeCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = '#232c37'; x.fillRect(0, 0, s, s);
    var cols = 6, rows = 4, pad = 7;
    var cw = (s - pad * (cols + 1)) / cols, ch = (s - pad * (rows + 1)) / rows;
    for (var r = 0; r < rows; r++) {
      for (var k = 0; k < cols; k++) {
        var g = x.createLinearGradient(0, pad + r * (ch + pad), 0, pad + r * (ch + pad) + ch);
        g.addColorStop(0, '#46586b');
        g.addColorStop(0.42, '#33424f');
        g.addColorStop(1, '#252f3a');
        x.fillStyle = g;
        x.fillRect(pad + k * (cw + pad), pad + r * (ch + pad), cw, ch);
        x.strokeStyle = 'rgba(130,205,235,0.16)'; x.lineWidth = 1.4;
        x.strokeRect(pad + k * (cw + pad) + 0.5, pad + r * (ch + pad) + 0.5, cw - 1, ch - 1);
        x.fillStyle = 'rgba(150,220,250,0.10)';
        x.fillRect(pad + k * (cw + pad) + 5, pad + r * (ch + pad) + 5, cw - 10, 4);
      }
    }
    x.fillStyle = 'rgba(214,152,92,0.55)';
    for (var b = 0; b <= rows; b++) x.fillRect(0, pad + b * (ch + pad) - 2, s, 2.4);
    return c;
  }

  function brushedCanvas() {
    var s = 512, c = makeCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = '#7a838d'; x.fillRect(0, 0, s, s);
    for (var i = 0; i < 2400; i++) {
      var y = Math.random() * s;
      x.strokeStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255,' : '0,0,0,') + (Math.random() * 0.1).toFixed(3) + ')';
      x.lineWidth = Math.random() * 1.3;
      x.beginPath(); x.moveTo(0, y); x.lineTo(s, y + (Math.random() - 0.5) * 2); x.stroke();
    }
    return c;
  }

  function brushedDarkCanvas() {
    var s = 512, c = makeCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = '#4a525c'; x.fillRect(0, 0, s, s);
    for (var i = 0; i < 2000; i++) {
      var y = Math.random() * s;
      x.strokeStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255,' : '0,0,0,') + (Math.random() * 0.09).toFixed(3) + ')';
      x.lineWidth = Math.random() * 1.2;
      x.beginPath(); x.moveTo(0, y); x.lineTo(s, y + (Math.random() - 0.5) * 2); x.stroke();
    }
    return c;
  }

  function glowSprite() {
    var s = 128, c = makeCanvas(s, s), x = c.getContext('2d');
    var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.62)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function textTexture(text, opt) {
    opt = opt || {};
    var w = opt.w || 512, h = opt.h || 128, c = makeCanvas(w, h), x = c.getContext('2d');
    if (opt.bg) { x.fillStyle = opt.bg; x.fillRect(0, 0, w, h); }
    x.font = (opt.weight || '600') + ' ' + (opt.size || 46) + 'px "Pretendard","Malgun Gothic","Noto Sans CJK KR",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = opt.color || '#ffffff';
    if (opt.spacing) {
      var chars = String(text).split('');
      var widths = chars.map(function (ch) { return x.measureText(ch).width + opt.spacing; });
      var total = widths.reduce(function (a, b) { return a + b; }, 0) - opt.spacing;
      var cx = (w - total) / 2;
      chars.forEach(function (ch, i) { x.fillText(ch, cx + widths[i] / 2, h / 2); cx += widths[i]; });
    } else {
      x.fillText(text, w / 2, h / 2);
    }
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  /* ------------------------------------------------------------- geometry */
  function roundedRectShape(w, h, r) {
    r = Math.min(r, Math.min(w, h) / 2 - 0.0005);
    var s = new THREE.Shape();
    var x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function roundedBoxGeo(w, h, d, r, bev) {
    r = r || 0.03; bev = bev == null ? 0.005 : bev;
    var depth = Math.max(h - 2 * bev, 0.004);
    var geo = new THREE.ExtrudeGeometry(roundedRectShape(w, d, r), {
      depth: depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev,
      bevelSegments: 2, curveSegments: 5, steps: 1
    });
    geo.rotateX(-PI / 2);
    geo.center();
    return geo;
  }

  function tubeGeo(points, radius, seg) {
    var curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.2);
    return new THREE.TubeGeometry(curve, seg || Math.max(18, points.length * 10), radius, 7, false);
  }

  /* ----------------------------------------------------------- mesh helpers */
  function mesh(geo, mat, shadows) {
    var m = new THREE.Mesh(geo, mat);
    m.castShadow = shadows !== false;
    m.receiveShadow = shadows !== false;
    return m;
  }
  function box(parent, mat, w, h, d, x, y, z, rx, ry, rz) {
    var m = mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }
  function rbox(parent, mat, w, h, d, r, x, y, z) {
    var m = mesh(roundedBoxGeo(w, h, d, r), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  }
  function cyl(parent, mat, r1, r2, h, x, y, z, seg, axis) {
    var m = mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 16), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (axis === 'x') m.rotation.z = PI / 2;
    else if (axis === 'z') m.rotation.x = PI / 2;
    parent.add(m);
    return m;
  }
  function tube(parent, mat, pts, radius, seg) {
    var m = mesh(tubeGeo(pts, radius || 0.012, seg), mat);
    parent.add(m);
    return m;
  }
  function plate(parent, text, w, h, x, y, z, ry, color, rx) {    var tex = textTexture(text, { w: 512, h: 128, size: 46, weight: '700', spacing: 3, color: color || '#dceefb' });
    var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx || 0, ry || 0, 0);
    parent.add(m);
    return m;
  }

  /* ------------------------------------------------------------- materials */
  var M = {};
  var SOFT = false;              // 소프트웨어 렌더(swiftshader 등) 감지 시 단순 재질 사용
  function std(o) {
    if (!SOFT) {
      var m0 = new THREE.MeshStandardMaterial(o);
      // 헥스 색은 sRGB 기준으로 쓴 값이므로 선형으로 변환해 밝기 왜곡을 막는다
      if (o.color !== undefined && m0.color) m0.color.convertSRGBToLinear();
      if (o.emissive !== undefined && m0.emissive) m0.emissive.convertSRGBToLinear();
      return m0;
    }
    var c = {
      color: o.color, map: o.map, transparent: o.transparent, opacity: o.opacity,
      side: o.side, emissive: o.emissive, depthWrite: o.depthWrite
    };
    for (var k in c) if (c[k] === undefined) delete c[k];
    var m = new THREE.MeshLambertMaterial(c);
    if (o.color !== undefined && m.color) m.color.convertSRGBToLinear();
    if (o.emissive !== undefined && m.emissive) m.emissive.convertSRGBToLinear();
    return m;
  }
  function buildMaterials() {
    var brushed = canvasTexture(brushedCanvas(), { repeat: [2, 2] });
    var brushedDark = canvasTexture(brushedDarkCanvas(), { repeat: [2, 2] });
    var cells = canvasTexture(cellCanvas());

    M.floor = std({ map: canvasTexture(concreteCanvas(), { repeat: [6, 4] }), roughness: 0.94, metalness: 0.04 });
    M.lid = std({ map: brushed, color: 0x8a95a1, metalness: 0.86, roughness: 0.42, envMapIntensity: 0.55 });
    M.lidDark = std({ map: brushedDark, color: 0x66707b, metalness: 0.84, roughness: 0.5, envMapIntensity: 0.5 });
    M.case = std({ map: brushedDark, color: 0x7b858f, metalness: 0.82, roughness: 0.48, envMapIntensity: 0.5 });
    M.caseInner = std({ color: 0x3a434e, metalness: 0.6, roughness: 0.68 });
    M.module = std({ map: cells, roughness: 0.6, metalness: 0.32, envMapIntensity: 0.4 });
    M.moduleFrame = std({ color: 0x4b5764, metalness: 0.55, roughness: 0.62 });
    M.copper = std({ color: 0xc98346, metalness: 0.95, roughness: 0.33, envMapIntensity: 0.7 });
    M.alubar = std({ color: 0xc3ccd6, metalness: 0.92, roughness: 0.36, envMapIntensity: 0.7 });
    M.cool = std({ color: 0x2c4e5c, metalness: 0.62, roughness: 0.52, envMapIntensity: 0.45 });
    M.hose = std({ color: 0x27313a, metalness: 0.2, roughness: 0.85 });
    M.pcb = std({ color: 0x1b4038, metalness: 0.25, roughness: 0.8 });
    M.plastic = std({ color: 0x232830, metalness: 0.15, roughness: 0.78 });
    M.term = std({ color: 0xd7b06a, metalness: 0.95, roughness: 0.3 });
    M.mica = std({ color: 0x9c8f74, metalness: 0.08, roughness: 0.9, side: THREE.DoubleSide });
    M.pad = std({ color: 0x9fb6c2, metalness: 0.05, roughness: 0.95 });
    M.dark = std({ color: 0x1a1f26, metalness: 0.4, roughness: 0.8 });
    M.plinth = std({ color: 0x191f25, metalness: 0.22, roughness: 0.86, envMapIntensity: 0.18 });
    M.plinthTop = std({ color: 0x39424c, metalness: 0.45, roughness: 0.62, envMapIntensity: 0.2 });
    M.steel = std({ color: 0x5b646d, metalness: 0.7, roughness: 0.55, envMapIntensity: 0.4 });
    M.glowTex = glowSprite();
    M.cellsTex = cells;
  }

  /* ====================================================================== */
  function Studio(canvas) {
    this.canvas = canvas;
    this.explodeTarget = 0;
    this.explodeValue = 0;
    this.selected = null;
    this.autoRotate = false;
    this.flowId = 'cooling';
    this.time = 0;
    this.fps = 60;
    this._frames = 0;
    this._fpsT = 0;
    this._flowDirty = true;
    this._lastBuild = 0;

    this.parts = {};
    this.insets = { l: 0, r: 0, t: 0, b: 0 };

    this.cam = {
      target: new THREE.Vector3(0, 0.86, 0),
      goal: new THREE.Vector3(0, 0.86, 0),
      theta: 0.86, phi: 1.06, radius: 6.2,
      gTheta: 0.86, gPhi: 1.06, gRadius: 6.2
    };

    this._initRenderer();
    this._initScene();
    this._initControls();
  }

  Studio.prototype._initRenderer = function () {
    var r = new THREE.WebGLRenderer({
      canvas: this.canvas, antialias: false, alpha: false,
      preserveDrawingBuffer: false, powerPreference: 'high-performance'
    });
    this.renderer = r;

    // 렌더러 종류 감지: 소프트웨어 렌더면 해상도·재질·그림자를 낮춰 프레임을 지킨다
    var gl = r.getContext();
    var name = '';
    try {
      var dbg = gl.getExtension('WEBGL_debug_renderer_info');
      name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    } catch (e) { name = ''; }
    this.rendererName = name;
    this.soft = /swiftshader|llvmpipe|software|mesa offscreen|basic render/i.test(name);

    var dpr = window.devicePixelRatio || 1;
    var mobile = window.matchMedia('(max-width: 860px)').matches;
    if (this.soft) {
      r.setPixelRatio(clamp(0.42 * dpr, 0.36, 0.52));
      r.shadowMap.enabled = false;
    } else {
      r.setPixelRatio(Math.min(dpr, mobile ? 1.4 : 1.75));
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
      r.shadowMap.autoUpdate = false;
      r.shadowMap.needsUpdate = true;
    }
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    this.idealScale = r.getPixelRatio();
    this.pixelScale = this.idealScale;
    this._adaptHold = 0;
    this._probeT = 0;
    try {
      this.fixedQuality = (new URLSearchParams(location.search).get('quality') === 'fixed');
    } catch (e) { this.fixedQuality = false; }
    r.outputEncoding = THREE.sRGBEncoding;
    r.setSize(window.innerWidth, window.innerHeight, false);
  };

  /* 프레임 비용이 크면 해상도를 낮춰 20 FPS 이상을 지킨다 (적응형 해상도)
     ?quality=fixed 로 열면 자동 조절을 끈다(캡처·검증용) */
  Studio.prototype.adaptQuality = function (cost) {
    if (this.fixedQuality || !this.pixelScale || !this.idealScale) return;
    var now = performance.now();
    if (now < this._adaptHold) return;
    var min = this.soft ? 0.34 : Math.min(window.devicePixelRatio || 1, 0.9);
    var s = this.pixelScale, next = s;
    if (cost > 52 && s > min) next = Math.max(min, +(s * 0.88).toFixed(3));
    else if (cost < 24 && s < this.idealScale) next = Math.min(this.idealScale, +(s * 1.06).toFixed(3));
    if (Math.abs(next - s) > 0.004) {
      this.pixelScale = next;
      this.renderer.setPixelRatio(next);
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      if (next < s) this._adaptHold = now + 3500;
    }
  };

  Studio.prototype._initScene = function () {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070a);
    this.scene.fog = this.soft ? null : new THREE.FogExp2(0x06080c, 0.028);
    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 90);
    this.camera.position.set(4.4, 3.0, 5.4);

    this.root = new THREE.Group();
    this.scene.add(this.root);
  };

  /* ------------------------------------------------------------- build api */
  Studio.prototype.build = function (onStep) {
    var self = this;
    var steps = [
      ['환경 맵 · 재질', function () { self.buildEnvironment(); }],
      ['스튜디오 바닥 · 조명', function () { self.buildStudio(); }],
      ['팩 하부 케이스 · 냉각판', function () { self.buildPackBase(); }],
      ['셀 모듈 · 버스바 · BMS', function () { self.buildPackElectric(); }],
      ['커버 · 마운트 · 배리어', function () { self.buildPackShell(); }],
      ['흐름 · 라벨', function () { self.buildSelectHelper(); self.rebuildFlow(); }],
      ['스튜디오 준비 완료', function () { self.scene.updateMatrixWorld(true); self.rebuildFlow(); }]
    ];
    return new Promise(function (resolve) {
      var i = 0;
      function next() {
        if (i >= steps.length) { resolve(self); return; }
        onStep && onStep(i, steps.length, steps[i][0]);
        steps[i][1]();
        i++;
        setTimeout(next, 24);
      }
      setTimeout(next, 36);
    });
  };

  Studio.prototype.buildEnvironment = function () {
    SOFT = this.soft;
    buildMaterials();
    if (this.soft) { this.scene.environment = null; return; }
    var c = makeCanvas(1024, 512), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#1c2530');
    g.addColorStop(0.42, '#0f151c');
    g.addColorStop(0.56, '#080b10');
    g.addColorStop(1, '#040609');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    var lights = [
      [130, 90, 230, 110, 0.5], [430, 70, 190, 92, 0.4], [740, 100, 250, 120, 0.46], [920, 250, 150, 90, 0.22]
    ];
    lights.forEach(function (L) {
      var rg = x.createRadialGradient(L[0], L[1], 0, L[0], L[1], Math.max(L[2], L[3]));
      rg.addColorStop(0, 'rgba(255,255,255,' + L[4] + ')');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.save(); x.translate(L[0], L[1]); x.scale(1, L[3] / Math.max(L[2], L[3])); x.translate(-L[0], -L[1]);
      x.fillStyle = rg; x.fillRect(0, 0, 1024, 512); x.restore();
    });
    var cg = x.createLinearGradient(0, 0, 1024, 0);
    cg.addColorStop(0, 'rgba(94,242,192,0.10)');
    cg.addColorStop(0.5, 'rgba(0,0,0,0)');
    cg.addColorStop(0.82, 'rgba(69,224,255,0.12)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = cg; x.fillRect(0, 0, 1024, 512);

    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    var pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.envRT = pmrem.fromEquirectangular(tex);
    this.scene.environment = this.envRT.texture;
    tex.dispose();
    pmrem.dispose();
  };

  Studio.prototype.buildStudio = function () {
    var self = this;

    /* 바닥 */
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(58, 44), M.floor);
    floor.rotation.x = -PI / 2;
    floor.receiveShadow = true;
    this.root.add(floor);

    /* 플린스 */
    var plinth = new THREE.Group();
    box(plinth, M.plinth, 3.5, 0.64, 2.7, 0, 0.32, 0);
    box(plinth, M.plinthTop, 3.62, 0.05, 2.82, 0, 0.665, 0);
    box(plinth, M.dark, 3.3, 0.02, 2.5, 0, 0.69, 0);
    // 다리 · 레벨링 풋
    [[-1.6, 1.2], [1.6, 1.2], [-1.6, -1.2], [1.6, -1.2]].forEach(function (p) {
      cyl(plinth, M.steel, 0.06, 0.07, 0.08, p[0], 0.04, p[1]);
    });
    // 전면 라벨 (바닥 데칼은 생략하고 백월 텍스트로 대체)

    // 플린스 상단 액센트 라인
    var edgeMat = new THREE.MeshBasicMaterial({ color: 0x2fa8c4, transparent: true, opacity: 0.5, depthWrite: false });
    box(plinth, edgeMat, 3.64, 0.004, 0.012, 0, 0.668, 1.412);
    box(plinth, edgeMat, 3.64, 0.004, 0.012, 0, 0.668, -1.412);
    box(plinth, edgeMat, 0.012, 0.004, 2.824, 1.812, 0.668, 0);
    box(plinth, edgeMat, 0.012, 0.004, 2.824, -1.812, 0.668, 0);

    // 부드러운 바닥 그림자
    var sc = makeCanvas(256, 256), sx = sc.getContext('2d');
    var sg = sx.createRadialGradient(128, 128, 20, 128, 128, 126);
    sg.addColorStop(0, 'rgba(0,0,0,0.72)');
    sg.addColorStop(0.55, 'rgba(0,0,0,0.34)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
    var shadowTex = new THREE.CanvasTexture(sc);
    var shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), new THREE.MeshBasicMaterial({
      map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9
    }));
    shadowPlane.rotation.x = -PI / 2;
    shadowPlane.position.set(0, 0.004, 0);
    this.root.add(shadowPlane);
    this.trimShadowCasters(plinth);
    this.root.add(plinth);
    this.plinthGroup = plinth;

    /* 조명 */
    var hemi = new THREE.HemisphereLight(0x9dc0dc, 0x0a0d12, 0.28);
    this.scene.add(hemi);

    var key = new THREE.SpotLight(0xeaf4ff, 3.8, 24, 0.6, 0.85, 1.2);
    key.position.set(4.6, 7.4, 4.2);
    key.target.position.set(0, 0.8, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 24;
    this.scene.add(key);
    this.scene.add(key.target);

    var fill = new THREE.DirectionalLight(0xa9d4ff, 0.32);
    fill.position.set(-5.4, 4.2, -3.4);
    this.scene.add(fill);

    if (!this.soft) {
      var rim = new THREE.DirectionalLight(0x5ef2c0, 0.18);
      rim.position.set(0.5, 2.2, -5.6);
      this.scene.add(rim);

      var warm = new THREE.PointLight(0xffb066, 0.9, 7, 2);
      warm.position.set(-3.2, 1.5, 2.2);
      this.scene.add(warm);
    }

    /* 백월 패널 */
    var wall = new THREE.Group();
    var wallMat = std({ color: 0x141a21, metalness: 0.35, roughness: 0.82 });
    box(wall, wallMat, 22, 7.4, 0.16, 0, 3.7, -6.4);
    for (var i = -2; i <= 2; i++) {
      box(wall, M.dark, 0.06, 7.2, 0.06, i * 4.1, 3.7, -6.3);
    }
    // 스크린
    var screenMat = std({ color: 0x0a1016, emissive: 0x0d2c36, emissiveIntensity: 0.9, roughness: 0.5, metalness: 0.2 });
    box(wall, screenMat, 5.4, 2.0, 0.06, -3.4, 4.3, -6.2);
    box(wall, screenMat, 4.2, 2.0, 0.06, 4.0, 4.3, -6.2);
    plate(wall, 'SKATEBOARD PACK  ·  LAYER STACK', 4.6, 0.36, -3.4, 4.75, -6.14, 0, '#8fd8ea');
    plate(wall, 'COOLANT  ·  HV  ·  BMS', 3.6, 0.32, 4.0, 4.75, -6.14, 0, '#9ff0cf');
    // 하단 라인
    box(wall, new THREE.MeshBasicMaterial({ color: 0x1d3a44 }), 18, 0.02, 0.02, 0, 1.1, -6.3);
    this.trimShadowCasters(wall);
    this.root.add(wall);
    this.wallGroup = wall;

    /* 바닥 격자 라인 */
    var grid = new THREE.Group();
    var gmat = new THREE.MeshBasicMaterial({ color: 0x1a2b33, transparent: true, opacity: 0.5 });
    for (var gx = -8; gx <= 8; gx += 2) {
      box(grid, gmat, 0.012, 0.002, 12, gx, 0.002, -1.2);
    }
    for (var gz = -7; gz <= 6; gz += 2) {
      box(grid, gmat, 22, 0.002, 0.012, 0, 0.002, gz);
    }
    this.root.add(grid);

    this.scene.updateMatrixWorld(true);
  };

  Studio.prototype.trimShadowCasters = function (root) {
    root.traverse(function (o) {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      var r = o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 1;
      if (r < 0.09) { o.castShadow = false; o.receiveShadow = false; }
    });
  };

  /* 같은 재질의 정적 메시를 하나로 합쳐 드로우콜을 줄인다 (픽킹은 partId 그룹 단위로 유지) */
  function mergeByMaterial(group) {
    var buckets = {}, order = [];
    group.children.slice().forEach(function (o) {
      if (!o.isMesh || !o.geometry || !o.material) return;
      if (Array.isArray(o.material) || o.material.map || o.material.transparent) return;
      var key = o.material.uuid;
      if (!buckets[key]) { buckets[key] = { mat: o.material, meshes: [] }; order.push(key); }
      buckets[key].meshes.push(o);
    });
    order.forEach(function (key) {
      var b = buckets[key];
      if (b.meshes.length < 2) return;
      var posArr = [], normArr = [], uvArr = [], hasUv = true;
      b.meshes.forEach(function (m) {
        m.updateMatrix();
        var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        g.applyMatrix4(m.matrix);
        var p = g.attributes.position.array;
        for (var i = 0; i < p.length; i++) posArr.push(p[i]);
        var n = g.attributes.normal ? g.attributes.normal.array : null;
        if (n) { for (var j = 0; j < n.length; j++) normArr.push(n[j]); }
        else hasUv = hasUv && false;
        if (g.attributes.uv) {
          var u = g.attributes.uv.array;
          for (var k = 0; k < u.length; k++) uvArr.push(u[k]);
        } else hasUv = false;
        g.dispose();
        group.remove(m);
      });
      var geo = new THREE.BufferGeometry();
      if (posArr.length) geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
      if (normArr.length === posArr.length) geo.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
      else geo.computeVertexNormals();
      if (hasUv && uvArr.length === (posArr.length / 3) * 2) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
      geo.computeBoundingSphere();
      var mm = new THREE.Mesh(geo, b.mat);
      mm.castShadow = true; mm.receiveShadow = true;
      group.add(mm);
    });
  }

  /* ------------------------------------------------------------ part system */
  Studio.prototype.registerPart = function (def, group) {
    group.userData.partId = def.id;
    this.parts[def.id] = {
      id: def.id, def: def, group: group,
      rest: group.position.clone(),
      dir: new THREE.Vector3(def.explode[0], def.explode[1], def.explode[2]),
      focus: def.focus,
      name: def.name, cat: def.catName
    };
    return this.parts[def.id];
  };

  /* ------------------------------------------------------------------- pack */
  Studio.prototype.buildPackBase = function () {
    var P = new THREE.Group();
    P.position.set(0, 0.72, 0);
    this.packRoot = P;
    this.root.add(P);

    /* 하부 케이스 */
    var tray = new THREE.Group();
    var W = 2.5, Dp = 1.72, H = 0.17, t = 0.045;
    box(tray, M.case, W, t, Dp, 0, t / 2, 0);                       // 바닥판
    box(tray, M.case, W, H, t, 0, H / 2, Dp / 2 - t / 2);           // 앞벽
    box(tray, M.case, W, H, t, 0, H / 2, -Dp / 2 + t / 2);          // 뒷벽
    box(tray, M.case, t, H, Dp, -W / 2 + t / 2, H / 2, 0);          // 좌벽
    box(tray, M.case, t, H, Dp, W / 2 - t / 2, H / 2, 0);           // 우벽
    // 내부 크로스 멤버
    box(tray, M.caseInner, t * 1.3, H * 0.7, Dp - t * 2, -0.62, H * 0.36, 0);
    box(tray, M.caseInner, t * 1.3, H * 0.7, Dp - t * 2, 0.62, H * 0.36, 0);
    // 플랜지
    box(tray, M.case, W + 0.06, 0.02, 0.035, 0, H, Dp / 2 + 0.012);
    box(tray, M.case, W + 0.06, 0.02, 0.035, 0, H, -Dp / 2 - 0.012);
    // 리브
    for (var r = -3; r <= 3; r++) {
      box(tray, M.caseInner, 0.03, 0.05, Dp - t * 2, r * 0.32, 0.075, 0);
    }
    // 배수 플러그
    cyl(tray, M.plastic, 0.035, 0.035, 0.02, -0.9, 0.005, 0.62);
    this.trimShadowCasters(tray);
    P.add(tray);
    this.registerPart(this._def('tray'), tray);

    /* 냉각 플레이트 */
    var cool = new THREE.Group();
    rbox(cool, M.cool, 2.32, 0.028, 1.56, 0.05, 0, 0.072, 0);
    // 유로 리브 (시각적 채널)
    for (var i = -2; i <= 2; i++) {
      box(cool, M.dark, 2.24, 0.006, 0.012, 0, 0.088, i * 0.26);
    }
    // 열전도 패드
    [[-0.72, 0.4], [0, 0.4], [0.72, 0.4], [-0.72, -0.4], [0, -0.4], [0.72, -0.4]].forEach(function (p) {
      box(cool, M.pad, 0.6, 0.004, 0.58, p[0], 0.089, p[1]);
    });
    // 입출구 파이프
    var inPts = [new THREE.Vector3(-1.16, 0.075, 0.5), new THREE.Vector3(-1.3, 0.075, 0.5), new THREE.Vector3(-1.36, 0.11, 0.5)];
    tube(cool, M.hose, inPts, 0.026, 22);
    var outPts = [new THREE.Vector3(1.16, 0.075, 0.5), new THREE.Vector3(1.3, 0.075, 0.5), new THREE.Vector3(1.36, 0.11, 0.5)];
    tube(cool, M.hose, outPts, 0.026, 22);
    cyl(cool, M.steel, 0.038, 0.038, 0.05, -1.38, 0.115, 0.5, 14, 'x');
    cyl(cool, M.steel, 0.038, 0.038, 0.05, 1.38, 0.115, 0.5, 14, 'x');
    this.trimShadowCasters(cool);
    P.add(cool);
    this.registerPart(this._def('cooling'), cool);

    /* 마운트 빔 */
    var mount = new THREE.Group();
    box(mount, M.case, 0.1, 0.1, 1.96, -1.24, 0.07, 0);
    box(mount, M.case, 0.1, 0.1, 1.96, 1.24, 0.07, 0);
    box(mount, M.case, 2.5, 0.08, 0.09, 0, 0.055, 0.82);
    box(mount, M.case, 2.5, 0.08, 0.09, 0, 0.055, -0.82);
    [[-1.24, 0.72], [1.24, 0.72], [-1.24, -0.72], [1.24, -0.72]].forEach(function (p) {
      box(mount, M.steel, 0.16, 0.03, 0.16, p[0], 0.135, p[1]);
      cyl(mount, M.steel, 0.026, 0.026, 0.05, p[0], 0.155, p[1]);
    });
    this.trimShadowCasters(mount);
    P.add(mount);
    this.registerPart(this._def('mount'), mount);

    this.packRoot = P;
  };

  Studio.prototype.buildPackElectric = function () {
    var P = this.packRoot;

    /* 셀 모듈 */
    var cells = new THREE.Group();
    var mx = [-0.72, 0, 0.72], mz = [0.4, -0.4];
    mx.forEach(function (x) {
      mz.forEach(function (z) {
        // 모듈 하우징
        box(cells, M.moduleFrame, 0.64, 0.13, 0.6, x, 0.155, z);
        // 셀 상면 (텍스처)
        var top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.004, 0.58), std({
          map: M.cellsTex, roughness: 0.58, metalness: 0.34, envMapIntensity: 0.42
        }));
        top.position.set(x, 0.2205, z);
        top.castShadow = false; top.receiveShadow = true;
        cells.add(top);
        // 모듈 단자
        [[x - 0.18, z], [x + 0.18, z]].forEach(function (p) {
          cyl(cells, M.term, 0.026, 0.026, 0.02, p[0], 0.228, p[1], 12);
        });
        // 프레임 볼트
        [[x - 0.29, z - 0.26], [x + 0.29, z - 0.26], [x - 0.29, z + 0.26], [x + 0.29, z + 0.26]].forEach(function (p) {
          cyl(cells, M.steel, 0.014, 0.014, 0.012, p[0], 0.226, p[1], 8);
        });
      });
    });
    this.trimShadowCasters(cells);
    P.add(cells);
    this.registerPart(this._def('cell-array'), cells);

    /* 버스바 */
    var bus = new THREE.Group();
    box(bus, M.copper, 2.16, 0.014, 0.075, 0, 0.234, 0);
    box(bus, M.copper, 2.16, 0.012, 0.052, 0, 0.238, 0.006);
    // 모듈 스트랩
    mx.forEach(function (x) {
      mz.forEach(function (z) {
        box(bus, M.copper, 0.05, 0.01, 0.3, x, 0.236, z * 0.55);
        box(bus, M.alubar, 0.036, 0.008, 0.26, x + 0.1, 0.242, z * 0.55);
      });
    });
    // 절연 커버
    box(bus, M.plastic, 2.2, 0.004, 0.1, 0, 0.248, 0);
    this.trimShadowCasters(bus);
    P.add(bus);
    this.registerPart(this._def('busbar'), bus);

    /* BMS · CMU */
    var bms = new THREE.Group();
    box(bms, M.plastic, 0.3, 0.075, 0.3, -1.1, 0.115, 0.0);
    box(bms, M.pcb, 0.26, 0.008, 0.26, -1.1, 0.156, 0.0);
    box(bms, M.dark, 0.08, 0.02, 0.05, -1.0, 0.166, 0.1);
    box(bms, M.dark, 0.08, 0.02, 0.05, -1.2, 0.166, 0.1);
    // 커넥터
    box(bms, M.term, 0.05, 0.03, 0.02, -1.06, 0.12, 0.16);
    // CMU (모듈 측면)
    [[-0.72, 0.72], [0.72, 0.72]].forEach(function (p) {
      box(bms, M.plastic, 0.12, 0.03, 0.16, p[0], 0.175, p[1] - 0.02);
      box(bms, M.pcb, 0.1, 0.004, 0.14, p[0], 0.193, p[1] - 0.02);
    });
    this.trimShadowCasters(bms);
    P.add(bms);
    this.registerPart(this._def('bms'), bms);

    /* HV 커넥터 · 컨택터 */
    var hv = new THREE.Group();
    box(hv, M.plastic, 0.2, 0.17, 0.3, 1.12, 0.16, -0.35);
    box(hv, M.case, 0.22, 0.02, 0.32, 1.12, 0.255, -0.35);
    // HV 단자 2개
    cyl(hv, M.term, 0.032, 0.032, 0.09, 1.22, 0.17, -0.28, 14, 'x');
    cyl(hv, M.term, 0.032, 0.032, 0.09, 1.22, 0.17, -0.42, 14, 'x');
    // 커넥터 하우징
    box(hv, M.dark, 0.06, 0.12, 0.2, 1.26, 0.17, -0.35);
    // 서비스 플러그
    box(hv, M.term, 0.05, 0.05, 0.1, 1.12, 0.28, -0.35);
    this.trimShadowCasters(hv);
    P.add(hv);
    this.registerPart(this._def('hv-box'), hv);

    /* 단열 · 열확산 방지재 */
    var bar = new THREE.Group();
    [-0.36, 0.36].forEach(function (x) {
      box(bar, M.mica, 0.008, 0.14, 1.44, x, 0.16, 0);
    });
    // 모서리 절연 시트
    box(bar, M.mica, 2.3, 0.004, 0.03, 0, 0.2, 0.74);
    box(bar, M.mica, 2.3, 0.004, 0.03, 0, 0.2, -0.74);
    this.trimShadowCasters(bar);
    P.add(bar);
    this.registerPart(this._def('barrier'), bar);

    /* 센싱 하네스 */
    var harn = new THREE.Group();
    var hmat = std({ color: 0x926b4a, metalness: 0.2, roughness: 0.8 });
    [[-0.72, 0.4], [0, 0.4], [0.72, 0.4], [-0.72, -0.4], [0, -0.4], [0.72, -0.4]].forEach(function (p, i) {
      var pts = [
        new THREE.Vector3(p[0] + 0.22, 0.232, p[1] - 0.16),
        new THREE.Vector3(p[0] + 0.3, 0.245, p[1] * 0.5),
        new THREE.Vector3(0.2, 0.252, 0),
        new THREE.Vector3(-0.9, 0.2, 0.06)
      ];
      tube(harn, hmat, pts, 0.008, 26);
    });
    // 클립
    [[0.2, 0.252, 0], [-0.4, 0.25, 0.03]].forEach(function (p) {
      box(harn, M.plastic, 0.03, 0.02, 0.05, p[0], p[1], p[2]);
    });
    this.trimShadowCasters(harn);
    P.add(harn);
    this.registerPart(this._def('harness'), harn);
  };

  Studio.prototype.buildPackShell = function () {
    var P = this.packRoot;

    /* 상부 커버 */
    var lid = new THREE.Group();
    rbox(lid, M.lid, 2.56, 0.034, 1.78, 0.05, 0, 0.252, 0);
    // 보강 리브
    [-0.55, 0, 0.55].forEach(function (z) {
      box(lid, M.lidDark, 2.3, 0.022, 0.06, 0, 0.278, z);
    });
    [-0.72, 0.72].forEach(function (x) {
      box(lid, M.lidDark, 0.06, 0.02, 1.6, x, 0.276, 0);
    });
    // 볼트 링
    for (var i = 0; i < 7; i++) {
      var x = -1.12 + i * (2.24 / 6);
      cyl(lid, M.steel, 0.016, 0.016, 0.016, x, 0.276, 0.83, 8);
      cyl(lid, M.steel, 0.016, 0.016, 0.016, x, 0.276, -0.83, 8);
    }
    [-0.4, 0.4].forEach(function (z) {
      cyl(lid, M.steel, 0.016, 0.016, 0.016, 1.2, 0.276, z, 8);
      cyl(lid, M.steel, 0.016, 0.016, 0.016, -1.2, 0.276, z, 8);
    });
    // 라벨 · 경고판
    plate(lid, '84 kWh CLASS CONCEPT · HV BATTERY', 1.1, 0.13, -0.35, 0.292, 0.24, 0, '#cfe6f4', -PI / 2);
    plate(lid, 'DO NOT OPEN  ·  HIGH VOLTAGE', 0.85, 0.1, 0.55, 0.292, -0.5, 0, '#f2c07a', -PI / 2);
    this.trimShadowCasters(lid);
    P.add(lid);
    this.registerPart(this._def('pack-lid'), lid);

    this.scene.updateMatrixWorld(true);
    var self = this;
    Object.keys(this.parts).forEach(function (id) { mergeByMaterial(self.parts[id].group); });
    if (this.plinthGroup) mergeByMaterial(this.plinthGroup);
    if (this.wallGroup) mergeByMaterial(this.wallGroup);
    this.scene.updateMatrixWorld(true);
  };

  Studio.prototype._def = function (id) {
    for (var i = 0; i < D.parts.length; i++) if (D.parts[i].id === id) return D.parts[i];
    return null;
  };

  /* --------------------------------------------------------- select helper */
  Studio.prototype.buildSelectHelper = function () {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 3 * 2 * 3), 3));
    var mat = new THREE.LineBasicMaterial({ color: 0xa6f4ff, transparent: true, opacity: 0.9, depthWrite: false });
    this.helper = new THREE.LineSegments(geo, mat);
    this.helper.frustumCulled = false;
    this.helper.visible = false;
    this.helper.renderOrder = 8;
    this.scene.add(this.helper);
  };

  Studio.prototype.updateHelperBox = function () {
    if (!this.helper || !this.selected) return;
    var p = this.parts[this.selected];
    if (!p) return;
    var box3 = new THREE.Box3().setFromObject(p.group);
    if (box3.isEmpty()) return;
    var min = box3.min, max = box3.max;
    var sx = (max.x - min.x) * 0.18, sy = (max.y - min.y) * 0.18, sz = (max.z - min.z) * 0.18;
    var pos = this.helper.geometry.attributes.position;
    var arr = pos.array, o = 0;
    function seg(x1, y1, z1, x2, y2, z2) {
      arr[o++] = x1; arr[o++] = y1; arr[o++] = z1;
      arr[o++] = x2; arr[o++] = y2; arr[o++] = z2;
    }
    for (var i = 0; i < 8; i++) {
      var cx = (i & 1) ? max.x : min.x;
      var cy = (i & 2) ? max.y : min.y;
      var cz = (i & 4) ? max.z : min.z;
      var dx = (i & 1) ? -sx : sx;
      var dy = (i & 2) ? -sy : sy;
      var dz = (i & 4) ? -sz : sz;
      seg(cx, cy, cz, cx + dx, cy, cz);
      seg(cx, cy, cz, cx, cy + dy, cz);
      seg(cx, cy, cz, cx, cy, cz + dz);
    }
    pos.needsUpdate = true;
    this.helper.geometry.computeBoundingSphere();
  };

  /* ================================ camera ================================ */
  Studio.prototype.aspectMul = function () {
    var asp = window.innerWidth / Math.max(window.innerHeight, 1);
    return asp < 0.95 ? clamp(0.95 / asp, 1, 1.85) : 1;
  };

  Studio.prototype.setInsets = function (l, r, t, b) {
    this.insets = { l: l || 0, r: r || 0, t: t || 0, b: b || 0 };
  };

  Studio.prototype.camGoal = function (x, y, theta, phi, radius, instant) {
    this._baseY = y;
    this._baseR = radius;
    this.cam.goal.set(x, y, 0);
    this.cam.gTheta = theta; this.cam.gPhi = phi; this.cam.gRadius = radius;
    if (instant) {
      this.cam.target.copy(this.cam.goal);
      this.cam.theta = theta; this.cam.phi = phi; this.cam.radius = radius;
    }
  };

  Studio.prototype.view = function (name) {
    var M2 = this.aspectMul();
    if (name === 'close') {
      if (this.selected) { this.focusPart(this.selected); return; }
      name = 'overview';
    }
    var MOB = window.innerWidth <= 860;
    var B = MOB ? 8.4 : 6.2;
    var map = {
      overview: [0, MOB ? 1.02 : 0.84, 0.86, MOB ? 0.96 : 1.06, B * M2 / (MOB ? 1.85 : 1)],
      front: [0, MOB ? 0.95 : 0.82, 0.0, 1.16, B * 0.94 * M2 / (MOB ? 1.85 : 1)],
      side: [0, MOB ? 0.95 : 0.82, PI / 2, 1.18, B * 0.94 * M2 / (MOB ? 1.85 : 1)],
      top: [0, MOB ? 0.6 : 0.5, 0.4, 0.14, B * 0.97 * M2 / (MOB ? 1.85 : 1)]
    };
    var v = map[name] || map.overview;
    this.camGoal(v[0], v[1], v[2], v[3], v[4], false);
  };

  Studio.prototype.focusPart = function (id) {
    var p = this.parts[id];
    if (!p) return;
    if (window.innerWidth <= 860) {
      this.cam.goal.set(0, 0.92, 0);
      this.cam.gTheta = 0.86;
      this.cam.gPhi = 0.98;
      this.cam.gRadius = 8.4 * Math.min(this.aspectMul(), 1.3);
      return;
    }
    var box3 = new THREE.Box3().setFromObject(p.group);
    var c = box3.getCenter(new THREE.Vector3());
    var size = box3.getSize(new THREE.Vector3()).length();
    var aspMul = this.aspectMul();
    var dist = Math.max(p.focus.dist * aspMul * (aspMul > 1 ? 1.3 : 1), size * 0.95);
    this.cam.goal.copy(c);
    this._baseY = c.y;
    this._baseR = dist;
    this.cam.gTheta = p.focus.theta;
    this.cam.gPhi = p.focus.phi;
    this.cam.gRadius = dist;
  };

  Studio.prototype.selectPart = function (id) {
    if (!this.parts[id]) return;
    this.selected = id;
    this.helper.visible = true;
    this.updateHelperBox();
    this.focusPart(id);
  };

  Studio.prototype.clearSelection = function () {
    this.selected = null;
    if (this.helper) this.helper.visible = false;
  };

  Studio.prototype.setExplode = function (v01) {
    this.explodeTarget = clamp(v01, 0, 1);
    this._flowDirty = true;
  };

  Studio.prototype.applyExplode = function () {
    var t = this.explodeValue;
    if (this._lastApplied !== undefined && Math.abs(t - this._lastApplied) < 0.00005) return;
    this._lastApplied = t;
    this.renderer.shadowMap.needsUpdate = true;
    for (var id in this.parts) {
      var p = this.parts[id];
      p.group.position.copy(p.rest).addScaledVector(p.dir, t);
    }
    if (this.selected && this.helper && this.helper.visible) this.updateHelperBox();
    if (this._baseY !== undefined && !this.selected) {
      this.cam.goal.y = this._baseY + 0.34 * t;
      this.cam.gRadius = this._baseR * (1 + 0.16 * t);
    }
    this.scene.updateMatrixWorld(true);
  };

  Studio.prototype.setAutoRotate = function (on) { this.autoRotate = !!on; };

  /* ================================= flow ================================= */
  Studio.prototype.setFlow = function (id) {
    this.flowId = id;
    if (this.flowGroup) this.rebuildFlow();
  };

  Studio.prototype.clearFlowObjects = function () {
    if (!this.flowGroup) return;
    var self = this;
    this.flowGroup.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    this.scene.remove(this.flowGroup);
    this.flowGroup = null;
  };

  Studio.prototype.rebuildFlow = function () {
    this.clearFlowObjects();
    this.flowPaths = [];
    this._flowDirty = false;
    this._lastBuild = performance.now();
    if (!this.flowId) return;
    var f = D.flows[this.flowId];
    if (!f) return;
    this.scene.updateMatrixWorld(true);

    var g = new THREE.Group();
    this.flowGroup = g;
    this.scene.add(g);
    this.flowPaths = [];

    var self = this;
    f.paths.forEach(function (path) {
      var pts = [];
      path.nodes.forEach(function (n) {
        var part = self.parts[n.part];
        if (!part) return;
        var v = new THREE.Vector3(n.at[0], n.at[1], n.at[2]);
        part.group.localToWorld(v);
        pts.push(v);
      });
      if (pts.length < 2) return;
      var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);
      var samples = curve.getPoints(180);

      // 발광 튜브
      var tubeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 90, 0.014, 6, false),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(f.color), transparent: true, opacity: 0.42,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      tubeMesh.renderOrder = 5;
      g.add(tubeMesh);

      // 입자
      var N = 54;
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      var mat = new THREE.PointsMaterial({
        size: 0.1, map: M.glowTex, color: new THREE.Color(f.color),
        transparent: true, opacity: 1, blending: THREE.AdditiveBlending,
        depthWrite: false, sizeAttenuation: true
      });
      var points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      points.renderOrder = 6;
      g.add(points);

      self.flowPaths.push({ samples: samples, points: points, offset: Math.random(), speed: 0.14 + Math.random() * 0.04, count: N });
    });
  };

  Studio.prototype.updateFlow = function (dt) {
    if (!this.flowPaths) return;
    var n = this.flowPaths.length;
    for (var k = 0; k < n; k++) {
      var p = this.flowPaths[k];
      p.offset = (p.offset + dt * p.speed) % 1;
      var arr = p.points.geometry.attributes.position.array;
      var len = p.samples.length;
      for (var i = 0; i < p.count; i++) {
        var t = (i / p.count + p.offset) % 1;
        var idx = Math.floor(t * (len - 1));
        var s = p.samples[idx];
        arr[i * 3] = s.x; arr[i * 3 + 1] = s.y; arr[i * 3 + 2] = s.z;
      }
      p.points.geometry.attributes.position.needsUpdate = true;
    }
  };

  /* =============================== controls =============================== */
  Studio.prototype._initControls = function () {
    var self = this;
    var dragging = false, lastX = 0, lastY = 0, pointers = {}, pinch = 0;

    this.canvas.addEventListener('pointerdown', function (e) {
      self.canvas.setPointerCapture && self.canvas.setPointerCapture(e.pointerId);
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      self.pointerDownAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    });

    this.canvas.addEventListener('pointermove', function (e) {
      if (pointers[e.pointerId]) { pointers[e.pointerId].x = e.clientX; pointers[e.pointerId].y = e.clientY; }
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) {
          var ratio = pinch / Math.max(d, 1);
          self.cam.gRadius = clamp(self.cam.gRadius * clamp(ratio, 0.9, 1.1), 1.4, 18);
        }
        pinch = d;
        return;
      }
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      self.cam.gTheta -= dx * 0.0062;
      self.cam.gPhi = clamp(self.cam.gPhi - dy * 0.0048, 0.08, 1.5);
    });

    function endPointer(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = 0;
      if (Object.keys(pointers).length === 0) dragging = false;
    }
    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);

    this.canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      self.cam.gRadius = clamp(self.cam.gRadius * (1 + e.deltaY * 0.0011), 1.4, 18);
    }, { passive: false });

    this.canvas.addEventListener('dblclick', function (e) {
      var hit = self.pick(e.clientX, e.clientY);
      if (hit) self.selectPart(hit);
    });
  };

  Studio.prototype.pick = function (cx, cy) {
    if (!this.packRoot) return null;
    var rect = this.canvas.getBoundingClientRect();
    var nx = ((cx - rect.left) / rect.width) * 2 - 1;
    var ny = -((cy - rect.top) / rect.height) * 2 + 1;
    this._ray = this._ray || new THREE.Raycaster();
    this._ray.setFromCamera({ x: nx, y: ny }, this.camera);
    var hits = this._ray.intersectObject(this.packRoot, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      while (o && !o.userData.partId) o = o.parent;
      if (o && o.userData.partId) return o.userData.partId;
    }
    return null;
  };

  /* ================================= loop ================================= */
  Studio.prototype.start = function () {
    var self = this;
    this._last = performance.now();
    function frame(now) {
      var dt = Math.min((now - self._last) / 1000, 0.06);
      self._last = now;
      self.time += dt;
      self.update(dt);
      self.renderer.render(self.scene, self.camera);
      self._frames++;
      if (now - self._fpsT > 500) {
        self.fps = +((self._frames * 1000) / (now - self._fpsT)).toFixed(1);
        self._frames = 0;
        self._fpsT = now;
      }
      // 2초마다 실제 렌더 비용을 재서(1픽셀 읽기로 동기화) 해상도를 조절
      if (now - self._probeT > 2000 && !self.fixedQuality) {
        self._probeT = now;
        var gl2 = self.renderer.getContext();
        var t0 = performance.now();
        try { gl2.readPixels(0, 0, 1, 1, gl2.RGBA, gl2.UNSIGNED_BYTE, self._px1 || (self._px1 = new Uint8Array(4))); } catch (e) {}
        self.adaptQuality(performance.now() - t0);
      }
      requestAnimationFrame(frame);
    }
    this._fpsT = performance.now();
    requestAnimationFrame(frame);
  };

  Studio.prototype.update = function (dt) {
    var c = this.cam;
    // 분해값 보간
    this.explodeValue = damp(this.explodeValue, this.explodeTarget, 6.5, dt);
    if (Math.abs(this.explodeValue - this.explodeTarget) < 0.0008) this.explodeValue = this.explodeTarget;
    this.applyExplode();

    if (this.autoRotate) c.gTheta += dt * 0.22;

    c.theta = damp(c.theta, c.gTheta, 9, dt);
    c.phi = damp(c.phi, c.gPhi, 9, dt);
    c.radius = damp(c.radius, c.gRadius, 8, dt);
    c.target.x = damp(c.target.x, c.goal.x, 7, dt);
    c.target.y = damp(c.target.y, c.goal.y, 7, dt);

    // 화면 인셋 보정 (패널에 가리지 않게 시야 중심 이동)
    var w = this.canvas.clientWidth || window.innerWidth;
    var h = this.canvas.clientHeight || window.innerHeight;
    var wpp = (2 * c.radius * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) / Math.max(h, 1);
    var shiftX = -((this.insets.l - this.insets.r) / 2) * wpp;
    var shiftY = ((this.insets.t - this.insets.b) / 2) * wpp;
    var rightX = Math.cos(c.theta), rightZ = -Math.sin(c.theta);
    var tx = c.target.x + rightX * shiftX;
    var tz = c.target.z + rightZ * shiftX;
    var ty = c.target.y + shiftY;

    var sp = Math.sin(c.phi), cp = Math.cos(c.phi);
    this.camera.position.set(
      tx + c.radius * sp * Math.sin(c.theta),
      ty + c.radius * cp,
      tz + c.radius * sp * Math.cos(c.theta)
    );
    this.camera.lookAt(tx, ty, tz);

    if (this.helper && this.helper.visible) {
      this.helper.material.opacity = 0.55 + 0.25 * Math.sin(this.time * 3.2);
    }

    // 흐름 갱신 (분해 중에는 곡선 재생성 스로틀)
    if (this._flowDirty && performance.now() - this._lastBuild > 120) this.rebuildFlow();
    if (this.flowId) this.updateFlow(dt);
  };

  Studio.prototype.resize = function (w, h) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.camGoal(this.cam.goal.x, this.cam.goal.y, this.cam.gTheta, this.cam.gPhi,
      (this.selected ? this.cam.gRadius : (w <= 860 ? 8.4 : 6.2 * this.aspectMul())), false);
    var ideal = this.soft
      ? clamp(0.42 * (window.devicePixelRatio || 1), 0.36, 0.52)
      : Math.min(window.devicePixelRatio || 1, w <= 860 ? 1.4 : 1.75);
    this.idealScale = ideal;
    this.renderer.setPixelRatio(Math.min(this.pixelScale || ideal, ideal));
    this.renderer.setSize(w, h, false);
  };

  /* ================================== api ================================= */
  Studio.prototype.project = function (v) {
    var p = v.clone().project(this.camera);
    var w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    return {
      x: (p.x * 0.5 + 0.5) * w,
      y: (-p.y * 0.5 + 0.5) * h,
      visible: p.z < 1 && p.z > -1
    };
  };

  Studio.prototype.labelPoints = function () {
    var self = this;
    var out = [];
    Object.keys(this.parts).forEach(function (id) {
      var p = self.parts[id];
      if (!p.group.visible) return;
      var b = new THREE.Box3().setFromObject(p.group);
      if (b.isEmpty()) return;
      var center = b.getCenter(new THREE.Vector3());
      var v = new THREE.Vector3(center.x, b.max.y + 0.12, center.z);
      var s = self.project(v);
      if (!s.visible || s.x < -80 || s.x > self.canvas.clientWidth + 80 || s.y < -40 || s.y > self.canvas.clientHeight + 40) return;
      out.push({ id: id, x: s.x, y: s.y, name: p.name, selected: self.selected === id });
    });
    return out;
  };

  Studio.prototype.stats = function () {
    var info = this.renderer.info;
    return {
      fps: Math.round(this.fps),
      triangles: info.render.triangles,
      calls: info.render.calls,
      programs: info.programs ? info.programs.length : 0,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      explode: Math.round(this.explodeValue * 100),
      flow: this.flowId,
      selected: this.selected,
      camera: {
        x: +this.camera.position.x.toFixed(2),
        y: +this.camera.position.y.toFixed(2),
        z: +this.camera.position.z.toFixed(2)
      }
    };
  };

  Studio.prototype.bench = function (n) {
    n = n || 60;
    var times = [];
    var gl = this.renderer.getContext();
    var px = new Uint8Array(4);
    function sync() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
    // 워밍업
    for (var w = 0; w < 8; w++) {
      this.time += 0.016;
      this.update(0.016);
      this.renderer.render(this.scene, this.camera);
    }
    sync();
    for (var i = 0; i < n; i++) {
      var t0 = performance.now();
      this.time += 0.016;
      this.update(0.016);
      this.renderer.render(this.scene, this.camera);
      sync();
      times.push(performance.now() - t0);
    }
    times.sort(function (a, b) { return a - b; });
    var med = times[Math.floor(times.length / 2)];
    var p95 = times[Math.floor(times.length * 0.95)];
    var info = this.renderer.info;
    return {
      frames: n, medianMs: +med.toFixed(2), p95Ms: +p95.toFixed(2),
      fpsMedian: +(1000 / med).toFixed(1),
      triangles: info.render.triangles, calls: info.render.calls,
      width: this.canvas.clientWidth, height: this.canvas.clientHeight
    };
  };

  Studio.prototype.snapshot = function () {
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  };

  window.STUDIO3D = {
    create: function (canvas) { return new Studio(canvas); }
  };
})();
