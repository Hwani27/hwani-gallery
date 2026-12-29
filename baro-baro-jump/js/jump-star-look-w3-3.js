/* 3-3 '장난감 마을' 새 그림체 (?look=star 일 때만) — 납작 크레용 그림책 업그레이드판
   - js/jump-star-look.js · w2 가 만든 window.JUMPLOOK 을 감싸, 3-3 에서만 이 모듈이 그린다.
   - 주소에 ?look=star 가 없으면 아무것도 감싸지 않는다 → 게임 화면은 지금과 100% 같다.
   - 보이는 모양만 바꾼다. 타일 위치·충돌 크기·적/코인 자리·움직임·카메라·난이도·저장 데이터·광고·결제는 건드리지 않는다.
   - 방향(사용자 확정): 월드 3 원작의 '납작한 종이 + 검은 크레용 외곽선 + 거친 빗금' 그림책 감성을 그대로 살리고,
     화질·색감·손그림 윤곽선·종이 레이어 깊이만 업그레이드한다.
     * 배경·하늘·언덕·소품: 2D 캔버스에 손으로 그린 납작한 크레용 종이 조각(고해상도 도화지 결·검은 윤곽선·빗금·얇은 종이 그림자).
       납작한 2D 손그림 적(chicken58·crab58·croc58·bird58·doodle58)과 한 권의 그림책처럼 어울린다. 둥근 3D 점토/장난감 톤은 쓰지 않았다.
     * 바닥(모눈종이 블록·크레용 덮개·살구빛 크레용 벽돌·무지개 크레용 발판): 3-1·3-2·3-4 에서 확정된 방식을 그대로 쓴다.
   - 파일을 따로 둔 까닭: jump-star-look.js 는 1-1·1-2 가 함께 고치는 파일이라 충돌을 줄이려고 3-3 전용 모듈로 분리했다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let ON=false;try{ON=new URLSearchParams(location.search).get("look")==="star"}catch(e){}
if(!ON)return;
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};
const TAU=Math.PI*2;

function make(A){
const on=def=>!!def&&def.id==="3-3";
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
let S=null,blob0=null;
const texs={};
const INK="#2b2118";

/* ---------- 크레용 종이 조각 그리기 도구 (캔버스 2D · 검은 윤곽선 · 빗금 · 도화지 결) ---------- */
const mul=(hx,f)=>{const n=parseInt(hx.slice(1),16),r=Math.min(255,Math.round((n>>16&255)*f)),g2=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));return"rgb("+r+","+g2+","+b+")"};
const bbox=pts=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]});return{x0,y0,x1,y1}};
const rectP=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const ellP=(cx,cy,rx,ry,n,R,j)=>{n=n||22;const a=[];for(let i=0;i<n;i++){const t=i/n*TAU,k=(j===0?1:1+(R()-.5)*(j===undefined?.045:j));a.push([cx+Math.cos(t)*rx*k,cy+Math.sin(t)*ry*k])}return a};
function rrectP(x,y,w,h,r){r=Math.min(r,w/2,h/2);const p=[];const arc=(cx,cy,a0,a1)=>{for(let i=0;i<=4;i++){const a=a0+(a1-a0)*i/4;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}};arc(x+w-r,y+r,-Math.PI/2,0);arc(x+w-r,y+h-r,0,Math.PI/2);arc(x+r,y+h-r,Math.PI/2,Math.PI);arc(x+r,y+r,Math.PI,Math.PI*1.5);return p}
function pathC(g,pts,close,rnd,j){g.beginPath();const P=close?pts.concat([pts[0]]):pts;let first=true;
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/20));for(let k=i?1:0;k<=n;k++){const t=k/n;let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(j&&k&&k<n){x+=(rnd()-.5)*2*j;y+=(rnd()-.5)*2*j}if(first){g.moveTo(x,y);first=false}else g.lineTo(x,y)}}
  if(close)g.closePath()}
/* 깨끗한 손그림 검은 윤곽선: 굵은 본선 + 가는 덧선(크레용 겹칠) */
function ink(g,pts,close,lw,rnd,col){g.save();g.strokeStyle=col||INK;g.lineCap="round";g.lineJoin="round";
  for(let p=0;p<2;p++){g.lineWidth=lw*(p?.5:1);g.globalAlpha=p?.55:.96;pathC(g,pts,close,rnd,lw*.3);g.stroke()}g.restore()}
/* 거친 크레용 빗금: shape 안(클립된 상태)에 비스듬한 스트로크를 결 따라 그린다 */
function hatch(g,b,col,ang,step,lw,alpha,rnd){const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,Rr=Math.hypot(b.x1-b.x0,b.y1-b.y0)/2+lw,ca=Math.cos(ang),sa=Math.sin(ang);
  g.save();g.strokeStyle=col;g.lineCap="round";g.globalAlpha=alpha;g.lineWidth=lw;
  for(let d=-Rr;d<=Rr;d+=step*(.8+rnd()*.4)){g.beginPath();let pen=false;const n=Math.max(3,Math.round(Rr/20));
    for(let k=0;k<=n;k++){const u=-Rr+2*Rr*k/n;if(rnd()<.07){pen=false;continue}const x=cx+ca*u-sa*d+(rnd()-.5)*lw*1.1,y=cy+sa*u+ca*d+(rnd()-.5)*lw*1.1;if(pen)g.lineTo(x,y);else{g.moveTo(x,y);pen=true}}
    g.stroke()}
  g.restore()}
/* 크레용 채우기: 종이 바탕 위 색칠 + 빗금(밝은 결·그늘 결) + 도화지 결 점 + 손그림 윤곽선 */
function fillC(g,pts,col,o){o=o||{};const rnd=o.rnd,R=o.rnd,b=bbox(pts);
  g.save();pathC(g,pts,true,rnd,.7);g.clip();
  const lw=o.lw||Math.max(4,Math.min(18,(b.x1-b.x0+b.y1-b.y0)/30));
  const gr=g.createLinearGradient(0,b.y0,0,b.y1);gr.addColorStop(0,mul(col,1.10));gr.addColorStop(.55,col);gr.addColorStop(1,mul(col,.92));g.fillStyle=gr;g.fillRect(b.x0-2,b.y0-2,b.x1-b.x0+4,b.y1-b.y0+4);
  hatch(g,b,o.hi||mul(col,1.24),-.62,lw*1.9,lw*1.05,.46,R);
  hatch(g,b,o.shade||mul(col,.70),-.62,lw*2.3,lw*.95,.36,R);
  if(o.tooth!==0){const n=Math.round((b.x1-b.x0)*(b.y1-b.y0)/(o.tooth||520));g.fillStyle=o.paper||"rgba(255,249,236,.8)";for(let i=0;i<n;i++){const s=1+rnd()*2.4;g.fillRect(b.x0+rnd()*(b.x1-b.x0),b.y0+rnd()*(b.y1-b.y0),s,s*.8)}}
  g.restore();
  if(o.line!==0)ink(g,pts,true,o.olw||lw*.95,rnd,o.lineCol)}
/* 손그림 두 줄 선(줄기·가는 장식) */
function crayonLine(g,pts,col,lw,rnd){g.save();g.strokeStyle=col;g.lineCap="round";g.lineJoin="round";g.lineWidth=lw;g.globalAlpha=.95;pathC(g,pts,false,rnd,lw*.35);g.stroke();g.globalAlpha=.5;g.lineWidth=lw*.5;pathC(g,pts,false,rnd,lw*.4);g.stroke();g.restore()}
function starPts(cx,cy,r,rot){const P=[];for(let i=0;i<10;i++){const a=(rot||-Math.PI/2)+i*Math.PI/5,rr=i%2?r*.46:r;P.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr])}return P}

