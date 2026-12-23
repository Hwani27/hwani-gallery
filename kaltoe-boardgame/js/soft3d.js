/* ===== 3D(WebGL)를 못 쓰는 기기용 그림판 =====
   WebGL 을 열 수 없는 브라우저·기기에서도 판을 볼 수 있게, three.js 장면을 CPU 로 그려 2D 캔버스에 올린다.
   THREE.WebGLRenderer 가운데 판(board3d.js·game-chess.js)이 쓰는 부분만 흉내 낸다. 평소에는 아무 일도 하지 않는다.
   움직이는 동안은 작게 그려 빠르게, 멈추면 한 번 또렷하게 다시 그린다. */
(function () {
  var S2L = new Float32Array(256), L2S = new Uint8ClampedArray(4097), i;
  for (i = 0; i < 256; i++) { var c0 = i / 255; S2L[i] = c0 < .04045 ? c0 / 12.92 : Math.pow((c0 + .055) / 1.055, 2.4); }
  for (i = 0; i <= 4096; i++) { var v0 = i / 4096; L2S[i] = 255 * (v0 < .0031308 ? v0 * 12.92 : 1.055 * Math.pow(v0, 1 / 2.4) - .055); }
  var MAXPX = 460000, NEAR = .05, ST = 11;           // 꼭짓점 하나: x y z w(클립) r g b u v + 그림자판 좌표 2
  var now = Date.now, floor = Math.floor, ceil = Math.ceil, min = Math.min, max = Math.max, sqrt = Math.sqrt, pow = Math.pow, abs = Math.abs;

  // 큰 무늬를 작게 그릴 때 자글거리지 않게, 반씩 줄인 그림을 미리 만들어 둔다
  var texCache = new WeakMap();
  function levels(tex) {
    var im = tex.image; if (!im || !im.width || !im.height) return null;
    var c = texCache.get(tex); if (c && c.im === im && c.ver === tex.version) return c;
    c = { im: im, ver: tex.version, lv: [], src: im }; texCache.set(tex, c); return c;
  }
  function level(c, k) {
    if (c.lv[k]) return c.lv[k];
    try {
      var w = max(1, c.im.width >> k), h = max(1, c.im.height >> k), cv = document.createElement('canvas');
      cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.imageSmoothingEnabled = true; try { x.imageSmoothingQuality = 'high'; } catch (e) {}
      x.drawImage(c.im, 0, 0, w, h);
      return (c.lv[k] = { w: w, h: h, d: x.getImageData(0, 0, w, h).data });
    } catch (e) { return (c.lv[k] = { w: 1, h: 1, d: new Uint8ClampedArray([255, 255, 255, 255]) }); }
  }
  function mul(a, b, o) {
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }

  function Soft3D(p) {
    var self = this, cv = (p && p.canvas) || document.createElement('canvas'), ctx = cv.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    var cssW = 300, cssH = 150, pr = 1, W = 0, H = 0, img = null, C = null, Z = null, small = null;
    var lastEnd = 0, cost = 0, mq = .6, timer = 0, cur = null, sig = 0, sigF = NaN, camS = NaN, camAt = 0, costF = 0;
    self.isSoft3D = true; self.domElement = cv;
    self.shadowMap = { enabled: false, type: 0, needsUpdate: false }; self.capabilities = { isWebGL2: false, maxTextureSize: 4096, getMaxAnisotropy: function () { return 1; } };
    self.info = { memory: { geometries: 0, textures: 0 }, programs: [], render: {}, reset: function () {} };
    self.outputEncoding = 3000; self.toneMapping = 0; self.toneMappingExposure = 1; self.physicallyCorrectLights = false; self.sortObjects = true;
    self.getContext = function () { return { isContextLost: function () { return false; }, getExtension: function () { return null; } }; };
    self.setPixelRatio = function (v) { pr = v || 1; }; self.getPixelRatio = function () { return pr; };
    self.setSize = function (w, h, st) { cssW = max(1, w); cssH = max(1, h); if (st !== false) { cv.style.width = w + 'px'; cv.style.height = h + 'px'; } if (cur) later(0, true); };
    self.getSize = function (t) { return t.set(cssW, cssH); };
    self.setClearColor = self.clear = self.setAnimationLoop = self.compile = self.setRenderTarget = self.forceContextLoss = self.setScissorTest = function () {};
    self.getRenderTarget = function () { return null; };
    self.dispose = function () { clearTimeout(timer); timer = 0; cur = null; C = Z = img = small = null; };

    // 무엇이 움직였는지 가늠하는 값: 카메라와 보이는 물건의 자리. 표시가 은은하게 깜박이는 것은 움직임으로 치지 않는다.
    function sign(sc, cam) {
      var h = 0, k = 1, e = cam.position, q = cam.quaternion; h = e.x * 3.1 + e.y * 5.3 + e.z * 7.7 + q.x * 11 + q.y * 13 + q.z * 17 + cssW + cssH * 1.7;
      (function v(o) { if (!o.visible) return; k = (k * 1.37 + 1) % 991; var p = o.position, r = o.rotation, m = o.material; h += k * (p.x + p.y * 1.3 + p.z * 1.7 + r.x * .7 + r.y * .9 + r.z * 1.1 + 1); if (m && m.map && m.map.version) h += m.map.version * k; for (var i = 0; i < o.children.length; i++) v(o.children[i]); })(sc);
      return h;
    }
    function later(ms, full) { if (timer) return; timer = setTimeout(function () { timer = 0; if (cur) go(full); }, ms); }
    function go(full) { draw(cur[0], cur[1], full); if (full) { sigF = sig; } else { sigF = NaN; later(170, true); } }
    // 부르는 쪽은 매 프레임 그려 달라고 한다. 걸린 시간의 두 배는 쉬어 손놀림이 막히지 않게 한다.
    self.render = function (sc, cam) {
      if (!sc || !cam) return;
      cur = [sc, cam]; sig = sign(sc, cam);
      var p = cam.position, cs = p.x * 3.1 + p.y * 5.3 + p.z * 7.7; if (abs(cs - camS) > 1e-3 || camS !== camS) { camS = cs; camAt = now(); }
      var still = now() - camAt > 700;                     // 카메라가 멈췄다: 표시만 움직이니 또렷하게, 대신 느긋하게
      if (!lastEnd) return go(true);
      if (sig === sigF) return later(900, true);     // 자리는 그대로: 가끔 한 번만 새로
      if (still && costF > 140) still = false;
      var wait = lastEnd + (still ? max(60, costF * 2.2) : min(240, cost * 2)) - now();
      if (wait > 0) return later(max(16, wait), still);
      if (timer) { clearTimeout(timer); timer = 0; }
      go(still);
    };

    function size(full) {
      var k = min(max(1, min(pr, 1.5)), sqrt(MAXPX / (cssW * cssH))) * (full ? 1 : mq);
      var w = max(2, Math.round(cssW * k)), h = max(2, Math.round(cssH * k));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; img = null; }
      if (!img || W !== w || H !== h) { W = w; H = h; img = ctx.createImageData(w, h); C = new Float32Array(w * h * 3); Z = new Float32Array(w * h); }
    }

    function draw(scene, camera, full) {
      var t0 = now();
      try { size(full); paint(scene, camera, full); } catch (e) { if (!self.__warned) { self.__warned = true; console.warn('soft3d', e); } }
      lastEnd = now(); cost = lastEnd - t0; if (full) costF = cost; if (!full) mq = cost > 80 ? max(.32, mq * .82) : cost < 30 ? min(.75, mq * 1.08) : mq; self.lastCost = cost;
    }

    function paint(scene, camera, full) {
      scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
      var V = camera.matrixWorldInverse.elements, PV = mul(camera.projectionMatrix.elements, V, new Float64Array(16)), CE = camera.matrixWorld.elements;
      var srgb = self.outputEncoding === 3001, filmic = self.toneMapping === 4, amb = [0, 0, 0], hemi = [], dir = [], pt = [], ops = [], trs = [], casters = [], sun = null;
      var envI = scene.environment ? .38 : 0;
      (function visit(o) {
        if (!o.visible) return;
        var e = o.matrixWorld.elements;
        if (o.isLight) {
          var I = o.intensity, c = o.color;
          if (o.isAmbientLight) { amb[0] += c.r * I; amb[1] += c.g * I; amb[2] += c.b * I; }
          else if (o.isHemisphereLight) hemi.push([c, o.groundColor, I]);
          else {
            var tg = o.target ? o.target.matrixWorld.elements : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], dx = e[12] - tg[12], dy = e[13] - tg[13], dz = e[14] - tg[14], l = sqrt(dx * dx + dy * dy + dz * dz) || 1;
            dx /= l; dy /= l; dz /= l;
            if (o.isDirectionalLight) { var d = { x: dx, y: dy, z: dz, c: c, i: I }; dir.push(d); if (o.castShadow && self.shadowMap.enabled && (!sun || I > sun.i)) { sun = d; sun.o = tg; } }
            else pt.push({ x: e[12], y: e[13], z: e[14], c: c, i: I, d: o.distance, k: o.decay, s: o.isSpotLight ? [dx, dy, dz, Math.cos(o.angle), Math.cos(o.angle * (1 - o.penumbra))] : null });
          }
        }
        if ((o.isMesh || o.isSprite) && o.geometry && o.material) {
          var ms = Array.isArray(o.material) ? o.material : null, g = o.geometry, gr = ms && g.groups && g.groups.length ? g.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
          var z = -(V[2] * e[12] + V[6] * e[13] + V[10] * e[14] + V[14]);
          for (var q = 0; q < gr.length; q++) {
            var m = ms ? ms[gr[q].materialIndex || 0] : o.material;
            if (!m || m.visible === false || m.isShaderMaterial || (m.transparent && m.opacity <= .003)) continue;
            var it = { o: o, m: m, q: gr[q], z: z, ro: o.renderOrder || 0 };
            it.ol = !m.transparent && m.side === 1 && !m.map && !!m.isMeshBasicMaterial;      // 말 테두리: 계단이 도드라지지 않게 옅게
            (m.transparent || o.isSprite || it.ol ? trs : ops).push(it);
            if (o.castShadow && !m.transparent && o.isMesh) casters.push(it);
          }
        }
        for (var k = 0; k < o.children.length; k++) visit(o.children[k]);
      })(scene);
      ops.sort(function (a, b) { return a.ro - b.ro || a.z - b.z; }); trs.sort(function (a, b) { return a.ro - b.ro || b.z - a.z; });

      // 배경
      var n = W * H, bg = scene.background, x, y, j, k;
      Z.fill(Infinity);
      if (bg && bg.isColor) for (j = 0; j < n; j++) { C[j * 3] = bg.r; C[j * 3 + 1] = bg.g; C[j * 3 + 2] = bg.b; }
      else if (bg && bg.isTexture && levels(bg)) {
        var bt = level(levels(bg), 0), dec = bg.encoding === 3001;
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) { j = ((y * bt.h / H | 0) * bt.w + (x * bt.w / W | 0)) * 4; k = (y * W + x) * 3; C[k] = dec ? S2L[bt.d[j]] : bt.d[j] / 255; C[k + 1] = dec ? S2L[bt.d[j + 1]] : bt.d[j + 1] / 255; C[k + 2] = dec ? S2L[bt.d[j + 2]] : bt.d[j + 2] / 255; }
      } else C.fill(0);

      // 그림자판: 가장 센 해 하나만, 위에서 내려다본 깊이를 작은 판에 그려 둔다
      var SH = null, SN = 640, SX = null, SY = null, SD = null, SR = 0, so = null;
      if (full && sun && casters.length) {
        var up = abs(sun.y) > .98 ? [1, 0, 0] : [0, 1, 0];
        SX = [up[1] * sun.z - up[2] * sun.y, up[2] * sun.x - up[0] * sun.z, up[0] * sun.y - up[1] * sun.x]; var sl = sqrt(SX[0] * SX[0] + SX[1] * SX[1] + SX[2] * SX[2]); SX = SX.map(function (v) { return v / sl; });
        SY = [sun.y * SX[2] - sun.z * SX[1], sun.z * SX[0] - sun.x * SX[2], sun.x * SX[1] - sun.y * SX[0]]; SD = [sun.x, sun.y, sun.z]; so = [sun.o[12], sun.o[13], sun.o[14]];
        casters.forEach(function (c) { if (c.o.isInstancedMesh) { SR = max(SR, 8); return; } var g = c.o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); var e = c.o.matrixWorld.elements; SR = max(SR, sqrt(pow(e[12] - so[0], 2) + pow(e[14] - so[2], 2)) + min(3, g.boundingSphere.radius)); });
        SR = min(16, SR || 8); SH = new Float32Array(SN * SN).fill(-1e9);
      }
      var fog = scene.fog, buf = new Float64Array(ST * 8), tmp = new Float64Array(ST * 8);

      function shadeTri(A, a, B, b, D, d, S) {
        // 화면 좌표
        var ia = 1 / A[a + 3], ib = 1 / B[b + 3], id = 1 / D[d + 3];
        var ax = (A[a] * ia * .5 + .5) * W, ay = (.5 - A[a + 1] * ia * .5) * H, bx = (B[b] * ib * .5 + .5) * W, by = (.5 - B[b + 1] * ib * .5) * H, dx = (D[d] * id * .5 + .5) * W, dy = (.5 - D[d + 1] * id * .5) * H;
        var ar = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax); if (!ar || ar !== ar) return;
        var x0 = max(0, floor(min(ax, bx, dx))), x1 = min(W - 1, ceil(max(ax, bx, dx))), y0 = max(0, floor(min(ay, by, dy))), y1 = min(H - 1, ceil(max(ay, by, dy)));
        if (x1 < x0 || y1 < y0) return;
        var T = null, rx = 1, ry = 1, ox = 0, oy = 0, tw = 0, th = 0, td = null;
        if (S.tex) {
          rx = S.tex.repeat.x; ry = S.tex.repeat.y; ox = S.tex.offset.x; oy = S.tex.offset.y;
          var ta = abs((B[b + 7] - A[a + 7]) * (D[d + 8] - A[a + 8]) - (B[b + 8] - A[a + 8]) * (D[d + 7] - A[a + 7])) * abs(rx * ry) * S.lv.im.width * S.lv.im.height, lk = max(0, min(6, Math.round(Math.log(max(1, ta / abs(ar))) / Math.log(4))));
          T = level(S.lv, lk); tw = T.w; th = T.h; td = T.d;
        }
        var inv = 1 / ar, dw0 = (by - dy) * inv, dw1 = (dy - ay) * inv, dec = S.dec, add = S.add, blend = S.blend, dt = S.dt, dwz = S.dw, bias = S.bias, sh = SH && S.recv, wrS = S.wrS, wrT = S.wrT, flip = S.flip, fg = fog && S.fog;
        for (var y = y0; y <= y1; y++) {
          var py = y + .5, w0 = ((bx - x0 - .5) * (dy - py) - (by - py) * (dx - x0 - .5)) * inv, w1 = ((dx - x0 - .5) * (ay - py) - (dy - py) * (ax - x0 - .5)) * inv, idx = y * W + x0;
          for (var x = x0; x <= x1; x++, idx++, w0 += dw0, w1 += dw1) {
            var w2 = 1 - w0 - w1; if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
            var z = 1 / (w0 * ia + w1 * ib + w2 * id);
            if (dt && z * bias > Z[idx]) continue;
            var k0 = w0 * ia * z, k1 = w1 * ib * z, k2 = w2 * id * z;
            var r = k0 * A[a + 4] + k1 * B[b + 4] + k2 * D[d + 4], g = k0 * A[a + 5] + k1 * B[b + 5] + k2 * D[d + 5], l = k0 * A[a + 6] + k1 * B[b + 6] + k2 * D[d + 6], al = S.op;
            if (td) {
              var u = (k0 * A[a + 7] + k1 * B[b + 7] + k2 * D[d + 7]) * rx + ox, v = (k0 * A[a + 8] + k1 * B[b + 8] + k2 * D[d + 8]) * ry + oy;
              u = wrS ? u - floor(u) : u < 0 ? 0 : u > 1 ? 1 : u; v = wrT ? v - floor(v) : v < 0 ? 0 : v > 1 ? 1 : v; if (flip) v = 1 - v;
              var fx = u * tw - .5, fy = v * th - .5, ix = floor(fx), iy = floor(fy), qx = fx - ix, qy = fy - iy, ix1 = ix + 1, iy1 = iy + 1;
              if (ix < 0) ix = 0; if (iy < 0) iy = 0; if (ix1 >= tw) ix1 = tw - 1; if (iy1 >= th) iy1 = th - 1;
              var a0 = (iy * tw + ix) * 4, a1 = (iy * tw + ix1) * 4, a2 = (iy1 * tw + ix) * 4, a3 = (iy1 * tw + ix1) * 4, c0 = (1 - qx) * (1 - qy), c1 = qx * (1 - qy), c2 = (1 - qx) * qy, c3 = qx * qy;
              if (blend || S.at) { al *= (td[a0 + 3] * c0 + td[a1 + 3] * c1 + td[a2 + 3] * c2 + td[a3 + 3] * c3) / 255; if (S.at && al < S.at) continue; if (al < .004) continue; }
              if (dec) { r *= S2L[td[a0]] * c0 + S2L[td[a1]] * c1 + S2L[td[a2]] * c2 + S2L[td[a3]] * c3; g *= S2L[td[a0 + 1]] * c0 + S2L[td[a1 + 1]] * c1 + S2L[td[a2 + 1]] * c2 + S2L[td[a3 + 1]] * c3; l *= S2L[td[a0 + 2]] * c0 + S2L[td[a1 + 2]] * c1 + S2L[td[a2 + 2]] * c2 + S2L[td[a3 + 2]] * c3; }
              else { r *= (td[a0] * c0 + td[a1] * c1 + td[a2] * c2 + td[a3] * c3) / 255; g *= (td[a0 + 1] * c0 + td[a1 + 1] * c1 + td[a2 + 1] * c2 + td[a3 + 1] * c3) / 255; l *= (td[a0 + 2] * c0 + td[a1 + 2] * c1 + td[a2 + 2] * c2 + td[a3 + 2] * c3) / 255; }
            }
            if (sh) {
              // 화면 점 → 세계 좌표 → 그림자판
              var cxn = ((x + .5) / W * 2 - 1) * z, cyn = (1 - py / H * 2) * z, wx = CE[12] + UX[0] * cxn + UY[0] * cyn + UZ[0] * z, wy = CE[13] + UX[1] * cxn + UY[1] * cyn + UZ[1] * z, wz = CE[14] + UX[2] * cxn + UY[2] * cyn + UZ[2] * z;
              wx -= so[0]; wy -= so[1]; wz -= so[2];
              var su = ((wx * SX[0] + wy * SX[1] + wz * SX[2]) / SR * .5 + .5) * SN, sv = ((wx * SY[0] + wy * SY[1] + wz * SY[2]) / SR * .5 + .5) * SN, sd = wx * SD[0] + wy * SD[1] + wz * SD[2] + SR * .016;
              if (su > 1 && sv > 1 && su < SN - 2 && sv < SN - 2) { var s0 = (sv | 0) * SN + (su | 0), hit = (SH[s0] > sd ? 1 : 0) + (SH[s0 + 1] > sd ? 1 : 0) + (SH[s0 + SN] > sd ? 1 : 0) + (SH[s0 + SN + 1] > sd ? 1 : 0); if (hit) { var q = 1 - hit * .11; r *= q; g *= q; l *= q; } }
            }
            r += S.er; g += S.eg; l += S.eb;
            if (fg) { var f = fog.isFogExp2 ? 1 - Math.exp(-fog.density * fog.density * z * z) : (z - fog.near) / (fog.far - fog.near); if (f > 0) { if (f > 1) f = 1; if (add) { r *= 1 - f; g *= 1 - f; l *= 1 - f; } else { r += (fog.color.r - r) * f; g += (fog.color.g - g) * f; l += (fog.color.b - l) * f; } } }
            var o = idx * 3;
            if (add) { C[o] += r * al; C[o + 1] += g * al; C[o + 2] += l * al; }
            else if (blend) { C[o] += (r - C[o]) * al; C[o + 1] += (g - C[o + 1]) * al; C[o + 2] += (l - C[o + 2]) * al; }
            else { C[o] = r; C[o + 1] = g; C[o + 2] = l; }
            if (dwz) Z[idx] = z;
          }
        }
      }
      // 화면 점을 세계 좌표로 되돌릴 때 쓰는 카메라 축 (원근 카메라)
      var pe = camera.projectionMatrix.elements, UX = [CE[0] / pe[0], CE[1] / pe[0], CE[2] / pe[0]], UY = [CE[4] / pe[5], CE[5] / pe[5], CE[6] / pe[5]], UZ = [-CE[8] + (pe[8] || 0) * CE[0] / pe[0] + (pe[9] || 0) * CE[4] / pe[5], -CE[9] + (pe[8] || 0) * CE[1] / pe[0] + (pe[9] || 0) * CE[5] / pe[5], -CE[10] + (pe[8] || 0) * CE[2] / pe[0] + (pe[9] || 0) * CE[6] / pe[5]];

      function clipTri(vs, a, b, d, S) {
        var ka = vs[a + 3] > NEAR, kb = vs[b + 3] > NEAR, kd = vs[d + 3] > NEAR;
        if (ka && kb && kd) return shadeTri(vs, a, vs, b, vs, d, S);
        if (!ka && !kb && !kd) return;
        var I = [a, b, d], K = [ka, kb, kd], n = 0, q, s;
        for (q = 0; q < 3; q++) {
          var p = I[q], r = I[(q + 1) % 3];
          if (K[q]) { for (s = 0; s < ST; s++) buf[n * ST + s] = vs[p + s]; n++; }
          if (K[q] !== K[(q + 1) % 3]) { var t = (NEAR - vs[p + 3]) / (vs[r + 3] - vs[p + 3]); for (s = 0; s < ST; s++) buf[n * ST + s] = vs[p + s] + (vs[r + s] - vs[p + s]) * t; n++; }
        }
        for (q = 1; q < n - 1; q++) shadeTri(buf, 0, buf, q * ST, buf, (q + 1) * ST, S);
      }
      function setup(m, o) {
        var tex = m.map && levels(m.map) ? m.map : null, basic = !(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial || m.isMeshToonMaterial), ei = basic || !m.emissive ? 0 : (m.emissiveIntensity === undefined ? 1 : m.emissiveIntensity);
        return { tex: tex, lv: tex ? levels(tex) : null, dec: tex && tex.encoding === 3001, wrS: tex && tex.wrapS === 1000, wrT: tex && tex.wrapT === 1000, flip: tex && tex.flipY !== false, op: m.transparent || o.isSprite ? m.opacity : 1, blend: !!m.transparent || !!o.isSprite, add: m.blending === 2, at: m.alphaTest || 0,
          dt: m.depthTest !== false, dw: m.depthWrite !== false, bias: m.polygonOffset ? .9988 : .99999, fog: m.fog !== false, basic: basic, recv: !basic && o.receiveShadow, er: ei * (m.emissive ? m.emissive.r : 0), eg: ei * (m.emissive ? m.emissive.g : 0), eb: ei * (m.emissive ? m.emissive.b : 0) };
      }
      var M2 = new Float64Array(16), CM = new Float64Array(16), VB = null, done = null;
      function each(o, fn) {                      // 겹쳐 찍은 물건(InstancedMesh)까지 하나씩
        if (!o.isInstancedMesh) return fn(o.matrixWorld.elements, null);
        for (var n = 0; n < o.count; n++) fn(mul(o.matrixWorld.elements, o.instanceMatrix.array.subarray(n * 16, n * 16 + 16), M2), o.instanceColor ? n * 3 : null);
      }
      if (SH) casters.forEach(function (c) {
        var g = c.o.geometry, p = g.attributes.position, ix = g.index; if (!p) return;
        each(c.o, function (M) {
          var N = p.count, P = new Float32Array(N * 3), q, X, Y, D, K = SN / (2 * SR);
          for (q = 0; q < N; q++) { var x = p.getX(q), y = p.getY(q), z = p.getZ(q), wx = M[0] * x + M[4] * y + M[8] * z + M[12] - so[0], wy = M[1] * x + M[5] * y + M[9] * z + M[13] - so[1], wz = M[2] * x + M[6] * y + M[10] * z + M[14] - so[2]; P[q * 3] = (wx * SX[0] + wy * SX[1] + wz * SX[2] + SR) * K; P[q * 3 + 1] = (wx * SY[0] + wy * SY[1] + wz * SY[2] + SR) * K; P[q * 3 + 2] = wx * SD[0] + wy * SD[1] + wz * SD[2]; }
          var tot = ix ? ix.count : N, e = min(tot, c.q.start + c.q.count);
          for (q = c.q.start; q + 2 < e; q += 3) {
            var a = (ix ? ix.getX(q) : q) * 3, b = (ix ? ix.getX(q + 1) : q + 1) * 3, d = (ix ? ix.getX(q + 2) : q + 2) * 3;
            var ar = (P[b] - P[a]) * (P[d + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[d] - P[a]); if (!ar) continue;
            var x0 = max(0, floor(min(P[a], P[b], P[d]))), x1 = min(SN - 1, ceil(max(P[a], P[b], P[d]))), y0 = max(0, floor(min(P[a + 1], P[b + 1], P[d + 1]))), y1 = min(SN - 1, ceil(max(P[a + 1], P[b + 1], P[d + 1])));
            for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) {
              var w0 = ((P[b] - X) * (P[d + 1] - Y) - (P[b + 1] - Y) * (P[d] - X)) / ar, w1 = ((P[d] - X) * (P[a + 1] - Y) - (P[d + 1] - Y) * (P[a] - X)) / ar, w2 = 1 - w0 - w1;
              if (w0 < 0 || w1 < 0 || w2 < 0) continue; D = w0 * P[a + 2] + w1 * P[b + 2] + w2 * P[d + 2]; if (D > SH[Y * SN + X]) SH[Y * SN + X] = D;
            }
          }
        });
      });

      ops.concat(trs).forEach(function (it) {
        var o = it.o, m = it.m, g = o.geometry, p = g.attributes.position; if (!p) return;
        var S = setup(m, o); if (it.ol) { S.blend = true; S.op = .5; }
        var col = m.color || { r: 1, g: 1, b: 1 }, q, r;
        if (o.isSprite) {
          var e = o.matrixWorld.elements, sx = sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]), sy = sqrt(e[4] * e[4] + e[5] * e[5] + e[6] * e[6]), cr = Math.cos(m.rotation || 0), sr = Math.sin(m.rotation || 0);
          for (q = 0; q < 4; q++) {
            var hx = (q === 1 || q === 2 ? .5 : -.5) * sx, hy = (q > 1 ? .5 : -.5) * sy, X = hx * cr - hy * sr, Y = hx * sr + hy * cr, w = [e[12] + CE[0] * X + CE[4] * Y, e[13] + CE[1] * X + CE[5] * Y, e[14] + CE[2] * X + CE[6] * Y];
            for (r = 0; r < 4; r++) tmp[q * ST + r] = PV[r] * w[0] + PV[4 + r] * w[1] + PV[8 + r] * w[2] + PV[12 + r];
            tmp[q * ST + 4] = col.r; tmp[q * ST + 5] = col.g; tmp[q * ST + 6] = col.b; tmp[q * ST + 7] = q === 1 || q === 2 ? 1 : 0; tmp[q * ST + 8] = q > 1 ? 1 : 0;
          }
          clipTri(tmp, 0, ST, 2 * ST, S); clipTri(tmp, 0, 2 * ST, 3 * ST, S); return;
        }
        var N = g.attributes.normal, U = g.attributes.uv, K = m.vertexColors && g.attributes.color, ix = g.index, nv = p.count;
        var met = m.metalness || 0, rough = m.roughness === undefined ? 1 : m.roughness, spK = S.basic ? 0 : .42 * pow(1 - rough, 1.4), spE = 6 + 90 * pow(1 - rough, 2), env = envI * (m.envMapIntensity === undefined ? 1 : m.envMapIntensity);
        each(o, function (M, ci) {
          mul(PV, M, CM);
          if (!VB || VB.length < nv * ST) { VB = new Float64Array(nv * ST); done = new Uint8Array(nv); } else done.fill(0, 0, nv);
          var br = col.r, bg2 = col.g, bb = col.b; if (ci !== null) { br *= o.instanceColor.array[ci]; bg2 *= o.instanceColor.array[ci + 1]; bb *= o.instanceColor.array[ci + 2]; }
          var det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]);
          var vert = function (i) {
            var b = i * ST; if (done[i]) return b; done[i] = 1;
            var x = p.getX(i), y = p.getY(i), z = p.getZ(i), k;
            for (k = 0; k < 4; k++) VB[b + k] = CM[k] * x + CM[4 + k] * y + CM[8 + k] * z + CM[12 + k];
            var r = br, gg = bg2, bl = bb; if (K) { r *= K.getX(i); gg *= K.getY(i); bl *= K.getZ(i); }
            if (!S.basic && N) {
              var a = N.getX(i), c = N.getY(i), d = N.getZ(i), nx = M[0] * a + M[4] * c + M[8] * d, ny = M[1] * a + M[5] * c + M[9] * d, nz = M[2] * a + M[6] * c + M[10] * d, l = sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
              var wx = M[0] * x + M[4] * y + M[8] * z + M[12], wy = M[1] * x + M[5] * y + M[9] * z + M[13], wz = M[2] * x + M[6] * y + M[10] * z + M[14], vx = CE[12] - wx, vy = CE[13] - wy, vz = CE[14] - wz, vl = sqrt(vx * vx + vy * vy + vz * vz) || 1; vx /= vl; vy /= vl; vz /= vl;
              if (m.side === 2 && nx * vx + ny * vy + nz * vz < 0) { nx = -nx; ny = -ny; nz = -nz; }
              var e0 = env * (.75 + .5 * ny), E0 = amb[0] + e0, E1 = amb[1] + e0, E2 = amb[2] + e0, sp = 0, t, h, q;
              for (q = 0; q < hemi.length; q++) { h = hemi[q]; t = ny * .5 + .5; E0 += (h[1].r + (h[0].r - h[1].r) * t) * h[2]; E1 += (h[1].g + (h[0].g - h[1].g) * t) * h[2]; E2 += (h[1].b + (h[0].b - h[1].b) * t) * h[2]; }
              for (q = 0; q < dir.length; q++) {
                h = dir[q]; t = nx * h.x + ny * h.y + nz * h.z; if (t <= 0) continue; t *= h.i; E0 += h.c.r * t; E1 += h.c.g * t; E2 += h.c.b * t;
                if (spK) { var hx = h.x + vx, hy = h.y + vy, hz = h.z + vz, hl = sqrt(hx * hx + hy * hy + hz * hz) || 1, nh = (nx * hx + ny * hy + nz * hz) / hl; if (nh > 0) sp += pow(nh, spE) * spK * min(1.5, h.i); }
              }
              for (q = 0; q < pt.length; q++) {
                h = pt[q]; var lx = h.x - wx, ly = h.y - wy, lz = h.z - wz, ll = sqrt(lx * lx + ly * ly + lz * lz) || 1, I = h.i; if (h.d && ll > h.d) continue;
                if (h.s) { var ca = (lx * h.s[0] + ly * h.s[1] + lz * h.s[2]) / ll; if (ca <= h.s[3]) continue; var uu = min(1, (ca - h.s[3]) / ((h.s[4] - h.s[3]) || 1)); I *= uu * uu * (3 - 2 * uu); }
                t = (nx * lx + ny * ly + nz * lz) / ll; if (t <= 0) continue; t *= I * (h.d ? pow(max(0, 1 - ll / h.d), h.k || 1) : 1); E0 += h.c.r * t; E1 += h.c.g * t; E2 += h.c.b * t;
              }
              if (!filmic) { if (E0 > .7) E0 = .7 + (E0 - .7) * .38; if (E1 > .7) E1 = .7 + (E1 - .7) * .38; if (E2 > .7) E2 = .7 + (E2 - .7) * .38; }
              var mk = (1 - met * .35) * (filmic ? .8 : 1); r = r * E0 * mk; gg = gg * E1 * mk; bl = bl * E2 * mk;
              if (sp) { r += sp * (met ? br + .15 : 1); gg += sp * (met ? bg2 + .15 : 1); bl += sp * (met ? bb + .15 : 1); }
            }
            VB[b + 4] = r; VB[b + 5] = gg; VB[b + 6] = bl; VB[b + 7] = U ? U.getX(i) : 0; VB[b + 8] = U ? U.getY(i) : 0;
            return b;
          };
          var tot = ix ? ix.count : nv, dr = g.drawRange, s = max(it.q.start, dr ? dr.start : 0), end = min(tot, it.q.start + it.q.count, dr && dr.count < Infinity ? dr.start + dr.count : Infinity), sd = m.side || 0;
          for (var i = s; i + 2 < end; i += 3) {
            var a = vert(ix ? ix.getX(i) : i), b = vert(ix ? ix.getX(i + 1) : i + 1), d = vert(ix ? ix.getX(i + 2) : i + 2), aw = VB[a + 3], bw = VB[b + 3], dw = VB[d + 3];
            if (aw < NEAR && bw < NEAR && dw < NEAR) continue;
            if ((VB[a] > aw && VB[b] > bw && VB[d] > dw) || (VB[a] < -aw && VB[b] < -bw && VB[d] < -dw) || (VB[a + 1] > aw && VB[b + 1] > bw && VB[d + 1] > dw) || (VB[a + 1] < -aw && VB[b + 1] < -bw && VB[d + 1] < -dw)) continue;
            if (sd !== 2 && aw > 0 && bw > 0 && dw > 0) {
              var f = (VB[b] / bw - VB[a] / aw) * (VB[d + 1] / dw - VB[a + 1] / aw) - (VB[b + 1] / bw - VB[a + 1] / aw) * (VB[d] / dw - VB[a] / aw); if (det < 0) f = -f;
              if (sd === 0 ? f <= 0 : f >= 0) continue;
            }
            clipTri(VB, a, b, d, S);
          }
        });
      });

      // 밝기 정리 후 화면으로
      var D8 = img.data, ex = (self.toneMappingExposure || 1) / .6, v;
      for (j = 0; j < n; j++) {
        for (k = 0; k < 3; k++) {
          v = C[j * 3 + k];
          if (filmic) { v *= ex; v = v * (2.51 * v * .36 + .018) / (v * (2.43 * v * .36 + .354) + .14); }
          v = v < 0 ? 0 : v > 1 ? 1 : v; D8[j * 4 + k] = srgb ? L2S[v * 4096 | 0] : v * 255;
        }
        D8[j * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
  }
  // 반사 환경은 만들 수 없으니 자리만 채운다 (board3d.js makeStudioEnv 가 쓴다)
  Soft3D.PMREM = function () { this.fromScene = this.fromEquirectangular = function () { return { texture: { isSoftEnv: true, dispose: function () {} }, dispose: function () {} }; }; this.dispose = this.compileEquirectangularShader = this.compileCubemapShader = function () {}; };
  window.Soft3D = Soft3D;
})();
