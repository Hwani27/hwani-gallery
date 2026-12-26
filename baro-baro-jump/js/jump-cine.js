/* 지금 바로 점프 — 실제 월드 인트로·엔딩 컷신 시범 (W1 · W3)
 *
 * index.html (ko) · en.html (en) 이 함께 부르는 독립 모듈. 게임 본체(jump-game.ko.js)는 아래 훅만 부릅니다.
 *   JCV.onStageStart(def)      — startStage 끝. 1-1 / 3-1 첫 진입이면 인트로 컷신 시작 (window.__noJumpCine=1 이면 건너뜀)
 *   JCV.tryEnding(def)         — tickClear 의 목표 도착(클리어 이펙트) 직후. 1-4 / 3-4 첫 클리어면 엔딩 컷신 시작:
 *                                true 를 돌려주면 게임 tickClear 는 c.phase="cine" 으로 멈추고, 컷신이 끝나면
 *                                이 모듈이 state="clear", c.phase="tally" 로 돌려놓아 기존 클리어 결과/다음 월드 흐름이 그대로 이어짐.
 *   JCV.tick()                 — state === "cine" 인 동안 게임 tick() 이 대신 호출 (60Hz 타임라인)
 *   JCV.frame(dt)              — placeCamera 직후 매 프레임 호출 (카메라 연출 + 포즈 오버라이드)
 *
 * 기존 씬·영웅(선택한 스킨 그대로)·카메라를 재사용하고 새 CanvasTexture / PointLight 는 만들지 않습니다.
 * 종료/스킵 시 cam.ov·state·입력 잠금·타이머를 모두 원래 자리로 돌려놓습니다.
 * 저장은 별도 키(ba_jumpcine_v1)만 써서 기존 ba_stages_v1(save.story 등) 과 겹치지 않습니다(둘 다 ba_ 접두사라 기록 내보내기에도 포함).
 *
 * 언어: jump-cine.js 안의 { ko, en, ja, zh-TW, es, pt } 6개 사전. document.documentElement.lang / ?lang=ja / window.__jumpCineLang 로 선택.
 *          확장(W2·W4·W5·WE·WS)용 경량 카메라 구도 헬퍼 4종: window.JCV.kit = { closeUp, heroLow, widePan, lookAtGoal }
 * 테스트 훅: window.__jumpCine(worldId, "intro"|"ending") — 월드(1|3)의 해당 컷신을 강제 재생(기록 안 함)
 *            window.__noJumpCine = 1 — 자동 재생 끔 · window.__jumpCineLang = "ja" | "en" | "ko" — 언어 강제
 *            window.__jumpCineHold = 1 — 타임라인 정지(스크린샷 캡처용, 해제하면 이어서 진행)
 */
