/* 지금 바로 점프 — 하늘 월드 '노을 지붕길'(테마 skydusk, 재정렬 뒤 표시 6-2 · uid sky-2) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 노을 지붕길: 따뜻한 주황·코랄·보라 그라데이션 노을 하늘 + 지평선에 낮게 지는 해와 부드러운 구름 띠,
     겹겹이 접힌 기와지붕·굴뚝·종탑·풍차 실루엣(밑동은 노을 헤이즈와 구름에 묻혀 떠 보이지 않는다), 노을 구름 바다,
     크림 회벽 + 노을 기와·불 켜진 아치 창 포인트 블록, 비늘 기와 마루 발판 윗면, 접지 그림자가 깔린 등불 기둥·기와 난간·옹기 항아리.
   - 버섯·이끼·숲·우주·달(초승달) 요소는 넣지 않는다. 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
const lk=new URLSearchParams(location.search).get("look");
const ON=!(lk==="off"||lk==="0"||lk==="classic");
if(!ON)return;                                   /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};
const NAME="rooflook";

/* 노을 지붕길 한 스테이지에만: 테마 skydusk + 하늘 월드(wk sky) + 2번째(uid sky-2 · n595 2 = 재정렬 뒤 표시 6-2).
   같은 skydusk 라도 S-2 '노을 구름 정원'(wk star · uid star-2)과 컷신(def.id="cut")에는 개입하지 않는다 */
const is62=def=>!!def&&def.id!=="cut"&&def.theme==="skydusk"&&def.wk==="sky"&&(def.uid595==="sky-2"||def.n595===2);

function make(A){
const on=def=>ON&&is62(def);

/* 노을 햇살: 오른쪽 위 앞. 그림자 방향과 원경 명암 */
const SUN=[9,8,10];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#33208a",skyMid:"#a53290",skyLow:"#ff6552",skyHor:"#ffbc6a",glow:"#ffd27a",sun:"#fff2c8",wisp:"#ffe6c8",wisp2:"#c874b0",
  haze:"#ff9c74",hazeCool:"#c05a80",horizon:"#ff8e58"};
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
function ball(r,x,y,z,detail,sy){const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r);
  g.scale(1,sy||1,1);g.translate(x,y,z);return g}
const pbox=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name=NAME;m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(72,28,44,.62)");q.addColorStop(.45,"rgba(72,28,44,.38)");q.addColorStop(1,"rgba(72,28,44,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 크림 회벽 + 노을 기와·불 켜진 아치 창 포인트 블록 ---------- */
function plasterMat(o,key){const m=A.std({color:16777215,roughness:.9,metalness:.02,envMapIntensity:.28});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};
    sh.uniforms.uT1={value:o.t1};sh.uniforms.uT2={value:o.t2};sh.uniforms.uWin={value:o.win};sh.uniforms.uFrame={value:o.frame};sh.uniforms.uSz={value:new T.Vector2(o.w||1,o.h||1)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uT1;uniform vec3 uT2;uniform vec3 uWin;uniform vec3 uFrame;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cu=q.x/uSz.x+0.001,cv=q.y/uSz.y+0.001;vec2 id=vec2(floor(cu),floor(cv));
vec2 lp=vec2((fract(cu)-0.5)*uSz.x,(fract(cv)-0.5)*uSz.y);vec2 hs=uSz*0.5-0.026;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.095);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.034,-0.046),hs,0.095)-lbox(lp-vec2(0.034,-0.046),hs,0.095);
vec2 bn=lp/hs;vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.70,lh(id+7.0))*0.7);st*=0.9+0.2*lh(id+13.0);
st*=1.0+0.07*(step(0.85,lh(floor(lp*26.0)+id*3.1))-0.4);
float rv=lh(id*1.37+3.0);vec3 blk=st;
if(rv<0.11){/* 노을 기와 블록: 비늘 기와 세 줄 + 금테 */
  float sy=(bn.y*0.5+0.5)*3.0;float ri=floor(sy);float rf=fract(sy);
  float sx=bn.x*2.0+mod(ri,2.0)*0.5;float cf=fract(sx);
  vec2 tc=vec2((cf-0.5)*2.0,rf);float dd=length(tc*vec2(1.0,1.12));
  vec3 tile=mix(uT1,uT2,smoothstep(0.05,0.95,rf));
  tile*=0.70+0.40*smoothstep(1.02,0.30,dd);
  tile=mix(tile,uGold,smoothstep(0.84,0.98,dd)*0.36);
  float edge=1.0-max(abs(bn.x),abs(bn.y));
  blk=mix(uGold*0.95,tile,smoothstep(0.045,0.13,edge));
}else if(rv<0.24){/* 불 켜진 아치 창문 블록 */
  float wx=bn.x,wy=bn.y;
  float ad=(wy>0.10)?length(vec2(wx,wy-0.10))-0.34:max(abs(wx)-0.34,-(wy+0.50));
  float win=1.0-smoothstep(-0.035,0.035,ad);
  float fr=1.0-smoothstep(-0.03,0.015,ad-0.085);
  float munt=1.0-smoothstep(0.025,0.05,min(abs(wx),abs(wy-0.02)));
  vec3 glow=mix(uWin*1.85,vec3(1.0,0.86,0.55)*2.25,smoothstep(-0.42,0.22,wy));
  blk=mix(blk,uGold,fr*(1.0-win)*0.85);
  blk=mix(blk,glow,win*(1.0-munt));
}
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"roofblk_"+(key||"a");return m}

