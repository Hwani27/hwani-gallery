/* 지금 바로 점프 — Phase 3 : 보스 공격 예고(바닥 위험 표시) · 피격/밟기 타격 연출 · 화면 흔들림 설정 (v6.9.13)
 *
 * index.html (ko) 과 en.html (en) 이 함께 부르는 공용 스크립트입니다.
 * 게임 본체(BlockAction 클로저)는 아래 2개 지점에서만 이 파일을 호출합니다.
 *   JP3.tick(refs)                            — 플레이 틱(JP2.tick 직후, 매 틱)
 *   JP3.onOver(kind, el, info, def, G, save)  — 결과/일시정지 오버레이 표시 직후(JP2.onOver 다음)
 *
 * refs = { pl, G, L, enemies, boss, dragon, cam, W3, scene, state, ZP, clock,
 *          spawnParts, dustRing, snd, hitFlash, floatText, banner }
 *
 * 기능
 *  1) 보스 공격 예고(바닥 위험 표시):
 *     - 숲속의 왕/그림자 바로: 돌진(charge) 예고 동안 진행 방향 위험 레인, 점프(jump) 공중에 착지 위험 원
 *     - 실사 바로: wind(돌진 준비) 레인 + 점프 착지 원
 *     - 위더: tele(내려찍기 준비) → 플레이어 예상 착지점 원
 *     - UFO: aim/beam 동안 UFO 아래 수직 빔 위험 열
 *     - 제로(robo58): crouch/leap 착지 원, 폭풍의 군주(skylord): aim 착지 원
 *     - 파파괴물(드래곤): swoop(내려꽂기 준비) 동안 tgt / tgt+dir*3 두 위험 원
 *     예고가 새로 시작될 때 snd("fuse") 소리 단서. 일시정지 메뉴에서 끌 수 있음.
 *  2) 보스 피격 피드백(모든 보스 공통, 체력 감소 감지):
 *     흰 피격 플래시 + 별 파편 + 짧은 넉백(지형에 박힌 보스 제외) + 1~3프레임 히트스톱 + 약한 카메라 흔들림.
 *     체력 50% 이하(또는 네이티브 phase2/3) 진입 시: 충격 링 + 붉은 화면 펄스 + 흔들림 + 분노 스탠서,
 *     보스 체력바에 50% 눈금·퍼센트·분노(🔥) 펄스 표시.
 *  3) 밟기 연출: 스톰프 시 금색 링 + 별 파편, 살아남은 적(가드 등)은 스쿼시 스쿼시 펄스.
 *  4) 착지/급정거/점프 먼지: 부드러운 먼지 퍼프 스프라이트 + 강한 착지 시 먼지 링.
 *  5) 접근성/설정: 일시정지 메뉴에 "화면 흔들림 ON/OFF", "공격 예고 표시 ON/OFF" 버튼 추가(localStorage 저장).
 *     화면 흔들림 OFF 면 cam.shake 를 매 틱 0 으로 되돌립니다.
 *  6) 절차적 BGM 템포 변주는 본체 BGM(jp3Tension)이 담당: 보스 분노/체력 50% 이하·남은 시간 30초 이하·목숨 1에서
 *     BGM 템포가 최대 +9% 오르고, 평소에는 서서히 원래 템포로 돌아옵니다(BGM.update 안에서 계산).
 */
