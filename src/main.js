import*as T from'../lib/three.module.min.js';import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';import{RoomEnvironment}from'../lib/environments/RoomEnvironment.js';import{makeCar}from'./car.js';import{loadWorld,route}from'./world.js';import{parseSave}from'./core.js';
import{person as human,interior,life,lights,sounds,collide}from'./extra.js';
import RAPIER from'../lib/rapier.es.js';import{createPhysics}from'./physics.js';
import{junctions}from'./city.js';
import{createSky}from'./sky.js';import{createChat}from'./chat.js';import{newNpc}from'./dialog.js';
import{human as model}from'./people.js';import{createVoice}from'./voice.js';import{LINES}from'./knowledge.js';
import{decorate}from'./decor.js';import{createGarage,createDoor}from'./garage.js';
import{loadMondeo}from'./mondeo.js';
import{createCockpit}from'./cockpit.js';
import{CARS,loadCar}from'./cars.js';
const $=id=>document.getElementById(id);
let sdk=null;try{const s=window.CrazyGames?.SDK;if(s&&/crazygames|localhost|127\.0\.0\.1/.test(location.hostname)){await s.init();if(s.environment!=='disabled')sdk=s}}catch{}
const stores=[sdk?.data];try{stores.push(localStorage)}catch{}
const read=()=>{for(const s of stores)try{const t=s?.getItem('bakutaxi');if(t)return t}catch{}};
const save=parseSave(read());let saved=JSON.stringify(save);
function persist(){const t=JSON.stringify(save);if(t===saved)return;for(const s of stores)if(s)try{s.setItem('bakutaxi',t);saved=t;return}catch{}}
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,1.25));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const scene=new T.Scene();scene.background=new T.Color('#a9c9e4');scene.fog=new T.Fog('#a9c9e4',150,650);
scene.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const cam=new T.PerspectiveCamera(65,1,.1,900),resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=resize;resize();
const hemi=new T.HemisphereLight('#fff','#776a55',2);scene.add(hemi);const sun=new T.DirectionalLight('#fff1d0',1.8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});scene.add(sun,sun.target);
const ground=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.MeshLambertMaterial({color:'#aaa18c'}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const C=makeCar();scene.add(C.car);
let W;try{sdk?.game.loadingStart();await RAPIER.init();W=await loadWorld(scene)}catch(e){$('msg').textContent=e.message;const b=$('resume');b.textContent='Yenidən cəhd et';b.hidden=false;b.onclick=()=>location.reload();throw e}finally{sdk?.game.loadingStop()}
const pos=new T.Vector2(),vel=new T.Vector2();let h=0,steer=0,gear=1,dir=1,rpm=800,roll=0,pitch=0,spin=0;
const nearest=(x,z)=>(W.core.length?W.core:W.nodes).reduce((a,n)=>Math.hypot(n.x-x,n.z-z)<Math.hypot(a.x-x,a.z-z)?n:a);
const animate=decorate(scene,W);
const phys=createPhysics(RAPIER,[...new Map([...W.grid.values()].flat().map(g=>[g[0].x+','+g[0].z+','+g[1].x+','+g[1].z,g])).values(),...[[-1920,-1790],[1920,-1790],[1920,1790],[-1920,1790]].map((p,i,c)=>[p,c[(i+1)%4]].map(([x,z])=>({x,z})))]);
function sync(){const s=phys.state();pos.set(s.x,s.z);vel.set(s.vx,s.vz);h=s.h;return s}
function reset(){const n=nearest(pos.x,pos.y),m=n.e[0]?.[0];pos.set(n.x,n.z);if(m)h=Math.atan2(m.x-n.x,m.z-n.z);vel.set(0,0);phys.reset(pos.x,pos.y,h)}reset();
const keys={};let paused=true,career=false,view=0,job=null,audio,osc,gain,horn;
const person=new T.Group(),riders=[model(0,human('#2b4a6f')),model(1,human('#b0413e'))];person.add(...riders);
const passenger=female=>{person.userData.female=female;riders.forEach((r,i)=>r.visible=i===+female)};passenger(true);person.walk=a=>riders[+person.userData.female].walk(a);person.visible=false;scene.add(person);
const hero=model(4,human('#1f5f4a'));hero.visible=false;scene.add(hero);let foot=false,fh=0,step_=0,snd;const me=new T.Vector2();
const inner=interior();C.car.add(inner.group);const town=life(scene,W,lights(scene,junctions(W.nodes,W.signals)));
const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#1cf'}));line.frustumCulled=false;scene.add(line);
function plan(){if(!job)return;const s=nearest(pos.x,pos.y);if(s===job.from&&job.goal===job.to)return;job.from=s;job.to=job.goal;const r=route(s,job.goal);job.path=r?.path;job.len=r?.len;line.geometry.dispose();line.geometry=new T.BufferGeometry().setFromPoints((r?.path||[]).map(([n])=>new T.Vector3(n.x,.3,n.z)))}
let retry;function newJob(){clearTimeout(retry);if(!career||job)return;const P=W.core,close=P.filter(n=>Math.hypot(n.x-pos.x,n.z-pos.y)<900),Q=close.length>20?close:P,pick=()=>Q[Math.random()*Q.length|0];
for(let i=0;i<200&&P.length>1;i++){const a=pick(),b=pick();if(Math.hypot(a.x-b.x,a.z-b.z)<100)continue;const r=route(a,b);if(!r||r.len<200)continue;job={a,b,goal:a,len0:r.len,ride:false};passenger(Math.random()<.5);person.position.set(a.x+2,0,a.z);person.visible=line.visible=true;return plan()}
$('job').textContent='Uyğun sifariş tapılmadı, yenidən axtarılır...';retry=setTimeout(newJob,5000)}
function start(c){career=c;$('menu').style.display='none';$('job').hidden=!c;if(c&&!job)newJob();line.visible=c;person.visible=!!(c&&job&&!job.ride);
if(!audio){audio=new AudioContext();const mk=(type,f)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.value=0;o.connect(g).connect(audio.destination);o.start();return[o,g]};snd=sounds(audio);horn=mk('square',370)[1]}setPaused(false)}
let playing=false,muted=false;
function sound(){if(audio)muted||paused||document.hidden?audio.suspend():audio.resume()}
function setPaused(p){paused=p;if(p){for(const k in keys)keys[k]=false;persist()}if(playing===p){playing=!p;try{playing?sdk?.game.gameplayStart():sdk?.game.gameplayStop()}catch{}}sound()}
function pause(){chat.close();say.stop();setPaused(true);$('resume').hidden=false;$('menu').style.display='';$('msg').textContent='Pauza'}
function resume(){$('menu').style.display='none';setPaused(false)}
$('resume').onclick=resume;
try{const apply=s=>{muted=!!s?.muteAudio;sound()};apply(sdk?.game.settings);sdk?.game.addSettingsChangeListener(apply)}catch{}
setInterval(persist,15000);addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause();sound();persist()});
const mp=document.createElement('canvas');mp.id='mp';mp.hidden=true;document.body.append(mp);let view2;
function openMap(){if(career)return;setPaused(true);mp.hidden=false;mp.width=innerWidth;mp.height=innerHeight;for(const k in keys)keys[k]=false;
const s=Math.min(mp.width/3800,(mp.height-60)/3540),ox=(mp.width-3800*s)/2;view2={s,ox};
const g=mp.getContext('2d'),X=x=>(x+1900)*s+ox,Y=z=>(z+1770)*s+50;
for(const[pts,c]of W.areas){g.fillStyle=c;g.beginPath();for(const p of pts)g.lineTo(X(p.x),Y(p.z));g.fill()}
g.strokeStyle='#ddd';g.lineCap='round';for(const[a,b,w]of W.lines){g.lineWidth=Math.max(1,w*s*.7);g.beginPath();g.moveTo(X(a.x),Y(a.z));g.lineTo(X(b.x),Y(b.z));g.stroke()}
g.fillStyle='#fff';g.font='18px Arial';g.fillText('Başlamaq istədiyiniz yerə toxunun',10,30)}
mp.onclick=e=>{pos.set((e.clientX-view2.ox)/view2.s-1900,(e.clientY-50)/view2.s-1770);reset();foot=false;hero.visible=false;mp.hidden=true;setPaused(false)};
const low=new T.Group(),hi=[C.body,...C.wheels.map(w=>w.h)];let kk,useKK=true;C.car.add(low);
let carTurn=0,mondeo;
async function useCar(id){if(!CARS[id])id='mondeo';const turn=++carTurn;try{let m;if(id==='mondeo'){m=mondeo??=await loadMondeo();garage.car(m)}else m=await loadCar(id);if(turn!==carTurn)return;low.clear();low.add(m.group);kk=m.wheels;for(const w of kk)w.userData.y??=w.position.y;save.car=id;persist()}catch(e){console.warn(id,e)}}
setTimeout(()=>useCar(save.car||'mondeo'));
$('free').onclick=()=>{start(false);openMap()};$('career').onclick=()=>start(true);
for(const b of[$('free'),$('career')])b.disabled=false;$('msg').textContent=`Balans: ${save.money.toFixed(2)} ₼ · ${save.trips} sifariş`;
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>!paused&&pause());
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(/Space|Arrow/.test(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;
if(!mp.hidden){if(e.code==='Escape'||e.code==='KeyN'){mp.hidden=true;setPaused(false)}return}if(e.code==='KeyG'){e.preventDefault();return talk()}if(e.code==='KeyT')sky.skip();if(e.code==='KeyV'){const own=['mondeo',...(save.cars||[])];useCar(own[(own.indexOf(save.car||'mondeo')+1)%own.length])}if(e.code==='Escape')return paused?($('resume').hidden||resume()):pause();if(e.code==='KeyN'&&!paused)return openMap();if(paused)return;
if(e.code==='KeyC')view=(view+1)%4;if(e.code==='KeyR'&&!foot)reset();
if(e.code==='KeyF'){if(!foot&&vel.length()<.6){foot=true;fh=h;me.set(pos.x+Math.cos(h)*2,pos.y-Math.sin(h)*2);vel.set(0,0);hero.position.set(me.x,0,me.y);hero.visible=true;const w=walker(12);if(w)bark('exit',w,3)}else if(foot&&me.distanceTo(pos)<4){foot=false;hero.visible=false;const w=walker(12);if(w)bark('enter',w,3)}}if(e.code==='KeyM')$('mm').hidden^=1;
if(e.code==='KeyE'&&career&&job&&vel.length()<.6&&Math.hypot(pos.x-job.goal.x,pos.y-job.goal.z)<12){if(!job.ride){job.ride=true;job.goal=job.b;person.visible=false;plan()}else{save.money+=2+job.len0/1000*.7;save.trips++;person.position.set(pos.x-Math.cos(h)*2,0,pos.y+Math.sin(h)*2);person.visible=true;job=null;endRide();persist();line.visible=false;retry=setTimeout(newJob,3000)}}});
function step(dt){
if(foot){const go=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);fh+=turn*2.6*dt;me.x+=Math.sin(fh)*go*2.6*dt;me.y+=Math.cos(fh)*go*2.6*dt;collide(W.grid,me,.4);step_+=go*dt*9;hero.walk(go?step_:0);hero.position.set(me.x,0,me.y);hero.rotation.y=fh;snd?.run(800,0,false);phys.step({brake:1});sync();return}
const up=keys.KeyW||keys.ArrowUp,down=keys.KeyS||keys.ArrowDown,v=phys.state().speed;
if(Math.abs(v)<.7){if(down&&!up)dir=-1;if(up&&!down)dir=1}
const throttle=(dir>0?up:down)?1:0,brake=(dir>0?down:up)?1:0,ratio=dir>0?[3.98,2.39,1.46,1][gear-1]:4.2;
rpm+=((Math.max(800+throttle*700,Math.abs(v)/.32*ratio*3.6*9.55))-rpm)*Math.min(1,dt*8);
if(dir>0&&rpm>2600+throttle*2000&&gear<4)gear++;else if(rpm<1600&&gear>1)gear--;
const force=rpm<5200&&!(dir<0&&v<-9)?dir*throttle*phys.profile.torque*ratio*3.6*.88/.32:0;
const input=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);
steer+=(input*.6/(1+Math.abs(v)/13)-steer)*Math.min(1,dt*(input?4:7));
if(phys.step({force,brake:brake||(throttle?0:.05),hand:!!keys.Space,steer})){snd?.hit();bark('crash');if(performance.now()>hurt){hurt=performance.now()+1500;garage.dent(dir>0)}}
sync();save.km+=Math.abs(v)*dt/1000;
C.tail.emissiveIntensity=brake||keys.Space?2:.15;C.rev.emissiveIntensity=dir<0?1.5:0;
snd?.run(rpm,throttle,keys.Space&&Math.abs(v)>5);horn.gain.value=keys.KeyH?.08:0}
const mm=$('mm').getContext('2d');
function draw(){mm.clearRect(0,0,220,220);mm.save();mm.translate(110,110);mm.rotate(h+Math.PI);mm.scale(.8,.8);mm.translate(-pos.x,-pos.y);mm.lineCap='round';
const seg=(a,b,w,c)=>{mm.strokeStyle=c;mm.lineWidth=w;mm.beginPath();mm.moveTo(a.x,a.z);mm.lineTo(b.x,b.z);mm.stroke()};
for(const[a,b,w]of W.lines)if(Math.abs(a.x-pos.x)<220&&Math.abs(a.z-pos.y)<220)seg(a,b,w*.7,'#999');
if(career&&job?.path){for(let i=1;i<job.path.length;i++)seg(job.path[i-1][0],job.path[i][0],5,'#1cf');mm.fillStyle='#f33';mm.beginPath();mm.arc(job.goal.x,job.goal.z,8,0,7);mm.fill()}
mm.restore();mm.fillStyle='#e8a93a';mm.beginPath();mm.moveTo(110,101);mm.lineTo(116,118);mm.lineTo(104,118);mm.fill()}
const look=new T.Vector3();
const cockpit=createCockpit(C.car,C.paint);
const garage=createGarage(C,save,persist,t=>{$('msg').textContent=t},id=>useCar(id)),door=createDoor(C);let hurt=0,wasRiding=false;
$('shop').onclick=()=>garage.open();
// put your own car model in assets/custom/ and name it in assets/custom.json
fetch('assets/custom.json').then(r=>r.json()).then(async({car})=>{if(!car)return;const{scene:o}=await new GLTFLoader().loadAsync('assets/custom/'+car),size=new T.Box3().setFromObject(o).getSize(new T.Vector3()),g=new T.Group();if(size.x>size.z)o.rotation.y=Math.PI/2;g.add(o);g.scale.setScalar(4.6/Math.max(size.x,size.z));const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());g.position.set(-c.x,-b.min.y,-c.z);low.clear();low.add(g);kk=[];useKK=true}).catch(e=>console.warn('custom car',e));
const sky=createSky(scene,sun,hemi,C.car,W.lamps,W.lampH);let talking,seed=0,rider,quiet=0,idle=0,chatter=12;
const say=createVoice(()=>!muted),bark=(kind,who=rider?.npc,gap=7)=>{const now=performance.now()/1000;if(!who||now<quiet)return;quiet=now+gap;const a=LINES[kind];say(who.name,a[Math.random()*a.length|0],who.female)};
// the passenger says goodbye once, then nothing of theirs keeps playing
function endRide(){const who=rider?.npc;rider=null;chat.close();say.stop();quiet=0;bark('out',who,6);idle=0}
const walker=r=>{const o=town.near(foot?me:pos,r);return o&&(o.npc??=newNpc(seed++,o.mesh.userData.female))};
function react(dt){const kmh=vel.length()*3.6;if(!foot&&kmh>20){const w=walker(3.5);if(w)bark('near',w)}
if(!(career&&job?.ride))return;if(rider?.job!==job){rider={job,npc:newNpc(seed++,person.userData.female)};quiet=0;bark('in');chatter=12}
if(kmh>60)bark('fast');idle=kmh<2?idle+dt:0;if(idle>15){bark('slow');idle=0}chatter-=dt;if(chatter<0&&!chat.isOpen){bark('ask');chatter=25}}