/* 벽돌 블록: 노을 기와 비늘 두 줄 + 금빛 이음 */
function tileMat(o,key){const m=A.std({color:16777215,roughness:.86,metalness:.02,envMapIntensity:.3});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=vec2(floor(q.x+0.001),floor(q.y+0.001));
vec2 lp=vec2(fract(q.x+0.001)-0.5,fract(q.y+0.001)-0.5);vec2 hs=vec2(0.5-0.02);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.085);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.032,-0.044),hs,0.085)-lbox(lp-vec2(0.032,-0.044),hs,0.085);
vec2 bn=lp/hs;vec3 blk=mix(uA,uB,lh(id));blk=mix(blk,uC,step(0.72,lh(id+5.0))*0.7);
if(an.y<=0.7){float sy=(bn.y*0.5+0.5)*2.0;float ri=floor(sy);float rf=fract(sy);
  float sx=bn.x*2.0+mod(ri,2.0)*0.5;float cf=fract(sx);
  float dd=length(vec2((cf-0.5)*2.0,rf)*vec2(1.0,1.15));
  vec3 tile=mix(uA,uB,smoothstep(0.05,0.95,rf));tile*=0.72+0.36*smoothstep(1.0,0.3,dd);tile=mix(tile,uGold,smoothstep(0.86,0.98,dd)*0.4);blk=tile;}
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.2*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"rooftile_"+(key||"a");return m}

/* 발판 윗면: 비늘 기와 마루 (앞 자락이 물결지며 늘어진다) */
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.086],[2,1,.074],[1,3,.068]][v];return .05+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.028*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#ff8a56"),topB=lin("#ffa066"),hi=lin("#ffc488"),lip=lin("#ffe2ac"),low=lin("#8f3c46"),back=lin("#b8544c");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    [[-.66,-.03,0,0,-1,back],[-.66,.045,0,.6,-.8,topA],[-.30,.06,0,1,0,topA],[.18,.062,0,1,0,topB],[.52,.058,0,.9,.3,hi],[.62,.032,0,.6,.8,hi],[.655,-.02,0,.2,1,lip],[.64,-.045-d*.55,0,-.05,1,low],[.60,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{float u=vLw.x*2.4+0.5;float fu=fract(u);float cv=abs(fu-0.5)*2.0;float rib=sqrt(max(0.0,1.0-cv*cv));diffuseColor.rgb*=.66+.46*rib;diffuseColor.rgb*=1.0-0.30*smoothstep(0.08,0.0,min(fu,1.0-fu));diffuseColor.rgb*=.955+.09*ch(floor(vLw.xz*30.0+vLw.y*12.0));}")};
  m.customProgramCacheKey=()=>"roofcap";return m}

