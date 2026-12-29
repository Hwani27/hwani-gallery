/* 2-3 '불꽃 요새' 새 그림체 (기본 켜짐 · ?look=off/?look=0/?look=classic 이면 예전 그림체)
   - js/jump-star-look.js(1-1·1-2) 와 js/jump-star-look-w2.js(2-1) 가 만든 window.JUMPLOOK 을 한 겹 더 감싸,
     현재 스테이지가 2-3 일 때만 이 모듈이 그린다. 다른 스테이지는 앞 모듈들에 그대로 넘긴다.
   - 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 아무것도 감싸지 않는다 → 예전 그림체 그대로다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 2-3 '불꽃 요새'(fortress): 붉은 사암·흑요석 성벽과 요새 탑·성가퀴, 용암 호수와 용암 폭포,
     불꽃 화로와 깃발, 자줏빛 노을 하늘의 성채. 버섯·초록 수풀·막대기형 오브젝트 없이 성채 테마만 쓴다.
   - 파일을 따로 둔 까닭: jump-star-look.js·jump-star-look-w2.js 는 다른 스테이지와 함께 고치는 파일이라
     충돌을 줄이려고 2-3 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

function make(A){
const on=def=>!!def&&def.id==="2-3";
/* 해: 왼쪽 앞 낮은 자리. 자줏빛 하늘 아래로 지는 붉은 노을 해 */
const SUN=[-10,7,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const PAL={skyTop:"#1a0a44",skyMid:"#5a2674",skyLow:"#ff8a3c",glow:"#ffe2a0",haze:"#d0684e",hazeCool:"#603a8c",lit:"#ffdcb0",shade:"#3a1c54"};
/* 먼 레이어일수록 서늘하고 옅게, 가까운 레이어일수록 진하고 따뜻하게: 층 분리를 색으로 */
const PAL_FAR={lit:"#d8b4cc",shade:"#40306e",haze:"#c86a66",hazeCool:"#7c56aa"},
      PAL_MID={lit:"#ffd6a8",shade:"#44225f",haze:"#cf6a50",hazeCool:"#6a3f96"};
let S=null,blob0=null;
const texs={};

/* 요새 색: 아래는 자줏빛 그늘진 사암, 위로 갈수록 노을빛 붉은 사암. 성가퀴는 밝은 사암, 지붕은 자줏빛 */
const B_LO="#5a2450",B_HI="#e68256",M_LO="#ffc48a",M_HI="#ffeac0",R_LO="#2c1856",R_HI="#7a4096",
      F_LO="#ff5a3a",F_HI="#ffb04a",W_LO="#ffb648",W_HI="#fff0c0";

/* ---------- 모양 만들기 (1-1·2-1 새 그림체와 같은 합치기·칠하기) ---------- */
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
/* 면이 꺾인 바위 덩이(납작하게 쓸 수 있게) */
function chunk(r,x,y,z,detail,sy){const g=(new T.IcosahedronGeometry(r,detail||0)).toNonIndexed();g.scale(1,sy||1,1);g.computeVertexNormals();g.translate(x||0,y||0,z||0);return g}
/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook23";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}

/* ---------- 재질 ---------- */
/* 성벽돌 셰이더(1-1·2-1 것과 같은 셈): 도드라진 사각 성벽돌과 그 사이 줄눈. 가까우면 돌마다 둥근 모서리, 멀면 고른 색으로 녹인다 */
function stoneMat(o){const m=A.std({color:16777215,roughness:.92,envMapIntensity:.22,flatShading:false});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying vec3 vNw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vNw=normalize(mat3(modelMatrix)*nw);}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;varying vec3 vNw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(vNw));vec2 q=an.y>0.7?vLw.xz:vLw.xy;
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.86+0.34*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.022;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.115);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.035,-0.045),hs,0.115)-lbox(lp-vec2(0.035,-0.045),hs,0.115);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.76,lh(id+7.0))*0.75);st*=0.88+0.24*lh(id+13.0);
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"lookstonew23";return m}
/* 먼 풍경: 빛을 받지 않고, 해 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다. 깃발·창 같은 얇은 판을 위해 양면 */
function farMat(P0){const P=P0||PAL;const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(P.lit)},uShade:{value:lin(P.shade)},uHaze:{value:lin(P.haze)},uCool:{value:lin(P.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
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
/* 용암 폭포 그림: 위아래로 이어 붙여도 이음새가 없도록 세로 주기 결만 담는다 (밝기 색 변화는 정점 색으로) */
function fallTex(){if(texs.fall)return texs.fall;const c=document.createElement("canvas");c.width=64;c.height=128;const g=c.getContext("2d");
  for(let y=0;y<128;y++){const k=.5+.5*Math.cos(y/128*6.2832*2);g.fillStyle=`rgb(${Math.round(250+5*k)},${Math.round(158+40*k)},${Math.round(62+22*k)})`;g.fillRect(0,y,64,1)}
  const r=rand(19);
  for(let i=0;i<30;i++){const x=r()*64,w=2+r()*7,y0=r()*128,h=18+r()*60,bright=r()<.6,a=.28+r()*.34,b=.16+r()*.2;
    const q=g.createLinearGradient(0,0,0,h);
    if(bright){q.addColorStop(0,"rgba(255,246,206,0)");q.addColorStop(.5,`rgba(255,${222+r()*28|0},${140+r()*60|0},${a})`);q.addColorStop(1,"rgba(255,246,206,0)")}
    else{q.addColorStop(0,"rgba(140,40,14,0)");q.addColorStop(.5,`rgba(140,42,14,${b})`);q.addColorStop(1,"rgba(140,40,14,0)")}
    g.save();g.translate(x,y0);g.fillStyle=q;g.fillRect(0,0,w,h);g.fillRect(0,128,w,h);g.fillRect(0,-128,w,h);g.restore()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;A.keepTex(t);return texs.fall=t}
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
/* 영혼 모래 그림: 검붉은 현무암 바탕에 노란 균열 */
function crackTex(){if(texs.crack)return texs.crack;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
  g.fillStyle="#2a1230";g.fillRect(0,0,64,64);const r=rand(71);
  for(let i=0;i<14;i++){const x=r()*64,y=r()*64,w=8+r()*18,h=5+r()*10;g.fillStyle="rgba(80,32,52,.55)";g.beginPath();g.ellipse(x,y,w,h,r(),0,6.3);g.fill()}
  g.lineCap="round";for(let i=0;i<7;i++){let x=r()*64,y=r()*64;g.strokeStyle=i%2?"#ff8a2a":"#ffd45a";g.lineWidth=1.5+r()*2;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.5)*18;y+=(r()-.5)*18;g.lineTo(x,y)}g.stroke()}
  const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"rgba(255,190,110,.30)");gr.addColorStop(.5,"rgba(255,120,40,.08)");gr.addColorStop(1,"rgba(40,10,30,.30)");g.fillStyle=gr;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.crack=t}
