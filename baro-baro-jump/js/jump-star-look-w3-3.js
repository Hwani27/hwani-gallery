/* 3-3 '장난감 마을' 새 그림체 (?look=star 일 때만)
   - js/jump-star-look.js · w2 가 만든 window.JUMPLOOK 을 감싸, 3-3 에서만 이 모듈이 그린다.
   - 주소에 ?look=star 가 없으면 아무것도 감싸지 않는다 → 게임 화면은 지금과 100% 같다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 장난감 마을(crayon3)을 '따뜻하고 아기자기한 장난감 블록·종이 공예 마을'로 다시 그린다:
     파스텔 하늘·종이 구름·손그림 해, 둥근 종이 언덕, 알록달록 장난감 집·빨간 헛간·풍차·블록 탑·깃발 줄(가랜드)·가로등·장난감 버스,
     따뜻한 나무 블록 발판과 알파벳 장난감 벽돌, 대관람차도 나무 장난감 결로 맞춘다.
   - 금지: 웃는 큰 큐브형 오브젝트·V자 막대기형 나무·테마에 어긋나는 버섯 등 소품은 넣지 않았다(나무는 둥근 퐁퐁 나무).
   - 파일을 따로 둔 까닭: jump-star-look.js 는 1-1·1-2 가 함께 고치는 파일이라 충돌을 줄이려고 3-3 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=false;try{ON=new URLSearchParams(location.search).get("look")==="star"}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="3-3";
/* 해: 왼쪽 앞 낮은 자리. 밝고 따뜻한 오후 해 */
const SUN=[-12,8,5.2];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const dark=(h,f)=>{const c=new T.Color(h);c.multiplyScalar(f);return"#"+c.getHexString()};
const PAL={skyTop:"#7ec6f2",skyMid:"#ffe3c2",skyLow:"#fff7e6",glow:"#ffe9a8",haze:"#fbe7cf",hazeCool:"#ffdfcc",lit:"#fffaf0",shade:"#b596c4"};
let S=null,blob0=null;
const texs={};

/* ---------- 모양 만들기 (1-1·2-1·3-1 새 그림체와 같은 합치기·칠하기) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));
  r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function tint(src,hex){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(hex);
  for(let i=0;i<p.count;i++){c[i*3]=a.r;c[i*3+1]=a.g;c[i*3+2]=a.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
/* y 최소~최대를 따라 아래(어두운 색)→위(밝은 색) 그라데이션 */
function vg(src,low,high){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;let mn=1e9,mx=-1e9;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<mn)mn=y;if(y>mx)mx=y}const sp=Math.max(1e-4,mx-mn);
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,(p.getY(i)-mn)/sp);c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function ball(r,x,y,z,detail,sy){const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r);
  g.scale(1,sy||1,1);g.translate(x,y,z);return g}
function bx(w,h,d,x,y,z,hex){const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return tint(g,hex)}
function triGeo(pts,hex){const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));const nn=[];for(let i=0;i<3;i++)nn.push(0,0,1);g.setAttribute("normal",new T.Float32BufferAttribute(nn,3));const cc=lin(hex);g.setAttribute("color",new T.Float32BufferAttribute([cc.r,cc.g,cc.b,cc.r,cc.g,cc.b,cc.r,cc.g,cc.b],3));return g}
function gable(w,h,d){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g}

/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook33";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});return out}

/* ---------- 먼 풍경 셰이더: 해 쪽 면/그늘 면 + 종이 결 + 아래쪽 안개 (3-1과 한 가족) ---------- */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;varying vec3 vW;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;varying vec3 vW;
float h31(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
float tooth=h31(floor(vW.xy*vec2(15.0,11.0)));float hatch=sin(vW.x*1.6+vW.y*2.7+sin(vW.y*.45)*2.2);
c*=0.965+0.055*tooth+0.03*hatch;
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.75);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 그림(캔버스) 텍스처: 종이 구름·손그림 해·색종이 조각·빛망울 ---------- */
function cloudTex(){if(texs.cloud)return texs.cloud;const c=document.createElement("canvas");c.width=512;c.height=320;const g=c.getContext("2d"),R=rand(451);g.clearRect(0,0,512,320);
  const lobes=[[.24,.66,.17],[.39,.5,.2],[.55,.44,.22],[.71,.55,.19],[.85,.66,.13],[.5,.68,.24],[.63,.62,.2]];
  const blob=(pad,fill)=>{g.fillStyle=fill;g.beginPath();lobes.forEach(([x,y,r])=>{g.moveTo(x*512+(r+pad)*512,y*320);g.arc(x*512,y*320,(r+pad)*512,0,6.2832)});g.fill()};
  blob(.022,"#a9c6e6");
  blob(0,"#ffffff");
  g.save();g.globalCompositeOperation="source-atop";const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.5,"rgba(255,255,255,0)");gr.addColorStop(1,"rgba(255,200,170,.55)");g.fillStyle=gr;g.fillRect(0,0,512,320);
  for(let i=0;i<230;i++){g.fillStyle=R()<.5?"rgba(255,255,255,.6)":"rgba(120,160,220,.12)";g.fillRect(R()*512,R()*320,2+R()*4,1+R()*2)}
  g.restore();
  g.lineJoin=g.lineCap="round";g.strokeStyle="rgba(255,255,255,.9)";g.lineWidth=5;g.beginPath();
  for(let x=96;x<=420;x+=18)g.lineTo(x,236+Math.sin(x*.085)*5);g.stroke();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.cloud=t}
function sunTex(){if(texs.sun)return texs.sun;const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.clearRect(0,0,256,256);g.translate(128,128);g.lineJoin=g.lineCap="round";
  for(let i=0;i<12;i++){const a=i/12*6.2832+.12,ro=96+(i%3)*7,ri=58,rw=.115;
    g.beginPath();g.moveTo(Math.cos(a-rw)*ri,Math.sin(a-rw)*ri);g.lineTo(Math.cos(a)*ro,Math.sin(a)*ro);g.lineTo(Math.cos(a+rw)*ri,Math.sin(a+rw)*ri);g.closePath();
    g.fillStyle=i%2?"#ffd85e":"#ffe37c";g.fill();g.strokeStyle="#ffb347";g.lineWidth=4;g.stroke()}
  const gr=g.createRadialGradient(-16,-18,4,0,0,56);gr.addColorStop(0,"#fff9d6");gr.addColorStop(.7,"#ffe680");gr.addColorStop(1,"#ffd451");
  g.beginPath();g.arc(0,0,52,0,6.2832);g.fillStyle=gr;g.fill();g.strokeStyle="#ffb347";g.lineWidth=5;g.stroke();
  g.save();g.beginPath();g.arc(0,0,49,0,6.2832);g.clip();for(let i=0;i<15;i++){g.strokeStyle="rgba(255,150,60,.2)";g.lineWidth=3;g.beginPath();g.moveTo(-60,-46+i*7);g.lineTo(60,-52+i*7);g.stroke()}g.restore();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.sun=t}
