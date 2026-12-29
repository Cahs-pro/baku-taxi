// interior: "Car Concept" (Khronos glTF sample assets, CC BY 4.0), cut down to the cabin. Hands: Rocketbox avatar (MIT).
import*as T from'../lib/three.module.min.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
const V=()=>new T.Vector3(),centre=o=>new T.Box3().setFromObject(o).getCenter(V());
export function createCockpit(car){const group=new T.Group();group.visible=false;car.add(group);const loader=new GLTFLoader();let pivot,axis,radius,hub,arms=[];
(async()=>{const{scene:cab}=await loader.loadAsync('assets/cockpit.glb');
const wheelParts=[],seats=[];cab.traverse(o=>{if(/^InteriorSteering(Wheel|Emblem|Handle)/.test(o.name))wheelParts.push(o);if(/^InteriorSeats/.test(o.name))seats.push(o)});
const mid=list=>list.reduce((s,o)=>s.add(centre(o)),V()).divideScalar(list.length);
cab.updateMatrixWorld(true);if(mid(wheelParts).z<mid(seats).z)cab.rotation.y=Math.PI;cab.updateMatrixWorld(true);
const rim=new T.Box3();for(const o of wheelParts)if(/Wheel/.test(o.name))rim.expandByObject(o);const c=rim.getCenter(V());radius=(rim.max.x-rim.min.x)/2;
cab.position.set(.4-c.x,1.04-c.y,.3-c.z);cab.updateMatrixWorld(true);hub=V().set(.4,1.04,.3);axis=V().set(0,-.36,.93);
group.add(cab);pivot=new T.Group();pivot.position.copy(hub);group.add(pivot);group.updateMatrixWorld(true);for(const o of wheelParts)pivot.attach(o);
const[body,idle]=await Promise.all([loader.loadAsync('assets/people/Male_Adult_01.glb'),loader.loadAsync('assets/people/m_idle.glb')]);
const man=body.scene,skin=new T.TextureLoader(),tex=n=>{const t=skin.load(`assets/people/Male_Adult_01_${n}.jpg`);t.flipY=false;t.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map:t})},mats={body:tex('body'),head:tex('head')};
const bone=re=>{let b;man.traverse(o=>{if(!b&&re.test(o.name))b=o});return b};
man.traverse(o=>{if(o.isMesh){const k=o.material.name.split('_')[1];o.material=mats[k]||mats.body;o.visible=k!=='opacity';o.frustumCulled=false}});
for(const re of[/Head$/,/L.?Thigh$/,/R.?Thigh$/])bone(re)?.scale.setScalar(.001);
man.updateMatrixWorld(true);const size=new T.Box3().setFromObject(man);man.scale.multiplyScalar(1.75/(size.max.y-size.min.y));group.add(man);group.updateMatrixWorld(true);
const chain=s=>['UpperArm','Forearm','Hand'].map(n=>bone(new RegExp(s+'.?'+n+'$')));
arms=[chain('L'),chain('R')].filter(a=>a.every(Boolean)).map(a=>({bones:a,rest:a.map(b=>b.quaternion.clone())}));
if(arms.length){const at=car.worldToLocal(arms[0].bones[0].getWorldPosition(V()).add(arms[1].bones[0].getWorldPosition(V())).multiplyScalar(.5));man.position.add(V().set(.4,1.08,-.27).sub(at))}
})().catch(e=>console.warn('cockpit',e));
const a=V(),b=V(),p=V(),q=new T.Quaternion(),pq=new T.Quaternion();
return{group,get ready(){return!!pivot},update(steer){if(!pivot||!group.visible)return;pivot.quaternion.setFromAxisAngle(axis,-steer*3);
const right=V().set(1,0,0),up=V().crossVectors(axis,right).normalize();group.updateMatrixWorld(true);
for(const{bones,rest}of arms){bones.forEach((n,i)=>n.quaternion.copy(rest[i]));bones[0].updateMatrixWorld(true);
const side=Math.sign(car.worldToLocal(bones[0].getWorldPosition(p)).x-.4)||1;
const want=V().set(-side*.1,.5,.86).normalize(),target=car.localToWorld(right.clone().multiplyScalar(side*radius*1.02).addScaledVector(up,radius*.05).applyAxisAngle(axis,-steer*3).add(hub).addScaledVector(want,-.14));
for(let k=0;k<10;k++)for(const joint of[bones[1],bones[0]]){joint.getWorldPosition(p);bones[2].getWorldPosition(a).sub(p).normalize();b.copy(target).sub(p).normalize();q.setFromUnitVectors(a,b);joint.parent.getWorldQuaternion(pq);joint.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));joint.updateMatrixWorld(true)}
// turn the hand so the fingers wrap forward over the rim instead of pointing across it
const hand=bones[2],finger=hand.children.find(n=>/Finger2$/.test(n.name))||hand.children[0];if(finger){hand.updateMatrixWorld(true);hand.getWorldPosition(p);finger.getWorldPosition(a).sub(p).normalize();b.copy(want).applyQuaternion(car.getWorldQuaternion(pq));q.setFromUnitVectors(a,b);hand.parent.getWorldQuaternion(pq);hand.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));hand.updateMatrixWorld(true)}}}}}
