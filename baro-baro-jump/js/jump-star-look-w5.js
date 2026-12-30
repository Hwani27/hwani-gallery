/* 지금 바로 점프 — 그림책 나라 '종이 꽃 초원'(테마 book1, 소스 정의 id 5-1 / 월드 재정렬 뒤 표시 4-1 · uid book-1) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체 그대로다 (?look=star 도 켜짐).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 그림책·종이접기 코지 동화 초원: 따뜻한 크림·피치·하늘빛 종이질감 하늘, 겹겹이 접힌 종이 언덕 팝업북 실루엣(부드러운 크림 헤이즈로 직선 끊김 0),
     크라프트·파스텔 종이 카드 블록, 민트·초록 종이 잔디 윗면, 접지 그림자가 깔린 접힌 종이 꽃(데이지·튤립), 종이 풍차, 하늘 높은 종이 구름,
     작은 팝업 책 울타리와 리본 표지판. 우주·달·버섯·이끼·숲 같은 다른 테마 요소는 넣지 않는다.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
window.JUMPLOOK_W5=function(A){
"use strict";
const T=window.THREE;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
/* 종이 꽃 초원 한 스테이지에만: 테마 book1 + (재정렬 뒤 uid book-1 / 실행 id 4-1 / 소스 id 5-1). 컷신(def.id==="cut")에는 켜지 않는다 */
const isMeadow=def=>!!def&&def.theme==="book1"&&(def.uid595==="book-1"||def.id==="4-1"||def.id==="5-1");
const on=def=>ON&&isMeadow(def);
/* 햇살: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-13,10,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#56ade8",skyMid:"#93d1f4",skyLow:"#ffc69e",skyHor:"#ffe4c8",wash:"#fff0d8",peach:"#ffb083",haze:"#ffdcb8",hazeWarm:"#f3c9a2",lit:"#fff6e4",shade:"#d8b394",sunA:"#fff4c8",sunB:"#ffd68a"};
const HZC=lin(PAL.haze);
let S=null;
let bannerCssEl=null;
/* 이 무대(5-1 종이 꽃 초원)에서만: 크림빛 안개·하늘 위 흰 배너 글자(#baMsg)에 진한 갈색 테를 둘러 또렷하게 읽히게 (다른 무대 영향 없음) */
function setBannerCss(v){try{
  if(v&&!bannerCssEl){bannerCssEl=document.createElement("style");bannerCssEl.id="w5BannerContrast";bannerCssEl.textContent="body.w5bcc #blockaction #baMsg{color:#fffdf2;text-shadow:-2px -2px 0 rgba(86,48,20,.96),2px -2px 0 rgba(86,48,20,.96),-2px 2px 0 rgba(86,48,20,.96),2px 2px 0 rgba(86,48,20,.96),0 0 16px rgba(70,36,12,.72),0 4px 14px rgba(40,20,6,.55);}body.w5bcc #blockaction #baMsg span{opacity:1;text-shadow:0 1px 0 rgba(86,48,20,.95),0 0 8px rgba(70,36,12,.7),0 2px 8px rgba(40,20,6,.6);}";(document.head||document.documentElement).appendChild(bannerCssEl)}
  document.body.classList.toggle("w5bcc",!!v);
}catch(e){}}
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
/* 같은 모양을 60칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color,out=[];
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="paperlook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(112,74,46,.70)");q.addColorStop(.45,"rgba(112,74,46,.44)");q.addColorStop(1,"rgba(112,74,46,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}

/* ---------- 재질: 크라프트·파스텔 종이 블록 (둥근 종이 카드 + 종이결 셰이더) ---------- */
function paperMat(o,key){const m=A.std({color:16777215,roughness:.93,metalness:0,envMapIntensity:.18});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};sh.uniforms.uFrame={value:o.frame||o.a};sh.uniforms.uFold={value:o.fold||o.gap};sh.uniforms.uCard={value:o.card?1:0};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;uniform vec3 uFrame;uniform vec3 uFold;uniform float uCard;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float sx=q.x/uSz.x+(uCard>0.5?0.0:lh(vec2(row,3.0))*0.85);vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*uSz.x,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=uSz*0.5-vec2(0.020);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.085);float ins=1.0-smoothstep(-aa,aa,d);
float bv=lbox(lp+vec2(0.030,-0.044),hs,0.085)-lbox(lp-vec2(0.030,-0.044),hs,0.085);
float r=lh(id);vec3 paper=mix(uA,uB,r);paper=mix(paper,uC,step(0.78,lh(id+7.0))*0.7);paper*=0.93+0.14*lh(id+13.0);
if(uCard>0.5){
  /* 파스텔 종이 카드: 크림 종이 테두리 + 파스텔 판 + 오른쪽 위 접힌 모서리 */
  vec3 frame=uFrame*(0.94+0.09*lh(floor(q*44.0)));
  float in2=1.0-smoothstep(-aa,aa,lbox(lp,hs*0.90,0.065));
  vec3 card=mix(uA,uB,lh(id+1.3));card=mix(card,uC,step(0.70,lh(id+5.7))*0.8);
  card*=0.94+0.12*lh(id*2.1+9.0);
  float fib=lh(floor(lp*vec2(52.0,13.0))+id*3.7);card*=1.0+0.08*(step(0.86,fib)-0.38);
  float dots=step(0.80,lh(floor(lp*vec2(7.0,7.0))+id*5.1));card=mix(card,uFrame,dots*0.42);
  float tfold=(lp.x+lp.y)-(hs.x+hs.y-0.34);
  float fold=smoothstep(-aa,aa,tfold);
  card=mix(card,card*0.86, fold);frame=mix(frame,uFold,fold);
  paper=mix(mix(frame,card,in2),frame*1.02,fold*0.55);
}else{
  /* 크라프트 종이 블록: 종이 섬유 가로결 + 물결 얼룩 */
  float fib=lh(floor(lp*vec2(40.0,9.0))+id*3.7);paper*=1.0+0.085*(step(0.86,fib)-0.40);
  paper=mix(paper,uC,0.22*smoothstep(0.45,0.95,0.5+0.5*sin(lp.x*7.0+id.x*2.1+lh(id)*6.0)*sin(lp.y*5.0+id.y*1.7)));
  float pr=lh(id+21.0);paper=mix(paper,vec3(0.42,0.66,0.56),step(0.90,pr)*0.72);paper=mix(paper,vec3(0.86,0.52,0.46),step(0.955,pr)*0.62);
}
paper*=1.0+clamp(-bv*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,paper,mix(ins,0.90,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"paperblk_"+key;return m}

/* 잔디 덮개 재질: 종이결만 살짝 곱한다 */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;\nfloat h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{diffuseColor.rgb*=.955+.09*h21(floor(vLw.xz*30.0+vLw.y*12.0));}")};
  m.customProgramCacheKey=()=>"papercap";return m}

