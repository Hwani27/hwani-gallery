/* 새 그림체 시험판 (별자국 그림체를 three.js r128 로 옮긴 것)
   - 1-1(별빛 장난감 마을)·1-2(별빛 동굴)·1-3(성벽 위 공중 발판)·1-4(성 안 보스전) 모두 기본으로 켜진다.
     주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체로 돌아간다 (?look=star 도 켜짐).
   - 1-4 이후 스테이지는 이 파일이 손대지 않는다(2-1 은 별도 파일 jump-star-look-w2.js).
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라는 건드리지 않는다.
   - 그림 파일은 없다. 나무·구름·언덕은 모양으로, 돌담은 셰이더로, 얼굴과 옷은 작은 캔버스로 만든다.
   옮겨 온 곳(Hwani27/toss-boardgames, games/byeoljaguk/src/scene):
     나무·풀·둥근 덩이 starNature.ts, 언덕·구름·안개 starBackdrop.ts, 봉우리 starPeaks.ts,
     조약돌 색 starStyle.ts, 표정 starFaces.ts, 약콩 옷과 물뿌리개 trial/plaza/folk.ts */
window.JUMPLOOK=function(A){
"use strict";
const T=window.THREE;
/* 기본 켜짐(1-1~1-4). 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 예전 그림체로 끈다 (?look=star 도 켜짐) */
let ON=true,STAR=true;try{const lk=new URLSearchParams(location.search).get("look");if(lk==="off"||lk==="0"||lk==="classic")ON=STAR=false}catch(e){}
const on=def=>!!def&&((ON&&(def.id==="1-1"||def.id==="1-2"))||(STAR&&(def.id==="1-3"||def.id==="1-4")));
const modeOf=def=>!def?null:def.id==="1-2"?"cave":def.id==="1-1"?"field":def.id==="1-3"?"wall":def.id==="1-4"?"castle":null;
/* 해: 왼쪽 앞 낮은 자리. 별자국 노을 해(-0.8, 0.46, 0.42)와 같은 쪽 */
const SUN=[-12,5.6,5];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#3f8bd6",skyMid:"#9fcdea",skyLow:"#ffd596",glow:"#fff0c4",haze:"#ffdcb4",hazeCool:"#cfdcf0",lit:"#fff3dc",shade:"#a9b4e0"};
let S=null,blob0=null;
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 모양 만들기 ---------- */
/* 색인 없는 모양을 하나로 합치고 같은 꼭짓점은 묶는다 */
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
const LEAF=[["#4c9a3f","#a5d65c"],["#3f8f4a","#8ccf70"],["#2f7a4c","#79c078"],["#e58bb0","#ffd3e2"]];
const TREE_H=4.55;
function treeGeo(kind,d){const trunk=paint(new T.CylinderGeometry(.17,.27,2.3,d>1?9:6,1,true).translate(0,1.1,0),"#6d4427","#8a5a34",0,2.2),[lo,hi]=LEAF[kind];
  if(kind===2){const seg=d>1?14:9,tiers=[[1.45,1,2],[1.16,2,1.7],[.82,2.95,1.55]].map(([w,y,h])=>new T.LatheGeometry([[0,.1],[.72,0],[.98,.12],[.86,.36],[.45,.72],[.14,.95],[0,1]].map(([x,t])=>new T.Vector2(Math.max(.001,x*w),y+t*h)),seg));
    return merge([trunk].concat(tiers.map(g=>paint(g,lo,hi,.9,4.6))))}
  const b=ball,crown=kind===1?[b(1.35,0,3,0,d),b(1.05,-.95,2.45,.25,d),b(1,.95,2.5,-.2,d),b(.85,.15,2.4,.95,d),b(.9,.1,4.05,0,d)]:[b(1.5,0,3.1,0,d,.94),b(1.1,1.05,2.65,.3,d),b(1,-1.05,2.8,-.2,d),b(.9,-.2,2.45,1,d)];
  return merge([trunk].concat(crown.map(g=>paint(g,lo,hi,1.7,4.5))))}
const bushGeo=()=>merge([ball(.62,0,.34,0,2,.86),ball(.46,.58,.24,.12,1,.86),ball(.44,-.56,.25,.06,1,.86)].map(g=>paint(g,"#3f8f45","#a2d65e",0,.9)));
const TUFG={lo:"#55993c",mid:"#7cbc48",hi:"#cbe878"};
function tuftGeo(pal){const r=rand(7),pos=[],col=[],P0=pal||TUFG,lo=lin(P0.lo),mid=lin(P0.mid),hi=lin(P0.hi);
  for(let i=0;i<9;i++){const a=i/9*6.283+r()*.5,lean=.08+r()*.17,h=.2+r()*.19,w=.034,bx=Math.cos(a)*.06,bz=Math.sin(a)*.06,px=-Math.sin(a)*w,pz=Math.cos(a)*w,mx=bx+Math.cos(a)*lean*.45,mz=bz+Math.sin(a)*lean*.45;
    const P=[[bx-px,0,bz-pz],[bx+px,0,bz+pz],[mx+px*.8,h*.62,mz+pz*.8],[mx-px*.8,h*.62,mz-pz*.8],[bx+Math.cos(a)*lean,h,bz+Math.sin(a)*lean]];
    [[0,1,2,lo,lo,mid],[0,2,3,lo,mid,mid],[3,2,4,mid,mid,hi]].forEach(q=>{for(let k=0;k<3;k++){pos.push(...P[q[k]]);const c=q[k+3];col.push(c.r,c.g,c.b)}})}
  const g=new T.BufferGeometry,n=pos.length/3;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  g.setAttribute("normal",new T.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===1?1:0),3));return merge([g])}
function flowerGeo(){const ps=[paint(new T.CylinderGeometry(.012,.016,.26,5,1,true).translate(0,.13,0),"#3f8a3a","#6fb347",0,.26)];
  for(let i=0;i<5;i++){const a=i/5*6.283;ps.push(paint(ball(.055,Math.cos(a)*.068,.28,Math.sin(a)*.068,-1,.5),"#ffffff","#ffffff",0,1))}
  ps.push(paint(ball(.045,0,.3,0,-1,.8),"#ffb52e","#ffd766",.27,.34));return merge(ps)}
const CAPG={top:"#7dbb3c",back:"#569a38",lip:"#b4dc58",low:"#357f34"};
/* 잔디 덮개 한 칸: 앞 모서리가 둥글이고, 아래로 물결지며 늘어진다. 윗면 높이는 지금 덮개와 같다 */
function capGeo(v,pal){const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,PG=pal||CAPG,top=lin(PG.top),back=lin(PG.back),lip=lin(PG.lip),low=lin(PG.low);
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3,R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});return out}

/* ---------- 재질 ---------- */
/* 조약돌: 세상 좌표로 바로 그려 칸마다 무늬가 되풀이되지 않는다. 멀면 고른 색으로 녹여 반짝임을 막는다 */
function stoneMat(o){const m=A.std({color:16777215,roughness:.92,envMapIntensity:.22,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.86+0.34*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.022;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.115);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.035,-0.045),hs,0.115)-lbox(lp-vec2(0.035,-0.045),hs,0.115);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.76,lh(id+7.0))*0.75);st*=0.88+0.24*lh(id+13.0);
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"lookstone";return m}
/* 먼 풍경: 빛을 받지 않고, 해 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 */
function farMat(pal,sun){const P0=pal||PAL;const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...(sun||SUN)).normalize()},uLit:{value:lin(P0.lit)},uShade:{value:lin(P0.shade)},uHaze:{value:lin(P0.haze)},uCool:{value:lin(P0.hazeCool)}},
  vertexShader:`attribute vec3 aFar;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vF=aFar;vec4 w=modelMatrix*vec4(position,1.0);vY=w.y;vec4 p=projectionMatrix*viewMatrix*w;vX=p.x/p.w;gl_Position=p;}`,
  fragmentShader:`uniform vec3 uSun;uniform vec3 uLit;uniform vec3 uShade;uniform vec3 uHaze;uniform vec3 uCool;varying vec3 vC;varying vec3 vN;varying vec3 vF;varying float vY;varying float vX;
void main(){vec3 n=normalize(vN);float k=smoothstep(-0.30,0.75,dot(n,uSun));vec3 c=vC*mix(uShade,uLit,k);
vec3 hz=mix(uHaze,uCool,smoothstep(-0.9,1.0,vX)*0.75);float h=vF.x+(1.0-vF.x)*vF.y*(1.0-smoothstep(0.0,vF.z,vY));
gl_FragColor=vec4(mix(c,hz,h),1.0);
#include <encodings_fragment>
}`});m.fog=false;return m}
const farTag=(g,haze,mist,top)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=haze;a[i*3+1]=mist;a[i*3+2]=top}g.setAttribute("aFar",new T.BufferAttribute(a,3));return g};
const FK=["position","normal","color","aFar"];

