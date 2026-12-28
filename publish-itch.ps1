# data\map.json and data\buildings.json are already in the project
if (-not (Test-Path data\map.json)) { Write-Host "data\map.json yoxdur" -ForegroundColor Red; exit 1 }
Remove-Item ..\baku-taxi-itch.zip -ErrorAction SilentlyContinue
tar -a -c -f ..\baku-taxi-itch.zip index.html src lib assets data
Write-Host "ZIP yaradildi: ..\baku-taxi-itch.zip" -ForegroundColor Green
