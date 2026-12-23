/* ===== 저장 복구 (94차) =====
   지갑·전적·승진 단계는 저장할 때마다 이 기기에 예비 저장(~b)을 하나 더 둔다.
   읽다가 깨져 있으면(JSON 이 아니거나 객체가 아님) 예비 저장으로 되살리고, 깨진 것은 ~x 로 따로 둔다.
   기록이 아예 없거나 'null'(기록 지우기)이면 되살리지 않는다. 홈(home.js)도 같은 규칙을 쓴다. */
const SaveGuard=(()=>{
  const PREFIX='minigames_v1_', main=k=>/(^app_wallet|_meta|_progress|^baduk_life)$/.test(k);
  const ls=(f)=>{try{return f(localStorage);}catch(e){return null;}};
  // 값이 멀쩡하면 그 값을, 깨졌으면 undefined 를 돌려준다
  function parse(k,raw){let v;try{v=JSON.parse(raw);}catch(e){return undefined;}return main(k)&&v!==null&&typeof v!=='object'?undefined:v;}
  function restore(k,bad){
    ls(s=>s.setItem(PREFIX+k+'~x',String(bad).slice(0,100000)));
    const raw=main(k)?ls(s=>s.getItem(PREFIX+k+'~b')):null; if(raw==null)return null;
    const v=parse(k,raw); if(v==null)return null;
    api.fixed=true; return {v,raw};
  }
  const keep=(k,raw)=>{if(main(k)&&raw&&raw!=='null')ls(s=>s.setItem(PREFIX+k+'~b',raw));};
  const drop=k=>ls(s=>{s.removeItem(PREFIX+k+'~b');s.removeItem(PREFIX+k+'~x');});
  const api={parse,restore,keep,drop,fixed:false}; return api;
})();
window.SaveGuard=SaveGuard;
