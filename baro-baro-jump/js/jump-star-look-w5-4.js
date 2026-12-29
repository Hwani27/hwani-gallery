/* 지금 바로 점프 — 그림책 나라 '잉크 드래곤'(테마 bookb, 소스 정의 id 5-4 / 월드 재정렬 뒤 표시 4-4 · uid book-4) 전용 새 그림체 — 원작 잉크 톤 복원판
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적·보스 자리, 잉크 방울, 속도, 부딪히는 크기, 카메라, 난이도, 저장·광고·결제는 건드리지 않는다.
   - 원작 잉크 그림책 톤: 딥 남보라 하늘에 번진 잉크 얼룩벽(수채화 번짐 + 먹물 별모양 얼룩 + 끄적임 선), 붓결 종이 바닥, 보라 종이 블록 + 보라 물방울 무늬 + 연보라 윗물감 띠와 먹선 테두리,
     은은한 원고지(줄친 종이)와 깃펜 깃털, 보스 무대 양옆의 커다란 잉크병·만년필 촉(화면 안에 온전히 들어오게 위치 조정), 무대의 책 줄.
   - 어두운 잉크 드래곤과 잉크 방울이 배경 위에서 또렷하게 읽히도록, 보스가 나는 중간 높이대는 밝은 보라-라벤더로 두고 어두운 얼룩은 위쪽·가장자리·무대 뒤에 둔다.
   - 숲·이끼·우주·달(초승달) 요소는 넣지 않는다. 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
window.JUMPLOOK_W5_4=function(A){
"use strict";
const T=window.THREE;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 잉크 드래곤 한 스테이지에만: 테마 bookb + 그림책 월드(wk book) + 4번째(n595 4 = 재정렬 뒤 표시 4-4 · uid book-4). 컷신(def.id==="cut")·다른 그림책 무대와 겹치지 않는다 */
const isInk=def=>!!def&&def.theme==="bookb"&&def.wk==="book"&&def.n595===4;
const on=def=>ON&&isInk(def);
/* 남보라 잉크 화실 햇살: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-13,10,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#181440",skyMid:"#3a2f76",skyLow:"#6e61a8",skyHor:"#b4a5d8",stain:"#100d32",paper:"#d8ccee",
  haze:"#8f82bc",hazeCool:"#6a5ea0",horizon:"#b4a5d8"};
const HZC=lin(PAL.haze);
let S=null;
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 모양 만들기 (1-1 새 그림체의 merge/paint/field 문법 재사용) ---------- */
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
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="inklook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(30,24,66,.66)");q.addColorStop(.45,"rgba(30,24,66,.40)");q.addColorStop(1,"rgba(30,24,66,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 보라 종이 블록 + 연보라 윗물감 띠 + 보라 물방울 무늬 + 남보라 먹선 테두리 (원작 inkb 종이 블록 톤) ---------- */
function blockMat(o,key){const m=A.std({color:16777215,roughness:.94,metalness:0,envMapIntensity:.16});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uBand={value:o.band};sh.uniforms.uBand2={value:o.band2};
    sh.uniforms.uDot={value:o.dot};sh.uniforms.uInk={value:o.ink};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uBand;uniform vec3 uBand2;uniform vec3 uDot;uniform vec3 uInk;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cu=q.x/uSz.x+0.001,cv=q.y/uSz.y+0.001;vec2 id=vec2(floor(cu),floor(cv));
vec2 lp=vec2((fract(cu)-0.5)*uSz.x,(fract(cv)-0.5)*uSz.y);vec2 hs=uSz*0.5-vec2(0.018);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.085);float ins=1.0-smoothstep(-aa,aa,d);
float bv=lbox(lp+vec2(0.028,-0.040),hs,0.085)-lbox(lp-vec2(0.028,-0.040),hs,0.085);
/* 바탕: 보라빛 종이 + 물감 얼룩 + 섬유 */
vec3 pap=mix(uA,uB,lh(id));pap=mix(pap,uC,step(0.70,lh(id+7.0))*0.60);pap*=0.93+0.14*lh(id+13.0);
pap=mix(pap,uC,0.24*smoothstep(0.55,0.95,0.5+0.5*sin(lp.x*5.0+lp.y*3.6+id.x*2.1+lh(id)*6.0)));
float fib=lh(floor(vec2(lp.x*17.0,lp.y*88.0))+id*3.7);pap*=1.0+0.085*(step(0.86,fib)-0.42);
vec3 blk=pap;
if(an.y<=0.7){
  /* 보라 물방울 무늬(원작 콩알 점): 엇갈린 타원 */
  vec2 dc=lp*vec2(1.9,1.55);vec2 di=floor(dc);vec2 df=fract(dc)-0.5;
  df+=(vec2(lh(di+id*2.7+1.3),lh(di+id*5.1+4.7))-0.5)*0.18;
  float dd=length(df*vec2(1.0,1.34))-0.25;
  float spot=smoothstep(0.07,-0.05,dd)*step(0.10,lh(di+id*7.3+2.1));
  blk=mix(blk,uDot,spot*0.86);
  float ddh=length((df+vec2(0.035,-0.05))*vec2(1.0,1.34))-0.16;
  blk=mix(blk,uC,smoothstep(0.05,-0.04,ddh)*spot*0.28);
  /* 연보라 윗물감 띠: 흐물흐물한 아래 경계 */
  float edge=0.255+0.045*sin(lp.x*10.0+id.x*1.9+lh(id+2.0)*5.0)+0.025*sin(lp.x*23.0+id.y);
  float band=smoothstep(edge-0.022,edge+0.030,lp.y);
  vec3 bc=mix(uBand2,uBand,smoothstep(edge,0.5,lp.y));
  bc*=0.95+0.10*lh(floor(vec2(lp.x*22.0,lp.y*30.0))+id*2.9);
  blk=mix(blk,bc,band);
  /* 물감 띠 위에 남보라 붓결 한 줄 */
  float br=1.0-smoothstep(0.010,0.026,abs(lp.y-edge-0.045-0.03*sin(lp.x*9.0+id.x*2.0+lh(id)*5.0)));
  blk=mix(blk,uDot,br*band*0.34);
}else{
  /* 윗면: 연보라 화지 + 종이 결 */
  blk=mix(uBand,uBand2,clamp(0.5-lp.y,0.0,1.0)*0.6);
  blk*=0.95+0.10*lh(floor(lp*vec2(30.0,30.0))+id*2.3);
  float dtop=length(lp*vec2(2.1,2.1))-0.13;
  blk=mix(blk,uDot,smoothstep(0.06,-0.05,dtop)*0.20);
}
/* 먹선 테두리(둥근 사각) + 모서리 그림자 */
float ink=(1.0-smoothstep(0.010,0.028,abs(d+0.040)))*0.70;
blk=mix(blk,uInk,ink);
blk*=1.0+clamp(-bv*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.92,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"inkpaper_"+(key||"a");return m}

/* 발판 윗면(연보라 화지): 둥글게 오린 앞 자락 + 겹겹이 보이는 종이 결 */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nvarying float vUp;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vUp=normalize(mat3(modelMatrix)*nw).y;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying float vUp;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{diffuseColor.rgb*=.95+.10*ch(floor(vLw.xz*vec2(34.0,11.0)+vLw.y*12.0));\nfloat tp=smoothstep(0.35,0.8,vUp);\nvec2 dq=vLw.xz*2.1;vec2 ci=floor(dq);vec2 cf=fract(dq)-0.5;\nfloat dd=length(cf-(vec2(ch(ci+1.3),ch(ci+2.7))-0.5)*0.5);\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.58,.80),smoothstep(.17,.09,dd)*step(.72,ch(ci+5.1))*tp*0.6);\n}")};
  m.customProgramCacheKey=()=>"inkcap";return m}
