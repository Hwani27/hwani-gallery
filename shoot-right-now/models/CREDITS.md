# 모델 출처

| 파일 | 원본 | 작가 | 라이선스 |
|---|---|---|---|
| characters/character.glb | Blocky Characters 2.0 — character-m (텍스처 참조만 제거) | Kenney (www.kenney.nl) | CC0 1.0 |
| characters/skins/*.png | 위 모델의 UV 배치에 맞춰 이 게임용으로 새로 그린 스킨 | 이 프로젝트 | — |
| ../vendor/GLTFLoader.js | three.js r128 examples/js/loaders/GLTFLoader.js | three.js authors | MIT |
| tank_quaternius_cc0.glb, pistol_quaternius_cc0.glb | Quaternius | Quaternius | CC0 1.0 |
| 헬기 (CDN 로드, v91) | [Light Utility Helicopter](https://3dassets.dev/assets/battle-royale-town-and-airfield-utility-helicopter-7a6086ac) — Battle Royale Town and Airfield 팩, 25,792 tris, `rotor-spin` 클립 | 3DAssets.dev | CC0 1.0 |
| 돌격소총 (CDN 로드, v91) | [Assault Rifle Loot Spawn](https://3dassets.dev/assets/battle-royale-town-and-airfield-loot-assault-rifle-rar-4644cc5d) — 같은 팩, 25,916 tris, 희귀도 링 제거 후 세워서 사용 | 3DAssets.dev | CC0 1.0 |
| 건물 모듈 9종 (CDN 로드, v93) | Battle Royale Town and Airfield 팩 — Shop/Balcony/Window/Boarded/Roller Shutter/Steel Door Wall Bay, Rooftop Water Tank/AHU/Access Hut. 스테이지 1 가까운 건물 3동만 | 3DAssets.dev | CC0 1.0 |
| military_helicopter_kazuma_cc0.glb, assault_rifle_quaternius_cc0.glb | Kazuma · Quaternius (v91부터 CDN 로드 실패 시 폴백) | Kazuma · Quaternius | CC0 1.0 |
| 고층 건물 2종 (CDN 로드, v92) | [Modern Office Skyscraper](https://mint.gg/free-3d-models/modern-office-skyscraper) 19,700 tris · [Glass Skyscraper Tower](https://mint.gg/free-3d-models/glass-skyscraper-tower) 19,172 tris | Mint | CC0 1.0 |

헬기·소총 신규 모델은 바이너리 GLB를 텍스트 푸시 경로로 올릴 수 없어 출처 CDN
(`cdn.3dassets.dev`)에서 직접 로드한다. 로드 실패 시 위 로컬 폴백 모델, 그마저
실패하면 상자 모델이 보인다. 두 모델 모두 실존 브랜드·로고·군 마킹이 없는
오리지널 디자인이라고 출처 페이지에 명시돼 있고, AI 보조 제작으로 표기돼 있다.
고층 건물도 같은 방식으로 Mint CDN(`cdn.mint.gg`)에서 직접 로드하고, 실패하면
기존 커튼월 박스 건물이 그대로 남는다. Mint 모델 역시 AI 생성 후 CC0로 공개된
것이라고 출처 페이지에 명시돼 있다.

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
