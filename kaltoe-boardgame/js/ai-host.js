/* ===== Shared AI worker host — CPU thinking runs off the main thread ===== */
// Builds a Web Worker from a plain function (through a Blob, so it also works when the file is
// opened straight from disk). If Workers are unavailable or fail, the same code runs in-thread.
function makeAIWorker(workerFn){
  let w=null, local=null, inThread=false, seq=0;
  const pending=new Map();                       // id -> {resolve,msg}
  function deliver(d){const p=pending.get(d.id);if(p){pending.delete(d.id);p.resolve(d.result);}}
  function startLocal(){
    inThread=true;
    local={postMessage:(d)=>setTimeout(()=>deliver(d),0)};
    workerFn(local);
    pending.forEach(p=>{p.msg.inThread=true;setTimeout(()=>local.onmessage({data:p.msg}),0);});
  }
  function startWorker(){
    try{
      const url=URL.createObjectURL(new Blob(['('+workerFn.toString()+')(self);'],{type:'text/javascript'}));
      w=new Worker(url);
      w.onmessage=e=>deliver(e.data);
      w.onerror=e=>{try{e.preventDefault();}catch(_){} if(w){w.terminate();w=null;} if(!local)startLocal();};
    }catch(e){ w=null; startLocal(); }
  }
  startWorker();
  return {
    run(type,payload){
      const id=++seq, msg=Object.assign({id,type,inThread},payload);
      return new Promise(resolve=>{
        pending.set(id,{resolve,msg});
        if(w) w.postMessage(msg);
        else { msg.inThread=true; setTimeout(()=>local.onmessage({data:msg}),0); }
      });
    },
    // drop in-flight work (after undo/restart) so a stale search can't delay the next request
    cancel(){ pending.clear(); if(w){ w.terminate(); w=null; startWorker(); } },
    get busy(){ return pending.size>0; },
    get inThread(){ return inThread; }
  };
}