function capGeo(v){const NX=9,edge=x=>{const a=[[1,2,.050],[2,1,.046],[1,3,.038]][v];return .038+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.4)+.016*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#cdbfec"),topB=lin("#c0b1e2"),hi=lin("#e6dcf8"),lip=lin("#8a7cbe"),edgeD=lin("#5e509a"),low=lin("#3a2f70"),back=lin("#b6a6dc");
  const ROWS=[[-.66,-.03,0,0,-1,back,0],[-.66,.045,0,.6,-.8,topA,0],[-.30,.060,0,1,0,topA,0],[.18,.062,0,1,0,topB,0],[.48,.058,0,.9,.3,hi,0],[.58,.040,0,.6,.8,hi,0],[.632,.012,0,.3,1,lip,0],[.644,-.012,0,0,1,edgeD,.28],[.640,-.028,0,0,1,edgeD,.58],[.632,-.040,0,-.1,1,low,.86],[.600,-.046,0,-.6,.7,low,1]];
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);ROWS.forEach(q=>{pos.push(x-.5,q[1]-d*q[6],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<ROWS.length-1;k++){const a=i*ROWS.length+k,b=a+ROWS.length;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 원작 잉크 소품 텍스처 (모두 작은 캔버스) ---------- */
function spriteMat(key,draw){if(spriteMat[key])return spriteMat[key];const c=document.createElement("canvas");const sz=key==="page"?[256,320]:key==="quill"?[96,384]:key==="books"?[256,192]:[256,256];c.width=sz[0];c.height=sz[1];const g=c.getContext("2d");draw(g,sz[0],sz[1]);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return spriteMat[key]=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide})}
function inkSplatMat(){return spriteMat("splat",(g,w,h)=>{const p=[];for(let i=0;i<36;i++){const a=i/36*Math.PI*2,r=70+(i%3===0?24+((i*37)%22):-6+((i*13)%14));p.push([128+Math.cos(a)*r,128+Math.sin(a)*r])}
  g.fillStyle="rgba(40,32,84,.88)";g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();
  g.strokeStyle="rgba(20,16,52,.55)";g.lineWidth=5;g.stroke();
  g.fillStyle="rgba(58,48,112,.55)";g.beginPath();g.ellipse(120,116,44,38,.4,0,6.3);g.fill();
  for(let i=0;i<8;i++){const a=i*0.83+0.4,r=96+(i%3)*8;g.fillStyle="rgba(40,32,84,.9)";g.beginPath();g.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,4+(i%4)*2,0,6.3);g.fill()}})}
