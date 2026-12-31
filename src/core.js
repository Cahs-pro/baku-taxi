export const direction=t=>{const o=t.oneway;if(o==='-1'||o==='reverse')return-1;if(['yes','true','1'].includes(o))return 1;if(['no','false','0'].includes(o))return 0;return /roundabout|circular/.test(t.junction)||t.highway==='motorway'?1:0};
export function route(a,b){const g=new Map([[a,0]]),from=new Map(),done=new Set(),heap=[[0,a]],h=n=>Math.hypot(n.x-b.x,n.z-b.z);
const push=x=>{let i=heap.push(x)-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p}heap[i]=x};
const pop=()=>{const top=heap[0],x=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=x[0])break;heap[i]=heap[c];i=c}heap[i]=x}return top};
while(heap.length){const n=pop()[1];if(n===b){const path=[[b]];for(let c=b;from.has(c);){const[q,name]=from.get(c);path.unshift([q,name]);c=q}return{path,len:g.get(b)}}
if(done.has(n))continue;done.add(n);for(const[m,l,name]of n.e){const d=g.get(n)+l;if(d<(g.get(m)??Infinity)){g.set(m,d);from.set(m,[n,name]);done.delete(m);push([d+h(m),m])}}}return null}
// largest strongly connected part: every node in it can legally reach every other
export function mainRoads(nodes){const rev=new Map(nodes.map(n=>[n,[]]));for(const n of nodes)for(const[m]of n.e)rev.get(m).push(n);
const reach=(s,next)=>{const seen=new Set([s]),st=[s];while(st.length)for(const m of next(st.pop()))if(!seen.has(m)){seen.add(m);st.push(m)}return seen};
let best=[];const done=new Set();for(const s of nodes){if(done.has(s))continue;const f=reach(s,n=>n.e.map(e=>e[0])),b=reach(s,n=>rev.get(n)),c=[...f].filter(n=>b.has(n));for(const n of c)done.add(n);if(c.length>best.length)best=c;if(best.length>nodes.length/2)break}return best}
export function parseSave(text){const s={v:1,money:0,trips:0,km:0};try{const j=JSON.parse(text);for(const k of['money','trips','km'])if(Number.isFinite(j?.[k])&&j[k]>=0&&j[k]<1e9)s[k]=k==='trips'?Math.floor(j[k]):j[k];if(Array.isArray(j?.cars))s.cars=j.cars.filter(c=>typeof c==='string');if(typeof j?.car==='string')s.car=j.car;const g=j?.garage,hex=/^#[0-9a-f]{6}$/i;if(g&&[g.paint,g.hub,g.sign].every(c=>hex.test(c)))s.garage={paint:g.paint,hub:g.hub,sign:g.sign,damage:0}}catch{}return s}
export const TTL=7*864e5;
const ok=j=>Array.isArray(j?.elements)&&j.elements.some(e=>e.type==='way'&&e.tags?.highway&&Array.isArray(e.geometry));
export async function loadMap(wait=1000){let cache,old,q;
try{cache=await caches.open('bakutaxi-v6');const r=await cache.match('map');if(r){old=await r.json();if(ok(old.data)&&Date.now()-old.at<TTL)return old.data}}catch{}
const get=async(url,o)=>{for(let i=0;i<2;i++){try{const r=await fetch(url,{...o,signal:AbortSignal.timeout(50000)});if(r.status===404)return;const j=await r.json();if(r.ok&&ok(j))return j;q=j.q||q}catch{}if(!i)await new Promise(s=>setTimeout(s,wait))}};
let data=await get('data/map.json')||await get('api/map');
if(!data&&q)for(const u of['https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'])data||=await get(u,{method:'POST',body:new URLSearchParams({data:q})});
if(data){try{await cache.put('map',new Response(JSON.stringify({at:Date.now(),data})))}catch{}return data}
if(ok(old?.data))return old.data;
throw Error(globalThis.navigator?.onLine===false?'İnternet yoxdur və saxlanmış xəritə yoxdur.':'Xəritə yüklənmədi (api/map və data/map.json əlçatan deyil).')}
export async function loadBuildings(){for(const u of['data/buildings.json','api/buildings'])try{const j=await(await fetch(u,{signal:AbortSignal.timeout(55000)})).json();if(Array.isArray(j.buildings))return j.buildings}catch{}return[]}
// add satellite footprints only where OpenStreetMap has no building
export function addBuildings(map,list){const box=g=>g.reduce((b,p)=>[Math.min(b[0],p.lat),Math.min(b[1],p.lon),Math.max(b[2],p.lat),Math.max(b[3],p.lon)],[90,180,-90,-180]);
const mid=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],has=(b,[a,o])=>a>=b[0]&&a<=b[2]&&o>=b[1]&&o<=b[3];
const road=[];for(const e of map.elements){const h=e.tags?.highway;if(e.type==='way'&&h&&!/foot|path|steps|pedestrian|cycle|corridor|platform/.test(h))for(let i=1;i<e.geometry.length;i++)road.push([e.geometry[i-1],e.geometry[i]])}
const side=(a,b,c)=>(b.lon-a.lon)*(c.lat-a.lat)-(b.lat-a.lat)*(c.lon-a.lon),onRoad=g=>g.some((a,i)=>{const b=g.at(i-1);return road.some(([c,d])=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)});
const known=map.elements.filter(e=>e.type==='way'&&e.tags?.building&&e.geometry).map(e=>box(e.geometry)),extra=[];
list.forEach(([h,...c],i)=>{const g=[];for(let k=0;k+1<c.length;k+=2)g.push({lon:c[k],lat:c[k+1]});if(g.length<3)return;const b=box(g);if(onRoad(g)||known.some(k=>has(k,mid(b))||has(b,mid(k))))return;
extra.push({type:'way',id:1e6+i,tags:{building:'yes',...(h?{height:String(h)}:{})},geometry:[...g,g[0]]})});
return{elements:[...map.elements,...extra]}}
