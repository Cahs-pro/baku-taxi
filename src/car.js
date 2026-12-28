import*as T from'../lib/three.module.min.js';
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.4,envMapIntensity:.25,...o});
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const stripe=tex(1024,48,g=>{for(let i=0;i<86;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#111':'#dca13c';g.fillRect(i*12,j*12,12,12)}g.font='bold 46px Arial';for(const x of[360,620]){g.fillStyle='#dca13c';g.fillRect(x,0,130,48);g.fillStyle='#111';g.fillText('TAXI',x+6,41)}});
export function makeCar(){
const car=new T.Group(),body=new T.Group();car.add(body);
const paint=M('#dca13c',{metalness:.2,roughness:.45}),chrome=M('#ddd',{metalness:1,roughness:.15}),black=M('#151515'),glass=M('#345',{transparent:true,opacity:.4,metalness:.5}),seat=M('#242a33');
const add=(g,m,x,y,z,p=body)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const box=(w,h,d,m,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const side=(pts,w,m)=>{const s=new T.Shape();pts(s);const g=new T.ExtrudeGeometry(s,{depth:w-.14,bevelThickness:.07,bevelSize:.05,bevelOffset:-.05,bevelSegments:4,curveSegments:24});g.rotateY(-Math.PI/2);return add(g,m,w/2-.07,0,0)};
side(s=>{s.moveTo(-2.3,.4);s.lineTo(-1.82,.4);s.absarc(-1.4,.34,.42,Math.PI,0,true);s.lineTo(.98,.4);s.absarc(1.4,.34,.42,Math.PI,0,true);s.lineTo(2.3,.4);s.lineTo(2.3,.9);s.lineTo(.85,1.02);s.lineTo(-2.3,1)},1.76,paint);
side(s=>{s.moveTo(-1.35,1);s.lineTo(-.95,1.45);s.lineTo(.3,1.45);s.lineTo(.85,1.01)},1.6,glass);
box(1.62,.06,1.33,paint,0,1.47,-.33);
for(const x of[-.79,.79]){for(const[z,h,r]of[[.57,.69,-.9],[-.3,.45,0],[-1.15,.6,.73]])box(.05,h,.07,paint,x,1.23,z).rotation.x=r;
const p=add(new T.PlaneGeometry(4.55,.2),new T.MeshStandardMaterial({map:stripe}),x*1.122,.85,0);p.rotation.y=Math.sign(x)*Math.PI/2;
box(.02,.05,4.5,chrome,x*1.12,.72,0);box(.02,.14,2,black,x*1.12,.47,0);box(.2,.13,.08,chrome,x*1.25,1.12,.7);
for(const z of[-.75,.1])box(.03,.04,.18,chrome,x*1.13,.93,z)}
box(.7,.34,.05,chrome,0,.74,2.31);for(let i=0;i<6;i++)box(.62,.018,.02,black,0,.62+i*.047,2.34);
add(new T.TorusGeometry(.055,.01,6,16),chrome,0,1.02,2.18);
const head=M('#fff',{emissive:'#ffc',emissiveIntensity:.5}),tail=M('#a11',{emissive:'#f00',emissiveIntensity:.15}),rev=M('#ddd',{emissive:'#fff',emissiveIntensity:0});
for(const s of[-1,1]){for(const x of[.47,.63]){const l=add(new T.CylinderGeometry(.08,.08,.04,16),head,s*x,.74,2.31);l.rotation.x=Math.PI/2}
box(.14,.2,.05,M('#e70'),s*.8,.74,2.31);box(.55,.2,.05,tail,s*.57,.76,-2.31);box(.13,.18,.06,rev,s*.34,.76,-2.31)}
for(const z of[2.38,-2.38]){box(1.86,.1,.14,chrome,0,.52,z);box(1.88,.07,.12,black,0,.44,z)}
const plate=new T.MeshStandardMaterial({map:tex(256,64,g=>{g.fillStyle='#e6ad3b';g.fillRect(0,0,256,64);g.fillStyle='#111';g.font='bold 46px Arial';g.fillText('MB W123',20,48)})});
for(const s of[-1,1])add(new T.PlaneGeometry(.55,.14),plate,0,.52,s*2.46).rotation.y=s>0?0:Math.PI;
const sign=new T.MeshStandardMaterial({map:tex(128,64,g=>{g.fillStyle='#f28c18';g.fillRect(0,0,128,64);g.fillStyle='#111';for(let i=0;i<16;i++)for(let j=0;j<2;j++)if((i+j)%2)g.fillRect(i*8,j*8,8,8);g.font='bold 34px Arial';g.fillText('TAXI',22,52)})});
box(.6,.2,.22,sign,0,1.6,-.2);
box(1.55,.14,.3,black,0,1.02,.62);box(.45,.09,.05,M('#eee'),.38,1.11,.56);
const wheel=add(new T.TorusGeometry(.19,.022,8,28),black,.38,1.06,.4);box(.36,.03,.02,black,0,0,0,wheel);
box(.05,.2,.05,chrome,0,.98,.25);box(.24,.08,.03,black,0,1.38,.3);
for(const z of[-.25,-1.05])for(const x of[-.4,.4]){box(.55,.4,.12,seat,x,.92,z-.1);box(.28,.14,.08,seat,x,1.2,z-.12)}
const wheels=[];for(const z of[1.4,-1.4])for(const x of[-.8,.8]){const h=new T.Group(),r=new T.Group();h.position.set(x,.33,z);h.add(r);car.add(h);
for(const[rad,w,m]of[[.33,.22,black],[.23,.23,chrome],[.11,.25,paint]])add(new T.CylinderGeometry(rad,rad,w,24),m,0,0,0,r).rotation.z=Math.PI/2;
box(.26,.04,.19,chrome,0,0,0,r);wheels.push({h,r,front:z>0})}
return{car,body,paint,sign,wheels,wheel,tail,rev}}
