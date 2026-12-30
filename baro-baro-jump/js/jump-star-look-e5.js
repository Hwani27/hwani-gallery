/* 지금 바로 점프 — 외전 보스 무대 'E-5 실사 바로'(테마 dreamb, uid dream-5, wk dream, n595 5, bossKind rssboss) 전용 새 그림체
   - 기본으로 이 무대에서만 켜진다. 주소에 ?look=off (?look=0 · ?look=classic 도 같음)를 붙이면 이 파일은 로드 즉시 return(예전 그림체 그대로).
   - 보이는 모양만 바꾼다. 타일, 적·보스 자리와 AI, 속도, 부딪히는 크기, 카메라, 난이도, 저장·광고·결제는 건드리지 않는다.
   - 꿈의 가장 깊은 곳 '달빛 거울 회랑': E-4(보랏빛 장미창 홀)보다 한 단계 더 깊은 남청·보랏빛 성 홀. 가느다란 뾰족 아치 창과 달빛 거울,
     은빛 달과 내려오는 달빛 기둥, 차가운 안개. 밝은 노랑·파랑 옷을 입은 '실사 바로'의 윤곽과 뻗는 팔, 머리를 밟을 자리가
     중간 톤의 남보라 배경 위에서 또렷하게 보이도록 배경은 차갑고 은은하게, 보스 뒤 창 하단은 어둡게 둔다.
   - E-4 그림자 바로도 테마가 dreamb 이므로 테마만으로 판별하지 않는다. uid dream-5 / (wk dream && n595 5 && bossKind rssboss) 로만 켠다.
   - 그림 파일은 없다. 모든 모양·무늬·하늘은 모양과 셰이더, 작은 캔버스로 만든다. */
(function(){
"use strict";
const T=window.THREE;
if(!T)return;
let STAR=true;try{const lk=new URLSearchParams(location.search).get("look");STAR=!(lk==="off"||lk==="0"||lk==="classic")}catch(e){}
if(!STAR)return;                                /* ?look=off (=0 · classic) 면 기존 JUMPLOOK 체인을 건드리지 않는다 */
const BASE=typeof window.JUMPLOOK==="function"?window.JUMPLOOK:null;
const NOOP={on:()=>false,world(){},after(){},tick(){},face53:()=>null,bori:h=>h,sun:()=>null,grade:()=>null,mood(){},state:()=>null};

/* E-5 실사 바로 한 스테이지에만. 같은 theme dreamb 인 E-4(dboss)·컷신(def.id="cut")과 겹치지 않는다 */
const isReal=def=>!!def&&def.id!=="cut"&&(def.uid595==="dream-5"||(def.wk==="dream"&&def.n595===5&&def.bossKind==="rsboss"));
function make(A){
const on=def=>STAR&&isReal(def);
/* 달빛: 왼쪽 위 앞. 그림자·림라이트 방향 */
const SUN=[-12,10,7];
const lin=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
/* 한 단계 더 깊은 남청·보랏빛 달빛 거울 회랑 팔레트 (E-4 보랏빛 장미창 홀보다 차갑고 어둡게, 보스 뒤는 중간 톤) */
const PAL={skyTop:"#050822",skyMid:"#0c1240",skyLow:"#1e2066",skyHor:"#3e3b96",wash:"#2d2a7c",silver:"#8d8ee0",
  haze:"#2e2f80",hazeCool:"#181a58",hazeWarm:"#3e3c94",moon:"#e4ecff"};
const HZC=lin(PAL.haze);
let S=null;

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
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const ball=(r,x,y,z,detail,sy)=>{const g=detail<0?new T.OctahedronGeometry(r):new T.IcosahedronGeometry(r,detail);g.scale(1,sy||1,1);g.translate(x,y,z);return g};
/* 같은 모양을 W칸 덩어리로 나눠 한 번에 그린다. 화면 밖 덩어리는 그리지 않는다 */
function field(geo,mat,list,o){o=o||{};const W=o.W||60,by=new Map,out=[];list.forEach(p=>{const k=Math.floor(p.x/W);(by.get(k)||by.set(k,[]).get(k)).push(p)});
  const d=new T.Object3D,c=new T.Color;
  by.forEach((ps,k)=>{const g=new T.BufferGeometry;for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
    const cx=k*W+W/2;let y=0,z=0;ps.forEach(p=>{y+=p.y;z+=p.z});y/=ps.length;z/=ps.length;let R=0;ps.forEach(p=>R=Math.max(R,Math.hypot(p.x-cx,p.y-y,p.z-z)));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),R+(o.r||1));
    const m=new T.InstancedMesh(g,mat,ps.length);m.name="e5look";m.userData.pts=ps;
    ps.forEach((p,i)=>{d.position.set(p.x-cx,p.y-y,p.z-z);d.rotation.set(0,p.a||0,p.t||0);d.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.zz||p.w||1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,p.c?c.copy(p.c):c.setScalar(p.k||1))});
    m.position.set(cx,y,z);m.castShadow=!!o.cast;m.receiveShadow=o.recv!==false;S.group.add(m);out.push(m)});
  return out}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.28,"rgba(255,255,255,.72)");q.addColorStop(.62,"rgba(255,255,255,.18)");q.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return glowTex.t=t}
function shadowTex(){if(shadowTex.t)return shadowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,32);
  q.addColorStop(0,"rgba(7,4,26,.74)");q.addColorStop(.45,"rgba(7,4,26,.44)");q.addColorStop(1,"rgba(7,4,26,0)");
  g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);A.keepTex(t);return shadowTex.t=t}
function mkTex(w,h,draw,repeat){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);
  const t=new T.CanvasTexture(c);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.wrapS=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=4;A.keepTex(t);return t}

