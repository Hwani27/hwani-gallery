/* 지금 바로 점프 — 그림책 나라 '잉크 드래곤'(테마 bookb, 소스 정의 id 5-4 / 월드 재정렬 뒤 표시 4-4 · uid book-4) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적·보스 자리, 잉크 방울, 속도, 부딪히는 크기, 카메라, 난이도, 저장·광고·결제는 건드리지 않는다.
   - 그림책 아틀리에·수채화 잉크 드래곤 보스 무대: 따뜻한 크림·세피아 양피지 빛의 수채화 화실 하늘 + 부드럽게 번진 남보라-앰버 잉크 구름·산 실루엣(밑동이 alpha 페이드로 녹아 직선 끊김 0),
     두꺼운 크라프트 화지 제도판 바닥 + 둥근 금박·수채화 잉크 테두리 블록, 접지 그림자가 깔린 종이 성벽 기둥·화실 촛불 등불·두루마리,
     보스 무대 양옆 뒤쪽의 커다란 잉크병·만년필 촉 장식. 어두운 남보라 잉크 드래곤과 잉크 방울이 밝은 크림 배경 위에서 또렷하게 읽힌다.
   - 버섯·이끼·숲·우주·달(초승달) 요소는 넣지 않는다. 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
window.JUMPLOOK_W5_4=function(A){
"use strict";
const T=window.THREE;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 잉크 드래곤 한 스테이지에만: 테마 bookb + 그림책 월드(wk book) + 4번째(n595 4 = 재정렬 뒤 표시 4-4 · uid book-4). 컷신(def.id==="cut")·다른 그림책 무대와 겹치지 않는다 */
const isInk=def=>!!def&&def.theme==="bookb"&&def.wk==="book"&&def.n595===4;
const on=def=>ON&&isInk(def);
/* 화실 햇살: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-13,10,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#f8f0de",skyMid:"#f5e1bf",skyLow:"#f3cf9d",skyHor:"#f0c48e",glow:"#fff3ce",sun:"#fff8e4",washA:"#eeb068",washB:"#8f86c8",
  haze:"#f1cd9c",hazeCool:"#e7b785",horizon:"#f0c590"};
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
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="inklook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(92,58,40,.70)");q.addColorStop(.45,"rgba(92,58,40,.42)");q.addColorStop(1,"rgba(92,58,40,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 크라프트 화지 + 둥근 금박·수채화 잉크 테두리 블록 ---------- */
function blockMat(o,key){const m=A.std({color:16777215,roughness:.93,metalness:.01,envMapIntensity:.2});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};
    sh.uniforms.uInk={value:o.ink};sh.uniforms.uAmber={value:o.amber};sh.uniforms.uCream={value:o.cream};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uInk;uniform vec3 uAmber;uniform vec3 uCream;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cu=q.x/uSz.x+0.001,cv=q.y/uSz.y+0.001;vec2 id=vec2(floor(cu),floor(cv));
vec2 lp=vec2((fract(cu)-0.5)*uSz.x,(fract(cv)-0.5)*uSz.y);vec2 hs=uSz*0.5-0.026;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.12);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.032,-0.044),hs,0.12)-lbox(lp-vec2(0.032,-0.044),hs,0.12);
vec2 bn=lp/hs;float rv=lh(id*1.37+3.0);
vec3 pap=mix(uA,uB,lh(id));pap=mix(pap,uC,step(0.72,lh(id+7.0))*0.6);pap*=0.94+0.12*lh(id+13.0);
float fib=lh(floor(lp*vec2(38.0,9.0))+id*3.7);pap*=1.0+0.085*(step(0.85,fib)-0.40);
pap=mix(pap,uC,0.20*smoothstep(0.45,0.95,0.5+0.5*sin(lp.x*6.0+lp.y*4.0+id.x*2.1+lh(id)*6.0)));
vec3 blk=pap;
if(rv<0.22){/* 수채화 남보라 잉크번짐 카드 */
  vec3 ink=mix(uInk*0.68,uInk*1.14,clamp(0.5+bn.y*0.42+lh(id+2.0)*0.16,0.0,1.0));
  ink=mix(ink,uInk*1.42,0.34*smoothstep(0.52,0.95,0.5+0.5*sin(lp.x*7.0-lp.y*5.0+id.x+lh(id+9.0)*5.0)));
  ink*=0.90+0.16*lh(floor(lp*30.0)+id);
  blk=ink;
}else if(rv<0.40){/* 수채화 앰버번짐 카드 */
  vec3 am=mix(uAmber*0.76,uAmber*1.14,clamp(0.5+bn.y*0.42,0.0,1.0));
  am=mix(am,uCream,0.30*smoothstep(0.52,0.95,0.5+0.5*sin(lp.x*6.0+lp.y*5.0+id.y*2.0+lh(id+4.0)*5.0)));
  am*=0.94+0.10*lh(floor(lp*28.0)+id);
  blk=am;
}
/* 금박 테두리 밴드 + 안쪽 먹선 */
float d2=lbox(lp,hs-vec2(0.072),0.095);
float gband=1.0-smoothstep(0.024,0.044,abs(d2+0.028));
vec3 gd=uGold*(0.84+0.24*lh(floor(lp*18.0)+id));
blk=mix(blk,gd,gband*0.92);
float inkline=(1.0-smoothstep(0.005,0.013,abs(d2+0.082)))*0.34;
blk=mix(blk,uGap,inkline);
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};m.customProgramCacheKey=()=>"inkblk_"+key;return m}

