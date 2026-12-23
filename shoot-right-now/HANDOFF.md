# 지금 바로 쏴! — 공동작업 인수인계 (v174, 2026-12-23)


> 이 문서 하나로 다른 에이전트(Cursor · Claude Code · Codex 등)가 `main`에서 바로 이어받을 수 있게 쓴 문서다.
> 코드를 고쳤으면 **같은 커밋에서 이 문서도 같이 갱신**한다.

## v174 변경 요약 (2026-12-23, 1인칭 무기 견착 자세 — AR·샷건·RPG)

- **긴 총도 어깨에 견착한다**: 권총 자세(배 앞에서 양손을 한 그립에 모은 자세)를 그대로 쓰던 소총(glb·상자 폴백)·샷건·RPG에 무기별 견착 자세를 따로 만들었다. 권총은 종전 그대로다.
- `makePistol` 안 `POSE_DEF` / `POSES`: 총마다 개머리판(또는 RPG 배기구) `b0` 와 총구 `m0` 를 기준으로 aim 공간에서 강체 변환한다. 개머리판·배기구는 오른쪽 어깨(화면 오른쪽 아래 구석)로 빼고, 총구는 위 5~6°·왼쪽 7~8° 모아 조준점 쪽으로 향한다. `at` 한 값으로 위치를 조정한다(`smgGlb`, `smgBox`, `shotgun`, `rpg`).
- **무기별 손**: 오른손은 그립, 왼손은 핸드가드(AR)·펌프(샷건)·앞 손잡이(RPG)를 받친다. 손 상자는 총 그룹의 자식이라 반동·펌프와 함께 움직인다(샷건 왼손은 `pump` 그룹의 자식 → 펌프가 당겨질 때 손도 같이 간다). 손목·카모 전완 소매는 `arm_<pose>` 그룹으로 aim 공간에 두었다.
- `syncWeaponPose()`: 무기 교체 때 회전 피벗(`pistolPivot`, 어깨 부근)·`flash/flashHalo/flashStar/flashCone/flashGlow/flashLight`·전완 그룹 표시를 그 자세의 값으로 옮긴다. `glbRifleAdd` 가 늦게 도착해도 다시 동기화한다. 권총 자세일 때만 권총 손(`base`)을 보인다.
- `muzzlePoint()`·`spawnSmoke()`·`ejectShell()`·프레임의 총구 조준 해(`mzP`)가 무기별 `muzzle/flash/eject` 를 쓴다. 권총 값은 기존과 같다.
- **가로 화면**: 세로 렌즈가 짧고 리그가 커서 긴 총이 화면 아래·버튼 줄에 반쯤 가리던 것을 `poseLift`(가로에서 0.35·vk 만큼 위로, 세로는 0)로 올렸다.
- **박 병장 말풍선과 무전창 겹침**: 좁은 화면(≤620px)에서 `#railRadio` 의 top 을 `sat+106px` → `max(150px, sat+144px)` 로 내려 `#mgBark`(sat+74px, 높이 ~60px) 밑줄이 가리지 않게 했다.
- 점검: `window.__railPose`(현재 pose key·muzzle·flash·pivot·arms), `window.__railSyncPose`(무기 자세 재동기화).
- 스크립트 ?v=174, sw.js CACHE → srn-v174.

## v173 변경 요약 (2026-12-23)

- 1-1 여는 장면의 둘째 컷에서 달려오던 시민 한 명이 카메라를 뚫고 지나가던 것을 옆으로 비켜 지나가게 고쳤다(cine.js).
- 스크립트 ?v=173, sw.js CACHE → srn-v173.

## v172 변경 요약 (2026-12-23, 산업 지구 건물 — Kenney City Kit Industrial)

- **공장·창고·컨테이너·급수탑 교체**: `models/ext/ind_*.glb` 20개 + 공용 팔레트 `ind_colormap.webp`(Kenney City Kit (Industrial), CC0 1.0). 1-7 울산, 3-6 흥남, 3-3 개성의 상자형 공장 블록(`indLot`)과 컨테이너 야드(`lmContainers`)가 Kenney 모델로 바뀐다.
- 재질은 모든 모델이 `indMat` 하나(팔레트 시트, flipY=false·sRGB)를 쓰고, 로트·컨테이너는 `mergeStatic`으로 1 draw. 지구 색조는 `indTint(C)`가 예전 facade tint와 같은 방식으로 맞춘다.
- 보이지 않는 충돌 상자(`indWall`)가 예전 상자와 같은 벽·탄막 차단을 유지한다. 로트 높이는 기존 `hh`, 정면 벽에 한글 기업 간판(`IND_SIGN` 표, 한빛섬유·새길전자·푸른식품·대동정밀·누리의류·다온화학)을 앉힌다. 예전 파란 띠·장식 상자는 없다.
- 급수탑 랜드마크 `lmWaterTower`를 세 산업 지구에 추가(울산 [12,62,13], 흥남 [-12,62,13], 개성 [-12,62,13]).
- 모델은 로트 좌표 시드의 별도 rng로 고른다(스테이지 난수 순서 그대로). 파일을 못 읽으면 기존 상자 블록·색 상자·원통 탱크로 폴백한다.
- 점검: `window.__indState`(placed/built/keys/failed/err), `window.__indErr`.
- 스크립트 ?v=172, sw.js CACHE → srn-v172.

## v171 변경 요약 (2026-12-23, 엔딩 뒤 에필로그 작전 "다시, 봄")

- **작전 24 · 에필로그**: 3-9 백두산을 끝내면 메뉴의 🌸 에필로그와 결과 카드의 버튼으로 열린다. 1-1과 같은 거리에 벚꽃이 피었고, 여섯 곳을 지나 숭례문 광장에서 '마지막 저격수'를 만난다. 여는 이야기와 엔딩("다녀왔습니다")이 따로 있다.
- **기록과 보상 없음**: rail.js의 `EPI`(STAGE.epi)가 켜지면 `MGProfile.record`를 부르지 않고, 보급품을 쓰지 않고, 광고도 띄우지 않는다. 23개 작전의 별·훈장·순위 계산에는 들어가지 않는다. 저장되는 것은 본 이야기 목록(`srn_story`)에 24가 더해지는 것뿐이다.
- **거리 꾸미기는 `springify`**: 1-1 거리(`dressStage1`)에서 부서진 차를 빼고 벚나무, 꽃밭, 꽃수레, 만국기, 현수막, 떨어진 꽃잎을 더한다. 하늘은 `MOODS.spring`, 날리는 꽃잎은 날씨 종류 `petal`.
- **새 물건**: 풍선 묶음의 줄을 쏘면 풍선이 떠오르고 색종이가 터지며 적이 하늘을 본다(`NEWEL[24]`).
- 서울 거리에서 건물 벽에 박혀 잎만 튀어나와 있던 나무 두 그루를 뺐다(1-1, 2-3, 기지 방어 공통).
- 스크립트 ?v=171, sw.js CACHE → srn-v171.

## v170 변경 요약 (2026-12-23, 움직이는 이야기 장면: 1-1 서울 함락)

- **배우가 연기하는 여는 장면**: 말풍선 대신 카메라가 움직이고 강 중위, 박 병장, 김 일병, 차 대좌, 시민, 전차가 실제로 걷고 싸운다. 1-1 하나만 있고(열 컷, 44초), 나머지 작전은 전처럼 말풍선이다.
- **대본은 cine.js**(`window.MGCine[작전번호].build(C)`), 진행은 rail.js의 `cineBuild / cineOpen / cineStep / cineStop`. 컷마다 길이 `t`, 자막 `say`, 카메라 `cam`(두 자리 또는 함수), 시작 `on`, 매 프레임 `step`, 때맞춘 일 `ev`, 암전 `fade`.
- 배우(`C.man`): 자세 hold / aim / kneel / wave / proud / free, `go(x, z, 빠르기)`, `head`, `arm`, `ride(전차)`, `fire()`. 말하는 사람은 고개를 움직인다.
- 세트와 배우는 로딩 화면 뒤(`settle`)에서 만들어 셰이더를 미리 준비하고, 끝나면 통째로 치운다. 작전의 적과 물건은 건드리지 않고 잠깐 숨긴다.
- 탭하면 다음 컷, 건너뛰기는 언제든 끝. 세로 화면은 렌즈를 넓혀 인물이 잘리지 않는다. '자막 크게'도 따른다.
- 인물 모델이 준비되지 않았거나 싸우는 중에 '스토리 다시 보기'를 누르면 말풍선으로 나온다. 저장 기록은 전과 같은 `srn_story`만 쓴다.
- 점검: `window.__cine`, `window.__cineErr`, `window.__noCine=1`이면 말풍선.
- 스크립트 ?v=170, sw.js CACHE → srn-v170.

## v169 변경 요약 (2026-12-23, 상자 모양 모델 여섯 개)

- **전차**(`makeTankModel`, `tankParts`): 내려받던 `tank_quaternius_cc0.glb` 대신 코드로 그린다(912KB를 덜 받고, 첫 프레임부터 보인다). 바퀴와 궤도 링크는 `trackGear`가 그리고, 차체가 움직인 만큼 스스로 돈다. 파일은 다른 전시(papalog-3d-museum)가 쓰므로 지우지 않았다.
- **적 보트, 드론, 전투기**: `onceModel(key, build)`로 한 번만 만들고 복사한다. 싸우는 중에 나와도 새로 용접하지 않는다. 드론은 `makeDroneModel("kami")`가 자폭형(앞에 탄두), 나머지는 폭탄을 매단 정찰형.
- **소형 트럭, 부서진 차**: 총알과 길을 막는 부분(`userData.wall`)은 따로 둔다. 트럭은 운전석과 양옆 난간, 부서진 차는 차체, 지붕 틀, 열린 문, 빠진 바퀴. 부서진 차는 유리가 없어 창으로 총알이 지나간다.
- 새 도구: `loftGeo`(단면 여러 개를 이어 만드는 면), `paintedGeo`(색을 꼭짓점에 넣은 한 덩어리), `vkit().loft`.
- 약점 위치와 맞는 정도는 전과 같다(보스 전차 배기구 15곳 모두 맞음). 포구는 0.2 낮고 0.25 짧아졌다.
- 점검 훅 `window.__mkVehicle(kind)`에 tank, boat, drone, kami, jet, porter, wreck 추가.
- 스크립트 ?v=169, sw.js CACHE → srn-v169.

## v168 변경 요약 (2026-12-23, 작전마다 새 요소 하나)

- **작전마다 쏠 수 있는 것 하나씩**(`NEWEL`, rail.js, `addSmashProps` 바로 위): 23개 작전에 그곳에만 있는 물건을 하나씩 뒀다. 쏘면 근처 적이 엎드리거나, 한눈을 팔거나, 비틀거리거나, 쓰러진다. 안 쏘면 전과 똑같다.
- 1막: 서울 민방위 사이렌 / 대전 안내 로봇 / 대구 사과 수레 / 광주 끊어진 전선 / 경주 종 / 강릉 그물 / 울산 쇳물 통 / 부산 불꽃놀이 상자. 2막: 인천 매달린 컨테이너 / 한강 연막 상자 / 서울 수복 태극기 / 의정부 통나무 / 수원 신기전 수레 / 철원 벌통. 3막: DMZ 확성기 / 판문점 스프링클러 / 개성 증기 밸브 / 남포 수문 / 평양 지붕 눈 / 흥남 비료 화차 / 원산 기뢰 / 신의주 탐조등 / 백두산 낙석.
- **점수, 보상, 저장은 없다.** 기지 방어, 사격장, 저격, 보스 재도전에는 나오지 않는다.
- 자리는 `addNewEl`이 고른다: 가운데 정차 지점부터, 적·엄폐물·드럼통이 가리는 정도를 점수로 매겨 가장 잘 보이는 곳. 세로 화면처럼 좁아서 자리가 없으면 모든 정차 지점을 더 촘촘히 다시 본다.
- 그 자리에서 싸울 때만 반짝이고, 짧은 말풍선(`#railNe`)이 한 번 5.5초 뜬다. 첫 훈련 중에는 뜨지 않는다.
- 효과를 걸 때는 `neMind(적들, 초, "duck"|"look"|"shake")`, 피해는 `neHurt`. 새 소리는 gun-sfx.js의 `bell, wail, screech, buzz, whoosh`.
- 점검 훅: `window.__newel`(자리와 발사 여부), `window.__neState()`, `window.__neErr`.
- 100선: '스테이지마다 새 요소'.
- 스크립트 ?v=168, sw.js CACHE → srn-v168.

## v167 변경 요약 (2026-12-23, 첫 1분을 싸우면서 배우기)

- **첫 훈련**(`TUT`, rail.js): 화면 위에 뜨던 안내 상자 8장을 없앴다. 첫 웨이브의 적이 한 명씩 나오고(`tutHold`), 짧은 말풍선이 그 적·버튼·민간인·보스 약점 바로 옆에 붙어 따라다닌다(`tutPlace`). 쏘기 → 머리 → 빨간 링(처음 한 번은 잠깐 느려짐) → 재장전·숨기 → 수류탄 → 손 든 사람 → 보스 약점.
- 차례는 `tutPick`이 정한다: 화면 가운데에 가깝고 앞이 가리지 않은(`tutPlain`) 적부터, 트럭이나 뛰어오는 적은 나중.
- 세 번째 단계까지 웨이브 시간은 멈춘다(최대 45초). 피해 감소는 숨기를 배울 때까지. 그 뒤는 전과 같다.
- `srn_tut` 저장은 손 든 사람 단계에서 한다(보스 전에 나가도 처음부터 다시 배우지 않는다). 보스를 먼저 만나면 보스 안내만 남긴다.
- 배우는 동안에는 '꾹 누르면 엄폐' 칩과 '화면이 끊겨요' 제안(shoot-perf.js)이 겹쳐 뜨지 않는다.
- 100선: '첫 1분 튜토리얼'.
- 스크립트 ?v=167, sw.js CACHE → srn-v167.

## v166 변경 요약 (2026-12-23, 차량)

- **차량 공방 `vkit(host)`** (rail.js, `makeAPCModel` 바로 위): `slab`(옆모습을 [앞, 위] 점으로 그려 폭만큼 밀어낸 몸통), `rod`(두 점 사이 둥근 부품), `box`, `wheel`(트레드·림·볼트가 한 드로우), `done()`(재질마다 하나로 용접). **앞은 +z.** 길가에 여러 대 서는 차는 `K.lo = 1`로 가벼운 바퀴를 쓴다.
- 새로 만든 것: 장갑차(8륜), 해안포(원형 진지와 포탑), 자주포(궤도), 방사포 트럭, 군용 트럭, 지프, 아군 지프. 1탄 트럭은 바퀴와 포장만 바꿨다.
- 총구, 포탑 회전축, 약점 위치, 차체 크기는 그대로. 군용 트럭에서 총알과 길을 막는 다섯 덩어리(`userData.wall`)는 용접하지 않고 따로 둔다(적재함 바닥 1.28).
- 적 장갑차의 별은 빨간색(`foeStar`), 아군 지프의 별은 흰색. 거리의 지프는 등과 좌석이 옆을 보던 것을 바로잡았다.
- 점검 훅 `window.__mkVehicle(kind)`: apc, army, jeep, ally, truck, coastal, spg, mlrs.
- 100선: '차량 디테일'.
- 스크립트 ?v=166, sw.js CACHE → srn-v166.

## v165 변경 요약 (2026-12-23, 샷건과 로켓포)

- **1인칭 샷건·RPG 새 모델**(`makePistol` 안): 상자를 쌓던 모양을 버리고 깎은 몸통(`slab`), 둥근 부품(`rod`), 회전체로 다시 만들었다. 샷건은 옆에 탄 다섯 발, 통풍 갈비, 홈 파인 펌프, 호두나무 개머리판. RPG는 속이 들여다보이는 나팔 분사구, 나무 방열판, 조준경, 탄두.
- 재질마다 `weld()`로 합쳐 드로우콜은 전보다 늘지 않는다. 펌프는 따로 움직여야 해서 `pump` 그룹(z = -0.62)으로 남긴다.
- 총구 위치와 불꽃 자리는 그대로(`dz`). 권총과 소총은 이미 정밀 모델이라 손대지 않음.
- 100선: '무기 1인칭 디테일'.
- 스크립트 ?v=165, sw.js CACHE → srn-v165.

## v164 변경 요약 (2026-12-23, 군복 질감)

- **군복 스킨 다시 그림** `tools/paint-uniforms.py`: 기존 스킨 위에 주머니·솔기·주름·능직 결·혁대·군화 끈·무릎 보호대, 아군 팔에는 태극기 패치를 얹는다. 위장 무늬와 색은 그대로. **v163까지의 스킨을 입력으로 넣을 것**(자기 출력에 다시 돌리면 두 번 그려진다). 스킨 주소는 `?v=164`.
- **장비** `kenneyPerson`: 아군은 덮개 달린 탄입대, 어깨끈, 배낭, 무전기, 철모 위장포. 적은 가죽 탄띠, 수통, 배낭과 모포. 단색 상자라 `mergeRig`·`skinSoldier`에 그대로 합쳐져 드로우콜은 늘지 않는다(1탄 658→665, 8탄 448→445).
- **테두리 빛** `rimMat`: 상자 얼굴은 면이 통째로 물들어서 가까운 아군·민간인이 청록 덩어리로 보였다. 11m 안쪽에서만 약해지고(3m에서 1/3), 그보다 멀면 예전과 같다.
- 점검 훅 `window.__mkSoldier(role, opt)`.
- 100선: '군복 질감'.
- 스크립트 ?v=164, sw.js CACHE → srn-v164.

## v163 변경 요약 (2026-12-23, 군번줄 모양)

- 군번줄 말뚝의 가로대가 교수대처럼 보여 없앴다. 곧은 말뚝에 노란 리본을 묶고 그 아래에 군번줄을 건다. **이 말뚝에 가로대나 십자 모양을 다시 붙이지 말 것.**
- 판을 종이가 아니라 쇠판처럼 보이게(모서리 깎고 고무 테, 구멍, 각인 두 줄).
- 스크립트 ?v=163, sw.js CACHE → srn-v163.

## v162 변경 요약 (2026-12-23, 수집품 군번줄)

- **군번줄** `addDogTags()`(rail.js): 작전마다 한 병사의 군번줄 두 장이 서로 다른 정지 지점의 말뚝에 걸려 있다. 2초마다 반짝이고, 쏘면 찾은 것으로 남는다(작전에 실패해도 유지, 이미 찾은 것은 다시 안 나옴). 기지 방어·사격장·저격·보스 재도전에는 없다.
- 자리: 정지 지점에서 보이는 곳만 고른다. `wallBoxes`로 거른 뒤 풍경에 광선을 쏘아(작전당 최대 25번) 가려지지 않은 자리를 쓴다.
- **이름과 남긴 말** `TAGS`(profile.js): 병사 23명, 모두 지어낸 이름. 두 장을 모으면 남긴 말이 열린다. 메뉴 '군번줄'(`openTags`), 결과 카드의 n/2, 훈장 두 개(tag1, tagAll).
- **저장 필드 추가** `D.tags[작전]` = 1(첫 장) | 2(둘째 장). 기존 필드는 그대로. 보급 포인트는 주지 않는다.
- 점검 훅 `RAIL.tagInfo()`.
- '대피로' 표지판(`evacSigns`)을 뒤에서 보면 글자가 거꾸로 비치던 것을 고침: 앞면에만 글자, 뒤는 금속판.
- 100선: '수집품(군번줄) 배치'.
- 스크립트 ?v=162, sw.js CACHE → srn-v162.

## v161 변경 요약 (2026-12-23, 타임어택 순위)

- **클리어 타임**: 전투·이동·보스 구간에 실제로 쓴 시간(`taT`, rail.js). 일시정지·이야기·이어하기 창·마지막 슬로모션은 빼고 센다. 결과 카드에 시간과 이 기기에서의 순위가 나온다.
- **타임어택 메뉴** `openTimes()`(profile.js): 난이도별로 작전마다 가장 빠른 다섯 판. 누르면 다섯 개가 펼쳐진다.
- **저장 필드 추가** `D.ta[작전][난이도] = [[초, 점수, yymmdd], …]`(최대 5개). 기존 필드는 그대로. 연습·이어하기·광고 부활·오늘의 작전은 넣지 않는다(`taAdd`).
- 메뉴에 '기록 백업' 단추도 꺼내 놓음.
- 100선: '타임어택 순위(기기 내)'.
- 스크립트 ?v=161, sw.js CACHE → srn-v161.

## v160 변경 요약 (2026-12-23, 기록 백업)

- **기록 백업 · 옮기기** `openBackup()`(profile.js): 설정과 훈장실에서 연다. 저장 데이터(`srn_profile`)와 본 이야기 목록을 `SRN1-`로 시작하는 글자 한 줄로 바꿔 복사·보내기 하고, 다른 기기에서 붙여 넣으면 안에 든 기록을 먼저 보여 준 뒤 바꾼다.
- 형식: JSON → LZW → base64url + 체크섬 5글자(`bkPack/bkUnpack/bkSum`). 한 글자라도 깨지거나 잘린 코드는 거절한다. `bkClean`이 숫자와 짧은 영문 값만 통과시킨다(메뉴에 그대로 찍히는 값이 있어서). **저장 데이터에 한글이나 특수문자 문자열을 새로 넣으면 백업에서 빠지니 숫자나 영문 id로 저장할 것.**
- **새 저장 키 `srn_profile_prev`**: 바꾸기 전 기록. 한 번 되돌릴 수 있고, 연달아 바꿔도 경험치가 더 많은 쪽을 남긴다. 기존 저장 형식은 바꾸지 않았다.
- 데이터 초기화 안내에 백업을 먼저 하라는 말을 넣음.
- 100선: '저장 데이터 백업 코드'.
- 스크립트 ?v=160, sw.js CACHE → srn-v160.

## v159 변경 요약 (2026-12-23, 저격 작전)

- **저격 작전** `MG.playSniper()` → `play("sn")`: 언덕 위에서 마을을 내려다보며 감시병 4명 → 붉은 견장 지휘관(민간인 섞임) → 적 저격수 3명(빛을 보고 먼저 쏘기, 세 번 맞으면 실패) → 탄약 트럭을 이어서 한다. 170초, 다섯 발 탄창, 한 발마다 1초 장전.
- **조작** `snipeDown/snipeMove/snipeUp`: 맨눈에서 누르면 그 자리로 조준경, 조준경에서 밀면 조준, 짧은 탭이나 발사 버튼이 발사. PC는 클릭 발사, 오른쪽 클릭으로 조준경 내리기. 가만히 있으면 흔들림이 잦아든다(`SN.still`).
- **적은 posts가 아니다**: `SN.men`이 직접 걷고 서고 조준한다(`snMan/snWalk/snPose`). 탄은 초속 620m로 날아가며 지나간 구간만 판정한다(`snFly`, 건물은 `SN.boxes`).
- 카메라는 `snipeCam()`이 `frame()`의 시야각 계산 바로 뒤에서 덮어쓴다. 이 모드에서는 총 모델을 숨기고 near를 0.6으로 둬 먼 건물의 깜박임을 막는다.
- 오래 못 찾으면 맨눈 화면에 노란 화살표가 뜬다(`snMark`). 저격수는 화살표 없이 빛만 보인다.
- 사격장과 결과 카드를 함께 쓴다(`sideCard`). **저장 데이터에 아무것도 쓰지 않는다.** 점검용: `RAIL.sniper()`, `RAIL.snipeAim/snipeZoom/sniperJob`.
- 100선: '저격 스테이지'.
- 스크립트 ?v=159, sw.js CACHE → srn-v159.

## v158 변경 요약 (2026-12-23, 빈 총 불빛)

- **총알이 없을 때 방아쇠를 당기면 총구 불빛이 나오던 오류**: 불빛이 연사 간격용 시각 `lastShot`에서 시작했는데, 빈 방아쇠도 이 값을 바꿨다. 실제로 탄이 나갈 때만 바뀌는 `flashAt`을 따로 두고 불빛 여섯 가지(불꽃·조명·번짐·후광·별·원뿔)를 모두 여기에 맞췄다. RPG 발사는 지금까지처럼 불빛이 난다.
- 스크립트 ?v=158, sw.js CACHE → srn-v158.

## v157 변경 요약 (2026-12-23, 사격장)

- **사격장** `MG.playRange(gun)` → `play("rg")`: 메뉴의 버튼 줄(`.mTri.mSide`, `openRange()`)에서 총(권총·소총·샷건)을 고르면 60초 동안 표적이 올라온다. 20초마다 멀고 빨라지고, 파란 민간인 표적을 쏘면 −300점. 점수는 과녁 원·머리·거리·반응·연속으로 매긴다.
- **SIDE 모드** (`rail.js` `SIDE_IDS`, `SIDE`): 작전 번호가 아닌 곳을 `setStage()`가 직접 만든다. 연습 규칙이고 도전·출격 준비물·수류탄·무기 교체·보급품·낙하산·광고가 없다. **저장 데이터에 아무것도 쓰지 않는다**(최고 점수는 `rgBest`, 페이지를 닫으면 사라짐). 다음 모드도 여기에 덧붙이면 된다.
- 표적은 `addBreakable(…, { onHit })`: `breakIt()`이 `onHit`이 있으면 그 함수만 부른다. 사격장의 조준 보조는 터치 26px, 마우스 9px뿐이고 가운데 점수는 주지 않는다. 세로 화면에서는 레인 폭을 화면에 맞춰 좁힌다.
- 결과는 `rangeEnd()`가 `#railResult` 카드 모양으로 직접 그린다(다시 하기 · 총 바꾸기 · 타이틀). `RAIL.rangeTargets()`는 점검용.
- 100선: '사격장 미니게임'.
- 스크립트 ?v=157, sw.js CACHE → srn-v157.

## v156 변경 요약 (2026-12-23, 숨은 목표 · 부서지는 소품 · 불꽃)

- **작전마다 숨은 목표 하나** `HGOAL/hiddenGoal()`: 전투 중에는 알려 주지 않고 성공한 결과 화면에서 무엇이었는지와 이번 판이 얼마나 갔는지를 보여 준다. **보상도 저장도 없다**(저장 데이터를 건드리지 않음).
- **부서지는 소품** `addSmashProps()`: 도시는 자판기(두 발, 유리와 캔)·화분·소화전(물기둥), 경주·수원은 장독, 그 밖은 나무 상자. 웨이브마다 최대 두 개를 벽·드럼통·보급품·카메라 길을 피해 놓는다. 소품 하나가 메시 하나(정점 색, 재질 하나 공유). 부수는 처리는 `breakIt`의 `kd === "smash"`.
- **도시 밖의 드럼통**은 주황색 공사용 드럼 대신 빨간 연료 드럼(`makeBarrel`, `coverKit()`이 있는 작전).
- **거리의 불** `addFire/paintFlames`: 노란 삼각뿔 네 개 → 위로 오르며 노랑에서 빨강으로 식는 블록 불꽃(인스턴스 1개, 드로우 4 → 1).
- 메뉴 아이콘(소리·그래픽·진동·설정)과 공유·저장 아이콘의 선 굵기를 2로 통일.
- 100선: '스테이지별 숨은 목표', '파괴 소품 종류 추가', 'UI 아이콘 선 굵기 통일'.
- 스크립트 ?v=156, sw.js CACHE → srn-v156.

## v155 변경 요약 (2026-12-23, 지역별 엄폐물 · 총의 역할 · 정예 · 군복 미리 보기)

- **엄폐물이 지역마다 다르다** `makeWall()/COVER_KIT`: 도시는 지금까지의 도로 방호벽, DMZ·철원·강릉·원산은 모래주머니, 의정부·백두산은 통나무, 경주·수원은 화강암 돌담, 인천·개성·흥남·울산은 강철판, 평양·남포·신의주는 붉은 띠 콘크리트(평양은 눈). 높이는 방호벽과 같고(`userData.topY` 실측) 조각은 `kitGeo()`가 한 형상으로 합쳐 메시 1~3개. 들판·산·돌담 지역의 부서지는 엄폐물은 경찰 바리케이드 대신 나무 울타리 `makePlankRail()`(`b.wood`). 새 텍스처는 없다.
- **총마다 역할**: 소총은 **제압**(`pinBy` — 가까이 스친 탄이 조준을 늦춘다, 한 번 고개를 들 때 최대 1.2초), 샷건은 **돌파**(`shoveBy` — 13 m 안에서 맞은 적 주변을 휘청이게 하고 방패를 두 배로 깎는다). RPG·권총은 그대로. 주울 때 한 줄로 알려 준다(`roleHint`, 새로 고침마다 총별 한 번, 저장 안 함).
- **정예 난이도 적 행동**: 엄폐에서 28% 빨리 다시 나오고, 옆의 동료가 쓰러지면 절반쯤이 바로 숙인다. 보통·훈련은 그대로.
- **군복·초상화 색**: 거리에서 아군을 알아보게 하는 청록 테두리 빛이 보급소 군복 미리 보기와 대화 초상화까지 물들이던 것을 끄고, 뒤쪽 역광과 약한 보조광을 넣었다(`shootIt`).
- v154 메뉴 버튼 세 개의 글자 굵기가 적용되지 않던 것 수정.
- 100선: '엄폐물 재질 다양화', '무기별 확실한 역할 차이', '하드 모드(적 AI 강화)', '캐릭터 스킨(군복) 미리 보기 조명'.
- 스크립트 ?v=155, sw.js CACHE → srn-v155.

## v154 변경 요약 (2026-12-23, 보스 재도전 · 전황 지도 · 사운드트랙)

- **타이틀 메뉴에 버튼 줄 하나**(`.mTri`, `profile.js`): 보스 재도전 `openBosses()` · 전황 지도 `openMap()` · 사운드트랙 `openOst()`.
- **보스 재도전**: 깬 작전의 보스만 고른다. `MG.playBoss(id)`가 `window.__bossRun`을 켜고 작전을 띄우면 `rail.js skipToBoss(ctx)`가 추격·웨이브를 건너뛰어 약 2초 만에 보스 앞에 선다. 연습 규칙이라 **보상·기록·일일 임무·저장 데이터에 아무것도 남기지 않는다**(결과 화면에 쓰러뜨린 시간만). `play/playStage/playSurvival`이 표시를 끈다.
- **전황 지도**: 한반도를 SVG 로 그리고 깬 작전에 따라 전선이 움직인다. 점을 누르면 작전 이름과 출격 버튼. 잠긴 작전은 출격할 수 없다.
- **사운드트랙**: `gun-sfx.js songs()/songBpm()`으로 작전 음악 11곡(보스 편곡 포함)을 골라 듣는다. 닫으면 타이틀 음악으로 돌아온다.
- 100선: '보스 재도전 메뉴', '지역별 전황 지도', '사운드트랙 듣기'.
- 스크립트 ?v=154, sw.js CACHE → srn-v154.

## v153 변경 요약 (2026-12-23, 기지 방어 10웨이브 이후 + 버그·번역 점검)

- **기지 방어 WAVE 10 부터 지상 적이 하나도 안 나오던 버그(v85부터)**: 아홉 칸짜리 웨이브 목록이 한 바퀴 돌면 `stageWave()`가 `w.staged`가 이미 있다고 바로 돌아가, 웨이브가 두 프레임 만에 "클리어"됐다(보스와 드론만 등장). `survRestage(w)`가 칸을 비워 돌려주고, 바퀴마다 조금씩 어려워진다: 돌격병 +1(최대 +3), 드론 편대 +1(최대 +2), 장갑차 체력 +5(최대 +20). 예전 최고 기록(`bestSurvival`)은 건드리지 않았다.
- **오래 하면 쌓이던 메모리**: 쓰러진 병사의 뼈대 텍스처(`skeleton.boneTexture`)와 지오메트리를 웨이브마다 `disposeGeo()`가 놓아준다. 한 바퀴마다 `sweepRes()`. 40웨이브까지 돌려 텍스처 146 → 148(전 244), 프레임당 로직 시간은 그대로.
- **전투 중 화면 표시 비용**: 적 머리 위 `!`·민간인 표시가 매 프레임 `left/top`을 써 브라우저가 배치를 다시 했다 → `tagXY()`(`translate`, 0.5px 이상 움직일 때만). `platform.js`의 `MutationObserver`가 그 변화마다(초당 60번) 계산된 스타일을 읽던 것을 0.2초에 한 번으로.
- **아이폰 소리**: 전화·시리 뒤 오디오가 `interrupted`로 남는 경우까지 화면을 누를 때 되살린다(`reviveAudio`). 코드로만 확인.
- **3D 화면이 꺼졌을 때**: 작전을 바로 멈추고, 돌아오지 않으면 '다시 시작' 버튼이 있는 안내를 띄운다(`lostPanel`).
- **영어 군사 용어**: 민간인에게 쓰던 friendlies → check your fire, paras → paratroopers, main tank → main battle tank, armour/defence → armor/defense(미국식 통일) 등 60여 곳. 철원 '물웅덩이 뒤에 엄폐' → '논둑 뒤에 몸을 낮춰라'.
- 동시에 살아 있는 적은 많아도 13~14명(작전 11개와 기지 방어 40웨이브에서 잰 값)이라 원거리 애니메이션 생략은 넣지 않았다.
- 스크립트 ?v=153, sw.js CACHE → srn-v153.

## v152 변경 요약 (2026-12-23, 폭발 연기·밤 창문 불빛·눈길 발자국·장갑차 보스 색)

- **연기가 바로 사라지던 버그**: `smokes` 풀이 속도(m/s)를 매 프레임 그대로 더해 초속 48 m 로 날아갔다(120 Hz 면 두 배). `stepSmokes(dt)`가 초 단위로 옮긴다. 프레임 단위로 맞춰 둔 바닥 먼지(`gdust`)·총구 연기(`muzzle`)만 x60 으로 예전 모습을 지킨다.
- **연기 모양** `fxPuffGeo()`(덩이 5개를 한 형상으로, 위가 밝은 정점 색) + `smokePuff()`. 색이 0x808000 보다 밝으면 먼지로 보고 얇고 낮게 깐다(차량 먼지가 적을 가리지 않게).
- **불덩이** `fireBall()/paintFireBall()`: 메시 14개 → 1개(블록 24개). 블록마다 식는 속도가 달라 흰색 → 노랑 → 주황 → 그을음으로 번지고 끝에는 줄어들며 사라진다. 최대 10개를 돌려 쓴다.
- **밤 창문** `windowLights(S, mood)`: `facA/B/C` 재질 셰이더가 창마다 난수로 불을 켠다(rain·night·dusk·war). 광원·텍스처·드로우 추가 없음. 낮 작전은 프로그램이 그대로다.
- **밤하늘**: 밤·비·눈 하늘에 노을색 구름 띠가 그려지던 것, 밤에도 하늘색이던 먼 산줄기(`makeRidgeBand`)를 안개 밝기에 맞춤.
- **눈길(3-5 평양, id 4)**: 도로에 바퀴 자국이 난 눈 덮개 한 장, 걸어 다니는 적·전우가 발자국을 남긴다(`stepFootprints`, 인스턴스 2개·각 150개를 돌려 씀).
- **장갑차·지프·방사포 보스**가 역광에서 새까맣던 것: `SOL.camoP` 색이 어두운 도장 그림에 한 번 더 곱해졌다. 도장은 그림이, 색은 따뜻함만 맡는다.
- **첫 폭발의 셰이더 컴파일**: `prewarmFx()`가 빈 장면에서 컴파일하고 바로 버려 쓸모가 없었다(작전마다 첫 폭발에 1~3개 새로 컴파일). 이제 `FX_KIT`을 실제 장면 땅 밑에 두고 `settle()`이 한 번 그린 뒤 숨긴다. 새 효과 재질을 만들면 여기에 한 개 넣을 것.
- **고층 빌딩(`towerSwap`)** 이 흑백으로 지글거리던 것: 순금속 재질 + 촘촘한 노멀맵 → 금속성 0.3, 거칠기 0.62, 노멀 0.3배.
- 100선: '폭발 연기 볼륨감', '눈 발자국', '건물 창문 야간 조명', '도시별 하늘·안개 색 정리'.
- 스크립트 ?v=152, sw.js CACHE → srn-v152.

## v151 변경 요약 (2026-12-23, 초기 로딩·시작 직후 버벅임)

- **원인(Node + headless-gl WebGL2 로 실제 코드를 돌려 측정)**: ① `post.js polishScene()`이 작전 시작 20번째 프레임에 비등방 필터 값을 바꾸며 `needsUpdate`를 켜 거리의 모든 텍스처를 GPU 에 다시 올림. ② 반복 횟수만 다른 텍스처 복제본이 같은 그림을 따로따로 올림(벽 그림 한 장이 44번). ③ `glbFetchSync()` 동기 XHR 이 모델 파일마다 화면을 세움. ④ 건물·높은 빌딩·바닥 사진이 시작 뒤에 도착해 작전 중에 해석·업로드. ⑤ 총을 드는 순간 광원 수가 바뀌어 거리 전체 셰이더를 다시 만듦(1-1 에서 42개).
- **로딩 화면** `loading.js`(`MGLoad`) + `engine.js loadStage()`: 파일 대기 → `RAIL.begin(ctx, id, {hold:true})` → `RAIL.settle(ctx)`(한 단계씩 끊어 도는 generator) → `RAIL.go(ctx)`(시계·이야기·음악 시작). `state.mode`는 그동안 `"load"`. 그림은 코드로 그린 SVG, 한국어·영어. 단계별 시간은 `window.__srnLoad`, `?load=0` 이면 예전처럼 바로 시작.
- **멈추지 않게**: 실패한 파일은 끝난 것으로 치고 대역 모델로 시작. 8초 동안 아무것도 안 오거나 20초가 지나면 있는 것으로 시작(`window.__srnLoadGaveUp`).
- **텍스처**: `MGPost.prep()`(첫 프레임 전에 마감 처리) · `retune()`(설정만 GPU 에 반영) · `shareTextures()/shareSweep()`(같은 그림은 GPU 텍스처 하나, `?texshare=0` 으로 끔). `applyAniso()`는 값이 바뀔 때만.
- **광원 수 고정**: 총을 내린 동안 `flashStand`(빛 0)가 총구 광원 자리를 대신 센다. 광원을 새로 넣을 때는 개수가 바뀌지 않게 할 것.
- **바닥 사진**: `phLoad()`가 한 세트의 그림이 다 온 뒤에 적용한다. 전에는 거칠기 그림이 늦게 오면 버려져, 받는 순서에 따라 도로에 옅은 낙서 무늬가 생겼다 안 생겼다 했다.
- **모델 용량** `tools/slim-glb.py`: 건물 조각 8개가 똑같이 품던 그림을 `bldg_trim.webp` 한 장으로, 높은 빌딩 2개는 좌표를 정수로. models/ext 7.7MB → 5.5MB(그림 화질 그대로). `fetch-ext-models` 로 원본을 다시 받으면 이 스크립트도 다시 돌릴 것.
- **첫 화면**: 진행률이 실제 값. 0.7초 조용할 때까지 기다리던 조건 대신 메뉴·배경·그림이 준비되면 바로 연다. 메뉴를 보는 동안 자주 쓰는 모델을 하나씩 미리 받는다(데이터 절약 모드면 안 받음).
- 100선: '로딩 중 셰이더 미리 컴파일', '로딩 화면 일러스트'.
- 스크립트 ?v=151, sw.js CACHE → srn-v151.

## v150 변경 요약 (2026-12-23, 조작 안내·PC 화면·노치 여백·결과 별 + 버그 6건)

- **꺾인 도시의 나무 자리(v146 회귀)**: `floraAdd`가 만든 나무·바위가 `bendCity`의 거리 회전을 못 받아 길 한가운데 서 있었다(강릉 21 보스 앞이 소나무로 다 가림, 15개 도시 작전 해당). `voxBatch.flush`가 빈 기준점 `floraAnchor`를 남기고 `floraPlace`가 그 기준점(언덕 숲은 언덕 메시)이 실제로 놓인 자리로 옮긴다. 길 6.2 m 안과 전투 자리 눈앞 15 m 부채꼴의 나무는 심지 않는다. `window.__floraState.moved/cut`.
- **철원(22) 초소 지붕**: `crPost`가 재질 자리에 텍스처(`hnMats().corr`)를 넘겨 지붕이 안 그려지고 `compile()`이 예외로 멈췄다(그 뒤 스테이지의 셰이더 미리 컴파일까지 실패). 양철 재질로 고침.
- **수류탄 2개**: `shoot-pad.js`와 `rail.js`가 같은 키를 둘 다 받아 G 한 번에 두 개가 나갔고, Space 를 떼면 마우스 연사가 끊겼다. 키보드는 `rail.js`만 받는다.
- 보스전에서 일시정지했다 돌아오면 보스 음악이 이어진다.  '꾻 누르면 엄폐' 오타 → '꾹'.
- **버튼 안내 배지**(`.pk`): PC 는 R·G·Q·Esc(`html.srn-pc`, 마우스 있는 900px 이상), 패드는 X·RB·Y·☰(`html.pad-play`). `gamepad.id`로 엑스박스·듀얼센스(□△R1)·닌텐도(YXR) 글자를 바꾼다. `#railKeys` 한 줄(사격·엄폐)은 작전 시작 26초 뒤 사라진다. 마우스·키보드를 만지면 패드 표시가 꺼지고, 패드를 만지면 다시 켜진다.
- **PC 가로 HUD**: `hudScale`(1100px 이상 1.25~1.7배), `hudWideGap`(21:9 보다 넓으면 판·버튼을 안쪽으로, CSS `--hudgap`).
- **안전 영역**: `:root`에 `--sal/--sar`. HUD 캔버스 왼쪽 판(`hudInsets`), 이야기 대사·건너뛰기, 무전 말풍선, 결과·일시정지·업그레이드 창, 타이틀·팝업 좌우.
- **영어판 무전**: 추격·보스 단계·성벽 사수 무전 26개와 무전창 머리말, '민간인!' 표시가 영어판에서 한국어로 나왔다 → `RADIO_EN`(radio() 가 바꿔 준다). 남포(20) 하차 무전이 '압록강 초소'로 잘못 나오던 것도 서해갑문으로.
- 왼손 조작에서 무전창이 무기 교체 버튼을 덮던 것 수정.
- **결과 별**: `starSpans`/`starShow` — 하나씩 튀어나오며 소리(움직임 줄이기 설정이면 바로).
- 점검: 브라우저 없이 Node 에서 WebGL2(ANGLE·SwiftShader)로 23개 작전 + 기지 방어를 전투·보스·결과까지 실행해 오류 0, 화면은 그림으로 확인.
- 스크립트 ?v=150, sw.js CACHE → srn-v150.

## v149 변경 요약 (2026-12-23, 산 색을 스테이지 계절에 맞게)

- 증상: 1-1 서울 함락(가을)의 남산이 눈 덮인 산처럼 하얗게 보였다. 원인은 `voxHill()`(v146) 안의 세 가지.
  - 정점 색을 `convertSRGBToLinear()` 없이 넣어 전부 바랜 색으로 나왔다(three r128 은 자동 변환이 없다).
  - 삼각형 감는 방향이 노멀과 반대라 DoubleSide 재질에서 뒷면으로 처리돼 **빛을 거꾸로** 받았다(산 뒤의 해가 우리 쪽 비탈을 비춤). 노멀을 뒤집을 때 꼭짓점 순서도 같이 바꾼다.
  - 눈 스테이지가 아니어도 정상부(표고 0.86 이상)를 눈색, 웬만한 비탈을 회색 바위색으로 칠했다.
- 수정: `HILL_WOODS` 팔레트(green·autumn·cherry·dmz·snow)를 `FLORA.zone` 으로 고른다. 눈은 `snow` 에서만, 바위는 가파른 면의 약 10%만. 같은 색이 무리 지어 숲처럼 보이고, 눈 스테이지가 아니면 능선 높이를 ±1.3 m 흔들어 매끈한 돔으로 안 보이게 했다. `envMapIntensity` 는 0.22(눈 0.5).
- 드로우 콜·삼각형 수는 그대로(나무 GLB 는 그루당 약 2천~3천 삼각형이라 늘리지 않았다).
- 스크립트 ?v=149, sw.js CACHE → srn-v149.

## v148 변경 요약 (2026-12-23, 화면 회전 시 멈춤·저사양 흔들림 약하게)

- 터치 기기에서 작전 중 가로↔세로가 바뀌면 일시정지 메뉴가 열려요(`openPause(ctx, "rotate")`). PC 창 크기 조절에는 열리지 않아요.
- 그래픽 낮음(자동으로 내려간 때 포함)이나 절전 30fps 에서는 화면 흔들림이 절반(`shakeAuto()`). 메뉴에서 흔들림을 직접 켜면(`srn_shake=1`) 그대로예요.

## v147 변경 요약 (2026-12-23, PR #177 폭발 차량 Quaternius Cars Pack 교체 · 전조등·경찰 경광등)

- **폭발 차량 7종 교체**: `makeBoomCar`의 차가 `models/ext/suv.glb`·`cybertruck.glb`(별자국과 같은 출처, CC BY 4.0)에서 **Quaternius Cars Pack(CC0 1.0)** GLB 7종으로 바뀌었다 — `car_normal1_quaternius.glb`(파란 세단) · `car_normal2_quaternius.glb`(하늘색 소형) · `car_cop_quaternius.glb`(경찰 세단) · `car_suv_quaternius.glb` · `car_sportscar_quaternius.glb`(주황) · `car_sportscar2_quaternius.glb`(흰색) · `car_taxi_quaternius.glb`. 모두 정적 메시(스킨·애니메이션·텍스처 없음, 재질 색만 — 2,954~3,294 tris, 16만~18만 B)라 별자국의 Draco 압축본과 달리 그대로 동봉했다. 미리보기의 검은 경찰 SUV(`Patreon Exclusive`)는 팩에 없어 쓰지 않았다.
- **차종 로테이션**: `BOOM_CAR_SPECS`가 배열 7종이 되고, `boomCarSeq`를 `stageId % 7`에서 시작해 배치 순서대로 돌린다(스테이지 1=SUV, 2=택시·스포츠, 3=스포츠·경찰, 4=경찰, 5=소형·쿠페, 7=세단 …). `paint`(1~3)는 GLB가 없을 때의 폴백 상자차 색으로만 남는다.
- **스케일·정렬**: v110 그대로 — 모델 AABB를 중심·밑면(0)에 맞추고 z 길이를 `len`(4.6 m, 기존 SUV 4.65 m·Cybertruck 4.6 m와 같은 실차 길이)으로 나눠 스케일, 그룹 `y=0.3` 접지. 7종 모두 앞바퀴가 +z라 진행 방향이 기존 모델과 같다(별도 회전 없음). `index.html`·`en.html` 스크립트 **?v=144**, `sw.js` CACHE → `srn-v144`, `models/CREDITS.md`의 별자국 CC BY 4.0 차량 항목을 Quaternius CC0로 교체.
- **차량 조명 (`boomCarLights` · `stepBoomCarFx(dt, ctx.camera)`)** — 호출은 `frame()`의 `stepBoomLight(dt)` 바로 뒤:
  - 모든 차: GLB 재질 이름으로 전조등(`Headlights`)·후미등(`TailLights`) 메시를 찾아 **emissive 발광**(전조등 0xffd88a·1.25, 후미등 0xff2a18·0.9) + 정점 평균 중심에 **가산 글로우 판**(`skyGlowTex` 평면, 전조등 좌우 1.05 m·0.6, 후미등 0.7 m·0.5).
  - 경찰 세단(`car_cop_quaternius.glb`): 지붕 경광등의 왼쪽 `BlueLights`(파랑) · 오른쪽 `TailLights`(빨강) · 가운데 `WhiteLights`(흰색)를 **초당 2.3회 빨강↔파랑 교대 점멸**한다. 재질 `emissiveIntensity`(빨강 0.12+1.3·red, 파랑 0.12+1.5·blue, 흰색 0.08+1.1·pulse) + **NormalBlending 글로우 판** opacity(0.06+0.86·red/blue, 0.04+0.5·pulse) + **`sirenLight` PointLight 1개**(색 0xff2a20↔0x2a58ff, 세기 4.0·pulse, 거리 16·decay 1.6, 경광등 위치).
  - `sirenLight`는 `boomLight`처럼 `begin()`에서 하나만 만든다(빛 개수가 바뀌면 전 재질 재컴파일). 폭발(`boomDead`)하거나 숨겨지면 intensity 0. 검증 훅: `window.__boomFx`(glow/siren/frames), `window.__boomSiren`(t/red/blue/light/hex).
  - 글로우 판은 `T.Sprite`가 아니라 `PlaneGeometry` + `MeshBasicMaterial`(빌보드 회전은 `stepBoomCarFx`가 카메라 쿼터니언으로, `boomCarBuild`의 불투명·그림자 순회에서는 `userData.boomGlow`로 제외) — three r128 SpriteMaterial 꼭짓점 셰이더에는 `transformed`가 없는데 `post.js`가 `fog_vertex`를 `transformed` 기반으로 패치해 두어 Sprite는 셰이더 컴파일 오류(콘솔 에러)가 난다. `raycast`를 비워 탄이 글로우 판을 맞히지 않게 했다.
  - 사운드(사이렌 음)는 넣지 않았다 — 기존 오디오 취향(반복 소음 지양)대로 시각·광원만.

## v146 변경 요약 (2026-12-23, PR #176 나무·바위·산·안개 + 캐릭터 무광)

- 복셀 나무 → Quaternius Ultimate Nature Pack(CC0) GLB 10종 인스턴스(`FLORA`, `GLB_NATURE`, `floraFlush`). GLTFLoader 가 없으면 예전 복셀 나무로.
- `voxHill()`은 매끄러운 로우폴리 능선, 원경 능선·거리 안개는 하늘색 계열. 남산타워 능선 접지, 캐릭터 무광 재질.
- 스크립트 ?v=146, sw.js CACHE → srn-v146.

## v145 변경 요약 (2026-12-23, 조준 보조 세기·조준선 색·랭크 배지 색)

- 일시정지 메뉴 "🧲 조준 보조(터치·마우스·패드): 보통·강하게·끔·약하게"(`srn_assist_touch|mouse|pad` = 1·1.3·0·0.5). 빗나간 탄이 가까운 적에게 붙는 반경(105px, 엄폐물에 막힌 탄 125px)에 곱해요. 지금 쓰는 조작 기기의 값만 바뀌고, 직접 맞힌 판정은 그대로예요.
- 일시정지 메뉴 "➕ 조준선 빨강·노랑·하늘색·흰색"(`srn_xhair` → `html.srn-xh-*`). 빨강이 배경과 구분이 어려운 색약용. 치명타(빨강)·카운터(금색) 표시는 그대로.
- 결과 카드 랭크 배지: `class=rkMiss S` 처럼 따옴표가 없어 S·A·B 색이 한 번도 안 먹던 것을 `class="rkMiss S"`로 수정.
- 확인(이미 있음): 별 모으기 보상 7단계(STAR_RW), 오늘의 작전(CMODS 6종), 난이도 3단계(훈련·보통·정예).
- 브라우저로 화면은 못 봤고, node 구문 검사와 CSS·판정 계산 시험만 했어요.
- 스크립트 ?v=145, sw.js CACHE → srn-v145.

## v144 변경 요약 (2026-12-23, 360px 화면 잘림)

- 자동 점검(버튼 scrollWidth·화면 밖 검사, 360×740 영어판): 타이틀의 기지 방어·작전 카드가 오른쪽으로 9px 화면 밖, 'CAMPAIGN' 글자가 옆 버튼 침범.
- profile.js: `.mSecs>*{min-width:0;max-width:100%}`, 카드 글자 overflow-wrap, 모드·난이도 세그먼트 글자 clamp(9.5px,2.95vw,13px). 다시 재면 모두 화면 안.
- 스크립트 ?v=144, sw.js CACHE → srn-v144.

## v143 변경 요약 (2026-12-23, 랭크 기준 공개)

- profile.js `rankNext(r, rk)`: 결과 카드 랭크 아래에 다음 랭크 조건과 이번 판 숫자(별·명중률·콤보)를 한 줄로(`.rkNext`). 기준은 rankOf 와 같아요: B=별2 또는 콤보8, A=별3 또는 별2+명중35%, S=별3+명중40%(또는 피격0)·이어하기 없이.
- 스크립트 ?v=143, sw.js CACHE → srn-v143.

## v142 변경 요약 (2026-12-23, 패드 조준 감도)

- 일시정지 메뉴 "🎮 패드 조준 감도: 느리게·보통·빠르게"(0.6·1·1.5배, `srn_padsens` → `window.__srnPadSens`). 패드가 연결돼 있을 때만 보여요. shoot-pad.js 스틱 조준 속도에 곱해요. 마우스·터치는 커서 위치가 곧 조준점이라 감도 개념이 없어요.
- 스크립트 ?v=142, sw.js CACHE → srn-v142.

## v141 변경 요약 (2026-12-23, 스테이지 전환 누수 정리)

- 측정(__srnMem): 1→2→3 스테이지를 돌 때마다 GPU 지오메트리가 한 바퀴에 약 +600, 텍스처 +50씩 쌓였어요(장면에서 빼기만 하고 dispose 안 한 것).
- rail.js: 스테이지 중 1초마다 장면이 쓰는 지오메트리·텍스처를 모아 두었다가, 다음 스테이지 시작 2.5초 뒤 장면에 더 이상 없는 것을 dispose(`sceneRes`/`sweepRes`, 결과 `window.__srnSweep`). 다시 쓰이면 그냥 다시 올라가요.
- 결과: 1·2·3을 두 바퀴 돌아도 1스테이지 지오메트리 1286→1320→1319(이전 1287→1866→2477), 텍스처 271→242→259(이전 278→377→428).
- 스크립트 ?v=141, sw.js CACHE → srn-v141.

## v140 변경 요약 (2026-12-23, 메모리 측정 훅)

- engine.js: `window.__srnMem()` → 지금 GPU(geometries·textures·programs·draw calls·삼각형)·장면 오브젝트 수·JS 힙(MB, 크롬만). 스테이지 시작 때마다 `window.__srnMemLog`(최근 12개)에 남겨 스테이지 전환 누수를 비교.
- 스크립트 ?v=140, sw.js CACHE → srn-v140.

## v139 변경 요약 (2026-12-23, 효과음 동시 재생 상한)

- gun-sfx.js: 한 번 울리는 효과음(shot·hit·kill·crit·boom·zap·ting·counter·hurt·grunt)을 종류마다 90ms 안 2~4번, 모두 합쳐 120ms 안 14번까지만 시작. 넘치는 소리는 버려요(연쇄 폭발·떼거리 명중 때 지지직·프레임 튐 방지). `GunSFX.voiceStats().dropped` 로 버린 수 확인.
- 스크립트 ?v=139, sw.js CACHE → srn-v139.

## v138 변경 요약 (2026-12-22, 30fps 절전)

- 일시정지 메뉴 "🔋 절전 30fps 켜짐/꺼짐"(`srn_saver`) → `window.__srnSaver`: engine.js tick 이 28ms 안에 다시 오면 그 프레임을 건너뛰어 60Hz 화면에서 초당 약 30번만 그려요. RAIL.frame 은 자기 dt 를 재므로 게임 속도는 그대로.
- 스크립트 ?v=138, sw.js CACHE → srn-v138.

## v137 변경 요약 (2026-12-22, 왼손 조작)

- 일시정지 메뉴 "✋ 왼손 조작 켜짐/꺼짐"(`srn_lefty`) → `html.srn-lefty`: 재장전·수류탄·무기 교체 버튼(과 교체 안내 칩)을 화면 왼쪽 끝으로 옮겨요(오른쪽에서 잰 거리 그대로 좌우 대칭: 14px · +74px · +148px). 일시정지 버튼은 그대로 오른쪽 위.
- sw.js CACHE → srn-v137.

## v136 변경 요약 (2026-12-22, 버튼 크기)

- 일시정지 메뉴 "🔘 버튼 크기 보통/크게/작게"(`srn_btnsz` m·l·s) → `html.srn-btn-l/-s`: 재장전·수류탄·무기 교체 버튼을 CSS `scale` 1.18/0.86(자리는 그대로, 눌림 transform 과 겹치지 않게 scale 속성 사용).
- sw.js CACHE → srn-v136.

## v135 변경 요약 (2026-12-22, 연습 최고 점수)

- profile.js `record()` 연습 분기: 작전별 연습 최고 점수 `D.pBest[stage]`를 따로 저장하고 `pBest`·`pPrev`·`pNew`를 돌려줘요(본 기록·경험치는 그대로 없음).
- rail.js 결과 카드 계급 줄: "연습 모드 — 경험치 없음 · 연습 최고 N (갱신!)".
- sw.js CACHE → srn-v135.

## v134 변경 요약 (2026-12-22, 자막 크기)

- 일시정지 메뉴 "💬 자막 보통/크게"(`srn_bigsub`="1") → `html.srn-bigsub`: 스토리 대사 17px→21px, 이름 14px→16px. 켜 두면 다음 스토리부터 큰 글자.
- shoot-perf.js: 스토리 화면·탭 멈춤·0.5초 넘는 프레임 공백은 측정에서 빼고(예전엔 "0fps"로 잘못 뜸), 5fps 미만 측정값은 무시, 안내 위치를 건너뛰기 버튼 아래(112px)로.
- sw.js CACHE → srn-v134.

## v133 변경 요약 (2026-12-22, 화면 밖 적 화살표 우선순위)

- `stepThreatArrows()`가 두 번 훑어요: 쏘고 있는 적·헬기가 화살표 6칸을 먼저 차지하고, 남는 칸에 나머지. 화면 밖 적이 6명을 넘을 때 쏘는 적 화살표가 빠지던 누락 방지.
- sw.js CACHE → srn-v133.

## v132 변경 요약 (2026-12-22, 번쩍임·피격 효과 약하게)

- 일시정지 메뉴에 "✨ 번쩍임·피격 효과 보통/약하게" 토글(`srn_fxsoft`="1"). 약하게면 `flashScreen()` 밝기 45%, 붉은 피격 비네트 50%.
- sw.js CACHE → srn-v132.

## v131 변경 요약 (2026-12-22, 오프라인 실행)

- `sw.js` 추가: HTML은 네트워크 먼저(안 되면 저장본), 같은 출처 파일은 저장본 먼저(없으면 받아 저장). 다른 출처(광고)는 건드리지 않음.
- 등록은 index.html·en.html 끝 스크립트에서 **github.io·localhost에서만**(토스 앱 안에서는 등록 안 함). toss-boardgames `games/shoot-right-now/build.mjs` SKIP에 `sw.js` 추가.
- **버전 올릴 때 `sw.js`의 `CACHE` 이름("srn-vNNN")도 같이 올려야** 지난 저장본이 지워진다.
- 오프라인에서는 한 번이라도 온라인으로 열어 본 화면·작전만 열린다(모델을 미리 다 받지는 않음).

## v130 변경 요약 (2026-12-22, 지난 최고 기록과 비교)

- profile.js `record()`가 `prevBest`(이번 판 전 그 작전의 최고 점수)를 돌려줘요.
- rail.js 결과 카드(`.vsb`): 클리어했고 이전 기록이 있으면 "지난 최고 N점보다 +M" 또는 "최고 기록까지 N점 남았어요". 기지 방어는 제외.

## v129 변경 요약 (2026-12-22, 훈장 16종 → 30종)

- profile.js `medals()`에 14종 추가: 누적 처치 500·2000, 누적 헤드샷 300, 오토바이 30, 소품 100, 보급품 30, 출격 50회, 별 30·전부, S랭크 15, 콤보 50, 명중률 85%, 기지 방어 WAVE 20, 최고 계급(대장).
- 누적치는 `D.tot`({kills, heads, bikes, broken, got})에 `record()`·`recordSurvival()`이 `tally(r)`로 더해요(연습 제외).
- 새 훈장을 따면 결과 화면 뒤 2.6초에 상단 토스트(`.medToast`)로 알려요. `D.medSeen`이 없는 옛 저장은 처음 한 번 조용히 채워 이미 딴 훈장이 한꺼번에 뜨지 않아요.
- 훈장실에서 잠긴 누적형 훈장 옆에 진행도(예: 120/500)를 보여요.

## v128 변경 요약 (2026-12-22, 5단계 실루엣 림라이트 · 엄폐 카메라 · 총기 스웨이 · 폭발 셰이크 곡선)

> PR #174. v127(일일 임무 3종)이 먼저 들어온 `main` 위로 리베이스 — v127 변경은 그대로 유지하고 캐시 버스터를 v127→v128로 올렸다(`index.html`·`en.html`, `shoot-perf.js` 포함).

로드맵 #43·#53·#59·#60. `rail.js` 수정, 캐시 버스터 v127→v128(`index.html`·`en.html`).

- **① 적·아군 실루엣 림라이트 (#43)**: 프레넬 림라이트를 **warm/cool 두 팔레트**로 분리했다. 적은 `RIM`(`0xff5a26`, k 0.58, pw 2.6, 키 `enemyRim` — 몸·차량·드론·헬기·탱크 전부 `enemyRim()`), 아군·민간인은 새 `RIM_ALLY`(`0x2ee8d8`, k 0.58, pw 2.6, 키 `allyRim` — 분대원 `squadPerson`·아군 `makeAlly`·인질/피난민 `hostage`·폴백 블록 캐릭터까지 `allyRim()`). 셰이더는 기존 `outgoingLight += uRimCol * rimF * uRimK` 를 `outgoingLight += uRimCol * ( rimF * rimFar + 0.04 ) * uRimK` 로 바꿔 **거리 보강** `rimFar = mix(1.0, 1.75, clamp((length(vViewPosition)-9.0)/26.0, 0, 1))`(9m→35m에서 1→1.75배)과 **옅은 바닥 발광(+0.04)**을 더했다 — 어두운 배경·원경에서도 실루엣이 읽힌다. 팔레트별 `rimCache`를 따로 둬서(한 팔레트당 재질 복제 하나씩 공유, 추가 드로우콜 없음) 적/아군 재질이 섞이지 않는다. `rimMat(m, pal)`·`paintRim(g, pal)`·`enemyRim`/`allyRim`, `window.__rim`·`window.__rimAlly`, `RAIL.rimInfo()`.
- **② 엄폐 시 카메라 낮아짐 + 부드러운 시야 전환 (#53)**: 판정용 `COVER.k`(k>0.55 = 엄폐 판정, 기존 그대로 빠름)와 별도로 **카메라 감쇠 스프링** `COVER.cam`/`COVER.camV` 를 `stepCover` 에 추가 — `inW 9.5` / `outW 7.8`(임계 감쇠, 넘침 없음)로 들어가고 나올 때 모두 S자로 부드럽게 시작해 제자리에서 멎는다. 카메라 y 는 `-COVER_CAM.dip * COVER.cam`(dip 0.62), 총 처짐 `COVER.k2` 는 `COVER.cam` 를 8/s 로 딸아간다. **FOV 긴장감**: `COVER.fovK` 가 `COVER.k` 를 5.4/s 로 늦게 따라가고 `aimFov()` 에서 `f *= 1 - 0.06 * COVER.fovK`(최대 −6%, 포트레이트 94→88.4°·랜드스케이프 58→54.5°). `COVER` 에 `cam·camV·fovK`, `COVER_CAM = { dip:0.62, fov:0.06, inW:9.5, outW:7.8, fovW:5.4 }`, `window.__coverCam`·`__coverY`, `RAIL.coverState()` 에 `cam·camV·fovK·dip·fov·baseFov·curve` 추가.
- **③ 1인칭 총기 스웨이 (#59)**: `SWAY` 상태(호흡 시계 `t`, 조준 지연 `lx/ly`, 출력 `bx·by·lagX·lagY·yaw·pitch·roll·covV`). 프레임마다 ① **호흡 8자(∞)**: `bt = t*1.85` 로 `breathX = sin(bt)*0.0042 + sin(bt*2.31+0.7)*0.0012`, `breathY = sin(2bt+0.4)*0.0028 + sin(0.9bt+1.3)*0.001` — x는 한 번, y는 두 번 오가 8자를 그린다. ② **조준 이동 관성**: `lx/ly` 가 `aimN` 를 10/s 로 뒤따라가 `lag = lx - aimN` (음수 = 이동 방향 뒤처짐)을 위치 `lag*0.022/0.018` + 각도 `yaw = lagX*0.055`, `pitch = lagY*0.04` 로 넣는다. ③ **엄폐 전환 관성**: `covV = COVER.camV` 에 대해 `covY = covV*0.008`, `covPitch = covV*0.012`, `roll -= covV*0.004` — 카메라가 급히 내려갈 때 총이 한 박자 늦게 젖혀졌다 제자리로. 기존 사격 반동(`kick`, `vmKick`)·재장전 딥(`dip`)·무기 교체 딥(`swapDip`)·조준 오프셋(`aimN*0.006/0.004`)·엄폐 처짐(`-COVER.k2*0.14`)은 **그대로 위에 더해진다**. `pistolAim.rotation.y += SWAY.yaw` 추가. `RAIL.swayInfo()`, `window.__sway`.
- **④ 폭발 근접 카메라 셰이크 곡선 (#60)**: `blastShake(ctx, x, y, z, base, dur)` + `BLAST_SHAKE = { near:4, far:32, minK:0.14, durNear:0.85, durFar:1.9 }`. 카메라에서 폭발까지 거리 `d` 로 `f = smoothstep(1 - (d-4)/28)`(4m 이내 1, 32m 이상 0) → **진폭** `amp = base * (0.14 + 0.86*f)`, **지속** `dur = dur0 * (1.9 - 1.05*f)` (가까우면 강하고 짧게, 멀면 약하고 길게). 기존 `shake`(0.86/프레임 랜덤 지터)와 독립된 채널 `bShake` 로, 실시간 `dtReal` 기준 **이지아웃 (1-u)²** 감쇠라 프레임률·히트스톱에 흔들리지 않는다. 강한 폭발이 진행 중이면 약한 폭발은 덮어쓰지 않는다(`stronger`). 렌더의 최대 진폭은 기존과 같이 `min(1.5, …)` 로 캡. 적용 지점 20곳: `boomProp`(드럼·가스·변압기·차량·탱크, 2.1×(가스/탱크 1.1)), `boomBarrel`(1.6), `rocketBoom`(2.5), `kamikazeBlow`(1.9/1.4), `droneBlow`(1.4), `resolveEnemyShot`(2.0)·`killEnemyShot`(1.3), `stepBossShots` 착탄(2.0)·`spawnBossShell`(1.6)·`killBossShot`(1.3), 보스 일제사격·헬기 로켓 발사(1.6), `strikeBoom`(1.7), `landingFx`(1.5), `shatterMonument`(2.3), 보스 헬기 추락(1.8)·`airDamage` 헬기 격추(1.4)/장갑차(1.9), 보스 페이즈 `shockRing`(1.1), `survBreach`(1.1). `RAIL.shakeInfo()`, `window.__shakeFrame`·`__shakeEnv`·`__blastShake`, `begin`/`resetRun` 에서 리셋.
- **검증 결과 (Playwright 헤드리스 Chromium SwiftShader, `index.html`·`en.html` 각각, 1-1 스테이지 실플레이)**: JS 콘솔 오류 0건 · `__frameErr/__postErr/__railErrs` 없음.
  - 림라이트(KO/EN): `rimInfo` 팔레트 enemy `#ff5a26` / ally `#2ee8d8` · k 0.58 · pw 2.6 · 셰이더 `hasRimFar:true`. 1-1 적 포스트(weak/tough/throw) `e 6~8, a 0`, 인질 `e 0, a 1`, `dress.ally` `e 0, a 6`; 적·민간인·아군을 카메라 앞 4.6m에 세워 림 균등값만 0↔0.58로 끈 A/B 스크린샷 픽셀 차이(rim-diff.json) — **적** 영역 warm 추가 72,056(KO)/72,423(EN) vs cool 23,300/14,475, **민간인** cool 40,396/46,882 vs warm 8,983/4,545, **아군** cool 115,029/124,868 vs warm 11,266/17,147 (`mean|d|` 6.6~16.1, 림 픽셀 6,103~9,864). 스크린샷 `01-{ko,en}-rim-on-near`, `02-{ko,en}-rim-off-near`, `03-{ko,en}-rim-ingame-on`, `04-{ko,en}-rim-ingame-off`.
  - 엄폐 카메라(KO/EN): `coverHold(true)` → 판정 `k` 는 빠르게 0.551→1(coverDown true) 인데 카메라 `cam` 0.226→0.42→…→0.995, `camY` 1.534→1.063(`dip -0.617`), `fov` 94→93.27→…→88.41(−5.59°, fovK 0.991), `camV` 4.51→0.034 스프링. 해제 → `cam` 0.847→0.001(43프레임), `fov` 88.97→94 회복, `down:false`. EN 동일(`cam` 0→0.959, `fov` 94→88.69, 해제 0.001·94). 스크린샷 `06-ko-cover-mid-dip`, `07-ko-cover-down`, `08-ko-cover-up`, `06-en-cover-down`.
  - 총기 스웨이(KO/EN): 대기 26프레임 `bx 0.0008~0.0048`·`by −0.0023~0.0037`·`roll 0.0013~0.0077`·`gy −0.2936`(기준 −0.2918 + 호흡) — 대각선 무작위가 아닌 8자 호흡. 조준 `(0,0.1)→(0.8,0.55)` 점프 직후 `lagX −0.670/−0.485`, `lagY −0.377/−0.273`, `yaw −0.0369/−0.0267`, `pitch −0.0151/−0.0114`, `gx 0.1941/0.1904`(기준 0.2041) → 3프레임 뒤 `lagX −0.247/−0.179` 로 제자리 수렴. 복귀 시 `lagX +0.480/+0.481`. 사격 1발(`vm 0.66`): `gz −0.5589`(기준 −0.66, 반동), `rx 0.345`(기준 0.1197, 머즐업) 와 함께 `bx −0.0039`(KO)·`0.0010`(EN) 호흡이 동시에 살아 있음. 엄폐 `coverHold(true)`: `covV 4.50/4.51` → `pitch +0.054`, `covY +0.036`; 해제 `covV −2.41/−2.36` → `pitch −0.029`. 스크린샷 `09-ko-sway-aim-inertia`, `10-ko-sway-after-rec-cover`, `07-en-sway-aim-inertia`.
  - 폭발 셰이크(KO/EN): 같은 `base 2.1` 드럼을 거리별로 터뜨려 측정 — **5m**: f 0.996, amp **2.093**, dur **0.222s**, 5프레임에 0(첫 프레임 `k 1.5` 캡, 최대 |dx| 0.024~0.066); **18m**: f 0.501/0.496, amp **1.198/1.190**, dur **0.357/0.358s**, 8프레임(|dx| ~0.013~0.022); **30m**: f 0.014/0.015, amp **0.320**, dur **0.490s**, 10~11프레임(|dx| ~0.007~0.010). RPG 로켓 실경로(`giveWeapon('rpg')→fire()→rocketBoom`): `booms 0→1`, `rocketShot dist 9.9/14.7`, `blastShake` amp **2.257/2.094**, dur **0.271/0.293s**, base 2.5 — KO 에서는 같은 프레임에 반경 안 적 수류탄이 요격돼 약한 폭발(base 1.3, amp 1.282)이 뒤따랐지만 `stronger:false` 로 강한 로켓 셰이크를 덮지 않음. 스크린샷 `08-en-blast-slowmo`.
  - 리포트: `/workspace/downloads/shoot-right-now-p5/report-{ko,en}-*.json`, `rim-diff.json`; 스크립트/로그 `/workspace/work/shoot-p5-tools/`.

## v127 변경 요약 (2026-12-22, 일일 임무 3종 추가)

- `profile.js` `MIS`에 `break`(소품 8개 부수기)·`supply`(보급품 3개 쏴서 얻기)·`nohit`(무피격 클리어) 추가. `rail.js` `MGProfile.record`에 `broken: brokenN, got` 필드 전달. 캐시 버스터 v127.

## v124~v126 변경 요약 (2026-12-22, 게임패드·PC 단축키·프레임 제안·실패 요령)

- **게임패드 (`pad-kit.js` 공용 + `shoot-pad.js`)**: 스틱 조준(가운데 정밀·끝 빠르게), RT·A 사격(연사), LT·B 엄폐(누르는 동안), X 재장전, Y 무기, RB 수류탄, Start 일시정지. 이야기 장면은 A 다음·B/Start 건너뛰기. 메뉴·일시정지·결과 창은 십자키 이동 + A 결정 + B 뒤로. 패드 연결 끊김·PC 창 전환 시 자동 일시정지. 패드 사용 중엔 터치 버튼을 흐리게(`html.pad-play`). 플레이 중 화면 꺼짐 방지(Wake Lock).
- **PC 단축키**: R 재장전 · Q 무기 · G 수류탄 · Space 누르는 동안 엄폐(기존 Esc/P 일시정지 유지).
- **프레임 제안 (`shoot-perf.js`)**: 작전 중 8초 평균 38fps 미만이면 '그래픽 낮음' 전환을 한 번 제안(강제 아님, `srn_perf_asked`).
- **작전 실패 요령 (`rail.js` 결과 창 `.ftip`)**: 명중률 35% 미만이면 조준 요령, 엄폐 2회 미만이면 엄폐 요령, 아니면 드럼통·저격수·요격 요령을 돌아가며(`srn_ftip`).
- 캐시 버스터 v126.

## v123 변경 요약 (2026-12-22, 4단계 탄피·총구 연기 · 보급품 사격 획득 · 총알 자국 데칼 · 바닥 먼지)

로드맵 #15·#38·#34·#39. `rail.js` 수정, 캐시 버스터 v124→v125(`index.html`·`en.html`).

- **① 탄피 배출 & 총구 연기 (`ejectShell`, `shellMesh`, `muzzlePuffMesh`, `spawnSmoke`)**: 권총·SMG·샷건 사격 때마다 황동 탄피(공유 `CylinderGeometry(0.011, 0.011, 0.042, 6)` + 금속 재질 `SHELL_MAT`, 2.2cm×4.2cm)가 `pistolAim` 배출구 `(0.057, 0.075, -0.11 + dz)`(SMG dz −0.44, 샷건 −0.8)에서 화면 오른쪽·위로 튀어나와 회전(16~28 rad/s) · 중력(−9.4) · 바닥(0.25) 바운스(0.34) 후 1.45~1.7초에 사라진다. `shellPool` 풀링 + `FX_CAP.shells` 캡(기본 12, 저프레임 5)으로 오래된 탄피부터 순환 재사용(사격을 빠뜨리지 않음). 총구 연기는 `muzzlePuffMesh` 풀(전용 상한 `MUZZLE_PUFF_MAX=8`, 탄마다 2개: 옅은 회색 `0xd8d4ca`, 스케일 0.028~0.054, 0.32~0.52초 페이드) — 이전처럼 공용 `smokes` 목록이 8개를 넘으면 총구 연기가 아예 안 나오던 문제를 전용 풀로 해결. 총구 원점은 `pistolAim` 로컬 `(0, 0.062, -0.5 + dz)`.
- **② 보급품 사격 획득 (`shootRay`의 supply/life/ammo 분기, `pickupSparkle`, `pickupSfx`, `buildPickups`)**: 구급상자(`life`)에 맞히면 HP +30(최대 `HPMAX`, `drawHud` 갱신) + 기존 생명 +1·300점, 라벨 `회복!`/`HEAL!`; 탄약통(`ammo`)은 예비탄 +12(최대 30) + 특수무기 탄창 50% 보충·80점, 나무 상자(`supply`)는 예비탄 +8 + 특수무기 35%·120점, 라벨 `보급!`/`SUPPLY!`. 맞히면 `pickupSparkle`(additive 민트/황금 코어 3 + 파편 16개 상승)이 반짝이고 `pickupSfx`가 전용 징글(회복=상승 4음 사인 아르페지오, 보급=삼각파 3음+금속 클랙; 자체 AudioContext, `srn_sound`·음소거 설정 존중)을 낸다. `hitMark("pickup", …, label)` 초록 X + 라벨. 모든 스테이지에 탄약통·구급상자가 최소 1개씩 있도록 `buildPickups`에서 빈 자리(기존 픽업 반경 1.4m 회피)에 보충.
- **③ 총알 자국 데칼 & 바닥 먼지 (`decalMesh`/`placeDecal`/`bulletHole`, `groundImpact`, `groundDust`, `groundList`)**: 매 발 새 메시를 만들던 `bulletHole`(최대 90)을 공유 `PlaneGeometry(0.13)` + 절차적 크레이터 텍스처(`ctex("bulletHole", 32)`)의 **풀 40개 순환**(`DECAL_MAX=40`, 수명 없음, 41번째부터 가장 오래된 것 재사용)으로 교체. 벽·바리케이드·엄폐물에 막힌 탄(`blocked`)은 금속(`impactFor==="metal"`)만 빼고 표면 법선을 따라 데칼을 남기고, 바닥·도로·인도는 각 스테이지 바닥 메시에 `userData.ground`/`gdust`(asphalt/dirt/concrete/grass/snow/sand)를 태그해 모은 `groundList`에 레이를 쏴 맞힌 지점에 데칼(법선 +Y)과 `groundDust`(먼지 퍼프 3개 + 칩 5개)를 남긴다. `groundImpact`는 탄이 사람·엄폐물·파괴물 어디에도 안 맞았을 때만(`!hit && !blocked`) 최대 46m까지 바닥을 검사한다. `clearFx2`/`clearStage`에서 데칼은 풀만 비우고 메시는 재사용.
- **검증 훅**: `RAIL.shellInfo()`, `RAIL.muzzleInfo()`, `RAIL.pickupInfo()`, `RAIL.pickupList()`, `RAIL.spawnPickup(kind, dist, lat)`, `RAIL.shootPickup(kind)`, `RAIL.decalInfo()`, `RAIL.groundInfo()`, `RAIL.shootGround(sx, sy)`, `RAIL.shootWallAt(sx, sy)`(한 발만 조준 보좌 건너뜀), `window.__shellsN/__shellLive/__muzzleN/__groundHits/__decals/__decalRecycled/__pickupShot/__pickupSparkles/__pickupSfx/__lastGroundHit/__decalLast/__groundMeshes`.
- **검증 결과 (Playwright 헤드리스 Chromium, SwiftShader, 320×568, index.html·en.html 각각)**: JS 콘솔 오류 0건 · `__frameErr/__postErr/__railErrs/__decalErr/__groundDustErr/__pickupFxErr` 없음.
  - 탄피·연기(KO/EN): 권총 1발 → `ejected 1`, `vx −1.7~−2.4`(화면 오른쪽), spin 18~26, 회전각 변화, 0.25 바닥에 `bounces 1` 후 소멸; SMG 8연발 → `ejected 9`, `live 5 = max 5`, `recycled 4`; 총구 연기 `puffs 18`, `live 8 = max 8`, `recycled 10`, 첫 연기 opacity 0.27~0.31; 샷건 `weapon "shotgun"` 확인.
  - 보급품(KO/EN): 탄약통 → `ammoAdded 11~12`, `label "보급!"/"SUPPLY!"`, `sparkles +1`, `sfx +1`, `barBg rgb(126,240,160)`; 구급상자(HP 60에서) → `healed 30`(60→90), `label "회복!"/"HEAL!"`, lives 3→4; 나무 상자 → `label "보급!"`, +8, 120점; SMG 상자 → `sort "smg"`로 무기 교체 유지.
  - 데칼·먼지(KO/EN): 바닥 3발 → `ground hits 3`(asphalt, y 0.26, normal [0,1,0]), `decals 3`, `dust 3`, `smokes` 증가; 벽 1발(`blocked`, 11.4, 4.0, 27.6) → `decal kind "wall"`; 46발 추가 사격(총 51) → `n 51`, `live 40 = pool 40 = max 40`, `recycled 11`.
  - 스크린샷: `/workspace/downloads/shoot-right-now-p4/` — `01-{ko,en}-pistol-casing-muzzle-smoke`, `02-{ko,en}-smg-casings-smoke`, `03-{ko,en}-ammo-supply-label`, `04-{ko,en}-medkit-heal-label`, `05-{ko,en}-supply-crate-label`, `06-{ko,en}-ground-dust-bullet-marks`, `07-{ko,en}-wall-bullet-mark-dust`. 리포트 `report-{ko,en}-{A,B,C}.json`, 스크립트/로그 `/workspace/work/shoot-p4-tools/`.

## v122 변경 요약 (2026-12-22, 그래픽 '높음' 옵션 제거 — '그래픽 보통 · 낮음' 2단계)

사용자 지시: "높음 빼자 이상한 그림자" · "중간을 보통으로". `post.js`·`engine.js`·`rail.js`·`index.html`·`en.html`·`platform.js` 수정, 캐시 버스터 v123→v124.

- **선택지는 '그래픽 보통(mid)'과 '그래픽 낮음(low)' 둘뿐**: 타이틀 하단 `#mgGfx` 칩과 일시정지 메뉴 `data-a="gfx"` 칩 모두 `보통 ↔ 낮음` 2단계만 순환한다. 한국어 라벨 `그래픽 보통` / `그래픽 낮음`, 영어 `Graphics: normal` / `Graphics: low`. 기존 `auto`(그래픽 자동)·`high`(그래픽 높음)·`중간` 표기는 UI·토글·URL·기본값에서 제거.
- **기본값 mid · 강제 마이그레이션 (`post.js`)**: `PREFS = ["mid","low"]`, 기본 `pref = "mid"`. `localStorage`의 `mgGfx`(또는 옛 키 `srn_gfx`)에 `high`/`auto`/`med` 등이 남아 있거나 URL로 `?gfx=high`·`?gfx=auto`·`?gfx=med`가 들어와도 모두 `mid`로 매핑하고 저장값도 즉시 `mid`로 덮어쓴다(`?gfx=low`만 `low`). `setQuality()`도 `low` 외 모든 입력을 `mid`로 매핑. `platform.js` `DATA_KEYS`에 `srn_gfx` 추가(초기화 시 함께 삭제).
- **높음 전용 경로 제거 (`post.js`)**: 4x MSAA 장면 타깃, AO 깊이 프리패스·양방향 블러, 밝기 추출·3단 블룸(1/4·1/8·1/16), 36탭 선샤프트, 공중 안개·필름 그레인·색수차가 들어 있던 `init()`·`render()` high 분기와 관련 렌더 타깃·셰이더를 파일에서 삭제해 실제로 실행될 수 없게 했다. 저프레임 시 자동으로 low로 떨어뜨리던 auto 샘플링(`sample`)도 no-op로 정리. `MGPost.mats`는 `{ mMid }`만 노출. **mid(단일 경량 패스)와 low(직행 + `LOW_EXPOSURE` 1.05)의 기존 룩·성능은 그대로.**
- **검증 (Playwright 헤드리스 Chromium SwiftShader, 844×390 모바일, index.html·en.html)**:
  - 기본(저장값 없음): `MGPost.pref/quality = "mid"`, `prefs = ["mid","low"]`, 타이틀 칩 `그래픽 보통`, `mats = ["mMid"]`, `fx.ao = 0`.
  - `localStorage mgGfx='high'`+`srn_gfx='high'`로 로드 → `pref/quality = "mid"`, `mgGfx`·`srn_gfx` 모두 `"mid"`로 마이그레이션, 칩 `그래픽 보통`. `srn_gfx='high'`만 있어도 `mgGfx`·`srn_gfx` 모두 `"mid"`.
  - `?gfx=high`·`?gfx=auto`·`?gfx=med` → 모두 `mid` 동작(칩 `그래픽 보통`), `?gfx=low`만 `low`(칩 `그래픽 낮음`).
  - 타이틀 칩 6회 클릭: `그래픽 낮음 → 그래픽 보통` 반복(2단계만, `높음`·`중간` 없음). 일시정지(1-1) 칩 5회 클릭: `🖥 그래픽 낮음 → 🖥 그래픽 보통` 반복, pref/quality/저장값 일치.
  - 1-1 인게임(Stage id 6): `mid`로 정상 동작, 일시정지 토글·복귀 후에도 `__postErr`·`__frameErr`·`__railErrs` 없음. pageerror 0 · console error 0 · HTTP 4xx/5xx 0 · 실패 요청 0.
  - en.html: `Graphics: normal` ↔ `Graphics: low` 2단계.
  - 증빙 스크린샷·리포트: `/workspace/tmp/shoot_tools_121/evidence/`(작업 산출물 `handoffs/🎯-쏴-그래픽-높음-옵션-제거-pr/evidence/`에 보관) — `01-pause-graphics-normal.png`(그래픽 보통), `02-pause-graphics-low.png`(그래픽 낮음), `03-ingame-1-1-graphics-normal.png`, `00-title-chip-graphics-normal.png`, `05-en-title-chip-graphics-normal.png`, `verification-result.json`.

## v120 변경 요약 (2026-12-22, 3단계 적 AI & 파괴 — 빨간 드럼통·가스통 연쇄 폭발 · 방패병 약점 · 저격수 레이저 · 로켓/수류탄 요격)

로드맵 #24·#25·#26·#32. `rail.js` 수정, 캐시 버스터 v121→v122(`index.html`·`en.html`).

- **① 빨간 드럼통·가스통 연쇄 폭발 (`makeRedDrum`, `makeGasCylinder`, `blastR`, `boomProp`, `addBattleProps`)**: 강철 빨간 드럼통(노란 위험 띠·위험 표지)과 LPG 가스통(둥근 어깨·밸브·노란 띠)을 폭발물 소품으로 추가. `addBattleProps`의 연쇄 소품 배치가 웨이브마다 `transformer → reddrum → gas → car → tank → reddrum` 순으로 돌아가며 세워 모든 스테이지(1-1 포함)에 등장한다. 사격 시 `blast` 판정 → `boomProp`(빨간 드럼 반경 7.0 m·가스통 8.6 m) → 반경 내 적 −4 hp(일반병·방패병·저격수·로켓병 처치), 인접 폭발물이 `chainFrom`으로 0.18초 시차 연쇄. 가스통은 백색 `shockRing(…, true)` 충격파 링, 빨간 드럼은 주황 충격파 링. 폭발음은 `gun("boom")` → `GunSFX.boom()` → `playSample("explosion")` → `sfx/manifest.json`의 `boom_1~3.mp3`(랜덤)로 연결되고 `__boomSfx`/`__barrelSfx` 카운터를 올린다. 반경 안에 떠 있던 적 수류탄·로켓도 함께 요격된다.
- **② 방패병 전면 방어 + 다리/틈 약점 (`addShield`, `shieldGapHit`, `shootRay`)**: 판(강철 `shieldPlate`)에 맞으면 피해 0 · 금속 스파크 `impactBurst("metal")` · `burst` · 튕기는 예광 `ricochet()` · `gun("ting")` · "방패에 튕김!/RICOCHET!" 히트마크 · 판 내구도 6→5(6발이면 파괴→`dropShield`). 판 위 머리(헤드샷 2 피해) 외에 **관측 틈**(`shieldGap`, 판 앞으로 나온 0.60×0.125 m 창)과 **판 아래 다리**(`shieldLeg`, 판 밑 y 이하)가 약점: 둘 다 정상 대미지 1 · 경직 0.46초(`__lastStun.weak: "gap"|"leg"`) · 붉은 X 약점 히트마크("틈샷!/GAP SHOT!"·"다리 약점!/LEG SHOT!"). 세로 보강재 깊이를 `plateT*1.2`로 줄이고 틈을 `plateT*0.8` 앞에 두어 틈 레이가 보강재에 가로막히지 않게 했다(기존 보강재가 틈보다 0.5 mm 앞이라 틈이 판에 막혔다).
- **③ 필드 저격수 레이저 사이트 예고 (`stepFieldSniper`, `fieldSniperFire`, `sniperLaserStep`, `planFieldSnipers`)**: 새 적 `role:"sniper"`(hp 2, 1-3부터 웨이브 2·5에 1~2명, 후반 3명). wait(낮게 대기·`coverTop=p.y+0.34`) → aim(드러나 붉은 레이저 빔을 카메라로 조준, 2.15초) → 발사(26 피해, `gun("snipe")`, 엄폐 중이면 엄폐물에 박힘) → recover. 레이저는 k(0→1)에 따라 굵기·투명도가 커지고 0.55 이후 `16+(k−0.55)*90` 위상의 스트로보로 점점 빠르게 깜빡이며 `(1, 0.42→0.08, 0.34→0.05)`로 붉게 조인다. 조준 중 저격수를 맞히면 조준 취소(`__sniperBroken++`, +150점, "조준 취소! 저격수가 숨는다/Aim broken — the sniper repositions") 후 다시 대기. 보스 저격수도 같은 `sniperLaserStep`을 써서 깜빡임이 좋아진다.
- **④ 적 수류탄·로켓 공중 요격 (`enemyShots`, `spawnEnemyNade`, `spawnEnemyRocket`, `stepEnemyShots`, `resolveEnemyShot`, `killEnemyShot`)**: 투척병(`role:"throw"`)의 `throwShot`이 예전의 평면 화살 대신 포물선 수류탄(12 피해)을 던진다. 새 적 `role:"rocket"` 로켓병(hp 2, 캠페인 index≥4 웨이브 1·4에 투척병을 교체 배치)은 직선 로켓(18 피해)을 쏜다. 둘 다 총탄이 궤적 옆(수류탄 1.35 m·로켓 1.9 m)을 지나면 공중에서 터져 무력화: `killEnemyShot` → 공중 폭발 + 반경 4.2 m 주변 적 −2 hp + 보너스(수류탄 +250·로켓 +350) + 붉은 X "요격!/INTERCEPT!" + `gun("crit")` · `__intercepts`/`__nadeIntercepts`/`__rocketIntercepts`. 놓치면 착탄해 `hurtPlayer(12/18)`(엄폐 중이면 `coverBlocked`로 무피해). 플레이어 RPG 폭발·드럼 폭발 반경 안에서도 함께 요격된다. 웨이브 종료·스테이지 정리 때 `clearEnemyShots`.
- **검증 훅**: `RAIL.blastList()`·`shootBlast(kind,tx,tz)`·`spawnBlast(kind,dist,lat)`·`blastKills()`·`boomSfxInfo()`, `shieldWeakInfo()`(기존 `shieldWorld`에 `gap/leg/gapSize/legY` 추가), `sniperInfo()`·`spawnSniper(lat,dep,aim)`·`sniperForceAim(i)`, `spawnRocket(lat,dep)`·`enemyShotsInfo()`·`spawnEnemyShot(kind)`·`shootEnemyShot()`, `aiPlan()`·`waveInfo()`·`extendWave(sec)`·`disableAlly()`, `get score`. URL 토글 `?v97sniper=0`·`?v97rocket=0` 추가.
- **검증 결과 (Playwright 헤드리스 Chromium, SwiftShader, 320×568, index·en 각각)**: JS 콘솔 오류 0건 · `__frameErr/__postErr/__railErrs` 없음.
  - 드럼통(KO/EN): `spawnBlast` 클러스터 사격 → `lastShot sort:"blast"`, booms 0→5~7 · fired 0→2~3 · 적 처치 2~4 · `__boomSfx` 2→7 · barrel 0→3~4, 가스통 사격 booms→8 · fired→4 · sfx→9. `sfx/manifest.json` explosion `[boom_1,boom_2,boom_3]` 전부 200. 스테이지 기본 배치 `blastList` 종류 `barrel·car·gas·reddrum·tank·transformer` 모두 확인.
  - 방패병(KO/EN 동일): 판 `sort:"shield"`·plateHp 6→5·hp 3 유지·"방패에 튕김!/RICOCHET!" → 틈 `sort:"foe"`·dmg 1·hp 2·`gapHits 1`·"틈샷!/GAP SHOT!"·stun 0.46 weak gap → 다리 dmg 1·hp 1·`legHits 1`·"다리 약점!/LEG SHOT!" → 머리 `head:true` dmg 2·hp −1·사망.
  - 저격수: aim 중 `laser:true` laserOp 0.46~0.57 → blink 샘플 lit/dim 모두 관측 → 발사 `__sniperShots 1`, `__sniperFireInfo {dmg:26, hpBefore:100, hpAfter:74}`(EN) → 조준 중 피격 `__sniperBroken 1`, `sState:"wait"`, 레이저 off. `aiPlan` 스테이지 9 `snipers 2/rockets 0` · 10 `snipers 2/rockets 1`.
  - 요격: 수류탄 `shootEnemyShot` → `intercepts 1/nadeIntercepts 1`·`lastIntercept {kind:"nade",bonus:250}`·score +250·label "요격!/INTERCEPT!"; 로켓병 발사(k 0.23) → `rocketIntercepts 1`·`bonus:350`·splash 1·score +350(+150); 미요격 로켓 착탄 `__lastEnemyShotHit {dmg:18, hpBefore:100, hpAfter:82}`(KO/EN).
  - 스크린샷: `/workspace/downloads/shoot-right-now-p3/` — `00-ko-blast-props`, `01-{ko,en}-reddrum-chain`, `02-{ko,en}-gas-chain`, `03-{ko,en}-shield-ricochet`, `04-{ko,en}-shield-gap-shot`, `05-{ko,en}-sniper-laser-aim`, `06-{ko,en}-nade-intercept`, `07-{ko,en}-rocket-intercept`. 리포트 `report-{ko,en}-{A,B,C,D,C2}.json`, 로그 `/workspace/work/shoot-p3-tools/`.

## v119 변경 요약 (2026-12-22, 2단계 사격 손맛 — 머즐 플래시·반동·히트마크·동적 조준선·피탄 경고·킬캠)

- **1. 총구 화염 3D (`rail.js` `makeViewRig`)**: 기존 박스 코어·halo·star 카드·additive glow에 더해, 절차적 화염 텍스처(`ctex("muzzleCone")`, 흰-노랑→주황 그라디언트에 랙 붙은 혀 모양 `destination-out` 컷)를 입힌 **열린 원뿔 `ConeGeometry(0.075, 0.36, 8, 1, true)`** 을 총구 앞에 추가. `aim` 그룹에 붙어 총별 `flashZ.c`로 위치 동기화, 사격 시 랜덤 스케일(0.85~1.25)·길이(0.9~1.35), 95ms 페이드·확장. `goldFx` 색 동기화. 짧은 순간 **포인트라이트**(`flashLight`, 16m·115ms·최대 9.2·랜덤 flicker)가 1프레임 뒤 6.08로 켜졌다가 0으로 소멸. 테스트 훅 `qualityInfo().flash.cone/coneState`, `window.__coneN`.
- **2. 총기 반동 (`fire()` / 뷰모델 갱신)**: 기존 0.05초 카메라 킥(`camKick`, 실시간 `dtReal` 감쇠)에 더해 **뷰모델 리코일 스프링 `vmKick`** 추가 — 사격 시 `0.45 + W.kick*0.55`(권총 1.0, SMG 0.75, 샷건 1.33, RPG 1.8 상한)로 총이 뒤로(+0.085·z)·아래(-0.022·y)·좌우(+0.018·side) 젖히고, 총구가 위(+0.11rad)·롤(+0.055·side)로 들리며 실시간 `dtReal*6.8`으로 복귀. 기존 `recoil` 감쇠도 프레임 상수 `-0.08`에서 `dtReal*5.0`으로 바꿔 프레임률 독립. 무기별 `W.kick` 그대로 반영. 검증: 권총 사격 직후 `camKick.kick=1·last=1·n 0→1`, 1프레임 뒤 `gunZ -0.599`(기준 -0.66, 뒤로 0.061)·`gunY -0.325`(기준 -0.306)·`aimX 0.409`, 복귀 후 `gunZ -0.66·vm 0`.
- **3. 히트마크/크리티컬 구분 (`hitMark` + CSS)**: 일반 명중 `railHit foe` = **흰 X**(36×36, 막대 4×13, `rgb(247,244,234)`), 헤드샷/약점(로터·약점·요격 등 `head`)은 `railHit head crit` = **빨간 X**(58×58, 막대 7×22, `#ff3426`=`rgb(255,52,38)`), 붉은 이중 링(`:before` 확산 `railCritRing` 0.28s, `:after`), 라벨 `HEADSHOT!` 붉은 글씨, 크로스헤어 `#railX.crit`도 빨간 펄스(카운터 `.counter`는 CSS 뒤쪽 규칙으로 금색 유지). 킬`kill`은 주황빛 붉은색 유지. 전용 사운드 `gun("crit")`·`haptic("head")`·`hitStop 0.05` 기존 경로 유지. 테스트 훅 `window.__hitMarks`, `window.__lastHitMark`(cls/size/barBg 포함), `window.__hitMarkHold`.
- **4. 동적 조준선 (`#railX` + `--cs`)**: 사격 시 `crossSpread`가 무기별로 증가(권총 4.6 · SMG 3.4 · 샷건 12 · RPG 9, 피버 ×0.7, 상한 24)하고 실시간 `exp(-dtReal*8.5)`로 수렴. CSS 변수 `--cs`(px)로 4개 막대가 위/아래/좌/우로 `translate` 됨 — 멈추면 0으로 모임. 검증: 기준 0px(모든 막대 `matrix(1,0,0,1,0,0)`) → 샷건 사격 `12px`(막대 `translateY(∓12)`·`translateX(±12)`) → 3프레임 뒤 3.35px(KO)/2.25px(EN). 테스트 훅 `RAIL.crosshairInfo()`, `window.__crosshair`, `window.__crossHold`.
- **5a. 피탄 화면 경고 (`hurtHitFx`)**: 모든 품질에서 보이도록 DOM 오버레이 **`#railHurtVig`**(가운데 투명, 가장자리 붉은 radial-gradient, `z-index 39`)를 `hurtPlayer(ctx, dmg, src)`에서 `hurtVig = 0.55 + min(0.45, dmg/28)`로 켜고 실시간 `dtReal*2.1` 감쇠. 유입원 좌표(`src`)를 넘겨 **`#railHurtDir`**(위쪽 화살표 SVG, `z-index 44`)를 카메라 전방 기준 각도로 화면 가장자리 반경 36%에 배치, `rotate(angle)`·0.9초 페이드. 호출부: 돌격병 폭발(`{x,z}`), 자폭 드론 `at`, `droneBlow` `at`, `enemyFire` 총구 `from`, `shots3` 메시 위치, 헬기 기관포 `from`, 보스 포탄 `s.mesh.position/from/to`. `RAIL.hurt(n, src)` 테스트 훅 확장. 검증: 오른쪽 9m 가상 피격 → `hurtInfo.n=1·vig=1·vigOp=0.92·dir.deg=90(x275,y284)·dirOp=1·dirDisp=block`, 2프레임 뒤 vig 0.79.
- **5b. 마지막 적/보스 킬캠 (`triggerKillCam`)**: `killPost`에서 처치 전 `livingHostiles()`를 세어 **그 적이 마지막이거나 `role==="boss"`** 이면 `killCamT=0.4`(실시간 `dtReal` 타이머), `slowmo = max(slowmo, 0.4)`, `slowK = 0.35`. 공중/장갑 보스는 `airDamage`에서 `p.isBoss || lastHostile`로 같은 트리거(헬기·APC·포병). `killCamK` 봉투(상승 20%·하강 30%)로 `aimFov()`가 최대 10% 렌즈 푸시, DOM **`#railKillCam`** 상하 8.5vh 레터박스(`i.t/i.b` 슬라이드 인)와 상단 바 안 라벨 `마지막 적`/`LAST TARGET`(영문 판) 또는 `보스 격파`/`BOSS DOWN`. 0.4초 종료 시 body 클래스 제거. 기지 방어 `survWaveClear`는 `killCamT<=0`일 때만 `slowmo`를 리셋해 킬캠이 잘리지 않게 함. 스테이지 클리어 `finish()`의 기존 1.6초 연출은 그대로. 검증: 웨이브 마지막 적 `killWave()` → `body.railKillcamOn=true`, `label="마지막 적"`(KO)/`"LAST TARGET"`(EN), `t≈0.14~0.30/0.4`, `k=1`, `slowmo=0.4`, `slowK=0.35`, 레터박스 `matrix(1,0,0,1,0,0)`, 종료 후 `on=false·body=false`. 테스트 훅 `RAIL.killCamInfo()`, `window.__killCam`, `window.__killCamHold`.
- **캐시 버스터** v120→v121 (`index.html`·`en.html`). **검증 스크립트/리포트**: `/workspace/work/shoot-p2-tools/`(`verify_feel.py`, `part1~4.py`, `feel_common.py`), 결과 `report-{ko,en}-part{1,2,3}.json`, 스크린샷 `/workspace/downloads/shoot-right-now-p2/` (`01-*muzzle-flash-3d`, `02-*hitmark-normal`, `03-*hitmark-headshot`, `04-*crosshair-spread`, `05-*hurt-vignette-arrow`, `06-*killcam-last-enemy` KO/EN).
- **검증 결과**: Playwright 헤드리스 Chromium(SwiftShader, 320×568 모바일) `index.html`·`en.html` 스테이지 1-1 실플레이 — **JS 콘솔 오류 0건**, `__frameErr/__postErr/__railErrs` 없음. 머즐·반동·히트마크(흰/빨강)·조준선 확산/수축·피탄 비네트/화살표·마지막 적 킬캠 모두 데이터·스크린샷 확인. (보스 킬캠은 코드 경로만 추가, 헤드리스 보스 아레나 실행은 호스트 메모리 압박으로 미완 — `part4.py` 준비됨.)

## v121 변경 요약 (2026-12-22, 타격감·연출 고도화 + 엄폐 템포/초반 보스 HP 개선 — PR #161)

### 1. 타격감(Juice)
- **전투 텍스트 (`floatTxt`, `comboCall`, `phaseBanner` — `rail.js`)**: 히트 지점에 떠오르는 데미지 팝업. 일반 흰색 `−1`, 헤드 골드 `−2 CRIT`, 카운터 주황 `−2 COUNTER`, 피버 연금, 약점 청록 `−5 약점`, 방어/기체 회색 `−1`. 처치 시 `+점수`가 시체 위로 상승(보스 약점 처치 +2500/+3000 포함). 플레이어 피격은 조준점 옆 빨간 `−12` + 새 `#railHurtVig` 붉은 비네트 펄스. DOM 1개/이벤트·CSS 애니메이션(`.railDmg`, 삭제 660ms)이라 WebGL 비용 없음.
- **약점 히트 마커 (`hitMark("weak")`)**: 로터(×2)·장갑차 흡기구(×5)를 기존 `head`/`kill`에서 청록 `weak` 스타일로 분리(헤드 골드·처치 적색과 색 구분). `critCross()` 크로스헤어 플래시 + 장갑 약점은 `hitStop` 0.04·`shake` 0.22.
- **콤보 게이지 업그레이드 (`drawHud` 콤보 칩)**: 8/16/24 콤보마다 등급 색(골드→주황→적), 처치마다 팝(`comboPop`, 0.22배 스케일)과 글로우, 칩 아래 2.2초 창 소진 드레인 바(`comboLeftK`). HUD 서명(`hudSignature`)에 남은 시간 1/12·팝 1/5·보스 고스트 1/100 버킷을 넣어 그릴 때만 다시 그린다. 밀스톤(5·10·16·20·25+10)에서 중앙 콜아웃 `COMBO ×N`(`.railComboCall`, 16+ hot·24+ max) + `gun("comboUp", combo)` 상승 틱(등급별 음정), 콤보 소멸/피격 시 `gun("comboBreak")`.
- **엘리트/보스 피격 무게**: `tough`·`shield`·`boss` 비살상 명중에 `hitStop` 0.03·`shake` 0.16.

### 2. 보스전·시인성
- **보스 게이지 고스트**: 피격 순간 전 체력 조각이 0.38초 유지(`bossGhostHold`) 뒤 초당 0.85로 흘러내려 실제 체력까지 따라옴(`bossGhostK`, 흰색 슬라이스 + `BOSS`/% 라벨 화이트 플래시). 새 게이지 텍스트/보스 진입 알림 없음 — 기존 HUD 카드 안에서만.
- **보스 단계 경보**: `startBoss`/`bossPhaseCheck`(2/3·1/3 증원)/`bossPhase2`(승무원 하차)에서 `gun("bossAlarm")` + `phaseBanner` — "WARNING · 2단계 · 적 증원 강하" / "최종 단계 · 전력 강하" / "BOSS · 2페이즈 · 승무원 하차"(`.railPhase`, 1.75초, 2.7초 삭제).
- **적 사격 예고 강화**: `stepPost` 글린트 빔이 마지막 28%(k>0.72)에 길어지고(최대 2.9길이) 주황백 `0xffd27a`로 달아오르며 호흡 펄스. `gun("warn", warnT)` 가 임박할수록 피치 상승(0.82~1.28×).
- **화면 흔들림 설정**: 일시정지 메뉴 칩 `🎯 화면 흔들림 켜짐/꺼짐`(`localStorage srn_shake`, 미설정 시 OS `prefers-reduced-motion` 존중). `shakeOn()` 이 false면 카메라 흔들림만 끔(피격 플래시·총 반동 킥은 유지). 짧은 화면(max-height:560px) 일시정지 카드가 4개 칩을 광고 배너 위에 모두 표시하도록 오프셋 축소.

### 3. 사운드 (`gun-sfx.js`, 모두 Web Audio 절차 합성)
- `comboUp(n)` 상승 2음 틱(콤보 등급 4단 660/784/880/1046Hz, 46ms 레이트리밋), `comboBreak()` 하강 2음, `fever()` 6음 아르페지오+저역 밀기, `bossAlarm()` 3회 톱니 경보, `hurt()` 저역 타격+노이즈. `warn(k)` 피치 인자 추가. 기존 `hit`/`kill`/`crit`/`counter`/`ting`/`siren`/`zap` 유지.
- `rail.js` `gun(name, a, b)` 가 인자를 전달. `hurtPlayer` 의 `ctx.snd("hurt")`(엔진 기본 hit)를 `gun("hurt")` 로 교체.

### 4. 엄폐 템포 개선 (사용자 피드백: "엄폐를 너무 많이 해서 1발 맞고 바로 엄폐, 지겹다")
- **적 엄폐 타이머 (`makePost`·`stepPost`)**: `fireMax` 1.5~2.2초→**2.8~3.4초**, `hideMin` 0.55~1.25초→**0.28~0.62초** + 숨은 시간 랜덤 0~1.3초→**0~0.45초**. `fire` 상태에서 점사가 끝나면(burstN≤0) 같은 노출에서 점사를 반복하지 않고 바로 `duck` 0.30초→`hidden`, 그 전에는 `aim <= 0` 가 다시 참이 돼 점사를 되풀이하거나 `fireMax` 가 짧으면 쏘지도 못하고 들어가던 버그도 정리. 한 번 나오면 조준~점사까지 2.5~3.4초 노출.
- **피격 즉시 엄폐 완화**: 비살상 명중 시 `p.state="duck"` 즉시 강제 → **같은 노출에서 `hitStreak` 3발(방패병 4발)을 버틴 뒤에만** duck, 지휘관/보스(`role boss`/`isBoss`/`commander`)는 맞아도 스스로 들어가지 않음. `hidden→peek` 마다 `hitStreak=0`. 피격 경직·넉백·헬멧 이탈·스턴 연출은 유지.
- **저격수 (`stepSniper`)**: 한 발 맞으면 즉시 조준 취소·도주(숨기 1.5~2.5초)하던 것 → 같은 노출에서 **3발(보스 4발, `sniperHits`)까지 버티고 계속 조준**, 카운트 도달 시에만 기존 "조준 취소" 연출·도주, 숨기 **0.65~1.05초**(사격 후 duck 1.5→0.9초, hop 후 0.55~1.0초). `stepSniper` 의 `hitFlash` 소비를 1회로 제한해 한 발이 여러 번 카운트되지 않게 함. `stageBossSniper` 조준 잠금 1.35→**1.75초**, 첫 노출 대기 1.6→1.0초.
- **초반 인간형 보스 HP (`STAGES.bossHp`·`ROSTER` 동기)**: 1-2 대전 저격수 34→**19**, 2-4 의정부 저격수 38→**26**, 1-5 경주 드론 지휘관 36→**30**, 2-3 서울 지휘관 52→**44**, 2-6 원산 지휘관 58→**50**. (2-5 78·3-9 140은 그대로.)
- **검증 훅**: `RAIL.settingsInfo()`, `RAIL.combatFx()`(popups/combos/bossGhost/phaseBanners), `RAIL.pacingInfo()`(적별 state/stateT/expose/hitStreak/sniperHits/fireMax/hideMin), `RAIL.bossHpInfo()`, `RAIL.coverDucks()`, `window.__lastStagger`·`__lastSniperHit`·`__sniperBroken`.
- **검증(Playwright SwiftShader, 844×390, `gfx=low`)**: 1-1·1-2 실플레이 — 헤드샷 `−2 CRIT`·처치 `+점수`·약점 `−5 약점` 팝업/`railHit.weak`/콤보 칩·드레인 바·콜아웃 `COMBO ×5 연속 처치`·피버 바·피격 `−12` 비네트·일시정지 4칩(광고 배너 비겹침, `srn_shake` true→false→true)·재시작(점수 0·HP 100·목숨 3) 확인. 1-2 보스: `bossHp 19`, 한 노출에서 4연속 명중(`sniperHits 1→2→3→4`) 후에만 도주, 숨기 ≈0.65~1.05초(게임 시간). 3-1 DMZ 엄폐 적(수류탄병 hp2): 몸통 1발 후 `state:"fire"·expose 1·hitStreak 1·ducked:false`, 다음 1발로 처치. `fireMax 2.81~3.40`·`hideMin 0.28~0.61`, 상태 추적 `fire 27프레임→duck 7→hidden 16→peek`(한 프레임 0.05초). 페이지 오류 0·404 0.
- 캐시 버스터 v122→v123 (`index.html`·`en.html`).


## v118 변경 요약 (2026-12-22, 근본 퀄리티 업그레이드 1~3번 묶음)

- **1. 화면 톤 & 마감 통일**
  - `post.js`: 기본 `TONE`/`mComp`/`mMid`를 military arcade grade로 조정(`sat 1.07→0.94`, `con 1.045→1.11`, `vig 0.26→0.29`, `bloom 0.26→0.24`, `tint` steel/olive, split-tone 시안↓·하이라이트 롤오프 `.16→.22`, `LOW_EXPOSURE 1.09→1.05`). `setTone`·품질 경로·`__tone` 호환 유지.
  - `rail.js`: `TONES` 8종(day/war/dusk/morning/overcast/snow/rain/night)과 `MOODS` 7종의 하늘·안개·조명·노출을 저채도·고대비·무거운 톤으로 재조정. `makeSkyDome` 하늘 그라디언트와 `SOL.facA/B/C` + `dressCity` 도시 틴트(중성 회색으로 34% 혼합, 0.80배)를 muted concrete/steel로. `dressStage1`·`dressCity` 배경·안개(95~400)·노출(1.02)·조명 미세 조정.
  - `engine.js`: 기본 노출 `1.15→1.08`, clearColor `0x8ec7ee→0x7f9fb7`, hemi `0.7→0.58`·amb `0.11→0.075`·key `2.05→2.18`·rim `0.7→0.56`·moon `0.18→0.15`. v117의 `shadowMap.enabled=false`·`__shadowInfo` 유지.
  - **접지 그림자 (`rail.js` `contactSetup`/`stepContactShadows`)**: 실시간 그림자가 꺼진 대신 적·아군·차량(버스·경찰차·트럭·구조차·트럭드라이버·군용트럭·포터·지프·APC·전차) 발밑에 부드러운 둥근 blob shadow. 공유 radial `contactBlob` 텍스처 + `InstancedMesh` 2개(지상 96개 dark 0.66, 공중 40개 soft 0.29)로 스테이지 전체 **2 draw call**. 헬기·드론·낙하산병은 지면에 더 작고 옅은 soft shadow(고도에 따라 축소), 차량은 월드 yaw 따라 타원 정렬. `clearStage`에서 정리, `qualityInfo().contact`·`__contactShadows`로 검증.
- **2. 파괴 범위 & 사격 타격감 강화**
  - **새 파괴물 (`rail.js` `addBreakable`/`breakableLive`/`breakIt`)**: 기존 드럼통·유리·상점 간판·나무 상자 더미 외에 **경찰 바리케이드 커버·단독 바리케이드(hp 3, 150점)**, **나무 상자 단독(woodbox, hp 2, 100점 — DMZ 3개소)**, **도로 표지판 기둥(roadsign, hp 2, 140점 — 1-1 서울역/남산)** , **돌출 간판(bladesign, hp 2, 120점 — 1-1 5개)** 을 파괴 가능하게 등록. 바리케이드가 부서지면 뒤의 적은 엄폐를 잃고(기존·향후 웨이브 모두 `coverG=null`/`coverTop` 해제) `rebuildWallBoxes()`·`breakableLive()`로 시야·레이는 살아 있는 것만 계산. 파괴된 엄폐물은 `p.coverG`참조·`zoneCull`과 어긋나지 않게 처리.
  - **3D 파편 물리 (`propDebris` + `stepChunks` 확장)**: cannon-es 없이 기존 pooled unit-box `chunks`(상한 170)에 plank/panel/rod 비정육면체 `sv` 스케일·중력 -9.8·바운스 0.34·마찰 0.64·회전·수명 페이드를 추가. wood/crate/barricade/road/blade/glass 팔레트. 표지판은 `detachFall`로 판·기둥이 실제 월드 변환으로 떨어져 회전하며 낙하.
  - **사격 타격감**: `fire()`에 0.05초 **카메라 반동 킥**(`camKick`, `camKickSide`, 실시간 `dtReal` 기준 감쇠, pitch 0.013rad·roll 0.005·y +0.007) 추가 — 히트스톱에 늘어나지 않음. 머즐 플래시에 **부드러운 additive glow plane(`flashGlow`, skyGlowTex)** 추가, flashLight 9.2·16m·115ms로 조정, halo 2.8배·star 1.25배·95/85ms 연장, `goldFx` 색 동기화. `impactBurst`에 밝은 코어·additive glow·핫 스파크 6~8개를 추가해 벽·엄폐물·적 피격이 한 박자에 읽히게.
- **3. 적 피격 연출**
  - **히트 스턴**: 적 명중 시 `p.stunT=0.30`·`p.stunMax`·`p.stunSide` 설정. `stepPost`에서 첫 0.12초는 엄폐로 바로 숙지 않고 드러난 채로 버티게 하고, `posePost`에서 `body.rotation.x -0.42·st`, `body.position.z -0.12·st`, `body.rotation.z +stunSide·0.20·st`, 루트를 카메라 반대로 0.16·st 밀고, 머리·소총·팔도 젖혀지게. 스턴 동안 적 사격 사이클이 끊긴다.
  - **헤드샷 헬멧 이탈**: Kenney 캐릭터의 모자/헬멧 박스를 `kHelmet` 그룹(폴백은 `fallbackHelmet`, 보스는 `kCap`)으로 분리해 `mergeRig`는 유지하되 `skinSoldier` 스킨 장비에서는 제외. 헤드샷 시 `detachHelmet()`이 헤드 본 월드 변환을 그대로 떼어내 장면으로 던지고 `stepHelmets(dt)`가 중력 12.5·바운스 0.36·회전으로 4.5초 날아가 착지·소멸시킨다(모자 색 파편 `voxBreak` 동반). `MS.heads`·`HEADSHOT!`·`headHit` 흐름 유지.
- **검증용 테스트 훅**: `RAIL.qualityInfo()`(contact/camKick/flash/debris/stuns/broken/errors), `RAIL.structInfo()`(종류별 파괴물·화면좌표·bbox), `RAIL.shootStruct(kind[,nth])`, `RAIL.hitStunInfo()`, `window.__flashHold`, `window.__noIntro`(인트로 스킵), `window.__railFrame`(렌더 프레임 카운터).
- **검증**: Playwright(SwiftShader, 가로/세로 모바일 비율) 스테이지 1-1·1-2·1-3 실플레이 — 콘솔 오류 0. 접지 그림자 `dark 15~16`/차량 9대(1-1)·3대(1-2), `shadowMapEnabled=false` 유지. 바리케이드·나무 상자(더미)·도로 표지판 `broken:true`, 파편 `props 3`·`chunks 54~77`. 머즐 `flashHold` 시 glow/star/light 활성·`camKick.last=1·n 1→2`. tough/방패병 헤드샷: `stuns=2`, `helmets=2`, `flyingHelmets` 상승, `stunned.stunT 0.24~0.29`·`bodyX -0.29~-0.36`·`bodyZ -0.10~-0.12`·`helmetLost:true`. 스크린샷 `/workspace/downloads/shoot-right-now-quality-up/{before,after}/`.
- 캐시 버스터 v119→v120 (`index.html`·`en.html`).

## v117 변경 요약 (2026-12-21, 전 스테이지 구조물·부양 소품 전수조사 + 떠다니는 그림자 상자 제거)

- **제보**: 1-2 대전에서 공중에 떠 보이는 T자 구조물과 허공에 뜬 녹색 탄약 상자(드럼통 옆), 화면 중앙을 따라 움직이는 사각형 그림자 경계. 사용자 지시: "그리고 저 이상한 그림자 효과는 그냥 빼" · "말도 안되는 구조물 전수조사".
- **그림자 제거 (`engine.js`)**: `renderer.shadowMap.enabled = false`, `key.castShadow = false`. `applyShadow()`는 설정 스위치 호환용으로 `__shadowInfo`만 기록(`enabled:false, map:0, type:"none"`). 프레임마다 `key.position`/`key.target`을 카메라에 맞춰 따라가며 texel 스냅하던 블록 삭제 — 태양 방향은 `key.position=(32,22,14)`·`key.target=(0,0,10)` 고정(기존 광원 방향 유지), `__mgSunDir`는 같은 식으로 계속 계산.
- **전수조사 수정 목록** (괄호 안은 stage id):
  1. **모든 스테이지 픽업**(`buildPickups`, 13~16개/스테이지): `y=1.3` 부양 → 종류별 반높이를 더한 바닥 안착 높이(`0.32 + 0.17~0.24` = 0.49~0.56), 수직 바운스 제거(회전만 유지). 1-2 드럼통 옆 녹색 탄약 상자 해결.
  2. **1-2 대전**(7) `lmMonorail`: 가이드웨이 끝이 지지대 없이 허공에 끊기고 차량은 다른 거리 50 m 밖(z=18)에 떠 있던 것 → 교각·암을 `zA`~`zB` 3개소(13 m 간격)로, 빔을 양끝 1.2 m 연장하고 완충기 추가, 차량은 빔 중심 `z=(zA+zB)/2`, 높이 9.96(가이드 상면 8.76에 몸체 하면 밀착). 사용자 스크린샷의 "T자 구조물"과 파란 차량.
  3. **1-3 대구**(8) `overpass`: 폭 34 m(±17) 단부 허공 절단·기둥 ±15가 상점 블록 속 → 상판 48 m(±24, 양쪽 건물 안까지 들어감), 기둥 ±11.8 보도 위 + 캡빔.
  4. **3-1 DMZ**(2): `makeGP` 모래주머니가 `makeSandbags`의 y=0.3과 그룹 y=0.3 이중 적용으로 30 cm 부양 → `sb.position.y=0`; `makeJeep` 바퀴·허브 y 0.66→0.38(전역 수정, 3-5 평양 jeep 포함)로 28 cm 부양 해결; GP 깃대 y 9.4→9.28(지붕 8.78에 착지); `makeBlueHall` 계단 2단·`makeFreedomHouse` 포치 바닥 부양 수정.
  5. **2-1 인천**(12) `lmSculptureS`: S자 하단 호가 기단 위 3.9 m 부양 → 하단 호 발치(3.45 m)까지 받침 기둥 2개 추가.
  6. **등대** `lmLighthouse`(1-6 강릉 21 · 1-8 부산 11 · 3-7 원산 19): 해수면(0.02) 위 28 cm 부양 → 기단을 y −0.7까지 내려 안착.
  7. **지하철 출입구** `lmSubway`(1-3 대구 8 · 1-4 광주 9): 캐노피 기둥 4개가 보도 위 18 cm 부양 → y 1.45→1.27(보도면 0.42에 착지).
  8. **3-4 남포**(20) `lmSeaLock`: 상판이 교각 캡 위 20 cm·난간이 상판 위 15 cm 부양 → 상판 y 8.2→7.8, 난간 y 9.2→8.65.
  9. **3-2 판문점**(3): MDL 데크 테이블 상판만 있고 다리가 없어 부양 → 다리 추가.
  10. **3-8 신의주**(23) `snApproach`: 강 건너 등불 창문 26개가 허공에 랜덤 배치 → 먼 반대편 6개 블록의 동쪽 벽면에 층·열 맞춰 부착; `lmTrussBridge` 교각 ±18(건물 속) → ±11.8 보도 위.
  11. **2-3 서울**(1) `makeKoreanGate` 깃발 2개가 깃대 없이 부양 → `pole=true`, 하단이 석축에 닿도록 y 조정; `towerFlag`가 벽면에서 1.1 m 부양 → 벽면 브래킷 암 추가.
  12. **3-2 판문점**(3) `peaceFlag`(평화의 집) 깃대 없이 부양 → 전용 깃대(7.4 m) 추가, 평화의 집 앞 x=9.35로 이동.
- **검증**: Playwright(SwiftShader, gfx=low)로 23개 스테이지 전부 새 브라우저에서 quick probe — `__frameErr`·`__lmErr`·`__pickupErr` 없음, `shadowMapEnabled=false`, 픽업 y 0.49~0.56, 콘솔 오류 0(1개 스테이지에서 헤드리스 AudioContext 장치 오류 1회는 환경성). 주요 스테이지 실플레이 캡처는 `/workspace/downloads/shoot-right-now-fix/shots/`.
- 캐시 버스터 v118→v119.

## v116 변경 요약 (2026-12-20, 전차 GLB 차체 투명 버그 — 클론 스킨 재결합)

- **제보**: 실기기 플레이 중 적 주력 전차의 차체가 투명하게 비치고 포탑만 떠 보임(뒤 건물·바닥이 그대로 보임).
- **원인**: `tank_quaternius_cc0.glb`는 이 게임에서 유일하게 스킨드 메시(`Tank_body` 5개 프리미티브 + `TrackMesh.R/L`, 뼈 45개 · 트랙 애니메이션)를 쓴다.
  v109 R8에서 도입한 `tpl.scene.clone(true)`(페이지당 1회 파싱 템플릿 복제)는 뼈 노드는 복제하지만, three r128의 `SkinnedMesh.copy`는
  `this.skeleton = source.skeleton`으로 **템플릿의 Skeleton을 그대로 공유**한다. 템플릿 씬은 게임 씬에 붙지 않으므로 그 뼈들의 `matrixWorld`는
  정지 상태(원점)에 머물고, 스키닝이 차체를 엉뚱한 곳으로 접어 버려 투명한 메시(포탑 `Tank_Turret`·포신 `Tank_Gun`은 스킨이 없어 정상)만 보였다.
  v109~v115(12-20 01:42 이후 라이브)에 존재하던 회귀.
- **수정**: `glbCloneScene(tplScene)` — `clone(true)` 뒤 `glbRebindSkinned(src, clone)`가 순회 순서로 템플릿 노드→클론 노드를 대응시켜,
  각 클론 SkinnedMesh의 `Skeleton`을 **클론 자신의 뼈** + 템플릿의 `boneInverses`(공유)로 다시 만들어 `bind()`한다.
  `glbTankAdd`·`glbHeliAdd`·`boomCarBuild`의 `tpl.scene.clone(true)`를 이 함수로 교체(스킨 없는 모델은 그대로 통과).
  트랙 애니메이션(`AnimationMixer(root)`)도 원래 클론 뼈를 움직이고 있었으므로 이 수정으로 다시 차체에 반영된다.
- **검증**: Playwright(SwiftShader) 1-1 보스(전차) — 수정 전 `Tank_body_*` 스켈레톤 뼈 `b0InTank:false, b0w:[0,0,0]`·차체 안 보임(포탑만 부양),
  수정 후 `b0InTank:true, b0w≈전차 위치`·차체·트랙·포탑 모두 불투명하게 정상 렌더링(콘솔 오류 0). 헬기(스킨 0)·SUV/Cybertruck(스킨 0)은 영향 없음.
- 캐시 버스터 v117→v118.

## v115 변경 요약 (2026-12-20, 안개 너머 그리기 생략 · 그림자 상자 시험)

1. **안개 컬링 `fogCull(S, cam)` (`begin`에서 `ctx.scene.onBeforeRender`로 연결)**: 선형 안개의 fog.far(+5 m)보다 경계구 전체가 먼 메시는
   어차피 순수 안개색으로만 그려지므로 6프레임마다 레이어 8(`FOG_LAYER`)로 옮겨 카메라가 안 보게 하고, 일부라도 가까워지면 즉시 원래
   마스크로 되돌림(`userData.__fogMask`). 대상: 모든 재질이 `fog:true`인 메시만 → 하늘 돔·해·배경 산(fog:false)은 절대 안 건드림.
   InstancedMesh·frustumCulled=false·1인칭 리그·다른 레이어를 쓰는 메시 제외. 레이 사거리 70 m·그림자 상자 ~30 m라 영향 없음.
   왜 카메라 far를 줄이지 않았나: 하늘 돔 반지름(3-6에서 288 m)이 안개 끝(230 m)보다 커서 하늘이 잘림.
   - 3-6(열차): 한 프레임 674 → 433(화면 쪽 524 → 280, 683개 생략), 화면 비교 동일(수평선 포함). 끄기 `?fogcull=0`, 상태 `window.__fogCull`.
2. **시험했지만 넣지 않은 것 — 그림자 상자 앞당기기·좁히기**: 상자를 시선 앞으로 40 % 밀기, mid 상자 27 → 21 m 모두 그림자 그리기 수 변화
   없음(남은 캐스터가 대부분 큰 용접·대리 메시라 어떤 상자에도 걸림, 3-1 130 vs 136). 화질만 잃어 engine.js는 원래대로 둠.
3. 비교: `?rigmerge=0&weld=0&shproxy=0&carmerge=0&skin=0&covermerge=0&fogcull=0` = v110 그리기. 캐시 버스터 v116→v117.

## v114 변경 요약 (2026-12-20, 그리기 호출 5차 — 목표 500)

1. **병사 1명 = 스킨드 메시 2개 (`skinSoldier(g)`, `kenneyPerson` 끝)**: 팔다리 6개(kMeshes)와 마디에 붙은 장비(rig-merged)를
   SkinnedMesh 2개(몸·장비)로 복사. **뼈 = 포즈 코드가 이미 움직이는 그 관절 객체들**(가중치 1, boneInverse·bindMatrix = 단위) →
   포즈·탑승·쓰러짐·클립 샘플링 코드 수정 없음. 원본 팔다리는 `SKIN_HIDE`(visible:false 재질)로 남아 레이캐스트·머리 상자·Box3·자식(모자·두건·
   지휘관 훈장·분대 안경)을 그대로 유지. 소총·kCap·nade·glint 아래 부품은 제외(따로 숨기거나 금칠함).
   - 스킨드 메시의 `material`은 setter로 자동 `skinning:true` 쌍둥이(`skinVariant`, onBeforeCompile 복사) → 사망 얼굴·지휘관 제복 교체가 그대로 동작.
   - 지오메트리가 관절 공간이라: boundingSphere는 실제 몸 기준으로 수동 지정, boundingBox는 **발밑 한 점**(Box3.setFromObject(병사) 불변), `raycast` 없음.
   - 평범한 float 버퍼만(양자화·인터리브면 예전 방식). 끄기 `?skin=0`. `u.skin` = 몸 메시, `u.kMeshes = [몸]`.
2. **엄폐물 `coverMerge(g)` (`buildCover` 끝)**: 엄폐물 안에서 재질별(평범한 색은 꼭짓점 색 하나로) 그리기용 복사본 1개, 원본은 제자리에 숨김 →
   벽 상자·걷기 차단·총알 레이·declutter가 원본을 그대로 잼(r128은 visible 무시, 코드 주석 "a hidden prop would still stop bullets").
   복사본은 빈 boundingBox·raycast 없음·noBlock이라 어떤 상자에도 안 더해짐. 엄폐물은 통째로 움직이고·숨겨지고·구역 컬링됨. `?covermerge=0`.
3. **GLB 폭발 차량**: `coverMerge(g, {replace:true})` — 타이어·트림·림·허브캡(GLB 안에 이름만 다른 같은 재질이 4벌)이 꼭짓점 색으로 한 메시.
   교체 모드라 묶인 메시가 실제 모양·박스·레이캐스트를 가짐(쏘기·레일 플래너 그대로). 4대 50 → 12.
4. **낙하산 `makeParaModel` → `mergeRig(chute)`** (28 → 재질 수), **지프·보트·열차·뗏목 탑승 리그 → `mergeRig(g)`**(핸들·총가는 그룹째 유지).
5. **조사 후 안 한 것**: 도시 외벽 텍스처 아틀라스 — 2-5 건물 재질 43개가 그림·노멀맵·색·거칠기까지 전부 달라(43개 각각 고유 조합) 효과 없음.
   용접 칸 40 m vs 100 m도 차이 미미(`?weldcell=` 시험 파라미터만 남김).
6. 비교: `?rigmerge=0&weld=0&shproxy=0&carmerge=0&skin=0&covermerge=0` = v110 그리기. 캐시 버스터 v115→v116.
7. `mergeGeos`가 이제 `color`(꼭짓점 색) 속성도 이어 붙인다(모든 조각에 있을 때).

## v113 변경 요약 (2026-12-20, 그리기 호출 4차 — 벽·드럼통·추격 스테이지)

조사 결과 2-5 도시는 "건물마다 다른 외벽 그림" 때문이 아니었다(화면 안 재질 208개 중 다수가 수십 번씩 공유).
실제로 막고 있던 세 가지를 풀었다. 텍스처 아틀라스는 필요 없어서 하지 않음.

1. **벽도 용접 (`weldPool` `__weldOk`, `weldStatic` `hidden`)**: `userData.wall` 메시는 용접 메시로 그리고, 원본은 그 자리에
   `visible=false`로 남겨 **총알·이동 충돌 몸체**로만 쓴다. r128은 레이캐스트(`$c`가 layers만 검사, Mesh.raycast는 visible 무시)와
   `Box3.setFromObject`(wallBoxes)가 visible을 보지 않으므로 탄 막힘·걷기 충돌은 그대로. 실측: 숨긴 벽 40개에 카메라→중심 레이 40/40 명중.
   `buildRailBlockers`는 용접 전에 돌아 영향 없음. 끄기 `?wallweld=0`.
2. **추격 스테이지 되돌리기 (`WELD_SRC`/`PROXY_SRC`, `unweldUnder(r)`, `vehSmash`)**: 용접·그림자 대리 메시에 들어간 각 원본의
   꼭짓점 범위를 기록. 지프·보트가 묶음 r을 밀어낼 때 `ctx.scene.attach(r)` 직전에 `unweldUnder(r)`가 r 아래 원본을 되돌려 놓고
   (숨긴 벽은 다시 보이게), 합친 메시 안의 해당 범위는 한 점으로 접어 안 그려지게 한다. 그래서 v111/112의 knockRoot 제외·
   `weldKnockGroups`는 없앰(장애물 메시 자체만 계속 제외). 시험 훅: `window.__unweldUnder(group)`, `window.__weldSrc`, `window.__weldPoolFn()`.
3. **용접 칸 16 m → 40 m (`WELD_CELL`)**: 같은 연석·기둥 재질이 거리 전체에 흩어져 칸마다 1개뿐이라 못 묶이던 것(2-5 화면 안 139개 중 133개).
4. **드럼통 `makeBarrel` → `mergeRig(g)`**: 드럼은 통째로 터지고·흔들리고·숨겨지므로 띠·테두리·뚜껑을 묶음(7 → 3). 2-5 화면 안 160여 개가 드럼 조각이었다.
5. 2-5 실측(화면 안): v112 847 → 660. 비교: `?rigmerge=0&weld=0&shproxy=0&carmerge=0` = v110 그리기. 캐시 버스터 v114→v115.

## v112 변경 요약 (2026-12-20, 그리기 호출 줄이기 3차 — 병사·오토바이·GLB 차량)

1. **병사 장비 꼭짓점 색 묶기 (`mergeRig` + `rigVcKey`/`rigVcMat`)**: 같은 마디에 달린 장비는 재질이 달라도 "색만 다른 평범한
   MeshStandard"(텍스처·발광·투명·onBeforeCompile 없음)면 꼭짓점 색으로 메시 1개에. 공유 재질은 거칠기(0.25 단위)·금속도·side로만 나뉨.
   대상 지오메트리는 코드 제작 기본형(`RIG_GEO`: Box·Cylinder·Torus·Circle·Sphere·Cone·Plane)뿐, 로드한 모델 메시는 절대 안 건드림. `?rigvc=0`.
2. **군용 오토바이 `makeMotorbike` → `mergeRig(g)`**: 67파츠 → 한 자릿수. 바퀴는 그룹째 돌고(userData.wheels), 사이드 스탠드는
   userData.stand라 따로 남음. 오토바이 탄 적 1명이 79메시였다.
3. **v110 GLB 폭발 차량 (`makeBoomCar` apply)**: 템플릿 적용 직후 `mergeStaticList([g], g)`로 재질별 묶고(18 → 재질 수),
   `localShadowProxy(g)`로 그림자를 차량의 자식 1개로. 차는 통째로만 보이고·맞고·숨겨지므로 안전. 묶인 파츠는 noBlock을 지워
   레일 플래너가 예전처럼 차를 피함. 템플릿 지오메트리는 dispose하지 않음(차량끼리 공유). `?carmerge=0`.
4. **용접 규칙 보정 (`weldPool`)**: 차가 소품을 밀어내는(vehSmash) 건 지상 추격(jeep·boat)뿐이라, 그 밖의 스테이지에선 장애물 메시 자체만
   빼고 형제는 용접. 지상 추격에선 밀려날 묶음(knockRoot) 안에서만 `weldKnockGroups()`로 묶음(장애물 메시는 noMerge로 잠시 보호 → 그대로).
5. 2-5(jeep) 실측: 화면 1,034 → 847, 그림자 424 → 255 (병사 화면 292 → 110 · 그림자 228 → 105, 차량 그림자 68 → 4).
   남은 2-5 도시 블록 ~420은 건물마다 고유 외벽 텍스처(재질 89개 중 68개가 1회용)라 아틀라스 없이는 못 묶음 — 다음 후보.
6. 비교: `?rigmerge=0&weld=0&shproxy=0&carmerge=0` = v110과 같은 그리기. 캐시 버스터 v113→v114.
7. 겹침 메모: 묶기 함수가 셋이다 — `mergeStaticList`(v77, 정적 그룹·재질별), `mergePropGroup`(v109 R2/R3, 상자·픽업),
   `mergeRig`(v111/v112, 움직이는 인물·탈것의 마디별·꼭짓점 색). 그림자 대리 메시 레이어 7은 레이캐스트(r128 `$c`가 layers 검사)와 화면 카메라에서 안 보임.

## v111 변경 요약 (2026-12-20, 그리기 호출 줄이기 2차 — 해상도 그대로)

v110(R2 상자·R3 픽업 병합) 위에 얹은 추가 묶기. 23개 스테이지 전부 오류 0, 같은 시드 비교 합계 21,242 → 17,200 (-19%).
1-1 교전 1,122 → 769. (3-9는 이동 중 측정이라 회차마다 흔들림: 재측정 968→891, 991→836.)

1. **병사 장비 `mergeRig(g)`** (`kenneyPerson`/`makeSoldier` 끝): 같은 마디(머리·몸통·소총)에 달린 코드 제작 박스
   (모자·별·파우치·총 부품)를 같은 재질끼리 메시 1개로. 모델 팔다리(kMeshes), userData로 참조되는 것(kCap·nade·muzzle 등),
   자식 있는 메시는 손대지 않음 → 포즈·사망 재질·황금 스킨·두건 그대로. `?rigmerge=0`. `window.__rigCut`.
2. **거리 소품 용접 `weldStatic()`** (`bakeStatic` 끝, 같은 320ms 정지 확인): bake가 못 묶는 1회성 박스를 같은 재질·같은
   16m 칸끼리 dress.root 공간의 메시 1개로. 제외: 차에 받혀 날아갈 묶음(vehSmash와 같은 6.5m 규칙 `knockRoot`), barrels,
   blasts(폭발 차량 포함), breakables, wall 메시 자체, BAKE_SKIP 이름, anim/keep/cloth, 반투명. `?weld=0`. `window.__weld`.
3. **그림자 대리 메시 `shadowProxy()` / `localShadowProxy(g)`**: 그림자 패스는 깊이만 그리므로, 정지한 캐스터를 24m 칸마다
   위치만 가진 메시 1개로 합쳐 **레이어 7**(`SH_LAYER`)에 둔다. 해의 그림자 카메라만 레이어 7을 보고(`shLayerOn`), 화면 카메라·
   레이캐스트는 못 본다. 원본은 색·그림자 받기 그대로, castShadow만 끔. GLB 건물은 `localShadowProxy(g)`로 **건물의 자식**으로
   붙여 숨김·이동을 따라감. `?shproxy=0`. `window.__shProxy`, `window.__shLocal`.
   - 주의: 정지물로 등록된 소품을 나중에 개별로 움직이거나 숨기려면 userData.anim 또는 keep을 달 것(안 달면 용접·대리 메시에 들어가 원래 자리에 남는다 — v110 boomCar와 같은 함정).
4. 비교: `?rigmerge=0&weld=0&shproxy=0` = v110과 같은 그리기.
5. 캐시 버스터 v112→v113.

## v110 변경 요약 (2026-12-20, 연쇄 폭발 차량 GLB 교체 · '투명 몸체에 바퀴만' 원인 수정 · 가로 무전창 겹침)

- **차가 투명해지고 바퀴만 보이던 문제 — 원인은 v67 `bakeStatic`**: 스테이지 로드 320ms 뒤 `bakeStatic()`이 같은 지오메트리·재질을 8개 이상 쓰는 메쉬를 루트 `InstancedMesh`(`bake-CylinderGeometry`·`bake-BoxGeometry`)로 빼낸다. 1-5의 상자 세단 4대가 공유하던 **바퀴 16개(0.34r)와 전조등 8개**가 차량 그룹에서 떨어져 나가 있었고, 연쇄 폭발 `boomProp()`은 차량 그룹만 `visible=false`로 숨기므로 몸체는 사라지고 바퀴만 제자리에 남았다(Playwright로 폭발 후 `bake-CylinderGeometry` cnt 16·`bake-BoxGeometry` cnt 8이 그대로 보이는 것을 확인). 차량 명중 전에도 같은 구조라 추후 이동·숨김 시 같은 증상이 재현된다.
  - **수정**: 폭발 차량 그룹에 `userData.keep=1`(+`name="boomCar"`)을 달아 베이크·병합에서 제외했다. 이제 루트에 떨어져 나가는 파츠 없이 차량이 한 그룹으로 남고, `boomProp()`이 그룹을 숨기면 통째로 사라진다. `boomProp()`은 `o.mesh.userData.boomDead=1`도 남긴다.
- **상자 세단 → 별자국 같은 출처 GLB SUV·Cybertruck (`makeBoomCar` · `models/ext/suv.glb`·`cybertruck.glb` · `models/CREDITS.md`)**:
  - 별자국(`byeoljaguk`)의 `car/suv.glb`(35,368 tris, WebP 텍스처 3장)·`truck/cybertruck.glb`(19,268 tris)와 같은 출처(**CT Mobolaji, via poly.pizza, CC BY 4.0** — 두 프로젝트 `CREDITS.md`에 명시, 사전 승인 불필요). 원본은 Draco 압축(`KHR_draco_mesh_compression`)이라 shoot의 r128 GLTFLoader로는 디코더 없이 못 읽으므로, **압축만 풀어**(텍스처·재질·노드 계층 그대로) `models/ext/`에 동봉했다 → `shoot-right-now/models/ext/suv.glb`(1,280,040 B)·`cybertruck.glb`(997,488 B). 런타임 Draco 디코더·워커 없음.
  - `makeBoomCar()`는 v109 `glbTemplate`(페이지당 1회 동기 XHR + `GLTFLoader.parse`, 템플릿 캐시)의 `tpl.scene.clone(true)`로 지오메트리·재질·텍스처를 차량끼리 공유한다. 배치는 `paint 2(빨강)→suv`, `paint 3(회색)→cybertruck`로 **웨이브마다 번갈아 섞인다**(1-5: SUV 2대 + Cybertruck 2대, 1-1·2-1 2대, 1-6 3대, 2-2 4대).
  - 스케일·정렬: 모델 AABB를 차체 중심·밑면(0)으로 정렬하고 길이(z)를 SUV 4.65m·Cybertruck 4.6m로 맞춘 뒤 그룹 `y=0.3`(차 바퀴가 지면에 닿음, 1-5 `bbMinY=0.3`, SUV `bbMaxY=2.12`). SUV 원래 길이 4.648m라 스케일 1.
  - 재질은 `boomCarFixMat()`로 `transparent=false·opacity=1·depthWrite=true·alphaTest=0` 고정(공유 재질당 1회). 템플릿이 도착하면 `renderer.compile(scene,camera)`를 한 번 돌려 로딩 중에 프로그램·텍스처를 깨워 둔다(`__boomCarWarm`, 1-5에서 4회). GLB가 없는 기기·옛 캐시에서는 예전 상자 세단이 **같은 그룹 안**에 폴백으로 남는다(그 상자들도 함께 숨는다).
  - **실측(Playwright Chromium SwiftShader, 1-5)**: 4대 전부 `boomcar_suv/boomcar_cybertruck` 로드(`__glbState` ok, `__boomCar.built=4, failed=0, box=0`), 차량 4대가 쓰는 고유 지오메트리 34·재질 25(공유됨), 베이크된 바퀴 0. 연쇄 폭발(`RAIL.blastAt`) 뒤 차량·변압기 모두 `dead`, 차량 그룹 `visible=false`, 남은 바퀴 0·콘솔 오류 0. 같은 화면(웨이브4 홀드)에서 차량이 쓰는 그리기 호출 +29(193 vs 164)·삼각형 +38,192. 1-1·2-1·1-6·2-2에서도 built 2~4·failed 0·오류 0.
- **가로 화면 무전창(#railRadio)이 하단 오른쪽 버튼을 덮던 문제 (`rail.js` CSS)**: 버튼 줄 왼쪽 끝은 오른쪽 여백 `max(14px,safe) + 148px(스왑 여백) + 112px(스왑 카드 폭) = +274px`인데 무전창 오른쪽 여백은 `+166px`이라 640~1024px 가로에서 `#railSwap`·`#railNade`·`#railReload`와 겹쳤다. 오른쪽 여백을 **+276px**(16px 간격)로 늘리고 `--native-inset-left/right`도 반영했다. ≥1160px는 예전처럼 화면 가운데(우 여백 166px, 스왑 카드와 ≥50px), 621~760px 가로는 글자를 12.5px로 줄여 무전창 높이를 억제(640×295에서 상단이 조준점 y=147보다 아래 y=159~180). ≤620px는 기존대로 상단.
  - **실측**(`getBoundingClientRect` 교차): 640×295·844×390·960×540·1024×600·1280×800·390×844 모두 무전창×`#railSwap`/`#railNade`/`#railReload`/`#railPause` 교차 면적 **0**; `.railHold`(107×44)·`.railCov` 칩과 버튼 교차 **0**, 무전창 교차 **0**.
- 캐시 버스터 v111→v112 (`index.html`·`en.html` 8개 스크립트). `HANDOFF.md` 이 절 추가.
- **검증 스크린샷**: `/workspace/downloads/shoot-v110-car-hud/` (`v110_land_640x295_radio.png`·`v110_land_640x295_car0..3.png`·`v110_land_640x295_after_blast.png`·`v110_land_960x540_radio.png`·`v110_land_1024x600_radio.png`·`v110_land_844x390_radio.png`·`v110_land_1280x800_radio.png`·`v110_port_390x844_radio.png`·`v110_port_390x844_car0..3.png`).
- **남은 것**: 실기기(안드로이드) GPU에서의 차량 4대 드로우/발열은 미실측(헤드리스 SwiftShader 한계). 새 캐시 버스터로 첫 로드 시 GLB 2.3MB 추가 다운로드.

## v109 변경 요약 (2026-12-19, 성능 대책 R1·R2·R3·R9·R11·R8 — 해상도 유지)

2026-12-19 전수 진단(`shoot-perf-audit-2026-12-19/REPORT.md`)의 대책 중 **R1+R2 · R3 · R9 · R11 · R8**을 구현했다. 해상도(render scale·`setPixelRatio`·`?gfx=` 품질·그림자 티어·`engine.js` 해상도 설정)는 어느 것도 바꾸지 않았다. 게임플레이·밸런스·사운드·조작·적 AI 변경 없음(`rail.js` + 이 문서 + 캐시 버스터만).

- **R1 스테이지 잔재 정리 (`clearStage`·`begin`·`addWaveCrates`·`endWave`)**: 웨이브 상자 더미(`crateCover`)가 `ctx.scene`에 직접 붙어 `clearStage()`가 거두지 못해 스테이지 안(웨이브마다 2더미)·스테이지 사이(같은 스테이지 재방문 시 호출 +200, geo 1,685→2,432)에 쌓이던 것을 스테이지 전용 `stageCrates` 루트(`crateRoot`)로 옮기고 `clearStage()`에서 remove+`disposeGeo`+목록(`crateGroups`)·참조(`breakables`·`p.crate`) 해제. 함께 거둔다: 차량 웨이브의 트럭(`p.car.g`, 씬 직속)·충전 중 탱크의 포구 글로우(`p.glow`)·보스 포탄(`clearBossShots`), `endWave`의 포스트 메시(`disposeGeo`), `bakeStatic`이 병합 뒤 버리는 원본 박스 지오메트리. `menuClear()`(타이틀 복귀)도 같은 `clearStage` 경로.
- **R2 상자 더미 병합 + 42 m 존 컬링 (`crateCover`, `mergePropGroup`, `frame`)**: 더미 1개 = 상자 3개 × 13파츠 = 39회(그림자 포함 78회) → `mergePropGroup()`으로 재질별(wood·woodDark·steel) 3메시로 병합(그림자 포함 6회, −92%). 재질·`castShadow/receiveShadow`·`p.coverTop/coverCX/CZ`·`crateInfo()/crateSpots()` 그대로. `covers-w*`와 같은 42 m 존 컬링을 `crateGroups`에 적용하고, 부서진 더미(`userData.broken`)는 컬링이 되살리지 않는다. 파괴는 그룹 `visible=false`라 병합 무해(실측 3발: hp 3→0, +150, 노출 1, `crateSpots` 2→1).
- **R3 픽업 병합 + 30 m 거리 컬링 (`makePickup`, `frame`, `buildPickups`)**: 픽업 1개(3~13메시)를 같은 `mergePropGroup()`으로 재질별 3~4메시로 병합(그룹 회전·보빙·줍기 판정 유지)하고, 카메라 30 m 밖 픽업은 `visible=false`(1-1: 16개 중 6개만 그림). `shootRay`의 소유 목록·조준 보정은 `visible`인 픽업만 본다. `pickupSpots()`에 `visible` 추가.
- **R9 초상화 프리렌더 (`MGAvatar`, `storyArt`, `storyOpen`, `bark`, `loadKCH`)**: 보조 WebGLRenderer(240×300)는 부팅 시 1개만 생성(`MGAvatar.boot`)해 재사용. `MGAvatar.bust(spec, who)`는 캐스트 id(`who`)를 캐시 키로 쓰고(`byWho`), 스테이지 로딩(`begin`→`prewarmStage`)에서 cast 전원(me·kang·park·kim·cha·civ·civ2)의 bust를 미리 렌더(부팅 때 `cmd`·플레이어 유니폼 텍스처도 미리 요청). 전투 중 무전 `bark`·스토리(`storyOpen`/`storyNext`)는 캐시 히트만 — 실측 전투 중 WebGL 컨텍스트 추가 0, `toDataURL` 0회(`__ctxCalls` 2 유지, `__toDataURLCalls` 8·`__avatarRenders` 8 고정). 한·영 공용 캐시라 이름 혼동 없음.
- **R11 `warmCompile` 로딩 안으로 (`warmCompileNow`, `warmRenderStage`, `begin`)**: 진입 3.6초 뒤 `renderer.compile(scene,camera)`(프로그램 +10~19)를 없애고 `begin()` 끝, 첫 프레임 전에 `renderer.compile()` + 실제 `MGPost.render()` 1회를 수행한다. compile()만으로는 mid 경로(씬을 렌더 타깃에 그림)·그림자 depth·후처리 패스 프로그램이 모자라 첫 프레임에 ~27개가 더 생기는 것을 실측으로 확인해 같은 체인을 한 번 통과시킨다(`__warmCompileLog` phase=intro, `__warmRender`=1). `?warm=0` 유지. 진입 3.6초 구간 프로그램 급증 소멸(스테이지 6·12 등 `warm` 2→1, 최대 1프레임 증가 ≤5, JS 최대 6,887/8,078 ms → 14/31 ms).
- **R8 보스 자산 선생성 (`glbTemplate`, `glbFetchSync`, `prewarmStage`, `warmBossModel`, `glbTankAdd`, `glbHeliAdd`)**: GLB를 페이지당 1회 템플릿으로 받아 파싱해 두고(http에서는 동기 XHR + `GLTFLoader.parse`로 마이크로태스크 안에 완료, 그 밖은 기존 비동기 `glbLoad` 폴백) 인스턴스는 `tpl.scene.clone(true)`(지오메트리 공유)만 한다. `begin()` 로딩 때 `stage2Mats()`(bluePanelTex 등), 스테이지가 쓸 탱크/헬기 템플릿(보스 종류·`armorWave`/`armorTank`·웨이브 공중 heli·`chase:"heli"`·기지 방어에서 판정)과 숨은 완성 인스턴스 1개를 컴파일해 두고, 보스 등장 프레임은 클론·배치만. GLB 도착 시의 `warmCompile(0)` 제거. 실측 보스 등장 프레임: 1-1 dt 7,133→1,431 ms(gameMs 6,887→14), 2-1(헬기) dt 9,049→4,296 ms(gameMs 8,078→31). `stage2Mats` 텍스처 7,458 ms(SW)도 로딩으로 이동. **`bossPhase2`(~13201)는 건드리지 않았다**(2페이즈 겹침 그대로).
- **실측 (Playwright Chromium SwiftShader, 195×422, `?gfx=mid`, 신선한 페이지; baseline=REPORT 표·`h_clean_*`, final=v109 `h_final_*`)**: 교전(웨이브1 홀드, 그림자 갱신 프레임) 그리기 호출 1-1 1,296→1,142 · 2-4 1,111→904 · 3-1 1,479→1,283 · 3-3 1,186→1,005 · 3-5 1,220→998 · 2-1 808→646(−154~−222); 장면 호출 −87~−130, 그림자 −29~−104, 삼각형 비슷. JS `RAIL.frame` 교전 최대 6,887→14 / 8,078→31 / 나머지 ≤22 ms. 재방문(6→7→8→6): crate 그룹 2→2(6메시), 호출 1,086→1,079, geo 1,577→1,545(베이스라인 +200/+747 없음). tex·prog는 전역 텍스처/머티리얼 캐시(T10/R10, 이번 범위 밖)로 여전히 증가. SwiftShader ms·FPS는 실기기 성능이 아니다(실기기 GPU·발열·30분 안정성 미검증). 콘솔·페이지 오류 0건.
- 검증 스크린샷: `/workspace/downloads/shoot-v109-perf/` (`before_*`/`after_*`: 스토리 초상화·1-1 웨이브(상자·픽업)·1-1 보스+무전 초상화·2-1 헬기 보스).
- 캐시 버스터: `index.html`(?v=110)·`en.html`(?v=108) 불일치를 정리해 두 파일 8개 스크립트 모두 `?v=111` 통일(`vendor/GLTFLoader.js?v=1` 유지).

## v108 변경 요약 (2026-12-19, 소총·헬기 '투명 파츠' 수정 · 성능 진단)

- **소총 뷰모델 중간이 비어 보이던 문제 (`rail.js` `glbRifleAdd` · `stripPedestal`)**: 3DAssets 루트 소총은 받침대 위에 누운 모델인데, 재질마다 메시 하나라 `loot-assault-rifle-rare_0`(gunmetal)에 **받침대 원판과 총몸(리시버·총열 덮개·총열)이 함께** 들어 있다. v91부터 `_0`·`_1`을 통째로 지워 총몸이 사라지고 손잡이·총구만 떠 있었다. 이제 `_1`(등급 링)만 지우고, `_0`은 모델 직립 공간(노드 행렬 적용, 양자화 정수 ×1/32767)에서 **높이 하위 20%에 꼭짓점이 하나라도 닿는 삼각형(원판 160개)** 만 뺀다. 
  - 함정 3개: (1) 노드에 회전이 있어 메시 로컬 y 는 위가 아님 → 루트 공간으로 변환. (2) 양자화 속성이 **인터리브**(glTF byteStride)라 r128 `toNonIndexed()`가 엉뚱하게 복사(삼각형이 흩어짐)하고 `normalized`도 잃음 → 직접 `getX/Y/Z`로 압축하고 `normalized` 유지. (3) r128 `computeBoundingBox()`가 정수 그대로 재서 ×32767 → 경계상자·구에 ×1/32767.
  - 확인: 원판 제거 후 총 전체가 이어짐(측면·위 직교 렌더), 인게임 1-4 뷰모델 캡처, `window.__rifleStrip`=160.
- **헬기 꼬리가 떠 보이던 문제 (`glbHeliAdd`)**: 3DAssets 다용도 헬기 원본에 **꼬리 붐이 없음**(동체 끝 z −1.5, 꼬리날개 시작 z −3.46, 사이 2 m 빈칸 — 양면 렌더로도 없음 확인). `utility-helicopter_0` 형제로 올리브 재질 원뿔대 붐(반지름 0.30→0.15, 양끝 살짝 겹침) `heli-tail-boom` 추가. 3면 렌더로 확인.
- **작은 그림자 캐스터 정리**: 스테이지 로드 때 반지름 0.2 m 미만 메시는 `castShadow=false`(받기는 유지, 병합 파츠·`userData.keepShadow` 제외). 1-1 로드 시점 약 50개. `window.__tinyCasters`.
- **성능 진단 (아직 미해결, 다음 작업 후보)**: 1-1 mid 한 프레임 그리기 호출 ~1,300 (화면 안 메시 ~750 + 그림자 패스 ~550), 삼각형 ~21만. 휴대폰 권장치(300~500)의 3배 안팎. v98~v107 사이 회귀가 아니라 누적(v104 대비 v107 CPU 프로파일 거의 같음, JS는 1~2%, 나머지 GPU). 큰 몫: 적 병사 1명당 20~40 파츠, 엄폐 상자 1개당 13 파츠, GLB 건물 병합 후에도 34 파츠, `covers-w*`. 해법 후보: 적·상자 파츠를 재질별 InstancedMesh/병합, GLB 건물 텍스처 재질 병합, 먼 그림자 캐스터 컷. 해상도는 낮추지 않음(소유자 규칙).
- 캐시 버스터 v107→v108 (`index.html`·`en.html` 8개 스크립트).

## v107 변경 요약 (2026-12-19, BGM 업그레이드 + 인게임 HUD 리뉴얼 · low 그래픽 밝기 보정)

- **BGM (`gun-sfx.js` — 절차 합성, 샘플·외부 코드 없음)**:
  - 10개 지역 테마(`seoul` · `fall` · `retreat` · `heritage` · `perimeter` · `landing` · `dmz` · `summit` · `pyongyang` · `paektu`)를 **8소절(128스텝) 루프**로 다시 작곡하고, 곡마다 8마디 코드 진행(`roots` + `q` 품질)을 따라가는 레이어를 얹었다: 서브 사인+필터드 사우 베이스, 바 코드를 따라 붙는 디튠 패드, 코드톤 아르페지오(8분/16분), 코드 루트 기준 **스케일 도수로 쓴 2마디 리드 멜로디**(코드가 바뀌어도 협화음 유지), 킷별 드럼(킥·스네어+고스트·하이햇·오픈햇·림·탐·크래시·필). 테마별 **BPM·키·진행·베이스 그루브·드럼 킷·리드 음색(saw/sq/tri/bell)·패드·아르페지오**가 모두 다르다.
  - **보스 변주**: 템포 상승(+14 BPM 또는 ×1.12 상한), 16분 하이햇, 추가 킥(3·6·11·14), 고스트 스네어, 다운비트 저역 브라스 스탭, 2배속 아르페지오, 리드 한 옥타브 아래 중복.
  - **타이틀/메뉴 전용 테마 `title`**: 94 BPM, Em–Cmaj7–G–D–Em–Cmaj7–Am–Bm7, 따뜻한 패드 + 틴(tine) 아르페지오/모티프 + 소프트 킥·림·햇. `engine.js`의 `titleMusic()`이 타이틀 상태에서 시작하고(`gun-sfx.js`가 뒤에 로드되므로 `tick` 첫 프레임에서 1회 기동), `toTitle()` 복귀·소리 켜기에서 다시 걸린다. 스테이지 진입 시 `song(stage)` → `bgm(true,false)`로 자연스럽게 교체.
  - **버스·밸런스**: 전용 `SEQ.bus → DynamicsCompressor(-18 dB, 4.5:1) → 소프트클립 WaveShaper(tanh) → 마스터 게인 0.62(페이드) → Analyser → 출력`. 리드·아르페지오·패드·브라스는 템포 동기(3스텝) 딜레이 센드. 노이즈 버퍼는 1개만 만들어 재사용.
  - **연동**: `bgm(false)`는 일시정지·메뉴 복귀·소리 끄기·결과에서 마스터를 페이드아웃하고 스케줄러를 멈춘다. `GunSFX.menu(on)` · `GunSFX.bgmLevel()`(실효 피크·RMS·song·state) 테스트 훅 추가. `SFX.isOn`(소리 스위치) 존중.
  - 실측(Playwright SwiftShader + `--autoplay-policy=no-user-gesture-required`, 390×844): 10곡 + 보스 + 타이틀 모두 출력 RMS 평균 0.065~0.146, 피크 최대 0.60(클리핑 없음). 템포 실측(스텝/초) seoul 9.13(138 BPM≈9.2) · fall 7.47(116≈7.73) · paektu 9.92(148≈9.87), 보스 seoul 10.75. 소리 끄기 → `on:false`·RMS 0, 켜기 → 타이틀 재개, 일시정지 → 정지, 계속하기 → 재개 확인.
- **인게임 HUD (`rail.js` `drawHud` 재작성 + 글래스 키트)**:
  - **상단**: 좌측 SCORE·목숨 ×n·HP 바(+SHIELD 바, 기지 방어는 WALL·업그레이드 수) 카드와 **COMBO** 골드 필 / 중앙 TIME `m:ss`(30초 이하 적색, 기지 방어는 WAVE) 카드와 **BOSS** 게이지 카드 / 우측 STAGE·ZONE 카드(일시정지 버튼 바로 위, 버튼과 같은 safe-area 기준선에 정렬).
  - **하단 좌측**: 탄약 로드아웃 카드 — 무기 라벨·큰 탄 수(5발 이하 적색)·탄환 핍·난이도/연습/이어하기 표시·수류탄 수·GOLD 배지. 기지 방어에서는 포탑/포격 버튼 위로 자동 이동.
  - **하단 우측(DOM)**: `#railReload`(캡션 **재장전·엄폐**, 탭 재장전 / 길게 엄폐, aria-label 갱신) · `#railNade`(수류탄) · `#railSwap` **2슬롯 카드**(현재 ⇄ 다음 + 다음 총 잔탄 배지) · `#railPause` 모두 **딥그린·골드 글래스**(v106 타이틀/일시정지와 같은 팔레트·골드 헤어라인·상단 하이라이트). `#railPause` top 오프셋(50/62/76px, 700/1100px 브레이크포인트)을 `drawHud`가 읽어 상단 패널 높이를 맞춘다.
  - **안전 여백**: 패널 위치를 DOM 버튼의 `getBoundingClientRect()`에서 계산해 390×844 · 844×390 · 1280×800과 노치/내비게이션 바 인셋에서 버튼·패널이 겹치지 않는다. 좁은 화면(≤320px)에서는 로드아웃 카드를 버튼 위로 올린다. `#railRadio`(≤620px)와 `#railTut` 상단 위치를 새 상단 패널 아래(112px)로 조정.
  - `hudSignature`에 `HPMAX`·`clipMax` 추가(HP 상한·탄창 변화도 다시 그림). 픽셀 5×7 비트맵 폰트 대신 시스템 산세리프/모노 타이포(`hudFont`), 둥근 모서리는 `hRound`(구형 브라우저 호환), 바는 `hBar`.
- **low 그래픽 밝기 보정 (`post.js`)**: `?gfx=low`는 등급 패스 없이 바로 그려 미드/하이보다 어둡게 보이던 문제(갤러리 썸네일 촬영 보고). low 직접 렌더에만 노출을 `LOW_EXPOSURE = 1.09`배로 올리고(동일 ACES 톤맵, 추가 패스 0) 렌더 후 원복. 실측(390×844): 낮 스테이지 2-3 평균 휘도 low 133.5→137.4, 밤 스테이지 1-7 low 41.8 vs mid 33.8(밤에서 저노출 보정이 더 크게 작동).
- 캐시 버스터 v106→v107 (`index.html`·`en.html` 8개 스크립트). `HANDOFF.md` 이 절 추가.
- **검증** (2026-12-19, Playwright Chromium SwiftShader): 390×844 한·영 전투 HUD(2슬롯 스왑·엄폐 홀드·`?gfx=low`·밤·기지 방어·보스 게이지), 844×390, 1280×800, 타이틀·일시정지, 콘솔·페이지 오류 0건, `__frameErr`·`__bgmErr` 없음. 스크린샷 `/workspace/downloads/shoot-v107-hud-bgm/`.

## v106 변경 요약 (2026-12-19, 타이틀·일시정지 메뉴 리뉴얼 — 라이브 3D 배경 + 글래스 UI)

- **배경 (`engine.js` `TitleBg`)**: 타이틀 뒤 캔버스가 빈 하늘(clear color)이었고 `#mgTitle`이 어두운 단색 그라데이션으로 덮고 있던 것을, 타이틀 상태에서만 그리는 가벼운 **3D 블록 도시 노을 디오라마**로 바꿨다.
  - 하늘 돔(512² 캔버스 텍스처: 밤 청록 → 지평선 호박색 + 낮은 해 + 별·구름 띠), `InstancedMesh` 블록 타워 3군(먼 스카이라인 96 · 좌우 캐년 128 · 근경 26, 창문 캔버스 텍스처 + 인스턴스 색조), 옥상 항공등·거리 불빛·떠다니는 불티(`Points` + 라운드 도트 텍스처), 먼 지평선의 수색등 빔 2개.
  - 타이틀 카메라가 천천히 흔들리며(±3m) 도시를 훑고, 약 30 fps로만 그린다(`tick`에서 `state.mode === "title" && TitleBg.active()`일 때만 스텝·렌더). 미션 중에는 씬에서 빠져 비용 0. `prefers-reduced-motion`이면 정지 포즈.
  - `play()`에서 `TitleBg.hide()`, `toTitle()`에서 `window.RAIL.menuClear()`(지난 무대 `clearStage`) 후 `TitleBg.show()` — 스테이지를 마치고 돌아와도 타이틀 배경이 다시 나온다. show/hide가 `scene.background`·`scene.fog`·clear color를 정리한다.
- **타이틀 (`index.html`·`en.html`·`profile.js`)**:
  - `#mgTitle`의 불투명 배경을 지우고 `.tBg` 레이어(위·아래 시네마틱 스크림 + 비네트 + 미세 스캔라인 + 지평선 글로우)만 남겨 3D 도시가 비치게 했다. 스플래시 배경도 같은 팔레트로 맞췄다.
  - 히어로: 원형 별 엠블럼 배지 → 키커 → 골드 그라데이션 타이틀(`h1`, `background-clip:text`) → 부제. 이어서 주요 CTA(`#mgGo`, 22px 라운드 + 골드 링) → 보조 모드(`#mgSurv` 기지 방어 · **`#mgOps` 작전 선택** — 누르면 `#mgMissions`로 스크롤) → 랭크 카드 → 모드/난이도 세그먼트(`.mSeg.mode`/`.diff`) → 병사·출석·보급소·스토리·훈장실·오늘의 작전·오늘의 임무 → 미션 패널(`#mgMissions` 글래스 시트).
  - 하단 설정 칩: `#mgSound`(소리) · `#mgGfx`(그래픽) · **`#mgHap`(진동, `srn_haptics` — 일시정지 메뉴와 같은 키)** + `platform.js`의 설정 기어가 `.mIcons`에 붙는다. 칩은 라벨을 보이는 알약형.
  - 2단 배치: `@media (min-width:900px), (orientation:landscape) and (max-height:600px)`에서 좌측 메뉴 / 우측 미션 패널. 세로 390px·태블릿 768px·데스크톱 1280px·가로 844×390에서 확인.
- **일시정지 (`rail.js` `#railPauseMenu`)**: 딥그린 글래스 카드(`.pc`, 26px 라운드 · 상단 골드 라인 · 최대 높이 스크롤)로 재구성. 계속하기(주 버튼) → `.menu`(처음부터 다시·스토리 다시 보기·메뉴로 돌아가기) → `.chips`(소리·그래픽·진동 알약) → 점수·HP·목숨. 짧은 화면(≤560px)에서는 2열 메뉴·`tip` 숨김. 배경은 `blur(10px)` 스크림.
- 캐시 버스터 v105→v106 (`index.html`·`en.html` 8개 스크립트).
- **검증** (2026-12-19, Playwright Chromium SwiftShader): 390×844 한·영, 태블릿 768×1024, 데스크톱 1280×800, 가로 844×390 타이틀 + 일시정지(한·영·가로), `#mgOps` 스크롤 · 진동 칩 토글 · 일시정지에서 그래픽/진동 순환 · 메뉴로 돌아가기 → 타이틀 3D 배경 복귀(`__titleBg.on=true`) → 재출격 정상. 콘솔·페이지 오류 0건, `__titleBgErr`/`__menuClearErr` 없음. 스크린샷: `/workspace/downloads/shoot-v106-menu/`.

## v105 변경 요약 (2026-12-19, 그래픽 '중간' 프리셋 추가 · '높음' 허연 화면 수정)

- **증상**: 그래픽 높음(`?gfx=high`) 화면이 허옇게 뜨는 문제. v90에서 블룸 임계값 `thr`을 0.90으로 낮춘 값(luma + 0.35×최대 채널 지표라 하늘·건물·옷까지 걸린다)과 블룸 강도 0.58~0.86, 에어리얼 포그 `fogK` 0.17, 태양 광선 `FX.rays` 0.6, `polishScene`의 `envMapIntensity` ×1.3+0.04가 겹쳐 화면 전체에 하얀 막이 덮였다.
- **높음(high) 수정 (`post.js` · `rail.js`)**:
  - `mBright` 임계값 `thr` 0.90 → **1.20** — 눈·램프·총구 화염·폭발만 블룸.
  - `TONE`/`TONES` 블룸 0.6·0.58~0.86 → **0.26·0.24~0.35**, 전투 톤 가산 0.08→0.04. `mComp` 3단 블룸 합산 가중치 합 1.52 → **0.88** (0.46 / 0.26 / 0.16).
  - `FX.rays`·`TONE.rays` 0.6·0.55 → **0.20**, `fogK` 0.17 → **0.05**, `polishScene`의 `envMapIntensity` ×1.3+0.04(상한 1.25) → **×1.08+0.02(상한 1.1)**.
  - 실측(390×844, 스테이지 2-3 낮): 장면 평균 휘도 0.564→0.540, 95% 분위 0.913→0.874, 휘도 0.9 초과 픽셀 5.94%→2.10%, 평균 채도 0.261→0.298. 밤·노을 무드도 정상.
- **'중간(mid)' 프리셋 (`post.js`)**:
  - `pref`·`level`에 `"mid"` 추가 — `?gfx=high|mid|low|auto`, `localStorage mgGfx` 저장. 버튼 순환 순서 auto → high → mid → low.
  - **auto 기본값이 mid**: auto는 mid로 시작하고, 90프레임 평균이 25 ms(40fps 미만)를 **2회 연속** 넘기면 low로 강등한다.
  - **mid 렌더**: 씬을 일반(비-MSAA) 풀해상도 타깃 `rtM`에 한 번 그린 뒤 **단일 경량 패스** `mMid`(FXAA-lite · 약한 언샤프 선명도 · 무드 색감 · 비네트 · 피격 펄스)만 합성한다. AO 깊이 프리패스(2차 씬 렌더)+16탭 AO, 36탭 선샤프트(`mRays`), 3단 와이드 블룸, 에어리얼 포그(`fogK`), 색수차·필름그레인은 모두 끈다. 4x MSAA 렌더 타깃도 쓰지 않는다. 고품질 리소스는 high를 고를 때만 지연 생성한다.
  - 실측 1프레임 비용(`renderer.info`, 같은 장면): high 그리기 호출 **1443**·삼각형 **278,658** → mid **717**·**139,320**(AO 깊이 프리패스가 사라져 씬을 절반만 그림), low 729·129,878.
- **그림자·버튼 (`engine.js` · `rail.js`)**:
  - `pickShadow()`: `MGPost.quality === "mid"`면 기기와 관계없이 그림자 **mid(1024 PCF)**.
  - 타이틀 `#mgGfx`와 일시정지 메뉴 `data-a="gfx"` 모두 4단계 순환 + 한/영 라벨(`그래픽 중간` / `Graphics: mid`, auto는 `그래픽 자동 · 중간` / `Graphics: auto · mid`).
- 캐시 버스터 v104→v105 (`index.html`·`en.html` 8개 스크립트). `HANDOFF.md` 이 절 추가.
- **검증** (2026-12-19, Playwright Chromium SwiftShader 390×844 모바일, `__noStory`, `srn_tut=1`): 고/중/저/자동 첫 웨이브 스크린샷, 콘솔·페이지 오류 0건, `__postErr`·`__frameErr` 없음. 타이틀·일시정지 버튼 순환 auto→high→mid→low→auto(한·영), auto는 90프레임 30 ms 1회엔 mid 유지·2회 연속이면 low(`__postAuto="low@30.0"`). mid 품질에서 그림자 mid(1024 PCF) 확인. 스크린샷 `/workspace/downloads/shoot-v102-gfx/` (비교 전 `/workspace/downloads/shoot-v102-gfx-before/`).

## v104 변경 요약 (2026-12-18, 난이도 글자가 무기 교체 칩에 가림)

- **문제**: HUD 오른쪽 아래 난이도 글자(NORMAL·PRACTICE·CONTINUE n)가 v96 에서 생긴 무기 교체 칩(`#railSwap`, 오른쪽 148~260px) 바로 밑에 그려져 화면 크기와 상관없이 반쯤 가려졌다.
- **수정**: `drawHud` 가 칩이 보이면 칩 바로 위, 칩 오른쪽 끝에 맞춰 글자를 그린다(칩이 없으면 예전 자리). 칩이 나타나거나 움직이면 다시 그리도록 `hudSignature` 에 `swapSig()`(칩 위치) 추가. 고정 배치 요소는 `offsetParent` 가 null 이라 `getClientRects().length` 로 보임 여부를 잰다.
- **검증(WebKit)**: 400×800 세로, 900×500 가로, 800×1000 태블릿(v103 대비값 켜짐)에서 글자가 칩 위에 온전히 보임. 프레임 오류 0.
- 캐시 버스터 v103→v104.

## v103 변경 요약 (2026-12-18, 옛 안드로이드 시스템 바 가림 대비)

- **계기**: 별자국이 옛 삼성 태블릿(하단 작업 표시줄)에서 아래 버튼이 바에 가리고 위 글자가 상태 표시줄과 겹쳤다. 앱이 화면 끝까지(edge-to-edge) 그리는데 옛 WebView 는 `env(safe-area-inset-*)` 를 0 으로 준다. 이 게임도 앱 1.0.7 처럼 WebView 를 바 안쪽에 두지 않은 빌드라면 같은 일이 생긴다(1.0.8 의 `webWrap` 패딩 빌드는 해당 없음).
- **공통 변수**: `index.html`·`en.html` 의 `:root` 에 `--sat`/`--sab` = `max(env(safe-area-inset-*), var(--native-inset-*))`. `rail.js`·`ads.js`·`profile.js`·`platform.js`·HTML 의 모든 `env(safe-area-inset-top/bottom)` 을 이 변수로 바꿨다.
- **대비값(platform.js 맨 앞)**: 안드로이드에서 페이지가 화면 전체(innerWidth/innerHeight ≈ screen)이고 env 바 크기가 0 이면 `--native-inset-top:24px`, `--native-inset-bottom:48px`(짧은 변 600px 이상 태블릿 56px)을 넣고 `html.mgBarGuard` 를 단다. 네이티브가 이미 값을 넣었거나 전체 화면 API 중이면 아무것도 안 한다. 회전·크기 변경 때 다시 잰다. 확인 훅 `MGBarGuard.active()`.
- **여백을 새로 받는 곳**: 메뉴 팝업(`#mgModal`)·설정 창(`.mgPlatDlg`)·결과 카드·일시정지 메뉴·업그레이드 카드의 위아래 패딩과 최대 높이. `html.mgBarGuard` 일 때 HUD 캔버스(`#railHud`)도 바 안쪽에 그린다(`drawHud`/`hudSignature` 가 `hud.clientHeight` 사용).
- **검증(WebKit, 안드로이드 UA·화면 전체 흉내)**: 400×800 세로 대비값 48px, 800×1000 태블릿 56px, 800×400 가로 48px. 재장전 버튼 아래가 바 위로 올라오고, 팝업 위 38px·아래 62/70px, HUD 글자가 바 안쪽. 데스크톱·화면 전체가 아닌 안드로이드는 이전과 같음(팝업 14px). 프레임 오류 0.
- **근본 해결(앱)**: 1.0.8 처럼 MainActivity 에서 WebView 를 감싼 컨테이너에 시스템 바 인셋 패딩을 준다(위 v86 항목). 그 빌드에서는 대비값이 켜지지 않는다.
- 캐시 버스터 v102→v103.

## v102 변경 요약 (2026-12-18, v101 재점검 4건)

- **조준 보정에서 민간인 제외 (`rail.js` 빗나간 탄 보정 후보)**: 인질(`role==="hostage"`)이 보정 후보에 들어 있어, 105 px(벽에 막힌 탄은 v101부터 125 px) 안에서 빗나간 탄이 근처 민간인에게 끌려가 −300점이 될 수 있었다. 이제 민간인은 탄이 직접 맞았을 때만 맞는다. `grazeFoe`는 원래부터 인질을 뺐다.
- **상자 앞 적의 엄폐 중심 이중 이동 (`frameWaveInView`)**: 화면 밖 적을 끌어올 때 나무 상자(`p.crate`)가 있으면 `coverCX/CZ`를 두 번 더해 숨는 높이(`hideTop`) 계산이 어긋났다. 상자 쪽의 중복 갱신을 지웠다.
- **가려진 민간인의 칩 숨김 (`civOccluded`)**: 칩이 HTML이라 동행 아군(`dress.ally`)이나 벽이 민간인 앞을 가려도 칩이 그 위에 떠서 아군이 "민간인"으로 읽혔다. 0.2초마다 머리(`headG`)까지의 시야선을 벽 AABB와 아군 메시로 재서 가려지면 칩을 숨긴다(발밑 링은 그대로).
- **결과 카드 감점 문구 (`civPenalty`)**: "민간인 사살 N −300점"이 거리 피난민(−100점)과 맞지 않았다. 이번 판에 실제로 깎인 합계를 적는다.
- **확인**: WebKitGTK 세로 430×900, 1-1에서 아군이 민간인 앞을 지날 때 칩이 숨고(33·38·45초) 다시 보이면 칩이 뜬다(52초). 프레임 오류 없음.
- 캐시 버스터 v101→v102.

## v101 변경 요약 ① — 바사팔 테스터 피드백 2건 (2026-12-18, 손 든 민간인 구분 · 북한군 적중감)

### 민간인 구분 강화
- **civ4 스킨 재도색** (`models/characters/skins/civ4.webp` · `civ4-dead.webp`): 올리브 군복+카모 바지를 밝은 청록 셔츠+청바지로 다시 칠했다(몸통 평균 (46,189,184) vs 적 올리브 (78,71,48) ΔRGB≈183, 바지 (34,71,105) vs 적 (66,63,40) ΔRGB≈73). 4종 모두 적 올리브와 색이 갈린다.
- **민간인 전용 청록 표식**: 머리 위 `.railCivTag` "🙌 민간인" 칩 + 발밑 청록 링(`addCivRing`, RingGeometry 0.46~0.60 m). 인질(`post.role==="hostage"`)과 거리를 지나는 피난민(AMB, `__civAt` 포함) 모두에 붙는다. `tagOff`·`clearAmbient`·죽은 피난민 정리에서 함께 제거, 스토리 오버레이(`body.mgStoryOn`)에서는 CSS로 숨김. → "청록 = 쏘지 마, 주황 = 적".
- **`kHandsUp` 강화**: 팔 x −2.85→−3.02 rad(머리 위), 좌우 z ∓0.45→∓0.55, 번갈아 흔들림(4.2 주기, 진폭 0.13).
- **적 사격 자세 실루엣 제거**: `posePost`의 `ak` 상한 0.68 + 클립(`holding-both-shoot`) 뒤에 팔 Euler를 어깨선 아래(가슴 높이 전방)로 덮어쓴다(armL x −0.95−0.25ak, armR x −0.70−0.30ak). 정면을 향해도 손이 머리 옆까지 올라가지 않는다.
- **인질 피격 피드백**: `shootRay`의 hostage 분기에서 `hitMark("civ", …, "민간인!")` · `ctx.hitFlash` · `impactBurst(flesh)` · 붉은 `flashScreen` · `haptic("hurt")` · `shake` · 무전 "민간인 오사! 청록 표식이 붙은 사람은 쏘지 마라!" · −300 팝업(`addPts(-300)`). `p.dieDur=0.7`.
- **결과 카드 집계**: `민간인 사살 n`(`.civKill`, "−300점 · 쏘지 마세요")을 캠페인·기지 방어 결과 카드 둘 다에 표시. 거리 피난민(AMB) 피격도 `hostageHits`에 합산.
- **안내 카드 재노출**: `civRemind()` — 인질이 있는 웨이브가 시작될 때(`startWave`)마다 "오사 주의 / 손 든 민간인은 쏘지 마세요! 청록 표식 = 민간인 · 주황 = 적 · 맞히면 −300점" 카드를 5.2초 띄운다(첫 훈련 TUT 중 생략, 15초 스로틀). TUT의 civ 카드 문구도 청록 표식 기준으로 갱신.

### 적중 판정·피격감
- `ray.far` 34→60(지상병, para 90 유지). `shootRay`의 벽 맞음(`blocked`) 경로도 시야선 검사를 거치는 조준 보정으로 이어지고, 벽에 막힌 탄의 보정 반경은 125 px(빗나간 탄 105 px 유지). 보정 후보는 `blockedFromCamera` AABB 검사를 통과해야 하며 `visTop < coverTop−0.02`인 숨은 적은 후보에서 빠진다(관통 방지).
- `grazeFoe` 완화: GRAZE 0.26→0.45 m, 좌우 1.15→1.6 m, 아래 기준 `visTop−0.55`→`coverTop−0.12`.
- **체력 핍**: `.railThreat .rtHp` — hpMax≥2 적에게 `▮▮▮ 3/3`(tough 3 · throw 2 · 기지 방어 증가분 포함). 방패병은 판 6칸 `▮▮▮▮▮▮ 6/6`, 판이 떨어지면 본체 hp 핍. `e.hpMax`는 생성 시(`roleHp`)와 기지 방어 증가 시 갱신.
- **`visTop` 실측**: `visibleTopY(root)`가 보이는 메시의 `geometry.boundingBox`를 world로 변환해 최대 y를 잰다(숨긴 소총 제외). `posePost` 끝과 인질 `stepPost`에서 갱신해 상수 추정(최대 0.32 m 오차)을 없앴다.
- **`frameWaveInView`**: 남자를 프레임 안으로 밀 때 그의 엄폐물(`coverG`)과 나무상자(`crate`)도 같은 (dx,dz)만큼 옮기고 `coverCX/CZ`·`centerX/Z`를 갱신한 뒤 `rebuildWallBoxes()`. 엄폐물이 없는 발코니 자리는 `coverTop=undefined`로 비운다.
- **검증 훅**: `RAIL.civInfo()` · `RAIL.hpTags()` · `RAIL.civRemindCount()`, `window.__hostageHits`.
- 캐시 버스터 v100→v101 (`index.html`·`en.html` 8개 스크립트).
- **검증** (2026-12-18, Playwright 390×844, `?gfx=low&shadow=low`, `__noStory`, `srn_tut=1`):
  - 콘솔·페이지 오류 0. 인질 등장 시 `civRemind` 1회 노출.
  - 체력 핍: tough `▮▮▮ 3/3` → 헤드샷(dmg 2) 후 `▮▯▯ 1/3`, throw `▮▮ 2/2`, 방패병 판 `▮▮▮▮▮▮ 6/6`.
  - 인질 피격: `__lastShot={sort:"foe", role:"hostage"}`, `hostageHits=1`, 점수 −300, `.railHit.civ` "민간인!", `.mgPop` "-300", 무전 표시, 청록 칩·링 제거. 결과 카드 "민간인 사살 1 −300점 · 쏘지 마세요".
  - 민간인 표식: 머리 위 `🙌 민간인` 칩(청록 테두리 rgb(46,230,214), 69×22 px)과 발밑 청록 링. civ4 재도색(청록 셔츠+청바지) 확인.
  - 스크린샷: `/workspace/downloads/shoot-v101-fixes/` — `02-stage1-markers.png`, `02z-hostage-marker.png`, `02z-enemy-fire-hp.png`, `03-tough-hit-pip.png`, `03z-tough-hp-pip.png`, `04-hostage-shot.png`, `04z-hostage-shot.png`, `05-result-card.png`, `07-civilians-closeup.png`.
- **관찰(미수정)**: 세로 390×844 첫 웨이브에서 아군 박병장의 화면 앵커(좌하단 ndc −0.7)가 인질의 화면 위치와 겹치고, 차량 사수(truckbed)용으로 만들어진 엄폐물이 인질 앞(약 x 3.5, z 15.2, 상단 1.66 m)에 서 있어 인질의 몸이 상당 부분 가려진다(청록 칩은 아군 뒤에서도 보임). 아군 앵커·차량 엄폐물은 이번 수정 범위 밖이라 그대로 두었다 — 필요하면 후속 작업.

## v101 변경 요약 ② — 하단 배너가 팝업 '닫기'를 가리던 문제 (2026-12-18)

- **증상(테스터 제보, T50 세로)**: 홈 왼쪽 위 계급 카드(「훈련병」)를 눌러 계급 상세를 열면 맨 아래 '닫기' 버튼이 하단 배너 광고에 가려진다.
- **원인**: 앱의 배너는 웹 페이지 위에 그려지는 네이티브 뷰라서 웹 쪽 `z-index`로는 덮을 수 없다. v94부터 `#mgModal`이 열리면 `setBannerVisible(false)`로 숨기라고 요청하지만, 래퍼가 그 요청을 처리하지 않으면(또는 v94 이전 웹을 담은 빌드라면) 배너가 그대로 남는다. 설정·개인정보·초기화 대화상자(`.mgPlatDlg`)는 아예 숨김 대상이 아니었다.
- **수정 (`ads.js`)**: ① `wantedBannerPlacement()`가 `.mgPlatDlg`가 열려 있을 때도 배너를 끈다. ② 네이티브 광고 모드면 `html.mgAdNative` 클래스를 달고, 그 상태의 `#mgModal`·`.mgPlatDlg`는 아래에 94px+안전영역 여백을 두고 카드 높이를 그만큼 줄인다. 래퍼가 숨김을 무시해도 '닫기'·하단 버튼이 배너 높이(80px) 위에 남는다.
- **확인**: WebKitGTK에서 `AndroidAds.setBannerVisible`을 무시하는 가짜 래퍼와 하단 80px 가림막으로 재현. 계급 상세(400×700·400×900)와 설정 대화상자 모두 '닫기' 아래쪽이 가림막 위에 있고, 숨김 요청(`false`)도 나간다.
- **래퍼 쪽 할 일**: `setBannerVisible(false)`를 받으면 AdView를 `GONE`으로 바꾸는지 확인. 이번 수정은 그게 안 될 때를 위한 안전장치다.
- 캐시 버스터 v100→v101.

## v100 변경 요약 (2026-12-17, 화면이 검게 나오던 문제)
- 증상: v99에서 동봉 모델이 실제로 읽히자 아이폰에서 스테이지 화면이 HUD만 남고 검게 나왔다. WebKitGTK(사파리 계열 엔진)로 재현했고, `models/ext/bldg_*`만 빼면 정상, 고층·헬기·소총은 무관했다.
- 원인: 3DAssets 건물 모듈은 `KHR_mesh_quantization`이라 노멀·UV가 정규화 정수(Int8/Int16)다. three r128의 `getX()`는 정규화를 풀지 않은 정수를 돌려주므로 `mergeStatic()`→`mergeGeos()`가 길이 ~127짜리 노멀을 Float32로 복사했고, 조명값이 HDR 버퍼에서 무한대가 되어 블룸이 화면 전체로 번졌다. (v93 이후 CDN이 막힌 환경에서는 건물 모듈이 안 읽혀 드러나지 않았다.)
- 수정: `glbDequant(root)`를 추가해 `bldgLoad`가 읽은 직후 모든 정수·정규화 속성을 Float32로 되돌린다. 캐시 버스터 v99→v100.
- 확인: WebKitGTK에서 v97(모델 없음)·v99(검은 화면)·v100(정상, 건물 9종 ok) 비교.

## v99 변경 요약 (2026-12-17, 외부 3D 모델 동봉 — 외부 요청 0)

- 정환님이 `models/ext/`에 원본 GLB 13개(헬기·소총·건물 모듈 9·고층 2, 합계 약 8.4 MB)를 커밋(`6f75225`). 13개 모두 `glTF` 헤더 확인.
- `rail.js` `GLB_EXT_CDN`·`BLDG_EXT_CDN`을 `false`로 바꿔 **CDN 폴백을 껐다** — 이제 게임은 광고 말고 외부 서버에 요청하지 않으며, 개인정보처리방침의 "모델·텍스처는 모두 앱 안, 광고 외 오프라인" 문구와 맞는다. 파일을 못 읽으면 예전 로컬 폴백(kazuma 헬기·Quaternius 소총)과 박스 건물이 보인다.
- `models/CREDITS.md`를 동봉 기준으로 고쳤다. 캐시 버스터 v98→v99.
- 고층 2종이 합쳐 5.9 MB라 앱 용량이 그만큼 는다. 실기기 메모리·로딩도 함께 확인할 것.

## v98 변경 요약 (2026-12-17, 출시 전 점검 반영 — 자폭 드론 목표점 · 첫 훈련 정리)

출시 전 코드 점검(정적 검토, 이 환경에서는 브라우저 실행 불가)에서 나온 항목 중 코드로 고칠 수 있는 것만 반영했다.

- **자폭 드론 목표점 (`rail.js` `stepKamikaze`)**: 목표를 `cam.z + 1.7`(월드 +Z 고정)로 잡고 있어, 코스가 −Z로 뻗으면 목표가 **카메라 뒤**가 되어 드론이 화면을 뚫고 지나가며 터졌다(스폰은 카메라 전방 벡터를 쓰는데 목표만 월드 축이었다). 이제 매 프레임 카메라 수평 전방(`KAMI.fwd`)으로 **1.2 m 앞**을 목표로 잡고 `d < 1.2`에서 터진다 → 화면 앞 약 1.2~2.4 m에서 폭발.
- **첫 훈련 (`TUT_STEPS`)**: `swap` 단계를 뺐다(9→8단계). 예전에는 `force: 12`라 특수무기가 없어도 12초 뒤 흐린 교체 버튼을 가리켰다. 교체는 특수무기를 처음 주울 때 `swapGuide()` 칩이 한 번 알려 준다. 칩 문구는 터치 기기에서 "교체 버튼으로 꺼내고 넣기"(키보드 없는 기기에 `Q` 표기 제거). `counter` 단계 오타 "곧 쏙다는" → "곧 쏜다는".
- **외부 모델 번들 준비 (`rail.js` `glbLoad`·`bldgLoad`)**: v91~v93 모델 13개(헬기·소총·고층 2·건물 모듈 9)를 **`models/ext/` 파일을 먼저** 읽고, 파일이 없을 때만 출처 CDN으로 넘어간다. `glbLoad(name, ok, bad, url)`의 `url`은 배열도 받는다(로드 실패일 때만 다음 주소, 적용 오류는 넘기지 않음). 파일 이름은 `tools/fetch-ext-models.ps1`(Windows)·`.sh`에 있다 — 이 작업 환경은 두 CDN이 막혀 있어 파일은 아직 저장소에 없다. **파일을 커밋하면 `GLB_EXT_CDN`·`BLDG_EXT_CDN`을 `false`로 바꿔** 외부 요청을 완전히 없앨 것. `tools/`는 앱(`assets/www`)에 넣지 않는다.
- 캐시 버스터 v97→v98 (`index.html`·`en.html` 8개 스크립트). 이 문서 「0. 한눈에」 표를 현재 버전으로 갱신.

### 출시 전 남은 확인 (v98 점검 기록)
| 항목 | 상태 |
|---|---|
| 외부 CDN 모델 vs 개인정보처리방침 | **해결(v99).** 13개 동봉, CDN 폴백 꺼짐. 방침(`shoot-right-now-privacy/`, `shoot-privacy/toss.html`)은 "모델·텍스처는 모두 앱 안, 광고 외 오프라인"이라 적었으나 v91~v93 모델 13개(`cdn.3dassets.dev` 11 · `cdn.mint.gg` 2)를 실행 중 내려받는다. 모델을 `models/`에 넣거나 방침·데이터 보안 양식을 고쳐야 한다. |
| 실기기 성능 | 미확인. v89~v90 모바일 그래픽 상향 이후 실기기 기록 없음 — 중저가 안드로이드 30분(프레임·발열·튕김) |
| 안드로이드 광고 브리지 | 미확인. `ads.js` `pick()`은 브리지를 못 찾으면 미리보기 오버레이 후 보상을 준다 — 플레이 빌드에서 실제 광고 확인 필요 |
| 스테이지 전환 메모리 | `disposeGeo`는 geometry만 정리(재질은 남김). 누수 여부는 실기기에서 함께 확인 |

## v97 변경 요약 (2026-12-17, 3단계 전투 재미 — 방패병 · 돌진 자폭 드론 · 연쇄 폭발)

세 기믹은 "이번 판에서 무엇을 먼저 쏠 것인가"를 바꾼다. `rail.js` 의 v97 섹션이 전부 담고 있고,
사운드는 `gun-sfx.js` 에 `ting`·`siren`·`zap` 세 개를 더했다.

- **① 전면 방패병 (`role: "shield"`)**
  - `addShield(p)` 가 모델 크기에서 판을 만든다: 판 꼭대기는 **머리 상자(`kHead`) 아래턱 높이 −3.5%** 로 재서 정하므로 어떤 모델이든 머리가 판 위로 내민다(실측 판 0.74~1.78 m · 머리 1.83~2.92 m). 판에는 관측창·보강재·리벳·팔 받침이 붙는다.
  - **판정(`shootRay`)**: 레이가 실제로 맞은 메시가 방패 판이면 `shieldBlock()` — 피해 0, 스파크+금속 `ting`, 튕겨 나가는 예광(`ricochet`), 크로스헤어 "방패에 튕김!". 판은 **6발**을 버티고 떨어져 나가(`dropShield`) 바닥에 눕는다. 빗나간 탄 보정 경로에서는 방패병을 제외해 판을 관통하지 않는다.
  - 판 위로 내민 **머리(헤드샷, 피해 2)** · **수류탄·RPG·지원 포격·연쇄 폭발**로만 잡힌다(수류탄·RPG는 `boomBarrel`/`rocketBoom` 경로라 판을 거치지 않는다).
  - 서서 쏜다: `makePost` 에서 엄폐물을 세우지 않고(`cover: ""`), `stepPost` 가 hidden/duck 을 peek 으로 넘기며 `expose=1` 유지. `posePost` 의 좌우 비켜서기(0.66 m)도 방패병만 0 — 판이 몸 앞에 붙어 있어야 판정과 그림이 맞는다.
  - 배치: 캠페인은 `planShieldBearers()` 가 **8번째 작전부터** 3·5웨이브(후반은 2·4·6)의 강화병 1명을 방패병으로 바꾼다(`STAGE_ORD` 기준, `__shieldPlanned`). 기지 방어는 3·7·8번 슬롯(`SURV_SHIELD`).
- **② 돌진 자폭 드론 (`air: "kamikaze"`)**
  - `spawnKamikaze()` — 드론 모델을 2.1배로 키우고 탄두·붉은 렌즈를 붙인다. 카메라 정면 25 m·고도 10 m에서 출발해 조준하듯 떠 있다가 점점 빨라지며(7.5→16 m/s) 카메라 앞 1.5 m에서 터진다.
  - 붉은 점멸등은 가까울수록 빨라지고, 0.42초마다 `GunSFX.siren(near)` 경고음이 올라간다.
  - **격추(사격)**: `droneBlow → kamikazeBlow(hitPlayer=false)` — 공중 폭발 + 반경 4.6 m 적에게 3 피해 + **+400점** + "드론 격추!".
  - **도달**: `hurtPlayer(14)`, 기지 방어에서는 벽 −5. **엄폐로 막히지 않는다**(엄폐는 적 총알만).
  - 스폰: `stepGimmicks` 가 전투 중 15~24초마다(기지 방어 15~21초) 최대 1~2기. **8번째 작전부터**, 기지 방어는 웨이브 2부터. 웨이브 사이 이동 구간에도 날아온다(`stepGimmicks` 가 직접 스텝).
  - ※ 같이 고침: `makeDroneUnit` 이 만든 드론 포스트에 `mesh` 가 없어 `stepPost`·`shootRay` 가 통째로 건너뛰던 문제(드론이 제자리에 얼고 맞지도 않던 것) — `post.mesh = g` 추가. 이제 보스 드론 편대·기지 방어 드론이 실제로 날아오고 맞는다.
- **③ 연쇄 폭발 (변압기 · 연료 탱크 · 폭발 차량)**
  - 새 프롭: `makeTransformer`(배전함·방열핀·애자) · `makeFuelTank`(받침 위 원통·위험 띠) · `makeBoomCar`(민간 세단). `dress.blasts` 에 담기고 `blasts()` 가 드럼통(`dress.barrels`)과 합쳐 준다.
  - `blastProp/boomProp` — 변압기는 푸른 전기 아크 + `zap`, 탱크·차량은 큰 폭발. 반경 6.5~8.4 m, 주변 적 4 피해, 방패병(HP3)도 한 번에 정리.
  - **연쇄**: `chainFrom()` 이 반경 안의 다른 폭발물을 **0.18초** 시차로 큐에 넣고 `stepChain` 이 프레임 시계로 터뜨린다(일시정지에 안전·스테이지가 바뀌면 버린다). 실측: 변압기 1발 → 탱크·드럼까지 7연쇄.
  - 직접 사격: `shootRay` 의 `hit.sort === "blast"` 로 변압기·탱크·차량도 쏘면 터진다. 수류탄 조준·RPG 폭발도 같은 연쇄를 부른다.
  - 배치: `addBattleProps` 가 웨이브마다 2개(변압기 1 + 탱크/차량 1)를 서로 3 m 안에 세운다. 기지 방어는 같은 사선이라 앞 두 슬롯만.
- **검증 훅**: `RAIL.shieldInfo()`·`shieldAim(i)`·`shieldWorld(i)`·`spawnShield(lat,dep)`·`kamikaze(n)`·`kamikazeInfo()`·`kamikazeScreen()`·`blastsInfo()`·`chain(i)`·`blastAt(x,z)`·`chainInfo()`·`stageWaveI(i)`·`shootPoint(x,y,z)`·`hideChain()`. URL 토글 `?v97chain=0`·`?v97shield=0`·`?v97kami=0`.
- **검증(2026-12-17, Playwright 390×844 · 1280×720, `?gfx=low&shadow=low`)**:
  - 방패 판 3발 → `__lastShot.sort="shield"`, 피해 0, 판 내구 6→3. 머리 사격 → `__lastDmg.head=true, dmg 2` 로 사살. 판 6발이면 떨어져 나가 그 뒤로는 평범한 병사.
  - 자폭 드론: 접근(t 1.2, 사이렌) · 사격 격추(`__kamikazeDown 1`) · 놓치면 엄폐 중에도 피해(`__kamikazeHits`, HP 100→74/67).
  - 연쇄: 변압기 1발 → 큐 2~7, `__booms` 3~9. 기지 방어 웨이브 3에 방패병+드론 2기 자연 등장, 캠페인 11 부산에서 `__shieldPlanned 2`(3·5웨이브 각 1명, 판 부착 확인).
  - 콘솔·페이지 오류 **0**. 단, 이 샌드박스의 소프트웨어 GL(SwiftShader)이 세션이 길어지면 **WebGL 컨텍스트를 잃어**(화면에 "그래픽 드라이버가 화면을 놓아 버렸습니다") 3D 스크린샷이 빈 화면으로 찍히는 일이 있다 — 상태값 검증은 전부 통과했고, 짧은 세션의 전투 화면 캡처는 정상.
- 캐시 버스터 v96→v97 (`index.html`·`en.html` 8개 스크립트).

## v96 변경 요약 (2026-12-17, 2단계 전투 재미 — 권총·특수무기 2슬롯 즉시 교체)

예전에는 `weapon` 하나짜리 상태라 소총·샷건·RPG를 먹으면 **권총을 덮어썼고**, 탄이 떨어져야 권총으로 돌아왔다. 이제 **슬롯 1 = 권총(항상, 탄 무제한·엄폐/재장전)**, **슬롯 2 = 특수무기 하나(보급 상자·보급고 시작 무기로 획득, 탄약 별도)** 로 나뉜다. 특수무기 탄이 남아 있는 동안 권총으로 바꿔 **탄을 아꼈다가** 보스·헬기·밀집 분대 순간에 다시 꺼내 쓴다. **캠페인 23개 작전과 기지 방어(sv)가 같은 코드로 돈다.**

- **상태(rail.js)** — `weapon`/`wAmmo`(지금 든 총) + `specW`/`specAmmo`(권총을 들고 있을 때의 대기 총)
  - `slotW()` · `slotAmmo()` · `slotReady()`: 지금 상태에서 2번 슬롯의 총과 잔탄.
  - `setWeapon(w, ammo)`가 슬롯도 함께 관리한다: 특수무기를 내려놓고 권총을 들어도 **버리지 않고 남은 탄과 함께 슬롯 2에 넣어 둔다**(이전에는 잃었다). 특수무기를 들면 그 총이 슬롯 2의 주인이 된다. `resetNumbers`에서 판마다 슬롯 2를 비운다.
  - 특수무기 탄이 0이 되면 예전처럼 자동으로 권총으로 돌아오고, 슬롯 2에는 `0`이 남아 버튼이 흐려진다(같은 총을 다시 주우면 가득 찬다).
- **교체(모바일 버튼 · PC 키)** — `swapNow()` → 0.2초 모션 → `swapCommit()`
  - `#railSwap`: 재장전·수류탄과 **같은 줄, 왼쪽**의 캡슐 버튼. `지금 든 총 › 다음 총` + **다음 총의 잔탄 배지**. 대기 총이 없거나 탄이 0이면 `.off`(흐림)로 남아 자리와 의미가 고정된다(숨기지 않는다 — 훈련 화살표가 가리킬 대상이 필요하고, 버튼이 나타났다 사라지면 레이아웃이 튄다). 탄이 없을 때 누르면 `dry` + 무전 안내(1.5초 스로틀).
  - PC: **`Q`** 또는 **`1` / `2`**(한글 자판 `ㅂ`). 예전 로비 안내에 있던 "숫자키 1·2·3 무기"는 실제로 구현돼 있지 않았는데, 이번에 1·2가 진짜로 동작한다.
  - **모션**: `SWAP.k` 1→0(0.2초), `sin(π(1-k))` 딥으로 총이 `-0.46`만큼 화면 아래로 빠졌다 올라온다. **한가운데(k≤0.55, 가장 깊이 내려간 순간)에서 실제로 총이 바뀌고** `GunSFX.swap()`(옷 스침 + 빼는 소리 + 물리는 소리 2박자)과 짧은 햅틱이 난다.
  - **재장전 충돌**: 권총 재장전 중에 특수무기로 바꾸면 `cancelReload()`가 재장전을 취소한다(취소된 타이머가 나중에 탄창을 몰래 채우지 않도록 `reloadSeq` 번호를 메긴다). 그래서 교체 직후 바로 쏠 수 있다.
- **엄폐(v95) 호환** — 엄폐 중에도 교체된다(엄폐 상태·카메라 스프링·자동 재장전은 그대로). 엄폐 중 사격 금지는 그대로라 교체해도 탄이 나가지 않는다.
- **첫 5초** — `TUT_STEPS`에 **`swap` 단계**(수류탄 다음)를 추가: "특수무기는 Q 또는 이 버튼으로 꺼내고 넣어요 · 탄이 남아 있을 때 권총으로 바꿔 아꼈다가". 특수무기를 처음 주우면 기기당 1회(`srn_swap`) `.railSwapTip` 칩이 버튼 위에 5.2초 뜬다.
- **조작 안내(ko/en)** — `profile.js` `hintHtml`: 데스크톱 `Q·1·2 무기 교체`, 터치 `교체 버튼으로 특수무기`. 재장전 버튼을 특수무기로 눌렀을 때 안내문도 "교체(Q)로 권총"으로 바뀐다.
- **검증 훅** — `RAIL.swap()`, `RAIL.slots()`(active/wAmmo/bullets/slot2/slot2Ammo/ready/next/nextAmmo/swapK/pend/dip/swaps/dry/reloadCancel/el.rect), `RAIL.swapGuide()`.
- 캐시 버스터 v95→v96 (`index.html`·`en.html` 8개 스크립트).
- **검증(2026-12-17, Playwright 390×844 · 1280×720, `?gfx=low&shadow=low&relief=0&warm=0`)**: 아래 표 참고. 스크린샷 `downloads/shoot-v96-weapon-swap/`.

| 항목 | 폰 390×844 | 데스크 1280×720 |
|---|---|---|
| 버튼 자리(겹침 없음) | `#railSwap 116~228`, 수류탄 238~302, 재장전 312~376 | 1006~1118 / 1128~1192 / 1202~1266 |
| 특수무기 획득 | `active smg 45`, `slot2 smg 45`, 버튼 `소총 › 권총 20` | 동일 |
| 권총으로 교체 | `active pistol`, `bullets 20`, `slot2 45 유지`, `dip 0.958` | `dip 0.929` |
| 잔탄 독립 | 권총 3발 `20→17` (smg 45 그대로) → smg 4발 `45→41` (권총 17 그대로) | 동일 |
| 재장전 취소 | `reloadCancel 1`, `bullets 17`(차지 않음) | 동일 |
| 엄폐 중 교체 | `cover k 1.0`, 교체됨, 엄폐 사격 `bullets` 불변, `coverBlocks 18` | 동일 |
| 특수무기 소진 | RPG 4발 후 `active pistol`, `slot2Ammo 0`, 버튼 `.off` | 동일 |
| PC 키 | — | `Q` → pistol, `1` → shotgun |
| 기지 방어(sv) | 획득·교체 정상 | 정상 |
| 오류 | 콘솔 0 · `__swapErr/__frameErr` null | 콘솔은 컨텍스트 복구 뒤 three r128 `shader error` 2건뿐(v95와 동일), 로직 오류 0 |
- **이 환경의 한계(기록)**: 헤드리스 SwiftShader가 0.3~1 fps라 스크린샷 대부분에서 3D가 검거나 하얗게 나온다(UI 오버레이는 정상). 1280×720은 20~40초 뒤 WebGL 컨텍스트가 죽는 것도 v95와 같다. 실기기 체감은 미확인.

## v95 변경 요약 (2026-12-17, 1단계 전투 재미 — 엄폐 회피 · 적 조준 경고 · 카운터 크리티컬)

타임 크라이시스식 세 박자를 이 게임의 문법(탭 사격 + 하단 원형 버튼)에 맞춰 넣었다. 셋은 `warnT`(이 적이 몇 초 뒤 총을 쏘는가) 한 값으로 물려 있다. **캠페인 23개 작전과 기지 방어(sv)가 같은 코드로 돈다** — 무대별 분기 없음.

- **① 적 조준 경고(텔레그래프)** — `stepPost`의 `warnT` / `warnRig` / `stepWarnFx` / `onWarnStart`
  - 적이 `fire` 상태에서 조준을 마무리하는 마지막 **0.6~0.98초**에 `p.warnOn`이 켜진다. `warnT = p.aim / max(0.25, seenK(p))`라 **화면 밖 적은 경고도, 사격도 없다**(v41 공정 사격 규칙 유지).
  - **3D 수축 타겟 링**(`T.RingGeometry`+점+4틱, 가산 혼합): 경고가 시작되면 1.62배에서 0.72배로 조여들고, 60%를 넘으면 색이 붉은색→금빛(`WR.hot`)으로 바뀐다. 적의 **보이는 부분**(엄폐물 위 머리·어깨)에 붙고 0.14 m 카메라 쪽으로 띄워 벽에 파묻히지 않는다. `depthWrite:false`·`noBlock`이라 사격 판정과 무관.
  - 총구 글린트(`p.glint`)의 표시 구간을 "마지막 0.55초"에서 **경고 창 전체**로 넓혔다.
  - **경고음** `GunSFX.warn()`: 2500 Hz 밴드 틱 + 1660→2260 Hz 상승 핑(짧고 건조). 6명이 동시에 조준해도 230 ms에 한 번만 울린다.
  - 태그(`.railThreat`)에 **금빛 `COUNTER` 라벨**. 화면에 **가장 급한 한 명**(`p.urgentWarn`)에게만 붙어 복잡해지지 않는다.
  - **난이도·리듬**: `warnWindow()` = 훈련 0.98 / 보통 0.85 / 정예 0.72초, 기지 방어는 웨이브마다 −0.012(하한 −0.18), 캠페인은 9번째 작전부터 −0.019(하한 −0.14), 최소 0.6초. 즉 초반은 여유, 후반은 조여든다.
- **② 엄폐 회피(숙이기 + 자동 재장전)** — `COVER` / `coverBegin` / `coverEnd` / `stepCover`
  - **우측 하단 `#railReload`를 누르고 있는 동안** 엄폐한다. **짧게 탭(175 ms 이하)하면 예전처럼 재장전** — 버튼 하나가 두 동작을 겸한다.
  - PC는 **`Space` 또는 `S` 홀드**로 같게(탭은 재장전, 기존 Space 재장전 동작 유지). `R`은 그대로 재장전.
  - `stepCover`는 **지수 접근 스프링**: 카메라 Y `−0.62 m`(16/s로 내려가고 12/s로 올라온다), 권총은 한 박자 늦은 `COVER.k2`(8/s)로 `−0.14 m` 내려와 무게가 생긴다. 판정용 `coverDown()`은 `k > 0.55`(충분히 숙였을 때만 탄을 막는다).
  - **화면**: `#railCover` 모래주머니 실루엣(두 줄 스캘럽, 높이 128 px·가로 92 px) + `#railCoverVig` 가장자리 비네팅 + 재장전 버튼 위 **`COVER` 칩**(`.railCov`, 맞으면 금빛 `hit`). 셋 다 `body.railCoverOn` 하나로 켜진다.
  - **자동 재장전**: 숨은 동안 탄창이 계속 찬다(`stepCover`에서 `reload()`). 엄폐 중 사격은 `fire()` 첫머리에서 막힌다(`__coverDry` 카운터).
  - **회피 범위**: `enemyFire`(지상 소총)·`heliFire`(기관포)·투척탄(shots3 도착)은 `coverDown()`이면 `coverBlocked()`로 막힌다(불꽃·`엄폐!` 표시·clank, 95 ms 스로틀). **수류탄·드럼통 폭발·드론 자폭·돌격병 폭파·보스 포탄(bossShots)은 그대로 맞는다** — 엄폐가 만능 버튼이 되면 게임이 죽는다.
  - 일시정지·결과·스토리·CONTINUE로 판이 멈추면 `COVER.on`을 강제로 내려(누르지 않았는데 숙이고 있는 상태가 남지 않는다). `begin()`에서 판마다 초기화.
- **③ 카운터 크리티컬 & 처치 연출** — `shootRay`의 `counter` / `counterFx`
  - `p.warnOn && warnT>0 && state==="fire"`인 적을 맞히면 카운터. **일반병은 한 방**(`dmg = max(dmg, min(hp, 2))`, 기지 방어에서 HP가 불어난 잡병은 2방), **강화병(tough)·보스는 2배 피해**. 죽이지 못해도 `p.aim = aimMax`로 **조준을 깨뜨린다**.
  - 연출: **`COUNTER!` 팝업**(금빛, `CRITICAL`/`역습 적중` 부제, 0.66초), **크로스헤어 `.crit.counter`**(금빛 펄스+확산 링), `GunSFX.counter()` **3레이어**(타격 썸프 + 금속 링 1.18/1.77/2.65/3.54 kHz + 상승 심머), `hitStop 0.09`·`shake 0.22`, 보스는 슬로모 0.16/0.5. 점수 **+200**(처치) / **+120**(미처치).
- **④ 첫 5초 직관성**
  - `TUT_STEPS`에 **`counter` 단계**를 `enemy` 다음에 추가: "붉은 링은 곧 쏜다는 신호 · 그 순간 맞히면 카운터! · 급하면 재장전 버튼을 꾹". `e.cover>=1 || e.counter>=1 || t>13`으로 통과.
  - **기기당 1회**(`srn_cover`) `HOLD COVER` 유도 칩이 재장전 버튼 위에 4.6초 떴다 사라진다. 첫 경고(`onWarnStart`)에서 호출.
- **⑤ 조작 안내(ko/en)** — `profile.js` `hintHtml`: 데스크톱 `Space·S 꾹 누르면 엄폐`, 터치 `재장전 버튼을 꾹 = 엄폐`.
- **검증 훅**: `RAIL.coverHold(true|false)` · `RAIL.coverState()`(on/k/k2/down/blocks/camY/dom) · `RAIL.warnInfo()` · `RAIL.warnWindow()` · `RAIL.counterShot()`(경고 중인 적을 실제 `fire()` 경로로 쏜다) · `RAIL.combatFeel()`(counters/warns/coverBlocks/coverDry/hp/hits).
- 캐시 버스터 v94→v95 (`index.html`·`en.html` 8개 스크립트).
- **검증(2026-12-17, Playwright 390×844 · 1280×720, `?gfx=low&shadow=low&relief=0&warm=0`)**: 엄폐 홀드 `k 0.96~1.0`·카메라 `1.68→1.06`·`COVER` 칩/실루엣/비네팅 표시·해제 시 `1.681` 복귀, 엄폐 중 `coverBlocks 2~9`에 `hp 100 · hits 0`, 경고 `warnT 0.33/0.83 · len 0.85 · urgent 1`, `counterShot` → `counter 1 · dmg 1 · popup true · xCls "crit counter"`, `__frameErr/__coverErr/__counterErr/__warnErr` 모두 null. 스크린샷 `downloads/shoot-v95-cover-counter/`.
- **이 환경의 한계(기록)**: 헤드리스 SwiftShader는 실측 0.4~1.6 fps라 0.85초 경고 창을 실시간으로 잡을 수 없다 → 게임 로직만 도는 `RAIL.frame()`을 `__railSpeed`와 함께 손으로 돌려(렌더 없음) 시간을 앞으로 보내고, `__railGod`로 피해만 막아 CONTINUE 정지를 피했다. 또 1280×720에서 **20~40초 뒤 WebGL 컨텍스트가 죽는다**(v94 `main`에서도 동일 재현 — 이 환경의 GPU 프로세스 문제). 컨텍스트 복구 뒤 three r128이 프로그램을 다시 컴파일하며 `THREE.WebGLProgram: shader error` 로그가 남지만, 게임 로직 오류(`__frameErr` 등)는 0건이고 390×844 전체 플로에서는 콘솔 오류도 0건이었다. 실기기 체감은 미확인.

## v93 변경 요약 (2026-12-17, 가까운 건물 일부만 모델 교체 — 게임플레이 무변경, 해상도 무변경)

- **일부만 교체 (`rail.js` `bldgFacade`)**: 스테이지 1 대로변 가까운 건물 3동(서쪽 중간·동쪽 남/북 저층)만 샘플 승인받은 3DAssets.dev CC0 모듈 파사드(어닝 상가·발코니·창·판자 창·롤러 셔터·철문 + 옥상 물탱크/공조기/계단실)로 교체. 나머지 건물·먼 스카이라인·타 스테이지는 기존 코드 파사드 그대로.
- **로드/폴백**: 바이너리 GLB는 출처 CDN(`cdn.3dassets.dev/assets/28204` 등 9종)에서 직접 로드. 도착 전·실패 시 기존 상점 파사드가 그대로 남고, 도착하면 숨기며 그 유리/간판 파괴 판정도 끈다. 한글 간판 2개는 모듈 위에 새로 얹어 파괴 판정 유지. 건물 본체 박스는 뒤에 남아 탄환 벽 판정 유지.
- 모듈은 동당 6~8베이, `mergeStatic`으로 재질별 병합. 캐시 버스터 v92→v93.

## v94 변경 요약 (2026-12-17, 바사팔 테스터 피드백 4건 — 게임플레이 규칙 신규 없음, 판정 보정만)

바사팔 테스터 `K-Chaebol Heavy IND.` 지적: ① 엄폐물 뒤 머리가 보이는데 총·수류탄이 안 맞음 ② 로비 하단 PC용 조작키 노출 · 계급 팝업 닫기 버튼 없음 ③ 하단 배너가 내용을 가림 · 사운드 아쉬움.

- **수류탄 착탄점 (`rail.js` `throwGrenade`)**: 조준선이 지면과 만나는 지점(맨 뒤)으로 던지던 것을, 조준선이 *실제로 맞는 것*(적·상자·드럼·엄폐물)의 발밑으로 바꿨다. 12 m 앞 엄폐물 뒤 분대를 조준하면 착탄점이 10 m 뒤로 날아가 아무도 안 죽던 문제. 실측: 조준한 적과 착탄점 거리 10.3 m → **0.99 m**, 폭발 1회에 3명 사망.
- **엄폐물 위 머리 판정 (`rail.js` `shootRay`)**: ㉠ 총알이 엄폐물 **상단 테두리**(측정 높이 −26 cm 이내)를 스칠 때, 그 엄폐물 바로 뒤에서 머리·어깨가 위로 나와 있는 적(같은 `coverG`, 가로 1.15 m 이내)에게 명중으로 넘긴다(`grazeFoe`, `window.__graze` 카운터). ㉡ 빗나감 보정 경로가 적의 **가슴**(엄폐물 뒤)으로 시야를 물어보던 것을 **보이는 부분**(coverTop~visTop 중간)으로 바꿨다. 실측: 머리만 18 cm·9 cm 내민 적의 벽 상단을 조준해 사살 확인, 완전히 숨은 적에게는 발동하지 않음(`__graze` 불변).
- **그림자 엄폐물 (`rail.js` `occluders`·`blockedFromCamera`)**: 구역 컬링으로 `visible=false`가 된 엄폐물(레일 42 m 밖)이 레이캐스트에는 계속 걸려 보이는 적의 탄을 막던 문제. 안 보이는 엄폐물은 탄도 시야선도 막지 않는다.
- **로비 조작키 (`profile.js` `hintHtml`)**: 호버+정밀 포인터·터치 0·짧은 변 600 px 이상일 때만 키보드 안내(R·G·1·2·3), 그 외(폰·태블릿·웹뷰·토스)는 터치 안내로 교체.
- **팝업 닫기 (`profile.js` `modal`)**: 모든 팝업(.mc 스크롤 영역 밖) 우상단에 44 px `✕` 고정 버튼. 계급 팝업의 `닫기`는 스크롤 1,094 px 아래라 보이지 않았다. 배경 탭 닫기도 유지, 제목·잔액은 52 px 비켜 둠.
- **하단 배너 (`ads.js`)**: 배너 실측 높이를 `--mgBannerH`로 내보내 로비·일시정지·결과 화면 하단 여백을 `높이+28 px+세이프에어리어`로 계산. 팝업(`#mgModal`)이 떠 있는 동안은 배너를 내린다.
- **타격감 (`gun-sfx.js` · `rail.js`)**: `hit` 게인 상향(폰 스피커에서 총성에 묻혀 안 들림), 처치 전용 `kill` 사운드(몸통 타격 2연타) 추가, 처치 시 `hitStop 0.035`·`shake 0.16`.
- 캐시 버스터 v93→v94 (`index.html`·`en.html` 8개 스크립트). 검증 훅 `RAIL.aimAt(x,y)` 추가(발사 없이 조준만).
- 검증(2026-12-17, Playwright 390×844 · 1280×720, `?gfx=low&shadow=low`): 폰 로비 터치 안내/데스크 키보드 안내 분기, 계급 팝업 `✕`·배경 탭 닫기·배너 복귀, 로비 하단 링크와 배너 겹침 없음(패딩 108 px), 인게임 머리 사격·수류탄·단순 사격 정상, 콘솔·페이지 오류 0. 스크린샷 `downloads/shoot-feedback-fixes-2026-12-17/`.

## v92 변경 요약 (2026-12-17, 고층건물 모델 일부 교체 — 게임플레이 무변경, 해상도 무변경)

- **고층 모델 (`rail.js` `towerSwap`)**: Mint CC0 고층 2종(Modern Office Skyscraper 19,700 tris·3.3MB, Glass Skyscraper Tower 19,172 tris·2.6MB, 무료·출처 표기 불필요·상업 사용 가능)을 출처 CDN(`cdn.mint.gg`)에서 직접 로드해, 유리 고층(`lmGlassTowers`)의 절반(오피스/첨탑 교대)과 숭례문 뒤 스카이라인(`voxSkyline`) 중 높은 것 일부를 교체. 나머지는 기존 커튼월 박스 유지(사용자 지시: 다는 아니고 일부만).
- **폴백**: 박스+크라운이 플레이스홀더로 먼저 서고 모델 도착 시 숨겨짐. CDN 실패 시 박스 그대로. 모델은 종류당 1회만 로드해 클론 재사용, 그림자 끔(원경·성능), `noBlock`.
- **스케일**: 부지는 박스보다 1.25배 넓게, 높이는 맞추되 창 텍스처 세로 늘어남 1.85배 상한. 색조 3종으로 클론 티 안 나게.
- 출처 표기 갱신: `models/CREDITS.md`, `platform.js` 라이선스 목록. 캐시 버스터 v91→v92.
- 드론 비행 사격, 보스 처치 시 스테이지 종료 등 게임플레이 규칙 무변경.

## v91 변경 요약 (2026-12-17, 헬기·소총 고퀄 모델 교체 — 게임플레이 무변경, 해상도 무변경)

- **헬기 교체 (`rail.js` `glbHeliAdd`)**: 샘플 승인받은 3DAssets.dev Light Utility Helicopter(CC0, 25,792 tris, 기존 kazuma 1,094 tris)로 교체. 내장 `rotor-spin` 클립으로 메인·테일 로터 회전, 로터 허브 노드(`rotor-main`)가 보스 약점(`userData.rotor`)을 그대로 담당. 로터 디스크 포함 박스 11.43m를 7.4m로 스케일해 동체 6.4m·캐빈 폭 1.6m를 기존 규격에 맞춤. 문 거너·문 건은 앞으로 이동한 캐빈 문 위치로 재배치.
- **소총 교체 (`rail.js` `glbRifleAdd`)**: 같은 팩 Assault Rifle Loot Spawn(CC0, 25,916 tris, 기존 Quaternius 1,930 tris)으로 교체. 바닥 희귀도 링 2장을 제거하고 눕힌 자세(총열 +Z·탄창 +X)를 `Ry(π)·Rz(−π/2)`로 세워 총열 −Z·탄창 아래, 길이 1.12m·총구 라인을 기존 뷰모델에 맞춤. 탄창·노리쇠 클립은 재생하지 않음(정적).
- **로드 경로**: 바이너리 GLB는 텍스트 푸시로 못 올려 출처 CDN(`cdn.3dassets.dev/assets/28246|28220/v1/model.glb`)에서 직접 로드(구동계 스튜디오와 같은 방식). 실패 시 기존 로컬 모델(kazuma 헬기·Quaternius 소총), 그마저 실패하면 상자 모델 폴백. `glbLoad(name, ok, bad, url)`로 URL 로드 지원.
- **재질 (`glbPaint`)**: 재질별 마감(`{c, rough, metal}`) 지원, 재도색 시 발광(emissive) 제거 — 희귀도 스트립이 옛 색으로 빛나지 않게. 신규 모델은 `flat: false`로 원본 노멀 유지.
- 출처 표기 갱신: `models/CREDITS.md`, `platform.js` 라이선스 목록. 캐시 버스터 v90→v91.
- 드론 비행 사격, 보스 처치 시 스테이지 종료 등 게임플레이 규칙 무변경.

## v90 변경 요약 (2026-12-17, 그래픽 길게 끌어올리기 — 게임플레이 무변경, 해상도 무변경)

- **모바일 릴리프 해제 (`rail.js`)**: 폰에서 노멀/러프니스 릴리프와 CC0 사진 맵이 통째로 꺼져 있던 v77 규칙을 풀었다. 프레임 예산을 못 맞추면 후처리 auto→low가 먼저 빠지고(그 뒤 스테이지부터 평평하게 빌드) 해상도는 끝까지 안 낮춘다. `?relief=0` 강제 평평 경로는 유지. 이방성 상한 모바일 4→8, 데스크톱 8→16.
- **젖은 노면 (`rail.js`)**: 젖은 패치가 더 크고 더 광택 있게(러프니스 0.08), envMapIntensity 0.95로 무드 하늘을 비춘다. 사진 아스팔트는 러프니스 배율 0.6 + 반사 0.85로 젖은 광택, 콘크리트/벽은 0.35.
- **GLB 재질 (`rail.js`)**: 전차·헬기 금속판 노멀 0.52, 메탈니스 하한 0.38, 러프니스 상한 0.72, 반사 하한 0.6. `glbPaint` envMapIntensity 0.2→0.5.
- **후처리 AO (`post.js`)**: 2단 스케일 호라이즌 AO(접촉 링 + 2.4배 바깥 링, GTAO 지향) + 깊이 인식 양방향(bilateral) 블러로 실루엣 헤일로 제거. AO 강도 0.72→0.78.
- **후처리 합성 (`post.js`)**: 블룸 3단 밉(1/16 광역 추가), 브라이트 패스 소프트 니, 미드톤 클래리티, 절제된 방사형 색수차(모서리 ~1.5px, 피격 시 증가), 하이라이트 숄더, AO 깊이 기반 대기 원근(에어리얼 포그, 하늘 제외), 태양 광선 36스텝. 높이안개는 지면 헤이즈 강화 + 고층부 더 빨리 걷힘.
- **프로시저럴 마이크로 PBR (`post.js` `polishScene`)**: 색 맵 없는 평평한 도장/금속/유리 재질(차량·총기·GLB 차체 등)에 공유 노이즈 노멀+러프니스 맵(오렌지필/브러시 결)을 입히고, 맨 금속 반사 하한 0.7. 스폰이 그룹에 붙어 놓치던 재스캔도 주기적으로 돈다.
- **조명/그림자 (`engine.js`)**: 그림자 박스를 조여 같은 맵 크기로 텍셀 밀도 향상, PCF radius, 헤미 0.7·림 0.7·앰비언트 0.11, 노출 1.15.
- **발사감/파티클 (`rail.js`)**: 반동 연동 FOV 펀치(권총 ~0.7°), 날씨 스프라이트 소프트화(비 줄기/눈·먼지 라디얼), 스파크 가산 블렌딩으로 블룸에 걸리게.
- 드론 비행 사격, 보스 처치 시 스테이지 종료 등 게임플레이 규칙 무변경. 캐시 버스터 v89→v90.
- 검증: `node --check` 3파일, 헤드리스 크로미엄(SwiftShader)에서 스테이지 1·dusk 무드 로드 시 콘솔 셰이더 오류·`__postErr`·`__frameErr` 없음, 릴리프 95개 재질 적용 확인. 단 이 환경은 rAF가 극단적으로 느려(저품질·릴리프 끔에서도 동일) 프레임률·실기기 체감은 미확인 — 실기기에서 auto가 low로 떨어지는지 확인 필요.

## v89 변경 요약 (2026-12-17, 그래픽 단계 향상 — 게임플레이 무변경, 해상도 무변경)

- **무드별 PMREM 환경맵 (`rail.js`)**: 반사가 고정된 낮 하늘이라 노을·밤 거리에서도 유리·젖은 아스팔트가 파란 낮을 비추던 문제를 고쳤다. 무드 7종+낮 각각 자기 하늘 팔레트로 PMREM을 굽고 캐시해 `applyMood`에서 `scene.environment`를 교체한다.
- **후처리 (`post.js`)**: AO 탭 4→8·강도 0.68→0.72, 합성에 FXAA-lite(휘도 단차에서만 블렌드), 스플릿토닝 강화(차가운 그림자·따뜻한 하이라이트), 순서 디더(하늘·안개 밴딩 제거), 텍스처 이방성 상한 8→16, envMapIntensity 상한 1.1→1.25.
- **재질 (`rail.js`)**: 상점 유리·차 유리·타워 유리·경찰차 흰 도장·버스 초록 도장을 `MeshPhysicalMaterial` 클리어코트로 교체.
- **AA·해상도 (`engine.js`)**: 모바일 low 경로에 없던 캔버스 MSAA를 켰고, 적응형 해상도 강등을 제거했다(해상도는 낮추지 않는다 — 예산 초과 시 후처리 auto→low와 그림자 티어가 먼저 빠진다).
- 캐시 버스터 v88→v89 (`index.html`·`en.html`).

## v88 변경 요약 (2026-12-17, 그래픽·UI 마감 + 이 문서 정리 — 게임플레이 무변경)

- **게임플레이 규칙은 건드리지 않았다.** 드론은 날아다니며 사격하고(v79), 보스를 처치하면 스테이지가 끝나는 규칙(v80에서 의도된 설계로 확정)도 그대로다. `rail.js`는 이번에 수정하지 않았다.
- **후처리 (`post.js`)**: 합성 단계에 가벼운 언샤프(텍스처 디테일 복원, 해상도 동일·추가 패스 없음)와 그림자 쪽에서 강한 미세 필름 그레인(밴딩 완화)을 넣었다. 블룸 임계값 0.93→0.90·니 0.06→0.09, AO 강도 0.62→0.68·반경 0.95→1.05.
- **재질 마감 (`post.js` `polishScene`)**: 씬 최상위 자식 수가 바뀔 때(스테이지 빌드·스폰)만 순회해 재질·텍스처마다 한 번씩 `envMapIntensity`를 소폭 올리고(상한 1.1), 금속 재질의 거칠기를 0.5로 캡하고, 텍스처 이방성을 최대 8까지 올린다. 정상 프레임 비용은 0이고 해상도는 낮추지 않는다.
- **조명 (`engine.js`)**: 앰비언트 0.16→0.13(평평한 워시 감소), 헤미스피어 0.62→0.66, 웜 림 0.5→0.62, 문라이트 0.14→0.18, 노출 1.12→1.14. 그림자 바이어스를 조여(mid/low) 접지 그림자가 뜨지 않게 했다. 그림자 맵 크기·픽셀 비율 캡은 그대로다.
- **타이틀 UI (`index.html`·`en.html`)**: 시작 버튼 호버 리프트·포커스 링, 사운드/그래픽 버튼 호버, 스플래시 진행바 글로우, `prefers-reduced-motion` 존중.
- **이 문서 정리**: 아래 「0. 한눈에」와 파일 지도가 v70 시절 값(현재 버전·스테이지 수·캐시 버스터·`rail.js` 줄 수)에 머물러 있어 v88 기준으로 고쳤고, v81의 「남은 것」 중 이미 끝난 영어 번역(v82)과 미재현 항목을 분리해 「미재현·보류 항목」 표로 옮겼다. v83의 토스 사본 경고는 v87 동기화로 해소됐음을 표시했다. 옛 버전별 기록(아래 v87 이하)은 역사 기록으로 그대로 둔다.
- 캐시 버스터 `?v=88` (`index.html`, `en.html` 8개 스크립트).

## 미재현·보류 항목 (2026-12-17 정리)

v81 감사에서 「재현이 안 돼 미적용」으로 남았던 항목들이다. **추측으로 고치지 않는다** — 아래 재현 정보가 모이면 그때 손댄다. 재현 제보를 받으면 스테이지·웨이브·난이도·기기/브라우저·직전 행동을 함께 기록할 것.

| 항목 | 상태 | 재현에 필요한 것 |
|---|---|---|
| 피니시 슬로모 소프트락 | 미재현. 클리어 슬로모(`finishing/finishNow`) 구간에서 진행이 멈춘다는 의심만 있음 | 어느 스테이지 보스인지, 슬로모 중 입력(사격·일시정지·뒤로가기) 여부, 결과 카드가 떴는지 |
| `endWave` 재진입 | 미재현. 웨이브 종료가 겹쳐 불릴 가능성만 지적됨 | 웨이브가 두 번 넘어가거나 보상이 중복된 화면/기록 |
| 웨이브 배치 이상 | 미재현. 특정 웨이브 적 배치가 어긋난다는 의심 | 스테이지·웨이브 번호와 스크린샷 |
| 벽 판정 이상 | 미재현. 벽 너머 피격/차단 의심 | 스테이지·위치, 쏜 대상과 결과(`__lastBlocked` 값이면 최상) |
| `sanitizeIntro` | 미재현. 인트로 데이터 정제 경로의 엣지 케이스 의심 | 인트로가 깨지는 스테이지와 세이브 상태 |
| 랭킹/리더보드 | 보류. 서버가 필요해 미구현(v81 결정 유지) | 서버 도입 결정 자체 |
| 죽은 함수·`gong` 분기 | 무해해 그대로 둠(v81 결정 유지) | — |

## v87 변경 요약 (2026-12-15, 깊이 4종 — 웨이브 3택 · 보급고 모듈 · 전술 지원 · 긴급 공수/재정비)

기지 방어 작전(`sv`, v85) 위에 네 가지를 얹었다. 캠페인 23개 작전의 규칙은 그대로이고, 캠페인이 만나는 새 요소는 **보급고 모듈** 하나뿐이다.

- **① 웨이브 3택 업그레이드 (로그라이트)** — `offerSurvUpgrade()` / `survUpApply()` / `survUpTake()`.
  - 웨이브를 **3의 배수로 클리어하거나 보스 웨이브를 잡을 때마다** 카드 3장(`#railUpg`)이 뜨고, 한 장을 고르면 그 판 내내 적용된다. 고르는 동안 판은 멈춘다(`active=false`, 고른 뒤 `t0` 보정으로 시계 점프 없음).
  - 카드 6종: `rapid` 연사력·재장전 +15%(중첩) · `power` 관통·피해(몸통 +1, 보스·장갑 +0.5) · `wall` 방어벽 최대치 +20·즉시 20 수리 · `ammo` 탄창 +6·수류탄 +1 · `tac` 전술 지원 쿨타임 −25% · `blast` 수류탄·포격 반경 +20%.
  - 방어벽 최대치가 바뀌므로 `SURV_WALLMAX`(상수 100)를 직접 쓰던 곳은 전부 **`survWallMax` 변수**로 바꿨다(HUD·결과 카드·기록·`RAIL.survival`). HUD 왼쪽 벽 게이지 아래에 `UPG n` 으로 지금까지 고른 개수를 보여 준다.
- **② 보급고 파츠 장착 (판 밖 영구 성장)** — `profile.js` `PARTS` / `D.parts = {own, eq}`.
  - 보급소 모달에 **🔧 모듈 탭**(`openShop("part")`)을 추가했다. 보급 포인트로 해금하고 **계급(XP)** 으로 상위 모듈을 연다. **두 개까지 장착**되고 모든 작전에 계속 따라간다(가방·스킨처럼 세이브에 남는다).
  - 모듈 4종: `cooling` 냉각 총열(재장전 −22%·반동 −30%, 300P) · `incendiary` 소이탄(맞힌 적이 1.8초 연소, 360P) · `fuse` 확산 신관(수류탄 반경 +40%, 420P) · `ap` 철갑 탄심(보스·장갑 피해 +40%, 500P).
  - `rail.js` 는 `readProfile()` → `readParts()` 로 장착 목록을 읽어 `PART_INC/PART_COOL/PART_FUSE/PART_AP` 로 적용한다(연사·재장전·반동·수류탄 반경·보스 피해·연소 틱).
- **③ 전술 지원 (자동 포탑 / 지원 포격)** — `useTac()` / `stepTac()` / `buildTurret()` / `strikeBoom()`.
  - 기지 방어에서만 화면 왼쪽 아래에 버튼 두 개(`#railTurret` 38초 · `#railStrike` 52초)가 뜬다. 남은 쿨타임이 배지로 보인다.
  - **자동 포탑**: 방어벽 위 플레이어 왼쪽에 거치. 15초 동안 0.5초마다 전방 30 m 안의 지상병을 한 발씩(1 피해) 잡는다. 보스·헬기·장갑차는 노리지 않는다.
  - **지원 포격**: 조준점에 1.15초 뒤 포탄 2발(반경 8 m, 기존 `boomBarrel` 재사용). 폭발 반경은 `blast` 업그레이드·확산 신관과 함께 커진다.
  - 배치는 카메라 기준 `camX − 0.7`(가로 26° 뷰에서도 보이게). 포탑 메시는 `userData.noBlock` 이고 `wallList` 에 들어가지 않아 플레이어 사격을 막지 않는다.
- **④ 긴급 공수·재정비 광고 + v86 동기화**
  - **긴급 공수**: 방어벽이 **최대치의 20% 이하**로 떨어지면 판을 멈추지 않는 카드(`#railAdGrab`)가 한 번 뜬다. 광고를 끝까지 보면 **벽 +50% · 수류탄 +2**, 실패하면 재시도 문구가 뜨고 13초 뒤 사라진다.
  - **재정비 부활**: 기지가 함락돼 결과 카드가 뜨면 **🎬 광고 보고 재정비 부활**(`data-act=svrev`)이 한 판에 1회 붙는다. 벽 50%·체력·탄약·수류탄 +2 로 그 웨이브를 다시 버틴다. 광고를 못 쓰는 환경에서는 버튼 대신 안내 문구를 보여 준다.
  - **v86 동기화**: `toss-boardgames` 의 `.ait` 를 이 소스로 재빌드해 가로 화면 `--native-inset-bottom/right` 인셋 수정이 토스 번들에도 들어간다(이전 번들은 `?v=85`).
  - 모든 새 문구는 한국어/영어 쌍(`en.html`). 캐시 버스터 `?v=87`(index·en 8개 스크립트).
- **검증 훅**: `RAIL.upgradeCards()`·`upgradePick(i)`·`upgradeForce()`·`RAIL.tac()`·`tacUse("turret"|"strike")`·`RAIL.parts()`·`RAIL.survAd()`·`RAIL.survAdOffer()`.
- **검증(2026-12-15, Playwright 390×844 세로·가로, SwiftShader)**: 보급고에서 냉각 총열+확산 신관 해금·장착 → `reloadK 0.78`·`blastR 9.1`, 포탑 전개·사격, 포격 2발, 웨이브 3 클리어에 3택 카드 → 선택 후 `dmg 1`/`wallMax 120` 반영, 벽 16%에서 긴급 공수 카드 → 광고 후 벽 회복, 함락 → 재정비 부활로 벽 50%·보스 웨이브 재개, 소이탄 적중 시 `burnT 1.8`. **콘솔·페이지 오류 0**. 스크린샷 `downloads/shoot-upgrade-2026-12-15/`.

## v86 변경 요약 (2026-12-14, 가로 화면 하단 원형 버튼 — 내비게이션 바 겹침)

- **제보**: 한병전 님이 T50 Mini(Android 15) 실기기에서 **가로 화면 우측 하단 원형 조작 버튼(재장전·수류탄)** 이 안드로이드 내비게이션 바 영역에 겹쳐 보인다고 알려 왔다.
- **원인**: 앱이 edge-to-edge 로 그리는데 두 버튼은 `bottom:max(14px,env(safe-area-inset-bottom))` 만 썼다. 안드로이드 WebView 는 `env(safe-area-inset-*)` 를 0 으로 돌려주므로, 가로 화면에서 바 높이(약 48dp)만큼 그대로 바 위에 얹혔다. 앱 쪽은 `web.setPadding(insLeft,insTop,insRight,insBottom)` 으로 인셋을 잡으려 했지만, WebView 의 패딩은 페이지 레이아웃 뷰포트를 줄이지 않아 `position:fixed` 요소에는 아무 효과가 없었다.
- **수정(웹)**: `rail.js` 의 `#railNade`·`#railReload` 가 `env(safe-area-inset-bottom/right)` 과 `--native-inset-bottom/right`(네이티브 주입값, 기본 0px) 중 큰 값을 쓰게 하고, 가로 화면(`@media (orientation:landscape)`)에서는 두 버튼을 8px 더 띄운다. 세로·다른 UI 위치는 그대로.
- **수정(앱 1.0.8 / v9)**: MainActivity 가 WebView 를 `webWrap` 컨테이너에 넣고 **그 컨테이너에 시스템 바 인셋 패딩**을 준다(패딩이 실제 레이아웃 뷰포트를 줄인다). 그러면 페이지 전체(하단 버튼·일시정지 패널·결과 카드·스토리 대사)가 내비게이션 바·상태 바 안쪽으로 들어온다. 배너 AdView 는 지금처럼 root 아래 `bottomMargin=insBottom`.
- 캐시 버스터 `?v=86` (`index.html`, `en.html`) — 8개 스크립트 전부.

## v85 변경 요약 (2026-12-14, 기지 방어 작전 — 무한 디펜스 모드 신설)

- **모드 신설: 「🛡️ 기지 방어 작전」** — 3장 23개 작전을 끝낸 뒤에도 무한히 즐기는 서바이벌. 캠페인과 별개 스테이지(`setStage("sv")`)로, 1-1 서울 함락의 불타는 대로를 그대로 쓰되 웨이브·동선·시계를 새로 짠다.
  - **진입**: 타이틀 「작전 개시」 바로 아래 `.mSurv` 카드(`#mgSurv`, 최고 WAVE 표시) → `MG.playSurvival()` → `RAIL.begin(ctx, "sv")`. 연습·난이도·계급·보급품은 캠페인과 동일하게 적용된다.
  - **한 자리 방어**: 9개 웨이브 슬롯이 모두 같은 사격선(`SURV_HOLD = [0, 5.6]`)에 서므로 카메라가 이동하지 않고, 가림막도 슬롯 0의 것만 만들어 9개 슬롯이 **공유**한다(`prebuildCovers`). 슬롯 9개를 다 돌면 다시 슬롯 0으로 돌아오고 `survCycle`이 올라간다.
  - **슬롯 편성(차례로 몰려온다)**: ① 보병 → ② 보병+돌격조 2 → ③ 보병+드론 2 → ④ 보병+장갑차(convoy) → ⑤ **보스** → ⑥ 보병+공격헬기 → ⑦ 돌격조 3 → ⑧ 드론 2+장갑차 → ⑨ **보스**.
  - **웨이브가 거듭될수록 강해진다**: 사이클마다 지상병 HP +1(최대 +3), 보스 HP ×(1+0.14×사이클). 장갑차·드론은 3웨이브부터, 헬기는 6웨이브부터.
  - **기지 방어벽(HP 100)**: 사격선 바로 앞(z+3.0)에 모래주머니 벽(박스 병합 1드로우). HUD 왼쪽 HP 아래 `벽` 게이지. 시간 표시는 `TIME` → `WAVE`로 바뀐다.
    - **피해 경로**: ① 돌격병이 벽에 도달하면 −8(그 자리에서 폭발, 플레이어 피해 5) ② 웨이브를 제한 시간 안에 못 끝내면 −15 ③ 드론이 플레이어에게 자폭하면 −4.
    - **0이 되면 기지 함락** → 결과 카드(`finish(ctx,false)`). 목숨을 다 잃었을 때와 같은 종료.
  - **웨이브 클리어 보급**: 점수 `300 + 웨이브×60`, 체력 +12, 탄약 풀 충전, 수류탄 +1, 벽 +8, 그리고 “WAVE n 클리어” 팝업·무전.
  - **보스는 웨이브다**: 보스 사망은 `finish()`로 모이므로 `finish` 첫머리에서 `SURV`면 `survBossDown()`으로 갈라 보너스(+1200+웨이브×100) 후 다음 웨이브를 부른다. 보스전 연출(컴뱃 톤·슬로모·보스 태그)은 `survWaveClear`에서 원상복구한다.
  - **기록**: `MGProfile.recordSurvival()` → `D.bestSurvival = {wave, score}`(최고 웨이브·점수), `D.svRuns`, XP·보급 포인트 지급. 결과 카드는 별 대신 `WAVE n`과 벽 게이지를 보여 주고, 버튼은 다시 하기·타이틀·자랑하기·이미지 저장·포토 모드(다음 작전·광고 이어하기 없음).
  - **훈장 2종 추가**: 🛡 `철통 방어`(벽 피해 없이 WAVE 10) · 🏰 `마지막 보루`(벽 12% 이하로 WAVE 5 사수). 훈장실 요약에 기지 방어 최고 WAVE 표시.
  - **다국어**: 무전·HUD·카드 문구 모두 한국어/영어 쌍. `en.html`에서 `WAVE`·`WALL`·`BASE DEFENCE`로 나온다.
  - **검증 훅**: `RAIL.survival`(wave/cycle/wall/hurt/boss), `RAIL.survivalInfo()`, `RAIL.wallHit(n)`, `RAIL.breachers()`.
  - **주의(성능)**: 벽은 반드시 `mergeGeos` + 단순 재질로 만든다. `InstancedMesh`(특히 `SOL.sand` 같은 map·bump·env 공유 재질)로 만들면 이 r128 + SwiftShader 조합에서 `THREE.WebGLProgram: shader error`가 났다. 벽은 `userData.wall`을 붙이지 않는다 — 붙이면 `wallList`에 들어가 **플레이어 사격이 자기 벽에 막힌다**.
- 캐시 버스터 `?v=85` (`index.html`, `en.html`) — 8개 스크립트 전부.

## v83 변경 요약 (2026-12-14, 프레임·그래픽·난이도 + 엔딩 특전·훈장실)

- **① 프레임 — 매 프레임 재계산/할당 제거** (`rail.js`, `post.js`)
  - `frame()` 끝의 디버그 페이로드(`__railDbg`)와 화면 투영(`__aimSpot`·`__pickupSpot`·`__pickupPts`)이 매 프레임 posts를 12번 filter/map하고 pickup·air마다 `new Vector3()`를 만들었다. 이제 `__railDbg`는 5Hz, 투영은 10Hz로 갱신하고 풀링한 Vector3 두 개(`_pv`,`_pv2`)를 쓴다. `?dbg=1`이면 예전처럼 매 프레임(자동화 점검용).
  - `stepThreatArrows`: off-screen 적마다 new Vector3 + 객체 + 매 프레임 DOM 쓰기 → 풀링 벡터 + 6개 고정 슬롯, 화살표가 1px 이상 움직였을 때만 `left/top/transform` 기록.
  - `stepFires`: 매 프레임 `map().sort()`로 가장 가까운 화재 2개를 찾아 점화 2개를 배치 → 0.25초마다 두 개의 최소값으로 선정(할당 0).
  - `stepAlly`(right/fwd), `post.js` 태양 광선 프로브 벡터 풀링. `boomFx` 링 지오메트리는 공유(`_ringGeo`).
- **② 그래픽 — 가볍게 눈에 띄게** (`rail.js`)
  - **하늘 광원**: `applyMood`가 태양 할로(또는 밤에는 달 + 할로)를 원경 평면에 추가. 조명·지오메트리 증가 없이 블룸이 실제 광원처럼 만든다(`window.__skyGlow`).
  - **적 머즐 할로**(`muzzleHalo`): 공유 plane 1장 + 공유 머티리얼 1개, 0.085초.
  - **보스 약점 글로우**(`stepBossWeakGlow`): 피해표가 보상하는 파츠(흡기구·발사관 랙·로터)에 맥동하는 additive 글로우 2개. `clearStage`에서 정리.
  - **페이즈 전환 연출**(`bossPhaseCheck`): 충격 링(`shockRing`) + 플래시 + 히트스톱 + 카메라 흔들림.
- **③ 난이도 — TTK 기준으로 보스 곡선 평탄화**
  - `ROSTER` 16종 보스 HP 재조정(보스 종류별 실제 처치 비용 반영). 3장의 108→110→52→46 톱니를 100→104→74→78로, 2-3/2-6 지휘관은 40→52/58, 3-1 60→72. `STAGES`의 `bossHp` 리터럴도 ROSTER와 동기화.
  - 제한시간: 2-3 360→400, 3-1 360→384, 3-5 380→404, 3-9 400→440(최종 보스 140 + 호위).
  - `genWaves`에 `opt.pace`(웨이브 제한 초 가감) 추가, 3-6·3-7은 −1초.
- **④ 엔딩 특전 — 전 작전 개방 + 황금 총기** (`profile.js`, `rail.js`)
  - 3-9(최종) 클리어 시 `D.end=1` 저장(1회): `unlocked()`가 모든 작전을 열고, `D.goldOn=1`로 황금 총기를 켠다. +2000P · 행운 상자 3개.
  - 황금 총기: 권총 외장 `gold` 강제, 예광탄·머즐 라이트 금빛, 재장전 ×0.72, 장갑·에어프레임/보스 피해 ×1.15, HUD에 `GOLD` 표시. 타이틀 메뉴와 훈장실에서 토글(`MGProfile.setGold`).
- **⑤ 전적 · 훈장실 모달** (`profile.js`)
  - 스테이지별 최고 랭크 **S/A/B/C**(`rankOf`: 별3+명중 40%또는 노피격=S, 별3=A, 별2/콤보8=B, 그 외 C, CONTINUE는 A까지), 최고 점수·콤보·명중률·노피격 저장(`D.best[id].rank/combo/acc/noHit`).
  - 타이틀 「🎖 훈장실 · 전적」: 클리어/S/별/훈장 요약, 3장 23개 랭크·기록 표, 훈장 14종, 엔딩 특전 상태·토글. 결과 카드에는 랭크 배지와 엔딩 배너.
  - 기존 세이브 호환: `Object.assign(blank(), raw)`로 새 필드가 기본값으로 채워지고, 옛 기록은 랭크 없음(–)으로만 보인다.
- 캐시 버스터 `?v=84` (`index.html`, `en.html`) — v83을 받아 둔 브라우저가 화재 조명 수정 전 스크립트를 캐시로 들고 있지 않도록 바로 올렸다.
- **토스 사본 상태**: `work/toss-boardgames/games/shoot-right-now/`는 `src/`가 남아 있지 않고 `.ait`도 2026-11-29(v74 무렵) 것이라 v75~v83 변경이 통째로 빠져 있다. 다음 `.aab`/`.ait` 빌드는 `work/hwani-gallery/shoot-right-now/`를 기준으로 만들어야 하고, 토스 사본은 패치가 아니라 `platform.js`/`ads.js` 훅을 포함한 **전체 재복사**가 필요하다. (**v87에서 `.ait` 재빌드로 해소** — 위 v87 항목 참조.)

## v82 변경 요약 (2026-12-11, 영어판 미션 무전/인트로 번역)

- **한국어 문구는 그대로.** 모든 미션 무전·인트로에 영어 쌍을 추가했을 뿐, 한국어 텍스트는 한 자도 바꾸지 않았다. `en.html`(영어판)에서 미션 중 무전이 영어로 나온다.
- **방식**: 기존 필드는 그대로 두고 `*En` 형제 필드를 추가했다 — `bossRadio`/`bossRadioEn`, `introLines[].text`/`textEn`, 웨이브 `radio`/`radioEn`. 호출부는 `KO ? 한국어 : (영어 || 한국어)`로 선택한다. 기존 필드를 건드리지 않아 v79/v80/v81 PR과 충돌하지 않는다.
- **번역 범위(248문장)**: 인트로 46문장, 보스 무전 23개, 웨이브 무전 31개, `genWaves` 스테이지 무전 17개 스테이지×7문장, 1-1 전용 무전 7문장, 산발 무전(추격·낙하·상륙·헬기 격추 등) 22문장.
- **`genWaves`**: 4번째 인자 `radiosEn`을 추가했다(기존 `opt`는 5번째로 이동). 웨이브 정의에 `radioEn` 필드가 생긴다.
- **보스 무전 7개**: v80(PR #51)이 고친 1-2 저격수·1-5 드론·1-8 다연장·1-6 해안포·3-3 드론·2-4 저격수·3-4 자주포 무전은, 이 PR의 영어가 v80의 **고친 한국어**를 기준으로 번역됐다. #51이 머지돼 한국어가 바뀌었고, 영어는 그에 맞는다.
- 캐시 버스터 `?v=82`.

## v81 변경 요약 (2026-12-11, 감사 나머지 전부 — 코드·밸런스·BGM·UX)

- **보스만 잡으면 끝나는 규칙은 유지.** v80과 같은 결정.
- **코드 정확성**: `stepPost`/`livingHostiles`/`exposedHostiles`/헬기 낙하 체크/다잉 루프/`__railDbg`/`shootRay`에 `p.e` 가드 추가; 전차·포병 다잉 애니메이션 이중 실행 방지(다잉 루프에서 `apc`/`art` 제외); `endWave`의 죽은 `if (bossPost)` 제거; `heliRockets` 미사용 `u` 제거·메시 가드; `frame`의 `startWave`/`startBoss`를 `try/catch`로 감쌈; 부활 시 보스 태그·보스탄·투척탄·수류탄·로켓 정리; 드론·포병 일제사격·헬기 로켓 `setTimeout`에 스테이지 식별자 가드; `STAGES` 리터럴의 `bossKind`/`bossHp` 11곳을 ROSTER와 동기화; 특수무기 빈 탄창 발사 방지(`fire()`); `profile.go()`의 알 수 없는 스테이지 가드; 아바타 스냅샷 재시도 10회 제한; `leavePage()` 히스토리 없음 안내; `platform.js` 오디오 가드를 `webkitAudioContext`까지 확대; `post.js` `broken` 플래그를 일시적 실패와 구분(3회 재시도 + 고화질 재선택 시 재시도); `gun-sfx.js` `ac()` 생성 실패 시 null 반환·효과음 14곳 가드·`bgm()` null 가드; 프레임 오류 10회 연속 시 새로고침 안내(`engine.js`).
- **밸런스**: 웨이브 클리어 시 HP +15 회복; 중반 헬기(9)·장갑차 HP에 `DIFF.boss` 적용; 보스 HP 곡선 다듬기 — 2-3 지휘관 26→40, 3-7 지휘관 34→46, 최종 보스 120→140(최대).
- **BGM**: 보스 진입 시 `bgm(true, true)` 직접 호출(최대 1.6초 지연 해소); `fall` 112→124 BPM·킥/베이스 강화(애도 분위기는 유지); 곡 재배치 — 2-4 의정부 `dmz`→`summit`, 2-6 철원 `dmz`→`seoul`, 3-8 신의주 `dmz`→`pyongyang`, 3-4 남포 `landing`→`dmz`, 1-4 광주 `retreat`→`seoul`, 3-6 흥남 `pyongyang`→`landing`.
- **UX**: 세로 화면 무전 상자를 보스 게이지 아래로 이동·일시정지 버튼 z-index 48·44px; COMBO/ARMOR 겹침 해소; 튜토리얼에 드래그 조준·'오사' 뜻·보스전 단계 추가, 터치 기기 키보드 힌트 숨김; 경주 인트로 "탑과 대"→"석탑과 대릉원"; 광고 미리보기 한/영·광고 대기 90초→15초·전면광고 스킵을 성공으로 기록하지 않음·`show()` 동기 예외 가드; 결과 화면 오늘의 작전 2배 버튼 실패 안내; 보급 광고 카드를 피버 배너 위로 이동; 결과 카드 좁은 화면 제목 크기; 터치 타깃 확대(스토리 건너뛰기 44px 등).
- **남은 것**: 영어판 미션 무전/인트로 전면 번역은 v82에서 완료. 랭킹/리더보드(서버 필요)와 미재현 항목(웨이브 배치·벽 판정·`sanitizeIntro`·피니시 슬로모 소프트락·`endWave` 재진입)은 위 「미재현·보류 항목」 표로 옮겨 관리한다.
- 캐시 버스터 `?v=81`.
## v80 변경 요약 (2026-12-11, 심각한 버그·밸런스 수정 — 보스전 종료 규칙은 그대로)

- **보스만 잡으면 끝나는 규칙은 유지.** 보스 사망 시 스테이지 종료는 의도된 규칙으로 확인하고 건드리지 않았다.
- **`clearPath` 이름 충돌** (`rail.js`): 트럭 경로 우회용과 건물 철거용이 같은 이름이라 호이스팅으로 나중 정의만 이겨, 트럭 우회가 단 한 번도 동작하지 않았다. 우회용을 `detourPath`로 개명하고 호출부를 맞췄다.
- **손상된 세이브가 타이틀을 망가뜨림** (`profile.js`): 저장값에 `best: null`이 있으면 `Object.assign`이 빈 객체를 덮고 `starsTotal()`이 `Object.keys(null)`에서 터져 스테이지 버튼 없는 빈 타이틀이 됐다. `best`가 객체가 아니면 `{}`로 복원하고 `starsTotal()`도 가드했다.
- **AO 깊이 패스 예외 시 빈 화면** (`post.js`): 복원 코드가 렌더 호출 뒤에 있어, 깊이 패스가 던지면 `overrideMaterial`이 `depthOnly`인 채로 남고 이후 모든 프레임이 아무것도 그리지 않았다. `try/finally`로 복원을 보장했다.
- **포병 보스 진지 이동 불가** (`rail.js`): `startBoss`가 `moveT`를 apc가 아니면 `undefined`로 덮어 mlrs/spg의 이동 타이머가 NaN이 됐다. apc일 때만 대입하고 art의 9~13초 초기값을 보존했다.
- **`man` 보스 HP 무시** (`rail.js`): ROSTER는 26/34인데 실제 HP는 고정 16이었다. 다른 보스 종류처럼 `STAGE.bossHp`를 적용한다.
- **제한시간이 실패 조건이 됨** (`rail.js`): `clock`은 표시만 하고 0이 돼도 아무 일도 없었다. 시간 초과 시 목숨을 다 잃은 것과 같은 CONTINUE? 창이 뜬다. 연습 모드는 제외, 일시정지·스토리 시간은 `t0`를 미뤄 이미 제외된다. 이어하기·광고 부활 뒤에는 시계를 처음부터 다시 준다(`clockOut` 플래그, 아니면 바로 다시 시간 초과가 뜬다).
- **웨이브 타임아웃 보상 회수** (`rail.js`): 시간이 다 돼 웨이브가 끝나면 남은 적이 있어도 클리어 보상 500점을 받았다. 타임아웃 종료는 도달 불가 적 대비 안전장치로 남기되 보상은 주지 않는다.
- **1-1 난이도 완화** (`rail.js`): 첫 스테이지 보스 전차 HP 90 → 60(2차전은 유지). 다음 스테이지 보스 30과의 격차가 줄었다.
- **장갑차 권총 grind 완화** (`rail.js`): 장갑 몸통 피해 0.5 → 1. 약점 5·RPG·수류탄은 그대로.
- **보스 무전 7개 교정** (`rail.js`): ROSTER 변경 뒤 무전이 실제 보스와 달랐다 — 1-2·2-4 저격수, 1-5·3-3 드론 지휘관(편대 전멸 뒤 조종관 노출 규칙도 무전에 넣었다), 1-8 다연장, 1-6 해안 포진지, 3-4 자주포. 드론 보스 이름도 "드론 조종관"/"DRONE OPERATOR"로 통일했다(`rail.js` 컷인, `profile.js` 미션 카드).
- **이어하기 문구 교정** (`rail.js`): 한국어 "별 3개는 놓칩니다"는 "별 3개를 전부 놓친다"로 읽혀 영어와 달랐다 → "3번째 별은 놓칩니다".
- **소리 켜기 분기 수정** (`engine.js`): `state === "play"`는 `{mode: ...}` 객체라 항상 거짓이어서, 음소거 해제 시 BGM이 여기서 안 돌아왔다 → `state.mode === "play"`.
- 캐시 버스터 `?v=80`.

## v79 변경 요약 (2026-12-11, heritage BGM 전투화 · 드론 보스 수정)

- **heritage BGM 전투화** (`gun-sfx.js` `SONGS.heritage`, 경주 1-5 · 수원 화성 2-5): 트라이앵글 리드·126 BPM·2마디마다 징이 전쟁 상황과 안 어울린다는 피드백. 같은 A단조 프레이즈를 유지하되 BPM 140, 리드 쏘우투스, 뿌리 Am–F–Dm–G, 촘촘한 베이스·킥(`[0,3,6,8,11,14]`), 스네어 롤 추가, 징 제거. 보스전에는 BPM이 14 더 올라간다.
- **드론 지휘관 `drone` 수정** (`rail.js`, 경주 1-5 · 개성 3-3): 문서상 의도(편대 전멸 뒤 4.6초만 노출)와 달리 일반 엄폐 사이클이 조종관을 드론이 살아 있을 때도 내밀어, 조종관만 쏘면 보스전이 끝났다.
  1. `stepPost`에서 `droneOp`는 노출 창(`exposeT > 0`)이 아닐 때 항상 `hidden`으로 강제 — 노출 창이 아니면 맞힐 수도 없다.
  2. 드론이 날아오면서 사격한다(`stepDroneUnit`): 비행 경로는 그대로, 날아다니는 채로 약 2초마다 조준 사격(피해 6, 트레이서·총성). 코 앞까지 오면 자폭(피해 12)은 그대로. 드론 모델에 코 앞 총구 마커(`userData.muzzle`)를 달아 트레이서가 드론에서 나가게 했다.
  3. 드론 격추는 보스 게이지를 깎는다(`droneBlow`): 격추당 2, 단 게이지가 1 밑으로는 안 내려간다 — 마지막 한 방은 노출된 조종관을 직접 쏴야 끝난다.
- 캐시 버스터 `?v=79`.

## v78 변경 요약 (2026-12-09, 보스 다변화 — 23개 작전 9종 보스)

- **신규 보스 3종** (기존 탱크·헬기·지휘관과 같은 규칙: 상자 파츠, 같은 피해표, 같은 게이지·컷인)
  1. **적 저격수 `sniper`** (`stageBossSniper` / `stepSniper`): 엄폐물 사이를 옮겨 다니며, 사격 전 **붉은 레이저 조준선**을 1.35초 보여 준다. 예고 중에 한 발이라도 맞히면 조준이 깨지고(`__sniperBroken`) 연막과 함께 **다른 엄폐물로 순간 재배치**(`__sniperMoves`), 아니면 26 피해의 고위력 사격. 총열이 길고 후드·스코프를 얹은 모델.
  2. **드론 지휘관 `drone`** (`stageBossDrone` / `stepDroneOp` + `makeDroneUnit`): 본체는 엄폐물 뒤에서 지휘하고 2~3기 편대를 순차 사출. 날아오는 드론은 사격으로 **요격 가능**(`__droneDown`), 맞으면 폭발·피해(`__droneHits`). 편대를 다 떨어뜨리면 지휘관이 **무방비로 드러나**(`__droneExposed`) 4.6초간 그대로 쏠 수 있다.
  3. **포진지 `art`** (`stageBossArt` / `stepArt` / `makeArtModel`): `artKind` = `mlrs`(6륜 다연장 트럭·8연장 발사관) / `spg`(궤도 자주포) / `coastal`(콘크리트 해안 포진지). 1.7초 예고 뒤 **일제 사격**, 로켓은 기존 `spawnBossShot("missile")` 경로라 **공중 요격 가능**. 앞쪽 흡기구가 약점(5 피해, 나머지 0.5). `spg`·`mlrs`는 사격대 사이를 이동하고 `coastal`은 고정.
- **기존 보스 분화(스테이지 옵션)**
  - `bossPhase2`: 차체 격파 후 **승무원 하차 2차전**(`bossPhase2`, 리더 hp 20 + 호위). 서울 함락(1-1)·한강(2-2)·신의주(3-8)에 적용, 3-8은 3명.
  - `bossNight`: 밤 스테이지에 **회전 서치라이트**(`bossSearchRig`/`stepBossBeam`) — 빔이 플레이어를 훑는 동안 조준이 1.4배 빨라진다(울산 1-7, 부산 1-8).
  - `bossEscort`: `shield`(방패병 2명, `addShield`) 또는 `assault`(측면에서 달려오는 돌격조 3명).
  - `bossMark`: 스테이지별 부대 색 띠·지붕 패치(`bossMarkings`) — `.glb`가 차체를 다시 칠해도 남는다.
- **23개 작전 보스 배치**(전투 순서, 같은 보스가 연속되지 않음):
  1-1 전차(P2) · 1-2 저격수(방패) · 1-3 장갑차 · 1-4 헬기 · 1-5 드론 · 1-6 해안포진지 · 1-7 전차(야간) · 1-8 다연장(야간) ·
  2-1 헬기 · 2-2 장갑차(P2) · 2-3 지휘관(방패) · 2-4 저격수 · 2-5 전차(돌격) · 2-6 지휘관(돌격) ·
  3-1 장갑차 · 3-2 헬기 · 3-3 드론 · 3-4 자주포 · 3-5 전차(돌격) · 3-6 헬기 · 3-7 지휘관(방패) · 3-8 전차(P2+돌격) · 3-9 총사령관.
  스토리 보스 정체성은 유지: 1-1 서울 전차, 3-2 평화의 집 헬기, 3-9 백두산 차 대좌, 3-8 신의주 최종전.
- **미션 카드**(`profile.js`)의 보스 이름도 새 편성에 맞춰 갱신.
- 디버그 훅: `RAIL.roster()`(23개 편성), `RAIL.bossInfo()`(종류·이름·hp·상태·드론/호위/차체·빔/레이저/일제사격), `__mk.art('mlrs'|'spg'|'coastal')`, `__mk.drone()`, `__mk.sniper()`, `__mk.droneop()`.
- 캐시 버스터 `?v=78`.

## v76 변경 요약 (2026-12-05, 손맛·배포 용량)

- **진동(햅틱)**: 사격·명중·헤드샷·격파·폭발·재장전·피격에 `navigator.vibrate()` 짧은 진동. 미지원 브라우저에서는 조용히 넘어가고, 일시정지 메뉴의 `📳 진동` 스위치(기본 켜짐, `srn_haptics`)와 소리 끄기 상태를 따른다. 연발·산탄처럼 한 프레임에 여러 번 맞는 순간은 45~70ms 한 번으로 묶는다.
- **용량**: 실행에 쓰이지 않는 문서용 스크린샷 `preview/`(10장, 6.98MB) 삭제 — 폴더 12.41MB → 5.43MB(-56%). `ANDROID_HOOKS.md` §5의 `preview/` 제외 안내도 함께 정리.
- 캐시 버스터 `?v=76`.

## v74 변경 요약 (2026-12-05)

- 연습 모드 안내 문구를 실제 동작에 맞게 수정(해금된 작전만 선택). 해금 로직은 그대로.
- 한국어 UI에 `word-break: keep-all`을 넣어 결과 제목·튜토리얼 등에서 단어가 가운데 잘리지 않게 함.
- 일시정지 그래픽 버튼을 메인 메뉴와 같은 표기(그래픽 자동/높음/낮음, Graphics: auto/high/low)로 통일하고, 토글 후 pref 기준으로 갱신.
- 공유 이미지 파일명을 `shoot-right-now-*.png`로 변경. localStorage 키를 `myeolgong_*` → `srn_*`로 옮기고, 기존 값은 한 번 복사한 뒤 옛 키를 지움. 초기화는 옛 키와 새 키를 모두 삭제.
- 파비콘·apple-touch-icon 추가(아이콘 v4). 캐시 버스터 `?v=74`.

## v73 변경 요약 (2026-12-04, v72 뒤로가기 보완)
- **앱인토스**: `platform.js`가 `window.Toss.inToss` / `window.AppsInToss` / `?ads=toss`로 토스를 감지(ads.js와 같은 신호). 토스 안에서는 `MGBack()`이 항상 `false`, history sentinel도 넣지 않음.
- **웹 뒤로가기**: 메인 메뉴(열린 창 없음)에서는 sentinel을 빼서 브라우저 뒤로가기로 이전 페이지에 나갈 수 있음. 작전·창이 떠 있을 때만 sentinel을 넣음. 종료 확인 창의 "종료"는 네이티브 `exitApp`이 없으면 이전 페이지로 이동.
- **타이틀 하단**: `mgTut`(훈련 다시 보기) 옆에 개인정보처리방침 · 오픈소스 라이선스 · 데이터 초기화 링크 추가(가로 폰에서는 `.mFoot`이 숨겨지므로 ⚙ 설정도 유지).
- **리뷰 훅**: 2장 한정 → 작전 1-3 이후(전쟁 순서 index ≥ 2) 첫 클리어 결과 카드에서 1회.
- **백그라운드 소리**: 백그라운드 중 새로 만들어지는 AudioContext도 바로 suspend.
- 캐시 버스터 `?v=73`. `ANDROID_HOOKS.md`에 `preview/` 제외 안내 추가(폴더는 v76에서 삭제).

## v72 변경 요약 (2026-12-04, WebView 보강: 뒤로가기·화면 유지·로딩·스토어 신뢰)

- 새 파일 `platform.js` (index/en 모두 three.js보다 먼저 로드), 캐시 버스터 `?v=72`, 안내 문서 `ANDROID_HOOKS.md`.
- **뒤로가기**: `window.MGBack()` — 작전 중 → 일시정지, 열린 창/스토리/모달 → 한 단계 닫기, 결과 카드 → 메뉴, 일시정지 → 계속, 메인 메뉴 → 종료 확인(`MGNative.exitApp()`/`Android.exitApp`). 웹은 history sentinel + popstate로 브라우저 뒤로가기도 같게(`?nobacktrap`로 끔).
- **화면 유지·백그라운드**: 작전 중 Screen Wake Lock(+`keepScreenOn`), 숨김/pagehide/blur → 일시정지 + 모든 AudioContext suspend·미디어 pause, 복귀 시 일시정지 유지·소리 복원.
- **로딩**: 인라인 CSS 스플래시 + 진행률, 준비되면 사라짐.
- **용량**: `_tmp/`(미사용 중복 GLTFLoader·캐릭터) 삭제, 캐릭터 스킨 27장 PNG→무손실 WebP(픽셀 동일, 645KB→417KB).
- **스토어 신뢰**: 타이틀 아이콘 줄에 ⚙ 설정 → 개인정보처리방침(en은 `#en`)·오픈소스 라이선스·데이터 초기화(확인 후 `myeolgong_*`/`mg*` 키 삭제 후 새로고침). 2장 작전 첫 클리어 결과 카드에서 `requestReview()` 1회.

## v70 변경 요약 (2026-11-27, RPG · 후반 7개 스테이지 개편)

- **저격총(`sniper`) 제거 → RPG(`rpg`)**: 보급소 `RPG 출격`(200P, 로켓 4발), 길 위 로켓 상자(스테이지당 1개 보장), 콤보 보상(`smg`↔`rpg` 교대). 1인칭 발사관(`weaponRig.rpg`), 로켓이 조준점으로 비행(연기 꼬리) 후 **반경 7.2m 스플래시** — 보병 처치, 드럼통·상자 연쇄, 공중 포탄 요격, 장갑차 18·헬기 10 피해. 발사음 `GunSFX.rpg`, 폭발음 `boom`. 스코프 오버레이·`aimFov` 저격 줌·관통(`sniperPierce`) 삭제.
- **17~23 스테이지 경로 개편**: `city.turns`로 7개 전부 고유 커브(울산 항만 S, 의정부 스위치백, 원산 만, 남포 둑길, 강릉 해안 S, 철원 농로, 신의주 강변). `bendCityStage`가 path·waves·boss·엄폐·드럼·상자를 함께 휘고, `clearPath()`가 커브 안으로 들어온 건물을 제거.
- **템포**: 후반 7개 스테이지는 `tight` 웨이브(14m 간격) + 경로 시작을 첫 구역 6m 앞으로 당겨 시작 1초 내 첫 교전.
- **보스 다양화**: 17 전차 / 18 공격헬기 / 19 지휘관 / 20 전차(갑문) / 21 공격헬기 / 22 총사령관(노동당사) / 23 전차(철교). 연속 중복 없음.
- **지역 오브제**: `lmFurnace`(울산 용광로·굴뚝), `lmGate`(의정부 고개·신의주 국경 검문소 아치), `lmRuinHall`(철원 노동당사), `lmBreakwater`(원산·강릉 방파제+등대), `lmContainers`, `lmRocks`, `lmTrussBridge`(신의주 철교), 소나무 숲(`city.pine`).
- 검증 훅: `RAIL.layout()`(path·waves·boss·pathLen), `window.__rocketShot`, `window.__rocketBooms`, `window.__clearPath`.

## v69 변경 요약 (2026-11-26, 4대 업그레이드)

- **(1) 보급 무기 3종 · 피버 타임** — `WEAPONS`에 `sniper` 추가(5발, 관통 2명, 0.6× 화각 스코프), `smg`는 돌격소총(AR)으로 표기. 보급 상자·콤보 보상에서 지급되고, 콤보 8·16마다 `comboReward()`가 무기/수류탄을 준다.
  피버: 4초 안 헤드샷 3회 또는 콤보 12에서 6.5초간 탄창 무한·발사 간격 0.62배·데미지 2배, 화면 금빛 틴트와 `FEVER TIME` 바.
- **(2) 파괴 오브젝트 · 보스 약점/요격** — 모든 웨이브 전투선에 드럼통(`addBattleProps`, 스테이지당 11~20개)과 나무 상자 엄폐물 2개(`addWaveCrates`, 내구도 3·부서지면 뒤의 적 노출).
  보스 약점: 헬기 로터 허브 2배(`__weakHits`), 기존 장갑차 배기구 5배 유지. 전차·장갑차 주포와 헬기 로켓이 이제 **실제 투사체**(`bossShots`)로 날아오고, 사격으로 요격하면 300점 + `INTERCEPT!`(`__intercepts`).
- **(3) 총기 액션 · 파티클** — 슬라이드/노리쇠/펌프가 발사마다 왕복, 총구 포인트라이트 7.4로 강화, 금속·목재·콘크리트별 탄착 파티클(`impactFor`), 1인칭 스코프 오버레이, 무드별 부유 입자(모래·불티·비·눈, `addMoodMotes`).
- **(4) 시네마틱** — 스테이지 진입 2초 팬(`buildIntroCam`, 손으로 만든 `introCam`이 없는 스테이지용), 보스 등장 시 2초 줌인 + 이름표(`bossFocusStart`·`bossTagStep`, `#railBossTag`).
- 검증 훅: `RAIL.fever()`, `RAIL.spawnShot()`, `RAIL.shootShot()`, `RAIL.shootDrum()`, `RAIL.shootCrate()`, `RAIL.crateInfo()`, `RAIL.upgradeState()`, `RAIL.bossFocus()`, `window.__noStory=1`(헤드리스 스토리 생략).

## v65~v68 변경 요약 (2026-11-25~26)

- v68: 물 표현 업그레이드(19 원산 바다·23 압록강), 17~23 스테이지 추가
- v65: 개인정보처리방침(12세+), 작전 사이 전면광고, 메뉴·일시정지 배너
- v66: Poly Haven CC0 실사 텍스처 적용(아스팔트·해변 모래·풀·바위·회벽·콘크리트·강판), 쓰지 않는 정규식 상수 정리
- v67: 모바일 렉 최적화(그림자·드로우콜·픽셀 부하)

※ 아래 §8 '남은 것' 목록은 v10 시절 기준이라 현재 코드와 다릅니다(Stage 3, 수류탄, 튜토리얼은 이미 구현됨).

## 0. 한눈에

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/Hwani27/hwani-gallery (브랜치 `main`) |
| 라이브 | https://hwani27.github.io/hwani-gallery/shoot-right-now/ |
| 영어 페이지 | https://hwani27.github.io/hwani-gallery/shoot-right-now/en.html |
| 갤러리 카드 | `index.html`의 `shoot-right-now/` 카드 → `thumb.png` |
| 폴더 | `shoot-right-now/` (완전 독립 빌드) |
| 현재 버전 | **v144** (폭발 차량 Quaternius Cars Pack CC0 7종 교체 · 전조등·후미등 발광 · 경찰 경광등 교대 점멸 + PointLight) · **v143** (랭크 기준 공개) · **v122** (그래픽 높음 옵션 제거 — 그래픽 보통·낮음 2단계 · 캐시 버스터 v=124) · **v121** (타격감·연출 고도화 · 엄폐 템포/초반 보스 HP) · **v110** (연쇄 폭발 차량 SUV·Cybertruck GLB 교체 · 베이크로 바퀴만 남던 문제 수정 · 가로 무전창 버튼 겹침 수정) · v109 (성능 R1·R2·R3·R9·R11·R8) · v108 (소총·헬기 투명 파츠) · v107 (BGM 업그레이드 · 인게임 HUD 리뉴얼 · low 밝기 보정) · v106 (타이틀·일시정지 메뉴 리뉴얼 — 라이브 3D 배경 + 글래스 UI) · v105 (그래픽 중간 프리셋 · 높음 허연 화면 수정) · v104 (난이도 글자 가림 수정) · v103 (옛 안드로이드 시스템 바 대비) · v102 (v101 재점검 4건) · v101 (민간인 구분·적중감 + 배너가 팝업 가림 수정) · v100 (검은 화면 수정) · v99 (외부 모델 동봉) · v98 (출시 전 점검 반영) · v97 (방패병·자폭 드론·연쇄 폭발) · v96 (2슬롯 교체) · v95 (엄폐·카운터) · v94 (테스터 피드백) · v93 (건물 파사드 일부) · v92 (고층 모델) · v91 (헬기·소총 모델) · v88 (그래픽·UI 마감) · v87 (깊이 4종) · v85 (기지 방어) |
| 스테이지 | 캠페인 23개 작전(3장) + 기지 방어 작전(`sv`, 무한 디펜스, v85). `rail.js` `STAGES` + `profile.js` `STAGES`/`SCEN` 표 |
| 의도된 설계 | 드론은 **날아다니며 사격**한다(고정 포탑 아님, v79). **보스 처치 시 스테이지 종료**는 의도된 규칙이다(v80 확정) — 둘 다 바꾸지 말 것 |
| 캐시 버스터 | **`?v=144`** (index.html·en.html의 platform·post·story·profile·engine·gun-sfx·ads·rail·pad-kit·shoot-pad·shoot-perf 11개, sw.js CACHE `srn-v144`) |

| 로컬 실행 | 저장소 루트에서 `python3 -m http.server 8133` → `http://127.0.0.1:8133/shoot-right-now/index.html` |

## 0-000000000000000. v64 — 2-2 한강 그래픽 강화 (2026-11-24)

- `hanMats()`(Han river 섹션 바로 위): 교량 콘크리트 `hanConc`(폼타이 구멍·녹물·빗물 자국), 아파트 정면 `hanApt`(2층×2세대 타일 6 m: 발코니 유리·난간·커튼·실외기·가끔 불 켜진 창), 항적 `hanFoam`(V자 알파), 연기 `hanPuff`.
- 아파트: VB 흰 상자 → worldUV(6) 텍스처 박스 + 옥상 파라펫·계단실 + 보트가 보는 −z 측벽에 큰 "1xx동" 번호(줄마다 색).
- 다리(`lmHanBridge`): 상판 아래 청색 강박스 거더(`hnTint panel`), 연석, 기둥+2단 난간, 14 m 간격 가로등(발광), 교각 캡·흑녹색 수위선·기초, 아치 강재 패널. 끊어진 다리는 `span(..., ±1)`로 파단면에 휜 철근·깨진 슬래브 조각, 양 끝 화재(`fire` 랜드마크).
- 보트 항적(아군 보트·고무보트·상륙정): 불투명 흰 박스 → `hanWake()` 반투명 거품 평면.
- 광원: 스테이지 14 mood `day` → `morning`(낮은 금빛 해, 수면 반사, 따뜻한 그레이딩). 북쪽 시가지 위 연기 기둥 5개(`hanSmoke`, 카메라 far 안쪽, fog 미적용).

검증: `full.py 14` 390×844·1280×720, `full.py 12` 보스까지 오류 0, 보트 구간 전후 비교 스크린샷.

## 0-00000000000000. v63 — 엔딩(소·중·대) · 스토리 보관함 · 텍스처 보강 (2026-11-24)

**엔딩**
- `story.js`에 `ends`(스테이지별 소 엔딩 16개)와 `chapters`(1: after 11 부산, 2: after 16 수원, 3: after 5 백두산 = `final` 대 엔딩) 추가. 화자 `narr`(초상 없는 내레이션, 명조 이탤릭).
- `rail.js` 스토리 플레이어를 `storyOpen(ep, card, cls, onDone)`로 일반화(오프닝/`end`/`chap`/`final` 카드 스타일). `storyEnd`는 onDone이 있으면 그것만 호출(미션 인트로 시계 건드리지 않음).
- 클리어 흐름: "작전 성공" 컷 → `playEndings(stageId)`(소 엔딩 → 해당되면 챕터/대 엔딩) → 결과 카드. 대 엔딩은 마지막 대사 뒤 THE END 크레딧(2.5초 후 탭으로 닫힘). 연습 모드·자동화 테스트(`navigator.webdriver`, `window.__wantEnd`로 강제)에서는 생략.
- 메뉴 `📖 스토리 · 엔딩 다시 보기` 버튼 → `MGProfile.openStory()` 보관함(챕터별 오프닝/엔딩, 챕터 엔딩·최종 엔딩, 미해금은 🔒). 재생은 `window.MGStoryPlay(kind, id)`(css() 주입 포함). `#mgStory` z-index 85(메뉴 60 위). story.js는 profile.js보다 먼저 로드.
- 버그 수정: 결과 카드 "다음 작전" 이름표 `NM`에 13~16이 없어 인천·서울·평화의 집·평양 클리어 시 결과 카드가 예외로 안 뜨던 문제.

**텍스처/원경**
- 하늘 돔이 카메라 far(320)보다 멀어 뒤쪽이 잘리며 배경색 삼각형(파란/주황/분홍 "피라미드")이 보이던 문제: 매 프레임 돔·산맥 띠를 카메라 위치로 따라오게 하고 far×0.9로 스케일.
- `makeRidgeBand()`: 3겹 원경 산맥 띠(반경 240, 높이 90, 투명). 색은 첫 프레임에 안개색과 섞어 낮·황혼·밤에 맞춤. citygen·기타 하늘 돔 3곳 모두에 추가.
- 경주·수원 바닥 `bakseokTex`(박석), 평화의 집 포장 `summitPave2`(러닝본드 화강석), 인천 해변 모래 텍스처(물결·발자국·자갈), 콘크리트 방호벽 `barrierJ`(회색 풍화·노란 반사띠·흙때 — 햇빛에 흰 상자로 날아가던 것).

검증: 엔딩 흐름(부산: 소→챕터1→결과, 백두산: 소→대→크레딧→결과), 메뉴 보관함·크레딧, `full.py` 1·12·3·10·5·16 보스까지 오류 0.

## 0-0000000000000. v62 — 흥남 텍스처 강화 · 2-4 수원 화성 (2026-11-24)

**흥남 텍스처** (`hnMats()` / `hnTint()` / `hnStencil()` / `hnFacade()`, HN_TRACKS 바로 아래)
- 화차: 세로 판재 + 철제 리브·리벳 + 녹(`hnPlank`), 기관차·탱크차: 리벳 패널 + 그을음(`hnPanel`). 같은 텍스처를 차량별 색으로 tint(`hnTint(kind, hex)` 캐시).
- 차량 옆면 스텐실(투명, 선명): 적 "조선 국철 / 화 차 / 위험 · 연료 + 번호", 아군 "국군 수송 / 군 용". `mark(..., hw)`로 차체 폭에 붙임(기관차 1.32, 탱크차 1.33).
- 기관차 디테일: 운전실 창, 지붕 루버, 난간, 그릴, 전조등(발광).
- 선로: 자갈 도상 + 경사 어깨(`hnGravel`, worldUV 1.2), 침목 `SOL.woodDark`, 레일 본체 + 광택 레일 머리. 들판 `hnGround` 타일.
- 흥남역: 승강장 슬래브 + 노란 점자블록 가장자리(`hnSlab`), 골함석 캐노피(`hnCorr`), 역사 정면 2면에 회벽·벽돌 기단·아치창 파사드(`hnFacade`), 시계.
- 플레이어 평판차 갑판 `SOL.wood`·모래주머니 `SOL.sand`.

**2-4 수원 화성 (stage id 16)** — 서울 수복(2-3) 다음, DMZ(3-1) 앞. ORD·profile STAGES/SCEN·story EP10(이후 EP 번호 +1)·결과 문구 추가.
- 구성: 지프 추격(`chase:"jeep"`, 기존 지프 코드 재사용)으로 북측 성곽 바깥 도로를 달려 장안문 옹성·홍예를 통과 → 첫 정지(z −50)에서 하차 → 한옥 시가(`hanok/low/paved`) → 팔달문 앞 보스(전차).
- 성곽 모듈(`hwMats/hwRoof/hwPavilion/hwFlag/hwWall/hwGate/hwGongsimdon/hwBongdon/suwonApproach`, Han river 섹션 바로 위): 화강암 성벽(`hwGranite`) + 회색 벽돌 여장·총안(`hwBrick`) + 기와(`hwGiwa`) + 단청 띠(`hwDan`), 오방색 깃발, 치성, 서북공심돈, 방화수류정, 화홍문(7홍예+수원천), 팔달산·서장대, 장안문(옹성·문루 2층·인공기·"長安門" 현판), 팔달문(좌우 성벽 날개 36m, "八達門").
- 성벽 위 적: `STAGE.walls`(z·msg·men[[x,z,gy,tough]]) → 지프 추격 시 `chase.bridges`로 들어가 기존 다리 사수 코드가 `B.men`을 처리. 세로 화면 밖에서 쏘지 않게 `armMin = |x|×1.3`, `armMax = max(30, armMin+18)`.
- 하차 후 아군 지프는 `x 8.6`(연석)으로 비켜 정차(시가전 사선 확보). 바크 `chaseWall`.
- 기존 진행 저장: 서울만 깬 플레이어는 DMZ 대신 수원이 다음으로 열림(DMZ를 이미 깼으면 그대로 열림).

검증: `full.py 16` 390×844·1280×720, `full.py 15`·`14` 480×800 보스까지 오류 0. 스크린샷으로 장안문 홍예 통과·팔달문 보스 배경·세로 화면 확인.

## 0-000000000000. v61 — 흥남 종착 정차 · 버튼 먹통 보강 (2026-11-24)

**흥남 기차가 선로 끝을 지나가던 문제**
- 플레이어: `stepChase`에서 `chase.train && camera.z > -74`이면 `endChase` — 승강장 차막이 앞에서 하차해 역 교전으로 넘어간다(실측: 마지막 추격 z −74.96).
- 아군 열차(`stepAllyRides`): 기관차 z −71, 객차 z −83에서 클램프 — 차막이를 넘지 않는다.
- 적 열차(`stepEnemyTrains`): 선두가 z −72를 넘으면 감속해 정지.

**재장전·수류탄 버튼이 가끔 먹통(화면 회전하면 복구)**
- 추정 원인: iOS 툴바/뷰포트가 움직이며 페이지가 스크롤된 상태가 되면 하단 고정 버튼의 히트 테스트가 어긋난다. 회전 시 재레이아웃되어 풀리는 증상과 일치.
- 3중 보강:
  1. index/en: `html,body` `overscroll-behavior:none`, body `position:fixed; inset:0`, 선택/콜아웃 차단 — 페이지 자체가 밀리지 않게.
  2. `window.__railBtnFix`: scroll·resize·visualViewport resize/scroll 때 `scrollTo(0,0)` + 버튼 강제 리플로(회전과 같은 효과).
  3. capture 단계 `pointerdown` 구조 판정: 탭 좌표가 버튼 사각형(+8px, visualViewport 오프셋 보정 포함) 안인데 대상이 버튼이 아니면 해당 동작을 직접 실행(`__btnRescue`), 그 400ms 안의 사격은 무시.
- 주의: 고정 위치 요소는 `offsetParent`가 항상 null이라 가시성 판정은 `getClientRects().length`/computed style로 한다(처음 버전은 이 때문에 구조 판정이 안 걸렸음).

검증: 390×844에서 캔버스로 보낸 탭이 재장전·수류탄 모두 구조됨, 세로/가로 재장전 탭 OK, `full.py 15 480 800` 보스까지 오류 0.

## 0-00000000000. v60 — 3-5 흥남 기차 추격 추가 (2026-11-24)

- **새 스테이지 id 15 = 3-5 흥남** (평양 다음). 압록강·백두산은 **3-6**. `ORD = [6,7,8,9,10,11,12,14,1,2,3,13,4,15,5]`. 스토리 EP.14 흥남(EP.15 백두산 첫 줄 "흥남 확보"로 수정, 인트로 무전도).
- **열차 추격** (`STAGE.chase = "train"`): 선로 4개 x −7/0/+7/+14(`HN_TRACKS`). 내가 탄 **평판차 리그** `makeTrainRig()`(널판 갑판·말뚝·앞쪽 모래주머니·기관총), 카메라 +1.2 m(`chaseAlt()` — 헬기/열차 공용). **분대 평판차 + 국군 기관차**가 x +7에서 나란히(`addAllyRides("train")`, 하차 후 그 자리에 정지).
  - 적 열차 `TRAINS`: **A** x −7 같은 방향 3.4 m/s(7량, 추월), **B** x +14 반대 방향 9 m/s(5량, t 19 s, 교행), **C** x −7(4량, t 32 s). `makeRailcar(loco|box|flat|tank, rok|kpa)`. 병사는 화차 문·지붕·평판 모래주머니 뒤(`CAR_MEN`) — 지상 라이더 분기에 `c.car`/`c.off`로 차량을 따라 이동. 하차 시 `clearEnemyTrains()`.
- **풍경** `hnApproach()`(C.rails): 자갈 노반·침목·레일 4선, 서쪽 전신주, 동쪽 바다와 자갈 해안, 마을·소나무·산, z −250 **강철 트러스 철교**. `lmHnStation()`: 승강장 3개·캐노피·역사 "흥 남 역" 간판·인공기·차막이. 하차 후 공업 시가(황혼) → 부두 크레인·화물선, 보스 공격헬기.
- 검증: 3-5 끝까지 클리어, 오류 0, 적 열차 3편 생성·병사 사격 확인.

## 0-0000000000. v59 — 광고 제안 1회 · 한강 상륙 관통 · 엔진 보트 (2026-11-24)

- **보급 2배 광고 제안**: 보급 상자를 깰 때마다 떴음(개성은 헬기 구간 포함 다수) → **작전당 1회**(`adSupplyOffered`, 시작 시 초기화), **`fight` 단계 + 중반 이후**(`waveI >= max(2, floor(waves/2)-1)`)에서만.
- **한강 상륙**: 북단 호안이 높이 2 m 계단 블록이라 보트/카메라가 박혔음 → 높이 0.3 m 낮은 부두(3단 얕은 계단)로 교체, 래프트는 z>−76에서 하선(상륙정은 −69 유지), 아군 보트 정지 −77, 경비정 생성 한계 −80.
- **노 젓기 표현 삭제**(엔진 보트 설정): 래프트 리그의 노 제거·선외기 추가, 김 일병 대사 "엔진 최대로 갑니다!", 스토리(박 병장·나) 문구 수정.

## 0-000000000. v58 — 2-2 한강 도하 추가 (2026-11-24)

- **새 스테이지 id 14 = 2-2 한강 도하** (챕터2, 인천 다음). 서울 수복은 **2-3**. `ORD = [6,7,8,9,10,11,12,14,1,2,3,13,4,5]`. 스토리 EP 재번호(한강 8 · 서울 9 · DMZ 10 · 평화의 집 11 · 개성 12 · 평양 13 · 백두산 14).
- **고무보트 도하**: `STAGE.chase = "boat"` + `STAGE.raft` (인천 상륙정 로직 재사용, z>−69에서 하선). `makeRaftRig()`(검은 튜브·둥근 선수·바닥·노) — 분대원은 시야를 가려서 리그 대신 **강 중위 보트에 박 병장·김 일병 동승**(`makeAllyRaft` 2척, 앞 9/17 m, 해안 근처에서 좌우로 벌어짐). 계획 9회 적 경비정 + **다리 위 사수**: 카메라가 각 다리 44 m 전에 오면 상판(y 9.5)에 4명(`chase.bridges`, 지상 라이더 분기에 `gy` 추가). 끊어진 다리는 남은 상판(x ±16~21)에만 배치.
- **한강 풍경** `hanRiver()` (citygen `C.sea` + `C.river`, 인천 `coastProps` 생략): 양안 x ±34 석축, 둔치 공원·빨간 자전거길, 강변 고속도로(벽·차선·차량 26대), 아파트 3열(동 번호 띠), 여의도 **금색 계단형 빌딩**, 북단 계단식 호안. `lmHanBridge(z, "arch"|"broken")`: z −200 **아치교**(강철 아치 3개), z −128 **중앙 경간이 강에 떨어진 다리**. 상판은 `air` 플래그. 남산타워·초고층(taper)·유리 빌딩 배경.
- 상륙 후 용산 시가전(`genWaves(1414, NORTH BANK/YONGSAN/SEOUL STN)`), 중간 전차(w4), 보스 `apc`(전차, HP 60).
- 검증: 2-2 끝까지 클리어, 오류 0.

## 0-00000000. v57 — 헬기 구간 전차·적 증원, 개성 배경 채움 (2026-11-24)

- **헬기 구간 적**: 계획 12회(1.6~21.4 s), 매회 **양쪽 2명 + 3회마다 1명 추가**(전체 약 28명). `spawnHeliTank()` — 4번째·8번째에 **전차**(`makeAPCPost` 재사용: 포격 점사·흡기구 약점·수류탄, HP 10)를 길옆 논(좌우 9~13 m)에 정지 배치. 착륙 시 살아 있으면 조용히 제거(`endChase` convoy 분기 — 격추 연출·점수 없음).
- **배경 채움**(`kaesongApproach`): 논 사이 마을 8곳(흰 벽·주황/파랑/초록 지붕 집 5~8채, 볏짚), 개울과 콘크리트 다리(z −258), 길 동쪽 나무 전신주·전선, 공단 뒤 **창고 2열**(톱니 지붕·파란 띠·굴뚝), 북동쪽 **개성 시가 아파트 22동**, 가까운 녹색 능선 4개. 전부 `voxBatch` 인스턴싱.
- 검증: 3-3 끝까지 클리어, 오류 0, 비행 중 전차 2대 생성 확인.

## 0-0000000. v56 — 개성공단 간판·아군 헬기 승무원·인공기 (2026-11-24)

- **간판 선명도**: `ctex`의 복셀화(pixel filter)가 1024px 간판 글자를 뭉갰음 → `hiSign()`(큰 캔버스, `{smooth:true}`, anisotropy 8) 도입. 관리위원회 간판은 2048×600, 흰 외곽선 글자 + 살짝 발광 + 뒤 프레임 박스. 정문 간판·공장 회사 간판도 `hiSign`.
- **아군 헬기 승무원**: `makeHeliModel()`이 적(북한군) 도어 거너를 달고 있었음 → 아군 헬기에선 그 메시를 숨기고 같은 자리에 국군 병사(`kenneyPerson("ally",{uni:"u-army"})`, 키 맞춤) 탑승. GLB 기체는 늦게 붙으므로 `allyHeliPaint()`가 메시 수가 바뀔 때마다 선체를 올리브로 틴트.
- **인공기**: 탈환하러 가는 설정이라 관리위원회 옥상 깃발 `kr`→`kp`.
- 내 헬기 박 병장 위치를 문 옆(1.6, −0.7)으로 — 가로 화면에서 시야 1/3을 가리던 문제.

## 0-000000. v55 — 3-3 개성공단 (헬기 강습) 추가 (2026-11-24)

- **새 스테이지 id 13 = 3-3 개성공단** (챕터3, 평화의 집 다음·평양 앞). 평양은 **3-4**, 압록강·백두산은 **3-5**로 재번호(`rail.js` label, `profile.js` STAGES lab, `story.js` ep 11→12·13). 다음 작전 순서 `ORD = [6,7,8,9,10,11,12,1,2,3,13,4,5]`, 순차 개방도 이 순서.
- **헬기 강습 진입** (`STAGE.chase = "heli"`): 남쪽 논과 철책(z −150, 두 줄 + 노란 군사분계선 표식) 위를 **고도 14 m**로 비행, 첫 정지점 44 m 전부터 내려와 정문 앞 착륙(`heliAlt(u)`, `HELI_ALT`). 카메라 y는 이동부·최종 y 보정 두 군데 모두 고도 반영. 시선은 고도만큼 더 앞을 내려다봄.
  - 리그 `makeHeliRig()`: 바닥·문 기둥·지붕(렌즈 뒤)·도어건·회전 블레이드. **박 병장 도어건**(오른쪽), 김 일병(왼쪽 뒤). 아군 헬기 `makeAllyHeli()`(적 헬기 모델 올리브 재도색, ×1.7)가 왼쪽 앞 편대 비행 → 착륙 후 상승 이탈·제거.
  - 지상 적: `spawnChaser` heli 분기 — 앞 34~42 m, 좌우 5~12 m 지면에 정지 배치, 헬기를 향해 사격(피해 7/10), 착륙 지점 6 m 안엔 배치 안 함. 계획 10회(2~22.6 s).
  - 차량 발자국 회피/`vehSmash`는 헬기 구간 제외. 사운드 루프 `rotor`. 분대 대사 `chaseHeli`.
- **개성공단 풍경**(citygen + `industrial` / `approach`):
  - `C.industrial`: 블록이 낮은 공장(6.5~10 m), 상점 없음, 거리 면에 파란 띠 + **가상 회사 간판**(한빛섬유·새길전자·푸른식품·대동정밀·누리의류·다온화학).
  - `kaesongApproach()`: 1400 m 잔디 스커트(고도에서 세계 끝이 안 보이게) + 논 텍스처 + 농로 + 소나무 70 + 철책.
  - 랜드마크 `kaesongGate`(정문 기둥·"개성공업지구 출입사무소" 간판·초소·반쯤 열린 차단봉·좌우 철책), `guardTower`(석조 감시탑·인공기) ×3, `kaesongHQ`(관리위원회 건물, 파란 꽃 로고 + **개 성 공 단 / Kaesong Industrial Complex** 간판, 옥상 태극기 — 보스 광장 뒤 z 92). `lmFence()` 공용 철조망(체인링크 알파 텍스처 + Y자 지주 + 철선).
- 웨이브 `genWaves(1313, MAIN GATE/FACTORY ROW/ADMIN)`, 보스 `commander`(경비사령관, HP 34), 음악 `dmz`, 시계 430.
- 스토리 EP.11 개성공단(남북이 함께 일하던 곳 · 차 대좌 "평양으로 가는 문"). 메뉴 배지 🚁 헬기 강습 · 공업지구.
- 검증: 3-3 끝까지 클리어, 콘솔 오류 0, 비행 중 지상 적 생성·사격, 착륙 후 웨이브·보스 화면 확인.

## 0-00000. v54 — 상륙정 관통 · 3-4 적 가림 (2026-11-24)

| 제보 | 원인 | 수정 |
|---|---|---|
| 2-1 내 배가 앞의 아군 배를 뚫고 지나감 | v53 아군 상륙정이 같은 항로 앞쪽(lat +1/−1.4)에서 z>−72에 **레인 위에 정지** → 계속 전진하는 내 배(하선 z−69)가 통과 | 해안 24 m 전부터 좌우 ±5.5 m로 **벌어지며** 접안, z>−67에서 정지. 정지한 탈것은 카메라 4.6 m(지프 3.6 m) 안이면 숨김. 3-4 아군 지프는 하차 시 **길가로 4.2 m 비켜 주차**(`r.park`). `stepAllyRides`는 추격 후에도 매 프레임 실행. 헤드리스 최소 거리 5.5 m |
| 3-4 다리·마지막(천지) 적이 안 보임 | ① 천지 고원의 **바위(plateauRocks, 최대 3 m)** 가 적 엄폐 바로 앞에 무작위 배치 ② 철교 정지점(z14)에서 건너편 적까지 20~25 m | ① `clear()`에 **사격 레인 금지 구역**: 모든 웨이브·보스 정지점에서 바라보는 방향 18 m × 좌우 11 m엔 바위·나무를 두지 않음 ② 철교 정지점 z14→**z22**, 적 깊이 −8 m(같은 건너편 위치) |

## 0-0000. v53 — 실플레이 피드백 9종 (2026-11-24, v52 기반)

| 요청 | 수정 |
|---|---|
| 스토리 다시 보기 / 매번 나오게 | 메뉴에서 작전을 시작할 때마다 재생(`storySeen` 조건 제거). 같은 판 **처음부터 다시/재도전만** 생략(`STORY.lastStage`, 타이틀로 가면 `pause()`에서 초기화). 일시정지 메뉴 **📖 스토리 다시 보기** — 전투 중 재생 시 프레임을 멈추고(`STORY.on && phase!=="intro"` → return) 시계도 밀림 |
| 처음 하는 사람은 순차 개방 | `profile.js` `unlocked(id)`: 첫 작전 또는 **직전 작전 클리어** 시 개방(이미 클리어한 작전도 개방). 잠긴 카드·칩은 🔒·회색, 누르면 토스트. `navigator.webdriver`(자동 테스트)·`?unlock=1`은 전부 개방 |
| 헬기 격추 후 진행 지연 | 추락 중력 9.2→19, 초기 낙하속도 −0.4→−2.6 (동상 충돌 연출은 그대로) |
| 아군이 앞뒤로 휙휙 돔 | `stepAlly`: 적이 없으면 **분대 진행 방향**(카메라 전방)을 보고, 이동 방향은 전진일 때만 사용, 회전은 보간(`dt*6`) |
| 대구 헬기가 고가도로에 가려짐 | `genWaves` `heliWaves` 옵션. 1-3은 `[2, 3]` — 원래 w5 헬기가 고가 상판 바로 뒤(z≈0)에서 떠 상판에 가렸음. 무전 문구도 맞춤 |
| 세로에서 재장전 안 눌림 | 버튼 판정은 정상. 원인은 **탄창이 이미 가득**(탄 줍기로 20발 이상)이거나 **특수 화기**일 때 `reload()`가 조용히 무시 → 버튼 흔들림 + 무전 안내("탄창 가득! (n발)", "샷건은 재장전이 없습니다…"), 특수 화기 중엔 버튼 반투명(`.noRl`). 가로↔세로 전환 후 재장전·수류탄·일시정지 히트 테스트/탭 동작 확인 |
| 인천 아군 배 + 분대원 | `addAllyRides`: 상륙정 2척(강 중위+소총수 3, 박 병장+소총수 2)이 **같은 항로 앞쪽**(lead 12/21 m, lat +1/−1.4)에서 함께 전진, 해안(z>−72)에서 정지. 내 상륙정엔 **김 일병**(안경)이 선두에 탑승 |
| 3-4 아군 차량 + 세로 바닥 | 아군 지프(강 중위 운전, 박 병장 기관총좌)가 앞쪽 11 m에서 함께 달림. 내 지프 리그에 **대시보드·바닥·측면 터브·좌석·뒷 적재함** 추가(세로에서 바닥 노출 해결), **운전석에 김 일병**(`seatSquad`) |
| "실컷 떠들고 혼자 쳐들어가는 느낌" | 걷는 아군 = **박 병장**(고글, `squadPerson("park")`). 전투 중 **분대 무전 카드**(`#mgBark`, 초상화+이름+한 줄): 웨이브 시작 55%(9초 쿨), 헬기 웨이브, 보스, HP 35% 미만, 추격 시작. 대사 풀은 `BARKS` |

공용: `kAcc(g, acc)`(분대 소품), `SQUAD`/`squadPerson(who)`, `seatSquad(group, who, x, y, z, pose)`. 블록 캐릭터는 `rotation.y=0`일 때 +z를 본다(카메라 리그 안에서는 π).
디버그: `RAIL.ammo()`, `__reloadHint`, `__barks`, `__allyRidesAt()`. 검증: 1-1·1-3·2-1·3-4 끝까지 클리어, 오류 0.

## 0-01. v51 — 보상형 광고 슬롯: 부활 · 보급 2배 (2026-11-24)

사용자 선택: `지금 바로 쏴!`에 **🎬 사망 시 이어하기(부활)** 와 **보급 2배** 보상형 광고 슬롯 추가.

### 브리지 — 새 파일 `ads.js` (`window.MGAds`)
`rail.js`는 `MGAds.show('revive'|'supply')` **하나만** 부르고, `Promise<boolean>`이 `true`일 때만 보상을 준다. `ads.js`가 실행 환경을 보고 경로를 고른다(`MGAds.mode`).

| 순서 | 경로 | 판정/규격 |
|---|---|---|
| 1 | **토스 앱인토스** | `window.Toss.inToss && Toss.showRewarded()` → `true`/`'test'` = 보상. `work/toss-boardgames/shared/src/toss-bridge.js`와 **같은 이름·같은 반환값**이라 그 브리지를 이 페이지에 넣으면 그대로 잡힌다. `setRewardedGroup(window.MGAds.tossGroup || 'ait-ad-test-rewarded-id')`를 1회 호출 |
| 1b | 토스 SDK 직접 | `window.AppsInToss.loadFullScreenAd / showFullScreenAd` (`userEarnedReward` 이벤트로 판정) — 파사드 없이 SDK만 노출한 빌드용 |
| 2 | **구글 AdMob (안드로이드 WebView 기본)** | `window.playAdmobAds`(play-admob-ads.js 규격) 우선, 이어서 `PlayAdmobAds` / `MGAdsNative` / `AndroidAds` / `AndroidAdMob` / `AdMob` / `admob` / `Android`. 메서드 `showRewarded`\|`showRewardedAd`\|`rewarded`\|`show` 중 있는 것을 골라 `(placement, callbackName, unit, publisher)`로 호출하고, 래퍼는 끝나면 `window[callbackName](true\|false)`를 부르면 된다(문자열 `'true'/'1'`도 허용). 콜백 이름을 못 받는 래퍼는 `MGAds.nativeResult(true)` |
| 2b | iOS WKWebView | `webkit.messageHandlers.mgAds` (또는 `admobAds`) `.postMessage({action:'rewarded', placement, callback, unit, publisher})` |
| 3 | 그 밖(일반 웹·GitHub Pages) | **미리보기 오버레이**: 🎬 + 1.5초 카운트다운 바 → 자동 보상. `건너뛰기`를 누르면 보상 없음(실패 경로 확인용) |

- 광고 ID: `MGAds.publisher = 'pub-6817381579747852'`(AdMob 게시자 ID), `MGAds.rewardedUnit`(앱 빌드에서 채움, 비면 래퍼 기본값), `MGAds.tossGroup`(토스 빌드에서 설정).
- URL 스위치: `?ads=off`(슬롯 자체를 숨김) · `?ads=test`(네이티브가 있어도 미리보기) · `?ads=toss` · `?ads=native`.
- 테스트 훅: `__adShows`, `__adLastResult`, `__adMode`, `__adPreviewSec`(미리보기 초), `__adOfferHold`(보급 카드 유지 초), `RAIL.adShow('revive')`, `RAIL.adOfferSupply()`, `RAIL.adState()`.

### 1) 사망 시 이어하기(부활) — 스테이지당 1회
- **게임오버 화면(CONTINUE?)**: `#railCont`에 `🎬 광고 보고 이어하기`(영문 `WATCH AD TO CONTINUE`) 버튼 추가. 누르면 **10초 카운트다운을 멈추고** 광고를 띄운다(느린 회선에서 부활을 잃지 않게). 보상 실패 시 버튼·카운트다운이 되살아난다.
- **실패 결과 카드**: 10초를 흘려보내 `작전 실패` 카드가 떠도 같은 부활 버튼이 전체 폭으로 한 번 더 있다(`data-act=adrev`).
- **보상**: `hp = HPMAX` · `invulT = 2.4초`(푸른 방패 비네트) · `탄창 풀충전` · `수류탄 최소 2` · **죽은 자리 그대로** 복귀(`resumePhase`). `t0`를 광고·결과 화면에 머문 시간만큼 밀어 **스테이지 시계가 흘러가지 않는다**. 점수 유지, `continues`는 올리지 않는다(광고 부활이 곧 보상).
- **무한 부활 차단**: `adReviveUsed`(스테이지 시작 시 `resetNumbers`에서 해제). 이미 쓴 판은 CONTINUE·결과 카드 어디에도 버튼이 뜨지 않는다.
- 연습 모드·엔딩(`cleared`)에는 부활 버튼이 없다(연습은 목숨 자동 복귀).

### 2) 보급 2배
- 보급 상자(`supply`)·무기 상자(`smg`/`shotgun`/`grenade`)를 **쏘면** `#railAdOffer` 카드가 올라온다: `2× 🎬 보급 2배 / 수류탄 +2 · 탄약 보너스 / 🎬 광고 보고 받기`. 11초 뒤 스스로 사라지고 `✕`로 닫힌다 — 사격·조준을 막지 않는다(카드 위 탭은 사격으로 새지 않음).
- 보상: 수류탄 +2(최대 5) · 권총이면 탄창 +10(최대 30), 특수화기면 예비탄 +12 · +150점 · `보급 2배!` 마커·무전. 스테이지당 1회(`adSupplyUsed`).
- 광고 동안 `pauseForAd()`가 미션을 얼리고 `t0`를 보정한 뒤 그대로 재개한다.

### 검증 (헤드리스 Chromium + SwiftShader, 로컬 8133 · `?gfx=low`)
| 시나리오 | 결과 |
|---|---|
| index.html 1280×720 진입 | `MGAds.mode = test`(브리지 없음), 오류 0 · 404 0 |
| 게임오버 → CONTINUE | `🎬 광고 보고 이어하기` 노출, 카운트다운 10 정지 → 광고 → 복귀: `reviveN=1`, `adReviveUsed=true`, `hp=HPMAX`, 목숨 3, 방패 O, HUD 복귀, `phase` 유지 |
| 같은 판 두 번째 게임오버 | 광고 버튼 **없음** / `포기` → `작전 실패` 카드에도 **없음** |
| CONTINUE 만료 → 결과 카드 | `작전 실패` + `🎬 광고 보고 이어하기` → 광고 → 카드 제거, `reviveN=1`, `active=true`, HUD·방패 복귀 |
| 보급 상자 사격(실제 픽업 경로) | `__lastShot={sort:'supply'}` → 카드 노출 → 광고 → 수류탄 2→4, `supplyAdRewards=1`, 카드 닫힘, `active=true` / 재요청 시 카드 없음 |
| en.html | `🎬 WATCH AD TO CONTINUE` (CONTINUE·`MISSION FAILED` 카드 모두) |
| 세로 390×844 | 오류 0(레이아웃은 v47 그대로) |
| 콘솔·페이지 오류 | 0건, `__railErrs` 0, `__frameErr`/`__beginErr`/`__dressErr` null |

스크린샷: `downloads/shoot_ad_revive_v51.png`(CONTINUE 오버레이의 광고 버튼) · `downloads/shoot_ad_supply_v51.png`(보급 2배 카드).

> **주의(검증 환경)**: 헤드리스 SwiftShader에서 WebGL이 도는 중에는 `page.screenshot`이 돌아오지 않는다(타이틀·정지 화면은 정상). 캡처는 CDP `Page.captureScreenshot`(`fromSurface:false`)로 하고, DOM 오버레이를 담으려면 `__adOfferHold`/`__adPreviewSec`로 화면을 잠깐 붙잡아 둔다.

## 0-000. v52 — 스테이지 선택 확장 · 전장 연출 (2026-11-24)

| 요청 | 무엇을 했나 |
|---|---|
| 스테이지가 몇 개만 보이던 타이틀 | `profile.js`의 작전 선택을 **장별 탭(전체/1장/2장/3장) + 12칸 퀵 스트립 + 특징 배지 카드**로 확장. `SCEN` 표가 스테이지별 아이콘과 태그 두 개(예: 1-3 대구 = 🌉 황혼 고가도로 · 장갑차)를 들고 있고, 카드에 `★ 별점 · 최고 점수 · 이어서` 표시, 머리에 `★ n/36 · 클리어 n/12` 요약. 모든 작전은 자유 선택(잠금 없음)이며 `.mChip`을 누르면 곧바로 그 작전이 시작된다 |
| 시나리오 분위기 구분 | `MOODS`에 **rain / night** 추가 + `TONES` 색보정. 1-4 광주 = 비(빗줄기 2000개·간헐 번개·짙은 안개), 1-6 부산 = **야간 해안 방어**(달빛·파란 톤·불 켜진 가로등), 1-2 대전 = 새벽 안개(`city.fogNear/Far`), 1-3 대구 = 황혼(기존) + **지하철 입구**·고가도로, 1-5 경주 = 유산(기존). 지하철 입구(`lmSubway`, `landmarks`의 `"subway"`)는 대구·광주 두 곳 |
| 중간 전차·장갑차 | `STAGE.armorWave`가 지정된 작전은 그 웨이브에 **장갑차/전차 한 대가 함께 서고**, 웨이브는 그 차가 격파돼야 끝난다. 1-1(전차 w3) · 1-3(장갑차 w4) · 1-6(전차 w5) · 2-1(장갑차 w3). `makeAPCPost()`/`stepConvoy()` — 도로를 따라 접근, 3점사, 앞쪽 **빛나는 흡기구 5데미지**(일반 탄 0.5), 격파 시 폭발·연기·+900점, **스테이지 종료 아님**(`p.convoy` 분기) |
| 헬기 연출 | 도어 거너가 **3~4점사**(첫 탄만 피해, 나머지는 예광탄) · 10~18초마다 **저공 비행**(도로 위로 내려와 좌우 흔들기, 방송 멘트) · 밤/비 스테이지에서는 **서치라이트 콘**(공유 지오메트리·라이트 추가 없음). v47의 `airCeil` 규칙은 그대로: 건물 위로는 반드시 올라간다 |
| 피난민 | 가족 단위(1~3명, 어린이 0.74배)로 인도에 등장, 총성이 나면 뛰어간다. **대피로 표지판**(`evacSigns`, 초록 보드 `대피로 →`, 양쪽 인도 8개)을 스테이지 시작 때 세우고, 민간인이 조준선에 들어오면 HUD에 **"민간인 통행 중 · 오발 주의"** 경고(v52 `civWarn`). v47의 민간인 레이 판정·감점은 그대로 |
| 검증 | 12개 작전 전부 헤드리스 부팅 → `fight` 진입, 콘솔·`__railErrs` **0건**. 1-1/1-3/1-6/2-1에서 장갑차 생성·3점사·흡기구 5데미지·격파 후 스테이지 계속 확인. 1-4에서 `__heliBurst` 2회·`__heliLamp` 1 확인, 1-3에서 민간인 조준선 배치 시 `__civWarn` 1 확인. 부활·보급 광고(`RAIL.adState`)도 그대로 동작 |
| 스토어 자산 | `downloads/shoot_store_1..4.png` (1920×1080: 타이틀/스테이지 선택, 대구 헬기 교전, 서울 전차 보스, 인천 상륙) · `downloads/shoot_feature_graphic.png` (1024×500) |

### v52 디버그 훅
- `RAIL.toBoss()` — 보스 직전으로 이동(테스트·촬영용), `RAIL.camBack(m)` — 레일 위 카메라를 m미터 뒤로
- `window.__civAt(ahead, side)` — 조준선 위에 피난민 한 명 배치(경고 확인용)
- `window.__mood` / `__weather` / `__evac` / `__civWarn` / `__heliBurst` / `__heliLow` / `__heliLamp` / `__convoyDown`

### 촬영 메모 (헤드리스)
이 환경의 swiftshader에서는 **캔버스가 1.4 MP를 넘으면 post 처리 결과가 거의 검게** 나온다(1600×900에서 확인, 1280×720까지는 정상). 스토어 스틸은 960×720~1280×720으로 찍어 Lanczos로 1920×1080까지 올렸다. `shadow=high`도 같은 증상이라 `shadow=low`로 촬영했다. 실제 GPU/아이폰에서는 해당 없음.

## 0-00. v50 — 스테이지 도입 스토리(드라마 컷신) (2026-11-24)

- **`story.js`(신규)**: `window.MGStory = { cast, eps }`. 등장인물 — 나(플레이어 군복), 강 중위(소대장·계급장), 박 병장(고글), 김 일병(안경), 본부(무전), 적 지휘관 차 대좌(백색 정복), 시민. 12개 스테이지 각 5~8줄, 한/영. **대사 수정은 이 파일만** 고치면 됨.
- **연출(rail.js `STORY`)**: 레터박스 → 에피소드 타이틀 카드(EPISODE n · 제목 · 시간/장소) → 초상화+이름+타자기 대사. 탭: 타이핑 중이면 완성, 아니면 다음. 우상단 `건너뛰기`. 적은 오른쪽·붉은 테두리, 본부는 📻·모노 폰트. 배경은 인트로 카메라 시작점에서 천천히 흔들림.
- **초상화**: `MGAvatar.bust({role, uni, skin, acc})` — 블록 캐릭터를 머리 높이에 맞춰 렌더(역할별 크기 정규화), `acc`: rank / goggles / glasses / scarf. `kenneyPerson`에 `opt.skin` 추가.
- **언제**: 스테이지를 **처음** 시작할 때만(`localStorage.myeolgong_story`), 연습 모드 제외, 같은 세션 재시작 제외. 스토리 중엔 시계(`t0`)·인트로·튜토리얼·사격 정지, HUD 숨김. 스토리를 본 판은 인트로 무전(`introLines`) 생략.
- 디버그: `__storyStart()`(강제 재생), `__storyNext()`, `__storySkip()`. 자동 테스트는 시작 직후 `__storySkip()` 호출 필요(tests/full.py 반영).

## 0-0. v49 — 고가도로 헬기·메뉴 글자 크기 (2026-11-24)

| 제보 | 원인 | 수정 |
|---|---|---|
| 1-3 대구 **헬기가 고가도로 상판을 뚫고 다님** | v47 `buildAirBoxes`는 `wall/solid`이면서 높이 4 m 이상·60 m 이하만 넣어서, 두께 1 m 상판(높이 7.2 m)은 빠짐 | 상판·난간에 `userData.air=1` → 얇거나 길어도 비행 장애물로 포함. 대전 자기부상 궤도 빔도 동일. 상판 위치 `__airCeil` = 7.7(이전 0) |
| **일시정지 메뉴 글자 크기 제각각** | CSS `font:800 16px/1 inherit` — `inherit`는 font 단축 속성에 못 들어가 **선언 전체가 무효** → 버튼이 브라우저 기본 글꼴/크기로 표시, `.primary`(18px)·`.row`(13px)만 크기 지정돼 들쭉날쭉 | 같은 패턴 7곳(rail 2, profile 5)을 `font-family:inherit;font-weight;font-size;line-height`로 풀어 씀. 일시정지 버튼은 모두 16px/52px 높이로 통일. 메뉴 `word-break:keep-all`(부제 '슈/팅' 줄바꿈) |

캐시 버스터: post·engine·rail `?v=49`, profile `?v=49`.

## 0-1. v48 — 차량 관통·간판 겹침 (2026-11-23)

| 제보 | 원인 | 수정 |
|---|---|---|
| 3-4 지프·2-1 상륙정이 **방호벽을 뚫고 지나감** | `spawnChaser`가 오토바이/경비정 적을 `makePost`로 만들면서 기본 엄폐(`sandbag` → 저지 방호벽)를 **적 앞 도로·바다 위에** 깔았음. 레일 회피는 이 방호벽을 모름(스폰이 계획 뒤) | 추격 적은 `cover: "rail"`(엄폐 없음). 추가로 추격 구간은 `planSteer`가 **차량 발자국**(앞 3.9 m × 폭 2.6 m, `VEH_F/VEH_L`)으로 회피 계획 — 지프는 첫 정지까지, 상륙정은 해안(z>-69)까지. 그래도 못 피한 소품은 `vehSmash()`가 보닛에 닿는 순간 옆으로 튕겨냄(`__smashed`) |
| 1-4 광주 **간판이 겹쳐 보임** | 꺾이는 도시(7~12)에서 다음 구간 블록은 교차로를 가로질러 시작하도록 설계(T자)했는데, `bendCity`가 **중심 z로 구간을 배정**해 이전 구간에 남음 → 같은 파사드에 상점 2개가 겹침 | `block()/fillRun()`에 `leg` 인자 → `userData.leg`로 자기 구간에 배정. 겹치는 상점 전면 7건→0건(7·8·9·11·12 확인) |

검증: 5·7·9·12 끝까지 클리어, 콘솔 오류 0. `shopFront` 그룹 이름 추가(검사용).

## 0-2. v47 — 실플레이 제보 버그 5종 (2026-11-23)

| 제보 | 원인 | 수정 |
|---|---|---|
| 평화의집·평양에서 **헬기가 건물을 뚫고 다님** | 헬기 비행 목표 고도가 `flyY` 5.0~5.6 m 고정인데 주변 건물은 11~29 m | `airCeil()` — 스테이지의 단단한 벽을 한 번 박싱(`buildAirBoxes`)해 두고, 비행 목표가 어떤 박스와 겹치면 그 지붕 +2.4 m로 올린다. 상승은 빠르게(dt×6.5), 하강은 완만하게. 현재 위치가 파고들면 즉시 지붕+1.9 m로 스냅 |
| 인천에서 **배가 건물을 뚫고 다니고 바다가 없음** | ① `GS=460`(곡선 도시) 지면이 z=-140까지 깔려 바다(z<-70)를 덮음 ② `fill()` 채움 패스가 z를 -64로 클램프해 **상륙 항로(x≈0, z≈-100) 위에 건물을 지음** ③ 차선 페인트가 물 위(-74)까지 | ① 바다 스테이지 지면을 수선(z=-70)부터 깔도록 ② `C.sea && gz < -40`은 채우지 않음 ③ 페인트는 -44부터. 추가로 `coastProps()`: 양쪽 방파제·잔교·상륙정 2척·부표, 백사장(`beach` -70.5~-45, y 0.27)+서프선, 해안 블록은 -42부터 |
| DMZ에서 **지프차가 방해물을 뚫고 다님** | `makeJeep`은 그룹에만 `solid`를 달아 메시 단위 `walkBlockers`/`vehHit`에 안 잡혔고 `makeTruck`은 아예 없음 | 두 차량의 **모든 메시**에 `userData.solid=1` → 레일 회피(`buildRailBlockers`)·적 라이더 회피(`vehHit`)가 같이 피한다 |
| 일부 건물이 **번쩍거림** | ① `applyRelief`가 파사드에 envMap 0.9 + roughnessMap(창 유리 r=0.1) + 노멀맵을 물려 **창마다 거울처럼 반짝임** ② 간판/상점유리/차선이 벽·바닥과 4~8 mm 간격 | ① 파사드는 envMap 0.3·metalness≤0.08·normalScale 0.16 ② `polygonOffset(-2,-2)`를 간판·상점유리·차선 머티리얼에, 접합 오프셋 0.008→0.03 / 0.04→0.07 |
| 간판이 **중간에 떠 보임** | 블레이드 간판 z가 고정값이라 건물이 없는 틈·배너 자리에 걸림 | `signWallAt()`로 **실제 벽이 있는 자리만** 달고, 같은 쪽 배너 3.2 m 이내면 건너뜀 |
| 인질을 쏴도 **안 맞음**(화면만 가림) | 배치 인질은 정상 판정(검증: `__lastShot={sort:'foe',role:'hostage'}`). 문제는 **길거리에서 뛰어나오는 민간인(AMB.refs)** — 연출용이라 레이캐스트 목록에 없어 총알이 통과 | `shootRay()`에 민간인 레이 판정 추가: 명중 시 `sort:'civ'`·−100점·콤보 초기화·민간인 쓰러짐(`__civHits`로 확인) |
| **헬기 폭파 시 프레임 급락** | 첫 폭발에서 ① 폭발 조명(`PointLight`)을 그때 추가 → **씬 전체 라이트 수变化로 전 머티리얼 셰이더 재컴파일** ② 폭발·스파크·연기가 매번 지오메트리/머티리얼 새로 생성 | ① 조명을 **스테이지 시작 시** intensity 0으로 미리 생성 ② 유닛 박스/스피어 지오메트리 공유, 스파크 머티리얼 2종 공유(공유 리소스는 dispose 금지), 파이어볼 머티리얼은 폭발당 2개만 ③ `prewarmFx()`로 폭발 머티리얼을 로딩 중 선컴파일 |

검증(헤드리스 Chromium + swiftshader, `?v=47&gfx=low`, 콘솔·`__railErrs` 0건):
- 폭발 3연발 첫 프레임: **16.6 s → 1.3 s**(소프트웨어 렌더 기준, 순수 JS 생성 비용은 3발 2 ms). 기하(geometry) 수는 1775로 불변 = 신규 버퍼 업로드 없음, 폭발 1회당 씬 오브젝트 +16.
- 스테이지 3 보스 헬기: y **14.0~14.1 m**(주변 지붕 11.3 m) — 수정 전 5.0 m로 지붕 관통.
- 스테이지 12 상륙: z=-81에서 좌우 물·백사장·헤지혹·해안 도시, 상륙정은 수면 위. 1·2·3·4·5·7·11·12 부팅 오류 0.
- 스크린샷: `downloads/shoot_fix_v47.png`

**코드를 고치면 반드시**: `index.html`·`en.html`의 `post.js?v=`, `profile.js?v=`, `engine.js?v=`, `gun-sfx.js?v=`, `story.js?v=`, `ads.js?v=`, `rail.js?v=` 줄을 **한꺼번에** 한 단계 올린다. 안 올리면 아이폰 Safari가 옛 파일을 계속 쓴다(캐시).

## 1. 파일 지도

| 파일 | 역할 | 손댈 때 주의 |
|---|---|---|
| `index.html` | 한국어 페이지: `<canvas id="mgCanvas">` + 타이틀 오버레이(`#mgTitle`) + 스크립트 8줄 + 캐시 버스터 | 캐시 버스터 위치. `en.html`과 같은 구조를 유지 |
| `en.html` | 영어 페이지(문구만 다름) | 위와 동일하게 버전 올릴 것 |
| `post.js` | 화면 후처리(v12). `MGPost.render()`가 4x MSAA 타깃에 씬을 그린 뒤 밝은 부분 추출 → 1/4·1/8 블러 → 합성(빛 번짐·색 보정·비네트). WebGL1이면 자동으로 끔. 품질 `auto/high/low`(타이틀 `#mgGfx` 버튼, `localStorage.mgGfx`, URL `?gfx=high`로 강제). auto는 플레이 중 평균 25 ms 넘는 구간이 두 번 이어지면 low로 내린다 | 셰이더 상수: `thr`(0.90) · `bloom`(0.6) · `vig`(0.26) · AO 0.68 · 언샤프/그레인(v88). 헤드리스 검증은 `?gfx=high`로 |
| `engine.js` | 렌더러/씬/카메라(초기 fov 58)/조명/프레임 루프/점수 팝업/사운드 토글/리사이즈/컨텍스트 로스트 처리 | 게임 로직 없음. `RAIL.frame(ctx)`를 매 프레임 호출만 한다 |
| `ads.js` | **보상형 광고 브리지**(v51). `window.MGAds.show(placement)` → `Promise<boolean>`. 토스 → AdMob WebView 래퍼 → 미리보기 순으로 경로를 고른다 | 광고 ID·브리지 이름을 바꾸려면 이 파일 머리만. `?ads=off\|test\|toss\|native` |
| `rail.js` | **게임 전부**: 절차적 텍스처(`ctex`), 스테이지 표(`STAGES` — 캠페인 23개 작전 + 기지 방어), 코스, 웨이브, 적 상태머신, 가림막, 아군, 픽업, 보스, HUD(canvas), 무전 UI, 결과 화면, 1인칭 뷰모델 | 대부분의 작업이 여기서 일어난다. 약 24,600줄 |
| `profile.js` | 세이브(계급 XP·스테이지 기록·난이도·모드)와 타이틀 메뉴, 보급고·훈장실 | `MGProfile`. 세이브 호환 유지 |
| `story.js` | 스테이지 도입 스토리 컷신 대사(한/영 쌍) | `MGStory`. 대사 수정은 여기서 |
| `platform.js` | Android WebView 글루(뒤로가기·화면 유지 등)와 브라우저 편의 | 네이티브 브리지 이름 주의 |
| `gun-sfx.js` | 절차적 총성·재장전·폭발·피격/사망 육성 + 내장 전투 BGM | 샘플 파일 없음. 전부 합성 |
| `three.min.js` | three.js **r128** 원본 그대로 | **수정 금지** |
| `vendor/GLTFLoader.js` | three.js r128 호환 GLTFLoader (poly.pizza 샘플 배포본) | `three.min.js`와 같은 리비전이어야 한다. 새 버전으로 올리지 말 것 |
| `models/*.glb` | CC0 모델 — 전차·권총(Quaternius), 헬기·소총은 v91부터 3DAssets.dev 고퀄 모델을 CDN 로드(로컬 파일은 폴백) | 라이선스 CC0(출처 표기 불필요). 교체 시 `rail.js`의 `glbPaint` 팔레트 키(재질 이름)도 함께 확인 |
| `thumb.png` | 갤러리 카드 썸네일 640×360 | 화면 인상이 바뀌면 갱신 |
| ~~`preview/*.png`~~ | 문서용 스크린샷 — v76에서 삭제(앱 실행과 무관) | — |
| `HANDOFF.md` | 이 문서 | **갱신 필수** |

## 1-2. CC0 3D 모델 4종 (v28)

`models/`의 CC0 GLB 4종이 손으로 쌓던 상자 모델을 대신한다. **상자 모델은 지우지 않았다** — 파일이 로드되기 전과, 로드가 실패했을 때(file://, 차단, 옛 캐시) 그대로 보이는 폴백이다.

| 모델 | 파일 | 쓰이는 곳 | 처리 |
|---|---|---|---|
| 전차 (v169부터 쓰지 않음) | `tank_quaternius_cc0.glb` | 보스 전차 (`makeTankModel`) | 사막색 → 올리브/다크그레이, `Box3`로 차체 코를 기존 글라시스(z 3.5)에 맞춰 스케일, 포신이 +Z. 터렛·주포를 피벗에 옮겨 반동(`recoilBaseZ`)·조준점(`cannonMuzzle`) 유지, 내장 클립 `Tank_Forward` 재생 |
| 헬기 | 3DAssets.dev CDN (v91, 폴백 `military_helicopter_kazuma_cc0.glb`) | 헬기 (`makeHeliModel`) | 25,792 tris, `rotor-spin` 클립 재생, 허브 노드가 약점(`userData.rotor`). 문 거너·문 건은 캐빈 문 옆으로 재배치 |
| 권총 | `pistol_quaternius_cc0.glb` | 1인칭 기본 무기 | 청색강/폴리머로 도색, 총열 −Z·총구를 기존 기준점(0, 0.062, −0.4)에 맞춤 → 조준 해·반동·총구 화염 그대로. 손·팔은 상자 권총 그립에 맞춰진 것을 그대로 씀 |
| 돌격소총 | 3DAssets.dev CDN (v91, 폴백 `assault_rifle_quaternius_cc0.glb`) | SMG 보급 픽업 뷰모델 | 25,916 tris, 희귀도 링 제거 후 세워서 사용. 기존 박스 SMG를 대체(연사 모드 그대로), 탄약·연사·밸런스는 손대지 않음 |

- 로더: `vendor/GLTFLoader.js`(r128)를 `index.html`·`en.html`에서 `three.min.js` 바로 뒤에 넣는다. 로드 상태는 `window.__glbState`(`loading|ok|fail|apply-error`).
- 안전장치: `glbLoad()`의 onError/예외는 조용히 삼키고 상자 모델을 유지한다. 로드 전에도 게임은 정상 진행.
- 재질: `glbPaint()`가 glTF 재질 이름→색으로 복제·도색하고 `flatShading`을 켠다. 모델마다 재질 이름이 달라 새 모델로 바꿀 때는 이 표를 먼저 본다.
- 검증 메모: 스위프트셰이더 헤드리스에서 보스전까지 길게 돌리면 `THREE.WebGLProgram: shader error` + `CONTEXT_LOST_WEBGL` 경고가 간헐적으로 뜨는데, **이번 변경 전 커밋에서도 똑같이 뜬다**(환경 제약). `__railErrs`는 0건이고 404도 0건이다.

## 2. 지금 되는 것 (v10 시절 기록 — 현재 범위는 위 「0. 한눈에」와 v85~v88 요약 참조)

- **Stage 1(서울) 1판** — 4웨이브 + 보스, v9 서울 리뉴얼 + v10 표면.
- **Stage 2(DMZ·판문점) 1판** — 카메라 인트로 → DMZ 철책 교전(헬기) → 공수 강하 → 판문점 게이트 → JSA 광장(헬기·낙하산) → 중장갑차 보스. 무전 UI·보스 게이지·`!` 카운트다운 링 포함. (3절)

- 4웨이브 + 보스 1판 완주 → `작전 성공` 결과 화면 → `다시 하기` 재시작.
- 적: `hidden → peek → fire(점사) → duck` 상태머신. 엄폐 중에는 **실제로 가려지고**, 보이는 부분만 맞는다(아래 3-2). 피격 시 즉시 엄폐.
- 아군 1명이 카메라 왼쪽을 **걸어서** 따라오며(보행 애니메이션) 노출된 적에게 예광탄 사격, 멈추면 사격 자세.
- 1인칭 권총 + **양팔·어깨·조끼 뷰모델**, 조준점을 따라 도는 총구.
- 절차적 텍스처 122장(컬러 96 + 범프 22 + 러프니스 3 + 환경 1, 아스팔트 768·석조 384~512·천/위장 256), 이방성 8.
- 쓰러짐 4방향(뒤·앞·좌·우), 피격 육성/비명 SFX, 기름통 폭발, 픽업(탄약·보급·목숨).
- PC: 마우스 조준·좌클릭 발사·`R`(또는 `r`) 재장전 / 모바일: 탭 지점 발사·우하단 `R` 버튼.

## 2. 이번 라운드 (v9) — Stage 1 서울 시가지 리뉴얼 + 전투/조작 디벨롭

v7 위에 얹은 리뉴얼. 사용자 지시: *"서울 시가지 테마로 리뉴얼"*, *"히트마커/파편으로 명중·방어 직관 피드백"*, *"사격 직전 위협 예고"*, *"우클릭/스페이스 재장전"*, *"세로 화면 아군 보정"*, *"헤드샷 데미지·연출 차별화"*, *"벽 뚫는 캐릭터 수정"*, *"`!` 색 변화 + 카운트다운 링"*, *"움직이는 적(차량 위/달리는)"*, *"헬기·낙하산은 Stage 2 이후용 준비만"*.

### 8-1. 서울 시가지 테마 (`dressBattlefield` 전면 교체)
- **바닥**: `asphaltTex`(아스팔트, 타르 시입·균열·타이어 광), `paveTex`(보도블록 4분할) 보도 + `curb` 커브스톤. 노면 표시는 `paintBar`(중앙 황색 복선, 차선 백색 점선, 횡단보도 줄무늬, 정지선) — 전부 0.312에 깔린 평면이라 레이캐스트와 무관.
- **건물**: `makeBlock` = 유리 커튼월 파사드(`facadeTex` 3종, 베이 3×플로어 2, 블라인드·야간조명 변주) + 옥상 물탱크/에어컨/안테나 + `streetFront`(상층부: `shopTex` 유리, 간판 `signTex` 8종 — 서울상회/김밥천국/24시 편의점/치킨·호프/부동산/약국/분식/노래방, 지붕천, 출입문, 벽걸이 간판). 벽 본체·상층 유리 뒤 벽은 `userData.wall = 1`.
- **랜드마크**: 대형 태극기(빌딩 돌출 깃대, 4.4×2.95 m), `makeRoadSign`(초록 도로표지 `서울역↑ / 남산↗`, 한/영 병기), `makeBillboard`(`대한민국 힘내라!` LED 전광판, 무리 실루엣), `makeKoreanGate`(성문: 돌 기단 + 통로 내부 조명/바닥/후면 벽으로 검은 구멍 제거 + 단청 3단 + 기와 지붕 2단(서까래 소조포, 용마루·귀서), `서울` 현판), `makeSungnyemunFar`(원경 숭례문), `makeNamsan`(능선 9개 + 남산타워: 기단/타워/전망동/안테나/항공장애등).
- **소품**: `makeCityBus`(초록 시내버스 143번, 측면 창밴드·앞 전광판·노선 표기), `makePoliceCar`(경찰차: 흰 차체/청색 스트라이프/POLICE 문양/경광등), `makeArmyTruck`(군용 트럭, 아래 8-7), `makeStreetLamp`/`makeTrafficLight`/`makeUtilityPole`/`makePlanter`/`makeHydrant`/`makeCone`, `makeJersey`(방호벽), `makeBarricade`(공사 바리케이드 적색 사선), `makeSiteWall`(공사장 담장 + `공사중` 표지), `makeConcreteStack`, 드럼은 `makeBarrel`이 주황 공사 드럼으로 리스킨(폭발 로직 동일).
- **하늘**: `makeSkyDome` 반경 300, 구름은 높이 46~70·flat 스케일, 안개 120~420으로 원경 빌딩 라인 살림.

### 8-2. 태극기 좌우 반전 수정 (핵심 버그)
- 원인: `SOL.flagKR`이 `side: DoubleSide`라 뒷면에서 텍스처가 **미러링**되어 4괘가 좌우 반전으로 보였다.
- 수정: `FrontSide`로 바꾸고 `makeFlag`/`makeFlagPlane`이 **두 장의 옷을 등지게** 붙인다(뒷면 장은 `rotation.y = Math.PI` — 회전이라 미러가 아니다). 어느 쪽에서 봐도 건(좌상)·곤(우하)·감(우상)·리(좌하)·태극(위 빨강/아래 파랑)이 정방향. 흔들림 애니도 두 장 함께(`cloth`/`cloth2`).

### 8-3. 히트마커 + 파편 (`hitMark`, `impactBurst`)
- `fire()`가 히트 좌표를 `screenOf`로 화면에 투영해 `.railHit` 마커를 심는다: 몸샷 흰 ×, 헤드샷 금색 굵은 × + 이중 링 + `HEADSHOT!` 라벨, 킬 적색, 벽 회색, 픽업 녹색.
- `impactBurst(scene, at, kind)`: `concrete`(회백 칩 8 + 먼지 구름 3 + 섬광) / `flesh`(적색 칩 5) / `head`(금·적 칩 11 + 큰 섬광). 기존 `burst()`는 폭발·킬에 그대로.
- 가려진 사격은 `__lastBlocked` 좌표에 벽 마커 + 콘크리트 파편.

### 8-4. 사격 직전 글린트 (`makeGlint`, stepPost의 `warm` 블록)
- `state === "fire" && burstN === 0 && aim < 0.55` 동안 총구에 붉은 글린트(`SOL.glint`, 가산 혼합) + 카메라를 향한 짧은 조준 레이저. aim이 0으로 갈수록 커지고 밝아지고 맥동.
- 총구 위치는 `userData.muzzle` 월드 좌표, 카메라 쪽으로 0.14 m 당겨서 렌더(가리지 않게). `tagOff`/포스트 정리 시 제거.

### 8-5. PC 재장전 확장
- 키보드: `R` + **`Space`**(스페이스바) 모두 재장전. 마우스 **우클릭**은 기존 `shootAt`의 `button === 2` 분기 그대로(컨텍스트 메뉴 방지 유지). `railReload` 버튼 동일.

### 8-6. 세로 화면 아군 보정 (`stepAlly` 앵커)
- 고정 3.3 m 오프셋 대신 **화면 앵커**: `ndc = -0.66(세로)/-0.58(가로)`, `dist` 6.6/6.9 m를 `tanH = tan(vfov/2)·aspect`로 월드 오프셋으로 환산. 390×844에서 아군 NDC x ≈ −0.67, 스케일 0.98 — 조준선(중앙)을 안 가린다.
- 벽 회피는 8-8의 `insideWall`로 앵커가 건물 안에 들어가면 도로 쪽으로 후퇴해 배치.

### 8-7. 움직이는 적 (wave 1)
- **트럭 탑승 사수**: 멤버에 `car: { path, speed, delay }`. `prebuildCovers`가 커버를 만들지 않고, `makePost`가 `makeArmyTruck`을 만들어 벽 목록에 등록. `stepPost` 초반에 트럭이 경로를 따라 주행(세그먼트 보간, 회전 = 진행 방향), 도착하면 `moving = false` + 커버 상태머신 개시. 탑승자는 `y = 1.38`, `coverTop = 1.66`(상반신 노출), 트럭 이동 중엔 `expose = 0`으로 무적.
- **돌격병**: 멤버에 `run: { from, dur, delay }`. `stepPost`의 `run` 블록이 스무스스텝으로 from→dest(원래 커버 자리)를 달리고 `applyRunGait`(아군과 같은 관절 보행: 고관절 스윙·정강이 접힘·팔 펌프·소총 하단 캐리)로 애니. 도착 후 `coverTopSaved` 복원 + 엄폐 상태머신 개시. 달리는 동안 `expose = 1`(몸이 노출 — 맞을 수 있다).
- 두 패턴 모두 명중 판정은 기존 `fire()` 레이캐스트 그대로(움직인 `p.mesh`의 실제 Box3).

### 8-8. 벽 관통 방지 (`rebuildWallBoxes`/`pushOutOfWalls`/`insideWall`)
- `begin()`이 스테이지를 다 지은 뒤 `wallList` + 커버 프롭을 **월드 AABB 배열**로 한 번 정리(77개, 허리 높이 0.45 m 미만 커브/폴/얇은 기둥/전체 블록 배경은 제외).
- `pushOutOfWalls(x, z, r)`: 겹침축 중 가장 얕은 축으로 밀어내기 ×3 반복 — 벽을 따라 미끄러지듯 빠져나온다.
- 아군: 앵커가 벽 안이면 카메라 쪽으로 후퇴해 자리 잡고, 이동 중에도 매 프레임 푸시아웃(`__allyWallNudges`).
- 적: `makePost` 스폰 좌표와 보스 점프 착지 좌표에 동일 적용(커버 프롭도 함께 이동). `__insideWall`로 검증.

### 8-9. 헤드샷 차별화
- **데미지**: 헤드 = 2배(보스 3배). tough(3hp)는 헤드 2발, 보스(8hp)는 헤드 3발 + 몸샷 조합. 점수: 헤드 히트 +75 즉시, 킬 시 +250.
- **연출**: 금색 굵은 × + 팽창 링 + `HEADSHOT!` 라벨 + 금색 파편 + 크로스헤어 금섬광(`#railX.crit`, 0.24 s) + 히트스톱 0.05 s + `GunSFX.crit()`(1,760→3,520 Hz 트라이앵글 팅).
- 판정은 기존 그대로: 명중 y가 히트박스 상단 26% 위면 헤드.

### 8-10. 버추어캅식 `!` 카운트다운 링 (`roleTag`/stepPost 태그 블록)
- `.railThreat`가 적 몸통 중심에 그려지는 **원형 링**: 지름은 화면에서 본 적 키의 1.55배(44~260 px 클램프).
- `conic-gradient(--p)`가 남은 시간, `--c`가 3단계: 초록(peek/사격 초반, 여유) → 주황(k 0.35~0.72) → 빨강 점멸 + 스케일 펄스(0.72~1.0, 발사 직전). 링 위 눈금(ticks)과 남은 시각 위치에 빨간 삼각형 화살표가 링을 따라 회전.
- 태그 안쪽 `b`가 기존 `!` 뱃지(색은 단계 따라감). glint(8-4)와 함께 "언제 쏘는지"가 두 겺로 보인다.

### 8-11. 성능 (1280×720, headless SwiftShader 측정 — 실기기 GPU와는 무관)
- draw call **약 1,050**(세로 390×844 약 800), 삼각형 **약 13,700**(세로 약 10,200), 텍스처 83장, 지오메트리 약 1,330. v7 대비 +140 call(서울 소품/간판 분) — 삼각형 자체는 가볍고(1.4만) 실기기 GPU에서 여유. 구름 박스 3개로 축소, 옥상 에어컨 2개로 축소.
- **프레임 측정 주의**: headless SwiftShader는 소프트웨어 렌더라 FPS 수치(가로 약 2.4, 세로 약 5.8)는 의미가 없다. 삼각형·드로우콜 수치로 판단할 것.

### 8-12. Stage 2+ 확장 메모 (헬기·낙하산 공중 적 — 이번 PR 미포함, 사용자 확정)
- `WAVE_DEFS` 멤버에 `air: { kind: "heli"|"chute", ... }`를 허용하도록 `roleOf`/`makePost`를 넓히면 된다. `makePost`는 `elev`로 이미 고도를 지원하고, `posePost`/`fire()` 판정은 `p.mesh` Box3라 공중 표적도 그대로 동작.
- 헬기: `makeArmyTruck`처럼 독립 빌더로 로터(회전 애니는 프레임 루프의 `dress.flags`처럼 `dress.air` 배열에 넣어 갱신) + 측면 사수(`car`과 같은 "탑승 중 expose 0 → 정지 후 전투" 패턴 재사용, 경로만 3D).
- 낙하산: 낙하 상태머신(`descend`)을 `stepPost` 상태 앞에 하나 더 얹고, 낙하산 본체+사수를 한 그룹으로 `userData.wall`(낙하산)과 적 히트박스로 분리. 지면 접촉 시 `run` 패턴으로 착지 처리.
- `rebuildWallBoxes`는 공중 물체를 `b.min.y > 2.1`로 자동 제외하므로 지상 이동 규칙과 충돌하지 않는다.

### 8-13. v9 검증 (headless Chromium + SwiftShader)
| 시나리오 | 결과 |
|---|---|
| index.html 1280×720 / 390×844 진입 | 오류 0, `__railErrs` 0, `dressErr` null |
| en.html 1280×720 | `fight` 진입, 오류 0 |
| 태극기 | 두 면 모두 정방향(뒷면 회전 방식), 확대 육안 확인 |
| 히트마커 | 몸샷 `railHit foe` / 헤드 `railHit head head|HEADSHOT!` / 벽 `railHit block` 확인 |
| 파편 | 벽 hit 시 sparks 8+·smoke, 육신 hit 시 적색 칩 (`__fxCount`) |
| 헤드샷 데미지 | tough 몸샷 3→2 (1 발), 헤드 3→1 (2발치 1방) / 보스 헤드 8→5→2 (3배) |
| 크로스헤어 크리티컬 | `#railX.crit` 0.24 s 부여 확인 |
| 글린트 | `state=fire && aim<0.55`에서 glint.visible + scale/opacity 상승 확인 |
| 재장전 | `Space` 6발→20발, 우클릭 재장전, `R` 기존 동작 |
| 세로 아군 | NDC x −0.67(화면 왼쪽 가장자리), 조준선 미가림 |
| 벽 관통 | 전 웨이브 투어(속도 14배 포함)에서 아군/적 `insideWall` 위반 **0**, 벽 밀림 동작 확인 |
| 움직이는 적 | 트럭 경로 주행→정차→교전, 돌격병 보행→도착→엄폐 개시, 둘 다 레이캐스트 명중 (`__lastShot = foe`) |
| `!` 링 | st0 초록 → st1 주황 → st2 빨강 점멸, `--p`가 남은 시간 비율 추적 확인 |
| 완주 | 4웨이브+보스 투어 `result` 진입, 오류 0 |

스크린샷: `downloads/myeolgong_v9_landscape.png`, `myeolgong_v9_portrait.png`, `myeolgong_v9_headshot.png`, `myeolgong_v9_threat.png`.

## 2-1. 이번 라운드 (v10) — 텍스처 · 그래픽 강화

사용자 지시: *"텍스처 강화 그래픽 강화"*. 게임플레이(서울 배경 구성, 버추어캅 `!` 링, 헤드샷 배율, 벽 관통 77 콜라이더, 트럭/돌격병, 태극기 양면, PC/세로 조작)는 **그대로 두고 표면만** 끌어올렸다.

### 10-1. 재질 계열: Lambert → MeshStandard
- `makeSol()`의 `L()`이 이제 `MeshStandardMaterial`을 만든다. `roughness`/`metalness`를 재질별로 지정했고, 재질 이름(키)은 하나도 바뀌지 않아 나머지 코드는 그대로 붙는다.
- 대표값: 아스팔트 0.84 / 콘크리트 0.90~0.93 / 석조 0.80~0.86 / 유리 0.07~0.22+metalness 0.4~0.55 / 강철·크롬 0.24~0.34+metalness 0.88~0.96 / 천(위장·전투복) 0.90~0.93 / 자동차 도장 0.30~0.38 / 총몸 블루스틸 0.26+metalness 0.92.
- 파생 코드도 같이 바꿨다: `faceMat`(얼굴), `signMat`(간판), 도로표지, `darkMat`, 바리케이드 패널, 스캐폴드 그물, 지면 Plane, **권총 뷰모델 전체**(`mk`/`mm`/`gripMat`/소매 `cloth`).

### 10-2. 범프·러프니스 맵 생성기
- `bumpTex(key, src, opt)`: 컬러 캔버스의 휘도를 그대로 높이맵으로 쓴다(1회 3×3 박스 블러 + `gain` 대비, 256², 선형 인코딩). `ctex`가 `TXCV[key]`에 원본 캔버스를 남기고 텍스처에 `__key`를 달아 두므로 `BM("콘크리트키", gain)` 한 줄로 붙는다.
- `roughTex(key, draw, opt)`: 반사가 다른 면을 직접 칠한다(파사드 유리=거의 거울, 창틀=중간, 스팬드럴=무광).
- `grain(g,w,h,amount,seed)`: 픽셀 단위 노이즈. 1024² 도로가 "사각 타일 패턴"으로 보이던 문제를 없앴다.
- 텍스처 메모리는 `bumpTex` 256², `roughTex` 128²로 묶어 총 126장(기존 83장) — 증가분 대부분이 높이/러프니스 맵이다.

### 10-3. 표면 텍스처 강화
- **아스팔트**(`asphaltTex`, 768² 지면/1024² 기본): 더 어두운 비튜멘 베이스 + 재포장 패치(직선 경계·다른 톤) + 타이어가 닦은 두 줄 광 + 타르 시임 + 분기 균열 + 유막/오일 얼룩 + 1.1만개 골재 + 픽셀 그레인.
- **보도블록**(`paveTex`): 4분할 격자 유지, 줄눈에 흙·이끼, 모서리 파손, 비에 젖은 얼룩, 껌.
- **콘크리트**(`concreteTex`): 빗물 세로 얼룩 + 백화(석회 번짐) 추가 — 방호벽이 "새 것"처럼 보이지 않는다.
- **도로 페인트**(`paintTex`): 차선·횡단보도가 균열/마모된 도료로 보이게. `paintBar`가 `repMat`으로 타일링.
- **타이어**(`treadTex`): 스태거 블록 트레드 + 범프(버스·경찰차·트럭 바퀴 공용).
- **수목**(`folTex`): 나뭇잎 다발 텍스처 — 초록 박스가 덤불로 읽힌다(`SOL.hedge`).
- 석조(`blockTex`)·기와(`roofTileTex`)·목재는 기존 그림에 범프만 얹었다.

### 10-4. 유리 커튼월 파사드 재작성 (`facadeTex`, 384 → 512)
- 창마다 **리빌**(어두운 홈 + 햇빛 쪽 밝은 모서리 + 씰 그림자) → 창이 포스터가 아니라 구멍으로 읽힌다.
- 유리: 위는 하늘, 아래는 도시가 반사되는 그라데이션 + 비스듬한 글레어 + 건너편 블록이 비치는 어두운 띠.
- 실내: 켜진 사무실(천장 조명·책상 라인) 11%, 블라인드 30%(슬랫 간격·아래 그림자), 화분/책상 실루엣.
- 창틀 중앙 멀리언에 하이라이트, 창턱 밝은 선 + 그 아래 하드 섀도, 필라스터 좌우 명암, 파라펫 낙영.
- 유리/창틀/벽의 러프니스 맵을 함께 생성 → 유리에만 환경 반사가 산다.

### 10-5. 환경맵(반사)
- `buildSceneEnv(ctx)`: 512×256 등장방형 파노라마(하늘·태양 플레어·구름·도시 스카이라인·노면)를 `PMREMGenerator`로 1회 프리필터 → `scene.environment`.
- 부팅 1회 비용만 들고 프레임 비용은 없다. 유리·크롬 허브캡·경찰차 창·권총 슬라이드가 같은 하늘을 반사한다.
- `envMapIntensity` 기본 0.18(난반사), 유리 0.6~0.9, 금속 0.7로 낮게 잡아 씻겨 보이지 않게 했다.

### 10-6. 조명 · 톤매핑 · 그림자
- `ACESFilmicToneMapping` + `toneMappingExposure 1.12`, `PCFSoftShadowMap`, 그림자 맵 **2048²**, `normalBias 0.03`, `bias -0.0004`, 프러스텀 ±46/52/-40(far 190)로 좁혀 텍셀을 교전 반경에 몰아줬다.
- **`key.shadow.camera.updateProjectionMatrix()`를 반드시 호출**한다(엔진 초기화). r128은 프러스텀 값을 바꿔도 재계산을 해 주지 않아, 이걸 빼면 그림자가 통째로 사라진다.
- 태양을 낮은 남서 방향(`SUN = [32,22,14]`, 카메라 기준 상대 오프셋)으로 내려 건물 그림자가 도로를 비스듬히 가로지른다. 디버그용으로 `window.__mgSun = [x,y,z]`로 즉시 바꿀 수 있다.
- 안개 `Fog(0xd6e6f2, 130, 460)` — 숭례문·남산이 거리로 읽히되 뿌옇게 죽지 않는 지점.

### 10-7. 오브젝트 디테일
- 권총: 슬라이드/프레임/그립 재질 분리(블루스틸 0.26·폴리머 0.50·체커 그립 0.62), 전·후방 조준기 도트를 **자발광(emissive)** 으로 — 그늘에서도 보인다.
- 차량: 트레드 범프, 크롬 허브캡(0.95 metal), 경찰차/버스 도장 클리어코트 느낌, `carGlass` 거울 반사, 헤드램프/경광등 기본 발광 유지.
- 캐릭터: 디지털 군복·헬멧(0.44)·장구류 범프, 얼굴 재질 표준화.

### 10-8. 전투 이펙트
- **총구 화염**: 기존 노란 박스 위에 4방향 화염 스타 텍스처를 교차 카드 2장(가산 혼합, depthTest off)으로 얹었다. `fire()`가 켜고 `frame()`이 80 ms 동안 키우며 페이드.
- **탄피**: `ejectShell(ctx)` — 배출구에서 황동 탄피가 튀어나와 회전·낙하·아스팔트에 한 번 튕기고 1.5초 뒤 사라진다. 지오메트리/재질 1개 공유, 동시 최대 10개(`shells`).
- 피격 파편·연기·트레이서는 기존 로직 그대로.

### 10-9. 구도 수정 (태극기 가림)
- 큰 태극기(11.9, 6.0, 23.4)를 0.5 m 올리고, 동쪽 신호등을 `(10.6, 17.4, rotY=π)`로 옮겨 **팔과 신호등 헤드가 깃대를 가로지르지 않게** 했다. 어느 프레임에서도 태극기 4괘가 깨끗하게 보인다.

### 10-10. 성능 (1280×720, headless SwiftShader — 실기기 GPU와 무관)
| 항목 | v9 | v10 |
|---|---|---|
| draw call (가로 시작 프레임) | 1,294 | **1,185** |
| draw call (교전 프레임) | — | 1,046~1,246 (시점에 따라) |
| draw call (세로 390×844) | ~800 | **824** |
| 삼각형 | 17,747 | 16,003 |
| 텍스처 | 83 | 126 (범프/러프니스 포함) |
| 지오메트리 | 1,323 | 1,330 |
| 셰이더 프로그램 | 7 | 10 |
| 텍스처 페인트 시간(부팅) | 1.30 s | 1.88 s |

- 드로우콜은 v9보다 오히려 조금 줄었다(중복 아스팔트 재질 제거 + 그림자 프러스텀 축소). 목표였던 "1,100 이하"에는 시작 프레임이 1,185로 85 남짓 못 미친다 — 남은 절감은 `streetFront` 소품 병합 같은 구조 작업이 필요해 이번 라운드에서는 손대지 않았다.
- 텍스처 페인트가 0.6초 늘었다: 아스팔트 그레인(768²)·파사드 512²·스톤 범프. 시작 버튼을 누른 뒤 1회성이며, 더 줄이려면 `asphaltTex`의 골재 수를 낮추면 된다.

### 10-11. 검증 (headless Chromium + SwiftShader)
| 시나리오 | 결과 |
|---|---|
| index.html 1280×720 | 오류 0, `__frameErr` null, `beginErr` null |
| index.html 390×844 | 오류 0, 아군 NDC 좌측 유지, 총기 화면 밖 이탈 없음 |
| en.html 1280×720 | 오류 0, 동일 렌더 |
| 그림자 | `key.shadow.map` 2048 생성, 방호벽·차량·적·콘크리트 접지 그림자 확인 |
| 환경맵 | `window.__mgEnv` 생성, 유리·허브캡 반사 확인 |
| 태극기 | 좌우 모두 정방향, 신호등/램프 헤드 가림 없음 |
| 총구 화염/탄피 | `fire()` 직후 화염 스타 표시, 탄피 1.5 s 낙하·바운스 확인 |
| 교전 | `fight` 진입, 점수 획득, `__lastShot = foe/miss` 정상, `__frameErr` 없음 |

스크린샷: `downloads/myeolgong_v10_landscape.png`, `myeolgong_v10_portrait.png`, `myeolgong_v10_combat.png`(+ `myeolgong_v10_en.png`).

## 2-2. 병합 메모 (v10 표면 + Stage 2, PR #12)

두 갈래 작업이 같은 `rail.js`를 각각 고쳐 충돌 4곳이 났고, 다음과 같이 합쳤다.

- **`!` 위협 마커**: Stage 2의 `placeTag()`(지상병·헬기 사수·낙하산·장갑차 공용, `--rtp`/`--rtc` conic 링)를 남기고 v9의 몸통 크기 링 CSS는 쓰지 않았다. v9의 **사격 직전 글린트**(`makeGlint`, 0.55초 전 붉은 총구 섬광 + 조준 레이저)는 그대로 살려 `posePost`에서 `placeTag` 바로 앞에 둔다.
- **헤드샷 피해량**: Stage 2 쪽 식(`head ? boss?3:2 : 1`, `window.__lastDmg` 계측 포함)을 채택.
- **이름 충돌**: v10의 `bumpTex(key, src, opt)`(컬러 캔버스에서 높이맵 유도)와 Stage 2의 `bumpTex(key, size, seed, amp)`(노이즈)가 같은 이름이었다. JS는 나중 선언이 이기므로 Stage 2 것을 **`bumpNoise()`** 로 바꾸고 호출 9곳을 함께 고쳤다.
- **달리는 적 두 규격 공존**: Stage 1은 `run: { from, dur }`(v9), Stage 2는 `run: true, route: [...]`(v8). `makePost`·`posePost`에서 `m.run.from`/`p.run.from`이 있을 때만 v9 경로를 타게 가드해, Stage 2 돌격병이 `p.run.dest`를 읽다 죽던 `frameErr`를 없앴다.
- **스테이지 배경**: `dressBattlefield()`가 스테이지에 따라 `dressStage1`(서울) / `dressStage2`(DMZ·JSA)로 분기하고, `dressStage1` 본문은 v10의 서울 리뉴얼을 그대로 쓴다.
- 캐시 버스터는 라이브가 `?v=9`였으므로 `?v=10`으로 올렸다(이 값이 새 빌드를 확실히 다시 받게 한다).

## 3. Stage 2 (v8) — DMZ · 판문점(JSA)

Stage 1(서울)은 손대지 않았고, 그 뒤에 **Stage 2**를 붙였다. 두 스테이지는 같은 엔진·같은 전투 규격을 쓰고 데이터만 다르다.

### 3-1. 스테이지 선택 구조
- `STAGES = { 1: {...}, 2: {...} }` — 각 항목이 `path`(카메라 레일), `waves`(`WAVE_DEFS`), `boss`(`BOSS_DEF`), `clock`, `label`, `dress`("city"|"dmz"), `bossKind`("man"|"apc"), `introCam`/`introDur`/`introLines`를 가진다.
- `setStage(n)`이 `PATH_PTS`·`WAVE_DEFS`·`BOSS_DEF`·`CLOCK0`을 갈아끼우고 `curve`를 버려 레일을 다시 만든다. `RAIL.begin(ctx, n)` · `MG.playStage(n)` · `MG.playAgain()`(현재 스테이지 재시작).
- UI: `index.html`/`en.html`의 `#mgStart`(1-1) · `#mgStart2`(2-1). Stage 1 클리어 결과 카드에 `다음 작전 · DMZ·판문점` 버튼(`data-act=next` → `MG.playStage(2)`), Stage 2 클리어는 `작전 성공 · JSA 확보`.
- HUD 우상단은 `STAGE.label` + 구역 라벨(`DMZ`/`JSA`), 보스전에는 TIME 아래 **보스 체력 게이지**(`BOSS` + %)가 뜬다.

### 3-2. 연출 — 카메라 인트로 + 무전
- `phase === "intro"`: `STAGE.introCam`(`[from xyz + from look, to xyz + to look]`)을 3.8초에 걸쳐 스무스스텝으로 이동. **실시간(performance.now) 기준**이라 프레임이 느린 기기에서도 길이가 늘어나지 않는다. 인트로 동안 권총 뷰모델은 숨긴다.
- `radio(text, ms)` → `#railRadio` 패널(하단, 무전 · COMMAND, 남은 시간 바). 인트로 대사 2줄, 웨이브 진입 대사(`WAVE_DEFS[].radio`), 보스 진입 대사. Stage 2 대사:
  - 인트로: "여기는 본부. 서울 도심 탈환에 성공했다. 수고했다." → "지금 즉시 비무장지대(DMZ) 남방한계선을 돌파해 판문점(JSA)을 확보하라!"
  - DMZ 철책: "남방한계선 철책 돌파! 전방 도로에 적 보병, 교전 개시!"
  - 공수 강하: "적 공수부대가 상공에서 강하 중이다! 낙하산과 사수를 노려라!"
  - 판문점 진입(체크포인트): "판문점 광장 진입! 적 헬기와 공수부대가 상공에 포착됐다! 위쪽 경계!"
  - JSA 중앙 / 보스: "JSA 중앙이다! 중장갑 차량이 접근한다, 엄폐물 뒤로!" / "중장갑 차량 확인! 호위 병력 분리, 측면을 노려라!"

### 3-3. 배경 (`dressStage2`)
- **DMZ**: 흙길(바퀴 자국 텍스처 `soilTex` + bump) · 이중 철책 4줄(기둥+철조 4가닥+콘체르티나 X + **알파 테스트 철망 평면**) · `DMZ 비무장지대 / Demilitarized Zone`·`민통선 CIVILIAN CONTROL LINE`·`지뢰 MINE` 표지판(양면 인쇄) · 모래주머니 진지 · 용치(대전차 장애물) · GP/GOP 감시초소(캐모 초소 + 서치라이트) · 지프/트럭/난파 트럭 · 측면 삼림 · 지뢰 팻말 · 원경 산악 능선(안개).
- **판문점(JSA)**: 판문점 게이트(기둥+빔+표지) · 콘크리트 광장 · **MDL 군사분계선**(콘크리트 경계 + 흰 점선) · 하늘색 회담장 T1/T2/T3(패널 텍스처 + 흰 파시아 + 유리창 반사) · **판문각**(석조 3층 + 단청 처마 텍스처 + 계단) · **자유의집**(백색 주랑) · 태극기·유엔기 게양대 · 콘크리트 엄폐물 · 지프/트럭 · 가로등.
- 재질: `stage2Mats()`가 Phong 재질(`bumpMap` + specular)을 만든다 — 흙/모래주머니/콘크리트/청색 패널/금속/헬기 도색. Lambert는 bumpMap을 지원하지 않으므로 큰 표면은 Phong.
- 조명/톤: `renderer.toneMapping = ACESFilmicToneMapping`(exposure 1.12), `PCFSoftShadowMap`은 `engine.js`에서 한 번만 설정(두 스테이지 공통). Stage 2는 `Fog(0xc3d4dc, 80, 230)` + 능선 5겹으로 원근을 만든다.

### 3-4. 신규 적 기믹 (모두 기존 `foe` 히트박스·`!` 예고·헤드샷 규격 위에서 동작)
- **선회 헬리콥터** (`makeHeliModel`/`makeHeliPost`/`stepHeli`): 좌우로 선회(궤도), 메인/테일 로터 회전, 열린 도어의 사수가 `!` 카운트다운 후 사격. HP 9, 3 이하에서 연기 + 사수 무력화, 0이면 꼬리를 돌며 추락 후 폭발(+600). `p.air = "heli"` → 벽/바닥 판정에서 빠지고 `airDamage()`로 처리.
- **낙하산 공중 적** (`makeParaModel`/`makeParaPost`/`stepPara`): 복셀 캐노피 + 8줄 서스펜션, 하강하며 사격. **캐노피(몸 위 1.55 m 이상)를 맞으면 `cutChute()`** — 낙하산이 찢어지며 급강하해 착지 시 사망. 본체 헤드샷/바디샷도 가능(헤드 2배). 살아서 착지하면 `landPara()`가 가까운 모래주머니를 골라 `moveTo`로 걸어가 엄폐 사격(`walkMove`/`walkPose`).
- **지상 이동 적**: `{ run: true, route: [[lat,dep],[lat,dep]], spd }` → 웨이포인트 사이를 달리고 서서 2점사. 이동은 `canWalk()`(벽·엄폐물 Box3)로 매 스텝 검사해 **벽을 관통하지 않는다**(막히면 축 슬라이드, 1.4초 막히면 경로 재선택).
- **보스 — 중장갑 차량** (`makeAPCModel`/`stageBoss2`/`stepBoss2`): 판문점 광장에서 3개 엄폐물 사이를 **점프 이동**(포물선), HP 12, 터렛 상단 타격은 **3배**(4발), **2연속 위협 사격**(16 → 0.5초 → 22), `!` 링 + 체력 게이지. 격파 시 폭발 연쇄 + `finish(true)`.

### 3-5. 전투 규격 호환
- `!` 마커를 새로 그렸다: `placeTag()`가 상태별로 **초록(<45%) → 주황(<78%) → 빨강(≥78%, 펄스)** 색과 함께 **카운트다운 링**(`--rtp`, `conic-gradient`)을 갱신한다. 지상병·헬기 사수·낙하산·보스 모두 같은 함수.
- 헤드샷 배율을 실제 피해량으로 넣었다: `dmg = head ? (boss ? 3 : 2) : 1` (`window.__lastDmg`로 확인).
- `fire()` 순서: 캐노피 → airframe(`airDamage`) → 기존 지상 판정. 공중 유닛은 `occluders()`(벽/엄폐물)과 별개로 처리된다.
- 화면비: 상공 기믹은 웨이브별 `look.y`(2.6~2.7)로 카메라를 살짝 올려 16:9(58°)·9:16(82°) 모두 화면 안에 들어온다. 헤드리스 실측 ndc: 16:9 헬기 y 0.48~0.62, 낙하산 y 0.24~0.33 / 9:16 헬기 y 0.36, 낙하산 y 0.14~0.20 — 전부 `|x|,|y| < 1`.

### 3-6. 협업 시 주의
- 웨이브 구역은 **카메라 정지점과 3 m 이상 떨어뜨린다**. Stage 2는 `hold` 간격을 14~18 m로 벌려 두었다(전 웨이브 가림막이 다음 정지점에 겹치면 사격이 가림막에 막히고 `!` 위치도 어긋난다 — v8에서 실제로 겪은 문제).
- `WAVES2`의 공중 유닛은 멤버에 `air: "heli" | "para"`를 반드시 넣는다(`role: "para"`만으로는 지상병이 된다).
- 스크린샷: `preview/stage2-dmz.png` · `stage2-paras.png` · `stage2-jsa.png` · `stage2-jsa-portrait.png`.

### 3-7. v8 검증 (headless Chromium + SwiftShader)
| 시나리오 | 결과 |
|---|---|
| 1280×720 Stage 2 완주 | 오류 0, 콘솔/페이지 에러 0, `__railErrs` 0, `__frameErr` null |
| 390×844 Stage 2 완주 | 오류 0, 22개 체크 전부 통과, `작전 성공 · JSA 확보` |
| 인트로 | `phase=intro` 3.8초, 무전 2줄, 이후 `move` → `fight` |
| 헬기 | 16:9 ndc y 0.55 / 9:16 0.36 (뷰 안), 실탄 9발로 격추(`__heliDown` 1) |
| `!` 예고 | 초록/주황/빨강 + urgent 상태 확인(`__railDbg.threat`) |
| 헤드샷 | 지상병 `head:true, dmg:2` / 보스 `dmg:3` (터렛 4발에 격파) |
| 낙하산 | 캐노피 격발 → `__chuteCuts` 1, 착지 후 `__paraLanded` 1 이상, 엄폐 이동 |
| 보스 | `__bossDown` 1, 결과 카드 `작전 성공 · JSA 확보` |
| 지오메트리 | `__stage2.landCovers` 8 · `walkBlockers` 35 |

> 헤드리스 SwiftShader는 4~6 fps라 시간 기반 검증(낙하산 착지·웨이브 전환)은 `window.__railSpeed`(시간 배속)로 돌려야 한다. 실기기 60 fps 기준 낙하산 착지는 약 6초.


## 4. 이전 라운드 (v7) — 보이는 만큼만 맞는다 · 적 사격 모션 · 아군 걷기 · 캐릭터 디테일 · 태극기


사용자 제보: *"렌더링 시점이 제각각이라 적이 숨어있는 벽이 나중에 갑자기 생겨남"*, *"적이 가만히 서있는 것 같음, 총쏘는 모션"*, *"숨어있는데 다 보이고, 쏘면 명중으로 인정 안 됨"*, *"컴퓨터로 R 누르면 재장전"*, *"아군이 미끄러져감"*, *"캐릭터 디테일"*, *"태극기가 가짜"*.

### 4-1. 엄폐물이 플레이어 쪽을 향하게 (팝인 + "다 보임"의 뿌리)
- **원인 1**: `buildCover()`가 가림막을 **웨이브의 진행축(+z)** 기준 0.95 m 앞에 놓았다. 그런데 플레이어는 `hold` 지점에서 보고, 옆으로 띄운 적(`lat -9.4` 등)은 시선이 진행축에서 최대 58° 벌어진다. 그래서 가림막이 적의 **옆**에 서고 적은 통째로 노출됐다.
  → `coverPlace()`가 **hold → 적** 선 위 0.95 m에 가림막을 놓고 `rotation.y`도 그 선에 수직으로 맞춘다. 적은 이제 항상 자기 가림막 뒤에 있다.
- **원인 2**: 가림막을 `startWave()`에서 만들었다. 카메라가 도착한 그 프레임에 눈앞 5~15 m에 샌드백이 **툭 튀어나왔다**.
  → `prebuildCovers()`가 `begin()`에서 **4개 웨이브 + 보스의 가림막 22개를 전부** 만든다. 맵을 도는 동안 벽은 늘 그 자리에 있다.
- **적도 미리 세운다**: `stageWave()`가 이전 웨이브를 끝낼 때 다음 구역의 병사를 미리 배치한다(1웨이브는 `begin()`에서). 그들은 가림막 뒤에 숙인 자세로 서 있고, 도착하는 순간 `startWave()`가 `live = true`로 전투만 시작한다. `p.live === false`인 병사는 `stepPost`·`livingHostiles`·조준 보조·피격 목록에서 빠진다.
- 42 m 이상 떨어진 구역의 가림막 그룹은 `visible = false`(draw call 절감). 40 m 넘게 떨어진 곳에서 사라지는 건 눈에 띄지 않는다.

### 4-2. 숨어 있으면 안 보이고, 보이면 맞는다 (핵심 버그)
- **원인**: `startWave()`가 `squashY = (coverHeight(종류) - 0.06) / headTop`로 몸을 눌렀는데, `coverHeight()`는 **실제 프롭 높이와 다른 표**였다(샌드백 실제 0.99 m vs 표 1.10, 문틀 실제 1.65 m vs 표 1.62, 높은 데 올라간 적은 더 벌어짐). 그래서 머리·어깨가 가림막 위로 5~35 cm씩 튀어나왔다. 동시에 `fire()`는 `p.expose > 0.42`인 적만 목록에 넣어서 **보이는 그 머리에는 판정이 없었다**. → "보이는데 안 맞음".
- **가림막 높이는 이제 잰다**: `buildCover()`가 만든 그룹의 `Box3`에서 `topY`·중심을 저장하고, 병사 모델도 생성 직후 `Box3`로 실제 키(`headTop`)를 잰다.
- **시선으로 숙인다**: `posePost()`가 매 프레임 `hideTop = coverTop + (카메라높이 - coverTop) · (d적 - d가림막)/d가림막`을 구해, **카메라에서 실제로 보이기 시작하는 높이**를 계산하고 몸을 그 높이까지만 남긴다(`hideFrac`). 카메라가 가까워지면 눈높이 때문에 더 숙고, 멀면 덜 숙는다. 노출(`expose`)이 오르면 그대로 일어선다(`sy = hideFrac + (1-hideFrac)·expose`).
- **판정은 기하가 한다**: `fire()`가 이제 (a) **살아 있는 모든 적**(엄폐/노출 무관) + (b) 탄약·기름통 + **(c) 가림막·건물 벽**을 같은 레이에 넣고 **가장 가까운 것**으로 결과를 정한다. 벽/가림막이 먼저 맞으면 빗나감(샌드백에 불꽃)이고, 적이 먼저 맞으면 명중이다. 즉 **보이는 실루엣 = 맞는 실루엣**.
- 벽 태그: `blockAt()`·`roofCap()`·`balcony()` 난간·성문 교각에 `userData.wall = 1`을 붙여 `wallList`로 모은다. 픽셀 보조 판정도 벽에 가로막힌 점은 건너뛴다.
- 보스는 무거운 바리케이드 3개 사이를 옮겨 다니며, 이동할 때 `coverG`/`coverTop`도 그 바리케이드로 바뀐다.

### 4-3. 적 사격 모션 (가만히 서 있던 문제)
- 병사 리그에 **어깨 관절(양팔)·고관절(양다리, 정강이 별도)**을 넣었다. 상태에 따라 `armK`(0=숙임, 1=견착)가 부드럽게 오가며 팔·소총 자세가 바뀐다: 숙임=소총 아래로, 피크=들어올리는 중, 사격=견착 후 반동.
- 사격: `stateT`/`aim`이 0이 되면 `burstN = 2`(tough·boss 3)점사. 점사마다 **총구 화염(구체+파편 4개)·카메라로 오는 예광탄(카메라 5 m 앞에서 끊는다)·소총 반동·`GunSFX.rifle()`** 이 발생하고, **첫 발에만 피해**가 들어간다(한 번의 공격 = 기존과 같은 피해량).
- 몸통 호흡(`breath`), 머리 미세 흔들림, 다리 스탠스 변화로 가만히 있어도 살아 있어 보인다.
- 총구 위치는 소총에 붙인 `userData.muzzle`(총열 끝 0.75 m)이다.

### 4-4. R 재장전
- 원래도 `keydown`에서 `e.code === "KeyR"`로 걸려 있었고 headless Chromium에서 **17발 → R → 20발**로 동작을 확인했다. 이번에 보강: `Ctrl/Meta/Alt` 조합은 무시, `INPUT/TEXTAREA/contentEditable`에서는 무시, `e.key.toLowerCase() === "r"`·한글 자판(`ㄱ`)도 인식, `e.repeat`(꾹 누름)은 한 번만, `preventDefault()`로 브라우저 단축키에 새지 않게.

### 4-5. 아군 걷기 (미끄러지던 문제)
- `makeAlly()`를 무릎 꿇린 정지 자세에서 **선 자세 + 관절 리그**로 다시 만들었다.
- `stepAlly()`가 **실제로 이동한 거리**로 보행 위상을 돌린다(`phase += 이동거리 · 2.6`): 허벅지 ±0.52 rad 스윙, 정강이 굽힘, 팔 카운터 스윙, 발딛을 때 몸통 바운스(`|sin|·0.05`), 좌우 롤. 멈추면 `aimK`가 올라가 **사격 자세**(다리 굽히고 몸 낮추고 소총 견착)로 전환한다.
- 예광탄 시작점은 총구(`userData.muzzle`), 발사 시 반동 0.18 rad.

### 4-6. 캐릭터 디테일
- 병사 약 46개 박스: 헬멧(테·크라운·상부 리지·앞챙)·고글(테+렌즈 2)·턱끈·NVG 마운트·계급/부대 표장, 플레이트 캐리어(앞/뒤 플레이트·커머번드·어깨 스트랩)·탄창 파우치 3·무전기·수통·수류탄·벨트·버클, 어깨 패드·팔꿈치 패드·장갑, 허벅지 주머니·무릎 패드·전투화(밑창·토캡), 소총 18부품(리시버·레일·핸드가드·총열·소염기·가스튜브·권총손잡이·탄창·버퍼튜브·개머리판·버트패드·광학·가늠쇠).
- 작은 디테일 박스는 `castShadow=false`(그림자 패스 비용 억제), 큰 부위만 그림자. 병사 1명 그림자 캐스터 13개(기존 14개).
- 히트박스는 `Box3` 자동 계산이라 모델이 두꺼워져도 그대로 동작하고, 머리 판정은 bbox 상단 26 %.
- 성능: draw call 549 → **907**(1280×720 1웨이브, 가림막 22개 상시 배치 + 디테일). 실기기 GPU 기준 1,000 내외는 문제 없는 수준이고, 가림막 구역 컬링으로 원거리 구역은 빠진다. SwiftShader(소프트웨어) FPS는 측정 의미 없음.

### 4-7. 태극기 (공식 작도)
- `flagKR()`를 **대한민국국기법 시행령 제6조** 작도로 다시 그렸다(384×256, 3:2). 태극 지름 = 세로/2, 좌상→우하 대각선 위에서 왼쪽 반원은 선 아래·오른쪽 반원은 선 위(빨강 위/파랑 아래), 괘는 대각선 위 태극에서 r/2 떨어져 **괘의 가로가 대각선과 직각**, 효 두께 2r/3·1/4, 효 사이·끊긴 간격 같은 값. 배치: 좌상 건(☰)·우하 곤(☷)·우상 감(☵)·좌하 리(☲). 색 `#cd2e3a`/`#0047a0`.
- 육안 검증: `downloads/myeolgong_v7_flag.png`(인게임 확대), 위키미디어 SVG와 나란히 비교해 4괘·태극 일치 확인.

### 4-8. v7 검증 (headless Chromium + SwiftShader, 실패 0)
| 시나리오 | 결과 |
|---|---|
| 1280×720 1웨이브 | 오류 0, `__railErrs` 0, `__frameErr` null |
| 390×844(세로) 탭 사격 | 오류 0, 탭 → `__lastShot = foe`, hp 1→0 |
| en.html 1280×720 | `fight` 진입, 오류 0 |
| 4웨이브 + 보스 완주 | `작전 성공`, 보스 격파 시 결과 카드 |
| 엄폐 판정 | 숨어 있는 5명 전원 `visTop - coverTop = -0.04~-0.11`(가려짐), 노출 시 +0.6~+1.9 |
| 가려진 적 사격 | `__lastShot = miss · blocked=true`(가림막에 불꽃), 피해 0 |
| 노출된 적 사격 | `__lastShot = foe`, hp 3→2 |
| R 재장전 | 17발 → R → 20발 |
| 가림막 팝인 | 시작 시 `covers` 자식 22개, 웨이브 진행 중 증가 0 |
| 지오메트리 누수 | 연사 30초간 1182~1195개 유지(누수 없음) |
| 태극기 | 4괘·태극 작도 공식 일치(육안) |

스크린샷: `downloads/myeolgong_v7_landscape.png`, `downloads/myeolgong_v7_portrait.png`, `downloads/myeolgong_v7_flag.png`. `thumb.png`·`preview/standalone-play.png`·`standalone-mobile.png`·`standalone-yard.png` 갱신.

## 5. 이전 라운드 (v6) — 세로 화면 팔·몸통·화각 + 총구 조준

사용자가 아이폰 세로 화면(390×844) 스크린샷에서 지적한 것들: 손목 커프가 허공에 뜸, 좌우 적이 잘림, 총구가 조준 방향을 안 따라감.

### 4-1. 1인칭 팔·몸통 전체 (`makePistol()`)
- 예전 뷰모델은 손 아래 위장 소매 블록 4개가 전부였다. 세로 화면은 손 아래로 0.3 m 넘게 보여서 커프가 화면 가운데에 떠 있었다.
- 이제 `손목 → 소매 커프 → 팔뚝 → 팔꿈치 → 위팔 → 어깨(견갑) → 멜빵/조끼 → 몸통`이 끊기지 않는 사슬로 이어지고, 마지막 마디는 화면 아래·옆 **밖으로** 빠져나간다.
- 소매는 상자 대신 **육각기둥**(`CylinderGeometry`, 6·8각). 위에서 내려다볼 때 널빤지가 아니라 천으로 감싼 팔처럼 보인다. 위장 텍스처는 마디 길이에 맞춰 반복을 계산해 늘어나지 않는다(`cloth()`).
- **두 그룹 분리**: `aim`(권총·양손·양 팔뚝·팔꿈치) 은 **오른팔 팔꿈치 축**으로 돌고, `body`(위팔·어깨·조끼·몸통) 는 몸통에 붙어 있다. 조준으로 팔이 크게 돌아도 오른 어깨는 팔꿈치가 축이라 벌어지지 않고, 왼쪽 위팔은 매 프레임 `어깨 → (움직인) 팔꿈치`로 다시 맞춘다(길이만 살짝 늘어남).
- 검증용 표식: 마지막 마디 메시에 `userData.armEnd = 1`.

### 4-2. 세로 화면 가로 화각 유지 (`viewFov()`)
- `camera.fov`는 **세로** 각도다. 세로 화면에서 58~60°를 그대로 쓰면 가로 화각이 **29.9°**까지 줄어 좌우 적이 화면 밖으로 밀린다.
- 세로(`aspect < 1`)에서는 `vfov = 2·atan(tan(76°/2) / aspect)` 로 가로 76°를 유지하려 하고 **52~82°로 클램프**. 390×844 → `vfov 82°` → 가로 **43.8°**(+47%).
- `aspect`가 1에 가까워지면 58°로 부드럽게 수렴(회전 시 튐 없음). 가로(`aspect >= 1`)는 기존 58° 그대로.
- 적 좌우 배치 한계(`halfTan()`)도 같은 함수를 쓰므로 화각을 바꾸면 적 배치 폭도 같이 바뀐다.

### 4-3. 뷰모델 위치·크기 (프레임 루프)
- 세로에서는 리그를 `0.13·(1-aspect)` 만큼 아래로 내리고, `1 + 0.8·(1-aspect)` 만큼 키운다(390×844: scale 0.154 → **0.22**, y −0.303). 가로는 기존 값 그대로.

### 4-4. 총구가 조준점을 따라감
- `fire()`가 쓰는 것과 **같은 조준 레이**로 목표점을 잡는다: 레이 위에 노출된 적이 있으면 그 가슴(2.5~34 m), 없으면 레이 26 m 지점.
- 발사해서 명중하면 그 **실제 명중 좌표**(`hit.at`)를 140 ms 동안 목표로 삼아 총구가 그 점으로 스냅한다.
- 총구는 팔꿈치 축보다 0.77 위에 떠 있으므로, 목표 방향을 **총구 위치에서 다시 계산하는 2회 반복**으로 풀어 총열 선이 목표를 실제로 지나가게 한다.
- 각도는 `yaw ±0.52 rad(±30°)`, `pitch −0.30~+0.42 rad` 로 클램프(어깨가 따라갈 수 있는 범위). 12/s 슬레프로 부드럽게 추종, 발사 순간만 즉시 스냅. 반동은 조준 회전 위에 x축으로 더한다.
- 실측: 조준점을 화면 왼쪽 끝(6%, 42%)으로 옮기면 `yaw 0.352 rad`, **총열 방향과 총구→목표 방향의 오차 0.55°**(26 m에서 0.25 m). 가운데 0.84°, 오른쪽 0.59°.

### 4-5. v6 검증 (headless Chromium + swiftshader)
| 시나리오 | 결과 |
|---|---|
| 1280×720 1판 완주 | `작전 성공` ★★★, 콘솔·페이지 오류 **0**, `__railErrs` 0, 텍스처 35종 |
| 390×844 1판 완주 | `작전 성공` ★★★, 오류 0, HUD 잘림 없음 |
| en.html 1280×720 1판 완주 | `MISSION CLEAR` ★★★, 오류 0 |
| 팔 끝단 화면 노출 | 390×844·360×800·320×1000·1280×720 모두 `R-arm-end`·`L-arm-end` `on:false` |
| 세로 화각 | 82°(가로 43.8°) / 가로 58°(가로 89.4°) |
| 총구 조준 오차 | 왼쪽 0.55° · 가운데 0.84° · 오른쪽 0.59° |
| 적 노출 | 세로 웨이브1 6명 전원 화면 안(`ndc x −0.72…0.71`) |

스크린샷: `downloads/myeolgong_v6_portrait.png`(390×844), `downloads/myeolgong_v6_landscape.png`(1280×720).
조준 확인용: `devtools/v6pl-left.png`·`v6pl-right.png`(세로), `v6ls-left.png`(가로).

## 6. 이전 라운드 (v5) — HD 텍스처 · 쓰러짐 다양화 · 육성

### 4-1. 고해상도 절차적 텍스처 (`rail.js`)
- 해상도: 바닥·석조·콘크리트·목재·조약돌 `512×512`(이전 128~256), 천(burlap/weave)·위장복·기름통·금속·가죽 `256`, 얼굴 `256`, 헬멧 `128`.
- 권총 그립 `32→256`: 다이아몬드 체커링·마모·사출 자국·나사 구멍. 그립 박스가 0.10×0.24 m로 세로 2.4배 늘어나므로 `repeat(1, 2.2)`.
- 브러시드 스틸 신규(`metalTex`), 폴리머 프레임 `polymerTex`, 부츠·벨트 `leatherTex`.
- 벽 타일: `tiledMat(mat, w, h)`로 한 타일 = 2.4 m 기준 반복(안 하면 돌줄이 세로 줄무늬로 늘어난다).
- 이방성: `MAXANISO = min(8, GPU)`를 `begin()`에서 잡고 `applyAniso()`가 캐시 텍스처까지 다시 스탬프.
- 첫 `begin()`에서 34종 생성 **108 ms**(이후 캐시).

### 4-2. 쓰러지는 방향 다양화 (`killPost()` + 프레임 루프 `---- dying ----`)
- 적마다 `back/fwd/left/right` 무작위 — 뒤·앞은 `rotation.x`, 좌·우는 `rotation.z`. 보스는 항상 뒤로.
- 킬마다 `spin`(±0.62 rad)·`lean`·`side`가 달라 같은 방향도 자세가 겹치지 않는다.
- 총구 반대 방향으로 0.28~0.70 m 밀리며, 42% 구간에서 빠르게 넘어지고 나머지에서 가라앉는다. 침하는 0.1 m 이하.

### 4-3. 피격·사망 육성 (`gun-sfx.js` `playHitGrunt(fatal)`)
- 샘플 없이 포먼트 합성(톱니 글로털 + 피치 엔벨로프 + 비브라토 + 3밴드 포먼트 + 숨소리).
- 비치명 `"윽!"` 0.22~0.28초, 피치 0.88~1.15배 / 치명 `"으악!"` 0.62~0.74초, 피치가 1.26→0.42배.
- 45/70 ms 쿨다운, 동시 4개 제한. `window.__grunts` / `__gruntsFatal`로 검증.

## 7. 그 이전 (v4 이하 요약)
- **v4**: 1인칭 권총 정조준, 카메라 정면 + 좌/중/우 적 배치, 적이 플레이어를 바라봄, 은폐→피킹→사격→엄폐 상태머신, 꺾이는 비선형 레일(`PATH_PTS` 스플라인), 아군 합류 사격, 성문 아치·골목 차양·발코니 등 배경 보강, 점수 팝업을 화면 좌표로.
- **v3**: 군사 리스킨(블록 병사·가림막·기름통), HUD·결과 화면.
- **v2**: 레일 슈터 골격(`baro-baro-jump` 엔진 위에 얹었다가 이후 완전 분리).
- **v1**: `baro-baro-jump` HTML을 fetch/DOMParser로 재파싱해 쓰던 시절 → **지금은 금지된 구조**. 독립 빌드로 되돌리지 말 것.

## 4-1. v46 — 그래픽 강화 3종: 전장 소품·그림자 / 타격·폭발 / 조명·색감 (2026-11-23)

사용자가 고른 3가지를 기존 기능 위에 얹은 라운드. 게임 규칙·스테이지·세이브는 건드리지 않았다.

### (1) 전장 소품 · 실시간 그림자
- **그림자 티어** (`engine.js`): `SHADOWS.high|mid|low` = 지도 2048/1024/1024 · PCFSoft/PCFSoft/PCF · 태양 그림자 상자 ±46·±30·±22 m · far 190/150/120. `pickShadow()`가 그래픽 설정(`MGPost.quality === "low"`)과 기기(`hardwareConcurrency`·터치·작은 화면·dpr)로 고르고, `MGPost.onChange`에 물려 그래픽 버튼을 누르면 즉시 따라간다. `?shadow=high|mid|low`로 강제 가능. 지도를 바꾸면 `key.shadow.map`을 버려 재생성한다. `window.__shadowInfo`로 확인.
- **잔해 차** `makeWreckCar()` — 불탄 세단(본닛·보닛/측면 그을음, 깨진 유리띠, 문짝 하나 열림, 바퀴 3개+허브, 바닥 그을음). 차체는 `userData.wall`이라 총알이 막히고 통행도 막는다. 1-1에 4대, 시가지 스테이지에 3대.
- **돌출 간판** `makeBladeSign()` — 벽에서 튀어나온 박스 간판(양면 간판 텍스처 + 브래킷). 1-1에 5개, 시가지에 4개. 간판에 옆면과 그림자가 생겼다.
- **바리케이드**: 발판마다 모래주머니 2개, 상단에 위험등 2개, 패널/다리에 `castShadow`.
- **가로등**: 렌즈·캡 추가, 팔/헤드 `castShadow`, 바닥에 따뜻한 빛 웅덩이(`lampPools`, war/dusk에서만 켜지고 미세하게 일렁인다). 신호등 기둥도 그림자를 던진다.
- **거리 잔해** `dressClutter()` — 보도 벽돌·콘크리트 조각·도로 위 탄피를 InstancedMesh 2개(그림자 포함)로. 시가지에서는 길이 꺾이는 스테이지에선 인스턴스가 같이 돌지 않으므로 직선 구간에만.
- 시가지(`dressCity`)에도 잔해 차·돌출 간판을 넣어 모든 도시가 "싸운 흔적"을 갖게 했다.

### (2) 타격 · 폭발 · 총알 궤적
- **플레이어 트레이서** `shotTracer()` — `shootRay()`가 레이의 첫 교차점을 구한 직후, 총구(aim 로컬 (0,0.062,-0.44))에서 그 지점까지 가는 가산 혼합 막대(코어 + 옅은 글로우). 명중·벽 정지·빗나감 모두 같은 선을 남긴다. 박스 지오메트리 1개와 재질 2개를 공유하고 `tracers` 상한 56에서 멈춘다. 산탄은 일부만 그린다.
- **연기 기둥** `smokeColumn()`/`stepColumns()` — 폭발 지점에서 2.6초 동안 퍼프 10개가 위로 피어오른다(기존 `smokes` 풀 재사용, 새 드로우콜 없음). 드럼·수류탄·전차/헬기 격추(`boomAt`) 모두 연결.
- **화염구** 색 단계를 더 이르게 따뜻하게(흰색→노랑→주황→적→그을음), 성장 0.75+√k·3.6, 충격파 링은 색을 낮추고 (1-k)²로 빨리 사라져 "회색 접시"로 보이지 않게.
- **화면 흔들림**: 3축 오프셋 + 미세 롤(`cam.rotateZ`), 폭발은 카메라 반대 방향 `kickV`(±0.32 m, 감쇠). 모두 상한이 있어 조준이 튀지 않는다.
- **풀 상한** `FX_CAP` = sparks 240 · smokes 90 · tracers 56 · shells 12 · chunks 170 · columns 6. 모든 스폰 지점이 `fxRoom()`으로 먼저 확인한다.
- **총구 광원**: 뷰모델 `flashLight`를 거리 14·감쇠 1.8·최대 4.6으로 키워 발사 순간 앞쪽 벽/바닥이 실제로 번쩍인다.

### (3) 조명 · 색감 톤
- `post.js` 컴포지트에 **`sat`·`con`·`tint` uniform**과 `MGPost.setTone()` 추가. 대비는 0.45 피벗 + 약한 S커브라 밤길의 그림자 끝이 검게 뭉개지지 않는다. AO 기본 0.75→0.62.
- `rail.js`의 `TONES` 표가 무드별 값을 정한다: day(중립) / war(따뜻·진하게) / dusk(자홍 그림자) / morning(아침) / overcast(평평) / snow(차갑게). `applyMood()`이 호출한다.
- **war 무드 보정**: hemi 0.36→0.9(지면색 0x5a4636), amb 0.14→0.3, rim 0.7→1.05, exposure 0.98→1.18, 안개 0x96654a·44~270. 1-1 밤거리가 실루엣만 보이던 것에서 도로·모래주머니·적이 읽히는 수준으로.
- **보스 진입** `setCombatTone(true)`: 글로우/비네트를 조금 올리고 안개를 10% 당긴다. 결과 화면·재시작에서 원복.

### 검증 (v46)
- 헤드리스 Chromium(swiftshader, 2코어): 1280×720·390×844에서 1-1과 2-2를 시작→교전→사격→폭발까지 진행. **콘솔 오류 0 · pageerror 0 · 404 0**, `__frameErr/__postErr/__tracerErr/__clutterErr/__wreckErr/__bladeErr` 모두 null, `__railErrs` 0, GLB 2종 `ok`.
- 사격 3발 → `tracers` 2~3개(코어+글로우), 폭발 후 `sparks` 13~18 · `smokes` 5~6로 상한 안에서 유지.
- 그림자 티어: 이 컨테이너(2코어)에서는 자동으로 `low`(1024·PCF·±22 m), `?shadow=high` 강제 시 2048·PCFSoft·±46 m로 전환됨을 확인. 1280×720 high 후처리에서 프레임이 이전 2.8 fps → 8.2 fps로 올랐다(그림자 상자가 줄어든 효과, 소프트웨어 렌더 기준).
- 비교 이미지: `downloads/shoot_gfx_v46.png` (v45 `a330621` 워크트리 vs v46, 같은 카메라·같은 프레임 시점).
- 검증용 훅: `RAIL.fxStep(sec)`(이펙트 풀만 시간 진행 — 스크린샷용), `window.__shadowInfo`, `window.__setShadow(level)`, `window.__tone`.

## 4-2. v45 — 도시 차선 연속화
- dressCity 차선: 4m 조각을 곡선 위에 회전 없이 늘어놓아 계단처럼 끊기던 문제 → `stripe()`가 cityX 곡선을 따라가는 리본 지오메트리로 생성(중앙 황색 2줄은 구간당 1개, 흰 점선 3.2m도 곡선 추종).
- 교차로(TURNS) 앞뒤 구간 끝에 정지선 추가. 각 리본은 userData.leg로 bendCity 다리에 배정.
- rail.js?v=45.

## 4-3. v44 — 긴 총에서 손이 사라지던 것, 군복 2종 추가 (2026-11-23)
- `setWeapon`: 손·소매(`weaponRig.base`)를 권총일 때만 보이던 것 → 항상 보이게. 산탄총·기관단총도 손이 손잡이를 쥠.
- 보급소 군복에 `u-cap` 전투모 근무복(250P, 아군 아이콘 복장)·`u-1950` 6·25 국군(350P, 카키 군복·그물 철모) 추가. 스킨 `?v=44`, rail/profile v44.

## 4-4. v43 — 아이콘 군복 + 세로 화면 버튼 탭이 사격으로 새던 것 (2026-11-23)
- 버튼 탭 버그: 탭이 버튼 안 svg/path에 떨어져 id 검사(`e.target.id`)를 통과하고, 아이폰은 터치 뒤에 늦은 `mousedown`을 또 보내 그 자리에 사격됨. `onUi()`(closest로 버튼·메뉴·모달 판별), 터치 후 0.9초 안의 mousedown 무시, 버튼에 touchstart/mousedown 차단, 버튼 내부 요소 `pointer-events:none`.
- 아이콘 군복: 아군(`rok`)은 철모·방탄조끼 대신 전투모 + 디지털 위장 셔츠(단추·주머니, 검은 혁대·은색 버클, `modern(...,novest=True)`). 북한군 소총수(`nk`)는 붉은 띠·빨간 별 정모, 더 짙은 올리브 군복(금단추·금 버클). 정예(`nkt`)는 철모에 빨간 별. 플레이어 군복 `u-army`는 조끼형 그대로 별도 생성. 스킨 `?v=43`, rail.js v43.

## 4-5. v42 — 아이콘풍 얼굴 (2026-11-23)
- 모든 스킨 얼굴을 앱 아이콘 그림체로 다시 그림(`/tmp/paint2.py`의 `face`): 굵은 검은 머리 블록 + 앞머리·구레나룻, 안쪽이 내려간 굵은 눈썹(군인), 흰자+검은 눈동자 2줄 눈, 짧은 입, 볼·턱 그늘. 민간인은 걱정스러운 눈썹(`worried`). 사망 표정은 >_< 그대로. 스킨 URL `?v=42`. rail.js v42.

## 4-6. v41 — 세로 화면: 안 보이는 적에게 맞는 문제 (2026-11-23)
- 세로 화면 광각: `FOV_MAX` 82→94, `FOV_KEEP_H` 76→80(가로는 58 그대로).
- 공정한 사격 `seenK(p)`: 적이 화면 안(NDC |x|≤0.97)에 있을 때만 조준 게이지가 줄고(`p.aim -= dt * seenK(p)`, 6곳), 화면 밖에서 쏜 탄은 피해 0(`enemyFire`).
- 화면 밖 적 표시 `stepThreatArrows`: 화면 가장자리에 빨간 화살표(`.railEdge`, 기존 게이지 `.railThreat`와 다른 클래스), 사격 중이면 깜빡임. 결과·메뉴에서 숨김.
- 전투 프레이밍: 일어선 적이 화면 끝(|x|>0.8) 밖으로 나가면 시선을 그쪽으로 최대 9m 기울였다 돌아옴(`frameOff`).
- 테스트: 360×800 세로 1-2·3-1, 844×390 가로 1-2에서 '보이지 않는 일어선 적' 0, full.py 1-4 클리어. rail.js v41.

## 4-7. v40 — 폴더 이동: `shoot-right-now/` (2026-11-23)
- 게임 폴더를 `baro-baro-myeolgong/` → `shoot-right-now/`로 옮김(git mv, 이력 유지). 갤러리 카드 링크도 새 폴더.
- 옛 주소 `baro-baro-myeolgong/index.html`·`en.html`은 새 주소로 바로 이동시키는 안내 페이지(쿼리·해시 유지)만 남김. 같은 도메인이라 localStorage 저장(`myeolgong_*`)은 그대로 이어짐.

## 4-8. v39 — 게임 이름 변경: 지금 바로 쏴! (Shoot Right Now) (2026-11-23)
- '지금 바로 멸공' → '지금 바로 쏴!' / 영문 'Destroy Now' → 'Shoot Right Now'('지금 바로 점프 · Jump Right Now'와 같은 결). 메뉴 타이틀·키커, 페이지 제목·설명, 공유 카드·공유 문구, 갤러리 첫 화면 카드, 파일 머리 주석.
- 폴더 이름(`shoot-right-now/`)과 저장 키(`myeolgong_*`)는 링크·세이브 유지를 위해 그대로 둠.

## 4-9. v38 — 연기·숙이기·꺾인 시가지 빈 땅·공유 카드 병사 (2026-11-23)
- 불 연기(`addFire`/`stepFires`): 큰 회색 상자 6개 → 작은 블록 퍼프 8개, 퍼프마다 재질을 따로 둬 올라갈수록 옅어짐(위에서 사라짐), 아래는 짙은 색.
- 엄폐 숙이기(Kenney): 몸을 누르는 대신 다리를 뒤로 접어 무릎 꿇고 엉덩이를 내림(`u.kS`로 다리 길이), 못 가린 만큼만 약하게 눌림(최소 0.55). 숨어 있을 땐 팔을 몸에 붙여(idle) 벽 앞으로 손이 안 튀어나오게.
- 꺾인 시가지 빈 땅: `bendCity(..., fill)`가 13m 격자로 도로에서 17~44m 떨어진 빈 땅(기존 건물·소품과 안 겹치고 네 모서리 모두 도로 밖, 마지막 광장·바다 제외)에 건물을 최대 40개 채움. 경주(hanok)는 기와집.
- 공유 이미지: 내 병사(군복, 클리어 시 환호 포즈)를 사진 위 오른쪽에 큼직하게. 결과 카드 병사는 카드 안 오른쪽 위로.
- rail.js v38.

## 5-0. v37 — 엄폐 중 소총이 방호벽 밖으로 튀어나오던 것 (2026-11-23)
- 엄폐 포즈에서 소총 피치를 `-0.04 + (1-ak)*1.2`(숨으면 총구가 아래로 몸에 붙음)로, 완전히 숨었을 때(`ak<=0.18 && ex<=0.3`)는 소총을 숨김. rail.js v37.

## 5-1. v36 — 1인칭 팔도 블록 캐릭터처럼 (2026-11-23)
- `makePistol`의 소매 `seg`를 6각기둥 → 사각 박스로. 소매 재질(`window.__armMats`)은 `applyArmUni()`가 플레이어 군복 스킨(`MGProfile.uni()`)의 오른팔 앞면 소매 부분을 잘라 만든 타일(nearest)로 교체, 손 재질(`window.__armSkin`) 색은 그 스킨의 손 부분 평균색(맨손/장갑). boot와 매 begin에서 호출. rail.js v36.

## 5-2. v35 — 첫 판 튜토리얼 (2026-11-23)
- `TUT`/`TUT_STEPS`: 처음 하는 실전(연습 제외)에서 코치 카드 6장 — ①탭해서 쏘기(2발) ②적 게이지·헤드샷(첫 처치 또는 9초) ③재장전 버튼 화살표(장전 또는 10초, 탄 절반 이하일 때, 18초 지나면 강제) ④수류탄 버튼 화살표(던지기 또는 8초, 20초 강제) ⑤손 든 민간인 쏘지 마(인질·피난민 보이면, 25초 강제) ⑥훈련 끝. `tutEv("fire"|"reload"|"nade")` 훅. ③까지는 받는 피해 35%로 완화. 끝나면 `localStorage.myeolgong_tut = "1"`.
- 메뉴 맨 아래 "훈련(튜토리얼) 다시 보기"가 키를 지움. rail/profile v35.

## 5-3. v34 — 피난민·인질은 손 들고 "쏘지 마" (2026-11-23)
- `kHandsUp(u, t, shake)`: 양팔을 머리 위로 벌려 들고 떨림. 피난민(AMB)은 `walk` 다리 + 손 들기, 속도 0.9~1.3으로 느리게. 인질은 손 들고 무릎 살짝 굽혀 떨기. Kenney 캐릭터에만 적용. rail.js v34.

## 5-4. v33 — 비명은 합성 음성으로 (2026-11-23)
- 녹음 비명(`sfx/scream_1~3.mp3`, manifest `scream`) 다시 삭제. `gun-sfx.js` `playHitGrunt`를 v26 시절의 합성 음성(톱니파 성대 + 3포먼트, 피격 "윽!", 사망 "으악!")으로 복구. 저역 '퍽' 타격음 버전은 대체됨.

## 5-5. v32 — 캐릭터 동작을 Kenney 애니메이션으로 (2026-11-23)
- `kPrep`이 리그의 27개 클립 회전 트랙을 보간기로 만들어 `KCH.A`에 둠(루트 트랙 제외). `kApply(u, clip, t01, parts, w)`가 기존 컨트롤러가 관절을 세운 뒤 그 위에 포즈를 덮어씀(부위: `K_LEGS/K_ARMS/K_UPPER/K_TOP/K_BODY`, 가중치는 slerp). `u.kN`이 Kenney 노드 이름 → 관절.
- 적: 엄폐·대기 `holding-both` + 숨쉬는 `idle`(가슴·머리) → 사격 `holding-both-shoot`(ak로 블렌드), 반동 킥. 돌격병 달리기 `sprint`(보폭 위상 동기화), 걷기 `walk`, 오토바이 `drive`, 사망 `die`(몸 전체 쓰러짐은 기존 코드, 팔다리는 클립).
- 아군: `walk` 다리(gait 가중) + 들기/사격 블렌드. 피난민: `walk`/`sprint` 전신.
- 소총은 `kRifle(p, pitch, roll)`로 방아쇠 손을 따라가며 시선 방향을 향함(예전 몸 좌표 고정 대신). 탑승 중엔 등에 멤.
- 디버그용 `window.__KCH`, `window.__kPose`. full.py 7·5·3·12 클리어. rail.js v32.

## 5-6. v31 — 사망 비명 복구, 보스 콧수염 제거 (2026-11-23)
- `sfx/scream_1~3.mp3` 복구, manifest `scream` 키 재등록. `gun-sfx.js` grunt에서 사망 때만 재생(속도 0.84~0.94로 음 낮춤, 게인 0.42, 0.45초에 한 번). 피격 신음(`hurt`)은 계속 제외, 기존 저역 '퍽' 타격음은 그대로 같이 남.
- 보스 스킨 `nko`·`cmd`에서 콧수염 제거. 스킨 URL에 `?v=31` 붙여 캐시 갱신.

## 5-7. v30 — 보스도 블록 캐릭터로 (2026-11-23)
- 적 지휘관(`role: "boss"`)도 `kenneyPerson`으로: 스킨 `nko`(장교 군복·견장·붉은 깃 표지·장화), 붉은 띠 정모(`userData.kCap`), 권총집, AK. 키 `K_H.boss = 2.85`.
- 총사령관: `dressCommander`가 Kenney 모델이면 스킨을 `cmd`(흰 예복·훈장·붉은 띠, 콧수염 얼굴)로 바꾸고 정모를 숨긴 뒤 흰 대형 정모·금 견장·금장 소총을 붙임. 실존 인물을 닮지 않게 일반적인 얼굴.
- 둘 다 `-dead` 표정 있음. full.py 5·7·1 클리어 확인. rail.js 캐시버스터 v30.

## 5-8. v27 — Kenney 블록 캐릭터 + 현대 한국군·북한군 스킨, 20XX 설정, 내 병사·군복 (2026-11-23)
- **인물 교체**: `kenneyPerson(role, opt)`이 Kenney Blocky Characters(CC0) 리그 `models/characters/character.glb`에 게임 전용 스킨을 입혀 만든다. `makeSoldier`·`makeAlly`의 맨 앞에서 먼저 시도하고, 리그가 아직 없거나 `?oldchars`면 기존 블록 병사. 보스(`boss`)는 기존 모델 유지.
- 리그 관절을 옛 이름으로 넘김: `armL=arm-right`, `armR=arm-left`, `legL=leg-right`, `legR=leg-left`(옛 L은 −x쪽), `headG=head`, `shinL/R`은 빈 그룹. 그래서 걷기·조준·탑승·쓰러짐 코드가 그대로 동작. 키는 `K_H`로 옛 모델과 같게 맞춤(적 2.3, 정예 2.74, 아군 1.88).
- **스킨**(`models/characters/skins/`, 512px, nearest): 적 `nk`(북한군 황갈색·깃 표지·가죽 혁대), 정예 `nkt`, 아군 `rok`(디지털 위장·방탄조끼), 민간인 `civ1~4`(현대 복장), 각각 `-dead`(>_< 얼굴). `deathFace`가 `kSkin`이면 재질 전체를 dead 재질로 교체. 철모·조끼·AK(`makeAK`)/현대 소총은 블록으로 붙임(실제 휘장·별 없음).
- **20XX 설정**: 메뉴 키커, 1-1·2-1 카드, 인트로 대사의 1950 → 20XX.
- **내 병사**: `window.MGAvatar.snap(uni, pose)` 오프스크린 렌더 → 메뉴 `.mMe` 카드, 보급소 '군복' 탭 썸네일, 결과 카드(클리어 시 cheer 포즈). 군복 `UNIS`(육군·예비군·사막·설상·해병대·특전사·의장대★20), 프로필 `D.uni / D.unis`, `MGProfile.uni()`. 외형만, 성능 차이 없음.
- GLTFLoader는 `vendor/GLTFLoader.js`(다른 작업에서 추가된 것)를 함께 씀. 캐시버스터 v29. 출처는 `models/CREDITS.md`.
- 테스트: full.py 6·5·12·2 클리어(에러 0), 사망 시 dead 텍스처 교체 확인, 메뉴·보급소 스크린샷.

## 5-9. v26 — 일시정지·이어하기 무적·보급소/출석/행운상자/일일임무·차량 회피·꺾이는 시가지·오토바이음·녹음 효과음 슬롯 (2026-11-23)
- **일시정지**: `#railPause` 버튼 / Esc·P / 탭 전환 시 자동. `openPause()` 오버레이(계속하기·처음부터·메뉴로·소리·그래픽). `pauseOpen` 동안 사격·피격 무시.
- **이어하기**: 탄창 100%(`clipMax`), 재장전 취소, `invulT = 4`초 무적 + `#railShield` 파란 테두리 깜빡임.
- **텍스처**: `propTex()`(propVox 128px 블록) + `worldUV(geo, 1.6)`로 미터 단위 UV. `cmat`이 금속·광택 재질 외 모든 소품에 자동 적용. 트럭·지프·보트도 cmat.
- **경제(profile.js)**: `pts` 포인트(작전 점수/40 + 클리어 50 + 별×20, 난이도 배율), `SHOP` 소모품(다음 실전 작전에 종류별 1개 자동 투입: `takeLoadout()` → rail `LOAD`), `SKINS` 권총 외장(포인트 / 별 15·30 해금, `applySkin`), `BOX` 행운 상자(일반 60%·희귀 30%·전설 10%, 확률표 공개), `ATT` 7일 출석(7일째 상자 2개), 3일 이상 미접속 복귀 상자 1개(`welcomeBack`), 별 3개 클리어 상자(하루 3개). 일일 임무 `MIS`(KST 날짜 시드로 3개, 전부 받으면 상자). 계급 카드 누르면 `openPerks()` 성능표.
- **계급 성능**: 기존 단계 보너스(체력·수류탄·목숨·재장전 15%) + 계급당 재장전 1.2%(최대 24%).
- **차량이 방어물 관통 금지**: `vehBlockers()`(엄폐물·상륙 방어물·고정 장애물 박스), `segClear`, 오토바이 출발점 `clearRunFrom`(startWave에서 재배치), 트럭 경로 `clearPath`(우회점 삽입), 추격 오토바이·보트 `c.dodge` 차선 회피, 전차 보스는 점프 대신 주행하며 막힌 자리로는 안 감.
- **꺾이는 시가지**: `STAGE.city.turns=[[z, 각도],…]`(7~12 스테이지, z −26·22에서 90° 지그재그). 데이터는 `bendCityStage`(경로·웨이브 hold/look/yaw·바이크 출발점·보스 yaw), 배경은 `bendCity`(z별 다리 그룹으로 옮겨 회전, 다른 다리 도로에 걸친 소품 제거, 블록 겹침은 앞 다리 우선). 보스 방향은 `bossYaw`. 피난민도 레일 방향 따라 걷게.
- **오토바이 소리**: `bikeVoice()` — 펄스파 배기음 + 소프트클립 + 배기 공명 + 팝마다 열리는 노이즈.
- **녹음 효과음 슬롯**: `sfx/manifest.json`에 키→파일을 적으면 그 소리를 재생(`loop_rotor/bike/diesel/jeep`, `bike_pass`, `explosion`), 없으면 합성음. 사람 목소리(`scream`/`hurt`)는 11-23 피드백으로 파일·키를 삭제하고 피격음은 합성한 짧은 저역 타격음만 쓴다. 사용법·라이선스 표는 `sfx/README.md`.
- 테스트: full.py 1·5·7·8·9·10·11·12 클리어, clip4 7~11 레일 관통 0(12의 −108 지점은 기존부터 있던 상륙정 자체 충돌), UI 스크린샷.

## 6-0. v24~v25 — 그래픽 강화 7종 (2026-11-23)

1. **SSAO** (post.js, high 전용): 절반 해상도 깊이 프리패스(`overrideMaterial` = colorWrite 없는 Basic, `DepthTexture`) → 법선 없는 AO(반대쪽 샘플 쌍의 역깊이 중점과 비교 — 평면은 1/z가 화면에서 선형이라 오검출 없음, 깊이 경계 넘는 쌍은 제외) → 2회 블러 → 합성에서 곱. `MGPost.fx.ao`(0.75), `MGPost.fx.dbg=1`이면 AO 버퍼만 표시(`tests/viewd.py`).
2. **빛**: 태양 화면 좌표로 브라이트 패스를 따라가는 갓레이(`mRays`, 태양이 화면 근처일 때만, `window.__mgSunDir`는 engine.js가 키 라이트에서 계산). **높이 안개**: `ShaderChunk.fog_*` 패치(월드 y 4~70 m에서 최대 55% 감쇠, 인스턴싱 대응). 폭발 조명(풀 1개 `boomLight`), 화재 스테이지는 가장 가까운 불 2곳에 깜빡이는 점광원. 피격 시 색수차+붉은 비네트(`MGPost.hurt`).
3. **재질**: 텍스처마다 거칠기 맵 자동 생성(`roughFor`) — 외벽의 푸른 텍셀=유리(0.1~0.2, 환경 반사 0.9), 아스팔트·포장은 드문드문 젖은 패치.
4. **물**: 타일링 물결 노멀맵(`waveNormal`)을 두 방향으로 흘림(`waterMat`, `stepWater`) — 바다·압록강·분수. 해안선 포말 띠(`foamStrip`, 인천 해변·부산 방파제) 숨쉬듯 명멸.
5. **폭발 VFX**: 지면 충격파 고리, 블록 화구(백열→노랑→주황→빨강→그을음, 14조각), 바닥 그을음 데칼(최대 24개 유지) — `boomAt`과 드럼통/수류탄(`boomBarrel`) 공통. 테스트 훅 `RAIL.boom(x,y,z)`.
6. **살아있는 배경**(`stepAmbient`): 22~36 s마다 전투기 3기 편대 횡단(디젤 루프 고음으로 제트음), 원경 낙하산(DMZ 제외), 남침 챕터(`STAGE.refugees`) 인도 위 남쪽으로 걷는 피난민.
7. **카메라 연출**: 보스 등장 컷인(레터박스+WARNING+보스명, 1.4 s 슬로모션), 클리어 시 1.5 s 슬로모션+"작전 성공" 후 결과 카드(`finishing/finishNow`, 그동안 피해·endWave 차단, `window.__railFastEnd=1`로 생략), 결과 카드 **포토 모드**(카드 숨김, 드래그로 시점 회전, 1920px 저장).

## 6-1. v23 — 앉아 타는 오토바이, 말풍선 제거, 도시별 차별화 (2026-11-23)

- 오토바이 탑승: `rideY(p)` = 안장(지면+0.98)에 엉덩이 관절이 오도록 하는 발 기준 높이(체격 배율 반영), 바이크는 지면에 붙이고 안장이 엉덩이 아래 오게 앞으로 0.3 m. 허벅지 수평·무릎 굽힘·상체 전경·핸들 쥔 팔(`applyRidePose`). 정차 대기·주행·추격 모두 같은 높이.
- 사망 말풍선 제거(표정 변화만 유지). `window.__railYell=1`이면 다시 켜짐.
- 도시별 고유 요소(`STAGE.city.landmarks` 신규 종류): 대전 `monorail`(고가 자기부상 선로+차량)·`fountain`(온천 김 나는 분수), 대구 `market`(줄무늬 천막 노점 — 석양), 광주 `fountain`(광장 분수 — 흐린 날 `MOODS.overcast`), 경주 `tumuli`(대릉원 고분)·`lanterns`(석등), 부산 `market`(자갈치)·`cranes`(항만 크레인)·`boats`(어선), 인천 `cranes`·`fountain`. 대전은 `MOODS.morning`. 움직이는 요소는 `dress.anims`(분수 물줄기·김, 어선 흔들림).

## 6-2. v22 — 1950 시나리오: 남침 → 인천 상륙 → 서울 수복 → 북진, 도시 스테이지 7개 (2026-11-23)

- **캠페인 순서(전쟁 순)**: CH1 남침 — 1-1 서울 함락(id 6) · 1-2 대전(7) · 1-3 대구(8) · 1-4 광주(9) · 1-5 경주(10) · 1-6 부산(11) / CH2 반격 — 2-1 인천 상륙작전(12) · 2-2 서울 수복(1) / CH3 북진 — 3-1 DMZ(2) · 3-2 평화의 집(3) · 3-3 평양(4) · 3-4 백두산(5). 기존 id는 그대로(테스트·세이브 호환), 라벨만 바꿈. 결과 화면 "다음 작전"은 `ORD` 배열을 따른다. 메뉴(profile.js `STAGES`)는 챕터 헤더로 묶고, 작전 개시는 순서상 첫 미클리어 스테이지.
- **서울 함락(6)**: Stage 1 맵·웨이브 그대로, `dress:"seoulFall"` → `dressStage1` 후 `warify()`: 새 `MOODS.war`(붉은 연기 하늘, 낮은 주황 태양, 불씨) + 건물 위·차선의 불길과 연기 기둥(`addFire`, `stepFires`). 무전 대사 교체, 보스는 적 전차.
- **도시 생성기** `dressCity()` + `STAGE.city` 데이터: 124 m 대로(중앙선·차선·횡단보도, 경주는 돌포장), 양옆 블록(도시별 `tints` 색조, `tall`, 한옥 마을 `hanok`), z 50에서 끝나고 보스전은 랜드마크 광장을 바라본다. 가로등·가로수(벚꽃 `cherry`)·드럼통·버스/경찰차/트럭, 도시 표석(`lmCitySign`), 세로 현수막(`lmBanner`), 원경 언덕. 바다 도시는 `seaSide`(오른쪽 바다+난간, 부산) / `sea`(남쪽 바다+모래사장, 인천).
- **랜드마크 빌더**: `lmTower`(한빛탑형/남산·83타워형), `lmPavilion`(누각, 성벽 위 가능), `lmPagoda`(석탑), `lmObservatory`(첨성대형), `lmDome`(지오데식 돔), `lmStadium`, `lmSuspBridge`(현수교, 회전 그룹), `lmLighthouse`, `lmGlassTowers`, `lmTaperTower`(송도형 사선 타워), `lmSculptureS`, `lmTwinPillar`(쌍기둥 기념탑 — 특정 기념물 문구 없음), `lmShip`(함번 있는 군함), `lmHedgehog`(해안 장애물), 고가도로, 해변.
- **웨이브 생성기** `genWaves(seed, zoneNames, radios, {bikes, hostage, heli, paras})`: 7구역(z −50~44), 인원 3~5, 엄폐물 종류 순환, 2·5구역 오토바이, 3·6구역 헬기, 7구역 공수, 4구역 민간인. 모든 인원은 차선 안(lat ±6.6).
- **보스**: 서울 함락 전차, 대전 지휘관, 대구 장갑차, 광주 공격헬기, 경주 지휘관, 부산 주력 전차, 인천 공격헬기.
- **인천 상륙정 추격**(`STAGE.chase:"boat"`): 바다 z −152 → 해안 −69 구간을 상륙정(`makeBoatRig`: 측벽·리브·앞 램프·기관총)으로 전진. 적 경비정(`makeEnemyBoat`) 위 병사가 정면에서 다가오며 한 발씩 쏜다, 사살하면 배가 가라앉는다. 주변에 포탄 물기둥(`splashAt`). 해안선 넘으면 `endChase` → 상륙 무전, 이후 송도 시가전. 배는 해안선 너머에 생성되지 않는다.

## 6-2b. v21 — 엔진음·BGM·사망 표정·릴리프·디테일·배치 수정 (2026-11-23)

- **엔진음**: `GunSFX.loop(id, kind, gain, pitch)` — 헬기 로터(잘게 끊긴 노이즈+저음), 전차·장갑차 디젤, 오토바이 2행정, 지프/상륙정. 매 프레임 거리 기반 볼륨(`stepEngines`), 0.4 s 갱신 없으면 자동 페이드, `stopLoops()`는 일시정지·결과·이어하기 때.
- **스테이지별 BGM**: `SONGS`(seoul/fall/retreat/heritage/perimeter/landing/dmz/summit/pyongyang/paektu — 템포·코드 진행·리드 음색·킥 패턴·패드/징), `GunSFX.song(key)` ← `STAGE.music`.
- **사망 표정**: 쓰러질 때 얼굴 텍스처가 `>_<` 눈·벌린 입·땀방울(`deadFaceFor`)로 바뀌고 머리 위에 "으악!/끄악!…" 말풍선(`.railYell`).
- **블록 릴리프(노멀맵)**: 복셀 텍스처의 블록 밝기로 텍셀마다 경사진 타일 노멀맵 생성(`reliefFor`, `applyRelief` — 도로 0.22, 바닥 0.45, 벽·바위 0.8, 잎 0.6). `window.__noRelief=1`로 끌 수 있음.
- **디테일**: 트럭 재제작(보닛·그릴·문·미러·펜더·나무 짐칸·캔버스 덮개·복륜), 저지 방벽을 실제 단면 압출로. 오토바이·지프 색은 sRGB→선형 변환(그동안 하얗게 뜬 원인).
- **수정**: 압록강 다리 W4 인원을 다리 상판·건너편 강둑으로(트럭이 강 위에 뜨던 것), 다리 위에선 아군 숨김. 서로 다른 구역의 엄폐물이 겹치면 뒤의 것을 제거(숨기면 총알을 막으므로 제거), 3.2 m 이하 소품도 엄폐물과 겹치면 숨김(공사중 벽).

## 6-3. v20 — 메뉴·계급·난이도·이어하기·공유, 보스 다변화, 지프 추격전 (2026-11-23)

- **새 파일 `profile.js`** (engine.js보다 먼저 로드): 세이브(`localStorage.myeolgong_profile`: xp, 스테이지별 최고 점수·별·난이도, diff, mode)와 타이틀 메뉴 전체를 만든다. 계급 배지(SVG 계급장 + XP 바 + 다음 보상), 작전 개시(다음 미클리어 스테이지), 모드(작전/연습), 난이도(훈련/보통/정예), 스테이지 카드 5장(id는 그대로 `mgStart`, `mgStart2~5` — 테스트 호환). 가로 짧은 화면은 2단. engine.js는 스테이지 버튼 바인딩을 버리고 `MGMenuBind`(소리·그래픽 아이콘 재바인딩), `MG.snap()`(결과 카드용 화면 캡처), 타이틀 복귀 시 `MGMenu.refresh()`.
- **계급(레벨업)**: 훈련병→이병…병장→하사…원사→준위→소위…대령→준장…대장(20단계). XP = 점수/20 + 클리어 보너스 + 별×100, 난이도 배율(0.7/1/1.5), 이어하기 횟수만큼 감소, 연습 모드 0. 계급 보상(`PERKS`): 일병 수류탄+1, 병장 HP110, 중사 재장전 15%↑, 원사 목숨+1, 소위 HP125, 소령 수류탄+2, 준장 목숨+2. rail.js `readProfile()`이 미션 시작 때 읽는다(`HPMAX`, `LIVES0`, `PERK`, `DIFF`).
- **난이도** `DIFFS`: 피해 배율(0.6/1/1.4), 적 조준 시간 배율(1.3/1/0.78 — `roleAim`·헬기·공수에 곱함), 목숨(4/3/2), 보스 HP 배율(0.8/1/1.3). `window.__railDiff`로 테스트에서 강제 가능.
- **연습 모드**: 목숨이 다 떨어져도 즉시 복귀, XP·기록 없음, HUD 우하단 "PRACTICE".
- **이어하기(CONTINUE)**: 목숨 0 → 게임 정지 + 10초 카운트다운 오버레이(`#railCont`), 이어하면 목숨·체력 회복, 점수 유지, `continues++`(별 3개 조건 = 이어하기 0 & 목숨 손실 0). HUD 우하단이 난이도/CONTINUE n/PRACTICE를 표시(옛 "CREDIT 0" 대체).
- **결과 카드**: 점수·명중률·보급·파괴·콤보 타일, 계급 + 획득 XP 바, 진급 배너(새 보상 표시), 최고 기록 갱신. **자랑하기**(navigator.share — 파일 공유 가능하면 1080×1350 이미지 카드 첨부, 아니면 문구 복사 + PNG 저장), **이미지 저장**(모바일은 공유 시트, PC는 다운로드). 카드 = 마지막 전투 화면 + 결과·계급·날짜·URL (`makeShareCard`, 테스트 훅 `__shareCard`).
- **HUD**: 무전 박스가 좌측 HUD와 우측 버튼 사이에만 놓인다(폭 620 이하, 좁은 세로 화면은 상단). G/R 버튼을 둥근 아이콘 버튼으로(수류탄 SVG + 남은 개수 배지, 0이면 회색 / 탄창+순환 화살표, 재장전 중 회전, 잔탄 5발 이하 빨간 링).
- **헬기**: 숨은 자리에서 위로 빠져나와(2.6 s) 정면(dep 12.5)을 좌우로 7 m씩 훑으며 기울어 비행(`front/lat/fwd/sweep/flyY`). 고도 5.6~6.4 m — 화면 안에 들어온다.
- **동상 붕괴**(Stage 4): 기념상(`MONU`) 48 m 안에서 헬기를 격추하면 동상으로 미끄러져 떨어져 충돌 → 모든 블록이 흩어지고 튕기며 바닥·받침대 위에 쌓인다(`shatterMonument`, `stepDebris`, +3000점).
- **보스 다변화**: 1 적 지휘관(사람), 2 장갑차, **3 공격헬기**(`bossKind:"heli"`, HP 46, 1.45배 기체, 8~10 s마다 로켓 포드 충전 1.8 s → 그 사이 5발 맞히면 저지, 아니면 24 피해, 2/3·1/3에서 공수 증원, 격추→추락→착지 시 클리어), 4 주력 전차, **5 총사령관**(`bossKind:"commander"`, HP 40, `dressCommander`: 흰 예복·대형 정모·금견장·훈장·붉은 띠·금도금 소총 — 실존 인물 아님, 경호원 2명 동반, 2/3·1/3에서 친위대 낙하 + 조준 빨라짐).
- **지프 추격전**(Stage 5 도입, `STAGE.chase`): PATH5 앞에 z −152~−46 국경 도로 106 m 추가(숲 확장). 카메라에 지프 보닛·접이식 앞유리·핸들(`makeJeepRig`), 속도 6.2 m/s, 흔들림. 오토바이가 정면에서 2대씩 8회 돌진(`spawnChaser`/`stepChase`), 27~6.5 m 구간에서 한 발 조준(위협 링) 후 스쳐 지나간다. 도착 시 남은 놈 제거 + 하차 무전(`endChase`).
- **오토바이 적 가시성**: 주행 최소 3.6 s, 출발 시 엔진음(`GunSFX.motor`) + "BIKE!" 표시 + 무전.
- **버그**: `endWave`가 `finish` 뒤에도 돌아 보스를 다시 스테이징하던 것 막음(`if (ended) return`).

## 6-4. v19 — 압록강·백두산(Stage 5), 오토바이 적, 모델링 디테일 (2026-11-23)

- **Stage 5-1 "압록강·백두산"** (`dress: "paektu"`, `PATH5`/`WAVES5`/`BOSS5`, `dressPaektu`): 압록강 비석 → 철제 트러스 다리(교각 포함, x ±3.1, z 5~35) → 국경 경비 구역(목조 감시탑 + 북한 깃발, "▲ 백두산 (2,744m)" 표지판) → 고원 숲길 → 천지 가장자리 최종 홀드(6, 70). 7웨이브 + 전차 보스(HP 130). 타이틀 버튼 `mgStart5`, engine.js에서 `play(5)`. Stage 4(평양) 결과 화면의 다음 작전이 Stage 5.
- 천지: 칼데라 링(볼록 봉우리, 0.62 이상 눈, 안쪽 벽은 암석색)과 호수 원판(y −1.3, `MeshBasicMaterial`, fog 끔). 표준 재질은 하늘 반사로 하얗게 날아가서 Basic으로 바꿨다. 인트로 카메라가 분화구 위에서 시작해 호수가 보인다. 강물도 같은 이유로 Basic.
- **오토바이 적**: `makeMotorbike()`(스포크 휠, 프레임, 엔진 핀, 머플러, 포크, 미러, 헤드램프, 짐받이·제리캔), `applyRidePose`, `dropBike`(도착 시 사이드 스탠드로 세움 / 탑승 중 사살 시 미끄러지며 넘어짐, +200점), `stepCrashed`. 웨이브 멤버에 `bike: true, run: { from, dur, delay }`. 배치: Stage 1 교차로·대로, Stage 4 전차 정류장, Stage 5 YALU·PAEKTU. 출발 대기 중에도 안장 높이(y 0.98)에 탄 자세로 둔다(전에는 바퀴가 바닥에 묻혔다). 오토바이에는 림라이트를 주지 않는다(하얗게 뜸).
- **건물 입면 부조**: `makeBlock`의 facA/B/C 건물에 층 슬래브 띠, 창마다 창대(sill)·인방(lintel), 파라펫 아래 코니스. 위치는 `facadeTex`의 3베이×2층 타일과 `repMat` 반올림 반복수에서 계산해 그림 창과 맞는다. 전부 하나의 `voxBatch`(`DET`)에 모아 `dressBattlefield` 끝에서 한 번 flush(InstancedMesh 1개, noBlock).
- **경찰차 재제작**: 측면 실루엣을 `ExtrudeGeometry`(베벨)로 뽑은 세단 바디, 측창·앞뒤 유리, B필러, 휠 아치, 5스포크 휠, 범퍼·그릴·램프·미러·도어 이음선·손잡이, 분할 경광등.
- **버그**: 사람 보스(Stage 1~3)가 수류탄·드럼통 폭발(`killPost` 경로)로 죽으면 `finish()`가 불리지 않아 보스 단계가 끝없이 재시작됐다 → `killPost`에서 보스면 `finish(ctx, true)`.
- 검증: 전 스테이지 `full.py` 클리어(오류 0), Stage 5 레일 충돌 0. Stage 1의 (−24, 24) 골목 스침 4프레임은 v18과 동일(회귀 아님).

## 6-5. v18 — "보스가 다 보이는데 숨어 있다" (2026-11-22)

- 원인: `makePost()`와 보스의 엄폐 이동이 자리 좌표를 `pushOutOfWalls()`로 벽 밖으로 밀었는데, `wallBoxes`에는 엄폐물도 들어 있어 **자기 엄폐물** 안에 걸치면 가장 얕은 축(대개 옆)으로 밀려났다 → 엄폐물 옆, 훤히 보이는 자리에서 "숨기"(웅크림) 상태. Stage 1 보스(사람, 1.5배 체격 + heavy 엄폐)에서 특히 심했다.
- 수정: `pushOutOfWalls(x, z, r, dir)` — 방향을 주면 먼저 그 방향(정지점→적, 즉 플레이어 반대쪽)으로 0.1 m씩 최대 3 m 물러나 엄폐물 뒤에 서게 하고, 실패할 때만 옆으로 민다. `makePost`와 보스 이동 둘 다 이 방향을 넘긴다. 검증: Stage 1 보스가 자기 엄폐물(x −3.02~−0.18, z ≤ 69.34) 바로 뒤(x −1.36, z 70.3)에 선다.
- HUD 구역 표시의 `"JSA"` 기본값 삭제(Stage 1 보스전에 JSA가 뜨던 것). 보스 게이지 `%` 글리프 추가.

## 6-6. v17 — 보스 장갑, 전차, 평화의 집, 기념상 (2026-11-22)

사용자 제보: "보스 차량이 총 몇 발에 죽는다", "동상은 느낌만", "평양 가기 전에 남북정상회담 장소(판문점)".

- **장갑 보스** (`stageBoss2`, `airDamage`, `stepCannon`, `bossPhaseCheck`): 체력 Stage 2 장갑차 60, Stage 3 전차 90, Stage 4 전차 110(`STAGE.bossHp`, 이전 12). 일반 탄 0.5(산탄총 펠릿은 0.25, `ARMOR` 표시), **앞면의 주황색 흡기구**(`addWeakPoint`, 차량이 늘 플레이어를 향하므로 정면) 5(`WEAK!`), 수류탄·드럼통 9. **주포**: 7~9초마다 1.8초 조준(포구에 커지는 붉은 빛 + 무전), 그동안 포구 근처(1.6 m)나 흡기구에 4발 맞히면 저지(`JAM n/4` → 주포 저지 +300, 2.2초 경직), 못 막으면 34 피해. 장갑차에도 기관포 포탑·포구를 달았다. **증원**: 체력 2/3·1/3에서 공수부대 2명·3명 강하. `makeTankModel()`(궤도·전륜·사이드스커트·포탑·장포신·배연기·해치 기관총).
- **Stage 3 판문점 평화의 집** (`PATH_S`/`WAVES_S`/`BOSS_S`/`dressSummit`, mood `day`): 숲길 → 평화의 집(3층 화강석·유리, 처마 슬래브, 현관 캐노피, 태극기, 검은 세단) → 기념식수 소나무 → 습지와 **도보다리**(하늘색 판재·난간, 끝 쉼터의 흰 의자 2개·탁자, 군사분계선 표지) → 군사분계선 위 회담장(파란 막사 3·회색 막사 2·MDL 턱) 사이 → 태극기 감시탑·인공기 감시탑 → 판문각(정면이 플레이어 쪽) 광장, 보스 전차. 숲·뒤 능선은 복셀 키트. 기존 평양은 Stage 4-1로.
- **평양 기념상(느낌만)**: 계단식 화강석 기단 위 청동 군상 — 소총을 든 병사·망치를 든 노동자·볏단을 든 농민(얼굴 없는 블록 인물) + 뒤로 휘날리는 붉은 깃발. **실존 인물을 닮게 만들지 않는다.** 광장 홀 앞 계단은 기념상과 겹쳐 삭제.
- 테스트 도우미 `RAIL.killWave()`는 장갑 보스에 강제 피해(99)를 준다.
- 검증: Stage 3·4 레일 관통 0, 완주(보스 처치), 장갑 0.5·약점 5 피해 확인, 주포 조준 진입, 증원 5명 강하, 오류 0.

## 6-7. v16 — 스테이지 연장, Stage 1 연출, Stage 3, 무기 (2026-11-22)

사용자 지시: "스테이지 하나당 길이 늘리기 / 1-1에도 대사·보스 체력 2와 동일하게 / 다음 스테이지도 똑같이 길게 / 무기 늘리기".

- **Stage 1 (서울) 4→8웨이브**: `PATH1`이 성문에서 끝나지 않고 성문 통로(뒷벽 제거) → 뒷골목 광장 → 동쪽 대로 → 숭례문 광장까지 이어진다. 추가 웨이브: `junction`(교차로, `-4.8,23`), `backstreet`(`-39,63`), `avenue`(`-28,69.2`, 동향 yaw π/2), `sungnyemun`(`-2,60.5`). 보스는 숭례문 광장(`BOSS1.hold = [-2,60.5]`). 새 블록: 성문 뒤 서쪽(-62~-48), 북쪽 2동(z 75.4~92), 남쪽 2동(대로 남측), 비스타의 `[-20,-7,41,64]`는 상점 달린 블록으로 교체, `[-22,-7,68,88]`·`(-52,-26,62,76)` 블록 삭제. 제한 시간 360초.
- **Stage 1 연출 = Stage 2와 동일**: 하늘에서 내려오는 인트로 카메라 + 본부 무전 2줄(`introCam`/`introLines`), 모든 웨이브 `radio`, 보스 등장 무전(`STAGE.bossRadio`), **보스 체력 게이지**(`stageBoss()`에서 `post.hpMax` 설정 → 기존 게이지가 그대로 그림). 사람 보스 체력 8→16.
- **Stage 2 (DMZ) 4→6웨이브**: 34 m 남쪽 GOP에서 시작(`PATH2` 앞에 6점), `GOP`(0,-38)·`지뢰 지대`(0,-22, 헬기) 웨이브 추가, 철책·도로 연장, 초소 2개·지뢰 표지 추가, 인트로 카메라·아군 시작점 이동. 웨이브를 인덱스(`waves[2]`)로 찾던 곳은 `waveNamed("yard"|"jsa1"|"jsa2")`로 교체(태그 `jsa1`/`jsa2`). 제한 시간 360초.
- **Stage 3 평양 진입** (`PATH3`/`WAVES3`/`BOSS3`/`dressStage3`, mood `snow`): 검문소 → 아파트 거리(공수부대) → 전차 정류장(헬기) → 개선 아치 → 광장 입구 → 광장(공수부대) → 광장 중앙(헬기) → 보스 장갑차. 눈 덮인 땅·질척한 도로, 회색 아파트 판상동(지붕 눈, 발코니 눈, 붉은 별 현수막), 트롤리 전선 마스트, 높이 22 m 아치, 열주 회관, 기념탑(붉은 불꽃), 피라미드형 호텔 실루엣, 깃대, 눈 쌓인 소나무. **실존 인물(동상·초상)은 넣지 않았다.** 제한 시간 380초.
- **무기** (`WEAPONS`, `setWeapon`, `shootRay`, `throwGrenade`/`stepNades`): `fire()`를 탄약·연출 래퍼와 레이 판정 `shootRay(ctx, quiet)`로 분리. 습득 무기 상자(`picks`의 `"smg"`/`"shotgun"`/`"grenade"`)를 쏘면 획득. SMG 45발·누르고 있으면 연사(82 ms), 산탄총 8발·펠릿 7개(명중률은 1회로 계산, 전부 빗나갈 때만 콤보 끊김), 수류탄은 `G` 키/`G` 버튼(화면 R 왼쪽) → 조준점 지면(5~22 m)에 포물선 → 0.35초 뒤 드럼통급 폭발(6.5 m) + 유리·간판 파괴. 특수 무기는 재장전 없음, 다 쓰면 권총. 뷰모델은 같은 `aim` 그룹에 SMG·산탄총 파츠를 붙이고 권총 파츠를 숨긴다(총구 화염 위치도 이동). HUD: 무기명·잔탄, `GRENADE XN`. 새 소리 `GunSFX.smg()/shotgun()`. 디버그: `RAIL.giveWeapon(w)`, `RAIL.grenade()`, `window.__weapon`, `__nades`, `__nadeBooms`.
- 검증: 세 스테이지 레일 관통 0(`tests/free.py` 방식), Stage 2·3 완주, Stage 1 보스 진입, 오류 0, 산탄총 사격으로 적 처치·SMG 연사·수류탄 폭발 확인.

## 6-8. v15 — 시간대·날씨, 부서지는 배경 (2026-11-22)

- **무드** (`MOODS` / `applyMood` / `startWeather` / `stepWeather`): 스테이지가 `day`·`dusk`·`snow` 중 하나를 고른다. Stage 1 = `day`(기존 맑은 아침), Stage 2 = `dusk`(보라→주황 하늘 그라데이션, 플레이어 앞쪽 낮은 해 — 블록 모양 해 + 가산 혼합 후광, 따뜻한 안개 55~230 m, 주황 키 라이트·분홍 구름, 노출 1.0, 빛가루 파티클). `snow`(흐린 하얀 하늘·짙은 안개·눈 1,600개)는 다음 겨울 스테이지용으로 준비만. 미리보기: URL `?mood=day|dusk|snow`(두 스테이지 모두에 적용). 날씨는 Points 1개(그리기 1회), 입자는 월드에 고정되고 카메라 주변 상자 밖으로 나가면 반대편으로 감긴다. `window.__mood` / `__weather`.
- **부서지는 유리창·간판** (`breakables` / `breakIt` / `stepFallers`): `streetFront`의 통유리를 2.3 m 패널 + 멀리언으로 쪼개고, 뒤에 어두운 가게 내부(선반·상품 텍스처, polygonOffset으로 깊이 싸움 방지)를 깔았다. 탄이 패널에 먼저 닿으면 깨짐(유리 파편 블록 + `GunSFX.glass()` + `GLASS +50`), 가게 간판·세로 간판은 떨어져 바닥에 눕는다(`GunSFX.clank()` + `SIGN +100`). 적보다 앞에 있을 때만(레이 첫 충돌) 깨지고, 명중률에는 넣지 않는다. 결과 화면에 `파괴 N (+점수)`. `window.__broken`.
- **헬기·장갑차 테두리 빛**: `makeHeliModel`·`makeAPCModel`도 `enemyRim()`.
- 검증: Stage 2 완주(390×844), Stage 1 보스 진입(480×270) 오류 0, 유리 사격 → `{sort:"break", kind:"glass"}`·점수 +50 확인.

## 6-9. v14 — 오브젝트 겹침·관통 정리 (2026-11-22)

사용자 제보(스크린샷 3장): 성문 지붕이 서로 뚫고 나옴, 콘이 공사중 벽에 박힘, 바닥이 갈색 픽셀로 덮임.

- **가게 전면이 45°로 서 있던 버그** (`streetFront`): `o.az || 1`이 명시적 0을 1로 바꿔 동·서향 가게 전면(유리·간판·차양) 전부가 45° 돌아 건물과 도로를 대각선으로 관통하고 있었다. `!= null` 기본값으로 수정. (레일 차단물에 잡히던 25 m짜리 "대각선 판"도 이것.)
- **성문 지붕** (`makeKoreanGate`): 기둥 중간을 자르던 아래 지붕 + 기울어진 4각뿔 면이 서로 뚫고 나오던 2단 지붕 → 단청 위에 얹힌 팔작지붕 1개(서까래 + 넓은 처마 + 들린 모서리 + 기와 단 + 용마루). 태극기는 지붕 밖, 석축 앞 모서리로. 현판은 플레이어 쪽 면.
- **아군이 카메라에 붙던 문제** (`stepAlly`) — 스크린샷 3의 갈색 픽셀 바닥과 왼쪽 검은 덩어리의 정체: 자리가 벽 안이면 카메라 쪽으로 끝까지 당겨 와 화면 아래를 위장복이 덮었다. 이제 왼쪽(최대 55 %까지만 당김) → 오른쪽 → 조금 앞 순서로 빈자리를 찾고, 카메라와 3 m 이상 유지, 2 m 안이면 숨김(`window.__allyDist`).
- **배치 수정**: 버스(가게 전면에 꼬리가 박혀 있던 것)를 연석 따라 평행 주차, 경찰차 2대 위치 조정, 가로수 1그루 이동, 콘 이동, 저지 1개 제거. Stage 2: 트럭 2대가 파란 막사 안에 있던 것 밖으로, 낡은 평면 초록 상자 나무 48그루 삭제(복셀 숲으로 대체), 복셀 숲은 이미 선 구조물 2.2 m 밖에만 심음. 스카이라인 빌딩끼리 간격 유지.
- **`declutter()`**: 엄폐물·차량 안에 놓인 작은 소품(콘·소화전·화분·상자)은 숨긴다(드럼통 제외, `window.__declutter`).
- 검증: 소품·엄폐물 상자 겹침 전수 검사(`tests/overlap.py` 방식) — 남은 것은 의도된 조합(성문 기초·트럭 짐칸 엄폐물·간판 위 전광판)뿐. 레일 관통 0, Stage 2 완주, Stage 1 보스 진입까지 오류 0.

## 7-0. v13 — 벽 관통 수정 + 레퍼런스 비주얼 1차 (2026-11-22)

사용자 지시: "움직임에서 벽·건물 뚫고 가는 거 막기(1-1 골목)", "텍스처·모델링·액션 강화", "버스가 색칠한 네모 수준", 레퍼런스 이미지 4장(복셀 텍스처팩 느낌의 서울·DMZ·판문점·평양 — 평양은 참고만, 아직 미등장).

- **레일 관통 수정** (`buildRailBlockers` / `planSteer` / `steerStep`): 원인은 카메라 경로가 지나간 웨이브의 엄폐물(`covers-wN`)과 나무 줄기를 그대로 통과하던 것. 스테이지를 지을 때 경로 주변의 고체(엄폐물·바리케이드·차량·벽 조각·나무 줄기)를 상자로 모으고(긴 대각선 판은 회전 상자로 판정), 경로를 0.25 m마다 끊어 좌우 −4~+4 m 중 비어 있는 칸을 표시한 뒤 동적계획법으로 "중앙 가까이·천천히 꺾기·정지점에서는 정확히 경로 위" 선을 고른다. 이동 중 카메라는 이 프로파일만큼 옆으로 비켜 간다. 검증: 실제 플레이 궤적을 0.6/1.0/1.6 m 높이 레이로 검사해 Stage 1·2 관통 0건(`tests/clip4.py` 방식, `window.__steerPlan`·`__steer`·`__railBlockers`).
- **복셀 텍스처팩** (`voxelize` in `ctex`): 모든 표면 텍스처를 1/8로 박스 평균 축소 → 텍셀마다 명암 흔들기 + 일부 밝은/어두운 점 → 확대(보간 없음), 샘플러 Nearest. 크기·UV 그대로라 범프맵도 블록이 된다. 글자·깃발·얼굴·하늘·화면 효과는 제외(`VOXEL_SKIP`).
- **복셀 키트** (`voxBatch`·`voxTree`·`voxPine`·`voxHill`·`voxSkyline`): 재질별 InstancedMesh(인스턴스 색) 한 개씩이라 나무 수백 그루도 그리기 호출 몇 번. 나무 줄기는 `dress.trunks`로 레일 차단물에 들어간다.
  - Stage 1: 가로수 17그루(보도·숭례문 대로·마당), 남산 = 복셀 능선(300×110 m, 정상 74 m) + 숲 + 남산타워, 숭례문 뒤 고층 스카이라인 26동, 하늘 더 짙게.
  - **숭례문 재제작** (`makeSungnyemunFar`): 석축 + 아치 + 여장, 붉은 기둥 2층 누각 + 창살 벽 + 단청 띠, 회색 기와 팔작지붕 2단(모서리 들림), 崇禮門 현판.
  - Stage 2: 땅을 풀밭으로(도로만 흙), 소나무·참나무 150그루, 바위·풀 무더기, 뒤 숲 능선.
- **시내버스 재제작** (`busMats`/`makeCityBus`): 랩핑 텍스처(서울버스 초록·연두 띠·흰 하단·스우시), 반투명 창 너머 좌석·손잡이 봉·바닥, 플러그 도어 2개, 지붕 에어컨·CNG 탱크, 토끼귀 사이드미러, 와이퍼, LED 행선판, 휠하우스(검은 구멍) + 허브 너트.
- **액션**: 적이 쓰러지면 군복·피부색 블록 파편이 튀어 바닥에 튕기며 사라진다(`voxBreak`/`stepChunks`), 벽에 막힌 탄은 표면에 탄흔을 남긴다(`bulletHole`, 최대 90, 스테이지 재시작 시 정리). `__fxCount()`에 `chunks`/`holes`.
- **회귀 수정**: PR #12 병합 때 `makeCrate`·`makeSandbags`·`makeBarrier`·`makeTruck`이 빠져 Stage 2 꾸미기가 `makeGP`에서 예외로 중단되고 있었다(`__dressErr`, try/catch로 조용히 삼킴). 0650d97에서 복원 → Stage 2 후반 소품(모래주머니·트럭 잔해 등)이 이제 나온다.
- 성능 참고: Stage 1 그리기 호출 ~1,550, 인스턴스 ~4,200 / Stage 2 ~2,000, ~7,900. 헤드리스(SwiftShader)는 1~2 fps라 `__railSpeed`로 당겨서 검증할 것.

## 7-1. v12 — 화면 후처리 + 적 테두리 빛 (2026-11-22)

- **post.js** (위 파일 지도). `engine.js`의 `tick()`이 `MGPost.render()`를 부르고, `resize()`가 `MGPost.resize()`를 부른다. 재질이 이미 ACES·sRGB로 내보내므로(씬 타깃 `encoding = sRGB`) 합성 셰이더는 색을 그대로 받아 보정만 한다. 빛 번짐은 화면 혼합이라 흰 콘크리트가 덩어리로 날아가지 않는다.
- **적 테두리 빛** (`rail.js` `enemyRim()` / `rimMat()`): `makeSoldier()`가 인질이 아닐 때 모든 부품 재질을 테두리 빛 버전으로 바꾼다(원본 재질별 1회 복제·캐시, 공유 uniform `window.__rim` = `{col, k, pw}`, 현재 `#ff6a2e`, 0.5, 2.8). 추가 그리기 호출 없음. 아군·인질은 원래 재질 그대로라 색만으로 쏘면 안 되는 대상이 갈린다. 헬기·장갑차는 대상 아님(병사만).
- 검증: 1280×720·390×844, `?gfx=high`/`low` 각각, 오류 0, Stage 2 완주.

## 8. 알려진 다듬을 거리 (사용자 제보 포함)

### v11에서 처리 (2026-11-22)
- ~~음수 점수 표기~~ → 점수는 0 아래로 내려가지 않는다(`addPts`와 `engine.js`의 `addScore` 둘 다 0에서 멈춤). 인질 오사 `-300`은 팝업으로만 보인다. HUD는 항상 7자리.
- ~~결과 화면 뒤 비침~~ → `#railResult` 배경 `.9` + `backdrop-filter: blur(8px)`, `finish()`에서 권총·HUD·조준점·R 버튼·무전창을 숨긴다. 프레임 루프의 권총 표시 조건에 `phase !== "result"` 추가. `다시 하기`는 `begin()`의 `showHud(true)`로 되살아난다.
- ~~Stage 2 인트로 중 사격~~ → `fire()` 첫머리에서 `phase === "intro"`면 반환(탄 소모 없음). 헤드리스로 인트로 중 3연타 → 탄 20 유지 확인.
- **카운트다운 소수(`0.7`)** → 재현 안 됨. HUD에 그려지는 모든 문자열을 `blit` 훅으로 수집해 Stage 1·2를 돌려 봤지만 소수 문자열 0건(`TIME`은 `Math.ceil`, HP·탄·콤보·보스%는 모두 정수). v8 이전 빌드에서 본 것으로 추정. 다시 보이면 스크린샷 요청.

### 남은 것
1. **Stage 3(개성·평양) 없음** — `STAGES`에 `path`/`waves`/`boss`/`dress` 묶음을 하나 더 넣고 `setStage(3)`만 연결하면 된다. `dressStage3`는 `dressBattlefield`의 분기에 추가.
2. **수류탄 없음**, 랭킹/기록 저장 없음(`localStorage` 새로 구현), 입대 튜토리얼 없음.
3. **보스 게이지 위치** — 세로 화면에서 TIME과 겹치지 않게 `m + 34·sc`에 그린다. HUD를 더 얹으면 이 값을 조정할 것.
4. **`clock`은 실시간 기준** — `__railSpeed`를 올려도 TIME은 실제 초로 줄어든다(테스트 시 참고).

## 9. 검증하는 법

1. `cd work/hwani-gallery && python3 -m http.server 8133`
2. 헤드리스(Chromium+Playwright 권장, `--use-gl=swiftshader --enable-unsafe-swiftshader --no-sandbox`)로 **390×844(세로)** 와 **1280×720(가로)** 두 번:
   - `#mgStart` 클릭 → `window.__railDbg.phase`가 `fight`가 될 때까지 대기 → 스크린샷.
   - 체크: 콘솔·페이지 오류 0, `window.__railErrs.length === 0`, `__frameErr`/`__beginErr`/`__dressErr` 모두 null.
3. **팔 끝단**: 아래를 콘솔에서 실행해 모두 `false`여야 한다.
   ```js
   (() => { const cam = __railCtx.camera, out = [];
     __pistol.traverse(o => { if (o.isMesh && o.userData.armEnd) {
       const v = new THREE.Vector3(); o.getWorldPosition(v); const r = v.project(cam);
       out.push([o.name, Math.abs(r.x) < 0.99 && Math.abs(r.y) < 0.99 && r.z < 1]); } });
     return out; })()   // [['R-arm-end', false], ['L-arm-end', false]]
   ```
4. **조준**: `pointermove`를 화면 왼쪽 끝으로 보낸 뒤 1.2초 뒤
   ```js
   __gunAim   // {yaw: +0.35, pitch: 0.14}  (왼쪽을 보면 yaw > 0)
   __aimTarget.distanceTo(총구)  // 레이 26 m 지점
   ```
   총열과 `총구→__aimTarget` 방향의 각도 오차가 **1° 이내**면 정상.
5. **화각**: `__railCtx.camera.fov` — 세로 82, 가로 58.

6. **엄폐 일치**(v7): 숨어 있는 병사는 `__railDbg.cover`가 음수여야 하고(가림막 위로 나온 높이, m), 노출되면 양수다.
   ```js
   __railDbg.cover            // "-0.04,-0.04,..."  (숨음) / "1.22,..." (노출)
   __railDbg.staged           // 아직 전투 전인(미리 세워 둔) 병사 수
   __lastShot                 // {sort:"foe"|"miss"|"ammo"|..., role} 마지막 사격 결과
   __lastBlocked              // 가림막/벽에 막힌 좌표(있으면)
   ```
   가려진 병사의 가슴을 쏘면 `miss`+`blocked`, 노출된 병사를 쏘면 `foe`+hp 감소.
7. **모델 확인**: `__mk.soldier(role)`·`__mk.ally()`·`__mk.rifle()`로 새 모델을 만들어 씬에 붙이면 플레이 없이 외형을 볼 수 있다(역할: weak/tough/throw/boss/hostage).
8. **가림막 팝인 없음**: `__railCtx.scene.getObjectByName("covers")`의 자식 수가 시작부터 끝까지 그대로여야 한다(22개: 4웨이브 + 보스 3).

Stage 2 확인용 (v8):
   ```js
   RAIL.stage                     // 1 | 2
   RAIL.air()                     // [{kind:'heli'|'para'|'apc', hp, y, ndc:[x,y], inView, chute, aim}]
   __railDbg.air                  // 같은 값 (매 프레임)
   __railDbg.threat               // "weak:#3ee06a:-,heli:#ff2a1a:U" (역할:색:urgent)
   __railDbg.stage / stageLabel   // 2 / "STAGE 2-1"
   __chuteCuts / __paraLanded / __heliDown / __bossDown
   __lastDmg                      // {role, head, dmg} (지상·공중 공통)
   RAIL.killWave()                // 현재 웨이브 전멸(테스트용)
   RAIL.shootAt(x, y)             // 화면 좌표로 한 발(테스트용, fire() 그대로)
   ```
8. **Stage 2 인트로 스킵**: `window.__railPhase === "intro"`에서 `__railSpeed`는 인트로에 영향이 없다(실시간 기준). 바로 전투를 보려면 인트로가 끝날 때까지 기다린다.

디버그 훅(v46 추가): `RAIL.fxStep(0.3)`로 이펙트만 0.3초 진행한 정지 화면, `__shadowInfo`/`__setShadow('high'|'mid'|'low')`/`?shadow=` 그림자 티어, `__tone`/`MGPost.setTone({sat,con,tint,bloom,vig})` 색보정, `?gfx=high&shadow=high` 조합으로 촬영.

디버그 훅: `__railDbg`(phase/waveI/u/cam/posts/alive/exposed/states/staged/cover/ally/falls/grunts), `__aimSpot`, `__pistol`, `__pistolAim`, `__pistolBody`, `__gunAim`, `__aimTarget`, `__aimN`, `__posts`, `__mk`(모델 팩토리 — `soldier`/`ally`/`rifle`/`commander`/`heli`/`tank`), `__glbState`(GLB 로드 상태), `__lastShot`, `__lastBlocked`, `__railSpeed`(시간 배속), `__texSizes`.

## 10. 협업 규칙

1. **`baro-baro-jump/` · `fight-right-now/` · `*-privacy/` 는 절대 수정하지 않는다.** 이 게임은 `shoot-right-now/` 안에서만 산다.
2. **엔진 HTML을 fetch/`DOMParser`로 재파싱하지 않는다.** 필요한 3D 부품은 `three.min.js` + 이 게임 코드로만.
3. `three.min.js`는 r128 원본 그대로 둔다.
4. 그래픽 톤: 도트 아님, 블록(복셀) 3D. 새 소품도 상자·기둥 조합으로.
5. 코드를 고치면 **캐시 버스터 8줄(index·en 동일) + 이 HANDOFF.md**를 같은 커밋에서 갱신하고, **390×844·1280×720 둘 다** 검증한다.
6. 커밋 메시지는 기존 스타일: `feat(myeolgong): ...`, `fix(myeolgong): ...`. 큰 변경은 브랜치 + PR(과거 `feat/myeolgong-military-reskin` → PR #10 사례).
7. 화면 인상이 바뀌면 `thumb.png`와 `preview/*.png`도 갱신.
8. `Saltline (Copy).html`은 라이선스 불명 — 방식만 참고하고 코드를 복사하지 않는다.

## 11. 구조 메모 (다음에 손댈 때)

- **텍스처**: `ctex(key, w, h, draw)`가 캐시. 512(바닥·석조·목재·조약돌)·256(천·위장복·금속·가죽·얼굴)·128(헬멧·폴리머). 큰 박스는 `tiledMat()`(타일 1장 = 2.4 m).
- **이방성**: `MAXANISO`는 `begin()`에서 GPU 값(최대 8). 새 텍스처는 반드시 `ctex` 경유.
- **화각**: `viewFov()` 하나만 고치면 된다. 세로에서 가로 76° 유지 → 52~82° 클램프.
- **뷰모델**: `makePistol()`이 `g`(위치·스케일) 아래 `aim`(회전·조준)과 `body`(고정)를 만든다. 총·손 위치를 바꾸면 `pistolPivot`(오른팔 팔꿈치)과 왼팔 재맞춤 좌표(프레임 루프의 `tmpV.set(-0.366,-0.705,0.405)`, `tmpT3.set(-0.575,-1.1,0.78)`)도 같이 고쳐야 한다.
- **조준 목표**: 프레임 루프의 `---- point the barrel ----` 블록.
- **사망 연출**: `killPost()`가 `p.fall = {dir, spin, push, kx/kz, lean, side}`, `---- dying ----` 블록이 소비.
- **육성**: `GunSFX.playHitGrunt(fatal)` 하나만 호출(`grunt(fatal)` 래퍼 경유).
- **웨이브**: `WAVE_DEFS`(hold/yaw/look/time/members/picks). 멤버는 `{role, lat, dep, elev, cover}`, `cover`는 `sandbag|crate|crates|barrier|bunker|door|truckbed|heavy|rail`.
- **가림막**: `coverPlace(w,m,i)`가 **hold→적** 선 위 0.95 m에 놓고 `buildCover()`가 실제 `Box3`로 `userData.topY`·중심을 기록한다. `prebuildCovers()`가 `begin()`에서 각 웨이브의 `coverGroup`에 전부 만든다. 높이표 `coverHeight()`는 이제 'rail'(발코니 난간) 폴백에만 쓴다.
- **엄폐/노출**: `makePost()`가 병사를 만들고(모델 `Box3`로 `headTop` 측정), `stageWave()`가 미리 세우며, `startWave()`가 `live = true`로 깨운다. 매 프레임 `posePost()`가 `hideFrac`(시선 기준으로 숙는 정도) → `sy` → `body.scale.y`를 정하고 `p.visTop`을 남긴다. **판정은 `fire()`의 레이캐스트가 가림막·벽까지 포함해 가장 가까운 것으로 결정**한다. 엄폐 여부를 `expose` 플래그로 판정하지 말 것.
- **벽 태그**: `blockAt()`·`roofCap()`·`balcony()` 난간·성문 교각에 `userData.wall = 1`. `wallList`는 `begin()`에서 `dress.root`를 순회해 모은다.
- **적 사격**: `stepPost()`의 `fire` 상태가 점사(`burstN`)를 돌리고 `enemyFire()`가 총구 화염·예광탄·`GunSFX.rifle()`·피해(첫 발만)를 낸다. 총구는 `userData.muzzle`.
- **아군**: `makeAlly()`가 선 자세 관절 리그, `stepAlly()`가 이동 거리 기반 보행(`userData.phase`)과 사격 자세(`aimK`)를 섞는다.
- **태극기**: `flagKR()` — 공식 작도. 크기·비율을 바꾸려면 `ctex("flagKR", 384, 256, ...)`의 두 수만 3:2로 유지.
- **경로**: `PATH_PTS`(x,z) 스플라인. 정지점은 각 `hold`에 가장 가까운 경로점으로 스냅.
- **재시작**: `RAIL.begin(ctx)`가 코스·웨이브·픽업·가림막을 지우고 다시 짓는다(`clearStage` → `buildWaves`/`buildPickups`/`dressBattlefield`). 뷰모델은 `boot()`에서 한 번만 만든다.

## 12. 다음 에이전트용 시작 프롬프트

"Hwani27/hwani-gallery의 `shoot-right-now/`은 완전 독립 빌드다(`index.html`/`en.html` + `three.min.js` + `platform.js`/`post.js`/`story.js`/`profile.js`/`engine.js`/`gun-sfx.js`/`ads.js`/`rail.js`). `baro-baro-jump/`를 fetch하거나 DOMParser로 재파싱하는 구조로 되돌리지 마라. `baro-baro-jump/`, `fight-right-now/`, 개인정보 페이지는 수정 금지. 화각은 `viewFov()`(세로에서 가로 76° 유지, 52~82° 클램프), 뷰모델은 `makePistol()`의 `aim`/`body` 분리 구조이고 총구 조준은 프레임 루프의 `---- point the barrel ----` 블록에서 매 프레임 푼다. 레일은 `PATH_PTS` 스플라인 + `WAVE_DEFS`, 적은 `hidden/peek/fire/duck` 상태머신이며 은폐 중에는 피격 판정이 없다. 고친 뒤에는 캐시 버스터 8줄(index·en 동일)과 이 `HANDOFF.md`를 같은 커밋에서 갱신하고, 390×844·1280×720 두 화면비에서 오류 0과 팔 끝단 화면 밖(`userData.armEnd`)을 확인해라. 스크린샷과 함께 `main`에 푸시하고 GitHub Pages 반영을 확인해라."