/* ---------- 뒤 풍경 ---------- */
function world(def){if(modeOf(def)==="cave")return worldCave(def);if(modeOf(def)==="wall")return worldWall(def);if(modeOf(def)==="castle")return worldCastle(def);const W3=A.W3,L=A.L,R=rand(1101);S={group:W3.group,layers:[],t:0,hero:null,mode:"field"};
  W3.far.visible=false;
  const add=(m,follow,y)=>{m.name="skylook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f:follow,y:y||0,x:m.position.x});return m};
  /* 하늘 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},s:{value:new T.Vector3(-.50,.17,-.85).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(0.02,0.20,y));k=mix(k,a,smoothstep(0.16,0.52,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,6.0)*0.55);k+=g*(pow(q,60.0)*0.20+smoothstep(0.99905,0.99935,q)*0.8);gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;add(sky,1);S.sky=sky;
  const far=farMat(),low=A.GQ&&A.GQ.level==="low";
  /* 눈 덮인 둥근 봉우리 */
  const peaks=[];for(let i=0;i<9;i++){const x=-92+i*23+R()*8,h=19+R()*15,r=15+R()*8,z=-96+R()*8,seg=28,ring=12,pos=[],col=[],ix=[],lo=lin("#6f93c8"),mid=lin("#8aabdc"),sn=lin("#ffffff"),c=new T.Color;
    for(let j=0;j<=ring;j++)for(let k=0;k<seg;k++){const a=k/seg*6.2832,t=j/ring,y=t*.97,w=.9+.1*Math.sin(a*3+i*2.1)+.05*Math.sin(a*5+i),rr=Math.max(0,(1-y)*(.94-.1*Math.sin(t*Math.PI)))*w*(j===ring?0:1);
      pos.push(x+Math.cos(a)*rr*r,(j===ring?.975:y)*h-1,z+Math.sin(a)*rr*r);const ln=.60+.07*Math.sin(a*7+i*1.7)+.04*Math.sin(a*13+i);c.copy(lo).lerp(mid,Math.min(1,t*1.6)).lerp(sn,clamp((t-ln)/.05,0,1));col.push(c.r,c.g,c.b)}
    for(let j=0;j<ring;j++)for(let k=0;k<seg;k++){const n=(k+1)%seg,b=j*seg;ix.push(b+k,b+seg+k,b+seg+n,b+k,b+seg+n,b+n)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();peaks.push(farTag(g.toNonIndexed(),.24,.95,h*.62))}
  add(new T.Mesh(merge(peaks,FK),far),.93);
  /* 겹겹의 언덕 세 줄 */
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,24,9,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const crown=(x,y,z,s,lo,hi,hz)=>farTag(paint(ball(s,x,y+s*.7,z,1,1.1),lo,hi,y,y+s*1.8),hz,.15,3);
  const row=(z,span,n,w,h,lo,hi,hz,mist,trees,tl,th)=>{const o=[];for(let i=0;i<n;i++){const x=-span+2*span*i/(n-1)+R()*5,k=.75+R()*.5,hh=h*k,ww=w*k;o.push(dome(x,-1,z,ww,hh,lo,hi,hz,mist,h*.95));
      for(let t=0;t<trees;t++){const u=(R()-.5)*1.5,yy=hh*Math.sqrt(Math.max(0,1-u*u))-1.3;o.push(crown(x+u*ww,yy,z+ww*.12,.7+R()*.75,tl,th,hz*.9))}}return o};
  add(new T.Mesh(merge(row(-78,78,8,19,13,"#7fa6cf","#a9c8e6",.26,.95,0),FK),far),.86);
  add(new T.Mesh(merge(row(-60,66,9,14,8.6,"#6fae92","#a2d3a6",.22,.92,low?2:5,"#5f9d80","#93c597"),FK),far),.76);
  add(new T.Mesh(merge(row(-45,150,20,11,5.6,"#69ab58","#a6d272",.20,.80,low?2:4,"#4f9550","#98cc6c"),FK),far),.42);
  /* 성: 1-1 이 향하는 곳. 언덕 위에 서서 스테이지 내내 멀리 보인다 */
  const cs=[],stone=["#e9cfa6","#fff0d2"],roof=["#d8604f","#ff9a7c"],tw=(x,w,h)=>{cs.push(farTag(paint(new T.CylinderGeometry(w,w*1.08,h,12,1,true).translate(x,h/2,0),stone[0],stone[1],0,h),.16,0,1),farTag(paint(new T.CylinderGeometry(w*1.22,w*1.1,w*.55,12).translate(x,h,0),stone[0],stone[1],h-w,h+w*.4),.16,0,1),farTag(paint(new T.ConeGeometry(w*1.42,w*3,12).translate(x,h+w*1.72,0),roof[0],roof[1],h,h+w*3),.14,0,1));
    [.45,.72].forEach(k=>cs.push(farTag(paint(ball(w*.26,x-w*.35,h*k,w*.86,1,1.5),"#5d6fa8","#5d6fa8",0,1),.12,0,1)))};
  tw(-4.6,1,6.4);tw(4.4,1.1,7);tw(-1.9,1.25,9.4);tw(1.7,1.05,11.6);
  cs.push(farTag(paint(new T.BoxGeometry(10.4,4.2,1.8).translate(0,2.1,0),stone[0],stone[1],0,4.2),.16,0,1));for(let i=0;i<9;i++)cs.push(farTag(paint(new T.BoxGeometry(.6,.7,1.9).translate(-4.6+i*1.15,4.5,0),stone[1],stone[1],0,1),.16,0,1));
  cs.push(farTag(paint(ball(1,0,1,.75,1,1.5),"#7a5a4a","#7a5a4a",0,1),.1,0,1));
  const castle=new T.Mesh(merge(cs,FK),far);castle.position.set(24,6.4,-66);castle.scale.setScalar(1.12);add(castle,.88);
  /* 뭉게구름 */
  const puffs=[];for(let i=0;i<10;i++){const x=-84+i*18+R()*8,y=i%3?25+R()*7:35+R()*8,s=2.7+R()*2.1,z=-90+R()*12;[[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.5,2,.8),"#ffffff","#ffffff",0,1),.08,0,1)))}
  S.cloud=add(new T.Mesh(merge(puffs,FK),far),.94);
  /* 들판: 발판 바로 뒤에서 살짝 꺼졌다가 먼 언덕으로 올라간다 */
  const gy=S.gy=(x,z)=>{const d=-z,f=smooth(5,30,d);return 1.62-.35*smooth(1,6,d)+f*1.5+(.25*smooth(2,9,d)+f*1.0)*(Math.sin(x*.13+1)*.6+Math.sin(x*.31+z*.21)*.4)+.3*f*Math.sin(x*.07-z*.16)};
  const x0=-46,x1=L.W+46,NX=Math.round((x1-x0)/1.6),zs=[-.98,-2,-3.2,-4.6,-6.4,-8.6,-11,-14,-18,-23,-29,-36,-44],pos=[],col=[],ix=[],g1=lin("#4f9a3e"),g2=lin("#93c351"),g3=lin("#d8c863"),c=new T.Color;
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);const n=.5+.28*Math.sin(x*.42+z*.7)+.22*Math.sin(x*.17-z*.33+2);c.copy(g1).lerp(g2,clamp(n,0,1)).lerp(g3,.35*smooth(.6,1,.5+.5*Math.sin(x*.09+z*.12)));col.push(c.r,c.g,c.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  S.leaf=new T.MeshLambertMaterial({vertexColors:true});S.grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const meadow=new T.Mesh(mg,S.leaf);meadow.receiveShadow=true;meadow.name="skylook";W3.group.add(meadow);
  /* 들판 앞 절벽: 낭떠러지는 깊고 어둡게 두어 어디가 빈 곳인지 바로 보이게 */
  const sk=new T.PlaneGeometry(x1-x0,14,1,6),sp=sk.attributes.position,sc=[],s1=lin("#7d5a48"),s2=lin("#2b2347");for(let i=0;i<sp.count;i++){c.copy(s2).lerp(s1,Math.pow((sp.getY(i)+7)/14,5));sc.push(c.r,c.g,c.b)}sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
  const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.66-7,-1);skirt.name="skylook";W3.group.add(skirt);
  /* 나무: 가까운 줄은 듬성하게, 먼 줄은 빽빽하게 */
  const near=[[],[],[],[]],back=[[],[],[],[]],bush=[],tuft=[],flow=[];
  for(let x=-14;x<L.W+16;x+=3.4+R()*4.2){const z=-3.7-R()*3,k=R()<.16?3:R()<.3?2:R()<.6?1:0,h=2.5+R()*1.7;near[k].push({x,y:gy(x,z)-.06,z,s:h/TREE_H,w:.95+R()*.2,a:R()*6.3,k:.9+R()*.16})}
  for(let q=0;q<(low?1:2);q++)for(let x=-34;x<L.W+34;x+=2+R()*2.6){const z=-9-q*8-R()*7,k=R()<.12?3:R()<.45?2:R()<.6?1:0,h=3+R()*2.4;back[k].push({x,y:gy(x,z)-.1,z,s:h/TREE_H,w:1+R()*.25,a:R()*6.3,k:.88+R()*.16})}
  for(let x=-10;x<L.W+12;x+=1.5+R()*2.3){const z=-1.7-R()*3;bush.push({x,y:gy(x,z)-.05,z,s:.55+R()*.6,a:R()*6.3,k:.88+R()*.2})}
  for(let i=0;i<(low?260:620);i++){const x=-12+R()*(L.W+24),z=-1.1-Math.pow(R(),1.6)*7;tuft.push({x,y:gy(x,z)-.02,z,s:1+R()*.9,a:R()*6.3,k:.85+R()*.3})}
  const FC=["#ffffff","#ffd1e0","#fff0a8","#cfe0ff","#ff9f8a"].map(lin);
  for(let i=0;i<110;i++){const x0=R()*L.W,n=2+(R()*4|0);for(let k=0;k<n;k++){const x=x0+(R()-.5)*1.3,z=-1.25-R()*2.4;flow.push({x,y:gy(x,z),z,s:.9+R()*.6,a:R()*6.3,c:FC[(i*7)%5]})}}
  S.tree=[0,1,2,3].map(k=>treeGeo(k,low?1:2));S.treeF=[0,1,2,3].map(k=>treeGeo(k,1));
  near.forEach((l,k)=>field(S.tree[k],S.leaf,l,{cast:true,r:4,recv:false}));back.forEach((l,k)=>field(S.treeF[k],S.leaf,l,{r:6,recv:false}));
  field(bushGeo(),S.leaf,bush,{cast:true,r:2,recv:false});
  /* 발판 위 풀과 꽃: 뒤쪽 가장자리에만 두어 발밑과 적을 가리지 않는다 */
  const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(solid(x,y)&&!L.t[(y+1)*L.W+x]){const n=low?1:3;for(let k=0;k<n;k++)tuft.push({x:x+R(),y:y+1.05,z:-.62+R()*.16,s:.6+R()*.45,a:R()*6.3,k:.95+R()*.2});if(R()<.5)tuft.push({x:x+R(),y:y+1.02,z:.6,s:.42+R()*.25,a:R()*6.3,k:1.05});if(R()<.22)flow.push({x:x+R(),y:y+1.05,z:-.5+R()*.1,s:.8+R()*.4,a:R()*6.3,c:FC[(R()*5)|0]})}
  field(tuftGeo(),S.grass,tuft,{r:1});field(flowerGeo(),S.leaf,flow,{r:1});
  /* 비스듬한 햇살 */
  const rp=[],rc=[],ri=[];for(let i=0;i<26;i++){const x=i*8.5-8+R()*5,z=-2.2-R()*6,w=.8+R()*1.6,b=rp.length/3,h=11,dx=h*1.25;rp.push(x,13,z,x+w,13,z,x+dx+w*1.7,13-h,z,x+dx,13-h,z);rc.push(.5+R()*.5,0,0,1,0,0,0,1,0,0,1,0);ri.push(b,b+3,b+1,b+1,b+3,b+2)}
  const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));const uv=[];for(let i=0;i<26;i++)uv.push(0,1,1,1,1,0,0,0);rg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));rg.setIndex(ri);
  const ray=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin("#ffe2a6")}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 c;varying vec2 vU;void main(){float e=sin(vU.x*3.1416);gl_FragColor=vec4(c*e*e*smoothstep(0.0,0.7,vU.y)*0.15,1.0);}"}));ray.name="skylook light";ray.frustumCulled=false;W3.group.add(ray)}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S)A.LT.rim.userData.tod7=undefined;S=null;if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}if(modeOf(def)==="cave")return afterCave(def);if(modeOf(def)==="wall")return afterWall(def);if(modeOf(def)==="castle")return afterCastle(def);
  const W3=A.W3,L=A.L,M=A.M,LT=A.LT;
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const wall=stoneMat({a:V("#cfa873"),b:V("#c98f62"),c:V("#a48c94"),gap:V("#6a4534"),w:.62,h:.5}),brick=stoneMat({a:V("#e8805c"),b:V("#d9694f"),c:V("#f09a6c"),gap:V("#7a3a34"),w:.5,h:.3333});
  /* 낱개로 그리는 돌(끝 성탑, 돌기둥)은 재질을 따로 둔다: r128 은 한 재질을 묶음과 낱개에 섞어 쓰면 그리다 멈춘다 */
  const tower=stoneMat({a:V("#e6cfa4"),b:V("#d9b98c"),c:V("#bfa9ac"),gap:V("#86654f"),w:.5,h:.36}),post=stoneMat({a:V("#a9a3b8"),b:V("#938ca8"),c:V("#c0b2b0"),gap:V("#514a66"),w:.7,h:.5});
  const caps=[[],[],[]],R=rand(5);
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook")return;if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}/* 이어진 담은 모서리를 깎지 않은 상자로: 칸 사이 금이 사라지고 면 수도 준다 */
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5}).forEach(m=>S.capChunks.push(m))});
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 끝에 선 성탑: 같은 모양에 크림빛 돌과 산호빛 지붕 */
  const mossy=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(m.map===mossy&&!o.isInstancedMesh){o.material=tower}else if(m===M.chim&&!o.isInstancedMesh)o.material=post;else if(o.geometry.type==="ConeGeometry"&&m.color.getHex()===lin(2894396).getHex()){m.color.copy(lin("#e8705a"))}});
  W3.lightSpots.forEach(s=>s.i*=.35);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.haze);A.scene.fog.color.copy(lin("#f3d9b4"));light()}
function light(){if(S&&S.mode==="wall"){const LT=A.LT;LT.moon.color.copy(lin("#ffd18e"));LT.moon.intensity=2.0;LT.hemi.color.copy(lin("#cfe3ff"));LT.hemi.groundColor.copy(lin("#c79a68"));LT.hemi.intensity=.44;LT.amb.color.copy(lin("#bfa8d8"));LT.amb.intensity=.19;LT.key.color.copy(lin("#fff1d6"));LT.key.intensity=.42;LT.rim.color.copy(lin("#ffd39c"));LT.rim.intensity=1.22;A.renderer.toneMappingExposure=.98;return}if(S&&S.mode==="castle"){const LT=A.LT;LT.moon.color.copy(lin("#ffd4a8"));LT.moon.intensity=.66;LT.hemi.color.copy(lin("#ffe0b8"));LT.hemi.groundColor.copy(lin("#33201a"));LT.hemi.intensity=.19;LT.amb.color.copy(lin("#7a6470"));LT.amb.intensity=.12;LT.key.color.copy(lin("#ffe4be"));LT.key.intensity=.15;LT.rim.color.copy(lin("#ffab68"));LT.rim.intensity=.6;A.renderer.toneMappingExposure=.9;return}if(S&&S.mode==="cave"){const LT=A.LT;LT.moon.color.copy(lin("#a9c2e8"));LT.moon.intensity=.82;LT.hemi.color.copy(lin("#5f6f85"));LT.hemi.groundColor.copy(lin("#12161e"));LT.hemi.intensity=.36;LT.amb.color.copy(lin("#2f3540"));LT.amb.intensity=.20;LT.key.color.copy(lin("#ffb066"));LT.key.intensity=.36;LT.rim.color.copy(lin("#8aa8e0"));LT.rim.intensity=.85;A.renderer.toneMappingExposure=.98;return}const LT=A.LT;LT.moon.color.copy(lin("#ffc98a"));LT.moon.intensity=2.05;LT.hemi.color.copy(lin("#cfe3ff"));LT.hemi.groundColor.copy(lin("#c79a68"));LT.hemi.intensity=.42;LT.amb.color.copy(lin("#b9a6d6"));LT.amb.intensity=.20;
  LT.key.color.copy(lin("#fff1dc"));LT.key.intensity=.40;LT.rim.color.copy(lin("#ffdca8"));LT.rim.intensity=1.15;A.renderer.toneMappingExposure=.96}
/* 깨진 블록(벽돌) 위 덮개: 타일이 원래 값에서 바뀌면(파괴·소멸) 그 칸 덮개 인스턴스를 0 크기로 숨긴다 */
const capZero=new T.Matrix4().makeScale(0,0,0);
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 빛과 안개를 지킨다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x;S.t+=1/60;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f+(l.m===S.cloud?((S.t*.05)%20):0)});if(S.sky)S.sky.position.set(cx,A.camera.position.y-2,A.camera.position.z);
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  if(S.mode==="cave")caveTick(cam,cx);else if(S.mode==="castle")castleTick(cam,cx);else{A.scene.fog.near=cam.d+.8;A.scene.fog.far=cam.d+35}hero()}
const GRADE={tint:[1.03,1,.97],sat:1.13,con:1.05,vig:.2,bl:.42,th:.92,lift:[0,0,0]};

