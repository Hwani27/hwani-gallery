/* ===== 수익화 레이어 =====
   - 힌트 하루 3개 · AI 복기 하루 2번 무료 → 더 쓰려면 보상형 광고(또는 광고 제거 구매)
   - 광고 제거(1회 결제): 전면·배너 없음 + 힌트·복기 무제한
   - 배너: 모드 화면이 열려 있는 동안만, 토스가 배너를 지원할 때만
   - 이벤트 로그, 좋은 순간의 리뷰 요청, 다른 게임 교차 홍보

   설정은 빌드가 심는다:
     window.REWARD_AD_GROUP_ID / BANNER_AD_GROUP_ID / NOADS_SKU / ENABLE_IAP
     window.ADMOB_REWARD_UNIT / ADMOB_INTERSTITIAL_UNIT / ADMOB_BANNER_UNIT / ADMOB_PUBLISHER / ADMOB_APP_ID
   광고·결제 경로는 아래 adPath()·billingPath() 한 곳에서만 정한다:
     toss          앱인토스 SDK (토스 인앱광고 · 토스 결제)
     bridge        웹/PWA 빌드에 끼운 네이티브 AdMob 어댑터 (shared/web/play-admob-ads.js, Toss 모양)
     native        그 밖의 구글플레이 래퍼가 노출한 AdMob 브리지 (window.AndroidAds 등) — 여기서 직접 부른다
     free          광고가 없는 순수 웹/GitHub Pages → 광고 없이 지급 (지금까지와 같다) */
