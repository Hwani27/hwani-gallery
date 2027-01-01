# 별자국 미니앱 자료

이 앱(별자국)은 작품 모음에 올라간 원작 "루멘"의 화면과 놀이를 앱인토스 미니앱으로 다시 만든 것입니다. 저장소에는 빌드 결과만 있어서, 소스 대신 그 화면의 내용(문장, 별자리 선, 숫자)을 읽어 클라이언트 전용 앱으로 다시 구성했습니다.

## 음악

- 별빛 마을 댄스 파티 EDM 네 곡(`public/audio/party-1.mp3` ~ `party-4.mp3`): 개발자가 직접 준비해 제공한 음원입니다(2026-12-19). 앱에 맞게 128kbps MP3로 다시 인코딩만 했습니다.

## 그림

- 행성·태양·달·지구(낮, 밤, 구름, 법선, 반사), 토성 고리, 은하수 지도: **Solar System Scope** (https://www.solarsystemscope.com/textures/), Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). NASA 자료를 바탕으로 만든 지도입니다.
  - 바꾼 점: 모바일에서 쓰도록 WebP로 다시 인코딩했습니다(2048px, quality 82). `scripts/make-textures.py` 로 다시 만들 수 있습니다.
  - 2026-12-17: 지구(낮·밤·구름·법선·반사)·달·수성·금성·화성·목성·토성·천왕성·해왕성·태양·은하수 지도를 Wikimedia Commons 에 올라온 같은 Solar System Scope 원본(8K, CC BY 4.0)에서 4K WebP로 다시 받았습니다. https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_8k_earth_daymap.jpg
  - 에리스, 하우메아, 마케마케 지도는 Solar System Scope 의 상상도이고, 앱에도 그렇게 적었습니다.
- 명왕성, 이오, 유로파, 가니메데, 칼리스토, 타이탄 지도: NASA 3D Resources (https://github.com/nasa/NASA-3D-Resources, "Images and Textures" 폴더). 저장소 안내에 "free and without copyright"로 적힌 NASA 자료입니다. 크기를 줄였고, 흑백인 유로파·가니메데·칼리스토는 옅은 색을 입혔습니다. NASA 로고나 NASA가 이 앱을 보증한다는 표현은 쓰지 않습니다(NASA 이미지 사용 지침).
  - public/textures/pluto.jpg ← Pluto/Pluto.jpg
  - public/textures/io.jpg ← Jupiter - Io (A)/Jupiter - Io (A).jpg
  - public/textures/europa.jpg ← Jupiter - Europa/Jupiter - Europa.jpg
  - public/textures/ganymede.jpg ← Jupiter - Ganymede/Jupiter - Ganymede.jpg
  - public/textures/callisto.jpg ← Jupiter - Callisto/Jupiter - Callisto.jpg
  - public/textures/titan.jpg ← Saturn - Titan/Saturn - Titan.jpg
- 출처를 확인할 수 없는 표면 높낮이 지도(원작의 bump 지도)는 넣지 않았습니다. 대신 색 지도에서 밝기 차이를 읽어 지형 기복을 옅게 주고(수성·금성·화성·달), 지구는 같은 배포본의 법선 지도를 씁니다.
- 앱 안의 3D 장면 화면 아래에 "행성 지도: Solar System Scope(CC BY 4.0)"라고 출처를 밝힙니다.

## 3D 모델 (테슬라 로드스터·발사대 안내 로봇)

- **테슬라 로드스터**: Sketchfab "Tesla Roadster 2.0 (Will be enchanced soon)" by **Michael** (https://sketchfab.com/gmmichaelonearth), **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).
  - 원본: https://sketchfab.com/3d-models/tesla-roadster-20-will-be-enchanced-soon-8d5da3904e434fc3830edf558cb9014d
  - 파일: `public/models/tesla-roadster.glb`
  - 바꾼 점: 모바일에서 빠르게 열리도록 텍스처를 256px WebP 로 줄이고(원본 2,048px 231장 → 142장), 삼각형을 552,876개에서 79,303개로 줄였으며, Draco 로 압축했습니다(원본 41.5MB → 1.16MB).
    쓰지 않는 투과(KHR_materials_transmission)·광택(KHR_materials_specular) 확장과 반투명 설정을 걷어 내고, 밤하늘에서도 형태가 읽히도록 금속도를 낮췄습니다. 쐐기형 실루엣·바퀴·유리창·색은 그대로입니다.
  - 탈 것용 파일: `public/models/car/roadster.glb` — 폰에서 가볍게 돌도록 텍스처를 하나도 쓰지 않습니다. 원본 색 텍스처의 색을 정점 색으로 옮겨 굽고(은색 차체·검은 지붕·미등 등), 금속·거칠기·노멀·투과·광택 텍스처는 평균값으로 바꿔 지웠습니다. 처음에는 삼각형 181,408개(0.81MB)였고, 2026-12-23 에 같은 차를 44,999개, Draco 압축 0.23MB 로 다시 다듬었습니다. 차체의 잔틈을 메워 다시 싸고, 창·지붕·옆면·미등의 경계를 위 `tesla-roadster.glb` 의 그림에서 잰 매끈한 선으로 새로 나눴습니다. 앞쪽에는 원래 있던 접힌 선을 따라 가는 검은 전조등 선을 넣었습니다. 차체·유리·미등은 재질을 나눴고, 차종·크기·바퀴는 그대로입니다. 모든 재질은 불투명으로 그립니다.
  - 앱 안: 첫 화면 3D 우주(태양계)의 **지구~화성 사이 궤도를 나는 차**(가벼운 파일)와, 행성 표면에서 고르는 **탈 것**(사이버트럭·SUV와 같은 차량 알약)으로 나옵니다. 평소에는 바닥을 달리고, 부스트를 누르면 압축 공기를 아래로 뿜으며 점프하듯 솟아오릅니다(공중에서 또 누르면 더 높이).
  - 이 모델은 신형 로드스터 콘셉트를 팬이 만든 것입니다. 실제로 2018년 팰컨 헤비에 실려 우주로 간 1세대 로드스터와는 다른 차이고, 앱 안 설명에도 그렇게 적었습니다.
- **발사대 안내 로봇**: three.js 예제 "RobotExpressive" — 원작 **Tomás Laulhé**(https://www.patreon.com/quaternius), **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/). 표정 morph target 추가·FBX2GLTF 변환·재질 정리는 **Don McCurdy**가 했고, three.js 저장소(**MIT**)의 예제 배포본을 씁니다.
  - 원본: https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/RobotExpressive/RobotExpressive.glb (저장소 안 `examples/models/gltf/RobotExpressive/README.md` 에 라이선스 표기)
  - 파일: `public/models/space-bot.glb` (464KB, 3,237 삼각형, 애니메이션 14개 중 Idle·Wave 사용, 텍스처 없이 정점 색만). 원본을 그대로 넣었습니다.
  - 앱 안: 행성 표면 발사대 옆에서 로켓 쪽을 보고 Idle 로 서 있다가 이따금 Wave 로 손을 흔듭니다. 운석이 가까이 떨어지면 로봇도 새카맣게 그을립니다.
- 로드스터는 테슬라와 관계없는 팬 모델입니다. 앱은 테슬라와 관계가 없고, 테슬라가 이 앱을 보증한다는 뜻이 아닙니다.
- **별빛 동물원 큐브 동물 10종**: **Kenney Cube Pets 3.0** — **CC0 1.0 Public Domain** (https://creativecommons.org/publicdomain/zero/1.0/, 2026-12-21 빌드). 출처: https://kenney.nl/assets/cube-pets. 상업 이용 무료·출처 표기 의무 없음(앱 출처 칸에 함께 적어 둡니다).
  - 파일: `public/models/zoo/{dog,cat,panda,penguin,fox,lion,tiger,giraffe,unicorn,dragon}.glb` — 원본 45종 가운데 10종을 골라 공용 `Textures/colormap.png`(10.6KB)를 각 GLB 안에 넣고, 쓰지 않는 동작 클립을 덜어내고, 형상을 `KHR_draco_mesh_compression`(gltf-transform 4.5.1 draco)으로 압축했습니다(원본 2.4MB → 합계 1.01MB, 10종 모두 키 약 0.95~2.45m 로 맞춰 지면 y=0 에 붙임). 원본 모델의 정면이 +z 라 게임에서는 `rotation.y` 로 진행 방향을 맞춥니다.
  - 남긴 동작 11개: `static` · `idle` · `walk` · `run` · `eat` · `jump` · `spin` · `dance` · `wave` · `sniff` · `look-around` (원본 23개 중). 앱 안에서는 별빛 마을 옆 **별빛 동물원**의 우리 8칸에서 `AnimationMixer` 로 재생합니다.
- **🦓 사파리파크 · 경마장 동물 8종 (정통 비율 · CC0 1.0)** — 별빛 동물원의 큐브 동물과 다른 세트입니다. 모두 **CC0 1.0 Public Domain** (https://creativecommons.org/publicdomain/zero/1.0/, 상업 이용 무료·출처 표기 의무 없음). 2026-12-25 빌드, 사용자 에셋 승인 후 반영. **2026-12-26**: GLB 안에 애니메이션 클립이 0개이던 정적 모델 4종(코끼리·기린·사자·코뿔소 — Mint.gg·Grab3D)과 그걸 흉내 내던 정점 셰이더 절차 보행을 빼고, 그날 같은 팩(Quaternius Ultimate Animated Animal Pack)에서 리깅+클립 5종(숫사슴·사슴·알파카·여우·늑대)을 추려 빈 우리 두 곳(사슴·알파카 초원 · 늑대·여우 바위산)에 들였습니다.
  - `public/models/safari/horse.glb` — **Horse** · Quaternius *Ultimate Animated Animal Pack* (https://quaternius.com/packs/ultimateanimatedanimals.html, CC0 1.0). 2,182 삼각형 · 내장 애니 11종 중 Idle·Walk·Gallop 사용 · 원본 682,356B → Draco 347,096B.
  - `public/models/safari/horse-white.glb` — **Horse White** · 같은 Quaternius 팩 (CC0 1.0). 2,182 삼각형 · 11종 중 같은 동작 · 원본 682,260B → Draco 346,400B.
  - `public/models/safari/zebra.glb` — **Zebra** · Quaternius *Farm Animal Pack* (https://quaternius.com/packs/farmanimal.html, CC0 1.0). 1,354 삼각형 · 내장 애니 5종(Idle·Walk·Run·Jump·WalkSlow) 중 Idle·Walk·Run 사용 · 원본 401,328B → Draco 198,712B.
  - `public/models/safari/stag.glb` — **Stag**(숫사슴) · 같은 Quaternius *Ultimate Animated Animal Pack* (CC0 1.0, GLB `asset.copyright` = `"Stag" by Quaternius, CC0 1.0`; 3D Valley 미러 https://static.3dvalley.com/qt/ultimateanimatedanimals.Stag/Stag.glb 경유). 3,670 삼각형 · 38뼈 스킨 · 내장 애니 13종 중 Idle·Walk·Gallop 3종만 남김 · 원본 1,993,932B → Draco 336,988B.
  - `public/models/safari/deer.glb` — **Deer**(사슴) · 같은 Quaternius 팩 (CC0 1.0). 2,098 삼각형 · 46뼈 스킨 · Idle·Walk·Gallop 3종 · 원본 1,952,076B → Draco 370,428B.
  - `public/models/safari/alpaca.glb` — **Alpaca**(알파카) · 같은 Quaternius 팩 (CC0 1.0). 2,056 삼각형 · 46뼈 스킨 · Idle·Walk·Gallop 3종 · 원본 745,168B → Draco 331,340B.
  - `public/models/safari/fox.glb` — **Fox**(여우) · 같은 Quaternius 팩 (CC0 1.0). 1,848 삼각형 · 51뼈 스킨 · Idle·Walk·Gallop 3종 · 원본 1,846,928B → Draco 396,576B.
  - `public/models/safari/wolf.glb` — **Wolf**(늑대) · 같은 Quaternius 팩 (CC0 1.0). 1,962 삼각형 · 51뼈 스킨 · Idle·Walk·Gallop 3종 · 원본 1,857,336B → Draco 395,872B.
  - 합계 8종 2,723,412B(약 2.72MB). 화면에는 **사파리파크**(사바나 초원 얼룩말 5마리 · 사슴·알파카 초원 숫사슴 2·사슴 3·알파카 3 · 늑대·여우 바위산 늑대 2·여우 2 · 말 타기 — 탈것은 말 2필)와 **경마장**(말 2종 4필 — 나와 친구 셋은 말을 타고 경주, `scene/safariRace.ts`·`scene/surfaceSafari.ts`). 아카시아 나무·바위·울타리·트랙·관람석은 절차 메시(추가 에셋 0B).
  - **애니메이션(2026-12-25/26 GLB 실측)**: 8종 모두 GLB 내장 클립을 `AnimationMixer`로 재생합니다 — `horse`·`horse-white` 11종(`AnimalArmature|Idle` · `Walk` · `Gallop` 등) · `zebra` 5종(`Idle` · `Walk` · `Run` · `Jump` · `WalkSlow`) · Quaternius UAA 5종 3종(`Idle` · `Walk` · `Gallop` — 서성임 속도가 1.8 m/s 를 넘으면 Gallop). 절차 보행(정점 셰이더)으로 움직이는 모델은 없습니다. 8종 모두 `scene/safariAnimalToon.ts` 의 토온(셀) 셰이더 + 별빛 팔레트 + 얼굴 데칼을 입습니다.

## 숫자와 별

- 행성 지름, 거리, 표면 중력 비율: NASA Planetary Fact Sheet를 바탕으로 한 루멘의 값. NASA 자료는 퍼블릭 도메인입니다. https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- 빛이 가는 시간: 그 평균 거리로 계산한 루멘의 평균값.
- 보이저 1호: 2026년 11월쯤 지구에서 빛으로 약 하루 거리라는 루멘의 설명.
- 별의 적경·적위와 별자리 선: 루멘 빌드에 들어 있던 좌표. 좌표 자체는 천문 관측값이고, 이야기 문장은 루멘에 적힌 짧은 설명을 그대로 썼습니다.
- 별 위치는 2000년 기준이라 세차 운동만큼 조금 어긋납니다.
- 우주정거장: 인터넷으로 궤도 정보를 받지 않습니다. 기울기 51.6도, 주기 약 92.7분의 원 궤도를 앱 안에서 계산한 모형이고, 화면에도 실제 위치가 아니라고 적었습니다. 실제 궤도 자료가 없으면 지나가는 시각을 맞힐 수 없어서, 날짜별 통과 시각 목록은 뺐습니다.
- 오늘 밤 달 모양: 2000년 1월 6일 18:14 UTC 삭을 기준으로 평균 삭망월 29.530588853일을 더해 계산합니다. 2026년 11월 24일, 12월 24일 보름 시각과 맞는지 `scripts/self-check.ts` 에서 확인합니다.
- 보이저 1호: NASA 제트추진연구소는 2026년 11월 18일에 지구에서 빛으로 하루 거리에 닿는다고 발표했습니다.

- 행성 위치: JPL "Approximate Positions of the Planets"(E. M. Standish)의 케플러 요소(1800~2050년용)로 앱 안에서 계산합니다. 2026~2027년 충과 최대 이각이 일본 국립천문대 역서·발표 날짜와 맞는지 `scripts/self-check.ts` 에서 확인합니다.
- 삭과 망: J. Meeus, Astronomical Algorithms 49장의 주요 보정항. 2027년 1~4월 보름 시각과 15분 안쪽으로 맞는지 확인합니다.
- 유성우: 해마다 극대가 오는 무렵의 날짜만 넣고 "무렵"으로 표시합니다(한국천문연구원 3대 유성우: 사분의자리, 페르세우스자리, 쌍둥이자리).

- 별 색과 밝기, 추가 별자리 12개의 선: d3-celestial(Olaf Frohn, BSD-3-Clause)의 Hipparcos 별 자료와 별자리 선. `scripts/build-sky-data.py` 로 `src/data/skyStars.ts` 를 만듭니다. 별 색은 B-V 색지수를 대략의 분광형 색으로 바꾼 것입니다.
- 은하수: 은하 적도(J2000 은하 북극 적경 192.85948°, 적위 27.12825°)를 따라 그린 띠입니다. 실제 은하수의 밝기 모양이 아니라 위치를 알려 주는 그림입니다.

## 우주 역사와 우리 하늘

- 날짜별 우주 역사 62개: NASA, ESA, JAXA, 한국항공우주연구원, 대한민국 정책브리핑(우리별 1호, 다누리, 누리호) 발표 날짜. 날짜는 그 일이 일어난 곳에서 널리 쓰는 날짜이고, 한국 일은 한국 날짜입니다.
- 천상열차분야지도: 1395년, 별 1,467개, 고구려 천문도 탁본 바탕, 국보, 국립고궁박물관(국가유산청 설명).
- 견우직녀, 좀생이별, 칠성, 남두육성, 남극노인성: 전해지는 풍속과 이야기로 소개합니다.
- 하우메아 모양과 고리: Ortiz 외(2017, Nature 550:219) 별 가림 관측. 세 축 약 2,322×1,704×1,026km, 고리 반지름 약 2,287km·폭 70km.
- 행성 카드 위성 수: NASA/JPL 위성 목록(2026년 10월 확인) 토성 293, 목성 115, 천왕성 29, 해왕성 16. 새로 발견되면 바뀝니다.

## 퀴즈와 설명을 확인한 자료

- 행성 숫자(공전·자전 주기, 위성 수, 표면 중력, 평균 온도): NASA Planetary Fact Sheet, NASA Science 행성 소개.
- 지구 겉면의 물 약 71%: 미국 지질조사국(USGS) Water Science School.
- 해왕성 바람(시속 약 2,000km 이상): 보이저 2호 관측, NASA.
- 별 밝기와 위치, 북극성 높이(서울 위도 약 37.5도): 별 좌표와 앱 안의 계산(`scripts/self-check.ts`).
- 별자리 이름: 국제천문연맹 88개 별자리의 한국어 이름(한국천문학회 표기).

## 글꼴

IBM Plex Sans KR. Copyright 2017 IBM Corp. SIL Open Font License 1.1. 이 앱이 쓰는 글자만 추려 `src/assets/fonts/` 에 넣었습니다. 실행 중에 글꼴 서버로 요청하지 않습니다.

OFL 의 예약 글꼴 이름(Plex)을 지키려고, 줄인 글꼴의 내부 이름은 "Lumen Sans" 로 바꿨습니다. 글자를 바꾼 뒤에는 `npm run fonts` 로 다시 만들고, `npm run check` 로 빠진 글자가 없는지 확인합니다. 원본은 `@ibm/plex-sans-kr` 1.1.0 입니다.

## 광고

광고는 앱인토스 인앱 광고 SDK만 사용합니다. 광고 자리별 노출·보상 횟수는 토스 Analytics(`lumen_ad`)와 이 기기에만 셉니다. 개인 정보는 남기지 않습니다. 광고 그룹 ID는 `src/bannerAds.ts` 와 `src/fullscreenAds.ts` 의 별자국 콘솔 값입니다.

## 관측 도구 하늘 자료

- d3-celestial 0.7.35 (Olaf Frohn, BSD-3-Clause) 의 data 폴더에서 scripts/build-observe-data.py 로 뽑았습니다.
  - stars.6.json(Hipparcos 목록 기반, 6등급까지 별 5,044개), constellations.json·constellations.lines.json(88개 별자리, 한국어 이름 포함),
    messier.json(메시에 천체 110개), mw.json(은하수 윤곽), starnames.json(별 한국어 이름)
  - 메시에 천체의 한국어 이름은 널리 쓰는 이름만 직접 적었고, 나머지는 번호와 종류로만 씁니다.
  - BSD-3-Clause 고지: Copyright (c) 2015, Olaf Frohn. All rights reserved. 소스와 바이너리 재배포 시 이 저작권 표시, 조건 목록, 면책 조항을 유지합니다.
- 달 위치 공식: Paul Schlyter, "How to compute planetary positions"(공개 자료)의 식을 직접 구현했습니다.

## 새 체험의 자료와 계산

- 내 생일 별: 별까지 거리는 히파르코스·가이아 위성의 연주시차 측정에서 널리 쓰이는 대표값을 반올림했습니다(`src/data/birthdayStars.ts`). 측정 오차로 한두 해쯤 다를 수 있다고 화면에 적었습니다.
- 스윙바이 체험: 행성 위치는 JPL 근사 케플러 요소, 행성 곁을 지날 때는 패치드 코닉 쌍곡선 꺾임각 공식을 씁니다. 체험이 되도록 지나간 거리를 20배 줄여 계산한다고 화면에 적었습니다(`src/lib/swingby.ts`).
- 유성우: 극대일, 시간당 최대 수(ZHR), 복사점은 국제유성기구(IMO) 유성우 달력의 대표값입니다.
- 오늘의 별자리, 나만의 별자리: 별자리 선과 별 위치는 위 d3-celestial 자료를 그대로 씁니다.

## 우주의 역사 (2026-11-22)

- 시기·온도: 표준 우주론(람다 CDM) 일반 값을 반올림 — NASA Universe 101(WMAP/Planck), ESA Planck 공개 자료, NASA Webb 초기 우주 설명. 달 생성은 거대 충돌설(테이아), 최초 생명 흔적은 약 35억 년 전 스트로마톨라이트 등 일반적으로 소개되는 값.
- 문구는 모두 직접 썼고(박물관·외부 안내문 문장을 옮기지 않음), 그림은 HistoryScreen 캔버스 코드로 직접 그렸어요.

## 블랙홀·암흑물질 (2026-11-22)

- 블랙홀 3D(scene/blackhole.ts): 셰이더로 직접 그림. 크기 비율은 슈바르츠실트 반지름 기준(광자 구 1.5 Rs, 가장 안쪽 안정 궤도 3 Rs). 원반 뒷면이 휘어 보이는 모습은 근사 표현. 궁수자리 A* 질량·거리와 2022년 EHT 공개는 EHT·ESO 보도자료 기준.
- 암흑물질 실험(DarkMatterScreen): 회전 곡선은 우리은하 크기의 단순 모형(평탄 속도 220 km/s). 츠비키(1933)·루빈과 포드(1970년대)·중력 렌즈·암흑물질 비율(Planck 2018: 전체 에너지의 약 27%)은 일반 교육 자료 기준.
- 미래의 우주(우주의 역사 17~24장면): 태양 밝기 증가·적색 거성·백색왜성(NASA 태양 일생 자료), 안드로메다 접근 속도 약 110 km/s와 45억 년 뒤 만남(NASA 2012 허블 연구), 충돌 확률 약 50%(Sawala 외 2025, Nature Astronomy), 적색왜성 수명·별 생성 종료·블랙홀 증발·열적 죽음(Adams & Laughlin 1997 등 일반 소개 값). 모두 예측임을 화면에 밝힘.
- 내 몸의 원소: 몸 구성(질량 %)은 일반 생리학 교과서 값, 원소의 기원은 Jennifer Johnson, "Populating the periodic table: Nucleosynthesis of the elements", Science 363 (2019)과 NASA·SDSS 공개 그림 '원소의 기원 주기율표'에서 가장 큰 몫만 사용.
- 별지기 수첩 '별의 일생' 장: M16 창조의 기둥(허블 1995·웹 2022), 알비레오 색 대비, 폴룩스(주황 거성·행성 Thestias), M57·M27 행성상 성운, M1 게 성운(1054년 송나라 기록·게 펄서 초당 약 30회 자전) — NASA·ESA·메시에 목록 일반 자료.

## 로켓 발사 (2026-11-28)

행성 표면에서 로켓에 타고 그 천체를 떠나는 연출에 쓴 3D 모델과 표면 질감입니다. 모두 저작권 없이 쓸 수 있는 CC0(퍼블릭 도메인) 자료이고, 화면에는 출처를 따로 표시하지 않아도 되지만 여기에 적어 둡니다.

- 모델: 3dassets.dev "Rocket Launch Pad and Gantry" (기여자 3D Assets, CC0 1.0, https://3dassets.dev/packs/rocket-launch-pad-and-gantry) 중 1단·인터스테이지·2단·페어링·엔진 클러스터·격자핀·발사대(집게)·화염굴절판·겐트리·스트롱백·피뢰탑·조명탑 조각. `public/models/rocket/*.glb`, 모델에 UV가 없어 앱에서 원통·상자 좌표로 UV를 만들어 씁니다.
- 표면 질감: ambientCG (CC0 1.0) — Metal 009(브러시 스테인리스, 선체), Metal 032(회색 금속, 구조물), Tiles 052(검은 타일, 엔진부). 1024px WebP로 줄여 `public/textures/rocket/` 에 넣었습니다.
- 로켓 소리(`src/lib/rocketAudio.ts`)는 오디오 파일 없이 Web Audio 로 합성합니다.

## 사이버트럭 (2026-11-29)

행성 표면에 세워 두고 타서 달리는 전기 픽업입니다.

- 모델: Poly Pizza "Cybertruck" by **Mobolaji** (https://poly.pizza/m/Jpar3f32mt), Creative Commons Attribution 4.0 (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). `public/models/truck/cybertruck.glb` (1.0MB, 약 1.5만 삼각형).
  - 바꾼 점: 길이 5.6m·높이 약 2.0m 가 되도록 크기를 맞췄고, 게임의 하늘 환경 지도에 맞춰 재질(스테인리스·검은 유리·타이어)만 새로 입혔습니다. 앞뒤 방향을 게임 기준(+x)으로 돌리고, 네 바퀴를 각자의 중심에 묶어 굴러가게 했습니다.
  - 출처는 앱 안(하늘 단계 자료 화면)에도 "표면의 사이버트럭 모델: Mobolaji(CC BY 4.0, poly.pizza)" 로 적습니다.

## 차량 샘플 (2026-11-29)

행성 표면에서 폰 프레임을 비교해 볼 수 있도록 폴리곤 수가 크게 다른 차량 세 가지를 고를 수 있게 했습니다. 모두 로그인 없이 받을 수 있는 모델이고, 모델 파일은 `public/models/car/` 에 있습니다. 화면(정보 시트 아래)에도 출처를 적습니다.

- **사이버트럭** — Poly Pizza "Cybertruck" by **Mobolaji** (https://poly.pizza/m/Jpar3f32mt), Creative Commons Attribution 4.0 (CC BY 4.0). `public/models/truck/cybertruck.glb`, 약 1만 9천 삼각형. 전기차라 전기 모터 주행음이 납니다.
- **SUV** — Grab3D "SUV" (https://grab3d.com/models/vehicles/suv/), CC0 1.0 (Cozy Vehicles Kit). `public/models/car/suv.glb`, 약 3만 5천 삼각형(PBR 텍스처 포함).
- 세 차량 모두 길이를 실물 비율에 맞추고 바닥을 지면에 붙였고, 바퀴는 모델의 바퀴 노드를 찾아 제자리에서 굴러가게 묶었습니다(뒤에 달린 스페어 타이어는 제외).
- 내연기관 차량(SUV 등)의 엔진·배기음은 오디오 파일 없이 Web Audio 로 합성합니다(`src/lib/surfaceDriveSound.ts`).

## Kenney 차량 7종 (2026-12-23)

표면 탈 것에 Kenney Car Kit 3.1 (CC0 1.0 Public Domain)의 차량 7종을 정식 차량 목록에 추가했습니다(2026-12-23 레이싱 업그레이드로 `차량 샘플` 구분을 없애고 기존 차종과 같은 줄에서 고릅니다). 경찰차·택시·트럭 3종은 무료로 처음부터 고를 수 있고, 소방차·경주차·배달 트럭·구급차 4종은 별가루 상점 '탈것'에서 별가루로 사야 타요(2026-12-23). 도색 공방 대상은 아니에요.

- 출처: **Kenney Car Kit 3.1** — https://kenney.nl/assets/car-kit (제작·배포 Kenney, www.kenney.nl, 2026-04-02 빌드, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 앱 정보 시트에 함께 적습니다. 배포본의 `License.txt` 요지: "Car Kit (3.1) / Created/distributed by Kenney (www.kenney.nl) / License: (Creative Commons Zero, CC0)".
- 파일(`games/byeoljaguk/public/models/kenney/`): Kenney 배포본 `Models/GLB format/*.glb` 에서 골랐습니다.

  | id | 차종 | Kenney 원본 | 용량(원본 → 내장·Draco) | 삼각형 | raw 크기(가로×높이×길이) | 바퀴 노드 |
  | --- | --- | --- | --- | --- | --- | --- |
  | `police` | 경찰차 | `police.glb` | 195,336 → 50,008B | 2,304 | 1.5 × 1.31 × 3.125 | `wheel-*` 4개 |
  | `firetruck` | 소방차 | `firetruck.glb` | 232,448 → 52,916B | 2,767 | 1.5 × 1.70 × 3.40 | 4개 + `grill` |
  | `race` | 경주차 | `race.glb` | 167,272 → 45,796B | 1,952 | 1.3 × 0.73 × 2.56 | 4개 |
  | `taxi` | 택시 | `taxi.glb` | 175,608 → 46,936B | 2,072 | 1.5 × 1.50 × 2.75 | 4개 |
  | `truck` | 트럭 | `truck.glb` | 176,360 → 47,476B | 2,082 | 1.5 × 1.30 × 2.95 | 4개 |
  | `delivery` | 배달 트럭 | `delivery.glb` | 240,264 → 50,624B | 2,476 | 1.5 × 1.65 × 3.25 | 4개 + `door` |
  | `ambulance` | 구급차 | `ambulance.glb` | 233,612 → 53,852B | 2,804 | 1.5 × 1.80 × 3.25 | 4개 + `door-left/right` |

  - 합계: 원본 1,420,900B(약 1.39MB) → 내장·Draco **347,608B(약 0.34MB)**.
- 바꾼 점
  - 텍스처: Kenney GLB 는 텍스처를 밖에서 읽는(`images[0].uri = "Textures/colormap.png"`) 파일이라, 공용 `colormap.png`(12,371B, 1장)를 각 GLB 의 BIN 청크에 내장하고 `images[0]` 을 `bufferView` + `mimeType: image/png` 으로 바꿨습니다(파일 하나로 그대로 그려져요).
  - 압축: `KHR_draco_mesh_compression`(gltf-transform 4.5.1 `draco` 명령)으로 형상만 압축했습니다. 해제기는 `public/draco/`를 쓰고, 그 차를 고를 때만 내려받습니다.
  - 방향·크기: 원본 모델 앞이 +z 라 `yaw = Math.PI / 2` 로 게임 앞(+x)에 맞췄고, 길이를 4.0~5.9m(경찰차 4.5 · 소방차 5.9 · 경주차 4.0 · 택시 4.3 · 트럭 4.6 · 배달 트럭 5.2 · 구급차 5.2)로 맞춘 뒤 바닥을 지면(y=0)에 붙이고 앞뒤·좌우 가운데를 원점에 맞췄습니다.
  - 바퀴: 노드 이름이 `wheel-front-left` 같은 4개로 분리돼 있어 기존 바퀴 찾기(`surfaceTruck.ts` 의 `findWheels`)가 그대로 잡고 제자리에서 굴러가게 묶습니다.
  - 도색: 부품 전체가 `colormap` 재질 한 장을 같이 써서 차체만 따로 칠할 수 없어 `noPaint: true` 로 도색 공방 목록에서 뺐습니다.
- 주행 개성·소리: `src/data/vehicles.ts` 의 `VEHICLE_DRIVES` 에 7종을 더했고, 주행음은 새 소리를 만들지 않고 기존 프로파일을 나눠 씁니다(경찰차·택시·구급차 `suv` / 트럭 3종 `carrier` / 경주차 `race` — `src/lib/surfaceDriveSound.ts` 의 `DRIVE_ALIASES`·`DRIVE_SPECS`).
- 경광등·광원 효과: 경찰차·소방차·구급차는 사이렌을 켜면 지붕 위 경광등이 0.32초 간격으로 번갈아 켜져요(경찰차·구급차 빨강↔파랑, 소방차 빨강↔흰색). 글로우 스프라이트 2개 + 작은 발광 바 2개 + 차당 `PointLight` 1개만 쓰고, 샘플 7종은 가벼운 헤드라이트·테일라이트 글로우를 낮에도 은은하게 띄워요(밤에는 기존 빔과 함께 밝아집니다). 사이렌 소리는 파일 없이 웹 오디오로 합성해요(`src/lib/sirenSound.ts` — 경찰차 삐용삐용·구급차 삐뽀·소방차 웨에엥).

## Kenney 차량 도심·주행용 10종 추가 (2026-12-30)

별자국 표면 차량 목록과 별가루 상점 '탈것'에 **Kenney Car Kit 3.1** (CC0 1.0 Public Domain)의 도심·주행용 차량 10종을 더했습니다(2026-12-30 `https://kenney.nl/assets/car-kit` 배포본 3.1 · 2026-04-02 빌드에서 받음 · 기존 7종과 같은 저장소 `public/models/kenney/`).
새 10종은 모두 별가루 상점 '탈것'에서 팔고(기존 차종과 같은 가격 계단 · 구간 목록은 `src/lib/stardust.ts` 의 `ride-sedan`…`ride-racefuture`), 도색 공방 대상은 아니에요(`noPaint`: colormap 재질 한 장을 나눠 씀).

| vehicle id | 차종 | Kenney 원본 | 용량(원본 → 내장·Draco) | 삼각형 | raw 크기(가로×높이×길이) | 하나 |
| --- | --- | --- | --- | --- | --- | --- |
| `sedan` | 세단 | `sedan.glb` | 172,216 → 36,856B | 2,032 | 1.5 × 1.45 × 2.55 | 34 |
| `sedansports` | 스포츠 세단 | `sedan-sports.glb` | 177,676 → 38,028B | 2,088 | 1.3 × 1.25 × 2.55 | 70 |
| `hatchback` | 스포츠 해치백 | `hatchback-sports.glb` | 197,804 → 37,360B | 2,088 | 1.3 × 1.25 × 2.85 | 48 |
| `citysuv` | 도심 SUV | `suv.glb` | 207,572 → 42,108B | 2,474 | 1.5 × 1.4 × 2.55 | 40 |
| `suvluxury` | 럭셔리 SUV | `suv-luxury.glb` | 175,908 → 37,192B | 2,086 | 1.5 × 1.475 × 2.85 | 88 |
| `van` | 밴 | `van.glb` | 175,664 → 37,296B | 2,082 | 1.5 × 1.45 × 2.75 | 48 |
| `garbagetruck` | 청소차 | `garbage-truck.glb` | 268,224 → 43,400B | 3,124 | 1.6 × 1.775 × 3.45 | 70 |
| `truckflat` | 평판 트럭 | `truck-flat.glb` | 207,424 → 37,644B | 2,488 | 1.5 × 1.45 × 2.745 | 58 |
| `deliveryflat` | 평판 배달차 | `delivery-flat.glb` | 214,456 → 38,576B | 2,574 | 1.5 × 1.5 × 3.25 | 58 |
| `racefuture` | 미래형 경주차 | `race-future.glb` | 173,164 → 37,548B | 2,068 | 1.2 × 0.933 × 2.66 | 140 |

  - 합계: 원본 1,970,108B → 내장·Draco **386,008B(약 0.39MB)**. 바꾼 방법은 기존 7종과 같아요: `Textures/colormap.png`(12,371B · 512×512 · 16열×4행 팔레트 · 기존 7종과 같은 그림)를 GLB 안에 내장하고 `KHR_draco_mesh_compression` 으로 형상만 압축(`scripts/polish-models/kenney-car-kit.mjs` · gltf-transform 4.5.1). 노드 이름(`wheel-front-left` 등) · 방향(+z 앞) · 크기는 원본 그대로예요(모델 앞이 +z 라 `yaw = Math.PI / 2`).
  - 리버리(`scene/kenneyVehicleLivery.ts`)는 기존 7종 전용 그대로 두고, 새 10종은 Kenney colormap 그림 그대로에 공용 광택 지도(`scene/vehicleGloss.ts` — 차량 17종이 128×128 DataTexture 1장을 나눠 씀)와 공용 HDR 하늘 반사(`scene/vehicleSkyEnv.ts`)만 입혀요.
  - `citysuv`(Kenney `suv.glb`)는 기존 Grab3D SUV(`suv` id)와 다른 차라 id 를 `citysuv` 로 붙였어요(파일 이름은 원본 그대로 `suv.glb`).

## 자체 제작 차량 절차 텍스처 (2026-12-28)

갤러리에서 직접 만든 차량 3종(공룡차 `models/dino-trailer.gltf` · 캐리어 `models/carrier-truck.gltf` · 리무진 `models/limo-suv.gltf`)은 UV·그림 없이 재질마다 단색 PBR 색만 갖고 있었어요. 모델 파일은 한 바이트도 바꾸지 않고, 앱에서 차를 실을 때 절차 `CanvasTexture`(≤512px · `src/scene/customVehicleTexture.ts` · 외부 이미지 0B)로 공룡 피부(매끈한 세이지·올리브 높이 그라데이션 + 큼직한 소프트 얼룩)·다이아몬드 플레이트·타이어 트레드·합금 허브·램프 렌즈·패널 시트를 입히고, 창작 브랜드 데칼(DINO HAUL · STAR CARRIER · STAR LIMO — 모두 별자국 자체 제작, 상표·외부 IP 없음)을 차체 옆면에 붙입니다. 배달 트럭(Kenney Car Kit 3.1 · CC0)의 리버리(`src/scene/kenneyVehicleLivery.ts`)에는 골판 골·리벳·반사 안전 스트라이프·셔터 골·번호판·흙먼지 디테일을 더했습니다.

## Kenney Racing Kit 서킷 소품 (2026-12-23)

별자국 서킷 레이스(`games/byeoljaguk/src/scene/raceKitProps.ts`)에 Kenney Racing Kit (CC0 1.0 Public Domain)의 소품 9종을 추가했습니다.

- 출처: **Kenney Racing Kit** — https://kenney.nl/assets/racing-kit (제작·배포 Kenney, www.kenney.nl, 2018-11-07 공개, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 여기에 적습니다. 배포본 `License.txt` 요지: "Racing Kit (2.0) / Created/distributed by Kenney (www.kenney.nl) / License: (Creative Commons Zero, CC0)".
- 파일(`games/byeoljaguk/public/models/kenney-racing/`): Kenney 배포본 `Models/GLTF format/*.glb` 에서 골라 `gltf-transform` 의 Draco 압축만 적용했습니다(형상 압축, 텍스처는 원본에 내장된 그대로).

  | 파일 | 용도 | 원본 | Draco 후 |
  | --- | --- | --- | --- |
  | `bannerTowerRed.glb` · `bannerTowerGreen.glb` | 출발선 깃발 탑 | 33,992B · 34,000B | 5,352B · 5,360B |
  | `grandStandAwning.glb` | 지붕 있는 관중석 | 20,580B | 5,468B |
  | `grandStandCovered.glb` | 덮개 있는 관중석 | 15,200B | 6,156B |
  | `pitsGarage.glb` | 피트 차고 | 13,028B | 8,680B |
  | `lightPostLarge.glb` | 조명탑 | 23,536B | 5,820B |
  | `flagCheckers.glb` | 체커 깃발 | 15,188B | 5,700B |
  | `barrierRed.glb` · `barrierWhite.glb` | 빨강·흰색 바리케이드 | 3,244B · 3,252B | 1,508B · 1,516B |

  - 합계: 원본 161,996B(약 0.16MB) → Draco **72,432B(약 0.07MB)**.
- 배치: 서킷마다 출발선 좌우 깃발 탑·체커 깃발, 직선 구간 옆 관중석 2채, 출발 직선 근처 피트 차고 1~2채, 조명탑 4개, 코너 바깥쪽 바리케이드(빨강·흰색 교대, InstancedMesh 2번 그리기)를 트랙·다른 소품과 겹치지 않는 자리에만 놓습니다(블랙홀 행성 투어는 제외).

## Kenney Mini Arcade — 별빛 오락실 실내 (2026-12-23)

별빛 마을 **별빛 오락실**을 박물관처럼 걸어 들어가 꾸민 3D 실내로 만들며, 오락기·인형뽑기·핀볼·에어하키·농구·댄스 머신·경품 진열대·카운터 소품과 안내 직원·손님 모델을 Kenney Mini Arcade 1.2 (CC0 1.0 Public Domain)에서 골랐습니다.

- 출처: **Kenney Mini Arcade 1.2** — https://kenney.nl/assets/mini-arcade (제작·배포 Kenney, www.kenney.nl, 2024-07-03 공개 · 2024-07-22 1.2 갱신 빌드, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 앱 정보 시트에 함께 적습니다. 배포본의 `License.txt` 요지: "Mini Arcade (1.2) / Created/distributed by Kenney (www.kenney.nl) / Creation date: 22-07-2024 / Additional credit(s): Fleur Keijsers, Guus Vermeulen / License: (Creative Commons Zero, CC0)".
- 파일(`games/byeoljaguk/public/models/arcade/`): Kenney 배포본 `Models/GLB format/*.glb` 에서 15종을 골랐습니다.

  | 파일 | 실내에서 쓰는 곳 | 원본 | 용량(원본 → 내장·Draco) | 삼각형 |
  | --- | --- | --- | --- | --- |
  | `arcade-machine.glb` | 벽쪽 일반 오락기 4대 | `arcade-machine.glb` | 38,896 → 14,480B | 392 |
  | `claw-machine.glb` | 인형뽑기 2대(집게가 천천히 도는 동작) | `claw-machine.glb` | 72,932 → 21,448B | 730 |
  | `pinball.glb` | 핀볼 머신 | `pinball.glb` | 58,828 → 16,788B | 592 |
  | `air-hockey.glb` | 에어하키 테이블 | `air-hockey.glb` | 42,052 → 16,312B | 438 |
  | `basketball-game.glb` | 농구 슛 머신 | `basketball-game.glb` | 49,532 → 16,132B | 526 |
  | `dance-machine.glb` | 리듬 댄스 머신 | `dance-machine.glb` | 62,536 → 18,628B | 654 |
  | `gambling-machine.glb` | 슬롯형 오락기 | `gambling-machine.glb` | 55,048 → 17,580B | 626 |
  | `prize-wheel.glb` | 북쪽 벽 경품 돌림판(돌아가는 동작) | `prize-wheel.glb` | 22,556 → 14,908B | 224 |
  | `prizes.glb` | 경품 진열대 2곳 | `prizes.glb` | 42,184 → 13,792B | 464 |
  | `ticket-machine.glb` | 카운터 위 티켓 발매기(돌아가는 동작) | `ticket-machine.glb` | 28,432 → 14,984B | 277 |
  | `vending-machine.glb` | 자판기 3대 | `vending-machine.glb` | 16,228 → 11,584B | 176 |
  | `cash-register.glb` | 카운터 위 계산대 | `cash-register.glb` | 25,124 → 12,160B | 262 |
  | `wall-door-rotate.glb` | 출입문(열었다 닫히는 동작 `open-and-close`) | `wall-door-rotate.glb` | 37,888 → 22,196B | 308 |
  | `character-employee.glb` | 카운터 안내 직원(서 있기 `idle` · 반김 `emote-yes`) | `character-employee.glb` | 216,500 → 96,996B | 524 |
  | `character-gamer.glb` | 오락기 앞 손님 3명(서 있기 `idle`) | `character-gamer.glb` | 211,864 → 95,164B | 477 |

  - 합계: 원본 980,600B(약 0.94MB) → 내장·Draco **403,152B(약 0.38MB)** — 앱인토스 25MB 한도에 여유가 있어요.
- 바꾼 점
  - 텍스처: Kenney GLB 는 `images[0].uri = "Textures/colormap.png"` 로 밖의 그림을 읽는 파일이라, 공용 `colormap.png`(8,706B)를 각 GLB 안에 내장해 파일 하나로 그대로 그려지게 했습니다(차량 샘플과 같은 방식).
  - 압축: `KHR_draco_mesh_compression`(gltf-transform `draco`, edgebreaker · 위치 11비트)으로 형상만 압축했습니다. 해제기는 차량 샘플과 같은 `public/draco/`를 써요.
  - 동작: 두 사람 모델은 쓰지 않는 동작(달리기·점프 등)을 덜어 '서 있기'(·'앉기'·'반김'·'상호작용')만 남겼습니다(뼈는 그대로 두어 피부 관절이 어긋나지 않게 했어요). 인형뽑기·돌림판·티켓 발매기·출입문은 원래 들어 있는 동작을 그대로 씁니다.
  - 실내 배치는 `src/scene/arcadeInterior.ts` 에서 복셀 키트로 지은 홀(바닥·벽·천장·카운터·네온 간판) 위에 모델을 놓고, 모델 재질은 `toneMapped = false · fog = false` 로 맞춰 밤·안개에 푸르게 뜨지 않게 했습니다.

## 블랙홀에 다가가기 (2026-12-02)

- 그림과 숫자는 회전하지 않는 슈바르츠실트 블랙홀 곁에 멈춰 선 관측자를 기준으로 셈합니다: 지평선 반지름 rs = 2GM/c², 시간 지연 1/√(1 − rs/r), 그림자 반지름 sin a = (3√3/2)(rs/r)√(1 − rs/r), 조석력 da = 2GM·L/r³(키 1.8m).
- 궁수자리 A* 질량: 별 궤도 관측값 약 430만 배(Genzel·Ghez, 2020 노벨 물리학상 연구). 사건의 지평선 망원경(EHT, 2022)은 빛이 휘는 모습으로 약 400만 배를 냈습니다(EHT Collaboration, ApJL 930 L15, 2022).
- 별빛이 휘는 모습은 렌즈 식을 화면에 맞게 줄인 개념 그림이고, 원반 그림도 실제 시뮬레이션이 아닌 설명용입니다.

## 은하 충돌 (2026-12-02)

- 안드로메다은하 거리 약 250만 광년, 다가오는 속도 초속 약 110km: van der Marel et al., "The M31 Velocity Vector. III." ApJ 753, 9 (2012) 등 허블 관측.
- 충돌·합병 예측(약 45억~50억 년 뒤, 타원은하 '밀코메다'): 위 허블 연구 계열의 예측.
- 2025년 재계산(M33·대마젤란운 포함, 100억 년 안 합병 확률 약 50%): Sawala et al., "No certainty of a Milky Way–Andromeda collision", Nature Astronomy (2025), arXiv:2408.00064.
- 화면 그림은 두 은하 중심의 중력만으로 별 알갱이를 움직인 제한 삼체 모의실험(Toomre & Toomre 1972 방식)이고, 가까울 때의 역학적 마찰은 간단한 저항으로 흉내 냈습니다. 거리·크기 비율과 시간은 화면에 맞게 조정했습니다.

## 시간 여행 (2026-12-03)

- (이전) 티라노사우루스 모델: "Tyrannosaurus Rex 3D model", Mint(mint.gg), CC0 1.0 — 2026-12-03 Gobkit 팩의 티라노사우루스로 바꾸며 빠졌습니다.
- 타임머신 모델(public/models/timemachine.glb): "Sci Fi Machine"(Crystal Crossroads 모음), Gowtham(models.codelove.in), CC0 1.0 — https://models.codelove.in/models/crystal-crossroads-sci-fi-machine/
- 두 모델 모두 CC0이라 출처 표기 의무는 없지만 앱 정보 시트에도 적어 두었습니다. 웹용으로 텍스처를 512px로 줄이고 Draco로 압축했습니다(공룡 2.9MB → 0.19MB, 타임머신의 meshopt 압축은 풀고 Draco로).
- 사실: 티라노사우루스는 약 6800만~6600만 년 전 북아메리카 서부에 살았습니다. 약 6600만 년 전 지름 약 10km 소행성이 유카탄반도에 떨어졌고(칙술루브 크레이터, 지름 약 180km), 생물 종의 약 75%가 멸종했으며 새로 이어진 공룡만 살아남았습니다(Alvarez et al. 1980, Science 208; Schulte et al. 2010, Science 327).
- 약 10억 년 뒤 태양이 약 10% 밝아져 바다가 증발하기 시작하고, 약 50억 년 뒤 적색거성이 된다는 것은 표준 항성 진화 모형의 예측입니다.
- 소행성 충돌·불덩이 장면은 실제 규모를 줄인 개념 연출입니다.

## 움직이는 공룡 (2026-12-03)

- 티라노사우루스·트리케라톱스·안킬로사우루스·파키케팔로사우루스·스테고사우루스·스피노사우루스·익룡(Pterodactylus)·수장룡(Plesiosaurus): Gobkit Free Dinosaur Pack, Gobkit, CC0 1.0 — https://gobkit.com/freebies (public/models/dino/, 각 약 0.07MB, 뼈대·동작 포함). 2026-12-23: 원본 520~980 삼각형의 각진 몸통 윤곽만 둥글게 나눠 모두 약 1,600 삼각형으로 맞췄습니다(색·얼굴·동작은 원본 그대로)
- 뼈공룡(티라노사우루스 화석 골격): "T Rex Fossil Skeleton 3D model", Mint(mint.gg, Mint Modeler로 만든 모델), CC0 1.0 — https://mint.gg/free-3d-models/t-rex-fossil-skeleton. 받침대를 잘라 내고 텍스처 1024·draco로 줄임(public/models/dino/skeleton.glb). 2026-12-23: 14,581 → 5,000 삼각형, 텍스처 WebP(약 0.1MB).
- 털매머드·털코뿔소(빙하기): Fantasy Creatures 팩의 "Mammoth"·"Woolly Rhino" GLB, CC0 1.0(출처 표시 없이 상업용 사용 가능, 제작자가 AI로 만든 에셋이라고 밝힘). 매머드의 하네스(MammothTack)·코뿔소의 부러진 창(Spear)을 빼고, 동작은 Idle·Walk·Death만 남겨 루트 이동을 빼고 줄임. 2026-12-23: 공룡들과 정밀도가 맞게 매머드 6,268 → 2,400, 코뿔소 4,734 → 2,200 삼각형, 텍스처 512·WebP·draco(public/models/dino/mammoth.glb 약 0.09MB, rhino.glb 약 0.08MB). 받은 곳 주소는 확인 필요.
- 거인(지구 시간 여행 "???" 시대, 상상 속 시공간): Grab3D "Bridge Troll" GLB, CC0 1.0(출처 표시 없이 상업용 사용 가능). 원본 LICENSE에 따르면 Meshy(AI)로 만든 뒤 사람이 다듬은 모델. 사용자가 14MB → 3.2MB로 줄인 판에서 걷기·달리기를 남기고 노멀·거칠기 텍스처를 빼고 draco로 줄임(public/models/dino/troll.glb 약 0.97MB).
- 시대 배치: 백악기 끝(약 6600만 년 전, 지금의 북아메리카 서부 헬크릭)에 티라노사우루스·트리케라톱스·안킬로사우루스·파키케팔로사우루스, 쥐라기 후기(약 1억 5천만 년 전)에 스테고사우루스·익룡·수장룡. 약 9500만 년 전 북아프리카 강가(모로코 켐켐 지층 무렵)에 스피노사우루스·익룡. 같은 팩의 카르노타우루스(남아메리카)·오비랍토르(몽골)는 사는 때·곳이 달라 넣지 않았습니다. 스피노사우루스 몸길이는 약 14m로 잡았습니다(추정값 다양).
- 크기: 트리케라톱스 약 8.5m, 안킬로사우루스 약 7m, 파키케팔로사우루스 약 4.5m, 스테고사우루스 약 9m, 수장룡 약 3.5m. 익룡(프테로닥틸루스)은 실제 날개폭이 약 1m라 화면에서 보이도록 1.6m로 키웠습니다.
- 표면 땅의 실사 결(가까운 땅): Poly Haven CC0 텍스처 `rocky_terrain_02`(분화구·화산 땅), `coast_sand_rocks_02`(화성 같은 바위·모래 땅), `aerial_grass_rock`(지구 풀밭), `rock_surface`(얼음·눈) — https://polyhaven.com (색·노멀 512px WebP, public/textures/ground/, 같은 갤러리 저장소의 다른 작품에서 쓰던 파일을 그대로 가져옴)

## 우주선 (2026-12-06)

행성 표면의 탈 것에 더한 우주선입니다. 발사대 옆에 세워 두고 타면 지면에 붙어 달리는 대신 하늘로 이륙해 납니다.

- 모델: Grab3D "Sci-Fi Spaceship" (Cozy Space Kit), CC0 1.0 — https://grab3d.com/models/sci-fi/sci-fi-spaceship/ . `public/models/spaceship.glb` (Light 버전, 852KB, 17,009 삼각형, 1K 텍스처 두 장(albedo·metal/roughness), 착륙 다리 3개(`..._gear_left`·`..._gear_nose`·`..._gear_right`)가 따로 움직일 수 있는 오브젝트로 나뉘어 있고, 엔진·창문·항법등 발광부도 각각 오브젝트입니다.) 원본을 그대로 넣었습니다(압축하지 않음).
  - 바꾼 점: 게임 기준 앞(+x)으로 돌리고 길이 12m 에 맞췄습니다. 착륙 다리는 다리 축(노드 원점, 다리 맨 위)을 기준으로 2.2rad(126°) 돌려 동체 안으로 접습니다(`src/scene/surfaceTruck.ts` 의 `setGear`). 엔진 발광부는 원래 재질 그대로라 하늘에서도 빛납니다.
- 앱 안: 표면 조작부의 탈 것 목록 맨 끝 '우주선'. 타면 점프 자리가 **이륙**(뜬 뒤에는 **상승**), 타기 자리가 하늘에 뜬 동안 **착륙**으로 바뀝니다. 조이스틱 앞뒤로 가속·감속, 좌우로 선회하며 기체가 기웁니다. 최고 시속 약 346km(부스트 590km), 최고 고도 240m 로, 나는 차(로드스터)의 45m 보다 5배 넘게 높이 납니다. 지면에서는 착륙 다리를 내리고, 뜨면 접습니다.
- 소리(`src/lib/spaceshipSound.ts`): 오디오 파일 없이 Web Audio 로 합성합니다. 추진기의 낮은 험·터빈 휘잉·바람이 속도에 따라 오르내리고, 이륙·부스트·착지·탑승에 한 번짜리 효과음이 붙습니다. 소리를 끄거나 화면을 떠나면 곧바로 잦어듭니다(다른 효과음과 같은 규칙).
- 제작 방식: Blender 절차적 스크립트로 만든 모델입니다. 생성형 AI가 만든 메시·텍스처가 아니고, 스크립트를 쓸 때 AI 코딩 보조를 썼다고 제작자가 밝혔습니다(배포본 `LICENSE.txt` 의 "Origin / AI disclosure"). 그래서 아래 "AI로 만든 에셋 고지" 목록에는 넣지 않습니다.
- CC0이라 출처 표기 의무는 없지만, 앱 정보 시트에는 "SUV·우주선 Grab3D(CC0)" 로 적습니다.

## 군용 탈것 — 탱크·유틸리티 헬기 (2026-12-25)

별빛 수비대 기지 둘레 도로 바깥(탱크)과 별빛 비행장 계류장 서쪽 끝(헬기)의 전시장에 세워 두는 별가루 탈것(탱크 120 · 유틸리티 헬기 180)이에요.
개발자의 다른 게임 《지금 바로 쏴!》(`hwani-gallery/shoot-right-now`)이 쓰던 **CC0 1.0 모델 2종을 파일 그대로(바이트 동일)** 가져왔어요.

- `public/models/military/tank_quaternius_cc0.glb` (912,836B · 7,222 삼각형 · 스킨(SkinnedMesh) 3개 · 애니메이션 4클립 `TankArmature|Tank_Forward` · `Tank_Backwards` · `Tank_TurningLeft` · `Tank_TurningRight` · 포탑 `Tank_Turret`·포신 `Tank_Gun` 별도 노드)
  - 출처: **Quaternius** "Tank" — https://quaternius.com · **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/) · 《지금 바로 쏴!》 `shoot-right-now/models/tank_quaternius_cc0.glb` 그대로
  - 바꾼 점: 파일은 그대로예요. 게임에서 차체 너비 3.84m 로 맞춰 줄이고, 차체·궤도 재질은 《지금 바로 쏴!》의 군용 올리브 배색대로 다시 입혔어요. 스킨 복제는 three.js 예제 `SkeletonUtils.clone` 으로 클론 자신의 뼈를 다시 묶습니다(투명 현상 방지).
  - 앱 안: 표면 탈 것 '탱크'. 주행(전진·후진·좌회전·우회전·정지)에 맞춰 궤도 클립이 이어지고, 포탑은 ◀ 포탑 / 포탑 ▶ 버튼으로 차체와 따로 돌아가요. 소리(`src/lib/militarySound.ts`): 디젤 엔진 럼블·궤도 덜커덕·포탑 서보·해치(Web Audio 합성, 파일 없음).
- `public/models/military/heli_3dassets_28246.glb` (459,164B · 25,792 삼각형 · 애니메이션 3클립 `open` · `close` · `rotor-spin` · 확장 `KHR_materials_transmission` · `KHR_mesh_quantization`)
  - 원본: **3DAssets.dev** "#28246 Utility Helicopter" — https://3dassets.dev · **CC0 1.0** · 《지금 바로 쏴!》 `shoot-right-now/models/ext/heli_3dassets_28246.glb` 그대로 · **AI 보조 제작 표기**(3DAssets.dev 배포본)
  - 바꾼 점: 파일은 그대로예요. 길이 8.6m 로 맞춰 줄이고, 재질은 《지금 바로 쏴!》의 군용 올리브 배색대로 다시 입혔어요(투과 유리 재질은 불투명 유리로 바꿔 투과 패스를 없앰). 양옆 문 `cabin-l`·`cabin-r` 과 메인·테일 로터 `rotor-main`·`rotor-tail` 노드를 그대로 써요.
  - 앱 안: 표면 탈 것 '유틸리티 헬기'. 탑승·하차 때 `open` → 타기/내리기 → `close` 문 클립이 실제로 재생되고, `rotor-spin` 은 로터 회전값에 따라 timeScale 이 바뀌어요(지상 대기 느리게 → 이륙·비행 빠르게). 소리: 로터 찹-찹-찹 리듬·터빈 와인·문 슬라이드(Web Audio 합성).
- 합계 추가 용량 1,372,000B(약 1.31MiB). **게임 화면에는 AI 표기를 보이지 않고**, 이 CREDITS 문서에만 적습니다.

## AI로 만든 에셋 고지

아래 3D 모델은 제작자가 AI로 만들었다고 밝힌 에셋이에요(모두 CC0 1.0). 스토어나 심사에서 AI 사용 고지를 요구하면 이 목록을 그대로 쓰면 돼요.

- 털매머드·털코뿔소(빙하기): Fantasy Creatures 팩, 제작자가 AI로 만든 에셋이라고 밝힘.
- 거인(??? 시대): Grab3D "Bridge Troll", Meshy(AI)로 만든 뒤 사람이 다듬음.
- 스타디움·스포츠 파크(v4 ③, 2026-12-25): 3DAssets.dev 축구·야구·농구 팩 18종 — 사이트 매니페스트에 `aiGenerated`(AI 생성)로 표기되어 있고, 사이트 전체가 CC0 1.0 이에요. 아래 "별자국 스타디움·스포츠 파크 (v4 ③)" 절 참고.
- 대농장·목장 마을 (v4 ⑥, 2026-12-25): 3DAssets.dev **Cozy Farm and Homestead**(13종 — 박공 헛간·농가 베란다·사일로·우물 지붕·온실·닭장·밀 유묘·성숙 밀·옥수수·호박·건초·난간 울타리·농장 문), **Harvest Hearth**(4종 — 먹이 찾는 암탉·열린 헛간·목조 사일로·누더기 허수아비), **Arable Fields and Farm Machinery**(7종 — 밭 타일 5단계·골판지 사일로·사각 베일 더미). 3DAssets.dev 가 제작자 표기에 `AI-generated`(`aiGenerated`)로 밝힌 에셋입니다(모두 CC0 1.0).
- 군용 탈것 — 유틸리티 헬기 (2026-12-25): 3DAssets.dev "#28246 Utility Helicopter"(CC0 1.0, `public/models/military/heli_3dassets_28246.glb`) — 3DAssets.dev 배포본이라 AI 보조 제작 표기 대상으로 적어 둡니다. 탱크(`tank_quaternius_cc0.glb`, Quaternius, CC0 1.0)는 AI 생성 표기가 없는 모델이에요. 앱 화면에는 표기하지 않고 이 문서에만 남깁니다.
- 벚꽃·한옥/일본 마을(2026-12-25): 3DAssets.dev "Feudal Japan Castle Town"(28개)·"Korean Hanok Village and Street"(13개) — 제작자가 AI 생성(`aiGenerated`)이라고 밝힘. 모두 CC0 1.0. 아래 "벚꽃·한옥/일본 마을 — v4 ⑤ `hanok`" 절 참고.

## 열차·자연 샘플 (2026-12-23)

별빛 마을 바깥 빈터의 샘플 전시장에 쓰는 3D 모델이에요. 모두 CC0 1.0((https://creativecommons.org/publicdomain/zero/1.0/))이라 출처 표기 의무는 없고, 배포본의 라이선스 파일을 모델 폴더에 함께 넣었어요.

- **Kenney Train Kit 1.1** — Created/distributed by **Kenney** (https://www.kenney.nl/assets/train-kit), CC0 1.0. 추가 크레딧: Guus Vermeulen, Tony Schaer. `public/models/kenney-train/`(LICENSE.txt 포함)
  - 원본 배포본의 GLB 중 6종만 골랐어요: `train-electric-bullet-a.glb`(고속열차, 1,261삼각형), `train-electric-subway-a.glb`(전철, 1,544), `train-tram-classic.glb`(트램, 1,648), `train-locomotive-a.glb`(증기기관차, 1,666), `train-carriage-box.glb`(화물칸, 1,076), `railroad-straight.glb`(직선 레일, 376). 합계 약 0.75MB.
  - 바꾼 점: 원본 GLB 는 텍스처(`Textures/colormap.png`)를 밖의 파일로 가리켜서, glTF Transform 의 `copy` 로 텍스처를 GLB 안에 넣었어요(각 12.7KB colormap 내장, 외부 파일 없음). 모델·재질·삼각형 수는 그대로입니다.
  - 앱 안: 별빛 마을(지구 "???" 시대) 바깥 빈터의 샘플 전시장에서 레일 다섯 줄 위에 한 대씩 전시해요(`src/scene/surfaceTrainNature.ts`).
- **Quaternius Ultimate Nature Pack** — "LowPoly Models by @Quaternius" (https://quaternius.com/packs/ultimatenature.html · https://quaternius.itch.io/150-lowpoly-nature-models), CC0 1.0. `public/models/quaternius-nature/`(LICENSE.txt 포함)
  - 원본 배포본(OBJ·MTL·FBX·Blend) 중 대표 6종을 골라 OBJ+MTL 을 glTF 2.0 바이너리(.glb)로 바꿨어요: `PineTree_1.glb`(초록 소나무, 1,920삼각형), `CommonTree_1.glb`(활엽수, 2,888), `CommonTree_Autumn_1.glb`(단풍 나무, 2,888), `CommonTree_Snow_1.glb`(눈 덮인 나무, 2,966), `Rock_1.glb`(바위, 70), `Rock_Moss_1.glb`(이끼 바위, 70). 합계 약 0.59MB.
  - 바꾼 점: 원본 팩에는 glTF 가 없어서 정점·법선·재질(MTL 의 Kd 색을 선형 baseColorFactor 로)·삼각형을 그대로 옮겨 자체 완결 GLB 로 변환했습니다(텍스처 없음, 원본과 같은 단색 재질).
  - 앱 안: 같은 샘플 전시장 둘레에 배치해요(모델 높이는 소나무 4.6m, 나무 4.4~4.5m, 바위 1.3~1.35m).
  - 나무·바위 조각 묶음(2026-12-23): 위 세 모델(CommonTree_1·PineTree_1·Rock_1)에서 잎 덩어리·갈라진 줄기·솔잎 다섯 층·바위를 떼어 줄인 `nature-parts.glb`(790삼각형, 약 14KB)를 만들었어요. `src/scene/natureKit.ts`가 이 조각들을 다르게 쌓아 활엽수 4종·자작나무 2종·침엽수 3종·눈 덮인 침엽수 3종·바위 2종(원래 둥근 바위까지 3종)을 만들고, 여러 천체와 별빛 마을 바깥 숲에 심어요. 만드는 스크립트: `scripts/polish-models/nature.mjs`.

## 크리스마스 광장 (2026-12-23)

별빛 마을 한쪽 광장에 세우는 겨울 축제 광장의 3D 모델이에요. 모두 CC0 1.0(https://creativecommons.org/publicdomain/zero/1.0/)이라 출처 표기 의무는 없고, 배포본의 라이선스 파일을 모델 폴더에 함께 넣었어요.

- **Kenney Holiday Kit 2.0** — Created/distributed by **Kenney** (https://www.kenney.nl/assets/holiday-kit), CC0 1.0. `public/models/holiday/`(LICENSE.txt 포함)
  - 원본 배포본의 GLB 100종 가운데 30종을 골라 하나의 GLB(`public/models/holiday/holiday-kit.glb`)로 묶었어요. 모델마다 노드 이름이 `hk-<원본 이름>`이고, 공용 colormap 텍스처(512×512, 12.7KB) 하나를 함께 써요.
  - 바꾼 점: glTF Transform 4.5.1 의 `mergeDocuments` 로 한 문서로 합치고 중복 제거·정리한 뒤 `KHR_draco_mesh_compression`(edgebreaker, 위치 11비트·법선 8비트·UV 10비트)으로 압축했어요. 원본 30종 합계 1,025,500B → **93,304B (약 91KB, 9%)**. 모델 크기·재질·삼각형 수는 그대로입니다.
  - 앱 안: 별빛 마을(지구 "???" 시대) 한쪽 빈터에 **크리스마스 광장**을 세워요(`src/scene/surfaceHoliday.ts`). 큰 장식 트리(3배 아님, 2.5배 = 약 5.7m)·트리 둘레 꼬마기차(레일 네 조각 + 기차 세 량, 천천히 돎)·눈 덮인 통나무 오두막(문·창·지붕·화환 모듈 14조각)·눈사람·루돌프·썰매·호두까기 인형·선물 상자 일곱·지팡이 사탕·가로등 셋·줄전구 다섯 조각·눈 덮인 소나무 넷·눈밭 일곱. 밤 불빛은 `PointLight` 없이 가산 스프라이트 글로우와 바닥 빛 웅덩이로만 내요.
  - 광장에 들어서면 이야기 안내(`byeol-note`)가 뜨고, 오늘의 탐사 미션 "크리스마스 광장에 다녀오기"가 하나 쌓여요. 겨울 별빛 축제(12/20~1/5) 때는 주민들이 광장 이야기를 꺼내요.

| 모델(원본 이름) | 원본 크기(B) | 삼각형 | 원본 크기(m, 가로×높이×세로) | 광장에서의 쓰임(배율) |
|---|---:|---:|---|---|
| tree-decorated-snow | 85,204 | 810 | 1.25×2.29×1.25 | 가운데 큰 장식 트리(×2.5) |
| tree-snow-a | 34,484 | 378 | 1.19×1.92×1.19 | 둘레 눈 소나무 둘(×1.9·×1.8) |
| tree-snow-b | 38,296 | 374 | 1.25×1.97×1.25 | 둘레 눈 소나무(×2.0) |
| tree-snow-c | 24,400 | 234 | 1.19×1.92×1.19 | 둘레 눈 소나무(×1.7) |
| snowman-hat | 56,284 | 555 | 1.08×1.36×0.69 | 모자 쓴 눈사람(×2.0) |
| reindeer | 83,656 | 870 | 0.63×1.12×1.07 | 루돌프(×2.1) |
| sled | 23,088 | 236 | 0.63×0.38×1.00 | 썰매(×2.0) |
| nutcracker | 74,528 | 812 | 0.55×1.08×0.35 | 호두까기 인형(×2.0) |
| lantern | 17,636 | 172 | 0.53×1.74×0.45 | 가로등 셋(×2.0, 불빛은 별도 글로우) |
| lights-colored | 78,172 | 760 | 1.01×0.32×0.06 | 가로등 사이 줄전구 다섯 조각(길이에 맞춰 배율) |
| present-a-cube | 18,944 | 238 | 0.45×0.30×0.45 | 선물 상자(×2.2~2.3) |
| present-b-cube | 21,248 | 238 | 0.45×0.27×0.45 | 선물 상자(×2.1~2.4) |
| present-a-rectangle | 18,960 | 238 | 0.65×0.27×0.45 | 선물 상자(×2.2) |
| present-b-round | 21,268 | 238 | 0.55×0.27×0.55 | 선물 상자(×2.2) |
| candy-cane-red | 7,956 | 84 | 0.30×0.45×0.10 | 지팡이 사탕(×2.5) |
| candy-cane-green | 7,996 | 84 | 0.30×0.45×0.10 | 지팡이 사탕(×2.5) |
| snow-pile | 13,796 | 132 | 0.99×0.20×1.11 | 눈 더미 패치 넷(×1.9~2.2) |
| snow-flat | 15,552 | 168 | 1.86×0.10×1.45 | 납작한 눈밭 패치 셋(×1.8~2.4) |
| wreath-decorated | 93,416 | 828 | 0.67×0.76×0.26 | 오두막 앞박공 화환 |
| trainset-rail-bend | 12,672 | 136 | 0.85×0.02×0.85 | 트리 둘레 곡선 레일 네 조각(×3.0, 반지름 2.25m) |
| train-locomotive | 71,020 | 740 | 0.67×0.43×0.27 | 꼬마기차 기관차(×3.0) |
| train-wagon | 91,076 | 934 | 0.72×0.31×0.21 | 꼬마기차 객차(×3.0) |
| train-tender | 28,492 | 320 | 0.35×0.18×0.19 | 꼬마기차 석탄차(×3.0) |
| cabin-doorway | 18,124 | 200 | 1.00×1.00×0.40 | 오두막 앞문(오두막 배율 2.1) |
| cabin-wall | 8,300 | 84 | 1.00×1.00×0.30 | 오두막 뒤·옆 벽 |
| cabin-window-a | 21,872 | 248 | 1.00×1.00×0.54 | 오두막 옆 창문 |
| cabin-wall-roof-center | 8,116 | 80 | 1.00×1.00×0.30 | 오두막 앞·뒤 박공 삼각벽 |
| cabin-roof-snow | 12,436 | 116 | 1.31×1.48×1.40 | 눈 덮인 지붕 두 쪽 |
| cabin-roof-top | 2,940 | 12 | 0.20×0.20×1.00 | 지붕 마룻대 덮개 |
| cabin-corner-logs | 15,568 | 168 | 0.35×1.00×0.35 | 오두막 네 모서리 통나무 |
| **합계(30종)** | **1,025,500** | | | **묶음 GLB 93,304B (Draco)** |
## 별가루 상점 실내 — Kenney Mini Shop · Food Kit (2026-12-23)

별빛 마을 **별가루 상점**을 박물관·오락실처럼 걸어 들어가는 3D 실내로 꾸미며, 계산대·진열대·쇼핑 카트·냉장고·꽃 코너·옷 코너·벽·창·문과 점원 모델 30종은 **Kenney Mini Shop 2.1**, 진열대 대표 음식 5종은 **Kenney Food Kit 2.0**(모두 CC0 1.0 Public Domain)에서 골랐습니다.

- 출처: **Kenney Mini Shop 2.1** — https://kenney.nl/assets/mini-shop (제작·배포 Kenney, www.kenney.nl, 2024-10-25 공개 · 2026-11-03 2.1 갱신 빌드, 2026-12-23 받음) · **Kenney Food Kit 2.0** — https://kenney.nl/assets/food-kit (2024-06-26 2.0 갱신 빌드, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 앱 정보 시트에 함께 적습니다. 배포본의 `License.txt` 두 장을 합쳐 `public/models/shop/LICENSE.txt` 로 동봉했어요.
- 파일(`games/byeoljaguk/public/models/shop/`): Kenney 배포본 `Models/GLB format/*.glb` 가운데 Mini Shop **30종 전부**와 Food Kit에서 고른 대표 음식 **5종**(`pie`·`fish`·`pumpkin`·`cabbage`·`apple`)을 하나의 GLB `mini-shop-kit.glb` 로 묶었어요. 모델마다 노드 이름이 `ms-<원본 이름>`(음식은 `food-<원본 이름>`)이고, 공용 colormap 두 장(Mini Shop 512×512 37,255B · Food Kit 10,715B)을 함께 품어요.

| 모델(원본 이름) | 원본 크기(B) | 삼각형 | 원본 크기(m, 가로×높이×세로) | 상점에서의 쓰임(배율) |
|---|---:|---:|---|---|
| wall | 6,220 | 50 | 1.00×1.00×0.60 | 북쪽 벽 블록 11×2줄(×2.0, 높이 4m) |
| wall-window | 23,828 | 228 | 1.30×1.00×0.70 | 좌우 벽 창문 4개(×2.0) |
| wall-door-rotate | 44,676 | 332 | 1.30×1.00×0.60 | 출입문(열었다 닫힘 `open-and-close`, ×2.4) |
| wall-corner | 10,896 | 110 | 0.80×1.00×0.80 | 번들에 포함(실내 배치에는 안 씀) |
| floor-wood | 1,836 | 2 | 1.00×0.00×1.00 | 입구 나무 바닥 타일 3×2(×1.5) |
| floor | 1,824 | 2 | 1.00×0.00×1.00 | 입구 양옆 회색 타일 2(×1.4) |
| column | 19,624 | 198 | 0.73×1.00×0.73 | 입구 기둥 등불 두 개(×1.7) |
| cash-register | 32,228 | 340 | 0.90×0.59×0.85 | 계산대 위 금전 등록기(×1.3) |
| cash-register-self | 47,104 | 512 | 0.90×0.69×0.55 | 계산대 위 셀프 계산대(×1.15) |
| character-employee | 253,404 | 794 | 0.77×0.72×0.42 | 계산대 뒤 점원(`idle`·`emote-yes`, ×2.35) |
| freezers-standing | 20,384 | 196 | 1.00×0.90×0.48 | 왼쪽 벽 냉장고 2대(×2.1) |
| freezer | 16,312 | 172 | 0.80×0.34×0.60 | 왼쪽 벽 냉동 진열대 2대(×2.0) |
| bottle-return | 33,456 | 350 | 0.45×1.09×0.48 | 왼쪽 벽 빈병 반환대(×2.0) |
| hand-truck | 32,768 | 334 | 0.65×0.55×0.55 | 입구 왼쪽 손수레(×1.9) |
| display-fruit | 62,960 | 650 | 0.60×0.52×0.60 | 과일 진열대(×2.2) |
| display-cans | 123,192 | 1,228 | 0.80×0.30×0.80 | 캔 진열대(×2.0) |
| display-bread | 46,176 | 462 | 0.70×0.50×0.60 | 빵 진열대(×2.2) |
| display-small | 26,096 | 278 | 0.39×0.83×0.28 | 작은 진열대 2(×2.0) |
| display-flowers | 161,632 | 1,712 | 1.34×1.15×1.32 | 오른쪽 꽃 코너 2대(×2.0) |
| fence | 10,760 | 106 | 0.59×0.34×0.19 | 꽃 코너 울타리 2(×2.0) |
| fence-door-rotate | 46,640 | 348 | 1.05×0.39×0.19 | 꽃 코너 울타리 문(×2.0, 동작 없이 정지) |
| shelf-end | 54,972 | 492 | 0.80×1.05×0.48 | 가운데 진열대 끝 3(×2.0) |
| shelf-boxes | 78,588 | 724 | 0.80×0.80×0.70 | 진열대 상자 칸 2(×2.0) |
| shelf-bags | 98,240 | 1,116 | 0.80×0.80×0.70 | 진열대 봉지 칸 3(×2.0) |
| clothing-rack | 61,300 | 694 | 0.80×0.83×0.50 | 옷 코너 의류 행거(×2.1) |
| clothing-table | 38,816 | 373 | 0.88×0.45×0.58 | 옷 코너 개집 진열대(×2.0) |
| mannequin | 34,560 | 374 | 0.58×0.72×0.35 | 옷 코너 마네킹(×2.2) |
| shopping-cart | 44,092 | 480 | 0.35×0.39×0.53 | 입구 쇼핑 카트(×2.4) |
| shopping-basket | 26,064 | 296 | 0.35×0.25×0.35 | 입구 바구니 두 개 포갬(×2.2) |
| gacha-machine | 72,088 | 744 | 0.43×0.98×0.45 | 입구 오른쪽 별빛 뽑기(×2.2) |
| food-pie (Food Kit `pie`) | 22,420 | 292 | 0.95×0.15×0.95 | 계산대 위 파이(×0.52) |
| food-fish (Food Kit `fish`) | 31,672 | 233 | 0.20×0.32×0.62 | 번들에 포함(진열용, ×1.0) |
| food-pumpkin (Food Kit `pumpkin`) | 20,436 | 188 | 0.42×0.23×0.42 | 과일·채소 진열대 옆 호박(×1.0) |
| food-cabbage (Food Kit `cabbage`) | 15,360 | 140 | 0.38×0.31×0.40 | 과일·채소 진열대 옆 양배추(×1.0) |
| food-apple (Food Kit `apple`) | 14,376 | 136 | 0.20×0.19×0.20 | 과일 진열대 옆 사과(×1.1) |
| **합계(35종)** | **1,635,000** | **14,686** | | **묶음 GLB 281,792B (약 275KB · Draco)** |

- 바꾼 점
  - 한 파일로 합치기: glTF Transform 4.5.1 의 `mergeDocuments` 로 35종을 한 문서(`mini-shop-kit.glb`)로 묶고 중복 제거·정리(`dedup`·`prune`) 뒤 `KHR_draco_mesh_compression`(edgebreaker, 위치 11비트·법선 8비트·UV 10비트)으로 압축했습니다. 원본 1,635,000B → **281,792B (17%)**. 모델 크기·색은 그대로이고 공용 colormap 두 장을 안에 품습니다.
  - 동작: 점원(`character-employee`)은 32개 동작 가운데 `idle`·`emote-yes` 만 남기고(뼈는 그대로), 출입문(`wall-door-rotate`)은 `open-and-close` 만 남겼어요. 꽃 코너 울타리 문(`fence-door-rotate`)은 동작을 덜어 정지 상태로 세웁니다.
  - 실내 배치는 `src/scene/shopInterior.ts` 에서 복셀 키트로 지은 홀(나무 마루·크림 벽·천장 등불·계산대·간판) 위에 모델을 놓고, 쓴 모델의 재질은 `toneMapped = false · fog = false` 로 맞춰 밤·안개에 푸르게 뜨지 않게 했습니다. 밤·실내 조명은 `PointLight` 없이 가산 스프라이트 글로우와 바닥 빛 웅덩이로만 냅니다.
  - 앱 안: 별빛 마을 별가루 상점 노점 앞 발판에 서면 3D 상점 실내로 들어가요(`enterShop`). 계산대 앞에서 화면 메인 버튼 **‘물건 사고팔기’**를 누르면 지금의 별가루 상점 화면(StoreScreen — 구매·판매·아이템 기능 그대로)이 열려요. 처음 들어가면 첫 입장 이야기(`PLACE_SCENES.starlightShop`, 점원 ‘별가루 상점 점원’)가 나오고, 오늘의 탐사 미션 한 줄 “별가루 상점에 다녀오기”가 쌓여요. 오늘의 특가·캐릭터 의상·동물원 먹이·채소 팔기 등 기존 상점 기능과 세이브 형식은 바꾸지 않았습니다.

## 별빛 바다 항구 (2026-12-23)

별빛 마을 옆 바다·항구·배와 마을을 잇는 기차에 쓰는 3D 모델이에요. 모두 CC0 1.0(https://creativecommons.org/publicdomain/zero/1.0/)이라 출처 표기 의무는 없고, 배포본의 라이선스 파일을 모델 폴더에 함께 넣었어요.

- **Kenney Watercraft Kit 2.1** — Created/distributed by **Kenney** (https://www.kenney.nl/assets/watercraft-kit), CC0 1.0. `public/models/kenney-watercraft/`(LICENSE.txt 포함)
  - 원본 배포본의 GLB 45종 가운데 15종을 골라 공용 `Textures/colormap.png`(8.8KB)를 각 GLB 안에 넣고, 형상을 `KHR_draco_mesh_compression`(gltf-transform 4.5.1 draco)으로 압축했어요. 원본 0.40MB → 합계 0.23MB.
  - 고른 모델과 크기(게임에서 맞춘 길이): `boat-sail-a.glb`(요트 5.9m) · `boat-sail-b.glb`(작은 요트 5.6m) · `boat-fishing-small.glb`(어선 5.7m) · `boat-speed-d.glb`(쾌속정 5.3m) · `boat-speed-e.glb`(주황 쾌속정 5.2m) · `boat-tug-a.glb`(예인선 6.0m) · `boat-house-b.glb`(보트하우스 8.4m) · `boat-row-small.glb`(나룻배 2.7m) · `ship-cargo-a.glb`(화물선 13.6m) · `buoy.glb`·`buoy-flag.glb`(부표, 높이 1.9~2.7m) · `cargo-pile-a.glb`(화물 더미 1.25m) · `cargo-container-a.glb`(컨테이너 3.3m) · `ramp.glb`·`ramp-wide.glb`(나무 부두 판자, 2.9~3.2m).
  - 앱 안: 별빛 마을(지구 "???" 시대) 한쪽 외곽 **별빛 바다 항구**의 바다에 배·부표를 띄우고, 부두와 해안에 화물·부두 판자를 놓아요(`src/scene/surfaceOcean.ts`).
  - **별빛마을 리버리 팔레트(2026-12-24)**: 공용 `colormap.png` 를 Kenney 원본 팔레트에서 별빛마을 테마(따뜻한 크림·파스텔 스카이·소프트 네이비·코랄·민트·버터옐로·라벤더·허니 우드) 색으로 다시 칠한 512×512 팔레트 PNG(1,871B, 96색)로 바꿔 15개 GLB 모두에 넣었어요. 같은 자리(열 0~7 × 밴드 A/B)와 밝음→어둠 그라데이션 방향을 그대로 지켜 UV·밝기 결이 그대로예요(형상 버퍼는 손대지 않음). 합계 0.23MB → 0.09MB. 배 옆면 구명튜브 휘장과 돛의 초승달·별·구름 문양은 `src/scene/boatLivery.ts` 가 캔버스로 그려 얇은 판(데칼)으로만 얹어요(추가 에셋 0B · 원본 모델은 CC0 라 자유롭게 고쳐 씁니다).
  - **표면 질감(2026-12-24)**: `src/scene/boatSurface.ts` 가 팔레트 색 위에 재질별 결을 입혀요 — 나뭇결·판자 이음선(나룻배·집배·부두 판자), 선체 페인트 알갱이·판넬 이음선·리벳·흘수선 물때, 돛 캔버스 직조·패널 절개선·재봉 스티치, 컨테이너 수직 골판, 부표 칠 벗김, 창유리 반사. 색상 UV 가 팔레트 한 점을 가리키는 구조라 꼭짓점마다 모델 안쪽 좌표·면 노멀·재질 번호를 `aBoat` 속성으로 구워(harbor-shade-v2 위에 덧댄 조각 셰이더가 사용) 미세 결은 런타임 생성 256×256 RGBA DataTexture 한 장으로 그려요. 외부 소재·추가 에셋 파일 0B, 그리기 호출 +0. 같은 GLB 를 쓰는 보트 경주(`src/scene/boatRace.ts`) 배 4종에도 같은 질감을 입혀요.
- **Kenney Train Kit 1.1** — Created/distributed by **Kenney** (https://www.kenney.nl/assets/train-kit), CC0 1.0. 추가 크레딧: Guus Vermeulen, Tony Schaer. `public/models/kenney-train/`(LICENSE.txt 포함)
  - 위 "열차·자연 샘플"의 같은 파일 가운데 `train-locomotive-a.glb`(증기기관차)·`train-carriage-box.glb`(객차)·`railroad-straight.glb`(직선 레일)를 다시 써요(새 파일 없음, 다운로드 0B).
  - 앱 안: 항구역('바다 항구역')과 마을 쪽('별빛 기차역') 사이를 레일 위로 기관차+객차 한 편성이 왕복해요(모델에 들어 있는 뼈대·동작 없이 위치만 옮겨요).
- 복셀 조각(나무 판자길·부두 기둥·등대·기차역 두 곳·간판)은 이 앱의 복셀 재질로 코드에서 그렸어요(외부 모델 아님). 물은 표면 호수와 같은 셰이더 결을 쓰는 자체 격자(`harbor-water`)예요.

## Kenney Coaster Kit — 별빛 놀이공원 (2026-12-23)

별빛 마을 바깥 빈터에 만든 **별빛 놀이공원**(`src/scene/surfaceCoaster.ts`)에 Kenney Coaster Kit 1.0 (CC0 1.0 Public Domain) 앱의 모델 26종을 골라 썼습니다. 롤러코스터 하늘색 레일(직선·큰 모서리·오르막·내리막·세로 루프)과 기차 칸, 모노레일 열차·레일·승강장, 매점(음식·음료·안내소), 성 입구, 놀이기구 입구·출구, 줄서기 난간, 나무·꽃·벤치·쓰레기통·기둥이에요.

- 출처: **Kenney Coaster Kit 1.0** — https://kenney.nl/assets/coaster-kit (제작·배포 Kenney, www.kenney.nl, 2024-11-13 공개 빌드, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 여기에 적어 둡니다. 배포본의 `License.txt` 요지: "Coaster Kit (1.0) / Created/distributed by Kenney (www.kenney.nl) / Creation date: 13-11-2024 / License: (Creative Commons Zero, CC0)". 라이선스 파일은 `public/models/coaster/LICENSE.txt` 에 함께 넣었습니다.
- 파일(`games/byeoljaguk/public/models/coaster/`): Kenney 배포본 `Models/GLB format/*.glb` 184종 가운데 26종을 골랐습니다. 공용 `Textures/colormap.png`(8,706B, 1장)를 각 GLB 안에 내장하고, 형상을 `KHR_draco_mesh_compression`(gltf-transform 4.5.1 `draco`)으로 압축했습니다. 해제기는 기존 `public/draco/` 를 씁니다. 모델 정면은 +z(광장·마을 쪽), 바닥은 y=0 이고, 트랙 조각은 1유닛=1m 원본을 놀이공원에서 **1.5배**(직선 한 조각 6m, 모서리 반지름 6m)로 써요.

  | 파일 | 놀이공원에서 쓰는 곳 | 용량(원본 → 내장·Draco) | 삼각형 |
  | --- | --- | --- | --- |
  | `park-entrance.glb` | 성 입구(성문, 2.1배) | 85,968 → 15,660B | 942 |
  | `ride-entrance.glb` | 롤러코스터 타는 곳 입구 간판 건물(2.0배) | 26,392 → 13,064B | 270 |
  | `ride-exit.glb` | 롤러코스터 내리는 곳 간판 건물(2.0배) | 16,204 → 12,452B | 152 |
  | `stall-food.glb` | 광장 왼쪽 간식 매점(2.0배) | 36,308 → 14,940B | 380 |
  | `stall-drinks.glb` | 광장 왼쪽 음료 매점(2.0배) | 26,052 → 12,576B | 274 |
  | `stall-information.glb` | 성문 옆 안내소(1.9배) | 20,796 → 11,808B | 212 |
  | `coaster-steel-straight.glb` | 레일 고리 직선 4조각 | 48,484 → 12,168B | 564 |
  | `coaster-steel-corner-large.glb` | 레일 고리 모서리 4조각(반지름 6m) | 75,696 → 14,596B | 900 |
  | `coaster-steel-straight-bump-up.glb` | 뒤쪽 직선의 오르막 언덕(+0.75m) | 56,000 → 13,568B | 660 |
  | `coaster-steel-straight-bump-down.glb` | 뒤쪽 직선의 내리막 골짜기(−0.75m) | 56,024 → 13,592B | 660 |
  | `coaster-steel-looping.glb` | 레일 고리 안쪽 세로 루프 장식(6m 높이) | 137,072 → 18,344B | 1,644 |
  | `coaster-train.glb` | 롤러코스터 객차 2칸 | 60,428 → 13,400B | 668 |
  | `coaster-train-front.glb` | 롤러코스터 앞칸(기관차) | 61,468 → 13,760B | 678 |
  | `train-monorail.glb` | 모노레일 열차(레일 위를 왕복) | 31,052 → 12,096B | 344 |
  | `coaster-monorail-straight.glb` | 모노레일 레일 1조각(6m) | 22,992 → 11,596B | 268 |
  | `station.glb` | 모노레일 승강장 | 7,660 → 10,840B | 60 |
  | `station-gate.glb` | 모노레일역 출입 개찰구 | 41,064 → 20,532B | 328 |
  | `queue-entrance.glb` | 줄서기 입구 발판 | 16,116 → 11,444B | 164 |
  | `queue-straight.glb` | 줄서기 난간 2조각 | 10,400 → 10,944B | 88 |
  | `tree.glb` | 나무 5그루 | 28,796 → 13,816B | 284 |
  | `tree-large.glb` | 큰 나무 1그루 | 28,824 → 13,844B | 284 |
  | `flowers.glb` | 꽃 화단 5곳 | 25,944 → 13,160B | 264 |
  | `bench.glb` | 벤치 3개 | 11,276 → 11,140B | 112 |
  | `trash.glb` | 쓰레기통 3개 | 8,120 → 11,344B | 72 |
  | `support-large.glb` | 레일 기둥(굵은 것) | 5,692 → 10,712B | 44 |
  | `support-small.glb` | 레일 기둥(얇은 것) | 5,712 → 10,732B | 44 |

  - 합계: 원본 950,540B(약 0.95MB) → 내장·Draco **342,128B(약 0.34MB)** — 앱인토스 25MB 한도에 여유가 있어요. (작은 모델은 8.7KB 공용 텍스처를 내장하느라 원본보다 조금 커졌어요.)
- 바꾼 점
  - 원본 GLB 는 `images[0].uri = "Textures/colormap.png"` 로 밖의 그림을 읽어서, 공용 `colormap.png`(8,706B)를 BIN 청크 끝에 붙이고 `bufferView` + `mimeType: image/png` 으로 바꿔 파일 하나로 그려지게 했습니다(미니 아케이드와 같은 방식).
  - 형상은 Draco 로만 압축했고, 정점·재질·삼각형·이름은 원본 그대로입니다.
  - 앱 안: 놀이공원 레일은 공원 로컬 가운데보다 뒤쪽(반폭 12m·반깊이 9m·모서리 반지름 6m 의 둥근 네모)에 1.35m 높이로 띄워 기둥 12개 위에 얹고, 기차 세 칸이 73.7m 고리를 따라 3.2m/s(약 23초에 한 바퀴)로 돌며 뒤쪽 언덕(+0.75m)·골짜기(−0.75m)를 넘어요. 모노레일 열차는 오른쪽 6m 레일 위를 천천히 왕복합니다. 밤에는 등불·간판·루프·레일 기둥 자리에 가산 스프라이트 글로우만 켜요(PointLight 없음).
  - 성문 위 간판("별빛 놀이공원")과 광장 체커 타일·레일 기둥·줄서기 바닥은 복셀 키트(`voxelKit`)로 그 자리에서 그렸습니다.
  - 모델 재질은 `MeshBasicMaterial`(공용 colormap) + 해 방향 명암(동물원과 같은 셰이더 조각)으로 맞췄습니다.

## 도로·철도·승강장 — 마을 ↔ 별빛 동물원 연결 (2026-12-23)

별빛 마을 정문에서 별빛 동물원 입구까지 철도(건널목·간이 승강장)를 잇는 데 쓴 3D 모델이에요. 모두 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/)이라 출처 표기 의무는 없고, 배포본의 라이선스 파일을 모델 폴더에 함께 넣었어요.

- **Kenney City Kit (Roads) 2.2** — Created/distributed by **Kenney** (https://www.kenney.nl/assets/city-kit-roads, 2021-10-15 공개 · 2026-10-10 2.2 갱신, 2026-12-23 받음), CC0 1.0. `public/models/kenney-roads/`(LICENSE.txt 포함)
  - 2026-12-23 도로 판떼기 타일(road-straight · road-crossing · road-crossroad · tile-low)과 교통신호등·완충기는 게임에서 빼고 파일도 지웠다가, 2026-12-24 연속 리본 도로(`scene/surfaceRoadsLink.ts`) 교체 때 **가로등(`light-curved-double`) 7개 · 철도 경고표지(`road-sign-warning`) 2개 소품만** 쓰려고 `roads-kit.glb`(32,920B, Draco)를 다시 넣었어요. 타일은 다시 쓰지 않아요.
- **Kenney Train Kit 1.1** (위 "열차·자연 샘플"에 이어 추가) — `public/models/kenney-train/railroad-corner-small.glb` — **16,288B**, 360삼각형. 원본 `railroad-corner-small.glb`(2.49×0.10×2.49)의 외부 텍스처 `Textures/colormap.png`(12,684B)를 안에 넣고 `KHR_draco_mesh_compression` 으로 압축했어요. 링 도로를 건너온 레일이 승강장 쪽으로 90° 꺾는 데 써요(기존 `railroad-straight.glb` 는 직선 구간·건널목에 재사용).
  - 앱 안: 기차 샘플 전시장 가운데 트랙 끝 → 링 도로 철도 건널목 → 별빛 동물원 정문 앞 간이 승강장. 건널목 적색 점멸등·차단기·승강장·역명 간판은 코드 메시(별도 에셋 없음).

## Kenney Space Station Kit — 달·화성 우주 기지 관제실 (2026-12-23)

달(오늘의 달 · 기지)과 화성(화성 기지 상상 시대) 기지 옆 **관제동**을 새로 세우고, 문 앞 발판에서 들어가는 **3D 우주 기지 관제실** 실내를 Kenney Space Station Kit 1.0 (CC0 1.0 Public Domain) 모델로 꾸몄습니다.

- 출처: **Kenney Space Station Kit 1.0** — https://kenney.nl/assets/space-station-kit (제작·배포 Kenney, www.kenney.nl, 2024-04-10 공개, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 앱 정보 시트에 함께 적습니다. 배포본의 `License.txt` 요지: "Space Station Kit (1.0) / Created/distributed by Kenney (www.kenney.nl) / Creation date: 10-04-2024 13:50 / License: (Creative Commons Zero, CC0)". 전문은 `public/models/station/LICENSE.txt` 에 함께 두었습니다.
- 파일(`games/byeoljaguk/public/models/station/space-station-kit.glb`): Kenney 배포본 `Models/GLB format/*.glb` **97개(GL 90 assets + 변형 7개) 전부**를 하나의 GLB 로 묶었습니다. 노드 이름은 앞에 `ss-` 를 붙여 원본 파일 이름과 맞췄어요(`ss-wall`, `ss-computer-wide` …).

  - 합계: 원본 97개 **984,788B(약 0.96MB)** → 내장·Draco **154,876B(약 0.15MB)** — 원본의 16%, 삼각형 8,254개. 앱인토스 25MB 한도에 여유가 있어요.
  - 텍스처: 원본은 `Textures/colormap.png`(512×512, 팔레트 PNG, 7,440B)를 밖에서 읽는 파일이라, 그 그림을 GLB 안에 그대로 내장했습니다.
  - 압축: `KHR_draco_mesh_compression`(gltf-transform `draco`, edgebreaker · 위치 11비트 · 법선 8비트 · UV 10비트). 해제기는 차량·오락실과 같은 `public/draco/` 를 써요.
  - 바꾼 점: `dedup`·`prune`(겸침 부분이 있으니 중복 제거)로 합치고 노드 이름을 `ss-<원본>`으로 바꾼 것 외에는 형상·재질·UV 를 그대로 두었습니다.

  실내에 고른 27종(원본 크기·삼각형):

  | 원본 파일 | 원본 크기 | 삼각형 |
  | --- | --- | --- |
  | `wall.glb` | 5,252B | 44 |
  | `table-large.glb` | 9,828B | 104 |
  | `table.glb` | 9,808B | 104 |
  | `table-display-planet.glb` | 16,740B | 140 |
  | `computer.glb` | 13,804B | 140 |
  | `computer-screen.glb` | 19,584B | 198 |
  | `computer-system.glb` | 17,552B | 176 |
  | `computer-wide.glb` | 17,136B | 174 |
  | `display-wall.glb` | 8,776B | 86 |
  | `display-wall-wide.glb` | 9,780B | 96 |
  | `bed-single.glb` | 6,480B | 56 |
  | `bed-single-cover.glb` | 5,356B | 44 |
  | `bed-double.glb` | 7,672B | 68 |
  | `bed-double-cover.glb` | 5,352B | 44 |
  | `chair.glb` | 6,952B | 62 |
  | `chair-armrest-headrest.glb` | 14,308B | 142 |
  | `chair-cushion.glb` | 7,780B | 74 |
  | `pipe.glb` | 3,536B | 20 |
  | `pipe-end-colored.glb` | 5,064B | 36 |
  | `pipe-ring-colored.glb` | 5,368B | 40 |
  | `container.glb` | 9,716B | 88 |
  | `container-tall.glb` | 13,052B | 116 |
  | `container-wide.glb` | 12,212B | 116 |
  | `container-flat-open.glb` | 13,028B | 132 |
  | `skip.glb` | 8,788B | 88 |
  | `skip-rocks.glb` | 13,516B | 138 |
  | `rocks.glb` | 9,308B | 80 |
  | **합계(27종)** | **275,748** | **2,606** |

- 적용: 실내 배치는 `src/scene/stationInterior.ts` 의 복셀 홀(바닥·벽·천장·에어록 미끄럼 문·창밖 우주 판)에 모델을 놓습니다(노스 콘솔 모니터 5대·벽 화면 4대·홀로그램 행성 테이블·우주 침대 3대·배관·광물 수레/바위·화물 상자·벽 모듈 44개). 실외 관제동은 `src/scene/surfaceSpaceStation.ts` 의 복셀 건물(문 앞 발광 발판·간판·안테나·태양 전지판)로 지었습니다. 두 곳 모두 `PointLight` 없이 가산 글로우 스프라이트와 바닥 빛 웅덩이로만 빛을 냅니다.
- 스토리: 첫 입장 장면 `lib/story.ts` PLACE_SCENES.spaceStation(관제사 `stationAI`), 관제 콘솔 안내 `lib/stationStory.ts`, 탐사 미션 `우주 기지 관제실에 다녀오기`(surfaceMissions `station`).


## 별빛 순환 셔틀 버스 — tevy "Low-Floor City Bus" (CC0 1.0 · 2026-12-23)

도시 v3 4단계 2환 순환 셔틀(`src/scene/surfaceShuttle.ts`)의 버스 2대 모델을 **tevy의 저상 시내버스 "Low-Floor City Bus"** 로 바꿨습니다. 앞선 Quaternius 버스(2017 · 1,528 삼각형 · 4.6m)는 창문이 각지고 바퀴가 아스팔트에 파묻혀 보여서, 창문 띠·앞유리·분리된 바퀴 4개가 있는 tevy 저상버스로 교체했습니다. (임시로 쓰던 Kenney `delivery.glb` 는 차량 로스터 `src/data/vehicles.ts` 배달 트럭에서 그대로 씁니다.)

- 출처: **tevy — Low-Floor City Bus** (https://tevy.dev/models/city-bus · v1 · 2026-10-27). 제작·배포 **tevy.dev** (https://tevy.dev). 모델 페이지와 GLB 메타데이터(`asset.copyright`) 모두 **CC0 1.0** 으로 표시 — "All assets are CC0 1.0." CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기 의무 없음(앱 출처 칸에는 함께 적어 둡니다). 모델 폴더의 `public/models/bus/LICENSE.txt` 에 출처와 라이선스를 적었습니다.
  - 고정 v1 파일: https://tevy.dev/models/city-bus/v1/lod2.glb — 사이트 설명 "Generic two-axle low-floor city bus, 12.0 m long, 2.55 m wide and 3.10 m tall. Plain teal with a light grey roof, a long glass band, a flat windscreen under a blank destination display, two glazed double doors and rows of seats inside. Wheels and steering wheel turn." · LOD2 **4,036 삼각형 · 93KB** · 이동 부품 `wheel_FL`, `wheel_FR`, `wheel_RL`, `wheel_RR`, `steering_wheel` · 크기 **2.89 × 3.1 × 12.4m**.
- 파일: `public/models/bus/shuttle-bus.glb` — 원본 `lod2.glb`(95,636B)를 `games/byeoljaguk/scripts/polish-models/shuttle-bus.mjs` 로 다시 구웠습니다.
  - 원본은 `EXT_meshopt_compression` + `KHR_mesh_quantization`(필수)에 KTX2 타이어 노멀맵(12KB) · 재질 19종 · 노드 21개(바퀴 4개 분리)예요. 앱에는 Draco 해제기(`public/draco/`)가 이미 있으므로, 메시옵트를 풀고 KTX2 노멀맵을 뺀 뒤 다시 Draco 로 압축했습니다.
  - 정점: 정규화 short/byte(quantized) → Float32 로 풀어 노드 월드 변환을 입혔습니다(바퀴 FR·RL·RR 의 Y 180° 회전도 형상에 구워 넣음). 형상·삼각형 수는 원본 LOD2 그대로 **4,036 삼각형**입니다.
  - 재질 정리: 19종 재질의 `baseColorFactor`(선형 색)를 정점 색 `COLOR_0` 으로 구워 — 몸체 `body`(2,430 삼각형 · 1회 그리기 · `bus_body`), 유리 `glass`(38 삼각형 · 반투명 알파 블렌드 · `bus_glass`), 전조등·후미등 면 `lights_front`·`lights_rear`(각 16 삼각형 · `bus_lights` — 앱에서 MeshBasic 발광으로 그림), 바퀴 `wheel_FL`·`wheel_FR`(각 324 삼각형)·`wheel_RL`·`wheel_RR`(각 444 삼각형 · 피벗 = 바퀴 중심 원점 · 노드 translation 유지). 원본의 `KHR_materials_clearcoat`·`KHR_materials_transmission`·`KHR_materials_emissive_strength`·`KHR_texture_basisu` 는 쓰지 않습니다(유리는 반투명 알파로 대신해 전송 패스를 없앰).
  - 압축: `KHR_draco_mesh_compression`(gltf-transform 4.5.1 draco · 위치 14비트 · 법선 10비트 · 색 8비트) → **26,060B(약 25.5KB)**. 원본 93KB보다 3.6배 작고, 해제기는 기존 `public/draco/` 를 그대로 씁니다.
  - 다시 만들기: `MODEL_TOOLS=<gltf-transform 설치 폴더> node games/byeoljaguk/scripts/polish-models/shuttle-bus.mjs lod2.glb games/byeoljaguk/public/models/bus/shuttle-bus.glb`.
- 앱 안 (`src/scene/surfaceShuttle.ts`):
  - 모델 실측 상자(`Box3`)로 `SHUTTLE.carLen` 8.5m 에 맞춰 배율을 잡고(원본 12.4m → 0.6855배), 거울 포함 차폭 2.89 → 1.90m(반폭 0.96m) · 높이 3.1 → 2.13m · 바퀴 반지름 0.479 → 0.328m · 축간 6.0 → 4.11m 입니다. 차체(2.55 → 1.75m)는 2환 오른쪽 차선(2m) 안에 들어와요.
  - **바퀴 접지**: 모델의 바퀴 바닥(min.y)을 정확히 0 으로 정렬(`-box.min.y * k`)하고, 버스 자리를 지면 + `ROAD_LIFT`(0.12m · `src/scene/cityRoads.ts`)에 둬서 타이어 바닥면이 아스팔트 윗면과 딱 맞닿습니다(이전 Quaternius 버스는 +0.03m 로 아스팔트 0.12m 아래에 9cm 파묻혀 있었음).
  - **바퀴 회전**: 모델의 `wheel_FL`·`wheel_FR`·`wheel_RL`·`wheel_RR` 노드를 그대로 복제해 들고 있다가, 매 프레임 `deltaDist / wheelRadius`(X축 +회전)만큼 굴립니다.
  - 등화: 모델의 전조등 하우징(±0.94, 0.75, 5.955)·후미등 좌우(±1.16, 1.235, −5.87)·위 가운데(0, 2.62, −5.96) 자리에 발광 구체(`MeshBasic`, 밤에 밝아짐)와 전조등 가산 글로우·실내등 스프라이트를 다시 맞췄습니다. `PointLight` 는 여전히 0개예요.
  - 리버리(2026-12-24, `src/scene/shuttleLivery.ts`): 별자국 자체 제작(외부 소재 없음) — 크림·파스텔 스카이·소프트 네이비 투톤과 별·초승달·구름·하트·발자국, 앞뒤 「별빛마을」 엠블럼·위 행선판(현재 언어 노선 이름). GLB 파일은 수정하지 않고(26,060B 그대로) 몸체 정점 색을 런타임에 다시 칠하고 `CanvasTexture` 장식 판 5장을 차체 앞에 붙이는 방식이라 번들 용량 증가는 0입니다.

## Kenney Furniture Kit — 내 집 방 가구 확장 30종 (2026-12-23)

별자국 **내 집 실내**(`src/scene/myRoom.ts`)와 **실내 꾸미기**(내 집 화면의 가구 자리·별가루 상점 '내 집 가구')에 Kenney Furniture Kit 2.0 (CC0 1.0 Public Domain)의 대표 가구 30종을 더했습니다(소파·탁자·의자·책상·침대·책장·TV 장·스탠드·러그·화분·부엌·욕실·벽걸이 소품).

- 출처: **Kenney Furniture Kit 2.0** — https://kenney.nl/assets/furniture-kit (제작·배포 Kenney, www.kenney.nl, Creation date 20-10-2018 16:21, 2026-12-23 받음). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 앱 정보 시트와 여기에 함께 적습니다. 배포본의 `License.txt` 요지: "Furniture Kit (2.0) / Created/distributed by Kenney (www.kenney.nl) / License: (Creative Commons Zero, CC0)". 전문은 `public/models/kenney-furniture/LICENSE.txt` 에 함께 두었습니다.
- 파일(`games/byeoljaguk/public/models/kenney-furniture/furniture-kit.glb`): Kenney 배포본 `Models/GLTF format/*.glb` 140종 가운데 30종을 골라 하나의 GLB 로 묶었습니다. 모델마다 노드 이름이 `fn-<원본 이름>`(예: `fn-loungeSofa`)이고, 바닥 가구는 가로·세로 가운데가 원점·바닥이 y=0, 벽 가구는 x 가운데·아래 y=0·뒷면 z=0 이 되도록 래퍼 노드를 옮겼어요.
  - 합계: 원본 30종 **482,300B(약 0.47MB)** → 내장·Draco **70,932B(약 0.07MB)** — 원본의 15%, 삼각형 6,760개. 앱인토스 25MB 한도에 여유가 있어요.
  - 텍스처: Furniture Kit 은 colormap 그림이 없는 **재질 색(baseColorFactor)만** 쓰는 모델이라(공용 재질 15종: wood·woodDark·carpet·carpetBlue·metal·lamp 등) 들어 내는 텍스처가 0장이고, 재질은 원본 그대로 `KHR_materials_unlit`(불 빛 없이 색 그대로)으로 둡니다. 그래서 방 안처럼 빛이 없는 곳에서도 색이 그대로 보여요.
  - 압축: `KHR_draco_mesh_compression`(gltf-transform 4.5.1 `draco`, edgebreaker · 위치 11비트 · 법선 8비트 · UV 10비트). 해제기는 기존 `public/draco/` 를 써요.
  - 바꾼 점: `dedup`·`prune`(겹치는 부분 정리) 뒤 `KHR_materials_unlit` 재질 표시를 다시 붙이고, 위 래퍼 노드로 가운데·바닥을 맞췄습니다. 형상·색은 원본 그대로예요.

  | 원본 파일 | 앱 안 가구 이름 | 원본 크기 | 삼각형 | 원본 크기(가로×높이×깊이, m) |
  | --- | --- | --- | --- | --- |
  | `loungeSofa.glb` | 포근한 소파 | 9,644B | 128 | 0.98×0.46×0.41 |
  | `loungeDesignSofa.glb` | 하늘빛 소파 | 9,128B | 116 | 1.12×0.4×0.41 |
  | `loungeChairRelax.glb` | 안락의자 | 13,904B | 188 | 0.49×0.63×0.675 |
  | `tableCoffee.glb` | 나무 찻상 | 8,256B | 124 | 0.661×0.23×0.4 |
  | `tableRound.glb` | 둥근 원탁 | 6,444B | 80 | 0.693×0.367×0.8 |
  | `sideTableDrawers.glb` | 서랍 협탁 | 19,072B | 238 | 0.534×0.384×0.222 |
  | `chair.glb` | 나무 의자 | 10,756B | 170 | 0.2×0.47×0.2 |
  | `chairCushion.glb` | 쿠션 의자 | 12,588B | 198 | 0.2×0.46×0.2 |
  | `chairDesk.glb` | 굴러가는 책상 의자 | 39,016B | 588 | 0.335×0.608×0.314 |
  | `desk.glb` | 원목 책상 | 15,048B | 198 | 0.734×0.384×0.392 |
  | `bedDouble.glb` | 별빛 침대 | 23,368B | 264 | 0.956×0.375×1.125 |
  | `bedSingle.glb` | 작은 침대 | 18,636B | 214 | 0.571×0.375×1.125 |
  | `bookcaseOpen.glb` | 열린 책장 | 18,020B | 320 | 0.4×0.88×0.25 |
  | `bookcaseClosedWide.glb` | 닫힌 책장 | 23,140B | 372 | 0.8×0.79×0.25 |
  | `cabinetTelevision.glb` | TV 장 | 10,524B | 154 | 0.8×0.31×0.25 |
  | `lampRoundFloor.glb` | 바닥 스탠드 | 6,600B | 76 | 0.152×0.86×0.176 |
  | `rugRound.glb` | 둥근 러그 | 10,164B | 188 | 0.92×0.01×0.92 |
  | `rugRectangle.glb` | 긴 네모 러그 | 3,188B | 28 | 1.57×0.01×0.92 |
  | `pottedPlant.glb` | 잎이 긴 화분 | 7,576B | 60 | 0.212×0.654×0.241 |
  | `kitchenFridge.glb` | 별빛 냉장고 | 20,116B | 250 | 0.43×0.92×0.292 |
  | `kitchenStove.glb` | 주방 레인지 | 54,324B | 830 | 0.43×0.45×0.45 |
  | `kitchenSink.glb` | 주방 싱크대 | 23,480B | 318 | 0.43×0.49×0.45 |
  | `bathtub.glb` | 욕조 | 35,500B | 602 | 1.19×0.42×0.56 |
  | `bathroomSink.glb` | 세면대 | 22,536B | 316 | 0.34×0.56×0.29 |
  | `toilet.glb` | 변기 | 18,112B | 230 | 0.313×0.451×0.477 |
  | `coatRackStanding.glb` | 옷걸이 | 13,288B | 190 | 0.273×0.77×0.273 |
  | `bear.glb` | 곰 인형 | 11,884B | 134 | 0.39×0.45×0.248 |
  | `televisionModern.glb` | 벽걸이 TV | 6,368B | 72 | 0.685×0.455×0.128 |
  | `lampWall.glb` | 벽등 | 4,828B | 42 | 0.227×0.093×0.15 |
  | `bathroomMirror.glb` | 벽 거울 | 6,792B | 72 | 0.301×0.435×0.144 |
  | **합계(30종)** | | **482,300** | **6,760** | |

- 적용: `src/data/furnitureKit.ts` 가 30종 카탈로그(가격·배율·부딪힘 반지름·대표 색·불빛), `src/lib/stardust.ts` 의 `SHOP_ITEMS` 에 '내 집 가구' 품목(`kf-…`)으로 걸고, `src/scene/myRoom.ts` 가 방을 지을 때 `models/kenney-furniture/furniture-kit.glb` 를 한 번 불러 `fn-<원본>` 노드를 자리마다 복제해 세웁니다. 방 산책(`src/scene/roomWalk.ts`)·꾸미기 미리보기(`src/scene/nestPreview.ts`)·상점 아이콘(`src/ui/ShopIcon.tsx`)도 같은 카탈로그를 보고, 기존 저장(가구 id)과 겹치지 않아 예전 꾸밈은 그대로 열려요. 스탠드·벽등은 `PointLight` 없이 가산 글로우 스프라이트로만 빛을 냅니다.

## 물감탄 사격장 — 《지금 바로 쏴!》 원본 3D 소스 이식 (2026-12-24)

별빛 수비대 기지의 물감탄 사격장은 개발자의 다른 게임 《지금 바로 쏴!》(`hwani-gallery/shoot-right-now`)의 **실제 3D 사격장 소스를 그대로 이식**한 것입니다(모두 본인 제작물).

- **1인칭 총기 뷰모델·총구 화염·반동**: `shoot-right-now/rail.js` 의 `makePistol`·`glbPistolAdd`·`glbRifleAdd`·`shotTracer`·절차 텍스처(`ctex`·`metalTex`·`polymerTex`·`gripTex`·`camoTex`)를 `src/scene/paintRangeGun.ts` 로 옮겼습니다. 총구 섬광의 점광원(PointLight)만 별자국 규칙(PointLight 0개)에 맞춰 빼고 발광 메시(별·원뿔·글로우)만 남겼습니다.
- **총성·재장전·명중·배경음**: `shoot-right-now/gun-sfx.js` 를 `src/lib/paintRangeGunSfx.ts` 로 그대로 옮겼습니다(절차 합성음, 외부 음원 없음). 별자국의 소리 켜기·효과음/배경음 크기 설정을 따릅니다.
- **사격장 무대 텍스처**: 《지금 바로 쏴!》가 쓰는 **Poly Haven** CC0 1.0 자산(1K→512px WebP)을 그대로 동봉했습니다(`public/models/paint-range/textures/`).
  - asphalt_02 (도로) · concrete_floor_worn_001 (콘크리트 바닥·벽) · painted_plaster_wall (옆벽) · metal_plate (기둥) — https://polyhaven.com (CC0 1.0, 출처 표기 의무 없음)
- **총기 GLB**: **Quaternius**(권총·돌격소총, CC0 1.0, https://quaternius.com)와 **3DAssets.dev** Battle Royale 팩의 소총(`rifle_3dassets_28220.glb`, CC0 1.0) — 《지금 바로 쏴!》와 같은 출처·같은 파일입니다.
- 바꾼 점(전체이용가): 실탄 대신 **물감탄**, 머리 판정 대신 **정중앙(불스아이)**, 표적은 사람이 아닌 **과녁 판**입니다.

## 부장님 몰래 딴짓하기 — 《hwani-gallery/slacking-off》 원작 그대로 이식 (2026-12-24)

다운타운 오피스 타운의 부장님 몰래 딴짓하기는 개발자의 다른 게임 《부장님 몰래 딴짓하기 · Slacking Off 3D》(`hwani-gallery/slacking-off/`)의 화면·로직·소리를 **원문 그대로** `public/slacking-off/` 에 담아 《별자국》 화면(`src/screens/OfficeHideGame.tsx`) 안에서 실행합니다(모두 본인 제작물).

- `index.html` · `css/style.css` · `js/{game,scene3d,voxel,sfx,characters,excuse,shop,viral,textures}.js` · `textures/*.webp` · `README.md` 를 그대로 복사했습니다. 3D 사무실(잼타워 3층) · 가짜 브라우저 창 속 3D 복셀 서류 점프 · 딴짓 게이지·박자·'일하는 척!' · 월~토 한 주 흐름과 엔딩이 모두 원작 코드입니다.
- 바꾼 점: 3D 장면의 포인트 조명 8개(형광등 3개 · 문가 · 노을 창 · 모니터 · 몰래 낮잠 스탠드 · 금요일 상자 조명)를 별자국 규칙(포인트 조명 0개)에 맞춰 형광등 상자 발광(emissive) · 천장 방향광(lampFill) · 가산 발광 스프라이트로 바꿨습니다(`public/slacking-off/js/scene3d.js`). 화면 구성·게임 규칙·수치는 그대로입니다.
- 별자국 연결: `public/slacking-off/js/port-bridge.js` 와 `js/game.js` 의 `window.SlackPort`(`startDay` · `portResult`)가 **시작 요일 · 한 판 결과(별가루 지급) · 메뉴로 나가기**만 부모 화면과 주고받습니다(`src/lib/officeHidePort.ts`). 결과 지급은 예전처럼 `completeOffice` → `completeArcade` 한 길로만 합니다.
- 실사 텍스처 — **Poly Haven** CC0 1.0 (https://polyhaven.com, 512×512 WebP): `interior_tiles` · `dirty_carpet` · `kitchen_wood` · `painted_plaster_wall` · `concrete_floor_worn_001` · `aerial_grass_rock` · `stony_dirt_path` · `rock_surface` · `metal_plate`. 원본 표는 `public/slacking-off/textures/CREDITS.md` 에 있습니다.
- **three.js r128** (MIT, `public/slacking-off/js/three.min.js`) — 원작이 쓰는 판을 그대로 둡니다(별자국의 three 0.170 과 빛 계산이 달라 섞지 않습니다).

## 별빛 수비대 기지 주변 — 《지금 바로 쏴!》 스토리 모드 에셋 AS-IS 이식 (2026-12-24)

별빛 수비대 기지(`v3` garrison 구역) 주변 장식은 개발자의 다른 게임 《지금 바로 쏴!》(`hwani-gallery/shoot-right-now/`)의 **실제 원본 모델·코드·텍스처를 그대로 복사(AS-IS 이식)** 한 것입니다(모두 본인 제작물 / 아래 CC0 원본 포함).

- **원본 바이너리(`public/models/guard-shoot/`, 11개 파일 · 365,950B)** — 바이트까지 그대로 복사
  - `character.glb` 113,016B — Kenney **Blocky Characters 2.0** (CC0 1.0, www.kenney.nl) · 원본 표기 `models/CREDITS.md`
  - `skins/u-army.webp` 15,944B · `skins/rok.webp` 17,200B — 《지금 바로 쏴!》용으로 직접 그린 스킨(안경 쓴 김 일병·고글 쓴 박 일병·계급장 단 강 일병)
  - `cc0/kenney-car/truck.glb` 176,360B + `Textures/colormap.png` 12,371B + `LICENSE.txt` 696B — Kenney **Car Kit 3.1** (CC0 1.0) → 군용 트럭(올리브 0x8a9270 틴트)
  - `cc0/kenney-roads/construction-barrier.glb` 7,052B · `construction-cone.glb` 7,056B + `Textures/colormap.png` 11,428B + `LICENSE.txt` 703B — Kenney **City Kit · Roads 2.2** (CC0 1.0) → 저지 바리어·라바콘
  - `CREDITS-original-models.md` 4,124B — 원본 `models/CREDITS.md` 그대로
- **코드**: `src/scene/guardBaseShootProps.ts` 가 `shoot-right-now/rail.js` 의 `squadPerson`·`kAcc`·`kenneyPerson`(아군 분기)·`makeSandbags`·`makeBarricade`·`makeJersey`·`makeArmyTruck`·`makeCone`·`makeCrate`·`makeRifle`·`glbSwap`(v87 `glbGet`/`glbMake`/`glbPaint`/`glbSwap`)와 절차 텍스처(`ctex`·`bumpTex`·`burlapTex`·`weaveTex`·`woodTex`·`metalTex`·`polymerTex`·`treadTex`·`paintTex`, `makeSol` 부분)를 옮겼습니다. 그림은 전부 CanvasTexture(추가 파일 0B)입니다.
- **바꾼 점**: three r170 에 맞춰 `texture.encoding` → `colorSpace = SRGBColorSpace`, `Color.convertSRGBToLinear()` 제거(색 관리가 대신함). 좁은 옆 통로(2.5m)에 맞춰 군용 트럭 길이만 `len 5.7` → `4.6` 으로 맞췄고, 지면 높이는 기지 로컬 0(원문 0.3)입니다. PointLight 0개(발광은 MeshBasicMaterial 뿐).

## v4 ⑥ 대농장·목장 마을 — `public/models/v4-farm/` 77종 (CC0 1.0 · 2026-12-25)

별자국 v4 월드 마스터플랜(PR #558)의 ⑥ 대농장·목장 마을(`src/world/v4FarmZone.ts` · `src/scene/surfaceV4Farm.ts`)에 쓰는 3D 모델 77종(750,576 B · 0.716 MiB · Draco `KHR_draco_mesh_compression` · 34,776 삼각형)입니다. 모두 CC0 1.0이라 출처 표기 의무는 없고, 앱 출처 칸에 함께 적어 둡니다. glTF Transform 4.5.1 로 다시 구워 Draco 로 압축했어요(원본 3,387,260 B → 750,576 B, −77.8%). 해제기는 기존 `public/draco/` 를 그대로 씁니다(추가 0 B).

- **Meadow Farm 3D** — **SproutG** (https://sproutg.itch.io/meadow-farm-3d), CC0 1.0. **48종** — 건물 8(헛간·농가·사일로·풍차·닭장·장터 노점·공구 창고·우물) · 작물 8종×3단계 24(밀·옥수수·호박·당근·토마토·양배추·해바라기·딸기) · 소품 16(건초 더미·건초 롤·상자·술통·여물통·손수레·벌통·허수아비·울타리·울타리 문·우체통·가로등·수레·이정표·바구니·우유통). 텍스처는 128px 팔레트 PNG 1장(613 B) 내장. **이 팩의 네모난 동물(소·돼지·양·닭·병아리)은 쓰지 않았습니다.**
- **Cozy Farm and Homestead** — **3DAssets.dev** (https://3dassets.dev), CC0 1.0 · **AI 생성 표기(`aiGenerated`)**. **13종** — 박공 헛간 · 농가 베란다 · 사일로 · 우물 지붕 · 온실 · 닭장 · 밀 유묘 · 성숙 밀 · 옥수수 · 호박 · 건초 · 난간 울타리 · 농장 문.
- **Harvest Hearth** — **3DAssets.dev** (https://3dassets.dev), CC0 1.0 · **AI 생성 표기(`aiGenerated`)**. **4종** — 먹이 찾는 암탉 · 열린 헛간 · 목조 사일로 · 누더기 허수아비.
- **Arable Fields and Farm Machinery** — **3DAssets.dev** (https://3dassets.dev), CC0 1.0 · **AI 생성 표기(`aiGenerated`)**. **7종** — 밭 타일 5단계(갈이·파종 홈·어린 작물·서 있는 밀·수확 그루터기) · 골판지 사일로 · 사각 베일 더미.
- **Kenney Car Kit 3.1** — Created/distributed by **Kenney** (https://kenney.nl/assets/car-kit), CC0 1.0. `tractor-kenney.glb` 1종(2,044 삼각형 · colormap 512×512 내장 12,371 B · 바퀴 4개 `wheel-front-right/left`·`wheel-back-right/left` 분리).
- **Quaternius Farm Animal Pack** — **Quaternius** (https://quaternius.com · https://poly.pizza/bundle/Farm-Animal-Pack-1kUvRTPLzT), CC0 1.0. 소·말·양·돼지 4종(리깅·애니메이션 6/6/2/2클립 유지 · `resample(1e-4)` 후 Draco · 155,096 / 137,952 / 43,672 / 46,412 B).

3DAssets.dev 24종 원본 목록(제목 · 원본 URL):

| 파일 | 최종 B | 삼각형 | 원본 |
|---|---:|---:|---|
| `field-ploughed.glb` | 7,900 | 664 | [Field tile, ploughed](https://3dassets.dev/assets/arable-fields-and-farm-machinery-field-tile-ploughed-20bd5f25) |
| `field-drilled-seedbed.glb` | 6,888 | 636 | [Field tile, drilled seedbed](https://3dassets.dev/assets/arable-fields-and-farm-machinery-field-tile-drilled-7081fcb8) |
| `field-young-crop.glb` | 13,928 | 2,024 | [Field tile, young crop](https://3dassets.dev/assets/arable-fields-and-farm-machinery-field-tile-young-crop-95efc11d) |
| `field-standing-wheat.glb` | 12,216 | 1,772 | [Field tile, standing wheat](https://3dassets.dev/assets/arable-fields-and-farm-machinery-field-tile-standing-w-20bc4943) |
| `field-cereal-stubble.glb` | 16,332 | 2,232 | [Field tile, cereal stubble](https://3dassets.dev/assets/arable-fields-and-farm-machinery-field-tile-stubble-3c79e702) |
| `corrugated-grain-silo.glb` | 13,732 | 2,056 | [Corrugated grain silo](https://3dassets.dev/assets/arable-fields-and-farm-machinery-grain-silo-ce77eed4) |
| `square-bale-stack.glb` | 9,820 | 1,360 | [Square bale stack](https://3dassets.dev/assets/arable-fields-and-farm-machinery-square-bale-stack-ea51bd62) |
| `cozy-gable-barn.glb` | 3,400 | 172 | [Gable Barn](https://3dassets.dev/assets/cozy-farm-and-homestead-gable-barn-8ae6a2dd) |
| `cozy-farmhouse-porch.glb` | 4,824 | 136 | [Farmhouse Porch](https://3dassets.dev/assets/cozy-farm-and-homestead-farmhouse-porch-6956906a) |
| `cozy-grain-silo.glb` | 5,216 | 360 | [Grain Silo](https://3dassets.dev/assets/cozy-farm-and-homestead-grain-silo-f1ab413d) |
| `cozy-well-canopy.glb` | 5,664 | 152 | [Well Canopy](https://3dassets.dev/assets/cozy-farm-and-homestead-well-canopy-1565e518) |
| `cozy-potting-greenhouse.glb` | 3,420 | 168 | [Potting Greenhouse](https://3dassets.dev/assets/cozy-farm-and-homestead-potting-greenhouse-a45523ee) |
| `cozy-henhouse.glb` | 4,364 | 184 | [Henhouse](https://3dassets.dev/assets/cozy-farm-and-homestead-henhouse-10c84eda) |
| `cozy-wheat-seedling.glb` | 2,948 | 96 | [Wheat Seedling](https://3dassets.dev/assets/cozy-farm-and-homestead-wheat-seedling-8458f7ae) |
| `cozy-wheat-mature.glb` | 10,628 | 2,220 | [Wheat Mature](https://3dassets.dev/assets/cozy-farm-and-homestead-wheat-mature-bc511f66) |
| `cozy-maize-mature.glb` | 7,460 | 576 | [Maize Mature](https://3dassets.dev/assets/cozy-farm-and-homestead-maize-mature-549be6a1) |
| `cozy-pumpkin-mature.glb` | 9,724 | 836 | [Pumpkin Mature](https://3dassets.dev/assets/cozy-farm-and-homestead-pumpkin-mature-983e0908) |
| `cozy-hay-bale.glb` | 2,336 | 36 | [Hay Bale](https://3dassets.dev/assets/cozy-farm-and-homestead-hay-bale-342cbe74) |
| `cozy-split-rail-fence.glb` | 1,640 | 48 | [Split Rail Fence](https://3dassets.dev/assets/cozy-farm-and-homestead-split-rail-fence-08048406) |
| `cozy-farm-gate.glb` | 1,816 | 72 | [Farm Gate](https://3dassets.dev/assets/cozy-farm-and-homestead-farm-gate-3e3d5141) |
| `harvest-foraging-hen.glb` | 11,868 | 1,220 | [Harvest Hearth Foraging Hen](https://3dassets.dev/assets/harvest-hearth-foraging-hen) |
| `harvest-open-barn.glb` | 4,740 | 308 | [Harvest Hearth Open Harvest Barn](https://3dassets.dev/assets/harvest-hearth-open-harvest-barn) |
| `harvest-timber-grain-silo.glb` | 8,356 | 1,032 | [Harvest Hearth Timber Grain Silo](https://3dassets.dev/assets/harvest-hearth-timber-grain-silo) |
| `harvest-patchwork-scarecrow.glb` | 7,984 | 516 | [Harvest Hearth Patchwork Scarecrow](https://3dassets.dev/assets/harvest-hearth-patchwork-scarecrow) |

## 별자국 스타디움·스포츠 파크 (v4 ③, 2026-12-25)

별빛 마을에서 1,448m 반경 월드 안 서남쪽(도면 uv −910~−550 × −380~−40)에 새로 지은 스포츠 파크의 3D 모델이에요. 모두 **3DAssets.dev**(https://3dassets.dev/license) **CC0 1.0 Universal** 이라 출처 표기 의무는 없어요. 사이트가 모델마다 `aiGenerated`(AI 생성) 표기를 하므로 위 "AI로 만든 에셋 고지" 목록에도 함께 적었습니다.

- **파일**: `public/models/v4-stadium/` 18종 (Draco 압축본, 합계 181.5KB = 0.177MiB · 45,448 삼각형 · 텍스처 0장(단색 재질) · `KHR_draco_mesh_compression` 18/18)
  - 축구(Football / Soccer Club Grounds 팩): `soccer__105-by-68-m-marked-soccer-pitch.glb`(잔디판 76×112m, 105×68m 라인 포함) · `soccer__full-size-open-net-soccer-goal.glb`(골대 7.56×2.56m) · `soccer__faceted-panel-soccer-ball.glb`(공 0.22m) · `soccer__four-lamp-floodlight-mast.glb`(조명탑 12.35m) · `soccer__three-row-seated-stand-bay.glb`(관중석 베이 4×2.03m) · `soccer__three-place-team-bench.glb`(팀 벤치)
  - 야구(Baseball Park and Batting Cages 팩): `baseball__home-plate-and-batters-boxes.glb` · `baseball__infield-dirt-tile.glb`(6×6m 흙 타일) · `baseball__outfield-wall-panel.glb`(4×2.56m 펜스) · `baseball__outfield-wall-corner.glb` · `baseball__foul-pole.glb`(9.24m) · `baseball__scoreboard-on-a-frame.glb`(5.81×6.41m) · `baseball__bleacher-stand.glb`(6.2×3.25m) · `baseball__dugout-unit.glb`(4×2.46m) · `baseball__baseball.glb`
  - 농구(Basketball Club and Street Courts 팩): `basketball__marked-outdoor-basketball-court.glb`(32×20m) · `basketball__anchored-hoop-with-net.glb`(3.95m) · `basketball__basketball.glb`
- **바꾼 점**: 원본 글TF(3DAssets.dev 배포본, `KHR_mesh_quantization` 사용)를 glTF Transform 으로 **Draco 압축만** 했어요 — 모델·실제 크기(m)·단색 재질·삼각형 수는 원본 그대로입니다. 배치할 때 실물 크기에 맞춰 배율을 맞췄어요(조명탑 ×1.45, 스코어보드 ×2.2 등 — `src/world/stadium.ts` `STADIUM_PLACEMENTS`).
- **앱 안**: 별자국 스타디움·스포츠 파크(축구 스타디움 · 야구장 · 농구 코트)에 세워요(`src/scene/surfaceStadium.ts`). 같은 모델이 여러 번 나오는 곳(관중석 21 · 외야 펜스 28 · 내야 흙 49 …)은 InstancedMesh 로 묶습니다. ⚽ 승부차기 · ⚾ 홈런 더비 미니게임(`src/scene/stadiumGames.ts`)도 같은 폴더의 골대·공·페널·스코어보드 등을 다시 써요.
- 모음의 다른 3DAssets.dev 모델(로켓·총기 등)과 같은 라이선스·같은 출처예요.

## v4 ⑦ 별빛 픽셀마을 — `public/models/v4-hanamori/` 44종 (CC0 1.0 · 2026-12-25)

별자국 v4 월드 마스터플랜(PR #558)의 ⑦ 별빛 픽셀마을(영문 표기 `Starlight Pixel Village` · `src/world/v4HanamoriZone.ts` · `src/scene/surfaceV4Hanamori.ts`)에 쓰는 픽셀 3D 모델 44종(1,094,292 B · 1.044 MiB · gzip 0.783 MiB · Draco `KHR_draco_mesh_compression`)입니다. 모두 CC0 1.0 Universal(Public Domain)이라 출처 표기 의무는 없고, 앱 출처 칸에 함께 적어 둡니다.

- **Hanamori Village Kit (Free starter, Kit 1 v1.0.0)** — **BennyTheHeal** (https://elliottfhotmailfr.itch.io/hanamori-village-kit), **CC0 1.0 Universal (Public Domain Dedication)**. 상업 이용·수정·재배포 자유. 4m 격자 모듈러 구조재 13 · 건물 6 · 정원/마을 소품 25 · HiDPI 64×64 픽셀 텍스처 25종.
  - **AI Assisted 고지**: 제작자 페이지 원문 "Made by Benny, with AI tools (the Blender scripts were written with AI)." · itch.io AI Disclosure: **AI Assisted, Code, Text**. 메시·텍스처 자체는 생성형 AI 산출물이 아니고(Blender 스크립트 코딩 보조) — 기존 Grab3D 선례처럼 스토어 "AI로 만든 에셋" 목록에는 넣지 않고 제작 방식으로만 적습니다. 이 고지는 `CREDITS.md` 에만 두고 플레이 화면·말풍선에는 띄우지 않아요.
  - 파일: `public/models/v4-hanamori/hana_*.glb` — 44종, 원본 2,484,780 B → **1,094,292 B (1.044 MiB)** · gzip 820,501 B (0.783 MiB), 삼각형 21,920 그대로(기하 단순화 0), gltf-validator 오류 0 · 경고 0.
  - 바꾼 점: 기하를 Draco(`KHR_draco_mesh_compression`, edgebreaker, 기존 `public/draco` 디코더 재사용)로 압축하고, 텍스처 25종 중 20종을 RGB 픽셀 완전 동일한 무손실 인덱스 팔레트 PNG로 재포장했습니다. 샘플러는 원본의 `NEAREST`(9728/9984) 유지, 런타임에서도 모든 텍스처에 `THREE.NearestFilter`(mag/min) + `generateMipmaps = false` 를 강제합니다. 등롱 3종의 `KHR_materials_emissive_strength`(2.2) 값은 원본 그대로입니다.
  - 앱 안: 별빛 마을 서쪽 uv (-1300~-1120) × (-300~-120) 의 180×180m 독립 구역 **⑦ 별빛 픽셀마을**(기단 5.50m · `V4_HANAMORI_ORIGIN_UV = [-1210, -210]`). 배치 633개를 재질별로 합쳐 28드로우콜, `PointLight` 0(등롱 발광 `KHR_materials_emissive_strength` 2.2 + 가산 글로우 `Points` + 바닥 빛 웅덩이 데칼), 64×64 프로시저럴 픽셀 바닥 6종(풀·이끼·돌길·자갈·흙·물, 0 B), 떨어지는 벚꽃잎·밤 반딧불 `Points`(0 B).

## 벚꽃·한옥/일본 마을 — v4 ⑤ `hanok` (2026-12-25)

별빛 마을 바깥 ⑤ 구역(u −1060~−700 · v 200~520, 360×320m)에 세우는 동양 마을이에요. 3D 모델 43개는 모두 **CC0 1.0**(https://creativecommons.org/publicdomain/zero/1.0/)이고 `public/models/v4-hanok/`에 Draco 압축 GLB(합계 754,916 B · 0.720 MiB · 원본 삼각형 117,338개)로 들어 있어요. 원본 GLB를 지오메트리·재질·이름 그대로 두고 Draco 압축만 했으며, 텍스처가 있는 모델은 작은 팔레트 한 장뿐이에요.

- **3DAssets.dev "Feudal Japan Castle Town"** — CC0 1.0 · 팩 https://3dassets.dev/packs/feudal-japan-castle-town · 28개(425,040 B · 74,732 삼각형). 제작자가 **AI 생성(`aiGenerated`)** 이라고 밝힌 에셋이에요: 천수각 3단(Keep Stone Base · Keep Tier 1 · Keep Top Tier) · 성문(Gate House) · 망루 2종(Corner Turret · Single-Storey Turret) · 성벽 4m 모듈 3종(Stone Base Straight · Wall Walk Straight · Wall Walk Corner) · 마을 문(Town Gate Arch) · 도리이(Torii Gate) · 신사 본전·사무소(Shrine Hall · Shrine Office) · 코마이누 한 쌍(Komainu Guardian Pair) · 석등(Stone Lantern) · 가로등 기둥(Street Lantern Post) · 정화수(Purification Basin) · 삼층탑 3단(Pagoda Base · Middle · Top Tier) · 아치다리(Arched Garden Bridge) · 연못 테두리 2종(Koi Pond Straight Edge · Corner Edge) · 대나무 물꼬(Bamboo Water Spout) · 목욕탕(Bath House) · 마치야(Townhouse Middle) · 찻집(Tea House) · 방앗간(Village Mill).
- **3DAssets.dev "Korean Hanok Village and Street"** — CC0 1.0 · 팩 https://3dassets.dev/packs/korean-hanok-village-and-street · 13개(266,700 B · 40,716 삼각형). **AI 생성(`aiGenerated`)**: 연못 물 모듈(Pond Water Module) · 연꽃 연못 테두리(Lotus Pond Edge Straight) · 한옥 본채(Hanok Main House) · 측채(Hanok Side Wing) · 대문간(Village Gate House) · 팔작지붕(Hanok Hipped Tile Roof) · 맞배지붕(Hanok Gabled Tile Roof) · 초가 별채(Hanok Thatched Outbuilding) · 장독대(Hanok Jangdokdae Terrace) · 옹기 항아리(Hanok Onggi Jar Large) · 한옥 담장(Hanok Village Wall Straight) · 감나무(Hanok Persimmon Tree) · (대문간·본채·측채·옹기는 `open`/`close` 문 여닫기 클립 2개 포함).
- **kernelCAD Nature "Cherry blossom tree (default preset)"** — CC0 1.0 · https://kernelcad.com/catalog/nature/cherry-blossom-tree/ · 1개(`cherry-blossom-tree-kernelcad.glb`, 11,888 B · 396 삼각형). 꽃잎 깔개(petal-carpet)가 함께 들어 있어요. AI 생성 고지 없음.
- **Quaternius "Animated Cute Fish Pack" — Koi** — CC0 1.0 (Public Domain) · https://poly.pizza/m/qyGtRmhgzl · 1개(`koi-quaternius.glb`, 51,288 B · 1,494 삼각형 · 6클립 Swimming_Normal · Swimming_Fast · Swimming_Impulse · Out_Of_Water · Attack · Death). 비단잉어 연못에 6마리를 복제해 **물속 수영 3클립(Swimming_Normal · Swimming_Fast · Swimming_Impulse)** 만 차례로 돌려요 — Out_Of_Water 는 뼈대 번역(아마튜어 +Z)이 수면 위 ~1m, Attack · Death 는 물 밖 연출이라 뺐어요.
- 앱 안: `src/world/v4HanokZone.ts`(배치·충돌·보행 윗면 표) · `src/scene/surfaceV4Hanok.ts`(마을 조성 모듈) · `src/scene/space.ts`(오픈월드 연결). Draco 디코더는 `public/draco` 기존 것을 재사용해요(추가 0 B).

## 🎿 별빛 테마파크 v4 ④ (워터파크 · 스키장 · 눈썰매 · 눈사람 마을 · 얼음 스케이트장) — CC0 1.0 에셋 41종 (2026-12-25)

《별자국》 v4 월드 풀필 ④ **별빛 테마파크**(도면 uv u −800~−340 · v −870~−510 · 460×360 m · 기단 5.56 m)가 쓰는 모델 41종(`public/models/v4-themepark/`, Draco 압축 **399,224 B · 42,224 tris**)은 모두 **CC0 1.0 Public Domain** (https://creativecommons.org/publicdomain/zero/1.0/, 상업 이용 무료·출처 표기 의무 없음). 2026-12-25 정환9669 님 승인 완료 팩 그대로(풀 퀄리티 Draco).

- **3DAssets.dev Waterpark and Pool Operations** (CC0 1.0, https://3dassets.dev) — 16종: `slide-tower` · `slide-column` · `flume-straight` · `flume-quarter` · `flume-entry` · `flume-runout` · `pool-rect` · `pool-splash` · `pool-ladder` · `lifeguard-chair` · `parasol` · `lounger` · `pool-table` · `tube` · `changing-cabin` · `turnstile`
- **3DAssets.dev Ski Resort and Snow Park** (CC0 1.0, https://3dassets.dev) — 11종: `chairlift-tower` · `gondola` · `cable-span` · `pass-gate` · `race-gate` · `piste-tile` · `boundary-rope` · `snow-gun` · `lodge-hall` · `warming-hut` · `corduroy-tile`
- **Kenney Holiday Kit** (CC0 1.0, https://kenney.nl) — 12종: `snowman` · `sled` · `sled-long` · `tree-snow` · `cabin-corner-logs` · `cabin-wall` · `cabin-wall-roof` · `cabin-roof-snow` · `cabin-doorway` · `cabin-window` · `floor-wood-snow` · `cabin-fence`
- **Quaternius Ultimate Nature Pack** (CC0 1.0, https://quaternius.com) — 2종: `pine-snow-1` · `pine-snow-2`
- **코드**: `src/world/v4ThemeparkZone.ts`(좌표·배치·트랙·충돌 숫자표) · `src/scene/surfaceV4Themepark.ts`(절차 눈밭·데크·광장·인공 슬로프·피스테 띠·4레인 U자 플룸·수면·아이스 링크·간판·가로등) · `src/scene/waterSlideRace.ts` · `src/scene/sledRace.ts` · `src/lib/waterSlideRace.ts` · `src/lib/sledRace.ts` · `src/lib/waterSlideSound.ts` · `src/lib/sledSound.ts` · `src/ui/WaterSlideRaceHud.tsx` · `src/ui/SledRaceHud.tsx`.
- **절차 텍스처(추가 파일 0 B)**: 눈밭·물파크 데크·광장·눈길·피스테(코듀로이)·물결(플룸·풀)·아이스 링크(링크 선·스케이트 자국)·가로등 글로우·간판 글자판·출발/결승 배너 = 전부 CanvasTexture. **PointLight 0개**(가로등은 발광 전구 + 가산 글로우 스프라이트 + 바닥 빛 웅덩이).
- **바꾼 점**: 슬로프는 지형 정점 간격(~28 m)이 커서 terrain 을 고르지 않고, 자체 격자 언덕 메시(`v4ThemeHillH` 높이 함수 · 정상 32.4 m = 절대 37.96 m ≤ 40.5 m)를 얹었습니다. 드래그 스트립·해수면·기존 구역·`safariPark.ts` · `golemZone.ts` 는 건드리지 않았습니다.

## 🛵 CC0 바이크 2종 — 베스파 · 레드 바이크 (2026-12-28)

별가루 상점 '탈것'에 들어온 두 바퀴 탈것 2종(`ride-vespa` 40 별가루 · `ride-redbike` 58 별가루)이에요.
두 모델 모두 **CC0 1.0 Public Domain** (https://creativecommons.org/publicdomain/zero/1.0/, 상업 이용 무료·출처 표기 의무 없음)이며
2026-12-28 사용자가 후보 카드에서 ①·③을 골라 승인했어요. 원본 vs 경량화 사본의 수치와 출처는 모델 폴더의
`public/models/bike/LICENSE-vespa-cc0.txt` · `LICENSE-redbike-cc0.txt`에도 그대로 적어 두었어요.

- `public/models/bike/vespa.glb` — **Poki3D "Low Poly Vespa"** (https://poki3d.itch.io/low-poly-vespa, CC0 1.0). 하늘색 레트로 스쿠터.
  - 원본 `LowPolyVespaByPoki3D.zip`(4.1MB) 안의 `LowPolyVespaByPoki3D.glb`: **563,492B · 8,711 삼각형(파일) / 11,255 렌더 삼각형 · 텍스처 0장 · 단색 재질 11종**.
  - 경량화 사본: **33,956B(Draco) · 2,367 삼각형(파일) / 2,883 렌더 삼각형 · 텍스처 0장 · Draco `KHR_draco_mesh_compression`** — 위치 용접 + meshoptimizer 단순화 + 각도(0.9rad) 노멀 재계산 + UV 제거.
  - 노드 이름 보존: `SteeringWheel`(핸들·앞바퀴 `FrontWheel`·전조등·사이드미러·앞 방향지시등이 한 덩어리) · `RareWheel`(뒷바퀴) — 핸들을 꺾으면 앞바퀴가 같이 돌고 두 바퀴가 굴러가요.
  - 앱 안: 표면 탈 것 '베스파'(길이 1.85m · 별가루 40). 앞바퀴 조향 · 코너 안쪽 기울기(banking) · 3인칭 라이더 탑승 자세.
- `public/models/bike/redbike.glb` — **Mint "Low Poly Motorcycle"** (https://mint.gg/free-3d-models/low-poly-motorcycle, CC0 1.0). 동글동글한 빨간 네이키드 바이크.
  - 원본 `low-poly-motorcycle.glb`(계정 없이 다운로드): **1,337,784B · 18,778 삼각형 · 텍스처 3장(디퓨즈·ORM·노멀, 각 2048×2048) · 단일 메시**.
  - 경량화 사본: **13,416B(Draco) · 1,428 삼각형 · 텍스처 0장 · Draco** — 위치 용접 + meshoptimizer 단순화(차체 1,074 · 앞바퀴·포크 354).
    원본 디퓨즈 텍스처는 세 가지 단색(빨강 `#e83634` · 검정 `#222629` · 회색 `#a0a5ad`)뿐이라, 삼각형마다 원본 UV를 샘플링해 같은 색의 단색 재질 3종(`RedPaint`·`TireBlack`·`EngineGray`)으로 나눴어요(텍스처·ORM·노멀 맵 제거 → GPU·CPU 메모리 0).
    앞바퀴·포크 연결 요소는 `SteerFront` 노드(피벗 0, 0, 0.62m)로 분리해 핸들 조향에 반응해요.
  - 앱 안: 표면 탈 것 '레드 바이크'(길이 1.89m · 별가루 58). 앞바퀴 조향 · 코너 안쪽 기울기 · 3인칭 라이더 탑승 자세.
- 합계 추가 용량 **47,372B(약 46KB)** · 렌더 삼각형 4,311개 · 텍스처 0장.
- 코드: `src/data/vehicles.ts`(`bike` 설정 · `VEHICLE_DRIVES`) · `src/scene/surfaceTruck.ts`(바퀴 2개 굴림 · 조향 노드 · banking · `riderSeat`) · `src/scene/surfaceCharacter.ts`(`AvatarMotion.bike` 앉는 자세) · `src/scene/space.ts`(3인칭 라이더를 안장에 앉힘) · `src/lib/stardust.ts`(상점 품목) · `src/ui/ShopIcon.tsx`(아이콘).

## 🎈 별빛 열기구 — Grab3D Hot Air Balloon (CC0 1.0 · 2026-12-28)

별자국 외곽 해안 들판 승강장(도면 uv 147, −394 · 3환 교외 순환도로 서쪽 30m)에 들어온 **「별빛 열기구」** 탑승장 · 상공 유람 비행이에요.
모델 원본은 **CC0 1.0 Public Domain** (https://creativecommons.org/publicdomain/zero/1.0/, 상업 이용 무료·출처 표기 의무 없음)이며
2026-12-28 사용자가 후보 카드에서 ④ 파스텔 Grab3D를 골라 승인했어요. 원본 vs 경량화 실측 수치와 출처는
`public/models/balloon/LICENSE-balloon-cc0.txt`에도 그대로 적어 두었어요.

- `public/models/balloon/starlight-balloon.glb` — **Grab3D "Hot Air Balloon"** (https://grab3d.com/models/vehicles/hot-air-balloon/, CC0 1.0 · Cozy Vehicles Kit · 2026-09-26). 파스텔 코랄·버터·민트·스카이·라벤더 고어 + 크림 왕관·치마, 위커 바구니.
  - 원본 `hot-air-balloon-light.glb`: **980,472B · 14,203 삼각형 · 재질 8종 · 텍스처 2장(1024×1024 베이스컬러 + 메탈-러프니스) · 15.54×20.80×15.54m**.
  - 경량화 사본: **38,372B(Draco) · 3,358 삼각형 · 텍스처 0장 · 단색 재질 12종 · Draco `KHR_draco_mesh_compression`**.
    - 엔벨로프 7장(고어별 단색 재질 유지): 위치 용접 → meshoptimizer 단순화(`LockBorder` — 고어 이음 정점 고정으로 틈 0) → 각도(1.15rad) 노멀. 코랄·버터·민트·스카이·라벤더 926~928 → 270 · 크림 643 → 189 · 속 480 → 120 (5,759 → 1,659 삼각형).
    - 바구니·버너·밧줄(body, PBR 1장 · 8,444 삼각형): 통째로 위치 용접 → 단순화(1,699 삼각형) → 줄어든 삼각형마다 원본 베이스컬러를 샘플링해 5색 단색 팔레트(위커 탠 `#d2985e` · 앰버 `#be8752` · 브라운 `#85563a` · 크림 밧줄 `#f0e9e4` · 차콜 메탈 `#3b3c48`)로 분류 → 색별 프리미티브 · UV·텍스처 제거.
    - 원본 대비 용량 3.9% · 삼각형 23.6% · 텍스처 2 → 0 · 치수 그대로.
  - 앱 안: 바구니가 아담해(원본 1.48×1.44×1.10m) 전체를 **1.35배** 키워(바구니 2.00×1.95×1.49m) 1.755m 캐릭터가 바구니 안에 서요. 「열기구 타기」 → 이륙 → 고도 40~75m 순항(반지름 55m 궤도 · 130초 한 바퀴) → 「열기구에서 내리기」 → 승강장 착륙.
- 절차 메시·발광(추가 파일 0B): 돌 테두리·나무 데크·착륙 표시 고리·계류 기둥(볼라드) 4개·등불·계류 밧줄 4가닥·버너 불꽃(가산 글로우) — 전부 `MeshStandardMaterial`/`MeshBasicMaterial`. **PointLight 0개**. 간판 「별빛 열기구」는 `safeSign` + `bannerTexture`.
- 코드: `src/world/starlightBalloon.ts`(자리·비행 숫자표) · `src/scene/surfaceBalloon.ts`(승강장·열기구·비행) · `src/scene/space.ts`(탑승·하차·카메라·미니맵·내비) · `src/ui/SurfaceOverlay.tsx`(타기/내리기 버튼) · `src/ui/SurfaceMinimap.tsx`(지도 아이콘).

## 🌅 하늘 돔 대기 산란 수식 — @takram/three-atmosphere (Three Geospatial, MIT · 2026-12-29)

- **@takram/three-atmosphere** — **Three Geospatial** (https://github.com/takram-design-engineering/three-geospatial), **MIT License**, Copyright (c) 2024 Shota Matsuda.
- 원본은 Bruneton의 Precomputed Atmospheric Scattering(LUT 텍스처) 구현이지만, 별자국에는 **패키지·LUT 텍스처를 넣지 않고** 같은 단일 산란(Rayleigh·Mie) 수식을 `src/scene/surface3d.ts` 의 `SKY_FRAGMENT` 안에 해석적 공기질량 근사(간략화한 Kasten–Young)로 다시 썼어요(라이선스 고지 포함).
- 바꾼 점: Rayleigh(1/λ⁴) · Mie(Henyey–Greenstein g=0.76) 위상 함수, 해 길 소광(노을의 붉은 햇빛), 보는 길 산란 누적, 지평선 노을 띠·태양 할로를 기존 하늘 돔 셰이더에 더했고, 산란 색은 천체·시간대 팔레트(uTop·uBottom·uHazeColor·uSun)를 따라가요. **추가 텍스처 0 · 추가 버퍼 0 · 추가 드로우콜 0.**
- 코드: `src/scene/surface3d.ts`(`uSkyAir`·`uDusk`·`uNight`, `SKY_FRAGMENT`) · `tools/sky-atmosphere-check.ts`

## 🐶 코코 — 사용자 승인 3D 모델 v2.1 (2026-12-30)

- `public/models/coco/coco.glb` — **484,272 B · 11,072 삼각형 · 재질 4종(CocoCream · CocoGrey · CocoEye · CocoNose) · 텍스처 2장(512×512 JPEG — `coco_fur_detail` 베이스컬러 · `coco_fur_normal` 노멀) · 노드 12개 · 애니메이션 0개**.
  - 사용자가 직접 의뢰해 만든 오리지널 절차 모델("CocoBuilder v2", `work/coco-dog/build_coco.py`)이며 다른 서비스·게임 에셋을 쓰지 않았습니다. 2026-12-30 v2.1(엎드린 눕기 기본 포즈 + `extras.standing` 서기 포즈)을 최종 승인받아 그대로 넣었어요.
  - `extras.standing`: 피벗 이동·회전만으로 눕기(rest) → 서기(산책) 자세를 오가는 값(three.js 오일러 XYZ) — `src/scene/cocoRig.ts` 가 이 값을 읽어 리그(`PetRig`)로 감쌉니다.
- 앱 안: 펫 센터 '산책 친구'의 **코코**(별가루 140 — 기존 산책 강아지 3종과 같은 가격 칸)로 입양해 목줄을 매고 산책해요(서서 총총 걷다가, 멈추면 엎드려 쉬기). 그리고 별빛마을 **공아지네 집 앞마당**에 엎드려 사는 NPC 코코(다가가면 꼬리를 흔들고 말을 걸 수 있어요 · 공아지 대사에도 코코 언급).
- 코드: `src/scene/cocoRig.ts`(GLB 리그 어댑터) · `src/scene/cocoNpc.ts`(공아지네 집 앞 NPC) · `src/data/cocoLines.ts` · `src/data/pets.ts`(PetKind `coco`) · `src/scene/petRigs.ts` · `src/data/houseTalks.ts`(코코 대화·공아지 주제) · `src/data/mobLines.ts`·`src/data/folkLines.ts`(공아지 코코 언급) · `src/scene/surfaceJumpMobs.ts` · `src/scene/space.ts` · `src/ui/PetThumb.tsx`.

## 별빛시티 순환버스 — Grab3D "Double-Decker Bus" (CC0 1.0 · 2026-12-30)

도심 「별빛시티」를 도는 초록 순환버스(`src/scene/surfaceStarlightTransit.ts` · S2)를 기존 절차 상자에서 **Grab3D 의 2층 버스 "Double-Decker Bus"** 로 바꿨습니다. 같은 버스는 도시행 시내버스가 아니라 별빛시티 근교를 돌아다니는 1대 전용 모델이에요.

- 출처: **Grab3D — Double-Decker Bus** (https://grab3d.com/models/vehicles/double-decker-bus/) · 파일 https://grab3d.com/dl/double-decker-bus/double-decker-bus.glb (1,332,600 B · 2026-09-26 · 28,405 삼각형 · "Cozy Boats & Aircraft Kit"). 제작·배포 **Grab3D** (https://grab3d.com · Made in Germany).
- 라이선스: **CC0 1.0 Universal (Public Domain Dedication)** (https://creativecommons.org/publicdomain/zero/1.0/). 배포본의 `LICENSE.txt` 원문: "CC0 1.0 Universal (CC0 1.0) Public Domain Dedication · To the extent possible under law, Grab3D has waived all copyright and related or neighboring rights to the 3D models, textures and images in this package. This work is published from: Germany." 출처 표기 의무 없음(앱 출처 칸에는 함께 적어 둡니다). 원본 manifest 의 제작 표기: procedural (Blender 스크립트 · AI-assisted code, 생성형 AI 모델이 형상·그림을 만든 것은 아님).
- 파일: `public/models/starlight-bus/double-decker-bus.glb` (1,582,372 B · 28,405 삼각형 · 텍스처 내장 JPEG 3장: baseColor·normal·metallicRoughness 2K) — 출처·라이선스는 같은 폴더 `LICENSE.txt` 에도 적었습니다.
  - 바꾼 점: **baseColor 텍스처만** 별자국 초록(#2aa48c 계열)으로 다시 칠했습니다 — 받은 원본의 코랄 레드 몸통 픽셀(빨간 계열 색상)만 hue 168° · 밝기 0.66배 · 채도 0.82배. 크림 띠 · 창문 · 목재 계단 · 크롬은 그대로. 형상·UV·normal·metallicRoughness·노드 구성은 원본 그대로(28,405 삼각형 · 길이 8.92m · 폭 3.08m · 높이 4.35m · 바퀴 4개 분리 노드).
  - 앱 안: `surfaceStarlightTransit.ts` 가 차폭 2.6m 에 맞춰(scale 0.8442 → 길이 7.53m · 높이 3.67m) 바퀴 바닥을 지면에 붙여 놓고, 1,190m 순환 고리 위를 달려요. 로딩 전·실패 때만 절차 상자(초록) 폴백.

## 차량 1인칭 실내 2종 — Grab3D "Modern Car Interior" · "Sports Car Cockpit" (CC0 1.0 · 2026-12-31)

차종별 1인칭 운전석(`src/scene/carInteriorCc0.ts` · `space.ts`)에 **Grab3D 의 경량(Light) 차 실내 GLB 2종**을 들였습니다. 사용자가 승인한 **CC0 1.0 Public Domain** 에셋이고, 원본(4K · 5.5MB)이 아니라 **Light(1K · 1.1MB)** 만 받아 그대로 넣었습니다(압축·수정 없음).

- 출처 ①: **Grab3D — Modern Car Interior** (https://grab3d.com/models/vehicles/modern-car-interior/) · 파일 https://grab3d.com/dl/modern-car-interior/modern-car-interior-light.glb (**1,198,488 B** · 2026-10-19 · **20,470 삼각형**(원본 38,096) · 1K 텍스처 4장(원본 4K) · 1.80 × 3.16 × 1.39 m · "Cozy Car Interior Kit"). 왼운전 드라이버(앞 = +z · 운전자 = +x), 코냑 가죽 시트 · 터치스크린 · 디지털 계기 · 민트 앰비언트, 핸들이 분리 노드.
- 출처 ②: **Grab3D — Sports Car Cockpit** (https://grab3d.com/models/vehicles/sports-car-cockpit/) · 파일 https://grab3d.com/dl/sports-car-cockpit/sports-car-cockpit-light.glb (**1,172,240 B** · 2026-10-19 · **19,277 삼각형**(원본 36,170) · 1K 텍스처 4장(원본 4K) · 1.76 × 2.22 × 1.25 m · "Cozy Car Interior Kit"). 코랄 버킷 시트 · 4점 하네스 · 롤바 · 플랫 바텀 핸들 · 기어 스틱.
- 라이선스: **CC0 1.0 Universal (Public Domain Dedication)** (https://creativecommons.org/publicdomain/zero/1.0/). 배포본의 `LICENSE.txt` 원문: "CC0 1.0 Universal (CC0 1.0) Public Domain Dedication · To the extent possible under law, Grab3D has waived all copyright and related or neighboring rights to the 3D models, textures and images in this package. This work is published from: Germany." 출처 표기 의무 없음(앱 출처 칸에는 함께 적어 둡니다). 원본 안내의 제작 표기: procedural(Blender 스크립트 · AI-assisted code, 생성형 AI 모델이 형상·그림을 만든 것은 아님). 제작·배포 **Grab3D** (https://grab3d.com · Made in Germany).
- 파일: `public/models/car-interior/modern-car-interior-light.glb` · `public/models/car-interior/sports-car-cockpit-light.glb` — 합 **2,370,728 B (2.26 MiB)**, 같은 폴더 `LICENSE.txt` 에 원문을 적었습니다. `public/` 전체는 약 41.2 MB 로 CrazyGames 50 MiB 한도 안입니다.
  - GLB 구성: 본체(`*_body`, PBR baseColor·metallicRoughness 1K JPEG), 발광 대시·화면·앰비언트 노드, **`*_steering_wheel`**(허브가 노드 원점 — 조향에 따라 회전), **`*_windshield_glass`**(반투명 앞유리, alpha 0.25).
  - 앱 안: `carInteriorCc0.ts` 가 눈 자리(앞 = -z)에 맞춰 GLB 를 180° 돌려 앉히고(왼운전), 핸들 노드를 조향각(steer ±1 → ±2.0 rad)만큼 핸들 림 법선축으로 돌립니다. 일반·패밀리 차량(`sedan` · `truck_suv` → Modern Car Interior)과 스포츠·로드스터(`sports` → Sports Car Cockpit)에 적용하고, 버스 · 탱크 · 바이크는 기존 절차 운전석(`vehicleCockpit.ts`)을 그대로 써요. 1인칭으로 처음 탈 때 **한 번만** 불러 캐시하고, 받지 못하면 절차 운전석으로 돌아가요. 새 PointLight 는 없습니다.

## 🧱 Kenney Blocky Characters 2.0 — 교통 보행자 스킨 11종 (CC0 1.0 · 2027-01-01)

별빛마을 1환 · 마을 외곽 2환 · 별빛시티 광장을 걷는 **교통 보행자 18명**(`src/scene/surfaceTraffic.ts`)의 외형·의상 팔레트를 넓히려고, 별빛 수비대 기지가 이미 쓰는 **Kenney Blocky Characters 2.0**(CC0 1.0 Public Domain)의 스킨 그림을 들였습니다. **새 GLB 는 0B** — 수비대 리그 `public/models/guard-shoot/character.glb`(113,016B · 72삼각형 · 노드 6조각 `leg-left`·`leg-right`·`torso`·`arm-left`·`arm-right`·`head`) 1개를 그대로 나눠 쓰고, 새로 더한 것은 스킨 그림 11장(합계 **53,496 B** · 52.2KB)과 라이선스 원문 706B 뿐입니다.

- 출처: **Kenney — Blocky Characters 2.0** (https://kenney.nl/assets/blocky-characters · 제작·배포 Kenney, www.kenney.nl · 2025-06-10 빌드 · 2027-01-01 받음 · OpenGameArt 미러 `kenney_blocky-characters_2.0.zip` 2,148,510B). 라이선스는 **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): 개인·교육·상업 용도 무료, 출처 표기는 의무가 아니지만 여기에 적습니다. 배포본 `License.txt` 요지: "Blocky Characters (2.0) / Created/distributed by Kenney (www.kenney.nl) / Creation date: 10-06-2025 / License: (Creative Commons Zero, CC0)". 전문은 `public/models/blocky-characters/LICENSE.txt` 에 그대로 두었습니다.
- 파일(`public/models/blocky-characters/skins/`): Kenney 배포본 `Models/GLB format/Textures/texture-<글자>.png`(1024×1024 팔레트 PNG 18장) 가운데 **사람 11종**만 골라 512×512 로 반씩 줄여 **무손실 WebP**(RGB · 원본과 픽셀 같음)로 담았습니다 — 수비대 `skins/u-army.webp`·`rok.webp` 와 같은 512 · NearestFilter · flipY=false 규칙이에요. 나머지 7종(로봇 g·h · 좀비 l · 광대 n · 오크 o · 닌자 r · 노란 작업복 d)은 1차 땐 길거리 보행자로 어색해서 뺐고, **2차 확장(2027-01-01)** 에서 팔레트에 등록했습니다(아래).
- 코드: `src/scene/blockyNpcSkins.ts`(공용 `./gltf` GLTFLoader + `createLoadQueue()` 로 수비대 Blocky 리그 1벌만 불러 `Object3D.clone(true)` 로 18명을 복제 · 스킨 재질 11개를 나눠 씀 · 마지막 사용자가 사라질 때만 지오메트리·재질·그림 반납 · 걷기 ±60°·idle ±15°/±5° 는 GLB 안 Kenney `walk`·`idle` 클립의 실제 회전값을 노드 회전으로 재현 · AnimationMixer 0개). `surfaceTraffic.ts` 가 GLB 도착 전·실패 시 복셀 보행자를 그대로 두고, 도착하면 `rig.root`(토네이도·LOD 가 잡는 루트 그대로) 안에 Blocky 리그를 붙입니다. 점검 `tools/blocky-npc-skins-check.ts`.

- **일반 NPC 확장(2027-01-01 · 추가 에셋 0B)**: 같은 수비대 GLB(`character.glb`)와 스킨 11종을 그대로 다시 써서 **대중교통 일반 시민**도 Blocky 스킨으로 통일했습니다 — 새 GLB 0개 · 새 그림 0장(추가 용량 **0B**).
  - 승강장 친구(`src/scene/transitFriends.ts`): 트램 5명(순환선 3 · 기차 전시장선 셔틀 2) + 항구 기차 3명 — 옷차림 8벌(`FRIEND_LOOKS` 0~7)을 스킨 `k · p · c · m · e · a · f · i` 로, 키는 원래 복셀 키 1.17m 그대로. 창문에 내민 얼굴(`buildWindowPeeker`)은 같은 스킨의 Blocky 머리(`buildBlockyHead` · 한 변 0.30m)로 바뀝니다. `surfaceTram.ts` · `surfaceOcean.ts` 가 원본을 1번씩 요청하고 dispose 에서 release 해요.
  - 노선 버스 사람 친구(`src/scene/busPassengers.ts` · `dressBusFriendBlocky`): 2환 셔틀(사람 6) · 3환 광역 3000(사람 10) — `buildRig` `i % 8` 0~5 를 스킨 `m · b · i · c · f · e` 로(소 6 · 강아지 7 은 그대로 복셀). 키·머리높이(`headY`)·걷기(`animate`)를 그 사람 키에 맞춰요. `surfaceShuttle.ts` · `expressBus3000.ts` 의 dispose 가 `disposeBlocky()` 를 부릅니다.
  - **보존(비접촉)**: 한복·유카타·농부·기수 타운 주민 23명(`livingTownResidents.ts`) · 이름 있는 마을 친구 · 행성 친구 · 출동 임무·택시 역할 사람(`missionPeople.ts` `buildHuman`) · 오픈 인테리어 직원 · 하늘 심부름의 복셀 친구(`skyErrandFx.ts` — `weldStatic` 으로 합쳐 씀).

| 글자 | 파일 | 바이트 | 모습 | 맡은 보행자 |
|---|---|---:|---|---|
| a | `a.webp` | 6,196 | 앞치마 두른 노장(작업복) | ped-outer-d |
| b | `b.webp` | 4,542 | 빨간 셔츠에 청바지 | ped-outer-c · ped-city-c |
| c | `c.webp` | 3,650 | 게임패드 무늬 초록 티셔츠 젊은이 | ped-runner · ped-outer-e |
| e | `e.webp` | 4,110 | 보라 상의 갈색머리 여성 | ped-shopper · ped-city-b |
| f | `f.webp` | 4,758 | 청록 상의 흰 소매 여성 | ped-student |
| i | `i.webp` | 4,176 | 흰머리 · 안경 · 하늘색 셔츠 노인 | ped-elder · ped-city-e |
| j | `j.webp` | 5,130 | 남색 제복에 배지 · 콧수염 | ped-city-a |
| k | `k.webp` | 5,184 | 빨간 재킷에 수염 | ped-tourist · ped-city-d |
| m | `m.webp` | 5,884 | 초록 셔츠에 크로스백 | ped-outer-a · ped-city-f |
| p | `p.webp` | 5,286 | 파란 재킷에 흰 셔츠 · 수염 | ped-outer-b |
| q | `q.webp` | 4,580 | 검정 정장에 빨간 넥타이 | ped-commuter · ped-outer-f |

## 🚂 기차 기관실 1인칭 운전실 — Carve 「Morrowline Subway Train Cab」 (2027-01-01 · CC0 1.0)

- **Morrowline Subway Train Cab** — **Carve** (https://www.getcarve.app/assets/morrowline-subway-train-cab), **CC0 1.0 Public Domain** (https://creativecommons.org/publicdomain/zero/1.0/, 상업 이용 무료·출처 표기 의무 없음).
  - `public/models/train-cab/train-cab.glb` — **866,788B**(846.5 KiB) · SHA-256 `f14e90146cc8a818b759977cd63cc8e1285bc75424e28efac45f3ddfd0311ff0` · 원본 바이트 그대로(가공 0).
  - 2.88 × 3.423 × 12.75m(앞 = +X) · 32노드 · 14,296 삼각형 · 텍스처 0장(색은 전부 정점 색 `COLOR_0`) · 내장 애니 2클립(문 여닫이 — 쓰지 않아요).
  - 2027-01-01 외관 리스킨(2차): 같은 GLB 하나를 **지상 전동차 세 노선의 외관 차체**로도 다시 칠해요(`src/scene/trainCarveSkin.ts`) — 별빛 순환 트램(청록 `#2f7f8a` · 웜 크림 `#f4f1e6` · 별빛 골드 `#ffd75a` · 행선판 `별빛 순환`), 별빛 외곽 2호선(네이비 `#253c6e` · 실버 화이트 `#e8edf5` · 코랄 오렌지 `#e86a38` · `외곽 순환`), 별빛 그랜드 벨트(포레스트 그린 `#2d7a53` · 아이보리 `#f2efe7` · 시그널 옐로 `#f5b82e` · `별빛 급행`). 원본 정점 색(청록·크림·주황 띠)을 치환하고 앞 행선판 `MORROW` 는 글자 메시를 빼고 256×64 CanvasTexture 판으로 덮어요. 새 GLB 0B.
  - 쓰는 곳: `src/scene/trainCabCockpit.ts` — 기차 1인칭 기관실(운전석·앞유리·대시보드 틀 · 눈 자리 로컬 (4.98, 2.42, 0) · 배율 0.9). 1인칭 기관실에 들어갈 때만 지연 로드하고, 뒤쪽 문 12짝(유리 포함 24메시)과 대차(Bogies)는 숨겨 그리기 25→7로 줄여요. 그 위에 절차 메시와 CanvasTexture 2장(속도계 256² · 모니터 320×160)으로 만든 계기판(아날로그 속도계 바늘 · 상태 모니터 · 마스콘 T자 레버 · 표시등 3개 · 앞유리 와이퍼 2개)을 얹습니다.

- **미사용 7종 추가 + 행성 NPC 광택 + 좀비(2027-01-01 · 2차)**: 나머지 7장을 같은 Kenney 배포본(CC0 1.0)에서 같은 규칙(512×512 NEAREST 무손실 WebP)으로 더해 스킨 팔레트를 **18종**으로 채웠습니다 — 7장 합계 **34,092 B**(33.3KB), 18장 전체 **87,588 B**(85.5KB · 0.3MB 예산의 28.5%). 새 GLB 0B.
  - **별빛마을 좀비 몹**(`src/scene/surfaceJumpMobs.ts` `dressZombieBlocky`): 테마가 맞는 **좀비 스킨 `l`**(`l.webp` 6,842B)만 실제로 입혔습니다 — 복셀 좀비(1.86m)로 먼저 서고 스킨 원본이 도착하면 같은 `rig.root` 안의 몸만 `blocky-ped:l` 로 바꿔요. 팔을 앞으로 뻗은 좀비 걸음·몸 흔들림은 `buildBlockyPed` 걷기 위에 매 프레임 덧입힙니다(키·반지름·그림자·말풍선 그대로).
  - 나머지 6종(로봇 g·h · 광대 n · 오크 o · 닌자 r · 노란 작업복 d)은 팔레트 등록만 했습니다 — 별자국에 남은 비보존 일반 NPC 중 이 옷차림에 맞는 사람형 NPC 가 없고(행성 NPC·폴크·마을 친구는 전부 고유 오리지널 캐릭터), 고유 캐릭터를 갈아입히면 테마가 깨져요. 로봇·이벤트 NPC용으로 남겨 둡니다.
  - **행성 NPC 피규어 광택 누락 수정(0B)**: `surfacePlanetNpcs.ts`(`buildPlanetNpcs`) · `surfaceLandPals.ts`(`buildLandPals`) · `planetSettlersScene.ts`(행성 NPC 정착민) · `spawnRigs.ts`(행성 친구 소환수)이 평문 `createVoxelKit()` 을 쓰고 있어 주인공·주민과 달리 캐릭터 피규어 광택(`characterVoxelKit`)이 빠져 있던 것을 바로잡았습니다. 새 텍스처·조명 0.
  - **보존(비접촉)**: 한복·유카타·농부·기수 타운 주민 23명 · 우주복 입은 우주 기지 사람 대원 6명(온실 대원·정비사·얼음 바다 대원·호수 연구원·연구원·정찰대원) · 이름 있는 마을 친구 7명 · 폴크 9종 · 행성 NPC 9종 · 땅 친구 2종 · 출동 임무·택시 역할 사람 · 오픈 인테리어 직원 · 하늘 심부름 헬기 친구 · 소·강아지 버스 친구.

| 글자 | 파일 | 바이트 | 모습 | 맡은 NPC |
|---|---|---:|---|---|
| d | `d.webp` | 3,434 | 노란 작업복 | 팔레트 등록만 |
| g | `g.webp` | 4,746 | 은회색 로봇(빨간 바이저) | 팔레트 등록만 |
| h | `h.webp` | 4,716 | 은회색 로봇(보라 바이저) | 팔레트 등록만 |
| l | `l.webp` | 6,842 | 초록 얼굴 좀비 · 젖긴 짙은 셔츠 | 별빛마을 좀비 몹(1.86m) |
| n | `n.webp` | 4,516 | 광대 분장(흰 얼굴 · 빨간 머리띠) | 팔레트 등록만 |
| o | `o.webp` | 6,204 | 초록 피부 오크 · 청록 셔츠 | 팔레트 등록만 |
| r | `r.webp` | 3,634 | 검은 복면 닌자 | 팔레트 등록만 |