function confettiTex(){if(texs.conf)return texs.conf;const c=document.createElement("canvas");c.width=c.height=48;const g=c.getContext("2d");g.clearRect(0,0,48,48);g.translate(24,24);g.rotate(.5);
  g.fillStyle="rgba(255,255,255,.98)";g.beginPath();g.moveTo(-12,-9);g.lineTo(9,-13);g.lineTo(13,10);g.lineTo(-10,13);g.closePath();g.fill();
  g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=2;g.beginPath();g.moveTo(-7,-2);g.lineTo(8,-4);g.stroke();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.conf=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,245,200,.7)");q.addColorStop(1,"rgba(255,220,140,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}

/* ---------- 재질 ---------- */
/* 나무 장난감 블록 셰이더: 벌꿀·살구·버터빛 나무 블록에 나뭇결·옹이·손으로 그린 테두리 */
function blockMat(o){const m=A.std({color:16777215,roughness:.95,envMapIntensity:.12,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uL={value:o.line};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uL;\nfloat h31(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}\nfloat n31(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h31(i),h31(i+vec2(1.0,0.0)),f.x),mix(h31(i+vec2(0.0,1.0)),h31(i+vec2(1.0,1.0)),f.x),f.y);}").replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=floor(q);vec2 f=fract(q);
vec3 base=mix(uA,uB,h31(id+1.3));base=mix(base,uC,step(0.72,h31(id+7.7))*0.55);base*=0.93+0.13*h31(id+13.1);
float gid=h31(vec2(id.x,floor(f.y*6.0)));
float grain=sin(f.y*44.0+sin(f.x*4.2+gid*6.28)*1.4+gid*6.28);
base*=1.0+0.06*grain*smoothstep(.3,.6,n31(q*8.0+5.0));
vec2 kc=vec2(.22+.56*h31(id+41.0),.24+.52*h31(id+47.0));float kd=length((f-kc)*vec2(1.0,1.5));
float knot=step(.62,h31(id+53.0))*smoothstep(.18,.05,kd);
base=mix(base,base*0.8,knot);
base*=0.96+0.07*h31(floor(q*120.0));
vec2 e=vec2(.5)-abs(f-0.5);float ed=min(e.x,e.y);float wob=(n31(q*21.0)-.5)*.02;
float ln=1.0-smoothstep(.032,.062+wob,ed);base=mix(base,uL,ln*.78);
float rim=smoothstep(.16,.085,ed)*(1.0-ln);base=mix(base,vec3(1.0),rim*.26);
diffuseColor.rgb*=base;}`)};m.customProgramCacheKey=()=>"looktoy33";return m}
/* 벽돌: 알록달록 알파벳 장난감 블록 (캔버스 그림 4종: A·B·C·1) */
const BRK=[["#ff8f7a","#d95f4e","#fff6e8","A"],["#7fc4f2","#4a93c8","#fff8ee","B"],["#ffd35e","#d9a32c","#7a4a2a","C"],["#9fe0b4","#57b37e","#fff8ee","1"]];
function brickTex(i){const k="br"+i;if(texs[k])return texs[k];const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),v=BRK[i];
  g.fillStyle=v[1];g.fillRect(0,0,128,128);
  g.fillStyle=v[0];g.fillRect(7,7,114,114);
  g.fillStyle="rgba(255,255,255,.28)";g.fillRect(7,7,114,16);g.fillRect(7,7,14,114);
  g.fillStyle="rgba(60,20,10,.14)";g.fillRect(7,106,114,15);g.fillRect(107,7,14,114);
  g.fillStyle="rgba(255,255,255,.22)";for(let n=0;n<36;n++)g.fillRect((n*53)%118+6,(n*29)%118+6,2+(n%3),1+(n%2));
  g.font="900 84px 'Pretendard','Segoe UI',Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";
  g.fillStyle="rgba(60,20,10,.32)";g.fillText(v[3],66,70);
  g.fillStyle=v[2];g.fillText(v[3],64,66);
  g.strokeStyle=v[1];g.lineWidth=7;g.lineJoin="round";g.strokeRect(6,6,116,116);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[k]=t}
function brickMat(i){const k="brm"+i;if(texs[k])return texs[k];const m=A.std({color:16777215,map:brickTex(i),roughness:.82,envMapIntensity:.2});return texs[k]=m}
/* 움직이는 발판: 알록달록 장난감 무지개 판자 */
function moverMat(){if(texs.mm)return texs.mm;const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d"),R=rand(97);
  const cols=["#ff9ec4","#ffd451","#9fe3a4","#8fd0ff","#b79cf0","#ffb073"];g.fillStyle="#fff6e6";g.fillRect(0,0,256,64);
  g.save();g.beginPath();g.rect(4,4,248,56);g.clip();for(let i=0;i<18;i++){g.fillStyle=cols[i%6];g.beginPath();g.moveTo(i*16-10,0);g.lineTo(i*16+18,0);g.lineTo(i*16-10,64);g.lineTo(i*16-38,64);g.closePath();g.fill()}
  for(let i=0;i<60;i++){g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=2;const x=R()*256,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+R()*14,y-6-R()*6);g.stroke()}g.restore();
  g.strokeStyle="#a85578";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
  for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff");
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.85,envMapIntensity:.2});texs.mm=m;return m}
function starC(g,x,y,r,fill){g.beginPath();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*rr,y-Math.sin(a)*rr)}g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle="rgba(190,110,140,.8)";g.lineWidth=2;g.stroke()}
/* 대관람차 의자: 파스텔 줄무늬 장난감 의자 */
function seatMat(){if(texs.seat)return texs.seat;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
  const P=["#ff9fb8","#fff7e6"];for(let i=0;i<8;i++){g.fillStyle=P[i%2];g.fillRect(i*8,0,8,64)}
  g.fillStyle="#ffd35c";g.fillRect(0,0,64,13);
  g.globalAlpha=.3;g.strokeStyle="#fff";g.lineWidth=3;for(let i=0;i<12;i++){const x=(i*29)%64,y=(i*17)%64;g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y-7);g.stroke()}g.globalAlpha=1;
  g.strokeStyle="#7a4a3a";g.lineWidth=5;g.strokeRect(2,2,60,60);g.lineWidth=3;g.beginPath();g.moveTo(0,13);g.lineTo(64,13);g.stroke();
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=new T.MeshLambertMaterial({map});texs.seat=m;return m}

/* ---------- 모양 도우미: 덮개·별·집·헛간·풍차·블록 탑·가로등·나무·바람개비·버스 ---------- */
const CAPG={top:"#ffe0a2",back:"#efb86c",lip:"#fff4d8",low:"#c6844a"};
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin(CAPG.top),back=lin(CAPG.back),lip=lin(CAPG.lip),low=lin(CAPG.low);
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
/* 종이별: 가운데가 살짝 솟은 다섯 꼭짓점 종이 접기 별 (앞·뒤 면) */
function starGeo(R){const N=10,r=R*.46,P=[];for(let i=0;i<N;i++){const a=Math.PI/2+i*6.2832/N,rr=i%2?r:R;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}
  const pos=[],col=[];const tri=(a,b,c,sh)=>{pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++)col.push(sh,sh,sh)};
  for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N];tri([0,0,R*.11],[p[0],p[1],0],[q[0],q[1],0],.95);tri([0,0,-R*.11],[q[0],q[1],0],[p[0],p[1],0],.76)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}

/* 알록달록 장난감 집: 몸통+박공지붕+굴뚝+문+창문 */
const HS=[["#bfe8c8","#ff8f7a","#fff8ec","#7a5238","#bfe4ff"],["#ffe7a8","#e8655a","#fff8ec","#8b5a2b","#bfe4ff"],["#bfe0ff","#ffb24a","#fff8ec","#7a5238","#fff2b0"],["#ffd0da","#b88ae8","#fff8ec","#8b5a2b","#bfe4ff"],["#fff2d8","#5fc2b0","#fff8ec","#8b5a2b","#bfe4ff"],["#e0d2ff","#ff9f6e","#fff8ec","#6d4fa0","#bfe4ff"]];
function houseGeo(w,hb,hr,wall,roof,trim,doorHex,winHex){const d=1.1,P=[];
  P.push(vg(bx(w,hb,d,0,hb/2,0,wall),dark(wall,.86),wall));
  P.push(bx(w+.16,.2,d+.12,0,.1,0,trim));
  const rg=gable(w+.5,hr,d+.36);rg.translate(0,hb,0);P.push(vg(rg,dark(roof,.82),roof));
  P.push(bx(w+.64,.12,d+.46,0,hb+.02,0,trim));
  P.push(bx(.3,.72,.3,-w*.27,hb+hr*.6,-.1,trim));P.push(bx(.4,.12,.4,-w*.27,hb+hr*.6+.42,-.1,dark(roof,.72)));
  P.push(bx(.56,1.0,.06,0,.52,d/2+.03,doorHex));P.push(bx(.72,.1,.08,0,1.07,d/2+.04,trim));
  [-w*.3,w*.3].forEach(x=>{P.push(bx(.54,.54,.06,x,hb*.64,d/2+.03,trim));P.push(bx(.42,.42,.07,x,hb*.64,d/2+.035,winHex));P.push(bx(.05,.44,.075,x,hb*.64,d/2+.04,trim));P.push(bx(.44,.05,.075,x,hb*.64,d/2+.04,trim))});
  return merge(P)}
/* 빨간 헛간: 하얀 트림·X자 문·꼭대기 노란 창 */
function barnGeo(w,hb,hr){const d=1.5,P=[],red="#e2584a",white="#fff6e8",rfh="#8a4a44";
  P.push(vg(bx(w,hb,d,0,hb/2,0,red),dark(red,.84),red));
  P.push(bx(w+.18,.22,d+.14,0,.11,0,white));
  const rg=gable(w+.6,hr,d+.5);rg.translate(0,hb,0);P.push(vg(rg,dark(rfh,.8),rfh));
  P.push(bx(w+.74,.14,d+.58,0,hb+.02,0,white));
  [-1,1].forEach(s=>P.push(bx(.15,hb,.06,s*(w/2-.07),hb/2,d/2+.03,white)));
  P.push(bx(w,.15,.06,0,hb-.075,d/2+.03,white));
  const dw=w*.4,dh=hb*.74;P.push(bx(dw,dh,.07,0,dh/2+.06,d/2+.04,"#6d4630"));
  [-1,1].forEach(s=>{const len=Math.hypot(dw,dh),g=new T.BoxGeometry(len*.94,.1,.06);g.rotateZ(Math.atan2(dh,dw)*s);g.translate(0,dh/2+.06,d/2+.085);P.push(tint(g,white))});
  P.push(bx(.52,.52,.07,0,hb+hr*.34,(d+.5)/2+.012,white));P.push(bx(.38,.38,.08,0,hb+hr*.34,(d+.5)/2+.016,"#ffe08a"));
  P.push(bx(.5,.44,.5,0,hb+hr+.16,0,white));const cp=new T.ConeGeometry(.46,.5,4);cp.rotateY(Math.PI/4);cp.translate(0,hb+hr+.63,0);P.push(tint(cp,rfh));
  return merge(P)}
/* 풍차: 사다리꼴 몸통 + 띠 + 문 + 콘 지붕 (날개는 따로 돌린다) */
function windmillGeo(h){const P=[],body="#fff0d8",band="#ffb45c",roof="#e2584a";
  const tg=new T.CylinderGeometry(.55,.85,h,8,1);tg.translate(0,h/2,0);P.push(vg(tg,dark(body,.86),body));
  const b1=new T.CylinderGeometry(.72,.78,.16,8,1);b1.translate(0,h*.46,0);P.push(tint(b1,band));
  P.push(bx(.5,.85,.1,0,.48,.78,"#7a5238"));
  P.push(bx(.32,.32,.1,0,h*.7,.66,"#bfe4ff"));
  const cg=new T.ConeGeometry(.74,.95,8);cg.translate(0,h+.42,0);P.push(vg(cg,dark(roof,.82),roof));
  const hub=new T.CylinderGeometry(.07,.07,.34,6);hub.rotateX(Math.PI/2);hub.translate(0,h-.45,.88);P.push(tint(hub,"#8a5a34"));
  return {g:merge(P),hubY:h-.45,hubZ:.95}}
function sailsGeo(R){const P=[],C=["#fff6e4","#ff9f86","#8fcfff","#ffd35c"];
  for(let i=0;i<4;i++){const Q=[],col=C[i%4];
    const sp=new T.BoxGeometry(.1,R,.07);sp.translate(0,R/2,0);Q.push(tint(sp,"#8a5a34"));
    const bl=new T.BoxGeometry(.44,R*.62,.05);bl.translate(.28,R*.66,0);Q.push(tint(bl,col));
    const sam=new T.BoxGeometry(.44,.09,.06);sam.translate(.28,R*.66-R*.17,0);Q.push(tint(sam,"#ffffff"));
    const tip=new T.BoxGeometry(.44,.11,.06);tip.translate(.28,R*.39,0);Q.push(tint(tip,dark(col,.84)));
    const sg=merge(Q);sg.rotateZ(i*Math.PI/2);P.push(sg)}
  const hb=new T.CylinderGeometry(.17,.17,.12,8);hb.rotateX(Math.PI/2);P.push(tint(hb,"#ffd35c"));return merge(P)}
/* 나무 블록 탑: 살짝 비뚤빼뚤 쌓은 장난감 블록 + 위에 동그란 기둥(스터드) */
const BC=["#ff8f7a","#8fcfff","#ffd35c","#8fdcae","#c4a8f5","#ffb0cc","#ffb06e"];
function towerGeo(seed){const R=rand(seed),P=[];let y=0,px=0;const n=3+((R()*3)|0);
  for(let i=0;i<n;i++){const s=.98-i*.11+R()*.06,col=BC[(R()*7)|0],ry=(R()-.5)*.55;
    const g=new T.BoxGeometry(s,s,s);g.rotateY(ry);g.translate(0,s/2,0);const gg=vg(g,dark(col,.84),col);gg.translate(px,y,0);P.push(gg);
    for(let k=0;k<2;k++){const cg=new T.CylinderGeometry(s*.13,s*.14,.09,8);cg.translate((k-.5)*s*.46,s+.04,0);cg.rotateY(ry);cg.translate(px,y,0);P.push(tint(cg,dark(col,.95)))}
    y+=s;px+=(R()-.5)*.3}
  return merge(P)}
/* 가로등: 기둥 + 노란 등 + 콘 모자 */
function lampGeo(){const P=[],G=[],post="#5b6f7a",cap="#e2574a";
  const c=new T.CylinderGeometry(.055,.085,1.86,6);c.translate(0,.93,0);P.push(tint(c,post));
  const bs=new T.CylinderGeometry(.16,.2,.16,8);bs.translate(0,.08,0);P.push(tint(bs,dark(post,.85)));
  P.push(bx(.34,.06,.34,0,1.88,0,post));P.push(bx(.34,.06,.34,0,2.2,0,post));
  const rf=new T.ConeGeometry(.3,.26,4);rf.rotateY(Math.PI/4);rf.translate(0,2.36,0);P.push(tint(rf,cap));
  const kn=new T.SphereGeometry(.07,6,4);kn.translate(0,2.52,0);P.push(tint(kn,"#ffd35c"));
  const gl=new T.BoxGeometry(.28,.3,.28);gl.translate(0,2.04,0);G.push(tint(gl,"#ffe7a0"));
  return {g:merge(P),glass:merge(G)}}
/* 깃발 줄(가랜드): 처진 줄 + 알록달록 삼각 깃발 */
function garlandGeo(x1,y1,x2,y2,z,sag,n){const P=[],FC=["#ff8f7a","#ffd35c","#8ee0b0","#8fcfff","#ffb0cc","#c4a8f5"];
  const pt=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t-sag*4*t*(1-t)];let prev=pt(0);
  for(let i=1;i<=n;i++){const cur=pt(i/n),dx=cur[0]-prev[0],dy=cur[1]-prev[1],len=Math.hypot(dx,dy);const g=new T.BoxGeometry(len,.035,.04);g.rotateZ(Math.atan2(dy,dx));g.translate((cur[0]+prev[0])/2,(cur[1]+prev[1])/2,z);P.push(tint(g,"#f7ead0"));prev=cur}
  for(let i=0;i<n;i++){const t=(i+.5)/n,p=pt(t),w=.24,h=.34;P.push(triGeo([[p[0]-w/2,p[1],z+.02],[p[0],p[1]-h,z+.02],[p[0]+w/2,p[1],z+.02]],FC[i%6]))}
  return merge(P)}
/* 둥근 퐁퐁 나무 (V자 막대기 나무 아님) */
function treeGeo(kind){const lo=kind===1?"#ff8fbb":kind===2?"#7bcc6d":"#57b675",hi=kind===1?"#ffc9de":kind===2?"#c4f0a4":"#a6e59c",P=[];
  P.push(paint(new T.CylinderGeometry(.14,.2,1.25,6).translate(0,.62,0),"#8a5a38","#b07a4a",0,1.25));
  P.push(paint(ball(.74,0,1.55,0,1,.85),lo,hi,1.0,2.2));
  P.push(paint(ball(.5,-.44,1.34,.05,0,.85),lo,hi,.9,1.8));
  P.push(paint(ball(.48,.46,1.42,.05,0,.85),lo,hi,.95,1.9));
  P.push(paint(ball(.42,.02,2.12,0,0,.85),lo,hi,1.7,2.5));
  return merge(P)}
function bushGeo(){return merge([ball(.55,0,.34,0,1,.82),ball(.42,.5,.27,.1,0,.82),ball(.4,-.48,.25,.06,0,.82),ball(.33,.08,.62,-.08,0,.8)].map(g=>paint(g,"#7acb8c","#c9f3b2",0,.95)))}
/* 색연필 꽃: 초록 줄기·잎 + 둥근 꽃잎 다섯 장 */
function flowerStemGeo(){const ps=[];
  ps.push(paint(new T.CylinderGeometry(.055,.085,1.4,5,1).translate(0,.7,0),"#63b06a","#8fd48a",0,1.4));
  [[.22,.5,.28],[-.24,.72,-.22]].forEach(([x,y,rz])=>{const g=new T.SphereGeometry(.2,6,4);g.scale(1.5,.62,.4);g.rotateZ(rz);g.translate(x,y,0);ps.push(paint(g,"#59a862","#9adc9a",y-.2,y+.2))});
  return merge(ps)}
function flowerBloomGeo(){const ps=[];
  for(let i=0;i<5;i++){const a=i/5*6.2832,r=.29;const g=new T.SphereGeometry(.21,6,4);g.scale(1.2,.78,.5);g.rotateZ(a);g.translate(Math.cos(a)*r,1.5+Math.sin(a)*r,0);ps.push(paint(g,"#f0f0f0","#ffffff",1.2,1.82))}
  const c=new T.SphereGeometry(.16,6,4);c.scale(1,1,.75);c.translate(0,1.5,.1);ps.push(paint(c,"#ffffff","#ffffff",1.3,1.7));
  return merge(ps)}
/* 종이 바람개비: 막대 + 네 잎 (앞면이 카메라 쪽) */
function pinwheelGeo(cols){const P=[];const g=new T.BoxGeometry(.045,1.05,.045);g.translate(0,.52,0);P.push(tint(g,"#f6e6c8"));
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.45,r=.3,B=[Math.cos(a)*r,Math.sin(a)*r],C=[Math.cos(a+.95)*r*.74,Math.sin(a+.95)*r*.74];P.push(triGeo([[0,0,0],[B[0],B[1],0],[C[0],C[1],0]],cols[i%2]))}
  const gg=merge(P);gg.translate(0,1.06,0);return gg}
/* 장난감 버스: 동그란 몸통 + 창문 + 바퀴 + 헤드라이트 */
function busGeo(body,stripe){const P=[],w=2.5,h=1.32,d=.95;
  const g=new T.BoxGeometry(w,h,d,1,1,1);g.translate(0,.86,0);P.push(vg(g,dark(body,.84),body));
  P.push(bx(w*.86,.22,d+.02,0,1.52,0,body));
  P.push(bx(w+.06,.2,d+.06,0,.5,0,stripe));
  [-1,1].forEach(s=>{const wh=new T.CylinderGeometry(.3,.3,.16,10);wh.rotateX(Math.PI/2);wh.translate(s*w*.3,.3,d/2-.02);P.push(tint(wh,"#4a3a36"));
    const hu=new T.CylinderGeometry(.12,.12,.18,8);hu.rotateX(Math.PI/2);hu.translate(s*w*.3,.3,d/2+.01);P.push(tint(hu,"#ffd35c"))});
  [-.82,-.28,.26,.8].forEach((x,i)=>{P.push(bx(.42,.4,.06,x,1.06,d/2+.03,"#fff8ee"));P.push(bx(.34,.32,.07,x,1.06,d/2+.035,"#bfe4ff"))});
  P.push(bx(.46,.78,.06,w/2-.36,.85,d/2+.03,"#bfe4ff"));P.push(bx(.56,.1,.08,w/2-.36,1.3,d/2+.04,"#fff8ee"));
  P.push(bx(.16,.16,.08,-w/2+.05,.62,d/2+.03,"#fff3a0"));
  return merge(P)}
/* 종이 연: 마름모 + 꼬리 */
function kiteGeo(s,c1,c2){const P=[];const T0=[0,.9*s],R=[.52*s,0],B=[0,-1.02*s],L=[-.52*s,0];
  P.push(triGeo([[0,0,.01],[L[0],L[1],0],[T0[0],T0[1],0]],c1));P.push(triGeo([[0,0,.01],[T0[0],T0[1],0],[R[0],R[1],0]],c2));
  P.push(triGeo([[0,0,.01],[R[0],R[1],0],[B[0],B[1],0]],c1));P.push(triGeo([[0,0,.01],[B[0],B[1],0],[L[0],L[1],0]],c2));
  for(let i=0;i<4;i++){const y=B[1]-.18-i*.26,x=(i%2?.07:-.07)*s;P.push(triGeo([[x-.08,y,.0],[x,y-.14,.0],[x+.08,y,.0]],i%2?c2:c1))}
  return merge(P)}

/* ---------- 뒤 풍경: 파스텔 하늘, 종이 구름·손그림 해, 둥근 언덕, 장난감 마을 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(3303);S={group:W3.group,layers:[],sails:[],t:0,hero:null};
  W3.far.visible=false;
  const add=(m,f)=>{m.name="skylook33";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);const l={m,f,x:m.position.x};S.layers.push(l);return l};
  /* 하늘: 위는 부드러운 하늘색, 지평선은 살구빛 크림. 해 쪽에 따뜻한 번짐 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},s:{value:new T.Vector3(-.22,.20,-.95).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(0.0,0.16,y));k=mix(k,a,smoothstep(0.12,0.46,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,4.0)*0.5);k+=g*(pow(q,8.0)*0.16+pow(q,60.0)*0.2+smoothstep(0.9990,0.9995,q)*0.8);
float st=sin(d.x*90.0+d.y*47.0)*0.5+0.5;k*=0.992+0.016*st;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;S.sky=add(sky,1).m;S.skyL=S.layers.length-1;
  const far=S.farM=farMat(),low=A.GQ&&A.GQ.level==="low";
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,24,9,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const dots=(o,x,hh,ww,z,hz,mist,nd,pd)=>{for(let t=0;t<nd;t++){const u=(R()-.5)*1.15,cy=Math.sqrt(Math.max(0,1-u*u)),py=hh*cy*.84-1,pz=z+ww*.52*cy,s=.3+R()*.28;
      const dp=pd[(R()*pd.length)|0];o.push(farTag(paint(ball(s,x+u*ww,py,pz,0,.9),dp[0],dp[1],py-s,py+s),hz*.9,mist*.9,py+s))}};
  const DP=[["#ffffff","#ffffff"],["#ffe27a","#fff6c4"],["#ffb7d2","#ffe0ec"],["#bfe4ff","#eaf6ff"],["#ffd0a8","#ffead8"]];
  /* 1) 먼 라벤더 언덕 */
  {const o=[];for(let i=0;i<6;i++){const x=-13+i*9.4+R()*2,k=.78+R()*.4,hh=11.5*k,ww=12.5*k;o.push(dome(x,-1,-66,ww,hh,"#d0b2ec","#f7e6ff",.3,.96,hh*.95));if(!low)dots(o,x,hh,ww,-66,.27,.9,2,DP)}
   add(new T.Mesh(merge(o,FK),far),.94);}
  /* 2) 가운데 민트 언덕 */
  {const o=[];for(let i=0;i<8;i++){const x=-12+i*9.2+R()*2,k=.78+R()*.4,hh=7.6*k,ww=10.5*k;o.push(dome(x,-1,-50,ww,hh,"#86d2b2","#d6f5e0",.22,.9,hh*.95));dots(o,x,hh,ww,-50,.2,.86,low?2:4,DP)}
   add(new T.Mesh(merge(o,FK),far),.80);}
  /* 3) 앞쪽 알록달록 파스텔 언덕 */
  {const o=[],P3=[["#8fdc94","#cff5c0"],["#ffbf9c","#ffe4cc"],["#ffe08c","#fff5c8"],["#ffb8d0","#ffe0eb"],["#c8b0f0","#efe2ff"],["#8fdc94","#cff5c0"],["#9ad2ff","#ddf0ff"]];
   for(let i=0;i<14;i++){const x=-12+i*8.8+R()*3,k=.78+R()*.4,hh=5.4*k,ww=8.8*k,col=P3[(i*3+((R()*3)|0))%P3.length];
     o.push(dome(x,-1,-36,ww,hh,col[0],col[1],.18,.82,hh*.95));dots(o,x,hh,ww,-36,.15,.8,low?2:4,DP)}
   add(new T.Mesh(merge(o,FK),far),.56);}
  /* 종이 구름 (살살 흔들린다) */
  {const cm=new T.MeshBasicMaterial({map:cloudTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false,opacity:.97});
   [[-10,20.5,-56,11,.92,1.6],[1.5,17.6,-55,9.5,.92,1.1],[9.5,14.6,-57,14,.92,1.9],[17,17.2,-54,10.5,.92,1.3],[24.5,14.4,-56,12,.92,1.6],[31.5,17.4,-55,9.5,.92,1.2]].forEach(([x,y,z,w,f,dr])=>{const m=new T.Mesh(new T.PlaneGeometry(w,w*320/512),cm);m.position.set(x,y,z);m.renderOrder=-20;const l=add(m,f);l.dr=dr;l.y0=y})}
  /* 손그림 해 (화면 왼쪽 위) */
  {const m=new T.Mesh(new T.PlaneGeometry(8.4,8.4),new T.MeshBasicMaterial({map:sunTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.position.set(-6.9,15.0,-58);m.renderOrder=-30;add(m,1)}
  /* 하늘에 둥둥 뜬 종이 연 */
  {const km=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0d0"),emissiveIntensity:.16});
   [[-2.5,13.6,"#ff8f7a","#ffd35c"],[15.5,16.0,"#8fcfff","#fff6e4"],[27,13.2,"#ffd35c","#ff8f7a"],[34,15.8,"#b6e6a8","#ffb0cc"]].forEach(([kx,ky,c1,c2],i)=>{const g=kiteGeo(.82,c1,c2);g.rotateZ(.24);g.translate(kx,ky,-48-i*.9);const m=new T.Mesh(g,km);m.renderOrder=-24;const l=add(m,.9);l.dr=1.1+i*.35;l.y0=ky;l.rz0=.24;l.kite=1})}

  /* 들판: 발판 바로 뒤에서 살짝 꺼졌다가 먼 언덕으로 올라간다 */
  const x0=-46,x1=L.W+46;
  const gy=S.gy=(x,z)=>{const d=-z,f=smooth(5,28,d);return 1.55-.3*smooth(1,6,d)+f*1.35+(.22*smooth(2,9,d)+f*.75)*(Math.sin(x*.13+1)*.6+Math.sin(x*.31+z*.21)*.4)+.25*f*Math.sin(x*.07-z*.16)};
  {const NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.6,-6.4,-8.6,-11,-14,-18,-23,-29,-36],pos=[],col=[],ix=[],g1=lin("#74c97e"),g2=lin("#a6e08e"),g3=lin("#ffe074"),g4=lin("#ffb3cc"),c=new T.Color;
   for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
     const n=.5+.28*Math.sin(x*.42+z*.7)+.22*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.4*smooth(.62,1,.5+.5*Math.sin(x*.09+z*.12+1)));
     const fp=.5+.5*Math.sin(x*.21+z*.37+3);c.lerp(g4,.34*smooth(.78,1,fp));col.push(c.r,c.g,c.b)}
   for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
   const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
   S.leaf=new T.MeshLambertMaterial({vertexColors:true});S.rough=new T.MeshLambertMaterial({vertexColors:true});
   const meadow=new T.Mesh(mg,S.leaf);meadow.receiveShadow=true;meadow.name="skylook33";W3.group.add(meadow);S.meadow=meadow;
   /* 들판 앞 절벽: 아래로 갈수록 보랏빛 그림자로 깊어지게 */
   const sk=new T.PlaneGeometry(x1-x0,10,1,4),sp=sk.attributes.position,sc=[],s1=lin("#c98866"),s2=lin("#77557f");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+5)/10,4));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
   const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-5,-1.02);skirt.name="skylook33";W3.group.add(skirt);}

  /* ② 장난감 마을: 블록 집·빨간 헛간·풍차·블록 탑·버스·가로등·깃발 줄 (한 메시로 합쳐 한 번에 그린다) */
  const town=[],GS=[],LAMPS=[],WT=L.W;const RT=rand(9203);
  const addTown=g=>{town.push(farTag(g,.04,.08,14))};
  const specials=[{k:"barn",x:13},{k:"mill",x:34},{k:"barn",x:68},{k:"mill",x:97},{k:"barn",x:136},{k:"mill",x:164}];
  const items=[];let cx=4.2;specials.forEach(s=>{while(cx<s.x-4.4){items.push({k:"house",x:cx});cx+=7.8+RT()*3.2}items.push({k:s.k,x:s.x+(RT()-.5)*.6});cx=s.x+5.4});
  while(cx<WT-3.2){items.push({k:"house",x:cx});cx+=7.9+RT()*3.4}
  items.forEach((it,i)=>{
    if(it.k==="house"){const z=-6.6-RT()*3.5,c=HS[i%6],w=2.7+RT()*.9,hb=1.85+RT()*.85,hr=1.2+RT()*.5,g=houseGeo(w,hb,hr,c[0],c[1],c[2],c[3],c[4]);g.translate(it.x,gy(it.x,z)-.15,z);addTown(g)}
    else if(it.k==="barn"){const z=-8.6-RT()*1.3,g=barnGeo(4.15,2.6,1.95);g.translate(it.x,gy(it.x,z)-.15,z);addTown(g)}
    else{const z=-9.4-RT()*1.1,h=3.4+RT()*.45,wm=windmillGeo(h),by=gy(it.x,z)-.12;wm.g.translate(it.x,by,z);addTown(wm.g);
      const sm=new T.Mesh(sailsGeo(2.05),far);sm.name="skylook33";sm.frustumCulled=false;sm.receiveShadow=false;sm.position.set(it.x,by+wm.hubY,z+wm.hubZ+.04);W3.group.add(sm);S.sails.push({m:sm,sp:.42+RT()*.22,ph:RT()*6.28});}
  });
  /* 먼 줄 집들 (깊이감): 뒤쪽에 조금 크게 */
  for(let x2=8;x2<WT-4;x2+=11.5+RT()*4.5){const z2=-14.6-RT()*2.6,c=HS[(RT()*6)|0],g=houseGeo(3.5+RT()*.9,2.5+RT()*.9,1.5+RT()*.5,c[0],c[1],c[2],c[3],c[4]);g.translate(x2,gy(x2,z2)-.35,z2);addTown(g)}
  /* 나무 블록 탑 */
  [5.6,21.5,47,57.5,79,90,108.5,122,149,158.5,181,193.5].forEach((tx,i)=>{const z=-4.7-RT()*1.5,s=.8+RT()*.28,g=towerGeo(411+i*37);g.scale(s,s,s);g.translate(tx,gy(tx,z)-.08,z);addTown(g)});
  /* 가로등 + 가로등 사이 깃발 줄 */
  const lampZ=-3.0;for(let lx=5;lx<WT-2;lx+=10.4+RT()*3.2){const z=lampZ-RT()*.7,by=gy(lx,z)-.08,L1=lampGeo();L1.g.translate(lx,by,z);addTown(L1.g);L1.glass.translate(lx,by,z);GS.push(L1.glass);LAMPS.push({x:lx,y:by+2.06,z:z+.05})}
  for(let i=0;i<LAMPS.length-1;i++){const a=LAMPS[i],b=LAMPS[i+1],dx=b.x-a.x;if(dx>15)continue;addTown(garlandGeo(a.x,a.y,b.x,b.y,a.z,.55+RT()*.15,Math.max(7,Math.round(dx/.52))))}
  /* 장난감 버스 */
  [[9.5,"#ffd35c","#ff8f7a",-5.1],[120.5,"#ff8f7a","#ffd35c",-5.2],[175.5,"#8fcfff","#ffd35c",-5.0]].forEach(([bx0,col,st,z])=>{const g=busGeo(col,st);g.scale(.86,.86,.86);g.translate(bx0,gy(bx0,z)-.1,z);addTown(g)});
  /* 둥근 퐁퐁 나무 */
  for(let tx=-2;tx<WT+6;tx+=6.2+RT()*4.6){const z=-2.4-RT()*3.4,kind=(RT()*3)|0,s=.78+RT()*.62;if(specials.some(sp=>Math.abs(sp.x-tx)<2.6))continue;const g=treeGeo(kind);g.scale(s,s,s);g.translate(tx,gy(tx,z)-.08,z);addTown(g)}
  /* 바람개비 (들판 앞쪽) */
  for(let px0=3.4;px0<WT;px0+=7.4+RT()*4.2){const z=-1.9-RT()*1.3,s=.72+RT()*.42,cols=RT()<.5?["#ff8f7a","#ffd35c"]:RT()<.5?["#8fcfff","#fff6e4"]:["#c4a8f5","#ffb0cc"],g=pinwheelGeo(cols);g.scale(s,s,s);g.rotateZ((RT()-.5)*.24);g.translate(px0,gy(px0,z)-.05,z);addTown(g)}
  /* 가로등 등불 (한 번에 그리는 밝은 메시) · 마을 전체(farMat) 메시 */
  {const gm=new T.Mesh(merge(GS),new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));gm.name="skylook33";gm.frustumCulled=false;W3.group.add(gm);}
  {const tm=new T.Mesh(merge(town,FK),far);tm.name="skylook33";tm.frustumCulled=false;tm.receiveShadow=false;W3.group.add(tm);S.town=tm;}

  /* 가까운 들판 소품: 파스텔 덤불 · 색연필 꽃 (버섯·막대기 나무 없음) */
  const bush=[];for(let x=-10;x<L.W+12;x+=(low?3.0:2.2)+R()*2.4){const z=-1.8-R()*2.8;bush.push({x,y:gy(x,z)-.05,z,s:.42+R()*.42,a:R()*6.3,k:.88+R()*.22})}
  field(bushGeo(),S.leaf,bush,{r:2,recv:false});
  {const stems=[],blooms=[],FC=[lin("#ff8f8f"),lin("#ff9ec4"),lin("#ffd451"),lin("#7ec8f2"),lin("#b79cf0"),lin("#ffa25c"),lin("#fff6e0")];
   for(let x=2;x<L.W+8;x+=3.6+R()*3.2){const z=-3.8-R()*6.4,s=.75+R()*.85,it={x,y:gy(x,z)-.06,z,s,a:R()*1.2,t:(R()-.5)*.24,k:.92+R()*.14};stems.push(it);blooms.push(Object.assign({},it,{c:FC[(R()*7)|0]}))}
   field(flowerStemGeo(),S.leaf,stems,{r:2,recv:false});
   const pm=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#fff2dc"),emissiveIntensity:.22});
   field(flowerBloomGeo(),pm,blooms,{r:2,recv:false});}
  /* 하늘에 둥둥 떠다니는 종이별 (인스턴스 하나로 한 번에) */
  {const N=low?22:34,sg=starGeo(1),sm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0c8"),emissiveIntensity:.3});
   S.starM=new T.InstancedMesh(sg,sm,N);S.starM.name="skylook33";S.starM.frustumCulled=false;
   const SC=[lin("#ffd95e"),lin("#ffb0d0"),lin("#9fd8ff"),lin("#b0f0c0"),lin("#ffc48f"),lin("#fff6e0"),lin("#c9b3f5")];
   S.starData=[];const sr=rand(771);
   for(let i=0;i<N;i++){const x=-6+(i+.5)*((L.W+12)/N)+sr()*2.4,y=7.6+sr()*5.8,z=-15-sr()*10,s=.5+sr()*.68;
     S.starData.push({x,y,z,s,ph:sr()*6.3,sp:.35+sr()*.5,rz:(sr()-.5)*.5});S.starM.setColorAt(i,SC[i%7])}
   if(S.starM.instanceColor)S.starM.instanceColor.needsUpdate=true;W3.group.add(S.starM);}
  /* 알록달록 색종이 조각: 카메라를 따라오며 천천히 흩날린다 (한 번에 그리는 점 셰이더) */
  {const N=low?50:100,p=new Float32Array(N*3),sd=new Float32Array(N),co=new Float32Array(N*3),pr=rand(811),PC=["#ffb3c7","#ffd85e","#ff9f9a","#9fd8ff","#c4a8f5","#fff6e0","#b8f0c4"].map(lin);
   for(let i=0;i<N;i++){p[i*3]=-11+pr()*22;p[i*3+1]=pr()*10;p[i*3+2]=-1.4-pr()*4.8;sd[i]=pr();const c=PC[(pr()*7)|0];co[i*3]=c.r;co[i*3+1]=c.g;co[i*3+2]=c.b}
   const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));pg.setAttribute("aColor",new T.BufferAttribute(co,3));
   const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uTex:{value:confettiTex()}},
    vertexShader:`attribute float aSeed;attribute vec3 aColor;uniform float uT;varying vec3 vC;varying float vR;
