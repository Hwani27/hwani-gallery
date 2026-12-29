/* 지금 바로 점프 — 외전 E-3 '악몽 숲'(wk dream · n595 3 · uid595 dream-3, 테마 fortress 공유) 전용 새 그림체
   - 기본 켜짐(다른 그림체 모듈과 같은 규칙). 주소에 ?look=off · ?look=0 · ?look=classic 을 붙이면 예전 그림체 그대로다.
   - 이 무대(E-3)에서만 켜진다. 다른 무대(특히 테마가 같은 2-3 불꽃 요새)에서는 기존 JUMPLOOK 체인을 그대로 넘긴다.
   - 보이는 모양만 바꾼다. 타일·적 자리·속도·부딪히는 크기·카메라·난이도·저장·광고·결제는 한 줄도 건드리지 않는다.
   - '불꽃 지하가 꿈속에서 엉뚱한 숲이 됐다'(악몽 숲): 검붉은 보랏빛 밤하늘 + 붉은보라 안개 바다(직선 수평선 없음),
     밑동이 안개에 녹는 뒤틀린 악몽 나무·부서진 불꽃 지하 아치 실루엣, 땅에 박힌 뒤틀린 나무·불씨 꽃·벽 등불을 받치는 악몽 나무 기둥,
     검붉은 악몽 벽돌 발판(불씨 균열) + 흑보랏빛 가시 벽돌 + 불씨가 박힌 둥근 덮개 판석, 떠오르는 불씨·꿈가루와 빨간 눈, 접지 그림자.
   - theme "fortress" 는 2-3 불꽃 요새와 공유하므로 테마만으로 판별하지 않는다: def.id!=="cut" && (uid595==="dream-3" || (wk==="dream" && n595===3)).
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다(100% 절차 자산). */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* 악몽 숲 한 무대에만. 테마가 같은 2-3 불꽃 요새(nether-3)·다른 꿈 무대·컷신(def.id==="cut")에는 절대 켜지 않는다 */
const isNight=def=>!!def&&def.id!=="cut"&&(def.uid595==="dream-3"||(def.wk==="dream"&&def.n595===3));

function make(A){
const on=def=>STAR&&isNight(def);
/* 불씨 달빛: 왼쪽 위 앞. 그림자·림라이트 방향 */
const SUN=[-11,8,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};

const PAL={skyTop:"#0e0828",skyMid:"#301044",skyLow:"#6e1c48",skyHor:"#b84a4c",glow:"#ffb46e",ember:"#ff7a3a",
  washA:"#7c2666",washB:"#d8604a",haze:"#8e365e",hazeCool:"#452060",hazeDeep:"#2a1040",lit:"#ffc8a6",shade:"#431a54"};
const HZC=lin(PAL.haze);
let S=null;

/* ---------- 모양 만들기 (w5-4·w2-3 새 그림체 문법 재사용) ---------- */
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
function chunk(r,x,y,z,detail,sy){const g=(new T.IcosahedronGeometry(r,detail||0)).toNonIndexed();g.scale(1,sy||1,1);g.computeVertexNormals();g.translate(x||0,y||0,z||0);return g}
/* 굽은 줄기·가지 한 마디: p0→p1 원뿔대 */
function limb(p0,p1,r0,r1,seg){const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2],len=Math.sqrt(dx*dx+dy*dy+dz*dz)||.001;
  const g=new T.CylinderGeometry(Math.max(.004,r1),Math.max(.004,r0),len,seg||5,1,true);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).normalize());
  g.translate(0,len/2,0);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q));g.translate(p0[0],p0[1],p0[2]);return g}
/* 굽은 줄기: CatmullRom 곡선을 따라 원뿔대를 이어 붙여 굵기를 밑동 r0 → 끝 r1 로 점점 줄인다 */
function tube(pts,r0,r1,seg,steps){const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2])),false,"catmullrom",.5);
  const n=steps||Math.max(2,pts.length*2-2),out=[];
  for(let i=0;i<n;i++){const a=cv.getPoint(i/n),b=cv.getPoint((i+1)/n);out.push(limb([a.x,a.y,a.z],[b.x,b.y,b.z],r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n,seg))}
  return out}
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="e3look";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.zz||p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(14,5,22,.80)");q.addColorStop(.45,"rgba(14,5,22,.48)");q.addColorStop(1,"rgba(14,5,22,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}
function lavaTex(){if(lavaTex.t)return lavaTex.t;const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,"#ff5a20");gr.addColorStop(.5,"#ff8e2a");gr.addColorStop(1,"#ffc24a");g.fillStyle=gr;g.fillRect(0,0,256,128);
  const r=rand(31);for(let i=0;i<46;i++){const x=r()*256,y=r()*128,w=14+r()*46,h=4+r()*9;g.fillStyle=`rgba(${150+r()*40|0},${40+r()*30|0},${16+r()*12|0},${.25+r()*.3})`;g.beginPath();g.ellipse(x,y,w,h,r()*.5,0,6.3);g.fill()}
  for(let i=0;i<28;i++){const x=r()*256,y=r()*128,w=8+r()*30;g.fillStyle=`rgba(255,${220+r()*30|0},${120+r()*60|0},${.35+r()*.35})`;g.beginPath();g.ellipse(x,y,w,2+r()*4,0,0,6.3);g.fill()}
  for(let i=0;i<16;i++){const x=r()*256,y=r()*128;g.fillStyle=`rgba(70,16,40,${.16+r()*.2})`;g.beginPath();g.ellipse(x,y,6+r()*18,3+r()*5,r(),0,6.3);g.fill()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return lavaTex.t=t}

