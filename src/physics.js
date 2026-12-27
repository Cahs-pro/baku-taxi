// Rapier raycast vehicle. Wheel order: front(-x), front(+x), rear(-x), rear(+x); forward is +z.
const PROFILES=[{torque:210,k:34,grip:2.2},{torque:185,k:27,grip:1.8}];
export function createPhysics(R,segments,dt=1/120){
const world=new R.World({x:0,y:-9.81,z:0});world.timestep=dt;
const solid=(d,b)=>world.createCollider(d,b),yaw=h=>({x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)});
solid(R.ColliderDesc.cuboid(900,.5,900).setTranslation(0,-.5,0));
for(const[a,b]of segments){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l>.2)solid(R.ColliderDesc.cuboid(l/2,3,.15).setTranslation((a.x+b.x)/2,3,(a.z+b.z)/2).setRotation(yaw(Math.atan2(-dz,dx))).setFriction(.2))}
const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setCanSleep(false).setCcdEnabled(true).setAdditionalMassProperties(1400,{x:0,y:.4,z:0},{x:2400,y:2800,z:800},{x:0,y:0,z:0,w:1}));
solid(R.ColliderDesc.cuboid(.86,.38,2.3).setTranslation(0,.85,0).setDensity(0).setFriction(.3),body);
const car=world.createVehicleController(body);car.indexUpAxis=1;car.setIndexForwardAxis=2;
for(const[x,z]of[[-.8,1.4],[.8,1.4],[-.8,-1.4],[.8,-1.4]])car.addWheel({x,y:.55,z},{x:0,y:-1,z:0},{x:-1,y:0,z:0},.3,.33);
let profile,tip=0;const others=[];
const api={body,get profile(){return profile},
setProfile(i){if(profile===PROFILES[i])return;profile=PROFILES[i];for(let w=0;w<4;w++){car.setWheelSuspensionStiffness(w,profile.k);car.setWheelSuspensionCompression(w,.6*Math.sqrt(profile.k));car.setWheelSuspensionRelaxation(w,1.1*Math.sqrt(profile.k));car.setWheelMaxSuspensionTravel(w,.2);car.setWheelMaxSuspensionForce(w,40000)}},
reset(x,z,h){body.setTranslation({x,y:.05,z},true);body.setRotation(yaw(h),true);body.setLinvel({x:0,y:0,z:0},true);body.setAngvel({x:0,y:0,z:0},true);tip=0},
state(){const t=body.translation(),q=body.rotation(),v=body.linvel(),fx=2*(q.x*q.z+q.w*q.y),fz=1-2*(q.x*q.x+q.y*q.y),n=Math.hypot(fx,fz)||1;return{x:t.x,y:t.y,z:t.z,q,vx:v.x,vz:v.z,h:Math.atan2(fx,fz),speed:(v.x*fx+v.z*fz)/n,up:1-2*(q.x*q.x+q.z*q.z)}},
wheel(i){return{y:.55-(car.wheelSuspensionLength(i)??.3),rot:car.wheelRotation(i)??0}},
npcs(list){list.forEach((c,i)=>{const p={x:c.x,y:.8,z:c.z};if(!others[i]){others[i]=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x,p.y,p.z).setRotation(yaw(c.h)));solid(R.ColliderDesc.cuboid(.9,.6,2.1),others[i])}else{others[i].setNextKinematicTranslation(p);others[i].setNextKinematicRotation(yaw(c.h))}})},
step({force=0,brake=0,hand=false,steer=0}){const v={...body.linvel()},s=Math.hypot(v.x,v.z);
body.resetForces(true);body.addForce({x:-.42*s*v.x-20*v.x,y:0,z:-.42*s*v.z-20*v.z},true);
for(let w=0;w<4;w++){const rear=w>1,slide=rear&&hand;if(!rear)car.setWheelSteering(w,steer);
car.setWheelEngineForce(w,rear&&!hand?force/2:0);car.setWheelBrake(w,(brake*2400+(slide?1500:0))*dt);
car.setWheelFrictionSlip(w,slide?profile.grip*.45:profile.grip);car.setWheelSideFrictionStiffness(w,slide?.35:1)}
car.updateVehicle(dt);world.step();
const now=api.state();tip=now.up<.35?tip+dt:0;if(tip>2||now.y<-5)api.reset(now.x,now.z,now.h);
return Math.hypot(now.vx-v.x,now.vz-v.z)>1.5}};
api.setProfile(0);return api}
