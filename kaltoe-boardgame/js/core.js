/* ===== Shared sound engine (used by all games) ===== */
const SFX=(()=>{
  let ctx=null, on=(()=>{try{return localStorage.getItem('sfx_on')!=='0';}catch(e){return true;}})();
  function ac(){if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();return ctx;}
  function tone(freq,dur,type="sine",gain=0.2,slideTo){
    if(!on)return;const c=ac();const t=c.currentTime;
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(gain,t+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+0.02);
  }
  function noise(dur,gain=0.15){
    if(!on)return;const c=ac();const t=c.currentTime;
    const buf=c.createBuffer(1,Math.max(1,c.sampleRate*dur),c.sampleRate);
    const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
    const s=c.createBufferSource();s.buffer=buf;
    const g=c.createGain();g.gain.value=gain;
    const f=c.createBiquadFilter();f.type="highpass";f.frequency.value=1200;
    s.connect(f).connect(g).connect(c.destination);s.start(t);
  }
  return {
    resume(){try{const c=ac();if(c.state!=='running'&&c.state!=='closed'){const p=c.resume();if(p&&p.catch)p.catch(()=>{});}}catch(e){}},
    suspend(){try{if(ctx)ctx.suspend();}catch(e){}},
    toggle(){on=!on;try{localStorage.setItem('sfx_on',on?'1':'0');}catch(e){}return on;},
    setOn(v){on=!!v;try{localStorage.setItem('sfx_on',on?'1':'0');}catch(e){}return on;},
    isOn(){return on;},
    tone(freq,dur,type,gain,slideTo){tone(freq,dur,type,gain,slideTo);},
    noise(dur,gain){noise(dur,gain);},
    select(){tone(520,0.06,"triangle",0.12);},
    move(){tone(300,0.09,"sine",0.22,180);noise(0.05,0.08);},
    place(){tone(420,0.05,"sine",0.2,260);noise(0.04,0.09);},   // stone click (omok)
    capture(){noise(0.12,0.22);tone(160,0.14,"square",0.18,90);},
    check(){tone(880,0.12,"sawtooth",0.18);setTimeout(()=>tone(1175,0.14,"sawtooth",0.18),110);},
    // rising triumphant arpeggio
    win(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.24,"triangle",0.2),i*130));},
    // descending sad tones
    lose(){[440,392,330,247].forEach((f,i)=>setTimeout(()=>tone(f,0.3,"sine",0.2,f*0.94),i*180));},
    draw(){tone(392,0.25,"sine",0.18,330);},
    jump(){tone(460,0.07,"square",0.1,780);},
    djump(){tone(640,0.07,"square",0.1,1020);},
    land(){noise(0.05,0.1);tone(130,0.05,"sine",0.08);},
    stomp(){noise(0.08,0.15);tone(250,0.09,"square",0.13,100);},
    hurt(){tone(190,0.11,"sawtooth",0.13,70);noise(0.09,0.12);},
    dash(){noise(0.06,0.09);tone(700,0.06,"square",0.1,1200);},
    coin(){tone(988,0.05,"square",0.1);setTimeout(()=>tone(1480,0.08,"square",0.09),55);},
    step(){noise(0.02,0.035);},
    wave(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.14,"triangle",0.16),i*80));}
  };
})();
window.addEventListener('pointerdown',()=>{if(!document.hidden)SFX.resume();},{passive:true});
// Toss game checklist: no sound while the app is in the background (call, app switch, ad)
document.addEventListener('visibilitychange',()=>{if(document.hidden)SFX.suspend();else SFX.resume();});

/* ===== 실행 환경 =====
   'toss'  앱인토스 미니앱 (토스 SDK 있음)
   'web'   일반 모바일 웹 / PWA / 구글플레이 TWA 빌드 (토스 SDK 없음)
   빌드가 window.APP_PLATFORM 을 심고, 없으면 토스 브릿지 존재 여부로 판단한다. */
const PLATFORM=(()=>{
  try{ if(window.APP_PLATFORM)return window.APP_PLATFORM; return (window.Toss&&window.Toss.inToss)?'toss':'web'; }catch(e){ return 'web'; }
})();
window.PLATFORM=PLATFORM;
const inToss=()=>{try{return PLATFORM==='toss'&&!!(window.Toss&&window.Toss.inToss);}catch(e){return false;}};
window.inTossApp=inToss;