const chat=createChat({say,onClose:()=>{if(talking){talking.talk=false;talking=null}},
ctx:()=>{const p=foot?me:pos;return{x:p.x,z:p.y,places:W.places,clock:sky.clock(),night:sky.night,passenger:!!job?.ride&&!talking,left:job?.len}}});
function talk(){const o=town.near(foot?me:pos,foot?5:9);for(const k in keys)keys[k]=false;
if(o&&(foot||vel.length()<1)){talking=o;o.talk=true;chat.open(o.npc??=newNpc(seed++,o.mesh.userData.female))}else if(career&&job?.ride&&rider){chat.open(rider.npc)}
else{$('job').hidden=false;$('job').textContent='Yaxınlıqda danışmağa adam yoxdur (maşındasınızsa, dayanın).';setTimeout(()=>$('job').hidden=!career,2500)}}
let last=performance.now(),acc=0,tick=0;
R.setAnimationLoop(now=>{const dt=Math.min((now-last)/1000,.05);last=now;
if(!paused)for(acc+=dt;acc>1/120;acc-=1/120)step(1/120);
phys.setProfile(useKK?0:1);const st=phys.state();C.car.position.set(st.x,st.y,st.z);C.car.quaternion.copy(st.q);C.wheel.rotation.z=-steer*5;
C.wheels.forEach((w,i)=>{const s=phys.wheel(i);w.h.position.y=s.y;w.r.rotation.x=s.rot;if(i<2)w.h.rotation.y=steer});
const fp=view===2&&!foot,show=!!kk&&useKK;low.visible=show&&!fp;for(const p of hi)p.visible=!show&&!fp;inner.group.visible=fp&&!cockpit.ready;cockpit.group.visible=fp&&cockpit.ready;C.car.updateMatrixWorld();cockpit.update(steer,{kmh:vel.length()*3.6,rpm,gear:dir<0?'R':'D'+gear,map:$('mm')});inner.wheel.rotation.z=-steer*4;
if(!paused){town.update(dt,pos);phys.npcs(town.cars.map(c=>({x:c.mesh.position.x,z:c.mesh.position.z,h:c.mesh.rotation.y})))}kk?.forEach((w,i)=>{w.rotation.order='YXZ';const s=phys.wheel([1,0,3,2][i]);w.userData.y??=w.position.y;w.position.y=w.userData.y+(s.y-.33)/low.children[0].scale.y;w.rotation.x=s.rot;w.rotation.y=i<2?steer:0});
C.car.updateMatrixWorld();
const at=(x,y,z)=>C.car.localToWorld(new T.Vector3(x,y,z));
if(foot){cam.position.lerp(new T.Vector3(me.x-Math.sin(fh)*4,2.6,me.y-Math.cos(fh)*4),1-Math.exp(-6*dt));look.set(me.x,1.3,me.y)}
else if(view===2){cam.position.copy(at(.4,1.38,-.22));look.copy(at(.34,1.05,2))}
else{const a=view===3?now/4000:h,d=view===1?5.5:view===3?7:8.5+vel.length()*.05;cam.position.lerp(new T.Vector3(pos.x-Math.sin(a)*d,view===1?2.2:3.2,pos.y-Math.cos(a)*d),1-Math.exp(-6*dt));look.copy(at(0,1,0))}
cam.lookAt(look);sun.position.set(pos.x+20,40,pos.y+15);sun.target.position.set(pos.x,0,pos.y);
sky.update(paused?0:dt);animate(pos);{const riding=!!(career&&job?.ride);if(riding!==wasRiding){door.open();wasRiding=riding}door.update(paused?0:dt,riding)}if(W.windows)W.windows.emissiveIntensity=sky.night?.9:0;if(!paused){react(dt);if(person.visible)person.walk(0)}
if(tick++%6===0){draw();inner.draw(vel.length()*3.6,rpm,dir<0?'R':'D'+gear);$('hud').textContent=`${sky.clock()} · ${Math.round(vel.length()*3.6)} km/saat · ${Math.round(rpm)} dövr/dəq · ${paused?'P':dir<0?'R':'D'+gear} · ${save.money.toFixed(2)} ₼`;
if(career&&job){if(tick%180===1)plan();const p=job.path;let turn='';if(p)for(let i=1;i<p.length-1;i++){const a=p[i-1][0],b=p[i][0],c=p[i+1][0],d=Math.atan2(Math.sin(Math.atan2(c.x-b.x,c.z-b.z)-Math.atan2(b.x-a.x,b.z-a.z)),Math.cos(Math.atan2(c.x-b.x,c.z-b.z)-Math.atan2(b.x-a.x,b.z-a.z)));if(Math.abs(d)>.7){turn=`${Math.round(Math.hypot(b.x-pos.x,b.z-pos.y))} m sonra ${d>0?'sola':'sağa'} ${p[i][1]||''}`;break}}
$('job').textContent=`${job.ride?'Sərnişini təyinata aparın':'Sərnişini götürün'} — ${Math.round(job.len||0)} m. ${turn} (dayanıb E basın)`}}
R.render(scene,cam)});
for(const b of document.querySelectorAll('[data-k]')){const send=t=>dispatchEvent(new KeyboardEvent(t,{code:b.dataset.k}));b.oncontextmenu=e=>e.preventDefault();b.onpointerdown=e=>{e.preventDefault();send('keydown')};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>send('keyup')}
