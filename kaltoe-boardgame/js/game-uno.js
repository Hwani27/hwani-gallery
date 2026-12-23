/* ================= 원카드 (잼 오피스) — internal id stays 'uno' ================= */
const Uno=(function(){
  const COLORS=['red','yellow','green','blue'];
  // deeper, less glaring card colors so white symbols stay readable
  // 잼 오피스 원카드: 4 colors = 4 departments, each with its own icon (readable without color)
  const COLOR_HEX={red:0xe0604f,yellow:0xd49a1c,green:0x1f9e8a,blue:0x34519c,wild:0x2b2a33};
  const COLOR_CSS={red:'#e0604f',yellow:'#d49a1c',green:'#1f9e8a',blue:'#34519c'};
  const DEPT={red:'영업팀',yellow:'인사팀',green:'개발팀',blue:'기획팀'};
  const DEPT_IC={red:'📈',yellow:'🤝',green:'💻',blue:'📋'};
  const SPECIAL={skip:{ic:'🏖️',t:'반차'},reverse:{ic:'↩️',t:'반려'},draw2:{ic:'📎',t:'추가 업무'},wild:{ic:'🔀',t:'부서 이동'},wild4:{ic:'🌙',t:'야근 폭탄'}};
  function buildDeck(){
    const deck=[];
    COLORS.forEach(col=>{
      deck.push({color:col,type:'num',value:0});
      for(let v=1;v<=9;v++){deck.push({color:col,type:'num',value:v});deck.push({color:col,type:'num',value:v});}
      ['skip','reverse','draw2'].forEach(t=>{deck.push({color:col,type:t});deck.push({color:col,type:t});});
    });
    for(let i=0;i<4;i++){deck.push({color:'wild',type:'wild'});deck.push({color:'wild',type:'wild4'});}
    if(R().bomb)for(let i=0;i<4;i++)deck.push({color:'wild',type:'wild4'});   // 야근 폭탄 데이
    deck.forEach((c,i)=>{c.id=i;});   // 카드마다 번호: 친구 대국(링크)·오늘의 문제가 카드를 번호로 주고받는다
    return deck;
  }
  // 친구 대국은 두 휴대폰이 같은 판을 다시 만들어야 해서, 판 번호로 씨앗을 정한 난수를 쓴다 (다른 모드는 Math.random)
  function seedRng(str){
    let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
    let a=h>>>0;
    const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    f.state=()=>a; f.set=v=>{a=v;}; return f;
  }
  let rng=Math.random;
  function shuffle(deck){
    const d=deck.slice();
    for(let i=d.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[d[i],d[j]]=[d[j],d[i]];}
    return d;
  }
  function canPlay(card,top,activeColor){
    if(card.color==='wild')return true;
    if(card.color===activeColor)return true;
    if(top.type==='num'&&card.type==='num'&&card.value===top.value)return true;
    if(top.type===card.type && top.type!=='num')return true;
    return false;
  }
  function cardLabel(c){
    if(c.type==='num')return String(c.value);
    if(c.type==='skip')return '반차';
    if(c.type==='reverse')return '반려';
    if(c.type==='draw2')return '+2';
    if(c.type==='wild')return '이동';
    if(c.type==='wild4')return '+4';
    return '?';
  }

  // 하우스룰: stack = 추가 업무/야근 폭탄 받아치기, seven = 7 내면 가장 적게 든 사람과 손패 교환, zero = 0 내면 모두 옆으로 넘기기
  const RULES={stack:true,seven:false,zero:false,bomb:false};
  // 친구 대국은 두 사람 규칙이 같아야 하고, 오늘의 문제는 받아치기 없이 푼다
  const MAIL_RULES={stack:true,seven:false,zero:false,bomb:false}, PUZ_RULES={stack:false,seven:false,zero:false,bomb:false};
  const R=()=>mode==='mail'?MAIL_RULES:mode==='puzzle'?PUZ_RULES:RULES;
  try{Object.assign(RULES,JSON.parse(localStorage.getItem('uno_rules')||'{}'));RULES.bomb=false;}catch(e){}
  let pend=0, pendType=null;     // stacked draw penalty waiting for the next player
  let numPlayers=2;          // includes me (seat 0)
  let hands=[];               // hands[seat] = [cards]
  let drawPile=[], discardPile=[];
  let turn=0, dir=1, activeColor=null, over=false, mode=null;
  // (2026-12-22) 더미·버린 카드가 모두 바닥나 아무도 못 내고 넘기기만 하면 판이 끝나지 않았어요.
  //   카드를 못 뽑아 넘긴 횟수가 한 바퀴(인원 수)를 채우면 손에 든 카드가 가장 적은 사람이 이겨요.
  let dryPass=0;
  let mustCallUno=false, unoCalledBy=new Set();
  let g3d=null, ready=false, view2D=false;

  // 친구 대국을 처음부터 다시 둘 때(replaying)는 소리·말풍선·화면 갱신 없이 상태만 맞춘다
  let quiet=false, replaying=false;
  const SX=new Proxy({},{get:(_,k)=>(...a)=>{ if(quiet||typeof SFX==='undefined'||typeof SFX[k]!=='function')return; return SFX[k](...a); }});
  /* 3D 엔진(three.min.js 589KB)은 첫 화면을 그린 뒤 뒤에서 받아요. 그 전에 판을 열면 받는 대로 이어서 열어요. */
  function needThree(retry){ if(window.threeReady?threeReady():window.THREE) return false;
    if(window.loadThree) window.loadThree().then(()=>{ try{ retry(); }catch(e){ console.error(e); } }, ()=>{ try{ banner('3D 엔진을 불러오지 못했어요. 잠시 뒤 다시 시작해 주세요.'); }catch(e){} });
    return true; }
  function ensure(){ if(ready)return; if(window.threeReady?threeReady():window.THREE) setupScene(); else if(window.loadThree) window.loadThree({quiet:true}).then(()=>{ if(!inited) setupScene(); }, ()=>{}); loadProgress().then(paintSaved); openSetup(); ready=true; }

  // ---------- 3D scene (implements the shared-renderer instance contract) ----------
  let scene,camera,raycaster,mouse,tableGroup,cardGroup,markGroup;
  const CAMRAD=9.5;
  // NOTE: cam.tgt is created lazily in setupScene() — THREE isn't loaded yet when this
  // module's top-level code runs (Three.js loads in a later <script> tag), so constructing
  // a THREE.Vector3 here would throw "THREE is not defined".
  let cam={theta:0,phi:0.85,rad:CAMRAD,tgt:null};
  const DEF={theta:0,phi:0.85,rad:CAMRAD};
  let smPhi,smTheta;
  let inited=false;

  function setupScene(){
    const mount=document.getElementById('unoMount');
    _sharedRenderer(); // ensure the shared renderer exists (shared with omok/janggi/baduk)
    if(!cam.tgt) cam.tgt=new THREE.Vector3(0,0,0);
    scene=new THREE.Scene();
    const bgcv=document.createElement('canvas');bgcv.width=16;bgcv.height=256;
    const bx=bgcv.getContext('2d');const bg=bx.createLinearGradient(0,0,0,256);
    bg.addColorStop(0,'#1c2230');bg.addColorStop(0.55,'#121620');bg.addColorStop(1,'#07080c');
    bx.fillStyle=bg;bx.fillRect(0,0,16,256);
    scene.background=new THREE.CanvasTexture(bgcv);
    scene.fog=new THREE.Fog(0x0b0d12,16,32);
    scene.environment=makeStudioEnv(_R,{top:'#cfd6e2',mid:'#5d6676',mid2:'#2b2622',bottom:'#100d0b',key:1.8,side:1.1,side2:.8});
    camera=new THREE.PerspectiveCamera(42,(mount.clientWidth||600)/(mount.clientHeight||500),0.1,200);
    scene.add(new THREE.AmbientLight(0xffffff,.22));
    scene.add(new THREE.HemisphereLight(0xdfeaff,0x2a1e14,.35));
    // warm lamp over the table: a soft pool of light that falls off toward the rim
    const lamp=new THREE.SpotLight(0xfff0d8,1.6,40,0.62,0.55,1.2);lamp.position.set(1.5,15,3);lamp.target.position.set(0,0,0);
    lamp.castShadow=true;lamp.shadow.mapSize.set(_SHADOW_SIZE,_SHADOW_SIZE);lamp.shadow.bias=-0.0004;lamp.shadow.radius=4;
    scene.add(lamp);scene.add(lamp.target);
    const fill=new THREE.DirectionalLight(0xcfe0ff,.3);fill.position.set(-6,7,-5);scene.add(fill);
    const pad=new THREE.Mesh(new THREE.CircleGeometry(90,64),new THREE.MeshStandardMaterial({color:0x14110e,roughness:1}));
    pad.rotation.x=-Math.PI/2;pad.position.y=-0.56;pad.receiveShadow=true;scene.add(pad);
    tableGroup=new THREE.Group();scene.add(tableGroup);
    cardGroup=new THREE.Group();scene.add(cardGroup);
    markGroup=new THREE.Group();scene.add(markGroup);
    buildTable();
    raycaster=new THREE.Raycaster();mouse=new THREE.Vector2();
    inited=true;
    window.addEventListener('resize',onResize);
  }
  function makeFeltTexture(){
    // one texture over the whole round top (cylinder caps map radially), so the vignette is centered
    const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const cx=cv.getContext('2d');
    const g=cx.createRadialGradient(S/2,S/2,40,S/2,S/2,S/2);
    g.addColorStop(0,'#2d4a6b');g.addColorStop(0.6,'#223a56');g.addColorStop(1,'#132236');   // 회의실 테이블 (navy felt)
    cx.fillStyle=g;cx.fillRect(0,0,S,S);
    // woven nap: thousands of tiny light/dark fibres
    for(let i=0;i<26000;i++){const x=Math.random()*S,y=Math.random()*S;
      cx.fillStyle=Math.random()>0.5?'rgba(0,0,0,0.16)':'rgba(160,190,230,0.06)';cx.fillRect(x,y,1.4,1.4);}
    // printed play ring + faint wordmark, like a real game table
    cx.strokeStyle='rgba(230,214,160,0.32)';cx.lineWidth=5;cx.beginPath();cx.arc(S/2,S/2,S*0.215,0,Math.PI*2);cx.stroke();
    cx.lineWidth=2;cx.beginPath();cx.arc(S/2,S/2,S*0.235,0,Math.PI*2);cx.stroke();
    cx.save();cx.translate(S/2,S/2);cx.fillStyle='rgba(230,214,160,0.13)';
    const mark=TR('잼 원카드');fitFont(cx,'900',64,'"Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR",sans-serif',mark,S*0.5);
    cx.textAlign='center';cx.textBaseline='middle';
    [0,1,2,3].forEach(k=>{cx.save();cx.rotate(k*Math.PI/2);cx.fillText(mark,0,S*0.33);cx.restore();});
    cx.restore();
    const tex=new THREE.CanvasTexture(cv);tex.anisotropy=_ANISO;
    return tex;
  }
  function makeRimWoodTexture(){
    const cv=document.createElement('canvas');cv.width=1024;cv.height=64;const cx=cv.getContext('2d');
    cx.fillStyle='#4a2c1a';cx.fillRect(0,0,1024,64);
    for(let i=0;i<220;i++){const x=Math.random()*1024,w=0.6+Math.random()*2.6;
      cx.fillStyle=Math.random()>0.5?'rgba(20,10,4,0.5)':'rgba(140,90,55,0.35)';cx.globalAlpha=0.3+Math.random()*0.5;cx.fillRect(x,0,w,64);}
    cx.globalAlpha=1;
    const tex=new THREE.CanvasTexture(cv);
    tex.wrapS=THREE.RepeatWrapping;tex.repeat.set(8,1);tex.anisotropy=_ANISO;
    return tex;
  }
  function buildTable(){
    const felt=new THREE.Mesh(new THREE.CylinderGeometry(6.2,6.2,0.3,96),
      [new THREE.MeshStandardMaterial({color:0x123d26,roughness:1}),
       new THREE.MeshStandardMaterial({map:makeFeltTexture(),roughness:.95,metalness:0,envMapIntensity:.25}),
       new THREE.MeshStandardMaterial({color:0x123d26,roughness:1})]);
    felt.position.y=-0.15;felt.receiveShadow=true;tableGroup.add(felt);
    // padded walnut rail
    const rim=new THREE.Mesh(new THREE.TorusGeometry(6.32,0.3,24,128),
      new THREE.MeshStandardMaterial({map:makeRimWoodTexture(),roughness:.32,metalness:0,envMapIntensity:.9}));
    rim.rotation.x=Math.PI/2;rim.position.y=-0.06;rim.scale.z=0.72;rim.castShadow=true;rim.receiveShadow=true;tableGroup.add(rim);
    // brass bead where the felt meets the rail
    const bead=new THREE.Mesh(new THREE.TorusGeometry(6.02,0.035,10,128),
      new THREE.MeshStandardMaterial({color:0xc9a24e,metalness:1,roughness:.28}));
    bead.rotation.x=Math.PI/2;bead.position.y=0.005;tableGroup.add(bead);
    // pedestal under the table so it doesn't float
    const ped=new THREE.Mesh(new THREE.CylinderGeometry(5.6,5.9,0.5,64),new THREE.MeshStandardMaterial({color:0x22150d,roughness:.6}));
    ped.position.y=-0.55;ped.receiveShadow=true;tableGroup.add(ped);
  }
  // ---------- card rendering ----------
  // Everything here is cached: textures, materials and geometry are created once and reused, so redrawing
  // the table after every move allocates nothing new on the GPU.
  const CARD_W=0.62, CARD_H=0.9, CARD_T=0.03;
  const faceTexCache={}, faceMatCache={};
  let bodyGeo=null, faceGeo=null, bodyMat=null, backTex=null;
  function roundRectPath(cx,x,y,w,h,r){
    cx.beginPath();cx.moveTo(x+r,y);cx.lineTo(x+w-r,y);cx.quadraticCurveTo(x+w,y,x+w,y+r);
    cx.lineTo(x+w,y+h-r);cx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);cx.lineTo(x+r,y+h);
    cx.quadraticCurveTo(x,y+h,x,y+h-r);cx.lineTo(x,y+r);cx.quadraticCurveTo(x,y,x+r,y);cx.closePath();
  }
  function newCardCanvas(){
    // Design space is 512x736; the canvas is 0.75x that (384x552): sharp on phones, ~45% less memory than full size.
    const cv=document.createElement('canvas');cv.width=384;cv.height=552;
    const cx=cv.getContext('2d');cx.scale(0.75,0.75);
    return {cv,cx,W:512,H:736};
  }
  function finishTexture(cv){
    const tex=new THREE.CanvasTexture(cv);
    tex.anisotropy=Math.min(4,_ANISO);
    return tex;
  }
  const FONT='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
  // 캔버스에 그리는 글자는 화면 번역이 닿지 않아 직접 번역하고, 길어진 말은 글꼴을 줄여 칸 안에 넣는다.
  const TR=s=>{try{return window.I18N?window.I18N.t(s):s;}catch(e){return s;}};
  function fitFont(cx,weight,size,family,text,maxW){
    cx.font=weight+' '+size+'px '+family;
    const w=cx.measureText(text).width;
    if(w>maxW){size=Math.max(10,Math.floor(size*maxW/w));cx.font=weight+' '+size+'px '+family;}
    return size;
  }
  // 앞면 그림 (2026-12-23): 숫자 뒤에 부서 무늬를 옅게 깔고, 가운데에 기울인 타원을 깔아 진짜 카드처럼 보이게 한다.
  // 영업=막대그래프, 인사=두 사람, 개발=코드 괄호, 기획=클립보드. 카드에 이미 쓰는 부서 색만 쓴다.
  function deptArt(cx,color,hex,W,H){
    cx.save();roundRectPath(cx,10,10,W-20,H-20,32);cx.clip();
    cx.globalAlpha=.1;cx.fillStyle=hex;cx.beginPath();cx.ellipse(W/2,H/2+50,205,250,-.35,0,Math.PI*2);cx.fill();
    cx.globalAlpha=.2;cx.fillStyle=hex;cx.strokeStyle=hex;cx.lineWidth=12;cx.lineCap='round';cx.lineJoin='round';
    const at=(x,y,k)=>{cx.save();cx.translate(x,y);cx.scale(k,k);
      if(color==='red'){[[0,40],[30,64],[60,92]].forEach(b=>cx.fillRect(b[0]-42,46-b[1],22,b[1]));}
      else if(color==='yellow'){[-26,26].forEach(x=>{cx.beginPath();cx.arc(x,-22,17,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(x,36,26,Math.PI,0);cx.fill();});}
      else if(color==='green'){cx.beginPath();cx.moveTo(-20,-34);cx.lineTo(-50,0);cx.lineTo(-20,34);cx.moveTo(20,-34);cx.lineTo(50,0);cx.lineTo(20,34);cx.stroke();}
      else{roundRectPath(cx,-38,-40,76,90,10);cx.stroke();cx.fillRect(-18,-52,36,22);[-8,12,32].forEach(y=>cx.fillRect(-22,y,44,8));}
      cx.restore();};
    at(W-92,206,1);at(92,H-92,1.15);
    cx.restore();
  }
  function makeFaceTexture(card){
    const key=card.color+'|'+card.type+'|'+(card.value===undefined?'':card.value);
    if(faceTexCache[key])return faceTexCache[key];
    const {cv,cx,W,H}=newCardCanvas();
    const isWild=card.color==='wild';
    const hex=isWild?'#2b2a33':COLOR_CSS[card.color];
    const sp=SPECIAL[card.type];
    // paper
    cx.fillStyle=isWild?'#2b2a33':'#f7f1e3';roundRectPath(cx,0,0,W,H,40);cx.fill();
    if(!isWild){ cx.strokeStyle='rgba(60,45,20,.18)';cx.lineWidth=6;roundRectPath(cx,10,10,W-20,H-20,32);cx.stroke(); }
    // department band (top) — wild cards get four small department chips instead
    if(isWild){
      ['red','yellow','green','blue'].forEach((c,i)=>{cx.fillStyle=COLOR_CSS[c];roundRectPath(cx,48+i*108,46,92,40,12);cx.fill();});
    } else {
      cx.save();roundRectPath(cx,10,10,W-20,H-20,32);cx.clip();cx.fillStyle=hex;cx.fillRect(10,10,W-20,128);cx.restore();
      const dl=DEPT_IC[card.color]+' '+TR(DEPT[card.color]);
      cx.fillStyle='#fff';fitFont(cx,'800',52,FONT,dl,W-88);cx.textAlign='left';cx.textBaseline='middle';
      cx.fillText(dl,44,76);
    }
    if(!isWild)deptArt(cx,card.color,hex,W,H);
    else{cx.save();cx.globalAlpha=.22;['red','yellow','green','blue'].forEach((c,i)=>{cx.fillStyle=COLOR_CSS[c];cx.beginPath();cx.moveTo(W/2,H/2+20);cx.arc(W/2,H/2+20,215,i*Math.PI/2-Math.PI/4,(i+1)*Math.PI/2-Math.PI/4);cx.fill();});cx.restore();}
    cx.textAlign='center';cx.textBaseline='middle';
    if(card.type==='num'){
      cx.fillStyle=hex;cx.font='900 330px '+FONT;cx.fillText(String(card.value),W/2,H/2+50);
      // underline so 6/9 read correctly
      if(card.value===6||card.value===9){cx.fillRect(W/2-70,H/2+210,140,16);}
    } else {
      cx.font='190px '+FONT;cx.fillText(sp.ic,W/2,H/2+10);
      const st=TR(sp.t);
      cx.fillStyle=isWild?'#f7f1e3':hex;fitFont(cx,'900',sp.t.length>3?74:88,FONT,st,W-70);cx.fillText(st,W/2,H/2+180);
      if(card.type==='draw2'||card.type==='wild4'){cx.font='900 96px '+FONT;cx.fillStyle=isWild?'#ffd76a':hex;cx.fillText(card.type==='draw2'?'+2':'+4',W/2,H/2-170);}
    }
    // corner index (bottom-right, rotated) like a real card
    const lab0=cardLabel(card), lab=/^[+\d]/.test(lab0)?lab0:(card.type==='wild'&&TR('부서 이동').length<=2?TR('부서 이동'):TR(lab0));
    cx.save();cx.translate(W-48,H-40);cx.rotate(Math.PI);cx.fillStyle=isWild?'#f7f1e3':hex;fitFont(cx,'900',lab0.length>1?60:84,FONT,lab,170);cx.textAlign='left';cx.textBaseline='top';cx.fillText(lab,0,0);cx.restore();
    return faceTexCache[key]=finishTexture(cv);
  }
  // Card back: a navy company folder with the 잼 원카드 stamp
  function makeBackTexture(){
    if(backTex)return backTex;
    const {cv,cx,W,H}=newCardCanvas();
    cx.fillStyle='#1d2742';roundRectPath(cx,0,0,W,H,40);cx.fill();
    cx.strokeStyle='rgba(255,215,120,.55)';cx.lineWidth=8;roundRectPath(cx,26,26,W-52,H-52,28);cx.stroke();
    cx.strokeStyle='rgba(255,255,255,.05)';cx.lineWidth=3;for(let y=60;y<H-40;y+=34){cx.beginPath();cx.moveTo(44,y);cx.lineTo(W-44,y);cx.stroke();}
    cx.save();cx.translate(W/2,H/2);cx.rotate(-0.18);
    cx.strokeStyle='#e0604f';cx.lineWidth=12;cx.beginPath();cx.arc(0,0,150,0,Math.PI*2);cx.stroke();
    cx.fillStyle='#e0604f';cx.textAlign='center';cx.textBaseline='middle';
    const bj=TR('잼'),bo=TR('원카드');
    fitFont(cx,'900',120,FONT,bj,240);cx.fillText(bj,0,-28);fitFont(cx,'900',54,FONT,bo,250);cx.fillText(bo,0,62);
    cx.restore();
    return backTex=finishTexture(cv);
  }
  function getCardGeos(){
    if(bodyGeo)return;
    // Card body is a rounded slab whose outline matches the rounded corners painted on the face texture,
    // so no square corners poke out past the artwork.
    const w=CARD_W,h=CARD_H,r=0.0533;
    const s=new THREE.Shape();
    s.moveTo(-w/2+r,-h/2);
    s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
    s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
    s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
    s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    bodyGeo=new THREE.ExtrudeGeometry(s,{depth:CARD_T,bevelEnabled:true,bevelThickness:0.002,bevelSize:0.003,bevelSegments:2,curveSegments:8});
    bodyGeo.translate(0,0,-CARD_T/2);
    bodyGeo.rotateX(-Math.PI/2);
    faceGeo=new THREE.PlaneGeometry(w,h);
    faceGeo.rotateX(-Math.PI/2);
    bodyMat=new THREE.MeshStandardMaterial({color:0xf2efe6,roughness:.42,envMapIntensity:.6});
  }
  function getFaceMaterial(card,faceUp){
    const key=faceUp?(card.color+'|'+card.type+'|'+(card.value===undefined?'':card.value)):'back';
    if(faceMatCache[key])return faceMatCache[key];
    const tex=faceUp?makeFaceTexture(card):makeBackTexture();
    // Plain map + a faint flat emissive keeps colors true to the texture instead of washing them out
    // (an emissiveMap re-adds the same texture on top of the base color, which double-brightens it
    // toward white — that's what made the card art look pale and smeared).
    // polygonOffset pushes this face's depth value slightly toward the camera at render time
    // (independent of its actual world position), so it never z-fights with the card body right
    // beneath it, or with a neighboring card's body when several cards sit close together in a stack.
    // Unlit: the card art shows its true colors instead of being washed out by the table lights.
    return faceMatCache[key]=new THREE.MeshBasicMaterial({map:tex,color:0xe2e2e2,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  }
  function cardMesh(card,faceUp){
    getCardGeos();
    const g=new THREE.Group();
    const body=new THREE.Mesh(bodyGeo,bodyMat);body.castShadow=true;body.receiveShadow=true;g.add(body);
    const face=new THREE.Mesh(faceGeo,getFaceMaterial(card,faceUp));
    face.position.y=CARD_T/2+0.006;face.receiveShadow=true;g.add(face);
    return g;
  }
  // seat positions around the table for 2/3/4 players (seat 0 = me, always nearest/front)
  function seatPos(seat,n){
    const radius=4.2;
    const angleFor = { 2:[Math.PI/2, -Math.PI/2],
                        3:[Math.PI/2, Math.PI/2+2*Math.PI/3, Math.PI/2-2*Math.PI/3],
                        4:[Math.PI/2, Math.PI, -Math.PI/2, 0] }[n];
    // 카메라는 +z 쪽(앞)에서 탁자를 본다. z=-sin(a) 이므로 각도를 뒤집어야 내 자리(seat 0)가 앞(+z),
    // 상대가 건너편·양옆에 온다. 예전엔 앞뒤가 뒤집혀 상대 카드도 내 쪽(아래)에서 날아왔다.
    const a=-angleFor[seat];
    return {x:Math.cos(a)*radius, z:-Math.sin(a)*radius, angle:a};
  }
  // deterministic per-index jitter so piles look tossed but never jump around between redraws
  const jit=(k,salt)=>{const x=Math.sin(k*12.9898+salt*78.233)*43758.5453;return x-Math.floor(x)-0.5;};
  const PILE_SCALE=1.35, DISC_X=-0.55, DRAW_X=0.85;
  let lastPlay=null;        // {seat, n, t}: the card that is currently flying to the pile
  const animated=[];        // meshes animating this frame
  function seatOrigin(seat){
    if(seat===0)return {x:0,z:5.6};
    const p=seatPos(seat,numPlayers);return {x:p.x,z:p.z};
  }
  const plateCache={};
  function namePlate(text,active){
    const key=text+'|'+active;
    let tex=plateCache[key];
    if(!tex){
      const cv=document.createElement('canvas');cv.width=512;cv.height=128;const cx=cv.getContext('2d');
      cx.fillStyle=active?'rgba(201,151,0,0.95)':'rgba(10,12,16,0.78)';
      roundRectPath(cx,8,14,496,100,50);cx.fill();
      cx.lineWidth=5;cx.strokeStyle=active?'#fff2b0':'rgba(255,255,255,0.25)';cx.stroke();
      const pt=TR(text);
      cx.fillStyle=active?'#241a00':'#f3ecdc';fitFont(cx,'800',58,'"Helvetica Neue",Arial,sans-serif',pt,470);
      cx.textAlign='center';cx.textBaseline='middle';cx.fillText(pt,256,66);
      tex=plateCache[key]=new THREE.CanvasTexture(cv);
    }
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));
    sp.scale.set(2.6,0.65,1);sp.renderOrder=10;
    return sp;
  }
  function draw(){
    if(quiet||!inited||!hands.length)return;
    while(cardGroup.children.length)cardGroup.remove(cardGroup.children[0]);
    while(markGroup.children.length){const o=markGroup.children[0];markGroup.remove(o);if(o.material&&o.material.dispose&&o.isSprite)o.material.dispose();}
    animated.length=0;
    // 세로 화면은 탁자가 멀어 가운데 카드가 작다 → 두 더미만 1.5배로 키운다
    const PM=portrait()?1.5:1,PILE=PILE_SCALE*PM,DX=DISC_X*PM,WX=DRAW_X*PM;
    // discard pile: the actual previous cards, face up, each tossed at its own angle
    let topY=0.03;
    if(discardPile.length){
      const n=discardPile.length,under=Math.min(5,n-1);
      for(let k=under;k>=1;k--){
        const idx=n-1-k,card=discardPile[idx];
        const m=cardMesh(card,true);m.scale.setScalar(PILE);
        m.position.set(DX+jit(idx,1)*0.35*PM,0.03+(under-k)*0.045*PM,jit(idx,2)*0.3*PM);m.rotation.y=jit(idx,3)*1.4;
        cardGroup.add(m);
      }
      topY=0.03+under*0.045*PM;
      const top=discardPile[n-1],m=cardMesh(top,true);m.scale.setScalar(PILE);
      const to={x:DX,y:topY,z:0,ry:jit(n-1,3)*0.5};
      m.position.set(to.x,to.y,to.z);m.rotation.y=to.ry;
      if(lastPlay&&lastPlay.n===n){
        const o=seatOrigin(lastPlay.seat);
        m.userData.anim={from:{x:o.x,y:0.6,z:o.z,ry:to.ry+(lastPlay.seat===0?0:Math.PI)},to,t0:lastPlay.t,dur:420};
        animated.push(m);applyAnim(m,performance.now());
      }
      cardGroup.add(m);
      // Phase 5: 마지막으로 낸 카드 자리 강조 — 새 카드가 더미에 내려앉은 직후 1.4초 동안 밝은 고리로 표시한다
      if(lastPlay&&lastPlay.n===n&&n>1){
        try{
          const lc=(window.A11y&&window.A11y.col&&A11y.col('last'))||0xffe9a8;
          const ring=new THREE.Mesh(new THREE.TorusGeometry(0.62*PM,0.035,10,40),new THREE.MeshBasicMaterial({color:lc,transparent:true,opacity:.95,toneMapped:false}));
          ring.rotation.x=-Math.PI/2;ring.position.set(to.x,to.y+0.02,to.z);ring.userData.pulse=true;markGroup.add(ring);
          setTimeout(()=>{try{markGroup.remove(ring);}catch(e){}},1400);
        }catch(e){}
      }
    }
    // draw pile: a proper thick deck
    const deckN=Math.min(14,Math.ceil(drawPile.length/5));
    for(let i=0;i<deckN;i++){
      const m=cardMesh({},false);m.scale.setScalar(PILE*0.95);
      m.position.set(WX+jit(i,5)*0.02,0.03+i*0.035*PM,jit(i,6)*0.02);m.rotation.y=jit(i,7)*0.04;cardGroup.add(m);
    }
    // glowing ring in the current color around the discard pile
    if(activeColor){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(0.78*PM,0.045,12,48),
        new THREE.MeshBasicMaterial({color:COLOR_HEX[activeColor],transparent:true,opacity:.9}));
      ring.rotation.x=-Math.PI/2;ring.position.set(DX,0.02,0);ring.userData.pulse=true;markGroup.add(ring);
      const glow=new THREE.Mesh(new THREE.CircleGeometry(1.05*PM,48),
        new THREE.MeshBasicMaterial({color:COLOR_HEX[activeColor],transparent:true,opacity:.18,depthWrite:false}));
      glow.rotation.x=-Math.PI/2;glow.position.set(DX,0.004,0);markGroup.add(glow);
    }
    renderHand();
    // other players: a fanned hand facing the center, plus a nameplate behind it
    for(let s=1;s<numPlayers;s++){
      const pos=seatPos(s,numPlayers);
      const cnt=hands[s]?hands[s].length:0,shown=Math.min(cnt,10);
      const tx=Math.cos(pos.angle+Math.PI/2),tz=Math.sin(pos.angle+Math.PI/2);   // along the seat
      const ix=-Math.cos(pos.angle),iz=Math.sin(pos.angle);                       // toward the center
      for(let i=0;i<shown;i++){
        const t=i-(shown-1)/2;
        const m=cardMesh({},false);
        m.position.set(pos.x+tx*t*0.24+ix*(-Math.abs(t)*0.035),0.02+i*0.045,pos.z-tz*t*0.24+iz*(-Math.abs(t)*0.035));
        m.rotation.y=pos.angle+Math.PI/2-t*0.09;
        cardGroup.add(m);
      }
      const plate=namePlate(seatName(s)+' · '+cnt+'장',turn===s&&!over);
      plate.position.set(pos.x+ix*1.05,0.7,pos.z+iz*1.05);markGroup.add(plate);   // just inside the fan, readable on phones
    }
  }
  function applyAnim(m,now){
    const a=m.userData.anim;if(!a)return false;
    let k=Math.min(1,(now-a.t0)/a.dur);const e=1-Math.pow(1-k,3);
    m.position.set(a.from.x+(a.to.x-a.from.x)*e,a.from.y+(a.to.y-a.from.y)*e+Math.sin(k*Math.PI)*0.9,a.from.z+(a.to.z-a.from.z)*e);
    m.rotation.y=a.from.ry+(a.to.ry-a.from.ry)*e;
    m.rotation.z=Math.sin(k*Math.PI)*0.25;
    if(k>=1){m.userData.anim=null;m.rotation.z=0;}
    return k<1;
  }
  function animateFrame(){
    const now=performance.now();
    for(let i=animated.length-1;i>=0;i--){if(!applyAnim(animated[i],now))animated.splice(i,1);}
    const pulse=0.65+0.3*Math.sin(now*0.004);
    markGroup.children.forEach(o=>{if(o.userData&&o.userData.pulse&&o.material)o.material.opacity=pulse;});
  }

  // ---------- my hand as large, readable HTML cards (no overlapping) ----------
  function renderHand(){
    const el=document.getElementById('unoHand');if(!el)return;
    const my=hands[0]||[],mine=turn===0&&!over;
    el.innerHTML='';
    my.forEach((card,i)=>{
      const d=document.createElement('button');
      const label=cardLabel(card);
      let cls='uc '+card.color;
      if(mine){const ok=(!drewThisTurn||card===drawnCard)&&isLegal(card,my);cls+=ok?' ok':' no';}
      if(i===hintIdx)cls+=' hint';
      d.className=cls;
      d.setAttribute('aria-label',cardName(card));
      const sp=SPECIAL[card.type];
      if(sp)d.classList.add('sp');
      d.innerHTML=(card.color==='wild'?'<em class="chips"><i></i><i></i><i></i><i></i></em>':'<em>'+DEPT_IC[card.color]+'</em>')+(sp?'<span class="sym sp"><i>'+sp.ic+'</i>'+(card.type==='draw2'||card.type==='wild4'?'<b>'+label+'</b>':'')+'<small>'+sp.t+'</small></span>':'<span class="sym">'+label+'</span>')+'<small class="br">'+label+'</small><u class="ix">'+(sp?sp.ic:label)+'</u>';
      d.onclick=()=>onCardClick(i);
      el.appendChild(d);
    });
    const top=discardPile[discardPile.length-1],info=document.getElementById('unoTop');
    if(info&&top){info.innerHTML='맨 위 <b>'+cardName(top)+'</b> · 지금 부서 <b style="color:'+(COLOR_CSS[activeColor]||'#fff')+';filter:brightness(1.35)">'+DEPT_IC[activeColor]+' '+COLOR_KO[activeColor]+'</b>';info.dataset.lastplay=String(lastPlay?lastPlay.n:0);}
  }
  function onResize(){ if(_activeInst!==api||!inited)return; const mount=document.getElementById('unoMount'); const w=mount.clientWidth,h=mount.clientHeight; if(!w||!h)return; camera.aspect=w/h; camera.updateProjectionMatrix(); if(_R)_R.setSize(w,h); _invalidate(2); }

  // ---------- shared-renderer contract ----------
  function _dragRotate(dxp,dyp){ if(view2D)return; userTilted=true; cam.theta-=dxp*0.008; cam.phi=Math.max(0.2,Math.min(1.3,cam.phi-dyp*0.006)); _invalidate(2); }
  function _pickAt(clientX,clientY){
    const rect=_R.domElement.getBoundingClientRect();
    mouse.x=((clientX-rect.left)/rect.width)*2-1;mouse.y=-((clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(mouse,camera);
    const hits=raycaster.intersectObjects(cardGroup.children,true);
    if(!hits.length)return;
    let obj=hits[0].object; while(obj&&obj.userData.handIndex===undefined&&obj.parent)obj=obj.parent;
    if(obj&&obj.userData.handIndex!==undefined) onCardClick(obj.userData.handIndex);
    else onDrawPileClick(hits[0].point);
  }
  function onDrawPileClick(point){
    if(point && point.x>0.2) drawCard();
  }
  let zoomAdj=0, userTilted=false;
  const portrait=()=>(camera&&camera.aspect||1)<0.85;
  // distance at which the whole table (radius ≈ 6.5 incl. rim) fits the screen width and height
  function fitRad(){
    const a=camera.aspect||1,vf=camera.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*a);
    const R=6.5,dH=R/Math.tan(hf)*1.04,dV=R*(portrait()?0.95:0.8)/Math.tan(vf)/0.62;
    return Math.max(dH,dV);
  }
  function _zoom(d){ const f=fitRad(); zoomAdj=Math.max(-f*0.45,Math.min(10,zoomAdj+d)); _invalidate(2); }
  function resetView(){ cam.theta=DEF.theta;cam.phi=portrait()?0.5:DEF.phi;zoomAdj=0;userTilted=false; view2D=false; }
  function toggle2D(){ view2D=!view2D; return view2D; }
  function updateCam(){
    const tgtPhi=view2D?0.0001:cam.phi, tgtTheta=view2D?0:cam.theta;
    smPhi=smPhi===undefined?cam.phi:smPhi+(tgtPhi-smPhi)*0.15;
    smTheta=smTheta===undefined?cam.theta:smTheta+(tgtTheta-smTheta)*0.15;
    if(!userTilted&&!view2D)cam.phi=portrait()?0.5:DEF.phi;
    cam.rad=fitRad()+zoomAdj;
    if(scene.fog){scene.fog.near=cam.rad+6;scene.fog.far=cam.rad+40;}
    const phi=smPhi,theta=smTheta;
    const framing=0.35;
    const tz=cam.tgt.z-framing;
    camera.position.set(cam.tgt.x+cam.rad*Math.sin(phi)*Math.sin(theta), cam.tgt.y+cam.rad*Math.cos(phi), tz+cam.rad*Math.sin(phi)*Math.cos(theta));
    camera.up.set(0,1,0);camera.lookAt(cam.tgt.x,cam.tgt.y,tz);
  }
  function _tick(){ updateCam(); animateFrame(); }
  // on-demand rendering (shared loop contract): keep drawing only while cards/camera/markers move
  function _frameState(){
    if(animated.length)return {live:true};
    if(!camera||!scene)return {live:true};
    let h=2166136261,pulse=false;
    const add=v=>{h^=(Math.round(v*1000)|0);h=Math.imul(h,16777619);};
    const cp=camera.position;add(cp.x);add(cp.y);add(cp.z);
    const groups=[tableGroup,cardGroup,markGroup];
    for(let gi=0;gi<groups.length;gi++){const g=groups[gi];if(!g)continue;add(g.children.length);
      for(let i=0;i<g.children.length;i++){const o=g.children[i];const pl=!!(o.userData&&o.userData.pulse);if(pl)pulse=true;
        add(o.position.x);add(o.position.y);add(o.position.z);add(o.scale.x);add(o.scale.y);add(o.visible?1:0);
        const m=o.material;if(m&&!Array.isArray(m)&&!pl)add(m.opacity===undefined?1:m.opacity);}}
    return {live:false,pulse,sig:h>>>0};
  }
  function activate(){
    if(needThree(()=>activate()))return;
    if(!inited)setupScene();
    _activeInst=api;
    if(_R.domElement.parentNode!==document.getElementById('unoMount'))document.getElementById('unoMount').appendChild(_R.domElement);
    onResize();
    requestAnimationFrame(onResize);
    setTimeout(onResize,120);
    _invalidate(2);_wakeRender();
  }
  function deactivate(){ if(_activeInst===api)_activeInst=null; }

  // ---------- game logic ----------
  function ensureSize(){} // no grid size for cards
  function nextPlayer(cur){ return ((cur+dir)%numPlayers+numPlayers)%numPlayers; }
  const COLOR_KO={red:'영업팀',yellow:'인사팀',green:'개발팀',blue:'기획팀',wild:'부서 이동'};
  function cardName(c){
    if(c.type==='num')return COLOR_KO[c.color]+' '+c.value;
    const t={skip:'반차',reverse:'반려',draw2:'추가 업무 +2',wild:'부서 이동',wild4:'야근 폭탄 +4'}[c.type];
    return c.color==='wild'?t:COLOR_KO[c.color]+' '+t;
  }

  let level=2, stage=1, stageCleared=1, stageBest={}, lastCleared=false, myTurns=0;
  let gen=0;                       // invalidates pending CPU timers after undo/restart
  let drewThisTurn=false, drawnCard=null, hintIdx=-1;
  let voids=[];                    // colors each seat has shown it lacks (drew instead of following)
  let cpuUncalled=new Set();       // CPUs that forgot to call 칼퇴 — catchable until the next player acts
  let snaps=[], actedSinceSnap=false;
  // arcade: players, CPU level, extra starting cards for you
  const CARD_STAGES=[null,
    {p:2,lv:1,extra:0},{p:2,lv:2,extra:0},{p:3,lv:1,extra:0},{p:3,lv:2,extra:0},{p:2,lv:3,extra:0},
    {p:4,lv:2,extra:0},{p:3,lv:3,extra:0},{p:4,lv:3,extra:0},{p:4,lv:3,extra:1},{p:4,lv:3,extra:2}];
  const cpuLevel=()=>mode==='arcade'?CARD_STAGES[stage].lv:level>10?CARD_STAGES[Math.min(10,level-10)].lv:level;
  // host hooks: game end (Meta) and table events (characters)
  let endHook=null, evHook=null;
  const emit=info=>{ if(replaying||mode==='puzzle')return; try{endHook&&endHook(Object.assign({mode:mode==='arcade'?'arcade':mode==='mail'?'mail':mode==='local'?'pvp':'cpu',level,stage,plies:myTurns},info));}catch(e){console.error(e);} };
  const ev=(k,d)=>{ if(quiet||mode==='local'||mode==='mail'||mode==='puzzle')return; try{evHook&&evHook(k,d||{});}catch(e){} };

  // official +4 rule: only when you hold no card of the current color
  function isLegal(card,hand){
    if(pend>0) return pendType==='wild4' ? card.type==='wild4' : (card.type==='draw2'||card.type==='wild4');
    if(!canPlay(card,discardPile[discardPile.length-1],activeColor))return false;
    if(card.type==='wild4'&&hand.some(c=>c!==card&&c.color===activeColor))return false;
    return true;
  }
  const iga=w=>{const c=w.charCodeAt(w.length-1);return w+(c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28>0?'이':'가');};
  let seatNames=null;
  let seatList=[];   // 좌석 스트립 구조화 데이터 [{name,n,cur,seat}] — UIX HUD 가 번역 문구 대신 이 값으로 좌석을 그린다
  let viewBase=0;   // 같이 하기·친구 대국: 지금 화면 아래(0번 자리)에 앉은 사람의 원래 자리
  const absSeat=s=>(s+viewBase)%numPlayers;
  const seatName=s=>mode==='local'?'P'+(absSeat(s)+1):mode==='mail'?(s===0?'나':'친구'):s===0?'나':(seatNames&&seatNames[s])||('P'+(s+1));
  function status(msg){
    if(quiet)return;
    const meTxt=mode==='local'?seatName(0)+' 차례':mode==='puzzle'?'🧩 이번 턴에 모두 내기':'내 차례';
    const otherTxt=mode==='mail'?(mail&&mail.pending?'📨 친구에게 보내 주세요':'친구 차례 — 친구가 보내면 이어져요'):(seatName(turn)+' 차례');
    let t = msg || (turn===0 ? (pend>0?'🔥 +'+pend+' — 받아치거나 [+'+pend+'장 받기]':drewThisTurn?'뽑은 카드를 내거나 [넘기기]를 누르세요':meTxt) : otherTxt);
    if(!msg&&mode==='arcade')t='S'+stage+' · '+t;
    document.getElementById('unoStatus').textContent=t;
    const seats=document.getElementById('unoSeats');
    seatList=[];
    if(seats&&hands.length){   // play order (current direction) with card counts
      const order=[];let s=0;for(let i=0;i<numPlayers;i++){order.push(s);s=((s+dir)%numPlayers+numPlayers)%numPlayers;}
      seats.innerHTML=order.map(x=>{const n=hands[x].length,cur=x===turn&&!over;
        return '<span style="'+(cur?'color:var(--gold);':'')+'">'+(cur?'▶ ':'')+seatName(x)+' '+n+'장</span>';}).join('<span style="opacity:.5"> → </span>');
      seatList=order.map(x=>({name:seatName(x),n:hands[x].length,cur:x===turn&&!over,seat:x}));
    }
    const db=document.getElementById('unoDrawBtn'); if(db)db.textContent=pend>0&&turn===0?'+'+pend+'장 받기':drewThisTurn?'넘기기':'카드 뽑기';
  }
  function banner(t){if(quiet)return;const b=document.getElementById('unoWin');b.dataset.raw=t;b.textContent=t;b.style.display='block';}   // data-raw: 번역 전 한국어 (효과 연출이 이걸 보고 판단)
  function hideBanner(){document.getElementById('unoWin').style.display='none';}
  function flash(t,ms){if(quiet)return;banner(t);const g=gen;setTimeout(()=>{if(!over&&g===gen)hideBanner();},ms||1700);}

  // '칼퇴!' 외침: 여섯 시 시계와 도장 글자가 짧게 튀어나왔다 사라진다. 누르는 것을 막지 않고, 모션 줄이기면 움직임 없이 보인다
  function shout(who){
    if(quiet||replaying||document.hidden)return;
    const old=document.getElementById('unoShout');if(old)old.remove();
    const e=document.createElement('div');e.id='unoShout';e.className='uno-shout'+(who?' opp':'');e.setAttribute('aria-hidden','true');
    e.innerHTML='<i class="ck"><u class="h"></u><u class="m"></u></i><b>칼퇴!</b>';
    if(who){const w=document.createElement('span');w.textContent=who;e.appendChild(w);}
    document.body.appendChild(e);setTimeout(()=>e.remove(),who?1100:1300);
    SX.tone(988,.14,'triangle',.15);setTimeout(()=>SX.tone(1319,.26,'triangle',.15),110);
  }
  function deal(){ dryPass=0;
    SX.shuffle&&SX.shuffle();
    const deck=shuffle(buildDeck());
    hands=Array.from({length:numPlayers},()=>[]);
    let idx=0;
    for(let round=0;round<7;round++)for(let s=0;s<numPlayers;s++){hands[s].push(deck[idx++]);}
    const extra=mode==='arcade'?CARD_STAGES[stage].extra:0;   // rated games (level>10) never add extra cards
    for(let i=0;i<extra;i++)hands[0].push(deck[idx++]);
    drawPile=deck.slice(idx);
    discardPile=[];
    // flip a starting card that isn't a wild4; rejected cards go back under the draw pile
    let first=drawPile.pop();
    const rejected=[];
    while(first.type==='wild4'){ rejected.push(first); first=drawPile.pop(); }
    if(rejected.length) drawPile=rejected.concat(drawPile);
    discardPile.push(first);
    activeColor = first.color==='wild' ? COLORS[Math.floor(rng()*4)] : first.color;
    resetFlags();
  }
  function resetFlags(){
    turn=0; dir=1; over=false; mustCallUno=false; pend=0; pendType=null; unoCalledBy=new Set(); cpuUncalled=new Set();
    drewThisTurn=false; drawnCard=null; hintIdx=-1; myTurns=1; lastPlay=null;
    voids=Array.from({length:numPlayers},()=>new Set());
    snaps=[]; takeSnap();
  }
  // 같이 하기·친구 대국: 자리를 돌려서 지금 차례인 사람이 화면 아래(0번)에 오게 한다 (순서·방향은 그대로)
  function rotate(k){
    k=((k%numPlayers)+numPlayers)%numPlayers; if(!k)return;
    const rot=a=>a.slice(k).concat(a.slice(0,k)), ms=set=>new Set([...set].map(x=>(x-k+numPlayers)%numPlayers));
    hands=rot(hands); voids=rot(voids); unoCalledBy=ms(unoCalledBy); cpuUncalled=ms(cpuUncalled);
    turn=(turn-k+numPlayers)%numPlayers; if(lastPlay)lastPlay.seat=(lastPlay.seat-k+numPlayers)%numPlayers;
    viewBase=(viewBase+k)%numPlayers; Object.keys(plateCache).forEach(x=>delete plateCache[x]);
  }
  function reshuffleIfNeeded(){
    if(drawPile.length===0&&discardPile.length>1){
      const top=discardPile.pop();
      drawPile=shuffle(discardPile);
      discardPile=[top];
    }
  }
  function giveCards(seat,n){
    for(let i=0;i<n;i++){ reshuffleIfNeeded(); if(!drawPile.length)break; hands[seat].push(drawPile.pop()); }
    unoCalledBy.delete(seat); cpuUncalled.delete(seat);
  }
  // a forgotten 칼퇴 call can only be caught until the next player acts
  function clearUncalledExcept(seat){ [...cpuUncalled].forEach(s=>{ if(s!==seat)cpuUncalled.delete(s); }); }

  // ---------- undo: snapshot at the start of each of your turns ----------
  function takeSnap(){
    snaps.push({hands:hands.map(h=>h.slice()),drawPile:drawPile.slice(),discardPile:discardPile.slice(),
      turn,dir,activeColor,mustCallUno,unoCalledBy:new Set(unoCalledBy),cpuUncalled:new Set(cpuUncalled),
      voids:voids.map(v=>new Set(v)),myTurns,pend,pendType,rs:rng.state?rng.state():0,cur:mail?mail.cur.slice():null});
    if(snaps.length>40)snaps.shift();
    actedSinceSnap=false;
  }
  function undo(){
    if(mode==='mail'){ mailUndo(); return; }
    if(mode==='puzzle'&&puzzle&&puzzle.done)return;
    if(!snaps.length)return;
    if(!actedSinceSnap&&turn===0&&!over&&snaps.length>1)snaps.pop();   // nothing done yet this turn → go one turn further back
    restore(snaps[snaps.length-1]);
    flash('↩ 이전 내 차례로 되돌렸어요');
  }
  function restore(sn){
    gen++; over=false; closeColorPicker(); document.getElementById('unoStageEnd').style.display='none';
    if(sn.rs&&rng.set)rng.set(sn.rs); if(mail&&sn.cur)mail.cur=sn.cur.slice();
    hands=sn.hands.map(h=>h.slice());drawPile=sn.drawPile.slice();discardPile=sn.discardPile.slice();
    turn=sn.turn;dir=sn.dir;activeColor=sn.activeColor;mustCallUno=sn.mustCallUno;unoCalledBy=new Set(sn.unoCalledBy);
    cpuUncalled=new Set(sn.cpuUncalled);voids=sn.voids.map(v=>new Set(v));myTurns=sn.myTurns;pend=sn.pend||0;pendType=sn.pendType||null;
    drewThisTurn=false;drawnCard=null;hintIdx=-1;actedSinceSnap=false;
    draw();status();
  }

  function afterTurnChange(){
    draw();status();
    if(over)return;
    if(turn===0){ takeSnap(); return; }
    if(replaying)return;
    if(mode==='puzzle'){ puzzleEnd(false); return; }
    if(mode==='local'){ toNextHuman(); return; }
    if(mode==='mail'){ mailTurnEnd(); return; }
    const g=gen;
    // give the human a moment to call 칼퇴 — or to catch a CPU that forgot
    const wait=((hands[0].length===1&&mustCallUno&&!unoCalledBy.has(0))||cpuUncalled.size)?1600:650;
    setTimeout(()=>{ if(g===gen)cpuTurn(); },wait);
  }
  function drawCard(){ humanDraw(); }   // also used by clicking the draw pile
  function humanDraw(){
    if(over||turn!==0||!hands.length)return;
    if(mode==='puzzle'){ flash('이 문제는 카드를 뽑지 않고 풀어요 — 손에 든 카드로만!',2000); return; }
    rec(600);
    if(pend>0){ const n=pend; actedSinceSnap=true; giveCards(0,n); voids[0].clear(); pend=0; pendType=null; SX.check(); flash('😵 +'+n+'장을 받았어요'); ev('took',{seat:0,n}); advanceTurn(); return; }
    if(drewThisTurn){ advanceTurn(); return; }          // second press = pass
    reshuffleIfNeeded();
    if(!drawPile.length){ flash('더미에 남은 카드가 없어요 — 턴을 넘깁니다'); dryAdvance(); return; }
    actedSinceSnap=true; hintIdx=-1; clearUncalledExcept(0);
    if(!hands[0].some(c=>canPlay(c,discardPile[discardPile.length-1],activeColor)))voids[0].add(activeColor);
    const c=drawPile.pop(); hands[0].push(c); SX.place();
    unoCalledBy.delete(0); mustCallUno=false;
    if(isLegal(c,hands[0])){ drewThisTurn=true; drawnCard=c; draw(); status(); }
    else if(replaying){ advanceTurn(); }
    else { draw(); status('뽑은 '+cardName(c)+'은(는) 낼 수 없어요 — 턴이 넘어갑니다');
      const g=gen; setTimeout(()=>{ if(g===gen&&!over&&turn===0)advanceTurn(); },800); }
  }
  function onCardClick(idx){
    if(over||turn!==0)return;
    const card=hands[0][idx];
    if(drewThisTurn&&card!==drawnCard){ flash('뽑은 카드만 낼 수 있어요 (아니면 [넘기기])'); return; }
    if(!isLegal(card,hands[0])){
      if(card.type==='wild4')flash('야근 폭탄은 지금 부서('+COLOR_KO[activeColor]+') 카드가 손에 없을 때만 낼 수 있어요',2200);
      else flash(pend>0?'받아칠 수 있는 건 📎+2 / 🌙+4 카드뿐이에요':'낼 수 없는 카드예요');
      return;
    }
    hideBanner(); actedSinceSnap=true; clearUncalledExcept(0);
    if(card.color==='wild'){ pendingWildIndex=idx; openColorPicker(); return; }
    playCard(0,idx,null);
  }
  let pendingWildIndex=null;
  function openColorPicker(){
    const el=document.getElementById('unoColorPicker');
    if(el){ el.style.display='flex'; return; }
    const div=document.createElement('div');
    div.id='unoColorPicker';
    div.style.cssText='position:absolute;inset:0;z-index:25;display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;gap:12px;padding:20px;background:rgba(0,0,0,.6);';
    const ttl=document.createElement('div');ttl.textContent='🔀 어느 부서로 옮길까요?';ttl.style.cssText='flex-basis:100%;text-align:center;color:#fff;font-weight:900;font-size:17px;margin-bottom:4px';div.appendChild(ttl);
    COLORS.forEach(col=>{
      const b=document.createElement('button');
      b.innerHTML='<i style="font-style:normal;font-size:26px">'+DEPT_IC[col]+'</i><b style="font-size:13px">'+DEPT[col]+'</b>'; b.title=COLOR_KO[col]; b.setAttribute('aria-label',COLOR_KO[col]);
      b.style.cssText='width:76px;height:84px;border-radius:16px;border:3px solid #f7f1e3;cursor:pointer;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-family:inherit;box-shadow:0 8px 20px rgba(0,0,0,.4);background:'+COLOR_CSS[col]+';';
      b.onclick=()=>{ div.style.display='none'; if(pendingWildIndex!==null&&turn===0&&!over)playCard(0,pendingWildIndex,col); pendingWildIndex=null; };
      div.appendChild(b);
    });
    document.getElementById('uno').appendChild(div);
  }
  function closeColorPicker(){ const el=document.getElementById('unoColorPicker'); if(el)el.style.display='none'; pendingWildIndex=null; }
  function playCard(seat,idx,chosenColor){
    const card=hands[seat].splice(idx,1)[0];
    if(seat===0)rec(card.id*5+(card.color==='wild'?COLORS.indexOf(chosenColor)+1:0));
    discardPile.push(card);
    lastPlay={seat,n:discardPile.length,t:performance.now()};
    activeColor = card.color==='wild' ? chosenColor : card.color;
    if(card.color!=='wild')voids[seat].delete(card.color);
    hintIdx=-1; drewThisTurn=false; drawnCard=null;
    SX.move();
    // Phase 3: 카드 착지 파동·스파크 + 국면 긴장도
    if(!quiet&&!replaying){
      try{
        const c=document.getElementById('unoMount');let cx=innerWidth/2,cy=innerHeight/2;
        if(c){const r=c.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height*0.42;}
        if(window.Feel){
          Feel.ripple(cx,cy,card.color==='wild'?'rgba(255,220,150,.9)':(COLOR_CSS[activeColor]||'rgba(255,220,150,.9)'));
          if(card.type==='draw2'||card.type==='wild4')Feel.burst(cx,cy,'#ff8a6a',7);
          const low=hands.some((h,k)=>k!==0&&h&&h.length===1);
          Feel.update({plies:discardPile.length,total:40,crisis:mode!=='local'&&mode!=='pvp'&&low});
        }
      }catch(e){}
    }
    dryPass=0;
    if(hands[seat].length===0){ endRound(seat); return; }
    if(card.type==='num'&&card.value===7&&R().seven){
      let tg=-1;for(let k=0;k<numPlayers;k++){if(k!==seat&&(tg<0||hands[k].length<hands[tg].length))tg=k;}
      if(tg>=0){const tmp=hands[seat];hands[seat]=hands[tg];hands[tg]=tmp;voids[seat].clear();voids[tg].clear();unoCalledBy=new Set();cpuUncalled=new Set();mustCallUno=false;
        flash('🔁 '+seatName(seat)+' ↔ '+seatName(tg)+' 손패 교환!',1900);ev('swap',{from:seat,to:tg});}
    } else if(card.type==='num'&&card.value===0&&R().zero){
      const nh=new Array(numPlayers);for(let k=0;k<numPlayers;k++)nh[nextPlayer(k)]=hands[k];hands=nh;voids.forEach(v=>v.clear());unoCalledBy=new Set();cpuUncalled=new Set();mustCallUno=false;
      flash('🔄 모두 손패를 '+(dir>0?'다음':'이전')+' 사람에게 넘겨요!',1900);ev('rotate',{});
    }
    if(hands[seat].length===1){
      if(mode==='puzzle'){ unoCalledBy.add(seat); flash('칼퇴!'); }
      else if(seat===0||mode==='local'||mode==='mail'){ if(seat===0&&!unoCalledBy.has(0))mustCallUno=true; }   // 사람은 직접 [칼퇴!]
      else if(Math.random()<[0,0.35,0.12,0][cpuLevel()]) cpuUncalled.add(seat);   // forgot!
      else { unoCalledBy.add(seat); flash(seatName(seat)+': 칼퇴!'); shout(seatName(seat)); SX.pop&&SX.pop(); ev('onecard',{seat}); }
      // 상대가 한 장 남았으면 위협 배지 (사람 좌석이 1장이면 콤보 배지)
      if(!quiet&&!replaying&&window.Feel){
        if(seat!==0){ Feel.threat('한 장 남음!'); Feel.update({plies:discardPile.length,total:40,crisis:true}); window.Characters&&Characters.react&&Characters.react('panic'); }
        else Feel.combo('good');
      }
    }
    applyEffectAndAdvance(card,seat);
  }
  function applyEffectAndAdvance(card,fromSeat){
    if(card.type==='reverse'){
      dir=-dir;
      turn = numPlayers===2 ? fromSeat : nextPlayer(fromSeat);
    } else if(card.type==='skip'){
      ev('attack',{from:fromSeat,to:nextPlayer(fromSeat),n:0});
      turn=nextPlayer(nextPlayer(fromSeat));
    } else if((card.type==='draw2'||card.type==='wild4')&&R().stack){
      const victim=nextPlayer(fromSeat), n=card.type==='draw2'?2:4;
      const chained=pend>0;
      pend+=n; pendType=card.type;
      if(victim===0)flash((card.type==='draw2'?'📎 추가 업무':'🌙 야근 폭탄')+' +'+pend+'! 받아치거나 받기',1800);
      else if(fromSeat===0&&pend>n)flash('🔥 받아쳤어요! +'+pend+' → '+seatName(victim),1600);
      // Phase 3: 받아치기 연속 콤보 + 나에게 쌓이는 공격은 위협/위기
      if(!quiet&&!replaying&&window.Feel){
        if(chained){ if(fromSeat===0)Feel.combo('stack'); else if(victim===0){Feel.threat('위협!');Feel.update({plies:discardPile.length,total:40,crisis:true});} }
      }
      ev('attack',{from:fromSeat,to:victim,n:pend,stack:true});
      turn=victim;
    } else if(card.type==='draw2'||card.type==='wild4'){
      const victim=nextPlayer(fromSeat), n=card.type==='draw2'?2:4;
      giveCards(victim,n); voids[victim].clear();
      if(victim===0)flash((n===2?'📎 추가 업무 +2':'🌙 야근 폭탄 +4')+'! '+n+'장을 받고 턴이 넘어가요');
      ev('attack',{from:fromSeat,to:victim,n});
      turn=nextPlayer(victim);
    } else {
      turn=nextPlayer(fromSeat);
    }
    afterTurnChange();
  }
  function advanceTurn(){ drewThisTurn=false; drawnCard=null; turn=nextPlayer(turn); afterTurnChange(); }
  /** 뽑을 카드가 없어 넘긴 턴. 한 바퀴를 채우면 카드가 가장 적은 사람(같으면 지금 차례에 가까운 사람) 승리 */
  function dryAdvance(){
    dryPass++;
    if(dryPass>=numPlayers&&!over){
      let best=-1;for(let i=0;i<numPlayers;i++){ const s2=(turn+i)%numPlayers; if(best<0||hands[s2].length<hands[best].length)best=s2; }
      flash('🃏 카드가 모두 떨어졌어요 — 손패가 가장 적은 '+seatName(best)+' 승리!',2600);
      endRound(best); return;
    }
    advanceTurn();
  }

  // ---------- CPU strategy ----------
  // lv1: any legal card · lv2: color planning, save wilds, stop near-winners · lv3: + reads which colors opponents lack
  function chooseCard(seat,lv){
    const hand=hands[seat];
    const legal=[];hand.forEach((c,i)=>{if(isLegal(c,hand))legal.push(i);});
    if(!legal.length)return null;
    if(lv<=1){ const i=legal[Math.floor(Math.random()*legal.length)]; return {idx:i,color:pickColor(seat,i,1)}; }
    const nxt=nextPlayer(seat), nNext=hands[nxt].length;
    const prv=((seat-dir)%numPlayers+numPlayers)%numPlayers;
    let best=legal[0],bs=-1e9;
    for(const i of legal){
      const c=hand[i], rest=hand.filter((_,k)=>k!==i);
      const cnt={red:0,yellow:0,green:0,blue:0};rest.forEach(x=>{if(x.color!=='wild')cnt[x.color]++;});
      let sc;
      if(c.type==='num'){ sc=10+c.value*0.3+cnt[c.color]*1.5;
        if(c.value===7&&R().seven&&lv>=2){ let mn=99;for(let k=0;k<numPlayers;k++)if(k!==seat)mn=Math.min(mn,hands[k].length); sc+=mn<rest.length?(rest.length-mn)*4:-12; } }
      else if(c.type==='wild'){ sc=3+(nNext<=2?10:0); }                 // keep wilds for when you're stuck
      else if(c.type==='wild4'){ sc=1+(nNext<=2?32:0); }
      else {
        sc=11+cnt[c.color]*1.5;
        if(numPlayers===2)sc+=6;                                          // skip/reverse/+2 = you move again
        if(nNext<=2)sc+=c.type==='draw2'?30:22;                           // stop the player about to win
        else if(lv>=3&&nNext>=5)sc-=4;                                    // save the weapon for later
        if(c.type==='reverse'&&numPlayers>2&&hands[prv].length<=2&&nNext>2)sc-=18;  // don't hand the turn to a near-winner
      }
      if(lv>=3){ const res=c.color==='wild'?pickColor(seat,i,lv):c.color; if(voids[nxt].has(res))sc+=8; }
      if(rest.length===1&&rest[0].color==='wild')sc+=6;                   // finish on a wild
      if(sc>bs){bs=sc;best=i;}
    }
    return {idx:best,color:pickColor(seat,best,lv)};
  }
  function pickColor(seat,idx,lv){
    const hand=hands[seat];if(hand[idx].color!=='wild')return null;
    if(lv<=1&&Math.random()<0.5)return COLORS[Math.floor(Math.random()*4)];
    const cnt={red:0,yellow:0,green:0,blue:0};
    hand.forEach((c,k)=>{if(k!==idx&&c.color!=='wild')cnt[c.color]+=c.type==='num'?1:1.3;});
    if(lv>=3){const nx=nextPlayer(seat);COLORS.forEach(x=>{if(voids[nx].has(x))cnt[x]+=hands[nx].length<=3?2:0.6;});}
    let bc=COLORS[Math.floor(Math.random()*4)],bv=0;
    COLORS.forEach(x=>{if(cnt[x]>bv){bv=cnt[x];bc=x;}});
    return bc;
  }
  function cpuTurn(){
    if(over||turn===0||!hands.length)return;
    const seat=turn, lv=cpuLevel();
    if(mustCallUno&&!unoCalledBy.has(0)&&hands[0].length===1){   // you forgot to call 칼퇴
      mustCallUno=false;
      if(Math.random()<[0,0.4,0.75,1][lv]){ giveCards(0,2); SX.check(); flash(seatName(seat)+': "칼퇴 안 외치셨죠?" — 야근! 2장 더',2200); ev('caughtMe',{seat}); draw(); status(); }
    }
    clearUncalledExcept(seat);
    let ch=chooseCard(seat,lv);
    if(!ch&&pend>0){ const n=pend; giveCards(seat,n); voids[seat].clear(); pend=0; pendType=null; SX.check(); flash('😵 '+seatName(seat)+' +'+n+'장!',1500); ev('took',{seat,n}); advanceTurn(); return; }
    if(!ch){
      if(!hands[seat].some(c=>canPlay(c,discardPile[discardPile.length-1],activeColor)))voids[seat].add(activeColor);
      reshuffleIfNeeded();
      if(drawPile.length){
        hands[seat].push(drawPile.pop()); SX.place(); unoCalledBy.delete(seat);
        const k=hands[seat].length-1;
        if(isLegal(hands[seat][k],hands[seat]))ch={idx:k,color:pickColor(seat,k,lv)};
      } else { dryAdvance(); return; }
    }
    if(!ch){ advanceTurn(); return; }
    playCard(seat,ch.idx,ch.color);
  }
  function hint(){
    if(over||turn!==0||!hands.length)return;
    if(mode==='puzzle'){ const k=puzzleFirst(); SX.select(); if(k>=0){hintIdx=k;draw();flash('💡 초록색 카드부터 내 보세요',2200);} return; }
    let ch;
    if(drewThisTurn){ ch={idx:hands[0].indexOf(drawnCard),color:pickColor(0,hands[0].indexOf(drawnCard),3)}; }
    else ch=chooseCard(0,3);
    SX.select();
    if(!ch){ hintIdx=-1; draw(); flash(pend>0?'💡 받아칠 카드가 없어요 — [+'+pend+'장 받기]':'💡 낼 카드가 없어요 — 카드를 뽑으세요',2200); return; }
    hintIdx=ch.idx; draw();
    let t='💡 추천: '+cardName(hands[0][ch.idx])+(ch.color?' → '+COLOR_KO[ch.color]+' 지정':'');
    if(hands[0].length===2&&!unoCalledBy.has(0))t+='  ·  내기 전에 칼퇴!';
    flash(t,2600);
  }
  function endRound(winnerSeat){
    over=true;
    if(mode==='puzzle'){ draw(); status('칼퇴 성공!'); banner('🧩 정답! 한 턴에 다 냈어요'); puzzleEnd(true); return; }
    try{window.Feel&&Feel.end(mode==='local'?false:winnerSeat===0);}catch(e){}
    if(mode==='local'){
      const who=seatName(winnerSeat); draw(); status(who+' 칼퇴 성공!');
      emit({result:absSeat(winnerSeat)===0?'win':'lose'}); banner('🏆 '+who+' 승리! 먼저 칼퇴했어요 ('+myTurns+'턴)'); SX.win(); return;
    }
    if(mode==='mail'){
      const won=winnerSeat===0; draw(); status(won?'칼퇴 성공!':'친구가 먼저 칼퇴');
      if(!replaying){ emit({result:won?'win':'lose'}); mailSend(true,won); }
      banner(won?'🏆 칼퇴 성공! 친구보다 먼저 다 냈어요':'친구가 먼저 칼퇴… 오늘은 야근이에요'); won?SX.win():SX.lose(); return;
    }
    draw();status(winnerSeat===0?'칼퇴 성공!':seatName(winnerSeat)+' 먼저 칼퇴');
    emit({result:winnerSeat===0?'win':'lose'});
    if(mode==='arcade'){
      lastCleared=winnerSeat===0;
      if(lastCleared){
        if(stage>=stageCleared)stageCleared=Math.min(10,stage+1);
        const prev=stageBest[stage];if(prev===undefined||myTurns<prev)stageBest[stage]=myTurns;
        saveProgress();banner('스테이지 '+stage+' 클리어! ⭐ ('+myTurns+'턴)');SX.win();
      } else { banner('스테이지 '+stage+' 실패… '+iga(seatName(winnerSeat))+' 먼저 칼퇴했어요'); SX.lose(); }
      setTimeout(showStageEnd,900);
    } else if(winnerSeat===0){ banner('🏆 칼퇴 성공! 카드를 다 냈어요 ('+myTurns+'턴)'); SX.win(); }
    else { banner(iga(seatName(winnerSeat))+' 먼저 칼퇴… 오늘은 야근이에요'); SX.lose(); }
  }
  function callUno(){
    if(over||!hands.length)return;
    if(mode==='mail'&&!replaying&&(!mail||mail.pending))return;   // 친구에게 보낸 뒤에는 못 외친다
    const caught=[...cpuUncalled].filter(s=>hands[s]&&hands[s].length===1);
    if(caught.length){
      caught.forEach(s=>{giveCards(s,2);voids[s].clear();}); cpuUncalled.clear(); SX.capture();
      flash('야근! '+iga(caught.map(s=>seatName(s)).join('·'))+' 칼퇴를 안 외쳤어요 — 2장 더',2200); ev('caught',{seats:caught}); draw(); status(); return;
    }
    const n=hands[0].length;
    if(n===1||(n===2&&turn===0)){ if(unoCalledBy.has(0))return; rec(602); unoCalledBy.add(0); mustCallUno=false; flash('칼퇴! 외쳤어요'); shout(); SX.pop&&SX.pop(); try{navigator.vibrate&&navigator.vibrate([18,40,28]);}catch(e){} ev('called',{}); return; }
    flash('칼퇴는 한 장 남았을 때(또는 두 장에서 내기 직전) 외쳐요');
  }

  // ---------- setup / arcade ----------
  function openSetup(){
    try{window.Feel&&Feel.reset();}catch(e){}
    document.getElementById('unoSetup').classList.remove('hidden');
    document.getElementById('unoStageEnd').style.display='none';
    paintLadder();
    markPlayers(); markLevel();
  }
  // 승진 도전 사다리: 다른 네 게임(오목·장기·바둑·체스)과 같은 모드 화면 맨 위 칸
  function paintLadder(){
    const grid=document.getElementById('unoStageGrid');if(!grid)return;
    const pg=document.getElementById('unoProgress');if(pg)pg.textContent='· '+stageCleared+'단계 도전 중';
    grid.innerHTML='';
    for(let s=1;s<=10;s++){
      const cell=document.createElement('div'),cfg=CARD_STAGES[s];
      cell.className='scell'+(s<stageCleared||stageBest[s]!==undefined?' cleared':'');
      // 다른 게임과 같은 칸: 숫자는 <b>(잼 캐릭터로 바뀜), 아래 작게 기록 또는 난이도 · 원카드만의 인원 수
      const lvName=['','초급','중급','고급'][cfg.lv];
      cell.innerHTML='<b>'+s+'</b><small>'+(stageBest[s]!==undefined?stageBest[s]+'턴':lvName)+' · '+cfg.p+'인</small>';
      cell.onclick=()=>startStage(s);
      grid.appendChild(cell);
    }
  }
  // 바로 한 판: 인원·난이도·하우스룰을 고르고 시작 (모드 화면 목록의 한 줄에서 연다)
  function paintSaved(){ paintLadder(); }
  function quickLabel(){ return numPlayers+'인 · '+['','쉬움','보통','어려움'][level>10?2:level]; }
  function quickSheet(){
    if(!window.Meta||!Meta.sheet){ start(); return; }
    const src=document.getElementById('unoQuickBody'); if(!src){ start(); return; }
    const box=document.createElement('div'); box.className='uno-quick';
    // 처음 몇 판은 기본(2인·쉬움)으로: 「인원·난이도 고르기」가 열리기 전에는 설정 대신 안내만
    const open=!Meta.isOpen||Meta.isOpen('card:pvp');
    if(open) box.innerHTML=src.innerHTML;
    else box.innerHTML='<p class="uno-quick-lock">🔒 몇 판 더 하면 인원·난이도·하우스룰을 고를 수 있어요. 지금은 '+quickLabel()+'으로 시작해요.</p>';
    const go=document.createElement('button'); go.type='button'; go.className='btn uno-go'; go.textContent='이 설정으로 시작';
    go.onclick=()=>{ Meta.closeSheet(); setTimeout(()=>start(),80); };
    box.appendChild(go);
    Meta.sheet('🃏 원카드 한 판', box);
    markPlayers(); markLevel(); unoRuleBtns();
  }
  function markPlayers(){ document.querySelectorAll('.unosize').forEach(b=>{ const active=(+b.dataset.n===numPlayers); b.style.borderColor=active?'var(--gold)':''; b.style.color=active?'var(--gold)':''; }); }
  function setPlayers(n){ numPlayers=n; markPlayers(); }
  function markLevel(){ document.querySelectorAll('.unolv').forEach(b=>{ const active=(+b.dataset.lv===level); b.style.borderColor=active?'var(--gold)':''; b.style.color=active?'var(--gold)':''; }); }
  function setLevel(l){ level=l; markLevel(); }
  async function loadProgress(){ const p=await Store.get('uno_progress'); if(p){stageCleared=p.cleared||1;stageBest=p.best||{};} }
  function saveProgress(){ Store.set('uno_progress',{cleared:stageCleared,best:stageBest}); }
  function openStages(){ paintLadder(); }
  function startStage(s){if(window.StoryGate&&!window.StoryGate(s,()=>startStage(s)))return; stage=s; numPlayers=CARD_STAGES[s].p; start('arcade'); }
  function showStageEnd(){
    const el=document.getElementById('unoStageEnd');el.style.display='flex';el.innerHTML='';
    const mk=(txt,fn,cls)=>{const b=document.createElement('button');b.className='btn'+(cls?' '+cls:'');b.textContent=txt;b.onclick=fn;return b;};
    if(lastCleared&&stage<10)el.appendChild(mk('다음 스테이지 ▶',()=>{el.style.display='none';startStage(stage+1);}));
    el.appendChild(mk('다시 하기',()=>{el.style.display='none';startStage(stage);},'ghost'));
    el.appendChild(mk('스테이지 선택',()=>{el.style.display='none';openSetup();openStages();},'ghost'));
  }
  function start(m,lv){
    if(needThree(()=>start(m,lv)))return;
    mode=m||'quick'; gen++; viewBase=0; rng=Math.random; mail=null; puzzle=null; hideHandoff();
    if(mode==='cpu'&&lv>10){ level=lv; numPlayers=CARD_STAGES[Math.min(10,lv-10)].p; }
    else if(mode==='cpu'&&lv){ level=lv; }
    if(mode==='quick'){ mode='cpu'; if(level>10)level=2; }
    document.getElementById('unoSetup').classList.add('hidden');
    document.getElementById('unoStageEnd').style.display='none';
    closeColorPicker(); hideBanner();
    deal();
    if(!inited)setupScene();
    draw();status();
    try{window.Feel&&Feel.start(mode, window.Characters?Characters.strength():0);}catch(e){}
  }
  function restart(){ if(!hands.length||!mode){ openSetup(); return; } if(mode==='mail'||mode==='puzzle')return; if(mode==='local'){ startLocal(numPlayers); return; } if(mode==='arcade')startStage(stage); else start('cpu',level); }
  function beginTable(){
    gen++; hideHandoff(); closeColorPicker(); hideBanner();
    document.getElementById('unoSetup').classList.add('hidden');
    document.getElementById('unoStageEnd').style.display='none';
  }

  // ---------- 규칙 배우기: 규칙 안내 + 하우스룰 (다른 게임의 규칙 줄과 같은 자리) ----------
  function rulesSheet(){
    const tour=()=>{ if(typeof UnoTutorial!=='undefined')UnoTutorial.open(); else if(window.RulesTour)RulesTour.open('uno'); };
    const src=document.getElementById('unoQuickBody');
    if(!window.Meta||!Meta.sheet||!src){ tour(); return; }
    const box=document.createElement('div'); box.className='uno-quick';
    const go=document.createElement('button'); go.type='button'; go.className='btn uno-go'; go.textContent='📖 규칙 배우기';
    go.onclick=()=>{ Meta.closeSheet(); setTimeout(tour,80); };
    box.appendChild(go);
    const open=!Meta.isOpen||Meta.isOpen('card:pvp');
    const rules=src.content?src.content.querySelector('.unorules'):src.querySelector('.unorules');
    const h=document.createElement('p'); h.className='uno-quick-h'; h.textContent='하우스룰'; box.appendChild(h);
    if(open&&rules){ box.appendChild(rules.cloneNode(true)); const n=document.createElement('p'); n.className='uno-quick-lock'; n.textContent='하우스룰은 CPU 대국·승진 도전·같이 하기에 적용돼요. 친구 대국과 오늘의 칼퇴는 기본 규칙이에요.'; box.appendChild(n); }
    else { const n=document.createElement('p'); n.className='uno-quick-lock'; n.textContent='🔒 몇 판 더 하면 하우스룰(받아치기·7 교환·0 돌리기)을 고를 수 있어요.'; box.appendChild(n); }
    Meta.sheet('🃏 원카드 규칙', box);
    unoRuleBtns();
  }

  // ---------- 같이 하기: 한 화면에서 2~4명이 휴대폰을 넘겨 가며 ----------
  function localSheet(){
    if(!window.Meta||!Meta.sheet){ startLocal(2); return; }
    const box=document.createElement('div'); box.className='uno-quick';
    box.innerHTML='<p class="uno-quick-lock">한 휴대폰으로 같이 해요. 차례가 끝나면 다음 사람에게 넘겨 주세요.</p><div class="diffrow"><button type="button" class="btn" data-n="2">2인</button><button type="button" class="btn" data-n="3">3인</button><button type="button" class="btn" data-n="4">4인</button></div>';
    box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ Meta.closeSheet(); setTimeout(()=>api.startLocal(+b.dataset.n),80); });   // api 쪽을 불러야 화면 표시(uix)가 모드를 안다
    Meta.sheet('🃏 같이 하기', box);
  }
  function startLocal(n){
    if(needThree(()=>startLocal(n)))return;
    mode='local'; numPlayers=n||2; seatNames=null; viewBase=0; rng=Math.random; mail=null; puzzle=null;
    beginTable(); deal(); if(!inited)setupScene(); draw(); status();
    try{window.Feel&&Feel.start('local',0);}catch(e){}
    flash('P1부터 시작해요 · 차례가 끝나면 휴대폰을 넘겨 주세요',2400);
  }
  // 한 장 남기고 [칼퇴!]를 안 외친 채 차례가 끝나면 야근 (사람끼리는 자동으로 잡는다)
  function uncalledPenalty(){
    const miss=hands[0].length===1&&!unoCalledBy.has(0); mustCallUno=false;
    if(!miss)return false;
    giveCards(0,2); voids[0].clear(); SX.check();
    flash('야근! '+(mode==='local'?iga(seatName(0))+' ':'')+'칼퇴를 안 외쳤어요 — 2장 더',2000); return true;
  }
  function toNextHuman(){
    const g=gen, wait=hands[0].length===1&&!unoCalledBy.has(0)?1500:700;
    setTimeout(()=>{ if(g!==gen||over)return; const pen=uncalledPenalty(); draw(); status();
      setTimeout(()=>{ if(g===gen&&!over)showHandoff(); },pen?1300:0); },wait);
  }
  function showHandoff(){
    let el=document.getElementById('unoHandoff');
    if(!el){ el=document.createElement('div'); el.id='unoHandoff'; el.className='uno-handoff'; document.body.appendChild(el); }
    const who='P'+(absSeat(turn)+1);
    el.innerHTML='<div class="uno-ho-card"><div class="uno-ho-ic" aria-hidden="true">🃏</div><b>'+who+' 차례예요</b><p>휴대폰을 '+who+'에게 넘겨 주세요. 다른 사람 카드는 보지 않기!</p><button type="button" class="btn uno-go">'+who+' 카드 보기</button></div>';
    el.classList.add('show');
    el.querySelector('button').onclick=()=>{ el.classList.remove('show'); rotate(turn); snaps=[]; takeSnap(); hintIdx=-1; draw(); status(); };
  }
  function hideHandoff(){ const el=document.getElementById('unoHandoff'); if(el)el.classList.remove('show'); }

  // ---------- 친구 대국: 한 턴씩 링크로 주고받기 (social.js) ----------
  // 판 번호로 덱을 똑같이 섞고, 한 턴에 한 일을 2글자(36진수) 코드로 이어 붙여 보낸다.
  //   카드 내기 = 카드 번호×5 + 지정 부서(0 없음, 1~4) · 600 = [카드 뽑기/넘기기/받기] · 602 = [칼퇴!]
  let mail=null;
  const enc2=c=>c.toString(36).padStart(2,'0');
  function rec(code){ if(mode==='mail'&&mail&&!replaying)mail.cur.push(code); }
  function applyCode(c){
    if(c===600){ humanDraw(); return; }
    if(c===602){ callUno(); return; }
    const id=Math.floor(c/5),col=c%5,idx=hands[0].findIndex(x=>x.id===id); if(idx<0)return;
    playCard(0,idx,col?COLORS[col-1]:null);
  }
  function startMail(moves,color,hook,id){
    if(needThree(()=>startMail(moves,color,hook,id)))return;
    mode='mail'; numPlayers=2; seatNames=null; viewBase=0; puzzle=null;
    rng=seedRng('uno:'+(id||'x'));
    mail={color,hook,cur:[],moves:[],locked:false,pending:false,start:null};
    beginTable();
    quiet=true; replaying=true;
    try{
      deal();
      for(const tok of moves||[]){
        if(over)break;
        rotate(turn);                                   // 이 턴을 둔 사람을 0번 자리로
        for(let i=0;i+1<tok.length;i+=2)applyCode(parseInt(tok.substr(i,2),36));
        if(!over)uncalledPenalty();
        mail.moves.push(tok);
      }
    }finally{ quiet=false; replaying=false; }
    rotate((color===1?0:1)-viewBase);                   // 내 자리를 화면 아래로
    mail.cur=[]; mail.locked=over||turn!==0;
    drewThisTurn=false; drawnCard=null; hintIdx=-1; snaps=[]; takeSnap(); mail.start=snaps[0];
    if(!inited)setupScene(); draw(); status();
    if(over){ const won=hands[0].length===0; banner(won?'🏆 칼퇴 성공! 친구보다 먼저 다 냈어요':'친구가 먼저 칼퇴… 오늘은 야근이에요'); }
    else if(turn===0&&moves&&moves.length)flash('내 차례예요 · 다 내고 나면 친구에게 보내요',2000);
  }
  function mailTurnEnd(){
    const g=gen, wait=hands[0].length===1&&!unoCalledBy.has(0)?1500:450;
    mail.locked=true;
    setTimeout(()=>{ if(g!==gen||over)return; uncalledPenalty(); mailSend(false); draw(); status(); },wait);
  }
  function mailSend(isOver,won){
    mail.moves.push(mail.cur.map(enc2).join('')); mail.cur=[]; mail.pending=!isOver; mail.locked=true;
    try{ mail.hook&&mail.hook({moves:mail.moves.slice(),over:!!isOver,won}); }catch(e){}
  }
  // 보내기 전이면 이번 턴을 처음부터 다시 (친구에게 간 턴은 못 무른다)
  function mailUndo(){
    if(!mail||over||!mail.start)return;
    const wasPending=mail.pending;
    if(!wasPending&&turn!==0&&!mail.cur.length){ flash('친구 차례예요'); return; }
    if(wasPending){ mail.moves.pop(); mail.pending=false; }
    restore(mail.start); mail.cur=[]; mail.locked=false; snaps=[mail.start];
    if(wasPending){ try{ mail.hook&&mail.hook({moves:mail.moves.slice(),over:false,undo:true}); }catch(e){} }
    flash('↩ 이번 턴 처음으로 되돌렸어요');
  }

  // ---------- 오늘의 칼퇴 (daily-puzzle.js): 이번 턴에 손패를 모두 내기 ----------
  // 상대는 한 장 남아서, 내 차례가 넘어가면 진다. 반차·반려·추가 업무·야근 폭탄을 내면 차례가 다시 나에게 온다.
  let puzzle=null;
  function startPuzzle(pz,cb){
    if(needThree(()=>startPuzzle(pz,cb)))return;
    mode='puzzle'; numPlayers=2; seatNames=null; viewBase=0; rng=Math.random; mail=null;
    puzzle={pz,cb,done:false};
    beginTable();
    const deck=buildDeck(), byId=id=>deck[id], used=new Set(pz.hand.concat([pz.opp,pz.top]));
    hands=[pz.hand.map(byId),[byId(pz.opp)]];
    drawPile=shuffle(deck.filter(c=>!used.has(c.id))); discardPile=[byId(pz.top)]; activeColor=pz.color;
    resetFlags();
    if(!inited)setupScene(); draw(); status();
    flash('🧩 이번 턴에 '+pz.hand.length+'장을 모두 내면 칼퇴!',2200);
  }
  function puzzleEnd(ok){
    if(!puzzle||puzzle.done)return; puzzle.done=true; over=true; draw();
    if(!ok){ status('차례가 넘어갔어요'); banner('친구 차례로 넘어갔어요 — 상대가 먼저 칼퇴해요'); }
    const cb=puzzle.cb; setTimeout(()=>{ try{cb&&cb({solved:ok});}catch(e){} },ok?700:1100);
  }
  // 이번 턴에 모두 내는 순서 (깊이 우선). 숫자·부서 이동은 마지막 한 장만 될 수 있다.
  function solveTurn(hand,top,color){
    const keep=c=>c.type==='skip'||c.type==='reverse'||c.type==='draw2'||c.type==='wild4';
    const legal=(c,h,tp,col)=>{ if(!canPlay(c,tp,col))return false; if(c.type==='wild4'&&h.some(x=>x!==c&&x.color===col))return false; return true; };
    const go=(h,tp,col)=>{
      for(let i=0;i<h.length;i++){ const c=h[i]; if(!legal(c,h,tp,col))continue;
        const rest=h.filter((_,k)=>k!==i);
        if(!rest.length)return [{c,col:c.color==='wild'?col:null}];
        if(!keep(c))continue;
        const cols=c.color==='wild'?COLORS:[c.color];
        for(const nc of cols){ const r=go(rest,c,nc); if(r)return [{c,col:c.color==='wild'?nc:null}].concat(r); }
      }
      return null;
    };
    return go(hand,top,color);
  }
  function puzzleFirst(){
    if(mode!=='puzzle'||!hands.length)return -1;
    const sol=solveTurn(hands[0],discardPile[discardPile.length-1],activeColor);
    return sol?hands[0].indexOf(sol[0].c):-1;
  }

  const api = {
    ensure, openSetup, setPlayers, setLevel, openStages, quickSheet, quickLabel, startStage, start, restart, drawCard:()=>humanDraw(), callUno, hint, undo,
    rulesSheet, localSheet, startLocal, startMail, startPuzzle, puzzleFirst, markHint:k=>{ if(k>=0&&hands[0]&&k<hands[0].length){hintIdx=k;draw();} },
    onEnd:f=>{endHook=f;}, onEvent:f=>{evHook=f;},
    rules:()=>Object.assign({},RULES), setRules:o=>{Object.assign(RULES,o);try{const k=Object.assign({},RULES);delete k.bomb;localStorage.setItem('uno_rules',JSON.stringify(k));}catch(e){}}, setSeatNames:n=>{seatNames=n;Object.keys(plateCache).forEach(k=>delete plateCache[k]);draw();status();},
    state:()=>({mode,level,stage,over,turn,plies:myTurns,players:numPlayers,cards:hands.map(h=>h.length),seats:seatList,mail:mail&&{color:mail.color,locked:mail.locked}}),
    zoom:_zoom, toggle2D,
    resetView(){ resetView(); const b=document.getElementById('uno2dBtn'); if(b)b.textContent='2D 보기'; },
    toggle2DBtn(){ const on=toggle2D(); const b=document.getElementById('uno2dBtn'); if(b)b.textContent=on?'3D 보기':'2D 보기'; },
    is2D(){return view2D;}, canRotate(){return !view2D;},
    setActive(v){ v?activate():deactivate(); },
    /* 점검용: 더미를 비우고 버린 카드도 맨 위 한 장만 남겨 '카드 소진' 끝내기를 시험해요 */
    _dryDeck:()=>{ drawPile=[]; discardPile=discardPile.slice(-1); },
    _tick, _frameState, _dragRotate, _pickAt, _zoom, _onRestore:()=>{_invalidate(2);draw();},
    get scene(){return scene;}, get camera(){return camera;}
  };
  return api;
})();
function unoRuleBtns(){document.querySelectorAll('.unorule').forEach(b=>{const on=!!Uno.rules()[b.dataset.r];b.classList.toggle('on',on);b.querySelector('i').textContent=on?'ON':'OFF';});}
function unoRule(b){const k=b.dataset.r,r=Uno.rules();Uno.setRules({[k]:!r[k]});unoRuleBtns();}
document.addEventListener('DOMContentLoaded',unoRuleBtns);setTimeout(unoRuleBtns,0);
function unoToggleSnd(){const on=SFX.toggle();const b=document.getElementById('unoSndBtn');if(b)b.textContent=on?'🔊':'🔇';}

