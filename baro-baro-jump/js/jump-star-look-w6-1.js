/* 지금 바로 점프 — 월드 6 '솜구름 언덕'(테마 skyday · 표시 id 6-1 / uid sky-1) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 밝고 포근한 하늘섬 '솜구름 언덕': 맑은 하늘빛 → 크림빛 지평선 그라디언트 하늘 + 왼쪽 위 부드러운 햇살,
     겹겹이 부푼 솜구름 산등성이(먼 것일수록 크림 헤이즈로 녹아 밑동이 떠 보이지 않는다), 솜구름 바다 물결과 뭉게구름,
     멀리 구름 위에 얹힌 하늘섬 실루엣(구름 깃옷이 밑동을 감싼다), 크림빛 하늘석 블록 + 금빛 이음매 + 풀/꽃이 접지된 발판,
     솜구름 덮개, 접지 그림자가 깔린 솜구름 쿠션·풀·들꽃, 금빛 테두리 솜구름 판(움직이는 발판).
   - 버섯·이끼·숲·우주·달 요소는 넣지 않는다. 원경·중경·구름·발판·풀/꽃은 모두 지면·구름 바다에 접지되거나 헤이즈로 녹는다.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* 솜구름 언덕 한 스테이지에만: 테마 skyday && 하늘 월드 1번(uid sky-1 · 표시 id 6-1).
   컷신(def.id==="cut")과 6-2~6-4·다른 월드에는 절대 켜지지 않는다 */
const isSkyDay=def=>!!def&&def.id!=="cut"&&def.theme==="skyday"&&def.wk==="sky"&&(def.n595===1||def.uid595==="sky-1"||def.id==="6-1");

function make(A){
const on=def=>STAR&&isSkyDay(def);
/* 햇살: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-13,10,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#1e6fce",skyMid:"#52a8ef",skyLow:"#b5e2fb",skyHor:"#e4f4ff",glow:"#fff3c8",sun:"#fffbea",wisp:"#ffffff",
  haze:"#dcecff",hazeCool:"#b9d4f4",horizon:"#e2f3ff",cloudLit:"#ffffff",cloudShade:"#9ab8e6"};
const HZC=lin(PAL.haze);
let S=null;
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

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
/* 둥근 솜방울: 구면 노멀을 먼저 박아 두어 납작하게 눌러도 음영이 매끈하다 */
function ball(r,x,y,z,detail,sy){const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r);
  g.scale(1,sy||1,1);g.translate(x,y,z);return g}
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="cloudlook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(52,86,132,.58)");q.addColorStop(.45,"rgba(52,86,132,.36)");q.addColorStop(1,"rgba(52,86,132,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 크림빛 하늘석 블록 (둥근 돌 + 금빛/하늘빛 이음매, 아래로 갈수록 구름 그늘빛) ---------- */
function skyStone(o,key){const m=A.std({color:16777215,roughness:.9,metalness:.02,envMapIntensity:.24});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.86+0.30*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.024;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.115);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.036,-0.046),hs,0.115)-lbox(lp-vec2(0.036,-0.046),hs,0.115);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.78,lh(id+7.0))*0.82);st*=0.9+0.2*lh(id+13.0);
st*=1.0+0.05*(step(0.86,lh(floor(lp*24.0)+id*2.7))-0.42);
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.24*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
/* 아래로 갈수록 솜구름 그늘빛(하늘색)으로 스며들어 발판 밑동이 구름 바다와 이어진다 */
sc=mix(sc*vec3(0.78,0.86,0.97),sc,smoothstep(-3.2,0.9,vLw.y));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"cloudstone_"+key;return m}

/* 발판 윗면: 솜처럼 폭신한 풀 덮개 (앞 자락이 물결지며 늘어진다) */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{diffuseColor.rgb*=.955+.09*ch(floor(vLw.xz*30.0+vLw.y*12.0));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb+vec3(.05,.045,.0),step(.955,ch(floor(vLw.xz*9.0)+7.0)));}")};
  m.customProgramCacheKey=()=>"cloudcap";return m}