/* ---------- 표정과 옷 ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}},bori:{skin:"#f6bd8c",cheek:"#f2776c",ink:"#33241d",bangs:"#e2a53a",look:{}}};
const texs={};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
/* starFaces.ts 의 drawStarFace 를 옮긴 것. 128 기준 좌표를 두 배 크기로 그린다 */
function faceTex(who,mood){return tex("lk-"+who+"-"+mood,256,256,g=>{g.scale(2,2);const f=FACES[who],N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
  g.fillStyle=f.skin;g.fillRect(0,0,N,N);g.fillStyle=f.bangs;g.beginPath();g.moveTo(0,0);g.lineTo(N,0);
  if(L.side){g.lineTo(N,64);g.quadraticCurveTo(116,58,114,44);g.quadraticCurveTo(100,36,80,43);g.quadraticCurveTo(66,34,46,42);g.quadraticCurveTo(28,36,14,46);g.quadraticCurveTo(12,58,0,64)}
  else{g.lineTo(N,44);g.quadraticCurveTo(108,20,78,30);g.quadraticCurveTo(58,22,44,34);g.quadraticCurveTo(20,28,0,48)}g.fill();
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
function soft(){return tex("lk-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
/* 바로의 표정 이름(지금 게임) → 별자국 표정 */
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!ON||skin!=="cap"||!(A.L&&on(A.L.def)))return null;return faceTex("baro",A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
/* 바로 옷: 색과 멜빵·고글은 지금 설정 그대로, 잔무늬만 펴서 매끈한 장난감 결로 */
function cloth(slot){return tex("lk-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("lk-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;if(u.lk11!==1){u.lk11=1;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
      const put=(m,t)=>{if(!m)return;m.map=t;m.bumpMap=null;if(m.userData&&m.userData.baseMap)m.userData.baseMap=t;m.roughness=.8;m.needsUpdate=true};
      const HM=hd.material;put(HM[0],headSide());put(HM[1],headSide());put(HM[3],cloth("skin"));put(HM[4],faceTex("baro","calm"));
      const AM=u.limbs.armL.children[0].material;put(AM[3],cloth("skin"));
      /* 색 의상(민트·노을·숲지기·바다·황금·불꽃·달빛)이면 paintOutfit7이 입힌 옷을 그대로 두고, 기본 바로 옷일 때만 룩 옷으로 덮어쓴다 */
      if((u.skin66||"baro")==="baro"){const BM=bd.material;put(BM[0],cloth("side"));put(BM[1],cloth("side"));put(BM[2],cloth("cap"));put(BM[3],cloth("pants"));put(BM[4],cloth("front"));put(BM[5],cloth("side"));
      put(AM[0],cloth("arm"));put(AM[2],cloth("cap"));const LM=u.limbs.legL.children[0].material;put(LM[0],cloth("leg"));put(LM[2],cloth("pants"));}
      F.ex="";F.m.visible=false}}
  /* 가만히 오래 서 있으면 졸린 얼굴 */
  const pl=A.pl;if(A.blob&&A.blob.material.map!==soft()){blob0=A.blob.material.map;A.blob.material.map=soft()}
  S.idle=pl&&Math.abs(pl.vx)<.002&&pl.ground&&A.state==="play"?S.idle+1:0;
  if(S.mood){F.mat.map=faceTex("baro",S.mood);F.m.visible=true}else if(S.idle>420&&F.ex==="open"){F.mat.map=faceTex("baro","sleepy");F.m.visible=true;S.slp=1}else if(S.slp){S.slp=0;F.m.visible=F.ex!=="open";if(F.m.visible)F.mat.map=face53("cap",F.ex)}}
/* 약콩: 노란 머리·밀짚모자·초록 셔츠 설정은 그대로, 얼굴·깃·단추·물뿌리개는 별자국 것 */
function bori(h){if(!ON||!(A.L&&on(A.L.def)))return h;const ud=h.children[0].userData,flat=c=>A.std({color:c,roughness:.82,envMapIntensity:.35}),skin=flat("#f6bd8c"),hair=flat("#e2a53a"),straw=flat("#ecc878"),shirt=flat("#4f9f55"),trou=flat("#7a5a3a");
  const box=(p,w,hh,d,m,x,y,z)=>{const q=new T.Mesh(A.bevelBox(w,hh,d,Math.min(w,hh,d)*.3),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
  let face=null;ud.head.traverse(o=>{if(!o.isMesh)return;if(o.userData.fce53){face=o;return}const c=o.material.color;if(o.material.map)o.material=skin;else o.material=c.getHex()===lin(15251530).getHex()?hair:c.getHex()===lin(15257738).getHex()?straw:o.material});
  ud.torso.children.forEach(o=>{if(o.isMesh)o.material=shirt});[ud.armL,ud.armR].forEach(a=>a.traverse(o=>{if(o.isMesh)o.material=skin}));[ud.legL,ud.legR].forEach(a=>a.traverse(o=>{if(o.isMesh)o.material=trou}));
  [.15,.27].forEach(y=>box(ud.torso,.045,.045,.02,flat("#ffd766"),0,y,.126));[-1,1].forEach(s=>{box(ud.torso,.15,.06,.03,flat("#fff6e2"),s*.08,.385,.125).rotation.z=s*-.35});
  if(face){const m=new T.MeshStandardMaterial({roughness:.8,map:faceTex("bori","calm")});face.material=m;let fix=0;const MD=["calm","blink","smile","surprise","sulk"];h.userData.mood11=k=>{fix=1;m.map=faceTex("bori",k)};face.userData.fce53=n=>{fix=1;m.map=faceTex("bori",MD[n]||"calm")};const ph=Math.random()*3600;face.onBeforeRender=()=>{if(fix)return;const q=faceTex("bori",(performance.now()+ph)%3600<130?"blink":"calm");if(m.map!==q)m.map=q}}
  const can=new T.Group,tin=flat("#6f9fd0");box(can,.2,.18,.16,tin,0,0,0);box(can,.05,.05,.24,tin,0,.03,.17).rotation.x=-.6;box(can,.09,.05,.05,flat("#a9c9e8"),0,.11,.27);box(can,.03,.03,.18,tin,0,.14,0);can.position.set(0,-.47,.1);ud.armR.add(can);return h}
/* ================= 1-2 (지하 동굴): 정통 지하 동굴 그림체 =================
   1-1 과 같은 규칙: 보이는 모양만 바꾼다. 타일·적·동전·부딪히는 크기·카메라는 그대로.
   버섯·이끼·포자 없이, 어두운 슬레이트/현무암/석회암 바위·돌블록, 층 진 암벽 아치,
   종유석·석순·석주, 따뜻한 횃불/벽 등불, 드문드문 박힌 광물 수정, 돌먼지·불티만 남긴다 */
const SUN_C=[-5.5,11,5];
const GRADE_C={tint:[1.03,1.005,1.02],sat:1.10,con:1.08,vig:.32,bl:.48,th:.64,lift:[.004,.005,.009]};
const PAL_C={lit:"#d2dae4",shade:"#161c26",haze:"#101720",hazeCool:"#1b2734"};
const CAP_C={top:"#4a525e",back:"#2c333c",lip:"#616c7a",low:"#1e232a"};
const CRY=[["#2a6ea8","#9fe4ff"],["#443d94","#b9bcff"]];
const TORCH_X=[12.5,33.5,59.5,78.5,89.5,107.5,150.5,165.5];
let haloT=null;
function haloTex(){if(haloT)return haloT;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.55)");q.addColorStop(.62,"rgba(255,255,255,.14)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return haloT=t}
/* 불티·빛망울: 점 하나로 한 번에 그린다 */
function haloPoints(list,size,op){if(!list.length)return null;
  const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3),c=new T.Color;
  list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];c.copy(lin(p[3]));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({map:haloTex(),size:size,sizeAttenuation:true,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:op||.7});
  const q=new T.Points(g,m);q.name="skylook";q.frustumCulled=false;q.renderOrder=-5;return q}
/* ---------- 바위 조각 도우미 ---------- */
/* 돌블록 셰이더: 세상 좌표로 바로 그려 칸마다 무늬가 되풀이되지 않는다. 각진 모서리·베벨·금 간 슬레이트/현무암/석회암 */
function slateMat(o){const m=A.std({color:16777215,roughness:.94,envMapIntensity:.18,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(lh(i),lh(i+vec2(1.,0.)),f.x),mix(lh(i+vec2(0.,1.)),lh(i+vec2(1.,1.)),f.x),f.y);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>\n{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float row=floor(q.y/uSz.y+0.001);float wd=uSz.x*(0.72+0.56*lh(vec2(row,3.0)));float sx=q.x/wd+lh(vec2(row,9.0));vec2 id=vec2(floor(sx),row);
vec2 lp=vec2((fract(sx)-0.5)*wd,(fract(q.y/uSz.y+0.001)-0.5)*uSz.y);vec2 hs=vec2(wd,uSz.y)*0.5-0.028;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.04);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.03,-0.045),hs,0.04)-lbox(lp-vec2(0.03,-0.045),hs,0.04);
float n=lnoise(q*8.0)+0.5*lnoise(q*19.0+3.1);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.82,lh(id+7.0))*0.6);st*=0.78+0.46*lh(id+13.0)+0.16*(n-0.75);
st*=1.0+clamp(-bev*8.0,-1.0,1.0)*0.32*smoothstep(-0.12,-0.005,d);
st*=1.0-smoothstep(0.024,0.0,abs(lnoise(q*4.3+11.0)-0.5)-0.012)*0.26*ins;
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.86,far));
diffuseColor.rgb*=sc;}`)};m.customProgramCacheKey=()=>"lookslate";return m}
/* 바위 돔: 반구를 조금 울퉁불퉁하게 */
function rockDome(x,baseY,z,w,h,lo,hi,seed){const g=new T.SphereGeometry(1,14,7,0,6.2832,0,Math.PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),a=Math.atan2(pz,px),k=1+.08*Math.sin(a*3+seed*2.3)+.05*Math.sin(a*5+seed);p.setXYZ(i,px*k*w,py*h*(1+.06*Math.sin(a*2+seed)),pz*k*w*.58)}
  g.computeVertexNormals();g.translate(x,baseY,z);return paint(g,lo,hi,baseY,baseY+h)}
/* 석순(위로 뾰족) · 종유석(아래로 뾰족): 울퉁불퉁한 고드름 바위 */
function spikeGeoUp(x,baseY,z,len,r,seg){const prof=[[1,0],[1.04,.06],[.86,.15],[.9,.27],[.68,.41],[.64,.55],[.44,.71],[.36,.85],[.16,.95],[.001,1]].map(([px,py])=>new T.Vector2(Math.max(.001,px*r),py*len));
  const g=new T.LatheGeometry(prof,seg||8);g.translate(x,baseY,z);return g}
function spikeGeoDown(x,topY,z,len,r,seg){const prof=[[.001,0],[.16,.05],[.36,.15],[.44,.29],[.64,.45],[.68,.59],[.9,.73],[.86,.85],[1.04,.94],[1,1]].map(([px,py])=>new T.Vector2(Math.max(.001,px*r),py*len));
  const g=new T.LatheGeometry(prof,seg||8);g.translate(x,topY-len,z);return g}
/* 바위 기둥: 위로 갈수록 가늘어지고 굵기가 오르내린다 */
function pillarGeo(x,botY,z,h,r,seed,seg){const N=9,pts=[];for(let i=0;i<=N;i++){const t=i/N,k=1-.18*t+.12*Math.sin(t*9+seed*3.1)+.06*Math.sin(t*17+seed);pts.push(new T.Vector2(Math.max(.001,r*k),t*h))}
  const g=new T.LatheGeometry(pts,seg||9);g.translate(x,botY,z);return g}
/* 층 진 동굴 암벽 아치: 굵은 바깥 아치 + 앞쪽 얇은 안쪽 테두리 + 아치에 매달린 종유석 + 기둥 발치 석순 */
function archGeo(gs,cx,sy,z,rad,tube,R,lo,hi){
  [-1,1].forEach(s=>gs.push(paint(pillarGeo(cx+s*(rad-.2),-6,z,sy+6.2,tube*1.35,cx+s,9),lo,hi,-5,sy+4)));
  const o=new T.TorusGeometry(rad,tube,6,14,Math.PI);o.translate(cx,sy,z);gs.push(paint(o,lo,hi,sy,sy+rad+tube));
  const q=new T.TorusGeometry(rad-tube*.85,tube*.5,5,12,Math.PI);q.translate(cx,sy,z+.5);gs.push(paint(q,lo,hi,sy,sy+rad));
  const n=5+(R()*3|0);
  for(let k=0;k<n;k++){const a=.24+(k+.5)/n*(Math.PI-.48),rr0=rad-tube*.55,px=cx+Math.cos(a)*rr0,py=sy+Math.sin(a)*rr0,len=.7+R()*1.6;
    gs.push(paint(spikeGeoDown(px,py,z+.12,len,.18+R()*.2,6),hi,lo,py-len,py))}
  [-1,1].forEach(s=>{const px=cx+s*(rad-.2);for(let k=0;k<2;k++){const len=1.3+R()*1.9;gs.push(paint(spikeGeoUp(px+(R()-.5)*2.2,-5,z+.6,len,.35+R()*.25,7),lo,hi,-5,-5+len))}})}
/* 광물 수정: 각진 육각 기둥 다발 (작게) */
function facet(g,ax,az){const p=g.attributes.position,c=g.attributes.color;
  for(let i=0;i<p.count;i+=3){const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,a=Math.atan2(cz-az,cx-ax),f=(Math.floor((a+Math.PI)/(Math.PI/3))%2)?1.15:.55;
    for(let v=0;v<3;v++){const j=(i+v)*3;c.array[j]*=f;c.array[j+1]*=f;c.array[j+2]*=f}}
  return g}
function crystalGeo(x,baseY,z,h,r,col,R){const gs=[],n=2+(R()*3|0),pr=[[.72,0],[1,.07],[.95,.66],[.58,.86],[.001,1]];
  for(let i=0;i<n;i++){const big=i===0,k=big?1:.45+R()*.4,hh=h*k,rr=r*(big?1:.6+R()*.3),tx=x+(i?(R()-.5)*r*2.2:0),tz=z+(R()-.5)*r*1.4;
    const g=new T.LatheGeometry(pr.map(([px,py])=>new T.Vector2(Math.max(.001,px*rr),py*hh)),6);
    g.rotateZ((R()-.5)*.7);g.rotateY(R()*3.1);g.translate(tx,baseY,tz);
    gs.push(facet(paint(g,col[0],col[1],baseY,baseY+hh),tx,tz))}
  return gs}
/* 바닥 장식용 작은 바위 덩이 · 작은 석순 · 작은 수정 · 돌부스러기 (인스턴스로 깐다) */
function rockChunk(){const g=new T.IcosahedronGeometry(.5,0);g.scale(1,.72,.9);g.translate(0,.27,0);return paint(g,"#1c2430","#5a6a7e",0,.62)}
function miniStalag(){const gs=[],mk=(x,h,r)=>{const g=new T.LatheGeometry([[1,0],[1.04,.08],[.82,.22],[.86,.38],[.6,.58],[.5,.76],[.24,.9],[.001,1]].map(([px,py])=>new T.Vector2(Math.max(.001,px*r),py*h)),7);g.translate(x,0,0);gs.push(paint(g,"#1b2330","#5d6e82",0,h))};
  mk(0,1,.34);mk(.32,.62,.22);mk(-.3,.5,.2);return merge(gs)}
function miniCrystal(){const gs=[],pr=[[.72,0],[1,.06],[.95,.66],[.58,.86],[.001,1]];
  const mk=(k,y,x,t)=>{const g=new T.LatheGeometry(pr.map(([px,py])=>new T.Vector2(px*.15*k,py*y)),6);if(t)g.rotateZ(t);g.translate(x,0,0);gs.push(facet(paint(g,"#2a6aa0","#8fd4f2",0,y),x,0))};
  mk(1,1,0,0);mk(.62,.7,.16,.42);mk(.55,.64,-.14,-.38);return merge(gs)}
function chipGeo(){const g=new T.IcosahedronGeometry(.5,0);g.scale(1,.5,.85);g.translate(0,.15,0);return paint(g,"#262f3c","#6c7c90",0,.42)}
/* 발판 윗면 돌 턱: 이끼 대신 깎아 놓은 슬레이트 판석 가장자리(도드라진 밝은 회색 테두리) */
function slabCapGeo(v){const NX=10,RW=9,pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin(CAP_C.top),back=lin(CAP_C.back),lip=lin(CAP_C.lip),low=lin(CAP_C.low);
  const hsh=i=>{const s=Math.sin((i+1)*12.9898+v*7.13)*43758.5453;return s-Math.floor(s)};
  for(let i=0;i<=NX;i++){const x=i/NX,sl=Math.floor(i/NX*5),k=.82+.26*hsh(sl),ch=.028+.034*hsh(sl+3);
    const rows=[[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.30,.055,0,1,0,top],[.56,.055,0,1,0,top],[.64,.048,0,.9,.44,lip],[.675,.008,0,.6,.8,lip],[.675,-.022,0,0,1,lip],[.675,-.03-ch,0,0,1,low],[.64,-.05-ch,0,-.6,.8,low]];
    rows.forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r*k,c.g*k,c.b*k)})}
  for(let i=0;i<NX;i++)for(let k=0;k<RW-1;k++){const a=i*RW+k,b=a+RW;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
/* 벽 횃불 한 자리: 돌 받침 + 쇠 팔 + 불 그릇 + 불꽃(안쪽 밝은 심) */
function sconceGeo(body,flame,x,y,z,R){
  let g=new T.CylinderGeometry(.30,.39,.2,7);g.rotateX(Math.PI/2);g.rotateZ(R()*1);g.translate(x,y+.02,z-.68);body.push(paint(g,"#20262f","#3b4656",y-.5,y+.5));
  g=new T.BoxGeometry(.09,.09,.46);g.translate(x,y-.16,z-.38);body.push(paint(g,"#1c2026","#343b45",y-.3,y));
  g=new T.BoxGeometry(.09,.3,.09);g.translate(x,y-.12,z-.64);body.push(paint(g,"#1c2026","#343b45",y-.3,y+.1));
  g=new T.CylinderGeometry(.2,.11,.17,7);g.translate(x,y+.02,z);body.push(paint(g,"#262b33","#4a4340",y-.1,y+.1));
  const prof=[[.001,0],[.10,.06],[.17,.16],[.15,.30],[.09,.44],[.03,.56],[.001,.64]].map(([px,py])=>new T.Vector2(px,py));
  g=new T.LatheGeometry(prof,8);g.translate(x,y+.09,z+.02);flame.push(paint(g,"#ff7a1a","#ffe68a",y+.08,y+.72));
  g=new T.LatheGeometry(prof.map(v=>new T.Vector2(v.x*.55,v.y*.6)),7);g.translate(x,y+.1,z+.05);flame.push(paint(g,"#ffd46a","#fff6cc",y+.1,y+.5));
  return [x,y+.38,z+.05]}

function worldCave(def){
  const W3=A.W3,L=A.L,W=L.W,low=A.GQ&&A.GQ.level==="low",R=rand(2291);
  S={group:W3.group,layers:[],t:0,hero:null,mode:"cave",haloM:[],embers:null,dust:null,
     glowM:new T.MeshBasicMaterial({vertexColors:true,fog:false}),stoneL:new T.MeshLambertMaterial({vertexColors:true})};
  W3.far.visible=false;
  const addL=(o,f)=>{o.name="skylook";if(o.isMesh||o.isPoints)o.frustumCulled=false;S.group.add(o);S.layers.push({m:o,f:f,x:o.position.x});return o};
  const farC=farMat(PAL_C,SUN_C);
  /* 0) 먼 동굴 벽: 위아래는 검고, 가운데로 희미한 찬 안개와 층 진 암벽 결 */
  {const mat=new T.ShaderMaterial({depthWrite:false,fog:false,uniforms:{c0:{value:lin("#03050a")},c1:{value:lin("#0b1119")},c2:{value:lin("#1b2836")},c3:{value:lin("#465a70")}},
    vertexShader:"varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;varying vec2 vP;
void main(){float y=vP.y;vec3 k=mix(c0,c1,smoothstep(1.0,10.0,y));
float g1=exp(-pow((y-5.2)/3.8,2.0));
float s1=sin(vP.x*.17+1.3)*.5+.5,s2=sin(vP.x*.41-.9)*.5+.5;
k=mix(k,c2,g1*(.28+.24*s1*s2));
k+=c3*pow(max(0.,s2*s1-.42)*2.4,3.0)*g1*.12;
float st=.5+.5*sin(y*2.7+sin(vP.x*.31)*1.4);k*=0.92+0.12*st;
k=mix(k,c0*.85,smoothstep(11.0,15.5,y));
k=mix(k,c0*.6,smoothstep(0.5,-4.0,y));
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`});
    const p=new T.Mesh(new T.PlaneGeometry(96,34),mat);p.position.set(W*.07*.5,5.5,-33);p.renderOrder=-40;addL(p,.93);}
  /* 1) 먼 동굴 암벽 아치: 굵은 바위 아치가 층층이 줄지어 선다 */
  {const rr=rand(411),gs=[],x0=-20,x1=W+22;let x=x0;
   while(x<x1){const rad=5.0+rr()*1.4,tube=1.35+rr()*.45,sy=5.4+rr()*.65;
     archGeo(gs,x,sy,-28,rad,tube,rr,"#333d4c","#677485");
     x+=rad*2+2.6+rr()*2.4;}
   gs.forEach(q=>farTag(q,.44,.9,13));
   addL(new T.Mesh(merge(gs,FK),farC),.86);}
  /* 1b) 한 겹 더 가까운 동굴 암벽 아치: 조금 작고 어둡게, 반 박자 어긋나게 */
  {const rr=rand(577),gs=[],x0=-18,x1=W+18;let x=x0-6;
   while(x<x1){const rad=4.1+rr()*1.2,tube=1.1+rr()*.4,sy=4.9+rr()*.55;
     archGeo(gs,x,sy,-19.5,rad,tube,rr,"#28313e","#566371");
     x+=rad*2+2.8+rr()*2.6;}
   gs.forEach(q=>farTag(q,.30,.88,11));
   addL(new T.Mesh(merge(gs,FK),farC),.68);}
  /* 2) 중간층: 바위 봉우리·종유석·석순·석주 사이로 드문드문 광물 수정 */
  {const rr=rand(733),gs=[],gl=[],hl=[],x0=-14,x1=W*.44+22;
   for(let x=x0;x<x1;x+=3.8+rr()*3.2){const w=.8+rr()*.9,h=1.0+rr()*1.5;
     gs.push(rockDome(x,.2+rr()*.5,-11.5,w,h,"#242d39","#586470",rr()*8))}
   for(let x=x0+2;x<x1;x+=4.2+rr()*4.0){const len=2.0+rr()*2.8,r=.45+rr()*.55,top=13.2;
     gs.push(paint(spikeGeoDown(x,top,-11.5,len,r,7),"#6f8299","#1a2430",top-len,top))}
   for(let x=x0+4;x<x1;x+=5.5+rr()*5.0){const len=1.8+rr()*2.6,r=.4+rr()*.5;
     gs.push(paint(spikeGeoUp(x,.3+rr()*.6,-11.3,len,r,7),"#141b26","#4a5c73",.3,.3+len))}
   for(let x=x0+7;x<x1;x+=9+rr()*7){const h=11.5+rr()*1.5;
     gs.push(paint(pillarGeo(x,-1,-11.8,h,.55+rr()*.35,x,8),"#18202c","#3c4c60",-1,-1+h))}
   for(let x=x0+6;x<x1;x+=20+rr()*12){const col=CRY[rr()<.25?1:0],h=.75+rr()*.5,r=.14+rr()*.1,by=.7+rr()*.6;
     gl.push(...crystalGeo(x,by,-10.6,h,r,col,rr));hl.push([x,by+h*.9,-10.3,col[1]])}
   gs.forEach(q=>farTag(q,.18,.85,9));
   addL(new T.Mesh(merge(gs,FK),farC),.56);
   addL(new T.Mesh(merge(gl),S.glowM),.56);
   const hp=haloPoints(hl,1.8,.28);if(hp){addL(hp,.56);S.haloM.push(hp.material)}}
  /* 3) 가까운 배경층: 큰 바위 봉우리·종유석·석순·석주와 작은 수정 */
  {const rr=rand(947),gs=[],gl=[],hl=[],x0=-12,x1=W*.72+18;
   for(let x=x0;x<x1;x+=4.5+rr()*3.4){const w=1.1+rr()*.95,h=1.2+rr()*1.5;
     gs.push(rockDome(x,.1+rr()*.5,-6.4,w,h,"#1e2731","#5a6674",rr()*8))}
   for(let x=x0+2;x<x1;x+=6.5+rr()*5.5){const len=2.6+rr()*2.6,r=.65+rr()*.5,top=13.6;
     gs.push(paint(spikeGeoDown(x,top,-6.4,len,r,7),"#7388a0","#18212e",top-len,top))}
   for(let x=x0+4;x<x1;x+=7.5+rr()*5.5){const len=2.4+rr()*2.2,r=.65+rr()*.45,by=-.2+rr()*.5;
     gs.push(paint(spikeGeoUp(x,by,-6.2,len,r,7),"#121923","#4c5e76",by,by+len))}
   for(let x=x0+6;x<x1;x+=16+rr()*11){const h=12.5+rr()*1.6;
     gs.push(paint(pillarGeo(x,-1.5,-6.8,h,.6+rr()*.35,x,9),"#161e2a","#3c4d62",-1.5,-1.5+h))}
   for(let x=x0+9;x<x1;x+=24+rr()*14){const col=CRY[rr()<.3?1:0],h=1.0+rr()*.6,r=.2+rr()*.1,by=.4+rr()*.6;
     gl.push(...crystalGeo(x,by,-5.6,h,r,col,rr));hl.push([x,by+h*.9,-5.2,col[1]])}
   gs.forEach(q=>farTag(q,.1,.7,10));
   addL(new T.Mesh(merge(gs,FK),farC),.28);
   addL(new T.Mesh(merge(gl),S.glowM),.28);
   const hp=haloPoints(hl,2.0,.25);if(hp){addL(hp,.28);S.haloM.push(hp.material)}}
  /* 4) 가까운 천장 종유석: 화면 위쪽을 동굴 천장처럼 덮는다 */
  {const rr=rand(1559),gs=[],x0=-10,x1=W*.88+10;
   for(let x=x0;x<x1;x+=2.0+rr()*2.4){const len=6.8+rr()*1.8,top=14.0,r=.65+rr()*.8;
     gs.push(paint(spikeGeoDown(x,top,-4.6,len,r,7),"#8ea2ba","#232d3b",top-len,top))}
   for(let x=x0+4;x<x1;x+=15+rr()*9){const len=8.5+rr()*.7,top=14.0,r=1.3+rr()*.4;
     gs.push(paint(spikeGeoDown(x,top,-4.4,len,r,8),"#94a8c0","#26303f",top-len,top))}
   gs.forEach(q=>farTag(q,.08,.5,11));
   addL(new T.Mesh(merge(gs,FK),farC),.12);}
  /* 5) 발판·바닥 바로 뒤 장식: 바위 덩이·작은 석순·작은 수정·돌부스러기 (이끼·버섯 없음) */
  const rocks=[],stals=[],crs=[],chips=[];
  for(let x=1;x<W;x+=1.7+R()*1.9){let top=-1;for(let y=12;y>=0;y--)if(L.t[y*W+x]===A.TS){top=y+1;break}
    if(top<0)continue;const z=-1.5-R()*1.8,k=R();
    if(k<.40)rocks.push({x:x+R(),y:top-.14,z:z,s:.8+R()*1.0,w:.8+R()*.5,h:.8+R()*.7,a:R()*6.3,k:.78+R()*.36});
    else if(k<.72)stals.push({x:x+R(),y:top-.06,z:z-.1,s:.55+R()*.9,a:R()*6.3,k:.85+R()*.3});
    else if(k<.80)crs.push({x:x+R(),y:top+.02,z:z-.1,s:.28+R()*.3,a:R()*6.3,k:1})}
  for(let x=0;x<W;x++)for(let y=0;y<12;y++)if(L.t[y*W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*W+x]===A.TS)){
    const nc=low?1:2;for(let k=0;k<nc;k++)chips.push({x:x+R(),y:y+1.055,z:-.46-R()*.12,s:.07+R()*.1,a:R()*6.3,w:1+R()*.6,k:.8+R()*.4});
    if(R()<.04)crs.push({x:x+.15+R()*.7,y:y+1.02,z:-.55-R()*.08,s:.16+R()*.2,a:R()*6.3,k:1})}
  field(rockChunk(),S.stoneL,rocks,{r:1.2});
  field(miniStalag(),S.stoneL,stals,{r:1.0});
  field(miniCrystal(),S.glowM,crs,{r:.8,recv:false});
  field(chipGeo(),S.stoneL,chips,{r:.6});
  S.crys=crs;
  /* 떠다니는 돌먼지 (숲 포자 아님): 아주 느리고 흐릿한 회색·베이지 먼지만 */
  {const n=low?35:80,pos=new Float32Array(n*3),col=new Float32Array(n*3),vel=new Float32Array(n*2),c=new T.Color,rr=rand(881),PC=["#b9c2cf","#a3aec0","#cbbfa8","#8e9aad"];
   for(let i=0;i<n;i++){pos[i*3]=rr()*W;pos[i*3+1]=.8+rr()*8.2;pos[i*3+2]=-1.0-rr()*5.5;vel[i*2]=(rr()-.5)*.006;vel[i*2+1]=-.001-rr()*.003;c.copy(lin(PC[(rr()*4)|0]));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
   const g2=new T.BufferGeometry;g2.setAttribute("position",new T.BufferAttribute(pos,3));g2.setAttribute("color",new T.BufferAttribute(col,3));
   const m2=new T.PointsMaterial({map:haloTex(),size:.13,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.34,depthWrite:false,blending:T.NormalBlending,fog:false});
   const pts=new T.Points(g2,m2);pts.name="skylook";pts.frustumCulled=false;pts.userData={vel:vel,top:9.2,bot:.8,left:-8,right:W+8};S.dust=pts;S.group.add(pts)}
}

