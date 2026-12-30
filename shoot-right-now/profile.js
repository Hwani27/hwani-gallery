/* 지금 바로 쏴! (Shoot Right Now) — player profile and title menu (v20).
   Owns the save (rank XP, best record per stage, difficulty, mode) and
   builds the title screen: rank badge, campaign button, mode and difficulty
   switches, stage cards. Loaded before engine.js, which binds the sound and
   graphics switches this file creates. rail.js reads MGProfile at the start
   of a mission and reports the result back with MGProfile.record(). */
(function () {
  const ko = (document.documentElement.lang || "ko").toLowerCase().indexOf("ko") === 0;
  const KEY = "srn_profile";

  /* ---- ranks: ROK Army order, enlisted → NCO → officers → generals ---- */
  const RANKS = [
    ["훈련병", "RECRUIT", 0], ["이병", "PRIVATE", 300], ["일병", "PRIVATE 1ST", 800], ["상병", "CORPORAL", 1600],
    ["병장", "SERGEANT", 2800], ["하사", "STAFF SGT", 4500], ["중사", "SGT 1ST CLASS", 6800], ["상사", "MASTER SGT", 9800],
    ["원사", "SGT MAJOR", 13500], ["준위", "WARRANT OFFICER", 18000], ["소위", "2ND LIEUTENANT", 23500], ["중위", "1ST LIEUTENANT", 30000],
    ["대위", "CAPTAIN", 38000], ["소령", "MAJOR", 47000], ["중령", "LT COLONEL", 58000], ["대령", "COLONEL", 71000],
    ["준장", "BRIG GENERAL", 86000], ["소장", "MAJ GENERAL", 104000], ["중장", "LT GENERAL", 125000], ["대장", "GENERAL", 150000]
  ];
  /* what each rank brings into the field */
  const PERKS = [
    [2, { nades: 1 }, "수류탄 +1", "+1 grenade"],
    [4, { hp: 110 }, "최대 체력 110", "Max HP 110"],
    [6, { reload: 0.85 }, "재장전 15% 빠르게", "Reload 15% faster"],
    [8, { lives: 1 }, "목숨 +1", "+1 life"],
    [10, { hp: 125 }, "최대 체력 125", "Max HP 125"],
    [13, { nades: 2 }, "수류탄 +2", "+2 grenades"],
    [16, { lives: 2 }, "목숨 +2", "+2 lives"]
  ];
  const DIFFS = {
    easy: { ko: "훈련", en: "EASY", dmg: 0.6, aim: 1.3, lives: 4, boss: 0.8, xp: 0.7 },
    normal: { ko: "보통", en: "NORMAL", dmg: 1, aim: 1, lives: 3, boss: 1, xp: 1 },
    hard: { ko: "정예", en: "ELITE", dmg: 1.4, aim: 0.78, lives: 2, boss: 1.3, xp: 1.5 }
  };
  /* in war order: the fall and the retreat, the landing, the advance north */
  const STAGES = [
    { id: 6, lab: "1-1", ch: 1, ko: "서울 함락", en: "FALL OF SEOUL", sub: "20XX.6 · SEOUL", subEn: "20XX.6 · SEOUL", boss: "적 전차", bossEn: "TANK", c: "#6a2a1c" },
    { id: 7, lab: "1-2", ch: 1, ko: "대전", en: "DAEJEON", sub: "EXPO · 지연전", subEn: "EXPO · DELAY", boss: "적 저격수", bossEn: "ENEMY SNIPER", c: "#2f5a7a" },
    { id: 8, lab: "1-3", ch: 1, ko: "대구", en: "DAEGU", sub: "낙동강 방어선", subEn: "NAKDONG LINE", boss: "장갑차", bossEn: "APC", c: "#6a3a5a" },
    { id: 9, lab: "1-4", ch: 1, ko: "광주", en: "GWANGJU", sub: "금남로 · 무등산", subEn: "GEUMNAM-RO", boss: "공격헬기", bossEn: "GUNSHIP", c: "#4a5a2a" },
    { id: 10, lab: "1-5", ch: 1, ko: "경주", en: "GYEONGJU", sub: "천년고도 · 석탑", subEn: "OLD CAPITAL", boss: "드론 조종관", bossEn: "DRONE OPERATOR", c: "#7a5a2a" },
    { id: 21, lab: "1-6", ch: 1, ko: "강릉", en: "GANGNEUNG", sub: "동해안 해변 · 솔숲 · 항구", subEn: "EAST COAST · PINE GROVE · HARBOUR", boss: "해안 포진지", bossEn: "COASTAL BATTERY", c: "#2a6a6a" },
    { id: 17, lab: "1-7", ch: 1, ko: "울산·포항", en: "ULSAN & POHANG", sub: "제철소 · 조선소 · 야간", subEn: "STEEL MILL · SHIPYARD · NIGHT", boss: "주력 전차", bossEn: "MAIN TANK", c: "#5a3a2a" },
    { id: 11, lab: "1-8", ch: 1, ko: "부산", en: "BUSAN", sub: "최후 방어선", subEn: "LAST PERIMETER", boss: "다연장 진지", bossEn: "ROCKET ARTILLERY", c: "#2a4a7a" },
    { id: 12, lab: "2-1", ch: 2, ko: "인천 상륙작전", en: "INCHEON LANDING", sub: "20XX.9.15 · 상륙정", subEn: "20XX.9.15 · LANDING", boss: "공격헬기", bossEn: "GUNSHIP", c: "#2a5a8a" },
    { id: 14, lab: "2-2", ch: 2, ko: "한강 도하", en: "HAN RIVER CROSSING", sub: "고무보트 · 끊어진 다리", subEn: "RUBBER BOATS · BROKEN BRIDGE", boss: "장갑차", bossEn: "APC", c: "#2a5a7a" },
    { id: 1, lab: "2-3", ch: 2, ko: "서울 수복", en: "RETAKE SEOUL", sub: "숭례문 탈환", subEn: "SUNGNYEMUN", boss: "적 지휘관", bossEn: "COMMANDER", c: "#4c5c2d" },
    { id: 18, lab: "2-4", ch: 2, ko: "의정부·동두천", en: "UIJEONGBU & DONGDUCHEON", sub: "산악 도로 · 고개 시가전", subEn: "MOUNTAIN ROAD · RIDGE FIGHT", boss: "저격수", bossEn: "SNIPER", c: "#4a5a3a" },
    { id: 16, lab: "2-5", ch: 2, ko: "수원 화성", en: "SUWON HWASEONG", sub: "지프 돌파 · 장안문 · 팔달문", subEn: "JEEP RUN · JANGANMUN · PALDALMUN", boss: "전차", bossEn: "TANK", c: "#7a4a2a" },
    { id: 22, lab: "2-6", ch: 2, ko: "철원 평야", en: "CHEORWON PLAIN", sub: "논 · 철책 · 감시초소", subEn: "PADDIES · WIRE · WATCHTOWERS", boss: "야전 지휘관", bossEn: "FIELD CMDR", c: "#4a6a3a" },
    { id: 2, lab: "3-1", ch: 3, ko: "DMZ · 판문점", en: "DMZ & PANMUNJOM", sub: "GOP · JSA", subEn: "GOP · JSA", boss: "장갑차", bossEn: "APC", c: "#2f4a56" },
    { id: 3, lab: "3-2", ch: 3, ko: "평화의 집", en: "PEACE HOUSE", sub: "PANMUNJOM · MDL", subEn: "PANMUNJOM · MDL", boss: "공격헬기", bossEn: "GUNSHIP", c: "#3d4f6a" },
    { id: 13, lab: "3-3", ch: 3, ko: "개성공업지구", en: "KAESONG", sub: "헬기 강습 · 공업지구", subEn: "AIR ASSAULT · INDUSTRIAL ZONE", boss: "드론 조종관", bossEn: "DRONE OPERATOR", c: "#3a5a7a" },
    { id: 20, lab: "3-4", ch: 3, ko: "남포 서해갑문", en: "NAMPO SEA LOCK", sub: "갑문 둑길 · 서해", subEn: "LOCK DIKE · WEST SEA", boss: "자주포 진지", bossEn: "ARTILLERY", c: "#2a5a7a" },
    { id: 4, lab: "3-5", ch: 3, ko: "평양 진입", en: "INTO PYONGYANG", sub: "PYONGYANG · SQUARE", subEn: "PYONGYANG · SQUARE", boss: "주력 전차", bossEn: "MAIN TANK", c: "#5a3a34" },
    { id: 15, lab: "3-6", ch: 3, ko: "흥남", en: "HEUNGNAM", sub: "열차 추격 · 비료공장 · 부두", subEn: "TRAIN CHASE · PLANT · PORT", boss: "공격헬기", bossEn: "GUNSHIP", c: "#5a3a3a" },
    { id: 19, lab: "3-7", ch: 3, ko: "원산", en: "WONSAN", sub: "낙하 강하 · 명사십리 · 항만", subEn: "PARA DROP · SANDBAR BEACH · PORT", boss: "적 지휘관", bossEn: "COMMANDER", c: "#2a5a5a" },
    { id: 23, lab: "3-8", ch: 3, ko: "신의주", en: "SINUIJU", sub: "압록강 철교 · 강변 시가전", subEn: "YALU BRIDGE · RIVERSIDE STREETS", boss: "주력 전차", bossEn: "MAIN TANK", c: "#5a4a2a" },
    { id: 5, lab: "3-9", ch: 3, ko: "압록강 · 백두산", en: "YALU & PAEKTU", sub: "CHASE · CHEONJI", subEn: "CHASE · CHEONJI", boss: "총사령관", bossEn: "SUPREME LEADER", c: "#2c4b5e" }
  ];
  const CHAPTERS = { 1: ["CHAPTER 1 · 남침", "CHAPTER 1 · INVASION"], 2: ["CHAPTER 2 · 반격", "CHAPTER 2 · COUNTERSTRIKE"], 3: ["CHAPTER 3 · 북진", "CHAPTER 3 · NORTHWARD"] };
  /* (v52) what each battlefield looks like at a glance: a badge in the quick
     strip and two feature tags on the card, so the twelve missions read as
     twelve different places rather than twelve numbers */
  const SCEN = {
    6: { ic: "🔥", ko: ["새벽 시가전", "전차"], en: ["DAWN CITY", "TANK"] },
    7: { ic: "🌫", ko: ["안개 지연전", "헬기"], en: ["FOG DELAY", "GUNSHIP"] },
    8: { ic: "🌉", ko: ["황혼 고가도로", "장갑차"], en: ["DUSK FLYOVER", "ARMOR"] },
    9: { ic: "🌧", ko: ["비 오는 시가전", "헬기"], en: ["RAIN STREETS", "GUNSHIP"] },
    10: { ic: "🏯", ko: ["유산 시가지", "지휘관"], en: ["HERITAGE", "COMMANDER"] },
    11: { ic: "🌊", ko: ["야간 해안 방어", "주력 전차"], en: ["NIGHT COAST", "MAIN TANK"] },
    12: { ic: "🚢", ko: ["상륙정 · 해안", "헬기"], en: ["LANDING", "GUNSHIP"] },
    17: { ic: "🏭", ko: ["야간 제철소", "주력 전차"], en: ["NIGHT MILL", "MAIN TANK"] },
    14: { ic: "🛶", ko: ["고무보트 도하", "다리 위 적"], en: ["RIVER CROSSING", "BRIDGE GUNNERS"] },
    1: { ic: "🏙", ko: ["서울 도심", "지휘관"], en: ["CITY", "COMMANDER"] },
    16: { ic: "🚙", ko: ["성곽 지프 돌파", "성벽 위 적"], en: ["FORTRESS JEEP RUN", "WALL GUNNERS"] },
    2: { ic: "🚧", ko: ["DMZ 철책", "장갑차"], en: ["DMZ WIRE", "ARMOR"] },
    3: { ic: "🕊", ko: ["JSA 평화의 집", "헬기"], en: ["JSA", "GUNSHIP"] },
    13: { ic: "🚁", ko: ["헬기 강습", "공업지구"], en: ["AIR ASSAULT", "INDUSTRIAL"] },
    4: { ic: "❄", ko: ["설원 시가지", "전차"], en: ["SNOW CITY", "TANK"] },
    15: { ic: "🚂", ko: ["열차 추격", "옆 선로 적 열차"], en: ["TRAIN CHASE", "ENEMY TRAINS"] },
    19: { ic: "🪂", ko: ["낙하 강하 · 해변", "장갑차"], en: ["PARA DROP · BEACH", "ARMOR"] },
    5: { ic: "🏔", ko: ["압록강 · 천지", "추격"], en: ["YALU · CHEONJI", "CHASE"] },
    18: { ic: "⛰", ko: ["산악 도로 시가전", "장갑차"], en: ["MOUNTAIN ROAD", "APC"] },
    20: { ic: "⚓", ko: ["서해갑문 둑길", "공격헬기"], en: ["SEA-LOCK DIKE", "GUNSHIP"] },
    21: { ic: "🏖", ko: ["해안 · 솔숲", "장갑차"], en: ["COAST · PINES", "APC"] },
    22: { ic: "🌾", ko: ["논 · 철책 평야", "장갑차"], en: ["PADDIES · WIRE", "APC"] },
    23: { ic: "🌉", ko: ["압록강 철교", "장갑차"], en: ["YALU BRIDGE", "APC"] }
  };

  function blank() { return { xp: 0, best: {}, diff: "normal", mode: "op", plays: 0, clears: 0, pts: 0, inv: {}, skins: ["base"], skin: "base", att: { n: 0, last: "" }, chest: { pending: 0, day: "", earned: 0 }, seen: "", uni: "u-army", unis: ["u-army"],
    /* (v87) the armory: modules bought with supply points and fitted two at a
       time; `own` is what has been unlocked, `eq` what is on the gun now */
    parts: { own: [], eq: [] },
    /* (v83) ending perks and the medal room: `end` means the finale (3-9) is
       down, which opens every mission and unlocks the golden gun; the rest are
       the lifetime bests the medal room reads */
    end: 0, goldOn: 0, flaw: 0, maxCombo: 0, maxHeads: 0, maxAcc: 0, halls: 0,
    /* (v85) the base defence: the best wave ever stood to, and the two medals
       that run can earn */
    bestSurvival: { wave: 0, score: 0 }, svRuns: 0, svIron: 0, svLast: 0 }; }
  let D = blank();
  try { const raw = JSON.parse(localStorage.getItem(KEY) || "null"); if (raw && typeof raw === "object") D = Object.assign(blank(), raw); } catch (e) {}
  if (!DIFFS[D.diff]) D.diff = "normal";
  ["inv", "chest", "att", "unis"].forEach((k) => { if (!D[k]) D[k] = blank()[k]; });
  /* (v80) Object.assign is shallow: a saved `best: null` used to overwrite
     blank()'s {} and then starsTotal() threw Object.keys(null), leaving
     the title menu empty with no way back except clearing localStorage. */
  if (!D.best || typeof D.best !== "object") D.best = {};
  if (!D.skins) D.skins = ["base"];
  if (D.pts == null) D.pts = 0;
  /* (v87) an older save has no armory yet, and a half-written one keeps only
     ids that still exist */
  if (!D.parts || typeof D.parts !== "object") D.parts = { own: [], eq: [] };
  if (!Array.isArray(D.parts.own)) D.parts.own = [];
  if (!Array.isArray(D.parts.eq)) D.parts.eq = [];
  ["end", "goldOn", "flaw", "maxCombo", "maxHeads", "maxAcc", "halls"].forEach((k) => { const v = +D[k]; D[k] = isFinite(v) && v > 0 ? v : 0; });
  /* (v85) an older save has no base defence record yet */
  if (!D.bestSurvival || typeof D.bestSurvival !== "object") D.bestSurvival = { wave: 0, score: 0 };
  D.bestSurvival.wave = Math.max(0, +D.bestSurvival.wave || 0);
  D.bestSurvival.score = Math.max(0, +D.bestSurvival.score || 0);
  ["svRuns", "svIron", "svLast"].forEach((k) => { const v = +D[k]; D[k] = isFinite(v) && v > 0 ? v : 0; });

  /* ---- (v26) the supply depot: points, the shop, lucky boxes, attendance ---- */
  const kst = (off) => { const t = new Date(Date.now() + 9 * 3600e3 + (off || 0) * 864e5); return t.toISOString().slice(0, 10); };
  const SHOP = [
    { id: "nades", ko: "수류탄 꾸러미", en: "Grenade pack", d: "다음 작전 수류탄 +2", dEn: "+2 grenades next mission", p: 60, ic: "💣" },
    { id: "mag", ko: "확장 탄창", en: "Extended mag", d: "권총 장탄 20 → 28발", dEn: "Pistol clip 20 → 28", p: 90, ic: "📦" },
    { id: "vest", ko: "방탄조끼", en: "Body armor", d: "받는 피해의 70%를 최대 60까지 흡수", dEn: "Soaks 70% of damage, 60 pts", p: 120, ic: "🦺" },
    { id: "life", ko: "구급 상자", en: "Medkit", d: "다음 작전 목숨 +1", dEn: "+1 life next mission", p: 150, ic: "🩹" },
    { id: "smg", ko: "기관단총 출격", en: "Start with SMG", d: "기관단총 90발로 시작", dEn: "Start with a 90-round SMG", p: 160, ic: "🔫" },
    { id: "shotgun", ko: "산탄총 출격", en: "Start with shotgun", d: "산탄총 16발로 시작", dEn: "Start with a 16-shell shotgun", p: 180, ic: "💥" },
    { id: "rpg", ko: "RPG 출격", en: "Start with RPG", d: "RPG 로켓 4발로 시작", dEn: "Start with 4 RPG rockets", p: 200, ic: "🚀" }
  ];
  const SKINS = [
    { id: "base", ko: "기본 강철", en: "Steel", p: 0, st: 0, c: ["#4b5563", "#22262c"] },
    { id: "desert", ko: "사막", en: "Desert", p: 200, st: 0, c: ["#b09a74", "#6e5e44"] },
    { id: "digital", ko: "디지털 위장", en: "Digital camo", p: 320, st: 0, c: ["#5a6a4a", "#2e3826"] },
    { id: "navy", ko: "해병 청색", en: "Marine blue", p: 420, st: 0, c: ["#2e4a72", "#1a2230"] },
    { id: "chrome", ko: "크롬", en: "Chrome", p: 600, st: 0, c: ["#d8dde2", "#2a2e34"] },
    { id: "gold", ko: "황금", en: "Gold", p: 0, st: 15, c: ["#e0b440", "#2a1e10"] },
    { id: "dragon", ko: "붉은 용", en: "Red dragon", p: 0, st: 30, c: ["#c8302a", "#140808"] }
  ];
  /* (v27) uniforms for your soldier: shown in the menu, the depot and on the
     result card. Looks only — no stats. */
  const UNIS = [
    { id: "u-army", ko: "육군 디지털", en: "Army digital", p: 0, st: 0 },
    { id: "u-reserve", ko: "예비군", en: "Reserve", p: 150, st: 0 },
    { id: "u-desert", ko: "사막 위장", en: "Desert", p: 300, st: 0 },
    { id: "u-snow", ko: "설상 위장", en: "Snow", p: 300, st: 0 },
    { id: "u-marine", ko: "해병대", en: "Marines", p: 450, st: 0 },
    { id: "u-sf", ko: "특전사", en: "Special forces", p: 600, st: 0 },
    { id: "u-cap", ko: "전투모 근무복", en: "Patrol cap", p: 250, st: 0 },
    { id: "u-1950", ko: "6·25 국군", en: "1950 rifleman", p: 350, st: 0 },
    { id: "u-guard", ko: "의장대", en: "Honor guard", p: 0, st: 20 }
  ];
  /* lucky box odds — the box modal shows this exact table */
  const BOX = [
    { r: 0.6, rar: ["일반", "COMMON"], cls: "c", roll: () => ({ pts: 40 + ((Math.random() * 5) | 0) * 10 }) },
    { r: 0.3, rar: ["희귀", "RARE"], cls: "r", roll: () => { const it = SHOP[(Math.random() * SHOP.length) | 0]; return { item: it.id, n: 1 }; } },
    { r: 0.1, rar: ["전설", "LEGENDARY"], cls: "l", roll: () => { const left = SKINS.filter((k) => k.p > 0 && D.skins.indexOf(k.id) < 0); return left.length ? { skin: left[(Math.random() * left.length) | 0].id } : { pts: 300 }; } }
  ];
  const ATT = [30, 40, 50, 60, 80, 100, 0];
  /* (v87) the armory — weapon modules that stay with the player between runs.
     Points buy them, rank (XP) gates the strong ones, and two are fitted at a
     time. rail.js reads the fitted pair with MGProfile.parts() at the start of
     a mission and applies them itself. */
  const PARTS = [
    { id: "cooling", ic: "❄", ko: "냉각 총열", en: "Cooling barrel", p: 300, rk: 1,
      d: "재장전 22% 빠르게 · 반동 30% 감소", dEn: "22% faster reload · 30% less recoil" },
    { id: "incendiary", ic: "🔥", ko: "소이탄", en: "Incendiary", p: 360, rk: 3,
      d: "맞힌 적이 1.8초 동안 더 불탄다", dEn: "A hit keeps the man burning for 1.8 s" },
    { id: "fuse", ic: "💥", ko: "확산 신관", en: "Wide fuse", p: 420, rk: 5,
      d: "수류탄 폭발 반경 +40%", dEn: "Grenade blast radius +40%" },
    { id: "ap", ic: "🔩", ko: "철갑 탄심", en: "AP core", p: 500, rk: 7,
      d: "보스·장갑 피해 +40%", dEn: "+40% damage to bosses and armor" }
  ];
  const PART_SLOTS = 2;
  const partById = (id) => PARTS.find((k) => k.id === id) || null;
  const partOwned = (id) => D.parts.own.indexOf(id) >= 0;
  const partEq = (id) => D.parts.eq.indexOf(id) >= 0;
  function partsFitted() {
    if (!D.parts || !Array.isArray(D.parts.eq)) return [];
    return D.parts.eq.filter((id) => partById(id) && partOwned(id)).slice(0, PART_SLOTS);
  }
  function starsTotal() { let n = 0; Object.keys(D.best || {}).forEach((k) => { n += (D.best[k] && D.best[k].stars) || 0; }); return n; }
  function addPts(n) { D.pts = Math.max(0, (D.pts || 0) + n); save(); }
  function grantChest(n) { D.chest.pending = (D.chest.pending || 0) + (n || 1); save(); }
  /* consumables owned are packed into the next real (non-practice) mission,
     one of each kind */
  function takeLoadout() {
    if (D.mode === "practice") return null;
    const L = {};
    ["nades", "mag", "vest", "life"].forEach((k) => { if ((D.inv[k] || 0) > 0) { D.inv[k]--; L[k] = k === "nades" ? 2 : 1; } });
    /* one start weapon a mission, most valuable first, so owning all three
       never packs two of them and burns a supply for nothing */
    if ((D.inv.rpg || 0) > 0) { D.inv.rpg--; L.start = "rpg"; }
    else if ((D.inv.shotgun || 0) > 0) { D.inv.shotgun--; L.start = "shotgun"; }
    else if ((D.inv.smg || 0) > 0) { D.inv.smg--; L.start = "smg"; }
    save();
    return Object.keys(L).length ? L : null;
  }
  let save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };

  function rankIdx(xp) { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][2]) i++; return i; }
  function perks(xp) {
    const r = rankIdx(xp == null ? D.xp : xp);
    const out = { hp: 100, nades: 0, reload: 1, lives: 0 };
    PERKS.forEach((p) => { if (r >= p[0]) Object.keys(p[1]).forEach((k) => { out[k] = p[1][k]; }); });
    /* (v26) every rank also trims reload time a little: 1.2% a step, 24% at 대장 */
    out.reload = Math.min(out.reload, 1 - Math.min(0.24, r * 0.012));
    return out;
  }
  function nextPerk(r) { return PERKS.find((p) => p[0] > r) || null; }

  /* an insignia drawn in SVG: bars, chevrons, diamonds, blossoms, stars */
  function insignia(i, size) {
    const s = size || 34;
    const gold = "#e8c860", silver = "#d8dde2", dark = "#1c2414";
    let body = "";
    const bar = (y) => '<rect x="7" y="' + y + '" width="26" height="4.2" rx="1" fill="' + silver + '"/>';
    const chev = (y) => '<path d="M6 ' + y + ' L20 ' + (y + 7) + ' L34 ' + y + '" stroke="' + gold + '" stroke-width="3.4" fill="none" stroke-linejoin="round"/>';
    const dia = (x, y, r) => '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * 0.8) + ' ' + y + ' L' + x + ' ' + (y + r) + ' L' + (x - r * 0.8) + ' ' + y + 'Z" fill="' + silver + '" stroke="#fff" stroke-width=".6"/>';
    const flower = (x, y, r) => { let p = ""; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - Math.PI / 2; p += '<circle cx="' + (x + Math.cos(a) * r * 0.55).toFixed(1) + '" cy="' + (y + Math.sin(a) * r * 0.55).toFixed(1) + '" r="' + (r * 0.5).toFixed(1) + '" fill="' + gold + '"/>'; } return p + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.32).toFixed(1) + '" fill="#b98a24"/>'; };
    const star = (x, y, r) => { let p = ""; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2; const rr = k % 2 ? r * 0.45 : r; p += (k ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); } return '<path d="' + p + 'Z" fill="' + silver + '" stroke="#fff" stroke-width=".5"/>'; };
    const row = (n, f, r) => { let p = ""; const gap = Math.min(10, 30 / n); for (let k = 0; k < n; k++) p += f(20 + (k - (n - 1) / 2) * gap, 20, r); return p; };
    if (i === 0) body = '<circle cx="20" cy="20" r="7" fill="none" stroke="' + silver + '" stroke-width="2.4"/>';
    else if (i <= 4) { const n = i; for (let k = 0; k < n; k++) body += bar(20 - (n * 6) / 2 + k * 6 + 1); }
    else if (i <= 8) { const n = Math.min(3, i - 4); for (let k = 0; k < n; k++) body += chev(10 + k * 6); if (i === 8) body += star(20, 33, 4); }
    else if (i === 9) body = dia(20, 20, 8).replace(silver, gold);
    else if (i <= 12) body = row(i - 9, dia, 6.5);
    else if (i <= 15) body = row(i - 12, flower, 6);
    else body = row(i - 15, star, 5.6);
    return '<svg viewBox="0 0 40 40" width="' + s + '" height="' + s + '" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="8" fill="' + dark + '" stroke="rgba(232,200,96,.55)"/>' + body + "</svg>";
  }

  /* (v26) three daily missions, the same for everyone on a given day (KST),
     drawn from this pool; progress adds up over the day's runs */
  const MIS = [
    { id: "play", n: 2, p: 60, ko: "작전 2회 출격", en: "Fly 2 missions", f: (r) => 1 },
    { id: "clear", n: 1, p: 80, ko: "작전 1회 클리어", en: "Clear a mission", f: (r) => (r.cleared ? 1 : 0) },
    { id: "kills", n: 40, p: 80, ko: "적 40명 처치", en: "Down 40 enemies", f: (r) => r.kills || 0 },
    { id: "heads", n: 15, p: 90, ko: "헤드샷 15회", en: "15 headshots", f: (r) => r.heads || 0 },
    { id: "bikes", n: 3, p: 90, ko: "오토바이 3대 격파", en: "Stop 3 bikes", f: (r) => r.bikes || 0 },
    { id: "star3", n: 1, p: 120, ko: "별 3개로 클리어", en: "Clear with 3 stars", f: (r) => (r.cleared && r.stars >= 3 ? 1 : 0) },
    { id: "combo", n: 12, p: 80, ko: "콤보 12 달성", en: "Reach a 12 combo", best: 1, f: (r) => r.combo || 0 },
    /* (v127) 파괴·보급·무피격 임무 3종 추가 — 그날의 임무 3개는 이 목록에서 날짜로 골라요 */
    { id: "break", n: 8, p: 80, ko: "소품 8개 부수기", en: "Smash 8 props", f: (r) => r.broken || 0 },
    { id: "supply", n: 3, p: 70, ko: "보급품 3개 쏴서 얻기", en: "Shoot 3 supply drops", f: (r) => r.got || 0 },
    { id: "nohit", n: 1, p: 150, ko: "한 대도 안 맞고 클리어", en: "Clear without taking a hit", f: (r) => (r.cleared && r.noHit ? 1 : 0) },
    { id: "acc", n: 60, p: 100, ko: "명중률 60% 이상으로 클리어", en: "Clear at 60%+ accuracy", best: 1, f: (r) => (r.cleared ? Math.round((r.acc || 0) * 100) : 0) }
  ];
  function dailyMis() {
    const t = kst();
    if (!D.dm || D.dm.day !== t) {
      /* a seeded shuffle of the pool by date */
      let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
      const ids = MIS.map((m) => m.id);
      for (let i = ids.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); const x = ids[i]; ids[i] = ids[j]; ids[j] = x; }
      D.dm = { day: t, ids: ids.slice(0, 3), prog: {}, got: {}, bonus: 0 };
      save();
    }
    return D.dm;
  }
  /* (v75) TODAY'S OPERATION: one open mission a day with one twist, the same
     for everyone on a given KST day. Picked once a day from the missions this
     player can already enter and kept in srn_daily, so it works offline. The
     first clear of the day pays 150P and a lucky box (a rewarded ad can double
     the points once). Launched from its own card; any other launch disarms it. */
  const DKEY = "srn_daily";
  const CMODS = [
    { id: "fire", ic: "🔥", ko: "적 화력 강화", en: "Heavy fire", d: "받는 피해 ×1.35", dEn: "Damage taken ×1.35", fx: { dmg: 1.35 } },
    { id: "one", ic: "❤️", ko: "단 한 목숨", en: "One life", d: "목숨 1개 · 보급품은 아껴 둠", dEn: "A single life · supplies stay packed", fx: { lives: 1 } },
    { id: "head", ic: "🎯", ko: "헤드샷 사냥", en: "Headhunter", d: "헤드샷 점수 2배", dEn: "Headshots score double", fx: { head: 2 } },
    { id: "bare", ic: "🎒", ko: "맨몸 출격", en: "Travel light", d: "보급품·기본 수류탄 없이", dEn: "No packed supplies or grenades", fx: { bare: 1 } },
    { id: "clock", ic: "⏱", ko: "속전속결", en: "Blitz", d: "제한 시간 25% 단축", dEn: "25% less time", fx: { clock: 0.75 } },
    { id: "boss", ic: "🛡", ko: "강철 보스", en: "Iron boss", d: "보스 체력 ×1.4", dEn: "Boss HP ×1.4", fx: { boss: 1.4 } }
  ];
  const CH_PTS = 150;
  let DC = null;
  function chSave() { try { localStorage.setItem(DKEY, JSON.stringify(DC)); } catch (e) {} }
  function dailyCh() {
    const t = kst();
    if (!DC) { try { DC = JSON.parse(localStorage.getItem(DKEY) || "null"); } catch (e) { DC = null; } }
    if (!DC || DC.day !== t || !STAGES.some((x) => x.id === DC.stage)) {
      let h = 7; for (let i = 0; i < t.length; i++) h = (h * 131 + t.charCodeAt(i) * 7) >>> 0;
      /* the missions you can enter, weighted to the ones already cleared */
      const open = STAGES.filter((x) => unlocked(x.id));
      const pool = open.length ? open : [STAGES[0]];
      h = (h * 1103515245 + 12345) >>> 0;
      const st = pool[h % pool.length];
      h = (h * 1103515245 + 12345) >>> 0;
      const md = CMODS[(h >>> 8) % CMODS.length];
      DC = { day: t, stage: st.id, mod: md.id, done: 0, armed: 0, dbl: 0 };
      chSave();
    }
    return DC;
  }
  function chMod(id) { return CMODS.find((m) => m.id === id) || CMODS[0]; }
  /* rail.js asks at the start of each run: is this run today's operation? */
  function challenge(stageId) {
    const c = dailyCh();
    if (!c.armed || c.stage !== stageId || D.mode === "practice") return null;
    const m = chMod(c.mod);
    return { id: m.id, fx: m.fx, ic: m.ic, name: ko ? m.ko : m.en, d: ko ? m.d : m.dEn, done: !!c.done };
  }
  function chArm(on) { const c = dailyCh(); c.armed = on ? 1 : 0; chSave(); }
  function chDouble() {
    const c = dailyCh();
    if (!c.done || c.dbl) return 0;
    c.dbl = 1; chSave(); addPts(CH_PTS);
    return CH_PTS;
  }

  /* (v75) star milestones: points and a lucky box at each total, paid once */
  const STAR_RW = [[5, 100], [10, 150], [20, 200], [30, 250], [45, 300], [60, 400], [69, 600]];

  function misAdd(r) {
    const dm = dailyMis(), done = [];
    dm.ids.forEach((id) => {
      const m = MIS.find((q) => q.id === id), v = m.f(r), was = dm.prog[id] || 0;
      dm.prog[id] = m.best ? Math.max(was, v) : was + v;
      if (was < m.n && dm.prog[id] >= m.n) done.push(ko ? m.ko : m.en);
    });
    return done;
  }
  function misClaim(id) {
    const dm = dailyMis(), m = MIS.find((q) => q.id === id);
    if (!m || dm.got[id] || (dm.prog[id] || 0) < m.n) return 0;
    dm.got[id] = 1; D.pts = (D.pts || 0) + m.p;
    let box = 0;
    if (!dm.bonus && dm.ids.every((k) => dm.got[k])) { dm.bonus = 1; D.chest.pending = (D.chest.pending || 0) + 1; box = 1; }
    save();
    return { p: m.p, box: box };
  }

  /* (v83) the mission rank: S / A / B / C, from the three stars, accuracy
     and the combo the run ended with. A CONTINUE caps the run at A. */
  const RK = ["C", "B", "A", "S"];
  function rankOf(r) {
    if (!r || !r.cleared) return "";
    const acc = Math.round((r.acc || 0) * 100), combo = r.combo || 0, stars = r.stars || 0;
    let i = 0;
    if (stars >= 2 || combo >= 8) i = 1;
    if (stars >= 3 || (stars >= 2 && acc >= 35)) i = 2;
    if (stars >= 3 && (acc >= 40 || r.noHit)) i = 3;
    if (r.continues > 0) i = Math.min(i, 2);
    return RK[i];
  }

  /* (v143) the rank criteria, shown on the result card: what the next rank
     needs, with this run's numbers next to it */
  function rankNext(r, rk, ko) {
    if (!r || !r.cleared || rk === "S") return "";
    const acc = Math.round((r.acc || 0) * 100), combo = r.combo || 0, stars = r.stars || 0;
    const now = ko ? " (이번: 별 " + stars + " · 명중 " + acc + "% · 콤보 " + combo + ")" : " (this run: " + stars + "★ · acc " + acc + "% · combo " + combo + ")";
    if (rk === "A" && r.continues > 0) return (ko ? "S 랭크: 이어하기 없이 · 별 3개 + 명중 40%(또는 피격 0)" : "S RANK: no continue · 3★ + 40% acc (or no hit)") + now;
    if (rk === "C") return (ko ? "B 랭크: 별 2개 또는 콤보 8" : "B RANK: 2★ or combo 8") + now;
    if (rk === "B") return (ko ? "A 랭크: 별 3개, 또는 별 2개 + 명중 35%" : "A RANK: 3★, or 2★ + 35% acc") + now;
    return (ko ? "S 랭크: 별 3개 + 명중 40%(또는 피격 0)" : "S RANK: 3★ + 40% acc (or no hit)") + now;
  }

  /* ---------------- (v161) time attack: this device's own board ----------------
     D.ta[stage][difficulty] = the five fastest clears, [seconds, score, yymmdd].
     Only whole runs count: no practice, no continue, no daily rules. */
  const TA_N = 5;
  function timeText(t) { t = Math.max(0, Math.round((+t || 0) * 10) / 10); const m = Math.floor(t / 60), q = (t - m * 60).toFixed(1); return m + ":" + (q.length < 4 ? "0" : "") + q; }
  function taList(id, diff) { const a = D.ta && D.ta[id] && D.ta[id][diff]; return Array.isArray(a) ? a.filter((x) => Array.isArray(x) && x[0] > 0) : []; }
  function taAdd(r) {
    const t = Math.round((r.time || 0) * 10) / 10;
    if (!r.cleared || r.practice || r.continues || r.chal || !(t > 1) || !DIFFS[r.diff]) return null;
    const a = taList(r.stage, r.diff), prev = a.length ? a[0][0] : 0;
    const row = [t, r.score || 0, +kst().slice(2).replace(/-/g, "")];
    a.push(row); a.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
    const pos = a.indexOf(row) + 1;
    if (!D.ta || typeof D.ta !== "object" || Array.isArray(D.ta)) D.ta = {};
    if (!D.ta[r.stage] || typeof D.ta[r.stage] !== "object") D.ta[r.stage] = {};
    D.ta[r.stage][r.diff] = a.slice(0, TA_N);
    return { t: t, pos: pos <= TA_N ? pos : 0, prev: prev };
  }

  /* ---------------- (v162) dog tags ----------------
     Two plates hang somewhere in every mission: one soldier's pair. D.tags[id]
     is a bit mask (1 first plate, 2 second). Both home = the words they left.
     Every name here is made up. */
  const TAGS = {
    6: ["일병 한도윤", "Pfc. Han Do-yun", "하룻밤만 더 막으면 된다고 했어요. 어머니께는 잘 있다고 전해 주세요.", "They said one more night would do. Tell my mother I am fine."],
    7: ["상병 오재민", "Cpl. Oh Jae-min", "대전역 앞 칼국숫집, 제대하면 다 같이 가기로 했습니다.", "We all promised to eat noodles by Daejeon Station once this is over."],
    8: ["병장 서지호", "Sgt. Seo Ji-ho", "후임들은 먼저 보냈습니다. 저는 괜찮습니다.", "I sent the younger ones ahead. I will be all right."],
    9: ["일병 문태오", "Pfc. Moon Tae-o", "무등산이 보이는 곳이라 하나도 무섭지 않았어요.", "I could see Mudeungsan from there, so I was not afraid."],
    10: ["하사 배수현", "SSgt. Bae Su-hyeon", "수학여행 때 온 길을 이렇게 다시 걸을 줄은 몰랐습니다.", "I walked this road once on a school trip. I never thought I would walk it like this."],
    21: ["상병 임가온", "Cpl. Im Ga-on", "바다가 참 조용했어요. 전쟁 중인 걸 잠깐 잊었습니다.", "The sea was so quiet that I forgot the war for a moment."],
    17: ["일병 류한결", "Pfc. Ryu Han-gyeol", "아버지가 다니시던 공장입니다. 꼭 지키고 싶었어요.", "My father worked in this plant. I wanted to keep it standing."],
    11: ["중사 노은찬", "SFC No Eun-chan", "여기서 더 물러날 곳은 없었습니다. 그래서 서 있었습니다.", "There was nowhere left to fall back to. So I stood."],
    12: ["해병 상병 진서우", "Marine Cpl. Jin Seo-u", "배 문이 열리면 앞만 보고 뛰자고, 서로 손을 꼭 잡았습니다.", "We held hands and swore to run straight ahead when the ramp came down."],
    14: ["일병 구민재", "Pfc. Gu Min-jae", "강만 건너면 우리 동네예요. 불빛이 보였어요.", "My neighbourhood is just across the river. I could see its lights."],
    1: ["병장 차윤성", "Sgt. Cha Yun-seong", "숭례문에 태극기가 다시 걸리는 걸 봤습니다. 그거면 됐습니다.", "I saw our flag go back up over Sungnyemun. That was enough."],
    18: ["상병 남시우", "Cpl. Nam Si-u", "고개를 넘을 때마다 집에 한 걸음씩 가까워진다고 셌습니다.", "At every pass I counted myself one step closer to home."],
    16: ["하사 도경준", "SSgt. Do Gyeong-jun", "성벽을 하나도 다치지 않게 하자고 다들 조심했습니다.", "We were all so careful not to hurt the old walls."],
    22: ["일병 채이든", "Pfc. Chae I-deun", "논이 우리 할아버지 댁이랑 똑같아서 자꾸 눈이 갔어요.", "The paddies looked just like my grandfather's. I kept looking."],
    2: ["상병 안로운", "Cpl. An Ro-un", "철책 너머로 새가 넘어가더라고요. 우리도 곧 갈 거라고 했어요.", "A bird flew over the wire. I said we would follow it soon."],
    3: ["중위 유하준", "1Lt. Yu Ha-jun", "이곳에서 다시 악수하는 날이 오면, 그날 저도 불러 주십시오.", "If people ever shake hands here again, call my name that day."],
    13: ["병장 공지안", "Sgt. Gong Ji-an", "멈춘 공장 달력이 그대로였습니다. 다음 장은 우리가 넘기기로 했어요.", "The factory calendar had stopped. We said we would turn the next page."],
    20: ["일병 현승우", "Pfc. Hyeon Seung-u", "둑길에 바람이 많이 불어요. 편지가 날아가서 다시 씁니다.", "It is windy on the sea wall. My letter blew away, so I am writing it again."],
    4: ["하사 마준혁", "SSgt. Ma Jun-hyeok", "지하실에서 아이들을 찾았습니다. 모두 무사합니다.", "We found children in a cellar. Every one of them is safe."],
    15: ["상병 피도현", "Cpl. Pi Do-hyeon", "할머니가 여기서 배를 타셨대요. 꼭 와 보고 싶었습니다.", "My grandmother boarded a ship here once. I always wanted to see it."],
    19: ["해병 병장 변우진", "Marine Sgt. Byeon U-jin", "모래가 정말 하얗습니다. 언젠가 여름에 놀러 오고 싶어요.", "The sand really is white. I would like to come back some summer."],
    23: ["중사 염태산", "SFC Yeom Tae-san", "철교 끝이 보였습니다. 뒤는 부탁합니다.", "I could see the end of the bridge. The rest is yours."],
    5: ["대위 선우진", "Capt. Seon U-jin", "모두 데리고 집으로 돌아가 주십시오. 한 명도 빠짐없이.", "Take them all home, please. Every last one."]
  };
  function tagMask(id) { const v = D.tags && typeof D.tags === "object" ? D.tags[id] : 0; return TAGS[id] ? (v | 0) & 3 : 0; }
  const tagPairs = () => STAGES.filter((s) => tagMask(s.id) === 3).length;
  const tagCount = () => STAGES.reduce((n, s) => n + (tagMask(s.id) & 1) + (tagMask(s.id) >> 1), 0);
  function tagTake(id, bit) {
    if (!TAGS[id] || (bit !== 1 && bit !== 2)) return null;
    const m = tagMask(id), fresh = !(m & bit);
    if (fresh) {
      if (!D.tags || typeof D.tags !== "object" || Array.isArray(D.tags)) D.tags = {};
      D.tags[id] = m | bit; save();
    }
    const t = TAGS[id], n = tagMask(id);
    return { fresh: fresh, both: n === 3, name: ko ? t[0] : t[1], words: ko ? t[2] : t[3] };
  }

  /* a finished mission: XP, records, rank-up */
  function record(r) {
    const df = DIFFS[r.diff || D.diff] || DIFFS.normal;
    const before = D.xp, r0 = rankIdx(before);
    /* (v135) practice keeps its own best score per mission, apart from the real records */
    if (r.practice) {
      if (!D.pBest || typeof D.pBest !== "object") D.pBest = {};
      const pk = r.stage || "?", pb = D.pBest[pk] || 0, sc = Math.max(0, r.score | 0);
      const pNew = sc > pb; if (pNew) { D.pBest[pk] = sc; save(); }
      return { xp: 0, before: before, after: before, rank0: r0, rank1: r0, rankUp: false, newBest: false, practice: true, pBest: Math.max(pb, sc), pPrev: pb, pNew: pNew };
    }
    let gain = Math.round((r.score || 0) / 20) + (r.cleared ? 300 + 60 * Math.max(0, STAGES.findIndex((x) => x.id === r.stage)) : 60) + (r.cleared ? (r.stars || 0) * 100 : 0);
    gain = Math.round(gain * df.xp * (r.continues ? 1 / (1 + r.continues) : 1));
    D.xp = before + gain;
    const ptsGain = Math.round(((r.score || 0) / 40 + (r.cleared ? 50 + (r.stars || 0) * 20 : 10)) * df.xp);
    D.pts = (D.pts || 0) + ptsGain;
    /* a three-star clear drops a lucky box, three a day at most */
    let box = 0;
    if (r.cleared && r.stars >= 3) { const c = D.chest; if (c.day !== kst()) { c.day = kst(); c.earned = 0; } if (c.earned < 3) { c.earned++; c.pending = (c.pending || 0) + 1; box = 1; } }
    D.plays = (D.plays || 0) + 1;
    let misDone = [];
    try { misDone = misAdd(r); } catch (e) {}
    let newBest = false, prevBest = 0;
    let rk = "";
    if (r.cleared) {
      D.clears = (D.clears || 0) + 1;
      const b = D.best[r.stage] || { score: 0, stars: 0, diff: "" };
      prevBest = b.score || 0;
      if ((r.score || 0) > b.score) { b.score = r.score || 0; newBest = true; }
      if ((r.stars || 0) > b.stars) b.stars = r.stars || 0;
      /* (v75) which of the three star goals have ever been met here */
      if (r.sf && r.sf.length === 3) { const o = b.sf || [0, 0, 0]; b.sf = o.map((v, i) => (v || r.sf[i] ? 1 : 0)); }
      const order = ["easy", "normal", "hard"];
      if (order.indexOf(r.diff) > order.indexOf(b.diff)) b.diff = r.diff;
      /* (v83) the mission's best rank, best combo and best accuracy */
      rk = rankOf(r);
      if (rk && RK.indexOf(rk) > RK.indexOf(b.rank || "")) b.rank = rk;
      if ((r.combo || 0) > (b.combo || 0)) b.combo = r.combo || 0;
      const ac = Math.round((r.acc || 0) * 100);
      if (ac > (b.acc || 0)) b.acc = ac;
      if (r.noHit) b.noHit = 1;
      D.best[r.stage] = b;
    }
    /* (v83) lifetime bests the medal room reads */
    if ((r.combo || 0) > (D.maxCombo || 0)) D.maxCombo = r.combo || 0;
    if ((r.heads || 0) > (D.maxHeads || 0)) D.maxHeads = r.heads || 0;
    if (r.cleared) {
      const ac2 = Math.round((r.acc || 0) * 100);
      if (ac2 > (D.maxAcc || 0)) D.maxAcc = ac2;
      if (r.noHit) D.flaw = 1;
    }
    /* (v83) the ending: the finale cleared opens every mission and the golden
       gun. Paid once, with a box or three and a pile of supply points. */
    let endNew = false;
    if (r.cleared && r.stage === 5 && !D.end) {
      endNew = true; D.end = 1; D.goldOn = 1;
      D.pts = (D.pts || 0) + 2000;
      D.chest.pending = (D.chest.pending || 0) + 3;
    }
    /* (v75) star milestones and today's operation */
    const starRw = [];
    if (!D.starRw) D.starRw = [];
    const sn = starsTotal();
    STAR_RW.forEach((m) => { if (sn >= m[0] && D.starRw.indexOf(m[0]) < 0) { D.starRw.push(m[0]); D.pts += m[1]; D.chest.pending = (D.chest.pending || 0) + 1; starRw.push(m); } });
    let chal = null;
    try {
      const c = dailyCh();
      if (r.chal && c.armed && c.stage === r.stage && r.cleared && !c.done) { c.done = 1; chSave(); D.pts += CH_PTS; D.chest.pending = (D.chest.pending || 0) + 1; chal = { p: CH_PTS, box: 1 }; }
    } catch (e) {}
    tally(r);
    let ta = null;
    try { ta = taAdd(r); } catch (e) { window.__taErr = String(e); }
    save();
    medalNew();
    const r1 = rankIdx(D.xp);
    return { ta: ta, starRw: starRw, chal: chal, xp: gain, pts: ptsGain, box: box, mis: misDone, before: before, after: D.xp, rank0: r0, rank1: r1, rankUp: r1 > r0, newBest: newBest, prevBest: prevBest, perk: r1 > r0 ? PERKS.filter((p) => p[0] > r0 && p[0] <= r1).map((p) => (ko ? p[2] : p[3])) : [],
      rank: rk, rankNext: rankNext(r, rk, ko), end: !!D.end, endNew: endNew };
  }

  /* (v85) a base defence run has no stars and no stage record: the wave it
     stood to, the score and the two defence medals are the whole story. It
     pays XP and supply points like any other run, from the score and the wave. */
  function recordSurvival(r) {
    const df = DIFFS[r.diff || D.diff] || DIFFS.normal;
    const before = D.xp, r0 = rankIdx(before);
    const wave = Math.max(0, r.wave | 0), score = Math.max(0, r.score | 0);
    const b0 = (D.bestSurvival && D.bestSurvival.wave) || 0;
    if (r.practice) {
      return { xp: 0, before: before, after: before, rank0: r0, rank1: r0, rankUp: false, newBest: false,
        practice: true, pts: 0, box: 0, rank: "", bestWave: b0, wave: wave, starRw: [], mis: [], chal: null, endNew: false };
    }
    if (!D.bestSurvival || typeof D.bestSurvival !== "object") D.bestSurvival = { wave: 0, score: 0 };
    const b = D.bestSurvival;
    const newBest = wave > b0 || (wave === b0 && score > (b.score || 0));
    if (wave > b0) b.wave = wave;
    if (score > (b.score || 0)) b.score = score;
    D.svRuns = (D.svRuns || 0) + 1;
    /* the two defence medals: a wall that was never touched up to wave 10, and
       a last stand held with the wall nearly gone */
    const wmax = r.wallMax || 100;
    if (wave >= 10 && r.noBreach) D.svIron = 1;
    if (wave >= 5 && wmax > 0 && (r.wall || 0) <= Math.max(1, Math.round(wmax * 0.12))) D.svLast = 1;
    const gain = Math.round((score / 20 + wave * 45) * df.xp * (r.continues ? 1 / (1 + r.continues) : 1));
    D.xp = before + gain;
    const ptsGain = Math.round((score / 40 + wave * 12) * df.xp);
    D.pts = (D.pts || 0) + ptsGain;
    D.plays = (D.plays || 0) + 1;
    if ((r.combo || 0) > (D.maxCombo || 0)) D.maxCombo = r.combo || 0;
    if ((r.heads || 0) > (D.maxHeads || 0)) D.maxHeads = r.heads || 0;
    let misDone = [];
    try { misDone = misAdd({ cleared: false, kills: r.kills, heads: r.heads, bikes: r.bikes, combo: r.combo, acc: r.acc }); } catch (e) {}
    tally(r);
    save();
    medalNew();
    const r1 = rankIdx(D.xp);
    return { xp: gain, pts: ptsGain, box: 0, mis: misDone, before: before, after: D.xp, rank0: r0, rank1: r1, rankUp: r1 > r0,
      perk: r1 > r0 ? PERKS.filter((p) => p[0] > r0 && p[0] <= r1).map((p) => (ko ? p[2] : p[3])) : [],
      newBest: newBest, bestWave: Math.max(b0, wave), wave: wave, rank: "", starRw: [], chal: null, endNew: false };
  }

  function rankName(i) { return ko ? RANKS[i][0] : RANKS[i][1]; }
  function xpBar(xp) {
    const i = rankIdx(xp);
    const lo = RANKS[i][2], hi = RANKS[i + 1] ? RANKS[i + 1][2] : lo;
    return { i: i, k: hi > lo ? (xp - lo) / (hi - lo) : 1, toNext: hi > lo ? hi - xp : 0 };
  }

  /* ---------------- (v83) medal room: records, ranks, medals ----------------
     Everything here is computed from the save, so an older save needs no
     migration: a mission without `rank`/`combo`/`acc` simply reads as unranked
     until it is cleared again. */
  function stageRecords() {
    return STAGES.map((s, i) => {
      const b = D.best[s.id] || {};
      return { id: s.id, lab: s.lab, ko: s.ko, en: s.en, ch: s.ch, rank: b.rank || "", score: b.score || 0,
        stars: b.stars || 0, combo: b.combo || 0, acc: b.acc || 0, diff: b.diff || "", order: i };
    });
  }
  /* (v129) lifetime tallies for the long medals, and a toast the moment one
     lands. An older save has no medSeen yet: it is filled silently once so
     medals already earned do not all pop at once. */
  function tally(r) {
    if (!D.tot || typeof D.tot !== "object") D.tot = {};
    ["kills", "heads", "bikes", "broken", "got"].forEach((k) => { const v = Math.max(0, (r && r[k]) | 0); D.tot[k] = (D.tot[k] || 0) + v; });
  }
  function medalNew() {
    try {
      const got = medals().filter((m) => m.got);
      if (!Array.isArray(D.medSeen)) { D.medSeen = got.map((m) => m.id); save(); return []; }
      const fresh = got.filter((m) => D.medSeen.indexOf(m.id) < 0);
      if (!fresh.length) return [];
      fresh.forEach((m) => D.medSeen.push(m.id)); save();
      fresh.forEach((m, i) => setTimeout(() => medalToast(m), 2600 + i * 2200));
      return fresh;
    } catch (e) { return []; }
  }
  function medalToast(m) {
    try {
      const t = document.createElement("div");
      t.className = "medToast";
      t.setAttribute("role", "status");
      t.innerHTML = '<span class="mi">' + m.ic + '</span><span><small>' + (ko ? "새 훈장!" : "NEW MEDAL!") + '</small><b></b><em></em></span>';
      t.querySelector("b").textContent = ko ? m.ko : m.en;
      t.querySelector("em").textContent = ko ? m.d : m.dEn;
      document.body.appendChild(t);
      requestAnimationFrame(() => t.classList.add("on"));
      setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 400); }, 3400);
    } catch (e) {}
  }
  function medals() {
    const rows = stageRecords();
    const cl = rows.filter((r) => r.stars > 0).length;
    const sN = rows.filter((r) => r.rank === "S").length;
    const chAll = (c) => rows.filter((r) => r.ch === c).every((r) => r.stars > 0);
    const T = (k) => (D.tot && D.tot[k]) || 0;
    return [
      { id: "tag1", ic: "🏷", got: tagPairs() >= 1, ko: "집으로 보낸 이름", en: "One name home", d: "한 병사의 군번줄 두 장 찾기", dEn: "Find both tags of one soldier" },
      { id: "tagAll", ic: "🕊", got: tagPairs() >= STAGES.length, p: [tagCount(), STAGES.length * 2], ko: "한 명도 빠짐없이", en: "Every last one", d: "모든 작전의 군번줄 찾기", dEn: "Find every dog tag" },
      { id: "clear1", ic: "🎖", got: cl >= 1, ko: "첫 작전", en: "First blood", d: "작전 1개 클리어", dEn: "Clear 1 mission" },
      { id: "ch1", ic: "🌆", got: chAll(1), ko: "제1장 남침 완주", en: "Chapter 1 done", d: "제1장 작전 전부 클리어", dEn: "Clear all of Ch.1" },
      { id: "ch2", ic: "🚢", got: chAll(2), ko: "제2장 반격 완주", en: "Chapter 2 done", d: "제2장 작전 전부 클리어", dEn: "Clear all of Ch.2" },
      { id: "ch3", ic: "🏔", got: chAll(3), ko: "제3장 북진 완주", en: "Chapter 3 done", d: "제3장 작전 전부 클리어", dEn: "Clear all of Ch.3" },
      { id: "end", ic: "👑", got: !!D.end, ko: "엔딩 · 압록강", en: "Ending", d: "최종 작전 3-9 클리어", dEn: "Clear the finale 3-9" },
      { id: "allclear", ic: "🏅", got: cl >= rows.length, ko: "전 작전 클리어", en: "All missions", d: "23개 작전 모두 클리어", dEn: "Clear all 23 missions" },
      { id: "s5", ic: "⭐", got: sN >= 5, ko: "S 랭크 5개", en: "5 S ranks", d: "S 랭크 5개 달성", dEn: "Earn 5 S ranks" },
      { id: "alls", ic: "🥇", got: sN >= rows.length, ko: "올 S 랭크", en: "All S ranks", d: "23개 모두 S 랭크", dEn: "S rank on all 23" },
      { id: "flaw", ic: "🛡", got: !!D.flaw, ko: "무피격 클리어", en: "Untouched", d: "한 대도 맞지 않고 클리어", dEn: "Clear without taking a hit" },
      { id: "combo25", ic: "🔥", got: (D.maxCombo || 0) >= 25, ko: "콤보 마스터", en: "Combo master", d: "콤보 25 달성", dEn: "Reach a 25 combo" },
      { id: "head30", ic: "🎯", got: (D.maxHeads || 0) >= 30, ko: "헤드샷 헌터", en: "Headhunter", d: "한 작전에서 헤드샷 30", dEn: "30 headshots in one mission" },
      { id: "acc70", ic: "📐", got: (D.maxAcc || 0) >= 70, ko: "명사수", en: "Marksman", d: "명중률 70%로 클리어", dEn: "Clear at 70% accuracy" },
      { id: "hard", ic: "💀", got: rows.some((r) => (D.best[r.id] || {}).diff === "hard"), ko: "정예 클리어", en: "Elite clear", d: "정예 난이도로 클리어", dEn: "Clear on Elite" },
      { id: "gold", ic: "🔫", got: !!D.end, ko: "황금 총기", en: "Golden gun", d: "엔딩 특전 해금", dEn: "Ending perk unlocked" },
      /* (v85) the base defence's two medals */
      { id: "svIron", ic: "🛡", got: !!D.svIron, ko: "철통 방어", en: "Iron wall", d: "방어벽 피해 없이 기지 방어 WAVE 10", dEn: "Reach wave 10 with the wall untouched" },
      { id: "svLast", ic: "🏰", got: !!D.svLast, ko: "마지막 보루", en: "Last stand", d: "방어벽이 거의 무너진 채로 WAVE 5 사수", dEn: "Hold to wave 5 with the wall nearly gone" },
      /* (v129) fourteen more, most of them lifetime totals, to 30 */
      { id: "k500", ic: "⚔", got: T("kills") >= 500, ko: "전투원", en: "Fighter", d: "누적 처치 500", dEn: "500 enemies in total", p: [T("kills"), 500] },
      { id: "k2000", ic: "🎗", got: T("kills") >= 2000, ko: "백전노장", en: "Veteran", d: "누적 처치 2000", dEn: "2000 enemies in total", p: [T("kills"), 2000] },
      { id: "h300", ic: "🔭", got: T("heads") >= 300, ko: "저격 장인", en: "Sharpshooter", d: "누적 헤드샷 300", dEn: "300 headshots in total", p: [T("heads"), 300] },
      { id: "bike30", ic: "🏍", got: T("bikes") >= 30, ko: "추격 저지", en: "Chase breaker", d: "오토바이 누적 30대 격파", dEn: "Stop 30 bikes in total", p: [T("bikes"), 30] },
      { id: "brk100", ic: "💥", got: T("broken") >= 100, ko: "파괴왕", en: "Demolisher", d: "소품 누적 100개 부수기", dEn: "Break 100 props in total", p: [T("broken"), 100] },
      { id: "sup30", ic: "📦", got: T("got") >= 30, ko: "보급 달인", en: "Supply hound", d: "보급품 누적 30개 획득", dEn: "Shoot down 30 supply drops", p: [T("got"), 30] },
      { id: "plays50", ic: "🗓", got: (D.plays || 0) >= 50, ko: "단골 출격", en: "Regular", d: "작전 50회 출격", dEn: "Deploy 50 times", p: [D.plays || 0, 50] },
      { id: "st30", ic: "✨", got: starsTotal() >= 30, ko: "별 수집가", en: "Star collector", d: "별 30개", dEn: "Collect 30 stars", p: [starsTotal(), 30] },
      { id: "stAll", ic: "🌟", got: starsTotal() >= rows.length * 3, ko: "모든 별", en: "Every star", d: "별 " + rows.length * 3 + "개 전부", dEn: "All " + rows.length * 3 + " stars", p: [starsTotal(), rows.length * 3] },
      { id: "s15", ic: "🏆", got: sN >= 15, ko: "S 랭크 15개", en: "15 S ranks", d: "S 랭크 15개 달성", dEn: "Earn 15 S ranks", p: [sN, 15] },
      { id: "combo50", ic: "☄", got: (D.maxCombo || 0) >= 50, ko: "콤보 전설", en: "Combo legend", d: "콤보 50 달성", dEn: "Reach a 50 combo" },
      { id: "acc85", ic: "🏹", got: (D.maxAcc || 0) >= 85, ko: "신궁", en: "Deadeye", d: "명중률 85%로 클리어", dEn: "Clear at 85% accuracy" },
      { id: "wave20", ic: "🧱", got: ((D.bestSurvival && D.bestSurvival.wave) || 0) >= 20, ko: "난공불락", en: "Impregnable", d: "기지 방어 WAVE 20", dEn: "Reach wave 20 in base defense" },
      { id: "general", ic: "⭐", got: rankIdx(D.xp || 0) >= RANKS.length - 1, ko: "대장 진급", en: "General", d: "최고 계급 대장 달성", dEn: "Reach the top rank, General" }
    ];
  }
  function setGold(on) { if (!D.end) return false; D.goldOn = on ? 1 : 0; save(); return true; }
  function openHall() {
    const rows = stageRecords(), mds = medals();
    const cl = rows.filter((r) => r.stars > 0).length, sN = rows.filter((r) => r.rank === "S").length;
    const got = mds.filter((m) => m.got).length, st = starsTotal();
    const row = (r) => '<div class="hRow"><span class="hl">' + r.lab + '</span><span class="hn">' + (ko ? r.ko : r.en) + '</span>' +
      '<span class="rkB ' + (r.rank || "") + '">' + (r.rank || "–") + '</span>' +
      '<span class="hs">' + (r.stars ? "★" + r.stars + " " : "") + (r.score ? r.score.toLocaleString() : (ko ? "미클리어" : "—")) +
      (r.combo ? " · " + r.combo + "C" : "") + (r.acc ? " · " + r.acc + "%" : "") + '</span></div>';
    let html = '<h3>🎖 ' + (ko ? "훈장실 · 전적" : "Medals & records") + '</h3>' +
      '<div class="hSum">' +
      '<p>' + (ko ? "클리어" : "CLEARED") + '<b>' + cl + '/' + rows.length + '</b></p>' +
      '<p>' + (ko ? "S 랭크" : "S RANKS") + '<b>' + sN + '/' + rows.length + '</b></p>' +
      '<p>' + (ko ? "별" : "STARS") + '<b>★' + st + '/' + rows.length * 3 + '</b></p>' +
      '<p>' + (ko ? "훈장" : "MEDALS") + '<b>' + got + '/' + mds.length + '</b></p>' +
      '<p>' + (ko ? "최고 콤보" : "BEST COMBO") + '<b>' + (D.maxCombo || 0) + '</b></p>' +
      '<p>' + (ko ? "최고 명중률" : "BEST ACC") + '<b>' + (D.maxAcc || 0) + '%</b></p></div>' +
      '<p class="mSelNote">🛡 ' + (ko ? "기지 방어 최고 WAVE " : "BASE DEFENSE BEST WAVE ") + ((D.bestSurvival && D.bestSurvival.wave) || 0) + '</p>' +
      '<p class="mSelNote">' + (ko ? "랭크: 별 3개 + 명중률 40%(또는 무피격)면 S · 별 3개 또는 별 2개 + 명중률 35%면 A · 별 2개 또는 콤보 8이면 B · 그 외 C · 이어하기를 쓰면 A까지"
        : "Rank: 3 stars + 40% accuracy (or untouched) = S · 3 stars, or 2 stars + 35% accuracy = A · 2 stars or an 8 combo = B · otherwise C · a continue caps at A") + '</p>';
    [1, 2, 3].forEach((c) => {
      html += '<div class="hCh">' + (CHAPTERS[c] ? (ko ? CHAPTERS[c][0] : CHAPTERS[c][1]) : "") + '</div>' + rows.filter((r) => r.ch === c).map(row).join("");
    });
    html += '<div class="hCh">' + (ko ? "훈장" : "MEDALS") + '</div><div class="mdG">' + mds.map((m) =>
      '<div class="md' + (m.got ? " got" : "") + '"><span>' + (m.got ? m.ic : "🔒") + '</span><span><b>' + (ko ? m.ko : m.en) + '</b><small>' + (ko ? m.d : m.dEn) + (!m.got && m.p ? ' · ' + Math.min(m.p[0], m.p[1]).toLocaleString() + '/' + m.p[1].toLocaleString() : '') + '</small></span></div>').join("") + '</div>';
    if (D.end) {
      html += '<div class="hCh">' + (ko ? "엔딩 특전" : "ENDING PERK") + '</div>' +
        '<div class="stRow big"><span class="n">🔫 ' + (ko ? "황금 총기" : "Golden gun") + ' <small style="color:#a9b098">' +
        (ko ? "재장전 −28% · 장갑 화력 +15% · 금빛 예광탄" : "reload −28% · +15% armor damage · gold tracers") + '</small></span>' +
        '<button type="button" data-gold="1">' + (D.goldOn ? (ko ? "켜짐" : "ON") : (ko ? "꺼짐" : "OFF")) + '</button></div>' +
        '<p class="mSelNote">' + (ko ? "엔딩 특전으로 모든 작전이 열려 있어요." : "Every mission is open with the ending perk.") + '</p>';
    } else {
      html += '<div class="hCh">' + (ko ? "엔딩 특전" : "ENDING PERK") + '</div><div class="stRow big"><span class="n">🔒 ' +
        (ko ? "최종 작전 3-9를 클리어하면 전 작전 개방 + 황금 총기" : "Clear the finale (3-9) to open every mission and the golden gun") + '</span></div>';
    }
    html += '<div class="foot"><button type="button" data-bkup>💾 ' + (ko ? "기록 백업" : "Back up") + '</button><button type="button" data-x>' + (ko ? "닫기" : "Close") + '</button></div>';
    modal(html, (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelector("[data-bkup]").addEventListener("click", () => { m.remove(); openBackup(); });
      const gb = m.querySelector("[data-gold]");
      if (gb) gb.addEventListener("click", () => { setGold(!D.goldOn); m.remove(); openHall(); });
    });
  }

  /* ---------------- (v160) carry the record to another device ----------------
     The save becomes one line of text, "SRN1-" + letters: the JSON packed with
     LZW, base64url, and a checksum so a line cut short is refused, never half
     read. Pasting one shows what is inside first. The record it replaces is
     kept in srn_profile_prev, so the swap can be undone once. */
  const PREV = "srn_profile_prev", B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function bkSum(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } let o = ""; for (let i = 0; i < 5; i++) { o += B64[h & 63]; h >>>= 6; } return o; }
  function bkPack(text) {
    const s = unescape(encodeURIComponent(text)), dict = new Map();
    let next = 256, bits = 9, buf = 0, nb = 0, out = "", w = "";
    const put = (v) => { for (let i = bits - 1; i >= 0; i--) { buf = (buf << 1) | ((v >> i) & 1); if (++nb === 6) { out += B64[buf]; buf = 0; nb = 0; } } };
    const code = (k) => (k.length === 1 ? k.charCodeAt(0) : dict.get(k));
    for (let i = 0; i < s.length; i++) {
      const k = w + s[i];
      if (k.length === 1 || dict.has(k)) { w = k; continue; }
      put(code(w));
      if (next < 65536) { dict.set(k, next++); if (next > (1 << bits)) bits++; }
      w = s[i];
    }
    if (w) put(code(w));
    if (nb) out += B64[buf << (6 - nb)];
    return out;
  }
  function bkUnpack(t) {
    const dict = []; let bits = 9, buf = 0, nb = 0, prev = null, out = "";
    for (let i = 0; i < t.length; i++) {
      const v = B64.indexOf(t[i]); if (v < 0) return null;
      for (let q = 5; q >= 0; q--) {
        buf = (buf << 1) | ((v >> q) & 1);
        if (++nb < bits) continue;
        const c = buf, top = 256 + dict.length; buf = 0; nb = 0;
        let e;
        if (c < 256) e = String.fromCharCode(c); else if (c < top) e = dict[c - 256]; else if (c === top && prev !== null) e = prev + prev[0]; else return null;
        out += e; if (out.length > 400000) return null;
        if (prev !== null && top < 65536) dict.push(prev + e[0]);
        /* the writer is one entry ahead of the reader */
        if (256 + dict.length + 1 > (1 << bits) && bits < 17) bits++;
        prev = e;
      }
    }
    try { return decodeURIComponent(escape(out)); } catch (e) { return null; }
  }
  function backupCode() {
    let st = []; try { st = JSON.parse(localStorage.getItem("srn_story") || "[]"); } catch (e) {}
    let tut = ""; try { tut = localStorage.getItem("srn_tut") || ""; } catch (e) {}
    const js = JSON.stringify({ v: 1, d: D, s: st, t: tut === "1" ? 1 : 0 });
    return "SRN1-" + bkPack(js) + bkSum(js);
  }
  /* only plain numbers and short plain words get in: a pasted line can come
     from anyone, and parts of the save are printed into the menu */
  function bkClean(o, deep) {
    if (typeof o === "number") return isFinite(o) ? o : 0;
    if (typeof o === "boolean" || o === null) return o;
    if (typeof o === "string") return /^[\w\-:. ]{0,40}$/.test(o) ? o : "";
    if (!o || typeof o !== "object" || deep > 6) return null;
    if (Array.isArray(o)) return o.slice(0, 400).map((v) => bkClean(v, deep + 1));
    const r = {};
    Object.keys(o).slice(0, 400).forEach((k) => { if (/^[\w\-]{1,24}$/.test(k) && k !== "__proto__" && k !== "constructor") r[k] = bkClean(o[k], deep + 1); });
    return r;
  }
  function readCode(text) {
    const m = /SRN1-([\w\-]+)/.exec(String(text || "").replace(/\s+/g, ""));
    if (!m || m[1].length < 12) return null;
    const js = bkUnpack(m[1].slice(0, -5));
    if (!js || bkSum(js) !== m[1].slice(-5)) return null;
    let o = null; try { o = JSON.parse(js); } catch (e) { return null; }
    if (!o || o.v !== 1 || !o.d || typeof o.d !== "object" || Array.isArray(o.d)) return null;
    const d = bkClean(o.d, 0);
    if (typeof d.xp !== "number" || d.xp < 0 || !d.best || typeof d.best !== "object") return null;
    return { d: d, s: Array.isArray(o.s) ? o.s.filter((x) => typeof x === "number" && isFinite(x)).slice(0, 200) : [], t: o.t ? 1 : 0 };
  }
  function bkSee(d) {
    const st = STAGES.reduce((n, s) => n + Math.max(0, Math.min(3, ((d.best || {})[s.id] || {}).stars | 0)), 0), cl = STAGES.filter((s) => (((d.best || {})[s.id] || {}).stars | 0) > 0).length;
    return { rank: rankName(rankIdx(d.xp || 0)), st: st, cl: cl, pts: Math.max(0, d.pts | 0), wave: ((d.bestSurvival || {}).wave) | 0 };
  }
  function restore(r) {
    try {
      /* two swaps in a row must not push the real record out: the one kept is never the smaller */
      const now = localStorage.getItem(KEY), kept = prevSave();
      if (now && !(kept && kept.d.xp > (D.xp || 0) && kept.d.xp !== r.d.xp)) localStorage.setItem(PREV, JSON.stringify({ d: now, s: localStorage.getItem("srn_story") || "" }));
      localStorage.setItem(KEY, JSON.stringify(r.d));
      if (localStorage.getItem(KEY) !== JSON.stringify(r.d)) throw new Error("write");
      if (r.s) localStorage.setItem("srn_story", typeof r.s === "string" ? r.s : JSON.stringify(r.s));
      if (r.t) localStorage.setItem("srn_tut", "1");
    } catch (e) { window.__restoreErr = String(e); return false; }
    save = () => {};     /* the page is about to reload: nothing may write the old record back */
    return true;
  }
  function prevSave() {
    try { const p = JSON.parse(localStorage.getItem(PREV) || "null"), d = p && JSON.parse(p.d); return d && typeof d.xp === "number" ? { d: d, s: p.s || "[]", t: 0 } : null; } catch (e) { return null; }
  }
  function openBackup() {
    const code = backupCode(), prev = prevSave(), me = bkSee(D);
    const line = (x) => (ko ? x.rank + " · 별 " + x.st + "개 · 클리어 " + x.cl + "/" + STAGES.length + " · " + x.pts.toLocaleString() + "P" : x.rank + " · " + x.st + "★ · cleared " + x.cl + "/" + STAGES.length + " · " + x.pts.toLocaleString() + "P");
    modal('<h3>💾 ' + (ko ? "기록 백업" : "Back up record") + '</h3><p class="mSelNote">' +
      (ko ? "이 기기의 기록을 글자 한 줄로 바꿔 드려요. 복사해서 메모나 나에게 보내기에 넣어 두고, 새 휴대폰에서 붙여 넣으면 그대로 이어져요." :
        "Turns this device's record into one line of text. Keep it in a note, paste it on a new phone and carry on.") + "</p>" +
      '<div class="hCh">' + (ko ? "이 기기의 기록" : "THIS DEVICE") + '</div><p class="bkMe">' + line(me) + "</p>" +
      '<textarea class="bkT" readonly rows="3" aria-label="' + (ko ? "백업 코드" : "backup code") + '"></textarea>' +
      '<div class="foot"><button type="button" class="bkGo" data-bk="copy">' + (ko ? "코드 복사" : "Copy code") + "</button>" + (navigator.share ? '<button type="button" data-bk="send">' + (ko ? "보내기" : "Send") + "</button>" : "") + "</div>" +
      '<div class="hCh">' + (ko ? "다른 기기에서 가져오기" : "BRING ONE IN") + "</div>" +
      '<textarea class="bkT" data-bkin rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="' + (ko ? "SRN1- 로 시작하는 코드를 붙여 넣으세요" : "Paste a code that starts with SRN1-") + '"></textarea>' +
      '<p class="bkMsg" role="status"></p><div class="foot"><button type="button" data-bk="check">' + (ko ? "코드 확인" : "Check code") + "</button></div>" +
      (prev ? '<div class="stRow"><span class="n">↩ ' + (ko ? "가져오기 전 기록" : "Record before the swap") + ' <small style="color:#a9b098">' + line(bkSee(prev.d)) + '</small></span><button type="button" data-bk="undo">' + (ko ? "되돌리기" : "Undo") + "</button></div>" : "") +
      '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => {
      const out = m.querySelector(".bkT"), inp = m.querySelector("[data-bkin]"), msg = m.querySelector(".bkMsg"), chk = m.querySelector('[data-bk="check"]');
      out.value = code;
      out.addEventListener("focus", () => out.select());
      m.querySelector("[data-x]").addEventListener("click", close);
      let ready = null;
      const say = (t, bad) => { msg.textContent = t; msg.classList.toggle("bad", !!bad); };
      const swap = (r) => { if (restore(r)) { say(ko ? "바꿨어요. 다시 불러오는 중이에요." : "Done. Reloading."); setTimeout(() => { try { location.reload(); } catch (e) {} }, 500); } else say(ko ? "저장 공간에 쓸 수 없어서 바꾸지 못했어요. 지금 기록은 그대로예요." : "Could not write to storage. Your record is unchanged.", 1); };
      inp.addEventListener("input", () => { ready = null; chk.textContent = ko ? "코드 확인" : "Check code"; chk.classList.remove("bkGo"); say(""); });
      m.querySelectorAll("[data-bk]").forEach((b) => b.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        const a = b.getAttribute("data-bk");
        if (a === "copy") {
          const ok = () => toast(ko ? "백업 코드를 복사했어요" : "Backup code copied"), no = () => { out.focus(); out.select(); let y = false; try { y = document.execCommand("copy"); } catch (er) {} if (y) ok(); else toast(ko ? "길게 눌러 직접 복사해 주세요" : "Press and hold to copy it yourself"); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, no); else no();
        } else if (a === "send") navigator.share({ title: ko ? "지금 바로 쏴! 백업 코드" : window.MGJA ? window.MGJA("Shoot Right Now backup code") : "Shoot Right Now backup code", text: code }).catch(() => {});
        else if (a === "undo") { const p = prevSave(); if (p) { b.disabled = true; swap(p); } }
        else if (ready) { chk.disabled = true; swap(ready); }
        else {
          const r = readCode(inp.value);
          if (!r) { say(!inp.value.trim() ? (ko ? "먼저 코드를 붙여 넣어 주세요." : "Paste a code first.") : (ko ? "읽을 수 없는 코드예요. 처음부터 끝까지 복사됐는지 확인해 주세요." : "That code can't be read. Check that all of it was copied."), 1); return; }
          ready = r;
          say((ko ? "이 코드의 기록: " : "In this code: ") + line(bkSee(r.d)) + (ko ? ". 지금 기록과 바뀌고, 한 번은 되돌릴 수 있어요." : ". It replaces the current record, and you can undo it once."));
          chk.textContent = ko ? "이 기록으로 바꾸기" : "Use this record"; chk.classList.add("bkGo");
        }
      }));
    });
  }

  window.MGProfile = {
    TAGS: TAGS, tagMask: tagMask, tagTake: tagTake, tagPairs: () => tagPairs(), tagCount: () => tagCount(), openTags: () => openTags(),
    timeText: timeText, taList: taList, openTimes: (k) => openTimes(k),
    backupCode: backupCode, readCode: readCode, openBackup: () => openBackup(), prevSave: prevSave,
    RANKS: RANKS, DIFFS: DIFFS, STAGES: STAGES,
    stageLab: (id) => { const st = STAGES.find((x) => x.id === id); return st ? st.lab : ""; },
    openStory: () => openStory(),
    get data() { return D; },
    get xp() { return D.xp; },
    get diff() { return D.diff; },
    get diffDef() { return DIFFS[D.diff] || DIFFS.normal; },
    get practice() { return D.mode === "practice"; },
    rankIdx: rankIdx, rankName: rankName, perks: perks, insignia: insignia, record: record, xpBar: xpBar,
    /* (v83) ending perks, ranks and the medal room */
    rankOf: rankOf, RK: RK, records: stageRecords, medals: medals, openHall: openHall,
    get end() { return !!D.end; },
    get gold() { return { unlocked: !!D.end, on: !!(D.end && D.goldOn) }; },
    setGold: setGold,
    uni: () => D.uni || "u-army", UNIS: UNIS,
    challenge: challenge, chArm: chArm, chDouble: chDouble, get chDone() { return !!dailyCh().done; }, STAR_RW: STAR_RW, starsTotal: () => starsTotal(),
    takeLoadout: takeLoadout, get skin() { return D.skin || "base"; }, get pts() { return D.pts || 0; }, SHOP: SHOP, SKINS: SKINS,
    /* (v87) the armory: what is unlocked, what is fitted, and the pair rail.js
       reads at the start of a mission */
    PARTS: PARTS, PART_SLOTS: PART_SLOTS,
    parts: () => partsFitted(),
    partsState: () => ({ own: D.parts.own.slice(), eq: D.parts.eq.slice(), fits: partsFitted(), slots: PART_SLOTS, rank: rankIdx(D.xp) }),
    openArmory: () => openShop("part"),
    /* (v85) the base defence's records */
    recordSurvival: recordSurvival, get bestSurvival() { return D.bestSurvival || { wave: 0, score: 0 }; },
    get svMedals() { return { iron: !!D.svIron, last: !!D.svLast, runs: D.svRuns || 0 }; },
    reset: function () { D = blank(); save(); DC = null; try { localStorage.removeItem(DKEY); } catch (e) {} refresh(); }
  };

  /* ---------------- title menu ---------------- */
  const css = document.createElement("style");
  css.textContent = `
  #mgMenu{position:relative;width:min(560px,100%);margin:auto;text-align:left;word-break:keep-all}
  .mRank{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid rgba(201,184,113,.32);border-radius:14px;
    background:linear-gradient(180deg,rgba(30,38,22,.85),rgba(14,18,10,.85));box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
  .mRank svg{flex:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
  .mRank .rk{flex:1;min-width:0}
  .mRank .rk b{display:block;font-size:16px;font-weight:900;color:#f2ecd0;letter-spacing:.01em}
  .mRank .rk small{display:block;margin-top:2px;font:700 10px/1.3 ui-monospace,monospace;letter-spacing:.12em;color:#a9b098;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mXp{height:6px;margin-top:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}
  .mXp i{display:block;height:100%;background:linear-gradient(90deg,#9cc45a,#e8c860);border-radius:4px}
  .mIcons{display:flex;gap:6px}
  .mIco{width:40px;height:40px;border-radius:12px;border:1px solid rgba(201,184,113,.35);background:rgba(255,255,255,.04);color:#d9ddcd;
    display:grid;place-items:center;cursor:pointer;touch-action:manipulation;padding:0}
  .mIco.off{color:#6f7764}
  .mIco.off .w1,.mIco.off .w2{opacity:.12}
  .mHead{text-align:center;margin:22px 0 18px}
  .mHead .tKicker{margin:0 0 12px}
  .mHead .tSub{margin:12px 0 0}
  .mGo{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;padding:12px 18px;border:2px solid var(--khaki);border-radius:16px;
    background:linear-gradient(180deg,#56682f,#2c3820);color:#fff;cursor:pointer;touch-action:manipulation;text-align:left;
    box-shadow:0 14px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.18);font:inherit}
  .mGo:active{transform:translateY(1px)}
  .mGo .pl{flex:none;width:44px;height:44px;border-radius:50%;background:rgba(0,0,0,.28);display:grid;place-items:center}
  .mGo b{display:block;font-size:clamp(18px,5vw,22px);font-weight:900}
  .mGo small{display:block;margin-top:4px;font:700 11px/1 ui-monospace,monospace;letter-spacing:.2em;color:#e2dbb0}
  /* (v85) 기지 방어 작전 — the endless mode has its own door on the title */
  .mSurv{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0 0;min-height:62px;padding:10px 14px;border:2px solid #5f9ec4;border-radius:16px;
    background:linear-gradient(180deg,rgba(34,62,78,.96),rgba(12,22,30,.96));color:#fff;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;
    box-shadow:0 10px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12)}
  .mSurv:active{transform:translateY(1px)}
  .mSurv .ic{flex:none;font-size:26px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
  .mSurv .tx{flex:1;min-width:0}
  .mSurv b{display:block;font-size:clamp(15px,4.2vw,17px);font-weight:900}
  .mSurv small{display:block;margin-top:3px;font:700 10px/1.25 ui-monospace,monospace;letter-spacing:.12em;color:#a8d0e0}
  .mSurv em{font-style:normal;font:900 12px/1 ui-monospace,monospace;letter-spacing:.06em;color:#ffd54a;white-space:nowrap}
  .mRow{display:flex;gap:8px;margin:12px 0 0}
  .mSeg{flex:1;display:flex;padding:3px;border-radius:12px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.08)}
  .mSeg button{flex:1;min-height:38px;border:0;border-radius:9px;background:transparent;color:#a9b098;font-family:inherit;font-weight:800;font-size:13px;line-height:1;cursor:pointer;touch-action:manipulation;letter-spacing:.02em}
  .mSeg button.on{background:linear-gradient(180deg,#e2d08a,#b9a55c);color:#1b1f10;box-shadow:0 2px 8px rgba(0,0,0,.4)}
  .mSeg.mode button.on[data-v=practice]{background:linear-gradient(180deg,#8fd0e8,#4f98b8)}
  .mNote{margin:8px 2px 0;font-size:12px;color:#98a28c;min-height:16px}
  .mList{display:grid;gap:8px;margin:16px 0 0}
  .mSelHead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:14px 2px 0}
  .mSelHead b{font:900 14px/1 inherit;letter-spacing:.02em;color:#f2ecd0}
  .mSelHead .mStarN{font:800 11px/1 ui-monospace,monospace;letter-spacing:.1em;color:#ffd54a;white-space:nowrap}
  .mSelNote{margin:5px 2px 0;font-size:11px;line-height:1.35;color:#98a28c}
  .mPick{display:flex;gap:6px;margin:10px 0 0;overflow:auto;padding-bottom:2px}
  .mPick button{flex:none;min-height:40px;padding:0 12px;border-radius:999px;border:1px solid rgba(201,184,113,.35);
    background:rgba(255,255,255,.05);color:#c3cbb4;font-family:inherit;font-weight:800;font-size:12px;line-height:1;cursor:pointer;touch-action:manipulation;white-space:nowrap}
  .mPick button.on{background:linear-gradient(180deg,#e2d08a,#b9a55c);color:#1b1f10;border-color:#e2d08a}
  .mStrip{display:flex;gap:6px;margin:8px 0 0;overflow-x:auto;padding:2px 2px 6px;scroll-snap-type:x proximity}
  .mChip{flex:none;width:54px;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
    border-radius:12px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(180deg,rgba(40,48,30,.9),rgba(16,20,12,.92));
    color:#dfe6d2;font-family:inherit;cursor:pointer;touch-action:manipulation;scroll-snap-align:start;padding:4px 0}
  .mChip b{font:900 12px/1 ui-monospace,monospace;letter-spacing:.02em}
  .mChip i{font-style:normal;font-size:15px;line-height:1.05}
  .mChip s{font:700 8px/1 ui-monospace,monospace;text-decoration:none;color:#ffd54a;letter-spacing:.5px}
  .mChip.done{border-color:rgba(201,184,113,.6);background:linear-gradient(180deg,rgba(72,84,48,.95),rgba(24,30,16,.95))}
  .mChip.next{border-color:#ffd54a;box-shadow:0 0 0 1px #ffd54a inset,0 4px 12px rgba(255,213,74,.18)}
  .mChip:active{transform:translateY(1px)}
  .mChip.lock,.mCard.lock{opacity:.5;filter:grayscale(.7)}
  .mCard .tx .tg{display:flex;gap:4px;margin-top:5px;flex-wrap:wrap}
  .mCard .tx .tg i{font-style:normal;font:700 9px/1 ui-monospace,monospace;letter-spacing:.04em;color:#cfd8bd;
    border:1px solid rgba(207,216,189,.28);border-radius:999px;padding:3px 7px;background:rgba(255,255,255,.04)}
  .mCard .tx b .reco{display:inline-block;margin-left:6px;padding:2px 6px;border-radius:6px;background:#ffd54a;color:#221a04;
    font-style:normal;font-size:9px;font-weight:900;letter-spacing:.08em;vertical-align:2px}
  .mList h3{margin:12px 2px 2px;font:800 11px/1 ui-monospace,monospace;letter-spacing:.26em;color:#8f9a7c}
  .mCard{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:8px 12px 8px 8px;border-radius:14px;
    border:1px solid rgba(255,255,255,.12);background:linear-gradient(90deg,var(--c) 0,rgba(20,24,16,.92) 62%);color:#eef1e6;cursor:pointer;
    touch-action:manipulation;text-align:left;font:inherit;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.4)}
  .mCard:active{transform:translateY(1px)}
  .mCard .no{flex:none;width:46px;height:46px;border-radius:11px;background:rgba(0,0,0,.35);display:grid;place-items:center;
    font:900 15px/1 ui-monospace,monospace;color:#f2ecd0;border:1px solid rgba(255,255,255,.14)}
  .mCard .tx{flex:1;min-width:0}
  .mCard .tx b{display:block;font-size:16px;font-weight:900}
  .mCard .tx small{display:block;margin-top:3px;font:700 10px/1.2 ui-monospace,monospace;letter-spacing:.14em;color:#b8c0a6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mCard .rc{flex:none;text-align:right}
  .mCard .rc i{display:block;font-style:normal;font-size:15px;letter-spacing:2px;color:#ffd54a}
  .mCard .rc i.n{color:#5a604e}
  .mCard .rc em{display:block;margin-top:3px;font:700 11px/1 ui-monospace,monospace;font-style:normal;color:#c9cfb8}
  .mCard.clear:after{content:"CLEAR";position:absolute;right:-26px;top:9px;transform:rotate(35deg);background:#c9b871;color:#1b1f10;
    font:900 8px/1 ui-monospace,monospace;letter-spacing:.14em;padding:3px 26px}
  .mCard.clear .rc{margin-right:12px}
  .mFoot{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin:18px 0 0;font-size:12px;color:#8a947c}
  .mFoot b{color:#e6e2cf}
  .mEco{display:flex;gap:8px;margin:12px 0 0}
  .mAtt{flex:1.6;display:flex;flex-direction:column;align-items:stretch;gap:6px;white-space:nowrap;padding:8px 10px;border-radius:14px;border:1px solid rgba(255,214,90,.45);background:linear-gradient(180deg,rgba(90,70,20,.75),rgba(40,30,8,.75));color:#fff;cursor:pointer;font:inherit;text-align:left;touch-action:manipulation}
  .mAtt.done{border-color:rgba(255,255,255,.14);background:rgba(255,255,255,.05)}
  .mAtt b{display:block;font-size:14px}.mAtt small{display:block;font-size:11px;color:#e8dcb0;margin-top:2px}
  .mAtt .dots{display:flex;gap:3px;justify-content:space-between}
  .mAtt .dots i{width:18px;height:18px;border-radius:5px;background:rgba(255,255,255,.1);font:900 10px/18px ui-monospace,monospace;text-align:center;font-style:normal;color:#bbb}
  .mAtt .dots i.on{background:#e8c860;color:#1b1406}.mAtt .dots i.now{outline:2px solid #ffe14a;animation:mPulse 1s infinite}
  @keyframes mPulse{50%{transform:scale(1.15)}}
  .mShopBtn{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:14px;border:1px solid rgba(140,200,255,.45);background:linear-gradient(180deg,#244a6a,#14283a);color:#fff;cursor:pointer;font:inherit;touch-action:manipulation;position:relative}
  .mShopBtn b{font-size:14px}.mShopBtn small{font:800 11px/1 ui-monospace,monospace;color:#ffd54a}
  .medToast{position:fixed;left:50%;top:14px;z-index:9999;transform:translate(-50%,-140%);display:flex;gap:10px;align-items:center;padding:10px 16px 10px 12px;border-radius:14px;background:rgba(24,30,20,.94);border:1px solid #d9b24a;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.45);transition:transform .35s cubic-bezier(.2,.9,.3,1.2);pointer-events:none;max-width:88vw}.medToast.on{transform:translate(-50%,0)}.medToast .mi{font-size:28px}.medToast small{display:block;color:#f2cf62;font:900 11px/1.2 ui-monospace,monospace;letter-spacing:.08em}.medToast b{display:block;font-size:15px}.medToast em{display:block;font-style:normal;font-size:12px;color:#c9cfb8}
  .mShopBtn .badge{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;border-radius:10px;background:#e8402a;color:#fff;font:900 11px/20px ui-monospace,monospace;padding:0 5px}
  .mStoryBtn{display:flex;align-items:center;gap:10px;width:100%;margin:8px 0 0;padding:10px 12px;border-radius:14px;border:1px solid rgba(232,200,112,.45);background:linear-gradient(90deg,#2a2412,#14120a);color:#fff;font:inherit;cursor:pointer;text-align:left}
  .mStoryBtn span{font-size:22px}.mStoryBtn b{display:block;font-size:14px}.mStoryBtn small{display:block;font-size:11px;color:#c9b871;margin-top:2px}
  #mgModal .stCh{margin:14px 0 6px;font:800 12px/1 ui-monospace,monospace;letter-spacing:.16em;color:#c9b871}
  #mgModal .stRow{display:flex;align-items:center;gap:6px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)}
  #mgModal .stRow .n{flex:1;min-width:0;font-size:13px;font-weight:700}#mgModal .stRow .n i{font-style:normal;color:#a9b098;font:700 11px ui-monospace,monospace;margin-right:6px}
  #mgModal .stRow button{flex:none;min-height:40px;padding:0 10px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font-family:inherit;font-weight:800;font-size:12px;line-height:1;cursor:pointer}
  #mgModal .stRow button:disabled{opacity:.3;cursor:default}
  #mgModal .taD{border-bottom:1px solid rgba(255,255,255,.07)}
  #mgModal .taD summary,#mgModal .taD.no{display:flex;align-items:center;gap:8px;min-height:40px;font-size:13px;font-weight:700}
  #mgModal .taD summary{cursor:pointer;list-style:none}#mgModal .taD summary::-webkit-details-marker{display:none}
  #mgModal .taD .n{flex:1;min-width:0}#mgModal .taD .n i{font-style:normal;color:#a9b098;font:700 11px ui-monospace,monospace;margin-right:6px}
  #mgModal .taD b{font:800 14px/1 ui-monospace,monospace;color:#ffd54a}#mgModal .taD.no{color:#7f8772}#mgModal .taD.no b{color:#7f8772}
  #mgModal .taD ol{margin:0 0 8px;padding:0 0 0 26px;color:#a9b098;font-size:12px}#mgModal .taD li{padding:4px 0}#mgModal .taD li b{margin-right:10px;color:#f2ecd0}#mgModal .taD li small{float:right}
  #mgModal .tgR{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07);color:#8a927c}
  #mgModal .tgR.on{color:#f2ecd0}#mgModal .tgR .n{flex:1;min-width:0;font-size:13px;font-weight:700}#mgModal .tgR .n i{font-style:normal;color:#a9b098;font:700 11px ui-monospace,monospace;margin-right:6px}#mgModal .tgR small{color:#a9b098;font-weight:600}
  #mgModal .tgR b{font:800 13px/1 ui-monospace,monospace}#mgModal .tgR.on b{color:#ffd54a}#mgModal .tgR q{flex-basis:100%;margin-top:4px;font-size:13px;line-height:1.5;color:#d6e4b8;quotes:none;word-break:keep-all}
  #mgModal .stRow.big{border:1px solid rgba(232,200,112,.4);border-radius:12px;padding:9px 10px;margin-top:8px;background:rgba(232,200,112,.06)}
  #mgModal .stRow.big .n{color:#f4e6b8}
  .mChest{display:flex;align-items:center;gap:10px;width:100%;margin:8px 0 0;padding:10px 12px;border-radius:14px;border:2px solid #ffd54a;background:linear-gradient(90deg,#6a3a10,#2a1606);color:#fff;font:inherit;cursor:pointer;animation:mPulse 1.4s infinite}
  .mChest b{font-size:15px}.mChest span{font-size:22px}
  .mLoad{margin:6px 2px 0;font-size:11px;color:#a8d8ff}
  .mMe{display:flex;align-items:center;gap:10px;margin:10px 0 0;padding:6px 10px 6px 6px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:radial-gradient(ellipse at 20% 60%,rgba(201,184,113,.18),transparent 60%),rgba(255,255,255,.04)}
  .mMe .av{flex:none;width:64px;height:80px;display:flex;align-items:flex-end;justify-content:center}
  .mMe .av img{width:64px;height:80px}
  .mMe .t{flex:1;min-width:0}.mMe .t b{display:block;font-size:14px}.mMe .t small{display:block;font-size:11px;color:#a9b098;margin-top:2px}
  .mMe button{flex:none;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(201,184,113,.5);background:rgba(201,184,113,.14);color:#f2ecd0;font-family:inherit;font-weight:800;font-size:12px;line-height:1;cursor:pointer}
  #mgModal .it .av{height:96px;display:flex;justify-content:center}#mgModal .it .av img{height:96px}
  .mDaily{margin:8px 0 0;padding:8px 10px;border-radius:14px;border:1px solid rgba(255,140,60,.45);background:linear-gradient(135deg,rgba(255,120,40,.14),rgba(255,255,255,.03))}
  .mDaily h4{margin:0 0 6px;font-size:12px;letter-spacing:.06em;color:#ffb36a;display:flex;justify-content:space-between;gap:8px}
  .mDaily h4 small{color:#d8c6a8;font-weight:600;letter-spacing:0;text-align:right}
  .mDaily button{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.25);color:#f2ecd0;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation}
  .mDaily .no{flex:none;font:900 13px/1 ui-monospace,monospace;color:#ffd54a}
  .mDaily .tx{flex:1;min-width:0}.mDaily .tx b{display:block;font-size:14px;font-weight:900}.mDaily .tx small{display:block;margin-top:3px;font-size:11px;line-height:1.35;color:#e6c9a0}
  .mDaily em{flex:none;font-style:normal;padding:6px 10px;border-radius:999px;background:#c2561e;color:#fff;font:800 12px/1 inherit;font-weight:800}
  .mDaily.done em{background:transparent;color:#9be07a;border:1px solid rgba(155,224,122,.5)}
  .mCard .tg i.sg{background:rgba(255,213,74,.14);color:#ffd54a}
  .mMis{margin:8px 0 0;padding:8px 10px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04)}
  .mMis h4{margin:0 0 6px;font-size:12px;letter-spacing:.06em;color:#c9b871;display:flex;justify-content:space-between}
  .mMis h4 small{color:#a9b098;font-weight:600;letter-spacing:0}
  .mMis .m{display:flex;align-items:center;gap:8px;font-size:12px;margin:4px 0}
  .mMis .m span{flex:1;min-width:0}.mMis .m i{display:block;height:4px;border-radius:2px;background:rgba(255,255,255,.1);margin-top:3px;overflow:hidden}
  .mMis .m i b{display:block;height:100%;background:#c9b871}
  .mMis .m button{flex:none;min-width:64px;min-height:36px;border-radius:8px;border:0;background:rgba(255,255,255,.08);color:#999;font:800 11px/1 ui-monospace,monospace}
  .mMis .m button.ok{background:#3d6a2a;color:#fff;cursor:pointer;animation:mPulse 1.2s infinite}.mMis .m button.got{background:transparent;color:#7a8a6a}
  #mgModal{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:calc(var(--sat) + 14px) calc(var(--sar) + 14px) calc(var(--sab) + 14px) calc(var(--sal) + 14px);font-family:Pretendard,system-ui,sans-serif;color:#fff}
  #mgModal .mc{width:min(520px,100%);max-height:calc(100vh - 28px - var(--sat) - var(--sab));overflow:auto;border-radius:18px;border:1px solid rgba(201,184,113,.4);background:linear-gradient(180deg,#1c2414,#0e120a);padding:16px}
  #mgModal .mcWrap{position:relative;width:min(520px,100%);max-height:calc(100vh - 28px - var(--sat) - var(--sab));display:flex}
  #mgModal .mcWrap>.mc{width:100%}
  #mgModal .mX{position:absolute;top:8px;right:8px;z-index:3;width:44px;height:44px;display:grid;place-items:center;
    border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(10,14,8,.88);color:#fff;
    font:900 19px/1 system-ui,-apple-system,sans-serif;cursor:pointer;touch-action:manipulation;
    box-shadow:0 4px 12px rgba(0,0,0,.45)}
  #mgModal .mX:active{transform:translateY(1px);filter:brightness(1.2)}
  #mgModal h3{padding-right:52px}
  #mgModal h3{margin:0;font-size:20px}#mgModal .bal{float:right;margin-right:50px;font:900 15px/1.4 ui-monospace,monospace;color:#ffd54a}
  #mgModal .tabs{display:flex;gap:6px;margin:12px 0}
  #mgModal .tabs button{flex:1;min-height:38px;border-radius:10px;border:0;background:rgba(255,255,255,.07);color:#bbb;font-family:inherit;font-weight:800;font-size:13px;line-height:1;cursor:pointer}
  #mgModal .tabs button.on{background:#c9b871;color:#1b1f10}
  #mgModal .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  #mgModal .it{display:flex;flex-direction:column;gap:4px;padding:10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);text-align:left;color:#fff;font:inherit;cursor:pointer}
  #mgModal .it .ic{font-size:26px}#mgModal .it b{font-size:14px}#mgModal .it small{font-size:11px;color:#a9b098;min-height:28px}
  #mgModal .it em{font-style:normal;align-self:flex-start;padding:4px 10px;border-radius:999px;background:#3d6a2a;font:800 12px/1.2 ui-monospace,monospace}
  #mgModal .it em.no{background:#5a3030}#mgModal .it em.own{background:#2a4a6a}
  #mgModal .it.on{outline:2px solid #ffd54a}
  #mgModal .sw{display:flex;gap:4px}#mgModal .sw i{width:22px;height:14px;border-radius:3px}
  #mgModal .foot{display:flex;gap:8px;margin-top:12px}#mgModal .foot button{flex:1;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;font-family:inherit;font-weight:800;font-size:14px;line-height:1;cursor:pointer}
  #mgModal .box{display:block;margin:18px auto;font-size:88px;background:none;border:0;cursor:pointer;animation:mShake 1.2s infinite}
  @keyframes mShake{0%,100%{transform:rotate(0)}10%{transform:rotate(-8deg)}20%{transform:rotate(8deg)}30%{transform:rotate(0)}}
  #mgModal .prize{text-align:center;margin:10px 0}#mgModal .prize small{display:block;font-weight:800;letter-spacing:.1em}#mgModal .prize b{display:block;font-size:22px;margin-top:6px}
  #mgModal .prize.c b{color:#e8e8e8}#mgModal .prize.r b{color:#6ac8ff}#mgModal .prize.l b{color:#ffd54a;text-shadow:0 0 14px rgba(255,200,60,.6)}
  #mgModal table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}#mgModal td{padding:6px;border-bottom:1px solid rgba(255,255,255,.08)}
  #mgToast{position:fixed;left:50%;top:max(16px,var(--sat));transform:translateX(-50%);z-index:90;padding:10px 16px;border-radius:12px;background:rgba(20,26,14,.95);border:1px solid #c9b871;color:#fff;font:800 14px/1.3 Pretendard,system-ui,sans-serif;max-width:92vw;text-align:center}
  @media (orientation:landscape) and (max-height:600px){
    #mgMenu{width:min(980px,100%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:0 22px;align-items:start}
    #mgMenu .mL{grid-column:1}
    #mgMenu .mR{grid-column:2;grid-row:1 / span 2}
    .mHead{margin:12px 0 12px}.mHead h1{font-size:clamp(30px,6vw,46px)}.mHead .tKicker{display:none}
    .mList{margin:0}.mCard{min-height:52px}.mCard .no{width:40px;height:40px;font-size:13px}
    .mSelHead{margin:0 2px 0}.mSelNote{display:none}
    .mStrip{gap:4px;padding-bottom:4px}.mChip{width:44px;min-height:46px}.mChip b{font-size:11px}.mChip i{font-size:12px}.mChip s{font-size:7px}
    .mCard .tx .tg{margin-top:3px}.mCard .tx .tg i{font-size:8px;padding:2px 6px}
    #mgMenu .mR{max-height:calc(100vh - 24px - var(--sat) - var(--sab));overflow:auto;padding-right:4px}
    .mFoot{display:none}
  }
  /* (v83) medal room: rank badges, record rows and medals */
  .mHallBtn{flex:1}
  .mHallRow{display:flex;gap:8px;margin:8px 0 0}
  .mHallRow .mStoryBtn{flex:1;width:auto;min-width:0;margin:0}
  .mHallRow .mStoryBtn span:last-child{min-width:0}
  .mHallRow .mStoryBtn b,.mHallRow .mStoryBtn small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .mGoldBtn.on{border-color:#ffd54a;background:linear-gradient(90deg,#4a3608,#1a1204);box-shadow:0 0 0 1px rgba(255,213,74,.5) inset}
  #mgModal .bkT{display:block;width:100%;box-sizing:border-box;margin:6px 0 0;padding:9px 10px;border-radius:10px;border:1px solid rgba(201,184,113,.35);background:rgba(0,0,0,.35);color:#cfe0b4;font:600 16px/1.35 ui-monospace,monospace;word-break:break-all;resize:none;user-select:text;-webkit-user-select:text;touch-action:auto}
  #mgModal .bkT[readonly]{font-size:11px;color:#9fb086}
  #mgModal .bkMe{margin:6px 0 0;font-size:13px;font-weight:700;color:#f2ecd0}
  #mgModal .bkMsg{min-height:18px;margin:8px 0 0;font-size:13px;line-height:1.45;color:#d6e4b8}#mgModal .bkMsg.bad{color:#ff9d86}
  #mgModal .foot button.bkGo{background:#3d6a2a;border-color:#9cc45a}
  .hSum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0 0}
  .hSum p{margin:0;padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font-size:11px;letter-spacing:.04em;color:#a9b098}
  .hSum p b{display:block;margin-top:2px;font:900 15px/1.1 ui-monospace,monospace;color:#f2ecd0}
  #mgModal .hCh{margin:14px 0 2px;font:800 11px/1 ui-monospace,monospace;letter-spacing:.16em;color:#8f9a7c}
  .hRow{display:grid;grid-template-columns:42px minmax(0,1fr) 26px minmax(86px,auto);gap:6px;align-items:center;padding:6px 8px;border-radius:9px;background:rgba(255,255,255,.04);margin:4px 0}
  .hRow .hl{font:900 11px/1 ui-monospace,monospace;color:#c9b871}
  .hRow .hn{font-size:12px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .hRow .hs{font:700 10px/1.2 ui-monospace,monospace;color:#a9b098;text-align:right;white-space:nowrap}
  .rkB{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;font:900 13px/1 ui-monospace,monospace;background:#2a2f24;color:#6f7764;border:1px solid rgba(255,255,255,.1)}
  .rkB.S{background:linear-gradient(180deg,#ffe98a,#d8a520);color:#2a1e04;border-color:#ffe98a;box-shadow:0 0 10px rgba(255,214,90,.45)}
  .rkB.A{background:linear-gradient(180deg,#d8e8f4,#8aa8c0);color:#141c24;border-color:#d8e8f4}
  .rkB.B{background:linear-gradient(180deg,#c9b08a,#8a6a3e);color:#1c1408;border-color:#c9b08a}
  .rkB.C{background:#3a3f34;color:#9aa38c;border-color:rgba(255,255,255,.14)}
  .mdG{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0 0}
  .mdG .md{display:flex;gap:8px;align-items:center;padding:7px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.03);opacity:.45}
  .mdG .md.got{opacity:1;border-color:rgba(255,214,90,.45);background:linear-gradient(135deg,rgba(255,214,90,.13),rgba(255,255,255,.03))}
  .mdG .md span{font-size:18px;line-height:1}
  .mdG .md b{display:block;font-size:12px}
  .mdG .md small{display:block;font-size:10px;color:#a9b098;line-height:1.25}
  .railRk{display:inline-grid;place-items:center;min-width:40px;height:40px;padding:0 8px;border-radius:10px;font:900 24px/1 ui-monospace,monospace;margin:0 auto 6px;background:#2a2f24;color:#9aa38c}
  .railRk.S{background:linear-gradient(180deg,#ffe98a,#d8a520);color:#2a1e04;box-shadow:0 0 16px rgba(255,214,90,.5)}
  .railRk.A{background:linear-gradient(180deg,#d8e8f4,#8aa8c0);color:#141c24}
  .railRk.B{background:linear-gradient(180deg,#c9b08a,#8a6a3e);color:#1c1408}
  .railRk.C{background:#3a3f34;color:#cfd6c4}
  /* ===== (v106) title menu renewal: glass panels over the live 3D dusk city ===== */
  #mgMenu{position:relative;width:min(560px,100%);margin:auto;text-align:left;word-break:keep-all}
  .mHead{position:relative;text-align:center;margin:2px 0 16px}
  .mEmblem{width:68px;height:68px;margin:0 auto 12px;border-radius:22px;display:grid;place-items:center;
    background:radial-gradient(120% 120% at 30% 0%,rgba(255,232,170,.2),rgba(201,184,113,.05) 60%),rgba(10,18,16,.5);
    border:1px solid rgba(232,208,138,.42);
    box-shadow:0 14px 30px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.16),0 0 30px rgba(240,196,110,.12);
    -webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2)}
  .mEmblem svg{display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
  .mHead .tKicker{margin:0 0 10px;font:800 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.32em;color:#e2cd8c;text-transform:uppercase;text-shadow:0 1px 8px rgba(0,0,0,.6)}
  .mHead .tKicker:before,.mHead .tKicker:after{content:"";display:inline-block;width:24px;height:1px;background:linear-gradient(90deg,transparent,#e2cd8c);vertical-align:middle;margin:0 10px;opacity:.85}
  .mHead .tKicker:after{transform:scaleX(-1)}
  .mHead h1{color:transparent}
  .mHead h1 em{font-style:normal;color:transparent}
  .mHead .tSub{margin:14px auto 0;max-width:420px;font-size:clamp(13px,3.5vw,15px);line-height:1.5;color:#d3d8c4;text-shadow:0 1px 10px rgba(0,0,0,.65)}
  /* primary CTA */
  .mGo{display:flex;align-items:center;gap:14px;width:100%;min-height:76px;padding:12px 20px 12px 14px;border-radius:22px;
    border:1px solid rgba(255,236,176,.72);color:#fff;cursor:pointer;touch-action:manipulation;text-align:left;font:inherit;
    background:linear-gradient(180deg,#75893c 0%,#465a22 52%,#2a3718 100%);
    box-shadow:0 20px 40px rgba(0,0,0,.55),0 0 0 1px rgba(8,12,6,.6),inset 0 1px 0 rgba(255,255,255,.28),0 0 36px rgba(201,184,113,.18);
    transition:transform .12s ease,filter .12s ease,box-shadow .12s ease}
  .mGo:hover{filter:brightness(1.08)}
  .mGo:active{transform:translateY(1px)}
  .mGo:focus-visible,.mSurv:focus-visible,.mOps:focus-visible,.mIco:focus-visible,.mSeg button:focus-visible,.mCard:focus-visible,.mChip:focus-visible,.mPick button:focus-visible{outline:2px solid #ffe08a;outline-offset:2px}
  .mGo .pl{flex:none;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#1f2911;
    background:linear-gradient(180deg,#fff0bd,#e2c169 60%,#b08b3d);box-shadow:0 4px 10px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.65)}
  .mGo .pl svg{width:24px;height:24px;margin-left:2px}
  .mGo b{display:block;font-size:clamp(19px,5.2vw,23px);font-weight:900;letter-spacing:.01em}
  .mGo small{display:block;margin-top:5px;font:800 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;color:#e9e0b4}
  /* secondary modes: base defence + mission select */
  .mSecs{display:grid;gap:9px;margin-top:10px}
  /* (v144) 360px 폭(갤럭시 S 등)에서 기지 방어·작전 카드가 화면 오른쪽 밖으로 9px 밀려 나가고, 'CAMPAIGN'이 옆 버튼을 침범했어요.
     그리드 칸이 글자 폭만큼 넓어지지 않게(min-width:0) 하고, 긴 영어 줄은 안에서 줄바꿈해요. */
  .mSecs>*{min-width:0;max-width:100%}
  .mSecs .tx b,.mSecs .tx small{overflow-wrap:anywhere}
  .mSeg button{min-width:0!important;padding:0 3px!important;font-size:clamp(9.5px,2.95vw,13px)!important;letter-spacing:0!important}
  .mSurv{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;margin:0;padding:10px 14px;border-radius:18px;
    border:1px solid rgba(128,196,234,.5);color:#fff;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;
    background:linear-gradient(180deg,rgba(40,76,98,.62),rgba(10,24,34,.78));
    -webkit-backdrop-filter:blur(12px) saturate(1.15);backdrop-filter:blur(12px) saturate(1.15);
    box-shadow:0 12px 28px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.14)}
  .mSurv:active{transform:translateY(1px)}
  .mSurv .ic{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;font-size:22px;line-height:1;background:rgba(255,255,255,.08);border:1px solid rgba(160,214,240,.25)}
  .mSurv .tx{flex:1;min-width:0}
  .mSurv b{display:block;font-size:clamp(15px,4.2vw,17px);font-weight:900}
  .mSurv small{display:block;margin-top:3px;font:700 10px/1.25 ui-monospace,monospace;letter-spacing:.1em;color:#a8d4e6}
  .mSurv em{font-style:normal;font:900 12px/1 ui-monospace,monospace;letter-spacing:.06em;color:#ffd54a;white-space:nowrap;padding:7px 10px;border-radius:999px;background:rgba(0,0,0,.28);border:1px solid rgba(255,213,74,.35)}
  .mOps{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:10px 14px;border-radius:18px;color:#f2ecd2;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;
    border:1px solid rgba(232,208,138,.26);background:linear-gradient(180deg,rgba(30,40,30,.58),rgba(10,16,13,.74));
    -webkit-backdrop-filter:blur(12px) saturate(1.15);backdrop-filter:blur(12px) saturate(1.15);
    box-shadow:0 10px 26px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.08)}
  .mOps:active{transform:translateY(1px)}
  .mOps .ic{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;font-size:20px;color:#e8d28c;background:rgba(201,184,113,.1);border:1px solid rgba(201,184,113,.28)}
  .mOps .tx{flex:1;min-width:0}
  .mOps b{display:block;font-size:clamp(15px,4.2vw,16px);font-weight:900}
  .mOps small{display:block;margin-top:3px;font:700 10px/1.25 ui-monospace,monospace;letter-spacing:.1em;color:#b9c2a8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mOps em{font-style:normal;font-size:18px;color:#c9b871}
  /* rank card */
  .mRank{margin-top:12px;padding:12px 14px;border:1px solid rgba(232,208,138,.24);border-radius:20px;
    background:linear-gradient(180deg,rgba(18,30,24,.62),rgba(8,14,11,.78));
    -webkit-backdrop-filter:blur(14px) saturate(1.15);backdrop-filter:blur(14px) saturate(1.15);
    box-shadow:0 12px 28px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.07)}
  .mRank .rk b{color:#f8f0d2;font-size:17px}
  .mRank .rk small{color:#b4bc9f}
  .mRow{display:flex;gap:8px;margin:10px 0 0;flex-wrap:wrap}
  .mSeg{flex:1 1 150px;min-width:0;display:flex;padding:3px;border-radius:14px;background:rgba(6,12,10,.55);border:1px solid rgba(232,208,138,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .mSeg.mode{flex:1 1 130px}
  .mSeg.diff{flex:1.6 1 170px}
  .mSeg button{flex:1;min-width:0;min-height:40px;border:0;border-radius:11px;background:transparent;color:#aab29c;font-family:inherit;font-weight:800;font-size:13px;line-height:1;cursor:pointer;touch-action:manipulation;letter-spacing:.01em;padding:0 2px;white-space:nowrap}
  ${ko ? "" : ".mSeg button{font-size:12px;letter-spacing:0}"}
  .mSeg button.on{background:linear-gradient(180deg,#f0d98a,#bfa55a);color:#1b1f10;box-shadow:0 2px 10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.4)}
  .mSeg.mode button.on[data-v=practice]{background:linear-gradient(180deg,#9ad8ee,#4f98b8);color:#082030}
  .mNote{margin:8px 2px 0;font-size:12px;line-height:1.4;color:#b3bca4;text-shadow:0 1px 6px rgba(0,0,0,.6)}
  .mMe{margin:10px 0 0;padding:8px 12px 8px 8px;border-radius:18px;border:1px solid rgba(232,208,138,.18);
    background:radial-gradient(ellipse at 12% 60%,rgba(201,184,113,.16),transparent 58%),rgba(10,18,15,.62);
    -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  .mMe button{border:1px solid rgba(232,208,138,.45);background:rgba(201,184,113,.16);border-radius:12px;color:#f6eecf}
  .mEco{gap:8px;margin:10px 0 0}
  .mAtt{border-radius:18px;border:1px solid rgba(255,214,90,.42);background:linear-gradient(180deg,rgba(84,64,20,.62),rgba(30,22,8,.74));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 24px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.1)}
  .mAtt.done{border-color:rgba(255,255,255,.12);background:rgba(14,20,16,.6)}
  .mShopBtn{border-radius:18px;border:1px solid rgba(140,200,255,.4);background:linear-gradient(180deg,rgba(34,70,102,.72),rgba(10,24,38,.8));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  .mStoryBtn{margin:8px 0 0;border-radius:16px;border:1px solid rgba(232,208,138,.22);background:linear-gradient(90deg,rgba(44,38,20,.7),rgba(10,14,10,.72));-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .mHallRow .mStoryBtn{flex:1;margin:0}
  .mHallRow{margin:8px 0 0}
  .mTri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 0}
  .mTri button{min-height:60px;padding:8px 4px;border:1px solid rgba(232,208,138,.22);border-radius:16px;background:rgba(255,255,255,.05);color:#f2ecd0;font-family:inherit;font-weight:800;font-size:12.5px;line-height:1.25;cursor:pointer;word-break:keep-all;touch-action:manipulation}
  .mTri button span{display:block;margin-bottom:4px;font-size:19px;line-height:1}
  .mTri button:active{transform:scale(.97)}
  .mTri.mSide{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}
  .mTri small{display:block;margin-top:3px;font-size:11px;font-weight:600;color:#a9b098}
  #mgModal .mpV{display:block;width:100%;max-width:330px;max-height:56vh;margin:4px auto 0;touch-action:manipulation}
  #mgModal .mpS{cursor:pointer;outline:none}
  #mgModal .mpS.on circle:last-child,#mgModal .mpS:focus-visible circle:last-child{stroke:#fff;stroke-width:2.4}
  #mgModal .mpP{transform-box:fill-box;transform-origin:center;animation:mpPulse 1.4s ease-out infinite}
  @keyframes mpPulse{from{transform:scale(.8);opacity:1}to{transform:scale(1.9);opacity:0}}
  @media (prefers-reduced-motion:reduce){#mgModal .mpP{animation:none}}
  .mDaily{border-radius:18px;border-color:rgba(255,150,70,.42);background:linear-gradient(135deg,rgba(255,120,40,.14),rgba(12,18,14,.66));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  .mMis{border-radius:16px;border-color:rgba(232,208,138,.16);background:rgba(10,16,13,.58);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .mCard{border-radius:18px;border:1px solid rgba(232,208,138,.16);background:linear-gradient(90deg,var(--c) 0,rgba(12,18,15,.82) 58%);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 24px rgba(0,0,0,.36)}
  .mChip{border-radius:14px;border-color:rgba(232,208,138,.18);background:linear-gradient(180deg,rgba(24,34,28,.72),rgba(8,14,11,.82))}
  .mPick button{border-radius:999px;border-color:rgba(232,208,138,.28);background:rgba(14,22,18,.55);color:#c9d0b8}
  .mSelHead{margin:4px 2px 0}
  .mSelHead b{font-size:15px;letter-spacing:.04em;color:#f4e9c4}
  .mSelNote{color:#aeb69e}
  .mList h3{color:#c9b871;letter-spacing:.24em}
  /* mission panel: its own glass sheet in the single-column (portrait) flow */
  .mR{margin-top:14px;padding:14px 12px 12px;border-radius:22px;border:1px solid rgba(232,208,138,.16);
    background:linear-gradient(180deg,rgba(10,17,14,.6),rgba(6,11,9,.74));
    -webkit-backdrop-filter:blur(14px) saturate(1.1);backdrop-filter:blur(14px) saturate(1.1);
    box-shadow:0 16px 36px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.06)}
  /* bottom settings chips (sound · graphics · haptics · gear from platform.js) */
  .mSettings{display:flex;justify-content:center;margin:16px 0 0}
  .mIcons{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
  .mIco{display:inline-flex;align-items:center;justify-content:center;gap:7px;width:auto;min-width:44px;min-height:44px;padding:0 14px;border-radius:999px;
    border:1px solid rgba(232,208,138,.3);background:rgba(10,18,15,.58);color:#e4e4d2;font:800 12px/1 inherit;letter-spacing:.02em;cursor:pointer;touch-action:manipulation;
    -webkit-backdrop-filter:blur(10px) saturate(1.15);backdrop-filter:blur(10px) saturate(1.15);
    box-shadow:0 8px 20px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.08);transition:background .12s ease,border-color .12s ease,color .12s ease}
  .mIco:hover{background:rgba(28,40,32,.72);border-color:rgba(232,208,138,.55)}
  .mIco:active{transform:translateY(1px)}
  .mIco svg{flex:none}
  .mIco.off{color:#8a927e;border-color:rgba(255,255,255,.14)}
  .mIco.off .w1,.mIco.off .w2{opacity:.12}
  .mFoot{margin:14px 0 0;font-size:12px;color:#98a28c}
  .mFoot + .mFoot{margin-top:2px}
  /* two-column layout: wide desktop and landscape phones */
  @media (min-width: 900px), (orientation: landscape) and (max-height: 600px){
    #mgMenu{width:min(1000px,100%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:0 24px;align-items:start}
    #mgMenu .mL{grid-column:1}
    #mgMenu .mR{grid-column:2;grid-row:1 / span 2;margin-top:0;max-height:calc(100vh - 28px - var(--sat) - var(--sab));overflow:auto;padding:14px 12px 12px}
    #mgMenu .mOps{display:none}
    .mHead{margin:0 0 12px}
    .mHead h1{font-size:clamp(34px,4.4vw,52px)}
    .mEmblem{width:54px;height:54px;border-radius:18px;margin-bottom:8px}
    .mHead .tKicker{display:none}
    .mGo{min-height:66px}
    .mCard{min-height:54px}
    .mFoot{display:none}
  }`;
  document.head.appendChild(css);

  const SVG = {
    play: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    /* (v106) title emblem: a ringed star with a chevron, the lobby badge */
    emblem: '<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="tEmbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#e8c873"/><stop offset="1" stop-color="#a97f35"/></linearGradient></defs><circle cx="32" cy="32" r="28" fill="none" stroke="url(#tEmbG)" stroke-width="2"/><circle cx="32" cy="32" r="22.5" fill="none" stroke="url(#tEmbG)" stroke-width="1" stroke-dasharray="2.5 3.5" opacity=".6"/><path d="M32 15.5l4.3 9.8 10.7 1-8.1 7.2 2.4 10.5-9.3-5.6-9.3 5.6 2.4-10.5-8.1-7.2 10.7-1z" fill="url(#tEmbG)"/><path d="M22 50.5l10 4.2 10-4.2" fill="none" stroke="url(#tEmbG)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></svg>',
    hap: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 9a5.5 5.5 0 0 0 0 6M19.5 9a5.5 5.5 0 0 1 0 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    snd: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h3l4-3.6v13.2L7 15H4z" fill="currentColor"/><path class="w1" d="M14.6 8.6a4.6 4.6 0 0 1 0 6.8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path class="w2" d="M17.4 6a8.2 8.2 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    gfx: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 20h8M12 17v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 13l3-3 2.5 2.5L17 8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const L = ko
    ? { kicker: "SHOOT RIGHT NOW · 20XX", sub: "남침에서 인천 상륙, 그리고 북진까지 — 블록 세상 레일 슈팅", go: "작전 개시", goAll: "전 작전 완료 · 처음부터", mode: { op: "작전", practice: "연습" }, ops: "작전 선택", toNext: "다음 계급까지", max: "최고 계급", next: "다음 보상", none: "기록 없음", best: "최고",
        noteOp: "목숨을 다 잃으면 이어하기(CONTINUE) · 계급 경험치 획득", notePr: "연습 모드: 죽지 않음 · 해금된 작전만 선택 · 경험치·기록 없음", hint: "<span>탭/클릭 <b>사격</b></span><span><b>R</b> 재장전</span><span><b>Space·S</b> 꾹 누르면 엄폐</span><span><b>G</b> 수류탄</span><span><b>Q·1·2</b> 무기 교체</span>", hintT: "<span>화면 탭 <b>사격</b></span><span><b>재장전</b> 버튼을 꾹 = 엄폐</span><span><b>수류탄</b> 버튼</span><span><b>교체</b> 버튼으로 특수무기</span><span>오른손 엄지로 조준</span>" }
    : { kicker: "20XX · RAIL SHOOTER", sub: "A block-world military rail shooter", go: "START MISSION", goAll: "ALL CLEAR · FROM THE TOP", mode: { op: "CAMPAIGN", practice: "PRACTICE" }, ops: "MISSIONS", toNext: "to next rank", max: "Top rank", next: "Next reward", none: "No record", best: "BEST",
        noteOp: "Lose every life and you can CONTINUE · earns rank XP", notePr: "Practice: no deaths · unlocked missions only · no XP or records", hint: "<span>Tap/click <b>fire</b></span><span><b>R</b> reload</span><span>Hold <b>Space·S</b> to take cover</span><span><b>G</b> grenade</span><span><b>Q·1·2</b> swap weapon</span>", hintT: "<span>Tap <b>fire</b></span><span>Hold <b>reload</b> = take cover</span><span><b>grenade</b> button</span><span><b>swap</b> for the special gun</span><span>Aim with your thumb</span>" };

  /* (v94) the keyboard line belongs on a machine with a keyboard. A phone, a
     tablet or an app webview gets the touch line instead — the PC keys were
     showing at the bottom of the lobby on the tester's phone. */
  function hintHtml() {
    let kb = false;
    try {
      kb = !!(window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches)
        && (navigator.maxTouchPoints || 0) === 0
        && Math.min(window.innerWidth || 0, window.innerHeight || 0) >= 600
        && !window.Toss && !window.__nativeApp;
    } catch (e) { kb = false; }
    return kb ? L.hint : L.hintT;
  }

  function nextStage() {
    for (let i = 0; i < STAGES.length; i++) { const id = STAGES[i].id; if (!(D.best[id] && D.best[id].stars > 0)) return id; }
    return 0;
  }

  /* (v53) a new soldier opens the missions in order: a mission is open when
     the one before it in the ladder has been cleared (or it is the first).
     (v68) the ladder is strictly sequential — 1-5 Gyeongju opens 1-6 Gangneung,
     which opens 1-7 Ulsan & Pohang, then 1-8 Busan — so the shortcuts that used
     to jump straight to 11 / 17 are gone. A save that already holds a record
     for a mission keeps it open through D.best, so older progress survives.
     Test runs (navigator.webdriver) and ?unlock=1 open all. */
  function unlocked(id) {
    if (navigator.webdriver || /[?&]unlock=1/.test(location.search)) return true;
    /* (v83) the ending perk: once the finale is down every mission is open */
    if (D.end) return true;
    const i = STAGES.findIndex((x) => x.id === id);
    if (i <= 0) return true;
    const pv = D.best[STAGES[i - 1].id];
    return !!(pv && pv.stars > 0) || !!(D.best[id] && D.best[id].stars > 0);
  }
  function toast(t, ms) {
    let el = document.getElementById("mgToast");
    if (!el) { el = document.createElement("div"); el.id = "mgToast"; document.body.appendChild(el); }
    el.textContent = t; el.style.display = "";
    clearTimeout(toast._t); toast._t = setTimeout(() => { el.style.display = "none"; }, ms || 2400);
  }
  function modal(html, bind) {
    const old = document.getElementById("mgModal"); if (old) old.remove();
    const m = document.createElement("div"); m.id = "mgModal";
    /* (v94) the panel scrolls, so the "닫기" button at its foot could sit a
       whole screen below the fold and the popup looked like it had no way out
       (바사팔 테스터). A close button now rides in the top-right corner, over
       the scroll, in every popup; the backdrop and the foot button stay. */
    m.innerHTML = '<div class="mcWrap"><button class="mX" type="button" aria-label="' +
      (ko ? "닫기" : "Close") + '">✕</button><div class="mc">' + html + "</div></div>";
    m.addEventListener("click", (e) => { if (e.target === m || e.target.classList.contains("mcWrap")) close(); });
    const close = () => { m.remove(); refresh(); };
    document.body.appendChild(m);
    const x = m.querySelector(".mX");
    if (x) x.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); close(); });
    if (bind) bind(m, close);
    return m;
  }
  /* (v63) the story archive: every opening and ending you have reached,
     the chapter endings and the finale, replayable from the menu */
  function openStory() {
    const S = window.MGStory || {}, eps = S.eps || {}, ends = S.ends || {}, chs = S.chapters || {};
    const clr = (id) => !!(D.best[id] && D.best[id].stars > 0);
    let html = '<h3>📖 ' + (ko ? "스토리 · 엔딩 다시 보기" : "Story & endings") + "</h3>";
    [1, 2, 3].forEach((c) => {
      html += '<div class="stCh">' + (CHAPTERS[c] ? (ko ? CHAPTERS[c][0] : CHAPTERS[c][1]) : "") + "</div>";
      STAGES.filter((st) => st.ch === c).forEach((st) => {
        const op = !!eps[st.id] && unlocked(st.id), en = !!ends[st.id] && clr(st.id);
        html += '<div class="stRow"><span class="n"><i>' + st.lab + "</i>" + (ko ? st.ko : st.en) + "</span>" +
          '<button type="button" data-sk="open" data-sid="' + st.id + '"' + (op ? "" : " disabled") + ">" + (ko ? "오프닝" : "Opening") + "</button>" +
          '<button type="button" data-sk="end" data-sid="' + st.id + '"' + (en ? "" : " disabled") + ">" + (op && !en ? "🔒 " : "") + (ko ? "엔딩" : "Ending") + "</button></div>";
      });
      const ch = chs[c];
      if (ch) {
        const ok = clr(ch.after);
        html += '<div class="stRow big"><span class="n">' + (ch.final ? "👑 " : "🎬 ") + (ok ? (ko ? ch.title : ch.titleEn) : "???") + " <small style=\"color:#a9b098\">" + (ch.final ? (ko ? "최종 엔딩" : "FINAL ENDING") : (ko ? "챕터 엔딩" : "CHAPTER ENDING")) + "</small></span>" +
          '<button type="button" data-sk="chap" data-sid="' + c + '"' + (ok ? "" : " disabled") + ">" + (ok ? (ko ? "보기" : "Watch") : "🔒") + "</button></div>";
      }
    });
    if (eps[24] && epiOpen()) html += '<div class="stRow big"><span class="n">🌸 ' + (ko ? "에필로그 · " + eps[24].ko : "Epilogue · " + eps[24].en) + '</span><button type="button" data-sk="open" data-sid="24">' + (ko ? "오프닝" : "Opening") + '</button><button type="button" data-sk="end" data-sid="24"' + (ends[24] ? "" : " disabled") + ">" + (ko ? "엔딩" : "Ending") + "</button></div>";
    html += '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>";
    modal(html, (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelectorAll("[data-sk]").forEach((b) => b.addEventListener("click", () => {
        if (b.disabled) return;
        const k = b.getAttribute("data-sk"), id = +b.getAttribute("data-sid");
        m.remove();
        if (!(window.MGStoryPlay && window.MGStoryPlay(k, id))) toast(ko ? "지금은 재생할 수 없어요" : "Can't play that right now");
      }));
    });
  }
  /* (v154) three doors that give nothing and take nothing: fight a boss you
     have beaten again, see the war on a map, listen to the soundtrack */
  function openBosses() {
    const clr = (id) => !!(D.best[id] && D.best[id].stars > 0) || !!D.end;
    const n = STAGES.filter((s) => clr(s.id)).length;
    let html = '<h3>⚔ ' + (ko ? "보스 재도전" : "Boss rematch") + '</h3><p class="mSelNote">' +
      (ko ? "이긴 작전의 보스와 바로 다시 싸워요. 목숨이 떨어져도 계속하고, 보상과 기록은 남지 않아요." : "Go straight back to a boss you have beaten. You cannot lose here, and no rewards or records are kept.") + "</p>";
    if (!n) html += '<p class="mSelNote">' + (ko ? "작전을 하나 클리어하면 첫 보스가 열려요." : "Clear one mission to open the first boss.") + "</p>";
    [1, 2, 3].forEach((c) => {
      html += '<div class="stCh">' + (ko ? CHAPTERS[c][0] : CHAPTERS[c][1]) + "</div>";
      STAGES.filter((s) => s.ch === c).forEach((s) => {
        const ok = clr(s.id);
        html += '<div class="stRow"><span class="n"><i>' + s.lab + "</i>" + (ok ? (ko ? s.boss : s.bossEn) : "???") + ' <small style="color:#a9b098">' + (ko ? s.ko : s.en) + "</small></span>" +
          '<button type="button" data-boss="' + s.id + '"' + (ok ? "" : " disabled") + ">" + (ok ? (ko ? "도전" : "Fight") : "🔒") + "</button></div>";
      });
    });
    modal(html + '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelectorAll("[data-boss]").forEach((b) => b.addEventListener("click", () => {
        if (b.disabled || !(window.MG && window.MG.playBoss)) return;
        m.remove(); chArm(false);
        window.MG.playBoss(+b.getAttribute("data-boss"));
      }));
    });
  }
  /* (v162) the names brought home so far */
  function openTags() {
    let html = '<h3>🏷 ' + (ko ? "군번줄" : "Dog tags") + '</h3><p class="mSelNote">' +
      (ko ? "작전마다 한 병사의 군번줄 두 장이 노란 리본을 묶은 말뚝에 걸려 있어요. 군번줄을 쏘면 찾을 수 있고, 두 장을 모으면 남긴 말을 읽을 수 있어요. 작전에 실패해도 찾은 것은 남아요." :
        "In every mission one soldier's two tags hang on stakes with a yellow ribbon. Shoot a tag to bring it home; both together show the words they left. Tags stay found even if the mission fails.") + "</p>" +
      '<div class="hSum"><p>' + (ko ? "찾은 군번줄" : "TAGS FOUND") + "<b>" + tagCount() + "/" + STAGES.length * 2 + "</b></p><p>" + (ko ? "집으로 보낸 이름" : "NAMES HOME") + "<b>" + tagPairs() + "/" + STAGES.length + "</b></p></div>";
    [1, 2, 3].forEach((c) => {
      html += '<div class="stCh">' + (ko ? CHAPTERS[c][0] : CHAPTERS[c][1]) + "</div>";
      STAGES.filter((s) => s.ch === c).forEach((s) => {
        const m = tagMask(s.id), t = TAGS[s.id];
        html += '<div class="tgR' + (m === 3 ? " on" : "") + '"><span class="n"><i>' + s.lab + "</i>" + (m ? (ko ? t[0] : t[1]) : "???") + ' <small>' + (ko ? s.ko : s.en) + '</small></span><b>' + ((m & 1) + (m >> 1)) + "/2</b>" +
          (m === 3 ? "<q>" + (ko ? t[2] : t[3]) + "</q>" : "") + "</div>";
      });
    });
    modal(html + '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => { m.querySelector("[data-x]").addEventListener("click", close); });
  }
  function openTimes0() { openTimes(); }
  /* (v161) the time attack board: one difficulty at a time, best time per mission, tap for the top five */
  function openTimes(dk) {
    const K = ["easy", "normal", "hard"].filter((k) => DIFFS[k]), d = K.indexOf(dk) >= 0 ? dk : D.diff;
    const day = (n) => { const q = String(n || "").padStart(6, "0"); return "20" + q.slice(0, 2) + "." + q.slice(2, 4) + "." + q.slice(4); };
    const n = STAGES.filter((s) => taList(s.id, d).length).length;
    let html = '<h3>⏱ ' + (ko ? "타임어택" : "Time attack") + '</h3><p class="mSelNote">' +
      (ko ? "작전을 빨리 끝낼수록 위로 올라가요. 난이도마다 다섯 번째까지 이 기기에 남아요. 연습, 이어하기, 오늘의 작전은 순위에 넣지 않아요." :
        "The faster the clear, the higher it goes. The top five for each difficulty stay on this device. Practice, continues and today's op are not ranked.") + "</p>" +
      '<div class="tabs">' + K.map((k) => '<button type="button" data-tad="' + k + '"' + (k === d ? ' class="on"' : "") + ">" + (ko ? DIFFS[k].ko : DIFFS[k].en) + "</button>").join("") + "</div>";
    if (!n) html += '<p class="mSelNote">' + (ko ? "이 난이도에는 아직 기록이 없어요. 작전을 하나 끝내면 여기에 올라와요." : "No times on this difficulty yet. Finish a mission to put one up.") + "</p>";
    [1, 2, 3].forEach((c) => {
      html += '<div class="stCh">' + (ko ? CHAPTERS[c][0] : CHAPTERS[c][1]) + "</div>";
      STAGES.filter((s) => s.ch === c).forEach((s) => {
        const a = taList(s.id, d);
        html += (a.length ? '<details class="taD"><summary>' : '<div class="taD no">') + '<span class="n"><i>' + s.lab + "</i>" + (ko ? s.ko : s.en) + "</span><b>" + (a.length ? timeText(a[0][0]) : "–") + "</b>" +
          (a.length ? "</summary><ol>" + a.map((x) => "<li><b>" + timeText(x[0]) + "</b><span>" + (x[1] | 0).toLocaleString() + (ko ? "점" : " pts") + "</span><small>" + day(x[2]) + "</small></li>").join("") + "</ol></details>" : "</div>");
      });
    });
    modal(html + '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelectorAll("[data-tad]").forEach((b) => b.addEventListener("click", () => { m.remove(); openTimes(b.getAttribute("data-tad")); }));
    });
  }
  /* (v157) the range: pick a gun, sixty seconds, a grade. Nothing is recorded. */
  function openRange() {
    const G = [["pistol", "🔫", "권총", "Pistol", "한 발씩 정확하게. 반동이 작아 처음 하기 좋아요.", "One careful round at a time. Mild recoil, a good place to start."],
      ["smg", "🎖", "소총", "Rifle", "꾹 누르면 이어서 나가요. 끊어 쏘는 연습에 좋아요.", "Hold to keep firing. Good for learning short bursts."],
      ["shotgun", "💥", "샷건", "Shotgun", "가까운 표적은 쉽지만 먼 표적은 어려워요.", "Easy up close, hard at a distance."]];
    modal('<h3>🎯 ' + (ko ? "사격장" : "Firing range") + '</h3><p class="mSelNote">' +
      (ko ? "60초 동안 올라오는 표적을 맞혀요. 붉은 원은 쏘고, 파란 민간인 표적은 쏘지 마세요. 멀수록, 빠를수록, 머리를 맞힐수록 점수가 높아요. 보상과 기록은 남지 않아요." :
        "Sixty seconds of pop-up targets. Shoot the red rings, leave the blue civilians. Far, fast and head shots pay more. No rewards or records are kept.") + "</p>" +
      G.map((g) => '<div class="stRow"><span class="n">' + g[1] + " " + (ko ? g[2] : g[3]) + ' <small style="color:#a9b098">' + (ko ? g[4] : g[5]) + '</small></span><button type="button" data-rg="' + g[0] + '">' + (ko ? "시작" : "Start") + "</button></div>").join("") +
      '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelectorAll("[data-rg]").forEach((b) => b.addEventListener("click", () => {
        if (!(window.MG && window.MG.playRange)) return;
        m.remove(); chArm(false);
        window.MG.playRange(b.getAttribute("data-rg"));
      }));
    });
  }
  /* (v159) the sniper mission: what to do and how to hold the glass, then go */
  function openSnipe() {
    const touch = (() => { try { return matchMedia("(pointer:coarse)").matches; } catch (e) { return true; } })();
    const row = (a, b) => '<div class="stRow"><span class="n">' + a + ' <small style="color:#a9b098">' + b + "</small></span></div>";
    modal('<h3>🔭 ' + (ko ? "저격 작전" : "Sniper mission") + '</h3><p class="mSelNote">' +
      (ko ? "언덕 위에서 마을을 내려다보며 네 가지 임무를 이어서 해요. 감시병, 지휘관, 적 저격수, 탄약 트럭 순서예요. 보상과 기록은 남지 않아요." :
        "From a hill above a village, four jobs in a row: sentries, an officer, enemy snipers, an ammo truck. No rewards or records are kept.") + "</p>" +
      (ko ? row("1. 찾기", touch ? "수상한 곳을 누르면 그 자리로 조준경을 들어요" : "수상한 곳을 클릭하면 그 자리로 조준경을 들어요") +
        row("2. 겨누기", touch ? "화면을 밀어 조준하고, 멈추면 흔들림이 잦아들어요" : "마우스로 조준하고, 멈추면 흔들림이 잦아들어요") +
        row("3. 쏘기", touch ? "발사 버튼이나 짧은 탭. 다섯 발마다 재장전해요" : "왼쪽 클릭은 발사, 오른쪽 클릭은 조준경 내리기")
        : row("1. Search", touch ? "Tap anything suspicious to raise the scope there" : "Click anything suspicious to raise the scope there") +
        row("2. Aim", touch ? "Drag to aim. Hold still and the sway settles" : "Move the mouse. Hold still and the sway settles") +
        row("3. Fire", touch ? "The FIRE button or a quick tap. Five rounds a magazine" : "Left click fires, right click lowers the scope")) +
      '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + '</button><button type="button" data-go>' + (ko ? "작전 시작" : "Start") + "</button></div>", (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelector("[data-go]").addEventListener("click", () => {
        if (!(window.MG && window.MG.playSniper)) return;
        m.remove(); chArm(false);
        window.MG.playSniper();
      });
    });
  }
  /* (v171) the mission after the ending: open once Paektu is cleared. No record, no reward. */
  const epiOpen = () => !!D.end || !!(D.best[5] && D.best[5].stars > 0);
  function openEpi() {
    if (!epiOpen()) { toast(ko ? "3-9 백두산을 끝내면 열려요" : "Clear 3-9 Paektu to open this", 2200); return; }
    if (!(window.MG && window.MG.playStage)) return;
    chArm(false);
    window.MG.playStage(24);
  }
  const OST = [
    ["title", "황혼의 거리", "Dusk Street", "타이틀", "Title"], ["fall", "불타는 새벽", "Burning Dawn", "서울 함락 · 기지 방어", "Fall of Seoul · Base defense"],
    ["retreat", "남으로 가는 길", "The Road South", "대전 · 대구", "Daejeon · Daegu"], ["heritage", "천년의 돌담", "Thousand-Year Walls", "경주 · 수원", "Gyeongju · Suwon"],
    ["perimeter", "마지막 방어선", "The Last Perimeter", "강릉 · 울산 · 부산", "Gangneung · Ulsan · Busan"], ["landing", "새벽 상륙", "Landing at First Light", "인천 · 한강 · 흥남 · 원산", "Incheon · Han River · Heungnam · Wonsan"],
    ["seoul", "되찾은 거리", "Streets Retaken", "서울 수복 · 광주 · 철원", "Retake Seoul · Gwangju · Cheorwon"], ["dmz", "철책 너머", "Beyond the Wire", "판문점 · 개성 · 남포", "Panmunjom · Kaesong · Nampo"],
    ["summit", "회담장 앞", "Before the Halls", "평화의 집 · 의정부", "Peace House · Uijeongbu"], ["pyongyang", "눈보라 광장", "Blizzard Square", "평양 · 신의주", "Pyongyang · Sinuiju"], ["paektu", "천지", "Heaven Lake", "백두산", "Paektu"]
  ];
  let ostNow = "", ostBoss = false;
  function openOst() {
    const S = window.GunSFX || {}, have = S.songs ? S.songs() : [];
    const list = OST.filter((o) => have.indexOf(o[0]) >= 0);
    ostNow = ""; ostBoss = false;
    const html = '<h3>🎵 ' + (ko ? "사운드트랙 듣기" : "Soundtrack") + '</h3><p class="mSelNote" id="ostNote">' + (ko ? "곡을 누르면 바로 들려요. ‘보스전’을 켜면 보스가 나올 때의 빠른 편곡이에요." : "Tap a track to play it. “Boss” is the faster arrangement you hear in a boss fight.") + "</p>" +
      list.map((o) => '<div class="stRow"><span class="n">' + (ko ? o[1] : o[2]) + ' <small style="color:#a9b098">' + (ko ? o[3] : o[4]) + "</small></span>" +
        (o[0] === "title" ? "" : '<button type="button" data-ost="' + o[0] + '" data-b="1">' + (ko ? "보스전" : "Boss") + "</button>") +
        '<button type="button" data-ost="' + o[0] + '" data-b="0">▶</button></div>').join("") +
      '<div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>";
    modal(html, (m, close) => {
      const paint = () => m.querySelectorAll("[data-ost]").forEach((b) => {
        const on = b.getAttribute("data-ost") === ostNow && (b.getAttribute("data-b") === "1") === ostBoss, bs = b.getAttribute("data-b") === "1";
        b.textContent = on ? "■" : bs ? (ko ? "보스전" : "Boss") : "▶";
        b.setAttribute("aria-label", (on ? (ko ? "멈춤" : "Stop") : (ko ? "재생" : "Play")));
        b.style.background = on ? "#c9b871" : ""; b.style.color = on ? "#1a1d10" : "";
      });
      m.querySelector("[data-x]").addEventListener("click", close);
      m.querySelectorAll("[data-ost]").forEach((b) => b.addEventListener("click", () => {
        if (window.__mgSound === false) { toast(ko ? "소리가 꺼져 있어요. 메뉴의 ‘소리’를 켜 주세요." : "Sound is off. Turn it on in the menu.", 2400); return; }
        const k = b.getAttribute("data-ost"), bs = b.getAttribute("data-b") === "1";
        try {
          if (k === ostNow && bs === ostBoss) { ostNow = ""; S.bgm(false); }
          else { ostNow = k; ostBoss = bs; S.song(k); S.bgm(true, bs); }
        } catch (e) {}
        paint();
      }));
      /* the title theme comes back however the page is closed */
      const mo = new MutationObserver(() => { if (m.isConnected) return; mo.disconnect(); ostNow = ""; try { if (window.MG && window.MG.state === "title" && S.menu) S.menu(true); } catch (e) {} });
      mo.observe(document.body, { childList: true });
    });
  }
  /* the peninsula as a few straight strokes, [longitude, latitude] */
  const KOREA = [124.3,39.93,124.9,40.45,125.6,40.8,126.1,41.05,126.6,41.6,126.9,41.78,127.3,41.5,128.1,41.38,128.2,41.65,128.07,42,128.9,42.03,129.3,42.35,129.75,42.45,130,42.96,130.35,42.7,130.7,42.3,130.4,42.2,129.85,41.8,129.7,41.2,129.2,40.67,128.6,40.3,128.2,40.02,127.65,39.8,127.5,39.55,127.42,39.2,127.8,39.08,128.35,38.65,128.62,38.2,128.92,37.78,129.25,37.3,129.42,36.95,129.4,36.45,129.56,36.05,129.45,35.5,129.2,35.15,128.8,35.05,128.6,34.8,128.05,34.9,127.75,34.65,127.4,34.5,126.9,34.4,126.5,34.3,126.3,34.75,126.45,35.1,126.35,35.5,126.6,35.95,126.5,36.3,126.15,36.75,126.6,37,126.6,37.4,126.5,37.75,125.7,37.75,125.3,37.7,124.75,38.1,125.15,38.55,125.2,39.15,125.4,39.55,124.9,39.65];
  /* where each mission is fought; a small nudge where several share a city */
  const SPOT = { 6: [126.86, 37.62], 7: [127.38, 36.35], 8: [128.55, 35.92], 9: [126.85, 35.16], 10: [129.05, 35.98], 21: [128.85, 37.72], 17: [129.36, 35.55], 11: [129.0, 35.12], 12: [126.42, 37.36], 14: [126.9, 37.33], 1: [127.2, 37.52],
    18: [127.12, 37.87], 16: [127.14, 37.13], 22: [127.4, 38.23], 2: [126.72, 37.98], 3: [126.95, 38.13], 13: [126.4, 38.12], 20: [125.3, 38.7], 4: [125.78, 39.05], 15: [127.6, 39.83], 19: [127.35, 39.22], 23: [124.5, 40.08], 5: [128.05, 41.85] };
  const mX = (lo) => +((lo - 123.9) * 36.2).toFixed(1), mY = (la) => +((43.2 - la) * 46).toFixed(1);
  function openMap() {
    const clr = (id) => !!(D.best[id] && D.best[id].stars > 0), cl = STAGES.filter((s) => clr(s.id)).length;
    const next = STAGES.find((s) => unlocked(s.id) && !clr(s.id)) || STAGES[STAGES.length - 1];
    const all = cl >= STAGES.length;
    let path = "", pts = [];
    for (let i = 0; i < KOREA.length; i += 2) path += (i ? "L" : "M") + mX(KOREA[i]) + " " + mY(KOREA[i + 1]);
    path += "Z";
    /* everything north of the front is theirs, everything south of it ours */
    const front = all ? 44 : SPOT[next.id][1] + (next.ch === 1 ? 0.1 : -0.1);
    const fy = mY(Math.min(43.2, front));
    const line = (ch) => STAGES.filter((s) => s.ch === ch).map((s) => mX(SPOT[s.id][0]) + "," + mY(SPOT[s.id][1])).join(" ");
    let g = "";
    STAGES.forEach((s) => {
      const x = mX(SPOT[s.id][0]), y = mY(SPOT[s.id][1]), c = clr(s.id), nx = s.id === next.id && !all, op = unlocked(s.id);
      g += '<g class="mpS" data-map="' + s.id + '" tabindex="0" role="button" aria-label="' + s.lab + " " + (ko ? s.ko : s.en) + '"><circle cx="' + x + '" cy="' + y + '" r="13" fill="transparent"/>' +
        (nx ? '<circle class="mpP" cx="' + x + '" cy="' + y + '" r="7.5" fill="none" stroke="#ffd54a" stroke-width="1.6"/>' : "") +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (nx ? 5.4 : 4.4) + '" fill="' + (c ? "#7fd069" : nx ? "#ffd54a" : op ? "#e8d08a" : "#5a5f50") + '" stroke="#10140b" stroke-width="1.3"/></g>';
    });
    const html = '<h3>🗺 ' + (ko ? "전황 지도" : "War map") + '</h3><p class="mSelNote">' + (ko ? "되찾은 곳 " + cl + "/" + STAGES.length + (all ? " · 전 지역 탈환!" : " · 다음은 " + next.lab + " " + next.ko) : "Taken " + cl + "/" + STAGES.length + (all ? " · the whole map is ours!" : " · next " + next.lab + " " + next.en)) + "</p>" +
      '<svg class="mpV" viewBox="0 0 292 434" role="group" aria-label="' + (ko ? "전황 지도" : "War map") + '"><defs><clipPath id="mpC"><path d="' + path + '"/></clipPath></defs>' +
      '<g clip-path="url(#mpC)"><rect width="292" height="434" fill="#37602f"/><rect width="292" height="' + fy + '" fill="#6e2c22"/>' +
      '<path d="M0 ' + fy + "H292" + '" stroke="#ffe08a" stroke-width="2.4" stroke-dasharray="6 4"/></g>' +
      '<path d="' + path + '" fill="none" stroke="#d9cf9f" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<ellipse cx="' + mX(126.55) + '" cy="' + mY(34.05) + '" rx="11" ry="4.6" fill="#37602f" stroke="#d9cf9f" stroke-width="1.2"/><circle cx="' + mX(130.87) + '" cy="' + mY(37.5) + '" r="2.4" fill="#37602f" stroke="#d9cf9f"/><circle cx="' + mX(131.8) + '" cy="' + mY(37.24) + '" r="1.7" fill="#37602f" stroke="#d9cf9f"/>' +
      [[1, "#ff8a6a"], [2, "#8fd0ff"], [3, "#ffe08a"]].map((q) => '<polyline points="' + line(q[0]) + '" fill="none" stroke="' + q[1] + '" stroke-width="1" stroke-opacity=".5" stroke-dasharray="3 3"/>').join("") + g + "</svg>" +
      '<div class="stRow big" id="mpInfo"></div><div class="foot"><button type="button" data-x>' + (ko ? "닫기" : "Close") + "</button></div>";
    modal(html, (m, close) => {
      m.querySelector("[data-x]").addEventListener("click", close);
      const box = m.querySelector("#mpInfo");
      const pick = (id) => {
        const s = STAGES.find((q) => q.id === id), op = unlocked(id), b = D.best[id];
        m.querySelectorAll(".mpS").forEach((e) => e.classList.toggle("on", +e.getAttribute("data-map") === id));
        box.innerHTML = '<span class="n"><i>' + s.lab + "</i>" + (ko ? s.ko : s.en) + ' <small style="color:#a9b098">' + (ko ? s.sub : s.subEn) + (b && b.stars ? " · ★" + b.stars : "") + '</small></span><button type="button"' + (op ? "" : " disabled") + ">" + (op ? (ko ? "출격" : "Deploy") : "🔒") + "</button>";
        box.querySelector("button").addEventListener("click", () => { if (!op) return; m.remove(); chArm(false); if (window.MG) window.MG.play(id); });
      };
      m.querySelectorAll(".mpS").forEach((e) => {
        const f = (ev) => { ev.preventDefault(); pick(+e.getAttribute("data-map")); };
        e.addEventListener("click", f);
        e.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") f(ev); });
      });
      pick(next.id);
    });
  }
  const attDone = () => D.att.last === kst();
  function checkIn() {
    if (attDone()) { toast(ko ? "오늘은 출석했어요. 7일째엔 행운 상자 2개!" : "Checked in today. Day 7 brings 2 lucky boxes!"); return; }
    D.att.n = (D.att.n % 7) + 1; D.att.last = kst();
    const day = D.att.n, p = ATT[day - 1];
    if (p) D.pts += p; else D.chest.pending = (D.chest.pending || 0) + 2;
    save();
    toast((ko ? day + "일차 출석! " : "Day " + day + "! ") + (p ? "+" + p + "P" : (ko ? "🎁 행운 상자 2개" : "🎁 2 lucky boxes")), 2800);
    refresh();
  }
  function openBox() {
    const L = (a) => (ko ? a[0] : a[1]);
    modal('<h3>' + (ko ? "🎁 행운 상자" : "🎁 Lucky box") + '</h3><button class="box" type="button">🎁</button><p style="text-align:center;color:#c8c8b8;font-size:13px">' +
      (ko ? "상자를 눌러서 열어 보세요 · 남은 상자 " : "Tap to open · boxes left ") + (D.chest.pending || 0) + '</p><div class="foot"><button data-a="rates" type="button">' + (ko ? "확률 보기" : "Odds") + '</button><button data-a="close" type="button">' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => {
      const go = () => {
        if ((D.chest.pending || 0) <= 0) { toast(ko ? "열 수 있는 상자가 없어요" : "No boxes left"); return; }
        D.chest.pending--;
        let x = Math.random(), tier = BOX[0];
        for (const b of BOX) { if (x < b.r) { tier = b; break; } x -= b.r; }
        const r = tier.roll();
        let txt = "";
        if (r.pts) { D.pts += r.pts; txt = "+" + r.pts + "P"; }
        if (r.item) { D.inv[r.item] = (D.inv[r.item] || 0) + r.n; const it = SHOP.find((k) => k.id === r.item); txt = it.ic + " " + (ko ? it.ko : it.en) + " ×" + r.n; }
        if (r.skin) { D.skins.push(r.skin); const k = SKINS.find((q) => q.id === r.skin); txt = "🔫 " + (ko ? "권총 스킨 · " + k.ko : "Pistol finish · " + k.en); }
        save();
        const bx = m.querySelector(".box"); bx.outerHTML = '<div class="prize ' + tier.cls + '"><span style="font-size:64px">✨</span><small>' + L(tier.rar) + "</small><b>" + txt + "</b></div>";
        const p = m.querySelector("p"); p.textContent = (ko ? "남은 상자 " : "Boxes left ") + (D.chest.pending || 0);
        if ((D.chest.pending || 0) > 0) { const nb = document.createElement("button"); nb.className = "box"; nb.textContent = "🎁"; nb.style.fontSize = "48px"; nb.addEventListener("click", () => { m.remove(); openBox(); }); m.querySelector(".mc").insertBefore(nb, p); }
      };
      m.querySelector(".box").addEventListener("click", go);
      m.querySelector('[data-a="close"]').addEventListener("click", close);
      m.querySelector('[data-a="rates"]').addEventListener("click", () => {
        modal("<h3>" + (ko ? "상자 확률" : "Box odds") + "</h3><table>" + BOX.map((b) => "<tr><td><b>" + L(b.rar) + "</b></td><td>" + Math.round(b.r * 100) + "%</td><td>" +
          (b.cls === "c" ? (ko ? "보급 포인트 40~80P" : "40–80 points") : b.cls === "r" ? (ko ? "보급품 1개 (무작위)" : "1 random supply") : (ko ? "미보유 권총 스킨 (모두 보유 시 300P)" : "An unowned pistol finish (300P if none left)")) + "</td></tr>").join("") +
          '</table><p style="font-size:12px;color:#a9b098">' + (ko ? "상자는 출석 7일째(2개), 3일 이상 만에 돌아왔을 때(1개), 별 3개 클리어(하루 3개까지)로 받아요." : "Boxes come from day-7 attendance (2), coming back after 3+ days (1) and 3-star clears (3 a day).") +
          '</p><div class="foot"><button data-a="x" type="button">' + (ko ? "확인" : "OK") + "</button></div>", (m2, c2) => m2.querySelector('[data-a="x"]').addEventListener("click", () => { m2.remove(); openBox(); }));
      });
    });
  }
  /* the soldier portrait is drawn by rail.js once the character rig and the
     uniform have loaded; until then a placeholder, filled in when it lands */
  function avatar(uni, pose) {
    const src = window.MGAvatar && window.MGAvatar.snap(uni, pose);
    if (src) { avatar._n = 0; return '<img src="' + src + '" alt="">'; }
    clearTimeout(avatar._t);
    /* (v81) the retry used to re-arm itself forever while a snapshot kept
       failing. Ten tries (6 s) is enough; after that the placeholder stays. */
    avatar._n = (avatar._n || 0) + 1;
    if (avatar._n > 10) return "";
    avatar._t = setTimeout(() => { document.querySelectorAll("[data-av]").forEach((el) => { const s2 = window.MGAvatar && window.MGAvatar.snap(el.getAttribute("data-av"), ""); if (s2) el.innerHTML = '<img src="' + s2 + '" alt="">'; }); if (document.querySelector("[data-av]:empty")) avatar(uni, pose); }, 600);
    return "";
  }
  const uniName = (id) => { const u = UNIS.find((q) => q.id === id) || UNIS[0]; return ko ? u.ko : u.en; };
  function openShop(tab) {
    tab = tab || "sup";
    const stars = starsTotal();
    const rankOf = rankIdx(D.xp);
    const items = tab === "uni"
      ? UNIS.map((k) => { const own = D.unis.indexOf(k.id) >= 0; const lock = k.st && stars < k.st; const lab = own ? (D.uni === k.id ? (ko ? "착용 중" : "Wearing") : (ko ? "착용" : "Wear")) : k.st ? "★ " + k.st + (ko ? " (보유 " : " (have ") + stars + ")" : k.p + "P";
          return '<button class="it' + (D.uni === k.id ? " on" : "") + '" type="button" data-uni="' + k.id + '"><span class="av" data-av="' + k.id + '">' + avatar(k.id) + "</span><b>" + (ko ? k.ko : k.en) + "</b><em" + (own ? ' class="own"' : (lock || D.pts < k.p) ? ' class="no"' : "") + ">" + lab + "</em></button>"; }).join("")
      : tab === "sup"
      ? SHOP.map((it) => '<button class="it" type="button" data-buy="' + it.id + '"><span class="ic">' + it.ic + "</span><b>" + (ko ? it.ko : it.en) + "</b><small>" + (ko ? it.d : it.dEn) + "</small><em" + (D.pts < it.p ? ' class="no"' : "") + ">" + it.p + "P · " + (ko ? "보유 " : "own ") + (D.inv[it.id] || 0) + "</em></button>").join("")
      : tab === "part"
      ? PARTS.map((k) => {
          const own = partOwned(k.id), eq = partEq(k.id);
          const rkOk = rankOf >= k.rk;
          const lab = eq ? (ko ? "장착 중" : "Fitted") : own ? (ko ? "장착" : "Fit")
            : !rkOk ? (ko ? "계급 " : "") + RANKS[k.rk][ko ? 0 : 1] + (ko ? " 필요" : " needed")
            : k.p + "P";
          return '<button class="it' + (eq ? " on" : "") + '" type="button" data-part="' + k.id + '"><span class="ic">' + k.ic + "</span><b>" + (ko ? k.ko : k.en) + "</b><small>" + (ko ? k.d : k.dEn) + "</small><em" + (eq ? ' class="own"' : (!own && (!rkOk || D.pts < k.p)) ? ' class="no"' : "") + ">" + lab + "</em></button>";
        }).join("")
      : SKINS.map((k) => { const own = D.skins.indexOf(k.id) >= 0; const lock = k.st && stars < k.st; const lab = own ? (D.skin === k.id ? (ko ? "장착 중" : "Equipped") : (ko ? "장착" : "Equip")) : k.st ? "★ " + k.st + (ko ? " (보유 " : " (have ") + stars + ")" : k.p + "P";
          return '<button class="it' + (D.skin === k.id ? " on" : "") + '" type="button" data-skin="' + k.id + '"><span class="sw"><i style="background:' + k.c[0] + '"></i><i style="background:' + k.c[1] + '"></i></span><b>' + (ko ? k.ko : k.en) + "</b><small>" + (k.st ? (ko ? "별 " + k.st + "개 모으면 해금" : "Unlocks at " + k.st + " stars") : (ko ? "권총 외장" : "Pistol finish")) + "</small><em" + (own ? ' class="own"' : (lock || D.pts < k.p) ? ' class="no"' : "") + ">" + lab + "</em></button>"; }).join("");
    modal('<span class="bal">' + (D.pts || 0).toLocaleString() + "P</span><h3>" + (tab === "part" ? (ko ? "🔧 보급고 · 무기 모듈" : "🔧 Armory · weapon modules") : (ko ? "🛒 보급소" : "🛒 Supply depot")) + '</h3><div class="tabs"><button data-t="sup" type="button"' + (tab === "sup" ? ' class="on"' : "") + ">" + (ko ? "보급품" : "Supplies") + '</button><button data-t="skin" type="button"' + (tab === "skin" ? ' class="on"' : "") + ">" + (ko ? "권총 스킨" : "Finishes") + '</button><button data-t="uni" type="button"' + (tab === "uni" ? ' class="on"' : "") + ">" + (ko ? "군복" : "Uniforms") + '</button><button data-t="part" type="button"' + (tab === "part" ? ' class="on"' : "") + ">" + (ko ? "🔧 모듈" : "🔧 Mods") + "</button></div>" +
      '<div class="grid">' + items + '</div><p style="font-size:12px;color:#a9b098;margin:10px 2px 0">' + (tab === "part"
        ? (ko ? "모듈은 두 개까지 장착되고 모든 작전에 계속 따라갑니다. 해금은 보급 포인트, 상위 모듈은 계급(XP)이 필요해요 — 장착 " + partsFitted().length + "/" + PART_SLOTS
              : "Two modules fit at a time and stay with you in every mission. Points unlock them, rank (XP) opens the better ones — fitted " + partsFitted().length + "/" + PART_SLOTS)
        : (ko ? "보급품은 다음 작전(연습 제외)에 종류별로 1개씩 자동 투입돼요. 포인트는 작전 점수·클리어·별로 쌓여요." : "Supplies go into your next real mission, one of each kind. Points come from score, clears and stars.")) +
      '</p><div class="foot"><button data-a="close" type="button">' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => {
      m.querySelector('[data-a="close"]').addEventListener("click", close);
      m.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { m.remove(); openShop(b.getAttribute("data-t")); }));
      /* (v87) buy an armory module, then fit or stow it */
      m.querySelectorAll("[data-part]").forEach((b) => b.addEventListener("click", () => {
        const k = partById(b.getAttribute("data-part"));
        if (!k) return;
        if (!partOwned(k.id)) {
          if (rankIdx(D.xp) < k.rk) { toast((ko ? "계급 " : "Needs ") + RANKS[k.rk][ko ? 0 : 1] + (ko ? " 이상 해금" : " to unlock")); return; }
          if (D.pts < k.p) { toast(ko ? "포인트가 부족해요" : "Not enough points"); return; }
          D.pts -= k.p;
          D.parts.own.push(k.id);
          if (partsFitted().length < PART_SLOTS) D.parts.eq.push(k.id);
          toast((ko ? "해금 · " : "Unlocked · ") + k.ic + " " + (ko ? k.ko : k.en));
        } else if (partEq(k.id)) {
          D.parts.eq = D.parts.eq.filter((x) => x !== k.id);
          toast((ko ? "장착 해제 · " : "Stowed · ") + (ko ? k.ko : k.en));
        } else if (partsFitted().length >= PART_SLOTS) {
          toast(ko ? "장착은 " + PART_SLOTS + "개까지 — 먼저 하나를 빼세요" : "Only " + PART_SLOTS + " fit — stow one first");
          return;
        } else {
          D.parts.eq.push(k.id);
          toast((ko ? "장착 · " : "Fitted · ") + k.ic + " " + (ko ? k.ko : k.en));
        }
        save();
        m.remove();
        openShop("part");
      }));
      m.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => {
        const it = SHOP.find((k) => k.id === b.getAttribute("data-buy"));
        if (D.pts < it.p) { toast(ko ? "포인트가 부족해요" : "Not enough points"); return; }
        D.pts -= it.p; D.inv[it.id] = (D.inv[it.id] || 0) + 1; save();
        toast((ko ? "구매 완료 · " : "Bought · ") + it.ic + " " + (ko ? it.ko : it.en));
        m.remove(); openShop("sup");
      }));
      m.querySelectorAll("[data-uni]").forEach((b) => b.addEventListener("click", () => {
        const k = UNIS.find((q) => q.id === b.getAttribute("data-uni"));
        if (D.unis.indexOf(k.id) < 0) {
          if (k.st) { if (starsTotal() < k.st) { toast(ko ? "별이 부족해요" : "Not enough stars"); return; } }
          else { if (D.pts < k.p) { toast(ko ? "포인트가 부족해요" : "Not enough points"); return; } D.pts -= k.p; }
          D.unis.push(k.id);
          toast((ko ? "새 군복 · " : "New uniform · ") + (ko ? k.ko : k.en));
        }
        D.uni = k.id; save();
        m.remove(); openShop("uni");
      }));
      m.querySelectorAll("[data-skin]").forEach((b) => b.addEventListener("click", () => {
        const k = SKINS.find((q) => q.id === b.getAttribute("data-skin"));
        const own = D.skins.indexOf(k.id) >= 0;
        if (!own) {
          if (k.st) { if (starsTotal() < k.st) { toast(ko ? "별이 부족해요" : "Not enough stars"); return; } D.skins.push(k.id); }
          else { if (D.pts < k.p) { toast(ko ? "포인트가 부족해요" : "Not enough points"); return; } D.pts -= k.p; D.skins.push(k.id); }
        }
        D.skin = k.id; save();
        m.remove(); openShop("skin");
      }));
    });
  }
  /* the rank card opens what the rank gives you, and what comes next */
  function openPerks() {
    const xb = xpBar(D.xp), pk = perks(D.xp);
    const row = (a, b) => "<tr><td>" + a + "</td><td style='text-align:right'><b>" + b + "</b></td></tr>";
    const rows = RANKS.map((r, i) => {
      const p = PERKS.find((q) => q[0] === i);
      const on = i <= xb.i;
      return '<tr style="opacity:' + (on ? 1 : 0.55) + '"><td>' + insignia(i, 22) + "</td><td>" + rankName(i) + (i === xb.i ? (ko ? " ← 현재" : " ← you") : "") + "</td><td>" + (ko ? "재장전 −" : "Reload −") + Math.round(Math.min(0.24, i * 0.012) * 100) + "%" + (p ? " · <b>" + (ko ? p[2] : p[3]) + "</b>" : "") + "</td></tr>";
    }).join("");
    modal("<h3>" + insignia(xb.i, 28) + " " + rankName(xb.i) + "</h3><table>" +
      row(ko ? "최대 체력" : "Max HP", pk.hp) + row(ko ? "재장전 시간" : "Reload time", Math.round(pk.reload * 100) + "%") +
      row(ko ? "추가 수류탄" : "Extra grenades", "+" + pk.nades) + row(ko ? "추가 목숨" : "Extra lives", "+" + pk.lives) +
      '</table><p style="font-size:12px;color:#a9b098;margin:10px 2px">' + (ko ? "계급이 오를수록 조금씩 강해져요. 대신 정예 난이도는 적이 더 아프게 쏘고 경험치를 1.5배 줘요." : "Each rank makes you a little stronger. Elite difficulty hits harder and pays 1.5× XP.") +
      '</p><table>' + rows + '</table><div class="foot"><button data-a="x" type="button">' + (ko ? "닫기" : "Close") + "</button></div>", (m, close) => m.querySelector('[data-a="x"]').addEventListener("click", close));
  }
  /* a player back after three days or more gets a box */
  (function welcomeBack() {
    const t = kst();
    if (D.seen && D.seen !== t) {
      const away = Math.round((Date.parse(t) - Date.parse(D.seen)) / 864e5);
      if (away >= 3) { D.chest.pending = (D.chest.pending || 0) + 1; setTimeout(() => toast(ko ? "다시 와줘서 반가워요! 🎁 행운 상자 1개 선물" : "Welcome back! 🎁 a lucky box for you", 3200), 900); }
    }
    D.seen = t; save();
  })();

  /* (v52) which chapter tab the stage picker shows: 0 = every mission */
  let chapTab = 0;
  const hapOn = () => { try { return localStorage.getItem("srn_haptics") !== "0"; } catch (e) { return true; } };
  function paintHap() {
    const hb = document.getElementById("mgHap");
    if (!hb) return;
    const on = hapOn(), t = hb.querySelector(".tHapTxt");
    if (t) t.textContent = on ? (ko ? "진동 켜짐" : "Haptics on") : (ko ? "진동 꺼짐" : "Haptics off");
    hb.classList.toggle("off", !on);
    hb.setAttribute("aria-pressed", on ? "true" : "false");
  }
  const wrap = document.querySelector("#mgTitle .tWrap");
  function build() {
    if (!wrap) return;
    wrap.id = "mgMenu";
    const xb = xpBar(D.xp);
    const np = nextPerk(xb.i);
    const ns = nextStage();
    const goStage = ns || STAGES[0].id;
    const st = STAGES.find((x) => x.id === goStage);
    /* (v52) the stage picker: a one-line summary, chapter tabs, a quick strip
       with every mission at a thumb's reach, and the detailed cards below */
    const clearedN = STAGES.filter((s) => D.best[s.id] && D.best[s.id].stars > 0).length;
    const starN = starsTotal();
    const chapNames = ko ? ["전체", "제1장 남침", "제2장 반격", "제3장 북진"] : ["ALL", "CH.1", "CH.2", "CH.3"];
    const selHead = '<div class="mSelHead"><b>' + L.ops + '</b><span class="mStarN">★ ' + starN + "/" + STAGES.length * 3 + " · " + (ko ? "클리어 " : "CLEAR ") + clearedN + "/" + STAGES.length + '</span></div>' +
      '<p class="mSelNote">' + (ko ? "작전을 클리어하면 다음 작전이 열립니다 · 스테이지마다 하늘과 거리가 다릅니다" : "Clear a mission to open the next · each one has its own sky and street") + "</p>" +
      '<p class="mSelNote mStarRule">' + (ko ? "★ 조건: 작전 성공 · 보급품 60% 이상 획득 · 목숨 잃지 않기" : "★ goals: clear · grab 60%+ of supplies · lose no life") + (() => { const nx = STAR_RW.find((m) => starN < m[0]); return nx ? (ko ? " · 다음 별 보상 ★" + nx[0] + " (+" + nx[1] + "P 🎁)" : " · next star reward ★" + nx[0] + " (+" + nx[1] + "P 🎁)") : ""; })() + "</p>";
    const pick = '<div class="mPick">' + [0, 1, 2, 3].map((c) => '<button type="button" data-chap="' + c + '"' + (chapTab === c ? ' class="on"' : "") + ">" + chapNames[c] + "</button>").join("") + "</div>";
    const strip = '<div class="mStrip">' + STAGES.map((s) => {
      const b = D.best[s.id], st = b ? b.stars : 0, sc = SCEN[s.id] || {};
      const lk = !unlocked(s.id);
      return '<button type="button" class="mChip' + (st ? " done" : "") + (s.id === goStage ? " next" : "") + (lk ? " lock" : "") + '" data-stage="' + s.id + '" title="' + (ko ? s.ko : s.en) + '">' +
        '<b>' + s.lab + '</b><i>' + (lk ? "🔒" : (sc.ic || "★")) + "</i><s>" + (st ? "★".repeat(st) : "·") + "</s></button>";
    }).join("") + "</div>";
    const shown = chapTab ? STAGES.filter((s) => s.ch === chapTab) : STAGES;
    let lastCh = 0;
    const cards = shown.map((s) => {
      const head = s.ch !== lastCh ? '<h3>' + CHAPTERS[s.ch][ko ? 0 : 1] + "</h3>" : "";
      lastCh = s.ch;
      const b = D.best[s.id];
      const sc = SCEN[s.id] || { ic: "★", ko: [], en: [] };
      const stars = b ? "★".repeat(b.stars) + "☆".repeat(3 - b.stars) : "☆☆☆";
      let tags = (ko ? sc.ko : sc.en).map((t) => "<i>" + t + "</i>").join("");
      /* (v75) a cleared mission short of three stars names the goal still open */
      if (b && b.stars > 0 && b.stars < 3 && b.sf) { const nm = ko ? ["클리어", "보급 60%", "무사고"] : ["clear", "60% supply", "no life lost"]; const miss = b.sf.map((v, i) => (v ? "" : nm[i])).filter(Boolean); if (miss.length) tags = '<i class="sg">☆ ' + miss.join(" · ") + "</i>" + tags; }
      const lk = !unlocked(s.id);
      return head + '<button class="mCard' + (b && b.stars ? " clear" : "") + (lk ? " lock" : "") + '" id="' + (s.id === 1 ? "mgStart" : "mgStart" + s.id) + '" type="button" data-stage="' + s.id + '" style="--c:' + s.c + '">' +
        '<span class="no">' + s.lab + '</span><span class="tx"><b>' + (lk ? "🔒" : sc.ic) + " " + (ko ? s.ko : s.en) + (s.id === goStage ? '<u class="reco">' + (ko ? "이어서" : "NEXT") + "</u>" : "") + "</b><small>" + (ko ? s.sub : s.subEn) + " · BOSS " + (ko ? s.boss : s.bossEn) + '</small><span class="tg">' + (lk ? "<i>" + (ko ? "이전 작전 클리어 시 개방" : "Clear the previous mission") + "</i>" : tags) + "</span></span>" +
        '<span class="rc"><i' + (b ? "" : ' class="n"') + ">" + stars + "</i><em>" + (b ? L.best + " " + (b.score || 0).toLocaleString() : L.none) + "</em></span></button>";
    }).join("");
    wrap.innerHTML =
      '<div class="mL">' +
      '<div class="mHead"><div class="mEmblem" aria-hidden="true">' + SVG.emblem + '</div><p class="tKicker">' + L.kicker + "</p><h1>" + (ko ? "지금 바로 <em>쏴!</em>" : "Shoot <em>Right Now</em>") + '</h1><p class="tSub">' + L.sub + "</p></div>" +
      '<button class="mGo" id="mgGo" type="button"><span class="pl">' + SVG.play + "</span><span><b>" + (ns ? L.go : L.goAll) + "</b><small>STAGE " + st.lab + " · " + (ko ? st.ko : st.en) + "</small></span></button>" +
      '<div class="mSecs">' +
      /* (v85) 기지 방어 작전 — endless base defence, its own door */
      (() => {
        const bw = (D.bestSurvival && D.bestSurvival.wave) || 0;
        return '<button class="mSurv" id="mgSurv" type="button"><span class="ic">🛡️</span><span class="tx"><b>' +
          (ko ? "기지 방어 작전 · 무한 디펜스" : "BASE DEFENSE · ENDLESS") + "</b><small>" +
          (ko ? "방어벽을 지켜라 · 웨이브는 끝이 없다" : "HOLD THE WALL · THE WAVES NEVER END") + "</small></span><em>" +
          (bw > 0 ? "WAVE " + bw : (ko ? "출격" : "GO")) + "</em></button>";
      })() +
      /* (v106) 작전 선택 — the mission picker lives further down the long lobby;
         this door scrolls straight to it on a phone */
      '<button class="mOps" id="mgOps" type="button"><span class="ic">◈</span><span class="tx"><b>' + L.ops + "</b><small>" +
      (ko ? "작전 " + STAGES.length + "개 · 클리어 " + clearedN + "/" + STAGES.length + " · ★ " + starN + "/" + STAGES.length * 3
          : STAGES.length + " missions · cleared " + clearedN + "/" + STAGES.length + " · ★ " + starN + "/" + STAGES.length * 3) +
      "</small></span><em>▾</em></button>" +
      "</div>" +
      '<div class="mRank">' + insignia(xb.i, 44) + '<div class="rk"><b>' + rankName(xb.i) + '</b><small>' +
        (xb.toNext ? L.toNext + " " + xb.toNext.toLocaleString() + " XP" : L.max) + (np ? " · " + L.next + ": " + (ko ? np[2] : np[3]) : "") +
        '</small><div class="mXp"><i style="width:' + Math.round(xb.k * 100) + '%"></i></div></div></div>' +
      '<div class="mRow"><div class="mSeg mode">' + ["op", "practice"].map((v) => '<button type="button" data-k="mode" data-v="' + v + '"' + (D.mode === v ? ' class="on"' : "") + ">" + L.mode[v] + "</button>").join("") + "</div>" +
      '<div class="mSeg diff">' + Object.keys(DIFFS).map((v) => '<button type="button" data-k="diff" data-v="' + v + '"' + (D.diff === v ? ' class="on"' : "") + ">" + (ko ? DIFFS[v].ko : DIFFS[v].en) + "</button>").join("") + "</div></div>" +
      '<p class="mNote">' + (D.mode === "practice" ? L.notePr : L.noteOp) + "</p>" +
      '<div class="mMe"><span class="av" data-av="' + (D.uni || "u-army") + '">' + avatar(D.uni || "u-army") + '</span><span class="t"><b>' + (ko ? "내 병사" : "My soldier") + "</b><small>" + uniName(D.uni || "u-army") + " · " + D.unis.length + "/" + UNIS.length + (ko ? " 보유" : " owned") + '</small></span><button id="mgUni" type="button">' + (ko ? "군복 변경" : "Uniforms") + "</button></div>" +
      (() => {
        const done = attDone(), n = done ? D.att.n : D.att.n % 7;
        const dots = ATT.map((p, i) => '<i class="' + (i < n ? "on" : "") + (!done && i === n ? " now" : "") + '">' + (i === 6 ? "🎁" : i < n ? "✓" : i + 1) + "</i>").join("");
        const inv = SHOP.filter((it) => (D.inv[it.id] || 0) > 0).map((it) => it.ic + "×" + D.inv[it.id]).join(" ");
        return '<div class="mEco"><button class="mAtt' + (done ? " done" : "") + '" id="mgAtt" type="button"><span><b>' + (done ? (ko ? "출석 완료" : "Checked in") : (ko ? "출석 체크" : "Daily check-in")) + "</b><small>" +
          (done ? (ko ? "내일 또 와요" : "See you tomorrow") : (ko ? (n + 1) + "일차 보상 받기" : "Claim day " + (n + 1))) + '</small></span><span class="dots">' + dots + "</span></button>" +
          '<button class="mShopBtn" id="mgShop" type="button"><b>' + (ko ? "🛒 보급소" : "🛒 Depot") + "</b><small>" + (D.pts || 0).toLocaleString() + "P</small></button></div>" +
          ((D.chest.pending || 0) > 0 ? '<button class="mChest" id="mgChest" type="button"><span>🎁</span><b>' + (ko ? "행운 상자 " + D.chest.pending + "개 · 눌러서 열기" : D.chest.pending + " lucky box(es) · tap to open") + "</b></button>" : "") +
          (inv ? '<p class="mLoad">' + (ko ? "다음 작전 투입 보급품: " : "Packed for next mission: ") + inv + "</p>" : "") +
          (() => { const S = window.MGStory || {}; const nEnd = STAGES.filter((st) => (S.ends || {})[st.id] && D.best[st.id] && D.best[st.id].stars > 0).length; const tot = Object.keys(S.ends || {}).filter((k) => STAGES.some((st) => st.id === +k)).length;
            return '<button class="mStoryBtn" id="mgStoryArc" type="button"><span>📖</span><span><b>' + (ko ? "스토리 · 엔딩 다시 보기" : "Story & endings") + "</b><small>" + (ko ? "엔딩 " + nEnd + "/" + tot + " 해금" : nEnd + "/" + tot + " endings unlocked") + "</small></span></button>"; })();
      })() +
      /* (v83) the medal room and the ending perk, side by side */
      (() => {
        const rr = stageRecords(), clN = rr.filter((r) => r.stars > 0).length, sNN = rr.filter((r) => r.rank === "S").length;
        let h = '<div class="mHallRow"><button class="mStoryBtn mHallBtn" id="mgHall" type="button"><span>🎖</span><span><b>' +
          (ko ? "훈장실 · 전적" : "Medals & records") + "</b><small>" + (ko ? "S 랭크 " + sNN + "/" + rr.length + " · 클리어 " + clN + "/" + rr.length : "S ranks " + sNN + "/" + rr.length + " · cleared " + clN + "/" + rr.length) + "</small></span></button>";
        if (D.end) h += '<button class="mStoryBtn mGoldBtn' + (D.goldOn ? " on" : "") + '" id="mgGold" type="button"><span>🔫</span><span><b>' + (ko ? "황금 총기" : "Golden gun") + "</b><small>" +
          (D.goldOn ? (ko ? "켜짐 · 재장전 −28%" : "ON · reload −28%") : (ko ? "꺼짐 · 눌러서 켜기" : "OFF · tap to enable")) + "</small></span></button>";
        return h + '</div><div class="mTri mSide">' +
          '<button id="mgRange" type="button"><span>🎯</span>' + (ko ? "사격장" : "Firing range") + "<small>" + (ko ? "60초 표적 사격" : "60 seconds of targets") + "</small></button>" +
          '<button id="mgSnipe" type="button"><span>🔭</span>' + (ko ? "저격 작전" : "Sniper mission") + "<small>" + (ko ? "언덕 위의 한 발" : "One rifle, one hill") + "</small></button>" +
          '<button id="mgEpi" type="button"' + (epiOpen() ? "" : ' style="opacity:.62"') + "><span>" + (epiOpen() ? "🌸" : "🔒") + "</span>" + (ko ? "에필로그" : "Epilogue") + "<small>" + (epiOpen() ? (ko ? "다시, 봄 · 서울" : "Spring again · Seoul") : (ko ? "백두산을 끝내면 열려요" : "Opens after Paektu")) + "</small></button>" +
          '</div><div class="mTri">' +
          '<button id="mgBoss" type="button"><span>⚔</span>' + (ko ? "보스 재도전" : "Boss rematch") + "</button>" +
          '<button id="mgTimes" type="button"><span>⏱</span>' + (ko ? "타임어택" : "Time attack") + "</button>" +
          '<button id="mgTags" type="button"><span>🏷</span>' + (ko ? "군번줄 " : "Dog tags ") + tagCount() + "/" + STAGES.length * 2 + "</button>" +
          '<button id="mgBack" type="button"><span>💾</span>' + (ko ? "기록 백업" : "Back up") + "</button>" +
          '<button id="mgMap" type="button"><span>🗺</span>' + (ko ? "전황 지도" : "War map") + "</button>" +
          '<button id="mgOst" type="button"><span>🎵</span>' + (ko ? "사운드트랙" : "Soundtrack") + "</button></div>";
      })() +
      (() => {
        const c = dailyCh(), s = STAGES.find((x) => x.id === c.stage) || STAGES[0], m = chMod(c.mod);
        return '<div class="mDaily' + (c.done ? " done" : "") + '"><h4>' + (ko ? "🎯 오늘의 작전" : "🎯 TODAY'S OPERATION") + "<small>" + (ko ? "매일 바뀜 · 첫 클리어 +" + CH_PTS + "P 🎁" : "new daily · first clear +" + CH_PTS + "P 🎁") + "</small></h4>" +
          '<button id="mgDaily" type="button"><span class="no">' + s.lab + '</span><span class="tx"><b>' + (ko ? s.ko : s.en) + "</b><small>" + m.ic + " " + (ko ? m.ko + " · " + m.d : m.en + " · " + m.dEn) + "</small></span><em>" + (c.done ? (ko ? "완료 ✓" : "DONE ✓") : (ko ? "출격" : "GO")) + "</em></button></div>";
      })() +
      (() => {
        const dm = dailyMis();
        return '<div class="mMis"><h4>' + (ko ? "오늘의 임무" : "TODAY'S ORDERS") + "<small>" + (ko ? "3개 모두 받으면 🎁" : "all 3 → 🎁") + "</small></h4>" + dm.ids.map((id) => {
          const m = MIS.find((q) => q.id === id), v = Math.min(m.n, dm.prog[id] || 0), got = dm.got[id], ok = !got && v >= m.n;
          return '<div class="m"><span>' + (ko ? m.ko : m.en) + ' <small style="color:#a9b098">' + v + "/" + m.n + '</small><i><b style="width:' + Math.round((v / m.n) * 100) + '%"></b></i></span><button type="button" data-mis="' + id + '" class="' + (got ? "got" : ok ? "ok" : "") + '">' + (got ? (ko ? "완료" : "DONE") : "+" + m.p + "P") + "</button></div>";
        }).join("") + "</div>";
      })() +
      "</div>" +
      '<div class="mR" id="mgMissions">' + selHead + pick + strip + '<div class="mList">' + cards + "</div>" +
      '<p class="mFoot">' + hintHtml() + '</p><p class="mFoot"><button id="mgTut" type="button" style="background:none;border:0;color:#c9b871;font-family:inherit;font-weight:700;font-size:12px;line-height:1;text-decoration:underline;cursor:pointer;padding:6px">' + (ko ? "훈련(튜토리얼) 다시 보기" : "Replay training") + "</button></p></div>" +
      /* (v106) bottom settings chips: sound · graphics · haptics (+ gear from platform.js) */
      '<div class="mSettings"><div class="mIcons">' +
        '<button id="mgSound" class="mIco" type="button" aria-label="sound">' + SVG.snd + '<span class="tSoundTxt"></span></button>' +
        '<button id="mgGfx" class="mIco" type="button" aria-label="graphics" title="">' + SVG.gfx + '<span class="tGfxTxt"></span></button>' +
        '<button id="mgHap" class="mIco" type="button" aria-label="haptics">' + SVG.hap + '<span class="tHapTxt"></span></button>' +
      "</div></div>";
    wrap.querySelectorAll(".mSeg button").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault();
      const k = b.getAttribute("data-k"), v = b.getAttribute("data-v");
      D[k] = v;
      save();
      wrap.querySelectorAll('.mSeg button[data-k="' + k + '"]').forEach((x) => x.classList.toggle("on", x === b));
      const note = wrap.querySelector(".mNote");
      if (note) note.textContent = D.mode === "practice" ? L.notePr : L.noteOp;
    }));
    const go = (n) => {
      if (!unlocked(n)) {
        const i = STAGES.findIndex((x) => x.id === n), pv = STAGES[i - 1];
        /* (v81) an unknown stage id (or the first stage, i === 0) left pv
           undefined and the lock toast threw instead of showing. */
        if (!pv) { toast(ko ? "작전을 찾을 수 없어요" : "Mission not found", 2200); return; }
        toast(ko ? "🔒 " + pv.lab + " " + pv.ko + " 작전을 먼저 클리어하세요" : "🔒 Clear " + pv.lab + " " + pv.en + " first", 2200);
        return;
      }
      chArm(false);
      if (window.MG && window.MG.play) window.MG.play(n);
    };
    wrap.querySelectorAll(".mCard").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); go(+b.getAttribute("data-stage") || 1); }));
    wrap.querySelectorAll(".mChip").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); go(+b.getAttribute("data-stage") || 1); }));
    wrap.querySelectorAll(".mPick button").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      chapTab = +b.getAttribute("data-chap") || 0;
      refresh();
    }));
    const rk = wrap.querySelector(".mRank"); if (rk) { rk.style.cursor = "pointer"; rk.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openPerks(); }); }
    wrap.querySelectorAll("[data-mis]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const r = misClaim(b.getAttribute("data-mis"));
      if (!r) return;
      toast("+" + r.p + "P" + (r.box ? (ko ? " · 오늘의 임무 완수! 🎁 행운 상자" : " · all orders done! 🎁 box") : ""), 2600);
      refresh();
    }));
    const at = document.getElementById("mgAtt"); if (at) at.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); checkIn(); });
    const tb = document.getElementById("mgTut"); if (tb) tb.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); try { localStorage.removeItem("srn_tut"); localStorage.removeItem("myeolgong_tut"); } catch (err) {} toast(ko ? "다음 작전에서 훈련 안내가 다시 나와요" : "Training will show in your next mission"); });
    const un = document.getElementById("mgUni"); if (un) un.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openShop("uni"); });
    const sh = document.getElementById("mgShop"); if (sh) sh.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openShop(); });
    const sa = document.getElementById("mgStoryArc"); if (sa) sa.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openStory(); });
    [["mgRange", openRange], ["mgSnipe", openSnipe], ["mgEpi", openEpi], ["mgBoss", openBosses], ["mgTimes", openTimes0], ["mgTags", openTags], ["mgBack", openBackup], ["mgMap", openMap], ["mgOst", openOst]].forEach((q) => { const b = document.getElementById(q[0]); if (b) b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); q[1](); }); });
    const hl = document.getElementById("mgHall"); if (hl) hl.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openHall(); });
    const gl = document.getElementById("mgGold"); if (gl) gl.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      setGold(!D.goldOn);
      toast(D.goldOn ? (ko ? "황금 총기 켜짐 — 다음 작전부터 적용" : "Golden gun ON — from the next mission") : (ko ? "황금 총기 꺼짐" : "Golden gun OFF"), 2200);
      refresh();
    });
    const ch = document.getElementById("mgChest"); if (ch) ch.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openBox(); });
    const dy = document.getElementById("mgDaily");
    if (dy) dy.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const c = dailyCh();
      if (D.mode === "practice") { D.mode = "op"; save(); toast(ko ? "오늘의 작전은 작전 모드로 출격해요" : "Today's operation runs in campaign mode", 2200); }
      chArm(true);
      if (window.MG && window.MG.play) window.MG.play(c.stage);
    });
    const g = document.getElementById("mgGo");
    if (g) g.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); go(goStage); });
    const ops = document.getElementById("mgOps");
    if (ops) ops.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const mr = document.getElementById("mgMissions");
      if (mr) { try { mr.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (err) { mr.scrollIntoView(); } }
    });
    /* (v106) haptics switch on the title (same key as the pause menu) */
    const hb = document.getElementById("mgHap");
    if (hb) {
      paintHap();
      hb.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        const was = hapOn();
        try { localStorage.setItem("srn_haptics", was ? "0" : "1"); } catch (err) {}
        paintHap();
        if (!was) { try { if (navigator.vibrate) navigator.vibrate(15); } catch (err) {} }
      });
    }
    /* (v85) the base defence leaves the campaign menu behind: no daily-op arm,
       no stage unlock check — the only thing it needs is the click */
    const sv = document.getElementById("mgSurv");
    if (sv) sv.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      chArm(false);
      if (window.MG && window.MG.playSurvival) window.MG.playSurvival();
      else toast(ko ? "지금은 기지 방어를 열 수 없어요" : "Can't open the base defense right now", 2200);
    });
  }
  function refresh() {
    /* the sound and graphics switches are re-made with the menu: hand them
       back to the engine so their state paints again */
    build();
    if (window.MGMenuBind) window.MGMenuBind();
  }
  build();
  /* (v151) what the loading screen writes over the picture */
  window.MGMenu = { refresh: refresh, info: (id) => {
    if (id === "sv") return { kicker: "SURVIVAL", title: ko ? "기지 방어 작전" : "BASE DEFENSE", sub: ko ? "방어벽을 지켜라" : "Hold the wall" };
    if (id === "sn") return { kicker: "OVERWATCH", title: ko ? "저격 작전" : "SNIPER MISSION", sub: ko ? "언덕 위의 한 발" : "One rifle, one hill" };
    if (id === "rg") return { kicker: "TRAINING", title: ko ? "사격장" : "FIRING RANGE", sub: ko ? "60초 표적 사격" : "Sixty seconds of targets" };
    if (+id === 24) return { kicker: "EPILOGUE", title: ko ? "다시, 봄" : "SPRING, AGAIN", sub: ko ? "서울 · 숭례문 가는 길" : "Seoul · the road to Sungnyemun" };
    const s = STAGES.find((x) => x.id === +id);
    return s ? { kicker: "STAGE " + s.lab, title: ko ? s.ko : s.en, sub: ko ? s.sub : s.subEn } : null;
  } };
})();
