/* 2-4 '피의 보루' 새 그림체 (기본 켜짐 · ?look=off/?look=0/?look=classic 이면 예전 그림체)
   - js/jump-star-look.js 가 만든 window.JUMPLOOK 을 감싸, 2-4 에서만 이 모듈이 그린다. 1-1·1-2·2-1·2-2·2-3 은 기존 모듈이 그대로 그린다.
   - 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 아무것도 감싸지 않는다 → 예전 그림체 그대로다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 웅장하고 드라마틱한 진홍빛·흑요석 보루: 붉은 달밤 하늘, 거대한 보루 성벽·탑·부서진 아치, 용암 폭포,
     황금빛 보루 깃발·황금 더미·화염 불바·금장 성벽 발판. 잔인하지 않고 귀엽고 장난감 같은 판타지 최종 보루.
   - 2-1 피드백 반영: 우상단 웃는 하늘 유령(ghastsky)은 보이지 않게 두고 불씨 연기 구름으로 대신한다.
     1-2 피드백 반영: 버섯·초록 수풀 같은 테마 밖 장식 없음. V자 막대기형 오브젝트 없이 완성된 실루엣만.
   - 파일을 따로 둔 까닭: jump-star-look.js(1-1·1-2), jump-star-look-w2.js(2-1) 와 충돌 없이 2-4 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="2-4";
/* 해(붉은 달): 왼쪽 위 앞. 붉은 달빛이 왼쪽·위에서 보루를 비춘다 */
const SUN=[-12.5,5.2,0.9];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#0b0820",skyMid:"#35103f",skyLow:"#a8324c",skyHor:"#431236",glow:"#ffbf92",moon:"#ffc0b0",moonGlow:"#ff3e5a",haze:"#8f3c66",hazeCool:"#2a1a54",lit:"#f0c6a6",shade:"#1a1030"};
const MOON=[-0.054,0.104,-0.993];
let S=null,blob0=null;
const texs={};

/* ---------- 모양 만들기 (1-1·2-1·2-2 새 그림체와 같은 합치기·칠하기) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));
  r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function paintStops(src,stops){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),cs=stops.map(([y,h])=>[y,lin(h)]),t=new T.Color;
  for(let i=0;i<p.count;i++){const y=p.getY(i);let k=0;while(k<cs.length-2&&y>cs[k+1][0])k++;const a=cs[k],b=cs[k+1],u=clamp((y-a[0])/Math.max(1e-4,b[0]-a[0]),0,1);t.copy(a[1]).lerp(b[1],u);c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function ball(r,x,y,z,detail,sy){const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r);
  g.scale(1,sy||1,1);g.translate(x,y,z);return g}
function chunk(r,x,y,z,detail,sy){const g=(new T.IcosahedronGeometry(r,detail||0)).toNonIndexed();g.scale(1,sy||1,1);g.computeVertexNormals();g.translate(x||0,y||0,z||0);return g}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const cyl=(rt,rb,h,seg,open)=>new T.CylinderGeometry(rt,rb,h,seg||8,1,!!open);
const lathe=(prof,seg)=>new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(Math.max(.001,r),y)),seg||8);
const FK=["position","normal","color","aFar"];
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};

/* ---------- 가까운 보루 소품: 흑요석 첨탑 · 진홍 성가퀴 기둥 · 부러진 기둥 · 부서진 아치 · 황금 깃발 · 황금 더미 · 불바 ---------- */
/* kind 0: 흑요석 첨탑 — 굵은 밑동에서 위로 가늘어지는 기둥, 금 허리띠와 금 구슬 꼭지 */
/* kind 1: 진홍 성가퀴 기둥 — 진홍 여섯 모 기둥 위 금 테두리와 작은 성가퀴 세 개 */
/* kind 2: 부러진 기둥 — 금 허리띠 부근에서 부러진 흑요석 기둥 + 옆에 떨어진 조각과 금 구슬 */
const PILLAR_H=[4.05,3.6,1.4];
function pillarGeo(kind,d){
  const ps=[],seg=d>1?10:7;
  if(kind===0){
    ps.push(paint(lathe([[.68,0],[.6,.12],[.47,.46],[.4,1.3],[.36,2.5],[.33,3.28],[.45,3.48],[.37,3.72],[.21,3.89],[.001,3.98]],seg),"#1a1036","#4a3278",0,3.95));
    ps.push(paint(lathe([[.49,0],[.49,.15],[.45,.17]],seg).translate(0,1.95,0),"#c8862a","#ffe487",1.9,2.16));
    ps.push(paint(ball(.2,0,4.06,0,-1,1.12),"#eda230","#fff2b8",3.9,4.25));
  }else if(kind===1){
    ps.push(paint(cyl(.5,.59,2.92,6).translate(0,1.46,0),"#3e102c","#a8304e",0,2.92));
    ps.push(paint(cyl(.64,.57,.24,6).translate(0,2.98,0),"#b97820","#ffe487",2.85,3.1));
    [[-.31,0],[.31,0],[0,.02]].forEach(([x,z],i)=>ps.push(paint(box(.36,i===2?.44:.4,.56).translate(x,3.3+(i===2?.1:0),z),"#7c2244","#ec5a72",2.95,3.65)));
  }else{
    ps.push(paint(lathe([[.6,0],[.54,.1],[.44,.42],[.42,1.0],[.47,1.18],[.32,1.32],[.24,1.24],[.2,1.06]],seg),"#1c1238","#4c347c",0,1.35));
    ps.push(paint(lathe([[.49,0],[.49,.13]],seg).translate(0,.7,0),"#c8862a","#ffe487",.65,.86));
    ps.push(paint(chunk(.34,.68,.22,.12,0,.72),"#3a2052","#96506e",0,.72));
    ps.push(paint(chunk(.2,.5,.12,-.34,0,.7),"#3a2052","#96506e",0,.48));
    ps.push(paint(ball(.14,-.46,.13,.2,-1,.9),"#c8801e","#ffe07a",0,.42));
  }
  return merge(ps);
}
/* 부서진 아치: 굵은 두 기둥 + 반원 아치 + 금 쐐기돌. kind 1 은 오른쪽 위가 떨어져 나간 반쪽 아치 */
function archGeo(kind,d){
  const ps=[],seg=d>1?12:8;
  const pil=(x,h,w)=>{ps.push(paint(box(w,h,w*1.06).translate(x,h/2,0),"#221432","#8c2c4e",0,h));
    ps.push(paint(box(w*1.22,.17,w*1.24).translate(x,h-.2,0),"#c8862a","#ffe487",h-.32,h));
    ps.push(paint(box(w*1.34,.26,w*1.36).translate(x,.13,0),"#3a1c44","#8a4a6c",0,.26));};
  if(kind===0){
    pil(-1.18,2.0,.46);pil(1.18,2.0,.46);
    const a=new T.TorusGeometry(1.18,.25,6,seg,Math.PI);a.translate(0,2.0,0);ps.push(paint(a,"#4a1232","#c83a5c",2.0,3.48));
    ps.push(paint(box(.44,.52,.56).translate(0,3.42,0),"#d08a24","#ffefb0",3.2,3.7));
    ps.push(paint(box(.5,.16,.6).translate(0,2.02,.02),"#c8862a","#ffe487",1.95,2.1));
    ps.push(paint(ball(.12,-1.18,3.36,.05,-1,1),"#eda230","#fff2b8",3.25,3.4));
  }else{
    pil(-1.08,2.06,.46);
    ps.push(paint(box(.46,.72,.48).translate(1.08,.36,0),"#2a183a","#b23c5a",0,.72));
    ps.push(paint(box(.56,.3,.58).translate(1.08,.92,0),"#74324e","#f06a82",.78,1.06));
    const a=new T.TorusGeometry(1.08,.24,6,d>1?10:7,Math.PI*.56);a.translate(0,2.06,0);ps.push(paint(a,"#4a1232","#cc405e",2.06,3.22));
    ps.push(paint(chunk(.36,1.02,.22,.22,0,.72),"#3a2052","#c45472",0,.72));
    ps.push(paint(chunk(.24,.56,.14,.5,0,.72),"#3a2052","#c45472",0,.6));
    ps.push(paint(ball(.13,-.34,.2,.24,-1,.9),"#c8801e","#ffe07a",0,.42));
  }
  return merge(ps);
}
/* 황금빛 보루 깃발: 흑요석 깃대 + 금 가로대·금 구슬 + 진홍 천(금 테두리·금 마름모 문양) */
function bannerGeo(){
  const ps=[];
  ps.push(paint(cyl(.055,.08,3.56,6).translate(0,1.78,0),"#221638","#604086",0,3.56));
  ps.push(paint(box(1.66,.13,.13).translate(.12,3.42,0),"#b97820","#ffe487",3.34,3.48));
  ps.push(paint(ball(.18,.12,3.7,0,-1,1.12),"#e69a2a","#fff2b8",3.52,3.9));
  ps.push(paint(box(1.26,1.52,.08).translate(.36,2.62,.02),"#7c1c3e","#ec485f",1.82,3.38));
  ps.push(paint(box(1.34,.17,.11).translate(.36,1.81,.03),"#d08a24","#ffefb0",1.72,1.94));
  [-.24,.96].forEach(x=>ps.push(paint(box(.08,1.46,.11).translate(x,2.64,.03),"#c8862a","#ffe487",1.9,3.38)));
  const dm=new T.OctahedronGeometry(.31);dm.scale(1,1.36,.18);dm.translate(.36,2.7,.1);ps.push(paint(dm,"#e09a2a","#fff2b8",2.42,3.0));
  const gm=new T.OctahedronGeometry(.125);gm.scale(1,1.3,.3);gm.translate(.36,2.7,.13);ps.push(paint(gm,"#a8163a","#ff6e84",2.58,2.84));
  ps.push(paint(box(1.32,.14,.14).translate(.36,3.39,.02),"#2a183a","#815eaa",3.3,3.46));
  return merge(ps);
}
/* 황금 더미: 반짝이는 금화 더미 + 금 술잔 + 루비 원석 */
function goldPileGeo(){
  const ps=[];
  [[0,.08,0,.28],[.16,.24,0,.25],[-.14,.25,.04,.24],[.02,.4,0,.24],[-.1,.09,.24,.2],[.14,.09,-.22,.2],[.3,.08,-.16,.18]].forEach(([x,y,z,r])=>ps.push(paint(cyl(r,r,.14,8).translate(x,y,z),"#d18a22","#ffe27e",0,.55)));
  ps.push(paint(lathe([[.17,0],[.21,.04],[.075,.15],[.06,.32],[.15,.43],[.26,.58],[.28,.68],[.21,.66],[.001,.61]],8).translate(.34,.02,.06),"#e0962a","#fff2b8",0,.9));
  ps.push(paint(ball(.115,-.32,.46,.1,-1,.92),"#ff426a","#ffd4dc",.33,.58));
  ps.push(paint(ball(.09,.19,.5,-.06,-1,1),"#eda230","#fff2b8",.42,.6));
  return merge(ps);
}
/* 화염 불바: 흑요석 받침 + 진홍 불그릇 + 금 테두리 (불꽃은 따로 반짝이는 재질) */
function brazierGeo(d){
  const ps=[],seg=d>1?10:7;
  ps.push(paint(lathe([[.42,0],[.36,.1],[.25,.3],[.21,.76],[.28,.94],[.36,1.0]],seg),"#1c1238","#4a3280",0,1.02));
  ps.push(paint(lathe([[.32,1.0],[.52,1.14],[.58,1.28],[.52,1.36],[.43,1.3],[.001,1.26]],seg),"#431c42","#c44a66",.98,1.38));
  ps.push(paint(lathe([[.59,0],[.59,.1],[.55,.12]],seg).translate(0,1.25,0),"#c8862a","#ffe487",1.22,1.4));
  ps.push(paint(lathe([[.44,0],[.44,.1]],seg).translate(0,.02,0),"#b97820","#ffe487",0,.14));
  return merge(ps);
}
function flameGeo(){
  const p=lathe([[.001,0],[.15,.07],[.24,.22],[.21,.42],[.13,.64],[.055,.86],[.001,1.02]],7);
  return merge([paint(p,"#ff4c1e","#ffe98a",0,1.02)]);
}
/* 잔해 조각: 흑요석·진홍 돌조각과 금 부스러기 */
function rubbleGeo(){return merge([paint(chunk(.27,0,.14,0,0,.68),"#2a183a","#7c5ca4",0,.42),paint(chunk(.17,.32,.1,.12,0,.72),"#4c1c3e","#c0405e",0,.36),paint(ball(.085,-.24,.08,.12,-1,.72),"#c8862a","#ffe27e",0,.2)]);}
/* 금빛 루비 수정 조각 */
function shardGeo(){const ps=[];[[0,.17,0,.14,.34],[.14,.1,.04,.1,.24],[-.12,.09,-.05,.09,.2]].forEach(([x,y,z,r,h])=>{const g=new T.OctahedronGeometry(r);g.scale(1,h/r*.75,1);g.translate(x,y+h*.42,z);ps.push(g)});
  return merge(ps.map(g=>paint(g,"#ff4a3a","#ffe48a",0,.5)));}