/* 발광석(금빛 덩이) 그림 */
function glowBlockTex(){if(texs.glowB)return texs.glowB;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
  g.fillStyle="#6a3a14";g.fillRect(0,0,64,64);const r=rand(83);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=2+i*16+(r()-.5)*3,y=2+j*16+(r()-.5)*3,w=11+r()*3,h=11+r()*3;
    const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,"#ffe98c");q.addColorStop(.6,"#ffb43c");q.addColorStop(1,"#e8771a");g.fillStyle=q;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,4):g.rect(x,y,w,h);g.fill()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.glowB=t}
function haloPoints(list,size,op){if(!list.length)return null;
  const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3),c=new T.Color;
  list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];c.copy(lin(p[3]));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({map:glowTex(),size:size,sizeAttenuation:true,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:op||.5,toneMapped:false});
  const q=new T.Points(g,m);q.name="skylook23";q.frustumCulled=false;return q}

/* ---------- 요새 건물 조립 도우미 (모두 farMat 레이어: {P 일반, E 발광, H 빛망울, z}) ---------- */
function farLayer(hz,ms){return {P:[],E:[],H:[],hz:hz,ms:ms}}
/* 몸통 색: 아래는 짙은 자줏빛 → 가운데 붉은 사암 → 위는 노을빛 사암 (먼 외성은 자줏빛 그대로) */
const WST=(b,h)=>[[b,"#4e1e4e"],[b+h*.4,"#96444a"],[b+h*.72,"#ce6c4e"],[b+h,"#f2a068"]],FST=(b,h)=>[[b,"#2c1c58"],[b+h*.38,"#44307a"],[b+h*.7,"#68448c"],[b+h,"#9c5c8c"]];
function fBody(o,x,base,z,w,h,d,stops,top){const g=new T.BoxGeometry(w,h,d);g.translate(x,base+h/2,z);o.P.push(farTag(paintStops(g,stops),o.hz,o.ms,top===undefined?base+h:top))}
function fBox(o,x,y0,z,w,h,d,lo,hi,top){const g=new T.BoxGeometry(w,h,d);g.translate(x,y0+h/2,z);o.P.push(farTag(paint(g,lo,hi,y0,y0+h),o.hz,o.ms,top===undefined?y0+h:top))}
function fCone(o,x,y0,z,r,h,seg,lo,hi,ry,top){const g=new T.ConeGeometry(r,h,seg||4);if(ry)g.rotateY(ry);g.translate(x,y0+h/2,z);o.P.push(farTag(paint(g,lo,hi,y0,y0+h),o.hz,o.ms,top===undefined?y0+h:top))}
function fCyl(o,x,y0,z,r0,r1,h,seg,lo,hi,top){const g=new T.CylinderGeometry(r1,r0,h,seg,1);g.translate(x,y0+h/2,z);o.P.push(farTag(paint(g,lo,hi,y0,y0+h),o.hz,o.ms,top===undefined?y0+h:top))}
function fRock(o,x,y0,z,r,sy,lo,hi){const g=chunk(r,0,0,0,0,sy||.8);g.translate(x,y0+r*sy*.55,z);o.P.push(farTag(paint(g,lo,hi,y0,y0+r*1.6),o.hz,o.ms,y0+r*1.3))}
function fGlow(o,x,y,z,w,h,lo,hi){const g=new T.BoxGeometry(w,h,0.06);g.translate(x,y,z);o.E.push(paint(g,lo||W_LO,hi||W_HI,y-h/2,y+h/2))}
function fFlag(o,x,y,z,w,h){const g=new T.PlaneGeometry(w,h);g.translate(x+w/2,y-h/2,z+.01);o.P.push(farTag(paint(g,F_LO,F_HI,y-h,y),o.hz*.6,o.ms*.5,y))}
/* 걸어 둔 긴 깃발: 아래가 제비꼬리로 갈라진 천 + 가운데 금빛 문장 */
function fBanner(o,x,y,z,w,h){const TR=[[0,1,2],[0,2,3],[0,3,4]],P=[[-w/2,0],[w/2,0],[w/2,-h],[0,-h+w*.34],[-w/2,-h]],pos=[],nor=[],col=[],lo=lin("#7e1836"),hi=lin("#e04a3c"),c=new T.Color;
  TR.forEach(t=>t.forEach(i=>{const v=P[i];pos.push(v[0],v[1],0);nor.push(0,0,1);c.copy(lo).lerp(hi,clamp(1+v[1]/h,0,1));col.push(c.r,c.g,c.b)}));
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.translate(x,y,z);
  o.P.push(farTag(g,o.hz*.5,o.ms*.4,y));
  fGlow(o,x,y-h*.3,z+.02,w*.44,w*.44,"#ffcf5a","#fff0b0")}
