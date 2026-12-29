/* 지금 바로 점프 — 그림책 나라 '등불 숲'(테마 book2, 월드 재정렬 뒤 표시 4-2 · uid book-2) 전용 새 그림체 — 원작 톤 복원판
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 아무것도 하지 않는다(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장 데이터, 광고·결제는 건드리지 않는다.
   - 원작 종이 밤숲 모티브를 되살린다: 지그재그 종이 산(접힌 면 명암 + 해치 결) · 삼각 소나무(먹선 윤곽) · 보라 종이 블록 + 민트 윗물감 띠와 보라 물방울 무늬 ·
     공중에 매달린 네모 종이 등불(실 + 빛웅덩이) · 작은 민트 발광 버섯. 깊은 청남·보라 수채화 밤하늘 + 별 + 반딧불.
   - 원작의 직선 지평선은 쓰지 않는다: 먼 산·나무 밑동과 바닥 끝은 가우시안 안개와 같은 색으로 녹아 수평선 끊김이 없다.
   - 버섯(발광)·이끼·초승달은 넣지 않는다(작은 발광 버섯만 원작 모티브로 둔다). 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* 등불 숲 한 스테이지에만: 테마 book2 && 그림책 월드 2번(uid book-2). 재정렬 뒤 실행 id 는 4-2, 원래 5-2. 컷신(def.id="cut")과 다른 그림책 무대는 제외 */