/* ---------- 스프라이트(고해상도 캔버스) 목록과 크기 ---------- */
const SPD={sky:[1024,512],sun:[320,320],cloud:[520,320],hillB:[1024,256],hillF:[1024,320],house:[512,640],house2:[512,640],hut:[512,512],barn:[640,512],bus:[640,360],windmill:[420,640],wmsail:[320,320],tree:[320,480],flower:[160,256],dots:[400,300],fence:[512,200],cart:[400,300],cportal:[400,480]};
const NOSH={sky:1};
const DRW={
sky(g,w,h,R){
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#69b8ee");gr.addColorStop(.42,"#a4daf8");gr.addColorStop(.72,"#ffe9c8");gr.addColorStop(1,"#fff6e2");g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
  hatch(g,{x0:0,y0:0,x1:w,y1:h*.6},"#ffffff",-.12,30,20,.20,R);
  hatch(g,{x0:0,y0:0,x1:w,y1:h*.55},"#3f92d6",-.12,44,18,.14,R);
  hatch(g,{x0:0,y0:h*.5,x1:w,y1:h},"#ffd9a8",-.08,34,18,.26,R);
  hatch(g,{x0:0,y0:h*.6,x1:w,y1:h},"#fff8ea",-.08,40,14,.35,R);
  const q=g.createRadialGradient(w*.62,h*.34,10,w*.62,h*.34,w*.34);q.addColorStop(0,"rgba(255,244,205,.55)");q.addColorStop(1,"rgba(255,240,200,0)");g.fillStyle=q;g.fillRect(0,0,w,h);
  g.fillStyle="rgba(255,251,240,.5)";for(let i=0;i<2600;i++)g.fillRect(R()*w,R()*h,1+R()*2.5,1+R()*2);
  g.restore();
  g.save();g.strokeStyle="rgba(45,35,28,.5)";g.lineCap="round";[[.3,.24],[.33,.235],[.36,.25],[.78,.2],[.81,.205]].forEach(([x,y])=>{const px=x*w,py=y*h,s=w*.007;g.lineWidth=Math.max(2,w*.0026);g.beginPath();g.moveTo(px-s,py);g.lineTo(px,py+s*.6);g.lineTo(px+s*1.1,py-s*.3);g.stroke()});g.restore();
},
sun(g,w,h,R){const cx=w*.5,cy=h*.5,r=w*.24;
  for(let i=0;i<12;i++){const a=i/12*TAU+.16,ri=r*1.04,ro=r*(i%2?1.55:1.82),wd=.11;const tri=[[cx+Math.cos(a-wd)*ri,cy+Math.sin(a-wd)*ri],[cx+Math.cos(a)*ro,cy+Math.sin(a)*ro],[cx+Math.cos(a+wd)*ri,cy+Math.sin(a+wd)*ri]];fillC(g,tri,i%2?"#ffd23a":"#ffe45e",{rnd:R,lw:r*.16,olw:r*.15,tooth:0})}
  fillC(g,ellP(cx,cy,r,r*.98,30,R),"#ffe24a",{rnd:R,hi:"#fff59a",shade:"#f5a623",lw:r*.3,olw:r*.18});
  g.save();g.strokeStyle="#e88a10";g.lineWidth=r*.12;g.lineCap="round";g.beginPath();for(let i=0;i<=44;i++){const a=i*.32,r2=r*(.1+.0125*i);const x=cx+Math.cos(a)*r2,y=cy+Math.sin(a)*r2;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore();},
cloud(g,w,h,R){const lobes=[[.22,.70,.15],[.36,.52,.19],[.53,.42,.21],[.70,.52,.19],[.85,.66,.14],[.5,.7,.2],[.64,.66,.18]];const pts=[];
  for(let i=0;i<=72;i++){const x=.05+.9*i/72;let y=.84;lobes.forEach(([lx,ly,lr])=>{const dx=(x-lx)/lr;if(Math.abs(dx)<1){const yy=ly-Math.sqrt(1-dx*dx)*lr*(w/h)*.72;if(yy<y)y=yy}});pts.push([x*w,Math.max(.06,y)*h])}
  pts.push([w*.95,h*.86],[w*.05,h*.86]);
  fillC(g,pts,"#fffdf6",{rnd:R,hi:"#ffffff",shade:"#bcd6ee",lw:w*.016,olw:w*.017});
  g.save();g.strokeStyle="rgba(70,110,160,.35)";g.lineWidth=w*.008;g.lineCap="round";g.beginPath();g.arc(w*.42,h*.62,w*.07,.3,2.6);g.stroke();g.beginPath();g.arc(w*.62,h*.58,w*.06,.2,2.4);g.stroke();g.restore();},
hillB(g,w,h,R){const top=t=>h*(.56-.20*Math.sin(t*TAU*2+.5)-.09*Math.sin(t*TAU*5+1.3)-.03*Math.sin(t*TAU*9+2));const pts=[[-w*.06,h+2]];
  for(let i=0;i<=96;i++){const t=-.06+1.12*i/96;pts.push([t*w,Math.max(h*.16,top(t))])}pts.push([w*1.06,h+2]);
  fillC(g,pts,"#a9e298",{rnd:R,hi:"#d8f6c6",shade:"#6fbf7e",line:0,lw:w*.014,tooth:420});
  const tp=[];for(let i=0;i<=96;i++){const t=i/96;tp.push([t*w,Math.max(h*.16,top(t))])}ink(g,tp,false,w*.007,R,"#376f4a");
  for(let i=0;i<7;i++){const x=w*(.08+.84*R()),t=x/w,y=Math.min(h*.9,top(t)+h*(.10+.16*R()));fillC(g,ellP(x,y,w*.018,w*.012,14,R),"#7ccb84",{rnd:R,lw:w*.006,olw:w*.004,lineCol:"#376f4a",tooth:0})}},
hillF(g,w,h,R){const top=t=>h*(.52-.21*Math.sin(t*TAU*2+.3)-.10*Math.sin(t*TAU*4+1.7)-.04*Math.sin(t*TAU*7+.4));const pts=[[-w*.06,h+2]];
  for(let i=0;i<=110;i++){const t=-.06+1.12*i/110;pts.push([t*w,Math.max(h*.14,top(t))])}pts.push([w*1.06,h+2]);
  fillC(g,pts,"#57c84c",{rnd:R,hi:"#9ae87c",shade:"#2f9a3a",line:0,lw:w*.016,tooth:420});
  const tp=[];for(let i=0;i<=110;i++){const t=i/110;tp.push([t*w,Math.max(h*.14,top(t))])}ink(g,tp,false,w*.009,R);
  g.save();g.strokeStyle=INK;g.lineCap="round";g.lineWidth=w*.003;for(let i=0;i<30;i++){const x=w*(.03+.94*R()),t=x/w,y=top(t)+h*.02,s=w*.012;g.beginPath();g.moveTo(x-s,y+s);g.lineTo(x,y-s*.8);g.lineTo(x+s,y+s);g.stroke()}g.restore();
  const FC=["#ff6ab0","#ffd21a","#ffffff","#ff8a5c","#b48ae8"];for(let i=0;i<11;i++){const x=w*(.04+.92*R()),t=x/w,y=Math.min(h*.9,top(t)+h*(.10+.26*R())),col=FC[i%5],rad=w*.011;
    for(let k=0;k<5;k++){const a=k/5*TAU;fillC(g,ellP(x+Math.cos(a)*rad*1.3,y+Math.sin(a)*rad*1.3,rad*.95,rad*.95,10,R),col,{rnd:R,lw:rad*.5,olw:rad*.5,tooth:0})}
    fillC(g,ellP(x,y,rad*.8,rad*.8,10,R),"#ffb020",{rnd:R,lw:rad*.4,olw:rad*.42,tooth:0})}},
house(g,w,h,R){
  fillC(g,rectP(w*.63,h*.08,w*.11,h*.26),"#e0508c",{rnd:R,lw:w*.05,olw:w*.026});
  fillC(g,rectP(w*.6,h*.06,w*.17,h*.05),"#b8306a",{rnd:R,lw:w*.03,olw:w*.022});
  g.save();g.strokeStyle="rgba(60,55,50,.5)";g.lineWidth=w*.016;g.lineCap="round";g.beginPath();g.moveTo(w*.70,h*.05);g.bezierCurveTo(w*.63,h*.03,w*.78,h*.02,w*.71,h*.005);g.stroke();g.restore();
  fillC(g,rectP(w*.15,h*.36,w*.70,h*.60),"#9ad6f4",{rnd:R,lw:w*.075,olw:w*.03});
  fillC(g,[[w*.06,h*.40],[w*.5,h*.11],[w*.94,h*.40]],"#ff7a5a",{rnd:R,lw:w*.08,olw:w*.032});
  g.save();g.strokeStyle="rgba(120,30,20,.45)";g.lineWidth=w*.012;for(let i=1;i<4;i++){g.beginPath();g.moveTo(w*(.5-i*.08),h*(.11+i*.06));g.lineTo(w*(.5+i*.08),h*(.11+i*.06));g.stroke()}g.restore();
  fillC(g,rectP(w*.42,h*.66,w*.16,h*.30),"#ffd23a",{rnd:R,lw:w*.045,olw:w*.026});
  g.fillStyle=INK;g.beginPath();g.arc(w*.545,h*.82,w*.013,0,TAU);g.fill();
  [[.2,.48],[.64,.48]].forEach(([x,y])=>{fillC(g,rectP(w*x,h*y,w*.16,h*.13),"#fff8ec",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});fillC(g,rectP(w*(x+.024),h*(y+.022),w*.112,h*.086),"#8fd8f2",{rnd:R,lw:w*.012,olw:w*.011,tooth:0})})},
house2(g,w,h,R){
  fillC(g,rectP(w*.16,h*.32,w*.68,h*.64),"#ffb6d4",{rnd:R,lw:w*.075,olw:w*.03});
  fillC(g,[[w*.07,h*.36],[w*.5,h*.07],[w*.93,h*.36]],"#a878e8",{rnd:R,lw:w*.08,olw:w*.032});
  g.save();g.strokeStyle="rgba(70,30,120,.4)";g.lineWidth=w*.012;for(let i=1;i<4;i++){g.beginPath();g.moveTo(w*(.5-i*.085),h*(.07+i*.065));g.lineTo(w*(.5+i*.085),h*(.07+i*.065));g.stroke()}g.restore();
  fillC(g,ellP(w*.5,h*.24,w*.06,w*.06,16,R),"#bfe6ff",{rnd:R,lw:w*.03,olw:w*.022});
  fillC(g,rectP(w*.42,h*.66,w*.16,h*.30),"#8a5a34",{rnd:R,lw:w*.045,olw:w*.026});
  g.fillStyle="#ffe9a8";g.beginPath();g.arc(w*.545,h*.82,w*.013,0,TAU);g.fill();
  [[.21,.46],[.65,.46]].forEach(([x,y])=>{fillC(g,rectP(w*x,h*y,w*.14,h*.18),"#fff8ec",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});fillC(g,rectP(w*(x+.022),h*(y+.024),w*.096,h*.132),"#ffe680",{rnd:R,lw:w*.012,olw:w*.011,tooth:0})})},
