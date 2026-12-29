/* 지금 바로 점프 — 월드 6 '네온 골목'(테마 skyneon, id 6-3 · uid sky-3) 전용 새 그림체 (기본 켜짐)
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - js/jump-star-look.js 가 만든 window.JUMPLOOK 체인을 한 겹 더 감싸, 6-3 에서만 이 모듈이 그린다.
     다른 무대(6-1·6-2·6-4·S-2·E-* 등)에는 개입하지 않고 앞 모듈들에 그대로 넘긴다.
   - 보이는 모양만 바꾼다. 타일·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 한 줄도 건드리지 않는다.
   - 비주얼: 어두운 남색-보라 밤하늘 위 포근하고 선명한 코지 네온 시티(동화·미니어처 야경 톤).
     큰 달과 별·옅은 구름 띠, 겹겹이 물러나는 빌딩 실루엣 세 겹(먼 스카이라인·중경·동네 상가)과 따뜻한 창문,
     부드러운 안개 세 겹, 반짝이는 네온 간판 포인트, 가로등·화분·입간판·전구 줄이 늘어선 젖은 골목 바닥(빛 반사 끌기).
     발판: 밤빛 보랏빛 둥근 조약돌 + 등불 맞은 크림빛 처마 덮개(발판·캐릭터 가독성 최우선).
   - 2-1 피드백 반영: 떠 보이는 밑동·부유 조각·네모난 평행 띠·과한 타일 이음새 없음. 모든 소품은 바닥에 접지.
   - iOS OOM/모바일 성능 안전: 새 PointLight 없음(게임의 빛 풀 lightSpots 만), 그림 파일 없음(캔버스 텍스처 최대 96px),
     low 모드에서 창문·소품·분할 수를 줄인다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};
/* 6-3 한 무대에만: id 가 "6-3" 이고 테마가 skyneon 인 sky 월드 스테이지. 다른 월드 6 무대와 겹치지 않는다 */
const is63=def=>!!def&&def.id==="6-3"&&def.theme==="skyneon"&&def.wk==="sky";

function make(A){
const on=def=>ON&&is63(def);
/* 달: 오른쪽 위 앞. 그림자·원경 하이라이트 방향이 같은 쪽을 본다 */
const SUN=[9.5,7.2,5.0];
/* 하늘 돔 안에서 달이 보이는 방향(원점=돔 중심): 상단 별 바·우상단 '낮음' 버튼을 피해 아래·안쪽(왼쪽) 빈 하늘로 */
const MOON=[-0.014,0.116,-0.993];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#0c1150",skyMid:"#1d2272",skyLow:"#44399c",skyHor:"#8a5fae",glow:"#e89a90",moon:"#fff3d8",haze:"#4a3a86",hazeWarm:"#8a5a9a",lit:"#d8c8ff",shade:"#8f82c8"};
const HZC=lin(PAL.haze);
const WIN_WARM=["#ffd88f","#ffc97a","#ffe3ad","#ffb96e"];
const WIN_COOL=["#8fe9e0","#ff9ec6","#b7a4ff","#9fd6ff"];
const SIGN_COL=["#ffd77a","#ff9bc6","#8fe9e4","#b8a2ff"];
let S=null;
const texs={};

/* ---------- 작은 도구 (1-1 새 그림체의 merge/paint/field 문법) ---------- */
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
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const cyl=(rt,rb,h,seg,open)=>new T.CylinderGeometry(rt,rb,h,seg||8,1,!!open);
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];
/* 같은 모양을 폭 W 칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||26,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color,par=o.parent||S.group;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook63";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k===undefined?1:p.k))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;if(o.noCull)m.frustumCulled=false;par.add(m);out.push(m)});
  return out}
/* 합쳐 그리기: 작은 모양을 자리마다 복사해 붙이고 하나의 메시로 모은다(그림자·발광 등 재질이 다르면 따로) */
function stamp(geo,list,out){const d=new T.Object3D;for(let i=0;i<list.length;i++){const p=list[i],g=geo.clone();d.position.set(p.x,p.y,p.z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();g.applyMatrix4(d.matrix);out.push(g)}return out}
function oneMesh(list,mat,o){if(!list.length)return null;const m=new T.Mesh(merge(list),mat);m.name="skylook63";m.frustumCulled=false;if(o&&o.renderOrder!==undefined)m.renderOrder=o.renderOrder;if(o&&o.parent)(o.parent).add(m);else S.group.add(m);return m}
function signQuads(list,tex){const pos=[],uv=[],idx=[];list.forEach(p=>{const s=p.s||1,a=p.a||0,c=Math.cos(a),sn=Math.sin(a),hw=s/2,b=pos.length/3;
  [[-hw,-hw],[hw,-hw],[hw,hw],[-hw,hw]].forEach(q=>{const dx=q[0],dy=q[1];pos.push(p.x+dx*c,p.y+dy,p.z-dx*sn)});uv.push(0,0,1,0,1,1,0,1);idx.push(b,b+1,b+2,b,b+2,b+3)});
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,depthWrite:false,fog:false}));m.name="skylook63";m.frustumCulled=false;return m}
/* 바닥을 돌는 빛 반사: 가로등·간판 아래 젖은 길에 번지는 둥근 빛웅덩이 (가산 혼합) */
function groundPools(list){if(!list.length)return null;const pos=[],uv=[],col=[],idx=[],c=new T.Color;
  list.forEach(p=>{const sx=p.w||2.4,sz=p.h||1.3,b=pos.length/3;
    [[-sx/2,-sz/2],[sx/2,-sz/2],[sx/2,sz/2],[-sx/2,sz/2]].forEach(q=>pos.push(p.x+q[0],p.y,p.z+q[1]));
    uv.push(0,0,1,0,1,1,0,1);c.copy(lin(p.col)).multiplyScalar(p.k===undefined?.5:p.k);for(let i=0;i<4;i++)col.push(c.r,c.g,c.b);
    idx.push(b,b+2,b+1,b,b+3,b+2)});
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:glowTex(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide}));m.name="skylook63";m.frustumCulled=false;m.renderOrder=1;return m}
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.3,"rgba(255,255,255,.58)");q.addColorStop(.65,"rgba(255,255,255,.14)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}
function haloPoints(list,size,op){if(!list||!list.length)return null;const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3),c=new T.Color;
  list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];c.copy(lin(p[3])).multiplyScalar(p[4]||1);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({map:glowTex(),size:size,sizeAttenuation:true,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:op||.6});
  const q=new T.Points(g,m);q.name="skylook63";q.frustumCulled=false;return q}

/* 창문 네모 하나를 배열에 밀어 넣는다 (앞면 +z) */
function pushWin(o,x,y,w,h,z,col,k){
  const c=lin(col);if(k!==undefined)c.multiplyScalar(k);const n=o.p.length/3;
  o.p.push(x-w/2,y-h/2,z, x+w/2,y-h/2,z, x+w/2,y+h/2,z, x-w/2,y+h/2,z);
  for(let i=0;i<4;i++)o.c.push(c.r,c.g,c.b);
  o.i.push(n,n+1,n+2,n,n+2,n+3);
}
function winMesh(o){if(!o.p.length)return null;const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(o.p,3));g.setAttribute("color",new T.Float32BufferAttribute(o.c,3));g.setIndex(o.i);
  return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}))}