/* ---------- 재질: 종이 접힌 언덕 (겹마다 다른 파스텔 · 바닥은 헤이즈로 완전히 녹아 직선 끊김 0) ---------- */
function hillMat(u){const m=new T.ShaderMaterial({vertexColors:true,fog:false,transparent:true,depthWrite:false,uniforms:{uHaze:{value:HZC},uFar:{value:u.far},uWarm:{value:lin(PAL.hazeWarm)}},
  vertexShader:`varying vec3 vC;varying vec3 vW;
void main(){vC=color;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uHaze;uniform vec3 uWarm;uniform float uFar;varying vec3 vC;varying vec3 vW;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 c=vC;
float gr=h21(floor(vW.xy*22.0));c*=0.965+0.07*gr;
/* 멀수록 헤이즈(uFar)로 스며들고, 아래로 내려오면 투명하게 사라져 들판·하늘과 직선 없이 이어진다 */
float a=smoothstep(-1.2,1.6,vW.y);
vec3 hz=mix(uWarm,uHaze,smoothstep(0.0,6.0,vW.y));
c=mix(c,hz,clamp(uFar+(1.0-a)*0.45,0.0,1.0));
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`});return m}

/* ---------- 접힌 종이 언덕 만들기: 산접기(아코디언)처럼 꺾인 종이 화면 ---------- */
function buildHills(o){
  const R=rand(o.seed),pos=[],col=[],idx=[],lit=lin(o.lit),shade=lin(o.shade),rim=lin(o.rim),c=new T.Color;
  const cols=[];let x=o.x0,i=0;
  while(x<o.x1){
    const w=o.step*(.72+R()*.56);
    const peak=(i%2===0);
    const soft=R()<.32;
    const yTop=peak?o.base+(soft?o.hMin*(.9+R()*.4):o.hMin+R()*(o.hMax-o.hMin)):o.base+o.hMin*(.28+R()*.22);
    const z=o.z+(peak?-o.fold:o.fold*.55);
    cols.push({x,y:yTop,z,k:peak?.82+R()*.18:.28+R()*.16,r:peak?1:0.55});
    x+=w;i++;
  }
  const yB=o.base-3.2,rimH=o.rimH||0.36;
  for(let j=0;j<cols.length-1;j++){
    const a=cols[j],b=cols[j+1];
    const kc=(a.k+b.k)*.5,tint=c.copy(shade).lerp(lit,kc),tint2=tint.clone().multiplyScalar(.94+R()*.12);
    const rc=c.copy(lit).lerp(rim,.72).clone();
    /* 세로 줄: 아래(바닥) - 가운데(테두리 아래) - 위(산등성이) */
    const rowsA=[[a.x,yB-.4,a.z,tint2.clone().multiplyScalar(.86)],[a.x,a.y-rimH,a.z,tint.clone()],[a.x,a.y,a.z,rc.clone()]];
    const rowsB=[[b.x,yB-.4,b.z,tint2.clone().multiplyScalar(.86)],[b.x,b.y-rimH,b.z,tint2.clone()],[b.x,b.y,b.z,rc.clone()]];
    for(let r=0;r<2;r++){
      const v0=pos.length/3;
      [rowsA[r],rowsA[r+1],rowsB[r+1],rowsB[r]].forEach(q=>{pos.push(q[0],q[1],q[2]);col.push(q[3].r,q[3].g,q[3].b)});
      idx.push(v0,v0+2,v0+1,v0,v0+3,v0+2);
    }
  }
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}

