/* 2-1 '불타는 황무지' 새 그림체 (기본 켜짐 · ?look=off/?look=0/?look=classic 이면 예전 그림체)
   - js/jump-star-look.js 가 만든 window.JUMPLOOK 을 감싸, 2-1 에서만 이 모듈이 그린다. 1-1·1-2 는 그대로 1-1 모듈이 그린다.
   - 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 아무것도 감싸지 않는다 → 예전 그림체 그대로다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 1-1 새 그림체(합친 모양·조약돌 셰이더·먼 풍경 셰이더·표정/옷)를 황무지로 다시 칠해 쓴다:
     건조한 화산암·균열 용암·불씨·메마른 바위·붉은/호박빛 공기. 나무 대신 탄 자작나무(그을린 고목)·바위·자갈.
   - 파일을 따로 둔 까닭: jump-star-look.js 는 1-1·1-2 가 함께 고치는 파일이라 충돌을 줄이려고 2-1 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="2-1";
/* 해: 왼쪽 앞 낮은 자리. 붉은 노을 해 */
const SUN=[-13,6.2,5.6];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#342164",skyMid:"#c2456e",skyLow:"#ffb04a",glow:"#fff0c4",haze:"#f29a62",hazeCool:"#9a74ba",lit:"#ffe4bc",shade:"#584484"};
let S=null,blob0=null;
const texs={};

/* ---------- 모양 만들기 (1-1 새 그림체와 같은 합치기·칠하기) ---------- */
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
function tube(r0,r1,h,seg){return new T.CylinderGeometry(r0,r1,h,seg||1,1,false)}
/* 면이 꺾인 바위 덩이(납작하게 쓸 수 있게) */
function chunk(r,x,y,z,detail,sy){const g=(new T.IcosahedronGeometry(r,detail||0)).toNonIndexed();g.scale(1,sy||1,1);g.computeVertexNormals();g.translate(x||0,y||0,z||0);return g}
/* 그을린 고목 4종: 밑동이 굵고 위로 갈수록 가늘어지는 굽은 줄기 + 갈라지는 가지 + 둥근 탄 수관 덩이.
   예전 '막대기 두 개를 V자로 뻗은' 모양을 자연스러운 나무 실루엣으로 다듬었다. 불씨 고목은 가지 끝이 노랗게 빛난다 */
