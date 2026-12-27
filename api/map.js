const q='[out:json][timeout:50][bbox:40.3952,49.9377,40.4052,49.9519];(way["highway"];way["building"];way["leisure"];way["landuse"];way["amenity"];way["natural"];relation["leisure"];relation["building"];relation["amenity"="school"];node["natural"="tree"];node["shop"];node["highway"="bus_stop"];node["highway"="traffic_signals"];way["railway"];node["railway"="subway_entrance"];);out geom;';
let pending;
async function load(){for(const url of['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'])try{
const r=await fetch(url,{method:'POST',headers:{'User-Agent':'BakuTaxiGame/1.0 (+https://baku-taxi.vercel.app)','Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:AbortSignal.timeout(15000)});
if(!r.ok)continue;const j=await r.json();if(Array.isArray(j.elements)&&j.elements.length)return j}catch(e){console.error(url,e.name)}}
module.exports=async(req,res)=>{if(req.method!=='GET'&&req.method!=='HEAD'){res.setHeader('Allow','GET, HEAD');return res.status(405).json({error:'Method not allowed'})}
if((req.url||'').includes('?'))return res.status(400).json({error:'Parameters are not supported'});
pending||=load().finally(()=>pending=null);const j=await pending;
if(!j){res.setHeader('Cache-Control','no-store');return res.status(502).json({error:'Map service unavailable',q})}
res.setHeader('Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');res.status(200).json(j)};
module.exports.config={maxDuration:60};
