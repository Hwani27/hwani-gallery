/* 별자국 도입부 정리 (2026-12-17)
   - 첫 화면에는 자유 모드 / 스토리 모드 / 튜토리얼 세 버튼만 보여준다.
     기록이 있는 유저는 "이어하기 · 자유 모드"가 기본(첫 버튼·포커스)이다.
   - 팝업은 한 번에 하나만: 모달 > 정보 시트 > 알림 > 이벤트 배너 > 말풍선·힌트
     순으로 가장 높은 것 하나만 남기고 나머지는 닫힐 때까지 숨긴다(큐).
   - 이벤트 배너(.sky-alert/.daily-card)는 메인 홈(접힌 정보 시트가 있는 화면)에서만
     보이고, 정보 시트가 열리거나 다른 화면에서는 숨긴다.
   - 스토리 모드: 탐험·친구·집을 크게 보여주고 박물관·상점은 여정 1장,
     내 행성은 여정 2장 뒤에 열린다. 힌트는 "지금 할 일" 하나만.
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
  function nextHint() {
    var d = stepsDone(), s = stage();
    if (!d.explore) return { id: "explore", text: "지금 할 일 · 행성 하나를 골라 표면에 내려가 봐요" };
    if (!d.friend) return { id: "friend", text: "지금 할 일 · 마을 친구에게 인사해 봐요" };
    if (!d.home) return { id: "home", text: "지금 할 일 · 내 집에 한 번 들어가 봐요" };
    if (mode === "tutorial") return null;
    if (s < 1) return { id: "journey1", text: "지금 할 일 · 탐사 여정 1장을 마쳐 봐요 (박물관·상점이 열려요)" };
    if (s < 2) return { id: "journey2", text: "지금 할 일 · 탐사 여정 2장을 마쳐 봐요 (내 행성이 열려요)" };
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
    { labels: ["별자국 박물관", "박물관"], need: 1, note: "여정 1장 뒤에 열려요" },
    { labels: ["별가루 상점", "상점"], need: 1, note: "여정 1장 뒤에 열려요" },
    { labels: ["내 행성"], need: 2, note: "여정 2장 뒤에 열려요" }
  ];
  var BIG = ["마을 친구들", "내 집", "탐험"];
  function lockFor(label) {
    if (mode !== "story") return null; /* 잠금은 스토리 모드에서만 */
    var s = stage();
    for (var i = 0; i < LOCKED.length; i++) {
      if (s < LOCKED[i].need && LOCKED[i].labels.indexOf(label) !== -1) return LOCKED[i];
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

  var hintEl = null, hintTextEl = null, toastTimer = null;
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
    var hint = nextHint();
    if (!hint) {
      if (mode === "tutorial") maybeFinishTutorial();
      else if (mode === "story") finishStory();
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
    decorate();
    refreshHint();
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
      hintTextEl = document.createElement("span");
      var skipBtn = document.createElement("button");
      skipBtn.type = "button";
      skipBtn.textContent = "건너뛰기";
      skipBtn.setAttribute("aria-label", "안내 건너뛰기");
      skipBtn.addEventListener("click", skipFlow);
      hintEl.appendChild(hintTextEl);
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
    decorate();
    refreshHint();
    applyQueue();
  }
  function stopFlow() {
    flowActive = false;
    if (hintEl && hintEl.parentNode) hintEl.parentNode.removeChild(hintEl);
    hintEl = null; hintTextEl = null;
    if (toastTimer) clearTimeout(toastTimer);
    clearDecorations();
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (flowObserver) { flowObserver.disconnect(); flowObserver = null; }
    document.removeEventListener("click", onClickCapture, true);
  }
  function finishStory() {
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
    applyQueue();
    focusPrimary();
  }
  function hideIntro() {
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

    var card = document.createElement("div");
    card.className = "byeol-intro-card";
    var eyebrow = document.createElement("p");
    eyebrow.className = "byeol-intro-eyebrow";
    eyebrow.textContent = "BYEOLJAGUK";
    var title = document.createElement("h1");
    title.className = "byeol-intro-title";
    title.textContent = "별자국";
    var sub = document.createElement("p");
    sub.className = "byeol-intro-sub";
    sub.id = "byeol-intro-sub";
    card.appendChild(eyebrow);
    card.appendChild(title);
    card.appendChild(sub);

    var list = document.createElement("div");
    list.className = "byeol-intro-list";
    var defs = [
      { mode: "free", title: "자유 모드", desc: "모든 메뉴가 열려 있어요. 힌트 없이 바로 탐험해요." },
      { mode: "story", title: "스토리 모드", desc: "탐사 여정을 따라가요. 지금 할 일 하나만 보여줘요." },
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
      btn.appendChild(head);
      btn.appendChild(desc);
      btn.addEventListener("click", function () { chooseMode(def.mode); });
      list.appendChild(btn);
    });
    card.appendChild(list);
    introEl.appendChild(card);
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
        : progressAtLoad
          ? "기록이 그대로 있어요. 이어서 탐험하거나 방식을 바꿔 보세요."
          : "빛이 머문 곳에 발자국을 남겨요. 시작 방식을 골라 주세요.";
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
      ".byeol-intro-queued{display:none!important}" +
      /* 자유/스토리에서는 처음 안내를 겹쳐 띄우지 않는다 */
      "body.byeol-mode-free .onboard,body.byeol-mode-story .onboard{display:none!important}" +
      "body.byeol-intro-open{overflow:hidden}" +
      "#byeol-intro{position:fixed;inset:0;z-index:90;display:flex;align-items:center;" +
      "justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 20px) 20px " +
      "calc(env(safe-area-inset-bottom,0px) + 20px);box-sizing:border-box;color:#e8f1fd;" +
      "background:radial-gradient(1px 1px at 18% 22%,rgba(255,255,255,.9),transparent 60%)," +
      "radial-gradient(1.5px 1.5px at 80% 14%,rgba(190,214,255,.9),transparent 60%)," +
      "radial-gradient(1px 1px at 66% 76%,rgba(255,241,208,.8),transparent 60%)," +
      "radial-gradient(620px 420px at 50% 30%,rgba(49,130,246,.22),transparent 65%)," +
      "linear-gradient(180deg,#05070d 0%,#081120 55%,#05070d 100%)}" +
      ".byeol-intro-card{width:min(100%,420px);text-align:center}" +
      ".byeol-intro-eyebrow{margin:0 0 8px;font-size:12px;letter-spacing:.32em;color:#8fb7e6}" +
      ".byeol-intro-title{margin:0;font-size:44px;line-height:1.1;font-weight:700;" +
      "letter-spacing:-.02em;color:#fff}" +
      ".byeol-intro-sub{margin:12px auto 26px;max-width:340px;font-size:15px;" +
      "line-height:1.55;color:#b9c8dc}" +
      ".byeol-intro-list{display:grid;gap:12px}" +
      ".byeol-intro-btn{width:100%;text-align:left;border:1px solid rgba(143,183,230,.35);" +
      "background:rgba(13,22,38,.82);color:#e8f1fd;border-radius:18px;padding:16px 18px;" +
      "font:inherit;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.35)}" +
      ".byeol-intro-btn:active{transform:scale(.99)}" +
      ".byeol-intro-btn.is-primary{border-color:rgba(124,196,255,.95);" +
      "background:linear-gradient(180deg,rgba(49,130,246,.34),rgba(13,22,38,.9))}" +
      ".byeol-intro-btn-head{display:flex;align-items:center;gap:8px}" +
      ".byeol-intro-btn-head strong{font-size:19px;line-height:1.25}" +
      ".byeol-intro-badge{font-style:normal;font-size:11px;font-weight:700;color:#081120;" +
      "background:#ffd36a;border-radius:999px;padding:3px 8px}" +
      ".byeol-intro-desc{display:block;margin-top:5px;font-size:13.5px;line-height:1.45;color:#b9c8dc}" +
      ".byeol-flow-locked{opacity:.45!important;filter:saturate(.4)}" +
      ".byeol-flow-badge{display:block;font-style:normal;font-size:11px;color:#8fb7e6;margin-top:2px}" +
      ".byeol-flow-big{outline:2px solid rgba(124,196,255,.75);outline-offset:-2px;border-radius:14px}" +
      ".byeol-flow-big strong{font-size:1.12em}" +
      "#byeol-flow-hint{position:fixed;left:50%;transform:translateX(-50%);" +
      "bottom:calc(env(safe-area-inset-bottom,0px) + 158px);z-index:55;" +
      "display:flex;align-items:center;gap:8px;max-width:min(92vw,430px);" +
      "background:rgba(10,16,28,.82);border:1px solid rgba(143,183,230,.45);" +
      "color:#e8f1fd;font-size:13px;line-height:1.35;padding:8px 10px 8px 14px;" +
      "border-radius:999px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);" +
      "box-shadow:0 6px 24px rgba(0,0,0,.35);pointer-events:none}" +
      "#byeol-flow-hint.is-toast{border-color:rgba(255,211,106,.8)}" +
      "#byeol-flow-hint button{flex:none;border:0;background:rgba(255,255,255,.12);" +
      "color:#cfe2fa;font:inherit;font-size:11px;padding:5px 9px;border-radius:999px;" +
      "cursor:pointer;pointer-events:auto}" +
      "@media (prefers-reduced-motion:reduce){.byeol-intro-btn:active{transform:none}}";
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
    hasProgress: function () { return progressAtLoad; }
  };
  Object.defineProperty(window.__byeolFlow, "active", {
    get: function () { return flowActive; }
  });

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
