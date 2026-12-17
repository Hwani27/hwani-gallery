# 지금 바로 쏴! — 외부 3D 모델 13개를 models/ext/ 에 내려받는다 (v98)
# 사용법: 저장소의 shoot-right-now 폴더에서 PowerShell 로
#   powershell -ExecutionPolicy Bypass -File tools\fetch-ext-models.ps1
# 끝나면 models\ext 의 .glb 13개를 커밋해 올린다.
$ErrorActionPreference = "Stop"
$dest = Join-Path $PSScriptRoot "..\models\ext"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$files = [ordered]@{
  "heli_3dassets_28246.glb"   = "https://cdn.3dassets.dev/assets/28246/v1/model.glb"
  "rifle_3dassets_28220.glb"  = "https://cdn.3dassets.dev/assets/28220/v1/model.glb"
  "bldg_shop_28204.glb"       = "https://cdn.3dassets.dev/assets/28204/v1/model.glb"
  "bldg_window_28193.glb"     = "https://cdn.3dassets.dev/assets/28193/v1/model.glb"
  "bldg_balcony_28203.glb"    = "https://cdn.3dassets.dev/assets/28203/v1/model.glb"
  "bldg_boarded_28194.glb"    = "https://cdn.3dassets.dev/assets/28194/v1/model.glb"
  "bldg_roller_28192.glb"     = "https://cdn.3dassets.dev/assets/28192/v1/model.glb"
  "bldg_door_28190.glb"       = "https://cdn.3dassets.dev/assets/28190/v1/model.glb"
  "bldg_tank_28202.glb"       = "https://cdn.3dassets.dev/assets/28202/v1/model.glb"
  "bldg_ahu_28201.glb"        = "https://cdn.3dassets.dev/assets/28201/v1/model.glb"
  "bldg_hut_28200.glb"        = "https://cdn.3dassets.dev/assets/28200/v1/model.glb"
  "tower_mint_0.glb"          = "https://cdn.mint.gg/owned-artifacts/3813934feb63127fbfd85f8a1fa064a7411cea0307b5ded2b934db55f7f2dc6f"
  "tower_mint_1.glb"          = "https://cdn.mint.gg/owned-artifacts/344966f3f7e93949ec04f2784ab0794af65a7be9d2b60511ea62427061bbccae"
}
$bad = 0
foreach ($name in $files.Keys) {
  $out = Join-Path $dest $name
  Invoke-WebRequest -Uri $files[$name] -OutFile $out -UseBasicParsing
  $head = [System.Text.Encoding]::ASCII.GetString([System.IO.File]::ReadAllBytes($out)[0..3])
  if ($head -ne "glTF") { Write-Host "확인 필요: $name 이 GLB 파일이 아닙니다"; $bad++ }
  else { Write-Host ("받음: {0} ({1:N0} KB)" -f $name, ((Get-Item $out).Length / 1KB)) }
}
if ($bad -eq 0) { Write-Host "13개 모두 받았습니다." } else { Write-Host "$bad 개 파일을 확인해 주세요." }
