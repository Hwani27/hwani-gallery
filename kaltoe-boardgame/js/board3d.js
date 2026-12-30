/* ============ Shared 3D board engine — ONE renderer shared by all instances ============ */
// Single WebGL context for every 3D board (omok, janggi). Only the active instance renders.
// three.min.js is deferred (shared/three-loader.js): it is fetched only when a board is opened.
// Safety net: if that loader is missing (stale bundle / changed script order), inject the same file
// next to this script so the board still comes up instead of failing silently.
window.loadThree = window.loadThree || (function () {
  var P = null;
  return function () {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (P) return P;
    var s = document.currentScript || [].slice.call(document.getElementsByTagName('script')).pop();
    var d = ((s && s.src) || '').replace(/[^/]*$/, '') || 'js/';
    P = new Promise(function (res, rej) {
      var el = document.createElement('script');
      el.src = d + 'three.min.js';
      el.async = true;
      el.onload = function () {
        if (!window.THREE) { P = null; rej(new Error('three.min.js loaded but THREE is missing')); return; }
        try { window.dispatchEvent(new Event('three-ready')); } catch (e) {}
        res(window.THREE);
      };
      el.onerror = function () { P = null; rej(new Error('three.min.js load failed')); };
      document.head.appendChild(el);
    });
    return P;
  };
})();
let _R=null;            // shared renderer
let _activeInst=null;   // currently visible instance
let _lostT=0;           // 컨텍스트를 잃은 뒤 되살리기까지 기다리는 타이머
// Phase 5 접근성: 설정의 '모션 줄이기' 또는 OS 설정(prefers-reduced-motion)이면 인트로·궤도·흔들림을 생략한다
function _rm(){try{return !!(window.A11y&&window.A11y.reduceMotion&&window.A11y.reduceMotion())||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function _ctxAlive(R){
  try{const g=R.getContext&&R.getContext();return !!(g&&!(g.isContextLost&&g.isContextLost()));}catch(e){return false;}
}
// 컨텍스트를 잃었는데 브라우저가 돌려주지 않을 때(한도 초과·GPU 회수) 보드를 새 컨텍스트로 다시 세운다.
// 잃은 컨텍스트의 캔버스는 화면을 흰색으로 덮은 채 영영 돌아오지 않는다.
function _reviveBoard(){
  _lostT=0;
  if(!_R)return;
  if(_ctxAlive(_R)){try{_R.domElement.style.visibility='';}catch(e){}_invalidate(3);_wakeRender();return;}
  const inst=_activeInst, R=_R;
  try{R.dispose();}catch(e){}
  try{if(R.forceContextLoss)R.forceContextLoss();}catch(e){}
  try{if(R.domElement&&R.domElement.parentNode)R.domElement.parentNode.removeChild(R.domElement);}catch(e){}
  try{if(window.GQ&&GQ.renderers)GQ.renderers=GQ.renderers.filter(r=>r!==R);}catch(e){}
  _R=null;
  if(!inst)return;
  try{
    _sharedRenderer();
    if(typeof inst.activate==='function')inst.activate(); // 새 캔버스를 같은 자리에 다시 붙이고 크기를 맞춘다
    else if(typeof inst.setActive==='function')inst.setActive(true);   // activate 를 내보내지 않는 인스턴스(원카드) 대비
    if(inst._onRestore)inst._onRestore();  // 씬의 GPU 자원은 새 렌더러가 처음 그릴 때 다시 올라간다
    _invalidate(3);_wakeRender();
  }catch(e){
    console.error('[board3d] revive failed',e);
    _lostT=setTimeout(_reviveBoard,2000);   // 컨텍스트가 모자라면 잠시 뒤 다시
  }
}
// ---- mobile light defaults -------------------------------------------------
// A phone GPU pays for every texel: the key light's shadow map starts at 1024 (desktop 2048) and
// canvas textures ask for 4x anisotropy (desktop 8x). quality.js still scales these down further.
const _MOBILE_ENV=(function(){try{
  if(window.matchMedia&&matchMedia('(pointer:coarse)').matches)return true;
  const touch=(navigator.maxTouchPoints>0)||('ontouchstart' in window);
  return touch&&Math.min(screen.width||0,screen.height||0)<900;
}catch(e){return false;}})();
const _ANISO=_MOBILE_ENV?4:8;
const _SHADOW_SIZE=_MOBILE_ENV?1024:2048;
// ---- quality-tier helpers ---------------------------------------------------
// 화질 '중간·낮음'에서는 MeshPhysicalMaterial 의 clearcoat 레이어(반사를 한 번 더 계산하는 무거운 패스)를
// 쓰지 않고 MeshStandardMaterial 로 내린다. 발열·프레임드랍에서 가장 큰 몫을 차지하는 부분이다.
function _gqLv(){try{return (window.GQ&&GQ.level)||'high';}catch(e){return 'high';}}
function _liteShader(){const l=_gqLv();return l==='mid'||l==='low';}
// 캔버스 텍스처 해상도: 모바일·저사양에서는 1024px 캔버스를 만들지 않는다 (진입 버벅임의 주범)
function _texSize(n){
  const l=_gqLv();
  let k=l==='low'?0.35:l==='mid'?0.5:1;
  if(_MOBILE_ENV)k=Math.min(k,l==='low'?0.35:0.5);
  if(k>=1)return n;
  const want=Math.max(64,n*k);
  return Math.pow(2,Math.max(5,Math.floor(Math.log2(want)+1e-6)));
}
// clearcoat 재질을 화질에 맞춰 고른다 (높음·울트라: Physical 그대로, 중간·낮음: Standard)
// 한 번 만든 셰이더는 계속 쓴다 (2026-12-23): 표시·고리·불꽃처럼 잠깐 쓰는 재질을 버릴 때 셰이더까지 지워져
// 다음 수에 또 컴파일하던 것을 막는다. 렌더러마다 64개까지만 붙잡는다.
function _keepProgs(R){try{const P=R.info.programs;if(!P||P.length===R.__pk)return;let n=0;P.forEach(p=>{if(p.__k)n++;});P.forEach(p=>{if(!p.__k&&n<64){p.__k=1;p.usedTimes++;n++;}});R.__pk=P.length;}catch(e){}}
function _pbrMat(T,o){
  const p=o||{};
  if(p.clearcoat===undefined||!_liteShader()){
    if(p.clearcoat===undefined)return new T.MeshStandardMaterial(p);
    return new T.MeshPhysicalMaterial(p);
  }
  const base={};for(const k in p){if(k==='clearcoat'||k==='clearcoatRoughness')continue;base[k]=p[k];}
  return new T.MeshStandardMaterial(base);
}
// ---- on-demand rendering: the shared loop draws only while the board actually changes ----
let _needRender=0;                                  // frames we still owe after a state change
function _invalidate(n){_needRender=Math.max(_needRender,n||2);}
function _wakeRender(){if(_R&&_R.__wake)_R.__wake();}
// Soft "photo studio" lighting baked into an environment map: gives metal and lacquer real
// reflections (a gradient dome plus a few bright softbox panels, prefiltered with PMREM).
function makeStudioEnv(renderer,o){
  o=o||{};
  const sc=new THREE.Scene();
  const cv=document.createElement('canvas');cv.width=16;cv.height=256;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,o.top||'#e9eef6');g.addColorStop(0.48,o.mid||'#7d8797');g.addColorStop(0.52,o.mid2||'#4a4440');g.addColorStop(1,o.bottom||'#1c1816');
  x.fillStyle=g;x.fillRect(0,0,16,256);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.BackSide}));
  sc.add(dome);
  const panel=(w,h,px,py,pz,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));
    m.position.set(px,py,pz);m.lookAt(0,0,0);sc.add(m);};
  panel(34,14,0,42,4,o.key||2.6);          // big overhead softbox
  panel(12,22,-38,14,14,o.side||1.6);      // left strip
  panel(12,22,36,12,-16,o.side2||1.1);     // right strip
  const pm=new THREE.PMREMGenerator(renderer);
  const rt=pm.fromScene(sc,0.035),env=rt.texture;
  env.dispose=()=>{try{rt.dispose();}catch(e){}};   // 텍스처만 지우면 렌더 타깃이 남는다
  sc.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose();}});
  pm.dispose();
  return env;
}
/* 메모리 측정(판 전환 누수 점검): window.__b3dMem() → 지금 GPU 지오메트리·텍스처 수 */
window.__b3dMem=function(){return _R?{geo:_R.info.memory.geometries,tex:_R.info.memory.textures,progs:_R.info.programs?_R.info.programs.length:0}:null;};
function _sharedRenderer(){
  if(_R)return _R;
  _R=new THREE.WebGLRenderer({antialias:true});
  _R.setPixelRatio(Math.min(devicePixelRatio,2));
  _R.shadowMap.enabled=true;_R.shadowMap.type=THREE.PCFSoftShadowMap;
  _R.domElement.style.touchAction='none';
  // 잃은 컨텍스트의 캔버스는 (특히 WebView 에서) 흰 화면으로 남는다 — 보드 캔버스가 화면 전체를 덮기 때문에
  // 그대로두면 앱이 하얗게 된다. 컨텍스트를 잃는 순간 감추고 돌아오면 다시 보여 준다.
  _R.domElement.style.background='#14100c';
  _R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();try{_R.domElement.style.visibility='hidden';}catch(err){}clearTimeout(_lostT);_lostT=setTimeout(_reviveBoard,900);},false);
  _R.domElement.addEventListener('webglcontextrestored',()=>{clearTimeout(_lostT);_lostT=0;try{_R.domElement.style.visibility='';}catch(err){}if(_activeInst&&_activeInst._onRestore)_activeInst._onRestore();},false);
  // ---- controls bound ONCE to the shared canvas; route to the active instance ----
  const el=_R.domElement;
  el.addEventListener('contextmenu',e=>e.preventDefault());
  let down=false,moved=false,lx=0,ly=0,sx=0,sy=0;
  el.addEventListener('pointerdown',e=>{if(!_activeInst)return;down=true;moved=false;lx=sx=e.clientX;ly=sy=e.clientY;el.setPointerCapture&&el.setPointerCapture(e.pointerId);});
  el.addEventListener('pointermove',e=>{if(!_activeInst)return;if(!down){if(e.pointerType!=='touch'){var over=_activeInst._hover?!!_activeInst._hover(e.clientX,e.clientY):false;try{el.style.cursor=over?'pointer':'grab';}catch(_){}}return;}if(Math.hypot(e.clientX-sx,e.clientY-sy)>6)moved=true;
    if(moved){_activeInst._dragRotate(e.clientX-lx,e.clientY-ly);try{el.style.cursor='grabbing';}catch(_){}}lx=e.clientX;ly=e.clientY;});
  const up=e=>{if(!_activeInst){down=false;return;}if(down&&!moved)_activeInst._pickAt(e.clientX,e.clientY);down=false;try{el.style.cursor='grab';}catch(_){}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>down=false);
  el.addEventListener('pointerleave',()=>{try{el.style.cursor='';}catch(_){}});
  el.addEventListener('wheel',e=>{if(!_activeInst)return;e.preventDefault();_activeInst._zoom(e.deltaY*0.01);},{passive:false});
  let pinch=null;
  const tdist=e=>{const dx=e.touches[0].clientX-e.touches[1].clientX,dy=e.touches[0].clientY-e.touches[1].clientY;return Math.hypot(dx,dy);};
  el.addEventListener('touchstart',e=>{if(!_activeInst)return;if(e.touches.length===2){pinch=tdist(e);down=false;}},{passive:true});
  el.addEventListener('touchmove',e=>{if(!_activeInst)return;if(e.touches.length===2&&pinch){const d=tdist(e);_activeInst._zoom((pinch-d)*0.03);pinch=d;}},{passive:true});
  el.addEventListener('touchend',()=>pinch=null);
  // ---- shared render loop (on demand) --------------------------------------
  // The loop itself stays light: it updates the active instance, asks it whether anything is still
  // moving, and skips renderer.render() while the board is at rest. A visible change the instance
  // did not predict shows up in its state signature and still gets one frame.
  let _rafOn=false,_rafId=0,_lastSig=-1,_idleTick=0,_gqVer=-1,_fpsLast=0;
  function _wake(){if(_rafOn)return;_rafOn=true;_lastSig=-1;_rafId=requestAnimationFrame(loop);}
  _R.__wake=_wake;
  function loop(){
    _rafId=0;
    const inst=_activeInst;
    if(!inst){_rafOn=false;return;}                       // 화면을 떠나면 rAF도 쉰다 (activate가 깨운다)
    _rafOn=true;_rafId=requestAnimationFrame(loop);
    // 배터리 절약(기본 30fps): 마지막으로 그린 뒤 1/30초가 지나기 전에는 건너뛰어요. 애니메이션은 실제 시각 기준이라 속도는 그대로예요.
    const _nowMs=performance.now();
    if(window.FPS30&&FPS30.skip(_nowMs,_fpsLast))return;
    _fpsLast=_nowMs;
    const S=(window.BOARD_GFX_STATS=window.BOARD_GFX_STATS||{ticks:0,renders:0,rests:0});S.ticks++;
    inst._tick();
    const pbr=!!inst._pbr;
    if(_R.__pbr!==pbr){_R.__pbr=pbr;_R.outputEncoding=pbr?THREE.sRGBEncoding:THREE.LinearEncoding;
      _R.toneMapping=pbr?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;_R.toneMappingExposure=pbr?(inst._exposure||1):1;}
    if(window.GQ&&GQ.ver!==_gqVer){_gqVer=GQ.ver;_invalidate(2);}     // 화질이 바뀌면 한 번은 반드시 다시 그린다
    const st=inst._frameState?inst._frameState():{live:true};
    let draw=!!st.live||_needRender>0;
    if(!draw&&st.sig!==_lastSig)draw=true;                          // 놓친 변화 → 안전하게 1프레임
    if(!draw&&st.pulse&&(++_idleTick>=6))draw=true;                 // 천천히 깜박이는 표시는 ~10fps로 충분
    if(!draw){S.rests++;return;}
    _lastSig=st.sig;if(_needRender>0)_needRender--;_idleTick=0;S.renders++;
    _R.render(inst.scene,inst.camera);_keepProgs(_R);
  }
  _wake();
  return _R;
}

