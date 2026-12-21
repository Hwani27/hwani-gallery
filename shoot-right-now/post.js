/* post.js — screen pass for 지금 바로 쏴! (three.js r128, no examples/ files)

   high : the scene is drawn into a 4x MSAA target (WebGL2), then AO depth
          pre-pass -> bright pass -> three blurred mips (1/4, 1/8, 1/16) ->
          composite with bloom, sun shafts, aerial fog, grain and vignette.
   mid  : (v105) the scene is drawn once into a plain target and a single
          light pass applies FXAA-lite, clarity, the stage grade and the
          vignette. No AO, bloom, shafts, fog or grain — near 60 fps.
   low  : straight to the screen, as before (pixel ratio capped lower).

   auto starts at mid and drops to low when two 90-frame windows miss 40 fps.

   The materials already tone-map (ACES) and encode to sRGB inside their own
   shaders when the target texture says sRGB, so the composite works on
   display-ready colour and writes it out unchanged apart from the grade.

   window.MGPost = { render(renderer, scene, camera), resize(renderer),
                     quality, pref, setQuality('auto'|'high'|'mid'|'low'), sample(dtMs) } */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;

  const KEY = "mgGfx";
  const PREFS = ["auto", "high", "mid", "low"];
  let pref = "auto";
  try {
    const s = localStorage.getItem(KEY);
    if (s === "high" || s === "mid" || s === "low" || s === "auto") pref = s;
  } catch (e) {}
  try {
    const q = new URLSearchParams(location.search).get("gfx");
    if (q === "high" || q === "mid" || q === "low" || q === "auto") pref = q;
  } catch (e) {}

  /* (v105) auto starts at the mid pass (one light grade pass) instead of
     the full high chain: most phones hold near 60 fps there, and only a
     device that still misses 40 fps twice in a row falls back to low. */
  function levelFor(p) {
    if (p === "high" || p === "mid" || p === "low") return p;
    return "mid";
  }
  let level = levelFor(pref);
  let ready = false;
  let broken = false;
  /* (v81) `broken` used to be set by any init/render failure and never
     cleared, so one transient failure (a lost context, a one-off
     allocation error) locked high quality off for the session. WebGL2
     missing is still permanent; anything else gets three init tries and
     can be retried by picking high quality again. */
  let initTries = 0;
  let rtScene = null, rtB0 = null, rtB1 = null, rtC0 = null, rtC1 = null, rtE0 = null, rtE1 = null; /* v90 wide bloom mip */
  let rtD = null, rtA0 = null, rtA1 = null, rtG = null;
  let rtM = null, mMid = null, readyMid = false, midTries = 0; /* v105 mid single pass */
  let quad = null, qScene = null, qCam = null;
  let mBright = null, mBlur = null, mComp = null, mAO = null, mAOBlur = null, mRays = null, depthOnly = null;
  /* (v24) screen-space extras: ambient occlusion from a half-res depth
     pre-pass, sun shafts from the bloom bright pass, a hurt pulse */
  const FX = { ao: 0.78, rays: 0.20, hurt: 0, aoOn: true }; /* v105: shafts held back so daylight stays solid */
  /* (v46) the mood grade: the scene is already ACES tone-mapped by the
     materials, so this only nudges contrast, saturation and a colour cast on
     the display-ready image — the stage sets it (war = warm and heavy, snow =
     cool and flat, dusk = magenta shadows) without touching the lights */
  /* (v118) military arcade grade: heavier and more cohesive than the old
     toy-bright defaults — a little less saturated, deeper contrast, cooler
     shadows, restrained bloom and a slightly longer vignette. The stage
     still sets its own mood values through setTone(). */
  const TONE = { sat: 0.94, con: 1.11, tint: [0.008, 0.014, -0.006], bloom: 0.24, vig: 0.29, rays: 0.17 }; /* v105: restrained glow (was 0.6 / 0.55); v118 heavier grade */
  /* (v107) the low preset draws straight to the screen without the grade pass,
     so on the same lights it read a touch darker than mid/high (gallery
     thumbnails taken at ?gfx=low looked dim). Lift the exposure for the
     direct draw only — same ACES tone map, zero extra passes. */
  const LOW_EXPOSURE = 1.05;
  if (typeof window !== "undefined") window.__lowExposure = LOW_EXPOSURE;
  function setTone(o) {
    if (!o) return;
    if (o.sat != null) TONE.sat = o.sat;
    if (o.con != null) TONE.con = o.con;
    if (o.tint) TONE.tint = o.tint.slice(0, 3);
    if (o.bloom != null) TONE.bloom = o.bloom;
    if (o.vig != null) { TONE.vig = o.vig; FX.vig = o.vig; }
    if (o.rays != null) { TONE.rays = o.rays; FX.rays = o.rays; }
    window.__tone = { sat: TONE.sat, con: TONE.con, tint: TONE.tint.slice(), bloom: TONE.bloom, vig: TONE.vig, rays: TONE.rays };
  }

  /* (v24) height fog: every material's fog thins with altitude, so streets
     sit in haze while towers and hills rise out of it */
  try {
    const C = T.ShaderChunk;
    C.fog_pars_vertex = C.fog_pars_vertex.replace("varying float fogDepth;", "varying float fogDepth;varying float vFogY;");
    C.fog_vertex = C.fog_vertex.replace("fogDepth = - mvPosition.z;",
      "fogDepth = - mvPosition.z;\n" +
      "#ifdef USE_INSTANCING\n vFogY = (modelMatrix * instanceMatrix * vec4(transformed,1.0)).y;\n#else\n vFogY = (modelMatrix * vec4(transformed,1.0)).y;\n#endif\n");
    C.fog_pars_fragment = C.fog_pars_fragment.replace("varying float fogDepth;", "varying float fogDepth;varying float vFogY;");
    C.fog_fragment = C.fog_fragment.replace("gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );",
      "fogFactor *= (1.0 - 0.62 * smoothstep(3.0, 55.0, vFogY)) * (1.0 + 0.16 * (1.0 - smoothstep(0.0, 6.0, vFogY)));fogFactor=min(fogFactor,1.0);\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );"); /* v90 height fog */
  } catch (e) { window.__fogPatchErr = String(e); }
  const size = new T.Vector2();
  /* (v83) the sun-shaft probe reuses two vectors instead of minting two per frame */
  const _sunV = new T.Vector3(), _camDir = new T.Vector3();

  const VS = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";

  function shader(fs, uniforms) {
    return new T.ShaderMaterial({
      vertexShader: VS, fragmentShader: fs, uniforms: uniforms,
      depthTest: false, depthWrite: false, toneMapped: false
    });
  }

  function makeRT(w, h, ms, renderer) {
    const opt = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: !!ms, stencilBuffer: false };
    let rt;
    if (ms && T.WebGLMultisampleRenderTarget && renderer.capabilities.isWebGL2) {
      rt = new T.WebGLMultisampleRenderTarget(w, h, opt);
      rt.samples = 4;
    } else {
      rt = new T.WebGLRenderTarget(w, h, opt);
    }
    rt.texture.generateMipmaps = false;
    /* sRGB on the scene target makes every lit material encode for display,
       exactly as when it draws to the canvas */
    if (ms && T.sRGBEncoding) rt.texture.encoding = T.sRGBEncoding;
    return rt;
  }

  function init(renderer) {
    if (ready || broken) return ready;
    try {
      if (!renderer.capabilities.isWebGL2) { level = "low"; broken = true; return false; }
      renderer.getDrawingBufferSize(size);
      const w = Math.max(1, size.x), h = Math.max(1, size.y);
      rtScene = makeRT(w, h, true, renderer);
      rtB0 = makeRT(w >> 2 || 1, h >> 2 || 1, false, renderer);
      rtB1 = makeRT(w >> 2 || 1, h >> 2 || 1, false, renderer);
      rtC0 = makeRT(w >> 3 || 1, h >> 3 || 1, false, renderer);
      rtC1 = makeRT(w >> 3 || 1, h >> 3 || 1, false, renderer);
      rtE0 = makeRT(w >> 4 || 1, h >> 4 || 1, false, renderer);
      rtE1 = makeRT(w >> 4 || 1, h >> 4 || 1, false, renderer);
      /* (v77) P5 — the AO depth pre-pass is a quarter of the frame instead of
         half (the occlusion it produces is blurred anyway), and the AO kernel
         is 4 taps instead of 6: the pass that used to re-draw the whole scene
         once a frame is now one sixteenth of the pixels. */
      rtD = new T.WebGLRenderTarget(w >> 2 || 1, h >> 2 || 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat, depthBuffer: true, stencilBuffer: false });
      rtD.depthTexture = new T.DepthTexture(w >> 2 || 1, h >> 2 || 1);
      rtD.depthTexture.type = T.UnsignedIntType;
      rtA0 = makeRT(w >> 2 || 1, h >> 2 || 1, false, renderer);
      rtA1 = makeRT(w >> 2 || 1, h >> 2 || 1, false, renderer);
      rtG = makeRT(w >> 2 || 1, h >> 2 || 1, false, renderer);
      depthOnly = new T.MeshBasicMaterial({ colorWrite: false });
      /* AO without normals: for each pair of opposite taps the mid-point of
         their inverse depths is what a flat surface would give (1/z is affine
         in screen space for a plane), so only a real crease or a nearby
         occluder pushes the pair in front of the centre */
      mAO = shader(
        "uniform sampler2D tD;uniform float cn,cf,proj,rad;uniform vec2 res;varying vec2 vUv;" +
        "float lz(vec2 uv){float d=texture2D(tD,uv).x;return (cn*cf)/(cf-d*(cf-cn));}" +
        "float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}" +
        "void main(){float cz=lz(vUv);if(cz>cf*.9||cz<1.2){gl_FragColor=vec4(1.);return;}" +
        "float rpx=clamp(rad*proj/cz,2.,60.);float a0=hash(vUv*res)*6.2831;float occ=0.;float cnt=0.;" +
        /* v90 two-scale horizon AO: a tight contact ring plus a wider ring
           at 2.4x radius (half weight), so barrier feet and wheel wells get
           a dark contact line and building corners a soft horizon falloff —
           GTAO in spirit at quarter res, still no normals needed */
        "for(int i=0;i<8;i++){float a=a0+float(i)*0.7854;float r=rpx*(.45+.55*fract(float(i)*.618+hash(vUv.yx*res)));" +
        "for(int s2=0;s2<2;s2++){float rr=r*(s2==0?1.:2.4);float wgt=s2==0?1.:.5;" +
        "vec2 o=vec2(cos(a),sin(a))*rr/res;float z1=lz(vUv+o),z2=lz(vUv-o);" +
        "float dw=(1./z1+1./z2)*.5-1./cz;float dz=dw*cz*cz;" +
        "float rng=max(1.2,cz*.08)*(s2==0?1.:1.8);float ok=step(abs(z1-cz),rng)*step(abs(z2-cz),rng);" +
        "occ+=wgt*ok*smoothstep(.04+cz*.012,.5+cz*.02,dz)*(1.-smoothstep(1.4,3.2,dz));cnt+=wgt*ok;}}" +
        "occ/=max(cnt,1.);occ=pow(occ,.8);float fade=1.-smoothstep(cf*.25,cf*.6,cz);" +
        "gl_FragColor=vec4(vec3(1.-occ*fade),1.);}",
        { tD: { value: null }, cn: { value: 0.06 }, cf: { value: 320 }, proj: { value: 400 }, rad: { value: 1.05 }, res: { value: new T.Vector2() } });
      /* v90 bilateral blur: taps across a depth edge are down-weighted, so
         occlusion stays glued to the occluder instead of haloing onto the
         street behind it */
      mAOBlur = shader(
        "uniform sampler2D tSrc,tD;uniform vec2 dir;uniform float cn,cf;varying vec2 vUv;" +
        "float lz(vec2 uv){float d=texture2D(tD,uv).x;return (cn*cf)/(cf-d*(cf-cn));}" +
        "void main(){float z0=lz(vUv);float sig=.06*z0+.25;float c=texture2D(tSrc,vUv).r*.3;float wsum=.3;" +
        "for(int i=1;i<=2;i++){float bw=i==1?.2:.15;vec2 o=dir*float(i);" +
        "float w1=bw/(1.+abs(lz(vUv+o)-z0)/sig);c+=texture2D(tSrc,vUv+o).r*w1;wsum+=w1;" +
        "float w2=bw/(1.+abs(lz(vUv-o)-z0)/sig);c+=texture2D(tSrc,vUv-o).r*w2;wsum+=w2;}" +
        "gl_FragColor=vec4(vec3(c/max(wsum,.001)),1.);}",
        { tSrc: { value: null }, tD: { value: null }, dir: { value: new T.Vector2() }, cn: { value: 0.06 }, cf: { value: 320 } });
      /* sun shafts: march the bright pass toward the sun's screen point */
      mRays = shader(
        "uniform sampler2D tSrc;uniform vec2 sun;uniform float k;varying vec2 vUv;" +
        "void main(){vec2 d=(sun-vUv)/36.;vec2 uv=vUv;float w=1.;vec3 c=vec3(0.);" +
        "for(int i=0;i<36;i++){uv+=d;c+=texture2D(tSrc,clamp(uv,0.,1.)).rgb*w;w*=.955;}" +
        "gl_FragColor=vec4(c*k/12.,1.);}",
        { tSrc: { value: null }, sun: { value: new T.Vector2(0.5, 0.7) }, k: { value: 0 } });

      mBright = shader(
        "uniform sampler2D tSrc;uniform vec2 px;uniform float thr;varying vec2 vUv;" +
        "vec3 s(vec2 o){return texture2D(tSrc,vUv+o*px).rgb;}" +
        "void main(){vec3 c=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25;" +
        "float l=dot(c,vec3(.2126,.7152,.0722))+.35*max(c.r,max(c.g,c.b));float k=smoothstep(thr,thr+.13,l);" + /* v90 soft knee */
        "gl_FragColor=vec4(c*k*(.6+.4*k),1.);}",
        /* (v105) was 0.90: the luma+0.35*max metric lifts ordinary sky, facades
           and cloth past that, so the whole frame bloomed white. 1.20 keeps
           only lamps, sun disc, muzzle flashes and explosions in the glow. */
        { tSrc: { value: null }, px: { value: new T.Vector2() }, thr: { value: 1.20 } });

      mBlur = shader(
        "uniform sampler2D tSrc;uniform vec2 dir;varying vec2 vUv;" +
        "void main(){vec3 c=texture2D(tSrc,vUv).rgb*.227027;" +
        "c+=texture2D(tSrc,vUv+dir*1.3846).rgb*.316216;c+=texture2D(tSrc,vUv-dir*1.3846).rgb*.316216;" +
        "c+=texture2D(tSrc,vUv+dir*3.2308).rgb*.070270;c+=texture2D(tSrc,vUv-dir*3.2308).rgb*.070270;" +
        "gl_FragColor=vec4(c,1.);}",
        { tSrc: { value: null }, dir: { value: new T.Vector2() } });

      mComp = shader(
        "uniform sampler2D tScene,tB,tC,tE,tAO,tG,tD;uniform float bloom,vig,aspect,aoK,hurt,raysK,dbg,sat,con,grain,cn,cf,fogK,fogNear,fogFar;uniform vec2 px;uniform vec3 tint,fogCol;varying vec2 vUv;" +
        "float lz2(vec2 uv){float d=texture2D(tD,uv).x;return (cn*cf)/(cf-d*(cf-cn));}" +
        /* v90 restrained radial chromatic aberration, more while hurt */
        "void main(){vec2 dv=vUv-.5;float r2=dot(dv,dv)*4.;vec2 sh=dv*(hurt*.012+.0022*(.35+r2));vec3 c=vec3(texture2D(tScene,vUv+sh).r,texture2D(tScene,vUv).g,texture2D(tScene,vUv-sh).b);" +
        /* (v88) gentle unsharp: texture detail back at the same resolution,
           no extra pass — the HUD is DOM, so only the 3D image sharpens */
        "vec3 nb=(texture2D(tScene,vUv+vec2(px.x,0.)).rgb+texture2D(tScene,vUv-vec2(px.x,0.)).rgb+texture2D(tScene,vUv+vec2(0.,px.y)).rgb+texture2D(tScene,vUv-vec2(0.,px.y)).rgb)*.25;float l0=dot(c,vec3(.2126,.7152,.0722));c+=(c-nb)*(.20+.14*(1.-abs(l0-.5)*2.));" + /* v90 clarity: extra local contrast in the midtones */
        /* (v89) FXAA-lite: blend only where luma steps, same resolution */
        "float lC=dot(c,vec3(.2126,.7152,.0722));float lN=dot(texture2D(tScene,vUv+vec2(0.,px.y)).rgb,vec3(.2126,.7152,.0722));float lS=dot(texture2D(tScene,vUv-vec2(0.,px.y)).rgb,vec3(.2126,.7152,.0722));float lE=dot(texture2D(tScene,vUv+vec2(px.x,0.)).rgb,vec3(.2126,.7152,.0722));float lW=dot(texture2D(tScene,vUv-vec2(px.x,0.)).rgb,vec3(.2126,.7152,.0722));" +
        "float eMin=min(lC,min(min(lN,lS),min(lE,lW))),eMax=max(lC,max(max(lN,lS),max(lE,lW)));float eK=smoothstep(.08,.28,eMax-eMin)*.45;c=mix(c,(texture2D(tScene,vUv+vec2(0.,px.y)).rgb+texture2D(tScene,vUv-vec2(0.,px.y)).rgb+texture2D(tScene,vUv+vec2(px.x,0.)).rgb+texture2D(tScene,vUv-vec2(px.x,0.)).rgb)*.25,eK);" +
        "c*=mix(1.,texture2D(tAO,vUv).r,aoK);" +
        "c+=texture2D(tG,vUv).rgb*raysK;" +
        "vec3 b=texture2D(tB,vUv).rgb*.46+texture2D(tC,vUv).rgb*.26+texture2D(tE,vUv).rgb*.16;" + /* v90 wide third mip: glow falls off in three scales; v105 sum 1.52→0.88 */
        /* screen-blend the glow so whites never clip into flat blocks */
        "c=1.-(1.-c)*(1.-b*bloom);" +
        /* grade: a touch of contrast and colour, cool shadows / warm highlights */
        "float l=dot(c,vec3(.2126,.7152,.0722));" +
        "c=mix(vec3(l),c,sat);" +
        /* (v46) contrast around a 0.45 pivot instead of 0.5, so the shadow end
           of a night street keeps its texture instead of being crushed to
           flat black, with a gentle S so the highlights stay round */
        "c=(c-.45)*con+.45;" +
        "c=mix(c, smoothstep(0.,1.,c), clamp((con-1.)*1.1,0.,.18));" +
        "c+=vec3(-.012,.002,.016)*(1.-l)*(1.-l)+vec3(.026,.013,-.021)*l*l+tint*(.11*(.5-l)+.05);" /* v89 split tone: cool shadows, warm highlights; v118 less cyan, military steel */ +
        /* v90 aerial perspective: a second, height-thinned fog layer from the
           AO depth, so mid-distance blocks lose saturation into the haze
           instead of staying cardboard-sharp (sky excluded by depth) */
        "float cz2=lz2(vUv);float ff=fogK*smoothstep(fogNear,fogFar,cz2)*(1.-smoothstep(.5,.95,vUv.y)*.5)*step(cz2,cf*.92);c=mix(c,fogCol,clamp(ff,0.,.3));" +
        "c-=max(c-.88,0.)*.22;" + /* v90 highlight shoulder: whites roll off instead of clipping flat; v118 heavier roll-off */
        /* (v88) fine film grain, strongest in the shadows where banding shows */
        "float gr=fract(sin(dot(vUv*vec2(1234.5,987.6)+grain,vec2(12.9898,78.233)))*43758.5453)-.5;c+=gr*.014*(1.-l);" +
        /* vignette */
        "vec2 d=(vUv-.5)*vec2(aspect,1.);float r=length(d)/length(vec2(aspect,1.)*.5);" +
        "c*=1.-(vig+hurt*.35)*smoothstep(.55-hurt*.2,1.05,r);c=mix(c,c*vec3(1.25,.7,.65),hurt*.35*smoothstep(.4,1.,r));" +
        "float dth=fract(dot(gl_FragCoord.xy,vec2(.7548776662,.5698402909)))-.5;c+=dth/255.;" /* v89 ordered dither */ +
        "if(dbg>.5)c=vec3(texture2D(tAO,vUv).r);gl_FragColor=vec4(clamp(c,0.,1.),1.);}",
        { tScene: { value: null }, tB: { value: null }, tC: { value: null }, tE: { value: null }, tAO: { value: null }, tG: { value: null }, tD: { value: null },
          cn: { value: 0.06 }, cf: { value: 320 }, fogK: { value: 0 }, fogNear: { value: 60 }, fogFar: { value: 300 }, fogCol: { value: new T.Vector3(0.8, 0.87, 0.93) },
          bloom: { value: 0.24 }, vig: { value: 0.29 }, aspect: { value: 1 }, aoK: { value: 0 }, hurt: { value: 0 }, raysK: { value: 0 }, dbg: { value: 0 },
          sat: { value: 0.94 }, con: { value: 1.11 }, grain: { value: 0 }, px: { value: new T.Vector2() }, tint: { value: new T.Vector3(0.008, 0.014, -0.006) } });

      if (!qCam) {
        qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        qScene = new T.Scene();
        quad = new T.Mesh(new T.PlaneGeometry(2, 2), mBright);
        quad.frustumCulled = false;
        qScene.add(quad);
      }
      ready = true;
    } catch (err) {
      if (++initTries >= 3) broken = true;
      level = "low";
      window.__postErr = String(err && err.stack || err);
    }
    return ready;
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
      rtM = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: true, stencilBuffer: false });
      rtM.texture.generateMipmaps = false;
      /* sRGB on the scene target: lit materials encode for display exactly
         as when the high path draws into its MSAA target */
      if (T.sRGBEncoding) rtM.texture.encoding = T.sRGBEncoding;
      mMid = shader(
        "uniform sampler2D tScene;uniform vec2 px;uniform float sat,con,vig,hurt,aspect;uniform vec3 tint;varying vec2 vUv;" +
        "float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}" +
        "void main(){vec2 ox=vec2(px.x,0.),oy=vec2(0.,px.y);" +
        "vec3 c0=texture2D(tScene,vUv).rgb,cN=texture2D(tScene,vUv+oy).rgb,cS=texture2D(tScene,vUv-oy).rgb,cE=texture2D(tScene,vUv+ox).rgb,cW=texture2D(tScene,vUv-ox).rgb;" +
        /* FXAA-lite: blend the four neighbours only where luma steps */
        "float l0=lum(c0),lN=lum(cN),lS=lum(cS),lE=lum(cE),lW=lum(cW);" +
        "float eMin=min(l0,min(min(lN,lS),min(lE,lW))),eMax=max(l0,max(max(lN,lS),max(lE,lW)));" +
        "float eK=smoothstep(.08,.28,eMax-eMin)*.45;vec3 avg=(cN+cS+cE+cW)*.25;vec3 c=mix(c0,avg,eK);" +
        /* clarity: a light unsharp so the flat pass stays crisp */
        "c+=(c0-avg)*(.16+.10*(1.-abs(l0-.5)*2.));" +
        /* stage grade, same numbers as the high composite */
        "float l=lum(c);c=mix(vec3(l),c,sat);c=(c-.45)*con+.45;" +
        "c=mix(c,smoothstep(0.,1.,c),clamp((con-1.)*1.1,0.,.18));" +
        "c+=vec3(-.012,.002,.016)*(1.-l)*(1.-l)+vec3(.026,.013,-.021)*l*l+tint*(.11*(.5-l)+.05);" +
        "c-=max(c-.88,0.)*.22;" +
        /* vignette + hurt pulse */
        "vec2 d=(vUv-.5)*vec2(aspect,1.);float r=length(d)/length(vec2(aspect,1.)*.5);" +
        "c*=1.-(vig+hurt*.35)*smoothstep(.55-hurt*.2,1.05,r);c=mix(c,c*vec3(1.25,.7,.65),hurt*.35*smoothstep(.4,1.,r));" +
        "float dth=fract(dot(gl_FragCoord.xy,vec2(.7548776662,.5698402909)))-.5;c+=dth/255.;" +
        "gl_FragColor=vec4(clamp(c,0.,1.),1.);}",
        { tScene: { value: null }, px: { value: new T.Vector2() }, sat: { value: 0.94 }, con: { value: 1.11 }, vig: { value: 0.29 },
          hurt: { value: 0 }, aspect: { value: 1 }, tint: { value: new T.Vector3(0.008, 0.014, -0.006) } });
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
    if (!ready && !readyMid) return;
    renderer.getDrawingBufferSize(size);
    const w = Math.max(1, size.x), h = Math.max(1, size.y);
    if (rtM) rtM.setSize(w, h);
    if (!ready) return;
    rtScene.setSize(w, h);
    rtB0.setSize(w >> 2 || 1, h >> 2 || 1);
    rtB1.setSize(w >> 2 || 1, h >> 2 || 1);
    rtC0.setSize(w >> 3 || 1, h >> 3 || 1);
    rtC1.setSize(w >> 3 || 1, h >> 3 || 1);
    rtE0.setSize(w >> 4 || 1, h >> 4 || 1);
    rtE1.setSize(w >> 4 || 1, h >> 4 || 1);
    rtD.setSize(w >> 2 || 1, h >> 2 || 1);
    rtA0.setSize(w >> 2 || 1, h >> 2 || 1);
    rtA1.setSize(w >> 2 || 1, h >> 2 || 1);
    rtG.setSize(w >> 2 || 1, h >> 2 || 1);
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
  function polishScene(renderer, scene) {
    if (!scene || !Array.isArray(scene.children)) return;
    /* v90: also rescan periodically — spawns join groups, not the scene
       root, so child-count alone missed late vehicles and bosses */
    if (++_polishFrame % 20 !== 0) return;
    if (scene.children.length === _polishChildren && _polishFrame % 300 !== 0) return;
    _polishChildren = scene.children.length;
    microMaps();
    let maxAniso = 4;
    try {
      if (renderer.capabilities && renderer.capabilities.getMaxAnisotropy) {
        maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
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
                tex.needsUpdate = true;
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
                tex.needsUpdate = true;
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
      /* (v107) low-exposure lift (see LOW_EXPOSURE above) */
      const ex = renderer.toneMappingExposure || 1;
      renderer.toneMappingExposure = ex * LOW_EXPOSURE;
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      renderer.toneMappingExposure = ex;
      return;
    }
    /* (v105) mid: one plain scene render + one light composite pass */
    if (level === "mid") {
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
        mMid.uniforms.sat.value = TONE.sat;
        mMid.uniforms.con.value = TONE.con;
        mMid.uniforms.tint.value.set(TONE.tint[0], TONE.tint[1], TONE.tint[2]);
        mMid.uniforms.vig.value = FX.vig != null ? FX.vig : TONE.vig;
        mMid.uniforms.hurt.value = Math.min(1, FX.hurt);
        mMid.uniforms.aspect.value = rtM.width / Math.max(1, rtM.height);
        pass(renderer, mMid, null);
      } catch (err) {
        window.__postErr = String(err && err.stack || err);
        level = "low";
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
      }
      return;
    }
    if (!init(renderer)) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    try {
      renderer.getDrawingBufferSize(size);
      if (rtScene.width !== size.x || rtScene.height !== size.y) resize(renderer);
      renderer.setRenderTarget(rtScene);
      renderer.clear();
      renderer.render(scene, camera);

      /* depth pre-pass at half resolution (no colour work), then the AO */
      let aoOk = false;
      if (FX.aoOn && FX.ao > 0) {
        const bg = scene.background, ov = scene.overrideMaterial, fog = scene.fog;
        scene.background = null; scene.overrideMaterial = depthOnly;
        /* (v80) the restore used to sit after this render: if the depth
           pass threw, overrideMaterial stayed depthOnly (colour writes
           off) and the catch's fallback render drew nothing — and with
           AO then disabled, no later frame restored it either. */
        try {
          renderer.setRenderTarget(rtD);
          renderer.clear();
          renderer.render(scene, camera);
        } finally {
          scene.background = bg; scene.overrideMaterial = ov; scene.fog = fog;
        }
        mAO.uniforms.tD.value = rtD.depthTexture;
        mAO.uniforms.cn.value = camera.near; mAO.uniforms.cf.value = camera.far;
        mAO.uniforms.res.value.set(rtD.width, rtD.height);
        mAO.uniforms.proj.value = rtD.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
        pass(renderer, mAO, rtA0);
        mAOBlur.uniforms.tD.value = rtD.depthTexture; mAOBlur.uniforms.cn.value = camera.near; mAOBlur.uniforms.cf.value = camera.far;
        mAOBlur.uniforms.tSrc.value = rtA0.texture; mAOBlur.uniforms.dir.value.set(2.0 / rtA0.width, 0); pass(renderer, mAOBlur, rtA1);
        mAOBlur.uniforms.tSrc.value = rtA1.texture; mAOBlur.uniforms.dir.value.set(0, 2.0 / rtA0.height); pass(renderer, mAOBlur, rtA0);
        aoOk = true;
      }

      mBright.uniforms.tSrc.value = rtScene.texture;
      mBright.uniforms.px.value.set(1 / rtScene.width, 1 / rtScene.height);
      pass(renderer, mBright, rtB0);

      mBlur.uniforms.tSrc.value = rtB0.texture;
      mBlur.uniforms.dir.value.set(1 / rtB0.width, 0);
      pass(renderer, mBlur, rtB1);
      mBlur.uniforms.tSrc.value = rtB1.texture;
      mBlur.uniforms.dir.value.set(0, 1 / rtB0.height);
      pass(renderer, mBlur, rtB0);

      mBlur.uniforms.tSrc.value = rtB0.texture;
      mBlur.uniforms.dir.value.set(1 / rtC0.width, 0);
      pass(renderer, mBlur, rtC0);
      mBlur.uniforms.tSrc.value = rtC0.texture;
      mBlur.uniforms.dir.value.set(0, 1 / rtC0.height);
      pass(renderer, mBlur, rtC1);
      /* v90 third, widest bloom mip (1/16): the halo around lamps and the
         sun disc now has a long tail instead of a hard two-step falloff */
      mBlur.uniforms.tSrc.value = rtC1.texture;
      mBlur.uniforms.dir.value.set(1 / rtE0.width, 0);
      pass(renderer, mBlur, rtE0);
      mBlur.uniforms.tSrc.value = rtE0.texture;
      mBlur.uniforms.dir.value.set(0, 1 / rtE0.height);
      pass(renderer, mBlur, rtE1);

      /* sun shafts from the bright pass, only while the sun is near the frame */
      let raysK = 0;
      const sd = window.__mgSunDir;
      if (FX.rays > 0 && sd) {
        const v = _sunV.set(camera.position.x + sd.x * 200, camera.position.y + sd.y * 200, camera.position.z + sd.z * 200).project(camera);
        const camF = camera.getWorldDirection(_camDir);
        const facing = camF.x * sd.x + camF.y * sd.y + camF.z * sd.z;
        if (facing > 0.15) {
          const sx = v.x * 0.5 + 0.5, sy = v.y * 0.5 + 0.5;
          const off = Math.max(0, Math.max(Math.abs(sx - 0.5), Math.abs(sy - 0.5)) - 0.5);
          raysK = FX.rays * Math.min(1, (facing - 0.15) / 0.4) * Math.max(0, 1 - off * 2.5);
          mRays.uniforms.sun.value.set(sx, sy);
        }
      }
      if (raysK > 0.01) {
        mRays.uniforms.tSrc.value = rtB0.texture; mRays.uniforms.k.value = 1;
        pass(renderer, mRays, rtG);
      }
      FX.hurt *= 0.9;
      mComp.uniforms.tAO.value = aoOk ? rtA0.texture : rtB0.texture;
      mComp.uniforms.aoK.value = aoOk ? FX.ao : 0;
      mComp.uniforms.tG.value = rtG.texture;
      mComp.uniforms.raysK.value = raysK > 0.01 ? raysK : 0;
      mComp.uniforms.hurt.value = Math.min(1, FX.hurt);
      mComp.uniforms.dbg.value = FX.dbg ? 1 : 0;
      /* the mood grade (v46): contrast, saturation and a colour cast per stage */
      mComp.uniforms.bloom.value = FX.bloom != null ? FX.bloom : TONE.bloom;
      mComp.uniforms.vig.value = FX.vig != null ? FX.vig : TONE.vig;
      mComp.uniforms.sat.value = TONE.sat;
      mComp.uniforms.con.value = TONE.con;
      mComp.uniforms.tint.value.set(TONE.tint[0], TONE.tint[1], TONE.tint[2]);
      mComp.uniforms.px.value.set(1 / rtScene.width, 1 / rtScene.height);
      mComp.uniforms.grain.value = (FX.frame = (FX.frame || 0) + 1) % 97;
      mComp.uniforms.tScene.value = rtScene.texture;
      mComp.uniforms.tB.value = rtB0.texture;
      mComp.uniforms.tC.value = rtC1.texture;
      mComp.uniforms.tE.value = rtE1.texture;
      mComp.uniforms.tD.value = rtD.depthTexture;
      mComp.uniforms.cn.value = camera.near; mComp.uniforms.cf.value = camera.far;
      /* v90 aerial fog follows the stage fog (colour is linear in the scene,
         the composite is display-ready, so convert approximately) */
      if (scene.fog && scene.fog.isFog) {
        const fc = scene.fog.color;
        mComp.uniforms.fogCol.value.set(Math.pow(fc.r, 0.4545), Math.pow(fc.g, 0.4545), Math.pow(fc.b, 0.4545));
        mComp.uniforms.fogNear.value = scene.fog.near * 1.15;
        mComp.uniforms.fogFar.value = scene.fog.far;
        mComp.uniforms.fogK.value = aoOk ? 0.05 : 0; /* v105: was 0.17 — the aerial veil washed daylight grey */
      } else mComp.uniforms.fogK.value = 0;
      mComp.uniforms.aspect.value = rtScene.width / Math.max(1, rtScene.height);
      pass(renderer, mComp, null);
    } catch (err) {
      window.__postErr = String(err && err.stack || err);
      /* (v81) drop to low for this frame but don't mark it broken: the
         user can pick high quality again and the pass re-inits. */
      level = "low";
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }
  }

  /* auto: starts at mid; if a phone can't hold ~40 fps there, drop once to low */
  let acc = 0, n = 0, slow = 0;
  function sample(dtMs) {
    if (pref !== "auto" || level !== "mid") return;
    if (!(dtMs > 0) || dtMs > 250) return;
    acc += dtMs; n++;
    if (n < 90) return;
    const avg = acc / n;
    acc = 0; n = 0;
    slow = avg > 25 ? slow + 1 : 0;
    if (slow >= 2) { level = "low"; window.__postAuto = "low@" + avg.toFixed(1); fire(); }
  }

  const subs = [];
  function fire() { subs.forEach((f) => { try { f(level, pref); } catch (e) {} }); }

  function setQuality(q) {
    pref = (q === "high" || q === "mid" || q === "low") ? q : "auto";
    try { localStorage.setItem(KEY, pref); } catch (e) {}
    /* (v81) an explicit "high"/"mid" is a retry: clear a transient failure so
       the pass can come back. (WebGL2-missing still sets broken in init.) */
    if (q === "high" || q === "mid") { broken = false; initTries = 0; midTries = 0; }
    level = pref === "low" || broken ? "low" : levelFor(pref);
    slow = 0; acc = 0; n = 0;
    fire();
  }

  window.MGPost = {
    render: render,
    resize: resize,
    sample: sample,
    setQuality: setQuality,
    onChange: (f) => subs.push(f),
    setTone: setTone,
    get tone() { return window.__tone || TONE; },
    get quality() { return level; },
    get pref() { return pref; },
    get prefs() { return PREFS.slice(); },
    get mats() { return { mBright, mBlur, mComp, mMid }; },
    fx: FX,
    hurt: (k) => { FX.hurt = Math.min(1.5, FX.hurt + (k || 1)); }
  };
})();