/* ===== Haptics — 진동 하나로 모은 스위치 (Toss.haptic · navigator.vibrate) =====
   설정에서 끄면 두 경로 모두 실제로 멈춘다. 키는 UIX 설정과 같은 'uix_vib'. */
const Haptics=(()=>{
  const KEY='uix_vib';
  const read=()=>{try{const v=localStorage.getItem(KEY);return v==null?true:JSON.parse(v)!==false;}catch(e){return true;}};
  let on=read();
  // 약하게: 토스 햅틱은 가장 약한 종류로, 진동 길이는 절반으로 (키 'uix_vib_soft')
  const SKEY='uix_vib_soft';
  let soft=(()=>{try{return localStorage.getItem(SKEY)==='1';}catch(e){return false;}})();
  const halve=p=>Array.isArray(p)?p.map((v,i)=>i%2===0?Math.max(4,Math.round(v*.5)):v):(typeof p==='number'?Math.max(4,Math.round(p*.5)):p);
  try{ if(typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'&&!navigator.vibrate.__soft){
    const ov=navigator.vibrate.bind(navigator); const nv=function(p){return ov(soft?halve(p):p);}; nv.__soft=1; navigator.vibrate=nv; } }catch(e){}
  const nativeVib=()=>typeof navigator!=='undefined'&&typeof navigator.vibrate==='function';
  const tossHaptic=()=>{try{return !!(window.Toss&&window.Toss.inToss&&typeof window.Toss.haptic==='function');}catch(e){return false;}};
  const supported=()=>tossHaptic()||nativeVib();
  const isOn=()=>on;
  function set(v){on=!!v;try{localStorage.setItem(KEY,JSON.stringify(on));}catch(e){} if(on)fire('basicWeak');return on;}
  // type: Toss haptic type / pattern: navigator.vibrate pattern
  function fire(type,pattern){
    if(!on)return false;
    if(tossHaptic()){try{window.Toss.haptic(soft?'tickWeak':(type||'basicWeak'));return true;}catch(e){}}
    if(nativeVib()){try{navigator.vibrate(pattern||(type==='success'?[12,40,12]:type==='basicMedium'?18:10));return true;}catch(e){}}
    return false;
  }
  const isSoft=()=>soft;
  function setSoft(v){soft=!!v;try{localStorage.setItem(SKEY,soft?'1':'0');}catch(e){} fire('basicMedium');return soft;}
  return {isOn,set,fire,supported,on:()=>on,isSoft,setSoft};
})();
window.Haptics=Haptics;

/* ===== 행운 상자 확률표 — 상자를 여는 곳(chest.js)과 확률 안내 화면이 같은 표를 쓴다 =====
   가중치 합 100 = 퍼센트. 확률형 아이템 확률 공개(앱인토스 심사 요건)용 단일 출처. */
window.CHEST_TABLE=[
  {w:46,rar:'일반',cls:'n',pts:10},
  {w:24,rar:'일반',cls:'n',pts:20},
  {w:14,rar:'희귀',cls:'r',hint:2,pts:15},
  {w:9, rar:'희귀',cls:'r',pts:50},
  {w:5, rar:'영웅',cls:'e',hint:5,pts:60},
  {w:2, rar:'전설',cls:'l',pts:200,hint:10},
];
function omokToggleSnd(){const on=SFX.toggle();const b=document.getElementById('omokSndBtn');if(b)b.textContent=on?'🔊':'🔇';}
function janggiToggleSnd(){const on=SFX.toggle();const b=document.getElementById('janggiSndBtn');if(b)b.textContent=on?'🔊':'🔇';}

