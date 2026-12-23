/* ================= OMOK ================= */
const Omok=(function(){
  const SIZE=15, DIRS=[[0,1],[1,0],[1,1],[1,-1]];
  let board,turn,mode,level,history,over,ready=false;
  let canvas,ctx,cell,pad,dim;
  let stage=0, stageCleared=1, stageBest={}, lastCleared=false;   // arcade progress
  let puzzle=null;   // {board:flat225, limit, onEnd} while solving 오늘의 문제
  const isCPU=()=>mode==='cpu'||mode==='arcade'||mode==='puzzle';
  let endHook=null; const emit=(info)=>{try{endHook&&endHook(Object.assign({mode,level,stage,plies:history.length},info));}catch(e){console.error(e);}};
  function stageLevel(s){return s<=3?1:s<=7?2:3;} // AI depth/strength per stage
  const inB=(r,c)=>r>=0&&r<SIZE&&c>=0&&c<SIZE;
  function empty(){return Array.from({length:SIZE},()=>Array(SIZE).fill(0));}

  function winnerAt(b,r,c){const p=b[r][c];if(!p)return 0;
    for(const[dr,dc]of DIRS){let cnt=1;
      for(let s=1;s<5;s++){const rr=r+dr*s,cc=c+dc*s;if(inB(rr,cc)&&b[rr][cc]===p)cnt++;else break;}
      for(let s=1;s<5;s++){const rr=r-dr*s,cc=c-dc*s;if(inB(rr,cc)&&b[rr][cc]===p)cnt++;else break;}
      if(cnt>=5)return p;} return 0;}

  // ===== Renju forbidden-move rules (black only) =====
  let renjuOn=true; // toggleable
  function countRun(b,r,c,dr,dc,p){let cnt=1;let f=1;while(inB(r+dr*f,c+dc*f)&&b[r+dr*f][c+dc*f]===p){cnt++;f++;}let k=1;while(inB(r-dr*k,c-dc*k)&&b[r-dr*k][c-dc*k]===p){cnt++;k++;}return cnt;}
  // 금수 칸은 한 수 둘 때마다 225칸을 훑어 찾습니다. 예전에는 칸마다 9글자 문자열을 만들고 정규식·indexOf 로
  // 찾아서 그때마다 쓰레기가 쌓였어요(한 수에 450KB). 규칙은 그대로 두고 숫자로만 봅니다.
  // LN: 0 = 막힘(상대 돌·바깥) · 1 = 내 돌 · 2 = 빈칸
  const LN=new Int8Array(13);
  function fillLine(b,r,c,dr,dc,me){for(let k=-6;k<=6;k++){const rr=r+dr*k,cc=c+dc*k;
    LN[k+6]=!inB(rr,cc)?0:(b[rr][cc]===me?1:(b[rr][cc]===0?2:0));}}
  // 사가 되는 줄은 삼으로 다시 세지 않고(4-3은 둘 수 있는 자리), 양 끝이 막혀 열린 사가 못 되는 삼도 세지 않습니다. ai-host.js 와 같은 규칙
  function lineKind(){                       // 가운데(6)에 돌을 놓은 13칸 줄: 0 없음 · 1 사 · 2 한 줄 쌍사 · 3 열린 삼
    let n=0;for(let i=2;i<=10;i++)if(LN[i]===1)n++;
    if(n<3)return 0;
    let L=6,R=6;while(LN[L-1]===1)L--;while(LN[R+1]===1)R++;const base=R-L+1;
    if(n>=4){let f=0;                          // 빈칸 하나를 채워 정확히 다섯이 되는 자리 수
      for(let i=2;i<=10;i++)if(LN[i]===2){LN[i]=1;let l=6,r=6;while(LN[l-1]===1)l--;while(LN[r+1]===1)r++;LN[i]=2;if(r-l===4)f++;}
      if(f)return base===4||f===1?1:2;}
    for(let i=2;i<=10;i++)if(LN[i]===2){       // 하나 더 놓으면 양쪽이 다 열린 사(.XXXX.)가 되는 삼만 셉니다
      LN[i]=1;let l=6,r=6;while(LN[l-1]===1)l--;while(LN[r+1]===1)r++;
      const ok=r-l===3&&LN[l-1]===2&&LN[r+1]===2&&LN[l-2]!==1&&LN[r+2]!==1;LN[i]=2;if(ok)return 3;}
    return 0;}
  function analyzeBlack(b,r,c){b[r][c]=1;let fours=0,openThrees=0,overline=false,five=false;
    for(const[dr,dc]of DIRS){const run=countRun(b,r,c,dr,dc,1);
      if(run>=6)overline=true;if(run===5)five=true;
      fillLine(b,r,c,dr,dc,1);const k=lineKind();
      if(k===3)openThrees++;else fours+=k;}
    b[r][c]=0;return {fours,openThrees,overline,five};}
  function isForbidden(b,r,c){ // black (1) only
    if(!renjuOn||b[r][c]!==0)return false;
    const a=analyzeBlack(b,r,c);
    if(a.five)return false;            // exact five wins → allowed
    if(a.overline)return 'overline';   // 6목 금지
    if(a.fours>=2)return 'four-four';  // 4-4 금지
    if(a.openThrees>=2)return 'three-three'; // 3-3 금지
    return false;
  }
  // 금수는 내 돌 3~4개가 만드는 모양이라, 둘레 5×5 안에 돌이 없으면 금수가 될 수 없어요.
  function nearStone(b,r,c){for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const rr=r+dr,cc=c+dc;
    if(inB(rr,cc)&&b[rr][cc])return true;}return false;}
  /** 같은 국면을 다시 그릴 때(힌트·금수 토글·리뷰) 또 훑지 않도록 마지막 결과를 기억합니다. */
  let fpKey=0,fpOut=null;
  function boardKey(b){let h=2166136261;
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)h=Math.imul(h^b[r][c],16777619);
    return h|0;}
  function forbiddenPoints(b){ // list all forbidden cells for black
    if(!renjuOn)return [];
    const key=boardKey(b);
    if(fpOut&&key===fpKey)return fpOut;
    const out=[];
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(b[r][c]===0&&nearStone(b,r,c)&&isForbidden(b,r,c))out.push([r,c]);
    fpKey=key;fpOut=out;return out;
  }
  function lineScore(b,r,c,p){let total=0;
    for(const[dr,dc]of DIRS){let cnt=1,open=0;
      let s=1;while(inB(r+dr*s,c+dc*s)&&b[r+dr*s][c+dc*s]===p){cnt++;s++;}
      if(inB(r+dr*s,c+dc*s)&&b[r+dr*s][c+dc*s]===0)open++;
      s=1;while(inB(r-dr*s,c-dc*s)&&b[r-dr*s][c-dc*s]===p){cnt++;s++;}
      if(inB(r-dr*s,c-dc*s)&&b[r-dr*s][c-dc*s]===0)open++;
      if(cnt>=5)total+=1000000;
      else if(cnt===4&&open===2)total+=100000;
      else if(cnt===4&&open===1)total+=10000;
      else if(cnt===3&&open===2)total+=5000;
      else if(cnt===3&&open===1)total+=500;
      else if(cnt===2&&open===2)total+=200;
      else if(cnt===2&&open===1)total+=50;
      else total+=cnt*open*5;}
    return total;}
  // Phase 3: 이 수가 만든 위협 정도 (0 없음 · 1 열린 삼 · 2 사목/열린 사) — 손맛·보스 리액션 판단용
  function threatAt(r,c,p){let best=0;
    for(const[dr,dc]of DIRS){let cnt=1,open=0;
      let s=1;while(inB(r+dr*s,c+dc*s)&&board[r+dr*s][c+dc*s]===p){cnt++;s++;}
      if(inB(r+dr*s,c+dc*s)&&board[r+dr*s][c+dc*s]===0)open++;
      s=1;while(inB(r-dr*s,c-dc*s)&&board[r-dr*s][c-dc*s]===p){cnt++;s++;}
      if(inB(r-dr*s,c-dc*s)&&board[r-dr*s][c-dc*s]===0)open++;
      if(cnt===4&&open>=1)best=Math.max(best,2);
      else if(cnt===3&&open===2)best=Math.max(best,1);}
    return best;}
  function candidates(b){const set=new Set(),out=[];let any=false;
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(b[r][c]){any=true;
      for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const rr=r+dr,cc=c+dc;
        if(inB(rr,cc)&&b[rr][cc]===0){const k=rr*SIZE+cc;if(!set.has(k)){set.add(k);out.push([rr,cc]);}}}}
    if(!any)return[[7,7]];return out;}
  function aiMove(b,me,lv){const opp=me===1?2:1;const cands=candidates(b);
    let best=cands[0],bestS=-Infinity;
    for(const[r,c]of cands){const off=lineScore(b,r,c,me),def=lineScore(b,r,c,opp);
      let s=off+def*0.9;
      if(lv>=2){b[r][c]=me;let ob=0;for(const[r2,c2]of candidates(b)){const q=lineScore(b,r2,c2,opp);if(q>ob)ob=q;}b[r][c]=0;s-=ob*0.5;}
      s+= lv>=3?Math.random()*10:Math.random()*200*(4-lv);
      if(s>bestS){bestS=s;best=[r,c];}}
    return best;}

  let g3d=null, lastMove=null, hintCell=null, badCell=null;
  // 친구 대국 (moves travel in a link): which colour this device plays and whether it already moved
  let mail=null;            // {color, locked, hook}
  let review=null;          // saved real position while the review shows an earlier one
  function ensure(){ if(ready)return; loadProgress().then(paintLadder); openSetup(); ready=true; }
  async function loadProgress(){
    const p=await Store.get('omok_progress');
    if(p){stageCleared=p.cleared||1;stageBest=p.best||{};}
  }
  function saveProgress(){ Store.set('omok_progress',{cleared:stageCleared,best:stageBest}); }
  let canvasP=null;   // three.min.js 지연 로딩 중인 약속
  function setupCanvas(){
    // 3D 엔진(589KB)은 보드를 처음 열 때만 받아 온다. 도착하면 여기로 다시 들어와 그린다.
    if(!(window.threeReady?threeReady():window.THREE)){
      if(!canvasP) canvasP=window.loadThree().then(()=>{canvasP=null;if(!g3d)setupCanvas();},
        ()=>{canvasP=null;banner('3D 엔진을 불러오지 못했어요. 잠시 뒤 다시 시작해 주세요.');setTimeout(()=>{if(!over)hideBanner();},2400);});
      return;
    }
    g3d=makeBoard3D({
      mountId:'omokMount', cols:SIZE, rows:SIZE, camClose:true, squareStyle:'grid', wood:{base:'#b98540',dark:'rgba(118,68,22,1)',light:'rgba(222,172,96,1)'},inkColor:'#1a120a', boardColor:0x2b2b2e, lineColor:0xc7ccd4,
      frameColor:0x17171a, frameRimColor:0x23262c,
      onRestore:()=>draw(),
      decorate:(grp,toXZ,T)=>{ // star points
        [[3,3],[3,11],[11,3],[11,11],[7,7]].forEach(([r,c])=>{const {x,z}=toXZ(r,c);
          const d=new T.Mesh(new T.CylinderGeometry(0.085,0.085,0.006,24),new T.MeshStandardMaterial({color:0x1a120a,roughness:.4}));
          d.position.set(x,0.064,z);grp.add(d);});
      },
      onPick:(r,c)=>pick(r,c)
    });
    g3d.init();g3d.setActive(true);   // 캔버스는 activate()에서 mount에 붙는다 (지연 생성이라 화면 진입 때는 g3d가 없었다)
    draw();
  }
  function pick(r,c){ if(over||!board||review)return; if(isCPU()&&turn===2)return;
    if(mode==='mail'&&(turn!==mail.color||mail.locked)){banner(mail.locked?'친구에게 수를 보내 주세요':'친구 차례예요');setTimeout(()=>{if(!over)hideBanner();},1400);return;}
    if(board[r][c]!==0)return;
    if(turn===1){const fb=isForbidden(board,r,c);if(fb){const nm=fb==='overline'?'장목(6목)':fb==='four-four'?'4-4':'3-3';banner('금수! '+nm+' 자리예요');SFX.check();setTimeout(()=>{if(!over)hideBanner();},1400);return;}}
    place(r,c); }
  function draw(){
    if(!g3d||!g3d.ready()||!board)return;
    const T=g3d.THREE;
    g3d.clearPieces();g3d.clearMarks();
    // stones — cached biconvex stones; only newly placed stones drop in
    g3d.beginPieces();let _o=0;
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(board[r][c]){
      const {x,z}=g3d.toXZ(r,c);const black=board[r][c]===1;
      const stone=_goStone(T,black);stone.position.set(x,g3d.TOPY,z);
      g3d.addPiece(r+','+c+(black?'b':'w'),stone,{order:_o++,color:black?0x2a2a2e:0xeeeae0,ghost:()=>_goStone(T,black)});
    }
    g3d.endPieces({emptyIsCapture:true,soft:true});
    // last move marker (blue pulsing ring + emphasis ring)
    if(lastMove){
      const {x,z}=g3d.toXZ(lastMove[0],lastMove[1]);
      if(g3d.emphasis)g3d.emphasis(x,z,acol('last',0x3a86ff),true);else addRing(lastMove[0],lastMove[1],acol('last',0x3a86ff));
    }
    // hint marker (green pulsing ring + pillar)
    if(hintCell){addRing(hintCell[0],hintCell[1],acol('hint',0x2fd94a));
      const {x,z}=g3d.toXZ(hintCell[0],hintCell[1]);
      const pil=new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.4,10),new T.MeshBasicMaterial({color:acol('hint',0x2fd94a),transparent:true,opacity:.8}));
      pil.position.set(x,0.8,z);pil.userData.pulse=true;pil.userData.base=0.8;g3d.markGroup.add(pil);}
    if(badCell){const {x,z}=g3d.toXZ(badCell[0],badCell[1]);
      [[0xffffff,.19,.7,-.012],[acol('bad',0xe23b3b),.11,.62,0]].forEach(([col,w,l,dy])=>[Math.PI/4,-Math.PI/4].forEach(rot=>{const bar=new T.Mesh(new T.BoxGeometry(l,0.04,w),new T.MeshBasicMaterial({color:col}));bar.position.set(x,g3d.TOPY+0.24+dy,z);bar.rotation.y=rot;g3d.markGroup.add(bar);}));}
    // forbidden points (only when black is to move, human's turn)
    if(renjuOn && turn===1 && !over && !review){
      forbiddenPoints(board).forEach(([r,c])=>{
        const {x,z}=g3d.toXZ(r,c);
        const mkX=(rot)=>{const bar=new T.Mesh(new T.BoxGeometry(0.5,0.03,0.09),new T.MeshBasicMaterial({color:acol('bad',0xe23b3b)}));bar.position.set(x,0.14,z);bar.rotation.y=rot;g3d.markGroup.add(bar);};
        mkX(Math.PI/4);mkX(-Math.PI/4);
      });
    }
  }
  function addRing(r,c,color){
    const T=g3d.THREE;const {x,z}=g3d.toXZ(r,c);
    g3d.glowRing(x,z,color,{size:1.45});
    if(board&&board[r][c])g3d.glowRing(x,z,color,{disc:true,size:.34,y:g3d.TOPY+0.205,a:1,k:2.2,pulse:false});
  }
  function startPulse(){/* handled by shared animate loop */}
  function place(r,c){
    history.push({r,c,turn});
    const wasMe = turn;
    board[r][c]=turn;lastMove=[r,c];hintCell=null;
    if(!replaying)SFX.place();
    const w=winnerAt(board,r,c);
    if(!replaying)draw();
    // Phase 3: 착수 파동·미세 히트 + 위협/승부처 배지 + AI 감정 반응
    if(!replaying){
      try{
        const col=wasMe, thr=threatAt(r,c,col);
        const {x,z}=g3d.toXZ(r,c);
        if(g3d.zing)g3d.zing(x,z,col===1?0xffe2a0:0xbfe0ff, thr>=2?1.1:0.82);
        if(window.Feel){
          Feel.update({plies:history.length, crisis: isCPU()&&col===2&&thr>=2});
          if(thr>=2&&!w){
            if(col===1&&isCPU()){ Feel.threat('승부처!'); Feel.combo('good'); window.Characters&&Characters.react&&Characters.react('shock'); }
            else if(col===2&&isCPU()){ Feel.threat('위협!'); window.Characters&&Characters.react&&Characters.react('clutch'); }
          } else if(thr===1&&col===1&&isCPU()){ Feel.combo('good'); }
        }
      }catch(e){}
    }
    if(w){over=true;endGame(w);return;}
    if(history.length>=SIZE*SIZE){over=true;banner('무승부');SFX.draw();emit({result:'draw'});try{window.Feel&&Feel.end(false);}catch(e){}if(mode==='arcade')setTimeout(showStageEnd,700);return;}
    if(mode==='puzzle'&&wasMe===1&&blackMoves()>=puzzle.limit){over=true;turn=2;status();endPuzzle(false,'수 제한');return;}
    turn=turn===1?2:1;
    if(mode==='mail'&&!replaying){mail.locked=true;status();try{mail.hook&&mail.hook({moves:exportMoves(),over:false});}catch(e){}return;}
    status();
    if(!replaying){try{window.Resume&&Resume.touch();}catch(e){}}
    if(!over&&isCPU()&&turn===2){if(quickSkipTake())return;setTimeout(cpuTurn,mode==='puzzle'?420:250);}
  }
  // ---- 대국 저장·이어하기: 수순만 남기고 복원할 때 수순을 다시 둔다 ----
  function resumeState(){
    if(!mode||!board||over||review||mode==='puzzle'||mode==='mail')return null;
    const moves=history.filter(h=>!h.pre).map(h=>[h.r,h.c]);
    if(!moves.length)return null;
    return {g:'omok',mode,level,stage,renju:renjuOn,moves};
  }
  function resume(s){
    if(!s||s.g!=='omok'||!Array.isArray(s.moves))return false;
    start(s.mode,s.level);stage=s.stage||0;renjuOn=s.renju!==false;
    const rb=document.getElementById('omokRenjuBtn');if(rb)rb.textContent=renjuOn?'금수 ON':'금수 OFF';
    replaying=true;
    try{for(const m of s.moves){if(over)break;if(!inB(m[0],m[1])||board[m[0]][m[1]])break;place(m[0],m[1]);}}
    finally{replaying=false;}
    draw();status();
    if(!over&&isCPU()&&turn===2)setTimeout(cpuTurn,450);
    try{window.Resume&&Resume.touch();}catch(e){}
    return true;
  }
  // ---- 기권(항복) ----
  function resign(){
    if(!board||over)return;
    if(mode==='puzzle'){banner('문제 풀이 중에는 기권할 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1500);return;}
    if(mode==='mail'){banner('친구 대국에서는 기권할 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1500);return;}
    const who=window.Meta&&Meta.NAME?Meta.NAME:'오목';
    if(!window.Meta||!Meta.modal){doResign();return;}
    Meta.modal({icon:'🏳️',kicker:who,title:'기권할까요?',sub:'지금 항복하면 이 판은 패배로 기록되고 대국 기록에 반영돼요.',
      actions:[{label:'계속 두기',fn:()=>{}},{label:'기권하기',fn:doResign}]});
  }
  function doResign(){
    if(over)return;
    over=true;review=null;hintCell=null;badCell=null;
    document.getElementById('omokStageEnd').style.display='none';
    banner('기권 — 항복했어요');
    try{SFX.lose();}catch(e){}
    try{window.Feel&&Feel.end(false);}catch(e){}
    emit({result:mode==='pvp'?'pvp':'lose',resign:true});
    if(mode==='arcade'){lastCleared=false;setTimeout(showStageEnd,700);}
    try{window.Resume&&Resume.clear();}catch(e){}
    document.getElementById('omokStatus').textContent='기권 — 항복';
    draw();
  }
  // CPU strength: search depth, randomness, VCF (forced-four) reading and thinking time
  function aiConfig(){
    if(mode==='puzzle')return {maxDepth:4,noise:0,K:10,vcf:true,ms:700};   // defend as well as possible
    if(mode==='arcade'||level>10){const t=Math.max(1,Math.min(10,level>10?level-10:stage||1));
      return {maxDepth:[0,1,1,1,2,2,2,3,4,6,8][t],noise:[0,500,400,300,200,80,0,0,0,0,0][t],K:8,vcf:t>=7,blind:[0,.5,.38,.28,.19,.12,.06,0,0,0,0][t],ms:[0,250,250,250,350,400,500,700,900,1100,1400][t]};}
    return [null,{maxDepth:1,noise:500,K:8,vcf:false,blind:.35,ms:250},{maxDepth:2,noise:0,K:10,vcf:false,ms:500},{maxDepth:8,noise:0,K:8,vcf:true,ms:1300}][level];
  }
  // 생각하는 동안 무르기를 하고 바로 다시 두면 수순 길이가 같아져서, 무르기 전 판을 보고 낸 답이 그대로 놓이던 문제 → 무를 때마다 번호를 올려 예전 답을 버린다
  let thinkGen=0;
  async function engineMove(col,cfg){
    const bref=board,n0=history.length,g0=thinkGen;
    const res=await OmokAI.run('move',Object.assign({board:[].concat(...board),toPlay:col,renju:renjuOn},cfg));
    if(g0!==thinkGen||board!==bref||history.length!==n0||over)return null;   // undone / restarted meanwhile
    if(!res||res.error||res.move<0)return null;
    const r=(res.move/SIZE)|0,c=res.move%SIZE;
    if(board[r][c]||(col===1&&isForbidden(board,r,c)))return null;
    return [r,c];
  }
  async function cpuTurn(){
    if(over||!board||turn!==2)return;
    const n0=history.length,bref=board,g0=thinkGen;
    let m=await engineMove(2,aiConfig());
    if(g0!==thinkGen||over||board!==bref||history.length!==n0||turn!==2)return;
    if(!m)m=aiMove(board,2,3);                                            // fallback: quick heuristic
    if(m)place(m[0],m[1]);
  }
  async function hint(){
    if(over||!board)return;
    if(isCPU()&&turn===2)return; // not your turn
    if(mode==='puzzle'){banner('문제에서는 힌트를 쓸 수 없어요');setTimeout(()=>{if(!over)hideBanner();},1400);return;}
    const me=turn,n0=history.length,g0=thinkGen;
    banner('💡 수를 읽는 중…');
    const m=await engineMove(me,{maxDepth:8,noise:0,K:8,vcf:true,ms:900});
    if(g0!==thinkGen||over||history.length!==n0){hideBanner();return;}
    if(!m){hideBanner();return;}
    if(m){hintCell=m;draw();startPulse();SFX.select();banner('💡 추천: '+String.fromCharCode(65+m[1])+(SIZE-m[0]));
      setTimeout(()=>{if(!over)hideBanner();},2000);}
  }
  function blackMoves(){let n=0;for(const h of history)if(h.turn===1&&!h.pre)n++;return n;}
  function endPuzzle(solved,why){
    const n=blackMoves();
    if(solved){banner('정답! '+n+'수 만에 이겼어요 🎉');SFX.win();}
    else{banner(why==='수 제한'?puzzle.limit+'수 안에 이기지 못했어요':'백이 이겼어요… 다시 도전!');SFX.lose();}
    const cb=puzzle&&puzzle.onEnd; if(cb)setTimeout(()=>cb({solved,moves:n}),solved?900:700);
  }
  function endGame(w){
    // in cpu/arcade/puzzle the human is black(1); win if human won
    const humanWon = mode==='mail'?(w===mail.color):(w===1);
    if(mode==='puzzle'){status();endPuzzle(humanWon,humanWon?'':'lost');return;}
    if(!(mode==='mail'&&replaying))emit({result:humanWon?'win':'lose',winner:w});
    try{window.Feel&&Feel.end(humanWon);}catch(e){}
    if(mode==='arcade'){
      lastCleared = humanWon;
      if(humanWon){
        if(stage>=stageCleared)stageCleared=Math.min(10,stage+1);
        const plies=history.length;if(stageBest[stage]===undefined||plies<stageBest[stage])stageBest[stage]=plies;saveProgress();
        banner('스테이지 '+stage+' 클리어! ⭐');SFX.win();
      } else {banner('스테이지 '+stage+' 실패… 다시 도전! ✊');SFX.lose();}
      setTimeout(showStageEnd,700);
    } else {
      banner((w===1?'흑':'백')+' 승리! 🏆');
      if(mode==='cpu'||mode==='mail'){ humanWon?SFX.win():SFX.lose(); } else { SFX.win(); }
      if(mode==='mail'&&!replaying){try{mail.hook&&mail.hook({moves:exportMoves(),over:true,won:humanWon});}catch(e){}}
    }
  }
  function status(){
    let t;
    if(mode==='mail')t = over?'대국 종료':turn===mail.color?(mail.locked?'친구에게 수를 보내 주세요':'내 차례 ('+(mail.color===1?'흑':'백')+')'):'친구 차례 — 수를 기다리는 중';
    else if(mode==='puzzle')t = over?'문제 종료':turn===1?'당신(흑) 차례 · '+(puzzle.limit-blackMoves())+'수 남음':'CPU가 막는 중…';
    else if(mode==='arcade')t = turn===1?'스테이지 '+stage+' · 당신(흑)':'CPU 생각 중…';
    else t = (mode==='cpu')?(turn===1?'당신(흑) 차례':'CPU 생각 중…'):(turn===1?'흑 차례':'백 차례');
    document.getElementById('omokStatus').textContent=t;
  }
  function banner(t){const b=document.getElementById('omokWin');b.textContent=t;b.style.display='block';}
  function hideBanner(){document.getElementById('omokWin').style.display='none';}
  // ---- 칼퇴 찬스 '결재 반려' (부장님 출장 중!) — CPU의 한 턴을 그냥 넘긴다 ----
  let quickSkipArm=false;
  function quickPassBanner(){
    banner('👔 부장님 출장 중! 이번 턴은 그냥 넘어갑니다');
    try{if(SFX.select)SFX.select();}catch(e){}
    setTimeout(()=>{if(!over)hideBanner();},1800);
  }
  function quickSkipTake(){                       // 돌을 둔 직후 CPU 차례가 됐을 때 한 번만
    if(!quickSkipArm||replaying)return false;
    quickSkipArm=false;turn=1;hintCell=null;draw();status();quickPassBanner();return true;
  }
  function quickPass(){                          // 찬스 버튼에서 부른다
    if(over||!board||!isCPU()||mode==='puzzle'||mode==='mail')return false;
    if(turn===2){turn=1;hintCell=null;draw();status();quickPassBanner();return true;}
    quickSkipArm=true;return true;
  }

  function paintLadder(){
    const grid=document.getElementById('omokStageGrid');if(!grid)return;
    const box=document.getElementById('omokStages');if(box)box.classList.remove('hidden');
    document.getElementById('omokProgress').textContent='· '+stageCleared+'단계 도전 중';
    grid.innerHTML='';
    for(let s=1;s<=10;s++){
      const cell2=document.createElement('div');
      cell2.className='scell'+(s<stageCleared||stageBest[s]!==undefined?' cleared':'');
      const lv=stageLevel(s);const lvName=lv===1?'초급':lv===2?'중급':'고급';
      const rec=stageBest[s]!==undefined?(stageBest[s]+'수'):lvName;
      cell2.innerHTML=s+'<small>'+rec+'</small>';
      cell2.onclick=()=>startStage(s);
      grid.appendChild(cell2);
    }
  }
  function openSetup(){try{window.Feel&&Feel.reset();}catch(e){}document.getElementById('omokSetup').classList.remove('hidden');document.getElementById('omokDiff').classList.add('hidden');document.getElementById('omokStageEnd').style.display='none';paintLadder();}
  function chooseCPU(){document.getElementById('omokDiff').classList.remove('hidden');}
  function openStages(){document.getElementById('omokDiff').classList.add('hidden');paintLadder();}
  function startStage(s){if(window.StoryGate&&!window.StoryGate(s,()=>startStage(s)))return;stage=s;start('arcade',stageLevel(s));}
  function showStageEnd(){
    const el=document.getElementById('omokStageEnd');el.innerHTML='';
    if(lastCleared && stage<10){const nx=document.createElement('button');nx.textContent='다음 스테이지 ▶';nx.onclick=()=>{el.style.display='none';startStage(stage+1);};el.appendChild(nx);}
    const rp=document.createElement('button');rp.className='ghost';rp.textContent='다시 하기';rp.onclick=()=>{el.style.display='none';startStage(stage);};el.appendChild(rp);
    const mn=document.createElement('button');mn.className='ghost';mn.textContent='스테이지 선택';mn.onclick=()=>{el.style.display='none';openSetup();openStages();};el.appendChild(mn);
    el.style.display='flex';
  }
  function startPuzzle(flat,limit,onEnd){
    if(!g3d)setupCanvas();puzzle={flat:flat.slice(),limit,onEnd};mode='puzzle';level=3;board=empty();history=[];
    flat.forEach((v,i)=>{if(v){board[(i/SIZE)|0][i%SIZE]=v;history.push({r:(i/SIZE)|0,c:i%SIZE,turn:v,pre:true});}});
    turn=1;over=false;lastMove=null;hintCell=null;hideBanner();renjuOn=true;
    const rb=document.getElementById('omokRenjuBtn');if(rb)rb.textContent='금수 ON';
    document.getElementById('omokSetup').classList.add('hidden');document.getElementById('omokStageEnd').style.display='none';
    draw();status();banner('흑으로 '+limit+'수 안에 이기세요');setTimeout(()=>{if(!over&&blackMoves()===0)hideBanner();},2200);
  }
  function start(m,lv){if(!g3d)setupCanvas();mode=m;level=lv||2;board=empty();turn=1;history=[];over=false;lastMove=null;hintCell=null;badCell=null;review=null;hideBanner();puzzle=null;if(m!=='mail')mail=null;
    document.getElementById('omokSetup').classList.add('hidden');document.getElementById('omokStageEnd').style.display='none';draw();status();
    try{window.Feel&&Feel.start(m, window.Characters?Characters.strength():0);}catch(e){}
    if(m==='cpu'||m==='arcade')try{window.Characters&&Characters.onPlay&&Characters.onPlay();}catch(e){}
    try{window.Resume&&Resume.touch();}catch(e){}}
  function restart(){if(!mode){openSetup();return;} if(mode==='mail')return; if(mode==='puzzle')startPuzzle(puzzle.flat,puzzle.limit,puzzle.onEnd); else if(mode==='arcade')startStage(stage); else start(mode,level);}
  function undo(){if(review)return;thinkGen++;
    if(mode==='mail'){ // only the move you haven't sent yet can be taken back
      const h=history[history.length-1];
      if(!mail.locked||over||!h||h.turn!==mail.color)return;
      history.pop();board[h.r][h.c]=0;turn=mail.color;mail.locked=false;
      lastMove=history.length?[history[history.length-1].r,history[history.length-1].c]:null;
      try{mail.hook&&mail.hook({moves:exportMoves(),over:false,undo:true});}catch(e){}
      draw();status();return;}
    if(over)hideBanner();document.getElementById('omokStageEnd').style.display='none';if(!history||!history.length)return;over=false;hintCell=null;
    const cpu=isCPU();let h;
    if(history[history.length-1].pre)return;
    do{h=history.pop();board[h.r][h.c]=0;}while(cpu&&h.turn!==1&&history.length&&!history[history.length-1].pre);
    lastMove=history.length?[history[history.length-1].r,history[history.length-1].c]:null;
    turn = isCPU()?1:(history.length%2===0?1:2);
    draw();startPulse();status();try{window.Resume&&Resume.touch();}catch(e){}}
  let replaying=false;
  function exportMoves(){return history.filter(h=>!h.pre).map(h=>h.r*SIZE+h.c);}
  // open a 친구 대국 from its move list; myColor 1 (흑) or 2 (백)
  function startMail(moves,myColor,hook){
    mail={color:myColor,locked:false,hook};start('mail',2);renjuOn=true;
    replaying=true;
    try{for(const m of moves){if(over)break;const r=(m/SIZE)|0,c=m%SIZE;if(!inB(r,c)||board[r][c])break;place(r,c);}}
    finally{replaying=false;}
    mail.locked=!over&&turn!==myColor;
    draw();status();
    if(over){const w=history.length?board[history[history.length-1].r][history[history.length-1].c]:0;banner((w===1?'흑':'백')+' 승리! 🏆');}
  }
  // ---- 복기: positions for the analyser, and showing an earlier position on the board ----
  function reviewData(){
    const me=mode==='mail'?mail.color:1;const out=[];const b=empty();
    for(const h of history){ if(h.pre){b[h.r][h.c]=h.turn;continue;}
      out.push({board:[].concat(...b),toPlay:h.turn,played:h.r*SIZE+h.c,mine:h.turn===me});b[h.r][h.c]=h.turn;}
    return {game:'omok',me,mode,moves:out};
  }
  function showReview(i,best,played,withLast){ // position before move i of reviewData().moves
    if(!review)review={board:board.map(r=>r.slice()),lastMove,hintCell};
    const d=reviewData().moves[i];if(!d)return;
    board=empty();d.board.forEach((v,k)=>{if(v)board[(k/SIZE)|0][k%SIZE]=v;});
    const pv=withLast&&i>0?reviewData().moves[i-1].played:-1;
    lastMove=pv>=0?[(pv/SIZE)|0,pv%SIZE]:null;hintCell=best>=0?[(best/SIZE)|0,best%SIZE]:null;badCell=played>=0?[(played/SIZE)|0,played%SIZE]:null;draw();
  }
  function endReview(){if(!review)return;board=review.board;lastMove=review.lastMove;hintCell=null;badCell=null;review=null;draw();}
  function markHint(m){if(m===-2){hintCell=null;draw();return;}if(m<0)return;hintCell=[(m/SIZE)|0,m%SIZE];draw();}
  return {markHint,flip:(v)=>{if(g3d&&g3d.setFlip)g3d.setFlip(!!v);},ensure,openSetup,startCpu:(lv)=>start('cpu',lv),startStage,startPuzzle,startMail,exportMoves,reviewData,showReview,endReview,quickPass,pick,board:()=>board&&board.map(r=>r.slice()),onEnd:(f)=>{endHook=f;},state:()=>({mode,level,stage,over,turn,plies:history?history.length:0,mail:mail&&{color:mail.color,locked:mail.locked}}),resumeState,resume,resign,chooseCPU,openStages,hint,start,restart,undo,zoom:(d)=>g3d&&g3d.zoom(d*1.2),resetView:()=>{if(g3d){g3d.resetView();const b=document.getElementById("omok2dBtn");if(b)b.textContent="2D 보기";}},toggle2D:()=>{if(!g3d)return;const on=g3d.toggle2D();const b=document.getElementById("omok2dBtn");if(b)b.textContent=on?"3D 보기":"2D 보기";},setActive:(v)=>g3d&&g3d.setActive(v),toggleRenju:()=>{renjuOn=!renjuOn;const b=document.getElementById("omokRenjuBtn");if(b)b.textContent=renjuOn?"금수 ON":"금수 OFF";draw();}};
})();
