# 모델 출처

| 파일 | 원본 | 작가 | 라이선스 |
|---|---|---|---|
| characters/character.glb | Blocky Characters 2.0 — character-m (텍스처 참조만 제거) | Kenney (www.kenney.nl) | CC0 1.0 |
| characters/skins/*.png | 위 모델의 UV 배치에 맞춰 이 게임용으로 새로 그린 스킨 | 이 프로젝트 | — |
| ../vendor/GLTFLoader.js | three.js r128 examples/js/loaders/GLTFLoader.js | three.js authors | MIT |
| tank_quaternius_cc0.glb, pistol_quaternius_cc0.glb | Quaternius | Quaternius | CC0 1.0 |
| 헬기 (`ext/`, v91·v99 동봉) | [Light Utility Helicopter](https://3dassets.dev/assets/battle-royale-town-and-airfield-utility-helicopter-7a6086ac) — Battle Royale Town and Airfield 팩, 25,792 tris, `rotor-spin` 클립 | 3DAssets.dev | CC0 1.0 |
| 돌격소총 (`ext/`, v91·v99 동봉) | [Assault Rifle Loot Spawn](https://3dassets.dev/assets/battle-royale-town-and-airfield-loot-assault-rifle-rar-4644cc5d) — 같은 팩, 25,916 tris, 희귀도 링 제거 후 세워서 사용 | 3DAssets.dev | CC0 1.0 |
| 건물 모듈 9종 (`ext/`, v93·v99 동봉) | Battle Royale Town and Airfield 팩 — Shop/Balcony/Window/Boarded/Roller Shutter/Steel Door Wall Bay, Rooftop Water Tank/AHU/Access Hut. 스테이지 1 가까운 건물 3동만 | 3DAssets.dev | CC0 1.0 |
| military_helicopter_kazuma_cc0.glb, assault_rifle_quaternius_cc0.glb | Kazuma · Quaternius (`ext/` 파일을 못 읽을 때 폴백) | Kazuma · Quaternius | CC0 1.0 |
| 고층 건물 2종 (`ext/`, v92·v99 동봉) | [Modern Office Skyscraper](https://mint.gg/free-3d-models/modern-office-skyscraper) 19,700 tris · [Glass Skyscraper Tower](https://mint.gg/free-3d-models/glass-skyscraper-tower) 19,172 tris | Mint | CC0 1.0 |
| 폭발 차량 7종 `ext/car_normal1_quaternius.glb` · `ext/car_normal2_quaternius.glb` · `ext/car_cop_quaternius.glb` · `ext/car_suv_quaternius.glb` · `ext/car_sportscar_quaternius.glb` · `ext/car_sportscar2_quaternius.glb` · `ext/car_taxi_quaternius.glb` (`ext/`, v144 동봉) | [Quaternius Cars Pack](https://quaternius.com/packs/cars.html) — [poly.pizza/bundle/FE5IWe6OMk](https://poly.pizza/bundle/FE5IWe6OMk) GLB 번들(7종, 정적 메시, 재질 색만). NormalCar1(파란 세단, 2,954 tris) · NormalCar2(하늘색 소형, 3,124) · Cop(경찰 세단, 3,232) · SUV(3,294) · SportsCar(주황, 3,066) · SportsCar2(흰색, 3,148) · Taxi(3,278). 미리보기의 검은 경찰 SUV는 `Patreon Exclusive` 표시라 **쓰지 않았다**(번들에도 없다) | Quaternius | CC0 1.0 |
| 나무·바위·덤불 10종 `ext/nature_*.glb` (`ext/`, v141 동봉) | [Ultimate Nature Pack](https://quaternius.com/packs/ultimatenature.html) — Pine Tree 1(1,920 tris) · Pine Tree 2(1,692) · Pine Tree Snow 1(1,920) · Common Tree 1(2,888) · Common Tree Autumn 1(2,888) · Rock 1(70) · Rock Moss 4(128) · Rock Snow 4(188) · Bush 1(364) · Bush 2(268). 공식 배포처(itch.io `150+ LowPoly Nature Models`)의 OBJ/MTL을 변환해 GLB로 동봉 (텍스처 없음, 정점 y=0 접지, MTL Kd 색 그대로). 10종 합계 680,832 B | Quaternius (quaternius.com) | CC0 1.0 |
| 산업 건물 16종 + 컨테이너 3종 + 급수탑 1종 `ext/ind_*.glb` · 팔레트 `ext/ind_colormap.webp` (`ext/`, v171 동봉) | [City Kit (Industrial)](https://kenney.nl/assets/city-kit-industrial) — building-a/b/c/e/f/g/h/i/j/k/l/m/n/o/s/t(공장·창고), shipping-container-a/b/c, water-tower. GLB 37종 중 20종을 선별해 좌표 int16·법선 int8·UV uint16(KHR_mesh_quantization), TANGENT·중복 재질 제거로 40% 크기로 줄였고, 512×512 팔레트(colormap)는 `ind_colormap.webp` 한 장으로 공유한다(게임에서 단일 재질 `indMat`). 20 GLB + 팔레트 합계 820,856 B | Kenney (www.kenney.nl) | CC0 1.0 |
| 시내버스 `ext/tevy_city_bus_lod2.glb` (`ext/`, v182 동봉) | [tevy Low-Floor City Bus](https://tevy.dev/models/city-bus) — 원본 [lod2.glb](https://tevy.dev/models/city-bus/v1/lod2.glb) v1, 4,036 tris, 95,636 B. 분리 노드 `wheel_FL/FR/RL/RR`·`steering_wheel`·`body`·`glass_*`·`interior`·`roof_equipment`. 원본은 `EXT_meshopt_compression`과 KTX2 타이어 노멀(`KHR_texture_basisu`)을 요구해 r128 GLTFLoader가 읽지 못하므로, meshopt만 풀고 타이어 노멀 KTX2를 뺀 사본(108,812 B, `KHR_mesh_quantization` 유지)을 동봉했다 | tevy.dev | CC0 1.0 Universal |

v144부터 폭발 차량 7종(Quaternius Cars Pack, CC0 1.0)이 `models/ext/`에 함께 동봉된다.
(v110~v143의 별자국 같은 출처 SUV·Cybertruck 2종, CC BY 4.0은 v144에서 뺐다.)
v99부터 헬기·소총·건물 모듈 9종·고층 2종(13개)은 출처에서 받은 원본 GLB를
`models/ext/`에 동봉해 앱 안에서 읽는다(외부 요청 없음, 받는 방법은 `tools/fetch-ext-models.ps1`).
파일을 못 읽으면 위 로컬 폴백 모델이나 상자·커튼월 박스가 그대로 보인다.
헬기·소총은 실존 브랜드·로고·군 마킹이 없는 오리지널 디자인이라고 출처 페이지에
명시돼 있고, AI 보조 제작으로 표기돼 있다. Mint 고층 모델 역시 AI 생성 후 CC0로
공개된 것이라고 출처 페이지에 명시돼 있다.

v141부터 Quaternius Ultimate Nature Pack(CC0 1.0)의 나무·바위·덤불 10종이
`models/ext/nature_*.glb`로 동봉된다. 출처는 [quaternius.com/packs/ultimatenature.html](https://quaternius.com/packs/ultimatenature.html)
및 공식 배포본(itch.io `150+ LowPoly Nature Models`, 150모델 Blend/FBX/OBJ, CC0)이며,
OBJ/MTL을 텍스처 없는 경량 GLB로 변환해 넣었다(소스 OBJ의 정점 y최솟값을 0으로
맞춰 지면 접지, 재질 색은 MTL Kd 그대로, 틴트만 엔진에서 조정).
원본 저작권 표시는 각 GLB `asset.copyright`에도 복사돼 있고,
파일을 못 읽으면 나무·바위는 생략되고 기존 복셀 나무 코드로 폴백한다(소스는 `tools/` 및
이 프로젝트의 변환 스크립트).

v171부터 Kenney City Kit (Industrial)(CC0 1.0, <https://kenney.nl/assets/city-kit-industrial>)의
공장·창고 16종, 컨테이너 3종, 급수탑 1종이 `models/ext/ind_*.glb`로 동봉된다.
세 산업 지구(《지금 바로 쏴!》 1-7 울산, 3-6 흥남, 3-3 개성)의 상자형 공장 블록·컨테이너 야드를
대체하며, 512×512 팔레트(colormap)는 `ind_colormap.webp` 한 장으로 공유한다.
원본 ZIP에 든 License.txt(CC0 1.0 Universal)가 원출처 표시다.
파일을 못 읽으면 기존 상자 블록·색 상자·원통 급수탑으로 폴백한다.

v182부터 1-1을 비롯한 시내버스가 tevy Low-Floor City Bus(CC0 1.0,
<https://tevy.dev/models/city-bus>, 원본 `https://tevy.dev/models/city-bus/v1/lod2.glb` 95,636 B,
4,036 tris)로 바뀐다. 원본 GLB는 meshopt 압축(`EXT_meshopt_compression`)과 KTX2 타이어 노멀
(`KHR_texture_basisu`)을 요구하는데 이 앱의 three.js r128 GLTFLoader는 그것들을 풀 수 없어,
빌드 전에 `@gltf-transform` + `meshoptimizer`로 meshopt만 풀고 KTX2 타이어 노멀을 뺀
사본을 `models/ext/tevy_city_bus_lod2.glb`(108,812 B)로 동봉했다. GLB 원본의
`asset.copyright`("CC0 1.0, https://tevy.dev")도 그대로 남아 있다.
차체·창·의자·램프는 모델 그대로이고, 한글 텍스처(앞 LED 행선판 '143 서울역', 옆면
'서울버스·시내버스·노선 143', 뒷면 '143')만 버스 코드가 `CanvasTexture`로 그려 입힌다.
파일을 못 읽으면 기존 상자 버스가 그대로 남는다.

## 텍스처 (v66)

아래 사진 텍스처는 [Poly Haven](https://polyhaven.com)의 CC0 1.0 자산을 1K JPG로 받아
512×512 WebP(Diffuse 82% / Normal 86% / Roughness 78%)로 경량화해 `shoot-right-now/textures/`에 두었다.

| 파일 | 원본 (Poly Haven ID) | 라이선스 | 쓰임 |
|---|---|---|---|
| textures/asphalt_02_{d,n,r}.webp | [asphalt_02](https://polyhaven.com/a/asphalt_02) | CC0 1.0 | 도로·아스팔트 (색 + 노멀 + 러프니스) |
| textures/coast_sand_rocks_02_{d,n,r}.webp | [coast_sand_rocks_02](https://polyhaven.com/a/coast_sand_rocks_02) | CC0 1.0 | 인천 해변 모래, 흙길 (색 + 노멀 + 러프니스) |
| textures/aerial_grass_rock_{d,n,r}.webp | [aerial_grass_rock](https://polyhaven.com/a/aerial_grass_rock) | CC0 1.0 | 풀밭·산악 지면 (색 + 노멀 + 러프니스) |
| textures/rocky_terrain_02_{d,n,r}.webp | [rocky_terrain_02](https://polyhaven.com/a/rocky_terrain_02) | CC0 1.0 | 바위·암벽 (색 + 노멀 + 러프니스) |
| textures/painted_plaster_wall_{n,r}.webp | [painted_plaster_wall](https://polyhaven.com/a/painted_plaster_wall) | CC0 1.0 | 건물 외벽 보강 (노멀 + 러프니스만, 창문·간판은 캔버스 유지) |
| textures/concrete_floor_worn_001_{d,n,r}.webp | [concrete_floor_worn_001](https://polyhaven.com/a/concrete_floor_worn_001) | CC0 1.0 | 콘크리트 바닥·옥상 (색 + 노멀 + 러프니스) |
| textures/metal_plate_{n,r}.webp | [metal_plate](https://polyhaven.com/a/metal_plate) | CC0 1.0 | 탱크·헬기 강판 (노멀 + 러프니스만, 기존 색감 유지) |

Poly Haven의 모든 텍스처는 CC0 1.0(퍼블릭 도메인)이며 출처 표기는 필수가 아니지만 여기에 남긴다.
