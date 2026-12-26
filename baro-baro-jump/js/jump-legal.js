/* 지금 바로 점프 — 개인정보·약관·라이선스·광고 개인정보 설정 (ko/en 공통, v6.9.7)
 *
 * 월드맵 「⚙️ 설정」을 펼치면 아래 버튼이 붙는다 (index.html · en.html 의 mapPanel5 에서
 * window.JumpLegal.mapButtons(add) 한 줄로 부른다).
 *   · 🔒 개인정보처리방침   — 토스 안이면 토스용 방침, 그 밖(구글플레이 앱·웹)은 플레이용 방침
 *   · 📄 이용약관           — 토스 안에서만
 *   · 🛡️ 광고 개인정보 설정 — 안드로이드 래퍼가 UMP 개인정보 옵션을 내줄 때만 (ANDROID_HOOKS.md 6항)
 *   · 📜 오픈소스 라이선스  — three.js(MIT), Pretendard(SIL OFL 1.1)
 * 방침·약관은 게임 위에 겹친 창(iframe)으로 열어서 게임 화면과 기록을 그대로 둔다.
 * 래퍼가 window.AndroidAds.openUrl(url) 을 내주면 그쪽(외부 브라우저)을 먼저 쓴다.
 */
(function () {
  "use strict";
  if (window.JumpLegal) return;

  var EN = (function () { try { return (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0; } catch (e) { return false; } })();
  var BASE = "https://hwani27.github.io/hwani-gallery/";
  var URL_PLAY = BASE + "baro-baro-jump-privacy/" + ((EN || !/^ko/i.test(document.documentElement.lang || "ko")) ? "#en" : "");
  var URL_TOSS = BASE + "jump-privacy/toss.html";
  var URL_TERMS = BASE + "jump-terms/";

  var T = EN ? {
    privacy: "🔒 Privacy policy",
    terms: "📄 Terms of service",
    adPrivacy: "🛡️ Ad privacy settings",
    licenses: "📜 Open-source licenses",
    close: "Close",
    openOut: "Open in browser",
    offline: "If the page does not load, check your internet connection or open it in a browser.",
    licIntro: "Jump Right Now uses the following open-source software. Thank you to their authors.",
    adFail: "Ad privacy settings can't be opened right now."
  } : ((window.JPL10N && window.JPL10N.legal) || {
    privacy: "🔒 개인정보처리방침",
    terms: "📄 이용약관",
    adPrivacy: "🛡️ 광고 개인정보 설정",
    licenses: "📜 오픈소스 라이선스",
    close: "닫기",
    openOut: "브라우저에서 열기",
    offline: "화면이 안 보이면 인터넷 연결을 확인하거나 브라우저에서 열어 주세요.",
    licIntro: "지금 바로 점프는 아래 오픈소스를 사용해요. 만든 분들께 감사드려요.",
    adFail: "지금은 광고 개인정보 설정을 열 수 없어요."
  });

  var LICENSES = [
    { name: "three.js r128", by: "Copyright © 2010-2021 Three.js Authors", kind: "MIT License", url: "https://github.com/mrdoob/three.js", text: "The MIT License\n\nCopyright © 2010-2021 Three.js Authors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE.\n" },
    { name: "Pretendard", by: "Copyright (c) 2021, Kil Hyung-jin, with Reserved Font Name 'Pretendard'", kind: "SIL Open Font License 1.1", url: "https://github.com/orioncactus/pretendard", text: "Copyright (c) 2021, Kil Hyung-jin (https://github.com/orioncactus/pretendard),\nwith Reserved Font Name 'Pretendard'.\n\nCopyright 2014-2021 Adobe (http://www.adobe.com/),\nwith Reserved Font Name 'Source'.\nSource is a trademark of Adobe in the United States and/or other countries.\n\nCopyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter),\nwith Reserved Font Name 'Inter'.\n\nCopyright 2021 The M+ FONTS Project Authors (https://github.com/coz-m/MPLUS_FONTS),\nwith Reserved Font Name 'M PLUS 1'.\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttps://scripts.sil.org/OFL\n\n\n-----------------------------------------------------------\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n-----------------------------------------------------------\n\nPREAMBLE\nThe goals of the Open Font License (OFL) are to stimulate worldwide\ndevelopment of collaborative font projects, to support the font creation\nefforts of academic and linguistic communities, and to provide a free and\nopen framework in which fonts may be shared and improved in partnership\nwith others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and\nredistributed freely as long as they are not sold by themselves. The\nfonts, including any derivative works, can be bundled, embedded, \nredistributed and/or sold with any software provided that any reserved\nnames are not used by derivative works. The fonts and derivatives,\nhowever, cannot be released under any other type of license. The\nrequirement for fonts to remain under this license does not apply\nto any document created using the fonts or their derivatives.\n\nDEFINITIONS\n\"Font Software\" refers to the set of files released by the Copyright\nHolder(s) under this license and clearly marked as such. This may\ninclude source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the\ncopyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as\ndistributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting,\nor substituting -- in part or in whole -- any of the components of the\nOriginal Version, by changing formats or by porting the Font Software to a\nnew environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical\nwriter or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS\nPermission is hereby granted, free of charge, to any person obtaining\na copy of the Font Software, to use, study, copy, merge, embed, modify,\nredistribute, and sell modified and unmodified copies of the Font\nSoftware, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components,\nin Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled,\nredistributed and/or sold with any software, provided that each copy\ncontains the above copyright notice and this license. These can be\nincluded either as stand-alone text files, human-readable headers or\nin the appropriate machine-readable metadata fields within text or\nbinary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font\nName(s) unless explicit written permission is granted by the corresponding\nCopyright Holder. This restriction only applies to the primary font name as\npresented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\nSoftware shall not be used to promote, endorse or advertise any\nModified Version, except to acknowledge the contribution(s) of the\nCopyright Holder(s) and the Author(s) or with their explicit written\npermission.\n\n5) The Font Software, modified or unmodified, in part or in whole,\nmust be distributed entirely under this license, and must not be\ndistributed under any other license. The requirement for fonts to\nremain under this license does not apply to any document created\nusing the Font Software.\n\nTERMINATION\nThis license becomes null and void if any of the above conditions are\nnot met.\n\nDISCLAIMER\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\nOTHER DEALINGS IN THE FONT SOFTWARE.\n" }
  ];

  function inToss() { try { return !!(window.Toss && window.Toss.inToss === true); } catch (e) { return false; } }

  function nativeObj() {
    var names = ["AndroidAds", "PlayAdmobAds", "playAdmobAds", "AndroidAdMob", "AdMob", "Android"];
    for (var i = 0; i < names.length; i++) {
      try { var o = window[names[i]]; if (o && (typeof o === "object" || typeof o === "function")) return o; } catch (e) {}
    }
    return null;
  }

  /* UMP: 래퍼가 showPrivacyOptionsForm 을 내주고, (있다면) isPrivacyOptionsRequired() 가 true 일 때만 */
  function adPrivacyAvailable() {
    var o = nativeObj();
    if (!o || typeof o.showPrivacyOptionsForm !== "function") return false;
    try { if (typeof o.isPrivacyOptionsRequired === "function") return !!o.isPrivacyOptionsRequired(); } catch (e) { return false; }
    return true;
  }
  function openAdPrivacy() {
    var o = nativeObj();
    try { o.showPrivacyOptionsForm(); } catch (e) { toast(T.adFail); }
  }

  function toast(msg) {
    var el = document.createElement("div");
    el.style.cssText = "position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:2147482500;max-width:86vw;padding:10px 16px;border-radius:14px;background:rgba(14,10,28,.94);color:#fff8ea;font:700 14px/1.4 'Pretendard',system-ui,sans-serif;text-align:center;word-break:keep-all";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2200);
  }

  var CSS_DONE = false;
  function css() {
    if (CSS_DONE) return; CSS_DONE = true;
    var st = document.createElement("style");
    st.id = "jlegal-css";
    st.textContent =
      "#jlegal{position:fixed;inset:0;z-index:2147482000;background:rgba(8,6,16,.78);display:flex;align-items:center;justify-content:center;padding:max(12px,var(--sat,env(safe-area-inset-top,0px))) 12px max(12px,var(--sab,env(safe-area-inset-bottom,0px)))}" +
      "#jlegal .box{width:min(720px,100%);height:min(88vh,900px);display:flex;flex-direction:column;background:#17131f;border:1px solid rgba(255,226,170,.3);border-radius:18px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.6)}" +
      "#jlegal .bar{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.1);color:#fff8ea;font:800 15px 'Pretendard',system-ui,sans-serif}" +
      "#jlegal .bar b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      "#jlegal .bar a,#jlegal .bar button{flex:none;border:0;border-radius:10px;padding:8px 12px;font:800 13px 'Pretendard',system-ui,sans-serif;cursor:pointer;text-decoration:none}" +
      "#jlegal .bar a{background:rgba(255,255,255,.1);color:#fff8ea}" +
      "#jlegal .bar button{background:#ffd25a;color:#241a08}" +
      "#jlegal iframe{flex:1;width:100%;border:0;background:#fff}" +
      "#jlegal .note{padding:6px 12px;color:rgba(255,248,234,.6);font:600 12px/1.4 'Pretendard',system-ui,sans-serif;word-break:keep-all}" +
      "#jlegal .lic{flex:1;overflow:auto;padding:14px 16px;color:#fff8ea;font:600 14px/1.55 'Pretendard',system-ui,sans-serif;word-break:keep-all}" +
      "#jlegal .lic h3{margin:18px 0 4px;font-size:16px}" +
      "#jlegal .lic pre{white-space:pre-wrap;word-break:break-word;font:500 11.5px/1.5 ui-monospace,Menlo,monospace;background:rgba(255,255,255,.05);border-radius:10px;padding:10px;margin:8px 0 0;color:rgba(255,248,234,.85)}";
    document.head.appendChild(st);
  }

  function shell(title, outUrl) {
    close();
    css();
    var wrap = document.createElement("div");
    wrap.id = "jlegal";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    var box = document.createElement("div"); box.className = "box";
    var bar = document.createElement("div"); bar.className = "bar";
    var h = document.createElement("b"); h.textContent = title; bar.appendChild(h);
    if (outUrl) {
      var a = document.createElement("a");
      a.href = outUrl; a.target = "_blank"; a.rel = "noopener"; a.textContent = T.openOut;
      a.addEventListener("click", function (e) {
        var o = nativeObj();
        if (o && typeof o.openUrl === "function") { e.preventDefault(); try { o.openUrl(outUrl); } catch (err) {} }
      });
      bar.appendChild(a);
    }
    var x = document.createElement("button"); x.type = "button"; x.textContent = T.close;
    x.addEventListener("click", close);
    bar.appendChild(x);
    box.appendChild(bar);
    wrap.appendChild(box);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    ["pointerdown", "touchstart", "keydown"].forEach(function (ev) { wrap.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(wrap);
    document.addEventListener("keydown", onKey, true);
    return box;
  }
  function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
  function close() {
    var w = document.getElementById("jlegal");
    if (w && w.parentNode) w.parentNode.removeChild(w);
    document.removeEventListener("keydown", onKey, true);
  }

  function openPage(title, url) {
    var box = shell(title, url);
    var f = document.createElement("iframe");
    f.src = url; f.title = title; f.setAttribute("referrerpolicy", "no-referrer");
    box.appendChild(f);
    var n = document.createElement("div"); n.className = "note"; n.textContent = T.offline;
    box.appendChild(n);
  }

  function openLicenses() {
    var box = shell(T.licenses.replace(/^\S+\s/, ""), null);
    var d = document.createElement("div"); d.className = "lic";
    var p = document.createElement("p"); p.textContent = T.licIntro; d.appendChild(p);
    LICENSES.forEach(function (L) {
      var h = document.createElement("h3"); h.textContent = L.name; d.appendChild(h);
      var a = document.createElement("div"); a.textContent = L.kind + " · " + L.by; d.appendChild(a);
      var u = document.createElement("div"); u.textContent = L.url; u.style.opacity = ".7"; d.appendChild(u);
      var pre = document.createElement("pre"); pre.textContent = L.text; d.appendChild(pre);
    });
    box.appendChild(d);
  }

  window.JumpLegal = {
    mapButtons: function (add) {
      if (typeof add !== "function") return;
      var toss = inToss();
      add(T.privacy, function () { openPage(T.privacy.replace(/^\S+\s/, ""), toss ? URL_TOSS : URL_PLAY); });
      if (toss) add(T.terms, function () { openPage(T.terms.replace(/^\S+\s/, ""), URL_TERMS); });
      if (adPrivacyAvailable()) add(T.adPrivacy, openAdPrivacy);
      add(T.licenses, openLicenses);
    },
    openPrivacy: function () { openPage(T.privacy.replace(/^\S+\s/, ""), inToss() ? URL_TOSS : URL_PLAY); },
    openLicenses: openLicenses,
    adPrivacyAvailable: adPrivacyAvailable,
    close: close
  };
})();
