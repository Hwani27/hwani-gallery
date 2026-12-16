/* ============================================================
   PAPALOG 3D GAME MUSEUM — 전시물 18점
   로켓 · 궤도 · 소환수 · 전차 · 헬기 · 포탑 · 월드 디오라마 ·
   점프 캐릭터 · 보스 · 잼부장 · 오피스 · 보드게임 · 전사 · 링 · 갤러리
   ============================================================ */
(function () {
  'use strict';
  const PM = window.PM;
  const T = THREE;
  const M = PM.M;

  const pm = PM.colorMat;
  const C = {}; // 공용 재질 풀
  function cache(key, make) {
    if (!C[key]) C[key] = make();
    return C[key];
  }

  /* ── 공통 헬퍼 ─────────────────────────────────────── */
  function group(parent, x, y, z) {
    const g = new T.Group();
    g.position.set(x || 0, y || 0, z || 0);
    parent.add(g);
    return g;
  }

  function plate(parent, w, h, tex, x, y, z, ry, opts) {
    opts = opts || {};
    const mat = new T.MeshStandardMaterial({
      map: tex,
      roughness: opts.roughness == null ? 0.55 : opts.roughness,
      metalness: opts.metalness == null ? 0.08 : opts.metalness,
      transparent: opts.transparent == null ? true : !!opts.transparent,
      alphaTest: opts.alphaTest == null ? 0.04 : opts.alphaTest,
      depthWrite: opts.transparent == null ? false : true,
      emissive: new T.Color(opts.glow || 0xffffff),
      emissiveMap: tex,
      emissiveIntensity: opts.glowIntensity == null ? 0.18 : opts.glowIntensity,
      side: opts.double ? T.DoubleSide : T.FrontSide
    });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  }

  function screen(parent, w, h, tex, x, y, z, ry, color) {
    const mat = new T.MeshStandardMaterial({
      map: tex,
      emissive: new T.Color(color || 0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.85,
      roughness: 0.35,
      metalness: 0.05
    });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  }

  function box(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    return PM.box(parent, w, h, d, mat, x, y, z, rx, ry, rz);
  }
  function rbox(parent, w, h, d, r, mat, x, y, z, rx, ry, rz) {
    return PM.round(parent, w, h, d, r, mat, x, y, z, rx, ry, rz);
  }
  function cyl(parent, rt, rb, h, mat, x, y, z, seg, rx, rz) {
    const m = PM.cyl(parent, rt, rb, h, mat, x, y, z, seg);
    if (rx) m.rotation.x = rx;
    if (rz) m.rotation.z = rz;
    return m;
  }
  function sph(parent, r, mat, x, y, z, seg) {
    return PM.sphere(parent, r, mat, x, y, z, seg || 20);
  }

  /* 유리 쇼케이스 */
  function showcase(parent, w, h, d, y0, opts) {
    opts = opts || {};
    const g = group(parent, 0, y0, 0);
    const glass = new T.Mesh(new T.BoxGeometry(w, h, d), M.glass);
    glass.position.y = h / 2;
    glass.renderOrder = 3;
    g.add(glass);
    const fr = PM.frame(g, w + 0.03, h + 0.03, d + 0.03, 0.028, M.brass, 0, h / 2, 0);
    fr.name = 'glassFrame';
    // 상판
    box(g, w + 0.08, 0.05, d + 0.08, M.brassDim, 0, h + 0.02, 0);
    box(g, w - 0.06, 0.03, d - 0.06, M.stoneLight, 0, h + 0.05, 0);
    return { group: g, glass: glass, h: h };
  }

  /* 전시 좌대 위 인포 플레이트 */
  function plinthPlate(parent, w, d, zone, def, tex, y) {
    const g = new T.Group();
    g.position.set(0, y == null ? 0.5 : y, d / 2 + 0.004);
    parent.add(g);
    // 황동 테두리 + 어두운 명판
    const border = new T.Mesh(new T.PlaneGeometry(0.94, 0.41), M.brassDim);
    border.position.z = 0.006;
    g.add(border);
    const mat = new T.MeshStandardMaterial({
      map: tex,
      roughness: 0.5,
      metalness: 0.24,
      emissive: new T.Color(zone.color),
      emissiveMap: tex,
      emissiveIntensity: 0.12
    });
    const m = new T.Mesh(new T.PlaneGeometry(0.88, 0.367), mat);
    m.position.z = 0.012;
    g.add(m);
    return g;
  }

  /* ── 1. 화성 로켓 ─────────────────────────────────── */
  function buildRocketReplica(g, c, zone) {
    const white = pm(0xe9e4d8, { roughness: 0.42, metalness: 0.2 });
    const white2 = pm(0xd8d2c4, { roughness: 0.5, metalness: 0.15 });
    const dark = pm(0x1a1d25, { roughness: 0.45, metalness: 0.6 });
    const accent = pm(zone.color, { roughness: 0.35, metalness: 0.4, emissive: zone.color, emissiveIntensity: 0.3 });
    const gold = pm(0xc9a24a, { roughness: 0.3, metalness: 0.9 });
    const heat = pm(0x4a3020, { roughness: 0.7, metalness: 0.3 });

    // 발사대
    const pad = group(g, 0, 0, 0);
    const ring = new T.Mesh(new T.TorusGeometry(0.52, 0.022, 8, 40), M.brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;
    pad.add(ring);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      box(pad, 0.1, 0.07, 0.18, M.brassDim, Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.5, 0, -a, 0);
    }
    const padGlow = PM.glowSprite(zone.color, 1.5, 0.35);
    padGlow.position.y = 0.08;
    pad.add(padGlow);
    PM.mergeMeshes(pad);

    // 1단
    const stage1 = group(g, 0, 0, 0);
    cyl(stage1, 0.34, 0.36, 1.3, white, 0, 0.85, 0, 28);
    cyl(stage1, 0.355, 0.355, 0.05, dark, 0, 1.48, 0, 28);
    cyl(stage1, 0.365, 0.365, 0.04, dark, 0, 0.22, 0, 28);
    // 세로 배관
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.3;
      box(stage1, 0.026, 1.16, 0.026, white2, Math.cos(a) * 0.345, 0.85, Math.sin(a) * 0.345, 0, -a, 0);
    }
    // 엔진 스커트 + 노즐 3기
    const engines = group(g, 0, 0, 0);
    cyl(engines, 0.3, 0.34, 0.16, dark, 0, 0.2, 0, 24);
    const noz = new T.LatheGeometry(
      [
        new T.Vector2(0.055, 0),
        new T.Vector2(0.06, 0.04),
        new T.Vector2(0.085, 0.11),
        new T.Vector2(0.125, 0.17),
        new T.Vector2(0.132, 0.18)
      ],
      18
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const nozM = new T.Mesh(noz, heat);
      nozM.position.set(Math.cos(a) * 0.14, 0.02, Math.sin(a) * 0.14);
      engines.add(nozM);
      const gl = PM.glowSprite(0x7fb4ff, 0.36, 0.5);
      gl.position.set(Math.cos(a) * 0.14, 0.03, Math.sin(a) * 0.14);
      engines.add(gl);
    }
    c.add(engines, [0, -0.2, 0], 1, null, 0.25);

    // 핀 4매 (로켓 몸체에 수직으로 붙는 삼각 날개)
    const finShape = new T.Shape();
    finShape.moveTo(0, 0.02);
    finShape.lineTo(0.22, 0.12);
    finShape.lineTo(0.245, 0.5);
    finShape.lineTo(0.03, 0.62);
    finShape.lineTo(0, 0.6);
    const finGeo = new T.ExtrudeGeometry(finShape, { depth: 0.026, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
    finGeo.translate(0, 0, -0.013);
    const finMat = pm(0x2c3242, { roughness: 0.38, metalness: 0.65, emissive: zone.color, emissiveIntensity: 0.08 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const fg = group(stage1, Math.cos(a) * 0.33, 0.18, Math.sin(a) * 0.33);
      fg.rotation.y = -a;
      const fm = new T.Mesh(finGeo, finMat);
      fm.userData.keep = true;
      fg.add(fm);
      // 핀 끝 액센트
      const tip = box(fg, 0.23, 0.016, 0.03, pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.9, roughness: 0.4 }), 0.115, 0.5, 0);
      tip.userData.keep = true;
      c.add(fg, [Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06], 1, null, 0.35);
    }
    void accent;
    // 착륙 다리 4개 (접힌 상태)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.1;
      const hinge = group(stage1, Math.cos(a) * 0.34, 0.28, Math.sin(a) * 0.34);
      hinge.rotation.y = -a;
      box(hinge, 0.035, 0.5, 0.05, M.steel, 0, 0.22, 0.02);
      box(hinge, 0.09, 0.03, 0.14, M.steelDark, 0, -0.02, 0.05);
      c.add(hinge, [0, 0, 0], 1, [Math.cos(a) > 0 ? 0 : 0, 0, 0], 0.4, (rot) => {
        // 아래로 접힌 다리가 바깥으로 펴진다
        hinge.rotation.z = Math.cos(a) * 0.85 * rot;
        hinge.rotation.x = -Math.sin(a) * 0.85 * rot;
      });
    }
    PM.mergeMeshes(stage1);

    // 인터스테이지
    cyl(g, 0.31, 0.32, 0.12, dark, 0, 1.58, 0, 24);

    // 2단
    const stage2 = group(g, 0, 0, 0);
    stage2.name = 'stage2';
    cyl(stage2, 0.27, 0.28, 0.7, white, 0, 1.99, 0, 26);
    cyl(stage2, 0.278, 0.278, 0.04, dark, 0, 2.31, 0, 26);
    const marsTex = PM.tex.text(
      512,
      128,
      [
        { text: 'MARS', size: 78, weight: 800, track: 12, color: '#20242e' },
        { text: 'STAR TREAD · 02', size: 22, weight: 600, track: 4, color: '#5b6273', gap: 2 }
      ],
      { align: 'center' }
    );
    plate(stage2, 0.34, 0.086, marsTex, 0, 2.02, 0.281, 0, { roughness: 0.6, glow: 0x000000, glowIntensity: 0 });
    // 그리드핀
    [-1, 1].forEach((s) => {
      box(stage2, 0.11, 0.11, 0.012, M.steel, s * 0.2, 2.22, 0.19, 0, 0, 0.4);
    });
    PM.mergeMeshes(stage2);
    c.add(stage2, [0, 0.78, 0], 1, [0, 0, 0.03], 0.05);

    // 페어링 4매 (2단과 함께 움직이도록 2단에 부착)
    const fairing = new T.Group();
    stage2.add(fairing);
    const fairingBand = new T.Mesh(
      new T.TorusGeometry(0.272, 0.008, 6, 40),
      new T.MeshStandardMaterial({ color: new T.Color(zone.color), roughness: 0.4, metalness: 0.4 })
    );
    fairingBand.rotation.x = Math.PI / 2;
    fairingBand.position.y = 2.37;
    stage2.add(fairingBand);
    const shellGeo = new T.CylinderGeometry(0.03, 0.275, 0.66, 8, 1, true, -Math.PI / 4, Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const hinge = group(fairing, 0, 2.34, 0);
      hinge.rotation.y = (i / 4) * Math.PI * 2;
      const tilt = group(hinge, 0, 0, 0);
      const shell = new T.Mesh(shellGeo, new T.MeshStandardMaterial({
        color: 0xe4dfd2,
        roughness: 0.36,
        metalness: 0.3,
        side: T.DoubleSide
      }));
      shell.position.y = 0.33;
      shell.userData.keep = true;
      tilt.add(shell);
      // 페어링은 바깥으로 벌어지며 떨어진다 (로컬 z = 방사 방향)
      c.add(tilt, [0, 0, 0], 1, null, 0.2, (rot) => {
        tilt.position.z = rot * 0.2;
        tilt.position.y = rot * 0.06;
        tilt.rotation.x = rot * 0.62;
      });
    }

    // 2단 분사 글로우 (분해 시)
    const sepGlow = PM.glowSprite(0x8fb6ff, 0.7, 0);
    sepGlow.position.set(0, 1.62, 0);
    g.add(sepGlow);
    c.custom = (e) => {
      sepGlow.material.opacity = e * 0.75;
      sepGlow.scale.setScalar(0.7 + e * 0.15);
    };

    // 위성
    const sat = group(g, 0, 2.5, 0);
    sat.name = 'sat';
    box(sat, 0.16, 0.16, 0.16, gold, 0, 0, 0);
    [-1, 1].forEach((s) => {
      box(sat, 0.34, 0.02, 0.14, pm(0x1b2a55, { roughness: 0.3, metalness: 0.7 }), s * 0.25, 0, 0);
    });
    cyl(sat, 0.03, 0.03, 0.12, M.steel, 0, 0.14, 0, 12);
    const satGlow = PM.glowSprite(0x9fd0ff, 0.3, 0.6);
    satGlow.position.y = 0.2;
    sat.add(satGlow);
    c.add(sat, [0, 1.24, 0], 1, null, 0.16);
    PM.mergeMeshes(sat);

    return { height: 3.0, labelY: 3.15, turn: 0.1, explodeLift: 0.72, explodeDist: 1.25 };
  }

  /* ── 2. 행성 궤도 디오라마 ──────────────────────────── */
  function buildOrbit(g, c, zone) {
    const rock = pm(0x6f7789, { roughness: 0.9, metalness: 0.1 });
    cyl(g, 0.07, 0.07, 0.62, M.stoneLight, 0, 0.33, 0, 20);
    cyl(g, 0.26, 0.3, 0.05, M.stoneDark, 0, 0.03, 0, 24);
    cyl(g, 0.24, 0.24, 0.02, M.brass, 0, 0.055, 0, 24);
    cyl(g, 0.11, 0.11, 0.02, M.brass, 0, 0.63, 0, 20);
    const sys = group(g, 0, 0, 0);
    sys.scale.setScalar(1.12);

    const sun = sph(sys, 0.24, pm(0xffb04a, { emissive: 0xff8a2a, emissiveIntensity: 2.2, roughness: 0.4 }), 0, 0.82, 0, 26);
    sun.userData.keep = true;
    const sunGlow = PM.glowSprite(0xffb057, 1.35, 0.7);
    sunGlow.position.set(0, 0.82, 0);
    sys.add(sunGlow);

    const planets = [
      { r: 0.44, size: 0.08, color: 0x8fb6c9, a: 0.4, speed: 0.19, name: 'ICE' },
      { r: 0.7, size: 0.11, color: 0x4f7bd8, a: 2.1, speed: 0.13, name: 'BLUE' },
      { r: 0.98, size: 0.128, color: 0xc9754a, a: 4.1, speed: 0.09, ring: true, name: 'RED' },
      { r: 1.26, size: 0.092, color: 0x9c7fe0, a: 5.5, speed: 0.07, name: 'FAR' }
    ];

    const orbits = [];
    planets.forEach((p, i) => {
      const ring = new T.Mesh(
        new T.TorusGeometry(p.r, 0.0035, 6, 90),
        new T.MeshBasicMaterial({ color: new T.Color(zone.color).multiplyScalar(0.55), transparent: true, opacity: 0.65, toneMapped: false })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.82;
      sys.add(ring);
      orbits.push(ring);

      const orbit = group(sys, 0, 0.82, 0);
      orbit.rotation.y = p.a;
      const planet = group(orbit, p.r, 0, 0);
      const ball = sph(planet, p.size, pm(p.color, { roughness: 0.72, metalness: 0.06, emissive: p.color, emissiveIntensity: 0.12 }), 0, 0, 0, 22);
      ball.userData.keep = true;
      if (p.ring) {
        const pr = new T.Mesh(
          new T.TorusGeometry(p.size * 1.75, p.size * 0.14, 6, 30),
          pm(0xe4c89a, { roughness: 0.6, metalness: 0.2 })
        );
        pr.rotation.x = Math.PI / 2 - 0.35;
        planet.add(pr);
      }
      // 위성 하나
      if (i === 2) {
        const moon = sph(planet, p.size * 0.28, rock, p.size * 1.9, 0.02, 0, 12);
        moon.userData.keep = true;
      }
      c.add(planet, [0, 0, 0], 1, null, 0.1 + i * 0.05, null, (e) => {
        // 궤도 반지름 확장 + 고도 분리
        planet.position.x = p.r * (1 + 0.42 * e);
        planet.position.y = (0.06 + i * 0.07) * e;
      });
      orbit.userData.spin = p.speed;
      orbit.userData.orbit = orbit;
    });

    // 외곽 소형 우주선
    const ship = group(sys, 1.26, 0.95, 0);
    cyl(ship, 0.03, 0.03, 0.1, M.ivory, 0, 0, 0, 12, Math.PI / 2);
    cyl(ship, 0.0, 0.03, 0.08, pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.6 }), 0, 0, -0.09, 12, -Math.PI / 2);
    c.add(ship, [0.3, 0.1, 0.2], 1, null, 0.2);

    c.custom = (e, t) => {
      orbits.forEach((o, i) => {
        o.scale.set(1 + 0.42 * e, 1, 1 + 0.42 * e);
        o.position.y = 0.82 + (0.02 + i * 0.015) * e;
      });
      sys.children.forEach((ch) => {
        if (ch.userData.spin) ch.rotation.y += ch.userData.spin * 0.016 * (1 + e * 0.6);
      });
      sun.scale.setScalar(1 - 0.12 * e);
      sunGlow.scale.setScalar(1.35 * (1 - 0.1 * e));
    };

    return { height: 1.9, labelY: 1.95, turn: 0 };
  }

  /* ── 3. 소환수 3종 ────────────────────────────────── */
  function buildCreaturesReplica(g, c, zone) {
    cyl(g, 0.92, 0.96, 0.1, M.stoneDark, 0, 0.05, 0, 40);
    cyl(g, 0.9, 0.9, 0.02, M.brassDim, 0, 0.11, 0, 40);

    // 유리 돔
    const dome = group(g, 0, 0.11, 0);
    const glass = new T.Mesh(
      new T.SphereGeometry(0.92, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      M.glass
    );
    glass.renderOrder = 3;
    glass.userData.keep = true;
    dome.add(glass);
    const rim = new T.Mesh(new T.TorusGeometry(0.92, 0.022, 8, 48), M.brass);
    rim.rotation.x = Math.PI / 2;
    rim.userData.keep = true;
    dome.add(rim);
    c.add(dome, [0, 0.9, 0], 1, null, 0.12);

    // 아기 공룡
    const dino = group(g, -0.42, 0.13, 0.22);
    dino.scale.setScalar(1.12);
    const green = pm(0x6fbf6a, { roughness: 0.65, metalness: 0.05 });
    const belly = pm(0xd6e8a8, { roughness: 0.7 });
    const dark = pm(0x2c3a26, { roughness: 0.8 });
    cyl(dino, 0.16, 0.19, 0.05, M.stoneLight, 0, 0.02, 0, 20);
    const body = sph(dino, 0.17, green, 0, 0.26, 0, 20);
    body.scale.set(1, 1.05, 1.25);
    const head = group(dino, 0, 0.44, 0.14);
    sph(head, 0.115, green, 0, 0, 0, 18);
    rbox(head, 0.13, 0.08, 0.13, 0.03, green, 0, -0.01, 0.09);
    sph(head, 0.02, dark, -0.045, 0.03, 0.1, 10);
    sph(head, 0.02, dark, 0.045, 0.03, 0.1, 10);
    for (let i = 0; i < 4; i++) {
      PM.cone(dino, 0.028, 0.06, pm(0x3f7f52, { roughness: 0.7 }), 0, 0.4 - i * 0.06, 0.06 - i * 0.1, 8);
    }
    [-1, 1].forEach((s) => {
      cyl(dino, 0.035, 0.045, 0.13, green, s * 0.09, 0.1, 0.03, 10);
      cyl(dino, 0.035, 0.045, 0.13, green, s * 0.09, 0.1, -0.07, 10);
    });
    const tail = group(dino, 0, 0.24, -0.2);
    PM.cone(dino, 0.07, 0.34, green, 0, 0.26, -0.24, 12).rotation.x = -1.15;
    tail.rotation.y = 0;
    sph(dino, 0.1, belly, 0, 0.22, 0.08, 14).scale.set(0.8, 0.9, 0.5);
    PM.mergeMeshes(dino);
    c.add(dino, [-0.34, 0.14, 0.16], 1, null, 0.22);

    // 우주 친구
    const friend = group(g, 0.4, 0.13, -0.08);
    friend.scale.setScalar(1.12);
    const lav = pm(0xa79bf0, { roughness: 0.5, metalness: 0.1 });
    const visorC = pm(0x1a2340, { roughness: 0.15, metalness: 0.6, emissive: 0x2b3f7a, emissiveIntensity: 0.5 });
    cyl(friend, 0.16, 0.18, 0.05, M.stoneLight, 0, 0.02, 0, 20);
    sph(friend, 0.15, lav, 0, 0.3, 0, 20).scale.set(1, 0.95, 1);
    const visor = new T.Mesh(new T.SphereGeometry(0.135, 22, 14, -0.9, 1.8, 0.7, 0.9), visorC);
    visor.position.set(0, 0.31, 0.025);
    visor.rotation.y = -Math.PI / 2;
    visor.userData.keep = true;
    friend.add(visor);
    cyl(friend, 0.008, 0.008, 0.14, M.steel, 0.06, 0.47, 0, 8);
    const tip = sph(friend, 0.03, pm(0xffd36a, { emissive: 0xffb03a, emissiveIntensity: 1.8 }), 0.06, 0.55, 0, 12);
    tip.userData.keep = true;
    [-1, 1].forEach((s) => {
      rbox(friend, 0.07, 0.05, 0.1, 0.015, pm(0x6a5fa8, { roughness: 0.6 }), s * 0.07, 0.15, 0.02);
      rbox(friend, 0.05, 0.11, 0.05, 0.015, lav, s * 0.15, 0.28, 0);
    });
    // 부유 링
    const hring = new T.Mesh(new T.TorusGeometry(0.22, 0.008, 6, 40), pm(0x8fe3ff, { emissive: 0x5fc8ff, emissiveIntensity: 1.2 }));
    hring.rotation.x = Math.PI / 2 - 0.2;
    hring.position.y = 0.3;
    hring.userData.keep = true;
    friend.add(hring);
    PM.mergeMeshes(friend);
    c.add(friend, [0.24, 0.22, -0.06], 1, null, 0.28, null, (e, t) => {
      friend.position.y = 0.13 + Math.sin(t * 1.3) * 0.02 + 0.2 * e;
      hring.rotation.z += 0.01;
    });

    // 나비
    const fly = group(g, -0.06, 0.8, 0.26);
    fly.scale.setScalar(1.4);
    const wingM = new T.MeshStandardMaterial({
      color: new T.Color(0x8fd8ff),
      emissive: new T.Color(0x2a6fbf),
      emissiveIntensity: 0.5,
      roughness: 0.4,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
      side: T.DoubleSide
    });
    const bodyM = pm(0x30406b, { roughness: 0.6 });
    const bodyN = cyl(fly, 0.016, 0.02, 0.16, bodyM, 0, 0, 0, 8);
    bodyN.rotation.x = Math.PI / 2 - 0.2;
    const wingL = group(fly, -0.01, 0.01, 0);
    const wingR = group(fly, 0.01, 0.01, 0);
    const shape = new T.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.12, 0.14, 0.24, 0.1, 0.26, -0.02);
    shape.bezierCurveTo(0.26, -0.12, 0.12, -0.16, 0, 0);
    const wingGeo = new T.ShapeGeometry(shape, 10);
    const wl = new T.Mesh(wingGeo, wingM);
    wl.userData.keep = true;
    wingL.add(wl);
    const wr = new T.Mesh(wingGeo, wingM);
    wr.scale.x = -1;
    wr.userData.keep = true;
    wingR.add(wr);
    // 더듬이
    [-1, 1].forEach((s) => {
      cyl(fly, 0.004, 0.004, 0.09, bodyM, s * 0.014, 0.08, -0.06, 6, 0.5);
    });
    c.add(fly, [0, 0.26, -0.2], 1, null, 0.34, null, (e, t) => {
      fly.position.y = 0.8 + Math.sin(t * 1.1 + 1) * 0.03 + 0.24 * e;
      wingL.rotation.y = Math.sin(t * 8) * 0.55 + 0.2;
      wingR.rotation.y = -Math.sin(t * 8) * 0.55 - 0.2;
    });

    return { height: 1.55, labelY: 1.6, turn: 0 };
  }

  /* ── 4. 주력 전차 ─────────────────────────────────── */
  function buildTankReplica(g, c, zone) {
    const olive = pm(0x4b5340, { roughness: 0.62, metalness: 0.28 });
    const oliveDark = pm(0x353b2e, { roughness: 0.7, metalness: 0.25 });
    const track = pm(0x1c1e1d, { roughness: 0.85, metalness: 0.2 });
    const steel = M.steel;
    const accent = pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.4, roughness: 0.4 });

    // 궤도 2렬
    const tracks = [];
    [-1, 1].forEach((s) => {
      const tg = group(g, s * 0.6, 0, 0);
      rbox(tg, 0.28, 0.36, 1.92, 0.06, track, 0, 0.28, 0);
      for (let i = 0; i < 7; i++) {
        const wheel = cyl(tg, 0.12, 0.12, 0.3, oliveDark, 0, 0.24, -0.82 + i * 0.27, 18, 0, Math.PI / 2);
        wheel.userData.wheel = true;
        // 휠 허브
        cyl(tg, 0.055, 0.055, 0.31, steel, 0, 0.24, -0.82 + i * 0.27, 12, 0, Math.PI / 2);
      }
      // 상부 트랙 링크
      box(tg, 0.3, 0.06, 1.86, track, 0, 0.44, 0);
      box(tg, 0.3, 0.06, 1.86, track, 0, 0.11, 0);
      tracks.push(tg);
      c.add(tg, [s * 0.22, 0, 0], 1, null, 0.42);
    });

    // 차체
    const hull = group(g, 0, 0, 0);
    rbox(hull, 1.22, 0.3, 1.86, 0.03, olive, 0, 0.5, 0);
    // 전면 경사장갑
    box(hull, 1.2, 0.34, 0.5, olive, 0, 0.48, 0.86, -0.5, 0, 0);
    box(hull, 1.24, 0.08, 1.5, oliveDark, 0, 0.66, -0.02);
    // 측면 스커트
    const skirts = [];
    [-1, 1].forEach((s) => {
      const sk = group(hull, s * 0.64, 0, 0);
      box(sk, 0.05, 0.26, 1.84, oliveDark, 0, 0.38, 0);
      for (let i = 0; i < 6; i++) box(sk, 0.07, 0.18, 0.26, olive, 0, 0.38, -0.78 + i * 0.31);
      skirts.push(sk);
      c.add(sk, [s * 0.3, 0, 0], 1, null, 0.38);
    });
    // 전면 ERA 블록
    for (let i = 0; i < 4; i++) {
      const b = box(hull, 0.26, 0.14, 0.1, oliveDark, -0.42 + i * 0.28, 0.63, 1.06, -0.5, 0, 0);
      c.add(b, [0, 0.1, 0.16], 1, null, 0.5 + i * 0.02);
    }
    // 헤드라이트 · 배기
    [-1, 1].forEach((s) => {
      const lamp = sph(hull, 0.045, pm(0xfff3cf, { emissive: 0xffe9b0, emissiveIntensity: 2.0, roughness: 0.3 }), s * 0.42, 0.66, 1.02, 12);
      lamp.userData.keep = true;
    });
    box(hull, 0.3, 0.16, 0.2, M.steelDark, -0.52, 0.6, -0.98);
    // 공구 상자
    box(hull, 0.24, 0.09, 0.62, oliveDark, 0, 0.72, -0.5);
    PM.mergeMeshes(hull);

    // 포탑
    const turret = group(g, 0, 0.72, -0.05);
    const body = new T.Group();
    turret.add(body);
    rbox(body, 0.86, 0.3, 0.9, 0.05, olive, 0, 0.14, 0);
    box(body, 0.7, 0.24, 0.34, olive, 0, 0.12, 0.5, 0.18, 0, 0);
    box(body, 0.74, 0.03, 0.8, oliveDark, 0, 0.275, -0.02);
    // 큐폴라
    cyl(body, 0.15, 0.16, 0.07, oliveDark, 0.18, 0.31, -0.16, 18);
    cyl(body, 0.13, 0.13, 0.025, M.steel, 0.18, 0.355, -0.16, 18);
    // 해치
    const hatch = cyl(body, 0.12, 0.12, 0.04, oliveDark, -0.18, 0.36, -0.12, 16);
    c.add(hatch, [0, 0.24, 0], 1, null, 0.18);
    // 연막살포기
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) {
        cyl(body, 0.025, 0.025, 0.1, M.steelDark, s * 0.34, 0.26, 0.06 + i * 0.07, 8, 0.5);
      }
    });
    // 안테나
    cyl(body, 0.006, 0.006, 0.62, M.steel, 0.36, 0.5, -0.24, 6, 0.1);
    // 동축기관총
    cyl(body, 0.02, 0.02, 0.3, M.steelDark, -0.16, 0.16, 0.62, 10, Math.PI / 2);
    PM.mergeMeshes(body);

    // 주포
    const gun = group(turret, 0, 0.15, 0.42);
    cyl(gun, 0.038, 0.044, 1.44, pm(0x3c4238, { roughness: 0.5, metalness: 0.5 }), 0, 0, 0.62, 16, Math.PI / 2);
    cyl(gun, 0.058, 0.058, 0.16, M.steelDark, 0, 0, 1.26, 16, Math.PI / 2);
    cyl(gun, 0.046, 0.046, 0.08, M.steelDark, 0, 0, 1.38, 16, Math.PI / 2);
    box(gun, 0.11, 0.05, 0.14, oliveDark, 0, 0.01, 0.16);
    PM.mergeMeshes(gun);
    c.add(gun, [0, 0, 0.72], 1, null, 0.12);

    // 포탑 전체 분해
    c.add(turret, [0, 0.46, -0.18], 1, null, 0.06);

    // 별 데칼
    const starTex = PM.tex.make(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.translate(w / 2, h / 2);
      ctx.fillStyle = 'rgba(228,222,198,0.85)';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
        const x = Math.cos(a) * 92;
        const y = Math.sin(a) * 92;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    });
    const decal = new T.Mesh(
      new T.PlaneGeometry(0.26, 0.26),
      new T.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, toneMapped: false })
    );
    decal.position.set(0.44, 0.8, 0.02);
    decal.rotation.y = Math.PI / 2;
    g.add(decal);

    return { height: 1.55, labelY: 1.62, turn: 0.08 };
  }

  /* ── 5. 헬기 보스 ─────────────────────────────────── */
  function buildHeliReplica(g, c, zone) {
    const bodyM = pm(0x39414f, { roughness: 0.42, metalness: 0.55 });
    const bodyDark = pm(0x1e242d, { roughness: 0.5, metalness: 0.6 });
    const accent = pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.45, roughness: 0.4 });
    const glassM = pm(0x20304a, { roughness: 0.12, metalness: 0.6, emissive: 0x28405e, emissiveIntensity: 0.4 });

    // 스키드
    const skids = group(g, 0, 0, 0);
    [-1, 1].forEach((s) => {
      box(skids, 0.06, 0.05, 1.5, M.steelDark, s * 0.34, 0.06, 0.02);
      box(skids, 0.05, 0.26, 0.05, M.steel, s * 0.34, 0.2, -0.4, 0.2);
      box(skids, 0.05, 0.26, 0.05, M.steel, s * 0.34, 0.2, 0.42, -0.2);
    });
    PM.mergeMeshes(skids);
    c.add(skids, [0, -0.22, 0], 1, null, 0.3);

    // 동체
    const fus = group(g, 0, 0, 0);
    const shell = sph(fus, 0.42, bodyM, 0, 0.66, 0.12, 26);
    shell.scale.set(0.82, 0.72, 1.5);
    const nose = sph(fus, 0.3, bodyDark, 0, 0.6, 0.62, 22);
    nose.scale.set(0.8, 0.62, 0.9);
    // 콕핏
    const canopy = sph(fus, 0.28, glassM, 0, 0.72, 0.56, 22);
    canopy.scale.set(0.72, 0.56, 0.72);
    canopy.userData.keep = true;
    // 엔진 하우징
    box(fus, 0.5, 0.2, 0.5, bodyDark, 0, 0.94, 0.02);
    // 테일 붐
    const tail = group(g, 0, 0.78, -0.5);
    cyl(tail, 0.06, 0.1, 1.5, bodyM, 0, 0, -0.7, 16, Math.PI / 2);
    box(tail, 0.04, 0.42, 0.3, bodyM, 0, 0.16, -1.42);
    box(tail, 0.04, 0.06, 0.36, bodyM, 0, 0.02, -1.42);
    // 테일 로터
    const tailRotor = group(tail, 0, 0.14, -1.42);
    for (let i = 0; i < 2; i++) {
      box(tailRotor, 0.015, 0.44, 0.05, M.steelDark, 0, 0, 0, 0, 0, (i * Math.PI) / 2);
    }
    tailRotor.userData.spin = 12;
    // 테일 스트라이프
    box(tail, 0.022, 0.15, 0.5, accent, 0.07, 0.02, -0.9);
    box(tail, 0.022, 0.15, 0.5, accent, -0.07, 0.02, -0.9);
    PM.mergeMeshes(tail);
    c.add(tail, [0, 0, -0.85], 1, null, 0.16);

    // 스텁 윙 + 미사일
    const wings = [];
    [-1, 1].forEach((s) => {
      const wg = group(fus, s * 0.42, 0.66, 0.02);
      box(wg, 0.5, 0.07, 0.32, bodyM, s * 0.22, 0, 0);
      const pods = group(wg, s * 0.4, -0.06, 0);
      cyl(pods, 0.07, 0.07, 0.34, bodyDark, 0, 0, 0, 12, Math.PI / 2);
      for (let i = 0; i < 2; i++) {
        const mis = group(pods, 0, -0.02, 0.2 + i * 0.02);
        cyl(mis, 0.028, 0.028, 0.3, pm(0xd8d3c4, { roughness: 0.45, metalness: 0.3 }), 0, i * 0.001, 0.16, 10, Math.PI / 2);
        PM.cone(mis, 0.028, 0.08, accent, 0, 0.001, 0.32, 10).rotation.x = Math.PI / 2;
        c.add(mis, [s * 0.28, 0.06, 0.1], 1, null, 0.24);
      }
      PM.mergeMeshes(wg);
      c.add(wg, [s * 0.3, 0, 0], 1, null, 0.2);
      wings.push(wg);
    });

    // 턱 기관포
    cyl(fus, 0.045, 0.045, 0.3, M.steelDark, 0, 0.34, 0.75, 10, Math.PI / 2);
    cyl(fus, 0.018, 0.018, 0.4, M.steelDark, 0, 0.34, 0.95, 8, Math.PI / 2);
    PM.mergeMeshes(fus);

    // 메인 로터
    const rotor = group(g, 0, 1.08, 0.02);
    cyl(rotor, 0.11, 0.13, 0.14, M.steelDark, 0, 0, 0, 16);
    const blades = new T.Group();
    rotor.add(blades);
    for (let i = 0; i < 4; i++) {
      const bg = group(blades, 0, 0.05, 0);
      bg.rotation.y = (i / 4) * Math.PI * 2;
      box(bg, 0.09, 0.012, 1.5, M.steelDark, 0, 0, 0.75);
      box(bg, 0.09, 0.012, 0.06, accent, 0, 0.002, 1.44);
      c.add(bg, [Math.cos((i / 4) * Math.PI * 2) * 0.5, 0.55, Math.sin((i / 4) * Math.PI * 2) * 0.5], 1, null, 0.12 + i * 0.03);
    }
    blades.userData.spin = 3.2;
    c.add(rotor, [0, 0.72, 0], 1, null, 0.04);
    PM.mergeMeshes(rotor);

    // 경고등
    const beacon = sph(g, 0.035, pm(0xff4d5e, { emissive: 0xff2a3a, emissiveIntensity: 2.4 }), 0, 1.02, -0.3, 10);
    beacon.userData.keep = true;
    const bglow = PM.glowSprite(0xff5566, 0.5, 0.7);
    bglow.position.copy(beacon.position);
    g.add(bglow);
    c.custom = (e, t) => {
      rotor.rotation.y += 0.6 * 0.016 * (1 + e * 2);
      tailRotor.rotation.z += 0.9 * 0.016 * (1 + e * 2);
      beacon.material.emissiveIntensity = 1.4 + Math.sin(t * 5) * 1.0;
      bglow.material.opacity = 0.45 + Math.sin(t * 5) * 0.25;
    };

    return { height: 2.0, labelY: 2.0, turn: 0.06 };
  }

  /* ── 6. 자동 포탑 ─────────────────────────────────── */
  function buildTurret(g, c, zone) {
    const metal = pm(0x3c4350, { roughness: 0.4, metalness: 0.7 });
    const metalDark = pm(0x22272f, { roughness: 0.5, metalness: 0.7 });
    const accent = pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.8, roughness: 0.4 });

    // 3각 베이스
    const base = group(g, 0, 0, 0);
    cyl(base, 0.34, 0.42, 0.1, metalDark, 0, 0.05, 0, 24);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      box(base, 0.1, 0.06, 0.42, metalDark, Math.cos(a) * 0.32, 0.03, Math.sin(a) * 0.32, 0, -a, 0);
    }
    cyl(base, 0.1, 0.14, 0.36, metal, 0, 0.28, 0, 16);
    PM.mergeMeshes(base);

    const yaw = group(g, 0, 0.46, 0);
    cyl(yaw, 0.27, 0.29, 0.1, metalDark, 0, 0, 0, 24);
    PM.mergeMeshes(yaw);
    c.add(yaw, [0, 0.3, 0], 1, null, 0.18);

    const bodyG = group(yaw, 0, 0.16, 0);
    rbox(bodyG, 0.46, 0.28, 0.44, 0.04, metal, 0, 0, 0);
    rbox(bodyG, 0.34, 0.18, 0.2, 0.03, metalDark, 0, 0.02, 0.28);
    // 단열 포신
    const bg = group(bodyG, 0, 0.0, 0.34);
    cyl(bg, 0.032, 0.038, 0.66, metalDark, 0, 0, 0.32, 12, Math.PI / 2);
    cyl(bg, 0.048, 0.048, 0.06, metal, 0, 0, 0.62, 12, Math.PI / 2);
    for (let i = 0; i < 3; i++) cyl(bg, 0.04, 0.04, 0.02, metal, 0, 0, 0.22 + i * 0.1, 10, Math.PI / 2);
    PM.mergeMeshes(bg);
    c.add(bg, [0, 0, 0.52], 1, null, 0.1);
    // 측면 상자
    const ammo = group(bodyG, 0.32, -0.04, -0.1);
    rbox(ammo, 0.18, 0.2, 0.26, 0.02, pm(0x2f3a2c, { roughness: 0.7, metalness: 0.3 }), 0, 0, 0);
    box(ammo, 0.06, 0.06, 0.1, M.brass, 0, 0.1, 0.04);
    PM.mergeMeshes(ammo);
    c.add(ammo, [0.34, 0.06, -0.12], 1, null, 0.26);
    PM.mergeMeshes(bodyG);
    c.add(bodyG, [0, 0.2, 0], 1, null, 0.06);

    c.custom = (e, t) => {
      yaw.rotation.y = Math.sin(t * 0.55) * 0.5;
    };

    return { height: 1.55, labelY: 1.6, turn: 0 };
  }

  /* ── 7. 7개 월드 디오라마 ──────────────────────────── */
  function buildWorlds(g, c, zone) {
    cyl(g, 1.34, 1.4, 0.1, M.stoneDark, 0, 0.05, 0, 48);
    cyl(g, 1.32, 1.32, 0.016, M.brassDim, 0, 0.11, 0, 48);
    cyl(g, 1.05, 1.05, 0.01, M.stone, 0, 0.115, 0, 48);
    // 중앙 코어
    const core = cyl(g, 0.2, 0.3, 0.46, pm(0x2a3350, { roughness: 0.6, metalness: 0.5, emissive: 0x2f4680, emissiveIntensity: 0.6 }), 0, 0.36, 0, 22);
    core.userData.keep = true;
    const coreGlow = PM.glowSprite(zone.color, 1.1, 0.4);
    coreGlow.position.y = 0.38;
    g.add(coreGlow);

    const worlds = [
      { no: '1', name: '숲속의 왕의 성', grass: 0x3d7a41, dirt: 0x54381f, accent: 0x6fd07a, type: 'castle' },
      { no: '2', name: '불꽃 지하', grass: 0x6e2a1e, dirt: 0x2a1712, accent: 0xff6a2a, type: 'lava' },
      { no: '3', name: '크레용 나라', grass: 0xc4709c, dirt: 0x6e3f5c, accent: 0xffd166, type: 'crayon' },
      { no: '4', name: '우주로!', grass: 0x1b2b58, dirt: 0x0e1430, accent: 0x8fd0ff, type: 'space' },
      { no: '5', name: '달빛 광산', grass: 0x74748a, dirt: 0x35353f, accent: 0xf0e6c0, type: 'moon' },
      { no: '6', name: '노을 언덕', grass: 0x6e4560, dirt: 0x38233c, accent: 0xffa06a, type: 'dusk' },
      { no: 'E', name: '외전 · 악몽 나라', grass: 0x21152a, dirt: 0x0f0814, accent: 0xff4d6a, type: 'nightmare' }
    ];

    const islands = [];
    worlds.forEach((w, i) => {
      const ang = -Math.PI * 0.8 + (i / (worlds.length - 1)) * Math.PI * 1.6;
      const rad = 1.1 + (i % 2) * 0.12;
      const baseY = 0.42 + (i % 3) * 0.2;
      const isl = group(g, Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
      isl.scale.setScalar(1.0);
      const s = 0.3;
      // 떠 있는 땅 (아래로 뾰족한 락)
      cyl(isl, s * 1.02, 0.05, 0.46, pm(w.dirt, { roughness: 0.92, metalness: 0.02 }), 0, -0.29, 0, 4).rotation.y = Math.PI / 4;
      box(isl, s, 0.09, s, pm(w.grass, { roughness: 0.85, metalness: 0.03 }), 0, -0.02, 0, 0, Math.PI / 4, 0);
      // 표면 디테일
      if (w.type === 'castle') {
        box(isl, 0.1, 0.2, 0.1, pm(0xb9b2a0, { roughness: 0.8 }), 0, 0.08, 0);
        box(isl, 0.16, 0.06, 0.16, pm(0x8a2b34, { roughness: 0.8 }), 0, 0.2, 0);
        PM.cone(isl, 0.03, 0.1, pm(0x2f6b3a), 0.1, 0.06, 0.08, 8);
      } else if (w.type === 'lava') {
        box(isl, 0.16, 0.02, 0.16, pm(0xff7a3a, { emissive: 0xff5a1a, emissiveIntensity: 1.8 }), 0.03, 0.02, 0);
        const lg = PM.glowSprite(0xff6a2a, 0.5, 0.55);
        lg.position.set(0.03, 0.06, 0);
        isl.add(lg);
      } else if (w.type === 'crayon') {
        for (let k = 0; k < 3; k++) {
          box(isl, 0.03, 0.16, 0.03, pm([0xffd166, 0x8fd0ff, 0xff8fb0][k], { roughness: 0.7 }), -0.09 + k * 0.09, 0.08, 0.02, 0, 0, 0.1 - k * 0.1);
        }
      } else if (w.type === 'space') {
        sph(isl, 0.05, pm(0xdff2ff, { emissive: 0x9fd8ff, emissiveIntensity: 1.4 }), 0, 0.08, 0, 12);
        const r = new T.Mesh(new T.TorusGeometry(0.1, 0.006, 6, 24), pm(0x8fd0ff, { emissive: 0x4a9fe0, emissiveIntensity: 0.9 }));
        r.rotation.x = Math.PI / 2 - 0.3;
        r.position.y = 0.08;
        isl.add(r);
      } else if (w.type === 'moon') {
        for (let k = 0; k < 3; k++) {
          cyl(isl, 0.04, 0.04, 0.006, pm(0x6a6a7a, { roughness: 0.9 }), -0.08 + k * 0.08, 0.02, -0.04 + k * 0.05, 10);
        }
      } else if (w.type === 'dusk') {
        box(isl, 0.02, 0.26, 0.02, pm(0xd8c8a0, { roughness: 0.7 }), -0.08, 0.12, 0);
        box(isl, 0.02, 0.16, 0.02, pm(0xd8c8a0, { roughness: 0.7 }), 0.08, 0.08, 0.04);
        box(isl, 0.2, 0.01, 0.01, pm(0xd8c8a0, { roughness: 0.7 }), 0, 0.2, 0.02);
      } else {
        for (let k = 0; k < 3; k++) {
          PM.cone(isl, 0.05, 0.24, pm(0x3a2444, { roughness: 0.85 }), -0.09 + k * 0.09, 0.1, -0.02 + (k % 2) * 0.06, 6).rotation.z = (k - 1) * 0.25;
        }
        sph(isl, 0.02, pm(0xff5d7a, { emissive: 0xff2a4a, emissiveIntensity: 2 }), 0, 0.07, 0.08, 8);
      }
      // 월드 번호 표찰
      const num = PM.tex.text(128, 128, [{ text: w.no, size: 74, weight: 800, color: '#f3f0e8' }], { align: 'center' });
      plate(isl, 0.15, 0.15, num, 0, -0.02, s * 0.62, 0, { transparent: true, glow: 0x000000, glowIntensity: 0 });
      isl.userData.baseY = baseY;
      isl.userData.phase = i * 0.9;
      // 안개빛 링
      const ringGlow = PM.glowSprite(w.accent, 0.5, 0.22);
      ringGlow.position.y = -0.12;
      isl.add(ringGlow);

      PM.mergeMeshes(isl);
      islands.push({ isl: isl, ang: ang, rad: rad, baseY: baseY, i: i });
      c.add(isl, [0, 0, 0], 1, null, 0.08 + i * 0.03, null, (e, t) => {
        const bob = Math.sin(t * 0.9 + isl.userData.phase) * 0.012;
        isl.position.set(
          Math.cos(ang) * rad * (1 + 0.42 * e),
          baseY + bob + (0.34 + (i % 3) * 0.1) * e,
          Math.sin(ang) * rad * (1 + 0.42 * e)
        );
      });
    });

    // 월드 1 위 주인공
    const hero = group(g, Math.cos(islands[0].ang) * islands[0].rad, islands[0].baseY + 0.01, Math.sin(islands[0].ang) * islands[0].rad);
    hero.scale.setScalar(1.0);
    box(hero, 0.05, 0.07, 0.05, pm(0x42d9a4, { roughness: 0.6 }), 0, 0.035, 0);
    box(hero, 0.07, 0.08, 0.05, pm(0xffd166, { roughness: 0.6 }), 0, 0.11, 0);
    c.add(hero, [0, 0.3, 0], 1, null, 0.4);
    PM.mergeMeshes(hero);

    return { height: 1.5, labelY: 1.55, turn: 0.05, el: 0.32, extraDist: 0.8, explodeDist: 1.1, explodeLift: 0.28 };
  }

  /* ── 8. 점프 캐릭터 ───────────────────────────────── */
  function blockPerson(parent, o) {
    o = o || {};
    const s = o.s || 1;
    const g = group(parent, 0, 0, 0);
    const skin = pm(o.skin || 0xf0c8a0, { roughness: 0.7 });
    const shirt = pm(o.shirt || 0x42d9a4, { roughness: 0.65, metalness: 0.05 });
    const pants = pm(o.pants || 0x2a3a5a, { roughness: 0.75 });
    const shoe = pm(o.shoe || 0x1a1d26, { roughness: 0.7 });
    const head = group(g, 0, 0.62 * s, 0);
    box(g, 0.2 * s, 0.22 * s, 0.13 * s, shirt, 0, 0.4 * s, 0);
    const arms = [];
    [-1, 1].forEach((side) => {
      const a = group(g, side * 0.13 * s, 0.48 * s, 0);
      box(a, 0.06 * s, 0.2 * s, 0.07 * s, shirt, 0, -0.09 * s, 0);
      box(a, 0.055 * s, 0.06 * s, 0.06 * s, skin, 0, -0.21 * s, 0);
      arms.push(a);
    });
    [-1, 1].forEach((side) => {
      box(g, 0.075 * s, 0.2 * s, 0.09 * s, pants, side * 0.05 * s, 0.2 * s, 0);
      const b = box(g, 0.08 * s, 0.06 * s, 0.12 * s, shoe, side * 0.05 * s, 0.07 * s, 0.02 * s);
      b.userData.shoe = side;
    });
    box(head, 0.22 * s, 0.2 * s, 0.2 * s, skin, 0, 0.1 * s, 0);
    [-1, 1].forEach((side) => {
      const eye = box(head, 0.03 * s, 0.04 * s, 0.01 * s, pm(0x1a1f2b, { roughness: 0.4 }), side * 0.05 * s, 0.11 * s, 0.101 * s);
      eye.userData.keep = true;
    });
    if (o.cap) {
      const cap = pm(o.cap, { roughness: 0.6 });
      const capG = group(head, 0, 0.21 * s, 0);
      box(capG, 0.24 * s, 0.06 * s, 0.22 * s, cap, 0, 0, 0);
      box(capG, 0.18 * s, 0.03 * s, 0.1 * s, cap, 0, -0.02 * s, 0.14 * s);
      head.userData.cap = capG;
    }
    if (o.hair) {
      box(head, 0.235 * s, 0.07 * s, 0.215 * s, pm(o.hair, { roughness: 0.85 }), 0, 0.2 * s, 0);
    }
    if (o.glasses) {
      const gm = pm(0x1a1d26, { roughness: 0.3, metalness: 0.6 });
      const gl = group(head, 0, 0.12 * s, 0.1 * s);
      [-1, 1].forEach((side) => {
        box(gl, 0.07 * s, 0.055 * s, 0.02 * s, gm, side * 0.055 * s, 0, 0);
      });
      box(gl, 0.04 * s, 0.012 * s, 0.012 * s, gm, 0, 0, 0);
      head.userData.glasses = gl;
    }
    if (o.tie) {
      const tie = box(g, 0.05 * s, 0.2 * s, 0.02 * s, pm(o.tie, { roughness: 0.5 }), 0, 0.38 * s, 0.071 * s);
      g.userData.tie = tie;
    }
    PM.mergeMeshes(g);
    return { group: g, head: head, arms: arms, s: s };
  }

  function buildJumpHero(g, c, zone) {
    const dome = showcase(g, 1.14, 1.34, 1.14, 0.12);
    c.add(dome.group, [0, 0.78, 0], 1, null, 0.2);

    const riser = cyl(g, 0.4, 0.44, 0.09, M.stoneLight, 0, 0.16, 0, 26);
    riser.userData.keep = true;
    cyl(g, 0.3, 0.3, 0.02, M.brassDim, 0, 0.21, 0, 26);

    const hero = blockPerson(g, { s: 0.76, shirt: 0x42d9a4, pants: 0x24344f, cap: 0xff9f43, skin: 0xf3cba6, hair: 0x3a2a20 });
    hero.group.position.set(0, 0.21, 0);
    hero.group.rotation.y = 0.2;
    c.add(hero.group, [0, 0.2, 0], 1, null, 0.1);
    const cap = hero.head.userData.cap;
    if (cap) c.add(cap, [0, 0.42, 0], 1, null, 0.3);
    // 장갑 · 부츠
    hero.arms.forEach((a, i) => c.add(a, [i ? 0.22 : -0.22, 0.06, 0.05], 1, null, 0.28));

    const starTex = PM.tex.make(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,232,150,0.95)';
      ctx.translate(w / 2, h / 2);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
        i ? ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44) : ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
      }
      ctx.closePath();
      ctx.fill();
    });
    const star = new T.Mesh(new T.PlaneGeometry(0.18, 0.18), new T.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, toneMapped: false }));
    star.position.set(0.3, 0.9, 0.1);
    star.rotation.y = 0.4;
    g.add(star);

    c.custom = (e, t) => {
      hero.group.rotation.y = 0.2 + Math.sin(t * 0.6) * 0.15;
      star.rotation.y = 0.4 + t * 0.5;
    };

    return { height: 1.55, labelY: 1.55, turn: 0 };
  }

  /* ── 9. 점프 보스 ─────────────────────────────────── */
  function buildJumpBoss(g, c, zone) {
    const dome = showcase(g, 1.2, 1.42, 1.2, 0.12);
    c.add(dome.group, [0, 0.82, 0], 1, null, 0.2);
    cyl(g, 0.4, 0.44, 0.09, M.stoneLight, 0, 0.16, 0, 26);
    cyl(g, 0.34, 0.34, 0.02, M.brassDim, 0, 0.215, 0, 26);

    const boss = group(g, 0, 0.21, 0);
    boss.scale.setScalar(1.06);
    const skin = pm(0x7a4fbf, { roughness: 0.65, metalness: 0.05 });
    const armor = pm(0x2b2340, { roughness: 0.55, metalness: 0.35 });
    const gold = pm(0xd8b25a, { roughness: 0.3, metalness: 0.9 });
    // 몸통
    rbox(boss, 0.34, 0.3, 0.24, 0.04, armor, 0, 0.52, 0);
    rbox(boss, 0.38, 0.08, 0.28, 0.03, gold, 0, 0.66, 0);
    // 다리
    [-1, 1].forEach((s) => {
      rbox(boss, 0.11, 0.22, 0.13, 0.02, armor, s * 0.09, 0.25, 0);
      rbox(boss, 0.13, 0.07, 0.18, 0.02, pm(0x1a1626, { roughness: 0.8 }), s * 0.09, 0.12, 0.03);
    });
    // 팔 · 큰 주먹
    const fists = [];
    [-1, 1].forEach((s) => {
      const arm = group(boss, s * 0.24, 0.6, 0);
      rbox(arm, 0.09, 0.18, 0.1, 0.02, skin, 0, -0.06, 0);
      rbox(arm, 0.16, 0.16, 0.16, 0.04, armor, s * 0.03, -0.2, 0.02);
      PM.mergeMeshes(arm);
      fists.push(arm);
      c.add(arm, [s * 0.22, 0.06, 0.04], 1, null, 0.3);
    });
    // 머리
    const head = group(boss, 0, 0.82, 0);
    rbox(head, 0.3, 0.26, 0.26, 0.03, skin, 0, 0, 0);
    [-1, 1].forEach((s) => {
      const eye = box(head, 0.05, 0.03, 0.01, pm(0xff4d5e, { emissive: 0xff3a4a, emissiveIntensity: 2 }), s * 0.07, 0.02, 0.131);
      eye.userData.keep = true;
      PM.cone(head, 0.03, 0.1, gold, s * 0.13, 0.12, 0, 6).rotation.z = -s * 0.5;
    });
    rbox(head, 0.12, 0.04, 0.02, 0.008, pm(0x2a1a2a, { roughness: 0.6 }), 0, -0.08, 0.13);
    PM.mergeMeshes(head);
    c.add(head, [0, 0.3, 0], 1, null, 0.14);
    // 왕관
    const crown = group(boss, 0, 1.02, 0);
    cyl(crown, 0.14, 0.15, 0.07, gold, 0, 0, 0, 12);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      PM.cone(crown, 0.027, 0.1, gold, Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12, 6);
    }
    PM.mergeMeshes(crown);
    c.add(crown, [0, 0.46, 0], 1, null, 0.3);
    // 망토
    const cape = group(boss, 0, 0.62, -0.14);
    const capeMesh = box(cape, 0.42, 0.52, 0.02, pm(0x5a1f42, { roughness: 0.85 }), 0, -0.22, -0.02, 0.12);
    capeMesh.userData.keep = true;
    c.add(cape, [0, 0.04, -0.32], 1, null, 0.36);
    PM.mergeMeshes(boss);

    c.custom = (e, t) => {
      boss.rotation.y = Math.sin(t * 0.5) * 0.12;
    };

    return { height: 1.6, labelY: 1.62, turn: 0 };
  }

  /* ── 10. 복셀 잼부장 ──────────────────────────────── */
  function buildJamBossReplica(g, c, zone) {
    const dome = showcase(g, 1.08, 1.36, 1.08, 0.12);
    c.add(dome.group, [0, 0.8, 0], 1, null, 0.22);
    cyl(g, 0.38, 0.42, 0.12, M.stoneLight, 0, 0.17, 0, 26);
    cyl(g, 0.34, 0.34, 0.02, M.brassDim, 0, 0.235, 0, 26);

    const boss = blockPerson(g, {
      s: 0.92,
      shirt: 0xe8e3d6,
      pants: 0x2b2f3a,
      skin: 0xf0c8a0,
      hair: 0x2a2320,
      tie: 0xb63a3a,
      shoe: 0x14161c
    });
    boss.group.position.y = 0.235;
    boss.group.rotation.y = -0.15;
    c.add(boss.group, [0, 0.16, 0], 1, null, 0.08);
    if (boss.group.userData.tie) c.add(boss.group.userData.tie, [0, -0.04, 0.26], 1, null, 0.32);
    PM.mergeMeshes(boss.group);

    c.custom = (e, t) => {
      boss.head.rotation.y = Math.sin(t * 0.7) * 0.28;
    };

    return { height: 1.6, labelY: 1.6, turn: 0 };
  }

  /* ── 11. 오피스 책상 ──────────────────────────────── */
  function buildDesk(g, c, zone) {
    const wood = pm(0x6a5138, { roughness: 0.62, metalness: 0.08 });
    const dark = pm(0x23262f, { roughness: 0.55, metalness: 0.3 });
    const accent = pm(zone.color, { roughness: 0.4, metalness: 0.2 });

    const desk = group(g, 0, 0, 0);
    rbox(desk, 1.5, 0.06, 0.78, 0.02, wood, 0, 0.64, 0);
    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        box(desk, 0.05, 0.6, 0.05, dark, sx * 0.68, 0.31, sz * 0.32);
      });
    });
    box(desk, 1.36, 0.34, 0.04, dark, 0, 0.44, -0.33);
    PM.mergeMeshes(desk);

    // 모니터
    const mon = group(g, 0, 0.67, -0.12);
    box(mon, 0.26, 0.02, 0.18, dark, 0, 0.01, 0);
    box(mon, 0.06, 0.22, 0.05, dark, 0, 0.11, 0);
    rbox(mon, 0.72, 0.42, 0.03, 0.01, dark, 0, 0.34, 0.01);
    const sheet = PM.tex.make(512, 300, (ctx, w, h) => {
      ctx.fillStyle = '#f7f8fa';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1f7a4c';
      ctx.fillRect(0, 0, w, 26);
      ctx.fillStyle = '#fff';
      ctx.font = '600 15px ' + PM.KFONT;
      ctx.fillText('2026년 12월 근태현황', 10, 18);
      ctx.strokeStyle = '#d2d8e2';
      ctx.lineWidth = 1;
      for (let y = 40; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 26);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      const cols = ['#2f6db5', '#4f9a52', '#d8b25a', '#b63a3a'];
      for (let r = 0; r < 11; r++) {
        for (let col = 0; col < 6; col++) {
          ctx.fillStyle = r === 4 ? '#fff3c4' : cols[(r + col) % 4];
          ctx.globalAlpha = 0.55;
          ctx.fillRect(66 + col * 64 + 4, 44 + r * 20 + 4, 24 + ((r * 7 + col * 13) % 24), 12);
          ctx.globalAlpha = 1;
        }
      }
      ctx.fillStyle = 'rgba(30,40,60,0.7)';
      ctx.fillRect(w - 132, h - 30, 120, 18);
    });
    screen(mon, 0.68, 0.39, sheet, 0, 0.34, 0.03, 0, 0xffffff);
    // 모니터 후광
    const mg = PM.glowSprite(0x8fb4ff, 1.4, 0.18);
    mg.position.set(0, 0.34, -0.06);
    mon.add(mg);
    PM.mergeMeshes(mon);
    c.add(mon, [0, 0.42, 0], 1, null, 0.08);

    // 키보드 · 마우스 · 서류
    const kit = group(g, 0, 0.67, 0.24);
    rbox(kit, 0.46, 0.02, 0.15, 0.008, dark, 0, 0, 0);
    for (let r = 0; r < 3; r++) for (let col = 0; col < 12; col++) box(kit, 0.028, 0.006, 0.024, pm(0x3a3f4c, { roughness: 0.5 }), -0.19 + col * 0.035, 0.012, -0.045 + r * 0.04);
    rbox(kit, 0.06, 0.02, 0.1, 0.01, pm(0x2a2e38, { roughness: 0.4 }), 0.3, 0.008, 0.02);
    [-0.02, 0, 0.02].forEach((y, i) => {
      box(kit, 0.3, 0.008, 0.22, pm(0xf4eeda, { roughness: 0.85 }), -0.44 + i * 0.01, 0.01 + y, -0.02);
    });
    cyl(kit, 0.05, 0.045, 0.1, pm(0xdedad0, { roughness: 0.45 }), 0.45, 0.05, -0.02, 16);
    cyl(kit, 0.045, 0.045, 0.01, pm(0x3a2418, { roughness: 0.6 }), 0.45, 0.101, -0.02, 14);
    PM.mergeMeshes(kit);

    // 화분
    const plant = group(g, -0.62, 0.67, -0.16);
    cyl(plant, 0.075, 0.06, 0.12, pm(0xb98a64, { roughness: 0.8 }), 0, 0.06, 0, 14);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = PM.cone(plant, 0.03, 0.2, pm(0x3f7f52, { roughness: 0.8 }), Math.cos(a) * 0.04, 0.2, Math.sin(a) * 0.04, 6);
      leaf.rotation.z = Math.cos(a) * 0.5;
      leaf.rotation.x = -Math.sin(a) * 0.5;
    }
    PM.mergeMeshes(plant);
    c.add(plant, [0, 0.18, -0.1], 1, null, 0.3);

    // 의자
    const chair = group(g, 0, 0.02, 0.62);
    rbox(chair, 0.44, 0.06, 0.42, 0.03, pm(0x2a2e38, { roughness: 0.7 }), 0, 0.44, 0);
    rbox(chair, 0.42, 0.5, 0.06, 0.03, pm(0x2a2e38, { roughness: 0.7 }), 0, 0.7, 0.2);
    cyl(chair, 0.05, 0.05, 0.34, dark, 0, 0.22, 0, 10);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      box(chair, 0.24, 0.03, 0.05, dark, Math.cos(a) * 0.13, 0.05, Math.sin(a) * 0.13, 0, -a, 0);
    }
    PM.mergeMeshes(chair);
    c.add(chair, [0, 0, 0.62], 1, null, 0.36);

    // 벽시계 18:00
    const clock = group(g, 0.58, 1.06, -0.3);
    cyl(clock, 0.11, 0.11, 0.03, dark, 0, 0, 0, 24, Math.PI / 2);
    const face = PM.tex.make(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f4f0e2';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2a2e38';
      ctx.lineWidth = 4;
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * (w / 2 - 22), h / 2 + Math.sin(a) * (w / 2 - 22));
        ctx.lineTo(w / 2 + Math.cos(a) * (w / 2 - 34), h / 2 + Math.sin(a) * (w / 2 - 34));
        ctx.stroke();
      }
      // 18:00 (분침 위, 시침 아래쪽)
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2, h / 2 + 66);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2 + 62, h / 2);
      ctx.stroke();
      ctx.fillStyle = '#b63a3a';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    screen(clock, 0.2, 0.2, face, 0, 0, 0.017, 0, 0xffffff);
    PM.mergeMeshes(clock);

    return { height: 1.35, labelY: 1.4, turn: 0 };
  }

  /* ── 12. 보드게임 테이블 ──────────────────────────── */
  function boardTexture(kind) {
    return PM.tex.make(512, 512, (ctx, w, h) => {
      if (kind === 'omok') {
        ctx.fillStyle = '#d8b67a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#6a4a28';
        ctx.lineWidth = 2;
        for (let i = 0; i <= 15; i++) {
          const p = 26 + (i / 15) * (w - 52);
          ctx.beginPath();
          ctx.moveTo(p, 26);
          ctx.lineTo(p, h - 26);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(26, p);
          ctx.lineTo(w - 26, p);
          ctx.stroke();
        }
        const stones = [[7, 7, 0], [8, 8, 1], [7, 8, 1], [8, 9, 0], [9, 7, 0], [6, 8, 1], [9, 9, 1], [6, 7, 0]];
        stones.forEach(([x, y, c]) => {
          const px = 26 + (x / 15) * (w - 52);
          const py = 26 + (y / 15) * (h - 52);
          ctx.beginPath();
          ctx.arc(px, py, 12, 0, Math.PI * 2);
          ctx.fillStyle = c ? '#f4f2ea' : '#1b1d22';
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.3)';
          ctx.stroke();
        });
      } else if (kind === 'chess') {
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            ctx.fillStyle = (x + y) % 2 ? '#2a2e38' : '#e6e0cf';
            ctx.fillRect(16 + x * 60, 16 + y * 60, 60, 60);
          }
        }
        const pieces = [[3, 7, '#f4f2ea'], [5, 0, '#f4f2ea'], [4, 3, '#1b1d22'], [2, 4, '#1b1d22'], [6, 5, '#f4f2ea']];
        pieces.forEach(([x, y, c]) => {
          ctx.beginPath();
          ctx.arc(46 + x * 60, 46 + y * 60, 20, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.35)';
          ctx.stroke();
        });
      } else if (kind === 'janggi') {
        ctx.fillStyle = '#c9a26a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#5a3a1a';
        ctx.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const p = 30 + (i / 9) * (h - 60);
          ctx.beginPath();
          ctx.moveTo(30, p);
          ctx.lineTo(w - 30, p);
          ctx.stroke();
        }
        for (let i = 0; i < 9; i++) {
          const p = 30 + (i / 8) * (w - 60);
          ctx.beginPath();
          ctx.moveTo(p, 30);
          ctx.lineTo(p, h - 30);
          ctx.stroke();
        }
        const pieces = [[4, 1, '#b63a3a', '將'], [4, 8, '#1b2a55', '楚'], [2, 2, '#b63a3a', '車'], [6, 7, '#1b2a55', '馬'], [3, 4, '#b63a3a', '包']];
        pieces.forEach(([x, y, c, t]) => {
          ctx.beginPath();
          ctx.arc(30 + (x / 8) * (w - 60), 30 + (y / 9) * (h - 60), 19, 0, Math.PI * 2);
          ctx.fillStyle = '#efe6cf';
          ctx.fill();
          ctx.strokeStyle = c;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = c;
          ctx.font = '600 22px ' + PM.KFONT;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t, 30 + (x / 8) * (w - 60), 30 + (y / 9) * (h - 60) + 1);
        });
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = '#b98a5a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#4a2f18';
        ctx.lineWidth = 2;
        for (let i = 0; i < 19; i++) {
          const p = 20 + (i / 18) * (w - 40);
          ctx.beginPath();
          ctx.moveTo(p, 20);
          ctx.lineTo(p, h - 20);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(20, p);
          ctx.lineTo(w - 20, p);
          ctx.stroke();
        }
        const stones = [[3, 4, 0], [10, 12, 1], [15, 6, 0], [5, 14, 1], [12, 3, 1], [7, 9, 0]];
        stones.forEach(([x, y, c]) => {
          const px = 20 + (x / 18) * (w - 40);
          const py = 20 + (y / 18) * (h - 40);
          ctx.beginPath();
          ctx.arc(px, py, 11, 0, Math.PI * 2);
          ctx.fillStyle = c ? '#f4f2ea' : '#16181d';
          ctx.fill();
        });
      }
    });
  }

  function buildBoardTable(g, c, zone) {
    const wood = pm(0x5e4630, { roughness: 0.6, metalness: 0.1 });
    const woodLight = pm(0x8a6a48, { roughness: 0.65 });
    const dark = pm(0x24272f, { roughness: 0.55, metalness: 0.25 });

    rbox(g, 1.6, 0.08, 1.6, 0.03, woodLight, 0, 0.72, 0);
    rbox(g, 1.64, 0.03, 1.64, 0.02, wood, 0, 0.67, 0);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      box(g, 0.09, 0.66, 0.09, wood, sx * 0.68, 0.34, sz * 0.68);
    }));
    // 테이블 중앙 램프
    const lamp = group(g, 0, 0.77, 0);
    cyl(lamp, 0.03, 0.03, 0.34, M.brass, 0, 0.17, 0, 10);
    PM.cone(lamp, 0.16, 0.14, pm(0x2a2e38, { roughness: 0.5, metalness: 0.5 }), 0, 0.38, 0, 16).rotation.x = Math.PI;
    const bulb = sph(lamp, 0.05, pm(0xffe0a8, { emissive: 0xffc46a, emissiveIntensity: 2.2 }), 0, 0.31, 0, 12);
    bulb.userData.keep = true;
    const bg = PM.glowSprite(0xffcf8a, 1.2, 0.4);
    bg.position.y = 0.3;
    lamp.add(bg);
    PM.mergeMeshes(lamp);
    c.add(lamp, [0, 0.5, 0], 1, null, 0.3);

    // 네 판
    const boards = [
      { kind: 'omok', x: -0.38, z: -0.38, s: 0.56, rot: 0 },
      { kind: 'chess', x: 0.4, z: -0.38, s: 0.5, rot: 0 },
      { kind: 'janggi', x: -0.38, z: 0.4, s: 0.52, rot: 0 },
      { kind: 'baduk', x: 0.4, z: 0.4, s: 0.54, rot: 0 }
    ];
    boards.forEach((b, i) => {
      const bg2 = group(g, b.x, 0.77, b.z);
      const tex = boardTexture(b.kind);
      const m = new T.Mesh(
        new T.PlaneGeometry(b.s, b.s),
        new T.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.05 })
      );
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = b.rot;
      m.userData.keep = true;
      bg2.add(m);
      rbox(bg2, b.s + 0.03, 0.02, b.s + 0.03, 0.005, wood, 0, -0.012, 0);
      // 바둑통
      if (b.kind === 'baduk') {
        cyl(bg2, 0.07, 0.065, 0.1, pm(0x6a4a30, { roughness: 0.7 }), 0.26, 0.05, -0.26, 14);
      }
      if (b.kind === 'omok') {
        cyl(bg2, 0.05, 0.045, 0.07, pm(0x6a4a30, { roughness: 0.7 }), 0.28, 0.035, 0.26, 12);
        cyl(bg2, 0.05, 0.045, 0.07, pm(0x2a2a30, { roughness: 0.7 }), 0.38, 0.035, 0.26, 12);
      }
      PM.mergeMeshes(bg2);
      c.add(bg2, [0, 0.1 + i * 0.04, 0], 1, null, 0.08 + i * 0.04);
      // 판 위 3D 말
      if (b.kind === 'chess') {
        const pieces = [[-0.1, -0.12], [0.12, 0.1], [0.14, -0.14]];
        pieces.forEach(([px, pz], k) => {
          const pc = group(g, b.x + px, 0.79, b.z + pz);
          cyl(pc, 0.02, 0.03, 0.05, k % 2 ? pm(0xf4f2ea, { roughness: 0.5 }) : pm(0x1b1d22, { roughness: 0.5 }), 0, 0.025, 0, 10);
          sph(pc, 0.018, k % 2 ? pm(0xf4f2ea) : pm(0x1b1d22), 0, 0.055, 0, 10);
          PM.mergeMeshes(pc);
        });
      }
    });

    // 의자 4개
    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        const ch = group(g, sx * 0.98, 0, sz * 0.98);
        ch.rotation.y = Math.atan2(-sx, -sz);
        rbox(ch, 0.34, 0.05, 0.34, 0.02, wood, 0, 0.44, 0);
        rbox(ch, 0.34, 0.42, 0.05, 0.02, wood, 0, 0.66, 0.16);
        [-1, 1].forEach((s) => [-1, 1].forEach((q) => {
          box(ch, 0.04, 0.44, 0.04, dark, s * 0.14, 0.22, q * 0.14);
        }));
        PM.mergeMeshes(ch);
        c.add(ch, [sx * 0.22, 0, sz * 0.22], 1, null, 0.4);
      });
    });

    return { height: 1.5, labelY: 1.5, turn: 0 };
  }

  /* ── 13. 전사 피규어 스탠드 ────────────────────────── */
  function heroPerson(parent, o) {
    const s = o.s || 1;
    const g = group(parent, 0, 0, 0);
    const skin = pm(o.skin || 0xe8b98c, { roughness: 0.68 });
    const cloth = pm(o.cloth || 0x2f6db5, { roughness: 0.62, metalness: 0.08 });
    const trim = pm(o.trim || 0xd8b25a, { roughness: 0.35, metalness: 0.8 });
    const legs = [];
    [-1, 1].forEach((side) => {
      const leg = group(g, side * 0.075 * s, 0.42 * s, 0);
      rbox(leg, 0.1 * s, 0.3 * s, 0.11 * s, 0.02, pm(o.pants || 0x2a2e38, { roughness: 0.7 }), 0, -0.1 * s, 0);
      rbox(leg, 0.12 * s, 0.12 * s, 0.19 * s, 0.03, pm(0x3a2f26, { roughness: 0.8 }), 0, -0.3 * s, 0.03 * s);
      PM.mergeMeshes(leg);
      legs.push(leg);
    });
    rbox(g, 0.3 * s, 0.3 * s, 0.2 * s, 0.04, cloth, 0, 0.56 * s, 0);
    rbox(g, 0.34 * s, 0.06 * s, 0.23 * s, 0.02, trim, 0, 0.43 * s, 0);
    [-1, 1].forEach((side) => {
      sph(g, 0.075 * s, trim, side * 0.17 * s, 0.66 * s, 0, 14);
    });
    const arms = [];
    [-1, 1].forEach((side) => {
      const arm = group(g, side * 0.19 * s, 0.6 * s, 0);
      rbox(arm, 0.08 * s, 0.28 * s, 0.09 * s, 0.02, cloth, 0, -0.14 * s, 0);
      rbox(arm, 0.075 * s, 0.1 * s, 0.08 * s, 0.02, skin, 0, -0.3 * s, 0);
      PM.mergeMeshes(arm);
      arms.push(arm);
    });
    const head = group(g, 0.0, 0.74 * s, 0);
    sph(head, 0.105 * s, skin, 0, 0.08 * s, 0, 20);
    // 투구
    const helm = new T.Mesh(new T.SphereGeometry(0.12 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), pm(o.helm || 0x9aa4b8, { roughness: 0.35, metalness: 0.75 }));
    helm.position.y = 0.09 * s;
    head.add(helm);
    box(head, 0.18 * s, 0.03 * s, 0.03 * s, pm(0x1a1d26, { roughness: 0.4 }), 0, 0.07 * s, 0.1 * s);
    PM.mergeMeshes(head);
    return { group: g, head: head, arms: arms, legs: legs, s: s };
  }

  function buildWarriorsReplica(g, c, zone) {
    const heroes = [
      { name: '카일', cloth: 0x2f6db5, trim: 0xd8b25a, helm: 0xb8c2d6, weapon: 'sword', x: -1.05, h: 0.5 },
      { name: '보르', cloth: 0x8a3b2c, trim: 0xc9a24a, helm: 0x8a7a5a, weapon: 'axe', x: -0.35, h: 0.62 },
      { name: '린', cloth: 0x2f8a5a, trim: 0xd8c8a0, helm: 0x6a8a5a, weapon: 'daggers', x: 0.35, h: 0.56 },
      { name: '루미', cloth: 0x6a4fbf, trim: 0xe0c8ff, helm: 0x9a86d8, weapon: 'staff', x: 1.05, h: 0.46 }
    ];
    const stone = pm(0x2a2e38, { roughness: 0.5, metalness: 0.3 });
    const people = [];
    heroes.forEach((h, i) => {
      const ped = group(g, h.x, 0, 0);
      cyl(ped, 0.3, 0.32, 0.06, M.stoneDark, 0, 0.03, 0, 26);
      cyl(ped, 0.26, 0.28, h.h, pm(0x323845, { roughness: 0.4, metalness: 0.35 }), 0, 0.06 + h.h / 2, 0, 26);
      cyl(ped, 0.285, 0.285, 0.02, pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.7 }), 0, 0.06 + h.h, 0, 26);
      const nm = PM.tex.text(256, 64, [{ text: h.name, size: 34, weight: 700, track: 4, color: '#eef2fa' }], { align: 'center' });
      plate(ped, 0.26, 0.065, nm, 0, 0.06 + h.h * 0.55, 0.29, 0, { transparent: true, glow: 0x000000, glowIntensity: 0 });
      PM.mergeMeshes(ped);

      const person = heroPerson(g, { s: 0.82, cloth: h.cloth, trim: h.trim, helm: h.helm, pants: 0x2a2e38 });
      person.group.position.set(h.x, 0.08 + h.h, 0);
      person.group.rotation.y = i % 2 ? -0.3 : 0.3;
      people.push({ group: person.group, baseY: 0.08 + h.h });
      c.add(person.group, [h.x > 0 ? 0.34 : -0.34, 0.1, 0], 1, null, 0.1 + i * 0.03);

      // 무기
      const wg = group(g, h.x, 0.08 + h.h, 0);
      const metal = pm(0xc8ccd8, { roughness: 0.28, metalness: 0.9 });
      if (h.weapon === 'sword') {
        const sw = group(wg, 0.24, 0.6, 0.06);
        box(sw, 0.03, 0.5, 0.012, metal, 0, 0.25, 0);
        box(sw, 0.12, 0.02, 0.03, pm(0xd8b25a, { roughness: 0.3, metalness: 0.9 }), 0, 0.02, 0);
        box(sw, 0.022, 0.1, 0.022, pm(0x3a2f26, { roughness: 0.8 }), 0, -0.05, 0);
        sw.rotation.z = -0.25;
      } else if (h.weapon === 'axe') {
        box(wg, 0.025, 0.7, 0.025, pm(0x5a4330, { roughness: 0.8 }), 0.24, 0.34, 0.06, 0, 0, -0.2);
        const blade = box(wg, 0.16, 0.2, 0.02, metal, 0.31, 0.6, 0.06, 0, 0, -0.2);
        blade.userData.keep = true;
      } else if (h.weapon === 'daggers') {
        // 단검 2자루 (양손)
        [-1, 1].forEach((sd) => {
          const dg = group(wg, sd * 0.24, 0.34, 0.06);
          box(dg, 0.024, 0.3, 0.01, metal, 0, 0.15, 0);
          box(dg, 0.09, 0.018, 0.026, pm(0xd8b25a, { roughness: 0.3, metalness: 0.9 }), 0, 0.01, 0);
          box(dg, 0.02, 0.09, 0.02, pm(0x3a2f26, { roughness: 0.8 }), 0, -0.05, 0);
          dg.rotation.z = sd * -0.35;
        });
      } else {
        cyl(wg, 0.018, 0.018, 0.78, pm(0x5a4330, { roughness: 0.7 }), 0.24, 0.39, 0.06, 10);
        const orb = sph(wg, 0.06, pm(0xc7a4ff, { emissive: 0x8f5dff, emissiveIntensity: 1.8 }), 0.24, 0.8, 0.06, 14);
        orb.userData.keep = true;
        const og = PM.glowSprite(0xb88fff, 0.5, 0.6);
        og.position.set(0.24, 0.8, 0.06);
        wg.add(og);
      }
      PM.mergeMeshes(wg);
      c.add(wg, [h.x > 0 ? 0.3 : -0.3, 0.2, 0.14], 1, null, 0.24 + i * 0.03);

    });
    c.custom = (e, t) => {
      people.forEach((p, k) => {
        if (!p) return;
        p.group.position.y = p.baseY + Math.sin(t * 0.8 + k * 1.3) * 0.008;
      });
    };

    // 뒤 배경 패널
    const panelTex = PM.tex.make(1024, 512, (ctx, w, h) => {
      const gr = ctx.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, 'rgba(255,93,143,0.16)');
      gr.addColorStop(0.6, 'rgba(20,22,32,0.9)');
      gr.addColorStop(1, 'rgba(10,12,18,1)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 60 + i * 52);
        ctx.lineTo(w, 40 + i * 56);
        ctx.stroke();
      }
    });
    const panel = new T.Mesh(
      new T.PlaneGeometry(2.9, 1.5),
      new T.MeshStandardMaterial({ map: panelTex, roughness: 0.7, transparent: true, opacity: 0.9, emissive: new T.Color(zone.color), emissiveIntensity: 0.2 })
    );
    panel.position.set(0, 1.05, -0.5);
    g.add(panel);

    return { height: 1.85, labelY: 1.9, turn: 0 };
  }

  /* ── 14. 대난투 링 ────────────────────────────────── */
  function buildRing(g, c, zone) {
    const ringTex = PM.tex.make(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#2b2233';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,93,143,0.85)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,235,0.9)';
      ctx.font = '800 60px ' + PM.KFONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FIGHT', w / 2, h / 2 - 16);
      ctx.font = '500 30px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(255,200,220,0.7)';
      ctx.fillText('RIGHT NOW', w / 2, h / 2 + 34);
      ctx.textAlign = 'left';
    });

    const halfs = [];
    [-1, 1].forEach((s, idx) => {
      const half = group(g, 0, 0, 0);
      const geo = new T.CylinderGeometry(1.2, 1.24, 0.14, 32, 1, false, s > 0 ? Math.PI : 0, Math.PI);
      const base = new T.Mesh(geo, pm(0x33283c, { roughness: 0.6, metalness: 0.2 }));
      base.position.y = 0.07;
      half.add(base);
      // 링 매트
      const mat2 = new T.Mesh(
        new T.CircleGeometry(1.16, 32, s > 0 ? Math.PI : 0, Math.PI),
        new T.MeshStandardMaterial({ map: ringTex, roughness: 0.55, metalness: 0.1, emissive: new T.Color(zone.color), emissiveIntensity: 0.18 })
      );
      mat2.rotation.x = -Math.PI / 2;
      mat2.position.y = 0.145;
      mat2.rotation.z = s > 0 ? 0 : Math.PI;
      half.add(mat2);
      // 기둥 · 로프
      [0, Math.PI].forEach((a) => {
        const post = group(half, Math.cos(a) * 1.1, 0.16, Math.sin(a) * 1.1);
        cyl(post, 0.035, 0.04, 0.62, M.brassDim, 0, 0.31, 0, 12);
        cyl(post, 0.05, 0.06, 0.03, M.brass, 0, 0.02, 0, 12);
      });
      const rope = cyl(half, 0.012, 0.012, 2.05, pm(0xd8b25a, { roughness: 0.5, metalness: 0.6 }), 0, 0.62, 0, 8, 0, Math.PI / 2);
      rope.rotation.y = Math.PI / 2;
      PM.mergeMeshes(half);
      halfs.push(half);
      c.add(half, [s * 0.5, 0, 0], 1, null, 0.16 + idx * 0.04);
    });

    // 두 파이터
    const fighters = [];
    [
      { x: -0.55, z: 0.2, ry: Math.PI / 2 - 0.2, shirt: 0xff5d8f, cap: 0xffd166 },
      { x: 0.55, z: -0.2, ry: -Math.PI / 2 + 0.2, shirt: 0x2f6db5, cap: 0x8fd0ff }
    ].forEach((f, i) => {
      const p = blockPerson(g, { s: 0.62, shirt: f.shirt, pants: 0x1f2430, cap: f.cap, skin: 0xf0c8a0 });
      p.group.position.set(f.x, 0.15, f.z);
      p.group.rotation.y = f.ry;
      pitchArms(p);
      c.add(p.group, [f.x * 0.9, 0.06, f.z * 0.9], 1, null, 0.24 + i * 0.04);
      fighters.push(p);
    });

    return { height: 1.4, labelY: 1.45, turn: 0 };
  }

  function pitchArms(person) {
    const arms = person.arms;
    if (!arms) return;
    arms[0].rotation.x = -1.1;
    arms[1].rotation.x = -1.3;
  }

  /* ── 15. 엔딩 갤러리 ──────────────────────────────── */
  function buildGallery(g, c, zone) {
    const wallMat = pm(0x1a1d25, { roughness: 0.8, metalness: 0.1 });
    rbox(g, 2.7, 1.9, 0.12, 0.02, wallMat, 0, 1.0, 0);
    box(g, 2.8, 0.05, 0.16, M.brassDim, 0, 1.96, 0);
    box(g, 2.8, 0.05, 0.16, M.brassDim, 0, 0.06, 0);
    [-1, 1].forEach((s) => {
      box(g, 0.05, 1.9, 0.14, M.brassDim, s * 1.37, 1.0, 0.02);
    });

    const faces = [
      { c: 0xff5d8f, name: '로지' },
      { c: 0x8fd0ff, name: '카일' },
      { c: 0xffd166, name: '보르' },
      { c: 0x9df3d3, name: '린' },
      { c: 0xc7a4ff, name: '루미' },
      { c: 0xff9f43, name: '잼' }
    ];
    const frames = [];
    faces.forEach((f, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const fx = -0.78 + col * 0.78;
      const fy = 1.42 - row * 0.62;
      const fg = group(g, fx, fy, 0.09);
      const tex = PM.tex.make(256, 320, (ctx, w, h) => {
        const gr = ctx.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(24,26,36,1)');
        gr.addColorStop(1, 'rgba(12,13,18,1)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
        // 복셀 초상
        const px = w / 2;
        const py = h * 0.46;
        ctx.fillStyle = '#' + new T.Color(f.c).getHexString();
        ctx.globalAlpha = 0.9;
        ctx.fillRect(px - 44, py - 26, 88, 74);
        ctx.fillStyle = 'rgba(240,240,250,0.9)';
        ctx.fillRect(px - 30, py - 40, 60, 22);
        ctx.fillStyle = 'rgba(30,34,48,1)';
        ctx.fillRect(px - 22, py - 12, 14, 10);
        ctx.fillRect(px + 8, py - 12, 14, 10);
        ctx.fillStyle = 'rgba(30,34,48,0.9)';
        ctx.fillRect(px - 12, py + 6, 24, 6);
        ctx.globalAlpha = 1;
        ctx.font = '600 26px ' + PM.KFONT;
        ctx.fillStyle = 'rgba(238,242,250,0.9)';
        ctx.textAlign = 'center';
        ctx.fillText(f.name, w / 2, h - 46);
        ctx.font = '400 16px ' + PM.KFONT;
        ctx.fillStyle = 'rgba(190,200,220,0.5)';
        ctx.fillText('ENDING 0' + (i + 1), w / 2, h - 22);
        ctx.textAlign = 'left';
      });
      box(fg, 0.5, 0.62, 0.03, M.brassDim, 0, 0, 0);
      screen(fg, 0.44, 0.56, tex, 0, 0, 0.017, 0, 0xffffff);
      PM.mergeMeshes(fg);
      frames.push({ node: fg, x: fx, i: i });
      c.add(fg, [fx * 0.5, 0, 0.42], 1, null, 0.06 + i * 0.05);
    });

    return { height: 2.1, labelY: 2.15, turn: 0 };
  }


  /* ── 16. 광교더샵 105동 ─────────────────────────────── */
  function facadeTexture(lit) {
    return PM.tex.make(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#2a3138';
      ctx.fillRect(0, 0, w, h);
      const cols = 6, rows = 18;
      for (let r = 0; r < rows; r++) {
        for (let cix = 0; cix < cols; cix++) {
          const x = 14 + cix * ((w - 28) / cols);
          const y = 14 + r * ((h - 28) / rows);
          const on = ((r * 7 + cix * 13) % 5) < lit;
          ctx.fillStyle = on ? 'rgba(255,214,150,0.95)' : 'rgba(140,190,215,0.55)';
          ctx.fillRect(x, y, (w - 28) / cols - 8, (h - 28) / rows - 9);
        }
      }
    });
  }

  function buildApartment(g, c, zone) {
    const concrete = pm(0x9aa3ab, { roughness: 0.7, metalness: 0.08 });
    const concreteDark = pm(0x6b747c, { roughness: 0.75, metalness: 0.08 });
    const accent = pm(0x2e5f73, { roughness: 0.55, metalness: 0.15 });

    // 대지·조경 베이스
    const base = group(g, 0, 0, 0);
    rbox(base, 2.7, 0.1, 2.0, 0.03, pm(0x2c4632, { roughness: 0.9 }), 0, 0.05, 0);
    box(base, 2.7, 0.04, 0.34, pm(0x1d4e63, { roughness: 0.15, metalness: 0.4 }), 0, 0.1, 0.78); // 호수
    box(base, 0.3, 0.03, 1.5, pm(0x8d9299, { roughness: 0.8 }), 0.15, 0.11, -0.1); // 산책로
    PM.mergeMeshes(base);

    // 본동 타워 (105동)
    const tower = group(g, -0.42, 0.1, -0.32);
    rbox(tower, 1.15, 2.15, 0.62, 0.02, concrete, 0, 1.075, 0);
    box(tower, 0.16, 2.15, 0.64, accent, -0.5, 1.075, 0);
    PM.mergeMeshes(tower);

    // 세대 외피(창면) — 분해 시 앞으로 분리
    const facade = group(g, -0.42, 0.1, 0.0);
    screen(facade, 1.02, 2.02, facadeTexture(2), 0, 1.06, 0.005, 0, 0xffffff);
    box(facade, 1.06, 0.05, 0.03, M.brassDim, 0, 2.1, 0.005);
    box(facade, 1.06, 0.05, 0.03, M.brassDim, 0, 0.03, 0.005);
    c.add(facade, [0, 0.12, 0.85], 1, null, 0.1);

    // 지붕
    const roof = group(g, -0.42, 2.25, -0.32);
    rbox(roof, 1.25, 0.09, 0.72, 0.02, concreteDark, 0, 0.045, 0);
    box(roof, 0.4, 0.12, 0.3, concreteDark, 0.18, 0.14, 0);
    PM.mergeMeshes(roof);
    c.add(roof, [0, 0.55, 0], 1, null, 0);

    // 옆 동(낮은 타워)
    const tower2 = group(g, 0.78, 0.1, -0.45);
    rbox(tower2, 0.85, 1.5, 0.55, 0.02, concreteDark, 0, 0.75, 0);
    screen(tower2, 0.74, 1.38, facadeTexture(1), 0, 0.76, 0.285, 0, 0xffffff);
    rbox(tower2, 0.93, 0.07, 0.63, 0.02, concrete, 0, 1.54, 0);
    PM.mergeMeshes(tower2);
    c.add(tower2, [0.4, 0, -0.15], 1, null, 0.22);

    // 나무·정원
    const trees = group(g, 0, 0.1, 0);
    const trunk = pm(0x5a4230, { roughness: 0.9 });
    const leaf = pm(0x3d7a4a, { roughness: 0.85 });
    [[-1.15, 0.35], [-0.95, -0.05], [0.45, 0.3], [1.15, 0.05], [0.95, 0.45], [-1.2, -0.6]].forEach((p) => {
      cyl(trees, 0.025, 0.035, 0.22, trunk, p[0], 0.11, p[1], 8);
      sph(trees, 0.14, leaf, p[0], 0.34, p[1], 12);
    });
    PM.mergeMeshes(trees);
    c.add(trees, [0, 0.3, 0.35], 1, null, 0.32);

    return { height: 2.5, labelY: 2.55, turn: 0, explodeDist: 0.7 };
  }

  /* ── 17. 평면 디오라마 ──────────────────────────────── */
  function buildFloorplan(g, c, zone) {
    const wallMat = pm(0xd8d2c4, { roughness: 0.8, metalness: 0.02 });
    const woodMat = pm(0xb08a5e, { roughness: 0.75, metalness: 0.02 });

    // 바닥 슬래브 + 방 이름이 적힌 평면 텍스처
    const slab = group(g, 0, 0, 0);
    rbox(slab, 2.15, 0.07, 1.5, 0.02, woodMat, 0, 0.035, 0);
    PM.mergeMeshes(slab);
    const planTex = PM.tex.make(860, 600, (ctx, w, h) => {
      ctx.fillStyle = '#c9a877';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(90,64,38,0.35)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      const rooms = [
        ['거실', 0.68, 0.62], ['주방/식당', 0.68, 0.24], ['안방', 0.62, 0.86],
        ['드레스룸', 0.86, 0.86], ['침실', 0.18, 0.3], ['알파룸', 0.18, 0.62],
        ['욕실', 0.42, 0.86], ['현관', 0.42, 0.5]
      ];
      ctx.font = '700 34px ' + PM.KFONT;
      ctx.textAlign = 'center';
      rooms.forEach((r) => {
        ctx.fillStyle = 'rgba(70,48,26,0.85)';
        ctx.fillText(r[0], r[1] * w, r[2] * h);
      });
      ctx.textAlign = 'left';
    });
    const plan = new T.Mesh(
      new T.PlaneGeometry(2.08, 1.44),
      new T.MeshStandardMaterial({ map: planTex, roughness: 0.8, metalness: 0.02 })
    );
    plan.rotation.x = -Math.PI / 2;
    plan.position.y = 0.075;
    g.add(plan);

    // 낮은 벽 (외곽 + 칸막이) — 분해 시 바깥으로 전개
    const wallsN = group(g, 0, 0.07, -0.72);
    box(wallsN, 2.15, 0.34, 0.05, wallMat, 0, 0.17, 0);
    PM.mergeMeshes(wallsN);
    c.add(wallsN, [0, 0.1, -0.5], 1, null, 0);
    const wallsS = group(g, 0, 0.07, 0.72);
    box(wallsS, 2.15, 0.34, 0.05, wallMat, 0, 0.17, 0);
    // 남쪽 통창
    box(wallsS, 0.9, 0.26, 0.02, M.glassSolid, 0.45, 0.17, 0.03);
    PM.mergeMeshes(wallsS);
    c.add(wallsS, [0, 0.1, 0.5], 1, null, 0.05);
    const wallsW = group(g, -1.05, 0.07, 0);
    box(wallsW, 0.05, 0.34, 1.5, wallMat, 0, 0.17, 0);
    box(wallsW, 0.7, 0.3, 0.04, wallMat, 0.36, 0.15, -0.18);
    PM.mergeMeshes(wallsW);
    c.add(wallsW, [-0.5, 0.1, 0], 1, null, 0.1);
    const wallsE = group(g, 1.05, 0.07, 0);
    box(wallsE, 0.05, 0.34, 1.5, wallMat, 0, 0.17, 0);
    box(wallsE, 0.04, 0.3, 0.62, wallMat, -0.42, 0.15, 0.42);
    PM.mergeMeshes(wallsE);
    c.add(wallsE, [0.5, 0.1, 0], 1, null, 0.15);

    // 가구 (실제 치수 축소) — 분해 시 떠오름
    const furn = group(g, 0, 0.07, 0);
    const sofa = pm(0x5b7a99, { roughness: 0.9 });
    rbox(furn, 0.62, 0.16, 0.24, 0.03, sofa, 0.42, 0.12, 0.28); // 4인 소파
    rbox(furn, 0.62, 0.2, 0.07, 0.03, sofa, 0.42, 0.2, 0.42);
    box(furn, 0.34, 0.03, 0.2, woodMat, 0.42, 0.1, -0.02); // 커피테이블
    box(furn, 0.5, 0.3, 0.04, M.black, 0.42, 0.22, -0.34); // TV
    box(furn, 0.42, 0.05, 0.24, woodMat, -0.55, 0.16, -0.42); // 식탁
    box(furn, 0.5, 0.34, 0.1, pm(0xe8e4da, { roughness: 0.6 }), -0.82, 0.17, -0.62); // 주방 하부장
    rbox(furn, 0.44, 0.14, 0.52, 0.03, pm(0xcfd8e2, { roughness: 0.95 }), 0.55, 0.1, -0.42); // 킹침대
    rbox(furn, 0.34, 0.14, 0.48, 0.03, pm(0xe2d4c4, { roughness: 0.95 }), -0.72, 0.1, 0.38); // 침실 침대
    box(furn, 0.36, 0.04, 0.18, woodMat, -0.72, 0.18, -0.05); // 알파룸 책상
    PM.mergeMeshes(furn);
    c.add(furn, [0, 0.5, 0], 1, null, 0.25);

    return { height: 0.85, labelY: 1.0, turn: 0, el: 0.42, explodeDist: 0.8 };
  }

  /* ── 18. 조망 프레임 ────────────────────────────────── */
  function viewTexture(kind) {
    return PM.tex.make(420, 560, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (kind === 'low') { sky.addColorStop(0, '#bfe0ee'); sky.addColorStop(0.55, '#e8f2e4'); sky.addColorStop(1, '#7fae6d'); }
      else if (kind === 'mid') { sky.addColorStop(0, '#a8d2ec'); sky.addColorStop(0.6, '#dcebf2'); sky.addColorStop(1, '#9db3a8'); }
      else { sky.addColorStop(0, '#8fc3e8'); sky.addColorStop(0.55, '#d7ecf7'); sky.addColorStop(1, '#5f97b8'); }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      if (kind === 'low') {
        // 정원: 나무와 잔디
        ctx.fillStyle = '#5d9455';
        ctx.fillRect(0, h * 0.62, w, h * 0.38);
        for (let i = 0; i < 9; i++) {
          const x = 30 + i * 46, y = h * (0.52 + (i % 3) * 0.05);
          ctx.fillStyle = '#4a7d46';
          ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#6b4a30';
          ctx.fillRect(x - 4, y + 26, 8, 44);
        }
      } else if (kind === 'mid') {
        // 단지 건물들
        for (let i = 0; i < 6; i++) {
          const bw = 52, bh = 150 + ((i * 67) % 130), x = 12 + i * 68;
          ctx.fillStyle = i % 2 ? '#c8ccd2' : '#aeb6bf';
          ctx.fillRect(x, h * 0.78 - bh, bw, bh);
          ctx.fillStyle = 'rgba(70,110,140,0.7)';
          for (let r = 0; r < 8; r++) for (let cc = 0; cc < 3; cc++)
            ctx.fillRect(x + 7 + cc * 16, h * 0.78 - bh + 10 + r * (bh / 8.5), 10, 12);
        }
        ctx.fillStyle = '#7d9b84';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
      } else {
        // 호수와 도시 스카이라인
        ctx.fillStyle = '#4d84a8';
        ctx.fillRect(0, h * 0.58, w, h * 0.42);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        for (let i = 0; i < 26; i++) ctx.fillRect((i * 53) % w, h * 0.62 + (i * 29) % (h * 0.3), 34, 3);
        for (let i = 0; i < 8; i++) {
          const bw = 40, bh = 70 + ((i * 41) % 90), x = 6 + i * 52;
          ctx.fillStyle = 'rgba(90,110,130,0.85)';
          ctx.fillRect(x, h * 0.58 - bh, bw, bh);
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(w * 0.8, h * 0.14, 26, 0, Math.PI * 2); ctx.fill();
    });
  }

  function buildViewframe(g, c, zone) {
    const frameMat = pm(0x232830, { roughness: 0.45, metalness: 0.5 });
    const panels = [
      { kind: 'low', label: '저층 · 정원', x: -0.72 },
      { kind: 'mid', label: '중층 · 단지', x: 0 },
      { kind: 'high', label: '고층 · 호수', x: 0.72 }
    ];
    // 받침 레일
    const rail = group(g, 0, 0, 0);
    rbox(rail, 2.2, 0.07, 0.3, 0.02, M.stoneDark, 0, 0.035, 0);
    box(rail, 2.2, 0.025, 0.05, M.brass, 0, 0.085, 0.1);
    PM.mergeMeshes(rail);

    panels.forEach((p, i) => {
      const pg = group(g, p.x, 0.07, (i - 1) * -0.06);
      box(pg, 0.66, 1.5, 0.045, frameMat, 0, 0.78, 0);
      screen(pg, 0.57, 1.32, viewTexture(p.kind), 0, 0.82, 0.028, 0, 0xffffff);
      // 층수 라벨
      const labelTex = PM.tex.make(320, 72, (ctx, w, h) => {
        ctx.fillStyle = '#10141a';
        ctx.fillRect(0, 0, w, h);
        ctx.font = '700 36px ' + PM.KFONT;
        ctx.fillStyle = '#b5e6f5';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, w / 2, 48);
        ctx.textAlign = 'left';
      });
      screen(pg, 0.5, 0.11, labelTex, 0, 0.1, 0.028, 0, 0xffffff);
      PM.mergeMeshes(pg);
      c.add(pg, [(i - 1) * 0.55, 0.08 * i, 0.3], 1, null, 0.08 * i);
    });

    return { height: 1.7, labelY: 1.78, turn: 0, explodeDist: 0.75 };
  }


  /* ── 실제 게임 모델 ─────────────────────────────────────
     재현 모델을 먼저 세워 두고(로딩 중·실패 시 폴백), 실제 게임 자산이
     도착하면 교체한다. 자산 경로는 갤러리 형제 폴더 기준 상대 경로라
     게임 쪽 파일을 그대로 불러온다 (복사본 없음). */
  const REAL = {
    rocket: '../byeoljaguk/models/rocket/',
    rocketTex: '../byeoljaguk/textures/rocket/',
    dino: '../byeoljaguk/models/dino/',
    spaceBot: '../byeoljaguk/models/space-bot.glb',
    tank: '../shoot-right-now/models/tank_quaternius_cc0.glb',
    heli: '../shoot-right-now/models/military_helicopter_kazuma_cc0.glb',
    kaykit: '../fight-right-now/assets/cc0/'
  };
  let gltfLoader = null;
  const gltfCache = {};
  function loadGLB(url, onLoad) {
    if (!T.GLTFLoader) return;
    if (!gltfLoader) {
      gltfLoader = new T.GLTFLoader();
      if (T.DRACOLoader) {
        const draco = new T.DRACOLoader();
        draco.setDecoderPath('../byeoljaguk/draco/');
        draco.setDecoderConfig({ type: 'wasm' });
        gltfLoader.setDRACOLoader(draco);
      }
    }
    if (gltfCache[url]) { gltfCache[url].then(onLoad).catch(() => {}); return; }
    gltfCache[url] = new Promise((resolve, reject) => {
      gltfLoader.load(url, (gltf) => resolve(gltf), undefined, reject);
    });
    gltfCache[url].then(onLoad).catch(() => { delete gltfCache[url]; });
  }
  function prepReal(obj) {
    obj.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.userData.keep = true;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => { if (!m) return; if (m.map) m.map.encoding = T.sRGBEncoding; if ('envMapIntensity' in m) m.envMapIntensity = 0.4; });
      }
    });
    return obj;
  }
  /* 실제 모델을 전시 크기에 맞춰 앉힌다: 중심 정렬 + 바닥 맞춤 */
  function fitReal(obj, opts) {
    opts = opts || {};
    const wrap = new T.Group();
    const box = new T.Box3().setFromObject(obj);
    const size = box.getSize(new T.Vector3());
    const center = box.getCenter(new T.Vector3());
    let scale = 1;
    if (opts.height) scale = opts.height / Math.max(size.y, 0.001);
    else if (opts.length) scale = opts.length / Math.max(size.x, size.z, 0.001);
    obj.position.set(-center.x, -box.min.y, -center.z);
    const inner = new T.Group();
    inner.add(obj);
    inner.scale.setScalar(scale);
    wrap.add(inner);
    wrap.userData.realSize = size.multiplyScalar(scale);
    return wrap;
  }
  function findNode(obj, re) {
    let found = null;
    obj.traverse((o) => { if (!found && o.name && re.test(o.name)) found = o; });
    return found;
  }
  /* 재현 모델을 폴백으로 세우고, 실제 모델이 오면 숨긴다 */
  function withReplica(g, c, zone, replicaFn, buildReal) {
    const ph = group(g, 0, 0, 0);
    const info = replicaFn(ph, c, zone);
    const replicaCustom = c.custom;
    const state = { real: null, tick: null };
    c.custom = (e, t) => {
      if (state.tick) state.tick(e, t);
      else if (replicaCustom) replicaCustom(e, t);
    };
    const realGroup = group(g, 0, 0, 0);
    buildReal(realGroup, state, () => { ph.visible = false; });
    return info;
  }

  /* 별자국 로켓: 게임과 같은 부품 GLB + 같은 텍스처·재질 이름 매핑.
     부품 y 위치는 게임 조립값(엔진 0 · 1단 3 · 핀 23.2 · 인터스테이지 27 ·
     2단 30.6 · 페어링 42.9)을 그대로 쓰고 전체만 전시 크기로 줄인다. */
  function buildRocket(g, c, zone) {
    return withReplica(g, c, zone, buildRocketReplica, (rg, state, done) => {
      const parts = [
        ['engine-cluster', 0, [0, -0.16, 0], 0.25],
        ['first-stage-core', 3, [0, 0, 0], 0],
        ['grid-fin-set', 23.2, [0, 0.1, 0], 0.3],
        ['interstage', 27, [0, 0.24, 0], 0.18],
        ['second-stage', 30.6, [0, 0.55, 0], 0.05],
        ['payload-fairing', 42.9, [0, 0.85, 0], 0.16]
      ];
      const texLoader = new T.TextureLoader();
      const tex = (name, srgb) => {
        const t = texLoader.load(REAL.rocketTex + name + '.webp');
        t.wrapS = t.wrapT = T.RepeatWrapping;
        if (srgb) t.encoding = T.sRGBEncoding;
        t.anisotropy = 8;
        return t;
      };
      const std = (map, normal, rough, color, metal, roughV) => new T.MeshStandardMaterial({
        map: map, normalMap: normal, roughnessMap: rough, color: color,
        metalness: metal, roughness: roughV, normalScale: new T.Vector2(1.25, 1.25), envMapIntensity: 1.15
      });
      const flat = (color, metal, roughV) => new T.MeshStandardMaterial({
        color: color, metalness: metal, roughness: roughV, envMapIntensity: 0.9
      });
      const mats = {
        white: std(tex('hull_color', true), tex('hull_normal'), tex('hull_rough'), 0xeeeeee, 0.88, 0.62),
        cryo: std(tex('hull_color', true), tex('hull_normal'), tex('hull_rough'), 0xb9c4d4, 0.82, 0.55),
        charcoal: std(tex('tile_color', true), tex('tile_normal'), tex('tile_rough'), 0x9aa0aa, 0.38, 0.72),
        steel: std(tex('steel_color', true), tex('steel_normal'), tex('steel_rough'), 0xc3c9d1, 0.8, 0.5),
        red: flat(0xb64535, 0.3, 0.55),
        yellow: flat(0xd9a441, 0.35, 0.5),
        concrete: flat(0xa89f93, 0.05, 0.92),
        glass: flat(0x2e4055, 0.55, 0.25)
      };
      const rocket = group(rg, 0, 0.04, 0);
      rocket.scale.setScalar(0.06);
      let loaded = 0;
      const sepGlow = PM.glowSprite(0x8fb6ff, 0.7, 0);
      sepGlow.position.set(0, 1.62, 0);
      rg.add(sepGlow);
      state.tick = (e) => {
        sepGlow.material.opacity = e * 0.75;
        sepGlow.scale.setScalar(0.7 + e * 0.15);
      };
      parts.forEach(([name, y, dir, delay]) => {
        loadGLB(REAL.rocket + name + '.glb', (gltf) => {
          const node = prepReal(gltf.scene);
          node.traverse((o) => {
            if (!o.isMesh) return;
            const assign = (m) => mats[(m && m.name) || 'steel'] || mats.steel;
            o.material = Array.isArray(o.material) ? o.material.map(assign) : assign(o.material);
            // 게임과 같은 원통 UV 재생성 (부품 로컬 좌표 기준)
            const pos = o.geometry.getAttribute('position');
            if (pos) {
              const uv = new Float32Array(pos.count * 2);
              for (let i = 0; i < pos.count; i++) {
                uv[i * 2] = (Math.atan2(pos.getX(i), pos.getZ(i)) / (Math.PI * 2) + 0.5) * 7;
                uv[i * 2 + 1] = pos.getY(i) * 0.3;
              }
              o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
            }
          });
          const holder = group(rocket, 0, y, 0);
          holder.add(node);
          // 분해 이동량은 전시 단위 기준이라 로켓 스케일로 나눠 등록
          c.add(holder, [dir[0] / 0.06, dir[1] / 0.06, dir[2] / 0.06], 1, null, delay);
          if (name === 'payload-fairing') {
            ['fairing-a', 'fairing-b'].forEach((fn, i) => {
              const half = findNode(node, new RegExp('^' + fn + '$'));
              if (half) c.add(half, [i ? 9 : -9, 4, 0], 1, [0, 0, i ? -0.5 : 0.5], 0.22);
            });
          }
          loaded++;
          if (loaded === parts.length) done();
        });
      });
    });
  }

  /* 생성 알 친구들: 실제 공룡·우주봇 GLB를 유리 돔 안에 */
  function buildCreatures(g, c, zone) {
    return withReplica(g, c, zone, buildCreaturesReplica, (rg, state, done) => {
      cyl(rg, 0.92, 0.96, 0.1, M.stoneDark, 0, 0.05, 0, 40);
      cyl(rg, 0.9, 0.9, 0.02, M.brassDim, 0, 0.11, 0, 40);
      const dome = group(rg, 0, 0.11, 0);
      const glass = new T.Mesh(new T.SphereGeometry(0.92, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.glass);
      glass.renderOrder = 3;
      glass.userData.keep = true;
      dome.add(glass);
      const rim = new T.Mesh(new T.TorusGeometry(0.92, 0.022, 8, 48), M.brass);
      rim.rotation.x = Math.PI / 2;
      rim.userData.keep = true;
      dome.add(rim);
      c.add(dome, [0, 0.9, 0], 1, null, 0.12);
      const mixers = [];
      let loaded = 0;
      const spots = [
        [REAL.dino + 'trex.glb', -0.4, 0.12, 0.18, 0.58, 0.5, [-0.34, 0.14, 0.16]],
        [REAL.spaceBot, 0.42, 0.12, -0.1, 0.66, -0.4, [0.24, 0.22, -0.06]],
        [REAL.dino + 'pterodactylus.glb', -0.05, 0.72, 0.3, 0.34, 0.9, [0, 0.26, -0.2]]
      ];
      spots.forEach(([url, x, y, z, h, ry, dir]) => {
        loadGLB(url, (gltf) => {
          const node = fitReal(prepReal(gltf.scene), { height: h });
          node.position.set(x, y, z);
          node.rotation.y = ry;
          rg.add(node);
          c.add(node, dir, 1, null, 0.22);
          if (gltf.animations && gltf.animations.length) {
            const mixer = new T.AnimationMixer(gltf.scene);
            const clip = gltf.animations.find((a) => /idle/i.test(a.name)) || gltf.animations[0];
            mixer.clipAction(clip).play();
            mixers.push(mixer);
          }
          loaded++;
          if (loaded === spots.length) done();
        });
      });
      let last = 0;
      state.tick = (e, t) => {
        const dt = Math.min(0.05, Math.max(0, t - last));
        last = t;
        mixers.forEach((m) => m.update(dt));
      };
    });
  }

  /* 쏴! 전차·헬기: 게임이 쓰는 CC0 GLB 그대로 */
  function buildTank(g, c, zone) {
    return withReplica(g, c, zone, buildTankReplica, (rg, state, done) => {
      loadGLB(REAL.tank, (gltf) => {
        const node = fitReal(prepReal(gltf.scene), { length: 2.25 });
        node.rotation.y = Math.PI;
        rg.add(node);
        const turret = findNode(gltf.scene, /turret/i);
        if (turret) {
          const s = node.children[0].scale.x;
          c.add(turret, [0, 0.42 / s, 0], 1, [0, 0.5, 0], 0.08);
        } else {
          c.add(node, [0, 0.22, 0], 1, [0, 0.35, 0], 0.08);
        }
        done();
      });
    });
  }
  function buildHeli(g, c, zone) {
    return withReplica(g, c, zone, buildHeliReplica, (rg, state, done) => {
      loadGLB(REAL.heli, (gltf) => {
        const node = fitReal(prepReal(gltf.scene), { length: 2.5 });
        node.position.y = 0.3;
        node.rotation.y = Math.PI / 2;
        rg.add(node);
        c.add(node, [0, 0.4, 0], 1, null, 0.06);
        const rotors = [];
        gltf.scene.traverse((o) => { if (o.name && /rotor|blade|prop/i.test(o.name)) rotors.push(o); });
        state.tick = (e, t) => {
          rotors.forEach((r, i) => { r.rotation.y += 0.35 * (1 + e * 2) * (i % 2 ? -1 : 1); });
          node.position.y = 0.3 + Math.sin(t * 1.4) * 0.03 + e * 0.4;
        };
        done();
      });
    });
  }

  /* 칼퇴 잼사장: 칼퇴 cast3d가 만드는 실제 캐릭터 (오피스룩) */
  function buildJamBoss(g, c, zone) {
    return withReplica(g, c, zone, buildJamBossReplica, (rg, state, done) => {
      if (!window.Cast3D || !window.Cast3D.buildModel) return;
      const dome = showcase(rg, 1.08, 1.36, 1.08, 0.12);
      c.add(dome.group, [0, 0.8, 0], 1, null, 0.22);
      cyl(rg, 0.38, 0.42, 0.12, M.stoneLight, 0, 0.17, 0, 26);
      cyl(rg, 0.34, 0.34, 0.02, M.brassDim, 0, 0.235, 0, 26);
      const boss = window.Cast3D.buildModel(7);
      if (!boss) return;
      boss.scale.setScalar(0.6);
      boss.position.y = 0.235;
      boss.rotation.y = -0.15;
      rg.add(boss);
      c.add(boss, [0, 0.16, 0], 1, null, 0.08);
      state.tick = (e, t) => { boss.rotation.y = -0.15 + Math.sin(t * 0.7) * 0.22; };
      done();
    });
  }

  /* 파이트 전사: KayKit CC0 실제 모델 + 유휴 애니메이션 */
  function buildWarriors(g, c, zone) {
    return withReplica(g, c, zone, buildWarriorsReplica, (rg, state, done) => {
      const heroes = [
        ['카일', 'kaykit-knight.glb', -1.05, 0.5],
        ['보르', 'kaykit-barbarian.glb', -0.35, 0.62],
        ['린', 'kaykit-rogue.glb', 0.35, 0.56],
        ['루미', 'kaykit-mage.glb', 1.05, 0.46]
      ];
      const mixers = [];
      let loaded = 0;
      heroes.forEach(([name, file, x, h], i) => {
        const ped = group(rg, x, 0, 0);
        cyl(ped, 0.3, 0.32, 0.06, M.stoneDark, 0, 0.03, 0, 26);
        cyl(ped, 0.26, 0.28, h, pm(0x323845, { roughness: 0.4, metalness: 0.35 }), 0, 0.06 + h / 2, 0, 26);
        cyl(ped, 0.285, 0.285, 0.02, pm(zone.color, { emissive: zone.color, emissiveIntensity: 0.7 }), 0, 0.06 + h, 0, 26);
        const nm = PM.tex.text(256, 64, [{ text: name, size: 34, weight: 700, track: 4, color: '#eef2fa' }], { align: 'center' });
        plate(ped, 0.26, 0.065, nm, 0, 0.06 + h * 0.55, 0.29, 0, { transparent: true, glow: 0x000000, glowIntensity: 0 });
        PM.mergeMeshes(ped);
        loadGLB(REAL.kaykit + file, (gltf) => {
          const node = fitReal(prepReal(gltf.scene), { height: 1.02 });
          node.position.set(x, 0.08 + h, 0);
          node.rotation.y = i % 2 ? -0.3 : 0.3;
          rg.add(node);
          c.add(node, [x > 0 ? 0.34 : -0.34, 0.1, 0], 1, null, 0.1 + i * 0.03);
          if (gltf.animations && gltf.animations.length) {
            const mixer = new T.AnimationMixer(gltf.scene);
            const clip = gltf.animations.find((a) => /idle/i.test(a.name)) || gltf.animations[0];
            mixer.clipAction(clip).play();
            mixers.push(mixer);
          }
          loaded++;
          if (loaded === heroes.length) done();
        });
      });
      let last = 0;
      state.tick = (e, t) => {
        const dt = Math.min(0.05, Math.max(0, t - last));
        last = t;
        mixers.forEach((m) => m.update(dt * (1 + e * 0.6)));
      };
    });
  }

  const BUILDERS = {
    rocket: buildRocket,
    orbit: buildOrbit,
    creatures: buildCreatures,
    tank: buildTank,
    heli: buildHeli,
    turret: buildTurret,
    worlds: buildWorlds,
    jumphero: buildJumpHero,
    jumpboss: buildJumpBoss,
    jamboss: buildJamBoss,
    desk: buildDesk,
    boardtable: buildBoardTable,
    warriors: buildWarriors,
    ring: buildRing,
    gallery: buildGallery,
    apartment: buildApartment,
    floorplan: buildFloorplan,
    viewframe: buildViewframe
  };

  /* ── 전시물 조립 ─────────────────────────────────── */
  function exhibitContext() {
    const parts = [];
    const ctx = {
      parts: parts,
      custom: null,
      buffer: [],
      add(node, dir, amt, rot, delay, fn) {
        if (node.isMesh) node.userData.keep = true;
        const p = {
          node: node,
          base: node.position.clone(),
          baseRot: node.rotation.clone(),
          dir: new T.Vector3(dir[0], dir[1], dir[2]),
          amt: amt == null ? 1 : amt,
          rot: rot ? new T.Euler(rot[0], rot[1], rot[2]) : null,
          delay: delay || 0,
          fn: fn || null,
          cur: new T.Vector3(),
          curE: 0
        };
        parts.push(p);
        return p;
      }
    };
    return ctx;
  }

  function buildOne(def, zone, zlayout, isHero, pos, idx) {
    const root = new T.Group();
    root.position.set(pos.x, 0, pos.z);
    root.rotation.y = pos.ry;

    const W = isHero ? 2.95 : 2.3;
    const D = isHero ? 2.35 : 1.9;
    const H = isHero ? 0.92 : 0.8;

    // 좌대
    const plinth = new T.Group();
    root.add(plinth);
    const shadow = PM.blobShadow(W * 0.78, 0x000000, 0.72);
    shadow.position.y = 0.012;
    root.add(shadow);

    PM.round(plinth, W + 0.34, 0.08, D + 0.34, 0.02, M.stoneDark, 0, 0.04, 0);
    PM.box(plinth, W + 0.16, 0.03, D + 0.16, M.brassDim, 0, 0.095, 0);
    PM.round(plinth, W, H - 0.24, D, 0.03, M.stone, 0, (H + 0.1) / 2, 0);
    PM.box(plinth, W + 0.02, 0.025, D + 0.02, M.brass, 0, H - 0.115, 0);
    PM.round(plinth, W + 0.05, 0.08, D + 0.05, 0.018, M.plinthTop, 0, H - 0.05, 0);
    // 액센트 라인 (전면만, 은은하게)
    const ledMat = new T.MeshBasicMaterial({ color: new T.Color(zone.color), transparent: true, opacity: 0.85, toneMapped: false });
    PM.box(plinth, W * 0.62, 0.012, 0.014, ledMat, 0, H - 0.135, D / 2 + 0.014);
    PM.box(plinth, 0.014, 0.012, D * 0.5, ledMat, W / 2 + 0.014, H - 0.135, 0);
    PM.box(plinth, 0.014, 0.012, D * 0.5, ledMat, -W / 2 - 0.014, H - 0.135, 0);
    // 상단 모서리 황동 캡
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      PM.box(plinth, 0.05, 0.05, 0.05, M.brass, sx * (W / 2 - 0.01), H - 0.1, sz * (D / 2 - 0.01));
    }));
    PM.mergeMeshes(plinth);

    // 명판
    const tex = PM.plaqueTexture(zone, def, idx);
    plinthPlate(plinth, W * 0.62, D, zone, def, tex, Math.min(0.62, H * 0.66));

    // 모델
    const model = new T.Group();
    model.position.y = H + 0.005;
    root.add(model);
    const c = exhibitContext();
    const builder = BUILDERS[def.kind];
    const info = builder ? builder(model, c, zone) : { height: 1.2, labelY: 1.2 };

    // 픽 프록시
    const ph = Math.max(1.1, (info.height || 1.4) + 0.2);
    const proxy = PM.pickProxy(root, W + 0.5, H + ph, D + 0.5, 0, (H + ph) / 2, 0);
    proxy.userData.exhibitId = def.id;

    const ex = {
      id: def.id,
      zoneId: zone.id,
      zone: zone,
      def: def,
      root: root,
      model: model,
      parts: c.parts,
      custom: c.custom,
      info: info,
      plinthTop: H,
      explodeLift: info.explodeLift == null ? 0.18 : info.explodeLift,
      explodeDist: info.explodeDist == null ? 0.55 : info.explodeDist,
      pick: proxy,
      explode: 0,
      explodeTarget: 0,
      isHero: isHero,
      worldPos: new T.Vector3(pos.x, 0, pos.z),
      ry: pos.ry,
      view: {
        az: pos.ry - 0.22,
        el: info.el == null ? 0.15 : info.el,
        dist: PM.clamp(Math.max((info.height || 1.5) * 1.5, W * 1.25) + 1.15 + (info.extraDist || 0), 3.4, 6.8)
      },
      focusTarget: new T.Vector3(
        pos.x + Math.sin(pos.ry) * 0.05,
        H + Math.min(1.25, (info.height || 1.2) * 0.5),
        pos.z + Math.cos(pos.ry) * 0.05
      ),
      labelAnchor: new T.Vector3(pos.x, H + (info.labelY || info.height || 1.3) + 0.16, pos.z),
      walkSpot: new T.Vector3(
        pos.x + Math.sin(pos.ry) * (D / 2 + 2.95),
        H,
        pos.z + Math.cos(pos.ry) * (D / 2 + 2.95)
      ),
      walkYaw: pos.ry + Math.PI,
      turnPhase: PM.rand() * Math.PI * 2
    };
    // 월드 좌표 기준 픽 프록시 id 전파
    return ex;
  }

  PM.buildExhibits = function (scene, data, hall) {
    const list = [];
    data.zones.forEach((zdef, zi) => {
      const zl = hall.zones[zi];
      zdef.exhibits.forEach((def, ei) => {
        const isHero = ei === 0;
        const pos = isHero ? zl.hero : zl.flanks[ei - 1];
        const ex = buildOne(def, zdef, zl, isHero, pos, ei);
        scene.add(ex.root);
        list.push(ex);
      });
    });
    return list;
  };
})();
