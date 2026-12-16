/* ============================================================
   PAPALOG 3D GAME MUSEUM — 관람 엔진
   카메라 · 1인칭 걷기 · 포커스/분해 · 미니맵 · 촬영 · UI
   ============================================================ */
(function () {
  'use strict';
  const D = window.PAPALOG_MUSEUM_DATA;
  const PM = window.PM;
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const canvas = $('gl');
  const HALL = PM.HALL;
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 렌더러 ─────────────────────────────────────── */
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
  } catch (err) {
    $('loaderStep').textContent = '이 브라우저에서는 3D 전시관을 열 수 없습니다 (WebGL 필요)';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  scene.background = new T.Color(0x05060a);
  scene.fog = new T.FogExp2(0x05060a, 0.0082);
  scene.environment = PM.buildEnvironment(renderer);

  const camera = new T.PerspectiveCamera(46, 1, 0.05, 170);
  camera.rotation.order = 'YXZ';

  /* ── 전시관 · 전시물 ───────────────────────────── */
  const hall = PM.buildHall(scene, D);
  const exhibits = PM.buildExhibits(scene, D, hall);
  // 실그림자 플래그: 불투명 메시만 던지고 받는다. 유리·발광·블롭 그림자·픽 프록시는 제외.
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.isPick) return;
    const m = o.material;
    if (!m || Array.isArray(m) || m.transparent || m.isMeshBasicMaterial || m.visible === false) return;
    o.castShadow = o.name !== 'floors' && o.name !== 'floorinsets';
    o.receiveShadow = true;
  });
  const proxies = exhibits.map((e) => e.pick);
  const zoneIndexOf = (id) => D.zones.findIndex((z) => z.id === id);

  /* ── 상태 ───────────────────────────────────────── */
  const S = {
    mode: 'orbit',
    zone: 0,
    focused: null,
    photo: false,
    orbit: { target: new T.Vector3(), az: 0, el: 0.26, dist: 12 },
    goal: { target: new T.Vector3(), az: 0, el: 0.26, dist: 10.2 },
    walk: { pos: new T.Vector3(), yaw: 0, pitch: 0, bob: 0, joy: { x: 0, y: 0 }, walkMove: 0 },
    keys: {},
    pointer: { down: false, id: null, lastX: 0, lastY: 0, moved: 0, startX: 0, startY: 0, t: 0, pinch: 0, pinchDist: 0 },
    intro: true,
    lobby: false,
    fps: 60,
    hudTimer: 0,
    prof: { render: 0, ui: 0 },
    time: 0,
    labelTick: 0,
    cut: 0,
    hover: null,
    quality: { ratio: Math.min(window.devicePixelRatio || 1, 2), low: 0, high: 0, shadowOff: false }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const introViews = {
    target: new T.Vector3(-44.45, 2.55, -1.2),
    az: 1.57,
    el: 0.09,
    dist: 8.0
  };

  /* ── 라벨 ───────────────────────────────────────── */
  const labelWrap = $('labels');
  const labels = exhibits.map((ex) => {
    const el = document.createElement('div');
    el.className = 'label';
    el.style.setProperty('--lz', ex.zone.color);
    el.dataset.id = ex.id;
    el.innerHTML = '<i></i><span>' + ex.def.name + '</span>';
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      focusExhibit(ex);
    });
    labelWrap.appendChild(el);
    return { ex: ex, el: el, visible: false, x: 0, y: 0 };
  });

  /* ── UI 레퍼런스 ────────────────────────────────── */
  const ui = {
    zones: $('zoneNav'),
    zoneNo: $('zoneNo'),
    zoneName: $('zoneName'),
    zoneTag: $('zoneTag'),
    zoneSummary: $('zoneSummary'),
    zoneLink: $('zoneLink'),
    walkBtn: $('walkBtn'),
    menuBtn: $('menuBtn'),
    photoBtn: $('photoBtn'),
    fsBtn: $('fsBtn'),
    helpBtn: $('helpBtn'),
    panel: $('panel'),
    pZone: $('pZone'),
    pName: $('pName'),
    pTag: $('pTag'),
    pDesc: $('pDesc'),
    pSpecs: $('pSpecs'),
    pHistory: $('pHistory'),
    pLinks: $('pLinks'),
    splitRange: $('splitRange'),
    splitVal: $('splitVal'),
    splitBtn: $('splitBtn'),
    splitHint: $('splitHint'),
    panelClose: $('panelClose'),
    panelToggle: $('panelToggle'),
    panelToggleText: $('panelToggleText'),
    overlay: $('overlay'),
    overlayGrid: $('overlayGrid'),
    overlayClose: $('overlayClose'),
    helpOverlay: $('helpOverlay'),
    helpClose: $('helpClose'),
    mapCanvas: $('mapCanvas'),
    modeText: $('modeText'),
    perfText: $('perfText'),
    photoUi: $('photoUi'),
    photoName: $('photoName'),
    photoMeta: $('photoMeta'),
    shutterBtn: $('shutterBtn'),
    photoExit: $('photoExit'),
    walkExit: $('walkExit'),
    joy: $('joy'),
    joyBase: $('joyBase'),
    joyKnob: $('joyKnob'),
    toast: $('toast'),
    loader: $('loader'),
    loaderBar: $('loaderBar'),
    loaderStep: $('loaderStep')
  };

  /* ── 존 ─────────────────────────────────────────── */
  function updateZoneUI() {
    const zdef = D.zones[S.zone];
    const zl = hall.zones[S.zone];
    app.style.setProperty('--zone', zdef.color);
    app.style.setProperty('--zone-soft', PM.hexA(zdef.color, 0.16));
    app.dataset.zone = String(S.zone);
    ui.zoneNo.textContent = zdef.no;
    ui.zoneName.textContent = zdef.name;
    ui.zoneTag.textContent = zdef.tag;
    ui.zoneSummary.textContent = zdef.summary;
    ui.zoneLink.href = zdef.link;
    ui.zoneLink.innerHTML = zdef.linkLabel + ' <span aria-hidden="true">↗</span>';
    Array.prototype.forEach.call(ui.zones.children, (btn, i) => {
      btn.classList.toggle('is-on', i === S.zone);
      btn.setAttribute('aria-current', i === S.zone ? 'true' : 'false');
    });
    // 해당 존 조명만 강조
    hall.spots.forEach((sp, i) => {
      sp.intensity = i === S.zone ? 1.95 : 1.18;
      sp.castShadow = i === S.zone && !S.quality.shadowOff;
    });
    void zl;
  }

  function setZone(i, opts) {
    opts = opts || {};
    i = clamp(i | 0, 0, D.zones.length - 1);
    const changed = i !== S.zone;
    S.zone = i;
    if (S.focused) closeFocus({ silent: true });
    updateZoneUI();
    const zl = hall.zones[S.zone];
    S.lobby = false;
    S.goal.target.copy(zl.view.target);
    S.goal.az = nearestAngle(S.orbit.az, zl.view.az);
    S.goal.el = zl.view.el;
    refreshGoalDist();
    if (opts.instant) {
      S.orbit.target.copy(S.goal.target);
      S.orbit.az = S.goal.az;
      S.orbit.el = S.goal.el;
      S.orbit.dist = S.goal.dist;
    }
    if (S.mode === 'walk') placeInZone();
    if (changed && !opts.silent) toast(D.zones[S.zone].name + '으로 이동');
    updateLabels(true);
  }

  function goLobby(opts) {
    opts = opts || {};
    if (S.focused) closeFocus({ silent: true });
    S.lobby = true;
    S.goal.target.copy(introViews.target);
    S.goal.az = nearestAngle(S.orbit.az, introViews.az);
    S.goal.el = introViews.el;
    refreshGoalDist();
    if (S.mode === 'walk') {
      S.walk.pos.set(-HALL.halfX + 4.8, HALL.eye, 0);
      S.walk.yaw = -Math.PI / 2;
    }
    if (!opts.silent) toast('로비 · 전시관 입구');
  }

  function panelFactor() {
    return 1;
  }

  function refreshGoalDist() {
    const f = fitFactor() * panelFactor();
    const portrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.75;
    if (S.focused) {
      S.goal.dist = (S.focused.view.dist + S.focused.explodeDist * S.focused.explode) * f * (portrait ? 1.28 : 1);
    } else if (S.mode === 'orbit') {
      S.goal.dist = (S.lobby ? introViews.dist : hall.zones[S.zone].view.dist) * f;
    }
  }

  function fitFactor() {
    const a = window.innerWidth / Math.max(1, window.innerHeight);
    return a < 0.75 ? 1.5 : a < 1 ? 1.24 : 1;
  }

  function nearestAngle(from, to) {
    return to + Math.PI * 2 * Math.round((from - to) / (Math.PI * 2));
  }

  /* ── 포커스 ─────────────────────────────────────── */
  function focusExhibit(ex, opts) {
    if (!ex) return false;
    opts = opts || {};
    const zi = zoneIndexOf(ex.zoneId);
    if (zi !== S.zone) {
      S.zone = zi;
      updateZoneUI();
    }
    if (S.mode === 'walk' && !opts.keepWalk) setWalk(false, { silent: true });
    S.focused = ex;
    const camDist = camera.position.distanceTo(ex.focusTarget);
    S.goal.target.copy(ex.focusTarget);
    S.goal.target.y += ex.explodeLift * ex.explode;
    S.goal.az = nearestAngle(S.orbit.az, ex.view.az);
    S.goal.el = ex.view.el;
    refreshGoalDist();
    if (camDist > 21 || opts.instant) {
      S.orbit.target.copy(S.goal.target);
      S.orbit.az = S.goal.az;
      S.orbit.el = S.goal.el;
      S.orbit.dist = S.goal.dist;
      cutFlash();
    }
    openPanel(ex);
    updateLabels(true);
    return true;
  }

  function closeFocus(opts) {
    opts = opts || {};
    S.focused = null;
    closePanel();
    const zl = hall.zones[S.zone];
    S.goal.target.copy(zl.view.target);
    S.goal.az = nearestAngle(S.orbit.az, zl.view.az);
    S.goal.el = zl.view.el;
    refreshGoalDist();
    if (!opts.silent) updateLabels(true);
  }

  function cutFlash() {
    S.cut = 1;
  }

  /* ── 패널 ───────────────────────────────────────── */
  function updateViewOffset() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const open = ui.panel.classList.contains('is-open') && !S.photo;
    if (open && w > 820) {
      camera.setViewOffset(w, h, ui.panel.classList.contains('is-collapsed') ? 178 : 196, 0, w, h);
    } else if (open) {
      // 모바일 하단 시트: 확대 없이 시야만 위로 올려 전시물을 시트 위에 둔다
      camera.setViewOffset(w, h, 0, Math.round(h * (ui.panel.classList.contains('is-collapsed') ? 0.035 : 0.14)), w, h);
    } else {
      camera.clearViewOffset();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  function setPanelCollapsed(collapsed) {
    ui.panel.classList.toggle('is-collapsed', !!collapsed);
    if (ui.panelToggle) ui.panelToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    if (ui.panelToggleText) ui.panelToggleText.textContent = collapsed ? '자세히' : '접기';
    updateViewOffset();
  }
  function openPanel(ex) {
    const zdef = D.zones[zoneIndexOf(ex.zoneId)];
    const def = ex.def;
    ui.pZone.textContent = zdef.no + ' · ' + zdef.name;
    ui.pName.textContent = def.name;
    ui.pTag.textContent = def.tag;
    ui.pDesc.textContent = def.desc;
    ui.splitHint.textContent = def.explodeHint || '';
    ui.splitVal.textContent = Math.round(ex.explode * 100) + '%';
    ui.splitRange.value = String(Math.round(ex.explode * 100));
    ui.splitRange.style.setProperty('--fill', Math.round(ex.explode * 100) + '%');
    ui.splitBtn.textContent = ex.explodeTarget > 0.5 ? '복원' : def.explodeLabel || '분해';
    ui.splitBtn.setAttribute('aria-pressed', ex.explodeTarget > 0.5 ? 'true' : 'false');

    ui.pSpecs.innerHTML = def.specs
      .map((s) => '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>')
      .join('');
    ui.pHistory.innerHTML = def.history.map((h) => '<li><b>' + esc(h[0]) + '</b>' + esc(h[1]) + '</li>').join('');

    let links = '<a class="play" href="' + esc(def.link || zdef.link) + '" target="_blank" rel="noopener">' + esc(zdef.linkLabel) + ' <span aria-hidden="true">↗</span></a>';
    if (zdef.altLink) {
      links += '<a class="play alt" href="' + esc(zdef.altLink.href) + '" target="_blank" rel="noopener">' + esc(zdef.altLink.label) + ' <span aria-hidden="true">↗</span></a>';
    }
    ui.pLinks.innerHTML = links;
    ui.panel.classList.add('is-open');
    ui.panel.setAttribute('aria-hidden', 'false');
    ui.panel.querySelector('.panel-inner').scrollTop = 0;
    setPanelCollapsed(window.innerWidth <= 820);
    refreshGoalDist();
    ui.photoName.textContent = def.name;
    ui.photoMeta.textContent = zdef.no + ' · ' + zdef.en + ' · 2026';
  }
  function closePanel() {
    ui.panel.classList.remove('is-open');
    ui.panel.setAttribute('aria-hidden', 'true');
    updateViewOffset();
    refreshGoalDist();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 분해 ───────────────────────────────────────── */
  function setExplode(ex, v) {
    if (!ex) return;
    ex.explodeTarget = clamp(v, 0, 1);
    if (S.focused === ex && S.mode === 'orbit') {
      S.goal.target.y = ex.focusTarget.y + ex.explodeLift * ex.explodeTarget;
      refreshGoalDist();
    }
    if (S.focused === ex) {
      ui.splitRange.value = String(Math.round(ex.explodeTarget * 100));
      ui.splitRange.style.setProperty('--fill', Math.round(ex.explodeTarget * 100) + '%');
      ui.splitVal.textContent = Math.round(ex.explodeTarget * 100) + '%';
      ui.splitBtn.textContent = ex.explodeTarget > 0.5 ? '복원' : (ex.def.explodeLabel || '분해');
      ui.splitBtn.setAttribute('aria-pressed', ex.explodeTarget > 0.5 ? 'true' : 'false');
    }
  }
  function toggleExplode() {
    let ex = S.focused;
    if (!ex) ex = nearestExhibit();
    if (!ex) return;
    const on = ex.explodeTarget > 0.5;
    setExplode(ex, on ? 0 : 1);
    if (!S.focused) {
      focusExhibit(ex);
      setExplode(ex, on ? 0 : 1);
    }
    toast((on ? '복원 · ' : (ex.def.explodeLabel || '분해') + ' · ') + ex.def.name);
  }

  function updateExhibits(dt, t) {
    exhibits.forEach((ex) => {
      const diff = ex.explodeTarget - ex.explode;
      if (Math.abs(diff) > 0.0005) ex.explode += diff * (1 - Math.exp(-9 * dt));
      else ex.explode = ex.explodeTarget;
      const e = ex.explode;
      if (e > 0.0005 || ex._wasExploded) {
        for (let i = 0; i < ex.parts.length; i++) {
          const p = ex.parts[i];
          const raw = clamp((e - p.delay) / Math.max(0.001, 1 - p.delay), 0, 1);
          const pe = PM.smooth(raw);
          p.cur.copy(p.base).addScaledVector(p.dir, p.amt * pe);
          p.node.position.copy(p.cur);
          if (p.rot) {
            p.node.rotation.set(
              p.baseRot.x + p.rot.x * pe,
              p.baseRot.y + p.rot.y * pe,
              p.baseRot.z + p.rot.z * pe
            );
          }
          if (p.fn) p.fn(pe, t);
        }
        ex._wasExploded = e > 0.0005;
      }
      if (ex.custom) ex.custom(e, t);
      // 히어로 전시물 살짝 회전
      if (ex.info.turn) {
        ex.model.rotation.y = Math.sin(t * 0.25 + ex.turnPhase) * ex.info.turn;
      }
      // 라벨/포커스 강조
      if (S.focused === ex) {
        const targetScale = 1;
        ex.root.scale.lerp(new T.Vector3(targetScale, targetScale, targetScale), 0.2);
      } else {
        ex.root.scale.lerp(new T.Vector3(1, 1, 1), 0.15);
      }
    });
  }

  /* ── 걷기 ───────────────────────────────────────── */
  function placeInZone() {
    const zl = hall.zones[S.zone];
    S.walk.pos.set(zl.standAt.x, HALL.eye, zl.standAt.z);
    S.walk.yaw = zl.standAt.yaw;
    S.walk.pitch = -0.03;
  }

  function setWalk(on, opts) {
    opts = opts || {};
    on = !!on;
    if (on === (S.mode === 'walk')) return;
    if (on) {
      if (S.focused) {
        S.walk.pos.set(S.focused.walkSpot.x, HALL.eye, S.focused.walkSpot.z);
        S.walk.yaw = S.focused.walkYaw;
      } else {
        placeInZone();
      }
      S.walk.pitch = -0.03;
      S.walk.bob = 0;
      S.mode = 'walk';
      app.dataset.mode = 'walk';
      ui.walkBtn.classList.add('is-on');
      ui.walkBtn.setAttribute('aria-pressed', 'true');
      closeFocus({ silent: true });
      if (!opts.silent) toast(isTouch ? '걷기 모드 · 조이스틱으로 이동' : '걷기 모드 · WASD 이동, 드래그로 시선');
    } else {
      // 현재 시선 방향을 유지하며 감상 모드로
      const fwdX = Math.sin(S.walk.yaw);
      const fwdZ = Math.cos(S.walk.yaw);
      const t = new T.Vector3(S.walk.pos.x + fwdX * 4.2, S.walk.pos.y - 0.15, S.walk.pos.z + fwdZ * 4.2);
      S.goal.target.copy(t);
      S.orbit.target.copy(t);
      S.goal.az = nearestAngle(S.orbit.az, S.walk.yaw + Math.PI);
      S.goal.el = 0.08;
      S.goal.dist = 4.6;
      S.mode = 'orbit';
      app.dataset.mode = 'orbit';
      ui.walkBtn.classList.remove('is-on');
      ui.walkBtn.setAttribute('aria-pressed', 'false');
      if (!opts.silent) toast('감상 모드');
    }
    updateLabels(true);
  }

  const colliders = hall.colliders;
  function blocked(x, z) {
    const r = 0.34;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (x > c.x1 - r && x < c.x2 + r && z > c.z1 - r && z < c.z2 + r) return true;
    }
    return false;
  }

  function updateWalk(dt) {
    const k = S.keys;
    const w = S.walk;
    let fwd = 0;
    let side = 0;
    if (k.w || k.arrowup) fwd += 1;
    if (k.s || k.arrowdown) fwd -= 1;
    if (k.d || k.arrowright) side += 1;
    if (k.a || k.arrowleft) side -= 1;
    fwd -= w.joy.y;
    side += w.joy.x;
    const mag = Math.min(1, Math.hypot(fwd, side));
    if (mag > 0.001) {
      const speed = (k.shift ? 4.8 : 2.5) * mag;
      const sinY = Math.sin(w.yaw);
      const cosY = Math.cos(w.yaw);
      let dx = (sinY * fwd + cosY * side) * speed * dt;
      let dz = (cosY * fwd - sinY * side) * speed * dt;
      const nx = w.pos.x + dx;
      const nz = w.pos.z + dz;
      if (!blocked(nx, w.pos.z)) w.pos.x = nx;
      if (!blocked(w.pos.x, nz)) w.pos.z = nz;
      w.pos.x = clamp(w.pos.x, -HALL.halfX + 0.7, HALL.halfX - 0.7);
      w.pos.z = clamp(w.pos.z, -HALL.halfZ + 0.9, HALL.halfZ - 0.9);
      w.bob += dt * speed * 3.4;
      w.walkMove = speed;
    } else {
      w.walkMove = 0;
      w.bob += dt * 1.2;
    }
    camera.position.set(w.pos.x, w.pos.y + Math.sin(w.bob) * 0.018 * Math.min(1, w.walkMove), w.pos.z);
    camera.rotation.set(w.pitch, w.yaw + Math.PI, 0);
  }

  function nearestExhibit() {
    const from = S.mode === 'walk' ? S.walk.pos : camera.position;
    let best = null;
    let bestD = Infinity;
    exhibits.forEach((ex) => {
      const d = from.distanceTo(ex.focusTarget);
      if (d < bestD) {
        bestD = d;
        best = ex;
      }
    });
    return bestD < (S.mode === 'walk' ? 7 : 14) ? best : null;
  }

  /* ── 카메라 ─────────────────────────────────────── */
  function updateCamera(dt) {
    if (S.mode === 'walk') {
      updateWalk(dt);
      return;
    }
    const lambda = reduceMotion ? 30 : S.intro ? 1.6 : 4.6;
    S.orbit.target.x = PM.damp(S.orbit.target.x, S.goal.target.x, lambda, dt);
    S.orbit.target.y = PM.damp(S.orbit.target.y, S.goal.target.y, lambda, dt);
    S.orbit.target.z = PM.damp(S.orbit.target.z, S.goal.target.z, lambda, dt);
    S.orbit.az = PM.damp(S.orbit.az, S.goal.az, lambda * 0.85, dt);
    S.orbit.el = PM.damp(S.orbit.el, S.goal.el, lambda, dt);
    S.orbit.dist = PM.damp(S.orbit.dist, S.goal.dist, lambda * 0.9, dt);
    if (S.intro && Math.abs(S.orbit.dist - S.goal.dist) < 0.08) S.intro = false;

    const t = S.orbit.target;
    const az = S.orbit.az;
    const el = S.orbit.el;
    const dir = new T.Vector3(
      Math.sin(az) * Math.cos(el),
      Math.sin(el),
      Math.cos(az) * Math.cos(el)
    );
    // 벽 충돌: 카메라가 벽·천장·바닥 뒤로 넘어가 벽만 보이는 구간을 막는다.
    // 목표점에서 카메라 방향으로 광선을 쏴 홀 안쪽 경계까지의 거리로 제한한다.
    let maxD = S.orbit.dist;
    const bounds = [
      [-HALL.halfX + 0.55, HALL.halfX - 0.55, t.x, dir.x],
      [0.34, HALL.height - 0.34, t.y, dir.y],
      [-HALL.halfZ + 0.55, HALL.halfZ - 0.55, t.z, dir.z]
    ];
    for (const b of bounds) {
      if (b[3] > 1e-5) maxD = Math.min(maxD, (b[1] - b[2]) / b[3]);
      else if (b[3] < -1e-5) maxD = Math.min(maxD, (b[0] - b[2]) / b[3]);
    }
    // 벤치·안내 패널 같은 낮은 장애물도 통과하지 않게 (목표가 장애물 안이면 무시)
    for (const c of colliders) {
      if (c.h >= 6) continue;
      let t0 = 0;
      let t1 = maxD;
      const axes = [
        [c.x1 - 0.22, c.x2 + 0.22, t.x, dir.x],
        [0, c.h + 0.22, t.y, dir.y],
        [c.z1 - 0.22, c.z2 + 0.22, t.z, dir.z]
      ];
      let hit = true;
      for (const a of axes) {
        if (Math.abs(a[3]) < 1e-6) {
          if (a[2] < a[0] || a[2] > a[1]) { hit = false; break; }
        } else {
          let ta = (a[0] - a[2]) / a[3];
          let tb = (a[1] - a[2]) / a[3];
          if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; }
          t0 = Math.max(t0, ta);
          t1 = Math.min(t1, tb);
          if (t0 > t1) { hit = false; break; }
        }
      }
      if (hit && t0 > 1.2) maxD = Math.min(maxD, t0);
    }
    const capped = Math.max(0.85, maxD);
    // 벽을 따라 미끄러질 때 거리 변화가 튀지 않게 부드럽게 따라간다
    if (S.camDist == null) S.camDist = capped;
    S.camDist = PM.damp(S.camDist, capped, 14, dt);
    const d = Math.min(S.camDist, capped + 0.001);
    camera.position.set(t.x + dir.x * d, t.y + dir.y * d, t.z + dir.z * d);
    camera.lookAt(t);
  }

  /* ── 피킹 ───────────────────────────────────────── */
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(proxies, false);
    if (!hits.length) return null;
    const ex = exhibits.find((e) => e.pick === hits[0].object);
    if (!ex) return null;
    if (camera.position.distanceTo(ex.focusTarget) > 34) return null;
    return ex;
  }

  /* ── 입력 ───────────────────────────────────────── */
  const activePointers = new Map();
  canvas.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      S.pointer.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      S.pointer.moved = 999; // 핀치 후 탭으로 오인하지 않게
    }
    if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
    const p = S.pointer;
    p.down = true;
    p.id = e.pointerId;
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.moved = 0;
    p.t = performance.now();
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    S.intro = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = S.pointer;
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2 && S.mode !== 'walk') {
      const pts = Array.from(activePointers.values());
      const nd = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (p.pinchDist > 0 && nd > 0) {
        S.goal.dist = clamp(S.goal.dist * (p.pinchDist / nd), 2.4, 15.5);
      }
      p.pinchDist = nd;
      p.lastX = e.clientX;
      p.lastY = e.clientY;
      return;
    }
    if (!p.down || e.pointerId !== p.id) return;
    const dx = e.clientX - p.lastX;
    const dy = e.clientY - p.lastY;
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    p.moved += Math.abs(dx) + Math.abs(dy);
    if (S.mode === 'walk') {
      S.walk.yaw -= dx * 0.0034;
      S.walk.pitch = clamp(S.walk.pitch - dy * 0.003, -1.15, 1.15);
    } else {
      S.goal.az -= dx * 0.0042;
      S.goal.el = clamp(S.goal.el - dy * 0.003, 0.02, 0.98);
    }
  });

  function endPointer(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) S.pointer.pinchDist = 0;
    const p = S.pointer;
    if (!p.down) return;
    const dt = performance.now() - p.t;
    const isTap = p.moved < 9 && dt < 620;
    p.down = false;
    p.id = null;
    if (isTap) {
      const ex = pick(e.clientX, e.clientY);
      if (ex) focusExhibit(ex);
      else if (S.focused) closeFocus();
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) S.pointer.pinchDist = 0;
    S.pointer.down = false;
    S.pointer.id = null;
  });
  // 더블클릭: 현재 존 기본 시점으로 복귀 (벽 쪽으로 돌려놓은 뒤 되돌리기 쉽게)
  canvas.addEventListener('dblclick', () => {
    if (S.mode !== 'orbit' || S.focused) return;
    if (S.lobby) goLobby();
    else setZone(S.zone);
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    S.intro = false;
    const delta = e.deltaY > 0 ? 1 : -1;
    S.goal.dist = clamp(S.goal.dist * (delta > 0 ? 1.09 : 0.92), 2.4, 15.5);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key;
    const lk = k.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].indexOf(lk) >= 0) {
      S.keys[lk] = true;
      if (S.mode === 'walk' && lk !== 'shift') e.preventDefault();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (lk) {
      case 'g':
        setWalk(S.mode !== 'walk');
        break;
      case 'm':
        toggleOverlay();
        break;
      case 'c':
        if (S.photo) capturePhoto();
        else setPhoto(true);
        break;
      case 'f':
        toggleFullscreen();
        break;
      case 'x':
        toggleExplode();
        break;
      case 'q':
        if (S.focused) closeFocus();
        else setZone(S.zone, { instant: false });
        break;
      case 'e':
        if (S.mode === 'walk') {
          const ex = nearestExhibit();
          if (ex) focusExhibit(ex);
        }
        break;
      case 'escape':
        if (S.photo) setPhoto(false);
        else if (ui.overlay.classList.contains('is-open')) closeOverlay();
        else if (ui.helpOverlay.classList.contains('is-open')) closeHelp();
        else if (S.focused) closeFocus();
        else if (S.mode === 'walk') setWalk(false);
        break;
      default:
        if (/^[0-9]$/.test(lk)) {
          if (lk === '0') goLobby();
          else if (+lk <= D.zones.length) setZone(+lk - 1);
        }
    }
  });
  window.addEventListener('keyup', (e) => {
    S.keys[e.key.toLowerCase()] = false;
  });
  window.addEventListener('blur', () => {
    S.keys = {};
    S.walk.joy.x = 0;
    S.walk.joy.y = 0;
  });

  /* ── 조이스틱 ───────────────────────────────────── */
  let joyId = null;
  function joyStart(e) {
    joyId = e.pointerId;
    ui.joyBase.classList.add('is-active');
    ui.joyBase.setPointerCapture && ui.joyBase.setPointerCapture(e.pointerId);
    joyMove(e);
  }
  function joyMove(e) {
    if (joyId !== e.pointerId) return;
    const r = ui.joyBase.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const max = r.width * 0.34;
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, len / max);
    dx = (dx / len) * max * k;
    dy = (dy / len) * max * k;
    ui.joyKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    S.walk.joy.x = (dx / max) * 1.1;
    S.walk.joy.y = (dy / max) * 1.1;
  }
  function joyEnd(e) {
    if (joyId !== e.pointerId) return;
    joyId = null;
    ui.joyBase.classList.remove('is-active');
    ui.joyKnob.style.transform = '';
    S.walk.joy.x = 0;
    S.walk.joy.y = 0;
  }
  ui.joyBase.addEventListener('pointerdown', joyStart);
  ui.joyBase.addEventListener('pointermove', joyMove);
  ui.joyBase.addEventListener('pointerup', joyEnd);
  ui.joyBase.addEventListener('pointercancel', joyEnd);

  /* ── 오버레이 ───────────────────────────────────── */
  function buildOverlay() {
    const cards = D.zones
      .map((z, i) => {
        return (
          '<button class="zone-card-btn" type="button" data-zone="' + i + '" style="--zc:' + z.color + '">' +
          '<em>ZONE ' + z.no + '</em><b>' + esc(z.name) + '</b><span>' + esc(z.tag) + '</span></button>'
        );
      })
      .join('');
    ui.overlayGrid.innerHTML =
      cards +
      '<button class="zone-card-btn lobby" type="button" data-zone="lobby" style="--zc:#d4b47a">' +
      '<em>LOBBY</em><b>입구 로비</b><span>전시관 입구에서 다시 시작</span></button>';
    ui.overlayGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-zone]');
      if (!btn) return;
      const v = btn.getAttribute('data-zone');
      closeOverlay();
      if (v === 'lobby') goLobby();
      else setZone(parseInt(v, 10));
    });
  }
  function toggleOverlay() {
    if (ui.overlay.classList.contains('is-open')) closeOverlay();
    else openOverlay();
  }
  function openOverlay() {
    ui.overlay.classList.add('is-open');
    ui.overlay.setAttribute('aria-hidden', 'false');
    ui.menuBtn.classList.add('is-on');
  }
  function closeOverlay() {
    ui.overlay.classList.remove('is-open');
    ui.overlay.setAttribute('aria-hidden', 'true');
    ui.menuBtn.classList.remove('is-on');
  }
  function openHelp() {
    ui.helpOverlay.classList.add('is-open');
    ui.helpOverlay.setAttribute('aria-hidden', 'false');
  }
  function closeHelp() {
    ui.helpOverlay.classList.remove('is-open');
    ui.helpOverlay.setAttribute('aria-hidden', 'true');
  }

  /* ── 촬영 ───────────────────────────────────────── */
  function setPhoto(on) {
    S.photo = !!on;
    app.classList.toggle('photo', S.photo);
    ui.photoBtn.classList.toggle('is-on', S.photo);
    if (S.photo) {
      if (S.mode === 'walk') {
        // 걷기 상태에서도 촬영 가능, 시선 유지
      }
      updateLabels(true);
    }
  }
  function capturePhoto() {
    try {
      renderer.render(scene, camera);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      const zi = S.focused ? zoneIndexOf(S.focused.zoneId) : S.zone;
      const name = 'papalog-museum-' + D.zones[zi].no + '-' + Date.now() + '.png';
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('사진을 저장했습니다');
    } catch (err) {
      toast('사진 저장에 실패했습니다');
    }
  }

  /* ── 전체화면 ───────────────────────────────────── */
  function toggleFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  /* ── 토스트 ─────────────────────────────────────── */
  let toastTimer = 0;
  function toast(msg) {
    ui.toast.textContent = msg;
    ui.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('is-on'), 2200);
  }

  /* ── 라벨 갱신 ──────────────────────────────────── */
  const tmpV = new T.Vector3();
  const tmpV2 = new T.Vector3();
  const tmpV3 = new T.Vector3();
  function updateLabels(force) {
    if (S.photo) {
      labels.forEach((l) => l.el.classList.remove('is-visible'));
      return;
    }
    labels.forEach((l) => {
      const ex = l.ex;
      const hidden = S.focused === ex || (S.focused && S.focused !== ex && camera.position.distanceTo(ex.focusTarget) > 16);
      if (hidden) {
        if (l.visible) {
          l.el.classList.remove('is-visible');
          l.visible = false;
        }
        return;
      }
      const toEx = tmpV.copy(ex.labelAnchor).sub(camera.position);
      const dist = toEx.length();
      camera.getWorldDirection(tmpV2);
      const facing = toEx.normalize().dot(tmpV2);
      tmpV.copy(ex.labelAnchor).project(camera);
      const vis = facing > 0.12 && tmpV.z < 1 && tmpV.z > -1 && dist < 26 && dist > 1.2;
      if (!vis) {
        if (l.visible) {
          l.el.classList.remove('is-visible');
          l.visible = false;
        }
        return;
      }
      const x = (tmpV.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-tmpV.y * 0.5 + 0.5) * window.innerHeight;
      if (y < 104 || y > window.innerHeight - 92 || x < 70 || x > window.innerWidth - 70) {
        if (l.visible) {
          l.el.classList.remove('is-visible');
          l.visible = false;
        }
        return;
      }
      const fade = dist > 17 ? Math.max(0.35, 1 - (dist - 17) / 14) : 1;
      l.el.style.opacity = fade.toFixed(2);
      l.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
      if (!l.visible) {
        l.el.classList.add('is-visible');
        l.visible = true;
      }
      void force;
    });
  }

  /* ── 미니맵 ─────────────────────────────────────── */
  const map = { pad: 14, sx: 0, sy: 0, ox: 0, oy: 0 };
  function mapBounds() {
    const c = ui.mapCanvas;
    const pad = 12;
    const w = c.width - pad * 2;
    const h = c.height - pad * 2;
    const s = Math.min(w / (HALL.halfX * 2), h / (HALL.halfZ * 2));
    return { s: s, ox: c.width / 2, oy: c.height / 2, pad: pad };
  }
  function toMap(x, z) {
    const b = mapBounds();
    return { x: b.ox + x * b.s, y: b.oy + z * b.s };
  }
  function drawMinimap() {
    const c = ui.mapCanvas;
    const ctx = c.getContext('2d');
    const b = mapBounds();
    ctx.clearRect(0, 0, c.width, c.height);
    // 홀
    const hw = HALL.halfX * b.s;
    const hh = HALL.halfZ * b.s;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    roundRect(ctx, b.ox - hw, b.oy - hh, hw * 2, hh * 2, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // 중앙 동선
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    roundRect(ctx, b.ox - hw + 8, b.oy - 2 * b.s, hw * 2 - 16, 4 * b.s, 3);
    ctx.fill();
    // 존
    hall.zones.forEach((z, i) => {
      const p = toMap(z.x, z.side * 8.35);
      const on = i === S.zone;
      const zd = D.zones[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, on ? 11 : 8.5, 0, Math.PI * 2);
      ctx.fillStyle = on ? zd.color : PM.hexA(zd.color, 0.45);
      ctx.fill();
      if (on) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
        ctx.strokeStyle = PM.hexA(zd.color, 0.55);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = on ? '#0a0b0f' : 'rgba(255,255,255,0.75)';
      ctx.font = '700 10px ' + PM.KFONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(zd.no, p.x, p.y + 0.5);
    });
    // 위치
    let px;
    let pz;
    let yaw;
    if (S.mode === 'walk') {
      px = S.walk.pos.x;
      pz = S.walk.pos.z;
      yaw = S.walk.yaw;
    } else {
      px = S.orbit.target.x;
      pz = S.orbit.target.z;
      yaw = S.orbit.az;
    }
    const pp = toMap(px, pz);
    // 시야 콘
    ctx.beginPath({});
    ctx.moveTo(pp.x, pp.y);
    const spread = 0.5;
    for (let i = -1; i <= 1; i += 0.1) {
      const a = yaw + i * spread;
      ctx.lineTo(pp.x + Math.sin(a) * 34 * b.s * 0.9, pp.y + Math.cos(a) * 34 * b.s * 0.9);
    }
    ctx.closePath();
    ctx.fillStyle = PM.hexA(D.zones[S.zone].color, 0.16);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  ui.mapCanvas.addEventListener('click', (e) => {
    const r = ui.mapCanvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * ui.mapCanvas.width;
    const my = ((e.clientY - r.top) / r.height) * ui.mapCanvas.height;
    let best = -1;
    let bestD = Infinity;
    hall.zones.forEach((z, i) => {
      const p = toMap(z.x, z.side * 8.35);
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    if (best >= 0 && bestD < 60) setZone(best);
  });

  /* ── 성능 · 리사이즈 ───────────────────────────── */
  // 프레임이 무거우면 해상도를 한 단계 낮춘다 (모바일 대비)
  function adaptQuality() {
    const q = S.quality;
    const cap = Math.min(window.devicePixelRatio || 1, 2);
    if (S.fps < 38) {
      q.low++;
      q.high = 0;
    } else if (S.fps > 56) {
      q.high++;
      q.low = 0;
    } else {
      q.low = Math.max(0, q.low - 1);
      q.high = Math.max(0, q.high - 1);
    }
    // 해상도는 마지막 수단: 먼저 실그림자를 끄고, 그래도 무거우면 픽셀비를 낮춘다.
    if (q.low >= 6 && !q.shadowOff) {
      q.shadowOff = true;
      q.low = 0;
      hall.spots.forEach((sp) => { sp.castShadow = false; });
    } else if (q.low >= 6 && q.ratio > 1) {
      q.ratio = Math.max(1, q.ratio - 0.35);
      q.low = 0;
      renderer.setPixelRatio(q.ratio);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    } else if (q.high >= 10 && q.ratio < cap) {
      q.ratio = Math.min(cap, q.ratio + 0.35);
      q.high = 0;
      renderer.setPixelRatio(q.ratio);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    } else if (q.high >= 10 && q.shadowOff) {
      q.shadowOff = false;
      q.high = 0;
      updateZoneUI();
    }
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(S.quality.ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    updateViewOffset();
  }
  window.addEventListener('resize', resize);

  /* ── 루프 ───────────────────────────────────────── */
  let last = performance.now();
  let frames = 0;
  let acc = 0;
  function frame(now) {
    if (document.hidden) { last = now; requestAnimationFrame(frame); return; }
    const raw = (now - last) / 1000;
    last = now;
    const dt = Math.min(0.06, Math.max(0.0005, raw));
    S.time += dt;
    frames++;
    acc += raw;
    if (acc > 0.5) {
      S.fps = frames / acc;
      frames = 0;
      acc = 0;
      ui.perfText.textContent = Math.round(S.fps) + ' fps';
      adaptQuality();
    }

    const tA = performance.now();
    updateCamera(dt);
    updateExhibits(Math.min(0.2, raw), S.time);
    if (S.mode === 'orbit') {
      camera.updateMatrixWorld();
    }
    renderer.render(scene, camera);
    const tB = performance.now();

    S.labelTick += dt;
    if (S.labelTick > 0.06) {
      S.labelTick = 0;
      updateLabels();
      drawMinimap();
    }
    const tC = performance.now();
    S.prof.render = S.prof.render * 0.85 + (tB - tA) * 0.15;
    S.prof.ui = S.prof.ui * 0.85 + (tC - tB) * 0.15;
    if (S.cut > 0) {
      S.cut = Math.max(0, S.cut - dt * 6);
      app.style.setProperty('--cut', String(S.cut));
    }
    requestAnimationFrame(frame);
  }

  /* ── UI 연결 ────────────────────────────────────── */
  Array.prototype.forEach.call(ui.zones.children, (btn) => {
    btn.addEventListener('click', () => setZone(parseInt(btn.dataset.zone, 10)));
  });
  ui.walkBtn.addEventListener('click', () => setWalk(S.mode !== 'walk'));
  ui.menuBtn.addEventListener('click', toggleOverlay);
  ui.overlayClose.addEventListener('click', closeOverlay);
  ui.overlay.addEventListener('click', (e) => {
    if (e.target === ui.overlay) closeOverlay();
  });
  ui.photoBtn.addEventListener('click', () => setPhoto(!S.photo));
  ui.fsBtn.addEventListener('click', toggleFullscreen);
  ui.helpBtn.addEventListener('click', openHelp);
  ui.helpClose.addEventListener('click', closeHelp);
  ui.helpOverlay.addEventListener('click', (e) => {
    if (e.target === ui.helpOverlay) closeHelp();
  });
  ui.panelClose.addEventListener('click', () => closeFocus());
  if (ui.panelToggle) ui.panelToggle.addEventListener('click', () => setPanelCollapsed(!ui.panel.classList.contains('is-collapsed')));
  ui.walkExit.addEventListener('click', () => setWalk(false));
  ui.splitRange.addEventListener('input', (e) => {
    if (!S.focused) return;
    if (window.innerWidth <= 820 && !ui.panel.classList.contains('is-collapsed')) setPanelCollapsed(true);
    const v = +e.target.value / 100;
    e.target.style.setProperty('--fill', e.target.value + '%');
    ui.splitVal.textContent = e.target.value + '%';
    setExplode(S.focused, v);
  });
  ui.splitBtn.addEventListener('click', () => {
    if (!S.focused) return;
    if (window.innerWidth <= 820) setPanelCollapsed(true);
    const on = S.focused.explodeTarget > 0.5;
    setExplode(S.focused, on ? 0 : 1);
  });
  ui.shutterBtn.addEventListener('click', capturePhoto);
  ui.photoExit.addEventListener('click', () => setPhoto(false));
  document.addEventListener('fullscreenchange', () => {
    ui.fsBtn.classList.toggle('is-on', !!document.fullscreenElement);
  });

  /* ── 시작 ───────────────────────────────────────── */
  buildOverlay();
  resize();
  updateZoneUI();
  S.orbit.target.copy(introViews.target);
  S.orbit.az = introViews.az;
  S.orbit.el = introViews.el;
  S.orbit.dist = introViews.dist;
  camera.position.set(
    introViews.target.x + Math.sin(introViews.az) * Math.cos(introViews.el) * introViews.dist,
    introViews.target.y + Math.sin(introViews.el) * introViews.dist,
    introViews.target.z + Math.cos(introViews.az) * Math.cos(introViews.el) * introViews.dist
  );
  camera.lookAt(introViews.target);
  updateLabels(true);
  drawMinimap();
  renderer.compile(scene, camera);

  requestAnimationFrame((t) => {
    last = t;
    frame(t);
  });

  // 로딩 시퀀스 → 존 1 뷰로 천천히 이동
  const steps = ['조명을 켜는 중…', '전시물 18점을 배치하는 중…', '벽면 사인을 맞추는 중…', '전시관 문을 여는 중…'];
  let stepIdx = 0;
  ui.loaderBar.style.width = '18%';
  const stepTimer = setInterval(() => {
    stepIdx++;
    if (stepIdx < steps.length) {
      ui.loaderStep.textContent = steps[stepIdx];
      ui.loaderBar.style.width = 18 + stepIdx * 22 + '%';
    } else {
      clearInterval(stepTimer);
      ui.loaderBar.style.width = '100%';
      setTimeout(() => {
        ui.loader.classList.add('is-done');
        setTimeout(() => {
          if (ui.loader.parentNode) ui.loader.parentNode.removeChild(ui.loader);
        }, 900);
        setZone(0, { silent: true });
        S.intro = true;
        window.__museum.ready = true;
        document.dispatchEvent(new CustomEvent('museum-ready'));
      }, 220);
    }
  }, reduceMotion ? 60 : 260);

  /* ── 테스트 · 외부 API ──────────────────────────── */
  function exhibitById(id) {
    return exhibits.find((e) => e.id === id) || null;
  }
  window.__museum = {
    version: '1.0.0',
    ready: false,
    data: D,
    exhibits: function () {
      return exhibits.map((e) => ({
        id: e.id,
        zone: e.zoneId,
        name: e.def.name,
        kind: e.def.kind,
        pos: [e.worldPos.x, e.worldPos.z],
        parts: e.parts.length
      }));
    },
    zones: function () {
      return D.zones.map((z, i) => ({
        id: z.id,
        no: z.no,
        name: z.name,
        x: hall.zones[i].x,
        side: hall.zones[i].side
      }));
    },
    stats: function () {
      return {
        fps: Math.round(S.fps * 10) / 10,
        triangles: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        programs: renderer.info.programs ? renderer.info.programs.length : 0,
        pixelRatio: renderer.getPixelRatio(),
        renderMs: Math.round(S.prof.render * 10) / 10,
        uiMs: Math.round(S.prof.ui * 10) / 10
      };
    },
    state: function () {
      return {
        mode: S.mode,
        zone: S.zone,
        zoneId: D.zones[S.zone].id,
        focused: S.focused ? S.focused.id : null,
        explode: S.focused ? Math.round(S.focused.explode * 100) / 100 : 0,
        photo: S.photo,
        panelOpen: ui.panel.classList.contains('is-open'),
        labels: labels.filter((l) => l.visible).length,
        walk: { x: S.walk.pos.x, z: S.walk.pos.z, yaw: S.walk.yaw, pitch: S.walk.pitch },
        camera: camera.position.toArray().map((v) => Math.round(v * 100) / 100)
      };
    },
    focus: function (id) {
      const ex = exhibitById(id);
      if (!ex) return false;
      focusExhibit(ex);
      return true;
    },
    snap: function () {
      S.orbit.target.copy(S.goal.target);
      S.orbit.az = S.goal.az;
      S.orbit.el = S.goal.el;
      S.orbit.dist = S.goal.dist;
      exhibits.forEach(function (e) { e.explode = e.explodeTarget || 0; });
      S.intro = false;
      updateCamera(0.016);
      return true;
    },
    clearFocus: function () {
      closeFocus();
    },
    setExplode: function (v, id) {
      const ex = id ? exhibitById(id) : S.focused;
      if (!ex) return false;
      setExplode(ex, v);
      return true;
    },
    toggleExplode: toggleExplode,
    explodeOf: function (id) {
      const ex = exhibitById(id);
      return ex ? ex.explode : null;
    },
    teleport: function (i) {
      if (typeof i === 'string') {
        const idx = D.zones.findIndex((z) => z.id === i);
        if (idx < 0) return false;
        i = idx;
      }
      setZone(i, { instant: true });
      return true;
    },
    lobby: goLobby,
    setWalk: function (on) {
      setWalk(!!on);
    },
    toggleWalk: function () {
      setWalk(S.mode !== 'walk');
    },
    setPhoto: function (on) {
      setPhoto(!!on);
    },
    capture: capturePhoto,
    screenPos: function (id) {
      const ex = exhibitById(id);
      if (!ex) return null;
      tmpV.copy(ex.labelAnchor).project(camera);
      return {
        x: (tmpV.x * 0.5 + 0.5) * window.innerWidth,
        y: (-tmpV.y * 0.5 + 0.5) * window.innerHeight,
        inFront: tmpV.z < 1 && tmpV.z > -1
      };
    },
    cameraPose: function () {
      return {
        pos: camera.position.toArray(),
        target: S.orbit.target.toArray(),
        az: S.orbit.az,
        el: S.orbit.el,
        dist: S.orbit.dist,
        goal: { az: S.goal.az, el: S.goal.el, dist: S.goal.dist }
      };
    },
    door: function () {
      return { x: HALL.halfX, z: HALL.halfZ, height: HALL.height, eye: HALL.eye };
    }
  };
})();
