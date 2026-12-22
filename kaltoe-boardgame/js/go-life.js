/* ===== 바둑 사활 읽기 (사활 문제집) — 문제 생성기(node)와 게임이 같이 쓴다 =====
   b: N*N 배열(0 빈점, 1 흑, 2 백), S: 둘 수 있는 자리(궁도 안쪽), t: 살거나 죽는 큰 돌의 한 점.
   status(...)는 끝까지 읽어 'live' | 'dead' | 'ko' 를 돌려준다. 패는 양쪽에 유리하게 한 번씩 읽어 결과가 갈리면 'ko'. */
var GoLife = (function () {
  function nbrs(N, p) { const r = (p / N) | 0, c = p % N, o = []; if (r > 0) o.push(p - N); if (r < N - 1) o.push(p + N); if (c > 0) o.push(p - 1); if (c < N - 1) o.push(p + 1); return o; }
  function group(b, N, p) {
    const col = b[p], seen = new Set([p]), st = [p], stones = [], libs = new Set();
    while (st.length) { const q = st.pop(); stones.push(q); for (const n of nbrs(N, q)) { if (b[n] === 0) libs.add(n); else if (b[n] === col && !seen.has(n)) { seen.add(n); st.push(n); } } }
    return { stones, libs };
  }
  function play(b, N, p, col, ko) {
    if (b[p] !== 0 || p === ko) return null;
    const nb = b.slice(), opp = 3 - col, cap = []; nb[p] = col;
    for (const n of nbrs(N, p)) if (nb[n] === opp) { const g = group(nb, N, n); if (!g.libs.size) for (const s of g.stones) { nb[s] = 0; cap.push(s); } }
    const g = group(nb, N, p); if (!g.libs.size) return null;
    nb.ko = cap.length === 1 && g.stones.length === 1 && g.libs.size === 1 ? cap[0] : -1; return nb;
  }
  const LIMIT = 200000;
  // def: 살려는 쪽 색. fav: 패에서 늘 이기는 쪽 색(그쪽은 바로 되따낼 수 있다)
  function dead(b0, N, S, t, def, turn0, ko0, fav) {
    const memo = new Map(), stack = new Set(); let nodes = 0;
    function go(b, turn, ko, passed) {
      if (b[t] !== def) return true;
      const key = S.map(p => b[p]).join('') + turn + (ko < 0 ? '' : 'k' + ko) + (passed ? 'p' : '');
      const m = memo.get(key); if (m !== undefined) return m;
      if (stack.has(key)) return fav !== def ? false : true;          // 되풀이는 유리한 쪽 책임으로 본다
      if (++nodes > LIMIT) throw new Error('limit');
      stack.add(key); const att = 3 - def; let r = turn === def;       // def 차례: 모든 수가 죽음이면 죽음
      for (const p of S) {
        if (b[p] !== 0) continue; const nb = play(b, N, p, turn, ko); if (!nb) continue;
        const v = go(nb, 3 - turn, nb.ko >= 0 && 3 - turn !== fav ? nb.ko : -1, false);
        if (turn === att && v) { r = true; break; } if (turn === def && !v) { r = false; break; }
      }
      if (turn === att && !r) r = passed ? false : go(b, def, -1, true);
      else if (turn === def && r) r = passed ? false : go(b, att, -1, true);   // 둘 다 안 두면 산 것
      stack.delete(key); memo.set(key, r); return r;
    }
    return go(b0, turn0, ko0, false);
  }
  function status(b, N, S, t, def, turn, ko) {
    ko = ko === undefined ? -1 : ko;
    const a = dead(b, N, S, t, def, turn, turn === 3 - def ? -1 : ko, 3 - def), d = dead(b, N, S, t, def, turn, turn === def ? -1 : ko, def);
    return a === d ? (a ? 'dead' : 'live') : 'ko';
  }
  // me(흑=1)가 원하는 결과: goal 'live'(내 돌 살리기) | 'dead'(상대 돌 잡기)
  function moves(b, N, S, t, def, turn, ko) {
    const o = []; for (const p of S) { const nb = play(b, N, p, turn, ko === undefined ? -1 : ko); if (nb) o.push([p, nb[t] !== def ? 'dead' : status(nb, N, S, t, def, 3 - turn, nb.ko)]); } return o;
  }
  // 상대의 가장 까다로운 응수: 내가 손을 빼면 결과가 뒤집히는 수 가운데, 내가 이어 갈 정답이 가장 적은 수. 없으면 -1(이미 결판)
  function reply(b, N, S, t, def, me, goal, ko) {
    let best = -1, bn = 1e9; const op = 3 - me;
    for (const p of S) {
      const nb = play(b, N, p, op, ko === undefined ? -1 : ko); if (!nb) continue;
      if (nb[t] !== def) return p;
      const st = status(nb, N, S, t, def, me, nb.ko); if (st !== goal) return p;                       // 내가 이미 틀렸다: 응징
      if (status(nb, N, S, t, def, op, -1) === goal) continue;                                          // 손 빼도 되는 수
      const n = moves(nb, N, S, t, def, me, nb.ko).filter(x => x[1] === goal).length; if (n < bn) { bn = n; best = p; }
    }
    return best;
  }
  return { nbrs, group, play, status, moves, reply };
})();
