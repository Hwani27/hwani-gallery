/* ===== 부장님 몰래 딴짓하기 — 복셀 3D 공통 빌더 =====
   Three.js(로컬 r128) 위에서 블록 캐릭터·사무실·미니게임 소품을 만든다.
   외부 CDN·이미지 의존 없음. 모든 텍스처는 canvas로 즉석 생성. */
var VX = (function () {
  'use strict';

  var geoCache = {};
  var matCache = {};

  function boxGeo(w, h, d) {
    var k = w.toFixed(3) + 'x' + h.toFixed(3) + 'x' + d.toFixed(3);
    if (!geoCache[k]) geoCache[k] = new THREE.BoxGeometry(w, h, d);
    return geoCache[k];
  }

  /* cast3d.js clothTex — 64² canvas, one texture per color+pattern, shared by every box.
     1 fabric noise, 2 quilted suit, 3 hair streaks, 5 leather. */
  var clothCache = {};
  function clothTex(color, pattern) {
    var key = (color >>> 0).toString(16) + ':' + pattern;
    if (clothCache[key]) return clothCache[key];
    var c = new THREE.Color(color);
    var cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    var g = cv.getContext('2d');
    var img = g.createImageData(64, 64);
    var d = img.data;
    var r = Math.round(c.r * 255), gc = Math.round(c.g * 255), b = Math.round(c.b * 255);
    for (var y = 0; y < 64; y++) {
      for (var x = 0; x < 64; x++) {
        var n = ((x * 13 + y * 7) % 17) - 8;
        var k = 1;
        if (pattern === 2) k = (x % 16 < 2 || y % 16 < 2) ? 0.82 : 1;
        else if (pattern === 3) k = 0.85 + (((y / 3) | 0) % 3) * 0.08;
        else if (pattern === 5) k = 0.9 + ((((x / 4) + (y / 4)) | 0) % 2) * 0.12;
        else k = 1 + n * 0.012;
        var i = (y * 64 + x) * 4;
        d[i] = Math.max(0, Math.min(255, r * k));
        d[i + 1] = Math.max(0, Math.min(255, gc * k));
        d[i + 2] = Math.max(0, Math.min(255, b * k));
        d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    clothCache[key] = tex;
    return tex;
  }

  function mat(color, o) {
    o = o || {};
    var rough = o.rough == null ? 0.88 : o.rough;
    var metal = o.metal || 0;
    var em = o.emissive || 0;
    var ei = o.emissiveIntensity == null ? 1 : o.emissiveIntensity;
    var pat = o.pat || 0;
    /* o.tex / o.tr / o.tm(relief) / o.tint — CC0 실사 텍스처(textures.js) 요청 */
    var txKey = o.tex ? ('#' + o.tex + '|' + (o.tr ? o.tr[0] + ',' + o.tr[1] : '1,1') + '|' + (o.tm || 'both') + '|' + (o.tint || 0)) : '';
    var off = o.offset ? 1 : 0;
    var key = [pat ? ('cloth:' + color + ':' + pat) : color, rough, metal, em, ei, o.opacity == null ? 1 : o.opacity, off].join('|') + txKey;
    if (!matCache[key]) {
      var m = new THREE.MeshStandardMaterial({
        color: pat ? 0xffffff : color,
        roughness: rough,
        metalness: metal,
        map: pat ? clothTex(color, pat) : null,
        polygonOffset: !!o.offset,
        polygonOffsetFactor: o.offset ? -1.5 : 0,
        polygonOffsetUnits: o.offset ? -2 : 0
      });
      if (m.color.convertSRGBToLinear) m.color.convertSRGBToLinear();
      if (o.emissive) {
        m.emissive = new THREE.Color(em);
        if (m.emissive.convertSRGBToLinear) m.emissive.convertSRGBToLinear();
        m.emissiveIntensity = ei;
      }
      if (o.opacity != null && o.opacity < 1) { m.transparent = true; m.opacity = o.opacity; }
      if (o.tex && window.TX) TX.want(m, o.tex, o.tr, o.tm, o.tint);
      matCache[key] = m;
    }
    return matCache[key];
  }

  function box(parent, w, h, d, color, x, y, z, o) {
    o = o || {};
    var material = (color && color.isMaterial) ? color : mat(color, o);
    var m = new THREE.Mesh(boxGeo(w, h, d), material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = o.cast !== false;
    m.receiveShadow = o.receive !== false;
    parent.add(m);
    return m;
  }

  // Thin face details (eyes, tie stripe, badge) get real thickness plus a
  // depth offset so they stop flickering against the voxel they sit on.
  function decal(parent, w, h, d, color, x, y, z, o) {
    var opt = { offset: true, cast: false };
    if (o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) opt[k] = o[k]; }
    return box(parent, w, h, Math.max(d, 0.03), color, x, y, z, opt);
  }

  // 아래로 매달리는 팔다리 피벗(회전축이 위쪽 관절)
  function limb(parent, w, h, d, color, x, y, z, o) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    box(g, w, h, d, color, 0, -h / 2, 0, o);
    return g;
  }

  function pivot(parent, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    draw(g, w, h);
    var t = new THREE.CanvasTexture(c);
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  /* ---------- 3D 캔버스 글자 (간판 · 이름표 · 말풍선) ----------
     게임의 다른 화면처럼 현재 언어로 그린다 (shared/i18n.js 의 I18N.t).
     글꼴은 Pretendard 우선 — 일본어·번체 중국어 모드에서는 i18n.js 가 같은 패밀리의
     한자·가나 범위를 작은 전용 폰트(KaltoeJP · KaltoeTC)로 바꿔 끼운다.
     한국어 모드에서는 I18N.t 가 그대로 돌려주므로 동작이 달라지지 않는다. */
  var TEXT_FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans JP","Noto Sans TC",sans-serif';
  function trText(s) {
    try { return (window.I18N && I18N.t) ? I18N.t(s) : s; } catch (e) { return s; }
  }
  function setFont(g, weight, px) { g.font = weight + ' ' + px + 'px ' + TEXT_FONT; }
  /* 영어처럼 긴 번역이 간판·이름표 밖으로 넘치지 않게 글자 크기를 줄여 폭에 맞춘다 */
  function fitFont(g, text, weight, basePx, maxW, minPx) {
    var px = basePx;
    setFont(g, weight, px);
    try {
      while (px > minPx && g.measureText(text).width > maxW) { px -= 1; setFont(g, weight, px); }
    } catch (e) {}
    return px;
  }
  /* 웹폰트가 늦게 준비되면 그 폰트로 한 번 더 그려 텍스처를 갱신한다 (fallback 글꼴 · 두부 글자 방지) */
  function redrawOnFont(weight, px, text, tex, paint) {
    try {
      if (typeof document === 'undefined' || !document.fonts || !document.fonts.load) return;
      var p = document.fonts.load(weight + ' ' + px + 'px Pretendard', text);
      if (document.fonts.ready) p = p.then(function () { return document.fonts.ready; });
      p.then(function () {
        try { paint(tex.image.getContext('2d')); tex.needsUpdate = true; } catch (e) {}
      }, function () {});
    } catch (e) {}
  }

  // 이름표 스프라이트 (항상 앞에 보이게)
  function label(text, color, o) {
    o = o || {};
    var w = 256, h = 72;
    var shown = trText(text);
    var paint = function (g) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = o.bg || 'rgba(8,12,20,.86)';
      rr(g, 8, 10, w - 16, h - 20, 18); g.fill();
      g.strokeStyle = color || '#ffd24a'; g.lineWidth = 4; g.stroke();
      g.fillStyle = color || '#ffd24a';
      fitFont(g, shown, 800, 34, w - 44, 12);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(shown, w / 2, h / 2 + 1, w - 40);
    };
    var tex = canvasTex(w, h, paint);
    redrawOnFont(800, 34, shown, tex, paint);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    sp.scale.set(o.w || 1.0, (o.w || 1.0) * h / w, 1);
    sp.renderOrder = 30;
    return sp;
  }

  // 말풍선형 경고 스프라이트 (❗)
  function markSprite(kind) {
    var tex = canvasTex(128, 128, function (g) {
      g.clearRect(0, 0, 128, 128);
      g.beginPath(); g.arc(64, 60, 38, 0, Math.PI * 2);
      g.fillStyle = kind === 'q' ? 'rgba(255,210,74,.95)' : 'rgba(255,92,102,.97)';
      g.fill();
      g.lineWidth = 6; g.strokeStyle = 'rgba(10,14,22,.85)'; g.stroke();
      g.fillStyle = '#1a1205';
      g.font = '900 54px system-ui,-apple-system,sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(kind === 'q' ? '?' : '!', 64, 62);
    });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    sp.scale.set(0.34, 0.34, 1);
    sp.renderOrder = 31;
    return sp;
  }

  // ===== 복셀 사람 =====
  // Joints stay put (torso y=0.76, head 0.66, shoulders ±0.34/0.54, hips 0.76)
  // so scene3d walk / scan / caught / type poses keep working.
  // o.pat: canvas cloth from toss-boardgames shared/cast3d.js (1 fabric, 2 quilt).
  //        Shoes and the belt use leather (5), hair uses streaks (3) — 별자국 office skin.
  // o.boss: 잼부장 outfit from that same rig (side part, shirt, tie, pocket square, badge).
  // o: {suit, shirt, tie, skin, hair, pants, shoe, glasses, bald, cap, belly, scale, badge, pat, boss}
  function humanoid(o) {
    o = o || {};
    var s = o.scale || 1;
    var skin = o.skin == null ? 0xf0c49b : o.skin;
    var hair = o.hair == null ? 0x2a231d : o.hair;
    var suit = o.suit == null ? 0x2a3550 : o.suit;
    var shirt = o.shirt == null ? 0xeef2f8 : o.shirt;
    var tie = o.tie == null ? 0xc23b45 : o.tie;
    var pants = o.pants == null ? suit : o.pants;
    var shoe = o.shoe == null ? 0x191a20 : o.shoe;
    var patBase = o.pat || 0;
    var patBy = null;
    if (patBase) {
      patBy = {};
      patBy[shoe] = 5;
      patBy[hair] = 3;
      patBy[0x1f232c] = 5;
    }
    function patFor(color, w, h, d) {
      if (!patBase) return 0;
      if (color === skin || color === 0x24201c || color === 0x8d5b4a) return 0;
      /* Shirt and tie stay solid so the quilt reads as the jacket, not the whole outfit. */
      if (color === shirt || color === tie) return 0;
      if (patBy && Object.prototype.hasOwnProperty.call(patBy, color)) return patBy[color];
      if (Math.max(w, h, d) < 0.12) return 0;
      return patBase;
    }
    function vbox(parent, w, h, d, color, x, y, z, extra) {
      var opt = {
        rough: extra && extra.rough != null ? extra.rough : undefined,
        metal: extra && extra.metal != null ? extra.metal : undefined,
        emissive: extra && extra.emissive != null ? extra.emissive : undefined,
        emissiveIntensity: extra && extra.emissiveIntensity != null ? extra.emissiveIntensity : undefined,
        opacity: extra && extra.opacity != null ? extra.opacity : undefined,
        cast: extra && extra.cast != null ? extra.cast : undefined,
        receive: extra && extra.receive != null ? extra.receive : undefined,
        pat: extra && extra.pat != null ? extra.pat : patFor(color, w, h, d)
      };
      return box(parent, w, h, d, color, x, y, z, opt);
    }

    var root = new THREE.Group();
    var model = new THREE.Group();
    model.scale.setScalar(s);
    root.add(model);

    // 다리 (피벗 = 엉덩이)
    var legPat = patFor(pants, 0.2, 0.66, 0.24);
    var legL = limb(model, 0.2, 0.66, 0.24, pants, -0.13, 0.76, 0, legPat ? { pat: legPat } : null);
    var legR = limb(model, 0.2, 0.66, 0.24, pants, 0.13, 0.76, 0, legPat ? { pat: legPat } : null);
    vbox(legL, 0.26, 0.16, 0.38, shoe, 0, -0.70, 0.07);
    vbox(legR, 0.26, 0.16, 0.38, shoe, 0, -0.70, 0.07);

    // 몸통
    var torso = pivot(model, 0, 0.76, 0);
    vbox(torso, 0.54, 0.62, 0.32, suit, 0, 0.31, 0);
    /* 앞면 층별 Z 깊이(뒤 → 앞): 몸통 0.16 → 셔츠 0.1775~0.2225 → 라펠 0.226~0.266 → 넥타이 0.23~0.27 → 배지·손수건 0.268~0.298 → 배지 무늬 0.295~0.325.
       예전에는 셔츠와 라펠 앞면이 둘 다 z=0.2225 로 똑같아서, 기울어진 라펠이 셔츠와 겹치는 경계에서
       Z-fighting 줄무늬가 깜빡였다(잼대리 등 라펠이 회전한 캐릭터 전부). 층마다 간격을 벌려 앞면이 겹치지 않게 한다. */
    if (o.boss) {
      /* cast3d buildBody, L.boss — same shoulder/hip pivots as the old rig */
      vbox(torso, 0.14, 0.36, 0.045, shirt, 0, 0.42, 0.200);
      if (o.tie !== false) vbox(torso, 0.055, 0.34, 0.04, tie, 0, 0.36, 0.256);
      vbox(torso, 0.07, 0.30, 0.04, suit, -0.145, 0.42, 0.246);
      vbox(torso, 0.07, 0.30, 0.04, suit, 0.145, 0.42, 0.246);
      vbox(torso, 0.07, 0.07, 0.03, 0xf7f4ee, -0.14, 0.50, 0.283, { pat: 0 });
      if (o.badge) {
        vbox(torso, 0.09, 0.12, 0.03, 0xf2f4f8, 0.16, 0.40, 0.283, { pat: 0 });
        decal(torso, 0.09, 0.026, 0.03, o.badge, 0.16, 0.445, 0.310, { pat: 0 });
      }
    } else {
      if (o.belly) vbox(torso, 0.44, 0.26, 0.12, suit, 0, 0.16, 0.18, { rough: 0.92 });
      vbox(torso, 0.20, 0.36, 0.045, shirt, 0, 0.44, 0.200);
      if (o.tie !== false) {
        vbox(torso, 0.10, 0.08, 0.04, tie, 0, 0.55, 0.250);
        vbox(torso, 0.07, 0.30, 0.04, tie, 0, 0.36, 0.256);
      }
      vbox(torso, 0.09, 0.34, 0.04, suit, -0.13, 0.44, 0.246).rotation.z = 0.16;
      vbox(torso, 0.09, 0.34, 0.04, suit, 0.13, 0.44, 0.246).rotation.z = -0.16;
      vbox(torso, 0.58, 0.08, 0.38, 0x1f232c, 0, 0.02, 0);
      vbox(torso, 0.06, 0.06, 0.04, 0xd9c27a, 0, 0.115, 0.210, { metal: 0.6, rough: 0.4, pat: 0 });
      if (o.badge) {
        vbox(torso, 0.09, 0.13, 0.03, 0xf2f4f8, 0.18, 0.40, 0.283, { pat: 0 });
        decal(torso, 0.09, 0.028, 0.03, o.badge, 0.18, 0.44, 0.310, { pat: 0 });
      }
    }

    // 팔 (피벗 = 어깨) — caught / type / walk rotate these groups
    var armL = pivot(torso, -0.34, 0.54, 0);
    vbox(armL, 0.15, 0.56, 0.18, suit, 0, -0.27, 0);
    vbox(armL, 0.19, 0.16, 0.22, skin, 0, o.boss ? -0.58 : -0.6, 0);
    var armR = pivot(torso, 0.34, 0.54, 0);
    vbox(armR, 0.15, 0.56, 0.18, suit, 0, -0.27, 0);
    vbox(armR, 0.19, 0.16, 0.22, skin, 0, o.boss ? -0.58 : -0.6, 0);

    // 머리
    var head = pivot(torso, 0, 0.66, 0);
    vbox(head, 0.46, 0.46, 0.42, skin, 0, 0.23, 0);
    if (o.boss) {
      decal(head, 0.07, 0.08, 0.04, 0x24201c, -0.10, 0.26, 0.248, { pat: 0 });
      decal(head, 0.07, 0.08, 0.04, 0x24201c, 0.10, 0.26, 0.248, { pat: 0 });
      decal(head, 0.024, 0.024, 0.025, 0xf7f4ee, -0.112, 0.278, 0.292, { pat: 0 });
      decal(head, 0.024, 0.024, 0.025, 0xf7f4ee, 0.088, 0.278, 0.292, { pat: 0 });
      decal(head, 0.11, 0.032, 0.04, hair, -0.10, 0.345, 0.248);
      decal(head, 0.11, 0.032, 0.04, hair, 0.10, 0.345, 0.248);
      decal(head, 0.11, 0.032, 0.04, 0x8d5b4a, 0, 0.12, 0.248, { pat: 0 });
      vbox(head, 0.56, 0.14, 0.52, hair, 0, 0.505, 0);
      vbox(head, 0.40, 0.26, 0.07, hair, 0, 0.32, -0.263);
      vbox(head, 0.055, 0.24, 0.32, hair, -0.276, 0.32, 0.02);
      vbox(head, 0.055, 0.24, 0.32, hair, 0.276, 0.32, 0.02);
      vbox(head, 0.14, 0.06, 0.08, hair, 0.20, 0.58, 0.04);
    } else {
      decal(head, 0.06, 0.075, 0.04, 0x24201c, -0.10, 0.26, 0.248, { pat: 0 });
      decal(head, 0.06, 0.075, 0.04, 0x24201c, 0.10, 0.26, 0.248, { pat: 0 });
      decal(head, 0.10, 0.03, 0.04, hair, -0.10, 0.335, 0.248);
      decal(head, 0.10, 0.03, 0.04, hair, 0.10, 0.335, 0.248);
      decal(head, 0.10, 0.03, 0.04, 0x8d5b4a, 0, 0.12, 0.248, { pat: 0 });
      if (!o.bald) {
        vbox(head, 0.54, 0.13, 0.50, hair, 0, 0.50, 0);
        vbox(head, 0.42, 0.26, 0.07, hair, 0, 0.34, -0.26);
        vbox(head, 0.05, 0.22, 0.34, hair, -0.27, 0.34, 0.02);
        vbox(head, 0.05, 0.22, 0.34, hair, 0.27, 0.34, 0.02);
      } else {
        vbox(head, 0.46, 0.08, 0.44, hair, 0, 0.48, 0);
        vbox(head, 0.36, 0.20, 0.07, hair, 0, 0.34, -0.26);
      }
    }
    if (o.cap) {
      vbox(head, 0.54, 0.12, 0.50, o.cap, 0, 0.52, 0);
      vbox(head, 0.44, 0.05, 0.22, o.cap, 0, 0.48, 0.32);
    }
    if (o.glasses) {
      decal(head, 0.15, 0.11, 0.035, 0x232833, -0.105, 0.265, 0.304, { rough: 0.4, metal: 0.3, pat: 0 });
      decal(head, 0.15, 0.11, 0.035, 0x232833, 0.105, 0.265, 0.304, { rough: 0.4, metal: 0.3, pat: 0 });
      decal(head, 0.06, 0.025, 0.03, 0x232833, 0, 0.27, 0.300, { pat: 0 });
      vbox(head, 0.04, 0.035, 0.20, 0x232833, -0.25, 0.27, 0.10, { cast: false, pat: 0 });
      vbox(head, 0.04, 0.035, 0.20, 0x232833, 0.25, 0.27, 0.10, { cast: false, pat: 0 });
    }
    if (o.mustache) decal(head, 0.14, 0.035, 0.035, hair, 0, 0.175, 0.248);

    var ud = {
      root: root, model: model, torso: torso, head: head,
      legL: legL, legR: legR, armL: armL, armR: armR, s: s
    };
    root.userData = ud;
    return root;
  }

  // 발 위치(월드) — 그림자/배치용
  function feetOffset(root) {
    var v = new THREE.Vector3();
    root.position.clone(v);
    return v;
  }

  // ===== 큐브 파편 =====
  function Burst(scene) {
    this.scene = scene;
    this.list = [];
    this.pool = [];
  }
  Burst.prototype.spawn = function (x, y, z, color, n, o) {
    o = o || {};
    var size = o.size || 0.09, spd = o.speed || 2.4, life = o.life || 0.7;
    n = Math.min(n || 8, 26);
    for (var i = 0; i < n; i++) {
      var m = this.pool.pop();
      if (!m) {
        m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
        m.castShadow = false;
      }
      m.material.color.setHex(color);
      m.scale.setScalar(size * (0.55 + Math.random() * 0.9));
      m.position.set(x, y, z);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.scene.add(m);
      this.list.push({
        m: m, vx: (Math.random() - 0.5) * spd * 2.1, vy: (0.35 + Math.random()) * spd,
        vz: (Math.random() - 0.5) * spd * 2.1, life: life * (0.75 + Math.random() * 0.5),
        age: 0, spin: (Math.random() - 0.5) * 9, base: m.scale.x
      });
    }
  };
  Burst.prototype.update = function (dt) {
    for (var i = this.list.length - 1; i >= 0; i--) {
      var p = this.list[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.scene.remove(p.m);
        this.pool.push(p.m);
        this.list.splice(i, 1);
        continue;
      }
      p.vy -= 8.5 * dt;
      p.m.position.x += p.vx * dt;
      p.m.position.y += p.vy * dt;
      p.m.position.z += p.vz * dt;
      if (p.m.position.y < 0.03) { p.m.position.y = 0.03; p.vy *= -0.32; p.vx *= 0.7; p.vz *= 0.7; }
      p.m.rotation.x += p.spin * dt;
      p.m.rotation.z += p.spin * 0.6 * dt;
      var k = 1 - p.age / p.life;
      p.m.scale.setScalar(p.base * Math.max(0.15, k));
    }
  };

  // 사무실 바닥 타일 텍스처
  function tileTex() {
    return canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#39465b'; g.fillRect(0, 0, w, h);
      var n = 4, s = w / n;
      for (var y = 0; y < n; y++) {
        for (var x = 0; x < n; x++) {
          var odd = (x + y) % 2;
          g.fillStyle = odd ? '#334053' : '#3b4960';
          g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
          g.fillStyle = 'rgba(255,255,255,.03)';
          g.fillRect(x * s + 2, y * s + 2, s - 4, 3);
        }
      }
      g.strokeStyle = 'rgba(10,14,20,.35)'; g.lineWidth = 3;
      for (var i = 0; i <= n; i++) {
        g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke();
        g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke();
      }
    });
  }

  function textTex(text, o) {
    o = o || {};
    var w = o.w || 512, h = o.h || 128;
    var shown = trText(text);
    var maxW = o.maxW || (w - 44);   // 간판 옆에 다른 물체가 겹치는 경우 o.maxW 로 글자 폭을 좁힌다
    var fm = /^(\d+)\s+(\d+(?:\.\d+)?)px$/.exec(o.font || '900 64px');
    var weight = fm ? fm[1] : 900, basePx = fm ? +fm[2] : 64;
    var paint = function (g) {
      g.clearRect(0, 0, w, h);
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
      if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || 8; g.strokeRect(4, 4, w - 8, h - 8); }
      g.fillStyle = o.color || '#ffd24a';
      fitFont(g, shown, weight, basePx, maxW, Math.max(12, Math.round(h * 0.3)));
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(shown, w / 2, h / 2 + 2, maxW);
    };
    var tex = canvasTex(w, h, paint);
    redrawOnFont(weight, Math.round(basePx), shown, tex, paint);
    return tex;
  }

  // 5각 별(얇은 돌출)
  function starGeo(r1, r2, depth) {
    var shape = new THREE.Shape();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? r2 : r1;
      var a = i / 10 * Math.PI * 2 - Math.PI / 2;
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: depth || 0.08, bevelEnabled: false });
  }

  function flatText(text, o) {
    o = o || {};
    var tex = textTex(text, o);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(o.wu || 1.6, o.hu || 0.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    return m;
  }

  function roundRect(g, x, y, w, h, r) { rr(g, x, y, w, h, r); }

  /* Office task chair. faceYaw is the direction the sitter looks (local +Z).
     Seat top is y=0.56 so a typing hip (~0.62) rests on the cushion.
     Leather reuses the shared 64px cloth canvas (pattern 5). */
  var CHAIR_LEATHER = 0x2c3544;
  var CHAIR_BASE = 0x232a34;
  function officeChair(parent, x, z, faceYaw) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = faceYaw || 0;
    parent.add(g);
    var leather = { pat: 5, rough: 0.72 };
    box(g, 0.48, 0.1, 0.48, CHAIR_LEATHER, 0, 0.65, 0.02, leather);
    box(g, 0.48, 0.5, 0.08, CHAIR_LEATHER, 0, 1.0, -0.22, leather);
    box(g, 0.08, 0.52, 0.08, CHAIR_BASE, 0, 0.34, 0);
    box(g, 0.56, 0.045, 0.08, CHAIR_BASE, 0, 0.08, 0);
    box(g, 0.08, 0.045, 0.56, CHAIR_BASE, 0, 0.08, 0);
    box(g, 0.08, 0.05, 0.08, 0x141820, 0.22, 0.035, 0.22);
    box(g, 0.08, 0.05, 0.08, 0x141820, -0.22, 0.035, 0.22);
    box(g, 0.08, 0.05, 0.08, 0x141820, 0.22, 0.035, -0.22);
    box(g, 0.08, 0.05, 0.08, 0x141820, -0.22, 0.035, -0.22);
    box(g, 0.4, 0.06, 0.22, CHAIR_BASE, 0, 0.08, 0.42);
    g.userData.seatY = 0.7;
    return g;
  }

  return {
    mat: mat, box: box, limb: limb, pivot: pivot, humanoid: humanoid,
    label: label, mark: markSprite, Burst: Burst, tileTex: tileTex,
    canvasTex: canvasTex, textTex: textTex, flatText: flatText, roundRect: roundRect, starGeo: starGeo,
    officeChair: officeChair
  };
})();