function snagGeo(kind,d){
  const seg=d>1?8:5,parts=[],darkA="#34283c",darkB="#7d5658",UP=new T.Vector3(0,1,0),Q=new T.Quaternion(),V=new T.Vector3,A=new T.Matrix4;
  /* 밑동 r0 -> 끝 r1 로 가늘어지는 열린 원통 한 마디. 제자리에서 밑동이 (x,y,z), 방향은 (dx,dy,dz). 끝 좌표를 돌려준다 */
  const limb=(x,y,z,dx,dy,dz,len,r0,r1,s)=>{const g=new T.CylinderGeometry(r1,r0,len,s||seg,1,true);g.translate(0,len/2,0);V.set(dx,dy,dz).normalize();Q.setFromUnitVectors(UP,V);g.applyMatrix4(A.makeRotationFromQuaternion(Q));g.translate(x,y,z);parts.push(g);
    return [x+V.x*len,y+V.y*len,z+V.z*len]};
  /* 땅을 붙잡는 밑동 벌어짐(굵은 밑동 + 옆으로 뻗은 뿌리돌기) */
  const roots=()=>{limb(0,0,0,0,1,0,.42,.34,.21);limb(0,0,0,-.6,.8,.04,.4,.15,.055);limb(0,0,0,.58,.82,-.03,.38,.14,.05)};
  /* 둥근 탄 수관 덩이: 큰 덩이만 조금 더 둥글게, 작은 덩이는 가벼운 20면체 */
  const clump=(r,x,y,z)=>parts.push(chunk(r,x,y,z,(d>1&&r>=.5)?1:0,.86));
  const embers=[];
  if(kind===0){/* 칠흑 소나무형 한 줄기 고목: 굽은 줄기 + 좌우로 갈라지는 가지 + 둥근 탄 수관 */
    roots();
    const t1=limb(0,.3,0,.08,1,.02,1.2,.2,.13);
    const t2=limb(t1[0],t1[1],t1[2],.24,1,.04,1.05,.13,.085);
    const t3=limb(t2[0],t2[1],t2[2],-.14,1,0,.85,.085,.05);
    const b1=limb(t1[0]*.35,t1[1]*.85,0,-.78,.72,.04,.82,.075,.036);
    const b1t=limb(b1[0],b1[1],b1[2],-.32,.95,-.04,.5,.036,.014);
    const b2=limb(t2[0],t2[1]-.32,t2[2],.76,.7,.03,.92,.068,.033);
    const b2t=limb(b2[0],b2[1],b2[2],.34,.95,.05,.55,.033,.013);
    const b3=limb(t2[0],t2[1]+.28,t2[2],-.5,.86,-.05,.5,.045,.02);
    clump(.62,t3[0]+.02,t3[1]+.05,0);
    clump(.46,b2t[0]-.02,b2t[1]+.14,.05);
    clump(.42,b2[0]+.12,b2[1]+.12,.02);
    clump(.4,b1t[0],b1t[1]+.14,.02);
    clump(.34,b3[0],b3[1]+.08,-.04);
  }
  else if(kind===1){/* 두 갈래 고목: 굵은 밑동에서 비스듬히 둘로 갈라져 각각 가지와 둥근 탄 수관 */
    roots();
    const t=limb(0,.32,0,.05,1,0,1.4,.22,.15);
    const a=limb(t[0],t[1]-.06,t[2],.38,1,.04,1.25,.14,.085);
    const b=limb(t[0],t[1]-.06,t[2],-.44,1,-.05,1.12,.12,.065);
    const ab=limb(a[0]-.08,a[1]-.58,a[2],.68,.78,.03,.78,.065,.03);
    const abt=limb(ab[0],ab[1],ab[2],.22,.98,0,.45,.03,.012);
    const bb=limb(b[0]+.07,b[1]-.5,b[2],-.7,.76,-.04,.7,.06,.028);
    const bbt=limb(bb[0],bb[1],bb[2],-.28,.96,0,.42,.028,.012);
    clump(.6,a[0]+.02,a[1]+.1,a[2]);
    clump(.48,abt[0],abt[1]+.12,abt[2]+.02);
    clump(.4,ab[0]+.08,ab[1]+.08,ab[2]);
    clump(.56,b[0]-.02,b[1]+.1,b[2]);
    clump(.42,bbt[0],bbt[1]+.1,bbt[2]);
    clump(.38,t[0]+.05,t[1]+.3,t[2]+.02);
  }
  else if(kind===2){/* 타 버린 수관: 굽은 줄기 위로 둥근 탄 잎 덩이가 풍성하게 얹힌 모습 */
    roots();
    const t1=limb(0,.28,0,-.05,1,.02,1.05,.2,.14);
    const t2=limb(t1[0],t1[1],t1[2],.1,1,.03,.95,.14,.1);
    const b=limb(t1[0],t1[1]-.05,t1[2],.65,.76,.02,.72,.065,.03);
    clump(.82,t2[0],t2[1]+.45,0);
    clump(.6,t2[0]-.62,t2[1]+.08,.05);
    clump(.62,t2[0]+.64,t2[1]+.1,-.05);
    clump(.55,t2[0]+.08,t2[1]+1.05,0);
    clump(.46,b[0]+.1,b[1]+.08,.04);
    clump(.42,t2[0]-.28,t2[1]-.24,.42);
    clump(.4,t2[0]+.32,t2[1]-.28,-.4);
  }
  else{/* 불씨 고목: 굽은 줄기·자연스러운 가지 분기·작은 탄 수관, 가지 끝마다 작은 불티 */
    roots();
    const t1=limb(0,.28,0,.04,1,.02,1.15,.19,.125);
    const t2=limb(t1[0],t1[1],t1[2],-.2,1,-.02,.95,.125,.07);
    const b1=limb(t1[0]+.03,t1[1]-.1,t1[2],.8,.7,.02,.95,.07,.032);
    const b1t=limb(b1[0],b1[1],b1[2],.32,.95,0,.55,.032,.013);
    const b2=limb(t2[0],t2[1]-.28,t2[2],-.72,.78,-.03,.9,.062,.028);
    const b2t=limb(b2[0],b2[1],b2[2],-.28,.95,0,.5,.028,.012);
    const b3=limb(t2[0],t2[1],t2[2],.22,1,0,.78,.05,.022);
    const b3t=limb(b3[0],b3[1],b3[2],-.42,.9,.05,.4,.022,.01);
    const b3s=limb(b3[0],b3[1]-.12,b3[2],.56,.84,-.05,.4,.022,.01);
    clump(.34,b2[0],b2[1]+.08,b2[2]);
    clump(.32,b1[0]+.12,b1[1]+.1,b1[2]);
    clump(.3,t2[0]-.02,t2[1]-.05,t2[2]+.35);
    embers.push(b1t,b2t,b3t,b3s);
  }
  const base=merge(parts.map(g=>paint(g,darkA,darkB,0,3.4)));
  if(kind!==3)return base;
  const em=embers.map(([x,y,z])=>{const g=new T.OctahedronGeometry(.105).toNonIndexed();g.scale(1,1.5,1);g.translate(x,y+.04,z);g.computeVertexNormals();return paint(g,"#ff6a1c","#ffc458",y-.11,y+.19)});
  return merge([base,...em]);}
/* 메마른 바위·화산암 주상절리: 면이 꺾인 화산암 덩이 */
function rockGeo(kind,d){const parts=[];
  if(kind===0){parts.push(chunk(.62,0,.4,0,d?1:0,.72),chunk(.4,.46,.28,.12,0,.78));}
  else if(kind===1){parts.push(chunk(.92,0,.6,0,d?1:0,.72),chunk(.52,-.7,.38,.2,0,.78),chunk(.42,.7,.34,-.1,0,.8));}
  else{/* 육각 기둥 다발 */
    const col=(r0,r1,h,x,z,ry)=>{const g=(new T.CylinderGeometry(r0,r1,h,6,1)).toNonIndexed();g.computeVertexNormals();g.rotateY(ry||0);g.translate(x,h/2-.02,z);return g};
    for(let i=0;i<5;i++){const a=i*1.256,x=Math.cos(a)*.3,z=Math.sin(a)*.22,h=1.35+((i*37)%5)*.4;parts.push(col(.19,.23,h,x,z,i*.7))}
    parts.push(col(.22,.26,2.75,0,0,0));}
  const ps=parts.map(g=>{const c=g.attributes.position.count,col=new Float32Array(c*3),a=lin(kind===2?"#332a4a":"#4e3a5a"),b=lin(kind===2?"#7e6378":"#b08272"),t=new T.Color;
    for(let i=0;i<c;i++){const y=g.attributes.position.getY(i);t.copy(a).lerp(b,clamp(y/1.9,0,1));col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}g.setAttribute("color",new T.BufferAttribute(col,3));return g});
  return merge(ps);}
