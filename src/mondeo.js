import*as T from'../lib/three.module.min.js';
import{OBJLoader}from'../lib/loaders/OBJLoader.js';
const at=n=>`assets/mondeo/${n}`;
export async function loadMondeo(){
const[obj,img]=await Promise.all([new OBJLoader().loadAsync(at('mondeo.obj')),new T.ImageLoader().loadAsync(at('dif.jpg'))]);
const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const c=canvas.getContext('2d',{willReadFrequently:true});
const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
// repaint only the yellow body pixels, keeping glass, checkers and lights
function paint(hex){c.drawImage(img,0,0);if(hex&&hex!=='#dca13c'){const d=c.getImageData(0,0,1024,1024),p=d.data,n=parseInt(hex.slice(1),16),to=[n>>16,n>>8&255,n&255];
for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1];if(r>80&&g>r*.4&&g<r*.85&&p[i+2]<g*.6)for(let k=0;k<3;k++)p[i+k]=to[k]*r/200}c.putImageData(d,0,0)}map.needsUpdate=true}
paint();const tex=n=>new T.TextureLoader().load(at(n+'.jpg'));
const mat=new T.MeshStandardMaterial({map,normalMap:tex('normal'),roughnessMap:tex('rough'),metalnessMap:tex('metal'),metalness:.6,aoMap:tex('ao'),envMapIntensity:.6}),sign=mat.clone();
const S=4.6/193.7,group=new T.Group(),wheels=[],parts=[],names=['MONDEO_W_LF','MONDEO_W_RF','MONDEO_W_LB','MONDEO_W_RB'];
obj.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;g.scale(S,S,S);g.translate(0,.611,0);const m=new T.Mesh(g,o.name==='TAXI'?sign:mat);m.castShadow=true;const i=names.indexOf(o.name);
if(i<0)parts.push(g);else{g.computeBoundingBox();const at=g.boundingBox.getCenter(new T.Vector3());g.translate(-at.x,-at.y,-at.z);m.position.copy(at);wheels[i]=m}group.add(m)});
if(wheels.filter(Boolean).length!==4)throw Error('Mondeo wheels not found');
return{group,wheels,parts,paint,sign}}
