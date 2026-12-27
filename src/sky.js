import*as T from'../lib/three.module.min.js';
import{daylight}from'./city.js';
export function createSky(scene,sun,hemi,car,lamps,height){
let hour=10;const env=scene.environment,day=new T.Color('#a9c9e4'),night=new T.Color('#0b1026'),dusk=new T.Color('#e8905a');
const pts=new T.Points(new T.BufferGeometry().setFromPoints(lamps.map(([x,z])=>new T.Vector3(x,height,z))),new T.PointsMaterial({color:'#ffd58a',size:1.6}));
const pool=new T.InstancedMesh(new T.CircleGeometry(5,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffb75a',transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending}),lamps.length);
lamps.forEach(([x,z],i)=>pool.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.13,z)));
const beam=new T.SpotLight('#fff0cc',0,60,.55,.5,1.2);beam.position.set(0,.8,2.3);beam.target.position.set(0,0,14);car.add(beam,beam.target);scene.add(pts,pool);
const sky={get night(){return daylight(hour)<.35},clock:()=>`${String(hour|0).padStart(2,'0')}:${String((hour%1)*60|0).padStart(2,'0')}`,skip(){hour=(hour+3)%24},
update(dt){hour=(hour+dt/20)%24;const d=daylight(hour),c=night.clone().lerp(day,d).lerp(dusk,Math.max(0,.6-Math.abs(d-.4)*1.5));
scene.background.copy(c);scene.fog.color.copy(c);hemi.intensity=.35+1.65*d;sun.intensity=.2+1.6*d;sun.color.set(d>.6?'#fff1d0':d>.15?'#ffb070':'#8fa8ff');
const dark=sky.night;pts.visible=pool.visible=dark;beam.intensity=dark?160:0;scene.environment=dark?null:env}};
return sky}
