# 실사(리터치) 3D 모델 출처 · 라이선스

`hev-ev-3d-studio/models/` 의 GLB는 아래 CC0 1.0(퍼블릭 도메인) 원본에서
**지오메트리만 추출하고 텍스처·UV를 제거한 경량 파일**입니다.
스튜디오는 로드한 뒤 자체 PBR 팔레트(`js/scene.js` 의 `modelMaterials`)로 재질을 덮어써
파스텔 원색이 장면 톤과 충돌하지 않게 합니다.

## 파일 목록

| 파일 | 쓰이는 곳 | 원본 | 원본 크기 / 삼각형 | 배포 파일 |
| --- | --- | --- | --- | --- |
| `car-engine.glb` | HEV 1.6 T-GDi 엔진 (hev-engine) | grab3d.com · Car Engine | 1.29 MB / 19,668 | 0.55 MB |
| `electric-motor.glb` | HEV 구동모터, EV 리어·프론트 e-Axle 모터 | grab3d.com · Electric Motor | 1.16 MB / 11,004 | 0.31 MB |
| `gearbox.glb` | HEV 6단 변속기, EV 감속기 | grab3d.com · Manual Gearbox | 0.85 MB / 8,504 | 0.26 MB |
| `car-radiator.glb` | HEV 냉각계 | grab3d.com · Car Radiator | 0.93 MB / 7,688 | 0.23 MB |
| `station-wagon.glb` | HEV 반투명 차체 | grab3d.com · Station Wagon | 1.16 MB / 19,308 | 0.46 MB |
| `electric-car.glb` | EV 반투명 차체 | grab3d.com · Electric Car | 1.11 MB / 17,770 | 0.44 MB |
| `ev-battery-pack.glb` | EV 84.0 kWh 배터리 팩 (ev-battery) | mint.gg · EV Battery Pack | 1.86 MB / 19,806 | 0.61 MB |

| CDN `18684` | 가솔린 베이 반투명 차체 (CDN 직접 로드) | 3DAssets.dev · Executive sedan | — | 0.37 MB |
| CDN `18686` | PHEV 베이 반투명 차체 (CDN 직접 로드) | 3DAssets.dev · Touring SUV | — | 0.36 MB |
| CDN `28243` | FCEV 베이 반투명 차체 (CDN 직접 로드) | 3DAssets.dev · Four Door SUV | — | 0.30 MB |

로컬 합계 2.8 MB + 가솔린/PHEV/FCEV 차체 3종은 CDN 로드(약 1.0 MB). 다섯 베이 모두 같은 반투명 고스트 차체로 표시됩니다. 모두 gzip 없이 GitHub Pages에서 그대로 서빙됩니다.

## 라이선스

- **3DAssets.dev** — CC0 1.0 Universal. 상업적 사용·수정·재배포 허용, 저작자 표기 불필요.
  - Executive sedan: https://3dassets.dev/assets/transport-collection-hd-executive-sedan-cfa7dfcf
  - Touring SUV: https://3dassets.dev/assets/transport-collection-hd-touring-suv-f8566c14
  - Four Door SUV: https://3dassets.dev/assets/battle-royale-town-and-airfield-suv-four-door-79414f02

- **grab3d.com** — CC0 1.0 Universal. 각 모델 페이지의 `LICENSE.txt` 원문:
  "To the extent possible under law, Grab3D has waived all copyright and related or neighboring
  rights to the 3D models, textures and images in this package. This work is published from: Germany."
  (상업적 사용·수정·재배포 허용, 저작자 표기 불필요, 로그인 없이 다운로드)
  - 원본 페이지: https://grab3d.com/models/vehicles/car-engine/ 등 (파일별 URL은 위 표의 모델명)
  - 제작 방식 표기: "procedural (no AI-generated geometry or textures, AI-assisted code)"
- **mint.gg** — CC0 1.0 Universal. "Free under CC0 1.0: no account, no attribution, commercial use allowed."
  - 원본 페이지: https://mint.gg/free-3d-models/ev-battery-pack (CDN: `cdn.mint.gg/owned-artifacts/...`)
  - 제작 방식 표기: Mint Modeler로 생성된 모델에 CC0 적용

## 가공 방법

1. 원본 GLB 다운로드 (로그인 불필요).
2. `strip.py`(작업용 스크립트)로 텍스처·이미지·UV·탄젠트를 제거하고 POSITION/NORMAL/COLOR_0만 남긴
   새 GLB를 기록. 노드 계층·메시·삼각형 수는 그대로 유지됩니다.
3. `js/models.js` 의 배치표(회전·배율·오프셋)로 각 부품 그룹에 붙이고, 재질은 스튜디오 팔레트로 교체.

모델을 교체하거나 추가할 때는 `js/models.js` 의 `parts` / `bodies` 표만 고치면 됩니다.
