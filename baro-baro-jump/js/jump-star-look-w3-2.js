/* 3-2 '크레용 호수' 새 그림체 (?look=star 일 때만)
   - js/jump-star-look.js · jump-star-look-w2.js 가 만든 window.JUMPLOOK 을 감싸, 3-2 에서만 이 모듈이 그린다.
   - 주소에 ?look=star 가 없으면 아무것도 감싸지 않는다 → 게임 화면은 지금과 100% 같다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 크레용 호수(crayon2) 테마를 3-1 과 한 가족인 '크레용·파스텔 종이공예 호수 세상'으로 다시 그린다:
     반짝이는 파스텔 하늘색·민트색 종이 물결 호수, 종이배·종이 오리·연꽃잎·갈대, 부드러운 크레용 언덕,
     크레용·색연필 소품, 포근한 파스텔 하늘·종이 구름·크레용 해.
   - 금지: 웃는 큰 큐브형 오브젝트·V자 막대기형 나무·테마에 어긋나는 버섯 등 소품은 넣지 않았다.
   - #428 의 capSync(타일이 파괴·소멸하면 그 칸 덮개 인스턴스를 0 크기로 숨김)를 이 모듈에도 넣었다.
   - 파일을 따로 둔 까닭: jump-star-look.js 는 1-1·1-2 가 함께 고치는 파일이라 충돌을 줄이려고 3-2 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=false;try{ON=new URLSearchParams(location.search).get("look")==="star"}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="3-2";
/* 해: 왼쪽 앞 낮은 자리. 밝고 따뜻한 낮 해 */
const SUN=[-12,8.4,5.2];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#6fc4ff",skyMid:"#c4edff",skyLow:"#fff3d6",glow:"#fff6c8",haze:"#e2f0ee",hazeCool:"#d2eaff",lit:"#fffbf2",shade:"#a9b8e8"};
let S=null,blob0=null;
const texs={};

/* ---------- 모양 만들기 (3-1·1-1 새 그림체와 같은 합치기·칠하기) ---------- */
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

/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook32";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});return out}

/* ---------- 먼 풍경 셰이더: 해 쪽 면/그늘 면 + 종이 결·크레용 붓결 + 아래쪽 안개 ---------- */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;varying vec3 vW;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;varying vec3 vW;
float h31(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
float tooth=h31(floor(vW.xy*vec2(15.0,11.0)));float hatch=sin(vW.x*1.6+vW.y*2.7+sin(vW.y*.45)*2.2);
c*=0.965+0.055*tooth+0.032*hatch;
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.75);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 그림(캔버스) 텍스처: 종이 구름·크레용 해·꽃잎·빛망울 ---------- */
function cloudTex(){if(texs.cloud)return texs.cloud;const c=document.createElement("canvas");c.width=512;c.height=320;const g=c.getContext("2d"),R=rand(451);g.clearRect(0,0,512,320);
  const lobes=[[.24,.66,.17],[.39,.5,.2],[.55,.44,.22],[.71,.55,.19],[.85,.66,.13],[.5,.68,.24],[.63,.62,.2]];
  const blob=(pad,fill)=>{g.fillStyle=fill;g.beginPath();lobes.forEach(([x,y,r])=>{g.moveTo(x*512+(r+pad)*512,y*320);g.arc(x*512,y*320,(r+pad)*512,0,6.2832)});g.fill()};
  blob(.022,"#9dbbe4");
  blob(0,"#ffffff");
  g.save();g.globalCompositeOperation="source-atop";const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.5,"rgba(255,255,255,0)");gr.addColorStop(1,"rgba(160,200,255,.62)");g.fillStyle=gr;g.fillRect(0,0,512,320);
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
function petalTex(){if(texs.petal)return texs.petal;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.clearRect(0,0,64,64);g.translate(32,32);g.rotate(.5);
  g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(21,-14,21,10,0,24);g.bezierCurveTo(-21,10,-21,-14,0,-26);g.closePath();
  const gr=g.createLinearGradient(0,-26,0,24);gr.addColorStop(0,"rgba(255,255,255,.98)");gr.addColorStop(1,"rgba(255,255,255,.7)");g.fillStyle=gr;g.fill();
  g.strokeStyle="rgba(255,255,255,.85)";g.lineWidth=2;g.beginPath();g.moveTo(0,-17);g.lineTo(0,15);g.stroke();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.petal=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,245,200,.7)");q.addColorStop(1,"rgba(255,220,140,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}