const isForest=def=>!!def&&def.theme==="book2"&&def.id!=="cut"&&(def.uid595==="book-2"||(def.wk==="book"&&def.n595===2)||def.id==="4-2"||def.id==="5-2");
function make(A){
const on=def=>STAR&&isForest(def);

/* 달빛: 왼쪽 위 앞. 그림자·림라이트 방향 */
const SUN=[-13,10,7];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
/* 원작 sky2(#141a44→#2a2f6a→#5a4a7e) 결을 살리고, 청남·보라·앰버 지평선을 조금 더 깊고 부드럽게 */
const PAL={skyTop:"#03051a",skyMid:"#0a0f38",skyLow:"#1b1a52",skyHor:"#443a6a",wash:"#1d3170",violet:"#32266e",warm:"#b47248",
  haze:"#2b3670",hazeCool:"#161d50",hazeWarm:"#66505c",lit:"#c8d4ff",shade:"#0a1238"};
const HZC=lin(PAL.haze);
let S=null;

/* ---------- 모양 만들기 (1-1 새 그림체의 merge/paint/field 문법 재사용) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
/* 같은 모양을 W칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color,out=[];
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="w52look";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.zz||p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(6,8,26,.82)");q.addColorStop(.45,"rgba(6,8,26,.52)");q.addColorStop(1,"rgba(6,8,26,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 보라 종이 블록 + 민트 윗물감 띠 + 보라 물방울 무늬 + 먹선 테두리 (원작 종이 블록 톤) ---------- */
function paperMat(o,key){const m=A.std({color:16777215,roughness:.94,metalness:0,envMapIntensity:.14});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uBand={value:o.band};sh.uniforms.uBand2={value:o.band2};
    sh.uniforms.uDot={value:o.dot};sh.uniforms.uInk={value:o.ink};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uBand;uniform vec3 uBand2;uniform vec3 uDot;uniform vec3 uInk;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cu=q.x/uSz.x+0.001,cv=q.y/uSz.y+0.001;vec2 id=vec2(floor(cu),floor(cv));
vec2 lp=vec2((fract(cu)-0.5)*uSz.x,(fract(cv)-0.5)*uSz.y);vec2 hs=uSz*0.5-vec2(0.018);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.085);float ins=1.0-smoothstep(-aa,aa,d);
float bv=lbox(lp+vec2(0.028,-0.040),hs,0.085)-lbox(lp-vec2(0.028,-0.040),hs,0.085);
/* 바탕: 보라빛 종이 + 물감 얼룩 + 섬유 */
vec3 pap=mix(uA,uB,lh(id));pap=mix(pap,uC,step(0.70,lh(id+7.0))*0.62);pap*=0.93+0.14*lh(id+13.0);
pap=mix(pap,uC,0.22*smoothstep(0.55,0.95,0.5+0.5*sin(lp.x*5.0+lp.y*3.6+id.x*2.1+lh(id)*6.0)));
float fib=lh(floor(vec2(lp.x*17.0,lp.y*88.0))+id*3.7);pap*=1.0+0.085*(step(0.86,fib)-0.42);
/* 보라 물방울 무늬(원작 콩알 점): 윗줄·아랫줄 엇갈린 타원 */
vec3 blk=pap;
if(an.y<=0.7){
  vec2 dc=lp*vec2(1.9,1.55);vec2 di=floor(dc);vec2 df=fract(dc)-0.5;
  df+=(vec2(lh(di+id*2.7+1.3),lh(di+id*5.1+4.7))-0.5)*0.18;
  float dd=length(df*vec2(1.0,1.34))-0.25;
  float spot=smoothstep(0.07,-0.05,dd)*step(0.10,lh(di+id*7.3+2.1));
  blk=mix(blk,uDot,spot*0.86);
  float ddh=length((df+vec2(0.035,-0.05))*vec2(1.0,1.34))-0.16;
  blk=mix(blk,uC,smoothstep(0.05,-0.04,ddh)*spot*0.28);
  /* 민트 윗물감 띠: 흐물흐물한 아래 경계 */
  float edge=0.250+0.045*sin(lp.x*10.0+id.x*1.9+lh(id+2.0)*5.0)+0.025*sin(lp.x*23.0+id.y);
  float band=smoothstep(edge-0.022,edge+0.030,lp.y);
  vec3 bc=mix(uBand2,uBand,smoothstep(edge,0.5,lp.y));
  bc*=0.95+0.10*lh(floor(vec2(lp.x*22.0,lp.y*30.0))+id*2.9);
  blk=mix(blk,bc,band);
  blk=mix(blk,uC,smoothstep(edge+0.02,edge+0.07,lp.y)*band*0.35);
}else{
  /* 윗면: 민트 물감 + 종이 결 */
  blk=mix(uBand,uBand2,clamp(0.5-lp.y,0.0,1.0)*0.7);
  blk*=0.95+0.10*lh(floor(lp*vec2(30.0,30.0))+id*2.3);
}
/* 먹선 테두리(둥근 사각) + 모서리 그림자 */
float ink=(1.0-smoothstep(0.010,0.026,abs(d+0.040)))*0.62;
blk=mix(blk,uInk,ink);
blk*=1.0+clamp(-bv*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.92,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"w52paper_"+(key||"a");return m}

/* ---------- 재질: 숲 바닥 윗면 (민트 종이 캡: 물결 이슬 + 등불 빛웅덩이를 셰이더에 구워 드로우콜 0) ---------- */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  const P={uPool:{value:null},uPoolW:{value:200},uT:{value:0},uPoolCol:{value:lin("#ffb45c")},uDew:{value:lin("#bfe2ff")}};m.userData.P=P;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying float vUp;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vUp=normalize(mat3(modelMatrix)*nw).y;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;varying float vUp;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolCol;uniform vec3 uDew;
float lh2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{float top=smoothstep(0.35,0.80,vUp);
 /* 원작 민트 캡의 풀잎 해치: 가늘고 짧은 사선 결 */
 float hx=vLw.x*7.3+lh2(vec2(floor(vLw.x*3.1),floor(vLw.z*4.7)))*4.0;
 float hatch=smoothstep(0.45,0.95,sin(hx)*0.5+0.5)*smoothstep(0.25,0.6,sin(vLw.z*6.5+floor(vLw.x*3.1)*1.7)*0.5+0.5);
 diffuseColor.rgb*=1.0+top*(hatch-0.32)*0.22;
 diffuseColor.rgb*=0.94+0.10*lh2(floor(vec2(vLw.x*4.0,vLw.z*9.0)));
 /* 반딧불 같은 이슬: 드문 작은 둥근 반짝임 */
 vec2 dq=vLw.xz*2.7; vec2 cid=floor(dq); vec2 cf=fract(dq)-0.5;
 float dd=length(cf-(vec2(lh2(cid+1.3),lh2(cid+2.7))-0.5)*0.62);
 float tw=0.55+0.45*sin(uT*2.4+vLw.x*3.3+vLw.z*2.1);
 diffuseColor.rgb+=uDew*smoothstep(0.11,0.0,dd)*step(0.90,lh2(cid+5.1))*top*0.50*tw;
 /* 등불 빛웅덩이: 1D 풀 텍스처(가로 위치) × 깊이 감쇠. 추가 메시 0 */
 vec4 pl=texture2D(uPool,vec2(clamp(vLw.x/uPoolW,0.003,0.997),0.5));
 float pf=exp(-pow((vLw.z+0.52)/0.95,2.0));
 float pulse=0.86+0.14*sin(uT*2.1+vLw.x*0.55);
 diffuseColor.rgb+=uPoolCol*(pl.r+pl.g*0.72)*pf*top*pulse*0.62;
}`)};
  m.customProgramCacheKey=()=>"w52cap";return m}

/* ---------- 먼 숲·산 실루엣 재질: 접힌 종이 면 밝기 + 해치 결 + 밑동은 안개로 녹색 없이 녹인다 ---------- */
function farMat(fadeLo,fadeHi){const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,fog:false,
  uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uShade:{value:new T.Vector3(.58,.64,.90)},uLit:{value:new T.Vector3(.98,1.02,1.14)},uHaze:{value:HZC},uCool:{value:lin(PAL.hazeCool)},uFade:{value:new T.Vector2(fadeLo===undefined?-2.3:fadeLo,fadeHi===undefined?1.5:fadeHi)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying vec3 vW;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uShade;uniform vec3 uLit;uniform vec3 uHaze;uniform vec3 uCool;uniform vec2 uFade;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying vec3 vW;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.85,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
/* 종이 해치 결: 가는 사선 줄 */
float hh=fract((vW.x*0.42+vW.y*0.72)*2.3);
c*=0.94+0.09*smoothstep(0.30,0.70,hh);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.12);
float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,max(2.0,vF.z),vW.y));
h=max(h,1.0-smoothstep(uFade.x,uFade.y,vW.y));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),t=top||12;for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=t}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};

/* ---------- 원작 '지그재그 종이 산'(forest2): 톱니 능선 여러 겹 + 접힌 면 교대 명암 ---------- */
function zigRowGeo(o){
  const R=rand(o.seed||3),pos=[],col=[],c=new T.Color;
  const add=(x,y,z,k,tint)=>{pos.push(x,y,z);c.copy(tint).multiplyScalar(k);col.push(c.r,c.g,c.b)};
  (o.layers||[]).forEach(Ly=>{
    const tint=lin(Ly.col),tw=Ly.tooth||1.5,amp=Ly.amp||4.4,peak=(o.base||-1.7)+Ly.h,valley=peak-amp,z=Ly.z;
    const xs=[];for(let x=o.x0,k=0;x<=o.x1+tw;x+=tw,k++){const up=(k%2===0);const yy=up?peak*(0.94+R()*0.08):valley*(0.94+R()*0.1);xs.push([x,yy])}
    const yb=(o.base||-1.7)-8;
    for(let i=0;i<xs.length-1;i++){
      const xa=xs[i][0],ya=xs[i][1],xb=xs[i+1][0],ybn=xs[i+1][1];
      const k=0.78+0.26*R()+(i%2?0.10:-0.04);      /* 접힌 면 교대 명암 */
      add(xa,yb,z,0.42,tint);add(xb,yb,z,0.42,tint);add(xa,ya,z,1.04*k,tint);
      add(xb,ybn,z,1.04*k,tint);add(xb,yb,z,0.42,tint);add(xa,ya,z,1.04*k,tint);
    }
  });
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  farTag(g,o.hz===undefined?.34:o.hz,o.mist===undefined?.34:o.mist,o.top||12);g.computeBoundingSphere();return g}

/* ---------- 원작 '삼각 소나무'(pine): 층층 삼각 접기 4겹 + 먹선 윤곽 + 접힌 좌우 명암 ---------- */
function pineRowGeo(o){
  const R=rand(o.seed||5),pos=[],col=[],c=new T.Color;
  const add=(x,y,z,k,tint)=>{pos.push(x,y,z);c.copy(tint).multiplyScalar(k);col.push(c.r,c.g,c.b)};
  const addT=(A,B,Cz,z,k,tint)=>{add(A[0],A[1],z,k,tint);add(B[0],B[1],z,k,tint);add(Cz[0],Cz[1],z,k,tint)};
  const tints=["#212b58","#263464","#2b3c6c","#314674"].map(lin),ink=lin("#090c20"),trunk=lin("#15122c");
  for(let x=o.x0+R()*(o.gap||4);x<o.x1;x+=(o.gap||4)*(0.62+R()*0.78)){
    const h=o.hMin+(o.hMax-o.hMin)*Math.pow(R(),1.22),z=o.z+(R()-0.5)*(o.zJit||3.5);
    const by0=o.flatY!==undefined?o.flatY:(gy(x,z)+0.02);
    const tiers=[];for(let i=0;i<4;i++){const ap=[x,by0+h*(0.045+0.165*i)],by=by0+h*(0.045+0.165*i+0.225),hw=h*(0.105+0.047*i);tiers.push({ap,by,hw})}
    /* 먹선 윤곽: 조금 큰 삼각형을 뒤에 */
    tiers.forEach(t=>{const y0=(t.ap[1]+2*t.by)/3,ex=1.14,ey=1.07;addT([x,y0+(t.ap[1]-y0)*ey],[x+t.hw*ex,y0+(t.by-y0)*ey],[x-t.hw*ex,y0+(t.by-y0)*ey],z-0.05,1,ink)});
    /* 줄기 */
    const tw=h*0.030;addT([x-tw,by0],[x+tw,by0],[x+tw,by0+h*0.20],z-0.02,1,trunk);addT([x-tw,by0],[x+tw,by0+h*0.20],[x-tw,by0+h*0.20],z-0.02,1,trunk);
    /* 층층 삼각 접기: 왼쪽 면 밝게, 오른쪽 면 어둡게 */
    tiers.forEach((t,i)=>{const tint=tints[i],mid=[x,t.by];
      addT([x,t.ap[1]],[x+t.hw,t.by],mid,z,1.06,tint);
      addT([x,t.ap[1]],mid,[x-t.hw,t.by],z,0.86,tint)});
  }
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  farTag(g,o.hz,o.mist,o.top);g.computeBoundingSphere();return g}

/* ---------- 밤하늘: 깊은 청남·보라 수채화 + 별 두 겹 + 종이 결 ---------- */
function skyMesh(){
  const U={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uWash:{value:lin(PAL.wash)},uVio:{value:lin(PAL.violet)},uWarm:{value:lin(PAL.warm)},uT:{value:0}};
  const m=new T.Mesh(new T.SphereGeometry(120,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uWash;uniform vec3 uVio;uniform vec3 uWarm;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.02,0.09,y));k=mix(k,uMid,smoothstep(0.06,0.25,y));k=mix(k,uTop,smoothstep(0.21,0.60,y));
/* 수채화 번짐: 청록·보라 물감 얼룩 */
float n1=sin(d.x*4.3+1.1+uT*0.01)+sin(d.y*5.1+d.z*3.4)+0.6*sin(d.z*4.6+2.2);
k=mix(k,uWash,smoothstep(0.15,1.05,n1*0.33+0.5)*0.22*smoothstep(-0.01,0.20,y));
float n2=sin(d.x*3.0+d.y*4.0+0.5)+sin(d.z*3.8+1.1)+0.5*sin(d.y*7.0+uT*0.02);
k=mix(k,uVio,smoothstep(0.40,1.0,n2*0.33+0.5)*0.20*smoothstep(0.02,0.24,y));
/* 지평선 근처 등불 기운: 낮은 앰버 안개빛 */
float wg=exp(-pow((y-0.02)*10.0,2.0));
k=mix(k,uWarm,wg*0.24*(0.82+0.18*sin(d.x*8.0+1.0)));
k=mix(k,uHor,smoothstep(0.01,-0.10,y));
/* 종이 결 */
float gr=h21(floor(gl_FragCoord.xy*vec2(0.55,0.55)));
k*=.972+.056*gr; k*=1.0+0.014*sin(gl_FragCoord.y*1.71+sin(gl_FragCoord.x*0.11)*2.2);
/* 별 두 겹(반짝임) — 지평선 아래로는 흐려진다. 달·행성은 없다 */
float up=smoothstep(0.01,0.14,y);
vec3 g=d*95.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.15,0.0,dd)*step(0.52,rn);
float tw=0.68+0.32*sin(uT*1.7+rn*43.0);
k+=mix(vec3(0.78,0.86,1.0),vec3(1.0,0.93,0.80),h21(c.xy))*st*tw*(0.42+rn*0.62)*up;
vec3 g2=d*36.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float dd2=length(f2-o2);float s2=smoothstep(0.085,0.0,dd2)*step(0.70,r2);
float tw2=0.76+0.24*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.80,0.90,1.0),vec3(1.0,0.92,0.78),h21(c2.xy))*s2*tw2*1.0*up;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  m.name="w52look";m.renderOrder=-50;m.frustumCulled=false;return m}

/* ---------- 안개 띠: 가우시안이라 직선 가장자리가 없다 ---------- */
function hazeMesh(w,h,c0,c1,a0){const U={uC:{value:lin(c1)},uD:{value:lin(c0)},uT:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(w,h,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:U,
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uC;uniform vec3 uD;uniform float uT;varying vec2 vU;
void main(){float y=vU.y+0.018*sin(vU.x*43.0+uT*0.2)+0.008*sin(vU.x*97.0+1.3-uT*0.14);
float a=${a0.toFixed(2)}*exp(-pow((y-0.47)/0.115,2.0));
float br=0.9+0.1*sin(vU.x*21.0+y*8.0+uT*0.2);
vec3 c=mix(uD,uC,smoothstep(0.28,0.62,y))*br;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}));m.name="w52look";m.renderOrder=-8;m.frustumCulled=false;m.userData.U=U;return m}

/* ---------- 숲 바닥 들판(타일 뒤에서 안개까지 이어지는 완만한 남보라 숲바닥) ---------- */
function gy(x,z){const d=-z;let h=-1.05+.10*Math.sin(x*.23+z*.31)+.05*Math.sin(x*.51-z*.17+1.1);
  h+=smooth(5,24,d)*.5+smooth(20,50,d)*1.2;
  h+=smooth(4,22,d)*(.14*Math.sin(x*.26+.4)+.09*Math.sin(x*.57+1.7));
  return h}

/* ---------- 숲 바닥 윗면 한 칸: 둥근 민트 앞자락(원작 캡 #4a9a9a→#1f5a6a) ---------- */
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.082],[2,1,.072],[1,3,.065]][v];return .048+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.02*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#55bfae"),topB=lin("#4cb3a3"),topC=lin("#5fc9b8"),lip=lin("#368c92"),lipHi=lin("#80dccb"),lipD=lin("#266478"),low=lin("#184258"),back=lin("#48a894");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    /* [z, y, nx, ny, nz, 색] — 뒤 가장자리부터 앞 자락(둥근 민트 입술)까지 */
    [[-.665,-.030,0,0,-1,back],[-.665,.050,0,.58,-.81,topA],[-.595,.058,0,.97,-.24,topA],[-.32,.063,0,1,0,topB],[-.02,.064,0,1,0,topA],[.28,.062,0,1,0,topC],[.52,.058,0,.98,.2,topC],
     [.585,.042,0,.72,.69,lip],[.64,.012,0,.3,.95,lipHi],[.66,-.028,0,.02,1,lipD],[.645,-.05-d*.55,0,-.2,1,low],[.60,-.05-d,0,-.62,.78,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<11;k++){const a=i*12+k,b=a+12;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 소품: 원작 '작은 발광 버섯'(민트 갓 + 흰 점 + 크림 줄기) ---------- */
function mushGeo(){const parts=[];
  parts.push(paint(new T.CylinderGeometry(.045,.062,.17,8).translate(0,.085,0),"#e8e2d0","#fbf6e8",0,.17));
  const cap=new T.IcosahedronGeometry(.15,1);cap.scale(1,.62,.86);cap.translate(0,.20,0);parts.push(paint(cap,"#5fd4c4","#9af2e6",.12,.30));
  [[.055,.29,.115],[-.065,.275,.105],[.0,.30,.13],[.09,.255,.07]].forEach(([x,y,z])=>{const s=new T.IcosahedronGeometry(.028,0);s.translate(x,y,z);parts.push(paint(s,"#ffffff","#ffffff",0,1))});
  return merge(parts)}

/* ---------- 소품 텍스처: 원작 '공중 네모 등불' 종이 상자 (크림 종이 + 앰버 물감 + 가로 연필선 + 먹 테두리) ---------- */
function lanternMat(){if(lanternMat.t)return lanternMat.t;const c=document.createElement("canvas");c.width=128;c.height=160;const g=c.getContext("2d");
  g.fillStyle="#fff2d6";g.fillRect(0,0,128,160);
  let q=g.createRadialGradient(64,80,4,64,80,90);q.addColorStop(0,"rgba(255,244,190,.95)");q.addColorStop(.55,"rgba(255,196,104,.55)");q.addColorStop(1,"rgba(255,176,96,.35)");
  g.fillStyle=q;g.fillRect(0,0,128,160);
  g.strokeStyle="rgba(192,96,42,.55)";g.lineWidth=2.4;for(let y=22;y<150;y+=22){g.beginPath();g.moveTo(7,y);g.lineTo(121,y);g.stroke()}
  g.strokeStyle="rgba(43,36,64,.9)";g.lineWidth=6;g.strokeRect(4,4,120,152);g.strokeStyle="rgba(43,36,64,.35)";g.lineWidth=2;g.strokeRect(12,12,104,136);
  g.fillStyle="rgba(255,250,220,.55)";g.beginPath();g.ellipse(64,80,28,38,0,0,6.3);g.fill();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return lanternMat.t=new T.MeshBasicMaterial({map:t,toneMapped:false})}

/* ---------- 만들기 ---------- */
function buildWorldScenery(def){
  const W3=A.W3,L=A.L,R=rand(5202),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:null,t:0};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘 */
  const sky=skyMesh();W3.group.add(sky);S.sky=sky;S.skyU=sky.material.uniforms;

  /* ---------- 지그재그 종이 산 두 줄 (원작 forest2 톱니 능선 + 접힌 면 명암) ---------- */
  const far=farMat(-2.4,1.5);S.farMat=far;
  const mkZig=(o)=>{const m=new T.Mesh(zigRowGeo(o),farMat(-2.4,1.8));m.renderOrder=-22;m.frustumCulled=false;m.name="w52look";
    const grp=new T.Group();grp.name="w52look";grp.add(m);
    /* 먼 산 뒤쪽 작은 등불 점 */
    const nd=o.dots||0;if(nd){const a=new Float32Array(nd*3),c=new Float32Array(nd*3),col=lin("#ffb860");for(let i=0;i<nd;i++){a[i*3]=o.x0+8+R()*(o.x1-o.x0-16);a[i*3+1]=(o.base+2.2)+R()*3.4;a[i*3+2]=-54-R()*4;const b=.5+R()*.5;c[i*3]=col.r*b;c[i*3+1]=col.g*b;c[i*3+2]=col.b*b}
      const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(a,3));g.setAttribute("color",new T.BufferAttribute(c,3));
      const pts=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:o.dotS||2.4,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));pts.name="w52look";grp.add(pts);S.farDots=S.farDots||[];S.farDots.push(pts)}
    W3.group.add(grp);addLayer(grp,o.f||.94,0,o.fy||.34);return grp};
  /* 먼 줄: 더 높고 옅은 톱니 산 */
  mkZig({x0:-90,x1:L.W+90,base:-1.8,seed:17,f:.905,fy:.26,dots:22,dotS:3.4,top:24,hz:.26,mist:.30,
    layers:[{z:-92,h:16.4,amp:6.6,col:"#4a5490",tooth:2.5},{z:-90,h:13.8,amp:6.0,col:"#414b88",tooth:2.2},{z:-88,h:11.4,amp:5.2,col:"#37407c",tooth:1.9}]});
  /* 가운데 줄: 원작 forest2 톱니 산 (뾰족한 이) */
  mkZig({x0:-70,x1:L.W+70,base:-1.7,seed:29,f:.935,fy:.32,dots:14,dotS:2.6,top:18,hz:.12,mist:.26,
    layers:[{z:-58,h:12.8,amp:5.2,col:"#46528e",tooth:1.7},{z:-56,h:10.6,amp:4.6,col:"#3b4682",tooth:1.45},{z:-54,h:8.6,amp:4.0,col:"#313b76",tooth:1.25}]});

  /* ---------- 원작 삼각 소나무 두 줄: 먼 줄(푸른 기) · 가까운 줄(먹선 윤곽 또렷) ---------- */
  const mkPine=(o)=>{const m=new T.Mesh(pineRowGeo(o),farMat(-2.4,o.fadeHi===undefined?1.6:o.fadeHi));m.renderOrder=-18;m.frustumCulled=false;m.name="w52look";
    const grp=new T.Group();grp.name="w52look";grp.add(m);W3.group.add(grp);addLayer(grp,o.f,0,o.fy||.4);return grp};
  mkPine({x0:-30,x1:L.W+30,z:-32,zJit:5,gap:9.6,hMin:4.2,hMax:6.0,seed:53,hz:.30,mist:.30,top:10,f:.962,fy:.40,fadeHi:2.0});
  mkPine({x0:-24,x1:L.W+24,z:-14,zJit:3.5,gap:11.5,hMin:2.8,hMax:4.4,seed:71,hz:.12,mist:.18,top:8,f:.978,fy:.46,fadeHi:.8});

  /* ---------- 안개 띠: 청보라-앰버 가우시안 (직선 없음) ---------- */
  const hzA=hazeMesh(L.W+320,24,"#76585e","#263068",.9);hzA.position.set(L.W/2-160,4.2,-46);W3.group.add(hzA);addLayer(hzA,1.0,4.2,.42);S.hzA=hzA;
  const hzB=hazeMesh(L.W+360,44,"#2a3470","#333e80",.72);hzB.position.set(L.W/2-180,12,-72);W3.group.add(hzB);addLayer(hzB,.98,12,.3);S.hzB=hzB;
  const hzC=hazeMesh(L.W+320,8.2,"#312e62","#273272",.95);hzC.position.set(L.W/2-160,1.55,-44);W3.group.add(hzC);addLayer(hzC,1.0,1.2,.42);S.hzC=hzC;
  const f=mkField(L,R,low);S.ground=f;
}

/* ---------- 숲 바닥 들판 만들기 (남보라 종이 바닥, 먼 곳은 안개색으로 완전히 녹는다) ---------- */
function mkField(L,R,low){
  const x0=-36,x1=L.W+36,NX=Math.round((x1-x0)/1.2),zs=[-.95,-1.3,-1.75,-2.3,-2.95,-3.8,-4.9,-6.4,-8.4,-11,-14.5,-19,-24.5,-31,-38,-45,-52];
  const pos=[],ix=[];
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  const gm=new T.MeshLambertMaterial({color:0xffffff});
  const P={uG1:{value:lin("#29356c")},uG2:{value:lin("#303c74")},uG3:{value:lin("#263264")},uG4:{value:null},uPool:{value:null},uPoolW:{value:L.W},uT:{value:0},uPoolCol:{value:lin("#ffb45c")},uHaze:{value:HZC}};
  gm.userData.P=P;
  gm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uG1;uniform vec3 uG2;uniform vec3 uG3;uniform vec3 uG4;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolCol;uniform vec3 uHaze;\nfloat gh2(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}")
      .replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat n1=sin(q.x*.31+q.y*.19)+sin(q.y*.43-q.x*.15+1.4)+0.6*sin(q.x*.8+q.y*.6);\nvec3 cc=mix(uG1,uG2,clamp(.5+.5*sin(q.x*.16+q.y*.3),0.,1.));\ncc=mix(cc,uG3,smoothstep(.7,1.3,n1)*.28);\nfloat gr=gh2(floor(q*26.0));cc*=.93+.13*gr;\n/* 종이 얼룩: 아주 옅은 물감 번짐 */\ncc=mix(cc,uG2,smoothstep(.55,1.15,sin(q.x*.12-q.y*.22+1.7)+.5*sin(q.y*.4))*0.20);\nvec2 dq=q*2.3;vec2 cid=floor(dq);vec2 cf=fract(dq)-.5;float dd=length(cf-(vec2(gh2(cid+1.3),gh2(cid+2.7))-.5)*.62);cc+=vec3(.50,.62,1.0)*smoothstep(.12,.0,dd)*step(.90,gh2(cid+5.1))*.55;\nvec4 pl=texture2D(uPool,vec2(clamp(q.x/uPoolW,.003,.997),.5));\nfloat pf=exp(-pow((q.y+0.75)/1.45,2.0));\ncc+=uPoolCol*(pl.r+pl.g*.72)*pf*(.86+.14*sin(uT*2.1+q.x*.55))*.52;\ncc=mix(cc,uG4,smoothstep(22.0,47.0,-q.y)*.98);\ndiffuseColor.rgb*=cc;}")};
  gm.customProgramCacheKey=()=>"w52field";
  const mesh=new T.Mesh(g,gm);mesh.name="w52look";mesh.receiveShadow=true;mesh.frustumCulled=false;S.group.add(mesh);return{mesh,P};
}

/* ---------- 1D 빛웅덩이 텍스처: 등불 가로 위치 → 하늘·바닥 셰이더가 추가 드로우콜 없이 읽는다 ---------- */
function poolTex(L,entries){const N=512,data=new Uint8Array(N*4);
  for(let i=0;i<N;i++){const x=(i+.5)/N*L.W;let g1=0,g2=0;
    for(let k=0;k<entries.length;k++){const e=entries[k],dx=x-e[0];if(dx>e[1]*3||dx<-e[1]*3)continue;const v=e[2]*Math.exp(-dx*dx/(2*e[1]*e[1]));if(e[3]===1)g1+=v;else g2+=v}
    data[i*4]=Math.min(255,Math.round(255*Math.min(1,g1)));data[i*4+1]=Math.min(255,Math.round(255*Math.min(1,g2)));data[i*4+2]=0;data[i*4+3]=255}
  const t=new T.DataTexture(data,N,1,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;A.keepTex(t);return t}

/* ---------- 발판·소품·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77),low=A.GQ&&A.GQ.level==="low";
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 보라 종이 블록 + 민트 윗물감 띠 + 보라 물방울 무늬 (원작 soil2·typical 종이 블록 톤) */
  const wall=paperMat({a:V("#6a6a8e"),b:V("#5c5c82"),c:V("#7a7a9c"),band:V("#52aa9c"),band2:V("#327e86"),dot:V("#3a326c"),ink:V("#181538"),gap:V("#111030"),w:1,h:1},"wall");
  const brick=paperMat({a:V("#66668a"),b:V("#58587e"),c:V("#767698"),band:V("#52aa9c"),band2:V("#327e86"),dot:V("#3a326c"),ink:V("#181538"),gap:V("#111030"),w:1,h:1},"brick");
  const oldBrick=W3.brickMat;
  W3.group.traverse(o=>{if(o.name==="w52look")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry"){if(o===W3.capMesh)o.visible=false;return}}});
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===oldBrick)m.material=brick}
  W3.brickMat=brick;

  /* 숲 바닥 윗면: 둥근 민트 캡 (이슬·빛웅덩이는 셰이더) */
  const caps=[[],[],[]],cR=rand(9);
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+cR()*.10});
  S.capM=capMat();
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60})});

  /* 무빙 발판: 보라 종이 판 + 민트 끝 + 등불 무늬 */
  const trimM=A.std({color:lin("#5fc4b2"),roughness:.55,metalness:.08,envMapIntensity:.3});
  const moveTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#8a88c6";g.fillRect(0,0,256,64);
    const R2=rand(5);for(let i=0;i<70;i++){g.fillStyle="rgba(40,34,80,"+(0.06+R2()*.12)+")";g.fillRect(0,R2()*64,256,1+R2()*1.6)}for(let i=0;i<220;i++){g.fillStyle="rgba(220,220,255,"+(0.03+R2()*.07)+")";g.fillRect(R2()*256,R2()*64,R2()*12+2,1.2)}
    /* 보라 물방울 무늬 */
    for(let i=0;i<6;i++){g.fillStyle="rgba(76,68,136,.5)";g.beginPath();g.ellipse(30+i*38+(i%2?0:10),36+(i%2?8:-6),9,6,0,0,6.3);g.fill()}
    g.fillStyle="#63c9b6";g.fillRect(0,0,256,9);g.fillRect(0,55,256,9);
    g.fillStyle="rgba(143,230,210,.85)";g.fillRect(0,2,256,2);
    g.strokeStyle="#1f1a42";g.lineWidth=4;g.strokeRect(2,2,252,60);
    /* 가운데 종이 등불 무늬 */
    g.fillStyle="#ffe09a";g.beginPath();g.moveTo(128,17);g.lineTo(142,32);g.lineTo(128,47);g.lineTo(114,32);g.closePath();g.fill();
    g.fillStyle="#c0602a";g.beginPath();g.moveTo(128,25);g.lineTo(135,32);g.lineTo(128,39);g.lineTo(121,32);g.closePath();g.fill();
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const moveM=A.std({color:16777215,map:moveTex,roughness:.86,envMapIntensity:.22});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07,.06)}catch(e){}
    mesh.material=moveM;mesh.children.forEach(c=>{if(c.isMesh){c.material=trimM;c.geometry=new T.BoxGeometry(.08,.3,1.12)}}) });

  /* 지형 높이 읽기 */
  const solidT=v=>v===1||v===2||v===3||v===4||v===5;
  const colTop=x=>{if(x<0||x>=L.W)return -1;for(let y=L.H-1;y>=0;y--)if(solidT(L.t[y*L.W+x]))return y+1;return -1};
  const cpX=(L.cps&&L.cps[0])?L.cps[0].x:(L.cp?L.cp.x:71.5),goalX=L.goal?L.goal.x:184.5,startX=L.start?L.start[0]:3.5,exitX=L.exitX||191.5;
  const flatTop=x=>{const a=colTop(Math.floor(x-.55)),b=colTop(Math.floor(x)),c=colTop(Math.floor(x+.55));return(a===b&&b===c&&b>=2)?b:-1};
  const runs=[];{let st=-1;for(let x=0;x<=L.W;x++){const ok0=x<L.W&&flatTop(x)===2;if(ok0&&st<0)st=x;if(!ok0&&st>=0){runs.push([st,x-1]);st=-1}}}

  /* ---------- 공중 네모 등불 (원작: 줄에 매달려 둥실거리는 종이 상자) ---------- */
  const lants=[],lanPool=[],lanSpots=[];
  for(let x=6.4;x<L.W-7;x+=8.5+R()*4.5){
    const top=flatTop(x);if(top<2||top>4)continue;
    if(Math.abs(x-cpX)<1.8||Math.abs(x-goalX)<2.4)continue;
    const y=top+2.65+R()*1.05,z=-1.45+R()*0.8,s=.86+R()*0.36;
    lants.push({x,y,z,s,ph:R()*6.28,sw:(R()-.5)*0.14});
    lanPool.push([x,1.25,1.0,1]);
    lanSpots.push({x,y:y+.05,z:.45,col:16756832,i:1.15});
  }
  S.lants=lants;S.lanPool=lanPool;
  if(lants.length){
    const lg=new T.BoxGeometry(.5,.62,.5),lm=lanternMat();
    S.lanMesh=new T.InstancedMesh(lg,lm,lants.length);S.lanMesh.name="w52look";S.lanMesh.frustumCulled=false;S.lanMesh.castShadow=false;S.lanMesh.receiveShadow=false;S.group.add(S.lanMesh);
    S.strMesh=new T.InstancedMesh(new T.BoxGeometry(.022,2.2,.022),new T.MeshBasicMaterial({color:lin("#201c44")}),lants.length);S.strMesh.name="w52look";S.strMesh.frustumCulled=false;S.group.add(S.strMesh);
    /* 등불 빛망울(따뜻한 한 점목록, 한 드로우콜) */
    const pos=new Float32Array(lants.length*3),col=new Float32Array(lants.length*3),cw=lin("#ffbe6a");
    lants.forEach((p,i)=>{pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z+.32;col[i*3]=cw.r;col[i*3+1]=cw.g;col[i*3+2]=cw.b});
    const gg=new T.BufferGeometry;gg.setAttribute("position",new T.BufferAttribute(pos,3));gg.setAttribute("color",new T.BufferAttribute(col,3));
    S.lanGlow=new T.Points(gg,new T.PointsMaterial({map:glowTex(),size:2.05,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    S.lanGlow.name="w52look";S.lanGlow.frustumCulled=false;S.group.add(S.lanGlow);
    S.lanGlowArr=pos;
  }

  /* ---------- 작은 발광 버섯 (원작 mush: 민트 갓 + 흰 점, 바닥 위 드문드문) ---------- */
  const mushes=[],mushGlow=[];
  runs.forEach(([a,b])=>{let x=a+1.3+R()*1.4;while(x<b-0.8){
    const nearCp=Math.abs(x-cpX)<1.7,nearGoal=Math.abs(x-goalX)<2.2,nearStart=Math.abs(x-startX)<3.0;
    if(!nearCp&&!nearGoal&&!nearStart&&R()<.78){
      const s=.62+R()*.42,z=-1.7+R()*0.75;
      mushes.push({x,y:2.03,z,s,a:(R()-.5)*.5,k:.92+R()*.14});
      mushGlow.push([x,2.03+.21*s,z+.05]);
      if(R()<.45){const x2=x+(R()<.5?-0.34:0.34),s2=s*(.55+R()*.25);if(x2>a+.5&&x2<b-.4){mushes.push({x:x2,y:2.03,z:z-.12,s:s2,a:(R()-.5)*.5,k:.9+R()*.14});mushGlow.push([x2,2.03+.21*s2,z-.05])}}
      x+=4.2+R()*4.6}else x+=1.4+R()*1.2}});
  if(mushes.length){
    const mm=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
    field(mushGeo(),mm,mushes,{r:1.0,W:70,recv:false});
    const pos=new Float32Array(mushGlow.length*3),col=new Float32Array(mushGlow.length*3),ct=lin("#8ff0e2");
    mushGlow.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=ct.r;col[i*3+1]=ct.g;col[i*3+2]=ct.b});
    const gg=new T.BufferGeometry;gg.setAttribute("position",new T.BufferAttribute(pos,3));gg.setAttribute("color",new T.BufferAttribute(col,3));
    S.mushGlow=new T.Points(gg,new T.PointsMaterial({map:glowTex(),size:.72,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    S.mushGlow.name="w52look";S.mushGlow.frustumCulled=false;S.group.add(S.mushGlow);
  }

  /* 빛웅덩이 텍스처 */
  S.poolTex=poolTex(L,lanPool);
  if(S.capM&&S.capM.userData.P){S.capM.userData.P.uPool.value=S.poolTex;S.capM.userData.P.uPoolW.value=L.W}
  if(S.ground&&S.ground.P){const P=S.ground.P;P.uPool.value=S.poolTex;P.uPoolW.value=L.W;P.uG4.value=lin("#2b3670")}
  S.hzA.material.uniforms.uT.value=0;

  /* 반딧불·별가루 */
  const nM=low?34:72,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM*2);
  const cols=["#ffd27a","#ffe6a8","#bcd6ff","#8ff0e2"].map(lin);
  for(let i=0;i<nM;i++){mp[i*3]=-10+R()*(L.W+20);mp[i*3+1]=2.2+R()*8;mp[i*3+2]=-.9-R()*4.5;const c=cols[(R()*cols.length)|0],b=.55+R()*.45;mc[i*3]=c.r*b;mc[i*3+1]=c.g*b;mc[i*3+2]=c.b*b;mv[i*2]=.0012+R()*.0026;mv[i*2+1]=R()*6.28}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.BufferAttribute(mp,3));mg.setAttribute("color",new T.BufferAttribute(mc,3));
  S.fire=new T.Points(mg,new T.PointsMaterial({map:glowTex(),size:.30,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.fire.name="w52look";S.fire.frustumCulled=false;S.group.add(S.fire);S.fireV=mv;

  /* 등불 자리 실광원 */
  if(lanSpots.length)W3.lightSpots=W3.lightSpots.concat(lanSpots);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#0a0e30");A.scene.fog.color.copy(HZC);
  light();
  /* 첫 프레임에 등불·실 자리 한 번 잡기 */
  animLants(0);
}
/* 등불·실·빛망울 둥실거림 */
function animLants(t){if(!S||!S.lants)return;const L=S.lants;if(!S.lanMesh)return;const d=new T.Object3D;
  for(let i=0;i<L.length;i++){const p=L[i],dy=Math.sin(t*0.9+p.ph)*0.09;
    d.position.set(p.x,p.y+dy,p.z);d.rotation.set(0,p.sw*Math.sin(t*0.6+p.ph),p.sw*0.5*Math.sin(t*0.7+p.ph));d.scale.setScalar(p.s);d.updateMatrix();S.lanMesh.setMatrixAt(i,d.matrix);
    d.position.set(p.x,p.y+dy+0.31+1.1,p.z);d.rotation.set(0,0,0);d.scale.setScalar(1);d.updateMatrix();S.strMesh.setMatrixAt(i,d.matrix);
    if(S.lanGlowArr){S.lanGlowArr[i*3]=p.x;S.lanGlowArr[i*3+1]=p.y+dy;S.lanGlowArr[i*3+2]=p.z+0.32}}
  S.lanMesh.instanceMatrix.needsUpdate=true;S.strMesh.instanceMatrix.needsUpdate=true;
  if(S.lanGlow){S.lanGlow.geometry.attributes.position.needsUpdate=true}
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#b2c4ff"));LT.moon.intensity=1.02;
  LT.hemi.color.copy(lin("#8590e2"));LT.hemi.groundColor.copy(lin("#4e4a72"));LT.hemi.intensity=.55;
  LT.amb.color.copy(lin("#6f74c2"));LT.amb.intensity=.24;
  LT.key.color.copy(lin("#ffd9a8"));LT.key.intensity=.38;
  LT.rim.color.copy(lin("#ffbe86"));LT.rim.intensity=1.0;
  A.renderer.toneMappingExposure=.94}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·안개·등불·반딧불을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  if(S.sky){S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t}
  if(S.hzA){S.hzA.material.uniforms.uT.value=t}if(S.hzB){S.hzB.material.uniforms.uT.value=t}if(S.hzC){S.hzC.material.uniforms.uT.value=t}
  if(S.capM&&S.capM.userData.P)S.capM.userData.P.uT.value=t;
  if(S.ground&&S.ground.P)S.ground.P.uT.value=t;
  animLants(t);
  if(S.lanGlow)S.lanGlow.material.opacity=.58+.12*Math.sin(t*1.9);
  if(S.mushGlow)S.mushGlow.material.opacity=.38+.10*Math.sin(t*1.5+0.7);
  if(S.fire){const a=S.fire.geometry.attributes.position.array,n=a.length/3,v=S.fireV;
    for(let i=0;i<n;i++){a[i*3]+=Math.sin(t*.5+v[i*2+1])*.0035;a[i*3+1]+=v[i*2];if(a[i*3+1]>10.4)a[i*3+1]=2.0;if(a[i*3]>cx+20)a[i*3]-=40;if(a[i*3]<cx-20)a[i*3]+=40}
    S.fire.geometry.attributes.position.needsUpdate=true;S.fire.material.opacity=.70+.16*Math.sin(t*1.7)}
  if(S.farDots)S.farDots.forEach((p,i)=>{p.material.opacity=.42+.14*Math.sin(t*(1.1+i*.5)+i*2)});
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+46;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[.995,1.0,1.03],sat:.99,con:1.05,vig:.20,bl:.22,th:.93,lift:[.000,.002,.010]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 등불 숲 풍경만 맡는다 */
const api={on,world:buildWorldScenery,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK_W52=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W52=make(A);
  return {
    on:d=>isForest(d)?W52.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isForest(d))W52.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isForest(d)){try{m1.after&&m1.after(d)}catch(e){}W52.after(d)}else{W52.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();W52.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W52.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W52.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W52.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W52.mood&&W52.mood(k)},
    state:()=>W52.state()||(m1.state?m1.state():null)
  };
};
})();
