const q='[out:json][timeout:50][bbox:40.3952,49.9377,40.4052,49.9519];(way["highway"];way["building"];way["leisure"];way["landuse"];way["amenity"];way["natural"];relation["leisure"];relation["building"];relation["amenity"="school"];node["natural"="tree"];node["shop"];node["highway"="bus_stop"];node["railway"="subway_entrance"];);out geom;';
module.exports=async(req,res)=>{const errors=[];
for(const url of['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'])try{
const r=await fetch(url,{method:'POST',headers:{'User-Agent':'BakuTaxiGame/1.0 (+https://baku-taxi.vercel.app)','Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:AbortSignal.timeout(18000)});
if(!r.ok){errors.push(new URL(url).host+' '+r.status);continue}const j=await r.json();if(!j.elements?.length)continue;
res.setHeader('Cache-Control','s-maxage=86400, stale-while-revalidate=604800');return res.status(200).json(j)}catch(e){errors.push(new URL(url).host+' '+e.name)}
res.status(502).json({errors,q})};
module.exports.config={maxDuration:60};
