// sedan cabin built to the game's driver seat; live cluster and navigation screen
import*as T from'../lib/three.module.min.js';
import{RoundedBoxGeometry as RB}from'../lib/geometries/RoundedBoxGeometry.js';
export function buildCabin(paint){const g=new T.Group();
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return[c.getContext('2d'),t]};
const[n,grain]=canvas(256,256);n.fillStyle='#ccc';n.fillRect(0,0,256,256);for(let i=0;i<9000;i++){n.fillStyle=i%2?'#fff':'#999';n.fillRect(i*97%256,i*i*13%256,2,2)}grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(5,5);
const M=(color,o)=>new T.MeshStandardMaterial({color,roughness:.75,envMapIntensity:.25,...o}),leather=M('#2b2c2f',{map:grain,bumpMap:grain,bumpScale:.4}),soft=M('#56534e',{map:grain}),liner=M('#8d8981'),gloss=M('#08090b',{roughness:.15}),chrome=M('#cfd3d8',{metalness:.9,roughness:.2});
const add=(p,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o},box=(w,h,d,m,x,y,z,r=.012,p=g)=>add(p,new RB(w,h,d,3,Math.min(r,w/2,h/2,d/2)),m,x,y,z);
const side=(pts,w,m)=>{const s=new T.Shape();s.moveTo(...pts[0]);s.splineThru(pts.slice(1).map(p=>new T.Vector2(...p)));const geo=new T.ExtrudeGeometry(s,{depth:w-.06,bevelThickness:.03,bevelSize:.012,bevelSegments:4,curveSegments:24});geo.rotateY(-Math.PI/2);return add(g,geo,m,w/2-.03,0,0)};
const beam=(a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(g,new T.CapsuleGeometry(r,A.distanceTo(B),4,10),m,0,0,0);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())};
side([[.55,.7],[.49,.92],[.55,.99],[.72,1.01],[.98,.965],[.98,.7]],1.74,leather);box(1.72,.15,.06,soft,0,.83,.49,.03);box(1.7,.007,.012,chrome,0,.912,.457);
for(const x of[-.74,-.27,.15,.74]){box(.14,.05,.03,gloss,x,.955,.485);for(const j of[-1,1])box(.125,.004,.008,chrome,x,.955+j*.011,.467)}
box(.42,.165,.05,gloss,.4,1.055,.54,.03);box(.46,.028,.13,leather,.4,1.15,.525,.014);
const[a,dial]=canvas(380,140),[s,screen]=canvas(320,190);const flat=(w,h,t,x,y,z)=>add(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}),x,y,z).rotation.y=Math.PI;
flat(.38,.14,dial,.4,1.058,.508);box(.34,.21,.03,gloss,-.04,1.045,.53);flat(.31,.184,screen,-.04,1.045,.508);
box(.3,.24,.72,soft,0,.6,.14,.06);box(.16,.012,.3,gloss,0,.726,.16);beam([0,.72,.2],[0,.83,.16],.012,chrome);box(.06,.07,.06,leather,0,.86,.155,.03);
for(const x of[-1,1]){beam([x*.84,1,.9],[x*.72,1.57,.3],.032,liner);box(.08,.46,1.45,leather,x*.9,.76,-.08,.03);box(.1,.06,.7,soft,x*.84,.82,-.1,.025);box(.02,.012,1.45,chrome,x*.86,.995,-.08);box(.02,.025,.12,chrome,x*.85,.9,.18);box(.19,.12,.09,paint,x*1.03,1.07,.74,.045)}
box(1.52,.06,.42,liner,0,1.615,.1,.03);box(.22,.075,.035,gloss,0,1.505,.34,.02);beam([0,1.59,.3],[0,1.53,.34],.008,gloss);
side([[.98,.9],[.99,.965],[1.3,.965],[1.7,.925],[2.15,.84],[2.25,.72]],1.62,paint);for(const x of[-.3,.3])beam([x,.978,1.05],[x*.8,.88,2.05],.006,paint);
const hub=new T.Vector3(.4,.99,.32),wheel=new T.Group(),tilt=new T.Group();wheel.position.copy(hub);tilt.rotation.x=.37;wheel.add(tilt);g.add(wheel);
add(tilt,new T.TorusGeometry(.18,.022,16,64),leather,0,0,0);for(const k of[0,Math.PI,-Math.PI/2])box(.14,.042,.022,gloss,Math.cos(k)*.105,Math.sin(k)*.105,0,.01,tilt).rotation.z=k;
box(.13,.105,.05,leather,0,-.005,-.008,.025,tilt);add(tilt,new T.TorusGeometry(.024,.004,8,32),chrome,0,0,-.035);
function draw({kmh,rpm,gear,map}){a.fillStyle='#05080c';a.fillRect(0,0,380,140);a.textAlign='center';
for(const[x,v,max,label]of[[70,rpm,6000,'RPM'],[310,kmh,200,'KM/H']]){a.lineWidth=9;for(const[col,f]of[['#1c2733',1],['#35b6ff',Math.min(v/max,1)]]){a.strokeStyle=col;a.beginPath();a.arc(x,72,52,2.36,2.36+4.71*f);a.stroke()}a.fillStyle='#9fb4c8';a.font='15px Arial';a.fillText(label,x,78)}
a.fillStyle='#fff';a.font='bold 58px Arial';a.fillText(Math.round(kmh),190,82);a.fillStyle='#ffb52e';a.font='bold 26px Arial';a.fillText(gear,190,120);dial.needsUpdate=true;
s.fillStyle='#0d141c';s.fillRect(0,0,320,190);s.drawImage(map,65,0,190,190);screen.needsUpdate=true}
return{group:g,wheel,hub,draw}}
