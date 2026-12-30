/* 지금 바로 점프 — 외전 '뒤틀린 마을'(E-1 · theme dreamv · uid dream-1) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 아무것도 하지 않는다(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장 데이터, 광고·결제는 건드리지 않는다.
   - 원작의 '보랏빛으로 일그러진 잠든 마을' 정체성은 그대로 둔다: 보라-분홍 하늘과 별, 기운 나무집과 계단 지붕 실루엣, 거꾸로 떠다니는 집, 따뜻한 등불·창문, 초록 덤불, 연노랑 반딧불.
     그 위에 ① 벽돌·기와·널판·자갈 결을 셰이더로 깊게, ② 바닥이 지평선에서 직선으로 끊기지 않게 보랏빛 안개 바다로 부드럽게 페이드,
     ③ 먼 탑·집 실루엣의 밑동을 같은 안개에 녹여 뜬 느낌 제거, ④ 접지 그림자·등불 빛망울·캐릭터/적 가독성(달빛·림라이트) 보강.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* 뒤틀린 마을 한 스테이지에만: uid dream-1 · 또는 dream 월드 1번 + 테마 dreamv. 컷신(def.id="cut")과 다른 외전 무대는 제외 */
const isDream1=def=>!!def&&def.id!=="cut"&&(def.uid595==="dream-1"||(def.wk==="dream"&&def.n595===1&&def.theme==="dreamv"));
function make(A){
const on=def=>STAR&&isDream1(def);

/* 달빛·그림자 방향(왼쪽 위 앞). 원경 셰이더도 같은 방향으로 면 밝기를 나눈다 */
const SUN=[-10,13,9];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#070320",skyMid:"#1c0c40",skyLow:"#43156c",skyHor:"#a8388f",skyGlow:"#ff9ad8",
  haze:"#5c2488",hazeFar:"#b8439c",seaNear:"#22102f",seaMid:"#3b1762",seaHaze:"#8e339f",seaHor:"#a8388f",mist:"#8a38b0",
  brickA:"#5a3152",brickB:"#6e3d5f",brickC:"#83506e",brickGap:"#241229",brickMoss:"#2e5a34",
  warm:"#ffb45c",win:"#ffc860",fire:"#d8ff70"};
const HZC=lin(PAL.haze);
let S=null;