/* ================= 장기 튜토리얼 ================= */
const JanggiTutorial=(function(){
  function piece(col,label){ return '<div class="jgpiece-demo '+col+'">'+label+'</div>'; }
  function arrowRow(){ return '<span style="font-size:20px;opacity:.6">→</span>'; }
  const steps=[
    { title:'장기란?',
      visual: piece('b','楚')+arrowRow()+piece('r','漢'),
      body:'두 편이 각자의 <b>궁(왕)</b>을 지키며 상대 궁을 먼저 잡으면 이기는 게임이에요. 나는 <b>초(楚, 파랑)</b>, 상대는 <b>한(漢, 빨강)</b>을 맡아요. 아래쪽이 내 진영이고, 초가 먼저 둬요.' },
    { title:'기물 구성',
      visual: piece('b','車')+piece('b','馬')+piece('b','象')+piece('b','士')+piece('b','包')+piece('b','卒'),
      body:'각 편은 차(車) 2개, 마(馬) 2개, 상(象) 2개, 사(士) 2개, 포(包) 2개, 병/졸 5개, 그리고 궁(왕) 1개로 시작해요.' },
    { title:'궁성 (외통의 핵심)',
      visual: '<div class="jgboard-mini" style="grid-template-columns:repeat(3,1fr)">'
        +'<div class="cell">士</div><div class="cell">將</div><div class="cell">士</div>'
        +'<div class="cell"> </div><div class="cell">궁</div><div class="cell"> </div>'
        +'<div class="cell">卒</div><div class="cell">卒</div><div class="cell">卒</div></div>',
      body:'양쪽 끝의 3×3 칸이 <b>궁성</b>이에요. 궁(왕)과 사(士)는 궁성 밖으로 나갈 수 없고, 궁성 안에서는 대각선으로도 움직일 수 있어요 (궁성에 그어진 대각선 위에서만).' },
    { title:'차 (車) — 가장 강력',
      visual: piece('b','車'),
      body:'가로·세로로 <b>원하는 만큼</b> 움직여요. 체스의 룩과 같아요. 다른 기물을 뛰어넘을 수 없어요.' },
    { title:'포 (包) — 넘어야 움직인다',
      visual: piece('b','包'),
      body:'가로·세로로 움직이되, <b>반드시 다른 기물 하나를 넘어서</b> 이동해야 해요. 포끼리는 서로 넘을 수 없고, 넘는 기물이 없으면 아예 움직일 수 없어요.' },
    { title:'마 (馬) · 상 (象)',
      visual: piece('b','馬')+piece('b','象'),
      body:'<b>마</b>는 체스 나이트처럼 대각선으로 꺾어 움직이지만(1칸+대각선), 앞에 기물이 있으면 다리가 막혀 못 가요.<br><b>상</b>은 마보다 한 칸 더 나가는 대각선 이동이라 다리가 2군데예요.' },
    { title:'사 (士) · 병/졸',
      visual: piece('b','士')+piece('b','卒'),
      body:'<b>사</b>는 궁성 안에서만 한 칸씩(직선·대각선) 움직여 궁을 보좌해요.<br><b>병(한)/졸(초)</b>은 앞으로 한 칸, 또는 좌우로 한 칸 — 뒤로는 못 가요.' },
    { title:'장군 · 외통',
      visual: '<div style="font-size:26px;font-weight:800;color:#e0c020">장군!</div>',
      body:'상대 궁이 잡힐 위협을 받으면 "장군"이에요. 장군을 막을 방법이 전혀 없으면 <b>외통(체크메이트)</b>으로 승리합니다.' },
    { title:'빅장 규칙',
      visual: piece('b','楚')+' ↔ '+piece('r','漢'),
      body:'두 궁이 같은 세로줄에서 사이에 아무것도 없이 마주보면 <b>빅장</b>이에요. 이 상태를 만드는 수는 둘 수 없고, 서로 못 풀면 무승부가 됩니다.' },
    { title:'승리 조건',
      visual: '<div style="font-size:40px">🏆</div>',
      body:'상대 궁을 외통으로 잡으면 승리! 오른쪽 위 💡 힌트 버튼으로 추천 수도 볼 수 있어요. 이제 대국을 시작해 볼까요?' },
  ];
  // English version (i18n.js 영어 모드) — 외국인이 바로 이해하도록 기물 이름·규칙을 풀어서 설명
  const stepsEn=[
    { title:'What is Janggi?', visual: steps[0].visual,
      body:'Janggi is <b>Korean Chess</b>. Each side protects its <b>General</b> (the king) and wins by trapping the enemy General. You play <b>Cho (楚, blue)</b> at the bottom; the CPU plays <b>Han (漢, red)</b>. Cho moves first.' },
    { title:'Reading the pieces', visual: steps[1].visual,
      body:'Pieces show Chinese characters. Each side has: <b>車 Chariot</b> ×2, <b>馬 Horse</b> ×2, <b>象 Elephant</b> ×2, <b>士 Guard</b> ×2, <b>包 Cannon</b> ×2, <b>卒/兵 Soldier</b> ×5 and one <b>General</b> (楚 or 漢). Tap any piece in a game to see where it can go.' },
    { title:'The Palace (key to checkmate)',
      visual: steps[2].visual.replace('>궁<','>宮<'),
      body:'The 3×3 box at each end is the <b>Palace</b>. The General and Guards can never leave it. Inside the Palace they may also move diagonally — but only along the drawn diagonal lines.' },
    { title:'車 Chariot — the strongest', visual: steps[3].visual,
      body:'Moves <b>any distance</b> straight across or up and down, just like a rook in chess. It can\'t jump over pieces.' },
    { title:'包 Cannon — must jump', visual: steps[4].visual,
      body:'Moves in straight lines, but <b>must jump over exactly one piece</b> to move or capture. A Cannon can\'t jump over or capture another Cannon, and with nothing to jump it can\'t move at all.' },
    { title:'馬 Horse · 象 Elephant', visual: steps[5].visual,
      body:'The <b>Horse</b> moves one step straight, then one step diagonally (like a chess knight) — but it\'s <b>blocked</b> if a piece sits on that first straight step.<br>The <b>Elephant</b> goes one step straight, then two steps diagonally, so it can be blocked at two points.' },
    { title:'士 Guard · 卒 Soldier', visual: steps[6].visual,
      body:'<b>Guards</b> move one point at a time inside the Palace (straight or along its diagonals) to protect the General.<br><b>Soldiers</b> (兵 for Han, 卒 for Cho) move one step forward or sideways — never backward.' },
    { title:'Check (Janggun) · Checkmate', visual: '<div style="font-size:24px;font-weight:800;color:#e0c020">Janggun! (Check!)</div>',
      body:'When a General is under attack it\'s <b>check</b> — Koreans call out "Janggun!". If there is no way to escape, it\'s <b>checkmate</b> and the game is over.' },
    { title:'Bikjang (Generals face off)', visual: steps[8].visual,
      body:'If the two Generals face each other on the same column with nothing in between, it\'s <b>Bikjang</b>. You can\'t make a move that creates it, and if neither side can break it, the game is a draw.' },
    { title:'How to win', visual: steps[9].visual,
      body:'Checkmate the enemy General to win! Stuck? Tap the 💡 Hint button at the top right for a suggested move. Ready to play?' },
  ];
  const IL=window.I18N&&window.I18N.lang;
  const ST=IL==='en'?stepsEn:(IL&&IL!=='ko'&&window.I18N.janggi&&window.I18N.janggi.length===steps.length)?steps.map((s0,i)=>Object.assign({},s0,window.I18N.janggi[i])):steps;
  let idx=0, openedFromSetup=false;
  function render(){
    const s=ST[idx];
    document.getElementById('janggiTutProgress').textContent=(idx+1)+' / '+ST.length;
    document.getElementById('janggiTutTitle').textContent=s.title;
    document.getElementById('janggiTutVisual').innerHTML=s.visual;
    document.getElementById('janggiTutBody').innerHTML=s.body;
    document.getElementById('janggiTutPrev').style.visibility = idx===0 ? 'hidden' : 'visible';
    document.getElementById('janggiTutNext').textContent = idx===ST.length-1 ? '완료' : '다음 →';
  }
  function open(){
    idx=0;
    const setupEl=document.getElementById('janggiSetup');
    openedFromSetup = !setupEl.classList.contains('hidden');
    setupEl.classList.add('hidden');
    document.getElementById('janggiTutorial').classList.add('show');
    render();
  }
  function close(){
    document.getElementById('janggiTutorial').classList.remove('show');
    if(openedFromSetup) document.getElementById('janggiSetup').classList.remove('hidden');
  }
  function next(){ if(idx>=ST.length-1){ close(); return; } idx++; render(); }
  function prev(){ if(idx>0){ idx--; render(); } }
  return { open, close, next, prev };
})();