/* ---------- 원경 재질: 햇살 받는 면·그늘 면을 나눈 뒤 발밑부터 헤이즈로 녹인다 ---------- */
function farMat(o){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit)},uShade:{value:lin(o.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uCool:{value:lin(o.cool||PAL.hazeCool)},uLo:{value:o.lo===undefined?1.0:o.lo},uHi:{value:o.hi===undefined?5.0:o.hi}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform float uLo;uniform float uHi;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.80,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.12);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
/* 발밑(낮은 높이)은 헤이즈·구름빛과 같은 색으로 완전히 녹여 지붕 밑동이 하늘에 떠 보이지 않게 */
h=max(h,1.0-smoothstep(uLo,uHi,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 겹겹이 접힌 노을 지붕 마을 실루엣: 기와집·종탑·굴뚝·풍차 ---------- */
function roofRow(R,x0,x1,z,o){
  const parts=[],wins=[],mills=[];
  const put=(g,lo,hi,top)=>parts.push(farTag(paint(g,lo,hi,0,top),o.hz,o.mist,top));
  const gable=(w,d,h)=>{const hw=w/2,hd=d/2,q=[];
    const tri=(a,b,c)=>q.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
    const A=[-hw,0,hd],B=[hw,0,hd],C=[0,h,hd],A2=[-hw,0,-hd],B2=[hw,0,-hd],C2=[0,h,-hd];
    tri(A,B,C);tri(B2,A2,C2);
    tri(A,C,C2);tri(A,C2,A2);
    tri(B,B2,C2);tri(B,C2,C);
    tri(A2,B2,B);tri(A2,B,A);
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(q,3));g.computeVertexNormals();return g};
  const house=(x,w,h,rh)=>{const d=1.7;
    put(pbox(w,h,d,x,h*.5,z),o.lo,o.hi,h);
    put(gable(w*1.14,d+.5,rh).translate(x,h,z),o.roofLo,o.roofHi,h,h+rh);
    if(R()<.72){const chx=x+(R()-.5)*w*.55,chh=rh*(.7+R()*.35),chb=h+rh*.42;
      put(pbox(.36,chh,.44,chx,chb+chh*.5,z+.1),o.lo,o.hi,chb+chh);
      put(pbox(.5,.13,.56,chx,chb+chh+.06,z+.1),o.roofLo,o.roofHi,chb+chh+.12);}
    const n=Math.max(1,Math.round(w/1.15));
    for(let i=0;i<n;i++)if(R()<.72)wins.push([x-w*.5+(i+.5)*(w/n)+(R()-.5)*.1,h*(.34+R()*.36),z+d*.5+.12]);
  };
  const tower=(x,w,h,ch)=>{put(new T.CylinderGeometry(w*.5,w*.56,h,10).translate(x,h*.5,z),o.lo,o.hi,h);
    put(new T.CylinderGeometry(w*.64,w*.5,h*.1,10).translate(x,h-h*.05,z),o.roofLo,o.roofHi,h-h*.1,h);
    put(new T.ConeGeometry(w*.7,ch,10).translate(x,h+ch*.5,z),o.roofLo,o.roofHi,h,h+ch);
    put(new T.IcosahedronGeometry(w*.09,0).translate(x,h+ch+w*.08,z),o.roofLo,o.roofHi,h+ch,h+ch+w*.18);
    wins.push([x-w*.13,h*.55,z+w*.5],[x+w*.12,h*.72,z+w*.5]);
  };
  const mill=(x,w,h)=>{put(new T.CylinderGeometry(w*.26,w*.52,h,10).translate(x,h*.5,z),o.lo,o.hi,h);
    put(new T.ConeGeometry(w*.44,w*.5,10).translate(x,h+w*.25,z),o.roofLo,o.roofHi,h,h+w*.5);
    mills.push({x,y:h*.82,z:z+.34,r:w*.82});
    wins.push([x,h*.5,z+w*.40]);
  };
  const millXs=(o.millXs||[]).slice();
  for(let x=x0+R()*o.step;x<x1;x+=o.step*(.72+R()*.56)){
    let mi=-1;for(let i=0;i<millXs.length;i++)if(millXs[i]>=0&&Math.abs(millXs[i]-x)<o.step*.5){mi=i;break}
    if(mi>=0){mill(x,o.w0*.8,o.h0*.74);millXs[mi]=-1;continue}
    const k=R();
    if(k<.24){tower(x,o.w0*.48,o.h0*(.78+R()*.34),o.h0*.34);house(x+o.w0*.58,o.w0*.72,o.h0*.34,o.h0*.2);}
    else{const w=o.w0*(.62+R()*.5),h=o.h0*(.32+R()*.2),rh=h*(.6+R()*.32);house(x,w,h,rh);
      if(R()<.6){const w2=w*.58,h2=h*(.72+R()*.3);house(x+w*.52+w2*.42,w2,h2,h2*(.5+R()*.28));}}
  }
  return {geo:merge(parts,FK),wins,mills};
}
/* 풍차 날개: 십자 팔 네 개 + 돛 넉 장 (허브 중심 원점) */
function bladeGeo(r){const gs=[];
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.32;
    const arm=pbox(r*1.06,.07,.06,r*.53,0,0);arm.rotateZ(a);gs.push(paint(arm,"#6a3558","#c88898",0,r));
    const sail=pbox(r*.80,.27,.05,r*.61,.18,.02);sail.rotateZ(a);gs.push(paint(sail,"#8f3f66","#efc298",0,r));
  }
  gs.push(paint(new T.IcosahedronGeometry(.2*r,0),"#c89070","#e8c8a8",-.2*r,.2*r));
  return merge(gs)}

/* ---------- 노을 구름 바다 층: 부드러운 구름 뭉치 줄 (밑동은 헤이즈로 녹는다) ---------- */
function cloudSea(R,x0,x1,z,o){const parts=[],det=o.det===undefined?1:o.det;
  for(let x=x0;x<x1;x+=o.step*(.66+R()*.58)){
    const s=o.s0+R()*(o.s1-o.s0),y=o.y0+(R()-.5)*o.yoff;
    [[-1.3,-.04,.62],[-.38,.24,.92],[.55,.26,.92],[1.42,-.05,.6]].forEach(q=>{
      const g=ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.45,det,.62);
      parts.push(farTag(paint(g,o.lo,o.hi,y-s*.3,y+s*1.05),o.hz,o.mist,y+s*1.25));});
  }
  return merge(parts,FK);
}