/* ---------- 모양 만들기 (1-1 새 그림체의 merge/paint/field 문법 재사용) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0||1),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
const ZK=["position","normal","color","aZone"];
function zpart(g,zone,low,high,y0,y1){const gg=paint(g,low,high,y0,y1);const n=gg.attributes.position.count,a=new Float32Array(n);a.fill(zone);gg.setAttribute("aZone",new T.BufferAttribute(a,1));return gg}
function tint(src,hex){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,n=p.count,c=new Float32Array(n*3),col=lin(hex);for(let i=0;i<n;i++){c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}g.setAttribute("color",new T.BufferAttribute(c,3));return g}
/* 같은 모양을 W칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color,out=[];
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="e1look";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.zz||p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(8,3,18,.82)");q.addColorStop(.45,"rgba(8,3,18,.50)");q.addColorStop(1,"rgba(8,3,18,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 보랏빛 벽돌 (모서리 둥근 벽돌 + 줄눈·균열·이끼) ---------- */
function brickMat(o,key){const m=A.std({color:16777215,roughness:.94,metalness:0,envMapIntensity:.14});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uMoss={value:o.moss};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uMoss;uniform vec3 uGap;uniform vec2 uSz;
float bh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float bbx(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float sx=q.x/uSz.x+mod(row,2.0)*0.5+bh(vec2(row,3.0))*0.04;vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*uSz.x,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=uSz*0.5-vec2(0.022);
float aa=max(0.012,length(fwidth(q))*0.72);float d=bbx(lp,hs,0.055);float ins=1.0-smoothstep(-aa,aa,d);
float bv=bbx(lp+vec2(0.026,-0.036),hs,0.055)-bbx(lp-vec2(0.026,-0.036),hs,0.055);
vec3 w=mix(uA,uB,bh(id));w=mix(w,uC,step(0.80,bh(id+7.0))*0.75);w*=0.88+0.24*bh(id+13.0);
/* 벽돌 결: 가로 결 + 반점 */
float gr=sin(lp.y*70.0+id.x*1.7+bh(id+3.0)*6.0)*0.5+0.5;w*=0.93+0.12*gr;
float pt=bh(floor(vec2(lp.x*22.0,lp.y*46.0))+id*3.7);w*=1.0+0.10*(step(0.84,pt)-0.38);
/* 드문 벽돌의 이가 간 균열 */
float cr=bh(id+21.0);float cx=fract(lp.x*3.1+lp.y*2.3+bh(id+5.0)*3.0);w=mix(w,w*0.55,smoothstep(0.47,0.5,abs(cx-0.5))*step(0.86,cr)*smoothstep(-0.01,-0.06,d));
/* 벽돌 사이 이끼 */
float mg=step(0.55,bh(id+33.0))*smoothstep(-0.035,0.01,d)*(1.0-smoothstep(0.02,0.06,d));w=mix(w,uMoss,mg*0.7);
w*=1.0+clamp(-bv*6.0,-1.0,1.0)*0.26*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,w,mix(ins,0.9,smoothstep(0.09,0.32,aa)));
diffuseColor.rgb*=sc;}`)};m.customProgramCacheKey=()=>"e1brick_"+(key||"a");return m}

/* ---------- 재질: 마을 집·탑 (aZone 별 무늬: 0 자갈 기단 · 1 널판 벽 · 2 비늘 지붕 · 3 탑 석재 · 4 통나무/문) ---------- */
function houseMat(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:.22});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute float aZone;varying float vZone;varying vec3 vLp;").replace("#include <begin_vertex>","#include <begin_vertex>\nvZone=aZone;vLp=position;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying float vZone;varying vec3 vLp;
float hh1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 c=diffuseColor.rgb;float z=vZone;
 if(z<0.5){/* 자갈·조약돌 기단 */
  vec2 q=vec2(vLp.x*1.45+vLp.z*0.15,vLp.y*2.1);float row=floor(q.y);q.x+=fract(row*0.41)*0.5;
  vec2 id=vec2(floor(q.x),row);vec2 f=fract(q)-0.5;float d=length(f*vec2(1.0,1.2));
  c*=0.86+0.22*hh1(id);c*=1.0+0.12*(1.0-smoothstep(0.0,0.26,d));
  c=mix(c,c*0.46,smoothstep(0.34,0.46,d));
 }else if(z<1.5){/* 세로 널판 벽 */
  float bx=vLp.x*5.6+vLp.z*0.9;float bid=floor(bx);float fx=fract(bx);
  float gr=sin(vLp.y*34.0+hh1(vec2(bid,1.0))*7.0+sin(vLp.x*4.0+vLp.z*3.0))*0.5+0.5;
  c*=0.88+0.16*hh1(vec2(bid,3.0))+0.09*gr;
  c=mix(c,c*0.34,smoothstep(0.44,0.5,abs(fx-0.5))*0.9);
 }else if(z<2.5){/* 비늘 지붕 기와 */
  float sy=vLp.y*6.2;float row=floor(sy);float fy=fract(sy);
  float sx=vLp.x*6.4+row*0.5;float col=floor(sx);float fx=fract(sx);
  vec2 id=vec2(col,row);
  c*=0.84+0.30*hh1(id);
  float edge=smoothstep(0.02,0.22,fy)*(1.0-smoothstep(0.80,0.98,fy));
  c*=0.70+0.42*edge;
  c=mix(c,c*0.40,smoothstep(0.42,0.50,abs(fx-0.5))*0.85);
  c=mix(c,vec3(0.05,0.14,0.05),step(0.955,hh1(id+7.0))*0.45);
 }else if(z<3.5){/* 탑 석재 블록 */
  float ry=vLp.y*2.3;float row=floor(ry);float fy=fract(ry);
  float sx=vLp.x*2.0+floor(vLp.z*1.2)+row*0.5;float col=floor(sx);float fx=fract(sx);
  vec2 id=vec2(col,row);
  c*=0.88+0.20*hh1(id);
  float mg=smoothstep(0.43,0.5,abs(fx-0.5))+smoothstep(0.43,0.5,abs(fy-0.5));
  c=mix(c,c*0.42,clamp(mg,0.0,1.0)*0.85);
  c*=0.92+0.14*sin(fy*3.1416);
 }else{/* 통나무 기둥·문: 세로 결 */
  float bx=vLp.x*3.4+vLp.z*3.1;float fx=fract(bx);float bid=floor(bx);
  float gr=sin(vLp.y*22.0+bid*2.1+sin(vLp.x*7.0))*0.5+0.5;
  c*=0.86+0.20*hh1(vec2(bid,9.0))+0.08*gr;
  c=mix(c,c*0.4,smoothstep(0.42,0.5,abs(fx-0.5))*0.8);
 }
 diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>"e1house";return m}

/* ---------- 재질: 잔디 발판 윗면 (풀잎 결 + 드문 클로버·꿈꽃·이슬) ---------- */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  const P={uT:{value:0}};m.userData.P=P;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying float vUp;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vUp=normalize(mat3(modelMatrix)*nw).y;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;varying float vUp;uniform float uT;
float ch2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{float top=smoothstep(0.32,0.78,vUp);
 float n=ch2(floor(vLw.xz*13.0));diffuseColor.rgb*=0.90+0.18*n;
 float bl=sin(vLw.x*64.0+vLw.z*47.0+ch2(vec2(floor(vLw.x*9.0),floor(vLw.z*9.0)))*24.0)*0.5+0.5;
 diffuseColor.rgb*=0.94+0.10*smoothstep(0.5,0.95,bl);
 vec2 cq=vLw.xz*2.9;vec2 cid=floor(cq);vec2 cf=fract(cq)-0.5;float dd=length(cf-(vec2(ch2(cid+1.3),ch2(cid+2.7))-0.5)*0.58);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.36,0.58,0.24),smoothstep(0.10,0.03,dd)*step(0.74,ch2(cid+5.1))*top*0.85);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.55,0.98),smoothstep(0.06,0.02,dd)*step(0.945,ch2(cid+9.7))*top*0.9);
 float tw=0.5+0.5*sin(uT*2.3+vLw.x*3.1+vLw.z*2.0);
 diffuseColor.rgb+=vec3(0.20,0.26,0.16)*smoothstep(0.055,0.0,dd)*step(0.93,ch2(cid+3.3))*top*tw;
}`)};m.customProgramCacheKey=()=>"e1cap";return m}
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.030],[2,1,.024],[1,3,.022]][v];return .052+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.016*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#3c7444"),topB=lin("#4a8a4a"),topC=lin("#3a7046"),hi=lin("#7eb868"),hi2=lin("#5e9e58"),low=lin("#1e3c28"),back=lin("#22422c");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    [[-.665,-.03,0,0,-1,back],[-.665,.045,0,.62,-.78,topA],[-.56,.058,0,.97,-.24,topB],[-.24,.064,0,1,0,topB],[.06,.064,0,1,0,topA],[.32,.061,0,1,0,topC],[.52,.056,0,.96,.28,hi2],
     [.585,.040,0,.74,.67,hi],[.622,.014,0,.4,.92,hi],[.64,-.016,0,.15,.99,hi2],[.632,-.026-d*.55,0,-.2,1,low],[.60,-.04-d,0,-.62,.78,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<11;k++){const a=i*12+k,b=a+12;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 먼 실루엣 재질: 면 밝기를 나누고, 밑동은 그 거리의 안개 빛으로 완전히 녹인다 ---------- */
function farMat(o){const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,fog:false,
  uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uShade:{value:new T.Vector3(.46,.38,.66)},uLit:{value:new T.Vector3(1.10,.98,1.24)},
    uHaze:{value:lin(o.haze)},uCool:{value:lin(o.cool||o.haze)},uLo:{value:o.lo},uHi:{value:o.hi}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uShade;uniform vec3 uLit;uniform vec3 uHaze;uniform vec3 uCool;uniform float uLo;uniform float uHi;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.85,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.14);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
/* 밑동(낮은 높이)은 안개 바다 색과 똑같이 녹여, 탑·집 실루엣이 뜨거나 직선으로 끊겨 보이지 않게 */
h=max(h,1.0-smoothstep(uLo,uHi,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 먼 마을 실루엣 한 줄: 기운 탑 · 삐뚤빼뚤 지붕집 · 꼬인 나무 ---------- */
function villageRowGeo(o){const R=rand(o.seed),parts=[],wins=[],by=o.base;
  const put=(g,lo,hi,top)=>parts.push(farTag(paint(g,lo,hi,by-1,top),o.hz,o.mist,top));
  for(let x=o.x0+R()*o.gap;x<o.x1;x+=o.gap*(.70+R()*.58)){
    const k=R();
    if(k<.44){/* 기운 탑: 기운 몸통 + 뾰족 지붕 + 꼭지 */
      const w=o.w0+R()*(o.w1-o.w0),h=o.h0+R()*(o.h1-o.h0),a=(R()-.5)*o.lean;
      const g0=new T.BoxGeometry(w,h,1.4);g0.translate(0,h/2,0);g0.rotateZ(a);g0.translate(x,by,o.z);put(g0,o.lo,o.hi,by+h);
      const tx=x-Math.sin(a)*h,ty=by+Math.cos(a)*h,rh=h*(.20+R()*.12);
      const g1=new T.ConeGeometry(w*.56,rh,4).rotateY(Math.PI/4);g1.translate(0,rh/2,0);g1.rotateZ(a*1.3);g1.translate(tx,ty-.02,o.z);put(g1,o.roofLo,o.roofHi,ty+rh);
      if(R()<.6){const g2=new T.BoxGeometry(w*.10,rh*.75,w*.10);g2.translate(0,rh*.375,0);g2.rotateZ(a*1.6+(R()-.5)*.5);g2.translate(tx,ty,o.z);put(g2,o.lo,o.hi,ty+rh);}
      if(R()<.85)wins.push([tx-w*.2,ty-rh*.2,o.z+.85],[tx+w*.18,ty-rh*.05,o.z+.85],[x-w*.18,by+h*.42,o.z+.85],[x+w*.14,by+h*.68,o.z+.85]);
    }else if(k<.80){/* 삐뚤어진 지붕집 */
      const w=o.w0*1.75+R()*o.w1*1.35,h=(o.h0*.44+R()*o.h1*.34),a=(R()-.5)*o.lean*1.25;
      const g0=new T.BoxGeometry(w,h,1.4);g0.translate(0,h/2,0);g0.rotateZ(a);g0.translate(x,by,o.z);put(g0,o.lo,o.hi,by+h);
      const tx=x-Math.sin(a)*h,ty=by+Math.cos(a)*h,rh=h*(.46+R()*.34);
      const g1=new T.ConeGeometry(w*.60,rh,4).rotateY(Math.PI/4);g1.translate(0,rh/2,0);g1.rotateZ(a*1.5);g1.translate(tx,ty-.02,o.z);put(g1,o.roofLo,o.roofHi,ty+rh);
      if(R()<.62){const cw=w*.12,ch=rh*.95;const gc=new T.BoxGeometry(cw,ch,1.3);gc.translate(0,ch/2,0);gc.rotateZ((R()-.5)*.5);gc.translate(tx+w*.26,ty+rh*.32,o.z);put(gc,o.lo,o.hi,ty+rh*.32+ch);}
      if(R()<.8)wins.push([x-w*.2,by+h*.45,o.z+.85],[x+w*.16,by+h*.5,o.z+.85]);
    }else{/* 꼬인 마스트·가로등 첨탑 */
      const h=o.h0*.92+R()*o.h1*.45,a=(R()-.5)*o.lean*2.0;
      const gt=new T.BoxGeometry(o.w0*.30,h,1.0);gt.translate(0,h/2,0);gt.rotateZ(a);gt.translate(x,by,o.z);put(gt,o.lo,o.hi,by+h);
      const tx=x-Math.sin(a)*h,ty=by+Math.cos(a)*h;
      const gh=new T.ConeGeometry(o.w0*.34,h*.17,4).rotateY(Math.PI/4);gh.translate(0,h*.085,0);gh.rotateZ(a*1.5);gh.translate(tx,ty,o.z);put(gh,o.roofLo,o.roofHi,ty+h*.17);
      if(R()<.7)wins.push([tx,ty-h*.06,o.z+.8]);
    }
  }
  /* 굽이치는 낮은 언덕 커튼: 밑동은 안개, 능선만 안개 너머로 */
  if(o.hillH){const N=Math.round((o.x1-o.x0)/1.6),yb=by-3.2;const P1=R()*6.28,P2=R()*6.28;
    const hp=x=>o.hillH*(0.50+0.30*Math.sin(x*.085+P1)+0.16*Math.sin(x*.21+P2));
    for(let i=0;i<N;i++){const x0=o.x0+(o.x1-o.x0)*i/N,x1=o.x0+(o.x1-o.x0)*(i+1)/N,y0=by+hp(x0),y1=by+hp(x1);
      const pos=[x0,yb,o.z+1.5,x1,yb,o.z+1.5,x1,y1,o.z+1.5,x0,y0,o.z+1.5];
      const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
      parts.push(farTag(paint(g,o.roofLo,o.hi,yb,by+o.hillH),o.hz,o.mist,by+o.hillH))}}
  return {geo:merge(parts,FK),wins};
}

/* ---------- 하늘: 보랏빛 밤 + 분홍 지평선 빛 + 별 두 겹 + 수채화 구름 ---------- */
function skyMesh(){const U={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.skyGlow)},uHaze:{value:lin(PAL.seaHaze)},uT:{value:0}};
  const m=new T.Mesh(new T.SphereGeometry(120,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uHaze;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.025,0.028,y));
k=mix(k,uMid,smoothstep(0.02,0.10,y));
k=mix(k,uTop,smoothstep(0.09,0.30,y));
/* 지평선 바로 위의 분홍 빛무리(원작의 분홍 해 기운) — 낮은 띠에만 */
float q=max(dot(d,normalize(vec3(0.02,0.075,-1.0))),0.0);
float hg=smoothstep(0.078,0.012,y);
k=mix(k,uGlow,pow(q,4.0)*0.24*hg);
k+=uGlow*pow(q,22.0)*0.12*hg;
/* 수채화 번짐 얼룩 */
float n1=sin(d.x*4.6+0.7+uT*0.012)+sin(d.y*6.2+d.z*3.1)+0.6*sin(d.z*5.0+2.0);
k=mix(k,uMid,smoothstep(0.10,1.0,n1*0.33+0.5)*0.10*smoothstep(0.0,0.10,y));
float n2=sin(d.x*3.1+d.y*5.0+1.9)+sin(d.z*4.2+0.4)+0.5*sin(d.y*8.0+uT*0.02);
k=mix(k,uHor,smoothstep(0.42,1.0,n2*0.33+0.5)*0.14*smoothstep(0.01,0.05,y)*(1.0-smoothstep(0.055,0.12,y)));
/* 낮게 흐르는 보랏빛 꿈구름 띠 */
float w1=sin(d.x*8.5+d.y*15.0+uT*0.03)*0.5+0.5;float w2=sin(d.x*19.0-d.y*10.0+1.3-uT*0.022)*0.5+0.5;
float band=smoothstep(0.52,0.94,w1*w2);
k=mix(k,vec3(0.16,0.06,0.30),band*0.22*smoothstep(0.008,0.04,y)*(1.0-smoothstep(0.07,0.17,y)));
/* 종이·캔버스 결 */
k*=.972+.056*h21(floor(gl_FragCoord.xy*vec2(0.6,0.6)));
/* 별 두 겹(반짝임) — 지평선 아래로는 흐려진다 */
float up=smoothstep(0.015,0.15,y);
vec3 g=d*95.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.15,0.0,dd)*step(0.53,rn);
float tw=0.68+0.32*sin(uT*1.7+rn*43.0);
k+=mix(vec3(0.80,0.84,1.0),vec3(1.0,0.86,0.95),h21(c.xy))*st*tw*(0.42+rn*0.62)*up;
vec3 g2=d*36.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float dd2=length(f2-o2);float s2=smoothstep(0.085,0.0,dd2)*step(0.70,r2);
float tw2=0.76+0.24*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.86,0.88,1.0),vec3(1.0,0.84,0.94),h21(c2.xy))*s2*tw2*1.05*up;
/* 지평선 아래는 어두운 밤빛 */
k=mix(k,uTop*0.55,smoothstep(-0.045,-0.085,y));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));m.name="e1look";m.renderOrder=-50;m.frustumCulled=false;return m}