/* 발판 윗면의 금장 성벽 테두리: 윗면은 진홍 성벽 돌, 앞 모서리는 금빛 테두리, 아래로 진홍 장막이 물결친다 (높이는 지금 덮개와 같다) */
const CAPG={top:"#982a46",back:"#501534",lip:"#ffc454",low:"#3e0f28"};
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin(CAPG.top),back=lin(CAPG.back),lip=lin(CAPG.lip),low=lin(CAPG.low);
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,lip],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook24";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}

/* ---------- 재질 ---------- */
/* 조약돌 셰이더(1-1·2-1·2-2 와 같은 셈): 돌 사이 틈을 금빛으로 둔다. 가까우면 돌마다 둥근 모서리, 멀면 고른 색으로 녹인다 */
function stoneMat(o){const m=A.std({color:16777215,roughness:.92,envMapIntensity:.22,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.86+0.34*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.022;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.115);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.035,-0.045),hs,0.115)-lbox(lp-vec2(0.035,-0.045),hs,0.115);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.76,lh(id+7.0))*0.75);st*=0.88+0.24*lh(id+13.0);
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"lookstonew24";return m}
/* 먼 풍경: 빛을 받지 않고, 달 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.75,0.55,vX)*0.85);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}

/* ---------- 용암·불빛 그림 ---------- */
function lavaTex(){if(texs.lava)return texs.lava;const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,"#ff4d1a");gr.addColorStop(.45,"#ff8a26");gr.addColorStop(1,"#ffc24a");g.fillStyle=gr;g.fillRect(0,0,256,128);
  const r=rand(31);for(let i=0;i<46;i++){const x=r()*256,y=r()*128,w=14+r()*46,h=4+r()*9;g.fillStyle=`rgba(${150+r()*40|0},${40+r()*30|0},${16+r()*12|0},${.25+r()*.3})`;g.beginPath();g.ellipse(x,y,w,h,r()*.5,0,6.3);g.fill()}
  for(let i=0;i<28;i++){const x=r()*256,y=r()*128,w=8+r()*30;g.fillStyle=`rgba(255,${220+r()*30|0},${120+r()*60|0},${.35+r()*.35})`;g.beginPath();g.ellipse(x,y,w,2+r()*4,0,0,6.3);g.fill()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return texs.lava=t}
/* 세로로 흐르는 용암 폭포 그림: 위아래로 이어 붙여도 이음새가 없도록 세로 주기 결만 담는다 */
function fallTex(){if(texs.fall)return texs.fall;const c=document.createElement("canvas");c.width=64;c.height=256;const g=c.getContext("2d"),r=rand(83);
  /* 바탕: 위아래가 같은 밝기로 이어지는 주기적인 오렌지빛 물결 */
  for(let y=0;y<256;y++){const k=.5+.5*Math.cos(y/256*6.2832*2);g.fillStyle=`rgb(${Math.round(246+8*k)},${Math.round(150+64*k)},${Math.round(58+30*k)})`;g.fillRect(0,y,64,1)}
  /* 밝은 줄기와 어두운 줄기: 위아래 경계를 넘는 줄기는 반대편에도 그려 이어지게 한다 */
  for(let i=0;i<36;i++){const x=r()*64,y=r()*256,len=44+r()*126,w=2.5+r()*6.5,bright=r()<.62,a=.32+r()*.34,b=.15+r()*.2;
    const q=g.createLinearGradient(0,0,0,len);
    if(bright){q.addColorStop(0,"rgba(255,246,206,0)");q.addColorStop(.45,`rgba(255,${226+r()*24|0},${150+r()*50|0},${a})`);q.addColorStop(1,"rgba(255,246,206,0)")}
    else{q.addColorStop(0,"rgba(140,44,14,0)");q.addColorStop(.5,`rgba(146,46,16,${b})`);q.addColorStop(1,"rgba(140,44,14,0)")}
    g.save();g.translate(x,y);g.fillStyle=q;g.fillRect(0,0,w,len);g.fillRect(0,256,w,len);g.fillRect(0,-256,w,len);g.restore()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return texs.fall=t}
/* 용암 바다 그림: 어두운 굳은 암반 사이로 부드럽게 흐르는 용암. 가로세로 모두 이어 붙여도 이음새가 없다 */
function seaTex(){if(texs.sea)return texs.sea;const W=256,H=128,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),img=g.createImageData(W,H),d=img.data,TAU=6.283185307;
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)},mx=(a,b,t)=>a+(b-a)*t;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x/W,v=y/H;
    /* 주기적인 굽이(도메인 왜곡): 정수 배 사인파라 경계에서도 값이 이어진다 */
    const wu=u+.055*Math.sin(TAU*(v*2+u)+.4)+.035*Math.sin(TAU*(v*3-u*2)+1.9);
    const wv=v+.07*Math.sin(TAU*(u*2-v)+2.2)+.04*Math.sin(TAU*(u*3+v*2)+.7);
    const f=.42*Math.sin(TAU*(wu*2+wv)+.5)+.30*Math.sin(TAU*(wu*3-wv*2)+1.1)+.22*Math.sin(TAU*(wu+wv*3)+2.6)+.15*Math.sin(TAU*(wu*4+wv*3)+4.4)+.10*Math.sin(TAU*(wu*5-wv*4)+3.1)+.07*Math.sin(TAU*(wu*8+wv*5)+5.5);
    const m=sm(-.55,.85,f),vein=sm(.86,1,Math.abs(Math.sin(TAU*(wu*3+wv*2)+.6*f)))*sm(0,.6,f+.4);
    let R=mx(.20,.36,sm(0,.28,m)),G=mx(.06,.10,sm(0,.28,m)),B=mx(.10,.11,sm(0,.28,m));
    R=mx(R,.62,sm(.18,.42,m));G=mx(G,.17,sm(.18,.42,m));B=mx(B,.08,sm(.18,.42,m));
    R=mx(R,.90,sm(.40,.62,m));G=mx(G,.33,sm(.40,.62,m));B=mx(B,.10,sm(.40,.62,m));
    R=mx(R,1,sm(.62,.85,m));G=mx(G,.64,sm(.62,.85,m));B=mx(B,.24,sm(.62,.85,m));
    R=mx(R,1,vein*.65);G=mx(G,.88,vein*.65);B=mx(B,.58,vein*.65);
    const i=(y*W+x)*4;d[i]=Math.round(cl(R,0,1)*255);d[i+1]=Math.round(cl(G,0,1)*255);d[i+2]=Math.round(cl(B,0,1)*255);d[i+3]=255}
  g.putImageData(img,0,0);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return texs.sea=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,220,150,.7)");q.addColorStop(1,"rgba(255,140,60,0)");g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}