function afterCave(def){
  const W3=A.W3,L=A.L,M=A.M,R=rand(77),V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const wallC=slateMat({a:V("#5f6978"),b:V("#3f4754"),c:V("#7c7566"),gap:V("#0a0d12"),w:.78,h:.56});
  const brickC=slateMat({a:V("#586372"),b:V("#3a424e"),c:V("#736d5f"),gap:V("#0a0d12"),w:.5,h:.3333});
  const chimC=slateMat({a:V("#515b69"),b:V("#343c48"),c:V("#6b6659"),gap:V("#0a0d12"),w:.58,h:.42});
  const old=W3.brickMat,slab=new T.BoxGeometry(1,1,1.2);
  W3.group.traverse(o=>{if(o.name==="skylook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=slab;o.material=wallC}return}
    if(o.material===M.chim)o.material=chimC});
  for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brickC;W3.brickMat=brickC;
  /* 발판 윗면 턱: 이끼 대신 깎아 놓은 슬레이트 판석 테두리 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<12;y++){const v=L.t[y*L.W+x];if(v!==A.TS&&v!==2)continue;const up=y+1<L.H?L.t[(y+1)*L.W+x]:0;if(up===A.TS||up===2)continue;
    caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.92+R()*.14,tx:x,ty:y,tv:v})}
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(slabCapGeo(i),S.capM,l,{r:1.5}).forEach(m=>S.capChunks.push(m))});
  /* 불빛: 게임의 벽 등불은 따뜻하게 더 밝게, 따뜻한 횃불을 중간 높이에 더 놓고, 수정 자리는 찬 점광으로 */
  W3.lightSpots.forEach(s=>{if(s.col===16748608)s.i=3.6});
  const floorTop=x=>{const xi=Math.floor(x);for(let y=12;y>=0;y--)if(L.t[y*L.W+xi]===A.TS)return y+1;return 2};
  const body=[],flame=[],hl=[],embers=[];
  TORCH_X.forEach((tx,i)=>{const ty=floorTop(tx)+2.35+(i%2)*.35,tz=-1.55;
    hl.push([...sconceGeo(body,flame,tx,ty,tz,R),"#ffb04a"]);
    W3.lightSpots.push({x:tx,y:ty+.3,z:-.6,col:16751166,i:4.4});
    for(let k=0;k<3;k++)embers.push([tx+(R()-.5)*.22,ty+.18,tz+.02,(R()-.5)*.3]);
  });
  /* 게임 벽 등불(높은 곳)에도 불티와 빛망울을 보태고 */
  (L.wtorches||[]).forEach(t=>{hl.push([t.x,t.y+.72,-1.35,"#ffbf5c"]);for(let k=0;k<2;k++)embers.push([t.x+(R()-.5)*.2,t.y+.78,-1.3,(R()-.5)*.3])});
  const bm=new T.Mesh(merge(body),S.stoneL);bm.name="skylook";bm.frustumCulled=false;S.group.add(bm);
  const fm=new T.Mesh(merge(flame),S.glowM);fm.name="skylook";fm.frustumCulled=false;S.group.add(fm);
  const hp=haloPoints(hl,2.7,.46);if(hp){hp.renderOrder=1;S.group.add(hp);S.haloM.push(hp.material)}
  /* 수정 점광: 발판 위 작은 수정 자리 중 띄엄띄엄 */
  {let last=-99,k=0;const cs=(S.crys||[]).slice().sort((a,b)=>a.x-b.x);cs.forEach(c=>{if(c.x-last<17)return;last=c.x;
     W3.lightSpots.push({x:c.x,y:c.y+.35,z:-.5,col:(k++%2)?10124543:7325951,i:1.15})})}
  /* 횃불 불티 (따뜻한 주황 점) */
  {const n=embers.length,pos=new Float32Array(n*3),col=new Float32Array(n*3),c=lin("#ffb055");
   const ex=new Float32Array(n),ey=new Float32Array(n),ez=new Float32Array(n),sd=new Float32Array(n),sp=new Float32Array(n),rs=new Float32Array(n);
   embers.forEach((e,i)=>{ex[i]=e[0];ey[i]=e[1];ez[i]=e[2];sd[i]=R();sp[i]=.24+R()*.24;rs[i]=.55+R()*.5;
     pos[i*3]=e[0];pos[i*3+1]=e[1];pos[i*3+2]=e[2];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
   const g2=new T.BufferGeometry;g2.setAttribute("position",new T.BufferAttribute(pos,3));g2.setAttribute("color",new T.BufferAttribute(col,3));
   const m2=new T.PointsMaterial({map:haloTex(),size:.105,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,fog:false});
   const pts=new T.Points(g2,m2);pts.name="skylook";pts.frustumCulled=false;S.group.add(pts);
   S.embers={pts:pts,n:n,x:ex,y:ey,z:ez,seed:sd,spd:sp,rise:rs}}
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#05080e");A.scene.fog.color.copy(lin("#0b1119"));
  light();
}

function caveTick(cam,cx){
  const S0=S;if(!S0)return;
  A.scene.fog.near=cam.d+1.0;A.scene.fog.far=cam.d+34;
  const t=S0.t;
  for(let i=0;i<S0.haloM.length;i++)S0.haloM[i].opacity=(i===S0.haloM.length-1?.40:.30)+.06*Math.sin(t*(2.1+i*.7)+i*1.7);
  const E=S0.embers;
  if(E){const p=E.pts.geometry.attributes.position.array;
    for(let i=0;i<E.n;i++){const ph=(t*E.spd[i]+E.seed[i])%1;
      p[i*3]=E.x[i]+Math.sin(t*1.7+E.seed[i]*17.0)*(.03+.07*ph);p[i*3+1]=E.y[i]+ph*E.rise[i];p[i*3+2]=E.z[i]}
    E.pts.geometry.attributes.position.needsUpdate=true}
  const D=S0.dust;
  if(D){const a=D.geometry.attributes.position.array,vel=D.userData.vel,n=a.length/3;
    for(let i=0;i<n;i++){a[i*3]+=vel[i*2];a[i*3+1]+=vel[i*2+1];
      if(a[i*3+1]<D.userData.bot)a[i*3+1]=D.userData.top;
      if(a[i*3]<D.userData.left)a[i*3]=D.userData.right;else if(a[i*3]>D.userData.right)a[i*3]=D.userData.left}
    D.geometry.attributes.position.needsUpdate=true}
}
/* ================= 1-3 (성벽 위 공중 발판): 별자국 '성벽과 구름' 그림체 =================
   1-1 과 같은 규칙: 보이는 모양만 바꾼다. 타일·적·동전·부딪히는 크기·카메라는 그대로.
   성벽에 어울리는 것만 쓴다: 크림빛 석재, 총안(흉벽), 깃발, 화살 구멍, 맑은 하늘·구름 바다·원경 성채, 따뜻한 햇빛 */
const SUNW=[-12,5.6,5];
const GRADE_W={tint:[1.04,1,.94],sat:1.14,con:1.05,vig:.2,bl:.44,th:.94,lift:[0,.004,.008]};
/* 성벽 위 턱: 잔디 대신 곧게 깎은 크림빛 석재 단. 윗면 높이는 지금 덮개와 같다 */
function capWallGeo(v){const NX=12,pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin("#ecdab6"),lip=lin("#fff2d6"),low=lin("#bfa987"),sh=lin("#9a8568"),back=lin("#d6c096");
  const prof=[[-.66,-.06,0,0,-1,back],[-.66,.055,0,.5,-.8,back],[-.30,.058,0,1,0,top],[.30,.058,0,1,0,top],[.59,.054,0,.95,.3,lip],[.655,.02,0,.7,.7,lip],[.675,-.02,0,.2,1,lip],[.675,-.085,0,0,1,low],[.64,-.10,0,-.6,.7,sh]];
  for(let i=0;i<=NX;i++){const x=i/NX;prof.forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}
/* 총안(성가퀴 돌): 발판 가장자리 뒤로 솟은 깎은 돌 블록 */
function merlonGeo(){const a=paint(new T.BoxGeometry(.5,.42,.28).translate(0,.21,0),"#d9c49c","#f6ead0",0,.42),b=paint(new T.BoxGeometry(.58,.11,.36).translate(0,.475,0),"#f1e2c0","#fffaf0",.42,.53);return merge([a,b])}
/* 화살 구멍: 성벽 앞면에 낸 좁고 긴 어두운 틈 + 뾰족한 윗머리 */
function slitGeo(){const gs=[paint(new T.BoxGeometry(.15,.5,.045).translate(0,.25,0),"#241c2e","#3a2e44",0,.5)];const t=new T.ConeGeometry(.106,.22,4);t.rotateY(Math.PI/4);t.translate(0,.61,0);gs.push(paint(t,"#241c2e","#3a2e44",.5,.72));return merge(gs)}
/* 깃발: 나무 기둥 꼭대기에 깃발과 금빛 별. 깃발의 바람결은 모양으로 구운다 */
function bannerGeo(){const gs=[paint(new T.CylinderGeometry(.035,.045,1.95,6,1,true).translate(0,.975,0),"#7a5638","#b98a58",0,1.95),paint(ball(.085,0,1.97,0,0,1),"#ffd766","#fff0a8",1.85,2.1)];
  const nx=6,ny=2,Wf=1.02,Hf=.58,y0=1.3,pos=[],col=[],idx=[],c=new T.Color,a=lin("#e0513c"),b=lin("#ff9e6e");
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;pos.push(.05+u*Wf*(u>.78?1-(u-.78)*.9*v:1),y0+v*Hf-Math.max(0,u-.55)*.10,.04+Math.sin(u*5.4+1.0)*.11*u+.28*u);c.copy(a).lerp(b,clamp(v*.75+u*.25,0,1));col.push(c.r,c.g,c.b)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=j*(nx+1)+i,q=p+nx+1;idx.push(p,p+1,q,q,p+1,q+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();gs.push(g);
  const s1=new T.OctahedronGeometry(.125,0);s1.scale(1,.42,.2);s1.translate(.52,y0+.31,.2);gs.push(paint(s1,"#fff3c8","#ffffff",0,1));
  const s2=new T.OctahedronGeometry(.125,0);s2.scale(.42,1,.2);s2.translate(.52,y0+.31,.2);gs.push(paint(s2,"#fff3c8","#ffffff",0,1));
  return merge(gs,["position","normal","color"])}

function worldWall(def){const W3=A.W3,L=A.L,W=L.W,low=A.GQ&&A.GQ.level==="low",R=rand(3103);
  S={group:W3.group,layers:[],t:0,hero:null,mode:"wall"};
  W3.far.visible=false;
  const add=(m,follow,y)=>{m.name="skylook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f:follow,y:y||0,x:m.position.x});return m};
  /* 0) 하늘: 1-1 과 같은 맑은 하늘. 왼쪽 아래 낮은 해가 따뜻하게 비친다 */
  const sky=new T.Mesh(new T.SphereGeometry(118,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:lin(PAL.skyTop)},b:{value:lin(PAL.skyMid)},c:{value:lin(PAL.skyLow)},g:{value:lin(PAL.glow)},s:{value:new T.Vector3(-.50,.17,-.85).normalize()}},
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 g;uniform vec3 s;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 k=mix(c,b,smoothstep(0.02,0.20,y));k=mix(k,a,smoothstep(0.16,0.52,y));float q=max(dot(d,s),0.0);
k=mix(k,c,pow(q,6.0)*0.55);k+=g*(pow(q,60.0)*0.20+smoothstep(0.99905,0.99935,q)*0.8);gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));sky.renderOrder=-50;add(sky,1);S.sky=sky;
  const far=farMat();
  /* 눈 덮인 먼 봉우리 */
  const peaks=[];for(let i=0;i<10;i++){const x=-92+i*23+R()*8,h=19+R()*15,r=15+R()*8,z=-96+R()*8,seg=22,ring=9,pos=[],col=[],ix=[],lo=lin("#6f93c8"),mid=lin("#8aabdc"),sn=lin("#ffffff"),c=new T.Color;
    for(let j=0;j<=ring;j++)for(let k=0;k<seg;k++){const a=k/seg*6.2832,t=j/ring,y=t*.97,w=.9+.1*Math.sin(a*3+i*2.1)+.05*Math.sin(a*5+i),rr=Math.max(0,(1-y)*(.94-.1*Math.sin(t*Math.PI)))*w*(j===ring?0:1);
      pos.push(x+Math.cos(a)*rr*r,(j===ring?.975:y)*h-1,z+Math.sin(a)*rr*r);const ln=.60+.07*Math.sin(a*7+i*1.7)+.04*Math.sin(a*13+i);c.copy(lo).lerp(mid,Math.min(1,t*1.6)).lerp(sn,clamp((t-ln)/.05,0,1));col.push(c.r,c.g,c.b)}
    for(let j=0;j<ring;j++)for(let k=0;k<seg;k++){const n=(k+1)%seg,b=j*seg;ix.push(b+k,b+seg+k,b+seg+n,b+k,b+seg+n,b+n)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();peaks.push(farTag(g.toNonIndexed(),.24,.95,h*.62))}
  add(new T.Mesh(merge(peaks,FK),far),.93);
  /* 계곡과 겹겹의 언덕: 성벽은 구름 위 높은 곳이라 멀리 봉우리와 초록 계곡이 내려다보인다 */
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,24,9,0,6.2832,0,1.58);g.scale(w,h,w*.6);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const crown=(x,y,z,s,lo,hi,hz)=>farTag(paint(ball(s,x,y+s*.7,z,1,1.1),lo,hi,y,y+s*1.8),hz,.15,3);
  const row=(z,span,n,w,h,lo,hi,hz,mist,trees,tl,th)=>{const o=[];for(let i=0;i<n;i++){const x=-span+2*span*i/(n-1)+R()*5,k=.75+R()*.5,hh=h*k,ww=w*k;o.push(dome(x,-1,z,ww,hh,lo,hi,hz,mist,h*.95));for(let t=0;t<trees;t++){const u=(R()-.5)*1.5,yy=hh*Math.sqrt(Math.max(0,1-u*u))-1.3;o.push(crown(x+u*ww,yy,z+ww*.12,.7+R()*.75,tl,th,hz*.9))}}return o};
  add(new T.Mesh(merge(row(-78,84,9,19,13,"#7fa6cf","#a9c8e6",.26,.95,0),FK),far),.86);
  add(new T.Mesh(merge(row(-62,72,10,14,9.4,"#6fae92","#a2d3a6",.22,.92,low?2:5,"#5f9d80","#93c597"),FK),far),.76);
  add(new T.Mesh(merge(row(-50,110,16,12,7,"#69ab58","#a6d272",.20,.82,low?2:4,"#4f9550","#98cc6c"),FK),far),.62);
  /* 원경 성채: 구름 바다 사이로 솟은 큰 성. 1-1 성과 같은 모양에 산호빛 지붕 */
  const cs=[],stone=["#e9cfa6","#fff0d2"],roof=["#d8604f","#ff9a7c"],tw=(x,w,h)=>{cs.push(farTag(paint(new T.CylinderGeometry(w,w*1.08,h,12,1,true).translate(x,h/2,0),stone[0],stone[1],0,h),.16,0,1),farTag(paint(new T.CylinderGeometry(w*1.22,w*1.1,w*.55,12).translate(x,h,0),stone[0],stone[1],h-w,h+w*.4),.16,0,1),farTag(paint(new T.ConeGeometry(w*1.42,w*3,12).translate(x,h+w*1.72,0),roof[0],roof[1],h,h+w*3),.14,0,1));
    [.45,.72].forEach(k=>cs.push(farTag(paint(ball(w*.26,x-w*.35,h*k,w*.86,1,1.5),"#5d6fa8","#5d6fa8",0,1),.12,0,1)))};
  tw(-4.6,1,6.4);tw(4.4,1.1,7);tw(-1.9,1.25,9.4);tw(1.7,1.05,11.6);
  cs.push(farTag(paint(new T.BoxGeometry(10.4,4.2,1.8).translate(0,2.1,0),stone[0],stone[1],0,4.2),.16,0,1));for(let i=0;i<9;i++)cs.push(farTag(paint(new T.BoxGeometry(.6,.7,1.9).translate(-4.6+i*1.15,4.5,0),stone[1],stone[1],0,1),.16,0,1));
  cs.push(farTag(paint(ball(1,0,1,.75,1,1.5),"#7a5a4a","#7a5a4a",0,1),.1,0,1));
  const castle=new T.Mesh(merge(cs,FK),far);castle.position.set(26,6.6,-56);castle.scale.setScalar(1.3);add(castle,.88);
  /* 먼 구름 바닥: 지평선까지 낮게 깔린 구름 층 */
  {const ps=[];const n=low?6:9;for(let i=0;i<n;i++){const x=-30+i*(W+60)/(n-1)+R()*6,z=-42-R()*9,w=9+R()*7,h=1.3+R()*1.3;
     const g=new T.SphereGeometry(1,16,7,0,6.2832,0,1.5);g.scale(w,h,w*.35);g.translate(x,-0.8+R()*.6,z);g.computeVertexNormals();ps.push(farTag(paint(g,"#fff3e0","#ffffff",-2,3),.14,.82,4.5))}
   add(new T.Mesh(merge(ps,FK),far),.52)}
  /* 구름 바다: 성벽 아래로 펼쳐진 뭉게구름. 발판 사이로 이 구름이 보인다 */
  {const ps=[];const n=low?28:48;for(let i=0;i<n;i++){const x=-24+R()*(W+48),z=-10-R()*32,y=-1.05+R()*1.0,s=1.15+R()*1.45;
    [[-2.0,-.04,.66],[-1.1,.2,.9],[-.2,.34,1.02],[.7,.32,1.0],[1.55,.14,.82],[2.3,-.04,.58]].forEach(q=>ps.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.4,1,.6),"#fff6e6","#ffffff",0,1),.10,.72,5.5)))}
    add(new T.Mesh(merge(ps,FK),far),.62)}
  /* 뭉게구름: 높은 하늘과 망루 뒤 낮은 구름 */
  const puffs=[];for(let i=0;i<10;i++){const x=-84+i*18+R()*8,y=i%3?25+R()*7:35+R()*8,s=2.7+R()*2.1,z=-90+R()*12;[[-1.9,-.1,.72],[-.85,.28,1.05],[.35,.52,1.3],[1.5,.12,.95],[2.4,-.12,.6]].forEach(q=>puffs.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.5,2,.8),"#ffffff","#ffffff",0,1),.08,0,1)))}
  S.cloud=add(new T.Mesh(merge(puffs,FK),far),.94);
  {const ps=[];const n=low?8:14;for(let i=0;i<n;i++){const x=-30+i*(W+60)/(n-1)+R()*6,y=8.5+R()*5.5,z=-60-R()*12,s=1.4+R()*1.5;
     [[-1.5,0,.7],[-.6,.3,.95],[.4,.45,1.1],[1.4,.2,.85],[2.2,-.05,.6]].forEach(q=>ps.push(farTag(paint(ball(q[2]*s,x+q[0]*s,y+q[1]*s,z+(R()-.5)*s*.4,1,.72),"#fff8ee","#ffffff",0,1),.16,0,1)))}
     add(new T.Mesh(merge(ps,FK),far),.82)}
  /* 성벽 망루: 발판 뒤로 늘어선 크림빛 둥근 탑. 산호빛 지붕과 깃발, 화살 구멍 */
  {const gs=[],txs=[[8,9.4],[40,11.2],[74,8.8],[108,12],[142,9.6],[174,10.4]];
   txs.forEach(([x,hb],ti)=>{const by=-5,z=-10.5,w=.95,top=by+hb;
     gs.push(farTag(paint(new T.CylinderGeometry(w*1.18,w*1.36,1.7,14,1).translate(x,by+.85,z),"#c9a878","#e8cfa2",by,by+1.7),.14,.08,top+4));
     gs.push(farTag(paint(new T.CylinderGeometry(w*1.0,w*1.12,hb,14,1).translate(x,by+1.7+hb/2,z),"#e2c698","#f8ecd2",by+1.7,top),.14,.08,top+4));
     gs.push(farTag(paint(new T.CylinderGeometry(w*1.26,w*1.08,.8,14,1).translate(x,top+.4,z),"#ecd6ae","#fff3da",top,top+.8),.13,.08,top+4));
     for(let k=0;k<8;k++){const a=k/8*6.2832+ti*.4,bx=x+Math.cos(a)*w*1.16,bz=z+Math.sin(a)*w*1.16;const m=new T.BoxGeometry(.42,.46,.34);m.rotateY(-a);m.translate(bx,top+1.02,bz);gs.push(farTag(paint(m,"#ecd6ae","#fff6e4",top+.8,top+1.3),.13,.08,top+4))}
     gs.push(farTag(paint(new T.ConeGeometry(w*1.5,2.9,14).translate(x,top+1.25+1.45,z),"#c9523f","#ff9a7c",top+1.2,top+4.2),.12,.06,top+4));
     gs.push(farTag(paint(new T.CylinderGeometry(.05,.05,1.9,6).translate(x,top+4.1+.95,z),"#7a5638","#b98a58",top+4.1,top+6),.12,.06,top+6));
     const fl=new T.PlaneGeometry(1.05,.46,4,1);fl.translate(x+.56,top+5.62,z+.02);const ap=fl.attributes.position;for(let i=0;i<ap.count;i++)ap.setZ(i,Math.sin(ap.getX(i)*4.2)*.09);fl.computeVertexNormals();gs.push(farTag(paint(fl,"#d9503c","#ff9a6c",0,1),.12,.04,top+6));
     [-1,1].forEach(s=>{const win=new T.BoxGeometry(.16,.56,.05);win.translate(x+s*w*.34,by+3.2+(s>0?1.9:0),z+w*1.05);gs.push(farTag(paint(win,"#3d4a76","#5d6fa8",0,1),.1,0,top+4))})});
   add(new T.Mesh(merge(gs,FK),far),.7)}
  /* 비스듬한 햇살: 1-1 과 같은 따뜻한 빛줄기 */
  const rp=[],rc=[],ri=[];for(let i=0;i<26;i++){const x=i*8.5-8+R()*5,z=-2.2-R()*6,w=.8+R()*1.6,b=rp.length/3,h=11,dx=h*1.25;rp.push(x,13,z,x+w,13,z,x+dx+w*1.7,13-h,z,x+dx,13-h,z);rc.push(.5+R()*.5,0,0,1,0,0,0,1,0,0,1,0);ri.push(b,b+3,b+1,b+1,b+3,b+2)}
  const rg=new T.BufferGeometry;rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));const uv=[];for(let i=0;i<26;i++)uv.push(0,1,1,1,1,0,0,0);rg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));rg.setIndex(ri);
  const ray=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin("#ffe2a6")}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"uniform vec3 c;varying vec2 vU;void main(){float e=sin(vU.x*3.1416);gl_FragColor=vec4(c*e*e*smoothstep(0.0,0.7,vU.y)*0.15,1.0);}"}));ray.name="skylook light";ray.frustumCulled=false;W3.group.add(ray)}

