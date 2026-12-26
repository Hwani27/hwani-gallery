# 지금 바로 점프 — Google Play Games Services 리더보드 · 업적 연동 설계 (v6.9.80 · 3단계 준비)

> **지금 상태: 코드 훅 + 설계 문서만 준비. Play Console 에 아직 등록하지 않았고, 실제 리더보드/업적 ID 는 비어 있습니다.**
> 브리지가 없는 웹(GitHub Pages) · 토스 앱 · 현재의 앱에서는 **아무 일도 하지 않습니다(no-op)**. 게임 규칙·저장·화면은 그대로예요.

| 파일 | 역할 |
|---|---|
| `js/jump-play-games.js` | 모든 페이지(index·en·ja·zh-TW·es·pt)가 불러오는 훅. 1.5초마다 `__ba.save()` 를 보고 바뀐 기록만 브리지로 보냄 |
| `ANDROID_HOOKS.md` §7 | WebView 래퍼에 붙이는 방법 요약 |
| 이 문서 | 리더보드·업적 표, 판정 규칙, Play Console 등록 절차, 한계 |

## 1. 한눈에

```
[게임 본체 jump-game.<언어>.js]  --저장-->  localStorage(save.best …)  --__ba.save()-->  [jump-play-games.js]
                                                                                          │  바뀐 것만 비교
                                                                                          ▼
                                                     window.JumpPlayGames (Android WebView addJavascriptInterface)
                                                                                          │
                                                                      Play Games Services v2 SDK (로그인·제출·업적·오버레이)
```

- 게임 본체는 **건드리지 않았습니다.** 훅이 `window.__ba.save()`(디버그 창구, 원래 게임에 있던 것)를 읽어 판정합니다.
- 같은 판정을 여러 번 보내지 않도록 `sent` 표에 기억하고, 타임 리더보드처럼 "작을수록 좋은" 값은 **더 좋아졌을 때만** 다시 보냅니다.

## 2. WebView 브리지 규격

인터페이스 이름(하나만 있으면 됨): **`JumpPlayGames`** · `PlayGames` · `AndroidPlayGames` · `PlayGamesServices` · `GamesServices`

| JS 가 부르는 함수 | 뜻 | 결과 통보(선택) |
|---|---|---|
| `isSignedIn()` → boolean | Play Games 로그인 상태 | — |
| `unlock(achievementId)` | 업적 달성 | `window.__jpgResult('unlock', id, ok)` |
| `submit(boardId, value)` | 리더보드 점수 제출 (정수) | `window.__jpgResult('submit', id, ok)` |
| `showBoard(boardId)` | 그 리더보드 화면(오버레이) 열기 | — |
| `showAchievements()` | 업적 목록 화면(오버레이) 열기 | — |

```kotlin
class PlayGamesBridge(private val activity: Activity, private val webView: WebView) {
    @JavascriptInterface fun isSignedIn(): Boolean = PlayGamesServicesManager.isSignedIn()
    @JavascriptInterface fun unlock(id: String) { PlayGamesServicesManager.unlock(activity, id) }
    @JavascriptInterface fun submit(id: String, value: Long) { PlayGamesServicesManager.submitScore(activity, id, value) }
    @JavascriptInterface fun showBoard(id: String) { activity.startActivity(PlayGames.getLeaderboardsClient(activity).getLeaderboardIntent(id)) }
    @JavascriptInterface fun showAchievements() { activity.startActivity(PlayGames.getAchievementsClient(activity).getAchievementsIntent()) }
}
// webView.addJavascriptInterface(PlayGamesBridge(this, webView), "JumpPlayGames")
```

- 로그인: Play Games Services v2 (`play-services-games-v2`) + `AndroidManifest.xml` 의 `<meta-data android:name="com.google.android.gms.games.APP_ID" …>`.
  앱 첫 실행 뒤 `PlayGames.getGamesSignInClient(activity).signIn()` — 로그인 전에는 `isSignedIn()` 이 false 이고, 그동안 보낸 `unlock`/`submit` 은 SDK 가 로그인 후에 처리하거나 래퍼가 큐에 쌓아 두면 됩니다.