/* ---------- 절차적 캔버스 1: 뾰족 아치 '달빛 유리' 창 회랑(가로 타일) ---------- */
const WIN_COL=[["#1e2c6e","#3a4fa0"],["#2e2a76","#514ca8"],["#232f7c","#3f55b0"],["#3a2c82","#5a4cb2"],["#1c3a76","#3864ac"],["#2c3680","#4a5ab4"],["#3e2a6c","#6250a6"]];
function wallTex(){
  return mkTex(1024,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const bay=256;
    for(let i=0;i<4;i++){
      const bx=i*bay;
      /* 창 뒤 은빛 달빛 후광 */
      let gl=g.createRadialGradient(bx+128,190,10,bx+128,190,140);gl.addColorStop(0,"rgba(150,175,255,.22)");gl.addColorStop(.55,"rgba(96,120,230,.09)");gl.addColorStop(1,"rgba(56,72,180,0)");
      g.fillStyle=gl;g.fillRect(bx,10,bay,420);
      /* 기둥(이음매 seamless: 양 끝 기둥은 반씩) */
      const pier=(x0,wd)=>{let pg=g.createLinearGradient(0,20,0,h);pg.addColorStop(0,"#202a66");pg.addColorStop(.5,"#171f52");pg.addColorStop(1,"#0c1236");
        g.fillStyle=pg;g.fillRect(x0,10,wd,h);
        g.fillStyle="rgba(160,185,255,.24)";g.fillRect(x0+3,10,3,h);g.fillStyle="rgba(6,8,28,.5)";g.fillRect(x0+wd-4,10,3,h);
        g.fillStyle="rgba(176,192,255,.30)";g.fillRect(x0,160,wd,6);g.fillRect(x0,300,wd,5);};
      pier(bx-15,30);
      if(i%2===0){
      /* 뾰족 고딕 아치 석재 프레임 */
      const arch=(inset,apex)=>{const x0=bx+52+inset,x1=bx+204-inset;g.beginPath();g.moveTo(x0,h);g.lineTo(x0,178);g.quadraticCurveTo(x0+6,apex+74,bx+128,apex);g.quadraticCurveTo(x1-6,apex+74,x1,178);g.lineTo(x1,h);g.closePath();return{x0,x1}};
      let a=arch(0,22);g.fillStyle="#171f54";g.fill();
      g.strokeStyle="rgba(150,172,255,.44)";g.lineWidth=3;g.stroke();
      /* 안쪽 창: 차가운 달빛 유리 */
      a=arch(14,46);
      g.save();g.beginPath();g.moveTo(a.x0,h);g.lineTo(a.x0,178);g.quadraticCurveTo(a.x0+6,120,bx+128,46);g.quadraticCurveTo(a.x1-6,120,a.x1,178);g.lineTo(a.x1,h);g.closePath();g.clip();
      let bg=g.createLinearGradient(0,46,0,h);bg.addColorStop(0,"#262f7c");bg.addColorStop(.55,"#3a3c92");bg.addColorStop(1,"#191f5c");g.fillStyle=bg;g.fillRect(a.x0,36,a.x1-a.x0,h);
      const R=rand(1300+i*77);
      /* 다이아몬드 유리 조각 */
      for(let y=56;y<h+20;y+=24)for(let x=a.x0-24;x<a.x1+24;x+=24){
        const off=((y/24)|0)%2?12:0,px=x+off,py=y;
        const c=WIN_COL[(Math.floor((px*13+py*7)/31)+i*3+((R()*3)|0))%WIN_COL.length];
        g.globalAlpha=.30+.18*R();
        g.fillStyle=R()<.5?c[0]:c[1];
        g.beginPath();g.moveTo(px,py-11);g.lineTo(px+10,py);g.lineTo(px,py+11);g.lineTo(px-10,py);g.closePath();g.fill();
        g.strokeStyle="rgba(10,14,46,.74)";g.lineWidth=2.4;g.stroke();
      }
      g.globalAlpha=1;
      /* 위쪽 초승달 달 문양 */
      const cx=bx+128,cy=112,rr=34;
      g.fillStyle="#121a4c";g.beginPath();g.arc(cx,cy,rr+5,0,7);g.fill();g.strokeStyle="rgba(170,190,255,.55)";g.lineWidth=3;g.stroke();
      g.fillStyle="#dbe6ff";g.beginPath();g.arc(cx-5,cy,rr-4,0,7);g.fill();
      g.fillStyle="#1a2662";g.beginPath();g.arc(cx+9,cy-5,rr-6,0,7);g.fill();
      g.fillStyle="#f0f6ff";g.beginPath();g.arc(cx+16,cy+13,3.4,0,7);g.fill();
      /* 돌 창살(트레이서리) */
      g.strokeStyle="#131a4e";g.lineWidth=6;g.beginPath();g.moveTo(cx,148);g.lineTo(cx,h);g.stroke();
      g.lineWidth=4;for(const yy of [232,320]){g.beginPath();g.moveTo(a.x0,yy);g.lineTo(a.x1,yy);g.stroke();}
      g.strokeStyle="rgba(150,170,255,.36)";g.lineWidth=1.5;g.beginPath();g.moveTo(cx-2,148);g.lineTo(cx-2,h);g.stroke();
      /* 유리 광채: 달빛 세로 반사 띠 */
      let sh=g.createLinearGradient(a.x0,58,a.x1,h);sh.addColorStop(0,"rgba(225,236,255,.12)");sh.addColorStop(.5,"rgba(170,190,255,.04)");sh.addColorStop(1,"rgba(140,160,255,.02)");
      g.fillStyle=sh;g.fillRect(a.x0,36,a.x1-a.x0,h);
      g.fillStyle="rgba(210,225,255,.07)";g.fillRect(bx+96,150,8,h);g.fillRect(bx+158,190,5,h);
      g.restore();
      /* 창 안쪽 테두리 */
      g.strokeStyle="rgba(12,16,48,.9)";g.lineWidth=4;g.beginPath();g.moveTo(a.x0,h);g.lineTo(a.x0,178);g.quadraticCurveTo(a.x0+6,120,bx+128,46);g.quadraticCurveTo(a.x1-6,120,a.x1,178);g.lineTo(a.x1,h);g.stroke();
      }else{
      /* 어두운 석벽 칸: 벽돌 결 + 달 거울 메달 + 좁은 란셋 창 */
      g.fillStyle="#151d50";g.fillRect(bx+15,40,226,h-40);
      g.strokeStyle="rgba(120,140,230,.15)";g.lineWidth=2;
      for(let y=70;y<h;y+=42){g.beginPath();g.moveTo(bx+15,y);g.lineTo(bx+241,y);g.stroke();}
      for(let r=0;r<10;r++)for(let x=bx+15+(r%2?28:0);x<bx+241;x+=56){g.beginPath();g.moveTo(x,70+r*42);g.lineTo(x,70+r*42+42);g.stroke();}
      /* 좁은 란셋 창 */
      const lx=bx+116,lw=24;
      g.fillStyle="#0e1644";g.beginPath();g.moveTo(lx-4,h);g.lineTo(lx-4,150);g.quadraticCurveTo(lx,86,lx+lw/2+4,64);g.quadraticCurveTo(lx+lw+4,86,lx+lw+4,150);g.lineTo(lx+lw+4,h);g.closePath();g.fill();
      let lg=g.createLinearGradient(0,70,0,h);lg.addColorStop(0,"#2c3e8a");lg.addColorStop(.6,"#3f50a0");lg.addColorStop(1,"#1a2460");g.fillStyle=lg;g.save();g.beginPath();g.moveTo(lx,h);g.lineTo(lx,150);g.quadraticCurveTo(lx+4,90,lx+lw/2,70);g.quadraticCurveTo(lx+lw-4,90,lx+lw,150);g.lineTo(lx+lw,h);g.closePath();g.fill();g.clip();
      for(let y=88;y<h;y+=22){g.fillStyle=(Math.floor(y/22)%2)?"rgba(170,200,255,.18)":"rgba(120,150,240,.20)";g.fillRect(lx,y,lw,20);g.strokeStyle="rgba(10,14,46,.7)";g.lineWidth=2;g.strokeRect(lx,y,lw,20);}
      g.restore();
      /* 달 거울 메달(타원) */
      g.fillStyle="#131b50";g.beginPath();g.ellipse(bx+128,236,30,40,0,0,7);g.fill();g.strokeStyle="rgba(170,190,255,.42)";g.lineWidth=3;g.stroke();
      let mg=g.createLinearGradient(0,198,0,276);mg.addColorStop(0,"#101846");mg.addColorStop(.55,"#33448f");mg.addColorStop(1,"#7b90d8");g.fillStyle=mg;g.globalAlpha=.8;g.beginPath();g.ellipse(bx+128,236,24,33,0,0,7);g.fill();g.globalAlpha=1;
      g.fillStyle="rgba(225,236,255,.55)";g.beginPath();g.arc(bx+121,244,15,0,7);g.fill();g.fillStyle="#28367e";g.beginPath();g.arc(bx+131,239,13,0,7);g.fill();
      }
    }
    /* 전체를 살짝 가라앉혀 중간 톤으로 */
    g.fillStyle="rgba(8,10,34,.42)";g.fillRect(0,0,w,330);
    /* 아래·위 가장자리 페이드(직선 끊김 0) */
    g.globalCompositeOperation="destination-out";
    let f=g.createLinearGradient(0,330,0,h);f.addColorStop(0,"rgba(0,0,0,0)");f.addColorStop(1,"rgba(0,0,0,1)");g.fillStyle=f;g.fillRect(0,330,w,h-330);
    let f2=g.createLinearGradient(0,0,0,34);f2.addColorStop(0,"rgba(0,0,0,.8)");f2.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=f2;g.fillRect(0,0,w,34);
    g.globalCompositeOperation="source-over";
  },true);
}
/* ---------- 절차적 캔버스 2: 보스 무대 뒤 '달 거울' 초승달 문 + 세로 달빛 창 (그라데이션 알파) ---------- */
function arenaTex(){
  return mkTex(640,860,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const cx=w/2;
    /* 전체 후광 */
    let halo=g.createRadialGradient(cx,330,20,cx,380,430);halo.addColorStop(0,"rgba(190,210,255,.34)");halo.addColorStop(.4,"rgba(90,120,235,.18)");halo.addColorStop(1,"rgba(40,56,170,0)");
    g.fillStyle=halo;g.fillRect(0,0,w,h);
    /* 바깥 고딕 아치 석재 틀 */
    const ox0=44,ox1=w-44;
    g.beginPath();g.moveTo(ox0,h);g.lineTo(ox0,360);g.quadraticCurveTo(ox0+16,150,cx,52);g.quadraticCurveTo(ox1-16,150,ox1,360);g.lineTo(ox1,h);g.closePath();
    let sg=g.createLinearGradient(0,60,0,h);sg.addColorStop(0,"#34438e");sg.addColorStop(.6,"#242f72");sg.addColorStop(1,"#121a4c");g.fillStyle=sg;g.fill();
    g.strokeStyle="rgba(170,192,255,.56)";g.lineWidth=6;g.stroke();
    /* 은빛 안쪽 띠 */
    g.strokeStyle="rgba(214,228,255,.5)";g.lineWidth=4;g.beginPath();g.moveTo(ox0+18,h);g.lineTo(ox0+18,360);g.quadraticCurveTo(ox0+30,164,cx,74);g.quadraticCurveTo(ox1-30,164,ox1-18,360);g.lineTo(ox1-18,h);g.stroke();
    /* 창 내부 */
    const ix0=ox0+30,ix1=ox1-30;
    g.save();g.beginPath();g.moveTo(ix0,h);g.lineTo(ix0,360);g.quadraticCurveTo(ix0+12,176,cx,92);g.quadraticCurveTo(ix1-12,176,ix1,360);g.lineTo(ix1,h);g.closePath();g.clip();
    let bg=g.createLinearGradient(0,90,0,h);bg.addColorStop(0,"#1c2268");bg.addColorStop(.35,"#2f2e84");bg.addColorStop(.7,"#222268");bg.addColorStop(1,"#0e1044");g.fillStyle=bg;g.fillRect(0,80,w,h);
    const R=rand(5051);
    /* 큰 다이아몬드 모자이크(차가운 남청) */
    for(let y=100;y<h+26;y+=30)for(let x=ix0-30;x<ix1+30;x+=30){const off=((y/30)|0)%2?15:0,px=x+off,py=y;
      const c=WIN_COL[(Math.floor((px*11+py*5)/37)+((R()*4)|0))%WIN_COL.length];
      g.globalAlpha=.34+.18*R();g.fillStyle=R()<.6?c[0]:c[1];
      g.beginPath();g.moveTo(px,py-14);g.lineTo(px+13,py);g.lineTo(px,py+14);g.lineTo(px-13,py);g.closePath();g.fill();
      g.strokeStyle="rgba(10,14,46,.78)";g.lineWidth=2.6;g.stroke();}
    g.globalAlpha=1;
    /* 위쪽 대형 초승달 달 거울 */
    const ry=300,rr=116;
    g.fillStyle="#101a52";g.beginPath();g.arc(cx,ry,rr+10,0,7);g.fill();g.strokeStyle="rgba(214,228,255,.62)";g.lineWidth=6;g.stroke();
    g.strokeStyle="rgba(150,172,255,.34)";g.lineWidth=3;g.beginPath();g.arc(cx,ry,rr+24,0,7);g.stroke();g.beginPath();g.arc(cx,ry,rr+40,0,7);g.stroke();
    /* 달 원반: 밝은 은빛 + 초승달 그림자 */
    let md=g.createRadialGradient(cx-38,ry-30,10,cx,ry,rr);md.addColorStop(0,"#ffffff");md.addColorStop(.45,"#dbe6ff");md.addColorStop(1,"#8ea4e8");
    g.save();g.beginPath();g.arc(cx,ry,rr,0,7);g.clip();g.fillStyle=md;g.fillRect(cx-rr,ry-rr,rr*2,rr*2);
    g.fillStyle="#1a2464";g.beginPath();g.arc(cx+48,ry-18,rr-10,0,7);g.fill();
    g.fillStyle="rgba(150,172,255,.22)";[[cx-70,ry+40,9],[cx-40,ry+64,6],[cx-84,ry+8,5],[cx-26,ry+36,4]].forEach(([x,y,a])=>{g.beginPath();g.arc(x,y,a,0,7);g.fill()});
    g.restore();
    /* 달 문 양옆 별가루 */
    g.fillStyle="rgba(236,244,255,.85)";[[cx-148,120,3],[cx+136,150,2.4],[cx+160,246,2],[cx-164,220,2.2],[cx+110,88,2.4],[cx-116,96,2]].forEach(([x,y,a])=>{g.beginPath();g.arc(x,y,a,0,7);g.fill()});
    /* 아래 세로 창: 은빛 창살 */
    [cx-84,cx+84].forEach(x=>{g.strokeStyle="#101a52";g.lineWidth=10;g.beginPath();g.moveTo(x,420);g.lineTo(x,h);g.stroke();g.strokeStyle="rgba(170,192,255,.34)";g.lineWidth=2;g.beginPath();g.moveTo(x-3,420);g.lineTo(x-3,h);g.stroke();});
    g.strokeStyle="#101a52";g.lineWidth=8;g.beginPath();g.moveTo(cx,420);g.lineTo(cx,h);g.stroke();
    g.strokeStyle="#101a52";g.lineWidth=9;g.beginPath();g.moveTo(ix0,420);g.lineTo(ix1,420);g.stroke();
    for(const yy of [530,650,770]){g.strokeStyle="#101a52";g.lineWidth=7;g.beginPath();g.moveTo(ix0,yy);g.lineTo(ix1,yy);g.stroke();}
    /* 유리 광채: 달빛 세로 반사 */
    let sh=g.createLinearGradient(ix0,100,ix1,h);sh.addColorStop(0,"rgba(225,236,255,.18)");sh.addColorStop(.5,"rgba(180,200,255,.05)");sh.addColorStop(1,"rgba(130,150,255,0)");
    g.fillStyle=sh;g.fillRect(0,80,w,h);
    g.fillStyle="rgba(214,228,255,.08)";g.fillRect(cx-40,420,10,h);g.fillRect(cx+46,480,6,h);
    g.restore();
    /* 창 살짝 위로 달빛 광선(아래로 퍼지는 반투명) */
    g.save();g.globalCompositeOperation="lighter";let beam=g.createLinearGradient(0,150,0,h);beam.addColorStop(0,"rgba(206,222,255,.16)");beam.addColorStop(1,"rgba(130,156,255,0)");
    g.fillStyle=beam;g.beginPath();g.moveTo(ix0+20,140);g.lineTo(ix1-20,140);g.lineTo(ix1+50,h);g.lineTo(ix0-50,h);g.closePath();g.fill();g.restore();
    /* 바닥 석대(접지) */
    let pl=g.createLinearGradient(0,h-90,0,h);pl.addColorStop(0,"rgba(18,24,68,0)");pl.addColorStop(.5,"rgba(20,26,72,.9)");pl.addColorStop(1,"rgba(14,18,56,1)");g.fillStyle=pl;g.fillRect(0,h-90,w,90);
  },false);
}
/* ---------- 절차적 캔버스 3: 달빛 광선 빔 ---------- */
function beamTex(){return mkTex(96,256,(g,w,h)=>{g.clearRect(0,0,w,h);
  const gx=g.createLinearGradient(0,0,w,0);gx.addColorStop(0,"rgba(200,210,255,0)");gx.addColorStop(.3,"rgba(200,210,255,.5)");gx.addColorStop(.7,"rgba(200,210,255,.5)");gx.addColorStop(1,"rgba(200,210,255,0)");
  g.fillStyle=gx;g.fillRect(0,0,w,h);
  g.globalCompositeOperation="destination-in";const gy=g.createLinearGradient(0,0,0,h);gy.addColorStop(0,"rgba(0,0,0,.9)");gy.addColorStop(.6,"rgba(0,0,0,.35)");gy.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gy;g.fillRect(0,0,w,h);},false)}

