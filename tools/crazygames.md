# CrazyGames 패키징 도구 (《지금 바로 점프!》 · 《지금 바로 쏴!》 Basic)

원본 웹 갤러리 폴더(`baro-baro-jump/`, `shoot-right-now/`)는 건드리지 않고,
CrazyGames 제출용 사본만 `dist-crazygames/` 에 만든다(git 무시).

```bash
node tools/crazygames-pack.mjs            # 두 게임 dist + zip 생성
node tools/cg-preflight.mjs               # 자동 점검 (실패 시 exit 1)
node tools/crazygames-pack.mjs --game jump   # 한 게임만
```

## 산출물

| 게임 | dist | zip (루트에 index.html) |
|---|---|---|
| 점프 | `dist-crazygames/baro-baro-jump/` | `dist-crazygames/baro-baro-jump.zip` |
| 쏴 | `dist-crazygames/shoot-right-now/` | `dist-crazygames/shoot-right-now.zip` |

zip 안 구성: `index.html`(영문판) · `ko.html`(한국어 보조) · `crazygames-adapter.js` · `privacy.html` + 게임 자산.

## 파일

- `tools/crazygames-adapter.js` — 공통 어댑터(SDK v3 `loadingStart/Stop`, `gameplayStart/Stop`, `requestAd('midgame'|'rewarded')`,
  `muteAudio`, `data`, `adblock`, `banner`). `window.CG_PORTAL_CONFIG` 로 게임별 드라이버를 켠다.
  - 점프: `window.CGToss` 셰임(`inToss:false`) · `window.GC7` 최소 셰임(기록 공유) · 상태 `window.__baApp.state()`
  - 쏴: `window.MGAds` 구현(기존 `ads.js` 대체) · 상태 `window.MG.state`
  - `ads:false`(Basic) → 광고 자리·버튼을 모두 숨긴다(효과 없는 보상형 버튼 금지).
  - 로컬 확인: `index.html?portal=crazygames` (SDK 연동) / `?portal=crazygames&ads=on` (광고 경로 강제) /
    `?portal=crazygames&muteAudio=true` (음소거 강제)
- `tools/crazygames-pack.mjs` — 제외 목록 적용 · HTML/JS 변환 · 어댑터·privacy.html 동봉 · zip 작성(외부 패키지 없음).
  원문 스니펫이 사라지면 예외로 멈춘다(조용히 넘기지 않음).
- `tools/cg-preflight.mjs` — 금지 문자열 0 · 절대경로 0 · 포털 파일/문서 잔존 0 · 파일 ≤1500 · 총량 ≤50MiB ·
  첫 로드 ≤20MiB · zip == dist(CRC) · 어댑터 구성요소 · 게임별 변환 확인.

## 패키징에서 바꾸는 것 (요약)

공통: `*.md`·`tools/`·`thumb.png`·`sw.js` 제외 · 서비스워커 등록 코드 제거 · 비핵심 언어(es/ja/pt/zh-TW) 제외 ·
`<head>` 맨 앞에 config+어댑터 주입 · 짧은 CG용 `privacy.html` 동봉.

점프: `toss-bridge.js`·`play-admob-ads.js`·`toss-jump-ads.js`·`jump-play-games.js` 제거 · `gc7` 인라인 블록 제거 ·
`window.Toss`→`window.CGToss` · `intoss://` 링크 제거 · `jump-legal.js` 로컬 privacy.html · `jump-insets.js` 브리지 이름 제거 ·
저장 코드 식별자 `jump-right-now` · SFX/BGM `isOn` 음소거 1줄.

쏴: `ads.js` 제거(어댑터 MGAds) · `platform.js` `isToss()=false`·`PRIVACY=./privacy.html`·라이선스 링크→텍스트·언어 ko↔en ·
`engine.js` SFX.isOn 음소거 1줄 · `profile.js` Toss 분기 제거.

근거·블로커 목록: `downloads/crazygames-3games-20261230/` (2026-12-30 감사 문서).
