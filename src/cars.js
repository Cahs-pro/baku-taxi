import*as T from'../lib/three.module.min.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
// len: metres, flip: model faces backwards, price in manat
export const CARS={mondeo:{name:'Ford Mondeo',price:0},l2107:{name:'Lada 2107',len:4.15,flip:1,price:5},niva:{name:'Lada Niva',len:3.8,price:10},prius:{name:'Toyota Prius',len:4.6,price:20},vito:{name:'Mercedes Vito',len:5.2,price:25},sprinter:{name:'Mercedes Sprinter',len:5.9,price:30},sclass:{name:'Mercedes S-Class',len:5.1,flip:1,price:45},maybach:{name:'Maybach',len:5.4,price:80}};
const cache={};
export function loadCar(id){return cache[id]??=new GLTFLoader().loadAsync(`assets/garage/${id}.glb`).then(({scene})=>{const{len,flip}=CARS[id],turn=new T.Group(),root=new T.Group();turn.add(scene);
const size=new T.Box3().setFromObject(scene).getSize(new T.Vector3());turn.rotation.y=(size.x>size.z?Math.PI/2:0)+(flip?Math.PI:0);turn.scale.setScalar(len/Math.max(size.x,size.z));root.add(turn);
const b=new T.Box3().setFromObject(root),c=b.getCenter(new T.Vector3()),h=b.max.y-b.min.y,w=b.max.x-b.min.x;turn.position.set(-c.x,-b.min.y,-c.z);root.updateMatrixWorld(true);
// split wheel meshes into four so they can spin and steer
const meshes=[];root.traverse(o=>{if(o.isMesh&&/wheel|tyre|tire|rim|koles|alloy/i.test(o.name+' '+o.material.name))meshes.push(o)});
const quads=[[],[],[],[]],v=new T.Vector3();
for(const o of meshes){const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),pos=g.attributes.position,pick=[[],[],[],[],[]];
for(let i=0;i<pos.count;i+=3){v.set(0,0,0);for(let k=0;k<3;k++){v.x+=pos.getX(i+k)/3;v.y+=pos.getY(i+k)/3;v.z+=pos.getZ(i+k)/3}
const q=Math.abs(v.x)>w*.25&&v.y<h*.5&&Math.abs(v.z)>len*.15?(v.z>0?0:2)+(v.x>0?0:1):4;pick[q].push(i,i+1,i+2)}
pick.forEach((list,q)=>{if(!list.length)return;const part=new T.BufferGeometry();for(const[name,a]of Object.entries(g.attributes)){const data=new Float32Array(list.length*a.itemSize);list.forEach((i,n)=>{for(let k=0;k<a.itemSize;k++)data[n*a.itemSize+k]=a['get'+'XYZW'[k]](i)});part.setAttribute(name,new T.BufferAttribute(data,a.itemSize))}
const m=new T.Mesh(part,o.material);if(q<4)quads[q].push(m);else root.add(m)});o.removeFromParent()}
let wheels=[];if(quads.every(q=>q.length))wheels=quads.map(list=>{const hub=new T.Group(),box=new T.Box3();for(const m of list){m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox)}box.getCenter(hub.position);for(const m of list){m.geometry.translate(-hub.position.x,-hub.position.y,-hub.position.z);hub.add(m)}hub.rotation.order='YXZ';root.add(hub);return hub});
else for(const q of quads)for(const m of q)root.add(m);
return{group:root,wheels}})}
// an independent copy for one more car on the road
export const copyCar=m=>m.group.clone();