function afterWall(def){const W3=A.W3,L=A.L,M=A.M,R=rand(77),V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const wallW=stoneMat({a:V("#ead2a8"),b:V("#dcb88c"),c:V("#c8aea6"),gap:V("#7d5a44"),w:.72,h:.46});
  const brickW=stoneMat({a:V("#e8805c"),b:V("#d9694f"),c:V("#f09a6c"),gap:V("#7a3a34"),w:.5,h:.3333});
  const towerW=stoneMat({a:V("#e6cfa4"),b:V("#d9b98c"),c:V("#bfa9ac"),gap:V("#86654f"),w:.5,h:.36});
  const old=W3.brickMat;
  /* 바닥·담: 성벽의 크림빛 석재로. 잔디 덮개·풀·이끼·총안 블록은 숨기고 새로 깐다 */
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook")return;
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wallW;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brickW;W3.brickMat=brickW;
  /* 끝 성탑도 크림빛 돌 + 산호빛 지붕으로 */
  const mossy=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(m.map===mossy&&!o.isInstancedMesh){o.material=towerW}else if(o.geometry.type==="ConeGeometry"&&m.color.getHex()===lin(2894396).getHex()){m.color.copy(lin("#e8705a"))}});
  const S0=S,caps=[[],[],[]],mer=[],slits=[],banners=[];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.95+R()*.1});
  S0.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>field(capWallGeo(i),S0.capM,l,{r:1.5}));
  /* 총안(성가퀴): 두 칸마다 놓여 발판 뒤 가장자리를 성벽처럼 만든다 */
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x])&&x%2===0)mer.push({x:x+.5,y:y+1.0,z:-.5,s:1,k:.94+R()*.08});
  S0.leafM=new T.MeshLambertMaterial({vertexColors:true});
  if(mer.length)field(merlonGeo(),S0.leafM,mer,{r:1.2});
  /* 성벽 앞면 화살 구멍: 세 칸 이상 높은 벽마다 듬성듬성 */
  for(let x=3;x<L.W-1;x+=7){let top=-1,depth=0;for(let y=L.H-1;y>=0;y--){if(L.t[y*L.W+x]===A.TS){if(top<0)top=y;depth++;}else if(top>=0)break}
    if(top>=0&&depth>=3)slits.push({x:x+.5,y:top+1-1.02,z:.615,s:1,k:1})}
  if(slits.length)field(slitGeo(),S0.leafM,slits,{r:1,recv:false});
  /* 깃발: 발판 뒤 가장자리에 꽂힌 기둥과 산호빛 깃발 */
  [5,38,65,84,112,126,151,169].forEach(bx=>{let top=-1;for(let y=L.H-1;y>=0;y--)if(L.t[y*L.W+bx]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+bx]===A.TS)){top=y+1;break}
    if(top>0)banners.push({x:bx+.5,y:top,z:-.55,s:1,k:.96+R()*.08})});
  if(banners.length){S0.flagM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});field(bannerGeo(),S0.flagM,banners,{r:2,recv:false})}
  W3.lightSpots.forEach(s=>s.i*=.5);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.haze);A.scene.fog.color.copy(lin("#f3d9b4"));light()}

