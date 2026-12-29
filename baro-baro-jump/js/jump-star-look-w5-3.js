/* 지금 바로 점프 — 그림책 나라 '구름 성'(테마 book3, 소스 정의 id 5-3 / 월드 재정렬 뒤 표시 4-3 · uid book-3) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 그림책 하늘 위 파스텔 종이 구름 성: 맑고 따뜻한 하늘빛-크림-로즈골드 그라디언트 하늘 + 겹겹이 접힌 종이 성탑·깃발·아치 다리 실루엣(구름 띠와 헤이즈에 밑동이 부드럽게 묻힌다),
     부드러운 구름 바다 층, 크림/파스텔 석재 + 금빛 책장·리본 포인트 발판 블록, 접지 그림자가 깔린 종이 깃발 기둥·책장 난간·작은 별빛 등불·종이 구름 쿠션, 금빛 책장 살림판(움직이는 발판).
   - 버섯·이끼·숲·우주·달 요소는 넣지 않는다. 성 실루엣은 하늘 위에 동동 뜨지 않게 밑동을 헤이즈·구름 스며듦으로 감싼다.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
window.JUMPLOOK_W5_3=function(A){
"use strict";
const T=window.THREE;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 구름 성 한 스테이지에만: 테마 book3 + 재정렬 뒤 uid book-3 (실행 표시 id 4-3, 소스 id 5-3). 컷신(def.id==="cut")·다른 그림책 무대에는 켜지 않는다 */
const isCastle=def=>!!def&&def.theme==="book3"&&def.wk==="book"&&def.n595===3;
const on=def=>ON&&isCastle(def);
/* 햇살: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-13,10,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#4f9fe6",skyMid:"#8fcdf2",skyLow:"#ffe1cb",skyHor:"#ffbfae",glow:"#ffe9b0",sun:"#fff2d0",wisp:"#fff6ea",
  haze:"#ffe0cc",hazeCool:"#f8c4b8",horizon:"#ffd3bd",
  cloudLit:"#fff6ec",cloudShade:"#e2939f",roseLit:"#ffe2d2",roseShade:"#bf789e",castleLit:"#fff0dc",castleShade:"#cf7f9c"};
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
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="cloudlook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(120,66,78,.62)");q.addColorStop(.45,"rgba(120,66,78,.38)");q.addColorStop(1,"rgba(120,66,78,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 크림 석재 + 금빛 책장·리본 포인트 블록 ---------- */
function blockMat(o,key){const m=A.std({color:16777215,roughness:.9,metalness:.02,envMapIntensity:.28});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};sh.uniforms.uRose={value:o.rose};
    sh.uniforms.uK1={value:o.k1};sh.uniforms.uK2={value:o.k2};sh.uniforms.uK3={value:o.k3};sh.uniforms.uK4={value:o.k4};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uRose;uniform vec3 uK1;uniform vec3 uK2;uniform vec3 uK3;uniform vec3 uK4;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cu=q.x/uSz.x+0.001,cv=q.y/uSz.y+0.001;vec2 id=vec2(floor(cu),floor(cv));
vec2 lp=vec2((fract(cu)-0.5)*uSz.x,(fract(cv)-0.5)*uSz.y);vec2 hs=uSz*0.5-0.026;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.095);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.034,-0.046),hs,0.095)-lbox(lp-vec2(0.034,-0.046),hs,0.095);
vec2 bn=lp/hs;vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.70,lh(id+7.0))*0.7);st*=0.9+0.2*lh(id+13.0);
st*=1.0+0.07*(step(0.85,lh(floor(lp*26.0)+id*3.1))-0.4);
float rv=lh(id*1.37+3.0);float me=max(abs(bn.x),abs(bn.y));vec3 blk=st;
if(rv<0.18){/* 금빛 책장 블록: 금 테두리 안에 파스텔 책등 다섯 칸 */
  float sx=(bn.x*0.5+0.5)*5.0;float cx=clamp(floor(sx),0.0,4.0);
  vec3 book=uK1;book=mix(book,uK2,step(0.5,fract(cx*0.37+id.x*0.13)));book=mix(book,uK3,step(0.72,fract(cx*0.53+id.y*0.21+0.3)));book=mix(book,uK4,step(0.86,fract(cx*0.71+id.x*0.7+id.y*0.3)));
  book*=0.84+0.22*fract(sx);
  float sep=smoothstep(0.43,0.49,abs(fract(sx)-0.5));book=mix(book,uGap*0.5,sep*0.8);
  float gb=1.0-smoothstep(0.03,0.055,abs(fract(bn.y*1.3+0.2+cx*0.17)-0.5));book=mix(book,uGold,gb*0.82);
  float frame=1.0-smoothstep(0.70,0.76,me);float shelf=1.0-smoothstep(0.035,0.065,abs(bn.y+0.30));
  vec3 gd=uGold*(0.84+0.24*lh(floor(bn*16.0)+id));
  blk=mix(gd,book,frame*(1.0-shelf*0.92));
}else if(rv<0.34){/* 리본 포인트 블록: 로즈 리본 + 금 테 */
  float rb=abs(bn.x*0.7+bn.y*0.55);
  float band=1.0-smoothstep(0.12,0.16,rb);float rim=(1.0-smoothstep(0.18,0.215,rb))*(1.0-band);
  blk=mix(blk,uRose*(0.86+0.2*lh(id+2.0)),band);blk=mix(blk,uGold,rim*0.9);
}
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"cloudblk_"+key;return m}