(function () {
  "use strict";

  var CUT = 2.9;                 /* 컷 1개 길이(초) — 2컷 = 5.8초 */
  var TOTAL = CUT * 2;
  var LS_KEY = "ba_jumpcine_v1"; /* { "1-intro":1, ... } 별도 저장 키 */
  var CLS = "jc-cine";
  var BODY_CLS = "jc-cine-on";
  var CPS = 26;                  /* 자막 타자기 속도(글자/초) */

  /* ------------------------------------------------------------------ *
   *  언어
   * ------------------------------------------------------------------ */
  function normLang(v) {
    v = String(v || "").toLowerCase();
    if (v.indexOf("ja") === 0 || v.indexOf("jp") === 0) return "ja";
    if (v.indexOf("zh") === 0) return "zh-TW";
    if (v.indexOf("es") === 0) return "es";
    if (v.indexOf("pt") === 0) return "pt";
    if (v.indexOf("en") === 0) return "en";
    if (v.indexOf("ko") === 0) return "ko";
    return "";
  }
  function pickLang() {
    var a = "";
    try { if (window.__jumpCineLang) a = normLang(window.__jumpCineLang); } catch (e) {}
    if (a) return a;
    try {
      var q = String(location.search || "").match(/[?&](?:lang|hl)=([a-zA-Z_-]+)/);
      if (q) { a = normLang(q[1]); if (a) return a; }
    } catch (e) {}
    a = normLang(document.documentElement && document.documentElement.lang);
    if (a) return a;
    try { if (/\/en\.html?$/i.test(location.pathname)) return "en"; } catch (e) {}
    return "ko";
  }

  /* ------------------------------------------------------------------ *
   *  문구 (ko · en · ja · zh-TW · es · pt)
   * ------------------------------------------------------------------ */
  var TXT = {
    ko: {
      hero: "바로", skip: "건너뛰기",
      tag: { "1-intro": "WORLD 1 · 성 밖 들판", "1-ending": "WORLD 1 · 성 안 보스전", "3-intro": "WORLD 3 · 크레용 언덕", "3-ending": "WORLD 3 · 낙서 로봇의 놀이터" },
      lines: {
        "1-intro": ["달빛 가득한 성 밖 들판! 저 멀리 성이 보여!", "좋아, 성 안의 보스를 물리치러 출발!"],
        "1-ending": ["성 안 보스전 승리! 숲속의 왕을 되찾았어!", "다음은 불타는 황무지… 더 센 녀석이 기다리고 있어!"],
        "3-intro": ["온 세상이 크레용으로 그려졌어!", "낙서 로봇을 찾아 크레용 언덕을 넘어가자!"],
        "3-ending": ["낙서 로봇의 놀이터 정복! 크레용 나라를 되찾았어!", "저기 달이 보여… 다음은 우주다!"]
      }
    },
    en: {
      hero: "Baro", skip: "SKIP",
      tag: { "1-intro": "WORLD 1 · Moonlit Field", "1-ending": "WORLD 1 · Castle Boss", "3-intro": "WORLD 3 · Crayon Hill", "3-ending": "WORLD 3 · Doodle Robot's Playground" },
      lines: {
        "1-intro": ["Moonlit field outside the castle — the castle is right ahead!", "All right, let's go beat the boss inside!"],
        "1-ending": ["Castle boss defeated! The Forest King is back!", "Next up, the Blazing Wastes... something bigger is waiting!"],
        "3-intro": ["The whole world got drawn in crayon!", "Let's hop over Crayon Hill and find the Doodle Robot!"],
        "3-ending": ["Doodle Robot's playground cleared! Crayon Land is safe!", "Look, the moon is up... space is next!"]
      }
    },
    ja: {
      hero: "バロ", skip: "スキップ",
      tag: { "1-intro": "WORLD 1 · 城の外の野原", "1-ending": "WORLD 1 · 城の中のボス戦", "3-intro": "WORLD 3 · クレヨンの丘", "3-ending": "WORLD 3 · ラクガキロボットの遊び場" },
      lines: {
        "1-intro": ["月明かりの城の外の野原！向こうに城が見える！", "よし、城の中のボスを倒しに行こう！"],
        "1-ending": ["城の中のボスを倒した！森の王を救い出した！", "次は燃えさかる荒野…もっと強い奴が待ってる！"],
        "3-intro": ["世界じゅうがクレヨンで描かれちゃった！", "ラクガキロボットを探してクレヨンの丘をこえよう！"],
        "3-ending": ["ラクガキロボットの遊び場をクリア！クレヨンの国を取り戻した！", "あそこに月が見える…次は宇宙だ！"]
      }
    },
    "zh-TW": {
      hero: "巴羅", skip: "跳過",
      tag: { "1-intro": "WORLD 1 · 城堡外的原野", "1-ending": "WORLD 1 · 城堡內的頭目戰", "3-intro": "WORLD 3 · 蠟筆山丘", "3-ending": "WORLD 3 · 塗鴉機器人的遊樂場" },
      lines: {
        "1-intro": ["灑滿月光的城堡外原野！遠遠就能看到城堡！", "好，出發去打敗城堡裡的頭目！"],
        "1-ending": ["城堡內的頭目戰勝利！救回了森林之王！", "接下來是燃燒的荒地…還有更強的傢伙在等著！"],
        "3-intro": ["全世界都被蠟筆畫出來了！", "找到塗鴉機器人，翻過蠟筆山丘吧！"],
        "3-ending": ["征服了塗鴉機器人的遊樂場！奪回了蠟筆國度！", "看，那裡有月亮…接下來是宇宙！"]
      }
    },
    es: {
      hero: "Baro", skip: "SALTAR",
      tag: { "1-intro": "MUNDO 1 · Campos fuera del castillo", "1-ending": "MUNDO 1 · Jefe del castillo", "3-intro": "MUNDO 3 · Colina de Crayón", "3-ending": "MUNDO 3 · Parque del Robot Garabato" },
      lines: {
        "1-intro": ["¡Campos fuera del castillo bajo la luz de la luna! ¡El castillo se ve a lo lejos!", "¡Vamos, a vencer al jefe del castillo!"],
        "1-ending": ["¡Jefe del castillo vencido! ¡Recuperamos al Rey del Bosque!", "Ahora, los Páramos Ardientes… ¡algo más fuerte nos espera!"],
        "3-intro": ["¡El mundo entero está dibujado con crayones!", "¡Busquemos al Robot Garabato y crucemos la Colina de Crayón!"],
        "3-ending": ["¡Parque del Robot Garabato conquistado! ¡Recuperamos la tierra del crayón!", "Mira, ahí está la luna… ¡lo siguiente es el espacio!"]
      }
    },
    pt: {
      hero: "Baro", skip: "PULAR",
      tag: { "1-intro": "MUNDO 1 · Campos fora do castelo", "1-ending": "MUNDO 1 · Chefe do castelo", "3-intro": "MUNDO 3 · Colina de Giz", "3-ending": "MUNDO 3 · Parque do Robô Rabisco" },
      lines: {
        "1-intro": ["Campos fora do castelo sob o luar! O castelo aparece ao longe!", "Certo, vamos derrotar o chefe do castelo!"],
        "1-ending": ["Chefe do castelo derrotado! Recuperamos o Rei da Floresta!", "Agora, os Ermos em Chamas… algo mais forte nos espera!"],
        "3-intro": ["O mundo inteiro foi desenhado a giz!", "Vamos achar o Robô Rabisco e atravessar a Colina de Giz!"],
        "3-ending": ["Parque do Robô Rabisco conquistado! Recuperamos a terra do giz!", "Olha, a lua está ali… o próximo é o espaço!"]
      }
    }
  };

  /* ------------------------------------------------------------------ *
   *  저장 (별도 키)
   * ------------------------------------------------------------------ */
  function loadSeen() {
    try {
      var o = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      return o && typeof o === "object" ? o : {};
    } catch (e) { return {}; }
  }
  function markSeen(key) {
    try {
      var o = loadSeen();
      o[key] = 1;
      localStorage.setItem(LS_KEY, JSON.stringify(o));
    } catch (e) {}
  }
  function isSeen(key) { return !!loadSeen()[key]; }

  /* ------------------------------------------------------------------ *
   *  작은 수학 도우미
   * ------------------------------------------------------------------ */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(u) { return u * u * u * (u * (u * 6 - 15) + 10); } /* smootherstep */
  function mix3(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function aspectF(a) { return a >= 1 ? 1 : Math.min(1.42, Math.max(1.22, 0.62 / Math.max(0.3, a))); }
  function scaleAround(P0, T, f) { return [T[0] + (P0[0] - T[0]) * f, T[1] + (P0[1] - T[1]) * f, T[2] + (P0[2] - T[2]) * f]; }
  /* 점 pt 가 카메라(P→T) 화면에서 어느 ndc(-1..1) 에 보이는지. 영웅 프레임 맞춤용(세로 화면 대비책) */
  function ndcOf(P, T, pt, aspect, vfov) {
    var fx = T[0] - P[0], fy = T[1] - P[1], fz = T[2] - P[2];
    var fl = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    var rx = -fz, ry = 0, rz = fx;
    var rl = Math.sqrt(rx * rx + rz * rz) || 1; rx /= rl; rz /= rl;
    var ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
    var vx = pt[0] - P[0], vy = pt[1] - P[1], vz = pt[2] - P[2];
    var cx = vx * rx + vy * ry + vz * rz, cy = vx * ux + vy * uy + vz * uz, cz = vx * fx + vy * fy + vz * fz;
    if (cz <= 0.01) return [9, 9];
    var th = Math.tan((vfov || 36) * Math.PI / 360);
    return [cx / cz / (th * aspect), cy / cz / th];
  }
  /* 세로 화면: 목표점 주위로 카메라를 점점 뒤로 당겨 영웅(머리·중심)이 자막 위·화면 안에 남도록 한 값을 찾는다. 가로 화면은 항상 1 */
  function fitAspect(P0, T, aspect) {
    if (aspect >= 1) return 1;
    var f = aspectF(aspect), i, P, a, b;
    for (i = 0; i < 12; i++) {
      P = scaleAround(P0, T, f);
      a = ndcOf(P, T, [S.hx, S.hy + 0.55, 0], aspect, 36);
      b = ndcOf(P, T, [S.hx, S.hy + 1.02, 0], aspect, 36);
      if (Math.abs(a[0]) <= 0.62 && Math.abs(b[0]) <= 0.68 && a[1] > -0.4 && a[1] < 0.5 && b[1] < 0.78) return f;
      f *= 1.09;
    }
    return Math.min(f, 3.4);
  }
  function normWorld(v) {
    var s = String(v === undefined || v === null ? "" : v).toLowerCase().replace(/[^0-9]/g, "");
    if (s === "1") return 1;
    if (s === "3") return 3;
    return 0;
  }

  /* ------------------------------------------------------------------ *
   *  CineKit — 월드 확장(W2·W4·W5·WE·WS)에 그대로 쓰는 경량 카메라 구도 헬퍼 4종
   *
   *  각 헬퍼는 컷 하나의 카메라 값 { p0, p1, t0, t1, pose? } 만 돌려줍니다(THREE 객체·텍스처·조명 0개).
   *  p0→p1 = 카메라 위치가 흘러가는 곳, t0→t1 = 바라보는 곳. 좌표는 가로 화면 기준(월드 단위)이고
   *  세로 화면(390×844 등)은 frame() 이 aspectF 로 목표점 주위를 뒤로 당겨 구도를 맞춥니다.
   *    target / actor : [x, y] 또는 {x, y} (영웅이 선 자리. 보통 hx, hy)
   *    goalPos        : [x, y] 다음 목적지(성·깃발·다음 월드 방향 점)
   *    opts           : 모두 선택. d0/d1(카메라 거리), side0/side1(좌우 오프셋), h0/h1(높이 오프셋),
   *                     lookY0/lookY1·lookDx0/lookDx1(시선 오프셋), pose(포즈 이름) 등
   *
   *  1) closeUp(target, opts?)        — 주인공/스킨 표정·포즈 클로즈업 (부드러운 푸시인)
   *  2) heroLow(target, opts?)        — 보스전·월드 클리어 로우 앵글 환호 컷 (카메라가 낮아 영웅을 올려다봄)
   *  3) widePan(from, to, opts?)      — 들판·크레용 언덕 같은 월드 전경 팬 (from→to 로 시선이 흐르며 카메라가 뒤로 빠짐)
   *  4) lookAtGoal(actor, goalPos, opts?) — 주인공 뒤·옆에서 다음 목적지(성·다음 월드 방향)를 바라보는 시선 컷
   * ------------------------------------------------------------------ */
  var K = (function () {
    function X(t) { return typeof t === "number" ? t : Array.isArray(t) ? +t[0] : +(t && t.x) || 0; }
    function Y(t) { return typeof t === "number" ? t : Array.isArray(t) ? +t[1] : +(t && t.y) || 0; }
    function num(v, d) { return typeof v === "number" && isFinite(v) ? v : d; }
    function shot(p0, p1, t0, t1, pose) {
      var o = { p0: p0, p1: p1, t0: t0, t1: t1 };
      if (pose) o.pose = pose;
      return o;
    }

    /* 1) closeUp(target, opts?) */
    function closeUp(target, opts) {
      var x = X(target), y = Y(target), o = opts || {};
      var d0 = num(o.d0, 4.8), d1 = num(o.d1, 3.9);
      var s0 = num(o.side0, -0.9), s1 = num(o.side1, 0.5);
      var h0 = num(o.h0, 1.1), h1 = num(o.h1, 1.15);
      var ly0 = num(o.lookY0, 0.86), ly1 = num(o.lookY1, 0.96);
      var lx0 = num(o.lookDx0, 0), lx1 = num(o.lookDx1, 0);
      return shot([x + s0, y + h0, d0], [x + s1, y + h1, d1], [x + lx0, y + ly0, 0], [x + lx1, y + ly1, 0], o.pose);
    }

    /* 2) heroLow(target, opts?) */
    function heroLow(target, opts) {
      var x = X(target), y = Y(target), o = opts || {};
      var d0 = num(o.d0, 4.8), d1 = num(o.d1, 4.1);
      var s0 = num(o.side0, -0.8), s1 = num(o.side1, 0.5);
      var h0 = num(o.h0, 0.64), h1 = num(o.h1, 0.78);
      var ly0 = num(o.lookY0, 0.98), ly1 = num(o.lookY1, 1.22);
      var lx = num(o.lookDx, 0);
      return shot([x + s0, y + h0, d0], [x + s1, y + h1, d1], [x + lx, y + ly0, 0], [x + lx, y + ly1, 0], o.pose);
    }

    /* 3) widePan(from, to, opts?) */
    function widePan(from, to, opts) {
      var fx = X(from), fy = Y(from), gx = X(to), gy = Y(to), o = opts || {};
      var d0 = num(o.d0, 4.7), d1 = num(o.d1, 7.8);
      var s0 = num(o.side0, -1.2), s1 = num(o.side1, -0.3);
      var h0 = num(o.h0, 0.25), h1 = num(o.h1, 0.6);
      return shot([fx + s0, fy + h0, d0], [gx + s1, gy + h1, d1], [fx, fy, 0], [gx, gy, 0], o.pose);
    }

    /* 4) lookAtGoal(actor, goalPos, opts?) */
    function lookAtGoal(actor, goalPos, opts) {
      var ax = X(actor), ay = Y(actor), gx = X(goalPos), gy = Y(goalPos), o = opts || {};
      var k0 = num(o.k0, 0.42);
      var hy0 = ay + num(o.lookY, 0.87);
      var d0 = num(o.d0, 5.0), d1 = num(o.d1, 7.4);
      var s0 = num(o.side0, 0.1), s1 = num(o.side1, 0.3);
      var h0 = num(o.h0, 1.45), r1 = num(o.rise1, 0.45);
      var t0 = [ax + (gx - ax) * k0, hy0 + (gy - hy0) * k0, 0];
      var t1 = [gx, gy, 0];
      return shot([ax + s0, ay + h0, d0], [gx + s1, gy + r1, d1], t0, t1, o.pose);
    }

    return { closeUp: closeUp, heroLow: heroLow, widePan: widePan, lookAtGoal: lookAtGoal };
  })();

  /* ------------------------------------------------------------------ *
   *  무대별 카메라 연출표 — W1·W3 시범. hx,hy = 영웅이 선 자리.
   *  확장 예시: W2 인트로는 K.widePan(불탄 들판 → 요새), W4 엔딩은 K.heroLow + 커스텀 틸트업 등.
   * ------------------------------------------------------------------ */
  function buildScene(key, hx, hy) {
    var D = {
      "1-intro": {
        cuts: [
          /* 달빛 들판에 선 영웅으로 부드러운 줌인 */
          K.closeUp([hx, hy], { pose: "ready", d0: 6.8, d1: 4.0, side0: -2.3, side1: -0.8, h0: 1.75, h1: 1.08, lookY0: 1.15, lookY1: 0.78, lookDx0: 0.85, lookDx1: 0.35 }),
          /* 성·깃발 쪽으로 넓게 팬 — 들뜬 점프 */
          K.widePan([hx + 1.5, hy + 1.10], [hx + 2.0, hy + 1.45], { pose: "hop", side0: -1.2, side1: -0.3, h0: 0.25, h1: 0.6, d0: 4.7, d1: 7.6 })
        ],
        jumps: [{ at: CUT + 0.10, v: 0.275 }, { at: CUT + 1.35, v: 0.28 }]
      },
      "1-ending": {
        cuts: [
          /* 승리 후 로우 앵글 환호 점프 */
          K.heroLow([hx, hy], { pose: "cheer" }),
          /* 성 밖(다음 여정 불타는 황무지 방향)을 바라보는 여운 */
          K.lookAtGoal([hx, hy], [hx + 1.2, hy + 1.4], { pose: "proclaim" })
        ],
        jumps: [{ at: 0.10, v: 0.25 }, { at: 1.35, v: 0.26 }]
      },
      "3-intro": {
        cuts: [
          /* 크레용 언덕 — 놀란 듯 두리번 클로즈업 */
          K.closeUp([hx, hy], { pose: "lookAround", d0: 4.3, d1: 4.5, side0: -0.6, side1: 0.7, h0: 1.15, h1: 1.2, lookY0: 0.85, lookY1: 0.85, lookDx1: 0.1 }),
          /* 종이 구름·알록달록 언덕 전경 팬 + 점프 포즈 */
          K.widePan([hx + 1.5, hy + 1.10], [hx + 2.1, hy + 1.50], { pose: "hop", side0: -0.8, side1: -0.3, h0: 0.30, h1: 0.75, d0: 4.9, d1: 8.2 })
        ],
        jumps: [{ at: 0.55, v: 0.17 }, { at: CUT + 0.15, v: 0.29 }, { at: CUT + 1.50, v: 0.26 }]
      },
      "3-ending": {
        cuts: [
          /* 낙서 로봇 놀이터 정복 후 깡충 환호 */
          K.heroLow([hx, hy], { pose: "cheer" }),
          /* 고개를 들어 크레용 하늘/달을 올려다보는 예고 컷 (커스텀 틸트업 — 영웅은 자막 왼쪽에 서고 위로 하늘이 열림) */
          { pose: "lookUp", p0: [hx + 0.75, hy + 0.35, 5.40], p1: [hx + 0.70, hy + 0.20, 5.00], t0: [hx + 0.90, hy + 1.05, 0], t1: [hx + 1.20, hy + 1.20, 0] }
        ],
        jumps: [{ at: 0.10, v: 0.25 }, { at: 1.35, v: 0.26 }]
      }
    };
    return D[key] || null;
  }

  /* ------------------------------------------------------------------ *
   *  상태
   * ------------------------------------------------------------------ */
  var S = {
    on: false, ended: false, forcing: false,
    world: 0, kind: "", key: "", lang: "ko",
    t: 0, cutIdx: 0, cutT: 0,
    sc: null, floorY: 2, hx: 0, hy: 0,
    jumps: [], shown: -1,
    forced: false, resume: null,
    els: null
  };

  /* ------------------------------------------------------------------ *
   *  오버레이 CSS (한 번만 주입)
   * ------------------------------------------------------------------ */
  var CSS = [
    "#jcWrap{position:absolute;inset:0;z-index:12;pointer-events:auto;font-family:'Pretendard','Segoe UI',system-ui,-apple-system,sans-serif;color:#fff;opacity:0;transition:opacity .2s ease;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;--jclb:clamp(52px,8.6%,86px);}",
    "#jcWrap.on{opacity:1;}",
    "#jcWrap .jc-lb{position:absolute;left:0;right:0;height:0;background:#05040b;transition:height .34s cubic-bezier(.2,.8,.2,1);pointer-events:none;z-index:1;}",
    "#jcWrap .jc-lb.t{top:0;background:linear-gradient(180deg,#05040b 0%,rgba(5,4,11,.94) 100%);box-shadow:0 2px 16px rgba(0,0,0,.5);}",
    "#jcWrap .jc-lb.b{bottom:0;background:linear-gradient(0deg,#05040b 0%,rgba(5,4,11,.94) 100%);box-shadow:0 -2px 16px rgba(0,0,0,.5);}",
    "#jcWrap.on .jc-lb{height:var(--jclb);}",
    "#jcWrap .jc-tag{position:absolute;left:calc(14px + env(safe-area-inset-left,0px));top:calc(env(safe-area-inset-top,0px) + 10px);height:40px;display:flex;align-items:center;gap:7px;max-width:calc(100% - 150px);z-index:2;pointer-events:none;}",
    "#jcWrap .jc-tag i{font-style:normal;color:#ffd86a;font-size:10px;text-shadow:0 0 8px rgba(255,200,80,.8);}",
    "#jcWrap .jc-tag span{font:800 12px/1 'Pretendard','Segoe UI',system-ui,sans-serif;letter-spacing:.09em;color:#ffe9b8;text-shadow:0 1px 4px rgba(0,0,0,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
    "#jcWrap .jc-skip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 5px);right:calc(10px + env(safe-area-inset-right,0px));z-index:3;display:flex;align-items:center;justify-content:center;gap:5px;min-width:44px;height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:rgba(20,16,34,.6);color:#fff;font:800 13px/1 'Pretendard','Segoe UI',system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;touch-action:manipulation;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 4px 14px rgba(0,0,0,.4);}",
    "#jcWrap .jc-skip b{font-weight:900;color:#ffe08a;letter-spacing:-1px;}",
    "#jcWrap .jc-skip:active{transform:scale(.95);}",
    "#jcWrap .jc-cap{position:absolute;left:50%;bottom:calc(var(--jclb) + env(safe-area-inset-bottom,0px) + 12px);transform:translate(-50%,12px) scale(.97);display:flex;align-items:flex-end;gap:9px;width:max-content;max-width:calc(100% - 20px);opacity:0;transition:opacity .2s ease,transform .26s cubic-bezier(.2,.9,.3,1.15);pointer-events:none;z-index:2;}",
    "#jcWrap .jc-cap.on{opacity:1;transform:translate(-50%,0) scale(1);}",
    "#jcWrap .jc-av{flex:0 0 auto;width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:25px;line-height:1;background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(24,18,48,.82));border:2px solid rgba(255,230,160,.92);box-shadow:0 6px 18px rgba(0,0,0,.45);}",
    "#jcWrap .jc-bub{position:relative;flex:0 1 auto;min-width:0;background:rgba(14,10,26,.88);border:1.5px solid rgba(255,230,160,.78);border-radius:16px;padding:8px 14px 10px;box-shadow:0 8px 24px rgba(0,0,0,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}",
    "#jcWrap .jc-bub:before{content:'';position:absolute;left:-8px;bottom:14px;width:12px;height:12px;background:rgba(14,10,26,.88);border-left:1.5px solid rgba(255,230,160,.78);border-bottom:1.5px solid rgba(255,230,160,.78);transform:rotate(45deg);border-bottom-left-radius:3px;}",
    "#jcWrap .jc-nm{display:inline-block;font:900 12px/1 'Pretendard','Segoe UI',system-ui,sans-serif;color:#1a1024;background:linear-gradient(180deg,#ffe58a,#f3bd42);padding:4px 10px 3px;border-radius:999px;margin-bottom:5px;letter-spacing:.02em;white-space:nowrap;}",
    "#jcWrap .jc-txt{font:700 clamp(15px,1.75vw,20px)/1.45 'Pretendard','Segoe UI',system-ui,sans-serif;color:#fff;word-break:keep-all;overflow-wrap:break-word;text-wrap:balance;text-shadow:0 1px 3px rgba(0,0,0,.5);min-height:1.45em;}",
    "#jcWrap .jc-wipe{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4;}",
    "@media (max-width:420px){#jcWrap .jc-tag span{font-size:11px;letter-spacing:.06em;}#jcWrap .jc-av{width:42px;height:42px;font-size:22px;border-radius:13px;}#jcWrap .jc-bub{padding:7px 12px 9px;}#jcWrap .jc-txt{font-size:15px;line-height:1.42;}#jcWrap .jc-skip{padding:0 12px;font-size:12.5px;}}",
    "@media (max-height:460px){#jcWrap{--jclb:52px;}#jcWrap .jc-cap{bottom:calc(var(--jclb) + 6px);}#jcWrap .jc-txt{font-size:15px;}}",
    "#blockaction.jc-cine #baHud,#blockaction.jc-cine #baPad,#blockaction.jc-cine #baPadX,#blockaction.jc-cine #baBoss,#blockaction.jc-cine #baCoach,#blockaction.jc-cine #baMsg,#blockaction.jc-cine #baDlg,#blockaction.jc-cine #baLB,#blockaction.jc-cine #baSkip,#blockaction.jc-cine #baFR,#blockaction.jc-cine #baSpeed5,#blockaction.jc-cine #baGqRow{display:none !important;}",
    "body.jc-cine-on #gqBtn,body.jc-cine-on #gqToast,body.jc-cine-on #view7Btn,body.jc-cine-on #view7Pop,body.jc-cine-on #lang7,body.jc-cine-on #mapNav7{display:none !important;}"
  ].join("\n");

  function ensureUI() {
    if (S.els && S.els.wrap && S.els.wrap.parentNode) return S.els;
    var root = document.getElementById("blockaction");
    if (!root) return null;
    if (!document.getElementById("jcCss")) {
      var st = document.createElement("style");
      st.id = "jcCss";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var old = document.getElementById("jcWrap");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var wrap = document.createElement("div");
    wrap.id = "jcWrap";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-live", "polite");
    wrap.innerHTML =
      '<div class="jc-lb t"></div><div class="jc-lb b"></div>' +
      '<div class="jc-tag"><i>◆</i><span></span></div>' +
      '<button type="button" class="jc-skip" aria-label="skip"><span class="lbl"></span><b>▸▸</b></button>' +
      '<div class="jc-cap"><div class="jc-av"></div><div class="jc-bub"><div class="jc-nm"></div><div class="jc-txt"></div></div></div>' +
      '<div class="jc-wipe"></div>';
    root.appendChild(wrap);
    var els = {
      wrap: wrap,
      tag: wrap.querySelector(".jc-tag span"),
      skip: wrap.querySelector(".jc-skip"),
      skipLbl: wrap.querySelector(".jc-skip .lbl"),
      cap: wrap.querySelector(".jc-cap"),
      av: wrap.querySelector(".jc-av"),
      nm: wrap.querySelector(".jc-nm"),
      txt: wrap.querySelector(".jc-txt"),
      wipe: wrap.querySelector(".jc-wipe")
    };
    wrap.addEventListener("pointerdown", function (ev) {
      if (!S.on) return;
      if (ev.cancelable) ev.preventDefault();
      end(true);
    }, { passive: false });
    wrap.addEventListener("click", function (ev) { ev.stopPropagation(); }, true);
    if (!ensureUI._keys) {
      ensureUI._keys = true;
      window.addEventListener("keydown", function (ev) {
        if (!S.on) return;
        var c = ev.code || ev.key;
        if (c === "Escape" || c === "Esc" || c === "Enter" || c === "NumpadEnter" || c === "Space") {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          end(true);
        }
      }, true);
    }
    S.els = els;
    return els;
  }

  function setLine(idx) {
    var E = S.els;
    if (!E || !S.sc) return;
    var TX = TXT[S.lang] || TXT.ko;
    var lines = TX.lines[S.key] || [];
    var text = lines[idx] || "";
    E.txt.textContent = "";
    S.shown = -1;
    E.cap.classList.remove("on");
    /* 다음 프레임에 다시 켜서 슬라이드-인 */
    requestAnimationFrame(function () {
      if (!S.on || S.cutIdx !== idx) return;
      E.cap.classList.add("on");
    });
  }

  function typeLine() {
    var E = S.els;
    if (!E || !S.sc) return;
    var TX = TXT[S.lang] || TXT.ko;
    var lines = TX.lines[S.key] || [];
    var text = lines[S.cutIdx] || "";
    var n = clamp(Math.floor((S.cutT - 0.14) * CPS), 0, text.length);
    if (n !== S.shown) {
      S.shown = n;
      E.txt.textContent = text.slice(0, n);
    }
  }

  function wipeFlash(strength) {
    var E = S.els;
    if (!E || !E.wipe) return;
    var w = E.wipe;
    w.style.transition = "none";
    w.style.opacity = String(strength === undefined ? 0.8 : strength);
    void w.offsetWidth;
    w.style.transition = "opacity .34s ease-out";
    w.style.opacity = "0";
  }

  function hideGameIntroUI() {
    try {
      var bm = document.getElementById("baMsg");
      if (bm) bm.classList.remove("show");
      var t = document.getElementById("tc53");
      if (t) { t.classList.remove("show"); t.style.display = "none"; }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ *
   *  시작 / 종료
   * ------------------------------------------------------------------ */
  function start(world, kind, opts) {
    opts = opts || {};
    var H = window.JCVHost;
    if (!H || !H.camera || !H.getL) return false;
    var L = H.getL();
    if (!L || !L.def) return false;
    if (S.on) end(true, true);
    var key = world + "-" + kind;
    var pl0 = H.getPl();
    var hx = pl0.x, floorY = pl0.y, gy;
    if (kind === "intro") {
      hx = (L.start && L.start[0] !== undefined) ? L.start[0] : pl0.x;
      gy = H.groundBelow(hx, 6);
      floorY = (gy !== null && gy > -6) ? gy : ((L.start && L.start[1]) || pl0.y);
      H.setHero(hx, floorY, 1);
    } else {
      hx = (L.goal && L.goal.x !== undefined) ? L.goal.x - 0.32 : pl0.x;
      gy = H.groundBelow(hx, 8);
      floorY = (gy !== null && gy > -6) ? gy : pl0.y;
      H.setHero(hx, floorY, 1);
    }
    var sc = buildScene(key, hx, floorY);
    if (!sc) return false;

    S.on = true; S.ended = false;
    S.world = world; S.kind = kind; S.key = key;
    S.lang = pickLang();
    S.t = 0; S.cutIdx = 0; S.cutT = 0;
    S.sc = sc; S.hx = hx; S.hy = floorY; S.floorY = floorY;
    S.jumps = (sc.jumps || []).map(function (j) { return { at: j.at, v: j.v, done: false }; });
    S.forced = !!opts.forced;
    S.resume = opts.resume || null;

    try { H.releaseKeys(); } catch (e) {}
    try { H.hideOverlays(); } catch (e) {}
    hideGameIntroUI();
    try { document.getElementById("blockaction").classList.add(CLS); } catch (e) {}
    try { document.body.classList.add(BODY_CLS); } catch (e) {}

    var E = ensureUI();
    var TX = TXT[S.lang] || TXT.ko;
    if (E) {
      E.tag.textContent = TX.tag[key] || "";
      E.skipLbl.textContent = TX.skip;
      E.skip.setAttribute("aria-label", TX.skip);
      var si = H.skinInfo ? H.skinInfo() : null;
      E.av.textContent = (si && si.ic) || "🌟";
      E.nm.textContent = TX.hero;
      E.txt.textContent = "";
      E.cap.classList.remove("on");
      E.wrap.classList.add("on");
    }
    /* 게임 상태 → 컷신 전용 상태. 카메라/조명 추적용 앵커는 첫 컷 기준으로. */
    H.setState("cine");
    try { H.setCamOv({ x: (sc.cuts[0].p0[0] + sc.cuts[0].t0[0]) / 2, y: sc.cuts[0].t0[1], d: Math.max(4, sc.cuts[0].p0[2]) }); } catch (e) {}
    if (kind === "intro") { try { H.bgmStage && H.bgmStage(); } catch (e) {} }
    setLine(0);
    S.shown = -1;
    return true;
  }

  function end(skipped, silent) {
    if (!S.on || S.ended) return;
    S.ended = true; S.on = false;
    var H = window.JCVHost;
    var kind = S.kind, forced = S.forced, key = S.key;
    var E = S.els;
    try {
      if (E) { E.wrap.classList.remove("on"); E.cap.classList.remove("on"); }
    } catch (e) {}
    try { document.getElementById("blockaction").classList.remove(CLS); } catch (e) {}
    try { document.body.classList.remove(BODY_CLS); } catch (e) {}
    try { H && H.setCamOv(null); } catch (e) {}
    if (!forced) markSeen(key);

    if (H) {
      try { H.releaseKeys(); } catch (e) {}
      var G = H.getG ? H.getG() : null;
      if (kind === "ending" && !forced) {
        /* 기존 클리어 흐름으로 곧장 복귀: 남은 시간 보너스 집계(tally) → finishClear → 결과/다음 월드 화면 */
        try { if (G && G.clr) { G.clr.phase = "tally"; G.clr.t = 0; } } catch (e) {}
        try { H.setState("clear"); } catch (e) {}
        try { H.placeCamera(true); } catch (e) {}
      } else {
        try { H.setState("play"); } catch (e) {}
        try { if (G) G.introT = 0; } catch (e) {}
        try { window.__skip7 = false; } catch (e) {}
        try { H.placeCamera(true); } catch (e) {}
      }
      if (typeof S.resume === "function") {
        var cb = S.resume; S.resume = null;
        try { cb(skipped ? "skip" : "end"); } catch (e) {}
      }
    }
    S.resume = null;
    S.sc = null;
    S.jumps = [];
    S.cutIdx = 0; S.cutT = 0; S.t = 0;
    S.shown = -1;
  }

  /* ------------------------------------------------------------------ *
   *  tick (60Hz, 게임 tick 대신)
   * ------------------------------------------------------------------ */
  function updateHero() {
    var H = window.JCVHost;
    if (!H) return;
    var pl = H.getPl();
    if (!pl) return;
    var i, j;
    for (i = 0; i < S.jumps.length; i++) {
      j = S.jumps[i];
      if (!j.done && S.t >= j.at) {
        j.done = true;
        if (pl.ground) {
          pl.vy = j.v;
          pl.ground = false;
          pl.jumping = true;
          pl.coy = 0;
        }
      }
    }
    if (!pl.ground) {
      pl.vy = Math.max(-0.36, pl.vy - 0.028);
      pl.y += pl.vy;
      if (pl.y <= S.floorY) {
        pl.y = S.floorY;
        pl.vy = 0;
        pl.ground = true;
        try { H.dust && H.dust(S.hx, S.floorY); } catch (e) {}
      }
    } else {
      pl.vy = 0;
      pl.y = S.floorY;
    }
    pl.vx = 0;
    pl.face = 1;
  }

  function tick() {
    if (!S.on || !S.sc) return;
    if (window.__jumpCineHold) return; /* 테스트용: 타임라인을 멈춰 정확한 순간을 캡처 */
    var dt = 1 / 60;
    S.t += dt;
    S.cutT += dt;
    var idx = S.t >= CUT ? 1 : 0;
    if (idx !== S.cutIdx) {
      S.cutIdx = idx;
      S.cutT = Math.max(0, S.t - idx * CUT);
      wipeFlash(0.82);
      try { window.JCVHost && window.JCVHost.flash && window.JCVHost.flash(0.35); } catch (e) {}
      setLine(idx);
      if (idx === 1) {
        try { window.JCVHost && window.JCVHost.sfx && window.JCVHost.sfx("jump"); } catch (e) {}
      }
    }
    updateHero();
    typeLine();
    /* 게임 쪽 조명·그림자·안개가 컷신 화면을 따라오도록 cam.ov 앵커 갱신 */
    try {
      var H = window.JCVHost;
      var cut = S.sc.cuts[S.cutIdx];
      var u = clamp(S.cutT / CUT, 0, 1), e = ease(u);
      var P = mix3(cut.p0, cut.p1, e), T = mix3(cut.t0, cut.t1, e);
      var asp = (H.camera && H.camera.aspect) || 1.78;
      var af = fitAspect(P, T, asp);
      if (af !== 1) P = scaleAround(P, T, af);
      var ddx = P[0] - T[0], ddy = P[1] - T[1], ddz = P[2] - T[2];
      H.setCamOv({ x: (P[0] + T[0]) / 2, y: T[1], d: Math.max(4, Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz)) });
    } catch (e) {}
    if (S.t >= TOTAL) end(false);
  }

  /* ------------------------------------------------------------------ *
   *  포즈 오버라이드 (animHero 뒤, 렌더 직전에 덮어씀)
   * ------------------------------------------------------------------ */
  function poseFrame(cut, u, t) {
    var H = window.JCVHost;
    if (!H) return;
    var player = H.getPlayer && H.getPlayer();
    var pl = H.getPl && H.getPl();
    if (!player || !pl) return;
    var ud = player.userData || {};
    var lim = ud.limbs, model = ud.model;
    if (!lim || !lim.armL || !lim.armR) return;
    var pose = cut.pose, air = !pl.ground, w;
    if (pose === "ready") {
      lim.head.rotation.y = 0.16;
      lim.head.rotation.x = -0.08;
      lim.body.rotation.x = 0.05 + Math.sin(t * 2.2) * 0.012;
      lim.armL.rotation.x = -0.28 + Math.sin(t * 2.2) * 0.03;
      lim.armR.rotation.x = -0.28 - Math.sin(t * 2.2) * 0.03;
    } else if (pose === "hop") {
      if (air) {
        lim.armL.rotation.x = -2.45; lim.armR.rotation.x = -2.45;
        lim.armL.rotation.z = -0.32; lim.armR.rotation.z = 0.32;
        lim.legL.rotation.x = -0.75; lim.legR.rotation.x = 0.55;
        lim.head.rotation.x = -0.14;
      } else {
        lim.head.rotation.y = 0.14;
      }
    } else if (pose === "cheer") {
      w = Math.sin(t * 13);
      lim.armL.rotation.x = -2.5 - 0.14 * w; lim.armR.rotation.x = -2.5 + 0.14 * w;
      lim.armL.rotation.z = -0.42; lim.armR.rotation.z = 0.42;
      lim.body.rotation.x = -0.07;
      lim.head.rotation.x = -0.12;
      lim.head.rotation.y = 0;
      if (air) { lim.legL.rotation.x = -0.55; lim.legR.rotation.x = 0.5; }
    } else if (pose === "proclaim") {
      w = Math.sin(t * 9);
      if (model) model.rotation.y = 0.34;
      lim.armR.rotation.x = -2.35 + 0.1 * w; lim.armR.rotation.z = 0.42;
      lim.armL.rotation.x = 0.25; lim.armL.rotation.z = -0.25;
      lim.head.rotation.x = -0.08; lim.head.rotation.y = 0.12;
      lim.body.rotation.x = -0.04 + 0.015 * w;
    } else if (pose === "lookAround") {
      w = Math.sin(u * Math.PI * 3.0);
      if (model) model.rotation.y = 0.45 * w;
      lim.head.rotation.y = 0.5 * w;
      lim.head.rotation.x = -0.06;
      lim.armL.rotation.x = -0.78; lim.armR.rotation.x = -0.78;
      lim.armL.rotation.z = -0.36; lim.armR.rotation.z = 0.36;
      lim.body.rotation.x = 0.02;
      if (air) { lim.legL.rotation.x = -0.5; lim.legR.rotation.x = 0.45; }
    } else if (pose === "lookUp") {
      if (model) model.rotation.y = 0.3;
      lim.head.rotation.x = -0.62 - 0.05 * Math.sin(t * 4);
      lim.head.rotation.y = 0;
      lim.armR.rotation.x = -2.95 + Math.sin(t * 6) * 0.05; lim.armR.rotation.z = 0.18;
      lim.armL.rotation.x = 0.2; lim.armL.rotation.z = -0.2;
      lim.body.rotation.x = -0.12;
    }
  }

  /* ------------------------------------------------------------------ *
   *  frame (placeCamera 직후, 렌더 직전 — 실제 3D 카메라 연출)
   * ------------------------------------------------------------------ */
  function frame(dt) {
    if (!S.on || !S.sc) return;
    var H = window.JCVHost;
    if (!H || !H.camera || !H.getPlayer) return;
    var camera = H.camera;
    var player = H.getPlayer();
    var cut = S.sc.cuts[S.cutIdx];
    if (!cut) return;
    var u = clamp(S.cutT / CUT, 0, 1), e = ease(u);
    var P = mix3(cut.p0, cut.p1, e), T = mix3(cut.t0, cut.t1, e);
    /* 손맛용 아주 작은 흔들림 */
    P[0] += Math.sin(S.t * 1.35) * 0.022;
    P[1] += Math.sin(S.t * 1.7 + 0.6) * 0.018;
    var f = fitAspect(P, T, camera.aspect || 1);
    if (f !== 1) P = scaleAround(P, T, f);
    camera.position.set(P[0], P[1], P[2]);
    camera.lookAt(T[0], T[1], T[2]);
    /* 끝나기 직전 0.14초 살짝 줌아웃(다음 화면으로 넘어가는 숨) */
    poseFrame(cut, u, S.t);
    void player;
  }

  /* ------------------------------------------------------------------ *
   *  게임 본체 훅
   * ------------------------------------------------------------------ */
  function onStageStart(def) {
    if (!def || S.on || S.forcing) return;
    if (window.__noJumpCine) return;
    var id = String(def.id || "");
    var world = id === "1-1" ? 1 : id === "3-1" ? 3 : 0;
    if (!world) return;
    var key = world + "-intro";
    if (isSeen(key)) return;
    if (!window.JCVHost) return;
    start(world, "intro", {});
  }

  function tryEnding(def) {
    if (!def || S.on) return false;
    if (window.__noJumpCine) return false;
    var id = String(def.id || "");
    var world = id === "1-4" ? 1 : id === "3-4" ? 3 : 0;
    if (!world) return false;
    var key = world + "-ending";
    if (isSeen(key)) return false;
    if (!window.JCVHost) return false;
    return start(world, "ending", {});
  }

  /* 테스트·재시청용 강제 재생: 무대부터 맞춰 준 뒤 기록 없이 재생 */
  function forcePlay(worldId, kind) {
    var w = normWorld(worldId);
    if (!w) return false;
    var k = String(kind || "intro").toLowerCase() === "ending" ? "ending" : "intro";
    var H = window.JCVHost;
    if (!H || !H.camera) return false;
    if (S.on) end(true, true);
    var need = w === 1 ? (k === "intro" ? "1-1" : "1-4") : (k === "intro" ? "3-1" : "3-4");
    var curId = "", st = "";
    try { var L = H.getL(); curId = (L && L.def && L.def.id) || ""; } catch (e) {}
    try { st = H.getState(); } catch (e) {}
    var needLoad = curId !== need || st === "select" || st === "map" || st === "cut" || st === "boot";
    if (needLoad) {
      var idx = H.stageIdxOf ? H.stageIdxOf(need) : -1;
      if (idx < 0) return false;
      S.forcing = true;
      try { H.newRun(idx); } catch (e) {}
      S.forcing = false;
    }
    return start(w, k, { forced: true });
  }

  window.JCV = {
    onStageStart: onStageStart,
    tryEnding: tryEnding,
    tick: tick,
    frame: frame,
    isOn: function () { return S.on; },
    info: function () {
      return { on: S.on, key: S.key, t: S.t, cut: S.cutIdx, cutT: S.cutT, lang: S.lang, forced: S.forced, seen: loadSeen() };
    }
  };
  /* 확장(W2·W4·W5·WE·WS)에서 다시 쓰는 구도 헬퍼 4종: closeUp · heroLow · widePan · lookAtGoal */
  window.JCV.kit = K;
  window.__jumpCineKit = K;
  window.__jumpCine = forcePlay;
})();
