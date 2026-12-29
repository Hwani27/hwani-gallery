/* 지금 바로 점프 — 숨은 스테이지 S-2 '노을 구름 정원'(uid star-2) · M-1 '내 스테이지'(my57) 전용 새 그림체 (기본 켜짐)
   - 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - S-2(theme skydusk)는 같은 테마를 쓰는 6-2 등 다른 무대와 겹치지 않게 uid595==="star-2" 로만,
     M-1(theme field 등)은 1-1(theme field)과 겹치지 않게 my57===1 · uid595==="my-1" 로만 켠다.
     → 1-1·1-2·1-3·1-4, 2-x·3-x·4-x·5-x·6-x, E-x·S-1 등 다른 무대에는 전혀 관여하지 않는다.
   - M-1 배경 4종 중 '크레용'(theme crayon)은 게임 원작 빌더(buildCrayon58)가 LK11().world 보다 먼저 그리므로
     이 모듈을 켜지 않는다(그 배경은 예전 그림체 유지).
   - 보이는 모양만 바꾼다. 타일, 적·코인 자리, 발판·스프링 위치, 충돌 크기, 속도, 카메라, 난이도, 저장·광고·결제는 건드리지 않는다.
   - 새 그림 파일 0. 모양(merge)·셰이더·아주 작은 캔버스(움직이는 발판 무늬)로만 만든다.
   - 기존 모듈과 같은 window.JUMPLOOK 래퍼 패턴: 앞 모듈(jump-star-look.js → w2 → … → w3)을 감싸 이 두 무대에서만 대신 그린다.
   S-2: 따뜻한 노을 하늘(장미-주황-복숭아 그라디언트 + 낮은 해), 구름 바다와 높은 뭉게구름, 멀리 노을에 물든
        둥근 정원 섬(아치 정자·꽃나무), 구름처럼 부풀린 복숭아빛 덮개 발판, 노을빛 크림 석재 블록, 산호빛 벽돌,
        발판 뒤쪽의 등불 기둥·장미 아치·화분 정원수·꽃·풀·작은 구름송이.
   M-1: 아기자기한 공방 — 크림빛 작업실 벽지 하늘, 나무 선반 두 줄과 항아리·화분·책·물감통, 알록달록 페넌트 가랜드,
        천장 전구 등, 벽의 꽃·하트 액자와 둥근 시계, 꿀빛 나무결 블록 바닥과 민트빛 천 덮개, 민트 체크 무빙 발판,
        발판 뒤쪽의 화분·물감통 소품. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
  /* 게이트: S-2(uid star-2) 와 M-1(my57·uid my-1) 만. 1-1(field)·6-2(skydusk)·다른 무대는 절대 잡지 않는다 */
  const isS2=def=>!!def&&(def.uid595==="star-2"||(def.id==="S-2"&&def.theme==="skydusk"));
  const isM1=def=>!!def&&(def.my57===1||def.uid595==="my-1"||def.id==="M-1")&&def.theme!=="crayon";
  const on=def=>isS2(def)||isM1(def);

  const lin=h=>new T.Color(h).convertSRGBToLinear();
  const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
  let S=null;
  const TEX={};
  function tex(key,w,h,draw){if(TEX[key])return TEX[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return TEX[key]=t}
  function glowTex(){return tex("s2m1-glow",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.3,"rgba(255,255,255,.7)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,w,w)})}

  /* ---------- 모양 만들기 (1-1 새 그림체의 merge/paint/ball/field 문법 재사용) ---------- */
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
  /* 같은 모양을 W칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
  function field(geo,mat,list,o){o=o||{};const W=o.W||64,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
    const d=new T.Object3D,c=new T.Color,out=[];
    by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
      const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
      g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
      const m=new T.InstancedMesh(g,mat,ps.length);m.name="lks2m1";m.userData.pts=ps;
      ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set((p.s||1)*(p.w||1),(p.s||1)*(p.h||1),(p.s||1)*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k===undefined?1:p.k))});
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
      m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
    return out}

  /* ---------- 셰이더 재질 ---------- */
  /* 둥근 벽돌·석재: 세상 좌표로 바로 그려 칸마다 무늬가 되풀이되지 않는다. 멀면 고른 색으로 녹인다 */
  function stoneMat(o,key){const m=A.std({color:16777215,roughness:.92,envMapIntensity:.22,flatShading:true});m.extensions={derivatives:true};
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
    m.customProgramCacheKey=()=>key||"s2stone";return m}
  /* 나무결 블록(세로로 선 나무 판 + 부드러운 결) — M-1 공방 바닥 */
  function woodMat(o,key){const m=A.std({color:16777215,roughness:.9,metalness:.01,envMapIntensity:.22});m.extensions={derivatives:true};
    m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
      sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cid=floor(q.x/uSz.x+0.001);float lx=fract(q.x/uSz.x+0.001)-0.5;
float jy=abs(fract(q.y+0.5)-0.5);
float aa=max(0.012,length(fwidth(q))*0.75);
/* 나무 판(세로 기둥): 판마다 조금씩 다른 꿀빛 */
vec3 wd0=mix(uA,uB,lh(vec2(cid,7.0)));
wd0=mix(wd0,uC,0.28*smoothstep(0.55,0.95,lh(vec2(cid,13.0))));
/* 나무결: 가로로 흐르는 물결 두 겹 */
float gr=0.5+0.5*sin(q.y*54.0+sin(q.x*2.2+cid*1.7)*2.3+cid*5.0);
float gr2=0.5+0.5*sin(q.y*21.0+sin(q.x*3.1+cid)*1.6);
wd0*=0.90+0.085*gr+0.045*gr2;
/* 판 사이 세로 줄눈과 한 칸마다 가로 이음 */
float ed=min(0.5-lx,0.5+lx);
wd0=mix(uGap,wd0,smoothstep(0.0,0.045,ed));
wd0=mix(uGap,wd0,smoothstep(0.0,0.04,jy));
vec3 sc=mix(uGap,wd0,0.90+0.10*smoothstep(0.10,0.34,aa));
diffuseColor.rgb*=sc;}`)};
    m.customProgramCacheKey=()=>key||"m1wood";return m}
  /* 먼 풍경: 빛을 받지 않고 해 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 (1-1 farMat 과 같은 식) */
  function farMat(pal,sun){const P0=pal;const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...sun).normalize()},uLit:{value:lin(P0.lit)},uShade:{value:lin(P0.shade)},uHaze:{value:lin(P0.haze)},uCool:{value:lin(P0.hazeCool)}},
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

  /* 덮개(발판 윗면) 숨김 동기화: 타일이 바뀌면(파괴·소멸) 그 칸 덮개 인스턴스를 0 크기로 */
  const capZero=new T.Matrix4().makeScale(0,0,0);
  function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
    for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
      for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
      if(dirty)m.instanceMatrix.needsUpdate=true}}
  /* 평평한 발판 윗면 높이 읽기 (S 타일만) */
  function solidTop(L,x){const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1}
  function flatTop(L,x,r){r=r===undefined?.5:r;const b=solidTop(L,x);if(b<2)return -1;for(let i=-2;i<=2;i++){if(solidTop(L,x+r*i/2)!==b)return -1;}return b}

  /* ========================================================================
     S-2 '노을 구름 정원' — 따뜻한 노을 하늘 · 구름 바다 · 구름 발판 · 정원 꽃/등불/아치
     ======================================================================== */
  const SUN2=[-10,3.0,7.5];
  const PAL2={skyTop:"#221848",skyMid:"#7a2e6a",skyLow:"#e85a3a",skyHor:"#f79a5a",glow:"#ffb868",sun:"#ffe9b0",lit:"#ffe2b6",shade:"#5e3f84",haze:"#f09a78",hazeCool:"#7a56a0"};
  const GRADE2={tint:[1.04,1.0,.96],sat:1.2,con:1.1,vig:.26,bl:.2,th:.97,lift:[0,0,0]};

  /* 구름 덮개 한 칸: 앞 모서리가 뭉게구름처럼 부풀고 아래로 구불구불 늘어진다. 윗면 높이는 지금 덮개와 같다 */
  function cap2Geo(v){const NX=8,edge=x=>{const a=[[1,2,.10],[2,1,.085],[1,3,.07]][v];return .05+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.35)+.026*(.5-.5*Math.cos(6.2832*a[1]*x))};
    const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#e2b8a2"),topB=lin("#d6a390"),hi=lin("#f0d0bc"),lip=lin("#c9806e"),edgeD=lin("#b06862"),low=lin("#8c4f60"),back=lin("#e3b29a");
    const ROWS=[[-.66,-.03,0,0,-1,back,0],[-.66,.045,0,.6,-.8,topA,0],[-.30,.060,0,1,0,topA,0],[.18,.062,0,1,0,topB,0],[.48,.058,0,.9,.3,hi,0],[.58,.040,0,.6,.8,hi,0],[.63,.014,0,.3,1,lip,0],[.645,-.012,0,0,1,edgeD,.3],[.64,-.03,0,0,1,edgeD,.62],[.632,-.042,0,-.1,1,low,.9],[.60,-.048,0,-.6,.7,low,1]];
    for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);ROWS.forEach(q=>{pos.push(x-.5,q[1]-d*q[6],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
    for(let i=0;i<NX;i++)for(let k=0;k<ROWS.length-1;k++){const a=i*ROWS.length+k,b=a+ROWS.length;idx.push(a,a+1,b,b,a+1,b+1)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

  /* 정원 소품: 등불 기둥 · 등불 유리 · 장미 아치 · 화분 정원수 · 덩굴 수풀 · 작은 구름송이 · 풀 · 꽃 */
  function lanternPostGeo(){const g=[];
    g.push(paint(box(.24,.07,.22,0,.035,0),"#5c3540","#8e5866",0,.07));
    g.push(paint(new T.CylinderGeometry(.042,.058,1.02,7).translate(0,.58,0),"#5c3540","#8e5866",.07,1.09));
    g.push(paint(box(.42,.05,.05,.14,1.10,0),"#5c3540","#9a6570",1.07,1.13));
    g.push(paint(box(.022,.10,.022,.30,1.04,0),"#4a2c36","#7a4c58",.99,1.09));
    g.push(paint(box(.19,.05,.19,.30,.975,0),"#5c3540","#8e5866",.95,1.0));
    g.push(paint(box(.17,.04,.17,.30,.70,0),"#5c3540","#8e5866",.68,.72));
    g.push(paint(new T.ConeGeometry(.10,.12,8).translate(0,1.17,0),"#6a4050","#a06a70",1.11,1.23));
    return merge(g)}
  function lanternGlassGeo(){return merge([paint(box(.115,.22,.115,.30,.835,0),"#ffe6a2","#fff6d0",.72,.95)])}
  function archGeo(R){const g=[],W2=1.28,H0=2.15;
    [-1,1].forEach(s=>{
      g.push(paint(new T.CylinderGeometry(.085,.11,H0,8).translate(s*W2,H0/2,0),"#f3dccb","#fff6ea",0,H0));
      g.push(paint(box(.34,.12,.34,s*W2,.06,0),"#e3c4b0","#fff0e0",0,.12));
      g.push(paint(new T.ConeGeometry(.115,.2,8).translate(s*W2,H0+.05,0),"#f3dccb","#fff6ea",H0,H0+.24));
    });
    const arc=new T.TorusGeometry(W2,.085,5,16,Math.PI);arc.translate(0,H0,0);g.push(paint(arc,"#f3dccb","#fff6ea",H0,H0+W2));
    const W2i=W2*.62,arc2=new T.TorusGeometry(W2i,.055,4,12,Math.PI);arc2.translate(0,H0,0);g.push(paint(arc2,"#f0d6c4","#fff3e6",H0,H0+W2*.7));
    /* 안쪽 작은 반원 아치의 양 끝 기둥: 바닥(발판 윗면)까지 내려 접지한다 */
    [-1,1].forEach(s=>{
      g.push(paint(new T.CylinderGeometry(.055,.075,H0,7).translate(s*W2i,H0/2,0),"#f0d6c4","#fff3e6",0,H0));
      g.push(paint(box(.20,.10,.20,s*W2i,.05,0),"#e3c4b0","#fff0e0",0,.10));
      g.push(paint(new T.ConeGeometry(.078,.14,8).translate(s*W2i,H0+.03,0),"#f0d6c4","#fff3e6",H0,H0+.12));
    });
    /* 덩굴 잎과 장미: 아치를 따라 작은 잎·꽃 덩이 */
    let k=0;
    for(let a=0;a<=Math.PI+.001;a+=.4,k++){
      const px=Math.cos(a)*W2,py=H0+Math.sin(a)*W2;
      g.push(paint(ball(.075+R()*.05,px,py,.06,0,1.25),"#4f8a4c","#a6cd6c",py-.12,py+.12));
      if(k%2===0)g.push(paint(ball(.072+R()*.035,px*.97+(R()-.5)*.12,py-.04,.12,0,1),k%4===0?"#ff86ac":"#ffb496",k%4===0?"#ffd0e0":"#ffe6d0",py-.1,py+.1));
    }
    [-1,1].forEach(s=>{for(let y=.4;y<H0;y+=.5){g.push(paint(ball(.085,s*W2+(R()-.5)*.05,y,.05,0,1.35),"#4f8a4c","#a6cd6c",y-.1,y+.1));if(R()<.6)g.push(paint(ball(.068,s*W2+(R()-.5)*.1,y+.16,.1,0,1),"#ff86ac","#ffd0e0",y,y+.2));}});
    return merge(g)}
  function topiaryGeo(){const g=[];
    g.push(paint(new T.CylinderGeometry(.20,.15,.28,9).translate(0,.14,0),"#ad6450","#e28c6e",0,.28));
    g.push(paint(new T.CylinderGeometry(.215,.205,.05,9).translate(0,.275,0),"#c4785e","#f2a27e",.25,.30));
    g.push(paint(new T.CylinderGeometry(.045,.055,.42,6).translate(0,.50,0),"#5a3a34","#8a5a48",.3,.72));
    g.push(paint(ball(.34,0,.92,0,0,.95),"#48814c","#c8a050",.6,1.28));
    g.push(paint(ball(.24,.20,1.08,.08,0,.95),"#4f8a50","#dcb45c",.9,1.4));
    g.push(paint(ball(.22,-.20,1.02,.06,0,.95),"#4a844e","#d0ac56",.85,1.3));
    [[.16,1.2,.22],[-.14,1.05,.24],[.05,.72,.30]].forEach((q,i)=>g.push(paint(ball(.062,q[0],q[1],q[2],-1,1),i%2?"#ff8fb0":"#ffd36a",i%2?"#ffd0e0":"#fff0b0",q[1]-.05,q[1]+.05)));
    return merge(g)}
  const bush2Geo=()=>merge([ball(.42,0,.27,0,0,.86),ball(.32,.40,.19,.08,0,.86),ball(.30,-.38,.2,.05,0,.86)].map(g=>paint(g,"#3f7e48","#b8c95e",0,.7)));
  const puff2Geo=()=>merge([ball(.24,0,.16,0,0,.8),ball(.16,.20,.12,.02,0,.8),ball(.15,-.18,.12,.03,0,.8)].map(g=>paint(g,"#ffd4c0","#fff6ec",0,.5)));
  function tuft2Geo(){const r=rand(11),pos=[],col=[],lo=lin("#5f8a3e"),mid=lin("#a5b84c"),hi=lin("#f2d878");
    for(let i=0;i<6;i++){const a=i/6*6.283+r()*.5,lean=.08+r()*.18,h=.2+r()*.2,w=.034,bx=Math.cos(a)*.06,bz=Math.sin(a)*.06,px=-Math.sin(a)*w,pz=Math.cos(a)*w,mx=bx+Math.cos(a)*lean*.45,mz=bz+Math.sin(a)*lean*.45;
      const P=[[bx-px,0,bz-pz],[bx+px,0,bz+pz],[mx+px*.8,h*.62,mz+pz*.8],[mx-px*.8,h*.62,mz-pz*.8],[bx+Math.cos(a)*lean,h,bz+Math.sin(a)*lean]];
      [[0,1,2,lo,lo,mid],[0,2,3,lo,mid,mid],[3,2,4,mid,mid,hi]].forEach(q=>{for(let k=0;k<3;k++){pos.push(...P[q[k]]);const c=q[k+3];col.push(c.r,c.g,c.b)}})}
    const g=new T.BufferGeometry,n=pos.length/3;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===1?1:0),3));return merge([g])}
  function flower2Geo(){const ps=[paint(new T.CylinderGeometry(.012,.016,.26,5,1,true).translate(0,.13,0),"#3f8a3a","#7fb84c",0,.26)];
    for(let i=0;i<5;i++){const a=i/5*6.283;ps.push(paint(ball(.055,Math.cos(a)*.068,.28,Math.sin(a)*.068,-1,.5),"#ffffff","#ffffff",0,1))}
    ps.push(paint(ball(.045,0,.3,0,-1,.8),"#ffb52e","#ffd766",.27,.34));return merge(ps)}

  function worldS2(def){
    const W3=A.W3,L=A.L,R=rand(5202),low=A.GQ&&A.GQ.level==="low";
    S={group:W3.group,layers:[],t:0,mode:"s2",capChunks:[]};
    W3.far.visible=false;
    const add=(m,f)=>{m.name="lks2m1";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x});return m};
    /* 0) 하늘: 깃털 같은 보랏빛 꼭대기 → 장미 → 주황 → 복숭아 지평선 + 낮은 해 */
    const skyU={a:{value:lin(PAL2.skyTop)},b:{value:lin(PAL2.skyMid)},c:{value:lin(PAL2.skyLow)},d:{value:lin(PAL2.skyHor)},g:{value:lin(PAL2.glow)},u:{value:lin(PAL2.sun)},s:{value:new T.Vector3(-.40,.085,-.91).normalize()},t:{value:0}};
    const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
      vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 d;uniform vec3 g;uniform vec3 u;uniform vec3 s;uniform float t;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 v=normalize(vD);float y=v.y;
vec3 k=mix(d,c,smoothstep(-0.02,0.06,y));
k=mix(k,b,smoothstep(0.04,0.16,y));
k=mix(k,a,smoothstep(0.16,0.42,y));
float q=max(dot(v,s),0.0);
/* 수평으로 길게 번지는 노을 구름 띠 */
float bd=sin(y*30.0+sin(v.x*5.0+t*0.04)*1.4)*0.5+0.5;
float bd2=sin(y*14.0-v.x*3.2+1.7)*0.5+0.5;
k=mix(k,c,smoothstep(0.58,0.96,bd*0.62+bd2*0.38)*0.24*smoothstep(0.01,0.09,y)*(1.0-smoothstep(0.20,0.42,y)));
k+=g*(pow(q,10.0)*0.16+pow(q,90.0)*0.20);
k=mix(k,u,smoothstep(0.9984,0.9989,q));
/* 아주 옅은 별 (위쪽) */
float st=h21(floor(v.xz*110.0+v.y*50.0));k+=vec3(step(0.9987,st))*smoothstep(0.34,0.62,y)*0.55;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
    sky.name="lks2m1";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

    /* 1) 먼 풍경 재질: 노을빛 하늘에 맞춘 lit/shade/haze (1-1 farMat 과 같은 식) */
    const far=farMat(PAL2,SUN2);
    const puffAt=(x,y,z,s,lo,hi,haze,mist,top,detail)=>{const gs=[];[[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>{const bx=x+q[0]*s,by=y+q[1]*s,bz=z+(R()-.5)*s*.5,rr=q[2]*s;gs.push(farTag(paint(ball(rr,bx,by,bz,detail===undefined?1:detail,.78),lo,hi,by-rr,by+rr),haze,mist,top))});return gs};

    /* 2) 높은 뭉게구름 (가장 먼 겹) */
    {const ps=[],n=low?6:8,span=L.W+130;for(let i=0;i<n;i++){const x=-60+i*span/n+R()*10,y=16+R()*7,z=-88+R()*8,s=2.6+R()*1.8;
      ps.push(...puffAt(x,y,z,s,"#a878b0","#ffdcc4",.26,.06,y+s*2.2,low?0:1))}
    S.cloudHi=add(new T.Mesh(merge(ps,FK),far),.94)}
    /* 3) 중간 구름 (장미빛 그림자 · 복숭아빛 윗면) */
    {const ps=[],n=low?4:7,span=L.W+120;for(let i=0;i<n;i++){const x=-55+i*span/n+R()*10,y=7+R()*5.5,z=-68+R()*12,s=1.5+R()*1.3;
      ps.push(...puffAt(x,y,z,s,"#c86f90","#ffe0c2",.16,.10,y+s*2.0,low?0:1))}
    S.cloudMid=add(new T.Mesh(merge(ps,FK),far),.84)}
    /* 4) 구름 바다: 발판 아래·발판 사이로 펼쳐지는 뭉게구름 (노을에 물든 복숭아빛) */
    {const ps=[],n=low?22:40;for(let i=0;i<n;i++){const x=-18+R()*(L.W+36),z=-6-R()*19,y=-.35+R()*1.5,s=.5+R()*1.15;
      ps.push(...puffAt(x,y,z,s,"#c07a94","#ffe4c6",.08,.20,4.2,1))}
    add(new T.Mesh(merge(ps,FK),far),.60)}
    /* 5) 멀리 노을에 물든 둥근 정원 섬: 풀 돔 위의 꽃나무와 작은 아치 정자, 밑동은 구름에 안긴 둥근 바위 */
    {const gs=[];[[30,6.2,-70,.8],[86,7.4,-74,.72],[140,5.8,-68,.76],[196,7.0,-72,.74]].forEach(([ix,iy,iz,k],ii)=>{
      const r1=ball(2.1*k,ix,iy-.85*k,iz,1,.72),r2=ball(1.3*k,ix+.2*k,iy-1.75*k,iz,1,.8);
      gs.push(farTag(paint(r1,"#6a4a86","#b47a9e",iy-2.1*k,iy),.42,.5,iy-1));
      gs.push(farTag(paint(r2,"#5e4280","#9a6c98",iy-2.9*k,iy-1.1*k),.46,.5,iy-1.2));
      const top=new T.SphereGeometry(1,18,7,0,6.2832,0,1.58);top.scale(2.7*k,.78*k,2.0*k);top.translate(ix,iy-.1*k,iz);top.computeVertexNormals();
      gs.push(farTag(paint(top,"#6d9a84","#ffd6a4",iy-.4,iy+1.1*k),.34,.30,iy+1.4));
      for(let t=0;t<3;t++){const tx=ix+(-1.5+t*1.5)*k+(R()-.5)*k,tz=iz+(R()-.5)*k,th=(.7+R()*.4)*k;
        gs.push(farTag(paint(ball(.7*k*(.8+R()*.3),tx,iy+th+.35*k,tz,1,1.05),"#b88298","#ffe0b8",iy+th,iy+th+1.3*k),.32,.10,iy+th+1.8*k))}
      const ax=ix+(ii%2?0.6:-.8)*k,az=iz-.35;
      [-1,1].forEach(s=>gs.push(farTag(paint(new T.BoxGeometry(.12*k,1.05*k,.12*k).translate(ax+s*.5*k,iy+.52*k,az),"#ffe2c2","#fff3dc",iy,iy+1.05*k),.28,.08,iy+1.4)));
      const ar=new T.TorusGeometry(.5*k,.08*k,6,14,Math.PI);ar.translate(ax,iy+1.05*k,az);gs.push(farTag(paint(ar,"#ffe2c2","#fff3dc",iy+1.0*k,iy+1.65*k),.28,.06,iy+1.75));
      /* 밑동을 감싸는 한 점 구름 */
      [[-1.9,-.5,.7*k,1.5*k],[1.7,-.35,.65*k,1.4*k],[.2,-1.15,.8*k,1.5*k]].forEach(q=>{const bx=ix+q[0]*k,by=iy+q[1]*k-1.1*k,bz=iz+.2,rr=q[2];gs.push(farTag(paint(ball(q[3]*.62,bx,by,bz,1,.75),"#c890a6","#ffe6cc",by-1,by+1.2),.22,.25,iy+.6))});
    });
    add(new T.Mesh(merge(gs,FK),far),.80)}
  }

  function afterS2(def){
    const W3=A.W3,L=A.L,M=A.M,R=rand(77),low=A.GQ&&A.GQ.level==="low";
    const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
    /* 바닥·담: 노을빛이 감도는 크림-장미 석재 (둥근 벽돌) */
    const wall=stoneMat({a:V("#c87a5a"),b:V("#b0665e"),c:V("#a45e7c"),gap:V("#47263a"),w:.72,h:.5},"s2stone");
    /* 부서지는 벽돌: 산호빛 벽돌 */
    const brick=stoneMat({a:V("#d06a4a"),b:V("#bd5444"),c:V("#dc7e58"),gap:V("#50222e"),w:.5,h:.3333},"s2stone");
    W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="lks2m1")return;
      if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
    const old=W3.brickMat;
    for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old)m.material=brick}
    W3.brickMat=brick;
    /* 구름 덮개 */
    const caps=[];
    for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps.push({x:x+.5,y:y+1.02,z:0,s:1,k:.93+R()*.12,tx:x,ty:y,tv:A.TS});
    S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
    if(caps.length)field(cap2Geo(0),S.capM,caps,{r:1.5}).forEach(m=>S.capChunks.push(m));
    /* 움직이는 발판 → 노을빛 구름 판 + 금빛 끝 */
    const movT=tex("s2m1-mov2",256,64,(g)=>{g.fillStyle="#ffe8d6";g.fillRect(0,0,256,64);
      for(let i=0;i<7;i++){g.fillStyle="rgba(255,190,170,.35)";g.beginPath();g.ellipse(22+i*36,(i%2?22:44),30,17,0,0,7);g.fill()}
      g.fillStyle="rgba(255,250,240,.7)";for(let i=0;i<7;i++){g.beginPath();g.ellipse(22+i*36,(i%2?18:40),19,10,0,0,7);g.fill()}
      g.fillStyle="#f2a25a";g.fillRect(0,0,256,7);g.fillRect(0,57,256,7);
      g.fillStyle="#ffd998";g.fillRect(0,2,256,2);g.fillRect(0,59,256,2);
      g.fillStyle="#f2a25a";[14,242].forEach(x=>{g.fillRect(x-8,9,16,46);g.fillStyle="#ffd998";g.fillRect(x-8,9,5,46);g.fillStyle="#f2a25a"})});
    const movM=A.std({color:16777215,map:movT,roughness:.86,metalness:.02,envMapIntensity:.22});
    const goldM=A.std({color:0xf0a24e,roughness:.4,metalness:.45,envMapIntensity:.55});
    (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;if(!m.strider)mesh.children.forEach(c=>{if(c.isMesh)c.material=goldM})});
    /* 정원 소품: 발판 윗면 뒤쪽 가장자리(z<0)에만 둔다 — 발밑·적·코인·스프링을 가리지 않는다 */
    const clear=(x,pad)=>{pad=pad||1.6;
      for(const c of(L.cps||[]))if(Math.abs(c.x-x)<pad+.4)return false;
      if(L.goal&&Math.abs(L.goal.x-x)<pad+.8)return false;
      if(L.exitX!==undefined&&Math.abs(L.exitX-x)<pad+.8)return false;
      for(const it of(L.items||[]))if(it.kind==="spring"&&Math.abs(it.x+.5-x)<pad+.4)return false;
      for(const m of(L.movers||[])){const a=m.x0-1.5,b=m.x0+m.w+(m.axis==="x"?(m.range||0):0)+1.5;if(x>a-pad&&x<b+pad)return false}
      if(L.arena&&x>L.arena.x0-2&&x<L.arena.x1+2)return false;
      return true};
    const lanterns=[],glass=[],glows=[],arches=[],topis=[],bushes=[],tufts=[],flowers=[],puffs=[];
    const FC=["#ffd1e0","#ff8fb0","#ffe08a","#fff6e6","#ff9e8a","#f7b2d0"].map(lin);
    /* 등불 기둥 */
    let lastL=-99;
    for(let x=5;x<L.W-3;x+=1){if(x-lastL<8)continue;const top=flatTop(L,x,.6);if(top<2||top>5||!clear(x,1.8))continue;
      const s=.94+R()*.12,a=(R()-.5)*.14;lanterns.push({x,y:top+.02,z:-.46+R()*.04,s,a,k:.95+R()*.08});
      glass.push({x,y:top+.02,z:-.46,s,a,k:1});glows.push([x+.30*s,top+.02+.83*s,-.43+R()*.02]);lastL=x;}
    /* 장미 아치: 3칸 이상 이어진 평지(top=2)에만 */
    let lastA=-99;
    for(let x=14;x<L.W-5;x+=1){if(x-lastA<19)continue;const top=flatTop(L,x,1.5);if(top!==2||!clear(x,3.2))continue;
      arches.push({x:x+.5,top});lastA=x;}
    /* 화분 정원수 */
    let nextT=6;
    for(let x=4;x<L.W-2;x+=1){if(x<nextT)continue;const top=flatTop(L,x,.45);if(top<2||top>5||!clear(x,1.3))continue;
      topis.push({x:x+.5,y:top+.02,z:-.5+R()*.06,s:.9+R()*.22,a:(R()-.5)*.2,k:.94+R()*.1});nextT=x+4+R()*4;}
    /* 풀·꽃·덩굴·작은 구름송이: 반 칸씩 훑으며 발판 위 뒤쪽 가장자리에만 */
    for(let x=1;x<L.W-1;x+=.5){const top=solidTop(L,x);if(top<2)continue;const xi=Math.floor(x);if(!(L.t[(top-1)*L.W+xi]===A.TS&&L.t[top*L.W+xi]!==A.TS))continue;
      const n=low?1:2;
      for(let k=0;k<n;k++)tufts.push({x:x+(R()-.5)*.4,y:top+.03,z:-.6+R()*.22,s:.6+R()*.4,a:R()*6.3,k:.9+R()*.22});
      if(R()<(low?.08:.18))flowers.push({x:x+(R()-.5)*.3,y:top+.04,z:-.56+R()*.16,s:.8+R()*.45,a:R()*6.3,c:FC[(R()*FC.length)|0]});
      if(R()<(low?.04:.09))bushes.push({x:x+(R()-.5)*.3,y:top+.02,z:-.46+R()*.1,s:.36+R()*.28,a:R()*6.3,k:.9+R()*.18});
      if(R()<(low?.025:.06))puffs.push({x:x+(R()-.5)*.3,y:top+.02,z:-.52+R()*.1,s:.28+R()*.2,a:0,k:.96+R()*.06});
    }
    /* 재질·그리기 */
    const propsM=new T.MeshLambertMaterial({vertexColors:true});
    const glassM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false});
    const grassM=new T.MeshLambertMaterial({vertexColors:true});
    if(lanterns.length){field(lanternPostGeo(),propsM,lanterns,{r:1.9,recv:false});field(lanternGlassGeo(),glassM,glass,{r:1.4,recv:false});}
    if(topis.length)field(topiaryGeo(),propsM,topis,{r:1.7,recv:false});
    if(arches.length){const am=new T.MeshLambertMaterial({vertexColors:true});S.archs=[];
      for(const a of arches){const m=new T.Mesh(archGeo(R),am);m.name="lks2m1";m.position.set(a.x,a.top+.02,-.58);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;W3.group.add(m);S.archs.push(m)}}
    if(tufts.length)field(tuft2Geo(),grassM,tufts,{r:1});
    if(flowers.length)field(flower2Geo(),propsM,flowers,{r:1});
    if(bushes.length)field(bush2Geo(),propsM,bushes,{r:1.2});
    if(puffs.length)field(puff2Geo(),propsM,puffs,{r:1.2,recv:false});
    /* 등불 빛망울 (한 점 묶음) */
    if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3),w=lin("#ffd08a");
      glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
      const gg=new T.BufferGeometry;gg.setAttribute("position",new T.BufferAttribute(pos,3));gg.setAttribute("color",new T.BufferAttribute(col,3));
      const pts=new T.Points(gg,new T.PointsMaterial({map:glowTex(),size:1.5,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
      pts.name="lks2m1";pts.frustumCulled=false;S.group.add(pts);S.glow=pts;S.glowBase=.62;}
    S.archX=arches.map(a=>a.x);S.lanternX=lanterns.map(l=>l.x);S.topiX=topis.map(t=>t.x);
    W3.lightSpots.forEach(s=>s.i*=.4);
    if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
    A.scene.background=lin("#eea57c");A.scene.fog.color.copy(lin("#eeaa84"));light2();
  }
  function light2(){const LT=A.LT;LT.moon.color.copy(lin("#ffb27a"));LT.moon.intensity=1.45;LT.hemi.color.copy(lin("#ffd0b8"));LT.hemi.groundColor.copy(lin("#b87a68"));LT.hemi.intensity=.40;LT.amb.color.copy(lin("#a878b8"));LT.amb.intensity=.16;
    LT.key.color.copy(lin("#fff0d8"));LT.key.intensity=.30;LT.rim.color.copy(lin("#ffc07a"));LT.rim.intensity=.85;A.renderer.toneMappingExposure=.95}
  function tickS2(){const cam=A.cam,cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
    S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f});
    if(S.cloudHi)S.cloudHi.position.x+=Math.sin(t*.035)*9;
    if(S.cloudMid)S.cloudMid.position.x+=Math.sin(t*.03+1)*6;
    if(S.sky)S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.t.value=t;
    if(S.glow)S.glow.material.opacity=S.glowBase*(.84+.16*Math.sin(t*2.1));
    if(S.archs)S.archs.forEach((m,i)=>{m.rotation.z=Math.sin(t*.8+i*1.3)*.012});
    const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
    A.scene.fog.near=cam.d+.8;A.scene.fog.far=cam.d+35;capSync();
  }

  /* ========================================================================
     M-1 '내 스테이지' — 아기자기한 공방: 크림 작업실 벽지 · 나무 선반 소품 · 페넌트 · 전구 · 액자/시계 · 나무 블록
     ======================================================================== */
  const SUNM=[-12,10,8];
  const GRADEM={tint:[1.03,1.0,.97],sat:1.16,con:1.08,vig:.18,bl:.18,th:.97,lift:[0,0,0]};
  const JARC=["#e8877e","#f0b448","#57bba0","#5f9cd4","#a583d8","#ea8aa4","#e2c996"].map(lin);
  const FLAGC=["#ff7a66","#4cc4a0","#ffc24a","#5a9fdc","#a280d4","#ff8eaa"].map(lin);

  /* 민트-크림 천 덮개 (발판 윗면) */
  function cap3Geo(v){const NX=8,edge=x=>{const a=[[1,2,.05],[2,1,.046],[1,3,.038]][v];return .038+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.4)+.016*(.5-.5*Math.cos(6.2832*a[1]*x))};
    const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#c9b183"),topB=lin("#aec59c"),hi=lin("#dccb9e"),lip=lin("#4f9a7c"),edgeD=lin("#3e8268"),low=lin("#2e6656"),back=lin("#aec19a");
    const ROWS=[[-.66,-.03,0,0,-1,back,0],[-.66,.045,0,.6,-.8,topA,0],[-.30,.060,0,1,0,topA,0],[.18,.062,0,1,0,topB,0],[.48,.058,0,.9,.3,hi,0],[.58,.040,0,.6,.8,hi,0],[.632,.012,0,.3,1,lip,0],[.644,-.012,0,0,1,edgeD,.28],[.640,-.028,0,0,1,edgeD,.58],[.632,-.040,0,-.1,1,low,.86],[.600,-.046,0,-.6,.7,low,1]];
    for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);ROWS.forEach(q=>{pos.push(x-.5,q[1]-d*q[6],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
    for(let i=0;i<NX;i++)for(let k=0;k<ROWS.length-1;k++){const a=i*ROWS.length+k,b=a+ROWS.length;idx.push(a,a+1,b,b,a+1,b+1)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

  /* 선반 소품 (인스턴스 색을 곱하도록 항아리·물감통은 밝은 중성색으로 칠한다) */
  function jarGeo(){const g=[];
    g.push(paint(new T.CylinderGeometry(.105,.115,.26,12).translate(0,.13,0),"#ffffff","#dcdcdc",0,.26));
    g.push(paint(new T.CylinderGeometry(.075,.105,.05,12).translate(0,.285,0),"#ffffff","#e8e8e8",.26,.31));
    g.push(paint(new T.CylinderGeometry(.085,.085,.045,12).translate(0,.333,0),"#d8c8b0","#fff6e4",.31,.355));
    g.push(paint(box(.14,.075,.012,0,.145,.112),"#ffffff","#f2f2f2",.1,.19));
    return merge(g)}
  function plantGeo(){const g=[];
    g.push(paint(new T.CylinderGeometry(.13,.095,.17,10).translate(0,.085,0),"#b46a48","#e0a070",0,.17));
    g.push(paint(new T.CylinderGeometry(.14,.135,.035,10).translate(0,.17,0),"#c27a54","#f0b684",.15,.19));
    g.push(paint(new T.CylinderGeometry(.105,.105,.02,10).translate(0,.185,0),"#4a3428","#6a4c38",.18,.2));
    g.push(paint(ball(.135,0,.30,0,1,1.0),"#3f7f4a","#8fc862",.19,.44));
    g.push(paint(ball(.10,.085,.37,.03,1,1.0),"#448a50","#9ed46c",.28,.48));
    g.push(paint(ball(.09,-.08,.35,.04,1,1.0),"#3f7f4a","#90c864",.27,.45));
    g.push(paint(ball(.045,.03,.45,.09,-1,1),"#ffb0c0","#ffe0e8",.4,.5));
    g.push(paint(ball(.04,.11,.39,.1,-1,1),"#ffe08a","#fff4c0",.35,.43));
    return merge(g)}
  function bookGeo(){const g=[];
    g.push(paint(box(.32,.075,.22,0,.038,0),"#e87a66","#ffa890",0,.075));
    g.push(paint(box(.30,.07,.21,.02,.11,0),"#4cc0a0","#8fe0c4",.075,.145));
    g.push(paint(box(.33,.065,.22,-.015,.18,0),"#e8b24a","#ffd47a",.15,.212));
    return merge(g)}
  function canGeo(){const g=[];
    g.push(paint(new T.CylinderGeometry(.105,.105,.24,12).translate(0,.12,0),"#ffffff","#dcdcdc",0,.24));
    g.push(paint(new T.CylinderGeometry(.112,.112,.035,12).translate(0,.255,0),"#d4d4d4","#f8f8f8",.24,.28));
    g.push(paint(new T.CylinderGeometry(.112,.112,.02,12).translate(0,.02,0),"#cfcfcf","#f0f0f0",0,.035));
    return merge(g)}
  /* 페넌트 삼각 깃발: 윗변 y=0, 꼭지 y=-0.3 */
  function flagGeo(){const w=.125,h=.30;const g=new T.BufferGeometry;
    g.setAttribute("position",new T.Float32BufferAttribute([-w,0,0, w,0,0, 0,-h,0],3));
    g.setAttribute("color",new T.Float32BufferAttribute([1,1,1, 1,1,1, .80,.80,.80],3));
    g.setAttribute("normal",new T.Float32BufferAttribute([0,0,1, 0,0,1, 0,0,1],3));
    g.setIndex([0,2,1]);g.computeBoundingSphere();return g}

  function worldM1(def){
    const W3=A.W3,L=A.L,R=rand(6101),low=A.GQ&&A.GQ.level==="low";
    S={group:W3.group,layers:[],t:0,mode:"m1",capChunks:[]};
    W3.far.visible=false;
    /* 0) 하늘: 크림 작업실 벽지(아주 옅은 세로 줄무늬) → 아래는 민트빛 → 바닥은 따뜻한 나무 결 */
    const skyU={a:{value:lin("#f2d6a4")},b:{value:lin("#f4c88e")},c:{value:lin("#f0b688")},d:{value:lin("#aed4c2")},g:{value:lin("#fff0cc")},f:{value:lin("#a8764a")},s:{value:new T.Vector3(-.42,.38,-.82).normalize()},t:{value:0}};
    const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
      vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 d;uniform vec3 g;uniform vec3 f;uniform vec3 s;uniform float t;varying vec3 vD;
void main(){vec3 v=normalize(vD);float y=v.y;
vec3 k=mix(d,c,smoothstep(-0.03,0.07,y));
k=mix(k,b,smoothstep(0.06,0.24,y));
k=mix(k,a,smoothstep(0.22,0.58,y));
float st=0.5+0.5*sin(v.x*44.0);
k*=0.955+0.075*st*smoothstep(0.02,0.16,y);
float q=max(dot(v,s),0.0);
k+=g*(pow(q,8.0)*0.10+pow(q,90.0)*0.16);
k=mix(k,f,smoothstep(-0.045,-0.14,y));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
    sky.name="lks2m1";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

    const lam=new T.MeshLambertMaterial({vertexColors:true});
    const lamDS=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const addM=m=>{m.name="lks2m1";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);return m};
    const ZB=-2.78;
    /* 1) 나무 선반 두 줄 + 받침 꺾쇠 */
    const SH=[{y:4.20,z:ZB}],boards=[];
    SH.forEach(sh=>{
      for(let x=-6;x<L.W+12;x+=22)boards.push(paint(box(22,.19,.44,x+11,sh.y,sh.z),"#a8673a","#e0a460",sh.y-.095,sh.y+.095));
      for(let x=2;x<L.W+6;x+=11)boards.push(paint(box(.16,.5,.1,x,sh.y-.36,sh.z+.12),"#96582e","#c98c54",sh.y-.61,sh.y-.1));
    });
    addM(new T.Mesh(merge(boards),lam));
    /* 2) 선반 위 소품: 항아리·화분·책·물감통 */
    const jars=[],plants=[],books=[],cans=[],cnt={j:0,p:0,b:0,c:0};
    SH.forEach(sh=>{let x=1.2+R()*1.6;
      while(x<L.W+5){const r=R();
        if(r<.26){jars.push({x,y:sh.y+.095,z:sh.z+.03,s:1.15+R()*.4,k:.95+R()*.1,c:JARC[(R()*JARC.length)|0],a:R()*.6});cnt.j++}
        else if(r<.48){plants.push({x,y:sh.y+.095,z:sh.z+.03,s:1.05+R()*.4,a:(R()-.5)*.3,k:.94+R()*.1});cnt.p++}
        else if(r<.68){books.push({x,y:sh.y+.095,z:sh.z+.04,s:1.1+R()*.35,k:.94+R()*.1,a:(R()-.5)*.2});cnt.b++}
        else if(r<.86){cans.push({x,y:sh.y+.095,z:sh.z+.04,s:1.1+R()*.35,k:.94+R()*.1,c:JARC[(R()*JARC.length)|0],a:R()*.8});cnt.c++}
        else{jars.push({x,y:sh.y+.095,z:sh.z+.03,s:.7+R()*.3,k:.95+R()*.1,c:JARC[(R()*JARC.length)|0],a:R()*.6});cnt.j++}
        x+=1.75+R()*1.9;}
    });
    /* 3) 알록달록 페넌트 가랜드 (두 줄, 가운데가 처지는 곡선) */
    const flags=[];
    const gar=(x0,x1,y0,sag,z)=>{const n=Math.max(4,Math.round((x1-x0)/.56));
      for(let i=0;i<=n;i++){const u=i/n,uu=2*u-1,x=x0+(x1-x0)*u,y=y0-sag*(1-uu*uu),slope=4*sag*uu/(x1-x0);
        flags.push({x,y:y-.005,z,s:1,a:0,t:Math.atan(slope)*.85,c:FLAGC[i%FLAGC.length],k:.95+R()*.1});}};
    const mid=L.W*.5;
    gar(-6,mid+3,6.52,.5,ZB+.42);gar(mid-3,L.W+10,6.52,.5,ZB+.42);
    if(!low)gar(-2,L.W+6,6.0,.4,ZB+.52);
    /* 4) 벽 장식: 꽃 액자 · 하트 액자 · 둥근 시계 (선반 사이 높이) */
    {const pic=[];
      const frame=(x,y)=>paint(box(.95,1.15,.06,x,y,ZB-.16),"#a8673a","#e0a460",y-.575,y+.575);
      const paper=(x,y)=>paint(box(.79,.99,.04,x,y,ZB-.15),"#f6e6c4","#fff6dc",y-.5,y+.5);
      const fx=13.5,fy=5.45;pic.push(frame(fx,fy),paper(fx,fy));
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],i)=>pic.push(paint(ball(.13,fx+dx*.17,fy+.08+dy*.17,ZB-.115,0,1),i%2?"#ff8fb0":"#ffb0c8",i%2?"#ffc8dc":"#ffdce8",fy-.2,fy+.2)));
      pic.push(paint(ball(.11,fx,fy+.08,ZB-.10,-1,1),"#ffd35c","#fff0a8",fy,fy+.15));
      pic.push(paint(box(.05,.42,.03,fx,fy-.30,ZB-.12),"#4f8a52","#8fc47a",fy-.55,fy-.1));
      pic.push(paint(ball(.1,fx+.12,fy-.2,ZB-.12,0,.6),"#4f8f56","#a5d674",fy-.32,fy-.12));
      const hx=34.5,hy=5.42;pic.push(frame(hx,hy),paper(hx,hy));
      pic.push(paint(ball(.15,hx-.11,hy+.1,ZB-.115,1,1),"#ff8fa8","#ffc0d0",hy-.05,hy+.3));
      pic.push(paint(ball(.15,hx+.11,hy+.1,ZB-.115,1,1),"#ff8fa8","#ffc0d0",hy-.05,hy+.3));
      const ht=new T.ConeGeometry(.23,.3,4);ht.rotateZ(Math.PI);ht.scale(1,1,.28);ht.translate(hx,hy-.16,ZB-.115);
      pic.push(paint(ht,"#ff8fa8","#ffc0d0",hy-.32,hy-.02));
      const cx0=55.5,cy0=5.45;
      const rim=new T.TorusGeometry(.42,.06,8,26);rim.translate(cx0,cy0,ZB-.14);pic.push(paint(rim,"#a8673a","#e0a460",cy0-.5,cy0+.5));
      const face=new T.CircleGeometry(.40,26);face.translate(cx0,cy0,ZB-.16);pic.push(paint(face,"#f6ecd2","#fffaea",cy0-.5,cy0+.5));
      pic.push(paint(box(.04,.28,.02,cx0,cy0+.12,ZB-.11),"#6a4c3c","#8a6a54",cy0,cy0+.26));
      pic.push(paint(box(.20,.04,.02,cx0+.09,cy0+.02,ZB-.11),"#6a4c3c","#8a6a54",cy0,cy0+.2));
      addM(new T.Mesh(merge(pic),lamDS));
    }
    /* 5) 천장 전구 등: 줄 + 갓 + 빛나는 전구 + 빛망울 */
    const glows=[];
    {const cords=[],shadeC=[["#d96a54","#ff9e84"],["#3fa88a","#7fd8bc"],["#d9a23c","#ffd47a"],["#5a8fc8","#9ec8ec"]],TOP=7.4;
      /* 별(스타 코인) 주변은 비워 둔다: 별과 겹치는 천장 전구 등은 옆으로 살짝 비켜 놓는다 */
      const avoidX=[];
      try{const v=new T.Vector3();W3.group.updateMatrixWorld(true);W3.group.traverse(o=>{if(o.name==="coin_star_p2"&&o.isMesh){o.getWorldPosition(v);avoidX.push(v.x)}})}catch(e){}
      for(const c of(L.coins||[]))if(c.bon45)avoidX.push(c.x);
      const STAR_PAD=2.1,lampX=[];
      const freeX=x=>{let lx=x;for(let i=0;i<5;i++){let hit=null;for(const ax of avoidX){if(Math.abs(ax-lx)<STAR_PAD){hit=ax;break}}if(hit===null)return lx;lx=lx>=hit?hit+STAR_PAD+.25:hit-STAR_PAD-.25}return null};
      let k=0;
      for(let x=7;x<L.W+4;){
        const ly=5.92+R()*.32,step=11.5+R()*3.5,lx=freeX(x);
        if(lx!==null&&lx>5&&lx<L.W+6&&!lampX.some(p=>Math.abs(p-lx)<3.5)){
          const cc=shadeC[k%4],zz=ZB+.62;
          const cg=paint(new T.CylinderGeometry(.016,.016,TOP-ly-.06,5,1,true).translate(lx,(TOP+ly+.06)/2,zz),"#6e4c3a","#9a7458",0,TOP);cords.push(cg);
          const sh=new T.ConeGeometry(.33,.30,14);sh.translate(lx,ly+.17,zz);cords.push(paint(sh,cc[0],cc[1],ly+.02,ly+.32));
          const sh2=new T.CylinderGeometry(.045,.045,.06,8);sh2.translate(lx,ly+.35,zz);cords.push(paint(sh2,"#6e4c3a","#9a7458",ly+.32,ly+.38));
          const bulb=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshBasicMaterial({color:lin("#fff0bc"),toneMapped:false,fog:false}));bulb.position.set(lx,ly+.01,zz);addM(bulb);
          lampX.push(lx);glows.push([lx,ly-.02,zz+.08]);k++;
        }
        x+=step;}
      addM(new T.Mesh(merge(cords),lamDS));
      S.lampX=lampX;S.starX=avoidX;
    }
    /* 6) 발판 위 소품: 화분·물감통 (뒤쪽 가장자리) */
    const clear1=(x,pad)=>{for(const c of(L.cps||[]))if(Math.abs(c.x-x)<pad)return false;if(L.goal&&Math.abs(L.goal.x-x)<pad+1)return false;if(L.exitX!==undefined&&Math.abs(L.exitX-x)<pad+1)return false;
      for(const it of(L.items||[]))if(Math.abs(it.x+.5-x)<pad)return false;
      for(const m of(L.movers||[])){const a=m.x0-1.5,b=m.x0+m.w+(m.axis==="x"?(m.range||0):0)+1.5;if(x>a-pad&&x<b+pad)return false}
      return true};
    const fp=[],fc=[];let nx=4.5;
    for(let x=3;x<L.W-2;x+=1){if(x<nx)continue;const top=flatTop(L,x,.5);if(top<2||top>6||!clear1(x,1.4))continue;
      if(R()<.55){fp.push({x:x+(R()-.5)*.2,y:top+.02,z:-.44,s:1.05+R()*.3,a:(R()-.5)*.25,k:.95+R()*.1});nx=x+5+R()*4;}
      else{fc.push({x,y:top+.02,z:-.44,s:1.0+R()*.25,a:R()*1.2,k:.95+R()*.1,c:JARC[(R()*JARC.length)|0]});nx=x+5+R()*4;}
    }
    /* 그리기 */
    if(jars.length)field(jarGeo(),lam,jars,{r:1.1,recv:false});
    if(cans.length)field(canGeo(),lam,cans,{r:1.1,recv:false});
    if(books.length)field(bookGeo(),lam,books,{r:1.1,recv:false});
    if(plants.length)field(plantGeo(),lam,plants,{r:1.3,recv:false});
    if(flags.length){const fm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});field(flagGeo(),fm,flags,{r:1.4,recv:false})}
    if(fp.length)field(plantGeo(),lam,fp,{r:1.4,recv:false});
    if(fc.length)field(canGeo(),lam,fc,{r:1.3,recv:false});
    if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3),w=lin("#ffd890");
      glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
      const gg=new T.BufferGeometry;gg.setAttribute("position",new T.BufferAttribute(pos,3));gg.setAttribute("color",new T.BufferAttribute(col,3));
      const pts=new T.Points(gg,new T.PointsMaterial({map:glowTex(),size:1.35,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
      pts.name="lks2m1";pts.frustumCulled=false;S.group.add(pts);S.glow=pts;S.glowBase=.36;}
  }

  function afterM1(def){
    const W3=A.W3,L=A.L,M=A.M,R=rand(88);
    const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
    /* 꿀빛 나무결 블록(아기자기한 나무 장난감 블록) + 딸기우유빛 벽돌 */
    const wall=woodMat({a:V("#dba468"),b:V("#c78f56"),c:V("#eac28a"),gap:V("#6e3f28"),w:1.05,h:.34},"m1wood");
    const brick=stoneMat({a:V("#e08a86"),b:V("#d07478"),c:V("#e9a894"),gap:V("#6a3844"),w:.5,h:.34},"s2stone");
    W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="lks2m1")return;
      if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
    const old=W3.brickMat;
    for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old)m.material=brick}
    W3.brickMat=brick;
    /* 민트-크림 천 덮개 */
    const caps=[];
    for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps.push({x:x+.5,y:y+1.02,z:0,s:1,k:.93+R()*.12,tx:x,ty:y,tv:A.TS});
    S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
    if(caps.length)field(cap3Geo(0),S.capM,caps,{r:1.5}).forEach(m=>S.capChunks.push(m));
    /* 움직이는 발판 → 민트 체크 천 판 + 크림 끝 */
    const movT=tex("s2m1-mov1",256,64,(g)=>{g.fillStyle="#f8f2dc";g.fillRect(0,0,256,64);
      g.fillStyle="rgba(110,196,168,.5)";for(let x=0;x<256;x+=32){g.fillRect(x,0,16,64)}for(let y=0;y<64;y+=32){g.fillRect(0,y,256,16)}
      g.fillStyle="rgba(255,255,255,.5)";for(let x=0;x<256;x+=32)for(let y=0;y<64;y+=32)g.fillRect(x,y,16,16);
      g.fillStyle="#5aa88c";g.fillRect(0,0,256,6);g.fillRect(0,58,256,6);
      g.fillStyle="#a8dcc8";g.fillRect(0,2,256,2);g.fillRect(0,60,256,2);
      g.fillStyle="#5aa88c";[14,242].forEach(x=>{g.fillRect(x-8,9,16,46);g.fillStyle="#a8dcc8";g.fillRect(x-8,9,5,46);g.fillStyle="#5aa88c"});
      /* 작은 하트 */
      g.fillStyle="rgba(232,110,140,.85)";const putH=(x,y)=>{g.beginPath();g.arc(x-5,y,5,0,7);g.arc(x+5,y,5,0,7);g.moveTo(x-9.5,y+2);g.lineTo(x,y+13);g.lineTo(x+9.5,y+2);g.fill()};
      putH(74,26);putH(170,26);});
    const movM=A.std({color:16777215,map:movT,roughness:.86,metalness:.02,envMapIntensity:.22});
    const trimM=A.std({color:0x5aa88c,roughness:.5,metalness:.15,envMapIntensity:.4});
    (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;if(!m.strider)mesh.children.forEach(c=>{if(c.isMesh)c.material=trimM})});
    W3.lightSpots.forEach(s=>s.i*=.4);
    if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
    A.scene.background=lin("#e9b784");A.scene.fog.color.copy(lin("#eac596"));lightM();
  }
  function lightM(){const LT=A.LT;LT.moon.color.copy(lin("#ffe0b4"));LT.moon.intensity=.95;LT.hemi.color.copy(lin("#fff1d6"));LT.hemi.groundColor.copy(lin("#a8825e"));LT.hemi.intensity=.40;LT.amb.color.copy(lin("#ffd9b0"));LT.amb.intensity=.15;
    LT.key.color.copy(lin("#fff4d8"));LT.key.intensity=.22;LT.rim.color.copy(lin("#ffcf9a"));LT.rim.intensity=.5;A.renderer.toneMappingExposure=.85}
  function tickM1(){const cam=A.cam,cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
    if(S.sky)S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.t.value=t;
    if(S.glow)S.glow.material.opacity=S.glowBase*(.85+.15*Math.sin(t*1.9));
    const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
    A.scene.fog.near=cam.d+3;A.scene.fog.far=cam.d+45;capSync();
  }

  /* ---------- 밖으로 내보내는 물건 ---------- */
  function world(def){if(!on(def))return;if(isS2(def))worldS2(def);else worldM1(def);}
  function after(def){if(!on(def)){S=null;return}if(!A.L||!(A.W3&&A.W3.group))return;if(isS2(def))afterS2(def);else afterM1(def);}
  function tick(){if(!S||!A.L||!A.L.def||!on(A.L.def))return;const st=A.state;if(st==="map"||st==="select")return;if(S.mode==="s2")tickS2();else tickM1();}
  const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?(S.mode==="m1"?SUNM:SUN2):null,grade:()=>S?(S.mode==="m1"?GRADEM:GRADE2):null,mood:k=>{if(S)S.mood=k||null},state:()=>S};
  try{window.__LK2M1=api}catch(e){}
  return api;
}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W=make(A);
  return {
    on:d=>W.on(d)?true:m1.on(d),
    world:d=>{if(W.on(d))W.world(d);else m1.world(d)},
    after:d=>{try{m1.after(d)}catch(e){}W.after(d)},
    tick:()=>{try{m1.tick&&m1.tick()}catch(e){}W.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun&&m1.sun();if(s)return s;return W.sun()},
    grade:()=>{const g=m1.grade&&m1.grade();if(g)return g;return W.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W.mood(k)},
    state:()=>W.state()||(m1.state?m1.state():null)
  };
};
})();