/* 벽돌·책장 블록: 파스텔 책등 세 줄 + 금빛 책장 칸막이 */
function bookMat(o,key){const m=A.std({color:16777215,roughness:.86,metalness:.02,envMapIntensity:.3});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};sh.uniforms.uK1={value:o.k1};sh.uniforms.uK2={value:o.k2};sh.uniforms.uK3={value:o.k3};sh.uniforms.uK4={value:o.k4};sh.uniforms.uA={value:o.a};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uK1;uniform vec3 uK2;uniform vec3 uK3;uniform vec3 uK4;uniform vec3 uA;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=vec2(floor(q.x+0.001),floor(q.y+0.001));
vec2 lp=vec2(fract(q.x+0.001)-0.5,fract(q.y+0.001)-0.5);vec2 hs=vec2(0.5-0.02);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.085);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.032,-0.044),hs,0.085)-lbox(lp-vec2(0.032,-0.044),hs,0.085);
vec2 bn=lp/hs;vec3 blk=uA;
if(an.y>0.7){/* 윗면은 크림 판 */
  blk=mix(uA,uGold*0.94,0.0);blk*=0.96+0.08*lh(floor(bn*14.0)+id);
}else{
  float sy=(bn.y*0.5+0.5)*3.0;float cx=clamp(floor((bn.x*0.5+0.5)*5.0),0.0,4.0);
  blk=uK1;blk=mix(blk,uK2,step(0.5,fract(cx*0.31+id.x*0.11+id.y*0.07)));blk=mix(blk,uK3,step(0.74,fract(cx*0.57+id.y*0.41+id.x*0.23)));blk=mix(blk,uK4,step(0.86,fract(cx*0.83+id.x*0.3+id.y*0.19)));
  blk*=0.82+0.24*fract((bn.x*0.5+0.5)*5.0);
  float sep=smoothstep(0.43,0.49,abs(fract((bn.x*0.5+0.5)*5.0)-0.5));blk=mix(blk,uGap*0.5,sep*0.8);
  float gb=1.0-smoothstep(0.025,0.045,abs(fract(bn.y*2.1+0.1+cx*0.19)-0.5));blk=mix(blk,uGold,gb*0.82);
  float rf=fract(sy);float shelf=1.0-smoothstep(0.05,0.10,min(rf,1.0-rf));float frame=1.0-smoothstep(0.84,0.90,max(abs(bn.x),abs(bn.y)));
  vec3 gd=uGold*(0.84+0.24*lh(floor(bn*16.0)+id));
  blk=mix(gd,blk,frame*(1.0-shelf*0.92));
}
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.2*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"cloudbook_"+key;return m}

/* 발판 윗면: 구름 쿠션처럼 둥글게 부푼 크림 종이 덮개(앞 자락이 물결지며 늘어진다) */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{diffuseColor.rgb*=.955+.09*ch(floor(vLw.xz*30.0+vLw.y*12.0));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb+vec3(.05,.04,.0),step(.955,ch(floor(vLw.xz*9.0)+7.0)));}")};
  m.customProgramCacheKey=()=>"cloudcap";return m}