function animatePlace(mesh){
  if(!mesh) return;
  mesh.scale.set(0.2,0.2,0.2);
  const start = performance.now();
  function step(now){
    const t = Math.min(1, (now - start) / 220);
    const s = 0.2 + 0.8 * (1 - Math.pow(1-t, 3));
    mesh.scale.set(s,s,s);
    if(t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ---- v1 graphics helpers (visual only) ---- */
const _keep=new WeakSet();                       // shared geometries/materials that clearPieces must not dispose
function _lin(h){return new THREE.Color(h).convertSRGBToLinear();}
function _cvTex(w,h,draw,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;t.anisotropy=_ANISO;return t;}
function _rnd(a,b){return a+Math.random()*(b-a);}
// fine straight-grain (masame) wood: colour map + matching bump map
// 같은 파라미터(size·색·반복)로 다시 만들지 않는다 — 캔버스 그리기가 진입 버벅임의 큰 부분이다.
const _woodCache=new Map();
function _woodMaps(size,base,dark,light,o){
  o=o||{};
  const S=_texSize(size),rp=o.repeat||[1,1],of=o.offset||[0,0],sc=S/size;
  const key=[S,base,dark,light,o.lines||260,o.wavy||5,o.knots||0,o.wide?1:0,rp[0],rp[1],of[0],of[1]].join('|');
  const hit=_woodCache.get(key);if(hit)return hit;
  const out=_woodBuild(S,base,dark,light,o,sc);
  out.map.repeat.set(rp[0],rp[1]);out.bump.repeat.set(rp[0],rp[1]);out.rough.repeat.set(rp[0],rp[1]);
  out.map.offset.set(of[0],of[1]);out.bump.offset.set(of[0],of[1]);out.rough.offset.set(of[0],of[1]);
  if(_woodCache.size>48)_woodCache.clear();
  _woodCache.set(key,out);return out;
}
// sc: 낮은 해상도로 만들 때 결(lines·흔들림·굵기)을 같은 비율로 줄여, 같은 그림을 작게 그린 것처럼 보이게 한다
function _woodBuild(size,base,dark,light,o,sc){
  o=o||{};const lines=[];const n=Math.max(24,Math.round((o.lines||260)*(sc||1)));
  const K=sc||1;
  for(let i=0;i<n;i++)lines.push({y:Math.random()*size,w:_rnd(.4,o.wide?3.2:2)*K,a:_rnd(.05,.22),dark:Math.random()<.62,f:_rnd(.002,.012)/K,p:Math.random()*9,amp:_rnd(1,o.wavy||5)*K});
  // 가는 보조 결: 굵은 결 사이를 채우는 실결
  const fine=[];const nf=Math.round(n*1.6);
  for(let i=0;i<nf;i++)fine.push({y:Math.random()*size,w:_rnd(.3,.7)*K,a:_rnd(.03,.09),dark:Math.random()<.7,f:_rnd(.004,.016)/K,p:Math.random()*9,amp:_rnd(.5,2.5)*K});
  const knots=[];for(let i=0;i<(o.knots||0);i++)knots.push([Math.random()*size,Math.random()*size,_rnd(8,26)*K]);
  // 넓은 무늬 띠와 기공(결 방향 짧은 대시)은 색·범프·러프니스가 같은 좌표를 공유한다
  const bands=[];for(let i=0;i<14;i++)bands.push({y:Math.random()*size,h:_rnd(10,50)*K,dark:Math.random()<.5,a:_rnd(.12,.3)});
  const pores=[];const np=Math.max(120,Math.round(1100*K*K));
  for(let i=0;i<np;i++)pores.push({x:Math.random()*size,y:Math.random()*size,len:_rnd(6,42)*K,w:_rnd(.5,1.3)*K,a:_rnd(.05,.16),dark:Math.random()<.72});
  const speck=[];const ns=Math.max(200,Math.round(1600*K*K));
  for(let i=0;i<ns;i++)speck.push({x:Math.random()*size,y:Math.random()*size,w:_rnd(1,6)*K,dark:Math.random()<.5});
  const grain=(g,L,style,alpha)=>{g.strokeStyle=style;g.globalAlpha=alpha;g.lineWidth=L.w;g.beginPath();
    for(let x=0;x<=size;x+=8){const yy=L.y+Math.sin(x*L.f+L.p)*L.amp;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();};
  const paint=(g,bump)=>{
    if(bump){g.fillStyle='#808080';g.fillRect(0,0,size,size);}
    else{const bg=g.createLinearGradient(0,0,0,size);bg.addColorStop(0,base);bg.addColorStop(.5,light);bg.addColorStop(1,base);g.fillStyle=bg;g.fillRect(0,0,size,size);}
    bands.forEach(b=>{const gr=g.createLinearGradient(0,b.y-b.h,0,b.y+b.h);
      gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,bump?'rgba(0,0,0,.08)':(b.dark?dark:light));gr.addColorStop(1,'rgba(0,0,0,0)');
      g.globalAlpha=bump?1:b.a;g.fillStyle=gr;g.fillRect(0,b.y-b.h,size,b.h*2);});
    g.globalAlpha=1;
    fine.forEach(L=>grain(g,L,bump?(L.dark?'rgba(0,0,0,.18)':'rgba(255,255,255,.12)'):(L.dark?dark:light),bump?1:L.a));
    lines.forEach(L=>grain(g,L,bump?(L.dark?'rgba(0,0,0,'+(L.a*1.6)+')':'rgba(255,255,255,'+(L.a)+')'):(L.dark?dark:light),bump?1:L.a));
    // 기공: 결을 따라 짧게 끊긴 어두운 대시 — 가까이서 목재로 읽히는 디테일
    pores.forEach(q=>{g.strokeStyle=bump?'rgba(0,0,0,.5)':(q.dark?dark:light);g.globalAlpha=bump?q.a*2.2:q.a;
      g.lineWidth=q.w;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+q.len,q.y+Math.sin(q.x*.01)*1.2*K);g.stroke();});
    g.globalAlpha=1;
    knots.forEach(([kx,ky,kr])=>{for(let k=6;k>0;k--){g.strokeStyle=bump?'rgba(0,0,0,.3)':dark;g.globalAlpha=bump?1:.18;g.lineWidth=Math.max(.6,1.4*K);
      g.beginPath();g.ellipse(kx,ky,kr*k/6*2.2,kr*k/6*.6,0,0,7);g.stroke();}
      g.fillStyle=bump?'rgba(0,0,0,.55)':dark;g.globalAlpha=bump?1:.35;
      g.beginPath();g.ellipse(kx,ky,kr*.22,kr*.1,0,0,7);g.fill();});
    g.globalAlpha=1;
    if(!bump)speck.forEach(q=>{g.fillStyle=q.dark?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';g.fillRect(q.x,q.y,q.w,Math.max(1,K));});
  };
  const map=_cvTex(size,size,g=>paint(g,false));const bump=_cvTex(size,size,g=>paint(g,true),false);
  // 러프니스: 결·기공은 거칠게(밝게), 무늬 띠는 매끈하게 — 빛이 결을 따라 다르게 반사된다
  const rough=_cvTex(size,size,g=>{
    g.fillStyle='#8c8c8c';g.fillRect(0,0,size,size);
    bands.forEach(b=>{const gr=g.createLinearGradient(0,b.y-b.h,0,b.y+b.h);
      gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(40,40,40,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;g.fillRect(0,b.y-b.h,size,b.h*2);});
    lines.forEach(L=>grain(g,L,'rgba(235,235,235,.5)',L.a*1.8));
    pores.forEach(q=>{g.strokeStyle='rgba(240,240,240,.55)';g.globalAlpha=q.a*2.4;g.lineWidth=q.w;
      g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+q.len,q.y);g.stroke();});
    g.globalAlpha=1;
  },false);
  map.wrapS=map.wrapT=bump.wrapS=bump.wrapT=rough.wrapS=rough.wrapT=THREE.RepeatWrapping;
  return {map,bump,rough};
}
function _ringTex(){ if(_ringTex.t)return _ringTex.t;
  return _ringTex.t=_cvTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.58,'rgba(255,255,255,0.05)');gr.addColorStop(.74,'rgba(255,255,255,1)');
    gr.addColorStop(.8,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});}
function _discTex(){ if(_discTex.t)return _discTex.t;
  return _discTex.t=_cvTex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});}