hut(g,w,h,R){
  fillC(g,rectP(w*.14,h*.44,w*.72,h*.52),"#6fb0ee",{rnd:R,lw:w*.075,olw:w*.03});
  fillC(g,[[w*.05,h*.46],[w*.5,h*.14],[w*.95,h*.46]],"#f04a3a",{rnd:R,lw:w*.08,olw:w*.032});
  g.save();g.strokeStyle="rgba(110,20,10,.42)";g.lineWidth=w*.013;for(let i=1;i<4;i++){g.beginPath();g.moveTo(w*(.5-i*.085),h*(.14+i*.068));g.lineTo(w*(.5+i*.085),h*(.14+i*.068));g.stroke()}g.restore();
  fillC(g,rectP(w*.42,h*.68,w*.16,h*.28),"#ffd23a",{rnd:R,lw:w*.045,olw:w*.026});
  g.fillStyle=INK;g.beginPath();g.arc(w*.545,h*.82,w*.014,0,TAU);g.fill();
  [[.2,.54],[.64,.54]].forEach(([x,y])=>{fillC(g,rectP(w*x,h*y,w*.16,h*.12),"#fff8ec",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});fillC(g,rectP(w*(x+.024),h*(y+.022),w*.112,h*.078),"#8fd8f2",{rnd:R,lw:w*.012,olw:w*.011,tooth:0})})},
barn(g,w,h,R){
  fillC(g,rectP(w*.08,h*.36,w*.84,h*.60),"#ee5a48",{rnd:R,lw:w*.065,olw:w*.024});
  fillC(g,[[w*.02,h*.40],[w*.18,h*.14],[w*.5,h*.05],[w*.82,h*.14],[w*.98,h*.40]],"#8a3a34",{rnd:R,lw:w*.06,olw:w*.028,shade:"#5a241f"});
  fillC(g,rectP(w*.055,h*.355,w*.89,h*.055),"#fff8ec",{rnd:R,hi:"#ffffff",shade:"#d8c8b8",lw:w*.03,olw:w*.018});
  fillC(g,rectP(w*.08,h*.40,w*.05,h*.56),"#fff8ec",{rnd:R,hi:"#ffffff",shade:"#d8c8b8",lw:w*.025,olw:w*.018});
  fillC(g,rectP(w*.87,h*.40,w*.05,h*.56),"#fff8ec",{rnd:R,hi:"#ffffff",shade:"#d8c8b8",lw:w*.025,olw:w*.018});
  fillC(g,rectP(w*.34,h*.5,w*.32,h*.46),"#7a4a30",{rnd:R,lw:w*.05,olw:w*.022});
  [1,-1].forEach(s=>{const x0=w*.36,x1=w*.64,cy=h*.73,dx=x1-x0,dy=h*.44,bw=Math.hypot(dx,dy)*.93,bh=w*.032,a=Math.atan2(dy,dx)*s,c=Math.cos(a),s2=Math.sin(a),hx=bw/2,hy=bh/2;
    const cx=(x0+x1)/2;const q=[[cx-c*hx+s2*hy,cy-s2*hx-c*hy],[cx+c*hx+s2*hy,cy+s2*hx-c*hy],[cx+c*hx-s2*hy,cy+s2*hx+c*hy],[cx-c*hx-s2*hy,cy-s2*hx+c*hy]];
    fillC(g,q,"#fff8ec",{rnd:R,hi:"#ffffff",shade:"#d8c8b8",lw:w*.02,olw:w*.02})});
  fillC(g,rectP(w*.44,h*.19,w*.12,h*.1),"#ffe680",{rnd:R,lw:w*.025,olw:w*.022});
  g.fillStyle=INK;g.fillRect(w*.495,h*.19,w*.01,h*.1);g.fillRect(w*.44,h*.235,w*.12,h*.01);},