/* ---------- 재질: 검붉은 악몽 벽돌(발판 S)·흑보랏빛 가시 벽돌(BR). 둥근 모서리 + 불씨 균열 ---------- */
function brickMat(o,key){const m=A.std({color:16777215,roughness:.92,metalness:.02,envMapIntensity:.22});m.extensions={derivatives:true};
  const emberLine=key==="brick";
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uHot={value:o.hot};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uHot;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
float e3q(vec2 q,vec2 sz,out vec2 lp,out vec2 id,out vec2 hs,out float ins,out float aa){float row=floor(q.y/sz.y+0.001);float wd=sz.x*(0.84+0.36*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));id=vec2(floor(sx),row);
  lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/sz.y+0.001)-0.5)*sz.y);hs=vec2(wd,sz.y)*0.5-0.020;
  aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.10);ins=1.0-smoothstep(-aa,aa,d);return d;}`)
      .replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 lp,id,hs;float ins,aa;float d=e3q(q,uSz,lp,id,hs,ins,aa);
float bev=lbox(lp+vec2(0.034,-0.044),hs,0.10)-lbox(lp-vec2(0.034,-0.044),hs,0.10);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.74,lh(id+7.0))*0.72);st*=0.86+0.26*lh(id+13.0);
st*=1.0-0.22*smoothstep(0.62,0.92,lh(floor(lp*9.0)+id*2.3));
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);
vec3 sc=mix(uGap,st,mix(ins,0.88,far));
${emberLine?`/* 가시 벽돌: 틈 줄눈이 불씨로 달아오른다 */float gl=step(0.42,lh(id+4.4))*ins;sc=mix(sc,uHot,(1.0-ins)*0.58*gl);
/* 가시 긁힌 자국 */float th=1.0-smoothstep(0.0,0.030,abs(lp.x*0.72-lp.y*0.72+0.08*sin(lp.y*15.0+id.x*2.0)));sc=mix(sc,uHot,th*step(0.58,lh(id+6.1))*0.38);`
:`/* 악몽 벽돌: 드문 벽돌에 스며든 불씨 균열 */float f0=step(0.76,lh(id+5.3))*0.8+step(0.94,lh(id+9.1))*0.45;float ck=(1.0-smoothstep(0.0,0.020,abs(lp.x+0.10*sin(lp.y*11.0+id.x*2.7+id.y*1.3)+0.03*sin(lp.y*27.0+id.y))));sc=mix(sc,uHot,ck*f0*ins*0.88);`}
diffuseColor.rgb*=sc;}`)
      .replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 lp,id,hs;float ins,aa;float d=e3q(q,uSz,lp,id,hs,ins,aa);
