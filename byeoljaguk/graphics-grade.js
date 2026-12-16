/* 별자국 그래픽 그레이드 (2026-12-17)
   갤러리에는 Vite 빌드 번들만 있어 렌더러 내부를 직접 고칠 수 없다.
   대신 번들이 뜨기 전에 (1) WebGL 컨텍스트에 안티앨리어싱·고성능
   힌트를 주고, (2) 3D 캔버스에만 색 그레이드를 걸고, (3) UI 아래에
   비네트·스플릿토닝 오버레이를 깐다. 해상도는 낮추지 않는다.
   끄려면 ?grade=off */
(function () {
  "use strict";
  try {
    if (new URLSearchParams(location.search).get("grade") === "off") return;
  } catch (e) {}

  /* 1) context hints: AA hole on mid/low tiers, high-performance GPU */
  try {
    var proto = HTMLCanvasElement.prototype;
    var orig = proto.getContext;
    if (!proto.__byeolGradePatched) {
      proto.__byeolGradePatched = true;
      proto.getContext = function (type, attrs) {
        if (type === "webgl2" || type === "webgl" || type === "experimental-webgl") {
          attrs = Object.assign({}, attrs || {});
          if (attrs.antialias === undefined) attrs.antialias = true;
          if (attrs.powerPreference === undefined) attrs.powerPreference = "high-performance";
        }
        return orig.call(this, type, attrs);
      };
    }
  } catch (e) {}

  /* 2) canvas colour grade + 3) vignette / split-tone overlay.
     The filter sits on the canvas only, so DOM UI text stays crisp. */
  function apply() {
    try {
      var style = document.createElement("style");
      style.id = "byeol-grade-style";
      style.textContent =
        "#root canvas{filter:saturate(1.14) contrast(1.06) brightness(1.02);}" +
        "#byeol-grade{position:fixed;inset:0;z-index:2;pointer-events:none;" +
        "background:radial-gradient(ellipse at 50% 42%,transparent 55%,rgba(4,8,20,.34) 100%)," +
        "linear-gradient(180deg,rgba(255,176,102,.07),transparent 34%,transparent 68%,rgba(38,64,140,.10));" +
        "mix-blend-mode:soft-light;}";
      document.head.appendChild(style);
      var ov = document.createElement("div");
      ov.id = "byeol-grade";
      ov.setAttribute("aria-hidden", "true");
      document.body.appendChild(ov);
      window.__byeolGrade = true;
    } catch (e) {}
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
