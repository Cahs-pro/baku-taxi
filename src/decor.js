import*as T from'../lib/three.module.min.js';
import{human}from'./people.js';import{person}from'./extra.js';
export function decorate(scene,W){
const L=c=>new T.MeshLambertMaterial({color:c}),cube=new T.BoxGeometry(1,1,1),batch={},folk=[];
const put=(color,x,y,z,sx,sy,sz,r=0)=>(batch[color]??=[]).push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(sx,sy,sz)));
const wall=(x,z,dx,dz)=>{const a={x,z},b={x:x+dx,z:z+dz},k=Math.floor(x/20)+','+Math.floor(z/20);if(!W.grid.has(k))W.grid.set(k,[]);W.grid.get(k).push([a,b])};
const inside=(x,z,p)=>{let r=false;p.forEach((a,i)=>{const b=p.at(i-1);if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)r=!r});return r};
const road=(x,z)=>W.lines.reduce((m,[a,b,w])=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.min(m,Math.hypot(x-a.x-dx*t,z-a.z-dz*t)-w/2)},1e9);
const sign=text=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#14502f';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 34px Arial';g.textAlign='center';g.fillText(text,128,44);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,side:T.DoubleSide})},signs=['MARKET','APTEK','ÇAY EVİ','ÇÖRƏK'].map(sign),plane=new T.PlaneGeometry(4.2,1);
// balconies, air conditioners and shop signs on real outlines
let count=0;W.builds.forEach(({pts,h},n)=>{let area=0;pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];area+=a.x*b.z-b.x*a.z});let best;
pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<7)return;const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,s=area>0?1:-1,nx=uz*s,nz=-ux*s,r=Math.atan2(-uz,ux),gap=road(a.x+ux*l/2+nx*3,a.z+uz*l/2+nz*3);
if(!best||gap<best.gap)best={gap,x:a.x+ux*l/2+nx*.15,z:a.z+uz*l/2+nz*.15,r:Math.atan2(nx,nz)};
for(let d=3.2;d<l-2&&count<7000;d+=6.4)for(let y=3.6;y<h-1.5;y+=3){const x=a.x+ux*d,z=a.z+uz*d;count++;
put('#b9b0a0',x+nx*.45,y,z+nz*.45,2.4,.15,.9,r);put('#4a4640',x+nx*.88,y+.55,z+nz*.88,2.4,.9,.05,r);if(count%3===0)put('#e8e8e4',x+ux*1.9+nx*.2,y+1.3,z+uz*1.9+nz*.2,.8,.55,.35,r)}});
if(best&&best.gap<22&&n%3===0){const m=new T.Mesh(plane,signs[n%4]);m.position.set(best.x,3,best.z);m.rotation.y=best.r;scene.add(m)}});
// yards: grass, trees, parked cars, small playgrounds
for(let i=0,x=-590;x<=590;x+=17,i++)for(let j=0,z=-550;z<=550;z+=17,j++){const seed=((i*73856093)^(j*19349663))>>>0,gap=road(x,z);
if(gap<7||gap>45||W.areas.some(([p])=>inside(x,z,p)||inside(x+6,z+6,p)||inside(x-6,z-6,p)))continue;
put('#7c9a5a',x,.02,z,13,.02,13);put('#bdb6a8',x,.035,z,1.6,.02,17);
for(let k=0;k<2;k++){const tx=x+(k?4:-4),tz=z+(seed%9-4);put('#6b4a2f',tx,1.2,tz,.35,2.4,.35);put('#4f8a3c',tx,3.2,tz,2.4,2,2.4,seed%7)}
if(seed%3===0){const c=['#c0392b','#ecf0f1','#2c3e50','#7f8c8d'][seed%4];put(c,x+3,.65,z+4,1.8,.7,4);put('#26333d',x+3,1.25,z+3.8,1.65,.55,2);for(const s of[-.9,.9])for(const t of[-1.3,1.3])put('#111111',x+3+s,.32,z+4+t,.25,.62,.62);wall(x+2.1,z+2,0,4);wall(x+3.9,z+2,0,4)}
else if(seed%11===1){put('#e74c3c',x-3,1,z-3,1.2,.12,3,.5);put('#f1c40f',x-3,1.7,z-4.4,1.2,1.4,.12,.5);for(const s of[1.5,4.5])put('#3498db',x+s,1.2,z-4,.15,2.4,.15);put('#3498db',x+3,2.4,z-4,3.2,.15,.15)}}
// parks: gazebo, kiosk, tables with people, cats
let parks=0;for(const[p,c]of W.areas){if(c!=='#6fa35c'||parks>7)continue;const x=p.reduce((s,q)=>s+q.x,0)/p.length,z=p.reduce((s,q)=>s+q.z,0)/p.length,at=(dx,dz)=>inside(x+dx,z+dz,p)&&road(x+dx,z+dz)>3;
if(at(14,0)){parks++;for(const a of[-2,2])for(const b of[-2,2])put('#8a5a34',x+14+a,1.5,z+b,.2,3,.2);put('#a93226',x+14,3.1,z,5,.25,5);put('#a93226',x+14,3.5,z,3,.5,3);put('#8a5a34',x+14,.8,z,1.6,.1,1.6);
for(const[k,dx]of[[0,-1.6],[2,1.6]]){const o=human(k,person());o.position.set(x+14+dx,0,z);o.rotation.y=dx<0?1.57:-1.57;scene.add(o);folk.push(o)}}
if(at(-14,0)){put('#f5b7b1',x-14,1.1,z,2.4,2.2,1.8);put('#ffffff',x-14,2.4,z,3,.2,2.4);const m=new T.Mesh(plane,sign('DONDURMA'));m.position.set(x-14,1.8,z+.95);m.scale.set(.5,.5,1);scene.add(m)}
if(at(8,9)){put('#d98c3a',x+8,.25,z+9,.25,.3,.55);put('#d98c3a',x+8,.52,z+9.3,.25,.22,.2);put('#d98c3a',x+8,.45,z+8.6,.06,.45,.06)}}
// Neftçi Arena: stepped stands around the main pitch
const size=p=>{const X=p.map(q=>q.x),Z=p.map(q=>q.z);return(Math.max(...X)-Math.min(...X))*(Math.max(...Z)-Math.min(...Z))};
const pitch=W.areas.filter(a=>a[1]==='#3f8f4a').sort((a,b)=>size(b[0])-size(a[0]))[0]?.[0];
if(pitch&&size(pitch)>4000){const cx=pitch.reduce((s,q)=>s+q.x,0)/pitch.length,cz=pitch.reduce((s,q)=>s+q.z,0)/pitch.length;pitch.forEach((a,i)=>{const b=pitch.at(i-1),l=Math.hypot(b.x-a.x,b.z-a.z);if(l<30)return;const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,d=Math.hypot(mx-cx,mz-cz),ox=(mx-cx)/d,oz=(mz-cz)/d,r=Math.atan2(ox,oz);
for(let k=0;k<4;k++)put(k%2?'#c0392b':'#dfe3e8',mx+ox*(5+k*2),.6+k*.6,mz+oz*(5+k*2),l*.8,1.2+k*1.2,2,r);
wall(mx+ox*4-oz*l*.4,mz+oz*4+ox*l*.4,oz*l*.8,-ox*l*.8)})}
// people waiting at bus stops
W.places.filter(p=>p[0]==='Avtobus dayanacağı').slice(0,6).forEach(([,x,z],i)=>{const o=human(i+1,person());o.position.set(x+1,0,z+.3);scene.add(o);folk.push(o)});
for(const[color,list]of Object.entries(batch)){const I=new T.InstancedMesh(cube,L(color),list.length);list.forEach((m,i)=>I.setMatrixAt(i,m));scene.add(I)}
return eye=>{for(const o of folk)if(o.visible=Math.hypot(o.position.x-eye.x,o.position.z-eye.y)<90)o.walk(0)}}
