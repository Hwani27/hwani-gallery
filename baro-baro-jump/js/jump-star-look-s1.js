/* 지금 바로 점프 — 숨은 스테이지 S-1 '별빛 보물창고'(테마 space2, uid star-1) 전용 새 그림체 (기본 켜짐 · ?look=off/?look=0/?look=classic 이면 예전 그림체)
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 아무것도 하지 않는다(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 낮은 중력, 카메라, 난이도, 저장 데이터, 광고·결제는 건드리지 않는다.
   - S-1(별빛 보물창고): '스타 코인 45개를 모은 사람만 들어올 수 있는 숨은 방. 낮은 중력으로 떠다니며 보물을 쓸어 담자' — 황금·사파이어·청록 별빛 보물창고.
     하늘은 깊은 사파이어 남보라 밤 + 대각선으로 흐르는 금빛·청록 별의 강(은하수/별무리) + 별 세 겹 + 금가루 별 + 별자리 그림 세 개.
     데크 수평선 안개 띠 너머로 둥근 금고 문·수정 아치·보물 돔·첨탑 실루엣 두 줄이 낮게 접지(밑동은 안개로 녹는다).
     바닥은 금빛 테두리 남보라 보석 타일(셰이더) + 금빛 입술 보석 윗면(금가루 반짝임·등불 빛웅덩이).
     소품은 전부 데크 위 접지 그림자와 함께: 별보석 등불 기둥 · 금테 보물 상자 · 수정 군락 · 별자리 표지 · 미니 수정 아치 · 금빛 난간.
   - 4-2 유성우 정거장(같은 theme space2, wk space · n595 2)과 S-2(ex52)·내 스테이지(ex52)에는 켜지지 않는다(아래 isVault).
     유성 꼬리·지구·행성·돔 관측소·유리 난간(정거장 문법)은 넣지 않는다. 그림 파일은 없다(100% 절차 모양·셰이더·작은 캔버스). */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* 별빛 보물창고 한 스테이지에만. theme 이 space2 여도 4-2 유성우 정거장(wk space, n595 2)에는 절대 켜지 않는다.
   S-1 은 uid595 "star-1", wk "star", theme "space2", ex52 없음. S-2(star-2)·내 스테이지(my-1)는 ex52:1 이라 제외. 컷신(id "cut")도 제외 */
const isVault=def=>!!def&&def.id!=="cut"&&(def.uid595==="star-1"||(def.wk==="star"&&def.theme==="space2"&&!def.ex52));
function make(A){
const on=def=>STAR&&isVault(def);

/* 보물빛: 왼쪽 위 앞. 그림자·림라이트 방향 */
const SUN=[-12,10,7];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#04031a",skyMid:"#090a2e",skyLow:"#141748",skyHor:"#2c2c68",
  kGold:"#c2924a",kTeal:"#2f9a9a",kBlue:"#2c3c9a",kViolet:"#47389e",
  haze:"#35346e",hazeCool:"#232a5c",lit:"#ffe6ba",shade:"#241a54"};
const HZC=lin(PAL.haze);
let S=null;

/* ---------- 모양 만들기 (1-1 새 그림체의 merge/paint/field 문법 재사용) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));
  r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
/* 같은 모양을 W칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color,out=[];
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="s1look";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.zz||p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(8,6,30,.86)");q.addColorStop(.45,"rgba(8,6,30,.55)");q.addColorStop(1,"rgba(8,6,30,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 금빛 테두리 남보라 보석 타일 (둥근 보석 판 + 금테 + 베벨 + 반짝임) ---------- */
function jewelMat(o,key){const m=A.std({color:16777215,roughness:o.rough===undefined?.5:o.rough,metalness:o.metal===undefined?.28:o.metal,envMapIntensity:.55});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uG={value:o.gold};sh.uniforms.uGH={value:o.goldHi};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};sh.uniforms.uRd={value:o.rd||.11};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uG;uniform vec3 uGH;uniform vec3 uGap;uniform vec2 uSz;uniform float uRd;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.94+0.12*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));
vec2 id=vec2(floor(sx),row);vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-vec2(0.020);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,uRd);float ins=1.0-smoothstep(-aa,aa,d);
float bv=lbox(lp+vec2(0.030,-0.040),hs,uRd)-lbox(lp-vec2(0.030,-0.040),hs,uRd);
/* 남보라 보석 판: 타일마다 짙고 옅은 사파이어·제비꽃빛 얼룩 + 안쪽 마름모 절면 */
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.76,lh(id+7.0))*0.8);st*=0.9+0.2*lh(id+13.0);
float gem=(abs(lp.x)/max(0.001,hs.x)+abs(lp.y)/max(0.001,hs.y));
st*=0.86+0.26*smoothstep(0.25,1.35,gem);
/* 금빛 테두리 띠: 판 가장자리 안쪽을 금테로 두른다 */
float bd=smoothstep(0.052,0.028,-d);vec3 gt=mix(uG,uGH,0.35+0.55*clamp(lp.y/hs.y*0.5+0.5,0.0,1.0));
st=mix(st,gt,bd);
/* 네 귀퉁이 금 보석 못 */
vec2 cc=abs(lp)-(hs-vec2(0.072));float stud=smoothstep(0.028,0.012,length(cc));
st=mix(st,uGH,stud*0.9);
/* 가끔 반짝이는 금가루 한 점 */
float sp=smoothstep(0.035,0.0,abs(lp.x))*smoothstep(0.035,0.0,abs(lp.y))*step(0.88,lh(id+21.0));
st+=uGH*sp*0.55;
st*=1.0+clamp(-bv*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.9,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"s1jewel_"+(key||"a");return m}