bus(g,w,h,R){
  fillC(g,rrectP(w*.07,h*.24,w*.86,h*.58,w*.07),"#ffd23a",{rnd:R,lw:w*.06,olw:w*.022});
  fillC(g,rectP(w*.078,h*.52,w*.844,h*.09),"#ee5a48",{rnd:R,lw:w*.03,olw:w*.016});
  for(let i=0;i<4;i++){fillC(g,rrectP(w*(.12+i*.175),h*.31,w*.135,h*.17,w*.025),"#bfe6ff",{rnd:R,lw:w*.03,olw:w*.018})}
  fillC(g,rrectP(w*.815,h*.31,w*.09,h*.4,w*.02),"#bfe6ff",{rnd:R,lw:w*.03,olw:w*.018});
  [[.27,.84],[.73,.84]].forEach(([x,y])=>{fillC(g,ellP(w*x,h*y,h*.15,h*.15,20,R),"#3a3430",{rnd:R,lw:w*.03,olw:w*.02});fillC(g,ellP(w*x,h*y,h*.06,h*.06,14,R),"#ffd35c",{rnd:R,lw:w*.015,olw:w*.016})});
  fillC(g,ellP(w*.915,h*.66,w*.022,w*.022,12,R),"#fff2a0",{rnd:R,lw:w*.015,olw:w*.014})},
windmill(g,w,h,R){
  fillC(g,[[w*.37,h],[w*.32,h*.37],[w*.68,h*.37],[w*.63,h]],"#fff0d0",{rnd:R,lw:w*.07,olw:w*.032});
  g.save();g.strokeStyle="rgba(150,100,60,.5)";g.lineWidth=w*.012;for(let i=0;i<4;i++){const y=h*(.46+i*.13);g.beginPath();g.moveTo(w*.335,y);g.lineTo(w*.665,y);g.stroke()}g.restore();
  fillC(g,[[w*.345,h*.56],[w*.355,h*.49],[w*.645,h*.49],[w*.655,h*.56]],"#ffa84a",{rnd:R,lw:w*.05,olw:w*.022});
  fillC(g,rectP(w*.45,h*.78,w*.1,h*.2),"#8a5a34",{rnd:R,lw:w*.04,olw:w*.022});
  fillC(g,ellP(w*.5,h*.66,w*.04,w*.04,14,R),"#bfe6ff",{rnd:R,lw:w*.025,olw:w*.018});
  fillC(g,[[w*.23,h*.38],[w*.5,h*.13],[w*.77,h*.38]],"#f05a48",{rnd:R,lw:w*.07,olw:w*.03});
  fillC(g,ellP(w*.5,h*.125,w*.032,w*.032,12,R),"#ffd23c",{rnd:R,lw:w*.025,olw:w*.02});
  fillC(g,ellP(w*.5,h*.39,w*.05,w*.05,14,R),"#8a5a34",{rnd:R,lw:w*.025,olw:w*.022})},
wmsail(g,w,h,R){const cx=w*.5,cy=h*.5,C=["#fff6e4","#ff8a6a","#7fc4f0","#ffd35c"];
  for(let i=0;i<4;i++){g.save();g.translate(cx,cy);g.rotate(i*Math.PI/2+.32);
    fillC(g,rectP(-w*.014,-w*.46,w*.028,w*.46),"#8a5a34",{rnd:R,lw:w*.018,olw:w*.014,tooth:0});
    fillC(g,rectP(w*.014,-w*.45,w*.115,w*.30),C[i],{rnd:R,lw:w*.035,olw:w*.018,tooth:0});
    fillC(g,rectP(w*.014,-w*.45,w*.115,w*.055),"#ffffff",{rnd:R,lw:w*.02,olw:w*.014,tooth:0});
    g.restore()}
  fillC(g,ellP(cx,cy,w*.055,w*.055,16,R),"#ffd23c",{rnd:R,lw:w*.025,olw:w*.02,tooth:0})},
tree(g,w,h,R){
  fillC(g,rectP(w*.43,h*.54,w*.14,h*.42),"#a86a3a",{rnd:R,lw:w*.07,olw:w*.045});
  const pts=[];for(let i=0;i<34;i++){const a=i/34*TAU,rad=w*.37*(1+.10*Math.sin(a*5+1)+.06*Math.sin(a*9+2));pts.push([w*.5+Math.cos(a)*rad,h*.32+Math.sin(a)*rad*.78])}
  fillC(g,pts,"#4fb83a",{rnd:R,hi:"#8fe07a",shade:"#2c7a2a",lw:w*.09,olw:w*.06});
  g.save();g.strokeStyle="rgba(20,70,20,.4)";g.lineWidth=w*.02;g.lineCap="round";[[w*.38,h*.32,w*.07],[w*.56,h*.26,w*.08],[w*.5,h*.42,w*.06]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,.4,3.2);g.stroke()});g.restore();
  [[.36,.3],[.6,.24],[.5,.42],[.68,.38],[.32,.44]].forEach(([x,y])=>{fillC(g,ellP(w*x,h*y,w*.038,w*.038,12,R),"#e8322a",{rnd:R,lw:w*.025,olw:w*.02,tooth:0});g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.arc(w*x-w*.012,h*y-w*.012,w*.009,0,TAU);g.fill()})},
flower(g,w,h,R){
  crayonLine(g,[[w*.5,h*.99],[w*.5,h*.42]],"#2f9a3a",w*.08,R);
  fillC(g,ellP(w*.33,h*.68,w*.2,w*.09,14,R),"#4fb83a",{rnd:R,lw:w*.05,olw:w*.04,tooth:0});
  fillC(g,ellP(w*.67,h*.76,w*.2,h*.09===0?0:w*.09,14,R),"#4fb83a",{rnd:R,lw:w*.05,olw:w*.04,tooth:0});
  for(let k=0;k<5;k++){const a=k/5*TAU-Math.PI/2;fillC(g,ellP(w*.5+Math.cos(a)*w*.22,h*.3+Math.sin(a)*w*.22,w*.17,w*.17,14,R),"#ff7ab0",{rnd:R,lw:w*.05,olw:w*.045,tooth:0})}
  fillC(g,ellP(w*.5,h*.3,w*.13,w*.13,14,R),"#ffd23a",{rnd:R,lw:w*.04,olw:w*.04,tooth:0})},
dots(g,w,h,R){
  const FC=["#ff6ab0","#ffd21a","#ffffff","#b48ae8","#ff8a5c"];
  g.save();g.strokeStyle="#2f9a3a";g.lineCap="round";g.lineWidth=w*.018;for(let i=0;i<9;i++){const x=w*(.06+.88*R()),y=h*(.55+.38*R());g.beginPath();g.moveTo(x,y);g.lineTo(x-w*.03,y-h*.12);g.moveTo(x,y);g.lineTo(x+w*.025,y-h*.14);g.stroke()}g.restore();
  for(let i=0;i<5;i++){const x=w*(.12+.76*R()),y=h*(.34+.4*R()),col=FC[i%5],rad=w*.05;
    for(let k=0;k<5;k++){const a=k/5*TAU;fillC(g,ellP(x+Math.cos(a)*rad*1.25,y+Math.sin(a)*rad*1.25,rad*.9,rad*.9,10,R),col,{rnd:R,lw:rad*.5,olw:rad*.5,tooth:0})}
    fillC(g,ellP(x,y,rad*.75,rad*.75,10,R),"#ffb020",{rnd:R,lw:rad*.4,olw:rad*.42,tooth:0})}},
fence(g,w,h,R){
  fillC(g,rectP(w*.02,h*.42,w*.96,h*.10),"#ecd9b4",{rnd:R,lw:w*.03,olw:w*.02});
  fillC(g,rectP(w*.02,h*.68,w*.96,h*.10),"#ecd9b4",{rnd:R,lw:w*.03,olw:w*.02});
  for(let i=0;i<8;i++){const x=w*(.04+i*.115),pw=w*.062;fillC(g,[[x,h*.96],[x,h*.2],[x+pw*.5,h*.06],[x+pw,h*.2],[x+pw,h*.96]],"#fff8ec",{rnd:R,hi:"#ffffff",shade:"#d8c8b8",lw:w*.022,olw:w*.016,tooth:0})}},
