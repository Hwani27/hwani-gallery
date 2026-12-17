/* 별자국 도입부 정리 (2026-12-17)
   - 첫 화면에는 움직이는 태양계 배경(지구·달·다른 행성들) 위에
     자유 모드 / 스토리 모드 / 튜토리얼 세 버튼만 보여준다.
     기록이 있는 유저는 "이어하기 · 자유 모드"가 기본(첫 버튼·포커스)이다.
   - 팝업은 한 번에 하나만: 모달 > 정보 시트 > 알림 > 이벤트 배너 > 말풍선·힌트
     순으로 가장 높은 것 하나만 남기고 나머지는 닫힐 때까지 숨긴다(큐).
   - 이벤트 배너(.sky-alert/.daily-card)는 메인 홈(접힌 정보 시트가 있는 화면)에서만
     보이고, 정보 시트가 열리거나 다른 화면에서는 숨긴다.
   - 스토리 모드: 장별 목표를 하나씩 깨고 보상(별조각·칭호·해금)을 받는다.
     박물관·상점은 4장, 내 행성은 5장 뒤에 열린다. 자유 모드에는
     장 카드·잠금·보상이 없다. 기존 기록으로 이미 깬 장은 소급 완료된다.
   - 튜토리얼: 기존 처음 안내(.onboard) + 탐험·친구·집 힌트만. 끝나면 다시 고른다.
   - 자유 모드: 잠금·힌트 없이 전부 열린다.
   - 번들 원본 소스가 없어 오버레이로 구현한다.
     ?flow=off / ?intro=off 로 끄고, ?mode=free|story|tutorial 로 바로 들어가며,
     ?intro=preview 로 기록이 있어도 도입부를 미리 볼 수 있다.
     기록 옮기기(?save)·마을 초대(?visit) 진입은 도입부를 건너뛴다. */
