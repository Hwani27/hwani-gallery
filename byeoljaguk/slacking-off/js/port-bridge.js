/* ===== 별자국 《OfficeHideGame》 이식용 포트 브리지 =====
   원작(hwani-gallery/slacking-off) 화면·로직·소리는 그대로 두고, 별자국(부모 창)과는
   세 가지만 주고받는다.
     · 시작: ?port=1&stage=0..5 → 별자국에서 고른 요일로 바로 시작(원작 타이틀 건너뜀)
     · 결과: 발각·방과후·하교 결과 화면이 뜰 때 결과를 부모에 알리고,
             부모가 지급한 별가루를 결과 화면에 한 줄 붙인다.
     · 나가기: 결과 화면 '메뉴로 돌아가기' · 일시정지 '메뉴로 나가기' → 별자국 오락실로
   ?port=1 이 없으면(단독으로 열면) 아무 일도 하지 않는다. */
(function () {
  'use strict';
  var q = {};
  try { q = new URLSearchParams(location.search || ''); } catch (e) {}
  if (q.get('port') !== '1') return;

  var parentWin = (window.parent && window.parent !== window) ? window.parent : null;
  var state = { id: 0, last: null, started: false };

  function send(m) {
    m.__slackPort = true;
    if (!parentWin) return;
    try { parentWin.postMessage(m, '*'); } catch (e) {}
  }

  /* 부모가 돌려준 지급 결과(별가루)를 결과 화면에 한 줄로 붙인다. */
  function paidRow(info) {
    var inner = document.querySelector('#overlay .ov-inner');
    if (!inner) return;
    var old = inner.querySelector('.port-dust');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!info || info.has !== true) return;
    var p = info.paid || null;
    var box = document.createElement('div');
    box.className = 'port-dust' + (p && p.reward > 0 ? '' : ' off');
    box.setAttribute('data-port', 'reward');
    var b = document.createElement('b');
    b.textContent = (p && p.reward > 0) ? '⭐ 별가루 +' + p.reward : '⭐ 별가루 없음';
    box.appendChild(b);
    var note = '';
    if (p && p.streakBonus > 0) note = '🔥 ' + p.streak + '연승 달성! 연승 보너스 별가루 +' + p.streakBonus;
    else if (p && p.reward > 0) {
      if (state.last && state.last.saturday) note = '토요일 보충수업 · +15 고정';
      else if (p.countToday > 3) note = '오늘 3판이 지나 이번 판은 절반이에요';
    } else if (state.last && state.last.outcome === 'caught') note = '발각되면 별가루 보상이 없어요';
    if (note) {
      var s = document.createElement('small');
      s.textContent = note;
      box.appendChild(s);
    }
    var actions = inner.querySelector('.ov-actions');
    if (actions && actions.parentNode === inner) inner.insertBefore(box, actions);
    else inner.appendChild(box);
  }

  /* game.js 의 portResult() 가 결과 화면이 뜰 때 한 번씩 부른다. */
  window.__slackPortResult = function (payload) {
    state.id += 1;
    state.last = payload;
    send({ type: 'result', id: state.id, payload: payload });
  };

  /* 원작 타이틀 화면이 뜨면(메뉴로 나가기 등) 별자국 오락실로 돌아간다. */
  window.__slackPortTitle = function () {
    if (state.started) send({ type: 'exit' });
  };

  function onMessage(ev) {
    var d = ev && ev.data;
    if (!d || d.__slackPort !== true) return;
    if (d.type === 'paid' && d.id === state.id) paidRow(d);
  }

  /* 별자국에는 원작 타이틀(요일 목록·상점)이 없으므로, 메뉴로 나가는 버튼 셋은
     원작 대신 부모(오락실 허브)로 나가게 가로챈다. */
  var EXIT_IDS = { homeBtn: 1, quitBtn: 1, backMenuBtn: 1 };
  function onClick(ev) {
    var t = ev.target;
    while (t && t !== document) {
      if (t.id && EXIT_IDS[t.id]) {
        ev.preventDefault();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        ev.stopPropagation();
        send({ type: 'exit' });
        return;
      }
      t = t.parentNode;
    }
  }

  window.addEventListener('message', onMessage);
  document.addEventListener('click', onClick, true);

  function start() {
    if (!window.SlackPort) { setTimeout(start, 40); return; }
    var idx = parseInt(q.get('stage') || '0', 10);
    if (!(idx >= 0)) idx = 0;
    state.started = true;
    send({ type: 'ready', stage: idx });
    try { window.SlackPort.startDay(idx); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); });
  else setTimeout(start, 0);
})();
