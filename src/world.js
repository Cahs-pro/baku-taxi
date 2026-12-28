import*as T from'../lib/three.module.min.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
import{fill}from'./city.js';
import{loadBuildings,addBuildings,loadMap,direction,mainRoads}from'./core.js';
export{route}from'./core.js';
export async function loadWorld(scene){
const base=await loadMap(),extra=await loadBuildings(),els=addBuildings(base,extra).elements,O={lat:40.4002,lon:49.9448},k=111320*Math.cos(O.lat*Math.PI/180),UP=new T.Vector3(0,1,0);
const P=p=>({x:(p.lon-O.lon)*k,z:-(p.lat-O.lat)*110540}),inside=p=>Math.abs(p.x)<620&&Math.abs(p.z)<580;
const buf=()=>({p:[],u:[],c:[]}),roads=buf(),walls=buf(),roofs=buf(),ground=buf(),nodes=new Map(),grid=new Map(),lines=[],areas=[],builds=[],paths=[],places=[];
const v=(b,x,y,z,u=0,w=0,c)=>{b.p.push(x,y,z);b.u.push(u,w);b.c.push(c.r,c.g,c.b)};
const tri=(b,a,d,e,c)=>{for(const q of[a,d,e])v(b,q[0],q[1],q[2],q[3],q[4],c)};
const flat=(b,pts,y,c)=>{for(const f of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p.x,p.z)),[]))tri(b,...f.map(i=>[pts[i].x,y,pts[i].z]),c)};
const node=p=>{const id=p.lat+','+p.lon;if(!nodes.has(id))nodes.set(id,{...P(p),e:[]});return nodes.get(id)};
const M4=(x,y,z,r,sx,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(UP,r),new T.Vector3(sx,sy,sz));
const mesh=(geo,col,x,y,z)=>{const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col}));m.position.set(x,y,z);scene.add(m)};
const label=(text,x,y,z)=>{places.push([text,x,z]);const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.fillStyle='#14181c';g.fillRect(0,0,512,64);g.fillStyle='#fff';g.font='30px Arial';g.textAlign='center';g.fillText(text,256,43,500);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.position.set(x,y,z);s.scale.set(14,1.75,1);scene.add(s)};
const load=async name=>{try{const g=(await new GLTFLoader().loadAsync(`assets/city/${name}.gltf`)).scene;g.updateMatrixWorld(true);let o;g.traverse(n=>{if(n.isMesh&&!o)o=n});const geo=o.geometry.clone().applyMatrix4(o.matrixWorld);geo.computeBoundingBox();const bb=geo.boundingBox,s=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3());geo.translate(-c.x,-bb.min.y,-c.z);return{geo,s,mat:new T.MeshLambertMaterial({map:o.material.map}),list:[]}}catch(e){console.warn(name,e);return{missing:true,list:[]}}};
const models=await Promise.all([...'ABCDEFGH'].map(n=>load(`building_${n}_withoutBase`))),[lamp,bench,bush]=await Promise.all(['streetlight','bench','bush'].map(load));
const trees=[],shops=els.filter(e=>e.type==='node'&&e.tags?.shop).map(P);
function place(pts,t,h,id){if(models.some(m=>m.missing))return false;let best=0,ux=1,uz=0,area=0;pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b.x-a.x,b.z-a.z);area+=a.x*b.z-b.x*a.z;if(l>best){best=l;ux=(b.x-a.x)/l;uz=(b.z-a.z)/l}});
const U=pts.map(p=>p.x*ux+p.z*uz),V=pts.map(p=>p.z*ux-p.x*uz),W=Math.max(...U)-Math.min(...U),D=Math.max(...V)-Math.min(...V),u=Math.max(...U)-W/2,v=Math.max(...V)-D/2;
if(Math.abs(area)/2<W*D*.75)return false;
const shop=t.shop||/retail|commercial|supermarket|kiosk/.test(t.building)||shops.some(p=>Math.abs(p.x*ux+p.z*uz-u)<W/2&&Math.abs(p.z*ux-p.x*uz-v)<D/2);
const alongU=W>=D,long=Math.max(W,D),short=Math.min(W,D),n=Math.min(12,Math.max(1,Math.round(long/short))),rot=Math.atan2(-uz,ux)+(alongU?0:Math.PI/2);
for(let i=0;i<n;i++){const o=-long/2+(i+.5)*long/n,a=u+(alongU?o:0),b=v+(alongU?0:o),M=models[shop?(id+i)%3:3+(id+i)%5];
M.list.push(new T.Matrix4().compose(new T.Vector3(a*ux-b*uz,0,a*uz+b*ux),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot),new T.Vector3(long/n/M.s.x,h/M.s.y,short/M.s.z)))}
return true}