/* ---------- 재질 ---------- */
/* 조약돌: 세상 좌표로 바로 그려 칸마다 무늬가 되풀이되지 않는다. 멀면 고른 색으로 녹여 반짝임을 막는다 */
function stoneMat(o,key){const m=A.std({color:16777215,roughness:.93,envMapIntensity:.22,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.86+0.34*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.024;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.12);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.035,-0.045),hs,0.12)-lbox(lp-vec2(0.035,-0.045),hs,0.12);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.76,lh(id+7.0))*0.72);st*=0.88+0.24*lh(id+13.0);
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"lookstone63"+(key||"");return m}
/* 먼 풍경: 달 쪽 면만 밝히고 아래부터 밤 안개(보랏빛)를 채운다. 오른쪽(달 쪽)이 살짝 따뜻하다 */
function silMat(o){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uMoon:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit||PAL.lit)},uShade:{value:lin(o.shade||PAL.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uWarm:{value:lin(o.warm||PAL.hazeWarm)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uMoon;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uWarm;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.35,0.80,dot(n,uMoon));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uWarm,smoothstep(-0.9,0.9,vX)*0.30);
float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
/* 부드러운 안개 띠: 아래가 짙고 위로 사라지는 수평 띠 */
function mistMat(col,op){return new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uC:{value:lin(col)},uOp:{value:op}},
  vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:`uniform vec3 uC;uniform float uOp;varying vec2 vU;void main(){float a=smoothstep(0.0,0.16,vU.y)*pow(1.0-vU.y,1.5)*uOp;gl_FragColor=vec4(uC,a);
#include <encodings_fragment>
}`})}

/* ---------- 네온 간판 그림(96x96 캔버스): 별 · 컵 · 초승달 · 음표 ---------- */
function signTex(kind){return tex("s63sign"+kind,96,96,(g,w,h)=>{
  g.clearRect(0,0,w,h);g.lineCap="round";g.lineJoin="round";
  if(kind===0){g.shadowColor="#ffc95a";g.shadowBlur=12;g.strokeStyle="#ffe7a4";g.fillStyle="#ffe7a4";g.lineWidth=6;
    g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?15:34,x=48+Math.cos(a)*r,y=50+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.stroke();
    g.shadowBlur=0;g.beginPath();g.arc(48,50,5,0,6.2832);g.fill()}
  else if(kind===1){g.shadowColor="#ff7fb4";g.shadowBlur=12;g.strokeStyle="#ffc0dc";g.lineWidth=6;
    g.beginPath();g.moveTo(20,36);g.lineTo(62,36);g.lineTo(62,70);g.quadraticCurveTo(62,78,54,78);g.lineTo(28,78);g.quadraticCurveTo(20,78,20,70);g.closePath();g.stroke();
    g.beginPath();g.arc(64,53,12,-1.25,1.25);g.stroke();
    g.lineWidth=4;g.beginPath();g.moveTo(32,26);g.quadraticCurveTo(27,20,32,14);g.stroke();g.beginPath();g.moveTo(46,26);g.quadraticCurveTo(41,20,46,14);g.stroke()}
  else if(kind===2){g.shadowColor="#5fd8ff";g.shadowBlur=12;g.fillStyle="#aef0ff";
    g.beginPath();g.arc(48,48,33,Math.PI*0.28,Math.PI*1.72,false);g.arc(62,48,24,Math.PI*1.5,Math.PI*0.5,true);g.closePath();g.fill();
    g.shadowBlur=0;g.fillStyle="#ffffff";g.beginPath();g.arc(30,36,3.4,0,6.2832);g.fill()}
  else{g.shadowColor="#9a7cff";g.shadowBlur=12;g.strokeStyle="#cbbaff";g.fillStyle="#cbbaff";g.lineWidth=6;
    g.beginPath();g.ellipse(38,70,11,8,-0.3,0,6.2832);g.fill();g.beginPath();g.moveTo(48,68);g.lineTo(48,26);g.stroke();
    g.beginPath();g.moveTo(48,26);g.quadraticCurveTo(64,30,66,48);g.stroke()}
})}

