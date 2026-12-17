#!/bin/sh
# 지금 바로 쏴! — 외부 3D 모델 13개를 models/ext/ 에 내려받는다 (v98)
# 사용법: shoot-right-now 폴더에서  sh tools/fetch-ext-models.sh
set -e
dest="$(dirname "$0")/../models/ext"
mkdir -p "$dest"
while read -r name url; do
  [ -z "$name" ] && continue
  curl -fsSL -o "$dest/$name" "$url"
  [ "$(head -c4 "$dest/$name")" = "glTF" ] && echo "ok $name" || echo "확인 필요: $name"
done <<'LIST'
heli_3dassets_28246.glb https://cdn.3dassets.dev/assets/28246/v1/model.glb
rifle_3dassets_28220.glb https://cdn.3dassets.dev/assets/28220/v1/model.glb
bldg_shop_28204.glb https://cdn.3dassets.dev/assets/28204/v1/model.glb
bldg_window_28193.glb https://cdn.3dassets.dev/assets/28193/v1/model.glb
bldg_balcony_28203.glb https://cdn.3dassets.dev/assets/28203/v1/model.glb
bldg_boarded_28194.glb https://cdn.3dassets.dev/assets/28194/v1/model.glb
bldg_roller_28192.glb https://cdn.3dassets.dev/assets/28192/v1/model.glb
bldg_door_28190.glb https://cdn.3dassets.dev/assets/28190/v1/model.glb
bldg_tank_28202.glb https://cdn.3dassets.dev/assets/28202/v1/model.glb
bldg_ahu_28201.glb https://cdn.3dassets.dev/assets/28201/v1/model.glb
bldg_hut_28200.glb https://cdn.3dassets.dev/assets/28200/v1/model.glb
tower_mint_0.glb https://cdn.mint.gg/owned-artifacts/3813934feb63127fbfd85f8a1fa064a7411cea0307b5ded2b934db55f7f2dc6f
tower_mint_1.glb https://cdn.mint.gg/owned-artifacts/344966f3f7e93949ec04f2784ab0794af65a7be9d2b60511ea62427061bbccae
LIST
