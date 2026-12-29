/* 지금 바로 점프 — 우주 정거장 '유성우 정거장'(테마 space2, 소스 정의 id 4-2 / 월드 재정렬 뒤 표시 5-2) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 아무것도 하지 않는다(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장 데이터, 광고·결제는 건드리지 않는다.
   - 1-1(jump-star-look.js)·2-1(jump-star-look-w2.js) 의 코지 그림체 문법(둥근 덩이·셰이더 패널·원경 안개·겹겹 시차)을 정거장에 맞게 새로 만든다.
   - 숲·버섯·이끼, 달 하늘의 초승달/둥근 달, 칼같이 끊기는 직선 수평선, 허공에 떠 보이는 토러스 링은 넣지 않는다.
     하늘은 깊은 남보라~청록 우주 + 흐르는 별똥별(유성우) + 성운 + 지구 원경, 땅은 둥근 금속/타일 데크 + 시안/앰버 안전선 윗면,
     소품은 데크 위에 접지 그림자와 함께 단단히 앉힌 관측 돔·유성 레이더 접시·신호등·보급 상자·유리 난간만.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* 정거장 무대 하나: 테마 space2 + 우주 월드 2번째(실행 표시 id 5-2, uid space-2). 숨은 방 S-1(theme space2, uid star-1)은 제외한다.
   월드 재정렬 뒤 실행 id '4-2'는 그림책 나라 '등불 숲'(book2)이므로 id 문자열만으로 고르면 안 된다(등불 숲은 jump-star-look-w5-2.js 가 맡는다). */
const isStation=def=>!!def&&def.theme==="space2"&&def.wk==="space"&&def.n595===2;
function make(A){
const on=def=>STAR&&isStation(def);

/* 별빛: 왼쪽 위 앞. 그림자·림라이트 방향 */
const SUN=[-13,9,7];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#030416",skyMid:"#060b28",skyLow:"#091c34",skyGlo:"#155579",nebA:"#126d86",nebB:"#33259a",nebC:"#173f96",
  haze:"#2f6a9e",hazeCool:"#225080",lit:"#b9d6ee",shade:"#10244c"};
const HZC=lin(PAL.haze);
let S=null;

/* ---------- 모양 만들기 (1-1 의 merge/paint/ball/field 문법 재사용) ---------- */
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
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(R+(o.r||1)),0);
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="w42look";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}
function glowTex(){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return t}

/* ---------- 재질: 정거장 데크 패널(둥근 금속/타일 셰이더) ---------- */
function panelMat(o,key){const m=A.std({color:16777215,roughness:o.rough===undefined?.6:o.rough,metalness:o.metal===undefined?.2:o.metal,envMapIntensity:.45});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uD={value:o.d};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};sh.uniforms.uRd={value:o.rd||.13};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uD;uniform vec3 uGap;uniform vec2 uSz;uniform float uRd;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.9+0.2*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.022;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,uRd);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.035,-0.045),hs,uRd)-lbox(lp-vec2(0.035,-0.045),hs,uRd);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.80,lh(id+7.0))*0.8);st*=0.9+0.2*lh(id+13.0);
/* 작은 리벳 네 개 + 가로로 긁힌 금속 결 */
vec2 rc=abs(lp)-hs+vec2(0.07);float rv=smoothstep(0.02,0.008,length(rc));
st=mix(st,uD,rv*0.75);
st+=vec3(0.02,0.03,0.04)*step(0.86,lh(vec2(floor(lp.y*60.0),id.y)))*0.6;
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.9,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"w42panel_"+(key||"a");return m}

