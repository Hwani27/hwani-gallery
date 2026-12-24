(function () {
  if (window.__noselGuard58) return;
  window.__noselGuard58 = true;
  /* 입력·복사가 필요한 곳만 선택 허용. 나머지 게임 화면 전체에서는 선택·드래그·우클릭·핀치 확대를 막는다. */
  const TXT = 'input,textarea,select,[contenteditable="true"],[contenteditable=""],[data-selectable="true"]';
  const isTxt = t => !!(t && t.closest && t.closest(TXT));
  const elOf = n => (n && (n.nodeType === 1 ? n : n.parentElement)) || null;
  const CTL = '#baLeft,#baRight,#baDown,#baJump,#baDash,#baTnt,#baUtnt,#baTruck,#baPad';
  const clr = () => {
    try {
      const s = window.getSelection && window.getSelection();
      if (s && s.rangeCount && !s.isCollapsed && !isTxt(document.activeElement)) s.removeAllRanges();
    } catch (e) {}
  };
  let n = 0;
  /* touchstart/touchmove 는 막지 않는다(조이스틱+버튼, 이동+점프 같은 멀티터치 조작 보존).
     컨트롤 버튼 위의 긴 누르기에서만 iOS 선택/콜아웃/확대를 막는다 — pointer 이벤트는 이미 지나간 뒤라 조작은 그대로. */
  document.addEventListener('touchstart', e => {
    if (isTxt(e.target)) return;
    clr();
    if (e.target.closest && e.target.closest(CTL) && e.cancelable) { e.preventDefault(); n++; }
  }, { passive: false, capture: true });
  /* 입력 요소 밖에서는 선택 시작·드래그·우클릭 메뉴를 막는다. */
  ['selectstart', 'dragstart', 'contextmenu'].forEach(t =>
    document.addEventListener(t, e => { if (!isTxt(e.target)) { e.preventDefault(); clr(); } }, { passive: false, capture: true })
  );
  /* iOS Safari 멀티터치 핀치 확대 방지 (화면 두 곳을 동시에 누를 때 페이지가 확대되지 않게). */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t =>
    document.addEventListener(t, e => e.preventDefault(), { passive: false })
  );
  /* double-tap zoom guard outside text inputs (iOS ignores user-scalable) */
  let lastEnd = 0;
  document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - lastEnd < 300 && e.cancelable && !isTxt(e.target) && e.target.closest && e.target.closest(CTL)) e.preventDefault();
    lastEnd = now;
  }, { passive: false });
  /* selectionchange: 입력 요소 밖에서 선택 영역이 잡히면(멀티터치 우회 포함) 즉시 해제. */
  document.addEventListener('selectionchange', () => {
    try {
      const s = window.getSelection && window.getSelection();
      if (!s || !s.rangeCount || s.isCollapsed) return;
      if (isTxt(document.activeElement)) return;
      if (isTxt(elOf(s.anchorNode)) || isTxt(elOf(s.focusNode))) return;
      s.removeAllRanges();
    } catch (e) {}
  });
  if (window.__BA_DEBUG) window.__nosel571 = () => n;
})();
