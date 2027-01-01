import{CARS}from'./cars.js';
import*as T from'../lib/three.module.min.js';
// paint, roof sign, wheels, dents and repair for the W123
export function createGarage(C,save,persist,onText,onCar){const G=save.garage??={paint:'#dca13c',hub:'#dca13c',sign:'#ffffff',damage:0},parts=[];
C.body.traverse(o=>{if(o.isMesh&&o.material===C.paint&&o.geometry.type==='ExtrudeGeometry')parts.push([o.geometry,o.geometry.attributes.position.array.slice()])});
const hub=C.paint.clone(),sign=C.sign;C.wheels.forEach(w=>w.r.children.forEach(o=>{if(o.material===C.paint)o.material=hub}));
let extra;const apply=()=>{extra?.paint(G.paint);extra?.sign.color.set(G.sign);C.paint.color.set(G.paint);hub.color.set(G.hub);sign.color.set(G.sign)};apply();
// offsets depend only on a vertex's position, so triangles that share it move together and never split
function dent(front){G.damage=Math.min(1,G.damage+.12);for(const[g]of parts){const a=g.attributes.position;for(let i=0;i<a.count;i++){const z=a.getZ(i);if(front?z<1.6:z>-1.6)continue;const n=Math.sin(Math.round(a.getX(i)*100)*12.9898+Math.round(a.getY(i)*100)*78.233+Math.round(z*100)*37.7)*43758.5453,k=n-Math.floor(n);if(k<.35)a.setZ(i,z-(front?1:-1)*k*.1)}a.needsUpdate=true}}
function repair(){for(const[g,orig]of parts){g.attributes.position.array.set(orig);g.attributes.position.needsUpdate=true;g.computeVertexNormals()}G.damage=0}
const box=document.createElement('div');box.id='garage';box.hidden=true;document.body.append(box);
const row=(title,key,price,list)=>{const p=document.createElement('p');p.textContent=`${title} (${price} ₼): `;for(const c of list){const b=document.createElement('button');b.style.background=c;b.ariaLabel=title+' '+c;b.onclick=()=>buy(price,()=>{G[key]=c});p.append(b)}box.append(p)};
function buy(price,action){if(save.money<price)return onText('Pul çatmır. Sifariş yerinə yetirin.');save.money-=price;action();apply();persist();show()}
function show(){box.replaceChildren(`Qaraj · Balans: ${save.money.toFixed(2)} ₼ · Zədə: ${Math.round(G.damage*100)}%`);
const own=save.cars??=[],list=document.createElement('p');list.textContent='Maşınlar: ';for(const[id,c]of Object.entries(CARS)){const has=!c.price||own.includes(id),b=document.createElement('button');b.className='wide';b.textContent=(save.car||'mondeo')===id?c.name+' ✓':has?c.name:`${c.name} — ${c.price} ₼`;b.onclick=()=>{if(has){save.car=id;onCar(id);show()}else buy(c.price,()=>{own.push(id);save.car=id;onCar(id)})};list.append(b)}box.append(list);
row('Rəng (Mondeo)','paint',5,['#dca13c','#c0392b','#1f4e79','#f4f4f4','#111111','#6c2d82']);row('Disk (W123)','hub',2,['#dca13c','#d5d8dc','#222222','#b7950b']);row('Dam lövhəsi','sign',1,['#ffffff','#7dff9a','#7fd4ff']);
const fix=document.createElement('button');fix.textContent='Təmir et (5 ₼)';fix.className='wide';fix.onclick=()=>buy(5,repair);const close=document.createElement('button');close.textContent='Bağla';close.className='wide';close.onclick=()=>box.hidden=true;const code=document.createElement('input'),ok=document.createElement('button');code.placeholder='Kod';code.ariaLabel='Kod';ok.textContent='Tətbiq et';ok.className='wide';
const redeem=()=>{if(code.value.trim().toLowerCase()==='cahs1234'){save.money+=1000;persist();show()}else{code.value='';code.placeholder='Kod yanlışdır'}};ok.onclick=redeem;code.onkeydown=e=>{if(e.key==='Enter')redeem()};
box.append(fix,close,document.createElement('br'),code,ok)}
return{car(m){extra=m;for(const g of m.parts)parts.push([g,g.attributes.position.array.slice()]);apply()},open(){show();box.hidden=false},dent}}
export function createDoor(C){const paint=C.paint,dark=new T.MeshLambertMaterial({color:'#15110e'}),add=(p,w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
const hole=add(C.body,.02,.52,.86,dark,-.925,.73,-.33),hinge=new T.Group();hinge.position.set(-.945,0,.11);C.body.add(hinge);add(hinge,.05,.55,.88,paint,0,.73,-.44);add(hinge,.04,.05,.8,paint,.05,1.43,-.45);add(hinge,.04,.45,.05,paint,.05,1.2,-.85);
const seated=new T.Group();add(seated,.4,.45,.25,new T.MeshLambertMaterial({color:'#2b4a6f'}),0,1.05,0);add(seated,.24,.27,.24,new T.MeshLambertMaterial({color:'#c98f6b'}),0,1.42,0);add(seated,.26,.1,.26,new T.MeshLambertMaterial({color:'#1d1510'}),0,1.58,-.02);seated.position.set(-.4,0,-.75);C.body.add(seated);
let t=0;return{open(){t=2.2},update(dt,riding){t=Math.max(0,t-dt);const a=Math.min(1,t*2,(2.2-t)*2);hole.visible=hinge.visible=t>0;hinge.rotation.y=-Math.max(0,a)*1.1;seated.visible=riding}}}
