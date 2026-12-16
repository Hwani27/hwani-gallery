# tools — 숏폼(9:16) · 블로그 스틸 · 실시간 모션 자동 캡처

## 실시간 모션 캡처 `capture-motion.mjs` (v2)

v1(`capture-short.mjs`)은 스틸 키프레임을 붙여 만든 슬라이드에 가까웠다. `capture-motion.mjs` 는
**화면을 실시간으로 녹화**한다 — 스틸 프레임을 모아 합성하지 않는다.

- 스튜디오의 자체 rAF 루프(계속 도는 실시간 렌더)는 그대로 두고, 페이지 안에서 스토리보드에 따라
  카메라·분해·동력 흐름을 매 프레임 갱신한다. 카메라는 선형 보간 + 미세 드리프트로 컷 직전까지 계속 움직인다.
- 캡처는 `canvas.captureStream(0)` + `MediaRecorder`(VP9 WebM) — 캔버스에 실제로 그려진 프레임을 그때그때 받는다.
- CPU(SwiftShader) 렌더러가 초당 1프레임 남짓이라, 시뮬레이션 시계를 30fps 고정 스텝으로 두고(≈27배 슬로모션)
  한 프레임도 건너뛰지 않고 녹화한 뒤 `setpts=N/(30*TB)` 로 30fps CFR 로 되감는다.
- 캡션은 1080×1920 알파 PNG 로 미리 렌더해 ffmpeg overlay 로 얹는다(글씨 확대·이동 없음).

```bash
# 전체 스토리보드 (6샷 · 19.4초)
node tools/capture-motion.mjs motion --serve . \
  --out downloads/hev-ev-3d-content/2026-12-16-v2/hev-ev-3d-short-v2.mp4 \
  --music downloads/hev-ev-3d-content/2026-12-16/audio/627926-thehorsevalse.mp3 --music-start 6

# 한 번의 녹화가 셸 시간 제한을 넘으면 샷 단위로 나눠 녹화하고 이어 붙인다(샷 경계 = 컷)
node tools/capture-motion.mjs motion --serve . --only 0 --out chunks/shot-00.mp4 --no-inspect
node tools/capture-motion.mjs assemble --chunks chunks --out final.mp4 --music bgm.mp3 --reencode 26
```

---

`capture-short.mjs` 는 **HEV vs EV 구동계 3D 분해 스튜디오**를 Playwright(Chromium)로 열어
`window.__studio` API 로 상태를 바꿔 가며 9:16 프레임(1080×1920)을 모으고, ffmpeg 로
H.264 + AAC MP4 를 만든다. 블로그용 16:9 스틸 PNG 도 같은 스크립트로 뽑는다.

- 의존성: Node 18+, `ffmpeg`/`ffprobe`, Playwright(`playwright` 또는 `playwright-core`)
- 브라우저: Playwright 기본 Chromium. `CHROME_BIN` 으로 실행 파일을, `PLAYWRIGHT_MODULE` 로
  모듈 경로(예: `.../node_modules/playwright-core/index.mjs`)를 지정할 수 있다.
  공용 서버에서 시스템 라이브러리가 부족하면 `LD_LIBRARY_PATH` 로 보충한다.
- 소스: 기본은 라이브 URL. `--serve <dir>` 로 로컬 스튜디오 폴더를 임시 정적 서버(127.0.0.1, 랜덤 포트)로 열 수 있다.

## 영상 (9:16)

```bash
# 기본 스토리보드(9샷 · 11마디 ≈ 21.45초)를 라이브 스튜디오에서 렌더
node tools/capture-short.mjs video \
  --out downloads/hev-ev-3d-content/2026-12-16/hev-ev-3d-short.mp4 \
  --music downloads/hev-ev-3d-content/2026-12-16/audio/627926-thehorsevalse.mp3 \
  --music-start 47.647

# 로컬 체크아웃으로 같은 작업
node tools/capture-short.mjs video --serve . --out out.mp4

# 다른 스토리보드 / 길이 / 해상도
node tools/capture-short.mjs video --storyboard my-storyboard.json --duration 18
node tools/capture-short.mjs video --work /tmp/work --resume      # 끊긴 캡처 이어서

# BGM 없이
node tools/capture-short.mjs video --out out.mp4
```

| 옵션 | 기본 | 설명 |
| --- | --- | --- |
| `--out <mp4>` | `downloads/hev-ev-3d-content/<날짜>/hev-ev-3d-short.mp4` | 출력 |
| `--url <url>` / `--serve <dir>` | 라이브 URL | 소스 |
| `--storyboard <json>` | 내장 스토리보드 | `{ "shots": [...] }` (아래 스키마) |
| `--music <mp3>` `--music-start <sec>` | 없음 | CC0 BGM 과 시작(다운비트) 초. `loudnorm I=-15 TP=-2` 2패스 + 페이드 |
| `--fps` / `--crf` / `--duration <초>` | 30 / 19 / 내장 | 인코딩·길이(샷 비율 유지) |
| `--width` `--height` `--dpr` | 540 × 960 @2 → 1080×1920 | CSS 뷰포트(≤860px 모바일 레이아웃) × DPR |
| `--work <dir>` | `<out 폴더>/.capture-work` | 캡처 프레임·concat·capture-meta.json |
| `--resume` | off | 이미 있는 프레임은 건너뛰고 이어서 |
| `--keep-frames` | on | 캡처 프레임(jpg) 보존 |