function inkScribMat(){return spriteMat("scrib",(g,w,h)=>{g.strokeStyle="rgba(46,37,96,.85)";g.lineWidth=5;g.lineJoin="round";g.lineCap="round";g.beginPath();
  for(let i=0;i<=90;i++){const a=i*.32,r=18+i*1.15,x=128+Math.cos(a)*r*.86+Math.sin(i*1.7)*4,y=128+Math.sin(a)*r*.68+Math.cos(i*1.3)*4;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()})}
function pageMat(){return spriteMat("page",(g,w,h)=>{const p=[[10,14],[240,6],[246,300],[200,312],[150,300],[100,316],[50,302],[14,310]];
  g.fillStyle="#f3ead2";g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();
  g.save();g.clip();g.fillStyle="rgba(170,150,196,.28)";g.fillRect(16,10,8,h);g.restore();
  g.strokeStyle="rgba(96,80,140,.52)";g.lineWidth=2.2;for(let y=44;y<282;y+=18){g.beginPath();g.moveTo(34,y);g.lineTo(220+((y*13)%16),y+((y%3)-1));g.stroke()}
  g.strokeStyle="rgba(110,92,150,.7)";g.lineWidth=5;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.stroke();
  g.strokeStyle="rgba(40,32,84,.65)";g.lineWidth=2;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.stroke()})}
function quillMat(){return spriteMat("quill",(g,w,h)=>{const p=[[48,10],[80,90],[70,230],[50,330],[30,230],[18,90]];
  g.fillStyle="rgba(240,236,252,.96)";g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();
  g.save();g.clip();g.strokeStyle="rgba(126,108,172,.6)";g.lineWidth=2.4;for(let i=0;i<9;i++){g.beginPath();g.moveTo(10,60+i*30);g.lineTo(90,30+i*30);g.stroke()}g.restore();
  g.strokeStyle="rgba(40,32,84,.9)";g.lineWidth=3.4;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.stroke();
  g.strokeStyle="rgba(30,24,66,.95)";g.lineWidth=5;g.beginPath();g.moveTo(48,26);g.lineTo(48,376);g.stroke()})}
function booksMat(){return spriteMat("books",(g,w,h)=>{let x=12;const cols=["#c0504a","#4a7ac0","#e0a84a","#5aa06a","#8a5ac0","#d07aa0"];
  cols.forEach((c,i)=>{const bw=30+(i*7)%10,bh=118+(i*23)%52;g.fillStyle=c;g.fillRect(x,h-bh,bw,bh);g.strokeStyle="rgba(30,24,66,.85)";g.lineWidth=4;g.strokeRect(x,h-bh,bw,bh);
    g.fillStyle="rgba(248,232,176,.85)";g.fillRect(x+4,h-bh+18,bw-8,5);g.fillRect(x+4,h-26,bw-8,5);x+=bw+3})})}

/* ---------- 소품: 큰 잉크병 · 만년필 촉 (남보라 잉크 유리 + 은보라 촉) ---------- */
function inkBottleGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.66,.58,1.75,18,1,true).translate(0,.875,0),"#2a2466","#7a72c8",0,1.75));
  g.push(paint(new T.CylinderGeometry(.30,.66,.42,18,1,true).translate(0,1.96,0),"#4a4496","#928ae0",1.75,2.17));
  g.push(paint(new T.CylinderGeometry(.27,.30,.44,16,1,true).translate(0,2.39,0),"#5a54a6","#a29aea",2.17,2.61));
  g.push(paint(new T.TorusGeometry(.285,.055,8,20).rotateX(Math.PI/2).translate(0,2.64,0),"#a49cda","#e8e2ff",2.58,2.70));
  g.push(paint(new T.CylinderGeometry(.24,.27,.30,14).translate(0,2.83,0),"#6a62b4","#c8c0f4",2.68,3.0));
  /* 종이 라벨 */
  g.push(paint(new T.CylinderGeometry(.655,.668,.62,18,1,true).translate(0,1.02,0),"#d8ccee","#f6f0ff",.71,1.33));
  g.push(paint(new T.OctahedronGeometry(.125,1).scale(.9,1.35,.35).translate(0,1.04,.652),"#1c1748","#3c3486",.9,1.2));
  return merge(g)}
function nibGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.34,.38,.14,14).translate(0,.07,0),"#6e66ac","#c8c0ee",0,.14));
  const LAT=[[0,0],[.18,.10],[.34,.50],[.37,1.00],[.33,1.45],[.24,1.90],[.13,2.35],[0,2.78]].map(p=>new T.Vector2(Math.max(.001,p[0]),p[1]));
  const blade=new T.LatheGeometry(LAT,12);blade.scale(1,1,.42);g.push(paint(blade,"#8a82c4","#f2edff",.1,2.78));
  g.push(paint(box(.60,.09,.16,0,.86,0),"#a8a0dc","#ece6ff",.8,.92));
  g.push(paint(box(.040,1.30,.07,0,1.92,.13),"#181440","#322a70",1.27,2.57));
  g.push(paint(new T.OctahedronGeometry(.085,1).scale(.9,.9,.35).translate(0,1.28,.14),"#181440","#322a70",1.2,1.36));
  return merge(g)}

/* ---------- 뒤 풍경 ---------- */
function gy(x,z){const d=-z;let h=-1.62+.11*Math.sin(x*.23+z*.41)+.06*Math.sin(x*.51-z*.27+1.2);
  h+=smooth(4,18,d)*.30+smooth(16,42,d)*1.30;
  h+=smooth(3,16,d)*(.14*Math.sin(x*.25+.8)+.08*Math.sin(x*.54+2.1));
  h+=smooth(10,46,d)*(.30*Math.sin(x*.11+1.0)+.17*Math.sin(x*.29+.4));
  return h}

