/* 2-2 '불꽃·이끼 숲' 새 그림체 (기본 켜짐 · ?look=off/?look=0/?look=classic 이면 예전 그림체)
   - js/jump-star-look.js 가 만든 window.JUMPLOOK 을 감싸, 2-2 에서만 이 모듈이 그린다. 1-1·1-2·2-1 은 기존 모듈이 그대로 그린다.
   - 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 아무것도 감싸지 않는다 → 예전 그림체 그대로다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 짙고 따뜻한 에메랄드/청록 이끼 숲 + 주황빛 불꽃·엠버·용암 틈새의 대비.
     이끼 덮인 고목·이끼 바위·따뜻한 불티 등불빛·멀리 화산빛 안개·부드러운 불꽃 잎 수관.
     버섯(1-2 피드백)·웃는 큰 블록 오브젝트(2-1 피드백)·V자 막대기 고목(2-1 피드백) 없음.
   - 파일을 따로 둔 까닭: jump-star-look.js(1-1·1-2), jump-star-look-w2.js(2-1) 와 충돌 없이 2-2 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="2-2";
/* 해: 왼쪽 앞 낮은 자리. 멀리 화산 너머로 지는 호박빛 해 */
const SUN=[-12,5.6,5.2];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#0c3a3e",skyMid:"#1d7a68",skyLow:"#ffb25e",skyHor:"#15584f",glow:"#ffe3a6",haze:"#d9915c",hazeCool:"#2a8a80",lit:"#fff0cc",shade:"#1c4b55"};
let S=null,blob0=null;
const texs={};

/* ---------- 모양 만들기 (1-1·2-1 새 그림체와 같은 합치기·칠하기) ---------- */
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
function tube(rt,rb,h,seg){return new T.CylinderGeometry(rt,rb,h,seg||6,1,false)}
function lathe(prof,seg){return new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(Math.max(.001,r),y)),seg||8)}
const FK=["position","normal","color","aFar"];
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};

/* ---------- 이끼 숲 소품: 자연스러운 나무 4종 · 이끼 바위 3종 · 수풀 · 풀 · 불꽃꽃 · 불씨 결정 ---------- */
/* kind 0: 이끼 참나무 — 밑동이 굵고 서서히 가늘어지는 줄기, 두 갈래 가지, 둥근 수관 덩이 */
/* kind 1: 오래된 갈림목 — 굵은 밑동에서 두 줄기가 자연스레 갈라져 서로 다른 높이의 수관 */
/* kind 2: 불꽃 잎 나무 — 그을린 줄기 위로 주황·금빛 잎 수관이 타오른다 */
/* kind 3: 이끼 덮인 고목 — 꼭대기가 부러진 굵은 밑동 + 가지 토막 + 머리 위 이끼 덩이와 새싹 */
const TH=[4.8,4.75,4.45,2.85];
function treeGeo(kind,d){
  const seg=d>1?9:6,parts=[],bA="#30251b",bB="#6b5136";
  const limb=(rt,rb,len,rz,rx,x,y,z)=>{const g=tube(rt,rb,len,seg);g.translate(0,len/2,0);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g};
  if(kind===0){
    parts.push(paint(lathe([[.47,0],[.39,.14],[.28,.5],[.23,1.15],[.18,1.9],[.145,2.45]],seg),bA,bB,0,2.4));
    parts.push(paint(limb(.08,.14,1.15,.72,.1,-.05,1.95,0),bA,bB,1.9,3));
    parts.push(paint(limb(.07,.13,.95,-.78,-.12,.05,2.1,0),bA,bB,1.9,3));
    const lo="#1a6244",hi="#7fd062";
    /* 여러 겹으로 둥글게 모인 수관: 꼭대기 돔 + 가운데 둘레 + 아래로 늘어진 잎 덩이 (납작한 모자처럼 보이지 않게) */
    [[1.0,0,3.62,0],[.84,-.92,3.12,.22],[.82,.94,3.16,-.18],[.76,.08,3.02,.84],[.74,-.02,3.0,-.84],[.64,-.5,2.72,.5],[.62,.52,2.75,-.48],[.66,.1,4.32,.04]].forEach(([r,x,y,z])=>parts.push(paint(ball(r,x,y,z,d,.97),lo,hi,2.25,4.9)));
    return merge(parts);
  }
  if(kind===1){
    parts.push(paint(lathe([[.55,0],[.45,.16],[.33,.55],[.28,1.1],[.25,1.55]],seg),bA,bB,0,1.7));
    parts.push(paint(limb(.1,.22,2.15,.36,.06,-.02,1.45,0),bA,bB,1.3,3.2));
    parts.push(paint(limb(.09,.19,1.95,-.40,-.05,.05,1.5,0),bA,bB,1.3,3.2));
    parts.push(paint(limb(.07,.12,1.25,.02,-.5,0,1.7,.12),bA,bB,1.6,3));
    const lo="#175f54",hi="#6ccfa8";
    [[.98,-.82,3.84,.02],[.95,.86,3.68,.1],[.9,.04,4.42,0],[.8,.06,3.35,.78],[.76,-.04,3.3,-.76],[.66,-.55,3.02,.42],[.64,.6,3.05,-.4]].forEach(([r,x,y,z])=>parts.push(paint(ball(r,x,y,z,d,.94),lo,hi,2.5,5.0)));
    return merge(parts);
  }
  if(kind===2){
    parts.push(paint(lathe([[.41,0],[.34,.14],[.25,.5],[.21,1.05],[.175,1.55]],seg),"#2c211c","#5c402e",0,1.7));
    parts.push(paint(limb(.07,.16,1.55,.52,.05,-.02,1.42,0),"#2c211c","#5c402e",1.3,2.8));
    parts.push(paint(limb(.07,.15,1.45,-.56,-.06,.04,1.46,0),"#2c211c","#5c402e",1.3,2.8));
    const lo="#a83a1c",hi="#ffe08a";
    [[.94,-.62,3.4,.02],[.9,.68,3.3,.08],[.86,.02,4.06,0],[.74,.06,3.08,.7],[.7,0,3.02,-.68],[.6,-.42,2.8,.48],[.58,.44,2.82,-.46]].forEach(([r,x,y,z])=>parts.push(paint(ball(r,x,y,z,d,.95),lo,hi,2.15,4.65)));
    return merge(parts);
  }
  /* kind 3: 이끼 덮인 고목 — 부러진 밑동 위로 둥근 이끼 덩이 세 겹 */
  parts.push(paint(lathe([[.52,0],[.42,.14],[.34,.5],[.3,1.3],[.27,1.85],[.35,2.1],[.21,2.28]],seg),"#2a3128","#6a5840",0,2.3));
  parts.push(paint(limb(.07,.13,.95,.95,.15,.06,1.5,0),"#2a3128","#6a5840",1.3,2.4));
  parts.push(paint(limb(.06,.1,.6,-1.15,-.1,-.04,1.1,0),"#2a3128","#6a5840",1,1.8));
  parts.push(paint(ball(.46,.01,2.32,.01,d,.86),"#2f8f58","#b6ef8a",1.95,2.82));
  parts.push(paint(ball(.34,.34,2.14,.1,d<2?0:1,.9),"#2f8f58","#a8e67a",1.95,2.55));
  parts.push(paint(ball(.32,-.32,2.12,-.06,d<2?0:1,.9),"#2f8f58","#a8e67a",1.95,2.5));
  parts.push(paint(ball(.26,.06,2.6,.06,d<2?0:1,.95),"#359a5c","#c4f29a",2.2,2.92));
  return merge(parts);
}
/* 이끼 바위: 청록빛 바위 위에 이끼 덩이 */
function rockGeo(kind,d){const parts=[];
  const rk=g=>paint(g,"#20404c","#6b9a94",0,1.7),ms=g=>paint(g,"#2f9558","#a8e87c",0,1.1);
  if(kind===0){parts.push(rk(chunk(.62,0,.42,0,d?1:0,.74)),rk(chunk(.4,.44,.3,.12,0,.78)),ms(ball(.5,.02,.8,.02,d?1:0,.5)));}
  else if(kind===1){parts.push(rk(chunk(.92,0,.62,0,d?1:0,.72)),rk(chunk(.52,-.7,.4,.2,0,.78)),rk(chunk(.44,.72,.36,-.1,0,.8)),ms(ball(.76,-.02,.95,.02,d?1:0,.48)),ms(ball(.4,-.68,.68,.22,0,.48)));}
  else{parts.push(rk(chunk(.62,0,.5,0,d?1:0,.9)),rk(chunk(.5,.08,1.45,.04,d?1:0,.9)),rk(chunk(.36,-.03,2.2,.02,0,.85)),ms(ball(.4,0,2.68,.02,d?1:0,.72)),ms(ball(.22,.16,1.98,.26,0,.62)));}
  return merge(parts);}
