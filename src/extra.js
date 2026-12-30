import*as T from'../lib/three.module.min.js';
import{RoundedBoxGeometry as RB}from'../lib/geometries/RoundedBoxGeometry.js';
import{human}from'./people.js';
import{phase}from'./city.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.6,envMapIntensity:.3,...o});
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const box=(p,w,h,d,m,x,y,z,r=.02)=>add(p,new RB(w,h,d,3,Math.min(r,w/2,h/2,d/2)),m,x,y,z);
const beam=(p,a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(p,new T.CapsuleGeometry(r,A.distanceTo(B),4,10),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o};
const skin=M('#c98f6b');
export function person(shirt='#2867c7',pants='#252b36'){
const g=new T.Group(),s=M(shirt),p=M(pants),hair=M('#1d1510');
box(g,.4,.56,.23,s,0,1.13,0,.11);box(g,.34,.18,.21,p,0,.84,0,.07);
add(g,new T.SphereGeometry(.135,20,16),skin,0,1.6,0);add(g,new T.SphereGeometry(.145,20,10,0,7,0,1.4),hair,0,1.62,-.012).rotation.x=-.25;
for(const x of[-.05,.05])add(g,new T.SphereGeometry(.015,6,6),hair,x,1.62,.128);
const limb=(x,y,len,r,m,end)=>{const j=new T.Group();j.position.set(x,y,0);g.add(j);beam(j,[0,0,0],[0,-len,0],r,m);box(j,...end);return j};
const legs=[-.1,.1].map(x=>limb(x,.82,.7,.075,p,[.13,.09,.25,hair,0,-.77,.05]));
const arms=[-.26,.26].map(x=>limb(x,1.34,.52,.055,s,[.08,.11,.08,skin,0,-.6,0]));
g.walk=a=>{const q=Math.sin(a)*.6;legs[0].rotation.x=q;legs[1].rotation.x=-q;arms[0].rotation.x=-q*.7;arms[1].rotation.x=q*.7};
return g}
export function interior(){
const group=new T.Group(),g=group,leather=M('#1c1a19'),trim=M('#6a4326',{roughness:.25}),chrome=M('#ddd',{metalness:.9,roughness:.2}),paint=M('#dca13c',{roughness:.3,metalness:.2}),seat=M('#3a2c22',{roughness:.85}),shirt=M('#2b4a6f');
box(g,1.78,.2,.36,leather,0,.93,.68,.09);box(g,1.72,.075,.02,trim,0,.9,.492);
box(g,.5,.035,.2,leather,.4,1.125,.55,.017);
const cv=document.createElement('canvas');cv.width=512;cv.height=192;const c=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
add(g,new T.PlaneGeometry(.44,.165),new T.MeshBasicMaterial({map:tx}),.4,1.02,.485).rotation.y=Math.PI;
const draw=(kmh,rpm,gear)=>{c.fillStyle='#0b0b0c';c.fillRect(0,0,512,192);for(const[x,val,max,name]of[[110,kmh,200,'km/h'],[402,rpm/1000,6,'x1000']]){c.strokeStyle='#bbb';c.lineWidth=3;c.beginPath();c.arc(x,96,86,0,7);c.stroke();c.fillStyle='#eee';c.font='16px Arial';c.textAlign='center';for(let i=0;i<=(max>10?10:6);i++){const n=max>10?10:6,a=2.36+i/n*4.71;c.fillText(Math.round(i*max/n),x+Math.cos(a)*68,102+Math.sin(a)*68)}c.fillText(name,x,140);const a=2.36+Math.min(val/max,1)*4.71;c.strokeStyle='#f63';c.lineWidth=5;c.beginPath();c.moveTo(x,96);c.lineTo(x+Math.cos(a)*76,96+Math.sin(a)*76);c.stroke()}c.fillStyle='#fc6';c.font='bold 40px Arial';c.fillText(gear,256,110);tx.needsUpdate=true};
box(g,.3,.11,.02,chrome,-.02,.9,.485);box(g,.2,.045,.01,M('#123',{emissive:'#3a8',emissiveIntensity:.7}),-.02,.915,.472);
for(const x of[-.75,-.28,.08,.74]){add(g,new T.TorusGeometry(.04,.008,8,20),chrome,x,.975,.49);for(const d of[-.015,.015])box(g,.065,.006,.01,leather,x,.975+d,.495)}
const tilt=new T.Group();tilt.position.set(.4,.95,.27);tilt.rotation.x=.38;g.add(tilt);const wheel=new T.Group();tilt.add(wheel);
add(wheel,new T.TorusGeometry(.19,.019,12,48),leather);for(const a of[0,Math.PI,-Math.PI/2])beam(wheel,[0,0,0],[Math.cos(a)*.18,Math.sin(a)*.18,0],.014,leather);
box(wheel,.11,.08,.035,leather,0,0,-.008);add(wheel,new T.TorusGeometry(.024,.004,6,24),chrome,0,0,-.028);for(let i=0;i<3;i++){const a=1.57+i*2.09;beam(wheel,[0,0,-.028],[Math.cos(a)*.022,Math.sin(a)*.022,-.028],.003,chrome)}
for(const s of[-1,1]){box(wheel,.055,.085,.055,skin,s*.175,.075,-.012,.025);beam(g,[.4+s*.24,.88,-.08],[.4+s*.18,1.01,.25],.033,shirt);beam(g,[.4+s*.23,1.13,-.3],[.4+s*.24,.88,-.08],.045,shirt)}
for(const x of[-.83,.83]){beam(g,[x,1.02,.82],[x*.88,1.55,.34],.035,paint);box(g,.07,.42,1.3,leather,x*1.04,.78,-.05);box(g,.1,.05,.6,seat,x*.98,.93,-.1);box(g,.02,.03,.12,chrome,x*.97,1,.2);box(g,.17,.11,.07,chrome,x*1.22,1.1,.72,.04)}
box(g,1.5,.07,.12,leather,0,1.57,.34);box(g,.25,.085,.035,chrome,0,1.47,.36);beam(g,[0,1.55,.35],[0,1.5,.36],.008,chrome);
box(g,.26,.24,.7,leather,0,.62,.15);beam(g,[0,.72,.22],[0,.9,.16],.012,chrome);add(g,new T.SphereGeometry(.035,16,12),leather,0,.91,.158);
box(g,.5,.14,.5,seat,-.43,.62,-.2,.07);box(g,.5,.62,.14,seat,-.43,.98,-.45,.07);box(g,1.75,.05,2.2,leather,0,.45,-.1);
box(g,1.62,.07,1.4,paint,0,.93,1.56,.035);box(g,.015,.015,1.3,chrome,0,.972,1.55);add(g,new T.TorusGeometry(.045,.006,8,24),chrome,0,1.035,2.2);
return{group,wheel,draw}}
export function collide(grid,p,r){let hit=false;for(const[a,b]of grid.get(Math.floor(p.x/20)+','+Math.floor(p.y/20))||[]){const dx=b.x-a.x,dz=b.z-a.z,t=T.MathUtils.clamp(((p.x-a.x)*dx+(p.y-a.z)*dz)/(dx*dx+dz*dz||1),0,1),nx=p.x-a.x-dx*t,ny=p.y-a.z-dz*t,d=Math.hypot(nx,ny);if(d<r&&d>.001){p.x+=nx/d*(r-d);p.y+=ny/d*(r-d);hit=true}}return hit}
export function life(scene,W,signals){
const pick=a=>a[Math.random()*a.length|0],core=new Set(W.core),und=new Map(W.nodes.map(n=>[n,[]])),agents=[],cars=[];
for(const n of W.nodes)for(const[m]of n.e){und.get(n).push(m);und.get(m).push(n)}
const next=(n,prev,car)=>{const o=car?n.e.map(e=>e[0]).filter(m=>core.has(m)):und.get(n),f=o.filter(m=>m!==prev);return pick(f.length?f:o)};
const spawn=(mesh,speed,off,car)=>{const a=pick(car?W.core:W.nodes);if(!a)return;const o={mesh,speed,off,car,a,b:next(a,null,car),s:0,wait:0,prev:null};mesh.position.set(a.x,0,a.z);scene.add(mesh);agents.push(o);if(car)cars.push(o)};
for(let i=0;i<34;i++)spawn(human(i,person(pick(['#b33','#276','#ddd','#444','#c80','#568']),pick(['#222','#345','#654']))),1.1+Math.random()*.5,i%2?5:-5,false);
// Kenney Car Kit (CC0), stretched to real-car length and width
for(const[n,h,count]of[['sedan',1.5,3],['sedan-sports',1.4,2],['suv',1.75,2],['suv-luxury',1.8,2],['hatchback-sports',1.5,2],['van',2.1,2],['taxi',1.6,1],['police',1.55,1],['delivery',2.6,1],['truck',2.3,1]])new GLTFLoader().loadAsync(`assets/cars/${n}.glb`).then(({scene:m})=>{const b=new T.Box3().setFromObject(m),s=b.getSize(new T.Vector3());m.scale.set(1.9/s.x,h/s.y,(h>2?5.2:4.5)/s.z);for(let i=0;i<count;i++){const g=new T.Group(),c=m.clone();c.position.y=-b.min.y*m.scale.y;g.add(c);spawn(g,6+Math.random()*3,1.9,true)}}).catch(e=>{console.warn('car',n,e.message);const g=new T.Group();box(g,1.8,1,4.2,M('#888'),0,.8,0,.2);spawn(g,6,1.9,true)});
let time=0;const goal=new T.Vector3();
for(const[color,len,speed,n]of[['#c0392b',9,5,2],['#6c2d82',4.4,7,3]])for(let i=0;i<n;i++){const g=new T.Group(),h=len>5?2.4:1.5;box(g,len>5?2.5:1.9,h-.5,len,M(color),0,h/2+.2,0,.25);box(g,len>5?2.52:1.92,len>5?.8:.45,len*(len>5?.85:.5),M('#23323f'),0,h-.35,len>5?0:-.2,.1);for(const x of[-1,1])for(const z of[-len*.32,len*.32])box(g,.3,.75,.75,M('#111'),x*(len>5?1.15:.9),.38,z,.14);g.userData.cab=len<5;spawn(g,speed,len>5?2.3:1.9,true)}
return{cars,near(p,r){let best;for(const o of agents){const d=Math.hypot(o.mesh.position.x-p.x,o.mesh.position.z-p.y);if(!o.car&&d<r){r=d;best=o}}return best},update(dt,player){time+=dt;signals.update(time);for(const o of agents){const dx=o.b.x-o.a.x,dz=o.b.z-o.a.z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d,p=o.mesh.position;
let v=o.talk?0:o.speed;if(o.car){const block=[player,...cars.filter(c=>c!==o).map(c=>({x:c.mesh.position.x,y:c.mesh.position.z,red:c.red}))].find(q=>{const x=q.x-p.x,z=q.y-p.z,ahead=x*fx+z*fz;return ahead>0&&ahead<8&&Math.abs(z*fx-x*fz)<2});const left=d-o.s,light=left<11&&left>3&&signals.stop(o.a,o.b,fx,fz);o.red=light||!!block?.red;o.wait=block&&!o.red?o.wait+dt:0;if(o.red||(block&&o.wait<6))v=0}
o.s+=v*dt;if(o.s>d){o.s=0;o.prev=o.a;o.a=o.b;o.b=next(o.a,o.prev,o.car)}
goal.set(o.a.x+fx*o.s-fz*o.off,0,o.a.z+fz*o.s+fx*o.off);p.lerp(goal,Math.min(1,dt*6));
const turn=Math.atan2(fx,fz)-o.mesh.rotation.y;o.mesh.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6);
if(o.talk)o.mesh.rotation.y=Math.atan2(player.x-p.x,player.z-p.y);o.mesh.visible=Math.hypot(p.x-player.x,p.z-player.y)<160;if(!o.car&&o.mesh.visible)o.mesh.walk(v?time*v*5+o.off:0)}}}}
export function sounds(ctx){
const make=(name,loop)=>{const gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);const o={gain,buf:null,src:null};fetch(`assets/audio/${name}.ogg`).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{o.buf=b;if(loop){o.src=ctx.createBufferSource();o.src.buffer=b;o.src.loop=true;o.src.connect(gain);o.src.start()}}).catch(()=>{});return o};
const e=make('engine',true),k=make('skid',true),h=make('impact');let last=0;
return{run(rpm,thr,skid){if(e.src)e.src.playbackRate.value=.5+rpm/2600;e.gain.gain.value=.2+thr*.25;k.gain.gain.value=skid?.3:0},
hit(){if(!h.buf||ctx.currentTime-last<.4)return;last=ctx.currentTime;const s=ctx.createBufferSource();s.buffer=h.buf;h.gain.gain.value=.6;s.connect(h.gain);s.start()}}}
export function lights(scene,list){const at=new Map(),sets=[],metal=M('#333');
const hex=[['#ff2a20','#3a0d0b'],['#ffc400','#3a2d05'],['#22e055','#07300f']];
for(const j of list){for(const n of j.nodes)at.set(n,j);
const mats=[0,1].map(()=>hex.map(c=>new T.MeshBasicMaterial({color:c[1]})));sets.push([j,mats]);
for(const{n,dx,dz,w,group}of j.approaches){if(w<6)continue;const rx=-dz,rz=dx,a=Math.atan2(dx,dz);
const put=(g,m,back,side,y)=>{const o=add(scene,g,m,n.x-dx*back+rx*side,y,n.z-dz*back+rz*side);o.rotation.y=a;return o};
put(new T.CylinderGeometry(.09,.12,3.4),metal,9,w/2+1.2,1.7);put(new T.BoxGeometry(.42,1.2,.3),metal,9,w/2+1.2,3.9);
mats[group].forEach((m,i)=>put(new T.SphereGeometry(.13,10,8),m,9.18,w/2+1.2,4.28-i*.38));
const paint=M('#e8e6de');for(let s=-w/2+.6;s<w/2-.4;s+=1.1)put(new T.BoxGeometry(.55,.02,2.4),paint,6.5,s,.11);
put(new T.BoxGeometry(w/2,.02,.35),paint,8.4,w/4,.11)}}
let time=0;
return{update(t){time=t;for(const[j,mats]of sets)mats.forEach((set,g)=>{const p=phase(t,g,j.offset);set.forEach((m,i)=>m.color.set(hex[i]['ryg'[i]===p?0:1]))})},
stop(a,b,fx,fz){const j=at.get(b);return!!j&&at.get(a)!==j&&phase(time,Math.abs(fx*j.ax+fz*j.az)>.7?0:1,j.offset)!=='g'}}}
