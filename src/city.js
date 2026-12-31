const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const toSeg=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)};
const inPoly=(x,z,pts)=>{let r=false;pts.forEach((a,i)=>{const b=pts.at(i-1);if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)r=!r});return r};
export const phase=(time,group,offset=0)=>{const t=(time+offset+group*12)%24;return t<10?'g':t<12?'y':'r'};
export function junctions(nodes,signals=[]){
const und=new Map(nodes.map(n=>[n,new Map()]));for(const n of nodes)for(const[m,,,w]of n.e){und.get(n).set(m,w);und.get(m).set(n,w)}
const out=[];for(const n of nodes){const nb=und.get(n);if(nb.size<3||Math.max(...nb.values())<10||(signals.length&&!signals.some(s=>dist(s,n)<50)))continue;
let j=out.find(j=>dist(j,n)<35);if(!j)out.push(j={x:n.x,z:n.z,nodes:[],approaches:[],offset:out.length*7%24});j.nodes.push(n)}
for(const j of out)for(const n of j.nodes)for(const[m,w]of und.get(n)){if(j.nodes.includes(m))continue;const l=dist(n,m)||1,dx=(n.x-m.x)/l,dz=(n.z-m.z)/l;j.ax??=dx;j.az??=dz;j.approaches.push({n,dx,dz,w,group:Math.abs(dx*j.ax+dz*j.az)>.7?0:1})}
return out}
// deterministic buildings on ground that no road, path or mapped area uses
export function fill({roads,blockers,shopZones=[],size=[600,560],max=2500}){const out=[];
for(let i=0,x0=-size[0];x0<=size[0];x0+=26,i++)for(let j=0,z0=-size[1];z0<=size[1];z0+=26,j++){
const seed=((i*73856093)^(j*19349663))>>>0;if(out.length>=max||seed%5===0)continue;
const w=12+seed%7,d=10+(seed>>>3)%5,r=Math.hypot(w,d)/2,x=x0+(seed>>>6)%3-1,z=z0+(seed>>>9)%3-1;
let gap=Infinity,rot=0;for(const[a,b,rw]of roads){const g=toSeg(x,z,a,b)-rw/2;if(g<gap){gap=g;rot=Math.atan2(a.z-b.z,b.x-a.x)}}
if(gap<r+3||blockers.some(p=>inPoly(x,z,p)||p.some((a,k)=>toSeg(x,z,a,p.at(k-1))<r+1)))continue;
out.push({x,z,w,d,rot,h:6+(seed>>>12)%5*3,seed,shop:shopZones.some(p=>inPoly(x,z,p))})}
return out}
export const daylight=h=>Math.max(0,Math.min(1,Math.sin((h-6)/12*Math.PI)*2.5+.2));
// fast "distance to the nearest road edge": segments are bucketed into 60 m cells
export function roadIndex(lines){const cells=new Map();for(const s of lines){const[a,b]=s;for(let i=Math.floor((Math.min(a.x,b.x)-40)/60);i<=(Math.max(a.x,b.x)+40)/60;i++)for(let j=Math.floor((Math.min(a.z,b.z)-40)/60);j<=(Math.max(a.z,b.z)+40)/60;j++){const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s)}}
return(x,z)=>{let m=1e9;for(const[a,b,w]of cells.get(Math.floor(x/60)+','+Math.floor(z/60))||[])m=Math.min(m,toSeg(x,z,a,b)-w/2);return m}}