/* ================= 원카드 튜토리얼 ================= */
const UnoTutorial=(function(){
  const HEX={red:'#e0604f',yellow:'#d49a1c',green:'#1f9e8a',blue:'#34519c'};
  const IC={red:'📈',yellow:'🤝',green:'💻',blue:'📋'};
  function card(color,label){
    if(color==='wild')return '<div class="unocard-demo oc wild"><em class="chips"><i></i><i></i><i></i><i></i></em><span>'+label+'</span></div>';
    return '<div class="unocard-demo oc" style="--c:'+HEX[color]+'"><em>'+IC[color]+'</em><span>'+label+'</span></div>';
  }
  const steps=[
    { title:'원카드란?',
      visual: card('red','7')+card('yellow','7')+card('blue','2'),
      body:'손에 든 업무 카드를 <b>먼저 다 내면</b> 칼퇴하는 게임이에요. 카드 색은 4개 부서예요: 📈 영업팀 · 🤝 인사팀 · 💻 개발팀 · 📋 기획팀.' },
    { title:'카드 내는 규칙',
      visual: card('red','7')+' → '+card('red','3')+' <span style="opacity:.5">또는</span> '+card('blue','7'),
      body:'바닥 카드와 <b>부서가 같거나</b> <b>숫자가 같으면</b> 낼 수 있어요. 영업팀 7 위에는 영업팀 3도, 기획팀 7도 낼 수 있어요.' },
    { title:'낼 카드가 없다면?',
      visual: card('green','5')+' <span style="font-size:22px">➜</span> 🗂️',
      body:'낼 카드가 없으면 더미에서 한 장 뽑아요. <b>뽑은 카드</b>를 낼 수 있으면 바로 내거나 [넘기기], 못 내면 차례가 넘어가요.' },
    { title:'🏖️ 반차 · ↩️ 반려',
      visual: card('blue','🏖️')+card('yellow','↩️'),
      body:'<b>🏖️ 반차</b>: 다음 사람이 한 번 쉬어요.<br><b>↩️ 반려</b>: 도는 순서가 거꾸로 바뀌어요. (2명일 땐 반차와 같아요)' },
    { title:'📎 추가 업무 +2',
      visual: card('green','+2'),
      body:'다음 사람이 카드를 <b>2장 받고</b> 차례도 넘겨요.' },
    { title:'🔀 부서 이동 · 🌙 야근 폭탄 +4',
      visual: card('wild','🔀')+card('wild','+4'),
      body:'<b>🔀 부서 이동</b>: 언제든 낼 수 있고, 다음 부서를 내가 정해요.<br><b>🌙 야근 폭탄</b>: 부서를 정하고 다음 사람이 <b>카드 4장</b>을 받아요. 단, 지금 부서 카드가 손에 없을 때만 낼 수 있어요.' },
    { title:'"칼퇴!" 외치기',
      visual: '<div style="font-size:28px;font-weight:900;color:#ffd76a">칼퇴!</div>',
      body:'<b>카드가 딱 한 장</b> 남으면 [칼퇴!]를 누르세요. 안 누르고 들키면 <b>야근!</b> 카드 2장을 더 받아요. 상대가 깜빡하면 내가 눌러서 야근시킬 수 있어요.' },
    { title:'잼꼬마부터 잼사장까지',
      visual: '<div style="font-size:34px">🧒 → 👑</div>',
      body:'<b>카드를 먼저 다 내면</b> 칼퇴예요. <b>승진 도전</b>에서 잼꼬마부터 잼사장까지 차례로 이겨 보세요. 막히면 💡 힌트를 눌러요.' },
  ];
  let idx=0, openedFromSetup=false;
  function render(){
    const s=steps[idx];
    document.getElementById('unoTutProgress').textContent=(idx+1)+' / '+steps.length;
    document.getElementById('unoTutTitle').textContent=s.title;
    document.getElementById('unoTutVisual').innerHTML=s.visual;
    document.getElementById('unoTutBody').innerHTML=s.body;
    document.getElementById('unoTutPrev').style.visibility = idx===0 ? 'hidden' : 'visible';
    document.getElementById('unoTutNext').textContent = idx===steps.length-1 ? '완료' : '다음 →';
  }
  function open(){
    idx=0;
    const setupEl=document.getElementById('unoSetup');
    openedFromSetup = !setupEl.classList.contains('hidden');
    setupEl.classList.add('hidden');
    document.getElementById('unoTutorial').classList.add('show');
    render();
  }
  function close(){
    document.getElementById('unoTutorial').classList.remove('show');
    if(openedFromSetup) document.getElementById('unoSetup').classList.remove('hidden');
  }
  function next(){ if(idx>=steps.length-1){ close(); return; } idx++; render(); }
  function prev(){ if(idx>0){ idx--; render(); } }
  return { open, close, next, prev };
})();
