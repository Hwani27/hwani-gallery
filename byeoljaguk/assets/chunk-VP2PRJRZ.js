import{j as u}from"./chunk-2QG5YC7R.js";var e=null,o=0,a=0,s=0,l=!1,c=null,f=[],b=12;function v(){try{return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1}catch{return!1}}function w(){if(typeof document>"u")return null;if(e&&e.root.isConnected)return e;let t=document.createElement("div");t.className="landing-curtain",t.setAttribute("role","status"),t.style.display="none",t.innerHTML=`
    <div class="lc-art" aria-hidden="true">
      <i class="lc-star a"></i><i class="lc-star b"></i><i class="lc-star c"></i><i class="lc-star d"></i><i class="lc-star e"></i>
      <svg viewBox="0 0 160 160" width="160" height="160">
        <circle cx="80" cy="80" r="66" fill="none" stroke="rgba(180,205,255,.22)" stroke-width="1.5" stroke-dasharray="3 7"/>
        <circle class="lc-ball" cx="80" cy="80" r="36"/>
        <path class="lc-land" d="M52 74c9-9 20-3 26 1s13 1 17-5 11-7 15-4c4 8 6 17 4 26-9 4-15-2-22 1s-9 11-17 12-10-7-17-8-10 2-12-2c-1-8 1-15 6-21z"/>
        <path d="M80 44a36 36 0 0 1 0 72 44 44 0 0 0 0-72z" fill="rgba(4,8,20,.42)"/>
      </svg>
      <b class="lc-orbit"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2.6l2.8 5.9 6.4.9-4.7 4.5 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.5 6.4-.9z" fill="#ffe08a"/></svg></b>
    </div>
    <p class="lc-title"></p>
    <div class="lc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <span class="lc-pct">0%</span>
    <p class="lc-note" hidden></p>
    <button type="button" class="lc-skip" hidden></button>`,document.body.appendChild(t);let n=d=>t.querySelector(d),r={root:t,title:n("p.lc-title"),bar:n(".lc-bar"),fill:n(".lc-bar i"),pct:n(".lc-pct"),note:n(".lc-note"),skip:n(".lc-skip")};return r.skip.addEventListener("click",()=>c?.()),e=r,r}function y(){return l}function T(t,n){l?f.push({ms:t,fn:n}):window.setTimeout(n,t)}function p(){let t=f;f=[];for(let n of t)window.setTimeout(n.fn,n.ms)}function m(){a&&window.clearInterval(a),a=0,s=0}function k(t,n="#5b8dd6",r="#7fc08a",d=null){let i=w();return i?(o&&(window.clearTimeout(o),o=0),c=d,i.title.textContent=t,i.bar.setAttribute("aria-label",t),i.note.hidden=!0,i.note.textContent=u("다 불러오면 저절로 들어가요"),i.skip.hidden=!0,i.skip.textContent=u("바로 들어가기"),i.root.style.setProperty("--lc-ball",n),i.root.style.setProperty("--lc-land",r),g(0),i.root.classList.remove("is-out"),i.root.style.display="flex",i.root.offsetWidth,l=!0,s=0,a||(a=window.setInterval(()=>{document.hidden||(s+=1,s>=b&&h())},1e3)),!0):!1}function L(){s=0}function g(t){if(!e)return;let n=Math.round(Math.min(1,Math.max(0,t))*100);e.fill.style.transform=`scaleX(${n/100})`;let r=`${n}%`;e.pct.textContent!==r&&(e.pct.textContent=r,e.bar.setAttribute("aria-valuenow",String(n)))}function M(){!e||!l||!c||(e.note.hidden=!1,e.skip.hidden=!1)}function C(t=220){if(!(!e||!l)){if(v()){h();return}l=!1,c=null,m(),e.root.classList.add("is-out"),o&&window.clearTimeout(o),o=window.setTimeout(()=>{o=0,e&&!l&&(e.root.style.display="none")},t+60),p()}}function h(){l=!1,c=null,m(),o&&(window.clearTimeout(o),o=0),e&&(e.root.classList.remove("is-out"),e.root.style.display="none"),p()}export{y as a,T as b,k as c,L as d,g as e,M as f,C as g,h};