/* ---------- 소품: 노을 등불 기둥 · 기와 난간 · 옹기 항아리 ---------- */
function lampGeo(){const p=[];
  p.push(paint(new T.CylinderGeometry(.16,.21,.13,10).translate(0,.065,0),"#5a3048","#9a5a60",0,.13));
  p.push(paint(new T.CylinderGeometry(.045,.06,1.86,8).translate(0,.99,0),"#5c3350","#a05e64",.13,1.92));
  p.push(paint(new T.CylinderGeometry(.095,.075,.08,8).translate(0,1.95,0),"#e0a044","#ffe08a",1.9,2.0));
  p.push(paint(new T.ConeGeometry(.17,.11,8).translate(0,2.36,0),"#c85a52","#ff9a70",2.30,2.42));
  return merge(p)}
function lampCoreGeo(){return merge([paint(new T.CylinderGeometry(.115,.135,.34,8).translate(0,2.08,0),"#ff9a3c","#ffe2a8",1.9,2.26)])}
function railGeo(){const p=[];
  p.push(paint(pbox(1.76,.34,.2,0,.19,0),"#8a4658","#e08a6c",0,.36));
  p.push(paint(pbox(1.86,.09,.3,0,.42,0),"#b9584e","#ffb47a",.37,.47));
  for(let i=-1;i<=1;i++)p.push(paint(pbox(.36,.14,.26,i*.56,.50,0),"#c85a52","#ffb07a",.43,.57));
  [-.86,.86].forEach(x=>{p.push(paint(pbox(.14,.78,.22,x,.39,0),"#7a3c50","#d87a68",0,.78));p.push(paint(new T.IcosahedronGeometry(.1,0).translate(x,.86,0),"#e0a044","#ffe08a",.79,.96))});
  return merge(p)}
function jarGeo(){return merge([
  paint(ball(.26,0,.24,0,1,.95),"#5c3348","#c26a56",.02,.48),
  paint(ball(.2,0,.42,0,1,.55),"#6a3a50","#d8806a",.34,.55),
  paint(new T.CylinderGeometry(.13,.17,.12,10).translate(0,.53,0),"#6a3a50","#e89070",.47,.6),
  paint(new T.CylinderGeometry(.155,.14,.06,10).translate(0,.62,0),"#b9584e","#ffb07a",.59,.66)])}

/* ---------- 뒤 풍경 높이 ---------- */
function gy(x,z){const d=-z;let h=-1.55+.12*Math.sin(x*.23+z*.41)+.07*Math.sin(x*.51-z*.27+1.2);
  h+=smooth(4,18,d)*.32+smooth(16,42,d)*1.35;
  h+=smooth(3,16,d)*(.15*Math.sin(x*.25+.8)+.09*Math.sin(x*.54+2.1));
  return h}