/* ================= 1-4 (성 안 보스전): 별자국 '촛불 켜진 성 홀' 그림체 =================
   기본으로 켜진다. ?look=off (?look=0 · ?look=classic 도 같음)면 기존 1-4 그대로(100% 동일).
   1-3 의 크림빛 석재·산호빛 벽돌 톤을 실내 성 홀로 발전시킨다:
   고딕 기둥·뾰족 아치, 스테인드글라스 창문과 빛줄기, 촛불·샹들리에, 붉은 융단,
   천장 나무 보, 용 보스전 무대(장미창·큰 아치·쌍둥이 기둥).
   실외 요소(하늘·구름·망루·야외 언덕)와 동굴 요소(버섯·이끼·수정)는 넣지 않는다.
   깨지거나 부서지는 BR/Q 타일에는 덮개·장식을 붙이지 않는다. 깨지지 않는 바닥 타일(S) 윗면에만 둔다. */
const SUNG=[-7,11,8];
const GRADE_G={tint:[1.04,1,.93],sat:1.12,con:1.06,vig:.26,bl:.42,th:.93,lift:[.002,0,0]};
/* 8각 고딕 기둥 한 채(높이 1 기준, y=0~1). 세로로 늘려 높이를 맞춘다 */
function gpilGeo(){const gs=[];
  gs.push(paint(new T.CylinderGeometry(.60,.70,.08,8).translate(0,.04,0),"#5c4128","#8a6744",0,.08));
  gs.push(paint(new T.CylinderGeometry(.45,.55,.07,8).translate(0,.115,0),"#664a2e","#9a7650",.08,.15));
  gs.push(paint(new T.CylinderGeometry(.30,.34,.63,8,1,true).translate(0,.465,0),"#5a3f27","#a58158",.15,.78));
  gs.push(paint(new T.CylinderGeometry(.43,.30,.06,8).translate(0,.81,0),"#6a4d30","#b08a60",.78,.84));
  gs.push(paint(new T.CylinderGeometry(.60,.36,.13,8).translate(0,.905,0),"#725436","#b89268",.84,.97));
  gs.push(paint(new T.BoxGeometry(1.42,.06,1.42).translate(0,.97,0),"#7a5b3b","#c09a6e",.94,1));
  return merge(gs)}
