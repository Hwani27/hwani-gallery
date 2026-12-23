/* ================= JANGGI (Korean Chess) ================= */
const Janggi=(function(){
  const COLS=9,ROWS=10;
  const inB=(r,c)=>r>=0&&r<ROWS&&c>=0&&c<COLS;
  const inPalace=(r,c,side)=>c>=3&&c<=5&&(side==='top'?(r>=0&&r<=2):(r>=7&&r<=9));
  const PAL_TOP=[[0,3],[0,5],[2,3],[2,5],[1,4]];
  const PAL_BOT=[[7,3],[7,5],[9,3],[9,5],[8,4]];
  function palDiag(r,c,rr,cc){const has=(pts,a,b)=>pts.some(([x,y])=>x===a&&y===b);
    for(const pts of[PAL_TOP,PAL_BOT])if(has(pts,r,c)&&has(pts,rr,cc)&&Math.abs(r-rr)===1&&Math.abs(c-cc)===1)return true;return false;}
  // Sides: 'r' = 초(楚) — you, bottom, moves first, blue-green pieces with 卒
  //        'b' = 한(漢) — top, red pieces with 兵   (traditional colours: 초 청색, 한 홍색)
  const NAME={K:{r:'楚',b:'漢'},A:'士',E:'象',H:'馬',R:'車',C:'包',P:{r:'卒',b:'兵'}};
  const HAN={K:'궁',A:'사',E:'상',H:'마',R:'차',C:'포',P:'졸'};
  const VAL={K:10000,R:130,C:70,H:50,E:30,A:30,P:20};

  let board,turn,mode,level,history,over,ready=false,sel=null,legal=[],lastMove=null,hintMove=null;
  let stage=0, stageCleared=1, stageBest={}, lastCleared=false;
  let mlog=[];               // moves as [r,c,rr,cc], parallel to history
  let mail=null, puzzle=null, review=null, badMove=null, replaying=false;
  const vsCPU=()=>mode==='cpu'||mode==='arcade'||mode==='puzzle';
  function stageLevel(s){return s<=3?1:s<=7?2:3;}
  let canvas,ctx,cw,ch,pad,cellW,cellH;

  // ---- 상차림: 첫 수를 두기 전에 상·마 자리를 고른다. 판을 보는 쪽에서 왼쪽부터 읽는 이름 ----
  const LAYS=['상마마상','마상상마','상마상마','마상마상'];
  let lay=[0,0];                                    // [초, 한] — 친구 대국·문제는 늘 0
  let layMine=0;try{layMine=Math.max(0,Math.min(3,localStorage.getItem('janggi_lay')|0));}catch(e){}
  function backRow(k){const w=[...LAYS[k]||LAYS[0]].map(x=>x==='상'?'E':'H');return ['R',w[0],w[1],'A',null,'A',w[2],w[3],'R'];}
  function layOpen(){return !!board&&!over&&!review&&!mlog.length&&(mode==='cpu'||mode==='arcade'||mode==='pvp');}
  function setLay(side,k){if(!layOpen())return;lay[side]=k;
    if(side===0){layMine=k;try{localStorage.setItem('janggi_lay',k);}catch(e){}}
    board=fresh();sel=null;legal=[];hintMove=null;try{SFX.move();}catch(e){}draw();}
  function askLay(side){if(!layOpen()||!window.Meta||!Meta.modal)return;
    const order=[lay[side],...[0,1,2,3].filter(k=>k!==lay[side])];
    Meta.modal({icon:'🐴',kicker:side?'한':'초',title:'상차림을 골라 주세요',sub:'왼쪽부터 상과 마를 놓는 순서예요. 첫 수를 둔 뒤에는 바꿀 수 없어요.',
      actions:order.map(k=>({label:LAYS[k],fn:()=>setLay(side,k)}))});}
  function paintLay(){
    let el=document.getElementById('janggiLay');const on=layOpen()&&document.getElementById('janggiSetup').classList.contains('hidden');
    if(!on){if(el)el.hidden=true;return;}
    if(!el){el=document.createElement('div');el.id='janggiLay';(document.querySelector('#janggi .g2d')||document.getElementById('janggi')).appendChild(el);}
    el.hidden=false;const sides=mode==='pvp'?[0,1]:[0],key=sides.map(s=>s+':'+lay[s]).join();
    if(el.dataset.k===key)return;el.dataset.k=key;el.innerHTML='';
    for(const s of sides){const b=document.createElement('button');b.type='button';
      b.innerHTML='<small></small><b></b>';b.firstChild.textContent=mode==='pvp'?(s?'한 상차림':'초 상차림'):'상차림';b.lastChild.textContent=LAYS[lay[s]];
      b.onclick=()=>askLay(s);el.appendChild(b);}
  }

  function fresh(){
    const b=Array.from({length:ROWS},()=>Array(COLS).fill(null));
    let back=backRow(lay[1]);
    for(let c=0;c<COLS;c++)if(back[c])b[0][c]={t:back[c],c:'b'};
    back=backRow(lay[0]);
    b[1][4]={t:'K',c:'b'};b[2][1]={t:'C',c:'b'};b[2][7]={t:'C',c:'b'};
    [0,2,4,6,8].forEach(c=>b[3][c]={t:'P',c:'b'});
    for(let c=0;c<COLS;c++)if(back[c])b[9][c]={t:back[c],c:'r'};
    b[8][4]={t:'K',c:'r'};b[7][1]={t:'C',c:'r'};b[7][7]={t:'C',c:'r'};
    [0,2,4,6,8].forEach(c=>b[6][c]={t:'P',c:'r'});
    return b;
  }
  const clone=b=>b.map(row=>row.map(x=>x?{t:x.t,c:x.c}:null));

  function moves(b,r,c){
    const p=b[r][c];if(!p)return[];const out=[],me=p.c,opp=me==='r'?'b':'r';
    const side=me==='b'?'top':'bottom';
    const land=(rr,cc)=>inB(rr,cc)&&(!b[rr][cc]||b[rr][cc].c===opp);
    const add=(rr,cc)=>{if(land(rr,cc))out.push([rr,cc]);};
    if(p.t==='K'||p.t==='A'){
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(inPalace(rr,cc,side)&&land(rr,cc))out.push([rr,cc]);});
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(inPalace(rr,cc,side)&&palDiag(r,c,rr,cc)&&land(rr,cc))out.push([rr,cc]);});
    } else if(p.t==='P'){
      const fwd=me==='b'?1:-1;add(r+fwd,c);
      add(r,c-1);add(r,c+1);   // 장기의 졸·병은 처음부터 옆으로 갈 수 있다(샹치처럼 강을 건널 필요가 없다)
      [[fwd,-1],[fwd,1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(palDiag(r,c,rr,cc)&&land(rr,cc))out.push([rr,cc]);});
    } else if(p.t==='R'){
      for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){let rr=r+dr,cc=c+dc;while(inB(rr,cc)){if(!b[rr][cc])out.push([rr,cc]);else{if(b[rr][cc].c===opp)out.push([rr,cc]);break;}rr+=dr;cc+=dc;}}
      for(const pts of[PAL_TOP,PAL_BOT]){if(pts.some(([x,y])=>x===r&&y===c)){
        [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([dr,dc])=>{let rr=r+dr,cc=c+dc;
          while(pts.some(([x,y])=>x===rr&&y===cc)){if(!b[rr][cc])out.push([rr,cc]);else{if(b[rr][cc].c===opp)out.push([rr,cc]);break;}rr+=dr;cc+=dc;}});}}
    } else if(p.t==='H'){
      // 馬: one step straight (must be empty), then one diagonal step outward → (±2,±1)/(±1,±2)
      const legs=[[-1,0,-2,-1],[-1,0,-2,1],[1,0,2,-1],[1,0,2,1],[0,-1,-1,-2],[0,-1,1,-2],[0,1,-1,2],[0,1,1,2]];
      for(const[br,bc,dr,dc]of legs)if(inB(r+br,c+bc)&&!b[r+br][c+bc])add(r+dr,c+dc);
    } else if(p.t==='E'){
      // 象: one step straight, then two diagonal steps outward (both must be empty) → (±3,±2)/(±2,±3)
      const legs=[[-1,0,-3,-2,-1,-1],[-1,0,-3,2,-1,1],[1,0,3,-2,1,-1],[1,0,3,2,1,1],[0,-1,-2,-3,-1,-1],[0,-1,2,-3,1,-1],[0,1,-2,3,-1,1],[0,1,2,3,1,1]];
      for(const[s1r,s1c,dr,dc,m1r,m1c]of legs){if(!inB(r+s1r,c+s1c)||b[r+s1r][c+s1c])continue;if(!inB(r+s1r+m1r,c+s1c+m1c)||b[r+s1r+m1r][c+s1c+m1c])continue;add(r+dr,c+dc);}
    } else if(p.t==='C'){
      for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){let rr=r+dr,cc=c+dc,screen=false;
        while(inB(rr,cc)){if(!screen){if(b[rr][cc]){if(b[rr][cc].t==='C')break;screen=true;}}
          else{if(!b[rr][cc])out.push([rr,cc]);else{if(b[rr][cc].c===opp&&b[rr][cc].t!=='C')out.push([rr,cc]);break;}}rr+=dr;cc+=dc;}}
      for(const pts of[PAL_TOP,PAL_BOT]){const corners=[pts[0],pts[1],pts[2],pts[3]];
        if(corners.some(([x,y])=>x===r&&y===c)){const mid=pts[4];
          if(b[mid[0]][mid[1]]&&b[mid[0]][mid[1]].t!=='C'){const opp2=corners.find(([x,y])=>x===2*mid[0]-r&&y===2*mid[1]-c);
            if(opp2){const[rr,cc]=opp2;if(!b[rr][cc]||(b[rr][cc].c===opp&&b[rr][cc].t!=='C'))out.push([rr,cc]);}}}}
    }
    return out;
  }
  function findGen(b,col){for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=b[r][c];if(p&&p.t==='K'&&p.c===col)return[r,c];}return null;}
  function gensFace(b){const g1=findGen(b,'r'),g2=findGen(b,'b');if(!g1||!g2||g1[1]!==g2[1])return false;
    const c=g1[1],lo=Math.min(g1[0],g2[0]),hi=Math.max(g1[0],g2[0]);for(let r=lo+1;r<hi;r++)if(b[r][c])return false;return true;}
  function attacked(b,r,c,by){for(let i=0;i<ROWS;i++)for(let j=0;j<COLS;j++){const p=b[i][j];if(p&&p.c===by&&moves(b,i,j).some(([mr,mc])=>mr===r&&mc===c))return true;}return false;}
  function inCheck(b,col){const g=findGen(b,col);if(!g)return true;return attacked(b,g[0],g[1],col==='r'?'b':'r');}
  function legalMoves(b,r,c){const p=b[r][c];if(!p)return[];
    return moves(b,r,c).filter(([rr,cc])=>{const nb=clone(b);nb[rr][cc]=nb[r][c];nb[r][c]=null;return !inCheck(nb,p.c)&&!gensFace(nb);});}
  function allMoves(b,col){const res=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=b[r][c];if(p&&p.c===col)legalMoves(b,r,c).forEach(m=>res.push([r,c,m[0],m[1]]));}return res;}

  // AI: minimax with alpha-beta (shallow)
  function evalB(b,me){let s=0;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=b[r][c];if(p)s+=(p.c===me?1:-1)*VAL[p.t];}return s;}
  function apply(b,m){const nb=clone(b);nb[m[2]][m[3]]=nb[m[0]][m[1]];nb[m[0]][m[1]]=null;return nb;}
  let nodes=0;const CAP=40000;
  function search(b,depth,alpha,beta,meColor,maxing){
    if(nodes++>CAP)return evalB(b,meColor);
    if(depth===0)return evalB(b,meColor);
    const col=maxing?meColor:(meColor==='r'?'b':'r');
    const mv=allMoves(b,col);
    if(!mv.length)return maxing?-99999:99999;
    if(maxing){let best=-Infinity;for(const m of mv){best=Math.max(best,search(apply(b,m),depth-1,alpha,beta,meColor,false));alpha=Math.max(alpha,best);if(beta<=alpha)break;}return best;}
    else{let best=Infinity;for(const m of mv){best=Math.min(best,search(apply(b,m),depth-1,alpha,beta,meColor,true));beta=Math.min(beta,best);if(beta<=alpha)break;}return best;}
  }
  function aiMove(b,me,lv){
    const mv=allMoves(b,me);if(!mv.length)return null;
    const depth=lv===1?1:lv===2?2:3;const blunder=lv===1?80:lv===2?25:0;
    mv.sort(()=>Math.random()-0.5);nodes=0;let best=mv[0],bestV=-Infinity;
    for(const m of mv){let v=search(apply(b,m),depth-1,-Infinity,Infinity,me,false);if(blunder)v+=Math.random()*blunder;if(v>bestV){bestV=v;best=m;}}
    return best;
  }

  let g3d=null;
  function ensure(){if(ready)return;loadProgress().then(paintSaved);openSetup();ready=true;}
  async function loadProgress(){
    const p=await Store.get('janggi_progress');
    if(p){stageCleared=p.cleared||1;stageBest=p.best||{};}
  }
  function saveProgress(){ Store.set('janggi_progress',{cleared:stageCleared,best:stageBest}); }
  let canvasP=null;   // three.min.js 지연 로딩 중인 약속
  function setupCanvas(){
    // 3D 엔진(589KB)은 보드를 처음 열 때만 받아 온다. 도착하면 여기로 다시 들어와 그린다.
    if(!(window.threeReady?threeReady():window.THREE)){
      if(!canvasP) canvasP=window.loadThree().then(()=>{canvasP=null;if(!g3d)setupCanvas();},
        ()=>{canvasP=null;banner('3D 엔진을 불러오지 못했어요. 잠시 뒤 다시 시작해 주세요.');setTimeout(()=>{if(!over)hideBanner();},2400);});
      return;
    }
    g3d=makeBoard3D({
      mountId:'janggiMount', cols:COLS, rows:ROWS, squareStyle:'grid', wood:{base:'#b37a3a',dark:'rgba(112,60,20,1)',light:'rgba(214,160,92,1)'},inkColor:'#2e1d0e', boardColor:0xd9b877,
      onRestore:()=>draw(),
      decorate:(grp,toXZ,T)=>{ // palace diagonals as strips
        const lineMat=new T.MeshStandardMaterial({color:0x2e1d0e,roughness:.4});
        const strip=(a,b)=>{const A=toXZ(a[0],a[1]),B=toXZ(b[0],b[1]);
          const dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz);
          const m=new T.Mesh(new T.BoxGeometry(len,0.006,0.04),lineMat);
          m.position.set((A.x+B.x)/2,0.063,(A.z+B.z)/2);m.rotation.y=-Math.atan2(dz,dx);grp.add(m);};
        const mk=(r0)=>{strip([r0,3],[r0+2,5]);strip([r0,5],[r0+2,3]);};
        mk(0);mk(7);
      },
      onPick:(r,c)=>{ if(over||!board||review)return; if(vsCPU()&&turn==='b')return;
        if(mode==='mail'&&(turn!==mail.color||mail.locked)){banner(mail.locked?'친구에게 수를 보내 주세요':'친구 차례예요');setTimeout(()=>{if(!over)hideBanner();},1400);return;}
        click(r,c); }
    });
    g3d.init();g3d.setActive(true);   // 캔버스는 activate()에서 mount에 붙는다 (지연 생성이라 화면 진입 때는 g3d가 없었다)
    draw();
  }
  // cache character textures
  const texCache={};
  function pieceTexture(ch,col){
    const key=ch+col;if(texCache[key])return texCache[key];
    const S=192;const cv=document.createElement('canvas');cv.width=cv.height=S;const cx=cv.getContext('2d');
    const red = col==='b';   // 한 is red
    // wood-like disc face with radial shading
    const g=cx.createRadialGradient(S*0.4,S*0.36,10,S/2,S/2,S*0.5);
    if(red){g.addColorStop(0,'#e6c9a0');g.addColorStop(1,'#c89b6a');}
    else   {g.addColorStop(0,'#e6c9a0');g.addColorStop(1,'#c89b6a');}
    cx.fillStyle=g;cx.beginPath();cx.arc(S/2,S/2,S*0.47,0,7);cx.fill();
    // engraved double ring
    cx.strokeStyle=red?'#8f2418':'#12474e';cx.lineWidth=6;cx.beginPath();cx.arc(S/2,S/2,S*0.44,0,7);cx.stroke();
    cx.lineWidth=2.5;cx.beginPath();cx.arc(S/2,S/2,S*0.38,0,7);cx.stroke();
    // carved character (colored, with light emboss)
    cx.font='bold '+Math.floor(S*0.56)+'px KaltoeHanja,"Malgun Gothic",serif';cx.textAlign='center';cx.textBaseline='middle';
    cx.fillStyle='rgba(255,255,255,.5)';cx.fillText(ch,S/2+1.5,S/2+3.5); // highlight
    cx.fillStyle=red?'#a3271b':'#15525a';cx.fillText(ch,S/2,S/2+1);
    const t=new g3d.THREE.CanvasTexture(cv);texCache[key]=t;return t;
  }
  // octagonal lacquered wood pieces with an engraved, ink-filled character (cached per type)
  const _jg={};let _jWood=null,_jgLv=null;
  const jCb=()=>!!(window.A11y&&A11y.cb&&A11y.cb());
  // 말 글씨 글꼴 (2026-12-23): 기기마다 한자 모양과 굵기가 달라지지 않게 장기 글자 10자만 담은 글꼴(3KB)을 함께 싣는다.
  let _hj=0;try{if(document.fonts&&document.fonts.load)document.fonts.load('900 64px KaltoeHanja','漢楚車包馬象士兵卒').then(l=>{if(!l||!l.length)return;_hj=1;for(const k in texCache)delete texCache[k];if(g3d)draw();}).catch(()=>{});}catch(e){}
  const jLv=()=>_gqLv()+(jCb()?'+cb':'')+(_hj?'+hj':'');
  try{window.addEventListener('a11y-change',e=>{if(e.detail&&e.detail.key==='cb')draw();});}catch(e){}
  function jFace(ch,col,S){
    // 색약 친화가 켜져 있으면 색 말고 무늬로도 편을 가른다: 한(漢)은 굵은 두 줄 테두리, 초(楚)는 점선 테두리와 네 귀 점
    const cb=jCb(), red=col==='b', ink=cb?(red?'#5a0f0a':'#0b63a8'):red?'#a8231a':'#12566a';
    const rim=g=>{
      if(!cb){g.lineWidth=S*0.03;oct(g,S*0.44);g.stroke();return;}
      if(red){g.lineWidth=S*0.05;oct(g,S*0.43);g.stroke();g.lineWidth=S*0.018;oct(g,S*0.375);g.stroke();return;}
      g.lineWidth=S*0.035;g.setLineDash([S*0.055,S*0.045]);oct(g,S*0.44);g.stroke();g.setLineDash([]);
      g.fillStyle=g.strokeStyle;for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2;g.beginPath();g.arc(S/2+Math.cos(a)*S*0.36,S/2+Math.sin(a)*S*0.36,S*0.032,0,7);g.fill();}
    };
    const oct=(g,r)=>{g.beginPath();for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const X=S/2+Math.cos(a)*r,Y=S/2+Math.sin(a)*r;k?g.lineTo(X,Y):g.moveTo(X,Y);}g.closePath();};
    const font='900 '+Math.floor(S*0.56)+'px KaltoeHanja,"Malgun Gothic","Noto Serif CJK KR","Noto Sans CJK KR",serif';
    const map=_cvTex(S,S,g=>{
      const gr=g.createRadialGradient(S*.42,S*.38,S*.05,S/2,S/2,S*.6);gr.addColorStop(0,'#e6c896');gr.addColorStop(1,'#c49a5e');g.fillStyle=gr;g.fillRect(0,0,S,S);
      for(let i=0;i<70;i++){g.strokeStyle='rgba(140,90,40,'+_rnd(.04,.14)+')';g.lineWidth=_rnd(.5,2);const y=Math.random()*S;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(S*.3,y+_rnd(-6,6),S*.7,y+_rnd(-6,6),S,y+_rnd(-4,4));g.stroke();}
      g.strokeStyle=ink;rim(g);
      g.textAlign='center';g.textBaseline='middle';g.font=font;
      g.fillStyle='rgba(60,30,10,.55)';g.fillText(ch,S/2-2,S/2-1);      // engraved wall (shadow side)
      g.fillStyle='rgba(255,240,210,.6)';g.fillText(ch,S/2+2.5,S/2+4);  // lit wall
      g.fillStyle=ink;g.fillText(ch,S/2,S/2+1.5);
    });
    const bump=_cvTex(S,S,g=>{g.fillStyle='#fff';g.fillRect(0,0,S,S);g.filter='blur(1.5px)';
      g.strokeStyle='#202020';rim(g);
      g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle='#000';g.fillText(ch,S/2,S/2+1.5);},false);
    return {map,bump};
  }
  function jPiece(T,p){
    const key=p.t+p.c;
    if(_jgLv!==jLv()){for(const k in _jg)delete _jg[k];_jgLv=jLv();}   // 화질을 바꾸면 재질을 다시 만든다
    if(!_jg[key]){
      const big=p.t==='K', small=p.t==='A'||p.t==='P';
      const rad=big?0.5:small?0.38:0.44, bev=0.04, dep=0.13;
      const sh=new T.Shape();
      for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const X=Math.cos(a)*(rad-bev),Y=Math.sin(a)*(rad-bev);k?sh.lineTo(X,Y):sh.moveTo(X,Y);}
      const geo=new T.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3});
      geo.rotateX(-Math.PI/2);geo.translate(0,bev,0);
      if(!_jWood){_jWood=_woodMaps(256,'#d8b27a','rgba(150,96,44,1)','rgba(246,222,176,1)',{lines:90,wavy:3});}
      const team=jCb()?(p.c==='b'?0x4a1712:0x5cb8e6):p.c==='b'?0xb84a32:0x2a6d7d;
      const cap=_pbrMat(T,{color:0xffffff,map:_jWood.map,roughness:.4,clearcoat:.8,clearcoatRoughness:.2,envMapIntensity:.8});
      const grain=window.MatTex&&!MatTex.flat()?MatTex.wood():null;
      const side=_pbrMat(T,{color:_lin(team),map:grain?grain.map:null,bumpMap:grain?grain.bump:null,bumpScale:0.02,roughness:.34,clearcoat:.85,clearcoatRoughness:.18,envMapIntensity:.9});
      const ch2 = p.t==='K'?NAME.K[p.c] : p.t==='P'?NAME.P[p.c] : NAME[p.t];
      const ft=jFace(ch2,p.c,_texSize(256));
      const face=_pbrMat(T,{map:ft.map,bumpMap:ft.bump,bumpScale:0.025,roughness:.42,clearcoat:.75,clearcoatRoughness:.18,envMapIntensity:.8});
      const fgeo=new T.CircleGeometry(rad-bev+0.004,8,Math.PI/8);fgeo.rotateX(-Math.PI/2);fgeo.translate(0,dep+2*bev+0.0015,0);
      [cap,side,face].forEach(m=>{m.userData._lin=1;_keep.add(m);});[geo,fgeo,ft.map,ft.bump,_jWood.map].forEach(o=>_keep.add(o));
      _jg[key]={geo,fgeo,mats:[cap,side],face};
    }
    const d=_jg[key];const grp=new T.Group();
    const body=new T.Mesh(d.geo,d.mats);body.castShadow=true;body.receiveShadow=true;grp.add(body);
    const f=new T.Mesh(d.fgeo,d.face);f.receiveShadow=true;grp.add(f);
    return grp;
  }
  function pieceTexture(ch,col){return jFace(ch,col,192).map;}
  function draw(){
    paintLay();
    if(!g3d||!g3d.ready()||!board)return;
    const T=g3d.THREE;
    g3d.clearPieces();g3d.clearMarks();
    g3d.beginPieces();let _o=0;
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=board[r][c];if(!p)continue;
      const {x,z}=g3d.toXZ(r,c);
      const grp=jPiece(T,p);
      const lifted=sel&&sel[0]===r&&sel[1]===c;
      grp.position.set(x,g3d.TOPY+(lifted?0.18:0),z);
      if(lifted)grp.rotation.z=0.06;
      const isDest=lastMove&&lastMove[2]===r&&lastMove[3]===c;
      g3d.addPiece(p.t+p.c+'@'+r+','+c,grp,{order:_o++,from:isDest?g3d.toXZ(lastMove[0],lastMove[1]):null,
        color:p.c==='b'?0xc0553a:0x2f7a8a,ghost:()=>jPiece(T,p),ao:p.t==='K'?1.04:0.94});
    }
    g3d.endPieces();
    // last-move squares + arrow + emphasis ring
    if(lastMove){markSquare(lastMove[0],lastMove[1],acol('last',0x3a86ff));markSquare(lastMove[2],lastMove[3],acol('last',0x3a86ff));if(g3d.emphasis){const {x,z}=g3d.toXZ(lastMove[2],lastMove[3]);g3d.emphasis(x,z,acol('last',0x3a86ff));}arrow3d(lastMove,acol('last',0x3a86ff));}
    // hint
    if(hintMove){markSquare(hintMove[0],hintMove[1],acol('hint',0x2fd94a));arrow3d(hintMove,acol('hint',0x2fd94a));}
    if(badMove){markSquare(badMove[0],badMove[1],acol('bad',0xe23b3b));arrow3d(badMove,acol('bad',0xe23b3b));}
    // selection + legal dots
    if(sel){markSquare(sel[0],sel[1],0xe6c15c);
      const T2=g3d.THREE;
      legal.forEach(([r,c])=>{const {x,z}=g3d.toXZ(r,c);
        const occ=board[r][c];
        g3d.glowRing(x,z,occ?0xff6a3a:0x5fe07a,occ?{size:1.35,a:.95}:{disc:true,size:.46,a:.85,k:1.4,pulse:false});});}
  }
  function markSquare(r,c,color){
    const T=g3d.THREE;const {x,z}=g3d.toXZ(r,c);
    g3d.glowRing(x,z,color,{size:1.4});
  }
  function arrow3d(m,color){
    const T=g3d.THREE;const a=g3d.toXZ(m[0],m[1]),b=g3d.toXZ(m[2],m[3]);
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<0.1)return;
    const grp=new T.Group();
    const shaftLen=Math.max(0.05,len-0.4);
    const shaft=new T.Mesh(new T.BoxGeometry(shaftLen,0.05,0.1),new T.MeshBasicMaterial({color,transparent:true,opacity:.9}));
    shaft.position.x=shaftLen/2;grp.add(shaft);
    const head=new T.Mesh(new T.ConeGeometry(0.16,0.36,4),new T.MeshBasicMaterial({color,transparent:true,opacity:.9}));
    head.rotation.z=-Math.PI/2;head.position.x=shaftLen+0.18;grp.add(head);
    grp.position.set(a.x,0.42,a.z);grp.rotation.y=-Math.atan2(dz,dx);grp.children.forEach(ch=>{ch.material.opacity=.6;ch.scale.set(1,.5,.7);});
    grp.userData.pulse=true;grp.userData.base=0.9;
    grp.children.forEach(ch=>{ch.userData.pulse=true;ch.userData.base=0.9;});
    g3d.markGroup.add(grp);
  }
  function startPulse(){/* shared loop */}
  function click(r,c){
    const p=board[r][c];
    if(sel){const mv=legal.find(m=>m[0]===r&&m[1]===c);
      if(mv){doMove(sel[0],sel[1],r,c);return;}}
    if(p&&p.c===turn){sel=[r,c];legal=legalMoves(board,r,c);hintMove=null;SFX.select();draw();}
    else{sel=null;legal=[];draw();}
  }
  // CPU strength: depth cap, randomness (piece values ×10: 卒=200) and thinking time
  function aiConfig(){
    if(mode==='puzzle')return {maxDepth:64,noise:0,ms:900};
    if(mode==='arcade'||level>10){const t=Math.max(1,Math.min(10,level>10?level-10:stage||1));
      const T=[null,[1,400,250],[1,250,250],[2,150,300],[2,80,300],[3,40,400],[3,0,400],[4,0,700],[5,0,1000],[64,0,1400],[64,0,2000]][t];
      return {maxDepth:T[0],noise:T[1],ms:T[2]};}
    return [null,{maxDepth:1,noise:300,ms:300},{maxDepth:3,noise:0,ms:600},{maxDepth:64,noise:0,ms:1500}][level];
  }
  const ENC={K:1,A:2,E:3,H:4,R:5,C:6,P:7};
  async function engineMove(col,cfg){
    const bref=board,n0=history.length,flat=[];
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=board[r][c];flat.push(p?ENC[p.t]|(p.c==='b'?8:0):0);}
    const res=await JanggiAI.run('move',Object.assign({board:flat,side:col==='r'?0:8},cfg));
    if(board!==bref||history.length!==n0||over)return null;
    if(!res||res.error||res.move<0)return null;
    const f=res.move&127,t=res.move>>7,m=[(f/9)|0,f%9,(t/9)|0,t%9];
    if(!legalMoves(board,m[0],m[1]).some(x=>x[0]===m[2]&&x[1]===m[3]))return null;   // safety net
    return m;
  }
  async function cpuTurn(){
    if(over||!board||turn!=='b')return;
    const n0=history.length,bref=board;
    let m=await engineMove('b',aiConfig());
    if(over||board!==bref||history.length!==n0||turn!=='b')return;
    if(!m){const mv=allMoves(board,'b');if(!mv.length)return;m=mv[0];}
    doMove(m[0],m[1],m[2],m[3]);
  }
  async function hint(){
    if(over||!board)return;
    if(vsCPU()&&turn==='b')return;
    if(mode==='puzzle'){banner('문제에서는 힌트를 쓸 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1400);return;}
    const n0=history.length;banner('💡 수를 읽는 중…');
    const m=await engineMove(turn,{maxDepth:64,noise:0,ms:1000});
    if(over||history.length!==n0){hideBanner();return;}
    if(m){hintMove=m;draw();startPulse();(SFX.chime||SFX.select)();
      const p=board[m[0]][m[1]];banner('💡 추천: '+HAN[p.t]+' 이동');
      setTimeout(()=>{if(!over)hideBanner();},2000);}
  }
  function onlyRoyals(b,col){ // true if col has no attacking pieces (only K + advisors)
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=b[r][c];if(p&&p.c===col&&p.t!=='K'&&p.t!=='A')return false;}
    return true;
  }
  function materialDraw(b){ return onlyRoyals(b,'r')&&onlyRoyals(b,'b'); }
  // ---- 대국 저장·이어하기 ----
  function resumeState(){
    if(!mode||!board||over||review||mode==='puzzle'||mode==='mail')return null;
    if(!mlog.length)return null;
    return {g:'janggi',mode,level,stage,lay:lay.slice(),moves:mlog.map(m=>m.slice())};
  }
  function resume(s){
    if(!s||s.g!=='janggi'||!Array.isArray(s.moves))return false;
    start(s.mode,s.level);stage=s.stage||0;
    lay=Array.isArray(s.lay)?[s.lay[0]&3,s.lay[1]&3]:[0,0];board=fresh();   // 예전 저장에는 상차림이 없다
    replaying=true;
    try{for(const m of s.moves){if(over)break;if(isPass(m))continue;if(!legalMoves(board,m[0],m[1]).some(x=>x[0]===m[2]&&x[1]===m[3]))break;doMove(m[0],m[1],m[2],m[3]);}}
    finally{replaying=false;}
    draw();status();
    if(!over&&vsCPU()&&turn==='b')setTimeout(cpuTurn,400);
    try{window.Resume&&Resume.touch();}catch(e){}
    return true;
  }
  // ---- 기권(항복) ----
  function resign(){
    if(!board||over)return;
    if(mode==='puzzle'){banner('문제 풀이 중에는 기권할 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1500);return;}
    if(mode==='mail'){banner('친구 대국에서는 기권할 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1500);return;}
    const who=window.Meta&&Meta.NAME?Meta.NAME:'장기';
    if(!window.Meta||!Meta.modal){doResign();return;}
    Meta.modal({icon:'🏳️',kicker:who,title:'기권할까요?',sub:'지금 항복하면 이 판은 패배로 기록되고 대국 기록에 반영돼요.',
      actions:[{label:'계속 두기',fn:()=>{}},{label:'기권하기',fn:doResign}]});
  }
  function doResign(){
    if(over)return;
    over=true;review=null;sel=null;legal=[];hintMove=null;
    document.getElementById('janggiStageEnd').style.display='none';
    banner('기권 — 항복했어요');
    try{SFX.lose();}catch(e){}
    try{window.Feel&&Feel.end(false);}catch(e){}
    emit({result:mode==='pvp'?'pvp':'lose',resign:true});
    if(mode==='arcade'){lastCleared=false;setTimeout(showStageEnd,700);}
    try{window.Resume&&Resume.clear();}catch(e){}
    document.getElementById('janggiStatus').textContent='기권 — 항복';
    draw();
  }
  // ---- 무승부 판정: 빅장(양쪽 왕만 남음) + 동일 국면 3회 반복 ----
  function posKeyOf(b){return ENCB(b).join('.');}
  function repetitionCount(){
    if(!board)return 0;
    const key=posKeyOf(board);let n=1;
    for(let i=0;i<history.length;i++){
      if((i%2)!==(history.length%2))continue;          // 같은 쪽이 둘 차례인 국면끼리만 비교
      if(posKeyOf(history[i])===key)n++;
    }
    return n;
  }
  function drawGame(msg){
    over=true;banner(msg);
    if(mode==='puzzle'){endPuzzle(false);return;}
    if(!replaying){emit({result:'draw'});SFX.draw();}
    if(mode==='mail'&&!replaying){try{mail.hook&&mail.hook({moves:exportMoves(),over:true,won:null});}catch(e){}}
    if(mode==='arcade')setTimeout(showStageEnd,700);
    try{window.Resume&&Resume.clear();}catch(e){}
  }
  // 한 수 쉼: 장군이 아닌데 둘 곳이 없으면 지는 게 아니라 차례만 넘긴다. 기보에는 궁이 제자리에 있는 수로 남아 순서가 어긋나지 않는다
  const isPass=m=>m[0]===m[2]&&m[1]===m[3];
  function passTurn(){
    const k=findGen(board,turn);history.push(clone(board));mlog.push([k[0],k[1],k[0],k[1]]);
    const who=turn==='r'?'초는':'한은';turn=turn==='r'?'b':'r';
    if(!allMoves(board,turn).length){drawGame('둘 다 둘 곳이 없어요 — 무승부');return;}
    if(repetitionCount()>=3){drawGame('동일 국면 3회 반복 — 무승부');return;}
    if(replaying)return;
    status();draw();banner(who+' 둘 곳이 없어 한 수 쉬어요');setTimeout(()=>{if(!over)hideBanner();},2200);
    try{window.Resume&&Resume.touch();}catch(e){}
    if(vsCPU()&&turn==='b')setTimeout(cpuTurn,900);
  }
  function doMove(r,c,rr,cc){
    history.push(clone(board));mlog.push([r,c,rr,cc]);
    const wasCapture=!!board[rr][cc];
    board[rr][cc]=board[r][c];board[r][c]=null;
    lastMove=[r,c,rr,cc];sel=null;legal=[];hintMove=null;
    if(!replaying){if(wasCapture)SFX.capture();else SFX.move();}
    turn=turn==='r'?'b':'r';if(!replaying){draw();startPulse();}
    // check end
    const mv=allMoves(board,turn);
    if(!mv.length){
      if(inCheck(board,turn)){over=true;endGame(turn);return;}
      if(!(mode==='puzzle'&&turn==='b'&&redMoves()>=puzzle.limit)){passTurn();return;}
    }
    if(repetitionCount()>=3){drawGame('동일 국면 3회 반복 — 무승부');return;}
    if(materialDraw(board)){drawGame('빅장 — 무승부');return;}
    if(mode==='puzzle'&&turn==='b'&&redMoves()>=puzzle.limit){over=true;status('문제 종료');endPuzzle(false,'limit');return;}
    if(mode==='mail'&&!replaying){mail.locked=true;status();try{mail.hook&&mail.hook({moves:exportMoves(),over:false});}catch(e){}return;}
    if(replaying)return;
    if(inCheck(board,turn)){status('장군!');SFX.check();}else status();
    // Phase 3: 착수·잡기 파동 + 연속 콤보 + 장군/위협 리액션
    try{
      const movedCol=turn==='r'?'b':'r';
      if(g3d){const {x,z}=g3d.toXZ(rr,cc);if(g3d.zing)g3d.zing(x,z,movedCol==='r'?0xffe2a0:0xbfe0ff,wasCapture?1.05:0.82);}
      if(window.Feel){
        const checked=inCheck(board,turn);
        Feel.update({plies:history.length,crisis:vsCPU()&&turn==='r'&&checked});
        if(wasCapture){ if(movedCol==='r'&&vsCPU())Feel.combo('capture'); else if(movedCol==='b'&&vsCPU())Feel.threat('위협!'); }
        if(checked){
          if(turn==='r'&&vsCPU()){Feel.threat('위협!');window.Characters&&Characters.react&&Characters.react('clutch');}
          else if(turn==='b'&&vsCPU()){Feel.threat('승부처!');Feel.combo('good');window.Characters&&Characters.react&&Characters.react('shock');}
        }
      }
    }catch(e){}
    try{window.Resume&&Resume.touch();}catch(e){}
    if(!over&&vsCPU()&&turn==='b'){if(quickSkipTake())return;setTimeout(cpuTurn,mode==='puzzle'?450:300);}
  }
  let endHook=null; const emit=(info)=>{try{endHook&&endHook(Object.assign({mode,level,stage,plies:history?history.length:0},info));}catch(e){console.error(e);}};
  function redMoves(){return Math.ceil(mlog.length/2);}   // 초 ('r') moves first
  function endPuzzle(solved,why){
    const n=redMoves();
    if(solved){banner('외통! '+n+'수 만에 잡았어요 🎉');SFX.win();}
    else{banner(why==='limit'?puzzle.limit+'수 안에 외통을 만들지 못했어요':'아쉬워요… 다시 도전!');SFX.lose();}
    const cb=puzzle&&puzzle.onEnd; if(cb)setTimeout(()=>cb({solved,moves:n}),solved?900:700);
  }
  function endGame(loser){
    if(mode==='puzzle'){status('문제 종료');endPuzzle(loser==='b');return;}
    if(mode==='mail'){const won=loser!==mail.color;
      if(!replaying){emit({result:won?'win':'lose'});try{mail.hook&&mail.hook({moves:exportMoves(),over:true,won});}catch(e){}}
      banner((loser==='r'?'한':'초')+' 승리! 🏆');if(!replaying){won?SFX.win():SFX.lose();}try{window.Feel&&Feel.end(won);}catch(e){}return;}
    emit({result:mode==='pvp'?'pvp':(loser==='b'?'win':'lose')});
    // loser = side with no moves. 'r' = 초 (you), 'b' = 한 (CPU)
    const humanWon = (loser==='b'); // 한 can't move → you (초) won
    try{window.Feel&&Feel.end(mode==='pvp'?false:humanWon);}catch(e){}
    if(mode==='arcade'){
      lastCleared=humanWon;
      if(humanWon){
        if(stage>=stageCleared)stageCleared=Math.min(10,stage+1);
        const plies=history.length;if(stageBest[stage]===undefined||plies<stageBest[stage])stageBest[stage]=plies;saveProgress();
        banner('스테이지 '+stage+' 클리어! ⭐');SFX.win();
      } else {banner('스테이지 '+stage+' 실패… 다시 도전! ✊');SFX.lose();}
      setTimeout(showStageEnd,700);
    } else {
      banner((loser==='r'?'한(빨강)':'초(파랑)')+' 승리! 🏆');
      if(mode==='cpu'){ humanWon?SFX.win():SFX.lose(); } else { SFX.win(); }
    }
  }
  function status(msg){
    if(msg){document.getElementById('janggiStatus').textContent=msg;return;}
    let t;
    if(mode==='mail')t = over?'대국 종료':turn===mail.color?(mail.locked?'친구에게 수를 보내 주세요':'내 차례 ('+(mail.color==='r'?'초':'한')+')'):'친구 차례 — 수를 기다리는 중';
    else if(mode==='puzzle')t = over?'문제 종료':turn==='r'?'당신(초) 차례 · '+(puzzle.limit-redMoves())+'수 남음':'CPU가 막는 중…';
    else if(mode==='arcade')t = turn==='r'?'스테이지 '+stage+' · 당신(초)':'CPU 생각 중…';
    else t = (mode==='cpu')?(turn==='r'?'당신(초) 차례':'CPU 생각 중…'):(turn==='r'?'초 차례':'한 차례');
    document.getElementById('janggiStatus').textContent=t;
  }
  function banner(t){const b=document.getElementById('janggiWin');b.textContent=t;b.style.display='block';}
  function hideBanner(){document.getElementById('janggiWin').style.display='none';}
  // ---- 칼퇴 찬스 '결재 반려' (부장님 출장 중!) — CPU의 한 턴을 그냥 넘긴다 ----
  let quickSkipArm=false;
  function quickPassBanner(){
    banner('👔 부장님 출장 중! 이번 턴은 그냥 넘어갑니다');
    try{(SFX.chime||SFX.select)();}catch(e){}
    setTimeout(()=>{if(!over)hideBanner();},1800);
  }
  function quickSkipTake(){                       // 수를 둔 직후 CPU 차례가 됐을 때 한 번만
    if(!quickSkipArm||replaying)return false;
    quickSkipArm=false;turn='r';sel=null;legal=[];draw();status();quickPassBanner();return true;
  }
  function quickPass(){                          // 찬스 버튼에서 부른다
    if(over||!board||!vsCPU()||mode==='puzzle'||mode==='mail')return false;
    if(turn==='b'){turn='r';sel=null;legal=[];draw();status();quickPassBanner();return true;}
    quickSkipArm=true;return true;
  }
  function openSetup(){try{window.Feel&&Feel.reset();}catch(e){}document.getElementById('janggiSetup').classList.remove('hidden');document.getElementById('janggiDiff').classList.add('hidden');document.getElementById('janggiStageEnd').style.display='none';openStages();paintLay();}
  function chooseCPU(){document.getElementById('janggiDiff').classList.remove('hidden');}
  function openStages(){
    document.getElementById('janggiDiff').classList.add('hidden');
    document.getElementById('janggiStages').classList.remove('hidden');
    document.getElementById('janggiProgress').textContent='· '+stageCleared+'단계 도전 중';
    const grid=document.getElementById('janggiStageGrid');grid.innerHTML='';
    for(let s=1;s<=10;s++){
      const cell2=document.createElement('div');
      cell2.className='scell'+(s<stageCleared||stageBest[s]!==undefined?' cleared':'');
      const lv=stageLevel(s);const lvName=lv===1?'초급':lv===2?'중급':'고급';
      const rec=stageBest[s]!==undefined?(Math.ceil(stageBest[s]/2)+'수'):lvName;
      cell2.innerHTML=s+'<small>'+rec+'</small>';
      cell2.onclick=()=>startStage(s);
      grid.appendChild(cell2);
    }
  }
  function paintSaved(){if(!document.getElementById('janggiSetup').classList.contains('hidden')&&document.getElementById('janggiDiff').classList.contains('hidden'))openStages();}
  function startStage(s){if(window.StoryGate&&!window.StoryGate(s,()=>startStage(s)))return;stage=s;start('arcade',stageLevel(s));}
  function showStageEnd(){
    const el=document.getElementById('janggiStageEnd');el.innerHTML='';
    if(lastCleared && stage<10){const nx=document.createElement('button');nx.textContent='다음 스테이지 ▶';nx.onclick=()=>{el.style.display='none';startStage(stage+1);};el.appendChild(nx);}
    const rp=document.createElement('button');rp.className='ghost';rp.textContent='다시 하기';rp.onclick=()=>{el.style.display='none';startStage(stage);};el.appendChild(rp);
    const mn=document.createElement('button');mn.className='ghost';mn.textContent='스테이지 선택';mn.onclick=()=>{el.style.display='none';openSetup();openStages();};el.appendChild(mn);
    el.style.display='flex';
  }
  function start(m,lv){if(!g3d)setupCanvas();mode=m;level=lv||2;lay=m==='puzzle'||m==='mail'?[0,0]:[layMine,m==='pvp'?0:(Math.random()*4)|0];board=fresh();turn='r';history=[];mlog=[];badMove=null;review=null;if(m!=='puzzle')puzzle=null;if(m!=='mail')mail=null;over=false;sel=null;legal=[];lastMove=null;hintMove=null;hideBanner();
    document.getElementById('janggiSetup').classList.add('hidden');document.getElementById('janggiStageEnd').style.display='none';draw();status();
    try{window.Feel&&Feel.start(m, window.Characters?Characters.strength():0);}catch(e){}
    if(m==='cpu'||m==='arcade')try{window.Characters&&Characters.onPlay&&Characters.onPlay();}catch(e){}
    try{window.Resume&&Resume.touch();}catch(e){}}
  function restart(){if(!mode){openSetup();return;} if(mode==='mail')return; if(mode==='puzzle'){startPuzzle(puzzle.code,puzzle.limit,puzzle.onEnd);return;} if(mode==='arcade')startStage(stage); else start(mode,level);}
  function undo(){if(review)return;document.getElementById('janggiStageEnd').style.display='none';if(!history||!history.length)return;
    if(mode==='mail'){if(!mail.locked||over)return;board=history.pop();while(isPass(mlog.pop())&&history.length)board=history.pop();turn=mail.color;mail.locked=false;sel=null;legal=[];
      lastMove=mlog.length?mlog[mlog.length-1].slice():null;try{mail.hook&&mail.hook({moves:exportMoves(),over:false,undo:true});}catch(e){}draw();status();return;}
    over=false;hideBanner();hintMove=null;
    const cpu=vsCPU();let idx,ps;
    do{idx=history.length-1;board=history.pop();ps=isPass(mlog.pop());}while((cpu&&idx%2===1||ps)&&history.length);
    turn = vsCPU()?'r':(idx%2===0?'r':'b');sel=null;legal=[];
    lastMove=null;draw();status();try{window.Resume&&Resume.touch();}catch(e){}}
  const encM=m=>(m[0]*9+m[1])*90+m[2]*9+m[3], decM=v=>{const f=(v/90)|0,t=v%90;return [(f/9)|0,f%9,(t/9)|0,t%9];};
  function exportMoves(){return mlog.map(encM);}
  function startMail(moves,myColor,hook){
    mail={color:myColor,locked:false,hook};start('mail',2);replaying=true;
    try{for(const v of moves){if(over)break;const m=decM(v);if(isPass(m))continue;if(!legalMoves(board,m[0],m[1]).some(x=>x[0]===m[2]&&x[1]===m[3]))break;doMove(m[0],m[1],m[2],m[3]);}}
    finally{replaying=false;}
    mail.locked=!over&&turn!==myColor;draw();status();
  }
  const DEC='0KAEHRCP';
  function fromCode(code){ // 90 hex digits: piece | 8 for 한(b)
    const b=Array.from({length:ROWS},()=>Array(COLS).fill(null));
    for(let i=0;i<90;i++){const v=parseInt(code[i],16);if(!v)continue;b[(i/9)|0][i%9]={t:DEC[v&7],c:v&8?'b':'r'};}
    return b;
  }
  function startPuzzle(code,limit,onEnd){
    puzzle={code,limit,onEnd};start('puzzle',3);board=fromCode(code);turn='r';draw();status();
    banner('초(아래)로 '+limit+'수 안에 외통을 만드세요');setTimeout(()=>{if(!over&&!mlog.length)hideBanner();},2400);
  }
  const ENCB=b=>{const flat=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=b[r][c];flat.push(p?ENC[p.t]|(p.c==='b'?8:0):0);}return flat;};
  const toW=m=>(m[0]*9+m[1])|((m[2]*9+m[3])<<7);
  function reviewData(){
    const me=mode==='mail'?mail.color:'r';
    return {game:'janggi',me,mode,moves:mlog.map((m,i)=>{const side=i%2===0?'r':'b';return {board:ENCB(history[i]),side:side==='r'?0:8,played:toW(m),mine:side===me};})};
  }
  function showReview(i,best,played,withLast){
    if(!review)review={board,lastMove};
    const h=history[i];if(!h)return;board=clone(h);sel=null;legal=[];lastMove=withLast&&i>0&&Array.isArray(mlog[i-1])?mlog[i-1].slice():null;
    const dec=w=>w<0?null:[((w&127)/9)|0,(w&127)%9,((w>>7)/9)|0,(w>>7)%9];
    hintMove=dec(best);badMove=dec(played);draw();
  }
  function endReview(){if(!review)return;board=review.board;lastMove=review.lastMove;hintMove=null;badMove=null;review=null;draw();}
  function markHint(w){if(w===-2){hintMove=null;draw();return;}if(w<0)return;hintMove=[((w&127)/9)|0,(w&127)%9,((w>>7)/9)|0,(w>>7)%9];draw();}
  return {markHint,flip:(v)=>{if(g3d&&g3d.setFlip)g3d.setFlip(!!v);},startStage,startMail,startPuzzle,exportMoves,reviewData,showReview,endReview,resumeState,resume,resign,quickPass,startCpu:(lv)=>start('cpu',lv),
    pick:(r,c)=>{if(over||!board||review)return;if(vsCPU()&&turn==='b')return;if(mode==='mail'&&(turn!==mail.color||mail.locked))return;click(r,c);},
    board:()=>board&&ENCB(board),
    onEnd:(f)=>{endHook=f;},state:()=>({mode,level,stage,over,turn,plies:history?history.length:0,mail:mail&&{color:mail.color,locked:mail.locked}}),ensure,openSetup,chooseCPU,openStages,hint,start,restart,undo,zoom:(d)=>g3d&&g3d.zoom(d*1.2),resetView:()=>{if(g3d){g3d.resetView();const b=document.getElementById("janggi2dBtn");if(b)b.textContent="2D 보기";}},toggle2D:()=>{if(!g3d)return;const on=g3d.toggle2D();const b=document.getElementById("janggi2dBtn");if(b)b.textContent=on?"3D 보기":"2D 보기";},setActive:(v)=>g3d&&g3d.setActive(v)};
})();
