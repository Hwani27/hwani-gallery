/* 지금 바로 점프 — 4-4 'UFO 모선'(테마 spaceb, 재정렬 뒤 실행 표시 STAGE 5-4 · uid space-4) 전용 새 그림체 (기본 켜짐)
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일·적/동전 자리·보스 UFO·움직이는 발판·카메라·난이도·저장·광고·결제는 한 줄도 건드리지 않는다.
   - 1-1(jump-star-look.js)의 코지 그림체 문법(둥근 덩이·셰이더 패널·안개 두께·접지 그림자·빛망울)을
     'UFO 모선 안'에 맞게 새로 만든다: 딥 인디고·에메랄드 성운이 보이는 파노라마 우주 창 + 은은한 지구,
     둥근 장갑 패널과 에메랄드 LED 에너지 라인 발판, 바닥에 단단히 선 모선 내부 기둥·제어 콘솔·홀로그램 표시등·도크 표시등.
   - 숲·버섯·이끼, 하늘에 뜬 달(초승달/보름달), 칼같이 끊기는 직선 수평 벽, 허공에 뜬 소품/링은 넣지 않는다.
   - 그림 파일은 없다. 모양·무늬·하늘은 모두 모양과 셰이더, 작은 캔버스로 절차 제작한다. */
window.JUMPLOOK_W44=function(A){
"use strict";
const T=window.THREE;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 4-4 UFO 모선은 테마 spaceb 하나뿐이다(다른 우주 스테이지 space/space2/space3 와 겹치지 않는다) */
const isShip=def=>!!def&&def.theme==="spaceb";
const on=def=>ON&&isShip(def);
/* 모선 창 밖 별빛: 왼쪽 위 앞 */
const SUN=[-14,10,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#04061a",skyMid:"#080f2e",skyLow:"#0e1e4a",skyGlo:"#35d8ac",nebA:"#1a8a78",nebB:"#2c3fa8",nebC:"#4a38a8",haze:"#0d2240",hazeCool:"#1c4860"};
const HZC=lin(PAL.haze);
let S=null;
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 모양 만들기 (1-1 의 merge/paint/ball/field 문법) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));
  r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function mono(src,hex){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(hex);
  for(let i=0;i<p.count;i++){c[i*3]=a.r;c[i*3+1]=a.g;c[i*3+2]=a.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function ball(r,x,y,z,detail,sy){const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r);
  g.scale(1,sy||1,1);g.translate(x,y,z);return g}
/* 같은 모양을 W칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||48,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3,R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="ufolook";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}
function glowTex(){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return t}
function shadowTex(){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(3,6,24,.95)");q.addColorStop(.5,"rgba(3,6,24,.6)");q.addColorStop(1,"rgba(3,6,24,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return t}
/* ---------- 재질: 모선 장갑 패널(LED 에너지 라인 셰이더) ---------- */
function armorMat(o,key){const m=A.std({color:16777215,roughness:.70,metalness:.26,envMapIntensity:.55});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGlow={value:o.glow};
    sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};sh.uniforms.uRad={value:o.rad};sh.uniforms.uGapW={value:o.gapW};sh.uniforms.uT={value:0};
    if(S&&S.pulse)S.pulse.push(sh.uniforms.uT);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uGlow;uniform vec2 uSz;uniform float uRad;uniform float uGapW;uniform float uT;
float uh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float ubox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
float uglow=0.0;`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=floor(q/uSz+0.001);vec2 lp=(fract(q/uSz+0.001)-0.5)*uSz;vec2 hs=uSz*0.5-uGapW;
float aa=max(0.008,length(fwidth(q))*0.7);float d=ubox(lp,hs,uRad);float ins=1.0-smoothstep(-aa,aa,d);
float bev=ubox(lp+vec2(0.028,-0.036),hs,uRad)-ubox(lp-vec2(0.028,-0.036),hs,uRad);
vec3 st=mix(uA,uB,uh(id));st=mix(st,uC,step(0.72,uh(id+7.0))*0.62);st*=0.90+0.20*uh(id+13.0);
/* 둥근 모서리 안쪽 작은 리벳 점 */
vec2 rv=abs(lp)-hs+vec2(0.085,0.085);st*=1.0-0.35*smoothstep(0.035,0.01,length(rv));
st*=1.0+clamp(-bev*6.0,-1.0,1.0)*0.32*smoothstep(-0.13,-0.005,d);
float far=smoothstep(0.09,0.30,aa);
vec3 sc=mix(uGap,st,mix(ins,0.90,far));
diffuseColor.rgb*=sc;
/* 이음매(둥근옆) + 윗면 안쪽 얇은 LED 프레임 선 */
float edge=1.0-mix(ins,0.90,far);
float frame=smoothstep(0.013,0.0,abs(d+0.072))*step(-0.01,d)*(an.y>0.7?1.0:0.0);
uglow=edge*(an.y>0.7?0.95:0.46)+frame*0.42;}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
{float fl=0.34+0.10*sin(uT*1.7+vLw.x*0.85+vLw.y*0.6);
 totalEmissiveRadiance+=uGlow*uglow*smoothstep(0.15,1.25,vLw.y)*fl;}`)};
  m.customProgramCacheKey=()=>"u44armor_"+(key||"a");return m}