/* ---------- 발판 덮개: 등불 맞은 크림빛 처마 석재(앞 모서리가 둥글게 말린다) ---------- */
const CAPC={topA:"#ffe2b8",topB:"#fff0d4",hi:"#ffecc6",rim:"#ffd89c",lip:"#f2b680",shade:"#b08292",under:"#5a4894"};
function capGeo(){const rows=[
  [-.66,.040,0,1,0,CAPC.topA],[-.2,.056,0,1,0,CAPC.topA],[.26,.056,0,1,0,CAPC.topB],[.50,.050,0,.92,.39,CAPC.hi],
  [.60,.036,0,.6,.8,CAPC.rim],[.665,.010,0,.18,1,CAPC.lip],[.678,-.030,0,-.08,1,CAPC.lip],[.664,-.070,0,-.55,.84,CAPC.shade],[.63,-.088,0,-1,0,CAPC.under]];
  const pos=[],nor=[],col=[],idx=[],c=new T.Color;
  rows.forEach(q=>{pos.push(-.5,q[1],q[0], .5,q[1],q[0]);nor.push(q[2],q[3],q[4], q[2],q[3],q[4]);c.copy(lin(q[5])).multiplyScalar(1.22);col.push(c.r,c.g,c.b,c.r,c.g,c.b)});
  for(let i=0;i<rows.length-1;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
const capZero=new T.Matrix4().makeScale(0,0,0);
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* ---------- 소품 모양: 가로등 · 화분 정원수 · 조약돌·네온 파편 ---------- */
function lampGeo(){const g=[];
  g.push(paint(cyl(.09,.15,.26,6).translate(0,.13,0),"#181540","#342c68",0,.26));
  g.push(paint(cyl(.042,.058,2.5,6).translate(0,1.5,0),"#1b1848","#3b3276",.26,2.75));
  g.push(paint(cyl(.12,.055,.13,6).translate(0,2.8,0),"#221e54","#463c84",2.74,2.88));
  g.push(paint(new T.ConeGeometry(.24,.2,6).translate(0,3.24,0),"#1e1a4e","#43397e",3.12,3.34));
  return merge(g)}
function lampGlobeGeo(){const g=new T.OctahedronGeometry(.2,1);g.scale(1,1.2,1);g.translate(0,3.02,0);return paint(g,"#ffb05c","#fff4cf",2.76,3.26)}
function potGeo(){const g=[];
  g.push(paint(cyl(.30,.24,.46,8).translate(0,.23,0),"#4a3a90","#8270cc",0,.46));
  g.push(paint(new T.TorusGeometry(.30,.045,5,12).rotateX(Math.PI/2).translate(0,.46,0),"#8a78d0","#c6b8f6",.41,.51));
  g.push(paint(cyl(.04,.055,.52,5).translate(0,.7,0),"#27225a","#4a408a",.46,.95));
  return merge(g)}
function leafGeo(){return merge([paint(ball(.33,0,1.08,0,1,.92),"#2a6a72","#68c0a8",.74,1.42),paint(ball(.25,-.2,1.34,.05,1,.9),"#2e7478","#72c6ae",1.08,1.6),paint(ball(.23,.2,1.38,-.04,1,.9),"#2e7478","#72c6ae",1.14,1.62)])}
function stoneBitGeo(){return merge([paint(ball(.10,0,.05,0,-1,.62),"#3a2f78","#6a58b4",0,.12),paint(ball(.065,.15,.04,.05,-1,.6),"#443690","#7a6cc4",0,.08)])}
function shardGeo(){const gs=[];[[0,.11,0,.085,.24],[.1,.07,.03,.06,.17],[-.08,.06,-.03,.055,.14]].forEach(([x,y,z,r,h])=>{const g=new T.OctahedronGeometry(r);g.scale(1,h/r*.8,1);g.translate(x,y+h*.4,z);gs.push(g)});
  return merge(gs.map(g=>paint(g,"#ff9ad0","#b8f4ff",0,.34)))}

/* ---------- 하늘: 남색 → 보라 → 자줏빛 지평선, 오른쪽 위 큰 달 ---------- */
function buildSky(W3,low){
  const U={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uGlow:{value:lin(PAL.glow)},uMoon:{value:lin(PAL.moon)},uS:{value:new T.Vector3(...MOON).normalize()},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,low?20:28,low?12:16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uMoon;uniform vec3 uS;uniform float uT;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.045,0.015,y));
k=mix(k,uMid,smoothstep(0.015,0.075,y));
k=mix(k,uTop,smoothstep(0.06,0.17,y));
k=mix(k,uLow,smoothstep(0.02,-0.35,y)*0.7);
float q=max(dot(d,uS),0.0);
k+=uGlow*(pow(q,34.0)*0.004+pow(q,160.0)*0.025);
k=mix(k,uGlow,pow(q,26.0)*0.010);
float disk=smoothstep(0.99942,0.99966,q);
float mott=0.93+0.05*sin(d.x*95.0+d.y*60.0)*sin(d.x*41.0-d.y*85.0+1.3)+0.04*sin(d.y*150.0+d.x*30.0);
vec3 mc=uMoon*mott;
k=mix(k,mc,disk);
float c1=sin(d.x*5.0+d.y*22.0+uT*0.012)+sin(d.x*9.0+d.y*37.0-uT*0.008);
float cl=smoothstep(0.85,1.5,c1)*smoothstep(-0.02,0.06,y)*(1.0-smoothstep(0.10,0.26,y));
k=mix(k,uLow,cl*0.16);
float c2=sin(d.x*3.0-d.y*17.0+2.1+uT*0.009)+sin(d.x*7.0-d.y*29.0+0.4);
float cl2=smoothstep(0.9,1.6,c2)*smoothstep(0.05,0.12,y)*(1.0-smoothstep(0.20,0.36,y));
k=mix(k,uMid,cl2*0.2);
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="skylook63";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=U;
  /* 별: 하늘 돔을 따라다니며 반짝인다 */
  const N=low?84:170,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(311);
  for(let i=0;i<N;i++){const az=(r()-.5)*.72,el=.02+r()*.36,rr=112;p[i*3]=Math.sin(az)*Math.cos(el)*rr;p[i*3+1]=Math.sin(el)*rr-2;p[i*3+2]=-Math.cos(az)*Math.cos(el)*rr;sd[i]=r()}
  const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()}},
    vertexShader:`attribute float aSeed;uniform float uT;varying float vA;void main(){vA=.30+.70*pow(.5+.5*sin(uT*(.7+1.5*aSeed)+aSeed*40.0),2.0);vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp((8.0+17.0*aSeed)/max(1.0,-mv.z)*16.0,1.4,6.5);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uGlow;varying float vA;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);gl_FragColor=vec4(vec3(.94,.92,1.0)*t.rgb,t.a*vA*1.9);}`});
  const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=-49;pts.name="skylook63";W3.group.add(pts);S.dots=pts;S.dotM=pm;
}

/* ---------- 원경: 먼 능선 한 줄 ---------- */
function ridgeBand(L,R,low){
  const x0=-80,x1=L.W+84,step=low?3.4:2.2,NX=Math.ceil((x1-x0)/step),gs=[];
  /* 동화책 먼 산처럼 완만한 봉우리 능선 */
  const prof=[];const seg=Math.max(4,Math.round((x1-x0)/12));
  for(let i=0;i<seg;i++){const cx=x0+R()*(x1-x0),w=9+R()*15,h=4+R()*6;prof.push([cx,w,h])}
  const topAt=x=>{let h=0;for(let i=0;i<prof.length;i++){const p=prof[i],u=(x-p[0])/p[1];if(u>-1&&u<1){const q=Math.cos(u*1.5708),v=p[2]*q*q;if(v>h)h=v}}return h};
  const pos=[],col=[],ix=[],lo=lin("#2a2464"),hi=lin("#3c3180");
  for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,y=5+topAt(x)*1.15;pos.push(x,-16,-104,x,y,-104);col.push(lo.r,lo.g,lo.b,hi.r,hi.g,hi.b)}
  for(let i=0;i<NX;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
  gs.push(farTag(g,.0,.9,22));
  const m=new T.Mesh(merge(gs,FK),silMat({haze:"#3a2f7e",hazeWarm:"#6a4a92"}));m.name="skylook63";return m;
}

