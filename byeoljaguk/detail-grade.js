/* 별자국 디테일 그레이드 (2026-12-19)
   원본 소스 없이 번들 오버레이로 적용하는 캐릭터·마을 디테일 강화.
   - 등장인물 전체: 얼굴 형상/위치는 건드리지 않는다. 눈·코 같은 어두운
     작은 파츠의 광택, 옷감/털/금속 재질 구분, 작은 별 핀만 더한다.
   - 동물의 숲식 환경: 플레이어 주변에 풀·작은 꽃·돌·나비·반짝임을
     월드 좌표에 붙여 밀도를 높인다. 화면 고정 레이어가 아니다.
   - 그림자 방식은 건드리지 않는다. 추가 메시는 그림자를 만들지 않는다.
   - 끄기: ?detail=off */
(function () {
  "use strict";
  if (window.__byeolDetail) return;
  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (e) {}
  if (params && params.get("detail") === "off") return;

  var reducedMotion = false;
  try { reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var isSmallScreen = Math.min(window.innerWidth || 999, window.innerHeight || 999) < 620;

  var state = {
    characters: 0, pins: 0, envChunks: 0, grass: 0, flowers: 0, stones: 0,
    butterflies: 0, lastError: null,
  };
  window.__byeolDetail = state;

  var enhancedRoots = new WeakSet();
  var materialCache = new Map();
  var constructors = null;
  var envGroup = null, envParent = null, envCenter = null, envGroundY = 0;
  var butterflies = [];
  var sparkleGroup = null;
  var lastScan = 0;

  function fail(e) { state.lastError = String(e && e.message || e); }

  function collectConstructors(scene) {
    var found = { geometries: {} };
    scene.traverse(function (o) {
      if (o.isMesh && !found.Mesh) found.Mesh = o.constructor;
      if (o.isInstancedMesh && !found.InstancedMesh) found.InstancedMesh = o.constructor;
      if (o.isGroup && !found.Group) found.Group = o.constructor;
      if (o.isMesh && o.geometry && o.geometry.type && !found.geometries[o.geometry.type]) {
        found.geometries[o.geometry.type] = o.geometry.constructor;
      }
      var mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
      mats.forEach(function (m) {
        if (m && m.isMeshStandardMaterial && !found.standardMaterial) found.standardMaterial = m;
        if (m && !found.anyMaterial) found.anyMaterial = m;
      });
    });
    if (!found.Group) {
      scene.traverse(function (o) {
        if (!found.Group && o.children && o.children.length && !o.isMesh && !o.isScene) found.Group = o.constructor;
      });
    }
    return found;
  }

  function makeGeometry(type, args) {
    var Ctor = constructors && constructors.geometries[type];
    if (!Ctor && constructors) {
      /* 씬에 해당 도형이 아직 없으면 상자로 대체한다 (작은 소품이라 형태 차이 미미) */
      Ctor = constructors.geometries.BoxGeometry;
      if (Ctor) args = [args[0] * 2, args[0] * 2, args[0] * 2];
    }
    if (!Ctor) return null;
    try { return new (Function.prototype.bind.apply(Ctor, [null].concat(args)))(); } catch (e) { return null; }
  }

  function makeMaterial(color, opts) {
    opts = opts || {};
    var base = constructors && (constructors.standardMaterial || constructors.anyMaterial);
    if (!base || !base.clone) return null;
    var m = base.clone();
    try {
      if (m.color && m.color.set) m.color.set(color);
      if ("roughness" in m) m.roughness = opts.roughness != null ? opts.roughness : 0.82;
      if ("metalness" in m) m.metalness = opts.metalness || 0;
      if ("envMapIntensity" in m) m.envMapIntensity = opts.envMapIntensity != null ? opts.envMapIntensity : 1;
      if (m.emissive && m.emissive.set) m.emissive.set(opts.emissive || "#000000");
      if ("emissiveIntensity" in m) m.emissiveIntensity = opts.emissiveIntensity || 0;
      m.transparent = !!opts.transparent;
      if ("opacity" in m) m.opacity = opts.opacity != null ? opts.opacity : 1;
      if (m.map && opts.noMap !== false) m.map = null;
      m.needsUpdate = true;
    } catch (e) {}
    return m;
  }

  function addMesh(parent, geometry, material, x, y, z) {
    if (!parent || !geometry || !material || !constructors.Mesh) return null;
    var mesh = new constructors.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    parent.add(mesh);
    return mesh;
  }

  function colorInfo(material) {
    var c = material && material.color;
    if (!c) return null;
    var r = c.r, g = c.g, b = c.b;
    if (![r, g, b].every(function (v) { return typeof v === "number" && isFinite(v); })) return null;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    return { r: r, g: g, b: b, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b, sat: max ? (max - min) / max : 0 };
  }

  function enhancedMaterial(material, role) {
    var key = (material.uuid || material.id || "mat") + ":" + role;
    if (materialCache.has(key)) return materialCache.get(key);
    var m = material.clone ? material.clone() : material;
    try {
      if (role === "gloss") { /* 눈·코·부리: 위치는 그대로, 광택만 */
        if ("roughness" in m) m.roughness = Math.min(m.roughness != null ? m.roughness : 0.6, 0.24);
        if ("envMapIntensity" in m) m.envMapIntensity = Math.max(m.envMapIntensity || 1, 1.55);
        if (m.emissive && m.color) { m.emissive.copy(m.color); m.emissiveIntensity = 0.12; }
      } else if (role === "cloth") {
        if ("roughness" in m) m.roughness = 0.68;
        if ("envMapIntensity" in m) m.envMapIntensity = Math.max(m.envMapIntensity || 1, 1.18);
        if ("sheen" in m) m.sheen = Math.max(m.sheen || 0, 0.35);
      } else if (role === "metal") {
        if ("metalness" in m) m.metalness = Math.max(m.metalness || 0, 0.38);
        if ("roughness" in m) m.roughness = Math.min(m.roughness != null ? m.roughness : 0.6, 0.4);
        if ("envMapIntensity" in m) m.envMapIntensity = Math.max(m.envMapIntensity || 1, 1.35);
      } else { /* fur / skin / hair */
        if ("roughness" in m) m.roughness = Math.max(m.roughness != null ? m.roughness : 0.8, 0.86);
        if ("envMapIntensity" in m) m.envMapIntensity = Math.max(m.envMapIntensity || 1, 1.05);
      }
      m.needsUpdate = true;
    } catch (e) {}
    materialCache.set(key, m);
    return m;
  }

  function rootBounds(root) {
    var minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    var meshes = [];
    root.traverse(function (o) {
      if (!o.isMesh || o.name === "foot-shadow" || (o.userData && o.userData.noChar)) return;
      meshes.push(o);
      var p = o.position;
      /* 루트 로컬 대략 범위: 직접 자손이 아닌 파츠도 포함하되 과장하지 않는다 */
      var wp = null;
      try { wp = o.getWorldPosition(root.position.clone()); } catch (e) {}
      var y = wp ? wp.y : p.y;
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    });
    if (!meshes.length || !isFinite(minY)) return null;
    /* 너비/깊이는 로컬 위치 분포로 추정 (핀 위치용) */
    meshes.forEach(function (o) {
      var p = o.position;
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    });
    return {
      meshes: meshes, height: Math.max(0.3, maxY - minY),
      width: Math.max(0.35, Math.min(1.6, maxX - minX + 0.45)),
      depth: Math.max(0.3, Math.min(1.4, maxZ - minZ + 0.4)),
      minY: minY, maxY: maxY,
    };
  }

  function enhanceCharacter(root) {
    if (!root || enhancedRoots.has(root)) return;
    var shadowCount = 0;
    root.traverse(function (o) { if (o.name === "foot-shadow") shadowCount += 1; });
    if (shadowCount > 1) return; /* 마을 전체 그룹 같은 오탐 방지 */
    var bounds = rootBounds(root);
    if (!bounds || bounds.height > 3.4 || bounds.meshes.length < 3 || bounds.meshes.length > 220) return;
    enhancedRoots.add(root);
    state.characters += 1;

    bounds.meshes.forEach(function (mesh) {
      if (mesh.userData && mesh.userData.byeolDetail) return;
      var mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      var next = mats.map(function (material) {
        if (!material || material.transparent || material.map) return material;
        var info = colorInfo(material);
        if (!info) return material;
        var relY = bounds.height ? (mesh.position.y / bounds.height) : 0;
        var role = "fur";
        if (info.lum < 0.16 && relY > 0.42) role = "gloss";
        else if (info.sat < 0.12 && info.lum > 0.35 && info.lum < 0.82) role = "metal";
        else if (info.sat > 0.32) role = "cloth";
        return enhancedMaterial(material, role);
      });
      mesh.material = Array.isArray(mesh.material) ? next : next[0];
    });

    /* 얼굴이 아닌 몸통 앞쪽 작은 별 핀. 종이 달라도 어색하지 않은 위치만 쓴다. */
    if (bounds.height > 0.75) {
      var pinGeo = makeGeometry("SphereGeometry", [0.045, 12, 8]);
      var pinMat = makeMaterial("#ffd479", { roughness: 0.3, metalness: 0.45, emissive: "#8a5a00", emissiveIntensity: 0.35, envMapIntensity: 1.4 });
      var pin = addMesh(root, pinGeo, pinMat, bounds.width * 0.2, bounds.height * 0.56, bounds.depth * 0.5 + 0.012);
      if (pin) {
        pin.scale.set(1, 1, 0.45);
        pin.userData.byeolDetail = true;
        state.pins += 1;
      }
    }
  }

  function findCharacterRoots(scene) {
    var roots = new Set();
    var shadows = [];
    scene.traverse(function (o) { if (o.name === "foot-shadow") shadows.push(o); });
    shadows.forEach(function (shadow) {
      var parent = shadow.parent;
      if (!parent) return;
      if (!parent.isScene && parent.children.length > 2) { roots.add(parent); return; }
      /* 그림자가 형제로 붙은 경우: 같은 부모 아래 가장 가까운 그룹 */
      var best = null, bestDist = 0.6;
      parent.children.forEach(function (child) {
        if (!child.children || child.children.length < 3 || child === envGroup) return;
        var d = Math.hypot(child.position.x - shadow.position.x, child.position.z - shadow.position.z);
        if (d < bestDist) { bestDist = d; best = child; }
      });
      if (best) roots.add(best);
    });
    /* 친구 목록 위치로도 한 번 더 찾는다 (그림자 없는 등장인물 포함) */
    try {
      var buddy = window.__surfBuddy && window.__surfBuddy();
      if (buddy && buddy.list) {
        var groups = [];
        scene.traverse(function (o) {
          if (o.children && o.children.length >= 3 && o.children.length <= 80 && !o.isScene && o !== envGroup) groups.push(o);
        });
        buddy.list.forEach(function (f) {
          var best = null, bestDist = 0.55;
          groups.forEach(function (g) {
            var d = Math.hypot(g.position.x - f.x, g.position.z - f.z);
            if (d < bestDist) { bestDist = d; best = g; }
          });
          if (best) roots.add(best);
        });
      }
    } catch (e) {}
    return Array.from(roots);
  }

  function seededRandom(seed) {
    var s = seed >>> 0 || 1;
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }

  function disposeGroup(group) {
    if (!group) return;
    group.traverse(function (o) {
      if (o.geometry && o.geometry.dispose) o.geometry.dispose();
      var mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
      mats.forEach(function (m) { if (m && m.dispose) m.dispose(); });
    });
    if (group.parent) group.parent.remove(group);
  }

  function instanced(parent, geometry, material, transforms, colors) {
    if (!geometry || !material || !transforms.length) return 0;
    if (constructors.InstancedMesh) {
      var mesh = new constructors.InstancedMesh(geometry, material, transforms.length);
      mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false;
      var matrix = null, pos = null, quat = null, scale = null;
      transforms.forEach(function (t, i) {
        if (!matrix) {
          /* Matrix4/Vector3/Quaternion 생성자는 씬 객체에서 빌린다 */
          matrix = mesh.instanceMatrix ? null : null;
          pos = mesh.position.clone(); quat = mesh.quaternion.clone(); scale = mesh.scale.clone();
          matrix = { compose: null };
          /* 실제 Matrix4는 객체의 matrix 생성자로 만든다 */
          matrix = new mesh.matrix.constructor();
        }
        pos.set(t.x, t.y, t.z);
        quat.setFromEuler ? quat.setFromEuler({ x: t.rx || 0, y: t.ry || 0, z: t.rz || 0, isEuler: true, order: 'XYZ' }) : null;
        scale.set(t.sx || t.s || 1, t.sy || t.s || 1, t.sz || t.s || 1);
        matrix.compose(pos, quat, scale);
        mesh.setMatrixAt(i, matrix);
        if (colors && mesh.setColorAt) {
          var c = colors[i % colors.length];
          try {
            var colorObj = material.color.clone(); colorObj.set(c);
            mesh.setColorAt(i, colorObj);
          } catch (e) {}
        }
      });
      if (mesh.instanceMatrix) mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      parent.add(mesh);
      return transforms.length;
    }
    transforms.slice(0, 80).forEach(function (t) {
      var m = addMesh(parent, geometry, material, t.x, t.y, t.z);
      if (m) m.scale.set(t.sx || t.s || 1, t.sy || t.s || 1, t.sz || t.s || 1);
    });
    return Math.min(80, transforms.length);
  }

  function buildEnvironment(parent, cx, cz, groundY) {
    disposeGroup(envGroup);
    butterflies = [];
    if (!constructors.Group) return;
    envGroup = new constructors.Group();
    envGroup.name = "byeol-detail-env";
    parent.add(envGroup);
    envParent = parent;
    envCenter = { x: cx, z: cz };
    envGroundY = groundY;
    state.envChunks += 1;

    var rand = seededRandom(Math.abs(Math.round(cx * 73 + cz * 149)) + 9173);
    var density = isSmallScreen ? 0.55 : 1;
    function scatter(count, radius, y, minR) {
      var out = [];
      for (var i = 0; i < count; i++) {
        var a = rand() * Math.PI * 2;
        var r = (minR || 1.2) + Math.sqrt(rand()) * radius;
        out.push({
          x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r,
          y: groundY + y, ry: rand() * Math.PI * 2,
          s: 0.75 + rand() * 0.7,
        });
      }
      return out;
    }

    /* 풀 포기: 원뿔을 세 개 겹친 듯한 작은 덩어리 */
    var grassGeo = makeGeometry("ConeGeometry", [0.055, 0.24, 5]);
    var grassMat = makeMaterial("#69b84f", { roughness: 0.9 });
    if (grassMat && "vertexColors" in grassMat) grassMat.vertexColors = false;
    var grass = scatter(Math.round(260 * density), 13, 0.1);
    grass.forEach(function (t) { t.sy = t.s * (0.8 + rand() * 0.9); t.rz = (rand() - 0.5) * 0.35; });
    state.grass = instanced(envGroup, grassGeo, grassMat, grass,
      ["#5da84a", "#79c65e", "#8fd46f", "#4f9a52", "#a8d97a"]);

    /* 작은 꽃 */
    var flowerGeo = makeGeometry("SphereGeometry", [0.05, 10, 8]);
    var flowerMat = makeMaterial("#ffffff", { roughness: 0.65, emissive: "#332211", emissiveIntensity: 0.18 });
    var flowers = scatter(Math.round(90 * density), 12, 0.14);
    flowers.forEach(function (t) { t.sy = t.s * 0.55; });
    state.flowers = instanced(envGroup, flowerGeo, flowerMat, flowers,
      ["#ffb7d5", "#fff3a6", "#c9b8ff", "#ffffff", "#ffb59e"]);

    /* 돌·징검돌 */
    var stoneGeo = makeGeometry("SphereGeometry", [0.14, 12, 8]);
    var stoneMat = makeMaterial("#b9beb8", { roughness: 0.95 });
    var stones = scatter(Math.round(55 * density), 12.5, 0.025);
    stones.forEach(function (t) { t.sx = t.s * (0.8 + rand()); t.sy = t.s * 0.32; t.sz = t.s * (0.7 + rand() * 0.7); });
    state.stones = instanced(envGroup, stoneGeo, stoneMat, stones,
      ["#b9beb8", "#a9b2aa", "#c9cdc2", "#9aa39c"]);

    /* 반짝임: 월드에 붙은 작은 빛 알갱이 */
    sparkleGroup = new constructors.Group();
    envGroup.add(sparkleGroup);
    var sparkGeo = makeGeometry("SphereGeometry", [0.028, 8, 6]);
    var sparkMat = makeMaterial("#fff2b8", { roughness: 0.4, emissive: "#ffdf7a", emissiveIntensity: 0.9, transparent: true, opacity: 0.85 });
    var sparks = scatter(Math.round(42 * density), 11, 0.55);
    sparks.forEach(function (t) { t.y = groundY + 0.3 + rand() * 1.1; });
    instanced(sparkleGroup, sparkGeo, sparkMat, sparks, ["#fff2b8", "#d9ecff", "#ffd6ec"]);

    /* 나비 */
    var wingGeo = makeGeometry("CircleGeometry", [0.09, 12]) || makeGeometry("SphereGeometry", [0.09, 10, 6]);
    var wingColors = ["#ffb7d5", "#a8d8ff", "#fff3a6", "#c9b8ff"];
    for (var i = 0; i < 6; i++) {
      var b = new constructors.Group();
      var mat = makeMaterial(wingColors[i % wingColors.length], {
        roughness: 0.6, emissive: wingColors[i % wingColors.length], emissiveIntensity: 0.22,
        transparent: true, opacity: 0.92,
      });
      if (mat) mat.side = 2; /* DoubleSide */
      var left = addMesh(b, wingGeo, mat, -0.085, 0, 0);
      var right = addMesh(b, wingGeo, mat, 0.085, 0, 0);
      if (left) left.scale.set(1, 0.72, 1);
      if (right) right.scale.set(1, 0.72, 1);
      b.position.set(cx + (rand() - 0.5) * 14, groundY + 0.8 + rand() * 0.9, cz + (rand() - 0.5) * 14);
      envGroup.add(b);
      butterflies.push({ group: b, left: left, right: right, phase: rand() * 10, cx: b.position.x, cz: b.position.z, y: b.position.y });
    }
    state.butterflies = butterflies.length;
  }

  function scan(now) {
    var info = null;
    try { info = window.__surfScene && window.__surfScene(); } catch (e) {}
    if (!info || !info.scene) return;
    var scene = info.scene;
    if (!constructors || !constructors.Mesh) constructors = collectConstructors(scene);
    if (!constructors.Mesh) return;

    var roots = findCharacterRoots(scene);
    roots.forEach(function (root) {
      try { enhanceCharacter(root); } catch (e) { fail(e); }
    });

    /* 환경은 캐릭터가 있는 표면 그룹 좌표계에 붙인다 */
    var parent = null, cx = null, cz = null, groundY = 0;
    try {
      var buddy = window.__surfBuddy && window.__surfBuddy();
      if (buddy && buddy.at) { cx = buddy.at[0]; cz = buddy.at[1]; }
      if (buddy && buddy.list && buddy.list.length) {
        var nearest = buddy.list[0], nd = Infinity;
        buddy.list.forEach(function (f) {
          var d = Math.hypot(f.x - cx, f.z - cz);
          if (d < nd) { nd = d; nearest = f; }
        });
        groundY = typeof nearest.ground === "number" ? nearest.ground : nearest.y || 0;
      }
    } catch (e) {}
    if (roots.length) {
      parent = roots[0].parent;
      if (cx == null) { cx = roots[0].position.x; cz = roots[0].position.z; groundY = roots[0].position.y; }
    }
    if (!parent || cx == null || !isFinite(cx) || !isFinite(cz)) return;
    var moved = !envCenter || Math.hypot(cx - envCenter.x, cz - envCenter.z) > 6;
    if (moved || envParent !== parent || !envGroup || !envGroup.parent) {
      try { buildEnvironment(parent, cx, cz, groundY || 0); } catch (e) { fail(e); }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!reducedMotion) {
      var t = now / 1000;
      butterflies.forEach(function (b) {
        if (!b.group.parent) return;
        b.group.position.x = b.cx + Math.sin(t * 0.45 + b.phase) * 1.6;
        b.group.position.z = b.cz + Math.cos(t * 0.38 + b.phase * 1.3) * 1.6;
        b.group.position.y = b.y + Math.sin(t * 1.7 + b.phase) * 0.18;
        b.group.rotation.y = t * 0.45 + b.phase;
        var flap = Math.sin(t * 14 + b.phase) * 0.85;
        if (b.left) b.left.rotation.y = flap;
        if (b.right) b.right.rotation.y = -flap;
      });
      if (sparkleGroup) sparkleGroup.position.y = Math.sin(t * 0.9) * 0.06;
    }
    if (now - lastScan > 2200) {
      lastScan = now;
      try { scan(now); } catch (e) { fail(e); }
    }
  }
  requestAnimationFrame(frame);
})();
