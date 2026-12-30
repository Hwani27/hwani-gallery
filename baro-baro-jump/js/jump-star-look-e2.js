/* 지금 바로 점프 — 외전 '깜깜한 성벽'(E-2, uid dream-2, 꿈속 성벽 · 테마 cave) 전용 새 그림체
   - 이 무대에서 기본으로 켜진다(v6.9.90). 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 아무것도 하지 않는다(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일·적 자리·속도·부딪히는 크기·카메라·난이도·저장·광고·결제는 건드리지 않는다.
   - 원작 특색 유지: 동굴처럼 깜깜해진 꿈속 성벽. 깊은 남보라 석재 성벽 + 아치 감실 + 천장 둥근 볼트·종유석 + 벽면 횃불의 따뜻한 빛웅덩이.
     * 100% 절차적 캔버스/셰이더 자산(외부 그림 파일 0).
     * 판별은 theme 이 아니라 dream-2(uid595) 만: 1-2 지하 동굴도 theme 은 "cave" 라 절대 theme 으로 켜지 않는다.
     * 추가 PointLight 없음: 벽면 빛웅덩이는 1D 풀 텍스처를 벽·바닥 셰이더가 읽어 굽고, 횃불 둘레는 가짜 글로우 Points 로 낸다. */
(function(){
"use strict";
const T=window.THREE;if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off(?look=0 · ?look=classic) 이면 기존 JUMPLOOK 체인을 건드리지 않는다(예전 그림체) */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* E-2 깜깜한 성벽 한 스테이지에만: dream 월드 2번(uid595 dream-2). 컷신(def.id="cut")·다른 꿈 무대·1-2 지하 동굴은 제외 */
const isDarkWall=def=>!!def&&def.id!=="cut"&&(def.uid595==="dream-2"||(def.wk==="dream"&&def.n595===2));

function make(A){
const on=def=>STAR&&isDarkWall(def);

/* 달빛: 왼쪽 위 앞. 그림자·림라이트 방향 */
const SUN=[-11,12,8];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const hsl=(h,s,l)=>`hsl(${h|0},${s|0}%,${l|0}%)`;
const PAL={deep:"#04051a",warm:"#ffa24a",cool:"#8ea6ff",moss:"#4fb0c8",bg:"#05061a",fog:"#0a0d26"};
let S=null,WALL_CV=null;

/* ---------- 모양 만들기 (새 그림체 공통 문법) ---------- */
function merge(list,keys){keys=keys||["position","normal","color"];const map=new Map(),out={},idx=[];keys.forEach(k=>out[k]=[]);
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count;
    for(let i=0;i<n;i++){let id="";const v=[];keys.forEach(k=>{const at=g.attributes[k],s=at.itemSize;for(let j=0;j<s;j++){const q=at.array[i*s+j];v.push(q);id+=Math.round(q*2e3)+","}});
      let at=map.get(id);if(at===undefined){at=map.size;map.set(id,at);let c=0;keys.forEach(k=>{const s=g.attributes[k].itemSize;for(let j=0;j<s;j++)out[k].push(v[c++])})}idx.push(at)}});
  const r=new T.BufferGeometry;keys.forEach(k=>r.setAttribute(k,new T.Float32BufferAttribute(out[k],list[0].attributes[k].itemSize)));r.setIndex(idx);r.computeBoundingSphere();return r}
function paint(src,low,high,y0,y1){const g=src.index?src.toNonIndexed():src,p=g.attributes.position,c=new Float32Array(p.count*3),a=lin(low),b=lin(high),t=new T.Color;
  for(let i=0;i<p.count;i++){t.copy(a).lerp(b,clamp((p.getY(i)-y0)/(y1-y0),0,1));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));return g}
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="e2look";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.zz||p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;m.frustumCulled=true;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.26,"rgba(255,255,255,.72)");q.addColorStop(.6,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(2,3,16,.82)");q.addColorStop(.5,"rgba(2,3,16,.5)");q.addColorStop(1,"rgba(2,3,16,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}
/* 1D 빛웅덩이 레이어: 횃불 가로 위치 → 벽·바닥 셰이더가 추가 드로우콜 없이 읽는다 */
function poolTex(L,entries){const N=512,data=new Uint8Array(N*4);
  for(let i=0;i<N;i++){const x=(i+.5)/N*L.W;let g1=0;for(let k=0;k<entries.length;k++){const e=entries[k],dx=x-e[0];if(dx>e[1]*3||dx<-e[1]*3)continue;g1+=e[2]*Math.exp(-dx*dx/(2*e[1]*e[1]))}
    data[i*4]=Math.min(255,Math.round(255*Math.min(1,g1)));data[i*4+1]=0;data[i*4+2]=0;data[i*4+3]=255}
  const t=new T.DataTexture(data,N,1,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;A.keepTex(t);return t}

/* ---------- 벽면 캔버스: 꿈속 성벽 한 베이(14칸) — 석재 블록·아치 감실(별빛 창)·돌기둥·둥근 천장·종유석 ---------- */
function buildWallCanvas(){
  const PX=128,BW=14,YMIN=-2,YMAX=14,W=BW*PX,H=(YMAX-YMIN)*PX;
  const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  const R=rand(9902);
  WALL_CV=c;
  /* 1) 바탕 그라데이션 */
  {const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#04051a");gr.addColorStop(.28,"#070a22");gr.addColorStop(.52,"#0b0f2c");gr.addColorStop(.84,"#080a22");gr.addColorStop(1,"#030414");g.fillStyle=gr;g.fillRect(0,0,W,H)}
  const X=u=>u*PX,Y=y=>(YMAX-y)*PX;
  function rrPath(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
  /* 석재 블록 한 장 (픽셀 좌표, y 는 위쪽) */
  function blockPx(x,y,w,h){
    const ins=3.4,r=5,bx=x+ins,by=y+ins,bw=w-ins*2,bh=h-ins*2;if(bw<7||bh<7)return;
    const v=R();let hh,ss,ll;
    if(v<.07){hh=258+R()*10;ss=26;ll=13+R()*4}
    else if(v<.17){hh=224+R()*8;ss=30;ll=19+R()*5}
    else if(v<.26){hh=240+R()*8;ss=27;ll=15+R()*4}
    else{hh=224+R()*10;ss=26;ll=11+R()*5}
    const lg=g.createLinearGradient(bx,by,bx,by+bh);lg.addColorStop(0,hsl(hh,ss,ll+4));lg.addColorStop(.42,hsl(hh,ss,ll));lg.addColorStop(1,hsl(hh,ss,Math.max(3,ll-4)));
    g.fillStyle=lg;rrPath(bx,by,bw,bh,r);g.fill();
    g.lineWidth=1.6;g.strokeStyle="rgba(150,170,255,.14)";g.beginPath();g.moveTo(bx+r,by+1.4);g.lineTo(bx+bw-r,by+1.4);g.moveTo(bx+1.4,by+r);g.lineTo(bx+1.4,by+bh-r);g.stroke();
    g.strokeStyle="rgba(0,0,10,.5)";g.beginPath();g.moveTo(bx+r,by+bh-1.4);g.lineTo(bx+bw-r,by+bh-1.4);g.moveTo(bx+bw-1.4,by+r);g.lineTo(bx+bw-1.4,by+bh-r);g.stroke();
    const n=3+(R()*5|0);for(let i=0;i<n;i++){g.fillStyle=R()<.5?"rgba(0,0,0,.22)":"rgba(150,170,255,.09)";g.fillRect(bx+3+R()*(bw-8),by+3+R()*(bh-8),1.5+R()*4,1+R()*2.5)}
    if(R()<.2){g.strokeStyle="rgba(2,3,12,.62)";g.lineWidth=1.3;g.beginPath();let cx=bx+R()*(bw-12)+4,cy=by+3;g.moveTo(cx,cy);for(let k=0;k<3;k++){cx+=(R()-.5)*12;cy+=(bh-6)/3;g.lineTo(cx,cy)}g.stroke()}
    if(R()<.10){const mx=bx+R()*bw,my=by+bh-R()*bh*.5,rad=7+R()*14;const rg=g.createRadialGradient(mx,my,0,mx,my,rad);rg.addColorStop(0,"rgba(70,140,170,.20)");rg.addColorStop(1,"rgba(70,140,170,0)");g.fillStyle=rg;g.fillRect(mx-rad,my-rad,rad*2,rad*2)}
  }
  /* 2) 벽 석재 (천장 아래까지) */
  for(let y=YMIN;y<8.9;){const bh=.34;let x=-2.2+R()*1.4;while(x<BW+2.2){const bw=.5+R()*.5;blockPx(X(x),Y(y+bh),bw*PX,bh*PX);x+=bw}y+=bh}

  /* --- 여기서부터 유닛 좌표(y 위쪽) --- */
  g.setTransform(PX,0,0,-PX,0,YMAX*PX);
  const aw=1.65,ys=5.85,band=.36,ow=aw+band,yb=2.0;
  function archPath(cx,r,y0){g.beginPath();g.moveTo(cx-r,y0);g.lineTo(cx-r,ys);g.arc(cx,ys,r,Math.PI,0,true);g.lineTo(cx+r,y0);g.closePath()}

  /* 3) 아치 감실 */
  g.save();archPath(7,aw,yb);g.clip();
  {const ig=g.createLinearGradient(0,ys+aw,0,yb);ig.addColorStop(0,"#070a22");ig.addColorStop(.5,"#0a0f2a");ig.addColorStop(1,"#060820");g.fillStyle=ig;g.fillRect(7-aw-.1,yb-.1,aw*2+.2,ys+aw-yb+.2)}
  /* 감실 안 작은 벽돌 */
  for(let y=yb;y<ys+aw;){const bh=.26;let x=7-aw-.3-R()*.5;while(x<7+aw+.3){const bw2=.4+R()*.32;const hh=226+R()*12,ss=30,ll=7+R()*5+(R()<.14?3:0);g.fillStyle=hsl(hh,ss,ll);g.fillRect(x+.02,y+.02,bw2-.04,bh-.04);g.fillStyle="rgba(140,165,255,.07)";g.fillRect(x+.02,y+bh-.06,bw2-.04,.022);g.fillStyle="rgba(0,0,8,.4)";g.fillRect(x+.02,y+.02,bw2-.04,.026);x+=bw2}y+=bh}
  /* 감실 안쪽 테두리 그림자(깊이) */
  archPath(7,aw,yb);g.lineWidth=.66;g.strokeStyle="rgba(2,3,10,.42)";g.stroke();
  archPath(7,aw,yb);g.lineWidth=.3;g.strokeStyle="rgba(2,3,10,.4)";g.stroke();
  archPath(7,aw,yb);g.lineWidth=.12;g.strokeStyle="rgba(2,3,10,.35)";g.stroke();
  /* 별빛 창: 꿈속 밤하늘이 비치는 뾰족한 창 (어둡게) */
  {const cx=7,wy=4.28,ww=.56,wh=1.9,x0=cx-ww/2,x1=cx+ww/2,y0=wy-wh/2,y1=wy+wh*.2,yt=wy+wh/2;
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x0,y1);g.quadraticCurveTo(x0,yt,cx,yt);g.quadraticCurveTo(x1,yt,x1,y1);g.lineTo(x1,y0);g.closePath();
   g.save();g.clip();
   const sg=g.createLinearGradient(0,yt,0,y0);sg.addColorStop(0,"#3258b8");sg.addColorStop(.45,"#1b337c");sg.addColorStop(1,"#0b143c");g.fillStyle=sg;g.fillRect(x0,y0,ww,wh);
   const sr=rand(331);for(let i=0;i<12;i++){const sx=x0+.05+sr()*(ww-.1),sy=y0+.07+sr()*(wh-.14),rad=.014+sr()*.02;g.fillStyle=sr()<.4?"rgba(200,225,255,.92)":"rgba(170,200,255,.64)";g.beginPath();g.arc(sx,sy,rad,0,6.2832);g.fill()}
   [[cx-.1,wy+.34,.1],[cx+.11,wy+.02,.078],[cx-.04,wy-.4,.062]].forEach(q=>{g.fillStyle="rgba(215,235,255,.8)";g.fillRect(q[0]-q[2],q[1]-.008,q[2]*2,.016);g.fillRect(q[0]-.008,q[1]-q[2],.016,q[2]*2)});
   g.strokeStyle="rgba(6,9,26,.9)";g.lineWidth=.045;g.beginPath();g.moveTo(cx,y0);g.lineTo(cx,yt);g.moveTo(x0,y0+.85);g.lineTo(x1,y0+.85);g.stroke();
   g.restore();
   g.strokeStyle="#0a0e28";g.lineWidth=.11;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0,y1);g.quadraticCurveTo(x0,yt,cx,yt);g.quadraticCurveTo(x1,yt,x1,y1);g.lineTo(x1,y0);g.closePath();g.stroke();
   g.strokeStyle="rgba(120,145,235,.42)";g.lineWidth=.028;g.stroke()}
  g.restore();

  /* 아치 테두리 돌(보서) */
  function ringPath(r){g.beginPath();g.moveTo(7-r,yb);g.lineTo(7-r,ys);g.arc(7,ys,r,Math.PI,0,true);g.lineTo(7+r,yb);g.closePath()}
  g.beginPath();g.moveTo(7-ow,yb);g.lineTo(7-ow,ys);g.arc(7,ys,ow,Math.PI,0,true);g.lineTo(7+ow,yb);g.closePath();g.moveTo(7-aw,yb);g.lineTo(7-aw,ys);g.arc(7,ys,aw,Math.PI,0,true);g.lineTo(7+aw,yb);g.closePath();
  {const og=g.createLinearGradient(7-ow,ys+ow,7+ow,yb);og.addColorStop(0,"#3d4a98");og.addColorStop(.5,"#2c3578");og.addColorStop(1,"#181e48");g.fillStyle=og;g.fill("evenodd")}
  g.save();g.beginPath();g.moveTo(7-ow,yb);g.lineTo(7-ow,ys);g.arc(7,ys,ow,Math.PI,0,true);g.lineTo(7+ow,yb);g.closePath();g.moveTo(7-aw,yb);g.lineTo(7-aw,ys);g.arc(7,ys,aw,Math.PI,0,true);g.lineTo(7+aw,yb);g.closePath();g.clip("evenodd");
  {g.strokeStyle="rgba(6,8,24,.85)";g.lineWidth=.03;
   for(let i=0;i<=11;i++){const a=Math.PI*i/11;g.beginPath();g.moveTo(7+Math.cos(a)*aw,ys+Math.sin(a)*aw);g.lineTo(7+Math.cos(a)*ow,ys+Math.sin(a)*ow);g.stroke()}
   for(let y=yb+.24;y<ys;y+=.32){g.beginPath();g.moveTo(7-ow,y);g.lineTo(7-aw,y);g.moveTo(7+aw,y);g.lineTo(7+ow,y);g.stroke()}
   for(let i=0;i<11;i++){const a=Math.PI*(i+.5)/11;g.fillStyle=(i%3===0)?"rgba(170,190,255,.10)":"rgba(0,0,16,.16)";g.beginPath();g.moveTo(7+Math.cos(a-.13)*aw,ys+Math.sin(a-.13)*aw);g.lineTo(7+Math.cos(a-.13)*ow,ys+Math.sin(a-.13)*ow);g.lineTo(7+Math.cos(a+.13)*ow,ys+Math.sin(a+.13)*ow);g.lineTo(7+Math.cos(a+.13)*aw,ys+Math.sin(a+.13)*aw);g.closePath();g.fill()}}
  g.restore();
  archPath(7,aw,yb);g.strokeStyle="rgba(170,190,255,.30)";g.lineWidth=.036;g.stroke();
  ringPath(ow);g.strokeStyle="rgba(2,3,10,.6)";g.lineWidth=.045;g.stroke();
  /* 정중앙 관석 + 다이아 룬 */
  {const kx=7,ky=ys+aw+band*.55;g.save();g.translate(kx,ys+aw+.02);g.beginPath();g.moveTo(-.2,0);g.lineTo(-.15,.25);g.lineTo(.15,.25);g.lineTo(.2,0);g.closePath();g.fillStyle="#414e9e";g.fill();g.strokeStyle="rgba(6,8,24,.8)";g.lineWidth=.03;g.stroke();g.restore();
   const rg=g.createRadialGradient(kx,ky,0,kx,ky,.42);rg.addColorStop(0,"rgba(150,190,255,.5)");rg.addColorStop(1,"rgba(150,190,255,0)");g.fillStyle=rg;g.fillRect(kx-.5,ky-.5,1,1);
   g.save();g.translate(kx,ky);g.rotate(Math.PI/4);g.fillStyle="#bcd2ff";g.fillRect(-.05,-.05,.1,.1);g.restore()}
  /* 창대 받침 */
  {const sx=ow+.22;const lg=g.createLinearGradient(0,yb+.06,0,yb-.34);lg.addColorStop(0,"#3a4590");lg.addColorStop(.4,"#232b62");lg.addColorStop(1,"#101534");g.fillStyle=lg;g.fillRect(7-sx,yb-.28,sx*2,.34);
   g.fillStyle="rgba(150,175,255,.35)";g.fillRect(7-sx,yb+.03,sx*2,.03);g.fillStyle="rgba(0,0,8,.55)";g.fillRect(7-sx,yb-.31,sx*2,.045);
   const sg=g.createLinearGradient(0,yb-.28,0,yb-.75);sg.addColorStop(0,"rgba(2,3,10,.5)");sg.addColorStop(1,"rgba(2,3,10,0)");g.fillStyle=sg;g.fillRect(7-sx+.1,yb-.75,sx*2-.2,.47)}

  /* 4) 돌기둥(부척) 두 곳: 베이 경계 0 과 14 (이어 붙이면 한 기둥) */
  function pillar(cx){
    let sh=g.createLinearGradient(cx-1.6,0,cx-.78,0);sh.addColorStop(0,"rgba(2,3,10,0)");sh.addColorStop(1,"rgba(2,3,10,.5)");g.fillStyle=sh;g.fillRect(cx-1.6,1.2,.82,7.5);
    sh=g.createLinearGradient(cx+.78,0,cx+1.6,0);sh.addColorStop(0,"rgba(2,3,10,.5)");sh.addColorStop(1,"rgba(2,3,10,0)");g.fillStyle=sh;g.fillRect(cx+.78,1.2,.82,7.5);
    function shaft(y0,y1,hw,c0,c1,c2){const lg=g.createLinearGradient(cx-hw,0,cx+hw,0);lg.addColorStop(0,c0);lg.addColorStop(.45,c1);lg.addColorStop(1,c2);g.fillStyle=lg;g.fillRect(cx-hw,y0,hw*2,y1-y0)}
    shaft(-2,1.28,1.02,"#3a4690","#262e66","#10153a");
    shaft(1.28,1.46,.93,"#4450a0","#2a3272","#131840");
    g.fillStyle="rgba(160,180,255,.3)";g.fillRect(cx-.93,1.44,1.86,.026);
    shaft(1.46,8.02,.74,"#303c80","#1f2758","#0b1030");
    [-.36,0,.36].forEach(dx=>{g.fillStyle="rgba(3,4,16,.55)";g.fillRect(cx+dx-.026,1.46,.052,6.56);g.fillStyle="rgba(150,175,255,.10)";g.fillRect(cx+dx+.026,1.46,.02,6.56)});
    for(let y=1.46+.36;y<8.02;y+=.36){g.fillStyle="rgba(3,4,16,.55)";g.fillRect(cx-.74,y-.014,1.48,.028);g.fillStyle="rgba(150,175,255,.09)";g.fillRect(cx-.74,y+.014,1.48,.014)}
    g.beginPath();g.moveTo(cx-.74,8.02);g.lineTo(cx+.74,8.02);g.lineTo(cx+.96,8.28);g.lineTo(cx-.96,8.28);g.closePath();g.fillStyle="#3a4690";g.fill();
    shaft(8.28,8.86,1.0,"#3a4690","#252d68","#10153a");
    for(let y=8.28+.28;y<8.86;y+=.3){g.fillStyle="rgba(3,4,16,.7)";g.fillRect(cx-1.0,y,2.0,.032);g.fillStyle="rgba(150,175,255,.12)";g.fillRect(cx-1.0,y+.032,2.0,.016)}
    shaft(8.86,9.1,1.08,"#4a58ac","#2e3780","#141a44");
    g.fillStyle="rgba(160,182,255,.35)";g.fillRect(cx-1.08,9.1-.024,2.16,.03);
    g.fillStyle="rgba(3,4,16,.7)";g.fillRect(cx-.74,7.98,1.48,.05);
  }
  pillar(0);pillar(14);

  /* 5) 둥근 천장: 볼트 리브 · 매달린 종유석 · 처마 돌띠 (천장선 y=8.78) */
  {const vg=g.createLinearGradient(0,8.8,0,12.5);vg.addColorStop(0,"#0f143a");vg.addColorStop(.3,"#090c28");vg.addColorStop(1,"#030414");g.fillStyle=vg;g.fillRect(-1,8.8,16,5.2);
   const Rc=rand(1177);for(let i=0;i<26;i++){const rx=-1+Rc()*16,ry=9.4+Rc()*3.2,rr=.5+Rc()*1.4;const rg=g.createRadialGradient(rx,ry,0,rx,ry,rr);const l=Rc()<.5?"rgba(40,52,120,.16)":"rgba(2,3,12,.34)";rg.addColorStop(0,l);rg.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=rg;g.fillRect(rx-rr,ry-rr,rr*2,rr*2)}}
  function rib(x0,x1,base,apex,w,col,col2){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,base);g.quadraticCurveTo((x0+x1)/2,apex*2-base,x1,base);g.stroke();g.strokeStyle=col2;g.lineWidth=w*.32;g.beginPath();g.moveTo(x0,base);g.quadraticCurveTo((x0+x1)/2,apex*2-base,x1,base);g.stroke()}
  rib(.25,13.75,9.16,11.5,.45,"#141a48","#2e3a82");
  rib(1.0,13.0,9.16,10.85,.22,"#121744","#26306e");
  [[7,3.5],[7,10.5]].forEach(q=>{g.strokeStyle="#182052";g.lineWidth=.14;g.beginPath();g.moveTo(7,11.32);g.lineTo(q[1],9.12);g.stroke()});
  {const bx=7,by=11.42;g.fillStyle="#232c68";g.beginPath();g.arc(bx,by,.36,0,6.2832);g.fill();g.strokeStyle="#4a5ab0";g.lineWidth=.045;g.beginPath();g.arc(bx,by,.27,0,6.2832);g.stroke();g.fillStyle="rgba(170,200,255,.75)";g.beginPath();g.arc(bx,by,.07,0,6.2832);g.fill()}
  /* 처마 돌띠 */
  {const cg=g.createLinearGradient(0,9.18,0,8.78);cg.addColorStop(0,"#2c367a");cg.addColorStop(.5,"#1d2456");cg.addColorStop(1,"#0c1030");g.fillStyle=cg;g.fillRect(-1,8.78,16,.42);
   g.fillStyle="rgba(150,175,255,.32)";g.fillRect(-1,9.15,16,.032);
   g.strokeStyle="rgba(4,5,18,.85)";g.lineWidth=.03;for(let x=.7;x<14;x+=.9){g.beginPath();g.moveTo(x,8.78);g.lineTo(x,9.16);g.stroke()}
   g.fillStyle="rgba(3,4,14,.85)";g.fillRect(-1,8.76,16,.036);
   const sb=g.createLinearGradient(0,8.78,0,8.3);sb.addColorStop(0,"rgba(2,3,12,.55)");sb.addColorStop(1,"rgba(2,3,12,0)");g.fillStyle=sb;g.fillRect(-1,8.3,16,.5)}
  /* 매달린 종유석(어두운 돌 이빨) — 처마 돌띠 아래에서 천장에 붙어 있다 */
  {const R2=rand(5521);for(let i=0;i<15;i++){const x=.95+i*.86+R2()*.32;if(R2()<.16)continue;const w=.2+R2()*.28,len=.22+R2()*R2()*.66,tip=8.78-len;
    g.beginPath();g.moveTo(x-w/2,8.80);g.quadraticCurveTo(x-w*.22,8.80-len*.55,x+.015,tip);g.quadraticCurveTo(x+w*.22,8.80-len*.55,x+w/2,8.80);g.closePath();
    const tg=g.createLinearGradient(0,8.80,0,tip);tg.addColorStop(0,"#161c48");tg.addColorStop(1,"#080b22");g.fillStyle=tg;g.fill();
    g.strokeStyle="rgba(125,150,238,.36)";g.lineWidth=.028;g.beginPath();g.moveTo(x-w/2+.015,8.80);g.quadraticCurveTo(x-w*.22,8.80-len*.55,x+.015,tip);g.stroke()}}

  /* 6) 바닥 경계: 아래로 녹아드는 어둠 */
  {const fg=g.createLinearGradient(0,1.4,0,-2);fg.addColorStop(0,"rgba(3,4,16,0)");fg.addColorStop(1,"rgba(2,3,12,.9)");g.fillStyle=fg;g.fillRect(-1,-2,16,3.4)}

  /* 7) 별가루 반짝임(고정) */
  g.setTransform(1,0,0,1,0,0);
  {const R3=rand(881);for(let i=0;i<24;i++){const x=R3()*W,y=H*((YMAX-(2.3+R3()*6.0))/16),r=2.0+R3()*2.2,a=.13+R3()*.24;const col=R3()<.32?"255,214,150":"170,196,255";
    const rg=g.createRadialGradient(x,y,0,x,y,r*3.2);rg.addColorStop(0,`rgba(${col},${a})`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.fillRect(x-r*3.2,y-r*3.2,r*6.4,r*6.4);
    g.fillStyle=`rgba(${col},${Math.min(.8,a*2)})`;g.fillRect(x-r*2.0,y-.8,r*4.0,1.6);g.fillRect(x-.8,y-r*2.0,1.6,r*4.0)}}

  const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping;tex.anisotropy=4;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;A.keepTex(tex);return tex;
}

/* ---------- 바닥·블록 재질: 꿈빛 남보라 석재 (인스턴스 타일 한 장에 벽돌결·윗면·빛웅덩이) ---------- */
function stoneBlockMat(o,key){const m=A.std({color:16777215,roughness:.88,metalness:.02,envMapIntensity:.22});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uV={value:o.v};sh.uniforms.uGap={value:o.gap};
    sh.uniforms.uTopA={value:o.topA};sh.uniforms.uTopB={value:o.topB};sh.uniforms.uTopHi={value:o.topHi};sh.uniforms.uMoss={value:o.moss};sh.uniforms.uWarm={value:o.warm};
    sh.uniforms.uPool={value:null};sh.uniforms.uW={value:200};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uV;uniform vec3 uGap;uniform vec3 uTopA;uniform vec3 uTopB;uniform vec3 uTopHi;uniform vec3 uMoss;uniform vec3 uWarm;uniform sampler2D uPool;uniform float uW;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));
vec3 cc;
if(an.y>0.62){/* 윗면: 밝은 판석 + 앞자락 밝은 테 + 이음매 */
  float h1=lh(vec2(floor(vLw.x),5.0));
  cc=mix(uTopA,uTopB,h1);
  float lip=smoothstep(0.28,0.56,vLw.z);
  cc=mix(cc,uTopHi,lip*(0.55+0.25*h1));
  cc=mix(cc,uTopB*0.82,smoothstep(-0.28,-0.58,vLw.z));
  float ex=abs(fract(vLw.x)-0.5);
  float seam=smoothstep(0.46,0.5,ex);
  cc=mix(cc,uGap,seam*0.8);
  cc*=0.94+0.12*lh(floor(vec2(vLw.x*15.0,vLw.z*11.0))+3.3);
  float mo=smoothstep(0.82,0.99,lh(vec2(floor(vLw.x),9.0)))*smoothstep(0.5,0.44,vLw.z)*smoothstep(0.42,0.5,ex);
  cc=mix(cc,uMoss,mo*0.4);
}else{/* 옆면: 두 켜 석재 블록 — 안쪽 면·빛/그늘 베벨·반점·균열로 벽돌 요철을 살린다 */
  vec2 q=an.x>an.z?vec2(vLw.z+31.0,vLw.y):vec2(vLw.x,vLw.y);
  float row=floor(q.y/0.5);
  float sx=q.x/0.5+lh(vec2(row,7.7))*0.5;
  vec2 id=vec2(floor(sx),row);
  vec2 lp=vec2((fract(sx)-0.5)*0.5,(fract(q.y/0.5+0.001)-0.5)*0.5);
  vec2 hs=vec2(0.25-0.026,0.25-0.026);
  float aa=max(0.011,length(fwidth(q))*0.8);
  float d=lbox(lp,hs,0.042);
  float ins=1.0-smoothstep(-aa,aa,d);
  float rv=lh(id+1.7);
  /* 돌마다 짙고 옅음·보랏빛 돌 섞기 (단색 판 느낌 없애기) */
  vec3 st=mix(uA,uB,rv);st=mix(st,uC,step(0.68,lh(id+4.9))*0.85);st=mix(st,uV,step(0.90,lh(id+8.1))*0.85);
  st*=0.84+0.34*lh(id+2.3);
  /* 베벨: 안쪽 면은 고르게, 가장자리 챔퍼는 위·왼쪽 밝고 아래·오른쪽 어두운 면 명암 */
  float faceT=lp.y/hs.y,faceS=-lp.x/hs.x;
  float dir=faceT*0.66+faceS*0.52;
  float cham=smoothstep(-0.095,0.0,d);
  st*=1.05+0.52*cham*clamp(dir,-1.0,1.0)-0.34*cham*clamp(-dir,0.0,1.0);
  /* 안쪽 면 가장자리 어두운 홈 선 + 위·왼쪽 림 하이라이트 */
  float line=1.0-smoothstep(0.0,0.026,abs(d+0.072));
  st*=1.0-0.30*line;
  st+=mix(uC,uTopHi,0.30)*line*smoothstep(0.15,0.85,dir)*0.42;
  /* 안쪽 돌결: 가로 결 + 미세 반점 */
  float gr=sin(lp.y*62.0+id.x*1.9+lh(id+3.0)*6.0)*0.5+0.5;st*=0.93+0.12*gr;
  float pt=lh(floor(lp*vec2(27.0,27.0))+id*3.7);st*=1.0+0.15*(step(0.84,pt)-0.40);
  /* 드문 돌의 이가 간 균열 */
  float cr=step(0.80,lh(id+21.0))*smoothstep(-0.015,-0.06,d);
  float cxv=abs(fract(lp.x*3.4+lp.y*2.5+lh(id+5.0)*3.0)-0.5);
  st=mix(st,st*0.50,smoothstep(0.475,0.5,cxv)*cr);
  /* 이끼 얼룩 (드물게) */
  st=mix(st,uMoss,step(0.90,lh(id+33.0))*smoothstep(-0.02,0.03,d)*0.32);
  cc=mix(uGap,st,ins);
}
/* 횃불 빛웅덩이(1D 풀 텍스처): 바닥 쪽에 따뜻하게 번짐 — 추가 조명 0 */
float pl=texture2D(uPool,vec2(clamp(vLw.x/uW,0.003,0.997),0.5)).r;
float ty=exp(-pow((vLw.y-2.6)/2.2,2.0));
cc+=uWarm*pl*ty*(0.10+0.17*smoothstep(0.2,0.8,an.y));
diffuseColor.rgb*=cc;}`)};
  m.customProgramCacheKey=()=>"e2stone_"+(key||"a");return m}

/* ---------- 이동 발판: 꿈빛 석판 + 호박·하늘 룬 ---------- */
function moverTex(){const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"#3c4a9c");gr.addColorStop(.2,"#2f3a80");gr.addColorStop(.75,"#20285e");gr.addColorStop(1,"#10153a");g.fillStyle=gr;g.fillRect(0,0,256,64);
  /* 윗면 밝은 자락 */
  g.fillStyle="#aebfff";g.fillRect(0,0,256,3);g.fillStyle="#6d80dc";g.fillRect(0,3,256,6);
  /* 돌 이음매 */
  const R=rand(31);[64,128,192].forEach(x=>{g.fillStyle="rgba(6,8,26,.72)";g.fillRect(x-1,0,2,64);g.fillStyle="rgba(150,175,255,.14)";g.fillRect(x+1,4,1,58)});
  for(let i=0;i<46;i++){g.fillStyle=R()<.5?"rgba(0,0,12,.22)":"rgba(150,175,255,.10)";g.fillRect(R()*256,8+R()*52,2+R()*7,1+R()*2)}
  /* 가운데 별 룬 + 좌우 화살표 룬 (호박빛) */
  g.save();g.translate(128,33);g.rotate(Math.PI/4);g.fillStyle="#ffd27a";g.fillRect(-11,-11,22,22);g.fillStyle="#fff1c4";g.fillRect(-6,-6,12,12);g.restore();
  g.fillStyle="rgba(255,210,122,.85)";[40,216].forEach(x=>{g.beginPath();g.moveTo(x-10,33);g.lineTo(x+10,33);g.lineTo(x+2,25);g.moveTo(x+10,33);g.lineTo(x+2,41);g.lineWidth=3.2;g.strokeStyle="rgba(255,210,122,.85)";g.stroke()});
  /* 밑단 어둠 */
  g.fillStyle="rgba(3,4,16,.65)";g.fillRect(0,58,256,6);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return t}

/* ---------- 월드: 벽·천장 배경과 빛 ---------- */
function world(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,t:0,unif:[]};
  W3.far.visible=false;

  /* 횃불 위치 → 빛웅덩이 (벽·바닥 셰이더가 나눠 읽는다) */
  S.poolTex=poolTex(L,L.wtorches.map(t=>[t.x,0.95,1]));

  /* 벽면(절차적 캔버스) — 베이 14칸 주기, 아치 중심이 횃불 자리와 일치 */
  const tex=buildWallCanvas();S.wallTex=tex;
  const x0=-44,x1=L.W+44,yb=-2,yt=14,hgt=yt-yb,cx=(x0+x1)/2,cy=(yb+yt)/2;
  const geo=new T.PlaneGeometry(x1-x0,hgt,1,1);
  {const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++){const wx=pos.getX(i)+cx,wy=pos.getY(i)+cy;uv.setXY(i,(wx+0.5)/14,(wy-yb)/16)}uv.needsUpdate=true}
  const U={uMap:{value:tex},uPool:{value:S.poolTex},uW:{value:L.W},uT:{value:0},uWarm:{value:lin(PAL.warm)},uCool:{value:lin(PAL.cool)}};
  S.unif.push(U.uT);
  const wallMat=new T.ShaderMaterial({uniforms:U,depthWrite:true,
    vertexShader:"varying vec2 vUv;varying vec3 vLw;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vLw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform sampler2D uMap;uniform sampler2D uPool;uniform float uW;uniform float uT;uniform vec3 uWarm;uniform vec3 uCool;varying vec2 vUv;varying vec3 vLw;
void main(){vec4 tx=texture2D(uMap,vUv);vec3 c=pow(tx.rgb,vec3(2.2));
float pl=texture2D(uPool,vec2(clamp(vLw.x/uW,0.003,0.997),0.5)).r;
float tw=0.86+0.14*sin(uT*2.2+vLw.x*0.8+sin(vLw.x*1.7)*1.3);
float vf=exp(-pow((vLw.y-6.3)/1.55,2.0));
float core=exp(-pow((vLw.y-6.25)/0.72,2.0));
c+=uWarm*pl*(vf*0.21+core*0.29)*tw;
c+=uCool*smoothstep(8.8,11.5,vLw.y)*0.045;
gl_FragColor=vec4(c,1.0);
#include <encodings_fragment>
}`});
  const wall=new T.Mesh(geo,wallMat);wall.name="e2look";wall.position.set(cx,cy,-1.75);wall.frustumCulled=false;wall.renderOrder=-30;W3.group.add(wall);S.wall=wall;

  /* 꿈가루: 천천히 떠오르는 작은 빛알 (남보라·호박) */
  {const nM=low?36:84,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM),ph=new Float32Array(nM),R=rand(4471);
   const cols=["#9fb4ff","#ffd28a","#c9a8ff","#8fd0e8","#ffe8b8"].map(lin);
   for(let i=0;i<nM;i++){const x=-8+R()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=2.2+R()*8.4;pos[i*3+2]=-1.25+R()*.75;const c=cols[(R()*cols.length)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;vel[i]=.0035+R()*.0055;ph[i]=R()*6.28}
   const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
   const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.30,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
   p.name="e2look";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;S.moteP=ph}
}