function capGeo(v){const NX=10,edge=x=>{const a=[[1,2,.086],[2,1,.074],[1,3,.068]][v];return .05+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.028*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#fff3e4"),topB=lin("#ffe8d4"),hi=lin("#fffaf2"),lip=lin("#ffcbb4"),low=lin("#e79aa0"),back=lin("#ffe0c8");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    [[-.66,-.03,0,0,-1,back],[-.66,.045,0,.6,-.8,topA],[-.30,.06,0,1,0,topA],[.18,.062,0,1,0,topB],[.52,.058,0,.9,.3,hi],[.62,.032,0,.6,.8,hi],[.655,-.02,0,.2,1,lip],[.64,-.045-d*.55,0,-.05,1,low],[.60,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 원경 재질: 햇살 받는 면·그늘 면을 나눈 뒤 발밑부터 헤이즈로 녹인다 ---------- */
function farMat(o){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit)},uShade:{value:lin(o.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uCool:{value:lin(o.cool||PAL.hazeCool)},uLo:{value:o.lo===undefined?1.0:o.lo},uHi:{value:o.hi===undefined?5.0:o.hi}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform float uLo;uniform float uHi;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.80,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.12);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
/* 발밑(낮은 높이)은 헤이즈·구름빛과 같은 색으로 완전히 녹여 성탑 밑동이 하늘에 떠 보이지 않게 */
h=max(h,1.0-smoothstep(uLo,uHi,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 겹겹이 접힌 종이 성 실루엣: 탑·첨탑·깃발·아치 다리 ---------- */
function castleRow(R,x0,x1,z,o){
  const parts=[],wins=[];
  const put=(g,lo,hi,top)=>parts.push(farTag(paint(g,lo,hi,0,top),o.hz,o.mist,top));
  const tower=(x,w,h,main)=>{const r0=w*R()*.06;
    put(new T.CylinderGeometry(w*.5,w*.56,h,12).translate(x,h*.5,z),o.lo,o.hi,h);
    if(R()<.62)put(new T.CylinderGeometry(w*.62,w*.5,h*.11,12).translate(x,h-h*.055,z),o.trimLo,o.trimHi,h-h*.11,h);
    const rh=h*(.30+R()*.14);
    put(new T.ConeGeometry(w*.66,rh,12).translate(x,h+rh*.5,z),o.roofLo,o.roofHi,h,h+rh);
    const fy=h+rh,ph=h*.14;
    put(new T.CylinderGeometry(w*.022,w*.022,ph,5).translate(x,fy+ph*.5,z),o.poleLo,o.poleHi,fy,fy+ph);
    put(new T.PlaneGeometry(w*.5,w*.22).translate(x+w*.27,fy+ph*.72,z+.05),o.flagLo,o.flagHi,fy,fy+ph);
    if(main&&R()<.8)wins.push([x-w*.18,0+h*.3,z+w*.52],[x-w*.18,h*.55,z+w*.52],[x+w*.18,h*.42,z+w*.52]);
  };
  const wall=(x,w,h)=>{put(new T.BoxGeometry(w,h,1.5).translate(x,h*.5,z),o.lo,o.hi,h);
    const n=Math.max(2,Math.floor(w/.86));for(let i=0;i<n;i++)put(new T.BoxGeometry(.4,.4,1.6).translate(x-w/2+.44+i*(w-.44)/Math.max(1,n-1),h+.2,z),o.lo,o.hi,h+.42);};
  const arch=(x,y,len,hh)=>{put(new T.BoxGeometry(len,.3,1.1).translate(x,y+.15,z),o.lo,o.hi,y+.3);
    const t=new T.TorusGeometry(len*.26,hh*.11,5,12,Math.PI);t.translate(x,y-len*.26,z);
    put(t,o.lo,o.hi,y+hh*.04);};
  for(let x=x0+R()*o.step;x<x1;x+=o.step*(.72+R()*.56)){
    const w=o.w0+R()*(o.w1-o.w0),h=o.h0+R()*(o.h1-o.h0),k=R();
    if(k<.40){const hh=h*(.72+R()*.22);tower(x,w*.9,hh,true);
      const sx=x+w*1.04,sh=h*(.5+R()*.26);tower(sx,w*.5,sh,false);
      arch((x+sx)/2,h*.36,w*.95,h*.28);
      if(R()<.7)tower(x-w*1.02,w*.42,h*(.34+R()*.2),false);
      if(R()<.55)wall(x-w*1.72,w*1.15,h*.22);
    }else if(k<.72){const hA=h*(.7+R()*.24),hB=h*(.46+R()*.3);tower(x,w*.52,hA,true);tower(x+w*.96,w*.44,hB,false);
      arch(x+w*.48,hB*.56,w*1.0,hB*.42);
      if(R()<.5)tower(x-w*.8,w*.32,hB*.72,false);
    }else{wall(x,w*1.25,h*.24);tower(x,w*.4,h*(.5+R()*.2),false);tower(x+w*.78,w*.34,h*.44,false);
      if(R()<.6)arch(x-w*.78,h*.28,w*.72,h*.24);
      if(R()<.5)wall(x+w*1.32,w*.82,h*.17);}
  }
  return {geo:merge(parts,FK),wins};
}
/* 구름 바다 층: 부드러운 구름 뭉치 줄 (밑동은 헤이즈로 녹는다) */
function cloudSea(R,x0,x1,z,o){const parts=[],det=o.det===undefined?1:o.det;
  for(let x=x0;x<x1;x+=o.step*(.66+R()*.58)){
    const s=o.s0+R()*(o.s1-o.s0),y=o.y0+(R()-.5)*o.yoff;
    [[-1.3,-.04,.62],[-.38,.24,.92],[.55,.26,.92],[1.42,-.05,.6]].forEach(q=>{
      const g=ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.45,det,.62);
      parts.push(farTag(paint(g,o.lo,o.hi,y-s*.3,y+s*1.05),o.hz,o.mist,y+s*1.25));});
  }
  return merge(parts,FK);
}

/* ---------- 소품: 종이 깃발 기둥 · 책장 난간 · 별빛 등불 · 종이 구름 쿠션 ---------- */
function flagGeo(){const gs=[];
  gs.push(paint(new T.CylinderGeometry(.16,.2,.14,10).translate(0,.07,0),"#dcbd92","#f8ead2",0,.14));
  gs.push(paint(new T.CylinderGeometry(.045,.06,2.0,8).translate(0,1.07,0),"#dcb987","#fbf0d8",.14,2.07));
  gs.push(paint(new T.CylinderGeometry(.085,.085,.07,8).translate(0,2.1,0),"#d9a344","#ffe39a",2.03,2.14));
  gs.push(paint(new T.IcosahedronGeometry(.095,0).translate(0,2.22,0),"#eeae44","#fff0b0",2.12,2.32));
  const nx=6,ny=2,Wf=1.06,Hf=.56,y0=1.42,pos=[],col=[],idx=[],c=new T.Color,a=lin("#e8677e"),b=lin("#ffc2b2");
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;
    pos.push(.05+u*Wf*(u>.8?1-(u-.8)*.85*v:1),y0+v*Hf-Math.max(0,u-.55)*.12,.05+Math.sin(u*5.2+1.0)*.12*u+.30*u);
    c.copy(a).lerp(b,clamp(v*.7+u*.3,0,1));col.push(c.r,c.g,c.b)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=j*(nx+1)+i,q=p+nx+1;idx.push(p,p+1,q,q,p+1,q+1)}
  const fg=new T.BufferGeometry;fg.setAttribute("position",new T.Float32BufferAttribute(pos,3));fg.setAttribute("color",new T.Float32BufferAttribute(col,3));fg.setIndex(idx);fg.computeVertexNormals();gs.push(fg);
  const s1=new T.OctahedronGeometry(.13,0);s1.scale(1,.42,.16);s1.translate(.55,y0+.30,.24);gs.push(paint(s1,"#fff3c8","#ffffff",0,1));
  const s2=new T.OctahedronGeometry(.13,0);s2.scale(.42,1,.16);s2.translate(.55,y0+.30,.24);gs.push(paint(s2,"#fff3c8","#ffffff",0,1));
  return merge(gs,["position","normal","color"])}
function railGeo(){const p=[];
  p.push(paint(box(1.72,.1,.24,0,.06,0),"#c99358","#f0cb94",0,.12));
  const BK=[["#e98a98","#ffc2cc"],["#7fbde9","#c4e6ff"],["#edc05c","#ffe6a2"],["#a892e0","#d8ccff"],["#88cfa8","#ccf0da"]];
  for(let i=0;i<5;i++){const h=.44+((i*7)%3)*.075,x=-.62+i*.31;p.push(paint(box(.25,h,.18,x,.11+h/2,0),BK[i][0],BK[i][1],.1,.1+h))}
  [-.84,.84].forEach(x=>p.push(paint(box(.1,.86,.22,x,.43,0),"#d9ae6c","#fff0d0",0,.86)));
  p.push(paint(box(1.86,.09,.12,0,.78,0),"#dda546","#ffe39a",.73,.83));
  [-.84,.84].forEach(x=>p.push(paint(new T.IcosahedronGeometry(.085,0).translate(x,.92,0),"#eeae44","#fff0b0",.84,.96)));
  return merge(p)}
function lampGeo(){const p=[];
  p.push(paint(new T.CylinderGeometry(.13,.17,.11,10).translate(0,.055,0),"#dcbd92","#f8ead2",0,.11));
  p.push(paint(new T.CylinderGeometry(.04,.055,.98,8).translate(0,.6,0),"#d9b27e","#f7e6c8",.11,1.09));
  p.push(paint(new T.CylinderGeometry(.1,.075,.07,10).translate(0,1.11,0),"#d9a344","#ffe49a",1.08,1.15));
  p.push(paint(new T.ConeGeometry(.145,.1,8).translate(0,1.56,0),"#d9a344","#ffe49a",1.5,1.61));
  return merge(p)}
function lampCoreGeo(){return merge([paint(new T.OctahedronGeometry(.115,0).scale(1.1,1.25,1.1).translate(0,1.34,0),"#ffcf68","#fff8dc",1.15,1.48)])}
function cushionGeo(){return merge([
  paint(ball(.3,-.3,.17,0,1,.56),"#e2a8ae","#ffeedf",0,.4),
  paint(ball(.3,-.02,.22,.02,1,.6),"#eab3b0","#fff8ec",0,.46),
  paint(ball(.26,.3,.17,.06,1,.58),"#e6b0ae","#fff4e8",0,.4),
  paint(ball(.2,-.16,.13,.24,0,.55),"#dca4ac","#ffe6d6",0,.3),
  paint(ball(.2,.18,.14,-.16,0,.55),"#e4b0b0","#fff2e4",0,.3)])}

/* ---------- 뒤 풍경 ---------- */
function gy(x,z){const d=-z;let h=-1.55+.12*Math.sin(x*.23+z*.41)+.07*Math.sin(x*.51-z*.27+1.2);
  h+=smooth(4,18,d)*.32+smooth(16,42,d)*1.35;
  h+=smooth(3,16,d)*(.15*Math.sin(x*.25+.8)+.09*Math.sin(x*.54+2.1));
  return h}

function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5303),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:[],t:0,motes:null,moteV:null,moteX:null};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="cloudlook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:0,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 맑은 하늘빛 → 크림 → 로즈골드 그라디언트 + 왼쪽 위 부드러운 해 + 높은 종이 구름결 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.glow)},uSun:{value:lin(PAL.sun)},uWisp:{value:lin(PAL.wisp)},uS:{value:new T.Vector3(-.20,.075,-.98).normalize()},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uSun;uniform vec3 uWisp;uniform vec3 uS;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.06,0.005,y));
k=mix(k,uMid,smoothstep(0.0,0.055,y));
k=mix(k,uTop,smoothstep(0.05,0.165,y));
float q=max(dot(d,uS),0.0);
k=mix(k,uGlow,pow(q,4.0)*0.30);
k+=uGlow*(pow(q,22.0)*0.24);
k=mix(k,uSun,smoothstep(0.9975,0.9986,q)*0.8);
/* 높은 하늘의 종이 구름결: 부드럽게 흐르는 가로 결 */
float n1=sin(d.x*5.0+d.y*3.4+uT*0.012)*0.5+0.5;float n2=sin(d.x*11.0-d.y*7.0+1.4)*0.5+0.5;
float wisp=smoothstep(0.60,0.90,n1*n2)*smoothstep(0.03,0.08,y)*(1.0-smoothstep(0.11,0.17,y));
k=mix(k,uWisp,wisp*0.30);
/* 종이결 */
k*=.972+.056*h21(floor(gl_FragCoord.xy*0.6));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="cloudlook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 원경 성 실루엣 두 줄 + 구름 바다 층: 멀수록 헤이즈가 짙고, 밑동은 헤이즈·구름에 묻혀 하늘에 떠 보이지 않는다 */
  const X0=-52,X1=L.W+54;
  const farA=farMat({lit:PAL.castleLit,shade:PAL.castleShade,haze:PAL.haze,cool:PAL.hazeCool,lo:1.6,hi:6.0});
  const farB=farMat({lit:"#fff0da",shade:"#d98890",haze:PAL.haze,cool:PAL.hazeCool,lo:1.0,hi:4.6});
  const farC=farMat({lit:"#ffe9da",shade:"#e2939f",haze:PAL.haze,cool:PAL.hazeCool,lo:0.6,hi:3.0});
  const farD=farMat({lit:"#fff6ea",shade:"#e8a4a8",haze:PAL.haze,cool:PAL.hazeCool,lo:0.2,hi:1.9});

  const rowA=castleRow(R,X0,X1,-98,{step:25,w0:3.8,w1:6.2,h0:10,h1:17,hz:.60,mist:.9,lo:"#d68fb4",hi:"#ffe4d4",trimLo:"#f4bcb4",trimHi:"#fff0de",roofLo:"#c674a0",roofHi:"#ffb2b8",flagLo:"#ea7f9a",flagHi:"#ffcab8",poleLo:"#b07a86",poleHi:"#f6d6b0"});
  const mA=new T.Mesh(rowA.geo,farA);addLayer(mA,.955);
  const rowB=castleRow(R,X0,X1,-66,{step:18,w0:2.4,w1:4.2,h0:5.2,h1:9.6,hz:.42,mist:.86,lo:"#e89a92",hi:"#ffe8cc",trimLo:"#ffd2ac",trimHi:"#fff4dc",roofLo:"#d96c7e",roofHi:"#ffb090",flagLo:"#e8607e",flagHi:"#ffb0a0",poleLo:"#b07256",poleHi:"#ffdc9c"});
  const mB=new T.Mesh(rowB.geo,farB);addLayer(mB,.915);
  /* 가까운 탑의 작은 별빛 창 (원경 겹과 같은 붙박이 점) */
  {const mkWin=(m,list,zf)=>{if(!list.length)return;const a=new Float32Array(list.length*3),c=new Float32Array(list.length*3),w=lin(PAL.sun);
     list.forEach((p,i)=>{a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2]+zf;c[i*3]=w.r;c[i*3+1]=w.g;c[i*3+2]=w.b});
     const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(a,3));g.setAttribute("color",new T.BufferAttribute(c,3));
     const pt=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:1.35,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
     pt.name="cloudlook";pt.frustumCulled=false;m.add(pt)};
   mkWin(mA,rowA.wins,.6);mkWin(mB,rowB.wins,.6);}

  /* 구름 바다 층: 먼 것일수록 로즈빛이 돌고, 앞쪽으로 올수록 크림빛으로 밝다 */
  const addCloud=(x0,x1,z,o,f,amp,sp)=>{const c=new T.Mesh(cloudSea(R,x0,x1,z,o),farC);
    c.name="cloudlook";c.frustumCulled=false;c.castShadow=c.receiveShadow=false;W3.group.add(c);
    S.clouds.push({m:c,f:f,x0:0,amp:amp||0,sp:sp||0,ph:R()*6.28});return c};
  addCloud(X0,X1,-82,{step:11.5,s0:2.9,s1:4.4,y0:1.0,yoff:.7,hz:.32,mist:.78,det:0,lo:"#e9a4b2",hi:"#ffe0d2"},.94,0,0);
  addCloud(X0,X1,-48,{step:10.5,s0:1.7,s1:2.7,y0:.85,yoff:.5,hz:.16,mist:.6,det:1,lo:"#ecabb0",hi:"#ffe8da"},.895,.4,.10);
  const farCloudNear=farMat({lit:"#fff2e6",shade:"#e69aa2",haze:PAL.haze,cool:PAL.hazeCool,lo:.3,hi:2.6});
  {const c=new T.Mesh(cloudSea(R,X0,X1,-30,{step:9.4,s0:1.15,s1:1.85,y0:.6,yoff:.4,hz:.06,mist:.45,det:1,lo:"#f0b4b4",hi:"#fff6ec"}),farCloudNear);
   c.name="cloudlook";c.frustumCulled=false;c.castShadow=c.receiveShadow=false;W3.group.add(c);
   S.clouds.push({m:c,f:.86,x0:0,amp:.5,sp:.11,ph:R()*6.28});}
  {const c=new T.Mesh(cloudSea(R,X0,X1,-15,{step:7.0,s0:.72,s1:1.2,y0:.45,yoff:.3,hz:.02,mist:.3,det:1,lo:"#f6c2c0",hi:"#fffaf2"}),farD);
   c.name="cloudlook";c.frustumCulled=false;c.castShadow=c.receiveShadow=false;W3.group.add(c);
   S.clouds.push({m:c,f:.72,x0:0,amp:.35,sp:.09,ph:R()*6.28});}

  /* 구름 바다 표면: 발판 뒤에서 완만하게 이어지는 크림-로즈 구름 물결 (발판 가장자리를 가르는 직선 없음) */
  {const x0=-40,x1=L.W+44,NX=Math.round((x1-x0)/1.0),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28.5,-36,-45,-56];
    const pos=[],col=[],ix=[],c1=lin("#ffe5d4"),c2=lin("#fff6ea"),c3=lin("#f6bdb8"),c4=lin("#fffdf8"),c=new T.Color;
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
      const n=.5+.3*Math.sin(x*.42+z*.7)+.2*Math.sin(x*.17-z*.33+2);c.copy(c1).lerp(c2,clamp(n,0,1));
      c.lerp(c3,.34*(.5+.5*Math.sin(x*.9+z*1.3+.4)));c.lerp(c4,smooth(16,44,-z)*.72);col.push(c.r,c.g,c.b)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.Float32BufferAttribute(pos,3));pg.setAttribute("color",new T.Float32BufferAttribute(col,3));pg.setIndex(ix);pg.computeVertexNormals();
    const plain=new T.Mesh(pg,new T.MeshLambertMaterial({vertexColors:true}));plain.name="cloudlook";plain.receiveShadow=true;plain.frustumCulled=false;W3.group.add(plain)}

  /* ---------- 소품 (전부 발판 윗면 위 · 접지 그림자 포함) ---------- */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const flat=x=>{const a=solidTop(x-.55),b=solidTop(x),c=solidTop(x+.55);return(a===b&&b===c)?b:-1};
  const clear=x=>{for(const c of(L.cps||[]))if(Math.abs(c.x-x)<1.8)return false;if(L.goal&&Math.abs(L.goal.x-x)<2.2)return false;if(Math.abs(L.exitX-x)<2.2)return false;
    for(const m of L.movers){const a=m.x0-1.2,b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.2;if(x>a&&x<b)return false}return true};
  const flags=[],rails=[],lamps=[],cush=[],shadows=[],glows=[];
  /* 종이 깃발 기둥 */
  for(let x=4.6;x<L.W-3;x+=10.5+R()*5.5){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    const s=.82+R()*.2;flags.push({x,y:top+.02,z:-.42+R()*.06,s,a:0,k:.96+R()*.08});shadows.push({x,y:top+.085,z:-.40,s:.7,w:1.45,h:.62,k:.85});}
  /* 작은 별빛 등불 */
  for(let x=8.4;x<L.W-3;x+=12.5+R()*6){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    const s=.84+R()*.16;lamps.push({x,y:top+.02,z:-.44+R()*.06,s,a:(R()-.5)*.2,k:.96+R()*.08});shadows.push({x,y:top+.08,z:-.42,s:.5,w:1.0,h:.55,k:.8});
    glows.push([x,top+.02+1.34*s,-.44+R()*.04]);}
  /* 종이 구름 쿠션: 구름 바다 가장자리에 놓인 폭신한 종이 구름 */
  for(let x=1.6;x<L.W-1.4;x+=4.2+R()*3.8){const top=flat(x);if(top<1||top>6)continue;
    const s=.4+R()*.28;cush.push({x,y:top+.03,z:-.46-R()*.1,s,a:(R()-.5)*.45,k:.96+R()*.08});
    shadows.push({x,y:top+.06,z:-.48,s:s*1.05,w:1.5,h:.62,k:.8});}
  /* 책장 난간: 이어진 발판 뒤 가장자리에 파스텔 책등 난간 */
  {let rs=0,rt=solidTop(0);
   const flush=(a,b,t)=>{if(t<1||t>2||b-a<4)return;for(let x=a+1.3;x<b-1.1;x+=2.1+R()*.9){if(!clear(x))continue;
     rails.push({x,y:t+.03,z:-.44,s:.82+R()*.08,a:0,k:.95+R()*.08});shadows.push({x,y:t+.085,z:-.42,s:.9,w:2.0,h:.6,k:.8})}};
   for(let x=1;x<=L.W;x++){const t=x<L.W?solidTop(x):-9;if(t!==rt){flush(rs,x-1,rt);rs=x;rt=t}}}
  /* 별빛 등불 빛망울 (한 점 묶음) */
  let glowPts=null;
  if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3),w=lin("#ffd486");
    glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    glowPts=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:2.0,transparent:true,opacity:.66,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    glowPts.name="cloudlook";glowPts.frustumCulled=false;S.group.add(glowPts);S.glow=glowPts;}

  const flagM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const propsM=new T.MeshLambertMaterial({vertexColors:true});
  const lampCoreM=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  if(flags.length)field(flagGeo(),flagM,flags,{r:2.2,W:60,recv:false});
  if(rails.length)field(railGeo(),propsM,rails,{r:2.4,W:60,recv:false});
  if(lamps.length){field(lampGeo(),propsM,lamps,{r:1.4,W:60,recv:false});field(lampCoreGeo(),lampCoreM,lamps,{r:1.4,W:60,recv:false,cast:false});}
  if(cush.length)field(cushionGeo(),propsM,cush,{r:1.2,W:60,recv:false});
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    if(shadows.length)field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false});}

  /* 떠다니는 별빛 가루 (아주 느리게 위로) */
  {const nM=low?46:110,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM);
    const cols=["#fff1c4","#ffe0a0","#ffd0c0","#fff8e6"].map(lin);
    for(let i=0;i<nM;i++){const x=-8+R()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=1.8+R()*10.5;pos[i*3+2]=-.9-R()*6.2;
      const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0022+R()*.0034}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.3,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name="cloudlook";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;}
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 크림/파스텔 석재 블록 + 금빛 책장·리본 포인트 */
  const wall=blockMat({a:V("#f6e4c4"),b:V("#eccfa8"),c:V("#e0b79e"),gap:V("#7d5550"),gold:V("#f4c25c"),rose:V("#ef8c9c"),k1:V("#f2879a"),k2:V("#7fc0ea"),k3:V("#f2c258"),k4:V("#b39ae2"),w:1,h:1},"wall");
  /* 책장 다리·벽돌 블록: 파스텔 책등을 꽂은 금빛 책장 */
  const brick=bookMat({a:V("#f8ead0"),gap:V("#8a5f58"),gold:V("#f4c25c"),k1:V("#f2879a"),k2:V("#7fc0ea"),k3:V("#f2c258"),k4:V("#b39ae2")},"brick");
  S.mats=[wall,brick];
  W3.group.traverse(o=>{if(o.name==="cloudlook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}});
  /* 구름 쿠션 발판 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 벽돌 블록 → 금빛 책장 (Q 블록은 그대로) */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=brick}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 금빛 책장 다리 (파스텔 책등 + 금 테) */
  const movT=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#fbeed6";g.fillRect(0,0,256,64);
    g.fillStyle="rgba(190,150,110,.10)";for(let i=0;i<180;i++)g.fillRect((i*97)%256,(i*53)%64,10+((i*31)%20),1);
    g.fillStyle="#e8b25a";g.fillRect(0,0,256,9);g.fillRect(0,55,256,9);
    g.fillStyle="#ffe8a8";g.fillRect(0,2,256,3);g.fillRect(0,57,256,3);
    const cols=["#f2879a","#7fc0ea","#f2c258","#b39ae2","#88cfa8","#ffb68c"];
    for(let i=0;i<6;i++){const x=16+i*40;g.fillStyle=cols[i];g.fillRect(x,14,25,38);g.fillStyle="rgba(255,255,255,.38)";g.fillRect(x,14,5,38);g.fillStyle="#ffe8a8";g.fillRect(x,21,25,3);g.fillRect(x,41,25,3);g.fillStyle="rgba(70,40,50,.22)";g.fillRect(x+21,14,4,38);}
    [12,244].forEach(x=>{g.fillStyle="#ef7f92";g.fillRect(x-7,24,14,16);g.fillStyle="#ffc2c0";g.fillRect(x-7,24,14,5);});
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.82,metalness:.02,envMapIntensity:.22});
  const goldM=A.std({color:0xf3c15e,roughness:.5,metalness:.12,envMapIntensity:.3});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=goldM})});
  /* 벽 등불이 있으면 은은하게 */
  W3.lightSpots.forEach(s=>s.i*=.32);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.horizon);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#fff2dc"));LT.moon.intensity=1.1;
  LT.hemi.color.copy(lin("#d2e9ff"));LT.hemi.groundColor.copy(lin("#f2c8a8"));LT.hemi.intensity=.44;
  LT.amb.color.copy(lin("#ffdcc8"));LT.amb.intensity=.18;
  LT.key.color.copy(lin("#fff6e4"));LT.key.intensity=.32;
  LT.rim.color.copy(lin("#ffd3a2"));LT.rim.intensity=.5;
  A.renderer.toneMappingExposure=.9}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 구름 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 구름·별빛 가루·등불을 움직인다 */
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
  A.scene.fog.near=cam.d+10;A.scene.fog.far=cam.d+64;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.02,1.0,.975],sat:1.1,con:1.04,vig:.12,bl:.1,th:.95,lift:[.004,.002,.002]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 구름 성 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