// 접촉 그림자(AO) 링 — 돌·장기알이 판에 닿는 자리에 깔리는 부드러운 검은 원반
function _aoTex(){ if(_aoTex.t)return _aoTex.t;
  return _aoTex.t=_cvTex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(.52,'rgba(0,0,0,.44)');gr.addColorStop(.78,'rgba(0,0,0,.2)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);},false);}
function _aoGeo(){ if(_aoGeo.g)return _aoGeo.g;
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);_keep.add(g);return _aoGeo.g=g;}
function _aoMaterial(){ if(_aoMaterial.m)return _aoMaterial.m;
  const m=new THREE.MeshBasicMaterial({map:_aoTex(),transparent:true,depthWrite:false,opacity:0.95});
  m.userData._lin=1;_keep.add(m);return _aoMaterial.m=m;}
function _vignetteBg(c0,c1){return _cvTex(512,512,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*.42,w*.05,w/2,h/2,w*.75);
  gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(0,0,w,h);});}

// PC·태블릿 큰 가로 화면(16:9 등)에서는 보드가 화면 밖으로 잘리지 않게 카메라를 조금 물러선다 (2026-12-20)
let _deskWide=false;
const _deskMQ=(typeof matchMedia==='function')?matchMedia('(min-width:900px) and (min-height:560px) and (orientation:landscape)'):null;
function _syncDeskWide(){_deskWide=!!(_deskMQ&&_deskMQ.matches);}
_syncDeskWide();
try{ if(_deskMQ){ if(_deskMQ.addEventListener)_deskMQ.addEventListener('change',_syncDeskWide); else if(_deskMQ.addListener)_deskMQ.addListener(_syncDeskWide); } }catch(e){}
function makeBoard3D(opts){
  const mount=document.getElementById(opts.mountId);
  const COLS=opts.cols, ROWS=opts.rows;
  const OFFC=(COLS-1)/2, OFFR=(ROWS-1)/2;
  let scene,camera,raycaster,mouse,boardGroup,pieceGroup,markGroup,fxGroup,hoverMesh,instGroup,aoGroup;
  const FOV=42;
  const BOARD_SPAN=Math.max(COLS,ROWS)+1.2;
  // slightly wider framing than v0 so the whole board + a sliver of table reads as one composition
  const CAMRAD=((BOARD_SPAN*0.5)/Math.tan((FOV*Math.PI/180)/2)*0.62 + Math.max(COLS,ROWS)*0.18)*1.42*(opts.camClose?0.72:1);
  let cam={theta:0,phi:0.9,rad:CAMRAD,tgt:new THREE.Vector3(0,0,0)};
  const DEF={theta:0,phi:0.9,rad:CAMRAD};
  let pickPlane, inited=false;
  const TOPY=0.06;                                  // playing surface height
  const anims=[], parts=[];
  let introT0=0, celebT0=-1e9, shakeAmp=0;
  let prevPieces=new Map(), curPieces=null, drawCount=0;

  function toXZ(r,c){return {x:(c-OFFC), z:(r-OFFR)};}
  function disposeObj(o){
    if(o.geometry&&o.geometry.dispose&&!_keep.has(o.geometry))o.geometry.dispose();
    if(o.material){const m=o.material;(Array.isArray(m)?m:[m]).forEach(mm=>{if(!mm||_keep.has(mm))return;if(mm.map&&mm.map.dispose&&!_keep.has(mm.map))mm.map.dispose();if(mm.dispose)mm.dispose();});}
    if(o.children&&o.children.length)o.children.slice().forEach(disposeObj);
  }
  function disposeChildren(grp){while(grp.children.length){const c=grp.children[0];grp.remove(c);disposeObj(c);}}
  function init(){
    if(inited)return;inited=true;
    _sharedRenderer();
    scene=new THREE.Scene();
    scene.background=_vignetteBg('#3b2f25','#0a0807');
    const span=Math.max(COLS,ROWS);
    scene.fog=new THREE.Fog(_lin(0x0c0a08), span*1.9, span*4.2);
    scene.environment=makeStudioEnv(_R,{top:'#5e554b',mid:'#2e2823',mid2:'#171310',bottom:'#070605',key:1.7,side:.9,side2:.6});
    const w=mount.clientWidth||600,h=mount.clientHeight||500;
    camera=new THREE.PerspectiveCamera(42,w/h,0.1,200);
    // lighting: warm key (shadows), cool fill, cool rim from behind, soft sky/ground bounce
    scene.add(new THREE.HemisphereLight(0xfff0dc,0x2a1d14,0.25));
    const key=new THREE.DirectionalLight(0xffe0bc,1.45);key.position.set(5.5,15,7);key.castShadow=true;
    key.shadow.mapSize.set(_SHADOW_SIZE,_SHADOW_SIZE);     // 모바일: 1024로 시작 (quality.js가 더 낮춘다)
    const sh=span*0.5+1.2;key.shadow.camera.left=-sh;key.shadow.camera.right=sh;key.shadow.camera.top=sh;key.shadow.camera.bottom=-sh;
    key.shadow.camera.near=2;key.shadow.camera.far=40;key.shadow.bias=-0.0004;key.shadow.normalBias=0.015;key.shadow.radius=4;
    scene.add(key);
    const fill=new THREE.DirectionalLight(0x9db8ff,.55);fill.position.set(-8,6,-4);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xcfe0ff,.85);rim.position.set(-2,5,-12);scene.add(rim);
    // 책상 스탠드처럼 판 가운데에 따뜻한 빛 웅덩이를 하나 더 (그림자 없음, 화질 '낮음'에서는 생략)
    if(_gqLv()!=='low'){const lamp=new THREE.SpotLight(0xffd7a6,.75,span*4,0.62,0.95,1.2);lamp.position.set(span*0.15,span*1.5,span*0.75);
      lamp.target.position.set(0,0,0);scene.add(lamp);scene.add(lamp.target);}
    // table: walnut with a soft light pool baked in (fades to black at the edges)
    const T=span*4.2;
    const tw=_woodMaps(1024,'#3a2416','rgba(20,10,4,1)','rgba(120,78,44,1)',{lines:340,wavy:9,knots:2,wide:true,repeat:[3,3]});
    const table=new THREE.Mesh(new THREE.PlaneGeometry(T,T),new THREE.MeshStandardMaterial({color:0xffffff,map:tw.map,bumpMap:tw.bump,bumpScale:0.028,roughnessMap:tw.rough,roughness:1,metalness:0,envMapIntensity:.5}));
    table.material.userData._lin=1;
    table.rotation.x=-Math.PI/2;table.position.y=-0.6;table.receiveShadow=true;scene.add(table);
    const pool=new THREE.Mesh(new THREE.PlaneGeometry(T,T),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,
      map:_cvTex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,w*.08,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.55,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,.96)');g.fillStyle=gr;g.fillRect(0,0,w,h);})}));
    pool.material.userData._lin=1;pool.rotation.x=-Math.PI/2;pool.position.y=-0.595;scene.add(pool);
    // contact occlusion under the board
    const ao=new THREE.Mesh(new THREE.PlaneGeometry(COLS+3.4,ROWS+3.4),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x000000,
      map:_cvTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,w*.25,w/2,h/2,w*.5);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);},false)}));
    ao.material.userData._lin=1;ao.rotation.x=-Math.PI/2;ao.position.y=-0.59;scene.add(ao);
    boardGroup=new THREE.Group();scene.add(boardGroup);
    pieceGroup=new THREE.Group();scene.add(pieceGroup);
    instGroup=new THREE.Group();scene.add(instGroup);      // 돌처럼 같은 재질을 쓰는 정적 조각 (InstancedMesh)
    aoGroup=new THREE.Group();scene.add(aoGroup);          // 돌·장기알 아래 접촉 그림자
    markGroup=new THREE.Group();scene.add(markGroup);
    fxGroup=new THREE.Group();scene.add(fxGroup);
    buildBoard();
    hoverMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:_discTex(),color:_lin(0xfff2cf),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    hoverMesh.material.userData._lin=1;hoverMesh.rotation.x=-Math.PI/2;hoverMesh.position.y=TOPY+0.012;hoverMesh.scale.set(.9,.9,.9);scene.add(hoverMesh);
    raycaster=new THREE.Raycaster();mouse=new THREE.Vector2();
    pickPlane=new THREE.Mesh(new THREE.PlaneGeometry(COLS*3,ROWS*3),new THREE.MeshBasicMaterial({visible:false}));
    pickPlane.rotation.x=-Math.PI/2;scene.add(pickPlane);
    window.addEventListener('resize',onResize);
  }
  function makeGrainTexture(baseHex,vein1,vein2,size=512){   // kept for API compatibility
    return _woodMaps(size,baseHex,vein1,vein2).map;
  }
  function roundedRect(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
  function buildBoard(){
    const baseW=COLS+1.0, baseH=ROWS+1.0;
    const TH=window.BOARD_THEME||null;   // unlockable themes (progress.js)
    const pal=(TH&&TH.wood)||opts.wood||{base:'#c99a52',dark:'rgba(120,70,20,1)',light:'rgba(246,214,150,1)'};
    const fw=opts.frameWood||pal;   // 오델로: 천은 테마 색, 테두리는 호두나무(다른 판과 같은 나무 결·빛 반사)
    const wm=_woodMaps(1024,fw.base,fw.dark,fw.light,{lines:300,wavy:2.2,repeat:[1/baseW,1/baseH],offset:[.5,.5]});
    // one solid, bevelled slab (like a real goban / janggi-pan): top face UVs map straight onto the wood
    const depth=0.62, bev=0.05;
    const geo=new THREE.ExtrudeGeometry(roundedRect(baseW-bev*2,baseH-bev*2,0.12),{depth:depth-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:6});
    geo.rotateX(-Math.PI/2);geo.translate(0,TOPY-depth+bev,0);
    const slabMat=_pbrMat(THREE,{color:0xffffff,map:wm.map,bumpMap:wm.bump,bumpScale:0.016,roughnessMap:wm.rough,roughness:.74,metalness:0,clearcoat:.32,clearcoatRoughness:.38,envMapIntensity:.75});
    slabMat.userData._lin=1;
    const slab=new THREE.Mesh(geo,slabMat);slab.castShadow=true;slab.receiveShadow=true;boardGroup.add(slab);
    // dark lacquered skirt + feet so the board reads as a heavy object
    const skirt=new THREE.Mesh(new THREE.BoxGeometry(baseW-0.3,0.08,baseH-0.3),new THREE.MeshStandardMaterial({color:_lin(0x1c120b),roughness:.6}));
    skirt.material.userData._lin=1;skirt.position.y=TOPY-depth-0.02;boardGroup.add(skirt);
    if(opts.squareStyle==='checker'){
      for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
        if((r+c)%2){const {x,z}=toXZ(r,c);
          const sq=new THREE.Mesh(new THREE.BoxGeometry(1,0.02,1),new THREE.MeshStandardMaterial({color:0x9a6a3a,roughness:.7}));
          sq.position.set(x,0.07,z);sq.receiveShadow=true;boardGroup.add(sq);}}
    } else if(opts.squareStyle==='cells'){
      // 오델로 판 (2026-12-23): 돌은 칸 가운데에 놓이므로 선을 칸 경계에 긋는다(줄 수 = 칸 수 + 1).
      // 바탕은 짧은 섬유를 흩뿌린 펠트 천이라 나무판처럼 번쩍이지 않는다. 색은 고른 테마를 따른다.
      const PX=Math.min(110,Math.floor(2048/Math.max(COLS,ROWS))),pad=0.09,W=COLS+pad*2,H=ROWS+pad*2,ink=opts.inkColor||'#1b130b';
      const fib=(g,w,h,n,dk,lt)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,a=Math.random()*6.28,l=_rnd(3,10);g.strokeStyle=i%2?dk:lt;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}};
      const cloth=_cvTex(Math.ceil(W*PX),Math.ceil(H*PX),(g,w,h)=>{
        g.fillStyle=pal.base;g.fillRect(0,0,w,h);g.lineWidth=1;fib(g,w,h,_matFlat()?5000:14000,'rgba(0,0,0,.11)','rgba(255,255,255,.075)');
        const o=pad*PX;g.strokeStyle=ink;g.lineCap='square';g.lineWidth=Math.max(2,PX*0.04);
        for(let r=0;r<=ROWS;r++){g.beginPath();g.moveTo(o,o+r*PX);g.lineTo(o+COLS*PX,o+r*PX);g.stroke();}
        for(let c=0;c<=COLS;c++){g.beginPath();g.moveTo(o+c*PX,o);g.lineTo(o+c*PX,o+ROWS*PX);g.stroke();}
        g.lineWidth=Math.max(3,PX*0.08);g.strokeRect(o,o,COLS*PX,ROWS*PX);
      });
      const dec=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:cloth,roughness:1,metalness:0,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-2}));
      dec.material.userData._lin=1;dec.rotation.x=-Math.PI/2;dec.position.y=TOPY+0.002;dec.receiveShadow=true;boardGroup.add(dec);
    } else {
      // ink grid painted on a decal (crisp at any zoom, slightly glossy like real lacquered ink)
      const PX=Math.min(110,Math.floor(2048/Math.max(COLS,ROWS)));
      const W=(COLS-1)+0.6, H=(ROWS-1)+0.6;
      const ink=opts.inkColor||'#1b130b';
      const grid=_cvTex(Math.ceil(W*PX),Math.ceil(H*PX),(g,w,h)=>{
        g.clearRect(0,0,w,h);g.strokeStyle=ink;g.lineCap='square';
        const o=0.3*PX;g.lineWidth=Math.max(2,PX*0.035);
        for(let r=0;r<ROWS;r++){g.beginPath();g.moveTo(o,o+r*PX);g.lineTo(o+(COLS-1)*PX,o+r*PX);g.stroke();}
        for(let c=0;c<COLS;c++){g.beginPath();g.moveTo(o+c*PX,o);g.lineTo(o+c*PX,o+(ROWS-1)*PX);g.stroke();}
        g.lineWidth=Math.max(3,PX*0.06);g.strokeRect(o,o,(COLS-1)*PX,(ROWS-1)*PX);
      });
      const dec=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:grid,transparent:true,roughness:.35,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}));
      dec.material.userData._lin=1;dec.rotation.x=-Math.PI/2;dec.position.y=TOPY+0.002;dec.receiveShadow=true;boardGroup.add(dec);
    }
    if(opts.decorate)opts.decorate(boardGroup, toXZ, THREE);
  }
  function onResize(){if(_activeInst!==api||!_R)return;const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();_R.setSize(w,h);_invalidate(2);}

  function _dragRotate(dxp,dyp){ if(view2D)return; cam.theta-=dxp*0.008; cam.phi=Math.max(0.25,Math.min(1.4,cam.phi-dyp*0.006)); _invalidate(2); }
  function _pickAt(clientX,clientY){ pick(clientX,clientY); }
  function cellAt(clientX,clientY){
    const rect=_R.domElement.getBoundingClientRect();
    mouse.x=((clientX-rect.left)/rect.width)*2-1;mouse.y=-((clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(mouse,camera);
    const hit=raycaster.intersectObject(pickPlane);
    if(!hit.length)return null;
    const p=hit[0].point;
    const c=Math.round(p.x+OFFC), r=Math.round(p.z+OFFR);
    return (r>=0&&r<ROWS&&c>=0&&c<COLS)?[r,c]:null;
  }
  function pick(clientX,clientY){const rc=cellAt(clientX,clientY);if(rc)opts.onPick(rc[0],rc[1]);}
  function _hover(clientX,clientY){ if(!hoverMesh)return false;const rc=cellAt(clientX,clientY);
    if(!rc){hoverMesh.userData.on=0;_invalidate(2);return false;}const {x,z}=toXZ(rc[0],rc[1]);hoverMesh.position.x=x;hoverMesh.position.z=z;hoverMesh.userData.on=1;_invalidate(2);return true;}
  function zoom(d){cam.rad=Math.max(CAMRAD*0.55,Math.min(CAMRAD*2.0,cam.rad+d));}
  function resetView(){cam.theta=DEF.theta;cam.phi=DEF.phi;cam.rad=DEF.rad;view2D=false;}
  let view2D=false, smPhi, smTheta;
  let flip180=false;   // 테이블탑 2인 대전: 반대편에 앉은 사람 쪽으로 판을 180° 돌려 보여 준다 (카메라만 돌리므로 픽킹·시점 맞춤은 그대로)
  function setFlip(v){flip180=!!v;_invalidate(3);}
  function toggle2D(){view2D=!view2D;return view2D;}
  const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
  let smRad, smFlip=0;
  // (세로 화면의 좌우는 돌을 크게 보이려고 판 테두리는 조금 넘치게 두되, 맨 가장자리 줄의 돌은 다 보이게 한다)
  // 가로 화면(태블릿·휴대폰 눕히기·PC)에서 판의 네 모서리가 모두 들어오는 가장 가까운 거리.
  // 예전에는 비율만 보고 거리를 정해 아랫줄 한두 줄이 화면 밖으로 나갔다.
  function _cornerRad(asp,phi){const T=Math.tan(FOV*Math.PI/360),c=Math.cos(phi),s=Math.sin(phi),hx=COLS/2+.5,hz=ROWS/2+.5,tz=-ROWS*0.06;let R=0;
    for(const z of [-hz,hz]){const dz=z-tz,k=dz*s,yv=-dz*c;R=Math.max(R,(asp>=1.25?hx/.98:hx-.5)/(T*asp)+(asp>=1.25?k:k-.5*s*Math.sign(z)),Math.abs(yv)/(T*(yv>0?.88:.95))+k);}
    return R;}
  function updateCam(now){
    const tgtPhi = view2D?0.0001:cam.phi, tgtTheta = view2D?0:cam.theta;
    smFlip+=((flip180?1:0)-smFlip)*0.15; if(Math.abs((flip180?1:0)-smFlip)<0.0008)smFlip=flip180?1:0;
    smPhi = smPhi===undefined?cam.phi:smPhi+(tgtPhi-smPhi)*0.15;
    smTheta = smTheta===undefined?cam.theta:smTheta+(tgtTheta-smTheta)*0.15;
    const _asp=camera.aspect;
    let _fit=_asp>=1.25?(_deskWide?(opts.camClose?Math.max(1,Math.min(1.9,2.9/_asp)):Math.max(1,Math.min(1.5,2/_asp))):1):Math.min(2.3,Math.pow(1.25/_asp,0.8));
    // opts.fitWhole: 세로 화면에서도 판 전체(모서리까지)가 화면 안에 들어오게 기본 거리를 넓힌다 (오셀로처럼 모서리가 중요한 판)
    if(opts.fitWhole&&_asp<1.25){const _need=(Math.max(COLS,ROWS)*0.5+0.95)/(CAMRAD*Math.tan(FOV*Math.PI/360)*_asp);_fit=Math.max(_fit,Math.min(4.6,_need));}
    _fit=Math.max(_fit,_cornerRad(_asp,cam.phi-(_fit-1)*(opts.fitWhole?0.22:0.16))/CAMRAD);
    let phi=Math.max(0.0001,smPhi-(_fit-1)*(opts.fitWhole?0.22:0.16)), theta=smTheta+Math.PI*smFlip, rad=cam.rad*_fit;
    if(scene.fog&&scene.fog.__fit!==_fit){scene.fog.__fit=_fit;const _sp=Math.max(COLS,ROWS);scene.fog.near=_sp*1.9*_fit;scene.fog.far=_sp*4.2*_fit;}
    // cinematic intro sweep: swing in from a low, wide angle (모션 줄이기면 바로 제자리)
    const k=_rm()?1:ease((now-introT0)/1700);
    if(k<1&&!view2D){theta+=(1-k)*1.25;phi=Math.min(1.38,phi+(1-k)*0.4);rad*=1+(1-k)*0.45;}
    // celebration: slow orbit
    const ct=_rm()?-1:(now-celebT0)/1000;
    if(ct>=0&&ct<6&&!view2D){const a=Math.sin(Math.min(1,ct/1.2)*Math.PI/2)*(ct>4.8?Math.max(0,(6-ct)/1.2):1);theta+=a*Math.sin(ct*0.55)*0.5;rad*=1-a*0.08;}
    // 2D: fit the whole board under the HUD (top ~20% of the screen)
    const _H2=(ROWS+1.6)/0.8, _need=Math.max(_H2,(COLS+1.6)/Math.max(.3,camera.aspect))/2/Math.tan(FOV*Math.PI/360);
    const _tr=view2D?_need*(cam.rad/CAMRAD):rad; smRad=smRad===undefined?_tr:smRad+(_tr-smRad)*0.15; if(view2D)rad=smRad; else if(Math.abs(smRad-rad)>0.01){rad=smRad;}
    const framing = (view2D? _H2*0.1 : ROWS*0.06)*(1-2*smFlip);
    // 화면 위 안내를 피하려고 판을 시야 앞쪽(카메라 반대 방향)으로 살짝 밀어 둔다 — 180° 회전해도 같은 쪽으로 밀린다
    let tx=cam.tgt.x-framing*Math.sin(theta), ty=cam.tgt.y, tz=cam.tgt.z-framing*Math.cos(theta);
    if(shakeAmp>0.0005){if(!_rm()){tx+=(Math.random()-.5)*shakeAmp;ty+=(Math.random()-.5)*shakeAmp*.6;tz+=(Math.random()-.5)*shakeAmp;}shakeAmp*=0.86;}
    camera.position.set(tx+rad*Math.sin(phi)*Math.sin(theta),ty+rad*Math.cos(phi),tz+rad*Math.sin(phi)*Math.cos(theta));
    camera.up.set(0,1,0);camera.lookAt(tx,ty,tz);if(smFlip)camera.rotateZ(-Math.PI*smFlip);
  }
  // linearise legacy sRGB-authored colours once per material (game code authors colours as sRGB hex)
  function linearize(root){root.traverse(o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(mm=>{
    if(mm.userData._lin)return;mm.userData._lin=1;
    if(mm.color)mm.color.convertSRGBToLinear();if(mm.emissive)mm.emissive.convertSRGBToLinear();
    if(mm.map&&mm.map.encoding!==THREE.sRGBEncoding){mm.map.encoding=THREE.sRGBEncoding;mm.map.needsUpdate=true;mm.needsUpdate=true;}
    if(mm.isMeshBasicMaterial)mm.toneMapped=false;});});}
  // ---------- juice: animations & particles ----------
  function tickAnims(now){
    for(let i=anims.length-1;i>=0;i--){const a=anims[i];const o=a.obj;const t=(now-a.t0)/a.dur;
      if(t<0){o.visible=false;continue;}o.visible=true;
      if(t>=1){o.position.set(a.x,a.y,a.z);o.scale.set(1,1,1);anims.splice(i,1);if(a.done)a.done();continue;}
      if(a.type==='arc'){const e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;      // easeInOutQuad
        o.position.set(a.fx+(a.x-a.fx)*e,a.y+Math.sin(Math.PI*e)*a.h,a.fz+(a.z-a.fz)*e);
        const sq=t>.82?Math.sin((t-.82)/.18*Math.PI)*0.18:0;o.scale.set(1+sq*.6,1-sq,1+sq*.6);
        if(!a.hit&&t>.86){a.hit=1;if(a.land)a.land();}
      } else { // drop with bounce + squash
        const fall=.62;
        if(t<fall){const e=t/fall;o.position.set(a.x,a.y+(1-e*e)*a.h,a.z);o.scale.set(.96,1.06,.96);}
        else{if(!a.hit){a.hit=1;if(a.land)a.land();}const u=(t-fall)/(1-fall);
          const b=Math.abs(Math.sin(u*Math.PI*1.6))*Math.pow(1-u,2)*0.14;const sq=Math.sin(Math.min(1,u*3)*Math.PI)*0.2*(1-u);
          o.position.set(a.x,a.y+b,a.z);o.scale.set(1+sq*.55,1-sq,1+sq*.55);}
      }
    }
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];const t=(now-p.t0)/p.dur;
      if(t>=1){fxGroup.remove(p.m);if(p.m.material&&!_keep.has(p.m.material))p.m.material.dispose();parts.splice(i,1);continue;}
      if(p.type==='ring'){const s=p.s0+(p.s1-p.s0)*ease(t);p.m.scale.set(s,s,s);p.m.material.opacity=p.a*(1-t);}
      else{p.vy-=0.0009*16;p.m.position.x+=p.vx;p.m.position.y=Math.max(TOPY+0.01,p.m.position.y+p.vy);p.m.position.z+=p.vz;
        p.m.rotation.x+=p.rx;p.m.rotation.z+=p.rz;if(p.m.position.y<=TOPY+0.011){p.vx*=.8;p.vz*=.8;p.vy*=-0.3;}
        p.m.material.opacity=Math.min(1,(1-t)*1.6);if(p.ghost){const s=1+t*.5;p.m.scale.set(s,1-t*.9,s);}}
    }
  }
  let _shardGeo=null,_dustGeo=null,_ringGeo=null;
  // 입자 상한(오델로 여러 줄 뒤집기·연쇄 연출): 떠 있는 입자가 PART_CAP 을 넘으면 새 입자 수를 줄이거나 건너뛴다.
  const PART_CAP=180;
  function room(n){const left=PART_CAP-parts.length;if(left<=0){window.__b3dPartsDropped=(window.__b3dPartsDropped||0)+n;return 0;}if(left<n)window.__b3dPartsDropped=(window.__b3dPartsDropped||0)+(n-left);return Math.min(n,left);}
  function ringFx(x,z,color,s0,s1,dur,a){if(parts.length>=PART_CAP+20)return;if(!_ringGeo){_ringGeo=new THREE.PlaneGeometry(1,1);_keep.add(_ringGeo);}const m=new THREE.Mesh(_ringGeo,new THREE.MeshBasicMaterial({map:_ringTex(),color:_lin(color),transparent:true,opacity:a,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    m.material.userData._lin=1;m.rotation.x=-Math.PI/2;m.position.set(x,TOPY+0.015,z);fxGroup.add(m);parts.push({m,type:'ring',t0:performance.now(),dur,s0,s1,a});}
  function dust(x,z,color){
    ringFx(x,z,color||0xfff1d6,0.5,1.7,520,0.55);
    if(!_dustGeo){_dustGeo=new THREE.IcosahedronGeometry(0.03,0);_keep.add(_dustGeo);}
    for(let i=0,_n=room(window.GQ?GQ.n(7):7);i<_n;i++){const a=Math.random()*Math.PI*2;
      const m=new THREE.Mesh(_dustGeo,new THREE.MeshBasicMaterial({color:_lin(0xf6e7cc),transparent:true,opacity:.8,depthWrite:false,toneMapped:false}));
      m.material.userData._lin=1;m.position.set(x+Math.cos(a)*.35,TOPY+0.04,z+Math.sin(a)*.35);fxGroup.add(m);
      parts.push({m,t0:performance.now(),dur:600,vx:Math.cos(a)*.012,vy:.012,vz:Math.sin(a)*.012,rx:.1,rz:.1});}
  }
  function shatter(x,z,color,ghostObj,soft){
    if(!_shardGeo){_shardGeo=new THREE.TetrahedronGeometry(0.07,0);_keep.add(_shardGeo);}
    const now=performance.now();
    if(!_dustGeo){_dustGeo=new THREE.IcosahedronGeometry(0.03,0);_keep.add(_dustGeo);}
    if(!soft)for(let i=0,_n=room(window.GQ?GQ.n(16):16);i<_n;i++){const a=Math.random()*Math.PI*2,sp=_rnd(.02,.05);
      const m=new THREE.Mesh(_shardGeo,new THREE.MeshStandardMaterial({color:_lin(color),roughness:.4,metalness:.1,transparent:true}));
      m.material.userData._lin=1;m.castShadow=true;m.position.set(x,TOPY+0.2,z);const s=_rnd(.6,1.4);m.scale.set(s,s,s);fxGroup.add(m);
      parts.push({m,t0:now,dur:_rnd(800,1200),vx:Math.cos(a)*sp,vy:_rnd(.03,.07),vz:Math.sin(a)*sp,rx:_rnd(-.3,.3),rz:_rnd(-.3,.3)});}
    ringFx(x,z,soft?0xdfe8ff:0xffc070,0.4,soft?1.6:2.4,600,soft?.5:.9);
    if(!soft)for(let i=0,_n=room(window.GQ?GQ.n(10):10);i<_n;i++){const a=Math.random()*Math.PI*2;   // sparks
      const m=new THREE.Mesh(_dustGeo,new THREE.MeshBasicMaterial({color:_lin(0xffd38a).multiplyScalar(2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
      m.material.userData._lin=1;m.position.set(x,TOPY+0.25,z);fxGroup.add(m);
      parts.push({m,t0:now,dur:500,vx:Math.cos(a)*.05,vy:_rnd(.03,.08),vz:Math.sin(a)*.05,rx:0,rz:0});}
    if(ghostObj){const gw=new THREE.Group();gw.add(ghostObj);ghostObj.position.set(0,0,0);ghostObj=gw;ghostObj.traverse(o=>{if(o.material){const mm=(Array.isArray(o.material)?o.material:[o.material]).map(q=>{const c=q.clone();c.transparent=true;c.depthWrite=false;c.userData._lin=1;return c;});o.material=Array.isArray(o.material)?mm:mm[0];}});
      ghostObj.position.set(x,TOPY,z);fxGroup.add(ghostObj);
      const p={m:ghostObj,t0:now,dur:520,vx:0,vy:.02,vz:0,rx:0,rz:0,ghost:1};
      p.m.material={opacity:1,dispose(){} };parts.push(p);
      // fade every sub-material together
      const subs=[];ghostObj.traverse(o=>{if(o.material&&o.material.isMaterial)subs.push(o.material);});
      const t0=now;(function fade(){const t=(performance.now()-t0)/520;subs.forEach(s=>s.opacity=Math.max(0,1-t));if(t<1)requestAnimationFrame(fade);else subs.forEach(s=>s.dispose());})();
    }
    shake(soft?0.03:0.16);
  }
  function shake(a){shakeAmp=Math.max(shakeAmp,a);_invalidate(2);}
  // ---------- Phase 3 board feel: 착수 파동(zing) · 마지막 수 강조(emphasis) · 스파크 ----------
  // 착지 순간의 링보다 조금 더 넓고 두 번 번지는 파동 + 작은 스파크로 "딱" 하는 손맛을 보강한다.
  function sparkBurst(x,z,color,n,power){
    if(!_dustGeo){_dustGeo=new THREE.IcosahedronGeometry(0.03,0);_keep.add(_dustGeo);}
    const now=performance.now();power=power||1;
    for(let i=0,_n=room(window.GQ?GQ.n(n||8):(n||8));i<_n;i++){const a=Math.random()*Math.PI*2,sp=_rnd(.015,.042)*power;
      const m=new THREE.Mesh(_dustGeo,new THREE.MeshBasicMaterial({color:_lin(color||0xffe2a0).multiplyScalar(1.9),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
      m.material.userData._lin=1;m.position.set(x,TOPY+0.16,z);fxGroup.add(m);
      parts.push({m,t0:now,dur:_rnd(360,600),vx:Math.cos(a)*sp,vy:_rnd(.02,.06)*power,vz:Math.sin(a)*sp,rx:0,rz:0});}
  }
  function zing(x,z,color,power){power=power===undefined?1:power;color=color||0xffe2a0;_invalidate(2);
    const c=(typeof color==='number')?color:0xffe2a0;
    if(_rm()){ringFx(x,z,c,0.3,1.35,260,0.62);return;}
    ringFx(x,z,c,0.3,1.9+0.8*power,560*Math.min(1.35,0.85+power*0.3),0.88);
    setTimeout(()=>{ringFx(x,z,0xffffff,0.25,1.15+0.55*power,430,0.5);},60);
    sparkBurst(x,z,c,Math.round(10+8*power),power);
    if(power>0.85)shake(0.025+0.06*Math.min(1,power-0.85));}
  // 마지막 돌 위에 찍는 또렷한 점. 빛 번짐(더하기 합성)만으로는 흰 돌·밝은 판에서 거의 안 보인다
  let _dotGeo=null,_dotRim=null;
  function lastDot(x,z,color){if(!_dotGeo){_dotGeo=new THREE.CylinderGeometry(.105,.105,.012,24);_dotRim=new THREE.CylinderGeometry(.145,.145,.008,24);_keep.add(_dotGeo);_keep.add(_dotRim);}
    [[_dotRim,0xffffff,.212],[_dotGeo,color,.218]].forEach(([g,c,y])=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:_lin(c),toneMapped:false}));m.material.userData._lin=1;m.position.set(x,TOPY+y,z);markGroup.add(m);});}
  function emphasis(x,z,color,dot){color=color||0x3a86ff;_invalidate(2);if(dot)lastDot(x,z,color);
    glowRing(x,z,color,{size:1.55,a:.5,pulse:true});
    glowRing(x,z,color,{disc:true,size:.36,y:TOPY+0.21,a:.95,k:2.2,pulse:false});
    // 색약 친화 마커가 켜져 있으면 색 위에 흰 십자(+) 모양을 더해 색 없이도 마지막 수 자리를 읽게 한다
    if(window.A11y&&window.A11y.cb&&window.A11y.cb()){
      const mat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
      [0,Math.PI/2].forEach(rot=>{const bar=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.03,0.07),mat);bar.position.set(x,TOPY+0.26,z);bar.rotation.y=rot;bar.userData.pulse=false;markGroup.add(bar);});
    }
  }
  // ---------- piece bookkeeping: animate only what actually changed between draws ----------
  // 돌처럼 같은 지오메트리·재질을 쓰는 조각은 InstancedMesh 한 덩어리로 묶는다 (흑 1 + 백 1 draw call).
  // 애니메이션(떨어짐·호)은 실제 메시 대신 "프록시"(위치·크기만 가진 가벼운 객체)를 움직여 인스턴스 행렬에 옮긴다.
  let _instPend=[],_aoSolo=[],_instLive=[],_aoList=[],_instMesh=null,_aoMesh=null,_aoCap=0,_instVer=0;
  const _instBatches=new Map();
  const _IM4=new THREE.Matrix4(),_IQ=new THREE.Quaternion(),_ISC=new THREE.Vector3(),_IAX=new THREE.Vector3(0,1,0),_IUP=new THREE.Vector3(0,1,0),_IP3=new THREE.Vector3();
  function _instBatch(geo,mat,need){
    const k=geo.uuid+'|'+mat.uuid;
    let b=_instBatches.get(k);
    if(b&&b.cap>=need)return b;
    const cap=Math.max(32,Math.ceil(need*1.7));
    if(b){try{instGroup.remove(b.mesh);}catch(e){}}
    const mesh=new THREE.InstancedMesh(geo,mat,cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled=false;                 // 인스턴스 위치는 지오메트리 바운즈 밖 → 컬링하지 않는다
    const noSh=!!(mat.userData&&mat.userData._noShadow);   // 외곽선 셸은 그림자를 만들지 않는다
    mesh.castShadow=!noSh;mesh.receiveShadow=!noSh;mesh.count=0;mesh.visible=false;
    instGroup.add(mesh);
    b={mesh,cap};_instBatches.set(k,b);return b;
  }
  function _instWrite(mesh,slot,proxy,rotY){
    const s=proxy.visible===false?0:1;
    _ISC.set(proxy.scale.x*s,proxy.scale.y*s,proxy.scale.z*s);
    _IQ.setFromAxisAngle(_IAX,rotY||0);
    _IM4.compose(proxy.position,_IQ,_ISC);
    mesh.setMatrixAt(slot,_IM4);
  }
  function _aoBatch(need){
    if(_aoMesh&&_aoCap>=need)return _aoMesh;
    if(!need&&!_aoMesh)return null;
    const cap=Math.max(32,Math.ceil(need*1.7));
    if(_aoMesh)aoGroup.remove(_aoMesh);
    _aoMesh=new THREE.InstancedMesh(_aoGeo(),_aoMaterial(),cap);
    _aoMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _aoMesh.frustumCulled=false;_aoMesh.renderOrder=3;
    _aoMesh.count=0;_aoMesh.visible=false;aoGroup.add(_aoMesh);_aoCap=cap;return _aoMesh;
  }
  // 접촉 그림자(AO 링): 낮은 해상도 섀도맵에서도 조각이 판에 "붙어" 보이게 한다. 들켜 있는 높이만큼 작아진다.
  function _aoWrite(mesh,slot,e){
    const o=e.proxy||e.obj, k=o.visible===false?0:Math.max(0.42,1-Math.max(0,o.position.y-TOPY)*0.5);
    _ISC.set(e.r*k,1,e.r*k);
    _IP3.set(o.position.x,TOPY+0.004,o.position.z);
    _IM4.compose(_IP3,_IUP,_ISC);
    mesh.setMatrixAt(slot,_IM4);
  }
  function _flushInst(){
    _instLive.length=0;
    _instBatches.forEach(b=>{b.mesh.count=0;b.mesh.visible=false;});
    const animP=new Set();
    for(let i=0;i<anims.length;i++){const a=anims[i];if(a.obj&&a.obj.__proxy)animP.add(a.obj);}
    if(_instPend.length){
      const groups=new Map();
      for(let i=0;i<_instPend.length;i++){const e=_instPend[i];const k=e.geo.uuid+'|'+e.mat.uuid;
        let a=groups.get(k);if(!a){a=[];groups.set(k,a);}a.push(e);}
      groups.forEach(list=>{
        const b=_instBatch(list[0].geo,list[0].mat,list.length);
        for(let i=0;i<list.length;i++){const e=list[i];_instWrite(b.mesh,i,e.proxy,e.rotY);
          if(animP.has(e.proxy))_instLive.push({proxy:e.proxy,mesh:b.mesh,slot:i,rotY:e.rotY});}
        b.mesh.count=list.length;b.mesh.visible=true;b.mesh.instanceMatrix.needsUpdate=true;
      });
    }
    _instVer++;
  }
  function _flushAO(){
    _aoList.length=0;
    for(let i=0;i<_instPend.length;i++){const e=_instPend[i];if(e.ao>0)_aoList.push({proxy:e.proxy,r:e.ao});}
    for(let i=0;i<_aoSolo.length;i++){const s=_aoSolo[i];_aoList.push({obj:s.obj,r:s.r});}
    const m=_aoBatch(_aoList.length);
    if(!m)return;
    for(let i=0;i<_aoList.length;i++)_aoWrite(m,i,_aoList[i]);
    m.count=_aoList.length;m.visible=_aoList.length>0;m.instanceMatrix.needsUpdate=true;
  }
  function _releaseInst(){
    _instPend=[];_aoSolo=[];_instLive.length=0;_aoList.length=0;
    _instBatches.forEach(b=>{b.mesh.count=0;b.mesh.visible=false;});
    if(_aoMesh){_aoMesh.count=0;_aoMesh.visible=false;}
    _instVer++;
  }
  function beginPieces(){curPieces=new Map();_instPend=[];_aoSolo=[];}
  function addPiece(key,obj,o){
    o=o||{};_invalidate(2);
    const inst=(obj.userData&&obj.userData._inst===1)?obj:null;
    const rec={x:obj.position.x,y:obj.position.y,z:obj.position.z,color:o.color,mk:o.ghost};
    curPieces.set(key,rec);
    const aoR=o.ao!==undefined?o.ao:(inst&&obj.userData._ao)||0;
    const live=anims.find(a=>a.key===key);
    if(inst){
      // 이미 돌아가는 애니메이션이 있으면 그 프록시를 그대로 쓴다 (빠른 재그리기에서도 떨어짐이 이어진다)
      const proxy=live?live.obj:{position:new THREE.Vector3(rec.x,rec.y,rec.z),scale:new THREE.Vector3(1,1,1),visible:true,__proxy:1};
      _instPend.push({key,geo:obj.geometry,mat:obj.material,rotY:inst.rotation.y||0,proxy,ao:aoR});
      const ol=obj.userData._outline;   // 흰 돌 외곽선 셸 — 같은 프록시를 따라 함께 움직인다
      if(ol)_instPend.push({key:key+':ol',geo:ol.geo,mat:ol.mat,rotY:inst.rotation.y||0,proxy,ao:0});
      if(live)return;
      if(prevPieces.has(key)||o.static)return;
      _pieceAnim(key,proxy,rec,o);
      return;
    }
    pieceGroup.add(obj);
    if(aoR>0)_aoSolo.push({obj,r:aoR});
    if(live){live.obj=obj;obj.visible=false;return;}
    if(prevPieces.has(key)||o.static)return;
    _pieceAnim(key,obj,rec,o);
  }
  function _pieceAnim(key,obj,rec,o){
    const now=performance.now();
    const first=prevPieces.size===0&&drawCount===0;
    const land=()=>{dust(rec.x,rec.z,o.dustColor);if(o.onLand)o.onLand();};
    if(o.from){anims.push({key,obj,type:'arc',t0:now,dur:430,fx:o.from.x,fz:o.from.z,x:rec.x,y:rec.y,z:rec.z,h:0.9,land});}
    else{const delay=first?Math.min(900,(o.order||0)*22):0;
      anims.push({key,obj,type:'drop',t0:now+delay,dur:first?520:440,x:rec.x,y:rec.y,z:rec.z,h:first?2.2:1.3,land:first?null:land});}
    obj.visible=false;
  }
  function endPieces(o){
    o=o||{};_invalidate(2);
    if(drawCount>0){
      const occupied=new Set();curPieces.forEach(v=>occupied.add(Math.round(v.x)+','+Math.round(v.z)));
      prevPieces.forEach((v,k)=>{if(curPieces.has(k))return;const cell=Math.round(v.x)+','+Math.round(v.z);
        const captured=occupied.has(cell)?true:!!o.emptyIsCapture;
        if(captured&&!o.noFx)shatter(v.x,v.z,v.color||0x888888,v.mk?v.mk():null,o.soft);});
    }
    _flushInst();_flushAO();
    prevPieces=curPieces;curPieces=null;drawCount++;
  }
  function glowRing(x,z,color,o){o=o||{};_invalidate(2);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:o.disc?_discTex():_ringTex(),color:_lin(color).multiplyScalar(o.k||1.0),transparent:true,opacity:o.a||.75,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    m.material.userData._lin=1;m.rotation.x=-Math.PI/2;const s=o.size||1.25;m.scale.set(s,s,s);m.position.set(x,o.y!==undefined?o.y:TOPY+0.02,z);
    m.renderOrder=2;m.userData.pulse=o.pulse!==false;m.userData.base=o.a||.9;markGroup.add(m);return m;}
  let pulseT=0;
  function _tick(){
    const now=performance.now();
    updateCam(now);
    pulseT=_rm()?0.7:0.45+0.4*(0.5+0.5*Math.sin(now*0.004));
    markGroup.children.forEach(o=>{if(o.userData.pulse){if(o.material)o.material.opacity=(o.userData.base||0.8)*pulseT;}});
    if(hoverMesh){const tgt=hoverMesh.userData.on&&!view2D?0.22:hoverMesh.userData.on?0.16:0;hoverMesh.material.opacity+=(tgt-hoverMesh.material.opacity)*0.2;}
    tickAnims(now);
    // 떨어지는 중인 돌·장기알의 인스턴스 행렬과 접촉 그림자를 따라 갱신한다 (가만히 있을 때는 비용 없음)
    if(anims.length){
      if(_instLive.length){for(let i=0;i<_instLive.length;i++){const L=_instLive[i];_instWrite(L.mesh,L.slot,L.proxy,L.rotY);L.mesh.instanceMatrix.needsUpdate=true;}}
      if(_aoMesh&&_aoList.length){for(let i=0;i<_aoList.length;i++)_aoWrite(_aoMesh,i,_aoList[i]);_aoMesh.instanceMatrix.needsUpdate=true;}
    }
    linearize(boardGroup);linearize(pieceGroup);linearize(instGroup);linearize(markGroup);linearize(aoGroup);
  }
  // ---------- on-demand rendering support ----------
  // live : 착수 애니메이션·파티클·인트로·흔들림처럼 매 프레임 바뀌는 것이 있다
  // pulse: 천천히 깜박이는 하이라이트만 남았다 → 낮은 주기로만 그린다
  // sig  : 픽셀이 바뀔 수 있는 상태(위치·크기·보임·투명도)를 요약한 해시
  function _hasPulse(){
    for(let i=0;i<markGroup.children.length;i++){const o=markGroup.children[i];if(o.userData&&o.userData.pulse)return true;}
    return false;
  }
  function _stateSig(){
    let h=2166136261;
    const add=v=>{h^=(Math.round(v*1000)|0);h=Math.imul(h,16777619);};
    if(camera){const cp=camera.position;add(cp.x);add(cp.y);add(cp.z);}
    const groups=[boardGroup,pieceGroup,instGroup,aoGroup,markGroup,fxGroup];
    for(let gi=0;gi<groups.length;gi++){const g=groups[gi];if(!g)continue;add(g.children.length);
      for(let i=0;i<g.children.length;i++){const o=g.children[i];
        add(o.position.x);add(o.position.y);add(o.position.z);add(o.scale.x);add(o.scale.y);add(o.visible?1:0);
        if(o.isInstancedMesh){add(o.count);continue;}
        const m=o.material;
        if(m&&!Array.isArray(m)&&!(o.userData&&o.userData.pulse))add(m.opacity===undefined?1:m.opacity);}}
    add(_instVer);
    if(hoverMesh&&hoverMesh.material)add(hoverMesh.material.opacity);
    return h>>>0;
  }
  function _frameState(){
    const now=performance.now();
    if(anims.length||parts.length)return{live:true};
    if(shakeAmp>0.0005)return{live:true};
    if(now-introT0<1750)return{live:true};
    if(now-celebT0<6100)return{live:true};
    return{live:false,pulse:_hasPulse(),sig:_stateSig()};
  }
  function activate(){
    init();
    if(_activeInst!==api)introT0=performance.now();
    _activeInst=api;
    if(_R.domElement.parentNode!==mount)mount.appendChild(_R.domElement);
    onResize();
    requestAnimationFrame(onResize);
    setTimeout(onResize,120);
    _invalidate(2);_wakeRender();
  }
  function deactivate(){ if(_activeInst===api)_activeInst=null; }

  // ---------- 키보드·게임패드 커서 (2026-12-22): 방향키·십자키로 칸 이동, Enter·Space·A로 두기 ----------
  // 화면 기준 방향: 판을 돌려 봐도 '위'는 언제나 화면 위쪽 칸이에요. 마우스·터치를 쓰면 커서는 사라져요.
  let kr=-1,kc=-1,kOn=false;
  function _kShow(){
    if(!hoverMesh||!inited)return;
    if(kr<0){kr=Math.floor((ROWS-1)/2);kc=Math.floor((COLS-1)/2);}
    const {x,z}=toXZ(kr,kc);hoverMesh.position.x=x;hoverMesh.position.z=z;hoverMesh.userData.on=1;kOn=true;_invalidate(3);_wakeRender();
  }
  function _kMove(up,right){
    if(!kOn&&kr>=0){_kShow();return;}
    if(kr<0){_kShow();return;}
    const th=view2D?0:Math.round((smTheta===undefined?cam.theta:smTheta)/(Math.PI/2))*(Math.PI/2);
    const s=Math.sin(th),c=Math.cos(th);
    const dc=Math.round(up*(-s)+right*c), dr=Math.round(up*(-c)+right*(-s));
    kr=Math.max(0,Math.min(ROWS-1,kr+dr));kc=Math.max(0,Math.min(COLS-1,kc+dc));_kShow();
  }
  function _kPick(){ if(!kOn||kr<0)return false; opts.onPick(kr,kc); _invalidate(3); return true; }
  function _kLive(){ return _activeInst===api&&inited&&mount&&mount.offsetParent!==null&&!document.hidden; }
  if(!window.__kbBoardKeys){
    window.__kbBoardKeys=1;
    window.addEventListener('keydown',function(e){
      const b=window.__kbBoard; if(!b||!b.live())return;
      const t=e.target; if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]'))return;
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const k=e.key;
      if(k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight'){
        b.move(k==='ArrowUp'?1:k==='ArrowDown'?-1:0,k==='ArrowRight'?1:k==='ArrowLeft'?-1:0);e.preventDefault();return;
      }
      if((k==='Enter'||k===' '||k==='NumpadEnter')&&!e.defaultPrevented){
        const ae=document.activeElement;if(ae&&ae!==document.body&&ae.closest&&ae.closest('button,a,summary'))return;
        if(b.pick())e.preventDefault();
      }
    });
    window.addEventListener('pointermove',function(e){ const b=window.__kbBoard; if(b&&e.pointerType&&e.isTrusted)b.hide(); },{passive:true});
  }
  function _kHide(){ if(kOn){kOn=false;} }
  const _kb={live:_kLive,move:_kMove,pick:_kPick,hide:_kHide,get on(){return kOn;},get at(){return kOn&&kr>=0?[kr,kc]:null;}};

  const api={
    init, activate, deactivate, toXZ, _pbr:true, _exposure:0.9,
    _tick, _frameState, _dragRotate, _pickAt, _hover, _zoom:zoom, _onRestore:()=>{_invalidate(2);if(opts.onRestore)opts.onRestore();},
    get scene(){return scene;},
    get camera(){return camera;},
    get pieceGroup(){return pieceGroup;},
    get markGroup(){return markGroup;},
    get THREE(){return THREE;},
    zoom:(d)=>{zoom(d);_invalidate(2);}, resetView:()=>{resetView();_invalidate(2);}, toggle2D:()=>{toggle2D();_invalidate(2);return view2D;},
    setFlip, isFlip(){return flip180;},
    is2D(){return view2D;},
    canRotate(){return !view2D;},
    setActive(v){ v?activate():deactivate(); },
    invalidate(n){_invalidate(n);},
    clearPieces(){disposeChildren(pieceGroup);_releaseInst();_invalidate(2);},
    clearMarks(){disposeChildren(markGroup);_invalidate(2);},
    dispose(){ if(_activeInst===api)_activeInst=null; if(scene){disposeChildren(pieceGroup);disposeChildren(markGroup);disposeChildren(boardGroup);_releaseInst();} _invalidate(2);},
    ready(){return inited;},
    // v1 visual helpers
    TOPY, beginPieces, addPiece, endPieces, glowRing, dust, shatter, shake, zing, emphasis, sparkBurst,
    intro(){introT0=performance.now();_invalidate(2);}, celebrate(){celebT0=performance.now();_invalidate(2);},
    keyCursor:_kb
  };
  // 마지막으로 만든(=지금 화면의) 판이 키보드·패드 커서를 받아요. 판마다 _kLive()가 활성 여부를 다시 확인해요.
  window.__kbBoard={live:()=>_kb.live(),move:(u,r)=>_kb.move(u,r),pick:()=>_kb.pick(),hide:()=>_kb.hide(),get on(){return _kb.on;},get at(){return _kb.at;}};
  return api;
}
/* One canvas per material. Near-white maps are multiplied by the piece colour so
   side hues stay readable. Slate is baked dark because a black multiply hides grain.
   Low quality and reduced motion skip the maps and keep the flat materials. */
const _matTex={};
function _matFlat(){
  try{
    if(window.GQ&&GQ.level==='low')return true;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return true;
    if(window.A11y&&window.A11y.reduceMotion&&window.A11y.reduceMotion())return true;
  }catch(e){}
  return false;
}
function _matPair(kind){
  if(_matTex[kind]&&_matTex[kind].lv===_gqLv())return _matTex[kind];
  const S=_texSize(256),K=S/256;
  // 씨앗 고정 난수: 색 맵과 범프 맵이 같은 맥·결·반점을 그린다
  let seed=kind==='slate'?1234567:kind==='marble'?7654321:24681357;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const flecks=[];for(let i=0;i<1400;i++)flecks.push({x:rnd()*S,y:rnd()*S,w:(rnd()<.12?2.4:1)*Math.max(.6,K),a:.08+rnd()*.3,light:rnd()<.55});
  const strata=[];for(let i=0;i<9;i++)strata.push({y:rnd()*S,h:(4+rnd()*16)*K,a:.04+rnd()*.08});
  const veins=[];for(let v=0;v<5;v++){const pts=[];let x=rnd()*S,y=-8;
    while(y<S+8){pts.push([x,y]);x+=(rnd()-.5)*44*K;y+=(22+rnd()*26)*K;}veins.push({pts,w:(1+rnd()*1.6)*K,a:.3+rnd()*.3});
    // 가지 맥
    const bp=pts[1+(rnd()*(pts.length-2)|0)]||[x,y];const bpts=[[bp[0],bp[1]]];let bx=bp[0],by=bp[1];
    for(let i=0;i<4;i++){bx+=(rnd()-.2)*30*K;by+=(14+rnd()*18)*K;bpts.push([bx,by]);}
    veins.push({pts:bpts,w:.7*K,a:.22});}
  const clouds=[];for(let i=0;i<22;i++)clouds.push({x:rnd()*S,y:rnd()*S,r:(16+rnd()*44)*K});
  const grains=[];for(let i=0;i<64;i++)grains.push({y:(i*4.1+rnd()*3)%S,w:(i%4===0?2:0.8)*K,dark:i%3!==0,ph:rnd()*6.28,amp:(1.4+rnd()*1.6)*K});
  const pores=[];for(let i=0;i<420;i++)pores.push({x:rnd()*S,y:rnd()*S,len:(5+rnd()*26)*K,a:.06+rnd()*.14});
  const veinPath=(g,pts)=>{g.beginPath();pts.forEach((pt,i)=>{if(!i)g.moveTo(pt[0],pt[1]);else{const pv=pts[i-1];g.quadraticCurveTo(pv[0],pv[1],(pv[0]+pt[0])/2,(pv[1]+pt[1])/2);}});g.stroke();};
  const map=_cvTex(S,S,(g,w,h)=>{
    if(kind==='slate'){
      g.fillStyle='#17191d';g.fillRect(0,0,w,h);
      strata.forEach(b=>{g.fillStyle='rgba(210,220,235,'+b.a+')';g.fillRect(0,b.y,w,b.h);});
      flecks.forEach(f=>{g.fillStyle=f.light?'rgba(205,215,230,'+f.a+')':'rgba(0,0,0,'+(f.a+.1)+')';g.fillRect(f.x,f.y,f.w,Math.max(.6,K));});
      g.strokeStyle='rgba(230,238,250,.10)';g.lineWidth=Math.max(.6,K);
      for(let i=0;i<7;i++){const y=(i*37+11)%h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+Math.sin(i*2.1)*5*K);g.stroke();}
      return;
    }
    g.fillStyle=kind==='marble'?'#f4f1ea':'#f6f1e6';g.fillRect(0,0,w,h);
    if(kind==='marble'){
      clouds.forEach(c=>{const gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r);
        gr.addColorStop(0,'rgba(186,186,194,.26)');gr.addColorStop(1,'rgba(0,0,0,0)');
        g.fillStyle=gr;g.fillRect(c.x-c.r,c.y-c.r,c.r*2,c.r*2);});
      veins.forEach(v=>{g.lineWidth=v.w;g.strokeStyle='rgba(90,92,102,'+v.a+')';veinPath(g,v.pts);});
      flecks.slice(0,500).forEach(f=>{g.fillStyle='rgba(150,150,160,'+(f.a*.5)+')';g.fillRect(f.x,f.y,f.w,Math.max(.6,K));});
    }else{
      grains.forEach(gr=>{g.strokeStyle=gr.dark?'rgba(92,58,28,.26)':'rgba(255,244,220,.5)';g.lineWidth=gr.w;
        g.beginPath();for(let x=0;x<=w;x+=8){const yy=gr.y+Math.sin(x*0.02+gr.ph)*gr.amp;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();});
      pores.forEach(q=>{g.strokeStyle='rgba(80,48,20,'+q.a+')';g.lineWidth=Math.max(.6,K);
        g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+q.len,q.y+Math.sin(q.x*.03)*K);g.stroke();});
    }
  });
  const bump=_cvTex(S,S,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);
    if(kind==='slate'){
      strata.forEach(b=>{g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,b.y,w,Math.max(.8,K));g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,b.y+b.h,w,Math.max(.8,K));});
      flecks.forEach(f=>{g.fillStyle=f.light?'rgba(255,255,255,.35)':'rgba(0,0,0,.35)';g.fillRect(f.x,f.y,f.w,Math.max(.6,K));});
    }else if(kind==='marble'){
      veins.forEach(v=>{g.lineWidth=v.w;g.strokeStyle='rgba(0,0,0,'+(v.a*.55)+')';veinPath(g,v.pts);});
    }else{
      grains.forEach(gr=>{g.strokeStyle=gr.dark?'rgba(0,0,0,.4)':'rgba(255,255,255,.25)';g.lineWidth=gr.w;
        g.beginPath();for(let x=0;x<=w;x+=8){const yy=gr.y+Math.sin(x*0.02+gr.ph)*gr.amp;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();});
      pores.forEach(q=>{g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=Math.max(.6,K);
        g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+q.len,q.y);g.stroke();});
    }
  },false);
  map.wrapS=map.wrapT=bump.wrapS=bump.wrapT=THREE.RepeatWrapping;
  [map,bump].forEach(o=>{if(!o.userData)o.userData={};o.userData.keep=1;_keep.add(o);});
  return _matTex[kind]={map,bump,lv:_gqLv()};
}
window.MatTex={flat:_matFlat,wood:()=>_matPair('wood'),marble:()=>_matPair('marble'),slate:()=>_matPair('slate')};
/* cached, shared go/omok stones: biconvex slate & clamshell */
// userData._inst=1 → board3d 가 흑/백 두 덩어리(InstancedMesh)로 묶는다. _ao 는 접촉 그림자 지름.
// 흰 돌에는 보드와 대비가 약해 얇은 짙은 회색 외곽선 셸을 하나 더 그린다 (같은 인스턴스 묶음, 그림자 없음).
const GO_OUTLINE_W=0.010, GO_OUTLINE_COLOR=0x55555a;
function _outlineShell(geo,w){
  const g=geo.clone();
  const p=g.attributes.position,n=g.attributes.normal;
  if(n){for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w);}
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
  return g;
}
function _goStone(T,black){
  if(!_goStone.geo){
    const R=0.455,H=0.2,pts=[],N=28;
    for(let i=0;i<=N;i++){const t=i/N*Math.PI;const s=Math.sin(t),c=Math.cos(t);
      const r=(i===0||i===N)?0:R*Math.pow(s,0.42);
      const y=H/2-H/2*Math.sign(c)*Math.pow(Math.abs(c),0.9);pts.push(new T.Vector2(r,y));}
    const geo=new T.LatheGeometry(pts,40);
    // 회전체의 기본 UV 는 결을 동심원으로 말아 버려 돌이 레코드판처럼 보였다 → 위에서 내려다본 평면 UV 로 결이 한 방향으로 흐르게 한다
    {const ps=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<ps.count;i++)uv.setXY(i,.5+ps.getX(i)/(R*2.3),.5+(ps.getZ(i)+ps.getY(i)*.5)/(R*2.3));uv.needsUpdate=true;}
    _keep.add(geo);_goStone.geo=geo;
    const olGeo=_outlineShell(geo,GO_OUTLINE_W);_keep.add(olGeo);_goStone.olGeo=olGeo;
    const sh=_texSize(256);
    // 조개껍데기: 성장륜(가로 띠) + 미세 반점. 범프도 같은 띠를 쓴다.
    const rings=[];for(let y=0;y<sh;){const hh=_rnd(2,6)*(sh/256);rings.push({y:y,h:hh,a:_rnd(.05,.22)});y+=hh;}
    const shell=_cvTex(sh,sh,(g,w,h)=>{g.fillStyle='#f6f2ea';g.fillRect(0,0,w,h);
      rings.forEach(r=>{g.fillStyle='rgba(190,180,160,'+r.a+')';g.fillRect(0,r.y,w,Math.max(.6,r.h*.45));});
      for(let i=0;i<700;i++){g.fillStyle='rgba(170,158,138,'+_rnd(.04,.14)+')';g.fillRect(Math.random()*w,Math.random()*h,_rnd(1,3),1);}});
    const shellBump=_cvTex(sh,sh,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);
      rings.forEach(r=>{g.fillStyle='rgba(0,0,0,'+(r.a*1.4)+')';g.fillRect(0,r.y,w,Math.max(.6,r.h*.4));});},false);
    [shell,shellBump].forEach(o=>{if(!o.userData)o.userData={};o.userData.keep=1;_keep.add(o);});
    _goStone.shell=shell;_goStone.shellBump=shellBump;
  }
  // 재질은 화질 단계마다 한 번만 만든다 (중간·낮음: clearcoat 없는 Standard)
  const lv=_gqLv();
  if(_goStone.lv!==lv){
    const ST=(window.BOARD_THEME&&window.BOARD_THEME.stones)||{};
    const slate=!_matFlat()?_matPair('slate'):null;
    // 흑돌 그림: 판 테마가 정한 돌 색을 바탕으로 석판 결을 은은하게만 얹는다(결이 진하면 줄무늬 구슬처럼 보인다)
    let stoneMap=null;
    if(slate){stoneMap=_cvTex(256,256,(g,w,h)=>{g.fillStyle='#'+('000000'+(ST.black||0x17191d).toString(16)).slice(-6);g.fillRect(0,0,w,h);
      try{g.globalAlpha=.26;g.drawImage(slate.map.image,0,0,w,h);}catch(e){}g.globalAlpha=1;});if(!stoneMap.userData)stoneMap.userData={};stoneMap.userData.keep=1;_keep.add(stoneMap);}
    const bm=_pbrMat(T,{color:slate?_lin(0xffffff):_lin(ST.black||0x16171a),map:stoneMap,bumpMap:slate?slate.bump:null,bumpScale:0.0022,roughness:ST.bRough??.34,metalness:ST.bMetal||0,clearcoat:slate?0.55:0.4,clearcoatRoughness:slate?0.28:0.35,envMapIntensity:1.0});
    const wm=_pbrMat(T,{color:ST.white||0xffffff,map:_goStone.shell,bumpMap:_goStone.shellBump,bumpScale:0.0016,roughness:.2,metalness:0,clearcoat:.9,clearcoatRoughness:.1,envMapIntensity:.9});
    bm.userData._lin=wm.userData._lin=1;[bm,wm].forEach(o=>_keep.add(o));_goStone.b=bm;_goStone.w=wm;_goStone.lv=lv;
  }
  if(!_goStone.olMat){const om=new T.MeshBasicMaterial({color:GO_OUTLINE_COLOR,side:T.BackSide});om.userData._noShadow=1;_keep.add(om);_goStone.olMat=om;}
  const m=new T.Mesh(_goStone.geo,black?_goStone.b:_goStone.w);m.castShadow=true;m.receiveShadow=true;
  m.rotation.y=Math.random()*6.28;
  m.userData._inst=1;m.userData._ao=0.95;
  if(!black)m.userData._outline={geo:_goStone.olGeo,mat:_goStone.olMat};
  return m;
}