function fBrazier(o,x,y,z,s,halo){s=s||1;
  fCyl(o,x,y-.26*s,z,.05*s,.07*s,.26*s,6,"#241826","#4e3440",y+.02*s);
  fCyl(o,x,y-.03*s,z,.21*s,.13*s,.16*s,7,"#241826","#523844",y+.13*s);
  const g=new T.ConeGeometry(.14*s,.44*s,6);g.translate(x,y+.3*s,z);o.E.push(paint(g,"#ff7a1a","#ffe68a",y+.06*s,y+.54*s));
  if(halo!==false)o.H.push([x,y+.34*s,z+.1,0xffb04a]);
}
/* 요새 탑: 사암 몸통 + 성가퀴(앞·뒤 두 줄) + 뾰족/평평한 윗모습 + 창 슬릿 + 깃발 */
function fTower(o,x,base,z,w,h,op){op=op||{};const d=op.d||1.3,top=base+h;
  fBody(o,x,base,z,w,h,d,(op.far?FST:WST)(base,h),top);
  fBox(o,x,top-.32,z,w+.14,.16,d+.14,"#44205a","#6a3876",top-.16);
  const gap=op.gap||.66,n=Math.max(2,Math.round(w/gap)),gg=w/n,mw=gg*.58,mh=op.mh||.44;
  for(let i=0;i<n;i++){const mx=x-w/2+gg*(i+.5);fBox(o,mx,top-.04,z+d/2-.13,mw,mh,.34,op.mlo||M_LO,op.mhi||M_HI,top+mh);fBox(o,mx,top-.04,z-d/2+.13,mw,mh,.34,op.mlo||M_LO,op.mhi||M_HI,top+mh)}
  const rh=op.rh||w*.95;
  if(op.roof)fCone(o,x,top+mh*.5,z,w*(op.rw||.84),rh,op.rseg||4,op.rlo||R_LO,op.rhi||R_HI,(op.rseg||4)===4?Math.PI/4:0,top+mh*.5+rh);
  if(op.win!==0){const nw=op.win||2;for(let i=0;i<nw;i++){const wy=base+h*(.34+.26*(i%3))+(i>=3?.1*h:0),wx=x+(op.wx||0)+(i%2&&nw>1?(i%2?w*.17:-w*.17):0);
    fGlow(o,wx,wy,z+d/2+.04,op.ww||.18,op.wh||.4,op.wlo,op.whi);if(op.halo&&i===0)o.H.push([wx,wy,z+d/2+.14,0xffb04a])}}
  if(op.flag){const fh=op.flag,fx=x+(op.fx||0);
    /* 깃대를 지붕 꼭대기(또는 성가퀴 위)부터 세우고, 깃발은 깃대 꼭대기에 달아 허공에 뜬 조각처럼 보이지 않게 한다 */
    const apex=top+mh*.5+(op.roof?rh:0),pb=op.roof?apex-.18:top+mh*.3,pt=(op.roof?apex:top+mh)+fh*.95;
    fBox(o,fx,pb,z,.075,pt-pb,.075,"#3a1e3a","#8a5a70",pt);
    fFlag(o,fx,pt+.02,z+.07,fh*1.35,fh*.46);
    fGlow(o,fx,pt+.07,z+.1,.11,.11,"#ffd66a","#fff2b8")}}
/* 이어지는 성벽 + 아래 턱돌·버팀벽 + 윗 성가퀴 + 총안(발광 창) */
function fWall(o,x0,x1,base,z,h,op){op=op||{};const w=x1-x0;if(w<.3)return;const x=(x0+x1)/2,top=base+h,d=op.d||1.05;
  fBody(o,x,base,z,w,h,d,(op.far?FST:WST)(base,h),top);
  /* 아래 턱돌: 짙은 자줏빛 받침 */
  fBox(o,x,base,z+d/2+.06,w,.28,.2,"#3a1f48","#5c3468",base+.28);
  /* 버팀벽: 성벽 앞으로 조금 튀어나온 받침 기둥 */
  if(op.butt!==0&&w>2.2){const nb=Math.max(1,Math.round(w/3.4));for(let i=0;i<nb;i++){const bx=x0+(i+.5)*w/nb;fBox(o,bx,base,z+d/2+.11,.44,h*.88,.22,op.lo||B_LO,op.hi||B_HI,base+h*.88)}}
  const gap=op.gap||.68,n=Math.max(1,Math.round(w/gap)),gg=w/n,mw=gg*.58,mh=op.mh||.4;
  for(let i=0;i<n;i++)fBox(o,x0+gg*(i+.5),top-.04,z+d/2-.12,mw,mh,.3,op.mlo||M_LO,op.mhi||M_HI,top+mh);
  if(op.slit!==0){const ns=Math.max(1,Math.round(w/3.6));for(let i=0;i<ns;i++){const sx=x0+(i+.5)*w/ns;fGlow(o,sx,base+h*.6,z+d/2+.04,.12,.28)}}
}
/* 성문: 양쪽 탑 사이 윗돌 + 어두운 아치 입구 + 철문 격자 */
function fGate(o,xc,base,z,span,tw,h,op){op=op||{};const hw=span/2,top=base+h,d=1.35;
  fTower(o,xc-hw-tw/2,base,z,tw,h,Object.assign({roof:true,flag:.9,win:3,d:d},op.tvA||{}));
  fTower(o,xc+hw+tw/2,base,z,tw,h,Object.assign({roof:false,flag:0,win:3,d:d},op.tvB||{}));
  const bw=span+tw*.4;
  fBody(o,xc,top-1.25,z,bw,1.25,1.25,FST(top-1.25,1.25),top);
  const gn=Math.max(2,Math.round(bw/.68)),gg=bw/gn;
  for(let i=0;i<gn;i++)fBox(o,xc-bw/2+gg*(i+.5),top-.04,z+.5,gg*.58,.42,.3,M_LO,M_HI,top+.42);
  fBox(o,xc,base,z+.05,span-tw*.35,top-1.5-base,.1,"#1c1030","#2c1840",top);
  for(let i=-1;i<=1;i++)fBox(o,xc+i*span*.2,base+.15,z+.16,.09,top-2.1-base,.09,"#241a30","#4c3a52",top);
  for(let j=0;j<3;j++)fBox(o,xc,base+1.15+j*(top-3.1-base)/2.4,z+.16,span-tw*.5,.08,.09,"#241a30","#4c3a52",top);}
/* 레이어 묶음: 일반 메시 1 + 발광 메시 1 + 빛망울 점 1 → 드로우콜 2~3개 */
function commit(o,far,hs,ho){const g=new T.Group();
  if(o.P.length)g.add(new T.Mesh(merge(o.P,FK),far));
  if(o.E.length)g.add(new T.Mesh(merge(o.E),S.glowM));
  if(o.H.length){const hp=haloPoints(o.H,hs||1.5,ho||.5);if(hp){hp.material.userData.base=ho||.5;g.add(hp);(S.halos||(S.halos=[])).push(hp.material)}}
  return g}

/* ---------- 덮개(발판 윗면) 한 칸: 사암 성가퀴 판석. 앞 모서리가 둥글고 아래로 물결지며 늘어난다 ---------- */
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin("#c8764e"),back=lin("#7a3a52"),lip=lin("#f2aa6c"),low=lin("#8a3a4a"),edge=lin("#d98050");
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,edge],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 불꽃 화로·현무암 조각·불티 결정 ---------- */
/* 발판 가장자리에 놓는 철제 화로: 받침 + 기둥 + 그릇 */
function brazierGeo(){const ps=[];
  const add=(g,lo,hi,y0,y1)=>{ps.push(paint(g,lo,hi,y0,y1))};
  add(new T.CylinderGeometry(.17,.21,.07,7).translate(0,.035,0),"#241826","#523844",0,.07);
  add(new T.CylinderGeometry(.05,.07,.26,6).translate(0,.2,0),"#241826","#4e3440",.07,.33);
  add(new T.CylinderGeometry(.21,.12,.16,8).translate(0,.42,0),"#281a28","#6a4648",.34,.5);
  add(new T.TorusGeometry(.205,.028,4,8).rotateX(Math.PI/2).translate(0,.5,0),"#3a2632","#805850",.47,.53);
  return merge(ps)}