/* 벽돌 블록: 크림 화지 틀 + 둥근 금박 테 + 남보라 수채화 잉크 번짐 판 */
function brickMat(o,key){const m=A.std({color:16777215,roughness:.9,metalness:.02,envMapIntensity:.24});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};sh.uniforms.uInk1={value:o.ink1};sh.uniforms.uInk2={value:o.ink2};sh.uniforms.uCream={value:o.cream};sh.uniforms.uAmber={value:o.amber};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uInk1;uniform vec3 uInk2;uniform vec3 uCream;uniform vec3 uAmber;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=vec2(floor(q.x+0.001),floor(q.y+0.001));
vec2 lp=vec2(fract(q.x+0.001)-0.5,fract(q.y+0.001)-0.5);vec2 hs=vec2(0.5-0.022);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.105);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.032,-0.044),hs,0.105)-lbox(lp-vec2(0.032,-0.044),hs,0.105);
vec2 bn=lp/hs;vec3 blk;
if(an.y>0.7){/* 윗면은 크림 화지 */
  blk=uA*(0.95+0.09*lh(floor(bn*14.0)+id));blk=mix(blk,uGold,0.35*(1.0-smoothstep(0.0,0.05,abs(max(abs(bn.x),abs(bn.y))-0.86))));
}else{
  /* 화지 틀 */
  blk=uA*(0.94+0.10*lh(floor(lp*40.0)+id*2.3));
  float fib=lh(floor(lp*vec2(46.0,12.0))+id*5.1);blk*=1.0+0.07*(step(0.86,fib)-0.40);
  /* 안쪽 둥근 판: 수채화 잉크 번짐 */
  float d2=lbox(lp,hs-vec2(0.085),0.09);
  float in2=1.0-smoothstep(-aa,aa,d2);
  vec3 ink=mix(uInk1,uInk2,clamp(0.45+0.5*sin(lp.y*6.5+id.y*1.9+lh(id+1.0)*4.0)+0.25*sin(lp.x*9.0+lp.y*4.0),0.0,1.0));
  ink=mix(ink,uCream,0.30*smoothstep(0.55,0.95,0.5+0.5*sin(lp.x*10.0-lp.y*7.0+id.x*2.2+lh(id+6.0)*5.0)));
  ink=mix(ink,uAmber,0.24*smoothstep(0.62,0.96,0.5+0.5*sin(lp.x*5.0+lp.y*8.0+id.y*3.1+lh(id+8.0)*4.0)));
  /* 붓결 두 줄 */
  float br=1.0-smoothstep(0.012,0.03,abs(lp.y+0.10-0.05*sin(lp.x*9.0+id.x+lh(id)*5.0)));
  ink=mix(ink,uCream,br*0.22);
  ink*=0.92+0.14*lh(floor(lp*26.0)+id);
  blk=mix(blk,ink,in2);
  /* 금박 테 */
  float gband=1.0-smoothstep(0.022,0.042,abs(d2+0.030));
  vec3 gd=uGold*(0.84+0.24*lh(floor(lp*18.0)+id));
  blk=mix(blk,gd,gband*0.93);
  float inkline=(1.0-smoothstep(0.005,0.013,abs(d2+0.086)))*0.34;
  blk=mix(blk,uGap,inkline);
}
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};m.customProgramCacheKey=()=>"inkbrick_"+key;return m}

