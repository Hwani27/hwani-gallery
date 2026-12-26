/* ================= REVERSI (리버시) =================
   8×8 3D 보드 · 흑/백 오목 돌 재활용 · 도미노처럼 순차 회전하는 3D 플립 애니메이션 · 착수 바운스·파동
   AI 1~10단계(초보 탐욕/랜덤 → 가중치 표 → 미니맥스/알파베타 + 모빌리티·안정돌) · 승진 도전 · 2인 대전 · 친구 대국 · AI 복기 */
const Othello=(function(){
  const N=8, DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const CORNERS=[[0,0],[0,7],[7,0],[7,7]];
  const FILES='ABCDEFGH';
  // 셈 위치 가중치 (가장자리·모서리 우대) — 2D 폴백과 힌트 표시용
  const W_POS=[
    [120,-20,20,5,5,20,-20,120],
    [-20,-40,-5,-5,-5,-5,-40,-20],
    [20,-5,15,3,3,15,-5,20],
    [5,-5,3,3,3,3,-5,5],
    [5,-5,3,3,3,3,-5,5],
    [20,-5,15,3,3,15,-5,20],
    [-20,-40,-5,-5,-5,-5,-40,-20],
    [120,-20,20,5,5,20,-20,120]
  ];
  let board,turn,mode,level,history,over,ready=false;
  let animating=false, pendingFinalize=null;
  let stage=0, stageCleared=1, stageBest={}, lastCleared=false;
  let puzzle=null, replaying=false;            // 오늘의 문제 {flat,left,onEnd} · 저장 대국 재생 중 여부
  let endHook=null;
  const emit=(info)=>{try{endHook&&endHook(Object.assign({mode,level,stage,plies:history.length},info));}catch(e){console.error(e);}};
  const isCPU=()=>mode==='cpu'||mode==='arcade'||mode==='puzzle';
  const isCorner=(r,c)=>(r===0||r===N-1)&&(c===0||c===N-1);
  const cellName=(r,c)=>FILES[c]+(N-r);

  /* ---------------- rules ---------------- */
  const inB=(r,c)=>r>=0&&r<N&&c>=0&&c<N;
  function empty(){return Array.from({length:N},()=>Array(N).fill(0));}
  function initBoard(){const b=empty();b[3][3]=2;b[3][4]=1;b[4][3]=1;b[4][4]=2;return b;}
  // 착수 (r,c)로 뒤집히는 돌 목록 [{r,c,dr,dc}] (없으면 빈 배열 = 둘 수 없음)
  function flipsAt(b,r,c,p){
    if(!inB(r,c)||b[r][c])return [];
    const opp=3-p,out=[];
    for(const [dr,dc] of DIRS){
      const line=[];let rr=r+dr,cc=c+dc;
      while(inB(rr,cc)&&b[rr][cc]===opp){line.push([rr,cc]);rr+=dr;cc+=dc;}
      if(line.length&&inB(rr,cc)&&b[rr][cc]===p)for(const x of line)out.push({r:x[0],c:x[1],dr,dc});
    }
    return out;
  }
  function hasMove(b,p){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(flipsAt(b,r,c,p).length)return true;return false;}
  function counts(b){let k=0,w=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(b[r][c]===1)k++;else if(b[r][c]===2)w++;}return {black:k,white:w};}

  /* ---------------- progress / ladder ---------------- */
  async function loadProgress(){const p=await Store.get('othello_progress');if(p){stageCleared=p.cleared||1;stageBest=p.best||{};}paintLadder();}
  function saveProgress(){Store.set('othello_progress',{cleared:stageCleared,best:stageBest});}
  function paintLadder(){
    const grid=document.getElementById('othelloStageGrid');if(!grid)return;
    const box=document.getElementById('othelloStages');if(box)box.classList.remove('hidden');
    const pr=document.getElementById('othelloProgress');if(pr)pr.textContent='· '+stageCleared+'단계 도전 중';
    grid.innerHTML='';
    for(let s=1;s<=10;s++){
      const cell2=document.createElement('div');cell2.className='scell'+(s<stageCleared||stageBest[s]!==undefined?' cleared':'');
      const lvName=s<=3?'초급':s<=7?'중급':'고급';
      const rec=stageBest[s]!==undefined?(stageBest[s]+'수'):lvName;
      cell2.innerHTML=s+'<small>'+rec+'</small>';
      cell2.onclick=()=>startStage(s);
      grid.appendChild(cell2);
    }
  }
  function openSetup(){
    try{window.Feel&&Feel.reset();}catch(e){}
    try{
      if(window.Meta){
        if(Meta.data&&Meta.renderHub)Meta.renderHub();
        else if(Meta.init)Meta.init(Othello).then(()=>Meta.renderHub&&Meta.renderHub());
      }
    }catch(e){}   // 오피스 배경·승진 도전 카드가 처음 한 번은 여기서 그려진다
    if(g3d){g3d.clearMarks&&g3d.clearMarks();}
    cancelAnims(true);
    document.getElementById('othelloSetup').classList.remove('hidden');
    document.getElementById('othelloDiff').classList.add('hidden');
    document.getElementById('othelloStageEnd').style.display='none';
    hideBanner();
    clearTimeout(cpuTimer);cpuTimer=0;
    paintLadder();
  }
  function chooseCPU(){document.getElementById('othelloDiff').classList.remove('hidden');}
  function openStages(){document.getElementById('othelloDiff').classList.add('hidden');paintLadder();}
  function startStage(s){if(window.StoryGate&&!window.StoryGate(s,()=>startStage(s)))return;stage=s;start('arcade',2);}
  function showStageEnd(){
    const el=document.getElementById('othelloStageEnd');el.innerHTML='';
    if(lastCleared&&stage<10){const nx=document.createElement('button');nx.textContent='다음 스테이지 ▶';nx.onclick=()=>{el.style.display='none';startStage(stage+1);};el.appendChild(nx);}
    const rp=document.createElement('button');rp.className='ghost';rp.textContent='다시 하기';rp.onclick=()=>{el.style.display='none';startStage(stage);};el.appendChild(rp);
    const mn=document.createElement('button');mn.className='ghost';mn.textContent='스테이지 선택';mn.onclick=()=>{el.style.display='none';openSetup();openStages();};el.appendChild(mn);
    el.style.display='flex';
  }

  /* ---------------- 3D scene (shared board3d engine) ---------------- */
  let g3d=null, canvasP=null;
  const stoneMap=new Map();          // "r,c" -> {r,c,color,mesh,outline}
  let lastMove=null, hintCell=null, badCell=null;
  let mail=null, review=null;
  function ensure(){ if(ready)return; ready=true; loadProgress(); openSetup(); }
  function setupCanvas(){
    if(!(window.threeReady?threeReady():window.THREE)){
      if(!canvasP) canvasP=window.loadThree().then(()=>{canvasP=null;if(!g3d)setupCanvas();},
        ()=>{canvasP=null;banner('3D 엔진을 불러오지 못했어요. 잠시 뒤 다시 시작해 주세요.');setTimeout(()=>{if(!over)hideBanner();},2400);});
      return;
    }
    g3d=makeBoard3D({
      mountId:'othelloMount', cols:N, rows:N, camClose:true, fitWhole:true, squareStyle:'cells',
      wood:{base:'#1f6b4c', dark:'rgba(8,40,26,1)', light:'rgba(56,140,98,1)'}, inkColor:'#082a1c',
      frameWood:{base:'#8a5a34', dark:'rgba(58,30,12,1)', light:'rgba(186,130,82,1)'},
      boardColor:0x0e2e20, frameColor:0x0a1f16, frameRimColor:0x123024,
      onRestore:()=>{renderStones();drawMarks();},
      decorate:(grp,toXZ,T)=>{ // 옅은 체크무늬 + 선이 만나는 곳의 기준점 4개
        const cm=new T.MeshBasicMaterial({color:0x03180f,transparent:true,opacity:0.09,depthWrite:false});
        for(let r=0;r<N;r++)for(let c=0;c<N;c++)if((r+c)%2){
          const {x,z}=toXZ(r,c);const sq=new T.Mesh(new T.PlaneGeometry(1,1),cm);
          sq.rotation.x=-Math.PI/2;sq.position.set(x,0.064,z);grp.add(sq);
        }
        const dm=new T.MeshStandardMaterial({color:0x0b2f20,roughness:.5});
        [[-2,-2],[-2,2],[2,-2],[2,2]].forEach(([x,z])=>{
          const dot=new T.Mesh(new T.CylinderGeometry(0.06,0.06,0.005,20),dm);
          dot.position.set(x,0.066,z);grp.add(dot);
        });
      },
      onPick:(r,c)=>pick(r,c)
    });
    g3d.init();g3d.setActive(true);
    renderStones();drawMarks();status();
  }
  function addStoneMesh(r,c,color,y){
    const T=g3d.THREE;const {x,z}=g3d.toXZ(r,c);
    const mesh=_goStone(T,color===1);
    mesh.userData={};                                  // InstancedMesh 묶음이 아니라 직접 제어하는 메시
    mesh.position.set(x, y!==undefined?y:g3d.TOPY, z);
    mesh.rotation.y=Math.random()*6.28;
    g3d.pieceGroup.add(mesh);
    const rec={r,c,color,mesh,outline:null};
    if(color===2&&_goStone.olGeo){const ol=new T.Mesh(_goStone.olGeo,_goStone.olMat);ol.userData={};mesh.add(ol);rec.outline=ol;}
    stoneMap.set(r+','+c,rec);
    return rec;
  }
  function setStoneColor(rec,color){
    if(rec.color===color)return;
    rec.color=color;const T=g3d.THREE;
    rec.mesh.material=color===1?_goStone.b:_goStone.w;
    if(color===2){
      if(!rec.outline&&_goStone.olGeo){const ol=new T.Mesh(_goStone.olGeo,_goStone.olMat);ol.userData={};rec.mesh.add(ol);rec.outline=ol;}
      if(rec.outline)rec.outline.visible=true;
    }else if(rec.outline)rec.outline.visible=false;
    g3d.invalidate(1);
  }
  function renderStones(){
    if(!g3d||!g3d.ready()||!board)return;
    g3d.clearPieces();stoneMap.clear();
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(board[r][c])addStoneMesh(r,c,board[r][c]);
    g3d.invalidate(2);
  }
  // 착수 가이드 점 · 마지막 수 · 힌트 · 모서리 하이라이트
  function lightBoard(){const w=window.BOARD_THEME&&window.BOARD_THEME.wood;if(!w)return false;const v=parseInt(String(w.base).slice(1),16);return ((v>>16)*.3+(v>>8&255)*.59+(v&255)*.11)>135;}
  function drawMarks(){
    if(!g3d||!g3d.ready()||!board)return;
    const T=g3d.THREE;g3d.clearMarks();
    if(lastMove){const {x,z}=g3d.toXZ(lastMove[0],lastMove[1]);if(g3d.emphasis)g3d.emphasis(x,z,acol('last',0x3a86ff),true);else g3d.glowRing(x,z,acol('last',0x3a86ff),{size:1.12});}
    if(hintCell){
      const {x,z}=g3d.toXZ(hintCell[0],hintCell[1]);
      g3d.glowRing(x,z,acol('hint',0x2fd94a),{size:1.35});
      const pil=new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.4,10),new T.MeshBasicMaterial({color:acol('hint',0x2fd94a),transparent:true,opacity:.8}));
      pil.position.set(x,0.8,z);pil.userData.pulse=true;pil.userData.base=0.8;g3d.markGroup.add(pil);
    }
    if(badCell){
      const {x,z}=g3d.toXZ(badCell[0],badCell[1]);
      [[0xffffff,.19,.7,-.012],[acol('bad',0xe23b3b),.11,.62,0]].forEach(([col,w,l,dy])=>[Math.PI/4,-Math.PI/4].forEach(rot=>{const bar=new T.Mesh(new T.BoxGeometry(l,0.04,w),new T.MeshBasicMaterial({color:col}));bar.position.set(x,g3d.TOPY+0.24+dy,z);bar.rotation.y=rot;g3d.markGroup.add(bar);}));
    }
    // 모서리 돌 하이라이트 (선점한 모서리는 금빛 테두리)
    for(const [r,c] of CORNERS)if(board[r][c]){const {x,z}=g3d.toXZ(r,c);g3d.glowRing(x,z,0xffd86b,{size:1.02,a:0.42,pulse:true});}
    // 착수 가능 위치(유효 수) 가이드 점 — 사람이 둘 차례일 때만
    if(!over&&!review&&!animating){
      let canInput=false;
      if(mode==='mail')canInput=!!mail&&!mail.locked&&turn===mail.color;
      else if(isCPU())canInput=turn===1;
      else canInput=true;
      if(canInput){
        const col=turn===1?0xffdf7a:0x8fd3ff;
        for(let r=0;r<N;r++)for(let c=0;c<N;c++){
          if(board[r][c]||!flipsAt(board,r,c,turn).length)continue;
          const {x,z}=g3d.toXZ(r,c);const corner=isCorner(r,c);
          if(lightBoard()){   // 밝은 판(카야·비취)에서는 빛나는 점이 묻혀서 짙은 점으로 표시한다
            const dot=new T.Mesh(new T.CylinderGeometry(corner?0.17:0.12,corner?0.17:0.12,0.012,20),new T.MeshBasicMaterial({color:turn===1?0x0f5a3e:0x1f4f8f,transparent:true,opacity:.85}));
            dot.position.set(x,g3d.TOPY+0.012,z);g3d.markGroup.add(dot);
          }else g3d.glowRing(x,z,col,{disc:true,size:corner?0.48:0.3,a:corner?1.0:0.9,pulse:true,k:corner?2.1:1.6});
          if(corner)g3d.glowRing(x,z,0xffc94a,{size:0.95,a:0.6,pulse:true});
        }
      }
    }
    g3d.invalidate(2);
  }

  /* ---------------- animation scheduler ---------------- */
  const anims=[]; let rafAnim=0, stepping=false;
  const easeInOut=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  function animStep(now){
    rafAnim=0; stepping=true;
    // 예약한 순서대로 처리한다 (낙하 → 플립 → 소리 → 마무리 순서 보장)
    for(let i=0;i<anims.length;){
      const a=anims[i];
      if(now<a.t0){i++;continue;}
      const u=Math.min(1,(now-a.t0)/a.dur);
      try{a.fn(u,now);}catch(e){console.warn('[othello anim]',e);}
      if(u>=1){anims.splice(i,1);try{a.done&&a.done();}catch(e){console.warn('[othello anim done]',e);}}
      else i++;
    }
    stepping=false;
    if(anims.length){if(g3d)g3d.invalidate(1);if(!rafAnim)rafAnim=requestAnimationFrame(animStep);}
  }
  function addAnim(a){anims.push(a);if(!rafAnim&&!stepping)rafAnim=requestAnimationFrame(animStep);}
  function cancelAnims(settle){
    if(rafAnim){cancelAnimationFrame(rafAnim);rafAnim=0;}
    anims.length=0;
    if(settle&&pendingFinalize){const f=pendingFinalize;pendingFinalize=null;animating=false;f(true);}
    else{pendingFinalize=null;animating=false;}
  }
  // 착수 바운스 + 도미노처럼 순차 회전하는 3D 플립 + 파동 연출
  function animateMove(r,c,p,flips,onDone){
    const T=g3d.THREE,TOPY=g3d.TOPY;
    const color=p===1?0xdfe6ff:0xfff0d8;
    let rec=stoneMap.get(r+','+c);
    if(!rec)rec=addStoneMesh(r,c,p,TOPY+1.5);
    const mesh=rec.mesh; const {x,z}=g3d.toXZ(r,c);
    const now=performance.now();
    let landed=false;
    // 1) 낙하 + 바운스 + 착지 파동
    addAnim({t0:now,dur:340,fn(u){
      if(u<0.62){const e=u/0.62;mesh.position.y=TOPY+1.5*(1-e*e);}
      else{const b=(u-0.62)/0.38;const hop=Math.abs(Math.sin(b*Math.PI*1.5))*Math.pow(1-b,2)*0.16;
        const sq=Math.sin(Math.min(1,b*2.6)*Math.PI)*0.18*(1-b);
        mesh.position.y=TOPY+hop;mesh.scale.set(1+sq*0.5,1-sq,1+sq*0.5);}
    },done(){
      mesh.position.y=TOPY;mesh.scale.set(1,1,1);
      if(!landed){landed=true;
        try{SFX.place();}catch(e){}
        g3d.dust(x,z,color);
        // 착수 파동·스파크 (뒤집기 수가 많을수록 더 세게)
        try{ if(g3d.zing)g3d.zing(x,z,p===1?0xd8f2ff:0xffd2e2, Math.min(1.3, 0.82 + flips.length*0.08)); }catch(e){}
        if(isCorner(r,c))cornerFeedback(p,r,c);
      }
    }});
    // 2) 뒤집힘 목록: 방향별 거리(step)로 나눠 도미노 물결
    const fl=flips.map(f=>({...f,step:Math.max(Math.abs(f.r-r),Math.abs(f.c-c))}));
    const maxStep=fl.reduce((m,f)=>Math.max(m,f.step),0);
    const startAt=now+250, perStep=88, dur=240;
    // 경량 트윈 헬퍼(Canvas): 뒤집히는 돌들 위로 도미노 물결과 같은 박자에 링·스파크를 띄운다
    try{
      if(window.TweenFX&&fl.length&&g3d.camera){
        const cv=document.querySelector('#othelloMount canvas');
        const rc=cv&&cv.getBoundingClientRect(), cam=g3d.camera, T=g3d.THREE;
        if(rc&&rc.width>10&&rc.height>10&&T){
          cam.updateMatrixWorld&&cam.updateMatrixWorld(true);
          const proj=(rr,cc)=>{const q=g3d.toXZ(rr,cc);const v=new T.Vector3(q.x,g3d.TOPY+0.12,q.z).project(cam);return {x:rc.left+(v.x*0.5+0.5)*rc.width,y:rc.top+(-v.y*0.5+0.5)*rc.height};};
          const a0=proj(0,0), a1=proj(0,1);
          const cell=Math.max(18,Math.hypot(a1.x-a0.x,a1.y-a0.y)||0);
          TweenFX.flipWave(fl.map(f=>{const q=proj(f.r,f.c);return {x:q.x,y:q.y,step:f.step};}),{cell:cell,delay:250,step:perStep});
        }
      }
    }catch(e){}
    fl.forEach(f=>{
      const frec=stoneMap.get(f.r+','+f.c);if(!frec)return;
      const axis=new T.Vector3(f.dr,0,-f.dc).normalize();
      const q=new T.Quaternion(); const fromColor=frec.color; const toColor=3-fromColor;
      const fx=g3d.toXZ(f.r,f.c).x, fz=g3d.toXZ(f.r,f.c).z;
      const delay=startAt+f.step*perStep;
      addAnim({t0:delay,dur,fn(u){
        const e=easeInOut(u);
        q.setFromAxisAngle(axis,Math.PI*e);
        frec.mesh.quaternion.copy(q);
        frec.mesh.position.y=TOPY+Math.sin(Math.PI*u)*0.42;
        if(u>=0.5&&frec.color===fromColor)setStoneColor(frec,toColor);
      },done(){
        frec.mesh.quaternion.identity();frec.mesh.position.set(fx,TOPY,fz);frec.mesh.scale.set(1,1,1);
        setStoneColor(frec,toColor);
      }});
    });
    // 3) 단계별 도미노 소리(전용 flip 틱 — 높이가 올라가는 나무 소리) + 물결이 끝나면 약한 흔들림·파동
    for(let s=1;s<=maxStep;s++){
      addAnim({t0:startAt+s*perStep+dur*0.82,dur:1,fn(){try{(SFX.flip||SFX.capture)(s);}catch(e){}},done(){}});
    }
    if(maxStep>=2||fl.length>=3){
      addAnim({t0:startAt+maxStep*perStep+dur,dur:1,fn(){},done(){
        try{g3d.dust(x,z,0xffe2a0);g3d.shake(fl.length>=5?0.08:0.045);}catch(e){}
      }});
    }
    const endT=startAt+Math.max(1,maxStep)*perStep+dur+30;
    addAnim({t0:endT,dur:1,fn(){},done(){onDone&&onDone();}});
  }
  // 모서리 선점 칭찬/하이라이트
  function cornerFeedback(p,r,c){
    const mine=mode==='mail'?p===mail.color:(mode==='pvp'?true:p===1);
    if(!mine){
      if(mode!=='pvp'&&mode!=='mail'){banner('CPU가 모서리를 선점했어요');setTimeout(()=>{if(!over)hideBanner();},1400);}
      return;
    }
    banner('🛡️ 모서리 선점! 안정돌 확보 ✨');
    try{if(window.UIX&&UIX.callout)UIX.callout('모서리 선점!','🛡️ 안정돌 확보','rgba(240,200,90,.92)');}catch(e){}
    try{SFX.chime&&SFX.chime();}catch(e){}
    try{const {x,z}=g3d.toXZ(r,c);g3d.glowRing(x,z,0xffd86b,{size:1.5,a:0.9,pulse:true});g3d.dust(x,z,0xffe2a0);if(g3d.zing)g3d.zing(x,z,0xffd86b,1.1);g3d.shake(0.045);}catch(e){}
    setTimeout(()=>{if(!over)hideBanner();},1800);
  }

  /* ---------------- move flow ---------------- */
  function pick(r,c){
    if(over||!board||review||animating)return;
    if(isCPU()&&turn===2)return;
    if(mode==='mail'&&(!mail||turn!==mail.color||mail.locked)){banner(mail&&mail.locked?'친구에게 수를 보내 주세요':'친구 차례예요');setTimeout(()=>{if(!over)hideBanner();},1400);return;}
    if(board[r][c]!==0)return;
    if(!flipsAt(board,r,c,turn).length){
      badCell=[r,c];drawMarks();try{SFX.tap&&SFX.tap();}catch(e){}
      setTimeout(()=>{if(badCell){badCell=null;drawMarks();}},450);
      return;
    }
    place(r,c);
  }
  function place(r,c,silent){
    if(!board||over||(animating&&!silent))return null;
    const p=turn;
    const flips=flipsAt(board,r,c,p);
    if(!flips.length)return null;
    const fl=flips.map(f=>[f.r,f.c]);
    board[r][c]=p;for(const [fr,fc] of fl)board[fr][fc]=p;
    lastMove=[r,c];hintCell=null;badCell=null;
    const opp=3-p;
    const oppCan=hasMove(board,opp), myCan=hasMove(board,p);
    let nextTurn,passedBy=0,fin=false,winner=-1;
    if(!oppCan&&!myCan){fin=true;nextTurn=p;const cnt=counts(board);winner=cnt.black===cnt.white?0:(cnt.black>cnt.white?1:2);}
    else if(oppCan)nextTurn=opp;
    else{nextTurn=p;passedBy=opp;}
    history.push({r,c,turn:p,flips:fl,nextTurn,passed:passedBy,fin,winner});
    if(silent){turn=nextTurn;if(fin)over=true;return {flips:fl,passedBy,fin,winner};}
    try{window.Resume&&Resume.touch();}catch(e){}
    animating=true;
    const finalize=(force)=>{
      animating=false;pendingFinalize=null;turn=nextTurn;
      if(force&&g3d&&g3d.ready())renderStones();
      if(fin){over=true;status();drawMarks();endGame(winner);return;}
      status();drawMarks();
      if(mode==='mail'&&mail){mail.locked=true;status();try{mail.hook&&mail.hook({moves:exportMoves(),over:false});}catch(e){}return;}
      if(passedBy)showPass(passedBy);
      if(isCPU()&&turn===2){if(quickSkipTake())return;clearTimeout(cpuTimer);cpuTimer=setTimeout(cpuTurn,260);}
    };
    pendingFinalize=finalize;
    if(!g3d||!g3d.ready()){finalize(false);return {flips:fl,passedBy,fin,winner};}
    g3d.clearMarks();
    // Phase 3: 뒤집기 손맛(연속 뒤집기 콤보·큰 뒤집기 승부처) + 보스전 AI 리액션
    if(!silent){
      try{
        const n=flips.length, human=(mode==='pvp'||mode==='mail')?true:(p===1);
        if(window.Feel){
          const cnt=counts(board);
          Feel.update({plies:history.length, crisis:isCPU()&&p===2&&n>=4});
          if(n>=2&&human) Feel.combo('flip');
          if(n>=4){ if(human&&isCPU()){ Feel.threat('승부처!'); window.Characters&&Characters.react&&Characters.react('shock'); }
            else if(!human&&isCPU()){ Feel.threat('위협!'); window.Characters&&Characters.react&&Characters.react('clutch'); } }
        }
      }catch(e){}
    }
    animateMove(r,c,p,flips,()=>{if(pendingFinalize===finalize){animating=false;finalize(false);}});
    return {flips:fl,passedBy,fin,winner};
  }
  function showPass(passedBy){
    const nm=passedBy===1?'흑':'백';
    banner(nm+'은 둘 곳이 없어 턴을 넘어요');
    try{SFX.chime&&SFX.chime();}catch(e){}
    setTimeout(()=>{if(!over)hideBanner();},1600);
  }
  function endGame(w){
    over=true;
    if(mode==='puzzle'){endPuzzle(w);return;}
    const cnt=counts(board);
    const humanWon=mode==='mail'?(w===mail.color):(w===1);
    try{window.Feel&&Feel.end(mode==='pvp'?false:humanWon);}catch(e){}
    if(mode==='mail'&&!replaying){emit({result:w===0?'draw':humanWon?'win':'lose',winner:w});}
    else if(mode==='pvp'){emit({result:w===0?'draw':'pvp',winner:w});}
    else{emit({result:w===0?'draw':humanWon?'win':'lose',winner:w});}
    if(mode==='arcade'){
      lastCleared=humanWon;
      if(humanWon){
        if(stage>=stageCleared)stageCleared=Math.min(10,stage+1);
        const plies=history.length;if(stageBest[stage]===undefined||plies<stageBest[stage])stageBest[stage]=plies;saveProgress();
        banner('스테이지 '+stage+' 클리어! ⭐');try{SFX.win();}catch(e){}
      }else{banner('스테이지 '+stage+' 실패… 다시 도전! ✊');try{SFX.lose();}catch(e){}}
      setTimeout(showStageEnd,900);
    }else if(mode==='pvp'){
      if(w===0){banner('무승부 ('+cnt.black+' : '+cnt.white+')');try{SFX.draw();}catch(e){}}
      else{banner((w===1?'흑':'백')+' 승리! 🏆 ('+cnt.black+' : '+cnt.white+')');try{SFX.win();}catch(e){}}
    }else{
      if(w===0){banner('무승부 ('+cnt.black+' : '+cnt.white+')');try{SFX.draw();}catch(e){}}
      else{
        banner((w===1?'흑':'백')+' 승리! 🏆 ('+cnt.black+' : '+cnt.white+')');
        try{humanWon?SFX.win():SFX.lose();}catch(e){}
      }
      if(mode==='mail'&&!replaying&&mail){try{mail.hook&&mail.hook({moves:exportMoves(),over:true,won:w===0?null:humanWon});}catch(e){}}
    }
    status();
    try{window.Resume&&Resume.clear();}catch(e){}
  }
  function status(){
    const el=document.getElementById('othelloStatus');if(!el||!board)return;
    const cnt=counts(board), sc=' ⚫'+cnt.black+' ⚪'+cnt.white;
    let t;
    if(mode==='mail'){
      t=over?'대국 종료':(mail&&turn!==mail.color?'친구 차례 — 수를 기다리는 중':mail&&mail.locked?'친구에게 수를 보내 주세요':'내 차례 ('+(turn===1?'흑':'백')+')');
    }else if(mode==='arcade'){
      t=over?'대국 종료':(turn===1?'스테이지 '+stage+' · 당신(흑) 차례':'CPU 생각 중…');
    }else if(mode==='puzzle'){
      const e=N*N-cnt.black-cnt.white;t=over?'문제 종료':(turn===1?'당신(흑) 차례 · '+e+'칸 남음':'CPU가 막는 중…');
    }else if(mode==='cpu'){
      t=over?'대국 종료':(turn===1?'당신(흑) 차례':'CPU 생각 중…');
    }else{
      t=over?'대국 종료':(turn===1?'흑 차례':'백 차례');
    }
    el.textContent=t+sc;
  }
  function banner(t){const b=document.getElementById('othelloWin');if(!b)return;b.textContent=t;b.style.display='block';}
  function hideBanner(){const b=document.getElementById('othelloWin');if(b)b.style.display='none';}

  /* ---------------- 칼퇴 찬스 '결재 반려' — CPU의 한 턴 넘기기 ---------------- */
  let quickSkipArm=false;
  function quickPassBanner(){
    banner('👔 부장님 출장 중! 이번 턴은 그냥 넘어갑니다');
    try{SFX.chime&&SFX.chime();}catch(e){}
    setTimeout(()=>{if(!over)hideBanner();},1800);
  }
  function quickSkipTake(){
    if(!quickSkipArm||replaying)return false;
    quickSkipArm=false;turn=1;hintCell=null;status();drawMarks();quickPassBanner();return true;
  }
  function quickPass(){
    if(over||!board||!isCPU()||mode==='mail'||mode==='puzzle'||animating)return false;
    if(turn===2){clearTimeout(cpuTimer);cpuTimer=0;turn=1;hintCell=null;status();drawMarks();quickPassBanner();return true;}
    quickSkipArm=true;return true;
  }

  /* ---------------- AI ---------------- */
  function strengthNow(){
    if(mode==='arcade')return Math.max(1,Math.min(10,stage||1));
    const lv=level||2;
    if(lv>10)return Math.max(1,Math.min(10,lv-10));
    return lv===1?2:lv===2?5:9;
  }
  function aiConfig(){
    // 문제에서는 남은 칸을 끝까지 읽고 막는다
    if(mode==='puzzle'){const cnt=counts(board);return {strength:10,depth:N*N-cnt.black-cnt.white+2,ms:3000};}
    const s=strengthNow();
    const ms=[0,140,160,200,240,280,340,400,520,700,950][s];
    return {strength:s,ms};
  }
  function quickMove(b,col){   // 워커 실패 시 폴백: 탐욕 + 모서리 우대
    let best=null,bs=-1e9;
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      const f=flipsAt(b,r,c,col);if(!f.length)continue;
      const sc=W_POS[r][c]+f.length*2+(r===0||r===N-1?1:0)*(c===0||c===N-1?1:0)*40;
      if(sc>bs){bs=sc;best=[r,c];}
    }
    return best;
  }
  // 생각하는 동안 무르고 바로 다시 두면 무르기 전 판의 답이 놓이던 문제 → 무를 때마다 번호를 올려 예전 답을 버린다
  let thinkGen=0;
  async function engineMove(col,cfg){
    const bref=board,n0=history.length,g0=thinkGen;
    let res=null;
    try{ if(typeof OthelloAI!=='undefined') res=await OthelloAI.run('move',Object.assign({board:[].concat(...board),toPlay:col},cfg)); }catch(e){res=null;}
    if(g0!==thinkGen||board!==bref||history.length!==n0||over)return null;
    if(!res||res.error||res.move<0)return null;
    const r=(res.move/N)|0,c=res.move%N;
    if(board[r][c]||!flipsAt(board,r,c,col).length)return null;
    return [r,c];
  }
  let cpuTimer=0;
  async function cpuTurn(){
    cpuTimer=0;
    if(over||!board||turn!==2||animating)return;
    const n0=history.length,bref=board,g0=thinkGen;
    let m=await engineMove(2,aiConfig());
    if(g0!==thinkGen||over||board!==bref||history.length!==n0||turn!==2||animating)return;
    if(!m)m=quickMove(board,2);
    if(m)place(m[0],m[1]);
  }
  async function hint(){
    if(over||!board||review||animating)return;
    if(mode==='puzzle'){banner('문제에서는 힌트를 쓸 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1400);return;}
    if(isCPU()&&turn===2)return;
    if(mode==='mail'&&(turn!==mail.color||mail.locked))return;
    if(!hasMove(board,turn))return;
    const me=turn,n0=history.length,g0=thinkGen;
    banner('💡 수를 읽는 중…');
    const m=await engineMove(me,{strength:10,ms:800});
    if(g0!==thinkGen||over||history.length!==n0){hideBanner();return;}
    if(!m){hideBanner();return;}
    hintCell=m;drawMarks();try{SFX.select();}catch(e){}
    banner('💡 추천: '+cellName(m[0],m[1]));
    setTimeout(()=>{if(!over)hideBanner();},2000);
  }

  /* ---------------- undo / restart / resign ---------------- */
  function revertEntry(h){board[h.r][h.c]=0;const opp=3-h.turn;for(const [fr,fc] of h.flips)board[fr][fc]=opp;}
  function undo(){
    if(review||!board)return;
    if(mode==='puzzle'){if(!over)startPuzzle(puzzle,puzzle.onEnd);return;}   // 문제에서 무르기 = 처음부터
    thinkGen++;
    cancelAnims(false);clearTimeout(cpuTimer);cpuTimer=0;
    if(mode==='mail'){
      const h=history[history.length-1];
      if(!mail||!mail.locked||over||!h||h.turn!==mail.color)return;
      history.pop();revertEntry(h);turn=mail.color;mail.locked=false;over=false;
      lastMove=history.length?[history[history.length-1].r,history[history.length-1].c]:null;
      try{mail.hook&&mail.hook({moves:exportMoves(),over:false,undo:true});}catch(e){}
      renderStones();drawMarks();status();return;
    }
    if(over){hideBanner();const se=document.getElementById('othelloStageEnd');if(se)se.style.display='none';}
    if(!history.length)return;
    over=false;hintCell=null;badCell=null;
    if(isCPU()){
      let h;do{h=history.pop();revertEntry(h);}while(h.turn!==1&&history.length);
      turn=1;
    }else{
      const h=history.pop();revertEntry(h);turn=h.turn;
    }
    lastMove=history.length?[history[history.length-1].r,history[history.length-1].c]:null;
    renderStones();drawMarks();status();
    try{window.Resume&&Resume.touch();}catch(e){}
  }
  function restart(){if(!mode){openSetup();return;}if(mode==='mail')return;if(mode==='puzzle'){startPuzzle(puzzle,puzzle.onEnd);return;}if(mode==='arcade')startStage(stage);else start(mode,level);}
  function resign(){
    if(!board||over)return;
    if(mode==='puzzle'){banner('문제 풀이 중에는 기권할 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1500);return;}
    if(mode==='mail'){banner('친구 대국에서는 기권할 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1500);return;}
    const who=window.Meta&&Meta.NAME?Meta.NAME:'리버시';
    if(!window.Meta||!Meta.modal){doResign();return;}
    Meta.modal({icon:'🏳️',kicker:who,title:'기권할까요?',sub:'지금 항복하면 이 판은 패배로 기록되고 대국 기록에 반영돼요.',
      actions:[{label:'계속 두기',fn:()=>{}},{label:'기권하기',fn:doResign}]});
  }
  function doResign(){
    if(over)return;
    cancelAnims(false);clearTimeout(cpuTimer);cpuTimer=0;
    over=true;review=null;hintCell=null;badCell=null;
    const se=document.getElementById('othelloStageEnd');if(se)se.style.display='none';
    banner('기권 — 항복했어요');try{SFX.lose();}catch(e){}
    try{window.Feel&&Feel.end(false);}catch(e){}
    emit({result:mode==='pvp'?'pvp':'lose',resign:true});
    if(mode==='arcade'){lastCleared=false;setTimeout(showStageEnd,700);}
    try{window.Resume&&window.Resume.clear();}catch(e){}
    const st=document.getElementById('othelloStatus');if(st)st.textContent='기권 — 항복';
    drawMarks();
  }

  /* ---------------- start / resume / mail / review ---------------- */
  function start(m,lv){
    cancelAnims(false);clearTimeout(cpuTimer);cpuTimer=0;
    mode=m;level=lv||2;
    if(m!=='mail')mail=null;
    review=null;puzzle=null;hintCell=null;badCell=null;lastMove=null;
    board=initBoard();turn=1;history=[];over=false;animating=false;pendingFinalize=null;
    if(!g3d)setupCanvas();
    document.getElementById('othelloSetup').classList.add('hidden');
    document.getElementById('othelloStageEnd').style.display='none';
    hideBanner();
    renderStones();drawMarks();status();
    try{window.Feel&&Feel.start(m, window.Characters?Characters.strength():0);}catch(e){}
    if(m==='cpu'||m==='arcade')try{window.Characters&&Characters.onPlay&&Characters.onPlay();}catch(e){}
    try{window.Resume&&Resume.touch();}catch(e){}
  }
  /* ---------------- 오늘의 문제: 끝내기 몇 칸을 남기고 흑으로 이기기 ---------------- */
  function startPuzzle(pz,onEnd){
    thinkGen++;start('puzzle',3);
    puzzle={b:pz.b,moves:pz.moves,onEnd};
    for(let p=0;p<N*N;p++)board[(p/N)|0][p%N]=+pz.b[p];
    renderStones();drawMarks();status();
    banner('🧩 '+pz.moves+'칸 남았어요 · 끝까지 두어 이기세요');setTimeout(()=>{if(!over&&mode==='puzzle')hideBanner();},2400);
  }
  function endPuzzle(w){
    const cnt=counts(board),solved=w===1,cb=puzzle&&puzzle.onEnd,sc=' ('+cnt.black+' : '+cnt.white+')';
    banner((solved?'정답! 끝내기 승리 🎉':w===0?'비겼어요… 다시 도전!':'백이 이겼어요… 다시 도전!')+sc);
    try{solved?SFX.win():SFX.lose();}catch(e){}
    status();
    if(cb)setTimeout(()=>cb({solved,moves:0}),solved?1100:900);
  }
  function resumeState(){
    if(!mode||!board||over||review||mode==='mail'||mode==='puzzle')return null;
    const moves=history.map(h=>h.r*N+h.c);
    if(!moves.length)return null;
    return {g:'othello',mode,level,stage,moves};
  }
  function resume(s){
    if(!s||s.g!=='othello'||!Array.isArray(s.moves))return false;
    start(s.mode,s.level);stage=s.stage||0;
    replaying=true;
    try{for(const m of s.moves){if(over)break;if(!inB((m/N)|0,m%N)||board[(m/N)|0][m%N])break;place((m/N)|0,m%N,true);}}
    finally{replaying=false;}
    renderStones();drawMarks();status();
    if(!over&&isCPU()&&turn===2){clearTimeout(cpuTimer);cpuTimer=setTimeout(cpuTurn,450);}
    try{window.Resume&&window.Resume.touch();}catch(e){}
    return true;
  }
  function exportMoves(){return history.map(h=>h.r*N+h.c);}
  function startMail(moves,myColor,hook){
    cancelAnims(false);clearTimeout(cpuTimer);cpuTimer=0;
    mail={color:myColor,locked:false,hook};
    start('mail',2);
    replaying=true;
    try{for(const m of moves){if(over)break;const r=(m/N)|0,c=m%N;if(!inB(r,c)||board[r][c])break;if(!place(r,c,true))break;}}
    finally{replaying=false;}
    mail.locked=!over&&turn!==myColor;
    renderStones();drawMarks();status();
    if(over){const cnt=counts(board);const w=cnt.black===cnt.white?0:(cnt.black>cnt.white?1:2);banner(w===0?'무승부':(w===1?'흑':'백')+' 승리! 🏆');}
  }
  function reviewData(){
    const me=mode==='mail'&&mail?mail.color:1;const out=[];const b=initBoard();
    for(const h of history){
      out.push({board:[].concat(...b),toPlay:h.turn,played:h.r*N+h.c,mine:h.turn===me});
      b[h.r][h.c]=h.turn;for(const [fr,fc] of h.flips)b[fr][fc]=h.turn;
    }
    return {game:'othello',me,mode,moves:out};
  }
  function showReview(i,best,played,withLast){
    if(!review)review={board:board.map(r=>r.slice()),lastMove,hintCell,badCell};
    const d=reviewData().moves[i];if(!d)return;
    board=empty();d.board.forEach((v,k)=>{if(v)board[(k/N)|0][k%N]=v;});
    const pv=withLast&&i>0?reviewData().moves[i-1].played:-1;
    lastMove=pv>=0?[(pv/N)|0,pv%N]:null;hintCell=best>=0?[(best/N)|0,best%N]:null;badCell=played>=0?[(played/N)|0,played%N]:null;
    renderStones();drawMarks();
  }
  function endReview(){if(!review)return;board=review.board;lastMove=review.lastMove||null;hintCell=null;badCell=null;review=null;renderStones();drawMarks();}
  function markHint(m){if(m===-2){hintCell=null;drawMarks();return;}if(m<0)return;hintCell=[(m/N)|0,m%N];drawMarks();}

  return {
    startCpu:(lv)=>start('cpu',lv),ensure,setActive:(v)=>g3d&&g3d.setActive(v),flip:(v)=>{if(g3d&&g3d.setFlip)g3d.setFlip(!!v);},
    state:()=>({mode,level,stage,over,turn,plies:history?history.length:0,mail:mail&&{color:mail.color,locked:mail.locked}}),
    start,restart,startStage,openSetup,chooseCPU,openStages,hint,undo,resign,quickPass,pick,
    board:()=>board&&board.map(r=>r.slice()),onEnd:(f)=>{endHook=f;},
    exportMoves,startMail,startPuzzle,reviewData,showReview,endReview,resumeState,resume,markHint,
    zoom:(d)=>g3d&&g3d.zoom(d*1.2),
    resetView:()=>{if(g3d){g3d.resetView();const b=document.getElementById('othello2dBtn');if(b)b.textContent='2D 보기';}},
    toggle2D:()=>{if(!g3d)return;const on=g3d.toggle2D();const b=document.getElementById('othello2dBtn');if(b)b.textContent=on?'3D 보기':'2D 보기';}
  };
})();
function othelloToggleSnd(){const on=SFX.toggle();const b=document.getElementById('othelloSndBtn');if(b)b.textContent=on?'🔊':'🔇';}
