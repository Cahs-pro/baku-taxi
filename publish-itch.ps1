$site = "https://baku-taxi.vercel.app"
New-Item -ItemType Directory data -Force | Out-Null
Invoke-WebRequest "$site/api/map" -OutFile data\map.json -ErrorAction Stop
Invoke-WebRequest "$site/api/buildings" -OutFile data\buildings.json -ErrorAction Stop
tar -a -c -f ..\baku-taxi-itch.zip index.html src lib assets data
Write-Host "Hazirdir: ..\baku-taxi-itch.zip"