function haloTex(){if(texs.halo)return texs.halo;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.3,"rgba(255,255,255,.55)");q.addColorStop(.65,"rgba(255,255,255,.14)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.halo=t}
function haloPoints(list,size,op){if(!list||!list.length)return null;const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3),c=new T.Color;
  list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];c.copy(lin(p[3]));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({map:haloTex(),size:size,sizeAttenuation:true,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:op||.6});
  const q=new T.Points(g,m);q.name="skylook24";q.frustumCulled=false;q.renderOrder=-5;return q}
/* 보루 특수 블록 그림: 금빛 등불 블록(8)·불씨 덩이(7)·영혼 모래(9) */
/* 마그마 블록: 둥근 화산석 판(보로노이 셀) 사이로 은은하게 새는 용암 빛. 128px·이음매 없이 타일링·부드러운 필터 */
function magmaTex(k,seed,pal){const S=128,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d"),img=g.createImageData(S,S),d=img.data,r=rand(seed),N=3,sites=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)sites.push([(i+.5+(r()-.5)*.68)/N,(j+.5+(r()-.5)*.68)/N,1+(r()-.5)*.2]);
  const hx=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
  const RA=hx(pal.A),RB=hx(pal.B),RC=hx(pal.C),L0=hx(pal.L0),L1=hx(pal.L1),L2=hx(pal.L2),sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
  const g0=.036,g1=.077,gr=rand(seed*7+13),grain=new Float32Array(S*S);for(let i=0;i<S*S;i++)grain[i]=gr()-.5;
  const bevW=S*.06;let p=0;
  for(let y=0;y<S;y++){const Y=(y+.5)/S;for(let x=0;x<S;x++){const X=(x+.5)/S;let f1=9,f2=9,ci=0;
    for(let s=0;s<sites.length;s++){let dx=X-sites[s][0];dx-=Math.round(dx);let dy=Y-sites[s][1];dy-=Math.round(dy);const dd=Math.sqrt(dx*dx+dy*dy);if(dd<f1){f2=f1;f1=dd;ci=s}else if(dd<f2)f2=dd}
    const e=f2-f1,u=Math.min(1,e/g0),t1=sm(0,.42,u),t2=sm(.42,1,u),q=Math.min(1,f1/.215),q1=sm(.22,.92,q),q2=sm(.78,1,q)*.62,k2=sites[ci][2],tt=sm(g0*.86,g1,e),gn=1+grain[y*S+x]*.07*tt;
    const bd=Math.max(0,Math.min(1,Math.min(x,S-1-x,y,S-1-y)/bevW)),bev=.76+.24*sm(0,1,bd);
    for(let ch=0;ch<3;ch++){const lv=L2[ch]+(L1[ch]-L2[ch])*t1,lc=lv+(L0[ch]-lv)*t2;let rc=RB[ch]+(RA[ch]-RB[ch])*q1;rc=rc+(RC[ch]-rc)*q2;rc*=k2;d[p++]=Math.max(0,Math.min(255,Math.round((lc*(1-tt)+rc*tt)*gn*bev*255)))}
    d[p++]=255}}
  g.putImageData(img,0,0);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=T.LinearFilter;A.keepTex(t);return texs[k]=t}
function blockTex(kind){const k="w24b"+kind;if(texs[k])return texs[k];
  if(kind===7)return magmaTex(k,507,{A:"#51303a",B:"#3b222d",C:"#7e4644",L0:"#d65021",L1:"#ff8331",L2:"#ffd07a"});
  const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),r=rand(500+kind);
  if(kind===8){g.fillStyle="#5a3210";g.fillRect(0,0,64,64);
    for(let y=2;y<64;y+=15)for(let x=(y%30?2:9);x<64;x+=15){g.fillStyle="#ffd45a";g.fillRect(x,y,11,11);g.fillStyle="rgba(255,248,210,.75)";g.fillRect(x+2,y+2,5,5)}
    g.strokeStyle="#ffe9a0";g.lineWidth=3;g.beginPath();g.moveTo(32,8);g.lineTo(52,32);g.lineTo(32,56);g.lineTo(12,32);g.closePath();g.stroke();
    g.fillStyle="#fff2b8";g.beginPath();g.moveTo(32,20);g.lineTo(41,32);g.lineTo(32,44);g.lineTo(23,32);g.closePath();g.fill()}
  else{g.fillStyle="#3a2548";g.fillRect(0,0,64,64);for(let i=0;i<70;i++){const x=r()*64,y=r()*64,s=2+r()*5;g.fillStyle=["#5a3c6e","#4a2e5e","#7a5a8e","#c98743","#e0a24a"][(r()*5)|0];g.fillRect(x,y,s,s)}}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=T.NearestFilter;A.keepTex(t);return texs[k]=t}