/* 빌딩 한 무리: o={shape,z,base,topRef,x0,x1,hMin,hMax,wMin,wMax,lo,hi,depth,seed,gap,win} */
function bandData(o){
  const R=rand(o.seed),low=o.low,gs=[],win={p:[],c:[],i:[],glow:[]},blds=[];
  let x=o.x0+R()*2.2;
  const FZ=o.z,D=o.depth,base=o.base,yRef=o.topRef;
  const sil=(g,lo,hi)=>gs.push(paint(g,lo||o.lo,hi||o.hi,base,yRef));
  while(x<o.x1){
    const w=o.wMin+R()*(o.wMax-o.wMin),h=o.hMin+R()*(o.hMax-o.hMin);let top=base+h,cw=w,roofGable=false;
    if(o.shape==="tower"){
      const t=R();
      sil(box(w,h,D).translate(x+w/2,base+h/2,FZ-D/2));
      if(t<.26){sil(box(w+.2,.3,D+.14).translate(x+w/2,top+.1,FZ-D*.54),"#2f266b","#473886")}
      else if(t<.5){const w2=w*.56,h2=w*.55+R()*w*.8;sil(box(w2,h2,D*.86).translate(x+w/2,top+h2/2,FZ-D*.43),"#31286e","#4a3a88");top+=h2;cw=w2;
        if(R()<.55)sil(box(w*.075,w*.7+R()*w*.5,w*.075).translate(x+w/2,top+w*.3,FZ-D*.43),"#2b2366","#423480")}
      else if(t<.70){const rr=w*.47,g=new T.SphereGeometry(rr,low?6:10,low?4:6,0,6.2832,0,1.5708);g.scale(1,.95,1);g.translate(x+w/2,top,FZ-D/2);sil(g,"#33296f","#4f3f8f");
        if(R()<.55)sil(box(.06,w*.45,.06).translate(x+w/2,top+rr*.92+w*.22,FZ-D/2),"#2a2263","#3f327b")}
      else if(t<.84){const cg=new T.ConeGeometry(w*.36,w*1.2,low?5:6);cg.translate(x+w/2,top+w*.6,FZ-D/2);sil(cg,"#352b74","#534394")}
      else{const w2=w*.66,h2=.5+R()*.5;sil(box(w2,h2,D*.8).translate(x+w/2,top+h2/2,FZ-D*.4),"#32296f","#4b3c8a")}
    } else if(o.shape==="mid"){
      const t=R();
      sil(box(w,h,D).translate(x+w/2,base+h/2,FZ-D/2));
      if(t<.3){sil(box(w+.22,.26,D+.14).translate(x+w/2,top+.12,FZ-D*.56),"#2a2360","#3e3280")}
      else if(t<.52){const w2=w*.6,h2=w*.5+R()*w*.6;sil(box(w2,h2,D*.85).translate(x+w/2,top+h2/2,FZ-D*.42),"#2b2464","#403484");top+=h2;cw=w2;
        if(R()<.45)sil(box(w*.08,w*.75+R()*w*.4,w*.08).translate(x+w/2,top+w*.3,FZ-D*.42),"#272058","#3b2f7a")}
      else if(t<.70){const rr=w*.44,g=new T.SphereGeometry(rr,low?6:9,low?4:5,0,6.2832,0,1.5708);g.scale(1,.9,1);g.translate(x+w/2,top,FZ-D/2);sil(g,"#2d2668","#443888")}
      else if(t<.86){const rx=w*.22,rh=w*.34;const tx=x+w/2+(R()-.5)*w*.3;
        sil(cyl(rx,rx,rh,low?7:9).translate(tx,top+.3+rh/2,FZ-D/2),"#272058","#3e327e");
        sil(new T.ConeGeometry(rx*1.12,rh*.5,low?6:8).translate(tx,top+.3+rh+rh*.22,FZ-D/2),"#2b2364","#43368a");
        sil(box(rx*1.4,.3,.3).translate(tx,top+.15,FZ-D/2),"#262056","#3a2e78")}
      else{const rw=box(w*.64,w*.64,D*.9);rw.rotateZ(Math.PI/4);rw.translate(x+w/2,top,FZ-D*.45);sil(rw,"#2b2464","#42368a")}
    } else {
      /* 동네 상가: 1~3층 낮은 집 (집마다 밤빛이 조금씩 다르다) */
      const v=R(),sLo=v<.34?"#1e1856":v<.68?"#241b60":"#1b1a50",sHi=v<.34?"#332a7e":v<.68?"#3c2c82":"#2f2a74";
      sil(box(w,h,D).translate(x+w/2,base+h/2,FZ-D/2),sLo,sHi);
      const tx=R();roofGable=tx<.35;
      if(tx<.35){const rw=box(w*.72,w*.72,D*.92);rw.rotateZ(Math.PI/4);rw.translate(x+w/2,base+h,FZ-D*.46);sil(rw,"#231d5a","#382f80")}
      else if(tx<.58){sil(box(w*.3,.7+R()*.6,D*.7).translate(x+w*(.3+R()*.4),base+h+.35,FZ-D*.35),"#241e5c","#3a3184");
        sil(box(.11,.7,.11).translate(x+w*.82,base+h+.35,FZ-D*.4),"#2a2364","#40368c")}
      else{sil(box(w+.16,.22,D+.12).translate(x+w/2,base+h+.08,FZ-D*.56),"#28215f","#3f3488")}
    }
    /* ----- 창문 격자 ----- */
    const ws=o.win, w0=x+(w-cw)/2, cols=Math.max(1,Math.floor((cw-ws.mx*2)/ws.cw)), y0=ws.y0!==undefined?ws.y0:(base+ws.botPad), rows=Math.max(0,Math.floor((base+h-y0-ws.topPad)/ws.rh));
    const ox=w0+ws.mx+(cw-ws.mx*2-((cols-1)*ws.cw+ws.ww))/2+ws.ww/2;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      if(R()>ws.dens)continue; if(low&&R()<.34)continue;
      const cool=R()<ws.accent;const col=(cool?WIN_COOL:WIN_WARM)[(R()*4)|0];const kk=.55+.4*R();
      const wx=ox+c*ws.cw,wy=y0+ws.wh/2+r*ws.rh;
      if(ws.two){/* 큰 창은 아래(따뜻한 불)/위(밝은 유리) 두 칸으로 나눠 유리창처럼 */
        pushWin(win,wx,wy-ws.wh*.24,ws.ww,ws.wh*.5,FZ+.075,col,kk*.82);
        pushWin(win,wx,wy+ws.wh*.25,ws.ww,ws.wh*.48,FZ+.075,col,kk*1.02);
      } else pushWin(win,wx,wy,ws.ww,ws.wh,FZ+.075,col,kk);
    }
    /* 상가 1층: 불 켜진 쇼윈도·문·차양 */
    if(o.shape==="shop"){
      blds.push({x0:x,x1:x+w,top:base+h+(roofGable?w*.34:0),mid:base+h});
      /* 촛윈도: 유리창 두~세 칸(세로으로 나섬) + 위는 밝고 아래는 따뜻한 불빛 */
      const sw=Math.min(cw-1.2,1.05+R()*.5),sx=x+cw/2+(R()-.5)*Math.max(0,cw-sw-1.1);      const wy0=1.52,wh=.84,np=low?2:(R()<.5?2:3),pg=.06,pw=(sw-pg*(np-1))/np;
      for(let q=0;q<np;q++){const px=sx-sw/2+pw/2+q*(pw+pg);
        pushWin(win,px,wy0+wh*.27,pw,wh*.54,FZ+.09,R()<.35?"#ffd68c":"#ffc87e",.86);
        pushWin(win,px,wy0+wh*.77,pw,wh*.46,FZ+.09,"#ffebba",1.02);}
      const dx=sx+(R()<.5?-1:1)*(sw/2+.38);
      if(dx>x+.3&&dx<x+cw-.3){pushWin(win,dx,1.52+.42,.5,.84,FZ+.09,"#ffcf94",.8);pushWin(win,dx,1.52+.66,.34,.36,FZ+.10,"#fff0c8",1.0)}
      /* 차양: 촛윈도 위에서 바깥으로 짧게 기우는 천막 */
      const ac=["#f08cb8","#f2b06a","#6fd4c4","#a390ee"][(R()*4)|0];
      const aw=box(sw+.34,.1,.62);aw.rotateX(-.58);aw.translate(sx,wy0+wh+.22,FZ+.30);gs.push(paint(aw,ac,"#ffe0c8",wy0+wh+.05,wy0+wh+.4));
      const lip=box(sw+.34,.13,.08);lip.translate(sx,wy0+wh-.03,FZ+.57);gs.push(paint(lip,"#ffe0c8","#fff4e4",wy0+wh-.1,wy0+wh+.05));
      win.glow.push({x:sx,y:wy0+wh*.5,z:FZ+.4,col:"#ffd694",k:.45});
    }
    x+=w+.25+R()*(o.gap===undefined?.7:o.gap);
  }
  return {gs,win,blds};
}