/* 발판 윗면(두꺼운 크라프트 화지): 둥글게 오린 앞 자락 + 겹겹이 보이는 종이 결 */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{diffuseColor.rgb*=.95+.10*ch(floor(vLw.xz*vec2(34.0,11.0)+vLw.y*12.0));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb+vec3(.045,.035,.005),step(.955,ch(floor(vLw.xz*7.0)+7.0)));}")};
  m.customProgramCacheKey=()=>"inkcap";return m}
function capGeo(v){const NX=9,edge=x=>{const a=[[1,2,.050],[2,1,.046],[1,3,.038]][v];return .038+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.4)+.016*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#eccf9e"),topB=lin("#e2bd88"),hi=lin("#f8e8c4"),lip=lin("#cea26a"),edgeD=lin("#a87c4a"),low=lin("#86603c"),back=lin("#e0c18c");
  const ROWS=[[-.66,-.03,0,0,-1,back,0],[-.66,.045,0,.6,-.8,topA,0],[-.30,.060,0,1,0,topA,0],[.18,.062,0,1,0,topB,0],[.48,.058,0,.9,.3,hi,0],[.58,.040,0,.6,.8,hi,0],[.632,.012,0,.3,1,lip,0],[.644,-.012,0,0,1,edgeD,.28],[.640,-.028,0,0,1,edgeD,.58],[.632,-.040,0,-.1,1,low,.86],[.600,-.046,0,-.6,.7,low,1]];
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);ROWS.forEach(q=>{pos.push(x-.5,q[1]-d*q[6],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<ROWS.length-1;k++){const a=i*ROWS.length+k,b=a+ROWS.length;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 원경: 물결 실루엣(수채화 잉크 산·구름 띠). 아래로 갈수록 alpha 페이드 + 헤이즈 색으로 녹는다 ---------- */
function bankMat(o){const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,
  uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit)},uShade:{value:lin(o.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uCool:{value:lin(o.cool||PAL.hazeCool)},uWarm:{value:lin(o.warm||PAL.glow)},uLo:{value:o.lo===undefined?.4:o.lo},uHi:{value:o.hi===undefined?2.6:o.hi},uOp:{value:o.op===undefined?1:o.op}},
  vertexShader:`varying vec3 vC;varying vec3 vN;varying vec3 vW;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform vec3 uWarm;uniform float uLo;uniform float uHi;uniform float uOp;varying vec3 vC;varying vec3 vN;varying vec3 vW;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.85,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
/* 수채화 번짐: 위치·높이 따라 옅은 안료 얼룩 */
float w=0.5+0.5*sin(vW.x*0.42+vW.y*0.85+1.1)*sin(vW.x*0.17-vW.y*0.4+1.7);
c=mix(c,uWarm,k*0.26*(0.5+0.5*w));
c*=.93+.13*(0.5+0.5*sin(vW.x*0.9+vW.y*1.3+0.6));
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.12);
/* 아래(낮은 높이)는 투명하게 사라지며 헤이즈 색으로 번져, 하늘·바닥과 직선 없이 이어진다 */
float a=smoothstep(uLo,uHi,vW.y)*uOp;
if(a<0.004)discard;
gl_FragColor=vec4(mix(c,hz,(1.0-a)*0.55),a);
#include <encodings_fragment>
}`});m.fog=false;return m}
/* 물결 실루엣 띠: 부드러운 둥근 봉우리들이 이어지는 수채화 산·구름 한 겹 (아주 적은 삼각형으로 매끈한 곡선) */
function inkBank(R,x0,x1,z,o){
  const step=o.seg||1.6,NX=Math.max(4,Math.ceil((x1-x0)/step)),w=x1-x0;
  const nb=Math.max(2,Math.round(w/o.period)),bumps=[];
  for(let i=0;i<nb;i++){if(o.skip&&R()<o.skip)continue;const c=x0+(i+.5)*w/nb+(R()-.5)*(w/nb)*(o.jit===undefined?.3:o.jit),pw=(w/nb)*((o.pw0===undefined?.34:o.pw0)+R()*(o.pw1===undefined?.16:o.pw1)),ph=o.hMin+R()*(o.hMax-o.hMin);bumps.push([c,pw,ph]);}
  const topAt=x=>{let h=0;for(let i=0;i<bumps.length;i++){const b=bumps[i],u=(x-b[0])/b[1];if(u>-1&&u<1){const q=Math.cos(u*1.5708);const v=b[2]*q*q*(o.peaky?q*0.5+0.5:1);if(v>h)h=v}}return o.base+h};
  const NY=o.ny||4,pos=[],col=[],idx=[],lo=lin(o.lo),hi=lin(o.hi),c=new T.Color;
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=x0+w*i/NX,t=j/NY;pos.push(x,o.base+(topAt(x)-o.base)*t,z);c.copy(lo).lerp(hi,Math.pow(t,.85));col.push(c.r,c.g,c.b)}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