### 렌더 방식과 규칙
- 스튜디오 `capture(true)` 로 UI를 숨기고, `.capture-frame`(코너·버튼)은 CSS 로 추가 숨긴다.
- `requestAnimationFrame` 을 정지시키고 `studio.update(dt)` · `renderer.render()` 를 직접 호출해
  **결정적 키프레임**만 캡처한다(느린 소프트웨어 GL 에서도 결과가 같다).
  - `frames: 1` → 정지 프레임을 ffmpeg `concat` 으로 길이만큼 유지
  - `frames > 1` + `timeStep` → 동력 흐름 입자를 위상 이동(6프레임 루프, 8fps 재생)
  - `frames > 1` + `explodeFrom/explodeTo` → 분해 0→100% 6단(`easeInout`), 캡션 카운터 연동
- 캡션은 DOM 오버레이(`#shortcap`, Pretendard) 로 페이지 안에서 합성 → 1080×1920 스크린샷에 그대로 담긴다.
  **글씨는 절대 확대·축소하지 않는다**(줌인/아웃 금지 규칙 — 카메라·부품만 움직이고 캡션은 고정).
- ffmpeg: `-f concat` → `fps=30` CFR · `yuv420p` · bt709 · libx264 → 2패스 loudnorm AAC 192k → `+faststart`.
- 영상 안내 문구에 GitHub 저장소 링크를 넣지 않는다(스튜디오 URL `hwani27.github.io/hwani-gallery/hev-ev-3d-studio/` 만 사용).

### 스토리보드 샷 스키마
```jsonc
{
  "id": "flow-ev",
  "duration": 1.9504,                 // 초
  "config": {
    "mode": "ev",                     // hev | ev | compare
    "flow": "ev-drive",               // ev-drive | hev-regen | hev-boost | ev-charge
    "explode": 0,                     // 0~1
    "theta": 0.86, "phi": 1.06,       // 카메라 각도(생략 시 스튜디오 기본)
    "radiusMul": 0.95                 // 거리 배율(생략 1)
  },
  "frames": 6,                        // 캡처 키프레임 수(기본 1)
  "timeStep": 1.19,                   // 키프레임마다 studio.time += (동력 흐름 위상)
  "thetaStep": 0.0,                   // 키프레임마다 카메라 궤도 회전(rad)
  "loop": true, "playFps": 8,         // true: 프레임 순환 재생 / false: 한 번 재생 후 유지
  "explodeFrom": 0, "explodeTo": 1, "explodeEase": "inout",   // 분해 애니메이션
  "caption": {
    "kicker": "05 · 동력 흐름 ① EV 주행", "kickerColor": "cyan",  // cyan | amber | red
    "tag": "FLOW",
    "title": "배터리 → e-Axle → 바퀴",   // <br>, <em>(청록) <em class="hev">(주황) HTML 허용
    "sub": "모터 단독으로 차를 움직입니다",
    "stats": [{ "k": "리어 e-Axle", "v": "168 kW", "c": "ev" }],  // 최대 3칸, c: ev|hev|ok|cmp
    "counter": { "label": "분해율", "values": ["0%", "8%", "32%", "68%", "92%", "100%"] },
    "link": { "label": "직접 돌려보기", "url": "hwani27.github.io/...", "note": "…" },
    "footer": ["POWERTRAIN LAB", "아빠의 차고와 일기"]
  }
}
```
내장 스토리보드: hook → HEV → EV → 나란히 → 분해 0→100% → EV 주행 → HEV 회생제동 → 엔진+모터 가속 → 직접 돌려보기 (9샷 · 11마디).

## 블로그 스틸 (16:9 PNG)

```bash
node tools/capture-short.mjs stills --out-dir downloads/hev-ev-3d-content/2026-12-16/blog-stills
node tools/capture-short.mjs stills --out-dir out --only 04,05,06    # 일부만 다시
```

- 기본 6장(1600×900@1): `01_compare_base` · `02_compare_explode76` · `03_ev_drive_flow` ·
  `04_hev_boost_flow` · `05_hev_regen_flow` · `06_ev_charge_flow`
- 스튜디오 UI(헤더·패널·부품 레일)는 CSS 로 숨기고, 라벨(`__studio.labels`)은 켜서 캡처한다.
  하단 스크림 + 캡션(킥커·제목·부제·메타)을 DOM 오버레이로 합성.
- 옵션: `--out-dir`, `--width`(1600) `--height`(900) `--dpr`(1), `--only <파일 앞글자,…>`, `--url`/`--serve`.

## 알려진 한계
- 헤드리스 SwiftShader(소프트웨어 GL) 환경에서는 페이지 스크린샷 한 장이 수 초 걸릴 수 있어
  29프레임 렌더에 수 분이 걸린다(CPU 부하에 따라 변동). `--resume` 으로 분할 실행 가능.
- 동력 흐름 루프는 6키프레임 → 8fps 재생이라 입자가 완전히 매끄럽지는 않다(정지 프레임 컷보다는 생동감 우선).
- 분해 100%에서는 카메라가 14% 물러나지만 일부 부품 끝이 화면 가장자리에 닿을 수 있다.
- `--serve` 는 단순 정적 서버라 Range 요청을 지원하지 않는다(GL B·영상 스트리밍 불필요).
- 결과물의 BGM 은 반드시 CC0 1.0 트랙만 사용하고 출처(Freesound 번호·아티스트·라이선스)를 기록한다.

## 2026-12-16 첫 결과물
- 영상: `downloads/hev-ev-3d-content/2026-12-16/hev-ev-3d-short.mp4` — 21.467초 / 644프레임 / 1080×1920 / 3.48MB / H.264+AAC
- BGM: "Behringer Neutron One Synth Challenge Tune (Prog/Tech - House/Trance -ish?)" — thehorsevalse (Freesound #627926, CC0 1.0), 47.647초부터 11마디
- 커버: `cover_v3_yt.jpg` · 스틸: `blog-stills/*.png` 6장 · 문안: `upload_texts.md` · 기록: `CREDITS.md`