function buildBands(W3,L,low){
  const SP=[]; // 사인·광원 앵커(반사 끌기용) {x,y,z,col}
  /* (1) 먼 스카이라인: 높은 빌딩 숲, 색이 가장 밝고 안개에 잠긴다 */
  {const d=bandData({shape:"tower",low,z:-92,depth:1.8,base:-16,x0:-70,x1:L.W+72,seed:6301,hMin:19,hMax:29,wMin:1.5,wMax:3.2,lo:"#3a2f76",hi:"#5a4896",topRef:-16+30,gap:.35,
    win:{mx:.2,cw:.34,rh:.5,ww:.19,wh:.27,topPad:1.0,botPad:1.1,dens:low?.14:.24,accent:.16}});
   d.gs.forEach(g=>farTag(g,.12,.86,30));const m=new T.Mesh(merge(d.gs,FK),silMat({lit:"#e6d8ff",shade:"#9a8ad0",haze:"#5a4898"}));m.name="skylook63";m.frustumCulled=false;W3.group.add(m);S.layers.push({m,f:.90,x:0});
   const w=winMesh(d.win);if(w){w.name="skylook63";w.frustumCulled=false;W3.group.add(w);S.layers.push({m:w,f:.90,x:0})}}
  /* (2) 중경: 중간 높이 빌딩 + 물탱크·돔·첨탑, 간판 불빛 몇 점 */
  {const d=bandData({shape:"mid",low,z:-52,depth:2.0,base:-9,x0:-64,x1:L.W+66,seed:6302,hMin:11.0,hMax:15.2,wMin:1.7,wMax:3.3,lo:"#28205f",hi:"#3e3286",topRef:-9+15,gap:.4,
    win:{mx:.24,cw:.55,rh:.78,ww:.3,wh:.44,topPad:1.0,botPad:1.1,dens:low?.3:.52,accent:.24}});
   d.gs.forEach(g=>farTag(g,.05,.72,15));const m=new T.Mesh(merge(d.gs,FK),silMat({lit:"#c6b6f8",shade:"#786ab4",haze:"#3f3282"}));m.name="skylook63";m.frustumCulled=false;W3.group.add(m);S.layers.push({m,f:.76,x:0});
   const w=winMesh(d.win);if(w){w.name="skylook63";w.frustumCulled=false;W3.group.add(w);S.layers.push({m:w,f:.76,x:0})}
   /* 중경 간판: 작은 네온 막대·기둥 (발광 판만, 점광 없음) */
   const R=rand(6312),o={p:[],c:[],i:[]},n=low?9:16;
   for(let k=0;k<n;k++){const sx=-30+R()*(L.W+60),sy=3.4+R()*4.6,col=SIGN_COL[(R()*4)|0];
     if(R()<.5)pushWin(o,sx,sy,1.1+R()*.4,.2,-51.7,col,1.05);else pushWin(o,sx,sy,.24,.9+R()*.5,-51.7,col,1.05);
     SP.push({x:sx,y:sy,z:-51,col});}
   if(o.p.length){const gm=winMesh(o);gm.material.blending=T.AdditiveBlending;gm.material.transparent=true;gm.material.depthWrite=false;gm.renderOrder=0;gm.name="skylook63";gm.frustumCulled=false;W3.group.add(gm);S.layers.push({m:gm,f:.76,x:0})}}
  /* (3) 동네 상가(가까운 층): 2~3층 낮은 집, 불 켜진 쇼윈도·문·차양·간판 */
  {const d=bandData({shape:"shop",low,z:-24,depth:2.2,base:-4,x0:-36,x1:L.W+38,seed:6303,hMin:7.0,hMax:9.6,wMin:2.5,wMax:4.1,lo:"#1c1852",hi:"#2e2774",topRef:-4+9.5,gap:.22,
    win:{mx:.45,cw:.62,rh:.92,ww:.42,wh:.58,y0:2.95,topPad:.1,dens:low?.45:.78,accent:.14,two:1}});
   d.gs.forEach(g=>farTag(g,0,.42,10));const m=new T.Mesh(merge(d.gs,FK),silMat({lit:"#b6a4f0",shade:"#6a5ca8",haze:"#2e276e"}));m.name="skylook63";m.frustumCulled=false;   const grp=new T.Group();grp.add(m);W3.group.add(grp);S.layers.push({m:grp,f:.58,x:0});
   d.win.glow.forEach(g=>SP.push(g));
   const w=winMesh(d.win);if(w){w.name="skylook63";w.frustumCulled=false;grp.add(w)}
   /* 상가 간판 4종: 발광 아이콘 판을 인스턴스로 매단다 + 광망울 자리 */
   const R=rand(6323),byK=[[],[],[],[]];
   (d.blds||[]).forEach(b=>{
     const bw=b.x1-b.x0;if(bw<1.6||R()<.22)return;
     const s=.78+R()*.2,ymax=b.top-.10-s*.5;if(ymax<2.86)return;
     let k=(R()*4)|0;const hx=(b.x0+b.x1)/2+(R()-.5)*Math.min(.8,bw-1.2),y=Math.min(ymax,2.98+R()*.95);
     byK[k].push({x:hx,y,z:-24+.14,s,k:1});
     SP.push({x:hx,y,z:-23.2,col:SIGN_COL[k]});
   });
   byK.forEach((list,k)=>{if(!list.length)return;const sm=signQuads(list,signTex(k));grp.add(sm)});
  }
  return SP;
}

/* ---------- 골목 바닥(플랫폼 뒤): 젖은 밤 거리 + 네온 빛 반사 끌기 ---------- */
function gy(x,z){const d=-z;let h=1.50-.04*smooth(1,3,d)-.55*smooth(6,20,d);
  h+=.045*Math.sin(x*.37+z*.6)+.03*Math.sin(x*.9-z*.8+1.3);return h}