/* ---------- 재질 ---------- */
/* 모눈종이 블록 셰이더: 파스텔 민트·하늘·크림빛 종이 블록에 크레용 빗금·종이 결·손으로 그린 테두리 */
function blockMat(o){const m=A.std({color:16777215,roughness:.96,envMapIntensity:.12,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uL={value:o.line};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uL;
float h31(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n31(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h31(i),h31(i+vec2(1.0,0.0)),f.x),mix(h31(i+vec2(0.0,1.0)),h31(i+vec2(1.0,1.0)),f.x),f.y);}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=floor(q);vec2 f=fract(q);
vec3 base=mix(uA,uB,h31(id+1.3));base=mix(base,uC,step(0.74,h31(id+7.7))*0.6);base*=0.92+0.14*h31(id+13.1);
float ang=h31(id+21.0)*.9-.45;vec2 dq=vec2(cos(ang)*q.x-sin(ang)*q.y,sin(ang)*q.x+cos(ang)*q.y);
float st=sin(dq.y*44.0+h31(vec2(id.x,floor(dq.y*7.0)))*6.28)*smoothstep(.25,.55,n31(q*11.0+3.0));
base*=1.0+0.085*st;
base*=0.965+0.07*h31(floor(q*130.0));
vec2 e=vec2(.5)-abs(f-0.5);float ed=min(e.x,e.y);float wob=(n31(q*23.0)-.5)*.02;
float ln=1.0-smoothstep(.03,.06+wob,ed);base=mix(base,uL,ln*.82);
float rim=smoothstep(.16,.085,ed)*(1.0-ln);base=mix(base,vec3(1.0),rim*.3);
diffuseColor.rgb*=base;}`)};m.customProgramCacheKey=()=>"lookcrayon32";return m}
/* 벽돌: 하늘빛 크레용 종이 벽돌 (캔버스 그림) */
function brickMat(){if(texs.bm)return texs.bm;const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=rand(73);
  g.fillStyle="#bfe6f7";g.fillRect(0,0,128,64);
  g.fillStyle="#8fd4f0";g.fillRect(7,7,114,50);
  for(let i=0;i<46;i++){g.strokeStyle=i%2?"rgba(232,248,255,.55)":"rgba(70,130,170,.32)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*18,y-6-R()*7);g.stroke()}
  g.fillStyle="rgba(255,255,255,.2)";for(let i=0;i<26;i++)g.fillRect(R()*128,R()*64,2+R()*3,1+R()*2);
  g.strokeStyle="#3f7da6";g.lineWidth=5;g.lineJoin="round";g.beginPath();
  for(let x=6;x<=122;x+=8)g.lineTo(x,6+(x%16?R()*2.2:1));for(let y=8;y<=58;y+=8)g.lineTo(122-(y%16?R()*2:1),y);
  for(let x=120;x>=6;x-=8)g.lineTo(x,58+(x%16?R()*2:0));for(let y=56;y>=8;y-=8)g.lineTo(6-(y%16?R()*1.5:0),y);g.closePath();g.stroke();
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.9,envMapIntensity:.16});texs.bm=m;return m}
/* 움직이는 발판: 파스텔 종이 물결 무늬 발판 */
function moverMat(){if(texs.mm)return texs.mm;const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d"),R=rand(97);
  const cols=["#9fe0ff","#a8f0dc","#ffe38a","#ffc2da","#c9b8fa","#b8ecff"];g.fillStyle="#f4fdff";g.fillRect(0,0,256,64);
  g.save();g.beginPath();g.rect(4,4,248,56);g.clip();for(let i=0;i<18;i++){g.fillStyle=cols[i%6];g.beginPath();g.moveTo(i*16-10,0);g.lineTo(i*16+18,0);g.lineTo(i*16-10,64);g.lineTo(i*16-38,64);g.closePath();g.fill()}
  g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=3;for(let r=0;r<4;r++){g.beginPath();for(let x=4;x<=252;x+=6)g.lineTo(x,10+r*15+Math.sin(x*.12+r)*3.5);g.stroke()}
  g.restore();
  g.strokeStyle="#3f7da6";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
  for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff");
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.85,envMapIntensity:.2});texs.mm=m;return m}
/* 지워지는(떨어지는) 발판: 분홍 파스텔 종이 조각 (모서리 물결·크레용 빗금) */
function eraserMat(){if(texs.em)return texs.em;const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=rand(131);
  g.fillStyle="#fff6fb";g.fillRect(0,0,128,64);
  g.fillStyle="#ffc7e0";g.fillRect(6,6,116,52);
  g.save();g.beginPath();g.rect(6,6,116,52);g.clip();for(let i=0;i<30;i++){g.strokeStyle=i%2?"rgba(255,255,255,.6)":"rgba(210,110,160,.3)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+16+R()*16,y-7-R()*6);g.stroke()}
  g.fillStyle="rgba(255,255,255,.55)";for(let i=0;i<5;i++)g.beginPath(),g.arc(22+i*22,32,5,0,7),g.fill();g.restore();
  g.strokeStyle="#c65a94";g.lineWidth=5;g.lineJoin="round";g.setLineDash([9,7]);g.strokeRect(6,6,116,52);g.setLineDash([]);
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.9,envMapIntensity:.14});texs.em=m;return m}
function starC(g,x,y,r,fill){g.beginPath();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*rr,y-Math.sin(a)*rr)}g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle="rgba(110,150,190,.8)";g.lineWidth=2;g.stroke()}

/* ---------- 물 셰이더: 반짝이는 파스텔 하늘색·민트색 종이 물결 ---------- */
function waterMat(o){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uDeep:{value:lin(o.deep)},uMid:{value:lin(o.mid)},uLight:{value:lin(o.light)},uLine:{value:lin(o.line)},uZ0:{value:o.z0},uZ1:{value:o.z1},uA:{value:o.a===undefined?.84:o.a}},
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT,uZ0,uZ1,uA;uniform vec3 uDeep,uMid,uLight,uLine;varying vec3 vW;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float zt=clamp((vW.z-uZ0)/(uZ1-uZ0),0.0,1.0);
vec3 c=mix(uMid,uDeep,zt*0.55);c=mix(c,uLight,(1.0-zt)*0.5);
float t=uT;float w1=sin(vW.x*0.92+sin(vW.z*.6+t*.4)*1.2+t*.7+vW.z*1.1);
float crest=smoothstep(0.88,0.985,w1*.5+.5);
float w2=sin(vW.x*0.5-t*.55+vW.z*2.2+1.7);
float crest2=smoothstep(0.93,0.995,w2*.5+.5)*0.7;
c=mix(c,uLine,crest*.55+crest2*.4);
vec2 g=floor(vW.xz*vec2(3.2,2.2));float h=h21(g);
float tw=pow(max(0.0,sin(t*1.6+h*40.0)),12.0)*step(0.62,h)*step(0.55,h21(g+3.7));
c+=vec3(1.0,0.98,0.86)*tw*.8;
float tooth=h21(floor(vW.xz*vec2(22.0,14.0)));
c*=0.97+0.055*tooth;c*=0.98+0.03*sin(vW.x*1.3+vW.z*2.1+t*.05);
gl_FragColor=vec4(c,uA);
#include <encodings_fragment>
}`});m.fog=false;return m}
/* 종이 물결 띠: 앞가장자리에 겹겹이 오려 붙인 물결 (꼭대기가 찰랑인다) */
function waveMat(colTop,colBot,ph,sp){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uA:{value:lin(colTop)},uB:{value:lin(colBot)},uPh:{value:ph},uSp:{value:sp}},
  vertexShader:`uniform float uT,uPh,uSp;varying vec2 vUv;varying vec2 vW;void main(){vUv=uv;vec3 p=position;p.y+=sin(uv.x*14.0+uT*uSp+uPh)*0.035*uv.y;vec4 w=modelMatrix*vec4(p,1.0);vW=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT,uPh,uSp;uniform vec3 uA,uB;varying vec2 vUv;varying vec2 vW;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float crest=0.55+0.22*sin(vUv.x*13.0+uT*uSp+uPh)+0.10*sin(vUv.x*29.0-uT*uSp*.7+uPh*2.0);
if(vUv.y>crest)discard;
float k=clamp(vUv.y/crest,0.0,1.0);
vec3 c=mix(uB,uA,smoothstep(0.0,0.85,k));
float edge=smoothstep(0.82,1.0,k);c=mix(c,vec3(1.0),edge*0.55);
c*=0.97+0.05*h21(floor(vW*vec2(18.0,10.0)));
gl_FragColor=vec4(c,0.96);
#include <encodings_fragment>
}`});m.fog=false;return m}

