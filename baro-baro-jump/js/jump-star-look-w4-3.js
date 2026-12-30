/* 지금 바로 점프 — 달 월드 '달 뒷면 광산'(테마 space, 소스 정의 id 4-3 / 월드 재정렬 뒤 표시 5-3, uid space-3) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 4-1(고요한 달, jump-star-look-w4.js)의 달 그림체 문법을 이어받아 '어두운 달 뒷면의 코지 광산'으로 새로 만든다.
   - 숲·버섯·이끼는 넣지 않는다. 하늘에 달·행성 같은 둥근 천체도 띄우지 않는다(별·은하수 성운만).
   - 현무암 달돌 블록 + 반짝이는 별광석 맥, 라벤더-슬레이트 달 산맥/분화구 능선, 광산 랜턴·광석 수레·나무 지지대·수정 군락.
   - 모든 소품은 발밑에 접지 그림자를 깔아 땅에 놓여 보이게 한다. 그림 파일은 없다(모양·셰이더·작은 캔버스 100% 절차 자산). */
window.JUMPLOOK_W4_3=function(A){
"use strict";
const T=window.THREE;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 달(space) 월드 셋째 스테이지. 소스에서는 id 4-3 '달 뒷면 광산'이지만, 게임이 월드를 재정렬해 실행 중에는 5-3(space-3)이 된다.
   재정렬 뒤 '4-3'은 그림책 나라 스테이지이므로 id 문자열만으로는 고르지 않는다 */
const isMine=def=>!!def&&def.theme==="space"&&def.wk==="space"&&def.n595===3;
const on=def=>ON&&isMine(def);
/* 달빛: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-14,9.3,7];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#06051c",skyMid:"#120d3e",skyLow:"#2c2772",skyGlo:"#8a7cf0",nebA:"#6a3ec8",nebB:"#2a6fc6",haze:"#6f77bc",hazeCool:"#474e94",lit:"#f2ecff",shade:"#23265e"};
const HZC=lin(PAL.haze);
let S=null,blob0=null;
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 모양 만들기 (1-1 새 그림체의 merge/paint/ball/field 문법) ---------- */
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
/* 같은 모양을 60칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R2=0;ps.forEach(p=>R2=Math.max(R2,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(R2+(o.r||1)));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="moonlook";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}
function glowTex(){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return t}

/* ---------- 재질: 현무암 달돌 + 반짝이는 별광석 맥(둥근 조각 셰이더) ---------- */
function stoneMat(o,key){const m=A.std({color:16777215,roughness:.93,envMapIntensity:.2,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uOre={value:o.ore};sh.uniforms.uOre2={value:o.ore2};sh.uniforms.uT={value:0};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uOre;uniform vec3 uOre2;uniform float uT;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.86+0.34*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.022;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.115);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.035,-0.045),hs,0.115)-lbox(lp-vec2(0.035,-0.045),hs,0.115);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.76,lh(id+7.0))*0.75);st*=0.88+0.24*lh(id+13.0);
/* 별광석 맥: 블록마다 가끔 대각선으로 뻗은 반짝이는 광석 줄기와 작은 광점 */
float rv=lh(id*1.37+9.0);float vn=step(0.74,rv);
float ld=abs(lp.x*(rv>0.85?0.82:0.58)+lp.y*0.74+(lh(id+4.0)-0.5)*0.18);
float vw=0.026+0.018*lh(id+8.0);float seam=(1.0-smoothstep(vw*0.45,vw,ld))*vn*ins;
float tw=0.74+0.26*sin(uT*2.3+rv*57.0);
float nug=step(0.94,lh(floor(lp*24.0)+id*7.0))*ins;
st=mix(st,uOre,clamp(seam*tw*0.78,0.0,1.0));st=mix(st,uOre2,clamp(nug*(0.55+0.35*sin(uT*3.1+id.x*9.0)),0.0,1.0));
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"moonore_"+(key||"a");return m}
/* 먼 달 능선: 빛을 받지 않고 달빛 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.10);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
/* 지평선 아래 낮은 부분은 들판 안개와 같은 빛으로 완전히 녹여, 앞 들판 가장자리가 능선을 자르는 선이 보이지 않게 */
h=max(h,1.0-smoothstep(2.2,3.6,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* 잔디 대신 달먼지 덮개 한 칸: 앞 모서리가 둥글고, 아래로 부드럽게 흘러내린다 */
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.078],[2,1,.095],[1,3,.06]][v];return .045+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.035*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin("#8a92c6"),back=lin("#5d63a0"),lip=lin("#c6ceff"),low=lin("#3a407c");
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* 달 뒷면 수정 군락(자수정빛): 꺾인 육각 기둥 몇 개를 한 덩어리로 */
function crystalGeo(){
  const sh=(x,z,tilt,spin,h,w)=>{const g=new T.ConeGeometry(w,h,6,1);g.translate(0,h*.5,0);g.rotateZ(tilt);g.rotateY(spin);g.translate(x,0,z);return paint(g,"#7b68ff","#f0e6ff",0,h*.95)};
  return merge([sh(0,0,.05,0,1.4,.18),sh(.27,.08,.35,.7,.96,.135),sh(-.25,-.05,-.4,1.9,.82,.125),sh(.06,-.21,.12,2.8,.58,.095)]);
}
/* 현무암 바위: 납작한 둥근 덩이 몇 개 */
function rockGeo(){return merge([paint(ball(.5,0,.28,0,1,.72),"#3a3e6e","#8e98d4",0,.9),paint(ball(.3,.5,.17,.12,1,.78),"#42467a","#98a2dc",0,.6),paint(ball(.24,-.42,.12,-.08,1,.8),"#363a68","#8a94d0",0,.5)])}
/* 별광석 맥 조각: 바닥에 박힌 작은 반짝이 결정 */
function chipGeo(){return merge([paint(new T.OctahedronGeometry(.085,0).scale(1,.75,1).translate(0,.055,0),"#7fd4ff","#eaf8ff",0,.12)]);}
/* 광산 랜턴 틀: 돌 받침·쇠 기둥·팔·등걸이(속은 따로 발광 재질) */
function lanternGeo(){return merge([
  paint(new T.CylinderGeometry(.17,.22,.1,10).translate(0,.05,0),"#4a4e80","#7a80b6",0,.1),
  paint(new T.CylinderGeometry(.034,.05,.98,8).translate(0,.59,0),"#3d4068","#7a80b0",0,.98),
  paint(box(.4,.04,.04,.15,1.08,0),"#3d4068","#7a80b0",1.04,1.12),
  paint(new T.CylinderGeometry(.012,.012,.1,6).translate(.29,.995,0),"#4a4d74","#8a90bc",.94,1.04),
  paint(box(.19,.035,.19,.29,.925,0),"#3a3d64","#747aa8",.9,.95),
  paint(box(.17,.035,.17,.29,.735,0),"#3a3d64","#747aa8",.71,.76),
  paint(box(.022,.2,.022,.385,.83,.078),"#3f4268","#7c82b0",.73,.93),paint(box(.022,.2,.022,.195,.83,.078),"#3f4268","#7c82b0",.73,.93),
  paint(box(.022,.2,.022,.385,.83,-.078),"#3f4268","#7c82b0",.73,.93),paint(box(.022,.2,.022,.195,.83,-.078),"#3f4268","#7c82b0",.73,.93)
])}
function lanternCoreGeo(){return merge([paint(new T.BoxGeometry(.125,.175,.125).translate(.29,.83,0),"#ffe3a4","#fff6dc",.74,.92)])}
/* 광석 수레: 나무 몸통·쇠 테두리·바퀴 넷·수정 광석 더미 */
function cartGeo(){const p=[];
  p.push(paint(box(1.05,.46,.5,0,.56,0),"#5e4130","#8a6448",.33,.79));
  p.push(paint(box(.1,.5,.56,0,.56,0),"#4a3528","#6e5140",.3,.82));
  p.push(paint(box(1.13,.055,.56,0,.805,0),"#3e426a","#8a8fba",.78,.83));
  p.push(paint(box(1.05,.055,.52,0,.315,0),"#3a3d62","#8085b0",.29,.34));
  [.35,-.35].forEach(x=>[-.29,.29].forEach(z=>{const w=new T.CylinderGeometry(.17,.17,.07,12).rotateX(Math.PI/2).translate(x,.17,z);p.push(paint(w,"#34375c","#8f94c0",0,.34));
    p.push(paint(new T.CylinderGeometry(.062,.062,.085,8).rotateX(Math.PI/2).translate(x,.17,z),"#6a6e94","#b8bce0",.12,.22))}));
  [[-.24,.78,.05,.17], [.02,.86,-.08,.19], [.26,.8,.06,.15], [-.02,.73,.12,.12], [.2,.74,-.14,.12]].forEach(([x,y,z,s])=>{p.push(paint(ball(s,x,y+.22,z,0,.85),"#8a72ff","#efe4ff",.84,1.06))});
  return merge(p)}