/* ---------- 발판·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M;
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 바닥·고체 블록: 꿈빛 남보라 석재 */
  const floorM=stoneBlockMat({a:V("#1b2550"),b:V("#232d5e"),c:V("#2d3a70"),v:V("#2e2766"),gap:V("#030414"),topA:V("#2b366c"),topB:V("#242f5e"),topHi:V("#6e82da"),moss:V("#2f6f8a"),warm:V("#e6913e")},"floor");
  /* 깨지는 벽돌: 보랏빛 꿈돌 */
  const brickM=stoneBlockMat({a:V("#332c74"),b:V("#3e358a"),c:V("#4f45a2"),v:V("#5f3f96"),gap:V("#0c0822"),topA:V("#5549ac"),topB:V("#463c98"),topHi:V("#9a8fe8"),moss:V("#4a80b8"),warm:V("#ffa050")},"brick");
  S.mats=[floorM,brickM];
  const oldBrick=W3.brickMat;
  W3.group.traverse(o=>{if(o.name==="e2look")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=floorM;return}
      if(o===W3.capMesh){o.visible=false;return}
      if(o.geometry.type==="BoxGeometry")o.visible=false;return}});
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===oldBrick)m.material=brickM}
  W3.brickMat=brickM;
  /* 빛웅덩이 텍스처를 바닥·벽돌 재질에 연결 */
  const bindPool=m=>{if(m&&m.userData&&m.userData.sh){const u=m.userData.sh.uniforms;u.uPool.value=S.poolTex;u.uW.value=L.W}};
  bindPool(floorM);bindPool(brickM);

  /* 움직이는 발판: 꿈빛 석판 + 호박 룬 (어둠 속에서도 또렷하게) */
  const movT=moverTex();
  const movM=A.std({color:16777215,map:movT,emissive:16777215,emissiveMap:movT,emissiveIntensity:.34,roughness:.82,metalness:.02,envMapIntensity:.2});
  const goldM=A.std({color:0xe8b354,roughness:.4,metalness:.4,envMapIntensity:.5});
  const auraT=glowTex();
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;
    try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}
    mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh){c.material=goldM;try{c.geometry=new T.BoxGeometry(.08,.30,1.12)}catch(e){}}});
    /* 발판 뒤 은은한 꿈빛 오라 (같이 움직이는 자식 스프라이트) */
    try{const sp=new T.Sprite(new T.SpriteMaterial({map:auraT,color:lin("#9fb2ff"),transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}));sp.scale.set(m.w*1.35,1.25,1);sp.position.set(0,-.04,-.05);mesh.add(sp)}catch(e){}
  });

  /* 횃불 둘레 가짜 빛웅덩이(글로우 Points) — 추가 PointLight 없음 */
  {const ws=L.wtorches||[];if(ws.length){const pos=new Float32Array(ws.length*3),col=new Float32Array(ws.length*3),w=lin("#ffb866");
    ws.forEach((t,i)=>{pos[i*3]=t.x;pos[i*3+1]=t.y+.30;pos[i*3+2]=-1.22;col[i*3]=w.r;col[i*3+1]=w.g;col[i*3+2]=w.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const hp=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:3.3,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
    hp.name="e2look";hp.frustumCulled=false;S.group.add(hp);S.halo=hp}}
  /* 횃불 실광원(기존 5개 풀)은 앞쪽으로 당겨 바닥·캐릭터를 더 따뜻하게 */
  W3.lightSpots.forEach(s=>{if(s.col===16748608){s.z=0.35;s.i=2.45}});

  /* 플레이어 접지 그림자 (기존 블롭 위에 더 넓고 부드럽게) */
  {const sh=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,depthTest:false,opacity:.6}));
   sh.name="e2look";sh.renderOrder=1;sh.visible=false;A.scene.add(sh);S.pshadow=sh}

  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.bg);A.scene.fog.color.copy(lin(PAL.fog));light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#c2ccff"));LT.moon.intensity=.92;
  LT.hemi.color.copy(lin("#6d79d6"));LT.hemi.groundColor.copy(lin("#2a2348"));LT.hemi.intensity=.58;
  LT.amb.color.copy(lin("#5f66b8"));LT.amb.intensity=.30;
  LT.key.color.copy(lin("#ffd9a8"));LT.key.intensity=.42;
  LT.rim.color.copy(lin("#a9b8ff"));LT.rim.intensity=1.05;
  A.renderer.toneMappingExposure=.98}