/* ---------- 모양 도우미: 덮개·종이별·크레용·색연필·꽃·덤불·종이배·종이 오리·연꽃·갈대 ---------- */
const CAPG={top:"#93e6d3",back:"#64c9b8",lip:"#cdfaf0",low:"#48a899"};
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
/* 색연필 꽃: 초록 줄기·잎 + 둥근 꽃잎 여섯 장 (꽃잎은 인스턴스 색으로 알록달록) */
function flowerStemGeo(){const ps=[];
  ps.push(paint(new T.CylinderGeometry(.055,.085,1.5,5,1).translate(0,.75,0),"#63b06a","#8fd48a",0,1.5));
  [[.22,.52,.28],[-.24,.78,-.22]].forEach(([x,y,rz])=>{const g=new T.SphereGeometry(.2,6,4);g.scale(1.5,.62,.4);g.rotateZ(rz);g.translate(x,y,0);ps.push(paint(g,"#59a862","#9adc9a",y-.2,y+.2))});
  return merge(ps)}
function flowerBloomGeo(){const ps=[];
  for(let i=0;i<6;i++){const a=i/6*6.2832,r=.3;const g=new T.SphereGeometry(.2,7,5);g.scale(1.22,.78,.5);g.rotateZ(a);g.translate(Math.cos(a)*r,1.62+Math.sin(a)*r,0);ps.push(paint(g,"#f0f0f0","#ffffff",1.3,1.95))}
  const c=new T.SphereGeometry(.16,7,5);c.scale(1,1,.75);c.translate(0,1.62,.1);ps.push(paint(c,"#ffffff","#ffffff",1.4,1.8));
  return merge(ps)}
function bushGeo(){return merge([ball(.55,0,.34,0,1,.82),ball(.42,.5,.27,.1,0,.82),ball(.4,-.48,.25,.06,0,.82),ball(.33,.08,.62,-.08,0,.8)].map(g=>paint(g,"#7ccfa8","#c9f5dc",0,.95)))}
/* 갈대: 가느다란 줄기 + 부들 이삭 + 잎 두 장 */
function reedGeo(){const ps=[];
  ps.push(paint(new T.CylinderGeometry(.022,.032,1.05,4,1).translate(0,.525,0),"#5aab86","#8fd8b0",0,1.05));
  const hd=new T.CylinderGeometry(.055,.05,.27,6,1);hd.translate(0,1.12,0);ps.push(paint(hd,"#9a6a3c","#c48e56",.985,1.255));
  [[.13,.52,.22],[-.11,.74,-.2]].forEach(([x,y,rz])=>{const g=new T.ConeGeometry(.045,.62,4,1);g.scale(1,1,.4);g.rotateZ(rz);g.translate(x,y,0);ps.push(paint(g,"#5fb389","#a8e6c0",y-.31,y+.31))});
  return merge(ps)}
/* 연꽃: 둥근 꽃잎 일곱 장 + 노란 꽃술 (물 위에 납작하게) */
function lotusGeo(){const ps=[];
  for(let i=0;i<7;i++){const a=i/7*6.2832;const g=new T.SphereGeometry(.16,6,4);g.scale(1.25,.5,.62);g.rotateY(a);g.translate(Math.cos(a)*.2,.04+(i%2?.012:0),Math.sin(a)*.2);ps.push(paint(g,"#ff7fb2","#ffe6f0",-.06,.14))}
  const c=new T.SphereGeometry(.075,6,4);c.scale(1,.62,1);c.translate(0,.075,0);ps.push(paint(c,"#ffd451","#fff3b0",0,.13));
  return merge(ps)}