for(const e of els){const t=e.tags||{};if(e.type!=='way'||!t.highway||!e.geometry)continue;
const foot=/foot|path|steps|pedestrian|cycle|corridor|platform|proposed|construction/.test(t.highway),main=/primary|trunk|secondary|tertiary/.test(t.highway);
const w=foot?2.2:+t.width||(t.lanes?t.lanes*3.3:/primary|trunk/.test(t.highway)?14:main?10:t.highway==='service'?4.5:6.5),y=foot?.04:.06+w/1000,c=new T.Color(foot?'#b9b1a2':'#3b3d40'),pts=e.geometry.map(P);
for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(!inside(a)&&!inside(b))continue;
const l=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l,nx=-dz*w/2,nz=dx*w/2;
for(const p of[a,b])for(let j=0;j<8;j++){const a0=j*Math.PI/4,a1=a0+Math.PI/4;tri(roads,[p.x,y,p.z],[p.x+Math.cos(a1)*w/2,y,p.z+Math.sin(a1)*w/2],[p.x+Math.cos(a0)*w/2,y,p.z+Math.sin(a0)*w/2],c)}
const q=[[a.x+nx,y,a.z+nz],[b.x+nx,y,b.z+nz],[b.x-nx,y,b.z-nz],[a.x-nx,y,a.z-nz]];tri(roads,q[0],q[1],q[2],c);tri(roads,q[0],q[2],q[3],c);
if(!foot){const quad=(d0,d1,half,yy,col)=>{const p=(d,o)=>[a.x+dx*d-dz*o,yy,a.z+dz*d+dx*o];tri(roads,p(d0,-half),p(d1,-half),p(d1,half),col);tri(roads,p(d0,-half),p(d1,half),p(d0,half),col)};
if(t.highway!=='service')quad(0,l,w/2+2,.035,new T.Color('#a8a296'));
if(w>=6)for(let d=3;d+3<l;d+=7)quad(d,d+3,.08,y+.004,new T.Color('#e8e6de'))}
if(foot){paths.push([a,b,w]);continue}lines.push([a,b,w]);const A=node(e.geometry[i-1]),B=node(e.geometry[i]);
const d=direction(t);if(d>=0)A.e.push([B,l,t.name,w]);if(d<=0)B.e.push([A,l,t.name,w]);
if(main||t.highway==='residential')for(let d=18;d<l;d+=36)lamp.list.push([a.x+dx*d+nx*1.3,a.z+dz*d+nz*1.3,Math.atan2(-nx,-nz)])}}
const onRoad=(x,z,m)=>lines.some(([a,b,w])=>{const dx=b.x-a.x,dz=b.z-a.z,t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<w/2+m});
const polys=[];for(const e of els){const t=e.tags||{};if(t.highway)continue;
for(const g of e.type==='way'?[e.geometry]:(e.members||[]).filter(m=>m.role==='outer').map(m=>m.geometry))if(g?.length>3&&g[0].lat===g.at(-1).lat&&g[0].lon===g.at(-1).lon){const pts=g.slice(1).map(P);if(pts.some(inside))polys.push({t,pts,id:e.id})}}
const schools=polys.filter(p=>p.t.amenity==='school'&&!p.t.building);
const within=(p,pts)=>{let r=false;pts.forEach((a,i)=>{const b=pts.at(i-1);if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)r=!r});return r};
for(const{t,pts,id}of polys){const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),x0=Math.min(...xs),z0=Math.min(...zs),dx=Math.max(...xs)-x0,dz=Math.max(...zs)-z0,cx=x0+dx/2,cz=z0+dz/2;
if(t.building){const school=t.building==='school'||t.amenity==='school'||schools.some(s=>within({x:cx,z:cz},s.pts)),stand=/grandstand|stadium/.test(t.building)||t.leisure==='stadium';
const h=+parseFloat(t.height)||(stand?10:(t['building:levels']||(school?3:/apartments|residential|yes/.test(t.building)?2+id%5:2))*3);
const c=new T.Color(stand?'#a9423a':school?'#e3b95c':['#d9c6a3','#c9b08c','#e4d8c4','#b9a893','#cfa98a','#bfc3c0'][id%6]);
const done=!school&&!stand&&!!(t.shop||/retail|commercial|kiosk|supermarket/.test(t.building))&&place(pts,t,h,id);
pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],u=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/3.2)),q=[[a.x,0,a.z,0,0],[b.x,0,b.z,u,0],[b.x,h,b.z,u,h/3],[a.x,h,a.z,0,h/3]];
if(!done){tri(walls,q[0],q[1],q[2],c);tri(walls,q[0],q[2],q[3],c)}
for(let gx=Math.floor((Math.min(a.x,b.x)-3)/20);gx<=(Math.max(a.x,b.x)+3)/20;gx++)for(let gz=Math.floor((Math.min(a.z,b.z)-3)/20);gz<=(Math.max(a.z,b.z)+3)/20;gz++){const key=gx+','+gz;if(!grid.has(key))grid.set(key,[]);grid.get(key).push([a,b])}});
if(!done)flat(roofs,pts,h,c.clone().multiplyScalar(.65));
areas.push([pts,'#6b6459']);if(!school&&!stand)builds.push({pts,h});if(school)label('Məktəb '+(t.name||''),cx,h+2,cz);else if(t.name)label(t.name,cx,h+2,cz);continue}
const green=/park|garden|playground/.test(t.leisure)||/grass|forest|recreation_ground|meadow/.test(t.landuse)||/wood|grassland|scrub/.test(t.natural),pitch=/pitch|track/.test(t.leisure);
const col=pitch?'#3f8f4a':green?'#6fa35c':t.leisure==='stadium'?'#9a9488':t.amenity==='school'||t.amenity==='kindergarten'?'#d8c38f':t.amenity==='parking'?'#77777a':t.natural==='water'||t.leisure==='swimming_pool'?'#4f8fc4':null;
if(!col)continue;flat(ground,pts,pitch?.03:green?.022:.012,new T.Color(col));areas.push([pts,col]);
if(t.name)label(t.name,cx,t.leisure==='stadium'?16:5,cz);
if(pitch){const l=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(p.x,.05,p.z))),new T.LineBasicMaterial({color:'#fff'}));scene.add(l);
if(dx*dz>5000)for(const p of[[x0-6,z0-6],[x0+dx+6,z0-6],[x0-6,z0+dz+6],[x0+dx+6,z0+dz+6]]){mesh(new T.CylinderGeometry(.3,.5,26),'#bbb',p[0],13,p[1]);mesh(new T.BoxGeometry(4,2,1),'#fff8d0',p[0],26,p[1])}}
if(green&&dx*dz>2500&&within({x:cx,z:cz},pts)&&!onRoad(cx,cz,7)){mesh(new T.CylinderGeometry(4,4.3,.6,28),'#cfc8b8',cx,.3,cz);mesh(new T.CylinderGeometry(3.5,3.5,.1,28),'#4aa3d8',cx,.63,cz);mesh(new T.CylinderGeometry(.3,.6,2.2,10),'#cfc8b8',cx,1.4,cz);mesh(new T.SphereGeometry(.7,10,8),'#bfe6ff',cx,2.8,cz);
for(let k=0;k<36;k++){const a=k*Math.PI/18;mesh(new T.IcosahedronGeometry(.35),['#e0457b','#ffd23f','#d7263d'][k%3],cx+Math.cos(a)*6,.3,cz+Math.sin(a)*6);if(k%9===0)bench.list.push([cx+Math.cos(a)*8,cz+Math.sin(a)*8,-a-Math.PI/2])}}
if(green)for(let i=0,n=Math.min(220,dx*dz/110);i<n;i++){const p={x:x0+Math.random()*dx,z:z0+Math.random()*dz};if(!within(p,pts)||onRoad(p.x,p.z,2)||Math.hypot(p.x-cx,p.z-cz)<9)continue;
if(i%12===0)bench.list.push([p.x,p.z,i]);else if(i%5===0)bush.list.push([p.x,p.z,i]);else trees.push(p)}}
for(const e of els)if(e.type==='node'){const p=P(e),t=e.tags||{};if(!inside(p))continue;
if(t.natural==='tree')trees.push(p);
if(t.highway==='bus_stop'){mesh(new T.BoxGeometry(3.5,.15,1.6),'#2867a8',p.x,2.6,p.z);mesh(new T.BoxGeometry(3.3,2.4,.1),'#8fb4c8',p.x,1.3,p.z-.7);label('Avtobus dayanacağı',p.x,3.6,p.z)}
if(t.railway==='subway_entrance'){mesh(new T.BoxGeometry(6,.4,4.4),'#b3232b',p.x,3.1,p.z);for(const d of[-2.7,2.7])mesh(new T.BoxGeometry(.35,3,3.8),'#e8e2d5',p.x+d,1.5,p.z);label('Ⓜ Metro',p.x,5,p.z)}}
for(const e of els)if(e.type==='way'&&e.tags?.railway&&!e.tags.tunnel&&e.geometry)for(let i=1;i<e.geometry.length;i++)paths.push([P(e.geometry[i-1]),P(e.geometry[i]),8]);
const zone=p=>/residential|commercial|retail/.test(p.t.landuse);
for(const c of extra.length?[]:fill({roads:[...lines,...paths],blockers:polys.filter(p=>!zone(p)).map(p=>p.pts),shopZones:polys.filter(p=>/commercial|retail/.test(p.t.landuse)).map(p=>p.pts)})){
const M=models[c.shop?c.seed%3:3+c.seed%5];if(M.missing)continue;M.list.push(M4(c.x,0,c.z,c.rot,c.w/M.s.x,c.h/M.s.y,c.d/M.s.z));
const cos=Math.cos(c.rot),sin=Math.sin(c.rot),pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>({x:c.x+cos*u*c.w/2+sin*v*c.d/2,z:c.z-sin*u*c.w/2+cos*v*c.d/2}));
areas.push([pts,'#6b6459']);pts.forEach((a,i)=>{const b=pts[(i+1)%4];
for(let gx=Math.floor((Math.min(a.x,b.x)-3)/20);gx<=(Math.max(a.x,b.x)+3)/20;gx++)for(let gz=Math.floor((Math.min(a.z,b.z)-3)/20);gz<=(Math.max(a.z,b.z)+3)/20;gz++){const key=gx+','+gz;if(!grid.has(key))grid.set(key,[]);grid.get(key).push([a,b])}})}
const inst=(geo,mat,list)=>{const I=new T.InstancedMesh(geo,mat,list.length);list.forEach((m,i)=>I.setMatrixAt(i,m));scene.add(I)};
for(const M of models)if(!M.missing)inst(M.geo,M.mat,M.list);
for(const M of[lamp,bench,bush])if(!M.missing)inst(M.geo,M.mat,M.list.filter(([x,z])=>!onRoad(x,z,.3)).map(([x,z,r])=>M4(x,0,z,r,5)));
inst(new T.CylinderGeometry(.18,.25,2.4,6),new T.MeshLambertMaterial({color:'#6b4a2f'}),trees.map(p=>M4(p.x,1.2,p.z,0,1)));
inst(new T.IcosahedronGeometry(1.7,1),new T.MeshLambertMaterial({color:'#4f8a3c',flatShading:true}),trees.map((p,i)=>M4(p.x,3.4,p.z,i,.8+i%5*.12)));
// sandstone facade, two floors by two bays; "lit" marks the windows that glow at night
const paint=night=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
r(night?'#000':'#f1ece0',0,0,256,256);if(!night)for(let k=0;k<700;k++)r(k%2?'#0000000d':'#ffffff30',k*97%256,k*61%256,14,6);
for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=i*128+34,y=j*128+22;
if(night)r((i+j*3)%3?'#000':'#fff',x,y,60,76);else{r('#8d8575',x-6,y-8,72,90);r('#2f4256',x,y,60,76);r('#6f8aa3',x+4,y+4,24,32);r('#ddd6c8',x+28,y,4,76);r('#ddd6c8',x,y+38,60,3);
if(i===j){r('#5b5650',x-16,y+82,92,7);for(let b=0;b<12;b++)r('#4a4640',x-14+b*8,y+56,3,27);r('#4a4640',x-16,y+54,92,4)}r('#cfc6b2',i*128,j*128+116,128,10)}}
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.5,.5);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const wt=paint(false),lit=paint(true);let windows;
for(const[b,map]of[[ground],[roads],[walls,wt],[roofs]]){const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(b.p,3));G.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));G.setAttribute('color',new T.Float32BufferAttribute(b.c,3));G.computeVertexNormals();const m=new T.Mesh(G,new T.MeshLambertMaterial({vertexColors:true,map:map||null,side:T.DoubleSide}));if(map){m.material.emissiveMap=lit;m.material.emissive.set('#ffc46b');m.material.emissiveIntensity=0;windows=m.material}m.receiveShadow=true;scene.add(m)}
const all=[...nodes.values()];return{nodes:all,core:mainRoads(all),builds,windows,places,lamps:lamp.list.filter(([x,z])=>!onRoad(x,z,.3)),lampH:(lamp.s?.y||1)*5,signals:els.filter(e=>e.tags?.highway==='traffic_signals').map(P),grid,lines,areas}}
