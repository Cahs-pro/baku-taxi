$ErrorActionPreference = "Stop"; $ProgressPreference = "SilentlyContinue"
$q = [regex]::Match((Get-Content api\map.js -Raw), "const q='([^']+)'").Groups[1].Value -replace 'timeout:\d+', 'timeout:180'
$ok = $false
foreach ($url in "https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter") {
  try { Write-Host "Yuklenir: $url"
    Invoke-WebRequest $url -Method Post -Body @{ data = $q } -UserAgent "BakuTaxiGame/1.0" -OutFile data\map.tmp -TimeoutSec 240 -UseBasicParsing
    if ((Get-Item data\map.tmp).Length -gt 2MB -and (Select-String data\map.tmp -Pattern '"highway"' -Quiet)) { Move-Item data\map.tmp data\map.json -Force; $ok = $true; break }
  } catch { Write-Host $_.Exception.Message }
}
if (-not $ok) { Write-Host "XERITE YUKLENMEDI" -ForegroundColor Red; exit 1 }
Invoke-WebRequest "https://baku-taxi.vercel.app/api/buildings" -OutFile data\buildings.tmp -TimeoutSec 90 -UseBasicParsing
Move-Item data\buildings.tmp data\buildings.json -Force
Write-Host "Hazirdir" -ForegroundColor Green
