/* 지금 바로 점프 — Google Play Games Services (리더보드 · 업적) 연동 준비 훅 (v6.9.80 · 3단계)
 *
 * Play Console 에 리더보드·업적을 등록하기 전이라도 코드·문서 수준에서 연동만 해 둔다.
 *   - 웹(GitHub Pages) · 토스 앱 · ko/en/ja/zh-TW/es/pt 모든 쪽에서 똑같이 불러온다. 브리지가 없으면 아무 일도 하지 않는다(no-op).
 *   - 안드로이드 WebView 래퍼가 아래 JS 인터페이스를 addJavascriptInterface 로 붙이면 그때부터 살아난다.
 *       window.JumpPlayGames = { isSignedIn(), unlock(id), submit(boardId, value), showBoard(boardId), showAchievements() }
 *     (인터페이스 이름은 JumpPlayGames 말고도 PlayGames · AndroidPlayGames · PlayGamesServices · GamesServices 를 인식한다)
 *     결과 통보(선택): window.__jpgResult(action, id, ok)
 *   - 실제 Play ID 는 window.JP_PLAY_GAMES = { ids:{ 'leaderboard.time_attack_total':'Cgk…', 'achievement.first_clear':'Cgk…' } }
 *     로 넣거나(HTML 에서 이 스크립트보다 먼저), 아래 DEFAULT_IDS 표를 채운다. ID 가 비어 있으면 그 항목은 건너뛴다.
 *
 * 게임 규칙·저장은 건드리지 않는다. __ba.save() 를 읽어 바뀐 것만 네이티브로 넘긴다.
 * 설계 문서: PLAY-GAMES-SERVICES.md
 */