/* ---------- 소품: 종이 성벽 기둥 · 화실 촛불 · 두루마리 · 큰 잉크병 · 만년필 촉 ---------- */
function pillarGeo(){const g=[];
  g.push(paint(box(.74,.18,.52,0,.09,0),"#c69660","#f2d8a8",0,.18));
  g.push(paint(new T.CylinderGeometry(.25,.30,1.62,10).translate(0,.99,0),"#e2bd88","#f9e9c4",.18,1.8));
  g.push(paint(new T.CylinderGeometry(.253,.262,.16,10,1,true).translate(0,.92,0),"#4a4386","#7a71c0",.84,1.0));
  g.push(paint(new T.TorusGeometry(.272,.035,6,14).rotateX(Math.PI/2).translate(0,.52,0),"#d9a24a","#ffe49c",.48,.56));
  g.push(paint(new T.TorusGeometry(.258,.035,6,14).rotateX(Math.PI/2).translate(0,1.56,0),"#d9a24a","#ffe49c",1.52,1.6));
  g.push(paint(box(.78,.20,.54,0,1.90,0),"#e8c797","#fbecc9",1.8,2.0));
  [-.27,0,.27].forEach(x=>g.push(paint(box(.20,.22,.50,x,2.11,0),"#e3be8a","#f8e6c0",2.0,2.22)));
  return merge(g)}
function lanternGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.20,.24,.07,12).translate(0,.035,0),"#a97a3e","#f0c878",0,.07));
  g.push(paint(new T.TorusGeometry(.115,.028,6,14).rotateX(Math.PI/2).translate(0,.085,0),"#d9a24a","#ffe49c",.06,.11));
  g.push(paint(new T.CylinderGeometry(.085,.10,.40,10).translate(0,.27,0),"#f4dcae","#fff6de",.07,.47));
  g.push(paint(new T.CylinderGeometry(.02,.02,.07,6).translate(0,.50,0),"#6a5038","#c89a68",.47,.55));
  return merge(g)}
function lanternFlameGeo(){return merge([paint(new T.OctahedronGeometry(.085,0).scale(.82,1.5,.82).translate(0,.62,0),"#ffbb44","#fff3c4",.52,.74)])}
function scrollGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.12,.12,.62,10).rotateZ(Math.PI/2).translate(0,.13,0),"#e9c996","#fbf0d2",0,.26));
  g.push(paint(new T.CylinderGeometry(.127,.127,.05,10).rotateZ(Math.PI/2).translate(-.18,.13,0),"#d9a24a","#ffe49c",.08,.18));
  g.push(paint(new T.CylinderGeometry(.127,.127,.05,10).rotateZ(Math.PI/2).translate(.18,.13,0),"#d9a24a","#ffe49c",.08,.18));
  g.push(paint(new T.CylinderGeometry(.105,.105,.56,10).rotateZ(Math.PI/2).translate(.06,.355,.06),"#dcb27a","#f6e2b6",.26,.46));
  return merge(g)}
function inkBottleGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.66,.58,1.75,18,1,true).translate(0,.875,0),"#443e84","#8d84d2",0,1.75));
  g.push(paint(new T.CylinderGeometry(.30,.66,.42,18,1,true).translate(0,1.96,0),"#6a62b0","#a79ee2",1.75,2.17));
  g.push(paint(new T.CylinderGeometry(.27,.30,.44,16,1,true).translate(0,2.39,0),"#7a72bc","#b7aeea",2.17,2.61));
  g.push(paint(new T.TorusGeometry(.285,.055,8,20).rotateX(Math.PI/2).translate(0,2.64,0),"#e0aa50","#ffe7a4",2.58,2.70));
  g.push(paint(new T.CylinderGeometry(.24,.27,.30,14).translate(0,2.83,0),"#b9884c","#f0d39a",2.68,3.0));
  g.push(paint(new T.CylinderGeometry(.652,.664,.62,18,1,true).translate(0,1.02,0),"#d9a04a","#ffe196",.71,1.33));
  g.push(paint(new T.OctahedronGeometry(.125,1).scale(.9,1.35,.35).translate(0,1.04,.645),"#2f2a66","#514aa0",.9,1.2));
  return merge(g)}
function nibGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.34,.38,.14,14).translate(0,.07,0),"#a97a3e","#f0c878",0,.14));
  const LAT=[[0,0],[.18,.10],[.34,.50],[.37,1.00],[.33,1.45],[.24,1.90],[.13,2.35],[0,2.78]].map(p=>new T.Vector2(Math.max(.001,p[0]),p[1]));
  const blade=new T.LatheGeometry(LAT,12);blade.scale(1,1,.42);g.push(paint(blade,"#c08a3e","#ffe29a",.1,2.78));
  g.push(paint(box(.60,.09,.16,0,.86,0),"#d9a24a","#ffe49c",.8,.92));
  g.push(paint(box(.035,1.30,.07,0,1.92,.13),"#2f2a66","#4c4590",1.27,2.57));
  g.push(paint(new T.OctahedronGeometry(.085,1).scale(.9,.9,.35).translate(0,1.28,.14),"#2f2a66","#4c4590",1.2,1.36));
  return merge(g)}

/* ---------- 뒤 풍경 ---------- */
function gy(x,z){const d=-z;let h=-1.62+.11*Math.sin(x*.23+z*.41)+.06*Math.sin(x*.51-z*.27+1.2);
  h+=smooth(4,18,d)*.30+smooth(16,42,d)*1.30;
  h+=smooth(3,16,d)*(.14*Math.sin(x*.25+.8)+.08*Math.sin(x*.54+2.1));
  h+=smooth(10,46,d)*(.30*Math.sin(x*.11+1.0)+.17*Math.sin(x*.29+.4));
  return h}

