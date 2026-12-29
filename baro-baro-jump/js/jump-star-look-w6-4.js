/* 지금 바로 점프 — 하늘 나라 피날레 '오로라 성채'(테마 skyaurora, 6-4 · uid sky-4) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적·보스 자리, 번개 구슬, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 피날레 오로라 성채: 에메랄드·시안·보라 오로라가 부드럽게 흐르는 별빛 밤하늘 + 은은한 달,
     밑동이 지평선 안개로 녹아드는 매끈한 상아·청록 대리석 성벽·탑 실루엣(따뜻한 창문 불빛),
     상아·청록 대리석 발판 블록 + 매끈한 청록 대리석 윗면(금실 한 줄),
     접지 그림자가 깔린 대리석 랜턴 기둥(따뜻한 불꽃), 보스 무대 뒤 오로라 성문(아치 문)·쌍탑,
     끝 문도 대리석 아치와 오로라 빛으로 다시 그린다.
   - 떠 보이는 밑동·부유 조각·네모난 평행 띠·이음새·시야를 가리는 장식 없음. 그림 파일은 없다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 오로라 성채 한 스테이지에만: 하늘 월드(sky) 4번째(n595 4 · uid sky-4) + 테마 skyaurora + 표시 id 6-4 */
const isAurora=def=>!!def&&def.theme==="skyaurora"&&def.wk==="sky"&&def.n595===4&&def.id==="6-4";
const on=def=>ON&&isAurora(def);
/* 달빛: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-11,12,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#040b1e",skyMid:"#0a2c50",skyLow:"#0d3e54",skyHor:"#1c6c6e",abyss:"#061a28",
  aur1:"#1fdfa6",aur2:"#28c2ff",aur3:"#7a52ff",aur4:"#ff5fc4",moon:"#fff2cc",
  haze:"#1c666a",
  ivory:"#dfe7dc",ivory2:"#c8d8d2",teal:"#2a7c80",tealHi:"#48a4a0",gold:"#e8c67a",gap:"#0f2c38"};
const HZC=lin(PAL.haze);
let S=null;
const texs={};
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
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="auroralook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glow=t}
function shadowTex(){if(texs.shadow)return texs.shadow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(8,26,34,.62)");q.addColorStop(.45,"rgba(8,26,34,.36)");q.addColorStop(1,"rgba(8,26,34,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return texs.shadow=t}
function sparkTex(){if(texs.spark)return texs.spark;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.clearRect(0,0,64,64);g.translate(32,32);
  const gr=g.createRadialGradient(0,0,0,0,0,30);gr.addColorStop(0,"rgba(255,255,255,.9)");gr.addColorStop(.4,"rgba(230,255,248,.34)");gr.addColorStop(1,"rgba(200,255,240,0)");g.fillStyle=gr;g.fillRect(-32,-32,64,64);
  g.fillStyle="#ffffff";g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?5:27;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.spark=t}

/* ---------- 재질: 상아·청록 대리석 블록 (매끈한 둥근 판 + 물결 결) ---------- */
function marbleMat(){
  const m=A.std({color:16777215,roughness:.66,metalness:.03,envMapIntensity:.44});m.extensions={derivatives:true};
  const u={uA:{value:lin(PAL.ivory)},uB:{value:lin(PAL.ivory2)},uC:{value:lin("#b2cac2")},uTeal:{value:lin(PAL.teal)},uTealHi:{value:lin(PAL.tealHi)},uIvory:{value:lin("#f2efe0")},uGold:{value:lin(PAL.gold)},uGap:{value:lin(PAL.gap)}};
  m.onBeforeCompile=sh=>{for(const k in u)sh.uniforms[k]=u[k];
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uTeal;uniform vec3 uTealHi;uniform vec3 uIvory;uniform vec3 uGold;uniform vec3 uGap;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=floor(q+0.001);vec2 lp=fract(q+0.001)-0.5;vec2 hs=vec2(0.5-0.024);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.085);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.030,-0.040),hs,0.085)-lbox(lp-vec2(0.030,-0.040),hs,0.085);
float rv=lh(id*1.37+3.0);float tl=step(rv,0.24);
vec3 iv=mix(uA,uB,lh(id));iv=mix(iv,uC,step(0.74,lh(id+7.3))*0.6);iv*=0.95+0.09*lh(id+13.1);
float ang=rv*6.2832;vec2 rq=vec2(cos(ang)*lp.x-sin(ang)*lp.y,sin(ang)*lp.x+cos(ang)*lp.y);
float wv=sin(rq.x*7.5+rq.y*4.6+sin(rq.y*5.5+id.x*1.9)*1.4+id.y*0.7);
float wv2=sin(rq.x*15.0-rq.y*9.5+id.x*2.3+sin(rq.x*3.5)*1.3);
float vein=smoothstep(0.88,0.99,wv)*0.6+smoothstep(0.94,0.995,wv2)*0.35;
vec3 tlC=mix(uTeal,uTealHi,lh(id+5.7));
vec3 col=mix(iv,tlC,tl);col=mix(col,tl>0.5?iv:uTeal,vein*(tl>0.5?0.5:0.7));
float mot=sin(lp.x*3.3+id.x*1.3)*sin(lp.y*4.1+id.y*1.7);col*=1.0+0.03*mot;
float gs=step(0.945,lh(id+29.0));float gf=1.0-smoothstep(0.012,0.026,abs(d+0.072));col=mix(col,uGold,gf*0.42*gs);
col*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.20*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,col,mix(ins,0.90,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"auroramarble";return m}

