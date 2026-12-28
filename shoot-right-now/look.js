/* 지금 바로 쏴! — the new look (v193: 2-6 Cheorwon by day and 1-8 Busan by night).
   Brought over from the forest circuit of 별자국 and re-cut for a war game: layered
   ranges in a thin haze, full trees and grass in place of the angular ones, light
   that pools on the road at night. Presentation only: nothing here can be hit,
   hidden behind or walked on, no hit box, position, wave or saved value is touched.

   No real-time shadow, no extra screen pass, no fog cards, shafts or bloom (the
   owner had those taken out): shade and lamp light are painted once per stage into
   one picture the ground reads, the haze is painted into the far ranges and the
   ordinary distance fog.

   rail.js: begin(id) before a stage is dressed, trees(list) from floraFlush,
   build(o) after it. far.js hands its trees over through tree(). ?look=0 turns
   it off, ?look=1 leaves it on. */
(function () {
  "use strict";
  const STAGES = { 22: "day", 11: "night" };
  const OFF = /[?&]look=0/.test(location.search);
  let T = null, kind = null, id = 0, list = [], TX = {}, G = {}, MAT = {};

  const LOOK = {
    day: {
      sun: [30, 31, 80], key: [2.35, 0xffd9a6], hemi: [0.5, 0xc3d4e6, 0x6a6844], amb: [0.1, 0xc8c4bc], rim: [0.46, 0xe6d2bc], moon: [0.12, 0x9fb0d0],
      exposure: 0.90, fog: 0xb4b6ae, near: 62, far: 340, back: 0xffc77a, shade: [0.38, 0.44, 0.58],
      tone: { sat: 1.0, con: 1.08, tint: [0.012, 0.008, -0.01], vig: 0.24 },
      top: [74, 104, 138], mid: [140, 163, 184], low: [219, 208, 189], glow: [255, 214, 150], cloudLit: [250, 234, 210], cloudDark: [148, 156, 168], cover: 0.5, cloud: 1.5, thick: 0.72,
      ranges: [[0.60, 0.26, 7, [146, 164, 182], 0.60], [0.46, 0.24, 11, [116, 140, 158], 0.44], [0.345, 0.19, 15, [92, 118, 126], 0.30], [0.262, 0.11, 24, [76, 98, 82], 0.17], [0.212, 0.05, 40, [62, 80, 52], 0.08]]
    },
    night: {
      sun: [-20, 26, 30], key: [0.42, 0x9db8e6], hemi: [0.50, 0x5f7fb8, 0x262c40], amb: [0.13, 0x4a5f92], rim: [0.42, 0x7f9fd8], moon: [0.62, 0xa8c0ee],
      exposure: 0.80, fog: 0x1a2644, near: 30, far: 250, back: 0x203050, shade: [1, 1, 1],
      tone: { sat: 1.04, con: 1.08, tint: [0.0, 0.004, 0.014], vig: 0.26 },
      top: [9, 16, 42], mid: [22, 37, 78], low: [58, 72, 116], glow: [120, 104, 122], cloudLit: [70, 84, 128], cloudDark: [22, 33, 68], cover: 0.45, cloud: 1.3, thick: 0.7, stars: 1100,
      ranges: [[0.52, 0.22, 8, [40, 54, 92], 0.42], [0.40, 0.20, 12, [31, 44, 78], 0.30], [0.30, 0.15, 17, [24, 35, 64], 0.2], [0.235, 0.07, 27, [18, 27, 50], 0.12]]
    }
  };

  /* ---- small tools ---- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
  const step = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const rngOf = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const HASH = new Float32Array(65536); { const r = rngOf(9127); for (let i = 0; i < 65536; i++) HASH[i] = r(); }
  /* value noise; px: the period in x, so a panorama closes on itself */
  const noise = (x, y, px) => {
    let ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    let jx = ix + 1; if (px) { ix = ((ix % px) + px) % px; jx = ((jx % px) + px) % px; }
    const a = ((iy & 255) << 8), b = (((iy + 1) & 255) << 8); ix &= 255; jx &= 255;
    const p = HASH[a | ix], q = HASH[a | jx], r = HASH[b | ix], s = HASH[b | jx];
    return p + (q - p) * fx + (r - p + (p - q - r + s) * fx) * fy;
  };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const texOf = (cv, srgb, wrapS, wrapT, aniso) => {
    const t = new T.CanvasTexture(cv); if (srgb) t.encoding = T.sRGBEncoding; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipMapLinearFilter;
    t.wrapS = wrapS; t.wrapT = wrapT; t.anisotropy = aniso || 1; return t;
  };
  const lin = (h) => new T.Color(h).convertSRGBToLinear();

  /* ================= sky and ranges ================= */
  function skyTex(L, az) {
    const W = 2048, H = 512, w = 1024, h = 256, small = canvas(w, h), g = small.getContext("2d"), im = g.createImageData(w, h), d = im.data;
    /* v 0..1 runs from the zenith to 10 degrees under the horizon */
    const field = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {                                       /* a flat layer of cloud seen from below, so it closes up towards the horizon */
      const el = Math.max(1.5, 90 - y / (h - 1) * 100) * Math.PI / 180, q = Math.cos(el) / (Math.sin(el) + 0.10) * L.cloud;
      for (let x = 0; x < w; x++) {
        const a = x / w * 6.28319, u = Math.cos(a) * q + 60, v = Math.sin(a) * q * 1.25 + 60;
        field[y * w + x] = 0.50 * noise(u, v) + 0.26 * noise(u * 2.1 + 9, v * 2.1) + 0.15 * noise(u * 4.7, v * 4.7 + 31) + 0.09 * noise(u * 10.3, v * 10.3);
      }
    }
    for (let y = 0; y < h; y++) {
      const el = 90 - y / (h - 1) * 100, k = Math.pow(clamp(1 - el / 62, 0, 1), 1.7), lowK = Math.pow(clamp(1 - el / 24, 0, 1), 2);
      const band = step(4, 13, el) * (1 - 0.7 * step(40, 80, el));
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4; let da = Math.abs(x / w - az); da = Math.min(da, 1 - da) * 360;
        const near = Math.exp(-(da * da) / 3400), sunE = Math.hypot(da, el - 16), halo = Math.exp(-sunE / 15);
        const n = field[y * w + x], e = field[Math.min(h - 1, y + 3) * w + ((x + Math.round(clamp((az - x / w) * 40, -1, 1) * 5) + w) % w)];
        const cov = step(1 - L.cover - 0.02, 1 - L.cover + 0.24, n) * band * L.thick, lit = clamp(0.5 + (n - e) * 5 + near * 0.34 - (n - 0.56) * 1.4, 0, 1);
        for (let q = 0; q < 3; q++) {
          let c = mix(L.top[q], L.mid[q], k); c = mix(c, L.low[q], lowK * 0.9); c = mix(c, L.glow[q], clamp(near * lowK * 0.62 + halo * 0.5, 0, 0.92));
          c = mix(c, mix(L.cloudDark[q], L.cloudLit[q], lit), cov * (1 - lowK * 0.55)); d[i + q] = c;
        }
        d[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    const cv = canvas(W, H), o = cv.getContext("2d"); o.imageSmoothingEnabled = true; o.drawImage(small, 0, 0, W, H);
    if (L.stars) { const R = rngOf(77); for (let i = 0; i < L.stars; i++) { const y = Math.pow(R(), 0.8) * H * 0.80, x = R() * W, a = 0.25 + R() * 0.75, r = R() < 0.07 ? 1.25 : 0.7, f = field[Math.min(h - 1, y >> 1) * w + Math.min(w - 1, x >> 1)]; if (f > 0.6) continue; const el = 90 - y / H * 100, sx = 1 / Math.max(0.3, Math.cos(el * Math.PI / 180)); o.fillStyle = "rgba(" + (R() < 0.3 ? "255,232,206," : "214,228,255,") + (a * step(6, 26, el)).toFixed(2) + ")"; o.beginPath(); o.ellipse(x, y, r * sx, r, 0, 0, 7); o.fill(); } }
    const t = texOf(cv, true, T.RepeatWrapping, T.ClampToEdgeWrapping, 1); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
  }
  /* five ranges, each paler than the one in front of it, mist lying in every valley */
  function rangeTex(L, az, base) {
    const W = 4096, H = 256, d = new Uint8Array(W * H * 4), n = L.ranges.length, tops = [];
    const R = rngOf(31), night = !!L.stars, lamps = [];
    L.ranges.forEach((r, k) => {
      const a = new Float32Array(W), P = r[2], o = 13 * k + 5;
      for (let x = 0; x < W; x++) {
        const u = x / W, ridge = (f, y) => 1 - Math.abs(noise(u * f, y, f) * 2 - 1);
        let v = 0.5 * noise(u * P, o, P) + 0.27 * ridge(P * 3, o + 2) + 0.14 * ridge(P * 7, o + 4) + 0.06 * noise(u * P * 19, o + 6, P * 19);
        if (k > n - 3) v += 0.12 * (noise(u * 1400, o + 8, 1400) - 0.5) + 0.10 * (noise(u * 620, o + 9, 620) - 0.5);          /* tree tops along the near crests */
        else v += 0.035 * (noise(u * 900, o + 8, 900) - 0.5);
        a[x] = (r[0] + r[1] * (v - 0.55) * 1.9) * H;
      }
      tops.push(a);
    });
    const fog = [base >> 16, (base >> 8) & 255, base & 255];
    for (let x = 0; x < W; x++) {
      let da = Math.abs(x / W - az); da = Math.min(da, 1 - da) * 360; const near = Math.exp(-(da * da) / 3000);
      for (let y = 0; y < H; y++) {
        const up = H - 1 - y, i = (up * W + x) * 4; let k = -1;
        for (let q = n - 1; q >= 0; q--) if (up <= tops[q][x]) { k = q; break; }
        if (k < 0) { d[i] = fog[0]; d[i + 1] = fog[1]; d[i + 2] = fog[2]; d[i + 3] = 0; continue; }
        const r = L.ranges[k], under = tops[k][x] - up, u = x / W, P = 90 + k * 60;
        /* spurs running down from the crest, lit on the side of the sun */
        const s1 = noise(u * P + under * 0.022, k * 9 + under * 0.012, P), s2 = noise((u + 2.2 / W) * P + under * 0.022, k * 9 + under * 0.012, P);
        const lit = clamp((s1 - s2) * 16 * (clamp((x / W - az) * 24, -1, 1)), -1, 1), leaf = noise(u * 1500, up * 0.42 + k * 31, 1500) - 0.5;
        const sh = 1 + (night ? 0.12 : 0.17) * lit * (0.5 + 0.18 * k) + leaf * (0.03 + 0.055 * k) + (s1 - 0.5) * 0.2;
        const mist = clamp(1 - up / (H * (0.30 - k * 0.022)), 0, 1), hz = clamp(r[4] + (1 - r[4]) * Math.pow(mist, 1.25) * 0.94 + clamp(under / (H * 0.42), 0, 1) * 0.16, 0, 1);
        const edge = clamp(tops[k][x] - up + 0.6, 0, 1);
        for (let q = 0; q < 3; q++) {
          const air = mix(fog[q], L.glow[q], near * (night ? 0.10 : 0.34)), c = mix(clamp(r[3][q] * sh, 0, 255), air, hz);
          d[i + q] = mix(c, fog[q], step(0.215, 0.165, up / H));
        }
        d[i + 3] = 255 * (k === 0 ? edge : 1);
      }
    }
    if (night) {                                                       /* the hill towns behind the bay */
      const add = (x, up, r, c, a) => { const X = Math.round(x), Y = Math.round(up); for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) { const q = Math.exp(-(xx * xx + yy * yy) / (r * r)) * a; if (q < 0.02) continue; const i = (clamp(Y + yy, 0, H - 1) * W + ((X + xx + W) % W)) * 4; for (let m = 0; m < 3; m++) d[i + m] = Math.min(255, d[i + m] + c[m] * q); } };
      for (let i = 0; i < 5200; i++) {
        const x = R() * W, k = 1 + (R() * (n - 1) | 0), town = noise(x / W * 26, k * 7 + 3, 26); if (town < 0.52) continue;
        const top = tops[k][x | 0], lo = k + 1 < n ? tops[k + 1][x | 0] : H * 0.17, up = lo + (top - lo) * Math.pow(R(), 1.7) * 0.72; if (up < H * 0.18 || up > top - 3) continue;
        const c = R() < 0.72 ? [255, 190, 108] : R() < 0.6 ? [255, 232, 196] : [150, 196, 255]; add(x, up, 0.75 + R() * 0.55, c, (0.35 + R() * 0.6) * (0.55 + 0.15 * k)); if (R() < 0.08) add(x, up, 2.4, c, 0.3);
      }
    }
    /* raw bytes, not a canvas: a canvas forgets the colour of a clear pixel and draws a dark line along the crest */
    const t = new T.DataTexture(d, W, H, T.RGBAFormat); t.encoding = T.sRGBEncoding; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipMapLinearFilter; t.generateMipmaps = true; t.wrapS = T.RepeatWrapping; t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 2; t.needsUpdate = true; return t;
  }

  /* ================= ground pictures ================= */
  function macroTex() {
    if (TX.macro) return TX.macro;
    const S = 256, cv = canvas(S, S), g = cv.getContext("2d"), im = g.createImageData(S, S), d = im.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const f = (p, o) => { const u = x / S * p, v = y / S * p, a = noise(u, v + o, p), b = noise(u, v - p + o, p), k = y / S; return a * (1 - k) + b * k; };
      const i = (y * S + x) * 4; d[i] = 255 * (0.55 * f(4, 40) + 0.3 * f(9, 80) + 0.15 * f(21, 120)); d[i + 1] = 255 * (0.5 * f(7, 150) + 0.32 * f(17, 190) + 0.18 * f(40, 200)); d[i + 2] = 255 * f(64, 100); d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return (TX.macro = texOf(cv, false, T.RepeatWrapping, T.RepeatWrapping, 4));
  }
  /* blades seen from above, laid in every direction (grass) or in planted rows (rice) */
  function bladeTex(key, base, cols, rows) {
    if (TX[key]) return TX[key];
    const S = 512, cv = canvas(S, S), g = cv.getContext("2d"), R = rngOf(key.length * 991 + rows);
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    const put = (x, y, a, l, w, c, al) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = x + ox, Y = y + oy; if (X < -l || Y < -l || X > S + l || Y > S + l) continue; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l * 0.5 + 1, Y + Math.sin(a) * l * 0.5, X + Math.cos(a + 0.35) * l, Y + Math.sin(a + 0.35) * l); g.stroke(); } };
    for (let i = 0; i < 5200; i++) { const x = R() * S; let y = R() * S; if (rows) { const p = S / rows; y = (Math.floor(y / p) + 0.5 + (R() - 0.5) * 0.62) * p; } put(x, y, R() * 6.283, 7 + R() * 13, 0.9 + R() * 1.5, cols[(R() * cols.length) | 0], 0.35 + R() * 0.5); }
    g.globalAlpha = 1; return (TX[key] = texOf(cv, true, T.RepeatWrapping, T.RepeatWrapping, 8));
  }

  /* one picture over the played strip: by day how much sun reaches the ground,
     by night the light that lands on it */
  let REG = { x0: -48, z0: -292, w: 96, d: 400 };
  function groundMap(night, boxes, trees, lights, L) {
    const W = night ? 1024 : 512, H = night ? 1024 : 2048, cv = canvas(W, H), g = cv.getContext("2d"), X = (x) => (x - REG.x0) / REG.w * W, Z = (z) => (z - REG.z0) / REG.d * H;
    g.fillStyle = night ? "#000" : "#fff"; g.fillRect(0, 0, W, H);
    if (!night) {
      const s = L.sun, dx = -s[0] / s[1], dz = -s[2] / s[1];
      const hull = (p) => { p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), l = [], u = []; for (const q of p) { while (l.length > 1 && c(l[l.length - 2], l[l.length - 1], q) <= 0) l.pop(); l.push(q); } for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (u.length > 1 && c(u[u.length - 2], u[u.length - 1], q) <= 0) u.pop(); u.push(q); } l.pop(); u.pop(); return l.concat(u); };
      boxes.forEach((b) => { const h = hull(b.map((p) => [X(p[0] + dx * p[1]), Z(p[2] + dz * p[1])])); if (h.length < 3) return; g.fillStyle = "rgba(0,0,0,.74)"; g.beginPath(); h.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); });
      const R = rngOf(5);
      trees.forEach((t) => {
        if (Math.abs(t.x) > 78) return; const kx = W / REG.w, kz = H / REG.d;
        g.strokeStyle = "rgba(0,0,0,.6)"; g.lineWidth = Math.max(1.2, t.h * 0.04 * kx); g.beginPath(); g.moveTo(X(t.x), Z(t.z)); g.lineTo(X(t.x + dx * t.h * 0.5), Z(t.z + dz * t.h * 0.5)); g.stroke();
        const n = t.round ? 26 : 30;
        for (let i = 0; i < n; i++) { const f = t.round ? 0.36 + R() * 0.62 : 0.1 + R() * 0.9, w = t.round ? t.r * Math.sqrt(Math.max(0.1, 1 - Math.pow((f - 0.66) / 0.36, 2))) : t.r * (1.05 - f), a = (R() - 0.5) * 2 * w; g.fillStyle = "rgba(0,0,0,.24)"; g.beginPath(); g.ellipse(X(t.x + a + dx * t.h * f), Z(t.z + (R() - 0.5) * w + dz * t.h * f), Math.max(1, w * 0.5 * kx), Math.max(1.4, w * 0.75 * kz), 0, 0, 7); g.fill(); }
      });
    } else {
      g.globalCompositeOperation = "lighter";
      lights.forEach((l) => {
        const c = l.c, x = X(l.x), z = Z(l.z), rx = l.r / REG.w * W, rz = l.r / REG.d * H;
        g.save(); g.translate(x, z); g.scale(rx, rz); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        const a = (k) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (k * l.k).toFixed(3) + ")";
        gr.addColorStop(0, a(0.95)); gr.addColorStop(0.16, a(0.70)); gr.addColorStop(0.4, a(0.30)); gr.addColorStop(0.7, a(0.085)); gr.addColorStop(1, a(0)); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
      });
      g.globalCompositeOperation = "source-over";
    }
    g.strokeStyle = night ? "#000" : "#fff"; g.lineWidth = 3; g.strokeRect(0, 0, W, H);
    return texOf(cv, false, T.ClampToEdgeWrapping, T.ClampToEdgeWrapping, 8);
  }

  /* the ground reads its picture. role: road | grass | soil */
  function dressGround(m, role, night, map, L) {
    const prev = m.onBeforeCompile, key0 = m.customProgramCacheKey ? m.customProgramCacheKey() : "";
    const U = { tLk: { value: map }, tLkM: { value: macroTex() }, uLkR: { value: new T.Vector4(REG.x0, REG.z0, 1 / REG.w, 1 / REG.d) }, uLkS: { value: new T.Color(L.shade[0], L.shade[1], L.shade[2]) } };
    m.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(this, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = "varying vec3 vLkW;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n#ifdef USE_INSTANCING\nvLkW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvLkW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif");
      let f = "varying vec3 vLkW;uniform sampler2D tLk,tLkM;uniform vec4 uLkR;uniform vec3 uLkS;\n#define LK_UV(p) vec2((p.x-uLkR.x)*uLkR.z,1.-(p.y-uLkR.y)*uLkR.w)\n" + sh.fragmentShader;
      const tint = role === "grass"
        /* far blades run together instead of sparkling */
        ? "\n#ifdef USE_MAP\ndiffuseColor.rgb=mix(diffuseColor.rgb,mapTexelToLinear(texture2D(map,vUv,4.)).rgb*diffuse,.25+.70*smoothstep(12.,48.,length(vViewPosition)));\n#endif\nvec3 lkA=texture2D(tLkM,vLkW.xz/61.).rgb,lkB=texture2D(tLkM,vLkW.zx/17.).rgb;float lkK=lkA.r*.62+lkB.g*.38;diffuseColor.rgb*=mix(vec3(.66,.80,.56),vec3(1.34,1.14,.82),smoothstep(.34,.66,lkK));diffuseColor.rgb*=.80+.40*lkB.r;"
        : role === "road"
          /* the stone grain of the tarmac crawls when it is lit brighter: lay most of it down */
          ? "\n#ifdef USE_MAP\ndiffuseColor.rgb=mix(diffuseColor.rgb,mapTexelToLinear(texture2D(map,vUv,3.2)).rgb*diffuse," + (night ? ".66" : ".40") + ");\n#endif\nvec3 lkA=texture2D(tLkM,vLkW.xz/38.).rgb,lkB=texture2D(tLkM,vLkW.zx/11.).rgb;float lkE=smoothstep(3.6,6.6,abs(vLkW.x));diffuseColor.rgb*=" + (night ? ".82" : ".44") + "+.36*lkA.r;" + (night ? "" : "diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.215,.15)*(.7+.6*lkB.g),lkE*smoothstep(.42,.66,lkB.r+.16*lkE)*.6);")
          : "vec3 lkA=texture2D(tLkM,vLkW.xz/38.).rgb,lkB=texture2D(tLkM,vLkW.zx/11.).rgb;diffuseColor.rgb*=" + (night ? ".74" : ".12") + "+.52*(lkA.r*.6+lkB.g*.4);";
      f = f.replace("#include <color_fragment>", "#include <color_fragment>\n" + tint);
      if (role === "road" && !night) f = f.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,.80+.18*lkB.g);");
      let end = "";
      if (!night) end = "float lkS=texture2D(tLk,LK_UV(vLkW.xz)).r;gl_FragColor.rgb*=mix(uLkS,vec3(1.),lkS);";
      else {
        /* the lamp's pool, then its smear towards the eye on the damp road: the
           same picture read a few metres further along the line of sight */
        const far = [2.2, 5.5, 11];
        end = "vec3 lkV=vLkW-cameraPosition;float lkD=length(lkV);vec2 lkH=normalize(lkV.xz);float lkF=pow(1.-clamp(-lkV.y/lkD,0.,1.),3.);";
        end += "vec3 lkL=texture2D(tLk,LK_UV(vLkW.xz)).rgb;gl_FragColor.rgb+=(diffuseColor.rgb*5.2+.010)*lkL*(.22+.78*lkL);float lkP=" + (role === "road" ? "smoothstep(.36,.66,texture2D(tLkM,vLkW.xz/13.).r)" : ".25") + ";";
        end += "vec3 lkQ=vec3(0.);" + far.map((t, i) => "lkQ+=texture2D(tLk,LK_UV((vLkW.xz+lkH*" + t.toFixed(1) + "))).rgb*" + (1 - i * 0.2).toFixed(2) + ";").join("") + "lkQ/=" + far.length.toFixed(1) + ";gl_FragColor.rgb+=lkQ*lkQ*lkF*lkP*1.1;";
      }
      f = f.replace("#include <tonemapping_fragment>", end + "\n#include <tonemapping_fragment>");
      sh.fragmentShader = f;
    };
    m.customProgramCacheKey = () => key0 + "|lk-" + role + (night ? "n" : "d");
    m.needsUpdate = true;
  }

  /* ================= trees and grass ================= */
  const geo = (p, n, c, tip) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setAttribute("aTip", new T.Float32BufferAttribute(tip, 1)); return g; };
  /* a spruce: star-shaped skirts, dark inside, the tips catching the light */
  function conifer(tiers, arms, seed) {
    const R = rngOf(seed), P = [], N = [], C = [], K = [];
    const v = (x, y, z, nx, ny, nz, tip) => { const l = Math.hypot(nx, ny, nz) || 1, e = tip < 0 ? 0 : tip, s = 0.30 + 0.70 * e, h = 0.74 + 0.34 * y; P.push(x, y, z); N.push(nx / l, ny / l, nz / l); K.push(e); if (tip < 0) C.push(0.13, 0.088, 0.06); else C.push(mix(0.022, 0.092, e) * s * h * 1.5, mix(0.050, 0.150, e) * s * h * 1.5, mix(0.028, 0.050, e) * s * h * 1.5); };
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, b = (i + 1) / 5 * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)], q = 0.10; [[A, 0], [A, 0.2], [B, 0], [B, 0], [A, 0.2], [B, 0.2]].forEach((e) => v(e[0][0] * q, e[1], e[0][1] * q, e[0][0], 0, e[0][1], -1)); }
    for (let k = 0; k < tiers; k++) {
      const f = k / tiers, y0 = 0.13 + 0.82 * Math.pow(f, 0.92), r0 = (1.03 - f) * (0.88 + 0.24 * R()), h = 1.25 / tiers * (1.15 - 0.2 * f) + 0.03, turn = R() * 6.283, n = Math.max(4, arms - Math.floor(f * 2)), ring = [], ox = (R() - 0.5) * 0.06, oz = (R() - 0.5) * 0.06;
      for (let i = 0; i < n * 2; i++) { const a = turn + i / (n * 2) * Math.PI * 2 + (R() - 0.5) * 0.24, out = i % 2 === 0, r = r0 * (out ? 0.84 + R() * 0.32 : 0.52 + R() * 0.14); ring.push([ox + Math.cos(a) * r, y0 - (out ? h * (0.24 + R() * 0.14) : -h * 0.10), oz + Math.sin(a) * r, out ? 1 : 0.34]); }
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        v(ox, y0 + h, oz, 0, 1, 0, 0.12); v(b[0], b[1], b[2], b[0], 0.62, b[2], b[3]); v(a[0], a[1], a[2], a[0], 0.62, a[2], a[3]);
        if (tiers > 5) { v(0, y0 + h * 0.25, 0, 0, -1, 0, 0); v(a[0], a[1], a[2], a[0], -0.7, a[2], a[3] * 0.3); v(b[0], b[1], b[2], b[0], -0.7, b[2], b[3] * 0.3); }
      }
    }
    return geo(P, N, C, K);
  }
  /* a broadleaf: a dark heart and loose sprays of leaves over it, so its edge is
     ragged like a real crown and not a ball */
  function broad(seed, sprays) {
    const R = rngOf(seed), P = [], N = [], C = [], K = [], bark = [0.10, 0.074, 0.052];
    const limb = (a, b, r0, r1) => { for (let i = 0; i < 5; i++) { const t = i / 5 * 6.2832, u = (i + 1) / 5 * 6.2832, q = (s, w, r) => [w[0] + Math.cos(s) * r, w[1], w[2] + Math.sin(s) * r]; [[q(t, a, r0), t], [q(t, b, r1), t], [q(u, a, r0), u], [q(u, a, r0), u], [q(t, b, r1), t], [q(u, b, r1), u]].forEach((e) => { P.push(...e[0]); N.push(Math.cos(e[1]), 0, Math.sin(e[1])); C.push(...bark); K.push(0); }); } };
    limb([0, 0, 0], [0.03, 0.46, 0.02], 0.10, 0.065); limb([0.03, 0.34, 0.02], [0.42, 0.60, 0.16], 0.05, 0.03); limb([0.02, 0.38, 0.02], [-0.36, 0.64, -0.2], 0.05, 0.03);
    const B = [[0, 0.60, 0, 0.68], [0.02, 0.82, 0.02, 0.46]]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + R() * 0.6; B.push([Math.cos(a) * 0.54, 0.42 + R() * 0.26, Math.sin(a) * 0.54, 0.36 + R() * 0.15]); }
    const push = (p, n, e) => { const l = Math.hypot(n[0], n[1], n[2]) || 1, hi = clamp((p[1] - 0.36) / 0.6, 0, 1), s = (0.34 + 0.66 * e) * (0.62 + 0.5 * hi); P.push(p[0], p[1], p[2]); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(mix(0.036, 0.130, e) * s * 1.4, mix(0.066, 0.190, e) * s * 1.4, mix(0.028, 0.050, e) * s * 1.4); K.push(e * hi); };
    B.forEach((b) => { const g = new T.IcosahedronGeometry(1, sprays ? 0 : 1), p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = b[3] * 0.8 * (0.86 + 0.28 * noise(x * 2.3 + b[0] * 9 + 5, z * 2.3 + y * 2.1 + 5)), q = [b[0] + x * k, b[1] + y * k * 0.52, b[2] + z * k]; push(q, [x + q[0] * 0.5, y + 0.25, z + q[2] * 0.5], sprays ? 0.16 + 0.22 * Math.max(0, y) : 0.3 + 0.45 * Math.max(0, y)); } g.dispose(); });
    for (let i = 0; i < sprays; i++) {
      const b = B[(R() * B.length) | 0], a = R() * 6.2832, y = R() * 1.75 - 0.75, s = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))), d = [Math.cos(a) * s, clamp(y, -1, 1), Math.sin(a) * s], k = b[3] * (0.80 + R() * 0.34), c = [b[0] + d[0] * k, b[1] + d[1] * k * 0.52, b[2] + d[2] * k];
      if (B.some((o) => o !== b && Math.hypot(c[0] - o[0], (c[1] - o[1]) / 0.52, c[2] - o[2]) < o[3] * 0.72)) continue;
      const w = 0.062 + R() * 0.062, t = R() * 6.2832, e = clamp(0.42 + 0.5 * d[1] + (R() - 0.5) * 0.4, 0.1, 1);
      const u = [Math.cos(t), 0.25 * (R() - 0.5), Math.sin(t)], q = [-Math.sin(t) * 0.8, 0.42 * (R() - 0.3), Math.cos(t) * 0.8], n = [d[0] + 0.3 * c[0], d[1] + 0.35, d[2] + 0.3 * c[2]];
      push([c[0] - u[0] * w, c[1] - u[1] * w, c[2] - u[2] * w], n, e * 0.8); push([c[0] + u[0] * w, c[1] + u[1] * w - 0.02, c[2] + u[2] * w], n, e * 0.8); const A = [c[0] + q[0] * w * 1.9, c[1] + q[1] * w * 1.9, c[2] + q[2] * w * 1.9], Z = [c[0] - q[0] * w * 1.5, c[1] - q[1] * w * 1.5 - 0.03, c[2] - q[2] * w * 1.5]; push(A, n, e);
      push([c[0] - u[0] * w, c[1] - u[1] * w, c[2] - u[2] * w], n, e * 0.8); push([c[0] + u[0] * w, c[1] + u[1] * w - 0.02, c[2] + u[2] * w], n, e * 0.8); push(Z, n, e * 0.7);
    }
    return geo(P, N, C, K);
  }
  function tuft(blades, spread, seed) {
    const R = rngOf(seed), P = [], N = [], C = [], K = [];
    for (let i = 0; i < blades; i++) { const a = R() * 6.283, x = (R() - 0.5) * spread, z = (R() - 0.5) * spread, h = 0.5 + R() * 0.5, w = 0.045 + R() * 0.03, l = 0.16 + R() * 0.3; P.push(x - Math.sin(a) * w, 0, z + Math.cos(a) * w, x + Math.sin(a) * w, 0, z - Math.cos(a) * w, x + Math.cos(a) * l, h, z + Math.sin(a) * l); for (let k = 0; k < 3; k++) N.push(Math.cos(a) * 0.25, 1, Math.sin(a) * 0.25); C.push(0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 1, 1, 1); K.push(0, 0, 1); }
    return geo(P, N, C, K);
  }
  /* leaves let the low sun through: the tips light up when looked at against it */
  function leafMat(L, grass) {
    const m = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: T.DoubleSide }), back = lin(L.back);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uBack = { value: back };
      let v = "attribute float aTip;uniform vec3 uBack;\n" + sh.vertexShader.replace("#include <lights_lambert_vertex>", "#include <lights_lambert_vertex>\n#if NUM_DIR_LIGHTS > 0\n{float bk=pow(max(dot(normalize(mvPosition.xyz),directionalLights[0].direction),0.),3.);vLightFront+=uBack*(aTip*bk*" + (grass ? "1.5" : "2.6") + ");\n#ifdef DOUBLE_SIDED\nvLightBack=vLightFront;vIndirectBack=vIndirectFront;\n#endif\n}\n#endif");
      /* grass sinks into the ground before it is far enough to sparkle, and its blades widen with distance */
      if (grass) v = v.replace("#include <begin_vertex>", "vec3 transformed=vec3(position);\n{vec3 gp=vec3(instanceMatrix[3]);float gd=length((modelViewMatrix*vec4(gp,1.)).xyz);transformed.xz*=1.+gd*.035;transformed*=1.-smoothstep(26.,48.,gd);}").replace("#include <color_vertex>", "#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor=mix(vColor,instanceColor*.66,smoothstep(8.,30.,length((modelViewMatrix*vec4(vec3(instanceMatrix[3]),1.)).xyz)));\n#endif");
      sh.vertexShader = v;
    };
    m.customProgramCacheKey = () => "lkleaf" + (grass ? "g" : "t"); return m;
  }
  const cells = (l, s) => { const m = new Map(); l.forEach((t) => { const k = Math.floor(t.x / s) + "," + Math.floor(t.z / s); let a = m.get(k); if (!a) m.set(k, a = []); a.push(t); }); return m; };
  function plant(root, g, mat, items, place, name) {
    const im = new T.InstancedMesh(g.clone(), mat, items.length), m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), s = new T.Vector3(), c = new T.Color(), bb = new T.Box3();
    items.forEach((t, i) => { place(t, p, s, c); m4.compose(p, q.setFromAxisAngle(up, t.t * 40), s); im.setMatrixAt(i, m4); im.setColorAt(i, c); bb.expandByPoint(p); bb.expandByPoint(p.clone().add(s)); bb.expandByPoint(p.clone().sub(new T.Vector3(s.x, 0, s.z))); });
    im.geometry.boundingSphere = bb.getBoundingSphere(new T.Sphere()); im.name = name; tag(im); im.frustumCulled = true; root.add(im); return im;
  }
  const tag = (m) => { m.userData.noBlock = 1; m.userData.keep = 1; m.userData.far = 1; m.userData.look = 1; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; return m; };

  /* ================= per stage ================= */
  function begin(three, stage, side) { T = three; id = stage; kind = OFF || side ? null : STAGES[stage] || null; list = []; window.__look = kind; window.__lookCine = kind === "night" ? 0.82 : 1; return kind; }
  /* far.js: a tree at a world spot */
  function tree(x, y, z, h, pine, small) { list.push({ x: x, y: y, z: z, h: h, r: h * (pine ? 0.2 : 0.36), round: !pine, far: !!small, t: (list.length * 0.61803 + x * 0.013) % 1 }); }
  /* rail.js: takes the pines and street trees off the list, hands back rocks and bushes */
  function trees(l) {
    if (!kind) return l; const BASE = { pine: 2.7, pine2: 3.565, common: 2.481, commonAutumn: 2.481 };
    return l.filter((p) => { const b = BASE[p.model]; if (!b || (p.kind !== "pine" && p.kind !== "tree")) return true; const h = p.s * b; tree(p.x, p.y, p.z, h * (p.kind === "pine" ? 1.12 : 1.04), p.kind === "pine", !p.cast); list[list.length - 1].gold = p.model === "commonAutumn"; return false; });
  }

  function build(o) {
    if (!kind) return null;
    const t0 = performance.now(), L = LOOK[kind], night = kind === "night", S = o.root, scene = o.ctx.scene, LT = o.ctx.LT || {}, V = new T.Vector3();
    S.updateMatrixWorld(true);
    { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; o.path.forEach((p) => { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }); REG = { x0: a - 46, z0: c - 56, w: b - a + 92, d: d - c + 112 }; }
    const set = (l, v) => { if (!l || !v) return; l.intensity = v[0]; l.color.setHex(v[1]); if (v[2] != null && l.groundColor) l.groundColor.setHex(v[2]); };
    set(LT.hemi, L.hemi); set(LT.amb, L.amb); set(LT.key, L.key); set(LT.rim, L.rim); set(LT.moon, L.moon);
    window.__mgSun = L.sun; o.ctx.renderer.toneMappingExposure = window.__baseExposure = L.exposure;
    if (window.MGPost) window.MGPost.setTone(L.tone);
    /* fog and backdrop are mixed in after the colours are encoded, so they take the plain value */
    scene.fog.color.setHex(L.fog); scene.fog.near = L.near; scene.fog.far = L.far; scene.background = new T.Color(L.fog);

    /* sky: u at which the sun (or the glow over the town) stands */
    const sx = night ? 110 : L.sun[0], sz = night ? 20 : L.sun[2], az = ((Math.atan2(sz, -sx) / 6.2832) + 1) % 1;
    if (o.sky) {
      o.sky.geometry.dispose(); o.sky.geometry = new T.SphereGeometry(320, 40, 14, 0, Math.PI * 2, 0, Math.PI * 100 / 180);
      o.sky.material = new T.MeshBasicMaterial({ map: TX["sky" + kind] || (TX["sky" + kind] = skyTex(L, az)), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false });
    }
    let band = null; S.traverse((q) => { if (q.userData.ridge && q.isMesh) band = q; });
    if (band) { band.material = new T.MeshBasicMaterial({ map: TX["range" + kind] || (TX["range" + kind] = rangeTex(L, 1.5 - (((Math.atan2(sx, sz) / 6.2832) + 1) % 1), L.fog)), transparent: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }); band.userData.fogHex = scene.fog.color.getHex(); }
    (o.clouds || []).forEach((c) => { c.visible = false; });
    S.children.forEach((c) => { if (c.renderOrder === -90 && !c.isMesh) c.visible = false; });            /* the stepped sun: the glow stays */

    const add = new T.Group(); add.name = "look"; tag(add); S.add(add);
    /* ---- what throws a shadow, what gives light ---- */
    const boxes = [], lights = [], glows = [], seaL = [], m4 = new T.Matrix4(), corners = (mw, b) => { const l = []; for (let i = 0; i < 8; i++) { V.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(mw); l.push([V.x, Math.max(0, V.y - 0.26), V.z]); } return l; };
    if (!night) S.traverse((q) => {
      if (!q.isMesh || !q.visible || !q.geometry || q.userData.ridge || q.userData.far || q.userData.hill || q === o.sky || [].concat(q.material)[0].transparent || [].concat(q.material)[0].isMeshBasicMaterial) return;
      const g = q.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, use = (mw) => { const c = corners(mw, b); let a = 1e9, h = -1e9, x = 0, wx = 1e9, wX = -1e9; c.forEach((p) => { a = Math.min(a, p[1]); h = Math.max(h, p[1]); x += p[0] / 8; wx = Math.min(wx, p[0]); wX = Math.max(wX, p[0]); }); if (h < 2.0 || h > 40 || Math.abs(x) > 60 || wX - wx > 40) return; if (h - a < 0.09 && wX - wx < 0.3) return; if (a > 2 && h - a < 0.4 && wX - wx < 2.4) return; boxes.push(c); };
      if (q.isInstancedMesh) { for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, m4); use(m4.clone().premultiply(q.matrixWorld)); } } else if (b.max.z - b.min.z < 60) use(q.matrixWorld);
    });
    if (night) {
      const warm = [255, 184, 104];
      (o.lamps || []).forEach((p) => { p.visible = false; p.getWorldPosition(V); if (V.y > 2) return; lights.push({ x: V.x, z: V.z, r: 14, k: 1, c: warm }); glows.push([V.x, V.y + 5.98, V.z, 2.6, 1.0, 0.72, 0.40, 0.62], [V.x, V.y + 5.98, V.z, 0.8, 1.0, 0.9, 0.72, 0.9]); });
      {                                                                /* a row of lamps along the sea wall, heads over the road */
        const zs = []; for (let z = -104; z <= 70; z += 20) zs.push(z); const X = 12.0, parts = [[0.2, 6.6, 0.2, 0, 3.3], [2.4, 0.1, 0.12, -1.1, 6.55], [0.9, 0.14, 0.34, -2.2, 6.46]];
        const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: lin(0x59616c) }), zs.length * 3); let n = 0; const s = new T.Vector3(), q = new T.Quaternion();
        zs.forEach((z) => { parts.forEach((p) => { m4.compose(V.set(X + p[3], 0.3 + p[4], z), q, s.set(p[0], p[1], p[2])); im.setMatrixAt(n++, m4); }); lights.push({ x: X - 2.6, z: z, r: 14, k: 1, c: warm }); glows.push([X - 2.2, 6.66, z, 2.6, 1.0, 0.72, 0.40, 0.62], [X - 2.2, 6.66, z, 0.8, 1.0, 0.9, 0.72, 0.9]); });
        im.frustumCulled = false; im.name = "look-lamps"; tag(im); add.add(im);
      }
      /* shop fronts and signs spill onto the pavement before them */
      const bb = new T.Box3(), near = (x, z) => { let d = 1e9, n = null; for (let i = 0; i + 1 < o.path.length; i++) { const a = o.path[i], b = o.path[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], k = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1), px = a[0] + ux * k, pz = a[1] + uz * k, e = Math.hypot(x - px, z - pz); if (e < d) { d = e; n = [px, pz]; } } return [d, n]; };
      S.traverse((q) => {
        if (!q.isMesh || q.isInstancedMesh || q.userData.far || q.userData.ridge || q === o.sky) return; const m = [].concat(q.material)[0]; if (!m || m.transparent || !m.color) return; const em = m.emissive && m.emissiveIntensity > 0.4 && m.emissive.getHex() ? m.emissive : m.isMeshBasicMaterial ? m.color : null; if (!em) return;
        bb.setFromObject(q); const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, d = bb.max.z - bb.min.z; if (h < 0.35 || Math.max(w, d) < 0.8 || Math.max(w, d) > 30 || bb.min.y > 7) return;
        const x = (bb.min.x + bb.max.x) / 2, z = (bb.min.z + bb.max.z) / 2, e = near(x, z); if (e[0] > 26 || !e[1]) return; const k = 3.2 / (e[0] || 1), c = m.map || em.r + em.g + em.b > 2.6 ? [255, 206, 146] : [120 + em.r * 135, 120 + em.g * 135, 120 + em.b * 135];
        lights.push({ x: x + (e[1][0] - x) * k, z: z + (e[1][1] - z) * k, r: 4 + Math.max(w, d) * 0.6, k: 0.42, c: c.map((q) => q | 0) });
      });
      /* the harbour bridge wears its lamps, and the bay carries them */
      (o.marks || []).forEach((k) => {
        if (k[0] !== "suspension") return; const h = k[4], len = k[5], c = Math.cos(k[3]), s = Math.sin(k[3]), at = (x, y, z) => [k[1] + x * c + z * s, y, k[2] - x * s + z * c], x0 = -len / 2, x1 = len / 2, t = [x0 + len * 0.28, x0 + len * 0.72];
        [-3.2, 3.2].forEach((zz, side) => { [[x0, t[0], 3], [t[0], t[1], h * 0.55], [t[1], x1, 3]].forEach((q) => { const n = Math.round((q[1] - q[0]) / 4.2); for (let i = 0; i <= n; i++) { const u = i / n, p = at(q[0] + (q[1] - q[0]) * u, h - 0.5 - q[2] * 4 * u * (1 - u), zz); if (!side) glows.push([p[0], p[1], p[2], 1.25, 0.56, 0.78, 1.0, 0.8]); } }); });
        for (let x = x0; x <= x1; x += 8) { const p = at(x, 5.6, -3); glows.push([p[0], p[1], p[2], 1.9, 1.0, 0.70, 0.36, 0.75]); seaL.push([p[0], p[2], 1.5, [255, 176, 96], 0.9]); }
        t.forEach((x) => { for (let y = 6; y < h; y += 5) { const p = at(x, y, -3.9); glows.push([p[0], p[1], p[2], 1.7, 0.52, 0.74, 1.0, 0.5]); } const p = at(x, 0, 0); seaL.push([p[0], p[2], 4.5, [120, 170, 255], 0.8]); });
      });
      const F = window.MGFar && window.MGFar.LAND[id]; ((F && F.isle) || []).forEach((q) => { if (q[2]) for (let i = 0; i < 22; i++) seaL.push([q[0] - 19, q[1] - 50 + i * 4.7, 1.6 + (i * 7 % 5) * 0.5, i % 4 ? [255, 190, 110] : [170, 200, 255], 0.4 + (i * 3 % 5) * 0.09]); });
    }
    const map = groundMap(night, boxes, list, lights, L);

    /* ---- ground ---- */
    const done = new Map(), bb = new T.Box3(); let grass = null, rice = null, seen = 0;
    if (!night) { grass = bladeTex("lkGrass", "#59612f", ["#6d7638", "#7f8644", "#8f8c4c", "#4b562a", "#a19a5a", "#5f6c34"], 0); rice = bladeTex("lkRice", "#6e6232", ["#b8984a", "#c9a955", "#a2873e", "#d6b964", "#8c7c3c", "#93904a"], 7); }
    S.traverse((q) => {
      if (!q.isMesh || q.userData.look || q.userData.far || q.userData.hill || q.userData.ridge || q === o.sky || Array.isArray(q.material)) return; const m = q.material; if (!m.isMeshStandardMaterial || m.transparent) return;
      let role = null; const key = m.map && (m.map.__key || m.map.image && m.map.image.__key) || "";
      if (o.sea && q === o.sea) { if (night) m.color.setRGB(0.010, 0.030, 0.062); return; }
      {
        if (q.isInstancedMesh) { if (!q.geometry.boundingBox) q.geometry.computeBoundingBox(); if (q.geometry.type !== "PlaneGeometry") return; q.getMatrixAt(0, m4); bb.copy(q.geometry.boundingBox).applyMatrix4(m4.premultiply(q.matrixWorld)); } else bb.setFromObject(q);
        if (bb.max.y > 0.5 || bb.max.y - bb.min.y > 0.32 || Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) < 1.2) return;
        role = !night && (key === "crPaddy" || key === "hnGround") ? "grass" : q.userData.gdust === "asphalt" || /asphalt/.test(key) || (m.map && m.map.image && m.map.image.width >= 700) || key === "paintW" || key === "paintY" ? "road" : "soil";
      }
      if (!done.has(m)) {
        const c = m.clone(); { c.onBeforeCompile = m.onBeforeCompile;
          if (role === "grass") { const paddy = key === "crPaddy", t = (paddy ? rice : grass).clone(); t.needsUpdate = true; if (paddy) t.repeat.set(150 / 7.2, 176 / 7.2); else t.repeat.set(1400 / 6.4, 1400 / 6.4); c.map = t; c.normalMap = c.roughnessMap = c.bumpMap = null; c.roughness = 1; c.envMapIntensity = 0; c.color.setHex(0xffffff); if (!paddy) c.color.setRGB(0.94, 1.0, 0.9); }
        }
        if (m.__ph) { c.__ph = m.__ph; if (!night) c.normalMap = c.roughnessMap = c.bumpMap = null; }          /* the photograph is on: its relief only sparkled in the low sun */
        if (!night) c.envMapIntensity = (c.envMapIntensity || 0) * 0.4; if (role === "road" && c.normalScale) c.normalScale = c.normalScale.clone().multiplyScalar(night ? 0.5 : 0.75); dressGround(c, role, night, map, L); done.set(m, c);
      }
      q.material = done.get(m); seen++;
    });

    /* the farm boxes were painted in screen colours and burnt out to white */
    if (!night) S.traverse((q) => { if (q.isInstancedMesh && /^crPlain/.test(q.name)) { const m = q.material.clone(); m.color.setRGB(0.40, 0.392, 0.36); q.material = m; } });

    /* ---- trees ---- */
    const g = G.pine ? G : (G = { pine: conifer(9, 7, 5), pine2: conifer(8, 6, 29), pineF: conifer(5, 5, 11), broad: broad(3, 620), broad2: broad(8, 560), broadF: broad(5, 70), tuft: tuft(7, 0.66, 77), rice: tuft(8, 0.8, 41) });
    const leaf = leafMat(L, false), blade = leafMat(L, true), pd = (x, z) => { let d = 1e9; for (let i = 0; i + 1 < o.path.length; i++) { const a = o.path[i], b = o.path[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], k = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - ux * k, z - a[1] - uz * k)); } return d; };
    const sets = { pine: [], pine2: [], pineF: [], broad: [], broad2: [], broadF: [] };
    list.forEach((t, i) => { const f = pd(t.x, t.z) > 44; sets[(t.round ? "broad" : "pine") + (f ? "F" : i % 2 ? "2" : "")].push(t); });
    const lampNear = (x, z) => { let k = 0; lights.forEach((l) => { if (l.k === 1) k = Math.max(k, 1 - Math.hypot(l.x - x, l.z - z) / 11); }); return Math.max(0, k); };
    let nT = 0;
    Object.keys(sets).forEach((k) => cells(sets[k], 88).forEach((a) => {
      plant(add, g[k], leaf, a, (t, p, s, c) => { p.set(t.x, t.y - 0.05, t.z); s.set(t.r * (k === "pineF" ? 1.1 : 1), t.h, t.r * (k === "pineF" ? 1.1 : 1)); const b = 0.84 + t.t * 0.36, w = (t.t * 7) % 1; if (t.gold) c.setRGB(b * 2.2, b * 1.15, b * 0.6); else c.setRGB(b * (0.86 + w * 0.42), b, b * (0.8 + w * 0.3)); if (night) { const q = lampNear(t.x, t.z); c.r *= 1 + q * 1.7; c.g *= 1 + q * 0.8; c.b *= 1 + q * 0.1; } }, "look-tree"); nT += a.length;
    }));

    /* ---- grass on the verge, rice behind the bank: only outside the wire ---- */
    let nG = 0;
    if (!night) {
      const R = rngOf(404), vg = [], rc = [];
      for (let i = 0; i < 7400; i++) { const sd = R() < 0.5 ? -1 : 1, x = sd * (12.1 + Math.pow(R(), 1.5) * 13), z = REG.z0 + 6 + R() * (REG.d - 20); if (noise(x / 3.4 + 40, z / 3.4 + 300) < 0.40) continue; vg.push({ x: x, z: z, t: R(), h: 0.34 + R() * 0.42 }); }
      for (let r = 0; r < 13; r++) [-1, 1].forEach((sd) => { for (let z = -252; z < 92; z += 1.1) { if (R() < 0.12 || Math.abs(((z + 250) % 30) - 0) < 0.9) continue; rc.push({ x: sd * (25.6 + r * 1.05 + (R() - 0.5) * 0.2), z: z + (R() - 0.5) * 0.3, t: R(), h: 0.62 + R() * 0.24 }); } });
      const solid = []; boxes.forEach((b) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y = 1e9; b.forEach((p) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); y = Math.min(y, p[1]); }); if (y < 0.6 && x1 - x0 > 1) solid.push([x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2]); });
      const clear = (t) => { for (let i = 0; i < solid.length; i++) { const b = solid[i]; if (t.x > b[0] && t.x < b[1] && t.z > b[2] && t.z < b[3]) return false; } return true; };
      cells(vg.filter(clear), 32).forEach((a) => { plant(add, g.tuft, blade, a, (t, p, s, c) => { p.set(t.x, 0.2, t.z); s.set(0.9 + t.t * 0.5, t.h, 0.9 + t.t * 0.5); const d = noise(t.x / 9 + 7, t.z / 9 + 90); c.setRGB(mix(0.16, 0.36, d) * (0.8 + t.t * 0.5), mix(0.20, 0.30, d) * (0.85 + t.t * 0.4), 0.075); }, "look-grass"); nG += a.length; });
      cells(rc.filter(clear), 32).forEach((a) => { plant(add, g.rice, blade, a, (t, p, s, c) => { p.set(t.x, 0.2, t.z); s.set(1.15, t.h, 1.15); const d = noise(t.x / 30 + 3, t.z / 30 + 60); c.setRGB(mix(0.36, 0.60, d) * (0.85 + t.t * 0.3), mix(0.29, 0.40, d) * (0.88 + t.t * 0.24), 0.10); }, "look-rice"); nG += a.length; });
    }
    /* ---- lamp haloes: one draw ---- */
    if (glows.length) {
      const p = new Float32Array(glows.length * 3), c = new Float32Array(glows.length * 4); glows.forEach((q, i) => { p.set(q.slice(0, 3), i * 3); c.set([q[4] * q[7], q[5] * q[7], q[6] * q[7], q[3]], i * 4); });
      const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.BufferAttribute(p, 3)); ge.setAttribute("aGl", new T.BufferAttribute(c, 4));
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uH: { value: 800 } }, vertexShader: "attribute vec4 aGl;varying vec3 vC;uniform float uH;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vC=aGl.rgb*(1.-.55*smoothstep(60.,260.,-q.z));q.xyz*=1.-min(.5,.6/-q.z);gl_Position=projectionMatrix*q;gl_PointSize=min(260.,max(2.5,aGl.w*projectionMatrix[1][1]*uH*.5/-q.z*2.));}", fragmentShader: "varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);a=a*a*(.55+.9*smoothstep(.72,1.,a));gl_FragColor=vec4(vC*a,1.);}" });
      const pt = new T.Points(ge, m); tag(pt); pt.name = "look-glow"; pt.renderOrder = 4; pt.onBeforeRender = (r) => { const rt = r.getRenderTarget(); m.uniforms.uH.value = rt ? rt.height : r.domElement.height; }; add.add(pt);
    }
    /* ---- the lights lying on the water, each drawn out towards the eye: one draw ---- */
    if (seaL.length) {
      const ge = new T.InstancedBufferGeometry(), n = 6, p = [], ix = [], a = new Float32Array(seaL.length * 4), c = new Float32Array(seaL.length * 3);
      for (let i = 0; i <= n; i++) p.push(-1, i / n, 0, 1, i / n, 0); for (let i = 0; i < n; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      seaL.forEach((q, i) => { a.set([q[0], q[1], q[2], i * 0.37 % 1], i * 4); c.set(q[3].map((v) => Math.pow(v / 255, 1.6) * q[4]), i * 3); });
      ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setIndex(ix); ge.setAttribute("aP", new T.InstancedBufferAttribute(a, 4)); ge.setAttribute("aC", new T.InstancedBufferAttribute(c, 3)); ge.instanceCount = seaL.length;
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { tM: { value: macroTex() }, uT: { value: 0 } },
        vertexShader: "attribute vec4 aP;attribute vec3 aC;varying vec3 vC;varying vec2 vQ;varying vec3 vP;void main(){vec2 d=cameraPosition.xz-aP.xy;float D=length(d);d/=D;float s=position.y*.86;vec2 q=aP.xy+d*(s*D)+vec2(-d.y,d.x)*position.x*aP.z*(1.-s);vC=aC;vQ=position.xy;vP=vec3(q.x,s*D,q.y);gl_Position=projectionMatrix*viewMatrix*vec4(q.x,.10,q.y,1.);}",
        fragmentShader: "varying vec3 vC;varying vec2 vQ;varying vec3 vP;uniform sampler2D tM;uniform float uT;void main(){float n=texture2D(tM,vec2(vP.x*.05+uT*.010,vP.z*.05-uT*.014)).b*.6+texture2D(tM,vec2(vP.x*.021-uT*.006,vP.z*.021)).g*.7;float x=vQ.x+(n-.62)*.9;float a=max(0.,1.-x*x);a*=a*smoothstep(0.,.05,vQ.y)*pow(1.-vQ.y,1.35);a*=.35+1.3*smoothstep(.45,.85,n);gl_FragColor=vec4(vC*a*.62,1.);}" });
      const q = new T.Mesh(ge, m); tag(q); q.frustumCulled = false; q.name = "look-water"; q.renderOrder = 3; q.onBeforeRender = () => { m.uniforms.uT.value = performance.now() / 1000 % 1000; }; add.add(q);
    }
    /* far blocks were painted for daylight: at night their walls step back behind their windows */
    if (night) S.traverse((q) => { if (q.isMesh && q.name === "far" && q.material.isMeshStandardMaterial) q.material.color.setRGB(0.34, 0.38, 0.50); });
    window.__star = { kind: kind, ms: Math.round(performance.now() - t0), trees: nT, grass: nG, ground: seen, boxes: boxes.length, lights: lights.length, glows: glows.length };
    return add;
  }
  window.MGLook = { begin: begin, tree: tree, trees: trees, build: build, get on() { return !!kind; }, LOOK: LOOK };
})();
