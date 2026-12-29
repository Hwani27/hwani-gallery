/* 지금 바로 점프 — 그림책 나라 '등불 숲'(테마 book2, 월드 재정렬 뒤 표시 4-2 · uid book-2) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 아무것도 하지 않는다(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장 데이터, 광고·결제는 건드리지 않는다.
   - 밤 그림책 숲: 깊은 청남·인디고 수채화 밤하늘 + 별 두 겹 + 반딧불/별가루, 겹겹이 접힌 종이 밤나무·언덕 실루엣(청보라-앰버 안개로 밑동이 녹아 직선 끊김 0),
     목재·종이 결의 어두운 숲 바닥 + 반짝이는 이슬·금박 테두리, 접지 그림자가 있는 종이 등불 기둥·줄등불(빛웅덩이는 바닥 셰이더에 구워 드로우콜 0)·접이식 종이 통나무·종이 나방.
   - 버섯·이끼·우주·초승달, 칼같이 끊기는 직선 수평선, 허공에 뜬 소품은 넣지 않는다.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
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
const PAL={skyTop:"#03061c",skyMid:"#081238",skyLow:"#13225c",skyHor:"#2c3c88",wash:"#1f3574",violet:"#3a2c78",warm:"#c47a3c",
  haze:"#33437f",hazeCool:"#1c2658",hazeWarm:"#8a6248",lit:"#c8d4ff",shade:"#0a1238"};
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

/* ---------- 재질: 목재·종이 결 블록 (둥근 판 + 나뭇결·종이 섬유·금박 가루) ---------- */
function woodMat(o,key){const m=A.std({color:16777215,roughness:.93,metalness:0,envMapIntensity:.16});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGold={value:o.gold};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGold;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float sx=q.x/uSz.x+lh(vec2(row,3.0))*0.6;vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*uSz.x,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=uSz*0.5-vec2(0.020);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.095);float ins=1.0-smoothstep(-aa,aa,d);
float bv=lbox(lp+vec2(0.030,-0.044),hs,0.095)-lbox(lp-vec2(0.030,-0.044),hs,0.095);
vec3 w=mix(uA,uB,lh(id));w=mix(w,uC,step(0.78,lh(id+7.0))*0.72);w*=0.9+0.2*lh(id+13.0);
/* 나뭇결 가로결 + 종이 섬유 */
float gr=sin(lp.y*52.0+id.x*2.3+lh(id+3.0)*6.0)*0.5+0.5;w*=0.9+0.16*gr;
float fib=lh(floor(vec2(lp.x*16.0,lp.y*84.0))+id*3.7);w*=1.0+0.08*(step(0.86,fib)-0.42);
/* 금박 가루 드문 반점 */
float gf=lh(floor(lp*vec2(9.0,9.0))+id*7.1);w=mix(w,uGold,step(0.985,gf)*0.55);
w*=1.0+clamp(-bv*7.0,-1.0,1.0)*0.24*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,w,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"w52wood_"+(key||"a");return m}