function buildStreet(W3,L,R,low,SP){
  const x0=-46,x1=L.W+46;
  /* 바닥 격자: 가까운 쪽은 촘촘하게, 먼 쪽은 성기게 */
  const zs=[-.985,-1.25,-1.6,-2.05,-2.6,-3.25,-4.0,-4.9,-6.0,-7.4,-9.2,-11.6,-14.8,-19.2,-25,-32];
  const NX=Math.round((x1-x0)/(low?2.4:1.35)),pos=[],col=[],ix=[],c=new T.Color,ca=lin("#2a2150"),cb=lin("#3a2d66"),cc=lin("#55418c");
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const n=.5+.3*Math.sin(x*.41+z*.6)+.2*Math.sin(x*.17-z*.33+2);c.copy(ca).lerp(cb,clamp(n,0,1));c.lerp(cc,.28*smooth(.55,1,.5+.5*Math.sin(x*.09-z*.15+1)));col.push(c.r,c.g,c.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  const ground=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;ground.name="skylook63";W3.group.add(ground);
  /* 골목 앞 절벽: 구덩이로 떨어지는 곳이 깊어 보이게 아래로 어둡게 */
  {const sk=new T.PlaneGeometry(x1-x0,7,1,3),sp=sk.attributes.position,sc=[],s1=lin("#2e2668"),s2=lin("#090818");
   for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+3.5)/7,5));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
   const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.56-3.5,-1.03);skirt.name="skylook63";W3.group.add(skirt)}
  /* 네온 반사 끌기: 간판·가로등 아래 젖은 골목에 길게 번지는 빛줄기 (가로 방향·세로 방향 모두 부드럽게 사라지는 가산 빛) */
  {const gp=[],gu=[],gc=[],gi=[];
   const addStreak=(x,z0,z1,w,col,k)=>{const steps=low?3:6,cc=lin(col);let prev=null;
     for(let i=0;i<=steps;i++){const t=i/steps,z=z0+(z1-z0)*t,ww=w*(.55+.85*t),y=gy(x,z)+.035;
       if(prev){const b=gp.length/3,kk=k*(1-t*.72);
         gp.push(prev[0],prev[1],prev[2], prev[3],prev[4],prev[5], x-ww,y,z, x+ww,y,z);
         gu.push(0,prev[6],1,prev[6],0,t,1,t);
         for(let q=0;q<4;q++)gc.push(cc.r*kk,cc.g*kk,cc.b*kk);
         gi.push(b,b+1,b+2,b+1,b+3,b+2)}
       prev=[x-ww,y,z,x+ww,y,z,t]}};
   const RR=rand(6341);
   /* 가로등·간판: 제 자리에서 골목 안쪽(더 먼 쪽)으로 길게 미끄러지는 반사 */
   (SP||[]).forEach(a=>{if(a.x<-6||a.x>L.W+6)return;const len=3.2+RR()*3.0;addStreak(a.x+(RR()-.5)*.25,a.z-.25,a.z-.25-len,.40+RR()*.2,a.col,(a.k||.5)*1.35)});
   for(let k=0;k<(low?10:24);k++){const x=-10+RR()*(L.W+20);const z0=-7.2-RR()*3.2;addStreak(x,z0,z0-2.6-RR()*3.2,.24+RR()*.16,SIGN_COL[(RR()*4)|0],.38)}
   if(gp.length){const sg=new T.BufferGeometry;sg.setAttribute("position",new T.Float32BufferAttribute(gp,3));sg.setAttribute("uv",new T.Float32BufferAttribute(gu,2));sg.setAttribute("aCol",new T.Float32BufferAttribute(gc,3));sg.setIndex(gi);
     const sm=new T.Mesh(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:"attribute vec3 aCol;varying vec3 vC;varying vec2 vU;void main(){vC=aCol;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"varying vec3 vC;varying vec2 vU;void main(){float e=sin(clamp(vU.x,0.0,1.0)*3.1416);float a=e*e*pow(1.0-vU.y,1.7)*smoothstep(0.0,0.12,vU.y);gl_FragColor=vec4(vC*a,1.0);\n#include <encodings_fragment>\n}"}));sm.name="skylook63";sm.renderOrder=1;W3.group.add(sm)}}
}

/* ---------- 소품 배치: 가로등 · 화분 · 입간판 · 전구 줄 ---------- */
function buildProps(W3,L,R,low,S,SP){
  const lamps=[],pots=[],leaves=[],bits=[],bulbs=[],lampX=[];
  for(let x=2.5;x<L.W+4;x+=5.8+R()*2.0){const z=-6.4-R()*2.0,x2=x+(R()-.5)*1.2;if(x2<2||x2>L.W+2)continue;
    const y=gy(x2,z)-.03;lamps.push({x:x2,y,z,s:.95+R()*.12,k:.95+R()*.1});lampX.push([x2,y,z]);
    SP.push({x:x2,y:y+3.05,z:z,col:"#ffcf8a",k:.8});}
  /* 전구 줄(가랜드): 이웃한 가로등 꼭대기 사이에 전구 줄을 늘인다 (동화 같은 골목) */
  const wires=[];
  for(let i=0;i<lampX.length-1;i++){const a=lampX[i],b=lampX[i+1];const dx=b[0]-a[0];if(dx>8.4||dx<2.2||Math.abs(a[2]-b[2])>3.4)continue;
    const n=low?5:7,sag=.40+Math.abs(dx)*.04;
    const at=t=>({x:a[0]+dx*t,y:a[1]+2.86-2*sag*t*(1-t),z:a[2]+(b[2]-a[2])*t});
    let pv=at(0);for(let k=1;k<=n+1;k++){const t=k/(n+1),c=at(t);const mx=(pv.x+c.x)/2,my=(pv.y+c.y)/2,mz=(pv.z+c.z)/2,len=Math.hypot(c.x-pv.x,c.y-pv.y),ang=Math.atan2(c.y-pv.y,c.x-pv.x);
      const wg=box(len+.03,.028,.028);wg.rotateZ(ang);wg.translate(mx,my,mz);wires.push(wg);pv=c;
      if(k<=n){const t2=k/(n+1),q=at(t2);bulbs.push({x:q.x,y:q.y-.08,z:q.z,col:k%2?"#ffd28a":"#ffb0c8"})}}
  }
  if(wires.length)oneMesh(wires.map(w=>paint(w,"#3a2f6e","#51448e",-20,30)),new T.MeshLambertMaterial({vertexColors:true}));
  /* 화분 정원수 */
  for(let x=7.5;x<L.W+2;x+=13+R()*7){const z=-5.8-R()*2.5,x2=x+(R()-.5)*1.5;const y=gy(x2,z)-.03,s=.86+R()*.22;
    pots.push({x:x2,y,z,s,a:(R()-.5)*.5,k:.95+R()*.1});leaves.push({x:x2,y,z,s,a:(R()-.5)*.6,k:.95+R()*.12});}
  /* 골목 가장자리 조약돌 */
  for(let x=1;x<L.W+2;x+=1.6+R()*2.2){const z=-5.5-R()*1.6;bits.push({x,y:gy(x,z)+.03,z,s:.5+R()*.7,a:R()*6.3,k:.9+R()*.2})}
  /* 발판 위 뒤쪽 가장자리 조약돌·네온 파편 (발밑과 적을 가리지 않는다) */
  const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
  const peb=[],shard=[];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(solid(x,y)&&!L.t[(y+1)*L.W+x]){
    const n=low?1:2;for(let k=0;k<n;k++)peb.push({x:x+R(),y:y+1.055,z:-.6+R()*.13,s:.24+R()*.22,a:R()*6.3,k:.9+R()*.2});
    if(R()<.35)peb.push({x:x+R(),y:y+1.045,z:.55,s:.18+R()*.16,a:R()*6.3,k:1.02});
    if(R()<.09)shard.push({x:x+R(),y:y+1.035,z:-.5+R()*.06,s:.36+R()*.24,a:R()*6.3,k:1})}
  const facet=new T.MeshLambertMaterial({vertexColors:true});
  /* 작은 소품은 자리마다 복사해 합쳐 한 메시로 그린다(그리기 호출 수를 아낀다) */
  const solids=[];stamp(lampGeo(),lamps,solids);stamp(potGeo(),pots,solids);stamp(leafGeo(),leaves,solids);stamp(stoneBitGeo(),bits,solids);stamp(stoneBitGeo(),peb,solids);
  oneMesh(solids,facet);
  const gm=[];stamp(lampGlobeGeo(),lamps,gm);oneMesh(gm,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  if(shard.length){const sm=[];stamp(shardGeo(),shard,sm);oneMesh(sm,new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#8ae8f0"),emissiveIntensity:.5}))}
  /* 사각 입간판(네온 아이콘 4종) — static, 종류마다 합쳐 그린다 */
  const byK=[[],[],[],[]];const boards=[];
  for(let x=4.5;x<L.W;x+=8.5+R()*6){const z=-5.7-R()*1.2;
    /* 가로등 밑동을 가리지 않게 가까우면 옆으로 비키고, 그래도 겹치면 건너뛴다 */
    let bx=x;for(let q=0;q<2;q++)for(const l of lampX)if(Math.abs(l[0]-bx)<1.3)bx=l[0]+(bx>=l[0]?1.6:-1.6);
    if(lampX.some(l=>Math.abs(l[0]-bx)<1.25))continue;
    const k=(R()*4)|0;const y=gy(bx,z)+.42;
    byK[k].push({x:bx,y,z,s:.62+R()*.1,a:(R()-.5)*.3,k:1});SP.push({x:bx,y,z:z+.2,col:SIGN_COL[k]});
    const bg=box(.74,.82,.06);bg.translate(bx,y-.03,z-.06);boards.push(bg)}
  byK.forEach((list,k)=>{if(!list.length)return;const sm=signQuads(list,signTex(k));W3.group.add(sm)});
  if(boards.length)oneMesh(boards.map(b=>paint(b,"#33296a","#493c88",-4,3)),new T.MeshLambertMaterial({vertexColors:true}));
  /* 가로등·입간판 아래 젖은 바닥에 번지는 빛웅덩이 */
  {const pools=[];lamps.forEach(l=>{if(l.x<-8||l.x>L.W+8)return;pools.push({x:l.x,y:gy(l.x,l.z)+.05,z:l.z+.15,w:3.2,h:1.7,col:"#ffc47c",k:.42})});
   byK.forEach((list,k)=>{list.forEach(p=>{if(p.x<-8||p.x>L.W+8)return;pools.push({x:p.x,y:gy(p.x,p.z)+.06,z:p.z,w:1.7,h:.95,col:SIGN_COL[k],k:.34})})});
   (SP||[]).forEach(a=>{if(a.z>-30||a.z<-8)return;if(a.x<-8||a.x>L.W+8)return;pools.push({x:a.x,y:gy(a.x,-21.6)+.05,z:-21.6,w:3.2,h:1.6,col:a.col,k:.30})});
   const pm=groundPools(pools);if(pm)W3.group.add(pm)}
  /* 전구 줄: 합친 구체(발광) + 광망울 점 */
  if(bulbs.length){const gs=[];
    bulbs.forEach(b=>{const g=new T.OctahedronGeometry(.075,0);g.scale(1,1.25,1);g.translate(b.x,b.y,b.z);gs.push(paint(g,b.col,"#ffffff",b.y-.09,b.y+.09))});
    const m=new T.Mesh(merge(gs),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}));m.name="skylook63";m.frustumCulled=false;W3.group.add(m);
    const hl=bulbs.map(b=>[b.x,b.y,b.z,b.col]);const hp=haloPoints(hl,.8,.42);if(hp){hp.renderOrder=2;W3.group.add(hp);S.bulbHalo=hp.material}}
  /* 가로등 광망울 */
  const hl=lamps.map(l=>[l.x,l.y+3.05*l.s,l.z+.02,"#ffc87a",1.0]);const hp=haloPoints(hl,4.6,.6);if(hp){hp.renderOrder=2;W3.group.add(hp);S.lampHalo=hp.material}
  /* 간판·촛윈도 불빛이 번지는 부드러운 광망울 (가로등보다 섬세하게) */
  {const sl=[];(SP||[]).forEach(a=>{if(a.z>-45&&a.z<-10)sl.push([a.x,a.y,a.z+1.2,a.col,1.0]);});const sp=haloPoints(sl,2.4,.30);if(sp){sp.renderOrder=2;W3.group.add(sp)}}
}

/* ---------- 뒤 풍경 전체 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(6304),low=!!(A.GQ&&A.GQ.level==="low");
  S={group:W3.group,layers:[],t:0,spots:[],low};
  W3.far.visible=false;
  buildSky(W3,low);
  /* (0) 먼 능선 */
  {const m=ridgeBand(L,R,low);W3.group.add(m);S.layers.push({m,f:.94,x:0})}
  /* (1~3) 빌딩 세 겹 + 간판 */
  const SP=buildBands(W3,L,low);
  /* 안개 세 겹: 아래가 짙고 위로 사라진다 */
  const mkMist=(z,w,h,y,f,op,col)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mistMat(col,op));m.position.set(L.W/2,y,z);m.name="skylook63";m.renderOrder=-30;m.frustumCulled=false;W3.group.add(m);S.layers.push({m,f,x:L.W/2});return m};
  mkMist(-72,L.W+230,34,2.2,.86,.78,"#5a4a9e");
  mkMist(-34,L.W+180,24,2.6,.70,.60,"#463a8e");
  mkMist(-13,L.W+140,15,2.2,.60,.42,"#362e7c");
  /* (4) 가로등·화분·입간판·전구 줄 */
  buildProps(W3,L,R,low,S,SP);
  /* (5) 젖은 골목 바닥 + 반사 */
  buildStreet(W3,L,R,low,SP);
  /* (6) 밤하늘을 떠도는 반딧불·가루 (셰이더 점, 카메라를 따라온다) */
  {const N=low?42:96,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(6351);
   for(let i=0;i<N;i++){p[i*3]=(r()-.5)*30;p[i*3+1]=r()*10;p[i*3+2]=-1.6-r()*7.5;sd[i]=r()}
   const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
   const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()}},
     vertexShader:`attribute float aSeed;uniform float uT;varying float vA;varying float vS;void main(){vec3 p=position;p.y=mod(p.y+uT*(.22+.46*aSeed),10.0);p.x+=sin(uT*.6+aSeed*40.0)*.45;p.z+=cos(uT*.4+aSeed*30.0)*.25;vA=.35+.65*(.5+.5*sin(uT*(1.4+aSeed*1.6)+aSeed*25.0));vS=aSeed;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((10.0+16.0*aSeed)/max(1.0,-mv.z),2.0,18.0);gl_Position=projectionMatrix*mv;}`,
     fragmentShader:`uniform sampler2D uGlow;varying float vA;varying float vS;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);vec3 c=mix(vec3(1.0,.82,.5),vec3(.62,.95,1.0),step(0.62,vS));gl_FragColor=vec4(c*t.rgb,t.a*vA*.85);}`});
   const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook63 fireflies";W3.group.add(pts);S.fire=pts;S.fireM=pm;}
  S.spots=SP;
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(6311),low=S.low;
  const V=(h,k)=>{const c=lin(h);if(k)c.multiplyScalar(k);return new T.Vector3(c.r,c.g,c.b)};
  /* 밤빛 보랏빛 둥근 조약돌 바닥 */
  const floorM=stoneMat({a:V("#4c3a7e"),b:V("#392c64"),c:V("#6a55a4"),gap:V("#1a1438"),w:.62,h:.48},"f");
  /* 부서지는 벽돌(있다면): 등불빛 벽돌 */
  const brickM=stoneMat({a:V("#c86a86"),b:V("#8f3a5c"),c:V("#f29ab0"),gap:V("#ffd68a",.72),w:.5,h:.3333},"b");
  /* 굴뚝(불꽃 화로): 슬레이트 자줏빛 돌 */
  const stackM=stoneMat({a:V("#4e3f7c"),b:V("#3a2f68"),c:V("#63529a"),gap:V("#1b1540"),w:.36,h:.28},"s");
  /* 출구 탑: 달빛 받은 자줏빛 석재 */
  const towerM=stoneMat({a:V("#5e4c94"),b:V("#443676"),c:V("#806cb8"),gap:V("#1a1440"),w:.5,h:.36},"t");
  /* 1) 바닥 인스턴스: 상자 재질을 새 조약돌로 */
  W3.group.traverse(o=>{if(!o.isInstancedMesh||(o.name||"").startsWith("skylook"))return;
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=floorM;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  /* 2) 발판 덮개(크림빛 처마 석재): S 타일 윗면마다 인스턴스 하나 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.95+R()*.08,tx:x,ty:y,tv:A.TS});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(),S.capM,l,{r:1.5,W:999,noCull:true}).forEach(m=>S.capChunks.push(m))});
  /* 3) 벽돌 블록 치환(6-3 엔 BR 거의 없지만 규칙 유지) */
  const old=W3.brickMat;for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old)m.material=brickM}W3.brickMat=brickM;
  /* 4) 굴뚝·출구 탑: 자줏빛 돌로 */
  const mossy=A.stone(true).map;
  W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;if(o.isInstancedMesh)return;
    if(m.map===mossy)o.material=towerM;else if(m===M.chim)o.material=stackM});
  /* 5) 움직이는 발판: 밤시장 상자(따뜻한 판 + 자줏빛 테 + 전구 점) */
  const movT=(()=>{const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d");
    const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"#fbe9c8");gr.addColorStop(.5,"#f3d9ae");gr.addColorStop(1,"#e4bf90");g.fillStyle=gr;g.fillRect(0,0,128,64);
    g.fillStyle="rgba(90,60,120,.08)";for(let i=0;i<26;i++)g.fillRect(0,6+i*2.2,128,1);
    g.fillStyle="#3a2f74";g.fillRect(0,0,128,7);g.fillRect(0,57,128,7);
    g.fillStyle="#ffd27a";g.fillRect(0,6,128,2);g.fillRect(0,56,128,2);
    for(let x=8;x<128;x+=16){g.fillStyle=(x/16%2)?"#ff9cc6":"#8fe8e0";g.beginPath();g.arc(x,32,3.4,0,6.2832);g.fill()}
    g.fillStyle="rgba(58,47,116,.35)";for(let x=0;x<128;x+=16){g.fillRect(x,12,2,40)}
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.82,metalness:.02,envMapIntensity:.24});
  const trimM=A.std({color:0xffcf7c,emissive:0x8a5a1a,emissiveIntensity:.55,roughness:.42,metalness:.3,envMapIntensity:.5});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=trimM})});
  /* 6) 기존 벽등·길잡이 빛 줄이고 우리 소품 빛 더하기 (빛 풀은 8개만 켜진다) */
  W3.lightSpots.forEach(s=>s.i*=.45);
  (S.spots||[]).forEach(a=>{if(a.x<-8||a.x>L.W+8)return;const c=parseInt(String(a.col).slice(1),16);W3.lightSpots.push({x:a.x,y:a.y,z:(a.z||-4)+1.6,col:c,i:(a.k||.8)*1.25})});
  A.scene.background=lin("#110f38");refreshLight();light();
}
const LC={bg:lin("#110f38"),moon:lin("#e2d4ff"),hemi:lin("#d2c2f0"),gnd:lin("#6a5490"),amb:lin("#a080b8"),key:lin("#ffe6c4"),rim:lin("#86e8ff")};
function refreshLight(){if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  if(A.scene){if(A.scene.background&&A.scene.background.isColor)A.scene.background.copy(LC.bg);else A.scene.background=LC.bg;if(A.scene.fog)A.scene.fog.color.copy(HZC)}}
function light(){const LT=A.LT;if(!LT)return;
  LT.moon.color.copy(LC.moon);LT.moon.intensity=1.16;
  LT.hemi.color.copy(LC.hemi);LT.hemi.groundColor.copy(LC.gnd);LT.hemi.intensity=.64;
  LT.amb.color.copy(LC.amb);LT.amb.intensity=.34;
  LT.key.color.copy(LC.key);LT.key.intensity=.46;
  LT.rim.color.copy(LC.rim);LT.rim.intensity=1.05;
  A.renderer.toneMappingExposure=1.03}