/* 뾰족 아치: x -0.5~0.5, 아래 0·꼭대기 1 (두 원호가 꼭대기에서 만나는 고딕 아치) */
function garchGeo(){const N=18,th=.12,dz=.06,pos=[],col=[],idx=[],c0=lin("#5f432a"),c1=lin("#c09a6e"),c=new T.Color;
  const yv=x=>{const a=Math.abs(x)*2;return Math.sqrt(Math.max(0,1-(a-1)*(a-1)))/.8660254};
  const V=(x,y,z)=>{const t=Math.min(1,Math.max(0,y));c.copy(c0).lerp(c1,t);pos.push(x,y,z);col.push(c.r,c.g,c.b)};
  for(let i=0;i<=N;i++){const x=i/N-.5,y=yv(x);V(x,y,dz);V(x,y+th,dz);V(x,y,-dz)}
  for(let i=0;i<N;i++){const a=i*3,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);idx.push(a,a+2,b,a+2,b+2,b)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
/* 꼭지 아치 창 모양(아래는 곧은 창, 위는 뾰족한 아치) */
function lancetPath(C,w,h,tip){const x=w/2,ys=h*tip;C.moveTo(-x,0);C.lineTo(x,0);C.lineTo(x,ys);C.quadraticCurveTo(x,h*.84,0,h);C.quadraticCurveTo(-x,h*.84,-x,ys);C.closePath();return C}
function lancetGeo(w,h,tip){const g=new T.ShapeGeometry(lancetPath(new T.Shape(),w,h,tip),10),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,p.getY(i)/h);return g}
function lancetFrameGeo(w,h,tip,b){const s=lancetPath(new T.Shape(),w+2*b,h+b,tip),hp=new T.Path();lancetPath(hp,w,h,tip);s.holes.push(hp);const g=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false,curveSegments:6});return paint(g,"#5f432a","#b89268",0,h+b)}
/* 작은 캔버스: 스테인드글라스(금홍·청보라 두 벌), 장미창, 붉은 융단, 빛줄기 */
function glassTex(v){return tex("lk-glass"+v,128,256,(g,w,h)=>{
  g.fillStyle="#2a1218";g.fillRect(0,0,w,h);
  const pal=v===0?["#a82228","#c44824","#d89024","#e8c056","#7a1834","#b83048"]:["#223494","#305cc0","#4e2888","#7844c0","#246e94","#364cb4"];
  const cw=16,chh=20;for(let j=0;j<h/chh;j++)for(let i=0;i<w/cw;i++){g.fillStyle=pal[(i+j*2+v)%pal.length];g.globalAlpha=.7+.3*Math.abs(Math.sin(i*1.7+j*2.3+v));g.fillRect(i*cw-1,j*chh-1,cw+2,chh+2)}
  g.globalAlpha=1;
  const rg=g.createRadialGradient(w/2,h*.28,4,w/2,h*.34,w*.9);rg.addColorStop(0,"rgba(255,244,210,.55)");rg.addColorStop(.55,"rgba(255,228,176,.16)");rg.addColorStop(1,"rgba(16,6,16,.5)");g.fillStyle=rg;g.fillRect(0,0,w,h);
  g.strokeStyle="#22161a";g.lineWidth=5;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();
  g.lineWidth=4;for(const y of [h*.34,h*.56,h*.74]){g.beginPath();g.moveTo(8,y);g.lineTo(w-8,y);g.stroke()}
  g.lineWidth=6;g.beginPath();g.arc(w/2,h*.26,w*.27,0,6.2832);g.stroke();
  g.fillStyle="#ffe28a";g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%2?w*.055:w*.19;g.lineTo(w/2+Math.cos(a)*r,h*.26+Math.sin(a)*r)}g.closePath();g.fill();
  g.strokeStyle="#291a16";g.lineWidth=10;g.strokeRect(3,3,w-6,h-6);
})}
function roseTex(){return tex("lk-rose",256,256,(g,w,h)=>{
  const cx=w/2,cy=h/2,R=w/2;g.fillStyle="#2a1218";g.fillRect(0,0,w,h);
  const pal=["#a82228","#c44824","#d89024","#e8c056","#7a1834","#223494","#4a84c4","#7844c0","#246e94"];
  for(let k=0;k<12;k++){const a0=k/12*6.2832,a1=(k+1)/12*6.2832;g.fillStyle=pal[k%pal.length];g.beginPath();g.moveTo(cx+Math.cos(a0)*R*.52,cy+Math.sin(a0)*R*.52);g.lineTo(cx+Math.cos(a0+.08)*R*.94,cy+Math.sin(a0+.08)*R*.94);g.arc(cx,cy,R*.94,a0+.08,a1-.08);g.lineTo(cx+Math.cos(a1)*R*.52,cy+Math.sin(a1)*R*.52);g.closePath();g.fill();g.strokeStyle="#22161a";g.lineWidth=4;g.stroke()}
  for(let k=0;k<8;k++){const a0=k/8*6.2832+.2,a1=(k+1)/8*6.2832+.2;g.fillStyle=pal[(k*2+3)%pal.length];g.beginPath();g.arc(cx,cy,R*.52,a0,a1);g.lineTo(cx+Math.cos((a0+a1)/2)*R*.2,cy+Math.sin((a0+a1)/2)*R*.2);g.closePath();g.fill();g.strokeStyle="#22161a";g.lineWidth=3;g.stroke()}
  const rg=g.createRadialGradient(cx,cy,2,cx,cy,R*.55);rg.addColorStop(0,"rgba(255,244,206,.9)");rg.addColorStop(.5,"rgba(255,222,144,.3)");rg.addColorStop(1,"rgba(255,222,144,0)");g.fillStyle=rg;g.beginPath();g.arc(cx,cy,R*.55,0,6.2832);g.fill();
  g.fillStyle="#f2dc92";g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%2?R*.08:R*.26;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath();g.fill();
  g.strokeStyle="#22161a";g.lineWidth=5;g.beginPath();g.arc(cx,cy,R*.97,0,6.2832);g.stroke();
})}
function carpetTex(){const t=tex("lk-carpet",64,64,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#4c0c14");gr.addColorStop(.2,"#76151f");gr.addColorStop(.5,"#8c1c26");gr.addColorStop(.8,"#76151f");gr.addColorStop(1,"#4c0c14");g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle="#c99a3a";g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3);g.fillRect(0,7,w,1.5);g.fillRect(0,h-8.5,w,1.5);
  g.strokeStyle="#e0b24e";g.lineWidth=2;g.beginPath();g.moveTo(w/2,18);g.lineTo(w*.86,32);g.lineTo(w/2,46);g.lineTo(w*.14,32);g.closePath();g.stroke();
  g.fillStyle="#f0c862";g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?2.5:6;g.lineTo(w/2+Math.cos(a)*r,32+Math.sin(a)*r)}g.closePath();g.fill();
});t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function shaftTex(){return tex("lk-shaft",64,128,(g,w,h)=>{
  g.fillStyle="#000";g.fillRect(0,0,w,h);
  const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,"rgba(255,255,255,.85)");v.addColorStop(.55,"rgba(255,255,255,.34)");v.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=v;g.fillRect(0,0,w,h);
  g.globalCompositeOperation="destination-out";const s=g.createLinearGradient(0,0,w,0);s.addColorStop(0,"rgba(0,0,0,1)");s.addColorStop(.3,"rgba(0,0,0,.15)");s.addColorStop(.7,"rgba(0,0,0,.15)");s.addColorStop(1,"rgba(0,0,0,1)");g.fillStyle=s;g.fillRect(0,0,w,h);
})}