const bushGeo=()=>merge([ball(.55,0,.34,0,1,.82),ball(.4,.5,.26,.1,0,.82),ball(.38,-.48,.25,.06,0,.82),ball(.32,.08,.62,-.08,0,.8)].map(g=>paint(g,"#1b7248","#86d062",0,.95)));
function tuftGeo(){const r=rand(23),pos=[],col=[],lo=lin("#19624a"),mid=lin("#339a60"),hi=lin("#b6ea7e");
  for(let i=0;i<6;i++){const a=i/6*6.283+r()*.5,lean=.1+r()*.22,h=.18+r()*.2,w=.036,bx=Math.cos(a)*.055,bz=Math.sin(a)*.055,px=-Math.sin(a)*w,pz=Math.cos(a)*w,mx=bx+Math.cos(a)*lean*.45,mz=bz+Math.sin(a)*lean*.45;
    const P=[[bx-px,0,bz-pz],[bx+px,0,bz+pz],[mx+px*.8,h*.62,mz+pz*.8],[mx-px*.8,h*.62,mz-pz*.8],[bx+Math.cos(a)*lean,h,bz+Math.sin(a)*lean]];
    [[0,1,2,lo,lo,mid],[0,2,3,lo,mid,mid],[3,2,4,mid,mid,hi]].forEach(q=>{for(let k=0;k<3;k++){pos.push(...P[q[k]]);const c=q[k+3];col.push(c.r,c.g,c.b)}})}
  const g=new T.BufferGeometry,n=pos.length/3;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  g.setAttribute("normal",new T.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===1?1:0),3));return merge([g])}
/* 불꽃꽃: 작은 풀 줄기 위 주황·금빛 꽃잎 (버섯 아님) */
function emberFlowerGeo(){const ps=[paint(new T.CylinderGeometry(.012,.016,.26,5,1,true).translate(0,.13,0),"#1f6b4a","#4aa66a",0,.26)];
  for(let i=0;i<5;i++){const a=i/5*6.283;ps.push(paint(ball(.058,Math.cos(a)*.068,.29,Math.sin(a)*.068,-1,.55),"#ff7a2e","#ffe08a",.24,.36))}
  ps.push(paint(ball(.048,0,.31,0,-1,.8),"#ffd76a","#fff6c8",.27,.36));return merge(ps)}
