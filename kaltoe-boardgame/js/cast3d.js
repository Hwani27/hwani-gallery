/* Voxel 잼 cast for story, ID card, and results.
   Quality bar: 별자국 캐릭터 (NestScreen surfaceCharacter) — MeshStandardMaterial
   (roughness .85 · metalness .05), 쿨 앰비언트 + 웜 키 + 블루 림 3점 조명,
   픽셀비율 최대 2, ACES 톤매핑. 복장은 오피스룩이다: 정장 재킷·라펠, 셔츠 칼라,
   넥타이 매듭, 벨트, 광택 구두, 사원증. 별자국 파일은 건드리지 않는다.
   One rig, no binary meshes. Low quality uses a 2D still. */
(function () {
  'use strict';
  if (window.Cast3D) return;

  var SKIN = 0xf0c49b, HAIR = 0x2a231d, EYE = 0x24201c, MOUTH = 0x8d5b4a;
  var LOOKS = [
    { suit: 0xffc53a, shirt: 0xfff4ea, shoe: 0xf7f7f4, tie: 0, hair: 0x3a2a22, pat: 1, kid: 1, shorts: 0x2a6fe0 },
    { suit: 0x3f6fd8, shirt: 0xdfe9ff, shoe: 0x191a20, tie: 0, hair: HAIR, pat: 1, badge: 1 },
    { suit: 0x5b7ea6, shirt: 0xf4f7fb, shoe: 0x2a3038, tie: 0x2f6f4e, hair: HAIR, pat: 1 },
    { suit: 0x4e5968, shirt: 0xe6ebf2, shoe: 0x1c1e24, tie: 0x245c86, hair: 0x241c18, pat: 1, glasses: 1 },
    { suit: 0x6a5344, shirt: 0xf3efe6, shoe: 0x2a2118, tie: 0x8a3a2a, hair: 0x2a221c, pat: 2 },
    { suit: 0x3e5344, shirt: 0xe7efe8, shoe: 0x1e2420, tie: 0x1f3a32, hair: 0x6a645c, pat: 1, gray: 1 },
    { suit: 0x243656, shirt: 0xf7f4ee, shoe: 0x141820, tie: 0xb4332a, hair: 0x1a1614, pat: 2, boss: 1 },
    { suit: 0x2c3038, shirt: 0xe8e6e2, shoe: 0x121418, tie: 0xc6a15a, hair: 0x3a342e, pat: 2 },
    { suit: 0x1c1e24, shirt: 0xd8dbe2, shoe: 0x0e1014, tie: 0x8a909c, hair: 0xb7b2aa, pat: 2, glasses: 1 },
    { suit: 0x16141c, shirt: 0xf3efe4, shoe: 0x100e0c, tie: 0xd6a440, hair: 0x14110e, pat: 2, boss: 1 }
  ];

  function look(rank) { return LOOKS[Math.max(0, Math.min(9, (rank || 1) - 1))]; }

  /* ---------- 책상 꾸미기 소품 (Phase 2) ----------
     코인으로 사고 책상에 배치한다. 배치 목록은 합본 지갑 growth.desk.placed 에 남고,
     3D 사무실(Cast3D.show/buildOffice) · 2D 스틸(draw2d) · 사원증(idcard.js)에 함께 반영된다. */
  var DESK = [
    { id: 'cactus', ic: '🌵', name: '선인장', price: 60, desc: '책상 위 작은 선인장' },
    { id: 'lamp', ic: '💡', name: '무드등', price: 90, desc: '노을빛 책상 스탠드' },
    { id: 'monitor', ic: '🖥️', name: '울트라와이드 모니터', price: 150, desc: '한눈에 펼쳐지는 3D 화면' },
    { id: 'coffee', ic: '☕', name: '커피머신', price: 180, desc: '오후 3시엔 에스프레소 한 잔' },
    { id: 'plush', ic: '🧸', name: '잼꼬마 인형', price: 220, desc: '책상 지킴이 응원단장' },
    { id: 'trophy', ic: '🏆', name: '승진 트로피', price: 300, desc: '잼사장까지 오른 증표' },
    { id: 'frame', ic: '🖼️', name: '표창장 액자', price: 350, desc: '사내 표창을 벽에 걸어요' },
    { id: 'aquarium', ic: '🐠', name: '수족관', price: 500, desc: '사무실 속 작은 바다' },
    { id: 'calendar', ic: '📅', name: '탁상 달력', price: 80, desc: '빨간 날만 세어 보는 달력' },
    { id: 'bulbs', ic: '✨', name: '꼬마전구', price: 160, desc: '파티션에 두른 색색 전구' },
    { id: 'heater', ic: '🔥', name: '미니 난로', price: 240, desc: '발밑이 따뜻한 작은 난로' },
    { id: 'record', ic: '🎵', name: '레코드플레이어', price: 280, desc: '퇴근 음악을 트는 턴테이블' }
  ];
  var deskOverride = null;
  function deskIds(d) {
    if (!d) return [];
    var p = d.placed || {};
    var ids = Array.isArray(p) ? p.slice() : Object.keys(p).filter(function (k) { return p[k]; });
    return ids.filter(function (id) { return DESK.some(function (it) { return it.id === id; }); });
  }
  /* 지금 배치된 소품 id 목록. 합본 지갑(Meta.data 또는 localStorage)에서 읽는다. */
  function deskPlaced() {
    if (deskOverride) return deskOverride.slice();
    try {
      var d = window.Meta && window.Meta.data && window.Meta.data.growth && window.Meta.data.growth.desk;
      if (!d) {
        try {
          var raw = localStorage.getItem('minigames_v1_app_wallet');
          var w = raw ? JSON.parse(raw) : null;
          d = w && w.growth && w.growth.desk;
        } catch (e) {}
      }
      return deskIds(d);
    } catch (e) { return []; }
  }
  function setDesk(list) { deskOverride = Array.isArray(list) ? list.slice() : null; }
  function decorList(opts) {
    if (opts && Array.isArray(opts.decor)) return opts.decor.filter(function (id) { return DESK.some(function (it) { return it.id === id; }); });
    return deskPlaced();
  }

  function lowEnd() {
    try {
      if (window.GQ && GQ.level === 'low') return true;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      if (window.A11y && window.A11y.reduceMotion && window.A11y.reduceMotion()) return true;
    } catch (e) {}
    return false;
  }

  /* The flat still can be asked to draw into a plain container (story stage, uix hero slot),
     not only into a canvas — give that container a canvas of its own.
     A left-over 3D view canvas is dropped first: one canvas cannot be both WebGL and 2D. */
  function stillCanvas(node) {
    if (!node) return null;
    if (node.tagName === 'CANVAS') return node;
    var cv = node.querySelector('canvas.cast-still');
    if (cv) return cv;
    var stale = node.querySelector('canvas.cast-view');
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    cv = document.createElement('canvas');
    cv.className = 'cast-still';
    cv.setAttribute('aria-hidden', 'true');
    node.appendChild(cv);
    return cv;
  }

  /* 책상 꾸미기 화면의 2D 그림(낮은 화질 · 3D를 못 쓰는 기기): 3D와 같은 자리에 방, 사람, 책상, 소품 12가지를 모두 그린다 */
  function drawDeskRoom2d(cx, w, h, rank, ids) {
    var U = Math.min(w / 42, h / 28), has = function (id) { return ids.indexOf(id) >= 0; };
    function X(x) { return w / 2 + (x - 21) * U; }
    function Y(y) { return h - (28 - y) * U; }
    function b(x, y, bw, bh, col) { cx.fillStyle = col; cx.fillRect(X(x), Y(y), bw * U + 0.4, bh * U + 0.4); }
    function o(x, y, r, col) { cx.fillStyle = col; cx.beginPath(); cx.arc(X(x), Y(y), r * U, 0, Math.PI * 2); cx.fill(); }
    var g = cx.createLinearGradient(0, 0, 0, Y(13)); g.addColorStop(0, '#dfe4ec'); g.addColorStop(1, '#a9bdd6');
    cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#41578f'; cx.fillRect(0, Y(13), w, h);
    cx.fillStyle = '#c3d0e4'; cx.fillRect(0, Y(13), w, 0.5 * U);
    cx.fillStyle = 'rgba(20,28,60,0.28)'; for (var px = -8; px < 52; px += 5) cx.fillRect(X(px), Y(13.6), 0.25 * U, 9 * U);
    cx.fillStyle = '#6a5843'; cx.fillRect(0, Y(22), w, h);
    b(8, 24.4, 26, 2.4, '#3d7fb8'); b(9, 24.8, 24, 1.6, '#4f9ad0');                         // 러그
    b(24, 2.6, 11, 7.6, '#e9eff5'); b(24.8, 3.4, 9.4, 6, '#8fcdea');                          // 창문
    b(26, 4.2, 2.6, 0.7, '#ffffff'); b(30.5, 5, 2.2, 0.6, '#ffffff');
    [[25, 2.4], [26.4, 3.2], [28, 2.2], [29.8, 3.6], [31.4, 2.6], [32.8, 1.8]].forEach(function (c) { b(c[0], 9.4 - c[1], 1.2, c[1], '#6f98b8'); });
    b(29.2, 3.4, 0.5, 6, '#e9eff5'); b(23.4, 10, 12.2, 0.7, '#f6f9fc');
    if (has('cactus')) { b(32.4, 8.5, 1.8, 1.5, '#b5653a'); b(32.9, 5.8, 0.8, 2.7, '#3e8a4c'); b(32.1, 6.5, 0.6, 1.1, '#4c9a59'); b(33.9, 6.2, 0.6, 1.1, '#4c9a59'); b(32.1, 7.3, 2.1, 0.5, '#4c9a59'); o(33.3, 5.6, 0.35, '#d9473a'); }
    if (has('frame')) { b(8.6, 2.6, 4.6, 6, '#c99a4a'); b(9.2, 3.2, 3.4, 4.8, '#f7f1e3'); b(9.8, 4, 2.2, 0.35, '#b6c2d1'); b(9.8, 4.8, 2.2, 0.35, '#b6c2d1'); b(10.3, 5.9, 1.3, 1.3, '#d9473a'); }
    b(1.6, 14.4, 6, 9.8, '#3a3026'); b(1.6, 14.4, 6, 0.6, '#54463a'); b(4.2, 18, 0.9, 0.4, '#8a7a64');   // 캐비닛
    if (has('coffee')) { b(2, 9.4, 3, 5, '#2c2f36'); b(1.8, 9, 3.4, 0.7, '#c7ccd4'); b(2.8, 12.4, 1.2, 1.4, '#f4f1ea'); b(2.9, 11.2, 1, 0.8, '#5a606c'); o(4.4, 10.4, 0.22, '#ff6a4e'); }
    if (has('trophy')) { b(5.6, 13.6, 1.8, 0.8, '#4a3726'); b(6.2, 12.6, 0.6, 1, '#d6a440'); b(5.6, 10.6, 1.8, 2, '#f0c94a'); b(5.1, 11, 0.4, 1, '#f0c94a'); b(7.5, 11, 0.4, 1, '#f0c94a'); b(6.2, 11.2, 0.6, 0.6, '#fff2c4'); }
    if (has('aquarium')) { b(34.6, 16, 6, 8.2, '#4a3a2c'); b(34.2, 15.5, 6.8, 0.7, '#6a5340'); b(34.6, 10.4, 6, 5.1, '#5fc3e6'); b(34.6, 14.7, 6, 0.8, '#e2cb95'); b(34.6, 10, 6, 0.6, '#20242c'); b(36, 12, 1.4, 0.8, '#ff7a2e'); b(35.5, 12.1, 0.5, 0.6, '#ff7a2e'); b(38.2, 13.2, 1.1, 0.6, '#ffd24a'); b(35.3, 13, 0.5, 1.7, '#3e8a4c'); b(39.7, 12.6, 0.5, 2.1, '#4c9a59'); o(37.8, 11.4, 0.22, '#ffffff'); }
    else { b(35.4, 20.4, 3, 3.6, '#c0784a'); o(36.9, 17.8, 2.6, '#4c9459'); o(35.6, 16.4, 1.6, '#5aa868'); }  // 화분
    try {                                                                                      // 책상 뒤에 선 사람
      var off = document.createElement('canvas'), pw = Math.max(8, Math.round(24 * U)), ph = Math.max(8, Math.round(22 * U));
      off.width = pw; off.height = ph; draw2d(off, rank, {}); cx.drawImage(off, X(22.6) - pw / 2, Y(look(rank).kid ? 21.6 : 24) - ph, pw, ph);
    } catch (e) {}
    b(10, 23, 1, 2.6, '#54402f'); b(32, 23, 1, 2.6, '#54402f');
    b(9.6, 16.4, 23.8, 7.4, '#7a5e47'); b(10.6, 17.6, 21.8, 5.2, '#8d6d52'); b(9, 15.2, 25, 1.4, '#a98563');  // 책상
    if (has('lamp')) { b(9.6, 14.6, 1.9, 0.6, '#3a3f4a'); b(10.3, 10.6, 0.5, 4, '#525866'); o(10.5, 10, 2.6, 'rgba(255,207,122,0.25)'); b(9.3, 8.6, 2.5, 2, '#ffcf7a'); b(9.1, 8.3, 2.9, 0.5, '#ffe2a3'); }
    if (has('monitor')) { b(12.4, 9.4, 8, 4.6, '#0f1218'); b(12.8, 9.8, 7.2, 3.8, '#7fd0ee'); b(13.4, 10.4, 2, 2.6, '#b7e6f5'); b(16, 10.4, 3.2, 1, '#3f7f9c'); b(18, 11.9, 1.4, 1.3, '#f0cf7a'); }
    else { b(12.8, 9.8, 5.2, 4, '#14181f'); b(13.2, 10.2, 4.4, 3.2, '#9fd0e8'); }
    b(15, 13.9, 0.8, 1, '#14181f'); b(13.8, 14.8, 3.2, 0.4, '#14181f');
    if (has('calendar')) { b(23.6, 12.9, 2.6, 2.4, '#f7f1e3'); b(23.6, 12.7, 2.6, 0.7, '#d9473a'); [0, 1, 2, 3, 4, 5].forEach(function (i) { b(23.9 + (i % 3) * 0.75, 13.8 + Math.floor(i / 3) * 0.7, 0.45, 0.35, i === 5 ? '#d9473a' : '#b6a98c'); }); }
    b(21, 13.8, 1.1, 1.4, '#d9473a');                                                          // 머그컵
    if (has('record')) { b(26.4, 14.1, 3.2, 1.1, '#7a4a2a'); b(26.4, 13.9, 3.2, 0.3, '#a86a3e'); b(26.8, 13.5, 2.2, 0.4, '#16171a'); b(27.7, 13.4, 0.5, 0.2, '#d9473a'); }
    else b(26.4, 14.8, 3, 0.4, '#f4f1ea');
    if (has('plush')) { b(30.4, 13, 2.2, 2.2, '#f0b42e'); b(30.2, 11, 2.6, 2.1, '#ffc53a'); b(30, 10.4, 3, 0.9, '#ffd24a'); b(30.8, 11.7, 0.4, 0.6, '#24201c'); b(31.8, 11.7, 0.4, 0.6, '#24201c'); b(31.2, 12.6, 0.6, 0.2, '#8d5b4a'); }
    if (has('bulbs')) { b(10.6, 17, 21.8, 0.15, '#24272e'); ['#ff6a4e', '#ffd24a', '#6fd38a', '#7fb8ff', '#ff8fc0', '#ffd24a', '#6fd38a', '#ff6a4e'].forEach(function (c, i) { o(12 + i * 2.7, 17.7 + (i % 2) * 0.4, 0.42, c); }); }
    if (has('heater')) { b(2, 20.6, 4.6, 5, '#3a3f4a'); b(2.6, 21.2, 3.4, 3.2, '#ff7a34'); b(2.6, 22, 3.4, 0.35, '#ffd27a'); b(2.6, 23.2, 3.4, 0.35, '#ffd27a'); }
  }

  /* Flat front view — the still used on the ID card, stage cells, and low-end devices. */
  function draw2d(node, rank, opts) {
    var cv = stillCanvas(node); if (!cv) return false;
    var L = look(rank), R = Math.max(1, Math.min(10, rank || 1)), dpr = Math.min(2, window.devicePixelRatio || 1);
    var host = cv === node ? cv : node;
    var w = host.clientWidth || cv.width || 48, h = host.clientHeight || cv.height || 64;
    cv.width = Math.max(2, Math.round(w * dpr)); cv.height = Math.max(2, Math.round(h * dpr));
    var cx = cv.getContext('2d'); if (!cx) return false; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, w, h);
    if (opts && opts.front) { drawDeskRoom2d(cx, w, h, R, decorList(opts)); if (cv !== node) watch(node, rank, opts); return true; }
    function box(x, y, bw, bh, col) { cx.fillStyle = col; cx.fillRect(x, y, bw, bh); }
    // 위에서 빛이 떨어지는 느낌: 세로 그라데이션 + 오른쪽 그늘 + 바닥 접지 그림자
    function shade(x, y, bw, bh, col) {
      var gr = cx.createLinearGradient(x, y, x + bw, y + bh);
      gr.addColorStop(0, col); gr.addColorStop(0.55, col); gr.addColorStop(1, 'rgba(20,12,6,0.28)');
      cx.fillStyle = col; cx.fillRect(x, y, bw, bh);
      cx.fillStyle = gr; cx.fillRect(x, y, bw, bh);
      cx.fillStyle = 'rgba(255,244,220,0.20)'; cx.fillRect(x, y, Math.max(1, bw * 0.16), bh);
    }
    function groundShadow(cx0, cy0, rw) {
      cx.save(); cx.translate(cx0, cy0); cx.scale(1, 0.32);
      var rg = cx.createRadialGradient(0, 0, rw * 0.1, 0, 0, rw);
      rg.addColorStop(0, 'rgba(0,0,0,0.42)'); rg.addColorStop(0.7, 'rgba(0,0,0,0.20)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = rg; cx.beginPath(); cx.arc(0, 0, rw, 0, Math.PI * 2); cx.fill(); cx.restore();
    }
    var hex = function (n) { return '#' + n.toString(16).padStart(6, '0'); };
    var s = hex(L.suit), sh = hex(L.shirt), sk = '#f0c49b', hr = hex(L.hair);
    if (L.kid) {
      var u0 = Math.min(w, h) / 28;
      var x0 = (w - 16 * u0) / 2, y0 = h - 22 * u0;
      // 잼꼬마: 배낭 양옆으로 살짝 보이는 실루엣 + 후드 주머니
      box(x0 + 2.5 * u0, y0 + 9.6 * u0, 2.0 * u0, 4.6 * u0, '#2f8e96');
      box(x0 + 11.5 * u0, y0 + 9.6 * u0, 2.0 * u0, 4.6 * u0, '#2f8e96');
      box(x0 + 5 * u0, y0 + 14 * u0, 2.4 * u0, 5 * u0, '#2a6fe0');
      box(x0 + 8.6 * u0, y0 + 14 * u0, 2.4 * u0, 5 * u0, '#2a6fe0');
      box(x0 + 4.6 * u0, y0 + 18.4 * u0, 3.2 * u0, 1.4 * u0, '#f7f7f4');
      box(x0 + 8.2 * u0, y0 + 18.4 * u0, 3.2 * u0, 1.4 * u0, '#f7f7f4');
      box(x0 + 4.2 * u0, y0 + 8.2 * u0, 7.6 * u0, 6.2 * u0, s);
      box(x0 + 5.8 * u0, y0 + 11.8 * u0, 4.4 * u0, 1.6 * u0, '#f0b42e');   // 후드 주머니
      box(x0 + 11.2 * u0, y0 + 9.2 * u0, 2.2 * u0, 3.4 * u0, '#3aa0a8');
      box(x0 + 3.4 * u0, y0 + 1.2 * u0, 9.2 * u0, 7.4 * u0, sk);
      box(x0 + 5 * u0, y0 + 3.2 * u0, 1.6 * u0, 1.8 * u0, '#24201c');
      box(x0 + 9.2 * u0, y0 + 3.2 * u0, 1.6 * u0, 1.8 * u0, '#24201c');
      box(x0 + 4.2 * u0, y0 + 5.2 * u0, 1.4 * u0, 0.8 * u0, '#ff8fa3');
      box(x0 + 10.2 * u0, y0 + 5.2 * u0, 1.4 * u0, 0.8 * u0, '#ff8fa3');
      box(x0 + 3.2 * u0, y0 + 0.2 * u0, 9.6 * u0, 2.2 * u0, '#ffd24a');
      box(x0 + 6.6 * u0, y0 + 6.6 * u0, 2.4 * u0, 0.4 * u0, '#8d5b4a');
      if (opts && opts.decor && opts.decor.length) drawDesk2d(cx, w, h, opts.decor);
      if (cv !== node) watch(node, rank, opts);
      return;
    }
    var u = Math.min(w, h) / 28;
    var ox = (w - 16 * u) / 2, oy = h - 26 * u;
    groundShadow(ox + 8 * u, oy + 25.2 * u, 6.4 * u);
    shade(ox + 4 * u, oy + 16 * u, 3.2 * u, 8 * u, s);          // 정장 바지
    shade(ox + 8.8 * u, oy + 16 * u, 3.2 * u, 8 * u, s);
    box(ox + 3.2 * u, oy + 15.2 * u, 9.6 * u, 1.1 * u, '#241a12');   // 벨트
    box(ox + 7.3 * u, oy + 15.35 * u, 1.4 * u, 0.8 * u, '#d6a440');  // 버클
    box(ox + 3.6 * u, oy + 23 * u, 4 * u, 1.6 * u, hex(L.shoe));    // 구두
    box(ox + 8.4 * u, oy + 23 * u, 4 * u, 1.6 * u, hex(L.shoe));
    box(ox + 3.9 * u, oy + 23.15 * u, 1.6 * u, 0.4 * u, 'rgba(255,255,255,0.35)');  // 구두 광택
    box(ox + 8.7 * u, oy + 23.15 * u, 1.6 * u, 0.4 * u, 'rgba(255,255,255,0.35)');
    shade(ox + 3.2 * u, oy + 8 * u, 9.6 * u, 8.5 * u, s);       // 재킷
    box(ox + 6.2 * u, oy + 9 * u, 3.2 * u, 6 * u, sh);          // 셔츠
    box(ox + 6.2 * u, oy + 8.6 * u, 3.2 * u, 0.7 * u, sh);      // 셔츠 칼라
    box(ox + 5.7 * u, oy + 8.4 * u, 0.9 * u, 2.6 * u, s);       // 라펠
    box(ox + 9.4 * u, oy + 8.4 * u, 0.9 * u, 2.6 * u, s);
    if (L.tie) { box(ox + 7.45 * u, oy + 8.9 * u, 1.0 * u, 0.9 * u, hex(L.tie));   // 넥타이 매듭
      box(ox + 7.3 * u, oy + 9.7 * u, 1.3 * u, 3.8 * u, hex(L.tie)); }
    if (L.badge) { box(ox + 9.2 * u, oy + 10 * u, 2.2 * u, 2.8 * u, '#f4f1ea'); box(ox + 9.2 * u, oy + 10 * u, 2.2 * u, 0.6 * u, '#f0cf7a'); }
    box(ox + 1.2 * u, oy + 8.4 * u, 2.2 * u, 7 * u, s);
    box(ox + 12.6 * u, oy + 8.4 * u, 2.2 * u, 7 * u, s);
    shade(ox + 4 * u, oy + 1.2 * u, 8 * u, 7.2 * u, sk);
    box(ox + 4.5 * u, oy + 5.4 * u, 1.3 * u, 0.7 * u, 'rgba(255,143,163,0.45)');   // 볼터치
    box(ox + 10.2 * u, oy + 5.4 * u, 1.3 * u, 0.7 * u, 'rgba(255,143,163,0.45)');
    box(ox + 3.6 * u, oy + 0.4 * u, 8.8 * u, 2.4 * u, hr);
    box(ox + 4.4 * u, oy + 0.7 * u, 3.4 * u, 0.5 * u, 'rgba(255,255,255,0.22)');   // 머리 윤기
    box(ox + 3.6 * u, oy + 2.2 * u, 0.7 * u, 3 * u, hr);
    box(ox + 11.7 * u, oy + 2.2 * u, 0.7 * u, 3 * u, hr);
    cx.fillStyle = '#24201c';
    box(ox + 5.6 * u, oy + 3.6 * u, 1.1 * u, 1.3 * u, '#24201c');
    box(ox + 9.2 * u, oy + 3.6 * u, 1.1 * u, 1.3 * u, '#24201c');
    box(ox + 7 * u, oy + 6.2 * u, 2 * u, 0.45 * u, '#8d5b4a');
    if (L.glasses) { cx.strokeStyle = '#d6a440'; cx.lineWidth = Math.max(1, u * 0.35); cx.strokeRect(ox + 5.2 * u, oy + 3.3 * u, 2 * u, 1.8 * u); cx.strokeRect(ox + 8.8 * u, oy + 3.3 * u, 2 * u, 1.8 * u); }
    // ---------- 직급별 소품 (3D 모델과 같은 개성) ----------
    if (R === 2) {                                   // 잼인턴: 배낭
      box(ox + 1.1 * u, oy + 9.2 * u, 2.8 * u, 5.6 * u, '#2f9aa3');
      box(ox + 12.1 * u, oy + 9.2 * u, 2.8 * u, 5.6 * u, '#2f9aa3');
      box(ox + 1.5 * u, oy + 8.6 * u, 2.0 * u, 0.8 * u, '#245c86');
      box(ox + 12.5 * u, oy + 8.6 * u, 2.0 * u, 0.8 * u, '#245c86');
      box(ox + 4.85 * u, oy + 9.2 * u, 0.95 * u, 4.8 * u, '#245c86');
      box(ox + 10.2 * u, oy + 9.2 * u, 0.95 * u, 4.8 * u, '#245c86');
    }
    if (R === 2 || R === 3) {                        // 사원증 (목걸이 + 사진 + 금색 띠)
      box(ox + 6.65 * u, oy + 8.4 * u, 0.38 * u, 2.0 * u, '#2f6f9a');
      box(ox + 8.97 * u, oy + 8.4 * u, 0.38 * u, 2.0 * u, '#2f6f9a');
      box(ox + 6.4 * u, oy + 10.15 * u, 3.2 * u, 3.5 * u, '#f4f1ea');
      box(ox + 6.4 * u, oy + 10.15 * u, 3.2 * u, 0.7 * u, '#f0cf7a');
      box(ox + 6.9 * u, oy + 11.15 * u, 1.05 * u, 1.3 * u, '#6fa8dc');
      box(ox + 8.25 * u, oy + 11.25 * u, 1.1 * u, 0.35 * u, '#8a94a3');
      box(ox + 8.25 * u, oy + 11.9 * u, 1.1 * u, 0.35 * u, '#8a94a3');
    }
    if (R === 4) {                                   // 잼대리: 서류 뭉치 + 안경(이미) + 포켓 펜
      box(ox + 12.1 * u, oy + 11.2 * u, 3.5 * u, 4.9 * u, '#f4f1ea');
      box(ox + 12.1 * u, oy + 11.2 * u, 3.5 * u, 0.7 * u, '#b8c4d4');
      box(ox + 12.6 * u, oy + 12.5 * u, 2.4 * u, 0.4 * u, '#8a94a3');
      box(ox + 12.6 * u, oy + 13.4 * u, 2.2 * u, 0.4 * u, '#8a94a3');
      box(ox + 13.1 * u, oy + 14.2 * u, 1.4 * u, 0.4 * u, '#8a94a3');
      box(ox + 9.5 * u, oy + 9.3 * u, 0.5 * u, 1.9 * u, '#1c1611');
      box(ox + 9.5 * u, oy + 9.1 * u, 0.5 * u, 0.45 * u, '#d6a440');
    }
    if (R === 5) {                                   // 잼과장: 커피머그
      box(ox + 12.3 * u, oy + 12.9 * u, 2.6 * u, 2.5 * u, '#d9473a');
      box(ox + 12.3 * u, oy + 12.9 * u, 2.6 * u, 0.5 * u, '#f7f4ee');
      box(ox + 14.9 * u, oy + 13.4 * u, 0.7 * u, 1.4 * u, '#d9473a');
      box(ox + 13.0 * u, oy + 12.1 * u, 0.45 * u, 0.55 * u, 'rgba(255,255,255,0.35)');
      box(ox + 13.7 * u, oy + 11.7 * u, 0.45 * u, 0.5 * u, 'rgba(255,255,255,0.25)');
    }
    if (R === 6) {                                   // 잼차장: 콧수염 + 금 회중시계 체인 + 포켓 펜
      box(ox + 6.4 * u, oy + 5.65 * u, 3.2 * u, 0.5 * u, hr);
      box(ox + 9.5 * u, oy + 9.2 * u, 0.5 * u, 1.9 * u, '#1c1611');
      box(ox + 9.5 * u, oy + 9.0 * u, 0.5 * u, 0.45 * u, '#d6a440');
      box(ox + 6.4 * u, oy + 12.5 * u, 0.45 * u, 0.45 * u, '#d6a440');
      box(ox + 7.1 * u, oy + 12.9 * u, 0.45 * u, 0.45 * u, '#d6a440');
      box(ox + 7.8 * u, oy + 13.15 * u, 0.45 * u, 0.45 * u, '#d6a440');
      box(ox + 8.5 * u, oy + 12.9 * u, 0.45 * u, 0.45 * u, '#d6a440');
      box(ox + 9.2 * u, oy + 12.5 * u, 0.8 * u, 0.8 * u, '#d6a440');
    }
    if (R === 7) {                                   // 잼부장: 굵은 눈썹 + 서류가방
      box(ox + 5.3 * u, oy + 2.95 * u, 1.65 * u, 0.6 * u, '#17120f');
      box(ox + 9.05 * u, oy + 2.95 * u, 1.65 * u, 0.6 * u, '#17120f');
      box(ox + 12.1 * u, oy + 13.5 * u, 3.5 * u, 3.2 * u, '#5a3a24');
      box(ox + 13.1 * u, oy + 12.9 * u, 1.5 * u, 0.65 * u, '#3e2716');
      box(ox + 12.6 * u, oy + 14.4 * u, 0.5 * u, 0.5 * u, '#f0cf7a');
      box(ox + 14.6 * u, oy + 14.4 * u, 0.5 * u, 0.5 * u, '#f0cf7a');
    }
    if (R >= 8) {                                    // 잼이사·상무: 넥타이핀 + 금장(라펠핀·커프스·주머니칸) + 금 시계
      box(ox + 7.62 * u, oy + 9.95 * u, 0.85 * u, 0.85 * u, '#f0cf7a');
      box(ox + 4.35 * u, oy + 8.85 * u, 0.6 * u, 0.6 * u, '#f0cf7a');
      box(ox + 9.2 * u, oy + 9.05 * u, 2.2 * u, 0.6 * u, R === 9 ? '#cfd6e0' : '#f0cf7a');
      box(ox + 1.25 * u, oy + 14.1 * u, 2.1 * u, 0.55 * u, R === 9 ? '#cfd6e0' : '#f0cf7a');
      box(ox + 12.65 * u, oy + 14.1 * u, 2.1 * u, 0.55 * u, '#f0cf7a');
      box(ox + 12.9 * u, oy + 12.2 * u, 1.4 * u, 0.55 * u, '#f0cf7a');
      box(ox + 5.6 * u, oy + 11.3 * u, 0.6 * u, 0.6 * u, R === 9 ? '#cfd6e0' : '#f0cf7a');
      box(ox + 5.6 * u, oy + 12.5 * u, 0.6 * u, 0.6 * u, R === 9 ? '#cfd6e0' : '#f0cf7a');
    }
    if (R === 10) {                                  // 잼사장: 왕관 + 금 숄더 + 붉은 숙장
      box(ox + 4.0 * u, oy - 0.2 * u, 8.0 * u, 1.45 * u, '#f0c94a');
      box(ox + 4.15 * u, oy - 1.4 * u, 1.5 * u, 1.35 * u, '#f0c94a');
      box(ox + 7.25 * u, oy - 1.8 * u, 1.5 * u, 1.75 * u, '#f0c94a');
      box(ox + 10.35 * u, oy - 1.4 * u, 1.5 * u, 1.35 * u, '#f0c94a');
      box(ox + 7.7 * u, oy + 0.15 * u, 0.65 * u, 0.65 * u, '#d9473a');
      box(ox + 5.35 * u, oy + 0.15 * u, 0.45 * u, 0.45 * u, '#6fa8dc');
      box(ox + 10.2 * u, oy + 0.15 * u, 0.45 * u, 0.45 * u, '#6fa8dc');
      box(ox + 1.15 * u, oy + 8.25 * u, 2.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 12.45 * u, oy + 8.25 * u, 2.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 1.2 * u, oy + 8.95 * u, 0.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 2.1 * u, oy + 8.95 * u, 0.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 3.0 * u, oy + 8.95 * u, 0.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 12.5 * u, oy + 8.95 * u, 0.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 13.4 * u, oy + 8.95 * u, 0.4 * u, 0.6 * u, '#f0cf7a');
      box(ox + 14.3 * u, oy + 8.95 * u, 0.4 * u, 0.6 * u, '#f0cf7a');
    }
    if (opts && opts.decor && opts.decor.length) drawDesk2d(cx, w, h, opts.decor);
    // container target: the still is the only character on screen, so follow orientation changes
    if (cv !== node) watch(node, rank, opts);
    return true;
  }

  /* 2D 스틸 아래쪽 양옆에 배치된 책상 소품을 작게 그린다 (사원증·저화질 미리보기용) */
  function drawDesk2d(cx, w, h, items) {
    var list = items.filter(function (id) { return DESK.some(function (it) { return it.id === id; }); });
    if (!list.length) return;
    var k = Math.min(w, h) / 64, base = h - k * 0.8;
    function b(x, y, bw, bh, col) { cx.fillStyle = col; cx.fillRect(x, y, bw, bh); }
    var spots = [[0.03, 0.06], [0.80, 0.72]];
    var order = ['cactus', 'lamp', 'plush', 'coffee', 'monitor', 'trophy', 'aquarium', 'frame', 'record', 'heater', 'calendar', 'bulbs'];
    list.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    list.slice(0, 4).forEach(function (id, i) {
      var left = i < 2, col = i % 2;
      var x = left ? w * (0.035 + col * 0.17) : w * (0.60 + col * 0.17);
      var y = base, u = k;
      if (id === 'cactus') {
        b(x, y - 6 * u, 4 * u, 3.4 * u, '#b5653a'); b(x + 0.6 * u, y - 6.2 * u, 2.8 * u, 0.7 * u, '#8f4d2c');
        b(x + 1.4 * u, y - 12 * u, 1.6 * u, 6 * u, '#3e8a4c'); b(x + 0.3 * u, y - 10.5 * u, 1.3 * u, 1.1 * u, '#3e8a4c');
        b(x + 2.9 * u, y - 9.5 * u, 1.2 * u, 1.1 * u, '#3e8a4c'); b(x + 3.8 * u, y - 11 * u, 1.0 * u, 2.4 * u, '#4c9a59');
      } else if (id === 'lamp') {
        b(x + 1.6 * u, y - 1.6 * u, 4.4 * u, 1.4 * u, '#3a3f4a'); b(x + 3.4 * u, y - 9 * u, 0.8 * u, 7.5 * u, '#525866');
        b(x + 1.2 * u, y - 13.2 * u, 5.2 * u, 4.4 * u, '#ffcf7a'); b(x + 2.0 * u, y - 14.4 * u, 3.6 * u, 1.4 * u, '#ffe2a3');
      } else if (id === 'plush') {
        b(x + 0.8 * u, y - 8.5 * u, 5.6 * u, 7.5 * u, '#ffc53a'); b(x + 0.4 * u, y - 3.2 * u, 2.0 * u, 2.6 * u, '#ffc53a');
        b(x + 4.8 * u, y - 3.2 * u, 2.0 * u, 2.6 * u, '#ffc53a'); b(x + 2.2 * u, y - 6.0 * u, 0.9 * u, 1.0 * u, '#24201c');
        b(x + 4.1 * u, y - 6.0 * u, 0.9 * u, 1.0 * u, '#24201c'); b(x + 2.0 * u, y - 7.6 * u, 3.2 * u, 1.0 * u, '#ffd24a');
      } else if (id === 'coffee') {
        b(x + 1.0 * u, y - 13.0 * u, 5.2 * u, 11.4 * u, '#2c2f36'); b(x + 0.8 * u, y - 14.0 * u, 5.6 * u, 1.2 * u, '#c7ccd4');
        b(x + 2.6 * u, y - 5.4 * u, 2.0 * u, 2.2 * u, '#f4f1ea'); b(x + 4.6 * u, y - 8.5 * u, 0.8 * u, 0.8 * u, '#ff6a4e');
      } else if (id === 'monitor') {
        b(x + 0.6 * u, y - 12.5 * u, 6.0 * u, 5.4 * u, '#14181f'); b(x + 1.0 * u, y - 12.0 * u, 5.2 * u, 4.4 * u, '#7fd0ee');
        b(x + 1.4 * u, y - 11.5 * u, 2.0 * u, 3.4 * u, '#a9e2f5'); b(x + 3.9 * u, y - 9.2 * u, 2.0 * u, 1.2 * u, '#4a8daa');
        b(x + 2.4 * u, y - 7.1 * u, 2.4 * u, 0.8 * u, '#2a2e36'); b(x + 1.8 * u, y - 6.3 * u, 3.6 * u, 0.7 * u, '#2a2e36');
      } else if (id === 'trophy') {
        b(x + 1.2 * u, y - 2.0 * u, 4.4 * u, 2.0 * u, '#3a2a1c'); b(x + 2.8 * u, y - 4.6 * u, 1.2 * u, 2.6 * u, '#e7bd63');
        b(x + 1.2 * u, y - 10.5 * u, 4.4 * u, 6.0 * u, '#f0c94a'); b(x + 0.2 * u, y - 9.0 * u, 1.0 * u, 3.0 * u, '#e7bd63');
        b(x + 5.6 * u, y - 9.0 * u, 1.0 * u, 3.0 * u, '#e7bd63'); b(x + 2.6 * u, y - 8.4 * u, 1.6 * u, 1.6 * u, '#fff2c4');
      } else if (id === 'aquarium') {
        b(x + 0.6 * u, y - 13.5 * u, 6.0 * u, 8.0 * u, '#3c7f9c'); b(x + 1.0 * u, y - 13.0 * u, 5.2 * u, 7.0 * u, '#7fd8ef');
        b(x + 2.2 * u, y - 11.2 * u, 1.8 * u, 1.0 * u, '#ff9a4e'); b(x + 4.2 * u, y - 9.0 * u, 1.6 * u, 0.9 * u, '#ffd24a');
        b(x + 1.4 * u, y - 5.5 * u, 0.8 * u, 2.2 * u, '#3e8a4c'); b(x + 4.6 * u, y - 5.0 * u, 0.8 * u, 1.8 * u, '#3e8a4c');
        b(x + 0.4 * u, y - 5.5 * u, 6.4 * u, 1.6 * u, '#5a3a24');
      } else if (id === 'frame') {
        b(x + 1.2 * u, y - 16.0 * u, 4.8 * u, 6.2 * u, '#8a6a3a'); b(x + 1.8 * u, y - 15.4 * u, 3.6 * u, 5.0 * u, '#f7f1e3');
        b(x + 2.4 * u, y - 14.2 * u, 2.4 * u, 0.5 * u, '#b6c2d1'); b(x + 2.4 * u, y - 13.0 * u, 2.0 * u, 0.4 * u, '#b6c2d1');
        b(x + 3.3 * u, y - 12.2 * u, 1.2 * u, 1.2 * u, '#d9473a');
      } else if (id === 'calendar') {
        b(x + 0.8 * u, y - 7.4 * u, 5.4 * u, 6.4 * u, '#f7f1e3'); b(x + 0.8 * u, y - 7.4 * u, 5.4 * u, 1.7 * u, '#d9473a');
        for (var ci = 0; ci < 6; ci++) b(x + (1.4 + (ci % 3) * 1.6) * u, y - (4.9 - Math.floor(ci / 3) * 1.8) * u, 0.9 * u, 0.9 * u, ci === 5 ? '#d9473a' : '#b6a98c');
      } else if (id === 'record') {
        b(x + 0.4 * u, y - 4.2 * u, 6.4 * u, 3.4 * u, '#7a4a2a'); b(x + 0.4 * u, y - 5.0 * u, 6.4 * u, 0.9 * u, '#a86a3e');
        b(x + 1.0 * u, y - 6.0 * u, 4.2 * u, 1.0 * u, '#16171a'); b(x + 2.7 * u, y - 6.4 * u, 0.8 * u, 0.5 * u, '#d9473a'); b(x + 5.6 * u, y - 7.6 * u, 0.6 * u, 2.8 * u, '#c7ccd4');
      } else if (id === 'heater') {
        b(x + 0.8 * u, y - 7.6 * u, 5.4 * u, 6.6 * u, '#3a3f4a'); b(x + 1.5 * u, y - 6.8 * u, 4.0 * u, 4.4 * u, '#ff7a34');
        b(x + 1.5 * u, y - 5.6 * u, 4.0 * u, 0.6 * u, '#ffd27a'); b(x + 1.5 * u, y - 4.0 * u, 4.0 * u, 0.6 * u, '#ffd27a'); b(x + 0.4 * u, y - 1.0 * u, 6.2 * u, 0.9 * u, '#24272e');
      } else if (id === 'bulbs') {
        b(x, y - 15.6 * u, 7.0 * u, 0.4 * u, '#4a3b30');
        ['#ff6a4e', '#ffd24a', '#6fd38a', '#7fb8ff'].forEach(function (cc, bi) { b(x + (0.3 + bi * 1.8) * u, y - 15.2 * u, 1.1 * u, 1.6 * u, cc); });
      }
    });
  }

  /* Redraw the flat still when its box changes size (tablet rotation, split view). */
  function watch(node, rank, opts) {
    if (!node || node.__cast2dRo || !window.ResizeObserver) return;
    try {
      node.__cast2dRo = new ResizeObserver(function () { draw2d(node, rank, opts); });
      node.__cast2dRo.observe(node);
    } catch (e) { node.__cast2dRo = null; }
  }

  /* motion:false asks for a single rendered frame (동작 줄이기 · 낮은 화질). The scene still gets the
     real 3D character — just without the idle sway — and the flat still stays as the fallback. */
  function wants3d(opts) {
    if (typeof window.loadThree !== 'function') return false;
    if (opts && opts.motion === false) return true;
    return !lowEnd();
  }

  var jobs = new Map();

  /* WebGL 컨텍스트는 페이지마다 몇 개뿐이다 (Chrome 은 16개를 넘기면 가장 오래된 것부터 강제로 뺏는다).
     예전에는 캐릭터를 그릴 때마다 새 컨텍스트를 만들고 놓아주지 않아서, 시나리오 장면이 쌓이면
     마지막에는 보드(공유 렌더러)의 컨텍스트까지 뺏겼다 — 화면 전체가 하얗게 되고 스스로 돌아오지 않는다.
     그래서 (1) 한 자리에서는 쓰던 캔버스·컨텍스트를 이어 쓰고, (2) 자리를 비우면 반드시 돌려주고,
     (3) 동시에 살아 있는 컨텍스트는 MAX_LIVE 개로 묶어 둔다. */
  var MAX_LIVE = 4, live = [];
  function forget(renderer) {
    for (var k = live.length - 1; k >= 0; k--) if (live[k] === renderer) live.splice(k, 1);
    // quality.js 는 만든 렌더러를 모두 들고 있다 — 여기서 빼지 않으면 캔버스·컨텍스트가 GC 되지 않는다
    try { if (window.GQ && GQ.renderers) GQ.renderers = GQ.renderers.filter(function (r) { return r !== renderer; }); } catch (e) {}
  }
  function release(renderer) {
    if (!renderer || renderer.__castDead) return;
    renderer.__castDead = true;
    // forceContextLoss 를 거친 캔버스는 다시 쓸 수 없다 — 다음 그림이 새 캔버스로 갈아 끼우게 표시해 둔다
    try { if (renderer.domElement) renderer.domElement.__castCtxDead = true; } catch (e) {}
    try { var owner = renderer.__castOwner; if (owner && owner.__castRenderer === renderer) owner.__castRenderer = null; } catch (e) {}
    // 그 자리의 그림 루프도 같이 세운다 — 놓아준 렌더러를 계속 그리면 lost 컨텍스트에 매 프레임 렌더를 시도한다
    try { var stopper = renderer.__castStopFn; if (stopper) { renderer.__castStopFn = null; stopper(); } } catch (e) {}
    try { renderer.dispose(); } catch (e) {}
    try { if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
    forget(renderer);
  }
  function trimLive() { while (live.length > MAX_LIVE) release(live[0]); }
  /* 화면에서 이미 사라진 캐릭터의 컨텍스트를 돌려준다.
     결과 카드·적발창·시나리오처럼 무대를 통째로 다시 그리는 자리는 예전 캔버스가 DOM 밖으로 나가는데,
     그때 컨텍스트를 놓아주지 않으면 재도전·대사 한 줄마다 하나씩 쌓여 보드의 컨텍스트까지 밀려난다. */
  function sweep() {
    if (!live.length) return;
    for (var k = live.length - 1; k >= 0; k--) {
      var r = live[k];
      if (!r.domElement || !r.domElement.isConnected) release(r);
    }
  }

  function show(canvas, opts) {
    opts = opts || {};
    if (opts.flat || !wants3d(opts)) { try { draw2d(canvas, opts.rank || 1, opts); } catch (e) { console.error('[cast]', e); } return Promise.resolve(false); }
    sweep();
    // 같은 자리에 다시 그린다(장면 다음 대사): 이전 화면은 멈추되 컨텍스트는 남겨 다음 그림이 이어 쓴다
    if (canvas.__castStop) { try { canvas.__castStop(false); } catch (e) {} canvas.__castStop = null; }
    var token = {};
    jobs.set(canvas, token);
    return window.loadThree().then(function () {
      if (jobs.get(canvas) !== token) return false;
      return mount3d(canvas, opts, token);
    }).catch(function (err) { console.error('[cast]', err); try { draw2d(canvas, opts.rank || 1, opts); } catch (e2) { console.error('[cast2d]', e2); } return false; });
  }

  function mount3d(canvas, opts, token) {
    var T = window.THREE, L = look(opts.rank || 1);
    var view = canvas.__castView && canvas.__castView.parentNode ? canvas.__castView : null;
    if (!view) {
      if (canvas.tagName !== 'CANVAS') {
        view = document.createElement('canvas');
        view.className = 'cast-view';
        canvas.appendChild(view);
        canvas.__castView = view;
      } else view = canvas;
    }
    // 컨텍스트를 돌려준(forceContextLoss) 캔버스는 같은 자리에 새 캔버스를 갈아 끼운다
    if (view.__castCtxDead) {
      var fresh = document.createElement('canvas');
      fresh.className = view.className || 'cast-view';
      if (view.parentNode) view.parentNode.replaceChild(fresh, view);
      else if (canvas.tagName !== 'CANVAS') canvas.appendChild(fresh);
      else { try { draw2d(canvas, opts.rank || 1, opts); } catch (e) {} return false; }
      view = fresh;
      canvas.__castView = view;
    }
    view.style.display = '';
    view.style.visibility = '';
    var stale = canvas.querySelector ? canvas.querySelector('canvas.cast-still') : null;
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    /* 같은 캔버스에 WebGLRenderer 를 새로 만들면 안 된다. getContext 는 같은 컨텍스트를 돌려주는데
       새 렌더러의 상태 캐시(프로그램·텍스처·VAO·조명)는 비어 있어 실제 GL 상태와 어긋난다.
       대사 두 번째 줄부터 캐릭터와 사무실이 전부 하얗게 날아가던 원인이 이것이다.
       그래서 같은 자리에서는 렌더러 자체를 주차해 두고 다음 대사가 이어 쓴다. */
    var renderer = canvas.__castRenderer;
    if (renderer && (renderer.__castDead || renderer.domElement !== view)) renderer = null;
    if (renderer) {
      var gl0 = null;
      try { gl0 = renderer.getContext(); } catch (e) {}
      if (!gl0 || (gl0.isContextLost && gl0.isContextLost())) {
        release(renderer); renderer = null;
        // 잃은 컨텍스트의 캔버스는 재사용 불가 — 새 캔버스로 갈아 끼우고 아래에서 렌더러를 새로 만든다
        var fresh2 = document.createElement('canvas');
        fresh2.className = view.className || 'cast-view';
        if (view.parentNode) view.parentNode.replaceChild(fresh2, view);
        else if (canvas.tagName !== 'CANVAS') canvas.appendChild(fresh2);
        else { try { draw2d(canvas, opts.rank || 1, opts); } catch (e) {} return false; }
        view = fresh2;
        canvas.__castView = view;
      }
    }
    if (!renderer) {
      try { renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true, powerPreference: 'low-power', stencil: false }); }
      catch (e) { console.error('[cast] context', e); try { draw2d(canvas, opts.rank || 1, opts); } catch (e2) {} return false; }
      live.push(renderer); trimLive();
    }
    canvas.__castRenderer = renderer;
    renderer.__castOwner = canvas;
    if (view.__castOnLost) { try { view.removeEventListener('webglcontextlost', view.__castOnLost, false); } catch (e) {} view.__castOnLost = null; }
    // 별자국과 같은 상한(2). 화질(GQ) 설정이 기기별로 다시 캡을 씌운다 — 해상도를 낮추는 경량화가 아니다.
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    var scene = new T.Scene();
    var bgTex = backdropTex(T, opts.office === false ? 0x243044 : roomColor(opts.rank, opts.room));
    scene.background = bgTex;
    var envTex = null;
    try { envTex = studioEnv(T, renderer); scene.environment = envTex; } catch (e) { envTex = null; }
    // 별자국 3점 조명: 쿨 앰비언트/하늘빛 + 웜 키(그림자) + 블루 림
    scene.add(new T.HemisphereLight(0xdfe9ff, 0x3a2c20, 0.55));
    scene.add(new T.AmbientLight(0xdfe9ff, 0.35));
    var dir = new T.DirectionalLight(0xfff2d8, 1.35);
    dir.position.set(2.6, 4.2, 3.2);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);                 // quality.js가 화질 단계로 스케일한다 (낮음 512)
    dir.shadow.camera.left = -2.2; dir.shadow.camera.right = 2.2;
    dir.shadow.camera.top = 2.9; dir.shadow.camera.bottom = -0.6;
    dir.shadow.camera.near = 0.5; dir.shadow.camera.far = 12;
    dir.shadow.bias = -0.0005; dir.shadow.normalBias = 0.02; dir.shadow.radius = 6;
    scene.add(dir);
    var rim = new T.DirectionalLight(0x86b4ff, 0.75);
    rim.position.set(-3.2, 2.4, -2.6);
    scene.add(rim);
    var bounce = new T.DirectionalLight(0xffd9a8, 0.28);
    bounce.position.set(-1.5, 0.8, 3.5);
    scene.add(bounce);
    if (opts.office !== false) {
      // 창문 쪽에서 들어오는 빛: 밤에는 차가운 달빛, 낮에는 따뜻한 햇빛이 어깨를 감싼다
      var night = opts.room === 'night';
      var win = new T.PointLight(night ? 0x7fa6ff : 0xffcf96, night ? 0.55 : 0.7, 4.2, 1.6);
      win.position.set(0.75, 1.45, -0.55);
      scene.add(win);
    }
    var camera = new T.PerspectiveCamera(32, 1, 0.4, 14);
    var box = canvas.tagName === 'CANVAS' ? view : canvas;
    var wide = opts.office !== false && !opts.close && !opts.walk && opts.pose !== 'tattle';
    var loop = opts.motion !== false && !lowEnd();   // false: 한 프레임만 그린다 (동작 줄이기 · 낮은 화질)
    var ready = false;
    var headTop = 2.18;                 // 캐릭터를 만든 뒤 실제 머리 끝으로 바꾼다
    function frameWide() {
      // 머리 위 여백을 두고 발끝까지, 그리고 가로로는 책상·창문이 보일 만큼 물러선다
      var y0 = -0.12, y1 = headTop + 0.16, mid = (y0 + y1) / 2;
      var fov = 30, t = Math.tan(fov * Math.PI / 360), asp = camera.aspect || 1;
      var dist = Math.max((y1 - y0) * 1.04 / 2 / t, 1.0 / (t * asp));
      dist = Math.min(dist, 6.4) * (opts.zoom || 1);
      camera.fov = fov;
      camera.position.set(0.05, mid + 0.06, dist);
      camera.lookAt(0, mid, 0.12);
    }
    function fit() {
      var w = box.clientWidth, h = box.clientHeight;
      if (w < 2 || h < 2) return;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (wide) frameWide();
      camera.updateProjectionMatrix();
      // 16:9 같은 넓은 화면에서는 벽·바닥을 화면 너비만큼 옆으로 늘려 양옆이 비지 않게 한다 (검은 막대 방지)
      if (wide && officeRig) {
        var distW = camera.position.z + 1.0;
        var visW = 2 * distW * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
        var kx = Math.max(1, visW / 4.2);
        if (officeRig.wall) officeRig.wall.scale.x = kx;
        if (officeRig.floor) officeRig.floor.scale.x = Math.max(1, visW / 3.4);
        if (officeRig.tex) officeRig.tex.repeat.x = kx;
        officeRig.kx = kx;
      }
      if (!loop && ready) renderer.render(scene, camera);   // 정지 화면: 크기가 바뀌면 한 장 다시
    }
    fit();
    requestAnimationFrame(fit);
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(fit); ro.observe(box); } catch (e) {} }
    var shop = workshop(T);
    shop.own(bgTex); if (envTex) shop.own(envTex); shop.own(shadowBin(dir));
    var officeRig = null;
    if (opts.office !== false) officeRig = buildOffice(shop, T, scene, opts.rank, opts.room, decorList(opts), !!opts.front);
    var plain = !!opts.plain;
    shop.usePattern(plain ? 0 : (L.pat || 1), plain ? {} : hairMap(L));
    var rig = buildBody(shop, L, plain, opts.rank || 1);
    var baseY = opts.office === false ? 0 : (L.kid ? (opts.front ? 0.66 : 0.048) : 0.115);   // 꼬마는 책상 뒤에서 발판에 올라선다
    rig.root.position.y = baseY;
    scene.add(rig.root);
    try { var bb = new T.Box3().setFromObject(rig.root); if (isFinite(bb.max.y) && bb.max.y > 0.3) { headTop = bb.max.y; fit(); } } catch (e) {}
    var contact = new T.Mesh(new T.PlaneGeometry(1.35, 0.9),
      new T.MeshBasicMaterial({ map: contactTex(T), transparent: true, depthWrite: false, opacity: 0.85 }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(0, opts.office === false ? 0.012 : 0.066, 0.04);
    contact.renderOrder = 1;
    scene.add(contact);
    shop.own(contact.geometry); shop.own(contact.material); shop.own(contact.material.map);
    var t0 = Date.now(), raf = 0, alive = true;
    /* 컨텍스트를 잃으면(lost) 그 캔버스는 흰 화면으로 남는다.
       기기·WebView 의 컨텍스트 한도가 빠듯할 때 실제로 일어나는 일이고, 보드가 밀리면 화면 전체가 하얗게 된다.
       잃은 자리는 바로 감추고 2D 스틸로 대체해서 흰 캔버스가 화면에 남지 않게 한다. */
    function onLost(e) {
      try { if (e) e.preventDefault(); } catch (err) {}
      if (!alive) return;
      alive = false; cancelAnimationFrame(raf);
      try { if (ro) ro.disconnect(); } catch (err) {}
      try { shop.dispose(); } catch (err) {}
      try { view.style.visibility = 'hidden'; } catch (err) {}
      if (canvas.__castStop === stop) canvas.__castStop = null;
      if (jobs.get(canvas) === token) jobs.delete(canvas);
      release(renderer);
      try { draw2d(canvas, opts.rank || 1, opts); } catch (err) {}
    }
    view.__castOnLost = onLost;
    view.addEventListener('webglcontextlost', onLost, false);
    function frame() {
      if (!alive || jobs.get(canvas) !== token) return;
      // 배터리 절약(기본 30fps): 마지막으로 그린 뒤 1/30초가 지나기 전에는 건너뛰어요(시계는 Date.now() 기준이라 속도는 그대로).
      if (window.FPS30 && FPS30.skip(Date.now(), frame._t || 0)) { if (loop) raf = requestAnimationFrame(frame); return; }
      frame._t = Date.now();
      var clock = (Date.now() - t0) / 1000;
      var walk = opts.walk ? Math.min(1, clock / 1.5) : 1;
      rig.root.position.z = opts.walk ? 1.6 * (1 - walk) : opts.front ? -0.34 : 0;
      var hip = rig.hipY == null ? 0.76 : rig.hipY;
      var kid = !!L.kid;
      var rankN = opts.rank || 1;
      // 대기·감정 모션: 깜빡임 · 숨쉬기 · 어깨 으쓱 · 고개 끄덕임
      var bl = clock % 4.3;
      var blink = bl > 4.16 ? 0.1 : (bl > 4.07 ? 0.5 : 1);
      var br = Math.sin(clock * 1.9);
      var shp = clock % 7.3;
      var shrug = shp < 0.55 ? Math.sin(shp / 0.55 * Math.PI) : 0;
      var nph = (clock + 1.4) % 5.6;
      var nod = nph < 0.55 ? Math.sin(nph / 0.55 * Math.PI) : 0;
      if (opts.pose === 'tattle') {
        var hop = Math.pow(Math.abs(Math.sin(clock * 6.5)), 1.35);
        rig.root.position.y = baseY + hop * (kid ? 0.1 : 0.06);
        rig.legL.rotation.x = -0.1 - hop * 0.9;
        rig.legR.rotation.x = 0.18;
        rig.armR.rotation.x = -1.5;
        rig.armR.rotation.z = -0.2;
        rig.armL.rotation.x = -0.2;
        rig.armL.rotation.z = 1.2;
        rig.torso.position.y = hip + Math.sin(clock * 6.5) * 0.015;
        rig.torso.rotation.z = Math.sin(clock * 6.5) * 0.05;
        if (rig.face && rig.face.mouth) {
          rig.face.mouth.rotation.z = 0.45;
          rig.face.mouth.scale.set(1.4, 0.35 + Math.abs(Math.sin(clock * 8)) * 0.3, 1);
          rig.face.eyeL.scale.y = 0.62 * blink;
          rig.face.eyeR.scale.y = 0.62 * blink;
        }
      } else {
        var swing = opts.walk && walk < 1 ? Math.sin(clock * 8) * 0.45 : Math.sin(clock * 1.6) * 0.08;
        rig.root.position.y = baseY + (kid ? 0 : br * 0.004);
        rig.root.position.x = Math.sin(clock * 0.7) * (kid ? 0.006 : 0.012);
        rig.armL.rotation.x = swing;
        rig.armR.rotation.x = -swing * 0.8;
        rig.armL.rotation.z = -shrug * 0.24;
        rig.armR.rotation.z = shrug * 0.24;
        if (rankN === 5 && rig.prop && rig.prop.mug) {                 // 잼과장: 가끔 커피 한 모금
          var sp = clock % 8.6;
          var sip = sp > 6.3 && sp < 7.5 ? Math.sin((sp - 6.3) / 1.2 * Math.PI) : 0;
          rig.armR.rotation.x = -0.5 - sip * 1.05 + br * 0.02;
          rig.armR.rotation.z = 0.1 + sip * 0.34 - shrug * 0.16;
        } else if (rankN === 7 && rig.prop && rig.prop.cs) {           // 잼부장: 서류가방을 든 채로 어깨 으쓱
          rig.armR.rotation.x = -swing * 0.4 + br * 0.02;
          rig.armR.rotation.z = 0.12 + shrug * 0.05;
        }
        rig.legL.rotation.x = -swing * 0.7;
        rig.legR.rotation.x = swing * 0.7;
        rig.torso.position.y = hip + br * (kid ? 0.01 : 0.015) + shrug * 0.025;
        rig.torso.rotation.x = br * 0.012 + nod * 0.02;
        rig.torso.rotation.z = 0;
        rig.torso.scale.x = 1 + br * 0.012; rig.torso.scale.z = 1 + br * 0.018;
        if (rig.head) {
          rig.head.rotation.x = nod * 0.16 + br * 0.01;
          rig.head.rotation.y = Math.sin(clock * 0.55) * 0.10;
          rig.head.rotation.z = Math.sin(clock * 0.8) * 0.025;
        }
        if (rig.face && rig.face.mouth) {
          rig.face.mouth.rotation.z = 0;
          rig.face.mouth.scale.set(1, 1 + Math.sin(clock * 6) * (opts.talk ? 0.8 : 0.15), 1);
          rig.face.eyeL.scale.y = blink;
          rig.face.eyeR.scale.y = blink;
        }
      }
      if (officeRig && officeRig.lamp) officeRig.lamp.intensity = 0.58 + Math.sin(clock * 2.3) * 0.06;
      if (!wide) {
        var lookY = kid ? 0.58 : (opts.close ? 1.22 : 1.05);
        var camZ = kid ? (opts.pose === 'tattle' ? 2.15 : 2.25) : (opts.close ? 2.7 : 3.2);
        var camY = kid ? 0.66 : (opts.close ? 1.28 : 1.18);
        camera.position.set(kid ? 0.28 : 0.06, camY, camZ);
        camera.lookAt(0, lookY, 0);
      }
      renderer.render(scene, camera);
      if (loop) raf = requestAnimationFrame(frame);
    }
    frame();
    ready = true;
    function stop(releaseIt) {
      alive = false; cancelAnimationFrame(raf);
      renderer.__castStopFn = null;
      try { if (ro) ro.disconnect(); shop.dispose(); } catch (e) {}
      if (releaseIt === false) {          // 다음 대사가 같은 자리에 그린다: 렌더러·컨텍스트를 주차해 이어 쓴다
        view.style.display = 'none';
        canvas.__castView = view;
        canvas.__castRenderer = renderer;
        return;
      }
      release(renderer);
      // 죽은 캔버스는 자리에 남겨 둔다 — 다음 그림이 새 캔버스로 갈아 끼울 자리 표시가 된다
      view.style.display = 'none';
      canvas.__castView = view;
    }
    canvas.__castStop = stop;
    renderer.__castStopFn = stop;
    return true;
  }

  // 배경: 단색 대신 위가 밝고 아래가 어두운 그라데이션 + 캐릭터 뒤 빛 웅덩이
  function backdropTex(T, hex) {
    var c = new T.Color(hex), cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var g = cv.getContext('2d');
    var top = c.clone().offsetHSL(0, 0, 0.10), bot = c.clone().offsetHSL(0, 0, -0.05);
    var css = function (col) { return '#' + col.getHexString(); };
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, css(top)); gr.addColorStop(0.55, css(c)); gr.addColorStop(1, css(bot));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    var rg = g.createRadialGradient(128, 104, 8, 128, 104, 150);
    rg.addColorStop(0, 'rgba(255,238,205,0.30)'); rg.addColorStop(0.6, 'rgba(255,238,205,0.08)'); rg.addColorStop(1, 'rgba(255,238,205,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    var vg = g.createRadialGradient(128, 128, 90, 128, 128, 190);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.34)');
    g.fillStyle = vg; g.fillRect(0, 0, 256, 256);
    var tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding;
    return tex;
  }

  // 보드(board3d makeStudioEnv)와 같은 방식의 작은 스튜디오 환경맵 — 구두·안경·넥타이핀 반사용
  /* 조명의 그림자 지도(최대 2048×2048)도 장면을 치울 때 함께 놓아준다 */
  function shadowBin(light) {
    return { dispose: function () { try { var s = light.shadow; ['map', 'mapPass'].forEach(function (k) { if (s && s[k]) { s[k].dispose(); s[k] = null; } }); } catch (e) {} } };
  }
  function studioEnv(T, renderer) {
    var sc = new T.Scene();
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 256;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#e9eef6'); g.addColorStop(0.48, '#7d8797'); g.addColorStop(0.52, '#4a4440'); g.addColorStop(1, '#1c1816');
    x.fillStyle = g; x.fillRect(0, 0, 16, 256);
    sc.add(new T.Mesh(new T.SphereGeometry(50, 32, 16),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), side: T.BackSide })));
    var panel = function (w, h, px, py, pz, k) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
      m.position.set(px, py, pz); m.lookAt(0, 0, 0); sc.add(m);
    };
    panel(34, 14, 0, 42, 4, 2.6); panel(12, 22, -38, 14, 14, 1.6); panel(12, 22, 36, 12, -16, 1.1);
    var pm = new T.PMREMGenerator(renderer);
    // 렌더 타깃의 텍스처만 dispose 하면 GPU 메모리가 돌아오지 않는다 → 타깃째 놓아준다 (2026-12-23: 판을 바꿀 때마다 쌓이던 것)
    var rt = pm.fromScene(sc, 0.035), env = rt.texture;
    env.dispose = function () { try { rt.dispose(); } catch (e) {} };
    sc.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    pm.dispose();
    return env;
  }

  function contactTex(T) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    var rg = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    rg.addColorStop(0, 'rgba(0,0,0,0.50)'); rg.addColorStop(0.55, 'rgba(0,0,0,0.32)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(cv);
  }

  function roomColor(rank, room) {
    if (room === 'boss' || rank >= 10) return 0x1a1208;
    if (room === 'night' || rank >= 7) return 0x141820;
    if (room === 'roof') return 0x2a2118;
    return 0x1c2430;
  }

  function hairMap(L) {
    var m = {}; m[L.shoe] = 5; m[L.hair] = 3; return m;
  }

  /* 옷감 텍스처 128px: 직조(씨실·날실) + 패턴별 질감.
     1=오피스 정장 직조, 2=핀스트라이프 체크, 3=머리카락 결, 5=구두 가죽 결 */
  function clothTex(T, color, pattern) {
    var c = new T.Color(color), cv = document.createElement('canvas');
    var S = 128;
    cv.width = cv.height = S;
    var g = cv.getContext('2d'), img = g.createImageData(S, S), d = img.data;
    var r = Math.round(c.r * 255), gc = Math.round(c.g * 255), b = Math.round(c.b * 255);
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var n = ((x * 13 + y * 7) % 17) - 8, k = 1;
      var weave = (((x >> 1) + (y >> 1)) % 2) ? 0.965 : 1.035;      // 직조 요철
      if (pattern === 2) {                                          // 핀스트라이프 + 옅은 체크
        k = weave;
        if (x % 32 < 2) k *= 1.22;
        else if (x % 32 === 16) k *= 0.92;
        if (y % 32 < 1) k *= 0.94;
      } else if (pattern === 3) {                                   // 머리카락: 세로 결 + 윤기 띠
        k = 0.88 + ((x * 7 + ((y * y) >> 4)) % 11) * 0.022;
        if (x % 23 < 3) k *= 1.13;
      } else if (pattern === 5) {                                   // 가죽: 셀 단위 결 + 주름
        var cell = ((x >> 2) * 31 + (y >> 2) * 17) % 13;
        k = 0.92 + cell * 0.012;
        if (((x + y * 2) % 41) < 1) k *= 0.9;
      } else {                                                      // 정장 직조 + 슬럽(굵기 변화)
        k = weave * (1 + n * 0.008);
        if (y % 19 === 0) k *= 0.97;
      }
      var i = (y * S + x) * 4;
      d[i] = Math.max(0, Math.min(255, r * k)); d[i + 1] = Math.max(0, Math.min(255, gc * k)); d[i + 2] = Math.max(0, Math.min(255, b * k)); d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var tex = new T.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }
  function workshop(T) {
    var geos = {}, mats = {}, bin = [];
    function geo(w, h, d) {
      var k = w + 'x' + h + 'x' + d;
      if (!geos[k]) { geos[k] = new T.BoxGeometry(w, h, d); bin.push(geos[k]); }
      return geos[k];
    }
    // 표면별 거칠기: 옷감은 별자국 기본값(.85/.05), 피부·머리·구두·눈은 더 매끈하게 반사한다
    function finish(color, pattern) {
      if (color === EYE) return { roughness: 0.22, metalness: 0.05, envMapIntensity: 0.9 };
      if (color === SKIN) return { roughness: 0.58, metalness: 0.0, envMapIntensity: 0.35 };
      if (color === MOUTH) return { roughness: 0.5, metalness: 0.0, envMapIntensity: 0.4 };
      if (pattern === 3) return { roughness: 0.42, metalness: 0.05, envMapIntensity: 0.7 };   // 머리
      if (pattern === 5) return { roughness: 0.32, metalness: 0.08, envMapIntensity: 0.9 };   // 구두 광택
      if (pattern === 2) return { roughness: 0.78, metalness: 0.05, envMapIntensity: 0.55 };  // 체크 정장
      return { roughness: 0.85, metalness: 0.05, envMapIntensity: 0.5 };
    }
    function mat(color, pattern) {
      var c = new T.Color(color);
      var k = c.getHexString() + ':' + (pattern || 0);
      if (mats[k]) return mats[k];
      var f = finish(color, pattern);
      var m = new T.MeshStandardMaterial({
        color: 0xffffff, map: pattern ? clothTex(T, color, pattern) : null,
        roughness: f.roughness, metalness: f.metalness, envMapIntensity: f.envMapIntensity
      });
      if (!pattern) m.color.copy(c.convertSRGBToLinear());
      mats[k] = m; bin.push(m); if (m.map) bin.push(m.map); return m;
    }
    var pattern = 0, byColor = {};
    function usePattern(p, map) { pattern = p || 0; byColor = map || {}; }
    function patOf(color, w, h, d) {
      if (color === SKIN || color === EYE || color === MOUTH) return 0;
      if (byColor[color]) return byColor[color];
      if (Math.max(w, h, d) < 0.12) return 0;
      return pattern;
    }
    function box(parent, w, h, d, color, x, y, z) {
      var mesh = new T.Mesh(geo(w, h, d), mat(color, patOf(color, w, h, d)));
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    function sphere(parent, r, color, x, y, z) {
      var g = new T.SphereGeometry(r, 20, 14); bin.push(g);
      var mesh = new T.Mesh(g, mat(color, 0));
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    function decalMat(color) {
      var c = new T.Color(color), k = 'decal:' + c.getHexString();
      if (mats[k]) return mats[k];
      var m = new T.MeshStandardMaterial({ color: c.convertSRGBToLinear(), roughness: 0.45, metalness: 0.05, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -2 });
      mats[k] = m; bin.push(m); return m;
    }
    function decal(parent, w, h, d, color, x, y, z) {
      var mesh = new T.Mesh(geo(w, h, Math.max(d, 0.03)), decalMat(color));
      mesh.position.set(x || 0, y || 0, z || 0); parent.add(mesh); return mesh;
    }
    function limb(parent, w, h, d, color, x, y, z) {
      var g = new T.Group(); g.position.set(x, y, z); parent.add(g); box(g, w, h, d, color, 0, -h / 2, 0); return g;
    }
    function pivot(parent, x, y, z) { var g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }
    return { box: box, sphere: sphere, decal: decal, limb: limb, pivot: pivot, usePattern: usePattern, mats: mats, own: function (o) { if (o) bin.push(o); }, dispose: function () { bin.forEach(function (o) { try { o.dispose(); } catch (e) {} }); } };
  }

  /* 잼꼬마 is 60% of an adult (hair top 1.96 → 1.18). Head is a near-cube. */
  function buildKid(shop, L) {
    var hoodie = 0xffc53a, shorts = L.shorts || 0x2a6fe0, sneaker = 0xf7f7f4, sole = 0x243036;
    var pack = 0x3aa0a8, strap = 0x245c86, cap = 0xffd24a, cheek = 0xff8fa3;
    shop.usePattern(1, {});
    var model = new (window.THREE.Group)();
    var rootG = new (window.THREE.Group)();
    rootG.add(model);
    var hip = 0.38, legH = 0.30;
    var legL = shop.limb(model, 0.16, legH, 0.18, shorts, -0.09, hip, 0);
    var legR = shop.limb(model, 0.16, legH, 0.18, shorts, 0.09, hip, 0);
    shop.box(legL, 0.22, 0.10, 0.30, sneaker, 0, -0.29, 0.04);
    shop.box(legR, 0.22, 0.10, 0.30, sneaker, 0, -0.29, 0.04);
    shop.box(legL, 0.24, 0.035, 0.32, sole, 0, -0.348, 0.04);
    shop.box(legR, 0.24, 0.035, 0.32, sole, 0, -0.348, 0.04);
    var torso = shop.pivot(model, 0, hip, 0);
    shop.box(torso, 0.44, 0.26, 0.24, hoodie, 0, 0.15, 0);
    shop.box(torso, 0.50, 0.10, 0.30, shorts, 0, 0.01, 0);
    shop.box(torso, 0.28, 0.22, 0.14, pack, 0, 0.16, -0.206);
    shop.box(torso, 0.20, 0.06, 0.02, 0xf0b42e, 0, 0.07, 0.127);                 // 후드 주머니
    shop.box(torso, 0.34, 0.07, 0.17, pack, 0, 0.265, -0.20);                    // 배낭 윗부분
    shop.box(legL, 0.225, 0.03, 0.31, 0xdfe6ee, 0, -0.245, 0.04);                // 운동화 스트라이프
    shop.box(legR, 0.225, 0.03, 0.31, 0xdfe6ee, 0, -0.245, 0.04);
    shop.box(torso, 0.045, 0.18, 0.04, strap, -0.14, 0.20, 0.158);
    shop.box(torso, 0.045, 0.18, 0.04, strap, 0.14, 0.20, 0.158);
    shop.box(torso, 0.08, 0.05, 0.04, 0xfff6ea, 0.10, 0.20, 0.158);
    shop.decal(torso, 0.08, 0.02, 0.03, cap, 0.10, 0.215, 0.206);
    var armL = shop.pivot(torso, -0.26, 0.22, 0);
    shop.box(armL, 0.12, 0.22, 0.12, hoodie, 0, -0.11, 0);
    shop.box(armL, 0.16, 0.10, 0.15, SKIN, 0, -0.24, 0);
    var armR = shop.pivot(torso, 0.26, 0.22, 0);
    shop.box(armR, 0.12, 0.22, 0.12, hoodie, 0, -0.11, 0);
    shop.box(armR, 0.16, 0.10, 0.15, SKIN, 0, -0.24, 0);
    var head = shop.pivot(torso, 0, 0.30, 0);
    shop.box(head, 0.46, 0.38, 0.42, SKIN, 0, 0.20, 0);
    var eyeL = shop.decal(head, 0.09, 0.08, 0.04, EYE, -0.10, 0.22, 0.248);
    var eyeR = shop.decal(head, 0.09, 0.08, 0.04, EYE, 0.10, 0.22, 0.248);
    shop.decal(head, 0.028, 0.028, 0.025, 0xffffff, -0.12, 0.245, 0.292);
    shop.decal(head, 0.028, 0.028, 0.025, 0xffffff, 0.08, 0.245, 0.292);
    shop.decal(head, 0.07, 0.035, 0.035, cheek, -0.15, 0.13, 0.248);
    shop.decal(head, 0.07, 0.035, 0.035, cheek, 0.15, 0.13, 0.248);
    var mouth = shop.decal(head, 0.08, 0.032, 0.035, MOUTH, 0, 0.08, 0.248);
    shop.box(head, 0.52, 0.09, 0.48, L.hair, 0, 0.415, 0);
    shop.box(head, 0.54, 0.07, 0.50, cap, 0, 0.485, 0);
    shop.box(head, 0.28, 0.04, 0.16, cap, 0, 0.45, 0.32);
    return { root: rootG, torso: torso, armL: armL, armR: armR, legL: legL, legR: legR, head: head, face: { eyeL: eyeL, eyeR: eyeR, mouth: mouth }, hipY: hip, rank: 1, prop: {} };
  }

  function buildBody(shop, L, plain, rank) {
    if (L.kid && !plain) return buildKid(shop, L);
    if (!plain) shop.usePattern(L.pat || 1, hairMap(L));
    else shop.usePattern(0, {});
    var R = Math.max(1, Math.min(10, rank || 1));
    var prop = { mug: null, cs: null, crown: null };
    var model = new (window.THREE.Group)();
    var rootG = new (window.THREE.Group)();
    rootG.add(model);
    var legL = shop.limb(model, 0.2, 0.66, 0.24, L.suit, -0.13, 0.76, 0);
    var legR = shop.limb(model, 0.2, 0.66, 0.24, L.suit, 0.13, 0.76, 0);
    shop.box(legL, 0.26, 0.16, 0.38, L.shoe, 0, -0.70, 0.07);
    shop.box(legR, 0.26, 0.16, 0.38, L.shoe, 0, -0.70, 0.07);
    shop.box(legL, 0.27, 0.035, 0.40, 0x14100c, 0, -0.795, 0.07);             // 구두 밑창
    shop.box(legR, 0.27, 0.035, 0.40, 0x14100c, 0, -0.795, 0.07);
    var torso = shop.pivot(model, 0, 0.76, 0);
    shop.box(torso, 0.54, 0.62, 0.32, L.suit, 0, 0.31, 0);
    shop.box(torso, 0.56, 0.07, 0.34, 0x241a12, 0, 0.035, 0);                 // 벨트
    shop.decal(torso, 0.09, 0.045, 0.03, 0xd6a440, 0, 0.035, 0.19);           // 버클
    shop.box(torso, 0.14, 0.36, 0.045, L.shirt, 0, 0.42, 0.200);
    shop.box(torso, 0.20, 0.055, 0.05, L.shirt, 0, 0.615, 0.185);             // 셔츠 칼라
    if (L.tie) {
      shop.box(torso, 0.075, 0.07, 0.045, L.tie, 0, 0.575, 0.235);            // 넥타이 매듭
      shop.box(torso, 0.055, L.boss ? 0.34 : 0.28, 0.04, L.tie, 0, 0.36, 0.256);
    }
    shop.decal(torso, 0.028, 0.028, 0.03, 0x1c1611, -0.10, 0.16, 0.19);       // 재킷 단추
    shop.decal(torso, 0.028, 0.028, 0.03, 0x1c1611, 0.10, 0.16, 0.19);
    shop.box(torso, 0.10, 0.025, 0.03, L.suit, -0.17, 0.10, 0.185);           // 주머니 덮개
    shop.box(torso, 0.10, 0.025, 0.03, L.suit, 0.17, 0.10, 0.185);
    shop.box(torso, 0.07, 0.30, 0.045, L.suit, -0.145, 0.42, 0.200);
    shop.box(torso, 0.07, 0.30, 0.045, L.suit, 0.145, 0.42, 0.200);
    if (L.badge && R !== 2) {                                                   // 잼인턴은 목걸이 사원증으로
      shop.box(torso, 0.09, 0.12, 0.04, 0xf2f4f8, 0.16, 0.40, 0.198);
      shop.decal(torso, 0.09, 0.026, 0.03, 0xf0cf7a, 0.16, 0.445, 0.248);
    }
    if (L.boss) shop.box(torso, 0.07, 0.07, 0.04, (R === 10 ? 0xf0cf7a : 0xf7f4ee), -0.14, 0.50, 0.198);  // 포켓 스퀘어
    var armL = shop.pivot(torso, -0.34, 0.54, 0);
    shop.box(armL, 0.15, 0.56, 0.18, L.suit, 0, -0.27, 0);
    shop.box(armL, 0.19, 0.16, 0.22, SKIN, 0, -0.58, 0);
    var armR = shop.pivot(torso, 0.34, 0.54, 0);
    shop.box(armR, 0.15, 0.56, 0.18, L.suit, 0, -0.27, 0);
    shop.box(armR, 0.19, 0.16, 0.22, SKIN, 0, -0.58, 0);
    var head = shop.pivot(torso, 0, 0.66, 0);
    shop.box(head, 0.16, 0.12, 0.16, SKIN, 0, -0.02, 0);                      // 목
    shop.box(head, 0.46, 0.46, 0.42, SKIN, 0, 0.23, 0);
    shop.box(head, 0.05, 0.11, 0.09, SKIN, -0.255, 0.23, 0);                  // 귀
    shop.box(head, 0.05, 0.11, 0.09, SKIN, 0.255, 0.23, 0);
    shop.decal(head, 0.045, 0.07, 0.035, 0xe2a87e, 0, 0.185, 0.248);          // 코
    shop.decal(head, 0.07, 0.04, 0.03, 0xff8fa3, -0.155, 0.14, 0.248);        // 볼터치
    shop.decal(head, 0.07, 0.04, 0.03, 0xff8fa3, 0.155, 0.14, 0.248);
    var eyeL = shop.decal(head, 0.07, 0.08, 0.04, EYE, -0.10, 0.26, 0.248);
    var eyeR = shop.decal(head, 0.07, 0.08, 0.04, EYE, 0.10, 0.26, 0.248);
    shop.decal(head, 0.024, 0.024, 0.025, 0xf7f4ee, -0.112, 0.278, 0.292);
    shop.decal(head, 0.024, 0.024, 0.025, 0xf7f4ee, 0.088, 0.278, 0.292);
    shop.decal(head, R === 7 ? 0.135 : 0.11, R === 7 ? 0.06 : 0.032, 0.04, R === 7 ? 0x17120f : L.hair, -0.10, R === 7 ? 0.352 : 0.345, 0.248);
    shop.decal(head, R === 7 ? 0.135 : 0.11, R === 7 ? 0.06 : 0.032, 0.04, R === 7 ? 0x17120f : L.hair, 0.10, R === 7 ? 0.352 : 0.345, 0.248);
    var mouth = shop.decal(head, 0.11, 0.032, 0.04, MOUTH, 0, 0.12, 0.248);
    shop.box(head, 0.56, 0.14, 0.52, L.hair, 0, 0.505, 0);
    shop.box(head, 0.40, 0.26, 0.07, L.hair, 0, 0.32, -0.263);
    shop.box(head, 0.055, 0.24, 0.32, L.hair, -0.276, 0.32, 0.02);
    shop.box(head, 0.055, 0.24, 0.32, L.hair, 0.276, 0.32, 0.02);
    if (L.boss) shop.box(head, 0.14, 0.06, 0.08, L.hair, 0.20, 0.58, 0.04);
    if (L.glasses) {
      // 금테 안경: 예전에는 통판이라 눈을 다 가렸다. 테 네 줄 + 콧대 + 다리로 그린다
      [-0.105, 0.105].forEach(function (x) {
        shop.decal(head, 0.168, 0.018, 0.03, 0xd6a440, x, 0.327, 0.292);
        shop.decal(head, 0.168, 0.018, 0.03, 0xd6a440, x, 0.196, 0.292);
        shop.decal(head, 0.018, 0.149, 0.03, 0xd6a440, x - 0.075, 0.2615, 0.292);
        shop.decal(head, 0.018, 0.149, 0.03, 0xd6a440, x + 0.075, 0.2615, 0.292);
        shop.box(head, 0.018, 0.02, 0.27, 0xd6a440, x < 0 ? -0.313 : 0.313, 0.30, 0.145);
      });
      shop.decal(head, 0.048, 0.016, 0.03, 0xd6a440, 0, 0.275, 0.292);
    }

    // ---------- 직급별 개성 소품 (Phase 2) ----------
    if (R === 2) {                                                             // 잼인턴: 배낭
      shop.box(torso, 0.62, 0.42, 0.17, 0x2f9aa3, 0, 0.37, -0.235);
      shop.box(torso, 0.50, 0.06, 0.175, 0x245c86, 0, 0.585, -0.235);
      shop.box(torso, 0.16, 0.05, 0.05, 0x245c86, 0, 0.63, -0.235);
      shop.box(torso, 0.055, 0.36, 0.03, 0x245c86, -0.17, 0.44, 0.172);
      shop.box(torso, 0.055, 0.36, 0.03, 0x245c86, 0.17, 0.44, 0.172);
      shop.box(torso, 0.12, 0.03, 0.03, 0xffd24a, 0.17, 0.56, 0.19);           // 배낭 스트랩 포인트
    }
    if (R === 2 || R === 3) {                                                  // 목걸이 사원증
      var lanL = shop.box(torso, 0.026, 0.28, 0.02, 0x2f6f9a, -0.055, 0.50, 0.272); lanL.rotation.z = -0.33;
      var lanR = shop.box(torso, 0.026, 0.28, 0.02, 0x2f6f9a, 0.055, 0.50, 0.272); lanR.rotation.z = 0.33;
      shop.box(torso, 0.16, 0.18, 0.035, 0xf2f4f8, 0, 0.375, 0.282);
      shop.box(torso, 0.16, 0.035, 0.04, 0xf0cf7a, 0, 0.45, 0.284);
      shop.box(torso, 0.055, 0.065, 0.03, 0x6fa8dc, -0.032, 0.385, 0.304);    // 사진
      shop.decal(torso, 0.07, 0.012, 0.03, 0x8a94a3, 0.03, 0.40, 0.304);
      shop.decal(torso, 0.06, 0.012, 0.03, 0x8a94a3, 0.025, 0.365, 0.304);
    }
    if (R === 4) {                                                             // 잼대리: 서류 뭉치 + 포켓 펜
      shop.box(armL, 0.17, 0.34, 0.07, 0xf4f1ea, -0.03, -0.37, 0.115);
      shop.box(armL, 0.17, 0.05, 0.075, 0xb8c4d4, -0.03, -0.215, 0.115);
      shop.decal(armL, 0.10, 0.02, 0.03, 0x8a94a3, -0.03, -0.33, 0.158);
      shop.decal(armL, 0.08, 0.02, 0.03, 0x8a94a3, -0.04, -0.40, 0.158);
      shop.box(torso, 0.022, 0.11, 0.02, 0x1c1611, 0.17, 0.145, 0.20);
      shop.box(torso, 0.026, 0.035, 0.024, 0xd6a440, 0.17, 0.205, 0.20);
    }
    if (R === 5) {                                                             // 잼과장: 커피머그
      prop.mug = shop.box(armR, 0.15, 0.15, 0.15, 0xd9473a, 0, -0.70, 0.135);
      shop.box(armR, 0.155, 0.03, 0.155, 0xf7f4ee, 0, -0.632, 0.135);
      shop.box(armR, 0.035, 0.10, 0.035, 0xd9473a, 0.095, -0.705, 0.135);     // 손잡이
      shop.box(armR, 0.035, 0.03, 0.035, 0xd9473a, 0.08, -0.66, 0.135);
      shop.box(armR, 0.035, 0.03, 0.035, 0xd9473a, 0.08, -0.75, 0.135);
    }
    if (R === 6) {                                                             // 잼차장: 콧수염 + 회중시계 체인 + 포켓 펜
      shop.decal(head, 0.14, 0.032, 0.04, 0x6a645c, 0, 0.158, 0.25);
      shop.box(torso, 0.022, 0.11, 0.02, 0x1c1611, 0.17, 0.145, 0.20);
      shop.box(torso, 0.026, 0.035, 0.024, 0xd6a440, 0.17, 0.205, 0.20);
      shop.decal(torso, 0.028, 0.028, 0.03, 0xd6a440, -0.07, 0.075, 0.192);
      shop.decal(torso, 0.028, 0.028, 0.03, 0xd6a440, -0.02, 0.06, 0.192);
      shop.decal(torso, 0.028, 0.028, 0.03, 0xd6a440, 0.03, 0.055, 0.192);
      shop.decal(torso, 0.028, 0.028, 0.03, 0xd6a440, 0.08, 0.065, 0.192);
      shop.box(torso, 0.07, 0.07, 0.03, 0xd6a440, 0.125, 0.085, 0.187);        // 회중시계
    }
    if (R === 7) {                                                             // 잼부장: 서류가방
      prop.cs = shop.box(armR, 0.36, 0.26, 0.14, 0x5a3a24, 0, -0.88, 0.02);
      shop.box(armR, 0.15, 0.045, 0.05, 0x3e2716, 0, -0.72, 0.02);
      shop.box(armR, 0.14, 0.14, 0.025, 0x6b4a30, 0, -0.88, 0.095);
      shop.decal(armR, 0.035, 0.035, 0.025, 0xf0cf7a, -0.10, -0.83, 0.108);
      shop.decal(armR, 0.035, 0.035, 0.025, 0xf0cf7a, 0.10, -0.83, 0.108);
    }
    if (R >= 8) {                                                              // 잼이사·상무: 넥타이핀 + 금장
      var gold = R === 9 ? 0xcfd6e0 : 0xf0cf7a;
      if (L.tie) shop.decal(torso, 0.065, 0.045, 0.03, gold, 0, 0.43, 0.30);   // 넥타이핀
      shop.decal(torso, 0.038, 0.038, 0.03, gold, -0.245, 0.52, 0.21);        // 라펠핀
      shop.decal(torso, 0.034, 0.034, 0.03, gold, -0.10, 0.16, 0.192);        // 금 단추
      shop.decal(torso, 0.034, 0.034, 0.03, gold, 0.10, 0.16, 0.192);
      shop.box(torso, 0.08, 0.08, 0.04, R === 9 ? 0xcfd6e0 : 0xf0cf7a, -0.14, 0.50, 0.198);  // 포켓 스퀘어
      shop.box(armL, 0.16, 0.04, 0.19, gold, 0, -0.50, 0);                    // 커프스
      shop.box(armR, 0.16, 0.04, 0.19, gold, 0, -0.50, 0);
      shop.box(armR, 0.168, 0.05, 0.198, 0xf0cf7a, 0, -0.445, 0);             // 금 시계
      shop.decal(armR, 0.05, 0.05, 0.03, 0xf7f4ee, 0, -0.445, 0.105);
    }
    if (R === 10) {                                                            // 잼사장: 왕관 + 금 숄더 + 붉은 숙장
      var cg = new (window.THREE.Group)(); head.add(cg); cg.position.set(0, 0.60, 0);
      shop.box(cg, 0.44, 0.08, 0.44, 0xf0c94a, 0, 0, 0);
      shop.box(cg, 0.075, 0.14, 0.075, 0xf0c94a, -0.17, 0.10, 0.17); shop.box(cg, 0.075, 0.14, 0.075, 0xf0c94a, 0.17, 0.10, 0.17);
      shop.box(cg, 0.075, 0.14, 0.075, 0xf0c94a, -0.17, 0.10, -0.17); shop.box(cg, 0.075, 0.14, 0.075, 0xf0c94a, 0.17, 0.10, -0.17);
      shop.box(cg, 0.085, 0.18, 0.085, 0xf0c94a, 0, 0.12, 0.18); shop.box(cg, 0.085, 0.18, 0.085, 0xf0c94a, 0, 0.12, -0.18);
      shop.sphere(cg, 0.034, 0xd9473a, 0, 0.005, 0.235);
      shop.sphere(cg, 0.022, 0x6fa8dc, -0.17, 0.035, 0.215); shop.sphere(cg, 0.022, 0x6fa8dc, 0.17, 0.035, 0.215);
      prop.crown = cg;
      shop.box(torso, 0.20, 0.055, 0.24, 0xf0cf7a, -0.28, 0.61, 0);            // 금 숄더(견장)
      shop.box(torso, 0.20, 0.055, 0.24, 0xf0cf7a, 0.28, 0.61, 0);
      shop.box(torso, 0.035, 0.07, 0.05, 0xf0cf7a, -0.28, 0.565, 0.12);
      shop.box(torso, 0.035, 0.07, 0.05, 0xf0cf7a, -0.33, 0.565, 0.04);
      shop.box(torso, 0.035, 0.07, 0.05, 0xf0cf7a, 0.28, 0.565, 0.12);
      shop.box(torso, 0.035, 0.07, 0.05, 0xf0cf7a, 0.33, 0.565, 0.04);
      var sash = shop.box(torso, 0.09, 0.76, 0.025, 0xc9342b, -0.02, 0.33, 0.215); sash.rotation.z = -0.62;
      shop.sphere(torso, 0.032, 0xf0cf7a, 0.12, 0.235, 0.235);                 // 숙장 메달
      shop.decal(torso, 0.035, 0.035, 0.03, 0xf0cf7a, -0.10, 0.16, 0.193);
      shop.decal(torso, 0.035, 0.035, 0.03, 0xf0cf7a, 0.10, 0.16, 0.193);
    }
    return { root: rootG, torso: torso, armL: armL, armR: armR, legL: legL, legR: legR, head: head, face: { eyeL: eyeL, eyeR: eyeR, mouth: mouth }, hipY: 0.76, rank: R, prop: prop };
  }

  // 벽: 위는 밝은 벽지, 아래는 나무 징두리 판넬, 위쪽에 천장 조명이 번지는 빛
  function wallTex(T, hex) {
    var c = new T.Color(hex), cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var g = cv.getContext('2d');
    var css = function (col) { return '#' + col.getHexString(); };
    var up = c.clone().offsetHSL(0, -0.05, 0.22), lo = c.clone().offsetHSL(0.02, 0.05, 0.10);
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, css(up.clone().offsetHSL(0, 0, 0.06))); gr.addColorStop(0.62, css(up));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 166);
    for (var i = 0; i < 256; i += 8) { g.fillStyle = 'rgba(255,255,255,' + (i % 16 ? 0.025 : 0.05) + ')'; g.fillRect(i, 0, 1, 166); }
    g.fillStyle = css(lo); g.fillRect(0, 166, 256, 90);
    for (var j = 0; j < 256; j += 32) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(j, 170, 2, 86); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(j + 2, 170, 1, 86); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 164, 256, 3);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 248, 256, 8);
    var glow = g.createRadialGradient(128, -10, 10, 128, -10, 170);
    glow.addColorStop(0, 'rgba(255,244,222,0.30)'); glow.addColorStop(1, 'rgba(255,244,222,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 256, 166);
    var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    return tex;
  }

  // 창밖: 낮 하늘·노을·밤 야경 위로 빌딩 실루엣과 불 켜진 창
  function viewTex(T, mode) {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    var g = cv.getContext('2d');
    var sky = mode === 'night' ? ['#0b1430', '#1d2a55', '#3b3f6e'] : mode === 'dusk' ? ['#2f3c78', '#d9786a', '#ffc27a'] : ['#6fa8dc', '#a9d0ee', '#e6f2fb'];
    var gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, sky[0]); gr.addColorStop(0.6, sky[1]); gr.addColorStop(1, sky[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    if (mode === 'night') for (var s = 0; s < 40; s++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + (s % 5) * 0.12) + ')'; g.fillRect((s * 53) % 256, (s * 29) % 60, 1, 1); }
    else if (mode !== 'dusk') { g.fillStyle = 'rgba(255,255,255,0.75)'; [[40, 26, 30], [150, 18, 40], [210, 34, 24]].forEach(function (c) { g.beginPath(); g.ellipse(c[0], c[1], c[2], c[2] * 0.32, 0, 0, Math.PI * 2); g.fill(); }); }
    var far = mode === 'night' ? '#1a2240' : mode === 'dusk' ? '#5a4a6e' : '#8fa7bf';
    var near = mode === 'night' ? '#0d1226' : mode === 'dusk' ? '#33294a' : '#5f7891';
    var lit = mode === 'night' ? 'rgba(255,214,140,0.95)' : mode === 'dusk' ? 'rgba(255,206,130,0.8)' : 'rgba(220,236,250,0.55)';
    [[far, 70, 0.55], [near, 95, 1]].forEach(function (layer, li) {
      var x = li ? -6 : 4;
      while (x < 256) {
        var w = 18 + ((x * 7 + li * 13) % 22), h = layer[1] * (0.35 + ((x * 13 + li * 5) % 50) / 80);
        g.fillStyle = layer[0]; g.fillRect(x, 128 - h, w, h);
        if (li || mode !== 'day') for (var yy = 128 - h + 5; yy < 124; yy += 7) for (var xx = x + 3; xx < x + w - 3; xx += 5)
          if (((xx * 31 + yy * 17) % 7) < (mode === 'day' ? 2 : 3)) { g.fillStyle = lit; g.fillRect(xx, yy, 2, 3); }
        x += w + 3;
      }
    });
    var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    return tex;
  }

  function buildOffice(shop, T, scene, rank, room, decor, front, duo) {
    shop.usePattern(0, {});
    decor = decor || [];
    var roof = room === 'roof';
    var has = function (id) { return decor.indexOf(id) >= 0; };
    var g = new T.Group(), q = g;
    // 창밖은 장면의 장소(room)로만 정한다. 직급과 상관없이 아침 로비는 낮, 야근 장면은 밤이다.
    var mode = room === 'night' ? 'night' : room === 'roof' ? 'dusk' : 'day';
    var wt = wallTex(T, roomColor(rank, room)), vt = viewTex(T, mode);
    wt.wrapS = T.RepeatWrapping; wt.needsUpdate = true;   // 16:9 큰 화면에서 벽을 옆으로 늘일 때 무늬가 늘어나지 않게 타일 반복
    shop.own(wt); shop.own(vt);
    var wall = null;
    if (room !== 'roof') {
      wall = new T.Mesh(new T.PlaneGeometry(4.4, 3.2), new T.MeshStandardMaterial({ map: wt, roughness: 0.92, metalness: 0 }));
      wall.position.set(0, 1.5, -1.0); wall.receiveShadow = true; g.add(wall);
      shop.own(wall.geometry); shop.own(wall.material);
    }
    var view = new T.Mesh(new T.PlaneGeometry(roof ? 6.6 : 0.86, roof ? 3.3 : 0.46), new T.MeshBasicMaterial({ map: vt }));
    if (roof) view.position.set(0, 1.5, -1.6); else view.position.set(0.7, 1.35, -0.808);
    g.add(view); shop.own(view.geometry); shop.own(view.material);
    shop.box(g, 3.6, 0.08, 3.6, 0x3a3228, 0, 0, 0.8);                        // 바닥 (카메라가 물러서도 끝이 안 보이게)
    var floorMesh = g.children[g.children.length - 1];
    /* 책상 꾸미기 화면(front)에서는 책상을 앞으로 당기고 사람을 뒤에 세운다. 소품이 사람에게 가려지지 않는다. */
    var SPOT = { desk: [0, 0, 0.62], cab: [-0.32, 0, -0.2], monitor: [-0.12, 0, 0.66], lamp: [-0.25, 0, 0.62], coffee: [-0.32, 0, -0.2], plush: [0.24, 0, 0.5],
      trophy: [-0.32, 0, -0.2], aquarium: [0.36, 0, -0.2], calendar: [-0.07, 0, 0.92], record: [0.0, 0, 0.7], heater: [-0.2, 0, 0.12], bulbs: [0, -0.68, 1.27], plant: [0.42, 0, -0.3], cactus: [0.12, 0, 0], frame: [-0.06, 0.1, 0] };
    /* 두 사람 장면에서는 오른쪽 사람이 창문을 가리므로 창문을 왼쪽 위로, 액자를 오른쪽으로 옮긴다 */
    var winX = duo === 2 ? 0.3 : -1.72;   // 창문은 키 작은 꼬마 쪽 벽에 둔다
    var DUO = { win: [winX, 0, 0], cactus: [winX, 0, 0], frame: [duo === 2 ? -0.42 : 1.98, 0, 0] };
    function part(id) {
      var p = new T.Group(), o = front ? SPOT[id] : duo ? DUO[id] : null;
      if (o) p.position.set(o[0], o[1], o[2]);
      g.add(p); return p;
    }
    if (!roof) {
      shop.box(g, 1.7, 0.025, 1.25, 0x27435f, 0, 0.045, 0.25);                // 러그
      shop.box(g, 1.5, 0.028, 1.05, 0x2f5073, 0, 0.048, 0.25);
      q = part('desk');
      var dw = front ? 1.78 : 1.3, lx = dw / 2 - 0.07;
      shop.box(q, dw, 0.08, 0.62, 0x6b5340, 0, 0.72, -0.55);                   // 책상
      shop.box(q, 0.07, 0.68, 0.07, 0x4a3b30, -lx, 0.36, -0.55);
      shop.box(q, 0.07, 0.68, 0.07, 0x4a3b30, lx, 0.36, -0.55);
      if (front) {
        shop.box(q, dw - 0.1, 0.5, 0.04, 0x5a4636, 0, 0.44, -0.30);           // 책상 앞판
        shop.box(q, dw - 0.34, 0.34, 0.02, 0x6b5340, 0, 0.44, -0.275);
      } else shop.box(q, 1.15, 0.56, 0.06, 0x4a3b30, 0, 1.06, -0.91);         // 파티션
      if (!(front && has('monitor'))) {
        shop.box(q, 0.44, 0.30, 0.04, 0x14181f, -0.28, 1.02, -0.72);          // 모니터
        shop.box(q, 0.38, 0.24, 0.045, 0x9fd0e8, -0.28, 1.02, -0.695);        // 화면 빛
      }
      if (front) { shop.box(q, 0.05, 0.12, 0.05, 0x14181f, -0.36, 0.82, -0.70); shop.box(q, 0.22, 0.02, 0.14, 0x14181f, -0.36, 0.77, -0.68); }
      shop.box(q, 0.34, 0.025, 0.13, 0x2a2e36, -0.28, 0.775, -0.48);          // 키보드
      shop.box(q, 0.09, 0.12, 0.09, 0xd9473a, front ? 0.33 : 0.34, 0.82, front ? -0.4 : -0.52); // 머그컵
      shop.box(q, 0.30, 0.04, 0.22, 0xf4f1ea, front ? 0.56 : 0.30, 0.78, front ? -0.34 : -0.38); // 서류
      q = part('cab');
      shop.box(q, 0.46, 0.7, 0.46, 0x2a241c, -0.98, 0.40, -0.15);             // 캐비닛
      q = part('win'); if (duo) view.position.x += winX;
      shop.box(q, 1.1, 0.70, 0.06, 0xc9d4e0, 0.7, 1.35, -0.9);                // 창틀
      shop.box(q, 1.16, 0.05, 0.12, 0xdfe6ee, 0.7, 0.99, -0.86);              // 창턱
      shop.box(q, 0.05, 0.46, 0.045, 0xc9d4e0, 0.7, 1.35, -0.825);
      q = part('plant');
      shop.box(q, 0.22, 0.26, 0.22, 0x9a5a3a, 1.05, 0.17, -0.35);             // 화분
      shop.sphere(q, 0.21, 0x3e7d4a, 1.05, 0.48, -0.35);
      shop.sphere(q, 0.15, 0x4c9459, 0.92, 0.60, -0.30);
    } else {                                                                   // 옥상: 책상 대신 난간, 벤치, 실외기
      shop.box(g, 7.2, 0.34, 0.14, 0x6f6a72, 0, 0.21, -0.92);
      shop.box(g, 7.2, 0.05, 0.2, 0x8b8590, 0, 0.40, -0.92);
      for (var ri = -15; ri <= 15; ri++) shop.box(g, 0.03, 0.5, 0.03, 0x8d95a3, ri * 0.24, 0.66, -0.92);
      shop.box(g, 7.2, 0.045, 0.06, 0xb4bccb, 0, 0.92, -0.92);
      shop.box(g, 0.95, 0.06, 0.32, 0x8a5f3c, 0.98, 0.38, -0.42);             // 벤치
      shop.box(g, 0.95, 0.14, 0.05, 0x8a5f3c, 0.98, 0.62, -0.6);
      [0.62, 1.34].forEach(function (bx) { shop.box(g, 0.06, 0.34, 0.28, 0x2f333c, bx, 0.2, -0.42); shop.box(g, 0.05, 0.3, 0.04, 0x2f333c, bx, 0.52, -0.58); });
      shop.box(g, 0.6, 0.5, 0.34, 0xb9c0ca, -1.06, 0.29, -0.5);               // 실외기
      shop.box(g, 0.4, 0.4, 0.02, 0x59606c, -1.12, 0.29, -0.32);
      for (var fi = 0; fi < 5; fi++) shop.box(g, 0.42, 0.018, 0.02, 0xd5dae2, -1.12, 0.14 + fi * 0.075, -0.305);
      shop.box(g, 0.07, 0.1, 0.07, 0xf4f1ea, 0.8, 0.46, -0.4);                // 종이컵
    }

    // ---------- 책상 꾸미기 소품 (배치한 것만) ----------
    var lampLight = null;
    if (has('monitor')) {                                                      // 울트라와이드 모니터 (기존 모니터 앞에 펼침)
      q = part('monitor');
      shop.box(q, 0.76, 0.34, 0.05, 0x0f1218, -0.28, 1.02, -0.64);
      shop.box(q, 0.70, 0.27, 0.02, 0x7fd0ee, -0.28, 1.02, -0.612);
      shop.box(q, 0.22, 0.22, 0.022, 0xb7e6f5, -0.43, 1.03, -0.600);
      shop.box(q, 0.30, 0.10, 0.022, 0x3f7f9c, -0.12, 0.975, -0.600);
      shop.box(q, 0.12, 0.22, 0.022, 0xf0cf7a, 0.01, 1.03, -0.600);
      shop.decal(q, 0.12, 0.02, 0.02, 0xe7f6fb, -0.43, 0.90, -0.598);
      shop.decal(q, 0.12, 0.02, 0.02, 0xe7f6fb, -0.57, 0.90, -0.598);
      shop.decal(q, 0.12, 0.02, 0.02, 0xe7f6fb, -0.29, 0.90, -0.598);
      shop.decal(q, 0.12, 0.02, 0.02, 0xe7f6fb, -0.15, 0.90, -0.598);
    }
    if (has('cactus')) {                                                       // 선인장
      q = part('cactus');
      shop.box(q, 0.11, 0.10, 0.11, 0xb5653a, 0.98, 1.065, -0.82);
      shop.box(q, 0.12, 0.025, 0.12, 0x8f4d2c, 0.98, 1.12, -0.82);
      shop.box(q, 0.065, 0.17, 0.065, 0x3e8a4c, 0.98, 1.21, -0.82);
      shop.box(q, 0.075, 0.045, 0.055, 0x4c9a59, 0.955, 1.235, -0.82);
      shop.box(q, 0.04, 0.075, 0.045, 0x3e8a4c, 0.935, 1.26, -0.82);
      shop.box(q, 0.075, 0.04, 0.055, 0x4c9a59, 1.01, 1.195, -0.82);
      shop.box(q, 0.04, 0.065, 0.045, 0x3e8a4c, 1.03, 1.213, -0.82);
      shop.sphere(q, 0.018, 0xd9473a, 0.98, 1.31, -0.82);
    }
    if (has('lamp')) {                                                         // 무드등
      q = part('lamp');
      shop.box(q, 0.13, 0.035, 0.13, 0x3a3f4a, -0.57, 0.785, -0.74);
      shop.box(q, 0.03, 0.30, 0.03, 0x525866, -0.57, 0.94, -0.74);
      shop.box(q, 0.20, 0.10, 0.16, 0xffcf7a, -0.57, 1.09, -0.70);
      shop.box(q, 0.22, 0.035, 0.18, 0xffe2a3, -0.57, 1.15, -0.70);
      lampLight = new T.PointLight(0xffb066, 0.6, 1.9, 1.7);
      lampLight.position.set(front ? -0.73 : -0.48, 1.04, front ? 0.16 : -0.46); scene.add(lampLight);
    }
    if (has('coffee')) {                                                       // 커피머신 (캐비닛 위)
      q = part('coffee');
      shop.box(q, 0.28, 0.34, 0.24, 0x2c2f36, -1.07, 0.92, -0.22);
      shop.box(q, 0.30, 0.045, 0.26, 0xc7ccd4, -1.07, 1.11, -0.22);
      shop.box(q, 0.12, 0.12, 0.08, 0x4a4f5a, -1.07, 0.93, -0.085);
      shop.box(q, 0.07, 0.085, 0.07, 0xf4f1ea, -1.07, 0.835, -0.07);           // 컵
      shop.box(q, 0.075, 0.02, 0.075, 0x6b3a1e, -1.07, 0.875, -0.07);           // 커피
      shop.sphere(q, 0.02, 0xff6a4e, -0.985, 1.045, -0.095);                    // 표시등
      shop.sphere(q, 0.02, 0x4cff8a, -0.935, 1.045, -0.095);
    }
    if (has('plush')) {                                                        // 잼꼬마 인형 (책상 앞 오른쪽)
      q = part('plush');
      shop.sphere(q, 0.095, 0xffc53a, 0.56, 0.855, -0.30);
      shop.sphere(q, 0.088, 0xffc53a, 0.56, 1.00, -0.30);
      shop.box(q, 0.20, 0.10, 0.19, 0xffd24a, 0.56, 1.075, -0.30);            // 모자
      shop.box(q, 0.11, 0.025, 0.06, 0xffd24a, 0.56, 1.045, -0.205);           // 모자 쨍
      shop.decal(q, 0.03, 0.035, 0.03, 0x24201c, 0.525, 1.005, -0.217);        // 눈
      shop.decal(q, 0.03, 0.035, 0.03, 0x24201c, 0.595, 1.005, -0.217);
      shop.decal(q, 0.06, 0.02, 0.03, 0xff8fa3, 0.505, 0.965, -0.225);         // 볼
      shop.decal(q, 0.06, 0.02, 0.03, 0xff8fa3, 0.615, 0.965, -0.225);
      shop.box(q, 0.075, 0.035, 0.03, 0x8d5b4a, 0.56, 0.948, -0.220);          // 입
    }
    if (has('trophy')) {                                                       // 승진 트로피 (캐비닛 앞쪽)
      q = part('trophy');
      shop.box(q, 0.17, 0.05, 0.17, 0x3a2a1c, -0.83, 0.775, -0.04);
      shop.box(q, 0.06, 0.12, 0.06, 0xd6a440, -0.83, 0.86, -0.04);
      shop.box(q, 0.20, 0.20, 0.20, 0xf0c94a, -0.83, 1.015, -0.04);
      shop.box(q, 0.04, 0.11, 0.04, 0xf0c94a, -0.95, 1.00, -0.04);
      shop.box(q, 0.04, 0.11, 0.04, 0xf0c94a, -0.71, 1.00, -0.04);
      shop.box(q, 0.045, 0.03, 0.04, 0xf0c94a, -0.935, 1.055, -0.04);
      shop.box(q, 0.045, 0.03, 0.04, 0xf0c94a, -0.725, 1.055, -0.04);
      shop.decal(q, 0.07, 0.07, 0.035, 0xfff2c4, -0.83, 1.02, 0.064);          // 별 반짝
      shop.decal(q, 0.14, 0.035, 0.03, 0x6b4a1a, -0.83, 0.80, 0.046);
    }
    if (has('frame')) {                                                        // 표창장 액자 (벽)
      q = part('frame');
      shop.box(q, 0.34, 0.44, 0.05, 0x8a6a3a, -0.82, 1.58, -0.965);
      shop.box(q, 0.27, 0.36, 0.02, 0xf7f1e3, -0.82, 1.58, -0.932);
      shop.box(q, 0.18, 0.025, 0.02, 0xb6c2d1, -0.82, 1.67, -0.920);
      shop.box(q, 0.18, 0.025, 0.02, 0xb6c2d1, -0.82, 1.64, -0.920);
      shop.box(q, 0.13, 0.025, 0.02, 0xb6c2d1, -0.845, 1.61, -0.920);
      shop.box(q, 0.10, 0.10, 0.03, 0xd9473a, -0.82, 1.50, -0.924);           // 붉은 직인
      shop.box(q, 0.06, 0.015, 0.02, 0xf0cf7a, -0.82, 1.76, -0.920);           // 리본
    }
    if (has('aquarium')) {                                                     // 수족관 (오른쪽 진열장)
      q = part('aquarium');
      shop.box(q, 0.46, 0.56, 0.38, 0x3a2e24, 0.92, 0.28, 0.15);              // 진열장
      shop.box(q, 0.50, 0.04, 0.42, 0x5a4634, 0.92, 0.575, 0.15);
      var tank = new T.Mesh(new T.BoxGeometry(0.44, 0.34, 0.36), new T.MeshStandardMaterial({ color: 0x8fe0f4, transparent: true, opacity: 0.2, roughness: 0.18, metalness: 0.05, envMapIntensity: 0.8 }));
      tank.position.set(0.92, 0.78, 0.15); q.add(tank); shop.own(tank.geometry); shop.own(tank.material);
      shop.box(q, 0.46, 0.035, 0.38, 0x20242c, 0.92, 0.965, 0.15);
      shop.box(q, 0.46, 0.035, 0.38, 0x20242c, 0.92, 0.595, 0.15);
      shop.box(q, 0.05, 0.34, 0.20, 0x20242c, 0.72, 0.78, 0.15);
      shop.box(q, 0.05, 0.34, 0.20, 0x20242c, 1.12, 0.78, 0.15);
      shop.box(q, 0.43, 0.3, 0.02, 0x2f8fc4, 0.92, 0.77, -0.01);              // 물빛 뒷면
      shop.box(q, 0.42, 0.035, 0.3, 0xe2cb95, 0.92, 0.63, 0.15);              // 모래
      shop.box(q, 0.10, 0.05, 0.04, 0xff7a2e, 0.86, 0.82, 0.28);              // 열대어
      shop.box(q, 0.04, 0.05, 0.03, 0xff9a4e, 0.80, 0.82, 0.28);
      shop.box(q, 0.08, 0.04, 0.04, 0xffd24a, 1.00, 0.72, 0.26);
      shop.box(q, 0.05, 0.16, 0.05, 0x3e8a4c, 0.80, 0.67, 0.26);              // 수초
      shop.box(q, 0.05, 0.12, 0.05, 0x4c9a59, 1.05, 0.65, 0.24);
      shop.sphere(q, 0.022, 0xffffff, 0.88, 0.90, 0.27); shop.sphere(q, 0.018, 0xffffff, 0.98, 0.86, 0.25);
    }
    if (has('calendar')) {                                                     // 탁상 달력 (책상 안쪽)
      q = part('calendar');
      shop.box(q, 0.20, 0.17, 0.035, 0xf7f1e3, 0.22, 0.85, -0.74);
      shop.box(q, 0.20, 0.045, 0.04, 0xd9473a, 0.22, 0.925, -0.738);
      shop.box(q, 0.20, 0.02, 0.09, 0x4a3b30, 0.22, 0.77, -0.74);
      for (var ci = 0; ci < 6; ci++) shop.decal(q, 0.03, 0.025, 0.02, ci === 5 ? 0xd9473a : 0xb6a98c, 0.165 + (ci % 3) * 0.055, 0.875 - Math.floor(ci / 3) * 0.045, -0.716);
    }
    if (has('record')) {                                                       // 레코드플레이어 (책상 안쪽 오른쪽)
      q = part('record');
      shop.box(q, 0.24, 0.07, 0.20, 0x7a4a2a, 0.51, 0.795, -0.73);
      shop.box(q, 0.25, 0.015, 0.21, 0xa86a3e, 0.51, 0.835, -0.73);
      var disc = new T.Mesh(new T.CylinderGeometry(0.082, 0.082, 0.012, 20), new T.MeshStandardMaterial({ color: 0x16171a, roughness: 0.35 }));
      disc.position.set(0.49, 0.85, -0.73); q.add(disc); shop.own(disc.geometry); shop.own(disc.material);
      shop.box(q, 0.035, 0.008, 0.035, 0xd9473a, 0.49, 0.859, -0.73);
      shop.box(q, 0.012, 0.012, 0.13, 0xc7ccd4, 0.60, 0.862, -0.71);
    }
    if (has('heater')) {                                                       // 미니 난로 (왼쪽 바닥)
      q = part('heater');
      shop.box(q, 0.30, 0.32, 0.14, 0x3a3f4a, -0.98, 0.22, 0.32);
      shop.box(q, 0.34, 0.035, 0.18, 0x24272e, -0.98, 0.065, 0.32);
      shop.box(q, 0.23, 0.20, 0.02, 0xff7a34, -0.98, 0.23, 0.392);
      shop.decal(q, 0.23, 0.02, 0.02, 0xffd27a, -0.98, 0.27, 0.402);
      shop.decal(q, 0.23, 0.02, 0.02, 0xffd27a, -0.98, 0.20, 0.402);
    }
    if (has('bulbs')) {                                                        // 꼬마전구 (파티션 위)
      q = part('bulbs');
      [0xff6a4e, 0xffd24a, 0x6fd38a, 0x7fb8ff, 0xff8fc0, 0xffd24a, 0x6fd38a, 0xff6a4e].forEach(function (cc, bi) {
        var bx = -0.52 + bi * 0.149, by = 1.315 - (bi % 2) * 0.03;
        shop.box(q, 0.012, 0.03, 0.012, 0x24272e, bx, by + 0.03, -0.855); shop.sphere(q, 0.024, cc, bx, by, -0.855);
      });
      shop.box(q, 1.10, 0.01, 0.012, 0x24272e, 0, 1.345, -0.86);
    }
    scene.add(g);
    return { wall: wall, floor: floorMesh, tex: wt, lamp: lampLight };
  }

  /* ---------- 투샷(두 사람) 장면 — 하나의 WebGL 컨텍스트 안에 왼쪽 '나', 오른쪽 '상대'를 세운다 ----------
     스토리 대화 장면 전용. 자리(.sc-stage)는 장면 하나에 하나이고, 대사가 바뀌어도 같은 캔버스·렌더러를 이어 쓴다.
     opts = { left:{rank,talk,pose,emotion}, right:{...}|null, active:'l'|'r', room, office, motion }
     active 쪽만 살짝 앞으로·밝게 + 말하기/감정 모션이 돈다. */
  function showDuo(canvas, opts) {
    opts = opts || {};
    if (opts.flat || !wants3d(opts)) { try { draw2dDuo(canvas, opts); } catch (e) { console.error('[cast]', e); } return Promise.resolve(false); }
    sweep();
    if (canvas.__castStop) { try { canvas.__castStop(false); } catch (e) {} canvas.__castStop = null; }
    var token = {};
    jobs.set(canvas, token);
    return window.loadThree().then(function () {
      if (jobs.get(canvas) !== token) return false;
      return mountDuo(canvas, opts, token);
    }).catch(function (err) { console.error('[cast]', err); try { draw2dDuo(canvas, opts); } catch (e2) { console.error('[cast2d]', e2); } return false; });
  }

  /* 낮은 화질·three 실패 때의 투샷 대체: 두 사람을 2D 스틸로 나란히 그린다 (WebGL 컨텍스트 없음) */
  function draw2dDuo(node, opts) {
    if (!node) return false;
    var w = node.querySelector('.cast-duo');
    if (!w) { w = document.createElement('div'); w.className = 'cast-duo'; node.appendChild(w); }
    w.style.display = '';
    w.innerHTML = '';
    var actKey = opts.active === 'l' || opts.active === 'r' ? opts.active : '';
    [['l', opts.left], ['r', opts.right]].forEach(function (p) {
      var key = p[0], o = p[1]; if (!o) return;
      var slot = document.createElement('div');
      slot.className = 'cast-duo-slot ' + key + (actKey === key ? ' act' : (actKey ? ' dim' : ''));
      var cv = document.createElement('canvas'); cv.className = 'cast-still'; cv.setAttribute('aria-hidden', 'true');
      slot.appendChild(cv); w.appendChild(slot);
      try { draw2d(slot, o.rank || 1, { decor: decorList(opts) }); } catch (e) {}
    });
    return true;
  }

  function mountDuo(canvas, opts, token) {
    var T = window.THREE;
    var left = opts.left || {}, right = opts.right || null;
    var LL = look(left.rank || 1), LR = right ? look(right.rank || 1) : null;
    var view = canvas.__castView && canvas.__castView.parentNode ? canvas.__castView : null;
    if (!view) {
      if (canvas.tagName !== 'CANVAS') {
        view = document.createElement('canvas'); view.className = 'cast-view';
        canvas.appendChild(view); canvas.__castView = view;
      } else view = canvas;
    }
    if (view.__castCtxDead) {
      var fresh = document.createElement('canvas'); fresh.className = view.className || 'cast-view';
      if (view.parentNode) view.parentNode.replaceChild(fresh, view); else if (canvas.tagName !== 'CANVAS') canvas.appendChild(fresh); else { try { draw2dDuo(canvas, opts); } catch (e) {} return false; }
      view = fresh; canvas.__castView = view;
    }
    view.style.display = ''; view.style.visibility = '';
    var duoOld = canvas.querySelector ? canvas.querySelector('.cast-duo') : null; if (duoOld && duoOld.parentNode) duoOld.parentNode.removeChild(duoOld);
    var stale = canvas.querySelector ? canvas.querySelector('canvas.cast-still') : null;
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    var renderer = canvas.__castRenderer;
    if (renderer && (renderer.__castDead || renderer.domElement !== view)) renderer = null;
    if (renderer) {
      var gl0 = null; try { gl0 = renderer.getContext(); } catch (e) {}
      if (!gl0 || (gl0.isContextLost && gl0.isContextLost())) {
        release(renderer); renderer = null;
        var fresh2 = document.createElement('canvas'); fresh2.className = view.className || 'cast-view';
        if (view.parentNode) view.parentNode.replaceChild(fresh2, view); else if (canvas.tagName !== 'CANVAS') canvas.appendChild(fresh2); else { try { draw2dDuo(canvas, opts); } catch (e) {} return false; }
        view = fresh2; canvas.__castView = view;
      }
    }
    if (!renderer) {
      try { renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true, powerPreference: 'low-power', stencil: false }); }
      catch (e) { console.error('[cast] context', e); try { draw2dDuo(canvas, opts); } catch (e2) {} return false; }
      live.push(renderer); trimLive();
    }
    canvas.__castRenderer = renderer; renderer.__castOwner = canvas;
    if (view.__castOnLost) { try { view.removeEventListener('webglcontextlost', view.__castOnLost, false); } catch (e) {} view.__castOnLost = null; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    var scene = new T.Scene();
    var rankR = (left && left.rank) || 2;   // 사무실 벽 색은 직급이 아니라 장소(room)로 정해진다 — 기본(2)은 로비·사무실의 푸른 회색
    var bgTex = backdropTex(T, roomColor(rankR, opts.room)); scene.background = bgTex;
    var envTex = null; try { envTex = studioEnv(T, renderer); scene.environment = envTex; } catch (e) { envTex = null; }
    scene.add(new T.HemisphereLight(0xdfe9ff, 0x3a2c20, 0.58));
    scene.add(new T.AmbientLight(0xdfe9ff, 0.36));
    var dir = new T.DirectionalLight(0xfff2d8, 1.35); dir.position.set(2.6, 4.2, 3.4); dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.left = -2.9; dir.shadow.camera.right = 2.9; dir.shadow.camera.top = 2.9; dir.shadow.camera.bottom = -0.6;
    dir.shadow.camera.near = 0.5; dir.shadow.camera.far = 14; dir.shadow.bias = -0.0005; dir.shadow.normalBias = 0.02; dir.shadow.radius = 6;
    scene.add(dir);
    var rim = new T.DirectionalLight(0x86b4ff, 0.75); rim.position.set(-3.2, 2.4, -2.6); scene.add(rim);
    var bounce = new T.DirectionalLight(0xffd9a8, 0.28); bounce.position.set(-1.5, 0.8, 3.5); scene.add(bounce);
    if (opts.office !== false) {
      var night = opts.room === 'night';
      var win = new T.PointLight(night ? 0x7fa6ff : 0xffcf96, night ? 0.55 : 0.7, 5.2, 1.6);
      win.position.set(0.75, 1.45, -0.55); scene.add(win);
    }
    var camera = new T.PerspectiveCamera(28, 1, 0.4, 16);
    var box = canvas.tagName === 'CANVAS' ? view : canvas;
    var loop = opts.motion !== false && !lowEnd();
    var shopO = workshop(T); shopO.own(bgTex); if (envTex) shopO.own(envTex); shopO.own(shadowBin(dir));
    var officeRig = opts.office !== false ? buildOffice(shopO, T, scene, rankR, opts.room, decorList(opts), false, right && LR.kid && !LL.kid ? 2 : 1) : null;
    function frameDuo() {
      var top = 2.36, y0 = -0.12, mid = (y0 + top + 0.1) / 2;
      var fov = 28, t = Math.tan(fov * Math.PI / 360), asp = camera.aspect || 1;
      var dist = Math.max(((top + 0.1) - y0) * 1.04 / 2 / t, 0.97 / (t * asp));
      dist = Math.min(dist, 6.8);
      camera.fov = fov; camera.position.set(0, mid + 0.03, dist); camera.lookAt(0, mid, 0.1);
      if (officeRig) {
        var distW = camera.position.z + 1.0;
        var visW = 2 * distW * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
        var kx = Math.max(1, visW / 4.2);
        if (officeRig.wall) officeRig.wall.scale.x = kx;
        if (officeRig.floor) officeRig.floor.scale.x = Math.max(1, visW / 3.4);
        if (officeRig.tex) officeRig.tex.repeat.x = kx;
      }
    }
    var ready = false;
    function fit() {
      var w = box.clientWidth, h = box.clientHeight; if (w < 2 || h < 2) return;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false); camera.aspect = w / h;
      frameDuo(); camera.updateProjectionMatrix();
      if (!loop && ready) renderer.render(scene, camera);
    }
    fit(); requestAnimationFrame(fit);
    var ro = null; if (window.ResizeObserver) { try { ro = new ResizeObserver(fit); ro.observe(box); } catch (e) {} }

    function makeRig(key, o, L, rank) {
      var shop = workshop(T);
      shop.usePattern(L.pat || 1, hairMap(L));
      var rig = buildBody(shop, L, false, rank || 1);
      var baseY = L.kid ? 0.048 : 0.115;
      var X = key === 'l' ? -0.5 : 0.5;
      rig.root.position.set(X, baseY, 0);
      rig.root.rotation.y = key === 'l' ? 0.2 : -0.2;
      scene.add(rig.root);
      var mats = [];
      for (var k in shop.mats) { var m = shop.mats[k]; if (m && m.color && !m.__orig) { m.__orig = m.color.clone(); mats.push(m); } }
      var contact = new T.Mesh(new T.PlaneGeometry(1.05, 0.72), new T.MeshBasicMaterial({ map: contactTex(T), transparent: true, depthWrite: false, opacity: 0.78 }));
      contact.rotation.x = -Math.PI / 2; contact.position.set(X, 0.066, 0.04); contact.renderOrder = 1; scene.add(contact);
      shop.own(contact.geometry); shop.own(contact.material); shop.own(contact.material.map);
      return { key: key, o: o || {}, L: L, rig: rig, shop: shop, mats: mats, baseY: baseY, dim: 1, rank: rank || 1 };
    }
    var rigL = makeRig('l', left, LL, left.rank || 1);
    var rigR = right && LR ? makeRig('r', right, LR, right.rank || 1) : null;
    var rigs = [rigL]; if (rigR) rigs.push(rigR);

    var t0 = Date.now(), raf = 0, alive = true;
    function disposeAll() {
      try { shopO.dispose(); } catch (e) {}
      rigs.forEach(function (R) { try { R.shop.dispose(); } catch (e) {} });
    }
    function onLost(e) {
      try { if (e) e.preventDefault(); } catch (err) {}
      if (!alive) return;
      alive = false; cancelAnimationFrame(raf);
      try { if (ro) ro.disconnect(); } catch (err) {}
      disposeAll();
      try { view.style.visibility = 'hidden'; } catch (err) {}
      if (canvas.__castStop === stop) canvas.__castStop = null;
      if (jobs.get(canvas) === token) jobs.delete(canvas);
      release(renderer);
      try { draw2dDuo(canvas, opts); } catch (err) {}
    }
    view.__castOnLost = onLost;
    view.addEventListener('webglcontextlost', onLost, false);

    function frame() {
      if (!alive || jobs.get(canvas) !== token) return;
      // 배터리 절약(기본 30fps): 마지막으로 그린 뒤 1/30초가 지나기 전에는 건너뛰어요(시계는 Date.now() 기준이라 속도는 그대로).
      if (window.FPS30 && FPS30.skip(Date.now(), frame._t || 0)) { if (loop) raf = requestAnimationFrame(frame); return; }
      frame._t = Date.now();
      var clock = (Date.now() - t0) / 1000;
      var hasActive = opts.active === 'l' || opts.active === 'r';
      var kz = loop ? 0.16 : 1, kd = loop ? 0.18 : 1;
      rigs.forEach(function (R) {
        var rig = R.rig, o = R.o, kid = !!R.L.kid;
        var act = hasActive ? R.key === opts.active : false;
        var tz = act ? 0.22 : (hasActive ? -0.08 : 0);
        rig.root.position.z += (tz - rig.root.position.z) * kz;
        var ts = act ? 1.05 : (hasActive ? 0.95 : 1);
        rig.root.scale.setScalar(rig.root.scale.x + (ts - rig.root.scale.x) * kz);
        // 선형 색 공간에서 곱하면 화면 밝기는 그만큼 안 어두워진다(0.36 → 체감 약 60%). 안 말하는 쪽을 확실히 죽인다
        var dimT = act ? 1 : (hasActive ? 0.36 : 0.92);
        R.dim += (dimT - R.dim) * kd;
        for (var i = 0; i < R.mats.length; i++) { var m = R.mats[i]; m.color.copy(m.__orig).multiplyScalar(R.dim); }
        var hip = rig.hipY == null ? 0.76 : rig.hipY;
        var swing = Math.sin(clock * 1.5 + (R.key === 'r' ? 1.4 : 0)) * 0.05;
        var armLx = swing, armRx = -swing * 0.8, armLz = 0, armRz = 0;
        var legLx = 0.02, legRx = -0.02, torsoX = 0, torsoZ = 0, headX = 0, headZ = 0;
        var mouthX = 1, mouthY = 1, eyeY = 1, y = R.baseY;
        var pose = act && o.pose === 'tattle';
        var emo = act ? (o.emotion || '') : '';
        var bph = clock + (R.key === 'r' ? 1.1 : 0);
        var bl = bph % 4.3;
        var blink = bl > 4.16 ? 0.1 : (bl > 4.07 ? 0.5 : 1);
        var br = Math.sin(bph * 1.9);
        var shp = bph % 7.1;
        var shrug = shp < 0.55 ? Math.sin(shp / 0.55 * Math.PI) : 0;
        var nph = (bph + 0.8) % 5.9;
        var nod = nph < 0.55 ? Math.sin(nph / 0.55 * Math.PI) : 0;
        var rankN = R.rank || 1;
        if (pose) {
          var hop = Math.pow(Math.abs(Math.sin(clock * 6.5)), 1.35);
          y = R.baseY + hop * (kid ? 0.1 : 0.06);
          legLx = -0.1 - hop * 0.9; legRx = 0.18;
          armRx = -1.5; armRz = -0.2; armLx = -0.2; armLz = 1.2;
          torsoZ = Math.sin(clock * 6.5) * 0.05;
          mouthX = 1.4; mouthY = 0.35 + Math.abs(Math.sin(clock * 8)) * 0.3; eyeY = 0.62;
        } else if (act) {
          y = R.baseY + Math.sin(clock * 3.2) * 0.012 + shrug * 0.02;
          armLz -= shrug * 0.22; armRz += shrug * 0.22;
          headX += nod * 0.14; headZ += Math.sin(clock * 0.9 + bph) * 0.025;
          if (o.talk) { mouthY = 1 + Math.abs(Math.sin(clock * 8.5)) * 0.85; mouthX = 1.08; }
          if (emo === 'shock') {
            y = R.baseY + Math.abs(Math.sin(clock * 9)) * 0.055;
            armLx = -2.05 + Math.sin(clock * 9) * 0.12; armRx = -2.05 - Math.sin(clock * 9) * 0.12; armLz = 0.32; armRz = -0.32;
            eyeY = 1.28; mouthY = 1.55; mouthX = 1.1;
          } else if (emo === 'angry') {
            torsoZ = Math.sin(clock * 26) * 0.032; headZ = Math.sin(clock * 26) * 0.045;
            armRx = -0.65; armRz = -0.72; armLx = -0.25; armLz = 0.28;
            mouthX = 1.15; mouthY = 1.2;
          } else if (emo === 'laugh') {
            y = R.baseY + Math.abs(Math.sin(clock * 8)) * 0.045;
            armLx = -0.35; armRx = -0.35; armLz = 0.42; armRz = -0.42;
            mouthX = 1.25; eyeY = 0.55;
          } else if (emo === 'sad') {
            torsoX = 0.1; headX = 0.16; armLz = 0.05; armRz = -0.05; eyeY = 0.7; mouthX = 0.9;
          } else if (emo === 'question') {
            headZ = Math.sin(clock * 2.2) * 0.14; armRx = -0.5; armRz = -0.22;
          }
          if (rankN === 5 && rig.prop && rig.prop.mug && !pose && emo !== 'shock' && emo !== 'angry' && emo !== 'laugh') {
            var sp = clock % 8.6, sip = sp > 6.3 && sp < 7.5 ? Math.sin((sp - 6.3) / 1.2 * Math.PI) : 0;
            armRx = -0.5 - sip * 1.05; armRz = 0.1 + sip * 0.34;
          } else if (rankN === 7 && rig.prop && rig.prop.cs && !pose && !emo) {
            armRz = 0.12;
          }
        } else {
          y = R.baseY + Math.sin(clock * 1.4 + (R.key === 'r' ? 1.1 : 0)) * 0.004 + shrug * 0.012;
          armLz -= shrug * 0.18; armRz += shrug * 0.18;
          headX += nod * 0.12;
          headZ += Math.sin(clock * 0.7 + bph) * 0.02;
        }
        rig.root.position.y = y;
        rig.legL.rotation.x = legLx; rig.legR.rotation.x = legRx;
        rig.armL.rotation.x = armLx; rig.armL.rotation.z = armLz;
        rig.armR.rotation.x = armRx; rig.armR.rotation.z = armRz;
        rig.torso.rotation.x = torsoX + br * 0.01; rig.torso.rotation.z = torsoZ;
        rig.torso.position.y = hip + Math.sin(clock * 2) * (kid ? 0.008 : 0.012) + shrug * 0.02;
        rig.torso.scale.set(1 + br * 0.012, 1, 1 + br * 0.018);
        if (rig.face) { rig.face.mouth.scale.set(mouthX, mouthY, 1); rig.face.mouth.rotation.z = 0; rig.face.eyeL.scale.y = eyeY * blink; rig.face.eyeR.scale.y = eyeY * blink; }
        if (rig.head) { rig.head.rotation.z = headZ; rig.head.rotation.x = headX; rig.head.rotation.y = Math.sin(clock * 0.5 + bph) * 0.08; }
      });
      if (officeRig && officeRig.lamp) officeRig.lamp.intensity = 0.58 + Math.sin(clock * 2.3) * 0.06;
      renderer.render(scene, camera);
      if (loop) raf = requestAnimationFrame(frame);
    }
    frame(); ready = true;
    function stop(releaseIt) {
      alive = false; cancelAnimationFrame(raf);
      renderer.__castStopFn = null;
      try { if (ro) ro.disconnect(); disposeAll(); } catch (e) {}
      if (releaseIt === false) {
        view.style.display = 'none';
        canvas.__castView = view; canvas.__castRenderer = renderer;
        return;
      }
      release(renderer);
      view.style.display = 'none'; canvas.__castView = view;
    }
    canvas.__castStop = stop;
    renderer.__castStopFn = stop;
    return true;
  }

  /* clear(node, keepCtx): keepCtx=true 면 3D 화면만 감추고 컨텍스트는 남긴다 (해설 줄에서 캐릭터만 잠시 빼는 경우).
     장면이 끝날 때는 keepCtx 없이 불러서 캔버스·컨텍스트를 돌려준다. */
  function clear(node, keepCtx) {
    if (!node) return;
    jobs.delete(node);
    var duo = node.querySelector ? node.querySelector('.cast-duo') : null;
    if (duo) { if (keepCtx) duo.style.display = 'none'; else if (duo.parentNode) duo.parentNode.removeChild(duo); }
    if (node.__castStop) { node.__castStop(keepCtx ? false : true); node.__castStop = null; }
    else if (!keepCtx && node.__castRenderer) release(node.__castRenderer);   // 주차된 렌더러도 장면이 끝나면 돌려준다
    if (!keepCtx && node.__castView && node.tagName !== 'CANVAS') {
      try { if (node.__castView.parentNode) node.__castView.parentNode.removeChild(node.__castView); } catch (e) {}
      node.__castView = null;
    } else if (!keepCtx && node.__castView) node.__castView.style.display = 'none';
    if (node.__cast2dRo) { try { node.__cast2dRo.disconnect(); } catch (e) {} node.__cast2dRo = null; }
    sweep();
  }

  function paintQueued() {
    document.querySelectorAll('canvas[data-rank]').forEach(function (cv) { draw2d(cv, +cv.dataset.rank || 1); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintQueued);
  else paintQueued();
  // 앱을 떠나거나 가려질 때 화면에서 사라진 캐릭터의 컨텍스트를 즉시 돌려준다 (돌아왔을 때 보드가 살아 있도록)
  try { window.addEventListener('pagehide', sweep); } catch (e) {}
  try { document.addEventListener('visibilitychange', function () { if (document.hidden) sweep(); }); } catch (e) {}
  /* 전시관 등 외부 씬에 실제 캐릭터 모델을 그대로 세울 수 있게 빌더를 연다.
     반환값은 THREE.Group (성인 키 약 1.96, 잼꼬마 약 1.18). */
  function buildModel(rank) {
    if (!window.THREE) return null;
    var shop = workshop(window.THREE);
    var built = buildBody(shop, look(rank || 10), false, rank || 10);
    return built && built.root ? built.root : null;
  }

  window.Cast3D = { show: show, showDuo: showDuo, draw2d: draw2d, clear: clear, look: look, lowEnd: lowEnd, ranks: LOOKS.length, sweep: sweep, buildModel: buildModel,
    DESK: DESK, deskPlaced: deskPlaced, setDesk: setDesk, decorList: decorList,
    live: function () { return live.length; }, maxLive: MAX_LIVE };
})();
