# 지금 바로 점프 — 구글플레이(Android WebView) 광고 연결 안내

웹 쪽(`js/play-admob-ads.js`)은 이미 준비돼 있습니다. 안드로이드 래퍼에서 `AndroidAds` 인터페이스만 붙이면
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

게임은 `js/play-admob-ads.js` 를 불러옵니다(`index.html`·`en.html` 의 `<script src="./js/play-admob-ads.js">`).
WebView 자산(`assets/www`)에 `baro-baro-jump` 폴더를 통째로 넣어 주세요(`js/`·`fonts/`·`icons/`·`licenses/` 포함).
`js/play-admob-ads.js` 가 빠지면 광고만 조용히 꺼지고 게임은 정상 동작합니다.
(예전에 폴더 맨 위에 있던 `play-admob-ads.js` 사본은 v6.9.7에서 지웠습니다. 게임은 원래부터 `js/` 쪽만 썼습니다.)

## 6. 광고 동의(UMP)·개인정보 옵션·외부 링크 — v6.9.7

유럽경제지역(EEA)·영국·스위스 이용자에게 AdMob 광고를 보이려면 Google 인증 동의 도구가 필요합니다.
개인정보처리방침(`baro-baro-jump-privacy/`)에도 "광고 전에 동의를 묻고, 설정 → 광고 개인정보 설정에서 바꿀 수 있다"고
적어 두었으니 **이 항목을 넣은 래퍼로 출시해 주세요.**

1. AdMob 콘솔 → 개인정보 보호 및 메시지 → **GDPR 메시지**를 만들고 이 앱에 게시합니다.
2. 래퍼에 UMP SDK(`com.google.android.ump:user-messaging-platform`, 최신 버전)를 넣고, 광고 SDK 초기화 **전에** 동의를 받습니다.

```kotlin
private lateinit var consentInformation: ConsentInformation
private val adsStarted = java.util.concurrent.atomic.AtomicBoolean(false)

override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    // … WebView 준비 …
    consentInformation = UserMessagingPlatform.getConsentInformation(this)
    consentInformation.requestConsentInfoUpdate(
        this, ConsentRequestParameters.Builder().build(),
        {
            UserMessagingPlatform.loadAndShowConsentFormIfRequired(this) { _ ->
                if (consentInformation.canRequestAds()) startAds()
            }
        },
        { _ -> /* 동의 정보를 못 받아도 아래 줄이 지난번 동의로 판단 */ }
    )
    if (consentInformation.canRequestAds()) startAds()
}

private fun startAds() {
    if (adsStarted.getAndSet(true)) return
    MobileAds.initialize(this) {}
}
```

3. `AndroidAds` 인터페이스에 아래 세 함수를 더합니다. 게임 설정 화면이 이 함수들을 찾아서 버튼을 보여 줍니다.

```kotlin
// 설정 → 「🛡️ 광고 개인정보 설정」 버튼은 이 값이 true 일 때만 보입니다.
@JavascriptInterface fun isPrivacyOptionsRequired(): Boolean =
    consentInformation.privacyOptionsRequirementStatus ==
        ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED

@JavascriptInterface fun showPrivacyOptionsForm() {
    activity.runOnUiThread { UserMessagingPlatform.showPrivacyOptionsForm(activity) { _ -> } }
}

// 설정 → 개인정보처리방침·라이선스 창의 「브라우저에서 열기」. https 주소만 엽니다.
@JavascriptInterface fun openUrl(url: String) {
    if (!url.startsWith("https://")) return
    activity.runOnUiThread {
        activity.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    }
}
```

- `openUrl` 이 없으면 게임은 방침을 게임 위 창(iframe)으로 보여 주고, 「브라우저에서 열기」는 `target="_blank"` 링크로 남습니다.
  WebView에서 새 창 링크가 아무 반응이 없다면 `WebChromeClient.onCreateWindow` 나 `shouldOverrideUrlLoading` 에서 외부 브라우저로 넘겨 주세요.
- 방침 창은 `https://hwani27.github.io/hwani-gallery/…` 페이지를 iframe으로 엽니다. 래퍼가 외부 주소 iframe을 막고 있다면 열어 주세요.

## 7. 플레이 콘솔 설정과 맞춰 둘 것

- **타겟층 및 콘텐츠**: 개인정보처리방침에 "만 13세 미만 아동을 대상으로 하지 않으며 대상 연령은 13세 이상"이라고 적었습니다.
  콘솔의 대상 연령도 **13세 이상 구간만** 고르세요. 13세 미만 구간을 고르면 가족 정책(맞춤 광고 금지, 가족용 인증 광고 설정)을 따라야 해서
  방침과 광고 설정을 다시 바꿔야 합니다.
- **데이터 보안 양식**: 개인정보처리방침 2항과 같게 — 기기 또는 기타 ID(광고), 대략적인 위치(광고), 앱 상호작용(광고·분석), 진단(앱 기능·분석),
  모두 "Google AdMob SDK가 수집·공유", 전송 중 암호화, 개발자 수집 데이터 없음.
- **개인정보처리방침 URL**: `https://hwani27.github.io/hwani-gallery/baro-baro-jump-privacy/`

## 8. 시스템 바에 버튼이 가리지 않게 — v6.9.8

앱이 화면 끝까지(상태 표시줄·내비게이션 바·태블릿 작업 표시줄 아래까지) 그려지면, 옛 기기의 WebView 는 바 크기를
`env(safe-area-inset-*)` 로 알려 주지 않아서 아래 조작 버튼이 바에 가리고 위쪽 글자가 상태 표시줄과 겹칠 수 있어요.
(Android 15 이상 기기에서 targetSdk 35 앱은 기본으로 이렇게 그려져요.)