${emberLine?`float gl=step(0.42,lh(id+4.4))*ins;totalEmissiveRadiance+=uHot*(1.0-ins)*gl*0.38;`
:`float f0=step(0.76,lh(id+5.3))*0.8+step(0.94,lh(id+9.1))*0.45;float ck=(1.0-smoothstep(0.0,0.020,abs(lp.x+0.10*sin(lp.y*11.0+id.x*2.7+id.y*1.3)+0.03*sin(lp.y*27.0+id.y))));totalEmissiveRadiance+=uHot*ck*f0*ins*0.95;`}}`);
  };m.customProgramCacheKey=()=>"e3brick_"+(key||"a");return m}

/* 덮개 판석(발판 윗면): 검붉은 이끼 판 + 불씨 입술. 셰이더로 숯불 이끼·불씨 가루를 더한다 */
function capMat(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.02,envMapIntensity:.24});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat m=sin(q.x*.95+q.y*1.7)+sin(q.x*2.3-q.y*1.3+1.0);\ndiffuseColor.rgb*=.78+.18*ch(floor(q*vec2(11.0,7.0)));\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.26,1.02,.94),smoothstep(.15,1.45,m)*.30);\nfloat em=step(.955,ch(floor(q*vec2(9.0,6.0))+3.1));\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0,.62,.30)*1.25,em*.82);}").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n{vec2 q=vLw.xz;float em=step(.955,ch(floor(q*vec2(9.0,6.0))+3.1));totalEmissiveRadiance+=vec3(1.0,.44,.18)*em*.9;}")};
  m.customProgramCacheKey=()=>"e3cap";return m}
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.085],[2,1,.11],[1,3,.07]][v];return .060+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.040*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#311233"),topB=lin("#41153c"),hi=lin("#571d48"),lip=lin("#ff8a4c"),lipHi=lin("#ffc476"),edgeD=lin("#a63a44"),low=lin("#521a34"),back=lin("#2a1030");
  const ROWS=[[-.665,-.030,0,0,-1,back],[-.665,.048,0,.60,-.80,topA],[-.30,.056,0,1,0,topA],[.14,.060,0,1,0,topB],[.46,.056,0,.95,.30,hi],[.592,.046,0,.86,.50,lip],[.642,.016,0,.45,.89,lipHi],[.662,-.026,0,.16,1,edgeD],[.654,-.044,0,-.10,1,low],[.628,-.048,0,-.55,.78,low],[.60,-.05,0,-.80,.58,back]];
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);ROWS.forEach(q=>{pos.push(x-.5,q[1]-d*(q[6]||0),q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<ROWS.length-1;k++){const a=i*ROWS.length+k,b=a+ROWS.length;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 소품: 뒤틀린 악몽 나무 · 부서진 불꽃 지하 아치 · 벽 등불 나무 · 불씨 꽃 · 가시 새싹 · 자갈 ---------- */
function treeShape(R,h,twist,leafy){const body=[],buds=[],eyes=[];const n=5;
  /* 굽은 고목 줄기: 5마디 곡선 제어점 + 밑동 뿌리 → 끝 굵기 테이퍼 */
  let x=0,y=0,z=0,ang=(R()-.5)*.5;const pts=[[0,0,0]];
  for(let i=1;i<=n;i++){const seg=h/n*(.88+R()*.22);ang+=(R()-.5)*twist*1.7;x+=Math.sin(ang)*seg*.42;y+=seg*.95;z+=(R()-.5)*.14;pts.push([x,y,z])}
  tube(pts,.36,.115,5,7).forEach(g=>body.push(paint(g,"#241030","#6e2a62",0,h)));
  /* 뿌리: 밑동에서 옆·앞뒤로 퍼지며 땅으로 내려가는 굽은 뿌리 세 갈래 */
  for(let i=0;i<3;i++){const ra=(i/3)*6.2832+(R()-.5)*.7,dx=Math.cos(ra),dz=Math.sin(ra)*.42,d=.58+R()*.34;
    tube([[0,.30+R()*.08,0],[dx*d*.42,.19+R()*.06,dz*d*.42],[dx*d*.78,.05,dz*d*.8],[dx*d,-.16,dz*d]],.165,.028,4,3).forEach(g=>body.push(paint(g,"#241030","#5a2252",0,h)))}
  const at=t=>{const f=t*n,i0=Math.min(n-1,Math.floor(f)),u=f-i0,a=pts[i0],b=pts[i0+1];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]};
  const tips=[],twigs=[];
  /* 불규칙하게 굽은 가지 네 갈래(층마다 좌우 번갈아, 아래 가지가 더 길다) + 곡선 곁가지 */
  for(let i=0;i<4;i++){const t=.42+i*.155,a=at(t),side=(i%2?1:-1);
    const len=h*(.34+R()*.15)*(1.08-.45*t),lift=(i===3?.34:.16)+R()*.2,dir=side*(.62+R()*.55);
    const m1=[a[0]+dir*len*.32,a[1]+len*(.02+R()*.07),a[2]+(R()-.5)*.14];
    const m2=[a[0]+dir*len*.68,a[1]+len*(lift*.5+R()*.06),a[2]+(R()-.5)*.22];
    const b=[a[0]+dir*len,a[1]+len*(lift+R()*.16),a[2]+(R()-.5)*.28];
    tube([a,m1,m2,b],.125*(1-.3*t),.034,4,4).forEach(g=>body.push(paint(g,"#2a1236","#7c2e6a",0,h)));
    tips.push(b);
    for(let k=0;k<2;k++){if(R()<(k?.5:.9)){const base=k?m2:m1,tl=len*(.32+R()*.3),s2=(R()<.5?1:-1);
      const t1=[base[0]+dir*tl*.45,base[1]+tl*(.14+R()*.14),base[2]+(R()-.5)*.2];
      const t2=[base[0]+(dir*.82+s2*.24)*tl,base[1]+tl*(.32+R()*.3),base[2]+(R()-.5)*.3];
      tube([base,t1,t2],.05,.015,4,3).forEach(g=>body.push(paint(g,"#2a1236","#7c2e6a",0,h)));
      twigs.push(t2)}}}
  if(leafy){const k=Math.min(1.6,Math.max(.8,h/4.2));
    const canopy=tips.concat(twigs.slice(0,2));
    canopy.forEach((tp,i)=>{const r=(.34+R()*.22)*k;body.push(paint(ball(r,tp[0],tp[1]+r*.12,tp[2],1,.66),"#2c0f42","#8a2f72",tp[1]-r,tp[1]+r*1.2));
      body.push(paint(ball(r*.72,tp[0]+(.35+R()*.4)*(i%2?1:-1)*r,tp[1]+r*.45,tp[2]+(R()-.5)*.24,1,.7),"#2c0f42","#a83a7a",tp[1]-r,tp[1]+r*1.4));
      if(R()<.6)body.push(paint(ball(r*.55,tp[0]+(R()-.5)*r*1.2,tp[1]+r*.72,tp[2]+(R()-.5)*.2,1,.72),"#2c0f42","#b24484",tp[1]-r,tp[1]+r*1.6))});
    const t0=at(.98);body.push(paint(ball((.42+R()*.22)*k,t0[0],t0[1]+.2,t0[2],1,.68),"#2c0f42","#a03a7c",t0[1]-.4,t0[1]+.9))}
  tips.slice(0,3).forEach(tp=>{if(R()<.7){const bx=tp[0]+(R()-.5)*.24,by=tp[1]-.05-R()*.12,bz=tp[2]+.28+R()*.12;
    buds.push(paint(new T.OctahedronGeometry(.078,0).scale(.8,1.4,.8).translate(bx,by,bz),"#ff7a2a","#ffe493",by-.1,by+.12))}});
  if(R()<.72){const a=pts[2],ex=a[0]+(R()-.5)*.24,ey=a[1]+.14,ez=a[2]+.34;eyes.push([ex-.085,ey,ez],[ex+.085,ey,ez])}
  return {body:merge(body),buds:buds.length?merge(buds):null,eyes}}
/* 꿈속 벽 등불을 받치는 기둥 같은 뒤틀린 나무(높이 ~7.3). 게임의 wtorch 등불이 허공에 뜨지 않게 그 자리 뒤에 세운다 */
function lanternTree(R){const body=[],buds=[],eyes=[];const h=7.3;
  /* 줄기: 벽 등불 받침(로컬 y≈6.5) 바로 아래에서 끝난다. 예전 꼭대기 수관 구슬이 등불을 가리던 자리를 비웠다 */
  const pts=[[0,0,0],[.14,1.4,-.02],[-.10,2.8,.03],[.10,4.0,.0],[-.04,4.9,-.02],[.06,5.7,-.04],[.02,6.30,-.03]];
  {const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2])),false,"catmullrom",.5);
   for(let i=0;i<8;i++){const a=cv.getPoint(i/8),b=cv.getPoint((i+1)/8);body.push(paint(limb([a.x,a.y,a.z],[b.x,b.y,b.z],.36-i*.034,.36-(i+1)*.034,6),"#231030","#6a2a60",0,h))}}
  for(let i=0;i<3;i++){const ra=(i/3)*6.2832+.4+i*.5,dx=Math.cos(ra),dz=Math.sin(ra)*.4,d=.62;
    tube([[0,.32,0],[dx*d*.45,.18,dz*d*.45],[dx*d*.85,.0,dz*d*.85],[dx*d,-.16,dz*d]],.17,.03,4,3).forEach(g=>body.push(paint(g,"#231030","#5a2252",0,h)))}
  [[3.75,-1.55,-.06],[4.95,1.55,-.12],[6.05,.55,0]].forEach((q,i)=>{const a=pts[3],b=[q[0],q[1],q[2]];
    tube([a,[b[0]*.5,(a[1]+b[1])*.5+.1,b[2]],b],.13,.045,4,3).forEach(g=>body.push(paint(g,"#281236","#7a2e68",0,h)));
    const c=[b[0]+(i%2?-1:1)*.55,b[1]+.42,b[2]+.12];
    tube([b,[c[0],c[1]-.06,c[2]],c],.07,.022,4,2).forEach(g=>body.push(paint(g,"#281236","#7a2e68",0,h)));
    body.push(paint(ball(.42,b[0]+(i%2?-.25:.25),b[1]+.52,.04,0,.6),"#34104a","#9a3478",b[1],b[1]+.95));
    if(i!==1)buds.push(paint(new T.OctahedronGeometry(.085,0).scale(.8,1.4,.8).translate(c[0],c[1]-.06,.36),"#ff7a2a","#ffe493",c[1]-.2,c[1]+.05))});
  /* 등불 좌우로 비켜난 수관 두 무리: 등불(로컬 x≈0, y≈6.5~6.8)과 사이를 띄워 겹침을 없앤다 */
  [[-1,6.55,.42],[1,6.2,.36]].forEach((q,i)=>{const a=pts[5],b=[q[0]*1.55,q[1]+.25,-.05],c=[q[0]*2.0,q[1]+.62,0];
    tube([a,[b[0]*.55,b[1]-.12,-.04],b],.11,.045,4,3).forEach(g=>body.push(paint(g,"#281236","#7a2e68",0,h)));
    tube([b,[b[0]+(c[0]-b[0])*.5,b[1]+.2,-.02],c],.055,.018,4,2).forEach(g=>body.push(paint(g,"#281236","#7a2e68",0,h)));
    body.push(paint(ball(q[2],c[0],c[1]+.05,0,0,.62),"#34104a","#9a3478",c[1]-.3,c[1]+.5));
    body.push(paint(ball(q[2]*.66,c[0]-(i?q[2]*.9:-q[2]*.5),c[1]-.15,0,0,.6),"#34104a","#84306e",c[1]-.4,c[1]+.4))});
  eyes.push([.5,5.42,.44],[.68,5.42,.44]);
  return {body:merge(body),buds:buds.length?merge(buds):null,eyes}}
function ruinShape(R,w,hA,hB){const body=[],buds=[];
  const mkP=(x,bh)=>{body.push(paint(new T.BoxGeometry(.58,bh,.62).translate(x,bh/2,0),"#33102e","#a83c50",0,bh));
    const nb=Math.max(1,Math.round(bh/.46));for(let j=0;j<nb;j++)body.push(paint(new T.BoxGeometry(.66,.11,.70).translate(x,j*.46+.10,0),"#280b26","#7a2844",j*.46,j*.46+.14));
    body.push(paint(new T.BoxGeometry(.34,.26,.5).translate(x,bh+.13,0),"#4a1636","#d0565a",bh,bh+.26));
    body.push(paint(new T.BoxGeometry(.22,.26,.34).translate(x+(x<0?.44:-.44),bh+.13,0),"#4a1636","#b24452",bh,bh+.26))};
  mkP(-w/2,hA);mkP(w/2,hB);
  const mn=Math.min(hA,hB);
  if(mn>1.1)body.push(paint(new T.BoxGeometry(w+.9,.30,.66).translate((hA>hB?.35:-.35),mn+.42,0),"#371130","#b84652",mn+.2,mn+.6));
  if(Math.abs(hA-hB)>.5){const tx=hA>hB?-w/2:w/2;body.push(paint(new T.BoxGeometry(1.1,.24,.6).translate(tx+(hA>hB?.45:-.45),Math.max(hA,hB)+.28,0),"#371130","#b84652",Math.max(hA,hB)+.1,Math.max(hA,hB)+.45))}
  for(let i=0;i<2;i++){const bx=-w/2+R()*w,by=.5+R()*Math.max(hA,hB)*.8;buds.push(paint(new T.OctahedronGeometry(.07,0).translate(bx,by,.36),"#ff7a2a","#ffe493",by-.1,by+.1))}
  return {body:merge(body),buds:buds.length?merge(buds):null}}
function flowerGeo(v){const g=[];const h=.26+v*.05;
  g.push(paint(new T.BoxGeometry(.035,h,.035).translate(0,h/2,0),"#30122e","#7a2a54",0,h));
  g.push(paint(new T.BoxGeometry(.12,.03,.05).rotateZ(.5).translate(.05,h*.55,0),"#34122e","#8a3058",0,h));
  const cy=h+.05,np=5;
  for(let i=0;i<np;i++){const a=i/np*6.2832+v*.7;const px=Math.cos(a)*.11,pz=Math.sin(a)*.10;
    const pet=new T.OctahedronGeometry(.075+v*.008,0);pet.scale(1,.34,1);pet.rotateZ(-.34);pet.rotateY(a);pet.translate(px,cy+.02+Math.sin(a)*.025,pz*.5);
    g.push(paint(pet,"#8a2450",v===1?"#ffb070":"#ff9a5e",cy-.06,cy+.07))}
  g.push(paint(new T.OctahedronGeometry(.05,0).translate(0,cy+.035,0),"#ffd67a","#fff4cc",cy-.02,cy+.09));
  return merge(g)}
function flowerGeos(){if(!flowerGeos.g)flowerGeos.g=[flowerGeo(0),flowerGeo(1),flowerGeo(2)];return flowerGeos.g}
function sprigGeo(){const g=[];for(let k=0;k<4;k++){const a=(k-1.5)*.42;const c=new T.ConeGeometry(.035,.34+((k===1||k===2)?.12:0),4);c.translate(0,.17,0);c.rotateZ(a);c.translate((k-1.5)*.035,0,(k%2?.05:-.04));g.push(paint(c,"#24102e","#8a2e58",0,.48))}return merge(g)}
function pebbleGeo(){return merge([chunk(.17,0,.09,0,0,.6)].map(g=>paint(g,"#240e2c","#6a2444",0,.2)))}

/* ---------- 뒤 풍경 ---------- */
/* 1D 높이: 발판 뒤 들판(먼 곳은 붉은보라 안개 바다로 녹는다) */
function gy(x,z){const d=-z;let h=-1.52+.10*Math.sin(x*.23+z*.41)+.06*Math.sin(x*.51-z*.27+1.2);
  h+=smooth(4,18,d)*.34+smooth(16,42,d)*1.25;
  h+=smooth(3,16,d)*(.14*Math.sin(x*.25+.8)+.08*Math.sin(x*.54+2.1));
  h+=smooth(10,46,d)*(.30*Math.sin(x*.11+1.0)+.17*Math.sin(x*.29+.4));
  return h}
/* 하늘: 깊은 보랏빛 밤 → 와인 → 불씨 노을. 꿈결 구름 띠 + 별가루 + 캔버스 결 */
function skyMesh(){const U={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.glow)},uEm:{value:lin(PAL.ember)},uWA:{value:lin(PAL.washA)},uWB:{value:lin(PAL.washB)},uS:{value:new T.Vector3(-.12,.05,-.99).normalize()},uT:{value:0}};
  const m=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uEm;uniform vec3 uWA;uniform vec3 uWB;uniform vec3 uS;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.02,0.04,y));
k=mix(k,uMid,smoothstep(0.04,0.16,y));
k=mix(k,uTop,smoothstep(0.14,0.46,y));
float q=max(dot(d,uS),0.0);
float lb=exp(-pow((y-0.015)/0.055,2.0));
k=mix(k,uLow,pow(q,4.0)*0.20);
k+=uGlow*pow(q,12.0)*0.14*lb;
k+=uEm*pow(q,60.0)*0.30*lb;
float w1=sin(d.x*2.6+d.y*3.4+0.7)*sin(d.x*1.3-d.y*5.1+uT*0.006+1.4);
float w2=sin(d.x*5.2-d.y*2.2+2.1+uT*0.004)*sin(d.z*2.4+d.y*4.3);
float band=smoothstep(0.03,0.24,y)*(1.0-smoothstep(0.28,0.56,y));
k=mix(k,uWA,smoothstep(0.15,0.85,w1*0.62+w2*0.38+0.25)*0.17*band);
k=mix(k,uWB,smoothstep(0.35,0.95,w2*0.55-w1*0.45+0.35)*0.12*band);
float hz=exp(-pow((y-0.015)*9.0,2.0));
k=mix(k,uGlow,hz*0.10*(0.85+0.15*sin(d.x*9.0+1.0)));
float up=smoothstep(0.05,0.22,y);
vec3 g=d*76.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.12,0.0,dd)*step(0.62,rn);
k+=mix(vec3(1.0,0.72,0.55),vec3(0.95,0.7,0.95),h21(c.xy))*st*(0.55+0.35*sin(uT*1.5+rn*40.0))*up*0.6;
k*=.975+.05*h21(floor(gl_FragCoord.xy*0.6));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  m.name="e3look";m.renderOrder=-50;m.frustumCulled=false;return m}
/* 원경 실루엣 재질: 빛 받는 면·그늘 면 + 아래로 갈수록 alpha 페이드로 안개에 녹는다(직선 끊김 0) */
function bankMat(o){const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,
  uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit)},uShade:{value:lin(o.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uCool:{value:lin(o.cool||PAL.hazeCool)},uWarm:{value:lin(o.warm||PAL.glow)},uLo:{value:o.lo===undefined?.4:o.lo},uHi:{value:o.hi===undefined?2.6:o.hi},uOp:{value:o.op===undefined?1:o.op}},
  vertexShader:`varying vec3 vC;varying vec3 vN;varying vec3 vW;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform vec3 uWarm;uniform float uLo;uniform float uHi;uniform float uOp;varying vec3 vC;varying vec3 vN;varying vec3 vW;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.85,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