/* ---------- 재질: 보랏빛 석재 블록 (베벨 + 금빛 테 + 드문 스테인드글라스 상감) ---------- */
function blockMat(o,key){const m=A.std({color:16777215,roughness:.9,metalness:.02,envMapIntensity:.22});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uB={value:o.b};sh.uniforms.uC={value:o.c};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};
    sh.uniforms.uInk={value:o.ink};sh.uniforms.uAmber={value:o.amber};sh.uniforms.uCream={value:o.cream};sh.uniforms.uSz={value:new T.Vector2(o.w,o.h)};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uInk;uniform vec3 uAmber;uniform vec3 uCream;uniform vec2 uSz;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
float cu=q.x/uSz.x+0.001,cv=q.y/uSz.y+0.001;vec2 id=vec2(floor(cu),floor(cv));
vec2 lp=vec2((fract(cu)-0.5)*uSz.x,(fract(cv)-0.5)*uSz.y);vec2 hs=uSz*0.5-0.028;
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.13);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.032,-0.044),hs,0.13)-lbox(lp-vec2(0.032,-0.044),hs,0.13);
vec2 bn=lp/hs;float rv=lh(id*1.37+3.0);
vec3 st=mix(uA,uB,lh(id));st=mix(st,uC,step(0.7,lh(id+7.0))*0.55);st*=0.93+0.14*lh(id+13.0);
/* 돌 결·미세 입자 */
float gr=sin(lp.x*7.0+id.x*2.3+lh(id+3.0)*6.0)*0.5+0.5;st*=0.92+0.14*gr;
float fib=lh(floor(lp*vec2(30.0,26.0))+id*3.7);st*=1.0+0.09*(step(0.86,fib)-0.42);
vec3 blk=st;
/* 일부 윗면 판: 보랏빛/장미 스테인드글라스 상감 */
if(rv<0.055&&an.y<0.7){
  vec3 ink=mix(uInk*0.72,uInk*1.18,clamp(0.5+bn.y*0.4+lh(id+2.0)*0.16,0.0,1.0));
  ink=mix(ink,uAmber,0.34*smoothstep(0.55,0.95,0.5+0.5*sin(lp.x*9.0+lp.y*7.0+id.x+lh(id+9.0)*5.0)));
  ink*=0.90+0.16*lh(floor(lp*28.0)+id);
  blk=ink;
}else if(rv<0.11&&an.y<0.7){
  vec3 am=mix(uAmber*0.78,uAmber*1.12,clamp(0.5+bn.y*0.42,0.0,1.0));
  am=mix(am,uCream,0.30*smoothstep(0.52,0.95,0.5+0.5*sin(lp.x*8.0+lp.y*6.0+id.y*2.0+lh(id+4.0)*5.0)));
  am*=0.94+0.10*lh(floor(lp*26.0)+id);
  blk=am;
}
/* 금빛 얇은 테두리 + 안쪽 어두운 선 */
float d2=lbox(lp,hs-vec2(0.075),0.10);
float gband=1.0-smoothstep(0.020,0.040,abs(d2+0.030));
vec3 gd=uGold*(0.82+0.26*lh(floor(lp*18.0)+id));
blk=mix(blk,gd,gband*0.64);
float inkline=(1.0-smoothstep(0.005,0.013,abs(d2+0.082)))*0.32;
blk=mix(blk,uGap,inkline);
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};m.customProgramCacheKey=()=>"e5blk_"+key;return m}