/* 광산 나무 지지대: 두 기둥·윗들보·대각 버팀목·쇠 끈·가운데 매단 등불 */
function frameGeo(){const p=[];
  [-.74,.74].forEach(x=>{p.push(paint(box(.16,2.35,.16,x,1.175,0),"#5a3f30","#86624a",0,2.35));p.push(paint(box(.21,.12,.21,x,.06,0),"#3c3f66","#777cae",0,.12))});
  p.push(paint(box(1.98,.18,.19,0,2.3,0),"#5f4433","#8d6a4e",2.2,2.4));
  p.push(paint(box(1.7,.12,.14,0,2.06,0),"#523a2c","#7c5c44",2.0,2.12));
  [-1,1].forEach(s=>{const b=new T.BoxGeometry(.1,.72,.1).rotateZ(s*.62).translate(s*.56,1.78,0);p.push(paint(b,"#543c2e","#7e5e46",1.4,2.1))});
  [-.74,.74].forEach(x=>{p.push(paint(box(.22,.06,.22,x,2.41,0),"#3e426a","#878cba",2.38,2.44));p.push(paint(box(.2,.06,.2,x,1.05,0),"#3e426a","#878cba",1.02,1.08))});
  p.push(paint(new T.CylinderGeometry(.012,.012,.22,6).translate(0,1.92,0),"#4a4d74","#8a90bc",1.8,2.04));
  p.push(paint(box(.16,.14,.16,0,1.72,0),"#3a3d64","#747aa8",1.65,1.79));
  return merge(p)}