/* 소품 인스턴스: (텍스처 재질, 크기 비율 r=w/h) — layers 에 넣어 시차 이동 */
function spriteSet(key,mat,draw,list,o){if(!list.length)return null;const gg=new T.PlaneGeometry(1,1);
  const im=new T.InstancedMesh(gg,mat,list.length);im.name="inklook";im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;
  const d=new T.Object3D;list.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(0,p.ry||0,p.rz||0);d.scale.set(p.h*p.r,p.h,1);d.updateMatrix();im.setMatrixAt(i,d.matrix)});
  im.instanceMatrix.needsUpdate=true;draw(im);return im}

function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5404),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,motes:null,moteV:null,moteX:null,spin:[]};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:0,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 딥 남보라 → 보라 → 라벤더 + 번진 잉크 얼룩벽 + 종이결 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uStain:{value:lin(PAL.stain)},uPaper:{value:lin(PAL.paper)},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uStain;uniform vec3 uPaper;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.05,0.05,y));
k=mix(k,uMid,smoothstep(0.02,0.17,y));
k=mix(k,uTop,smoothstep(0.15,0.55,y));
/* 잉크 얼룩벽: 크게 번진 남보라 먹물 얼룩(위쪽일수록 짙다) */
float n1=sin(d.x*3.1+d.y*4.3+0.8+uT*0.004)+sin(d.z*4.4-d.y*2.2+1.6)*0.8+0.5*sin(d.x*7.0+d.z*5.0+2.0);
float bl=smoothstep(0.34,1.06,n1*0.29+0.50)*smoothstep(-0.02,0.17,y);
k=mix(k,uStain,bl*0.52);
float n1b=sin(d.x*6.3-d.y*3.4+2.1)+sin(d.z*5.6+d.y*5.2+0.3)*0.8;
k=mix(k,uStain,smoothstep(0.48,1.02,n1b*0.30+0.5)*0.26*smoothstep(0.02,0.24,y));
/* 옅은 종이 물감 번짐 */
float n2=sin(d.x*5.2-d.y*3.1+2.2)+sin(d.z*3.6+d.y*5.1+0.4)*0.7;
k=mix(k,uPaper,smoothstep(0.58,1.16,n2*0.30+0.5)*0.22*smoothstep(0.0,0.20,y));
/* 종이결 */
k*=.972+.056*h21(floor(gl_FragCoord.xy*0.6));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="inklook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* ---------- 제도판 바닥: 연보라 화지가 먼 곳으로 갈수록 라벤더 안개에 녹는다 ---------- */
  {const x0=-40,x1=L.W+44,NX=Math.round((x1-x0)/1.0),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28.5,-36,-45,-56];
    const pos=[],ix=[];
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const gm=new T.MeshLambertMaterial({color:0xffffff});
    gm.onBeforeCompile=sh=>{sh.uniforms.uK1={value:lin("#a092cc")};sh.uniforms.uK2={value:lin("#b4a7d8")};sh.uniforms.uK3={value:lin("#cfc3ea")};sh.uniforms.uInk={value:lin("#5a4e9a")};sh.uniforms.uPaper={value:lin("#e2d8f4")};sh.uniforms.uHaze={value:HZC};
      sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uK1;uniform vec3 uK2;uniform vec3 uK3;uniform vec3 uInk;uniform vec3 uPaper;uniform vec3 uHaze;\nfloat gh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}")
        .replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat n1=sin(q.x*.33+q.y*.21)+sin(q.y*.47-q.x*.16+1.4)+0.6*sin(q.x*.83+q.y*.61);\nvec3 c=mix(uK1,uK2,clamp(.5+.5*sin(q.x*.15+q.y*.31),0.,1.));\nc=mix(c,uPaper,smoothstep(.65,1.25,n1)*.16);\nc=mix(c,uInk,smoothstep(0.95,1.45,sin(q.x*.21-q.y*.17+2.4)+0.5*sin(q.y*.55))*0.20);\nc*=1.0+.03*sin((q.x+q.y*.6)*3.1);\nfloat gr=gh(floor(q*30.0));c*=0.95+.095*gr;\n/* 원고지 가로줄 결 */\nfloat rl=smoothstep(0.03,0.0,abs(fract(q.y*1.1+0.2)-0.5)-0.485);\nc=mix(c,c*1.12,rl*0.28);\nc=mix(c,uK3,smoothstep(8.0,26.0,-q.y)*0.55);\nc=mix(c,uHaze,smoothstep(24.0,48.0,-q.y)*0.94);\ndiffuseColor.rgb*=c;}")};
    gm.customProgramCacheKey=()=>"inktable";
    const gmMesh=new T.Mesh(g,gm);gmMesh.name="inklook";gmMesh.receiveShadow=true;gmMesh.frustumCulled=false;W3.group.add(gmMesh);S.ground=gmMesh}

  /* ---------- 원작 잉크 얼룩·끄적임·원고지·깃펜·책 (먼 것일수록 느리게 따라오는 시차 레이어) ---------- */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const flat=x=>{const a=solidTop(x-.55),b=solidTop(x),c=solidTop(x+.55);return(a===b&&b===c)?b:-1};
  const arena=L.arena;

  /* 1) 먹물 별모양 얼룩: 하늘 위쪽을 덮고, 무대 뒤에도 크게 하나. 보스가 나는 중간대는 밝게 비워 둔다 */
  {const list=[];for(let x=-8;x<L.W+12;x+=8.5+R()*7){const inArena=arena&&x>arena.x0-2&&x<arena.x1+2;
      const hi=inArena||R()<.62;const y=inArena?11.5+R()*3:hi?10+R()*6.5:6.4+R()*2.6;const h=hi?4.4+R()*3.4:2.4+R()*1.6;
      list.push({x,y,z:-50-R()*10,h,r:1,rz:R()*6.28,ry:(R()-.5)*.5})}
    const im=spriteSet("splat",inkSplatMat(),()=>{},list,{});if(im){const grp=new T.Group();grp.name="inklook";grp.add(im);addLayer(grp,.87,0,.34);S.splatIm=im;S.splatL=list}
    /* 무대 뒤 고정 큰 얼룩 3장 (시차 없음: 무대 자리 그대로) */
    if(arena){const al=[[arena.x0+5,11.4,-8.5,5.4,0.4],[arena.x0+13,12.6,-9.5,6.2,1.1],[arena.x1-5,10.4,-8,4.6,2.3]].map(([x,y,z,h,rz])=>({x,y,z,h,r:1,rz,ry:0}));
      const am=spriteSet("splat",inkSplatMat(),()=>{},al,{});if(am){am.name="inklook";S.group.add(am)}}}

  /* 2) 끄적임 선 */
  {const list=[];const n=low?5:9;for(let i=0;i<n;i++){const x=-8+R()*(L.W+16);list.push({x,y:8.5+R()*6.5,z:-40-R()*6,h:2.8+R()*2.2,r:1,rz:R()*6.28,spin:(R()<.5?-1:1)*(.10+R()*.08)})}
    const im=spriteSet("scrib",inkScribMat(),()=>{},list,{});if(im){const grp=new T.Group();grp.name="inklook";grp.add(im);addLayer(grp,.90,0,.36);S.scribIm=im;S.scribL=list}}

  /* 3) 원고지(줄친 종이): 지면 뒤쪽에 드문드문, 무대 양옆에 큰 장 */
  {const list=[];for(let x=4.2;x<L.W-5;x+=10+R()*7){const z=-9.2+R()*3.4,h=3.4+R()*2.2;
      if(arena&&x>arena.x0-3&&x<arena.x1+3)continue;
      list.push({x,y:gy(x,z)+h/2-.15,z,h,r:256/320,ry:(R()-.5)*.36,rz:(R()-.5)*.10})}
    const im=spriteSet("page",pageMat(),()=>{},list,{});if(im){const grp=new T.Group();grp.name="inklook";grp.add(im);addLayer(grp,.955,0,.42)}
    /* 무대 옆 고정 원고지 두 장 */
    if(arena){const al=[{x:arena.x0-4.5,y:2+2.3,z:-5.5,h:4.6,r:256/320,ry:.16,rz:.03},{x:arena.x1+2.5,y:2+2.1,z:-6,h:4.2,r:256/320,ry:-.18,rz:-.04}];
      const pm=spriteSet("page",pageMat(),()=>{},al,{});if(pm){pm.name="inklook";S.group.add(pm)}}}

  /* 4) 깃펜 깃털: 지면 바로 뒤(z=-2.2~-1.7)에 세워 둔 깃털 */
  {const list=[];for(let x=4.4;x<L.W-4;x+=12+R()*8){const top=flat(x);if(top!==2)continue;
      if(arena&&x>arena.x0-3&&x<arena.x1+3)continue;
      const h=2.2+R()*.9,z=-1.35+R()*.55;list.push({x,y:top-.10+h/2,z,h,r:96/384,ry:(R()-.5)*.4,rz:(R()-.5)*.30})}
    const im=spriteSet("quill",quillMat(),()=>{},list,{});if(im){const grp=new T.Group();grp.name="inklook";grp.add(im);addLayer(grp,.985,0,.46)}}

  /* 5) 무대 책 줄 (원작 arena: books 세 줄) */
  if(arena){const list=[];[4,12,20].forEach((dx,i)=>{list.push({x:arena.x0+dx,y:2+.65,z:-1.72,h:1.3,r:256/192,ry:0,rz:0})});
    const im=spriteSet("books",booksMat(),()=>{},list,{});if(im){im.name="inklook";S.group.add(im)}}

  /* 6) 무대 양옆 뒤쪽: 커다란 잉크병(왼) · 만년필 촉(오, 화면 안에 온전히 들어오게 안쪽으로) */
  if(arena){
    const ornM=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.16,envMapIntensity:.55});
    const bx=arena.x0+7.3,rx=arena.x1-9.55;
    const bottle=new T.Mesh(inkBottleGeo(),ornM);bottle.name="inklook";bottle.position.set(bx,2.0,-.5);bottle.rotation.y=-.12;bottle.scale.setScalar(1.02);bottle.frustumCulled=false;W3.group.add(bottle);S.bottle=bottle;
    const nib=new T.Mesh(nibGeo(),ornM);nib.name="inklook";nib.position.set(rx,2.0,-.5);nib.rotation.y=.10;nib.scale.setScalar(.98);nib.frustumCulled=false;W3.group.add(nib);S.nib=nib;S.nibX=rx;
  }

  /* 7) 떠다니는 종이 가루·먼지 (아주 느리게 위로) */
  {const nM=low?36:84,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM);
    const cols=["#f4ecff","#e2d4ff","#d0c2f4","#fff6ee"].map(lin);
    for(let i=0;i<nM;i++){const x=-8+R()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=1.8+R()*10.5;pos[i*3+2]=-.9-R()*6.2;
      const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0020+R()*.0030}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.30,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name="inklook";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;}
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 보라 종이 블록 + 연보라 띠 + 보라 물방울 무늬 + 남보라 먹선 (원작 inkb #9a90b8/#4a4070/#c8c0dc) */
  const wall=blockMat({a:V("#7e77aa"),b:V("#706aa0"),c:V("#938cc0"),band:V("#cfc3ec"),band2:V("#a99bd6"),dot:V("#4e4488"),ink:V("#211b4c"),gap:V("#151238"),w:1,h:1},"wall");
  const brick=blockMat({a:V("#7a73a6"),b:V("#6c669c"),c:V("#8f88bc"),band:V("#cfc3ec"),band2:V("#a99bd6"),dot:V("#4e4488"),ink:V("#211b4c"),gap:V("#151238"),w:1,h:1},"brick");
  S.mats=[wall,brick];
  W3.group.traverse(o=>{if(o.name==="inklook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}});
  /* 연보라 화지 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.10,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 벽돌 블록 → 보라 종이 물방울 블록 (Q 블록은 그대로) */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=brick}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 원고지 띠 판 + 남보라 끝 */
  const movT=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#efe6d0";g.fillRect(0,0,256,64);
    g.strokeStyle="rgba(96,80,140,.55)";g.lineWidth=2;for(let y=13;y<60;y+=9){g.beginPath();g.moveTo(30,y);g.lineTo(226+(y%5),y);g.stroke()}
    g.fillStyle="rgba(160,142,190,.30)";g.fillRect(0,0,20,64);g.fillRect(236,0,20,64);
    g.fillStyle="#3a3176";g.fillRect(0,0,256,6);g.fillRect(0,58,256,6);
    g.strokeStyle="#211b4c";g.lineWidth=4;g.strokeRect(2,2,252,60);
    /* 가운데 잉크 방울 무늬 */
    g.fillStyle="#2a2466";g.beginPath();g.moveTo(128,16);g.lineTo(144,32);g.lineTo(128,48);g.lineTo(112,32);g.closePath();g.fill();
    g.fillStyle="#8a80cc";g.beginPath();g.arc(124,29,3.5,0,6.3);g.fill();
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.86,metalness:0,envMapIntensity:.22});
  const endM=A.std({color:lin("#3a3176"),roughness:.5,metalness:.12,envMapIntensity:.4});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=endM})});
  /* 벽 등불이 있으면 은은하게 */
  W3.lightSpots.forEach(s=>s.i*=.30);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.horizon);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#ece4ff"));LT.moon.intensity=1.18;
  LT.hemi.color.copy(lin("#e4d8ff"));LT.hemi.groundColor.copy(lin("#8a7cb4"));LT.hemi.intensity=.56;
  LT.amb.color.copy(lin("#b8a8f0"));LT.amb.intensity=.22;
  LT.key.color.copy(lin("#fff2e4"));LT.key.intensity=.30;
  LT.rim.color.copy(lin("#d6c4ff"));LT.rim.intensity=.72;
  A.renderer.toneMappingExposure=.98}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 화지 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 얼룩·끄적임을 아주 천천히 돌리고 먼지를 올린다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  /* 얼룩·끄적임 아주 느린 회전(무대 점 없음) */
  const spinSet=(im,list,dur)=>{if(!im||!list)return;const d=new T.Object3D;for(let i=0;i<list.length;i++){const p=list[i];if(!p.spin)continue;d.position.set(p.x,p.y,p.z);d.rotation.set(0,p.ry||0,p.rz+p.spin*t);d.scale.set(p.h*p.r,p.h,1);d.updateMatrix();im.setMatrixAt(i,d.matrix)}im.instanceMatrix.needsUpdate=true};
  spinSet(S.scribIm,S.scribL);spinSet(S.splatIm,S.splatL);
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];if(a[i*3+1]>12.6)a[i*3+1]=1.7;if(a[i*3]>cx+26)a[i*3]-=52;if(a[i*3]<cx-26)a[i*3]+=52}
    S.motes.geometry.attributes.position.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+12;A.scene.fog.far=cam.d+70;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[.99,.99,1.03],sat:1.04,con:1.05,vig:.15,bl:.15,th:.95,lift:[.002,.002,.010]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 잉크 드래곤 화실 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