/* ===== Persistent progress store =====
   Toss Storage inside the Toss app (follows the user), localStorage elsewhere, memory as last resort.
   Same API the games already use: await Store.get(key) / Store.set(key, value). */
const Store=(()=>{
  const PREFIX='minigames_v1_';
  const mem={};
  const T=()=>window.Toss&&window.Toss.storage;
  async function get(key){
    let raw=null;
    try{ raw=T()?await T().get(PREFIX+key):localStorage.getItem(PREFIX+key); }catch(e){}
    if(raw!=null){const v=SaveGuard.parse(key,raw);if(v!==undefined)return v;
      const b=SaveGuard.restore(key,raw);if(b){try{if(T())await T().set(PREFIX+key,b.raw);else localStorage.setItem(PREFIX+key,b.raw);}catch(e){}return b.v;}}
    return key in mem?mem[key]:null;
  }
  async function set(key,val){
    mem[key]=val; const raw=JSON.stringify(val);
    SaveGuard.keep(key,raw);
    try{ if(T())await T().set(PREFIX+key,raw); else localStorage.setItem(PREFIX+key,raw); }
    catch(e){ SaveGuard.drop(key); try{ if(!T())localStorage.setItem(PREFIX+key,raw); }catch(x){} }   // 자리가 모자라면 예비 저장을 비우고 한 번 더
  }
  const state=window.Toss&&window.Toss.inToss?'toss':'local';
  return {
    get,set,available:true,ready:Promise.resolve(true),
    status:()=>state,onStatus:f=>{f(state);return ()=>{};},
    async watchBoard(){return null;}, async names(){return {};}, myId:()=>null
  };
})();