/* 발판 윗면: 매끈한 청록 대리석 상판 + 상아빛 둥근 턱 + 얇은 금실 한 줄 */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat ch(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{diffuseColor.rgb*=.955+.09*ch(floor(vLw.xz*26.0+vLw.y*12.0));\nfloat sw=sin(vLw.x*2.1+vLw.z*3.3+vLw.y*2.0);diffuseColor.rgb*=1.0+0.035*smoothstep(.5,.95,.5+.5*sw);}")};
  m.customProgramCacheKey=()=>"auroracap";return m}
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.036],[2,1,.030],[1,1,.033]][v];return .028+a[2]*(.5-.5*Math.cos(6.2832*a[0]*x))+.016*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#63dcc8"),topB=lin("#3ab8a8"),hi=lin("#a2f2e2"),gold=lin("#ffd88c"),lip=lin("#ece7d6"),lipLo=lin("#b99c66"),skirt=lin("#256b70"),back=lin("#2a7c82");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    [[-.66,-.03,0,0,-1,back],[-.66,.030,0,.6,-.8,topA],[-.30,.046,0,1,0,topA],[.10,.050,0,1,0,topB],[.44,.048,0,1,0,topB],[.545,.045,0,.9,.3,hi],[.568,.041,0,.7,.7,gold],[.592,.036,0,.85,.5,hi],[.630,.020,0,.6,.8,lip],[.650,.000,0,.2,1,lip],[.642,-.032,0,-.05,1,lipLo],[.60,-.03-d,0,-.6,.7,skirt]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<11;k++){const a=i*12+k,b=a+12;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 원경 재질: 달빛 받는 면·그늘 면 + 아래로 갈수록 투명·안개로 녹는다 ---------- */
function farMat(o){const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,
  uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(o.lit)},uShade:{value:lin(o.shade)},uHaze:{value:lin(o.haze||PAL.haze)},uLo:{value:o.lo},uHi:{value:o.hi},uOp:{value:o.op===undefined?1:o.op}},
  vertexShader:`varying vec3 vC;varying vec3 vN;varying float vY;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform float uLo;uniform float uHi;uniform float uOp;varying vec3 vC;varying vec3 vN;varying float vY;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.25,0.80,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
float a=smoothstep(uLo,uHi,vY);float hz=smoothstep(uLo-1.5,uHi+2.5,vY);
c=mix(uHaze,c,hz);
gl_FragColor=vec4(c,a*uOp);
#include <encodings_fragment>
}`});return m}

/* ---------- 겹겹이 선 매끈한 대리석 성벽·원탑 실루엣 ---------- */
function buildRow(R,x0,x1,z,o){
  const parts=[],wins=[],beacons=[];
  const put=(g,lo,hi,y0,y1)=>parts.push(paint(g,lo,hi,y0,y1));
  const tower=(x,w,h,main)=>{
    put(new T.CylinderGeometry(w*.46,w*.54,h,14,1).translate(x,h*.5,z),o.lo,o.hi,0,h);
    put(new T.CylinderGeometry(w*.62,w*.63,h*.06,14,1).translate(x,h*.03,z),o.lo,o.hi,0,h*.07);
    put(new T.CylinderGeometry(w*.65,w*.50,h*.05,14,1).translate(x,h+h*.02,z),o.trimLo,o.trimHi,h,h+h*.07);
    let top;
    if(R()<.42){/* 뾰족한 첨탑 지붕 */
      const rh=h*(.30+R()*.14);
      put(new T.ConeGeometry(w*.58,rh,14,1).translate(x,h+h*.025+rh*.5,z),o.roofLo,o.roofHi,h,h+rh);
      top=h+h*.025+rh;
      put(new T.ConeGeometry(w*.07,h*.14,8,1).translate(x,top+h*.07,z),o.trimLo,o.trimHi,top,top+h*.14);
      put(new T.SphereGeometry(w*.09,8,6).translate(x,top+h*.012,z),o.roofLo,o.roofHi,top-2,top+2);
      beacons.push([x,top+h*.09,z+.3]);
    }else{/* 둥근 돔 지붕 */
      const dh=w*.52;
      const dm=new T.SphereGeometry(w*.50,16,8,0,Math.PI*2,0,Math.PI*.5);dm.scale(1,1.3,1);dm.translate(x,h+h*.045,z);
      put(dm,o.roofLo,o.roofHi,h,h+dh*1.3);
      top=h+h*.045+dh*1.3;
      put(new T.ConeGeometry(w*.07,h*.18,8,1).translate(x,top+h*.09,z),o.trimLo,o.trimHi,top,top+h*.18);
      put(new T.SphereGeometry(w*.10,8,6).translate(x,top+h*.02,z),o.roofLo,o.roofHi,top-2,top+2);
      beacons.push([x,top+h*.12,z+.3]);
    }
    if(main){const wn=o.winN||2;for(let i=0;i<wn;i++)wins.push([x+(i%2?w*.2:-w*.19),h*(.34+i*.24)+R()*h*.04,z+w*.42]);}
    else if(R()<.5)wins.push([x+(R()-.5)*w*.3,h*(.46+R()*.2),z+w*.42]);
  };
  const wall=(x,w,h)=>{
    put(new T.BoxGeometry(w,h,1.4).translate(x,h*.5,z),o.lo,o.hi,0,h);
    const n=Math.max(2,Math.floor(w/1.05));for(let i=0;i<n;i++){const mx=x-w*.5+.55+i*(w-.55)/Math.max(1,n-1);put(new T.BoxGeometry(.46,.42,1.5).translate(mx,h+.21,z),o.lo,o.hi,h,h+.42);}
  };
  const arch=(x,y,len,hh)=>{put(new T.BoxGeometry(len,.32,1.2).translate(x,y+.16,z),o.lo,o.hi,y,y+.32);
    const t=new T.TorusGeometry(len*.27,hh*.12,6,14,Math.PI);t.translate(x,y-len*.27,z);put(t,o.lo,o.hi,y,y+hh*.1);};
  for(let x=x0+R()*o.step;x<x1;x+=o.step*(.70+R()*.60)){
    const w=o.w0+R()*(o.w1-o.w0),h=o.h0+R()*(o.h1-o.h0),k=R();
    if(o.simple){const dx=(R()<.5?-1:1);tower(x+dx*w*.62,w*.46,h*(.62+R()*.34),false);wall(x-dx*w*.92,w*1.05,h*.40);continue;}
    if(k<.42){const hh=h*(.72+R()*.24);tower(x,w*.9,hh,true);
      const sx=x+w*1.06,sh=h*(.5+R()*.26);tower(sx,w*.52,sh,false);
      arch((x+sx)/2,h*.34,w*.98,h*.30);
      if(R()<.65)tower(x-w*1.02,w*.44,h*(.34+R()*.22),false);
      if(R()<.5)wall(x-w*1.76,w*1.16,h*.22);
    }else if(k<.74){const hA=h*(.72+R()*.24),hB=h*(.46+R()*.30);tower(x,w*.54,hA,true);tower(x+w*.98,w*.46,hB,false);
      arch(x+w*.49,hB*.56,w*1.04,hB*.42);
      if(R()<.5)tower(x-w*.82,w*.34,hB*.72,false);
    }else{wall(x,w*1.3,h*.24);tower(x,w*.42,h*(.5+R()*.22),false);tower(x+w*.80,w*.36,h*.44,false);
      if(R()<.55)arch(x-w*.80,h*.28,w*.74,h*.25);
      if(R()<.5)wall(x+w*1.36,w*.84,h*.17);}
  }
  return {geo:merge(parts),wins,beacons};
}

