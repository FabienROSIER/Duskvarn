import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cableMechanics,stationOrigins,type StationSet} from './stations-modele.ts';
import type {CableState} from './cable.ts';
import type {BasketModel} from './bac-cable-blender.ts';

type Anchor=Readonly<{x:number;y:number;z:number}>;
type CableProfile=Readonly<{upper:Anchor;lower:Anchor}>;
type CablePose=Anchor&{load:number;visible:boolean;progress?:number};
const timber=0x594332,brass=0xb78a4c,rope=0x4d4230,brace=0xaa8058,sail=0x4b7467,peg=0xd6ac60;

function palette(g:T.BufferGeometry,hex:number){
 const out=g.index?g.toNonIndexed():g;
 if(out!==g)g.dispose();
 out.deleteAttribute('uv');
 const colorData=new Float32Array(out.getAttribute('position').count*3),c=new T.Color(hex);
 for(let i=0;i<colorData.length;i+=3)c.toArray(colorData,i);
 out.setAttribute('color',new T.BufferAttribute(colorData,3));return out;
}
type V=[number,number,number];
const vec=(p:V)=>new T.Vector3(...p);
function beam(from:V,to:V,r1:number,r2:number,hex:number,edges=5){
 const a=vec(from),b=vec(to),axis=new T.Vector3().subVectors(b,a);
 const geo=new T.CylinderGeometry(r1,r2,axis.length(),edges,1);
 geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
 geo.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
 return palette(geo,hex);
}
function block(w:number,h:number,l:number,at:V,hex:number, angle=0){
 const g=new T.BoxGeometry(w,h,l);
 g.rotateY(angle);g.translate(...at);return palette(g,hex);
}
function lineMesh(bits:T.BufferGeometry[],mat:T.Material){
 const g=mergeGeometries(bits);
 for(const i of bits)i.dispose();
 if(!g)throw new Error('Duskvarn : pièce du câble non assemblable');
 return new T.Mesh(g,mat);
}

export function basketGeometry(){
 const shell:T.BufferGeometry[]=[];
 shell.push(block(1.05,.14,.67,[0,-.20,0],timber));
 for(let i=0;i<3;i++){
   const h=-.13+i*.145;
   for(const side of [-1,1]){
     shell.push(block(1.04,.105,.065,[0,h,side*.33],i===1?brace:timber,side*.015));
     shell.push(block(.064,.102,.63,[side*.50,h,0],i===2?brace:timber));
   }
 }
 for(const i of [-1,1]){
   shell.push(beam([i*.40,.02,0],[i*.075,.53,0],.035,.035,brass));
   shell.push(beam([i*.46,-.20,-.35],[i*.46,.26,-.35],.045,.055,sail));
 }
 shell.push(beam([-.12,.57,0],[.12,.57,0],.105,.105,brass,8));
 const geo=mergeGeometries(shell)!;
 for(const part of shell)part.dispose();
 return geo;
}