const bushGeo=()=>merge([ball(.55,0,.34,0,1,.82),ball(.4,.5,.26,.1,0,.82),ball(.38,-.48,.25,.06,0,.82),ball(.32,.08,.62,-.08,0,.8)].map(g=>paint(g,"#8a5a3a","#e2b46a",0,.95)));
function tuftGeo(){const r=rand(23),pos=[],col=[],lo=lin("#9c6a34"),mid=lin("#cf9546"),hi=lin("#f4d27e");
  for(let i=0;i<8;i++){const a=i/8*6.283+r()*.5,lean=.1+r()*.22,h=.18+r()*.2,w=.036,bx=Math.cos(a)*.055,bz=Math.sin(a)*.055,px=-Math.sin(a)*w,pz=Math.cos(a)*w,mx=bx+Math.cos(a)*lean*.45,mz=bz+Math.sin(a)*lean*.45;
    const P=[[bx-px,0,bz-pz],[bx+px,0,bz+pz],[mx+px*.8,h*.62,mz+pz*.8],[mx-px*.8,h*.62,mz-pz*.8],[bx+Math.cos(a)*lean,h,bz+Math.sin(a)*lean]];
    [[0,1,2,lo,lo,mid],[0,2,3,lo,mid,mid],[3,2,4,mid,mid,hi]].forEach(q=>{for(let k=0;k<3;k++){pos.push(...P[q[k]]);const c=q[k+3];col.push(c.r,c.g,c.b)}})}
  const g=new T.BufferGeometry,n=pos.length/3;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  g.setAttribute("normal",new T.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===1?1:0),3));return merge([g])}
/* 불티 결정: 뾰족한 주황·노랑 조각 */
function emberGeo(){const ps=[];
  [[0,.2,0,.17,.42],[.16,.11,.05,.12,.3],[-.13,.1,-.06,.11,.26],[.02,.09,.16,.09,.22]].forEach(([x,y,z,r,h])=>{const g=new T.OctahedronGeometry(r);g.scale(1,h/r*.75,1);g.translate(x,y+h*.42,z);ps.push(g)});
  return merge(ps.map(g=>paint(g,"#ff7a26","#fff0a0",0,.55)));}
/* 잔디 덮개 자리의 '굳은 용암 껍질': 윗면은 따뜻한 바위, 앞 가장자리는 굳다가 다시 주황빛으로 녹아내린다 */
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin("#b36648"),back=lin("#7c4a4a"),lip=lin("#e89a5c"),low=lin("#ff8f3e"),edge=lin("#d97a4c");
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,edge],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3,R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook2";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}

/* ---------- 재질 ---------- */
/* 조약돌 셰이더(1-1 것과 같은 셈): 돌 사이 틈을 용암빛으로 둔다. 가까우면 돌마다 둥근 모서리, 멀면 고른 색으로 녹인다 */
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
  m.customProgramCacheKey=()=>"lookstonew2";return m}
/* 먼 풍경: 빛을 받지 않고, 해 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.75);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 불티·용암 그림 ---------- */
function lavaTex(){if(texs.lava)return texs.lava;const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,"#ff4d1a");gr.addColorStop(.45,"#ff8a26");gr.addColorStop(1,"#ffc24a");g.fillStyle=gr;g.fillRect(0,0,256,128);
  const r=rand(31);for(let i=0;i<46;i++){const x=r()*256,y=r()*128,w=14+r()*46,h=4+r()*9;g.fillStyle=`rgba(${150+r()*40|0},${40+r()*30|0},${16+r()*12|0},${.25+r()*.3})`;g.beginPath();g.ellipse(x,y,w,h,r()*.5,0,6.3);g.fill()}
  for(let i=0;i<28;i++){const x=r()*256,y=r()*128,w=8+r()*30;g.fillStyle=`rgba(255,${220+r()*30|0},${120+r()*60|0},${.35+r()*.35})`;g.beginPath();g.ellipse(x,y,w,2+r()*4,0,0,6.3);g.fill()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return texs.lava=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,220,150,.7)");q.addColorStop(1,"rgba(255,140,60,0)");g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}
