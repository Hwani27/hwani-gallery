/* 지금 바로 점프 — 월드 3 (3-1 크레용 언덕 · 3-2 크레용 호수 · 3-3 장난감 마을 · 3-4 낙서 로봇의 놀이터) 바닥 전용 새 그림체 (기본 켜짐 · ?look=off/?look=0/?look=classic 이면 예전 그림체)
   - 배경 복귀: 하늘·언덕·소품·구름·해·장식은 원작 buildCrayon58 가 그대로 그린다.
     이 모듈은 배경·하늘·조명·안개·색보정·주인공 옷을 만들거나 바꾸지 않는다.
   - 바닥/발판만 유지: 모눈종이 블록 · 크레용 덮개 · 종이별 싹 · 크레용 벽돌 · 움직이는 발판 · (3-2) 지워지는 발판·거품 웅덩이 · 끝 문.
   - on(def)은 일부러 false 를 돌려준다 → buildWorld 가 원작 경로(buildCrayon58 + atmo7)를 그대로 타고, after(def)에서 바닥만 덮어쓴다.
   - ?look=off (?look=0 · ?look=classic 도 같음) 이면 아무것도 감싸지 않는다 → 예전 그림체 그대로다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - #432(3-1) · #436(3-2) · #439(3-4) · #442(3-3) 의 바닥 스타일을 하나로 묶은 통합 모듈. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=true;try{const lk=new URLSearchParams(location.search).get("look");ON=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};
const NAME="skylookW3";

const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const texs={};

/* ---------- 스테이지별 바닥 설정 (기존 3-1·3-2·3-3·3-4 PR 색감 그대로) ---------- */
const S3={
  "3-1":{block:{a:"#ffd6a8",b:"#ffbd84",c:"#ffe072",line:"#a8523f"},blockMode:"crayon",
    cap:"wave",capCol:["#8edb88","#67bf7a","#c6f1b0","#4ea465"],
    brick:"apricot",mover:"rainbow",trim:"#b06a9a",
    sprout:{prob:.4,rand:37,glow:.2,cols:["#ffd451","#ff9ec4","#8fd0ff","#b79cf0","#ffa45c","#fff6e0"]},
    exit:"star"},
  "3-2":{block:{a:"#c4f0e4",b:"#9fe0d0",c:"#ffe9a0",line:"#2f7a8f"},blockMode:"crayon",
    cap:"wave",capCol:["#93e6d3","#64c9b8","#cdfaf0","#48a899"],
    brick:"sky",mover:"wave",trim:"#3f7da6",eraser:true,pools:true,
    sprout:{prob:.36,rand:37,glow:.2,cols:["#ffd451","#ff9ec4","#8fd0ff","#b79cf0","#ffa45c","#fff6e0"]},
    exit:"star"},
  "3-3":{block:{a:"#ffd6a8",b:"#ffbd84",c:"#ffe072",line:"#a8523f"},blockMode:"crayon",
    cap:"wave",capCol:["#8edb88","#67bf7a","#c6f1b0","#4ea465"],
    brick:"apricot",mover:"rainbow",trim:"#b06a9a",wheel:true,
    sprout:{prob:.4,rand:37,glow:.2,cols:["#ffd451","#ff9ec4","#8fd0ff","#b79cf0","#ffa45c","#fff6e0"]},
    exit:"portal"},
  "3-4":{block:{a:"#fff3d6",b:"#d6ecff",c:"#ffe1c8",d:"#e7dcff",line:"#38578f",grid:"#6f9bd6"},blockMode:"grid",
    cap:"zigzag",capCol:["#8ff0d0","#b0f8e2","#56c2b0","#ffe27a","#3fa094"],
    brick:"gridsky",mover:"chevron",trim:"#8a5a3a",
    sprout:{prob:.34,rand:41,glow:.22,cols:["#ffd451","#ff8fbf","#6fd8ff","#9af27f","#ff9f5c","#fff6e0"]},
    exit:"gears"}
};
const isW3=def=>!!def&&Object.prototype.hasOwnProperty.call(S3,def.id);

/* ---------- 모양 만들기 (기존 월드 3 모듈과 같은 합치기·칠하기) ---------- */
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
function tint(src,hex,sh){const g=src.index?src.toNonIndexed():src;const c=lin(hex),n=g.attributes.position.count,arr=new Float32Array(n*3),k=sh===undefined?1:sh;
  for(let i=0;i<n;i++){arr[i*3]=c.r*k;arr[i*3+1]=c.g*k;arr[i*3+2]=c.b*k}g.setAttribute("color",new T.BufferAttribute(arr,3));return g}

/* 종이별: 가운데가 살짝 솟은 다섯 꼭짓점 종이 접기 별 (앞·뒤 면) */
function starGeo(R){const N=10,r=R*.46,P=[];for(let i=0;i<N;i++){const a=Math.PI/2+i*6.2832/N,rr=i%2?r:R;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}
  const pos=[],col=[];const tri=(a,b,c,sh)=>{pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++)col.push(sh,sh,sh)};
  for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N];tri([0,0,R*.11],[p[0],p[1],0],[q[0],q[1],0],.95);tri([0,0,-R*.11],[q[0],q[1],0],[p[0],p[1],0],.76)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}