/* ---------- 먼 실루엣 재질: 빛 받는 면/그늘 면 + 밑동은 안개로 완전히 녹아내린다 ---------- */
function farMat(lo,hi){const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)},uLo:{value:lo},uHi:{value:hi}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform float uLo;uniform float uHi;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.80,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.10);
float frac=smoothstep(uLo,uHi,vY);
float h=mix(vF.x+(1.0-vF.x)*vF.y,vF.x,frac);
gl_FragColor=vec4(mix(c,hz,h),frac);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 데크 윗면 한 칸: 금빛 입술 + 남보라 보석 윗면 (v=0..2 로 보석 결 다름) ---------- */
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.082],[2,1,.072],[1,3,.065]][v];return .048+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.02*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#2a2776"),topB=lin("#373294"),topC=lin("#302b82"),gold=lin("#e2aa4a"),goldHi=lin("#ffe490"),goldD=lin("#8e6228"),low=lin("#141030"),back=lin("#181640");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    [[-.665,-.030,0,0,-1,back],[-.665,.050,0,.58,-.81,topA],[-.595,.058,0,.97,-.24,topA],[-.32,.063,0,1,0,topB],[-.02,.064,0,1,0,topA],[.28,.062,0,1,0,topB],[.52,.058,0,.98,.2,topC],
     [.585,.042,0,.72,.69,gold],[.64,.012,0,.3,.95,goldHi],[.66,-.028,0,.02,1,goldD],[.645,-.05-d*.55,0,-.2,1,low],[.60,-.05-d,0,-.62,.78,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<11;k++){const a=i*12+k,b=a+12;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 보석 바닥 윗면 재질: 금가루·청록 반짝임 + 등불 빛웅덩이를 셰이더에 구워 드로우콜 0 ---------- */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  const P={uPool:{value:null},uPoolW:{value:200},uT:{value:0},uPoolCol:{value:lin("#ffcf7a")},uDew:{value:lin("#ffd98a")},uTeal:{value:lin("#8ff0e4")}};m.userData.P=P;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying float vUp;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vUp=normalize(mat3(modelMatrix)*nw).y;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;varying float vUp;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolCol;uniform vec3 uDew;uniform vec3 uTeal;
float lh2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{float top=smoothstep(0.35,0.80,vUp);
 /* 보석 판 미세 결 */
 float seam=smoothstep(0.02,0.0,abs(fract(vLw.z*1.9+0.15)-0.5)-0.47);
 diffuseColor.rgb*=0.93+0.10*lh2(floor(vec2(vLw.x*3.0,vLw.z*6.0)));
 /* 보물빛 가루: 드문 작은 금빛·청록 둥근 반짝임 */
 vec2 dq=vLw.xz*2.7; vec2 cid=floor(dq); vec2 cf=fract(dq)-0.5;
 float dd=length(cf-(vec2(lh2(cid+1.3),lh2(cid+2.7))-0.5)*0.62);
 float tw=0.55+0.45*sin(uT*2.4+vLw.x*3.3+vLw.z*2.1);
 vec3 spcol=mix(uDew,uTeal,step(0.80,lh2(cid+9.3)));
 diffuseColor.rgb+=spcol*smoothstep(0.11,0.0,dd)*step(0.88,lh2(cid+5.1))*top*0.55*tw;
 /* 등불 빛웅덩이: 1D 풀 텍스처(가로 위치) × 깊이 감쇠. 추가 메시 0 */
 vec4 pl=texture2D(uPool,vec2(clamp(vLw.x/uPoolW,0.003,0.997),0.5));
 float pf=exp(-pow((vLw.z+0.52)/0.95,2.0));
 float pulse=0.86+0.14*sin(uT*2.1+vLw.x*0.55);
 diffuseColor.rgb+=uPoolCol*(pl.r+pl.g*0.72)*pf*top*pulse*0.55;
}`)};
  m.customProgramCacheKey=()=>"s1cap";return m}

/* ---------- 먼 보물창고 실루엣: 금고 문 · 수정 아치 · 보물 돔 · 첨탑 (낮게, 밑동은 안개에 잠긴다) ---------- */
function vaultRow(R,x0,x1,z,o){
  const parts=[],glows=[];const put=(g,lo,hi,top)=>parts.push(farTag(paint(g,lo,hi,0,top),o.hz,o.mist,top));
  const goldLo="#a06a26",goldHi="#ffe2a0";
  const boxAt=(x,y0,w,h,d,lo,hi)=>{const g=new T.BoxGeometry(w,h,d||1.2);g.translate(x,y0+h/2,z);g.computeVertexNormals();put(g,lo,hi,y0+h)};
  const cylAt=(x,y0,r,h,lo,hi,seg)=>{const g=new T.CylinderGeometry(r,r,h,seg||8,1,false);g.translate(x,y0+h/2,z);g.computeVertexNormals();put(g,lo,hi,y0+h)};
  const domeAt=(x,y0,r,hm)=>{const g=new T.SphereGeometry(r,12,5,0,6.2832,0,1.571);g.scale(1,hm,0.7);g.translate(x,y0,z);g.computeVertexNormals();put(g,o.lo,o.hi,y0+r*hm)};
  /* 금빛 마름모 꼭지: 밑동을 받침 보·돔 속으로 30% 파묻어 꼭짓점만 닿는 뜬 틈 없이 단단히 설치 */
  const octa=(x,y0,r,sy,lo,hi)=>{const g=new T.OctahedronGeometry(r,0);g.scale(1,sy,1);const snk=r*sy*.30;g.translate(x,y0+r*sy-snk,z);put(g,lo,hi,y0+r*sy*2-snk)};
  const door=(x,cy,r)=>{
    const ro=new T.CylinderGeometry(r*1.16,r*1.16,.5,16,1,false);ro.rotateX(Math.PI/2);ro.translate(x,cy,z+.85);ro.computeVertexNormals();put(ro,goldLo,goldHi,cy+r*1.16);
    const di=new T.CylinderGeometry(r,r,.45,16,1,false);di.rotateX(Math.PI/2);di.translate(x,cy,z+1.0);di.computeVertexNormals();put(di,o.lo,o.hi,cy+r);
    const hu=new T.CylinderGeometry(r*.3,r*.3,.4,10,1,false);hu.rotateX(Math.PI/2);hu.translate(x,cy,z+1.22);hu.computeVertexNormals();put(hu,goldLo,goldHi,cy+r*.3);
    /* 금고 문 테두리를 따라 반짝이는 여덟 금빛 점 + 중심 열쇠 구멍 불빛 */
    for(let k=0;k<8;k++){const a=k/8*6.2832+0.39;glows.push([x+Math.cos(a)*r*.72,cy+Math.sin(a)*r*.72,z+1.5,o.glowGold])}
    glows.push([x,cy,z+1.55,o.glowGold]);
  };
  for(let x=x0+R()*o.step;x<x1;x+=o.step*(.78+R()*.46)){
    const k=R(),w=o.w0+(o.w1-o.w0)*R(),h=o.h0+(o.h1-o.h0)*R();
    if(k<.30){/* 큰 금고: 둥근 금고 문 + 금빛 처마 + 꼭대기 금 다이아몬드 */
      const r=Math.max(1.15,h*.34),bw=r*2.5;
      boxAt(x,0,bw,h*.96,1.4,o.lo,o.hi);
      boxAt(x,h*.96,bw*1.14,h*.07,1.7,goldLo,goldHi);
      boxAt(x,h*1.03,bw*.5,h*.10,1.2,o.lo,o.hi);
      octa(x,h*1.13,r*.34,1.5,goldLo,goldHi);
      cylAt(x-bw*.46,0,r*.2,h*.9,goldLo,goldHi,6);cylAt(x+bw*.46,0,r*.2,h*.9,goldLo,goldHi,6);
      door(x,h*.47,r);
      glows.push([x,h*1.13+r*.5,z+1.2,o.glowGold]);
    }else if(k<.56){/* 수정 아치: 금 받침 위 두 수정 기둥이 안쪽으로 기울며 만나는 아치 + 작은 쐐기 보석 (밑동부터 이어진다) */
      const aw=w*1.1,ah=h*.95;
      boxAt(x-aw*.52,0,aw*.26,ah*.16,1.3,goldLo,goldHi);boxAt(x+aw*.52,0,aw*.26,ah*.16,1.3,goldLo,goldHi);
      cylAt(x-aw*.52,ah*.14,aw*.15,ah*.58,o.cLo,o.cHi,6);cylAt(x+aw*.52,ah*.14,aw*.15,ah*.58,o.cLo,o.cHi,6);
      [-1,1].forEach(sx=>{const g=new T.BoxGeometry(aw*.24,ah*.30,1.1);g.rotateZ(sx*.62);g.translate(x+sx*aw*.33,ah*.82,z);put(g,o.cLo,o.cHi,ah*.99)});
      octa(x,ah*.86,aw*.085,1.5,goldLo,goldHi);
      glows.push([x,ah*.99,z+1.25,o.glowTeal]);
    }else if(k<.78||o.noD){/* 보물 돔: 금허리띠 두른 둥근 돔 + 좌우 첨탑 + 창 불빛 */
      const r=w*.48;
      cylAt(x,0,r*1.05,h*.42,o.lo,o.hi,10);
      domeAt(x,h*.42,r,.75);
      boxAt(x,h*.42,r*2.3,r*.10,1.6,goldLo,goldHi);
      octa(x,h*.42+r*.75,r*.20,1.5,goldLo,goldHi);
      cylAt(x-r*1.5,0,r*.16,h*.86,o.lo,o.hi,6);octa(x-r*1.5,h*.86,r*.14,1.4,goldLo,goldHi);
      cylAt(x+r*1.5,0,r*.16,h*.74,o.lo,o.hi,6);octa(x+r*1.5,h*.74,r*.14,1.4,goldLo,goldHi);
      for(let i=0;i<4;i++)glows.push([x-r*.66+i*r*.44,h*.22,z+1.2,o.glowTeal]);
      glows.push([x,h*.42+r*.86,z+1.6,o.glowGold]);
    }else{/* 첨탑 군집: 금 꼭지 셋 (첨탑 꼭대기에 붙은 작은 금 다이아몬드) */
      for(let i=0;i<3;i++){const off=(i-1)*w*.40,hh=h*(i===1?1:i===0?.82:.68);
        boxAt(x+off,0,w*.18,hh,1.1,o.lo,o.hi);
        octa(x+off,hh,w*.065,2.0,goldLo,goldHi);
        glows.push([x+off,hh+w*.26+0.1,z+1.0,o.glowGold]);}
    }
  }
  const geo=merge(parts,FK);
  if(o.desc){geo.translate(0,-o.desc,0);glows.forEach(g=>{g[1]-=o.desc})}
  return {geo,glows};
}

/* ---------- 별자리 그림 세 개 (금빛·청록 별 + 가는 별잇기 선) ---------- */
function constellations(R,L){
  const grp=new T.Group();grp.name="s1look";
  const pPos=[],pCol=[],lPos=[];const cGold=lin("#ffe2a8"),cTeal=lin("#9cf0e8"),cBlue=lin("#c8d8ff");
  const crown=[[-1,0],[-.62,.52],[-.2,.86],[.2,.86],[.62,.52],[1,0],[.5,-.3],[0,-.52],[-.5,-.3]],crownE=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0]];
  const gem=[[0,1],[-.66,0],[0,-1],[.66,0],[0,0]],gemE=[[0,1],[1,2],[2,3],[3,0],[0,4],[2,4],[1,4],[3,4]];
  const key=[[0,.72],[.34,.42],[.22,.04],[-.22,.04],[-.34,.42],[0,-.06],[0,-1],[.3,-.72],[0,-.86],[.26,-.92]],keyE=[[0,1],[1,2],[2,3],[3,4],[4,0],[5,6],[6,7],[6,8],[8,9]];
  const figs=[[crown,crownE,cGold],[gem,gemE,cTeal],[key,keyE,cBlue]];
  const xs=[L.W*.16,L.W*.5,L.W*.84];
  figs.forEach((f,idx)=>{const pts=f[0],ed=f[1],cc=f[2];
    const cx=xs[idx]+(R()-.5)*10,by=12.5+R()*4.5,z=-72-idx*4,s=1.55+R()*.7;
    const P=q=>[cx+q[0]*s,by+q[1]*s,z];
    pts.forEach((q,i)=>{const p3=P(q);pPos.push(p3[0],p3[1],p3[2]);const c=(i===0||i===3)?cGold:cc;pCol.push(c.r*.95,c.g*.95,c.b*.95)});
    ed.forEach(([a,b])=>{const A3=P(pts[a]),B3=P(pts[b]);lPos.push(A3[0],A3[1],A3[2],B3[0],B3[1],B3[2])});
  });
  const lg=new T.BufferGeometry;lg.setAttribute("position",new T.Float32BufferAttribute(lPos,3));
  const lines=new T.LineSegments(lg,new T.LineBasicMaterial({color:lin("#7f94d8"),transparent:true,opacity:.30,depthWrite:false,fog:false}));
  lines.renderOrder=-30;lines.frustumCulled=false;grp.add(lines);
  const pg=new T.BufferGeometry;pg.setAttribute("position",new T.Float32BufferAttribute(pPos,3));pg.setAttribute("color",new T.Float32BufferAttribute(pCol,3));
  const pm=new T.PointsMaterial({map:glowTex(),size:1.35,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false});
  const pts=new T.Points(pg,pm);pts.renderOrder=-30;pts.frustumCulled=false;grp.add(pts);
  return grp;
}

/* ---------- 소품: 별보석 등불 기둥 · 금테 보물 상자 · 수정 군락 · 별자리 표지 · 미니 수정 아치 · 금빛 난간 ---------- */
function pillarGeo(){return merge([
  paint(new T.CylinderGeometry(.16,.20,.08,8).translate(0,.04,0),"#3a2e6a","#8e84d8",0,.08),
  paint(new T.CylinderGeometry(.05,.09,1.05,8).translate(0,.58,0),"#2e3a92","#6a7ad8",.08,1.12),
  paint(new T.CylinderGeometry(.13,.13,.05,8).translate(0,.20,0),"#a06a22","#ffe08a",.17,.23),
  paint(new T.CylinderGeometry(.11,.12,.06,8).translate(0,1.10,0),"#a06a22","#ffe08a",1.07,1.14),
  paint(new T.BoxGeometry(.24,.07,.24).translate(0,1.20,0),"#8a5a20","#f2c466",1.16,1.24),
  paint(new T.OctahedronGeometry(.12,0).scale(1,1.35,1).translate(0,1.40,0),"#ffd070","#fff6d0",1.24,1.56)])}
function chestGeo(){return merge([
  paint(new T.BoxGeometry(.50,.28,.32).translate(0,.14,0),"#3a2a72","#5a48b0",0,.28),
  paint(new T.BoxGeometry(.52,.10,.34).translate(0,.32,0),"#4a368a","#7a64d8",.27,.38),
  paint(new T.BoxGeometry(.54,.045,.36).translate(0,.10,0),"#a06a22","#ffe08a",.08,.13),
  paint(new T.BoxGeometry(.54,.035,.36).translate(0,.29,0),"#b07426","#ffe490",.27,.31),
  paint(new T.BoxGeometry(.10,.12,.04).translate(0,.20,.17),"#ffd070","#fff4c8",.14,.26),
  paint(new T.OctahedronGeometry(.07,0).translate(0,.42,0),"#ffd070","#fff6d0",.36,.49)])}
function crystalGeo(){const parts=[];
  const cr=(x,z2,r,h,rz,tilt,lo,hi)=>{const g=new T.OctahedronGeometry(r,0);g.scale(1,h/(r*2),1);if(tilt)g.rotateX(tilt);if(rz)g.rotateZ(rz);g.translate(x,h*.48,z2);parts.push(paint(g,lo,hi,0,h))};
  cr(0,0,.17,.86,0,0,"#1b6a9a","#c4fff0");
  cr(-.20,.02,.11,.52,-.28,0,"#246cca","#b8dcff");
  cr(.19,.02,.10,.44,.30,.1,"#1e7aa0","#b8fff4");
  cr(.06,-.02,.07,.30,-.06,0,"#e0a84a","#fff0c0");
  return merge(parts)}
function starPostGeo(){return merge([
  paint(new T.CylinderGeometry(.13,.17,.07,8).translate(0,.035,0),"#3a2e6a","#8e84d8",0,.07),
  paint(new T.CylinderGeometry(.035,.05,1.10,6).translate(0,.60,0),"#8a5a22","#f2c466",.07,1.15),
  paint(new T.TorusGeometry(.17,.028,5,12).translate(0,1.22,0),"#b07426","#ffe490",1.02,1.42),
  paint(new T.BoxGeometry(.30,.03,.03).translate(0,1.22,0),"#b07426","#ffe490",1.20,1.24),
  paint(new T.OctahedronGeometry(.065,0).translate(0,1.22,0),"#7ff0e4","#f0fffc",1.15,1.30)])}
function archGeo(){const parts=[];
  parts.push(paint(new T.BoxGeometry(.10,.86,.14).translate(-.44,.43,0),"#2a2e7e","#6a70d8",0,.86));
  parts.push(paint(new T.BoxGeometry(.10,.86,.14).translate(.44,.43,0),"#2a2e7e","#6a70d8",0,.86));
  const l1=new T.BoxGeometry(.52,.09,.14);l1.rotateZ(.62);l1.translate(-.22,1.02,0);parts.push(paint(l1,"#2a2e7e","#7a80e0",.86,1.15));
  const l2=new T.BoxGeometry(.52,.09,.14);l2.rotateZ(-.62);l2.translate(.22,1.02,0);parts.push(paint(l2,"#2a2e7e","#7a80e0",.86,1.15));
  parts.push(paint(new T.OctahedronGeometry(.11,0).translate(0,1.26,0),"#ffd070","#fff6d0",1.14,1.40));
  parts.push(paint(new T.CylinderGeometry(.05,.05,.06,6).translate(0,1.02,0),"#ffd070","#fff6d0",.99,1.06));
  parts.push(paint(new T.BoxGeometry(.16,.06,.22).translate(-.44,.03,0),"#a06a22","#ffe08a",0,.07));
  parts.push(paint(new T.BoxGeometry(.16,.06,.22).translate(.44,.03,0),"#a06a22","#ffe08a",0,.07));
  return merge(parts)}
function railFrameGeo(){return merge([
  paint(new T.BoxGeometry(.045,.5,.045).translate(-.5,.25,0),"#8a5a22","#f2c466",0,.5),
  paint(new T.BoxGeometry(.045,.5,.045).translate(.5,.25,0),"#8a5a22","#f2c466",0,.5),
  paint(new T.BoxGeometry(1.02,.04,.06).translate(0,.49,0),"#b07426","#ffe490",.46,.52),
  paint(new T.BoxGeometry(1.0,.03,.045).translate(0,.065,0),"#8a5a22","#e8b85c",.04,.08)])}
function railGlassGeo(){return paint(new T.BoxGeometry(.94,.36,.022).translate(0,.28,0),"#3a4ab8","#9fd8ff",.08,.46)}

/* ---------- 뒤 풍경 만들기 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5101),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,motes:null,moteV:null};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="s1look";m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 깊은 사파이어 남보라 밤 + 금빛·청록 별의 강(은하수) + 별 세 겹 + 금가루 별 (한 메시·한 셰이더, 유성·행성 없음) */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uKg:{value:lin(PAL.kGold)},uKt:{value:lin(PAL.kTeal)},uKb:{value:lin(PAL.kBlue)},uKv:{value:lin(PAL.kViolet)},uHaze:{value:HZC},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(120,24,14),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uKg;uniform vec3 uKt;uniform vec3 uKb;uniform vec3 uKv;uniform vec3 uHaze;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
/* 깊은 사파이어 밤: 지평선은 남보라, 위는 거의 검푸른 인디고 */
vec3 k=mix(uLow,uMid,smoothstep(-0.22,0.02,y));k=mix(k,uTop,smoothstep(0.06,0.26,y));
/* 별의 강(은하수): 대각선으로 흐르는 금빛·청록 별무리 두 갈래 */
float b1=exp(-pow((y-0.04-d.x*0.34)*4.4,2.0));
float b2=exp(-pow((d.x-0.05+y*0.55-0.10)*4.0,2.0))*smoothstep(-0.02,0.10,y);
float n1=0.5+0.5*sin(d.x*5.2+d.z*3.8+sin(y*4.4)*2.0);
float n2=0.5+0.5*sin(d.x*10.0-d.y*6.0+d.z*6.0+1.7);
float n3=0.5+0.5*sin(d.x*2.4+d.y*3.0+d.z*1.8+0.5);
float cl=smoothstep(0.38,0.92,n1*0.44+n2*0.30+n3*0.26);
float bd=clamp(b1*0.9+b2*0.7,0.0,1.0);
vec3 nc=mix(uKb,uKv,smoothstep(-0.8,0.8,d.x+0.28*sin(y*2.4)));
nc=mix(nc,uKt,cl*0.55*smoothstep(0.15,0.75,0.5+0.5*sin(d.x*4.5+d.z*3.0)));
nc=mix(nc,uKg,cl*cl*smoothstep(0.45,0.95,0.5+0.5*sin(d.x*8.0-d.z*5.0+1.0)));
k+=nc*bd*cl*0.78;
k+=uHor*exp(-pow((y+0.03)*6.0,2.0))*0.20;
k+=uKt*smoothstep(0.02,-0.22,y)*0.025;
/* 별무리: 작은 별 세 겹 (은하수 안은 더 촘촘) */
vec3 g=d*110.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.15,0.0,dd)*step(0.56-0.24*bd,rn);
float tw=0.70+0.30*sin(uT*1.8+rn*43.0);
k+=mix(vec3(0.80,0.86,1.0),vec3(1.0,0.90,0.72),h21(c.xy))*st*tw*(0.42+rn*0.66)*(0.55+0.45*cl);
vec3 g2=d*44.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float dd2=length(f2-o2);float s2=smoothstep(0.085,0.0,dd2)*step(0.74-0.12*bd,r2);
float tw2=0.78+0.22*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.82,0.90,1.0),vec3(1.0,0.89,0.70),h21(c2.xy))*s2*tw2*(0.9+0.5*bd);
/* 금가루 별: 아주 드문 작은 금빛 점 */
vec3 g3=d*26.0;vec3 c3=floor(g3);vec3 f3=fract(g3)-0.5;
float r3=h31(c3+3.7);vec3 o3=(vec3(h31(c3+1.1),h31(c3+6.3),h31(c3+9.1))-0.5)*0.55;
float dd3=length(f3-o3);float s3=smoothstep(0.065,0.0,dd3)*step(0.88,r3);
k+=vec3(1.0,0.82,0.46)*s3*(0.8+0.2*sin(uT*2.2+r3*17.0))*0.9;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="s1look";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 별자리 그림 세 개: 데크 위 먼 밤하늘에 가는 별잇기 선과 금빛·청록 별 (배경 실루엣보다 먼저 그려 뒤에 깔린다) */
  const cst=constellations(R,L);W3.group.add(cst);addLayer(cst,.94,0,.25);S.consts=cst;

  /* 아래에서 밀려오는 부드러운 안개 띠: 금빛-남보라. 위아래 모두 가우시안이라 직선 가장자리가 없고, 금고 밑동을 앞에서 덮는다 */
  const hazeU={uC:{value:lin("#b58a52")},uD:{value:lin("#2c2c6a")},uT:{value:0}};
  const haze=new T.Mesh(new T.PlaneGeometry(L.W+300,46,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:hazeU,
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uC;uniform vec3 uD;uniform float uT;varying vec2 vU;
void main(){float y=vU.y+0.018*sin(vU.x*47.0+uT*0.22)+0.009*sin(vU.x*103.0+1.3-uT*0.16);
float a=0.88*exp(-pow((y-0.47)/0.062,2.0));
float br=0.88+0.12*sin(vU.x*23.0+y*9.0+uT*0.2);
vec3 c=mix(uD,uC,clamp((y-0.42)*7.0,0.0,1.0))*br;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}));
  haze.name="s1look";haze.position.set(L.W/2-150,-4.4,-54);haze.renderOrder=-8;haze.frustumCulled=false;W3.group.add(haze);addLayer(haze,1.0,-4.4,.38);S.hazeU=hazeU;

  /* 먼 보물창고 실루엣 두 줄: 둥근 금고 문·수정 아치·보물 돔·첨탑. 밑동은 안개 속으로 알파 0까지 녹는다 */
  const farA=farMat(-13.0,-6.4),farB=farMat(-8.0,-3.2);
  const rowA=vaultRow(R,-46,L.W+50,-92,{lo:"#262a70",hi:"#5c64cc",goldLo:"#9a6420",goldHi:"#f6c878",cLo:"#2b8fb4",cHi:"#c8fff6",hz:.30,mist:.84,step:22,w0:8,w1:14,h0:7.5,h1:14,glowGold:lin("#ffd27a"),glowTeal:lin("#8ff0e4"),desc:13.0});
  const rowB=vaultRow(R,-40,L.W+46,-66,{lo:"#1e225c",hi:"#484ea8",goldLo:"#7a4e1a",goldHi:"#d8a858",cLo:"#1d6d90",cHi:"#a8ecec",hz:.18,mist:.82,step:15,w0:4.6,w1:8.2,h0:5.4,h1:9.6,glowGold:lin("#ffcf7a"),glowTeal:lin("#7fe0d4"),desc:8.0,noD:1});
  const mkDot=(grp,list,size,op)=>{if(!list.length)return null;const a=new Float32Array(list.length*3),c=new Float32Array(list.length*3);
    list.forEach((b,k)=>{a[k*3]=b[0];a[k*3+1]=b[1];a[k*3+2]=b[2];const col=b[3];c[k*3]=col.r;c[k*3+1]=col.g;c[k*3+2]=col.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(a,3));g.setAttribute("color",new T.BufferAttribute(c,3));
    const pm=new T.PointsMaterial({map:glowTex(),size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});pm.fog=false;
    const pts=new T.Points(g,pm);pts.name="s1look";pts.frustumCulled=false;pts.renderOrder=-12;grp.add(pts);return pts;};
  [rowA,rowB].forEach((row,i)=>{const grp=new T.Group();grp.name="s1look";const rm=new T.Mesh(row.geo,i?farB:farA);rm.renderOrder=i?-14:-16;rm.frustumCulled=false;grp.add(rm);W3.group.add(grp);addLayer(grp,i?0.955:0.93,0,i?.42:.36);
    const gp=mkDot(grp,row.glows,i?1.55:1.85,i?.72:.62);if(gp)(S.beacons=S.beacons||[]).push(gp)});
}

/* ---------- 1D 빛웅덩이 텍스처: 등불 가로 위치 → 바닥 셰이더가 추가 드로우콜 없이 읽는다 ---------- */
function poolTex(L,entries){const N=512,data=new Uint8Array(N*4);
  for(let i=0;i<N;i++){const x=(i+.5)/N*L.W;let g1=0,g2=0;
    for(let k=0;k<entries.length;k++){const e=entries[k],dx=x-e[0];if(dx>e[1]*3||dx<-e[1]*3)continue;const v=e[2]*Math.exp(-dx*dx/(2*e[1]*e[1]));if(e[3]===1)g1+=v;else g2+=v}
    data[i*4]=Math.min(255,Math.round(255*Math.min(1,g1)));data[i*4+1]=Math.min(255,Math.round(255*Math.min(1,g2)));data[i*4+2]=0;data[i*4+3]=255}
  const t=new T.DataTexture(data,N,1,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;A.keepTex(t);return t}

/* ---------- 데크·발판·소품·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(5103),low=A.GQ&&A.GQ.level==="low";
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 데크 본체(금테 남보라 보석 타일) · 보물 상자 블록(금테 황금 블록) */
  const wall=jewelMat({a:V("#2a2c7c"),b:V("#232468"),c:V("#3a3696"),gold:V("#d8a23e"),goldHi:V("#ffe08a"),gap:V("#0c0a24"),w:.5,h:.5,rd:.11,rough:.46,metal:.32},"wall");
  const brick=jewelMat({a:V("#7a5622"),b:V("#5e411a"),c:V("#996c2e"),gold:V("#ffd070"),goldHi:V("#fff0b0"),gap:V("#1a101e"),w:.5,h:.3333,rd:.10,rough:.44,metal:.36},"brick");
  const oldBrick=W3.brickMat;
  W3.group.traverse(o=>{if(o.name==="s1look")return;
    if(o.isInstancedMesh&&o.geometry===M.box){o.material=wall;return}
    if(o.isMesh&&o.geometry===M.box&&o.material===oldBrick){o.material=brick;return}});
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===oldBrick)m.material=brick}
  W3.brickMat=brick;

  /* 지금 없는 다른 모듈의 재질·발판(두께 등)은 건드리지 않는다 */

  /* 움직이는 발판: 금테 두른 남보라 보물판 (둥근 베벨 판 + 가운데 별 보석 문양) */
  const trimM=A.std({color:lin("#f0be58"),roughness:.38,metalness:.5,envMapIntensity:.7});
  const moveTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"#3a3a98");gr.addColorStop(.5,"#2a2c7a");gr.addColorStop(1,"#1e1e5c");g.fillStyle=gr;g.fillRect(0,0,256,64);
    g.strokeStyle="rgba(140,150,255,.16)";g.lineWidth=2;for(let x=-64;x<320;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x+64,64);g.stroke()}
    g.strokeStyle="#e8b04a";g.lineWidth=6;g.strokeRect(5,5,246,54);g.strokeStyle="rgba(255,236,170,.65)";g.lineWidth=2;g.strokeRect(13,13,230,38);
    [[14,14],[242,14],[14,50],[242,50]].forEach(([x,y])=>{g.fillStyle="#ffe9a8";g.beginPath();g.arc(x,y,4,0,7);g.fill()});
    /* 가운데 금빛 별 보석 */
    g.fillStyle="#ffd777";g.beginPath();g.moveTo(128,14);g.lineTo(140,32);g.lineTo(128,50);g.lineTo(116,32);g.closePath();g.fill();
    g.fillStyle="#7ff0e4";g.beginPath();g.moveTo(128,22);g.lineTo(134,32);g.lineTo(128,42);g.lineTo(122,32);g.closePath();g.fill();
    g.fillStyle="rgba(255,240,200,.28)";g.fillRect(0,0,16,64);g.fillRect(240,0,16,64);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const moveM=A.std({color:16777215,map:moveTex,roughness:.52,metalness:.34,envMapIntensity:.6});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07,.06)}catch(e){}
    mesh.material=moveM;mesh.children.forEach(c=>{if(c.isMesh){c.material=trimM;c.geometry=new T.BoxGeometry(.08,.3,1.12)}}) });

  /* 지형 높이 읽기 */
  const solidT=v=>v===1||v===2||v===3||v===4||v===5;
  const cols=[];for(let x=0;x<L.W;x++){let ty=-1;for(let y=L.H-1;y>=0;y--){const v=L.t[y*L.W+x];if(v===A.TS||v===2||v===3){ty=y;break}}if(ty>=0&&L.t[ty*L.W+x]===A.TS)cols.push([x,ty+1])}
  const topX=new Array(L.W).fill(-1);cols.forEach(c=>topX[c[0]]=c[1]);
  const cpX=(L.cps&&L.cps[0])?L.cps[0].x:(L.cp?L.cp.x:72.5),goalX=L.goal?L.goal.x:184.5,startX=L.start?L.start[0]:3.5,exitX=L.exitX||191.5;

  /* 보석 바닥 윗면: 금빛 입술 + 남보라 보석 윗면 (금가루·등불 빛웅덩이는 셰이더) */
  const caps=[[],[],[]],cR=rand(79);
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]===A.TS))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.93+cR()*.12});
  S.capM=capMat();
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60})});

  /* 금빛 난간: 데크 뒤 가장자리에 금기둥·손잡이 + 은은한 사파이어 판 (본 데크 높이 y=2 인 곳만) */
  const rail=[];for(const [x,ty] of cols)if(ty===2)rail.push({x:x+.5,y:2.02,z:-.79,s:1,a:0});
  S.railM=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.4,envMapIntensity:.7});
  S.glassM=new T.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:0,transparent:true,opacity:.20,emissive:lin("#3a48c0"),emissiveIntensity:.34,envMapIntensity:.8,depthWrite:false,side:T.DoubleSide});
  field(railFrameGeo(),S.railM,rail,{r:1.4,W:70,recv:false});
  field(railGlassGeo(),S.glassM,rail,{r:1.4,W:70,recv:false});

  /* 데크 구간(연속된 y=2 열) 찾기 */
  const runs=[];{let st=-1;for(let x=0;x<=L.W;x++){const ok=x<L.W&&topX[x]===2;if(ok&&st<0)st=x;if(!ok&&st>=0){runs.push([st,x-1]);st=-1}}}

  /* 소품 배치: 별보석 등불 기둥 · 금테 보물 상자 · 수정 군락 · 별자리 표지 · 미니 수정 아치 */
  const pillars=[],chests=[],crystals=[],starPosts=[],archs=[],shadows=[],glowGold=[],glowTeal=[],poolE=[],spots=[];
  const cWarm=lin("#ffd27a"),cWarm2=lin("#ffe6a8"),cTeal=lin("#8ff0e4");
  const addShadow=(x,y,z,s)=>shadows.push({x,y,z,s,a:0,k:1});
  const propY=2.072;
  const types=["pillar","chest","crystal","starPost","arch","pillar","crystal","chest","starPost","crystal","pillar","chest","crystal","arch"];
  let ti=0;
  runs.forEach(([a,b])=>{let x=a+2+Math.floor(R()*1.6);const end=b-1;
    while(x<end-0.8){
      const nearCp=Math.abs(x-cpX)<2.6,nearGoal=Math.abs(x-goalX)<3.0,nearStart=x<7.0;
      if(nearCp||nearGoal||nearStart){x+=1.4;continue}
      const ty=types[ti%types.length];const px=x+.5+(R()-.5)*.2;
      if(ty==="pillar"){pillars.push({x:px,y:propY,z:-.54,s:.96+R()*.12,a:(R()-.5)*.08});addShadow(px,2.088,-.54,.58);glowGold.push([px,propY+1.40,-.53,cWarm]);poolE.push([px,1.1,1.0,1]);spots.push({x:px,y:propY+1.35,z:.35,col:16760954,i:.55});x+=2.6+R()*.8}
      else if(ty==="chest"){chests.push({x:px,y:propY,z:-.50,s:.96+R()*.12,a:(R()-.5)*.2});addShadow(px,2.088,-.50,.8);glowGold.push([px,propY+.42,-.50,cWarm2]);x+=2.0+R()*.7}
      else if(ty==="crystal"){crystals.push({x:px,y:propY,z:-.52,s:.92+R()*.18,a:(R()-.5)*.3});addShadow(px,2.088,-.52,.75);glowTeal.push([px,propY+.78,-.52,cTeal]);x+=2.0+R()*.7}
      else if(ty==="starPost"){starPosts.push({x:px,y:propY,z:-.54,s:.96+R()*.1,a:(R()-.5)*.1});addShadow(px,2.088,-.54,.55);glowTeal.push([px,propY+1.22,-.54,cTeal]);x+=2.2+R()*.7}
      else{archs.push({x:px,y:propY,z:-.55,s:.9+R()*.14,a:(R()-.5)*.08});addShadow(px,2.088,-.55,1.25);glowGold.push([px,propY+1.02,-.52,cWarm]);poolE.push([px,1.0,.9,1]);spots.push({x:px,y:propY+1.0,z:.35,col:16760954,i:.5});x+=3.2+R()*.9}
      ti++;
    }});

  const propM=new T.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.28,envMapIntensity:.55});
  field(pillarGeo(),propM,pillars,{r:2.0,W:70,cast:true,recv:false});
  field(chestGeo(),propM,chests,{r:1.6,W:70,cast:true,recv:false});
  field(crystalGeo(),propM,crystals,{r:1.5,W:70,cast:true,recv:false});
  field(starPostGeo(),propM,starPosts,{r:1.8,W:70,cast:true,recv:false});
  field(archGeo(),propM,archs,{r:2.0,W:70,cast:true,recv:false});

  /* 접지 그림자 */
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,color:0xffffff});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false})}

  /* 빛웅덩이 텍스처 연결 + 금빛/청록 빛망울(점) */
  S.poolTex=poolTex(L,poolE);
  if(S.capM&&S.capM.userData.P){S.capM.userData.P.uPool.value=S.poolTex;S.capM.userData.P.uPoolW.value=L.W}
  const gt=glowTex();
  const mkPts=(list,size,op)=>{if(!list.length)return null;const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);
    list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];const c=p[3];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const p=new T.Points(g,m);p.name="s1look";p.frustumCulled=false;S.group.add(p);return p;};
  S.glowGold=mkPts(glowGold,1.35,.82);S.glowTeal=mkPts(glowTeal,1.15,.78);

  /* 보물빛 가루: 천천히 떠오르는 금빛·청록 작은 점 (바닥 근처 위주) */
  const nM=low?56:120,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM);
  const mcols=["#ffd27a","#ffe6a8","#8ff0e4","#ffc35c"].map(lin);
  for(let i=0;i<nM;i++){mp[i*3]=-12+R()*(L.W+24);mp[i*3+1]=2.2+R()*10;mp[i*3+2]=-1.4-R()*6;const c=mcols[(R()*mcols.length)|0],b=.55+R()*.45;mc[i*3]=c.r*b;mc[i*3+1]=c.g*b;mc[i*3+2]=c.b*b;mv[i]=.0014+R()*.0028}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.BufferAttribute(mp,3));mg.setAttribute("color",new T.BufferAttribute(mc,3));
  S.motes=new T.Points(mg,new T.PointsMaterial({map:gt,size:.30,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.motes.name="s1look";S.motes.frustumCulled=false;S.group.add(S.motes);S.moteV=mv;

  /* 등불 실광원 자리(엔진 조명 풀 안에서만 쓰인다·새 PointLight 없음) */
  if(spots.length)W3.lightSpots=W3.lightSpots.concat(spots.slice(0,24));
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#07061e");A.scene.fog.color.copy(HZC);
  light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#ffe0a8"));LT.moon.intensity=.90;
  LT.hemi.color.copy(lin("#8c88e0"));LT.hemi.groundColor.copy(lin("#3a2c54"));LT.hemi.intensity=.46;
  LT.amb.color.copy(lin("#6c68c4"));LT.amb.intensity=.18;
  LT.key.color.copy(lin("#ffd28a"));LT.key.intensity=.46;
  LT.rim.color.copy(lin("#6ce0d6"));LT.rim.intensity=1.05;
  A.renderer.toneMappingExposure=1.0}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별의 강·안개·보물빛 가루·등불을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  if(S.sky){S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t}
  if(S.hazeU)S.hazeU.uT.value=t;
  if(S.capM&&S.capM.userData.P)S.capM.userData.P.uT.value=t;
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];a[i*3]+=Math.sin(t*.6+i)*.0015;if(a[i*3+1]>13.6)a[i*3+1]=2.0;if(a[i*3+1]<2.0)a[i*3+1]=13.6;
      if(a[i*3]>cx+22)a[i*3]-=44;if(a[i*3]<cx-22)a[i*3]+=44}
    S.motes.geometry.attributes.position.needsUpdate=true;S.motes.material.opacity=.70+.14*Math.sin(t*1.7)}
  if(S.glowGold)S.glowGold.material.opacity=.76+.14*Math.sin(t*2.1);
  if(S.glowTeal)S.glowTeal.material.opacity=.70+.16*Math.sin(t*2.5+1);
  if(S.beacons)S.beacons.forEach((p,i)=>{p.material.opacity=(i?.62:.56)+.20*Math.sin(t*(1.2+i*.5)+i*2)});
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+5;A.scene.fog.far=cam.d+44;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.02,1.0,.96],sat:1.15,con:1.06,vig:.24,bl:.32,th:.92,lift:[.008,.004,.014]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 별빛 보물창고 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK_S1=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const S1=make(A);
  return {
    on:d=>isVault(d)?S1.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isVault(d))S1.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isVault(d)){try{m1.after&&m1.after(d)}catch(e){}S1.after(d)}else{S1.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();S1.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return S1.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return S1.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return S1.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}S1.mood&&S1.mood(k)},
    state:()=>S1.state()||(m1.state?m1.state():null)
  };
};
})();