/* ---------- 하늘: 모선 파노라마 창 밖 우주(딥 인디고→에메랄드 성운·별 두 겹) ---------- */
const SKY_VS="varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}";
const SKY_FS=`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uGlo;uniform vec3 uNebA;uniform vec3 uNebB;uniform vec3 uNebC;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uLow,uMid,smoothstep(-0.06,0.12,y));k=mix(k,uTop,smoothstep(0.10,0.30,y));
/* 창 아래 언저리의 에메랄드 지평선 빛: 벽↔우주 창 경계를 부드럽게 녹인다 */
float glow=exp(-pow((y+0.098)/0.038,2.0));
k+=uGlo*glow*0.035;
/* 은하수 성운 띠: 아주 옅고 좁게, 창 아래 언저리에만 */
float band=exp(-pow((y+0.035-d.x*0.07+d.z*0.025)*9.5,2.0));
float n1=0.5+0.5*sin(d.x*5.2+d.z*3.6+sin(y*5.0)*1.9);
float n2=0.5+0.5*sin(d.x*11.0-d.y*8.0+d.z*6.2+1.7);
float cl=smoothstep(0.36,0.94,n1*0.6+n2*0.4)*band;
k+=mix(uNebA,uNebB,smoothstep(-0.75,0.55,d.x))*cl*0.14;
k+=uNebC*cl*cl*0.055*(0.5+0.5*sin(d.x*4.0+d.y*10.0));
/* 멀리 별 두 겹 */
vec3 g=d*92.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.15,0.0,dd)*step(0.52,rn);
float tw=0.74+0.26*sin(uT*1.7+rn*43.0);
k+=mix(vec3(0.78,0.9,1.0),vec3(1.0,0.95,0.84),h21(c.xy))*st*tw*(0.5+rn*0.7);
vec3 g2=d*34.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float d2=length(f2-o2);float s2=smoothstep(0.085,0.0,d2)*step(0.70,r2);
float tw2=0.82+0.18*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.78,0.92,1.0),vec3(1.0,0.94,0.82),h21(c2.xy))*s2*tw2*1.15;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`;

/* ---------- 모선 내부 구조물 모양 ---------- */
/* 창 기둥(멀리언): 둥근 밑동·기둥·둥근 꼭대기·금속 고리 */
function mullionGeo(H){const b=[];
  b.push(paint(new T.CylinderGeometry(.44,.54,.30,16).translate(0,.15,0),"#232d5c","#3f4f8c",0,.3));
  b.push(paint(new T.CylinderGeometry(.28,.34,H,16,1,true).translate(0,.30+H/2,0),"#283666","#5468ac",.3,.3+H));
  b.push(paint(new T.SphereGeometry(.28,16,8,0,6.2832,0,Math.PI/2).translate(0,.30+H,0),"#5468ac","#9fb6e8",.3+H,.3+H+.28));
  [.95,H*.40,H*.76].forEach(y=>b.push(paint(new T.TorusGeometry(.30,.05,6,18).rotateX(Math.PI/2).translate(0,.30+y,0),"#5f78b8","#b4c8f4",.3+y-.06,.3+y+.06)));
  return merge(b)}