/* 발판 윗면 덮개: 물결 가장자리(3-1·3-2·3-3) / 지그재그 크레용 가장자리(3-4) */
function capGeo(mode,col,v){
  const pos=[],nor=[],colA=[],idx=[],c=new T.Color;
  if(mode==="zigzag"){
    const top=lin(col[0]),top2=lin(col[1]),back=lin(col[2]),lip=lin(col[3]),low=lin(col[4]);
    const NX=16,tooth=x=>{const a=[[4,1,.11],[3,2,.13],[5,1,.095]][v];const u=x*a[0]+a[1]*.25;const saw=Math.abs((u-Math.floor(u))*2-1);return .05+a[2]*(0.32+0.98*saw)};
    for(let i=0;i<=NX;i++){const x=i/NX,d=tooth(x),tp=(Math.floor(x*4+v)%2)?top:top2;
      [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,tp],[.3,.055,0,1,0,tp],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,tp],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);colA.push(c.r,c.g,c.b)})}
    for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  }else{
    const top=lin(col[0]),back=lin(col[1]),lip=lin(col[2]),low=lin(col[3]);
    const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
    for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
      [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);colA.push(c.r,c.g,c.b)})}
    for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  }
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(colA,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 3-2 거품 웅덩이 도우미 (갈대·연꽃·연잎·종이배·종이 오리) ---------- */
function reedGeo(){const ps=[];
  ps.push(paint(new T.CylinderGeometry(.022,.032,1.05,4,1).translate(0,.525,0),"#5aab86","#8fd8b0",0,1.05));
  const hd=new T.CylinderGeometry(.055,.05,.27,6,1);hd.translate(0,1.12,0);ps.push(paint(hd,"#9a6a3c","#c48e56",.985,1.255));
  [[.13,.52,.22],[-.11,.74,-.2]].forEach(([x,y,rz])=>{const g=new T.ConeGeometry(.045,.62,4,1);g.scale(1,1,.4);g.rotateZ(rz);g.translate(x,y,0);ps.push(paint(g,"#5fb389","#a8e6c0",y-.31,y+.31))});
  return merge(ps)}
function lotusGeo(){const ps=[];
  for(let i=0;i<7;i++){const a=i/7*6.2832;const g=new T.SphereGeometry(.16,6,4);g.scale(1.25,.5,.62);g.rotateY(a);g.translate(Math.cos(a)*.2,.04+(i%2?.012:0),Math.sin(a)*.2);ps.push(paint(g,"#ff7fb2","#ffe6f0",-.06,.14))}
  const c=new T.SphereGeometry(.075,6,4);c.scale(1,.62,1);c.translate(0,.075,0);ps.push(paint(c,"#ffd451","#fff3b0",0,.13));
  return merge(ps)}
function padGeo(r){return paint(new T.CylinderGeometry(r,r,.02,10,1).translate(0,.01,0),"#5fbf8f","#a8e6ad",0,.02)}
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
function duckGeo(wing){const ps=[];
  let g=new T.SphereGeometry(.24,8,6);g.scale(1.25,.8,.9);g.translate(0,.16,0);ps.push(paint(g,"#eff8ff","#ffffff",0,.4));
  g=new T.SphereGeometry(.14,7,5);g.translate(.24,.42,0);ps.push(paint(g,"#e8f3fb","#ffffff",.28,.56));
  g=new T.ConeGeometry(.06,.15,5,1);g.rotateZ(-Math.PI/2);g.translate(.42,.41,0);ps.push(paint(g,"#ff9a4a","#ffc27a",.33,.48));
  g=new T.SphereGeometry(.14,6,4);g.scale(1.3,.55,.5);g.rotateZ(-.3);g.translate(-.06,.2,.13);ps.push(paint(g,wing,wing,.05,.3));
  g=new T.SphereGeometry(.024,5,4);g.translate(.33,.47,.105);ps.push(paint(g,"#2b2b3a","#2b2b3a",.44,.5));
  return merge(ps)}

/* ---------- 3-4 끝 문 도우미 (크레용 톱니바퀴·태엽 열쇠) ---------- */
function gearGeo(teeth,R,thick,main,mid,hi){const parts=[];
  let g=new T.CylinderGeometry(R*.86,R*.86,thick,Math.max(16,teeth*2),1);g.rotateX(Math.PI/2);parts.push(tint(g,main));
  for(let i=0;i<teeth;i++){const a=i/teeth*6.2832,w=2*R*Math.sin(Math.PI/teeth)*.58,h=R*.32;
    g=new T.BoxGeometry(w,h,thick);g.translate(0,R*.88+h*.45,0);g.rotateZ(a);parts.push(tint(g,main,.94))}
  g=new T.CylinderGeometry(R*.54,R*.54,thick*.5,20,1);g.rotateX(Math.PI/2);g.translate(0,0,thick*.42);parts.push(tint(g,mid));
  g=new T.CylinderGeometry(R*.19,R*.19,thick*.95,14,1);g.rotateX(Math.PI/2);parts.push(tint(g,hi));
  for(let i=0;i<5;i++){const a=i/5*6.2832+.3;g=new T.BoxGeometry(R*.1,R*.4,thick*.45);g.translate(0,R*.33,thick*.42);g.rotateZ(a);parts.push(tint(g,hi,.96))}
  return merge(parts)}
function keyGeo(){const parts=[];
  let g=new T.CylinderGeometry(.1,.14,1.5,8,1);g.translate(0,.75,0);parts.push(paintStops(g,[[0,"#e0a52e"],[1.2,"#ffd24a"],[1.5,"#ffe680"]]));
  g=new T.CylinderGeometry(.24,.24,.16,10,1);g.translate(0,1.42,0);parts.push(tint(g,"#e8a83a"));
  g=new T.TorusGeometry(.4,.115,8,16);g.translate(-.34,2.06,0);parts.push(tint(g,"#ffd24a"));
  g=new T.TorusGeometry(.4,.115,8,16);g.translate(.34,2.06,0);parts.push(tint(g,"#ffd24a"));
  g=new T.SphereGeometry(.17,8,6);g.translate(0,1.86,0);parts.push(tint(g,"#fff1b0"));
  return merge(parts)}

/* ---------- 3-3 끝 문: 고해상도 크레용 무지개 문 그림(캔버스 스프라이트, 끝 문 전용) ---------- */
const INK="#2b2118",TAU=Math.PI*2;
const mul=(hx,f)=>{const n=parseInt(hx.slice(1),16),r=Math.min(255,Math.round((n>>16&255)*f)),g2=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));return"rgb("+r+","+g2+","+b+")"};
const bbox=pts=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]});return{x0,y0,x1,y1}};
const ellP=(cx,cy,rx,ry,n,R,j)=>{n=n||22;const a=[];for(let i=0;i<n;i++){const t=i/n*TAU,k=(j===0?1:1+(R()-.5)*(j===undefined?.045:j));a.push([cx+Math.cos(t)*rx*k,cy+Math.sin(t)*ry*k])}return a};
function pathC(g,pts,close,rnd,j){g.beginPath();const P=close?pts.concat([pts[0]]):pts;let first=true;
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/20));for(let k=i?1:0;k<=n;k++){const t=k/n;let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(j&&k&&k<n){x+=(rnd()-.5)*2*j;y+=(rnd()-.5)*2*j}if(first){g.moveTo(x,y);first=false}else g.lineTo(x,y)}}
  if(close)g.closePath()}
