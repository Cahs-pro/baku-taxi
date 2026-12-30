// realistic avatars and motions: Microsoft Rocketbox (MIT), see assets/people/LICENSE-Rocketbox.md
import*as T from'../lib/three.module.min.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
import{clone}from'../lib/utils/SkeletonUtils.js';
const loader=new GLTFLoader(),textures=new T.TextureLoader(),cache={},mats={};
const load=f=>cache[f]??=loader.loadAsync(`assets/people/${f}.glb`);
function mat(name,part){return mats[name+part]??=(()=>{const hair=part==='opacity',map=textures.load(`assets/people/${name}_${part}.${hair?'png':'jpg'}`);map.flipY=false;map.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map,transparent:hair,alphaTest:hair?.35:0,side:hair?T.DoubleSide:T.FrontSide})})()}
const NAMES=['Male_Adult_01','Female_Adult_01','Male_Adult_03','Female_Adult_02'];
export function human(i,fallback){const g=new T.Group();g.userData.female=i%2===1;g.add(fallback);let mixer,acts,cur,last=performance.now();const name=NAMES[i%4],s=name[0].toLowerCase();
Promise.all([load(name),load(s+'_walk'),load(s+'_idle')]).then(([body,walk,idle])=>{const m=clone(body.scene);m.traverse(o=>{if(o.isMesh){o.material=mat(name,o.material.name.split('_')[1]);o.frustumCulled=false}});
body.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(body.scene);m.scale.multiplyScalar(1.75/(b.max.y-b.min.y));g.clear();g.add(m);mixer=new T.AnimationMixer(m);
// rotations only: the walk stays in place and the game moves the person
const act=f=>{const c=f.animations[0].clone();c.tracks=c.tracks.filter(t=>t.name.endsWith('.quaternion'));return mixer.clipAction(c)};acts={walk:act(walk),idle:act(idle)}}).catch(e=>console.warn(name,e));
g.walk=a=>{const now=performance.now(),dt=Math.min((now-last)/1000,.1);last=now;if(!mixer)return fallback.walk(a);const want=a?'walk':'idle';if(want!==cur){acts[cur]?.fadeOut(.2);acts[want].reset().fadeIn(.2).play();cur=want}mixer.update(dt)};
return g}