const CAPD={top:"#84c744",back:"#5da53c",lip:"#c9ea78",low:"#3b8840"};
function capGeo(v){const NX=9,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .065+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.045*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin(CAPD.top),back=lin(CAPD.back),lip=lin(CAPD.lip),low=lin(CAPD.low);
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 원경·구름 재질: 햇살 받는 면·그늘 면을 나눈 뒤 낮은 곳은 헤이즈로 녹인다 ---------- */
function farMat(o){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit)},uShade:{value:lin(o.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uCool:{value:lin(o.cool||PAL.hazeCool)},uLo:{value:o.lo===undefined?1.0:o.lo},uHi:{value:o.hi===undefined?5.0:o.hi}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform float uLo;uniform float uHi;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.80,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.14);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
/* 낮은 곳은 헤이즈와 같은 색으로 완전히 녹여 구름 산등성이 하늘에 떠 보이지 않게 */
h=max(h,1.0-smoothstep(uLo,uHi,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];
/* 솜구름 바다·솜방울 재질: 햇살 받는 솜 윗면은 희게, 그늘 진 아랫면은 하늘빛으로. 먼 곳은 헤이즈로 스며든다 */
function cloudSeaMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin("#ffffff")},uShade:{value:lin("#8fb0e4")},uTrough:{value:lin("#6a97d6")},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)},uZ0:{value:-7.0},uZ1:{value:-46.0},uHMax:{value:.86}},
  vertexShader:`varying vec3 vC;varying vec3 vN;varying vec3 vW;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uTrough;uniform vec3 uHaze;uniform vec3 uCool;uniform float uZ0;uniform float uZ1;uniform float uHMax;varying vec3 vC;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN);float k=smoothstep(0.08,0.80,dot(n,uSun));
vec3 c=vC*mix(uShade,uLit,k);
/* 낮은 홈은 솜 그늘빛으로, 높은 마루는 햇살 든 흰빛으로 */
float hgt=smoothstep(-2.4,-0.1,vW.y);c=mix(c*vec3(.84,.90,1.0),c,hgt);
/* 솜 뭉침 무늬: 부드러운 물결 홈과 흰 마루 */
float b1=sin(vW.x*2.1+sin(vW.z*1.9)*1.6)*sin(vW.z*2.4+sin(vW.x*1.2+0.7)*1.3);
c=mix(c,c*uTrough,smoothstep(0.25,0.90,-b1)*0.30);
c=mix(c,uLit,smoothstep(0.40,0.90,b1)*0.22);
c*=0.968+0.06*fract(sin(dot(floor(vW.xz*11.0),vec2(12.7,31.1)))*437.5);
float hz=smoothstep(uZ0,uZ1,vW.z)*uHMax;hz*=mix(1.0,0.82,smoothstep(-0.9,1.0,vW.x*0.05));
vec3 hzc=mix(uHaze,uCool,0.25);c=mix(c,hzc,hz);
gl_FragColor=vec4(c,1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}

/* ---------- 솜구름 산등성이 한 줄: 부푼 솜방울을 겹쳐 쌓은 둥근 구름 언덕 ---------- */
function cloudBank(R,x0,x1,z,o){
  const parts=[],det=o.det===undefined?1:o.det;
  const put=(g,top,base)=>parts.push(farTag(paint(g,o.lo,o.hi,base,top),o.hz,o.mist,top));
  let x=x0+R()*o.step;
  while(x<x1){
    const k=1+(R()<.22?R()*.34:0);
    const s=(o.s0+R()*(o.s1-o.s0))*k, y0=o.y0+(R()-.5)*o.yoff, W1=o.wide||1.3;
    const P=[[0,.36*W1,1.0*W1,1],[-1.04*W1,.20,.62*W1,0],[1.04*W1,.20,.62*W1,0],[-.52*W1,.70,.56*W1,0],[.52*W1,.72,.58*W1,0],[0,1.08,.46*W1,0],[-1.66*W1,.10,.42,0],[1.66*W1,.10,.42,0]];
    P.forEach((q,i)=>{const r=q[2]*s,d=i===0?det:Math.max(0,det-1);
      const g=ball(r,x+q[0]*s,y0+q[1]*s,z+(R()-.5)*s*.35,d,.74);
      put(g,y0+(q[1]+q[2]*.74)*s+.02,y0-s*.46)});
    x+=o.step*(.68+R()*.55);
  }
  return merge(parts,FK);
}
/* 하늘섬 실루엣: 풀 덮인 둥근 언덕 + 크림빛 바위 밑 + 밑동을 감싸는 솜구름 깃옷 */
function islandGeo(R,s){
  const parts=[];
  const add=(g,top,lo,hi,base,hz,mist)=>parts.push(farTag(paint(g,lo,hi,base,top),hz,mist,top));
  /* 온 구체를 살짝 눌러 아래까지 둥글게: 반구를 잘라 밑단이 직선으로 떠 보이지 않는다 */
  const dome=new T.SphereGeometry(1,22,12);dome.scale(s,s*.52,s*.50);dome.computeVertexNormals();
  add(dome,s*.52,"#3f9068","#c9ef8e",-s*.02,.05,.38);
  const hill=ball(s*.36,s*.34,s*.42,s*.12,1,.8);add(hill,s*.42+s*.36*.8,"#4d9f78","#d4f19a",s*.10,.05,.38);
  const cone=new T.ConeGeometry(s*.58,s*.78,12,2);cone.rotateX(Math.PI);cone.translate(0,-s*.44,0);
  add(cone,0,"#9db4d8","#ffe9c8",-s*.9,.05,.38);
  /* 솜구름 깃옷: 돔 아랫배를 앞뒤로 빽빽이 감싸 밑동이 구름에 부드럽게 접지된다 */
  for(let i=0;i<12;i++){const a=i/12*6.2832+R()*.28,r=s*(.30+R()*.15);
    const px=Math.cos(a)*s*.60,pz=Math.sin(a)*s*.36,py=-s*.14+(R()-.25)*s*.12;
    const g=ball(r*1.16,px,py,pz,1,.78);
    add(g,py+r*.78*.9,"#9dbfee","#ffffff",py-r*.95,.05,.38)}
  /* 앞쪽(+z)에도 큰 솜방울을 얹어 정면에서 보이는 돔 밑단을 확실히 가린다 */
  for(let i=0;i<4;i++){const px=(i-1.5)*s*.34+(R()-.5)*s*.06,r=s*(.30+R()*.10),py=-s*.11+(R()-.4)*s*.06,pz=s*.28+R()*s*.12;
    const g=ball(r*1.12,px,py,pz,1,.72);
    add(g,py+r*.72*.9,"#a8c8f2","#ffffff",py-r*.9,.05,.38)}
  /* 아랫배 한 줄: 돔 맨 아래가 솜방울 사이로 살짝 비치지 않게 밑단을 넉넉히 덮는다 */
  for(let i=0;i<5;i++){const px=(i-2)*s*.27+(R()-.5)*s*.05,r=s*(.28+R()*.08),py=-s*.34+(R()-.5)*s*.05,pz=s*.08+R()*s*.22;
    const g=ball(r*1.1,px,py,pz,1,.72);
    add(g,py+r*.72*.9,"#a2c4f0","#ffffff",py-r*.92,.05,.38)}
  return merge(parts,FK);
}
/* 하늘 높은 뭉게구름 한 덩이 */
function skyCloudGeo(seed){const R=rand(seed),parts=[];
  const n=5+(R()*2|0);
  for(let i=0;i<n;i++){const r=1.0+R()*.9,x=(i-(n-1)/2)*1.18,cy=(R()-.25)*.4+Math.sin(i/Math.max(1,n-1)*Math.PI)*.75;
    const g=ball(r*1.1,x,cy+r*.46,0,1,.72);parts.push(g)}
  parts.push(ball(1.35,-(n*.54),.42,0,1,.42));parts.push(ball(1.35,(n*.54),.42,0,1,.42));
  return merge(parts.map(g=>paint(g,"#c6d9f2","#fffefb",-.2,2.5)))}

/* ---------- 소품: 솜구름 쿠션 · 풀 · 들꽃 ---------- */
function cushionGeo(){return merge([
  paint(ball(.3,-.3,.17,0,1,.56),"#c9dcf2","#fffdf8",0,.4),
  paint(ball(.3,-.02,.22,.02,1,.6),"#c9dcf2","#fffefb",0,.46),
  paint(ball(.26,.3,.17,.06,1,.58),"#c9dcf2","#fffdf8",0,.4),
  paint(ball(.2,-.16,.13,.24,0,.55),"#c2d7f0","#fff8ec",0,.3),
  paint(ball(.2,.18,.14,-.16,0,.55),"#c9dcf2","#fffdf8",0,.3)])}
const TUF={lo:"#4f9c4a",mid:"#7fc45e",hi:"#d2ee8c"};
function tuftGeo(){const r=rand(7),pos=[],col=[],lo=lin(TUF.lo),mid=lin(TUF.mid),hi=lin(TUF.hi);
  for(let i=0;i<9;i++){const a=i/9*6.283+r()*.5,lean=.08+r()*.17,h=.2+r()*.19,w=.034,bx=Math.cos(a)*.06,bz=Math.sin(a)*.06,px=-Math.sin(a)*w,pz=Math.cos(a)*w,mx=bx+Math.cos(a)*lean*.45,mz=bz+Math.sin(a)*lean*.45;
    const P=[[bx-px,0,bz-pz],[bx+px,0,bz+pz],[mx+px*.8,h*.62,mz+pz*.8],[mx-px*.8,h*.62,mz-pz*.8],[bx+Math.cos(a)*lean,h,bz+Math.sin(a)*lean]];
    [[0,1,2,lo,lo,mid],[0,2,3,lo,mid,mid],[3,2,4,mid,mid,hi]].forEach(q=>{for(let k=0;k<3;k++){pos.push(...P[q[k]]);const c=q[k+3];col.push(c.r,c.g,c.b)}})}
  const g=new T.BufferGeometry,n=pos.length/3;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  g.setAttribute("normal",new T.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===1?1:0),3));return merge([g])}
function flowerGeo(pLo,pHi,cLo,cHi){const ps=[paint(new T.CylinderGeometry(.012,.016,.26,5,1,true).translate(0,.13,0),"#3f8a3a","#6fb347",0,.26)];
  for(let i=0;i<5;i++){const a=i/5*6.283;ps.push(paint(ball(.058,Math.cos(a)*.07,.28,Math.sin(a)*.07,-1,.5),pLo,pHi,0,1))}
  ps.push(paint(ball(.05,0,.3,0,-1,.8),cLo,cHi,.27,.34));return merge(ps)}

/* ---------- 뒤 풍경 ---------- */
/* 솜구름 바다 물결: 발판 뒤로 완만히 꺼졌다가 먼 구름 산등성으로 다시 오른다 */
function gy(x,z){const d=-z;let h=-0.45-1.75*smooth(1.0,7.5,d)+1.95*smooth(12,40,d);
  const amp=.5+.5*smooth(1.2,6.5,d);
  h+=amp*(.62*Math.sin(x*.47+z*.42)+.36*Math.sin(x*.96-z*.55+1.1));
  /* 먼 구름 들판의 완만한 솜 언덕 (실루엣이 물결치게) */
  h+=smooth(10,26,d)*(.5+.36*Math.sin(x*.17+z*.13+.8));
  return h}

function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(6101),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:[],t:0,motes:null,moteV:null};
  W3.far.visible=false;
  const addLayer=(m,f)=>{m.name="cloudlook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:m.position.y});return m};
  /* 원경 겹은 화면에 보일 만큼만 만든다: 층마다 따라오는 속도 f 가 달라 보이는 로컬 구간이 cx*(1-f) 만큼 흐른다 */
  const spanX=f=>[-14,Math.ceil(L.W*(1-f)+7)];

  /* 하늘: 맑은 하늘빛 → 밝은 하늘 → 크림빛 지평선 그라디언트 + 왼쪽 위 햇살과 높은 솜결 구름 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.glow)},uSun:{value:lin(PAL.sun)},uWisp:{value:lin(PAL.wisp)},uS:{value:new T.Vector3(-.46,.34,-.82).normalize()},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uSun;uniform vec3 uWisp;uniform vec3 uS;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.045,0.012,y));
k=mix(k,uMid,smoothstep(-0.005,0.085,y));
k=mix(k,uTop,smoothstep(0.06,0.30,y));
float q=max(dot(d,uS),0.0);
k=mix(k,uGlow,pow(q,4.0)*0.30);
k+=uGlow*pow(q,20.0)*0.22;
/* 햇살 부채꼴: 아주 부드러운 빛살 */
float ang=atan(d.y-uS.y,d.x-uS.x);
k+=uGlow*pow(q,9.0)*0.05*(0.5+0.5*sin(ang*13.0+sin(ang*5.0)*1.7));
k=mix(k,uSun,smoothstep(0.9982,0.9992,q)*0.75);
/* 높은 하늘의 솜결 구름: 부드럽게 흐르는 가로 물결 */
float n1=sin(d.x*4.6+d.y*6.2+uT*0.012)*0.5+0.5;float n2=sin(d.x*10.5-d.y*6.0+1.3)*0.5+0.5;
float wisp=smoothstep(0.58,0.94,n1*n2)*smoothstep(0.07,0.14,y)*(1.0-smoothstep(0.20,0.33,y));
k=mix(k,uWisp,wisp*0.22);
k*=.975+.05*h21(floor(gl_FragCoord.xy*0.6));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="cloudlook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 솜구름 산등성이 세 겹: 멀수록 크림 헤이즈가 짙고 밑동은 헤이즈로 완전히 녹는다 */
  const farA=farMat({lit:PAL.cloudLit,shade:"#94b4e4",haze:PAL.haze,cool:PAL.hazeCool,lo:-0.4,hi:2.4});
  const farB=farMat({lit:PAL.cloudLit,shade:"#8eb0e2",haze:PAL.haze,cool:PAL.hazeCool,lo:-0.5,hi:2.0});
  const farC=farMat({lit:"#ffffff",shade:"#86aadf",haze:PAL.haze,cool:PAL.hazeCool,lo:0.1,hi:1.9});
  const cloudMat=farMat({lit:"#ffffff",shade:"#9db8e6",haze:PAL.haze,cool:PAL.hazeCool,lo:-50,hi:-40});
  {const mx=spanX(.95),g=cloudBank(R,mx[0],mx[1],-96,{step:12,s0:2.9,s1:4.6,y0:-1.3,yoff:1.0,wide:1.42,hz:.12,mist:.68,lo:"#a6c2ec",hi:"#ffffff",det:1});
   const m=new T.Mesh(g,farA);m.position.z=0;addLayer(m,.95);m.userData.keep7=true}
  {const mx=spanX(.90),g=cloudBank(R,mx[0],mx[1],-70,{step:9.5,s0:1.7,s1:2.8,y0:-1.1,yoff:.6,wide:1.35,hz:.06,mist:.50,lo:"#9ebde9",hi:"#ffffff",det:1});
   const m=new T.Mesh(g,farB);addLayer(m,.90);m.userData.keep7=true;
   /* 구름 위에 얹힌 하늘섬: 밑동을 솜구름 깃옷과 산등성이가 감싼다 */
   const islM=farMat({lit:"#fffdf4",shade:"#98b6e2",haze:PAL.haze,cool:PAL.hazeCool,lo:.4,hi:3.2}),isl=low?1:2;
   for(let i=0;i<isl;i++){const x=mx[0]+4+(mx[1]-mx[0]-8)*(i+.5)/isl,s=4.4+R()*2.0+R()*(i?0:1.1);
     const m2=new T.Mesh(islandGeo(R,s),islM);
     m2.position.set(x,4.0+R()*.5,-65.5-R()*2.5);addLayer(m2,.90);m2.userData.keep7=true}
  }
  {const mx=spanX(.80),g=cloudBank(R,mx[0],mx[1],-46,{step:8.0,s0:1.75,s1:2.55,y0:-.85,yoff:.42,wide:1.3,hz:.02,mist:.42,lo:"#93b4e4",hi:"#ffffff",det:1});
   const m=new T.Mesh(g,farC);addLayer(m,.80);m.userData.keep7=true}

  /* 하늘 높은 뭉게구름: 겹마다 조금씩 다르게 천천히 흐른다 */
  {const geos=[skyCloudGeo(71),skyCloudGeo(83),skyCloudGeo(97)];
   const mx=spanX(.92);let x=mx[0]+R()*6;
   while(x<mx[1]){const q={x,y:8.8+R()*3.8,z:-66+R()*14,s:1.25+R()*1.05,g:(S.clouds.length)%3,sp:(R()<.5?-1:1)*(.05+R()*.07),ph:R()*6.28,amp:.6+R()*.9};
     const m=new T.Mesh(geos[q.g],cloudMat);m.name="cloudlook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.scale.setScalar(q.s);m.position.set(q.x,q.y,q.z);W3.group.add(m);
     S.clouds.push({m,x0:q.x,y0:q.y,z:q.z,amp:q.amp,sp:q.sp,ph:q.ph,bob:.22,s:.05});x+=(low?11.5:8.8)+R()*5.2}
   S.cloudF=.92}

  /* 바닥 모양 읽기: 발판 윗면 높이와 발판이 없는 구멍(구간) */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const gaps=[];{let s=-1;for(let x=0;x<=L.W;x++){const solid=x<L.W&&solidTop(x+.5)>=0;if(!solid&&s<0)s=x;else if(solid&&s>=0){if(x-s>=2)gaps.push([s,x-1]);s=-1}}}

  /* 솜구름 바다 표면: 발판 뒤에서 완만하게 꺼졌다가 먼 구름 산등성으로 이어진다 (직선 띠 없음) */
  {const x0=-42,x1=L.W+44,NX=Math.round((x1-x0)/1.5),zs=[-.72,-.98,-1.5,-2.2,-3.1,-4.2,-5.6,-7.4,-9.6,-12.5,-16,-20.5,-26,-32,-38,-44];
    const pos=[],col=[],ix=[],c1=lin("#ffffff"),c2=lin("#dcecff"),c3=lin("#88aede"),c4=lin("#fff2e2"),c=new T.Color;
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j],h=gy(x,z);pos.push(x,h,z);
      const n=smooth(-2.0,0.45,h);c.copy(c3).lerp(c1,n);c.lerp(c2,.24*(.5+.5*Math.sin(x*.42+z*.7)));c.lerp(c4,.20*smooth(12,36,-z)*n);col.push(c.r,c.g,c.b)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.Float32BufferAttribute(pos,3));pg.setAttribute("color",new T.Float32BufferAttribute(col,3));pg.setIndex(ix);pg.computeVertexNormals();
    const plain=new T.Mesh(pg,cloudSeaMat());plain.name="cloudlook";plain.frustumCulled=false;W3.group.add(plain)}

  /* 구름 바다 위 뭉게 솜방울: 가까울수록 작고 또렷하게, 먼 곳은 크게 이어져 솜구름 들판을 이룬다 */
  {const pm=cloudSeaMat();
    const pGeo=merge([ball(.66,-.54,.10,0,1,.72),ball(.72,.02,.30,.02,1,.78),ball(.64,.60,.14,0,1,.72),ball(.54,-.12,.54,.06,1,.7)].map(g=>paint(g,"#6f9bda","#ffffff",-.36,1.05)));
    const pC=[],nC=low?54:104;
    for(let i=0;i<nC;i++){const d=1.1+Math.pow(R(),1.12)*27,x=-18+R()*(L.W+36),z=-d,s=.48+d*.042+R()*.34;
      pC.push({x,y:gy(x,z)-.16*s,z,s,a:(R()-.5)*.45,k:.94+R()*.1})}
    /* 발판 사이 구멍마다 솜방울을 모아 두어 떨어질 곳이 구름 침대처럼 보이게 */
    gaps.forEach(([a,b])=>{const len=b-a+1,n=Math.max(2,Math.round(len/1.9));for(let i=0;i<n;i++){const x=a+.4+(len-.8)*(i+.5)/n+(R()-.5)*.8,z=-1.15-R()*3.4,s=.72+R()*.5;
      pC.push({x,y:gy(x,z)-.20*s,z,s,a:(R()-.5)*.5,k:.96+R()*.08})}});
    field(pGeo,pm,pC,{W:34,r:3.2})}


  /* ---------- 소품 (전부 발판 윗면 위 · 접지 그림자 포함) ---------- */
  const flat=x=>{const a=solidTop(x-.55),b=solidTop(x),c=solidTop(x+.55);return(a===b&&b===c)?b:-1};
  const clear=x=>{for(const c of(L.cps||[]))if(Math.abs(c.x-x)<1.7)return false;if(L.goal&&Math.abs(L.goal.x-x)<2.1)return false;if(Math.abs(L.exitX-x)<2.1)return false;
    for(const m of L.movers){const a=m.x0-1.2,b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.2;if(x>a&&x<b)return false}return true};
  const cush=[],tufts=[],flow=[[],[],[]],shadows=[];
  /* 솜구름 쿠션: 풀 위에 폭신하게 내려앉은 작은 솜방울 */
  for(let x=1.6;x<L.W-1.4;x+=3.4+R()*3.8){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    const s=.5+R()*.34;cush.push({x,y:top+.02,z:-.44-R()*.08,s,a:(R()-.5)*.5,k:.95+R()*.1});
    shadows.push({x,y:top+.075,z:-.42,s:s*1.15,w:1.55,h:.62,k:.8})}
  /* 발판 위 풀과 들꽃: 뒤쪽 가장자리에 두어 발밑과 적을 가리지 않는다 */
  for(let x=0;x<L.W;x++){const top=solidTop(x+.5);if(top<1||top>6)continue;
    const n=low?1:2;for(let k=0;k<n;k++)tufts.push({x:x+R(),y:top+.045,z:-.60+R()*.15,s:.55+R()*.42,a:R()*6.3,k:.95+R()*.15});
    if(R()<.26)tufts.push({x:x+R(),y:top+.04,z:.6,s:.34+R()*.2,a:R()*6.3,k:1.02});
    if(R()<.21&&clear(x+.5)){const r=R();flow[r<.46?0:r<.78?1:2].push({x:x+R(),y:top+.045,z:-.5+R()*.1,s:.78+R()*.4,a:R()*6.3,k:.95+R()*.08})}}
  const leafM=new T.MeshLambertMaterial({vertexColors:true});
  field(cushionGeo(),new T.MeshLambertMaterial({vertexColors:true}),cush,{r:1.3,W:60,recv:false});
  field(tuftGeo(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tufts,{r:1,W:60,recv:false});
  field(flowerGeo("#fffdf6","#fff4cf","#ffc63c","#ffd86e"),leafM,flow[0],{r:1,W:60,recv:false});
  field(flowerGeo("#ffc4d8","#ffe4ee","#ffd166","#ffe38a"),leafM,flow[1],{r:1,W:60,recv:false});
  field(flowerGeo("#b9dcff","#e8f4ff","#ffd166","#ffe38a"),leafM,flow[2],{r:1,W:60,recv:false});
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    if(shadows.length)field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false})}

  /* 떠다니는 햇살 가루 (아주 느리게 위로) */
  {const nM=low?36:84,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM);
    const cols=["#ffffff","#fff3c8","#ffe3ea","#d9f0ff"].map(lin);
    for(let i=0;i<nM;i++){pos[i*3]=-8+R()*(L.W+16);pos[i*3+1]=1.9+R()*10;pos[i*3+2]=-.9-R()*5.8;
      const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0022+R()*.0032}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.27,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name="cloudlook";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel}
}
/* 체크포인트 깃발: 흐린 회색 천 대신 선명한 색 + 어두운 테두리 실루엣으로 배경과 또렷이 구분 */
function restyleCpFlags(L,o){
  const cps=(L&&L.cps)||[];const col=lin(o.cloth),em=lin(o.emissive),ol=lin(o.outline);
  cps.forEach(cp=>{const u=cp&&cp.mesh&&cp.mesh.userData;if(!u||!u.cloth)return;const cl=u.cloth,m=cl.material;
    if(!m||(m.userData&&m.userData.cpFlag61))return;
    m.color.copy(col);if(m.emissive){m.emissive.copy(em);m.emissiveIntensity=o.ei||.35}
    m.roughness=.72;m.needsUpdate=true;
    cl.scale.set(1.18,1.18,1);cl.position.set(.40,.52,0);
    const om=new T.MeshBasicMaterial({map:m.map||null,color:ol,alphaTest:.5,side:T.DoubleSide,fog:false,toneMapped:false,depthWrite:false});
    const edge=new T.Mesh(cl.geometry,om);edge.scale.set(1.2,1.2,1);edge.position.set(0,0,-.02);edge.renderOrder=-1;cl.add(edge);
    m.userData=Object.assign(m.userData||{},{cpFlag61:1});
  });
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 크림빛 하늘석 블록 + 하늘빛 이음매 */
  const wall=skyStone({a:V("#fff3dc"),b:V("#f3dfbd"),c:V("#c9e2f8"),gap:V("#5a7fb3"),w:.62,h:.5},"ground");
  /* 벽돌 블록: 작은 솜사탕빛 하늘석 */
  const brick=skyStone({a:V("#fff4e0"),b:V("#ffe0bd"),c:V("#c4e0f8"),gap:V("#5a7fb3"),w:.5,h:.3333},"brick");
  /* 출구 문(하늘 월드에선 돌기둥+문틀): 크림빛 하늘석 + 금빛 이음매 아치로 */
  const arch=skyStone({a:V("#fff4e2"),b:V("#f6e0bb"),c:V("#ffe8c6"),gap:V("#b78a4c"),w:.42,h:.31},"arch");
  S.mats=[wall,brick,arch];
  const mossy=A.stone(true).map,m4=new T.Matrix4(),vw=new T.Vector3();
  W3.group.traverse(o=>{if(o.name==="cloudlook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh){o.visible=false;return}
      /* 하늘 월드의 원래 풀잎·구름 바다 상자(발판 높이 근처)는 새 솜구름·풀에 자리를 내준다.
         출구 기둥 위 이끼 조각(x가 출구 근처·높이 3.5 이상)은 새 하늘석 아치와 안 어울리므로 함께 숨긴다 */
      let my=-1e9,mx=0;try{for(let k=0;k<o.count;k++){o.getMatrixAt(k,m4);vw.setFromMatrixPosition(m4);if(vw.y>my)my=vw.y;mx+=vw.x}mx/=o.count;}catch(e){my=0}
      mx+=o.position.x;my+=o.position.y;
      if(my<=2.4||(my>3.4&&Math.abs(mx-L.exitX)<2.6))o.visible=false;
      return}
    if(!o.isMesh)return;const mm=o.material;if(!mm||Array.isArray(mm)||!mm.isMeshStandardMaterial)return;
    if(mm.map===mossy&&!o.isInstancedMesh){o.material=arch;return}
    if(mm===M.chim){const gp=o.geometry&&o.geometry.parameters;if(gp&&gp.width===2.4&&gp.height===.4)o.material=arch}
  });
  /* 솜결 풀 덮개 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 벽돌 블록 → 솜사탕빛 하늘석 (Q 블록은 그대로) */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=brick}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 금빛 테두리 솜구름 판 */
  const movTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#fff5e6";g.fillRect(0,0,256,64);
    const R2=rand(9);for(let i=0;i<160;i++){g.fillStyle="rgba(170,200,235,"+(0.03+R2()*.07)+")";g.fillRect(R2()*256,R2()*64,R2()*16+3,1.4)}
    /* 가운데 솜방울 물결 */
    g.fillStyle="#dcebfb";for(let i=0;i<7;i++){const x=30+i*32;g.beginPath();g.arc(x,46,15,Math.PI,0);g.lineTo(x+15,60);g.lineTo(x-15,60);g.closePath();g.fill()}
    g.fillStyle="#f4f9ff";for(let i=0;i<7;i++){const x=27+i*32;g.beginPath();g.arc(x,44,10,Math.PI,0);g.lineTo(x+10,58);g.lineTo(x-10,58);g.closePath();g.fill()}
    /* 금빛 테두리 */
    g.fillStyle="#f1c161";g.fillRect(0,0,256,8);g.fillRect(0,56,256,8);
    g.fillStyle="#ffe9ac";g.fillRect(0,2,256,2.5);g.fillRect(0,58,256,2.5);
    /* 하늘빛 끝단 */
    g.fillStyle="#8cc8f0";g.fillRect(0,0,20,64);g.fillRect(236,0,20,64);
    g.fillStyle="rgba(255,255,255,.55)";g.fillRect(4,6,4,52);g.fillRect(240,6,4,52);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movTex,roughness:.84,metalness:.02,envMapIntensity:.22});
  const goldM=A.std({color:0xf0bf5e,roughness:.5,metalness:.12,envMapIntensity:.3});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{if(A.bevelBox)mesh.geometry=A.bevelBox(m.w,.36,1.1,.06)}catch(e){}
    mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=goldM})});
  /* 벽 등불(있으면)은 은은하게 */
  W3.lightSpots.forEach(s=>s.i*=.30);
  restyleCpFlags(L,{cloth:"#ff5a40",emissive:"#8a1c0c",outline:"#2e1236",ei:.42});
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.horizon);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#fff4e0"));LT.moon.intensity=1.22;
  LT.hemi.color.copy(lin("#d4ebff"));LT.hemi.groundColor.copy(lin("#ffe6c9"));LT.hemi.intensity=.46;
  LT.amb.color.copy(lin("#ffe2d0"));LT.amb.intensity=.18;
  LT.key.color.copy(lin("#fff8ea"));LT.key.intensity=.34;
  LT.rim.color.copy(lin("#ffe3b4"));LT.rim.intensity=.62;
  A.renderer.toneMappingExposure=.93}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 풀 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 구름·햇살 가루를 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  S.clouds.forEach(c=>{const bx=(cx*S.cloudF+c.x0);c.m.position.x=bx+Math.sin(t*c.sp+c.ph)*c.amp;c.m.position.y=c.y0+Math.sin(t*c.sp*.7+c.ph*1.7)*c.bob});
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];if(a[i*3+1]>12.4)a[i*3+1]=1.8;if(a[i*3]>cx+26)a[i*3]-=52;if(a[i*3]<cx-26)a[i*3]+=52}
    S.motes.geometry.attributes.position.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+10;A.scene.fog.far=cam.d+64;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.02,1.005,.985],sat:1.12,con:1.04,vig:.12,bl:.08,th:.96,lift:[.004,.003,.002]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 솜구름 언덕 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK_W61=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W61=make(A);
  return {
    on:d=>isSkyDay(d)?W61.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isSkyDay(d))W61.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isSkyDay(d)){try{m1.after&&m1.after(d)}catch(e){}W61.after(d)}else{W61.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();W61.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W61.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W61.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W61.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W61.mood&&W61.mood(k)},
    state:()=>W61.state()||(m1.state?m1.state():null)
  };
};
})();