(function () {
  "use strict";

  var EN = false;
  try { EN = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0; } catch (e) {}

  var T = EN ? {
    shake: "Screen shake", tele: "Attack warnings", on: "ON", off: "OFF",
    rage: "ENRAGED", pct: "HP"
  } : ((window.JPL10N && window.JPL10N.jp3) || {
    shake: "화면 흔들림", tele: "공격 예고 표시", on: "켜짐", off: "꺼짐",
    rage: "분노", pct: "체력"
  });

  var SET = { shake: true, tele: true };
  try {
    if (localStorage.getItem("ba_shake3") === "0") SET.shake = false;
    if (localStorage.getItem("ba_tele3") === "0") SET.tele = false;
  } catch (e) {}
  function saveSet() {
    try {
      localStorage.setItem("ba_shake3", SET.shake ? "1" : "0");
      localStorage.setItem("ba_tele3", SET.tele ? "1" : "0");
    } catch (e) {}
  }

  function $(id) { try { return document.getElementById(id); } catch (e) { return null; } }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ======================================================================
     텍스처(캔버스 1회 생성)
     ====================================================================== */
  var TEX = {};
  function mkCanvas(w, h) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; return c;
  }
  function getTex(kind) {
    if (TEX[kind]) return TEX[kind];
    var c = null, t = null, g = null, w = 0, h = 0, i = 0, x = 0, y = 0;
    try {
      if (kind === "lane") {
        w = 256; h = 64; c = mkCanvas(w, h); g = c.getContext("2d");
        g.clearRect(0, 0, w, h);
        g.fillStyle = "rgba(255,255,255,.46)"; g.fillRect(0, 0, w, h);
        for (i = -3; i < 10; i++) {
          x = i * 40;
          g.fillStyle = (i & 1) ? "rgba(255,255,255,.98)" : "rgba(255,255,255,.30)";
          g.beginPath(); g.moveTo(x, h); g.lineTo(x + 22, h); g.lineTo(x + 22 + 30, 0); g.lineTo(x + 30, 0); g.closePath(); g.fill();
        }
        // 진행 방향 셰브론(>)
        g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 6; g.lineCap = "round";
        for (i = 0; i < 3; i++) {
          x = 150 + i * 34;
          g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 16, h / 2); g.lineTo(x, h - 14); g.stroke();
        }
        g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(3, 3); g.lineTo(w - 3, 3); g.stroke();
        g.beginPath(); g.moveTo(3, h - 3); g.lineTo(w - 3, h - 3); g.stroke();
      } else if (kind === "zone") {
        w = 128; h = 128; c = mkCanvas(w, h); g = c.getContext("2d");
        g.clearRect(0, 0, w, h);
        var cx = w / 2, cy = h / 2;
        g.fillStyle = "rgba(255,255,255,.34)"; g.beginPath(); g.arc(cx, cy, 58, 0, 7); g.fill();
        g.strokeStyle = "rgba(255,255,255,1)"; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, 55, 0, 7); g.stroke();
        g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.stroke();
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx - 52, cy); g.lineTo(cx - 18, cy); g.moveTo(cx + 18, cy); g.lineTo(cx + 52, cy); g.stroke();
        g.beginPath(); g.moveTo(cx, cy - 52); g.lineTo(cx, cy - 18); g.moveTo(cx, cy + 18); g.lineTo(cx, cy + 52); g.stroke();
        g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
      } else if (kind === "col") {
        w = 64; h = 256; c = mkCanvas(w, h); g = c.getContext("2d");
        var gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, "rgba(255,255,255,.05)");
        gr.addColorStop(.18, "rgba(255,255,255,.5)");
        gr.addColorStop(.5, "rgba(255,255,255,1)");
        gr.addColorStop(.82, "rgba(255,255,255,.5)");
        gr.addColorStop(1, "rgba(255,255,255,.05)");
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(14, 0); g.lineTo(14, h); g.moveTo(w - 14, 0); g.lineTo(w - 14, h); g.stroke();
        for (i = 0; i < 7; i++) { g.fillStyle = "rgba(255,255,255,.30)"; g.fillRect(18, 20 + i * 36, w - 36, 3); }
      } else if (kind === "star") {
        w = 64; h = 64; c = mkCanvas(w, h); g = c.getContext("2d");
        g.clearRect(0, 0, w, h);
        var sx = w / 2, sy = h / 2, R = 27;
        g.fillStyle = "#ffffff"; g.beginPath();
        for (i = 0; i < 10; i++) {
          var ang = -Math.PI / 2 + i * Math.PI / 5, rr = (i & 1) ? R * 0.44 : R;
          var px = sx + Math.cos(ang) * rr, py = sy + Math.sin(ang) * rr;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath(); g.fill();
        var sg = g.createRadialGradient(sx, sy, 0, sx, sy, R);
        sg.addColorStop(0, "rgba(255,255,255,.9)"); sg.addColorStop(1, "rgba(255,255,255,0)");
        g.globalCompositeOperation = "lighter"; g.fillStyle = sg; g.fillRect(0, 0, w, h);
      } else if (kind === "puff") {
        w = 64; h = 64; c = mkCanvas(w, h); g = c.getContext("2d");
        g.clearRect(0, 0, w, h);
        var pg = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
        pg.addColorStop(0, "rgba(255,255,255,.95)");
        pg.addColorStop(.45, "rgba(255,255,255,.55)");
        pg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = pg; g.fillRect(0, 0, w, h);
        g.fillStyle = "rgba(255,255,255,.28)";
        g.beginPath(); g.arc(w * .36, h * .42, w * .17, 0, 7); g.fill();
        g.beginPath(); g.arc(w * .62, h * .56, w * .15, 0, 7); g.fill();
      }
      if (c) { t = new THREE.CanvasTexture(c); t.anisotropy = 2; TEX[kind] = t; }
    } catch (e) { TEX[kind] = null; }
    return TEX[kind];
  }

  /* ======================================================================
     3D 풀 (마커 · 별 파편 · 먼지 · 충격 링)
     ====================================================================== */
  var P = null;
  var S = {
    t: 0, ZP: 0.22, refs: null,
    lastBossHp: null, lastBossRef: null, lastDragonHp: null,
    lastStomps: 0, pInit: false, prevGround: true, prevVy: 0, prevVx: 0,
    teleKey: "", wantDbg: [],
    fx: { stars: 0, puffs: 0, rings: 0, hits: 0, stomps: 0, rage: 0, tele: 0 }
  };

  function ensurePool(scene) {
    if (P && P.scene === scene) return P;
    if (P && P.scene && P.root) { try { P.scene.remove(P.root); } catch (e) {} }
    P = null;
    try {
      var root = new THREE.Group();
      root.name = "jp3fx";
      var laneT = getTex("lane"), zoneT = getTex("zone"), colT = getTex("col"), starT = getTex("star"), puffT = getTex("puff");
      var plane1 = new THREE.PlaneGeometry(1, 1);
      var zoneGeo = new THREE.CircleGeometry(1, 36);
      var Pn = { scene: scene, root: root, lanes: [], zones: [], cols: [], stars: [], puffs: [], rings: [], si: 0, pi: 0, ri: 0 };
      var i = 0, m = null;
      for (i = 0; i < 3; i++) {
        m = new THREE.Mesh(plane1, new THREE.MeshBasicMaterial({ map: laneT, color: 0xff5a2a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
        m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 60; m.userData = { t: 0 };
        root.add(m); Pn.lanes.push(m);
      }
      for (i = 0; i < 6; i++) {
        m = new THREE.Mesh(zoneGeo, new THREE.MeshBasicMaterial({ map: zoneT, color: 0xff3a2a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
        m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 61; m.userData = { t: 0 };
        root.add(m); Pn.zones.push(m);
      }
      for (i = 0; i < 2; i++) {
        m = new THREE.Mesh(plane1, new THREE.MeshBasicMaterial({ map: colT, color: 0x6cff9a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
        m.visible = false; m.renderOrder = 59; m.userData = { t: 0 };
        root.add(m); Pn.cols.push(m);
      }
      for (i = 0; i < 30; i++) {
        var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, color: 0xffe27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        s.visible = false; s.renderOrder = 62; s.userData = { on: false, vx: 0, vy: 0, vr: 0, life: 0, max: 1, s0: .16 };
        root.add(s); Pn.stars.push(s);
      }
      for (i = 0; i < 26; i++) {
        var p = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: 0xd9cbb2, transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending, fog: false }));
        p.visible = false; p.renderOrder = 58; p.userData = { on: false, vx: 0, vy: 0, life: 0, max: 1, s0: .18, s1: .5 };
        root.add(p); Pn.puffs.push(p);
      }
      var ringGeo = new THREE.RingGeometry(0.8, 1.0, 44);
      for (i = 0; i < 6; i++) {
        m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false }));
        m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 60; m.userData = { on: false, r0: .3, r1: 1.5, life: 0, max: 1 };
        root.add(m); Pn.rings.push(m);
      }
      scene.add(root);
      P = Pn;
    } catch (e) { P = null; }
    return P;
  }

  function hideMarkers() {
    if (!P) return;
    var i = 0;
    for (i = 0; i < P.lanes.length; i++) if (P.lanes[i].visible) P.lanes[i].visible = false;
    for (i = 0; i < P.zones.length; i++) if (P.zones[i].visible) P.zones[i].visible = false;
    for (i = 0; i < P.cols.length; i++) if (P.cols[i].visible) P.cols[i].visible = false;
  }

  /* ---- 파티클 스폰 ------------------------------------------------------- */
  function spawnStars(x, y, n, hex, pw) {
    if (!P) return;
    pw = pw || 1;
    for (var i = 0; i < n; i++) {
      var s = null;
      for (var k = 0; k < P.stars.length; k++) {
        var c = P.stars[(P.si + k) % P.stars.length];
        if (!c.visible) { s = c; P.si = (P.si + k + 1) % P.stars.length; break; }
      }
      if (!s) { s = P.stars[P.si % P.stars.length]; P.si++; }
      var a = Math.random() * Math.PI * 2, sp = (.026 + Math.random() * .058) * pw;
      s.visible = true;
      s.position.set(x + (Math.random() - .5) * .22, y + (Math.random() - .5) * .16, S.ZP + .30 + Math.random() * .16);
      try { s.material.color.setHex(hex); } catch (e) {}
      s.material.rotation = Math.random() * 6.28;
      var sc = .15 + Math.random() * .19;
      s.scale.set(sc, sc, 1);
      s.userData.on = true; s.userData.vx = Math.cos(a) * sp; s.userData.vy = Math.sin(a) * sp * .8 + .024 * pw;
      s.userData.vr = (Math.random() - .5) * .26; s.userData.s0 = sc;
      s.userData.life = 22 + ((Math.random() * 12) | 0); s.userData.max = s.userData.life;
      S.fx.stars++;
    }
  }

  function spawnPuffs(x, y, n, pw, carryVx, hex) {
    if (!P) return;
    pw = pw || 1;
    for (var i = 0; i < n; i++) {
      var p = null;
      for (var k = 0; k < P.puffs.length; k++) {
        var c = P.puffs[(P.pi + k) % P.puffs.length];
        if (!c.visible) { p = c; P.pi = (P.pi + k + 1) % P.puffs.length; break; }
      }
      if (!p) { p = P.puffs[P.pi % P.puffs.length]; P.pi++; }
      p.visible = true;
      p.position.set(x + (Math.random() - .5) * .3, y + Math.random() * .06, S.ZP + .14 + Math.random() * .10);
      try { p.material.color.setHex(hex || 0xd9cbb2); } catch (e) {}
      var sc = (.15 + Math.random() * .10) * pw;
      p.scale.set(sc, sc, 1); p.material.opacity = .55 + Math.random() * .2;
      p.userData.on = true;
      p.userData.vx = (carryVx || 0) + (Math.random() - .5) * .034 * pw;
      p.userData.vy = .006 + Math.random() * .018 * pw;
      p.userData.s0 = sc; p.userData.s1 = sc * (1.9 + Math.random() * .9);
      p.userData.life = 17 + ((Math.random() * 10) | 0); p.userData.max = p.userData.life;
      S.fx.puffs++;
    }
  }

  function spawnRing(x, y, hex, r0, r1, frames) {
    if (!P) return;
    var rg = P.rings[P.ri % P.rings.length]; P.ri++;
    rg.visible = true;
    rg.position.set(x, y + .03, S.ZP + .19);
    try { rg.material.color.setHex(hex); } catch (e) {}
    rg.material.opacity = .9;
    rg.userData.on = true; rg.userData.r0 = r0; rg.userData.r1 = r1;
    rg.userData.life = frames; rg.userData.max = frames;
    S.fx.rings++;
  }

  function updateFx() {
    if (!P) return;
    var i = 0, o = null, k = 0;
    for (i = 0; i < P.stars.length; i++) {
      o = P.stars[i]; if (!o.visible) continue;
      o.userData.life--;
      if (o.userData.life <= 0) { o.visible = false; o.material.opacity = 0; o.userData.on = false; continue; }
      o.userData.vy -= .0032;
      o.position.x += o.userData.vx; o.position.y += o.userData.vy;
      o.material.rotation += o.userData.vr;
      k = o.userData.life / o.userData.max;
      o.material.opacity = Math.min(1, k * 1.7);
      var sc = o.userData.s0 * (.45 + .65 * k);
      o.scale.set(sc, sc, 1);
    }
    for (i = 0; i < P.puffs.length; i++) {
      o = P.puffs[i]; if (!o.visible) continue;
      o.userData.life--;
      if (o.userData.life <= 0) { o.visible = false; o.material.opacity = 0; o.userData.on = false; continue; }
      o.position.x += o.userData.vx; o.position.y += o.userData.vy;
      o.userData.vx *= .93; o.userData.vy *= .94;
      k = 1 - o.userData.life / o.userData.max;
      var s2 = o.userData.s0 + (o.userData.s1 - o.userData.s0) * k;
      o.scale.set(s2, s2, 1);
      o.material.opacity = Math.max(0, (.72 * (1 - k)) * Math.min(1, o.userData.life / 4));
    }
    for (i = 0; i < P.rings.length; i++) {
      o = P.rings[i]; if (!o.visible) continue;
      o.userData.life--;
      if (o.userData.life <= 0) { o.visible = false; o.material.opacity = 0; o.userData.on = false; continue; }
      k = 1 - o.userData.life / o.userData.max;
      var r = o.userData.r0 + (o.userData.r1 - o.userData.r0) * (1 - (1 - k) * (1 - k));
      o.scale.set(r, r * .42, 1);
      o.material.opacity = Math.max(0, .88 * (1 - k));
    }
  }

  /* ======================================================================
     1) 보스 공격 예고
     ====================================================================== */
  function floorY(r, x) {
    try { if (r.L && r.L.topAt) return r.L.topAt(Math.floor(x)); } catch (e) {}
    return 2;
  }
  var BOSS_KINDS_SQUASH_SKIP = { boss: 1, dboss: 1, rsboss: 1, wither: 1, ufo: 1, robo58: 1, drag59: 1, skylord: 1, dragon: 1 };

  function buildWant(r) {
    var want = [];
    var boss = r.boss, dragon = r.dragon, pl = r.pl, A = r.L && r.L.arena;
    var key = "";
    if (boss && boss.active && boss.alive && boss.ai !== "die" && boss.ai !== "spawn" && boss.ai !== "enter" && boss.ai !== "armor") {
      var k = boss.kind, ai = boss.ai || "", aiT = boss.aiT | 0, dir = boss.dir || 1;
      key += k + ":" + ai + ":";
      if (k === "boss" || k === "dboss") {
        if (ai === "charge" && aiT < 30) {
          var len = 7.2, cx = boss.x + dir * (0.7 + len / 2);
          want.push({ t: "lane", x: cx, y: floorY(r, cx), len: len, w: 1.05, dir: dir, col: 0xff5a2a });
          key += "t";
        } else if (ai === "jump" && !boss.onG) {
          var px = boss.x + (boss.vx || 0) * 18;
          want.push({ t: "zone", x: px, y: floorY(r, px), r: 3.4, col: 0xff7a2a });
          key += "t";
        }
      } else if (k === "rsboss") {
        if (ai === "wind") {
          dir = boss.dir || (pl && pl.x > boss.x ? 1 : -1);
          var len2 = 3.8, cx2 = boss.x + dir * (0.6 + len2 / 2);
          want.push({ t: "lane", x: cx2, y: floorY(r, cx2), len: len2, w: .9, dir: dir, col: 0xff4a2a });
          key += "t";
        } else if (ai === "jump" && !boss.onG) {
          var px2 = boss.x + (boss.vx || 0) * 18;
          want.push({ t: "zone", x: px2, y: floorY(r, px2), r: 3.6, col: 0xff7a2a });
          key += "t";
        }
      } else if (k === "wither" && ai === "tele" && A && pl) {
        var tx = clamp(pl.x, A.x0 + 2, A.x1 - 1);
        want.push({ t: "zone", x: tx, y: floorY(r, tx), r: 2.3, col: 0xc06cff });
        key += "t";
      } else if (k === "ufo" && (ai === "aim" || ai === "beam")) {
        var half = (boss.phase2 ? 1.5 : 1.2) * 1.08;
        want.push({ t: "col", x: boss.x, y: floorY(r, boss.x), w: half * 2, h: 13, col: 0x6cff9a });
        key += "t";
      } else if (k === "robo58") {
        if (ai === "crouch" && A && pl) {
          var tx2 = clamp(pl.x, A.x0 + 2, A.x1 - 1.2);
          want.push({ t: "zone", x: tx2, y: floorY(r, tx2), r: 2.4, col: 0xff4a6a });
          key += "t";
        } else if (ai === "leap") {
          var px3 = boss.x + (boss.vx || 0) * 26;
          want.push({ t: "zone", x: px3, y: floorY(r, px3), r: 2.4, col: 0xff4a6a });
          key += "t";
        }
      } else if (k === "skylord" && ai === "aim" && A && pl) {
        var tx3 = clamp(pl.x, A.x0 + 2, A.x1 - 2);
        want.push({ t: "zone", x: tx3, y: floorY(r, tx3), r: 2.3, col: 0xffb04a });
        key += "t";
      }
    }
    if (dragon && dragon !== boss && dragon.alive && dragon.ai !== "die" && dragon.ai !== "enter") {
      key += "d:" + dragon.ai;
      if (dragon.ai === "swoop" && dragon.y > 6.0 && isFinite(dragon.tgt)) {
        var tx4 = dragon.tgt;
        want.push({ t: "zone", x: tx4, y: floorY(r, tx4), r: 2.0, col: 0xff3a2a });
        var tx5 = tx4 + (dragon.dir || 1) * 3;
        want.push({ t: "zone", x: tx5, y: floorY(r, tx5), r: 1.5, col: 0xff3a2a });
        key += "t";
      }
    } else if (dragon && dragon === boss && dragon.alive && dragon.ai === "swoop" && dragon.y > 6.0 && isFinite(dragon.tgt)) {
      var tx6 = dragon.tgt;
      want.push({ t: "zone", x: tx6, y: floorY(r, tx6), r: 2.0, col: 0xff3a2a });
      var tx7 = tx6 + (dragon.dir || 1) * 3;
      want.push({ t: "zone", x: tx7, y: floorY(r, tx7), r: 1.5, col: 0xff3a2a });
      key += "t";
    }
    S.teleKey = key;
    return want;
  }

  function applyWant(want, ZP) {
    if (!P) return;
    var li = 0, zi = 0, ci = 0, i = 0, m = null, w = null, f = 0;
    for (i = 0; i < want.length; i++) {
      w = want[i];
      if (w.t === "lane" && li < P.lanes.length) {
        m = P.lanes[li++];
        if (!m.visible) { m.visible = true; m.userData.t = 0; }
        m.userData.t++;
        m.position.set(w.x, w.y + .56, ZP + .12);
        m.rotation.set(0, 0, 0);
        m.scale.set(w.dir < 0 ? -w.len : w.len, 1.1, 1);
        try { m.material.color.setHex(w.col); } catch (e) {}
        f = Math.min(1, m.userData.t / 4);
        m.material.opacity = f * (.78 + .20 * Math.sin(S.t * .55));
      } else if (w.t === "zone" && zi < P.zones.length) {
        m = P.zones[zi++];
        if (!m.visible) { m.visible = true; m.userData.t = 0; }
        m.userData.t++;
        var pulse = 1 + .05 * Math.sin(S.t * .45 + zi);
        m.position.set(w.x, w.y + w.r * .58 * pulse, ZP + .14);
        m.rotation.set(0, 0, 0);
        m.scale.set(w.r * pulse, w.r * .62 * pulse, 1);
        try { m.material.color.setHex(w.col); } catch (e) {}
        f = Math.min(1, m.userData.t / 4);
        m.material.opacity = f * (.76 + .20 * Math.sin(S.t * .55 + 1.2));
      } else if (w.t === "col" && ci < P.cols.length) {
        m = P.cols[ci++];
        if (!m.visible) { m.visible = true; m.userData.t = 0; }
        m.userData.t++;
        m.position.set(w.x, w.y + w.h / 2 + .1, ZP + .16);
        m.rotation.set(0, 0, 0);
        m.scale.set(w.w, w.h, 1);
        try { m.material.color.setHex(w.col); } catch (e) {}
        f = Math.min(1, m.userData.t / 4);
        m.material.opacity = f * (.62 + .22 * Math.sin(S.t * .6));
      }
    }
    for (var a = li; a < P.lanes.length; a++) if (P.lanes[a].visible) P.lanes[a].visible = false;
    for (var b = zi; b < P.zones.length; b++) if (P.zones[b].visible) P.zones[b].visible = false;
    for (var c = ci; c < P.cols.length; c++) if (P.cols[c].visible) P.cols[c].visible = false;
  }

  function updateTelegraph(r, ZP) {
    var want = buildWant(r);
    if (!SET.tele) {
      hideMarkers();
      S.wantDbg = [];
      return;
    }
    // 새 예고가 시작되면 소리 단서
    if (want.length && S.teleKey !== S.telePrev) {
      S.fx.tele++;
      try { if (r.snd) r.snd("fuse"); } catch (e) {}
    }
    S.telePrev = S.teleKey;
    applyWant(want, ZP);
    if (want.length) S.wantDbg = want.map(function (w) {
      return w.t + "@" + (+w.x).toFixed(1) + (w.r ? " r" + w.r : (w.len ? " l" + w.len : (w.h ? " h" + w.h : "")));
    });
    else if (S.wantDbg.length) S.wantDbg = [];
  }

  /* ======================================================================
     2) 보스 피격 피드백 · 분노 전환
     ====================================================================== */
  function pulseScreen(color) {
    try {
      var root = $("blockaction"); if (!root) return;
      var el = $("jp3Flash");
      if (!el) {
        el = document.createElement("div"); el.id = "jp3Flash"; el.setAttribute("aria-hidden", "true");
        root.appendChild(el);
      }
      el.style.transition = "none"; el.style.background = color; el.style.opacity = "1";
      void el.offsetWidth;
      el.style.transition = "opacity .55s ease-out"; el.style.opacity = "0";
    } catch (e) {}
  }

  function checkRage(e, r) {
    try {
      var mx = e.maxHp || 5, ratio = (e.hp || 0) / mx;
      var rag = !!(e.phase2 || e.phase3) || ratio <= .5;
      if (!rag || e.__j3rage) return;
      e.__j3rage = 1;
      S.fx.rage++;
      var gy = Math.max(2, e.y || 2);
      spawnRing(e.x, gy, 0xff4a5a, 1.2, 5.6, 26);
      spawnRing(e.x, gy, 0xffc46a, .6, 3.4, 20);
      spawnStars(e.x, (e.y || 2) + (e.h || 1) * .6, 10, 0xff8a6a, 1.3);
      spawnStars(e.x, (e.y || 2) + (e.h || 1) * .6, 6, 0xffffff, 1.1);
      pulseScreen("radial-gradient(circle at 50% 46%,rgba(255,120,110,.10),rgba(255,40,70,.34) 78%)");
      try { if (r.cam) r.cam.shake = Math.max(r.cam.shake || 0, 11); } catch (e2) {}
      try { if (r.snd) r.snd("fuse"); } catch (e3) {}
    } catch (e) {}
  }

  function onBossHit(e, dmg, r) {
    S.fx.hits++;
    try { if (r.hitFlash) r.hitFlash(e); } catch (err) {}
    var cx = e.x, cy = (e.y || 2) + (e.h || 1) * .55;
    spawnRing(cx, Math.max(2, (e.y || 2) + (e.h || 1) * .35), 0xfff2b0, .40, dmg >= .9 ? 2.6 : 1.5, dmg >= .9 ? 13 : 9);
    spawnStars(cx, cy, 8 + (dmg >= .9 ? 4 : 0), 0xffe27a, 1.15);
    spawnStars(cx, cy, 6, 0xffffff, .95);
    // 짧은 넉백(지형에 고정된 보스는 제외)
    try {
      var kk = e.kind;
      var locked = (kk === "wither" || kk === "ufo" || kk === "skylord" || kk === "drag59");
      if (!locked && r.pl) {
        var dir = (e.x >= r.pl.x) ? 1 : -1;
        var amt = dmg >= .9 ? .16 : .05;
        e.x += dir * amt;
        if (r.L && r.L.arena) e.x = clamp(e.x, r.L.arena.x0 + 1.1, r.L.arena.x1 - .2);
        try { if (e.mesh) e.mesh.position.x = e.x; } catch (e4) {}
      }
    } catch (err2) {}
    // 짧은 히트스톱(이미 더 긴 히트스톱이 걸려 있으면 유지)
    try { if (r.G) r.G.hitstop = Math.max(r.G.hitstop || 0, dmg >= .9 ? 3 : 1); } catch (err3) {}
    try { if (r.cam) r.cam.shake = Math.max(r.cam.shake || 0, dmg >= .9 ? 6 : 2); } catch (err4) {}
    checkRage(e, r);
  }

  function updateBossHit(r) {
    var list = [r.boss, r.dragon];
    var keys = ["lastBossHp", "lastDragonHp"];
    for (var i = 0; i < 2; i++) {
      var e = list[i];
      if (!e) continue;
      if (i === 1 && e === list[0]) continue;   // 원소가 같으면 한 번만
      if (!e.alive || e.ai === "enter" || e.ai === "spawn") { S[keys[i]] = null; continue; }
      var prev = S[keys[i]];
      if (prev === null || prev === undefined) { S[keys[i]] = e.hp; continue; }
      if (e.hp < prev - 1e-4) onBossHit(e, prev - e.hp, r);
      S[keys[i]] = e.hp;
    }
  }

  /* ======================================================================
     3) 밟기 연출(링 + 별 파편 + 스쿼시)
     ====================================================================== */
  function updateStomp(r) {
    var G = r.G; if (!G) return;
    var st = G.stomps || 0;
    if (st < S.lastStomps) S.lastStomps = st;
    if (st > S.lastStomps) {
      S.lastStomps = st;
      S.fx.stomps++;
      var pl = r.pl; if (!pl) return;
      var best = null, bd = 9, arr = r.enemies || [], i = 0;
      for (i = 0; i < arr.length; i++) {
        var e = arr[i]; if (!e || !e.active || e.gone) continue;
        var dx = Math.abs(e.x - pl.x), dy = Math.abs(e.y - pl.y);
        if (dx < 2.2 && dy < 3.0) { var d = dx + dy * .4; if (d < bd) { bd = d; best = e; } }
      }
      var dr = r.dragon;
      if (dr && dr.alive && Math.abs(dr.x - pl.x) < 3 && Math.abs(dr.y - pl.y) < 3) best = dr;
      var x = best ? best.x : pl.x, y = best ? (best.y || 0) + (best.h || 1) * .45 : pl.y + .4;
      spawnRing(x, y, 0xffd76a, .22, 1.7, 16);
      spawnStars(x, y, 7, 0xffe27a, 1);
      spawnStars(x, y, 3, 0xffffff, .7);
      if (best && best.alive && !BOSS_KINDS_SQUASH_SKIP[best.kind]) {
        if (!best.__j3sq) best.__j3sq = 8;
      }
    }
    // 스쿼시 펄스 진행
    var arr2 = r.enemies || [];
    for (var j = 0; j < arr2.length; j++) {
      var en = arr2[j]; if (!en || !en.__j3sq) continue;
      if (!en.alive || !en.mesh) { en.__j3sq = 0; continue; }
      var k = en.__j3sq / 8, s = Math.sin(k * Math.PI);
      try { en.mesh.scale.set(1 + .30 * s, 1 - .42 * s, 1 + .30 * s); } catch (e) {}
      en.__j3sq--;
      if (en.__j3sq <= 0) { en.__j3sq = 0; try { en.mesh.scale.set(1, 1, 1); } catch (e2) {} }
    }
  }

  /* ======================================================================
     4) 착지 · 급정거 · 점프 먼지 퍼프
     ====================================================================== */
  function updatePlayerDust(r) {
    var pl = r.pl; if (!pl) return;
    var g = !!pl.ground, vy = pl.vy || 0, vx = pl.vx || 0;
    if (!S.pInit) { S.pInit = true; S.prevGround = g; S.prevVy = vy; S.prevVx = vx; return; }
    var x = pl.x, y = pl.y;
    if (!S.prevGround && g && S.prevVy < -.08) {
      var k = Math.min(1, -S.prevVy / .35);
      spawnPuffs(x, y + .03, 4 + Math.round(k * 4), .75 + k * .7, S.prevVx * .22);
      if (k > .5) spawnRing(x, y + .03, 0xd9c8a8, .3, 1.2 + k * .9, 14);
    } else if (g && S.prevGround && Math.abs(vx) > .04 && Math.abs(S.prevVx) > .09 && vx * S.prevVx < 0) {
      spawnPuffs(x + (pl.face || 1) * .16, y + .03, 4, .8, -S.prevVx * .35);
    } else if (S.prevGround && !g && vy > .06) {
      spawnPuffs(x, y + .02, 3, .55, -vx * .3);
    }
    S.prevGround = g; S.prevVy = vy; S.prevVx = vx;
  }

  /* ======================================================================
     보스 체력바 강화(퍼센트 · 50% 눈금 · 분노 펄스) — DOM 2틱마다
     ====================================================================== */
  function updateBossBar(r) {
    if ((S.t & 1) !== 0) return;
    try {
      var el = $("baBoss"); if (!el) return;
      var e = r.boss;
      var on = !!(e && e.alive && e.active && el.style.display !== "none");
      if (!on) {
        if (el.classList.contains("jp3-rage")) el.classList.remove("jp3-rage");
        if (el.getAttribute("data-pt")) el.removeAttribute("data-pt");
        return;
      }
      var mx = e.maxHp || 5, hp = Math.max(0, e.hp || 0);
      el.setAttribute("data-pt", Math.round(hp / mx * 100) + "%");
      var rage = !!(e.phase2 || e.phase3 || e.__j3rage);
      if (el.classList.contains("jp3-rage") !== rage) el.classList.toggle("jp3-rage", rage);
    } catch (err) {}
  }

  /* ======================================================================
     메인 틱
     ====================================================================== */
  function tick(r) {
    try {
      if (!r || !r.scene || typeof THREE === "undefined") return;
      S.refs = r;
      S.t++;
      var ZP = (typeof r.ZP === "number") ? r.ZP : .22;
      S.ZP = ZP;
      if (!ensurePool(r.scene)) return;
      if (!SET.shake && r.cam) { try { r.cam.shake = 0; } catch (e0) {} }
      if (r.state !== "play") { hideMarkers(); updateFx(); return; }
      updateTelegraph(r, ZP);
      updateBossHit(r);
      updateStomp(r);
      updatePlayerDust(r);
      updateFx();
      updateBossBar(r);
    } catch (e) {
      try { window.__jp3err = String(e && e.stack || e); } catch (e2) {}
    }
  }

  /* ======================================================================
     일시정지 메뉴 옵션 버튼
     ====================================================================== */
  function optLabel(which) {
    if (which === "shake") return (EN ? "\ud83c\udfb2 " : "\ud83c\udfb2 ") + T.shake + ": " + (SET.shake ? T.on : T.off);
    return "\u26a0\ufe0f " + T.tele + ": " + (SET.tele ? T.on : T.off);
  }
  function blinkBtn(b) {
    try { b.classList.remove("jp3-hit"); void b.offsetWidth; b.classList.add("jp3-hit"); } catch (e) {}
  }
  function onOver(kind, el, info, def, G, save) {
    try {
      // 일시정지 중에는 예고 표시를 그대로 두어(재개하면 이어짐) 화면이 끊겨 보이지 않게 한다.
      if (kind !== "pause") hideMarkers();
      if (kind !== "pause" || !el) return;
      var btns = el.querySelector(".ba-btns"); if (!btns) return;
      if (btns.querySelector("#jp3Shake")) return;
      var b1 = document.createElement("button");
      b1.type = "button"; b1.id = "jp3Shake"; b1.className = "jp3-opt"; b1.textContent = optLabel("shake");
      b1.onclick = function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        SET.shake = !SET.shake; saveSet(); b1.textContent = optLabel("shake"); blinkBtn(b1);
        if (!SET.shake && S.refs && S.refs.cam) { try { S.refs.cam.shake = 0; } catch (e2) {} }
      };
      var b2 = document.createElement("button");
      b2.type = "button"; b2.id = "jp3Tele"; b2.className = "jp3-opt"; b2.textContent = optLabel("tele");
      b2.onclick = function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        SET.tele = !SET.tele; saveSet(); b2.textContent = optLabel("tele"); blinkBtn(b2);
        if (!SET.tele) hideMarkers();
      };
      var ref = btns.querySelector(".p2-rb") || btns.querySelector("button.pri") || btns.firstChild;
      if (ref && ref.parentNode === btns) { btns.insertBefore(b1, ref.nextSibling); btns.insertBefore(b2, b1.nextSibling); }
      else { btns.appendChild(b1); btns.appendChild(b2); }
    } catch (e) {}
  }

  /* ======================================================================
     CSS
     ====================================================================== */
  function installCss() {
    try {
      if ($("jp3css")) return;
      var st = document.createElement("style"); st.id = "jp3css";
      var cs = [
        "#jp3Flash{position:absolute;inset:0;z-index:6;pointer-events:none;opacity:0}",
        "#blockaction #baBoss>div{position:relative}",
        "#blockaction #baBoss>div::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(255,255,255,.55);box-shadow:0 0 4px rgba(0,0,0,.7)}",
        "#blockaction #baBoss[data-pt]::before{content:attr(data-pt);position:absolute;right:0;top:-17px;font:800 11px 'Pretendard','Segoe UI',system-ui,sans-serif;color:#ffe7c2;opacity:.92;text-shadow:0 1px 3px #000;pointer-events:none}",
        "#blockaction #baBoss.jp3-rage>div{border-color:rgba(255,96,128,.9);animation:jp3bp .42s ease-in-out infinite alternate}",
        "#blockaction #baBoss.jp3-rage b{color:#ffd3d3}",
        "#blockaction #baBoss.jp3-rage b::after{content:' \ud83d\udd25 " + T.rage + "';color:#ffb3b3;font-weight:800}",
        "@keyframes jp3bp{from{box-shadow:0 4px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18),0 0 4px rgba(255,80,100,.35)}to{box-shadow:0 4px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18),0 0 18px rgba(255,90,120,.95)}}",
        "#blockaction .ba-btns button.jp3-opt{background:linear-gradient(180deg,rgba(46,36,92,.78),rgba(22,16,48,.78));border:1px solid rgba(200,190,255,.42);color:#efeaff}",
        "#blockaction .ba-btns button.jp3-opt.jp3-hit{filter:brightness(1.35)}",
        "@media (prefers-reduced-motion:reduce){#blockaction #baBoss.jp3-rage>div{animation:none}}"
      ].join("");
      st.textContent = cs;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  function boot() {
    try { installCss(); } catch (e) {}
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  var api = {
    version: "p3.1",
    tick: tick, onOver: onOver,
    shakeOff: function () { return !SET.shake; },
    setShake: function (v) { SET.shake = !!v; saveSet(); return SET.shake; },
    setTele: function (v) { SET.tele = !!v; saveSet(); if (!SET.tele) hideMarkers(); return SET.tele; },
    hideMarkers: hideMarkers,
    debug: function () {
      return {
        t: S.t, shake: SET.shake, tele: SET.tele,
        want: S.wantDbg.slice(),
        markers: P ? {
          lanes: P.lanes.filter(function (m) { return m.visible; }).length,
          zones: P.zones.filter(function (m) { return m.visible; }).length,
          cols: P.cols.filter(function (m) { return m.visible; }).length
        } : null,
        fx: { stars: S.fx.stars, puffs: S.fx.puffs, rings: S.fx.rings, hits: S.fx.hits, stomps: S.fx.stomps, rage: S.fx.rage, tele: S.fx.tele },
        active: P ? {
          stars: P.stars.filter(function (s) { return s.visible; }).length,
          puffs: P.puffs.filter(function (s) { return s.visible; }).length,
          rings: P.rings.filter(function (s) { return s.visible; }).length
        } : null,
        err: window.__jp3err || null,
        pool: P ? {
          inScene: !!(P.root && P.root.parent === P.scene), n: P.root.children.length, rootVisible: P.root.visible,
          lane0: P.lanes[0] ? {
            v: P.lanes[0].visible, p: [+P.lanes[0].position.x.toFixed(2), +P.lanes[0].position.y.toFixed(2), +P.lanes[0].position.z.toFixed(2)],
            s: [+P.lanes[0].scale.x.toFixed(2), +P.lanes[0].scale.y.toFixed(2), +P.lanes[0].scale.z.toFixed(2)],
            r: [+P.lanes[0].rotation.x.toFixed(2), +P.lanes[0].rotation.y.toFixed(2), +P.lanes[0].rotation.z.toFixed(2)],
            op: +P.lanes[0].material.opacity.toFixed(2), map: !!P.lanes[0].material.map
          } : null,
          zone0: P.zones[0] ? {
            v: P.zones[0].visible, p: [+P.zones[0].position.x.toFixed(2), +P.zones[0].position.y.toFixed(2), +P.zones[0].position.z.toFixed(2)],
            s: [+P.zones[0].scale.x.toFixed(2), +P.zones[0].scale.y.toFixed(2), +P.zones[0].scale.z.toFixed(2)],
            op: +P.zones[0].material.opacity.toFixed(2), map: !!P.zones[0].material.map
          } : null
        } : null
      };
    },
    refs: function () { return S.refs; }
  };
  if (typeof window !== "undefined") window.JP3 = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
