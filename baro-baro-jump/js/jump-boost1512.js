/* 지금 바로 점프 — 4종 업그레이드 UI (2026-12-15)
   · 도전장 공유 카드(Canvas 미리보기/저장/공유/링크 복사)
   · 일일 미션 패널
   · 결과 화면 코인 2배 보상형 광고 슬롯
   · 옷장 오늘의 스킨 특가
   게임 본체(index.html · en.html)는 window.JUP1512 로 데이터·동작을 내준다. 이 파일은 화면만 맡는다. */
(function () {
  "use strict";
  var EN = (function () { try { return (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0; } catch (e) { return false; } })();
  var T = EN ? {
    card: "📣 Challenge Card", cardTitle: "CHALLENGE", cardSub: "Beat my record!",
    title: "Jump Right Now", bestPrefix: "best ",
    best: "BEST SCORE", stage: "STAGE REACHED", cleared: "CLEARED", stars: "STARS",
    skin: "OUTFIT", save: "⬇️ Save image", share: "📤 Share", copy: "🔗 Copy challenge link",
    close: "Close", preview: "Challenge card preview", saved: "Saved the image.",
    copied: "Challenge link copied — send it to a friend!", copyFail: "Couldn’t copy the link.",
    shared: "Shared!", shareFail: "Couldn’t share.", noImage: "Image export isn’t available here.",
    challengeLine: "Jump Right Now — beat my record!", points: "pts",
    missions: "🎯 Daily Missions", missionTitle: "Today’s missions", missionSub: "Missions reset at midnight. Rewards go to your coin wallet.",
    claim: "Claim", claimed: "Claimed", progress: "In progress", reward: "🪙", allDone: "All missions done! +120 🪙 and a lucky box",
    missionDone: "All clear", noMission: "No missions today.",
    coin2x: "🎬 Watch ad · 2× coins", coin2xDone: "2× coins claimed", coin2xWait: "Loading ad…",
    coin2xOk: "🪙 Coins doubled!", coin2xNoad: "Ads aren’t available right now.", coin2xSkip: "Watch the ad to the end to double your coins.",
    coin2xNone: "No coins to double.", dealTitle: "🔥 Today’s deal", dealBuy: "Buy", dealHave: "Owned",
    dealShort: "Not enough coins.", dealOk: "Deal purchase complete!", bought: "Purchased!"
  } : ((window.JPL10N && window.JPL10N.boost) || {
    card: "📣 도전장 카드", cardTitle: "도 전 장", cardSub: "이 기록을 넘어봐!",
    title: "지금 바로 점프", bestPrefix: "최고 ",
    best: "최고 기록", stage: "달성 스테이지", cleared: "클리어", stars: "별",
    skin: "장착 스킨", save: "⬇️ 이미지 저장", share: "📤 공유하기", copy: "🔗 도전장 링크 복사",
    close: "닫기", preview: "도전장 카드 미리보기", saved: "이미지를 저장했어요.",
    copied: "도전장 링크를 복사했어요 — 친구에게 보내 보세요", copyFail: "링크를 복사하지 못했어요",
    shared: "공유했어요!", shareFail: "공유하지 못했어요", noImage: "이 환경에서는 이미지 내보내기를 쓸 수 없어요",
    challengeLine: "지금 바로 점프 — 내 기록을 넘어봐!", points: "점",
    missions: "🎯 오늘의 미션", missionTitle: "오늘의 미션", missionSub: "매일 자정에 새로 바뀌어요. 보상은 코인 지갑으로 들어갑니다.",
    claim: "받기", claimed: "완료", progress: "진행 중", reward: "🪙", allDone: "미션 올클리어! +120 🪙 와 행운 상자 1개",
    missionDone: "모두 완료", noMission: "오늘은 미션이 없어요.",
    coin2x: "🎬 광고 보고 코인 2배", coin2xDone: "코인 2배 받음", coin2xWait: "광고 준비 중…",
    coin2xOk: "🪙 코인 2배!", coin2xNoad: "지금은 광고를 불러올 수 없어요.", coin2xSkip: "광고를 끝까지 봐야 코인을 두 배로 받을 수 있어요",
    coin2xNone: "두 배로 받을 코인이 없어요.", dealTitle: "🔥 오늘의 특가", dealBuy: "구매", dealHave: "보유 중",
    dealShort: "코인이 부족해요", dealOk: "특가 구매 완료!", bought: "구매 완료"
  });
  var KEY_CARD = "ba_challenge_card", busy = false, lastSig = "", tEl = null, tTimer = 0;

  function api() { try { return window.JUP1512 || null; } catch (e) { return null; } }
  function fmt(n) { try { return Number(n || 0).toLocaleString(); } catch (e) { return String(n || 0); } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function toast(msg) {
    try {
      if (!tEl) {
        tEl = document.createElement("div"); tEl.id = "jb1512Toast";
        document.body.appendChild(tEl);
      }
      tEl.textContent = msg; tEl.classList.add("on");
      clearTimeout(tTimer); tTimer = setTimeout(function () { tEl.classList.remove("on"); }, 2100);
    } catch (e) {}
  }
  function style() {
    if (document.getElementById("jb1512css")) return;
    var st = document.createElement("style"); st.id = "jb1512css";
    st.textContent = [
      "#jb1512Toast{position:fixed;left:50%;top:calc(96px + var(--sat,env(safe-area-inset-top,0px)));transform:translate(-50%,-8px);z-index:2147482500;max-width:min(90vw,420px);padding:11px 16px;border-radius:14px;background:rgba(14,10,30,.94);border:1px solid rgba(255,214,140,.45);color:#fff6e6;font:800 13.5px/1.45 'Pretendard',system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 12px 34px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;white-space:pre-line;word-break:keep-all;}",
      "#jb1512Toast.on{opacity:1;transform:translate(-50%,0);}",
      ".jb1512-ov{position:absolute;inset:0;z-index:14000;display:none;align-items:center;justify-content:center;background:rgba(6,4,14,.74);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:calc(16px + var(--sat,env(safe-area-inset-top,0px))) 12px calc(16px + var(--sab,env(safe-area-inset-bottom,0px)));}",
      ".jb1512-ov.show{display:flex;}",
      ".jb1512-pn{position:relative;width:min(100%,420px);max-height:100%;overflow-y:auto;border-radius:22px;padding:16px 14px 14px;background:linear-gradient(180deg,#241b46,#120e24 70%,#0d0a1a);border:1px solid rgba(255,214,140,.28);box-shadow:0 22px 60px rgba(0,0,0,.62);color:#f6efdf;font-family:'Pretendard',system-ui,-apple-system,sans-serif;}",
      ".jb1512-pn h3{margin:0 0 4px;font-size:19px;font-weight:900;letter-spacing:.01em;}",
      ".jb1512-pn .sub{margin:0 0 12px;font-size:12.5px;font-weight:600;line-height:1.5;opacity:.78;}",
      ".jb1512-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:900 15px/1 system-ui;cursor:pointer;}",
      ".jb1512-card{display:block;width:100%;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.45);margin-bottom:12px;background:#1a1430;}",
      ".jb1512-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;}",
      ".jb1512-btns button{width:100%;min-height:46px;border-radius:14px;border:1px solid rgba(255,220,150,.4);background:linear-gradient(180deg,rgba(90,68,160,.86),rgba(40,28,80,.9));color:#fff7e8;font:800 13.5px/1.2 'Pretendard',system-ui,sans-serif;cursor:pointer;padding:8px 6px;touch-action:manipulation;}",
      ".jb1512-btns button.pri{background:linear-gradient(180deg,#ffd25a,#c8901c);border-color:rgba(255,240,190,.7);color:#2a1d05;}",
      ".jb1512-btns button.wide{grid-column:1 / -1;}",
      ".jb1512-btns button:disabled{opacity:.55;}",
      ".jb1512-mi{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.09);margin-bottom:8px;}",
      ".jb1512-mi .ic{font-size:22px;width:30px;text-align:center;flex:none;}",
      ".jb1512-mi .bd{flex:1;min-width:0;}",
      ".jb1512-mi .nm{font-size:13.5px;font-weight:800;margin-bottom:5px;display:flex;justify-content:space-between;gap:6px;}",
      ".jb1512-mi .nm span{font-weight:700;font-size:12px;opacity:.72;}",
      ".jb1512-bar{height:8px;border-radius:5px;background:rgba(255,255,255,.13);overflow:hidden;}",
      ".jb1512-bar i{display:block;height:100%;width:0;border-radius:5px;background:linear-gradient(90deg,#7bd36b,#ffd25a);transition:width .35s;}",
      ".jb1512-mi button{flex:none;min-width:66px;min-height:38px;border-radius:12px;border:1px solid rgba(255,220,150,.45);background:rgba(255,210,90,.16);color:#ffe9a8;font:800 12px/1 'Pretendard',system-ui;cursor:pointer;}",
      ".jb1512-mi button.on{background:linear-gradient(180deg,#ffd25a,#c8901c);color:#2a1d05;border-color:#ffeec0;}",
      ".jb1512-mi button:disabled{opacity:.5;color:#cfc6b6;background:rgba(255,255,255,.06);}",
      ".jb1512-all{margin:10px 0 0;padding:10px 12px;border-radius:12px;font-size:12.5px;font-weight:800;background:rgba(255,210,90,.12);border:1px dashed rgba(255,210,90,.4);color:#ffe7a8;}",
      ".jb1512-deal{margin:0 0 12px;padding:11px 12px;border-radius:16px;background:linear-gradient(120deg,rgba(255,120,60,.24),rgba(255,210,90,.14));border:1px solid rgba(255,170,90,.45);color:#fff3df;}",
      ".jb1512-deal .ttl{font-size:12.5px;font-weight:900;letter-spacing:.02em;color:#ffd08a;margin-bottom:4px;}",
      ".jb1512-deal .row{display:flex;align-items:center;gap:8px;}",
      ".jb1512-deal .nm{flex:1;font-size:14px;font-weight:900;}",
      ".jb1512-deal .pr{font-size:14px;font-weight:900;color:#ffe9a8;}",
      ".jb1512-deal .was{font-size:11.5px;font-weight:700;opacity:.62;text-decoration:line-through;margin-left:4px;}",
      ".jb1512-deal button{min-width:62px;min-height:36px;border-radius:12px;border:1px solid rgba(255,240,190,.7);background:linear-gradient(180deg,#ffd25a,#c8901c);color:#2a1d05;font:900 12.5px/1 'Pretendard',system-ui;cursor:pointer;}",
      ".jb1512-deal button:disabled{filter:grayscale(.5) brightness(.85);opacity:.72;cursor:default;}",
      "#baJump.buf1512{box-shadow:0 0 20px rgba(255,224,120,.95),0 8px 22px rgba(0,0,0,.45) !important;border-color:rgba(255,235,160,.95) !important;}",
      "#swipe1512{position:absolute;left:0;width:56%;bottom:calc(96px + var(--sab,env(safe-area-inset-bottom,0px)));height:190px;pointer-events:auto;touch-action:none;z-index:6;background:transparent;}",
      "#swipe1512::after{content:\"\";position:absolute;left:8px;right:8px;bottom:6px;height:3px;border-radius:2px;background:rgba(255,255,255,.18);}"
    ].join("\n");
    document.head.appendChild(st);
  }

  /* ---------- 도전장 카드 ---------- */
  function linkFor(info) {
    var base;
    try { base = (window.Toss && window.Toss.inToss) ? "intoss://jump-right-now" : (location.origin + location.pathname); } catch (e) { base = "intoss://jump-right-now"; }
    var code = (info.score | 0) + "-" + (info.cleared | 0) + "-" + ((info.skin && info.skin.id) || "baro");
    return base + (base.indexOf("?") >= 0 ? "&" : "?") + "c=" + encodeURIComponent(code);
  }
  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  var SEASON_BG = {
    spring: ["#3a1030", "#ff8fb8", "#ffe6f0"], summer: ["#2a0f22", "#ff8a3a", "#ffd7a0"],
    autumn: ["#26100a", "#c95a20", "#ffcf8a"], winter: ["#0d1730", "#7fb2e8", "#eef7ff"]
  };
  function drawCard(info, preload) {
    var W = 900, H = 1200, c = document.createElement("canvas");
    c.width = W; c.height = H;
    var g = c.getContext("2d");
    if (!g) return c;
    var sc = SEASON_BG[info.season] || SEASON_BG.summer;
    var night = info.tod === "night";
    var gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, night ? "#050818" : sc[0]);
    gr.addColorStop(.46, night ? "#151a3a" : sc[1]);
    gr.addColorStop(.78, night ? "#0b0e24" : sc[2]);
    gr.addColorStop(1, "#0a0714");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* 별 */
    for (var i = 0; i < 150; i++) {
      var x = Math.random() * W, y = Math.random() * H * .72, a = .12 + Math.random() * .5;
      g.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
      var s = Math.random() < .08 ? 3 : 2;
      g.fillRect(x, y, s, s);
    }
    /* 해/달 */
    var orb = g.createRadialGradient(W * .82, H * .16, 4, W * .82, H * .16, 190);
    orb.addColorStop(0, night ? "rgba(210,225,255,.95)" : "rgba(255,244,200,.95)");
    orb.addColorStop(.35, night ? "rgba(120,150,255,.25)" : "rgba(255,190,110,.28)");
    orb.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = orb; g.fillRect(0, 0, W, H * .5);
    /* 외곽선 */
    g.strokeStyle = "rgba(255,225,160,.45)"; g.lineWidth = 6;
    roundRect(g, 26, 26, W - 52, H - 52, 44); g.stroke();
    /* 헤더 */
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = "rgba(255,247,232,.88)";
    g.font = "700 30px 'Pretendard',system-ui,sans-serif";
    g.fillText(EN ? "Jump Right Now" : T.title, 64, 110);
    g.font = "700 24px 'Pretendard',system-ui,sans-serif";
    g.fillStyle = "rgba(255,235,190,.75)";
    g.textAlign = "right";
    g.fillText(info.theme || "", W - 64, 108);
    /* 제목 */
    g.textAlign = "left";
    g.fillStyle = "#fff8ea";
    g.font = "900 96px 'Pretendard',system-ui,sans-serif";
    g.fillText(T.cardTitle, 60, 236);
    g.fillStyle = "rgba(255,240,200,.8)";
    g.font = "800 30px 'Pretendard',system-ui,sans-serif";
    g.fillText(T.cardSub, 64, 286);
    /* 최고 기록 */
    g.fillStyle = "rgba(255,235,190,.72)";
    g.font = "800 30px 'Pretendard',system-ui,sans-serif";
    g.fillText(T.best, 64, 372);
    var num = fmt(info.score);
    g.fillStyle = "#ffe9a8";
    g.font = "900 " + (num.length > 7 ? 92 : 120) + "px 'Pretendard',system-ui,sans-serif";
    g.fillText(num, 60, 486);
    var nw = g.measureText(num).width;
    g.fillStyle = "rgba(255,235,190,.8)";
    g.font = "800 34px 'Pretendard',system-ui,sans-serif";
    g.fillText(T.points, 60 + nw + 14, 484);
    /* 구분선 */
    g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(64, 540); g.lineTo(W - 64, 540); g.stroke();
    /* 스탯 3칸 */
    var cells = [
      { k: T.stage, v: (info.stage && info.stage.id) || "-", s: (info.stage && info.stage.name) || "" },
      { k: T.cleared, v: (info.cleared | 0) + "/" + (info.total | 0), s: (info.bestStage && info.bestStage.id) ? (T.bestPrefix + info.bestStage.id) : "" },
      { k: T.stars, v: "★ " + (info.stars | 0), s: (info.bestStage && info.bestStage.score) ? fmt(info.bestStage.score) : "" }
    ];
    var cw = (W - 128 - 24) / 3;
    for (var k = 0; k < 3; k++) {
      var cx = 64 + k * (cw + 12);
      g.fillStyle = "rgba(10,8,24,.42)";
      roundRect(g, cx, 566, cw, 168, 24); g.fill();
      g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 2; g.stroke();
      g.fillStyle = "rgba(255,235,190,.72)";
      g.font = "800 23px 'Pretendard',system-ui,sans-serif";
      g.fillText(cells[k].k, cx + 20, 612);
      g.fillStyle = "#fff8ea";
      g.font = "900 40px 'Pretendard',system-ui,sans-serif";
      g.fillText(cells[k].v, cx + 20, 668);
      if (cells[k].s) {
        g.fillStyle = "rgba(255,235,190,.66)";
        g.font = "700 21px 'Pretendard',system-ui,sans-serif";
        var ss = cells[k].s.length > 14 ? cells[k].s.slice(0, 14) + "…" : cells[k].s;
        g.fillText(ss, cx + 20, 704);
      }
    }
    /* 하단 스크림 */
    var scr = g.createLinearGradient(0, 780, 0, H);
    scr.addColorStop(0, "rgba(8,6,18,0)");
    scr.addColorStop(.55, "rgba(8,6,18,.72)");
    scr.addColorStop(1, "rgba(8,6,18,.94)");
    g.fillStyle = scr; g.fillRect(0, 780, W, H - 780);
    /* 아바타 */
    var ax = W / 2, ay = 858, ar = 112;
    g.save();
    g.beginPath(); g.arc(ax, ay, ar, 0, Math.PI * 2); g.closePath();
    g.fillStyle = "rgba(255,255,255,.1)"; g.fill();
    g.clip();
    if (preload && preload.complete && preload.naturalWidth) {
      try { g.drawImage(preload, ax - ar, ay - ar, ar * 2, ar * 2); } catch (e) {}
    } else if (info.skin && info.skin.thumb) {
      g.fillStyle = "rgba(255,255,255,.92)";
      g.font = "900 104px 'Pretendard',system-ui,sans-serif";
      g.textAlign = "center";
      g.fillText((info.skin && info.skin.ic) || "🌟", ax, ay + 38);
    } else {
      g.fillStyle = "rgba(255,255,255,.9)";
      g.font = "900 130px 'Pretendard',system-ui,sans-serif";
      g.textAlign = "center";
      g.fillText((info.skin && info.skin.ic) || "🌟", ax, ay + 46);
    }
    g.restore();
    g.beginPath(); g.arc(ax, ay, ar, 0, Math.PI * 2);
    g.strokeStyle = "rgba(255,225,160,.85)"; g.lineWidth = 6; g.stroke();
    g.textAlign = "center";
    g.fillStyle = "rgba(255,235,190,.78)";
    g.font = "800 23px 'Pretendard',system-ui,sans-serif";
    g.fillText(T.skin, ax, ay + ar + 42);
    g.fillStyle = "#fff8ea";
    g.font = "900 36px 'Pretendard',system-ui,sans-serif";
    g.fillText((info.skin && info.skin.name) || "-", ax, ay + ar + 86);
    /* 푸터 */
    g.textAlign = "left";
    g.fillStyle = "rgba(255,240,200,.94)";
    g.font = "800 29px 'Pretendard',system-ui,sans-serif";
    g.fillText(T.challengeLine, 64, H - 84);
    g.fillStyle = "rgba(255,255,255,.6)";
    g.font = "700 20px 'Pretendard',system-ui,sans-serif";
    var lk = linkFor(info).replace(/^https?:\/\//, "");
    g.fillText(lk.length > 62 ? lk.slice(0, 62) + "…" : lk, 64, H - 46);
    return c;
  }

  function modal(id) {
    var m = document.getElementById(id);
    if (!m) {
      m = el("div", "jb1512-ov"); m.id = id;
      m.innerHTML = '<div class="jb1512-pn"><button type="button" class="jb1512-x" data-close>✕</button><div data-body></div></div>';
      var host = document.getElementById("blockaction") || document.body;
      host.appendChild(m);
      m.addEventListener("pointerdown", function (e) { if (e.target === m) closeModal(m); });
      m.querySelector("[data-close]").addEventListener("click", function () { closeModal(m); });
    }
    return m;
  }
  function closeModal(m) { m.classList.remove("show"); }
  function openCard() {
    var A = api(); if (!A) { toast(T.noMission); return; }
    var info = A.info();
    var m = modal("jb1512Card");
    var body = m.querySelector("[data-body]");
    body.innerHTML = '<h3>' + T.card + "</h3><p class=\"sub\">" + T.preview + ' · <b>' + (info.theme || "") + "</b></p>";
    var cv = document.createElement("canvas");
    cv.width = 900; cv.height = 1200;
    cv.className = "jb1512-card";
    body.appendChild(cv);
    var paint = function (img) {
      var tmp = drawCard(info, img);
      try { cv.getContext("2d").drawImage(tmp, 0, 0); } catch (e) {}
    };
    paint(null);
    if (info.skin && info.skin.thumb) {
      var im = new Image();
      im.onload = function () { paint(im); };
      im.src = info.skin.thumb;
    }
    var btns = el("div", "jb1512-btns");
    var bSave = el("button", "pri", T.save), bShare = el("button", "", T.share), bCopy = el("button", "wide", T.copy);
    btns.appendChild(bSave); btns.appendChild(bShare); btns.appendChild(bCopy);
    body.appendChild(btns);
    var closeBtn = el("div", "jb1512-btns"); closeBtn.style.marginTop = "8px";
    var bClose = el("button", "wide", T.close); closeBtn.appendChild(bClose); body.appendChild(closeBtn);
    bClose.onclick = function () { closeModal(m); };
    function toBlob(cb) {
      try {
        if (cv.toBlob) cv.toBlob(function (b) { cb(b); }, "image/png");
        else cb(null);
      } catch (e) { cb(null); }
    }
    bSave.onclick = function () {
      toBlob(function (b) {
        if (!b) { toast(T.noImage); return; }
        try {
          var url = URL.createObjectURL(b);
          var a = document.createElement("a");
          a.href = url; a.download = "jump-challenge-" + (info.score | 0) + ".png";
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
          toast(T.saved);
        } catch (e) { toast(T.noImage); }
      });
    };
    bShare.onclick = function () {
      var txt = T.challengeLine + "\n" + T.best + " " + fmt(info.score) + T.points + " · " + T.stage + " " + ((info.stage && info.stage.id) || "-") + " · ★" + (info.stars | 0) + "\n" + linkFor(info);
      toBlob(function (b) {
        var file = null;
        try { if (b && window.File) file = new File([b], "jump-challenge.png", { type: "image/png" }); } catch (e) { file = null; }
        try {
          if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
            navigator.share({ files: [file], text: txt, title: "Jump Right Now" }).then(function () { toast(T.shared); }).catch(function () { copyLink(); });
            return;
          }
        } catch (e) {}
        var Toss = window.Toss;
        if (Toss && typeof Toss.share === "function") {
          try {
            Promise.resolve(Toss.share(txt, linkFor(info))).then(function () { toast(T.shared); }).catch(function () { copyLink(); });
            return;
          } catch (e) {}
        }
        if (navigator.share) {
          navigator.share({ text: txt }).then(function () { toast(T.shared); }).catch(function () { copyLink(); });
          return;
        }
        copyLink();
      });
    };
    function copyLink() {
      var link = linkFor(info);
      var done = function (ok) { toast(ok ? T.copied : T.copyFail); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(function () { done(true); }).catch(function () { done(legacyCopy(link)); });
          return;
        }
      } catch (e) {}
      done(legacyCopy(link));
    }
    function legacyCopy(text) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy");
        ta.remove(); return ok;
      } catch (e) { return false; }
    }
    bCopy.onclick = copyLink;
    m.classList.add("show");
    try { if (window.GC7 && GC7.stats) { var st = GC7.stats(); } } catch (e) {}
  }

  /* ---------- 일일 미션 ---------- */
  function openMissions() {
    var A = api(); if (!A) return;
    var m = modal("jb1512Mis");
    var body = m.querySelector("[data-body]");
    function render() {
      var s = A.mission.state(), coins = A.wallet();
      body.innerHTML = '<h3>' + T.missionTitle + '</h3><p class="sub">' + T.missionSub + ' · 🪙 ' + fmt(coins) + "</p>";
      if (!s.list.length) { body.appendChild(el("p", "jb1512-all", T.noMission)); }
      s.list.forEach(function (mi) {
        var row = el("div", "jb1512-mi");
        var pct = Math.round(100 * mi.cur / Math.max(1, mi.goal));
        row.innerHTML = '<div class="ic">' + mi.ic + '</div><div class="bd"><div class="nm"><b>' + mi.name + '</b><span>' + mi.cur + "/" + mi.goal + " · " + T.reward + mi.rw + '</span></div><div class="jb1512-bar"><i style="width:' + pct + '%"></i></div></div>';
        var b = el("button", mi.claimed ? "" : (mi.done ? "on" : ""), mi.claimed ? T.claimed : (mi.done ? T.claim : mi.cur + "/" + mi.goal));
        b.disabled = mi.claimed || !mi.done;
        b.onclick = function () {
          var r = A.mission.claim(mi.id);
          if (r.ok) { toast(T.reward + r.rw + (r.box ? " + 🎁" : "")); render(); if (r.all) toast(T.allDone); }
          else if (r.why === "progress") toast(T.progress);
        };
        row.appendChild(b);
        body.appendChild(row);
      });
      if (s.allClaimed) body.appendChild(el("p", "jb1512-all", "✅ " + T.missionDone));
      else if (s.allDone) body.appendChild(el("p", "jb1512-all", T.allDone));
      var btns = el("div", "jb1512-btns"); btns.style.marginTop = "10px";
      var bc = el("button", "wide", T.close);
      bc.onclick = function () { closeModal(m); };
      btns.appendChild(bc); body.appendChild(btns);
    }
    render();
    m.classList.add("show");
  }

  /* ---------- 코인 2배 광고 ---------- */
  function coin2x(btn) {
    var A = api(); if (!A) return;
    if (busy) return;
    if (!A.can2x()) { toast(T.coin2xNone); return; }
    busy = true;
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = T.coin2xWait;
    A.coin2x().then(function (r) {
      busy = false;
      if (btn.isConnected) { btn.disabled = false; btn.textContent = label; }
      if (r.ok) { toast(T.coin2xOk + " +" + fmt(r.add) + " 🪙"); btn.textContent = T.coin2xDone; btn.disabled = true; btn.classList.add("pri"); }
      else if (r.why === "noad") toast(T.coin2xNoad);
      else if (r.why === "skip") toast(T.coin2xSkip);
      else if (r.why === "none") toast(T.coin2xNone);
      else toast(T.coin2xNoad);
    }).catch(function () { busy = false; if (btn.isConnected) { btn.disabled = false; btn.textContent = label; } toast(T.coin2xNoad); });
  }

  /* ---------- 옷장 특가 ---------- */
  function decorateWardrobe() {
    var w = document.getElementById("baWard66");
    if (!w || !w.classList.contains("show")) return;
    var A = api(); if (!A) return;
    var deal = A.deal();
    var pn = w.querySelector(".pn");
    if (!pn) return;
    var host = pn.querySelector(".jb1512-deal");
    if (!deal) { if (host) host.remove(); return; }
    if (!host) {
      host = el("div", "jb1512-deal");
      host.innerHTML = '<div class="ttl"></div><div class="row"><div class="nm"></div><div class="pr"></div><button type="button"></button></div>';
      var sec = pn.querySelector(".sec66");
      if (sec && sec.parentNode === pn) pn.insertBefore(host, sec); else pn.appendChild(host);
      host.querySelector("button").addEventListener("click", function (ev) {
        ev.stopPropagation();
        var d = A.deal(); if (!d) return;
        var r = A.buySkin(d.id, d.price);
        if (r.ok) { toast(T.dealOk); A.reopenWardrobe(); }
        else if (r.why === "coin") toast(T.dealShort + " (🪙 " + fmt(r.w) + " < " + fmt(r.cost) + ")");
      });
    }
    /* 글자만 갱신한다 — 버튼을 다시 만들면 그 사이 탭이 무시된다 */
    var ttl = host.querySelector(".ttl"), nm = host.querySelector(".nm"), pr = host.querySelector(".pr"), b = host.querySelector("button");
    var ttlTxt = T.dealTitle + " · -" + deal.off + "%";
    if (ttl.textContent !== ttlTxt) ttl.textContent = ttlTxt;
    var nmTxt = deal.ic + " " + deal.name;
    if (nm.textContent !== nmTxt) nm.textContent = nmTxt;
    var prHtml = "🪙 " + fmt(deal.price) + '<span class="was">' + fmt(deal.was) + "</span>";
    if (pr.innerHTML !== prHtml) pr.innerHTML = prHtml;
    var bTxt = deal.can ? T.dealBuy : deal.price + " 🪙";
    if (b.textContent !== bTxt) b.textContent = bTxt;
    if (b.disabled === deal.can) b.disabled = !deal.can;
    /* 카드 가격도 특가로 보이게 + 카드 탭도 특가 결제로 */
    var card = pn.querySelector('.sk[data-id="' + deal.id + '"]');
    if (card && card.dataset.have === "0") {
      var sm = card.querySelector("small");
      if (sm && sm.textContent.indexOf("🔥") < 0) sm.textContent = "🔥 🪙 " + fmt(deal.price) + " / " + fmt(deal.was);
      if (!card.__jbdeal) {
        card.__jbdeal = 1;
        card.onclick = function (ev) {
          ev.stopPropagation();
          var d = A.deal(); if (!d || d.id !== deal.id) return;
          var r = A.buySkin(d.id, d.price);
          if (r.ok) { toast(T.dealOk); A.reopenWardrobe(); }
          else if (r.why === "coin") toast(T.dealShort);
        };
      }
    }
  }

  /* ---------- 결과/일시정지/맵 버튼 ---------- */
  function mkBtn(txt, cls, fn, key) {
    var b = el("button", cls || "", txt);
    b.dataset.jb = key || "1";
    b.addEventListener("click", function (ev) { ev.stopPropagation(); fn(b); });
    return b;
  }
  function syncOver() {
    var ov = document.getElementById("baOver");
    if (!ov || !ov.classList.contains("show")) return;
    var btns = ov.querySelector(".ba-btns"); if (!btns) return;
    var kind = ov.dataset.kind || "";
    var A = api(); if (!A) return;
    if (kind === "clear") {
      var firstTwo = btns.children[1] || null;
      if (!btns.querySelector('[data-jb="2x"]')) {
        var b2 = mkBtn(T.coin2x, "pri", coin2x, "2x");
        if (!A.can2x()) { b2.disabled = true; b2.textContent = T.coin2xNone; }
        if (firstTwo && firstTwo.nextSibling) btns.insertBefore(b2, firstTwo.nextSibling); else btns.appendChild(b2);
      }
      if (!btns.querySelector('[data-jb="card"]')) {
        var bc = mkBtn(T.card, "", openCard, "card");
        var anchor2 = btns.querySelector('[data-jb="2x"]');
        if (anchor2 && anchor2.nextSibling) btns.insertBefore(bc, anchor2.nextSibling); else btns.appendChild(bc);
      }
    } else if (kind === "pause") {
      if (!btns.querySelector('[data-jb="mis"]')) {
        var bm = mkBtn(T.missions, "", openMissions, "mis");
        var a1 = btns.children[1] || null;
        if (a1 && a1.nextSibling) btns.insertBefore(bm, a1.nextSibling); else btns.appendChild(bm);
      }
      if (!btns.querySelector('[data-jb="card"]')) {
        var bc2 = mkBtn(T.card, "", openCard, "card");
        var a2 = btns.querySelector('[data-jb="mis"]');
        if (a2 && a2.nextSibling) btns.insertBefore(bc2, a2.nextSibling); else btns.appendChild(bc2);
      }
    } else if (kind === "over") {
      if (!btns.querySelector('[data-jb="card"]')) {
        var bc3 = mkBtn(T.card, "", openCard, "card"); btns.appendChild(bc3);
      }
    }
  }
  function syncPanels() {
    var sel = document.getElementById("baSelect");
    if (sel && sel.classList.contains("show")) {
      var b = sel.querySelector(".ba-btns");
      if (b && !b.querySelector('[data-jb="card"]')) b.appendChild(mkBtn(T.card, "", openCard, "card"));
    }
    var map = document.getElementById("baMap");
    if (map && map.classList.contains("show")) {
      var mb = map.querySelector(".ba-btns");
      if (mb && !mb.querySelector('[data-jb="mis"]')) {
        mb.appendChild(mkBtn(T.missions, "", openMissions, "mis"));
        if (!mb.querySelector('[data-jb="card"]')) mb.appendChild(mkBtn(T.card, "", openCard, "card"));
      }
    }
  }
  function sync() {
    try { syncOver(); } catch (e) {}
    try { syncPanels(); } catch (e) {}
    try { decorateWardrobe(); } catch (e) {}
  }

  /* ---------- 모바일 스와이프 패드 (좌우 스와이프 · 위로 스와이프 점프) ---------- */
  function installSwipe() {
    var host = document.getElementById("blockaction");
    if (!host || document.getElementById("swipe1512")) return;
    if (!(function () { try { return matchMedia("(pointer:coarse)").matches || (navigator.maxTouchPoints | 0) > 0; } catch (e) { return false; } })()) return;
    var zone = el("div"); zone.id = "swipe1512";
    host.appendChild(zone);
    var st = { id: null, x0: 0, y0: 0, dir: 0, jumped: 0, moved: 0 };
    var SWIPE_T = 22;
    function setDir(d) {
      if (st.dir === d) return;
      if (st.dir === -1) { try { window.JUP1512 && null; } catch (e) {} }
      st.dir = d;
      try {
        var ev = new CustomEvent("jb1512dir", { detail: d });
        window.dispatchEvent(ev);
      } catch (e) {}
    }
    zone.addEventListener("pointerdown", function (e) {
      if (st.id !== null) return;
      st.id = e.pointerId; st.x0 = e.clientX; st.y0 = e.clientY; st.dir = 0; st.jumped = 0; st.moved = 0;
      try { zone.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault(); e.stopPropagation();
    }, { passive: false });
    zone.addEventListener("pointermove", function (e) {
      if (e.pointerId !== st.id) return;
      e.preventDefault(); e.stopPropagation();
      var dx = e.clientX - st.x0, dy = e.clientY - st.y0;
      st.moved = Math.max(st.moved, Math.abs(dx));
      if (!st.jumped && dy < -SWIPE_T && Math.abs(dy) > Math.abs(dx)) {
        st.jumped = 1;
        try { window.dispatchEvent(new CustomEvent("jb1512jump")); } catch (er) {}
        return;
      }
      if (Math.abs(dx) > 12) setDir(dx > 0 ? 1 : -1);
    }, { passive: false });
    function end(e) {
      if (e.pointerId !== st.id) return;
      st.id = null; st.dir = 0;
      try { window.dispatchEvent(new CustomEvent("jb1512dir", { detail: 0 })); } catch (er) {}
    }
    zone.addEventListener("pointerup", end);
    zone.addEventListener("pointercancel", end);
    zone.addEventListener("lostpointercapture", end);
  }

  function boot() {
    style();
    installSwipe();
    sync();
    setInterval(sync, 450);
    try {
      window.addEventListener("jb1512dir", function (e) {
        var d = e.detail | 0;
        try {
          if (!window.__JB1512DIR) return;
          window.__JB1512DIR(d);
        } catch (er) {}
      });
      window.addEventListener("jb1512jump", function () { try { window.__JB1512JUMP && window.__JB1512JUMP(); } catch (er) {} });
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.JUMP1521 = {
    openCard: openCard, openMissions: openMissions, coin2x: coin2x,
    sync: sync, syncPanels: syncPanels, toast: toast, card: function () { var A = api(); return A ? drawCard(A.info()) : null; },
    link: function () { var A = api(); return A ? linkFor(A.info()) : ""; },
    t: T
  };
})();
