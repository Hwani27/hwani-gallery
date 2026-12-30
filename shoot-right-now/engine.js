/* 지금 바로 쏴! — standalone engine.
   Owns the WebGL renderer, scene, camera, lights, the score popups and the
   frame loop that drives rail.js. It loads nothing else: no other game's
   HTML, globals, menus or save data. */
(function () {
  const T = window.THREE;
  const canvas = document.getElementById("mgCanvas");
  const errEl = document.getElementById("mgErr");
  const titleEl = document.getElementById("mgTitle");
  let sndBtn = document.getElementById("mgSound");
  const ko = (document.documentElement.lang || "ko").toLowerCase().indexOf("ko") === 0;
  const TXT = ko
    ? { sndOn: "소리 켬", sndOff: "소리 끔", err: "이 기기에서는 3D 화면을 열 수 없습니다. 페이지를 새로고침하거나 다른 브라우저로 열어 주세요." }
    : { sndOn: "Sound on", sndOff: "Sound off", err: "This device cannot open the 3D view. Reload the page or try another browser." };

  function fail(msg) {
    if (errEl) { errEl.hidden = false; errEl.textContent = msg || TXT.err; }
  }

  if (!T) { fail(); return; }
  if (!canvas) { fail(); return; }

  /* ---- sound switch (read by gun-sfx.js through SFX.isOn) ---- */
  let soundOn = true;
  try { soundOn = localStorage.getItem("srn_sound") !== "0"; } catch (e) {}
  window.__mgSound = soundOn;
  window.SFX = window.SFX || {};
  window.SFX.isOn = function () { return window.__mgSound !== false; };
  const state = { mode: "title" };

  function paintSound() {
    if (!sndBtn) return;
    const on = window.__mgSound !== false;
    const label = sndBtn.querySelector(".tSoundTxt");
    if (label) label.textContent = on ? TXT.sndOn : TXT.sndOff;
    else sndBtn.textContent = on ? TXT.sndOn : TXT.sndOff;
    sndBtn.classList.toggle("off", !on);
    sndBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  paintSound();

  /* ---- graphics switch: mid <-> low only (post.js, v122: 높음/자동 제거) ---- */
  let gfxBtn = document.getElementById("mgGfx");
  const GFX = ko ? { mid: "그래픽 보통", low: "그래픽 낮음" }
                 : { mid: "Graphics: normal", low: "Graphics: low" };
  function paintGfx() {
    if (!gfxBtn) return;
    if (!window.MGPost) { gfxBtn.hidden = true; return; }
    const p = window.MGPost.pref;
    const t = gfxBtn.querySelector(".tGfxTxt") || gfxBtn;
    t.textContent = GFX[p] || GFX.mid;
    gfxBtn.title = t.textContent;
    gfxBtn.setAttribute("aria-label", t.textContent);
    gfxBtn.classList.toggle("off", p === "low");
  }
  if (window.MGPost) window.MGPost.onChange(paintGfx);
  function bindMenu() {
  sndBtn = document.getElementById("mgSound");
  gfxBtn = document.getElementById("mgGfx");
  if (gfxBtn && window.MGPost) {
    gfxBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const order = ["mid", "low"];
      window.MGPost.setQuality(order[(order.indexOf(window.MGPost.pref) + 1) % order.length]);
      paintGfx();
    });
  }
  paintGfx();
  if (sndBtn) {
    sndBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.__mgSound = !window.__mgSound;
      try { localStorage.setItem("srn_sound", window.__mgSound ? "1" : "0"); } catch (err) {}
      paintSound();
      try {
        if (!window.__mgSound) { window.GunSFX && window.GunSFX.bgm(false); }
        /* (v80) was `state === "play"`: state is {mode: ...}, so this branch
           never ran and unmuting never resumed the BGM here. */
        else if (state.mode === "play" && window.GunSFX) { window.GunSFX.unlock(); window.GunSFX.bgm(true, false); }
        /* (v107) title / menu theme */
        else if (state.mode === "title") { titleMusic(); }
      } catch (err) {}
    });
  }
  paintSound();
  paintGfx();
  }
  bindMenu();
  /* profile.js re-makes the title menu after every mission */
  window.MGMenuBind = bindMenu;

  /* ---- (v67) what the device can afford ----------------------------------
     A phone at devicePixelRatio 3 draws a 1170x2532 buffer, then runs the
     post pass, the AO and the bloom over it: four times the pixels of a laptop
     for a screen the size of a hand, and that is where the frame drop comes
     from. A touch or narrow screen is capped lower, and if the frame budget is
     missed again and again the cap itself is eased down (never below 1:1). */
  const MOBILE = (function () {
    try {
      const touch = (navigator.maxTouchPoints || 0) > 1;
      const narrow = (window.innerWidth || 9999) <= 900;
      return touch || narrow;
    } catch (e) { return false; }
  })();
  const PR_CAP = MOBILE ? 1.4 : 1.75;
  /* (v197) one place that says what this device may spend on textures: post.js
     polishScene reads the anisotropy cap from here instead of forcing 16× on phones */
  window.__gfxCaps = { mobile: MOBILE, aniso: MOBILE ? 8 : 16 };
  let prScale = 1;
  function pixelRatio() {
    const base = Math.min(window.devicePixelRatio || 1, PR_CAP);
    return Math.max(1, Math.round(base * prScale * 100) / 100);
  }

  /* ---- renderer / scene / camera ---- */
  /* (v89) antialias on everywhere: the low path draws straight to this canvas
     and used to have no AA at all on a phone. (v122) the high post path is
     gone; mid draws into a plain 1x target. Tile GPUs resolve the default
     framebuffer MSAA in hardware, and the resolution is never lowered. */
  let renderer = null;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch (e) {
    fail();
    return;
  }
  /* (v151) asking for each program's error log right after the link makes the
     browser finish them one by one; without it they build side by side.
     ?shaderlog=1 brings the log back. */
  if (renderer.debug && !/[?&]shaderlog=1/.test(location.search)) renderer.debug.checkShaderErrors = false;
  renderer.setPixelRatio(pixelRatio());
  if (T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding;
  /* (v197) filmic grade in the CustomToneMapping slot (post.js replaces the
     chunk's CustomToneMapping with split toning + film curve, driven by the
     stage's tone uniforms) — the same on mid and low. Falls back to ACES if the
     slot could not be installed. */
  if (T.CustomToneMapping !== undefined && window.__gradeOn) renderer.toneMapping = T.CustomToneMapping;
  else if (T.ACESFilmicToneMapping !== undefined) renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08; /* v90 1.15; v118 heavier military grade */
  /* (v117) the owner asked to take the moving rectangular shadow box out:
     "저 이상한 그림자 효과는 그냥 빼". Real-time shadow maps are off; the
     street is lit by the directional sun and the painted contact shadows. */
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x7f9fb7, 1); /* v118 muted steel sky (was 0x8ec7ee) */

  /* ---- (v46) shadow budget ------------------------------------------------
     One sun, three sizes. What costs on a phone is the shadow pass: the map
     left/right/top/bottom box is how much of the city is drawn twice, and the
     map resolution is how sharp the barrier edge and a helmet come out. The
     box is boxed in tight around the fight instead of the whole boulevard, so
     1024 still reads. The level follows the graphics switch (post.js) and the
     device: a phone that had to drop the post pass gets PCF instead of
     PCFSoft and the tightest box. `?shadow=high|mid|low` forces one. */
  /* (v67) `mid` is now 1024 with the cheap PCF filter: PCFSoft takes four
     taps per shadowed fragment, which a phone pays for on every lit pixel of
     the street. Only a desktop `high` keeps the soft filter. */
  const SHADOWS = {
    /* v90: tighter boxes = more shadow texels per metre on the fight at the
       same map size; radius softens the PCF edge on mid/low */
    high: { map: 2048, soft: true, span: [42, 48, -38], far: 190, bias: -0.00035, normalBias: 0.025, radius: 2 },
    mid: { map: 1024, soft: false, span: [27, 33, -25], far: 150, bias: -0.0003, normalBias: 0.025, radius: 2.5 },
    low: { map: 1024, soft: false, span: [20, 26, -20], far: 120, bias: -0.00045, normalBias: 0.035, radius: 3 }
  };
  let shadowLevel = null;
  function pickShadow() {
    let forced = null;
    try { forced = new URLSearchParams(location.search).get("shadow"); } catch (e) {}
    if (forced && SHADOWS[forced]) return forced;
    if (window.MGPost && window.MGPost.quality === "low") return "low";
    /* (v105) the mid preset pairs with the 1024 PCF shadow tier on every
       device, phones with few cores included */
    if (window.MGPost && window.MGPost.quality === "mid") return "mid";
    const cores = navigator.hardwareConcurrency || 4;
    /* (v67) a phone never takes the desktop tier: 2048 PCFSoft is the single
       most expensive thing in the frame there. 1024 + PCF reads the same at
       arm's length and costs a quarter of the bandwidth. */
    if (MOBILE) return cores <= 4 ? "low" : "mid";
    if (cores >= 8) return "high";
    return "mid";
  }
  function applyShadow(level) {
    const t = SHADOWS[level] || SHADOWS.high;
    if (shadowLevel === level) return;
    shadowLevel = level;
    /* (v117) shadow maps are removed; the level is kept only so the settings
       switch and the checks still read back what was chosen. */
    renderer.shadowMap.enabled = false;
    key.castShadow = false;
    window.__shadowInfo = { level: level, enabled: false, map: 0, type: "none", span: t.span.slice(), far: t.far };
  }

  const scene = new T.Scene();
  /* (v77) P5 — the scene tree is walked once per frame, by us, at the point
     where every mover has already been stepped. The renderer used to walk it
     again for the colour pass and a third time for the AO depth pre-pass; the
     hand-off below (`scene.updateMatrixWorld(true)` in tick) is the only walk
     now. */
  scene.autoUpdate = false;
  /* (fix) depth range: a 0.06 m near plane against a 320 m far plane left only
     ~1 cm of depth resolution out at the far blocks, which is under the 2-4 cm
     of air the facade panels, balcony slabs and block numbers are laid with —
     every one of them fought for the same pixel on the far side of the street.
     The scope never comes closer than the rifle at 0.4 m, so 0.12 m near is
     free: 2x the depth precision everywhere, 4x at 200 m. */
  const camera = new T.PerspectiveCamera(58, 1, 0.12, 320);
  camera.rotation.order = "YXZ";
  camera.position.set(8, 1.7, 4.1);
  camera.lookAt(15, 1.35, 1.1);
  scene.add(camera);

  /* (v88) less flat ambient wash, more sky/ground bounce and warm rim:
     faces and barriers model instead of flattening, shadows stay deep.
     (v118) slightly lower fill and a firmer key, so blocks read heavy and
     sculpted instead of brightly lit toy plastic. */
  const hemi = new T.HemisphereLight(0xcfe0f0, 0x6e6650, 0.58); /* v90 0.7; v118 0.58 */
  const amb = new T.AmbientLight(0xa8c0d6, 0.075); /* v90 0.11; v118 0.075 */
  const key = new T.DirectionalLight(0xffedc8, 2.18);
  key.position.set(32, 22, 14);
  /* (v117) no shadow casting: the moving shadow-camera box is removed */
  key.castShadow = false;
  applyShadow(pickShadow());
  if (window.MGPost) window.MGPost.onChange(() => applyShadow(pickShadow()));
  /* where the sun sits relative to the player: low enough to throw long
     shadows down the street, high enough to light a man's face */
  const SUN = [32, 22, 14];
  const moon = new T.DirectionalLight(0xa8c4e6, 0.15);
  moon.position.set(-18, 22, -20);
  const rim = new T.DirectionalLight(0xffc292, 0.56); /* v90 0.7; v118 0.56 */
  rim.position.set(-8, 10, -26);
  scene.add(hemi, amb, key, key.target, moon, rim);

  /* ---- (v106) title diorama ----------------------------------------------
     The lobby used to sit on a flat dark gradient while the canvas behind
     it was an empty sky. In the title state a small, cheap block-city dusk
     scene is drawn on this same canvas instead: a gradient sky with a low
     sun, a skyline of block towers with lit windows, rooftop lights, two
     sweeping searchlights and drifting embers. The menu floats over it as
     glass panels. It is built once, removed when a mission starts (rail.js
     builds its own stage) and put back when the player returns to the title.
     Only the title draws it, at ~30 fps; a mission never pays for it. */
  const TitleBg = (function () {
    const reduce = (function () { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } })();
    let root = null, sky = null, beams = [], dust = null, dustPos = null, dustVel = null, tops = null;
    let phase = 0, lastT = 0;
    const rnd = (function (seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(20261219);
    const lin = (hex) => new T.Color(hex).convertSRGBToLinear();

    /* sky dome texture: v = 0.5 is the horizon, the sun sits at u ~ 0.75
       (just left of the -z direction the title camera looks down) */
    function skyTex() {
      const W = 512, H = 512;
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d");
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0.00, "#030b10");
      gr.addColorStop(0.14, "#05151b");
      gr.addColorStop(0.30, "#0a2a2c");
      gr.addColorStop(0.41, "#144139");
      gr.addColorStop(0.462, "#3f5a3e");
      gr.addColorStop(0.488, "#a8763f");
      gr.addColorStop(0.502, "#ffc070");
      gr.addColorStop(0.516, "#8a5a34");
      gr.addColorStop(0.56, "#262017");
      gr.addColorStop(0.70, "#0c1310");
      gr.addColorStop(1.00, "#08100d");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      /* stars in the upper sky */
      for (let i = 0; i < 190; i++) {
        const y = Math.pow(rnd(), 1.5) * 190;
        const x = rnd() * W;
        const a = (0.2 + rnd() * 0.65) * (1 - y / 220);
        const s = rnd() < 0.1 ? 2 : 1;
        g.fillStyle = "rgba(" + (205 + Math.floor(rnd() * 45)) + "," + (222 + Math.floor(rnd() * 28)) + ",255," + a.toFixed(2) + ")";
        g.fillRect(x, y, s, s);
      }
      /* the low sun and its halo */
      const sx = 0.7495 * W, sy = 0.492 * H;
      const halo = g.createRadialGradient(sx, sy, 0, sx, sy, 150);
      halo.addColorStop(0.00, "rgba(255,246,222,1)");
      halo.addColorStop(0.07, "rgba(255,225,160,.98)");
      halo.addColorStop(0.14, "rgba(255,186,100,.72)");
      halo.addColorStop(0.34, "rgba(255,140,62,.28)");
      halo.addColorStop(0.66, "rgba(240,110,50,.09)");
      halo.addColorStop(1.00, "rgba(240,110,50,0)");
      g.fillStyle = halo; g.fillRect(0, 0, W, H);
      /* soft blocky cloud bands near the horizon */
      for (let i = 0; i < 14; i++) {
        const w = 60 + rnd() * 150, h = 4 + rnd() * 7;
        const x = rnd() * W, y = 190 + rnd() * 52;
        g.fillStyle = rnd() < 0.5 ? "rgba(8,24,24,.34)" : "rgba(255,170,96,.16)";
        g.fillRect(x, y, w, h);
      }
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.minFilter = T.LinearFilter; t.magFilter = T.LinearFilter;
      return t;
    }

    function dotTex() {
      const c = document.createElement("canvas"); c.width = 32; c.height = 32;
      const g = c.getContext("2d");
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.35, "rgba(255,255,255,.85)");
      gr.addColorStop(0.7, "rgba(255,255,255,.22)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      const t = new T.CanvasTexture(c);
      return t;
    }

    function facadeTex(base, litA, litB, density) {
      const c = document.createElement("canvas"); c.width = 64; c.height = 128;
      const g = c.getContext("2d");
      g.fillStyle = base; g.fillRect(0, 0, 64, 128);
      g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(0, 0, 64, 6);
      for (let y = 11; y < 124; y += 10) {
        for (let x = 5; x < 62; x += 9) {
          if (rnd() < density) g.fillStyle = rnd() < 0.7 ? litA : litB;
          else g.fillStyle = "rgba(3,10,12,.82)";
          g.fillRect(x, y, 5, 6);
        }
      }
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.magFilter = T.NearestFilter;
      return t;
    }

    function addTowers(box, tex, count, place) {
      const mat = new T.MeshBasicMaterial({ map: tex, color: 0xffffff, fog: true });
      const im = new T.InstancedMesh(box, mat, count);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color();
      for (let i = 0; i < count; i++) {
        const b = place(i);
        p.set(b.x, b.h / 2 - 0.2, b.z); s.set(b.w, b.h, b.d); e.set(0, b.ry || 0, 0); q.setFromEuler(e);
        m4.compose(p, q, s); im.setMatrixAt(i, m4);
        const k = 0.62 + rnd() * 0.38;
        col.setRGB(k, k, k);
        im.setColorAt(i, col);
        if (b.light && tops) tops.push(b.x, b.h + 0.6, b.z);
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.frustumCulled = false;
      root.add(im);
      return im;
    }

    function build() {
      root = new T.Group(); root.name = "titleBg";
      const dot = dotTex();
      sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), new T.MeshBasicMaterial({ map: skyTex(), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }));
      sky.renderOrder = -100; sky.frustumCulled = false;
      root.add(sky);
      /* ground */
      const ground = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshBasicMaterial({ color: lin("#15221d"), fog: true }));
      ground.rotation.x = -Math.PI / 2; ground.position.y = -0.25;
      root.add(ground);
      /* block skyline: a far band in front of the sun, then the mid-city
         canyon walls left and right with the centre left open to the sunset */
      const box = new T.BoxGeometry(1, 1, 1);
      tops = [];
      const farTex = facadeTex("#0e2023", "#ffd27a", "#ffb057", 0.14);
      const midTex = facadeTex("#14282b", "#ffe0a0", "#ffbe6a", 0.18);
      const nearTex = facadeTex("#1a2e30", "#ffe6b0", "#ffc880", 0.22);
      /* the street corridor stays open down the middle so the low sun and
         the amber horizon read between the two canyon walls */
      addTowers(box, farTex, 96, () => {
        const side = rnd() < 0.5 ? -1 : 1;
        const x = side * (24 + rnd() * 150), z = -190 - rnd() * 70;
        const w = 10 + rnd() * 16, h = 18 + rnd() * 44;
        return { x: x, z: z, w: w, d: 8 + rnd() * 10, h: h, light: rnd() < 0.25 };
      });
      addTowers(box, midTex, 128, () => {
        const side = rnd() < 0.5 ? -1 : 1;
        const x = side * (27 + rnd() * 82), z = -12 - rnd() * 150;
        const w = 7 + rnd() * 9, h = 8 + rnd() * 20 + (-z) * 0.08;
        return { x: x, z: z, w: w, d: 7 + rnd() * 9, h: h, ry: (rnd() - 0.5) * 0.25, light: rnd() < 0.2 };
      });
      addTowers(box, nearTex, 26, () => {
        const side = rnd() < 0.5 ? -1 : 1;
        const x = side * (30 + rnd() * 26), z = 10 - rnd() * 26;
        return { x: x, z: z, w: 7 + rnd() * 8, d: 7 + rnd() * 8, h: 4 + rnd() * 8, ry: (rnd() - 0.5) * 0.3, light: false };
      });
      /* street lamps down the dark avenue — warm points that give the lower
         half some depth behind the glass cards */
      {
        const lamps = [];
        for (let i = 0; i < 56; i++) {
          const side = rnd() < 0.5 ? -1 : 1;
          const x = side * (5 + rnd() * 22), z = 26 - rnd() * 190;
          lamps.push(x, 1.6 + rnd() * 0.6, z);
        }
        const lg = new T.BufferGeometry();
        lg.setAttribute("position", new T.BufferAttribute(new Float32Array(lamps), 3));
        root.add(new T.Points(lg, new T.PointsMaterial({ map: dot, color: lin("#ffc27a"), size: 1.4, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: true })));
      }
      /* rooftop aviation lights */
      if (tops.length) {
        const pg = new T.BufferGeometry();
        pg.setAttribute("position", new T.BufferAttribute(new Float32Array(tops), 3));
        root.add(new T.Points(pg, new T.PointsMaterial({ map: dot, color: lin("#ff6a48"), size: 2.0, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: true })));
      }
      /* two far searchlights sweeping the sky */
      function addBeam(x, z, h) {
        const geo = new T.CylinderGeometry(0.7, 5.5, h, 10, 1, true);
        geo.translate(0, h / 2, 0);
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: 0.042, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide }));
        m.position.set(x, -0.2, z);
        root.add(m); beams.push(m);
        return m;
      }
      addBeam(-62, -188, 150);
      addBeam(76, -204, 165);
      /* drifting embers over the street */
      const N = 120;
      dustPos = new Float32Array(N * 3); dustVel = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        dustPos[i * 3] = (rnd() - 0.5) * 80; dustPos[i * 3 + 1] = 1 + rnd() * 34; dustPos[i * 3 + 2] = 40 - rnd() * 110;
        dustVel[i] = 0.5 + rnd() * 1.1;
      }
      const dg = new T.BufferGeometry();
      dg.setAttribute("position", new T.BufferAttribute(dustPos, 3));
      dust = new T.Points(dg, new T.PointsMaterial({ map: dot, color: 0xffcf8a, size: 0.9, transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: true }));
      dust.frustumCulled = false;
      root.add(dust);
    }

    function pose(a) {
      camera.position.set(Math.sin(a * 0.09) * 3.0, 16.2 + Math.sin(a * 0.06) * 0.8, 48 + Math.cos(a * 0.07) * 1.4);
      camera.lookAt(Math.sin(a * 0.05) * 3.5, 9.4 + Math.sin(a * 0.045) * 0.5, -80);
      if (sky) sky.position.copy(camera.position);
      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        b.rotation.z = 0.32 + Math.sin(a * 0.23 + i * 2.1) * 0.24;
        b.rotation.x = -0.12 + Math.cos(a * 0.17 + i * 1.3) * 0.1;
      }
    }

    function frame(now) {
      if (!root || root.parent !== scene) return;
      if (reduce) { pose(0); return; }
      const t = now * 0.001;
      if (!lastT) lastT = t;
      const dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
      phase += dt;
      pose(phase);
      if (dustPos) {
        for (let i = 0; i < dustVel.length; i++) {
          let y = dustPos[i * 3 + 1] + dustVel[i] * dt;
          dustPos[i * 3] += Math.sin(phase * 0.6 + i) * dt * 0.5;
          if (y > 37) y = 1;
          dustPos[i * 3 + 1] = y;
        }
        dust.geometry.attributes.position.needsUpdate = true;
      }
    }

    function show() {
      if (!root) build();
      if (root.parent !== scene) scene.add(root);
      /* the stage's own backdrop and fog must not bleed into the lobby */
      scene.background = null;
      scene.fog = new T.Fog(lin("#1a1e16"), 90, 330);
      renderer.setClearColor(0x0a1210, 1);
      camera.fov = 56; camera.near = 0.12; camera.far = 420; camera.updateProjectionMatrix();
      lastT = 0;
      pose(reduce ? 0 : phase);
      window.__titleBg = { on: true };
    }

    function hide() {
      if (root && root.parent === scene) scene.remove(root);
      scene.fog = null;
      renderer.setClearColor(0x8ec7ee, 1);
      window.__titleBg = { on: false };
    }

    return { show: show, hide: hide, frame: frame, active: function () { return !!(root && root.parent === scene); } };
  })();

  const player = new T.Object3D();
  player.visible = false;
  scene.add(player);

  /* ---- the small slice of context rail.js needs ---- */
  const L = { W: 172, items: [], coins: [], firebars: [], def: { id: "1-1" } };
  const G = { score: 0 };
  const LT = { hemi, amb, key, moon, rim };

  function popScore(n, at) {
    const el = document.createElement("div");
    el.className = "mgPop" + (n < 0 ? " bad" : "");
    el.textContent = (n > 0 ? "+" : "") + n;
    document.body.appendChild(el);
    let sx = innerWidth * 0.55, sy = innerHeight * 0.42;
    if (at && typeof at.x === "number" && typeof at.y === "number") {
      sx = at.x; sy = at.y;
    } else {
      const v = new T.Vector3(0, 1.6, -8);
      v.project(camera);
      sx = (v.x * 0.5 + 0.5) * innerWidth;
      sy = (-v.y * 0.5 + 0.5) * innerHeight;
    }
    el.style.left = Math.max(24, Math.min(innerWidth - 24, sx)) + "px";
    el.style.top = Math.max(40, Math.min(innerHeight - 60, sy)) + "px";
    setTimeout(() => { el.remove(); }, 820);
  }

  const ctx = {
    scene: scene,
    camera: camera,
    renderer: renderer,
    L: L,
    G: G,
    LT: LT,
    player: player,
    pl: { inv: 0 },
    enemies: [],
    snd: function (name) {
      try { if (name === "hurt" && window.GunSFX) window.GunSFX.hit(); } catch (e) {}
    },
    addScore: function (n, x) {
      G.score = Math.max(0, G.score + (Math.round(n) || 0)); /* penalties floor at 0 */
      popScore(n | 0, x);
    },
    setState: function () {},
    hitFlash: function () {}
  };
  window.__railCtx = ctx;
  window.__shadowInfo = window.__shadowInfo || null;
  window.__setShadow = applyShadow;
  window.__pickShadow = pickShadow;
  window.__perfInfo = function () {
    return { mobile: MOBILE, cap: PR_CAP, scale: prScale, pr: renderer.getPixelRatio(),
             auto: window.__prAuto || "", shadow: window.__shadowInfo };
  };

  /* ---- frame loop ---- */
  function tick() {
    requestAnimationFrame(tick);
    if (state.mode === "load") return; /* (v151) loadStage() draws what it needs */
    /* (v138) 🔋 30fps battery saver (pause menu): every other display frame
       is skipped, so a 60 Hz phone draws ~30 times a second. RAIL.frame
       measures its own dt, so game speed is unchanged. */
    if (window.__srnSaver) {
      const tn = performance.now();
      if (tn - (tick._sv || 0) < 28) return;
      tick._sv = tn;
    }
    /* (v107) the title theme starts once gun-sfx.js has loaded (it is
       included after this file); a suspended AudioContext resumes on the
       first tap through gun-sfx's own wake listeners. */
    if (!tick._menuBgm && state.mode === "title" && window.GunSFX) {
      tick._menuBgm = 1;
      titleMusic();
    }
    if (state.mode === "play" && window.RAIL && window.RAIL.active) {
      try {
        window.RAIL.frame(ctx);
        window.__frameErrN = 0;
      } catch (err) {
        if (!window.__frameErr) window.__frameErr = String(err && err.stack || err);
        /* (v81) the loop used to swallow the first frame error and keep
           running with a frozen screen and no explanation. Ten failed
           frames in a row is a real freeze: say so, and offer a reload. */
        window.__frameErrN = (window.__frameErrN || 0) + 1;
        if (window.__frameErrN === 10 && !document.getElementById("mgFrameErr")) {
          try {
            var d = document.createElement("div");
            d.id = "mgFrameErr";
            d.innerHTML = ko ? "<p>화면 오류가 발생했어요</p><button type=\"button\">새로고침</button>" : "<p>Something went wrong with the display</p><button type=\"button\">Reload</button>";
            d.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99;padding:16px 20px;border-radius:14px;background:rgba(10,16,10,.94);border:2px solid #e8432c;color:#fff;font:700 15px/1.4 Pretendard,system-ui,sans-serif;text-align:center";
            d.querySelector("button").style.cssText = "margin-top:10px;min-height:44px;padding:0 22px;border-radius:10px;border:0;background:#e8c860;color:#1a1406;font:900 15px/1 Pretendard,system-ui,sans-serif;cursor:pointer";
            d.querySelector("button").addEventListener("click", function () { location.reload(); });
            document.body.appendChild(d);
          } catch (e2) {}
        }
      }
      /* a low winter sun from the right-front, fixed in the sky: no shadow
         camera follows the player any more, so no shadow box crosses the
         street with them (v117). */
      const sun = window.__mgSun || SUN;
      key.position.set(sun[0], sun[1], sun[2]);
      key.target.position.set(0, 0, 10);
      key.target.updateMatrixWorld();
      { const L = Math.hypot(sun[0], sun[1], sun[2]) || 1; window.__mgSunDir = { x: sun[0] / L, y: sun[1] / L, z: sun[2] / L }; }
      rim.position.set(camera.position.x - 6, 10, camera.position.z - 26);
    }
    const nowT = performance.now();
    /* (v77) P5 — a menu is a still. After an operation the battlefield used to
       be re-rendered through the whole post chain at 60 Hz while the player sat
       reading the menu, heating the phone before the next stage even started.
       Outside play the frame is drawn about eight times a second, which keeps
       the title screen alive and costs almost nothing. */
    const menuStill = state.mode !== "play";
    /* (v106) the title diorama is a light scene that wants to breathe: it is
       stepped and drawn at ~30 fps while the title is up, then put away */
    const titleLive = state.mode === "title" && TitleBg.active();
    if (titleLive) { try { TitleBg.frame(nowT); } catch (err) { if (!window.__titleBgErr) window.__titleBgErr = String(err); } }
    if (!menuStill || tick._mode !== state.mode || nowT - (tick._menuT || 0) > (titleLive ? 33 : 120)) {
      tick._menuT = nowT;
      tick._mode = state.mode;
      /* the one and only matrix walk of the frame (scene.autoUpdate is off) */
      scene.updateMatrixWorld(true);
      if (window.MGPost) {
        if (state.mode === "play") window.MGPost.sample(nowT - (tick._t || nowT));
        window.MGPost.render(renderer, scene, camera);
      } else renderer.render(scene, camera);
      window.__mgTitleDrawn = 1;
    }
    /* (v89) resolution is never lowered to buy frames (owner's rule):
       prScale stays 1. (v122) post quality is now the player's 보통/낮음
       choice (post.js mid/low); the shadow tier stays as before. */
    if (state.mode === "play") {
      const dt = nowT - (tick._pt || nowT);
      tick._pt = nowT;
      if (dt > 0 && dt < 250) {
        arAcc += dt; arN++;
        if (arN >= 60) {
          const avg = arAcc / arN;
          arAcc = 0; arN = 0;
          let to = prScale;
          if (prScale < 1) to = Math.min(1, prScale + 0.1); /* recover only */
          if (to !== prScale) {
            prScale = to;
            resize();
            window.__prAuto = pixelRatio().toFixed(2) + "@" + avg.toFixed(1);
          }
        }
      }
    }
    tick._t = nowT;
  }
  let arAcc = 0, arN = 0;

  function resize() {
    const w = Math.max(1, window.innerWidth || 1);
    const h = Math.max(1, window.innerHeight || 1);
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    if (window.MGPost) window.MGPost.resize(renderer);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 150));
  if (window.ResizeObserver) {
    try { new ResizeObserver(resize).observe(document.documentElement); } catch (e) {}
  }
  resize();

  /* keep a driver hiccup from turning into a dead black screen */
  /* (v153) a phone short of memory takes the 3D view away first. The mission
     stops at once (nobody dies behind a black screen), and if the view is not
     back in a moment the player gets a button instead of advice. */
  function lostPanel() {
    if (!errEl) return;
    errEl.hidden = false;
    errEl.style.zIndex = "2147483000";   /* over the pause menu it opened */
    errEl.textContent = ko ? "기기 메모리가 부족해 3D 화면이 꺼진 것 같아요. 다른 앱을 닫고 다시 시작해 주세요. 저장된 기록과 보상은 그대로예요."
      : "The 3D view closed, most likely because the device ran low on memory. Close other apps, then restart. Your saved records and rewards are safe.";
    const b = document.createElement("button");
    b.type = "button"; b.id = "mgErrRestart";
    b.textContent = ko ? "다시 시작" : "Restart";
    b.style.cssText = "display:block;width:100%;min-height:48px;margin-top:12px;border:0;border-radius:10px;background:#ffd9cf;color:#3a1b16;font:800 16px/1 inherit;font-family:inherit;cursor:pointer";
    b.addEventListener("click", () => location.reload());
    errEl.appendChild(b);
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    window.__glLost = (window.__glLost || 0) + 1;
    try {
      const pb = document.getElementById("railPause");
      if (state.mode === "play" && pb && !document.getElementById("railPauseMenu") && !document.getElementById("railResult")) pb.dispatchEvent(new (window.PointerEvent || window.Event)("pointerdown", { bubbles: true, cancelable: true }));
    } catch (err) {}
    if (canvas.__lostT) clearTimeout(canvas.__lostT);
    canvas.__lostT = setTimeout(() => {
      if (!renderer.getContext().isContextLost()) return;
      lostPanel();
    }, 1500);
  }, false);
  canvas.addEventListener("webglcontextrestored", () => {
    if (canvas.__lostT) clearTimeout(canvas.__lostT);
    if (errEl) errEl.hidden = true;
    resize();
  }, false);

  /* ---- (v107) title / menu BGM: the dusk city theme (gun-sfx.js menu()) ---- */
  function titleMusic() {
    try {
      if (state.mode !== "title" || window.__mgSound === false) return;
      if (window.GunSFX && window.GunSFX.menu) window.GunSFX.menu(true);
    } catch (e) {}
  }

  /* ---- title → mission → result ---- */
  function unlock() {
    try { window.GunSFX && window.GunSFX.unlock(); } catch (e) {}
  }

  /* (v151) a mission opens behind the loading screen: files first, then the
     stage, then the work that used to stall the first seconds of the intro
     (rail.js settle()). The mission's clock, story and music start when the
     curtain lifts. ?load=0 = the old direct start. */
  const LOAD_OFF = /[?&]load=0/.test(location.search);
  function play(stageId) {
    if (state.mode === "load") return;
    if (LOAD_OFF || !window.MGLoad || !window.RAIL || !window.RAIL.settle) { playNow(stageId); return; }
    unlock(); /* must stay inside the tap */
    state.mode = "load";
    const id = stageId || 1, LD = window.MGLoad;
    let info = null;
    try { info = window.MGMenu && window.MGMenu.info && window.MGMenu.info(id); } catch (e) {}
    LD.show(info);
    if (titleEl) titleEl.classList.remove("show");
    document.documentElement.classList.add("mg-playing");
    loadStage(id, LD).catch((err) => {
      window.__loadErr = String(err && err.stack || err);
      LD.hide();
      state.mode = "title";
      if (id === state.retry) { state.retry = null; toTitle(); fail(); return; }
      state.retry = id;
      playNow(id);
    });
  }
  async function loadStage(id, LD) {
    const t0 = performance.now(), log = window.__srnLoad = { stage: id }, R = window.RAIL;
    const mark = (k) => { log[k] = Math.round(performance.now() - t0); };
    memNote(id);
    LD.set(0.06);
    await LD.paint();
    /* the soldiers' rig and skins started loading with the page */
    await LD.wait(4000, 6000, (k) => LD.set(0.06 + k * 0.06));
    mark("boot");
    TitleBg.hide();
    LD.set(0.4, 1500);
    await LD.paint();
    if (!R.begin(ctx, id, { hold: true })) throw new Error("begin");
    mark("built");
    LD.set(0.42);
    await LD.paint();
    log.all = await LD.wait(8000, 20000, (k) => LD.set(0.42 + k * 0.28));
    mark("files");
    log.steps = [];
    for (const it = R.settle(ctx); ;) {
      const ts = performance.now(), s = it.next();
      log.steps.push(Math.round(performance.now() - ts));
      if (s.done) break;
      LD.set(0.7 + s.value * 0.29);
      await LD.paint();
    }
    mark("settled");
    LD.set(1, 120);
    await LD.visible();
    state.retry = null;
    state.mode = "play";
    tick._pt = tick._t = 0;
    R.go(ctx);
    await LD.paint();
    LD.hide();
    mark("live");
  }
  function memNote(stageId) {
    try { const m = memProbe(); m.stage = stageId; window.__srnMemLog.push(m); if (window.__srnMemLog.length > 12) window.__srnMemLog.shift(); } catch (e) {}
  }
  function playNow(stageId) {
    memNote(stageId);
    unlock();
    TitleBg.hide();
    if (titleEl) titleEl.classList.remove("show");
    document.documentElement.classList.add("mg-playing");
    state.mode = "play";
    let ok = false;
    try { ok = !!(window.RAIL && window.RAIL.begin(ctx, stageId || 1)); } catch (err) { window.__beginErr = String(err && err.stack || err); }
    if (!ok) {
      state.mode = "title";
      if (titleEl) titleEl.classList.add("show");
      fail();
    }
  }

  function toTitle() {
    state.mode = "title";
    try { window.RAIL && window.RAIL.pause(); } catch (e) {}
    try { window.RAIL && window.RAIL.sideLeave && window.RAIL.sideLeave(); } catch (e) {}
    /* (v106) put the last battlefield away so the title diorama takes the
       canvas back instead of a frozen street showing through the glass */
    try { window.RAIL && window.RAIL.menuClear && window.RAIL.menuClear(); } catch (e) {}
    document.documentElement.classList.remove("mg-playing");
    try { window.MGMenu && window.MGMenu.refresh(); } catch (e) {}
    TitleBg.show();
    if (titleEl) titleEl.classList.add("show");
    if (titleEl) titleEl.scrollTop = 0;
    titleMusic();
  }

  /* a still of the battlefield for the result card: render now and copy the
     frame out before the browser clears the drawing buffer */
  function snap(maxW) {
    try {
      scene.updateMatrixWorld(true);
      if (window.MGPost) window.MGPost.render(renderer, scene, camera); else renderer.render(scene, camera);
      const w = Math.min(maxW || 1080, canvas.width), h = Math.round(canvas.height * (w / canvas.width));
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d").drawImage(canvas, 0, 0, w, h);
      return c;
    } catch (e) { return null; }
  }

  /* (v140) memory probe: one call shows what the GPU and JS heap hold right
     now, so a long session or a stage switch can be checked for leaks.
     window.__srnMem() → { geometries, textures, programs, calls, triangles,
     sceneObjects, heapMB (Chrome only), at }. Also kept as a short history
     (last 12, one per stage start) in window.__srnMemLog. */
  function memProbe() {
    const out = { at: Math.round(performance.now() / 1000) };
    try {
      const i = renderer && renderer.info;
      if (i) {
        out.geometries = i.memory.geometries; out.textures = i.memory.textures;
        out.programs = i.programs ? i.programs.length : 0;
        out.calls = i.render.calls; out.triangles = i.render.triangles;
      }
      let n = 0; if (scene) scene.traverse(() => { n++; }); out.sceneObjects = n;
      const pm = performance.memory; if (pm) out.heapMB = Math.round(pm.usedJSHeapSize / 1048576);
    } catch (e) { out.err = String(e && e.message || e); }
    return out;
  }
  window.__srnMem = memProbe;
  window.__srnMemLog = [];
  window.MG = {
    get state() { return state.mode; },
    ctx: ctx,
    play: function (id) { window.__bossRun = 0; play(id); },
    playStage: function (id) { window.__bossRun = 0; play(id); },
    /* (v154) a boss met again, alone: practice rules, nothing recorded */
    playBoss: function (id) { window.__bossRun = +id || 0; play(+id || 6); },
    /* (v85) 기지 방어 작전 — the endless base defence is not a mission id, it is
       a stage built beside the campaign (rail.js setStage("sv")) */
    playSurvival: function () { window.__bossRun = 0; play("sv"); },
    /* (v157) 사격장: a stage built beside the campaign, like the base defence */
    playRange: function (gun) { window.__bossRun = 0; window.__rangeGun = gun || "pistol"; play("rg"); },
    /* (v159) 저격 작전 */
    playSniper: function () { window.__bossRun = 0; play("sn"); },
    playAgain: function () { play(window.RAIL && window.RAIL.stage ? window.RAIL.stage : 1); },
    toTitle: toTitle,
    snap: snap
  };

  document.addEventListener("gesturestart", (e) => e.preventDefault());

  /* first paint of the empty stage so the canvas is never a black hole */
  scene.updateMatrixWorld(true);
  TitleBg.show();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
})();
