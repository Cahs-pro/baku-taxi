// real building outlines: Microsoft Global ML Building Footprints (ODbL), cropped to the game area
const zlib=require('zlib'),readline=require('readline'),{Readable}=require('stream');
const INDEX=process.env.BUILDINGS_INDEX||'https://bfppub.blob.core.windows.net/%24web/2026-11-12/dataset-links.csv';
const BOX={s:40.3842,w:49.9224,n:40.4162,e:49.9672};
function quadkey(lat,lon,z=9){const x=Math.floor((lon+180)/360*2**z),s=Math.sin(lat*Math.PI/180),y=Math.floor((.5-Math.log((1+s)/(1-s))/(4*Math.PI))*2**z);let k='';for(let i=z;i>0;i--){const m=1<<(i-1);k+=(x&m?1:0)+(y&m?2:0)}return k}
function pick(line){const f=JSON.parse(line),c=f.geometry.coordinates[0],[lon,lat]=c[0];if(lat<BOX.s||lat>BOX.n||lon<BOX.w||lon>BOX.e)return;const h=f.properties?.height;return[h>0?Math.round(h):0,...c.slice(0,-1).flat().map(v=>+v.toFixed(6))]}
module.exports=async(req,res)=>{if(req.method!=='GET')return res.status(405).end();try{
const[head,...rows]=(await(await fetch(INDEX)).text()).split(/\r?\n/),cols=head.split(','),qk=quadkey((BOX.s+BOX.n)/2,(BOX.w+BOX.e)/2);
const urls=rows.map(r=>r.split(',')).filter(r=>r[cols.indexOf('QuadKey')]===qk).map(r=>r[cols.indexOf('Url')]);if(!urls.length)throw Error('no tile '+qk);
const buildings=[];for(const url of urls){const r=await fetch(url);if(!r.ok)throw Error('tile '+r.status);
for await(const line of readline.createInterface({input:Readable.fromWeb(r.body).pipe(zlib.createGunzip()),crlfDelay:Infinity})){const b=line&&pick(line);if(b)buildings.push(b)}}
res.setHeader('Cache-Control','public, s-maxage=604800');res.status(200).json({buildings})}catch(e){console.error(e);res.status(502).json({error:'Building data unavailable'})}};
Object.assign(module.exports,{quadkey,pick,config:{maxDuration:60}});
