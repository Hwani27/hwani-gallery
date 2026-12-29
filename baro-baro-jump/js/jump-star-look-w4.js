/* 지금 바로 점프 — 달 월드 '고요한 달'(테마 space, 소스 정의 id 4-1 / 월드 재정렬 뒤 표시 5-1) 전용 새 그림체
   - 주소에 ?look=star 를 붙였을 때, 이 무대에서만 켜진다. 붙이지 않으면 지금 게임 그대로다.
   - 보이는 모양만 바꾼다. 타일, 적 자리, 속도, 부딪히는 크기, 카메라, 난이도, 저장은 건드리지 않는다.
   - 1-1(jump-star-look.js)의 코지 그림체 문법(둥근 덩이·셰이더 돌·원경 안개·표정)을 달에 맞게 새로 만든다.
   - 숲·버섯·이끼 같은 다른 테마 요소는 넣지 않는다: 달먼지·분화구·달빛 수정·안테나·착륙 표지·지구·초승달·별빛 성운만.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
window.JUMPLOOK_W4=function(A){
"use strict";
const T=window.THREE;
let ON=false;try{ON=new URLSearchParams(location.search).get("look")==="star"}catch(e){}
/* 달(space) 월드 첫째 스테이지. 소스에서는 id 4-1 '고요한 달'이지만, 게임이 월드를 재정렬해 실행 중에는 5-1(space-1)이 된다 */
const isMoon=def=>!!def&&def.theme==="space"&&((def.wk==="space"&&def.n595===1)||def.id==="4-1");
const on=def=>ON&&isMoon(def);
/* 달빛: 왼쪽 위 앞. 그림자와 림라이트 방향 */
const SUN=[-15,9,7];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL={skyTop:"#05081f",skyMid:"#0f1750",skyLow:"#282d7c",skyGlo:"#7f8eea",nebA:"#5d40c4",nebB:"#1f80c6",haze:"#7e8cd6",hazeCool:"#414c9e",lit:"#fff2d2",shade:"#2c3484"};
let S=null,blob0=null;
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 모양 만들기 (1-1 의 merge/paint/ball/field 문법 재사용) ---------- */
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
/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map;list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3,R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="moonlook";
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m)})}
function glowTex(){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return t}