float w=0.5+0.5*sin(vW.x*0.42+vW.y*0.85+1.1)*sin(vW.x*0.17-vW.y*0.4+1.7);
c=mix(c,uWarm,k*0.24*(0.5+0.5*w));
c*=.93+.13*(0.5+0.5*sin(vW.x*0.9+vW.y*1.3+0.6));
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.30);
float a=smoothstep(uLo,uHi,vW.y)*uOp;
if(a<0.004)discard;
gl_FragColor=vec4(mix(c,hz,(1.0-a)*0.55),a);
#include <encodings_fragment>
}`});m.fog=false;return m}
/* 원경 띠: 뒤틀린 악몽 나무 + 부서진 불꽃 지하 아치 실루엣. 밑동은 아래 안개에 녹는다 */
function bandGeo(R,x0,x1,z,o){const gs=[],fl=o.floor===undefined?-1.7:o.floor;
  const P=g=>paint(g,o.lo,o.hi,fl,fl+o.hMax*1.05);
  let x=x0+R()*3;
  while(x<x1){
    if(o.ruins&&R()<(o.ruinP||.14)){
      const w=1.7+R()*2.4,hA=o.hMin*.55+R()*o.hMax*.48,hB=o.hMin*.4+R()*o.hMax*.34;
      gs.push(P(new T.BoxGeometry(.78,hA,.8).translate(x-w/2,fl+hA/2,z)));
      gs.push(P(new T.BoxGeometry(.78,hB,.8).translate(x+w/2,fl+hB/2,z)));
      if(Math.min(hA,hB)>1.0)gs.push(P(new T.BoxGeometry(w+.9,.34,.8).translate(x,fl+Math.min(hA,hB)+.17,z)));
      gs.push(P(new T.BoxGeometry(.38,.5,.8).translate(x-w/2,fl+hA+.24,z)));
      x+=(o.step||6)*(.8+R()*.5);
      continue}
    const h=o.hMin+R()*(o.hMax-o.hMin),tw=.55+R()*.75;
    let px=x,py=fl,ang=(R()-.5)*.5;const pts=[[px,py,z]];
    for(let i=1;i<=4;i++){const seg=h/4;px+=Math.sin(ang)*seg*.5;py+=seg;ang+=(R()-.5)*tw*1.8;pts.push([px,py,z+(R()-.5)*.5])}
    tube(pts,.33,.15,4,5).forEach(g=>gs.push(P(g)));
    for(let i=1;i<=3;i++){const a=pts[Math.min(4,i+1)];const d=(i%2?1:-1)*(.45+R()*.85)*h*.30;
      const e=[a[0]+d,a[1]+h*(.14+R()*.22),a[2]+(R()-.5)*.5];
      const m=[a[0]+d*.42,a[1]+(e[1]-a[1])*.35,a[2]+(e[2]-a[2])*.4];
      tube([a,m,e],.135,.045,4,3).forEach(g=>gs.push(P(g)));
      if(o.blobs!==false){const br=h*(.15+R()*.08);gs.push(P(ball(br,e[0],e[1]+br*.15,e[2],0,.6)))}}
    if(o.blobs!==false){const br=h*(.16+R()*.09);gs.push(P(ball(br,pts[4][0],pts[4][1]+br*.1,pts[4][2],0,.58)))}
    x+=(o.step||6)*(.72+R()*.55);
  }
  return merge(gs)}
/* 가우시안 안개 띠(가장자리 직선 없음) */
function mistMesh(w,h,c0,c1,a0){const U={uC:{value:lin(c1)},uD:{value:lin(c0)},uT:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(w,h,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:U,
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uC;uniform vec3 uD;uniform float uT;varying vec2 vU;
void main(){float y=vU.y+0.018*sin(vU.x*43.0+uT*0.2)+0.008*sin(vU.x*97.0+1.3-uT*0.14);
float a=${a0.toFixed(2)}*exp(-pow((y-0.47)/0.13,2.0));
float br=0.9+0.1*sin(vU.x*21.0+y*8.0+uT*0.2);
vec3 c=mix(uD,uC,smoothstep(0.26,0.64,y))*br;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}));m.name="e3look";m.renderOrder=-8;m.frustumCulled=false;m.userData.U=U;return m}

/* ---------- 악몽 숲 풍경 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5303),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],mists:[],t:0,baseY:4};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="e3look";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘 */
  const sky=skyMesh();W3.group.add(sky);S.sky=sky;S.skyU=sky.material.uniforms;

  /* 원경: 밑동이 붉은보라 안개에 녹는 뒤틀린 악몽 나무·부서진 불꽃 지하 아치 실루엣 두 겹 */
  const X0=-52,X1=L.W+56;
  const mFar=bankMat({lit:"#ffb4a6",shade:"#361452",haze:"#8a345c",cool:"#4e206a",lo:-0.5,hi:2.3,op:.92});
  const mMid=bankMat({lit:"#ffc4a0",shade:"#301248",haze:"#9a3a5c",cool:"#561f62",lo:-0.3,hi:1.8,op:.94});
  const bFar=new T.Mesh(bandGeo(R,X0,X1,-88,{lo:"#24103c",hi:"#a84460",hMin:4.8,hMax:10.2,step:10.5,ruins:1,ruinP:.16}),mFar);
  bFar.renderOrder=-46;addLayer(bFar,.93);
  const bMid=new T.Mesh(bandGeo(R,X0,X1,-58,{lo:"#200e36",hi:"#b84a62",hMin:2.9,hMax:6.6,step:8.0,ruins:1,ruinP:.14}),mMid);
  bMid.renderOrder=-44;addLayer(bMid,.952);

  /* 붉은보라 안개 바다: 가우시안 안개 띠 세 겹 (낮게 깔려 실루엣 밑동을 삼킨다) */
  const addMist=(w,h,c0,c1,a0,x,y,z,f,ro)=>{const m=mistMesh(w,h,c0,c1,a0);m.position.set(x,y,z);m.renderOrder=ro;addLayer(m,f,y,.22);S.mists.push(m);return m};
  addMist(L.W+360,15,"#3a1a58","#8a326c",.60,L.W/2-180,2.6,-82,.94,-45);
  addMist(L.W+420,19,"#34164e","#b84a66",.68,L.W/2-210,2.0,-56,.968,-43);
  addMist(L.W+380,8,"#4a1c5a","#8e3268",.80,L.W/2-190,1.25,-27,.99,-41);

  /* 들판 바닥: 먼 곳은 안개 바다로 녹아드는 검붉은 숲바닥 */
  mkField(L,R,low);

  /* 중경: 들판에 땅으로 박은 뒤틀린 악몽 나무 4종 + 부서진 불꽃 지하 아치 3종 (전부 접지) */
  const treeM=new T.MeshLambertMaterial({vertexColors:true});
  const budM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false});
  const TV=[treeShape(rand(811),4.3,.42,true),treeShape(rand(823),5.2,.5,true),treeShape(rand(829),3.4,.62,true),treeShape(rand(839),4.8,.48,false)];
  const treeL=[[],[],[],[]],eyeP=[];
  const wtX=(L.wtorches||[]).map(t=>t.x);
  const nearWt=x=>wtX.some(wx=>Math.abs(x-wx)<2.1);
  for(let x=2;x<L.W-2;x+=4.2+R()*3.2){if(nearWt(x))continue;const z=-2.6-R()*5.6,v=(R()*4)|0,s=.82+R()*.5,a=(R()-.5)*.5,base=gy(x,z)-.06;
    treeL[v].push({x,y:base,z,s,a,k:.84+R()*.28});
    const ca=Math.cos(a),sa=Math.sin(a);for(const e of TV[v].eyes)eyeP.push([x+(e[0]*ca+e[2]*sa)*s,base+e[1]*s,z+(-e[0]*sa+e[2]*ca)*s])}

  /* 벽 등불(wtorch) 자리를 받치는 기둥 같은 뒤틀린 나무: 등불이 허공에 뜨지 않게 땅에서 등불 높이까지 자란다 */
  const LTG=[lanternTree(rand(859)),lanternTree(rand(877))];
  const ltL=[[],[]];
  wtX.forEach((wx,i)=>{const z=-1.72,base=gy(wx,z)-.05,v=i%2;ltL[v].push({x:wx,y:base,z,s:1,a:0,k:.96});
    for(const e of LTG[v].eyes)eyeP.push([wx+e[0],base+e[1],z+e[2]])});
  LTG.forEach((lt,v)=>{if(ltL[v].length){field(lt.body,treeM,ltL[v],{W:60,r:5,recv:false});if(lt.buds)field(lt.buds,budM,ltL[v],{W:60,r:5,recv:false})}});

  /* 부서진 불꽃 지하 아치 폐허 (들판에 반쯤 박혀) */
  const ruinM=new T.MeshLambertMaterial({vertexColors:true});
  const RV=[ruinShape(rand(907),2.3,2.8,1.7),ruinShape(rand(911),2.0,3.4,1.3),ruinShape(rand(919),2.6,1.9,2.5)];
  const ruinL=[[],[],[]];
  for(let x=10;x<L.W-6;x+=12+R()*10){if(nearWt(x))continue;const z=-3.4-R()*4.8,v=(R()*3)|0;ruinL[v].push({x,y:gy(x,z)-.12,z,s:.82+R()*.4,a:(R()-.5)*.5,k:.86+R()*.24})}

  /* 들판 곳곳 불씨 꽃 */
  const FG=flowerGeos();
  const flL=[[],[],[]];
  for(let i=0;i<(low?26:56);i++){const x=-4+R()*(L.W+10),z=-1.35-R()*3.2,v=(R()*3)|0,s=.9+R()*1.1,a=R()*6.28;flL[v].push({x,y:gy(x,z)-.02,z,s,a,k:.9+R()*.2})}

  const W=42;
  TV.forEach((tv,v)=>{if(treeL[v].length){field(tv.body,treeM,treeL[v],{W,r:6,recv:false});if(tv.buds)field(tv.buds,budM,treeL[v],{W,r:6,recv:false})}});
  RV.forEach((rv,v)=>{if(ruinL[v].length){field(rv.body,ruinM,ruinL[v],{W,r:5,recv:false});if(rv.buds)field(rv.buds,budM,ruinL[v],{W,r:5,recv:false})}});
  FG.forEach((fg,v)=>{if(flL[v].length)field(fg,treeM,flL[v],{W:60,r:2,recv:false})});

  /* 빨간 눈 점(악몽 나무 그늘의 감시자) */
  if(eyeP.length){const pos=new Float32Array(eyeP.length*3),col=new Float32Array(eyeP.length*3),c=lin("#ff3a34");
    eyeP.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:glowTex(),size:.72,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false,toneMapped:false});
    const pts=new T.Points(g,m);pts.name="e3look eyes";pts.frustumCulled=false;W3.group.add(pts);S.eyes=pts}

  /* 떠오르는 불씨·꿈가루(셰이더 점): 카메라를 따라오며 위로 천천히 오른다 */
  {const N=low?60:140,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(77);for(let i=0;i<N;i++){p[i*3]=-11+r()*22;p[i*3+1]=r()*10;p[i*3+2]=-1.5-r()*7;sd[i]=r()}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
    const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()},uColA:{value:lin("#ffb45a")},uColB:{value:lin("#d07aff")}},
      vertexShader:`attribute float aSeed;uniform float uT;varying float vA;varying float vM;void main(){vec3 p=position;p.y=mod(p.y+uT*(.35+.55*aSeed),10.0);p.x+=sin(uT*.7+aSeed*40.0)*.5;p.z+=cos(uT*.5+aSeed*30.0)*.3;vA=.45+.55*sin(uT*2.0+aSeed*25.0)*.5+.25;vM=step(.78,aSeed);vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((12.0+20.0*aSeed)/max(1.0,-mv.z),2.0,24.0);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform sampler2D uGlow;uniform vec3 uColA;uniform vec3 uColB;varying float vA;varying float vM;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);vec3 c=mix(uColA,uColB,vM);gl_FragColor=vec4(c*t.rgb,t.a*vA);}`});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="e3look ember";W3.group.add(pts);S.embers=pts;S.emberM=pm}
}

/* ---------- 들판 바닥 셰이더 ---------- */
function mkField(L,R,low){const x0=-40,x1=L.W+44,NX=Math.round((x1-x0)/1.1),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28.5,-36,-45,-56];
  const pos=[],ix=[];
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  const gm=new T.MeshLambertMaterial({color:0xffffff});
  gm.onBeforeCompile=sh=>{sh.uniforms.uK1={value:lin("#1e0c2c")};sh.uniforms.uK2={value:lin("#30123a")};sh.uniforms.uK3={value:lin("#4c1c44")};sh.uniforms.uEm={value:lin("#ff9a4e")};sh.uniforms.uHaze={value:HZC};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uK1;uniform vec3 uK2;uniform vec3 uK3;uniform vec3 uEm;uniform vec3 uHaze;\nfloat gh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}\n/* 불씨 가루 산란: 격자 셀마다 위치·크기·밝기를 해시로 지터, 저주파 마스크로 밀도를 불규칙하게 */\nfloat eDust(vec2 q,vec2 sc,float seed,float dens,float rmin,float rmax){vec2 g=q*sc,c=floor(g),f=fract(g);float a=gh(c+seed);\n  float mask=.5+.5*sin(q.x*.17+sin(q.y*.29+seed)*1.7)*cos(q.y*.23-q.x*.06+seed*1.9);\n  vec2 off=vec2(gh(c+seed+5.3),gh(c+seed+9.7));\n  float d=length((f-off)/sc);\n  float r=mix(rmin,rmax,gh(c+seed+15.1)*(.55+.45*gh(c+seed+17.9)));\n  float aa=fwidth(q.x)*.55;\n  float e=1.0-smoothstep(max(r,aa)*.25,max(r,aa),d);\n  return step(1.0-dens*(.4+.6*mask),a)*e*(.35+.65*gh(c+seed+21.3));}")
      .replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat n1=sin(q.x*.33+q.y*.21)+sin(q.y*.47-q.x*.16+1.4)+0.6*sin(q.x*.83+q.y*.61);\nvec3 c=mix(uK1,uK2,clamp(.5+.5*sin(q.x*.15+q.y*.31),0.,1.));\nc=mix(c,uK3,smoothstep(.62,1.25,n1)*.32);\nfloat ed=clamp(eDust(q,vec2(8.5,6.5),1.7,.062,.0055,.014)+eDust(q,vec2(15.0,11.0),7.3,.028,.0035,.009),0.,1.);\nc=mix(c,uEm,ed*.78);\nc*=1.0+.04*sin((q.x+q.y*.6)*3.1);\nc=mix(c,uK3,smoothstep(8.0,26.0,-q.y)*0.42);\nc=mix(c,uHaze,smoothstep(26.0,52.0,-q.y)*0.92);\ndiffuseColor.rgb*=c;}")};
  gm.customProgramCacheKey=()=>"e3field";
  const mesh=new T.Mesh(g,gm);mesh.name="e3look";mesh.receiveShadow=true;mesh.frustumCulled=false;S.group.add(mesh);return mesh}

/* ---------- 발판·소품·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77),low=A.GQ&&A.GQ.level==="low";
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 검붉은 악몽 벽돌 발판(S) — 드문 벽돌에 불씨 균열 */
  const wall=brickMat({a:V("#62172e"),b:V("#4c1126"),c:V("#86253c"),gap:V("#16050f"),hot:V("#ff8a42"),w:.98,h:.5},"wall");
  /* 흑보랏빛 가시 벽돌(BR) — 틈 줄눈이 불씨로 달아오른다 */
  const brick=brickMat({a:V("#451c5e"),b:V("#2e1146"),c:V("#612a80"),gap:V("#6a1e2a"),hot:V("#ff8a4a"),w:.5,h:.3333},"brick");
  S.mats=[wall,brick];
  const oldBrick=W3.brickMat;
  W3.group.traverse(o=>{if(o.name==="e3look")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh)o.visible=false;return}});
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===oldBrick){m.material=brick;try{m.geometry=new T.BoxGeometry(1,1,1.14)}catch(e){}}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 불씨 테두리 흑보랏빛 판 */
  const movTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"#4a1c52");gr.addColorStop(.5,"#34143e");gr.addColorStop(1,"#220c2c");g.fillStyle=gr;g.fillRect(0,0,256,64);
    const r2=rand(5);for(let i=0;i<70;i++){g.fillStyle="rgba(12,4,18,"+(0.10+r2()*.16)+")";g.fillRect(0,r2()*64,256,1+r2()*1.8)}
    for(let i=0;i<260;i++){g.fillStyle="rgba(255,150,100,"+(0.03+r2()*.07)+")";g.fillRect(r2()*256,r2()*64,r2()*12+2,1.2)}
    g.strokeStyle="#ff8a4a";g.lineWidth=5;g.strokeRect(8,8,240,48);g.strokeStyle="rgba(255,214,140,.6)";g.lineWidth=2;g.strokeRect(15,15,226,34);
    g.fillStyle="#ffb45a";g.beginPath();g.moveTo(128,14);g.lineTo(146,32);g.lineTo(128,50);g.lineTo(110,32);g.closePath();g.fill();
    g.fillStyle="#5a1a2c";g.beginPath();g.moveTo(128,22);g.lineTo(138,32);g.lineTo(128,42);g.lineTo(118,32);g.closePath();g.fill();
    g.fillStyle="rgba(255,220,160,.35)";g.fillRect(0,0,18,64);g.fillRect(238,0,18,64);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movTex,roughness:.84,metalness:.02,envMapIntensity:.24});
  const trimM=A.std({color:0xff9a52,roughness:.4,metalness:.45,envMapIntensity:.6});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}
    if(mesh.isMesh)mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=trimM})});
  /* 둥근 덮개 판석: 발판 윗면 높이는 게임과 같다 */
  const caps=[[],[],[]],cR=rand(9);
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++){const v=L.t[y*L.W+x];if(v!==A.TS)continue;if(y+1<L.H&&L.t[(y+1)*L.W+x]===A.TS)continue;
    caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.93+cR()*.12})}
  S.capM=capMat();caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60,recv:true})});
  /* 용암 개울: 검붉은 수면 위로 불씨가 흐르는 그림 (게임의 차오름·히트박스는 그대로) */
  S.lavaM=new T.MeshBasicMaterial({map:lavaTex(),color:lin("#ffffff").multiplyScalar(1.08)});
  (W3.lavaMeshes||[]).forEach(o=>{o.m.material=S.lavaM;o.m.receiveShadow=false});

  /* 발판 뒤 가장자리(z=-.54) 불씨 꽃·가시 새싹·자갈 + 접지 그림자 (발밑·적을 가리지 않는다) */
  const topAt=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--)if(L.t[y*L.W+xi]===A.TS)return y+1;return -1};
  const flatAt=x=>{const a=topAt(x-.55),b=topAt(x),c=topAt(x+.55);return(a===b&&b===c&&b>0)?b:-1};
  const startX=L.start?L.start[0]:3.5,cpX=(L.cps&&L.cps[0])?L.cps[0].x:86.5,goalX=L.goal?L.goal.x:192.5,exitX=L.exitX||196.5;
  const blocked=x=>{if(Math.abs(x-startX)<1.5||Math.abs(x-cpX)<2.5||Math.abs(x-goalX)<3.0||Math.abs(x-exitX)<2.6)return true;
    for(const m of (L.movers||[])){const b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.0;if(x>m.x0-1.0&&x<b)return true}
    for(const r of (L.lavaRuns||[]))if(x>r[0]-1.1&&x<r[1]+1.1)return true;return false};
  const fL=[[],[],[]],sL=[],pL=[],shL=[],coreL=[];
  let fx=4.2;
  while(fx<L.W-3){fx+=1.1+R()*1.9;
    const top=flatAt(fx);if(top<0||top>6||blocked(fx))continue;
    const yb=top+.062,z=-.54,rr=R();
    if(rr<.42){const v=(R()*3)|0,s=.75+R()*.55,a=(R()-.5)*.5;fL[v].push({x:fx,y:yb,z,s,a,k:.92+R()*.16});coreL.push([fx,yb+.36*s,z+.02]);
      if(R()<.55){const v2=(R()*3)|0,s2=.55+R()*.35,x2=fx+(R()<.5?-.2:.2);fL[v2].push({x:x2,y:yb,z:z-.03,s:s2,a:(R()-.5)*.6,k:.9+R()*.2});coreL.push([x2,yb+.36*s2,z-.01])}
      shL.push({x:fx,y:top+.068,z,s:.42*s,w:1.25,h:.52,k:.85})}
    else if(rr<.72){const s=.75+R()*.45;sL.push({x:fx,y:yb,z,s,a:(R()-.5)*.5,k:.9+R()*.2});shL.push({x:fx,y:top+.068,z,s:.3*s,w:1.2,h:.5,k:.8})}
    else{const s=.7+R()*.6;pL.push({x:fx,y:yb,z:-.5+R()*.1,s,a:R()*6.3,k:.9+R()*.2})}}
  const propM=new T.MeshLambertMaterial({vertexColors:true});
  const FG=flowerGeos();
  fL.forEach((l,v)=>{if(l.length)field(FG[v],propM,l,{W:60,r:1.6,recv:false})});
  if(sL.length)field(sprigGeo(),propM,sL,{W:60,r:1.2,recv:false});
  if(pL.length)field(pebbleGeo(),propM,pL,{W:60,r:1,recv:false});
  if(shL.length){const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shL,{W:80,r:1,recv:false})}
  if(coreL.length){const pos=new Float32Array(coreL.length*3),col=new Float32Array(coreL.length*3),c=lin("#ffc46a");
    coreL.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:glowTex(),size:.9,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false,toneMapped:false});
    const pts=new T.Points(g,m);pts.name="e3look cores";pts.frustumCulled=false;W3.group.add(pts);S.cores=pts}

  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#2a0e30");A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#ffd0ba"));LT.moon.intensity=.96;
  LT.hemi.color.copy(lin("#8e7cd8"));LT.hemi.groundColor.copy(lin("#5a244a"));LT.hemi.intensity=.46;
  LT.amb.color.copy(lin("#b05872"));LT.amb.intensity=.16;
  LT.key.color.copy(lin("#ffbe8a"));LT.key.intensity=.40;
  LT.rim.color.copy(lin("#ff6a4a"));LT.rim.intensity=.82;
  A.renderer.toneMappingExposure=1.0}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 불씨·눈·불꽃·용암을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-S.baseY)*l.fy});
  if(S.sky)S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  S.mists.forEach(m=>{m.userData.U.uT.value=t});
  if(S.embers)S.embers.position.x=cx;if(S.emberM)S.emberM.uniforms.uT.value=t;
  if(S.eyes)S.eyes.material.opacity=.72+.22*Math.sin(t*2.1);
  if(S.cores)S.cores.material.opacity=.60+.14*Math.sin(t*1.9+1.0);
  if(S.lavaM&&S.lavaM.map){S.lavaM.map.offset.x=t*.03;S.lavaM.map.offset.y=Math.sin(t*.7)*.04}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+56;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.03,.97,1.03],sat:1.1,con:1.06,vig:.24,bl:.18,th:.95,lift:[.006,.002,.012]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 악몽 숲 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}
window.JUMPLOOK_E3=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const E3=make(A);
  return {
    on:d=>isNight(d)?E3.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isNight(d))E3.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isNight(d)){try{m1.after&&m1.after(d)}catch(e){}E3.after(d)}else{if(m1.after)m1.after(d);E3.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();E3.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return E3.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return E3.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return E3.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}E3.mood&&E3.mood(k)},
    state:()=>E3.state()||(m1.state?m1.state():null)
  };
};
})();