/* 황무지 특수 블록 그림: 마그마(7)·빛나는 돌(8)·소울 샌드(9) */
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
function blockTex(kind){const k="w2b"+kind;if(texs[k])return texs[k];
  if(kind===7)return magmaTex(k,307,{A:"#4f2d2a",B:"#3a2024",C:"#7c4634",L0:"#d9581e",L1:"#ff8b33",L2:"#ffd47a"});
  const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),r=rand(300+kind);
  if(kind===8){g.fillStyle="#3a2612";g.fillRect(0,0,64,64);for(let y=4;y<64;y+=12)for(let x=4;x<64;x+=12){g.fillStyle=(x+y)%24?"#ffe08a":"#ffb44a";g.fillRect(x,y,9,9);g.fillStyle="rgba(255,250,220,.6)";g.fillRect(x+2,y+2,4,4)}}
  else{g.fillStyle="#3e2a20";g.fillRect(0,0,64,64);for(let i=0;i<80;i++){const x=r()*64,y=r()*64,s=2+r()*4;g.fillStyle=["#4f3628","#33201a","#5c4032","#2a1a14"][(r()*4)|0];g.fillRect(x,y,s,s)}
    g.fillStyle="#1c100c";g.beginPath();g.ellipse(20,24,5,6,0,0,6.3);g.fill();g.beginPath();g.ellipse(44,24,5,6,0,0,6.3);g.fill();
    g.strokeStyle="#1c100c";g.lineWidth=4;g.lineCap="round";g.beginPath();g.moveTo(16,46);g.quadraticCurveTo(32,54,48,46);g.stroke();
    g.fillStyle="rgba(255,220,170,.10)";g.fillRect(0,0,64,3)}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=T.NearestFilter;A.keepTex(t);return texs[k]=t}