function flameGeo(){const ps=[];const g=new T.ConeGeometry(.135,.44,6).translate(0,.74,0);ps.push(paint(g,"#ff7a1a","#ffe68a",.5,.96));
  const g2=new T.ConeGeometry(.075,.26,5).translate(.02,.64,.05);ps.push(paint(g2,"#ffe07a","#fff6cc",.5,.78));return merge(ps)}
/* 현무암 주상절리 다발(육각 기둥) */
function basaltGeo(){const ps=[];const col=(r0,r1,h,x,z,ry)=>{const g=new T.CylinderGeometry(r1,r0,h,6,1).toNonIndexed();g.computeVertexNormals();g.rotateY(ry||0);g.translate(x,h/2-.02,z);ps.push(g)};
  for(let i=0;i<5;i++){const a=i*1.256,x=Math.cos(a)*.3,z=Math.sin(a)*.22,h=1.3+((i*37)%5)*.42;col(.19,.22,h,x,z,i*.7)}
  col(.22,.24,2.7,0,0,0);
  return merge(ps.map(g=>paint(g,"#2a1a3e","#7a4a6a",0,2.6)))}
/* 흑요석 바위 2종 */
function rockGeo(kind){const parts=[];
  if(kind===0)parts.push(chunk(.6,0,.4,0,0,.74),chunk(.38,.44,.27,.12,0,.8));
  else parts.push(chunk(.9,0,.58,0,0,.72),chunk(.5,-.68,.36,.2,0,.78),chunk(.42,.68,.34,-.1,0,.8));
  return merge(parts.map(g=>paint(g,"#2c1c40","#8a5674",0,1.5)))}
/* 불티 결정: 뾰족한 주황·노랑 조각 */
function emberGeo(){const ps=[];
  [[0,.2,0,.17,.42],[.16,.11,.05,.12,.3],[-.13,.1,-.06,.11,.26],[.02,.09,.16,.09,.22]].forEach(([x,y,z,r,h])=>{const g=new T.OctahedronGeometry(r);g.scale(1,h/r*.75,1);g.translate(x,y+h*.42,z);ps.push(g)});
  return merge(ps.map(g=>paint(g,"#ff7a26","#fff0a0",0,.55)))}
/* 작은 흑요석 자갈 */
function pebbleGeo(){return merge([chunk(.34,0,.14,0,0,.55)].map(g=>paint(g,"#2c1c40","#7a4a6a",0,.32)))}

