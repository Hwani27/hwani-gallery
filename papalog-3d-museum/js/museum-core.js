/* ============================================================
   PAPALOG 3D GAME MUSEUM — core helpers
   재질 · 캔버스 텍스처 · 지오메트리 병합 · 소품 빌더
   ============================================================ */
(function () {
  'use strict';

  const PM = (window.PM = window.PM || {});
  const T = THREE;
  PM.T = T;

  /* ── 수학 ─────────────────────────────────────────── */
  PM.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  PM.lerp = (a, b, t) => a + (b - a) * t;
  PM.damp = (a, b, lambda, dt) => PM.lerp(a, b, 1 - Math.exp(-lambda * dt));
  PM.easeOut = (t) => 1 - Math.pow(1 - t, 3);
  PM.easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  PM.smooth = (t) => t * t * (3 - 2 * t);
  PM.rad = (deg) => (deg * Math.PI) / 180;

  let seed = 20261215;
  PM.rand = function () {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  PM.range = (a, b) => a + (b - a) * PM.rand();

  /* ── 캔버스 텍스처 ─────────────────────────────────── */
  const KFONT = '"Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

  PM.tex = {
    make(w, h, draw, opts) {
      opts = opts || {};
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      draw(ctx, w, h);
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = 16;
      if (opts.repeat) {
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(opts.repeat[0], opts.repeat[1]);
      }
      t.needsUpdate = true;
      return t;
    },

    /* 텍스트 한 덩어리. lines 는 문자열 또는 {text, size, color, weight, track} */
    text(w, h, lines, opts) {
      opts = opts || {};
      return PM.tex.make(
        w,
        h,
        (ctx) => {
          if (opts.bg) {
            ctx.fillStyle = opts.bg;
            ctx.fillRect(0, 0, w, h);
          }
          if (opts.border) {
            ctx.strokeStyle = opts.border;
            ctx.lineWidth = opts.borderWidth || 2;
            ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
          }
          const pad = opts.pad == null ? 0 : opts.pad;
          const align = opts.align || 'left';
          const total = lines.length;
          const baseY = opts.top != null ? opts.top : pad;
          let y = baseY;
          lines.forEach((raw, i) => {
            const ln = typeof raw === 'string' ? { text: raw } : raw;
            const size = ln.size || opts.size || 44;
            const weight = ln.weight || opts.weight || 600;
            const color = ln.color || opts.color || '#f2f0ea';
            const track = ln.track == null ? (opts.track == null ? 0 : opts.track) : ln.track;
            const family = ln.family || opts.family || KFONT;
            ctx.font = weight + ' ' + size + 'px ' + family;
            ctx.textBaseline = 'top';
            const lh = ln.lineHeight || size * 1.32;
            const gap = i === 0 ? 0 : ln.gap == null ? (opts.gap == null ? size * 0.34 : opts.gap) : ln.gap;
            y += gap;
            const metrics = measureTracked(ctx, ln.text, track);
            let x = pad;
            if (align === 'center') x = (w - metrics.width) / 2;
            else if (align === 'right') x = w - pad - metrics.width;
            if (ln.glow) {
              ctx.save();
              ctx.shadowColor = ln.glow;
              ctx.shadowBlur = size * 0.55;
              ctx.fillStyle = color;
              drawTracked(ctx, ln.text, x, y, track, color);
              ctx.restore();
            }
            drawTracked(ctx, ln.text, x, y, track, color);
            y += lh;
            void total;
          });
        },
        opts
      );
    }
  };

  function measureTracked(ctx, text, track) {
    let w = 0;
    for (const ch of text) w += ctx.measureText(ch).width + track;
    return { width: Math.max(0, w - track) };
  }
  function drawTracked(ctx, text, x, y, track, color) {
    ctx.fillStyle = color;
    let cx = x;
    for (const ch of text) {
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + track;
    }
  }

  /* ── 재질 ─────────────────────────────────────────── */
  // 연마 석재 타일: 어두운 바탕 + 미세 결·반점 + 줄눈. 바닥 반사가 타일 단위로 끊겨 읽힌다.
  function stoneTileTex(repeat, base) {
    return PM.tex.make(512, 512, (ctx, w, h) => {
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const v = Math.random();
        ctx.fillStyle = v > 0.5 ? 'rgba(255,255,255,' + (Math.random() * 0.05) + ')' : 'rgba(0,0,0,' + (Math.random() * 0.16) + ')';
        ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }
      // 석재 결(베인)
      for (let i = 0; i < 22; i++) {
        ctx.strokeStyle = 'rgba(190,205,230,' + (0.03 + Math.random() * 0.05) + ')';
        ctx.lineWidth = 0.8 + Math.random() * 1.6;
        ctx.beginPath();
        let x = Math.random() * w, y = Math.random() * h;
        ctx.moveTo(x, y);
        for (let q = 0; q < 5; q++) { x += (Math.random() - 0.3) * 130; y += (Math.random() - 0.5) * 60; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      // 타일 줄눈 (2x2)
      ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(w / 2 + 2, 0); ctx.lineTo(w / 2 + 2, h); ctx.moveTo(0, h / 2 + 2); ctx.lineTo(w, h / 2 + 2); ctx.stroke();
    }, { repeat: repeat });
  }
  // 벽면: 세로 패널 이음 + 미세 노이즈
  function wallTex() {
    return PM.tex.make(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0a0c11'); g.addColorStop(1, '#06070a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.028) + ')';
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, 2, h); ctx.fillRect(w / 2, 0, 2, h);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(2, 0, 1, h); ctx.fillRect(w / 2 + 2, 0, 1, h);
    }, { repeat: [16, 2] });
  }
  const floorTex = stoneTileTex([26, 8], '#0a0b10');
  const insetTex = stoneTileTex([5, 4], '#08090e');
  const stoneTex = stoneTileTex([2, 2], '#12151d');
  PM.M = {
    floor: new T.MeshStandardMaterial({ color: 0xffffff, map: floorTex, bumpMap: floorTex, bumpScale: 0.006, roughness: 0.16, metalness: 0.55, envMapIntensity: 1.4 }),
    floorInset: new T.MeshStandardMaterial({ color: 0xffffff, map: insetTex, bumpMap: insetTex, bumpScale: 0.004, roughness: 0.1, metalness: 0.6, envMapIntensity: 1.6 }),
    stone: new T.MeshStandardMaterial({ color: 0xffffff, map: stoneTex, bumpMap: stoneTex, bumpScale: 0.004, roughness: 0.42, metalness: 0.32, envMapIntensity: 0.9 }),
    stoneDark: new T.MeshStandardMaterial({ color: 0x0a0c11, roughness: 0.5, metalness: 0.3, envMapIntensity: 0.75 }),
    stoneLight: new T.MeshStandardMaterial({ color: 0x1f232c, roughness: 0.3, metalness: 0.45, envMapIntensity: 1.0 }),
    wall: new T.MeshStandardMaterial({ color: 0xffffff, map: wallTex(), roughness: 0.9, metalness: 0.05, envMapIntensity: 0.55 }),
    wallPanel: new T.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.68, metalness: 0.16, envMapIntensity: 0.7 }),
    ceiling: new T.MeshStandardMaterial({ color: 0x050609, roughness: 0.95, metalness: 0.02, envMapIntensity: 0.4 }),
    plinthTop: new T.MeshStandardMaterial({ color: 0x0d0f14, roughness: 0.26, metalness: 0.38, envMapIntensity: 0.85 }),
    brass: new T.MeshStandardMaterial({ color: 0xcaa96a, roughness: 0.2, metalness: 1.0, envMapIntensity: 1.3 }),
    brassDim: new T.MeshStandardMaterial({ color: 0x6e5931, roughness: 0.4, metalness: 0.92, envMapIntensity: 1.0 }),
    steel: new T.MeshStandardMaterial({ color: 0x424855, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.0 }),
    steelDark: new T.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.4, metalness: 0.88, envMapIntensity: 0.9 }),
    rubber: new T.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.94, metalness: 0.04 }),
    fabric: new T.MeshStandardMaterial({ color: 0x14171f, roughness: 0.96, metalness: 0.0 }),
    ivory: new T.MeshStandardMaterial({ color: 0xdcd7ca, roughness: 0.44, metalness: 0.14, envMapIntensity: 0.9 }),
    glass: new T.MeshPhysicalMaterial({
      color: 0xa8c0d4,
      roughness: 0.06,
      metalness: 0,
      transparent: true,
      opacity: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      side: T.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.8
    }),
    glassSolid: new T.MeshPhysicalMaterial({
      color: 0x8fb0c4,
      roughness: 0.1,
      metalness: 0,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      side: T.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.6
    }),
    led: new T.MeshBasicMaterial({ color: 0xdde7f5, toneMapped: true }),
    ledWarm: new T.MeshBasicMaterial({ color: 0xffdba6, toneMapped: false }),
    ledSoft: new T.MeshBasicMaterial({ color: 0x8ea6cc, transparent: true, opacity: 0.4, toneMapped: true }),
    black: new T.MeshStandardMaterial({ color: 0x08090c, roughness: 0.5, metalness: 0.4 })
  };

  PM.accentMat = function (hex, intensity) {
    return new T.MeshStandardMaterial({
      color: new T.Color(hex),
      emissive: new T.Color(hex),
      emissiveIntensity: intensity == null ? 0.55 : intensity,
      roughness: 0.42,
      metalness: 0.25
    });
  };
  PM.flatMat = function (hex, opacity) {
    return new T.MeshStandardMaterial({
      color: new T.Color(hex),
      roughness: 0.7,
      metalness: 0.1,
      transparent: opacity != null,
      opacity: opacity == null ? 1 : opacity
    });
  };
  PM.colorMat = function (hex, opts) {
    opts = opts || {};
    const m = new T.MeshStandardMaterial({
      color: new T.Color(hex),
      roughness: opts.roughness == null ? 0.55 : opts.roughness,
      metalness: opts.metalness == null ? 0.22 : opts.metalness,
      emissive: opts.emissive == null ? 0x000000 : new T.Color(opts.emissive),
      emissiveIntensity: opts.emissiveIntensity == null ? 0 : opts.emissiveIntensity
    });
    if (opts.opacity != null) {
      m.transparent = true;
      m.opacity = opts.opacity;
    }
    return m;
  };

  /* ── 지오메트리 병합 ──────────────────────────────── */
  const _m4 = new T.Matrix4();
  const _q = new T.Quaternion();
  const _e = new T.Euler();

  function stamp(geo, item) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    _e.set(item.rx || 0, item.ry || 0, item.rz || 0);
    _q.setFromEuler(_e);
    _m4.compose(
      new T.Vector3(item.x || 0, item.y || 0, item.z || 0),
      _q,
      new T.Vector3(item.sx || 1, item.sy || 1, item.sz || 1)
    );
    g.applyMatrix4(_m4);
    return g;
  }

  PM.mergeGeoList = function (parts, material, name) {
    let total = 0;
    for (const g of parts) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3);
    const nor = new Float32Array(total * 3);
    const uv = new Float32Array(total * 2);
    let o = 0;
    for (const g of parts) {
      const p = g.attributes.position;
      const n = g.attributes.normal;
      const u = g.attributes.uv;
      pos.set(p.array, o * 3);
      if (n) nor.set(n.array, o * 3);
      if (u) uv.set(u.array, o * 2);
      o += p.count;
      g.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, material);
    mesh.name = name || 'merged';
    return mesh;
  };

  /** items: [{geo, x,y,z, rx,ry,rz, sx,sy,sz}] → 하나의 Mesh */
  PM.merge = function (items, material, name) {
    const parts = items.map((it) => stamp(it.geo, it));
    return PM.mergeGeoList(parts, material, name);
  };

  /** 그룹의 직속 메시들을 재질별로 병합 (투명 재질·keep 표시 메시는 그대로) */
  PM.mergeMeshes = function (group, name) {
    const buckets = new Map();
    group.children.slice().forEach((c) => {
      if (!c.isMesh || c.userData.keep || c.material.transparent || Array.isArray(c.material)) return;
      c.updateMatrix();
      const key = c.material.uuid;
      if (!buckets.has(key)) buckets.set(key, { mat: c.material, geos: [] });
      const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
      g.applyMatrix4(c.matrix);
      buckets.get(key).geos.push(g);
      group.remove(c);
    });
    buckets.forEach((b) => {
      group.add(PM.mergeGeoList(b.geos, b.mat, name));
    });
    return group;
  };

  /* ── 기본 빌더 ────────────────────────────────────── */
  const boxGeoCache = new Map();
  PM.boxGeo = function (w, h, d) {
    const k = w + '_' + h + '_' + d;
    let g = boxGeoCache.get(k);
    if (!g) {
      g = new T.BoxGeometry(w, h, d);
      boxGeoCache.set(k, g);
    }
    return g;
  };

  PM.box = function (parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    const m = new T.Mesh(PM.boxGeo(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  };

  /* 모서리 chamfer 박스 — 전시물의 주력 형태 */
  const roundedCache = new Map();
  PM.roundGeo = function (w, h, d, r, bevel) {
    const key = [w, h, d, r, bevel].join('_');
    let g = roundedCache.get(key);
    if (g) return g;
    r = Math.min(r, Math.min(w, h) * 0.5 - 0.001);
    bevel = bevel == null ? Math.min(0.02, Math.min(w, h, d) * 0.12) : bevel;
    const s = new T.Shape();
    const hw = w / 2 - bevel;
    const hh = h / 2 - bevel;
    const rr = Math.max(0.001, Math.min(r, Math.min(hw, hh) - 0.001));
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);
    s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr);
    s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    g = new T.ExtrudeGeometry(s, {
      depth: Math.max(0.002, d - bevel * 2),
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 4,
      steps: 1
    });
    g.translate(0, 0, -d / 2 + bevel);
    g.computeVertexNormals();
    roundedCache.set(key, g);
    return g;
  };

  PM.round = function (parent, w, h, d, r, mat, x, y, z, rx, ry, rz) {
    const m = new T.Mesh(PM.roundGeo(w, h, d, r), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  };

  PM.cyl = function (parent, rt, rb, h, mat, x, y, z, seg, open) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 20, 1, !!open), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  };

  PM.sphere = function (parent, r, mat, x, y, z, seg, phiStart, phiLen) {
    const m = new T.Mesh(
      new T.SphereGeometry(r, seg || 24, Math.max(8, Math.round((seg || 24) * 0.7)), phiStart || 0, phiLen || Math.PI * 2),
      mat
    );
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  };

  PM.cone = function (parent, r, h, mat, x, y, z, seg) {
    const m = new T.Mesh(new T.ConeGeometry(r, h, seg || 20), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  };

  PM.plane = function (parent, w, h, mat, x, y, z, rx, ry, rz) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  };

  /* 원형 그라디언트 그림자 */
  const shadowTex = {};
  PM.blobShadow = function (radius, color, opacity) {
    const key = String(color) + '_' + String(opacity);
    if (!shadowTex[key]) {
      shadowTex[key] = PM.tex.make(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
        const c = new T.Color(color || 0x000000);
        const rgb = c.getStyle() === 'rgb(0,0,0)' ? '0,0,0' : c.getHexString();
        if (rgb === '000000') {
          g.addColorStop(0, 'rgba(0,0,0,' + (opacity == null ? 0.55 : opacity) + ')');
          g.addColorStop(0.62, 'rgba(0,0,0,' + (opacity == null ? 0.24 : opacity * 0.42) + ')');
          g.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          g.addColorStop(0, 'rgba(0,0,0,' + (opacity == null ? 0.55 : opacity) + ')');
          g.addColorStop(1, 'rgba(0,0,0,0)');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    }
    const m = new T.Mesh(
      new T.PlaneGeometry(radius * 2, radius * 2),
      new T.MeshBasicMaterial({
        map: shadowTex[key],
        transparent: true,
        depthWrite: false,
        toneMapped: false
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 1;
    return m;
  };

  /* 발광 글로우 스프라이트 */
  let glowTex = null;
  PM.glowSprite = function (color, size, opacity) {
    if (!glowTex) {
      glowTex = PM.tex.make(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.22, 'rgba(255,255,255,0.55)');
        g.addColorStop(0.55, 'rgba(255,255,255,0.14)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    }
    const mat = new T.SpriteMaterial({
      map: glowTex,
      color: new T.Color(color),
      transparent: true,
      opacity: opacity == null ? 0.8 : opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const sp = new T.Sprite(mat);
    sp.scale.setScalar(size || 1);
    return sp;
  };

  /* 원형 라이트 풀(바닥) */
  PM.lightPool = function (radius, color, opacity) {
    const tex = PM.tex.make(384, 384, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.34)');
      g.addColorStop(0.7, 'rgba(255,255,255,0.08)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const m = new T.Mesh(
      new T.PlaneGeometry(radius * 2, radius * 2),
      new T.MeshBasicMaterial({
        map: tex,
        color: new T.Color(color || 0xffffff),
        transparent: true,
        opacity: opacity == null ? 0.5 : opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 2;
    return m;
  };

  /* 픽킹 프록시 — 보이지 않지만 레이캐스트에 잡힌다 */
  PM.pickProxy = function (parent, w, h, d, x, y, z) {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshBasicMaterial({ visible: false, depthWrite: false })
    );
    m.position.set(x || 0, y || 0, z || 0);
    m.userData.isPick = true;
    parent.add(m);
    return m;
  };

  /* 복셀 한 칸 */
  PM.vox = function (parent, s, mat, x, y, z) {
    const m = new T.Mesh(PM.boxGeo(s, s, s), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  };

  /* 금속 링(테두리) */
  PM.frame = function (parent, w, h, d, thick, mat, x, y, z, ry) {
    const g = new T.Group();
    const t = thick;
    PM.box(g, w, t, d, mat, 0, h / 2 - t / 2, 0);
    PM.box(g, w, t, d, mat, 0, -h / 2 + t / 2, 0);
    PM.box(g, t, h, d, mat, -w / 2 + t / 2, 0, 0);
    PM.box(g, t, h, d, mat, w / 2 - t / 2, 0, 0);
    g.position.set(x || 0, y || 0, z || 0);
    if (ry) g.rotation.y = ry;
    parent.add(g);
    return g;
  };

  /* ── 스튜디오 환경맵 ──────────────────────────────── */
  PM.buildEnvironment = function (renderer) {
    const scene = new T.Scene();
    const geo = new T.BoxGeometry(1, 1, 1);
    const add = (hex, intensity, sx, sy, sz, x, y, z) => {
      const m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(intensity) })
      );
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      scene.add(m);
    };
    // 어두운 방
    const room = new T.Mesh(
      new T.BoxGeometry(40, 20, 40),
      new T.MeshBasicMaterial({ color: 0x0a0c12, side: T.BackSide })
    );
    scene.add(room);
    // 천장 스트립 (차가운 흰색)
    add(0xdfe9ff, 3.4, 30, 0.5, 4, 0, 9.6, 0);
    add(0xdfe9ff, 2.2, 4, 0.5, 26, 0, 9.6, 0);
    // 좌우 웜 패널
    add(0xffd9a8, 1.5, 18, 5, 0.6, 0, 3, -19);
    add(0x9fb6ff, 1.1, 18, 4, 0.6, 0, 2.5, 19);
    add(0xffffff, 0.9, 0.6, 8, 26, -19, 3, 0);
    // 얇은 스트립: 황동·유리·연마 바닥에 길게 늘어지는 하이라이트
    add(0xfff3dd, 2.6, 26, 0.35, 0.8, 0, 8.6, -10);
    add(0xdfe9ff, 2.2, 26, 0.35, 0.8, 0, 8.6, 10);
    add(0xffd9a8, 1.8, 0.8, 0.35, 20, -14, 7.8, 0);
    // 바닥 바운스(웜) — 아래쪽 면이 죽지 않게
    add(0x8a6a44, 0.55, 30, 0.5, 24, 0, -9.6, 0);
    const pmrem = new T.PMREMGenerator(renderer);
    pmrem.compileCubemapShader();
    const rt = pmrem.fromScene(scene, 0.02, 0.1, 100);
    pmrem.dispose();
    scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose && o.geometry !== geo && o.geometry.dispose();
        o.material.dispose();
      }
    });
    geo.dispose();
    return rt.texture;
  };

  PM.KFONT = KFONT;
})();