/* ===== Leaderboard (launcher) ===== */
const Leaderboard=(()=>{
  const ICON={chess:'♛',omok:'⚫',othello:'⚪',janggi:'將',baduk:'◍',uno:'🃏'};
  let unsub=null,rows=[];
  async function render(){
    const list=document.getElementById('lbList');if(!list)return;
    if(!rows.length){list.innerHTML='<p class="lbempty">아직 기록이 없어요. 아케이드(스테이지) 모드를 클리어하면 여기에 올라가요!</p>';return;}
    const names=await Store.names(rows.map(r=>r.id)),me=Store.myId();
    list.innerHTML='';
    rows.forEach((r,i)=>{
      const row=document.createElement('div');row.className='lbrow'+(r.id===me?' me':'');
      const rank=document.createElement('b');rank.className='lbrank';rank.textContent=i<3?['🥇','🥈','🥉'][i]:String(i+1);
      const nm=document.createElement('span');nm.className='lbname';
      nm.textContent=((names[r.id]&&names[r.id].name)||'플레이어')+(r.id===me?' (나)':'');
      const gs=document.createElement('span');gs.className='lbgames';
      gs.textContent=Object.keys(ICON).map(g=>ICON[g]+((r.games&&r.games[g])||0)).join('  ');
      const tot=document.createElement('b');tot.className='lbtotal';tot.textContent=(r.total||0)+'★';
      row.append(rank,nm,gs,tot);list.appendChild(row);
    });
  }
  async function open(){
    document.getElementById('lbModal').classList.add('show');
    const list=document.getElementById('lbList');list.innerHTML='<p class="lbempty">불러오는 중…</p>';
    if(unsub)return;
    unsub=await Store.watchBoard(r=>{rows=r;render();},()=>{list.innerHTML='<p class="lbempty">순위표를 잠시 불러올 수 없어요.</p>';});
    if(!unsub)list.innerHTML='<p class="lbempty">순위표에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.</p>';
  }
  function close(){ document.getElementById('lbModal').classList.remove('show'); if(unsub){unsub();unsub=null;} }
  function showStatus(st){
    const el=document.getElementById('cloudStatus');if(!el)return;
    el.textContent= st==='cloud'?'☁️ 진행 상황이 내 계정에 저장돼요 (기기 간 동기화)'
      : st==='readonly'?'👀 보기 전용 권한 — 기록은 이 기기에만 저장돼요'
      : st==='pending'?'저장소 연결 중…':'💾 진행 상황은 이 기기에만 저장돼요';
  }
  document.addEventListener('DOMContentLoaded',()=>Store.onStatus(showStatus));
  if(document.readyState!=='loading')Store.onStatus(showStatus);
  return {open,close};
})();
