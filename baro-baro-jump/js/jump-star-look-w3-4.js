/* 3-4 '낙서 로봇의 놀이터' 새 그림체 (?look=star 일 때만)
   - js/jump-star-look.js · js/jump-star-look-w2.js · js/jump-star-look-w4.js 가 만든 window.JUMPLOOK 을 감싸, 3-4 에서만 이 모듈이 그린다.
   - 주소에 ?look=star 가 없으면 아무것도 감싸지 않는다 → 게임 화면은 지금과 100% 같다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인/보스 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 크레용 월드 보스 스테이지(crayonb)를 '모눈종이 스케치북 위 낙서 로봇의 장난감 놀이터'로 다시 그린다:
     모눈종이 하늘과 격자 언덕, 알록달록 크레용 톱니바퀴, 종이 블록 미끄럼틀·다리, 장난감 태엽 열쇠,
     별 모양 전구 가랜드, 색연필 기둥, 종이 바람개비, 바닥 분필 낙서 별.
   - 금지: 웃는 큰 큐브형 오브젝트·V자 막대기형 나무·테마에 어긋나는 버섯 등 소품은 넣지 않았다.
   - #428 의 깨진 블록 위 덮개 잔존 수정(capSync)을 이 모듈의 덮개·별싹에도 그대로 넣었다.
   - 파일을 따로 둔 까닭: jump-star-look.js 는 다른 스테이지와 함께 고치는 파일이라 충돌을 줄이려고 3-4 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=false;try{ON=new URLSearchParams(location.search).get("look")==="star"}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="3-4";
/* 해(빛): 오른쪽 위 앞. 그림자·안개 방향 */
const SUN=[11,8.5,5.5];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#62bcff",skyMid:"#9fdcff",skyLow:"#fff4d4",glow:"#fff2b8",grid:"#5a9ce0",haze:"#fff3dc",hazeCool:"#d4e8ff",lit:"#fffaf0",shade:"#9d90d8"};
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
function paintStops(src,stops){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),cs=stops.map(([y,h])=>[y,lin(h)]),t=new T.Color;
  for(let i=0;i<p.count;i++){const y=p.getY(i);let k=0;while(k<cs.length-2&&y>cs[k+1][0])k++;const a=cs[k],b=cs[k+1],u=clamp((y-a[0])/Math.max(1e-4,b[0]-a[0]),0,1);t.copy(a[1]).lerp(b[1],u);c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function tint(src,hex,sh){const g=src.index?src.toNonIndexed():src;const c=lin(hex),n=g.attributes.position.count,arr=new Float32Array(n*3),k=sh===undefined?1:sh;
  for(let i=0;i<n;i++){arr[i*3]=c.r*k;arr[i*3+1]=c.g*k;arr[i*3+2]=c.b*k}
  g.setAttribute("color",new T.BufferAttribute(arr,3));return g}
function ball(r,x,y,z,detail,sy){const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r);
  g.scale(1,sy||1,1);g.translate(x,y,z);return g}

/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(R+(o.r||1)));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook34";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});return out}