- `submit` 값 단위: **타임 = 밀리초(ms) 정수**, 점수·별 = 정수.
- 오류는 모두 `try/catch` 로 삼킵니다. 브리지가 던져도 게임은 멈추지 않아요.

### 실제 ID 넣는 법 (Play Console 등록 뒤)

`index.html`·`en.html` 및 각 언어 페이지에서 `jump-play-games.js` **보다 먼저**:

```html
<script>window.JP_PLAY_GAMES={ids:{
  'leaderboard.time_attack_total':'CgkI…',
  'leaderboard.time_stage_1_1':'CgkI…',
  'leaderboard.best_score_total':'CgkI…',
  'leaderboard.star_total':'CgkI…',
  'achievement.first_clear':'CgkI…'
}};</script>
```

또는 `js/jump-play-games.js` 안의 `DEFAULT_IDS` 를 채웁니다. **ID 가 비어 있는 항목은 조용히 건너뜁니다**(콘솔 `[JP-PG] … no-id`).

## 3. 리더보드 (27개)

Play Console 에서 **각각 리더보드로 만들고 ID 를 발급**합니다. "점수가 높을수록 좋다" 설정에 주의하세요.

### 3-1. 종합 (3개)

| 키 (`leaderboard.<키>`) | Play Console 이름(추천) | 값 | 정렬 | 규칙 |
|---|---|---|---|---|
| `time_attack_total` | 타임어택 총합 | ms 정수 | **낮을수록 좋음** | 메인 24 스테이지(`1-1`…`6-4`)를 **모두 클리어**했을 때, 스테이지별 최고 기록(`best[id].time` 초)의 합 ×1000 |
| `best_score_total` | 최고 점수 합계 | 점수 | 높을수록 좋음 | 메인 24 스테이지 `best[id].score` 합. (모두 클리어했을 때 제출) |
| `star_total` | 모은 별 | 개수 | 높을수록 좋음 | `best[id].starMask`/`stars` 비트 합 (메인 + 숨은·외전) |

### 3-2. 스테이지별 타임어택 (24개)

키 = `time_stage_<id 의 - 를 _ 로>`: `time_stage_1_1` · `time_stage_1_2` … `time_stage_6_4` (메인 24개).
값 = 그 스테이지 최고 기록 `best[id].time`(초) × 1000 ms. 정렬 **낮을수록 좋음**. 클리어할 때마다, 기록이 좋아졌을 때만 제출.
Play Console 이름 예: `Stage 1-1 Best Time` … `Stage 6-4 Best Time`.

> 스테이지별 리더보드를 24개 만들기 번거로우면 `time_attack_total`+`best_score_total`+`star_total` 3개만 먼저 켜고,
> 아래 표를 보고 나머지를 나중에 추가해도 됩니다(키가 없으면 그냥 건너뜀). `BOARDS` 정의는 `jump-play-games.js` 상단.

## 4. 업적 (13개)

| 키 (`achievement.<키>`) | 제목 | 조건 | 판정 근거 (`__ba.save()`) |
|---|---|---|---|
| `first_clear` | 첫 클리어 | 아무 스테이지나 클리어 | 메인 스테이지 중 `best[id].clear` 가 하나 이상 |
| `boss_forest_king` | 숲속의 왕 격파 | 1-4 클리어 | `best['1-4'].clear` |
| `boss_emptid` | 엠티드 격파 | 2-4 클리어 | `best['2-4'].clear` |
| `boss_zero` | 제로 퇴치 | 3-4 클리어 | `best['3-4'].clear` |
| `boss_ufo` | 우주 해적 UFO 격퇴 | 4-4 클리어 | `best['4-4'].clear` |
| `boss_ink_dragon` | 잉크 드래곤 격파 | 5-4 클리어 | `best['5-4'].clear` |
| `boss_storm_lord` | 폭풍 군주 격파 | 6-4 클리어 | `best['6-4'].clear` |
| `all_stars` | 올스타 | 메인 24 스테이지 별 3개 모두 | 모든 메인 `starMask === 7` (또는 `stars>=3`) |
| `star_coin_all` | 스타 코인 컬렉터 | 메인 24 스테이지 스타 코인 3/3 모두 | 모든 메인 `(best[id].sc & 7) === 7` |
| `wardrobe_10` | 옷장 수집가 | 옷 10벌 보유 | `save.owned66.length >= 10` |
| `hard_clear` | 하드 도전 성공 | 어려움 난이도로 아무 스테이지나 클리어 | `best[id].td.hard` 가 참인 항목이 하나 이상 |
| `hidden_stage` | 숨은 스테이지 | 숨은 스테이지(S-1 · S-2) 클리어 | `best['S-1'|'S-2'].clear` |
| `dream_awake` | 꿈에서 깨어나기 | 외전 마지막(E-5) 클리어 | `best['E-5'].clear` |