/* ---------- 뒤 풍경: 붉은 달밤, 거대한 흑요석·진홍 보루 성채, 부서진 아치, 용암 폭포, 겹겹의 성벽 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(5524),low=A.GQ&&A.GQ.level==="low";S={group:W3.group,layers:[],t:0,hero:null,glows:[],farSpots:[],lspots:[]};
  W3.far.visible=false;
  const add=(m,follow)=>{m.name="skylook24";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f:follow,x:m.position.x});return m};
  /* 하늘: 위는 짙은 자줏빛 밤, 지평선은 붉은 노을. 왼쪽 위에 큰 붉은 보름달과 달무리 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},h:{value:lin(PAL.skyHor)},m:{value:lin(PAL.moon)},mg:{value:lin(PAL.moonGlow)},s:{value:new T.Vector3(...MOON).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 h;uniform vec3 m;uniform vec3 mg;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(h,c,smoothstep(-0.06,0.075,y));k=mix(k,b,smoothstep(0.02,0.20,y));k=mix(k,a,smoothstep(0.16,0.46,y));float q=max(dot(d,s),0.0);
k+=mg*(pow(q,5.0)*0.06+pow(q,36.0)*0.09);k+=m*(pow(q,160.0)*0.20);
float disk=smoothstep(0.99930,0.99950,q);float c1=0.5+0.5*sin(d.x*95.0+s.y*40.0)*sin(d.y*72.0+1.7);float c2=0.5+0.5*sin(d.x*31.0-1.1)*sin(d.y*44.0+2.3);
k=mix(k,m*(0.88+0.08*c1+0.08*c2)+mg*0.06,disk);gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;add(sky,1);S.sky=sky;
  /* 하늘의 작은 별·불씨 점 */
  {const N=low?46:90,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(31);for(let i=0;i<N;i++){const az=(r()-.5)*1.4,el=.10+r()*.62,rr=112;p[i*3]=Math.sin(az)*Math.cos(el)*rr;p[i*3+1]=Math.sin(el)*rr-2;p[i*3+2]=-Math.cos(az)*Math.cos(el)*rr;sd[i]=r()}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
    const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()}},
      vertexShader:`attribute float aSeed;uniform float uT;varying float vA;void main(){vA=.35+.65*pow(.5+.5*sin(uT*(.8+1.6*aSeed)+aSeed*40.0),2.0);vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp((10.0+22.0*aSeed)/max(1.0,-mv.z)*1.2,1.0,12.0);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform sampler2D uGlow;varying float vA;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);gl_FragColor=vec4(vec3(1.0,.82,.72)*t.rgb,t.a*vA*.85);}`});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=-49;const grp=new T.Group();grp.add(pts);grp.name="skylook24";W3.group.add(grp);S.dots=grp;S.dotM=pm;}
  const far=farMat();
  /* ===== 1) 먼 보루 성채 (z=-101): 성벽·탑·부서진 아치·금 장식·불 켜진 창 ===== */
  {const gs=[],hot=[],hc=[],wz=-101,gY=-6,wTop=10.5;
   const hquad=(x,y,w,h,z,col)=>{const c=lin(col);const P=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];[[0,1,2],[0,2,3]].forEach(t=>{for(let k=0;k<3;k++){hot.push(P[t[k]][0],P[t[k]][1],z);hc.push(c.r,c.g,c.b)}})};
   /* 성벽 본체 */
   gs.push(paintStops(box(L.W+340,wTop-gY,2.6).translate(L.W/2,(wTop+gY)/2,wz),[[gY,"#14102c"],[3,"#2a1640"],[8,"#521e4c"],[wTop,"#8a3058"]]));
   /* 성가퀴 */
   for(let x=-140;x<L.W+140;x+=5){const m=box(3.1,1.9,2.9);m.translate(x,wTop+.95,wz);gs.push(paint(m,"#5e2448","#a03c62",wTop,wTop+1.9))}
   /* 성벽 위 금 띠 */
   gs.push(paint(box(L.W+340,.5,.5).translate(L.W/2,wTop-.85,wz+1.45),"#c8862a","#ffe9a0",wTop-1.1,wTop-.6));
   /* 탑 9채 */
   for(let i=0;i<9;i++){
     const tx=-96+i*44+(i%2?9:0),big=i%3===1,twd=big?10.5:8.2,th=big?15.5:12.8,broken=(i%4===2);
     gs.push(paintStops(box(twd,th-gY,3.6).translate(tx,(th+gY)/2,wz-.8),[[gY,"#181234"],[4,"#341a48"],[th*.68,"#662452"],[th,"#9c3860"]]));
     gs.push(paint(box(twd+1.0,.55,4.1).translate(tx,th-.95,wz-.8),"#c8862a","#ffe9a0",th-1.3,th-.6));
     if(broken){
       const b1=box(twd*.56,2.2,3.6);b1.rotateZ(.42);b1.translate(tx-twd*.18,th+.7,wz-.8);gs.push(paint(b1,"#5a204c","#9c3c60",th,th+2.4));
       const b2=box(twd*.3,1.3,3.6);b2.rotateZ(-.54);b2.translate(tx+twd*.32,th+.3,wz-.8);gs.push(paint(b2,"#481a46","#8c3258",th,th+1.4));
       hquad(tx-1.5,th-3.6,.75,1.5,wz+1.05,"#ffb85a");
     }else{
       for(let k=-1;k<=1;k++){const m=box(twd*.26,1.3,4.0);m.translate(tx+k*twd*.32,th+.65,wz-.8);gs.push(paint(m,"#6c2850","#b8446a",th,th+1.3))}
       const rh=big?4.2:3.2,rf=new T.ConeGeometry(twd*.64,rh,big?10:8);rf.translate(tx,th+rh/2+1.0,wz-.8);gs.push(paint(rf,"#4e1638","#d24c68",th,th+rh+1.0));
       gs.push(paint(ball(big?.34:.26,tx,th+rh+1.4,wz-.8,-1,1.14),"#e69a2a","#fff2b8",th+3,th+9));
       for(let k=0;k<2;k++)hquad(tx,th*.42+k*3.0,.8,1.4,wz+1.05,"#ffb85a");
       if(big)hquad(tx,th-1.6,1.0,1.0,wz+1.05,"#ffe39a");
     }
   }
   /* 거대한 아치 문 다섯 (짝수 번째는 한쪽 위가 무너진 반쪽 아치) */
   for(let gi=-2;gi<6;gi++){
     const gx=gi*44+2,broken=((gi+8)&1)===0,R0=7.4,TB=1.28;
     [-1,1].forEach(s=>{const px=gx+s*R0;
       gs.push(paintStops(box(4.4,wTop-gY,4.0).translate(px,(wTop+gY)/2,wz+.6),[[gY,"#1a1338"],[4,"#361c4c"],[8,"#602454"],[wTop,"#9c3862"]]));
       gs.push(paint(box(5.2,.8,4.6).translate(px,wTop+.35,wz+.6),"#c8862a","#ffe9a0",wTop-.1,wTop+.75));
       [-1,0,1].forEach(k=>{const m=box(1.3,1.5,4.2);m.translate(px+k*1.6,wTop+1.45,wz+.6);gs.push(paint(m,"#6e2852","#b8446a",wTop+.8,wTop+2.2))});
       /* 교각의 긴 진홍 깃발 + 금 끝 + 금 세로 장식 + 불 켜진 창 */
       gs.push(paint(box(2.2,3.9,.5).translate(px,7.0,wz+2.9),"#6e1436","#d63c5a",5.1,9.0));
       gs.push(paint(box(2.4,.5,.6).translate(px,4.9,wz+2.9),"#c8862a","#ffe9a0",4.65,5.15));
       gs.push(paint(box(.5,1.5,.2).translate(px,7.3,wz+3.2),"#e69a2a","#fff2b8",6.6,8.1));
       hquad(px+(s<0?1.45:-1.45),7.9,.5,1.2,wz+2.2,"#ffc46a");
     });
     if(broken){
       const a1=new T.TorusGeometry(R0,TB,6,low?10:14,Math.PI*.32);a1.translate(gx,wTop,wz+.6);gs.push(paint(a1,"#501c44","#b04064",wTop,wTop+R0+TB));
       const a2=new T.TorusGeometry(R0,TB,6,low?10:14,Math.PI*.30);a2.rotateZ(Math.PI*.70);a2.translate(gx,wTop,wz+.6);gs.push(paint(a2,"#501c44","#b04064",wTop,wTop+R0+TB));
       const r1=box(2.0,1.6,3.0);r1.rotateZ(.5);r1.translate(gx+2.7,wTop+3.6,wz+.9);gs.push(paint(r1,"#44183e","#90345a",wTop+2.4,wTop+4.8));
     }else{
       const a=new T.TorusGeometry(R0,TB,6,low?12:16,Math.PI);a.translate(gx,wTop,wz+.6);gs.push(paint(a,"#481a44","#cc4a6a",wTop,wTop+R0+TB));
       gs.push(paint(box(2.1,2.3,4.2).translate(gx,wTop+R0-.35,wz+.6),"#c8862a","#ffe9a0",wTop+R0-1.5,wTop+R0+0.9));
       hquad(gx,wTop+R0-.4,.95,1.2,wz+2.85,"#ffe8a8");
     }
     /* 아치 어깨의 금 고리 */
     [-1,1].forEach(s=>{const c=new T.TorusGeometry(1.5,.28,5,low?8:10);c.rotateY(Math.PI/2);c.translate(gx+s*R0,wTop+3.0,wz+2.3);gs.push(paint(c,"#c8862a","#ffe9a0",wTop+1.2,wTop+4.8))});
   }
   gs.forEach(q=>farTag(q,.07,.62,48));
   add(new T.Mesh(merge(gs,FK),far),.93);
   {const hg=new T.BufferGeometry;hg.setAttribute("position",new T.Float32BufferAttribute(hot,3));hg.setAttribute("color",new T.Float32BufferAttribute(hc,3));
    const hm=new T.Mesh(hg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));add(hm,.93);}
  }
  /* ===== 2) 거대한 용암 폭포 (성채 아치에서 성벽 앞을 타고 아래 용암 바다까지 쏟아진다) + 밑 불빛 ===== */
  {const topY=16.4,botY=-4,wz=-101,pos=[],uv=[],fc=[],ix=[];let n=0;const ct=lin("#fff2cc"),cb=lin("#ff6a24");
   for(let gi=-2;gi<6;gi++){const fx=gi*44+2,wt=1.6+(gi%2?.2:0),wb=3.4+(gi%2?.4:0),zz=wz+1.75;
     pos.push(fx-wt,topY,zz, fx+wt,topY,zz, fx+wb,botY,zz, fx-wb,botY,zz);
     uv.push(0,0, 1,0, 1,(topY-botY)/10, 0,(topY-botY)/10);ix.push(n,n+3,n+1,n+1,n+3,n+2);n+=4;
     for(let q=0;q<4;q++){const c=q<2?ct:cb;fc.push(c.r,c.g,c.b)}
     S.farSpots.push([fx,8.2,wz+3.6,"#ffac4a"]);S.farSpots.push([fx,topY-3.2,wz+3.6,"#ffd27a"]);
   }
   const fg=new T.BufferGeometry;fg.setAttribute("position",new T.Float32BufferAttribute(pos,3));fg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));fg.setAttribute("color",new T.Float32BufferAttribute(fc,3));fg.setIndex(ix);
   const ft=fallTex().clone();ft.needsUpdate=true;S.fallT=ft;
   const fm=new T.Mesh(fg,new T.MeshBasicMaterial({map:ft,vertexColors:true,transparent:true,opacity:.96,toneMapped:true,fog:false,depthWrite:false,side:T.DoubleSide}));
   add(fm,.93);
   /* 중간 성벽 성가퀴를 넘어 쏟아지는 용암 폭포 (z=-55.6): 바다로 떨어진다 */
   {const p2=[],u2=[],c2=[],i2=[];let m2=0;
    [0,1,3,4,6,7,9].forEach((si,k)=>{const fx=si*26+10,wt=k%2?1.0:1.25,wb=k%2?1.9:2.4,ty=6.75,by=-1.8,zz=-55.5;
      p2.push(fx-wt,ty,zz, fx+wt,ty,zz, fx+wb,by,zz, fx-wb,by,zz);u2.push(0,0, 1,0, 1,(ty-by)/7, 0,(ty-by)/7);i2.push(m2,m2+3,m2+1,m2+1,m2+3,m2+2);m2+=4;
      for(let q=0;q<4;q++){const c=q<2?ct:cb;c2.push(c.r,c.g,c.b)}
      S.farSpots.push([fx,.5,zz+2.5,"#ffac4a"]);S.farSpots.push([fx,ty-1.4,zz+2.5,"#ffd27a"]);});
    const g2=new T.BufferGeometry;g2.setAttribute("position",new T.Float32BufferAttribute(p2,3));g2.setAttribute("uv",new T.Float32BufferAttribute(u2,2));g2.setAttribute("color",new T.Float32BufferAttribute(c2,3));g2.setIndex(i2);
    add(new T.Mesh(g2,fm.material),.74);}
   /* 폭포 끝·꼭대기의 불빛 (점 하나로) */
   const hp=haloPoints(S.farSpots.slice(),7,.32);if(hp)add(hp,.93);
  }
  /* ===== 3) 높은 하늘의 연기·불씨 구름 + 낮게 흐르는 불씨 안개구름 (웃는 하늘 유령 자리를 대신한다) ===== */
  const puffs=[];for(let i=0;i<8;i++){const x=-96+i*34+R()*10,y=19.0+R()*4.2,s=1.45+R()*.85,z=-78+R()*8;
     [[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.5,low?1:2,.72),"#6a3468","#ffc8a8",y-s,y+s*1.25),.24,.5,36)))}
  {const AR=rand(8814);for(let i=0;i<7;i++){const x=-20+i*11+AR()*4,y=9.6+((i*37)%5)*.22+AR()*.45,s=.85+AR()*.42,z=-30-AR()*6;
     [[-1.8,.02,.62],[-.78,.32,.9],[.28,.52,1.12],[1.32,.2,.86],[2.18,0,.58]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(AR()-.5)*s*.5,low?1:2,.78),"#4e2656","#f09a94",y-1.1,y+s*1.4),.26,.5,15)))}}
  S.cloud=add(new T.Mesh(merge(puffs,FK),far),.94);
  /* ===== 4) 중간 성벽 (z=-58): 총안·금 띠·버팀기둥·부서진 틈의 아치 ===== */
  {const gs=[],hot=[],hc=[],z=-58;
    const hquad=(x,y,w,h,z2,col)=>{const c=lin(col);const P=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];[[0,1,2],[0,2,3]].forEach(t=>{for(let k=0;k<3;k++){hot.push(P[t[k]][0],P[t[k]][1],z2);hc.push(c.r,c.g,c.b)}})};
    for(let si=-3;si<12;si++){
      const sx=si*26,sw=20,gap=si%3===2;
      if(!gap){
        gs.push(paintStops(box(sw,6.4+2,3.2).translate(sx+sw/2,6.4/2-1,z),[[-2,"#120c2c"],[2,"#24123c"],[5,"#3c163e"],[6.4,"#5e1e48"]]));
        gs.push(paint(box(sw+.4,.5,.6).translate(sx+sw/2,6.12,z+1.66),"#dca43c","#ffe6a6",5.85,6.4));
        for(let k=0;k<6;k++){const m=box(2.2,1.5,3.4);m.translate(sx+1.8+k*3.3,7.1,z);gs.push(paint(m,"#62264e","#c85a7c",6.4,7.9))}
        /* 성벽 앞 낮은 창은 근교 회랑의 성가퀴에 가려 작은 부유 조각처럼 보이므로 두지 않는다 */
        for(let k=0;k<2;k++){const bx=sx+5.6+k*9;gs.push(paint(box(1.9,3.2,.35).translate(bx,3.3,z+1.74),"#7c183a","#e2465f",1.7,4.9));gs.push(paint(box(2.05,.4,.5).translate(bx,1.74,z+1.76),"#dca43c","#ffe6a6",1.5,1.98));gs.push(paint(box(.45,1.4,.22).translate(bx,3.4,z+1.97),"#e69a2a","#fff2b8",2.6,4.2))}
        /* 성벽 위 신호 불꽃: 불꽃 몸체 없이 빛점만 뜨면 부유 조각처럼 보여서 두지 않는다 */
      }else{
        /* 무너진 틈: 양쪽 버팀기둥과 반쯤 남은 아치 */
        [-1,1].forEach(s=>{const px=sx+(s<0?0:sw);
          gs.push(paintStops(box(2.8,9.6+2,3.6).translate(px,9.6/2-1,z),[[-2,"#120c2c"],[3,"#26143e"],[7,"#401a44"],[9.6,"#6a2852"]]));
          gs.push(paint(box(3.4,.5,4.0).translate(px,9.7,z),"#c8862a","#ffe9a0",9.4,10.0));
          gs.push(paint(box(2.0,1.4,3.6).translate(px,10.6,z),"#62264e","#c05074",9.9,11.3));
        });
        const a=new T.TorusGeometry(4.3,.66,5,low?9:12,Math.PI*.64);a.translate(sx+sw-4.3,6.4,z);gs.push(paint(a,"#501c44","#b44468",6.4,11.4));
        const rb=box(1.6,1.2,2.2);rb.rotateZ(.4);rb.translate(sx+sw*.42,1.3,z+.3);gs.push(paint(rb,"#38163c","#823058",0,2));
      }
    }
    gs.forEach(q=>farTag(q,.16,.80,20));
    add(new T.Mesh(merge(gs,FK),far),.74);
    const hg=new T.BufferGeometry;hg.setAttribute("position",new T.Float32BufferAttribute(hot,3));hg.setAttribute("color",new T.Float32BufferAttribute(hc,3));
    add(new T.Mesh(hg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false})),.74);
  }
  /* ===== 5) 가까운 성벽 회랑 (z=-36): 낮은 성벽과 흑요석 망루 기둥 ===== */
  {const gs=[],z=-36;
    gs.push(paintStops(box(L.W+120,7.4,2.6).translate(L.W/2,7.4/2-3,z-2),[[-3,"#0e0a28"],[0,"#201238"],[2.4,"#3c1842"],[4.4,"#662852"]]));
    for(let x=-50;x<L.W+50;x+=3.8){const m=box(2.0,1.4,2.8);m.translate(x,5.1,z-2);gs.push(paint(m,"#4c1c40","#90345c",4.4,5.8))}
    for(let i=0;i<14;i++){
      const px=-42+i*21+((i*7)%5)*1.6,h=7.4+((i*13)%5)*.55,r=.78+((i*5)%3)*.14;
      gs.push(paintStops(lathe([[r*1.5,0],[r*1.32,.24],[r*1.05,1.0],[r*.92,h*.62],[r*1.08,h*.7],[r*.86,h*.78],[r*.66,h*.9],[r*.4,h*.97],[.001,h]],low?7:9).translate(px,0,z+2.6),[[0,"#0c0a24"],[h*.4,"#24143c"],[h*.8,"#4c204a"],[h,"#8a3660"]]));
      gs.push(paint(lathe([[r*1.14,0],[r*1.14,.42]],low?7:9).translate(px,h*.7,z+2.6),"#c8862a","#ffe487",h*.68,h*.7+.42));
      gs.push(paint(ball(r*.42,px,h+.32,z+2.6,-1,1.15),"#e69a2a","#fff2b8",h,h+.9));
      S.lspots.push([px,h*.86,z+4.3,"#ffb45a"]);
    }
    gs.forEach(q=>farTag(q,.12,.72,18));
    add(new T.Mesh(merge(gs,FK),far),.54);
  }
  /* ===== 6) 가까운 흑요석 첨탑들 (z=-18) ===== */
  {const gs=[],z=-18;
    for(let i=0;i<9;i++){
      const px=-24+i*24+((i*11)%7)*1.8,h=3.8+((i*5)%4)*.46,r=.78+((i*3)%3)*.15,brk=i%4===2;
      if(brk){gs.push(paintStops(lathe([[r*1.5,0],[r*1.3,.24],[r*1.02,1.0],[r*.9,h*.48],[r*1.05,h*.54],[r*.7,h*.6],[r*.5,h*.56],[r*.44,h*.46]],low?7:9).translate(px,0,z),[[0,"#0c0a24"],[h*.25,"#221238"],[h*.5,"#441e48"]]));}
      else{gs.push(paintStops(lathe([[r*1.5,0],[r*1.3,.24],[r*1.02,1.0],[r*.9,h*.62],[r*1.07,h*.7],[r*.88,h*.78],[r*.52,h*.94],[.001,h*1.02]],low?7:9).translate(px,0,z),[[0,"#0c0a24"],[h*.35,"#221238"],[h*.72,"#441e48"],[h,"#8a3862"]]));
        gs.push(paint(lathe([[r*1.12,0],[r*1.12,.4]],low?7:9).translate(px,h*.7,z),"#c8862a","#ffe487",h*.69,h*.7+.4));
        /* 꼭대기 금 구슬은 앞쪽 큰 소품에 몸통이 가려 허공에 뜬 조각처럼 보여서 뺄는다 */}
    }
    gs.forEach(q=>farTag(q,.08,.6,12));
    add(new T.Mesh(merge(gs,FK),far),.30);
  }

  /* ===== 7) 가까운 보루 둑: 진홍·흑요석 성벽 석판, 발판 바로 뒤에서 살짝 꺼졌다가 용암 바다 쪽으로 기운다 ===== */
  const gy=S.gy=(x,z)=>{const d=-z,b=1.62-.42*smooth(1,4.2,d),drop=smooth(4.6,9.6,d)*2.1,roll=(.26*smooth(1.5,4,d))*(Math.sin(x*.19+1.2)*.6+Math.sin(x*.43+z*.31)*.4);return b-drop+roll};
  const x0=-46,x1=L.W+46,NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.5,-5.8,-7,-8.3,-9.7,-11.2,-12.9,-14.8],pos=[],col=[],ix=[],g1=lin("#3c1632"),g2=lin("#7a2444"),g3=lin("#b04a58"),g4=lin("#4c2e72"),c=new T.Color;
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const n=.5+.3*Math.sin(x*.41+z*.6)+.2*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.30*smooth(.55,1,.5+.5*Math.sin(x*.09+z*.14)));
    const veins=smooth(.66,1,.5+.5*Math.sin(x*.21-z*.5+1));c.lerp(g4,veins*.42);col.push(c.r,c.g,c.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  const leaf=new T.MeshLambertMaterial({vertexColors:true});S.leaf=leaf;
  const rough=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});S.rough=rough;
  const emberM=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#ff5a20"),emissiveIntensity:.62});S.emberM=emberM;
  const ground=new T.Mesh(mg,leaf);ground.receiveShadow=true;ground.name="skylook24";W3.group.add(ground);S.ground=ground;
  /* 둑 앞 절벽: 아래로 갈수록 어둡게 두어 보루 아래가 깊어 보이게 */
  const sk=new T.PlaneGeometry(x1-x0,8,1,4),sp=sk.attributes.position,sc=[],s1=lin("#6c2444"),s2=lin("#140c2a");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+4)/8,5));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
  const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-4,-1.02);skirt.name="skylook24";W3.group.add(skirt);
  /* 둑 위 균열 사이로 빛나는 금빛·용암 줄 */
  {const cp=[],cc=[],r=rand(57);for(let s2=0;s2<11;s2++){const zc=-2.1-r()*4.6,xa=-24+r()*10,xb=L.W+20-r()*12,w=.05+r()*.11,amp=.5+r()*.7,ph=r()*6.3,fr=.08+r()*.06,br=1.05+r()*.45;
      let px=null;for(let x=xa;x<=xb;x+=1.1){const z=zc+Math.sin(x*fr+ph)*amp,y=gy(x,z)+.045;const a=[x,y,z-w],b=[x,y,z+w];if(px){cp.push(...px[0],...a,...px[1],...a,...a,...px[1],...px[1],...a,...b);for(let k=0;k<6;k++){const f=(k===2||k===3)?1.0:.6;cc.push(br*f,br*f*.5,br*f*.17)}}px=[a,b]}}
    const cg=new T.BufferGeometry;cg.setAttribute("position",new T.Float32BufferAttribute(cp,3));cg.setAttribute("color",new T.Float32BufferAttribute(cc,3));
    const cm=new T.Mesh(cg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));cm.name="skylook24";W3.group.add(cm);S.crack=cm;}

  /* ===== 8) 둑 위 소품: 보루 기둥·부서진 아치·황금 깃발·황금 더미·화염 불바·잔해·루비 수정 ===== */
  {const pl=[[],[],[]],ar0=[],ar1=[],ban=[],gold=[],braz=[],flame=[],rub=[],shard=[];
   for(let x=-14;x<L.W+16;x+=4.0+R()*4.4){const z=-3.1-R()*3.8,k=R()<.14?2:R()<.56?1:0,h=2.7+R()*1.35;pl[k].push({x,y:gy(x,z)-.07,z,s:h/PILLAR_H[k],w:.9+R()*.22,a:R()*6.3,k:.92+R()*.14})}
   for(let x=-10;x<L.W+14;x+=12.5+R()*8.5){const z=-4.4-R()*2.7,k=R()<.48?0:1,a=R()*.5-.25;(k?ar1:ar0).push({x,y:gy(x,z)-.07,z,s:.88+R()*.3,a:a,k:.94+R()*.14})}
   for(let x=-8;x<L.W+10;x+=10.5+R()*5.2){const z=-3.0-R()*2.4;ban.push({x,y:gy(x,z)-.06,z,s:.9+R()*.24,a:R()*.7-.35,k:.94+R()*.12})}
   for(let x=-6;x<L.W+10;x+=9.5+R()*8){const z=-2.7-R()*2.6;gold.push({x,y:gy(x,z)-.04,z,s:.82+R()*.4,a:R()*6.3,k:.95+R()*.12})}
   for(let x=3;x<L.W+6;x+=11+R()*7){const z=-2.5-R()*2.2,y=gy(x,z);braz.push({x,y,z,s:.92+R()*.22,a:R()*6.3,k:.92+R()*.12});flame.push({x,y:y+1.36*.92,z:z+.02,s:.85+R()*.32,a:R()*6.3,k:1});S.lspots.push([x,y+2.0,z+1.1,"#ffb057"])}
   for(let x=-12;x<L.W+14;x+=1.9+R()*2.5){const z=-2.0-R()*4.3;rub.push({x,y:gy(x,z)-.03,z,s:.52+R()*.72,a:R()*6.3,k:.86+R()*.22})}
   for(let x=-8;x<L.W+10;x+=5.5+R()*6){const z=-2.3-R()*3.8;shard.push({x,y:gy(x,z)-.02,z,s:.7+R()*.8,a:R()*6.3,k:1})}
   S.pil=[0,1,2].map(k=>pillarGeo(k,low?1:2));S.ar=[archGeo(0,low?1:2),archGeo(1,low?1:2)];S.ban=bannerGeo();S.gold=goldPileGeo();S.braz=brazierGeo(low?1:2);
   const facet=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
   pl.forEach((l,k)=>field(S.pil[k],facet,l,{cast:true,r:4,recv:false}));
   field(S.ar[0],facet,ar0,{cast:true,r:5,recv:false});field(S.ar[1],facet,ar1,{cast:true,r:5,recv:false});
   field(S.ban,S.leaf,ban,{cast:true,r:3,recv:false});field(S.gold,S.leaf,gold,{cast:true,r:2,recv:false});
   field(S.braz,facet,braz,{cast:true,r:2,recv:false});field(rubbleGeo(),rough,rub,{cast:true,r:1,recv:false});
   field(shardGeo(),emberM,shard,{r:1,recv:false});
   field(flameGeo(),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),flame,{r:1,recv:false});
   /* 발판 위 가장자리 잔해·루비 조각·금 부스러기: 뒤쪽 가장자리에만 두어 발밑과 적을 가리지 않는다 (1-1 과 같은 자리) */
   const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
   const peb=[],bit=[];
   for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(solid(x,y)&&!L.t[(y+1)*L.W+x]){const n=low?1:3;for(let k=0;k<n;k++)peb.push({x:x+R(),y:y+1.055,z:-.62+R()*.14,s:.2+R()*.22,a:R()*6.3,k:.95+R()*.2});if(R()<.36)peb.push({x:x+R(),y:y+1.03,z:.57,s:.15+R()*.15,a:R()*6.3,k:1.05});if(R()<.14)bit.push({x:x+R(),y:y+1.04,z:-.5+R()*.08,s:.5+R()*.28,a:R()*6.3,k:1})}
   field(rubbleGeo(),rough,peb,{r:1});field(shardGeo(),emberM,bit,{r:1,recv:false});
   /* 불바 위 불꽃 빛망울 (점 하나로 한 번에) */
   const hl=braz.map(p=>[p.x,p.y+1.52*p.s,p.z+.1,"#ffb45a"]);
   const hp=haloPoints(hl,2.4,.42);if(hp){hp.name="skylook24";hp.frustumCulled=false;W3.group.add(hp);S.haloM=[hp.material]}
  }
  /* 떠오르는 불씨와 금빛 반딧불(셰이더 점): 카메라를 따라오며 천천히 오른다 */
  {const N=low?64:150,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(79);for(let i=0;i<N;i++){p[i*3]=-11+r()*22;p[i*3+1]=r()*10;p[i*3+2]=-1.6-r()*6.4;sd[i]=r()}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
    const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()}},
      vertexShader:`attribute float aSeed;uniform float uT;varying float vA;varying float vS;void main(){vec3 p=position;p.y=mod(p.y+uT*(.30+.60*aSeed),10.0);p.x+=sin(uT*.7+aSeed*40.0)*.5;p.z+=cos(uT*.5+aSeed*30.0)*.3;vA=.45+.55*sin(uT*2.0+aSeed*25.0)*.5+.25;vS=aSeed;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((13.0+22.0*aSeed)/max(1.0,-mv.z),2.0,26.0);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform sampler2D uGlow;varying float vA;varying float vS;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);vec3 c=mix(vec3(1.0,.62,.3),vec3(1.0,.86,.52),step(0.58,vS));gl_FragColor=vec4(c*t.rgb,t.a*vA);}`});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook24 fire";W3.group.add(pts);S.fire=pts;S.fireM=pm;}
  /* 비스듬한 붉은 달빛 광선 */
  {const rp=[],ri=[];for(let i=0;i<20;i++){const x=i*10.5-8+R()*5,z=-2.2-R()*6,w=.8+R()*1.6,b=rp.length/3,h=11,dx=h*1.25;rp.push(x,13,z,x+w,13,z,x+dx+w*1.7,13-h,z,x+dx,13-h,z);ri.push(b,b+3,b+1,b+1,b+3,b+2)}
   const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));const uv=[];for(let i=0;i<20;i++)uv.push(0,1,1,1,1,0,0,0);rg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));rg.setIndex(ri);
   const ray=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin("#ff9a86")}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 c;varying vec2 vU;void main(){float e=sin(vU.x*3.1416);gl_FragColor=vec4(c*e*e*smoothstep(0.0,0.7,vU.y)*0.12,1.0);}"}));ray.name="skylook24 light";ray.frustumCulled=false;W3.group.add(ray)}
  /* 먼 보루 불빛 점(창·폭포·회랑) */
  {const hp=haloPoints(S.farSpots.slice(),4.6,.26);if(hp)add(hp,.93)}
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M;
  const V=(h,k)=>{const c=lin(h);if(k)c.multiplyScalar(k);return new T.Vector3(c.r,c.g,c.b)};
  /* 흑요석·진홍 성벽 돌 바닥: 어두운 흑요석 돌 사이로 금빛 틈 */
  const rock=stoneMat({a:V("#44204a"),b:V("#281644"),c:V("#7a2e54"),gap:V("#e8a83c",.78),w:.62,h:.5});
  /* 부서지는 벽돌: 진홍 금장 벽돌, 짙은 자줏빛 줄눈 */
  const brick=stoneMat({a:V("#b83450"),b:V("#7c2044"),c:V("#e85a70"),gap:V("#f4b84e",.78),w:.5,h:.3333});
  /* 끝의 돌기둥·문 위 돌: 흑요석 사암 */
  const slate=stoneMat({a:V("#543a66"),b:V("#34204c"),c:V("#845c88"),gap:V("#170f30"),w:.5,h:.36});
  const caps=[[],[],[]],R=rand(11);
  W3.group.traverse(o=>{if(!o.isInstancedMesh||(o.name||"").startsWith("skylook"))return;if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=rock;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  /* 금장 성벽 테두리 덮개: 1-1 잔디 덮개와 같은 자리·같은 높이 */
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5})});
  const old=W3.brickMat;for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old)m.material=brick}W3.brickMat=brick;
  /* 끝의 돌기둥·문 위 돌: 흑요석으로 */
  const st=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(!o.isInstancedMesh&&(m.map===st||m===M.chim))o.material=slate});
  /* 우상단 웃는 하늘 유령(ghastsky)은 이 그림체에서 불씨 연기 구름으로 바꾼다: 원래 메시는 숨긴다. 게임 로직·판정은 그대로 */
  try{if(!S.ghast||S.ghast.parent!==W3.group)S.ghast=null;if(!S.ghast)W3.group.children.forEach(o=>{if(!o||o===S.group||(o.name||"").startsWith("skylook")||!o.children||o.children.length!==1)return;const m=o.children[0];if(m&&m.scale&&Math.abs(m.scale.x-2.2)<.01&&m.position&&Math.abs(m.position.z+26)<.01){S.ghast=o}});if(S.ghast)S.ghast.visible=false}catch(e){}
  /* 보루 특수 블록(금빛 등불 8 · 불씨 덩이 7 · 영혼 흙 9)도 새 그림체로: 금빛 등불은 빛과 점광을 단다 */
  {const byT={7:[],8:[],9:[]};for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++){const v=L.t[y*L.W+x];if(byT[v])byT[v].push({x:x+.5,y:y+.5,z:0,s:1,k:1})}
   const tb=new T.BoxGeometry(1,1,1.2);
   const glowB=new T.MeshLambertMaterial({map:blockTex(8),emissive:lin("#ffcf5a"),emissiveMap:blockTex(8),emissiveIntensity:.95,roughness:.7});
   const emberB=new T.MeshLambertMaterial({map:blockTex(7),emissive:lin("#ff7a22"),emissiveMap:blockTex(7),emissiveIntensity:.44,roughness:.7});
   const soulB=new T.MeshLambertMaterial({map:blockTex(9),roughness:.95});
   if(byT[8].length){field(tb,glowB,byT[8],{r:1});byT[8].forEach(p=>{const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#ffd27a").multiplyScalar(1.2),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));gl.material.opacity=.45;gl.userData.base=.45;gl.position.set(p.x,p.y,p.z+.72);gl.scale.set(2.4,2.4,1);gl.name="skylook24";W3.group.add(gl);S.glows.push(gl);W3.lightSpots.push({x:p.x,y:p.y,z:1.0,col:16767010,i:2.3})})}
   if(byT[7].length)field(tb,emberB,byT[7],{r:1});
   if(byT[9].length)field(tb,soulB,byT[9],{r:1});}
  /* 용암 웅덩이: 매끈한 용암 그림으로 (움직임·높낮이·피해 판정은 게임 그대로) */
  S.lavaM=new T.MeshBasicMaterial({map:lavaTex(),color:lin("#ffffff").multiplyScalar(1.15),toneMapped:true});
  (W3.lavaMeshes||[]).forEach(o=>{o.m.material=S.lavaM;o.m.receiveShadow=false});
  /* 용암 바다: 붉은 달빛 아래 보루 성벽 사이로 넘실거린다 */
  const seaT=seaTex().clone();seaT.needsUpdate=true;seaT.wrapS=seaT.wrapT=T.RepeatWrapping;seaT.repeat.set(Math.round((L.W+160)/22),2);S.seaT=seaT;
  const sea=new T.Mesh(new T.PlaneGeometry(L.W+160,42),new T.MeshBasicMaterial({map:seaT,color:lin("#ffffff").multiplyScalar(1.12),toneMapped:true,fog:false}));
  sea.rotation.x=-Math.PI/2;sea.position.set(L.W/2,-.35,-27);sea.name="skylook24";W3.group.add(sea);S.sea=sea;
  /* 간헐천: 게임의 분출 높이·판정(게임 그대로)에 맞춰 보이는 기둥과 불빛만 새 그림체로 단다 */
  (L.geysers||[]).forEach(gz=>{const m=new T.Mesh(new T.BoxGeometry(.8,1,.8),S.lavaM);m.name="skylook24";m.position.set(gz.x,0,.22);m.visible=false;W3.group.add(m);gz.mesh=m;
    const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#ffb04a").multiplyScalar(1.35),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));gl.material.opacity=0;gl.position.set(gz.x,1.2,.6);gl.scale.set(2.4,2.4,1);W3.group.add(gl);gz.glow=gl});
  /* 보루 소품의 불빛이 게임 불빛 풀에 닿도록: 기존 점광은 조금 줄이고, 불바·금등불 점광을 더한다 */
  W3.lightSpots.forEach(s=>s.i*=.5);
  (S.lspots||[]).forEach(s=>{const a=parseInt(s[3].slice(1),16);W3.lightSpots.push({x:s[0],y:s[1],z:s[2],col:a,i:1.9})});
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#1c0e32");A.scene.fog.color.copy(lin("#3c1438"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#ffb0a0"));LT.moon.intensity=1.72;LT.hemi.color.copy(lin("#8a62ac"));LT.hemi.groundColor.copy(lin("#3e1630"));LT.hemi.intensity=.46;LT.amb.color.copy(lin("#4e3060"));LT.amb.intensity=.2;
  LT.key.color.copy(lin("#ffd4a8"));LT.key.intensity=.36;LT.rim.color.copy(lin("#ff8a5c"));LT.rim.intensity=1.1;A.renderer.toneMappingExposure=.92}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x;S.t+=1/60;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f+(l.m===S.cloud?((S.t*.06)%24):0)});S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  if(S.dots){S.dots.position.set(cx,A.camera.position.y-2,A.camera.position.z);if(S.dotM)S.dotM.uniforms.uT.value=S.t}
  if(S.ghast)S.ghast.visible=false;
  if(S.fire)S.fire.position.x=cx;
  if(S.fireM)S.fireM.uniforms.uT.value=S.t;
  if(S.lavaM&&S.lavaM.map){S.lavaM.map.offset.x=S.t*.03;S.lavaM.map.offset.y=Math.sin(S.t*.7)*.03}
  if(S.seaT){S.seaT.offset.x=S.t*.017;S.seaT.offset.y=Math.sin(S.t*.5)*.02}
  if(S.sea&&A.L)S.sea.position.y=(A.L.lavaY||.75)-1.0;
  if(S.fallT)S.fallT.offset.y=-(S.t*.22)%1;
  if(S.glows)for(let i=0;i<S.glows.length;i++){const g=S.glows[i];g.material.opacity=g.userData.base+.1*Math.sin(S.t*2.2+i*1.7)}
  if(S.haloM)for(let i=0;i<S.haloM.length;i++)S.haloM[i].opacity=.4+.08*Math.sin(S.t*2.4);
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+3;A.scene.fog.far=cam.d+54;hero()}
const GRADE={tint:[1.03,.955,.93],sat:1.12,con:1.12,vig:.28,bl:.44,th:.92,lift:[.006,0,.006]};