(function () {
  "use strict";
  if (window.__byeolFlow) return;

  var FLAG_KEY = "byeoljaguk.flow.v1";
  var MODE_KEY = "byeoljaguk.mode.v1";
  var ONBOARD_KEY = "byeoljaguk.onboard.v1";
  var SESSION_KEY = "byeoljaguk.intro.session";
  var STORY_KEY = "byeoljaguk.storyrewards.v1";
  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (e) { /* 무시 */ }
  if (params && (params.get("flow") === "off" || params.get("intro") === "off")) {
    window.__byeolFlow = { active: false, reason: "off" };
    return;
  }
  var deepLink = !!(params && (params.has("save") || params.has("visit") ||
    params.has("visit3d")));
  var paramMode = params ? params.get("mode") : null;
  if (paramMode !== "free" && paramMode !== "story" && paramMode !== "tutorial") {
    paramMode = null;
  }
  var forcePreview = !!(params && params.get("intro") === "preview");

  /* ---------- 배경음악 첫 터치 연결 ----------
     게임 번들의 AudioContext는 모듈 안에 갇혀 있어, 번들이 로드되기 전에
     생성자를 감싸 인스턴스를 잡아 둔다. 도입부 첫 터치/모드 버튼에서
     그 컨텍스트를 resume 하면 배경음악이 바로 시작된다.
     음소거 설정(soundOn=false, ambient 끔, 음악 볼륨 0)은 존중한다. */
  var audioContexts = [];
  (function hookAudioContext() {
    ["AudioContext", "webkitAudioContext"].forEach(function (name) {
      var Orig = window[name];
      if (!Orig || Orig.__byeolHooked) return;
      function TrackedAudioContext() {
        var ctx = new (Function.prototype.bind.apply(
          Orig, [null].concat(Array.prototype.slice.call(arguments))))();
        audioContexts.push(ctx);
        return ctx;
      }
      TrackedAudioContext.prototype = Orig.prototype;
      try { Object.setPrototypeOf(TrackedAudioContext, Orig); } catch (e) { /* 무시 */ }
      TrackedAudioContext.__byeolHooked = true;
      try { window[name] = TrackedAudioContext; } catch (e) { /* 무시 */ }
    });
  })();
  function musicMuted() {
    try {
      var state = JSON.parse(window.localStorage.getItem("lumen.apps-in-toss.v1") || "null");
      if (state && state.soundOn === false) return true;
      if (window.localStorage.getItem("byeoljaguk.ambient.v1") === "0") return true;
      var vol = window.localStorage.getItem("byeoljaguk.musicvol.v1");
      if (vol !== null && Number(vol) <= 0) return true;
    } catch (e) { /* 무시 */ }
    return false;
  }
  function unlockMusic() {
    if (musicMuted()) return;
    audioContexts.forEach(function (ctx) {
      try {
        if (ctx.state === "suspended" && ctx.resume) ctx.resume().catch(function () {});
      } catch (e) { /* 무시 */ }
    });
    /* 게임 쪽 재생 판정(ambient wanted 등)을 다시 돌린다 */
    try { if (window.__appResume) window.__appResume(); } catch (e) { /* 무시 */ }
    /* 컨텍스트가 아직 안 만들어졌으면 잠시 뒤 한 번 더 */
    setTimeout(function () {
      if (musicMuted()) return;
      audioContexts.forEach(function (ctx) {
        try {
          if (ctx.state === "suspended" && ctx.resume) ctx.resume().catch(function () {});
        } catch (e) { /* 무시 */ }
      });
      try { if (window.__appResume) window.__appResume(); } catch (e) { /* 무시 */ }
    }, 350);
  }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* 무시 */ }
  }
  function lsRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* 무시 */ }
  }
  function lsJson(key, fallback) {
    var raw = lsGet(key);
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }
  function ssGet(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function ssSet(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) { /* 무시 */ }
  }
  function ssRemove(key) {
    try { window.sessionStorage.removeItem(key); } catch (e) { /* 무시 */ }
  }
  function stamps() {
    var s = lsJson("lumen.apps-in-toss.v1", null);
    return s && Array.isArray(s.stamps) ? s.stamps : [];
  }
  function hasStamp(id) { return stamps().indexOf(id) !== -1; }
  function nonEmptyArray(key) {
    var v = lsJson(key, null);
    return Array.isArray(v) && v.length > 0;
  }
  function friendPoints() {
    var f = lsJson("byeoljaguk.friends.v1", null);
    if (!f || typeof f !== "object") return 0;
    var sum = 0, pts = f.pts || {};
    for (var k in pts) if (typeof pts[k] === "number") sum += pts[k];
    if (f.visit && Object.keys(f.visit).length > 0) sum += 1;
    return sum;
  }
  function exploredWorlds() {
    var ex = lsJson("byeoljaguk.explore.v1", null);
    if (!ex || typeof ex !== "object" || !ex.worlds) return 0;
    return Object.keys(ex.worlds).length;
  }

  /* 이미 진행한 유저인지: 번들이 실행되기 전(오버레이가 먼저 로드됨)에 판정한다. */
  function hasProgress() {
    if (lsGet(ONBOARD_KEY) === "1") return true;
    if (stamps().length > 0) return true;
    if (friendPoints() > 0) return true;
    if (exploredWorlds() > 0) return true;
    if (nonEmptyArray("byeoljaguk.story.v1")) return true;
    if (nonEmptyArray("byeoljaguk.fragments.v1")) return true;
    if (nonEmptyArray("byeoljaguk.museum.v1")) return true;
    if (nonEmptyArray("byeoljaguk.log.v1")) return true;
    if (nonEmptyArray("byeoljaguk.missions.v1")) return true;
    if (lsGet("byeoljaguk.myplanet.v1")) return true;
    var quests = lsJson("byeoljaguk.quests.v1", null);
    if (quests && typeof quests === "object") {
      for (var q in quests) if (quests[q] === "carry" || quests[q] === "done") return true;
    }
    var ignore = {
      "byeoljaguk.settings.v1": 1, "byeoljaguk.lang.v1": 1,
      "byeoljaguk.quality.v1": 1, "byeoljaguk.fx.v1": 1,
      "byeoljaguk.ambient.v1": 1, "byeoljaguk.news.v1": 1,
      "byeoljaguk.savehint.v1": 1, "byeoljaguk.cards.closed": 1,
      "byeoljaguk.storyoff.v1": 1, "byeoljaguk.surface.skin.v1": 1,
      "byeoljaguk.surface.mode.v1": 1, "byeoljaguk.surface.vehicle.v1": 1,
      "byeoljaguk.daily.v1": 1, "byeoljaguk.today.v1": 1,
      "byeoljaguk.companion.v1": 1, "byeoljaguk.place.v1": 1,
      "byeoljaguk.mode.v1": 1
    };
    var count = 0;
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var key = window.localStorage.key(i);
        if (!key || key === FLAG_KEY) continue;
        if (key.indexOf("byeoljaguk.") === 0 && !ignore[key]) count++;
      }
    } catch (e) { return true; /* 저장소를 못 읽으면 기존 유저로 본다 */ }
    return count >= 4;
  }

  var progressAtLoad = hasProgress();
  var onboardDoneAtLoad = lsGet(ONBOARD_KEY) === "1";
  var lastMode = lsGet(MODE_KEY);
  if (lastMode !== "free" && lastMode !== "story" && lastMode !== "tutorial") {
    lastMode = null;
  }
  /* 튜토리얼 다시 보기용 새로고침에서 돌아온 경우 */
  var sessionMode = ssGet(SESSION_KEY);
  if (sessionMode !== "tutorial") sessionMode = null;

  var flag = lsJson(FLAG_KEY, null);
  function ensureFlag() {
    if (!flag || typeof flag !== "object") {
      flag = { v: 1, enrolledAt: Date.now(), steps: {}, announced: {} };
    }
    if (!flag.steps || typeof flag.steps !== "object") {
      flag.steps = flag.done && typeof flag.done === "object" ? flag.done : {};
    }
    if (!flag.announced || typeof flag.announced !== "object") flag.announced = {};
    return flag;
  }
  function saveFlag() { if (flag) lsSet(FLAG_KEY, JSON.stringify(flag)); }

  var mode = "pending"; /* pending | free | story | tutorial */
  var flowActive = false;
  var tutorialStartedAt = 0;
  var tutorialOnboardSeen = false;

  function stage() {
    if (hasStamp("journey-2") || hasStamp("journey-all") || hasStamp("journey-part2")) return 2;
    if (hasStamp("journey-1")) return 1;
    return 0;
  }
  function stepsDone() {
    var steps = flag && flag.steps ? flag.steps : {};
    return {
      explore: !!steps.explore || exploredWorlds() > 0 ||
        nonEmptyArray("byeoljaguk.log.v1") || stage() >= 1,
      friend: !!steps.friend || friendPoints() > 0 || stage() >= 2,
      home: !!steps.home
    };
  }
  /* 스토리 장 구성: 목표는 실제 기록 신호로 판정하고, 보상은 한 번만 준다.
     자유 모드에서는 장 카드도 보상도 없다. */
  var CHAPTERS = [
    { id: "ch1", title: "첫 발자국", goal: "행성 하나를 골라 표면에 내려가 봐요",
      reward: "별조각 10개", shards: 10, badge: "첫 발자국",
      done: function () { return stepsDone().explore; } },
    { id: "ch2", title: "친구의 인사", goal: "마을 친구에게 인사해 봐요",
      reward: "별조각 15개", shards: 15, badge: "다정한 이웃",
      done: function () { return stepsDone().friend; } },
    { id: "ch3", title: "집으로", goal: "내 집에 한 번 들어가 봐요",
      reward: "별조각 15개", shards: 15, badge: "집 주인",
      done: function () { return stepsDone().home; } },
    { id: "ch4", title: "여정의 문", goal: "탐사 여정 1장을 마쳐 봐요",
      reward: "별조각 30개 · 박물관과 상점 해금", shards: 30, badge: "여정 개척자",
      done: function () { return stage() >= 1; } },
    { id: "ch5", title: "나의 행성", goal: "탐사 여정 2장을 마쳐 봐요",
      reward: "별조각 40개 · 내 행성 해금", shards: 40, badge: "행성 주인",
      done: function () { return stage() >= 2; } },
    { id: "ch6", title: "첫 전시", goal: "박물관에 전시물을 하나 채워 봐요",
      reward: "별조각 30개", shards: 30, badge: "명예 관장 후보",
      done: function () { return nonEmptyArray("byeoljaguk.museum.v1"); } },
    { id: "ch7", title: "태양계 수집가", goal: "행성 세 곳의 표면을 탐험해 봐요",
      reward: "별조각 50개 · 스토리 완주 칭호", shards: 50, badge: "태양계 수집가",
      done: function () { return exploredWorlds() >= 3; } }
  ];
  function storyState() {
    var st = lsJson(STORY_KEY, null);
    if (!st || typeof st !== "object") st = { v: 1, claimed: {}, shards: 0, badges: [] };
    if (!st.claimed || typeof st.claimed !== "object") st.claimed = {};
    if (typeof st.shards !== "number") st.shards = 0;
    if (!Array.isArray(st.badges)) st.badges = [];
    return st;
  }
  function saveStoryState(st) { lsSet(STORY_KEY, JSON.stringify(st)); }
  function currentChapter() {
    var st = storyState();
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (!st.claimed[CHAPTERS[i].id]) return { chapter: CHAPTERS[i], index: i };
    }
    return null;
  }
  /* 완료된 장을 순서대로 정산한다. 기존 기록으로 이미 깬 장도 소급 지급하되
     같은 장을 두 번 주지 않는다. 새로 정산된 장 목록을 돌려준다. */
  function settleStory() {
    var st = storyState(), settled = [], changed = false;
    for (var i = 0; i < CHAPTERS.length; i++) {
      var ch = CHAPTERS[i];
      if (st.claimed[ch.id]) continue;
      if (!ch.done()) break; /* 장은 순서대로만 열린다 */
      st.claimed[ch.id] = Date.now();
      st.shards += ch.shards;
      if (st.badges.indexOf(ch.badge) === -1) st.badges.push(ch.badge);
      settled.push(ch); changed = true;
    }
    if (changed) saveStoryState(st);
    return settled;
  }
  function nextHint() {
    if (mode === "story") {
      var cur = currentChapter();
      if (!cur) return null;
      return { id: cur.chapter.id,
        text: "지금 할 일 · " + cur.chapter.goal };
    }
    var d = stepsDone();
    if (!d.explore) return { id: "explore", text: "지금 할 일 · 행성 하나를 골라 표면에 내려가 봐요" };
    if (!d.friend) return { id: "friend", text: "지금 할 일 · 마을 친구에게 인사해 봐요" };
    if (!d.home) return { id: "home", text: "지금 할 일 · 내 집에 한 번 들어가 봐요" };
    return null;
  }

  /* ---------- 팝업 큐: 한 번에 하나만 ---------- */
  var POPUP_GROUPS = [
    { name: "modal", sel: ".onboard,.daily-sheet-wrap,.mailbox-scrim,.sky-coach,.surface-coach" },
    { name: "sheet", sel: ".sheet.is-open,.surface-time-sheet,.surface-ending-card,.flight-card" },
    { name: "notice", sel: ".save-hint,.stamp-toast,.surface-mission-toast,.surface-toast-q,.surface-ending-banner" },
    { name: "banner", sel: ".sky-alert,.daily-card" },
    { name: "speech", sel: ".lumi-home-say,.screen-lumi-say,#byeol-flow-hint,.step-hint" }
  ];
  var queueState = { visible: null, queued: [] };
  var applyingQueue = false;

  function isCandidateVisible(el) {
    if (!el || el.hidden) return false;
    if (el.style && el.style.display === "none") return false;
    /* 우리가 큐로 숨긴 것은 후보로 계속 센다 (다시 보여줄 수 있게) */
    if (el.classList && el.classList.contains("byeol-intro-queued")) return true;
    if (window.getComputedStyle && el.nodeType === 1) {
      try {
        var cs = window.getComputedStyle(el);
        if (cs && (cs.display === "none" || cs.visibility === "hidden")) return false;
      } catch (e) { /* 무시 */ }
    }
    if (el.getClientRects) {
      try { if (el.getClientRects().length === 0) return false; } catch (e) { /* 무시 */ }
    }
    return true;
  }
  function collectPopups() {
    var found = [];
    for (var g = 0; g < POPUP_GROUPS.length; g++) {
      var els = document.querySelectorAll(POPUP_GROUPS[g].sel);
      for (var i = 0; i < els.length; i++) {
        found.push({ el: els[i], group: POPUP_GROUPS[g].name, rank: g });
      }
    }
    /* 클래스 목록에 없는 일반 다이얼로그도 모달로 취급한다 */
    var dialogs = document.querySelectorAll('[role="dialog"]');
    for (var d = 0; d < dialogs.length; d++) {
      var already = false;
      for (var f = 0; f < found.length; f++) if (found[f].el === dialogs[d]) already = true;
      if (!already) found.push({ el: dialogs[d], group: "modal", rank: 0 });
    }
    /* 중첩된 후보(모달 안의 시트 등)는 바깥 것만 센다 */
    return found.filter(function (item) {
      if (item.el.id === "byeol-intro") return false; /* 도입부 자체는 큐 대상 아님 */
      if (!isCandidateVisible(item.el)) return false;
      for (var i = 0; i < found.length; i++) {
        var other = found[i];
        if (other !== item && other.el.contains && other.el.contains(item.el)) return false;
      }
      return true;
    }).sort(function (a, b) { return a.rank - b.rank; });
  }
  function isHomeScreen() {
    /* 메인 홈 = 접힌 정보 시트(지금 보는 곳)가 있는 행성 화면.
       시트가 열렸거나 표면·메뉴 등 다른 화면이면 배너를 숨긴다. */
    return !!document.querySelector(".sheet:not(.is-open)");
  }
  function applyQueue() {
    if (applyingQueue || !document.body) return;
    applyingQueue = true;
    try {
      var items = collectPopups();
      var winner = null;
      var queued = [];
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var bannerOffHome = item.group === "banner" && !isHomeScreen();
        if (!winner && !bannerOffHome && mode !== "pending") {
          winner = item;
          if (item.el.classList.contains("byeol-intro-queued")) {
            item.el.classList.remove("byeol-intro-queued");
          }
          item.el.removeAttribute("data-byeol-queued");
        } else {
          queued.push(item.group);
          if (!item.el.classList.contains("byeol-intro-queued")) {
            item.el.classList.add("byeol-intro-queued");
          }
          item.el.setAttribute("data-byeol-queued", bannerOffHome ? "off-home" : "waiting");
        }
      }
      /* 후보에서 사라진 요소의 큐 표시는 정리한다 */
      var stale = document.querySelectorAll(".byeol-intro-queued");
      for (var s = 0; s < stale.length; s++) {
        var still = false;
        for (var j = 0; j < items.length; j++) if (items[j].el === stale[s]) still = true;
        if (!still) {
          stale[s].classList.remove("byeol-intro-queued");
          stale[s].removeAttribute("data-byeol-queued");
        }
      }
      queueState = {
        visible: winner ? winner.group : null,
        queued: queued
      };
    } finally {
      applyingQueue = false;
    }
  }

  /* ---------- 스토리/튜토리얼 동선 ---------- */
  var LOCKED = [
    { labels: ["별자국 박물관", "박물관"], need: "ch4", note: "스토리 4장 뒤에 열려요" },
    { labels: ["별가루 상점", "상점"], need: "ch4", note: "스토리 4장 뒤에 열려요" },
    { labels: ["내 행성"], need: "ch5", note: "스토리 5장 뒤에 열려요" }
  ];
  var BIG = ["마을 친구들", "내 집", "탐험"];
  function lockFor(label) {
    if (mode !== "story") return null; /* 잠금은 스토리 모드에서만 */
    var claimed = storyState().claimed;
    for (var i = 0; i < LOCKED.length; i++) {
      if (!claimed[LOCKED[i].need] && LOCKED[i].labels.indexOf(label) !== -1) return LOCKED[i];
    }
    return null;
  }
  function buttonLabel(btn) {
    var strong = btn.querySelector ? btn.querySelector("strong") : null;
    var text = (strong ? strong.textContent : btn.textContent) || "";
    return text.replace(/\s+/g, " ").trim();
  }
  function isMenuButton(btn) {
    return btn.classList && (btn.classList.contains("menu-item") || btn.classList.contains("tile"));
  }

  var hintEl = null, hintTextEl = null, hintTitleEl = null, toastTimer = null;
  var pollTimer = null, flowObserver = null, decorateQueued = false;
  var lastStage = stage();

  function showToast(text) {
    if (!hintEl) return;
    hintTextEl.textContent = text;
    hintEl.classList.add("is-toast");
    hintEl.style.display = "";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (hintEl) hintEl.classList.remove("is-toast");
      refreshHint();
    }, 2600);
    applyQueue();
  }
  function refreshHint() {
    if (!hintEl || hintEl.classList.contains("is-toast")) return;
    if (mode === "story") {
      var settled = settleStory();
      if (settled.length) {
        var st = storyState();
        var names = settled.map(function (c) { return c.title; }).join(", ");
        var gained = settled.reduce(function (a, c) { return a + c.shards; }, 0);
        showToast("장 완료 · " + names + " — 별조각 " + gained +
          "개 획득 (모은 별조각 " + st.shards + "개)");
        decorate();
        return;
      }
      var cur = currentChapter();
      if (!cur) { finishStory(); return; }
      hintEl.classList.add("is-story");
      hintTitleEl.textContent = "스토리 " + (cur.index + 1) + "장 · " +
        cur.chapter.title + "  (" + (cur.index + 1) + "/" + CHAPTERS.length + ")";
      hintTextEl.textContent = cur.chapter.goal + "  ·  보상: " + cur.chapter.reward;
      hintEl.style.display = "";
      return;
    }
    hintEl.classList.remove("is-story");
    if (hintTitleEl) hintTitleEl.textContent = "";
    var hint = nextHint();
    if (!hint) {
      if (mode === "tutorial") maybeFinishTutorial();
      return;
    }
    hintTextEl.textContent = hint.text;
    hintEl.style.display = "";
  }
  function decorate() {
    var buttons = document.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      if (btn.closest && (btn.closest("#byeol-flow-hint") || btn.closest("#byeol-intro"))) continue;
      var label = buttonLabel(btn);
      var lock = lockFor(label);
      var lockable = isMenuButton(btn) || label.indexOf("내 행성") === 0;
      if (lock && lockable) {
        if (!btn.classList.contains("byeol-flow-locked")) {
          btn.classList.add("byeol-flow-locked");
          btn.setAttribute("aria-disabled", "true");
          var badge = document.createElement("em");
          badge.className = "byeol-flow-badge";
          badge.textContent = lock.note;
          btn.appendChild(badge);
        }
      } else if (btn.classList.contains("byeol-flow-locked")) {
        btn.classList.remove("byeol-flow-locked");
        btn.removeAttribute("aria-disabled");
        var old = btn.querySelector(".byeol-flow-badge");
        if (old) old.remove();
      }
      if ((isMenuButton(btn) || label === "탐험") && BIG.indexOf(label) !== -1) {
        btn.classList.add("byeol-flow-big");
      }
    }
  }
  function clearDecorations() {
    var marked = [].concat(
      [].slice.call(document.querySelectorAll(".byeol-flow-locked")),
      [].slice.call(document.querySelectorAll(".byeol-flow-big")));
    for (var i = 0; i < marked.length; i++) {
      marked[i].classList.remove("byeol-flow-locked");
      marked[i].classList.remove("byeol-flow-big");
      marked[i].removeAttribute("aria-disabled");
      var badge = marked[i].querySelector(".byeol-flow-badge");
      if (badge) badge.remove();
    }
  }
  function onClickCapture(ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!btn || (btn.closest && (btn.closest("#byeol-flow-hint") ||
        btn.closest("#byeol-intro")))) return;
    var label = buttonLabel(btn);
    var lock = lockFor(label);
    if (lock && (isMenuButton(btn) || label.indexOf("내 행성") === 0)) {
      ev.preventDefault();
      ev.stopPropagation();
      showToast(label + "은(는) " + lock.note + ". 먼저 " +
        (nextHint() ? nextHint().text.replace("지금 할 일 · ", "") : "여정을 마쳐 봐요"));
      return;
    }
    ensureFlag();
    var changed = false;
    if (label === "마을 친구들" || label === "안녕! 인사하기") {
      if (!flag.steps.friend) { flag.steps.friend = true; changed = true; }
    }
    if (label === "내 집") {
      if (!flag.steps.home) { flag.steps.home = true; changed = true; }
    }
    if (changed) { saveFlag(); setTimeout(refreshHint, 350); }
    setTimeout(applyQueue, 80);
  }
  function poll() {
    if (mode === "story") {
      ensureFlag();
      var s = stage();
      if (s > lastStage) {
        if (s >= 1 && !flag.announced.stage1) {
          flag.announced.stage1 = true; saveFlag();
          showToast("박물관과 상점이 열렸어요");
        }
        if (s >= 2 && !flag.announced.stage2) {
          flag.announced.stage2 = true; saveFlag();
          showToast("내 행성이 열렸어요");
        }
        lastStage = s;
      }
    }
    if (mode === "tutorial" && document.querySelector(".onboard")) {
      tutorialOnboardSeen = true;
    }
    refreshHint();
    decorate();
    applyQueue();
  }
  function startFlow() {
    if (flowActive) { decorate(); refreshHint(); return; }
    flowActive = true;
    ensureFlag();
    lastStage = stage();
    if (!hintEl) {
      hintEl = document.createElement("div");
      hintEl.id = "byeol-flow-hint";
      hintEl.setAttribute("role", "status");
      hintTitleEl = document.createElement("strong");
      hintTitleEl.className = "byeol-flow-chapter";
      hintTextEl = document.createElement("span");
      hintTextEl.className = "byeol-flow-goal";
      var skipBtn = document.createElement("button");
      skipBtn.type = "button";
      skipBtn.textContent = "건너뛰기";
      skipBtn.setAttribute("aria-label", "안내 건너뛰기");
      skipBtn.addEventListener("click", skipFlow);
      var hintBody = document.createElement("span");
      hintBody.className = "byeol-flow-body";
      hintBody.appendChild(hintTitleEl);
      hintBody.appendChild(hintTextEl);
      hintEl.appendChild(hintBody);
      hintEl.appendChild(skipBtn);
      document.body.appendChild(hintEl);
    }
    document.addEventListener("click", onClickCapture, true);
    if (window.MutationObserver && !flowObserver) {
      flowObserver = new window.MutationObserver(function () {
        if (decorateQueued) return;
        decorateQueued = true;
        setTimeout(function () { decorateQueued = false; decorate(); }, 250);
      });
      flowObserver.observe(document.body, { childList: true, subtree: true });
    }
    if (!pollTimer) pollTimer = setInterval(poll, 1000);
    refreshHint();
    decorate();
    applyQueue();
  }
  function stopFlow() {
    flowActive = false;
    if (hintEl && hintEl.parentNode) hintEl.parentNode.removeChild(hintEl);
    hintEl = null; hintTextEl = null; hintTitleEl = null;
    if (toastTimer) clearTimeout(toastTimer);
    clearDecorations();
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (flowObserver) { flowObserver.disconnect(); flowObserver = null; }
    document.removeEventListener("click", onClickCapture, true);
  }
  function finishStory() {
    var st = storyState();
    if (!st.finishedAt) { st.finishedAt = Date.now(); saveStoryState(st); }
    ensureFlag();
    lsSet(FLAG_KEY, JSON.stringify({ v: 1, done: true, steps: flag.steps }));
    flag = lsJson(FLAG_KEY, flag);
    stopFlow();
    applyQueue();
  }
  function skipFlow() {
    if (mode === "tutorial") {
      /* 튜토리얼 건너뛰기 = 모드 다시 고르기 */
      showIntro("tutorial-done");
      return;
    }
    ensureFlag();
    lsSet(FLAG_KEY, JSON.stringify({ v: 1, done: true, skipped: true, steps: flag.steps }));
    flag = lsJson(FLAG_KEY, flag);
    mode = "free";
    lastMode = "free";
    lsSet(MODE_KEY, "free");
    setBodyMode();
    stopFlow();
    applyQueue();
  }
  function maybeFinishTutorial() {
    if (mode !== "tutorial") return;
    if (document.querySelector(".onboard")) { tutorialOnboardSeen = true; return; }
    if (Date.now() - tutorialStartedAt < 1500) return;
    if (!tutorialOnboardSeen && !onboardDoneAtLoad && !sessionMode) {
      /* 처음 안내가 아직 안 떴으면 조금 더 기다린다 */
      if (Date.now() - tutorialStartedAt < 8000) return;
    }
    showIntro("tutorial-done");
  }

  /* ---------- 도입부 첫 화면 ---------- */
  var introEl = null;
  var introReason = "start";

  /* ---------- 도입부 움직이는 태양계 배경 ---------- */
  var spaceCanvas = null, spaceCtx = null, spaceRaf = 0, spaceRunning = false;
  var spaceImages = {}, spaceStars = null, spaceStartAt = 0;
  function spaceImage(name, src) {
    if (!window.Image) return;
    var img = new window.Image();
    img.onload = function () { if (spaceRunning) drawSpace(performanceNow()); };
    img.src = src;
    spaceImages[name] = img;
  }
  function performanceNow() {
    return (window.performance && window.performance.now)
      ? window.performance.now() : Date.now();
  }
  function buildSpace() {
    spaceCanvas = document.createElement("canvas");
    spaceCanvas.className = "byeol-intro-space";
    spaceCanvas.setAttribute("aria-hidden", "true");
    try { spaceCtx = spaceCanvas.getContext("2d"); } catch (e) { spaceCtx = null; }
    /* 실제 게임 텍스처 중 가벼운 것만 쓴다. 달·화성·금성은 절차적으로 그려
       도입부 로딩이 무거워지지 않게 한다. */
    spaceImage("earth", "./textures/earth-day.webp");
    spaceImage("jupiter", "./textures/jupiter.webp");
    spaceImage("saturn", "./textures/saturn.webp");
    spaceImage("neptune", "./textures/neptune.webp");
    spaceImage("uranus", "./textures/uranus.webp");
    var seed = 20261217;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    spaceStars = [];
    for (var i = 0; i < 150; i++) {
      spaceStars.push({ x: rnd(), y: rnd(), r: 0.5 + rnd() * 1.3,
        depth: 0.25 + rnd() * 0.75, phase: rnd() * 6.283 });
    }
    return spaceCanvas;
  }
  function resizeSpace() {
    if (!spaceCanvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth || 390, h = window.innerHeight || 844;
    spaceCanvas.width = Math.round(w * dpr);
    spaceCanvas.height = Math.round(h * dpr);
    if (spaceCtx) spaceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function reducedMotion() {
    return !!(window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function startSpace() {
    if (!spaceCanvas || !spaceCtx) return;
    resizeSpace();
    if (reducedMotion()) { drawSpace(spaceStartAt || performanceNow()); return; }
    if (spaceRunning) return;
    spaceRunning = true;
    if (!spaceStartAt) spaceStartAt = performanceNow();
    var frame = function (now) {
      if (!spaceRunning) return;
      drawSpace(now);
      spaceRaf = window.requestAnimationFrame(frame);
    };
    if (window.requestAnimationFrame) spaceRaf = window.requestAnimationFrame(frame);
    else drawSpace(performanceNow());
  }
  function stopSpace() {
    spaceRunning = false;
    if (spaceRaf && window.cancelAnimationFrame) window.cancelAnimationFrame(spaceRaf);
    spaceRaf = 0;
  }
  function drawPlanet(ctx, x, y, r, img, colors, shade) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.clip();
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, x - r * 1.45, y - r, r * 2.9, r * 2);
    } else {
      var g = ctx.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.1, x, y, r * 1.25);
      g.addColorStop(0, colors[0]); g.addColorStop(0.55, colors[1]); g.addColorStop(1, colors[2]);
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    var night = ctx.createLinearGradient(x - r, y, x + r, y);
    night.addColorStop(0, "rgba(255,255,255,.10)");
    night.addColorStop(0.55, "rgba(0,0,0,0)");
    night.addColorStop(1, "rgba(1,4,12," + shade + ")");
    ctx.fillStyle = night; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
    ctx.strokeStyle = "rgba(190,220,255,.28)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  function drawSpace(now) {
    if (!spaceCtx || !spaceCanvas) return;
    var ctx = spaceCtx;
    var w = window.innerWidth || 390, h = window.innerHeight || 844;
    var t = Math.max(0, (now - (spaceStartAt || now)) / 1000);
    ctx.clearRect(0, 0, w, h);

    /* 성운: 아주 천천히 번진다 */
    var neb = ctx.createRadialGradient(
      w * (0.22 + Math.sin(t * 0.021) * 0.03), h * 0.2, 10,
      w * 0.22, h * 0.2, w * 0.75);
    neb.addColorStop(0, "rgba(64,105,210,.20)");
    neb.addColorStop(0.55, "rgba(45,60,140,.08)");
    neb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb; ctx.fillRect(0, 0, w, h);
    var neb2 = ctx.createRadialGradient(w * 0.86, h * (0.62 + Math.cos(t * 0.017) * 0.02), 10,
      w * 0.86, h * 0.62, w * 0.65);
    neb2.addColorStop(0, "rgba(150,90,190,.12)");
    neb2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb2; ctx.fillRect(0, 0, w, h);

    /* 별: 깊이마다 다른 속도로 흘러 시차가 생긴다 */
    if (spaceStars) {
      for (var i = 0; i < spaceStars.length; i++) {
        var st = spaceStars[i];
        var sx = ((st.x * w - t * 2.2 * st.depth) % w + w) % w;
        var sy = (st.y * h + Math.sin(t * 0.12 + st.phase) * 2 * st.depth);
        var tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (0.7 + st.depth) + st.phase));
        ctx.beginPath(); ctx.arc(sx, sy, st.r, 0, 6.2832);
        ctx.fillStyle = "rgba(225,238,255," + (0.25 + 0.65 * tw * st.depth).toFixed(3) + ")";
        ctx.fill();
      }
    }

    /* 배경 행성들의 궤도 (은은하게) */
    ctx.save();
    ctx.strokeStyle = "rgba(140,180,235,.10)"; ctx.lineWidth = 1;
    [0.34, 0.46, 0.58].forEach(function (k) {
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.47, w * k, h * k * 0.62, -0.12, 0, 6.2832);
      ctx.stroke();
    });
    ctx.restore();

    /* 다른 행성들: 각자 작은 궤도를 천천히 돈다 */
    var bodies = [
      { img: "saturn", x: 0.13, y: 0.155, r: 25, ax: 17, ay: 7, sp: 0.055, ph: 0.6, ring: true,
        colors: ["#f2dfae", "#c9a86a", "#6d5636"] },
      { img: "jupiter", x: 0.87, y: 0.125, r: 33, ax: 14, ay: 6, sp: 0.042, ph: 2.4,
        colors: ["#f0d7b8", "#c89b72", "#6e4c34"] },
      { img: null, x: 0.90, y: 0.37, r: 15, ax: 11, ay: 9, sp: 0.075, ph: 4.1,
        colors: ["#ffb287", "#d96f3f", "#6e2f1d"] },              /* 화성 */
      { img: null, x: 0.09, y: 0.39, r: 13, ax: 10, ay: 8, sp: 0.065, ph: 1.2,
        colors: ["#ffe9bd", "#e3b978", "#7a5a34"] },              /* 금성 */
      { img: "neptune", x: 0.88, y: 0.795, r: 15, ax: 13, ay: 7, sp: 0.038, ph: 5.0,
        colors: ["#9fc6ff", "#3f74d8", "#162d63"] },
      { img: "uranus", x: 0.10, y: 0.815, r: 12, ax: 12, ay: 6, sp: 0.045, ph: 3.3,
        colors: ["#c8f2f2", "#7fc9c9", "#2d5f6d"] }
    ];
    bodies.forEach(function (b) {
      var bx = w * b.x + Math.cos(t * b.sp * 6.2832 + b.ph) * b.ax;
      var by = h * b.y + Math.sin(t * b.sp * 6.2832 + b.ph) * b.ay;
      var br = b.r * Math.min(1.5, Math.max(0.85, w / 390));
      if (b.ring) {
        ctx.save();
        ctx.translate(bx, by); ctx.rotate(-0.32);
        ctx.beginPath(); ctx.ellipse(0, 0, br * 1.85, br * 0.48, 0, 0, 6.2832);
        ctx.strokeStyle = "rgba(232,211,166,.55)"; ctx.lineWidth = Math.max(2, br * 0.16);
        ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, br * 2.15, br * 0.56, 0, 0, 6.2832);
        ctx.strokeStyle = "rgba(232,211,166,.22)"; ctx.lineWidth = Math.max(1, br * 0.08);
        ctx.stroke();
        ctx.restore();
      }
      drawPlanet(ctx, bx, by, br, spaceImages[b.img], b.colors, 0.55);
    });

    /* 지구: 아래 지평선에서 천천히 자전한다 */
    var er = Math.min(760, Math.max(340, Math.min(w * 0.98, h * 0.52)));
    var ex = w / 2, ey = h + er * 0.60;
    ctx.save();
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, 6.2832); ctx.clip();
    var earth = spaceImages.earth;
    if (earth && earth.complete && earth.naturalWidth) {
      var ew = er * 2.7, eh = er * 1.35;
      var shift = (t * 3.2) % ew;
      for (var k = -1; k < 2; k++) {
        ctx.drawImage(earth, ex - ew / 2 - shift + k * ew, ey - er - eh * 0.08, ew, eh);
      }
    } else {
      var eg = ctx.createRadialGradient(ex, ey - er, 10, ex, ey, er);
      eg.addColorStop(0, "#7fc4ff"); eg.addColorStop(0.5, "#2563c9"); eg.addColorStop(1, "#0a2450");
      ctx.fillStyle = eg; ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
    }
    var shadeG = ctx.createLinearGradient(0, ey - er, 0, ey);
    shadeG.addColorStop(0, "rgba(190,225,255,.10)");
    shadeG.addColorStop(0.45, "rgba(0,0,0,0)");
    shadeG.addColorStop(1, "rgba(1,4,12,.72)");
    ctx.fillStyle = shadeG; ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, 6.2832);
    ctx.strokeStyle = "rgba(140,200,255,.55)"; ctx.lineWidth = 1.6;
    ctx.shadowColor = "rgba(90,170,255,.8)"; ctx.shadowBlur = 22;
    ctx.stroke();
    ctx.restore();

    /* 달: 지구 위를 천천히 가로지른다 */
    var moonAngle = t * 0.045 + 2.2;
    var mx = ex + Math.cos(moonAngle) * w * 0.40;
    var my = (ey - er) - 26 + Math.sin(moonAngle) * 13;
    ctx.save();
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.ellipse(ex, (ey - er) - 26, w * 0.40, 13, 0, 0, 6.2832);
    ctx.strokeStyle = "rgba(200,220,245,.07)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    drawPlanet(ctx, mx, my, 21, null, ["#f4f4f2", "#b9bcbe", "#555a5e"], 0.45);
    ctx.save();
    ctx.fillStyle = "rgba(90,95,100,.35)";
    [[-6, -4, 4.5], [5, 3, 3.4], [-1, 8, 2.6], [8, -7, 2.2]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(mx + c[0], my + c[1], c[2], 0, 6.2832); ctx.fill();
    });
    ctx.restore();

    /* 가끔 지나가는 유성 (과하지 않게) */
    var meteorCycle = t % 11;
    if (meteorCycle < 1.1) {
      var mp = meteorCycle / 1.1;
      var mxx = w * (0.78 - mp * 0.34), myy = h * (0.10 + mp * 0.13);
      var mg = ctx.createLinearGradient(mxx + 64, myy - 30, mxx, myy);
      mg.addColorStop(0, "rgba(255,255,255,0)");
      mg.addColorStop(1, "rgba(230,242,255," + (0.75 * Math.sin(mp * 3.1416)).toFixed(3) + ")");
      ctx.save();
      ctx.strokeStyle = mg; ctx.lineWidth = 1.8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(mxx + 64, myy - 30); ctx.lineTo(mxx, myy); ctx.stroke();
      ctx.restore();
    }
  }
  function setBodyMode() {
    if (!document.body || !document.body.classList) return;
    var cls = document.body.classList;
    cls.remove("byeol-mode-pending");
    cls.remove("byeol-mode-free");
    cls.remove("byeol-mode-story");
    cls.remove("byeol-mode-tutorial");
    cls.add("byeol-mode-" + mode);
    if (mode === "pending") cls.add("byeol-intro-open");
    else cls.remove("byeol-intro-open");
  }
  function primaryMode() {
    if (progressAtLoad) return "free"; /* 기존 기록 유저는 이어하기 기본 */
    if (lastMode) return lastMode;
    return "tutorial";
  }
  function showIntro(reason) {
    introReason = reason || "start";
    mode = "pending";
    stopFlow();
    setBodyMode();
    if (!introEl) buildIntro();
    updateIntro();
    introEl.style.display = "";
    startSpace();
    applyQueue();
    focusPrimary();
  }
  function hideIntro() {
    stopSpace();
    if (introEl) introEl.style.display = "none";
  }
  function focusPrimary() {
    if (!introEl) return;
    var target = introEl.querySelector('[data-mode="' + primaryMode() + '"]');
    if (!target || !target.focus) return;
    var tries = 0;
    (function attempt() {
      /* 로딩 화면(#boot)이 걷힌 뒤에 포커스를 준다 */
      if (!document.getElementById("boot") || tries > 60) {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        return;
      }
      tries++;
      setTimeout(attempt, 250);
    })();
  }
  function buildIntro() {
    introEl = document.createElement("section");
    introEl.id = "byeol-intro";
    introEl.setAttribute("role", "dialog");
    introEl.setAttribute("aria-modal", "true");
    introEl.setAttribute("aria-label", "별자국 시작 방식 고르기");
    introEl.appendChild(buildSpace());

    var card = document.createElement("div");
    card.className = "byeol-intro-card";
    var title = document.createElement("h1");
    title.className = "byeol-intro-title";
    title.textContent = "별자국";
    var english = document.createElement("p");
    english.className = "byeol-intro-english";
    english.textContent = "StarTread: Night Sky";
    var rule = document.createElement("div");
    rule.className = "byeol-intro-rule";
    rule.setAttribute("aria-hidden", "true");
    var sub = document.createElement("p");
    sub.className = "byeol-intro-sub";
    sub.id = "byeol-intro-sub";
    card.appendChild(title);
    card.appendChild(english);
    card.appendChild(rule);
    card.appendChild(sub);

    var list = document.createElement("div");
    list.className = "byeol-intro-list";
    var defs = [
      { mode: "free", title: "자유 모드", desc: "모든 메뉴가 열려 있어요. 힌트 없이 바로 탐험해요." },
      { mode: "story", title: "스토리 모드", desc: "장별 목표를 깨고 별조각과 칭호를 받아요." },
      { mode: "tutorial", title: "튜토리얼", desc: "탐험, 친구 인사, 집 들어가기만 가볍게 해 봐요." }
    ];
    defs.forEach(function (def) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "byeol-intro-btn";
      btn.setAttribute("data-mode", def.mode);
      var head = document.createElement("span");
      head.className = "byeol-intro-btn-head";
      var strong = document.createElement("strong");
      strong.textContent = def.title;
      strong.className = "byeol-intro-btn-title";
      var badge = document.createElement("em");
      badge.className = "byeol-intro-badge";
      
      head.appendChild(strong);
      head.appendChild(badge);
      var desc = document.createElement("span");
      desc.className = "byeol-intro-desc";
      desc.textContent = def.desc;
      var chevron = document.createElement("span");
      chevron.className = "byeol-intro-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "›";
      btn.appendChild(head);
      btn.appendChild(desc);
      btn.appendChild(chevron);
      btn.addEventListener("click", function () { chooseMode(def.mode); });
      list.appendChild(btn);
    });
    card.appendChild(list);
    introEl.appendChild(card);
    introEl.addEventListener("pointerdown", unlockMusic);
    introEl.addEventListener("touchstart", unlockMusic, { passive: true });
    introEl.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") chooseMode(primaryMode());
    });
    document.body.appendChild(introEl);
  }
  function updateIntro() {
    if (!introEl) return;
    var sub = introEl.querySelector("#byeol-intro-sub");
    if (sub) {
      sub.textContent = introReason === "tutorial-done"
        ? "튜토리얼 끝났어요. 이제 어떻게 탐험할까요?"
        : "빛이 머문 곳에 발자국을 남겨요.";
    }
    var primary = primaryMode();
    var buttons = introEl.querySelectorAll(".byeol-intro-btn");
    for (var i = 0; i < buttons.length; i++) {
      var btnMode = buttons[i].getAttribute("data-mode");
      buttons[i].classList.toggle("is-primary", btnMode === primary);
      var title = buttons[i].querySelector(".byeol-intro-btn-title");
      if (title && btnMode === "free") {
        title.textContent = progressAtLoad ? "이어하기 · 자유 모드" : "자유 모드";
      }
      if (title && btnMode === "tutorial") {
        title.textContent = introReason === "tutorial-done" ? "튜토리얼 다시 보기" : "튜토리얼";
      }
      var badge = buttons[i].querySelector(".byeol-intro-badge");
      if (badge) {
        badge.textContent = btnMode === primary
          ? (progressAtLoad && btnMode === "free" ? "기본" : "추천")
          : "";
        badge.style.display = badge.textContent ? "" : "none";
      }
    }
  }

  function chooseMode(next) {
    if (next !== "free" && next !== "story" && next !== "tutorial") return;
    unlockMusic();
    /* 이미 처음 안내를 마친 유저의 튜토리얼 다시 보기는 안내를 다시 띄워야 해서
       한 번 새로고침한다. 기록은 건드리지 않는다. */
    if (next === "tutorial" && onboardDoneAtLoad && !sessionMode &&
        lsGet(ONBOARD_KEY) === "1") {
      lsSet(MODE_KEY, "tutorial");
      ssSet(SESSION_KEY, "tutorial");
      lsRemove(ONBOARD_KEY);
      window.location.reload();
      return;
    }
    mode = next;
    lastMode = next;
    lsSet(MODE_KEY, next);
    if (next !== "tutorial") ssRemove(SESSION_KEY);
    hideIntro();
    setBodyMode();

    if (next === "free") {
      /* 자유 모드에서는 처음 안내를 다시 띄우지 않는다 */
      lsSet(ONBOARD_KEY, "1");
      if (progressAtLoad && !flag) {
        lsSet(FLAG_KEY, JSON.stringify({ v: 1, veteran: true }));
        flag = lsJson(FLAG_KEY, null);
      }
      stopFlow();
    } else if (next === "story") {
      lsSet(ONBOARD_KEY, "1");
      ensureFlag();
      if (flag.done === true || flag.veteran) {
        /* 명시적으로 스토리 모드를 골랐으면 동선을 다시 켠다 */
        flag.done = false;
        delete flag.veteran;
        delete flag.skipped;
        saveFlag();
      }
      startFlow();
    } else {
      tutorialStartedAt = Date.now();
      tutorialOnboardSeen = !!document.querySelector(".onboard");
      ensureFlag();
      startFlow();
    }
    applyQueue();
  }

  /* ---------- 초기화 ---------- */
  var queueObserver = null, queueQueued = false, queueTimer = null;
  function injectStyles() {
    var style = document.createElement("style");
    style.textContent =
      /* 한글 행바꿈: 단어 중간에서 끊지 않고, 두 줄 문장은 길이를 맞춘다.
         도입부만이 아니라 게임 전체 UI에 적용한다. */
      "body,body *{word-break:keep-all;overflow-wrap:break-word}" +
      "h1,h2,h3,strong,button,.byeol-intro-sub,.byeol-intro-desc," +
      "#byeol-flow-hint{text-wrap:balance}" +
      "p,li,span{text-wrap:pretty}" +
      ".byeol-intro-queued{display:none!important}" +
      /* 자유/스토리에서는 처음 안내를 겹쳐 띄우지 않는다 */
      "body.byeol-mode-free .onboard,body.byeol-mode-story .onboard{display:none!important}" +
      "body.byeol-intro-open{overflow:hidden}" +
      "#byeol-intro{position:fixed;inset:0;z-index:90;display:flex;align-items:center;" +
      "justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 20px) 20px " +
      "calc(env(safe-area-inset-bottom,0px) + 20px);box-sizing:border-box;color:#e8f1fd;" +
      "overflow:hidden;background:" +
      "radial-gradient(1px 1px at 14% 18%,rgba(255,255,255,.85),transparent 60%)," +
      "radial-gradient(1.5px 1.5px at 82% 12%,rgba(190,214,255,.9),transparent 60%)," +
      "radial-gradient(1px 1px at 68% 30%,rgba(255,255,255,.55),transparent 60%)," +
      "radial-gradient(1px 1px at 28% 38%,rgba(255,241,208,.6),transparent 60%)," +
      "radial-gradient(1.5px 1.5px at 90% 42%,rgba(255,255,255,.5),transparent 60%)," +
      "radial-gradient(1px 1px at 8% 52%,rgba(190,214,255,.55),transparent 60%)," +
      "radial-gradient(680px 440px at 50% 18%,rgba(49,130,246,.16),transparent 65%)," +
      "linear-gradient(180deg,#04060c 0%,#07101f 52%,#04060c 100%)}" +
      /* 움직이는 태양계 배경 캔버스 */
      ".byeol-intro-space{position:absolute;inset:0;width:100%;height:100%;" +
      "pointer-events:none}" +
      "#byeol-intro::after{content:\"\";position:absolute;inset:0;z-index:1;pointer-events:none;" +
      "background:linear-gradient(180deg,rgba(4,6,12,.42) 0%,transparent 34%," +
      "transparent 58%,rgba(4,6,12,.55) 100%)}" +
      ".byeol-intro-card{position:relative;z-index:2;width:min(100%,404px);text-align:center;" +
      "animation:byeol-intro-rise .7s ease both}" +
      "@keyframes byeol-intro-rise{from{opacity:0;transform:translateY(10px)}" +
      "to{opacity:1;transform:none}}" +
      ".byeol-intro-title{margin:0;font-size:47px;line-height:1.08;font-weight:700;" +
      "letter-spacing:-.03em;color:#fff;text-shadow:0 6px 34px rgba(80,160,255,.38)}" +
      ".byeol-intro-english{margin:7px 0 0;font-family:Georgia,'Times New Roman',serif;" +
      "font-style:italic;font-size:15.5px;letter-spacing:.06em;color:#9fc2e8}" +
      ".byeol-intro-rule{position:relative;width:132px;height:1px;margin:15px auto 0;" +
      "background:linear-gradient(90deg,transparent,rgba(150,200,255,.65),transparent)}" +
      ".byeol-intro-rule::after{content:\"\";position:absolute;left:50%;top:50%;" +
      "width:5px;height:5px;border-radius:50%;background:#cfe8ff;" +
      "transform:translate(-50%,-50%);box-shadow:0 0 10px rgba(140,205,255,.9)}" +
      ".byeol-intro-sub{margin:13px auto 26px;max-width:340px;font-size:14.5px;" +
      "line-height:1.55;color:#c9daef;text-shadow:0 1px 10px rgba(0,0,0,.75)}" +
      ".byeol-intro-list{display:grid;gap:10px}" +
      ".byeol-intro-btn{position:relative;width:100%;text-align:left;" +
      "border:1px solid rgba(170,205,245,.42);" +
      "background:linear-gradient(180deg,rgba(16,28,48,.88),rgba(8,15,28,.92));" +
      "backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);" +
      "color:#e8f1fd;border-radius:16px;padding:15px 44px 15px 18px;" +
      "font:inherit;cursor:pointer;" +
      "box-shadow:0 10px 30px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.07);" +
      "transition:transform .18s ease,border-color .18s ease,background .18s ease}" +
      "@media (hover:hover){.byeol-intro-btn:hover{transform:translateY(-1px);" +
      "border-color:rgba(160,205,255,.55)}}" +
      ".byeol-intro-btn:focus-visible{outline:2px solid rgba(140,205,255,.9);" +
      "outline-offset:2px}" +
      ".byeol-intro-btn:active{transform:scale(.99)}" +
      ".byeol-intro-btn.is-primary{border-color:rgba(140,205,255,.8);" +
      "background:linear-gradient(180deg,rgba(52,125,230,.62),rgba(13,36,72,.94));" +
      "box-shadow:0 12px 34px rgba(20,90,200,.32)," +
      "inset 0 1px 0 rgba(255,255,255,.16)}" +
      ".byeol-intro-btn-head{display:flex;align-items:center;gap:8px}" +
      ".byeol-intro-btn-head strong{font-size:19px;line-height:1.25;letter-spacing:-.01em;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.55)}" +
      ".byeol-intro-badge{font-style:normal;font-size:10.5px;font-weight:700;color:#081120;" +
      "background:rgba(255,211,106,.92);border-radius:999px;padding:2.5px 7.5px}" +
      ".byeol-intro-desc{display:block;margin-top:4px;font-size:13.5px;line-height:1.5;color:#c9daef;text-shadow:0 1px 6px rgba(0,0,0,.6)}" +
      ".byeol-intro-btn.is-primary .byeol-intro-desc{color:#e2eefc}" +
      ".byeol-intro-chevron{position:absolute;right:17px;top:50%;" +
      "transform:translateY(-54%);font-size:24px;line-height:1;color:#7fa8d8}" +
      ".byeol-intro-btn.is-primary .byeol-intro-chevron{color:#cfe8ff}" +
      "@media (max-height:640px){.byeol-intro-title{font-size:38px}" +
      ".byeol-intro-sub{margin-bottom:18px}.byeol-intro-btn{padding-top:12px;padding-bottom:12px}}" +
      ".byeol-flow-locked{opacity:.45!important;filter:saturate(.4)}" +
      ".byeol-flow-badge{display:block;font-style:normal;font-size:11px;color:#8fb7e6;margin-top:2px}" +
      ".byeol-flow-big{outline:2px solid rgba(124,196,255,.75);outline-offset:-2px;border-radius:14px}" +
      ".byeol-flow-big strong{font-size:1.12em}" +
      "#byeol-flow-hint{position:fixed;left:50%;transform:translateX(-50%);" +
      "bottom:calc(env(safe-area-inset-bottom,0px) + 158px);z-index:55;" +
      "display:flex;align-items:center;gap:8px;width:min(92vw,430px);box-sizing:border-box;" +
      "background:rgba(10,16,28,.82);border:1px solid rgba(143,183,230,.45);" +
      "color:#e8f1fd;font-size:13px;line-height:1.35;padding:8px 10px 8px 14px;" +
      "border-radius:999px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);" +
      "box-shadow:0 6px 24px rgba(0,0,0,.35);pointer-events:none}" +
      "#byeol-flow-hint.is-toast{border-color:rgba(255,211,106,.8)}" +
      "#byeol-flow-hint.is-story{border-radius:18px;padding:11px 12px 11px 16px;" +
      "border-color:rgba(255,211,106,.55)}" +
      ".byeol-flow-body{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0}" +
      ".byeol-flow-chapter{font-size:12px;letter-spacing:.02em;color:#ffd36a}" +
      ".byeol-flow-chapter:empty{display:none}" +
      ".byeol-flow-goal{display:block;text-wrap:pretty}" +
      "#byeol-flow-hint button{flex:none;border:0;background:rgba(255,255,255,.12);" +
      "color:#cfe2fa;font:inherit;font-size:11px;padding:5px 9px;border-radius:999px;" +
      "cursor:pointer;pointer-events:auto}" +
      "@media (prefers-reduced-motion:reduce){.byeol-intro-btn:active{transform:none}" +
      ".byeol-intro-card{animation:none}}";
    document.head.appendChild(style);
  }
  function init() {
    injectStyles();
    setBodyMode();
    if (window.MutationObserver) {
      queueObserver = new window.MutationObserver(function () {
        if (applyingQueue || queueQueued) return;
        queueQueued = true;
        setTimeout(function () { queueQueued = false; applyQueue(); }, 60);
      });
      queueObserver.observe(document.body, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ["class", "hidden"]
      });
    }
    queueTimer = setInterval(applyQueue, 2000);

    if (deepLink && !forcePreview) {
      mode = "free";
      setBodyMode();
      applyQueue();
      return;
    }
    if (sessionMode === "tutorial" && !forcePreview) {
      chooseMode("tutorial");
      return;
    }
    if (paramMode && !forcePreview) {
      chooseMode(paramMode);
      return;
    }
    showIntro("start");
  }

  window.__byeolFlow = {
    active: false,
    mode: function () { return mode; },
    stage: stage,
    nextHint: nextHint,
    skip: skipFlow,
    choose: chooseMode,
    showIntro: function () { showIntro("start"); },
    queue: function () { return queueState; },
    story: function () {
      var cur = currentChapter(), st = storyState();
      return { chapter: cur ? cur.chapter.id : null,
        index: cur ? cur.index : CHAPTERS.length,
        total: CHAPTERS.length, shards: st.shards, badges: st.badges.slice() };
    },
    hasProgress: function () { return progressAtLoad; },
    spaceRunning: function () { return spaceRunning; }
  };
  Object.defineProperty(window.__byeolFlow, "active", {
    get: function () { return flowActive; }
  });

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