/* ---------- 먼 풍경: 별빛(별자리) 쪽 면과 그늘 면을 나눈 뒤 발밑부터 안개를 채운다 ---------- */
function farMat(lo,hi){const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)},uLo:{value:lo},uHi:{value:hi}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform float uLo;uniform float uHi;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.10);
/* 밑동은 안개 빛으로 녹이며 알파까지 0으로 사라진다: 정거장 구조물이 데크 수평선의 안개 바다에서 솟아 보이게 */
float frac=smoothstep(uLo,uHi,vY);
float h=mix(vF.x+(1.0-vF.x)*vF.y,vF.x,frac);
gl_FragColor=vec4(mix(c,hz,h),frac);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* 데크 윗면 한 칸: 둥근 금속 판 + 시안/앰버 안전선(v=0 시안, 1 앰버, 2 시안·앰버 섞임) */
function capGeo(v){/* 세그먼트 경량화: XS 12→7열, 프로파일 14→10행 (겉모습은 같은 둥근 금속 판) */const XS=[-0.5,-0.47,-0.05,0.25,0.322,0.498,0.5];
  const cTop=lin("#446894"),cTop2=lin("#5579a4"),cBack=lin("#2a4770"),cLip=lin("#82a6ca"),cLow=lin("#172948"),cGroove=lin("#1b3057");
  const cCy=lin("#79ecfb"),cAm=lin("#f2ba6a"),cMix=lin("#a8eeee");
  const P=[[-0.66,-0.03,0,-0.2,-0.98,cLow],[-0.64,0.05,0,0.9,-0.42,cBack],[-0.595,0.06,0,1,0,cTop],
    [0.32,0.063,0,1,0,cTop2],
    [0.322,0.063,0,1,0,"S"],[0.498,0.063,0,1,0,"S"],
    [0.5,0.063,0,1,0,cTop2],[0.585,0.058,0,0.97,0.2,cTop2],[0.645,0.02,0,0.35,0.94,cLip],[0.64,-0.046,0,-0.8,0.55,cLow]];
  const rows=P.length,pos=[],nor=[],col=[],idx=[],c=new T.Color;
  for(let j=0;j<rows;j++){const q=P[j];for(let i=0;i<XS.length;i++){const x=XS[i];pos.push(x,q[1],q[0]);nor.push(q[2],q[3],q[4]);
      if(q[5]==="S"){if(v===0)c.copy(cCy);else if(v===1)c.copy(cAm);else c.copy(cMix).lerp(cAm,clamp(Math.abs(x)*2.0,0,1)*.85);if(Math.abs(x)>0.49)c.multiplyScalar(.55)}
      else c.copy(q[5]);if(Math.abs(x)>0.49&&q[5]!=="S")c.lerp(cGroove,.6);
      col.push(c.r,c.g,c.b)}}
  for(let j=0;j<rows-1;j++)for(let i=0;i<XS.length-1;i++){const a=j*XS.length+i,b=a+XS.length;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 데크 소품: 관측 돔 · 유성 레이더 접시 · 정거장 신호등 · 보급 상자 · 유리 난간 ---------- */
function domeGeo(){return merge([
  paint(new T.CylinderGeometry(.44,.52,.16,10).translate(0,.08,0),"#3f588a","#93b6de",0,.16),
  paint(new T.CylinderGeometry(.455,.455,.05,10,1,true).translate(0,.175,0),"#2c4778","#6388ba",.14,.2),
  paint(new T.SphereGeometry(.42,12,6,0,6.2832,0,Math.PI/2).translate(0,.17,0),"#587db4","#dcf1ff",.17,.6),
  paint(new T.CylinderGeometry(.045,.06,.1,6).translate(0,.62,0),"#7b9dcc","#d2eaff",.57,.67),
  paint(new T.SphereGeometry(.05,6,4).translate(0,.69,0),"#ffe6a8","#ffffff",.64,.72),
  paint(new T.BoxGeometry(.1,.2,.06).translate(0,.37,.4),"#8ff2ff","#f0ffff",.27,.47),
  paint(new T.BoxGeometry(.28,.045,.07).translate(0,.255,.43),"#2b426c","#4f70a0",.23,.28)])}
function radarGeo(){
  const dish=new T.SphereGeometry(.34,12,5,0,6.2832,0,1.08);dish.scale(1,1,.42);dish.rotateX(-.42);dish.rotateZ(.62);dish.translate(.02,.62,0);
  const rim=new T.CylinderGeometry(.345,.345,.035,10,1,true);rim.rotateX(-.42);rim.rotateZ(.62);rim.translate(.02,.62,0);
  return merge([
  paint(new T.CylinderGeometry(.19,.22,.06,8).translate(0,.03,0),"#3a5484","#7d9cc9",0,.06),
  paint(new T.CylinderGeometry(.06,.12,.36,8).translate(0,.24,0),"#4d689b","#a6c4e8",.06,.42),
  paint(new T.BoxGeometry(.11,.14,.11).translate(0,.47,0),"#2f4a7a","#6b8dbd",.4,.54),
  paint(dish,"#49679c","#d3ebff",.42,.72),
  paint(rim,"#7fa3d2","#d9f1ff",.42,.72),
  paint(new T.CylinderGeometry(.012,.012,.36,5).rotateZ(.62).rotateX(-.42).translate(-.1,.76,0),"#9fc0e6","#e4f4ff",.6,.9),
  paint(new T.SphereGeometry(.055,6,4).translate(-.2,.86,0),"#ffe2a0","#ffffff",.8,.92)])}
function lampGeo(cy){const c0=cy?"#86f2ff":"#ffcf7c",c1=cy?"#f2ffff":"#fff3d2";
  return merge([
  paint(new T.CylinderGeometry(.105,.14,.07,8).translate(0,.035,0),"#39537f","#86a7d2",0,.07),
  paint(new T.CylinderGeometry(.028,.045,.66,6).translate(0,.4,0),"#5875a7","#aac9ea",.07,.73),
  paint(new T.CylinderGeometry(.075,.095,.075,8).translate(0,.755,0),"#2c436e","#5a7aa9",.71,.79),
  paint(new T.CylinderGeometry(.05,.05,.045,6).translate(0,.805,0),"#3d5889","#86a7d2",.78,.83),
  paint(new T.SphereGeometry(.085,8,5).translate(0,.875,0),c0,c1,.8,.96)])}
function crateGeo(){return merge([
  paint(new T.BoxGeometry(.46,.29,.34).translate(0,.15,0),"#3c5888","#7da2ce",0,.29),
  paint(new T.BoxGeometry(.48,.035,.36).translate(0,.255,0),"#ffd486","#fff0c8",.24,.27),
  paint(new T.BoxGeometry(.33,.24,.29).translate(.04,.42,0),"#456296","#8db1dc",.3,.54),
  paint(new T.BoxGeometry(.35,.032,.31).translate(.04,.475,0),"#8ff4ff","#d6fcff",.46,.49),
  paint(new T.BoxGeometry(.12,.065,.02).translate(.04,.36,.146),"#ffe9b0","#ffffff",.33,.4)])}
function railFrameGeo(){return merge([
  paint(new T.BoxGeometry(.055,.5,.055).translate(-.5,.25,0),"#39547f","#9bbde2",0,.5),
  paint(new T.BoxGeometry(.055,.5,.055).translate(.5,.25,0),"#39547f","#9bbde2",0,.5),
  paint(new T.BoxGeometry(1.02,.04,.065).translate(0,.49,0),"#3c5a86","#a6c9ec",.46,.52),
  paint(new T.BoxGeometry(1.0,.03,.05).translate(0,.065,0),"#35507a","#7fa2cc",.04,.08)])}
function railGlassGeo(){return paint(new T.BoxGeometry(.94,.37,.026).translate(0,.28,0),"#63add2","#c9f1ff",.08,.47)}

/* ---------- 먼 배경 정거장 실루엣 (안개에 잠긴 돔·탑·안테나) ---------- */
function skylineRow(R,x0,x1,z,o){
  const parts=[],bc=[],wins=[];const hz=o.hz,mist=o.mist;
  const put=(g,lo,hi,top)=>{parts.push(farTag(paint(g,lo,hi,0,top),hz,mist,top))};
  const dome=(x,r,hm)=>{const g=new T.SphereGeometry(1,10,4,0,6.2832,0,1.571);g.scale(r,r*hm,r*.62);g.translate(x,0,z);g.computeVertexNormals();put(g,o.lo,o.hi,r*hm)};
  const drum=(x,w,h)=>{const g=new T.CylinderGeometry(w*.42,w*.5,h,8,1,true);g.scale(1,1,.62);g.translate(x,h/2,z);g.computeVertexNormals();put(g,o.lo,o.hi,h);return h};
  const capTower=(x,w,h,ch)=>{const g=new T.CylinderGeometry(w*.4,w*.5,h,8,1,true);g.scale(1,1,.62);g.translate(x,h/2,z);g.computeVertexNormals();put(g,o.lo,o.hi,h);
    const d=new T.SphereGeometry(w*.44,10,5);d.scale(1,.72,.62);d.translate(x,h,z);d.computeVertexNormals();put(d,o.lo,o.hi,h+w*.32);return h};
  const mast=(x,h,wd)=>{const g=new T.CylinderGeometry(wd*.35,wd,h,6,1,true);g.translate(x,h/2,z);g.computeVertexNormals();put(g,o.lo,o.hi,h);bc.push([x,h+.25,z,o.beacon]);};
  const bridge=(x,y,len)=>{const g=new T.BoxGeometry(len,.4,.8);g.translate(x,y,z);put(g,o.lo,o.hi,y+.4)};
  const lit=(x,base,h,w,n)=>{/* 탑 앞면에 작은 창 불빛 몇 개 */
    for(let k=0;k<n;k++){const wx=x+(R()-.5)*w*.5,wy=base+h*(.22+R()*.58);wins.push([wx,wy,z+w*.34,R()<.72?"#ffd486":"#8ff2ff"])}};
  for(let x=x0+R()*o.step;x<x1;x+=o.step*(.72+R()*.56)){
    const k=R(),w=o.w0+R()*(o.w1-o.w0),h=o.h0+R()*(o.h1-o.h0);
    if(k<.30){dome(x,w*.62,.8+R()*.25);const h2=drum(x-w*.85,w*.42,h*.55+R()*h*.25);if(h2>5)lit(x-w*.85,0,h2,w*.42,2);if(R()<.75)mast(x+w*1.08,h*.72+R()*h*.38,Math.max(.15,w*.042));if(R()<.6)dome(x+w*1.52,w*.3,.9)}
    else if(k<.66){const hh=capTower(x,w,h);lit(x,0,hh,w,2+Math.floor(R()*3));const h2=drum(x-w*.9,w*.4,h*.45);if(R()<.75)dome(x+w*.95,w*.5,.75+R()*.2);if(R()<.6)mast(x-w*1.35,h*.8+R()*h*.32,Math.max(.14,w*.038))}
    else{dome(x,w*.58,.86);dome(x+w*.95,w*.36,.9);mast(x-w*.72,h*.62+R()*h*.34,Math.max(.14,w*.038));if(R()<.55)bridge(x+w*.2,h*.32,w*2.2);if(R()<.6)drum(x+w*1.7,w*.3,h*.4)}
  }
  const geo=merge(parts,FK);
  /* 실루엣 전체를 낮춰(desc) 밑동이 하늘 위가 아니라 데크 수평선의 안개 띠에 잠기게 한다 */
  if(o.desc){geo.translate(0,-o.desc,0);bc.forEach(b=>b[1]-=o.desc);wins.forEach(w=>w[1]-=o.desc)}
  return {geo,beacons:bc,wins};
}

/* ---------- 뒤 풍경 만들기 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(4217),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,motes:null,moteV:null};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="w42look";m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 깊은 남보라~청록 우주 + 별 두 겹 + 성운 + 흐르는 유성우(별똥별) 꼬리 (한 메시·한 셰이더) */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uGlo:{value:lin(PAL.skyGlo)},uNebA:{value:lin(PAL.nebA)},uNebB:{value:lin(PAL.nebB)},uNebC:{value:lin(PAL.nebC)},uHaze:{value:HZC},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(120,24,14),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uGlo;uniform vec3 uNebA;uniform vec3 uNebB;uniform vec3 uNebC;uniform vec3 uHaze;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uLow,uMid,smoothstep(-0.24,0.0,y));k=mix(k,uTop,smoothstep(0.04,0.23,y));
/* 은하수 성운 띠: 대각선으로 흐르는 청록·남보라 구름 */
float band=exp(-pow((y-0.05+d.x*0.32)*7.2,2.0));
float n=0.5+0.5*sin(d.x*5.5+d.z*3.6+sin(y*4.5)*2.0);
float n2=0.5+0.5*sin(d.x*11.0-d.y*7.0+d.z*6.0+1.7);
float n3=0.5+0.5*sin(d.x*2.6+d.y*3.1+d.z*1.9+0.4);
float cl=smoothstep(0.40,0.95,n*0.45+n2*0.3+n3*0.25)*band;
vec3 nc=mix(uNebA,uNebB,smoothstep(-0.75,0.75,d.x+0.3*sin(y*3.0)));
nc=mix(nc,uNebC,smoothstep(0.35,0.9,y*0.6+0.4*sin(d.x*3.0)));
k+=nc*cl*0.40;
k+=uGlo*(band*band*0.03+smoothstep(0.04,-0.30,y)*0.02);
k+=uHaze*exp(-pow((y+0.02)*7.0,2.0))*0.09;
/* 별 두 겹(반짝임) */
vec3 g=d*95.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.16,0.0,dd)*step(0.45,rn);
float tw=0.72+0.28*sin(uT*1.7+rn*43.0);
k+=mix(vec3(0.78,0.9,1.0),vec3(1.0,0.94,0.82),h21(c.xy))*st*tw*(0.55+rn*0.75);
vec3 g2=d*36.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float d2=length(f2-o2);float s2=smoothstep(0.09,0.0,d2)*step(0.65,r2);
float tw2=0.8+0.2*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.8,0.92,1.0),vec3(1.0,0.93,0.8),h21(c2.xy))*s2*tw2*1.25;
/* 흐르는 별똥별(유성우): 화면 앞쪽 하늘을 대각선으로 지나가는 꼬리 여섯 */
vec2 q=d.xy/max(0.22,-d.z);
float ca=0.836,sa=0.548;vec2 uu=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);
vec3 mc2=vec3(0.0);
for(int i=0;i<8;i++){float fi=float(i);
  float r=h21(vec2(fi*3.1+1.3,fi*1.7+2.1));float sp=0.6+0.5*h21(vec2(fi+7.0,3.2));
  float ph=fract(uT*sp*0.05+r);float head=mix(-0.42,0.52,ph);
  float v0=mix(-0.30,0.10,h21(vec2(fi*5.3+0.7,9.1)));float len=0.11+0.14*h21(vec2(fi+3.0,5.0));
  float du=head-uu.x;float dv=uu.y-v0;float fade=smoothstep(0.0,0.08,ph)*smoothstep(1.0,0.94,ph);
  float wd=0.0032+0.0022*h21(vec2(fi+2.0,8.0));
  float tail=step(0.0,du)*step(du,len)*exp(-du*4.4/len)*exp(-pow(dv/(wd*(1.0+du*5.0)),2.0));
  float hd=exp(-pow(du/(wd*2.4),2.0)-pow(dv/(wd*1.9),2.0));
  mc2+=(vec3(0.55,0.86,1.0)*tail*0.7+vec3(1.0,0.95,0.86)*hd*0.6)*fade;
}
k+=mc2;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="w42look";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 지구 원경: 파스텔 바다·육지·구름·대기 림 (한 메시 셰이더, 구름은 uT 로 천천히 돈다) */
  const earthU={uSun:{value:new T.Vector3(...SUN).normalize()},uT:{value:0},uO1:{value:lin("#1f5cc0")},uO2:{value:lin("#5aa8e8")},uL1:{value:lin("#4fb48e")},uL2:{value:lin("#c9e8a4")},uC:{value:lin("#f4fdff")},uA:{value:lin("#7fd8ff")},uNight:{value:lin("#131c56")}};
  const earth=new T.Mesh(new T.SphereGeometry(4.4,22,12),new T.ShaderMaterial({uniforms:earthU,
    vertexShader:"varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform vec3 uSun;uniform vec3 uO1;uniform vec3 uO2;uniform vec3 uL1;uniform vec3 uL2;uniform vec3 uC;uniform vec3 uA;uniform vec3 uNight;uniform float uT;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN);float y=n.y;
vec3 col=mix(uO1,uO2,smoothstep(-0.5,0.7,y+0.2*sin(n.x*3.0+uT*0.2)));
float cn=sin(n.x*3.4+uT*0.08)+sin(n.y*4.6+1.3+uT*0.05)+sin(n.z*3.2+2.1)+0.5*sin(n.x*7.0+n.z*6.0+uT*0.12);
float land=smoothstep(0.55,0.95,cn*0.32+0.52);
vec3 lc=mix(uL1,uL2,smoothstep(-0.2,0.8,sin(n.x*5.0+n.z*4.0)+0.4*sin(n.y*6.0)));
col=mix(col,lc,land);
float cl=sin(n.x*6.5+uT*0.16+sin(n.y*3.0)*1.5)+sin(n.y*7.0+uT*0.1)+sin(n.z*5.5+1.0+uT*0.13);
float cloud=smoothstep(0.95,1.42,cl)*0.78;
col=mix(col,uC,cloud);
float lit=smoothstep(-0.45,0.65,dot(n,uSun));
col*=mix(0.18,1.0,lit);col+=uNight*(1.0-lit)*0.35;
vec3 vd=normalize(cameraPosition-vW);
float rim=pow(1.0-clamp(dot(n,vd),0.0,1.0),2.6);
col+=uA*rim*(0.35+0.65*lit);
gl_FragColor=vec4(col,1.0);
#include <encodings_fragment>
}`}));
  earth.name="w42look";earth.position.set(-6,12.8,-84);earth.rotation.z=.34;earth.frustumCulled=false;W3.group.add(earth);addLayer(earth,.975,12.8,.5);S.earthU=earthU;

  /* 먼 작은 청록 행성 (고리 없음): 오른쪽 위에 은은하게 */
  const farPU={uSun:{value:new T.Vector3(...SUN).normalize()},uT:{value:0},uA:{value:lin("#657fc4")},uB:{value:lin("#9fd6d8")},uRim:{value:lin("#c6ecff")},uShade:{value:lin("#1a2354")}};
  const farP=new T.Mesh(new T.SphereGeometry(3.3,16,9),new T.ShaderMaterial({uniforms:farPU,
    vertexShader:"varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform vec3 uSun;uniform vec3 uA;uniform vec3 uB;uniform vec3 uRim;uniform vec3 uShade;uniform float uT;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN);float b=0.5+0.5*sin(n.y*9.0+0.7*sin(n.x*3.0+uT*0.04)+0.4*sin(n.z*4.0));
vec3 c=mix(uA,uB,b*0.8+0.2);float lit=smoothstep(-0.25,0.9,dot(n,uSun));c=mix(c*0.32+uShade,c,lit);
vec3 vd=normalize(cameraPosition-vW);float rim=pow(1.0-clamp(dot(n,vd),0.0,1.0),3.0);c+=uRim*rim*(0.25+0.5*lit);
gl_FragColor=vec4(c,1.0);
#include <encodings_fragment>
}`}));
  farP.name="w42look";farP.position.set(11.5,10.8,-112);farP.rotation.z=-.26;farP.frustumCulled=false;W3.group.add(farP);addLayer(farP,.978,10.8,.3);S.farPU=farPU;

  /* 아래에서 밀려오는 부드러운 안개 띠: 직선 가장자리 없이 위로 스며들며 사라진다 */
  const hazeU={uC:{value:lin("#3a78a8")},uD:{value:lin("#1e4d7c")},uT:{value:0}};
  const haze=new T.Mesh(new T.PlaneGeometry(L.W+300,46,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:hazeU,
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uC;uniform vec3 uD;uniform float uT;varying vec2 vU;
void main(){float y=vU.y+0.018*sin(vU.x*47.0+uT*0.22)+0.009*sin(vU.x*103.0+1.3-uT*0.16);
/* 위아래로 모두 부드럽게 사라지는 안개 띠(가우시안): 직선 가장자리가 없다. 정거장 밑동을 앞에서 덮어 잠근다 */
float a=0.88*exp(-pow((y-0.47)/0.062,2.0));
float br=0.88+0.12*sin(vU.x*23.0+y*9.0+uT*0.2);
vec3 c=mix(uD,uC,clamp((y-0.42)*7.0,0.0,1.0))*br;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}));
  haze.material.fog=false;haze.name="w42look";haze.position.set(L.W/2-150,-4.4,-54);haze.renderOrder=-8;haze.frustumCulled=false;W3.group.add(haze);addLayer(haze,1.0,-4.4,.38);S.hazeU=hazeU;S.haze=haze;

  /* 먼 정거장 구조물 실루엣 두 줄: 돔·원통 탑·안테나 돛대가 안개 밑동에서 솟는다 */
  /* 실루엣 두 줄은 화면 위(지구·행성 바로 아래)가 아니라 데크 수평선의 안개 바다에 밑동이 잠기게 낮춘다(desc).
     uLo=밑동이 알파 0으로 완전히 녹는 높이, uHi=또렷해지는 높이 (둘 다 월드 Y) */
  const farA=farMat(-13.0,-6.4),farB=farMat(-9.5,-4.2);S.farMat=farA;S.farMatB=farB;
  const rowA=skylineRow(R,-46,L.W+50,-92,{lo:"#12284f",hi:"#35598a",hz:.42,mist:.96,step:24,w0:8,w1:15,h0:8,h1:15,beacon:"#8ff2ff",desc:13.0});
  const rowB=skylineRow(R,-40,L.W+46,-66,{lo:"#0b1d42",hi:"#254877",hz:.28,mist:.93,step:19,w0:4.5,w1:9,h0:4.2,h1:9,beacon:"#ffd486",desc:9.5});
  const mkDot=(grp,list,size,op)=>{if(!list.length)return null;const a=new Float32Array(list.length*3),c=new Float32Array(list.length*3);
    list.forEach((b,k)=>{a[k*3]=b[0];a[k*3+1]=b[1];a[k*3+2]=b[2];const col=lin(b[3]);c[k*3]=col.r;c[k*3+1]=col.g;c[k*3+2]=col.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(a,3));g.setAttribute("color",new T.BufferAttribute(c,3));
    const pm=new T.PointsMaterial({map:glowTex(),size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const pts=new T.Points(g,pm);pts.name="w42look";pts.frustumCulled=false;grp.add(pts);return pts};
  [rowA,rowB].forEach((row,i)=>{const grp=new T.Group();grp.name="w42look";const rm=new T.Mesh(row.geo,i?farB:farA);rm.renderOrder=i?-14:-16;rm.frustumCulled=false;grp.add(rm);W3.group.add(grp);addLayer(grp,i?0.955:0.93,0,i?.42:.36);
    /* 탑 꼭대기 등불과 창 불빛 (은은한 점) */
    const bcP=mkDot(grp,row.beacons,i?2.2:2.6,.72);if(bcP)(S.beacons=S.beacons||[]).push(bcP);
    const wnP=mkDot(grp,row.wins,i?1.0:1.15,.5);if(wnP)(S.wins=S.wins||[]).push(wnP)});
}

/* ---------- 데크·발판·소품·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(4203),low=A.GQ&&A.GQ.level==="low";
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 데크 본체(둥근 금속 타일) · 보급 상자 블록 · 움직이는 발판 */
  const wall=panelMat({a:V("#5570a2"),b:V("#43598c"),c:V("#6887ba"),d:V("#a9c6ea"),gap:V("#0e1736"),w:.5,h:.5,rd:.13},"wall");
  const brick=panelMat({a:V("#6a8dbd"),b:V("#5172a2"),c:V("#86abda"),d:V("#ffd486"),gap:V("#121d44"),w:.5,h:.3333,rd:.12},"brick");
  const mover=panelMat({a:V("#6f93c4"),b:V("#5578aa"),c:V("#8db3e0"),d:V("#9ff4ff"),gap:V("#121d44"),w:.5,h:.36,rd:.12},"mover");
  const oldBrick=W3.brickMat,oldMover=(W3.th&&W3.th.moverMat)?W3.th.moverMat():null;
  W3.group.traverse(o=>{
    if(o.isInstancedMesh&&o.geometry===M.box&&o.name!=="w42look"){o.material=wall;return}
    if(o.isMesh&&o.geometry===M.box&&o.material===oldBrick){o.material=brick;return}
    if(o.isMesh&&oldMover&&o.material===oldMover){o.material=mover;return}
  });
  for(const k in W3.tiles){const t=W3.tiles[k];if(t.material===oldBrick)t.material=brick}
  W3.brickMat=brick;
  /* 지금 없는 다른 모듈의 재질·발판(두께 등)은 건드리지 않는다 */

  /* 데크 윗면: 둥근 금속 판 + 시안/앰버 안전선 (불 켜진 판: v=0 시안, 1 앰버, 2 섞임) */
  const caps=[[],[],[]],cR=rand(77);
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&(L.t[(y+1)*L.W+x]===A.TS))){const above=L.t[Math.min(L.H-1,y+1)];if(above===2||above===3)continue;caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.95+cR()*.1})}
  S.capM=new T.MeshLambertMaterial({vertexColors:true});
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.6,W:400})});

  /* 데크 기둥별 꼭대기와 소품·난간 자리 */
  const cols=[];for(let x=0;x<L.W;x++){let ty=-1;for(let y=L.H-1;y>=0;y--){const v=L.t[y*L.W+x];if(v===A.TS||v===2||v===3){ty=y;break}}if(ty>=0&&L.t[ty*L.W+x]===A.TS)cols.push([x,ty+1]);}
  const deckY=x=>{for(const c of cols)if(c[0]===x)return c[1];return null};
  const cpX=(L.cps&&L.cps[0])?L.cps[0].x:(L.cp?L.cp.x:76.5),goalX=L.goal?L.goal.x:194.5;

  /* 유리 난간: 데크 뒤 가장자리에 반투명 판 + 금속 기둥 (본 데크 높이 y=2 인 곳만) */
  const rail=[];for(const [x,ty] of cols)if(ty===2)rail.push({x:x+.5,y:2.02,z:-.79,s:1,a:0});
  S.railM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35,envMapIntensity:.65});
  S.glassM=new T.MeshStandardMaterial({vertexColors:true,roughness:.07,metalness:0,transparent:true,opacity:.3,emissive:lin("#3f9fc8"),emissiveIntensity:.32,envMapIntensity:.9,depthWrite:false,side:T.DoubleSide});
  field(railFrameGeo(),S.railM,rail,{r:1.4,W:80,recv:false});
  field(railGlassGeo(),S.glassM,rail,{r:1.4,W:80,recv:false});

  /* 소품 배치: 데크 위(y=2)에 일정 간격으로 관측 돔·레이더·신호등·보급 상자 */
  const domes=[],radars=[],lampsC=[],lampsA=[],crates=[],shadows=[],glowC=[],glowA=[],poolC=[],poolA=[];
  const cCyan=lin("#9ff4ff"),cWarm=lin("#ffd486");
  const addShadow=(x,y,z,s)=>shadows.push({x,y,z,s,a:0,k:1});
  const propY=2.072;
  /* 데크 구간(연속된 y=2 열) 찾기 */
  const runs=[];{let st=-1;for(let x=0;x<=L.W;x++){const ok=x<L.W&&deckY(x)===2;if(ok&&st<0)st=x;if(!ok&&st>=0){runs.push([st,x-1]);st=-1}}}
  const types=["dome","lampC","crate","radar","lampA","dome","crate","radar","lampC","crate","radar","lampA"];
  let ti=0;
  runs.forEach(([a,b])=>{let x=a+2+Math.floor(R()*2.2);const end=b-1;
    while(x<end){
      const nearCp=Math.abs(x-cpX)<2.2,nearGoal=Math.abs(x-goalX)<2.6,nearStart=x<7.2;
      if(nearCp||nearGoal||nearStart){x+=1.2;continue}
      const ty=types[ti%types.length];
      const px=x+.5+ (R()-.5)*.2;
      if(ty==="dome"){domes.push({x:px,y:propY,z:-.5,s:.94+R()*.14,a:(R()-.5)*.12});addShadow(px,2.088,-.5,1.05);glowC.push([px,2.072+.37,-.5+.42,cCyan]);x+=3.4+R()*1.2}
      else if(ty==="radar"){radars.push({x:px,y:propY,z:-.52,s:.95+R()*.12,a:(R()-.5)*.3});addShadow(px,2.088,-.52,.8);glowA.push([px,2.072+.86,-.52,cWarm]);x+=2.6+R()*1.0}
      else if(ty==="lampC"){lampsC.push({x:px,y:propY,z:-.54,s:.98+R()*.1,a:0});addShadow(px,2.088,-.54,.55);glowC.push([px,2.072+.88,-.54,cCyan]);poolC.push({x:px,y:2.094,z:-.42,s:1.15,a:0,k:1});x+=2.4+R()*.9}
      else if(ty==="lampA"){lampsA.push({x:px,y:propY,z:-.54,s:.98+R()*.1,a:0});addShadow(px,2.088,-.54,.55);glowA.push([px,2.072+.88,-.54,cWarm]);poolA.push({x:px,y:2.094,z:-.42,s:1.15,a:0,k:1});x+=2.4+R()*.9}
      else{crates.push({x:px,y:propY,z:-.5,s:.95+R()*.12,a:(R()-.5)*.18});addShadow(px,2.088,-.5,.95);x+=2.2+R()*.8}
      ti++;
    }});
  const metalM=new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.3,envMapIntensity:.6});
  S.metalM=metalM;
  field(domeGeo(),metalM,domes,{r:2.2,W:80,cast:true,recv:false});
  field(radarGeo(),metalM,radars,{r:1.8,W:80,cast:true,recv:false});
  field(lampGeo(false),metalM,lampsC,{r:1.6,W:80,cast:true,recv:false});
  field(lampGeo(true),metalM,lampsA,{r:1.6,W:80,cast:true,recv:false});
  field(crateGeo(),metalM,crates,{r:1.8,W:80,cast:true,recv:false});

  /* 접지 그림자: 소품 발밑에 부드러운 그림자 판을 깔아 데크에 단단히 앉아 보이게 */
  {const shC=document.createElement("canvas");shC.width=shC.height=64;const sg=shC.getContext("2d"),sq=sg.createRadialGradient(32,32,2,32,32,32);
    sq.addColorStop(0,"rgba(6,10,34,.92)");sq.addColorStop(.45,"rgba(6,10,34,.6)");sq.addColorStop(1,"rgba(6,10,34,0)");
    sg.fillStyle=sq;sg.fillRect(0,0,64,64);const shT=new T.CanvasTexture(shC);A.keepTex(shT);
    const shM=new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,recv:false,W:400})}

  /* 빛망울(점) + 신호등 불빛 풀 + 떠다니는 별가루 */
  const gt=glowTex();S.glowT=gt;
  const mkPts=(list,size,op)=>{if(!list.length)return null;const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=p[3].r;col[i*3+1]=p[3].g;col[i*3+2]=p[3].b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const p=new T.Points(g,m);p.name="w42look";p.frustumCulled=false;S.group.add(p);return p};
  S.glowC=mkPts(glowC,1.5,.8);S.glowA=mkPts(glowA,1.6,.82);
  S.poolCM=new T.MeshBasicMaterial({map:gt,color:lin("#69e4ff"),transparent:true,opacity:.12,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  S.poolAM=new T.MeshBasicMaterial({map:gt,color:lin("#ffbf6a"),transparent:true,opacity:.12,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const poolG=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  field(poolG,S.poolCM,poolC,{r:1.5,recv:false,W:400});field(poolG,S.poolAM,poolA,{r:1.5,recv:false,W:400});

  const nM=low?60:130,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM);
  for(let i=0;i<nM;i++){mp[i*3]=-12+R()*(L.W+24);mp[i*3+1]=2.2+R()*12;mp[i*3+2]=-1.4-R()*7;const b=.6+R()*.4;mc[i*3]=b*(.65+R()*.25);mc[i*3+1]=b*(.85+R()*.2);mc[i*3+2]=b;mv[i]=.0016+R()*.003}
  const mg2=new T.BufferGeometry;mg2.setAttribute("position",new T.BufferAttribute(mp,3));mg2.setAttribute("color",new T.BufferAttribute(mc,3));
  S.motes=new T.Points(mg2,new T.PointsMaterial({map:gt,size:.32,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.motes.name="w42look";S.motes.frustumCulled=false;S.group.add(S.motes);S.moteV=mv;

  /* 기존 점등 줄이 있으면 은은하게 줄이고, 하늘 돔·계절 베일은 끈다 */
  W3.lightSpots.forEach(s=>{s.i*=.32});
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#06102a");A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#dfe9ff"));LT.moon.intensity=.98;LT.hemi.color.copy(lin("#9ccbea"));LT.hemi.groundColor.copy(lin("#3a3f66"));LT.hemi.intensity=.40;LT.amb.color.copy(lin("#7580c4"));LT.amb.intensity=.16;
  LT.key.color.copy(lin("#ffe4b8"));LT.key.intensity=.42;LT.rim.color.copy(lin("#8feaff"));LT.rim.intensity=1.32;A.renderer.toneMappingExposure=.95}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·성운·지구·유성 꼬리·별가루를 흐르게 한다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  if(S.earthU)S.earthU.uT.value=t;if(S.farPU)S.farPU.uT.value=t;if(S.hazeU)S.hazeU.uT.value=t;
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;for(let i=0;i<n;i++){a[i*3+1]+=v[i];a[i*3]+=Math.sin(t*.6+i)*.0015;if(a[i*3+1]>15.2)a[i*3+1]=2.0;if(a[i*3+1]<2.0)a[i*3+1]=15.2}S.motes.geometry.attributes.position.needsUpdate=true}
  if(S.glowC)S.glowC.material.opacity=.72+.14*Math.sin(t*1.9);
  if(S.glowA)S.glowA.material.opacity=.76+.15*Math.sin(t*2.4+1);
  if(S.beacons)S.beacons.forEach((p,i)=>{p.material.opacity=.55+.3*Math.sin(t*(1.4+i*.5)+i)});
  if(S.wins)S.wins.forEach((p,i)=>{p.material.opacity=.5+.16*Math.sin(t*(.9+i*.4)+i*2)});
  if(S.poolCM)S.poolCM.opacity=.11+.025*Math.sin(t*2.1);
  if(S.poolAM)S.poolAM.opacity=.11+.03*Math.sin(t*2.6+1);
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+5;A.scene.fog.far=cam.d+42;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[.96,1.0,1.06],sat:1.14,con:1.06,vig:.26,bl:.5,th:.9,lift:[.0,.006,.022]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 정거장 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api}

window.JUMPLOOK_W42=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W42=make(A);
  return {
    on:d=>isStation(d)?W42.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isStation(d))W42.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isStation(d)){try{m1.after&&m1.after(d)}catch(e){}W42.after(d)}else{W42.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();W42.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W42.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W42.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W42.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W42.mood&&W42.mood(k)},
    state:()=>W42.state()||(m1.state?m1.state():null)};
};
})();
