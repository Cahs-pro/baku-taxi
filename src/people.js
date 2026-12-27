import*as T from'../lib/three.module.min.js';
import{GLTFLoader}from'../lib/loaders/GLTFLoader.js';
import{clone}from'../lib/utils/SkeletonUtils.js';
const loader=new GLTFLoader(),cache={};
export function human(i,fallback){const g=new T.Group();g.add(fallback);let mixer,acts,cur,last=performance.now();
const name=`character-${i%2?'female':'male'}-${'abcdef'[(i>>1)%6]}`;
(cache[name]??=loader.loadAsync(`assets/people/${name}.gltf`)).then(f=>{const m=clone(f.scene);f.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(f.scene);m.scale.setScalar(1.75/(b.max.y-b.min.y));g.clear();g.add(m);mixer=new T.AnimationMixer(m);acts=Object.fromEntries(f.animations.map(a=>[a.name,mixer.clipAction(a)]))}).catch(e=>console.warn(name,e));
g.walk=a=>{const now=performance.now(),dt=Math.min((now-last)/1000,.1);last=now;if(!mixer)return fallback.walk(a);const want=a?'walk':'idle';if(want!==cur){acts[cur]?.fadeOut(.2);acts[want]?.reset().fadeIn(.2).play();cur=want}mixer.update(dt)};
return g}