function emberGeo(){const ps=[];
  [[0,.2,0,.17,.42],[.16,.11,.05,.12,.3],[-.13,.1,-.06,.11,.26],[.02,.09,.16,.09,.22]].forEach(([x,y,z,r,h])=>{const g=new T.OctahedronGeometry(r);g.scale(1,h/r*.75,1);g.translate(x,y+h*.42,z);ps.push(g)});
  return merge(ps.map(g=>paint(g,"#ff7a26","#fff0a0",0,.55)));}
/* 발판 윗면의 이끼 덮개: 앞 모서리가 둥글고 아래로 물결지며 늘어진다. 윗면 높이는 지금 덮개와 같다 */
const CAPG={top:"#3a8754",back:"#266650",lip:"#74c672",low:"#278060"};
function capGeo(v){const NX=8,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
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
    g.boundingSphere=new T.Sphere(new T.Vector3(),R+(o.r||1));/* field 안의 인스턴스는 중심 기준 상대 좌표로 넣는다 */
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook22";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}

/* ---------- 재질 ---------- */
/* 조약돌 셰이더(1-1·2-1 과 같은 셈): 돌 사이 틈을 따뜻한 엠버빛으로 둔다. 가까우면 돌마다 둥근 모서리, 멀면 고른 색으로 녹인다 */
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
  m.customProgramCacheKey=()=>"lookstonew22";return m}
/* 먼 풍경: 빛을 받지 않고, 해 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.55,0.25,vX)*0.9);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}

/* ---------- 용암·불빛 그림 ---------- */
function lavaTex(){if(texs.lava)return texs.lava;const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,"#ff4d1a");gr.addColorStop(.45,"#ff8a26");gr.addColorStop(1,"#ffc24a");g.fillStyle=gr;g.fillRect(0,0,256,128);
  const r=rand(31);for(let i=0;i<46;i++){const x=r()*256,y=r()*128,w=14+r()*46,h=4+r()*9;g.fillStyle=`rgba(${150+r()*40|0},${40+r()*30|0},${16+r()*12|0},${.25+r()*.3})`;g.beginPath();g.ellipse(x,y,w,h,r()*.5,0,6.3);g.fill()}
  for(let i=0;i<28;i++){const x=r()*256,y=r()*128,w=8+r()*30;g.fillStyle=`rgba(255,${220+r()*30|0},${120+r()*60|0},${.35+r()*.35})`;g.beginPath();g.ellipse(x,y,w,2+r()*4,0,0,6.3);g.fill()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return texs.lava=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,220,150,.7)");q.addColorStop(1,"rgba(255,140,60,0)");g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}
/* 넷허 블록 그림: 불씨 덩이(7)·빛 이끼 등불(8)·이끼 흙(9) */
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
function blockTex(kind){const k="w22b"+kind;if(texs[k])return texs[k];
  if(kind===7)return magmaTex(k,407,{A:"#4c2b31",B:"#371f2a",C:"#7b443d",L0:"#d9581e",L1:"#ff8b33",L2:"#ffd47a"});
  const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),r=rand(400+kind);
  if(kind===8){g.fillStyle="#1f4a3c";g.fillRect(0,0,64,64);for(let y=4;y<64;y+=12)for(let x=4;x<64;x+=12){g.fillStyle=(x+y)%24?"#b6f07a":"#ffd76a";g.fillRect(x,y,9,9);g.fillStyle="rgba(255,246,200,.55)";g.fillRect(x+2,y+2,4,4)}}
  else{g.fillStyle="#264a36";g.fillRect(0,0,64,64);for(let i=0;i<70;i++){const x=r()*64,y=r()*64,s=2+r()*5;g.fillStyle=["#3a6b4a","#2f5a40","#4f8a5a","#c98743","#e0a24a"][(r()*5)|0];g.fillRect(x,y,s,s)}}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=T.NearestFilter;A.keepTex(t);return texs[k]=t}

