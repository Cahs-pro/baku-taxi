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
export function parseSave(text){const s={v:1,money:0,trips:0,km:0};try{const j=JSON.parse(text);for(const k of['money','trips','km'])if(Number.isFinite(j?.[k])&&j[k]>=0&&j[k]<1e9)s[k]=k==='trips'?Math.floor(j[k]):j[k]}catch{}return s}
export const TTL=7*864e5;
const ok=j=>Array.isArray(j?.elements)&&j.elements.some(e=>e.type==='way'&&e.tags?.highway&&Array.isArray(e.geometry));
export async function loadMap(wait=1000){let cache,old,q;
try{cache=await caches.open('bakutaxi-v4');const r=await cache.match('map');if(r){old=await r.json();if(ok(old.data)&&Date.now()-old.at<TTL)return old.data}}catch{}
const get=async(url,o)=>{for(let i=0;i<2;i++){try{const r=await fetch(url,{...o,signal:AbortSignal.timeout(50000)});if(r.status===404)return;const j=await r.json();if(r.ok&&ok(j))return j;q=j.q||q}catch{}if(!i)await new Promise(s=>setTimeout(s,wait))}};
let data=await get('api/map')||await get('data/map.json');
if(!data&&q)for(const u of['https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'])data||=await get(u,{method:'POST',body:new URLSearchParams({data:q})});
if(data){try{await cache.put('map',new Response(JSON.stringify({at:Date.now(),data})))}catch{}return data}
if(ok(old?.data))return old.data;
throw Error(globalThis.navigator?.onLine===false?'İnternet yoxdur və saxlanmış xəritə yoxdur.':'Xəritə yüklənmədi (api/map və data/map.json əlçatan deyil).')}