/* ---------- 재질: 숲 바닥 윗면 (이슬 반짝임 + 등불 빛웅덩이를 셰이더에 구워 드로우콜 0) ---------- */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  const P={uPool:{value:null},uPoolW:{value:200},uT:{value:0},uPoolCol:{value:lin("#ffb056")},uDew:{value:lin("#9fc4ff")}};m.userData.P=P;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying float vUp;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vUp=normalize(mat3(modelMatrix)*nw).y;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;varying float vUp;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolCol;uniform vec3 uDew;
float lh2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{float top=smoothstep(0.35,0.80,vUp);
 /* 나무판 가로 이음매 + 미세 결 */
 float seam=smoothstep(0.02,0.0,abs(fract(vLw.z*1.9+0.15)-0.5)-0.47);
 diffuseColor.rgb*=0.93+0.10*lh2(floor(vec2(vLw.x*3.0,vLw.z*6.0)));
 /* 반딧불 같은 이슬: 드문 작은 둥근 반짝임 */
 vec2 dq=vLw.xz*2.7; vec2 cid=floor(dq); vec2 cf=fract(dq)-0.5;
 float dd=length(cf-(vec2(lh2(cid+1.3),lh2(cid+2.7))-0.5)*0.62);
 float tw=0.55+0.45*sin(uT*2.4+vLw.x*3.3+vLw.z*2.1);
 diffuseColor.rgb+=uDew*smoothstep(0.11,0.0,dd)*step(0.90,lh2(cid+5.1))*top*0.55*tw;
 /* 등불 빛웅덩이: 1D 풀 텍스처(가로 위치) × 깊이 감쇠. 추가 메시 0 */
 vec4 pl=texture2D(uPool,vec2(clamp(vLw.x/uPoolW,0.003,0.997),0.5));
 float pf=exp(-pow((vLw.z+0.52)/0.95,2.0));
 float pulse=0.86+0.14*sin(uT*2.1+vLw.x*0.55);
 diffuseColor.rgb+=uPoolCol*(pl.r+pl.g*0.72)*pf*top*pulse*0.62;
}`)};
  m.customProgramCacheKey=()=>"w52cap";return m}

/* ---------- 먼 숲 실루엣 재질: 접힌 종이 면의 각도로 밝기를 나누고, 낮은 밑동은 안개로 녹인다 ---------- */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,fog:false,
  uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uShade:{value:new T.Vector3(.52,.58,.88)},uLit:{value:new T.Vector3(1.35,1.38,1.55)},uHaze:{value:HZC},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uShade;uniform vec3 uLit;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.85,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.12);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
/* 밑동(낮은 높이)은 아래 안개와 같은 빛으로 녹여, 숲 실루엣이 직선으로 끊겨 보이지 않게 */
h=max(h,1.0-smoothstep(-1.7,1.1,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};

/* ---------- 접힌 종이 밤나무·언덕 한 줄 ---------- */
function rowGeo(o){
  const R=rand(o.seed),pos=[],col=[],c=new T.Color,tint=lin(o.tint);
  const add=(x,y,z,k)=>{pos.push(x,y,z);c.copy(tint).multiplyScalar(k);col.push(c.r,c.g,c.b)};
  const tri=(a,b,d,ka,kb,kd)=>{add(a[0],a[1],a[2],ka);add(b[0],b[1],b[2],kb);add(d[0],d[1],d[2],kd)};
  const quad=(a,b,d,e,ka,kb,kd,ke)=>{tri(a,b,d,ka,kb,kd);tri(a,d,e,ka,kd,ke)};
  const P1=R()*6.28,P2=R()*6.28,P3=R()*6.28;
  const hf=x=>o.hillH?o.hillH*(0.50+0.30*Math.sin(x*.085+P1)+0.16*Math.sin(x*.21+P2)+0.08*Math.sin(x*.45+P3)):0;
  /* 완만하게 굽이치는 종이 언덕 커튼: 밑동은 어둡게, 능선은 밝게 */
  if(o.hillH){const N=Math.round((o.x1-o.x0)/1.4),yb=o.base-3.4;
    for(let i=0;i<N;i++){const x0=o.x0+(o.x1-o.x0)*i/N,x1=o.x0+(o.x1-o.x0)*(i+1)/N,y0=o.base+hf(x0),y1=o.base+hf(x1);
      quad([x0,yb,o.z],[x1,yb,o.z],[x1,y1,o.z],[x0,y0,o.z],.40,.40,1.05,1.05)}}
  /* 접힌 나무들: 소나무(층층 삼각 접기) · 둥근 나무(부채꼴 접기) */
  if(o.trees){for(let x=o.x0+R()*(o.gap||4);x<o.x1;x+=(o.gap||4)*(.7+R()*.6)){
    const kind=R(),h=o.hMinT+(o.hMaxT-o.hMinT)*Math.pow(R(),1.3),w=h*(o.wide||.36)+.5;
    const by=o.base+hf(x)*.9+R()*.25,z=o.z+2.5-R()*5,b0=.86+R()*.24;
    if(kind<.66){const tiers=h>(o.hMinT+(o.hMaxT-o.hMinT)*.5)?4:3,d=w*.45;
      for(let k=0;k<tiers;k++){const t0=k/tiers,ht=h*(k===0?.44:.38),yb=by+h*t0*.88,yt=Math.min(by+h,yb+ht),wb=w*(1-.72*t0);
        const Lp=[x-wb/2,yb,z],Rp=[x+wb/2,yb,z],M=[x,yb,z+d],Ap=[x,yt,z+d*.16],k0=(.72+.34*t0)*b0;
        tri(Lp,M,Ap,k0*.80,k0*1.06,k0*1.0);tri(M,Rp,Ap,k0*1.06,k0*.90,k0*1.0)}
    }else{const tw=w*.17,th_=h*.42;
      const Lp=[x-tw/2,by,z],Rp=[x+tw/2,by,z],M=[x,by,z+tw*.6];
      quad(Lp,[x-tw/2,by+th_,z],[x,by+th_,z+tw*.6],M,.26*b0,.26*b0,.4*b0,.32*b0);
      quad(M,[x,by+th_,z+tw*.6],[x+tw/2,by+th_,z],Rp,.32*b0,.4*b0,.4*b0,.26*b0);
      const cy=by+h*.70,rx=w*.46,ry=h*.30,N=9,d2=w*.4,cc=[x,cy,z+d2];let prev=null;
      for(let i=0;i<=N;i++){const a=i/N*6.2832,cur=[x+Math.cos(a)*rx,cy+Math.sin(a)*ry,z-.14*d2*Math.abs(Math.cos(a))];
        if(prev){const k0=(.78+.28*(0.5+0.5*Math.sin((i-.5)/N*6.2832)))*b0;tri(prev,cur,cc,k0*.9,k0*.9,1.06*b0)}prev=cur}
    }
  }}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  farTag(g,o.hz,o.mist,o.top);g.computeBoundingSphere();return g}

/* ---------- 밤하늘: 깊은 청남·인디고 수채화 + 별 두 겹 + 종이 결 ---------- */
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
k=mix(k,uWarm,wg*0.20*(0.82+0.18*sin(d.x*8.0+1.0)));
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

/* ---------- 숲 바닥 들판(타일 뒤에서 안개까지 이어지는 완만한 흙·이끼빛 숲바닥) ---------- */
function gy(x,z){const d=-z;let h=-1.05+.10*Math.sin(x*.23+z*.31)+.05*Math.sin(x*.51-z*.17+1.1);
  h+=smooth(5,24,d)*.5+smooth(20,50,d)*1.2;
  h+=smooth(4,22,d)*(.14*Math.sin(x*.26+.4)+.09*Math.sin(x*.57+1.7));
  return h}

/* ---------- 숲 바닥 윗면 한 칸: 둥근 앞자락 + 금박 테두리 ---------- */
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.082],[2,1,.072],[1,3,.065]][v];return .048+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.02*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#43393a"),topB=lin("#57473d"),topC=lin("#4c4038"),gold=lin("#c89a4a"),goldHi=lin("#ecc470"),goldD=lin("#8e642e"),low=lin("#1a1418"),back=lin("#161c2a");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    /* [z, y, nx, ny, nz, 색] — 뒤 가장자리부터 앞 자락(둥근 금박 입술)까지 */
    [[-.665,-.030,0,0,-1,back],[-.665,.050,0,.58,-.81,topA],[-.595,.058,0,.97,-.24,topA],[-.32,.063,0,1,0,topB],[-.02,.064,0,1,0,topA],[.28,.062,0,1,0,topB],[.52,.058,0,.98,.2,topC],
     [.585,.042,0,.72,.69,gold],[.64,.012,0,.3,.95,goldHi],[.66,-.028,0,.02,1,goldD],[.645,-.05-d*.55,0,-.2,1,low],[.60,-.05-d,0,-.62,.78,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<11;k++){const a=i*12+k,b=a+12;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 소품: 종이 등불 기둥 · 줄등불 기둥 · 접이식 통나무 · 접힌 고사리 · 종이 나방 ---------- */
function postGeo(){const parts=[];
  parts.push(paint(new T.BoxGeometry(.36,.09,.36).translate(0,.045,0),"#281c16","#52392a",0,.09));
  parts.push(paint(new T.CylinderGeometry(.082,.115,1.32,6).translate(0,.74,0),"#46301f","#7e5e3e",.08,1.42));
  parts.push(paint(new T.BoxGeometry(.24,.06,.24).translate(0,1.41,0),"#281c16","#4a3428",1.38,1.44));
  parts.push(paint(new T.BoxGeometry(.46,.055,.055).translate(.19,1.36,0),"#33221a","#6a4c34",1.33,1.38));
  parts.push(paint(new T.BoxGeometry(.028,.14,.028).translate(.36,1.27,0),"#22160f","#3a2820",1.2,1.34));
  parts.push(paint(new T.CylinderGeometry(.14,.10,.05,6).translate(.36,1.18,0),"#20140e","#4a3020",1.15,1.2));
  parts.push(paint(new T.CylinderGeometry(.10,.14,.05,6).translate(.36,.72,0),"#20140e","#4a3020",.70,.75));
  return merge(parts)}
function lampGlowGeo(){return merge([paint(new T.CylinderGeometry(.108,.108,.40,6).translate(.36,.95,0),"#ffb050","#fff0c0",.75,1.15)])}
function poleGeo(){const parts=[];
  parts.push(paint(new T.BoxGeometry(.40,.09,.40).translate(0,.045,0),"#281c16","#52392a",0,.09));
  parts.push(paint(new T.CylinderGeometry(.065,.10,2.92,6).translate(0,1.55,0),"#3f2c1d","#75573a",.08,3.0));
  parts.push(paint(new T.BoxGeometry(.20,.05,.20).translate(0,2.94,0),"#281c16","#4a3428",2.9,3.0));
  parts.push(paint(new T.IcosahedronGeometry(.085,0).translate(0,3.05,0),"#c89a4a","#f0c874",2.98,3.12));
  return merge(parts)}
function miniLampGeo(){const parts=[];
  parts.push(paint(new T.CylinderGeometry(.088,.088,.27,6).translate(0,-.135,0),"#ffb050","#fff0c0",-.27,0));
  parts.push(paint(new T.CylinderGeometry(.095,.06,.045,6).translate(0,.022,0),"#2a1c14","#4a3428",0,.045));
  return merge(parts)}
function logsGeo(){const parts=[];
  const log=(x,y,z,s)=>paint(new T.CylinderGeometry(.145*s,.145*s,.95*s,6).rotateZ(Math.PI/2).translate(x,y,z),"#44301f","#7c5a3c",y-.15*s,y+.15*s);
  parts.push(log(0,.16,0,1));parts.push(log(.05,.16,.31,1));parts.push(log(.02,.43,.15,.95));
  [[.476,.16,0],[-.476,.16,0],[.529,.16,.31],[-.421,.16,.31],[.494,.43,.15],[-.418,.43,.15]].forEach(([x,y,z])=>{const g=new T.CircleGeometry(.135,6).rotateY(x>0?Math.PI/2:-Math.PI/2).translate(x,y,z);parts.push(paint(g,"#b89468","#ecd2a2",y-.14,y+.14))});
  return merge(parts)}
function fernGeo(){const parts=[];
  for(let k=0;k<5;k++){const a=(k-2)*.30;const g=new T.ConeGeometry(.05,.46+(k===2?.1:0),3);g.translate(0,.23,0);g.rotateZ(a);g.translate((k-2)*.05,0,(k%2?.06:-.05));parts.push(paint(g,"#1c4640","#58a884",0,.5))}
  return merge(parts)}
function mothGeo(){const parts=[];
  parts.push(paint(new T.BoxGeometry(.035,.04,.13).translate(0,0,0),"#241a14","#4a3624",-.02,.02));
  [1,-1].forEach(s=>{const g=new T.BoxGeometry(.17,.012,.15);g.rotateZ(s*.42);g.rotateY(-s*.42);g.translate(s*.095,.03,.012);parts.push(paint(g,"#d0b072","#fff0c8",-.01,.05))});
  return merge(parts)}

/* ---------- 소품·표식 만들기 ---------- */
function buildWorldScenery(def){
  const W3=A.W3,L=A.L,R=rand(5202),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:null,t:0};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘 */
  const sky=skyMesh();W3.group.add(sky);S.sky=sky;S.skyU=sky.material.uniforms;

  /* 겹겹 접힌 종이 밤숲 실루엣 세 줄 (낮게, 밑동은 안개에 닿는다) */
  const far=farMat();S.farMat=far;
  const mkRow=(o)=>{const geo=rowGeo(o);const m=new T.Mesh(geo,far);m.renderOrder=-16;m.frustumCulled=false;const grp=new T.Group();grp.name="w52look";grp.add(m);
    /* 먼 숲의 작은 등불 점(낮게) */
    const nd=o.dots||0;if(nd){const a=new Float32Array(nd*3),c=new Float32Array(nd*3),col=lin("#ffb050");for(let i=0;i<nd;i++){a[i*3]=o.x0+8+R()*(o.x1-o.x0-16);a[i*3+1]=o.base+0.6+R()*2.8;a[i*3+2]=o.z+3+R()*2;const b=.5+R()*.5;c[i*3]=col.r*b;c[i*3+1]=col.g*b;c[i*3+2]=col.b*b}
      const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(a,3));g.setAttribute("color",new T.BufferAttribute(c,3));
      const pts=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:o.dotS||1.9,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));pts.name="w52look";grp.add(pts);S.farDots=S.farDots||[];S.farDots.push(pts)}
    W3.group.add(grp);addLayer(grp,o.f,0,o.fy||.34);return grp};
  /* 먼 줄: 낮은 접힌 언덕 + 성긴 소나무 */
  mkRow({tint:"#586ec8",z:-104,seed:17,hillH:3.4,x0:-44,x1:L.W+48,base:-1.9,trees:1,gap:5.4,hMinT:3.8,hMaxT:7.8,wide:.32,hz:.44,mist:.36,top:9,dots:26,dotS:2.4,f:.93,fy:.34});
  /* 가운데 줄: 접힌 소나무·둥근 나무 숲 */
  mkRow({tint:"#4c60bc",z:-80,seed:29,hillH:2.4,x0:-42,x1:L.W+46,base:-1.5,trees:1,gap:3.7,hMinT:2.8,hMaxT:6.2,wide:.34,hz:.26,mist:.26,top:8,dots:22,dotS:2.0,f:.955,fy:.4});
  /* 가까운 줄: 큰 접힌 밤나무 몇 그루 + 낮은 덩불 언덕 */
  mkRow({tint:"#4356b0",z:-56,seed:43,hillH:1.5,x0:-40,x1:L.W+44,base:-1.1,trees:1,gap:4.8,hMinT:2.2,hMaxT:4.9,wide:.40,hz:.12,mist:.16,top:6,dots:14,dotS:1.7,f:.975,fy:.5});

  /* 안개 띠 두 겹: 청보라-앰버 가우시안 */
  const hzA=hazeMesh(L.W+300,24,"#8a6248","#2c3a7e",.9);hzA.position.set(L.W/2-150,5.2,-52);W3.group.add(hzA);addLayer(hzA,1.0,5.2,.42);S.hzA=hzA;
  const hzB=hazeMesh(L.W+340,40,"#33437f","#3a4a94",.72);hzB.position.set(L.W/2-170,11,-82);W3.group.add(hzB);addLayer(hzB,.98,11,.3);S.hzB=hzB;
  const hzC=hazeMesh(L.W+320,8.6,"#3a3a62","#2c3a78",.95);hzC.position.set(L.W/2-160,1.75,-50.4);W3.group.add(hzC);addLayer(hzC,1.0,1.35,.42);S.hzC=hzC;
  const f=mkField(L,R,low);S.ground=f;

  /* 발자국·접지 그림자·등불·소품은 after() 에서 (월드가 다 지어진 뒤) */
}

/* ---------- 숲 바닥 들판 만들기 ---------- */
function mkField(L,R,low){
  const x0=-36,x1=L.W+36,NX=Math.round((x1-x0)/1.2),zs=[-.95,-1.3,-1.75,-2.3,-2.95,-3.8,-4.9,-6.4,-8.4,-11,-14.5,-19,-24.5,-31,-38,-45,-52];
  const pos=[],ix=[];
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  const gm=new T.MeshLambertMaterial({color:0xffffff});
  const P={uG1:{value:lin("#463630")},uG2:{value:lin("#5a483a")},uG3:{value:lin("#24403c")},uG4:{value:null},uPool:{value:null},uPoolW:{value:L.W},uT:{value:0},uPoolCol:{value:lin("#ffb056")},uHaze:{value:HZC}};
  gm.userData.P=P;
  gm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uG1;uniform vec3 uG2;uniform vec3 uG3;uniform vec3 uG4;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolCol;uniform vec3 uHaze;\nfloat gh2(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}")
      .replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat n1=sin(q.x*.31+q.y*.19)+sin(q.y*.43-q.x*.15+1.4)+0.6*sin(q.x*.8+q.y*.6);\nvec3 cc=mix(uG1,uG2,clamp(.5+.5*sin(q.x*.16+q.y*.3),0.,1.));\ncc=mix(cc,uG3,smoothstep(.7,1.3,n1)*.24);\ncc=mix(cc,uG4,smoothstep(14.0,44.0,-q.y)*.86);\nfloat gr=gh2(floor(q*26.0));cc*=.93+.12*gr;\nvec2 dq=q*2.3;vec2 cid=floor(dq);vec2 cf=fract(dq)-.5;float dd=length(cf-(vec2(gh2(cid+1.3),gh2(cid+2.7))-.5)*.62);cc+=vec3(.45,.6,.95)*smoothstep(.12,.0,dd)*step(.90,gh2(cid+5.1))*.5;\nvec4 pl=texture2D(uPool,vec2(clamp(q.x/uPoolW,.003,.997),.5));\nfloat pf=exp(-pow((q.y+0.75)/1.45,2.0));\ncc+=uPoolCol*(pl.r+pl.g*.72)*pf*(.86+.14*sin(uT*2.1+q.x*.55))*.50;\ndiffuseColor.rgb*=cc;}")};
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
  /* 타일 본체(목재·종이 블록) · 벽돌(통나무 결 블록) */
  const wall=woodMat({a:V("#563a2c"),b:V("#6a4935"),c:V("#7d5a40"),gold:V("#d9a84e"),gap:V("#1a131c"),w:.5,h:.5},"wall");
  const brick=woodMat({a:V("#6e4c36"),b:V("#835e42"),c:V("#98714c"),gold:V("#e0b058"),gap:V("#1e1524"),w:.5,h:.3333},"brick");
  const oldBrick=W3.brickMat;
  W3.group.traverse(o=>{if(o.name==="w52look")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry"){if(o===W3.capMesh)o.visible=false;return}}});
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===oldBrick)m.material=brick}
  W3.brickMat=brick;

  /* 숲 바닥 윗면: 둥근 앞자락 + 금박 테두리 (이슬·빛웅덩이는 셰이더) */
  const caps=[[],[],[]],cR=rand(9);
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.93+cR()*.12});
  S.capM=capMat();
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60})});

  /* 무빙 발판: 금박 테두리 목재 판 */
  const trimM=A.std({color:lin("#d8a85a"),roughness:.42,metalness:.42,envMapIntensity:.55});
  const moveTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#5e4230";g.fillRect(0,0,256,64);
    const R2=rand(5);for(let i=0;i<70;i++){g.fillStyle="rgba(28,18,12,"+(0.08+R2()*.14)+")";g.fillRect(0,R2()*64,256,1+R2()*1.6)}for(let i=0;i<300;i++){g.fillStyle="rgba(190,150,110,"+(0.03+R2()*.06)+")";g.fillRect(R2()*256,R2()*64,R2()*12+2,1.2)}
    g.strokeStyle="#e8b858";g.lineWidth=5;g.strokeRect(8,8,240,48);g.strokeStyle="rgba(255,232,170,.55)";g.lineWidth=2;g.strokeRect(15,15,226,34);
    /* 가운데 종이 등불 무늬 */
    g.fillStyle="#ffd98a";g.beginPath();g.moveTo(128,16);g.lineTo(144,32);g.lineTo(128,48);g.lineTo(112,32);g.closePath();g.fill();
    g.fillStyle="#8a3c1c";g.beginPath();g.moveTo(128,24);g.lineTo(136,32);g.lineTo(128,40);g.lineTo(120,32);g.closePath();g.fill();
    g.fillStyle="rgba(255,240,200,.35)";g.fillRect(0,0,20,64);g.fillRect(236,0,20,64);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const moveM=A.std({color:16777215,map:moveTex,roughness:.86,envMapIntensity:.22});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07,.06)}catch(e){}
    mesh.material=moveM;mesh.children.forEach(c=>{if(c.isMesh){c.material=trimM;c.geometry=new T.BoxGeometry(.08,.3,1.12)}}) });

  /* 지형 높이 읽기 */
  const solidT=v=>v===1||v===2||v===3||v===4||v===5;
  const colTop=x=>{if(x<0||x>=L.W)return -1;for(let y=L.H-1;y>=0;y--)if(solidT(L.t[y*L.W+x]))return y+1;return -1};
  const cpX=(L.cps&&L.cps[0])?L.cps[0].x:(L.cp?L.cp.x:71.5),goalX=L.goal?L.goal.x:184.5,startX=L.start?L.start[0]:3.5,exitX=L.exitX||191.5;
  /* 바닥 높이 2 인 평지 구간 */
  const runs=[];{let st=-1;for(let x=0;x<=L.W;x++){const ok0=x<L.W&&colTop(x)===2;if(ok0&&st<0)st=x;if(!ok0&&st>=0){runs.push([st,x-1]);st=-1}}}
  const clearAir=(x,a,b)=>{const i0=Math.floor(a),i1=Math.ceil(b);for(let i=i0;i<=i1;i++)if(i<0||i>=L.W||colTop(i)!==2)return false;return true};

  /* 등불 기둥 자리 잡기 (줄등불로 이어질 짝은 긴 기둥) */
  const posts=[];
  runs.forEach(([a,b])=>{let x=a+1.7+R()*.9;while(x<b-1.2){
    const nearCp=Math.abs(x-cpX)<2.4,nearGoal=Math.abs(x-goalX)<3.0,nearStart=Math.abs(x-startX)<1.25;
    if(nearCp||nearGoal||nearStart){x+=1.0;continue}
    posts.push({x});x+=3.6+R()*1.7}});
  /* 줄등불: 이웃한 기둥 사이가 3.2~8.6 이고 그 사이 공기가 비었을 때 */
  const spans=[],used=new Set();
  for(let i=0;i<posts.length-1;i++){if(used.has(i))continue;const a=posts[i].x,b=posts[i+1].x,dx=b-a;
    if(dx<3.2||dx>8.6)continue;
    if(!clearAir(0,a+0.4,b-0.4))continue;
    const mid=(a+b)/2;if(Math.abs(mid-cpX)<2.8||Math.abs(mid-goalX)<3.6)continue;
    if(mid>53&&mid<68)continue;if(mid>136&&mid<149)continue;if(b>exitX-2.5)continue;
    spans.push({i,j:i+1,a,b,sag:.16+dx*.035,n:Math.max(3,Math.round(dx/1.35))});used.add(i);used.add(i+1)}
  const tall=new Set();spans.forEach(s=>{tall.add(s.i);tall.add(s.j)});

  /* 소품 배치 */
  const mkT=()=>({x:[],y:[],z:[],a:[],s:[]});
  const postL=mkT(),poleL=mkT();
  const logs=[],ferns=[],shadows=[],haloBig=[],haloSmall=[],poolE=[],mothsP=[],mothsF=[];
  const cWarm=lin("#ffc46a");
  posts.forEach((p,i)=>{const s=.98+R()*.12,a=(i%2?Math.PI:0)+ (R()-.5)*.12,y=2.062,z=-.52;
    const t=tall.has(i)?poleL:postL;(t.x).push(p.x);t.y.push(y);t.z.push(z);t.a.push(t===poleL?(R()-.5)*.1:a);t.s.push(t===poleL?.98+R()*.06:s);
    if(t!==poleL){const lx=p.x+(a?-.36:.36)*s;haloBig.push([lx,y+.95*s,z+.05,cWarm]);poolE.push([lx,.95,1.0,1]);S.spots=S.spots||[];S.spots.push({x:lx,y:y+1.0,z:.35,col:16760938,i:.85});
      mothsP.push({x:p.x+(a?-.22:.22)*s,y:y+1.44*s,z:z+.02,s:.9+R()*.25,a:(R()-.5)*.5});
      shadows.push({x:p.x,y:y+.085,z:z,s:.95,zz:.62,k:1})}
    else{shadows.push({x:p.x,y:y+.085,z:z,s:.72,zz:.5,k:1})}});
  /* 줄등불 로프 + 작은 등불 */
  const ropePos=[],ropeNor=[],ropeIdx=[];let ropeV=0;
  const miniL=[];
  spans.forEach((sp,n)=>{const yT=2.062+3.06,a=sp.a,b=sp.b,SEG=18;
    for(let k=0;k<SEG;k++){const t0=k/SEG,t1=(k+1)/SEG;
      const P=t=>{const tt=t;return [a+(b-a)*tt, 2.062+3.02 - sp.sag*4*tt*(1-tt), -0.52]};
      const p0=P(t0),p1=P(t1);
      /* 가는 네모 줄: 위아래 두 삼각형 띠 */
      const w=.022;
      ropePos.push(p0[0],p0[1]+w,p0[2], p1[0],p1[1]+w,p1[2], p1[0],p1[1]-w,p1[2], p0[0],p0[1]-w,p0[2]);
      for(let q=0;q<4;q++)ropeNor.push(0,0,1);
      ropeIdx.push(ropeV,ropeV+1,ropeV+2,ropeV,ropeV+2,ropeV+3);ropeV+=4}
    /* 줄에 매다는 작은 종이 등불 */
    for(let k=1;k<sp.n;k++){const tt=k/sp.n;const x=a+(b-a)*tt;const y=2.062+3.02-sp.sag*4*tt*(1-tt);const z=-.52;
      miniL.push({x:x,y:y-.045,z:z,s:.95+R()*.12,a:(R()-.5)*.5});
      haloSmall.push([x,y-.19,z+.03,cWarm]);poolE.push([x,1.6,.5,2])}
    const mid=(a+b)/2;S.spots.push({x:mid,y:2.062+2.4,z:.4,col:16760938,i:.5});
  });
  if(ropePos.length){const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(ropePos,3));rg.setAttribute("normal",new T.Float32BufferAttribute(ropeNor,3));rg.setIndex(ropeIdx);
    const rm=new T.Mesh(rg,new T.MeshBasicMaterial({color:lin("#7a6650"),side:T.DoubleSide}));rm.name="w52look";rm.frustumCulled=false;S.group.add(rm)}
  /* 통나무·고사리·나방(앉은 것) 배치 */
  runs.forEach(([a,b])=>{let x=a+1.4+R()*1.6;while(x<b-1.0){
    const nearCp=Math.abs(x-cpX)<2.2,nearGoal=Math.abs(x-goalX)<2.8,nearStart=Math.abs(x-startX)<1.0,blocked=colTop(Math.floor(x))!==2;
    if(!blocked&&!nearCp&&!nearGoal&&!nearStart&&R()<.42){logs.push({x:x,y:2.06,z:-.50,s:.86+R()*.16,a:(R()-.5)*.22});shadows.push({x,y:2.06+.085,z:-.50,s:1.18,zz:.86,k:1});
      if(R()<.8)ferns.push({x:x+(R()<.5?-.68:.66),y:2.06,z:-.72,s:.85+R()*.4,a:R()*.8,k:.92+R()*.12});x+=2.4+R()*.9}
    else x+=1.5+R()*.9}});
  /* 들판 가장자리 고사리 (캡 뒤) + 조금 먼 숲바닥 고사리(깊이감) */
  for(let i=0;i<(low?40:92);i++){const x=-8+R()*(L.W+16),z=-1.1-R()*3.4;ferns.push({x,y:gy(x,z)+.06,z,s:.7+R()*.55,a:R()*.9,k:.62+R()*.2})}
  for(let i=0;i<(low?22:46);i++){const x=-10+R()*(L.W+20),z=-4.4-R()*9.5;ferns.push({x,y:gy(x,z)+.08,z,s:1.15+R()*.75,a:R()*.9,k:.42+R()*.18})}
  /* 앉은 나방 */
  const lo=logs.length;for(let i=0;i<lo;i+=2){const lg=logs[i];mothsP.push({x:lg.x+(R()-.5)*.4,y:2.06+.62,z:-.5+(R()-.5)*.2,s:1.0+R()*.3,a:(R()-.5)*.8})}
  /* 날아다니는 나방 */
  for(let i=0;i<(low?6:13);i++){const x=4+R()*(L.W-8);mothsF.push({x0:x,y0:2.8+R()*2.6,z:-.30-R()*.35,ph:R()*6.28,amp:.6+R()*.9,sp:.35+R()*.5,s:1.05+R()*.4})}

  /* 반짝이는 이슬·빛웅덩이 텍스처 */
  S.poolTex=poolTex(L,poolE);
  if(S.capM&&S.capM.userData.P){S.capM.userData.P.uPool.value=S.poolTex;S.capM.userData.P.uPoolW.value=L.W}
  if(S.ground&&S.ground.P){const P=S.ground.P;P.uPool.value=S.poolTex;P.uPoolW.value=L.W;P.uG4.value=lin("#3a3a62")}
  S.hzA.material.uniforms.uT.value=0;

  /* 소품 인스턴스 그리기 */
  const propM=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.24});
  const glowM=new T.MeshBasicMaterial({vertexColors:true});
  const mkList=(t)=>t.x.map((x,i)=>({x,y:t.y[i],z:t.z[i],s:t.s[i],a:t.a[i],k:1}));
  field(postGeo(),propM,mkList(postL),{r:1.8,W:70,cast:true,recv:false});
  field(poleGeo(),propM,mkList(poleL),{r:2.2,W:70,cast:true,recv:false});
  field(lampGlowGeo(),glowM,mkList(postL),{r:1.4,W:70,recv:false});
  field(miniLampGeo(),glowM,miniL.map(q=>({x:q.x,y:q.y,z:q.z,s:q.s,a:q.a,k:1})),{r:1.0,W:70,recv:false});
  field(logsGeo(),propM,logs,{r:1.8,W:70,cast:true});
  field(fernGeo(),propM,ferns,{r:.8,W:70,recv:false});
  field(mothGeo(),propM,mothsP.map(q=>({...q,k:1})),{r:1.2,W:70,recv:false});
  /* 날아다니는 나방: 한 덩어리 인스턴스, tick 에서 행렬 갱신 */
  if(mothsF.length){const im=new T.InstancedMesh(mothGeo(),propM,mothsF.length);im.name="w52look";im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;
    const d0=new T.Object3D;mothsF.forEach((q,i)=>{d0.position.set(q.x0,q.y0,q.z);d0.scale.setScalar(q.s);d0.updateMatrix();im.setMatrixAt(i,d0.matrix)});
    S.group.add(im);S.mothM=im;S.mothL=mothsF}

  /* 접지 그림자 */
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,color:0xffffff});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false})}

  /* 등불 빛망울(한 점목록, 추가 드로우콜 최소) */
  const gt=glowTex();
  const mkPts=(list,size,op)=>{if(!list.length)return null;const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);
    list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];const c=p[3];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const pt=new T.Points(g,m);pt.name="w52look";pt.frustumCulled=false;S.group.add(pt);return pt};
  S.haloBig=mkPts(haloBig,1.75,.72);S.haloSmall=mkPts(haloSmall,1.05,.62);

  /* 반딧불·별가루 */
  const nM=low?40:86,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM*2);
  const cols=["#ffd27a","#ffe6a8","#bcd6ff","#ffb85c"].map(lin);
  for(let i=0;i<nM;i++){mp[i*3]=-10+R()*(L.W+20);mp[i*3+1]=2.2+R()*8;mp[i*3+2]=-.9-R()*4.5;const c=cols[(R()*cols.length)|0],b=.55+R()*.45;mc[i*3]=c.r*b;mc[i*3+1]=c.g*b;mc[i*3+2]=c.b*b;mv[i*2]=.0012+R()*.0026;mv[i*2+1]=R()*6.28}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.BufferAttribute(mp,3));mg.setAttribute("color",new T.BufferAttribute(mc,3));
  S.fire=new T.Points(mg,new T.PointsMaterial({map:gt,size:.30,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.fire.name="w52look";S.fire.frustumCulled=false;S.group.add(S.fire);S.fireV=mv;

  /* 등불 자리 실광원(가까운 8개) */
  if(S.spots&&S.spots.length)W3.lightSpots=W3.lightSpots.concat(S.spots);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#060a20");A.scene.fog.color.copy(HZC);
  light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#a9c0ff"));LT.moon.intensity=.94;
  LT.hemi.color.copy(lin("#7b8bdc"));LT.hemi.groundColor.copy(lin("#4a3a4e"));LT.hemi.intensity=.46;
  LT.amb.color.copy(lin("#6a6fb8"));LT.amb.intensity=.20;
  LT.key.color.copy(lin("#ffd7a2"));LT.key.intensity=.40;
  LT.rim.color.copy(lin("#ffb878"));LT.rim.intensity=1.05;
  A.renderer.toneMappingExposure=.98}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·안개·등불·반딧불·나방을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  if(S.sky){S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t}
  if(S.hzA){S.hzA.material.uniforms.uT.value=t}if(S.hzB){S.hzB.material.uniforms.uT.value=t}if(S.hzC){S.hzC.material.uniforms.uT.value=t}
  if(S.capM&&S.capM.userData.P)S.capM.userData.P.uT.value=t;
  if(S.ground&&S.ground.P)S.ground.P.uT.value=t;
  if(S.fire){const a=S.fire.geometry.attributes.position.array,n=a.length/3,v=S.fireV;
    for(let i=0;i<n;i++){a[i*3]+=Math.sin(t*.5+v[i*2+1])*.0035;a[i*3+1]+=v[i*2];if(a[i*3+1]>10.4)a[i*3+1]=2.0;if(a[i*3]>cx+20)a[i*3]-=40;if(a[i*3]<cx-20)a[i*3]+=40}
    S.fire.geometry.attributes.position.needsUpdate=true;S.fire.material.opacity=.70+.16*Math.sin(t*1.7)}
  if(S.haloBig)S.haloBig.material.opacity=.66+.12*Math.sin(t*1.9);
  if(S.haloSmall)S.haloSmall.material.opacity=.58+.10*Math.sin(t*2.5+1);
  if(S.farDots)S.farDots.forEach((p,i)=>{p.material.opacity=.46+.14*Math.sin(t*(1.1+i*.5)+i*2)});
  if(S.mothM&&S.mothL){const m=S.mothM,d=new T.Object3D,px=m.position.x,py=m.position.y,pz=m.position.z;
    for(let i=0;i<S.mothL.length;i++){const q=S.mothL[i];
      const x=q.x0+Math.sin(t*q.sp+q.ph)*q.amp, y=q.y0+Math.sin(t*q.sp*1.7+q.ph*2)*.16, z=q.z+Math.cos(t*q.sp*.8+q.ph)*.18;
      d.position.set(x-px,y-py,z-pz);d.rotation.set(0,Math.sin(t*q.sp*.6+q.ph)*.25,Math.sin(t*8+q.ph)*.28);d.scale.setScalar(q.s);d.updateMatrix();m.setMatrixAt(i,d.matrix)}
    m.instanceMatrix.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+46;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[.985,.995,1.06],sat:1.14,con:1.06,vig:.22,bl:.24,th:.93,lift:[.002,.004,.018]};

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