function mullionGlowGeo(H){const g=[];
  g.push(paint(new T.BoxGeometry(.06,H*.80,.05).translate(0,.34+H*.44,.305),"#48e8c4","#c8fff4",.3,.3+H));
  g.push(paint(new T.SphereGeometry(.115,10,7).translate(0,.30+H+.34,0),"#ffe8a6","#ffffff",.3+H+.2,.3+H+.46));
  return merge(g)}

/* 콘솔: 받침·기울어진 스크린 틀·버튼 판·안테나 */
function consoleBody(){const b=[];
  b.push(paint(new T.CylinderGeometry(.28,.38,.22,14).translate(0,.11,0),"#212c58","#3a4a86",0,.22));
  b.push(paint(new T.CylinderGeometry(.32,.32,.05,14).translate(0,.245,0),"#4a5d9c","#93a8de",.22,.28));
  const sc=new T.BoxGeometry(.62,.40,.07);sc.rotateX(-.55);sc.translate(0,.54,0);b.push(paint(sc,"#18244e","#3b4d8e",.3,.78));
  const kb=new T.BoxGeometry(.52,.045,.2);kb.rotateX(-.22);kb.translate(0,.335,.145);b.push(paint(kb,"#2a3766","#5f72b2",.3,.37));
  b.push(paint(new T.CylinderGeometry(.02,.03,.44,6).translate(.25,.52,.03),"#7286c4","#bccbf6",.28,.78));
  b.push(paint(new T.SphereGeometry(.05,8,6).translate(.25,.78,.03),"#ffe6a6","#ffffff",.74,.82));
  return merge(b)}
function consoleGlow(){const g=new T.PlaneGeometry(.50,.29);g.rotateX(-.55);g.translate(0,.5605,.0375);return paint(g,"#2c9cd8","#8dffe8",.42,.70)}

/* 홀로그램 표시등: 바닥 발광 받침 + 위로 뻗는 빔 + 떠 있는 홀로그램 고리/마름모 */
function holoBody(){const b=[];
  b.push(paint(new T.CylinderGeometry(.26,.33,.16,14).translate(0,.08,0),"#26325e","#45578f",0,.16));
  b.push(paint(new T.TorusGeometry(.20,.045,6,18).rotateX(Math.PI/2).translate(0,.17,0),"#4b5fa0","#93a8dc",.13,.21));
  b.push(paint(new T.CylinderGeometry(.05,.085,.10,10).translate(0,.21,0),"#5a6ea8","#a8b8ec",.16,.26));
  return merge(b)}
function holoGlow(){const g=[];
  g.push(paint(new T.CylinderGeometry(.06,.20,.76,14,1,true).translate(0,.26+.38,0),"#7ff8e0","#2a9fd8",.26,1.02));
  g.push(paint(new T.TorusGeometry(.19,.028,6,20).rotateX(Math.PI/2).translate(0,1.10,0),"#b8fff0","#63e8ff",1.08,1.13));
  g.push(paint(new T.OctahedronGeometry(.10,0).translate(0,1.29,0),"#a8fff0","#ffffff",1.2,1.4));
  return merge(g)}

/* 도크 표시등 기둥(볼라드): 낮고 둥근 기둥 + LED 고리 */
function pylonBody(){const b=[];
  b.push(paint(new T.CylinderGeometry(.17,.23,.12,12).translate(0,.06,0),"#202b56","#3d4d86",0,.12));
  b.push(paint(new T.CylinderGeometry(.085,.125,.66,12).translate(0,.45,0),"#2a3666","#5669a2",.12,.76));
  b.push(paint(new T.SphereGeometry(.095,12,8).translate(0,.76,0),"#5669a2","#9db2e6",.7,.84));
  return merge(b)}
function pylonGlow(){const g=[];
  g.push(paint(new T.TorusGeometry(.108,.024,6,14).rotateX(Math.PI/2).translate(0,.52,0),"#5ff0cc","#d0fff6",.49,.55));
  g.push(paint(new T.SphereGeometry(.045,8,6).translate(0,.815,0),"#ffe2a0","#ffffff",.78,.84));
  return merge(g)}