const Monetize = (function () {
  // 광고 제거 상품(noAdsSku)을 채우면 IAP UI 가 저절로 켜진다 — monetize.js 를 다시 고칠 필요 없음 (window.ENABLE_IAP 로 강제 가능)
  const ENABLE_IAP = Boolean(window.ENABLE_IAP || window.NOADS_SKU);
  const ID = window.GAME_ID, T = () => window.Toss || null;
  const G = { omok: () => Omok, othello: () => Othello, janggi: () => Janggi, baduk: () => Baduk, chess: () => ChessApp, uno: () => Uno }[ID]();
  const SKU = window.NOADS_SKU || '', REWARD_ID = window.REWARD_AD_GROUP_ID || '';
  const ADMOB = {
    rewarded: window.ADMOB_REWARD_UNIT || '', interstitial: window.ADMOB_INTERSTITIAL_UNIT || '',
    banner: window.ADMOB_BANNER_UNIT || '', publisher: window.ADMOB_PUBLISHER || '', appId: window.ADMOB_APP_ID || '',
  };
  { const t = T(); if (REWARD_ID && t && t.setRewardedGroup) t.setRewardedGroup(REWARD_ID); }
  const isToss = () => !!(T() && T().inToss);
  // shared/web/play-admob-ads.js 가 window.Toss 를 네이티브로 갈아 끼우면 T.nativeAdmob = true — 구글플레이 웹뷰
  const bridged = () => !!(T() && T().nativeAdmob);

  // ---- 네이티브 AdMob WebView 브리지 ----
  // 래퍼마다 인터페이스 이름이 달라서 흔한 이름을 모두 받는다 (지금 바로 쏴! ads.js 와 같은 규격).
  //   호출: fn(placement, callbackName[, unit, publisher, appId]) → 끝나면 window[callbackName](true|false)
  //   콜백 이름을 못 받는 구현은 window.MonetizeNativeResult(true|false) 로 결과를 밀어 넣으면 된다.
  //   iOS WKWebView: webkit.messageHandlers.mgAds / admobAds / AdMob ← postMessage({ action, placement, callback, unit })
  const AD_NAMES = ['playAdmobAds', 'PlayAdmobAds', 'PlayAdMobAds', 'MGAdsNative', 'AndroidAds', 'AndroidAdMob', 'AdMob', 'admob', 'Android'];
  const REWARD_METHODS = ['showRewarded', 'showRewardedAd', 'rewarded', 'show'];
  const INTERSTITIAL_METHODS = ['showInterstitial', 'showInterstitialAd', 'interstitial'];
  const BANNER_METHODS = ['setBannerVisible', 'syncBanner', 'showBanner', 'hideBanner'];
  const iosHandler = () => { try { const h = window.webkit && window.webkit.messageHandlers; return (h && (h.mgAds || h.admobAds || h.AdMob)) || null; } catch (e) { return null; } };
  function pickApi(methods) {
    for (const n of AD_NAMES) {
      const a = window[n]; if (!a) continue;
      for (const m of methods) if (typeof a[m] === 'function') return { name: n, api: a, method: m, fn: a[m] };
    }
    const ios = iosHandler();
    return ios ? { name: 'ios', api: ios, method: 'postMessage', ios: true } : null;
  }
  const nativeRewardApi = () => pickApi(REWARD_METHODS);
  const nativeBannerApi = () => pickApi(BANNER_METHODS);
  let adSeq = 0, adCb = null;
  window.MonetizeNativeResult = ok => { if (adCb && typeof window[adCb] === 'function') window[adCb](ok); };
  function callNative(api, action, placement, unit) {
    return new Promise(resolve => {
      const cb = '__monetizeAd' + (++adSeq); let done = false;
      const finish = ok => {
        if (done) return; done = true; clearTimeout(tm);
        if (adCb === cb) adCb = null;
        try { delete window[cb]; } catch (e) { window[cb] = null; }
        resolve(ok === true || ok === 'true' || ok === 1 || ok === '1');
      };
      const tm = setTimeout(() => finish(false), action === 'rewarded' ? 90000 : 60000);
      adCb = cb; window[cb] = finish;
      try {
        if (api.ios) api.api.postMessage({ action, placement, callback: cb, unit: unit || '', publisher: ADMOB.publisher, appId: ADMOB.appId });
        else {
          // 보상형은 (placement, callbackName, unit, publisher, appId) 규격 — 인자를 덜 받는 구현도 무시하고 동작한다.
          // 자바스크립트 래퍼는 마지막 인자로 온 함수를 그대로 불러도 된다.
          api.fn.call(api.api, placement, cb, unit || '', ADMOB.publisher, ADMOB.appId, finish);
        }
      } catch (e) { finish(false); }
    });
  }
  let bannerOn = null;   // 같은 값을 반복해 부르지 않는다 (네이티브가 매번 다시 그리지 않도록)
  function nativeBanner(api, show) {
    show = !!show;
    if (show === bannerOn) return true;
    try {
      if (api.ios) { api.api.postMessage({ action: 'banner', visible: show, unit: ADMOB.banner, publisher: ADMOB.publisher, appId: ADMOB.appId }); bannerOn = show; return true; }
      if (api.method === 'setBannerVisible') { api.fn.call(api.api, show, ADMOB.banner, ADMOB.publisher); bannerOn = show; return true; }
      if (api.method === 'syncBanner') { api.fn.call(api.api, ADMOB.banner, document.getElementById('tgBanner'), show); bannerOn = show; return true; }
      if (show && api.method === 'showBanner') { api.fn.call(api.api, ADMOB.banner, ADMOB.publisher); bannerOn = show; return true; }
      if (!show && api.method === 'hideBanner') { api.fn.call(api.api); bannerOn = show; return true; }
    } catch (e) {}
    return false;
  }
  // 어디로 광고를 부를지 — 한 번만 정하고 그대로 쓴다
  function adPath() {
    if (bridged()) return 'bridge';
    if (isToss()) return REWARD_ID ? 'toss' : 'toss-nogroup';
    if (nativeRewardApi()) return 'native';
    return 'free';
  }
  // 광고가 실제로 붙어 있는가 (게이트 문구가 🎬 로 바뀌는 기준): 토스 보상형 그룹이 있거나 네이티브 AdMob 브리지가 있으면 참
  const adsOK = () => { const p = adPath(); return p === 'toss' || p === 'bridge' || p === 'native'; };

  const FREE = { hint: 3, review: 2 }, BONUS = { hint: 3, review: 1 }, LABEL = { hint: '힌트', review: 'AI 복기' };
  const COST = { hint: 30, review: 50 };   // 🪙 per use once the free ones are gone
  const OTHER = [['omok', '⚫', '오목'], ['othello', '⚪', '오셀로'], ['janggi', '將', '장기'], ['baduk', '◍', '바둑'], ['chess', '♛', '체스']].filter(g => g[0] !== ID);
  let m = null;
  const today = () => Meta.kstKey(0);
  function state() {
    const d = Meta.data; if (!d) return null;
    if (!d.money) d.money = { noAds: false, day: '', used: {}, bonus: {}, reviewAskedAt: 0, wins: 0 };
    m = d.money; if (m.day !== today()) { m.day = today(); m.used = {}; m.bonus = {}; }
    return m;
  }
  const noAds = () => !!(state() && state().noAds);
  const left = k => { const s = state(); return noAds() ? Infinity : FREE[k] + (s.bonus[k] || 0) - (s.used[k] || 0); };
  const log = (n, p) => { const t = T(); if (t) t.log(n, Object.assign({ game: ID }, p || {})); };

  // rewarded ad → true when earned.
  // B7: 토스 환경에서 리워드 그룹이 비어 있으면 보상을 그냥 주지 않는다(설정 실수를 감추면 심사·지표에 독이 된다).
  //     광고가 없는 웹/PWA 빌드에서만 '광고 없이 지급'으로 동작한다.
  // 실패 원인(광고를 닫음 / 불러올 광고가 없음)을 브리지가 구분해 주지 않으니 둘 다 맞는 말로 안내한다
  const FAIL = '광고를 끝까지 보지 않았거나 지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 시도해 주세요';
  // 광고가 없는 웹 빌드에서는 '광고 보고' 라는 말을 빼고 버튼을 보여 준다
  const adWord = () => adsOK() ? '광고 보고 ' : '';
  async function reward(what) {
    const p = adPath();
    if (p === 'toss-nogroup') { log('reward_no_group', { what }); Meta.toast('지금은 광고 보상을 쓸 수 없어요. 잠시 후 다시 시도해 주세요'); return false; }
    if (p === 'toss' || p === 'bridge') {
      const t = T();
      const r = await t.showRewarded();
      log('reward_ad', { what, earned: !!r, via: p });
      if (!r) Meta.toast(FAIL); else if (SFX.reward) setTimeout(() => SFX.reward(), 300);
      return !!r;
    }
    if (p === 'native') {
      const api = nativeRewardApi();
      const r = await callNative(api, 'rewarded', what || 'rewarded', ADMOB.rewarded);
      log('reward_ad', { what, earned: r, via: 'admob' });
      if (!r) Meta.toast(FAIL); else if (SFX.reward) setTimeout(() => SFX.reward(), 300);
      return r;
    }
    return true;   // 광고가 없는 웹/PWA 빌드 → 무료
  }
  // gate a limited feature; resolves true when it may run now (and consumes one)
  async function gate(k) {
    const s = state(); if (!s) return true;
    if (k === 'hint' && Meta.data.finished < 1) return true;          // first game: unlimited hints
    if (left(k) > 0) { s.used[k] = (s.used[k] || 0) + 1; Meta.save(); return true; }
    return new Promise(resolve => {
      const more = adsOK() ? '광고 보고 ' : '';
      const acts = [{ label: '🎬 ' + more + LABEL[k] + ' ' + BONUS[k] + '개 더 받기', fn: async () => { if (await reward(k)) { s.bonus[k] = (s.bonus[k] || 0) + BONUS[k]; s.used[k] = (s.used[k] || 0) + 1; Meta.save(); resolve(true); } else resolve(false); } }];
      if (!adsOK()) acts[0].label = '✨ ' + LABEL[k] + ' ' + BONUS[k] + '개 더 받기';
      acts.unshift({ label: '🪙 ' + COST[k] + '코인으로 ' + LABEL[k] + ' 1번 (보유 ' + (Number(Meta.data && Meta.data.points) || 0).toLocaleString() + ')', fn: () => { if (Meta.spend(COST[k], k)) { s.used[k] = (s.used[k] || 0) + 1; Meta.save(); resolve(true); } else resolve(false); } });
      if (showShop()) acts.push({ label: '✨ 광고 제거하고 무제한으로', fn: () => { shop(); resolve(false); } });
      acts.push({ label: '닫기', fn: () => resolve(false) });
      Meta.modal({ icon: k === 'hint' ? '💡' : '🔍', kicker: '오늘 무료 ' + LABEL[k] + ' ' + FREE[k] + '개를 다 썼어요', title: LABEL[k] + ' 더 쓰기', sub: '내일 다시 ' + FREE[k] + '개가 채워져요.', actions: acts });
    });
  }

  // ---- 광고 제거 (IAP) ----
  // 결제 경로도 한 곳에서 정한다: 토스 결제(t.buy) / 네이티브 스토어 결제(구글플레이 Play Billing 브리지)
  const BILLING_NAMES = ['playBilling', 'PlayBilling', 'AndroidBilling', 'MGBilling', 'Billing'];
  const BUY_METHODS = ['purchase', 'buy', 'buyItem', 'purchaseItem'];
  const OWNED_METHODS = ['owned', 'isOwned', 'hasPurchase', 'queryPurchases', 'restore'];
  function billingApi(methods) {
    for (const n of BILLING_NAMES) {
      const a = window[n]; if (!a) continue;
      for (const m of methods) if (typeof a[m] === 'function') return { name: n, api: a, method: m, fn: a[m] };
    }
    return null;
  }
  function billingPath() {
    if (!SKU) return 'none';
    if (bridged()) return billingApi(BUY_METHODS) ? 'native' : 'play-unsupported';   // 구글플레이 웹뷰: 스토어 결제만 허용
    if (isToss()) return 'toss';
    if (billingApi(BUY_METHODS)) return 'native';
    return 'none';                                              // 브라우저 미리보기: 결제할 곳이 없다
  }
  // 광고 제거 버튼을 보여도 되는가 (구글플레이 빌드에서 결제 브리지가 비어 있으면 죽은 버튼을 만들지 않는다)
  function showShop() { return !!(ENABLE_IAP && SKU) && billingPath() !== 'play-unsupported'; }
  let buySeq = 0, buyCb = null;
  window.MonetizeBillingResult = ok => { if (buyCb && typeof window[buyCb] === 'function') window[buyCb](ok); };
  // 네이티브 결제 브리지 → 'ok' | 'cancel' | 'fail' | 'unsupported'
  function buyNative() {
    const b = billingApi(BUY_METHODS); if (!b) return Promise.resolve('unsupported');
    return new Promise(resolve => {
      const cb = '__monetizeBuy' + (++buySeq); let done = false;
      const finish = r => {
        if (done) return; done = true; clearTimeout(tm);
        if (buyCb === cb) buyCb = null;
        try { delete window[cb]; } catch (e) { window[cb] = null; }
        resolve(r === true || r === 'ok' || r === 'true' || r === 1 || r === '1' ? 'ok'
          : (r === 'cancel' || r === 'cancelled' ? 'cancel' : 'fail'));
      };
      const tm = setTimeout(() => finish('fail'), 180000);
      buyCb = cb; window[cb] = finish;
      try {
        const r = b.fn.call(b.api, SKU, cb, finish);          // (sku, callbackName[, callbackFn]) — 결과는 이름·함수·반환값 중 아무거나
        if (r && typeof r.then === 'function') r.then(finish, () => finish('fail'));
        else if (r !== undefined) finish(r);                    // 동기 반환 구현
      } catch (e) { finish('fail'); }
    });
  }
  async function ownedNative() {
    const b = billingApi(OWNED_METHODS); if (!b) return null;
    try { const r = await b.fn.call(b.api, SKU); return typeof r === 'boolean' ? r : null; } catch (e) { return null; }
  }
  let refreshBanner = () => {};
  async function grantNoAds() { const s = state(); s.noAds = true; Meta.save(); Meta.renderHub(); refreshBanner(); log('purchase', { sku: SKU, via: billingPath() }); }
  function shop() {
    if (!ENABLE_IAP || !SKU) return;
    if (noAds()) { Meta.toast('이미 광고 없이 쓰고 있어요 ✨'); return; }
    const path = billingPath();
    Meta.modal({
      icon: '✨', kicker: Meta.NAME + ' 프리미엄', title: '광고 제거', sub: '한 번 구매로 계속 적용돼요.\n· 게임 사이 광고 없음\n· 모드 화면 배너 없음\n· 힌트·AI 복기 무제한',
      actions: [{ label: path === 'native' ? 'Google Play로 결제하기' : path === 'toss' ? '토스로 결제하기' : '결제하기', fn: async () => {
        if (path === 'native') {
          const r = await buyNative();
          if (r === 'ok') { await grantNoAds(); Meta.toast('감사합니다! 광고가 사라졌어요 ✨'); }
          else if (r === 'cancel') Meta.toast('결제를 취소했어요');
          else Meta.toast('결제가 완료되지 않았어요. 잠시 후 다시 시도해 주세요');
        } else if (path === 'toss') {
          const t = T(); const r = t ? await t.buy(SKU, grantNoAds) : 'unsupported';
          if (r === 'ok') Meta.toast('감사합니다! 광고가 사라졌어요 ✨'); else if (r === 'unsupported') Meta.toast('토스 앱에서 구매할 수 있어요'); else Meta.toast('결제가 완료되지 않았어요');
        } else Meta.toast('앱에서 열면 구매할 수 있어요');
      } }, { label: '닫기' }],
    });
  }

  // ---- 리뷰 요청: 기분 좋은 순간에만, 30일에 한 번 ----
  function maybeAskReview(reason) {
    const s = state(); if (!s || Date.now() - (s.reviewAskedAt || 0) < 30 * 864e5) return;
    s.reviewAskedAt = Date.now(); Meta.save(); log('review_ask', { reason });
    setTimeout(() => { const t = T(); if (t) t.askReview(); }, 1800);
  }

  // ---- 다른 게임 (교차 홍보) ----
  function openOther(id) {
    log('cross_promo', { to: id });
    const t = T(); if (t && t.open && window.PLATFORM === 'toss') { t.open('intoss://' + id); return; }
    // 웹 빌드·테스트 사이트: 형제 폴더. 합본 앱 폴더를 가리키려면 OTHER_BASE를 세팅한다.
    location.href = (window.OTHER_BASE || '../') + id + '/index.html';
  }

  function wrapHint() {
    const orig = G.hint; if (typeof orig !== 'function') return;
    G.hint = async function () {
      const st = G.state(); if (st.mode === 'puzzle' || st.over) return orig.apply(G, arguments);
      if (!(await gate('hint'))) return;
      log('hint', { mode: st.mode }); if (SFX.hint) SFX.hint(); return orig.apply(G, arguments);
    };
  }

  Meta.addHubPart({
    act: 'other',
    html: () => window.APP_MODE ? (showShop() && !noAds() ? '<div class="tg-other"><button type="button" class="ad" data-act="shop">✨ 광고 제거</button></div>' : '') : `<div class="tg-other"><span>다른 게임</span>${OTHER.map(g => `<button type="button" data-act="other" data-g="${g[0]}"><i>${g[1]}</i>${g[2]}</button>`).join('')}${showShop() && !noAds() ? '<button type="button" class="ad" data-act="shop">✨ 광고 제거</button>' : ''}</div>`,
    click: b => openOther(b.dataset.g),
  });
  Meta.addHubPart({ act: 'shop', html: () => '', click: shop });
  Meta.onEnd(info => {
    log('game_end', { mode: info.mode, level: info.level || 0, result: info.result, plies: info.plies || 0 });
    const s = state(); if (!s) return;
    if (info.result === 'win' && (info.mode === 'cpu' || info.mode === 'arcade')) { s.wins = (s.wins || 0) + 1; Meta.save(); if (s.wins === 3 || s.wins === 15) maybeAskReview('wins'); }
  });

  // ---- 🪙 코인 쓰는 곳 ----
  function coinSheet() {
    const s = state(); const box = document.createElement('div');
    const row = (ic, t, sub, price, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tg-row';
      b.innerHTML = `<span class="tg-sw tg-ic">${ic}</span><span class="t"><b>${t}</b><small>${sub}</small></span><span class="tg-pill">${price}</span>`; b.onclick = fn; box.appendChild(b); };
    box.insertAdjacentHTML('beforeend', `<p class="tg-note">보유 🪙 <b>${(Number(Meta.data && Meta.data.points) || 0).toLocaleString()}</b> 코인 · 출석, 승리, 오늘의 문제, 퍼즐 러시, 행운 상자로 모여요</p>`);
    row('💡', '힌트 3개', '오늘 남은 무료 힌트 ' + Math.max(0, left('hint')) + '개', '🪙 80', () => { if (Meta.spend(80, 'hint_pack')) { s.bonus.hint = (s.bonus.hint || 0) + 3; Meta.save(); Meta.toast('💡 오늘 힌트 +3'); Meta.closeSheet(); } });
    row('🔍', 'AI 복기 1번', '오늘 남은 무료 복기 ' + Math.max(0, left('review')) + '번', '🪙 ' + COST.review, () => { if (Meta.spend(COST.review, 'review_pack')) { s.bonus.review = (s.bonus.review || 0) + 1; Meta.save(); Meta.toast('🔍 오늘 AI 복기 +1'); Meta.closeSheet(); } });
    if (ID !== 'chess' && ID !== 'uno' && window.Progress && Progress.themeSheet) row('🎨', '판·돌 테마', '황금 카야 · 흑단 · 비취 · 왕실', '보기', () => { Meta.closeSheet(); setTimeout(Progress.themeSheet, 250); });
    row('⚡', '퍼즐 러시 이어하기', '목숨이 다 떨어졌을 때 ❤️ +1', '🪙 50', () => Meta.toast('퍼즐 러시가 끝나는 화면에서 쓸 수 있어요'));
    Meta.sheet('🪙 코인 쓰기', box);
  }
  Meta.addHubPart({ act: 'coins', html: () => '', click: coinSheet });

  // One banner at the bottom of the mode screen. Torn down while a game is open so it never covers the board.
  function mountHubBanner() {
    const tossBanner = !!(T() && T().inToss && T().syncBanner) && !!(window.BANNER_AD_GROUP_ID || bridged());
    const native = adPath() === 'native' ? nativeBannerApi() : null;
    if (!tossBanner && !native) return null;
    const setup = document.getElementById(ID === 'chess' ? 'setup' : ID + 'Setup');
    if (!setup) return null;
    let slot = document.getElementById('tgBanner');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'tgBanner';
      slot.className = 'tg-banner';
      setup.appendChild(slot);
    }
    const apply = () => {
      const hidden = setup.classList.contains('hidden') || setup.style.display === 'none';
      const show = !hidden && !noAds();
      if (tossBanner) T().syncBanner(window.BANNER_AD_GROUP_ID || '', slot, show);
      else nativeBanner(native, show);
      mark();
    };
    // 인페이지 배너(토스)는 화면 아래에 고정된다 — 실제로 붙었을 때(.on)만 모드 화면 내용이 그 밑으로
    // 들어가지 않게 여백을 잡고, 리뷰 바처럼 화면 아래에 떠 있는 UI 는 배너 위로 올린다 (meta.css).
    const mark = () => {
      const inPage = !!(tossBanner && !native && slot.classList.contains('on')
        && !setup.classList.contains('hidden') && setup.style.display !== 'none');
      document.documentElement.classList.toggle('has-banner', inPage);
      setup.classList.toggle('has-banner', inPage);
    };
    apply();
    if (!slot.dataset.watch) {
      slot.dataset.watch = '1';
      new MutationObserver(apply).observe(setup, { attributes: true, attributeFilter: ['class', 'style'] });
      new MutationObserver(mark).observe(slot, { attributes: true, attributeFilter: ['class'] });
    }
    return apply;
  }
  // 네이티브 브리지만 있는 빌드: meta.js 의 게임 사이 전면 광고도 같은 브리지로 보낸다 (어댑터 파일이 없을 때만)
  function attachNativeShims() {
    if (adPath() !== 'native') return;
    const t = T(); if (!t) return;
    const it = pickApi(INTERSTITIAL_METHODS);
    if (it && typeof t.showAd === 'function') t.showAd = () => callNative(it, 'interstitial', 'interstitial', ADMOB.interstitial);
    if (typeof t.setAdGroup !== 'function') t.setAdGroup = function () {};
  }
  window.MonetizeGate = gate;
  const ready = Meta.init(G).then(async () => {
    state(); wrapHint(); attachNativeShims();
    const t = T(); if (!t) return;
    if (t.setRewardedGroup) t.setRewardedGroup(REWARD_ID || null);
    if (ENABLE_IAP && SKU && billingPath() === 'native') {
      const own = await ownedNative(); if (own === true && !noAds()) await grantNoAds();
    } else if (ENABLE_IAP && SKU && billingPath() === 'toss') {
      await t.restorePending({ [SKU]: grantNoAds });
      const own = await t.owned(SKU); if (own === true && !noAds()) grantNoAds(); if (own === false && noAds()) { state().noAds = false; Meta.save(); }
    }
    refreshBanner = mountHubBanner() || (() => {});
    refreshBanner();
    Meta.renderHub();
  });
  return { COST, coinSheet, ready, gate, reward, noAds, shop, maybeAskReview, log, left, adsOK, adPath, adWord };
})();

window.Monetize = Monetize;