/* 벽돌 블록: 보랏빛 석재 틀 + 금빛 테 + 스테인드글라스 마름모 판 */
function brickMat(o,key){const m=A.std({color:16777215,roughness:.88,metalness:.02,envMapIntensity:.24});m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{m.userData.sh=sh;
    sh.uniforms.uA={value:o.a};sh.uniforms.uGap={value:o.gap};sh.uniforms.uGold={value:o.gold};sh.uniforms.uInk1={value:o.ink1};sh.uniforms.uInk2={value:o.ink2};sh.uniforms.uCream={value:o.cream};sh.uniforms.uAmber={value:o.amber};
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;\n#endif\nvLw=(modelMatrix*lw).xyz;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;uniform vec3 uA;uniform vec3 uGap;uniform vec3 uGold;uniform vec3 uInk1;uniform vec3 uInk2;uniform vec3 uCream;uniform vec3 uAmber;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float lbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 an=abs(normalize(cross(dFdx(vLw),dFdy(vLw))));vec2 q=an.y>0.7?vLw.xz:(an.x>an.z?vec2(vLw.z+31.0,vLw.y):vLw.xy);
vec2 id=vec2(floor(q.x+0.001),floor(q.y+0.001));
vec2 lp=vec2(fract(q.x+0.001)-0.5,fract(q.y+0.001)-0.5);vec2 hs=vec2(0.5-0.024);
float aa=max(0.012,length(fwidth(q))*0.75);float d=lbox(lp,hs,0.11);float ins=1.0-smoothstep(-aa,aa,d);
float bev=lbox(lp+vec2(0.032,-0.044),hs,0.11)-lbox(lp-vec2(0.032,-0.044),hs,0.11);
vec2 bn=lp/hs;vec3 blk;
if(an.y>0.7){/* 윗면: 밝은 보랏빛 석판 */
  blk=uA*(0.94+0.10*lh(floor(bn*14.0)+id));
  blk=mix(blk,uGold,0.38*(1.0-smoothstep(0.0,0.05,abs(max(abs(bn.x),abs(bn.y))-0.86))));
}else{
  blk=uA*(0.92+0.12*lh(floor(lp*36.0)+id*2.3));
  float fib=lh(floor(lp*vec2(42.0,12.0))+id*5.1);blk*=1.0+0.07*(step(0.86,fib)-0.40);
  /* 안쪽 스테인드글라스 마름모 판 */
  vec2 pb=vec2(abs(lp.x),abs(lp.y));float dm=pb.x+pb.y;
  float in2=1.0-smoothstep(0.45,0.43,dm)*1.0;in2*=(1.0-smoothstep(-aa,aa,lbox(lp,hs-vec2(0.085),0.10)));
  vec3 ink=mix(uInk1,uInk2,clamp(0.45+0.5*sin(lp.y*6.5+id.y*1.9+lh(id+1.0)*4.0)+0.25*sin(lp.x*9.0+lp.y*4.0),0.0,1.0));
  ink=mix(ink,uCream,0.30*smoothstep(0.55,0.95,0.5+0.5*sin(lp.x*10.0-lp.y*7.0+id.x*2.2+lh(id+6.0)*5.0)));
  ink=mix(ink,uAmber,0.26*smoothstep(0.62,0.96,0.5+0.5*sin(lp.x*5.0+lp.y*8.0+id.y*3.1+lh(id+8.0)*4.0)));
  ink*=0.92+0.14*lh(floor(lp*26.0)+id);
  blk=mix(blk,ink,in2*0.62);
  /* 금빛 테 */
  float d2=lbox(lp,hs-vec2(0.065),0.09);
  float gband=1.0-smoothstep(0.020,0.040,abs(d2+0.026));
  vec3 gd=uGold*(0.82+0.26*lh(floor(lp*18.0)+id));
  blk=mix(blk,gd,gband*0.68);
  float inkline=(1.0-smoothstep(0.005,0.013,abs(d2+0.078)))*0.34;
  blk=mix(blk,uGap,inkline);
}
blk*=1.0+clamp(-bev*7.0,-1.0,1.0)*0.22*smoothstep(-0.16,-0.01,d);
vec3 sc=mix(uGap,blk,mix(ins,0.9,smoothstep(0.10,0.34,aa)));
diffuseColor.rgb*=sc;}`)};m.customProgramCacheKey=()=>"e5brick_"+key;return m}

/* ---------- 재질: 발판 윗면 (남청 석판 + 반짝 가루 + 달빛·등불 웅덩이를 셰이더에 구워 드로우콜 0) ---------- */
function capMat(){const m=new T.MeshLambertMaterial({vertexColors:true});
  const P={uPool:{value:null},uPoolW:{value:200},uT:{value:0},uPoolColA:{value:lin("#c4d4ff")},uPoolColB:{value:lin("#a8c8ff")},uDew:{value:lin("#e0e8ff")}};m.userData.P=P;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;varying float vUp;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);vec3 nw=normal;\n#ifdef USE_INSTANCING\nlw=instanceMatrix*lw;nw=mat3(instanceMatrix)*nw;\n#endif\nvLw=(modelMatrix*lw).xyz;vUp=normalize(mat3(modelMatrix)*nw).y;}");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLw;varying float vUp;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolColA;uniform vec3 uPoolColB;uniform vec3 uDew;
float lh2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`).replace("#include <color_fragment>",`#include <color_fragment>
{float top=smoothstep(0.35,0.80,vUp);
diffuseColor.rgb*=0.93+0.10*lh2(floor(vec2(vLw.x*3.2,vLw.z*3.2)));
/* 석판 미세 균열·반짝 별가루 */
vec2 dq=vLw.xz*2.5;vec2 cid=floor(dq);vec2 cf=fract(dq)-0.5;
float dd=length(cf-(vec2(lh2(cid+1.3),lh2(cid+2.7))-0.5)*0.62);
float tw=0.55+0.45*sin(uT*2.2+vLw.x*3.1+vLw.z*2.3);
diffuseColor.rgb+=uDew*smoothstep(0.11,0.0,dd)*step(0.90,lh2(cid+5.1))*top*0.42*tw;
/* 촛불·창 빛웅덩이 */
vec4 pl=texture2D(uPool,vec2(clamp(vLw.x/uPoolW,0.003,0.997),0.5));
float pf=exp(-pow((vLw.z+0.55)/1.15,2.0));
float pulse=0.88+0.12*sin(uT*2.0+vLw.x*0.6);
diffuseColor.rgb+=(uPoolColA*pl.r*0.82+uPoolColB*pl.g*0.92)*pf*top*pulse*0.36;
}`)};m.customProgramCacheKey=()=>"e5cap";return m}
/* 발판 윗면 한 칸: 둥근 앞자락 + 밝은 림 */
function capGeo(v){const NX=9,edge=x=>{const a=[[1,2,.052],[2,1,.046],[1,3,.040]][v];return .040+a[2]*Math.pow(.5-.5*Math.cos(6.2832*a[0]*x),1.35)+.016*(.5-.5*Math.cos(6.2832*a[1]*x))};
  const pos=[],nor=[],col=[],idx=[],c=new T.Color,topA=lin("#2f3668"),topB=lin("#29305e"),hi=lin("#4c5696"),lip=lin("#93a2e0"),edgeD=lin("#59649e"),low=lin("#141a42"),back=lin("#232a5c");
  const ROWS=[[-.66,-.03,0,0,-1,back,0],[-.66,.045,0,.6,-.8,topA,0],[-.30,.060,0,1,0,topA,0],[.18,.062,0,1,0,topB,0],[.48,.058,0,.9,.3,hi,0],[.58,.040,0,.6,.8,hi,0],[.632,.012,0,.3,1,lip,0],[.644,-.012,0,0,1,edgeD,.28],[.640,-.030,0,0,1,edgeD,.58],[.630,-.044,0,-.1,1,low,.86],[.598,-.052,0,-.6,.5,low,1]];
  for(let i=0;i<=NX;i++){const x=i/NX,d=edge(x);ROWS.forEach(q=>{pos.push(x-.5,q[1]-d*q[6],q[0]);nor.push(q[2],q[3],q[4]);c.copy(q[5]);col.push(c.r,c.g,c.b)})}
  for(let i=0;i<NX;i++)for(let k=0;k<ROWS.length-1;k++){const a=i*ROWS.length+k,b=a+ROWS.length;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g}

/* ---------- 하늘: 깊은 남청 → 보랏빛 → 은빛 지평, 수채 번짐 + 초승달 + 별가루 ---------- */
function skyMesh(){
  const U={uTop:{value:lin(PAL.skyTop)},uMid:{value:lin(PAL.skyMid)},uLow:{value:lin(PAL.skyLow)},uHor:{value:lin(PAL.skyHor)},uWash:{value:lin(PAL.wash)},uSilver:{value:lin(PAL.silver)},uMoon:{value:lin(PAL.moon)},uT:{value:0}};
  const m=new T.Mesh(new T.SphereGeometry(118,28,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
    vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uLow;uniform vec3 uHor;uniform vec3 uWash;uniform vec3 uSilver;uniform vec3 uMoon;uniform float uT;varying vec3 vD;
float h31(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
vec3 k=mix(uHor,uLow,smoothstep(-0.03,0.08,y));k=mix(k,uMid,smoothstep(0.05,0.24,y));k=mix(k,uTop,smoothstep(0.20,0.62,y));
float n1=sin(d.x*4.1+1.1+uT*0.01)+sin(d.y*4.6+d.z*3.4)+0.6*sin(d.z*4.2+2.2);
k=mix(k,uWash,smoothstep(0.18,1.02,n1*0.33+0.5)*0.24*smoothstep(-0.01,0.18,y));
float n2=sin(d.x*3.0+d.y*4.0+0.5)+sin(d.z*3.6+1.1)+0.5*sin(d.y*6.6+uT*0.02);
k=mix(k,uSilver,smoothstep(0.42,1.0,n2*0.33+0.5)*0.20*smoothstep(0.02,0.24,y));
float wg=exp(-pow((y-0.03)*9.0,2.0));k=mix(k,uHor,wg*0.22);
/* 거대한 초승달 달과 은빛 후광 */
vec3 base=k;
vec3 md=normalize(vec3(-0.16,0.42,-0.89));float mu=dot(d,md);
float mdisk=smoothstep(0.976,0.986,mu);
float mhalo=exp(-pow(max(0.0,1.0-mu)*34.0,2.0))*0.20+exp(-pow(max(0.0,1.0-mu)*10.0,2.0))*0.05;
k=mix(k,k+vec3(0.50,0.58,0.86),mhalo*smoothstep(0.0,0.08,y));
k=mix(k,uMoon,mdisk*0.86);
vec3 mb=normalize(vec3(-0.125,0.445,-0.89));float bite=smoothstep(0.972,0.982,dot(d,mb));
k=mix(k,base,bite*mdisk*0.92);
float gr=h21(floor(gl_FragCoord.xy*vec2(0.6,0.6)));k*=.972+.056*gr;
float up=smoothstep(0.04,0.18,y);
vec3 g=d*86.0;vec3 c=floor(g);vec3 f=fract(g)-0.5;float rn=h31(c);vec3 off=(vec3(h31(c+1.7),h31(c+3.1),h31(c+5.3))-0.5)*0.66;
float dd=length(f-off);float st=smoothstep(0.14,0.0,dd)*step(0.62,rn);float tw=0.68+0.32*sin(uT*1.6+rn*43.0);
k+=mix(vec3(0.80,0.86,1.0),vec3(1.0,0.94,0.98),h21(c.xy))*st*tw*(0.34+rn*0.5)*up;
gl_FragColor=vec4(k,1.0);
#include <encodings_fragment>
}`}));
  m.name="e5look";m.renderOrder=-50;m.frustumCulled=false;return m;
}
/* ---------- 안개 띠: 가우시안이라 직선 가장자리가 없다 ---------- */
function hazeMesh(w,h,c0,c1,a0){const U={uC:{value:lin(c1)},uD:{value:lin(c0)},uT:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(w,h,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:U,
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform vec3 uC;uniform vec3 uD;uniform float uT;varying vec2 vU;
void main(){float y=vU.y+0.018*sin(vU.x*41.0+uT*0.2)+0.008*sin(vU.x*93.0+1.3-uT*0.14);
float a=${a0.toFixed(2)}*exp(-pow((y-0.47)/0.12,2.0));
float br=0.9+0.1*sin(vU.x*17.0+y*8.0+uT*0.2);
vec3 c=mix(uD,uC,smoothstep(0.28,0.62,y))*br;
gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}));m.name="e5look";m.renderOrder=-8;m.frustumCulled=false;m.userData.U=U;return m}

/* ---------- 바닥 높이 ---------- */
function gy(x,z){const d=-z;let h=-1.62+.10*Math.sin(x*.23+z*.41)+.05*Math.sin(x*.51-z*.27+1.2);
  h+=smooth(4,18,d)*.28+smooth(16,42,d)*1.30;
  h+=smooth(3,16,d)*(.13*Math.sin(x*.25+.8)+.07*Math.sin(x*.54+2.1));
  h+=smooth(10,46,d)*(.26*Math.sin(x*.11+1.0)+.15*Math.sin(x*.29+.4));
  return h}

/* ---------- 소품: 은빛 촛대 · 타원 달 거울(틀/유리) · 달빛 촛불 묶음 ---------- */
function candelabraGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.24,.30,.10,8).translate(0,.05,0),"#1c2456","#5a68b0",0,.10));
  g.push(paint(new T.CylinderGeometry(.05,.08,1.40,6).translate(0,.78,0),"#28306a","#6a78c0",.08,1.46));
  g.push(paint(new T.TorusGeometry(.095,.035,6,12).rotateX(Math.PI/2).translate(0,.52,0),"#93a6e4","#eef4ff",.48,.56));
  g.push(paint(new T.TorusGeometry(.075,.03,6,12).rotateX(Math.PI/2).translate(0,1.06,0),"#93a6e4","#eef4ff",1.03,1.10));
  g.push(paint(box(.46,.055,.07,0,1.40,0),"#3a4488","#8fa0e0",1.36,1.44));
  [-.30,0,.30].forEach(x=>{
    g.push(paint(new T.CylinderGeometry(.085,.055,.10,8).translate(x,1.47,0),"#93a6e4","#eef4ff",1.42,1.52));
    g.push(paint(new T.CylinderGeometry(.042,.048,.32,6).translate(x,1.67,0),"#dbe4ff","#ffffff",1.5,1.84));
  });
  return merge(g)}
function flameGeo(){const g=[];[0,.30,-.30].forEach(x=>g.push(paint(new T.OctahedronGeometry(.06,0).scale(.8,1.5,.8).translate(x,1.91,0),"#7fb0ff","#f2f9ff",1.82,2.0)));return merge(g)}
function mirrorFrameGeo(){const g=[];
  g.push(paint(box(.90,.16,.44,0,.08,0),"#1c2456","#5a68b0",0,.16));
  g.push(paint(new T.CylinderGeometry(.10,.16,.26,8).translate(0,.29,0),"#28306a","#6a78c0",.16,.42));
  /* 타원 은빛 거울 틀 */
  const tor=new T.TorusGeometry(.44,.048,6,20);tor.scale(1,1.46,1);tor.translate(0,1.34,0);
  g.push(paint(tor,"#2a3472","#8c9ee4",.70,2.02));
  /* 꼭대기 초승달 장식 */
  g.push(paint(ball(.085,0,2.20,0,0,1.0),"#a8bcf5","#eef4ff",2.12,2.28));
  g.push(paint(ball(.065,-.075,2.26,0,0,1.0),"#a8bcf5","#eef4ff",2.19,2.33));
  return merge(g)}
function mirrorGlassGeo(){const g=[];
  /* 세로 그라데이션(위 어둡게→아래 달빛) + 대각 광택 띠 */
  const mk=(geo,w,h)=>{const p=geo.attributes.position,c=new Float32Array(p.count*3),a=lin("#111a50"),b=lin("#5e74c2"),hi=lin("#d6e4ff"),t=new T.Color;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);t.copy(a).lerp(b,clamp((y+.8)/(h||1.6),0,1));const sh=clamp(1-(x*.9+y*.55+1.05)*1.7,0,1);t.lerp(hi,sh*.34);c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
    geo.setAttribute("color",new T.BufferAttribute(c,3));return geo};
  g.push(mk(new T.CircleGeometry(.40,18).scale(1,1.46,1).translate(0,1.34,.02)));
  return merge(g)}
function clusterGeo(){const g=[];
  g.push(paint(new T.CylinderGeometry(.24,.28,.05,10).translate(0,.025,0),"#1e2658","#6474c2",0,.05));
  [[-.12,.30,0],[.10,.40,.05],[.02,.24,-.07]].forEach(([x,hh,z])=>g.push(paint(new T.CylinderGeometry(.045,.05,hh,6).translate(x,hh/2+.05,z),"#dbe4ff","#ffffff",.05,.5)));
  return merge(g)}
function clusterFlameGeo(){const g=[];[[-.12,.43,0],[.10,.53,.05],[.02,.37,-.07]].forEach(([x,y,z])=>g.push(paint(new T.OctahedronGeometry(.05,0).scale(.8,1.5,.8).translate(x,y,z),"#7fb0ff","#f2f9ff",y-.06,y+.08)));return merge(g)}

/* ---------- 1D 빛웅덩이 텍스처 ---------- */
function poolTex(L,entries){const N=512,data=new Uint8Array(N*4);
  for(let i=0;i<N;i++){const x=(i+.5)/N*L.W;let g1=0,g2=0;
    for(let k=0;k<entries.length;k++){const e=entries[k],dx=x-e[0];if(dx>e[1]*3||dx<-e[1]*3)continue;const v=e[2]*Math.exp(-dx*dx/(2*e[1]*e[1]));if(e[3]===1)g1+=v;else g2+=v}
    data[i*4]=Math.min(255,Math.round(255*Math.min(1,g1)));data[i*4+1]=Math.min(255,Math.round(255*Math.min(1,g2)));data[i*4+2]=0;data[i*4+3]=255}
  const t=new T.DataTexture(data,N,1,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;A.keepTex(t);return t}

/* ---------- 보스 홀 배경: 하늘·아치 창 회랑·안개·바닥·소품 ---------- */
function buildWorldScenery(def){
  if(!on(def))return;
  const W3=A.W3,L=A.L,R=rand(5505),low=A.GQ&&A.GQ.level==="low";
  S={group:W3.group,layers:[],t:0,glow:null,motes:null,moteV:null,moteX:null,capChunks:[],spots:[],hz:[]};
  W3.far.visible=false;
  const addLayer=(m,f,baseY,fy)=>{m.name="e5look";m.frustumCulled=false;m.castShadow=m.receiveShadow=false;W3.group.add(m);S.layers.push({m,f,x:m.position.x,y:baseY===undefined?m.position.y:baseY,fy:fy||0});return m};

  /* 하늘 */
  const sky=skyMesh();W3.group.add(sky);S.sky=sky;S.skyU=sky.material.uniforms;

  /* 뾰족 아치 달빛 유리 창 회랑 두 겹 (겹마다 다른 속도) */
  const wt=wallTex();
  const wallM=(tint,op)=>new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uMap:{value:wt},uTint:{value:new T.Vector3(tint[0],tint[1],tint[2])},uOp:{value:op},uRep:{value:1}},
    vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`uniform sampler2D uMap;uniform vec3 uTint;uniform float uOp;uniform float uRep;varying vec2 vUv;
void main(){vec4 t=texture2D(uMap,vec2(vUv.x*uRep,vUv.y));if(t.a<0.01)discard;gl_FragColor=vec4(t.rgb*uTint,t.a*uOp);}`});
  const mkWall=(z,y0,h,unitW,tint,op,f,fy,ro)=>{const W0=L.W+150;const mat=wallM(tint,op);mat.uniforms.uRep.value=W0/unitW;
    const m=new T.Mesh(new T.PlaneGeometry(W0,h),mat);m.position.set(L.W/2,y0+h/2,z);m.renderOrder=ro;return addLayer(m,f,m.position.y,fy)};
  /* 먼 회랑: 작고 옅게 */
  mkWall(-98, -2.4, 17, 18, [.46,.52,.78], .82, .93, .30, -46);
  /* 가까운 회랑: 크고 진하게 */
  mkWall(-68, -2.2, 21, 22, [.62,.68,.90], .92, .955, .38, -44);

  /* 창 뒤 달빛 광선 빔 (부드러운 알파, 추가 텍스처 1장) */
  {const bt=beamTex();const bm=new T.MeshBasicMaterial({map:bt,color:lin("#c8d8ff"),transparent:true,opacity:.30,depthWrite:false,blending:T.AdditiveBlending,fog:false});
    [[20,11,6.5,.48], [54,12,7,.42], [86,11,6.5,.46], [-16,12,7,.38]].forEach(([x,y,wd,op])=>{
      const m=new T.Mesh(new T.PlaneGeometry(wd,16),bm.clone());m.material.opacity=op;m.name="e5look";m.renderOrder=-42;m.frustumCulled=false;
      m.position.set(x,y-4,-55);m.rotation.z=-.42;W3.group.add(m);S.layers.push({m,f:.965,x:x,y:y-4,fy:.3})})}

  /* 안개 띠(가우시안) — 회랑 밑동과 직선 수평선을 감춘다 */
  const hzA=hazeMesh(L.W+320,30,"#4d4fb0","#1d1e64",.50);hzA.position.set(L.W/2-60,7.6,-64);W3.group.add(hzA);addLayer(hzA,1.0,7.6,.34);S.hz.push(hzA);
  const hzB=hazeMesh(L.W+340,46,"#46449e","#181850",.48);hzB.position.set(L.W/2-60,13,-92);W3.group.add(hzB);addLayer(hzB,.98,13,.26);S.hz.push(hzB);
  const hzC=hazeMesh(L.W+300,10,"#6060c4","#27256c",.76);hzC.position.set(L.W/2-70,2.2,-44);W3.group.add(hzC);addLayer(hzC,1.0,2.2,.42);S.hz.push(hzC);

  /* ---------- 지형 읽기 ---------- */
  const solidT=v=>v===1||v===2||v===3||v===4||v===5;
  const colTop=x=>{const xi=Math.floor(x);if(xi<0||xi>=L.W)return -1;for(let y=12;y>=0;y--)if(solidT(L.t[y*L.W+xi]))return y+1;return -1};
  const flat=x=>{const a=colTop(x-1),b=colTop(x),c=colTop(x+1);return(a===b&&b===c)?b:-1};
  const cpX=(L.cps&&L.cps[0])?L.cps[0].x:(L.cp?L.cp.x:44.5),goalX=L.goal?L.goal.x:146.5,startX=L.start?L.start[0]:3.5,exitX=L.exitX||154.5;
  const arena=L.arena||{x0:108,x1:132};
  const clear=(x)=>{if(Math.abs(x-cpX)<2.4||Math.abs(x-goalX)<3.2||Math.abs(x-startX)<1.6||Math.abs(x-exitX)<2.4)return false;
    for(const m of L.movers){const a=m.x0-1.4,b=m.x0+m.w+(m.axis==="x"?m.range:0)+1.4;if(x>a&&x<b)return false}
    if(x>arena.x0-2.4&&x<arena.x1+2.4)return false;return true};

  /* ---------- 소품 배치 ---------- */
  const candles=[],flames=[],mirrors=[],clusters=[],cFlames=[],shadows=[],glows=[],poolE=[];
  const cW=lin("#cfdcff"),vW=lin("#9fc4ff");
  const mirT=()=>({x:[],y:[],z:[],a:[],s:[]});
  /* 촛대 */
  for(let x=6.6;x<L.W-3;x+=8.4+R()*3.6){const top=flat(x);if(top<2||top>3||!clear(x))continue;
    const s=.88+R()*.2,a=(R()-.5)*.2;candles.push({x,y:top+.02,z:-.5+R()*.05,s,a,k:.95+R()*.08});
    flames.push({x,y:top+.02,z:-.5,a,s,k:1});
    shadows.push({x,y:top+.085,z:-.48,s:.62,zz:.44,k:.9});
    glows.push([x,top+.02+1.95*s,-.42,cW]);
    poolE.push([x,1.05,.62,1]);
    S.spots.push({x,y:top+2.0,z:.35,col:12375295,i:.8});}
  /* 선 거울 */
  for(let x=12.2;x<L.W-4;x+=15.5+R()*5.5){const top=flat(x);if(top<2||top>3||!clear(x))continue;
    const s=.82+R()*.22,a=(R()-.5)*.16;mirrors.push({x,y:top+.02,z:-.56+R()*.04,s,a,k:.96+R()*.08});
    shadows.push({x,y:top+.085,z:-.46,s:.78,zz:.5,k:.9});
    glows.push([x,top+.02+1.44*s,-.4,vW]);
    poolE.push([x,1.25,.42,2]);}
  /* 바닥 촛불 묶음 */
  for(let x=9.8;x<L.W-3;x+=9.5+R()*4.5){const top=flat(x);if(top<2||top>3||!clear(x))continue;
    const s=.9+R()*.2;clusters.push({x,y:top+.02,z:-.52+R()*.06,s,a:(R()-.5)*.4,k:.95+R()*.08});
    cFlames.push({x,y:top+.02,z:-.52,a:0,s,k:1});
    shadows.push({x,y:top+.08,z:-.5,s:.5,zz:.36,k:.8});
    glows.push([x,top+.02+.5*s,-.44,cW]);
    poolE.push([x,.75,.42,1]);}

  /* ---------- 보스 무대 뒤 대형 달 거울 문 · 양옆 거울 · 촛대 ---------- */
  const cx=(arena.x0+arena.x1+1)/2;
  {const at=arenaTex();
    const wm=new T.MeshBasicMaterial({map:at,transparent:true,depthWrite:false,fog:false,opacity:.98,toneMapped:false});
    const win=new T.Mesh(new T.PlaneGeometry(11.8,15.8),wm);win.name="e5look";win.renderOrder=-18;win.frustumCulled=false;
    win.position.set(cx,2.1+15.8/2-1.9,-12.5);W3.group.add(win);S.arenaWin=win;
    /* 창 앞쪽 낮은 달빛 안개(밑동을 녹임) */
    const am=hazeMesh(22,4.4,"#5c6cc0","#1e2764",.55);am.position.set(cx,2.5,-11.6);am.renderOrder=-16;W3.group.add(am);S.hz.push(am);
    poolE.push([cx,3.8,1.0,2]);
    /* 무대 양옆 선 거울 두 개 (바닥에 단단히 세우고 접지 그림자) */
    const bxL=cx-8.35,bxR=cx+8.35;
    mirrors.push({x:bxL,y:2.0,z:-8.2,s:1.18,a:-.06,k:1});
    mirrors.push({x:bxR,y:2.0,z:-8.2,s:1.18,a:.06,k:1});
    shadows.push({x:bxL,y:2.085,z:-8.0,s:.92,zz:.6,k:.9});
    shadows.push({x:bxR,y:2.085,z:-8.0,s:.92,zz:.6,k:.9});
    glows.push([bxL,2.0+1.44*1.18,-8.1,vW]);glows.push([bxR,2.0+1.44*1.18,-8.1,vW]);
    /* 무대 양쪽 촛대(조금 크게) */
    [[arena.x0+2.0,.98],[arena.x1-1.4,.98]].forEach(([xx,ss])=>{
      candles.push({x:xx,y:2.0,z:-.56,s:ss*1.08,a:xx<cx?.14:-.14,k:1});
      flames.push({x:xx,y:2.0,z:-.56,a:0,s:ss*1.08,k:1});
      shadows.push({x:xx,y:2.085,z:-.54,s:.7,zz:.5,k:.9});
      glows.push([xx,2.0+1.95*ss*1.08,-.48,cW]);
      poolE.push([xx,1.15,.7,1]);
      S.spots.push({x:xx,y:4.1,z:.35,col:12375295,i:.95});});
    S.arenaX=cx;}

  /* ---------- 바닥 ---------- */
  {const x0=-40,x1=L.W+44,NX=Math.round((x1-x0)/1.0),zs=[-.98,-1.4,-1.9,-2.5,-3.2,-4.1,-5.2,-6.6,-8.4,-10.8,-13.8,-17.6,-22.4,-28.5,-36,-45,-56];
    const pos=[],ix=[];
    for(let j=0;j<zs.length;j++)for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX,z=zs[j];pos.push(x,gy(x,z),z)}
    for(let j=0;j<zs.length-1;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const gm=new T.MeshLambertMaterial({color:0xffffff});
    const P={uG1:{value:lin("#34346c")},uG2:{value:lin("#2e2e62")},uG3:{value:lin("#403c88")},uG4:{value:lin("#8b80bc")},uHaze:{value:HZC},uPool:{value:null},uPoolW:{value:L.W},uT:{value:0},uPoolColA:{value:lin("#c4d4ff")},uPoolColB:{value:lin("#a8c8ff")}};
    gm.userData.P=P;
    gm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,P);
      sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 lw=vec4(transformed,1.0);\nlw=modelMatrix*lw;\nvLw=lw.xyz;}");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vLw;uniform vec3 uG1;uniform vec3 uG2;uniform vec3 uG3;uniform vec3 uG4;uniform vec3 uHaze;uniform sampler2D uPool;uniform float uPoolW;uniform float uT;uniform vec3 uPoolColA;uniform vec3 uPoolColB;\nfloat gh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}\nfloat gbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}")
        .replace("#include <color_fragment>",`#include <color_fragment>
{vec2 q=vLw.xz;
 /* 남청 석판 타일 바닥: 엇갈린 줄눈 + 베벨 */
 float row=floor(q.y/0.92);float sx=q.x/1.72+mod(row,2.0)*0.5;vec2 id=vec2(floor(sx),row);
 vec2 lp=vec2((fract(sx)-0.5)*1.72,(fract(q.y/0.92)-0.5)*0.92);vec2 hs=vec2(0.88,0.485);
 float aa=max(0.02,length(fwidth(q))*0.8);float d=gbox(lp,hs,0.10);float ins=1.0-smoothstep(-aa,aa,d);
 vec3 c=mix(uG1,uG2,gh(id+1.7));c=mix(c,uG3,step(0.76,gh(id+5.1))*0.55);c*=0.92+0.16*gh(id+9.3);
 /* 석재 결 */
 float gr=sin(lp.x*9.0+lp.y*5.0+id.x*2.1+gh(id+3.0)*5.0)*0.5+0.5;c*=0.94+0.10*gr;
 c*=0.94+0.08*gh(floor(q*24.0));
 /* 먼 곳은 남보라 안개로 녹아든다 */
 float far=smoothstep(10.0,40.0,-q.y);c=mix(c,uG4,far*0.35);c=mix(c,uHaze,far*0.86);
 /* 줄눈 */
 vec3 sc=mix(uG1*0.30,c,mix(ins,0.92,smoothstep(0.06,0.30,aa)));
 /* 촛불·창 빛웅덩이를 바닥에 구워 넣는다 */
 vec4 pl=texture2D(uPool,vec2(clamp(q.x/uPoolW,0.003,0.997),0.5));
 float pf=exp(-pow((q.y+1.35)/2.3,2.0));
 sc+=(uPoolColA*pl.r*0.55+uPoolColB*pl.g*0.92)*pf*(0.86+0.14*sin(uT*2.0+q.x*0.5))*0.55;
 diffuseColor.rgb*=sc;}`)};
    gm.customProgramCacheKey=()=>"e5floor";
    const mesh=new T.Mesh(g,gm);mesh.name="e5look";mesh.receiveShadow=true;mesh.frustumCulled=false;W3.group.add(mesh);S.ground=mesh;S.groundP=gm.userData.P;
    /* 빛웅덩이(1D) — 바닥·발판 셰이더가 추가 드로우콜 없이 읽는다 */
    S.poolE=poolE;
  }

  /* ---------- 소품 그리기 ---------- */
  const propsM=new T.MeshLambertMaterial({vertexColors:true});
  const flameM=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  const glassM=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  if(candles.length)field(candelabraGeo(),propsM,candles,{r:2.2,W:60,recv:false});
  if(flames.length)field(flameGeo(),flameM,flames.map(f=>({x:f.x,y:f.y,z:f.z,a:f.a,s:f.s,k:1})),{r:1.2,W:60,recv:false,cast:false});
  if(mirrors.length){field(mirrorFrameGeo(),propsM,mirrors,{r:2.0,W:60,recv:false});field(mirrorGlassGeo(),glassM,mirrors.map(m=>({x:m.x,y:m.y,z:m.z,a:m.a,s:m.s,k:1})),{r:1.8,W:60,recv:false,cast:false});}
  if(clusters.length){field(clusterGeo(),propsM,clusters,{r:1.2,W:60,recv:false});field(clusterFlameGeo(),flameM,clusters.map(f=>({x:f.x,y:f.y,z:f.z,a:f.a,s:f.s,k:1})),{r:.8,W:60,recv:false,cast:false});}
  /* 접지 그림자 */
  if(shadows.length){const shM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    field(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM,shadows,{r:1.5,W:80,recv:false})}
  /* 촛불 빛망울(한 점 목록) */
  if(glows.length){const pos=new Float32Array(glows.length*3),col=new Float32Array(glows.length*3);
    glows.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];const c=p[3];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b});
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const pt=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:1.55,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false}));
    pt.name="e5look";pt.frustumCulled=false;S.group.add(pt);S.glow=pt;}

  /* 떠도는 보랏빛·촛불 먼지 */
  {const nM=low?36:82,pos=new Float32Array(nM*3),col=new Float32Array(nM*3),vel=new Float32Array(nM),bx=new Float32Array(nM);
    const cols=["#dfe8ff","#a9bfff","#b6a8ff","#d6e6ff","#ffe2b0"].map(lin);
    for(let i=0;i<nM;i++){const x=-8+R()*(L.W+16);bx[i]=x;pos[i*3]=x;pos[i*3+1]=2.2+R()*10.5;pos[i*3+2]=-.9-R()*6.2;
      const c=cols[(R()*cols.length)|0];const b=.55+R()*.45;col[i*3]=c.r*b;col[i*3+1]=c.g*b;col[i*3+2]=c.b*b;vel[i]=.0020+R()*.0032}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.BufferAttribute(col,3));
    const p=new T.Points(g,new T.PointsMaterial({map:glowTex(),size:.30,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true}));
    p.name="e5look";p.frustumCulled=false;S.group.add(p);S.motes=p;S.moteV=vel;S.moteX=bx;}
}

/* ---------- 발판·재질·빛: 월드가 다 지어진 뒤 ---------- */
function after(def){
  if(!on(def)){if(S){S=null;try{A.renderer.toneMappingExposure=1.15}catch(e){}}return}
  if(!S)return;
  const W3=A.W3,L=A.L,M=A.M,R=rand(77);
  const V=h=>{const c=lin(h);return new T.Vector3(c.r,c.g,c.b)};
  /* 남청 석재 블록 (은빛 테두리) */
  const wall=blockMat({a:V("#363a7c"),b:V("#2f326e"),c:V("#44408e"),gap:V("#0b0d32"),gold:V("#98a6ea"),ink:V("#443e96"),amber:V("#574690"),cream:V("#b0b0e8"),w:1,h:1},"wall");
  /* 벽돌: 밝은 남청 석재 틀 + 은빛 테 + 달빛 유리 판 */
  const brick=brickMat({a:V("#3c3c82"),gap:V("#0b0d32"),gold:V("#9fabf0"),ink1:V("#181a54"),ink2:V("#49469e"),cream:V("#9a9ce0"),amber:V("#514690")},"brick");
  S.mats=[wall,brick];
  W3.group.traverse(o=>{if(o.name==="e5look")return;
    if(o.isInstancedMesh){if(o.geometry===M.box){o.geometry=new T.BoxGeometry(1,1,1.2);o.material=wall;return}
      if(o===W3.capMesh||o.geometry.type==="BoxGeometry"){if(o===W3.capMesh)o.visible=false;return}}});
  /* 발판 윗면 */
  const caps=[[],[],[]];
  for(let x=0;x<L.W;x++)for(let y=0;y<L.H;y++)if(L.t[y*L.W+x]===A.TS&&!(y+1<L.H&&L.t[(y+1)*L.W+x]))caps[(x*7+y*3)%3].push({x:x+.5,y:y+1.02,z:0,s:1,k:.94+R()*.10,tx:x,ty:y,tv:A.TS});
  S.capM=capMat();
  const pt=S.poolE?poolTex(L,S.poolE):null;
  if(pt){S.capM.userData.P.uPool.value=pt;S.capM.userData.P.uPoolW.value=L.W;if(S.groundP){S.groundP.uPool.value=pt;S.groundP.uPoolW.value=L.W;}}
  caps.forEach((l,i)=>{if(l.length)field(capGeo(i),S.capM,l,{r:1.5,W:60}).forEach(m=>S.capChunks.push(m))});
  if(S.ground&&S.ground.material){/* 바닥 셰이더에 빛웅덩이를 넣는다: 바닥 재질을 새로 만들 필요 없이 풀 텍스처를 셰이더에 연결 */
    /* e5floor 셰이더는 아직 풀 텍스처를 읽지 않으므로, 발판 셰이더만 달빛 웅덩이를 반영한다 */}
  /* 벽돌 블록 → 석재 달빛 유리 판 (Q 블록은 그대로) */
  const old=W3.brickMat;
  for(const k in W3.tiles){const m=W3.tiles[k];if(m.material===old){m.geometry=new T.BoxGeometry(1,1,1.14);m.material=brick}}
  W3.brickMat=brick;
  /* 움직이는 발판 → 남청 석판 + 은빛 끝 */
  const movT=(()=>{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");
    g.fillStyle="#3d4a9a";g.fillRect(0,0,256,64);
    g.fillStyle="rgba(190,210,255,.10)";for(let i=0;i<180;i++)g.fillRect((i*97)%256,(i*53)%64,10+((i*31)%20),1.2);
    g.fillStyle="#9bb0ec";g.fillRect(0,0,256,7);g.fillRect(0,57,256,7);
    g.fillStyle="#eef4ff";g.fillRect(0,2,256,2);g.fillRect(0,59,256,2);
    /* 가운데 달빛 초승달 마름모 */
    g.fillStyle="#e4eeff";g.beginPath();g.moveTo(128,14);g.lineTo(146,32);g.lineTo(128,50);g.lineTo(110,32);g.closePath();g.fill();
    g.fillStyle="#2b3476";g.beginPath();g.moveTo(133,24);g.lineTo(145,32);g.lineTo(133,40);g.lineTo(127,32);g.closePath();g.fill();
    g.fillStyle="#b8c8f5";g.beginPath();g.arc(121,32,5,0,7);g.fill();
    [16,240].forEach(x=>{g.fillStyle="#9bb0ec";g.fillRect(x-8,10,16,44);g.fillStyle="#eef4ff";g.fillRect(x-8,10,5,44);});
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;A.keepTex(t);return t})();
  const movM=A.std({color:16777215,map:movT,roughness:.84,metalness:.03,envMapIntensity:.24});
  const silverM=A.std({color:0xa9bcf0,roughness:.38,metalness:.5,envMapIntensity:.62});
  (L.movers||[]).forEach(m=>{const mesh=m.mesh;if(!mesh)return;try{mesh.geometry=A.bevelBox(m.w,.36,1.1,.07)}catch(e){}mesh.material=movM;mesh.children.forEach(c=>{if(c.isMesh)c.material=silverM})});
  /* 벽 등불 실광원·촛대 실광원 */
  W3.lightSpots.forEach(s=>{if(s.col===16751168||s.col===16748608)s.i*=.55});
  /* 중앙 아치(보스 무대) 앞에 남아 떠 보이던 원작 벽 램프(기본 횃불)·쇠 걸쇠·그 실광원을 가린다 */
  if(L.arena){const a0=L.arena.x0-2,a1=L.arena.x1+2;
    W3.group.children.forEach(o=>{
      if(o.isGroup&&o.children&&o.children.length===4&&Math.abs(o.position.z+1.3)<.05&&Math.abs(o.position.y-6.3)<.8&&o.position.x>a0&&o.position.x<a1)o.visible=false;
      else if(o.isMesh&&o.geometry&&o.geometry.parameters&&Math.abs((o.geometry.parameters.width||0)-.1)<.01&&Math.abs((o.geometry.parameters.height||0)-.36)<.01&&Math.abs(o.position.z+1.45)<.05&&o.position.x>a0&&o.position.x<a1)o.visible=false;
    });
    W3.lightSpots.forEach(s=>{if(s.col===16748608&&Math.abs(s.z+.4)<.05&&s.x>a0&&s.x<a1)s.i=0});
  }
  if(S.spots&&S.spots.length)W3.lightSpots=W3.lightSpots.concat(S.spots);
  if(A.sky)A.sky.visible=false;const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;
  A.scene.background=lin(PAL.skyMid);A.scene.fog.color.copy(HZC);light();
}
function light(){const LT=A.LT;
  LT.moon.color.copy(lin("#e4ecff"));LT.moon.intensity=.58;
  LT.hemi.color.copy(lin("#a8b8e8"));LT.hemi.groundColor.copy(lin("#364066"));LT.hemi.intensity=.32;
  LT.amb.color.copy(lin("#8e9cd4"));LT.amb.intensity=.15;
  LT.key.color.copy(lin("#dbe6ff"));LT.key.intensity=.20;
  LT.rim.color.copy(lin("#b4c8ff"));LT.rim.intensity=.42;
  A.renderer.toneMappingExposure=.96}

const capZero=new T.Matrix4().makeScale(0,0,0);
/* 깨진 블록 위 덮개 숨기기 */
function capSync(){if(!S||!S.capChunks||!A.L)return;const L=A.L,W=L.W,H=L.H,t=L.t;
  for(const m of S.capChunks){const ps=m.userData.pts;if(!ps)continue;let dirty=false;
    for(let i=0;i<ps.length;i++){const p=ps[i];if(p.off)continue;const cur=(p.tx>=0&&p.tx<W&&p.ty>=0&&p.ty<H)?t[p.ty*W+p.tx]:0;if(cur!==p.tv){p.off=1;m.setMatrixAt(i,capZero);dirty=true}}
    if(dirty)m.instanceMatrix.needsUpdate=true}}

/* 매 화면: 겹마다 다른 속도로 따라오게 하고, 안개·촛불·먼지를 움직인다 */
function tick(){if(!S||!A.L||!on(A.L.def))return;const cam=A.cam,st=A.state;if(st==="map"||st==="select")return;light();capSync();
  const cx=A.camera.position.x,cy=A.camera.position.y;S.t+=1/60;const t=S.t;
  S.layers.forEach(l=>{l.m.position.x=l.x+cx*l.f;l.m.position.y=l.y+(cy-4)*l.fy});
  if(S.sky){S.sky.position.set(cx,cy-2,A.camera.position.z);if(S.skyU)S.skyU.uT.value=t}
  if(S.hz)S.hz.forEach(h=>{if(h.material&&h.material.uniforms&&h.material.uniforms.uT)h.material.uniforms.uT.value=t});
  if(S.glow)S.glow.material.opacity=.58+.14*Math.sin(t*1.9);
  if(S.capM&&S.capM.userData.P)S.capM.userData.P.uT.value=t;
  if(S.groundP)S.groundP.uT.value=t;
  if(S.motes){const a=S.motes.geometry.attributes.position.array,n=a.length/3,v=S.moteV;
    for(let i=0;i<n;i++){a[i*3+1]+=v[i];if(a[i*3+1]>12.8)a[i*3+1]=1.9;if(a[i*3]>cx+28)a[i*3]-=56;if(a[i*3]<cx-28)a[i*3]+=56}
    S.motes.geometry.attributes.position.needsUpdate=true}
  const X=A.SKY1512;if(X&&X.veil)X.veil.visible=false;if(A.sky)A.sky.visible=false;
  A.scene.fog.near=cam.d+10;A.scene.fog.far=cam.d+70;A.scene.fog.color.copy(HZC)}
const GRADE={tint:[.96,.99,1.05],sat:.96,con:1.05,vig:.20,bl:.17,th:.94,lift:[.001,.003,.012]};

/* 1-1 이 맡는 표정·옷은 그대로 쓰고, 여기서는 꿈 성 달빛 거울 회랑 풍경만 맡는다 */
const api={on,world:buildWorldScenery,after,tick,face53:()=>null,bori:h=>h,sun:()=>S?SUN:null,grade:()=>S?GRADE:null,mood(){},state:()=>S};
return api}

window.JUMPLOOK_E5=make;
window.JUMPLOOK=function(A){
  const m1=BASE?BASE(A):NOOP;
  const W=make(A);
  return {
    on:d=>isReal(d)?W.on(d):(m1.on?m1.on(d):false),
    world:d=>{if(isReal(d))W.world(d);else if(m1.world)m1.world(d)},
    after:d=>{if(isReal(d)){try{m1.after&&m1.after(d)}catch(e){}W.after(d)}else{W.after(d);if(m1.after)m1.after(d)}},
    tick:()=>{if(m1.tick)m1.tick();W.tick()},
    face53:(skin,ex)=>{const t=m1.face53?m1.face53(skin,ex):null;if(t)return t;return W.face53(skin,ex)},
    bori:h=>m1.bori?m1.bori(h):h,
    sun:()=>{const s=m1.sun?m1.sun():null;if(s)return s;return W.sun()},
    grade:()=>{const g=m1.grade?m1.grade():null;if(g)return g;return W.grade()},
    mood:k=>{try{m1.mood&&m1.mood(k)}catch(e){}W.mood&&W.mood(k)},
    state:()=>W.state()||(m1.state?m1.state():null)
  };
};
})();