/* 보급 상자: 둥글게 깎은 갈색 상자 두 개 + 노란 LED 띠 */
function crateBody(){const b=[];
  const c1=A.bevelBox(.58,.44,.42,.065);c1.translate(0,.22,0);b.push(paint(c1,"#6a5330","#b48c4e",0,.44));
  const c2=A.bevelBox(.36,.28,.32,.05);c2.rotateY(.42);c2.translate(.07,.44+.14,-.02);b.push(paint(c2,"#4c3c26","#8f7244",.44,.72));
  return merge(b)}
function crateGlow(){const g=[];
  g.push(paint(new T.BoxGeometry(.44,.032,.024).translate(0,.25,.213),"#ffcf70","#fff2c8",.23,.27));
  g.push(paint(new T.BoxGeometry(.032,.20,.024).translate(-.19,.14,.213),"#ffcf70","#fff2c8",.1,.24));
  return merge(g)}

/* ---------- 뒤 풍경: 창 밖 우주 + 모선 내부 창 벽 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(4417),low=A.GQ&&A.GQ.level==="low",W=L.W;
  S={group:W3.group,layers:[],t:0,pulse:[],burst:null};
  W3.far.visible=false;
  /* 1) 창 밖 우주 하늘 (카메라를 따라오는 돔) */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uGlo:{value:lin(PAL.skyGlo)},uNebA:{value:lin(PAL.nebA)},uNebB:{value:lin(PAL.nebB)},uNebC:{value:lin(PAL.nebC)},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:SKY_VS,fragmentShader:SKY_FS}));
  sky.name="ufolook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 2) 은은한 지구: 파스텔 바다·육지·구름·대기 림 (한 메시 셰이더) — 창 밖 먼 곳에 조용히 떠 있다 */
  const earthU={uSun:{value:new T.Vector3(...SUN).normalize()},uT:{value:0},uO1:{value:lin("#1e4f9e")},uO2:{value:lin("#3f7fd0")},uL1:{value:lin("#3f9a72")},uL2:{value:lin("#9fcf86")},uC:{value:lin("#eef6ff")},uA:{value:lin("#7fd0ff")},uNight:{value:lin("#0c1442")}};
  const earth=new T.Mesh(new T.SphereGeometry(3.2,32,20),new T.ShaderMaterial({uniforms:earthU,
    vertexShader:"varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform vec3 uSun;uniform vec3 uO1;uniform vec3 uO2;uniform vec3 uL1;uniform vec3 uL2;uniform vec3 uC;uniform vec3 uA;uniform vec3 uNight;uniform float uT;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN);float y=n.y;
vec3 col=mix(uO1,uO2,smoothstep(-0.5,0.7,y+0.2*sin(n.x*3.0+uT*0.2)));
float cn=sin(n.x*3.4+uT*0.08)+sin(n.y*4.6+1.3+uT*0.05)+sin(n.z*3.2+2.1)+0.5*sin(n.x*7.0+n.z*6.0+uT*0.12);
float land=smoothstep(0.55,0.95,cn*0.32+0.52);
vec3 lc=mix(uL1,uL2,smoothstep(-0.2,0.8,sin(n.x*5.0+n.z*4.0)+0.4*sin(n.y*6.0)));
col=mix(col,lc,land);
float cl=sin(n.x*6.5+uT*0.16+sin(n.y*3.0)*1.5)+sin(n.y*7.0+uT*0.1)+sin(n.z*5.5+1.0+uT*0.13);
col=mix(col,uC,smoothstep(0.95,1.42,cl)*0.42);
float lit=smoothstep(-0.55,0.55,dot(n,uSun));
col*=mix(0.05,0.48,lit);col+=uNight*(1.0-lit)*0.12;
vec3 vd=normalize(cameraPosition-vW);
float rim=pow(1.0-clamp(dot(n,vd),0.0,1.0),2.4);
col+=uA*rim*(0.16+0.34*lit);
gl_FragColor=vec4(col,1.0);
#include <encodings_fragment>
}`,fog:false}));
  earth.name="ufolook";earth.position.set(-7.4,5.9,-84);earth.rotation.z=.32;earth.frustumCulled=false;W3.group.add(earth);
  S.layers.push({m:earth,f:.99,x:-7.4,y:5.9,fy:1.0});S.earthU=earthU;

  /* 3) 모선 내부 재질 */
  const bodyM=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.24,envMapIntensity:.55});
  const glowM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false});
  const addM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false});
  S.bodyM=bodyM;S.glowM=glowM;S.addM=addM;

  /* 3a) 창 아래 턱(사일): 바닥 뒤 높이 0.62까지 오는 둥근 장갑 턱 + LED 띠 — 직선 벽이 아니라 둥근 윗다리 */
  {const LEN=W+28,top=2.62;
   const b=[];
   b.push(paint(new T.BoxGeometry(LEN,2.3,.55).translate(0,top-.30-1.15,0),"#101a3e","#2a3a70",top-2.6,top-.3));
   const lip=new T.CylinderGeometry(.135,.135,LEN,14);lip.rotateZ(Math.PI/2);lip.translate(0,top-.135,.02);b.push(paint(lip,"#33457e","#7f98d4",top-.24,top-.02));
   /* 턱 앞면 아래쪽 그늘 질감: 얇은 가로선 하나 */
   b.push(paint(new T.BoxGeometry(LEN,.06,.05).translate(0,top-.40,.29),"#2c3c72","#4a5d9a",top-.42,top-.38));
   const m=new T.Mesh(merge(b),bodyM);m.name="ufolook";m.frustumCulled=false;m.position.set(W/2,0,-2.45);W3.group.add(m);
   /* LED 띠(에메랄드) + 점등 표시 */
   const g=[];
   g.push(paint(new T.BoxGeometry(LEN,.045,.035).translate(0,top-.26,.325),"#3fe0b4","#a8fff0",top-.28,top-.24));
   const gm=new T.Mesh(merge(g),glowM);gm.name="ufolook";gm.frustumCulled=false;gm.position.set(W/2,0,-2.45);W3.group.add(gm);
  }

  /* 3b) 창 기둥(멀리언): 7칸마다 서서 창을 나눈다. 밑동은 사일 뒤에 묻혀 바닥에 단단히 선다.
        기둥 높이를 조금 늘려(h 0.97~1.03) 둥근 꼭대기가 천장 빔(아래 12.31) 안으로 확실히 파고들게 해, 기둥 윗끝이 빔에 살짝 못 닿는 틈이 없게 한다 */
  {const H=9.95,list=[],gl=[];
   for(let x=2;x<W+8;x+=7){const hh=.97+R()*.06;list.push({x,y:2.36,z:-4.3,s:1,k:1,h:hh});gl.push({x,y:2.36,z:-4.3,s:1,k:1,h:hh})}
   field(mullionGeo(H),bodyM,list,{W:48});
   field(mullionGlowGeo(H),glowM,gl,{W:48,recv:false});
  }

  /* 3c) 창 위 머리틀(헤더) + 천장: 보스전 줌아웃에서도 위가 비지 않게, 둥근 빔 아래로 은은한 천장 등을 단다 */
  {const LEN=W+28,HY=12.55;
   const b=[];
   const beam=new T.CylinderGeometry(.24,.24,LEN,14);beam.rotateZ(Math.PI/2);beam.translate(0,HY,0);b.push(paint(beam,"#2a3a70","#7f98d4",HY-.24,HY+.24));
   b.push(paint(new T.BoxGeometry(LEN,1.5,.6).translate(0,HY+1.0,0),"#1a2650","#31437e",HY+.3,HY+1.75));
   const m=new T.Mesh(merge(b),bodyM);m.name="ufolook";m.frustumCulled=false;m.position.set(W/2,0,-4.3);W3.group.add(m);
   /* 천장: 위로 갈수록 깊은 남색으로 꺼지는 판 + 은은한 코브 라이트 줄 */
   const cg=new T.BoxGeometry(LEN,20,.1);cg.translate(0,HY+1.75+10,-.35);
   const cm=new T.Mesh(paint(cg,"#0e1b44","#04071a",HY+1.75,HY+21.7),bodyM);cm.name="ufolook";cm.frustumCulled=false;cm.position.set(W/2,0,-4.3);W3.group.add(cm);
   /* 헤더 아래 천장 등(작은 발광 점) */
   const g=[];
   for(let x=2.5;x<W+8;x+=3.5)g.push(paint(new T.BoxGeometry(.5,.06,.10).translate(x,HY-.26,.26),"#5fe8d0","#c8fff4",HY-.3,HY-.2));
   const gm=new T.Mesh(merge(g),glowM);gm.name="ufolook";gm.frustumCulled=false;gm.position.set(0,0,-4.3);W3.group.add(gm);
   /* 코브 라이트 줄 두 개(아주 옅게) */
   const cvg=[];cvg.push(paint(new T.BoxGeometry(LEN,.07,.05).translate(0,HY+4.4,.22),"#3a86b8","#7fd8e8",HY+4.3,HY+4.5));
   cvg.push(paint(new T.BoxGeometry(LEN,.07,.05).translate(0,HY+8.6,.22),"#2a5a94","#4a9ac8",HY+8.5,HY+8.7));
   const cm2=new T.Mesh(merge(cvg),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,transparent:true,opacity:.5}));cm2.name="ufolook";cm2.frustumCulled=false;cm2.position.set(W/2,0,-4.3);W3.group.add(cm2);
  }

  /* 3d) 바닥 위 소품: 콘솔·홀로그램 표시등·도크 기둥·보급 상자 + 도크 유도등 + 접지 그림자 */
  const topOf=x=>{for(let y=24;y>=0;y--){const v=L.t[y*W+x];if(v===A.TS)return y+1}return -1};
  const consoles=[],holos=[],pylons=[],crates=[],dashes=[],shadows=[],hglow=[],pglow=[],cglow=[],scr=[];
  const near=(x,a,b)=>x>=a&&x<=b;
  /* 콘솔: 12.5칸마다 하나 */
  for(let x=7;x<W-4;x+=12.5){const px=Math.round(x+(R()-.5)*3.4);if(px<3||px>W-4)continue;const t=topOf(px);if(t<0)continue;
    if(near(px,139,145)||near(px,148,152))continue;
    const cs=.94+R()*.14,ca=(R()-.5)*.16;
    consoles.push({x:px+.5,y:t,z:-.42,s:cs,a:ca,k:.96+R()*.08});scr.push({x:px+.5,y:t,z:-.42,s:cs,a:ca,k:1});
    shadows.push({x:px+.5,y:t+.015,z:-.40,s:.92,k:1})}
  /* 홀로그램 표시등: 16칸마다 */
  for(let x=15;x<W-4;x+=16){const px=Math.round(x+(R()-.5)*4);const t=topOf(px);if(t<0)continue;if(near(px,139,152))continue;
    holos.push({x:px+.5,y:t,z:-.50,s:.92+R()*.14,k:1,h:1});hglow.push({x:px+.5,y:t,z:-.50,s:.92,k:1});
    shadows.push({x:px+.5,y:t+.015,z:-.50,s:.74,k:1})}
  /* 도크 기둥: 4칸마다 낮게 */
  for(let x=2;x<W-1;x+=4.1){const px=Math.round(x+(R()-.5)*1.2);const t=topOf(px);if(t<0)continue;
    if(near(px,39,42)||near(px,140,144)||near(px,148,152))continue;
    pylons.push({x:px+.5,y:t,z:-.47,s:.86+R()*.3,k:.9+R()*.2});pglow.push({x:px+.5,y:t,z:-.47,s:.86,k:.85+R()*.3});
    shadows.push({x:px+.5,y:t+.015,z:-.46,s:.64,k:1})}
  /* 보급 상자 더미: 19칸마다 */
  for(let x=20;x<W-6;x+=19){const px=Math.round(x+(R()-.5)*5);const t=topOf(px);if(t<0)continue;if(near(px,139,152))continue;
    crates.push({x:px+.5,y:t,z:-.44,s:.9+R()*.22,a:(R()-.5)*.24,k:.95+R()*.1});cglow.push({x:px+.5,y:t,z:-.44,s:.9,a:(R()-.5)*.24,k:1});
    shadows.push({x:px+.5,y:t+.015,z:-.42,s:.86,k:1})}
  /* 도크 유도등(바닥 위 납작한 발광 띠): 바닥 높이 2 인 칸마다 두 칸 간격으로 */
  for(let x=1;x<W-1;x++){const t=topOf(x);if(t!==2)continue;if(x%2)continue;
    const col=(Math.floor(x/2)%3)===0?new T.Color(1.0,.86,.48):new T.Color(.42,1.0,.82);
    dashes.push({x:x+.5,y:2.012,z:-.34,s:1,k:1,c:col})}
  /* 소품 몸체·발광부 */
  field(consoleBody(),bodyM,consoles,{W:48,cast:true});
  field(consoleGlow(),glowM,scr,{W:48,recv:false});
  field(holoBody(),bodyM,holos,{W:48,cast:true});
  field(holoGlow(),addM,hglow,{W:48,recv:false});
  field(pylonBody(),bodyM,pylons,{W:48,cast:true});
  field(pylonGlow(),glowM,pglow,{W:48,recv:false});
  field(crateBody(),bodyM,crates,{W:48,cast:true});
  field(crateGlow(),glowM,cglow,{W:48,recv:false});
  field(mono(new T.PlaneGeometry(.72,.085).rotateX(-Math.PI/2),"#ffffff"),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}),dashes,{W:48,recv:false,r:2});
  /* 접지 그림자: 모든 소품 발밑에 부드러운 타원 그림자를 깔아 바닥에 단단히 꽂힌 느낌으로 */
  field(mono(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),"#ffffff"),new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false}),shadows,{W:96,recv:false,r:2});
  S.consoles=consoles;S.holos=holos;S.pylons=pylons;
  /* 소품 위 작은 빛망울(은은하게 반짝): 홀로그램·콘솔 안테나 */
  const gt=glowTex();
  const pts=(list,size,op,color)=>{const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=color.r;col[i*3+1]=color.g;col[i*3+2]=color.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});const o=new T.Points(g,m);o.name="ufolook";o.frustumCulled=false;S.group.add(o);return o};
  S.glowA=pts(hglow.map(p=>[p.x,p.y+1.33,p.z]),.9,.55,lin("#8ff8e4"));
  S.glowB=pts(consoles.map(p=>[p.x+.22*p.s,p.y+.80*p.s,p.z+.05]),.55,.65,lin("#ffe0a0"));
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.1}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,M=A.M;
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 바닥·발판: 위험 줄무늬 선체 타일 → 둥근 장갑 패널 + 에메랄드 LED 에너지 라인 이음매 */
  const deck=armorMat({a:V("#3a4270"),b:V("#2d355e"),c:V("#48548c"),gap:V("#0a102c"),glow:lin("#3dcdb0"),w:1,h:1,rad:.12,gapW:.019},"deck");
  /* 벽돌 블록: 놋쇠빛 장갑 상자 + 호박색 LED 홈 */
  const crate=armorMat({a:V("#7a6338"),b:V("#5f4b2b"),c:V("#96794a"),gap:V("#181226"),glow:lin("#f0b256"),w:.5,h:.5,rad:.07,gapW:.019},"crate");
  const old=W3.brickMat;
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="ufolook")return;
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=deck;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=crate;
  W3.brickMat=crate;S.deck=deck;S.crate=crate;
  W3.lightSpots.forEach(s=>s.i*=.35);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#060b22");A.scene.fog.color.copy(HZC);
  light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#d9e8ff"));LT.moon.intensity=1.02;
  LT.hemi.color.copy(lin("#7c9be0"));LT.hemi.groundColor.copy(lin("#1c2a58"));LT.hemi.intensity=.46;
  LT.amb.color.copy(lin("#4a60a4"));LT.amb.intensity=.20;
  LT.key.color.copy(lin("#ffe4b8"));LT.key.intensity=.46;
  LT.rim.color.copy(lin("#7fe8d0"));LT.rim.intensity=1.22;
  A.renderer.toneMappingExposure=.97;
}
/* 매 화면: 빛·안개·하늘/지구 시계·LED 반짝임 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4.12)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  if(S.earthU)S.earthU.uT.value=t;
  if(S.pulse)for(let i=0;i<S.pulse.length;i++)S.pulse[i].value=t;
  if(S.glowA)S.glowA.material.opacity=.5+.16*Math.sin(t*2.1);
  if(S.glowB)S.glowB.material.opacity=.55+.2*Math.sin(t*2.7+1);
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+8;A.scene.fog.far=cam.d+58;A.scene.fog.color.copy(HZC);
}
const GRADE={tint:[.98,1.0,1.06],sat:1.08,con:1.04,vig:.24,bl:.46,th:.9,lift:[.001,.003,.009]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 모선 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