function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(6202),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:[],mills:[],t:0,motes:null,moteV:null,moteX:null};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name=NAME;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:0,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 남보라 → 자주 → 코랄 → 주황 그라데이션 + 오른쪽 낮게 지는 해 + 부드러운 노을 구름 띠 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.glow)},uSun:{value:lin(PAL.sun)},uWisp:{value:lin(PAL.wisp)},uWisp2:{value:lin(PAL.wisp2)},uS:{value:new T.Vector3(.068,.045,-.997).normalize()},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uSun;uniform vec3 uWisp;uniform vec3 uWisp2;uniform vec3 uS;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.09,0.015,y));
k=mix(k,uMid,smoothstep(0.01,0.065,y));
k=mix(k,uTop,smoothstep(0.055,0.17,y));
float q=max(dot(d,uS),0.0);
/* 저무는 해: 넓게 번지는 노을 기운 + 금빛 원반 */
k=mix(k,uGlow,pow(q,40.0)*0.20);
k+=uGlow*(pow(q,150.0)*0.26);
k=mix(k,uSun,smoothstep(0.9993,0.99965,q)*0.9);
/* 노을 구름 띠: 지는 해 위로 길게 흐르는 층층 구름 줄 (부드러운 사인 띠라 직선 이음매 없음) */
float v1=sin(y*52.0+sin(d.x*7.5+0.8+uT*0.01)*1.8)*0.5+0.5;
float v2=sin(d.x*9.0-y*18.0+1.3)*0.5+0.5;
float wisp=smoothstep(0.40,0.90,v1)*smoothstep(0.12,0.58,v2)*smoothstep(0.015,0.035,y)*(1.0-smoothstep(0.15,0.21,y));
k=mix(k,uWisp,wisp*0.55);
float v3=sin(y*34.0+sin(d.x*5.0+1.4-uT*0.008)*1.5)*0.5+0.5;
float v4=sin(d.x*7.0-y*14.0+0.6)*0.5+0.5;
float wisp2=smoothstep(0.45,0.90,v3)*smoothstep(0.16,0.58,v4)*smoothstep(0.11,0.15,y)*(1.0-smoothstep(0.22,0.30,y));
k=mix(k,uWisp2,wisp2*0.34);
/* 아주 드문 초저녁 별 (높은 하늘에만 흐릿하게) */
vec3 g=d*90.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.6;
float dd=length(f-off);float st=smoothstep(0.12,0.0,dd)*step(0.90,rn);
float tw=0.65+0.35*sin(uT*1.6+rn*41.0);
k+=vec3(0.95,0.92,1.0)*st*tw*0.5*smoothstep(0.15,0.26,y);
k*=.972+.056*h21(floor(gl_FragCoord.xy*0.6));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name=NAME;sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 원경 지붕 마을 두 줄 + 풍차: 멀수록 노을 헤이즈가 짙고, 밑동은 헤이즈·구름에 묻힌다 */
  /* 원경 겹은 카메라를 따라 cx*f 만큼 밀려(패럴랙스) 화면에는 geoX≈[-17,L.W*.06+24] 구간만 보인다. 그 구간만 짓는다 */
  const farA=farMat({lit:"#ffe8d6",shade:"#8f4d74",haze:PAL.haze,cool:PAL.hazeCool,lo:1.6,hi:7.6});
  const farB=farMat({lit:"#ffe2cc",shade:"#7a3a56",haze:PAL.haze,cool:PAL.hazeCool,lo:.4,hi:3.6});
  const farC=farMat({lit:"#fff6ea",shade:"#f2b6a6",haze:PAL.haze,cool:PAL.hazeCool,lo:.5,hi:3.0});
  const farD=farMat({lit:"#fffaf0",shade:"#f8cdb8",haze:PAL.haze,cool:PAL.hazeCool,lo:.2,hi:1.9});

  const rowA=roofRow(R,-21,27,-98,{step:11.5,millXs:[-7.0,21.0],w0:4.6,h0:8.8,hz:.34,mist:.6,lo:"#5e3466",hi:"#9a5a88",roofLo:"#8f427a",roofHi:"#ff9470"});
  /* 두 줄 모두 아래로 내려 밑동이 구름 띠 안으로 잠기게 (떠 보이지 않게) */
  const mA=new T.Mesh(rowA.geo,farA);addLayer(mA,.955,-1.5);
  const rowB=roofRow(R,-15,30,-66,{step:10.5,millXs:[8.6],w0:3.0,h0:6.4,hz:.10,mist:.35,lo:"#3c1c48",hi:"#703a68",roofLo:"#6e2e50",roofHi:"#ff9462"});
  const mB=new T.Mesh(rowB.geo,farB);addLayer(mB,.915,-1.15);
  /* 가까운 지붕의 작은 불 켜진 창 (원경 겹과 같은 붙박이 점) */
  {const mkWin=(m,list,zf)=>{if(!list.length)return;const a=new Float32Array(list.length*3),c=new Float32Array(list.length*3),w=lin("#ffd98e");
     list.forEach((p,i)=>{a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2]+zf;c[i*3]=w.r;c[i*3+1]=w.g;c[i*3+2]=w.b});
     const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(a,3));g.setAttribute("color",new T.BufferAttribute(c,3));
     const pt=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:1.25,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
     pt.name=NAME;pt.frustumCulled=false;m.add(pt)};
   mkWin(mA,rowA.wins,.6);mkWin(mB,rowB.wins,.6);}
  /* 풍차 날개: 겹과 같은 패럴랙스로 따라오며 돈다 */
  {const millMat=farMat({lit:"#f0d0b8",shade:"#a05a72",haze:PAL.haze,cool:PAL.hazeCool,lo:-50,hi:-40});
   const addMills=(mills,f,dy)=>{mills.forEach((q,i)=>{const mm=new T.Mesh(bladeGeo(q.r),millMat);mm.name=NAME;mm.frustumCulled=false;mm.castShadow=mm.receiveShadow=false;
     mm.position.set(q.x,q.y+dy,q.z);W3.group.add(mm);S.mills.push({m:mm,x:q.x,f,sp:(i%2?-1:1)*(.42+R()*.14),ph:R()*6.28});})};
   addMills(rowA.mills,.955,-1.5);addMills(rowB.mills,.915,-1.15);}

  /* 노을 구름 바다 층 */
  const addCloud=(x0,x1,z,o,f,amp,sp,mat)=>{const c=new T.Mesh(cloudSea(R,x0,x1,z,o),mat);
    c.name=NAME;c.frustumCulled=false;c.castShadow=c.receiveShadow=false;W3.group.add(c);
    S.clouds.push({m:c,f,x0:0,amp:amp||0,sp:sp||0,ph:R()*6.28});return c};
  /* 먼 지붕 마을 밑동을 감싸는 노을 구름 띠: 좌우로 넓게, 둥근 구름을 촘촘히 얹어 밑동을 안개처럼 덮는다 */
  addCloud(-26,34,-44,{step:7.6,s0:1.15,s1:1.75,y0:-.85,yoff:.5,hz:.28,mist:.74,det:1,lo:"#e8a0b0",hi:"#ffe6d2"},.94,0,0,farC);
  addCloud(-8,25,-28,{step:10,s0:1.0,s1:1.5,y0:-0.4,yoff:.35,hz:.12,mist:.5,det:1,lo:"#eaaab0",hi:"#ffead8"},.895,.35,.09,farC);
  addCloud(-5,44,-13.5,{step:7.4,s0:.55,s1:.85,y0:-0.35,yoff:.2,hz:.03,mist:.3,det:1,lo:"#f2b8b4",hi:"#fff4e6"},.76,.25,.08,farD);

  /* 노을 구름 바다 표면: 발판 뒤에서 완만하게 이어지는 크림-로즈 구름 물결 (발판 가장자리를 가르는 직선 없음) */
  {const x0=-40,x1=L.W+44,NX=Math.round((x1-x0)/1.0),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28.5,-36,-45,-56];
    const pos=[],col=[],ix=[],c1=lin("#ffd9bc"),c2=lin("#ffeede"),c3=lin("#f0a4a0"),c4=lin("#fff6ea"),c=new T.Color;
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
      const n=.5+.3*Math.sin(x*.42+z*.7)+.2*Math.sin(x*.17-z*.33+2);c.copy(c1).lerp(c2,clamp(n,0,1));
      c.lerp(c3,.32*(.5+.5*Math.sin(x*.9+z*1.3+.4)));c.lerp(c4,smooth(16,44,-z)*.72);col.push(c.r,c.g,c.b)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.Float32BufferAttribute(pos,3));pg.setAttribute("color",new T.Float32BufferAttribute(col,3));pg.setIndex(ix);pg.computeVertexNormals();
    const plain=new T.Mesh(pg,new T.MeshLambertMaterial({vertexColors:true}));plain.name=NAME;plain.receiveShadow=true;plain.frustumCulled=false;W3.group.add(plain)}

  /* ---------- 소품 (전부 발판 윗면 위 · 접지 그림자 포함) ---------- */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const flat=x=>{const a=solidTop(x-.55),b=solidTop(x),c=solidTop(x+.55);return(a===b&&b===c)?b:-1};
  const clear=x=>{for(const c of(L.cps||[]))if(Math.abs(c.x-x)<1.9)return false;if(L.goal&&Math.abs(L.goal.x-x)<2.4)return false;if(Math.abs(L.exitX-x)<2.4)return false;
    for(const m of L.movers){const a=m.x0-1.3,b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.3;if(x>a&&x<b)return false}
    for(const c of(L.chimneys||[]))if(x>c.x-1.0&&x<c.x+3.0)return false;
    for(const fb of(L.firebars||[]))if(Math.abs(x-fb.cx)<fb.len+1.3)return false;
    for(const it of(L.items||[]))if(Math.abs(it.x-x)<1.2)return false;
    return true};
  const lamps=[],rails=[],jars=[],shadows=[],glows=[];
  /* 노을 등불 기둥 */
  for(let x=5.6;x<L.W-3;x+=11.5+R()*5){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    const s=.86+R()*.16,z=-.42+R()*.06;
    lamps.push({x,y:top+.02,z,s,a:(R()-.5)*.08,k:.96+R()*.08});
    shadows.push({x,y:top+.085,z:z+.02,s:.62,w:1.25,h:.52,k:.85});
    glows.push([x,top+.02+2.08*s,z]);}
  /* 기와 난간: 이어진 발판 뒤 가장자리에 낮은 기와 담장 */
  {let rs=0,rt=solidTop(0);
   const flush=(a,b,t)=>{if(t<1||t>2||b-a<4)return;for(let x=a+1.4;x<b-1.2;x+=1.85+R()*.5){if(!clear(x))continue;
     if(lamps.some(l=>Math.abs(l.x-x)<1.25))continue;
     rails.push({x,y:t+.02,z:-.46,s:.9+R()*.08,a:0,k:.95+R()*.08});shadows.push({x,y:t+.075,z:-.44,s:.88,w:1.9,h:.5,k:.8})}};
   for(let x=1;x<=L.W;x++){const t=x<L.W?solidTop(x):-9;if(t!==rt){flush(rs,x-1,rt);rs=x;rt=t}}}
  /* 옹기 항아리: 지붕 위 된장 항아리 (한두 개씩 포개어) */
  for(let x=6.8;x<L.W-3;x+=8.5+R()*7){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    if(R()<.62)continue;if(lamps.some(l=>Math.abs(l.x-x)<1.0))continue;
    const s=.72+R()*.34,z=-.40+R()*.05;
    jars.push({x,y:top+.02,z,s,a:(R()-.5)*.5,k:.96+R()*.08});
    shadows.push({x,y:top+.07,z:z+.01,s:s*1.05,w:1.15,h:.5,k:.82});
    if(R()<.5){const x2=x+(R()<.5?-.48:.48);if(flat(x2)===top&&clear(x2)&&!lamps.some(l=>Math.abs(l.x-x2)<1.0)&&!rails.some(r=>Math.abs(r.x-x2)<1.0)){const s2=s*(.68+R()*.2);
      jars.push({x:x2,y:top+.02,z:z+.05,s:s2,a:(R()-.5)*.5,k:.96+R()*.08});shadows.push({x:x2,y:top+.07,z:z+.05,s:s2*1.05,w:1.0,h:.45,k:.82})}}}
  /* 등불 빛망울 (한 점 묶음) */
  let glowPts=null;
  if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3),w=lin("#ffc878");
    glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    glowPts=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:1.9,transparent:true,opacity:.52,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    glowPts.name=NAME;glowPts.frustumCulled=false;S.group.add(glowPts);S.glow=glowPts;}

  const propM=new T.MeshLambertMaterial({vertexColors:true});
  const coreM=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  if(lamps.length){field(lampGeo(),propM,lamps,{r:2.2,W:70,recv:false});field(lampCoreGeo(),coreM,lamps,{r:1.2,W:70,recv:false});}
  if(rails.length)field(railGeo(),propM,rails,{r:2.2,W:60,recv:false});
  if(jars.length)field(jarGeo(),propM,jars,{r:1.2,W:60,recv:false});
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    if(shadows.length)field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false});}

  /* 떠다니는 노을 가루 (아주 느리게 위로) */
  {const nM=low?46:110,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM);
    const cols=["#ffe0a0","#ffbb84","#ffd6c4","#fff2d8"].map(lin);
    for(let i=0;i<nM;i++){const x=-8+R()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=1.8+R()*10.5;pos[i*3+2]=-.9-R()*6.2;
      const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0022+R()*.0034}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.3,transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name=NAME;p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;}
}