/* ---------- 표정과 옷 (1-1·2-1·2-2 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w24f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
  g.fillStyle=f.skin;g.fillRect(0,0,N,N);g.fillStyle=f.bangs;g.beginPath();g.moveTo(0,0);g.lineTo(N,0);
  g.lineTo(N,64);g.quadraticCurveTo(116,58,114,44);g.quadraticCurveTo(100,36,80,43);g.quadraticCurveTo(66,34,46,42);g.quadraticCurveTo(28,36,14,46);g.quadraticCurveTo(12,58,0,64);g.fill();
  g.lineCap=g.lineJoin="round";
  const arc=(x,y,r,a,b,w,c)=>{g.strokeStyle=c||ln;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()};
  const eye=(s,rx,ry)=>{rx*=big;ry*=big;const x=N/2+s*ex;g.fillStyle=f.ink;g.beginPath();g.ellipse(x,ey,rx,ry,0,0,6.2832);g.fill();
    if(L.iris){g.save();g.beginPath();g.ellipse(x,ey,rx-1.6,ry-1.6,0,0,6.2832);g.clip();const q=g.createLinearGradient(0,ey-ry*.2,0,ey+ry);q.addColorStop(0,f.ink);q.addColorStop(1,L.iris);g.fillStyle=q;g.fillRect(x-rx,ey-ry*.2,rx*2,ry*1.3);g.restore()}
    g.fillStyle="#fff";g.beginPath();g.arc(x-rx*.28,ey-ry*.36,rx*.4,0,6.2832);g.fill();g.beginPath();g.arc(x+rx*.36,ey+ry*.4,rx*.19,0,6.2832);g.fill()};
  const brow=(s,dy,t)=>{const x=N/2+s*ex;g.strokeStyle=ln;g.lineWidth=4;g.beginPath();g.moveTo(x-8,ey-20+dy+t*s*4);g.lineTo(x+8,ey-20+dy-t*s*4);g.stroke()};
  [-1,1].forEach(s=>{const x=N/2+s*ex;
    if(mood==="calm")eye(s,9.5,12);else if(mood==="focus"){eye(s,9.5,11);brow(s,2,1.1)}
    else if(mood==="surprise"){eye(s,12,14.5);brow(s,-4,0)}else if(mood==="smile")arc(x,ey+5,10.5,Math.PI*1.12,Math.PI*1.88,5.5);else if(mood==="blink")arc(x,ey-4,10,Math.PI*.16,Math.PI*.84,5);else if(mood==="sleepy")arc(x,ey-3,10,Math.PI*.14,Math.PI*.86,5);
    else{eye(s,9,10);g.fillStyle=f.skin;g.fillRect(x-13,ey-15,26,10);g.strokeStyle=ln;g.lineWidth=4;g.beginPath();g.moveTo(x-10,ey-5+s*1.5);g.lineTo(x+10,ey-5-s*1.5);g.stroke();brow(s,1,-1.2)}});
  g.fillStyle=f.cheek;g.globalAlpha=mood==="smile"?.9:.62;[-1,1].forEach(s=>{g.beginPath();g.ellipse(N/2+s*Math.min(50,ex+15),ey+20,10,6.5,0,0,6.2832);g.fill()});g.globalAlpha=1;
  const my=ey+24;if(mood==="smile"){g.fillStyle="#8c3b3b";g.beginPath();g.moveTo(N/2-12,my-3);g.quadraticCurveTo(N/2,my-.5,N/2+12,my-3);g.quadraticCurveTo(N/2+9,my+13,N/2,my+13);g.quadraticCurveTo(N/2-9,my+13,N/2-12,my-3);g.fill();g.fillStyle="#f08a84";g.beginPath();g.ellipse(N/2,my+9.5,6,3.4,0,0,6.2832);g.fill()}
  else if(mood==="surprise"){g.fillStyle="#8c3b3b";g.beginPath();g.ellipse(N/2,my+6,6,8,0,0,6.2832);g.fill()}else if(mood==="sulk")arc(N/2,my+12,9,Math.PI*1.2,Math.PI*1.8,4.5);else if(mood==="sleepy"){g.fillStyle="#8c3b3b";g.beginPath();g.ellipse(N/2,my+3,4,3.4,0,0,6.2832);g.fill()}else arc(N/2,my-5,9,Math.PI*.18,Math.PI*.82,4.5)})}
function soft(){return tex("w24-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w24-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w24-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk24!==1){u.lk24=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
      const put=(m,t)=>{if(!m)return;m.map=t;m.bumpMap=null;if(m.userData&&m.userData.baseMap)m.userData.baseMap=t;m.roughness=.8;m.needsUpdate=true};
      const HM=hd.material;put(HM[0],headSide());put(HM[1],headSide());put(HM[3],cloth("skin"));put(HM[4],faceTex("calm"));
      const AM=u.limbs.armL.children[0].material;put(AM[3],cloth("skin"));
      /* 색 의상(민트·노을·숲지기·바다·황금·불꽃·달빛)이면 paintOutfit7이 입힌 옷을 그대로 두고, 기본 바로 옷일 때만 룩 옷으로 덮어쓴다 */
      if((u.skin66||"baro")==="baro"){const BM=bd.material;put(BM[0],cloth("side"));put(BM[1],cloth("side"));put(BM[2],cloth("cap"));put(BM[3],cloth("pants"));put(BM[4],cloth("front"));put(BM[5],cloth("side"));
      put(AM[0],cloth("arm"));put(AM[2],cloth("cap"));const LM=u.limbs.legL.children[0].material;put(LM[0],cloth("leg"));put(LM[2],cloth("pants"));}
      F.ex="";F.m.visible=false}}
  const pl=A.pl;if(A.blob&&A.blob.material.map!==soft()){blob0=A.blob.material.map;A.blob.material.map=soft()}
  S.idle=pl&&Math.abs(pl.vx)<.002&&pl.ground&&A.state==="play"?S.idle+1:0;
  if(S.mood){F.mat.map=faceTex(S.mood);F.m.visible=true}else if(S.idle>420&&F.ex==="open"){F.mat.map=faceTex("sleepy");F.m.visible=true;S.slp=1}else if(S.slp){S.slp=0;F.m.visible=false;F.mat.map=faceTex("calm")}}

const api={on,world,after,tick,face53,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood:k=>{if(S)S.mood=k||null},state:()=>S};
return api}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W24=make(A);
  const is24=d=>!!d&&d.id==="2-4";
  return {
    on:d=>is24(d)?W24.on(d):m1.on(d),
    world:d=>{if(is24(d))W24.world(d);else m1.world(d)},
    after:d=>{if(is24(d)){try{m1.after(d)}catch(e){}W24.after(d)}else{W24.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W24.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W24.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W24.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W24.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W24.mood(k)},
    state:()=>W24.state()||(m1.state?m1.state():null)
  };
};
})();