/* ---------- 뒤 풍경: 청록 밤하늘, 먼 화산빛 안개, 이끼 능선과 거대한 고목 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(2246);S={group:W3.group,layers:[],t:0,hero:null,glows:[]};
  W3.far.visible=false;
  const add=(m,follow,y)=>{m.name="skylook22";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f:follow,y:y||0,x:m.position.x});return m};
  /* 하늘: 위는 깊은 청록 밤, 지평선은 이끼빛 청록, 해 쪽은 화산의 호박빛 노을 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},h:{value:lin(PAL.skyHor)},s:{value:new T.Vector3(-.60,.14,-.78).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 h;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;float wf=1.0-smoothstep(-0.78,0.18,d.x);
vec3 lowc=mix(h,c,wf);vec3 k=mix(lowc,b,smoothstep(0.0,0.15,y));k=mix(k,a,smoothstep(0.11,0.42,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,3.2)*0.55);k+=g*(pow(q,9.0)*0.14+pow(q,44.0)*0.22+pow(q,320.0)*0.55);gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;add(sky,1);S.sky=sky;
  const far=farMat(),low=A.GQ&&A.GQ.level==="low";
  /* 먼 화산 줄기: 청록 그늘 아래에서 정상 쪽으로 이끼빛 → 호박빛. 두 곳 입구에서 불빛과 용암 줄이 흐른다 */
  const vpro=[[1.3,0],[1.14,.12],[.88,.3],[.66,.5],[.5,.68],[.37,.82],[.29,.92],[.21,.985],[.09,1.0],[0,1.006]];
  const vAt=(t)=>{for(let i=0;i<vpro.length-1;i++){if(t<=vpro[i+1][1]){const u=(t-vpro[i][1])/(vpro[i+1][1]-vpro[i][1]);return vpro[i][0]+(vpro[i+1][0]-vpro[i][0])*u}}return 0};
  const volc=[],volPos=[];
  for(let i=0;i<7;i++){const x=-86+i*29+R()*10,h=15+R()*8,r=13+R()*6,z=-110+R()*8,k=i===1||i===4;volPos.push({x,h,r,z,k});
    let g=new T.LatheGeometry(vpro.map(([rr,t])=>new T.Vector2(Math.max(.001,rr*r),t*h)),low&&!k?12:20);
    g=paintStops(g,[[0,"#12383f"],[h*.34,"#1c5658"],[h*.6,"#2c7566"],[h*.8,"#5f8f5e"],[h*.92,"#e69a4c"],[h,"#ffd78a"]]);
    g=farTag(g,.06,.55,h*.5);g.translate(x,0,z);volc.push(g);}
  add(new T.Mesh(merge(volc,FK),far),.93);
  /* 화산 입구·용암 줄은 hot 메시 하나로 합친다 */
  const smokeIdx=[];const hp=[],hc=[];const pushTri=(a,b,c,col)=>{hp.push(...a,...b,...c);for(let k=0;k<3;k++)hc.push(col[0],col[1],col[2])};
  volPos.forEach((v,i)=>{const {x,h,r,z}=v;if(v.k)smokeIdx.push([x,h,r,z]);const seed=rand(900+i);
    /* 빛깔: 화구 아래는 밝은 노랑, 흘러내릴수록 주황→붉은 주황 */
    const cAt=(u,k)=>{const c=new T.Color().copy(lin("#fff0b8")).lerp(lin("#ffa63c"),clamp(u*1.35,0,1)).lerp(lin("#ff6a20"),smooth(.55,1,u)*.9);return [c.r*k,c.g*k,c.b*k]};
    /* 굽이치는 중심선: 화구에서 산 아래로 내려가며 좌우로 자연스럽게 굽이친다 */
    const line=(t0,t1,a0,drift,ph1,ph2,amp)=>{const N=low?9:16,out=[];
      for(let k=0;k<=N;k++){const u=k/N,t=t0+(t1-t0)*u;
        const a2=clamp(a0+drift*u*u+amp*(.62*Math.sin(u*3.7+ph1)+.38*Math.sin(u*8.6+ph2))*Math.pow(u,.85),-.93,.93);
        const rr=r*vAt(t)*.995+.12;
        out.push([x+Math.sin(a2)*rr,t*h,z+Math.cos(a2)*rr+.55,u]);}
      return out};
    /* 중심선을 따라 너비가 변하는 띠: 화구는 가늘고, 아래로 갈수록 넓어졌다 좁아지기를 반복 */
    const ribbon=(cs,tint,w0,w1,ph)=>{let prev=null;
      for(let k=0;k<cs.length;k++){const c=cs[k],u=c[3],a=cs[Math.max(0,k-1)],b=cs[Math.min(cs.length-1,k+1)];
        let tx=b[0]-a[0],ty=b[1]-a[1];const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
        const nx=-ty,ny=tx,hw=r*(w0+(w1-w0)*Math.pow(u,1.45))*(.8+.34*Math.sin(u*9.2+ph))*.5;
        const pt=[[c[0]-nx*hw,c[1]-ny*hw,c[2]],[c[0]+nx*hw,c[1]+ny*hw,c[2]]],col=cAt(u,tint);
        if(prev){pushTri(prev[0],pt[0],prev[1],col);pushTri(pt[0],pt[1],prev[1],col)}prev=pt}};
    const s1=seed()*6.283,s2=seed()*6.283,s3=seed()*6.283,s4=seed()*6.283,a0=(seed()-.5)*.8,dr=(seed()<.5?-1:1)*(.12+seed()*.16);
    /* 주 줄기: 화구(t .96)에서 산 아래(t .14)까지 굽이치며 흐른다 */
    ribbon(line(.96,.14,a0,dr,s1,s2,.32),.8,.032,.105,s2);
    /* 곁가지: 중턱에서 갈라져 반대쪽으로 비스듬히 흐르다 더 일찍 멈추는 비대칭 갈래 */
    const bt0=.58-seed()*.08,bt1=.27+seed()*.06,side=dr<0?1:-1;
    const mAt=(t)=>{const u=(.96-t)/(.96-.14);return clamp(a0+dr*u*u+(.62*Math.sin(u*3.7+s1)+.38*Math.sin(u*8.6+s2))*Math.pow(u,.85),-.88,.88)};
    ribbon(line(bt0,bt1,mAt(bt0)+side*.05,side*(.28+seed()*.18),s3,s4,.16),.6,.02,.058,s3);
    if(!low&&v.k){const bt0b=.55+seed()*.05,bt1b=.24+seed()*.05;ribbon(line(bt0b,bt1b,mAt(bt0b)+side*.1,side*(.36+seed()*.2),s4,s3,.14),.48,.016,.04,s4)}
  });
  const hg=new T.BufferGeometry;hg.setAttribute("position",new T.Float32BufferAttribute(hp,3));hg.setAttribute("color",new T.Float32BufferAttribute(hc,3));
  add(new T.Mesh(hg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false})),.93);
  /* 화산 입구의 부드러운 불빛 한 점 */
  {const crt=new T.Group();crt.name="skylook22";const gm=new T.SpriteMaterial({map:glowTex(),color:lin("#ffcf7a").multiplyScalar(1.0),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false});
    volPos.forEach(v=>{if(!v.k)return;const sp=new T.Sprite(gm);sp.position.set(v.x,v.h*.975,v.z+.8);sp.scale.setScalar(v.r*1.2);crt.add(sp)});
    add(crt,.93);}
  /* 화산 연기 기둥: 두 큰 화산 위로 청록 안개구름이 솟는다 */
  const sm=[];smokeIdx.forEach(([x,h,r,z])=>{for(let j=0;j<7;j++){const t=j/6,x2=x+t*4.5+(j%2?1.2:-.9),y=h+1+t*11,s=(1.5+t*1.5)*r/15;
    sm.push(farTag(paint(ball(s,x2,y,z-.5,low?1:2,.85),"#1f4a56","#eeb07a",h+1,h+13),.02,.28,h+12))}});
  if(sm.length)add(new T.Mesh(merge(sm,FK),far),.90);
  /* 이끼 능선 세 줄: 멀수록 하늘빛이 섞이고, 능선마다 둥근 수관 덩이가 솟는다 */
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,16,7,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  /* 능선의 둥근 수관 덩이: 언덕 표면에 충분히 파묻어 땅에서 자연스럽게 솟게 한다 */
  const crown=(x,y,z,s,lo,hi,hz)=>farTag(paint(ball(s,x,y+s*.42,z,1,1.05),lo,hi,y,y+s*1.55),hz,.15,3);
  const row=(z,span,n,w,h,lo,hi,hz,mist,trees,tl,th)=>{const o=[];for(let i=0;i<n;i++){const x=-span+2*span*i/(n-1)+R()*5,k=.75+R()*.5,hh=h*k,ww=w*k;o.push(dome(x,-1,z,ww,hh,lo,hi,hz,mist,h*.95));
      for(let t=0;t<trees;t++){const u=(R()-.5)*1.24,yy=hh*Math.sqrt(Math.max(.05,1-u*u))-1.35-.28*Math.abs(u);o.push(crown(x+u*ww,yy,z+ww*.07,.72+R()*.78,tl,th,hz*.9))}}return o};
  add(new T.Mesh(merge(row(-64,92,9,18,8.4,"#1a5860","#358c80",.30,.92,low?3:5,"#17525a","#5fb298"),FK),far),.86);
  add(new T.Mesh(merge(row(-47,78,10,14,7.0,"#196254","#43a072",.24,.88,low?2:5,"#17584e","#80d08e"),FK),far),.72);
  add(new T.Mesh(merge(row(-32,150,20,10,4.4,"#18664c","#5fb866",.19,.76,low?2:4,"#165c48","#90d872"),FK),far),.52);
  /* 거대한 고목 실루엣: 능선 위로 솟은 큰 나무들. 몇 그루는 불꽃 잎(주황·금빛) 수관 */
  {const gs=[],fire=[false,true,false,false,true,false];
    const bigTree=(x,z,s,fr)=>{const w=s*.42,h=s,tA="#0f3a3a",tB="#286856";
      gs.push(paint(lathe([[1.15,0],[.86,.03],[.63,.2],[.47,.44],[.37,.66],[.29,.86],[.23,1.0]],9).scale(w,h,w).translate(x,-1,z),tA,tB,-1,h-1));
      const limb=(rz,r,px,py)=>{const g=tube(.1,r,s*.44,6);g.translate(0,s*.22,0);g.rotateZ(rz);g.translate(x+px,-1+py,z);gs.push(paint(g,tA,tB,-1,h-1))};
      limb(.66,s*.08,-.06,h*.7);limb(-.7,s*.075,.05,h*.72);
      const lo=fr?"#7f3a20":"#124a42",hi=fr?"#e6a04a":"#3f9a78";
      [[.44,-.34,.9],[.4,.36,.88],[.42,0,1.1],[.3,.02,.74],[.28,-.02,.58]].forEach(([rr,ox,oy])=>gs.push(paint(ball(s*rr,x+ox*s,-1+h*oy,z,low?1:2,.9),lo,hi,-1+h*.5,h*1.05)));
      };
    for(let i=0;i<6;i++){const x=-12+i*42+R()*14,z=-56+R()*8,s=3.2+R()*1.2;bigTree(x,z,s,fire[i])}
    gs.forEach(g=>farTag(g,.26,.30,12));
    add(new T.Mesh(merge(gs,FK),far),.62);}
  /* 높은 하늘의 안개구름: 아래는 청록, 해 쪽 윗면은 따뜻한 호박빛 */
  const puffs=[];for(let i=0;i<7;i++){const x=-96+i*32+R()*10,y=46+R()*8,s=1.5+R()*1.1,z=-124+R()*10;[[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.5,low?1:2,.72),"#2f6a66","#f0d2a0",y-s,y+s*1.2),.05,.22,52)))}
  S.cloud=add(new T.Mesh(merge(puffs,FK),far),.94);
  /* 가까운 이끼 둑: 발판 바로 뒤에서 살짝 꺼졌다가 먼 숲 쪽으로 기운다 */
  const gy=S.gy=(x,z)=>{const d=-z,b=1.62-.42*smooth(1,4.2,d),drop=smooth(4.4,10.2,d)*2.35,roll=(.27*smooth(1.5,4,d))*(Math.sin(x*.18+1.2)*.6+Math.sin(x*.42+z*.31)*.4);return b-drop+roll};
  const x0=-46,x1=L.W+46,NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.5,-5.8,-7,-8.3,-9.7,-11.2,-12.9,-14.8],pos=[],col=[],ix=[],g1=lin("#1a5a48"),g2=lin("#2f8a5c"),g3=lin("#7fc868"),g4=lin("#b8a04e"),c=new T.Color;
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const n=.5+.3*Math.sin(x*.41+z*.6)+.2*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.32*smooth(.55,1,.5+.5*Math.sin(x*.09+z*.14)));
    const em=smooth(.66,1,.5+.5*Math.sin(x*.21-z*.5+1));c.lerp(g4,em*.28);col.push(c.r,c.g,c.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  const leaf=new T.MeshLambertMaterial({vertexColors:true});S.leaf=leaf;
  const rough=new T.MeshLambertMaterial({vertexColors:true});S.rough=rough;
  const emberM=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#ff6a1c"),emissiveIntensity:.6});S.emberM=emberM;
  const ground=new T.Mesh(mg,leaf);ground.receiveShadow=true;ground.name="skylook22";W3.group.add(ground);S.ground=ground;
  /* 둑 앞 절벽: 아래로 갈수록 어둡게 두어 숲 아래가 깊어 보이게 */
  const sk=new T.PlaneGeometry(x1-x0,8,1,4),sp=sk.attributes.position,sc=[],s1=lin("#357a62"),s2=lin("#0c282c");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+4)/8,5));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
  const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-4,-1.02);skirt.name="skylook22";W3.group.add(skirt);
  /* 둑 위 이끼 틈 사이로 빛나는 용암 줄 */
  {const cp=[],cc=[],r=rand(55);for(let s2=0;s2<11;s2++){const zc=-2.1-r()*4.6,xa=-24+r()*10,xb=L.W+20-r()*12,w=.05+r()*.12,amp=.5+r()*.7,ph=r()*6.3,fr=.08+r()*.06,br=1.1+r()*.5;
      let px=null;for(let x=xa;x<=xb;x+=1.1){const z=zc+Math.sin(x*fr+ph)*amp,y=gy(x,z)+.045;const a=[x,y,z-w],b=[x,y,z+w];if(px){cp.push(...px[0],...a,...px[1],...a,...a,...px[1],...px[1],...a,...b);for(let k=0;k<6;k++){const f=(k===2||k===3)?1.0:.62;cc.push(br*f,br*f*.52,br*f*.16)}}px=[a,b]}}
    const cg=new T.BufferGeometry;cg.setAttribute("position",new T.Float32BufferAttribute(cp,3));cg.setAttribute("color",new T.Float32BufferAttribute(cc,3));
    const cm=new T.Mesh(cg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));cm.name="skylook22";W3.group.add(cm);S.crack=cm;}
  /* 나무 4종·이끼 바위 3종·수풀·불꽃꽃·불씨 결정. 101번째 칸(전쟁터 지대) 넘어가면 숲빛이 청록으로 옮겨간다 */
  const warpX=L.warpX||1e9;
  const tint=x=>x<warpX?new T.Color(1.06,1.0,.86):new T.Color(.84,1.02,1.08);
  const near=[[],[],[],[]],rock0=[],rock1=[],rock2=[],bush=[],tuft=[],flow=[],crys=[];
  for(let x=-14;x<L.W+16;x+=2.7+R()*3.5){const z=-3.0-R()*4.4,k=R()<.16?2:R()<.34?3:R()<.68?1:0,h=2.8+R()*2.0;near[k].push({x,y:gy(x,z)-.22,z,s:h/TH[k],w:.94+R()*.22,a:R()*6.3,k:.92+R()*.14,c:tint(x)})}
  for(let x=-12;x<L.W+14;x+=4.0+R()*5.2){const z=-2.4-R()*4.4,kk=R();if(kk<.42)rock0.push({x,y:gy(x,z)-.08,z,s:.5+R()*.6,a:R()*6.3,k:.9+R()*.18,c:tint(x)});else if(kk<.82)rock1.push({x,y:gy(x,z)-.1,z,s:.42+R()*.5,a:R()*6.3,k:.9+R()*.18,c:tint(x)});else rock2.push({x,y:gy(x,z)-.1,z,s:.5+R()*.45,a:R()*6.3,k:.9+R()*.16,c:tint(x)})}
  for(let x=-10;x<L.W+12;x+=9+R()*9){const z=-3.2-R()*3.6;rock2.push({x,y:gy(x,z)-.1,z,s:.7+R()*.55,a:R()*6.3,k:.9+R()*.16,c:tint(x)})}
  for(let x=-10;x<L.W+12;x+=1.6+R()*2.4){const z=-2.2-R()*4.2;bush.push({x,y:gy(x,z)-.05,z,s:.5+R()*.55,a:R()*6.3,k:.88+R()*.22,c:tint(x)})}
  for(let x=-8;x<L.W+10;x+=5+R()*6){const z=-2.3-R()*4;crys.push({x,y:gy(x,z)-.02,z,s:.7+R()*.8,a:R()*6.3})}
  for(let i=0;i<(low?210:520);i++){const x=-12+R()*(L.W+24),z=-1.15-Math.pow(R(),1.5)*5.2;tuft.push({x,y:gy(x,z)-.02,z,s:1+R()*.9,a:R()*6.3,k:.85+R()*.3,c:tint(x)})}
  for(let i=0;i<(low?46:110);i++){const x0=R()*L.W,n=2+(R()*3|0);for(let k=0;k<n;k++){const x=x0+(R()-.5)*1.4,z=-1.2-R()*2.6;flow.push({x,y:gy(x,z),z,s:.9+R()*.6,a:R()*6.3})}}
  S.tree=[0,1,2,3].map(k=>treeGeo(k,low?1:2));S.rock=[rockGeo(0,1),rockGeo(1,low?1:2),rockGeo(2,1)];
  near.forEach((l,k)=>field(S.tree[k],leaf,l,{cast:true,r:4,recv:false}));
  field(S.rock[0],rough,rock0,{cast:true,r:2,recv:false});field(S.rock[1],rough,rock1,{cast:true,r:4,recv:false});field(S.rock[2],rough,rock2,{cast:true,r:4,recv:false});
  field(bushGeo(),leaf,bush,{cast:true,r:2,recv:false});field(emberGeo(),emberM,crys,{r:1});field(emberFlowerGeo(),emberM,flow,{r:1,recv:false});
  /* 발판 위 이끼 풀·불꽃꽃·자갈: 뒤쪽 가장자리에만 두어 발밑과 적을 가리지 않는다 (1-1 과 같은 자리) */
  const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
  const peb=[];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(solid(x,y)&&!L.t[(y+1)*L.W+x]){const n=low?1:3;for(let k=0;k<n;k++)tuft.push({x:x+R(),y:y+1.05,z:-.62+R()*.16,s:.55+R()*.45,a:R()*6.3,k:.95+R()*.2});if(R()<.42)tuft.push({x:x+R(),y:y+1.02,z:.58,s:.38+R()*.24,a:R()*6.3,k:1.05});if(R()<.3)peb.push({x:x+R(),y:y+1.065,z:-.38+R()*.3,s:.1+R()*.13,a:R()*6.3,k:.9+R()*.2});if(R()<.14)flow.push({x:x+R(),y:y+1.04,z:-.5+R()*.08,s:.75+R()*.35,a:R()*6.3})}
  field(tuftGeo(),leaf,tuft,{r:1});field(S.rock[0],rough,peb,{r:1});
  /* 떠오르는 불티·반딧불(셰이더 점): 카메라를 따라오며 천천히 오른다. 주황 불티와 연두 반딧불이 섞인다 */
  {const N=low?64:150,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(77);for(let i=0;i<N;i++){p[i*3]=-11+r()*22;p[i*3+1]=r()*10;p[i*3+2]=-1.6-r()*6.4;sd[i]=r()}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
    const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()}},
      vertexShader:`attribute float aSeed;uniform float uT;varying float vA;varying float vS;void main(){vec3 p=position;p.y=mod(p.y+uT*(.30+.60*aSeed),10.0);p.x+=sin(uT*.7+aSeed*40.0)*.5;p.z+=cos(uT*.5+aSeed*30.0)*.3;vA=.45+.55*sin(uT*2.0+aSeed*25.0)*.5+.25;vS=aSeed;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((13.0+22.0*aSeed)/max(1.0,-mv.z),2.0,26.0);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform sampler2D uGlow;varying float vA;varying float vS;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);vec3 c=mix(vec3(1.0,.66,.26),vec3(.74,1.0,.56),step(0.62,vS));gl_FragColor=vec4(c*t.rgb,t.a*vA);}`});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook22 fire";W3.group.add(pts);S.fire=pts;S.fireM=pm;}
  /* 비스듬한 호박빛 햇살 */
  const rp=[],rc=[],ri=[];for(let i=0;i<20;i++){const x=i*10.5-8+R()*5,z=-2.2-R()*6,w=.8+R()*1.6,b=rp.length/3,h=11,dx=h*1.25;rp.push(x,13,z,x+w,13,z,x+dx+w*1.7,13-h,z,x+dx,13-h,z);rc.push(.55+R()*.45,0,0,1,0,0,0,1,0,0,1,0);ri.push(b,b+3,b+1,b+1,b+3,b+2)}
  const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));const uv=[];for(let i=0;i<20;i++)uv.push(0,1,1,1,1,0,0,0);rg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));rg.setIndex(ri);
  const ray=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin("#ffd596")}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 c;varying vec2 vU;void main(){float e=sin(vU.x*3.1416);gl_FragColor=vec4(c*e*e*smoothstep(0.0,0.7,vU.y)*0.11,1.0);}"}));ray.name="skylook22 light";ray.frustumCulled=false;W3.group.add(ray)}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M;
  const V=(h,k)=>{const c=lin(h);if(k)c.multiplyScalar(k);return new T.Vector3(c.r,c.g,c.b)};
  /* 이끼 돌 바닥: 에메랄드·청록 돌 사이로 따뜻한 엠버빛 틈 */
  const rock=stoneMat({a:V("#4a8f68"),b:V("#346f66"),c:V("#86bf6e"),gap:V("#e08a2c",1.02),w:.62,h:.5});
  /* 부서지는 벽돌: 101 전은 불꽃빛 호박 벽돌, 101 뒤는 청록 이끼 벽돌 */
  const brickEmber=stoneMat({a:V("#f2a24c"),b:V("#d87a3a"),c:V("#ffd07a"),gap:V("#5a2a18"),w:.5,h:.3333});
  const brickTeal=stoneMat({a:V("#57b08c"),b:V("#3a8a78"),c:V("#96e0b0"),gap:V("#1d4a44"),w:.5,h:.3333});
  /* 끝 기둥·문설주: 깊은 청록 사암 */
  const slate=stoneMat({a:V("#3f6a6a"),b:V("#2c4f54"),c:V("#6a9a8a"),gap:V("#142c30"),w:.5,h:.36});
  const caps=[[],[],[]],R=rand(9),warpX=L.warpX||1e9;
  W3.group.traverse(o=>{if(!o.isInstancedMesh||(o.name||"").startsWith("skylook"))return;if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=rock;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  /* 이끼 덮개: 1-1 잔디 덮개와 같은 자리·같은 높이. 왼쪽은 따뜻한 이끼, 오른쪽은 청록 이끼 */
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.93+R()*.1,c:x<warpX?new T.Color(1.16,.99,.72):new T.Color(.76,1.04,1.14)});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>field(capGeo(i),S.capM,l,{r:1.5}));
  const old=W3.brickMat;for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old)m.material=m.position.x<warpX?brickEmber:brickTeal}W3.brickMat=brickTeal;
  /* 끝의 돌기둥·문 위 돌: 청록 사암으로 */
  const st=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(!o.isInstancedMesh&&(m.map===st||m===M.chim))o.material=slate});
  /* 원래 넷허 블록 자리(마그마 7 · 빛돌 8 · 영혼흙 9)도 새 그림체로: 불씨 덩이 · 빛 이끼 등불 · 이끼 흙 */
  {const byT={7:[],8:[],9:[]};for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++){const v=L.t[y*L.W+x];if(byT[v])byT[v].push({x:x+.5,y:y+.5,z:0,s:1,k:1})}
   const tb=new T.BoxGeometry(1,1,1.2);
   const emberB=new T.MeshLambertMaterial({map:blockTex(7),emissive:lin("#ff7a22"),emissiveMap:blockTex(7),emissiveIntensity:.44,roughness:.7});
   const glowB=new T.MeshLambertMaterial({map:blockTex(8),emissive:lin("#ffe08a"),emissiveMap:blockTex(8),emissiveIntensity:.95,roughness:.7});
   const mossB=new T.MeshLambertMaterial({map:blockTex(9),roughness:.95});
   if(byT[7].length)field(tb,emberB,byT[7],{r:1});
   if(byT[8].length){field(tb,glowB,byT[8],{r:1});byT[8].forEach(p=>{const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#ffd27a").multiplyScalar(1.15),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));gl.material.opacity=.42;gl.userData.base=.42;gl.position.set(p.x,p.y,p.z+.7);gl.scale.set(2.1,2.1,1);gl.name="skylook22";W3.group.add(gl);S.glows.push(gl)})}
   if(byT[9].length)field(tb,mossB,byT[9],{r:1});}
  /* 용암 웅덩이: 매끈한 용암 그림으로 (움직임·높낮이·피해 판정은 게임 그대로) */
  S.lavaM=new T.MeshBasicMaterial({map:lavaTex(),color:lin("#ffffff").multiplyScalar(1.14),toneMapped:true});
  (W3.lavaMeshes||[]).forEach(o=>{o.m.material=S.lavaM;o.m.receiveShadow=false});
  /* 간헐천: 게임의 분출 높이·판정(게임 그대로)에 맞춰 보이는 기둥과 불빛만 새 그림체로 단다 */
  (L.geysers||[]).forEach(gz=>{const m=new T.Mesh(new T.BoxGeometry(.8,1,.8),S.lavaM);m.name="skylook22";m.position.set(gz.x,0,.22);m.visible=false;W3.group.add(m);gz.mesh=m;
    const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#ffb04a").multiplyScalar(1.35),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));gl.material.opacity=0;gl.position.set(gz.x,1.2,.6);gl.scale.set(2.4,2.4,1);W3.group.add(gl);gz.glow=gl});
  W3.lightSpots.forEach(s=>s.i*=.48);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#1a5248");A.scene.fog.color.copy(lin("#1e5a4e"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#ffd8a2"));LT.moon.intensity=1.95;LT.hemi.color.copy(lin("#7fd6c0"));LT.hemi.groundColor.copy(lin("#2f6a4c"));LT.hemi.intensity=.56;LT.amb.color.copy(lin("#5f8f8a"));LT.amb.intensity=.24;
  LT.key.color.copy(lin("#ffe0b0"));LT.key.intensity=.42;LT.rim.color.copy(lin("#7fe0c0"));LT.rim.intensity=1.05;A.renderer.toneMappingExposure=.97}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x;S.t+=1/60;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f+(l.m===S.cloud?((S.t*.05)%20):0)});S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  if(S.fire)S.fire.position.x=cx;
  if(S.fireM)S.fireM.uniforms.uT.value=S.t;
  if(S.lavaM&&S.lavaM.map){S.lavaM.map.offset.x=S.t*.03;S.lavaM.map.offset.y=Math.sin(S.t*.7)*.03}
  if(S.glows)for(let i=0;i<S.glows.length;i++){const g=S.glows[i];g.material.opacity=g.userData.base+.1*Math.sin(S.t*2.2+i*1.7)}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+1.5;A.scene.fog.far=cam.d+40;hero()}
const GRADE={tint:[1.0,1.035,1.005],sat:1.15,con:1.07,vig:.24,bl:.44,th:.94,lift:[0,.006,.004]};

/* ---------- 표정과 옷 (1-1·2-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w22f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w22-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w22-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w22-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk22!==1){u.lk22=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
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
  const W22=make(A);
  const is22=d=>!!d&&d.id==="2-2";
  return {
    on:d=>is22(d)?W22.on(d):m1.on(d),
    world:d=>{if(is22(d))W22.world(d);else m1.world(d)},
    after:d=>{if(is22(d)){try{m1.after(d)}catch(e){}W22.after(d)}else{W22.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W22.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W22.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W22.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W22.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W22.mood(k)},
    state:()=>W22.state()||(m1.state?m1.state():null)
  };
};
})();