const GRADE={tint:[1.02,1.0,1.05],sat:1.1,con:1.05,vig:.22,bl:.5,th:.92,lift:[.006,.003,.012]};
function tick(){
  if(!S||!A.L||!on(A.L.def))return;
  const st=A.state;if(st==="map"||st==="select")return;
  light();capSync();
  const cam=A.cam,cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  for(let i=0;i<S.layers.length;i++){const l=S.layers[i];l.m.position.x=(l.x||0)+cx*l.f}
  if(S.sky)S.sky.position.set(cx,cy-2,A.camera.position.z);
  if(S.skyU)S.skyU.uT.value=t;
  if(S.dots){S.dots.position.set(cx,cy-2,A.camera.position.z);if(S.dotM)S.dotM.uniforms.uT.value=t}
  if(S.fire){S.fire.position.x=cx;if(S.fireM)S.fireM.uniforms.uT.value=t}
  if(S.lampHalo)S.lampHalo.opacity=.56+.07*Math.sin(t*1.9);
  if(S.bulbHalo)S.bulbHalo.opacity=.36+.08*Math.sin(t*2.3+1.2);
  refreshLight();
  const d=cam.d||16.3;A.scene.fog.near=d+5;A.scene.fog.far=d+62;
}

/* 1-1 이 맡는 표정·옷은 그대로 쓰고(가독성), 여기서는 네온 골목 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W63=make(A);
  return {
    on:d=>is63(d)?W63.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(is63(d))W63.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(is63(d)){try{m1.after&&m1.after(d)}catch(e){}W63.after(d)}else{W63.after(d);try{m1.after&&m1.after(d)}catch(e){}}},
    tick:()=>{try{m1.tick&&m1.tick()}catch(e){}W63.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W63.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W63.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W63.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W63.mood&&W63.mood(k)},
    state:()=>W63.state()||(m1.state?m1.state():null)
  };
};
})();
