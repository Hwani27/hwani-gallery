/* ===== 프레임 상한: 기본 30fps · 60fps 옵션 (2026-12-30) =====
   설정의 '배터리 절약 (30fps)' 스위치가 켜져 있으면 3D 화면을 초당 30장까지만 그려요(기본 켜짐).
   끄면 초당 60장(60fps)으로 더 부드럽게 그려요.
   저장: localStorage 'kaltoe_fps30' — '0' 이면 끔(60fps), 없거나 '1' 이면 켬(30fps·기본).
   - skip(now, lastDrawnAt): 마지막으로 그린 시각 기준으로 이번 프레임을 건너뛸지(순수 판정).
     건너뛴 프레임에서 lastDrawnAt 을 그대로 두면 다음에 그릴 때 dt 가 누적돼요.
   - gate(): 자기 시각을 기억하는 게이트 함수 하나를 돌려줘요. true 면 이번 프레임은 건너뛰고 다시 예약만 해요.
   애니메이션은 모두 실제 시각(performance.now·Date.now) 기준이라 30fps 에서도 속도가 같아요. */
(function () {
  'use strict';
  if (window.FPS30) return;
  var KEY = 'kaltoe_fps30';
  /* 두 장 사이의 최소 간격(ms) — 60·90·120Hz 화면에서 초당 30장. 1/30초(33.3ms)보다 아주 조금 짧게 둬요. */
  var MIN_MS = 1000 / 30 - 1;
  function on() {
    try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; }
  }
  function set(v) {
    var val = !!v;
    try { localStorage.setItem(KEY, val ? '1' : '0'); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('fps30change', { detail: { on: val } })); } catch (e) {}
  }
  window.FPS30 = {
    KEY: KEY,
    MIN_MS: MIN_MS,
    on: on,
    set: set,
    toggle: function () { set(!on()); return on(); },
    skip: function (now, lastDrawnAt) { return on() && now - lastDrawnAt < MIN_MS; },
    gate: function () {
      var last = 0;
      return function () {
        if (!on()) return false;
        var now = performance.now();
        if (now - last < MIN_MS) return true;
        last = now;
        return false;
      };
    }
  };
})();