function ink(g,pts,close,lw,rnd,col){g.save();g.strokeStyle=col||INK;g.lineCap="round";g.lineJoin="round";
  for(let p=0;p<2;p++){g.lineWidth=lw*(p?.5:1);g.globalAlpha=p?.55:.96;pathC(g,pts,close,rnd,lw*.3);g.stroke()}g.restore()}
function hatch(g,b,col,ang,step,lw,alpha,rnd){const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,Rr=Math.hypot(b.x1-b.x0,b.y1-b.y0)/2+lw,ca=Math.cos(ang),sa=Math.sin(ang);
  g.save();g.strokeStyle=col;g.lineCap="round";g.globalAlpha=alpha;g.lineWidth=lw;
  for(let d=-Rr;d<=Rr;d+=step*(.8+rnd()*.4)){g.beginPath();let pen=false;const n=Math.max(3,Math.round(Rr/20));
    for(let k=0;k<=n;k++){const u=-Rr+2*Rr*k/n;if(rnd()<.07){pen=false;continue}const x=cx+ca*u-sa*d+(rnd()-.5)*lw*1.1,y=cy+sa*u+ca*d+(rnd()-.5)*lw*1.1;if(pen)g.lineTo(x,y);else{g.moveTo(x,y);pen=true}}
    g.stroke()}
  g.restore()}
function fillC(g,pts,col,o){o=o||{};const rnd=o.rnd,R=o.rnd,b=bbox(pts);
  g.save();pathC(g,pts,true,rnd,.7);g.clip();
  const lw=o.lw||Math.max(4,Math.min(18,(b.x1-b.x0+b.y1-b.y0)/30));
  const gr=g.createLinearGradient(0,b.y0,0,b.y1);gr.addColorStop(0,mul(col,1.10));gr.addColorStop(.55,col);gr.addColorStop(1,mul(col,.92));g.fillStyle=gr;g.fillRect(b.x0-2,b.y0-2,b.x1-b.x0+4,b.y1-b.y0+4);
  hatch(g,b,o.hi||mul(col,1.24),-.62,lw*1.9,lw*1.05,.46,R);
  hatch(g,b,o.shade||mul(col,.70),-.62,lw*2.3,lw*.95,.36,R);
  if(o.tooth!==0){const n=Math.round((b.x1-b.x0)*(b.y1-b.y0)/(o.tooth||520));g.fillStyle=o.paper||"rgba(255,249,236,.8)";for(let i=0;i<n;i++){const s=1+rnd()*2.4;g.fillRect(b.x0+rnd()*(b.x1-b.x0),b.y0+rnd()*(b.y1-b.y0),s,s*.8)}}
  g.restore();
  if(o.line!==0)ink(g,pts,true,o.olw||lw*.95,rnd,o.lineCol)}
function starPts(cx,cy,r,rot){const P=[];for(let i=0;i<10;i++){const a=(rot||-Math.PI/2)+i*Math.PI/5,rr=i%2?r*.46:r;P.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr])}return P}
function drawPortal(g,w,h,R){const cx=w*.5,cy=h*.8,C=["#ff4a3a","#ff9a2a","#ffd23a","#4fc85a","#3f8ae8","#a45ae0"];
  for(let k=0;k<6;k++){const r1=w*.45-k*w*.05,r0=r1-w*.046;const pts=[];for(let i=0;i<=30;i++){const a=Math.PI+(i/30)*Math.PI;pts.push([cx+Math.cos(a)*r1,cy+Math.sin(a)*r1])}for(let i=30;i>=0;i--){const a=Math.PI+(i/30)*Math.PI;pts.push([cx+Math.cos(a)*r0,cy+Math.sin(a)*r0])}fillC(g,pts,C[k],{rnd:R,lw:w*.02,olw:w*.017,tooth:420})}
  fillC(g,ellP(cx,cy,w*.16,w*.16,20,R),"#fff6d8",{rnd:R,hi:"#ffffff",shade:"#ffe1a8",lw:w*.02,olw:w*.016});
  fillC(g,starPts(cx,cy-w*.08,w*.075,-Math.PI/2),"#ffd23a",{rnd:R,lw:w*.03,olw:w*.02,tooth:0});
  fillC(g,starPts(w*.17,h*.72,w*.04,-Math.PI/2+.3),"#ffd23a",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});
  fillC(g,starPts(w*.84,h*.68,w*.035,-Math.PI/2-.2),"#ff9ec4",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});
  [[w*.2,h*.82],[w*.8,h*.82]].forEach(([x,y])=>{fillC(g,ellP(x,y,w*.075,w*.045,16,R),"#fffdf6",{rnd:R,shade:"#bcd6ee",lw:w*.022,olw:w*.018,tooth:0})});}