/* ===== Omok engine (runs inside the worker) — pattern threats + VCF + alpha-beta ===== */
// Self-contained. 15×15, 1 = black (renju-restricted when renju is on), 2 = white.
function OmokWorker(self){
  const N=15,NN=225,B=new Int8Array(NN),DIRS=[[0,1],[1,0],[1,1],[1,-1]];
  let renju=true;
  const inB=(r,c)=>r>=0&&r<N&&c>=0&&c<N;
  // 줄 하나를 숫자로 담는 그릇: 0 막힘 · 1 내 돌 · 2 빈칸 (가운데는 내 돌로 봅니다)
  // 글자·정규식은 부를 때마다 쓰레기를 만들어서, 한 수 생각할 때 수천 번 도는 이 자리에서는 숫자로만 봅니다.
  const LN=new Int8Array(15);                 // h=5 → 11칸, h=4 → 9칸
  function fillLine(p,dr,dc,me,h){const r=(p/N)|0,c=p%N;
    for(let k=-h;k<=h;k++){const rr=r+dr*k,cc=c+dc*k;
      LN[k+h]=!inB(rr,cc)?0:k===0?1:(B[rr*N+cc]===me?1:B[rr*N+cc]===0?2:0);}}
  function runAt(p,dr,dc,me){const r=(p/N)|0,c=p%N;let n=1;
    for(let k=1;inB(r+dr*k,c+dc*k)&&B[(r+dr*k)*N+c+dc*k]===me;k++)n++;
    for(let k=1;inB(r-dr*k,c-dc*k)&&B[(r-dr*k)*N+c-dc*k]===me;k++)n++;return n;}
  // ---- renju forbidden points (same simplified rule set the game uses) ----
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
  function forbidden(p){if(!renju||B[p])return false;let fours=0,threes=0,over=false,five=false;
    for(const[dr,dc]of DIRS){const run=runAt(p,dr,dc,1);
      if(run>=6)over=true;if(run===5)five=true;
      fillLine(p,dr,dc,1,6);const k=lineKind();
      if(k===3)threes++;else fours+=k;}
    if(five)return false;return over||fours>=2||threes>=2;}
  // ---- shape of one direction once a stone of `me` sits on p: 6 five … 1 two ----
  // (예전에는 11칸짜리 문자열을 만들고 정규식·indexOf 로 찾았는데, 한 수 생각할 때 수만 번 도는 자리라
  //  숫자 그릇(LN)을 돌려 쓰고 숫자로만 비교합니다. 규칙과 답은 같습니다.)
  const FIVE_PAT=[[2,1,1,1,1,2]];                                   // .XXXX.
  const THREE_PATS2=[[2,2,1,1,1,2],[2,1,1,1,2,2],[2,1,1,2,1,2],[2,1,2,1,1,2]];  // ..XXX. .XXX.. .XX.X. .X.XX.
  function matchPat(pat,len,h){for(let pos=h+1-len;pos<=h;pos++){if(pos<0||pos+len>h*2+1)continue;
    let ok=true;for(let k=0;k<len;k++)if(LN[pos+k]!==pat[k]){ok=false;break;}
    if(ok)return true;}return false;}
  function shape(p,dr,dc,me){
    const run=runAt(p,dr,dc,me);
    if(run===5||(run>5&&!(me===1&&renju)))return 6;
    if(run>5)return 0;
    fillLine(p,dr,dc,me,5);
    const h=5;
    if(matchPat(FIVE_PAT[0],6,h))return 5;
    let four=false,three=false,two=false;
    for(let i=h-4;i<=h;i++){let x=0,blocked=false;
      for(let k=0;k<5;k++){const v=LN[i+k];if(v===0){blocked=true;break;}if(v===1)x++;}
      if(blocked)continue;
      if(x===4)four=true;else if(x===3)three=true;else if(x===2)two=true;}
    if(four)return 4;
    for(let t=0;t<4;t++){if(matchPat(THREE_PATS2[t],6,h))return 3;}
    return three?2:two?1:0;}
  const FIVE=1e7,WINNING=1e6;
  function pointScore(p,me){
    if(B[p])return -1;if(me===1&&forbidden(p))return -1;
    let o4=0,f4=0,o3=0,t3=0,t2=0;
    for(const[dr,dc]of DIRS){const s=shape(p,dr,dc,me);
      if(s===6)return FIVE;if(s===5)o4++;else if(s===4)f4++;else if(s===3)o3++;else if(s===2)t3++;else if(s===1)t2++;}
    if(o4||f4>=2||(f4&&o3))return WINNING;
    if(o3>=2)return 1e5;
    const r=(p/N)|0,c=p%N;
    return f4*12000+o3*6000+t3*600+t2*120+(14-Math.abs(r-7)-Math.abs(c-7));}
  function cands(col){const out=[],near=new Uint8Array(NN);let any=false;
    for(let p=0;p<NN;p++)if(B[p]){any=true;const r=(p/N)|0,c=p%N;
      for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const rr=r+dr,cc=c+dc;if(inB(rr,cc))near[rr*N+cc]=1;}}
    if(!any)return [{p:112,a:1,d:0,pri:1}];
    for(let p=0;p<NN;p++){if(!near[p]||B[p])continue;
      const a=pointScore(p,col);if(a<0)continue;
      const d=Math.max(0,pointScore(p,3-col));
      out.push({p,a,d,pri:a+d*0.9});}
    out.sort((x,y)=>y.pri-x.pri);return out;}
  // ---- VCF: win by consecutive fours (the opponent's every reply is forced) ----
  let vNodes=0;
  function fourCompletion(col){for(let p=0;p<NN;p++)if(!B[p]&&pointScore(p,col)===FIVE)return p;return -1;}
  function vcf(col,depth){
    if(depth<=0||++vNodes>20000)return -1;
    const opp=3-col;
    for(let p=0;p<NN;p++){if(B[p])continue;const sc=pointScore(p,col);
      if(sc===FIVE)return p;}
    if(fourCompletion(opp)>=0)return -1;                  // opponent would win first
    const cs=cands(col);
    for(const c of cs){if(c.a<12000)continue;            // only moves that make a four
      B[c.p]=col;
      const block=fourCompletion(col);
      let ok=false;
      if(block<0){B[c.p]=0;continue;}
      if(opp===1&&forbidden(block))ok=true;              // black can't legally block there
      else{B[block]=opp;
        if(pointScore(block,opp)!==FIVE&&!wouldBeFive(block,opp)){ok=vcf(col,depth-1)>=0;}
        B[block]=0;}
      B[c.p]=0;
      if(ok)return c.p;}
    return -1;}
  function wouldBeFive(p,col){for(const[dr,dc]of DIRS){const n=runAt(p,dr,dc,col);if(n===5||(n>5&&!(col===1&&renju)))return true;}return false;}
  // ---- alpha-beta over the top threat moves ----
  let nodes=0,deadline=0,stop=false,K=8;
  const WIN=1e9;
  function negamax(col,depth,a,b,ply){
    if((++nodes&255)===0&&Date.now()>deadline)stop=true;
    const cs=cands(col);if(!cs.length)return 0;
    if(cs[0].a===FIVE||cs.some(c=>c.a===FIVE))return WIN-ply;
    const threats=cs.filter(c=>c.d===FIVE);
    if(threats.length>=2)return -(WIN-ply-1);
    if(depth<=0||stop){let my=0,op=0;for(const c of cs){if(c.a>my)my=c.a;if(c.d>op)op=c.d;}
      if(my>=WINNING&&!threats.length)return WIN/2-ply;
      return my-op*0.7;}
    const list=threats.length?threats:cs.slice(0,K);
    let best=-WIN*2;
    for(const c of list){B[c.p]=col;const v=-negamax(3-col,depth-1,-b,-a,ply+1);B[c.p]=0;
      if(v>best)best=v;if(v>a)a=v;if(a>=b)break;if(stop)break;}
    return best;}
  function think(d){
    B.set(d.board);renju=d.renju;const col=d.toPlay;nodes=0;vNodes=0;stop=false;K=d.K||8;
    const t0=Date.now();deadline=t0+(d.inThread?Math.min(d.ms,700):d.ms);
    const cs=cands(col);if(!cs.length)return {move:-1};
    const win=cs.find(c=>c.a===FIVE);if(win)return {move:win.p,why:'five'};
    const threats=cs.filter(c=>c.d===FIVE);if(threats.length)return {move:threats[0].p,why:'block'};
    // 낮은 단계의 '한눈팔기': 가끔 상대의 삼·사 준비를 못 보고 제 모양만 키운다(다섯을 막는 수는 늘 둔다).
    // 예전에는 1~5단계가 모두 위협을 하나도 놓치지 않아서 서로 실력 차이가 없었고, 처음 두는 사람이 이기기 어려웠다.
    if(d.blind>0&&Math.random()<d.blind){
      const own=cs.slice().sort((x,y)=>y.a-x.a).slice(0,10);
      return {move:own[(Math.random()*own.length)|0].p,why:'blind'};}
    if(d.vcf){const v=vcf(col,12);if(v>=0)return {move:v,why:'vcf'};}
    const wn=cs.find(c=>c.a>=WINNING);if(wn)return {move:wn.p,why:'open4'};
    const block4=cs.find(c=>c.d>=WINNING);if(block4)return {move:block4.p,why:'block4'};
    if(d.noise>0){ // easy: blunder only among quiet moves, never past a four or an open three
      const sharp=cs.filter(c=>c.a>=12000||c.d>=12000);
      const pool=sharp.length?sharp:cs.slice(0,6);
      const top=pool[0].pri;
      const band=pool.filter(c=>top-c.pri<=Math.min(d.noise,700));
      const pick=band[(Math.random()*band.length)|0]||pool[0];
      return {move:pick.p,why:'easy'};}
    let order=cs.slice(0,K),best=order[0],depthDone=0;
    for(let depth=1;depth<=d.maxDepth;depth++){
      let a=-WIN*2,cand=order[0],sc=-WIN*2;const vals=new Map();
      for(const c of order){B[c.p]=col;const v=-negamax(3-col,depth-1,-WIN*2,-a,1);B[c.p]=0;if(stop)break;
        vals.set(c,v);if(v>sc){sc=v;cand=c;}if(v>a)a=v;}
      if(stop&&depth>1)break;
      best=cand;depthDone=depth;
      order=order.slice().sort((x,y)=>(vals.get(y)??-WIN*3)-(vals.get(x)??-WIN*3));
      if(sc>=WIN/2)break;
      if(Date.now()-t0>(deadline-t0)*0.45)break;}
    return {move:best.p,depth:depthDone,nodes,why:'search'};}
  self.onmessage=(e)=>{const d=e.data;let result;
    try{result=think(d);}catch(err){result={error:String(err&&err.message||err)};}
    self.postMessage({id:d.id,result});};
}
/* ===== Janggi engine (runs inside the worker) — iterative deepening alpha-beta ===== */
// Self-contained. Squares r*9+c (10 rows × 9 cols). Pieces: 1 K,2 A,3 E,4 H,5 R,6 C,7 P; +8 = 'b' (top side).
// Move rules mirror the game's own moves(): palace diagonals, cannon screens, horse/elephant legs.
function JanggiWorker(self){
  const R=10,C=9,B=new Int8Array(90);let side=0;
  const VAL=[0,0,300,300,500,1300,700,200];
  const inB=(r,c)=>r>=0&&r<R&&c>=0&&c<C;
  const PAL=[[[0,3],[0,5],[2,3],[2,5],[1,4]],[[7,3],[7,5],[9,3],[9,5],[8,4]]];
  const isPal=(pts,r,c)=>pts.some(p=>p[0]===r&&p[1]===c);
  const inPalace=(r,c,top)=>c>=3&&c<=5&&(top?r<=2:r>=7);
  const palDiag=(r,c,rr,cc)=>Math.abs(r-rr)===1&&Math.abs(c-cc)===1&&PAL.some(pts=>isPal(pts,r,c)&&isPal(pts,rr,cc));
  const HLEG=[[-1,0,-2,-1],[-1,0,-2,1],[1,0,2,-1],[1,0,2,1],[0,-1,-1,-2],[0,-1,1,-2],[0,1,-1,2],[0,1,1,2]];
  const ELEG=[[-1,0,-3,-2,-1,-1],[-1,0,-3,2,-1,1],[1,0,3,-2,1,-1],[1,0,3,2,1,1],[0,-1,-2,-3,-1,-1],[0,-1,2,-3,1,-1],[0,1,-2,3,-1,1],[0,1,2,3,1,1]];
  const ORTH=[[1,0],[-1,0],[0,1],[0,-1]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]];
  // pseudo-legal destinations for the piece on square s, pushed as s|to<<7
  function pieceMoves(s,out){
    const p=B[s],r=(s/9)|0,c=s%9,me=p&8,t=p&7,top=me===8;
    const land=(rr,cc)=>{if(!inB(rr,cc))return;const q=B[rr*9+cc];if(!q||(q&8)!==me)out.push(s|(rr*9+cc)<<7);};
    if(t===1||t===2){
      for(const[dr,dc]of ORTH){const rr=r+dr,cc=c+dc;if(inPalace(rr,cc,top))land(rr,cc);}
      for(const[dr,dc]of DIAG){const rr=r+dr,cc=c+dc;if(inPalace(rr,cc,top)&&palDiag(r,c,rr,cc))land(rr,cc);}
    } else if(t===7){const f=top?1:-1;land(r+f,c);land(r,c-1);land(r,c+1);
      for(const dc of[-1,1]){const rr=r+f,cc=c+dc;if(inB(rr,cc)&&palDiag(r,c,rr,cc))land(rr,cc);}
    } else if(t===5){
      for(const[dr,dc]of ORTH){let rr=r+dr,cc=c+dc;while(inB(rr,cc)){const q=B[rr*9+cc];if(!q)out.push(s|(rr*9+cc)<<7);else{if((q&8)!==me)out.push(s|(rr*9+cc)<<7);break;}rr+=dr;cc+=dc;}}
      for(const pts of PAL){if(!isPal(pts,r,c))continue;
        for(const[dr,dc]of DIAG){let rr=r+dr,cc=c+dc;while(isPal(pts,rr,cc)){const q=B[rr*9+cc];if(!q)out.push(s|(rr*9+cc)<<7);else{if((q&8)!==me)out.push(s|(rr*9+cc)<<7);break;}rr+=dr;cc+=dc;}}}
    } else if(t===4){for(const[br,bc,dr,dc]of HLEG)if(inB(r+br,c+bc)&&!B[(r+br)*9+c+bc])land(r+dr,c+dc);
    } else if(t===3){for(const[sr,sc,dr,dc,mr,mc]of ELEG){
        if(!inB(r+sr,c+sc)||B[(r+sr)*9+c+sc])continue;if(!inB(r+sr+mr,c+sc+mc)||B[(r+sr+mr)*9+c+sc+mc])continue;land(r+dr,c+dc);}
    } else if(t===6){
      for(const[dr,dc]of ORTH){let rr=r+dr,cc=c+dc,screen=false;
        while(inB(rr,cc)){const q=B[rr*9+cc];
          if(!screen){if(q){if((q&7)===6)break;screen=true;}}
          else{if(!q)out.push(s|(rr*9+cc)<<7);else{if((q&8)!==me&&(q&7)!==6)out.push(s|(rr*9+cc)<<7);break;}}
          rr+=dr;cc+=dc;}}
      for(const pts of PAL){const k=pts.findIndex((p,i)=>i<4&&p[0]===r&&p[1]===c);if(k<0)continue;
        const mid=B[pts[4][0]*9+pts[4][1]];if(!mid||(mid&7)===6)continue;
        const rr=2*pts[4][0]-r,cc=2*pts[4][1]-c,q=B[rr*9+cc];
        if(!q||((q&8)!==me&&(q&7)!==6))out.push(s|(rr*9+cc)<<7);}
    }
  }
  function genAll(col,out){for(let s=0;s<90;s++){const p=B[s];if(p&&(p&8)===col)pieceMoves(s,out);}return out;}
  function kingSq(col){for(let s=0;s<90;s++)if(B[s]===(col|1))return s;return -1;}
  const tmp=[];
  function attacked(sq,by){for(let s=0;s<90;s++){const p=B[s];if(!p||(p&8)!==by)continue;tmp.length=0;pieceMoves(s,tmp);
      for(let i=0;i<tmp.length;i++)if((tmp[i]>>7)===sq)return true;}return false;}
  function facing(){const a=kingSq(0),b=kingSq(8);if(a<0||b<0||a%9!==b%9)return false;
    for(let s=Math.min(a,b)+9;s<Math.max(a,b);s+=9)if(B[s])return false;return true;}
  function illegalFor(col){const k=kingSq(col);return k<0||attacked(k,col^8)||facing();}
  const ST=[];
  function make(m){const f=m&127,t=m>>7;ST.push(B[t]);B[t]=B[f];B[f]=0;side^=8;}
  function unmake(m){const f=m&127,t=m>>7;side^=8;B[f]=B[t];B[t]=ST.pop();}
  function evaluate(){let s=0,n=0;for(let i=0;i<90;i++)if(B[i])n++;
    for(let i=0;i<90;i++){const p=B[i];if(!p)continue;const t=p&7,top=(p&8)===8,r=(i/9)|0,c=i%9;
      let v=VAL[t];
      const adv=top?r:9-r;                               // rows advanced from own back rank
      if(t===7){v+=adv>=5?40+(adv-5)*25:0;if(adv>=7&&c>=3&&c<=5)v+=40;}
      else if(t===6)v+=(n-16)*8;                          // cannons need screens: worth more with a crowded board
      else if(t===4)v+=(n<20?40:0)+(c>=2&&c<=6?15:0);
      else if(t===5)v+=adv>=4?30:0;
      else if(t===2)v+=20;
      s+=top?-v:v;}
    return side===0?s:-s;}
  let nodes=0,deadline=0,stop=false;const KILL=[];
  function order(ms,ply,best){const sc=ms.map(m=>{if(m===best)return 1e9;const cap=B[m>>7];
      if(cap)return 1e6+VAL[cap&7]*10-VAL[B[m&127]&7];
      return (KILL[ply]&&(KILL[ply][0]===m||KILL[ply][1]===m))?5e5:0;});
    const idx=ms.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]);return idx.map(i=>ms[i]);}
  function quiesce(a,b,ply){
    if((++nodes&1023)===0&&Date.now()>deadline)stop=true;
    const stand=evaluate();if(stand>=b)return stand;if(stand>a)a=stand;if(ply>12)return stand;
    const caps=genAll(side,[]).filter(m=>B[m>>7]);
    for(const m of order(caps,ply,0)){if((B[m>>7]&7)===1)return 90000;   // general can be taken: winning
      make(m);if(illegalFor(side^8)){unmake(m);continue;}
      const v=-quiesce(-b,-a,ply+1);unmake(m);if(stop)return a;if(v>=b)return v;if(v>a)a=v;}
    return a;}
  const MATE=100000;
  function search(d,a,b,ply){
    if((++nodes&1023)===0&&Date.now()>deadline)stop=true;
    if(stop)return 0;
    if(d<=0)return quiesce(a,b,ply);
    const ms=order(genAll(side,[]),ply,0);let legal=0,best=-MATE*2;
    for(const m of ms){make(m);if(illegalFor(side^8)){unmake(m);continue;}legal++;
      const v=-search(d-1,-b,-a,ply+1);unmake(m);if(stop)return 0;
      if(v>best)best=v;
      if(v>a){a=v;if(a>=b){if(!B[m>>7]){KILL[ply]=KILL[ply]||[0,0];if(KILL[ply][0]!==m){KILL[ply][1]=KILL[ply][0];KILL[ply][0]=m;}}break;}}}
    if(!legal){                                           // 장군이면 외통, 아니면 한 수 쉼(장기는 둘 곳이 없다고 지지 않는다)
      if(illegalFor(side)||ply>40)return -MATE+ply;
      side^=8;const v=-search(d-1,-b,-a,ply+1);side^=8;return v;}
    return best;}
  function think(d){
    B.set(d.board);side=d.side;ST.length=0;KILL.length=0;nodes=0;stop=false;
    const ms0=[];for(const m of genAll(side,[])){make(m);if(!illegalFor(side^8))ms0.push(m);unmake(m);}
    if(!ms0.length){const mate=illegalFor(side);return {move:-1,mate,score:mate?-MATE:evaluate()};}
    const t0=Date.now();deadline=t0+(d.inThread?Math.min(d.ms,700):d.ms);
    if(d.noise>0){const sc=[];for(const m of ms0){make(m);sc.push(-search(Math.max(0,d.maxDepth-1),-MATE*2,MATE*2,1)+Math.random()*d.noise);unmake(m);}
      let bi=0;sc.forEach((v,i)=>{if(v>sc[bi])bi=i;});return {move:ms0[bi],depth:d.maxDepth};}
    let ms=order(ms0,0,0),best=ms[0],depthDone=0,bestScore=0;
    for(let depth=1;depth<=d.maxDepth;depth++){
      let a=-MATE*2,cand=ms[0],cs=-MATE*2;
      for(const m of ms){make(m);const v=-search(depth-1,-MATE*2,-a,1);unmake(m);if(stop)break;if(v>cs){cs=v;cand=m;}if(v>a)a=v;}
      if(stop&&depth>1)break;
      best=cand;bestScore=cs;depthDone=depth;ms=order(ms,0,best);
      if(cs>MATE-1000)break;
      if(Date.now()-t0>(deadline-t0)*0.45)break;
    }
    return {move:best,score:bestScore,depth:depthDone,nodes};}
  function legalList(d){B.set(d.board);side=d.side;const out=[];for(const m of genAll(side,[])){make(m);if(!illegalFor(side^8))out.push(m);unmake(m);}return out;}
  self.onmessage=(e)=>{const d=e.data;let result;
    try{result=d.type==='legal'?{moves:legalList(d)}:think(d);}catch(err){result={error:String(err&&err.message||err)};}
    self.postMessage({id:d.id,result});};
}
/* ===== Othello engine (runs inside the worker) — greedy · weight table · alpha-beta + mobility/stability ===== */
// Self-contained. 8×8, 1 = black, 2 = white. Move = cell index r*8+c.
// strength 1~3: 탐욕+랜덤 / 4~7: 가중치 표+얕은 알파베타(노이즈) / 8~10: 미니맥스 알파베타 + 모빌리티·안정돌·전선 평가.
function OthelloWorker(self){
  const B=new Int8Array(64);
  const DIR=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const W=[
    [120,-20,20,5,5,20,-20,120],
    [-20,-40,-5,-5,-5,-5,-40,-20],
    [20,-5,15,3,3,15,-5,20],
    [5,-5,3,3,3,3,-5,5],
    [5,-5,3,3,3,3,-5,5],
    [20,-5,15,3,3,15,-5,20],
    [-20,-40,-5,-5,-5,-5,-40,-20],
    [120,-20,20,5,5,20,-20,120]
  ];
  const INF=1e9;
  const FSTK=new Int32Array(64*32), FN=new Int32Array(64);
  const ST=new Uint8Array(64);
  // (r,c)에 col을 두면 뒤집히는 돌 수 (보드 변경 없음)
  function flipCount(p,col){
    if(B[p])return 0;
    const r=p>>3,c=p&7,opp=3-col;let total=0;
    for(let d=0;d<8;d++){const dr=DIR[d][0],dc=DIR[d][1];let rr=r+dr,cc=c+dc,n=0;
      while(rr>=0&&rr<8&&cc>=0&&cc<8&&B[rr*8+cc]===opp){rr+=dr;cc+=dc;n++;}
      if(n&&rr>=0&&rr<8&&cc>=0&&cc<8&&B[rr*8+cc]===col)total+=n;
    }
    return total;
  }
  function hasMove(col){
    for(let p=0;p<64;p++)if(!B[p]&&flipCount(p,col)>0)return true;
    return false;
  }
  function mobCount(col){
    let n=0;for(let p=0;p<64;p++)if(!B[p]&&flipCount(p,col)>0)n++;
    return n;
  }
  function legalMoves(col){
    const out=[];for(let p=0;p<64;p++)if(!B[p]&&flipCount(p,col)>0)out.push(p);
    return out;
  }
  // ply 슬롯에 뒤집힘 목록을 저장하며 착수
  function put(p,col,ply){
    const r=p>>3,c=p&7,opp=3-col,base=ply*32;let n=0;
    for(let d=0;d<8;d++){const dr=DIR[d][0],dc=DIR[d][1];let rr=r+dr,cc=c+dc,cnt=0;
      while(rr>=0&&rr<8&&cc>=0&&cc<8&&B[rr*8+cc]===opp){rr+=dr;cc+=dc;cnt++;}
      if(cnt&&rr>=0&&rr<8&&cc>=0&&cc<8&&B[rr*8+cc]===col){rr=r+dr;cc=c+dc;for(let k=0;k<cnt;k++){FSTK[base+n++]=rr*8+cc;rr+=dr;cc+=dc;}}
    }
    B[p]=col;for(let i=0;i<n;i++)B[FSTK[base+i]]=col;
    FN[ply]=n;return n;
  }
  function take(p,ply){
    const col=B[p],base=ply*32,n=FN[ply],opp=3-col;
    B[p]=0;for(let i=0;i<n;i++)B[FSTK[base+i]]=opp;
  }
  // 모서리에서 시작해 변을 따라 이어진 같은 색 돌 = 안정돌(가장 확실한 것만 셈)
  function stability(col){
    ST.fill(0);let n=0;const corners=[0,7,56,63];
    for(let ci=0;ci<4;ci++){const p=corners[ci];if(B[p]!==col)continue;
      const r=p>>3,c=p&7;
      let cc=c;const hd=c===0?1:-1;
      while(cc>=0&&cc<8&&B[r*8+cc]===col){const q=r*8+cc;if(!ST[q]){ST[q]=1;n++;}cc+=hd;}
      let rr=r;const vd=r===0?1:-1;
      while(rr>=0&&rr<8&&B[rr*8+c]===col){const q=rr*8+c;if(!ST[q]){ST[q]=1;n++;}rr+=vd;}
    }
    return n;
  }
  // 빈 칸과 맞닿은 내 돌(전선)이 적을수록 좋다
  function frontier(col){
    let n=0;for(let p=0;p<64;p++){if(B[p]!==col)continue;const r=p>>3,c=p&7;
      for(let d=0;d<8;d++){const rr=r+DIR[d][0],cc=c+DIR[d][1];
        if(rr>=0&&rr<8&&cc>=0&&cc<8&&!B[rr*8+cc]){n++;break;}}
    }
    return n;
  }
  function evaluate(me){
    const opp=3-me;let pos=0,diff=0,empty=0;
    for(let p=0;p<64;p++){const v=B[p];if(!v){empty++;continue;}const w=W[p>>3][p&7];
      if(v===me){pos+=w;diff++;}else{pos-=w;diff--;}}
    if(empty===0)return diff>0?100000+diff:diff<0?-100000+diff:0;
    const mm=mobCount(me),om=mobCount(opp);
    const mob=(mm-om)*8+(mm===0?-80:0)+(om===0?80:0);
    const st=(stability(me)-stability(opp))*10;
    const fr=frontier(opp)-frontier(me);
    if(empty<=10)return diff*45+pos*0.5+mob*2+st*4;
    if(empty<=22)return diff*14+pos*0.8+mob*5+st*8+fr*2;
    return pos*0.9+mob*8+st*8+fr*3-diff*2;
  }
  function terminal(col){
    let d=0;for(let p=0;p<64;p++){if(B[p]===col)d++;else if(B[p])d--;}
    return d*1000+(d>0?8000:d<0?-8000:0);
  }
  let nodes=0,deadline=0,stopped=false;
  function negamax(col,depth,a,b,ply){
    if((++nodes&511)===0&&Date.now()>deadline)stopped=true;
    if(stopped)return 0;
    const moves=legalMoves(col);
    if(!moves.length){
      if(!hasMove(3-col))return terminal(col);
      return -negamax(3-col,depth,-b,-a,ply+1);        // 둘 곳이 없어 한 번 쉼
    }
    if(depth<=0)return evaluate(col);
    if(moves.length>1)moves.sort((x,y)=>W[y>>3][y&7]-W[x>>3][x&7]);
    let best=-INF;
    for(let i=0;i<moves.length;i++){const p=moves[i];
      put(p,col,ply);
      const v=-negamax(3-col,depth-1,-b,-a,ply+1);
      take(p,ply);
      if(v>best)best=v;
      if(v>a)a=v;
      if(a>=b)break;
    }
    return best;
  }
  function think(d){
    B.set(d.board);const me=d.toPlay,opp=3-me;
    const s=Math.max(1,Math.min(10,d.strength||5));
    const moves=legalMoves(me);
    if(!moves.length)return {move:-1,why:'pass'};
    if(moves.length===1)return {move:moves[0],strength:s,why:'only'};
    const t0=Date.now();const cap=d.inThread?Math.min(d.ms||500,650):(d.ms||600);
    deadline=t0+cap;nodes=0;stopped=false;
    // ---- 1~3단계: 탐욕 + 랜덤 혼합 ----
    if(s<=3){
      const noise=[0,110,70,35][s];
      const scored=[];
      for(const p of moves){
        const n=put(p,me,0);
        let sc=W[p>>3][p&7]+n*2;
        if(s>=2)sc-=mobCount(opp)*6;
        if(s>=3)sc+=mobCount(me)*3;
        take(p,0);
        scored.push([p,sc+Math.random()*noise]);
      }
      scored.sort((x,y)=>y[1]-x[1]);
      let pick=scored[0][0];
      if(s===1&&Math.random()<0.5)pick=moves[(Math.random()*moves.length)|0];
      return {move:pick,strength:s,why:'greedy'};
    }
    // ---- 4~7단계: 가중치 표 + 얕은 알파베타, 노이즈로 실수 섞기 ----
    if(s<=7){
      // 7단계는 네 수 앞까지: 세 수로는 6단계와 승률이 같았다(자가 대국 120판 59승 59패 → 77승 38패)
      const maxDepth=s<=5?2:s===6?3:4;
      let ordered=moves.slice().sort((x,y)=>W[y>>3][y&7]-W[x>>3][x&7]);
      let bestMove=ordered[0],bestVals=new Map(),done=0;
      for(let depth=1;depth<=maxDepth;depth++){
        const vals=new Map();let a=-INF,cand=ordered[0],cs=-INF;
        for(const p of ordered){
          put(p,me,0);
          const v=-negamax(opp,depth-1,-INF,-a,1);
          take(p,0);
          if(stopped)break;
          vals.set(p,v);if(v>cs){cs=v;cand=p;}if(v>a)a=v;
        }
        if(stopped&&depth>1)break;
        bestMove=cand;bestVals=vals;done=depth;
        ordered=ordered.slice().sort((x,y)=>(vals.get(y)??-INF)-(vals.get(x)??-INF));
        if(Date.now()-t0>(deadline-t0)*0.5)break;
      }
      const noise=[,0,0,0,150,80,35,14][s];
      if(noise>0&&!stopped&&bestVals.size>1){
        const arr=[...bestVals.entries()].map(([p,v])=>({p,v})).sort((x,y)=>y.v-x.v);
        const top=arr[0].v;const band=arr.filter(x=>top-x.v<=Math.max(noise*0.8,30));
        let pick=band[0],pv=-1e9;
        for(const x of band){const v=x.v+Math.random()*noise;if(v>pv){pv=v;pick=x;}}
        bestMove=pick.p;
      }
      return {move:bestMove,depth:done,strength:s,nodes,why:'weighted'};
    }
    // ---- 8~10단계: 반복 심화 알파베타 + 모빌리티·안정돌·전선 평가 ----
    const maxDepth=d.depth||(s===8?5:s===9?6:8);
    let ordered=moves.slice().sort((x,y)=>W[y>>3][y&7]-W[x>>3][x&7]);
    let bestMove=ordered[0],bestScore=0,done=0;
    for(let depth=1;depth<=maxDepth;depth++){
      const vals=new Map();let a=-INF,cand=ordered[0],cs=-INF;
      for(const p of ordered){
        put(p,me,0);
        const v=-negamax(opp,depth-1,-INF,-a,1);
        take(p,0);
        if(stopped)break;
        vals.set(p,v);if(v>cs){cs=v;cand=p;}if(v>a)a=v;
      }
      if(stopped&&depth>1)break;
      bestMove=cand;bestScore=cs;done=depth;
      ordered=ordered.slice().sort((x,y)=>(vals.get(y)??-INF)-(vals.get(x)??-INF));
      if(Math.abs(cs)>50000)break;
      if(Date.now()-t0>(deadline-t0)*0.45)break;
    }
    return {move:bestMove,score:bestScore,depth:done,strength:s,nodes,why:'search'};
  }
  function evalOnly(d){B.set(d.board);return {score:evaluate(d.toPlay||1)};}
  self.onmessage=(e)=>{const d=e.data;let result;
    try{result=d.type==='eval'?evalOnly(d):think(d);}catch(err){result={error:String(err&&err.message||err)};}
    self.postMessage({id:d.id,result});};
}
// one worker per game, created on first use
let _omokAI=null,_janggiAI=null,_othelloAI=null;
const OmokAI={run:(t,p)=>(_omokAI||(_omokAI=makeAIWorker(OmokWorker))).run(t,p)};
const JanggiAI={run:(t,p)=>(_janggiAI||(_janggiAI=makeAIWorker(JanggiWorker))).run(t,p)};
const OthelloAI={run:(t,p)=>(_othelloAI||(_othelloAI=makeAIWorker(OthelloWorker))).run(t,p)};