/* 연잎: 물 위 둥근 민트 잎 */
function padGeo(r){return paint(new T.CylinderGeometry(r,r,.02,10,1).translate(0,.01,0),"#5fbf8f","#a8e6ad",0,.02)}
/* 종이배: 접은 배 모양(사각 돛 + 사다리꼴 배) — 면마다 파스텔 종이 색 */
function boatGeo(ci){const C=[["#fffdf8","#ff9ec4","#ffd0e0"],["#fffaf0","#ffd451","#ffe9a0"],["#f2fbff","#8fd8ff","#c8ecff"]][ci%3];
  const pos=[],col=[];const tri=(a,b,c,cl)=>{pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++)col.push(cl.r,cl.g,cl.b)};
  const main=lin(C[0]),acc=lin(C[1]),acc2=lin(C[2]);
  tri([-.04,.06,-.02],[.02,.62,-.02],[.36,.06,-.02],acc2);
  tri([-.04,.06,-.02],[.02,.62,-.02],[-.34,.06,-.02],acc);
  tri([-.68,.04,.03],[.68,.04,.03],[.36,-.26,.03],main);
  tri([-.68,.04,.03],[.36,-.26,.03],[-.36,-.26,.03],main);
  tri([-.68,.04,.1],[.68,.04,.1],[.36,-.26,.1],main);
  tri([-.68,.04,.1],[.36,-.26,.1],[-.36,-.26,.1],main);
  tri([-.68,.04,.03],[.68,.04,.03],[.68,.04,.1],main);tri([-.68,.04,.03],[.68,.04,.1],[-.68,.04,.1],main);
  tri([.36,-.26,.03],[.68,.04,.03],[.68,.04,.1],main);tri([.36,-.26,.03],[.68,.04,.1],[.36,-.26,.1],main);
  tri([-.36,-.26,.03],[-.68,.04,.03],[-.68,.04,.1],main);tri([-.36,-.26,.03],[-.68,.04,.1],[-.36,-.26,.1],main);
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
/* 종이 오리: 통통한 흰 종이 몸통 + 동그란 머리 + 주황 부리 + 작은 날개 */
function duckGeo(wing){const ps=[];
  let g=new T.SphereGeometry(.24,8,6);g.scale(1.25,.8,.9);g.translate(0,.16,0);ps.push(paint(g,"#eff8ff","#ffffff",0,.4));
  g=new T.SphereGeometry(.14,7,5);g.translate(.24,.42,0);ps.push(paint(g,"#e8f3fb","#ffffff",.28,.56));
  g=new T.ConeGeometry(.06,.15,5,1);g.rotateZ(-Math.PI/2);g.translate(.42,.41,0);ps.push(paint(g,"#ff9a4a","#ffc27a",.33,.48));
  g=new T.SphereGeometry(.14,6,4);g.scale(1.3,.55,.5);g.rotateZ(-.3);g.translate(-.06,.2,.13);ps.push(paint(g,wing,wing,.05,.3));
  g=new T.SphereGeometry(.024,5,4);g.translate(.33,.47,.105);ps.push(paint(g,"#2b2b3a","#2b2b3a",.44,.5));
  return merge(ps)}

