/* ============================================================
   PAPALOG 3D GAME MUSEUM — 전시관 건축
   홀 · 조명 · 벽면 사인 · 바닥 연출 · 관람 동선
   ============================================================ */
(function () {
  'use strict';
  const PM = window.PM;
  const T = THREE;

  const HALL = {
    halfX: 44.75,
    halfZ: 12.6,
    height: 5.6,
    eye: 1.68,
    zoneSpan: 13.5,
    zoneXs: [-33.75, -20.25, -6.75, 6.75, 20.25, 33.75],
    zoneSides: [-1, 1, -1, 1, -1, 1]
  };
  PM.HALL = HALL;

  const spineZ = 8.35; // 전시물 중심 (벽 앞)
  const flankDx = 4.25;

  PM.zoneLayout = function (data) {
    return data.zones.map((z, i) => {
      const x = HALL.zoneXs[i];
      const side = HALL.zoneSides[i];
      const wallZ = side * (HALL.halfZ - 0.05);
      const baseRy = side === -1 ? 0 : Math.PI;
      const heroPos = { x: x, y: 0, z: side * spineZ };
      const flanks = [
        { x: x - flankDx, z: side * (spineZ + 0.55), ry: baseRy + 0.3 },
        { x: x + flankDx, z: side * (spineZ + 0.55), ry: baseRy - 0.3 }
      ];
      return {
        id: z.id,
        index: i,
        no: z.no,
        name: z.name,
        color: z.color,
        accent: z.accent,
        side,
        x,
        wallZ,
        baseRy,
        hero: { x: heroPos.x, y: 0, z: heroPos.z, ry: baseRy },
        flanks,
        center: new T.Vector3(x, 1.75, side * spineZ),
        view: {
          target: new T.Vector3(x, 1.42, side * (spineZ - 0.2)),
          az: baseRy,
          el: 0.19,
          dist: 8.6
        },
        standAt: { x: x, z: side * 2.9, yaw: baseRy + Math.PI }
      };
    });
  };

  /* 벽면 사인 텍스처 */
  function muralTexture(zone) {
    return PM.tex.make(
      1200,
      360,
      (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(7,8,12,0.0)');
        grad.addColorStop(0.5, hexA(zone.color, 0.05));
        grad.addColorStop(1, hexA(zone.color, 0.15));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // 미세 격자
        ctx.globalAlpha = 0.05;
        ctx.fillStyle = '#ffffff';
        for (let x = 0; x < w; x += 22) ctx.fillRect(x, 0, 1, h);
        ctx.globalAlpha = 1;

        // 좌측 액센트 바
        const bar = ctx.createLinearGradient(0, 0, 0, h);
        bar.addColorStop(0, hexA(zone.color, 0.1));
        bar.addColorStop(0.5, hexA(zone.color, 0.95));
        bar.addColorStop(1, hexA(zone.color, 0.1));
        ctx.fillStyle = bar;
        ctx.fillRect(0, 0, 5, h);

        // 큰 번호 (외곽선)
        ctx.font = '800 176px ' + PM.KFONT;
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = hexA(zone.accent, 0.22);
        ctx.textBaseline = 'top';
        ctx.strokeText(zone.no, 46, 44);

        // 이름
        ctx.font = '700 58px ' + PM.KFONT;
        ctx.fillStyle = '#efece4';
        ctx.fillText(zone.name, 232, 96);

        // 영문
        ctx.font = '500 21px ' + PM.KFONT;
        ctx.fillStyle = hexA(zone.accent, 0.78);
        drawTrack(ctx, zone.en, 234, 172, 7);

        // 태그
        ctx.font = '400 19px ' + PM.KFONT;
        ctx.fillStyle = 'rgba(226,232,244,0.5)';
        ctx.fillText(zone.tag, 234, 206);

        // 하단 라인 + 아카이브 표기
        ctx.fillStyle = hexA(zone.accent, 0.4);
        ctx.fillRect(234, 256, 210, 1);
        ctx.font = '500 15px ' + PM.KFONT;
        ctx.fillStyle = 'rgba(226,232,244,0.34)';
        drawTrack(ctx, 'PAPALOG ARCHIVE \u00b7 ZONE ' + zone.no, 234, 268, 3);
      },
      {}
    );
  }

  function drawTrack(ctx, text, x, y, track) {
    let cx = x;
    for (const ch of text) {
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + track;
    }
  }
  function hexA(hex, a) {
    const c = new T.Color(hex);
    return 'rgba(' + Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255) + ',' + a + ')';
  }

  function plaqueTexture(zone, exhibit, index) {
    return PM.tex.make(768, 320, (ctx, w, h) => {
      ctx.fillStyle = '#0e1016';
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, hexA(zone.color, 0.16));
      g.addColorStop(0.55, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = zone.color;
      ctx.fillRect(0, 0, 6, h);
      ctx.strokeStyle = 'rgba(212,180,122,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      ctx.textBaseline = 'top';
      ctx.font = '600 18px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(212,180,122,0.95)';
      drawTrack(ctx, 'ZONE ' + zone.no + ' / ' + String(index + 1).padStart(2, '0'), 34, 28, 3);

      ctx.font = '700 44px ' + PM.KFONT;
      ctx.fillStyle = '#f2efe6';
      ctx.fillText(exhibit.name, 34, 66);

      ctx.font = '500 24px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(212,210,226,0.62)';
      ctx.fillText(exhibit.tag, 34, 132);

      ctx.fillStyle = hexA(zone.accent, 0.5);
      ctx.fillRect(34, 196, 150, 2);
      ctx.font = '400 19px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(200,208,226,0.42)';
      ctx.fillText('PAPALOG \u00b7 3D ARCHIVE', 34, 214);
    });
  }

  function entryWallTexture() {
    return PM.tex.make(1600, 760, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#0a0c12');
      g.addColorStop(0.6, '#0d1018');
      g.addColorStop(1, '#141827');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // 별가루
      for (let i = 0; i < 220; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 1.6 + 0.3;
        ctx.fillStyle = 'rgba(200,220,255,' + (0.06 + Math.random() * 0.3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 로고 마크
      ctx.strokeStyle = 'rgba(212,180,122,0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(196, 250, 78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(196, 250, 54, 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(212,180,122,0.9)';
      ctx.beginPath();
      ctx.arc(196, 250, 16, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(196 + Math.cos(a) * 96, 250 + Math.sin(a) * 96, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textBaseline = 'top';
      ctx.font = '600 28px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(212,180,122,0.95)';
      drawTrack(ctx, 'PAPALOG · HWANI GALLERY', 330, 150, 6);
      ctx.font = '800 92px ' + PM.KFONT;
      ctx.fillStyle = '#f7f4ec';
      ctx.fillText('게임·캐릭터', 330, 200);
      ctx.fillText('아카이브', 330, 300);
      ctx.font = '400 30px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(214,222,238,0.72)';
      drawTrack(ctx, '3D GAME & CHARACTER MUSEUM · 2026', 332, 424, 3);
      ctx.fillStyle = 'rgba(212,180,122,0.7)';
      ctx.fillRect(332, 486, 420, 2);
      ctx.font = '400 26px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(200,210,228,0.55)';
      ctx.fillText('여섯 개의 게임과 하나의 집 · 여섯 개의 전시 존 · 18점의 전시물', 332, 512);
      ctx.fillText('기획 · 개발 · 아트  정환', 332, 556);
    });
  }

  function endWallTexture() {
    return PM.tex.make(1200, 640, (ctx, w, h) => {
      ctx.fillStyle = '#0a0c11';
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.6);
      g.addColorStop(0, 'rgba(150,175,255,0.16)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = '700 76px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(244,242,235,0.92)';
      ctx.fillText('ARCHIVE 2026', w / 2, 190);
      ctx.font = '400 28px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(190,202,224,0.6)';
      drawTrackCenter(ctx, 'MADE WITH THREE.JS · PAPALOG27', w / 2, 300, 6);
      ctx.font = '400 24px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(170,182,206,0.45)';
      ctx.fillText('전시물의 모든 수치는 공개 빌드와 개발 기록을 따랐습니다', w / 2, 372);
      ctx.textAlign = 'left';
    });
  }
  function drawTrackCenter(ctx, text, cx, y, track) {
    let width = 0;
    for (const ch of text) width += ctx.measureText(ch).width + track;
    width -= track;
    drawTrack(ctx, text, cx - width / 2, y, track);
  }

  function guideTexture() {
    return PM.tex.make(900, 640, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(8,10,14,0.96)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(212,180,122,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.textBaseline = 'top';
      ctx.font = '600 24px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(212,180,122,0.95)';
      drawTrack(ctx, '관람 안내 · VISITOR GUIDE', 48, 40, 4);
      ctx.fillStyle = 'rgba(240,244,252,0.92)';
      ctx.font = '500 30px ' + PM.KFONT;
      ctx.fillText('전시물을 누르면 확대됩니다', 48, 96);
      const rows = [
        ['G', '1인칭 걷기 (WASD · 드래그 시선)'],
        ['M', '존 이동 메뉴'],
        ['X', '전시물 분해'],
        ['C', '촬영 모드'],
        ['F', '전체화면'],
        ['1–6', '존 바로 가기 · 0 로비']
      ];
      ctx.font = '500 26px ' + PM.KFONT;
      rows.forEach((r, i) => {
        const y = 168 + i * 62;
        ctx.fillStyle = 'rgba(160,190,255,0.16)';
        ctx.fillRect(48, y, 70, 40);
        ctx.fillStyle = 'rgba(200,220,255,0.95)';
        ctx.fillText(r[0], 64, y + 7);
        ctx.fillStyle = 'rgba(222,228,240,0.78)';
        ctx.fillText(r[1], 138, y + 7);
      });
      ctx.font = '400 22px ' + PM.KFONT;
      ctx.fillStyle = 'rgba(170,182,206,0.5)';
      ctx.fillText('모바일: 왼쪽 조이스틱으로 걷고, 화면을 드래그해 둘러봅니다.', 48, 560);
    });
  }

  /* ── 건축 ─────────────────────────────────────────── */
  PM.buildHall = function (scene, data) {
    const zones = PM.zoneLayout(data);
    const root = new T.Group();
    root.name = 'hall';
    scene.add(root);

    const walls = [];
    const floors = [];
    const insets = [];
    const stones = [];
    const darkStones = [];
    const brass = [];
    const leds = [];
    const ledSofts = [];
    const colliders = [];

    const B = (list, w, h, d, x, y, z, rx, ry, rz) =>
      list.push({ geo: PM.boxGeo(w, h, d), x: x, y: y, z: z, rx: rx || 0, ry: ry || 0, rz: rz || 0 });
    const C = (list, rt, rb, hh, x, y, z, seg, rx) =>
      list.push({ geo: new T.CylinderGeometry(rt, rb, hh, seg || 20), x: x, y: y, z: z, rx: rx || 0 });

    /* 바닥 */
    B(floors, HALL.halfX * 2 + 0.6, 0.5, HALL.halfZ * 2 + 0.6, 0, -0.26, 0);
    B(darkStones, HALL.halfX * 2 - 4, 0.02, 4.2, 0, 0.006, 0); // 중앙 러너
    B(brass, HALL.halfX * 2 - 4, 0.014, 0.07, 0, 0.015, 2.14);
    B(brass, HALL.halfX * 2 - 4, 0.014, 0.07, 0, 0.015, -2.14);
    B(brass, HALL.halfX * 2 - 4, 0.014, 0.05, 0, 0.015, 2.02);
    B(brass, HALL.halfX * 2 - 4, 0.014, 0.05, 0, 0.015, -2.02);

    // 존 바닥 인셋
    zones.forEach((z) => {
      B(insets, HALL.zoneSpan - 0.7, 0.015, 9.2, z.x, 0.008, z.side * 7.6);
      B(brass, HALL.zoneSpan - 0.7, 0.01, 0.05, z.x, 0.017, z.side * 3.02);
      // 존 액센트 바닥 스트립: 동선에서 존 경계가 읽히게
      const strip = new T.Mesh(
        new T.BoxGeometry(HALL.zoneSpan - 1.4, 0.012, 0.09),
        new T.MeshBasicMaterial({ color: new T.Color(z.color), toneMapped: false, transparent: true, opacity: 0.55 })
      );
      strip.position.set(z.x, 0.02, z.side * 3.35);
      root.add(strip);
      // 히어로 전시물 황동 링
      const ring = new T.Mesh(new T.TorusGeometry(2.55, 0.022, 8, 72), PM.M.brassDim);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(z.x, 0.025, z.side * spineZ);
      root.add(ring);
    });

    /* 벽 */
    const wallH = HALL.height;
    B(walls, HALL.halfX * 2 + 0.8, wallH, 0.4, 0, wallH / 2, -HALL.halfZ - 0.2);
    B(walls, HALL.halfX * 2 + 0.8, wallH, 0.4, 0, wallH / 2, HALL.halfZ + 0.2);
    B(walls, 0.4, wallH, HALL.halfZ * 2 + 0.8, -HALL.halfX - 0.2, wallH / 2, 0);
    B(walls, 0.4, wallH, HALL.halfZ * 2 + 0.8, HALL.halfX + 0.2, wallH / 2, 0);

    // 하단 스커트 + 황동 라인
    [-1, 1].forEach((s) => {
      B(darkStones, HALL.halfX * 2, 0.36, 0.1, 0, 0.18, s * (HALL.halfZ - 0.05));
      B(brass, HALL.halfX * 2, 0.025, 0.12, 0, 0.375, s * (HALL.halfZ - 0.04));
    });

    // 벽 수직 핀
    for (let x = -HALL.halfX + 2; x <= HALL.halfX - 2; x += 2.7) {
      [-1, 1].forEach((s) => {
        B(stones, 0.16, wallH - 0.9, 0.28, x, wallH / 2 - 0.1, s * (HALL.halfZ - 0.06));
      });
    }

    /* 천장 */
    B(walls, HALL.halfX * 2 + 0.8, 0.4, HALL.halfZ * 2 + 0.8, 0, HALL.height + 0.2, 0);
    for (let x = -HALL.halfX + 2; x <= HALL.halfX - 2; x += 2.1) {
      B(darkStones, 0.09, 0.26, HALL.halfZ * 2 - 0.4, x, HALL.height - 0.13, 0);
    }
    B(brass, HALL.halfX * 2 - 2, 0.05, 0.09, 0, HALL.height - 0.28, 0);

    // 코브 조명
    [-1, 1].forEach((s) => {
      B(ledSofts, HALL.halfX * 2 - 8, 0.06, 0.16, 0, HALL.height - 0.62, s * (HALL.halfZ - 1.1));
    });
    // 중앙 라이트 바
    for (let x = -35; x <= 35; x += 10) {
      B(leds, 2.6, 0.05, 0.34, x, HALL.height - 0.55, 0);
      B(brass, 2.9, 0.04, 0.42, x, HALL.height - 0.52, 0);
    }

    /* 벽면 사인 */
    zones.forEach((z) => {
      // 니치(벽감) — 벽에서 살짝 들어간 패널
      const niche = new T.Group();
      PM.box(niche, 12.3, 3.55, 0.06, PM.M.stoneDark, 0, 0, 0);
      PM.box(niche, 12.5, 0.05, 0.14, PM.M.brassDim, 0, 1.79, 0.04);
      PM.box(niche, 12.5, 0.05, 0.14, PM.M.brassDim, 0, -1.79, 0.04);
      PM.box(niche, 0.05, 3.6, 0.14, PM.M.brassDim, -6.22, 0, 0.04);
      PM.box(niche, 0.05, 3.6, 0.14, PM.M.brassDim, 6.22, 0, 0.04);
      // 하단 간접 조명
      PM.box(niche, 12.2, 0.025, 0.06, new T.MeshBasicMaterial({ color: new T.Color(z.color), toneMapped: false }), 0, -1.74, 0.06);
      niche.position.set(z.x, 2.72, z.side * (HALL.halfZ - 0.02));
      niche.rotation.y = z.side === -1 ? 0 : Math.PI;
      root.add(niche);

      const tex = muralTexture(data.zones[z.index]);
      const mat = new T.MeshStandardMaterial({
        map: tex,
        roughness: 0.8,
        metalness: 0.12,
        transparent: true,
        opacity: 0.96,
        emissive: new T.Color(z.color),
        emissiveMap: tex,
        emissiveIntensity: 0.17
      });
      const m = new T.Mesh(new T.PlaneGeometry(10.8, 2.85), mat);
      m.position.set(z.x, 2.82, z.side * (HALL.halfZ - 0.06));
      m.rotation.y = z.side === -1 ? 0 : Math.PI;
      root.add(m);
    });

    /* 존별 스포트 레일 · 하우징 */
    zones.forEach((z) => {
      const railZ = z.side * (spineZ + 0.2);
      B(darkStones, HALL.zoneSpan - 1.2, 0.1, 0.16, z.x, HALL.height - 0.95, railZ);
      for (let i = -1; i <= 1; i++) {
        const hx = z.x + i * 4.15;
        C(stones, 0.13, 0.16, 0.3, hx, HALL.height - 1.15, railZ, 16);
        const lens = new T.Mesh(new T.CircleGeometry(0.12, 16), PM.M.ledWarm);
        lens.rotation.x = Math.PI / 2 - 0.18;
        lens.position.set(hx, HALL.height - 1.31, railZ);
        root.add(lens);
        const glow = PM.glowSprite(0xffe2b8, 1.1, 0.42);
        glow.position.set(hx, HALL.height - 1.35, railZ);
        root.add(glow);
      }
    });

    /* 빛 기둥(볼류메트릭 콘) */
    zones.forEach((z) => {
      const cone = new T.Mesh(
        new T.ConeGeometry(2.5, 3.9, 28, 1, true),
        new T.MeshBasicMaterial({
          color: 0xffedd6,
          transparent: true,
          opacity: 0.062,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          depthWrite: false,
          toneMapped: false
        })
      );
      cone.position.set(z.x, HALL.height - 1.25 - 1.95, z.side * spineZ);
      root.add(cone);
      // 바닥 라이트 풀 (히어로 + 양쪽 플랭크)
      const pool = PM.lightPool(3.8, z.color, 0.17);
      pool.position.set(z.x, 0.02, z.side * spineZ);
      root.add(pool);
      [-flankDx, flankDx].forEach((dx) => {
        const fp = PM.lightPool(2.3, z.color, 0.11);
        fp.position.set(z.x + dx, 0.02, z.side * (spineZ + 0.55));
        root.add(fp);
        // 플랭크 빛 기둥
        const fc = new T.Mesh(
          new T.ConeGeometry(1.7, 3.9, 24, 1, true),
          new T.MeshBasicMaterial({
            color: 0xffedd6,
            transparent: true,
            opacity: 0.044,
            side: T.DoubleSide,
            blending: T.AdditiveBlending,
            depthWrite: false,
            toneMapped: false
          })
        );
        fc.position.set(z.x + dx, HALL.height - 1.25 - 1.95, z.side * (spineZ + 0.55));
        root.add(fc);
      });
    });

    /* 중앙 벤치 */
    [-27, 0, 27].forEach((x) => {
      const bench = new T.Group();
      bench.position.set(x, 0, 0);
      PM.round(bench, 2.9, 0.16, 0.62, 0.06, PM.M.fabric, 0, 0.46, 0);
      PM.box(bench, 2.9, 0.05, 0.62, PM.M.brassDim, 0, 0.37, 0);
      [-1.15, 1.15].forEach((dx) => {
        PM.box(bench, 0.08, 0.38, 0.5, PM.M.brassDim, dx, 0.18, 0);
      });
      root.add(bench);
      colliders.push({ x1: x - 1.6, x2: x + 1.6, z1: -0.45, z2: 0.45, h: 0.5 });
    });

    /* 입구 벽 · 출구 벽 */
    const entryMat = new T.MeshStandardMaterial({
      map: entryWallTexture(),
      roughness: 0.75,
      metalness: 0.12,
      emissive: new T.Color(0x1e2a42),
      emissiveIntensity: 0.34
    });
    const entryPlane = new T.Mesh(new T.PlaneGeometry(9.8, 4.66), entryMat);
    entryPlane.position.set(-HALL.halfX + 0.01, 2.6, -1.2);
    entryPlane.rotation.y = Math.PI / 2;
    root.add(entryPlane);

    const endMat = new T.MeshStandardMaterial({
      map: endWallTexture(),
      roughness: 0.8,
      metalness: 0.1,
      emissive: new T.Color(0x2a3450),
      emissiveIntensity: 0.3
    });
    const endPlane = new T.Mesh(new T.PlaneGeometry(10.4, 5.4), endMat);
    endPlane.position.set(HALL.halfX - 0.01, 2.75, 0);
    endPlane.rotation.y = -Math.PI / 2;
    root.add(endPlane);

    /* 관람 안내 패널 (입구 오른쪽) */
    const guideMat = new T.MeshStandardMaterial({
      map: guideTexture(),
      roughness: 0.72,
      metalness: 0.1,
      emissive: new T.Color(0x1b2334),
      emissiveIntensity: 0.4
    });
    const guide = new T.Mesh(new T.PlaneGeometry(2.1, 1.49), guideMat);
    guide.position.set(-HALL.halfX + 2.6, 1.75, 4.4);
    guide.rotation.y = Math.PI / 2 - 0.32;
    root.add(guide);
    PM.box(root, 0.08, 2.6, 0.08, PM.M.brassDim, -HALL.halfX + 2.68, 1.3, 4.62);
    PM.box(root, 0.5, 0.05, 0.5, PM.M.brassDim, -HALL.halfX + 2.66, 0.02, 4.6);
    colliders.push({ x1: -HALL.halfX + 2.35, x2: -HALL.halfX + 3.0, z1: 4.1, z2: 5.1, h: 2.6 });

    /* 입구 게이트 프레임 */
    const gate = new T.Group();
    gate.position.set(-HALL.halfX + 0.55, 0, 0);
    PM.box(gate, 0.1, 3.4, 0.1, PM.M.brass, 0, 1.7, -2.6);
    PM.box(gate, 0.1, 3.4, 0.1, PM.M.brass, 0, 1.7, 2.6);
    PM.box(gate, 0.1, 0.1, 5.3, PM.M.brass, 0, 3.4, 0);
    const gateGlow = PM.plane(gate, 0.02, 3.2, PM.M.ledSoft, 0.02, 1.7, -2.52, 0, Math.PI/2, 0);
    gateGlow.material = PM.M.ledSoft;
    root.add(gate);

    /* 입구 바닥 인레이: 별 문양 */
    const starTex = PM.tex.make(512, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.translate(w / 2, h / 2);
      ctx.strokeStyle = 'rgba(212,180,122,0.85)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI * 2) / 5;
        const x = Math.cos(a) * 190;
        const y = Math.sin(a) * 190;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 210, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(212,180,122,0.35)';
      ctx.stroke();
    });
    const star = new T.Mesh(
      new T.PlaneGeometry(4.4, 4.4),
      new T.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, toneMapped: false })
    );
    star.rotation.x = -Math.PI / 2;
    star.position.set(-HALL.halfX + 3.2, 0.02, 0);
    root.add(star);

    /* 병합 */
    root.add(PM.merge(floors, PM.M.floor, 'floors'));
    root.add(PM.merge(insets, PM.M.floorInset, 'floorinsets'));
    root.add(PM.merge(walls, PM.M.wall, 'walls'));
    root.add(PM.merge(stones, PM.M.stone, 'stones'));
    root.add(PM.merge(darkStones, PM.M.stoneDark, 'darkstones'));
    root.add(PM.merge(brass, PM.M.brass, 'brass'));
    root.add(PM.merge(leds, PM.M.led, 'leds'));
    root.add(PM.merge(ledSofts, PM.M.ledSoft, 'ledsofts'));

    /* 벽 충돌 */
    colliders.push({ x1: -HALL.halfX, x2: HALL.halfX, z1: HALL.halfZ - 1.2, z2: HALL.halfZ, h: 6 });
    colliders.push({ x1: -HALL.halfX, x2: HALL.halfX, z1: -HALL.halfZ, z2: -HALL.halfZ + 1.2, h: 6 });
    colliders.push({ x1: -HALL.halfX, x2: -HALL.halfX + 1.6, z1: -HALL.halfZ, z2: HALL.halfZ, h: 6 });
    colliders.push({ x1: HALL.halfX - 1.6, x2: HALL.halfX, z1: -HALL.halfZ, z2: HALL.halfZ, h: 6 });

    /* 먼지 */
    const dustCount = 360;
    const dustGeo = new T.BufferGeometry();
    const pos = new Float32Array(dustCount * 3);
    const seeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      pos[i * 3] = PM.range(-HALL.halfX + 2, HALL.halfX - 2);
      pos[i * 3 + 1] = PM.range(0.2, HALL.height - 0.6);
      pos[i * 3 + 2] = PM.range(-HALL.halfZ + 2, HALL.halfZ - 2);
      seeds[i] = PM.rand() * Math.PI * 2;
    }
    dustGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const dust = new T.Points(
      dustGeo,
      new T.PointsMaterial({
        color: 0xc8d6ff,
        size: 0.042,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: T.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false
      })
    );
    scene.add(dust);

    /* 조명 */
    const hemi = new T.HemisphereLight(0x8ba3d4, 0x141018, 0.36);
    scene.add(hemi);
    const fill = new T.DirectionalLight(0xbfd0ff, 0.23);
    fill.position.set(10, 14, 20);
    scene.add(fill);
    // 입구 로비 조명
    [-1, 1].forEach(function (s) {
      const lobbyLight = new T.PointLight(0xffe9c8, 0.4, 12, 2);
      lobbyLight.position.set(-HALL.halfX + 4.5, 4.2, s * 3.4);
      scene.add(lobbyLight);
    });

    const spots = [];
    zones.forEach((z) => {
      const sp = new T.SpotLight(0xfff0dc, 0.95, 28, 0.48, 0.62, 1.15);
      sp.position.set(z.x, HALL.height - 1.0, z.side * (spineZ + 0.25));
      sp.target.position.set(z.x, 1.1, z.side * spineZ);
      // 그림자는 활성 존 스포트만 켠다 (museum-app updateZoneUI) — 비용은 1024 한 장
      sp.shadow.mapSize.set(1024, 1024);
      sp.shadow.camera.near = 1;
      sp.shadow.camera.far = 16;
      sp.shadow.bias = -0.0004;
      sp.shadow.normalBias = 0.02;
      scene.add(sp);
      scene.add(sp.target);
      spots.push(sp);

      const wash = new T.PointLight(new T.Color(z.color), 0.72, 12, 2);
      wash.position.set(z.x, 3.1, z.side * (HALL.halfZ - 2.2));
      scene.add(wash);
    });

    return { root: root, zones: zones, colliders: colliders, dust: dust, spots: spots, hemi: hemi };
  };

  PM.muralTexture = muralTexture;
  PM.plaqueTexture = plaqueTexture;
  PM.hexA = hexA;
})();
