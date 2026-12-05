# 지금 바로 쏴! — Android WebView 연결 안내 (v74)

웹 쪽(`platform.js`)은 이미 준비돼 있습니다. 안드로이드 래퍼(`assets/www`, `MainActivity`)에서 아래만 연결하면 됩니다.

## 1. 뒤로가기 버튼
`onBackPressed()`(또는 `OnBackPressedCallback`)에서 JS의 `window.MGBack()`을 부르고, 결과가 `true`면 앱이 따로 처리하지 않습니다.

```kotlin
override fun onBackPressed() {
    webView.evaluateJavascript("window.MGBack ? window.MGBack() : false") { r ->
        if (r != "true") super.onBackPressed()
    }
}
```
`MGBack()`이 하는 일 (`true` = 게임이 처리함, `false` = 앱이 종료 처리):
| 화면 | 동작 |
|---|---|
| 설정·라이선스·초기화·종료 확인 창 | 그 창 닫기 |
| 스토리/엔딩 장면 | 건너뛰기 |
| 메뉴 모달(보급소·군복·스토리 보관함) | 닫기 |
| 결과 카드 | 메인 메뉴로 (결과 카드의 "타이틀" 버튼과 같은 경로, 전면광고 규칙 포함) |
| 일시정지 메뉴 | 계속하기 |
| 작전 중 | 일시정지 메뉴 열기 (도입 카메라 구간에서는 게임이 일시정지를 막아 두어 아무 일도 안 함) |
| 메인 메뉴 | 종료 확인 창 → "종료"를 누르면 `exitApp()` |

웹 브라우저에서는 브라우저 뒤로가기도 같게 동작합니다(history sentinel + popstate). 메인 메뉴에서는 sentinel을 빼 두므로 뒤로가기를 누르면 이전 페이지로 나갑니다. 종료 확인 창의 "종료"는 웹에서는 이전 페이지로 돌아갑니다. `?nobacktrap`을 붙이면 이 기능을 끕니다.

**앱인토스(Apps in Toss) 안에서는 뒤로가기·종료·history 처리가 모두 꺼집니다.** `window.Toss.inToss`, `window.AppsInToss`, `?ads=toss` 중 하나가 있으면 토스로 보고, `MGBack()`은 `false`만 돌려주며 history sentinel도 넣지 않습니다. 토스는 자체 내비게이션을 쓰고 별도의 뒤로가기 UI를 허용하지 않기 때문입니다. 화면 안에 뒤로가기 버튼은 어디에도 그리지 않습니다.

## 2. JS 인터페이스
`addJavascriptInterface`로 **`MGNative`** 라는 이름을 권장합니다(`Android` 이름도 인식).

```kotlin
class MGNativeBridge(private val activity: Activity) {
    @JavascriptInterface fun exitApp() { activity.runOnUiThread { activity.finish() } }
    @JavascriptInterface fun keepScreenOn(on: Boolean) {
        activity.runOnUiThread {
            if (on) activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            else activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }
    @JavascriptInterface fun requestReview() {
        activity.runOnUiThread {
            val m = ReviewManagerFactory.create(activity)
            m.requestReviewFlow().addOnSuccessListener { info -> m.launchReviewFlow(activity, it ?: info) }
        }
    }
}
webView.addJavascriptInterface(MGNativeBridge(this), "MGNative")
```
| JS가 부르는 함수 | 언제 |
|---|---|
| `exitApp()` | 메인 메뉴 종료 확인 창에서 "종료" |
| `keepScreenOn(true/false)` | 작전 진행 중 true, 일시정지·결과·메인 메뉴·백그라운드에서 false (웹은 Screen Wake Lock도 같이 씀) |
| `requestReview()` | 작전 1-3 이후(1-3 포함) 작전을 처음 클리어해 결과 카드가 떠 있을 때 1회. 전투 중에는 부르지 않음. `srn_review` 키로 한 번만 기록(기존 `myeolgong_review`는 최초 실행 때 이전됨) |

리뷰는 Play In-App Review 라이브러리(`com.google.android.play:review`)가 필요합니다. 표시 여부는 구글이 정하므로 매번 뜨지 않을 수 있습니다.

## 3. 백그라운드
페이지가 숨겨지거나(`visibilitychange`), `pagehide`, 포커스를 잃으면(`blur`) 작전을 일시정지하고 모든 WebAudio를 멈춥니다. 돌아오면 일시정지 상태로 남고 소리는 다시 켜집니다. 래퍼에서 `webView.onPause()`를 불러도 됩니다.

## 4. 광고
기존 `ads.js` 브리지(`MGAds`, 보상형·전면·배너)는 그대로입니다. AdMob 앱 ID `ca-app-pub-6817381579747852~8081569254`.

## 5. 앱에 넣지 않을 폴더
`shoot-right-now/preview/`(약 6.7MB, 미리보기 스크린샷)는 게임 실행에 쓰이지 않으므로 `assets/www`에 복사하지 마세요. `HANDOFF.md`, `ANDROID_HOOKS.md` 같은 문서도 빼도 됩니다.