/* 보스 무대 뒤 오로라 성채: 쌍탑·성벽·큰 아치 문 + 오로라 빛 문 */
function buildCitadel(R,cx,z){
  const parts=[],wins=[],beacons=[];
  const lo="#356f86",hi="#c4ece4",trimLo="#d8b878",trimHi="#fff0c0",roofLo="#376c9a",roofHi="#9ad8e8";
  const put=(g,y0,y1,l,h)=>parts.push(paint(g,l||lo,h||hi,y0,y1));
  const tower=(x,w,h,main)=>{
    put(new T.CylinderGeometry(w*.46,w*.54,h,16,1).translate(x,h*.5,z),0,h);
    put(new T.CylinderGeometry(w*.62,w*.63,h*.05,16,1).translate(x,h*.025,z),0,h*.06);
    put(new T.CylinderGeometry(w*.66,w*.50,h*.045,16,1).translate(x,h+h*.015,z),h,h+h*.06,trimLo,trimHi);
    const dh=w*.52;const dm=new T.SphereGeometry(w*.50,18,9,0,Math.PI*2,0,Math.PI*.5);dm.scale(1,1.3,1);dm.translate(x,h+h*.04,z);
    put(dm,h,h+dh*1.3,roofLo,roofHi);
    const top=h+h*.04+dh*1.3;
    put(new T.ConeGeometry(w*.07,h*.16,8,1).translate(x,top+h*.08,z),top,top+h*.16,trimLo,trimHi);
    put(new T.SphereGeometry(w*.10,8,6).translate(x,top+h*.02,z),top-2,top+2,roofLo,roofHi);
    beacons.push([x,top+h*.11,z+.3]);
    if(main){for(let i=0;i<3;i++)wins.push([x+(i%2?w*.2:-w*.19),h*(.30+i*.2),z+w*.42]);}
    else wins.push([x,h*(.48),z+w*.42]);
  };
  const wall=(x,w,h)=>{
    put(new T.BoxGeometry(w,h,1.7).translate(x,h*.5,z),0,h);
    const n=Math.max(2,Math.floor(w/1.05));for(let i=0;i<n;i++){const mx=x-w*.5+.55+i*(w-.55)/Math.max(1,n-1);put(new T.BoxGeometry(.5,.46,1.8).translate(mx,h+.23,z),h,h+.46);}
  };
  tower(cx-6.1,3.2,14.8,true);tower(cx+6.1,3.2,14.8,true);
  tower(cx-9.7,2.3,9.8,false);tower(cx+9.7,2.3,9.8,false);
  wall(cx-7.9,4.2,5.6);wall(cx+7.9,4.2,5.6);
  /* 가운데 큰 아치 문: 양쪽 기둥 + 반원 아치 + 윗 성벽 + 별 문장 */
  put(new T.BoxGeometry(2.2,5.2,1.9).translate(cx-2.55,2.6,z),0,5.2);
  put(new T.BoxGeometry(2.2,5.2,1.9).translate(cx+2.55,2.6,z),0,5.2);
  const tr=new T.TorusGeometry(2.05,.55,8,22,Math.PI);tr.translate(cx,5.2,z);put(tr,5.2,7.9);
  /* 아치 아래 문턱·계단 (허공으로 뚫리지 않게) */
  put(new T.BoxGeometry(3.6,2.6,1.9).translate(cx,2.4,z),0,3.7,"#1c4660","#2f7a8c");
  put(new T.BoxGeometry(4.6,.5,2.3).translate(cx,3.55,z),3.3,3.8,"#a8c8cc","#eef6ee");
  put(new T.BoxGeometry(2.9,.5,2.1).translate(cx,2.9,z),2.65,3.15,"#8fb8bc","#dcf0e8");
  put(new T.BoxGeometry(8.6,1.25,2.0).translate(cx,8.2,z),7.6,8.8);
  for(let i=0;i<5;i++)put(new T.BoxGeometry(.62,.55,2.05).translate(cx-3.4+i*1.7,9.05,z),8.8,9.35);
  /* 아치 위 별 문장 (납작한 8각 별) */
  const sg=new T.OctahedronGeometry(.66,0);sg.scale(1,1,.32);sg.translate(cx,9.78,z+.55);parts.push(paint(sg,trimLo,trimHi,9.1,10.5));
  const sg2=new T.OctahedronGeometry(.66,0);sg2.scale(.42,1.42,.32);sg2.translate(cx,9.78,z+.56);parts.push(paint(sg2,trimHi,trimHi,9.1,10.5));
  /* 문 양옆 작은 별등 (따뜻한 불빛) */
  beacons.push([cx-2.55,8.95,z+1.1]);beacons.push([cx+2.55,8.95,z+1.1]);
  return {geo:merge(parts),wins,beacons,w:20.5};
}