/* ---------- 종이 잔디 덮개: 앞 자락이 둥글게 잘린 종이 조건(초록/민트) ---------- */
function capGeo(v){const NX=12,edge=x=>{const a=[[1,2,.082],[2,1,.072],[1,3,.065]][v];return .048+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.25)+.026*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#7fc77f"),topB=lin("#a2db90"),hi=lin("#c0eaa6"),lip=lin("#5cb074"),low=lin("#3c855a"),back=lin("#57a26e");
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);
    /* [z, y, nx, ny, nz, 색] — 뒤 가장자리부터 앞 자락(둥근 물결 컷)까지 */
    [[-.66,-.03,0,0,-1,back],[-.66,.045,0,.6,-.8,topA],[-.30,.06,0,1,0,topA],[.18,.062,0,1,0,topB],[.52,.058,0,.9,.3,hi],[.62,.032,0,.6,.8,hi],[.655,-.02,0,.2,1,lip],[.64,-.045-d*.55,0,-.05,1,low],[.60,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 소품: 접힌 종이 꽃 · 풀 · 풍차 · 울타리 · 리본 표지판 · 구름 · 해 ---------- */
function daisyGeo(){const parts=[];
  parts.push(paint(new T.CylinderGeometry(.028,.042,.66,5).translate(0,.33,0),"#6fbe7e","#8dd494",0,.66));
  [1,-1].forEach(s=>{const g=new T.IcosahedronGeometry(.16,0);g.scale(1.45,.24,.62);g.rotateZ(s*.6);g.rotateY(s*.5);g.translate(s*.14,.24,.02);parts.push(paint(g,"#78c88a","#a8e2a4",.05,.4))});
  for(let k=0;k<7;k++){const g=new T.IcosahedronGeometry(.125,0);g.scale(1.62,.92,.34);g.translate(.16,0,0);g.rotateZ(k*Math.PI*2/7);g.translate(0,.78,.03);parts.push(paint(g,"#fffbf2","#ffe9cb",.63,.94))}
  parts.push(paint(new T.IcosahedronGeometry(.09,0).scale(1.05,.8,.85).translate(0,.78,.06),"#ffd45e","#ffb73a",.7,.86));
  return merge(parts)}
function tulipGeo(cA,cB){const parts=[];
  parts.push(paint(new T.CylinderGeometry(.03,.042,.5,5).translate(0,.25,0),"#6bbb7a","#88d08f",0,.5));
  [1,-1].forEach(s=>{const g=new T.IcosahedronGeometry(.16,0);g.scale(.5,1.55,.3);g.rotateZ(s*.42);g.translate(s*.13,.24,.01);parts.push(paint(g,"#6dbb7d","#9edb9d",0,.5))});
  [[-.075,.52,-.012,-.24,.78,1.18,.42],[.075,.52,-.012,.24,.78,1.18,.42],[0,.56,.035,0,1.0,1.42,.36]].forEach(p=>{const g=new T.IcosahedronGeometry(.12,0);g.scale(p[4],p[5],p[6]);g.rotateZ(p[3]);g.translate(p[0],p[1],p[2]);parts.push(paint(g,cB,cA,.40,.82))});
  parts.push(paint(new T.IcosahedronGeometry(.045,0).scale(.8,1.4,.6).translate(0,.78,.05),"#ffe38a","#ffb84a",.7,.84));
  return merge(parts)}
function tuftGeo(){const parts=[],R=rand(311);
  for(let k=0;k<4;k++){const g=new T.ConeGeometry(.032,.24+R()*.09,3);g.rotateZ((k-1.5)*.26);g.translate((k-1.5)*.07,.11,0);parts.push(paint(g,"#7ec984","#b9e8a2",0,.34))}
  return merge(parts)}
function windmillBodyGeo(roofA,roofB){const parts=[];
  parts.push(paint(new T.CylinderGeometry(.5,.78,2.8,8).translate(0,1.4,0),"#8a5632","#c9976a",0,2.8));
  parts.push(paint(new T.CylinderGeometry(.9,.98,.26,8).translate(0,.13,0),"#7e4c2a","#b98a5e",0,.26));
  parts.push(paint(new T.ConeGeometry(1.0,1.15,8).translate(0,3.37,0),roofB,roofA,2.8,3.95));
  parts.push(paint(new T.BoxGeometry(.36,.6,.12).translate(0,.5,.70),"#6a3f28","#9a6640",.2,.8));
  parts.push(paint(new T.CircleGeometry(.15,10).translate(0,1.86,.61),"#ffe9a8","#ffd070",1.8,2.0));
  parts.push(paint(new T.IcosahedronGeometry(.09,0).scale(1.2,1.0,.8).translate(0,3.98,0),"#ffd45e","#ffab30",3.9,4.05));
  return merge(parts)}
function windmillBladeGeo(){const parts=[paint(new T.IcosahedronGeometry(.17,1),"#f2b23a","#ffd45e",-.2,.2)];
  for(let k=0;k<4;k++){const a=k*Math.PI/2;
    let g=new T.BoxGeometry(.09,2.15,.05).translate(0,1.25,0);g.rotateZ(a);parts.push(paint(g,"#a87848","#d2a874",-.2,2.3));
    g=new T.BoxGeometry(.46,1.05,.04).translate(.27,1.62,.02);g.rotateZ(a);parts.push(paint(g,"#fff6e2","#ecc58c",-.2,2.3));
    g=new T.BoxGeometry(.46,.26,.045).translate(.27,1.02,.02);g.rotateZ(a);parts.push(paint(g,"#d94f3f","#f5866f",-.2,2.3))}
  return merge(parts)}
function fenceGeo(){const parts=[];
  [-1.02,1.02].forEach(x=>parts.push(paint(new T.BoxGeometry(.14,1.08,.16).translate(x,.54,0),"#ecd0ad","#fff2dc",0,1.1)));
  for(let i=0;i<5;i++){const x=-.64+i*.32;const g=new T.BoxGeometry(.17,.62,.05);g.rotateY(i%2?.42:-.42);g.translate(x,.5,0);
    parts.push(paint(g,i%2?"#e2efd6":"#fff5e4",i%2?"#c9e2c2":"#f0d8bc",.2,.82))}
  parts.push(paint(new T.BoxGeometry(2.16,.1,.08).translate(0,.77,0),"#a4dcc2","#ccefe0",.72,.82));
  parts.push(paint(new T.BoxGeometry(2.16,.08,.07).translate(0,.35,0),"#a4dcc2","#ccefe0",.3,.4));
  return merge(parts)}
function signGeo(){const parts=[];
  parts.push(paint(new T.BoxGeometry(.1,1.28,.1).translate(0,.64,0),"#b9895e","#dcb388",0,1.28));
  parts.push(paint(new T.IcosahedronGeometry(.075,0).translate(0,1.32,0),"#ffd45e","#ffb93e",1.25,1.4));
  parts.push(paint(new T.BoxGeometry(.86,.32,.05).translate(0,1.0,.08),"#e04a3c","#ff8676",.84,1.16));
  [1,-1].forEach(s=>{const g=new T.BoxGeometry(.24,.3,.045);g.rotateZ(s*.52);g.translate(s*.52,.995,.08);parts.push(paint(g,"#d8443a","#f47262",.84,1.16))});
  parts.push(paint(new T.BoxGeometry(.62,.07,.06).translate(0,1.0,.086),"#ffffff","#fff7e6",.95,1.05));
  return merge(parts)}
function cloudGeo(seed){const R=rand(seed),circles=[];let x=0;const n=4+Math.floor(R()*2);
  for(let i=0;i<n;i++){const r=.5+R()*.55;circles.push([x+r*.42, r*.52+(R()*.16), r]);x+=r*.72}
  const lay=(dx,dy,z,c0,c1)=>merge(circles.map(q=>{const g=new T.CircleGeometry(q[2],14);g.translate(q[0]+dx,q[1]+dy,z);return paint(g,c0,c1,.1,1.25)}));
  return merge([lay(.11,-.13,-.07,"#e8c6a4","#dcb48e"),lay(.03,-.03,-.02,"#fff2dc","#f5dcbc"),lay(0,0,.03,"#fffdf7","#fff1de")])}
function sunGeo(){const parts=[];
  parts.push(paint(new T.CircleGeometry(2.15,28),"#ffea9e","#ffc258",-2.15,2.15));
  for(let k=0;k<12;k++){const a=k*Math.PI/6;const g=new T.BoxGeometry(k%2?.14:.2,.72,.01);g.translate(0,2.86,0);g.rotateZ(a);parts.push(paint(g,"#ffd876","#ffab48",-2.4,2.4))}
  return merge(parts)}

/* ---------- 뒤 풍경 ---------- */
function gy(x,z){const d=-z;let h=-1.22+.10*Math.sin(x*.21+z*.35)+.06*Math.sin(x*.47-z*.22+1.3);
  h+=smooth(6,24,d)*.35+smooth(20,46,d)*.9;
  h+=smooth(4,20,d)*(.16*Math.sin(x*.24+.7)+.10*Math.sin(x*.52+2.0));
  return h}

function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5201),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],clouds:[],windmills:[],t:0};
  W3.far.visible=false;
  setBannerCss(true);
  const addLayer=(m,f,baseY,fy)=>{m.name="paperlook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 크림 → 파스텔 피치 → 하늘빛 종이질감 + 수채화 번짐 */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uWash:{value:lin(PAL.wash)},uPeach:{value:lin(PAL.peach)},uSun:{value:new T.Vector3(...SUN).normalize()},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uWash;uniform vec3 uPeach;uniform vec3 uSun;uniform float uT;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.05,0.10,y));
k=mix(k,uMid,smoothstep(0.08,0.24,y));
k=mix(k,uTop,smoothstep(0.20,0.62,y));
/* 수채화 번짐: 크림·피치 종이 얼룩 */
float n1=sin(d.x*4.1+1.3+uT*0.015)+sin(d.y*5.3+d.z*3.2)+0.6*sin(d.z*4.4+2.0);
float w1=smoothstep(0.10,1.05,n1*0.34+0.5);
k=mix(k,uWash,w1*0.24*smoothstep(-0.02,0.24,y));
float n2=sin(d.x*3.1+d.y*4.4+0.6)+sin(d.z*3.6+1.2)+0.5*sin(d.y*7.4+uT*0.02);
k=mix(k,uPeach,smoothstep(0.35,1.0,n2*0.33+0.5)*0.18*smoothstep(0.02,0.26,y));
/* 종이결: 미세한 알갱이 + 가로 섬유 */
float gr=h21(floor(gl_FragCoord.xy*vec2(0.55,0.55)));
k*=.972+.056*gr;
k*=1.0+0.016*sin(gl_FragCoord.y*1.71+sin(gl_FragCoord.x*0.11)*2.2);
/* 왼쪽 위 햇살 번짐 */
float sg=pow(max(dot(d,uSun),0.0),10.0);
k+=vec3(1.0,0.93,0.76)*sg*0.18;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="paperlook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 겹겹이 접힌 종이 언덕 팝업북 실루엣: 먼 하늘빛 → 민트 → 크림 피치 → 연두 (네 겹) */
  const HL=[
    {z:-104,step:5.2,hMin:6.5,hMax:12.5,fold:1.8,lit:"#cfd8f6",shade:"#93a2dc",rim:"#eef2ff",far:.54,seed:11,rimH:.40},
    {z:-80, step:4.4,hMin:4.6,hMax:8.6,fold:1.5,lit:"#c6e6cd",shade:"#86bb9c",rim:"#eefcee",far:.40,seed:23,rimH:.36},
    {z:-56, step:3.6,hMin:2.8,hMax:5.4,fold:1.2,lit:"#ffd5ae",shade:"#e29f78",rim:"#fff0d6",far:.26,seed:37,rimH:.30},
    {z:-34, step:2.9,hMin:1.2,hMax:2.8,fold:.8,lit:"#b6e09a",shade:"#7fbd85",rim:"#e4f7c4",far:.12,seed:53,rimH:.22}
  ];
  HL.forEach((o,i)=>{const base=o.z<-70?-2.6:(o.z<-40?-2.4:-2.2);const g=buildHills({x0:-34,x1:L.W+34,z:o.z,base,step:o.step,hMin:o.hMin,hMax:o.hMax,fold:o.fold,lit:o.lit,shade:o.shade,rim:o.rim,seed:o.seed,rimH:o.rimH});
    const m=new T.Mesh(g,hillMat({far:o.far}));addLayer(m,[.955,.93,.90,.87][i],0,0);m.renderOrder=-40+i;m.userData.keep7=true});

  /* 종이 해: 왼쪽 위 크림빛 원 + 종이 햇살 조각 */
  {const sg=sunGeo();const sm=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,fog:false}));sm.name="paperlook";sm.frustumCulled=false;sm.position.set(0,16.0,-86);
    W3.group.add(sm);S.layers.push({m:sm,f:.955,x:-6.4,y:16.0,fy:0});S.sun=sm;
    const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#fff0c0"),transparent:true,opacity:.34,depthWrite:false,fog:false,blending:T.AdditiveBlending}));
    gl.name="paperlook";gl.scale.set(13,13,1);gl.position.set(0,16.0,-86.5);W3.group.add(gl);S.layers.push({m:gl,f:.955,x:-6.4,y:16.0,fy:0});S.sunGlow=gl}

  /* 종이 구름: 잘라 낸 종이를 겹겹이 포갠 구름 조각 (하늘 높은 층) */
  {const geos=[cloudGeo(71),cloudGeo(79),cloudGeo(83)];const mat=new T.MeshBasicMaterial({vertexColors:true,fog:false});
    const CLO=[[-7.2,12.2,-58,1.25,0,.05],[-0.6,17.8,-68,1.55,1,.07],[2.8,13.4,-62,1.2,2,.05],[6.4,17.6,-72,1.5,0,.08],[-4.6,19.2,-76,1.4,2,.06],[0.8,20.4,-80,1.25,1,.05],[8.2,13.0,-60,1.05,1,.06],[-8.0,17.2,-70,1.2,2,.04]];
    CLO.forEach((q,i)=>{const m=new T.Mesh(geos[q[4]],mat);m.name="paperlook";m.frustumCulled=false;m.scale.setScalar(q[3]);m.position.set(q[0],q[1],q[2]);W3.group.add(m);S.clouds.push({m,x0:q[0],y0:q[1],z:q[2],amp:1.0+q[5]*9,sp:(q[5]>.05?1:-1)*(.25+q[5]*3),ph:i*1.9})})}

  /* 종이 초원 들판: 앞(타일 뒤)에서 먼 안개까지 이어지는 완만한 종이 잔디 */
  {const x0=-36,x1=L.W+36,NX=Math.round((x1-x0)/1.1),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28,-35,-43,-52];
    const pos=[],ix=[],uv=[];
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const gm=new T.MeshLambertMaterial({color:0xffffff});
    gm.onBeforeCompile=sh=>{sh.uniforms.uG1={value:lin("#4a9d64")};sh.uniforms.uG2={value:lin("#72bd7c")};sh.uniforms.uG3={value:lin("#cdc284")};sh.uniforms.uG4={value:lin("#79ba80")};sh.uniforms.uPink={value:lin("#dfa294")};
      sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uG1;uniform vec3 uG2;uniform vec3 uG3;uniform vec3 uG4;uniform vec3 uPink;\nfloat gh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}")
        .replace("#include <color_fragment>","#include <color_fragment>\n{vec2 q=vLw.xz;\nfloat n1=sin(q.x*.33+q.y*.21)+sin(q.y*.47-q.x*.16+1.4)+0.6*sin(q.x*.83+q.y*.61);\nvec3 c=mix(uG1,uG2,clamp(.5+.5*sin(q.x*.15+q.y*.31),0.,1.));\nc=mix(c,uG3,smoothstep(.65,1.25,n1)*.14);\nc=mix(c,uPink,smoothstep(1.0,1.4,sin(q.x*.21-q.y*.17+2.4)+0.5*sin(q.y*.55))*0.15);\nc=mix(c,uG4,smoothstep(15.0,36.0,-q.y)*0.72);\nc*=1.0+.035*sin((q.x+q.y*.6)*3.1);\nfloat gr=gh(floor(q*30.0));c*=0.945+.10*gr;\ndiffuseColor.rgb*=c;}")};
    const gm2=gm;gm2.customProgramCacheKey=()=>"paperground";
    const gmMesh=new T.Mesh(g,gm);gmMesh.name="paperlook";gmMesh.receiveShadow=true;gmMesh.frustumCulled=false;W3.group.add(gmMesh);S.ground=gmMesh}

  /* ---------- 소품: 접힌 종이 꽃·풀·풍차·울타리·리본 표지판 + 접지 그림자 ---------- */
  const solidTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+xi]===A.TS)return y+1}return -1};
  const dGeo=daisyGeo(),tGeoA=tulipGeo("#ff9f92","#ffc9b3"),tGeoB=tulipGeo("#ffb0c8","#ffdce6"),tfGeo=tuftGeo();
  const dM=new T.MeshLambertMaterial({vertexColors:true}),tMA=new T.MeshLambertMaterial({vertexColors:true}),tMB=new T.MeshLambertMaterial({vertexColors:true}),tfM=new T.MeshLambertMaterial({vertexColors:true});
  const dais=[],tulA=[],tulB=[],tufts=[],shadows=[];
  const addFlower=(x,y,z,s,k)=>{const r=R(),a=(R()-.5)*.5;const p={x,y,z,s,a,k:k||(0.95+R()*.1)};if(r<.52)dais.push(p);else if(r<.78)tulA.push(p);else tulB.push(p);shadows.push({x,y:y+.04,z,s:s*1.12,w:1.35,h:.72,a:a});};
  /* 들판 위 꽃밭: 캡 뒤로 가려지지 않는 들판(z -6.5 아래)부터 앞이 보이는 자리 */
  const nF=low?52:112;
  for(let i=0;i<nF;i++){const x=-10+R()*(L.W+20),z=-6.5-Math.pow(R(),1.25)*12;addFlower(x,gy(x,z)-.02,z,.92+R()*.62,0.94+R()*.12)}
  /* 더 먼 들판의 큰 꽃 (깊이감) */
  for(let i=0;i<(low?12:26);i++){const x=-8+R()*(L.W+16),z=-14-R()*13;addFlower(x,gy(x,z)-.04,z,1.65+R()*1.0,0.96+R()*.08)}
  /* 발판 잔디 뒤 가장자리에 선 꽃 (게임 동선 양옆) */
  for(let x=1.4;x<L.W-1.2;x+=1.7+R()*2.0){const top=solidTop(x);if(top<1||top>5)continue;if(Math.abs(x-3)<1.6||Math.abs(x-90)<1.2||Math.abs(x-186)<1.2)continue;
    addFlower(x+.2,top+.03,-.90,.46+R()*.26,0.98+R()*.06);}
  /* 작은 종이 풀 */
  for(let i=0;i<(low?36:84);i++){const x=-8+R()*(L.W+16),z=-1.35-R()*3.6;tufts.push({x,y:gy(x,z)-.01,z,s:.7+R()*.75,a:R()*.6,k:.94+R()*.12})}
  for(let x=1.2;x<L.W;x+=1.7+R()*2.6){const top=solidTop(x);if(top<1||top>5)continue;tufts.push({x:x+.4,y:top+.065,z:-.56-R()*.08,s:.55+R()*.5,a:(R()-.5)*.4,k:.96+R()*.08})}
  field(dGeo,dM,dais,{r:1.2,W:60});field(tGeoA,tMA,tulA,{r:1.2,W:60});field(tGeoB,tMB,tulB,{r:1.2,W:60});field(tfGeo,tfM,tufts,{r:.6,W:60});

  /* 팝업 책 울타리: 작은 접힌 책장 기둥을 이어 놓은 낮은 울타리 */
  {const fg=fenceGeo(),fm=new T.MeshLambertMaterial({vertexColors:true}),list=[];
    [[6,18],[46,60],[90,104],[130,144],[168,180]].forEach(([a,b])=>{for(let x=a;x<=b;x+=2.2){const z=-8.2-(Math.sin(x*.7)*.35);list.push({x,y:gy(x,z)-.02,z,s:.95,a:0,k:.96+R()*.08});shadows.push({x,y:gy(x,z)+.04,z,s:1,w:2.7,h:1.5,k:.8})}});
    field(fg,fm,list,{r:2.4,W:60})}

  /* 리본 표지판: 크라프트 기둥 + 산호 리본 */
  {const sg0=signGeo(),sm0=new T.MeshLambertMaterial({vertexColors:true}),list=[];
    [4.4,45.2,86.2,99.4,127.2,164.2,182.6].forEach((x,i)=>{const top=solidTop(x);if(top<1||top>5)return;list.push({x,y:top+.02,z:-.93,s:.72,a:(i%2?.12:-.12),k:1});shadows.push({x,y:top+.085,z:-.9,s:.5,w:1.3,h:.55,k:.9})});
    field(sg0,sm0,list,{r:1.6,W:60})}

  /* 종이 풍차: 크림 기둥 + 파스텔 지붕 + 도는 네 날개 */
  {const roofSets=[["#ec7a68","#a8342c"],["#6fa6e2","#2f5c94"],["#f2b654","#9e6218"]],bodyG=roofSets.map(q=>windmillBodyGeo(q[0],q[1])),bladeG=windmillBladeGeo();
    const bodyMs=roofSets.map(()=>new T.MeshLambertMaterial({vertexColors:true})),bladeM=new T.MeshLambertMaterial({vertexColors:true});
    [[18,-11.6,.95,0],[46,-12.4,1.02,1],[76,-10.8,.9,2],[114,-12.2,.98,0],[150,-11.4,.94,1],[186,-12.0,1.0,2]].forEach((q,i)=>{const x=q[0],z=q[1],s=q[2],k=q[3];const y=gy(x,z);
      const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.name="paperlook";S.group.add(g);
      const bm=new T.Mesh(bodyG[k],bodyMs[k]);bm.frustumCulled=false;g.add(bm);
      const bl=new T.Mesh(bladeG,bladeM);bl.position.set(0,2.55,.95);bl.frustumCulled=false;g.add(bl);
      S.windmills.push({blade:bl,sp:(i%2?-.85:.95)+i*.06,ph:i*1.7});
      shadows.push({x,y:y+.05,z,s:1,w:3.4*s,h:1.5*s,k:.85})})}

  /* 접지 그림자 (부드러운 원형 그림자) */
  {const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,color:0xffffff});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false})}

  /* 떠다니는 종이 꽃잎 · 꽃가루 */
  {const gt=glowTex();const nM=low?34:78,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM*3);
    const cols=["#fff4e0","#ffc7cf","#cfeac2","#ffe0c2","#fff0b0"].map(lin);
    for(let i=0;i<nM;i++){pos[i*3]=-10+R()*(L.W+20);pos[i*3+1]=2.0+R()*10;pos[i*3+2]=-.8-R()*6.5;const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i*3]=.25+R()*.5;vel[i*3+1]=.35+R()*.55;}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:gt,size:.24,transparent:true,opacity:.7,depthWrite:false,vertexColors:true,sizeAttenuation:true}));
    p.name="paperlook";p.frustumCulled=false;S.group.add(p);S.petals=p;S.petalV=vel;
    const nG=low?14:30,gp=new Float32Array(nG*3),gc=new Float32Array(nG*3),warm=lin("#ffe6a8");
    for(let i=0;i<nG;i++){gp[i*3]=-8+R()*(L.W+16);gp[i*3+1]=2.2+R()*8;gp[i*3+2]=-1.4-R()*5;gc[i*3]=warm.r;gc[i*3+1]=warm.g;gc[i*3+2]=warm.b}
    const gg=new T.BufferGeometry;gg.setAttribute("position",new T.BufferAttribute(gp,3));gg.setAttribute("color",new T.BufferAttribute(gc,3));
    const pl=new T.Points(gg,new T.PointsMaterial({map:gt,size:.32,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    pl.name="paperlook";pl.frustumCulled=false;S.group.add(pl);S.pollen=pl}
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){setBannerCss(false);if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  setBannerCss(true);
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const groundM=paperMat({a:V("#dcb180"),b:V("#cf9f6e"),c:V("#efd2a6"),gap:V("#8c5d3d"),w:.5,h:.5},"ground");
  /* 파스텔 종이 카드: 크림 테두리·접힌 모서리를 쓰는 카드 재질 */
  const cardMk=paperMat({a:V("#7fcfad"),b:V("#f5a680"),c:V("#f2d07c"),gap:V("#8c5d3d"),frame:V("#f6e2c4"),fold:V("#c59d76"),w:1,h:1,card:1},"card");
  W3.group.traverse(o=>{if(o.name==="paperlook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=groundM}else if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}
  });
  /* 종이 잔디 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  /* 벽돌 블록 → 파스텔 종이 카드 */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=cardMk}}
  W3.brickMat=cardMk;
  /* 무빙 발판 → 크라프트 종이 판 */
  const trimM=A.std({color:lin("#c9976f"),roughness:.82,envMapIntensity:.2});
  const movTex=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#f2d6ae";g.fillRect(0,0,256,64);
    const R2=rand(9);for(let i=0;i<220;i++){g.fillStyle="rgba(190,150,110,"+(0.03+R2()*.06)+")";g.fillRect(R2()*256,R2()*64,R2()*14+2,1.2)}
    g.strokeStyle="#e0705f";g.lineWidth=5;g.setLineDash([10,7]);g.strokeRect(8,8,240,48);
    g.fillStyle="#8fceb4";g.fillRect(0,0,18,64);g.fillRect(238,0,18,64);
    g.fillStyle="rgba(255,244,220,.45)";g.fillRect(18,6,220,8);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const moveM=A.std({color:16777215,map:movTex,roughness:.86,envMapIntensity:.22});
  W3.movers.forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}
    mesh.material=moveM;mesh.children.forEach(c=>{if(c.isMesh){c.material=trimM;c.geometry=new T.BoxGeometry(.08,.3,1.12)}});
  });
  /* 벽 등불(있으면)은 종이등처럼 부드럽게 */
  W3.lightSpots.forEach(s=>s.i*=.35);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#ffe2c4");A.scene.fog.color.copy(HZC);
  light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#fff1d6"));LT.moon.intensity=1.28;
  LT.hemi.color.copy(lin("#cfe4ff"));LT.hemi.groundColor.copy(lin("#e8c096"));LT.hemi.intensity=.44;
  LT.amb.color.copy(lin("#ffdcc4"));LT.amb.intensity=.17;
  LT.key.color.copy(lin("#fff4de"));LT.key.intensity=.30;
  LT.rim.color.copy(lin("#ffd9a4"));LT.rim.intensity=.72;
  A.renderer.toneMappingExposure=.95}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 종이 잔디 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty){m.instanceMatrix.needsUpdate=true;}}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 풍차 날개·구름·꽃잎을 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  S.clouds.forEach(c=>{c.m.position.set(cx*.945+c.x0+Math.sin(t*c.sp+c.ph)*c.amp,c.y0+Math.sin(t*.45+c.ph)*.22,c.z)});
  S.windmills.forEach(w=>{w.blade.rotation.z=t*w.sp+w.ph});
  if(S.petals){const a=S.petals.geometry.attributes.position.array,n=a.length/3,v=S.petalV;
    for(let i=0;i<n;i++){a[i*3]+=v[i*3]*.02+Math.sin(t*.7+i)*.0012;a[i*3+1]-=v[i*3+1]*.022+.0015;if(a[i*3+1]<.4){a[i*3+1]=9.5+((i*7919)%1000)/1000*3.5}if(a[i*3]>cx+24)a[i*3]-=48;if(a[i*3]<cx-24)a[i*3]+=48}
    S.petals.geometry.attributes.position.needsUpdate=true}
  if(S.pollen){S.pollen.material.opacity=.36+.1*Math.sin(t*1.4)}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+12;A.scene.fog.far=cam.d+58;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[1.015,1.0,.985],sat:1.13,con:1.05,vig:.14,bl:.14,th:.95,lift:[.006,.004,.002]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 종이 초원 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
