$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
New-Item -ItemType Directory data -Force | Out-Null

$q = [regex]::Match((Get-Content api\map.js -Raw), "const q='([^']+)'").Groups[1].Value
$ok = $false
foreach ($url in "https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter") {
    try {
        Write-Host "Xerite yuklenir: $url"
        Invoke-WebRequest $url -Method Post -Body @{ data = $q } -UserAgent "BakuTaxiGame/1.0" -OutFile data\map.tmp -TimeoutSec 90 -UseBasicParsing
        if (Select-String -Path data\map.tmp -Pattern '"highway"' -Quiet) {
            Move-Item data\map.tmp data\map.json -Force
            $ok = $true
            break
        }
    } catch { Write-Host "Alinmadi: $($_.Exception.Message)" }
}
if (-not $ok) { Write-Host "XERITE YUKLENMEDI, ZIP yaradilmadi" -ForegroundColor Red; exit 1 }

try {
    Invoke-WebRequest "https://baku-taxi.vercel.app/api/buildings" -OutFile data\buildings.json -TimeoutSec 90 -UseBasicParsing
} catch { Write-Host "DIQQET: real binalar yuklenmedi: $($_.Exception.Message)" -ForegroundColor Yellow }

# oyun evvelce hazir fayllari oxusun
$core = "$PWD\src\core.js"
$t = [IO.File]::ReadAllText($core)
$t = $t.Replace("await get('api/map')||await get('data/map.json')", "await get('data/map.json')||await get('api/map')")
$t = $t.Replace("['api/buildings','data/buildings.json']", "['data/buildings.json','api/buildings']")
[IO.File]::WriteAllText($core, $t)

Remove-Item ..\baku-taxi-itch.zip -ErrorAction SilentlyContinue
tar -a -c -f ..\baku-taxi-itch.zip index.html src lib assets data
Write-Host "ZIP yaradildi: ..\baku-taxi-itch.zip" -ForegroundColor Green