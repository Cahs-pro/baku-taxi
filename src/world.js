import*as T from'../lib/three.module.min.js';
async function loadMap(){
const ok=j=>j.elements?.some(e=>e.type==='node')&&j.elements.some(e=>e.type==='way');
try{const r=await fetch('data/map.json');if(r.ok)return await r.json()}catch{}
let cache;try{cache=await caches.open('bakutaxi-map');const r=await cache.match('map');if(r)return await r.json()}catch{}
const q='[out:json][timeout:90];node(40.33,49.88,40.45,50.02)["railway"~"station|subway_entrance"][~"^name"~"Xalqlar"]->.s;.s out;(way(around.s:1300)["highway"];way(around.s:1300)["building"];);out geom;';
for(const url of['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'])try{
const r=await fetch(url,{method:'POST',body:new URLSearchParams({data:q})});if(!r.ok)continue;const j=await r.json();if(!ok(j))continue;
try{await cache.put('map',new Response(JSON.stringify(j)))}catch{}return j}catch{}
throw Error('Xəritə yüklənmədi. Bir dəqiqə sonra səhifəni yeniləyin.')}
export async function loadWorld(scene){
const els=(await loadMap()).elements,O=els.find(e=>e.type==='node'),k=111320*Math.cos(O.lat*Math.PI/180);
const P=p=>({x:-(p.lon-O.lon)*-k,z:-(p.lat-O.lat)*110540});
const buf=()=>({p:[],u:[],c:[]}),roads=buf(),walls=buf(),roofs=buf(),nodes=new Map(),grid=new Map(),lines=[];
const v=(b,x,y,z,u=0,w=0,c)=>{b.p.push(x,y,z);b.u.push(u,w);if(c)b.c.push(c.r,c.g,c.b)};
const tri=(b,a,d,e,c)=>{for(const q of[a,d,e])v(b,q[0],q[1],q[2],q[3],q[4],c)};
const node=p=>{const id=p.lat+','+p.lon;if(!nodes.has(id))nodes.set(id,{...P(p),e:[]});return nodes.get(id)};
const label=(text,x,y,z)=>{const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.fillStyle='#14181c';g.fillRect(0,0,512,64);g.fillStyle='#fff';g.font='30px Arial';g.textAlign='center';g.fillText(text,256,43,500);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.position.set(x,y,z);s.scale.set(20,2.5,1);scene.add(s)};
for(const e of els){if(e.type!=='way'||!e.geometry)continue;const t=e.tags||{},pts=e.geometry.map(P);
if(t.highway){const foot=/foot|path|steps|pedestrian|cycle|corridor|platform|proposed|construction/.test(t.highway);
const w=foot?2:+t.width||(t.lanes?t.lanes*3.3:/primary|trunk/.test(t.highway)?14:/secondary|tertiary/.test(t.highway)?10:6),y=foot?.03:.05+w/1000,c=new T.Color(foot?'#8a857c':'#3b3d40');
pts.forEach((b,i)=>{for(let j=0;j<10;j++){const a0=j*.628,a1=a0+.628;tri(roads,[b.x,y,b.z],[b.x+Math.cos(a1)*w/2,y,b.z+Math.sin(a1)*w/2],[b.x+Math.cos(a0)*w/2,y,b.z+Math.sin(a0)*w/2],c)}
if(!i)return;const a=pts[i-1],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l*w/2,nz=(b.x-a.x)/l*w/2;
const q=[[a.x+nx,y,a.z+nz],[b.x+nx,y,b.z+nz],[b.x-nx,y,b.z-nz],[a.x-nx,y,a.z-nz]];tri(roads,q[0],q[1],q[2],c);tri(roads,q[0],q[2],q[3],c);
if(foot)return;lines.push([a,b,w]);const A=node(e.geometry[i-1]),B=node(e.geometry[i]),one=t.oneway==='yes'||t.junction==='roundabout';
if(t.oneway!=='-1')A.e.push([B,l,t.name]);if(!one)B.e.push([A,l,t.name])})}
else if(t.building&&pts.length>3){pts.pop();const h=+parseFloat(t.height)||(t['building:levels']||(/apartments|residential|yes/.test(t.building)?2+e.id%5:2))*3,c=new T.Color(['#d9c6a3','#c9b08c','#e4d8c4','#b9a893','#cfa98a','#bfc3c0'][e.id%6]);
pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b.x-a.x,b.z-a.z),u=Math.max(1,Math.round(l/3.2)),q=[[a.x,0,a.z,0,0],[b.x,0,b.z,u,0],[b.x,h,b.z,u,h/3],[a.x,h,a.z,0,h/3]];
tri(walls,q[0],q[1],q[2],c);tri(walls,q[0],q[2],q[3],c);
for(let gx=Math.floor((Math.min(a.x,b.x)-3)/20);gx<=(Math.max(a.x,b.x)+3)/20;gx++)for(let gz=Math.floor((Math.min(a.z,b.z)-3)/20);gz<=(Math.max(a.z,b.z)+3)/20;gz++){const id=gx+','+gz;if(!grid.has(id))grid.set(id,[]);grid.get(id).push([a,b])}});
for(const f of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p.x,p.z)),[]))tri(roofs,...f.map(i=>[pts[i].x,h,pts[i].z]),c.clone().multiplyScalar(.65));
if(t.name)label(t.name,pts[0].x,h+3,pts[0].z)}}
const win=document.createElement('canvas');win.width=win.height=64;const g=win.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#48596b';g.fillRect(16,14,32,34);g.fillStyle='#eee';g.fillRect(31,14,2,34);g.fillStyle='#777';g.fillRect(10,48,44,5);
const wt=new T.CanvasTexture(win);wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.colorSpace=T.SRGBColorSpace;
for(const[b,map]of[[roads],[walls,wt],[roofs]]){const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(b.p,3));G.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));G.setAttribute('color',new T.Float32BufferAttribute(b.c,3));G.computeVertexNormals();const m=new T.Mesh(G,new T.MeshLambertMaterial({vertexColors:true,map:map||null,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m)}
label('Ⓜ Xalqlar Dostluğu',0,6,0);
return{nodes:[...nodes.values()],grid,lines}}
export function route(a,b){const open=new Set([a]),g=new Map([[a,0]]),from=new Map(),h=n=>Math.hypot(n.x-b.x,n.z-b.z);
while(open.size){let n,best=1e9;for(const o of open){const f=g.get(o)+h(o);if(f<best){best=f;n=o}}
if(n===b){const p=[[b]];let c=b;while(from.has(c)){const[q,name]=from.get(c);p.unshift([q,name]);c=q}return{path:p,len:g.get(b)}}
open.delete(n);for(const[m,l,name]of n.e){const d=g.get(n)+l;if(d<(g.get(m)??1e9)){g.set(m,d);from.set(m,[n,name]);open.add(m)}}}}
