# 모델 출처

| 파일 | 원본 | 작가 | 라이선스 |
|---|---|---|---|
| characters/character.glb | Blocky Characters 2.0 — character-m (텍스처 참조만 제거) | Kenney (www.kenney.nl) | CC0 1.0 |
| characters/skins/*.png | 위 모델의 UV 배치에 맞춰 이 게임용으로 새로 그린 스킨 | 이 프로젝트 | — |
| ../vendor/GLTFLoader.js | three.js r128 examples/js/loaders/GLTFLoader.js | three.js authors | MIT |
| tank_quaternius_cc0.glb, pistol_quaternius_cc0.glb, assault_rifle_quaternius_cc0.glb | Quaternius | Quaternius | CC0 1.0 |
| military_helicopter_kazuma_cc0.glb | Kazuma | Kazuma | CC0 1.0 |

## 거리 소품 (v87 — 실제 GLB 메시)

v87에서 손으로 깎은 상자 소품(경찰차·트럭·포터·잔해 차·콘크리트 방호벽·라바콘·가로등·가로수)을
**Kenney의 CC0 3D 모델**로 교체했다. 각 팩의 원본 `License.txt`를 모델 폴더에 그대로 두었다.
모델은 glTF 2.0(.glb)이며, `Textures/colormap.png`(512×512)는 각 팩이 공유하는 팔레트 텍스처다.

| 파일 | 원본 팩 | 작가 | 라이선스 | 쓰임 |
|---|---|---|---|---|
| cc0/kenney-car/police.glb | [Car Kit 3.1](https://kenney.nl/assets/car-kit) | Kenney (www.kenney.nl) | CC0 1.0 | 경찰차 (`makePoliceCar`) |
| cc0/kenney-car/sedan.glb | 위와 같음 | Kenney | CC0 1.0 | 불탄 승용차 잔해 (`makeWreckCar`) |
| cc0/kenney-car/truck.glb | 위와 같음 | Kenney | CC0 1.0 | 군용 트럭 (`makeArmyTruck`) |
| cc0/kenney-car/van.glb | 위와 같음 | Kenney | CC0 1.0 | 포터 트럭 (`makePorterTruck`) |
| cc0/kenney-roads/construction-barrier.glb | [City Kit Roads 2.2](https://kenney.nl/assets/city-kit-roads) | Kenney | CC0 1.0 | 콘크리트 방호벽·적재물 (`makeJersey`, `makeConcreteStack`) |
| cc0/kenney-roads/construction-cone.glb | 위와 같음 | Kenney | CC0 1.0 | 라바콘 (`makeCone`) |
| cc0/kenney-roads/light-curved.glb | 위와 같음 | Kenney | CC0 1.0 | 가로등 (`makeStreetLamp`) |
| cc0/kenney-nature/tree_oak.glb | [Nature Kit 2.1](https://kenney.nl/assets/nature-kit) | Kenney | CC0 1.0 | 가로수 (`dressStage1` streetTrees) |
| cc0/kenney-nature/tree_detailed.glb | 위와 같음 | Kenney | CC0 1.0 | 가로수 (3그루 간격으로 섞음) |

총 추가 용량 852 KB (모델 714 KB + 팔레트 텍스처 24 KB + 라이선스 3 KB).
CC0 1.0은 출처 표기가 의무가 아니지만 여기에 남긴다.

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