/* ---------- 뒤 풍경: 파스텔 하늘, 호수 너머 알록달록 둥근 언덕, 종이 구름·크레용 해 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(3202);S={group:W3.group,layers:[],t:0,hero:null,waters:[],boats:[],ducks:[]};
  W3.far.visible=false;
  const add=(m,f)=>{m.name="skylook32";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);const l={m,f,x:m.position.x};S.layers.push(l);return l};
  /* 하늘: 위는 부드러운 하늘색, 지평선은 크림빛. 해 쪽에 따뜻한 번짐 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},s:{value:new T.Vector3(-.22,.20,-.95).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(0.0,0.16,y));k=mix(k,a,smoothstep(0.12,0.46,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,4.0)*0.5);k+=g*(pow(q,8.0)*0.16+pow(q,60.0)*0.2+smoothstep(0.9990,0.9995,q)*0.8);
float st=sin(d.x*90.0+d.y*47.0)*0.5+0.5;k*=0.992+0.016*st;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;S.sky=add(sky,1).m;S.skyL=S.layers.length-1;
  const far=farMat(),low=A.GQ&&A.GQ.level==="low";
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,24,9,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const dots=(o,x,hh,ww,z,hz,mist,nd,pd)=>{for(let t=0;t<nd;t++){const u=(R()-.5)*1.15,cy=Math.sqrt(Math.max(0,1-u*u)),py=hh*cy*.84-1,pz=z+ww*.52*cy,s=.3+R()*.28;
      const dp=pd[(R()*pd.length)|0];o.push(farTag(paint(ball(s,x+u*ww,py,pz,0,.9),dp[0],dp[1],py-s,py+s),hz*.9,mist*.9,py+s))}};
  const DP=[["#ffffff","#ffffff"],["#ffe27a","#fff6c4"],["#ffb7d2","#ffe0ec"],["#bfe4ff","#eaf6ff"],["#ffd0a8","#ffead8"]];
  /* 1) 호수 너머 먼 라벤더 언덕 */
  {const o=[];for(let i=0;i<7;i++){const x=-16+i*9.4+R()*2,k=.78+R()*.4,hh=11.5*k,ww=12.5*k;o.push(dome(x,-1,-66,ww,hh,"#b9a6ec","#efe1ff",.26,.9,hh*.95));if(!low)dots(o,x,hh,ww,-66,.27,.9,2,DP)}
   add(new T.Mesh(merge(o,FK),far),.94);}
  /* 2) 가운데 민트·아쿠아 언덕 */
  {const o=[];for(let i=0;i<9;i++){const x=-15+i*9.2+R()*2,k=.78+R()*.4,hh=7.6*k,ww=10.5*k;o.push(dome(x,-1,-54,ww,hh,"#7fd0b6","#cdf4dd",.2,.82,hh*.95));dots(o,x,hh,ww,-54,.2,.86,low?2:3,DP)}
   add(new T.Mesh(merge(o,FK),far),.80);}
  /* 3) 호수 건너 앞쪽 알록달록 파스텔 언덕 */
  {const o=[],P3=[["#8fdc94","#cff5c0"],["#ffbf9c","#ffe4cc"],["#ffe08c","#fff5c8"],["#ffb8d0","#ffe0eb"],["#b9a6ec","#e6d8ff"],["#8fdc94","#cff5c0"],["#9ad2ff","#ddf0ff"]];
   for(let i=0;i<15;i++){const x=-15+i*8.8+R()*3,k=.78+R()*.4,hh=5.6*k,ww=8.8*k,col=P3[(i*3+((R()*3)|0))%P3.length];
     o.push(dome(x,-1,-44,ww,hh,col[0],col[1],.16,.7,hh*.95));dots(o,x,hh,ww,-44,.15,.8,low?2:3,DP)}
   add(new T.Mesh(merge(o,FK),far),.66);}
  /* 종이 구름: 종이를 오려 붙인 듯한 뭉게구름 (살살 흔들린다) */
  {const cm=new T.MeshBasicMaterial({map:cloudTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false,opacity:.97});
   [[-10,20.5,-56,11,.92,1.6],[1.5,17.6,-55,9.5,.92,1.1],[9.5,14.6,-57,14,.92,1.9],[17,17.2,-54,10.5,.92,1.3],[24.5,14.4,-56,12,.92,1.6],[31.5,17.4,-55,9.5,.92,1.2]].forEach(([x,y,z,w,f,dr])=>{const m=new T.Mesh(new T.PlaneGeometry(w,w*320/512),cm);m.position.set(x,y,z);m.renderOrder=-20;const l=add(m,f);l.dr=dr;l.y0=y})}
  /* 크레용 해: 손으로 그린 동그란 해와 뾰족한 햇살 (화면 왼쪽 위에 고정) */
  {const m=new T.Mesh(new T.PlaneGeometry(8.4,8.4),new T.MeshBasicMaterial({map:sunTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.position.set(-6.9,15.0,-58);m.renderOrder=-30;add(m,1)}

  /* 호수 너머 물: 넓은 파스텔 종이 물결 호수 (z -6.5 ~ -36.5, y 0.16) */
  {const wm=new T.Mesh(new T.PlaneGeometry(L.W+180,30),waterMat({deep:"#a5e6ef",mid:"#c9f5f8",light:"#e8fcff",line:"#ffffff",z0:-6.5,z1:-36.5,a:1}));
   wm.rotation.x=-Math.PI/2;wm.position.set(L.W/2,0.16,-21.5);wm.renderOrder=1;wm.name="skylook32";W3.group.add(wm);S.waters.push(wm.material);S.lake=wm;}
  /* 호수 위 먼 종이배 몇 척 */
  {const parts=[],R2=rand(907);for(let i=0;i<7;i++){const x=4+i*27+R2()*10,z=-13-R2()*17,s=1.0+R2()*.9,g=boatGeo(i);g.scale(s,s,s);g.rotateY((R2()-.5)*.5);g.translate(x,0.2,z);parts.push(g)}
   const m=new T.Mesh(merge(parts),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff6e6"),emissiveIntensity:.14}));m.name="skylook32";m.frustumCulled=false;W3.group.add(m);}

  /* 둑(모래·민트 들판): 발판 바로 뒤에서 호수로 부드럽게 내려간다 */
  const x0=-46,x1=L.W+46;
  const gy=S.gy=(x,z)=>{const d=-z,base=1.58-.05*smooth(1,4,d),drop=smooth(4.2,6.8,d)*1.43,roll=(.10*smooth(1,4,d))*(Math.sin(x*.21+1)*.6+Math.sin(x*.47+z*.31)*.4);return base-drop+roll};
  {const NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.4,-5.4,-6.2,-7.0,-8.0],pos=[],col=[],ix=[],g1=lin("#7fd6ae"),g2=lin("#c4f2c8"),g3=lin("#ffe58a"),g4=lin("#a8dcff"),c=new T.Color;
   for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
     const n=.5+.28*Math.sin(x*.42+z*.7)+.22*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.4*smooth(.62,1,.5+.5*Math.sin(x*.09+z*.12+1)));
     const fp=.5+.5*Math.sin(x*.21+z*.37+3);c.lerp(g4,.30*smooth(.78,1,fp));col.push(c.r,c.g,c.b)}
   for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
   const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
   S.leaf=new T.MeshLambertMaterial({vertexColors:true});S.rough=new T.MeshLambertMaterial({vertexColors:true});
   const meadow=new T.Mesh(mg,S.leaf);meadow.receiveShadow=true;meadow.name="skylook32";W3.group.add(meadow);S.meadow=meadow;
   /* 둑 앞 절벽: 아래로 갈수록 물빛 남보라로 깊어지게 */
   const sk=new T.PlaneGeometry(x1-x0,10,1,4),sp=sk.attributes.position,sc=[],s1=lin("#8fb6cc"),s2=lin("#5f5a9a");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+5)/10,4));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
   const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-5,-1.02);skirt.name="skylook32";W3.group.add(skirt);}

  /* 둑 위 소품: 파스텔 덤불 · 색연필 꽃 (버섯·막대기 나무 없음) */
  const bush=[];for(let x=-10;x<L.W+12;x+=(low?3.2:2.2)+R()*2.4){const z=-1.6-R()*2.8;bush.push({x,y:gy(x,z)-.05,z,s:.5+R()*.5,a:R()*6.3,k:.88+R()*.22})}
  field(bushGeo(),S.leaf,bush,{r:2,recv:false});
  {const stems=[],blooms=[],FC=[lin("#ff8f8f"),lin("#ff9ec4"),lin("#ffd451"),lin("#7ec8f2"),lin("#b79cf0"),lin("#ffa25c"),lin("#fff6e0")];
   for(let x=2;x<L.W+8;x+=3.0+R()*3.4){const z=-2.6-R()*2.6,s=.72+R()*.8,it={x,y:gy(x,z)-.06,z,s,a:R()*1.2,t:(R()-.5)*.24,k:.92+R()*.14};stems.push(it);blooms.push(Object.assign({},it,{c:FC[(R()*7)|0]}))}
   field(flowerStemGeo(),S.leaf,stems,{r:2,recv:false});
   const pm=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#fff2dc"),emissiveIntensity:.22});
   field(flowerBloomGeo(),pm,blooms,{r:2,recv:false});}
  /* 호수 건너 먼 기슭에 꽂힌 커다란 크레용·색연필 15자루 (3-1 의 들판 소품과 같은 자리) */
  {const parts=[],NC=15;
   for(let i=0;i<NC;i++){const x=1+i*13.8+((i*7)%5)*.9,z=-39.2-(i%3)*1.2,kind=i%2?"pencil":"crayon",g=waxGeo(kind,i),s=kind==="crayon"?1.95+((i*3)%3)*.2:2.1+((i*2)%3)*.18;
     g.scale(s,s,s);g.rotateZ((i%2?1:-1)*(.1+((i*7)%4)*.035));g.rotateY((i*1.7)%3.1);g.translate(x,0.1,z);parts.push(g)}
   const cm=new T.Mesh(merge(parts),S.rough);cm.name="skylook32";cm.frustumCulled=false;cm.receiveShadow=false;W3.group.add(cm);}
  /* 둑 가장자리 갈대 군락 (호숫가) */
  {const rd=rand(661),list=[];
   for(let x=0;x<L.W;x+=3.4+rd()*3.6){const z=-5.1-rd()*1.3,n=2+((rd()*3)|0);for(let k=0;k<n;k++){list.push({x:x+rd()*1.1,y:gy(x,z)-.05,z:z-rd()*.5,s:.85+rd()*.55,a:rd()*6.3,t:(rd()-.5)*.16,k:.9+rd()*.2})}}
   field(reedGeo(),S.leaf,list,{r:1.5,recv:false});}
  /* 하늘에 둥둥 떠다니는 종이별 (인스턴스 하나로 한 번에) */
  {const N=low?26:40,sg=starGeo(1),sm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0c8"),emissiveIntensity:.3});
   S.starM=new T.InstancedMesh(sg,sm,N);S.starM.name="skylook32";S.starM.frustumCulled=false;
   const SC=[lin("#ffd95e"),lin("#ffb0d0"),lin("#9fd8ff"),lin("#b0f0c0"),lin("#ffc48f"),lin("#fff6e0"),lin("#c9b3f5")];
   S.starData=[];const sr=rand(771);
   for(let i=0;i<N;i++){const x=-6+(i+.5)*((L.W+12)/N)+sr()*2.4,y=7.4+sr()*6.2,z=-15-sr()*10,s=.5+sr()*.68;
     S.starData.push({x,y,z,s,ph:sr()*6.3,sp:.35+sr()*.5,rz:(sr()-.5)*.5});S.starM.setColorAt(i,SC[i%7])}
   if(S.starM.instanceColor)S.starM.instanceColor.needsUpdate=true;W3.group.add(S.starM);}
  /* 알록달록 꽃잎: 카메라를 따라오며 천천히 흩날린다 (한 번에 그리는 점 셰이더) */
  {const N=low?60:120,p=new Float32Array(N*3),sd=new Float32Array(N),co=new Float32Array(N*3),pr=rand(811),PC=["#ffb3c7","#ffd85e","#ff9f9a","#9fd8ff","#c4a8f5","#fff6e0","#b8f0c4"].map(lin);
   for(let i=0;i<N;i++){p[i*3]=-11+pr()*22;p[i*3+1]=pr()*10;p[i*3+2]=-1.4-pr()*4.8;sd[i]=pr();const c=PC[(pr()*7)|0];co[i*3]=c.r;co[i*3+1]=c.g;co[i*3+2]=c.b}
   const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));pg.setAttribute("aColor",new T.BufferAttribute(co,3));
   const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uTex:{value:petalTex()}},
    vertexShader:`attribute float aSeed;attribute vec3 aColor;uniform float uT;varying vec3 vC;varying float vR;
void main(){vec3 p=position;p.y=mod(p.y-uT*(.32+.5*aSeed)+30.0,10.0);p.x+=sin(uT*.7+aSeed*40.0)*.6;p.z+=cos(uT*.5+aSeed*30.0)*.3;
vC=aColor;vR=uT*(.6+aSeed*1.6)+aSeed*6.2832;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((230.0+250.0*aSeed)/max(1.0,-mv.z),4.0,50.0);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uTex;varying vec3 vC;varying float vR;
void main(){vec2 q=gl_PointCoord-0.5;float c=cos(vR),s=sin(vR);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+0.5;if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0)discard;vec4 t=texture2D(uTex,q);if(t.a<0.02)discard;gl_FragColor=vec4(vC*t.rgb,t.a*.95);
#include <encodings_fragment>
}`});
   const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook32";W3.group.add(pts);S.pet=pts;S.petM=pm;}
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M,R=rand(29),V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 땅: 민트·하늘·크림빛 모눈종이 블록 (크레용 빗금 + 손그림 테두리) */
  const ground=blockMat({a:V("#c4f0e4"),b:V("#9fe0d0"),c:V("#ffe9a0"),line:V("#2f7a8f")});
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook32")return;
    if(o===W3.capMesh){o.visible=false;return}
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=ground;return}
    o.visible=false;});
  /* 발판 윗면: 둥근 파스텔 민트 덮개 (크레용 물결 가장자리) */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5}).forEach(m=>S.capChunks.push(m))});
  /* 발판 위 종이별 싹: 뒤쪽 가장자리에만 작게 두어 발밑과 적을 가리지 않는다 */
  {const stM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0c8"),emissiveIntensity:.2});
   const SC=["#ffd451","#ff9ec4","#8fd0ff","#b79cf0","#ffa45c","#fff6e0"].map(lin),list=[],r2=rand(37);
   for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(L.t[y*L.W+x]===A.TS&&!L.t[(y+1)*L.W+x]){
     if(r2()<.36){const n=1+(r2()*2|0);for(let k=0;k<n;k++){const s=.8+r2()*.7;list.push({x:x+.16+r2()*.68,y:y+1.06+.2*s,z:-.6+r2()*.1,s,a:(r2()-.5)*.5,t:(r2()-.5)*.45,c:SC[(r2()*6)|0],tx:x,ty:y,tv:A.TS})}}
   }
   if(list.length)field(starGeo(.2),stM,list,{r:1,recv:false}).forEach(m=>S.capChunks.push(m));}
  /* 벽돌: 하늘빛 크레용 벽돌 */
  const brick=brickMat();
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 움직이는 발판: 파스텔 종이 물결 발판 */
  const mv=moverMat(),tr=A.std({color:16777215,roughness:.9,envMapIntensity:.12});tr.color.copy(lin("#3f7da6"));
  (L.movers||[]).forEach(m=>{if(!m.mesh)return;m.mesh.material=mv;m.mesh.children.forEach(c=>{if(c.isMesh)c.material=tr})});
  /* 지워지는(떨어지는) 발판: 분홍 종이 조각. GIM45 가 'eraser' 그림으로 바꾸기 전에 우리 재질로 고정 */
  {const em=eraserMat();(L.movers||[]).forEach(m=>{if(m.g45!=="fall"||!m.mesh)return;m.set45=1;m.mesh.material=em;m.mesh.children.forEach(c=>{if(c.material)c.visible=false});m.mesh.visible=true});}
  /* 거품 웅덩이: 게임의 파란 물 상자·윗면·빛줄기·WTR54 물결 띠를 숨기고, 그 자리에 파스텔 종이 물결 호수를 깐다 */
  const runs=(L.waterRuns||[]);
  {const wt=(W3.water||[]).map(w=>w.tex);
   W3.group.traverse(o=>{if(!o||o.name==="skylook32")return;
     if(o.isMesh&&!Array.isArray(o.material)&&o.material&&o.material.map&&wt.indexOf(o.material.map)>=0)o.visible=false;
     if(o.isSprite&&o.position&&o.position.y>1.2&&o.position.y<2.0&&runs.some(r=>o.position.x>=r[0]-.5&&o.position.x<=r[1]+1.5))o.visible=false;});
   (W3.water||[]).forEach(w=>{if(w.top)w.top.visible=false});
   if(W3.wtr54&&W3.wtr54.w)W3.wtr54.w.forEach(w=>{w.m.visible=false});}
  /* 웅덩이마다: 종이 물결 수면 + 앞뒤 물결 띠 + 종이배·연꽃·연잎 + 종이 오리 */
  const paperM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff4e4"),emissiveIntensity:.1});
  const waveG=new T.PlaneGeometry(1,1,20,2);const rd=rand(517);
  S.floatGroups=[];S.poolReeds=[];
  runs.forEach(([a,b],i)=>{const len=b-a+1,cx=(a+b+1)/2;
    const wmat=waterMat({deep:"#34bcd8",mid:"#66d6e8",light:"#b4f0f6",line:"#ffffff",z0:0.75,z1:-0.75,a:.86});
    const wm=new T.Mesh(new T.PlaneGeometry(len+1.2,1.5),wmat);wm.rotation.x=-Math.PI/2;wm.position.set(cx,1.9,0);wm.renderOrder=2;wm.name="skylook32";W3.group.add(wm);S.waters.push(wmat);
    const bm=waveMat("#dcfbff","#5ccfe4",i*1.7+.4,1.15);const bs=new T.Mesh(waveG,bm);bs.scale.set(len+1.5,.30,1);bs.position.set(cx,1.78+.15,-0.66);bs.renderOrder=3;bs.name="skylook32";W3.group.add(bs);S.waters.push(bm);
    const fm=waveMat("#ffffff","#d4f7fb",i*1.3+2.1,1.35);const fs=new T.Mesh(waveG,fm);fs.scale.set(len+1.5,.13,1);fs.position.set(cx,1.84+.065,0.70);fs.renderOrder=4;fs.name="skylook32";W3.group.add(fs);S.waters.push(fm);
    /* 종이배: 웅덩이마다 한 척, 조금씩 흔들리며 떠다닌다 */
    const bx=cx+(i%2?-.18:.18)*len,boat=new T.Mesh(boatGeo(i),paperM);const bsc=.72+(i%2)*.07;boat.scale.setScalar(bsc);boat.position.set(bx,1.9+.27*bsc-0.07,-0.16);boat.rotation.y=(i%2?-.1:.1);boat.name="skylook32";W3.group.add(boat);S.boats.push({m:boat,x0:bx,y0:boat.position.y,ph:i*1.7,amp:.16});
    /* 연잎·연꽃: 물 위에 둥둥 (한 덩어리로 합친다) */
    {const parts=[];const n=3+((i*2)%2);for(let k=0;k<n;k++){const px=a+.8+rd()*(len-1.6),pz=-0.34+rd()*.62,r=.2+rd()*.1;const pd=padGeo(r);pd.translate(px,1.915,pz);parts.push(pd);
       if(k===0){const lo=lotusGeo();lo.scale(.9+rd()*.4,.9+rd()*.4,.9+rd()*.4);lo.translate(px,1.925,pz);parts.push(lo)}}
     const lm=new T.Mesh(merge(parts),paperM);lm.name="skylook32";W3.group.add(lm);}
    /* 종이 오리: 두 번째·네 번째 웅덩이에 두 마리씩 */
    if(i===1||i===3){[0,1].forEach(k=>{const dk=new T.Mesh(duckGeo(k?lin("#ffe9b0"):lin("#ffe0ec")),paperM);const ds=.5+(k?.06:0);dk.scale.setScalar(ds);const dx=cx+(k? .55:-.55)+ (rd()-.5)*.3,dz=0.08+rd()*.22;dk.position.set(dx,1.90+.02,dz);dk.rotation.y=k?-.25:.3;dk.name="skylook32";W3.group.add(dk);S.ducks.push({m:dk,x0:dx,y0:dk.position.y,ph:i*2.1+k*1.3,amp:.12});});}
    /* 웅덩이 양 끝 갈대 */
    [a-.55,b+.55].forEach((ex,k)=>{for(let q=0;q<2;q++)S.poolReeds.push({x:ex+(q?-.16:.14)+ (k?.12:-.12),y:2.0,z:-0.5-rd()*.22,s:.8+rd()*.35,a:rd()*6.3,t:(rd()-.5)*.16,k:.92+rd()*.16})});
  });
  if(S.poolReeds.length)field(reedGeo(),S.leaf,S.poolReeds,{r:1.2,recv:false});
  /* 끝 문: 예전 크레용 포털 종이와 돌문을 숨기고 종이별 호수 문으로 */
  {const mossy=A.stone(true).map;
   W3.group.traverse(o=>{if(!o)return;
     if(o.isSprite){if(Math.abs((o.position?o.position.x:0)-L.exitX)<2.2)o.visible=false;return}
     if(!o.isMesh||!o.material||o.isInstancedMesh)return;const m=o.material;
     if((m.userData&&m.userData.k58==="cportal")||m===M.chim||(m.isMeshBasicMaterial&&o.geometry&&o.geometry.type==="PlaneGeometry"&&Math.abs((o.position?o.position.x:0)-L.exitX)<2.2&&o.position.z<-.5)||(m.map&&m.map===mossy))o.visible=false;});}
  {let ty=2;try{ty=L.topAt?L.topAt(Math.floor(L.exitX)):2}catch(e){}const x=L.exitX,eg=starGeo(1.15);
   const mk=(sx,sy,sc,col,rz)=>{const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin(col),emissiveIntensity:.45});mt.color.copy(lin(col));
     const m=new T.Mesh(eg,mt);m.position.set(sx,sy,-.92);m.scale.setScalar(sc);m.rotation.z=rz;m.name="skylook32";W3.group.add(m);return m};
   S.exit=[mk(x,ty+1.65,1,"#ffd24a",0),mk(x-1.5,ty+1.05,.62,"#ff9ec4",-.35),mk(x+1.5,ty+1.1,.58,"#8fd0ff",.3),mk(x+.5,ty+3.0,.42,"#fff6e0",.2)];
   const dg=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#fff0b0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
   dg.scale.set(5.2,5.2,1);dg.position.set(x,ty+1.7,-1.05);dg.material.opacity=.55;dg.name="skylook32";W3.group.add(dg);}
  /* 빛과 안개: 밝고 따뜻한 낮 */
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#eef4ec");A.scene.fog.color.copy(lin("#eef4ec"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#fff4dc"));LT.moon.intensity=1.28;LT.hemi.color.copy(lin("#d8f0ff"));LT.hemi.groundColor.copy(lin("#ffe6c8"));LT.hemi.intensity=.46;LT.amb.color.copy(lin("#dbe6f4"));LT.amb.intensity=.16;
  LT.key.color.copy(lin("#fff6e0"));LT.key.intensity=.26;LT.rim.color.copy(lin("#d8f4ff"));LT.rim.intensity=.62;A.renderer.toneMappingExposure=.95}
