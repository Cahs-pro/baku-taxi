import*as T from'../lib/three.module.min.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
// len: metres, flip: model faces backwards, price in manat
export const CARS={mondeo:{name:'Ford Mondeo',price:0},l2107:{r:0.3,name:'Lada 2107',len:4.15,flip:1,price:5},niva:{r:0.34,name:'Lada Niva',len:3.8,price:10},prius:{r:0.33,name:'Toyota Prius',len:4.6,price:20},vito:{r:0.33,name:'Mercedes Vito',len:5.2,price:25},sprinter:{r:0.35,name:'Mercedes Sprinter',len:5.9,price:30},sclass:{r:0.33,name:'Mercedes S-Class',len:5.1,flip:1,price:45},maybach:{r:0.36,name:'Maybach',len:5.4,price:80}};
const cache={};
export function loadCar(id){return cache[id]??=new GLTFLoader().loadAsync(`assets/garage/${id}.glb`).then(({scene})=>{const{len,flip}=CARS[id],turn=new T.Group(),root=new T.Group();turn.add(scene);
const size=new T.Box3().setFromObject(scene,true).getSize(new T.Vector3());turn.rotation.y=(size.x>size.z?Math.PI/2:0)+(flip?Math.PI:0);turn.scale.setScalar(len/Math.max(size.x,size.z));root.add(turn);
const b=new T.Box3().setFromObject(root,true),c=b.getCenter(new T.Vector3()),h=b.max.y-b.min.y,w=b.max.x-b.min.x;turn.position.set(-c.x,-b.min.y,-c.z);root.updateMatrixWorld(true);
// wheels are found by shape, not by name: a car's lowest points are the four tyre contact patches
const{r}=CARS[id],meshes=[];root.traverse(o=>o.isMesh&&meshes.push(o));const v=new T.Vector3(),touch=[[],[],[],[]];
for(const o of meshes){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.y<.3&&Math.abs(v.x)>w*.25&&Math.abs(v.z)>len*.15)touch[(v.z>0?0:2)+(v.x>0?0:1)].push([v.x,v.z,v.y])}}
const range=a=>a.reduce(([l,h],x)=>[Math.min(l,x),Math.max(h,x)],[1e9,-1e9]);
const hubs=touch.map(all=>{if(!all.length)return;const low=all.reduce((m,p)=>Math.min(m,p[2]),1e9),t=all.filter(p=>p[2]<low+.04);const[x0,x1]=range(t.map(p=>p[0])),[z0,z1]=range(t.map(p=>p[1]));return{y:low+r,x:(x0+x1)/2,z:(z0+z1)/2,half:(x1-x0)/2+.07}});
let wheels=[];if(hubs.every(Boolean)){const quads=[[],[],[],[]];
for(const o of meshes){const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),p=g.attributes.position,pick=[[],[],[],[],[]];
// a triangle belongs to a wheel only if all of it lies inside that wheel's cylinder
for(let i=0;i<p.count;i+=3){const q=(p.getZ(i)>0?0:2)+(p.getX(i)>0?0:1),h=hubs[q];const inside=[0,1,2].every(k=>Math.abs(p.getX(i+k)-h.x)<h.half&&Math.hypot(p.getY(i+k)-h.y,p.getZ(i+k)-h.z)<r*1.04);pick[inside?q:4].push(i,i+1,i+2)}
pick.forEach((list,q)=>{if(!list.length)return;const part=new T.BufferGeometry();for(const[name,a]of Object.entries(g.attributes)){const data=new Float32Array(list.length*a.itemSize);list.forEach((i,n)=>{for(let k=0;k<a.itemSize;k++)data[n*a.itemSize+k]=a['get'+'XYZW'[k]](i)});part.setAttribute(name,new T.BufferAttribute(data,a.itemSize))}
const m=new T.Mesh(part,o.material);if(q<4)quads[q].push(m);else root.add(m)});o.removeFromParent()}
wheels=quads.map((list,q)=>{const hub=new T.Group();hub.position.set(hubs[q].x,hubs[q].y,hubs[q].z);for(const m of list){m.geometry.translate(-hubs[q].x,-hubs[q].y,-hubs[q].z);hub.add(m)}hub.rotation.order='YXZ';root.add(hub);return hub})}
return{group:root,wheels}})}
// an independent copy for one more car on the road
export const copyCar=m=>m.group.clone();