**근본 해결 — MainActivity 에서 WebView 에 시스템 바만큼 여백을 주세요.**

```kotlin
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()                       // Android 15 와 같은 동작을 모든 버전에서
    super.onCreate(savedInstanceState)
    setContentView(R.layout.activity_main)   // 또는 setContentView(webView)

    val root = findViewById<View>(android.R.id.content)
    root.setBackgroundColor(Color.parseColor("#14110E"))   // 시스템 바 뒤를 게임 배경색으로
    ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
        val bars = insets.getInsets(
            WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
        )
        v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
        WindowInsetsCompat.CONSUMED
    }
}
```

- `android:fitsSystemWindows="true"` 를 레이아웃에 같이 쓰면 여백이 두 번 들어갈 수 있으니 빼 주세요.
- `enableEdgeToEdge()` 는 `androidx.activity:activity-ktx` 1.8 이상이 필요해요.
- 웹 쪽도 대비해 두었어요(`js/jump-insets.js`). 게임 CSS 는 `env(safe-area-inset-*)` 와 `--native-inset-top/bottom` 중 큰 값을 여백으로 써요.
  위처럼 패딩을 주면 WebView 가 화면보다 작아져 둘 다 0 이 되고, 겹치지 않아요.
- 래퍼를 아직 못 고친 앱도 대비해요. 앱 WebView 가 화면 전체를 덮고 있는데 여백 값이 하나도 오지 않으면,
  웹이 스스로 위 24px·아래 48px(태블릿은 56px)을 띄워요. 토스 앱과 일반 브라우저에서는 켜지지 않아요.
- 패딩 대신 화면 끝까지 그리고 싶다면 패딩을 빼고 아래처럼 값을 넘기면 돼요.

```kotlin
val d = resources.displayMetrics.density
webView.evaluateJavascript(
    "document.documentElement.style.setProperty('--native-inset-bottom','${bars.bottom / d}px');" +
    "document.documentElement.style.setProperty('--native-inset-top','${bars.top / d}px');", null)
```

## 7. Google Play Games Services (리더보드·업적) — v6.9.80 (3단계 준비)

Play Console 에 리더보드·업적을 아직 등록하지 않았어도, 웹 쪽 훅은 이미 모든 페이지가 불러옵니다
(`js/jump-play-games.js`). 브리지(`window.JumpPlayGames` 등)가 없으면 아무 일도 하지 않아요 —
웹·토스·지금의 앱 동작은 그대로입니다. 자세한 표(리더보드 27개 · 업적 13개)와 Kotlin 예시는
**`PLAY-GAMES-SERVICES.md`** 에 있습니다.

- Android 래퍼에서 `addJavascriptInterface(PlayGamesBridge(this), "JumpPlayGames")` 로 붙이고,
  `unlock(id)` · `submit(boardId, value)` · `showBoard(boardId)` · `showAchievements()` · `isSignedIn()` 다섯 함수를 구현합니다.
- Play Console 에서 받은 ID 는 HTML 에서 이 스크립트보다 먼저
  `window.JP_PLAY_GAMES={ids:{'achievement.first_clear':'Cgk…','leaderboard.time_attack_total':'Cgk…'}}` 로 넣거나
  `js/jump-play-games.js` 의 `DEFAULT_IDS` 를 채웁니다. ID 가 빈 항목은 조용히 건너뜁니다.
- 브리지가 붙으면 `window.__jumpPlayGames.mode === 'native'`, 없으면 `'none'` 이에요.
  `window.__jumpPlayGames.log` 에 최근 전송 기록이 400줄까지 쌓입니다.
- `assets/www/baro-baro-jump/js/jump-play-games.js` 를 빼면 훅만 조용히 꺼지고 게임은 정상 동작합니다.

## 8. 다국어 자산 (ja · zh-TW · es · pt) — v6.9.80 (3단계)

- 새 페이지: `ja.html`, `zh-TW.html`, `es.html`, `pt.html` (원본은 `index.html`, `tools/i18n/make-html.mjs` 가 생성).
- 새 본체: `js/jump-game.{ja,zh-TW,es,pt}.js` (원본 `js/jump-game.ko.js`, `tools/i18n/make-lang.mjs` 가 생성).
- 공용 스크립트 사전: `js/jump-l10n.{ja,zh-TW,es,pt}.js` — **그 언어 페이지에서만** 불러옵니다(ko·en 페이지는 안 씀).
- WebView 자산(`assets/www`)에 `baro-baro-jump` 폴더를 통째로 넣어 주세요. 새 파일을 빠뜨리면 그 언어 화면에서만 글이 깨져요.
- 앱 WebView 는 지금처럼 `index.html` 을 열면 됩니다. 기기 언어(`navigator.languages`)가 ja/zh/es/pt 면 `ja.html` …
  로 스스로 넘어가고, 한 번 고른 언어는 `localStorage.ba_lang` 에 남아요(서비스 워커도 같은 오리진이라 그대로 동작).
- 앱 WebView 의 `accept-language` 가 ko/en 으로 고정이라도 `?stay` 를 붙이면 넘어가지 않아요(지금 규칙 그대로).
- 오프라인: 새 언어 본체·l10n 팩은 서비스 워커 CORE 에 넣지 않았어요(설치 용량 유지). 처음 그 언어로 열 때 받아 캐시되고,
  다음부터는 오프라인도 됩니다.