function worldCastle(def){const W3=A.W3,L=A.L,W=L.W,low=A.GQ&&A.GQ.level==="low",R=rand(4104);
  S={group:W3.group,layers:[],t:0,hero:null,mode:"castle",haloM:[]};
  W3.far.visible=false;
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const TT=A.TS;
  /* 바닥 꼭대기·천장 아래 높이를 타일 배열에서 읽는다 (BR/Q 는 깨지는 블록이라 보지 않는다) */
  const floorTop=x=>{let y=0;while(y<L.H&&L.t[y*W+x]===TT)y++;return y};
  const ceilBotX=x=>{let y=L.H-1;while(y>=0&&L.t[y*W+x]===TT)y--;return y+1};
  const addM=m=>{m.name="skylook";W3.group.add(m);return m};
  /* 0) 성 홀 뒤벽: 1-3 성벽 톤의 크림빛 큰 석재 */
  const wallG=stoneMat({a:V("#836448"),b:V("#73563c"),c:V("#695044"),gap:V("#281810"),w:1.02,h:.54});
  const wall=new T.Mesh(new T.PlaneGeometry(W+56,15.2),wallG);wall.position.set(W/2,6.3,-1.86);addM(wall);
  const decor=[],flameL=[],haloC=[],haloW=[];
  /* 고정 장식을 22칸 덩어리로 합쳐 한 번에 그린다 */
  const chunk=(list,mat)=>{const by=new Map();list.forEach(([x,g])=>{const k=Math.floor(x/22);(by.get(k)||by.set(k,[]).get(k)).push(g)});
    by.forEach(gs=>{const m=new T.Mesh(merge(gs),mat);m.name="skylook";m.castShadow=false;m.receiveShadow=false;S.group.add(m)})};
  /* 1) 고딕 기둥 열 + 기둥 사이 큰 뾰족 아치 (화면 위쪽·보스전 줌에서 보인다) */
  const PX=[5.5,18.5,31.5,44.5,57.5,70.5,83.5,96.5,109.5,122.5,131.0,146.0,161.5];
  const PG=gpilGeo(),AG=garchGeo();
  PX.forEach(px=>{const grand=px===131.0||px===146.0,top=grand?9.9:Math.min(9.4,ceilBotX(Math.floor(px))-.7),H=top-2;
    const g=grand?PG.clone().scale(1.15,H,1.15):PG.clone().scale(1,H,1);g.translate(px,2,grand?-1.32:-1.15);decor.push([px,g])});
  for(let i=0;i<PX.length-1;i++){const xa=PX[i],xb=PX[i+1],span=xb-xa;
    const grand=xb===131.0||xa===131.0||xb===146.0||xa===146.0;
    const topA=Math.min(9.4,ceilBotX(Math.floor(xa))-.7),topB=Math.min(9.4,ceilBotX(Math.floor(xb))-.7);
    let cb=L.H;for(let x=Math.ceil(xa);x<=Math.floor(xb);x++)cb=Math.min(cb,ceilBotX(x));
    const spring=Math.min(topA,topB)-1.6,rise=Math.min(span*.44,cb-.38-spring);if(rise<1.5)continue;
    const g=AG.clone().scale(span,rise,1);g.translate((xa+xb)/2,spring,grand?-1.3:-1.28);decor.push([(xa+xb)/2,g])}
  /* 2) 창문 곁기둥과 그 위 작은 뾰족 아치: 창마다 고딕 창틀을 이룬다 */
  const WGW=1.35,WGH=3.3,WGT=.6,WGB=.17,WY0=2.85;
  const WX=[12,25,38,51.5,64,77,90,103,116,155.5];
  const glassA=[],glassB=[],shA=[],shB=[],frameG=lancetFrameGeo(WGW,WGH,WGT,WGB),gGA=lancetGeo(WGW,WGH,WGT),gGB=lancetGeo(WGW,WGH,WGT);
  WX.forEach((wx,i)=>{const y0=WY0;
    /* 높은 발판이 창을 가리는 자리(예: x103)는 건너뛴다 */
    let blocked=false;for(let x=Math.floor(wx-1.2);x<=Math.ceil(wx+1.2);x++)if(x>=0&&x<W&&floorTop(x)>2){blocked=true;break}if(blocked)return;
    const fr=frameG.clone();fr.translate(wx,y0,-1.86);decor.push([wx,fr]);
    const gg=(i%2?gGB:gGA).clone();gg.translate(wx,y0,-1.80);(i%2?glassB:glassA).push(gg);
    /* 양옆 얇은 기둥 + 머리 위 꼭지 아치 */
    [-1,1].forEach(s=>{const cp=PG.clone().scale(.34,3.35,.34);cp.translate(wx+s*1.02,2,-1.52);decor.push([wx,cp])});
    const ar=AG.clone().scale(2.15,1.08,1);ar.translate(wx,5.24,-1.5);decor.push([wx,ar]);
    const sh=new T.PlaneGeometry(1.35,4.9);sh.rotateZ(.32);sh.translate(wx+.76,3.68,-1.0);(i%2?shB:shA).push(sh);
    haloW.push([wx,y0+1.7,-1.6,i%2?"#aab6ff":"#ffdc98"]);
    W3.lightSpots.push({x:wx,y:y0+1.6,z:-.7,col:i%2?10141695:16764032,i:.28});
  });
  const addGlass=(list,v)=>{if(!list.length)return;const m=new T.Mesh(merge(list,["position","normal","uv"]),new T.MeshBasicMaterial({map:glassTex(v),toneMapped:false,fog:false}));addM(m)};
  addGlass(glassA,0);addGlass(glassB,1);
  const addShaft=(list,col)=>{if(!list.length)return null;const m=new T.Mesh(merge(list,["position","normal","uv"]),new T.MeshBasicMaterial({map:shaftTex(),color:col,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}));m.renderOrder=2;addM(m);return m};
  S.shafts=[addShaft(shA,lin("#ffd49a")),addShaft(shB,lin("#a8a4ff"))].filter(Boolean);
  /* 3) 용 보스전 무대: 장미창(보스전 줌에서 온전히 보인다)과 그 아래로 떨어지는 빛 */
  {const RR=1.7,RoseY=7.35,roseG=new T.CircleGeometry(RR,40),uv=roseG.attributes.uv,p=roseG.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+RR)/(2*RR),(p.getY(i)+RR)/(2*RR));
   const rose=new T.Mesh(roseG,new T.MeshBasicMaterial({map:roseTex(),toneMapped:false,fog:false}));rose.position.set(138.5,RoseY,-1.80);addM(rose);
   const rr=paint(new T.TorusGeometry(RR+.06,.18,8,40),"#5f432a","#c09a6e",-(RR+.2),(RR+.2));rr.translate(138.5,RoseY,-1.7);decor.push([138.5,rr]);
   haloW.push([138.5,RoseY,-1.6,"#ffe2ac"]);
   W3.lightSpots.push({x:138.5,y:RoseY-.3,z:-.5,col:16764032,i:.7});
   const sh=new T.PlaneGeometry(2.3,6.6);sh.rotateZ(.22);sh.translate(138.95,4.85,-1.02);const sm=addShaft([sh],lin("#ffcf9e"));if(sm)S.shafts.push(sm)}
  /* 4) 천장 나무 보: 낮아진 천장 구간은 그 아래로 붙는다 */
  for(let x=2.5;x<W;x+=6.5){const cb=ceilBotX(Math.floor(x));let g=paint(new T.BoxGeometry(.34,.42,2.7),"#3a2212","#6a4528",-.21,.21);g.translate(x,cb-.21,-.35);decor.push([x,g])}
  /* 5) 샹들리에: 철 고리와 촛불. 천장 보에 사슬로 매달아 화면 안(높이 6 근처)에 뜬다 */
  const CHX=[[6.5,5.95,.6,6],[41.5,5.95,.6,6],[54.5,5.95,.6,6],[67.5,5.95,.6,6],[74,5.95,.6,6],[87,5.95,.6,6],[100,5.95,.6,6],[113,5.95,.6,6],[152,5.95,.6,6],[132.5,7.15,.78,8],[145.5,7.15,.78,8]];
  CHX.forEach(([cx,cy,RR,n0])=>{const arena=cy>6.5,cb=ceilBotX(Math.floor(cx)),n=low?Math.max(4,n0-2):n0,dz=-.35,atY=cb-.42;
    const mk=g=>paint(g,"#1e1510","#5c4530",-9,9);
    let g=mk(new T.CylinderGeometry(.035,.035,atY-cy-.42,5,1,true));g.translate(cx,(atY+cy+.42)/2,dz);decor.push([cx,g]);
    g=mk(new T.TorusGeometry(RR,.055,6,22));g.rotateX(Math.PI/2);g.translate(cx,cy,dz);decor.push([cx,g]);
    g=mk(new T.TorusGeometry(RR*.58,.045,6,16));g.rotateX(Math.PI/2);g.translate(cx,cy+.42,dz);decor.push([cx,g]);
    for(let k=0;k<4;k++){g=mk(new T.BoxGeometry(RR*2,.04,.05));g.rotateY(k*Math.PI/2+.35);g.translate(cx,cy+.42,dz);decor.push([cx,g])}
    for(let k=0;k<n;k++){const a=k/n*6.2832,px=cx+Math.cos(a)*RR,pz=dz+Math.sin(a)*RR,py=cy+.1;
      g=paint(new T.CylinderGeometry(.04,.052,.22,6),"#d8c698","#f2e4ba",-9,9);g.translate(px,py+.11,pz);decor.push([cx,g]);
      g=paint(new T.ConeGeometry(.048,.13,6),"#ffd257","#fff5c8",-9,9);g.translate(px,py+.31,pz);flameL.push([cx,g]);
      haloC.push([px,py+.34,pz,"#ffbf60"])}
    W3.lightSpots.push({x:cx,y:cy+.45,z:.1,col:16764076,i:arena?1.3:1.0});
  });
  /* 6) 기둥 벽 촛대 + 보스전 무대 바닥 촛대 */
  [18.5,44.5,70.5,96.5,122.5,131.0,146.0].forEach(px=>{const grand=px===131.0||px===146.0,yy=grand?5.0:4.5,zz=grand?-1.0:-.84;
    let g=paint(new T.BoxGeometry(.16,.5,.14),"#1e1510","#4c3a2a",-9,9);g.translate(px,yy-.25,zz);decor.push([px,g]);
    g=paint(new T.BoxGeometry(.62,.07,.2),"#1e1510","#4c3a2a",-9,9);g.translate(px,yy,zz);decor.push([px,g]);
    [-.2,.2].forEach(dx=>{const c1=paint(new T.CylinderGeometry(.05,.06,.26,6),"#d8c698","#f2e4ba",-9,9);c1.translate(px+dx,yy+.17,zz);decor.push([px,c1]);
      const c2=paint(new T.ConeGeometry(.05,.14,6),"#ffd257","#fff5c8",-9,9);c2.translate(px+dx,yy+.4,zz);flameL.push([px,c2]);
      haloC.push([px+dx,yy+.42,zz,"#ffbf60"])});
    W3.lightSpots.push({x:px,y:yy+.4,z:zz+.5,col:16751166,i:.9});
  });
  [[133.2,-1.0],[143.8,-1.0]].forEach(([x,zz])=>{let g=paint(new T.CylinderGeometry(.06,.12,.22,7),"#1e1510","#4c3a2a",-9,9);g.translate(x,2.11,zz);decor.push([x,g]);
    g=paint(new T.CylinderGeometry(.035,.05,1.25,6),"#1e1510","#4c3a2a",-9,9);g.translate(x,2.75,zz);decor.push([x,g]);
    g=paint(new T.CylinderGeometry(.3,.06,.08,8),"#1e1510","#4c3a2a",-9,9);g.translate(x,3.38,zz);decor.push([x,g]);
    [-.22,0,.22].forEach((dx,i)=>{const dy=i===1?.1:0;const k1=paint(new T.CylinderGeometry(.05,.06,.26,6),"#d8c698","#f2e4ba",-9,9);k1.translate(x+dx,3.55+dy,zz);decor.push([x,k1]);
      const k2=paint(new T.ConeGeometry(.05,.14,6),"#ffd257","#fff5c8",-9,9);k2.translate(x+dx,3.79+dy,zz);flameL.push([x,k2]);
      haloC.push([x+dx,3.81+dy,zz,"#ffbf60"])});
    W3.lightSpots.push({x,y:3.9,z:zz+.4,col:16751166,i:1.0});
  });
  /* 7) 장식(석재·나무·철)과 촛불 불꽃 합치기 */
  chunk(decor,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  if(flameL.length){const fm=new T.Mesh(merge(flameL.map(a=>a[1])),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));fm.name="skylook";fm.frustumCulled=false;S.group.add(fm);S.flameM=fm.material}
  /* 8) 붉은 융단: 바닥 타일(S)이 이어진 구간의 윗면에만 깐다 (용암 구덩이는 건너뛴다) */
  {const runs=[];for(let x=0;x<W;){if(L.t[W+x]===TT&&floorTop(x)===2){let x0=x;while(x<W&&L.t[W+x]===TT&&floorTop(x)===2)x++;runs.push([x0,x])}else x++}
   const cp=[],cu=[],cv=[],CZ=.58,CY=2.025;
   runs.forEach(([a,b])=>{const x0=a+.1,x1=b-.1,k=cp.length/3;cp.push(x0,CY,-CZ,x1,CY,-CZ,x1,CY,CZ,x0,CY,CZ);const u0=x0/2.3,u1=x1/2.3;cu.push(u0,0,u1,0,u1,1,u0,1);cv.push(k,k+2,k+1,k,k+3,k+2)});
   if(cp.length){const cg=new T.BufferGeometry();cg.setAttribute("position",new T.Float32BufferAttribute(cp,3));cg.setAttribute("uv",new T.Float32BufferAttribute(cu,2));cg.setIndex(cv);cg.computeVertexNormals();
     const cm=new T.Mesh(cg,new T.MeshLambertMaterial({map:carpetTex(),side:T.DoubleSide}));cm.name="skylook";cm.receiveShadow=true;S.group.add(cm)}}
  /* 9) 빛망울(창문·촛불·벽등)과 빛줄기 속 먼지 */
  (L.wtorches||[]).forEach(t=>haloC.push([t.x,t.y+.72,-1.35,"#ffbf66"]));
  const hw=haloPoints(haloW,low?2.1:2.5,.22);if(hw){hw.renderOrder=1;S.group.add(hw);hw.material.userData.base=.22;S.haloM.push(hw.material)}
  const hc=haloPoints(haloC,.52,.55);if(hc){hc.renderOrder=1;S.group.add(hc);hc.material.userData.base=.55;S.haloM.push(hc.material)}
  {const dn=low?70:180,dp=new Float32Array(dn*3),dv=new Float32Array(dn*2);for(let i=0;i<dn;i++){dp[i*3]=R()*W;dp[i*3+1]=2.4+R()*6.5;dp[i*3+2]=-1.4+R()*2.0;dv[i*2]=(R()-.5)*.004;dv[i*2+1]=.002+R()*.004}
   const dgg=new T.BufferGeometry;dgg.setAttribute("position",new T.BufferAttribute(dp,3));
   const dust=new T.Points(dgg,new T.PointsMaterial({map:haloTex(),size:.085,sizeAttenuation:true,color:lin("#ffe0aa"),transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
   dust.name="skylook";dust.frustumCulled=false;S.group.add(dust);dust.userData={vel:dv,top:8.9,bot:2.3,left:0,right:W};S.dust=dust}
}

function afterCastle(def){
  const W3=A.W3,L=A.L,M=A.M,V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const floorG=stoneMat({a:V("#836446"),b:V("#6e5038"),c:V("#64493c"),gap:V("#281710"),w:.72,h:.46});
  const brickG=stoneMat({a:V("#9a4632"),b:V("#823828"),c:V("#aa563c"),gap:V("#361710"),w:.5,h:.3333});
  const chimG=stoneMat({a:V("#7c5c3e"),b:V("#684c32"),c:V("#8a6e54"),gap:V("#2a180f"),w:.55,h:.42});
  const towerG=stoneMat({a:V("#8f6d4e"),b:V("#7c5e42"),c:V("#6f5448"),gap:V("#3c2618"),w:.5,h:.36});
  const old=W3.brickMat,slab=new T.BoxGeometry(1,1,1.2);
  /* 바닥·천장 타일(S)은 크림빛 석재로. 깨지는 BR 타일은 산호빛 벽돌로, Q·발판·적·동전은 건드리지 않는다 */
  W3.group.traverse(o=>{if(o.name==="skylook")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=slab;o.material=floorG}else if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false;return}
    if(o.material===M.chim)o.material=chimG});
  for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brickG;W3.brickMat=brickG;
  /* 출구 돌기둥도 크림빛 석재로 (이끼는 위에서 인스턴스 상자째 숨긴다) */
  const mossy=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;if(m.map===mossy&&!o.isInstancedMesh)o.material=towerG});
  /* 벽등은 따뜻하게 더 밝게 */
  W3.lightSpots.forEach(s=>{if(s.col===16748608)s.i=1.5});
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#120b0e");A.scene.fog.color.copy(lin("#1e110e"));light()}

function castleTick(cam,cx){
  const S0=S;if(!S0)return;
  A.scene.fog.near=cam.d+1.4;A.scene.fog.far=cam.d+24;
  const t=S0.t;
  for(let i=0;i<S0.haloM.length;i++){const m=S0.haloM[i],b=(m.userData&&m.userData.base)||.5;m.opacity=b*(.86+.14*Math.sin(t*(2.7+i*.9)+i*1.7))}
  if(S0.flameM)S0.flameM.color.setScalar(.9+.09*Math.sin(t*13.1)+.05*Math.sin(t*21.7));
  const D=S0.dust;
  if(D){const a=D.geometry.attributes.position.array,vel=D.userData.vel,n=a.length/3;
    for(let i=0;i<n;i++){a[i*3]+=vel[i*2];a[i*3+1]+=vel[i*2+1];
      if(a[i*3+1]>D.userData.top)a[i*3+1]=D.userData.bot;
      if(a[i*3]<D.userData.left)a[i*3]=D.userData.right;else if(a[i*3]>D.userData.right)a[i*3]=D.userData.left}
    D.geometry.attributes.position.needsUpdate=true}
}

const api={on,world,after,tick,face53,bori,sun:()=>S?(S.mode==="wall"?SUNW:S.mode==="castle"?SUNG:S.mode==="cave"?SUN_C:SUN):null,grade:()=>S?(S.mode==="wall"?GRADE_W:S.mode==="castle"?GRADE_G:S.mode==="cave"?GRADE_C:GRADE):null,mood:k=>{if(S)S.mood=k||null},state:()=>S};
return api};
