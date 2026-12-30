/* post.js — screen pass for 지금 바로 쏴! (three.js r128, no examples/ files)

   mid  : (v105, now "보통 / normal") the scene is drawn once into a plain
          target and a single light pass applies FXAA-lite, clarity, the stage
          grade, the vignette and the hurt pulse. No AO, bloom, shafts, fog
          or grain — near 60 fps.
   low  : straight to the screen, as before (pixel ratio capped lower).

   (v122) The old high preset (4x MSAA target, AO depth pre-pass, 36-tap sun
   shafts, three-level bloom, aerial fog and grain) was removed together with
   its UI option — odd shadows showed up in play. Only mid and low remain, the
   default is mid, and any stored/URL "high" (or legacy "auto" / "med") value
   is migrated to mid. The heavy chain is gone from this file so it can never
   run; mid and low render exactly as before.

   The materials already tone-map (ACES) and encode to sRGB inside their own
   shaders when the target texture says sRGB, so the composite works on
   display-ready colour and writes it out unchanged apart from the grade.

   window.MGPost = { render(renderer, scene, camera), resize(renderer),
                     quality, pref, setQuality('mid'|'low'), sample(dtMs) } */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;

  /* ===== (v197) shared stage uniforms: sky palette for the air =====
     The sky dome (look.js) and the directional haze read the same palette and
     sun direction. One uniform object per name is put into every ShaderLib
     template and handed unchanged (not cloned) to the built-in materials, so a
     stage's values reach every lit, basic, lambert, point and sprite material
     without patching each one. */
  const MU = window.MGUniforms = window.MGUniforms || {
    uGrSat: { value: 0.94 }, uGrCon: { value: 1.11 }, uGrTint: { value: new T.Vector3(0.008, 0.014, -0.006) },
    uMgSkyTop: { value: new T.Color(0.07, 0.16, 0.38) }, uMgSkyMid: { value: new T.Color(0.18, 0.34, 0.60) },
    uMgSkyLow: { value: new T.Color(0.74, 0.82, 0.88) }, uMgSkyGlow: { value: new T.Color(1.0, 0.86, 0.62) },
    uMgSunDir: { value: new T.Vector3(0.3, 0.35, 0.8).normalize() }, uMgSkyK: { value: 0 }
  };
  const SHARED_U = ["uGrSat", "uGrCon", "uGrTint", "uMgSkyTop", "uMgSkyMid", "uMgSkyLow", "uMgSkyGlow", "uMgSunDir", "uMgSkyK"];
  /* The air's colour along a direction of view: the same formula the sky dome
     paints — zenith→horizon gradient, the glow low on the sun's side and a soft
     forward scatter (broad Rayleigh body + narrow Mie halo) around the sun.
     Polynomial only (no pow / exp / acos): this chunk is compiled into every
     fogged material, so it is kept cheap to compile as well as to run — the
     dome (look.js) adds its clouds on top of the same functions. Linear HDR in. */
  const MG_SKY_GLSL = [
    "uniform vec3 uMgSkyTop;uniform vec3 uMgSkyMid;uniform vec3 uMgSkyLow;uniform vec3 uMgSkyGlow;uniform vec3 uMgSunDir;uniform float uMgSkyK;",
    "vec3 mgSkyBase(vec3 d){",
    "  float y=max(d.y,0.0);",
    "  float k=1.0-smoothstep(0.0,0.88,y);",
    "  float lk=1.0-smoothstep(0.0,0.40,y);",
    "  float lowK=lk*lk;",
    "  vec2 hd=normalize(d.xz+vec2(1e-5)),hs=normalize(uMgSunDir.xz+vec2(1e-5));",
    "  float az=max(dot(hd,hs),0.0);float near=az*az;",
    "  float mu=max(dot(d,uMgSunDir),0.0);float mu2=mu*mu,mu4=mu2*mu2,mu8=mu4*mu4,mu16=mu8*mu8;",
    "  vec3 c=mix(uMgSkyMid,uMgSkyTop,k);",
    "  c=mix(c,uMgSkyLow,lowK*0.9);",
    "  c=mix(c,uMgSkyGlow,clamp(near*lowK*0.62+mu16*0.42,0.0,0.92));",
    "  return c;",
    "}",
    "vec3 mgSkyScatter(vec3 d){",
    "  float mu=max(dot(d,uMgSunDir),0.0);",
    "  float mu2=mu*mu,mu4=mu2*mu2,mu6=mu4*mu2,mu8=mu4*mu4,mu16=mu8*mu8,mu32=mu16*mu16,mu40=mu32*mu8,mu64=mu32*mu32,mu128=mu64*mu64,mu256=mu128*mu128,mu300=mu256*mu32*mu8;",
    "  float s=mu*0.03+mu6*0.06+mu40*0.18+mu300*0.60;",
    "  return uMgSkyGlow*s*(1.0-0.72*clamp(d.y,0.0,1.0));",
    "}"
  ].join("\n");
  window.MGSKY_GLSL = MG_SKY_GLSL;
  try {
    for (const k in T.ShaderLib) {
      const u = T.ShaderLib[k] && T.ShaderLib[k].uniforms;
      if (!u) continue;
      for (let i = 0; i < SHARED_U.length; i++) { const n = SHARED_U[i]; if (!u[n]) u[n] = MU[n]; }
    }
    const clone0 = T.UniformsUtils && T.UniformsUtils.clone;
    if (clone0 && !clone0.__mgShared) {
      const cl = function (src) {
        const dst = clone0.call(this, src);
        if (src && dst) for (let i = 0; i < SHARED_U.length; i++) { const n = SHARED_U[i]; if (src[n] === MU[n]) dst[n] = MU[n]; }
        return dst;
      };
      cl.__mgShared = 1;
      T.UniformsUtils.clone = cl;
    }
    window.__mgSharedU = 1;
  } catch (e) { window.__mgSharedErr = String(e); }
  /* ===== (v197) film grade in the tone-mapping slot =====
     three r128 leaves CustomToneMapping (5) empty for exactly this: the stage
     grade (split toning, saturation, colour cast, film curve, contrast) now runs
     inside every material's own tone map — mid and low share one grade, no extra
     pass, no texture, no draw. Stage values come in through the shared uniforms
     MU.uGrSat / uGrCon / uGrTint (setTone). */
  try {
    const C = T.ShaderChunk;
    if (C.tonemapping_pars_fragment && C.tonemapping_pars_fragment.indexOf("uGrSat") < 0) {
      const GRADE = [
        "uniform float uGrSat;uniform float uGrCon;uniform vec3 uGrTint;",
        "vec3 CustomToneMapping( vec3 color ) {",
        "  color *= toneMappingExposure;",
        "  float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );",
        "  float hi = smoothstep( 0.05, 0.85, l );",
        "  color *= mix( vec3( 0.90, 0.98, 1.12 ), vec3( 1.07, 1.0, 0.90 ), hi );",
        "  color = mix( vec3( l ), color, uGrSat * 1.10 );",
        "  color += uGrTint * ( 0.11 * ( 0.5 - l ) + 0.05 );",
        "  color = max( color, 0.0 );",
        "  color = ( color * ( 1.35 * color + 0.31 ) ) / ( color * ( 1.35 * color + 0.62 ) + 0.31 );",
        "  color += ( uGrCon - 1.0 ) * ( color - 0.18 ) * smoothstep( 0.02, 0.18, color );",
        "  return clamp( color, 0.0, 1.0 );",
        "}"
      ].join("\n");
      C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", GRADE);
    }
    window.__gradeOn = C.tonemapping_pars_fragment.indexOf("uGrSat") >= 0;
  } catch (e) { window.__gradeErr = String(e); window.__gradeOn = false; }

  const KEY = "mgGfx";
  const LEGACY_KEYS = ["srn_gfx"]; /* older builds / guides wrote this key */
  const PREFS = ["mid", "low"];
  /* (v122) 높음(high) 옵션 제거 — 선택 가능한 품질은 보통(mid)과 낮음(low) 둘뿐.
     저장값·URL 값이 high/auto/med(또는 알 수 없는 값)면 모두 mid로 강제
     매핑·마이그레이션하고, 기본값도 mid다. */
  function normPref(v) {
    return v === "low" ? "low" : "mid";
  }
  let pref = "mid";
  let storedRaw = null;
  try {
    storedRaw = localStorage.getItem(KEY);
    if (storedRaw === null) {
      for (let i = 0; i < LEGACY_KEYS.length; i++) {
        const lv = localStorage.getItem(LEGACY_KEYS[i]);
        if (lv !== null) { storedRaw = lv; break; }
      }
    }
  } catch (e) {}
  if (storedRaw !== null) pref = normPref(storedRaw);
  /* migrate a stale high/auto/med (or legacy-key) value to the canonical mid/low */
  try {
    if (storedRaw !== null && storedRaw !== pref) localStorage.setItem(KEY, pref);
    for (let i = 0; i < LEGACY_KEYS.length; i++) {
      const lv = localStorage.getItem(LEGACY_KEYS[i]);
      if (lv !== null && lv !== pref) localStorage.setItem(LEGACY_KEYS[i], pref);
    }
  } catch (e) {}
  try {
    const q = new URLSearchParams(location.search).get("gfx");
    if (q !== null && q !== "") {
      /* ?gfx=high|auto|med|mid -> mid, ?gfx=low -> low; persist the mapped value */
      pref = normPref(q);
      localStorage.setItem(KEY, pref);
      for (let i = 0; i < LEGACY_KEYS.length; i++) {
        if (localStorage.getItem(LEGACY_KEYS[i]) !== null) localStorage.setItem(LEGACY_KEYS[i], pref);
      }
    }
  } catch (e) {}

  /* only two levels exist: mid (default) and low */
  function levelFor(p) {
    return p === "low" ? "low" : "mid";
  }
  let level = levelFor(pref);
  let broken = false;
  /* (v81) `broken` used to be set by any init/render failure and never
     cleared, so one transient failure (a lost context, a one-off
     allocation error) locked the pass off for the session. WebGL2 missing
     is still permanent; anything else gets three init tries and can be
     retried by picking 보통(mid) again. */
  let rtM = null, mMid = null, readyMid = false, midTries = 0; /* v105 mid single pass */
  let quad = null, qScene = null, qCam = null;
  /* (v24) screen-space extras: only the hurt pulse is left; the old AO and
     sun-shaft values stay as inert fields so setTone() and api readers keep
     working (v122: the high path that used them is gone). */
  const FX = { ao: 0, rays: 0, hurt: 0, aoOn: false };
  /* (v46) the mood grade: the scene is already ACES tone-mapped by the
     materials, so this only nudges contrast, saturation and a colour cast on
     the display-ready image — the stage sets it (war = warm and heavy, snow =
     cool and flat, dusk = magenta shadows) without touching the lights */
  /* (v118) military arcade grade: heavier and more cohesive than the old
     toy-bright defaults — a little less saturated, deeper contrast, cooler
     shadows, restrained bloom and a slightly longer vignette. The stage
     still sets its own mood values through setTone(). */
  const TONE = { sat: 0.94, con: 1.11, tint: [0.008, 0.014, -0.006], bloom: 0.24, vig: 0.29, rays: 0.17 }; /* v105: restrained glow (was 0.6 / 0.55); v118 heavier grade */
  /* (v197) the low ×1.05 lift is gone: the film grade lives in the tone map,
     so mid and low draw with the same colour and the same exposure. */
  const LOW_EXPOSURE = 1;
  if (typeof window !== "undefined") window.__lowExposure = LOW_EXPOSURE;
  function setTone(o) {
    if (!o) return;
    if (o.sat != null) { TONE.sat = o.sat; MU.uGrSat.value = o.sat; }
    if (o.con != null) { TONE.con = o.con; MU.uGrCon.value = o.con; }
    if (o.tint) { TONE.tint = o.tint.slice(0, 3); MU.uGrTint.value.set(TONE.tint[0], TONE.tint[1], TONE.tint[2]); }
    if (o.bloom != null) TONE.bloom = o.bloom;
    if (o.vig != null) { TONE.vig = o.vig; FX.vig = o.vig; }
    if (o.rays != null) { TONE.rays = o.rays; FX.rays = o.rays; }
    window.__tone = { sat: TONE.sat, con: TONE.con, tint: TONE.tint.slice(), bloom: TONE.bloom, vig: TONE.vig, rays: TONE.rays };
  }
  /* start the grade uniforms on the default tone above */
  MU.uGrSat.value = TONE.sat; MU.uGrCon.value = TONE.con; MU.uGrTint.value.set(TONE.tint[0], TONE.tint[1], TONE.tint[2]);

  /* (v24) height fog: every material's fog thins with altitude, so streets
     sit in haze while towers and hills rise out of it */
  try {
    const C = T.ShaderChunk;
    C.fog_pars_vertex = C.fog_pars_vertex.replace("varying float fogDepth;", "varying float fogDepth;varying float vFogY;varying vec3 vFogW;");
    C.fog_vertex = C.fog_vertex.replace("fogDepth = - mvPosition.z;",
      "fogDepth = - mvPosition.z;\n" +
      "#ifdef USE_INSTANCING\n vFogY = (modelMatrix * instanceMatrix * vec4(transformed,1.0)).y; vFogW = (modelMatrix * instanceMatrix * vec4(transformed,1.0)).xyz;\n#else\n vFogY = (modelMatrix * vec4(transformed,1.0)).y; vFogW = (modelMatrix * vec4(transformed,1.0)).xyz;\n#endif\n");
    C.fog_pars_fragment = C.fog_pars_fragment.replace("varying float fogDepth;", "varying float fogDepth;varying float vFogY;varying vec3 vFogW;") + "\n" + MG_SKY_GLSL;
    /* (v197) directional haze: the fog colour is the sky's own colour along the
       line of sight (lkAir-style), tone-mapped and encoded like the dome, then
       mixed after encoding exactly where the old flat fog was mixed. uMgSkyK=0
       (title diorama, ?look=0, range / sniper) keeps the plain fogColor. */
    C.fog_fragment = C.fog_fragment.replace("gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );",
      "fogFactor *= (1.0 - 0.62 * smoothstep(3.0, 55.0, vFogY)) * (1.0 + 0.16 * (1.0 - smoothstep(0.0, 6.0, vFogY)));fogFactor=min(fogFactor,1.0);\n" +
      "\tvec3 mgFogC = fogColor;\n" +
      "#if defined( TONE_MAPPING )\n" +
      "\tif ( uMgSkyK > 0.5 ) { vec3 mgFd = normalize( vFogW - cameraPosition ); vec3 mgA = mgSkyBase( normalize( vec3( mgFd.x, max( mgFd.y, 0.02 ), mgFd.z ) ) ) + mgSkyScatter( mgFd ); mgFogC = linearToOutputTexel( vec4( toneMapping( mgA ), 1.0 ) ).rgb; }\n" +
      "#endif\n" +
      "\tgl_FragColor.rgb = mix( gl_FragColor.rgb, mgFogC, fogFactor );"); /* v90 height fog; v197 sky-coloured air */
  } catch (e) { window.__fogPatchErr = String(e); }

  /* (v179) surface grain that is one or two screen pixels wide cannot hold
     still: every small camera move lands on other grains, so gunmetal, cloth,
     sandbags and road paint crawled and sparkled while the picture moved.
     Bump and normal grain now fades out as its texels shrink to the size of a
     pixel, and the colour pictures step to their softer copy a little sooner. */
  try {
    const C = T.ShaderChunk, sw = (k, a, b) => { if (C[k].indexOf(a) < 0) throw new Error("grain " + k); C[k] = C[k].split(a).join(b); };
    C.uv_pars_fragment += "\n#if defined( USE_UV ) && ! defined( UVS_VERTEX_ONLY )\nfloat mgGrain(sampler2D t,vec2 uv,float a,float b){\n#if __VERSION__ >= 300\n" +
      "vec2 d=fwidth(uv*vec2(textureSize(t,0)));return 1.-smoothstep(a,b,max(d.x,d.y));\n#else\nreturn 1.;\n#endif\n}\n#endif\n";
    sw("bumpmap_pars_fragment", "return vec2( dBx, dBy );", "return vec2( dBx, dBy ) * mgGrain( bumpMap, vUv, 0.150, 0.500 );");
    sw("normal_fragment_maps", "mapN.xy *= normalScale;", "mapN.xy *= normalScale * ( 0.100 + 0.900 * mgGrain( normalMap, vUv, 0.200, 0.700 ) );");
    sw("map_fragment", "texture2D( map, vUv )", "texture2D( map, vUv, 0.700 )");
    sw("roughnessmap_fragment", "texture2D( roughnessMap, vUv )", "texture2D( roughnessMap, vUv, 1.0 )");
    /* a glint narrower than a pixel blinks: where the bent normal changes from
       one pixel to the next the surface counts as rougher there */
    sw("lights_physical_fragment", "max( abs( dFdx( geometryNormal ) ), abs( dFdy( geometryNormal ) ) )", "max( abs( dFdx( normal ) ), abs( dFdy( normal ) ) )");
  } catch (e) { window.__grainErr = String(e); }
  const size = new T.Vector2();

  const VS = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";

  function shader(fs, uniforms) {
    return new T.ShaderMaterial({
      vertexShader: VS, fragmentShader: fs, uniforms: uniforms,
      depthTest: false, depthWrite: false, toneMapped: false
    });
  }

  /* (v105) mid: the scene is drawn once into a plain (non-MSAA, 1x) target
     and one light pass applies FXAA-lite, a touch of clarity, the stage
     grade, the vignette and the hurt pulse. None of the heavy second scene
     render (AO depth pre-pass + 16-tap AO), 36-tap sun shafts, 3-level wide
     bloom, double aerial fog, chromatic split or film grain run here. The
     canvas never sees a 4x MSAA target, so the frame stays near 60 fps. */
  function initMid(renderer) {
    if (readyMid) return true;
    if (broken) return false;
    try {
      if (!renderer.capabilities.isWebGL2) { level = "low"; broken = true; return false; }
      renderer.getDrawingBufferSize(size);
      const w = Math.max(1, size.x), h = Math.max(1, size.y);
      rtM = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: true, stencilBuffer: true });
      rtM.texture.generateMipmaps = false;
      /* sRGB on the scene target: lit materials encode for display exactly
         as when the scene draws straight to the canvas */
      if (T.sRGBEncoding) rtM.texture.encoding = T.sRGBEncoding;
      mMid = shader(
        "uniform sampler2D tScene;uniform vec2 px;uniform float vig,hurt,aspect;varying vec2 vUv;" +
        "float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}" +
        "void main(){vec2 ox=vec2(px.x,0.),oy=vec2(0.,px.y);" +
        "vec3 c0=texture2D(tScene,vUv).rgb,cN=texture2D(tScene,vUv+oy).rgb,cS=texture2D(tScene,vUv-oy).rgb,cE=texture2D(tScene,vUv+ox).rgb,cW=texture2D(tScene,vUv-ox).rgb;" +
        /* FXAA-lite: blend the four neighbours only where luma steps */
        "float l0=lum(c0),lN=lum(cN),lS=lum(cS),lE=lum(cE),lW=lum(cW);" +
        "float eMin=min(l0,min(min(lN,lS),min(lE,lW))),eMax=max(l0,max(max(lN,lS),max(lE,lW)));" +
        "float eK=smoothstep(.08,.28,eMax-eMin)*.45;vec3 avg=(cN+cS+cE+cW)*.25;vec3 c=mix(c0,avg,eK);" +
        /* clarity: a light unsharp so the flat pass stays crisp */
        "c+=(c0-avg)*(.16+.10*(1.-abs(l0-.5)*2.));" +
        /* (v197) the stage grade (sat / contrast / tint) moved into the materials' tone
           map (CustomToneMapping, post.js top) so mid and low share it; only the
           vignette, the hurt pulse and the dither stay on the screen */
        "vec2 d=(vUv-.5)*vec2(aspect,1.);float r=length(d)/length(vec2(aspect,1.)*.5);" +
        "c*=1.-(vig+hurt*.35)*smoothstep(.55-hurt*.2,1.05,r);c=mix(c,c*vec3(1.25,.7,.65),hurt*.35*smoothstep(.4,1.,r));" +
        "float dth=fract(dot(gl_FragCoord.xy,vec2(.7548776662,.5698402909)))-.5;c+=dth/255.;" +
        "gl_FragColor=vec4(clamp(c,0.,1.),1.);}",
        { tScene: { value: null }, px: { value: new T.Vector2() }, vig: { value: 0.29 }, hurt: { value: 0 }, aspect: { value: 1 } });
      if (!qCam) {
        qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        qScene = new T.Scene();
        quad = new T.Mesh(new T.PlaneGeometry(2, 2), mMid);
        quad.frustumCulled = false;
        qScene.add(quad);
      }
      readyMid = true;
      return true;
    } catch (err) {
      if (++midTries >= 3) broken = true;
      level = "low";
      window.__postErr = String(err && err.stack || err);
      return false;
    }
  }

  function resize(renderer) {
    if (!readyMid) return;
    renderer.getDrawingBufferSize(size);
    const w = Math.max(1, size.x), h = Math.max(1, size.y);
    if (rtM) rtM.setSize(w, h);
  }

  function pass(renderer, mat, target) {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(qScene, qCam);
  }


  /* (v88) material finish, presentation only: a little more sky in the
     reflections and sharper textures at grazing angles, at the same
     resolution. Runs when the scene's top-level child count changes
     (stage build / spawn), each material and texture exactly once, so
     steady-state frames pay nothing and gameplay code is untouched. */
  const _seenMat = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  const _seenTex = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  let _polishChildren = -1, _polishFrame = 0;
  /* (v90) procedural micro-surface for flat-colour PBR materials (vehicle
     paint, gunmetal, hubcaps, GLB hulls): one shared 256px noise height
     field turned into a normal map + a roughness-variation map, so a car
     door or a tank flank breaks the sun into orange-peel / brushed grain
     instead of one flat specular sheet. Generated once, no downloads. */
  let _microN = null, _microR = null;
  function microMaps() {
    if (_microN) return;
    try {
      const S = 256, hgt = new Float32Array(S * S);
      let seed = 1234567;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let o = 0; o < 4; o++) {
        const cell = 8 << o, amp = 1 / (o + 1), grid = [];
        for (let i = 0; i < (cell + 1) * (cell + 1); i++) grid.push(rnd());
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          const gx = x / S * cell, gy = y / S * cell;
          const x0 = Math.floor(gx) % cell, y0 = Math.floor(gy) % cell;
          const fx = gx - Math.floor(gx), fy = gy - Math.floor(gy);
          const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
          const g = (xx, yy) => grid[(yy % cell) * (cell + 1) + (xx % cell)];
          hgt[y * S + x] += amp * ((g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx) * (1 - sy) +
                                   (g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx) * sy);
        }
      }
      const cvN = document.createElement("canvas"); cvN.width = cvN.height = S;
      const cvR = document.createElement("canvas"); cvR.width = cvR.height = S;
      const gN = cvN.getContext("2d"), gR = cvR.getContext("2d");
      const imN = gN.createImageData(S, S), imR = gR.createImageData(S, S);
      const H = (x, y) => hgt[((y + S) % S) * S + ((x + S) % S)];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4;
        let nx = -(H(x + 1, y) - H(x - 1, y)) * 1.6, ny = (H(x, y + 1) - H(x, y - 1)) * 1.6, nz = 1;
        const n = Math.hypot(nx, ny, nz); nx /= n; ny /= n; nz /= n;
        imN.data[i] = (nx * .5 + .5) * 255; imN.data[i + 1] = (ny * .5 + .5) * 255; imN.data[i + 2] = (nz * .5 + .5) * 255; imN.data[i + 3] = 255;
        const rv = 190 + Math.max(-55, Math.min(65, (H(x, y) - 1.05) * 160));
        imR.data[i] = imR.data[i + 1] = imR.data[i + 2] = rv; imR.data[i + 3] = 255;
      }
      gN.putImageData(imN, 0, 0); gR.putImageData(imR, 0, 0);
      const mk = (cv) => { const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 8; t.needsUpdate = true; return t; };
      _microN = mk(cvN); _microR = mk(cvR);
      window.__microPbr = 1;
    } catch (e) { window.__microErr = String(e); }
  }
  /* (v151) a texture setting changed after the upload goes to the GPU as a
     setting. needsUpdate would send the whole picture again and rebuild its
     mip levels: on the 20th frame of a stage that was every texture of the
     street at once (140 MB on 1-1), the long stall right after the start. */
  function retune(renderer, tex, mips) {
    try {
      const P = renderer.properties, p = P.get(tex), gl = renderer.getContext();
      if (!p.__webglTexture || p.__version !== tex.version) return; /* not up yet: the upload will read the new setting */
      renderer.state.activeTexture(gl.TEXTURE0);
      renderer.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture);
      if (mips) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        p.__maxMipLevel = Math.log2(Math.max(tex.image.width, tex.image.height));
      }
      const ext = renderer.extensions && renderer.extensions.get("EXT_texture_filter_anisotropic");
      if (ext && tex.anisotropy > 1) { gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, tex.anisotropy); p.__currentAnisotropy = tex.anisotropy; }
    } catch (e) { tex.needsUpdate = true; }
  }

  /* (v151) one picture, one GPU texture. A repeat setting needs its own
     Texture object in three r128, and every such clone uploaded the same
     picture again: 44 copies of one plaster wall on 1-1. Clones that differ
     only in repeat / offset are pointed at one shared upload; a hidden owner
     holds it, and shareSweep() lets it go once no clone is left in the scene. */
  const SHARE = new Map(), SLOTS = ["map", "bumpMap", "roughnessMap", "metalnessMap", "normalMap", "emissiveMap", "aoMap", "lightMap", "alphaMap"];
  const NO_SHARE = /[?&]texshare=0/.test(location.search);
  function shareTextures(renderer, root) {
    if (NO_SHARE) return;
    const P = renderer.properties, by = new Map();
    root.traverse((o) => {
      if (!o.material) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m) SLOTS.forEach((k) => {
          const t = m[k], im = t && t.image;
          if (!im || !t.isTexture || t.isDataTexture || t.isVideoTexture || t.isCompressedTexture || t.isCubeTexture || !(t.version > 0)) return;
          if (im.complete === false || !(im.width > 0) || (t.mipmaps && t.mipmaps.length)) return;
          if (P.get(t).__webglTexture) return; /* already up on its own (or shared) */
          const key = [t.wrapS, t.wrapT, t.magFilter, t.minFilter, t.anisotropy, t.format, t.type, t.encoding, t.flipY ? 1 : 0, t.premultiplyAlpha ? 1 : 0, t.unpackAlignment, t.generateMipmaps ? 1 : 0].join();
          let g = by.get(im); if (!g) by.set(im, g = new Map());
          let e = g.get(key); if (!e) g.set(key, e = new Set());
          e.add(t);
        });
      });
    });
    let n = 0;
    by.forEach((g, im) => g.forEach((set, key) => {
      let reg = SHARE.get(im);
      let e = reg && reg.get(key);
      if (!e && set.size < 2) return;
      if (!e) {
        const own = new T.Texture().copy(set.values().next().value);
        own.needsUpdate = true;
        renderer.initTexture(own);
        e = { own: own, users: new Set() };
        if (!reg) SHARE.set(im, reg = new Map());
        reg.set(key, e);
      }
      const op = P.get(e.own);
      if (!op.__webglTexture) return;
      set.forEach((t) => {
        const p = P.get(t);
        p.__webglTexture = op.__webglTexture; p.__webglInit = true; p.__version = t.version;
        p.__maxMipLevel = op.__maxMipLevel; p.__currentAnisotropy = op.__currentAnisotropy;
        e.users.add(t); n++;
      });
    }));
    window.__texShared = (window.__texShared || 0) + n;
  }
  function shareSweep(renderer, live) {
    let n = 0;
    SHARE.forEach((reg, im) => {
      reg.forEach((e, key) => {
        for (const t of e.users) if (live.has(t)) return;
        e.users.forEach((t) => renderer.properties.remove(t)); /* used again later: uploaded again */
        e.own.dispose(); reg.delete(key); n++;
      });
      if (!reg.size) SHARE.delete(im);
    });
    return n;
  }
  /* (v151) polish and upload plan for a whole stage, before its first frame */
  function prep(renderer, root) {
    polishScene(renderer, root, true);
    shareTextures(renderer, root);
  }

  function polishScene(renderer, scene, now) {
    if (!scene || !Array.isArray(scene.children)) return;
    /* v90: also rescan periodically — spawns join groups, not the scene
       root, so child-count alone missed late vehicles and bosses */
    if (!now && ++_polishFrame % 20 !== 0) return;
    if (!now && scene.children.length === _polishChildren && _polishFrame % 300 !== 0) return;
    _polishChildren = scene.children.length;
    microMaps();
    let maxAniso = 4;
    try {
      if (renderer.capabilities && renderer.capabilities.getMaxAnisotropy) {
        /* (v197) respect the engine's device cap (phone 8×, desktop 16×; engine.js
           exposes it as __gfxCaps) — this used to force 16× on phones too */
        let cap = 16;
        try {
          const g = window.__gfxCaps;
          cap = (g && g.aniso) || (((navigator.maxTouchPoints || 0) > 1 || (window.innerWidth || 9999) <= 900) ? 8 : 16);
        } catch (e) {}
        maxAniso = Math.min(cap, renderer.capabilities.getMaxAnisotropy());
      }
    } catch (e) {}
    try {
      scene.traverse((obj) => {
        const mat = obj && obj.material;
        if (!mat) return;
        (Array.isArray(mat) ? mat : [mat]).forEach((m) => {
          if (!m || (_seenMat && _seenMat.has(m))) return;
          if (_seenMat) _seenMat.add(m);
          try {
            if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
              if (typeof m.envMapIntensity === "number") {
                /* (v105) was ×1.3 + 0.04: it broke past daylight into glare */
                m.envMapIntensity = Math.min(1.1, m.envMapIntensity * 1.08 + 0.02);
              }
              if (typeof m.metalness === "number" && m.metalness > 0.4 &&
                  typeof m.roughness === "number" && m.roughness > 0.5) {
                m.roughness = 0.5;
              }
              /* surface relief: slightly deeper normal/bump where the
                 stage already supplied those maps at a default-ish
                 scale; a scale tuned above 1 is left as chosen */
              if (m.normalMap && m.normalScale &&
                  typeof m.normalScale.x === "number" && m.normalScale.x > 0 && m.normalScale.x <= 1 &&
                  typeof m.normalScale.y === "number" && m.normalScale.y > 0 && m.normalScale.y <= 1) {
                m.normalScale.x = Math.min(1.3, m.normalScale.x * 1.25);
                m.normalScale.y = Math.min(1.3, m.normalScale.y * 1.25);
              }
              if (m.bumpMap && typeof m.bumpScale === "number" &&
                  m.bumpScale > 0 && m.bumpScale <= 1) {
                m.bumpScale = Math.min(1.25, m.bumpScale * 1.25);
              }
              if (m.aoMap && typeof m.aoMapIntensity === "number" && m.aoMapIntensity === 1) {
                m.aoMapIntensity = 1.15;
              }
              /* v90 micro-PBR on flat paint/metal/glass (no colour map, not
                 cloth-matte, not transparent): orange-peel normal grain and
                 roughness variation; bare metal gets a reflection floor */
              if (_microN && !m.map && !m.normalMap && !m.transparent &&
                  ((typeof m.metalness === "number" && m.metalness >= 0.2) ||
                   (typeof m.roughness === "number" && m.roughness <= 0.72))) {
                m.normalMap = _microN;
                m.normalScale = new T.Vector2(0.14, 0.14);
                if (!m.roughnessMap) m.roughnessMap = _microR;
                m.needsUpdate = true;
                window.__microApplied = (window.__microApplied || 0) + 1;
              }
              if (typeof m.metalness === "number" && m.metalness > 0.5 &&
                  typeof m.envMapIntensity === "number" && m.envMapIntensity < 0.7) {
                m.envMapIntensity = 0.7;
              }
            }
            ["map", "bumpMap", "roughnessMap", "metalnessMap", "normalMap",
             "emissiveMap", "aoMap", "lightMap", "alphaMap"].forEach((slot) => {
              const tex = m[slot];
              if (!tex || (_seenTex && _seenTex.has(tex))) return;
              if (_seenTex) _seenTex.add(tex);
              if (typeof tex.anisotropy === "number" && tex.anisotropy < maxAniso) {
                tex.anisotropy = maxAniso;
                retune(renderer, tex, false);
              }
              /* trilinear mip sampling where safe: power-of-two image,
                 mipmaps not disabled, min filter not already blending
                 mip levels (1003/1006/1007 -> 1008 LinearMipmapLinear),
                 so distant asphalt/concrete detail stops shimmering */
              const img = tex.image;
              const pot = img && img.width > 0 && img.height > 0 &&
                (img.width & (img.width - 1)) === 0 &&
                (img.height & (img.height - 1)) === 0;
              if (pot && tex.generateMipmaps !== false &&
                  (tex.minFilter === 1003 || tex.minFilter === 1006 || tex.minFilter === 1007)) {
                tex.minFilter = 1008;
                retune(renderer, tex, true);
              }
            });
          } catch (e) {}
        });
      });
    } catch (e) {}
  }

  function render(renderer, scene, camera) {
    polishScene(renderer, scene);
    if (level === "low") {
      /* (v197) no exposure lift: the film grade in the tone map is the same for low */
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    /* (v105) mid — the only post pass left (v122 removed the high chain):
       one plain scene render + one light composite pass */
    if (!initMid(renderer)) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    try {
      renderer.getDrawingBufferSize(size);
      if (!rtM || rtM.width !== size.x || rtM.height !== size.y) resize(renderer);
      renderer.setRenderTarget(rtM);
      renderer.clear();
      renderer.render(scene, camera);
      FX.hurt *= 0.9;
      mMid.uniforms.tScene.value = rtM.texture;
      mMid.uniforms.px.value.set(1 / rtM.width, 1 / rtM.height);
      mMid.uniforms.vig.value = FX.vig != null ? FX.vig : TONE.vig;
      mMid.uniforms.hurt.value = Math.min(1, FX.hurt);
      mMid.uniforms.aspect.value = rtM.width / Math.max(1, rtM.height);
      pass(renderer, mMid, null);
    } catch (err) {
      window.__postErr = String(err && err.stack || err);
      /* drop to low for this frame but don't mark it broken: picking
         보통(mid) again retries the pass (v122). */
      level = "low";
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }
  }

  /* (v122) the old auto preset (start at mid, drop to low on two slow 90-frame
     windows) was removed together with high: the player picks 보통(mid) or
     낮음(low) and the default is mid. sample() stays as a no-op so engine.js
     and old callers keep working. */
  function sample(dtMs) {}

  const subs = [];
  function fire() { subs.forEach((f) => { try { f(level, pref); } catch (e) {} }); }

  function setQuality(q) {
    /* only mid and low exist; anything else — including a stale "high" /
       "auto" / "med" from an old save, URL or caller — maps to mid */
    pref = normPref(q);
    try {
      localStorage.setItem(KEY, pref);
      for (let i = 0; i < LEGACY_KEYS.length; i++) {
        if (localStorage.getItem(LEGACY_KEYS[i]) !== null) localStorage.setItem(LEGACY_KEYS[i], pref);
      }
    } catch (e) {}
    /* (v81) picking mid is a retry: clear a transient failure so the pass can
       come back. (WebGL2-missing still sets broken in initMid.) */
    if (pref === "mid") { broken = false; midTries = 0; }
    level = pref === "low" || broken ? "low" : "mid";
    fire();
  }

  window.MGPost = {
    render: render,
    prep: prep,
    shareSweep: shareSweep,
    resize: resize,
    sample: sample,
    setQuality: setQuality,
    onChange: (f) => subs.push(f),
    setTone: setTone,
    get tone() { return window.__tone || TONE; },
    get quality() { return level; },
    get pref() { return pref; },
    get prefs() { return PREFS.slice(); },
    get mats() { return { mMid }; },
    fx: FX,
    hurt: (k) => { FX.hurt = Math.min(1.5, FX.hurt + (k || 1)); }
  };
})();
