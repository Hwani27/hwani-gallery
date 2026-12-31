# CrazyGames 패키징 도구 (《지금 바로 점프!》 · 《지금 바로 쏴!》 · 《별자국》 Basic)

원본 웹 갤러리 폴더(`baro-baro-jump/`, `shoot-right-now/`, `byeoljaguk/`)는 건드리지 않고,
CrazyGames 제출용 사본만 `dist-crazygames/` 에 만든다(git 무시).

```bash
node tools/crazygames-pack.mjs              # 세 게임 dist + zip 생성
node tools/cg-preflight.mjs                 # 자동 점검 (실패 시 exit 1)
node tools/cg-star-audit.mjs                # 별자국 용량·구성·상표권/도박성·구역 표기 점검표 (dist-crazygames/byeoljaguk-audit.md)
node tools/crazygames-pack.mjs --game star  # 한 게임만 (jump | shoot | star)
node tools/crazygames-pack.mjs --game jump  # 한 게임만
```

1단계(PR #492)에서 점프·쏴 패키저·SDK v3 어댑터·preflight 를 만들었고,
2단계에서 **《별자국》** 을 같은 구조로 더했다. 게임 정의는 `tools/crazygames-pack.mjs` 의 `GAMES.star`.

## 산출물

| 게임 | dist | zip (루트에 index.html) |
|---|---|---|
| 점프 | `dist-crazygames/baro-baro-jump/` | `dist-crazygames/baro-baro-jump.zip` |
| 쏴 | `dist-crazygames/shoot-right-now/` | `dist-crazygames/shoot-right-now.zip` |
| 별자국 | `dist-crazygames/byeoljaguk/` | `dist-crazygames/byeoljaguk.zip` |

점프·쏴 zip 안 구성: `index.html`(영문판) · `ko.html`(한국어 보조) · `crazygames-adapter.js` · `privacy.html` + 게임 자산.
별자국 zip 안 구성: `index.html`(한국어 기본 + 기기 언어 부팅, 비한국어는 영어 청크) · `crazygames-adapter.js` ·
`privacy.html`(CrazyGames SDK 용 짧은 방침) · `licenses.txt` · 게임 자산.

## 파일

- `tools/crazygames-adapter.js` — 공통 어댑터(SDK v3 `loadingStart/Stop`, `gameplayStart/Stop`, `requestAd('midgame'|'rewarded')`,
  `muteAudio`, `data`, `adblock`, `banner`). `window.CG_PORTAL_CONFIG` 로 게임별 드라이버를 켠다.
  - 점프: `window.CGToss` 셰임(`inToss:false`) · `window.GC7` 최소 셰임(기록 공유) · 상태 `window.__baApp.state()`
  - 쏴: `window.MGAds` 구현(기존 `ads.js` 대체) · 상태 `window.MG.state`
  - 별자국: DOM 상태(`#boot` = 로딩 · `html[data-screen="home"]` 또는 `.arcade-play/.minirace/.story-scene` = 플레이,
    그 밖 = 메뉴)을 `watchState` 150ms 폴링으로 SDK 이벤트에 연결. 음소거는 게임 설정과 별개로
    **`AudioContext` 래퍼(컨텍스트 추적·`resume()` 차단·`suspend()`) + `HTMLMediaElement.play()` 차단**으로 처리한다
    (어댑터가 게임 스크립트보다 먼저 실행되므로 가능). 저장은 `byeoljaguk.*` · `lumen.cg.*` 키를 SDK data 로 미러링.
  - `ads:false`(Basic) → 광고 자리·버튼을 모두 숨긴다(효과 없는 보상형 버튼 금지). 별자국은 게임의 광고 모듈 자체를
    패키저가 no-op 으로 바꾸고, `ads:on`(Full)일 때만 어댑터 `showRewarded/showMidgame` 경로를 쓸 수 있다.
  - 로컬 확인: `index.html?portal=crazygames` (SDK 연동) / `?portal=crazygames&ads=on` (광고 경로 강제) /
    `?portal=crazygames&muteAudio=true` (음소거 강제)
- `tools/crazygames-pack.mjs` — 제외 목록 적용 · HTML/JS 변환 · 어댑터·privacy.html 동봉 · zip 작성(외부 패키지 없음).
  원문 스니펫이 사라지면 예외로 멈춘다(조용히 넘기지 않음). 별자국은 `starPatch()` 가 파일별 치환 횟수를 검사한다.
- `tools/cg-preflight.mjs` — 금지 문자열 0 · 절대경로 0 · 포털 파일/문서 잔존 0 · 파일 ≤1500 · 총량 ≤50MiB ·
  첫 로드 ≤20MiB · zip == dist(CRC) · 어댑터 구성요소 · 게임별 변환 확인. 별자국은 48개 항목.
- `tools/cg-star-audit.mjs` — 별자국 전용 점검표: 용량 실측(dist/zip/파일 수)·그룹 구성표·큰 파일 15 · 원본 대비 제외 목록과
  사유 · 상표권/도박성 에셋 점검표와 문자열 스캔 · B안 구역 표기 개수 · 남은 http(s) URL 목록. 결과를
  `dist-crazygames/byeoljaguk-audit.md` 로 저장하고 위반 시 exit 1.

## 패키징에서 바꾸는 것 (요약)

공통: `*.md`·`tools/`·`thumb.png`·`sw.js` 제외 · 서비스워커 등록 코드 제거 · 비핵심 언어(es/ja/pt/zh-TW) 제외 ·
`<head>` 맨 앞에 config+어댑터 주입 · 짧은 CG용 `privacy.html` 동봉.

점프: `toss-bridge.js`·`play-admob-ads.js`·`toss-jump-ads.js`·`jump-play-games.js` 제거 · `gc7` 인라인 블록 제거 ·
`window.Toss`→`window.CGToss` · `intoss://` 링크 제거 · `jump-legal.js` 로컬 privacy.html · `jump-insets.js` 브리지 이름 제거 ·
저장 코드 식별자 `jump-right-now` · SFX/BGM `isOn` 음소거 1줄.

쏴: `ads.js` 제거(어댑터 MGAds) · `platform.js` `isToss()=false`·`PRIVACY=./privacy.html`·라이선스 링크→텍스트·언어 ko↔en ·
`engine.js` SFX.isOn 음소거 1줄 · `profile.js` Toss 분기 제거.

### 별자국 (2단계)

**용량 (원본 57.06 MiB → dist 44.23 MiB / zip 24.83 MiB, 869 files)**
- `audio/party-1~4.mp3` 4곡(4.70 MiB) 제외 — 게임은 원래 `fetch` 실패 시 무음 시계 모드로 폴백하도록 구현돼 있다.
- 비영어 로케일 8종(ja·es·fr·de·it·nl·pt·zh-TW, 6.30 MiB) 제외 — `chunk-NT7LV27T.js` 의 동적 import 맵을 전부
  `en-DMXHFMHM.js` 로 바꾸고 `r!=="ko"&&r!=="en"` 이면 `r="en"`. 한국어 기본 문자열(인라인)과 영어는 유지.
- `*.md`(CREDITS.md 등)·`sw.js`·`thumb.png`·`apple-touch-icon.png`·`icon-256.png` 제외, 원본 `privacy.html` 은 CG용으로 교체.
- `licenses.txt`(20 KB)·`slacking-off/` 임베드 미니게임(1.65 MiB)은 기능/라이선스 표시에 필요해 유지.

**상표권·도박성 (자세한 표는 `cg-star-audit.mjs` 출력)**
- `models/tesla-roadster.glb`(1.16 MB) 제외 — 달/우주 로드스터 로더 `sle()` 를 reject 로 바꿔 이스터에그만 숨김(원래 `.catch` 폴백).
- `models/car/roadster.glb`(테슬라 로드스터 파생) 제외 → 탈것 `roadster` 를 `models/kenney/race-future.glb`(CC0)로 교체,
  파라미터(length·yaw·triangles·exhaust)를 Kenney 기준으로 갱신, 사운드 라벨 `Sky Roadster electric`.
- `models/truck/cybertruck.glb` 제외 → `models/kenney/truck-flat.glb`(CC0)로 교체, 사운드 라벨 `EV pickup — tri-motor`,
  설명 문구 `네모진 전기 픽업트럭`. 내부 id `cybertruck`·라벨 `CT`(별자리 문구와 공유하는 2글자 키)만 남는다.
- `models/bike/vespa.glb`(+ LICENSE-vespa-cc0.txt) 제외 → `models/bike/redbike.glb`(CC0)로 교체, 이름 `스카이 바이크`/`Sky Bike`·설명 신규.
- `models/arcade/gambling-machine.glb` 제외 → 오락실 배치 3곳과 확률표 키를 `arcade-machine` 으로 교체.
- 인게임 크레딧 문구에서 CT/Cybertruck·TR in space(Michael) 문구를 지우고 남은 모델 표기만 유지.
- 행성 지도(Solar System Scope, CC BY 4.0) 등 나머지 크레딧 문구는 그대로 유지.

**외부 링크·광고 (ads=off)**
- `intoss://`(딥링크·채팅 금지어 목록)·`play.google.com`·`intent://`·`hwani27.github.io`·`AndroidAds`·`__admobResult`·`apps-in-toss` 제거.
  공유 링크는 현재 주소(`location.origin+location.pathname`) 기준, 저장 코드 링크는 `?save=`/`?open=` 상대 쿼리만.
- 토스 SDK 저장 키 접두사 `lumen.apps-in-toss` → `lumen.cg`(어댑터 dataPrefixes `["byeoljaguk.","lumen.cg"]`),
  토스 SDK 문구의 `apps-in-toss`→`cg`, `Admob`→`Promo`(미호출 브리지 이름).
- 광고 모듈 `chunk-65PWUV2I.js`: 배너 `L()`·보상형 `V()` 항상 false, 전면 `z()`·사전로드 `W()/I()` no-op, `chunk-ALFBIKHX.js` 의
  `simulate` 테스트 보상 차단 → Basic 에서 광고 버튼·보상형 경로가 뜨지 않는다.
- 저장 코드 QR 의 `토스로 열기` 버튼(마을·같이 걷기)과 `구글 플레이 앱에서 불러오기` 버튼 제거, 공유 카드 하단 문구
  `CrazyGames에서 '별자국'을 검색해 보세요` / `Search "StarTread" on CrazyGames`.
- 개인정보 창 iframe `./privacy.html` 로컬, 서비스워커 등록 함수 `Z()` 비움, 부팅 오류 감시 `assets/` 상대경로.
- `slacking-off/js/viral.js` 의 자사 URL BASE 를 현재 주소 기준으로.

**알려진 한계 / 미검증**
- 실제 CrazyGames 사이트 iframe 안에서의 라이브 동작(SDK init·광고 없음·음소거 반영·저장 동기화)은 이 저장소 밖에서 확인해야 한다.
- 게임은 상태 API 를 노출하지 않아 gameplayStart/Stop 을 DOM(`data-screen="home"` 등)으로 추정한다. 미니게임 중 메뉴 전환이
  잦으면 이벤트가 150ms 폴링만큼 늦게 따라간다.
- `같이 걷기` 멀티플레이(자사 Supabase `wss://…supabase.co`) 접속은 그대로 남아 있다. CrazyGames 정책상 외부 연결 허용 여부는 확인 필요.
- 오락실의 다른 게임(핀볼·인형뽑기 등)과 `prize-wheel`·`tickets` 류는 도박성 판단에서 허용 범위로 보아 유지했다(점수·별가루 교환용).
- 로케일을 영어로 교체했기 때문에 일본어·스페인어 등 기기는 영어로 표시된다(한국어 기기만 한국어).

근거·블로커 목록: `downloads/crazygames-3games-20261230/` (2026-12-30 감사 문서)
