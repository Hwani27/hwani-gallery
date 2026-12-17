/* 별자국 전용 특별 탈것: 공룡차 (2026-12-17)
   차량 목록에 추가된 "dino"(models/dino-trailer.gltf)가 선택됐을 때만 동작한다.
   - 공룡이 가끔 목을 좌우로 천천히 움직인다 (dino-neck 노드 회전).
   - 공룡차를 타고 친구에게 다가가면 친구가 놀라는 말풍선을 띄운다.
   번들 내부 상태는 디버그 훅(__surfTruckInfo/__surfShip/__surfBuddy/__surfScene)으로
   읽기만 하고, 게임 로직은 건드리지 않는다. */
(function () {
  "use strict";
  if (window.__byeolDinoVehicle) return;

  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  var NAMES = {
    dino: "바로", buddy: "약콩이", firefly: "부글", cart: "소 달구지",
    puppy: "아롱", kitty: "별부엉", ufo: "드론 잠자리", rocket: "뜨끈이",
    robot: "삐리", penguin: "눈뭉치", whale: "몽실", bunny: "핑루",
  };
  var SURPRISE = [
    "우와?! 공룡이 차에 타고 있어!",
    "깜짝이야! 목이 엄청 길어!",
    "헉, 공룡차다! 나도 태워 줘!",
    "우와아… 진짜 공룡이야?",
    "목이 움직였어! 봤어, 봤어?!",
    "대박! 별자국에서만 타는 차래!",
  ];
  var SURPRISE_BY_KIND = {
    dino: ["어?! 나랑 닮은 공룡이 차에 실려 있어!", "우와! 저 공룡, 나보다 목이 길어!"],
    buddy: ["헉! 공룡이다! 밀짚모자 꼭 잡아야지!"],
    kitty: ["고개를 갸웃하게 되는 공룡차네?!"],
    robot: ["삐리삐리! 공룡 차량 감지!"],
    penguin: ["우와! 눈뭉치보다 훨씬 커!"],
    bunny: ["깡충! 깜짝 놀라서 더 높이 뛰었어!"],
  };

  var state = {
    active: false,      /* 공룡차가 현재 차량인가 */
    riding: false,
    neckFound: false,
    sways: 0,           /* 목 흔든 횟수 */
    surprises: 0,       /* 놀람 말풍선 횟수 */
    lastSurprise: null,
  };
  window.__byeolDinoVehicle = state;

  /* ---------- 목 좌우 움직임 ---------- */
  var neck = null;
  var neckSearchAt = 0;
  var swayStart = 0;                 /* 0이면 대기 중 */
  var swayDur = 2400;
  var nextSwayAt = performance.now() + 2500 + Math.random() * 3500;

  function findNeck(now) {
    if (neck) {
      /* 차량 교체/월드 이동으로 씬에서 빠졌으면 다시 찾는다 */
      var p = neck, inScene = false;
      while (p) { if (p.isScene) { inScene = true; break; } p = p.parent; }
      if (inScene) return neck;
      neck = null;
      state.neckFound = false;
    }
    if (now < neckSearchAt) return null;
    neckSearchAt = now + 700;
    try {
      var scene = window.__surfScene && window.__surfScene().scene;
      if (!scene) return null;
      var found = null;
      scene.traverse(function (o) { if (!found && o.name === "dino-neck") found = o; });
      neck = found;
      state.neckFound = !!found;
    } catch (e) { neck = null; }
    return neck;
  }

  function tickNeck(now) {
    var n = findNeck(now);
    if (!n) return;
    if (reducedMotion) { n.rotation.y = 0; return; }
    if (!swayStart) {
      n.rotation.y *= 0.9;
      if (now >= nextSwayAt) {
        swayStart = now;
        swayDur = 2000 + Math.random() * 900;
        state.sways += 1;
      }
      return;
    }
    var t = (now - swayStart) / swayDur;
    if (t >= 1) {
      swayStart = 0;
      n.rotation.y = 0;
      nextSwayAt = now + 3500 + Math.random() * 5000; /* 가끔씩 */
      return;
    }
    var envelope = Math.sin(Math.PI * t);
    n.rotation.y = Math.sin(t * Math.PI * 2) * 0.36 * envelope; /* 좌 → 우 → 제자리 */
    n.rotation.z = Math.sin(t * Math.PI * 2 + 0.6) * 0.035 * envelope;
  }

  /* ---------- 친구 놀람 말풍선 ---------- */
  var bubble = null, bubbleName = null, bubbleText = null;
  var bubbleWho = null, bubbleUntil = 0;
  var armed = {};        /* who -> true면 가까워질 때 놀란다 */
  var cooldownUntil = {};/* who -> 다음 놀람 가능 시각 */
  var lastBubbleAt = 0;
  var wasRiding = false;
  var mountGraceUntil = 0;

  function ensureBubble() {
    if (bubble) return bubble;
    bubble = document.createElement("div");
    bubble.className = "buddy-talk";
    bubble.style.position = "fixed";
    bubble.style.zIndex = "60";
    bubble.style.transform = "translate(-50%, -115%)";
    bubble.style.display = "none";
    bubbleName = document.createElement("span");
    bubbleName.className = "buddy-talk-name";
    bubbleText = document.createElement("span");
    bubble.appendChild(bubbleName);
    bubble.appendChild(bubbleText);
    document.body.appendChild(bubble);
    return bubble;
  }

  function pickLine(who) {
    var own = SURPRISE_BY_KIND[who];
    var pool = own && Math.random() < 0.6 ? own : SURPRISE;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function showSurprise(friend, now) {
    ensureBubble();
    bubbleName.textContent = NAMES[friend.who] || "친구";
    bubbleText.textContent = pickLine(friend.who);
    bubble.style.display = "block";
    bubbleWho = friend.who;
    bubbleUntil = now + 3400;
    lastBubbleAt = now;
    cooldownUntil[friend.who] = now + 30000;
    armed[friend.who] = false;
    state.surprises += 1;
    state.lastSurprise = { who: friend.who, text: bubbleText.textContent };
    placeBubble(friend);
  }

  function placeBubble(friend) {
    if (!bubble || !friend || !friend.front) return;
    bubble.style.left = (friend.sx * 100) + "vw";
    bubble.style.top = (friend.sy * 100) + "vh";
  }

  function tickFriends(now) {
    var buddy = null;
    try { buddy = window.__surfBuddy && window.__surfBuddy(); } catch (e) {}
    if (!buddy || !buddy.list) return;
    var at = buddy.at || [0, 0];

    /* 말풍선 위치 따라가기 / 시간 지나면 닫기 */
    if (bubbleWho) {
      if (now >= bubbleUntil) {
        if (bubble) bubble.style.display = "none";
        bubbleWho = null;
      } else {
        for (var i = 0; i < buddy.list.length; i++) {
          if (buddy.list[i].who === bubbleWho) { placeBubble(buddy.list[i]); break; }
        }
      }
    }
    if (!state.riding) {
      /* 안 타고 있을 때는 다시 무장해 둔다 */
      buddy.list.forEach(function (f) { armed[f.who] = true; });
      return;
    }
    var nearest = null, nearestDist = Infinity;
    buddy.list.forEach(function (f) {
      if (!f.visible) return;
      var d = Math.hypot(f.x - at[0], f.z - at[1]);
      if (d > 11) armed[f.who] = true;               /* 멀어졌다가 다가오면 놀람 */
      if (d < nearestDist) { nearestDist = d; nearest = f; }
    });
    if (!nearest || bubbleWho || now - lastBubbleAt < 6000) return;
    var who = nearest.who;
    var closeEnough = nearestDist < 7;
    var justMounted = now < mountGraceUntil && nearestDist < 9;
    if (closeEnough && (armed[who] || justMounted) && now >= (cooldownUntil[who] || 0)) {
      showSurprise(nearest, now);
    }
  }

  /* ---------- 메인 루프 ---------- */
  var lastPoll = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - lastPoll < 120) {
      if (state.active) tickNeck(now);
      return;
    }
    lastPoll = now;
    var info = null, ship = null;
    try { info = window.__surfTruckInfo && window.__surfTruckInfo(); } catch (e) {}
    try { ship = window.__surfShip && window.__surfShip(); } catch (e) {}
    state.active = !!(info && info.id === "dino");
    state.riding = !!(state.active && ship && ship.riding);
    if (state.riding && !wasRiding) mountGraceUntil = now + 5000;
    wasRiding = state.riding;
    if (!state.active) {
      if (bubble) bubble.style.display = "none";
      bubbleWho = null;
      return;
    }
    tickNeck(now);
    tickFriends(now);
  }
  requestAnimationFrame(frame);
})();