/* 오로라 빛 문(원형 포털): 에메랄드·시안·보라가 소용돌이친다 */
function portalMat(inten){return new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uI:{value:inten===undefined?1:inten},uC1:{value:lin("#5effc8")},uC2:{value:lin("#4fd6ff")},uC3:{value:lin("#9a78ff")}},
  vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:`uniform float uT;uniform float uI;uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;varying vec2 vUv;
void main(){vec2 p=vUv-0.5;float r=length(p)*2.0;if(r>1.0)discard;float a=atan(p.y,p.x);
float sw=0.5+0.5*sin(a*3.0+r*7.0-uT*0.9);float sw2=0.5+0.5*sin(a*5.0-r*11.0+uT*0.6+1.7);
vec3 col=mix(uC1,uC2,smoothstep(0.1,0.55,r));col=mix(col,uC3,smoothstep(0.5,0.95,r)*0.75);
col*=0.34+0.40*sw+0.2*sw2;float edge=smoothstep(1.0,0.86,r);float core=smoothstep(0.55,0.0,r);
gl_FragColor=vec4(col*(0.72+0.5*core)*uI,edge);
#include <encodings_fragment>
}`})}

/* ---------- 소품: 대리석 랜턴 기둥 · 오로라 수정 ---------- */
function lanternGeo(){const p=[];
  p.push(paint(new T.CylinderGeometry(.17,.22,.11,12).translate(0,.055,0),"#cfd8d0","#f4f6ee",0,.11));
  p.push(paint(new T.CylinderGeometry(.05,.08,1.04,10).translate(0,.63,0),"#bad0cb","#f7f7ee",.1,1.15));
  p.push(paint(new T.CylinderGeometry(.09,.09,.07,10).translate(0,1.12,0),"#d8b46a","#ffe9a8",1.09,1.16));
  p.push(paint(new T.CylinderGeometry(.14,.11,.05,10).translate(0,1.2,0),"#d8b46a","#ffe9a8",1.17,1.23));
  p.push(paint(new T.ConeGeometry(.2,.2,10).translate(0,1.63,0),"#2a7f86","#7fe0ce",1.53,1.73));
  p.push(paint(new T.SphereGeometry(.05,8,6).translate(0,1.76,0),"#e0b35c","#fff0b8",1.72,1.8));
  return merge(p)}
function lanternCoreGeo(){return merge([paint(new T.OctahedronGeometry(.14,0).scale(1,1.28,1).translate(0,1.39,0),"#ffb850","#fff6d8",1.2,1.58)])}
/* 작은 청록·보라 수정 싹: 발판 뒤 가장자리에 낮게 솟는다 */
function crystalGeo(){const p=[];
  p.push(paint(new T.ConeGeometry(.075,.34,6,1).translate(0,.15,0),"#1f7f8e","#7ff0dc",0,.32));
  p.push(paint(new T.ConeGeometry(.05,.24,6,1).rotateZ(.38).translate(.10,.10,0),"#3a5fae","#a99cff",0,.22));
  p.push(paint(new T.ConeGeometry(.045,.2,6,1).rotateZ(-.42).translate(-.09,.085,0),"#2a8a8e","#8ff4e4",0,.2));
  return merge(p)}

