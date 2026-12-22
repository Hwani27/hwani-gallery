/* Short rules for 오목 and 체스, same shape as the 장기/바둑 lessons. */
(function () {
  'use strict';
  var STEPS = {
    omok: [
      { t: '오목이란?', b: '흑과 백이 번갈아 교차점에 돌을 놓아요. 가로, 세로, 대각선으로 내 돌 5개를 먼저 이으면 이겨요.' },
      { t: '흑이 먼저', b: '나는 흑이에요. 가운데 근처부터 두면 길이 많이 남아요.' },
      { t: '금수', b: '흑은 3-3, 4-4, 6목 자리에 둘 수 없어요. 4-3은 둘 수 있어요. 금수 자리에 두면 알려 줘요.' },
      { t: '막히면', b: '힌트를 누르면 추천 수를 보여 줘요. 첫 판의 힌트는 제한이 없어요.' }
    ],
    chess: [
      { t: '체스란?', b: '은색과 검은색이 번갈아 말을 움직여요. 상대 킹을 체크메이트하면 이겨요.' },
      { t: '말 움직이기', b: '말을 누르면 갈 수 있는 칸이 보여요. 상대 말이 있는 칸으로 가면 그 말을 잡아요.' },
      { t: '체크', b: '킹이 잡힐 위협을 받으면 체크예요. 체크를 막을 수 없으면 체크메이트로 끝나요.' },
      { t: '특수 수', b: '폰은 마지막 줄에서 더 강한 말로 바뀌어요. 킹과 룩이 한 번도 안 움직였으면 캐슬링을 할 수 있어요.' }
    ],
    othello: [
      { t: '오셀로란?', b: '흑과 백이 번갈아 돌을 놓아요. 상대 돌을 내 돌 사이에 끼우면 그 줄이 모두 내 돌로 뒤집혀요.' },
      { t: '어디에 둘 수 있나요?', b: '놓았을 때 상대 돌을 하나라도 뒤집을 수 있는 칸에만 둘 수 있어요. 금빛 점이 그 자리예요.' },
      { t: '둘 곳이 없으면', b: '뒤집을 곳이 없으면 한 번 쉬어요. 둘 다 놓을 곳이 없으면 판이 끝나고 돌이 더 많은 쪽이 이겨요.' },
      { t: '모서리가 최고', b: '모서리에 놓은 돌은 끝까지 뒤집히지 않는 안정돌이에요. 모서리와 가장자리부터 차지해 보세요.' }
    ]
  };
  function open(kind) {
    var steps = STEPS[kind]; if (!steps) return;
    var i = 0, prevLayer = document.getElementById('ruleLayer');
    if (prevLayer && prevLayer.parentNode) prevLayer.parentNode.removeChild(prevLayer);
    var layer = document.createElement('div'); layer.id = 'ruleLayer'; layer.className = 'rule-card';
    layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true');
    document.body.appendChild(layer);
    function onKey(e) { if (e.key === 'Escape') { close(); e.stopPropagation(); } }
    function close() { document.removeEventListener('keydown', onKey); if (layer.parentNode) layer.parentNode.removeChild(layer); }
    // 바깥(어두운 배경)을 누르면 닫는다
    layer.onclick = function (e) { if (e.target === layer) close(); };
    document.addEventListener('keydown', onKey);
    function draw() {
      var s = steps[i];
      layer.innerHTML = '<div class="rule-box"><div class="rule-head"><h2></h2><button type="button" class="rule-x" aria-label="닫기">✕</button></div><p></p><div class="rule-nav"><button type="button" class="quiet rule-skip">건너뛰기</button><button type="button" class="quiet rule-prev">이전</button><button type="button" class="pri rule-next">다음</button></div></div>';
      var box = layer.querySelector('.rule-box');
      box.querySelector('h2').textContent = s.t + '  ' + (i + 1) + '/' + steps.length;
      box.querySelector('p').textContent = s.b;
      var prev = box.querySelector('.rule-prev'), next = box.querySelector('.rule-next');
      prev.disabled = i === 0;
      next.textContent = i === steps.length - 1 ? '시작하기' : '다음';
      box.querySelector('.rule-x').onclick = close;
      box.querySelector('.rule-skip').onclick = close;
      prev.onclick = function () { if (i) { i--; draw(); } };
      next.onclick = function () { if (i < steps.length - 1) { i++; draw(); } else close(); };
    }
    draw();
  }
  function mount() {
    var id = window.GAME_ID;
    if (!STEPS[id]) return;
    var setup = document.getElementById(id === 'chess' ? 'setup' : id + 'Setup');
    if (!setup || setup.querySelector('.rule-open')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn ghost rule-open'; b.textContent = '규칙 배우기';
    b.onclick = function () { open(id); };
    var modes = setup.querySelector('.modes,#modeCards');
    if (modes) modes.appendChild(b); else setup.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 400); });
  else setTimeout(mount, 400);
  window.RulesTour = { open: open };
})();