/* ---------- 먼 풍경 셰이더: 해 쪽 면/그늘 면 + 종이 결·크레용 붓결 + 모눈 격자 + 아래쪽 안개 ---------- */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)},uGrid:{value:lin(PAL.grid)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;varying vec3 vW;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;uniform vec3 uGrid;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;varying vec3 vW;
float h31(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
float tooth=h31(floor(vW.xy*vec2(15.0,11.0)));float hatch=sin(vW.x*1.6+vW.y*2.7+sin(vW.y*.45)*2.2);
c*=0.965+0.055*tooth+0.032*hatch;
vec2 gq=vW.xy/2.3;vec2 gf=abs(fract(gq+0.5)-0.5);float gl=1.0-smoothstep(0.022,0.052,min(gf.x,gf.y));
c=mix(c,uGrid,gl*0.30);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.75);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 그림(캔버스) 텍스처: 낙서 구름·크레용 해·반짝별·빛망울 ---------- */
function cloudTex(){if(texs.cloud)return texs.cloud;const c=document.createElement("canvas");c.width=512;c.height=320;const g=c.getContext("2d"),R=rand(461);g.clearRect(0,0,512,320);
  const lobes=[[.22,.68,.16],[.37,.52,.2],[.54,.45,.22],[.7,.56,.19],[.85,.67,.13],[.49,.69,.24],[.62,.63,.2]];
  const blob=(pad,fill)=>{g.fillStyle=fill;g.beginPath();lobes.forEach(([x,y,r])=>{g.moveTo(x*512+(r+pad)*512,y*320);g.arc(x*512,y*320,(r+pad)*512,0,6.2832)});g.fill()};
  blob(.024,"#7fb4e6");
  blob(0,"#ffffff");
  g.save();g.globalCompositeOperation="source-atop";const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.5,"rgba(255,255,255,0)");gr.addColorStop(1,"rgba(150,200,255,.62)");g.fillStyle=gr;g.fillRect(0,0,512,320);
  for(let i=0;i<220;i++){g.fillStyle=R()<.5?"rgba(255,255,255,.6)":"rgba(110,160,225,.12)";g.fillRect(R()*512,R()*320,2+R()*4,1+R()*2)}
  g.restore();
  g.lineJoin=g.lineCap="round";
  /* 낙서 소용돌이: 아이가 그린 구름 안쪽 배 */
  g.strokeStyle="rgba(130,180,235,.42)";g.lineWidth=5;g.beginPath();
  for(let t=0;t<34;t++){const a=t*.42,rr=10+t*3.2;const x=256+Math.cos(a)*rr*1.5,y=190+Math.sin(a)*rr*.55;if(t===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();
  g.strokeStyle="rgba(255,255,255,.92)";g.lineWidth=5;g.beginPath();
  for(let x=96;x<=420;x+=18)g.lineTo(x,246+Math.sin(x*.085)*5);g.stroke();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.cloud=t}
function sunTex(){if(texs.sun)return texs.sun;const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.clearRect(0,0,256,256);g.translate(128,128);g.lineJoin=g.lineCap="round";
  for(let i=0;i<12;i++){const a=i/12*6.2832+.13,ro=102+(i%2)*11,ri=56,rw=.12;
    g.beginPath();g.moveTo(Math.cos(a-rw)*ri,Math.sin(a-rw)*ri);g.lineTo(Math.cos(a)*ro,Math.sin(a)*ro);g.lineTo(Math.cos(a+rw)*ri,Math.sin(a+rw)*ri);g.closePath();
    g.fillStyle=i%2?"#ffd85e":"#ffe37c";g.fill();g.strokeStyle="#ff9f3c";g.lineWidth=4;g.stroke()}
  const gr=g.createRadialGradient(-14,-16,4,0,0,52);gr.addColorStop(0,"#fffbe0");gr.addColorStop(.7,"#ffe680");gr.addColorStop(1,"#ffd451");
  g.beginPath();g.arc(0,0,50,0,6.2832);g.fillStyle=gr;g.fill();g.strokeStyle="#ff9f3c";g.lineWidth=5;g.stroke();
  g.strokeStyle="rgba(255,150,60,.42)";g.lineWidth=4;g.beginPath();
  for(let t=0;t<28;t++){const r=3+t*1.45,a=t*.55;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(t===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.sun=t}
function sparkTex(){if(texs.spark)return texs.spark;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.clearRect(0,0,64,64);g.translate(32,32);
  const gr=g.createRadialGradient(0,0,0,0,0,30);gr.addColorStop(0,"rgba(255,255,255,.85)");gr.addColorStop(.45,"rgba(255,250,220,.35)");gr.addColorStop(1,"rgba(255,240,200,0)");g.fillStyle=gr;g.fillRect(-32,-32,64,64);
  g.fillStyle="#ffffff";g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?6:27;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.spark=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,245,200,.7)");q.addColorStop(1,"rgba(255,220,140,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}

/* ---------- 재질 ---------- */
/* 모눈종이 블록 셰이더: 크림·하늘·살구·라일락 종이 블록에 4x4 모눈 격자·크레용 빗금·손그림 테두리 */
function blockMat(o){const m=A.std({color:16777215,roughness:.96,envMapIntensity:.12,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uD={value:o.d};sh.uniforms.uL={value:o.line};sh.uniforms.uG={value:o.grid};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uD;uniform vec3 uL;uniform vec3 uG;
float h31(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n31(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h31(i),h31(i+vec2(1.0,0.0)),f.x),mix(h31(i+vec2(0.0,1.0)),h31(i+vec2(1.0,1.0)),f.x),f.y);}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=floor(q);vec2 f=fract(q);
vec3 base=mix(uA,uB,h31(id+1.3));base=mix(base,uC,step(0.70,h31(id+7.7))*0.7);base=mix(base,uD,step(0.87,h31(id+3.1))*0.6);base*=0.93+0.12*h31(id+13.1);
float ang=h31(id+21.0)*.9-.45;vec2 dq=vec2(cos(ang)*q.x-sin(ang)*q.y,sin(ang)*q.x+cos(ang)*q.y);
float st=sin(dq.y*44.0+h31(vec2(id.x,floor(dq.y*7.0)))*6.28)*smoothstep(.25,.55,n31(q*11.0+3.0));
base*=1.0+0.05*st;
/* 모눈(격자) 무늬: 블록 한 칸을 4x4 모눈으로 */
vec2 gq=f*4.0;vec2 gf=abs(fract(gq+0.5)-0.5)/4.0;float gd=min(gf.x,gf.y);
float gline=1.0-smoothstep(0.010,0.026,gd);
base=mix(base,uG,gline*0.72);
/* 종이 결 */
base*=0.955+0.085*h31(floor(q*130.0));
/* 손그림 테두리: 블록 한 칸 가장자리 */
vec2 e=vec2(.5)-abs(f-0.5);float ed=min(e.x,e.y);float wob=(n31(q*23.0)-.5)*.018;
float ln=1.0-smoothstep(.028,.055+wob,ed);base=mix(base,uL,ln*.85);
float rim=smoothstep(.15,.08,ed)*(1.0-ln);base=mix(base,vec3(1.0),rim*.28);
diffuseColor.rgb*=base;}`)};m.customProgramCacheKey=()=>"lookgrid34";return m}
/* 벽돌: 하늘빛 모눈/크레용 종이 블록 (캔버스 그림) */
function brickMat(){if(texs.bm)return texs.bm;const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=rand(79);
  g.fillStyle="#cfeaff";g.fillRect(0,0,128,64);
  g.fillStyle="#8fc9f2";g.fillRect(6,6,116,52);
  for(let i=0;i<44;i++){g.strokeStyle=i%2?"rgba(235,248,255,.55)":"rgba(47,102,164,.4)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*18,y-6-R()*7);g.stroke()}
  g.fillStyle="rgba(255,255,255,.2)";for(let i=0;i<24;i++)g.fillRect(R()*128,R()*64,2+R()*3,1+R()*2);
  g.strokeStyle="rgba(47,102,164,.35)";g.lineWidth=1.5;for(let k=1;k<4;k++){g.beginPath();g.moveTo(6+k*29,6);g.lineTo(6+k*29,58);g.stroke();g.beginPath();g.moveTo(6,6+k*13);g.lineTo(122,6+k*13);g.stroke()}
  g.strokeStyle="#2f5f9c";g.lineWidth=5;g.lineJoin="round";g.beginPath();
  for(let x=6;x<=122;x+=8)g.lineTo(x,6+(x%16?R()*2.2:1));for(let y=8;y<=58;y+=8)g.lineTo(122-(y%16?R()*2:1),y);
  for(let x=120;x>=6;x-=8)g.lineTo(x,58+(x%16?R()*2:0));for(let y=56;y>=8;y-=8)g.lineTo(6-(y%16?R()*1.5:0),y);g.closePath();g.stroke();
  starC(g,34,32,9,"#ffe06a");starC(g,94,32,9,"#fff2b0");
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.9,envMapIntensity:.16});texs.bm=m;return m}
/* 움직이는 발판: 알록달록 크레용 쉐브론(지그재그) 발판 */
function moverMat(){if(texs.mm)return texs.mm;const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d"),R=rand(89);
  const cols=["#ffb85c","#ffe070","#6fd0f0","#ff8f8f","#9fe0a0","#b79cf0"];g.fillStyle="#fff8ea";g.fillRect(0,0,256,64);
  g.save();g.beginPath();g.rect(4,4,248,56);g.clip();
  for(let i=0;i<13;i++){g.fillStyle=cols[i%6];g.beginPath();const x=i*22-8;g.moveTo(x,0);g.lineTo(x+14,0);g.lineTo(x+42,64);g.lineTo(x+28,64);g.closePath();g.fill()}
  for(let i=0;i<54;i++){g.strokeStyle="rgba(255,255,255,.4)";g.lineWidth=2;const x=R()*256,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+R()*14,y-6-R()*6);g.stroke()}
  g.restore();
  g.strokeStyle="#9a5a2a";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
  for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff");
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.85,envMapIntensity:.2});texs.mm=m;return m}
function starC(g,x,y,r,fill){g.beginPath();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*rr,y-Math.sin(a)*rr)}g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle="rgba(170,110,90,.8)";g.lineWidth=2;g.stroke()}

/* ---------- 모양 도우미: 덮개(지그재그 크레용 가장자리)·종이별·색연필·톱니바퀴·태엽 열쇠·바람개비 ---------- */
const CAPG={top:"#8ff0d0",top2:"#b0f8e2",back:"#56c2b0",lip:"#ffe27a",low:"#3fa094"};
function capGeo(v){const NX=16,tooth=x=>{const a=[[4,1,.11],[3,2,.13],[5,1,.095]][v];const u=x*a[0]+a[1]*.25;const saw=Math.abs((u-Math.floor(u))*2-1);return .05+a[2]*(0.32+0.98*saw)};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin(CAPG.top),top2=lin(CAPG.top2),back=lin(CAPG.back),lip=lin(CAPG.lip),low=lin(CAPG.low);
  for(let i=0;i<=NX;i++){const x=i/NX,d=tooth(x),tp=(Math.floor(x*4+v)%2)?top:top2;
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,tp],[.3,.055,0,1,0,tp],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,tp],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
/* 종이별: 가운데가 살짝 솟은 다섯 꼭짓점 종이 접기 별 (앞·뒤 면) */
function starGeo(R){const N=10,r=R*.46,P=[];for(let i=0;i<N;i++){const a=Math.PI/2+i*6.2832/N,rr=i%2?r:R;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}
  const pos=[],col=[];const tri=(a,b,c,sh)=>{pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++)col.push(sh,sh,sh)};
  for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N];tri([0,0,R*.11],[p[0],p[1],0],[q[0],q[1],0],.96);tri([0,0,-R*.11],[q[0],q[1],0],[p[0],p[1],0],.76)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
/* 크레용(육각 몸통 + 종이 껍질 띠 + 뾰족한 끝) · 색연필(가느다란 육각 몸통 + 나무 콘 + 색심) */
const CRAYONS=[["#ff7f73","#ffb3a8","#dd5148"],["#ffd24a","#ffe995","#e2a326"],["#7fd9a0","#b4efc9","#4fb379"],["#b79cf0","#dccbfa","#8a6ccf"],["#79c4f2","#b4e0fb","#4a95ca"],["#ffa45c","#ffc997","#dd7430"]];
function waxGeo(kind,ci){const col=CRAYONS[ci%6],main=col[0],light=col[1],dark=col[2],parts=[];
  if(kind==="crayon"){
    let g=new T.CylinderGeometry(.36,.36,2.25,6,1);g.translate(0,1.25,0);parts.push(paintStops(g,[[.125,dark],[1.1,main],[2.375,light]]));
    g=new T.CylinderGeometry(.392,.392,1.15,6,1);g.translate(0,1.35,0);parts.push(paintStops(g,[[.775,main],[.84,main],[.89,"#fff6e2"],[1.8,"#fff1d8"],[1.86,main],[1.925,main]]));
    g=new T.CylinderGeometry(.03,.36,.72,6,1);g.translate(0,2.735,0);parts.push(paintStops(g,[[2.375,light],[3.095,main]]));
  }else{
    let g=new T.CylinderGeometry(.22,.22,2.35,6,1);g.translate(0,1.375,0);parts.push(paintStops(g,[[.2,dark],[1.3,main],[2.55,light]]));
    g=new T.CylinderGeometry(.025,.22,.48,6,1);g.translate(0,2.79,0);parts.push(paint(g,"#f6d9a8","#dfb478",2.55,3.03));
    g=new T.CylinderGeometry(.008,.075,.15,6,1);g.translate(0,3.105,0);parts.push(paint(g,dark,main,3.03,3.18));
  }
  return merge(parts)}
/* 알록달록 크레용 톱니바퀴: 바퀴 몸통 + 톱니 + 안쪽 어두운 원 + 축 + 살 5개 */
function gearGeo(teeth,R,thick,main,mid,hi){const parts=[];
  let g=new T.CylinderGeometry(R*.86,R*.86,thick,Math.max(16,teeth*2),1);g.rotateX(Math.PI/2);parts.push(tint(g,main));
  for(let i=0;i<teeth;i++){const a=i/teeth*6.2832,w=2*R*Math.sin(Math.PI/teeth)*.58,h=R*.32;
    g=new T.BoxGeometry(w,h,thick);g.translate(0,R*.88+h*.45,0);g.rotateZ(a);parts.push(tint(g,main,.94))}
  g=new T.CylinderGeometry(R*.54,R*.54,thick*.5,20,1);g.rotateX(Math.PI/2);g.translate(0,0,thick*.42);parts.push(tint(g,mid));
  g=new T.CylinderGeometry(R*.19,R*.19,thick*.95,14,1);g.rotateX(Math.PI/2);parts.push(tint(g,hi));
  for(let i=0;i<5;i++){const a=i/5*6.2832+.3;g=new T.BoxGeometry(R*.1,R*.4,thick*.45);g.translate(0,R*.33,thick*.42);g.rotateZ(a);parts.push(tint(g,hi,.96))}
  return merge(parts)}
/* 장난감 태엽 열쇠: 금빛 자루 + 고리 두 개(나비 모양 손잡이) */
function keyGeo(){const parts=[];
  let g=new T.CylinderGeometry(.1,.14,1.5,8,1);g.translate(0,.75,0);parts.push(paintStops(g,[[0,"#e0a52e"],[1.2,"#ffd24a"],[1.5,"#ffe680"]]));
  g=new T.CylinderGeometry(.24,.24,.16,10,1);g.translate(0,1.42,0);parts.push(tint(g,"#e8a83a"));
  g=new T.TorusGeometry(.4,.115,8,16);g.translate(-.34,2.06,0);parts.push(tint(g,"#ffd24a"));
  g=new T.TorusGeometry(.4,.115,8,16);g.translate(.34,2.06,0);parts.push(tint(g,"#ffd24a"));
  g=new T.SphereGeometry(.17,8,6);g.translate(0,1.86,0);parts.push(tint(g,"#fff1b0"));
  return merge(parts)}
/* 종이 바람개비 날개: 삼각 날개 4장 + 밝은 접힌 끝 */
function pinBladesGeo(){const cols=[["#ff7a6e","#ffb3a8"],["#ffd24a","#ffe995"],["#6fc8ff","#b4e0fb"],["#7fdd9a","#b4efc9"]];
  const pos=[],col=[];const c=new T.Color;
  for(let i=0;i<4;i++){const a=i*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a);
    const P=[[0,0,.05],[.66,.02,0],[.32,.42,.12]];const q=P.map(([x,y,z])=>[x*cs-y*sn,x*sn+y*cs,z]);
    c.copy(lin(cols[i][0]));q.forEach(p=>{pos.push(p[0],p[1],p[2]);col.push(c.r,c.g,c.b)});
    const P2=[[.66,.02,0],[.32,.42,.12],[.30,.22,.16]];const q2=P2.map(([x,y,z])=>[x*cs-y*sn,x*sn+y*cs,z]);
    c.copy(lin(cols[i][1]));q2.forEach(p=>{pos.push(p[0],p[1],p[2]);col.push(c.r,c.g,c.b)});
  }
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
/* 낙서 풀숲 한 포기: 가느다란 원뿔 세 개 */
function tuftGeo(){const parts=[];[[0,0,.52,.05],[.17,.4,.2,.05],[-.16,.36,.2,-.05]].forEach(([x,z,h,rx])=>{const g=new T.ConeGeometry(.09,h,5,1);g.rotateZ(rx);g.translate(x,h/2,z);parts.push(paint(g,"#3f9e72","#b6f0a0",0,h))});return merge(parts)}

/* ---------- 뒤 풍경: 모눈종이 하늘, 격자 언덕, 낙서 구름·크레용 해, 톱니바퀴·미끄럼틀·색연필·태엽·가랜드·바람개비 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(3401);S={group:W3.group,layers:[],t:0,hero:null,gears:[],keys:[],pins:[],exitGears:[]};
  W3.far.visible=false;
  const add=(m,f)=>{m.name="skylook34";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);const l={m,f,x:m.position.x};S.layers.push(l);return l};
  /* 1) 하늘: 위는 하늘색, 지평선은 종이 크림빛. 모눈 격자 + 해 쪽 따뜻한 번짐 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},l:{value:lin(PAL.grid)},s:{value:new T.Vector3(.24,.20,-.95).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 l;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(0.0,0.20,y));k=mix(k,a,smoothstep(0.16,0.55,y));
/* 모눈종이 격자: 하늘 둘레를 따라 도는 격자 */
float u=atan(d.x,-d.z);vec2 q=vec2(u*13.0,y*13.0);vec2 f=abs(fract(q+0.5)-0.5);float gd=min(f.x,f.y);
float line=1.0-smoothstep(0.016,0.040,gd);
vec2 q4=q*0.25;vec2 f4=abs(fract(q4+0.5)-0.5);float gd4=min(f4.x,f4.y);float line4=1.0-smoothstep(0.010,0.026,gd4);
float fade=smoothstep(0.0,0.09,y);
k=mix(k,l,line*fade*0.62);k=mix(k,l,line4*fade*0.92);
float qd=max(dot(d,s),0.0);
k=mix(k,c,pow(qd,4.0)*0.32);k+=g*(pow(qd,8.0)*0.14+pow(qd,60.0)*0.2+smoothstep(0.9990,0.9995,qd)*0.8);
float st=sin(d.x*90.0+d.y*47.0)*0.5+0.5;k*=0.992+0.016*st;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;S.sky=add(sky,1).m;S.skyL=S.layers.length-1;
  const far=farMat(),low=A.GQ&&A.GQ.level==="low";
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,24,9,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  /* 언덕 위 낙서 점: 알록달록한 크레용 동그라미 */
  const dots=(o,x,hh,ww,z,hz,mist,nd,pd)=>{for(let t=0;t<nd;t++){const u=(R()-.5)*1.15,cy=Math.sqrt(Math.max(0,1-u*u)),py=hh*cy*.84-1,pz=z+ww*.52*cy,s=.3+R()*.28;
      const dp=pd[(R()*pd.length)|0];o.push(farTag(paint(ball(s,x+u*ww,py,pz,0,.9),dp[0],dp[1],py-s,py+s),hz*.9,mist*.9,py+s))}};
  const DP=[["#ffffff","#ffffff"],["#ffe27a","#fff6c4"],["#ffb7d2","#ffe0ec"],["#bfe4ff","#eaf6ff"],["#ffd0a8","#ffead8"]];
  /* 1) 먼 라벤더 언덕 */
  {const o=[];for(let i=0;i<6;i++){const x=-13+i*9.4+R()*2,k=.78+R()*.4,hh=11.5*k,ww=12.5*k;o.push(dome(x,-1,-66,ww,hh,"#b9a6ec","#efe1ff",.3,.96,hh*.95));if(!low)dots(o,x,hh,ww,-66,.27,.9,2,DP)}
   add(new T.Mesh(merge(o,FK),far),.94);}
  /* 2) 가운데 민트·아쿠아 언덕 */
  {const o=[];for(let i=0;i<8;i++){const x=-12+i*9.2+R()*2,k=.78+R()*.4,hh=7.6*k,ww=10.5*k;o.push(dome(x,-1,-50,ww,hh,"#7fd0b6","#cdf4dd",.22,.9,hh*.95));dots(o,x,hh,ww,-50,.2,.86,low?2:4,DP)}
   add(new T.Mesh(merge(o,FK),far),.80);}
  /* 3) 앞쪽 알록달록 파스텔 언덕 */
  {const o=[],P3=[["#8fdc94","#cff5c0"],["#ffbf9c","#ffe4cc"],["#ffe08c","#fff5c8"],["#ffb8d0","#ffe0eb"],["#b9a6ec","#e6d8ff"],["#8fdc94","#cff5c0"],["#9ad2ff","#ddf0ff"]];
   for(let i=0;i<14;i++){const x=-12+i*8.8+R()*3,k=.78+R()*.4,hh=5.4*k,ww=8.8*k,col=P3[(i*3+((R()*3)|0))%P3.length];
     o.push(dome(x,-1,-36,ww,hh,col[0],col[1],.18,.82,hh*.95));dots(o,x,hh,ww,-36,.15,.8,low?2:4,DP)}
   add(new T.Mesh(merge(o,FK),far),.56);}
  /* 낙서 구름: 오려 붙인 종이 구름 (살살 흔들린다) */
  {const cm=new T.MeshBasicMaterial({map:cloudTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false,opacity:.97});
   [[-10,20.5,-56,11,.92,1.6],[1.5,17.6,-55,9.5,.92,1.1],[9.5,14.6,-57,14,.92,1.9],[17,17.2,-54,10.5,.92,1.3],[24.5,14.4,-56,12,.92,1.6],[31.5,17.4,-55,9.5,.92,1.2]].forEach(([x,y,z,w,f,dr])=>{const m=new T.Mesh(new T.PlaneGeometry(w,w*320/512),cm);m.position.set(x,y,z);m.renderOrder=-20;const l=add(m,f);l.dr=dr;l.y0=y})}
  /* 크레용 해: 오른쪽 위에 손으로 그린 해와 낙서 소용돌이 */
  {const m=new T.Mesh(new T.PlaneGeometry(8.4,8.4),new T.MeshBasicMaterial({map:sunTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.position.set(7.2,15.0,-58);m.renderOrder=-30;add(m,1)}

  /* 들판: 발판 바로 뒤에서 살짝 꺼졌다가 먼 언덕으로 올라간다 */
  const x0=-46,x1=L.W+46;
  const gy=S.gy=(x,z)=>{const d=-z,f=smooth(5,28,d);return 1.55-.3*smooth(1,6,d)+f*1.35+(.22*smooth(2,9,d)+f*.75)*(Math.sin(x*.13+1)*.6+Math.sin(x*.31+z*.21)*.4)+.25*f*Math.sin(x*.07-z*.16)};
  {const NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.6,-6.4,-8.6,-11,-14,-18,-23,-29,-36],pos=[],col=[],ix=[],g1=lin("#59c47c"),g2=lin("#93e08c"),g3=lin("#ffe57a"),g4=lin("#ffb0cc"),c=new T.Color;
   for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
     const n=.5+.28*Math.sin(x*.42+z*.7)+.22*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.4*smooth(.62,1,.5+.5*Math.sin(x*.09+z*.12+1)));
     const fp=.5+.5*Math.sin(x*.21+z*.37+3);c.lerp(g4,.34*smooth(.78,1,fp));col.push(c.r,c.g,c.b)}
   for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
   const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
   S.leaf=new T.MeshLambertMaterial({vertexColors:true});S.rough=new T.MeshLambertMaterial({vertexColors:true});
   const meadow=new T.Mesh(mg,S.leaf);meadow.receiveShadow=true;meadow.name="skylook34";W3.group.add(meadow);S.meadow=meadow;
   /* 들판 앞 절벽: 아래로 갈수록 보랏빛 그림자로 깊어지게 */
   const sk=new T.PlaneGeometry(x1-x0,10,1,4),sp=sk.attributes.position,sc=[],s1=lin("#c9a4d8"),s2=lin("#6b4f9e");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+5)/10,4));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
   const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-5,-1.02);skirt.name="skylook34";W3.group.add(skirt);}

  /* 2) 알록달록 크레용 톱니바퀴: 들판 뒤에서 천천히 돈다 */
  S.gearM=new T.MeshLambertMaterial({vertexColors:true});
  const mkGear=(x,z,teeth,Rr,thick,cols,sp,ph)=>{const m=new T.Mesh(gearGeo(teeth,Rr,thick,cols[0],cols[1],cols[2]),S.gearM);m.name="skylook34";m.position.set(x,gy(x,z)+Rr*1.12,z);m.receiveShadow=false;W3.group.add(m);S.gears.push({m,sp,ph});return m};
  [[10,-26,12,2.2,.5,["#b79cf0","#8a6ccf","#ffe27a"],.22,.2],
   [17,-25,9,1.5,.45,["#ffd24a","#e2a326","#ff8f6c"],-.34,1.1],
   [34,-27,14,2.8,.55,["#ff8f7a","#d95f4a","#fff1b0"],.18,2.0],
   [43,-26,9,1.5,.45,["#6fc8ff","#3f95ca","#fff1b0"],-.38,.6],
   [56,-28,12,2.3,.5,["#7fdd9a","#49a86a","#ffd24a"],.24,1.7],
   [63,-27,10,1.7,.45,["#ffa45c","#d9742f","#fff1b0"],-.3,2.8],
   [80,-27,14,2.9,.55,["#ffd24a","#e2a326","#ff7a6e"],-.17,.9],
   [88,-26,9,1.5,.45,["#b79cf0","#8a6ccf","#ffe27a"],.36,2.4],
   [108,-28,12,2.5,.5,["#6fc8ff","#3f95ca","#ffe27a"],.21,.1],
   [116,-27,10,1.6,.45,["#ff8f7a","#d95f4a","#fff1b0"],-.32,1.5],
   [134,-28,12,2.4,.5,["#b79cf0","#8a6ccf","#ffe27a"],-.2,2.2],
   [143,-27,9,1.5,.45,["#7fdd9a","#49a86a","#ffd24a"],.34,.3],
   [154,-27,14,2.6,.5,["#ffa45c","#d9742f","#fff1b0"],.19,1.2],
   [26,-15,9,1.05,.32,["#ffd24a","#e2a326","#ff8f7a"],.5,.7],
   [71,-16,8,.95,.3,["#6fc8ff","#3f95ca","#fff1b0"],-.55,1.9],
   [126,-15,9,1.1,.34,["#7fdd9a","#49a86a","#ffd24a"],.48,2.6]
  ].forEach(g=>mkGear(g[0],g[1],g[2],g[3],g[4],g[5],g[6],g[7]));

  /* 3) 종이 블록 미끄럼틀·다리 + 4) 색연필 기둥 (전부 한 메시로 합친다) */
  const parts=[];
  const bx=(x,y,z,w,h,d,col,rot)=>{const g=new T.BoxGeometry(w,h,d);if(rot)g.rotateZ(rot);g.translate(x,y,z);parts.push(tint(g,col))};
  const ramp=(xa,ya,xb,yb,z,w,cols)=>{const dx=xb-xa,dy=yb-ya,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx),cx=(xa+xb)/2,cy=(ya+yb)/2,nx=-Math.sin(ang),ny=Math.cos(ang);
    bx(cx,cy,z,len,w,1.7,cols[0],ang);
    bx(cx+nx*(w/2+.02),cy+ny*(w/2+.02),z,len*.97,.06,1.15,cols[1],ang);
    bx(cx+nx*(w/2+.12),cy+ny*(w/2+.12),z+.8,len,.34,.14,cols[2],ang);bx(cx+nx*(w/2+.12),cy+ny*(w/2+.12),z-.8,len,.34,.14,cols[2],ang)};
  const slide=(px,pz,dir)=>{const b=gy(px,pz)-.1,B=["#ffd27a","#9fe0c0","#9fd0ff","#ffb8c8"];
    for(let i=0;i<4;i++)bx(px,b+.55+i*1.05,pz,1.6,1.05,1.5,B[i]);
    bx(px,b+4.56,pz,3.0,.32,1.8,"#ff8f7a");bx(px,b+4.75,pz,2.7,.08,1.4,"#fff3d0");
    ramp(px+dir*1.5,b+4.4,px+dir*7.6,b+.62,pz,.32,["#ffd24a","#fff3c0","#ff8f7a"]);
    bx(px-dir*.78,b+2.25,pz+.82,.12,4.1,.12,"#a86c45");bx(px+dir*.78,b+2.25,pz+.82,.12,4.1,.12,"#a86c45");
    for(let j=0;j<4;j++)bx(px,b+.75+j*.9,pz+.84,1.56,.11,.12,"#fff1c4");
    /* 꼭대기 작은 별 깃발 */
    bx(px,b+5.42,pz,.07,.9,.07,"#a86c45");const fl=starGeo(.3);fl.rotateY(.2);fl.translate(px+dir*.36,b+5.72,pz);parts.push(tint(fl,"#ffe05e"))};
  const bridge=(bxp,bz)=>{const b=gy(bxp+3,bz)-.1,cols=["#ffd27a","#ff9ec4","#9fd0ff","#9fe0c0","#ffb07a","#c9b0f5","#fff3c0"],N=7;
    for(let i=0;i<N;i++){const t=i/(N-1),x=bxp+i*1.05,y=b+.55+Math.sin(t*Math.PI)*1.45;bx(x,y,bz,1.2,.72,1.5,cols[i])}
    bx(bxp-.15,b+.1,bz,1.0,1.0,1.4,"#ffd27a");bx(bxp+(N-1)*1.05+.15,b+.1,bz,1.0,1.0,1.4,"#ffd27a")};
  slide(16,-13.2,-1);bridge(26,-12.5);slide(43,-12.8,1);bridge(55,-12.2);slide(69,-13.4,-1);bridge(80,-12.4);slide(95,-12.9,1);bridge(103,-13.5);slide(121,-13.2,-1);bridge(133,-12.6);slide(146,-13.0,1);
  /* 색연필 기둥: 들판에 곧게 선 색연필 12자루 (가랜드 기둥 노릇도 한다) */
  const posts=[];
  {const PX=[9.5,22,33,47,62,75,88,101,114,127,140,153],PZ=[-10.7,-11.4,-10.9,-11.5,-10.8,-11.5,-10.9,-11.6,-10.8,-11.5,-10.9,-11.2];
   PX.forEach((x,i)=>{const z=PZ[i]+((i*7)%3)*.3,s=1.55+((i*5)%4)*.13,kind="pencil",g=waxGeo(kind,i);
     g.scale(s,s,s);g.rotateZ(((i%2?1:-1)*(.015+((i*3)%3)*.01)));g.rotateY((i*1.3)%3.1);g.translate(x,gy(x,z)-.06,z);parts.push(g);
     posts.push({x,y:gy(x,z)-.06+3.14*s,z});});}
  {const cm=new T.Mesh(merge(parts),S.rough);cm.name="skylook34";cm.frustumCulled=false;cm.receiveShadow=false;W3.group.add(cm);}

  /* 5) 별 모양 전구 가랜드: 색연필 기둥 꼭대기 사이에 줄을 늘이고 별 전구를 달았다 */
  {const ropePos=[],bulbs=[],BC=[lin("#ffe05e"),lin("#ff9ec4"),lin("#7fe3ff"),lin("#b4f09a"),lin("#ffb06e"),lin("#c9b3f5"),lin("#fff6e0")],br=rand(911);
   const NB=low?5:8;
   for(let i=0;i<posts.length-1;i++){const a=posts[i],b=posts[i+1],span=b.x-a.x,sag=1.25+span*.075;
     const pt=t=>{const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;const y=a.y+(b.y-a.y)*t-sag*4*t*(1-t);return[x,y,z]};
     let prev=pt(0);for(let k=1;k<=10;k++){const p=pt(k/10);ropePos.push(prev[0],prev[1],prev[2],p[0],p[1],p[2]);prev=p}
     for(let k=0;k<NB;k++){const t=(k+.5)/NB,p=pt(t),s=.42+br()*.2;
       bulbs.push({x:p[0],y:p[1]-.3,z:p[2],s,ph:br()*6.3,sp:.8+br()*.7,rz:(br()-.5)*.5,c:BC[(i*3+k)%7]})}}
   const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(ropePos,3));
   const rope=new T.LineSegments(rg,new T.LineBasicMaterial({color:lin("#5b4a86"),transparent:true,opacity:.8}));rope.name="skylook34";rope.frustumCulled=false;W3.group.add(rope);
   const bm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff4d0"),emissiveIntensity:.30});
   S.bulbM=new T.InstancedMesh(starGeo(1),bm,bulbs.length);S.bulbM.name="skylook34";S.bulbM.frustumCulled=false;
   bulbs.forEach((q,i)=>S.bulbM.setColorAt(i,q.c));if(S.bulbM.instanceColor)S.bulbM.instanceColor.needsUpdate=true;
   S.bulbData=bulbs;W3.group.add(S.bulbM);}

  /* 6) 장난감 태엽 열쇠: 금빛 열쇠들이 제자리에서 천천히 빙글빙글 돈다 */
  {const KG=[[5.5,-6.2,1.35,.5,.2],[31.5,-6.3,1.55,-.45,1.4],[57,-6.2,1.6,.5,2.2],[86,-6,1.5,-.55,.8],[110,-6.3,1.35,.5,2.9],[140,-6,1.65,.48,.4]];
   KG.forEach(([x,z,s,sp,ph])=>{const m=new T.Mesh(keyGeo(),S.gearM);m.name="skylook34";m.position.set(x,gy(x,z)-.08,z);m.scale.setScalar(s);W3.group.add(m);S.keys.push({m,sp,ph})});}

  /* 7) 종이 바람개비: 들판 가까이에 꽂혀 빙글빙글 돈다 (막대는 한 메시, 날개는 인스턴스 하나) */
  {const PX=[10,27,44,63,82,101,119,138,152],pinParts=[],px=[];
   PX.forEach((x,i)=>{const z=-2.3-(i%3)*.9,y=gy(x,z)-.06,s=.85+((i*3)%3)*.12;
     const g=new T.CylinderGeometry(.035,.05,1.9,5,1);g.translate(x,y+.95,z);pinParts.push(tint(g,"#fff6e0"));
     const h=new T.CylinderGeometry(.09,.09,.12,8,1);h.rotateX(Math.PI/2);h.translate(x,y+1.93,z+.07);pinParts.push(tint(h,"#ff8f7a"));
     px.push({x,y:y+1.93,z:z+.1,s,ph:i*1.3,sp:(i%2?1:-1)*(1.1+((i*3)%3)*.25)})});
   const pole=new T.Mesh(merge(pinParts),S.rough);pole.name="skylook34";pole.frustumCulled=false;pole.receiveShadow=false;W3.group.add(pole);
   const pm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff6e0"),emissiveIntensity:.16});
   S.pinM=new T.InstancedMesh(pinBladesGeo(),pm,px.length);S.pinM.name="skylook34";S.pinM.frustumCulled=false;S.pinData=px;W3.group.add(S.pinM);}

  /* 8) 바닥 분필 낙서 별 + 들판 풀숲 + 낙서 풀씨 반짝이 */
  {const N=low?14:30,SG=starGeo(1);SG.rotateX(-Math.PI/2);
   const cm=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#ffffff"),emissiveIntensity:.14});
   S.chalkM=new T.InstancedMesh(SG,cm,N);S.chalkM.name="skylook34";S.chalkM.frustumCulled=false;
   const CC=[lin("#ffffff"),lin("#ffe6a0"),lin("#ffc2d8"),lin("#bfeaff"),lin("#fff3d0"),lin("#d9ccff")],cr=rand(733),d=new T.Object3D;
   for(let i=0;i<N;i++){const x=2+cr()*(L.W-4),z=-2.0-cr()*4.2,s=.32+cr()*.34;
     d.position.set(x,gy(x,z)+.05,z);d.rotation.set(0,cr()*6.28,0);d.scale.setScalar(s);d.updateMatrix();S.chalkM.setMatrixAt(i,d.matrix);S.chalkM.setColorAt(i,CC[i%6])}
   if(S.chalkM.instanceColor)S.chalkM.instanceColor.needsUpdate=true;W3.group.add(S.chalkM);}
  {const bush=[];for(let x=-10;x<L.W+12;x+=(low?3.0:2.0)+R()*1.8){const z=-1.5-R()*2.8;bush.push({x,y:gy(x,z)-.05,z,s:.55+R()*.5,a:R()*6.3,k:.9+R()*.2})}
   field(tuftGeo(),S.leaf,bush,{r:2,recv:false});}
  /* 낙서 반짝이: 카메라를 따라오며 천천히 흩날린다 (한 번에 그리는 점 셰이더) */
  {const N=low?36:72,p=new Float32Array(N*3),sd=new Float32Array(N),co=new Float32Array(N*3),pr=rand(857),PC=["#ffe9a0","#ffc2dc","#bfeaff","#c9f5cf","#e4d4ff","#fff6e0"].map(lin);
   for(let i=0;i<N;i++){p[i*3]=-11+pr()*22;p[i*3+1]=pr()*10;p[i*3+2]=-1.4-pr()*4.8;sd[i]=pr();const c=PC[(pr()*6)|0];co[i*3]=c.r;co[i*3+1]=c.g;co[i*3+2]=c.b}
   const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));pg.setAttribute("aColor",new T.BufferAttribute(co,3));
   const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uTex:{value:sparkTex()}},
    vertexShader:`attribute float aSeed;attribute vec3 aColor;uniform float uT;varying vec3 vC;varying float vR;
void main(){vec3 p=position;p.y=mod(p.y-uT*(.22+.4*aSeed)+30.0,10.0);p.x+=sin(uT*.7+aSeed*40.0)*.6;p.z+=cos(uT*.5+aSeed*30.0)*.3;
vC=aColor;vR=uT*(.5+aSeed*1.2)+aSeed*6.2832;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((210.0+230.0*aSeed)/max(1.0,-mv.z),3.0,44.0);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uTex;varying vec3 vC;varying float vR;
void main(){vec2 q=gl_PointCoord-0.5;float c=cos(vR),s=sin(vR);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+0.5;if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0)discard;vec4 t=texture2D(uTex,q);if(t.a<0.02)discard;gl_FragColor=vec4(vC*t.rgb,t.a*.9);
#include <encodings_fragment>
}`});
   const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook34";W3.group.add(pts);S.spark=pts;S.sparkM=pm;}
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M,R=rand(39),V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 바닥: 크림·하늘·살구·라일락 모눈종이 블록 (4x4 모눈 + 크레용 빗금 + 손그림 테두리) */
  const ground=blockMat({a:V("#fff3d6"),b:V("#d6ecff"),c:V("#ffe1c8"),d:V("#e7dcff"),line:V("#38578f"),grid:V("#6f9bd6")});
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook34")return;
    if(o===W3.capMesh){o.visible=false;return}
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=ground;return}
    o.visible=false;});   /* 나머지 인스턴스 묶음은 숨긴다 */
  /* 발판 윗면: 지그재그 크레용 가장자리의 민트·청록 덮개 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5}).forEach(m=>S.capChunks.push(m))});
  /* 발판 위 종이별 싹: 뒤쪽 가장자리에만 작게 두어 발밑과 적을 가리지 않는다 */
  {const stM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0c8"),emissiveIntensity:.22});
   const SC=["#ffd451","#ff8fbf","#6fd8ff","#9af27f","#ff9f5c","#fff6e0"].map(lin),list=[],r2=rand(41);
   for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(L.t[y*L.W+x]===A.TS&&!L.t[(y+1)*L.W+x]){
     if(r2()<.34){const n=1+(r2()*2|0);for(let k=0;k<n;k++){const s=.8+r2()*.7;list.push({x:x+.16+r2()*.68,y:y+1.06+.2*s,z:-.6+r2()*.1,s,a:(r2()-.5)*.5,t:(r2()-.5)*.45,c:SC[(r2()*6)|0],tx:x,ty:y,tv:A.TS})}}
   }
   if(list.length)field(starGeo(.2),stM,list,{r:1,recv:false}).forEach(m=>S.capChunks.push(m));}
  /* 벽돌: 하늘빛 모눈/크레용 종이 블록 */
  const brick=brickMat();
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 움직이는 발판: 알록달록 크레용 쉐브론 발판 */
  const mv=moverMat(),tr=A.std({color:16777215,roughness:.9,envMapIntensity:.12});tr.color.copy(lin("#8a5a3a"));
  (L.movers||[]).forEach(m=>{if(!m.mesh)return;m.mesh.material=mv;m.mesh.children.forEach(c=>{if(c.isMesh)c.material=tr})});
  /* 끝 문: 예전 크레용 포털 종이와 돌문(돌기둥·문틀·문판·옛 빛망울)을 숨기고 톱니바퀴·태엽 열쇠·별 전구 문으로 */
  {const mossy=A.stone(true).map;
   W3.group.traverse(o=>{if(!o)return;
     if(o.isSprite){if(Math.abs((o.position?o.position.x:0)-L.exitX)<2.2)o.visible=false;return}
     if(!o.isMesh||!o.material||o.isInstancedMesh)return;const m=o.material;
     if((m.userData&&m.userData.k58==="cportal")||m===M.chim||(m.isMeshBasicMaterial&&o.geometry&&o.geometry.type==="PlaneGeometry"&&Math.abs((o.position?o.position.x:0)-L.exitX)<2.2&&o.position.z<-.5)||(m.map&&m.map===mossy))o.visible=false;});}
  {let ty=2;try{ty=L.topAt?L.topAt(Math.floor(L.exitX)):2}catch(e){}const x=L.exitX,gm=S.gearM||(S.gearM=new T.MeshLambertMaterial({vertexColors:true}));
   const big=new T.Mesh(gearGeo(14,1.02,.3,"#ffd24a","#e8a83a","#ff8f7a"),gm);big.position.set(x,ty+1.6,-.98);big.name="skylook34";W3.group.add(big);
   const gl=new T.Mesh(gearGeo(9,.52,.26,"#6fc8ff","#3f95ca","#fff1b0"),gm);gl.position.set(x-1.28,ty+.86,-.94);gl.name="skylook34";W3.group.add(gl);
   const gr=new T.Mesh(gearGeo(9,.55,.26,"#ff8f7a","#d95f4a","#fff1b0"),gm);gr.position.set(x+1.3,ty+1.02,-.94);gr.name="skylook34";W3.group.add(gr);
   S.exitGears=[{m:big,sp:.35},{m:gl,sp:-.55},{m:gr,sp:.5}];
   const sg=starGeo(1.0);
   const mk=(sx,sy,sc,col,rz,z)=>{const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin(col),emissiveIntensity:.6});mt.color.copy(lin(col));
     const m=new T.Mesh(sg,mt);m.position.set(sx,sy,z||-.78);m.scale.setScalar(sc);m.rotation.z=rz;m.name="skylook34";W3.group.add(m);return m};
   S.exit=[mk(x,ty+1.6,1,"#fff0a8",0,-.8),mk(x-1.55,ty+1.05,.6,"#ff9ec4",-.35,-.84),mk(x+1.58,ty+1.06,.55,"#7fe3ff",.3,-.84),mk(x+.55,ty+3.0,.42,"#fff6e0",.2,-.86)];
   const key=new T.Mesh(keyGeo(),gm);key.position.set(x,ty+2.62,-.9);key.scale.setScalar(.8);key.name="skylook34";W3.group.add(key);S.exitKey=key;
   const dg=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#fff0b0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));dg.scale.set(5.2,5.2,1);dg.position.set(x,ty+1.7,-1.05);dg.material.opacity=.5;dg.name="skylook34";W3.group.add(dg);}
  /* 빛과 안개: 밝고 발랄한 낮 */
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#eef7ff");A.scene.fog.color.copy(lin("#eef7ff"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#fff3da"));LT.moon.intensity=1.30;LT.hemi.color.copy(lin("#d9ecff"));LT.hemi.groundColor.copy(lin("#ffe4c4"));LT.hemi.intensity=.5;LT.amb.color.copy(lin("#e4d6f4"));LT.amb.intensity=.17;
  LT.key.color.copy(lin("#fff4dc"));LT.key.intensity=.26;LT.rim.color.copy(lin("#ffd8e8"));LT.rim.intensity=.6;A.renderer.toneMappingExposure=.96}
/* 깨진 블록 위 덮개·별싹: 타일이 원래 값에서 바뀌면(파괴·소멸) 그 칸 인스턴스를 0 크기로 숨긴다 (#428) */
const capZero=new T.Matrix4().makeScale(0,0,0);
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 톱니바퀴·태엽·바람개비·별 전구를 움직이며 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x;S.t+=1/60;const t=S.t;
  S.layers.forEach((l,i)=>{if(l.m===S.sky)return;const base=l.x+cx*l.f;l.m.position.x=l.dr?base+Math.sin(t*.07*l.dr+l.x*.05)*2.6:base;if(l.y0!==undefined)l.m.position.y=l.y0+Math.sin(t*.45*l.dr+l.x*.3)*.2});
  S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  for(const g of S.gears)g.m.rotation.z=g.ph+t*g.sp;
  for(const k of S.keys)k.m.rotation.y=k.ph+t*k.sp;
  for(const e of S.exitGears)e.m.rotation.z=t*e.sp;
  if(S.exitKey)S.exitKey.rotation.y=t*.8;
  if(S.exit)S.exit.forEach((m,i)=>{m.rotation.z=(i===0?0:i===1?-.35:i===2?.3:.2)+Math.sin(t*.7+i*1.3)*.14});
  if(S.bulbM){const d=S._bd||(S._bd=new T.Object3D);S.bulbData.forEach((q,i)=>{d.position.set(q.x,q.y+Math.sin(t*q.sp+q.ph)*.09,q.z);d.rotation.set(0,Math.sin(t*.5+q.ph)*.4,q.rz+Math.sin(t*q.sp+q.ph)*.28);d.scale.setScalar(q.s);d.updateMatrix();S.bulbM.setMatrixAt(i,d.matrix)});S.bulbM.instanceMatrix.needsUpdate=true}
  if(S.pinM){const d=S._pd||(S._pd=new T.Object3D);S.pinData.forEach((q,i)=>{d.position.set(q.x,q.y,q.z);d.rotation.set(0,0,q.ph+t*q.sp);d.scale.setScalar(q.s);d.updateMatrix();S.pinM.setMatrixAt(i,d.matrix)});S.pinM.instanceMatrix.needsUpdate=true}
  if(S.spark){S.spark.position.x=cx;S.sparkM.uniforms.uT.value=t}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+95;hero()}
const GRADE={tint:[1.03,1.02,1.0],sat:1.18,con:1.05,vig:.11,bl:.15,th:1.0,lift:[.004,.004,.008]};

/* ---------- 표정과 옷 (1-1·2-1·3-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w34f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w34-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w34-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w34-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk34!==1){u.lk34=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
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
  const W34=make(A);
  const is34=d=>!!d&&d.id==="3-4";
  return {
    on:d=>is34(d)?W34.on(d):m1.on(d),
    world:d=>{if(is34(d))W34.world(d);else m1.world(d)},
    after:d=>{if(is34(d)){try{m1.after(d)}catch(e){}W34.after(d)}else{W34.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W34.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W34.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W34.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W34.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W34.mood(k)},
    state:()=>W34.state()||(m1.state?m1.state():null)};
};
})();
