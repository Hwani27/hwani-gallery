(function () {
  var T = window.Toss;
  if (!T) return;

  // 토스 광고 그룹 ID (2026-12-05 테스트 ID → live 교체)
  // Live Banner:       ait.v2.live.7612c096384449ff
  // Live Interstitial: ait.v2.live.9ceb9733049446ee
  // Live Rewarded:     ait.v2.live.033b37fa8455473d
  var BANNER_ID = 'ait.v2.live.7612c096384449ff';
  var INTERSTITIAL_ID = 'ait.v2.live.9ceb9733049446ee';

  // 리워드 광고(행운 상자 "🎬 광고 보고 상자 하나 더", 이어하기 "🎬 광고 보고 이어하기").
  // 2026-12-06 토스 콘솔에서 발급한 보상형 그룹 `지금바로점프_리워드`(보상: 행운 상자 1개)를 쓴다.
  // 테스트 ID('ait-ad-test-rewarded-id')가 들어 있으면 실제 광고가 채워지지 않아
  // showRewarded()가 false로 끝나고, 앱은 토스트 안내만 띄운다.
  var REWARDED_ID = 'ait.v2.live.033b37fa8455473d';

  T.setAdGroup(INTERSTITIAL_ID);
  if (typeof T.setRewardedGroup === 'function') T.setRewardedGroup(REWARDED_ID);

  // Inject banner slot for menu/world-map screen.
  // 레이아웃(상단 버튼 위치 등)은 플랫폼별로 나누지 않는다 — index.html/en.html 의 CSS 한 벌을
  // 토스·구글플레이·웹이 그대로 쓴다(#gqBtn 56px / #view7Btn 98px / #view7Pop 140px).
  var style = document.createElement('style');
  style.textContent =
    '#tossMenuBanner{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom,0px));' +
    'width:min(calc(100% - 24px),440px);z-index:25;border-radius:12px;overflow:hidden;pointer-events:auto}' +
    '#tossMenuBanner.on{display:block}' +
    '#baRotate{display:none !important}' +
    'html.jumpHasBanner #baMap{padding-bottom:calc(118px + env(safe-area-inset-bottom,0px)) !important}' +
    'html.jumpHasBanner #baMap .mp{max-height:calc(100dvh - 190px);overflow-y:auto}' +
    'html.jumpHasBanner #baSelect{padding-bottom:calc(118px + env(safe-area-inset-bottom,0px)) !important}' +
    'html.jumpHasBanner #baOver{padding-bottom:calc(108px + env(safe-area-inset-bottom,0px)) !important}' +
    'html.jumpHasBanner #baOver .ba-panel{max-height:calc(100dvh - 132px - env(safe-area-inset-bottom,0px));overflow-y:auto}';
  document.head.appendChild(style);

  var bannerSlot = document.createElement('div');
  bannerSlot.id = 'tossMenuBanner';
  document.body.appendChild(bannerSlot);

  function syncMenuBanner() {
    var mapEl = document.getElementById('baMap');
    var selEl = document.getElementById('baSelect');
    var overEl = document.getElementById('baOver');
    var menuVisible =
      (mapEl && mapEl.classList.contains('show')) ||
      (selEl && selEl.classList.contains('show')) ||
      (overEl && overEl.classList.contains('show'));
    T.syncBanner(BANNER_ID, bannerSlot, !!menuVisible);
    /* 배너가 실제로 붙었을 때만 메뉴 아래 여백을 비워요 — 없으면 메뉴가 화면 아래까지 내려가요 */
    document.documentElement.classList.toggle('jumpHasBanner', bannerSlot.classList.contains('on'));
  }

  var obs = new MutationObserver(syncMenuBanner);
  ['baMap', 'baSelect', 'baOver'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
  });
  new MutationObserver(syncMenuBanner).observe(bannerSlot, { attributes: true, attributeFilter: ['class'] });
  setTimeout(syncMenuBanner, 150);

  // Show interstitial ad when transitioning to another world:
  // 1) After clearing a world's last stage (*-4) and tapping Next Stage
  // 2) When starting a new world's first stage (2-1, 3-1, 4-1, ...) from map or stage list
  var adBusy = false;
  var lastInterstitialAt = 0;
  function shouldTriggerInterstitial(target) {
    if (!target || !target.closest) return null;

    var overBtn = target.closest('#baOver .ba-btns button.pri');
    if (overBtn) {
      var overEl = document.getElementById('baOver');
      var h2 = overEl && overEl.querySelector('h2');
      var title = h2 ? h2.textContent || '' : '';
      var txt = overBtn.textContent || '';
      if (/\d+-4\b/.test(title) && /다음|Next/i.test(txt)) return overBtn;
      return null;
    }

    var mapBtn = target.closest('#baMap .ba-btns button.pri');
    if (mapBtn) {
      var midEl = document.querySelector('#baMap .mid');
      var midTxt = midEl ? midEl.textContent || '' : '';
      if (/STAGE\s*(?:[2-9]|\d{2,})-1\b/i.test(midTxt)) return mapBtn;
      return null;
    }

    var selCard = target.closest('#baSelect .ba-card:not(.locked)');
    if (selCard) {
      var idEl = selCard.querySelector('.ba-id');
      var idTxt = idEl ? idEl.textContent || '' : '';
      if (/STAGE\s*(?:[2-9]|\d{2,})-1\b/i.test(idTxt)) return selCard;
      return null;
    }

    return null;
  }

  document.addEventListener('click', function (ev) {
    var triggerEl = shouldTriggerInterstitial(ev.target);
    if (!triggerEl) return;
    if (triggerEl.dataset.tossAdDone === '1') {
      delete triggerEl.dataset.tossAdDone;
      return;
    }
    if (!T.inToss || adBusy) return;
    if (Date.now() - lastInterstitialAt < 15000) return;

    ev.preventDefault();
    ev.stopImmediatePropagation();
    adBusy = true;
    lastInterstitialAt = Date.now();
    T.showAd().finally(function () {
      adBusy = false;
      triggerEl.dataset.tossAdDone = '1';
      triggerEl.click();
    });
  }, true);

  // Toss hardware/nav back button handling
  T.onBack(function () {
    var sel = document.getElementById('baSelect');
    if (sel && sel.classList.contains('show')) {
      var backBtn = sel.querySelector('.ba-tomap');
      if (backBtn) { backBtn.click(); return true; }
    }
    var map = document.getElementById('baMap');
    if (map && map.classList.contains('show')) return false; // allow leaving app from main world map
    var pauseBtn = document.getElementById('baPauseBtn');
    if (pauseBtn && pauseBtn.offsetParent !== null) { pauseBtn.click(); return true; }
    return false;
  });
})();