/* ---------- 뒤 풍경 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(6404),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,motes:null,moteV:null,moteX:null,portal:null,glow:null};
  W3.far.visible=false;
  const addLayer=(m,f,ro)=>{m.name="auroralook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;if(ro!==undefined)m.renderOrder=ro;W3.group.add(m);if(f!==null&&f!==undefined)S.layers.push({m,f,x:0});return m};

  /* 1) 하늘: 깊은 밤 인디고 → 지평선 청록 빛 → 아래는 안개 바다. 오로라 커튼·별·달 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uAbyss:{value:lin(PAL.abyss)},
    uA1:{value:lin(PAL.aur1)},uA2:{value:lin(PAL.aur2)},uA3:{value:lin(PAL.aur3)},uA4:{value:lin(PAL.aur4)},uMoon:{value:lin(PAL.moon)},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uAbyss;uniform vec3 uA1;uniform vec3 uA2;uniform vec3 uA3;uniform vec3 uA4;uniform vec3 uMoon;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float band(float u,float y,float c,float amp,float f,float ph,float w){float cc=c+amp*sin(u*f+ph+uT*0.045)+amp*0.55*sin(u*f*2.17+ph*1.6-uT*0.03);float dd=(y-cc)/w;return exp(-dd*dd);}
void main(){vec3 d=normalize(vD);float y=d.y;float u=atan(d.x,-d.z);
vec3 k=mix(uAbyss,uLow,smoothstep(-0.30,-0.07,y));
k=mix(k,uHor,smoothstep(-0.06,0.012,y));
k=mix(k,uMid,smoothstep(0.03,0.11,y));
k=mix(k,uTop,smoothstep(0.11,0.25,y));
/* 잔별 + 큰 별 */
vec2 g1=vec2(u*170.0,y*150.0);vec2 id1=floor(g1);vec2 f1=fract(g1)-0.5;float h1=h21(id1);
float s1=step(0.80,h1)*smoothstep(0.16,0.03,length(f1))*(0.55+0.45*sin(uT*(0.7+h1*2.0)+h1*90.0));
k+=vec3(0.84,0.93,1.0)*s1*0.95*smoothstep(-0.02,0.04,y);
vec2 g2=vec2(u*62.0+3.1,y*54.0+1.7);vec2 id2=floor(g2);vec2 f2=fract(g2)-0.5;float h2=h21(id2+7.3);
float s2=step(0.90,h2)*smoothstep(0.11,0.02,length(f2))*(0.5+0.5*sin(uT*(0.5+h2*1.5)+h2*40.0));
k+=vec3(1.0,0.95,0.82)*s2*1.05*smoothstep(-0.02,0.05,y);
/* 은은한 달: 매끈한 원형 그라디언트(가장자리로 갈수록 살짝 어둡게) + 부드러운 크레이터, 사선 줄무늬 없음 */
vec3 md=normalize(vec3(-0.118,0.205,-1.0));float q=max(dot(d,md),0.0);
k+=uMoon*(pow(q,70.0)*0.13+pow(q,900.0)*0.2);
float disc=smoothstep(0.99972,0.99994,q);
vec3 mx=normalize(cross(md,vec3(0.0,1.0,0.0)));vec3 my=cross(md,mx);
vec2 muv=vec2(dot(d,mx),dot(d,my))/0.0195;
float mr=length(muv)/1.26;
float limb=1.0-0.24*smoothstep(0.25,1.0,mr);
float cr=0.0;
cr+=exp(-dot(muv-vec2(-0.34,0.20),muv-vec2(-0.34,0.20))/0.070)*0.16;
cr+=exp(-dot(muv-vec2(0.30,-0.16),muv-vec2(0.30,-0.16))/0.045)*0.14;
cr+=exp(-dot(muv-vec2(0.05,0.42),muv-vec2(0.05,0.42))/0.022)*0.11;
cr+=exp(-dot(muv-vec2(-0.10,-0.44),muv-vec2(-0.10,-0.44))/0.030)*0.09;
cr+=exp(-dot(muv-vec2(0.44,0.36),muv-vec2(0.44,0.36))/0.018)*0.08;
cr+=exp(-dot(muv-vec2(-0.52,-0.12),muv-vec2(-0.52,-0.12))/0.020)*0.08;
vec3 mc=uMoon*(limb*(0.96-cr)+0.05*smoothstep(0.0,0.9,mr));
k=mix(k,mc,disc*0.90);
/* 오로라 커튼: 부드러운 물결 띠 + 아래로 흐르는 빛살 */
float vf=smoothstep(-0.01,0.035,y)*(1.0-smoothstep(0.20,0.30,y));
float ray=0.42+0.58*sin(u*46.0+sin(u*6.0+uT*0.10)*2.2+uT*0.14);
float ray2=0.48+0.52*sin(u*27.0-uT*0.07+1.3);
float b1=band(u,y,0.024,0.014,8.5,0.4,0.018);
float b2=band(u,y,0.062,0.018,6.8,2.1,0.021);
float b3=band(u,y,0.108,0.016,9.5,3.4,0.021);
float b4=band(u,y,0.158,0.012,12.0,1.1,0.016);
k+=uA1*b1*(ray*0.95+0.22)*vf*1.30;
k+=uA2*b2*(ray2*0.80+0.22)*vf*1.18;
k+=uA3*b3*(ray*0.72+0.24)*vf*1.12;
k+=uA4*b4*(ray2*0.50+0.16)*vf*1.02;
k+=uA1*exp(-pow((y-0.045)/0.075,2.0))*0.055*vf;
k+=uA3*exp(-pow((y-0.125)/0.08,2.0))*0.055*vf;
k+=(h21(gl_FragCoord.xy*0.31)-0.5)*0.008;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="auroralook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 2) 원경 성벽·탑 세 겹: 멀수록 안개가 짙고 밑동은 지평선 안개로 녹는다 */
  const X0=-54,X1=L.W+56;
  const fA=farMat({lit:"#7fc2d4",shade:"#274a6c",haze:"#1c666a",lo:3.0,hi:9.5,op:.92});
  const fB=farMat({lit:"#c8efe8",shade:"#31658a",haze:"#1c666a",lo:2.4,hi:7.2,op:.97});
  const fC=farMat({lit:"#f2f4e8",shade:"#3d7e8e",haze:"#1c666a",lo:1.6,hi:4.6,op:.98});
  const rowA=buildRow(R,X0,X1,-96,{step:25,w0:5.6,w1:9.0,h0:13,h1:22,hz:.7,lo:"#4f93b0",hi:"#b6e6e0",trimLo:"#6fa9b8",trimHi:"#d2f2ea",roofLo:"#35639a",roofHi:"#8fd0e6",winN:1});
  const mA=new T.Mesh(rowA.geo,fA);addLayer(mA,.965,-44);
  const rowB=buildRow(R,X0,X1,-64,{step:17,w0:3.4,w1:5.8,h0:7.4,h1:12.4,lo:"#3f84a2",hi:"#c0ece2",trimLo:"#7fb2b8",trimHi:"#e6f8ee",roofLo:"#2f6a9e",roofHi:"#8fd6e8",winN:2});
  const mB=new T.Mesh(rowB.geo,fB);addLayer(mB,.93,-42);
  const rowC=buildRow(R,X0,X1,-30,{step:11.5,w0:2.4,w1:4.2,h0:2.8,h1:5.0,simple:true,lo:"#4a8e9c",hi:"#e4f4ea",trimLo:"#c8d8b0",trimHi:"#fff0c8",roofLo:"#3f7f9e",roofHi:"#9fe0e4"});
  const mC=new T.Mesh(rowC.geo,fC);addLayer(mC,.90,-40);

  /* 지평선 안개 띠: 성벽 밑동과 발판 사이를 부드럽게 이어 준다 (위·아래 가장자리는 완전히 투명) */
  {const x0=-60,x1=L.W+70,w=x1-x0;
   const mg=new T.PlaneGeometry(w,9,1,1);mg.translate((x0+x1)/2,.9,-22);
   const mm=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uC1:{value:lin("#3aa89a")},uC2:{value:lin("#17525e")},uT:{value:0}},
     vertexShader:"varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
     fragmentShader:`uniform vec3 uC1;uniform vec3 uC2;uniform float uT;varying vec2 vUv;varying vec3 vW;
void main(){float w1=sin(vW.x*.42+vW.y*1.5+sin(vW.x*.17+1.3)*1.6)*.5+.5;float w2=sin(vW.x*1.1-vW.y*2.2+uT*.18)*.5+.5;
float body=smoothstep(0.02,0.42,vUv.y)*(1.0-smoothstep(0.60,0.97,vUv.y));
float a=body*(0.16+0.30*w1*(0.55+0.45*w2));
vec3 c=mix(uC2,uC1,clamp(vUv.y*1.1+0.1*w1,0.0,1.0));c+=uC1*0.16*w1;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`});
   mm.fog=false;const mst=new T.Mesh(mg,mm);mst.name="auroralook";mst.renderOrder=-35;mst.frustumCulled=false;W3.group.add(mst);
   S.layers.push({m:mst,f:.88,x:0});S.mistU=mm.uniforms;}

  /* 창문 불빛·탑 꼭대기 등불 (한 점 묶음) */
  const addGlow=(parent,list,size,op,color)=>{if(!list.length)return null;
    const p=new Float32Array(list.length*3),c=new Float32Array(list.length*3),col=lin(color);
    list.forEach((q,i)=>{p[i*3]=q[0];p[i*3+1]=q[1];p[i*3+2]=q[2];c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("color",new T.BufferAttribute(c,3));
    const pt=new T.Points(g,new T.PointsMaterial({map:glowTex(),size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
    pt.name="auroralook";pt.frustumCulled=false;parent.add(pt);return pt};
  S.winPts=[addGlow(mA,rowA.wins,.85,.55,"#ffd08a"),addGlow(mB,rowB.wins,.8,.6,"#ffd08a"),addGlow(mC,rowC.wins,.7,.55,"#ffd08a")].filter(Boolean);
  addGlow(mA,rowA.beacons,1.6,.7,"#ffe0a0");addGlow(mB,rowB.beacons,1.5,.72,"#ffe0a0");addGlow(mC,rowC.beacons,1.4,.7,"#ffe0a0");

  /* 3) 보스 무대 뒤 오로라 성채 (무대 한가운데 고정) */
  const A0=L.arena;
  if(A0){const cx=(A0.x0+A0.x1+1)/2,z=-40;
    const ci=buildCitadel(R,cx,z);
    const fCi=farMat({lit:"#eef4ea",shade:"#3a7e92",haze:"#1c666a",lo:1.4,hi:5.2,op:.98});
    const mCi=new T.Mesh(ci.geo,fCi);addLayer(mCi,null,-41);
    addGlow(mCi,ci.wins,.95,.7,"#ffd48e");addGlow(mCi,ci.beacons,2.3,.8,"#ffe2a6");
    /* 오로라 빛 문 (아치 안 원형 포털) */
    const pm=portalMat();const portal=new T.Mesh(new T.CircleGeometry(1.5,36),pm);portal.name="auroralook";portal.position.set(cx,5.2,z+.24);portal.renderOrder=-39;portal.frustumCulled=false;W3.group.add(portal);S.portal=pm;
    S.citadel=mCi;
    /* 성채 문 뒤 보랏빛 두루미(후광) */
    const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#3fd8c8"),transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
    halo.scale.set(16,12,1);halo.position.set(cx,5.4,z-.6);halo.name="auroralook";halo.renderOrder=-43;W3.group.add(halo);S.halo=halo;
  }

  /* 4) 소품 (전부 발판 윗면 위 · 접지 그림자 포함) */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const flat=x=>{const a=solidTop(x-.55),b=solidTop(x),c=solidTop(x+.55);return(a===b&&b===c)?b:-1};
  const clear=x=>{for(const c of(L.cps||[]))if(Math.abs(c.x-x)<1.9)return false;if(L.goal&&Math.abs(L.goal.x-x)<2.2)return false;if(Math.abs(L.exitX-x)<2.4)return false;
    for(const m of L.movers){const a=m.x0-1.2,b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.2;if(x>a&&x<b)return false}
    if(L.arena&&x>L.arena.x0-1.2&&x<L.arena.x1+1.2)return false;return true};
  const lanterns=[],crystals=[],shadows=[],glows=[];
  for(let x=4.4;x<L.W-3;x+=7.6+R()*3.4){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    const s=.82+R()*.2;lanterns.push({x,y:top+.02,z:-.46+R()*.05,s,a:(R()-.5)*.12,k:.96+R()*.08});
    shadows.push({x,y:top+.085,z:-.44,s:.62,w:1.15,h:.58,k:.8});glows.push([x,top+.02+1.39*s,-.46+R()*.03]);}
  /* 보스 무대 양 끝 큰 랜턴 */
  if(A0){[A0.x0+1.1,A0.x1-1.1].forEach(x=>{const top=flat(x);if(top<1)return;const s=1.24;lanterns.push({x,y:top+.02,z:-.5,s,a:0,k:1});
    shadows.push({x,y:top+.085,z:-.48,s:.8,w:1.35,h:.62,k:.85});glows.push([x,top+.02+1.39*s,-.5]);});}
  for(let x=2.2;x<L.W-1.4;x+=4.6+R()*4.2){const top=flat(x);if(top<1||top>6||!clear(x))continue;
    const s=.5+R()*.4;crystals.push({x,y:top+.02,z:-.56+R()*.06,s,a:(R()-.5)*.4,k:.94+R()*.1});
    shadows.push({x,y:top+.07,z:-.54,s:s*.7,w:1.0,h:.5,k:.7});}
  const propsM=new T.MeshLambertMaterial({vertexColors:true});
  const lampCoreM=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  const crysM=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#2a9a94"),emissiveIntensity:.35});
  if(lanterns.length){field(lanternGeo(),propsM,lanterns,{r:1.4,W:60,recv:false});field(lanternCoreGeo(),lampCoreM,lanterns,{r:1.4,W:60,recv:false,cast:false});}
  if(crystals.length)field(crystalGeo(),crysM,crystals,{r:1.2,W:60,recv:false});
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
   if(shadows.length)field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false});}
  /* 랜턴 불빛 망울 (한 점 묶음) */
  if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3),w=lin("#ffd486");
    glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const gp=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:2.0,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    gp.name="auroralook";gp.frustumCulled=false;S.group.add(gp);S.glow=gp;}

  /* 5) 떠다니는 별빛 가루 (아주 느리게 위로) */
  {const nM=low?42:100,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM);
    const cols=["#b9fff0","#9fe6ff","#d9ccff","#ffe9b8"].map(lin),rs=rand(857);
    for(let i=0;i<nM;i++){const x=-8+rs()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=2.0+rs()*9.6;pos[i*3+2]=-1.0-rs()*5.4;
      const c=cols[(rs()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0018+rs()*.0032}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:sparkTex(),size:.34,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name="auroralook";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;}
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  /* 상아·청록 대리석 바닥 벽 */
  const marble=marbleMat();S.mats=[marble];
  W3.group.traverse(o=>{if(o.name==="auroralook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=marble;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}});
  /* 매끈한 청록 대리석 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 움직이는 발판 → 상아·청록 대리석 판 + 금실 끝 */
  const movT=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#eef2e8";g.fillRect(0,0,256,64);
    g.fillStyle="rgba(47,138,140,.10)";for(let i=0;i<200;i++)g.fillRect((i*97)%256,(i*53)%64,12+((i*31)%22),1.4);
    g.fillStyle="#2f8a8c";g.fillRect(0,0,256,9);g.fillRect(0,55,256,9);
    g.fillStyle="#8fe4d4";g.fillRect(0,9,256,3);
    g.fillStyle="#f0d28a";g.fillRect(0,22,256,4);g.fillRect(0,40,256,4);
    g.fillStyle="#ffe9a8";g.fillRect(0,23,256,1.5);g.fillRect(0,41,256,1.5);
    /* 가운데 오로라 다이아 문양 */
    g.save();g.translate(128,32);g.fillStyle="#4fd6ff";g.beginPath();g.moveTo(0,-13);g.lineTo(11,0);g.lineTo(0,13);g.lineTo(-11,0);g.closePath();g.fill();
    g.fillStyle="#c8fff2";g.beginPath();g.moveTo(0,-7);g.lineTo(5,0);g.lineTo(0,7);g.lineTo(-5,0);g.closePath();g.fill();g.restore();
    [12,244].forEach(x=>{g.fillStyle="#f0d28a";g.fillRect(x-7,20,14,24);g.fillStyle="#fff2c0";g.fillRect(x-7,20,14,4);});
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.62,metalness:.03,envMapIntensity:.4});
  const goldM=A.std({color:0xf0d28a,roughness:.42,metalness:.45,envMapIntensity:.6});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=goldM})});
  /* 끝 문: 예전 돌기둥·문틀·문판·빛망울을 숨기고 대리석 아치 + 오로라 빛 문으로 */
  {const mossy=A.stone(true).map,x=L.exitX;
   W3.group.traverse(o=>{if(!o||o.name==="auroralook")return;
     if(o.isSprite){if(Math.abs((o.position?o.position.x:0)-x)<2.4)o.visible=false;return}
     if(!o.isMesh||!o.material||o.isInstancedMesh)return;const m=o.material;
     if(m===M.chim||(m.map&&m.map===mossy)||(m.isMeshBasicMaterial&&o.geometry&&o.geometry.type==="PlaneGeometry"&&Math.abs((o.position?o.position.x:0)-x)<2.4&&o.position.z<-.5))o.visible=false;});
   let ty=2;try{ty=L.topAt?L.topAt(Math.floor(x)):2}catch(e){}
   const gs=[];const lo="#4a8e9c",hi="#eaf4ea",tl="#d8b878",th="#fff0c0";
   const put=(g,y0,y1,l,h)=>gs.push(paint(g,l||lo,h||hi,y0,y1));
   [-1.05,1.05].forEach(dx=>{
     put(new T.CylinderGeometry(.30,.36,.14,12).translate(x+dx,ty+.07,-.9),ty,ty+.14);
     put(new T.CylinderGeometry(.22,.26,2.25,12).translate(x+dx,ty+1.25,-.9),ty+.1,ty+2.4);
     put(new T.CylinderGeometry(.30,.24,.14,12).translate(x+dx,ty+2.47,-.9),ty+2.4,ty+2.54,tl,th);});
   put(new T.TorusGeometry(1.05,.15,8,24,Math.PI).translate(x,ty+2.58,-.9),ty+2.5,ty+3.7,tl,th);
   put(new T.OctahedronGeometry(.22,0).scale(1,1.3,.5).translate(x,ty+4.0,-.82),ty+3.7,ty+4.3,"#8ff4e4","#ffffff");
   const gm=new T.Mesh(merge(gs),new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.06,envMapIntensity:.5}));
   gm.name="auroralook";gm.frustumCulled=false;W3.group.add(gm);
   /* 오로라 빛 문 판 */
   const pm=portalMat(.62);const door=new T.Mesh(new T.CircleGeometry(0.98,28),pm);door.name="auroralook";door.position.set(x,ty+2.58,-1.16);door.renderOrder=-30;door.frustumCulled=false;W3.group.add(door);S.exitPortal=pm;
   /* 작은 랜턴 두 개 + 빛망울 */
   const lm=new T.Mesh(lanternGeo(),new T.MeshLambertMaterial({vertexColors:true}));lm.name="auroralook";lm.scale.setScalar(.62);lm.position.set(x-1.75,ty+.02,-.74);lm.frustumCulled=false;W3.group.add(lm);
   const lm2=lm.clone();lm2.position.x=x+1.75;W3.group.add(lm2);
   const cm=new T.Mesh(lanternCoreGeo(),new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));cm.name="auroralook";cm.scale.setScalar(.62);cm.position.set(x-1.75,ty+.02,-.74);cm.frustumCulled=false;W3.group.add(cm);
   const cm2=cm.clone();cm2.position.x=x+1.75;W3.group.add(cm2);
   const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#7ff0dc"),transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
   sp.scale.set(5.0,5.0,1);sp.position.set(x,ty+2.6,-1.2);sp.name="auroralook";W3.group.add(sp);
   const sp2=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#ffd486"),transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
   sp2.scale.set(1.7,1.7,1);sp2.position.set(x-1.75,ty+1.0,-.5);sp2.name="auroralook";W3.group.add(sp2);const sp3=sp2.clone();sp3.position.x=x+1.75;W3.group.add(sp3);}
  /* 보스 무대 붉은 현수막(공중에 뜬 장식) 숨기기 */
  if(L.arena){const a0=L.arena.x0-2,a1=L.arena.x1+9;
   W3.group.traverse(o=>{if(!o||o.name==="auroralook"||!o.isMesh||o.isInstancedMesh)return;
     if(Math.abs(o.position.z+1.45)<.12&&o.position.y>7.6&&o.position.y<9.4&&o.position.x>a0&&o.position.x<a1)o.visible=false;});}
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.haze);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#d9e8ff"));LT.moon.intensity=.9;
  LT.hemi.color.copy(lin("#a8e4dc"));LT.hemi.groundColor.copy(lin("#2c6a6e"));LT.hemi.intensity=.50;
  LT.amb.color.copy(lin("#9fd8e0"));LT.amb.intensity=.22;
  LT.key.color.copy(lin("#e6fff4"));LT.key.intensity=.30;
  LT.rim.color.copy(lin("#b993ff"));LT.rim.intensity=.78;
  A.renderer.toneMappingExposure=.90}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 대리석 덮개 숨기기 (#428) */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 오로라 문·불빛·별가루를 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  if(S.portal)S.portal.uniforms.uT.value=t;
  if(S.mistU)S.mistU.uT.value=t;
  if(S.exitPortal)S.exitPortal.uniforms.uT.value=t;
  if(S.halo)S.halo.material.opacity=.24+.07*Math.sin(t*1.3);
  if(S.glow)S.glow.material.opacity=.56+.14*Math.sin(t*1.9);
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV,bx=S.moteX;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];if(a[i*3+1]>12.4)a[i*3+1]=1.9;if(a[i*3]>cx+26)a[i*3]-=52;if(a[i*3]<cx-26)a[i*3]+=52}
    S.motes.geometry.attributes.position.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+10;A.scene.fog.far=cam.d+68;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.0,1.02,1.035],sat:1.14,con:1.05,vig:.12,bl:.11,th:.96,lift:[.002,.004,.006]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 오로라 성채 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W=make(A);
  return {
    on:d=>is64(d)?W.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(is64(d))W.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(is64(d)){try{m1.after&&m1.after(d)}catch(e){}W.after(d)}else{W.after(d);try{m1.after&&m1.after(d)}catch(e){}}},
    tick:()=>{try{m1.tick&&m1.tick()}catch(e){}W.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}try{W.mood&&W.mood(k)}catch(e){}},
    state:()=>W.state()||(m1.state?m1.state():null)
  };
};
function is64(d){return !!d&&d.theme==="skyaurora"&&d.wk==="sky"&&d.n595===4&&d.id==="6-4"}
})();
