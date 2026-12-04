# 지금 바로 점프 — 구글플레이(Android WebView) 광고 연결 안내

웹 쪽(`play-admob-ads.js`)은 이미 준비돼 있습니다. 안드로이드 래퍼에서 `AndroidAds` 인터페이스만 붙이면
이어하기·행운 상자 광고가 AdMob으로 나갑니다. **앱인토스 판(`toss-jump-ads.js`)과 웹(GitHub Pages)은 지금 그대로입니다.**

## 1. 광고가 나가는 자리

| 자리 | 게임 코드 | 광고 |
|---|---|---|
| 이어하기 (`REV5_T.btn` · "🎬 광고 보고 이어하기") | `revAvail()` · `rev5Ad()` | 보상형 — 끝까지 봐야 이어짐 |
| 행운 상자 (`LB7_T.ad` · "🎬 광고 보고 상자 하나 더") | `lb7Ad()` | 보상형 — 끝까지 봐야 상자 +1 |
| 월드 넘어가기 (마지막 스테이지 클리어 후 「다음 스테이지」, 새 월드 첫 스테이지 시작) | `play-admob-ads.js` | 전면 — 15초 간격 제한 |
| 지도 · 스테이지 선택 · 일시정지/결과 화면 | `play-admob-ads.js` | 배너 — 그 화면이 열려 있는 동안만 |

게임 코드는 원래부터 `window.Toss.showRewarded()` 한 곳만 보므로, 토스 SDK 자리에 네이티브 AdMob을 꽂는 방식입니다.
`toss-boardgames` PR #17(`shared/web/play-admob-ads.js`)·`지금 바로 쏴!`(`ads.js`)와 같은 규격입니다.

## 2. JS 인터페이스 (`addJavascriptInterface` 이름: **`AndroidAds`**)

```kotlin
class AndroidAdsBridge(private val activity: Activity) {
    @JavascriptInterface fun showRewarded(id: String) { /* AdMob 보상형 표시 후 아래 콜백 */ }
    @JavascriptInterface fun showInterstitial(id: String) { /* 전면 표시 후 콜백 */ }
    @JavascriptInterface fun setBannerVisible(show: Boolean) { /* 하단 배너 켜기/끄기 */ }
}
webView.addJavascriptInterface(AndroidAdsBridge(this), "AndroidAds")
```

결과는 **`window.__admobResult(id, ok)`** 로 돌려줍니다 (광고 닫힘·실패·취소 모두).

```kotlin
private fun finishAd(id: String, earned: Boolean) {
    webView.post {
        webView.evaluateJavascript("window.__admobResult && window.__admobResult('$id', $earned)", null)
    }
}
```

| JS가 부르는 함수 | 언제 | 결과 |
|---|---|---|
| `showRewarded(id)` | 이어하기 · 행운 상자 버튼 | 끝까지 봤으면 `__admobResult(id, true)`, 아니면 `false` |
| `showInterstitial(id)` | 월드 넘어가기 | 닫히면 `__admobResult(id, true)` |
| `setBannerVisible(true/false)` | 지도·선택·일시정지/결과 화면 | 결과 없음 |

- 인터페이스 이름은 `AndroidAds` 말고도 `playAdmobAds` · `MGAdsNative` · `AndroidAdMob` · `AdMob` · `Android` 를 모두 인식합니다.
- 콜백 이름을 넘기는 래퍼라면 `showRewarded(id, cbName)` 뒤 `window[cbName](true)` 로 와도 됩니다.
- 응답이 120초 동안 없으면 실패로 처리합니다(광고 없이 보상도 없음).

## 3. 광고 단위 ID — **네이티브에 둔다**

이 파일에는 AdMob ID가 없습니다. 앱 ID와 광고 단위는 래퍼가 들고 있는 것이 기본입니다.

- 앱 ID: `AndroidManifest.xml` 의 AdMob `APPLICATION_ID` 메타데이터 (`ca-app-pub-…~…`)
- 보상형/전면/배너 단위: 래퍼의 문자열 리소스나 `BuildConfig` 에 넣고 `showRewarded`·`showInterstitial`·`setBannerVisible` 안에서 사용
- 광고 단위를 JS에서 넘겨야 하는 빌드라면, `play-admob-ads.js` **보다 먼저** 이렇게 넣어 주세요.

```html
<script>window.JUMP_ADMOB={appId:'ca-app-pub-…~…',rewardedUnit:'ca-app-pub-…/…',interstitialUnit:'ca-app-pub-…/…'};</script>
```

비어 있으면 JS는 ID를 넘기지 않습니다(네이티브 기본값 사용).

## 4. 확인 방법

- 앱이 아닌 브라우저에서는 `window.__jumpAdMode` 가 `web` 이고 `window.Toss` 가 없습니다 → 게임은 지금과 똑같이 광고 없이 동작합니다.
- 앱에서 `window.__jumpAds.state()` → `{mode:'native', rewarded:true, interstitial:true, bannerApi:true, …}`
- `window.__jumpAds.rewarded()` · `window.__jumpAds.interstitial()` 로 광고 한 번씩 시험
- `?ads=off` 를 붙이면 광고를 아예 붙이지 않습니다(이어하기 버튼도 뜨지 않음).

## 5. 자산 위치

`play-admob-ads.js` 는 `index.html`·`en.html` 과 같은 폴더에 있어야 합니다.
WebView 자산(`assets/www`)에 이 파일까지 함께 넣어 주세요. 빠지면 광고만 조용히 꺼지고 게임은 정상 동작합니다.