function frameCoreGeo(){return merge([paint(new T.BoxGeometry(.1,.13,.1).translate(0,1.72,0),"#ffe3a4","#fff6dc",1.66,1.79)])}

/* ---------- 뒤 풍경 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(4317),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,motes:null,moteV:null,ores:[]};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="moonlook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 깊은 남보라·자수정 밤 + 별 두 겹 + 은하수 성운 (한 메시·한 셰이더). 달·행성은 띄우지 않는다 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uGlo:{value:lin(PAL.skyGlo)},uNebA:{value:lin(PAL.nebA)},uNebB:{value:lin(PAL.nebB)},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uGlo;uniform vec3 uNebA;uniform vec3 uNebB;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uLow,uMid,smoothstep(-0.05,0.34,y));k=mix(k,uTop,smoothstep(0.24,0.85,y));
float band=exp(-pow((d.y*1.1-d.x*0.55+0.22)*2.0,2.0));
float n=0.5+0.5*sin(d.x*6.0+d.z*4.0+sin(y*5.0)*2.0);
float n2=0.5+0.5*sin(d.x*12.0-d.y*8.0+d.z*6.5+1.7);
float cl=smoothstep(0.35,0.9,n*0.62+n2*0.38)*band;
k+=mix(uNebA,uNebB,smoothstep(-0.7,0.7,d.x))*cl*0.8;
k+=uGlo*(band*band*0.11+smoothstep(0.02,-0.25,y)*0.06);
vec3 g=d*95.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.16,0.0,dd)*step(0.42,rn);
float tw=0.72+0.28*sin(uT*1.7+rn*43.0);
k+=mix(vec3(0.82,0.86,1.0),vec3(1.0,0.93,0.86),h21(c.xy))*st*tw*(0.55+rn*0.75);
vec3 g2=d*36.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float d2=length(f2-o2);float s2=smoothstep(0.09,0.0,d2)*step(0.62,r2);
float tw2=0.8+0.2*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.84,0.88,1.0),vec3(1.0,0.92,0.84),h21(c2.xy))*s2*tw2*1.3;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="moonlook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 먼 달 산맥(라벤더-슬레이트) 세 줄 + 멀리 보이는 분화구 테두리 아치 */
  const far=farMat(),peaks=[];
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,20,8,0,6.2832,0,1.58);g.scale(w,h,w*.5);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const rimArc=(x,z,r,lo,hi,hz)=>{const g=new T.TorusGeometry(r,r*.15,5,16,Math.PI);g.scale(1,1,.32);g.translate(x,-1,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,-1,-1+r),hz,.4,2)};
  const makeRow=(z,step,wMin,wMax,hMin,hMax,lo,hi,hz,mist,arcs)=>{const o=[];for(let x=-30+R()*10;x<L.W+30;x+=step*(.7+R()*.6)){const w=wMin+R()*(wMax-wMin),h=hMin+R()*(hMax-hMin);o.push(dome(x,-1,z,w,h,lo,hi,hz,mist,h*.9));if(arcs&&R()<.45)o.push(rimArc(x+(R()-.5)*w*1.6,z+2,Math.min(w*.48,4.5+R()*3),lo,hi,hz*.95))}return o};
  peaks.push(...makeRow(-90,20,12,21,10,19,"#1f2458","#575e9e",.24,.95,false));
  peaks.push(...makeRow(-66,16,9,15,6,11,"#2b3272","#7178b4",.2,.9,true));
  peaks.push(...makeRow(-46,12,6.5,11,3.2,6.2,"#3c437e","#8e96cc",.18,.82,true));
  addLayer(new T.Mesh(merge(peaks,FK),far),.93);
  S.farMat=far;

  /* 달 표면: 어두운 현무암 들판 + 분화구(테두리는 밝게, 안은 푸르게 꺼짐) */
  const craters=[];
  for(let i=0;i<15;i++){const cx=-10+R()*(L.W+20),cz=-2.6-Math.pow(R(),1.3)*10,r=1.4+R()*2.2;craters.push([cx,cz,r,0])}
  for(let i=0;i<7;i++){const cx=-14+R()*(L.W+28),cz=-15-R()*19,r=3.2+R()*4;craters.push([cx,cz,r,1])}
  const craterAt=(x,z)=>{let dip=0,rim=0;for(let i=0;i<craters.length;i++){const c=craters[i],q=Math.hypot((x-c[0])/c[2],(z-c[1])/(c[2]*(c[3]?1.75:1.6)));if(q<1.4){if(q<1)dip+=(c[3]?.85:.4)*(1-q*q);rim+=Math.exp(-Math.pow((q-1)/.15,2))*(c[3]?.3:.26)}}return[dip,rim]};
  const gy=S.gy=(x,z)=>{const d=-z;let h=1.52-.27*smooth(.8,6,d)+smooth(6,26,d)*.32+.10*Math.sin(x*.17+z*.3)+.07*Math.sin(x*.31-z*.21+1);
    /* 먼 가장자리는 완만한 능선으로 물결쳐 수평선이 직선으로 도드라지지 않게 */
    h+=smooth(9,30,d)*(.33*Math.sin(x*.27+.8)+.21*Math.sin(x*.56+2.1)+.10*Math.sin(x*1.07+.4));
    const c=craterAt(x,z);return h-c[0]+Math.min(c[1],.6)};
  const x0=-34,x1=L.W+34,NX=Math.round((x1-x0)/.8),zs=[-.98,-1.5,-2.1,-2.8,-3.6,-4.6,-5.8,-7.2,-9,-11.2,-13.8,-17,-21,-26,-32,-40];
  const pos=[],col=[],ix=[],gBase=lin("#35386c"),gLit=lin("#55588f"),gHi=lin("#9098d2"),gFar=lin("#5862a8"),gDk=lin("#141538"),cT=new T.Color;
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const n=.5+.28*Math.sin(x*.37+z*.6)+.2*Math.sin(x*.15-z*.27+2);cT.copy(gBase).lerp(gLit,clamp(n,0,1));
    const cr=craterAt(x,z);if(cr[1]>0)cT.lerp(gHi,clamp(cr[1]*1.7,0,1)*.5);if(cr[0]>0)cT.lerp(gDk,clamp(cr[0]*1.9,0,0.85));
    cT.lerp(gFar,smooth(18,44,-z)*.5);col.push(cT.r,cT.g,cT.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  S.plainM=new T.MeshLambertMaterial({vertexColors:true});
  const plain=new T.Mesh(mg,S.plainM);plain.receiveShadow=true;plain.name="moonlook";plain.frustumCulled=false;W3.group.add(plain);
  /* 들판 앞 벼랑: 윗변이 들판 앞 가장자리 높이를 그대로 따라가 직선 수평선이 생기지 않게 하고, 아래는 깊은 밤빛으로 */
  {const SN=56,s1=lin("#343c78"),s2=lin("#070a24"),spos=[],scol=[],sidx=[],BOT=-14.5;
    for(let i=0;i<=SN;i++){const x=x0+(x1-x0)*i/SN,top=gy(x,-.98)+.04;
      for(let j=0;j<=6;j++){const v=j/6,y=BOT+(top-BOT)*v;spos.push(x,y,-.985);cT.copy(s2).lerp(s1,Math.pow(v,4));scol.push(cT.r,cT.g,cT.b)}}
    for(let i=0;i<SN;i++)for(let j=0;j<6;j++){const a=i*7+j,b=a+7;sidx.push(a,a+1,b,b,a+1,b+1)}
    const skg=new T.BufferGeometry;skg.setAttribute("position",new T.Float32BufferAttribute(spos,3));skg.setAttribute("color",new T.Float32BufferAttribute(scol,3));skg.setIndex(sidx);
    const skirt=new T.Mesh(skg,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.name="moonlook";skirt.frustumCulled=false;W3.group.add(skirt)}

  /* 광산 소품: 수정 군락·바위·랜턴·광석 수레·나무 지지대 (전부 달/광산 테마) */
  const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
  const cry=[],rocks=[],lants=[],carts=[],frames=[],chips=[],glowA=[],glowB=[];
  const cCyan=lin("#a8e6ff"),cLav=lin("#cfc0ff"),cWarm=lin("#ffe0a0");
  /* 배경 들판 가까운 쪽 */
  for(let i=0;i<(low?12:24);i++){const x=-8+R()*(L.W+16),z=-1.35-R()*4.6,s=.48+R()*.62;cry.push({x,y:gy(x,z)-.05,z,s,a:R()*6.3,k:.9+R()*.15});glowA.push([x,gy(x,z)+s*.95,z,R()<.55?cCyan:cLav]);}
  for(let i=0;i<(low?34:66);i++){const x=-10+R()*(L.W+20),z=-1.3-R()*7.5,s=.22+R()*.58;rocks.push({x,y:gy(x,z)-.03,z,s,a:R()*6.3,k:.86+R()*.22});}
  for(let i=0;i<(low?12:24);i++){const x=-6+R()*(L.W+12),z=-1.2-R()*3.4,s=.82+R()*.28,a=(R()-.5)*.36;const y=gy(x,z)-.02;lants.push({x,y,z,s,a});glowB.push([x+.29*s,y+.83*s,z,cWarm]);}
  /* 중간 들판에도 수정·바위를 듬성듬성 */
  for(let i=0;i<(low?7:12);i++){const x=-6+R()*(L.W+12),z=-8-R()*7,s=.8+R()*.6;cry.push({x,y:gy(x,z)-.05,z,s,a:R()*6.3,k:.9+R()*.15});glowA.push([x,gy(x,z)+s*1.0,z,cCyan]);}
  for(let i=0;i<(low?10:18);i++){const x=-10+R()*(L.W+20),z=-8-R()*8,s=.45+R()*.62;rocks.push({x,y:gy(x,z)-.04-s*.20,z,s,a:R()*6.3,k:.85+R()*.2});}
  /* 광석 수레: 들판 가까운 쪽에 듬성듬성, 바퀴가 땅에 닿아 있게 */
  [14,48,84,118,152,186].forEach(bx=>{const x=bx+(R()-.5)*6,z=-1.75-R()*.7,s=.92+R()*.22;const y=gy(x,z)-.02;carts.push({x,y,z,s,a:(R()-.5)*.22});glowB.push([x,y+.9*s,z,cLav]);});
  /* 나무 지지대: 광산 갱도 문처럼 들판 뒤쪽에 일정 간격으로 */
  for(let x=6;x<L.W-4;x+=15+(R()*7|0)){const z=-2.7-R()*1.6,s=.9+R()*.3;const y=gy(x,z)-.03;frames.push({x,y,z,s,a:(R()-.5)*.18});glowB.push([x,y+1.72*s,z,cWarm]);}
  /* 별광석 조각과 발판 가장자리 소품: 단단한 타일 윗면(뒤쪽 가장자리)에만 */
  for(let x=4;x<L.W-1;x+=7+(R()*4|0)){let ty=-1;for(let y=22;y>=0;y--){if(solid(x,y)&&!solid(x,y+1)){ty=y;break}}if(ty<0)continue;
    const topY=ty+1,px=x+.5+(R()-.5)*.3;
    if(R()<.42){const cs=.24+R()*.2;cry.push({x:px,y:topY+.02,z:-.56,s:cs,a:R()*6.3,k:1});glowA.push([px,topY+.02+cs*.9,-.56,cLav]);}
    else if(R()<.55){const ls=.72+R()*.14;lants.push({x:px,y:topY+.02,z:-.57,s:ls,a:.1});glowB.push([px+.29*ls,topY+.02+.83*ls,-.57,cWarm]);}
    for(let k=0;k<(low?1:2);k++)chips.push({x:px+R()*2.6,y:topY+.055,z:-.5+R()*.75,s:.8+R()*.7,a:R()*6.3,k:1});
  }
  /* 착지/허공 방지: 모든 소품의 y는 들판 표면(gy)이나 타일 윗면에서 계산했다 */
  const cryM=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.06,emissive:lin("#7a52ff"),emissiveIntensity:.55,flatShading:true,envMapIntensity:.5});
  const rockM=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.18,flatShading:true});
  const metalM=new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.38,envMapIntensity:.62,flatShading:true});
  const woodM=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.04,envMapIntensity:.22,flatShading:true});
  const lampM=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0,emissive:lin("#ffbe5c"),emissiveIntensity:1.55,flatShading:true,envMapIntensity:.2});
  const chipM=new T.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.1,emissive:lin("#7fd0ff"),emissiveIntensity:.95,flatShading:true,envMapIntensity:.4});
  S.cryM=cryM;S.rockM=rockM;S.metalM=metalM;S.woodM=woodM;S.lampM=lampM;S.chipM=chipM;
  S.cryGeo=crystalGeo();S.rockGeo=rockGeo();S.lanGeo=lanternGeo();S.lanCoreGeo=lanternCoreGeo();S.cartGeo=cartGeo();S.frameGeo=frameGeo();S.frameCoreGeo=frameCoreGeo();S.chipGeo=chipGeo();
  field(S.cryGeo,cryM,cry,{r:3,recv:false,W:60});
  field(S.rockGeo,rockM,rocks,{r:3,recv:false,W:60});
  field(S.lanGeo,metalM,lants,{r:5,recv:false,cast:true,W:60});
  field(S.lanCoreGeo,lampM,lants,{r:5,recv:false,W:60});
  field(S.cartGeo,woodM,carts,{r:4,recv:false,cast:true,W:60});
  field(S.frameGeo,woodM,frames,{r:5,recv:false,cast:true,W:60});
  field(S.frameCoreGeo,lampM,frames,{r:5,recv:false,W:60});
  field(S.chipGeo,chipM,chips,{r:3,recv:false,W:60});
  /* 접지 그림자: 수정·바위·랜턴·수레·지지대 발밑에 부드러운 그림자 링을 깔아 땅에 단단히 꽂혀 보이게 */
  {const shC=document.createElement("canvas");shC.width=shC.height=64;const sg=shC.getContext("2d"),sq=sg.createRadialGradient(32,32,2,32,32,32);
    sq.addColorStop(0,"rgba(8,9,36,.94)");sq.addColorStop(.45,"rgba(8,9,36,.66)");sq.addColorStop(1,"rgba(8,9,36,0)");
    sg.fillStyle=sq;sg.fillRect(0,0,64,64);const shT=new T.CanvasTexture(shC);A.keepTex(shT);
    const shM=new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const shL=[];
    cry.forEach(p=>{const y=p.z>-.7?p.y+.055:gy(p.x,p.z)+.05;shL.push({x:p.x,y,z:p.z,s:p.s*1.12,k:1})});
    rocks.forEach(p=>shL.push({x:p.x,y:gy(p.x,p.z)+.04,z:p.z,s:p.s*2.1,k:1}));
    lants.forEach(p=>{const y=p.z>-.7?p.y+.055:gy(p.x,p.z)+.045;shL.push({x:p.x,y,z:p.z,s:p.s*1.05,k:1})});
    carts.forEach(p=>shL.push({x:p.x,y:p.y+.05,z:p.z,s:p.s*1.9,k:1}));
    frames.forEach(p=>shL.push({x:p.x,y:p.y+.05,z:p.z,s:p.s*1.45,k:1}));
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shL,{r:2,recv:false,W:120});
  }

  /* 빛망울 두 겹(수정·랜턴) + 떠다니는 달 먼지 */
  const gt=glowTex();S.glowT=gt;
  const mkPts=(list,size,op)=>{const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=p[3].r;col[i*3+1]=p[3].g;col[i*3+2]=p[3].b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const p=new T.Points(g,m);p.name="moonlook";p.frustumCulled=false;S.group.add(p);return p};
  S.glowA=mkPts(glowA,1.9,.72);S.glowB=mkPts(glowB,2.2,.78);
  const nM=low?56:120,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM);
  for(let i=0;i<nM;i++){mp[i*3]=-12+R()*(L.W+24);mp[i*3+1]=2.2+R()*12;mp[i*3+2]=-1.2-R()*7;const b=.62+R()*.38;mc[i*3]=b*(.72+R()*.22);mc[i*3+1]=b*(.8+R()*.2);mc[i*3+2]=b;mv[i]=.0018+R()*.0032}
  const mg2=new T.BufferGeometry;mg2.setAttribute("position",new T.BufferAttribute(mp,3));mg2.setAttribute("color",new T.BufferAttribute(mc,3));
  S.motes=new T.Points(mg2,new T.PointsMaterial({map:gt,size:.34,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.motes.name="moonlook";S.motes.frustumCulled=false;S.group.add(S.motes);S.moteV=mv;
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M;
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const ore=V("#9fe8ff"),ore2=V("#e2bcff");
  const wall=stoneMat({a:V("#4b4f7e"),b:V("#34385f"),c:V("#6a6ea2"),gap:V("#121330"),ore,ore2,w:.62,h:.5},"wall");
  const brick=stoneMat({a:V("#605d98"),b:V("#494680"),c:V("#7e7cb8"),gap:V("#191a42"),ore,ore2,w:.5,h:.3333},"brick");
  const tower=stoneMat({a:V("#8d86c4"),b:V("#6f68aa"),c:V("#aaa4e0"),gap:V("#2e2c66"),ore,ore2,w:.5,h:.36},"tower");
  const post=stoneMat({a:V("#767eb6"),b:V("#585f98"),c:V("#9aa2d6"),gap:V("#23264e"),ore,ore2,w:.7,h:.5},"post");
  S.ores=[wall,brick,tower,post];
  const caps=[[],[],[]],R=rand(77);
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="moonlook")return;if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>field(capGeo(i),S.capM,l,{r:1.5,W:60}));
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 끝 로켓 주변·기존 돌기둥 재질이 있으면 달돌로 */
  const mossy=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(m.map===mossy&&!o.isInstancedMesh)o.material=tower;else if(m===M.chim&&!o.isInstancedMesh)o.material=post;});
  W3.lightSpots.forEach(s=>s.i*=.35);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#0d0a30");A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#e8e6ff"));LT.moon.intensity=.98;LT.hemi.color.copy(lin("#a6a4f0"));LT.hemi.groundColor.copy(lin("#4e4a7a"));LT.hemi.intensity=.36;LT.amb.color.copy(lin("#8580c8"));LT.amb.intensity=.16;
  LT.key.color.copy(lin("#ffe4c4"));LT.key.intensity=.5;LT.rim.color.copy(lin("#98d0ff"));LT.rim.intensity=1.25;A.renderer.toneMappingExposure=.95}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·광석 반짝임·먼지를 흐르게 한다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  if(S.ores)S.ores.forEach(m=>{const sh=m.userData&&m.userData.sh;if(sh&&sh.uniforms&&sh.uniforms.uT)sh.uniforms.uT.value=t});
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;for(let i=0;i<n;i++){a[i*3+1]+=v[i];a[i*3]+=Math.sin(t*.6+i)*.0015;if(a[i*3+1]>15.2)a[i*3+1]=2.0;if(a[i*3+1]<2.0)a[i*3+1]=15.2}S.motes.geometry.attributes.position.needsUpdate=true}
  if(S.glowA)S.glowA.material.opacity=.66+.12*Math.sin(t*1.8);
  if(S.glowB)S.glowB.material.opacity=.7+.16*Math.sin(t*2.3+1);
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+5;A.scene.fog.far=cam.d+40;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[.97,.99,1.09],sat:1.1,con:1.05,vig:.28,bl:.52,th:.9,lift:[.004,.003,.022]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 달 뒷면 광산 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