/* ---------- 재질: 달돌(둥근 조각 셰이더) ---------- */
function stoneMat(o,key){const m=A.std({color:16777215,roughness:.92,envMapIntensity:.22,flatShading:true});m.extensions={derivatives:true};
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
/* 달 먼지 반점: 아주 작은 밝은 알갱이 */
st+=vec3(0.10,0.11,0.15)*step(0.94,lh(id*3.7+floor(q*11.0)))*0.6;
st*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.26*smoothstep(-0.15,-0.01,d);
float far=smoothstep(0.10,0.34,aa);vec3 sc=mix(uGap,st,mix(ins,0.88,far));
diffuseColor.rgb*=sc;}`)};
  m.customProgramCacheKey=()=>"moonstone_"+(key||"a");return m}
/* 먼 달 능선: 빛을 받지 않고 해(달빛) 쪽 면과 그늘 면만 나눠 칠한 뒤 골짜기부터 안개를 채운다 */
function farMat(){const m=new T.ShaderMaterial({vertexColors:true,uniforms:{uSun:{value:new T.Vector3(...SUN).normalize()},uLit:{value:lin(PAL.lit)},uShade:{value:lin(PAL.shade)},uHaze:{value:lin(PAL.haze)},uCool:{value:lin(PAL.hazeCool)}},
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

/* 잔디 대신 달먼지 덮개 한 칸: 앞 모서리가 둥글고, 아래로 부드럽게 흘러내린다 */
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.078],[2,1,.095],[1,3,.06]][v];return .045+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.035*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin("#7580c4"),back=lin("#5a66ae"),lip=lin("#a3b0e8"),low=lin("#3d488e");
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* 달 수정 다발: 꺾인 육각 기둥 몇 개를 한 덩어리로 */
function crystalGeo(){
  const sh=(x,z,tilt,spin,h,w)=>{const g=new T.ConeGeometry(w,h,6,1);g.translate(0,h*.5,0);g.rotateZ(tilt);g.rotateY(spin);g.translate(x,0,z);return paint(g,"#6fa0ff","#d8fbff",0,h*.95)};
  return merge([sh(0,0,.05,0,1.35,.17),sh(.26,.08,.34,.7,.92,.13),sh(-.24,-.05,-.38,1.9,.78,.12),sh(.06,-.2,.12,2.8,.55,.09)]);
}
/* 달 바위: 납작한 둥근 덩이 몇 개 */
function rockGeo(){return merge([paint(ball(.5,0,.28,0,1,.72),"#5f69a8","#aab6e8",0,.9),paint(ball(.3,.5,.17,.12,1,.78),"#6973b2","#b6c0f0",0,.6),paint(ball(.24,-.42,.12,-.08,1,.8),"#5c66a4","#a2aede",0,.5)])}
/* 작은 안테나: 받침·기둥·가로대·접시·꼭대기 불빛 */
function antennaGeo(){const parts=[paint(new T.CylinderGeometry(.18,.26,.24,10).translate(0,.12,0),"#8792cc","#c0c8f0",0,.24),
  paint(new T.CylinderGeometry(.035,.055,3.1,8).translate(0,1.79,0),"#8c97d0","#d4dbf8",0,3.1),
  paint(new T.BoxGeometry(.56,.05,.05).translate(0,2.15,0),"#9aa4dc","#e2e8ff",2.1,2.2),
  paint(new T.BoxGeometry(.34,.05,.05).translate(0,2.62,0),"#9aa4dc","#e2e8ff",2.5,2.7),
  paint(new T.SphereGeometry(.36,12,6,0,6.2832,0,1.15).scale(1,1,.38).rotateZ(-.7).translate(.16,3.28,0),"#b8c2ee","#f4f7ff",2.9,3.5),
  paint(new T.SphereGeometry(.085,8,6).translate(0,3.48,0),"#fff0c8","#ffffff",3.4,3.6)];
  return merge(parts)}
/* 착륙 표지: 작은 받침·기둥·반짝 고리·꼭대기 등 */
function markerGeo(){const parts=[paint(new T.CylinderGeometry(.3,.34,.08,12).translate(0,.04,0),"#8f99ce","#d4dcf8",0,.08),
  paint(new T.CylinderGeometry(.05,.07,.82,8).translate(0,.49,0),"#9fa9dc","#e6ebff",0,.82),
  paint(new T.TorusGeometry(.17,.045,5,12).rotateX(Math.PI/2).translate(0,.7,0),"#8fd8ff","#dff6ff",.6,.8),
  paint(new T.SphereGeometry(.1,10,7).translate(0,.98,0),"#ffe6a6","#ffffff",.88,1.02)];
  return merge(parts)}

/* ---------- 뒤 풍경 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(9401),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,motes:null,moteV:null};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="moonlook";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘: 남보라 밤 + 별 두 겹 + 은하수 성운 (한 메시·한 셰이더) */
  const skyU={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uGlo:{value:lin(PAL.skyGlo)},uNebA:{value:lin(PAL.nebA)},uNebB:{value:lin(PAL.nebB)},uT:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uGlo;uniform vec3 uNebA;uniform vec3 uNebB;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uLow,uMid,smoothstep(-0.05,0.35,y));k=mix(k,uTop,smoothstep(0.25,0.85,y));
float band=exp(-pow((d.y*1.1-d.x*0.55+0.22)*2.0,2.0));
float n=0.5+0.5*sin(d.x*6.0+d.z*4.0+sin(y*5.0)*2.0);
float n2=0.5+0.5*sin(d.x*12.0-d.y*8.0+d.z*6.5+1.7);
float cl=smoothstep(0.35,0.9,n*0.62+n2*0.38)*band;
k+=mix(uNebA,uNebB,smoothstep(-0.7,0.7,d.x))*cl*0.85;
k+=uGlo*(band*band*0.10+smoothstep(0.02,-0.25,y)*0.06);
vec3 g=d*95.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;
float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.16,0.0,dd)*step(0.45,rn);
float tw=0.72+0.28*sin(uT*1.7+rn*43.0);
k+=mix(vec3(0.8,0.88,1.0),vec3(1.0,0.94,0.82),h21(c.xy))*st*tw*(0.55+rn*0.75);
vec3 g2=d*36.0;vec3 c2=floor(g2);vec3 f2=fract(g2)-0.5;
float r2=h31(c2+11.3);vec3 o2=(vec3(h31(c2+2.1),h31(c2+4.7),h31(c2+8.3))-0.5)*0.6;
float d2=length(f2-o2);float s2=smoothstep(0.09,0.0,d2)*step(0.65,r2);
float tw2=0.8+0.2*sin(uT*1.1+r2*29.0);
k+=mix(vec3(0.8,0.9,1.0),vec3(1.0,0.93,0.8),h21(c2.xy))*s2*tw2*1.3;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  sky.name="moonlook";sky.renderOrder=-50;sky.frustumCulled=false;W3.group.add(sky);S.sky=sky;S.skyU=skyU;

  /* 지구: 파스텔 바다·육지·구름·대기 림 (한 메시 셰이더, 구름은 uT 로 천천히 돈다) */
  const earthU={uSun:{value:new T.Vector3(...SUN).normalize()},uT:{value:0},uO1:{value:lin("#2e6ad2")},uO2:{value:lin("#63a8ee")},uL1:{value:lin("#57b884")},uL2:{value:lin("#cfe698")},uC:{value:lin("#ffffff")},uA:{value:lin("#87d4ff")},uNight:{value:lin("#131c56")}};
  const earth=new T.Mesh(new T.SphereGeometry(5.6,32,20),new T.ShaderMaterial({uniforms:earthU,
    vertexShader:"varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform vec3 uSun;uniform vec3 uO1;uniform vec3 uO2;uniform vec3 uL1;uniform vec3 uL2;uniform vec3 uC;uniform vec3 uA;uniform vec3 uNight;uniform float uT;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN);float y=n.y;
vec3 col=mix(uO1,uO2,smoothstep(-0.5,0.7,y+0.2*sin(n.x*3.0+uT*0.2)));
float cn=sin(n.x*3.4+uT*0.08)+sin(n.y*4.6+1.3+uT*0.05)+sin(n.z*3.2+2.1)+0.5*sin(n.x*7.0+n.z*6.0+uT*0.12);
float land=smoothstep(0.55,0.95,cn*0.32+0.52);
vec3 lc=mix(uL1,uL2,smoothstep(-0.2,0.8,sin(n.x*5.0+n.z*4.0)+0.4*sin(n.y*6.0)));
col=mix(col,lc,land);
float cl=sin(n.x*6.5+uT*0.16+sin(n.y*3.0)*1.5)+sin(n.y*7.0+uT*0.1)+sin(n.z*5.5+1.0+uT*0.13);
float cloud=smoothstep(0.95,1.42,cl)*0.78;
col=mix(col,uC,cloud);
float lit=smoothstep(-0.45,0.65,dot(n,uSun));
col*=mix(0.18,1.0,lit);col+=uNight*(1.0-lit)*0.35;
vec3 vd=normalize(cameraPosition-vW);
float rim=pow(1.0-clamp(dot(n,vd),0.0,1.0),2.6);
col+=uA*rim*(0.35+0.65*lit);
gl_FragColor=vec4(col,1.0);
#include <encodings_fragment>
}`}));
  earth.name="moonlook";earth.position.set(9,15.8,-78);earth.rotation.z=.32;earth.frustumCulled=false;W3.group.add(earth);S.layers.push({m:earth,f:.955,x:9,y:15.8,fy:.55});S.earthU=earthU;S.earth=earth;

  /* 초승달: 밤하늘에 뜬 크림빛 반달과 옅은 빛무리 */
  const crU={uCol:{value:lin("#fff3cf")},uGlo:{value:lin("#ffe6a8")},uT:{value:0}};
  const cres=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:crU,
    vertexShader:"varying vec2 vU;void main(){vU=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uCol;uniform vec3 uGlo;uniform float uT;varying vec2 vU;