/* 깨진 블록 위 덮개·종이별 싹: 타일이 원래 값에서 바뀌면(파괴·소멸) 그 칸 인스턴스를 0 크기로 숨긴다 */
const capZero=new T.Matrix4().makeScale(0,0,0);
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·구름·꽃잎·물결을 움직이며 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x;S.t+=1/60;const t=S.t;
  S.layers.forEach((l,i)=>{if(l.m===S.sky)return;const base=l.x+cx*l.f;l.m.position.x=l.dr?base+Math.sin(t*.07*l.dr+l.x*.05)*2.6:base;if(l.y0!==undefined)l.m.position.y=l.y0+Math.sin(t*.45*l.dr+l.x*.3)*.2});
  S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  for(let i=0;i<S.waters.length;i++)S.waters[i].uniforms.uT.value=t;
  for(const b of S.boats){b.m.position.y=b.y0+Math.sin(t*1.4+b.ph)*.045;b.m.rotation.z=Math.sin(t*1.1+b.ph)*.07;b.m.position.x=b.x0+Math.sin(t*.3+b.ph)*b.amp}
  for(const d of S.ducks){d.m.position.y=d.y0+Math.sin(t*1.7+d.ph)*.03;d.m.rotation.z=Math.sin(t*1.3+d.ph)*.05;d.m.position.x=d.x0+Math.sin(t*.34+d.ph)*d.amp}
  if(S.starM){const d=S._sd||(S._sd=new T.Object3D);S.starData.forEach((q,i)=>{d.position.set(q.x,q.y+Math.sin(t*q.sp+q.ph)*.3,q.z);d.rotation.set(0,Math.sin(t*.3+q.ph)*.35,q.rz+Math.sin(t*q.sp*.8+q.ph)*.28);d.scale.setScalar(q.s);d.updateMatrix();S.starM.setMatrixAt(i,d.matrix)});S.starM.instanceMatrix.needsUpdate=true}
  if(S.pet){S.pet.position.x=cx;S.petM.uniforms.uT.value=t}
  if(S.exit)S.exit.forEach((m,i)=>{m.rotation.z=(i===0?0:i===1?-.35:i===2?.3:.2)+Math.sin(t*.7+i*1.3)*.14});
  /* 게임 쪽 파란 물 결 무늬가 되살아나지 않게 매 화면 숨김 유지 */
  if(A.W3&&A.W3.wtr54&&A.W3.wtr54.w)for(const w of A.W3.wtr54.w)if(w.m.visible)w.m.visible=false;
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+95;hero()}
const GRADE={tint:[1.02,1.02,1.01],sat:1.16,con:1.05,vig:.10,bl:.13,th:1.0,lift:[.004,.006,.008]};

/* ---------- 표정과 옷 (3-1·1-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w32f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w32-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w32-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w32-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk32!==1){u.lk32=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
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
  const W32=make(A);
  const is32=d=>!!d&&d.id==="3-2";
  return {
    on:d=>is32(d)?W32.on(d):m1.on(d),
    world:d=>{if(is32(d))W32.world(d);else m1.world(d)},
    after:d=>{if(is32(d)){try{m1.after(d)}catch(e){}W32.after(d)}else{W32.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W32.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W32.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W32.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W32.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W32.mood(k)},
    state:()=>W32.state()||(m1.state?m1.state():null)};
};
})();