/* ---------- 안개 띠: 가우시안이라 직선 가장자리가 없다 ---------- */
function hazeMesh(w,h,cD,cC,a0){const U={uC:{value:lin(cC)},uD:{value:lin(cD)},uT:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(w,h,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:U,
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uC;uniform vec3 uD;uniform float uT;varying vec2 vU;
void main(){float y=vU.y+0.02*sin(vU.x*37.0+uT*0.18)+0.008*sin(vU.x*91.0+1.3-uT*0.12);
float a=${a0.toFixed(2)}*exp(-pow((y-0.46)/0.135,2.0));
float br=0.88+0.12*sin(vU.x*19.0+y*7.0+uT*0.2);
vec3 c=mix(uD,uC,smoothstep(0.28,0.64,y))*br;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}));m.name="e1look";m.renderOrder=-8;m.frustumCulled=false;m.userData.U=U;return m}

/* ---------- 안개 바다(마을 거리): 가까움=보랏빛 조약돌, 멀수록 보랏빛 안개 → 분홍 지평선 빛으로 완전히 녹는다 ---------- */
function seaMesh(L){const W=L.W+170,H=96.4,cz=-0.62-H/2;
  const g=new T.PlaneGeometry(W,H,4,1).rotateX(-Math.PI/2);
  const U={uNear:{value:lin(PAL.seaNear)},uMid:{value:lin(PAL.seaMid)},uHaze:{value:lin(PAL.seaHaze)},uHor:{value:lin(PAL.seaHor)},uMist:{value:lin(PAL.mist)},uGlow:{value:lin(PAL.skyGlow)},uPoolCol:{value:lin("#ffb45c")},
    uPool:{value:null},uPoolW:{value:L.W},uT:{value:0}};
  const m=new T.Mesh(g,new T.ShaderMaterial({fog:false,depthWrite:true,uniforms:U,
    vertexShader:"varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform vec3 uNear;uniform vec3 uMid;uniform vec3 uHaze;uniform vec3 uHor;uniform vec3 uMist;uniform vec3 uGlow;uniform vec3 uPoolCol;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;varying vec3 vW;
float sh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){float z=-vW.z;float d=clamp((z-0.7)/86.0,0.0,1.0);
vec3 c=mix(uNear,uMid,smoothstep(0.0,0.11,d));
/* 조약돌 결 (가까운 거리에서만) */
float cf=1.0-smoothstep(0.10,0.30,d);
if(cf>0.001){
 vec2 q=vec2(vW.x*1.25+0.3,z*1.75);float row=floor(q.y);q.x+=fract(row*0.37)*0.5;
 vec2 id=vec2(floor(q.x),row);vec2 f=fract(q)-0.5;float dd=length(f*vec2(1.0,1.22));
 vec3 st=c*(0.72+0.5*sh(id));
 st*=1.0+0.25*(1.0-smoothstep(0.0,0.30,dd));
 st=mix(st,c*0.42,smoothstep(0.36,0.47,dd));
 st=mix(st,vec3(0.03,0.09,0.03),step(0.94,sh(id+5.0))*smoothstep(0.34,0.46,dd)*0.5);
 c=mix(c,st,cf);
}
/* 낮게 깔린 보랏빛 안개 물결 */
float n=sin(vW.x*0.24+z*0.21+uT*0.10)+sin(vW.x*0.51-z*0.33+1.3-uT*0.07)*0.6+sin(z*0.9+uT*0.05)*0.35;
c=mix(c,uMist,clamp(n*0.22+0.12,0.0,1.0)*smoothstep(0.02,0.14,d)*(1.0-smoothstep(0.16,0.40,d))*0.42);
/* 먼 쪽은 안개 → 지평선 분홍빛으로 완전히 녹인다 */
c=mix(c,uHaze,smoothstep(0.14,0.46,d));
c=mix(c,uHor,smoothstep(0.46,0.94,d));
/* 등불 빛웅덩이 (1D 텍스처, 추가 드로우콜 0) */
vec4 pl=texture2D(uPool,vec2(clamp(vW.x/uPoolW,0.003,0.997),0.5));
float pf=exp(-pow((z-7.6)/2.7,2.0))*(1.0-smoothstep(0.12,0.30,d));
c+=uPoolCol*(pl.r+pl.g*0.7)*pf*(0.84+0.16*sin(uT*2.0+vW.x*0.6))*0.55;
/* 반짝이는 이슬·별가루 */
vec2 dq=vW.xz*1.9;vec2 cid=floor(dq);vec2 cfp=fract(dq)-0.5;float dsp=length(cfp-(vec2(sh(cid+1.3),sh(cid+2.7))-0.5)*0.6);
float tw=0.5+0.5*sin(uT*2.2+vW.x*3.1+z*1.7);
c+=mix(uGlow,vec3(0.72,0.9,0.55),sh(cid+4.4))*smoothstep(0.09,0.0,dsp)*step(0.90,sh(cid+5.1))*tw*cf*0.55;
gl_FragColor=vec4(c,1.0);
#include <encodings_fragment>
}`}));m.name="e1look";m.position.set(L.W/2,1.35,cz);m.frustumCulled=false;return{m,U}}
function poolTex(L,entries){const N=512,data=new Uint8Array(N*4);
  for(let i=0;i<N;i++){const x=(i+.5)/N*L.W;let g1=0,g2=0;
    for(let k=0;k<entries.length;k++){const e=entries[k],dx=x-e[0];if(dx>e[1]*3||dx<-e[1]*3)continue;const v=e[2]*Math.exp(-dx*dx/(2*e[1]*e[1]));if(e[3]===1)g1+=v;else g2+=v}
    data[i*4]=Math.min(255,Math.round(255*Math.min(1,g1)));data[i*4+1]=Math.min(255,Math.round(255*Math.min(1,g2)));data[i*4+2]=0;data[i*4+3]=255}
  const t=new T.DataTexture(data,N,1,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;A.keepTex(t);return t}

/* ---------- 마을 건물 부품(로컬 좌표: 바닥 y=0) ---------- */
function houseLocal(R,w,h,d){const parts=[],glows=[];
  parts.push(zpart(new T.BoxGeometry(w+.26,.5,d+.26).translate(0,.25,0),0,"#3e3e54","#6c6c88",0,.5));
  parts.push(zpart(new T.BoxGeometry(w,h,d).translate(0,.5+h/2,0),1,"#8a5e3a","#c99a60",.5,.5+h));
  [-1,1].forEach(sx=>[-1,1].forEach(sz=>parts.push(zpart(new T.BoxGeometry(.3,h,.3).translate(sx*w/2,.5+h/2,sz*d/2),4,"#4a3220","#7a5230",.5,.5+h))));
  for(let i=0;i<4;i++){const k=i/4,sw=w+.62-k*(w+.62)*.9;parts.push(zpart(new T.BoxGeometry(sw,.33,d+.5).translate(0,.5+h+.17+i*.32,0),2,i>1?"#4a2c44":"#3a2236",i>1?"#6a4260":"#56324c",.5+h,.5+h+1.4));}
  parts.push(zpart(new T.BoxGeometry(.7,1.15,.09).translate(-w*.18,.5+.58,d/2+.03),4,"#3e2814","#6a4424",.5,1.65));
  parts.push(zpart(new T.BoxGeometry(.66,.66,.08).translate(w*.22,.5+.95,d/2+.03),4,"#2a1c14","#46301e",0,1));
  glows.push(tint(new T.BoxGeometry(.48,.48,.06).translate(w*.22,.5+.95,d/2+.055),"#ffc860"));
  const wins=[[w*.22,.5+.95,d/2+.12]];
  /* 삐뚤어진 작은 창 하나 더 */
  if(R()<.6){const wx=-w*.05,wy=.5+h*.46;parts.push(zpart(new T.BoxGeometry(.46,.5,.08).translate(wx,wy,d/2+.03),4,"#2a1c14","#46301e",0,1));glows.push(tint(new T.BoxGeometry(.32,.36,.06).translate(wx,wy,d/2+.055),"#ffb652"));wins.push([wx,wy,d/2+.12]);}
  return {parts,glows,wins};
}
function towerLocal(R,w,h,rh){const parts=[],glows=[],wins=[];
  parts.push(zpart(new T.BoxGeometry(w*1.16,.7,w*1.16).translate(0,.35,0),0,"#3c3c52","#68688a",0,.7));
  let y=.7,cw=w;const segs=3,sh=(h-.7)/segs;
  for(let s=0;s<segs;s++){
    parts.push(zpart(new T.BoxGeometry(cw,sh,cw).translate(0,y+sh/2,0),3,"#3a2050","#6e3a8a",y,y+sh));
    parts.push(zpart(new T.BoxGeometry(cw+.16,.1,cw+.16).translate(0,y+sh+.05,0),3,"#4a2c62","#8a54a8",y,y+sh+.1));
    if(s>0){parts.push(zpart(new T.BoxGeometry(.44,.56,.07).translate(0,y+sh*.52,cw/2+.015),4,"#201628","#38283f",0,1));glows.push(tint(new T.BoxGeometry(.3,.4,.06).translate(0,y+sh*.52,cw/2+.05),"#ffb95e"));wins.push([0,y+sh*.52,cw/2+.12]);}
    y+=sh+.1;cw*=.86;
  }
  parts.push(zpart(new T.ConeGeometry(cw*.64,rh,4).rotateY(Math.PI/4).translate(0,y+rh/2,0),2,"#26122c","#5a3064",y,y+rh));
  parts.push(zpart(new T.BoxGeometry(.12,.42,.12).translate(0,y+rh+.2,0),4,"#2a1c30","#5a4068",0,1));
  return {parts,glows,wins};
}
const dObj=new T.Object3D();
function buildM(x,y,z,yaw,tilt,s){dObj.rotation.order="YXZ";dObj.position.set(x,y,z);dObj.rotation.set(0,yaw,tilt);dObj.scale.setScalar(s);dObj.updateMatrix();return dObj.matrix.clone()}

/* ---------- 소품: 덤불 · 등불 기둥 · 벽등불 기둥 ---------- */
function bushGeo(){const p=[];const ball=(r,x,y,z)=>p.push(paint(new T.IcosahedronGeometry(r,1).translate(x,y,z),"#1e3c26","#4e8a48",0,.9));
  ball(.52,0,.42,0);ball(.40,-.42,.32,.10);ball(.38,.42,.34,-.06);ball(.3,.04,.74,.06);
  return merge(p)}
function lampPostGeo(){const p=[];
  p.push(paint(new T.BoxGeometry(.34,.12,.34).translate(0,.06,0),"#2a1c30","#4a3458",0,.12));
  p.push(paint(new T.CylinderGeometry(.055,.085,2.35,6).translate(0,1.27,0),"#33203c","#5e3e72",.1,2.4));
  p.push(paint(new T.CylinderGeometry(.04,.05,.8,6).rotateZ(.5).translate(.17,2.55,0),"#33203c","#5e3e72",2.2,2.9));
  p.push(paint(new T.BoxGeometry(.5,.05,.05).translate(.42,2.86,0),"#2a1c30","#4a3458",2.8,2.9));
  p.push(paint(new T.BoxGeometry(.03,.16,.03).translate(.60,2.75,0),"#22162a","#3a2a48",2.6,2.9));
  p.push(paint(new T.ConeGeometry(.16,.13,6).translate(.60,2.62,0),"#2a1c30","#5e3e72",2.5,2.75));
  return merge(p)}
function lampCoreGeo(){return merge([paint(new T.CylinderGeometry(.10,.085,.30,6).translate(.60,2.42,0),"#ffb050","#fff0c0",2.2,2.6)])}
function torchPoleGeo(){const p=[];
  p.push(paint(new T.BoxGeometry(.3,.12,.3).translate(0,.06,0),"#2a1c30","#4a3458",0,.12));
  p.push(paint(new T.CylinderGeometry(.05,.08,4.02,6).translate(0,2.05,0),"#2c1c34","#5a3a6e",.1,4.0));
  p.push(paint(new T.BoxGeometry(.05,.05,.42).translate(0,4.12,.14),"#2a1c30","#4a3458",4.0,4.2));
  p.push(paint(new T.BoxGeometry(.03,.14,.03).translate(0,4.04,.29),"#22162a","#3a2a48",3.9,4.2));
  return merge(p)}

/* ---------- 뒤 풍경: 하늘 · 먼 마을 실루엣 · 안개 바다 · 마을 ---------- */
function buildWorldScenery(def){
  const W3=A.W3,L=A.L,R=rand(5201),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,floatH:[],spots:[],winP:[],halos:[],pool:[]};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘 */
  const sky=skyMesh();W3.group.add(sky);S.sky=sky;S.skyU=sky.material.uniforms;

  /* 먼 마을 실루엣 세 줄: 멀수록 안개(분홍에 가까움)가 짙고, 밑동은 그 거리의 안개색으로 완전히 녹는다 */
  const rows=[
    {z:-86,seed:11,gap:14.0,h0:9.2,h1:15.5,w0:1.5,w1:2.6,lean:.16,hz:.70,mist:.86,lo:"#41186a",hi:"#7a3aa6",roofLo:"#36145a",roofHi:"#6a2f96",haze:"#a8388f",f:.90,fy:.34,wsize:1.0,hillH:2.6,mlo:1.35,mhi:9.5},
    {z:-58,seed:23,gap:10.0,h0:5.2,h1:9.0,w0:1.4,w1:2.3,lean:.20,hz:.52,mist:.82,lo:"#33145a",hi:"#6e349c",roofLo:"#2a0f4a",roofHi:"#5c2a86",haze:"#933193",f:.935,fy:.40,wsize:1.05,hillH:2.0,mlo:1.35,mhi:6.6},
    {z:-32,seed:37,gap:8.2,h0:3.4,h1:6.2,w0:1.15,w1:1.95,lean:.24,hz:.26,mist:.78,lo:"#241040",hi:"#5e2a86",roofLo:"#1e0c36",roofHi:"#4e2274",haze:"#833097",f:.965,fy:.46,wsize:1.1,hillH:.9,mlo:1.35,mhi:4.2},
  ];
  S.rows=[];
  rows.forEach((o,ri)=>{
    const fm=farMat({haze:o.haze,lo:o.mlo,hi:o.mhi});
    const row=villageRowGeo({z:o.z,seed:o.seed,gap:o.gap,x0:-46,x1:L.W+50,base:-.9,h0:o.h0,h1:o.h1,w0:o.w0,w1:o.w1,lean:o.lean,hz:o.hz,mist:o.mist,lo:o.lo,hi:o.hi,roofLo:o.roofLo,roofHi:o.roofHi,hillH:o.hillH});
    const m=new T.Mesh(row.geo,fm);m.name="e1look";m.renderOrder=-16;m.frustumCulled=false;
    const grp=new T.Group();grp.name="e1look";grp.add(m);
    if(row.wins.length){const n=row.wins.length,a=new Float32Array(n*3),c=new Float32Array(n*3),warm=lin("#ffb45c"),pink=lin("#ff9ad8"),cT=new T.Color;
      row.wins.forEach((p,i)=>{a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2];cT.copy(i%3===1?pink:warm).multiplyScalar(.6+R()*.4);c[i*3]=cT.r;c[i*3+1]=cT.g;c[i*3+2]=cT.b});
      const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(a,3));pg.setAttribute("color",new T.BufferAttribute(c,3));
      const pts=new T.Points(pg,new T.PointsMaterial({map:glowTex(),size:o.wsize*1.35,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
      pts.name="e1look";pts.frustumCulled=false;grp.add(pts);S.rows.push(pts)}
    W3.group.add(grp);addLayer(grp,o.f,-.9,o.fy);
  });

  /* 안개 띠: 지평선 근처에만 낮게 깔리는 보랏빛-분홍 안개. 가우시안이라 직선 가장자리가 없다 */
  const hz0=hazeMesh(L.W+260,8,"#4a1c70","#7a2c94",.42);hz0.position.set(L.W/2-130,2.5,-19);W3.group.add(hz0);addLayer(hz0,.985,2.5,.42);S.hz0=hz0;
  const hz1=hazeMesh(L.W+320,14,"#5a2288","#963290",.46);hz1.position.set(L.W/2-160,2.9,-36);W3.group.add(hz1);addLayer(hz1,.97,2.9,.42);S.hz1=hz1;
  const hz2=hazeMesh(L.W+360,20,"#6a2894","#a03895",.40);hz2.position.set(L.W/2-180,3.9,-56);W3.group.add(hz2);addLayer(hz2,.955,3.9,.34);S.hz2=hz2;
  const hz3=hazeMesh(L.W+400,26,"#8a3498","#a8388f",.36);hz3.position.set(L.W/2-200,5.4,-76);W3.group.add(hz3);addLayer(hz3,.94,5.4,.28);S.hz3=hz3;

  /* 안개 바다(마을 거리): 발판 뒤에서 시작해 지평선 분홍빛으로 녹는다 */
  const sea=seaMesh(L);W3.group.add(sea.m);S.sea=sea.m;S.seaU=sea.U;

  /* ---------- 마을: 기운 나무집 · 탑 · 거꾸로 뜬 집 · 덤불 · 등불 ---------- */
  const houseM=houseMat();S.houseM=houseM;
  const glowM=new T.MeshBasicMaterial({vertexColors:true});
  const stat={parts:[],glows:[]},shadows=[],bushes=[],lamps=[],lampCores=[],poles=[],lampHalos=[],torchHalos=[];
  const addB=(gb,m4)=>{gb.parts.forEach(g=>{g.applyMatrix4(m4);stat.parts.push(g)});gb.glows.forEach(g=>{g.applyMatrix4(m4);stat.glows.push(g)});return gb.wins||[]};
  const vTmp=new T.Vector3();
  /* 기운 나무집 한 줄 (거리 왼쪽 뒤) */
  let hi=0;
  for(let x=8.6+R()*2.2;x<191;x+=9.6+R()*4.4,hi++){
    const w=2.9+R()*.8,h=1.85+R()*.6,d=2.1+R()*.3;
    const gb=houseLocal(R,w,h,d);
    const yaw=(R()-.5)*.5,tilt=(hi%2?1:-1)*(.05+R()*.11),s=.92+R()*.3,z=-6.3-(hi%3)*.72-R()*.3;
    const m4=buildM(x,1.35,z,yaw,tilt,s);
    const wins=addB(gb,m4);
    wins.forEach((p,i)=>{vTmp.set(p[0],p[1],p[2]).applyMatrix4(m4);S.winP.push([vTmp.x,vTmp.y,vTmp.z]);if(i===0&&hi%2===0)S.spots.push({x:vTmp.x,y:vTmp.y-.1,z:.4,col:0xffb45c,i:.5})});
    const wl=Math.cos(yaw)*w*s;shadows.push({x,y:1.357,z:z+.6,s:1,w:wl*1.55,h:(d+2.4)*s*.95,k:1});
    S.pool.push([x,1.35+wl*.22,1.0,1]);
  }
  /* 마을 안팎의 기운 탑들 (원작처럼 24칸 간격, 체크포인트 x94.5 앞 탑은 그 왼쪽 x87 자리에) */
  const towerXs=[15,39,63,87,111,135,159,183];
  towerXs.forEach((tx,i)=>{
    const tw=1.7+R()*.4,th=4.4+R()*1.5,rh=.9+R()*.45;
    const gb=towerLocal(R,tw,th,rh);
    const z=-14.0-R()*2.8,yaw=(R()-.5)*.36,tilt=(i%2?1:-1)*(.04+R()*.09),s=1;
    const m4=buildM(tx,1.35,z,yaw,tilt,s);
    const wins=addB(gb,m4);
    wins.forEach(p=>{vTmp.set(p[0],p[1],p[2]).applyMatrix4(m4);S.winP.push([vTmp.x,vTmp.y,vTmp.z])});
    if(wins.length){vTmp.set(wins[0][0],wins[0][1],wins[0][2]).applyMatrix4(m4);S.spots.push({x:vTmp.x,y:vTmp.y,z:.4,col:0xffb45c,i:.55})}
  });
  /* 정적 마을 한 덩어리 + 창문 빛 한 덩어리 */
  if(stat.parts.length){const vm=new T.Mesh(merge(stat.parts,ZK),houseM);vm.name="e1look";vm.castShadow=false;vm.receiveShadow=false;vm.frustumCulled=false;W3.group.add(vm);S.villageM=vm}
  if(stat.glows.length){const gm=new T.Mesh(merge(stat.glows,["position","normal","color"]),glowM);gm.name="e1look";gm.frustumCulled=false;W3.group.add(gm);S.villageGlow=gm}

  /* 거꾸로 떠다니는 집들 (원작의 상징) + 보랏빛 빛망울 — 원작처럼 24~32칸 간격이라 체크포인트(94.5) 으로도 한 채(98)가 걸린다 */
  const fxs=[15.5,46,74,98,126,152,181];
  const gt=glowTex();
  fxs.forEach((fx,i)=>{
    const w=2.55+R()*.4,h=1.65+R()*.3,d=2.0;
    const gb=houseLocal(R,w,h,d);
    const g=new T.Group();g.name="e1look";
    const hm=new T.Mesh(merge(gb.parts,ZK),houseM);hm.name="e1look";hm.frustumCulled=false;g.add(hm);
    const gm=new T.Mesh(merge(gb.glows,["position","normal","color"]),glowM);gm.name="e1look";gm.frustumCulled=false;g.add(gm);
    const sp=new T.Sprite(new T.SpriteMaterial({map:gt,color:lin("#c060ff"),transparent:true,opacity:.30,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
    sp.scale.set(5.4,5.4,1);sp.position.set(0,.5+h*.55,.9);g.add(sp);
    const s=.95+R()*.3,yaw=(R()-.5)*.6,tilt=(R()-.5)*.36;
    g.rotation.order="YXZ";g.rotation.set(0,yaw,Math.PI+tilt);g.scale.setScalar(s);
    const fy=10.2+R()*1.9,fz=-12.8-R()*2.6;
    g.position.set(fx,fy,fz);W3.group.add(g);
    S.floatH.push({g,x:fx,y:fy,z:fz,s,yaw,tilt,ph:R()*6.28,sp,v:(R()<.5?-1:1)*(.10+R()*.08)});
  });

  /* 덤불 (초록 점박이 덩불) */
  const bushM=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:.2});
  for(let x=2.4;x<L.W-2;x+=2.6+R()*2.6){
    if(low&&R()<.45)continue;
    const z=-5.9-R()*3.6,s=.42+R()*.62;
    bushes.push({x,y:1.35,z,s,a:R()*1.2,k:.72+R()*.3});
    shadows.push({x,y:1.357,z,s:1,w:s*3.0,h:s*2.1,k:.9});
  }
  field(bushGeo(),bushM,bushes,{r:1.6,W:48,recv:false,cast:false});

  /* 등불 기둥 (거리) — 기운 나무 기둥 + 주황 유리 등불 + 빛망울 */
  for(let x=9.5;x<L.W-5;x+=9.0+R()*4.6){
    if(Math.abs(x-94.5)<2.6||Math.abs(x-188.5)<3.0)continue;
    const s=.9+R()*.22,a=(R()-.5)*.5,z=-6.0-R()*.55;
    lamps.push({x,y:1.35,z,s,a,k:.95+R()*.1});
    const lx=x+.6*s*Math.cos(a),lz=z-.6*s*Math.sin(a);
    lampCores.push({x,y:1.35,z,s,a,k:1});
    lampHalos.push([lx,1.35+2.42*s,lz+.05,lin("#ffb45c")]);
    S.spots.push({x:lx,y:1.35+2.5*s,z:.4,col:0xffb050,i:.95});
    shadows.push({x,y:1.357,z,s:.72,w:1.0,h:.9,k:1});
  }
  field(lampPostGeo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.24}),lamps,{r:1.8,W:56,recv:false,cast:false});
  field(lampCoreGeo(),new T.MeshBasicMaterial({vertexColors:true}),lampCores,{r:1.4,W:56,recv:false});

  /* 원작 벽등불(엔진이 y=5.3, z=-1.3 에 매단다)을 받치는 기운 등불 기둥: 바닥에서 등불까지 올라가 애매하게 뜨지 않게 */
  (L.wtorches||[]).forEach(t=>{
    poles.push({x:t.x,y:1.35,z:-1.55,s:1,a:0,k:1});
    torchHalos.push([t.x,t.y+.3,-1.12,lin("#ffa24a")]);
  });
  if(poles.length)field(torchPoleGeo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.24}),poles,{r:2.2,W:80,recv:false,cast:false});

  /* 접지 그림자 */
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,color:0xffffff});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:2.0,W:70,recv:false})}

  /* 빛망울 점 목록: 창문 · 등불 기둥 · 벽등불 */
  const mkPts=(list,size,op,defCol)=>{if(!list.length)return null;const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);
    list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];const c=p[3]||defCol;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const pt=new T.Points(g,m);pt.name="e1look";pt.frustumCulled=false;S.group.add(pt);return pt};
  const cw=lin("#ffb85c");
  S.halos.push({p:mkPts(S.winP,1.85,.50,cw),base:.50,sp:1.6});
  S.halos.push({p:mkPts(lampHalos,2.35,.72,cw),base:.72,sp:2.0});
  S.halos.push({p:mkPts(torchHalos,2.6,.66,cw),base:.66,sp:1.8});
  S.halos=S.halos.filter(h=>h.p);

  /* 반딧불·별가루: 연노랑(원작) + 라일락 + 호박빛 */
  const nM=low?44:96,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM*2);
  const cols=[PAL.fire,"#e4b8ff","#ffd27a","#d8ff70","#c9a2ff"].map(lin);
  for(let i=0;i<nM;i++){mp[i*3]=-10+R()*(L.W+20);mp[i*3+1]=2.2+R()*7.6;mp[i*3+2]=-1.1-R()*8.5;const c=cols[(R()*cols.length)|0],b=.55+R()*.45;mc[i*3]=c.r*b;mc[i*3+1]=c.g*b;mc[i*3+2]=c.b*b;mv[i*2]=.0014+R()*.0026;mv[i*2+1]=R()*6.28}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.BufferAttribute(mp,3));mg.setAttribute("color",new T.BufferAttribute(mc,3));
  S.fire=new T.Points(mg,new T.PointsMaterial({map:gt,size:.30,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.fire.name="e1look";S.fire.frustumCulled=false;S.group.add(S.fire);S.fireV=mv;
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 발판 본체: 보랏빛 벽돌 / 벽돌 블록: 붉은벽돌 */
  const wall=brickMat({a:V(PAL.brickA),b:V(PAL.brickB),c:V(PAL.brickC),moss:V(PAL.brickMoss),gap:V(PAL.brickGap),w:.5,h:.25},"wall");
  const brick=brickMat({a:V("#62332f"),b:V("#783f38"),c:V("#8a4c42"),moss:V("#33603a"),gap:V("#26151c"),w:.5,h:.25},"brick");
  const oldBrick=W3.brickMat;
  W3.group.traverse(o=>{if(o.name==="e1look")return;
    if(o.isInstancedMesh&&o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
    if(o===W3.capMesh){o.visible=false}});
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===oldBrick)m.material=brick}
  W3.brickMat=brick;

  /* 잔디 발판 윗면: 풀잎 결 + 드문 꿈꽃 (깨진 블록은 capSync 로 숨긴다) */
  const caps=[[],[],[]],cR=rand(9);
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.90+cR()*.18,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});

  /* 움직이는 발판: 보랏빛 판금 + 금빛 테두리 */
  const trimM=A.std({color:lin("#d9b2ff"),roughness:.42,metalness:.34,envMapIntensity:.5});
  const moveTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#4a2c40";g.fillRect(0,0,256,64);
    const R2=rand(5);for(let i=0;i<70;i++){g.fillStyle="rgba(20,10,26,"+(0.08+R2()*.16)+")";g.fillRect(0,R2()*64,256,1+R2()*1.8)}for(let i=0;i<280;i++){g.fillStyle="rgba(200,160,220,"+(0.03+R2()*.07)+")";g.fillRect(R2()*256,R2()*64,R2()*12+2,1.2)}
    for(let x=0;x<256;x+=42){g.fillStyle="rgba(24,12,30,.5)";g.fillRect(x,0,2,64)}
    g.strokeStyle="#d9b2ff";g.lineWidth=5;g.strokeRect(8,8,240,48);g.strokeStyle="rgba(255,228,255,.55)";g.lineWidth=2;g.strokeRect(15,15,226,34);
    /* 가운데 보랏빛 마름모 등불 무늬 */
    g.fillStyle="#ffd0f0";g.beginPath();g.moveTo(128,16);g.lineTo(144,32);g.lineTo(128,48);g.lineTo(112,32);g.closePath();g.fill();
    g.fillStyle="#8a3c8c";g.beginPath();g.moveTo(128,24);g.lineTo(136,32);g.lineTo(128,40);g.lineTo(120,32);g.closePath();g.fill();
    [30,226].forEach(x=>{g.fillStyle="#ffcf8a";g.beginPath();g.arc(x,32,4,0,7);g.fill()});
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const moveM=A.std({color:16777215,map:moveTex,roughness:.86,envMapIntensity:.22});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07,.06)}catch(e){}
    mesh.material=moveM;mesh.children.forEach(c=>{if(c.isMesh){c.material=trimM;c.geometry=new T.BoxGeometry(.08,.3,1.12)}}) });

  /* 등불 빛웅덩이 1D 텍스처 → 안개 바다 셰이더에 굽는다 */
  S.poolTex=poolTex(L,S.pool);
  if(S.seaU){S.seaU.uPool.value=S.poolTex;S.seaU.uPoolW.value=L.W}

  /* 등불·창문 실광원(가까운 8개) */
  if(S.spots&&S.spots.length)W3.lightSpots=W3.lightSpots.concat(S.spots);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#0d0426");A.scene.fog.color.copy(HZC);
  light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#cdbcff"));LT.moon.intensity=.98;
  LT.hemi.color.copy(lin("#9484ea"));LT.hemi.groundColor.copy(lin("#3c2458"));LT.hemi.intensity=.50;
  LT.amb.color.copy(lin("#5a4a9a"));LT.amb.intensity=.20;
  LT.key.color.copy(lin("#ffc9f4"));LT.key.intensity=.44;
  LT.rim.color.copy(lin("#ff8fdc"));LT.rim.intensity=1.02;
  A.renderer.toneMappingExposure=1.0}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 잔디 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 하늘·안개·등불·반딧불·거꾸로 집을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  if(S.sky){S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t}
  if(S.hz0)S.hz0.material.uniforms.uT.value=t;if(S.hz1)S.hz1.material.uniforms.uT.value=t;if(S.hz2)S.hz2.material.uniforms.uT.value=t;if(S.hz3)S.hz3.material.uniforms.uT.value=t;
  if(S.seaU)S.seaU.uT.value=t;
  if(S.capM&&S.capM.userData.P)S.capM.userData.P.uT.value=t;
  if(S.halos)S.halos.forEach((h,i)=>{h.p.material.opacity=h.base*(0.86+0.14*Math.sin(t*h.sp+i*1.7))});
  if(S.rows)S.rows.forEach((p,i)=>{p.material.opacity=.46+.14*Math.sin(t*(1.1+i*.5)+i*2)});
  if(S.floatH)S.floatH.forEach(f=>{f.g.position.y=f.y+Math.sin(t*.72+f.ph)*.17;f.g.position.x=f.x+Math.sin(t*.23+f.ph)*f.v;f.g.rotation.z=Math.PI+f.tilt+Math.sin(t*.34+f.ph)*.035;f.g.rotation.y=f.yaw+Math.sin(t*.21+f.ph)*.06});
  if(S.fire){const a=S.fire.geometry.attributes.position.array,n=a.length/3,v=S.fireV;
    for(let i=0;i<n;i++){a[i*3]+=Math.sin(t*.5+v[i*2+1])*.0035;a[i*3+1]+=v[i*2];if(a[i*3+1]>10.2)a[i*3+1]=2.0;if(a[i*3]>cx+20)a[i*3]-=40;if(a[i*3]<cx-20)a[i*3]+=40}
    S.fire.geometry.attributes.position.needsUpdate=true;S.fire.material.opacity=.70+.16*Math.sin(t*1.7)}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+7;A.scene.fog.far=cam.d+44;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.02,.985,1.06],sat:1.12,con:1.05,vig:.24,bl:.42,th:.86,lift:[.004,.0,.02]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 뒤틀린 마을 풍경만 맡는다 */
const api={on,world:buildWorldScenery,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK_E1=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const E1=make(A);
  return {
    on:d=>isDream1(d)?E1.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isDream1(d))E1.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isDream1(d)){try{m1.after&&m1.after(d)}catch(e){}E1.after(d)}else{E1.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();E1.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return E1.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return E1.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return E1.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}E1.mood&&E1.mood(k)},
    state:()=>E1.state()||(m1.state?m1.state():null)
  };
};
})();
