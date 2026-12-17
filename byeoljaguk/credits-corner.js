/* 별자국 출처 표기: 구석 메뉴 하나로 (2026-12-17)
   행성 정보 팝업에 길게 붙던 모델·지도 출처 문단이 행성을 가려서,
   팝업에서는 그 문단들을 빼고 라이선스 표기가 필요한 출처만
   오른쪽 위 구석의 작은 "출처" 메뉴에 모아 둔다.
   CC0처럼 표기 의무가 없는 항목(공룡 등)은 넣지 않는다. */
(function () {
  "use strict";
  if (window.__byeolCreditsCorner) return;
  window.__byeolCreditsCorner = true;

  /* 팝업에서 뺄 출처 문단 판별: 행성 지도 / 차량 모델 출처로 시작하는 문단 */
  var CREDIT_MARKERS = ["Solar System Scope", "CT Mobolaji", "Gobkit", "T Rex Fossil"];
  function isCreditParagraph(el) {
    if (!el || el.nodeType !== 1 || el.tagName !== "P") return false;
    if (el.closest && el.closest("#byeol-credits")) return false;
    var text = el.textContent || "";
    for (var i = 0; i < CREDIT_MARKERS.length; i++) {
      if (text.indexOf(CREDIT_MARKERS[i]) !== -1) return true;
    }
    return false;
  }
  function stripCreditParagraphs(root) {
    if (!root || root.nodeType !== 1) return;
    if (isCreditParagraph(root)) { root.remove(); return; }
    if (!root.querySelectorAll) return;
    var ps = root.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      if (isCreditParagraph(ps[i])) ps[i].remove();
    }
  }

  function init() {
    stripCreditParagraphs(document.body);
    if (window.MutationObserver) {
      var mo = new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          var added = records[i].addedNodes;
          for (var j = 0; j < added.length; j++) stripCreditParagraphs(added[j]);
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    var style = document.createElement("style");
    style.textContent =
      "#byeol-credits{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:60;" +
      "font-family:inherit;text-align:right}" +
      "#byeol-credits button{border:1px solid rgba(255,255,255,.18);background:rgba(10,14,24,.55);" +
      "color:rgba(230,238,250,.85);font:inherit;font-size:11px;line-height:1;padding:6px 9px;" +
      "border-radius:999px;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}" +
      "#byeol-credits .bc-panel{display:none;margin-top:6px;max-width:min(260px,78vw);text-align:left;" +
      "background:rgba(10,14,24,.82);border:1px solid rgba(255,255,255,.14);border-radius:12px;" +
      "padding:10px 12px;color:rgba(230,238,250,.92);font-size:11px;line-height:1.6;" +
      "backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}" +
      "#byeol-credits.is-open .bc-panel{display:block}" +
      "#byeol-credits .bc-panel p{margin:0 0 6px}" +
      "#byeol-credits .bc-panel p:last-child{margin-bottom:0}";
    document.head.appendChild(style);

    var box = document.createElement("div");
    box.id = "byeol-credits";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "출처";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "출처 보기");
    var panel = document.createElement("div");
    panel.className = "bc-panel";
    panel.innerHTML =
      "<p>행성 지도: Solar System Scope (CC BY 4.0)</p>" +
      "<p>차량 모델: CT Mobolaji (CC BY 4.0, poly.pizza) · F458 vicent091036 (three.js 예제)</p>" +
      "<p>TR 모델: Michael (CC BY 4.0)</p>" +
      "<p>별과 은하는 실제 방향에 맞춰 코드로 그린 그림이고, 거리는 단계마다 줄였어요.</p>";
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = box.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (ev) {
      if (!box.contains(ev.target)) {
        box.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    box.appendChild(btn);
    box.appendChild(panel);
    document.body.appendChild(box);
  }

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