void main(){vec3 p=position;p.y=mod(p.y-uT*(.3+.48*aSeed)+30.0,10.0);p.x+=sin(uT*.7+aSeed*40.0)*.6;p.z+=cos(uT*.5+aSeed*30.0)*.3;
vC=aColor;vR=uT*(.6+aSeed*1.6)+aSeed*6.2832;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((200.0+220.0*aSeed)/max(1.0,-mv.z),4.0,42.0);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uTex;varying vec3 vC;varying float vR;
void main(){vec2 q=gl_PointCoord-0.5;float c=cos(vR),s=sin(vR);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+0.5;if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0)discard;vec4 t=texture2D(uTex,q);if(t.a<0.02)discard;gl_FragColor=vec4(vC*t.rgb,t.a*.95);
#include <encodings_fragment>
}`});
   const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook33";W3.group.add(pts);S.pet=pts;S.petM=pm;}
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M,R=rand(29),V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 땅: 벌꿀·살구·버터빛 나무 장난감 블록 (나뭇결 + 손그림 테두리) */
  const ground=blockMat({a:V("#f6bd7c"),b:V("#fbab77"),c:V("#ffd778"),line:V("#7d4134")});
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook33")return;
    if(o===W3.capMesh){o.visible=false;return}
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=ground;return}
    o.visible=false;});
  /* 발판 윗면: 따뜻한 버터빛 나무 덮개 + 뒤쪽 가장자리에 알록달록 블록 스터드 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5}).forEach(m=>S.capChunks.push(m))});
  {const stM=new T.MeshLambertMaterial({vertexColors:true});
   const SC=["#ff8f7a","#ffd35c","#8fd0ff","#9fe3a4","#c4a8f5","#ffb0cc"].map(lin),list=[],r2=rand(37);
   for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(L.t[y*L.W+x]===A.TS&&!L.t[(y+1)*L.W+x]){
     if(r2()<.55){const n=1+(r2()*2|0);for(let k=0;k<n;k++){list.push({x:x+.3+r2()*.4,y:y+1.1,z:-.5+r2()*.08,s:1,a:(r2()-.5)*.3,t:0,c:SC[(r2()*6)|0],tx:x,ty:y,tv:A.TS})}}
   }
   const studG=paint(new T.CylinderGeometry(.125,.14,.085,8).translate(0,.0425,0),"#ffffff","#ffffff",0,.085);
   if(list.length)field(studG,stM,list,{r:1,recv:false}).forEach(m=>S.capChunks.push(m));}
  /* 벽돌: 알록달록 알파벳 장난감 블록 4종을 칸마다 번갈아 */
  const bms=[brickMat(0),brickMat(1),brickMat(2),brickMat(3)];
  for(const k in W3.tiles){const t=W3.tiles[k];if(!t||t.material===M.q)continue;const p=k.split(","),tx=+p[0],ty=+p[1];t.material=bms[((tx*3+ty*5)%4+4)%4]}
  /* 움직이는 발판: 알록달록 장난감 판자 (대관람차 의자는 tick 에서 나무 의자 결로) */
  S.mvM=moverMat();S.trM=A.std({color:16777215,roughness:.9,envMapIntensity:.12});S.trM.color.copy(lin("#9a6a4a"));
  (L.movers||[]).forEach(m=>{if(!m.mesh)return;if(m.g46==="wheel")return;m.mesh.material=S.mvM;m.mesh.children.forEach(c=>{if(c.isMesh)c.material=S.trM})});
  /* 끝 문: 기존 크레용 포털 종이와 뒤의 돌문(돌기둥·문틀·문판·옛 빛망울)을 숨기고 장난감 블록 문 + 별로 */
  {const mossy=A.stone(true).map;
   W3.group.traverse(o=>{if(!o)return;
     if(o.isSprite){if(Math.abs((o.position?o.position.x:0)-L.exitX)<2.2)o.visible=false;return}
     if(!o.isMesh||!o.material||o.isInstancedMesh)return;const m=o.material;
     if((m.userData&&m.userData.k58==="cportal")||m===M.chim||(m.map&&m.map===mossy)||(m.isMeshBasicMaterial&&o.geometry&&o.geometry.type==="PlaneGeometry"&&Math.abs((o.position?o.position.x:0)-L.exitX)<2.2&&o.position.z<-.5))o.visible=false;});}
  {let ty=2;try{ty=L.topAt?L.topAt(Math.floor(L.exitX)):3}catch(e){}const x=L.exitX,EC=["#ff8f7a","#8fcfff","#ffd35c","#8fdcae","#c4a8f5","#ffb0cc"],P=[];
   [-1,1].forEach((s,i)=>{for(let k=0;k<3;k++){const sz=.62-k*.07,col=EC[(k+(i?2:0))%6];P.push(vg(bx(sz,sz,sz,x+s*1.16,ty+k*.62+sz/2,-.95,col),dark(col,.84),col))}});
   P.push(garlandGeo(x-1.16,ty+2.06,x+1.16,ty+2.06,-.86,.42,11));
   const eg=merge(P);farTag(eg,.03,.06,ty+6);
   const em=new T.Mesh(eg,S.farM);em.name="skylook33";em.frustumCulled=false;em.receiveShadow=false;W3.group.add(em);
   const sg=starGeo(1.15);
   const mk=(sx,sy,sc,col,rz)=>{const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin(col),emissiveIntensity:.45});mt.color.copy(lin(col));
     const m=new T.Mesh(sg,mt);m.position.set(sx,sy,-.9);m.scale.setScalar(sc);m.rotation.z=rz;m.name="skylook33";W3.group.add(m);return m};
   S.exit=[mk(x,ty+2.78,1,"#ffd24a",0),mk(x-1.6,ty+1.05,.6,"#ff9ec4",-.35),mk(x+1.6,ty+1.1,.56,"#8fd0ff",.3),mk(x+.5,ty+4.0,.4,"#fff6e0",.2)];
   const dg=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#fff0b0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
   dg.scale.set(5.2,5.2,1);dg.position.set(x,ty+2.0,-1.05);dg.material.opacity=.55;dg.name="skylook33";W3.group.add(dg);}
  /* 빛과 안개: 밝고 따뜻한 오후 */
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#fbeedb");A.scene.fog.color.copy(lin("#fbeedb"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#fff1d0"));LT.moon.intensity=1.3;LT.hemi.color.copy(lin("#d6ecff"));LT.hemi.groundColor.copy(lin("#ffe2c0"));LT.hemi.intensity=.46;LT.amb.color.copy(lin("#e2d2f2"));LT.amb.intensity=.16;
  LT.key.color.copy(lin("#fff4dc"));LT.key.intensity=.26;LT.rim.color.copy(lin("#ffdce8"));LT.rim.intensity=.62;A.renderer.toneMappingExposure=.95}
/* 깨진 블록 위 덮개·스터드: 타일이 원래 값에서 바뀌면(파괴·소멸) 그 칸 인스턴스를 0 크기로 숨긴다 (#428) */
const capZero=new T.Matrix4().makeScale(0,0,0);
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·구름·연·색종이를 움직이며 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x;S.t+=1/60;
  S.layers.forEach((l)=>{if(l.m===S.sky)return;const base=l.x+cx*l.f;l.m.position.x=l.dr?base+Math.sin(S.t*.07*l.dr+l.x*.05)*2.6:base;if(l.y0!==undefined)l.m.position.y=l.y0+Math.sin(S.t*.45*l.dr+l.x*.3)*.2});
  S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  if(S.sails)for(const q of S.sails)q.m.rotation.z=-(S.t*q.sp*1.2+q.ph);
  if(S.starM){const d=S._sd||(S._sd=new T.Object3D);S.starData.forEach((q,i)=>{d.position.set(q.x,q.y+Math.sin(S.t*q.sp+q.ph)*.3,q.z);d.rotation.set(0,Math.sin(S.t*.3+q.ph)*.35,q.rz+Math.sin(S.t*q.sp*.8+q.ph)*.28);d.scale.setScalar(q.s);d.updateMatrix();S.starM.setMatrixAt(i,d.matrix)});S.starM.instanceMatrix.needsUpdate=true}
  if(S.pet){S.pet.position.x=cx;S.petM.uniforms.uT.value=S.t}
  if(S.exit)S.exit.forEach((m,i)=>{m.rotation.z=(i===0?0:i===1?-.35:i===2?.3:.2)+Math.sin(S.t*.7+i*1.3)*.14});
  /* 대관람차 의자·축을 나무 장난감 결로 (GIM46 이 첫 tick 에 기본 재질을 넣는다) */
  const mv=A.L.movers;if(mv){const sm=texs.seat||seatMat();for(let i=0;i<mv.length;i++){const m=mv[i];if(!m.mesh)continue;if(m.g46==="wheel"){if(m.mesh.material!==sm)m.mesh.material=sm}else if(m.mesh.material!==S.mvM&&m.mesh.material===S.mvM)m.mesh.material=S.mvM}}
  if(!S.hub&&A.W3&&A.W3.group)A.W3.group.traverse(o=>{if(S.hub)return;if(o.isMesh&&o.geometry&&o.geometry.type==="TorusGeometry"&&o.material&&o.material.isMeshLambertMaterial&&o.material!==texs.seat){o.material.color.copy(lin("#f2b04c"));S.hub=o.material}});
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+95;hero()}
const GRADE={tint:[1.03,1.012,0.996],sat:1.17,con:1.06,vig:.12,bl:.14,th:1.0,lift:[.004,.004,.008]};

/* ---------- 표정과 옷 (1-1·2-1·3-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w33f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w33-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w33-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w33-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;u.lk33=1;{const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
      const put=(m,t)=>{if(!m)return;m.map=t;m.bumpMap=null;if(m.userData&&m.userData.baseMap)m.userData.baseMap=t;m.roughness=.8;m.needsUpdate=true};
      const HM=hd.material;put(HM[0],headSide());put(HM[1],headSide());put(HM[3],cloth("skin"));put(HM[4],faceTex("calm"));
      const BM=bd.material;put(BM[0],cloth("side"));put(BM[1],cloth("side"));put(BM[2],cloth("cap"));put(BM[3],cloth("pants"));put(BM[4],cloth("front"));put(BM[5],cloth("side"));
      const AM=u.limbs.armL.children[0].material;put(AM[0],cloth("arm"));put(AM[2],cloth("cap"));put(AM[3],cloth("skin"));const LM=u.limbs.legL.children[0].material;put(LM[0],cloth("leg"));put(LM[2],cloth("pants"));
      F.ex="";F.m.visible=false}}
  const pl=A.pl;if(A.blob&&A.blob.material.map!==soft()){blob0=A.blob.material.map;A.blob.material.map=soft()}
  S.idle=pl&&Math.abs(pl.vx)<.002&&pl.ground&&A.state==="play"?S.idle+1:0;
  if(S.mood){F.mat.map=faceTex(S.mood);F.m.visible=true}else if(S.idle>420&&F.ex==="open"){F.mat.map=faceTex("sleepy");F.m.visible=true;S.slp=1}else if(S.slp){S.slp=0;F.m.visible=false;F.mat.map=faceTex("calm")}}

const api={on,world,after,tick,face53,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood:k=>{if(S)S.mood=k||null},state:()=>S};
return api}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W33=make(A);
  const is33=d=>!!d&&d.id==="3-3";
  return {
    on:d=>is33(d)?W33.on(d):m1.on(d),
    world:d=>{if(is33(d))W33.world(d);else m1.world(d)},
    after:d=>{if(is33(d)){try{m1.after(d)}catch(e){}W33.after(d)}else{W33.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W33.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W33.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W33.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W33.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W33.mood(k)},
    state:()=>W33.state()||(m1.state?m1.state():null)};
};
})();