/** Supports et ligne en un seul premier plan ; bac chargé et pierres restent des états distincts. */
export function makeCableRig(route:CableProfile,sharedBasket?:T.BufferGeometry){
 const root=new T.Group();
 const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92});
 const {upper:u,lower:l}=route,parts:T.BufferGeometry[]=[];
 const direction=new T.Vector2(l.x-u.x,l.z-u.z).normalize();
 const px=-direction.y,pz=direction.x;
 const at=(p:Anchor,x:number,y:number,along=0):V=>[p.x+px*x+direction.x*along,p.y+y,p.z+pz*x+direction.y*along];
 const station=(p:Anchor,high:boolean)=>{
   const foot=high?-2.55:-2.05;
   parts.push(beam(at(p,-.47,foot-.12),at(p,-.23,.20),.10,.14,timber),
              beam(at(p,.47,foot-.12),at(p,.23,.20),.105,.13,timber),
              beam(at(p,-.46,.04),at(p,.46,.04),.13,.14,brace),
              beam(at(p,-.40,foot+.30),at(p,.38,-.20),.05,.065,brace),
              beam(at(p,-.20,foot-.10,-.58),at(p,-.25,-.16),.065,.11,timber),
              beam(at(p,-.28,-.04),at(p,.28,-.04),.18,.18,brass,8),
              block(.22,.22,.21,at(p,.34,-.38),sail,.45));
   if(!high){
     parts.push(beam(at(p,.43,-.83),at(p,.72,-.83),.065,.09,brass),
                beam(at(p,.71,-.85),at(p,.71,-.50),.06,.06,peg));
   }
 };
 station(u,true);station(l,false);
 class Sag extends T.Curve<T.Vector3>{
   constructor(){super();}
   getPoint(t:number,target=new T.Vector3()){
     return target.set(T.MathUtils.lerp(u.x,l.x,t),T.MathUtils.lerp(u.y,l.y,t)-1.12*t*(1-t),T.MathUtils.lerp(u.z,l.z,t));
   }
 }
 const fallback=lineMesh(parts,mat);root.add(fallback);
 const tether=lineMesh([palette(new T.TubeGeometry(new Sag(),18,.023,4,false),rope)],mat);root.add(tether);
 const basket=new T.Group();basket.name='Bac du Goulet';
 const shell:T.Mesh=new T.Mesh(sharedBasket??basketGeometry(),mat);
 basket.add(shell);root.add(basket);
 const freight:T.Mesh[]=[];
 for(let i=0;i<4;i++){
   const stone=new T.IcosahedronGeometry(.15+i*.009,0);
   stone.scale(1.26,.73,1);stone.rotateY(.54+i*.523);
   stone.translate((i%2===0?-.21:.19),(i>1?.091:.04),(i>1?.14:-.13));
   const obj=lineMesh([palette(stone,i%2===0?0x7e8184:0x535e63)],mat);obj.visible=false;freight.push(obj);basket.add(obj);
 }
 basket.rotation.y=Math.atan2(direction.x,direction.y);
 let basketModel:BasketModel|undefined;
 function setBasket(newModel:BasketModel){
   if(basketModel)return;
   basketModel=newModel;
   const apply=(mesh:T.Mesh,part:BasketModel[keyof BasketModel])=>{
     if(mesh.geometry!==sharedBasket)mesh.geometry.dispose();
     mesh.geometry=part.geometry;mesh.material=part.material;
   };
   apply(shell,newModel.Basket);
   const stones=[newModel.Stone1,newModel.Stone2,newModel.Stone3,newModel.Stone4];
   for(let i=0;i<freight.length;i++)apply(freight[i],stones[i]);
 }
 const animated=new T.Group();
 let model:StationSet|undefined;
 let wheel:T.Mesh|undefined,drum:T.Mesh|undefined,crank:T.Mesh|undefined;
 function setStations(stationModel:StationSet){
   if(model)return true;
   // Les anciennes sections utilisaient +along vers le bas. Le GLB de la source est droitier :
   // +X transversal inchangé, +Z vers le haut du câble. Aucune modification du câble ou du bac.
   const yaw=Math.atan2(-direction.x,-direction.y);
   const upper=new T.Group(),lower=new T.Group();
   for(const [g,p] of [[upper,u],[lower,l]] as const){g.position.set(p.x,p.y,p.z);g.rotation.y=yaw;}
   upper.updateMatrix();lower.updateMatrix();
   const baseParts=([['UpperFrame',upper],['LowerFrame',lower]] as const).map(([k,g])=>{
     const src=stationModel[k].geometry, geo=src.index?src.toNonIndexed():src.clone();
     return geo.applyMatrix4(g.matrix);
   });
   const base=mergeGeometries(baseParts);
   for(const g of baseParts)g.dispose();
   if(!base)return false;
   function add(g:T.Group,k:'UpperWheel'|'LowerDrum'|'LowerCrank'){
     const p=stationModel[k],m=new T.Mesh(p.geometry,p.material);
     const [x,y,z]=stationOrigins[k];m.position.set(x,y,z);g.add(m);return m;
   }
   wheel=add(upper,'UpperWheel');drum=add(lower,'LowerDrum');crank=add(lower,'LowerCrank');
   model=stationModel;
   animated.add(new T.Mesh(base,stationModel.UpperFrame.material),upper,lower);
   root.remove(fallback);fallback.geometry.dispose();root.add(animated);
   return true;
 }
 function update(p:CablePose,phase?:CableState['phase'],braked=false,reduced=false){
   tether.visible=p.visible;basket.visible=p.visible;basket.position.set(p.x,p.y,p.z);
   for(let i=0;i<freight.length;i++)freight[i].visible=i<p.load;
   if(!model||!wheel||!drum||!crank)return 'repos';
   const angles=cableMechanics(p.progress??0,phase,braked,reduced);
   wheel.rotation.x=angles.wheel;drum.rotation.x=angles.drum;crank.rotation.x=angles.crank;
   return angles.state;
 }
 return {root,update,setStations,setBasket,dispose:()=>{
   const ownedByLoader=new Set([...(model?Object.values(model).map(p=>p.geometry):[]),...(basketModel?Object.values(basketModel).map(p=>p.geometry):[])]);
   root.traverse(o=>{if(o instanceof T.Mesh&&o.geometry!==sharedBasket&&!ownedByLoader.has(o.geometry))o.geometry.dispose();});
   mat.dispose();
 }};
}
