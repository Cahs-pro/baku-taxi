# Bakı Taksi (sınaq versiyası)
Vercel: repo-nu olduğu kimi deploy edin. api/map.js xəritəni OpenStreetMap-dən server tərəfdə yükləyir.
CrazyGames və GitHub Pages üçün: saytınızda /api/map açın, nəticəni data/map.json kimi saxlayıb repo-ya əlavə edin.
Testlər: node tests/test.mjs və python3 tests/browser.py (Playwright).
CrazyGames: göndərmə formasında Progress Save (Data module) seçilməlidir.
Rate limit: api/map üçün Vercel Firewall qaydası əlavə edin (kodda yoxdur).
GitHub Pages və CrazyGames: data/map.json olmadan xəritə yüklənmir.
Xəritə © OpenStreetMap contributors (ODbL). 3D modellər: KayKit City Builder Bits, CC0. Three.js: MIT.
3D səslər: Kenney Starter Kit Racing, CC0.

## itch.io
Deploy to Vercel, run .\publish-itch.ps1, upload ..\baku-taxi-itch.zip as an HTML game.
AI chat: set GEMINI_API_KEY in Vercel (free key from Google AI Studio).
Buildings: Microsoft Global ML Building Footprints, ODbL.