/* 체크포인트 깃발: 흐린 회색 천 대신 선명한 색 + 어두운 테두리 실루엣으로 노을 배경과 또렷이 구분 */
function restyleCpFlags(L,o){
  const cps=(L&&L.cps)||[];const col=lin(o.cloth),em=lin(o.emissive),ol=lin(o.outline);
  cps.forEach(cp=>{const u=cp&&cp.mesh&&cp.mesh.userData;if(!u||!u.cloth)return;const cl=u.cloth,m=cl.material;
    if(!m||(m.userData&&m.userData.cpFlag62))return;
    m.color.copy(col);if(m.emissive){m.emissive.copy(em);m.emissiveIntensity=o.ei||.4}
    m.roughness=.72;m.needsUpdate=true;
    cl.scale.set(1.18,1.18,1);cl.position.set(.40,.52,0);
    const om=new T.MeshBasicMaterial({map:m.map||null,color:ol,alphaTest:.5,side:T.DoubleSide,fog:false,toneMapped:false,depthWrite:false});
    const edge=new T.Mesh(cl.geometry,om);edge.scale.set(1.2,1.2,1);edge.position.set(0,0,-.02);edge.renderOrder=-1;cl.add(edge);
    m.userData=Object.assign(m.userData||{},{cpFlag62:1});
  });
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 크림 회벽 블록 + 노을 기와·아치 창 포인트 */
  const wall=plasterMat({a:V("#f8d9ac"),b:V("#f1c08e"),c:V("#e7a47e"),gap:V("#5e3448"),gold:V("#ffc968"),t1:V("#c85a52"),t2:V("#f08a62"),win:V("#ffd27a"),frame:V("#7a3e52"),w:1,h:1},"wall");
  /* 기와 벽돌 블록 */
  const brick=tileMat({a:V("#d8705a"),b:V("#e88a66"),c:V("#c25a52"),gap:V("#5a2f44"),gold:V("#ffc062")},"brick");
  S.mats=[wall,brick];
  W3.group.traverse(o=>{if(o.name===NAME)return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}});
  /* 비늘 기와 마루 발판 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 벽돌 블록 → 노을 기와 벽돌 (Q 블록은 그대로) */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=brick}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 금테 두른 노을 기와 들보 */
  const movT=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#b85a52";g.fillRect(0,0,256,64);
    for(let i=0;i<8;i++){const x=i*32;g.fillStyle=i%2?"#c96858":"#ad4f4c";g.fillRect(x,0,32,64);g.fillStyle="rgba(255,214,160,.22)";g.fillRect(x+3,4,4,56);g.fillStyle="rgba(70,24,40,.25)";g.fillRect(x+27,4,4,56);}
    g.fillStyle="#ffcf78";g.fillRect(0,0,256,8);g.fillRect(0,56,256,8);
    g.fillStyle="#fff0c0";g.fillRect(0,2,256,3);g.fillRect(0,58,256,3);
    g.fillStyle="#7a3e52";g.fillRect(0,30,256,4);
    [10,246].forEach(x=>{g.fillStyle="#ffd27a";g.beginPath();g.arc(x,32,7,0,7);g.fill();g.fillStyle="#fff4d0";g.beginPath();g.arc(x,32,3,0,7);g.fill();});
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.82,metalness:.02,envMapIntensity:.24});
  const goldM=A.std({color:0xf3b45e,roughness:.5,metalness:.12,envMapIntensity:.3});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=goldM})});
  /* 굴뚝: 게임이 만든 돌 굴뚝 몸통·테를 노을 벽돌 무늬로 */
  const chim0=M.chim;
  const chimT=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
    g.fillStyle="#8a4048";g.fillRect(0,0,64,64);
    const cols=["#c4604c","#d0705a","#b85548","#cc6a54"];
    for(let r=0;r<4;r++){const off=r%2?8:0;for(let i=-1;i<3;i++){const x=i*32+off,y=r*16;g.fillStyle=cols[(r*3+i+4)%4];g.fillRect(x+1.5,y+1.5,29,13);g.fillStyle="rgba(255,220,190,.2)";g.fillRect(x+1.5,y+1.5,29,3);g.fillStyle="rgba(70,24,40,.22)";g.fillRect(x+1.5,y+11,29,3);}}
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const chimM=A.std({color:16777215,map:chimT,roughness:.92,metalness:0,envMapIntensity:.18});
  W3.group.traverse(o=>{if(o.isMesh&&o.material===chim0)o.material=chimM});
  /* 벽 등불이 있으면 은은하게 */
  W3.lightSpots.forEach(s=>s.i*=.32);
  restyleCpFlags(L,{cloth:"#1fd8c8",emissive:"#0a6e66",outline:"#0b2f3e",ei:.45});
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.horizon);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#ffd6ae"));LT.moon.intensity=1.02;
  LT.hemi.color.copy(lin("#c48ad0"));LT.hemi.groundColor.copy(lin("#ffb07a"));LT.hemi.intensity=.44;
  LT.amb.color.copy(lin("#ffc8a4"));LT.amb.intensity=.17;
  LT.key.color.copy(lin("#ffe6c8"));LT.key.intensity=.30;
  LT.rim.color.copy(lin("#ff9a72"));LT.rim.intensity=.56;
  A.renderer.toneMappingExposure=.94}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 기와 마루 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 풍차·구름·등불·노을 가루를 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.mills.forEach(q=>{q.m.position.x=q.x+cx*q.f;q.m.rotation.z=q.ph+t*q.sp});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  S.clouds.forEach(c=>{c.m.position.x=cx*c.f+c.x0+(c.amp?Math.sin(t*c.sp+c.ph)*c.amp:0)});
  if(S.glow)S.glow.material.opacity=.50+.12*Math.sin(t*1.7);
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV,bx=S.moteX;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];if(a[i*3+1]>12.6)a[i*3+1]=1.7;if(a[i*3]>cx+26)a[i*3]-=52;if(a[i*3]<cx-26)a[i*3]+=52}
    S.motes.geometry.attributes.position.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+10;A.scene.fog.far=cam.d+64;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.03,1.0,.97],sat:1.1,con:1.04,vig:.13,bl:.1,th:.95,lift:[.006,.002,.0]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 노을 지붕길 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK_W6_2=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W62=make(A);
  return {
    on:d=>is62(d)?W62.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(is62(d))W62.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(is62(d)){try{m1.after&&m1.after(d)}catch(e){}W62.after(d)}else{W62.after(d);try{m1.after&&m1.after(d)}catch(e){}}},
    tick:()=>{try{m1.tick&&m1.tick()}catch(e){}W62.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W62.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W62.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W62.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W62.mood&&W62.mood(k)},
    state:()=>W62.state()||(m1.state?m1.state():null)
  };
};
})();