/* ---------- 재질·텍스처·그리기 (A 를 받는 창고) ---------- */
function make(A){
  let cur=null;

  function keepTex(t){A.keepTex(t);return t}
  function glowTex(){if(texs.glow)return texs.glow;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
    q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,245,200,.7)");q.addColorStop(1,"rgba(255,220,140,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return texs.glow=keepTex(t)}
  function haloTex(){if(texs.halo)return texs.halo;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
    q.addColorStop(0,"rgba(255,250,220,1)");q.addColorStop(.4,"rgba(255,240,180,.55)");q.addColorStop(1,"rgba(255,220,140,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return texs.halo=keepTex(t)}
  function portalTex(){if(texs.portal)return texs.portal;const W=400,H=480;
    const tc=document.createElement("canvas");tc.width=W;tc.height=H;const tg=tc.getContext("2d");drawPortal(tg,W,H,rand(731+7*97+W));
    const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
    if(typeof g.filter==="string"){g.save();g.filter="brightness(0) saturate(0) opacity(0.22) blur("+Math.max(2,Math.round(W*.011))+"px)";g.drawImage(tc,Math.round(W*.014),Math.round(H*.018));g.restore()}
    g.drawImage(tc,0,0);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return texs.portal=keepTex(t)}

  /* 모눈종이 블록 셰이더: 크레용 빗금·종이 결·손그림 테두리 (+ 3-4 는 4x4 모눈 격자) */
  function blockMat(o,mode){const m=A.std({color:16777215,roughness:.96,envMapIntensity:.12,flatShading:true});m.extensions={derivatives:true};
    if(mode==="grid"){
      m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uD={value:o.d};sh.uniforms.uL={value:o.line};sh.uniforms.uG={value:o.grid};
        sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
        sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uD;uniform vec3 uL;uniform vec3 uG;\nfloat h31(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}\nfloat n31(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h31(i),h31(i+vec2(1.0,0.0)),f.x),mix(h31(i+vec2(0.0,1.0)),h31(i+vec2(1.0,1.0)),f.x),f.y);}`).replace("#include <color_fragment>",`#include <color_fragment>\n{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);\nvec2 id=floor(q);vec2 f=fract(q);\nvec3 base=mix(uA,uB,h31(id+1.3));base=mix(base,uC,step(0.70,h31(id+7.7))*0.7);base=mix(base,uD,step(0.87,h31(id+3.1))*0.6);base*=0.93+0.12*h31(id+13.1);\nfloat ang=h31(id+21.0)*.9-.45;vec2 dq=vec2(cos(ang)*q.x-sin(ang)*q.y,sin(ang)*q.x+cos(ang)*q.y);\nfloat st=sin(dq.y*44.0+h31(vec2(id.x,floor(dq.y*7.0)))*6.28)*smoothstep(.25,.55,n31(q*11.0+3.0));\nbase*=1.0+0.05*st;\nvec2 gq=f*4.0;vec2 gf=abs(fract(gq+0.5)-0.5)/4.0;float gd=min(gf.x,gf.y);\nfloat gline=1.0-smoothstep(0.010,0.026,gd);\nbase=mix(base,uG,gline*0.72);\nbase*=0.955+0.085*h31(floor(q*130.0));\nvec2 e=vec2(.5)-abs(f-0.5);float ed=min(e.x,e.y);float wob=(n31(q*23.0)-.5)*.018;\nfloat ln=1.0-smoothstep(.028,.055+wob,ed);base=mix(base,uL,ln*.85);\nfloat rim=smoothstep(.15,.08,ed)*(1.0-ln);base=mix(base,vec3(1.0),rim*.28);\ndiffuseColor.rgb*=base;}`)};m.customProgramCacheKey=()=>"lookgrid34";
    }else{
      m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uL={value:o.line};
        sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
        sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uL;\nfloat h31(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}\nfloat n31(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h31(i),h31(i+vec2(1.0,0.0)),f.x),mix(h31(i+vec2(0.0,1.0)),h31(i+vec2(1.0,1.0)),f.x),f.y);}`).replace("#include <color_fragment>",`#include <color_fragment>\n{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);\nvec2 id=floor(q);vec2 f=fract(q);\nvec3 base=mix(uA,uB,h31(id+1.3));base=mix(base,uC,step(0.74,h31(id+7.7))*0.6);base*=0.92+0.14*h31(id+13.1);\nfloat ang=h31(id+21.0)*.9-.45;vec2 dq=vec2(cos(ang)*q.x-sin(ang)*q.y,sin(ang)*q.x+cos(ang)*q.y);\nfloat st=sin(dq.y*44.0+h31(vec2(id.x,floor(dq.y*7.0)))*6.28)*smoothstep(.25,.55,n31(q*11.0+3.0));\nbase*=1.0+0.085*st;\nbase*=0.965+0.07*h31(floor(q*130.0));\nvec2 e=vec2(.5)-abs(f-0.5);float ed=min(e.x,e.y);float wob=(n31(q*23.0)-.5)*.02;\nfloat ln=1.0-smoothstep(.03,.06+wob,ed);base=mix(base,uL,ln*.82);\nfloat rim=smoothstep(.16,.085,ed)*(1.0-ln);base=mix(base,vec3(1.0),rim*.3);\ndiffuseColor.rgb*=base;}`)};m.customProgramCacheKey=()=>"lookcrayon3";
    }
    return m}

  function starC(g,x,y,r,fill,stroke){g.beginPath();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*rr,y-Math.sin(a)*rr)}g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}

  /* 벽돌: 크레용 종이 벽돌 */
  function brickMat(style){const key="bm-"+style;let map=texs[key];
    if(!map){const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=rand(style==="gridsky"?79:73);
      if(style==="sky"){
        g.fillStyle="#bfe6f7";g.fillRect(0,0,128,64);
        g.fillStyle="#8fd4f0";g.fillRect(7,7,114,50);
        for(let i=0;i<46;i++){g.strokeStyle=i%2?"rgba(232,248,255,.55)":"rgba(70,130,170,.32)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*18,y-6-R()*7);g.stroke()}
        g.fillStyle="rgba(255,255,255,.2)";for(let i=0;i<26;i++)g.fillRect(R()*128,R()*64,2+R()*3,1+R()*2);
        g.strokeStyle="#3f7da6";g.lineWidth=5;g.lineJoin="round";g.beginPath();
        for(let x=6;x<=122;x+=8)g.lineTo(x,6+(x%16?R()*2.2:1));for(let y=8;y<=58;y+=8)g.lineTo(122-(y%16?R()*2:1),y);
        for(let x=120;x>=6;x-=8)g.lineTo(x,58+(x%16?R()*2:0));for(let y=56;y>=8;y-=8)g.lineTo(6-(y%16?R()*1.5:0),y);g.closePath();g.stroke();
      }else if(style==="gridsky"){
        g.fillStyle="#cfeaff";g.fillRect(0,0,128,64);
        g.fillStyle="#8fc9f2";g.fillRect(6,6,116,52);
        for(let i=0;i<44;i++){g.strokeStyle=i%2?"rgba(235,248,255,.55)":"rgba(47,102,164,.4)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*18,y-6-R()*7);g.stroke()}
        g.fillStyle="rgba(255,255,255,.2)";for(let i=0;i<24;i++)g.fillRect(R()*128,R()*64,2+R()*3,1+R()*2);
        g.strokeStyle="rgba(47,102,164,.35)";g.lineWidth=1.5;for(let k=1;k<4;k++){g.beginPath();g.moveTo(6+k*29,6);g.lineTo(6+k*29,58);g.stroke();g.beginPath();g.moveTo(6,6+k*13);g.lineTo(122,6+k*13);g.stroke()}
        g.strokeStyle="#2f5f9c";g.lineWidth=5;g.lineJoin="round";g.beginPath();
        for(let x=6;x<=122;x+=8)g.lineTo(x,6+(x%16?R()*2.2:1));for(let y=8;y<=58;y+=8)g.lineTo(122-(y%16?R()*2:1),y);
        for(let x=120;x>=6;x-=8)g.lineTo(x,58+(x%16?R()*2:0));for(let y=56;y>=8;y-=8)g.lineTo(6-(y%16?R()*1.5:0),y);g.closePath();g.stroke();
        starC(g,34,32,9,"#ffe06a","rgba(170,110,90,.8)");starC(g,94,32,9,"#fff2b0","rgba(170,110,90,.8)");
      }else{
        g.fillStyle="#f3c2a2";g.fillRect(0,0,128,64);
        g.fillStyle="#ff9f7c";g.fillRect(7,7,114,50);
        for(let i=0;i<46;i++){g.strokeStyle=i%2?"rgba(255,232,204,.5)":"rgba(205,105,78,.35)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*18,y-6-R()*7);g.stroke()}
        g.fillStyle="rgba(255,255,255,.18)";for(let i=0;i<26;i++)g.fillRect(R()*128,R()*64,2+R()*3,1+R()*2);
        g.strokeStyle="#b35a4a";g.lineWidth=5;g.lineJoin="round";g.beginPath();
        for(let x=6;x<=122;x+=8)g.lineTo(x,6+(x%16?R()*2.2:1));for(let y=8;y<=58;y+=8)g.lineTo(122-(y%16?R()*2:1),y);
        for(let x=120;x>=6;x-=8)g.lineTo(x,58+(x%16?R()*2:0));for(let y=56;y>=8;y-=8)g.lineTo(6-(y%16?R()*1.5:0),y);g.closePath();g.stroke();
      }
      map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;texs[key]=keepTex(map);
    }
    return A.std({color:16777215,map,roughness:.9,envMapIntensity:.16})}

  /* 움직이는 발판: 무지개 크레용(3-1·3-3) / 파스텔 물결(3-2) / 쉐브론(3-4) */
  function moverMat(style){const key="mm-"+style;let map=texs[key];
    if(!map){const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d"),R=rand(style==="chevron"?89:97);
      if(style==="wave"){
        const cols=["#9fe0ff","#a8f0dc","#ffe38a","#ffc2da","#c9b8fa","#b8ecff"];g.fillStyle="#f4fdff";g.fillRect(0,0,256,64);
        g.save();g.beginPath();g.rect(4,4,248,56);g.clip();for(let i=0;i<18;i++){g.fillStyle=cols[i%6];g.beginPath();g.moveTo(i*16-10,0);g.lineTo(i*16+18,0);g.lineTo(i*16-10,64);g.lineTo(i*16-38,64);g.closePath();g.fill()}
        g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=3;for(let r=0;r<4;r++){g.beginPath();for(let x=4;x<=252;x+=6)g.lineTo(x,10+r*15+Math.sin(x*.12+r)*3.5);g.stroke()}
        g.restore();
        g.strokeStyle="#3f7da6";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
        for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff","rgba(110,150,190,.8)");
      }else if(style==="chevron"){
        const cols=["#ffb85c","#ffe070","#6fd0f0","#ff8f8f","#9fe0a0","#b79cf0"];g.fillStyle="#fff8ea";g.fillRect(0,0,256,64);
        g.save();g.beginPath();g.rect(4,4,248,56);g.clip();
        for(let i=0;i<13;i++){g.fillStyle=cols[i%6];g.beginPath();const x=i*22-8;g.moveTo(x,0);g.lineTo(x+14,0);g.lineTo(x+42,64);g.lineTo(x+28,64);g.closePath();g.fill()}
        for(let i=0;i<54;i++){g.strokeStyle="rgba(255,255,255,.4)";g.lineWidth=2;const x=R()*256,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+R()*14,y-6-R()*6);g.stroke()}
        g.restore();
        g.strokeStyle="#9a5a2a";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
        for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff","rgba(170,110,90,.8)");
      }else{
        const cols=["#ff9ec4","#ffd451","#9fe3a4","#8fd0ff","#b79cf0","#ffb073"];g.fillStyle="#fff6e6";g.fillRect(0,0,256,64);
        g.save();g.beginPath();g.rect(4,4,248,56);g.clip();for(let i=0;i<18;i++){g.fillStyle=cols[i%6];g.beginPath();g.moveTo(i*16-10,0);g.lineTo(i*16+18,0);g.lineTo(i*16-10,64);g.lineTo(i*16-38,64);g.closePath();g.fill()}
        for(let i=0;i<60;i++){g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=2;const x=R()*256,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+R()*14,y-6-R()*6);g.stroke()}g.restore();
        g.strokeStyle="#a85578";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
        for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff","rgba(190,110,140,.8)");
      }
      map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;texs[key]=keepTex(map);
    }
    return A.std({color:16777215,map,roughness:.85,envMapIntensity:.2})}

  /* 지워지는(떨어지는) 발판(3-2): 분홍 파스텔 종이 조각 */
  function eraserMat(){const key="em-pink";let map=texs[key];
    if(!map){const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=rand(131);
      g.fillStyle="#fff6fb";g.fillRect(0,0,128,64);
      g.fillStyle="#ffc7e0";g.fillRect(6,6,116,52);
      g.save();g.beginPath();g.rect(6,6,116,52);g.clip();for(let i=0;i<30;i++){g.strokeStyle=i%2?"rgba(255,255,255,.6)":"rgba(210,110,160,.3)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+16+R()*16,y-7-R()*6);g.stroke()}
      g.fillStyle="rgba(255,255,255,.55)";for(let i=0;i<5;i++)g.beginPath(),g.arc(22+i*22,32,5,0,7),g.fill();g.restore();
      g.strokeStyle="#c65a94";g.lineWidth=5;g.lineJoin="round";g.setLineDash([9,7]);g.strokeRect(6,6,116,52);g.setLineDash([]);
      map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;texs[key]=keepTex(map);
    }
    return A.std({color:16777215,map,roughness:.9,envMapIntensity:.14})}

  /* 물 셰이더: 반짝이는 파스텔 하늘색·민트색 종이 물결 (3-2 웅덩이) */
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

  /* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
  function field(geo,mat,list,o){o=o||{};const W=22,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
    const d=new T.Object3D,c=new T.Color;
    by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
      const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
      g.boundingSphere=new T.Sphere(new T.Vector3,R+(o.r||1));
      const m=new T.InstancedMesh(g,mat,ps.length);m.name=NAME;m.userData.pts=ps;
      ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
      m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;cur.group.add(m);out.push(m)});return out}

  /* 깨진 블록 위 덮개·종이별 싹: 타일이 원래 값에서 바뀌면(파괴·소멸) 그 칸 인스턴스를 0 크기로 숨긴다 (#428) */
  const capZero=new T.Matrix4().makeScale(0,0,0);
  function capSync(){if(!cur||!cur.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
    for(const m of cur.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
      for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const c2=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(c2!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
      if(dirty)m.instanceMatrix.needsUpdate=true}}

  /* 3-2 거품 웅덩이: 게임의 파란 물 상자·윗면·빛줄기·WTR54 물결 띠를 숨기고, 그 자리에 파스텔 종이 물결 호수를 깐다 */
  function buildPools(W3,L){
    const runs=(L.waterRuns||[]);
    const wt=(W3.water||[]).map(w=>w.tex);
    W3.group.traverse(o=>{if(!o||o.name===NAME)return;
      if(o.isMesh&&!Array.isArray(o.material)&&o.material&&o.material.map&&wt.indexOf(o.material.map)>=0)o.visible=false;
      if(o.isSprite&&o.position&&o.position.y>1.2&&o.position.y<2.0&&runs.some(r=>o.position.x>=r[0]-.5&&o.position.x<=r[1]+1.5))o.visible=false;});
    (W3.water||[]).forEach(w=>{if(w.top)w.top.visible=false});
    if(W3.wtr54&&W3.wtr54.w)W3.wtr54.w.forEach(w=>{w.m.visible=false});
    const paperM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff4e4"),emissiveIntensity:.1});
    const waveG=new T.PlaneGeometry(1,1,20,2);const rd=rand(517);
    cur.poolReeds=[];cur.leaf=new T.MeshLambertMaterial({vertexColors:true});
    runs.forEach(([a,b],i)=>{const len=b-a+1,cx=(a+b+1)/2;
      const wmat=waterMat({deep:"#34bcd8",mid:"#66d6e8",light:"#b4f0f6",line:"#ffffff",z0:0.75,z1:-0.75,a:.86});
      const wm=new T.Mesh(new T.PlaneGeometry(len+1.2,1.5),wmat);wm.rotation.x=-Math.PI/2;wm.position.set(cx,1.9,0);wm.renderOrder=2;wm.name=NAME;W3.group.add(wm);cur.waters.push(wmat);
      const bm=waveMat("#dcfbff","#5ccfe4",i*1.7+.4,1.15);const bs=new T.Mesh(waveG,bm);bs.scale.set(len+1.5,.30,1);bs.position.set(cx,1.78+.15,-0.66);bs.renderOrder=3;bs.name=NAME;W3.group.add(bs);cur.waters.push(bm);
      const fm=waveMat("#ffffff","#d4f7fb",i*1.3+2.1,1.35);const fs=new T.Mesh(waveG,fm);fs.scale.set(len+1.5,.13,1);fs.position.set(cx,1.84+.065,0.70);fs.renderOrder=4;fs.name=NAME;W3.group.add(fs);cur.waters.push(fm);
      /* 종이배: 웅덩이마다 한 척, 조금씩 흔들리며 떠다닌다 */
      const bx=cx+(i%2?-.18:.18)*len,boat=new T.Mesh(boatGeo(i),paperM);const bsc=.72+(i%2)*.07;boat.scale.setScalar(bsc);boat.position.set(bx,1.9+.27*bsc-0.07,-0.16);boat.rotation.y=(i%2?-.1:.1);boat.name=NAME;W3.group.add(boat);cur.boats.push({m:boat,x0:bx,y0:boat.position.y,ph:i*1.7,amp:.16});
      /* 연잎·연꽃: 물 위에 둥둥 (한 덩어리로 합친다) */
      {const parts=[];const n=3+((i*2)%2);for(let k=0;k<n;k++){const px=a+.8+rd()*(len-1.6),pz=-0.34+rd()*.62,r=.2+rd()*.1;const pd=padGeo(r);pd.translate(px,1.915,pz);parts.push(pd);
         if(k===0){const lo=lotusGeo();lo.scale(.9+rd()*.4,.9+rd()*.4,.9+rd()*.4);lo.translate(px,1.925,pz);parts.push(lo)}}
        const lm=new T.Mesh(merge(parts),paperM);lm.name=NAME;W3.group.add(lm);}
      /* 종이 오리: 두 번째·네 번째 웅덩이에 두 마리씩 */
      if(i===1||i===3){[0,1].forEach(k=>{const dk=new T.Mesh(duckGeo(k?lin("#ffe9b0"):lin("#ffe0ec")),paperM);const ds=.5+(k?.06:0);dk.scale.setScalar(ds);const dx=cx+(k?.55:-.55)+(rd()-.5)*.3,dz=0.08+rd()*.22;dk.position.set(dx,1.90+.02,dz);dk.rotation.y=k?-.25:.3;dk.name=NAME;W3.group.add(dk);cur.ducks.push({m:dk,x0:dx,y0:dk.position.y,ph:i*2.1+k*1.3,amp:.12});});}
      /* 웅덩이 양 끝 갈대 */
      [a-.55,b+.55].forEach((ex,k)=>{for(let q=0;q<2;q++)cur.poolReeds.push({x:ex+(q?-.16:.14)+(k?.12:-.12),y:2.0,z:-0.5-rd()*.22,s:.8+rd()*.35,a:rd()*6.3,t:(rd()-.5)*.16,k:.92+rd()*.16})});
    });
    if(cur.poolReeds.length)field(reedGeo(),cur.leaf,cur.poolReeds,{r:1.2,recv:false});
  }

  /* 끝 문: 원작 크레용 포털 종이와 돌문(돌기둥·문틀·문판·옛 빛망울)을 숨기고 스테이지별 문으로 */
  function hideExitDoor(W3,L,M){
    const mossy=A.stone(true).map;
    W3.group.traverse(o=>{if(!o)return;
      if(o.isSprite){if(Math.abs((o.position?o.position.x:0)-L.exitX)<2.2)o.visible=false;return}
      if(!o.isMesh||!o.material||o.isInstancedMesh)return;const m=o.material;
      if((m.userData&&m.userData.k58==="cportal")||m===M.chim||(m.isMeshBasicMaterial&&o.geometry&&o.geometry.type==="PlaneGeometry"&&Math.abs((o.position?o.position.x:0)-L.exitX)<2.2&&o.position.z<-.5)||(m.map&&m.map===mossy))o.visible=false;});
  }
  function buildExit(P,W3,L){
    let ty=2;try{ty=L.topAt?L.topAt(Math.floor(L.exitX)):2}catch(e){}
    const x=L.exitX;
    if(P.exit==="star"){
      const eg=starGeo(1.15);
      const mk=(sx,sy,sc,col,rz)=>{const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin(col),emissiveIntensity:.45});mt.color.copy(lin(col));
        const m=new T.Mesh(eg,mt);m.position.set(sx,sy,-.92);m.scale.setScalar(sc);m.rotation.z=rz;m.userData.rz=rz;m.name=NAME;W3.group.add(m);return m};
      cur.exit=[mk(x,ty+1.65,1,"#ffd24a",0),mk(x-1.5,ty+1.05,.62,"#ff9ec4",-.35),mk(x+1.5,ty+1.1,.58,"#8fd0ff",.3),mk(x+.5,ty+3.0,.42,"#fff6e0",.2)];
      const dg=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#fff0b0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
      dg.scale.set(5.2,5.2,1);dg.position.set(x,ty+1.7,-1.05);dg.material.opacity=.55;dg.name=NAME;W3.group.add(dg);
    }else if(P.exit==="portal"){
      const H=3.9,g=new T.PlaneGeometry(H*400/480,H);g.translate(0,H/2,0);
      const m=new T.Mesh(g,new T.MeshBasicMaterial({map:portalTex(),transparent:true,alphaTest:.05,side:T.DoubleSide,toneMapped:false,fog:false,depthWrite:true}));
      m.position.set(x,ty-.05,-.88);m.name=NAME;m.frustumCulled=false;W3.group.add(m);
      const dg=new T.Sprite(new T.SpriteMaterial({map:haloTex(),color:lin("#fff3c0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
      dg.scale.set(4.8,4.8,1);dg.position.set(x,ty+1.9,-.82);dg.material.opacity=.42;dg.name=NAME;W3.group.add(dg);
    }else{ /* gears (3-4) */
      const gm=new T.MeshLambertMaterial({vertexColors:true});
      const big=new T.Mesh(gearGeo(14,1.02,.3,"#ffd24a","#e8a83a","#ff8f7a"),gm);big.position.set(x,ty+1.6,-.98);big.name=NAME;W3.group.add(big);
      const gl=new T.Mesh(gearGeo(9,.52,.26,"#6fc8ff","#3f95ca","#fff1b0"),gm);gl.position.set(x-1.28,ty+.86,-.94);gl.name=NAME;W3.group.add(gl);
      const gr=new T.Mesh(gearGeo(9,.55,.26,"#ff8f7a","#d95f4a","#fff1b0"),gm);gr.position.set(x+1.3,ty+1.02,-.94);gr.name=NAME;W3.group.add(gr);
      cur.exitGears=[{m:big,sp:.35},{m:gl,sp:-.55},{m:gr,sp:.5}];
      const sg=starGeo(1.0);
      const mk=(sx,sy,sc,col,rz,z)=>{const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin(col),emissiveIntensity:.6});mt.color.copy(lin(col));
        const m=new T.Mesh(sg,mt);m.position.set(sx,sy,z||-.78);m.scale.setScalar(sc);m.rotation.z=rz;m.userData.rz=rz;m.name=NAME;W3.group.add(m);return m};
      cur.exit=[mk(x,ty+1.6,1,"#fff0a8",0,-.8),mk(x-1.55,ty+1.05,.6,"#ff9ec4",-.35,-.84),mk(x+1.58,ty+1.06,.55,"#7fe3ff",.3,-.84),mk(x+.55,ty+3.0,.42,"#fff6e0",.2,-.86)];
      const key=new T.Mesh(keyGeo(),gm);key.position.set(x,ty+2.62,-.9);key.scale.setScalar(.8);key.name=NAME;W3.group.add(key);cur.exitKey=key;
      const dg=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin("#fff0b0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
      dg.scale.set(5.2,5.2,1);dg.position.set(x,ty+1.7,-1.05);dg.material.opacity=.5;dg.name=NAME;W3.group.add(dg);
    }
  }

  /* ---------- 월드가 다 지어진 뒤: 바닥만 덮어쓴다 (배경·조명·안개·색보정은 원작 그대로) ---------- */
  function after(def){
    if(!isW3(def)){cur=null;return}
    const W3=A.W3,L=A.L,M=A.M;
    if(!W3||!L){cur=null;return}
    const id=def.id,P=S3[id];
    cur={id,group:W3.group,t:0,capChunks:[],waters:[],boats:[],ducks:[],exit:null,exitGears:null,exitKey:null};
    const R=rand(29);

    /* 1) 땅: 모눈종이 블록 (크레용 빗금 + 손그림 테두리) */
    const bo={a:lin(P.block.a),b:lin(P.block.b),c:lin(P.block.c),line:lin(P.block.line)};
    if(P.block.d){bo.d=lin(P.block.d);bo.grid=lin(P.block.grid)}
    const ground=blockMat(bo,P.blockMode);
    W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name===NAME)return;
      if(o===W3.capMesh){o.visible=false;return}
      if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=ground;return}
      o.visible=false;});

    /* 2) 발판 윗면: 크레용 덮개 (물결/지그재그 가장자리) */
    const caps=[[],[],[]];
    for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
    cur.capM=new T.MeshLambertMaterial({vertexColors:true});
    caps.forEach((l,i)=>{if(l.length)field(capGeo(P.cap,P.capCol,i),cur.capM,l,{r:1.5}).forEach(m=>cur.capChunks.push(m))});

    /* 3) 발판 위 종이별 싹: 뒤쪽 가장자리에만 작게 두어 발밑과 적을 가리지 않는다 */
    {const stM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0c8"),emissiveIntensity:P.sprout.glow});
     const SC=P.sprout.cols.map(lin),list=[],r2=rand(P.sprout.rand),pr=P.sprout.prob;
     for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(L.t[y*L.W+x]===A.TS&&!L.t[(y+1)*L.W+x]){
       if(r2()<pr){const n=1+(r2()*2|0);for(let k=0;k<n;k++){const s=.8+r2()*.7;list.push({x:x+.16+r2()*.68,y:y+1.06+.2*s,z:-.6+r2()*.1,s,a:(r2()-.5)*.5,t:(r2()-.5)*.45,c:SC[(r2()*SC.length)|0],tx:x,ty:y,tv:A.TS})}}
     }
     if(list.length)field(starGeo(.2),stM,list,{r:1,recv:false}).forEach(m=>cur.capChunks.push(m));}

    /* 4) 벽돌: 크레용 종이 벽돌 */
    const brick=brickMat(P.brick);
    const old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;

    /* 5) 움직이는 발판 (3-3 대관람차 의자·축은 원작 크레용 그림 그대로) */
    const mv=moverMat(P.mover),tr=A.std({color:16777215,roughness:.9,envMapIntensity:.12});tr.color.copy(lin(P.trim));
    (L.movers||[]).forEach(m=>{if(!m.mesh)return;if(P.wheel&&m.g46==="wheel")return;m.mesh.material=mv;m.mesh.children.forEach(c=>{if(c.isMesh)c.material=tr})});
    /* 3-2 지워지는(떨어지는) 발판: 분홍 종이 조각. GIM45 가 'eraser' 그림으로 바꾸기 전에 우리 재질로 고정 */
    if(P.eraser){const em=eraserMat();(L.movers||[]).forEach(m=>{if(m.g45!=="fall"||!m.mesh)return;m.set45=1;m.mesh.material=em;m.mesh.children.forEach(c=>{if(c.material)c.visible=false});m.mesh.visible=true});}

    /* 6) 3-2 거품 웅덩이 */
    if(P.pools)buildPools(W3,L);

    /* 7) 끝 문 */
    hideExitDoor(W3,L,M);
    buildExit(P,W3,L);
  }

  /* 매 화면: 깨진 타일 덮개 숨김 · 웅덩이 물결·종이배·오리·끝 문 장식만 움직인다 (배경·조명은 원작 그대로) */
  function tick(){
    if(!cur||!A.L||!A.L.def||A.L.def.id!==cur.id)return;
    const st=A.state;if(st==="map"||st==="select")return;
    capSync();
    const t=(cur.t+=1/60);
    for(let i=0;i<cur.waters.length;i++)cur.waters[i].uniforms.uT.value=t;
    for(const b of cur.boats){b.m.position.y=b.y0+Math.sin(t*1.4+b.ph)*.045;b.m.rotation.z=Math.sin(t*1.1+b.ph)*.07;b.m.position.x=b.x0+Math.sin(t*.3+b.ph)*b.amp}
    for(const d of cur.ducks){d.m.position.y=d.y0+Math.sin(t*1.7+d.ph)*.03;d.m.rotation.z=Math.sin(t*1.3+d.ph)*.05;d.m.position.x=d.x0+Math.sin(t*.34+d.ph)*d.amp}
    if(cur.exit)cur.exit.forEach((m,i)=>{m.rotation.z=(m.userData.rz||0)+Math.sin(t*.7+i*1.3)*.14});
    if(cur.exitGears)for(const e of cur.exitGears)e.m.rotation.z=t*e.sp;
    if(cur.exitKey)cur.exitKey.rotation.y=t*.8;
    /* 게임 쪽 파란 물결 무늬가 되살아나지 않게 매 화면 숨김 유지 (3-2) */
    if(cur.waters.length&&A.W3&&A.W3.wtr54&&A.W3.wtr54.w)for(const w of A.W3.wtr54.w)if(w.m.visible)w.m.visible=false;
  }

  function reset(){cur=null}
  return {after,tick,reset};
}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W=make(A);
  return {
    /* 월드 3 은 on()을 일부러 false 로 둔다 → buildWorld 가 원작 경로(buildCrayon58 + atmo7)를 그대로 탄다. 바닥은 after()에서 덮어쓴다. */
    on:d=>isW3(d)?false:(m1.on?m1.on(d):false),
    world:d=>{if(!isW3(d)&&m1.world)m1.world(d)},
    after:d=>{if(isW3(d)){try{m1.after&&m1.after(d)}catch(e){}W.after(d)}else{W.reset();try{m1.after&&m1.after(d)}catch(e){}}},
    tick:()=>{try{m1.tick&&m1.tick()}catch(e){}W.tick()},
    face53:(skin,ex)=>m1.face53?m1.face53(skin,ex):null,
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>m1.sun?m1.sun():null,
    grade:()=>m1.grade?m1.grade():null,
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}},
    state:()=>m1.state?m1.state():null
  };
};
})();
