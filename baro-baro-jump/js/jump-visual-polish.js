/* 지금 바로 점프 — shared visual polish (ko/en 공통, v6.9.5)
 *
 * Why this file exists: index.html and en.html are near-identical copies
 * (same structure, translated strings). New visual work must NOT be pasted
 * into both copies — that is how the two pages drift apart. Everything in
 * here is loaded once by both pages and only touches presentation:
 *   1. material reflection (envMapIntensity / metal roughness / clearcoat)
 *   2. texture detail: anisotropy + trilinear mip sampling where safe,
 *      and a little more normal/bump relief (same pixels, no rescale)
 *   3. shadow contact (normalBias/bias only when a light left them at 0)
 *   4. a CSS grade overlay + HUD/panel/button finish
 * It never touches gameplay, physics, saves or resolution: pixel ratio and
 * the GQ quality levels stay exactly as the pages set them.
 *
 * Drift guard for the remaining duplication: tools/check-i18n-drift.mjs
 */
(function () {
  "use strict";

  var seenMaterials = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  var seenTextures = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  var seenLights = typeof WeakSet !== "undefined" ? new WeakSet() : null;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* One material, once. Deliberately conservative: values the game chose
     on purpose (a near-matte core at envMapIntensity 0.1, a glossy coin)
     keep their character, they just pick up a little more of the sky. */
  function enhanceMaterial(mat, maxAniso) {
    if (!mat || typeof mat !== "object") return false;
    if (seenMaterials) {
      if (seenMaterials.has(mat)) return false;
      seenMaterials.add(mat);
    }
    var changed = false;
    try {
      if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
        if (typeof mat.envMapIntensity === "number") {
          var next = clamp(mat.envMapIntensity * 1.28 + 0.04, 0, 1.15);
          if (next !== mat.envMapIntensity) { mat.envMapIntensity = next; changed = true; }
        }
        /* polished metal reads as metal only if the reflection stays tight */
        if (typeof mat.metalness === "number" && mat.metalness > 0.35 &&
            typeof mat.roughness === "number" && mat.roughness > 0.55) {
          mat.roughness = 0.55; changed = true;
        }
        if (mat.isMeshPhysicalMaterial && typeof mat.clearcoat === "number" && mat.clearcoat === 0) {
          mat.clearcoat = 0.32;
          if (typeof mat.clearcoatRoughness === "number") mat.clearcoatRoughness = 0.28;
          changed = true;
        }
        /* surface relief: slightly deeper normal/bump where the game
           already supplied those maps at a default-ish scale. A scale
           tuned above 1 on purpose is left exactly as chosen. */
        if (mat.normalMap && mat.normalScale &&
            typeof mat.normalScale.x === "number" && mat.normalScale.x > 0 && mat.normalScale.x <= 1 &&
            typeof mat.normalScale.y === "number" && mat.normalScale.y > 0 && mat.normalScale.y <= 1) {
          mat.normalScale.x = Math.min(1.3, mat.normalScale.x * 1.25);
          mat.normalScale.y = Math.min(1.3, mat.normalScale.y * 1.25);
          changed = true;
        }
        if (mat.bumpMap && typeof mat.bumpScale === "number" &&
            mat.bumpScale > 0 && mat.bumpScale <= 1) {
          mat.bumpScale = Math.min(1.25, mat.bumpScale * 1.25);
          changed = true;
        }
        if (mat.aoMap && typeof mat.aoMapIntensity === "number" && mat.aoMapIntensity === 1) {
          mat.aoMapIntensity = 1.15;
          changed = true;
        }
      }
      var slots = ["map", "bumpMap", "roughnessMap", "metalnessMap", "normalMap",
                   "emissiveMap", "aoMap", "lightMap", "alphaMap", "displacementMap"];
      for (var i = 0; i < slots.length; i++) {
        var tex = mat[slots[i]];
        if (!tex || typeof tex !== "object") continue;
        if (seenTextures) {
          if (seenTextures.has(tex)) continue;
          seenTextures.add(tex);
        }
        var want = Math.min(8, maxAniso || 4);
        if (typeof tex.anisotropy === "number" && tex.anisotropy < want) {
          tex.anisotropy = want;
          tex.needsUpdate = true;
          changed = true;
        }
        /* Trilinear mip sampling where it is safe: power-of-two image,
           mipmaps not disabled, and a min filter that does not already
           blend between mip levels (1003 Nearest / 1006 Linear /
           1007 LinearMipmapNearest -> 1008 LinearMipmapLinear).
           Distant detail stops shimmering at the same resolution. */
        var img = tex.image;
        var pot = img && img.width > 0 && img.height > 0 &&
          (img.width & (img.width - 1)) === 0 &&
          (img.height & (img.height - 1)) === 0;
        if (pot && tex.generateMipmaps !== false &&
            (tex.minFilter === 1003 || tex.minFilter === 1006 || tex.minFilter === 1007)) {
          tex.minFilter = 1008;
          tex.needsUpdate = true;
          changed = true;
        }
      }
    } catch (e) { /* a material we cannot read is a material we leave alone */ }
    return changed;
  }

  /* Only fills in shadow settings a light never set. The moon light in the
     pages already carries tuned bias values; those are left untouched. */
  function enhanceLight(light) {
    if (!light || typeof light !== "object") return false;
    if (seenLights) {
      if (seenLights.has(light)) return false;
      seenLights.add(light);
    }
    var changed = false;
    try {
      if (light.isHemisphereLight && typeof light.intensity === "number") {
        light.intensity = clamp(light.intensity * 1.06, 0, 1.4);
        changed = true;
      }
      var sh = light.shadow;
      if (light.castShadow && sh) {
        if (typeof sh.normalBias === "number" && sh.normalBias === 0) {
          sh.normalBias = 0.02; changed = true;
        }
        if (typeof sh.bias === "number" && sh.bias === 0) {
          sh.bias = -0.0004; changed = true;
        }
      }
    } catch (e) {}
    return changed;
  }

  function enhanceScene(scene, maxAniso) {
    if (!scene || typeof scene.traverse !== "function") return 0;
    var touched = 0;
    try {
      scene.traverse(function (obj) {
        if (!obj) return;
        if (obj.isLight && enhanceLight(obj)) touched++;
        var mat = obj.material;
        if (!mat) return;
        if (Array.isArray(mat)) {
          for (var i = 0; i < mat.length; i++) if (enhanceMaterial(mat[i], maxAniso)) touched++;
        } else if (enhanceMaterial(mat, maxAniso)) touched++;
      });
    } catch (e) {}
    return touched;
  }

  /* ---- CSS finish: grade overlay + HUD/panel/button polish -------------
     The overlay is a plain gradient (no blend mode, no filter on the
     canvas), so it costs one composited layer and cannot blur or rescale
     the render. It stays faint while the post pass (which already grades
     and vignettes) is on, and a little stronger on the low tier where the
     post pass is off. */
  var CSS = [
    "#baGrade7{position:absolute;inset:0;z-index:3;pointer-events:none;",
    "background:radial-gradient(115% 90% at 50% 42%,transparent 58%,rgba(6,4,20,.16) 100%),",
    "linear-gradient(180deg,rgba(255,214,150,.05),transparent 26%,transparent 78%,rgba(4,2,14,.12));}",
    "#baGrade7.low{background:radial-gradient(115% 90% at 50% 42%,transparent 52%,rgba(6,4,20,.30) 100%),",
    "linear-gradient(180deg,rgba(255,214,150,.07),transparent 26%,transparent 76%,rgba(4,2,14,.18));}",
    "#blockaction #baHud .ba-row{background:linear-gradient(180deg,rgba(24,18,48,.62),rgba(10,8,28,.62));",
    "border:1px solid rgba(255,231,168,.28);border-radius:999px;",
    "box-shadow:0 4px 14px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.14);",
    "-webkit-backdrop-filter:blur(6px) saturate(1.15);backdrop-filter:blur(6px) saturate(1.15);}",
    "#blockaction #baBoss>div{border:1px solid rgba(255,180,160,.45);border-radius:999px;overflow:hidden;",
    "background:rgba(20,6,10,.55);box-shadow:0 4px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18);}",
    "#blockaction #baBoss>div>i{background:linear-gradient(90deg,#ff5a3c,#ffb03a);",
    "box-shadow:0 0 12px rgba(255,110,60,.75);}",
    "#blockaction .ba-panel{filter:drop-shadow(0 18px 34px rgba(0,0,0,.45));}",
    "#blockaction .ba-btns button{box-shadow:0 8px 20px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.22);",
    "transition:transform .12s ease,filter .12s ease;}",
    "#blockaction .ba-btns button:hover{filter:brightness(1.1);}",
    "#blockaction .ba-btns button:active{transform:translateY(1px) scale(.99);}",
    "#blockaction .ba-btns button:focus-visible,#lang7:focus-visible{outline:2px solid #ffe7a8;outline-offset:2px;}",
    "#blockaction #baMsg,#blockaction #baCoach{text-shadow:0 2px 10px rgba(0,0,0,.75),0 0 22px rgba(255,214,120,.25);}",
    "@media (prefers-reduced-motion:reduce){#blockaction .ba-btns button{transition:none;}}"
  ].join("");

  function installCss(doc) {
    if (!doc || doc.getElementById("baPolish7")) return false;
    var style = doc.createElement("style");
    style.id = "baPolish7";
    style.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(style);
    var mount = doc.getElementById("blockaction");
    if (mount && !doc.getElementById("baGrade7")) {
      var grade = doc.createElement("div");
      grade.id = "baGrade7";
      grade.setAttribute("aria-hidden", "true");
      mount.appendChild(grade);
    }
    return true;
  }

  function syncGrade(doc, level) {
    var grade = doc && doc.getElementById("baGrade7");
    if (grade) grade.classList.toggle("low", level === "low");
  }

  /* ---- wiring -----------------------------------------------------------
     The pages keep scene/renderer inside a closure, but the GQ quality
     layer publishes every renderer it wraps (window.GQ.renderers) and its
     render() receives the scene. Wrap each renderer once; re-walk the
     scene only when its top-level child count changes (stage build, boss
     spawn), so steady-state frames pay nothing. */
  function wrapRenderer(renderer) {
    if (!renderer || renderer.__baPolish7 || typeof renderer.render !== "function") return false;
    renderer.__baPolish7 = true;
    var orig = renderer.render;
    var lastChildren = -1;
    renderer.render = function (scene, camera) {
      try {
        if (scene && scene.isScene && Array.isArray(scene.children) &&
            scene.children.length !== lastChildren) {
          lastChildren = scene.children.length;
          var maxAniso = 4;
          try {
            if (renderer.capabilities && renderer.capabilities.getMaxAnisotropy) {
              maxAniso = renderer.capabilities.getMaxAnisotropy();
            }
          } catch (e) {}
          enhanceScene(scene, maxAniso);
        }
      } catch (e) {}
      return orig.call(this, scene, camera);
    };
    return true;
  }

  function boot() {
    if (typeof document === "undefined") return;
    installCss(document);
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      try {
        var gq = typeof window !== "undefined" ? window.GQ : null;
        if (gq && Array.isArray(gq.renderers)) {
          gq.renderers.forEach(wrapRenderer);
          /* FPS watchdog: when the measured frame rate stays low, use the
             stronger low-tier grade so the picture keeps its depth even
             before the GQ auto level steps down. Presentation only. */
          var lowFps = typeof gq.fps === "number" && gq.fps > 0 && gq.fps < 35;
          syncGrade(document, lowFps ? "low" : gq.level);
        }
      } catch (e) {}
      /* renderers can be rebuilt after a context loss and the FPS
         watchdog needs the level/fps sync, so keep the cheap 500ms
         watch for the life of the page. */
      void tries;
    }, 500);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else boot();
  }

  var api = {
    enhanceMaterial: enhanceMaterial,
    enhanceLight: enhanceLight,
    enhanceScene: enhanceScene,
    wrapRenderer: wrapRenderer,
    installCss: installCss,
    CSS: CSS
  };
  if (typeof window !== "undefined") window.__baPolish7 = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