(function () {
  "use strict";
  if (window.__jpgLoaded) return;
  window.__jpgLoaded = true;

  /* ---------- 1) 정의표 ---------- */
  /* 스테이지별 타임어택(초 단위 최소 기록) — 메인 24 스테이지 + 숨은/외전 */
  var MAIN = ["1-1", "1-2", "1-3", "1-4", "2-1", "2-2", "2-3", "2-4", "3-1", "3-2", "3-3", "3-4", "4-1", "4-2", "4-3", "4-4", "5-1", "5-2", "5-3", "5-4", "6-1", "6-2", "6-3", "6-4"];
  var BOARDS = {
    time_attack_total: { kind: "time", unit: "ms", lower: true, scope: "main", title: "타임어택 총합 (메인 24 스테이지 최고 기록 합)" },
    best_score_total: { kind: "score", unit: "pts", lower: false, scope: "main", title: "최고 점수 합계" },
    star_total: { kind: "stars", unit: "stars", lower: false, scope: "all", title: "모은 별" }
  };
  MAIN.forEach(function (id) {
    BOARDS["time_stage_" + id.replace("-", "_")] = { kind: "stage_time", stage: id, unit: "ms", lower: true, title: "스테이지 " + id + " 최고 시간" };
  });

  var ACHIEVEMENTS = {
    first_clear: { title: "첫 클리어", desc: "아무 스테이지나 처음으로 클리어" },
    boss_forest_king: { title: "숲속의 왕 격파", desc: "1-4 숲속의 왕의 성 보스 격파" },
    boss_emptid: { title: "엠티드 격파", desc: "2-4 불꽃 지하의 보루 보스 격파" },
    boss_zero: { title: "제로 퇴치", desc: "3-4 낙서 로봇 격파" },
    boss_ufo: { title: "우주 해적 UFO 격퇴", desc: "4-4 UFO 모선 격파" },
    boss_ink_dragon: { title: "잉크 드래곤 격파", desc: "5-4 그림책 나라 보스 격파" },
    boss_storm_lord: { title: "폭풍 군주 격파", desc: "6-4 오로라 성채 보스 격파" },
    all_stars: { title: "올스타", desc: "메인 24 스테이지 별 3개 모두 모으기" },
    star_coin_all: { title: "스타 코인 컬렉터", desc: "메인 24 스테이지 스타 코인 3/3 모두 모으기" },
    wardrobe_10: { title: "옷장 수집가", desc: "옷 10벌 보유" },
    hard_clear: { title: "하드 도전 성공", desc: "아무 스테이지나 어려움 난이도로 클리어" },
    hidden_stage: { title: "숨은 스테이지", desc: "숨은 스테이지(S-1 · S-2) 클리어" },
    dream_awake: { title: "꿈에서 깨어나기", desc: "외전 악몽 나라의 마지막(E-5) 클리어" }
  };
  var BOSS_ACH = { "1-4": "boss_forest_king", "2-4": "boss_emptid", "3-4": "boss_zero", "4-4": "boss_ufo", "5-4": "boss_ink_dragon", "6-4": "boss_storm_lord" };

  var DEFAULT_IDS = {
    /* Play Console 등록 뒤 실제 ID(예: CgkI… )로 채운다. 비어 있는 항목은 건너뛴다. */
  };

  /* ---------- 2) 브리지 찾기 ---------- */
  var NAMES = ["JumpPlayGames", "PlayGames", "AndroidPlayGames", "PlayGamesServices", "GamesServices"];
  function bridge() {
    for (var i = 0; i < NAMES.length; i++) {
      try { var b = window[NAMES[i]]; if (b && (typeof b.unlock === "function" || typeof b.submit === "function")) return b; } catch (e) {}
    }
    return null;
  }
  function ids() {
    var cfg = (window.JP_PLAY_GAMES && window.JP_PLAY_GAMES.ids) || {};
    var out = {};
    for (var k in DEFAULT_IDS) out[k] = DEFAULT_IDS[k];
    for (var j in cfg) if (cfg[j]) out[j] = cfg[j];
    return out;
  }
  function idOf(kind, key) { var m = ids(); return m[kind + "." + key] || ""; }

  /* ---------- 3) 보내기 (중복·하향 제출 방지) ---------- */
  var log = [];
  var sent = {};   /* key -> 마지막으로 보낸 값 */
  function remember(k, v, ok, why) {
    try { log.push({ t: Date.now(), k: k, v: v, ok: !!ok, why: why || "" }); if (log.length > 400) log.shift(); } catch (e) {}
    try { if (window.console && console.info) console.info("[JP-PG]", k, v, ok ? "sent" : (why || "skip")); } catch (e) {}
  }
  function unlock(key) {
    var id = idOf("achievement", key); var b = bridge();
    if (!b) { remember(key, 1, false, "no-bridge"); return false; }
    if (!id) { remember(key, 1, false, "no-id"); return false; }
    if (sent["a:" + key]) return false;
    try { b.unlock(id); sent["a:" + key] = 1; remember("ach:" + key, 1, true); return true; } catch (e) { remember(key, 1, false, "err"); return false; }
  }
  function submit(key, value) {
    if (!isFinite(value)) return false;
    value = Math.round(value);
    var def = BOARDS[key] || {}; var id = idOf("leaderboard", key); var b = bridge();
    if (!b) { remember("lb:" + key, value, false, "no-bridge"); return false; }
    if (!id) { remember("lb:" + key, value, false, "no-id"); return false; }
    var prev = sent["l:" + key];
    if (prev !== undefined && (def.lower ? value >= prev : value <= prev)) return false;   /* 더 좋아졌을 때만 */
    try { b.submit(id, value); sent["l:" + key] = value; remember("lb:" + key, value, true); return true; } catch (e) { remember("lb:" + key, value, false, "err"); return false; }
  }
  function showBoard(key) {
    var b = bridge(); var id = idOf("leaderboard", key);
    if (!b || !id || typeof b.showBoard !== "function") return false;
    try { b.showBoard(id); return true; } catch (e) { return false; }
  }
  function showAchievements() {
    var b = bridge();
    if (!b || typeof b.showAchievements !== "function") return false;
    try { b.showAchievements(); return true; } catch (e) { return false; }
  }
  function signedIn() { var b = bridge(); if (!b) return false; try { return typeof b.isSignedIn === "function" ? !!b.isSignedIn() : true; } catch (e) { return false; } }

  /* ---------- 4) 저장 기록 → 업적·리더보드 ---------- */
  function bits(m) { return ((m & 1) ? 1 : 0) + ((m & 2) ? 1 : 0) + ((m & 4) ? 1 : 0); }
  function starMask(b) {
    if (!b) return 0;
    if (typeof b.starMask === "number") return b.starMask & 7;
    if (b.stars) return (1 << Math.min(3, b.stars | 0)) - 1;
    return 0;
  }
  function sync(save) {
    if (!save || typeof save !== "object") return;
    var best = save.best || {}, id, b, i;
    var cleared = 0, allStars = true, allSc = true, totalTime = 0, totalScore = 0, stars = 0, hard = false;
    for (i = 0; i < MAIN.length; i++) {
      id = MAIN[i]; b = best[id];
      if (b && b.clear) {
        cleared++;
        if ((b.td && b.td.hard) || hard) hard = true;
        totalScore += (+b.score || 0);
        if (b.time > 0) totalTime += +b.time;
        stars += bits(starMask(b));
        if (starMask(b) !== 7) allStars = false;
        if (((b.sc | 0) & 7) !== 7) allSc = false;
        if (BOSS_ACH[id]) unlock(BOSS_ACH[id]);
        if (+b.time > 0) submit("time_stage_" + id.replace("-", "_"), (+b.time) * 1000);
      } else { allStars = false; allSc = false; }
    }
    for (id in best) {
      try {
        b = best[id];
        if (!b || !b.clear) continue;
        if (b.td && b.td.hard) hard = true;
        if (!/^[1-6]-/.test(id)) { stars += bits(starMask(b)); }
        if (/^[S]-/.test(id)) unlock("hidden_stage");
      } catch (e) {}
    }
    if (cleared > 0) unlock("first_clear");
    if (cleared >= MAIN.length) {
      submit("time_attack_total", totalTime * 1000);
      submit("best_score_total", totalScore);
    }
    submit("star_total", stars);
    if (allStars) unlock("all_stars");
    if (allSc) unlock("star_coin_all");
    if (hard) unlock("hard_clear");
    if (save.owned66 && save.owned66.length >= 10) unlock("wardrobe_10");
    if (best["E-5"] && best["E-5"].clear) unlock("dream_awake");
  }

  /* ---------- 5) 조용한 감시 (게임 본체는 그대로) ---------- */
  var lastSig = "";
  function poll() {
    try {
      if (!window.__ba || typeof window.__ba.save !== "function") return;
      var save = window.__ba.save();
      var sig = JSON.stringify([save.best || {}, (save.owned66 || []).length]);
      if (sig === lastSig) return;
      lastSig = sig;
      sync(save);
    } catch (e) {}
  }
  setInterval(poll, 1500);
  try { window.addEventListener("load", function () { setTimeout(poll, 800); }); } catch (e) {}

  /* ---------- 6) 바깥에 공개 (진단·시험용) ---------- */
  window.__jumpPlayGames = {
    get mode() { return bridge() ? "native" : "none"; },
    boards: BOARDS, achievements: ACHIEVEMENTS, mainStages: MAIN,
    signedIn: signedIn, sync: sync, poll: poll,
    unlock: unlock, submit: submit, showBoard: showBoard, showAchievements: showAchievements,
    log: log, reset: function () { sent = {}; lastSig = ""; log.length = 0; }
  };
})();