cart(g,w,h,R){
  fillC(g,ellP(w*.56,h*.68,h*.22,h*.22,22,R),"#8a5a34",{rnd:R,lw:w*.05,olw:w*.028});
  fillC(g,ellP(w*.56,h*.68,h*.1,h*.1,16,R),"#e8b45a",{rnd:R,lw:w*.03,olw:w*.02});
  for(let i=0;i<3;i++){const a=i*Math.PI/3+.2;crayonLine(g,[[w*.56+Math.cos(a)*h*.09,h*.68+Math.sin(a)*h*.09],[w*.56-Math.cos(a)*h*.09,h*.68-Math.sin(a)*h*.09]],INK,w*.02,R)}
  fillC(g,[[w*.1,h*.36],[w*.9,h*.3],[w*.82,h*.62],[w*.2,h*.66]],"#e8a84a",{rnd:R,lw:w*.055,olw:w*.026});
  fillC(g,[[w*.3,h*.3],[w*.48,h*.3],[w*.48,h*.16],[w*.3,h*.16]],"#7fc4f0",{rnd:R,lw:w*.04,olw:w*.022,tooth:0});
  fillC(g,[[w*.5,h*.3],[w*.66,h*.3],[w*.66,h*.2],[w*.5,h*.2]],"#ff8f7a",{rnd:R,lw:w*.04,olw:w*.022,tooth:0});
  fillC(g,[[w*.4,h*.16],[w*.55,h*.16],[w*.55,h*.05],[w*.4,h*.05]],"#ffd35c",{rnd:R,lw:w*.04,olw:w*.022,tooth:0});
  crayonLine(g,[[w*.12,h*.42],[w*.03,h*.62]],INK,w*.035,R)},
cportal(g,w,h,R){const cx=w*.5,cy=h*.8,C=["#ff4a3a","#ff9a2a","#ffd23a","#4fc85a","#3f8ae8","#a45ae0"];
  for(let k=0;k<6;k++){const r1=w*.45-k*w*.05,r0=r1-w*.046;const pts=[];for(let i=0;i<=30;i++){const a=Math.PI+(i/30)*Math.PI;pts.push([cx+Math.cos(a)*r1,cy+Math.sin(a)*r1])}for(let i=30;i>=0;i--){const a=Math.PI+(i/30)*Math.PI;pts.push([cx+Math.cos(a)*r0,cy+Math.sin(a)*r0])}fillC(g,pts,C[k],{rnd:R,lw:w*.02,olw:w*.017,tooth:420})}
  fillC(g,ellP(cx,cy,w*.16,w*.16,20,R),"#fff6d8",{rnd:R,hi:"#ffffff",shade:"#ffe1a8",lw:w*.02,olw:w*.016});
  fillC(g,starPts(cx,cy-w*.08,w*.075,-Math.PI/2),"#ffd23a",{rnd:R,lw:w*.03,olw:w*.02,tooth:0});
  fillC(g,starPts(w*.17,h*.72,w*.04,-Math.PI/2+.3),"#ffd23a",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});
  fillC(g,starPts(w*.84,h*.68,w*.035,-Math.PI/2-.2),"#ff9ec4",{rnd:R,lw:w*.02,olw:w*.016,tooth:0});
  [[w*.2,h*.82],[w*.8,h*.82]].forEach(([x,y])=>{fillC(g,ellP(x,y,w*.075,w*.045,16,R),"#fffdf6",{rnd:R,shade:"#bcd6ee",lw:w*.022,olw:w*.018,tooth:0})});}
};
function sprTex(k){const key="sp-"+k;if(texs[key])return texs[key];const d=SPD[k],W=d[0],H=d[1];const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  const tc=document.createElement("canvas");tc.width=W;tc.height=H;const tg=tc.getContext("2d");DRW[k](tg,W,H,rand(731+k.length*97+W));
  if(!NOSH[k]&&typeof g.filter==="string"){g.save();g.filter="brightness(0) saturate(0) opacity(0.22) blur("+Math.max(2,Math.round(W*.011))+"px)";g.drawImage(tc,Math.round(W*.014),Math.round(W*.018));g.restore();}
  g.drawImage(tc,0,0);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.minFilter=T.LinearFilter;t.generateMipmaps=false;A.keepTex(t);return texs[key]=t}
function sprMat(k){const key="sm-"+k;if(texs[key])return texs[key];const m=new T.MeshBasicMaterial({map:sprTex(k),transparent:true,alphaTest:.05,side:T.DoubleSide,toneMapped:false,fog:false,depthWrite:true});m.userData.k33=k;return texs[key]=m}
/* 도화지 들판 타일 · 땅속 크레용 종이 타일 */
function grassTex(){if(texs.grass)return texs.grass;const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d"),R=rand(51);g.fillStyle="#8ed36a";g.fillRect(0,0,256,256);
  g.save();g.beginPath();g.rect(0,0,256,256);g.clip();hatch(g,{x0:0,y0:0,x1:256,y1:256},"#b6ec8e",-.5,16,7,.5,R);hatch(g,{x0:0,y0:0,x1:256,y1:256},"#5fae4e",-.5,22,6,.4,R);
  g.fillStyle="rgba(255,249,236,.75)";for(let i=0;i<420;i++)g.fillRect(R()*256,R()*256,1+R()*2.5,1+R()*2);
  for(let i=0;i<8;i++){const x=R()*256,y=R()*256;g.fillStyle=["#ff6ab0","#ffd21a","#ffffff"][i%3];g.beginPath();g.arc(x,y,3.2,0,TAU);g.fill();g.fillStyle="#ffb020";g.beginPath();g.arc(x,y,1.4,0,TAU);g.fill()}
  g.restore();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;A.keepTex(t);return texs.grass=t}
function dirtTex(){if(texs.dirt)return texs.dirt;const c=document.createElement("canvas");c.width=512;c.height=512;const g=c.getContext("2d"),R=rand(67);
  const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,"#e8a86a");gr.addColorStop(.3,"#b96a3a");gr.addColorStop(1,"#9a5838");g.fillStyle=gr;g.fillRect(0,0,512,512);
  g.save();g.beginPath();g.rect(0,0,512,512);g.clip();hatch(g,{x0:0,y0:0,x1:512,y1:512},"#ffd09a",-.55,26,10,.35,R);hatch(g,{x0:0,y0:0,x1:512,y1:512},"#7a4020",-.55,34,10,.35,R);
  g.fillStyle="rgba(255,240,215,.5)";for(let i=0;i<900;i++)g.fillRect(R()*512,R()*512,2+R()*4,1+R()*3);
  for(let i=0;i<9;i++){const x=R()*512,y=512*(.3+R()*.65),s=6+R()*9;g.strokeStyle="rgba(60,32,18,.75)";g.lineWidth=3;g.fillStyle="rgba(255,235,205,.5)";for(const ox of [-512,0,512]){g.beginPath();g.ellipse(x+ox,y,s*1.3,s,0,0,TAU);g.fill();g.stroke()}}
  g.strokeStyle=INK;g.lineWidth=6;g.beginPath();for(let x=0;x<=512;x+=16)g.lineTo(x,5+(x%512?R()*4:2));g.stroke();g.restore();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=T.wrapT=T.RepeatWrapping;t.anisotropy=4;A.keepTex(t);return texs.dirt=t}
function haloTex(){if(texs.halo)return texs.halo;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"rgba(255,250,220,1)");q.addColorStop(.4,"rgba(255,240,180,.55)");q.addColorStop(1,"rgba(255,220,140,0)");g.fillStyle=q;g.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return texs.halo=t}