/* 바닥 높이 읽기 (플레이어 그림자용) */
function floorUnder(L,x,y){const xi=Math.floor(x);if(xi<0||xi>=L.W)return -999;for(let yy=Math.min(L.H-1,Math.floor(y-0.01));yy>=0;yy--){const v=L.t[yy*L.W+xi];if(v>=1&&v<=6)return yy+1}return -999}

/* 매 화면: 빛·안개·꿈가루·그림자 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();
  S.t+=1/60;const t=S.t;for(let i=0;i<S.unif.length;i++)S.unif[i].value=t;
  const cx=A.camera.position.x,cy=A.camera.position.y;
  if(S.halo)S.halo.material.opacity=.31+.06*Math.sin(t*5.1)+.03*Math.sin(t*12.7);
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV,bx=S.moteX,ph=S.moteP;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];a[i*3]+=Math.sin(t*.6+ph[i])*.0018;if(a[i*3+1]>10.9)a[i*3+1]=2.0;if(a[i*3]>cx+26)a[i*3]-=52;if(a[i*3]<cx-26)a[i*3]+=52}
    S.motes.geometry.attributes.position.needsUpdate=true}
  /* 플레이어 접지 그림자 */
  {const sh=S.pshadow,L=A.L,pl=A.pl;if(sh){if(pl&&L&&A.state!=="map"){let gy=floorUnder(L,pl.x,pl.y);if(pl.ground&&gy<pl.y-0.2)gy=pl.y;if(gy<-50){sh.visible=false}else{const h=Math.max(0,pl.y-gy);if(h>4.5){sh.visible=false}else{sh.visible=true;sh.position.set(pl.x,gy+.055,0.30);const s=Math.max(.55,1-h*.10);sh.scale.set(1.24*s,1,.82*s);sh.material.opacity=.58*Math.max(.25,1-h*.2)}}}else sh.visible=false}}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+9;A.scene.fog.far=cam.d+58;A.scene.fog.color.copy(lin(PAL.fog))}
const GRADE={tint:[.985,.998,1.06],sat:1.08,con:1.04,vig:.22,bl:.18,th:.94,lift:[.002,.003,.012]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 깜깜한 성벽 풍경만 맡는다 */
const api={on,world,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
if(window.__BA_DEBUG)window.__LOOK_E2_DBG={wall:()=>WALL_CV,m:()=>S&&S.wall,pool:()=>S&&S.poolTex};
return api}

window.JUMPLOOK_E2=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const E2=make(A);
  return {
    on:d=>isDarkWall(d)?E2.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isDarkWall(d))E2.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isDarkWall(d)){try{m1.after&&m1.after(d)}catch(e){}E2.after(d)}else{E2.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();E2.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return E2.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return E2.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return E2.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}E2.mood&&E2.mood(k)},
    state:()=>E2.state()||(m1.state?m1.state():null)
  };
};
})();
