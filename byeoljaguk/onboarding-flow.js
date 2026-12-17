/* 별자국 동선 정리: 신규 유저 첫 10분 단계 개방 (2026-12-17)
   - 처음 온 사람에게만 적용한다. 이미 진행한 기록이 있으면 아무것도 건드리지 않는다.
   - 탐험·친구·집을 크게 보여주고, 박물관·상점은 탐사 여정 1장,
     내 행성은 여정 2장을 마치면 열린다.
   - 힌트는 "지금 할 일" 하나만 보여준다. 건너뛰면 전부 열린다.
   - 번들 원본 소스가 없어 오버레이로 구현한다. ?flow=off 로 끌 수 있다. */
(function () {
  "use strict";
  if (window.__byeolFlow) return;

  var FLAG_KEY = "byeoljaguk.flow.v1";
  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (e) { /* 무시 */ }
  if (params && (params.get("flow") === "off" || params.has("save") ||
      params.has("visit") || params.has("visit3d"))) {
    window.__byeolFlow = { active: false, reason: "session-skip" };
    return;
  }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* 무시 */ }
  }
  function lsJson(key, fallback) {
    var raw = lsGet(key);
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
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

  /* 이미 진행한 유저인지: 번들이 실행되기 전(오버레이가 먼저 로드됨)에 판정한다.
     조금이라도 진행한 흔적이 있으면 기존 유저로 보고 건드리지 않는다. */
  function hasProgress() {
    if (lsGet("byeoljaguk.onboard.v1") === "1") return true;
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
    /* 설정·언어 같은 껍데기 키를 뺀 기록 키가 여럿이면 진행한 것으로 본다 */
    var ignore = {
      "byeoljaguk.settings.v1": 1, "byeoljaguk.lang.v1": 1,
      "byeoljaguk.quality.v1": 1, "byeoljaguk.fx.v1": 1,
      "byeoljaguk.ambient.v1": 1, "byeoljaguk.news.v1": 1,
      "byeoljaguk.savehint.v1": 1, "byeoljaguk.cards.closed": 1,
      "byeoljaguk.storyoff.v1": 1, "byeoljaguk.surface.skin.v1": 1,
      "byeoljaguk.surface.mode.v1": 1, "byeoljaguk.surface.vehicle.v1": 1,
      "byeoljaguk.daily.v1": 1, "byeoljaguk.today.v1": 1,
      "byeoljaguk.companion.v1": 1, "byeoljaguk.place.v1": 1
    };
    var count = 0;
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var key = window.localStorage.key(i);
        if (!key || key === FLAG_KEY) continue;
        if (key.indexOf("byeoljaguk.") === 0 && !ignore[key]) count++;
      }
    } catch (e) { return true; /* 저장소를 못 읽으면 건드리지 않는다 */ }
    return count >= 4;
  }

  var flag = lsJson(FLAG_KEY, null);
  if (flag && (flag.veteran || flag.done === true)) {
    window.__byeolFlow = { active: false, reason: flag.veteran ? "veteran" : "done" };
    return;
  }
  if (!flag) {
    if (hasProgress()) {
      lsSet(FLAG_KEY, JSON.stringify({ v: 1, veteran: true }));
      window.__byeolFlow = { active: false, reason: "veteran" };
      return;
    }
    flag = { v: 1, enrolledAt: Date.now(), steps: {}, announced: {} };
    lsSet(FLAG_KEY, JSON.stringify(flag));
  }
  if (!flag.steps) flag.steps = flag.done && typeof flag.done === "object" ? flag.done : {};
  if (!flag.announced) flag.announced = {};
  function saveFlag() { lsSet(FLAG_KEY, JSON.stringify(flag)); }

  /* 단계: 0=여정 1장 전, 1=박물관·상점 개방, 2=내 행성까지 개방 */
  function stage() {
    if (hasStamp("journey-2") || hasStamp("journey-all") || hasStamp("journey-part2")) return 2;
    if (hasStamp("journey-1")) return 1;
    return 0;
  }
  function stepsDone() {
    return {
      explore: !!flag.steps.explore || exploredWorlds() > 0 ||
        nonEmptyArray("byeoljaguk.log.v1") || stage() >= 1,
      friend: !!flag.steps.friend || friendPoints() > 0 || stage() >= 2,
      home: !!flag.steps.home
    };
  }
  function nextHint() {
    var d = stepsDone(), s = stage();
    if (!d.explore) return { id: "explore", text: "지금 할 일 · 행성 하나를 골라 표면에 내려가 봐요" };
    if (!d.friend) return { id: "friend", text: "지금 할 일 · 마을 친구에게 인사해 봐요" };
    if (!d.home) return { id: "home", text: "지금 할 일 · 내 집에 한 번 들어가 봐요" };
    if (s < 1) return { id: "journey1", text: "지금 할 일 · 탐사 여정 1장을 마쳐 봐요 (박물관·상점이 열려요)" };
    if (s < 2) return { id: "journey2", text: "지금 할 일 · 탐사 여정 2장을 마쳐 봐요 (내 행성이 열려요)" };
    return null;
  }

  var LOCKED = [
    { labels: ["별자국 박물관", "박물관"], need: 1, note: "여정 1장 뒤에 열려요" },
    { labels: ["별가루 상점", "상점"], need: 1, note: "여정 1장 뒤에 열려요" },
    { labels: ["내 행성"], need: 2, note: "여정 2장 뒤에 열려요" }
  ];
  var BIG = ["마을 친구들", "내 집", "탐험"];
  function lockFor(label) {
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
  function showToast(text) {
    if (!hintEl) return;
    hintTextEl.textContent = text;
    hintEl.classList.add("is-toast");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      hintEl.classList.remove("is-toast");
      refreshHint();
    }, 2600);
  }
  function refreshHint() {
    if (!hintEl || hintEl.classList.contains("is-toast")) return;
    var hint = nextHint();
    if (!hint) { finish(); return; }
    hintTextEl.textContent = hint.text;
    hintEl.style.display = "";
  }
  function finish() {
    
    flag.finished = true;
    lsSet(FLAG_KEY, JSON.stringify({ v: 1, done: true }));
    cleanup();
    window.__byeolFlow = { active: false, reason: "done" };
  }
  function skip() {
    lsSet(FLAG_KEY, JSON.stringify({ v: 1, done: true, skipped: true }));
    cleanup();
    window.__byeolFlow = { active: false, reason: "skipped" };
  }
  function cleanup() {
    if (hintEl && hintEl.parentNode) hintEl.parentNode.removeChild(hintEl);
    var marked = [].concat([].slice.call(document.querySelectorAll(".byeol-flow-locked")),
      [].slice.call(document.querySelectorAll(".byeol-flow-big")));
    for (var i = 0; i < marked.length; i++) {
      marked[i].classList.remove("byeol-flow-locked");
      marked[i].classList.remove("byeol-flow-big");
      marked[i].removeAttribute("aria-disabled");
      var badge = marked[i].querySelector(".byeol-flow-badge");
      if (badge) badge.remove();
    }
    if (pollTimer) clearInterval(pollTimer);
    if (observer) observer.disconnect();
    document.removeEventListener("click", onClickCapture, true);
  }

  function decorate() {
    var buttons = document.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      if (btn.closest && btn.closest("#byeol-flow-hint")) continue;
      var label = buttonLabel(btn);
      var lock = lockFor(label);
      /* 메뉴 항목과 지구 화면의 내 행성 버튼만 잠근다 */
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

  function onClickCapture(ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!btn || (btn.closest && btn.closest("#byeol-flow-hint"))) return;
    var label = buttonLabel(btn);
    var lock = lockFor(label);
    if (lock && (isMenuButton(btn) || label.indexOf("내 행성") === 0)) {
      ev.preventDefault();
      ev.stopPropagation();
      showToast(label + "은(는) " + lock.note + ". 먼저 " +
        (nextHint() ? nextHint().text.replace("지금 할 일 · ", "") : "여정을 마쳐 봐요"));
      return;
    }
    var changed = false;
    if (label === "표면에 서 보기" || label === "탐험") { /* 탐험 완료는 기록으로 판정 */ }
    if (label === "마을 친구들" || label === "안녕! 인사하기") {
      if (!flag.steps.friend) { flag.steps.friend = true; changed = true; }
    }
    if (label === "내 집") {
      if (!flag.steps.home) { flag.steps.home = true; changed = true; }
    }
    if (changed) { saveFlag(); setTimeout(refreshHint, 350); }
  }

  var lastStage = stage();
  function poll() {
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
    decorate();
    refreshHint();
  }

  var pollTimer = null, observer = null, decorateQueued = false;
  function init() {
    var style = document.createElement("style");
    style.textContent =
      ".byeol-flow-locked{opacity:.45!important;filter:saturate(.4)}" +
      ".byeol-flow-badge{display:block;font-style:normal;font-size:11px;color:#8fb7e6;margin-top:2px}" +
      ".byeol-flow-big{outline:2px solid rgba(124,196,255,.75);outline-offset:-2px;border-radius:14px}" +
      ".byeol-flow-big strong{font-size:1.12em}" +
      "#byeol-flow-hint{position:fixed;left:50%;transform:translateX(-50%);" +
      "bottom:calc(env(safe-area-inset-bottom,0px) + 158px);z-index:55;" +
      "display:flex;align-items:center;gap:8px;max-width:min(92vw,430px);" +
      "background:rgba(10,16,28,.78);border:1px solid rgba(143,183,230,.45);" +
      "color:#e8f1fd;font-size:13px;line-height:1.35;padding:8px 10px 8px 14px;" +
      "border-radius:999px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);" +
      "box-shadow:0 6px 24px rgba(0,0,0,.35);pointer-events:none}" +
      "#byeol-flow-hint.is-toast{border-color:rgba(255,211,106,.8)}" +
      "#byeol-flow-hint button{flex:none;border:0;background:rgba(255,255,255,.12);" +
      "color:#cfe2fa;font:inherit;font-size:11px;padding:5px 9px;border-radius:999px;cursor:pointer;pointer-events:auto}";
    document.head.appendChild(style);

    hintEl = document.createElement("div");
    hintEl.id = "byeol-flow-hint";
    hintEl.setAttribute("role", "status");
    hintTextEl = document.createElement("span");
    var skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.textContent = "건너뛰기";
    skipBtn.setAttribute("aria-label", "안내 건너뛰고 모두 열기");
    skipBtn.addEventListener("click", skip);
    hintEl.appendChild(hintTextEl);
    hintEl.appendChild(skipBtn);
    document.body.appendChild(hintEl);

    document.addEventListener("click", onClickCapture, true);
    if (window.MutationObserver) {
      observer = new window.MutationObserver(function () {
        if (decorateQueued) return;
        decorateQueued = true;
        setTimeout(function () { decorateQueued = false; decorate(); }, 250);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
    pollTimer = setInterval(poll, 2000);
    decorate();
    refreshHint();
  }

  window.__byeolFlow = {
    active: true,
    stage: stage,
    nextHint: nextHint,
    skip: skip
  };
  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
