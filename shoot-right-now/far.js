/* 지금 바로 쏴! — the land around the road (v184).
   Every street used to be an island on an empty plain. This fills the plain:
   it reads what the stage has already built, lays 22 m lots over the free
   ground, and puts on each one what stands in that part of the country (low
   houses, apartment slabs, paddies and polytunnels, pine woods, a tiled-roof
   village, container yards …). Only lots that can be seen from the road are
   built. One plain material with colours in the corners, a handful of draws.
   Nothing here can be hit, hidden behind or walked on: lots keep clear of the
   road, the squares and the water. rail.js calls build() from dressBattlefield. */
(function () {
  const LOT = 22, CELL = 4;
  /* what stands where: [near the road, a little off, far off], a letter a lot.
     t town v villas a apartments f fields g polytunnels h farmhouses w woods
     k tiled-roof houses c containers r warehouses s silos m mill or factory
     n northern village b northern flats u hill . left open */
  const MIX = {
    city: ["vvtvtavw", "avatvtaw", "aaauwuva"], coast: ["tvtwvtaw", "tvawwtau", "auwuwuat"],
    port: ["crcmrscc", "rcmscarv", "maurauvs"], beachhead: ["crvsrcva", "vrcavmta", "auvauava"],
    rural: ["fgfhfwff", "ffhgfwfu", "fuwufuhw"], pass: ["whwfwtww", "wuwfhwuw", "uwuuwuww"],
    old: ["kwkfkkwf", "kfkwfwfk", "fuwfuwuf"], oldrural: ["kfhfkwfg", "ffhwfgfa", "faufuawu"],
    bank: ["avawavaw", "aavaawav", "aauauava"],
    wild: ["wwww.www", "wwwuwww.", "uwuwuwuu"], dmz: ["w.wfw.ww", "ww.wuww.", "uwuwuuwu"],
    nrural: ["nfwffnff", "fnfwffun", "uwufunuw"], ncity: ["bnbwbbnw", "bbnbwbnb", "bubnubwb"], nport: ["crnbmrbs", "bnmbrwbc", "bubwumub"]
  };
  /* water: rectangles no lot may touch [x0, z0, x1, z1]; eye: how high the scenes look from */
  const BIG = 999;
  const LAND = {
    6: { m: "city" }, 1: { m: "city" }, 24: { m: "city" }, 7: { m: "city" }, 8: { m: "city" }, 9: { m: "city" },
    10: { m: "old", crop: "gold" }, 21: { m: "coast", sea: [[10, -BIG, BIG, BIG]], isle: [[120, -60], [165, 40], [150, 120]] },
    17: { m: "port" }, 11: { m: "coast", sea: [[10, -BIG, BIG, BIG]], isle: [[120, -112, 1], [112, 8, 1], [185, 60]] },
    12: { m: "beachhead", sea: [[-BIG, -BIG, BIG, -40]], isle: [[-120, -190], [130, -165], [175, -95], [-165, -110]] },
    14: { m: "bank", sea: [[-52, -BIG, 52, -68]] }, 18: { m: "pass" }, 16: { m: "oldrural", sea: [[-56, -BIG, -24, -82]], crop: "gold" },
    22: { m: "rural", crop: "gold" }, 2: { m: "dmz", crop: "wild" }, 3: { m: "wild" }, 13: { m: "nrural", eye: 15 },
    20: { m: "nport" }, 4: { m: "ncity" }, 15: { m: "nrural", sea: [[56, -BIG, BIG, -30]], crop: "gold" },
    19: { m: "coast", sea: [[-BIG, -BIG, BIG, -42]], eye: 14, isle: [[110, -190], [-150, -170], [180, -120]] },
    23: { m: "ncity" }, 5: { m: "wild", sea: [[-BIG, 0, BIG, 40], [-70, 88, 70, BIG]] }
  };
  function rngOf(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function build(o) {
    const T = o.T, L = LAND[o.id]; if (!L) return null;
    const t0 = performance.now(), R = rngOf(4000 + o.id * 77), snow = o.zone === "snow", night = !!o.night, G0 = o.ground == null ? 0.3 : o.ground;
    const pts = [];
    for (let i = 0; i < o.path.length - 1; i++) { const a = o.path[i], b = o.path[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    pts.push(o.path[o.path.length - 1].slice(0, 2));
    const reach = 172, xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    const X0 = Math.min(...xs) - reach, X1 = Math.max(...xs) + reach, Z0 = Math.min(...zs) - reach, Z1 = Math.max(...zs) + reach;
    const nx = Math.ceil((X1 - X0) / CELL), nz = Math.ceil((Z1 - Z0) / CELL), H = new Float32Array(nx * nz), NO = new Uint8Array(nx * nz);
    const mark = (x0, z0, x1, z1, h, no) => {
      const a = Math.max(0, Math.floor((x0 - X0) / CELL)), b = Math.min(nx - 1, Math.floor((x1 - X0) / CELL)), c = Math.max(0, Math.floor((z0 - Z0) / CELL)), d = Math.min(nz - 1, Math.floor((z1 - Z0) / CELL));
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = j * nx + i; if (h > H[q]) H[q] = h; if (no > NO[q]) NO[q] = no; }
    };
    /* ---- what is there already ---- */
    const bb = new T.Box3(), v = new T.Vector3(), m4 = new T.Matrix4();
    o.root.updateMatrixWorld(true);
    o.root.traverse((q) => {
      if (!q.isMesh || !q.geometry) return;
      const ge = q.geometry; if (!ge.boundingBox) ge.computeBoundingBox();
      if (q.isInstancedMesh) {
        const s = ge.boundingBox, w = Math.max(s.max.x - s.min.x, s.max.z - s.min.z) / 2, a = q.instanceMatrix.array;
        for (let i = 0; i < q.count; i++) { const e = i * 16, sc = Math.hypot(a[e], a[e + 2]), sy = Math.abs(a[e + 5]) * (s.max.y - s.min.y); v.set(a[e + 12], a[e + 13], a[e + 14]).applyMatrix4(q.matrixWorld); if (v.y > 14 || v.y + sy < 1.2) continue; const r = Math.min(6, w * sc); mark(v.x - r, v.z - r, v.x + r, v.z + r, Math.min(9, v.y + sy * 0.6), 1); }
        return;
      }
      bb.copy(ge.boundingBox).applyMatrix4(q.matrixWorld);
      const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z, h = bb.max.y;
      if (bb.min.y > 14 || w > 420 || d > 420) return;
      if (h - bb.min.y < 0.7 && h < 1.2) { if (w > 30 && d > 30 && w < 150 && d < 130 && ge.type === "BoxGeometry") mark(bb.min.x, bb.min.z, bb.max.x, bb.max.z, 0, 2); return; }
      if (w > 150 && d > 150 && !q.userData.hill) return;
      mark(bb.min.x, bb.min.z, bb.max.x, bb.max.z, q.userData.hill ? h * 0.5 : h, q.userData.hill || w > 14 || d > 14 ? 2 : 1);
    });
    (L.sea || []).forEach((s) => mark(Math.max(s[0], X0), Math.max(s[1], Z0), Math.min(s[2], X1), Math.min(s[3], Z1), 0, 2));

    /* ---- drawing ---- */
    const bins = new Map(), lin = new Map(), lit = { p: [], c: [] };
    let cur = null;
    const bin = (x, z) => { const k = Math.floor(x / 140) + "," + Math.floor(z / 140); if (!bins.has(k)) bins.set(k, { p: [], n: [], c: [] }); cur = bins.get(k); };
    const col = (h) => { let c = lin.get(h); if (!c) { c = new T.Color(h).convertSRGBToLinear(); lin.set(h, c); } return c; };
    let LIFT = 0; const lift = (y) => { LIFT = y; };
    let ox = 0, oz = 0, cs = 1, sn = 0;                                   /* the lot's own frame */
    const at = (x, z, r) => { ox = x; oz = z; cs = Math.cos(r); sn = Math.sin(r); };
    const W = (p) => [ox + p[0] * cs + p[2] * sn, G0 + LIFT + p[1], oz - p[0] * sn + p[2] * cs];
    const tri = (a, b, c, h, k) => {
      a = W(a); b = W(b); c = W(c);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
      let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const q = col(h), s = k || 1; cur.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { cur.n.push(x, y, z); cur.c.push(q.r * s, q.g * s, q.b * s); }
    };
    const quad = (a, b, c, d, h, k) => { tri(a, b, c, h, k); tri(a, c, d, h, k); };
    /* a box turned by r about its own middle; top: the colour of its lid */
    const box = (x, y, z, w, hh, d, h, top, r, k) => {
      const c = Math.cos(r || 0), s = Math.sin(r || 0), P = (u, e, f) => [x + u * c + f * s, y + e, z - u * s + f * c], a = w / 2, b = d / 2;
      quad(P(-a, 0, b), P(a, 0, b), P(a, hh, b), P(-a, hh, b), h, k); quad(P(a, 0, -b), P(-a, 0, -b), P(-a, hh, -b), P(a, hh, -b), h, k);
      quad(P(a, 0, b), P(a, 0, -b), P(a, hh, -b), P(a, hh, b), h, k); quad(P(-a, 0, -b), P(-a, 0, b), P(-a, hh, b), P(-a, hh, -b), h, k);
      quad(P(-a, hh, b), P(a, hh, b), P(a, hh, -b), P(-a, hh, -b), snow ? 0xe8edf2 : top == null ? h : top, k);
    };
    /* a pitched roof with its ridge along x */
    const roof = (x, y, z, w, hh, d, h, r, wall) => {
      const c = Math.cos(r || 0), s = Math.sin(r || 0), P = (u, e, f) => [x + u * c + f * s, y + e, z - u * s + f * c], a = w / 2, b = d / 2, q = snow ? 0xe6ecf2 : h;
      quad(P(-a, 0, b), P(a, 0, b), P(a, hh, 0), P(-a, hh, 0), q); quad(P(a, 0, -b), P(-a, 0, -b), P(-a, hh, 0), P(a, hh, 0), q);
      tri(P(a, 0, b), P(a, 0, -b), P(a, hh, 0), wall); tri(P(-a, 0, -b), P(-a, 0, b), P(-a, hh, 0), wall);
    };
    const drum = (x, y, z, r, hh, h, n, top, r1) => { const m = n || 8, q = r1 == null ? r : r1; for (let i = 0; i < m; i++) { const a = i / m * 6.2832, b = (i + 1) / m * 6.2832, A = [x + Math.sin(a) * r, y, z + Math.cos(a) * r], B = [x + Math.sin(b) * r, y, z + Math.cos(b) * r], Cc = [x + Math.sin(b) * q, y + hh, z + Math.cos(b) * q], D = [x + Math.sin(a) * q, y + hh, z + Math.cos(a) * q]; if (q > 0.01) quad(A, B, Cc, D, h); else tri(A, B, Cc, h); if (q > 0.3) tri(D, Cc, [x, y + hh, z], snow ? 0xe8edf2 : top == null ? h : top); } };
    /* a pane on the face of a box: f 0 front(+z) 1 back 2 right 3 left */
    const pane = (x, y, z, w, d, f, u, e, pw, ph, h, glow) => {
      const g = 0.09; let a, b;
      if (f === 0) { a = [x + u - pw / 2, y + e, z + d / 2 + g]; b = [x + u + pw / 2, y + e, z + d / 2 + g]; } else if (f === 1) { a = [x - u + pw / 2, y + e, z - d / 2 - g]; b = [x - u - pw / 2, y + e, z - d / 2 - g]; } else if (f === 2) { a = [x + w / 2 + g, y + e, z - u + pw / 2]; b = [x + w / 2 + g, y + e, z - u - pw / 2]; } else { a = [x - w / 2 - g, y + e, z + u - pw / 2]; b = [x - w / 2 - g, y + e, z + u + pw / 2]; }
      const c = [b[0], b[1] + ph, b[2]], dd = [a[0], a[1] + ph, a[2]];
      if (glow && night && R() < glow) { const q = col([0xffd98a, 0xffe9bd, 0xf7c46a][(R() * 3) | 0]); [a, b, c, a, c, dd].forEach((p) => { lit.p.push(...W(p)); lit.c.push(q.r * 0.85, q.g * 0.85, q.b * 0.85); }); return; }
      quad(a, b, c, dd, h);
    };
    const plate = (h, y, k) => { const a = LOT / 2, e = y == null ? 0.1 : y; quad([-a, e, a], [a, e, a], [a, e, -a], [-a, e, -a], snow ? 0xdfe6ec : h, k); };
    const pick = (l) => l[(R() * l.length) | 0];

    const PINE = [0x3f6243, 0x4a6f49, 0x365a40], LEAF = o.zone === "autumn" ? [0xb8742f, 0xa8562c, 0x8d8a3c, 0x6d8743] : o.zone === "cherry" ? [0xe7a9c4, 0x7fa05a, 0xf0c1d5] : [0x5d8a48, 0x6f9a50, 0x4d7a44], GRASS = L.crop === "wild" ? 0x8a8a4a : 0x72904f;
    const LK = window.MGLook && window.MGLook.on ? window.MGLook : null, give = (x, z, h, p) => { const w = W([x, 0, z]); LK.tree(w[0], w[1], w[2], h, p, 1); };
    const pine = (x, z, h) => { if (LK) return give(x, z, h, 1); const c = pick(PINE); drum(x, 0, z, h * 0.045, h * 0.3, 0x5a4431, 4); [[0.2, 0.27, 0.42], [0.44, 0.21, 0.36], [0.68, 0.14, 0.32]].forEach((q, i) => drum(x, h * q[0], z, h * q[1], h * q[2], snow && i ? 0xdde6ec : c, 6, null, 0)); };
    const leafy = (x, z, h) => {
      if (LK) return give(x, z, h, 0);
      const c = snow ? 0xd9e2ea : pick(LEAF), r = h * 0.34, y = h * 0.62, n = 6; drum(x, 0, z, h * 0.05, h * 0.4, 0x5c4733, 4);
      const ring = (e, q, a0) => { const l = []; for (let i = 0; i < n; i++) { const a = (i + a0) / n * 6.2832; l.push([x + Math.sin(a) * q, y + e, z + Math.cos(a) * q]); } return l; }, A = ring(-r * 0.45, r * 0.85, 0), B = ring(r * 0.35, r, 0.5), t = [x, y + r * 1.05, z], b = [x, y - r * 0.8, z];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, s = 0.9 + R() * 0.2; tri(b, A[j], A[i], c, s * 0.8); tri(A[i], A[j], B[i], c, s); tri(A[j], B[j], B[i], c, s * 1.04); tri(B[i], B[j], t, c, s * 1.08); }
    };
    const tree = (x, z, h, p) => (R() < p ? pine : leafy)(x, z, h);
    const car = (x, z, r) => { const c = pick([0xd8dadb, 0x2c2f33, 0x8a9096, 0x3c5a86, 0xa33b32]); box(x, 0.32, z, 1.8, 0.62, 4.2, c, null, r); box(x, 0.94, z, 1.6, 0.52, 2.2, 0x23282d, c, r); };
    const house = (x, z, r, w, d, wall, rf, tall) => { const h = tall || 2.7; box(x, 0, z, w, h, d, wall, null, r); roof(x, h - 0.05, z, w + 0.9, 1.5, d + 1.1, rf, r, wall); if (!r) { pane(x, 0, z, w, d, 0, -w * 0.12, 0.1, 1, 2, 0x5b4a3a); pane(x, 0, z, w, d, 0, w * 0.26, 0.9, 1.7, 1.1, 0x3e4b55, 0.7); pane(x, 0, z, w, d, 1, w * 0.2, 0.9, 1.7, 1.1, 0x3e4b55, 0.5); pane(x, 0, z, w, d, 2, 0, 0.9, 1.4, 1.1, 0x3e4b55, 0.5); pane(x, 0, z, w, d, 3, 0, 0.9, 1.4, 1.1, 0x3e4b55, 0.5); } };
    const villa = (x, z, w, d, n) => {
      const wall = pick([0x9c6650, 0xb8a88c, 0xc9c3b4, 0xa88a72, 0xb9b4aa]), h = n * 2.9 + 0.5; box(x, 0, z, w, h, d, wall, pick([0x557f5f, 0x5b8a68, 0x8d918c]));
      for (let i = 0; i < n; i++) for (let f = 0; f < 4; f++) [-1, 1].forEach((s) => pane(x, 0, z, w, d, f, s * (f < 2 ? w : d) * 0.24, i * 2.9 + (i ? 1.0 : 0.6), (f < 2 ? 2.2 : 1.5), i ? 1.4 : 2, i ? 0x39454f : 0x5a5f60, 0.45));
      [[0, d / 2, w, 0.25], [0, -d / 2, w, 0.25], [w / 2, 0, 0.25, d], [-w / 2, 0, 0.25, d]].forEach((q) => box(x + q[0], h, z + q[1], q[2], 0.7, q[3], wall));
      box(x - w * 0.2, h, z + d * 0.18, 2.6, 2.2, 2.6, wall); drum(x + w * 0.24, h, z - d * 0.2, 0.85, 1.5, pick([0x3f73a8, 0xd9b13c, 0xc9ced0]), 8);
    };
    const slab = (x, z, w, d, n, north) => {
      const wall = north ? pick([0xcdb98f, 0xaebfa8, 0xd0a897, 0xa3b3c0, 0xc4bda8]) : pick([0xd8d5cc, 0xcfd3d3, 0xdcd3c4]), acc = north ? wall : pick([0x4f7ba6, 0xb7654a, 0x5d8a6a, 0x8a6a9a, 0xc79a45]), h = n * 2.8 + 0.8; box(x, 0, z, w, h, d, wall, 0x8f938f);
      for (let i = 0; i < n; i++) {
        if (!night) { pane(x, 0, z, w, d, 0, 0, i * 2.8 + 1.1, w - 1.6, 1.4, 0x4a5863); pane(x, 0, z, w, d, 1, 0, i * 2.8 + 1.1, w - 3, 1.1, 0x55626b); } else for (let q = 0; q < 5; q++) { pane(x, 0, z, w, d, 0, (q - 2) * (w - 1.6) / 5, i * 2.8 + 1.1, (w - 1.6) / 5 - 0.5, 1.4, 0x2a333b, 0.42); pane(x, 0, z, w, d, 1, (q - 2) * (w - 1.6) / 5, i * 2.8 + 1.1, (w - 1.6) / 5 - 0.9, 1.1, 0x2a333b, 0.32); }
        if (north) box(x, i * 2.8 + 0.5, z + d / 2 + 0.45, w - 2, 0.5, 0.9, 0xe2ddcf);
      }
      if (!north) {                                                   /* a painted end wall with the block's number, and dividers down the front */
        [2, 3].forEach((f) => { pane(x, 0, z, w, d, f, 0, h * 0.62, d * 0.96, h * 0.38 - 0.1, acc); });
        for (let q = 1; q < 4; q++) box(x - w / 2 + w * q / 4, 0, z + d / 2 + 0.12, 0.35, h, 0.25, wall);
        const num = "10" + (1 + (R() * 9 | 0)), u = 0.55; num.split("").forEach((c, k) => { const s = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001001001001", 8: "111101111101111", 9: "111101111001111" }[c]; for (let q = 0; q < 15; q++) if (s[q] === "1") { const px = (k - 1) * 4 * u + (q % 3 - 1) * u, py = h * 0.86 - ((q / 3) | 0) * u; [2, 3].forEach((f) => { const g = 0.18 + 0, a = f === 2 ? 1 : -1, X = x + a * (w / 2 + g), Z = z - a * px; quad([X, py, Z + a * u / 2], [X, py, Z - a * u / 2], [X, py + u, Z - a * u / 2], [X, py + u, Z + a * u / 2], 0xf4f1ea); }); } });
      }
      box(x + w * 0.2, h, z, 3.4, 2.4, d * 0.6, wall); box(x - w * 0.25, h, z, 3.4, 2.4, d * 0.6, wall);
    };
    const LOTS = {
      t() { plate(0x8b8a80); [[-5.6, -5.4], [5.4, -5], [-5.2, 5.4], [5.6, 5.6]].forEach((p, i) => { if (R() < 0.12) { tree(p[0], p[1], 5 + R() * 2, 0.4); return; } const two = R() < 0.4; house(p[0] + R() - 0.5, p[1], 0, 7 + R() * 1.4, 5.8 + R(), pick([0xd9d2c2, 0xc6b39a, 0xb98a6c, 0xe0dcd2]), pick([0x5f7f95, 0xa4563c, 0x5a6b60, 0x7a5140, 0x4e5a66]), two ? 5.2 : 0); }); car(0.4, -8.5, 0); car(0, 3, 0); tree(0.2, -2.2, 4.4, 0.2); },
      v() { plate(0x85857e); villa(-5.3, -4.8, 9, 9.4, 3 + (R() * 2 | 0)); villa(5.5, -5.2, 8.6, 8.8, 3 + (R() * 3 | 0)); if (R() < 0.6) villa(-5.2, 6, 9, 8, 2 + (R() * 3 | 0)); else { tree(-7, 6, 5, 0.3); tree(-3.5, 7.4, 6, 0.3); } villa(5.6, 5.8, 8.8, 8.2, 3 + (R() * 2 | 0)); car(0.2, 1, 0); car(0.3, -7, 0); },
      a() { plate(0x7f9068); const n = 13 + (R() * 9 | 0); slab(0, -4.6, 19.5, 8, n); [[-8, 5], [-4, 7.6], [1, 5.6], [5, 8], [8.6, 5]].forEach((p) => tree(p[0], p[1], 4.4 + R() * 2.2, 0.35)); car(-6, 2, Math.PI / 2); car(3, 2, Math.PI / 2); },
      b() { plate(snow ? 0xdfe6ec : 0x8f8d7c); const n = 5 + (R() * 7 | 0); slab(0, -4.8, 20, 8.4, n, 1); if (R() < 0.5) slab(0, 6.2, 18, 7, 4 + (R() * 3 | 0), 1); else [[-7, 6], [-2, 5], [3, 7], [8, 5]].forEach((p) => tree(p[0], p[1], 5 + R() * 2, 0.6)); },
      f() {
        const g = L.crop === "gold", wild = L.crop === "wild"; plate(g ? 0x93803f : wild ? 0x7f7a3e : 0x6d7d42); const cc = g ? [0xcfae4a, 0xc29d3f, 0xd8b95c] : wild ? [0x8f8a48, 0x9a9150] : [0x84a34c, 0x769a45, 0x93ad58];
        [-5.4, 5.4].forEach((x) => { const c = pick(cc), cut = R() < 0.35; if (cut) { for (let k = 0; k < 4; k++) if (R() < 0.8) drum(x + (R() - 0.5) * 6, 0.1, -8 + k * 5.2 + R() * 2, 0.75, 1.25, 0xe9ebe6, 9); } else for (let k = 0; k < 7; k++) box(x, 0.1, -8.9 + k * 2.95, 9.4, 0.5 + R() * 0.12, 2.1, c, c, 0, 0.94 + R() * 0.12); });
        [-10.8, 0, 10.8].forEach((x) => box(x, 0, 0, 0.8, 0.42, LOT, 0x857a50, GRASS)); [-10.8].forEach((z) => box(0, 0, z, LOT, 0.42, 0.8, 0x857a50, GRASS));
        if (R() < 0.3) tree(10, 10, 5 + R() * 2, 0.2);
      },
      g() { plate(0x8a8560); for (let k = 0; k < 3; k++) { const x = -7.2 + k * 7.2, r = 2.9, n = 6, c = pick([0xdfe5e4, 0xd3dcdc, 0xe6e9e4]); for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, A = [x + Math.cos(a) * r, Math.sin(a) * r * 0.92, 0], B = [x + Math.cos(b) * r, Math.sin(b) * r * 0.92, 0]; quad([A[0], A[1], 9.4], [A[0], A[1], -9.4], [B[0], B[1], -9.4], [B[0], B[1], 9.4], c, i % 2 ? 1 : 0.95); tri([x, 0, 9.4], [A[0], A[1], 9.4], [B[0], B[1], 9.4], c, 0.86); tri([x, 0, -9.4], [B[0], B[1], -9.4], [A[0], A[1], -9.4], c, 0.86); } box(x, 0, 9.5, 1.5, 1.9, 0.12, 0x5f7f95); } },
      h() { plate(0x96895f); house(-4, -3, 0, 9, 5.6, 0xd8cfb8, pick([0x4f7ba6, 0xb0563a, 0x5a6b60])); house(5.6, 0, 0, 5.4, 5, 0xc9bda2, pick([0x7d8286, 0x4f7ba6])); box(0, 0, 6.6, 15, 1.1, 0.3, 0xa59a82); drum(-9, 0, 3, 1, 2.2, 0xd9b13c, 8); tree(8, -7, 6.5, 0.1); tree(-8.6, 8, 5, 0.1); for (let k = 0; k < 5; k++) drum(-3 + k * 1.3, 0, 4.6, 0.42, 0.8, 0x6a3d2a, 7, 0x54301f); },
      n() { plate(snow ? 0xdfe6ec : 0x9a8c62); [-6.4, 0.6, 7.4].forEach((z) => { house(0, z, 0, 17, 4.6, 0xe0dccd, pick([0xa85b3a, 0x8f4f36, 0x7c7468])); [-5, 0, 5].forEach((x) => box(x, 3.4, z - 0.8, 0.6, 1.5, 0.6, 0xb8ae9a)); }); tree(10, 4, 5.4, 0.3); },
      k() { plate(0xb7a784); const hk = (x, z, w, d) => { box(x, 0, z, w + 1, 0.45, d + 1, 0x9d978a); box(x, 0.45, z, w, 2.4, d, 0xe6dfcd); for (let i = 0; i <= 3; i++) [-1, 1].forEach((s) => box(x - w / 2 + w * i / 3, 0.45, z + s * d / 2, 0.24, 2.4, 0.24, 0x6e4430)); [-1, 1].forEach((s) => pane(x, 0.45, z, w, d, s > 0 ? 0 : 1, 0, 0.35, w * 0.28, 1.8, 0x8a6a4a, 0.7)); box(x, 2.85, z, w + 2.4, 0.22, d + 2.4, 0x4a4f55); roof(x, 3.05, z, w + 2.2, 1.7, d + 2.3, 0x3d4249, 0, 0xd9d2c0); box(x, 4.68, z, w + 1.6, 0.26, 0.4, 0x2f3338); }; hk(-3.4, -4.6, 10, 4.8); hk(6.2, 3.4, 5, 7.6); if (R() < 0.7) hk(-5.4, 5.8, 7, 4.4); [[0, -10.6, LOT, 0.5], [-10.6, 0, 0.5, LOT]].forEach((q) => { box(q[0], 0, q[1], q[2], 1.5, q[3], 0xa79c86); box(q[0], 1.5, q[1], q[2] + 0.2, 0.25, q[3] + 0.5, 0x3d4249); }); tree(9, -8.4, 6 + R() * 2, 0.5); tree(-1, 1, 4.6, 0.1); },
      w() { plate(snow ? 0xdfe6ec : GRASS, 0.08, 0.95); const p = L.m === "coast" || L.m === "dmz" || L.m === "wild" ? 0.8 : 0.45; for (let i = 0; i < 9; i++) { const a = i % 3, b = (i / 3) | 0; if (R() < 0.12) continue; tree(-7.2 + a * 7.2 + (R() - 0.5) * 4, -7.2 + b * 7.2 + (R() - 0.5) * 4, 6 + R() * 4.5, p); } },
      c() { plate(0x84847e); for (let r = 0; r < 3; r++) { const z = -7.6 + r * 7.4; for (let q = 0; q < 2; q++) { const n = 1 + (R() * 3.6 | 0); for (let k = 0; k < n; k++) { const c = pick([0xa33e30, 0x2f5f8f, 0x3f7d58, 0xc88a34, 0xb8bcbc, 0x6b4a7a, 0x37617a]); box(-5.4 + q * 10.8, k * 2.6, z, 9.8, 2.55, 2.5, c); [-3, 0, 3].forEach((u) => [0, 1].forEach((f) => pane(-5.4 + q * 10.8, k * 2.6, z, 9.8, 2.5, f, u, 0.2, 1.5, 2.1, c === 0xb8bcbc ? 0x9fa4a5 : 0x2b2f33))); } } } },
      r() { plate(0x85857f); const c = pick([0xb9bfc0, 0xa8b0a8, 0xc7bda8]), rf = pick([0x4b6f95, 0x8f4b3a, 0x5c7466]); box(0, 0, -2, 19, 6.4, 13, c); roof(0, 6.35, -2, 20, 2.6, 14, rf, 0, c); [-6, 0, 6].forEach((u) => pane(0, 0, -2, 19, 13, 0, u, 0, 4, 4.4, 0x59636a)); [-6, 0, 6].forEach((u) => pane(0, 0, -2, 19, 13, 1, u, 3.6, 3, 1.4, 0x3e4b55, 0.5)); [0, 1].forEach((k) => pane(0, 0, -2, 19, 13, 2 + k, 0, 3.8, 6, 1.2, 0x3e4b55, 0.5)); car(-6, 8, 1.57); car(4, 8, 1.57); },
      s() { plate(0x86867f); [-6.6, 0, 6.6].forEach((x) => { drum(x, 0, -3, 3, 15, 0xcfd2cf, 12); drum(x, 15, -3, 3.1, 1.6, 0x9aa3a6, 12, null, 0.6); }); box(0, 16.2, -3, 17, 1.2, 1.4, 0x6b7478); box(9.8, 0, -3, 1.8, 19, 1.8, 0x7b8488); box(-2, 0, 6.4, 12, 4, 5, 0xb9b2a2, 0x4b6f95); },
      m() { plate(0x7c7c77); const c = pick([0xa8a59c, 0x9b8576, 0xb1b6b4]); box(0, 0, -3, 20, 6, 13, c); for (let k = 0; k < 4; k++) { const x = -7.5 + k * 5; quad([x - 2.5, 6, 3.5], [x + 2.5, 6, 3.5], [x + 2.5, 8.6, 3.5], [x + 2.5, 8.6, 3.5], c); quad([x - 2.5, 6, 3.5], [x + 2.5, 8.6, 3.5], [x + 2.5, 8.6, -9.5], [x - 2.5, 6, -9.5], snow ? 0xe6ecf2 : 0x5f6a70); quad([x + 2.5, 6, 3.5], [x + 2.5, 6, -9.5], [x + 2.5, 8.6, -9.5], [x + 2.5, 8.6, 3.5], 0x46545e); } [-6, 0, 6].forEach((u) => pane(0, 0, -3, 20, 13, 0, u, 2.4, 3.6, 1.6, 0x3e4b55, 0.6)); [-5.5, 5.5].forEach((x) => { drum(x, 0, 7, 1.2, 17, 0xb7b1a6, 10, null, 0.85); drum(x, 17, 7, 0.86, 2.2, 0xb2402f, 10, 0x2a2a2a, 0.82); drum(x, 19.2, 7, 0.82, 1.8, 0xe6e2da, 10, 0x2a2a2a, 0.8); }); }
    };
    /* a wooded hill over a block of lots */
    const hill = (r, h) => {
      const n = 14, m = 5, P = [], jit = R() * 9; for (let j = 0; j <= m; j++) { P.push([]); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, k = j / m, q = r * (1 - k) * (1 + 0.13 * Math.sin(a * 3 + jit) + 0.07 * Math.sin(a * 5 + jit * 2)); P[j].push([Math.sin(a) * q, h * (1 - Math.pow(1 - k, 1.9)) * (0.94 + R() * 0.1) - (j ? 0 : 1), Math.cos(a) * q]); } }
      const c = snow ? [0xd5dee6, 0xe6edf3, 0xc6d1da] : o.zone === "autumn" ? [0x7d7a3c, 0x96682f, 0x5f7440] : LK ? [0x3d4f2e, 0x455833, 0x4d5c38] : [0x55784a, 0x4b6d45, 0x648553];
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n, q = pick(c); tri(P[j][i], P[j][e], P[j + 1][e], q, 0.92 + R() * 0.14); if (j < m - 1) tri(P[j][i], P[j + 1][e], P[j + 1][i], q, 0.92 + R() * 0.14); }
      const sx = ox, sz = oz, l0 = LIFT; for (let i = 0; i < (LK ? 74 : 20); i++) { const a = R() * 6.2832, k = 0.12 + R() * (LK ? 0.86 : 0.75), q = r * (1 - k); const ty = h * (1 - Math.pow(1 - k, 1.9)) * 0.94 - 0.5; at(sx + Math.sin(a) * q, sz + Math.cos(a) * q, 0); lift(l0 + ty); tree(0, 0, 6 + R() * 4, 0.7); lift(l0); } at(sx, sz, 0);
    };
    /* ---- the lots ---- */
    const eye = L.eye || o.eye || 2.2, HT = { a: 45, b: 24, v: 12, s: 17, m: 17, c: 7, r: 9, t: 6, h: 5, n: 5, k: 5, w: 9, f: 1.2, g: 3, u: 22 };
    const gx = Math.floor((X1 - X0) / LOT), gz = Math.floor((Z1 - Z0) / LOT), USED = new Uint8Array(gx * gz), eyes = pts.filter((p, i) => i % 2 === 0);
    { const a = pts[0], b = pts[Math.min(3, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; [12, 26].forEach((q) => eyes.push([a[0] - (b[0] - a[0]) / l * q, a[1] - (b[1] - a[1]) / l * q])); }
    /* a field may have a tree or a shed standing in it already */
    const free = (x, z, r, few) => { let bad = 0; for (let zz = z - r; zz <= z + r + 0.01; zz += CELL) for (let xx = x - r; xx <= x + r + 0.01; xx += CELL) { const i = Math.floor((xx - X0) / CELL), j = Math.floor((zz - Z0) / CELL); if (i < 0 || j < 0 || i >= nx || j >= nz || NO[j * nx + i] > 1) return false; if (NO[j * nx + i] && ++bad > (few || 0)) return false; } return true; };
    const near = (x, z) => { let m = 1e9; for (const p of pts) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < m) m = d; } return m; };
    const seen = (x, z, h) => { for (const p of eyes) { const dx = x - p[0], dz = z - p[1], D = Math.hypot(dx, dz); if (D > 210) continue; let ok = true; const need = (h - eye) / D; for (let s = 6; s < D - 13; s += CELL) { const i = Math.floor((p[0] + dx * s / D - X0) / CELL), j = Math.floor((p[1] + dz * s / D - Z0) / CELL); if (i < 0 || j < 0 || i >= nx || j >= nz) continue; if ((H[j * nx + i] - eye) / s > need) { ok = false; break; } } if (ok) return true; } return false; };
    const mix = MIX[L.m], order = []; for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) { const x = X0 + (i + 0.5) * LOT, z = Z0 + (j + 0.5) * LOT; order.push([i, j, x, z, near(x, z)]); }
    order.sort((a, b) => a[4] - b[4]);
    const S = { lots: {}, n: 0, at: [] };
    let tris = 0; const count = () => { let n = 0; bins.forEach((b) => { n += b.p.length / 9; }); return n; };
    for (const [i, j, x, z, d] of order) {
      const field = /rural$/.test(L.m) && !snow, open = d >= 31 && free(x, z, 10.4);
      if (USED[j * gx + i] || d < (field ? 27 : 31) || d > reach || (!open && !(field && free(x, z, 10.4, 7)))) continue;
      const row = mix[d < 62 ? 0 : d < 108 ? 1 : 2]; let k = open ? row[(R() * row.length) | 0] : "f";
      if (k === "u") {                                               /* a hill wants room: three lots each way */
        let ok = d > 58 && free(x, z, 28); for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1; a++) { const q = (j + b) * gx + i + a; if (i + a < 0 || i + a >= gx || j + b < 0 || j + b >= gz || USED[q]) ok = false; }
        if (ok) { if (!seen(x, z, 20)) continue; bin(x, z); at(x, z, 0); hill(30 + R() * 5, 14 + R() * 12); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) USED[(j + b) * gx + i + a] = 1; mark(x - 22, z - 22, x + 22, z + 22, 12); S.lots.u = (S.lots.u || 0) + 1; S.n++; S.at.push([x, z, 30, HT.u]); continue; }
        k = "w";
      }
      if (k === "." || !seen(x, z, HT[k])) continue;
      USED[j * gx + i] = 1; bin(x, z); at(x, z, (R() * 4 | 0) * Math.PI / 2); LOTS[k](); mark(x - 9, z - 9, x + 9, z + 9, HT[k] * 0.7); S.lots[k] = (S.lots[k] || 0) + 1; S.n++; S.at.push([x, z, 11, HT[k]]);
      if ((S.n & 7) === 0) { tris = count(); if (tris > (o.cap || 26000)) break; }
    }
    /* land out on the water */
    (L.isle || []).forEach((q) => {
      bin(q[0], q[1]); at(q[0], q[1], 0);
      if (q[2]) {                                                    /* a harbour town on the far shore, its windows turned to us */
        lift(-1.4); at(q[0], q[1], -Math.PI / 2); box(0, 0, 0, 104, 2.4, 30, 0x6a6f68, GRASS); lift(1);
        for (let k = -2; k <= 2; k++) { at(q[0] + (k & 1) * 6, q[1] + k * 20, -Math.PI / 2); slab(0, -3, 15, 8, 8 + (R() * 12 | 0)); tree(-6, 5, 5, 0.6); tree(3, 6, 6, 0.6); }
        lift(0); return;
      }
      lift(-1); hill(20 + R() * 10, 9 + R() * 9); lift(0);
    });
    const g = new T.Group(); g.name = "far"; g.userData.noBlock = 1; g.userData.keep = 1; g.userData.far = 1;
    const mk = (b, mat) => { const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)); if (b.n) ge.setAttribute("normal", new T.Float32BufferAttribute(b.n, 3)); ge.setAttribute("color", new T.Float32BufferAttribute(b.c, 3)); ge.computeBoundingSphere(); const m = new T.Mesh(ge, mat); m.name = "far"; m.userData.noBlock = 1; m.userData.keep = 1; m.userData.far = 1; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; m.matrixAutoUpdate = false; g.add(m); };
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0.0, envMapIntensity: snow ? 0.5 : 0.22, side: T.DoubleSide });
    bins.forEach((b) => { if (b.p.length) mk(b, mat); });
    if (lit.p.length) mk({ p: lit.p, c: lit.c }, new T.MeshBasicMaterial({ vertexColors: true }));
    window.__far = { id: o.id, ms: Math.round(performance.now() - t0), tris: Math.round(count()), draws: g.children.length, n: S.n, lots: S.lots, at: S.at };
    return g;
  }
  window.MGFar = { build: build, LAND: LAND };
})();