function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5404),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:[],t:0,glow:null,motes:null,moteV:null,moteX:null};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="inklook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:0,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 따뜻한 크림 양피지 → 살구 → 황금빛 그라디언트 + 수채화 번짐 + 종이결 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.glow)},uSun:{value:lin(PAL.sun)},uWashA:{value:lin(PAL.washA)},uWashB:{value:lin(PAL.washB)},uS:{value:new T.Vector3(-.10,.30,-.95).normalize()},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uSun;uniform vec3 uWashA;uniform vec3 uWashB;uniform vec3 uS;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.06,0.05,y));
k=mix(k,uMid,smoothstep(0.03,0.18,y));
k=mix(k,uTop,smoothstep(0.14,0.55,y));
float q=max(dot(d,uS),0.0);
k=mix(k,uLow,pow(q,5.0)*0.28);
k+=uGlow*(pow(q,26.0)*0.22);
k=mix(k,uSun,smoothstep(0.9990,0.99955,q)*0.85);
/* 수채화 번짐: 크림-앰버 물결과 아주 옅은 남보라 얼룩 */
float w1=sin(d.x*2.3+d.y*1.9+0.7)*0.5+0.5;float w2=sin(d.x*4.1-d.y*2.7+2.1+uT*0.004)*0.5+0.5;
float bl=smoothstep(0.42,0.95,w1*0.62+w2*0.38)*smoothstep(-0.02,0.07,y)*(1.0-smoothstep(0.34,0.62,y));
k=mix(k,uWashA,bl*0.16);
float w3=sin(d.x*3.1+d.y*2.4+3.6-uT*0.003)*0.5+0.5;float w4=sin(d.x*5.7-d.y*3.3+1.2)*0.5+0.5;
k=mix(k,uWashB,smoothstep(0.62,0.98,w3*0.6+w4*0.4)*0.07*smoothstep(0.0,0.15,y));
/* 종이결 */
k*=.972+.056*h21(floor(gl_FragCoord.xy*0.6));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="inklook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 원경: 남보라 잉크 산 두 줄 + 번진 잉크 구름 층. 아래로 갈수록 alpha 페이드로 하늘·안개에 녹는다 */
  const X0=-52,X1=L.W+54;
  /* 수채화 잉크 산 두 겹 + 번진 잉크 구름 네 겹: 아래로 갈수록 alpha 페이드로 하늘·안개에 녹는다 (직선 끊김 0) */
  const matA=bankMat({lit:"#fff0d4",shade:"#8f83c8",warm:"#ffd9a0",lo:.5,hi:3.0});
  const matB=bankMat({lit:"#ffedc8",shade:"#9884cc",warm:"#ffcf94",lo:.5,hi:2.6});
  const matC=bankMat({lit:"#fff4de",shade:"#a48fce",warm:"#ffcf94",lo:.5,hi:2.4,op:.95});
  const matD=bankMat({lit:"#fff6e4",shade:"#b29ed4",warm:"#ffd49a",lo:.4,hi:2.2,op:.86});
  const matE=bankMat({lit:"#fff7e8",shade:"#bda9d8",warm:"#ffd9a4",lo:.7,hi:2.2,op:.66});
  

  const mA=new T.Mesh(inkBank(R,X0,X1,-86,{base:-1.2,hMin:5.4,hMax:12.4,period:17,peaky:1,pw0:.62,pw1:.26,jit:.18,lo:"#c9bce8",hi:"#5f57a8"}),matA);mA.renderOrder=-46;addLayer(mA,.955);
  const mB=new T.Mesh(inkBank(R,X0,X1,-60,{base:-1.0,hMin:3.8,hMax:8.6,period:12.5,peaky:1,pw0:.62,pw1:.26,jit:.18,lo:"#c2b1e2",hi:"#695fb0"}),matB);mB.renderOrder=-44;addLayer(mB,.92);

  /* 잉크 구름 층: 멀수록 남보라가 돌고, 앞쪽으로 올수록 크림빛으로 밝다 */
  const addCloud=(x0,x1,z,o,mat,f,amp,sp,ro)=>{const c=new T.Mesh(inkBank(R,x0,x1,z,o),mat);
    c.name="inklook";c.frustumCulled=false;c.castShadow=c.receiveShadow=false;c.renderOrder=ro;W3.group.add(c);
    S.clouds.push({m:c,f,x0:0,amp:amp||0,sp:sp||0,ph:R()*6.28});return c};
  addCloud(X0,X1,-74,{base:-.6,hMin:4.0,hMax:7.8,period:12,pw0:.42,pw1:.2,skip:.14,lo:"#b49cd8",hi:"#ffe9c0"},matC,.94,0,0,-42);
  addCloud(X0,X1,-46,{base:-.4,hMin:2.6,hMax:5.0,period:9.5,pw0:.44,pw1:.2,skip:.12,lo:"#bfa8dc",hi:"#fff0d0"},matD,.90,.45,.10,-40);
  addCloud(X0,X1,-28,{base:-.45,hMin:1.4,hMax:2.8,period:7.5,pw0:.52,pw1:.22,skip:.10,lo:"#c6b0de",hi:"#fff3d8"},matE,.86,.5,.11,-38);

  /* 제도판 바닥: 크라프트 화지가 먼 곳으로 갈수록 크림·헤이즈에 녹아드는 완만한 판 */
  {const x0=-40,x1=L.W+44,NX=Math.round((x1-x0)/1.0),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28.5,-36,-45,-56];
    const pos=[],ix=[];
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const gm=new T.MeshLambertMaterial({color:0xffffff});
    gm.onBeforeCompile=sh=>{sh.uniforms.uK1={value:lin("#cfa06a")};sh.uniforms.uK2={value:lin("#e0ba85")};sh.uniforms.uK3={value:lin("#f1d6a8")};sh.uniforms.uInk={value:lin("#6d64ac")};sh.uniforms.uAmber={value:lin("#eeb066")};sh.uniforms.uHaze={value:HZC};
      sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uK1;uniform vec3 uK2;uniform vec3 uK3;uniform vec3 uInk;uniform vec3 uAmber;uniform vec3 uHaze;\nfloat gh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}")
        .replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat n1=sin(q.x*.33+q.y*.21)+sin(q.y*.47-q.x*.16+1.4)+0.6*sin(q.x*.83+q.y*.61);\nvec3 c=mix(uK1,uK2,clamp(.5+.5*sin(q.x*.15+q.y*.31),0.,1.));\nc=mix(c,uAmber,smoothstep(.65,1.25,n1)*.12);\nc=mix(c,uInk,smoothstep(1.05,1.5,sin(q.x*.21-q.y*.17+2.4)+0.5*sin(q.y*.55))*0.10);\nc*=1.0+.03*sin((q.x+q.y*.6)*3.1);\nc=mix(c,uK3,smoothstep(8.0,26.0,-q.y)*0.55);\nc=mix(c,uHaze,smoothstep(26.0,50.0,-q.y)*0.88);\nfloat gr=gh(floor(q*30.0));c*=0.95+.095*gr;\ndiffuseColor.rgb*=c;}")};
    gm.customProgramCacheKey=()=>"inktable";
    const gmMesh=new T.Mesh(g,gm);gmMesh.name="inklook";gmMesh.receiveShadow=true;gmMesh.frustumCulled=false;W3.group.add(gmMesh);S.ground=gmMesh}

  /* ---------- 소품 (전부 발판 윗면 위 · 접지 그림자 포함) ---------- */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const flat=x=>{const a=solidTop(x-.55),b=solidTop(x),c=solidTop(x+.55);return(a===b&&b===c)?b:-1};
  const clear=x=>{for(const c of(L.cps||[]))if(Math.abs(c.x-x)<1.8)return false;if(L.goal&&Math.abs(L.goal.x-x)<2.2)return false;if(Math.abs(L.exitX-x)<2.2)return false;
    for(const m of L.movers){const a=m.x0-1.2,b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.2;if(x>a&&x<b)return false}
    /* 보스 무대 안에는 기둥·촛불 대신 양옆 뒤쪽에 큰 잉크병·만년필 촉을 따로 세운다 */
    if(L.arena&&x>L.arena.x0-1.6&&x<L.arena.x1+1.6)return false;return true};
  const pillars=[],lanterns=[],scrolls=[],shadows=[],glows=[];
  /* 종이 성벽 기둥 */
  for(let x=5.6;x<L.W-3;x+=11.5+R()*6){const top=flat(x);if(top<2||top>4||!clear(x))continue;
    const s=.8+R()*.22;pillars.push({x,y:top+.02,z:-.5+R()*.05,s,a:0,k:.96+R()*.08});shadows.push({x,y:top+.085,z:-.48,s:.74,w:1.5,h:.62,k:.85});}
  /* 화실 촛불 등불 */
  for(let x=9.2;x<L.W-3;x+=12.5+R()*6.5){const top=flat(x);if(top<2||top>4||!clear(x))continue;
    const s=.9+R()*.16;lanterns.push({x,y:top+.02,z:-.46+R()*.06,s,a:(R()-.5)*.16,k:.96+R()*.08});shadows.push({x,y:top+.085,z:-.44,s:.52,w:1.05,h:.55,k:.8});
    glows.push([x+.02,top+.02+.62*s,-.46+R()*.03]);}
  /* 크라프트 두루마리 */
  for(let x=17.5;x<L.W-3;x+=17+R()*8){const top=flat(x);if(top<2||top>4||!clear(x))continue;
    const s=.72+R()*.26;scrolls.push({x,y:top+.02,z:-.44+R()*.05,s,a:(R()-.5)*.3,k:.95+R()*.08});shadows.push({x,y:top+.085,z:-.42,s:s*.82,w:1.45,h:.62,k:.8});}
  /* 별빛 등불 빛망울 (한 점 묶음) */
  let glowPts=null;
  if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3),w=lin("#ffd486");
    glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    glowPts=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:1.9,transparent:true,opacity:.66,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    glowPts.name="inklook";glowPts.frustumCulled=false;S.group.add(glowPts);S.glow=glowPts;}

  const propsM=new T.MeshLambertMaterial({vertexColors:true});
  const lampFlameM=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  if(pillars.length)field(pillarGeo(),propsM,pillars,{r:2.4,W:60,recv:false});
  if(lanterns.length){field(lanternGeo(),propsM,lanterns,{r:1.6,W:60,recv:false});field(lanternFlameGeo(),lampFlameM,lanterns,{r:1.4,W:60,recv:false,cast:false});}
  if(scrolls.length)field(scrollGeo(),propsM,scrolls,{r:1.7,W:60,recv:false});

  /* 보스 무대 양옆 뒤쪽: 커다란 잉크병 · 만년필 촉 장식 (바닥에 단단히 세우고 접지 그림자) */
  {const A0=L.arena;const ornM=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.14,envMapIntensity:.5});
    if(A0){
      /* 보스 무대 양옆 뒤쪽(무대 안 바닥 위 z=-.5): 왼쪽 커다란 잉크병 · 오른쪽 만년필 촉. 평소 보스전 카메라(가운데)에도 둘 다 들어온다 */
      const bx=A0.x0+7.3,rx=A0.x1-7.85;
      const bottle=new T.Mesh(inkBottleGeo(),ornM);bottle.name="inklook";bottle.position.set(bx,2.0,-.5);bottle.rotation.y=-.12;bottle.scale.setScalar(1.04);bottle.frustumCulled=false;W3.group.add(bottle);S.bottle=bottle;
      const nib=new T.Mesh(nibGeo(),ornM);nib.name="inklook";nib.position.set(rx,2.0,-.5);nib.rotation.y=.1;nib.scale.setScalar(1.04);nib.frustumCulled=false;W3.group.add(nib);S.nib=nib;
      shadows.push({x:bx,y:2.085,z:-.48,s:1.45,w:1.9,h:1.0,k:.9});
      shadows.push({x:rx,y:2.085,z:-.48,s:1.15,w:1.6,h:1.0,k:.9});
    }}
  /* 접지 그림자 */
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    if(shadows.length)field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.6,W:80,recv:false});}

  /* 떠다니는 화실 먼지·금빛 가루 (아주 느리게 위로) */
  {const nM=low?44:104,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM);
    const cols=["#fff1c4","#ffe0a0","#ffd0a0","#fff8e6"].map(lin);
    for(let i=0;i<nM;i++){const x=-8+R()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=1.8+R()*10.5;pos[i*3+2]=-.9-R()*6.2;
      const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0022+R()*.0034}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.3,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name="inklook";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;}
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 크라프트 화지 블록 + 둥근 금박·수채화 잉크 테두리 */
  const wall=blockMat({a:V("#dfb682"),b:V("#d0a46d"),c:V("#edd2a2"),gap:V("#5f4130"),gold:V("#f2c159"),ink:V("#5f58a8"),amber:V("#e2a052"),cream:V("#fbecc8"),w:1,h:1},"wall");
  /* 벽돌 블록: 크림 화지 틀 + 금박 테 + 남보라 수채화 잉크 판 */
  const brick=brickMat({a:V("#f1ddb8"),gap:V("#5f4130"),gold:V("#f2c159"),ink1:V("#3a3478"),ink2:V("#756cc0"),cream:V("#fbecc8"),amber:V("#efb060")},"brick");
  S.mats=[wall,brick];
  W3.group.traverse(o=>{if(o.name==="inklook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}});
  /* 크라프트 화지 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 벽돌 블록 → 금박 잉크 판 (Q 블록은 그대로) */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=brick}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 크라프트 화지 판 + 금박 끝 */
  const movT=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#efd3a4";g.fillRect(0,0,256,64);
    g.fillStyle="rgba(185,140,95,.10)";for(let i=0;i<180;i++)g.fillRect((i*97)%256,(i*53)%64,10+((i*31)%20),1.2);
    g.fillStyle="#e2a94e";g.fillRect(0,0,256,8);g.fillRect(0,56,256,8);
    g.fillStyle="#ffe9a8";g.fillRect(0,2,256,2);g.fillRect(0,58,256,2);
    /* 남보라 잉크 물결 한 줄 */
    g.strokeStyle="rgba(88,80,150,.55)";g.lineWidth=3;g.beginPath();for(let x=26;x<=230;x+=4){const y=32+Math.sin(x*.11)*5;if(x===26)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();
    [18,238].forEach(x=>{g.fillStyle="#e0aa50";g.fillRect(x-9,10,18,44);g.fillStyle="#ffe9a8";g.fillRect(x-9,10,5,44)});
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.86,metalness:.02,envMapIntensity:.22});
  const goldM=A.std({color:0xe8b354,roughness:.38,metalness:.5,envMapIntensity:.6});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=goldM})});
  /* 벽 등불이 있으면 은은하게 */
  W3.lightSpots.forEach(s=>s.i*=.32);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.horizon);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#fff0d4"));LT.moon.intensity=1.22;
  LT.hemi.color.copy(lin("#f6e4c4"));LT.hemi.groundColor.copy(lin("#c79c70"));LT.hemi.intensity=.52;
  LT.amb.color.copy(lin("#ffd9a8"));LT.amb.intensity=.20;
  LT.key.color.copy(lin("#fff2d2"));LT.key.intensity=.34;
  LT.rim.color.copy(lin("#ffc986"));LT.rim.intensity=.62;
  A.renderer.toneMappingExposure=.98}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 화지 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 구름·먼지·촛불을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  S.clouds.forEach(c=>{c.m.position.x=cx*c.f+c.x0+(c.amp?Math.sin(t*c.sp+c.ph)*c.amp:0)});
  if(S.glow)S.glow.material.opacity=.60+.14*Math.sin(t*1.7);
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV,bx=S.moteX;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];if(a[i*3+1]>12.6)a[i*3+1]=1.7;if(a[i*3]>cx+26)a[i*3]-=52;if(a[i*3]<cx-26)a[i*3]+=52}
    S.motes.geometry.attributes.position.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+10;A.scene.fog.far=cam.d+68;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.02,1.0,.975],sat:1.1,con:1.04,vig:.12,bl:.1,th:.95,lift:[.004,.002,.002]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 잉크 드래곤 화실 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