/* ---------- nth5 타일(마그마·발광석·영혼모래): 별 그림체에서는 buildNether5 가 안 그리므로 여기서 그린다 ---------- */
function buildNth(W3,L){
  const mg=[],gs=[],ss=[];
  for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){const v=L.t[y*L.W+x];if(v===7)mg.push([x+.5,y+.5,0]);else if(v===8)gs.push([x+.5,y+.5,0]);else if(v===9)ss.push([x+.5,y+.5,0])}
  const mk=(list,mat,h,top)=>{if(!list.length)return null;const geo=new T.BoxGeometry(1,h,1.2);const m=new T.InstancedMesh(geo,mat,list.length);m.name="skylook23";const d=new T.Object3D;
    list.forEach((p,i)=>{d.position.set(p[0],p[1]+(top||0),p[2]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;W3.group.add(m);return m};
  if(mg.length){const t=magmaTex("w23magma",607,{A:"#52303c",B:"#3a2232",C:"#824a44",L0:"#d9581e",L1:"#ff8b33",L2:"#ffd47a"});const mat=new T.MeshStandardMaterial({map:t,emissive:new T.Color("#ff6a1a"),emissiveIntensity:.46,emissiveMap:t,roughness:.82,envMapIntensity:.15});
    mk(mg,mat,1.05,.02);W3.lightSpots.push({x:mg[0][0]+.5,y:mg[0][1]+.3,z:.6,col:16734746,i:1.4})}
  if(gs.length){const t=glowBlockTex();const mat=new T.MeshStandardMaterial({map:t,emissive:new T.Color("#ffffff"),emissiveIntensity:.9,emissiveMap:t,roughness:.55,envMapIntensity:.2});
    mk(gs,mat,1,0);
    gs.forEach(p=>W3.lightSpots.push({x:p[0],y:p[1],z:1.1,col:16760944,i:1.9}));
    const hp=haloPoints(gs.map(p=>[p[0],p[1],p[2]+.25,0xffcf5a]),1.9,.5);if(hp){hp.renderOrder=1;W3.group.add(hp);(S.halos||(S.halos=[])).push(hp.material)}}
  if(ss.length){const mat=new T.MeshStandardMaterial({map:crackTex(),color:new T.Color("#6a4a5a"),roughness:.97,envMapIntensity:.1});mk(ss,mat,1,0)}
}

/* ---------- 뒤 풍경: 자줏빛 노을 하늘, 먼 화산 능선, 먼 외성, 주 성채 스카이라인, 용암 호수 위 망루와 성문, 폐허 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(2307),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],halos:[],t:0,hero:null};
  S.glowM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false});
  W3.far.visible=false;
  const add=(m,f)=>{m.name="skylook23";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x});return m};
  const farFar=farMat(PAL_FAR),farMid=farMat(PAL_MID);
  /* 카메라가 x=0..206 을 지날 때 깊이별 레이어는 (1-f)*x 만큼만 흐른다. 먼 레이어는 화면에 실제로 보일 구간만 좁게 지어 가볍다 */
  /* 0) 하늘: 깊은 자줏빛 위 → 자줏빛 중단 → 호박빛 수평선. 해 쪽(왼쪽 앞)에 노을 번짐 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},s:{value:new T.Vector3(-.5,.035,-.865).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(-0.01,0.06,y));k=mix(k,a,smoothstep(0.04,0.17,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,4.0)*0.5);k+=g*(pow(q,10.0)*0.16+pow(q,60.0)*0.26+pow(q,400.0)*0.5);gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;add(sky,1);S.sky=sky;
  /* 1) 먼 화산 능선 (f .94, z -72): 자줏빛 아래 → 살구빛 봉우리 */
  {const rr=rand(331),gs=[];
    for(let x=-32;x<48;x+=11+rr()*6){const h=10+rr()*8,r=6.5+rr()*3.5,z=-72+rr()*5;
      const g=new T.ConeGeometry(r,h,6);g.rotateY(rr()*3);g.translate(x,h/2-.6,z);
      gs.push(farTag(paintStops(g,[[0,"#44305f"],[h*.34,"#683e82"],[h*.6,"#9c4e88"],[h*.83,"#dd786e"],[h,"#ffbe7c"]]),.07,.6,h*.72))}
    for(let x=-26;x<44;x+=8+rr()*5){const h=5+rr()*4,r=4+rr()*2.2,z=-64+rr()*5;
      const g=new T.ConeGeometry(r,h,5);g.rotateY(rr()*3);g.translate(x,h/2-.6,z);
      gs.push(farTag(paintStops(g,[[0,"#4a3468"],[h*.45,"#764686"],[h*.8,"#c4647e"],[h,"#ffb478"]]),.08,.58,h*.7))}
    add(new T.Mesh(merge(gs,FK),farFar),.94);}
  /* 2) 먼 외성 실루엣 (f .90, z -44.5): 성벽 한 줄과 우뚝한 탑들(뾰족 지붕·멀리 빛나는 창) */
  {const rr=rand(2207),o=farLayer(.09,.44),Z=-44.5;
    fWall(o,-30,52,0,Z-1.0,3.8,{d:1.5,gap:.95,mh:.5,slit:0,butt:0,far:true,mlo:"#d89aa8",mhi:"#f8c8c0"});
    for(let x=-24;x<48;x+=7+rr()*5){const w=2.4+rr()*1.4,h=8+rr()*5.5;
      fTower(o,x,0,Z,w,h,{d:1.5,far:true,roof:rr()<.72,rh:w*1.2,win:2+(rr()*2|0),flag:rr()<.4?1.0:0,gap:.88,mh:.48,mlo:"#d89aa8",mhi:"#f8c8c0",rlo:"#2a1a58",rhi:"#6a4494"});}
    add(commit(o,farFar,.9,.4),.90);}
  /* 3) 주 성채 스카이라인 (f .85, z -25): 탑과 탑을 잇는 성가퀴 성벽, 창과 깃발, 성벽 틈으로 흐르는 용암 폭포 */
  {const rr=rand(4409),o=farLayer(.05,.5),Z=-25;
    let px=-16,pr=null;const walls=[];
    while(px<48){const w=1.9+rr()*.8,h=4.6+rr()*3.0,cx0=px+w/2;
      if(pr!==null&&px-pr>1){const hW=2.1+rr()*1.3; fWall(o,pr,px,0,Z-1.0,hW,{d:.85}); walls.push([pr,px,hW]);}
      const rf=rr()<.62;
      const top=h+(rf?w*(.9+rr()*.25)+.44:.44);
      fTower(o,cx0,0,Z,w,h,{d:1.15,roof:rf,rh:w*(.9+rr()*.25),win:1+(rr()<.5?1:0),flag:!rf&&rr()<.55?.7+rr()*.4:0,halo:true,
        hi:rr()<.5?"#e4885a":"#d67a5c",lo:rr()<.5?B_LO:"#5e2850"});
      if(!rf&&rr()<.55)fBrazier(o,cx0,top+.02,Z+.2,.8,true);
      pr=px+w;px=pr+5+rr()*4.5;}
    S.fallT=fallTex().clone();S.fallT.needsUpdate=true;S.fallT.wrapS=S.fallT.wrapT=T.RepeatWrapping;
    S.fallM=new T.MeshBasicMaterial({map:S.fallT,color:lin("#ffffff"),toneMapped:false,fog:false,transparent:true,opacity:.95,side:T.DoubleSide,vertexColors:true});
    /* 성가퀴 위로 흘러넘쳐 벽면을 타고 용암 호수까지 떨어지는 폭포: 탑과 탑 사이 성벽에 세운다 */
    const fp=[],fu=[],fc=[],fi=[];let fn=0;const ct=lin("#fff2cc"),cb=lin("#ff6a24");
    walls.forEach(([a,b,hW],i)=>{const w=b-a;if(w<1.4)return;const cx1=(a+b)/2,wt=Math.min(.62,w*.24),wb=wt*1.65,ty=hW+.34,by=-1.5,zz=Z-1+.5;
      fp.push(cx1-wt,ty,zz, cx1+wt,ty,zz, cx1+wb,by,zz, cx1-wb,by,zz);fu.push(0,0, 1,0, 1,(ty-by)/2.6, 0,(ty-by)/2.6);fi.push(fn,fn+3,fn+1,fn+1,fn+3,fn+2);fn+=4;
      for(let q=0;q<4;q++){const c=q<2?ct:cb;fc.push(c.r,c.g,c.b)}
      o.H.push([cx1,ty+.15,zz+.3,0xffb04a]);});
    const g=commit(o,farMid,1.25,.5);
    if(fn){const fg=new T.BufferGeometry;fg.setAttribute("position",new T.Float32BufferAttribute(fp,3));fg.setAttribute("uv",new T.Float32BufferAttribute(fu,2));fg.setAttribute("color",new T.Float32BufferAttribute(fc,3));fg.setIndex(fi);
      const fmesh=new T.Mesh(fg,S.fallM);fmesh.name="skylook23";g.add(fmesh);}
    add(g,.85);}
  /* 4) 용암 호수 위 망루와 큰 성문 (f .72, z -12.5): 가까이서 올려다보는 요새 안쪽 성채. 화로 불꽃과 깃발 */
  {const rr=rand(5501),o=farLayer(.06,.48),Z=-12.5;
    const keeps=[[1,2.7,7.2],[17,3.0,8.4],[39,2.5,6.6],[55,2.9,8.0]];
    keeps.forEach(([kx,kw,kh],i)=>{const top=-1+kh;
      fWall(o,kx-kw/2-3.4,kx-kw/2,0,Z-1.0,1.8+rr()*1.1,{d:.85,slit:0,butt:0});
      fWall(o,kx+kw/2,kx+kw/2+3.4,0,Z-1.0,1.8+rr()*1.1,{d:.85,slit:0,butt:0});
      fTower(o,kx,-1,Z,kw,kh,{d:1.5,roof:i%2===0,rh:kw*.95,win:3,flag:i%2===1?.9:0,halo:true,ww:.22,wh:.46});
      fBanner(o,kx-kw*.17,top-1.15,Z+1.52,kw*.17,1.7);fBanner(o,kx+kw*.17,top-1.15,Z+1.52,kw*.17,1.4);
      fBrazier(o,kx+(i%2?kw*.32:-kw*.32),top+.46,Z+1.05,1.1,true);});
    /* 큰 성문: 양쪽 탑 + 아치 + 철문 격자. 폭포는 성문 앞을 가로막지 않게 오른쪽 성문 탑 성가퀴 틈으로 옮긴다 */
    fGate(o,28,-1,Z,3.4,1.9,7.8,{tvA:{flag:.95},tvB:{}});
    o.H.push([30.33,7.26,Z+.95,0xffb04a]);
    const g=commit(o,farMid,2.1,.5);
    {const gx1=30.33,ty=7.22,by=-1.5,zz=Z+.80;const fg=new T.BufferGeometry;
      fg.setAttribute("position",new T.Float32BufferAttribute([gx1-.23,ty,zz, gx1+.23,ty,zz, gx1+.44,by,zz, gx1-.44,by,zz],3));
      fg.setAttribute("uv",new T.Float32BufferAttribute([0,0, 1,0, 1,(ty-by)/2.6, 0,(ty-by)/2.6],2));
      const ct=lin("#fff2cc"),cb=lin("#ff6a24"),cc=[];for(let q=0;q<4;q++){const c=q<2?ct:cb;cc.push(c.r,c.g,c.b)}
      fg.setAttribute("color",new T.Float32BufferAttribute(cc,3));fg.setIndex([0,3,1,1,3,2]);
      const fm2=new T.Mesh(fg,S.fallM);fm2.name="skylook23";g.add(fm2);}
    add(g,.72);}
  /* 5) 가까운 폐허·현무암 (f .60, z -6.8): 부서진 성벽 조각, 현무암 주상절리, 흑요석 바위 */
  {const rr=rand(6607),o=farLayer(.06,.44),Z=-6.8;
    for(let x=-10;x<94;x+=6.5+rr()*5.5){const k=rr();
      if(k<.4){const n=3+(rr()*3|0);for(let i=0;i<n;i++){const cxx=x+(i-1)*.55+rr()*.2,h=2.6+rr()*2.4,r=.32+rr()*.2;
          fCyl(o,cxx,-1,Z-.4-rr()*1.2,r*.9,r,h,6,"#2c1a40","#6e4268",-1+h)}}
      else if(k<.7){const w=1.5+rr()*1.5,h=2.3+rr()*1.6;fBox(o,x,-.7,Z,w,h,1,B_LO,B_HI,-.7+h);
        for(let i=0;i<Math.round(w/.66);i++)if(rr()<.7)fBox(o,x-w/2+.33+i*.66,-.7+h,Z+.38,.36,.36,.3,M_LO,M_HI,-.7+h+.36);}
      else{fRock(o,x,-.5,Z-.5,1.1+rr()*.8,.75,"#2a1c3e","#744a72");fRock(o,x+1.2,-.55,Z+.1,.6+rr()*.5,.8,"#2a1c3e","#8a5a7c")}}
    add(commit(o,farMid,0,0),.60);}
  /* 6) 높은 노을 구름 (f .94, z -60): 먼 성채 뒤로 따뜻하게 물든 뭉게구름 */
  const puffs=[];
  {const rr=rand(881);for(let i=0;i<6;i++){const x=-18+i*8.5+rr()*4,y=12.5+((i*37)%4)*.9+rr()*.8,s=.85+rr()*.5,z=-60-rr()*5;
    [[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(rr()-.5)*s*.5,2,.8),"#c98ca4","#ffe4c0",y-s,y+s*1.3),.07,.26,y+s*1.5)))}}
  S.cloud=add(new T.Mesh(merge(puffs,FK),farFar),.94);
  /* 7) 가까운 성벽 바깥길(둑): 발판 바로 뒤에서 살짝 꺾이다가 용암 호수로 기운다. 성벽돌 격자 색 */
  const gy=S.gy=(x,z)=>{const d=-z,b=1.56-.34*smooth(1,3.4,d),drop=smooth(4.4,9.4,d)*2.3,roll=(.22*smooth(1.5,4,d))*(Math.sin(x*.19+1.2)*.6+Math.sin(x*.43+z*.31)*.4);return b-drop+roll};
  const x0=-46,x1=L.W+46,NX=Math.round((x1-x0)/1.15),zs=[-.98,-2,-3.1,-4.3,-5.6,-7,-8.6,-10.4,-12.4,-14.8],pos=[],col=[],ix=[],g1=lin("#5c2c48"),g2=lin("#a85048"),g3=lin("#e59a62"),g4=lin("#3e2452"),c=new T.Color;
  const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const row=j,cell=Math.floor(x/1.15+(row&1?.5:0)),n=hash(cell,row),n2=hash(cell+7,row+3);
    c.copy(g1).lerp(g2,n*.85+.1);if(n2>.72)c.lerp(g3,.55*(n2-.72)/.28+.15);
    c.lerp(g4,smooth(3,12,-z)*.35*(.4+.6*hash(cell,row+9)));col.push(c.r,c.g,c.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  const leaf=new T.MeshLambertMaterial({vertexColors:true});S.leaf=leaf;
  const rough=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});S.rough=rough;
  const emberM=new T.MeshLambertMaterial({vertexColors:true,emissive:lin("#ff5a1a"),emissiveIntensity:.55});S.emberM=emberM;
  const ground=new T.Mesh(mg,leaf);ground.receiveShadow=true;ground.name="skylook23";W3.group.add(ground);
  /* 둑 앞 절벽: 아래로 갈수록 어둡게 두어 용암 호수가 그 뒤에 있는 거로 보이게 */
  const sk=new T.PlaneGeometry(x1-x0,8,1,4),sp=sk.attributes.position,sc=[],s1=lin("#a85a48"),s2=lin("#2e1838");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+4)/8,5));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
  const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-4,-1.02);skirt.name="skylook23";W3.group.add(skirt);
  /* 용암 호수: 굳은 암반 사이로 주황빛이 흐르는 호수. 게임의 L.lavaY(차오름)에 높이를 맞춘다 */
  const seaT=lavaTex().clone();seaT.needsUpdate=true;seaT.wrapS=seaT.wrapT=T.RepeatWrapping;seaT.repeat.set(Math.round((L.W+160)/9),4);
  S.seaT=seaT;
  const sea=new T.Mesh(new T.PlaneGeometry(L.W+160,30),new T.MeshBasicMaterial({map:seaT,color:lin("#ffffff").multiplyScalar(1.03)}));
  sea.rotation.x=-Math.PI/2;sea.position.set(L.W/2,-.42,-19);sea.name="skylook23";W3.group.add(sea);S.sea=sea;
  /* 둑 위 균열 사이로 빛나는 용암 줄 */
  {const cp=[],cc=[],r=rand(55);for(let s2=0;s2<12;s2++){const zc=-2.1-r()*4.6,xa=-24+r()*10,xb=L.W+20-r()*12,w=.05+r()*.12,amp=.5+r()*.7,ph=r()*6.3,fr=.08+r()*.06,br=1.1+r()*.5;
      let px=null;for(let x=xa;x<=xb;x+=1.1){const z=zc+Math.sin(x*fr+ph)*amp,y=gy(x,z)+.045;const a=[x,y,z-w],b=[x,y,z+w];if(px){cp.push(...px[0],...a,...px[1],...a,...a,...px[1],...px[1],...a,...b);for(let k=0;k<6;k++){const f=(k===2||k===3)?1.0:.62;cc.push(br*f,br*f*.52,br*f*.16)}}px=[a,b]}}
    const cg=new T.BufferGeometry;cg.setAttribute("position",new T.Float32BufferAttribute(cp,3));cg.setAttribute("color",new T.Float32BufferAttribute(cc,3));
    const cm=new T.Mesh(cg,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));cm.name="skylook23";W3.group.add(cm);S.crack=cm;}
  /* 8) 둑 위 현무암 주상절리·흑요석 바위·불티 결정 */
  const spire=[],rock0=[],rock1=[],crys=[];
  for(let x=-10;x<L.W+12;x+=8.5+R()*9){const z=-3.2-R()*3.6;spire.push({x,y:gy(x,z)-.15,z,s:.75+R()*.8,a:R()*6.3,k:.9+R()*.16})}
  for(let x=-12;x<L.W+14;x+=4.0+R()*5.4){const z=-2.5-R()*4.6;if(R()<.5)rock0.push({x,y:gy(x,z)-.1,z,s:.45+R()*.6,a:R()*6.3,k:.9+R()*.18});else rock1.push({x,y:gy(x,z)-.12,z,s:.4+R()*.5,a:R()*6.3,k:.9+R()*.18})}
  for(let x=-8;x<L.W+10;x+=5+R()*6){const z=-2.3-R()*4;crys.push({x,y:gy(x,z)-.02,z,s:.7+R()*.8,a:R()*6.3})}
  field(basaltGeo(),rough,spire,{cast:true,r:4,recv:false});
  field(rockGeo(0),rough,rock0,{cast:true,r:2,recv:false});field(rockGeo(1),rough,rock1,{cast:true,r:4,recv:false});
  field(emberGeo(),emberM,crys,{r:1});
  /* 떠오르는 불씨(셰이더 점): 카메라를 따라오며 위로 천천히 오른다 */
  {const N=low?60:140,p=new Float32Array(N*3),sd=new Float32Array(N),r=rand(77);for(let i=0;i<N;i++){p[i*3]=-11+r()*22;p[i*3+1]=r()*10;p[i*3+2]=-1.6-r()*6.4;sd[i]=r()}
    const pg=new T.BufferGeometry;pg.setAttribute("position",new T.BufferAttribute(p,3));pg.setAttribute("aSeed",new T.BufferAttribute(sd,1));
    const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uGlow:{value:glowTex()},uCol:{value:lin("#ffc45a")}},
      vertexShader:`attribute float aSeed;uniform float uT;varying float vA;void main(){vec3 p=position;p.y=mod(p.y+uT*(.35+.55*aSeed),10.0);p.x+=sin(uT*.7+aSeed*40.0)*.5;p.z+=cos(uT*.5+aSeed*30.0)*.3;vA=.45+.55*sin(uT*2.0+aSeed*25.0)*.5+.25;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=clamp((14.0+22.0*aSeed)/max(1.0,-mv.z),2.0,26.0);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`uniform sampler2D uGlow;uniform vec3 uCol;varying float vA;void main(){vec4 t=texture2D(uGlow,gl_PointCoord);gl_FragColor=vec4(uCol*t.rgb,t.a*vA);}`});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.name="skylook23 ember";W3.group.add(pts);S.embers=pts;S.emberM2=pm;}
  /* 왼쪽 위에서 비스듬히 내리쬐는 붉은 노을 햇살 (옅게) */
  const rp=[],ri=[];for(let i=0;i<18;i++){const x=i*12-8+R()*5,z=-2.2-R()*6,w=.7+R()*1.3,b=rp.length/3,h=11,dx=h*1.25;rp.push(x,13,z,x+w,13,z,x+dx+w*1.7,13-h,z,x+dx,13-h,z);ri.push(b,b+3,b+1,b+1,b+3,b+2)}
  const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));const uv=[];for(let i=0;i<18;i++)uv.push(0,1,1,1,1,0,0,0);rg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));rg.setIndex(ri);
  const ray=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin("#ff9a58")}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 c;varying vec2 vU;void main(){float e=sin(vU.x*3.1416);gl_FragColor=vec4(c*e*e*smoothstep(0.0,0.7,vU.y)*0.065,1.0);}"}));ray.name="skylook23 light";ray.frustumCulled=false;W3.group.add(ray)}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S){try{A.LT.rim.userData.tod7=undefined}catch(e){}S=null}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M,LT=A.LT;
  const V=(h,k)=>{const c=lin(h);if(k)c.multiplyScalar(k);return new T.Vector3(c.r,c.g,c.b)};
  /* 발판 바닥: 붉은 사암 성벽돌 조각, 짙은 자줏빛 줄눈 */
  const wall=stoneMat({a:V("#cc6a4c"),b:V("#a94a44"),c:V("#eb9a64"),gap:V("#3a1626"),w:.62,h:.5});
  /* 부서지는 벽돌·상자: 흑요석 벽돌, 틈으로 불빛 */
  const brick=stoneMat({a:V("#5c3a64"),b:V("#3c2648"),c:V("#7e4c6c"),gap:V("#b04628",.95),w:.5,h:.3333});
  /* 움직이는 발판: 철로 두른 흑요석 판 */
  const mov=stoneMat({a:V("#6e465c"),b:V("#4a2e44"),c:V("#8e5c74"),gap:V("#1e1026"),w:.5,h:.36});
  const caps=[[],[],[]],R=rand(9);
  /* 발판(솔리드) 더미는 가장 큰 인스턴스 박스 메시. 성벽돌 재질로 바꾼다 */
  let groundMesh=null;W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook23")return;if(o.geometry===M.box&&o.count>50&&(!groundMesh||o.count>groundMesh.count))groundMesh=o});
  /* 바닥 블록: 이웃 블록과 살짝 겹치게(x 1.02) 하고, 옆·위 면의 앞쪽 모서리를 뒤로 살짝 물려(0.585)
     옆면이 앞면과 같은 깊이에서 깜박이던 1px 세로 이음새를 없앤다 */
  if(groundMesh){const bg=new T.BoxGeometry(1.02,1,1.2),bp=bg.attributes.position,bn=bg.attributes.normal;
    for(let i=0;i<bp.count;i++){
      if(bn.getZ(i)<.5&&bp.getZ(i)>.55)bp.setZ(i,.585);
      /* 블록 경계에 1px 보이는 +x 옆면 조각은 앞면과 같은 법선·같은 패턴을 쓰게 해서 이음새가 보이지 않게 한다 */
      if(bn.getX(i)>.5)bn.setXYZ(i,0,0,1);}
    bg.attributes.position.needsUpdate=true;bg.attributes.normal.needsUpdate=true;groundMesh.geometry=bg;groundMesh.material=wall}
  if(W3.capMesh&&W3.capMesh.isInstancedMesh)W3.capMesh.visible=false;
  /* 벽돌 타일(BR)은 흑요석 성벽돌로 */
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 움직이는 발판의 판도 흑요석 (게임의 철 테두리·움직임은 그대로) */
  (L.movers||[]).forEach(m=>{if(m.mesh&&m.mesh.isMesh)m.mesh.material=mov});
  /* 굳은 사암 성가퀴 덮개: 타일 윗면 높이는 게임과 같다 */
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++){const v=L.t[y*L.W+x];if(v!==A.TS)continue;const up=y+1<L.H?L.t[(y+1)*L.W+x]:0;if(up===A.TS)continue;caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1})}
  S.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5})});
  /* 마그마 블록·발광석: buildNether5 대신 여기서 그린다 */
  buildNth(W3,L);
  /* 용암 웅덩이: 별 모양 굴절 대신 매끈한 용암 그림으로 (차오름·높낮이 L.lavaY 는 게임 그대로) */
  S.lavaM=new T.MeshBasicMaterial({map:lavaTex(),color:lin("#ffffff").multiplyScalar(1.18),toneMapped:true});
  (W3.lavaMeshes||[]).forEach(o=>{o.m.material=S.lavaM;o.m.receiveShadow=false});
  /* 발판 가장자리 화로와 작은 흑요석 자갈: 발판 윗면 뒤쪽 가장자리에만 두어 발밑과 적을 가리지 않는다 */
  const brz=[],flm=[],peb=[],bh=S.bh=[];
  for(let x=0;x<L.W;x++){let top=-1;for(let y=L.H-1;y>=0;y--)if(L.t[y*L.W+x]===A.TS){top=y;break}
    if(top<0)continue;const ty=top+1.08;
    if(R()<.42)peb.push({x:x+R(),y:ty-.01,z:-.42+R()*.22,s:.11+R()*.13,a:R()*6.3,k:.9+R()*.2});
    if(R()<.2)peb.push({x:x+R(),y:ty-.01,z:.5,s:.09+R()*.1,a:R()*6.3,k:.9+R()*.2});
    if(x%8===3){brz.push({x:x+.5,y:ty,z:-.58,s:1,a:0,k:1});flm.push({x:x+.5,y:ty,z:-.58,s:1,a:0,k:1});
      W3.lightSpots.push({x:x+.5,y:ty+.6,z:-.3,col:16751168,i:1.5});
      bh.push([x+.5,ty+.42,-.45,0xffb04a]);}}
  if(brz.length){field(brazierGeo(),S.rough,brz,{cast:false,r:1,recv:false});field(flameGeo(),S.glowM,flm,{r:1,recv:false});
    const hp=haloPoints(bh,1.05,.42);if(hp){W3.group.add(hp);S.bhPts=hp}}
  field(pebbleGeo(),S.rough,peb,{r:1});
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#d9744a");A.scene.fog.color.copy(lin("#d96a42"));light()}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#ffb884"));LT.moon.intensity=1.95;LT.hemi.color.copy(lin("#9a7ee0"));LT.hemi.groundColor.copy(lin("#c05a3a"));LT.hemi.intensity=.55;LT.amb.color.copy(lin("#8a5a9c"));LT.amb.intensity=.26;
  LT.key.color.copy(lin("#ffcc98"));LT.key.intensity=.42;LT.rim.color.copy(lin("#ff7a3a"));LT.rim.intensity=1.3;A.renderer.toneMappingExposure=.95}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 불빛·안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x;S.t+=1/60;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f+(l.m===S.cloud?((S.t*.05)%20):0)});S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  if(S.embers)S.embers.position.x=cx;
  if(S.emberM2)S.emberM2.uniforms.uT.value=S.t;
  if(S.halos)for(let i=0;i<S.halos.length;i++){const m=S.halos[i];m.opacity=(m.userData.base||.5)*(.86+.16*Math.sin(S.t*(1.9+i*.6)+i*1.7))}
  if(S.bhPts)S.bhPts.material.opacity=.42*(.82+.2*Math.sin(S.t*7.3)+.06*Math.sin(S.t*13.1));
  if(S.lavaM&&S.lavaM.map){S.lavaM.map.offset.x=S.t*.028;S.lavaM.map.offset.y=Math.sin(S.t*.7)*.03}
  if(S.seaT){S.seaT.offset.x=S.t*.018;S.seaT.offset.y=Math.sin(S.t*.5)*.02}
  if(S.fallT)S.fallT.offset.y=-S.t*.42;
  if(S.sea&&A.L)S.sea.position.y=(A.L.lavaY||.75)-1.0;
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+1.5;A.scene.fog.far=cam.d+42;hero()}
const GRADE={tint:[1.05,1.0,.94],sat:1.18,con:1.1,vig:.24,bl:.46,th:.95,lift:[.01,.002,.006]};

/* ---------- 표정과 옷 (1-1·2-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w23f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w23-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w23-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w23-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk23!==1){u.lk23=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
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
  const W23=make(A);
  const is23=d=>!!d&&d.id==="2-3";
  return {
    on:d=>is23(d)?W23.on(d):m1.on(d),
    world:d=>{if(is23(d))W23.world(d);else m1.world(d)},
    after:d=>{try{m1.after(d)}catch(e){}W23.after(d)},
    tick:()=>{m1.tick();W23.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W23.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W23.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W23.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W23.mood(k)},
    state:()=>W23.state()||(m1.state?m1.state():null)};
};
})();