void main(){vec2 p=vU;float R=0.5;
float disk=smoothstep(0.0,0.035,R-length(p));
float cut=smoothstep(0.0,0.035,R-length(p-vec2(0.19,0.08)));
float cres=clamp(disk-cut,0.0,1.0);
float halo=exp(-pow(length(p)/0.46,2.0)*2.4);
float tw=0.9+0.1*sin(uT*1.3);
vec3 c=uCol*cres*tw*1.15+uGlo*halo*0.30;
gl_FragColor=vec4(c,cres*0.95+halo*0.35);
#include <encodings_fragment>
}`}));
  cres.name="moonlook";cres.position.set(-3,15.4,-74);cres.scale.set(9.5,9.5,1);cres.frustumCulled=false;W3.group.add(cres);S.layers.push({m:cres,f:.975,x:-3,y:15.4,fy:.78});S.crU=crU;S.cres=cres;

  /* 먼 달 능선 세 줄 + 분화구 테두리 아치 */
  const far=farMat(),peaks=[];
  const dome=(x,y,z,w,h,lo,hi,hz,mist,top)=>{const g=new T.SphereGeometry(1,20,8,0,6.2832,0,1.58);g.scale(w,h,w*.5);g.translate(x,y,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,y,y+h),hz,mist,top)};
  const rimArc=(x,z,r,lo,hi,hz)=>{const g=new T.TorusGeometry(r,r*.15,5,16,Math.PI);g.scale(1,1,.32);g.translate(x,-1,z);g.computeVertexNormals();return farTag(paint(g,lo,hi,-1,-1+r),hz,.4,2)};
  const makeRow=(z,step,wMin,wMax,hMin,hMax,lo,hi,hz,mist,arcs)=>{const o=[];for(let x=-30+R()*10;x<L.W+30;x+=step*(.7+R()*.6)){const w=wMin+R()*(wMax-wMin),h=hMin+R()*(hMax-hMin);o.push(dome(x,-1,z,w,h,lo,hi,hz,mist,h*.9));if(arcs&&R()<.45)o.push(rimArc(x+(R()-.5)*w*1.6,z+2,Math.min(w*.48,4.5+R()*3),lo,hi,hz*.95))}return o};
  peaks.push(...makeRow(-90,21,14,24,10,20,"#2a3278","#6776c8",.24,.95,false));
  peaks.push(...makeRow(-66,17,10,17,6,11,"#38468e","#808ed8",.2,.9,true));
  peaks.push(...makeRow(-46,13,7,12,3.4,6.4,"#4c5aa4","#a4b0ea",.18,.82,true));
  peaks.push(...makeRow(-31,10,4.6,8.4,1.8,3.6,"#6472b8","#c2cdf6",.16,.68,false));
  addLayer(new T.Mesh(merge(peaks,FK),far),.93);
  S.farMat=far;

  /* 달 표면: 완만한 들판 + 분화구(테두리는 밝게, 안은 푸르게 꺼짐) */
  const craters=[];
  for(let i=0;i<15;i++){const cx=-10+R()*(L.W+20),cz=-2.6-Math.pow(R(),1.3)*10,r=1.4+R()*2.2;craters.push([cx,cz,r,0])}
  for(let i=0;i<7;i++){const cx=-14+R()*(L.W+28),cz=-15-R()*19,r=3.2+R()*4;craters.push([cx,cz,r,1])}
  const craterAt=(x,z)=>{let dip=0,rim=0;for(let i=0;i<craters.length;i++){const c=craters[i],q=Math.hypot((x-c[0])/c[2],(z-c[1])/(c[2]*(c[3]?1.75:1.6)));if(q<1.4){if(q<1)dip+=(c[3]?.85:.4)*(1-q*q);rim+=Math.exp(-Math.pow((q-1)/.15,2))*(c[3]?.3:.26)}}return[dip,rim]};
  const gy=S.gy=(x,z)=>{const d=-z;let h=1.55-.28*smooth(.8,6,d)+smooth(6,26,d)*1.05+.12*Math.sin(x*.17+z*.3)+.08*Math.sin(x*.31-z*.21+1);const c=craterAt(x,z);return h-c[0]+Math.min(c[1],.6)};
  const x0=-34,x1=L.W+34,NX=Math.round((x1-x0)/.8),zs=[-.98,-1.5,-2.1,-2.8,-3.6,-4.6,-5.8,-7.2,-9,-11.2,-13.8,-17,-21,-26,-32,-40];
  const pos=[],col=[],ix=[],gBase=lin("#4f4f98"),gLit=lin("#7474bc"),gHi=lin("#9aa0de"),gFar=lin("#393c7e"),gDk=lin("#201f52"),cT=new T.Color;
  for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z);
    const n=.5+.28*Math.sin(x*.37+z*.6)+.2*Math.sin(x*.15-z*.27+2);cT.copy(gBase).lerp(gLit,clamp(n,0,1));
    const cr=craterAt(x,z);if(cr[1]>0)cT.lerp(gHi,clamp(cr[1]*1.6,0,1)*.38);if(cr[0]>0)cT.lerp(gDk,clamp(cr[0]*1.9,0,0.85));
    cT.lerp(gFar,smooth(16,42,-z)*.62);col.push(cT.r,cT.g,cT.b)}
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const mg=new T.BufferGeometry;mg.setAttribute("position",new T.Float32BufferAttribute(pos,3));mg.setAttribute("color",new T.Float32BufferAttribute(col,3));mg.setIndex(ix);mg.computeVertexNormals();
  S.plainM=new T.MeshLambertMaterial({vertexColors:true});
  const plain=new T.Mesh(mg,S.plainM);plain.receiveShadow=true;plain.name="moonlook";plain.frustumCulled=false;W3.group.add(plain);
  /* 들판 앞 벼랑: 어디가 빈 구멍인지 바로 보이도록 아래를 깊은 밤빛으로 */
  const sk=new T.PlaneGeometry(x1-x0,16,1,6),sp=sk.attributes.position,sc=[],s1=lin("#3a4692"),s2=lin("#070b26");
  for(let i=0;i<sp.count;i++){const t=Math.pow((sp.getY(i)+8)/16,4);cT.copy(s2).lerp(s1,t);sc.push(cT.r,cT.g,cT.b)}
  sk.setAttribute("color",new T.Float32BufferAttribute(sc,3));
  const skirt=new T.Mesh(sk,new T.MeshBasicMaterial({vertexColors:true,fog:false}));skirt.position.set((x0+x1)/2,1.55-8,-.99);skirt.name="moonlook";skirt.frustumCulled=false;W3.group.add(skirt);
  /* 가까운 분화구 테두리에 옅은 달돌 고리: 들판에서도 분화구가 또렷이 읽히게 */
  {const rings=[];craters.forEach(c=>{if(c[3])return;const r=c[2]*.98,g=new T.TorusGeometry(r,r*.06,4,18);g.rotateX(Math.PI/2);g.scale(1,1,1.6);g.translate(c[0],gy(c[0]+r,c[1])+.03,c[1]);rings.push(paint(g,"#8896d4","#c4cef6",0,1))});
    const rm=new T.Mesh(merge(rings),new T.MeshLambertMaterial({vertexColors:true}));rm.name="moonlook";rm.frustumCulled=false;W3.group.add(rm);}

  /* 달 수정·바위·안테나·착륙 표지 (전부 달/우주 테마) */
  const solid=(x,y)=>x>=0&&x<L.W&&y>=0&&y<L.H&&L.t[y*L.W+x]===A.TS;
  const cry=[],rocks=[],ants=[],marks=[],glowA=[],glowB=[];
  const cCyan=lin("#a8e6ff"),cLav=lin("#cfc0ff"),cWarm=lin("#ffe9b0");
  /* 배경 들판의 수정·바위 */
  for(let i=0;i<(low?16:30);i++){const x=-8+R()*(L.W+16),z=-1.5-R()*5.5,s=.5+R()*.7;cry.push({x,y:gy(x,z)-.05,z,s,a:R()*6.3,k:.9+R()*.15});if(R()<.85)glowA.push([x,gy(x,z)+s*.9,z,cCyan]);}
  for(let i=0;i<(low?40:80);i++){const x=-10+R()*(L.W+20),z=-1.3-R()*8,s=.22+R()*.62;rocks.push({x,y:gy(x,z)-.03,z,s,a:R()*6.3,k:.86+R()*.22});}
  /* 중간 들판에도 수정·바위를 듬성듬성 */
  for(let i=0;i<(low?8:14);i++){const x=-6+R()*(L.W+12),z=-8-R()*10,s=.8+R()*.8;cry.push({x,y:gy(x,z)-.05,z,s,a:R()*6.3,k:.9+R()*.15});glowA.push([x,gy(x,z)+s*1.0,z,cCyan]);}
  for(let i=0;i<(low?10:18);i++){const x=-10+R()*(L.W+20),z=-8-R()*13,s=.45+R()*1.0;rocks.push({x,y:gy(x,z)-.04,z,s,a:R()*6.3,k:.85+R()*.2});}
  /* 안테나 (배경) */
  [18,42,66,90,114,138,164,190].forEach(x=>{const z=-5.4-R()*2.8,s=.85+R()*.32;const y=gy(x,z);ants.push({x,y,z,s,a:(R()-.5)*.3});glowB.push([x,y+3.48*s,z,cWarm]);});
  /* 착륙 표지 + 작은 수정: 발판 뒤쪽 가장자리 */
  for(let x=5;x<L.W-1;x+=9+(R()*5|0)){let ty=-1;for(let y=22;y>=0;y--){if(solid(x,y)){ty=y;break}}if(ty<0||!solid(x,ty))continue;
    const topY=ty+1,px=x+.5+R()*.3;marks.push({x:px,y:topY+.02,z:-.56,s:.86+R()*.16});glowB.push([px,topY+1.02,-.56,cWarm]);
    if(R()<.42){const cs=.28+R()*.2;cry.push({x:x+.15,y:topY+.02,z:-.6,s:cs,a:R()*6.3,k:1});glowA.push([x+.15,topY+.02+cs*.85,-.6,cLav]);}
  }
  const cryM=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.08,emissive:lin("#4fc4ff"),emissiveIntensity:.5,flatShading:true,envMapIntensity:.45});
  const rockM=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.2,flatShading:true});
  const metalM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.32,envMapIntensity:.6,flatShading:true});
  S.cryM=cryM;S.rockM=rockM;S.metalM=metalM;
  S.cryGeo=crystalGeo();S.rockGeo=rockGeo();S.antGeo=antennaGeo();S.mkGeo=markerGeo();
  field(S.cryGeo,cryM,cry,{r:3,recv:false,W:60});
  field(S.rockGeo,rockM,rocks,{r:3,recv:false,W:60});
  field(S.antGeo,metalM,ants,{r:6,recv:false,cast:true,W:60});
  field(S.mkGeo,metalM,marks,{r:3,recv:false,cast:true,W:60});

  /* 빛망울 두 겹(수정·등불) + 떠다니는 달먼지 */
  const gt=glowTex();S.glowT=gt;
  const mkPts=(list,size,op)=>{const pos=new Float32Array(list.length*3),col=new Float32Array(list.length*3);list.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];col[i*3]=p[3].r;col[i*3+1]=p[3].g;col[i*3+2]=p[3].b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const m=new T.PointsMaterial({map:gt,size,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
    const p=new T.Points(g,m);p.name="moonlook";p.frustumCulled=false;S.group.add(p);return p};
  S.glowA=mkPts(glowA,1.9,.75);S.glowB=mkPts(glowB,2.3,.8);
  const nM=low?60:130,mp=new Float32Array(nM*3),mc=new Float32Array(nM*3),mv=new Float32Array(nM);
  for(let i=0;i<nM;i++){mp[i*3]=-12+R()*(L.W+24);mp[i*3+1]=2.2+R()*12;mp[i*3+2]=-1.2-R()*7;const b=.62+R()*.38;mc[i*3]=b*(.7+R()*.25);mc[i*3+1]=b*(.8+R()*.2);mc[i*3+2]=b;mv[i]=.0018+R()*.0032}
  const mg2=new T.BufferGeometry;mg2.setAttribute("position",new T.BufferAttribute(mp,3));mg2.setAttribute("color",new T.BufferAttribute(mc,3));
  S.motes=new T.Points(mg2,new T.PointsMaterial({map:gt,size:.34,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
  S.motes.name="moonlook";S.motes.frustumCulled=false;S.group.add(S.motes);S.moteV=mv;
}

/* ---------- 발판과 빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M;
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  const wall=stoneMat({a:V("#7778bc"),b:V("#5f60a6"),c:V("#9294d2"),gap:V("#1a1b48"),w:.62,h:.5},"wall");
  const brick=stoneMat({a:V("#9195d2"),b:V("#7579ba"),c:V("#b1b2e8"),gap:V("#1f2054"),w:.5,h:.3333},"brick");
  const tower=stoneMat({a:V("#c4b6e8"),b:V("#a496d4"),c:V("#dcd2f8"),gap:V("#403a80"),w:.5,h:.36},"tower");
  const post=stoneMat({a:V("#9aa5dc"),b:V("#7c88c6"),c:V("#bcc4ee"),gap:V("#2c3270"),w:.7,h:.5},"post");
  const caps=[[],[],[]],R=rand(77);
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="moonlook")return;if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
    if(o===W3.capMesh||o.geometry.type==="BoxGeometry")o.visible=false});
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});caps.forEach((l,i)=>field(capGeo(i),S.capM,l,{r:1.5,W:60}));
  const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 끝 로켓 주변·기존 돌기둥 재질이 있으면 달돌로 */
  const mossy=A.stone(true).map;W3.group.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
    if(m.map===mossy&&!o.isInstancedMesh)o.material=tower;else if(m===M.chim&&!o.isInstancedMesh)o.material=post;});
  W3.lightSpots.forEach(s=>s.i*=.35);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin("#0b1038");A.scene.fog.color.copy(lin("#2a2e6e"));light();
}
function light(){const LT=A.LT;LT.moon.color.copy(lin("#e8e6ff"));LT.moon.intensity=1.02;LT.hemi.color.copy(lin("#a9b0f0"));LT.hemi.groundColor.copy(lin("#56527e"));LT.hemi.intensity=.34;LT.amb.color.copy(lin("#857fc4"));LT.amb.intensity=.16;
  LT.key.color.copy(lin("#ffeed0"));LT.key.intensity=.45;LT.rim.color.copy(lin("#98d4ff"));LT.rim.intensity=1.3;A.renderer.toneMappingExposure=.92}
/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 별·구름·먼지를 흐르게 한다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t;
  if(S.earthU)S.earthU.uT.value=t;if(S.crU)S.crU.uT.value=t;
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;for(let i=0;i<n;i++){a[i*3+1]+=v[i];a[i*3]+=Math.sin(t*.6+i)*.0015;if(a[i*3+1]>15.2)a[i*3+1]=2.0;if(a[i*3+1]<2.0)a[i*3+1]=15.2}S.motes.geometry.attributes.position.needsUpdate=true}
  if(S.glowA)S.glowA.material.opacity=.68+.12*Math.sin(t*1.8);
  if(S.glowB)S.glowB.material.opacity=.72+.16*Math.sin(t*2.3+1);
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+6;A.scene.fog.far=cam.d+44}
const GRADE={tint:[.97,.99,1.1],sat:1.12,con:1.05,vig:.26,bl:.5,th:.9,lift:[.004,.004,.024]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 달 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,state:()=>S};
return api};