업적은 한 번 보내면 다시 보내지 않습니다(기기별 `sent` 표). Play Games 쪽에서 이미 달성한 업적은 `unlock` 을 다시 불러도 그대로예요.

## 5. 판정이 도는 때

- 페이지가 열리고 0.8초 뒤, 그다음 **1.5초마다** `__ba.save()` 를 JSON 서명으로 비교 → **바뀐 순간에만** `sync(save)`.
- 클리어·구매·옷 해금처럼 저장이 바뀌는 모든 순간을 따로 훅 달지 않고 한 곳에서 잡습니다.
- 제출 규칙: 업적 = `sent` 에 없을 때 1회. 리더보드 = `sent` 보다 좋아졌을 때만 (`lower` 면 작을 때).
- 브리지가 없으면(웹) `remember()` 로 `__jumpPlayGames.log` 에 `no-bridge` 만 남기고 끝 — 콘솔에 `[JP-PG]` 줄이 찍힙니다(진단용).

## 6. 확인 방법

```js
window.__jumpPlayGames.mode            // 'none' (브리지 없음) | 'native'
window.__jumpPlayGames.boards          // 리더보드 정의 27개
window.__jumpPlayGames.achievements    // 업적 정의 13개
window.__jumpPlayGames.sync(window.__ba.save())   // 지금 저장으로 한 번 판정
window.__jumpPlayGames.log             // 최근 기록 400줄 [{t,k,v,ok,why}]
window.__jumpPlayGames.reset()         // sent·log 비우기 (시험용)
window.__jumpPlayGames.showBoard('time_attack_total')   // 브리지 있을 때만 오버레이
```

브리지 시험: DevTools 에서 가짜 브리지를 먼저 끼워 넣고 확인할 수 있어요.

```js
const calls=[]; window.JumpPlayGames={isSignedIn:()=>true,unlock:id=>calls.push(['unlock',id]),submit:(id,v)=>calls.push(['submit',id,v])};
window.__jumpPlayGames.reset(); window.__jumpPlayGames.sync(window.__ba.save()); console.log(calls);
```

## 7. 게임 화면에 버튼을 달 때(다음 단계)

지금은 훅만 있고 **화면 버튼은 없습니다.** Play Console 등록 뒤 아래를 권합니다:

- 월드맵(`#baSelect`) 상단 — "🏆 순위표"(→ `showBoard`), "🏅 업적"(→ `showAchievements`) 버튼. 브리지가 없으면 숨김.
- 기존 토스 순위표 버튼(`gc7`)과 자리 경합에 주의 — Android 앱에서만 보이게 `window.__jumpPlayGames.mode === 'native'` 로 조건 분기.

## 8. 하지 않은 것 · 한계

- **런타임 업적**(예: "콤보 12 연속", "한 판에서 코인 100개") — 지금은 저장된 기록만 봅니다. 게임 본체에 이벤트 창구를 하나 열면 `__jumpPlayGames.unlock('…')` 로 붙일 수 있어요.
- **엔딩 업적** — 엔딩 시청이 `save` 에 따로 남지 않아 넣지 않았습니다.
- **Play Games 로그인 UI/계정 선택** — 래퍼(네이티브) 책임입니다.
- **서버 검증** — Play Games 리더보드는 클라이언트 제출을 그대로 받습니다. 조작이 신경 쓰이면 Play Games 서버 검증(게임 서버)을 따로 두어야 합니다.
- **iOS·웹 리더보드** — 범위 밖(웹은 기존 토스 순위표 그대로).
- 실제 Play Console 등록·ID 발급·SDK 연동·실기기 검증은 아직 **안 했습니다.** 이 문서의 ID 는 모두 자리표시(빈 값)예요.