/* ---------- 바닥: 3-1·3-2·3-4 에서 확정된 방식 그대로 (모눈종이 블록 · 크레용 덮개 · 살구빛 크레용 벽돌 · 무지개 크레용 발판) ---------- */
function blockMat(o){const m=A.std({color:16777215,roughness:.96,envMapIntensity:.12,flatShading:true});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uL={value:o.line};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>\nvarying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uL;
float h31(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n31(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h31(i),h31(i+vec2(1.0,0.0)),f.x),mix(h31(i+vec2(0.0,1.0)),h31(i+vec2(1.0,1.0)),f.x),f.y);}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=floor(q);vec2 f=fract(q);
vec3 base=mix(uA,uB,h31(id+1.3));base=mix(base,uC,step(0.74,h31(id+7.7))*0.6);base*=0.92+0.14*h31(id+13.1);
float ang=h31(id+21.0)*.9-.45;vec2 dq=vec2(cos(ang)*q.x-sin(ang)*q.y,sin(ang)*q.x+cos(ang)*q.y);
float st=sin(dq.y*44.0+h31(vec2(id.x,floor(dq.y*7.0)))*6.28)*smoothstep(.25,.55,n31(q*11.0+3.0));
base*=1.0+0.085*st;
base*=0.965+0.07*h31(floor(q*130.0));
vec2 e=vec2(.5)-abs(f-0.5);float ed=min(e.x,e.y);float wob=(n31(q*23.0)-.5)*.02;
float ln=1.0-smoothstep(.03,.06+wob,ed);base=mix(base,uL,ln*.82);
float rim=smoothstep(.16,.085,ed)*(1.0-ln);base=mix(base,vec3(1.0),rim*.3);
diffuseColor.rgb*=base;}`)};m.customProgramCacheKey=()=>"lookcrayon33";return m}

/* 벽돌: 살구빛 크레용 종이 벽돌 (캔버스 그림) */
function brickMat(){if(texs.bm)return texs.bm;const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=rand(73);
  g.fillStyle="#f3c2a2";g.fillRect(0,0,128,64);
  g.fillStyle="#ff9f7c";g.fillRect(7,7,114,50);
  for(let i=0;i<46;i++){g.strokeStyle=i%2?"rgba(255,232,204,.5)":"rgba(205,105,78,.35)";g.lineWidth=2+R()*2;const x=R()*128,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*18,y-6-R()*7);g.stroke()}
  g.fillStyle="rgba(255,255,255,.18)";for(let i=0;i<26;i++)g.fillRect(R()*128,R()*64,2+R()*3,1+R()*2);
  g.strokeStyle="#b35a4a";g.lineWidth=5;g.lineJoin="round";g.beginPath();
  for(let x=6;x<=122;x+=8)g.lineTo(x,6+(x%16?R()*2.2:1));for(let y=8;y<=58;y+=8)g.lineTo(122-(y%16?R()*2:1),y);
  for(let x=120;x>=6;x-=8)g.lineTo(x,58+(x%16?R()*2:0));for(let y=56;y>=8;y-=8)g.lineTo(6-(y%16?R()*1.5:0),y);g.closePath();g.stroke();
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.9,envMapIntensity:.16});texs.bm=m;return m}

/* 움직이는 발판: 알록달록 무지개 크레용 발판 */
function moverMat(){if(texs.mm)return texs.mm;const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d"),R=rand(97);
  const cols=["#ff9ec4","#ffd451","#9fe3a4","#8fd0ff","#b79cf0","#ffb073"];g.fillStyle="#fff6e6";g.fillRect(0,0,256,64);
  g.save();g.beginPath();g.rect(4,4,248,56);g.clip();for(let i=0;i<18;i++){g.fillStyle=cols[i%6];g.beginPath();g.moveTo(i*16-10,0);g.lineTo(i*16+18,0);g.lineTo(i*16-10,64);g.lineTo(i*16-38,64);g.closePath();g.fill()}
  for(let i=0;i<60;i++){g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=2;const x=R()*256,y=R()*64;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+R()*14,y-6-R()*6);g.stroke()}g.restore();
  g.strokeStyle="#a85578";g.lineWidth=5;g.lineJoin="round";g.strokeRect(4,4,248,56);
  for(let i=0;i<5;i++)starC(g,26+i*51,32,11,"#ffffff");
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;A.keepTex(map);
  const m=A.std({color:16777215,map,roughness:.85,envMapIntensity:.2});texs.mm=m;return m}
function starC(g,x,y,r,fill){g.beginPath();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*rr,y-Math.sin(a)*rr)}g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle="rgba(190,110,140,.8)";g.lineWidth=2;g.stroke()}


const CAPG={top:"#8edb88",back:"#67bf7a",lip:"#c6f1b0",low:"#4ea465"};
function capGeo(v){const NX=12,drip=x=>{const a=[[1,2,.10],[2,1,.13],[1,3,.08]][v];return .07+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.3)+.05*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,top=lin(CAPG.top),back=lin(CAPG.back),lip=lin(CAPG.lip),low=lin(CAPG.low);
  for(let i=0;i<=NX;i++){const x=i/NX,d=drip(x);
    [[-.66,-.05,0,0,-1,back],[-.66,.05,0,.6,-.8,back],[-.3,.055,0,1,0,top],[.3,.055,0,1,0,top],[.6,.051,0,.95,.3,lip],[.655,.015,0,.7,.7,lip],[.675,-.04,0,.15,1,top],[.67,-.04-d*.6,0,-.05,1,low],[.635,-.05-d,0,-.6,.7,low]].forEach(q=>{pos.push(x-.5,q[1],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

function starGeo(R){const N=10,r=R*.46,P=[];for(let i=0;i<N;i++){const a=Math.PI/2+i*6.2832/N,rr=i%2?r:R;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}
  const pos=[],col=[];const tri=(a,b,c,sh)=>{pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++)col.push(sh,sh,sh)};
  for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N];tri([0,0,R*.11],[p[0],p[1],0],[q[0],q[1],0],.95);tri([0,0,-R*.11],[q[0],q[1],0],[p[0],p[1],0],.76)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}

/* 같은 모양을 22칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=22,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3,R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="skylook33";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});return out}



/* ---------- 뒤 풍경: 원작 납작 크레용 그림책(종이 레이어 + 검은 윤곽선 + 빗금)을 고해상도로 업그레이드 ---------- */
function world(def){const W3=A.W3,L=A.L,R=rand(3303),Wd=L.W||200;
  S={group:W3.group,par:[],anim:[],jit:[],t:0,hero:null};
  const addM=m=>{m.name="skylook33";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);return m};
  const place=(k,H,x,y,z,o)=>{o=o||{};const d=SPD[k],g=new T.PlaneGeometry(H*d[0]/d[1],H);if(!o.center)g.translate(0,H/2,0);const m=new T.Mesh(g,sprMat(k));m.position.set(x,y,z);m.rotation.z=o.rz||0;if(o.flip)m.scale.x=-1;addM(m);
    if(o.k!==undefined)S.par.push({m,x0:x,k:o.k});if(o.jit!==false)S.jit.push({m,r0:o.rz||0,sx:m.scale.x,sy:m.scale.y});return m};
  const rr=(a,b)=>a+R()*(b-a);
  /* 하늘: 카메라를 따라오는 도화지 하늘(원작 CR58.sky 와 같은 방식) */
  {const m=new T.Mesh(new T.PlaneGeometry(1,1),sprMat("sky"));m.renderOrder=-50;addM(m);S.sky=m;}
  /* 먼 언덕 · 구름 · 해 */
  const kF=.78;for(let x=-40;x<Wd*(1-kF)+50;x+=30)place("hillB",9,x,-1.2,-46,{k:kF,flip:R()<.5,jit:false});
  for(let i=0;i<7;i++)place("cloud",rr(3.5,6),rr(-30,Wd*.15+40),rr(13,20),-52-i,{k:.86});
  {const m=place("sun",8,10,17,-58,{k:.93,jit:false});S.anim.push({m,spin:.0015});}
  /* 가까운 언덕 */
  const kM=.42;for(let x=-30;x<Wd*(1-kM)+40;x+=19)place("hillF",6.2,x,-1,-18,{k:kM,flip:R()<.5,jit:false});
  /* 들판 바닥(도화지 잔디)과 땅속 크레용 종이 */
  {const gt=grassTex().clone();gt.needsUpdate=true;gt.repeat.set((Wd+120)/14,40/14);const gs=new T.Mesh(new T.PlaneGeometry(Wd+120,40),new T.MeshBasicMaterial({map:gt,fog:false,toneMapped:false}));gs.rotation.x=-Math.PI/2;gs.position.set(Wd/2,-1.3,-20);addM(gs);
   const dt=dirtTex().clone();dt.needsUpdate=true;dt.repeat.set((Wd+120)/12,1);const dm=new T.Mesh(new T.PlaneGeometry(Wd+120,12),new T.MeshBasicMaterial({map:dt,fog:false,toneMapped:false}));dm.position.set(Wd/2,-7.3,-2);addM(dm);}
  /* 가까운 들판 소품 (울타리·나무·꽃·덤불꽃) */
  const PROPS=[["hut",3.4],["tree",3.8],["flower",1.05],["fence",1.15],["dots",1.2],["tree",3.4],["flower",1.0]];
  for(let x=6;x<Wd-6;x+=rr(5,9)){const q=PROPS[(R()*PROPS.length)|0],gy=L.topAt?L.topAt(Math.floor(x)):2;if(gy>5||gy<1)continue;place(q[0],q[1]*rr(.85,1.15),x,gy-.05,rr(-4.5,-3.2),{flip:R()<.5});}
  /* 장난감 마을 지붕들: 알록달록 크레용 집·빨간 헛간·풍차·버스·달구지 (한 폭의 그림책 배경) */
  const FEAT=[["house",5.6],["tree",4.0],["barn",4.4],["house2",5.1],["windmill",5.6],["hut",4.0],["bus",2.4],["tree",3.8],["cart",2.2],["house",5.2],["house2",4.9],["windmill",5.3]];
  const N=15;for(let i=0;i<N;i++){const q=FEAT[i%FEAT.length];const x=14+i*((Wd-14-16)/(N-1))+rr(-2.4,2.4);const gy=L.topAt?L.topAt(Math.floor(x)):2;if(gy>5||gy<1)continue;const H=q[1]*rr(.93,1.08),z=rr(-10,-7);
    if(q[0]==="windmill"){place("windmill",H,x,gy-.15,z);const s=place("wmsail",H*.72,x,gy-.15+H*.61,z+.05,{center:true,jit:false});S.anim.push({m:s,spin:-.011,ph:R()*6.3});}
    else place(q[0],H,x,gy-.15,z,{flip:(q[0]==="tree"||q[0]==="hut")?R()<.5:false});}
}

/* ---------- 바닥 재질·문: 월드가 다 지어진 뒤 ---------- */
function after(def){if(!on(def)){if(S)S=null;if(blob0&&A.blob){A.blob.material.map=blob0;blob0=null}return}
  const W3=A.W3,L=A.L,M=A.M,R=rand(29),V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 땅: 크림·살구·버터빛 모눈종이 블록 (크레용 빗금 + 손그림 테두리) */
  const ground=blockMat({a:V("#ffd6a8"),b:V("#ffbd84"),c:V("#ffe072"),line:V("#a8523f")});
  W3.group.traverse(o=>{if(!o.isInstancedMesh||o.name==="skylook33")return;
    if(o===W3.capMesh){o.visible=false;return}
    if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=ground;return}
    o.visible=false;});
  /* 발판 윗면: 둥근 파스텔 민트 덮개 + 뒤쪽 가장자리에 작은 종이별 싹 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.1,tx:x,ty:y,tv:A.TS});
  S.capM=new T.MeshLambertMaterial({vertexColors:true});S.capChunks=[];
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5}).forEach(m=>S.capChunks.push(m))});
  {const stM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lin("#fff0c8"),emissiveIntensity:.2});
   const SC=["#ffd451","#ff9ec4","#8fd0ff","#b79cf0","#ffa45c","#fff6e0"].map(lin),list=[],r2=rand(37);
   for(let x=0;x<L.W;x++)for(let y=0;y<L.H-1;y++)if(L.t[y*L.W+x]===A.TS&&!L.t[(y+1)*L.W+x]){
     if(r2()<.4){const n=1+(r2()*2|0);for(let k=0;k<n;k++){const s=.8+r2()*.7;list.push({x:x+.16+r2()*.68,y:y+1.06+.2*s,z:-.6+r2()*.1,s,a:(r2()-.5)*.5,t:(r2()-.5)*.45,c:SC[(r2()*6)|0],tx:x,ty:y,tv:A.TS})}}
   }
   if(list.length)field(starGeo(.2),stM,list,{r:1,recv:false}).forEach(m=>S.capChunks.push(m));}
  /* 벽돌: 살구빛 크레용 종이 벽돌 */
  const brick=brickMat(),old=W3.brickMat;for(const k in W3.tiles)if(W3.tiles[k].material===old)W3.tiles[k].material=brick;W3.brickMat=brick;
  /* 움직이는 발판: 알록달록 무지개 크레용 발판 (대관람차 의자·축은 원작 크레용 그림 그대로) */
  const mv=moverMat(),tr=A.std({color:16777215,roughness:.9,envMapIntensity:.12});tr.color.copy(lin("#b06a9a"));
  (L.movers||[]).forEach(m=>{if(!m.mesh||m.g46==="wheel")return;m.mesh.material=mv;m.mesh.children.forEach(c=>{if(c.isMesh)c.material=tr})});
  /* 끝 문: 기존 크레용 포털 종이와 뒤의 돌문(돌기둥·문틀·문판·옛 빛망울)을 숨기고, 고해상도 크레용 무지개 문 그림으로 */
  {const mossy=A.stone(true).map;
   W3.group.traverse(o=>{if(!o)return;
     if(o.isSprite){if(Math.abs((o.position?o.position.x:0)-L.exitX)<2.2)o.visible=false;return}
     if(!o.isMesh||!o.material||o.isInstancedMesh)return;const m=o.material;
     if((m.userData&&m.userData.k58==="cportal")||m===M.chim||(m.map&&m.map===mossy)||(m.isMeshBasicMaterial&&o.geometry&&o.geometry.type==="PlaneGeometry"&&Math.abs((o.position?o.position.x:0)-L.exitX)<2.2&&o.position.z<-.5))o.visible=false;});}
  {let ty=2;try{ty=L.topAt?L.topAt(Math.floor(L.exitX)):2}catch(e){}const x=L.exitX,d=SPD.cportal,H=3.9;
   const g=new T.PlaneGeometry(H*d[0]/d[1],H);g.translate(0,H/2,0);const m=new T.Mesh(g,sprMat("cportal"));m.position.set(x,ty-.05,-.88);m.name="skylook33";m.frustumCulled=false;W3.group.add(m);
   const dg=new T.Sprite(new T.SpriteMaterial({map:haloTex(),color:lin("#fff3c0"),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));dg.scale.set(4.8,4.8,1);dg.position.set(x,ty+1.9,-.82);dg.material.opacity=.42;dg.name="skylook33";W3.group.add(dg);}
}
/* 깨진 블록 위 덮개·종이별 싹: 타일이 원래 값에서 바뀌면(파괴·소멸) 그 칸 인스턴스를 0 크기로 숨긴다 (#428) */
const capZero=new T.Matrix4().makeScale(0,0,0);
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}
/* 매 화면: 하늘은 카메라를 따라오게, 겹마다 다른 속도로 패럴랙스, 풍차 날개·해는 돌리고, 종이 조각은 살짝 흔들린다(원작 boil/jit 결) */
function tick(){if(!S||!A.L||!on(A.L.def))return;const st=A.state;if(st==="map"||st==="select")return;capSync();
  const cam=A.cam,c=A.camera,sk=S.sky;S.t+=1/60;
  if(sk){const d=100,fov=(c.fov||50)*Math.PI/180,h=2*d*Math.tan(fov/2)*1.25,w=h*(c.aspect||1.6)*1.1;const v=S._v||(S._v=new T.Vector3());c.getWorldDirection(v);sk.position.copy(c.position).addScaledVector(v,d);sk.quaternion.copy(c.quaternion);sk.scale.set(w,h,1)}
  const cx=cam?cam.x:0;for(let i=0;i<S.par.length;i++){const p=S.par[i];p.m.position.x=p.x0+p.k*cx}
  for(let i=0;i<S.anim.length;i++){const a=S.anim[i];if(a.spin)a.m.rotation.z+=a.spin}
  const f=Math.floor(S.t*60/8);if(f!==S.jf){S.jf=f;for(let i=0;i<S.jit.length;i++){const j=S.jit[i],v=Math.sin(f*12.9898+i*78.233)*43758.5453,q=v-Math.floor(v);j.m.rotation.z=j.r0+(q-.5)*.035;j.m.scale.x=j.sx*(1+(q-.5)*.022);j.m.scale.y=j.sy*(1-(q-.5)*.022)}}
  hero()}
const GRADE=null;

/* ---------- 표정과 옷 (1-1·2-1·3-1 새 그림체와 같은 장난감 결) ---------- */
const FACES={baro:{skin:"#f6c39a",cheek:"#f2776c",ink:"#1f2c55",bangs:"#5a361c",line:"#4a2c18",look:{ey:70,ex:26,eye:1.02,side:1,iris:"#5aa0f2"}}};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;A.keepTex(t);return texs[key]=t}
function faceTex(mood){return tex("w33f-"+mood,256,256,g=>{g.scale(2,2);const f=FACES.baro,N=128,L=f.look,ex=L.ex||27,ey=L.ey||66,big=L.eye||1,ln=f.line||f.ink;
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
function soft(){return tex("w33-blob",64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,"rgba(0,0,0,.9)");q.addColorStop(.55,"rgba(0,0,0,.5)");q.addColorStop(1,"rgba(0,0,0,0)");g.clearRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w)})}
const MOOD={open:"calm",blink:"blink",hurt:"surprise",happy:"smile",focus:"focus"};
function face53(skin,ex){if(!S||!ON||!on(A.L&&A.L.def))return null;if(skin!=="cap")return null;return faceTex(A.state==="dying"&&ex==="hurt"?"sulk":MOOD[ex]||"calm")}
function cloth(slot){return tex("w33-cl-"+slot,64,128,(g,w,h)=>{const v=(y,H,a,b)=>{const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,w,H)};
  if(slot==="leg"){v(0,h*.8,"#3c4f78","#2c3c61");v(h*.8,h*.2,"#8a5636","#6d4128");g.fillStyle="#a86c45";g.fillRect(0,h*.8,w,5);return}
  if(slot==="arm"){v(0,h*.42,"#ffd84f","#f4bf2c");v(h*.42,h*.58,"#f8caa2","#f0b68c");g.fillStyle="#fff3cf";g.fillRect(0,h*.38,w,7);return}
  if(slot==="skin"){v(0,h,"#f8caa2","#f0b68c");return}if(slot==="cap"){v(0,h,"#ffd84f","#ffd84f");return}if(slot==="pants"){v(0,h,"#33456c","#33456c");return}
  v(0,h*.84,"#ffdc58","#f5bf2b");v(h*.84,h*.16,"#3c4f78","#33456c");g.fillStyle="#5b3a26";g.fillRect(0,h*.81,w,6);
  if(slot==="front"){g.fillStyle="#f8caa2";g.beginPath();g.moveTo(w*.36,0);g.lineTo(w*.5,14);g.lineTo(w*.64,0);g.fill();g.fillStyle="#fff6e2";[-1,1].forEach(s=>{g.beginPath();g.moveTo(w*.5,15);g.lineTo(w*(.5+s*.17),0);g.lineTo(w*(.5+s*.27),4);g.lineTo(w*(.5+s*.13),20);g.fill()});g.fillStyle="#fffbe8";[34,54,74].forEach(y=>{g.beginPath();g.ellipse(w/2,y,2.4,2.8,0,0,7);g.fill()});g.fillStyle="#ffd766";g.fillRect(w*.42,h*.8,w*.16,8)}})}
function headSide(){return tex("w33-hs",64,64,(g,w,h)=>{g.fillStyle="#f4bf95";g.fillRect(0,0,w,h);g.fillStyle="#5a361c";g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,26);g.quadraticCurveTo(w*.7,24,w*.58,38);g.quadraticCurveTo(w*.4,50,0,48);g.fill();g.fillStyle="#e8a67d";g.beginPath();g.ellipse(w*.5,h*.62,5,7,0,0,7);g.fill()})}
function hero(){const p=A.player;if(!p||!p.userData.face53)return;const u=p.userData,F=u.face53;
  if(S.hero!==p){S.hero=p;S.idle=0;const hd=u.limbs.head.children.find(m=>m.isMesh),bd=u.limbs.body.children.find(m=>m.isMesh&&Array.isArray(m.material));
      const put=(m,t)=>{if(!m)return;m.map=t;m.bumpMap=null;if(m.userData&&m.userData.baseMap)m.userData.baseMap=t;m.roughness=.8;m.needsUpdate=true};
      const HM=hd.material;put(HM[0],headSide());put(HM[1],headSide());put(HM[3],cloth("skin"));put(HM[4],faceTex("calm"));
      const BM=bd.material;put(BM[0],cloth("side"));put(BM[1],cloth("side"));put(BM[2],cloth("cap"));put(BM[3],cloth("pants"));put(BM[4],cloth("front"));put(BM[5],cloth("side"));
      const AM=u.limbs.armL.children[0].material;put(AM[0],cloth("arm"));put(AM[2],cloth("cap"));put(AM[3],cloth("skin"));const LM=u.limbs.legL.children[0].material;put(LM[0],cloth("leg"));put(LM[2],cloth("pants"));
      F.ex="";F.m.visible=false}
  const pl=A.pl;if(A.blob&&A.blob.material.map!==soft()){blob0=A.blob.material.map;A.blob.material.map=soft()}
  S.idle=pl&&Math.abs(pl.vx)<.002&&pl.ground&&A.state==="play"?S.idle+1:0;
  if(S.mood){F.mat.map=faceTex(S.mood);F.m.visible=true}else if(S.idle>420&&F.ex==="open"){F.mat.map=faceTex("sleepy");F.m.visible=true;S.slp=1}else if(S.slp){S.slp=0;F.m.visible=false;F.mat.map=faceTex("calm")}}

const api={on,world,after,tick,face53,bori:h=>h,sun:()=>null,grade:()=>null,mood:k=>{if(S)S.mood=k||null},state:()=>S};
return api}

window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W33=make(A);
  const is33=d=>!!d&&d.id==="3-3";
  return {
    on:d=>is33(d)?W33.on(d):m1.on(d),
    world:d=>{if(is33(d))W33.world(d);else m1.world(d)},
    after:d=>{if(is33(d)){try{m1.after(d)}catch(e){}W33.after(d)}else{W33.after(d);m1.after(d)}},
    tick:()=>{m1.tick();W33.tick()},
    face53:(skin,ex)=>{const t=m1.face53(skin,ex);if(t)return t;return W33.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun();if(s)return s;return W33.sun()},
    grade:()=>{const g=m1.grade();if(g)return g;return W33.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W33.mood(k)},
    state:()=>W33.state()||(m1.state?m1.state():null)};
};
})();