/* ---------- 뒤 풍경: 붉은/호박빛 하늘, 화산 능선, 용암 바다, 메사(평정산), 탄 고목 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(3307);S={group:W3.group,layers:[],t:0,hero:null,glows:[]};
  W3.far.visible=false;
  const add=(m,follow,y)=>{m.name="skylook2";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f:follow,y:y||0,x:m.position.x});return m};
  /* 하늘: 위는 연기 낀 자줏빛, 지평선은 호박빛. 해 쪽에 노을 번짐 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},s:{value:new T.Vector3(-.50,.15,-.85).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(0.0,0.14,y));k=mix(k,a,smoothstep(0.10,0.38,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,4.0)*0.6);k+=g*(pow(q,10.0)*0.2+pow(q,60.0)*0.3+pow(q,400.0)*0.6);gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;add(sky,1);S.sky=sky;
  const far=farMat(),low=A.GQ&&A.GQ.level==="low";
  /* 먼 화산 줄기: 자줏빛 아래, 정상 쪽은 살구빛. 입구와 흘러내린 용암은 따로 빛난다 */
  const vpro=[[1.3,0],[1.14,.12],[.88,.3],[.66,.5],[.5,.68],[.37,.82],[.29,.92],[.21,.985],[.09,1.0],[0,1.006]];
  const vAt=(t)=>{for(let i=0;i<vpro.length-1;i++){if(t<=vpro[i+1][1]){const u=(t-vpro[i][1])/(vpro[i+1][1]-vpro[i][1]);return vpro[i][0]+(vpro[i+1][0]-vpro[i][0])*u}}return 0};
  const volc=[],volPos=[];
  for(let i=0;i<8;i++){const x=-88+i*25+R()*9,h=22+R()*12,r=14+R()*7,z=-102+R()*8,k=i===1||i===5;volPos.push({x,h,r,z,k});
    let g=new T.LatheGeometry(vpro.map(([rr,t])=>new T.Vector2(Math.max(.001,rr*r),t*h)),low&&!k?12:20);
    g=paintStops(g,[[0,"#533a70"],[h*.28,"#84467e"],[h*.54,"#bd5a7e"],[h*.74,"#e67c6c"],[h*.89,"#ffab62"],[h,"#ffd98a"]]);
    g=farTag(g,.06,.55,h*.5);g.translate(x,0,z);volc.push(g);}
  add(new T.Mesh(merge(volc,FK),far),.93);
  /* 화산 입구·용암줄은 hot 메시 하나로 합친다 */
  const smokeIdx=[];
  const hp=[],hc=[];const pushTri=(a,b,c,col)=>{hp.push(...a,...b,...c);for(let k=0;k<3;k++)hc.push(col[0],col[1],col[2])};
  volPos.forEach((v,i)=>{const {x,h,r,z}=v;if(v.k)smokeIdx.push([x,h,r,z]);const seed=rand(900+i);
    const cAt=t=>{const c=new T.Color().copy(lin("#d9410f")).lerp(lin("#ff8f30"),t);return [c.r*.9,c.g*.9,c.b*.9]};
    for(let j=0;j<(low?1:2);j++){const ang=(seed()-.5)*.9,t0=.9,t1=.22,steps=6;let prev=null;
      for(let s2=0;s2<=steps;s2++){const t=t0+(t1-t0)*s2/steps,y=t*h,rr=r*vAt(t)+.15,a2=ang+Math.sin(t*8+seed()*2.5)*.09,ax=x+Math.sin(a2)*rr,az=z+Math.cos(a2)*rr+.5;
        const w=r*.04*(1.1-t*.5),tx=Math.cos(a2)*w,tz=-Math.sin(a2)*w,pt=[[ax-tx,y,az-tz],[ax+tx,y,az+tz]],col=cAt(s2/steps);
        if(prev){pushTri(prev[0],pt[0],prev[1],col);pushTri(pt[0],pt[1],prev[1],col)}
        prev=pt}}
  });
  const hg=new T.BufferGeometry;hg.setAttribute("position",new T.Float32BufferAttribute(hp,3));hg.setAttribute("color",new T.Float32BufferAttribute(hc,3));
  add(new T.Mesh(hg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false})),.93);
  /* 화산 입구의 부드러운 불빛 한 점 */
  {const crt=new T.Group();crt.name="skylook2";const gm=new T.SpriteMaterial({map:glowTex(),color:lin("#ffd27a").multiplyScalar(1.35),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false});
    volPos.forEach(v=>{if(!v.k)return;const sp=new T.Sprite(gm);sp.position.set(v.x,v.h*.975,v.z+.8);sp.scale.setScalar(v.r*1.5);crt.add(sp)});
    add(crt,.93);}
  /* 화산 연기 기둥: 두 큰 화산 위로 자줏빛 뭉게구름이 솟는다 */
  const sm=[];smokeIdx.forEach(([x,h,r,z])=>{for(let j=0;j<6;j++){const t=j/5,x2=x+t*5+(j%2?1.6:-1.2),y=h+1+t*12,s=(2.6+t*2.8)*r/15;
    sm.push(farTag(paint(ball(s,x2,y,z-.5,low?1:2,.82),"#5f3f6c","#d18a84",h+1,h+13),.02,.30,h+12))}});
  if(sm.length)add(new T.Mesh(merge(sm,FK),far),.90);
  /* 먼 안개 능선 한 줄 */
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,24,9,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const row=(z,span,n,w,h,lo,hi,hz,mist,trees,tl,th)=>{const o=[];for(let i=0;i<n;i++){const x=-span+2*span*i/(n-1)+R()*5,k=.75+R()*.5,hh=h*k,ww=w*k;o.push(dome(x,-1,z,ww,hh,lo,hi,hz,mist,h*.95));
      for(let t=0;t<trees;t++){const u=(R()-.5)*1.5,yy=hh*Math.sqrt(Math.max(0,1-u*u))-1.3;o.push(farTag(paint(ball(.7+R()*.75,x+u*ww,yy,z+ww*.12,low?1:2,1.1),tl,th,yy,yy+2.4),hz*.9,.2,4))}}return o};
  add(new T.Mesh(merge(row(-62,86,10,16,9,"#624682","#b6628a",.08,.72,0),FK),far),.86);
  /* 메사(평정산) 두 줄: 테라코타 층색 */
  const mesaAt=(x,z,r,h)=>{const P=[[1.34,0],[1.26,.1],[1.16,.3],[1.07,.5],[1.01,.58],[.94,.66],[.89,.8],[.82,.88],[.64,.94],[.34,.975],[0,.985]].map(([rr,t])=>new T.Vector2(Math.max(.001,rr*r),t*h));
    let g=new T.LatheGeometry(P,14);g=paintStops(g,[[0,"#563a6a"],[h*.24,"#84446a"],[h*.48,"#bd585a"],[h*.6,"#a44a58"],[h*.78,"#d87656"],[h,"#f2a05e"]]);g=farTag(g,.06,.55,h*.7);g.translate(x,0,z);return g};
  {const o=[];for(let i=0;i<9;i++){const x=-70+i*24+R()*10,r=5.5+R()*3.6,h=7+R()*4.6,z=-52+R()*6;o.push(mesaAt(x,z,r,h));
      if(R()<.55){const u=R()*r*.5-0;o.push(farTag(paint(chunk(1.3+R()*1.2,x+(R()-.5)*r,h+.9,z+.6,low?1:2,.9),"#5c3d66","#d68a6c",h,h+3),.05,.5,h*.7))}}
    add(new T.Mesh(merge(o,FK),far),.80);}
  {const o=[];for(let i=0;i<8;i++){const x=-52+i*20+R()*8,r=3+R()*2.2,h=3.6+R()*2.8,z=-37+R()*4.5;o.push(mesaAt(x,z,r,h));
      if(R()<.5){o.push(farTag(paint(chunk(.8+R()*.8,x+(R()-.5)*r,h+.5,z,low?1:2,.9),"#583a62","#db8e6c",h,h+2.4),.05,.5,h*.6))}}
    add(new T.Mesh(merge(o,FK),far),.66);}
  /* 높은 하늘의 재구름 */
  const puffs=[];for(let i=0;i<9;i++){const x=-84+i*20+R()*8,y=i%3?34+R()*7:43+R()*8,s=2.2+R()*1.6,z=-90+R()*12;[[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.5,2,.8),"#cf8b82","#ffe6c0",y-s,y+s*1.3),.07,.28,38)))}
  /* 낮게 흐르는 화산재 연기 구름: 예전 하늘 유령(웃는 큐브) 자리를 대신한다. 위쪽 하늘을 천천히 지나간다 */
  {const AR=rand(8812);for(let i=0;i<8;i++){const x=-30+i*9+AR()*4,y=11.5+((i*37)%5)*.34+AR()*1.1,s=1.2+AR()*.6,z=-26-AR()*6;
    [[-1.8,.02,.62],[-.78,.32,.9],[.28,.52,1.12],[1.32,.2,.86],[2.18,0,.58]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(AR()-.5)*s*.5,1,.78),"#4b3156","#a4665f",y-1.2,y+s*1.4),.05,.42,y+s*1.7)))}}
  S.cloud=add(new T.Mesh(merge(puffs,FK),far),.94);
  /* 가까운 황무지 둑: 발판 바로 뒤에서 살짝 꺼졌다가 용암 바다 쪽으로 기운다 */
  const gy=S.gy=(x,z)=>{const d=-z,b=1.62-.42*smooth(1,4.2,d),drop=smooth(4.6,9.4,d)*2.05,roll=(.26*smooth(1.5,4,d))*(Math.sin(x*.19+1.2)*.6+Math.sin(x*.43+z*.31)*.4);return b-drop+roll};
  const x0=-46,x1=L.W+46,NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.5,-5.8,-7,-8.2,-9.4,-10.8,-12.5],pos=[],col=[],ix=[],g1=lin("#8a4a3e"),g2=lin("#c46845"),g3=lin("#e2a068"),g4=lin("#6b4a5a"),c=new T.Color;
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const n=.5+.3*Math.sin(x*.41+z*.6)+.2*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.30*smooth(.55,1,.5+.5*Math.sin(x*.09+z*.14)));
    const ash=smooth(.66,1,.5+.5*Math.sin(x*.21-z*.5+1));c.lerp(g4,ash*.55);col.push(c.r,c.g,c.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  const leaf=new T.MeshLambertMaterial({vertexColors:true});S.leaf=leaf;
  const rough=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});S.rough=rough;
  const emberM=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#ff5a1a"),emissiveIntensity:.55});S.emberM=emberM;
  const ground=new T.Mesh(mg,leaf);ground.receiveShadow=true;ground.name="skylook2";W3.group.add(ground);S.ground=ground;
  /* 둑 앞 절벽: 아래로 갈수록 어둡게 두어 용암 바다가 그 뒤에 있는 거로 보이게 */
  const sk=new T.PlaneGeometry(x1-x0,8,1,4),sp=sk.attributes.position,sc=[],s1=lin("#a85a44"),s2=lin("#3a2440");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+4)/8,5));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
  const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-4,-1.02);skirt.name="skylook2";W3.group.add(skirt);
  /* 용암 바다: 굳은 검은 암반 사이로 주황빛이 흐른다 */
  const seaT=lavaTex().clone();seaT.needsUpdate=true;seaT.wrapS=seaT.wrapT=T.RepeatWrapping;seaT.repeat.set(Math.round((L.W+160)/9),5);
  S.seaT=seaT;
  const sea=new T.Mesh(new T.PlaneGeometry(L.W+160,42),new T.MeshBasicMaterial({map:seaT,color:lin("#ffffff").multiplyScalar(1.05)}));
  sea.rotation.x=-Math.PI/2;sea.position.set(L.W/2,-.42,-27);sea.name="skylook2";W3.group.add(sea);S.sea=sea;
  /* 둑 위 균열 사이로 빛나는 용암 줄 */
  {const cp=[],cc=[],r=rand(55);for(let s2=0;s2<12;s2++){const zc=-2.1-r()*4.6,xa=-24+r()*10,xb=L.W+20-r()*12,w=.05+r()*.12,amp=.5+r()*.7,ph=r()*6.3,fr=.08+r()*.06,br=1.1+r()*.5;
      let px=null;for(let x=xa;x<=xb;x+=1.1){const z=zc+Math.sin(x*fr+ph)*amp,y=gy(x,z)+.045;const a=[x,y,z-w],b=[x,y,z+w];if(px){cp.push(...px[0],...a,...px[1],...a,...a,...px[1],...px[1],...a,...b);for(let k=0;k<6;k++){const f=(k===2||k===3)?1.0:.62;cc.push(br*f,br*f*.52,br*f*.16)}}px=[a,b]}}
    const cg=new T.BufferGeometry;cg.setAttribute("position",new T.Float32BufferAttribute(cp,3));cg.setAttribute("color",new T.Float32BufferAttribute(cc,3));
    const cm=new T.Mesh(cg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));cm.name="skylook2";W3.group.add(cm);S.crack=cm;}
  /* 탄 고목·바위·주상절리·마른 덤불·마른 풀·불티 결정 */
  const near=[[],[],[],[]],bush=[],tuft=[],crys=[],rock0=[],rock1=[],spire=[];
  for(let x=-14;x<L.W+16;x+=3.0+R()*3.8){const z=-3.0-R()*4.4,k=R()<.16?3:R()<.30?2:R()<.62?1:0,h=2.7+R()*1.9;near[k].push({x,y:gy(x,z)-.06,z,s:h/2.95,w:.95+R()*.22,a:R()*6.3,k:.9+R()*.16})}
  for(let x=-12;x<L.W+14;x+=4.0+R()*5.4){const z=-2.5-R()*4.6;if(R()<.5)rock0.push({x,y:gy(x,z)-.08,z,s:.45+R()*.55,a:R()*6.3,k:.9+R()*.18});else rock1.push({x,y:gy(x,z)-.1,z,s:.4+R()*.45,a:R()*6.3,k:.9+R()*.18})}
  for(let x=-10;x<L.W+12;x+=8.5+R()*9){const z=-3.2-R()*3.6;spire.push({x,y:gy(x,z)-.1,z,s:.75+R()*.75,a:R()*6.3,k:.9+R()*.16})}
  for(let x=-10;x<L.W+12;x+=1.6+R()*2.4){const z=-2.2-R()*4.2;bush.push({x,y:gy(x,z)-.05,z,s:.5+R()*.55,a:R()*6.3,k:.88+R()*.22})}
  for(let x=-8;x<L.W+10;x+=5+R()*6){const z=-2.3-R()*4;crys.push({x,y:gy(x,z)-.02,z,s:.7+R()*.8,a:R()*6.3})}
  for(let i=0;i<(low?240:560);i++){const x=-12+R()*(L.W+24),z=-1.15-Math.pow(R(),1.5)*5.2;tuft.push({x,y:gy(x,z)-.02,z,s:1+R()*.9,a:R()*6.3,k:.85+R()*.3})}
  S.snag=[0,1,2,3].map(k=>snagGeo(k,low?1:2));S.rock=[rockGeo(0,1),rockGeo(1,low?1:2),rockGeo(2,1)];
  near.forEach((l,k)=>field(S.snag[k],leaf,l,{cast:true,r:4,recv:false}));
  field(S.rock[0],rough,rock0,{cast:true,r:2,recv:false});field(S.rock[1],rough,rock1,{cast:true,r:4,recv:false});field(S.rock[2],rough,spire,{cast:true,r:4,recv:false});
  field(bushGeo(),leaf,bush,{cast:true,r:2,recv:false});field(emberGeo(),emberM,crys,{r:1});
  /* 발판 위 마른 풀·자갈: 뒤쪽 가장자리에만 두어 발밑과 적을 가리지 않는다 (1-1 과 같은 자리) */
  const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
  const peb=[];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(solid(x,y)&&!L.t[(y+1)*L.W+x]){const n=low?1:3;for(let k=0;k<n;k++)tuft.push({x:x+R(),y:y+1.05,z:-.62+R()*.16,s:.55+R()*.45,a:R()*6.3,k:.95+R()*.2});if(R()<.42)tuft.push({x:x+R(),y:y+1.02,z:.58,s:.38+R()*.24,a:R()*6.3,k:1.05});if(R()<.3)peb.push({x:x+R(),y:y+1.065,z:-.38+R()*.3,s:.1+R()*.13,a:R()*6.3,k:.9+R()*.2})}
  field(tuftGeo(),leaf,tuft,{r:1});field(S.rock[0],rough,peb,{r:1});
  /* 떠오르는 불씨(셰이더 점): 카메라를 따라오며 위로 천천히 오른다 */
  {const N=low?60:140,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(77);for(let i=0;i<N;i++){p[i*3]=-11+r()*22;p[i*3+1]=r()*10;p[i*3+2]=-1.6-r()*6.4;sd[i]=r()}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
    const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()},uCol:{value:lin("#ffc45a")}},
      vertexShader:`attribute float aSeed;uniform float uT;varying float vA;void main(){vec3 p=position;p.y=mod(p.y+uT*(.35+.55*aSeed),10.0);p.x+=sin(uT*.7+aSeed*40.0)*.5;p.z+=cos(uT*.5+aSeed*30.0)*.3;vA=.45+.55*sin(uT*2.0+aSeed*25.0)*.5+.25;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((14.0+22.0*aSeed)/max(1.0,-mv.z),2.0,26.0);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform sampler2D uGlow;uniform vec3 uCol;varying float vA;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);gl_FragColor=vec4(uCol*t.rgb,t.a*vA);}`});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook2 ember";W3.group.add(pts);S.embers=pts;S.emberM2=pm;}
  /* 비스듬한 붉은 햇살 */
  const rp=[],rc=[],ri=[];for(let i=0;i<24;i++){const x=i*9-8+R()*5,z=-2.2-R()*6,w=.8+R()*1.6,b=rp.length/3,h=11,dx=h*1.25;rp.push(x,13,z,x+w,13,z,x+dx+w*1.7,13-h,z,x+dx,13-h,z);rc.push(.55+R()*.45,0,0,1,0,0,0,1,0,0,1,0);ri.push(b,b+3,b+1,b+1,b+3,b+2)}
  const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));const uv=[];for(let i=0;i<24;i++)uv.push(0,1,1,1,1,0,0,0);rg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));rg.setIndex(ri);
  const ray=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin("#ff9a58")}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 c;varying vec2 vU;void main(){float e=sin(vU.x*3.1416);gl_FragColor=vec4(c*e*e*smoothstep(0.0,0.7,vU.y)*0.13,1.0);}"}));ray.name="skylook2 light";ray.frustumCulled=false;W3.group.add(ray)}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M,LT=A.LT;
  const V=(h,k)=>{const c=lin(h);if(k)c.multiplyScalar(k);return new T.Vector3(c.r,c.g,c.b)};
  /* 화산암 바닥: 어두운 자줏빛·붉은 돌 사이로 용암빛 틈 */
  const rock=stoneMat({a:V("#bb5a46"),b:V("#8f403f"),c:V("#744560"),gap:V("#ff8a2e",1.08),w:.62,h:.5});
  /* 부서지는 벽돌: 밝은 호박빛 벽돌, 깊은 붉은 줄눈 */
  const brick=stoneMat({a:V("#ee8a50"),b:V("#cf6146"),c:V("#f8b268"),gap:V("#5c2418"),w:.5,h:.3333});
  /* 끝 기둥·문설주: 검붉은 현무암 돌 */
  const slate=stoneMat({a:V("#6a5068"),b:V("#4d3a56"),c:V("#8a6270"),gap:V("#2c1a2a"),w:.5,h:.36});
  const caps=[[],[],[]],R=rand(9);
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook2")return;if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=rock;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  /* 굳은 용암 껍질 덮개: 1-1 잔디 덮개와 같은 자리·같은 높이 */
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>field(capGeo(i),S.capM,l,{r:1.5}));
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 끝의 돌기둥·문 위 돌: 현무암 돌로 */
  const st=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(!o.isInstancedMesh&&(m.map===st||m===M.chim)){o.material=slate}});
  /* 원래 넷허 블록 자리(마그마 7 · 빛나는 돌 8 · 소울 샌드 9)도 새 그림체로: 마그마 = 어두운 화산암+주황 균열, 빛나는 돌 = 황금빛 발광, 소울 샌드 = 얼굴 무늬 흙 */
  {const byT={7:[],8:[],9:[]};for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++){const v=L.t[y*L.W+x];if(byT[v])byT[v].push({x:x+.5,y:y+.5,z:0,s:1,k:1})}
   const tb=new T.BoxGeometry(1,1,1.2);
   const magmaB=new T.MeshLambertMaterial({map:blockTex(7),emissive:lin("#ff7a22"),emissiveMap:blockTex(7),emissiveIntensity:.44,roughness:.7});
   const glowB=new T.MeshLambertMaterial({map:blockTex(8),emissive:lin("#ffd76a"),emissiveMap:blockTex(8),emissiveIntensity:.95,roughness:.7});
   const soulB=new T.MeshLambertMaterial({map:blockTex(9),roughness:.96});
   if(byT[7].length)field(tb,magmaB,byT[7],{r:1});
   if(byT[8].length){field(tb,glowB,byT[8],{r:1});byT[8].forEach(p=>{const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#ffd27a").multiplyScalar(1.15),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));gl.material.opacity=.42;gl.userData.base=.42;gl.position.set(p.x,p.y,p.z+.7);gl.scale.set(2.1,2.1,1);gl.name="skylook2";W3.group.add(gl);S.glows.push(gl)})}
   if(byT[9].length)field(tb,soulB,byT[9],{r:1});}
  /* 2-1 하늘을 떠다니는 웃는 큐브형 유령(ghastsky)은 이 그림체에서 화산재 구름으로 바꾼다: 원래 메시는 숨긴다. 게임 로직·판정은 그대로 */
  try{if(!S.ghast||S.ghast.parent!==W3.group)S.ghast=null;if(!S.ghast)W3.group.children.forEach(o=>{if(!o||o===S.group||o.name==="skylook2"||!o.children||o.children.length!==1)return;const m=o.children[0];if(m&&m.scale&&Math.abs(m.scale.x-2.2)<.01&&m.position&&Math.abs(m.position.z+26)<.01){S.ghast=o}});if(S.ghast)S.ghast.visible=false}catch(e){}
  /* 용암 웅덩이: 별 모양 굴절 대신 매끈한 용암 그림으로 (움직임·높낮이 L.lavaY 는 게임 그대로) */
  S.lavaM=new T.MeshBasicMaterial({map:lavaTex(),color:lin("#ffffff").multiplyScalar(1.18),toneMapped:true});
  (W3.lavaMeshes||[]).forEach(o=>{o.m.material=S.lavaM;o.m.receiveShadow=false});
  W3.lightSpots.forEach(s=>s.i*=.42);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#f09c64");A.scene.fog.color.copy(lin("#ea8f5c"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#ffc08c"));LT.moon.intensity=1.9;LT.hemi.color.copy(lin("#8f86e8"));LT.hemi.groundColor.copy(lin("#a9503a"));LT.hemi.intensity=.52;LT.amb.color.copy(lin("#8d6fa0"));LT.amb.intensity=.24;
  LT.key.color.copy(lin("#ffd0a0"));LT.key.intensity=.4;LT.rim.color.copy(lin("#ff8a50"));LT.rim.intensity=1.25;A.renderer.toneMappingExposure=.95}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x;S.t+=1/60;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f+(l.m===S.cloud?((S.t*.05)%20):0)});S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  if(S.ghast)S.ghast.visible=false;
  if(S.glows)for(let i=0;i<S.glows.length;i++){const g=S.glows[i];g.material.opacity=g.userData.base+.1*Math.sin(S.t*2.2+i*1.7)}
  if(S.embers)S.embers.position.x=cx;
  if(S.emberM2)S.emberM2.uniforms.uT.value=S.t;
  if(S.lavaM&&S.lavaM.map){S.lavaM.map.offset.x=S.t*.028;S.lavaM.map.offset.y=Math.sin(S.t*.7)*.03}
  if(S.seaT){S.seaT.offset.x=S.t*.018;S.seaT.offset.y=Math.sin(S.t*.5)*.02}
  if(S.sea&&A.L)S.sea.position.y=(A.L.lavaY||.75)-1.0;
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+1.5;A.scene.fog.far=cam.d+40;hero()}
const GRADE={tint:[1.04,.99,.96],sat:1.16,con:1.08,vig:.22,bl:.42,th:.94,lift:[.008,0,.004]};

/* ---------- 표정과 옷 (1-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w2f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w2-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w2-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w2-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk21!==1){u.lk21=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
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
  const W2=make(A);
  const is2=d=>!!d&&d.id==="2-1";
  return {
    on:d=>is2(d)?W2.on(d):m1.on(d),
    world:d=>{if(is2(d))W2.world(d);else m1.world(d)},
    after:d=>{if(is2(d)){try{m1.after(d)}catch(e){}W2.after(d)}else{W2.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W2.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W2.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W2.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W2.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W2.mood(k)},
    state:()=>W2.state()||(m1.state?m1.state():null)};
};
})();
