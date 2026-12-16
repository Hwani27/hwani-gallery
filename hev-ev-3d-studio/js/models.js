/* ==========================================================================
   HEV vs EV 3D 분해 스튜디오 — 실사(리터치) 모델 레이어
   · 모델 출처/라이선스: models/SOURCES.md (grab3d.com CC0 1.0, mint.gg CC0 1.0)
   · 모든 파일은 텍스처를 제거하고 지오메트리만 남긴 경량 GLB (236~636 KB)
   · 스튜디오 팔레트(M.*)로 재질을 덮어써 파스텔 원색이 튀지 않게 한다.
   ========================================================================== */
(function () {
  'use strict';

  var M = window.STUDIO_MODELS = {
    base: 'models/',
    /* 부품 그룹 id → 모델 배치 목록
       rot: 라디안 Y 회전, scale: 균일 배율, offset: 부품 그룹 원점 기준 [x,y,z] */
    parts: {
      'hev-engine': [{ file: 'car-engine.glb', kind: 'engine', rot: Math.PI / 2, scale: 0.80, offset: [0.02, -0.26, 0] }],
      'hev-motor': [{ file: 'electric-motor.glb', kind: 'motor', rot: 0, scale: 0.85, offset: [0, -0.17, 0] }],
      'hev-trans': [{ file: 'gearbox.glb', kind: 'trans', rot: 0, scale: 0.75, offset: [0, -0.18, 0] }],
      'hev-cooling': [{ file: 'car-radiator.glb', kind: 'radiator', rot: 0, scale: 1.10, offset: [0, -0.22, 0] }],
      'ev-battery': [{ file: 'ev-battery-pack.glb', kind: 'battery', rot: Math.PI / 2, scale: 0.78, offset: [0, -0.12, 0] }],
      'ev-axle-rear': [
        { file: 'electric-motor.glb', kind: 'motor', rot: 0, scale: 0.85, offset: [-0.05, -0.15, 0] },
        { file: 'gearbox.glb', kind: 'trans', rot: 0, scale: 0.60, offset: [0.42, -0.13, 0] }
      ],
      'ev-axle-front': [{ file: 'electric-motor.glb', kind: 'motor', rot: 0, scale: 0.70, offset: [0.02, -0.12, 0] }]
    },
    /* 반투명 차체 외관 (부품이 아니라 베이 단위) */
    bodies: {
      hev: { file: 'station-wagon.glb', scale: 1.0, rot: 0, offset: [0, 0, 0], hide: /wheel|tire|tyre/i },
      ev: { file: 'electric-car.glb', scale: 1.0, rot: 0, offset: [0, 0, 0], hide: /wheel|tire|tyre/i },
      /* 후열 쇼케이스 전용 차체 — 서로 다른 실루엣의 CC0 GLB (models/SOURCES.md) */
      gas:  { file: 'https://cdn.3dassets.dev/assets/18684/v1/model.glb', tint: 0xf59e0b, label: 'GASOLINE', sub: '2.5 GDi · 8AT · EXHAUST' },
      phev: { file: 'https://cdn.3dassets.dev/assets/18686/v1/model.glb', tint: 0xa78bfa, label: 'PHEV', sub: 'ENGINE + MOTOR · PLUG-IN' },
      fcev: { file: 'https://cdn.3dassets.dev/assets/28243/v1/model.glb', tint: 0x34d399, label: 'FCEV · H2', sub: 'FUEL CELL · H2 TANKS · MOTOR' }
    }
  };

  var cache = {};

  /* GLTFLoader 로 한 번만 받고, 요청마다 복제본을 돌려준다 */
  M.load = function (file, onDone, onFail) {
    var entry = cache[file];
    if (entry && entry.scene) { onDone(entry.scene.clone(true)); return; }
    if (entry) { entry.waiters.push(onDone); return; }        // 로딩 중
    var rec = cache[file] = { scene: null, waiters: [onDone] };
    var loader = new THREE.GLTFLoader();
    loader.load(/^https?:/.test(file) ? file : M.base + file, function (gltf) {
      rec.scene = gltf.scene;
      var list = rec.waiters.slice(); rec.waiters.length = 0;
      list.forEach(function (cb) { cb(gltf.scene.clone(true)); });
    }, undefined, function (err) {
      cache[file] = null;
      (onFail || function () {})(err);
    });
  };

  M.triangles = function (obj) {
    var t = 0;
    obj.traverse(function (o) {
      if (!o.isMesh || !o.geometry) return;
      var g = o.geometry;
      t += (g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0)) / 3;
    });
    return Math.round(t);
  };
})();
