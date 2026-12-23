import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cableMechanics,stationOrigins,type StationSet} from './stations-modele.ts';
import type {CableState} from './cable.ts';
import type {BasketModel} from './bac-cable-blender.ts';

type Anchor=Readonly<{x:number;y:number;z:number}>;
type CableProfile=Readonly<{upper:Anchor;lower:Anchor}>;
type CablePose=Anchor&{load:number;visible:boolean;progress?:number};
const rope=0x4d4230;
function palette(g:T.BufferGeometry,hex:number){const out=g.index?g.toNonIndexed():g;if(out!==g)g.dispose();out.deleteAttribute('uv');const colors=new Float32Array(out.getAttribute('position').count*3),c=new T.Color(hex);for(let i=0;i<colors.length;i+=3)c.toArray(colors,i);out.setAttribute('color',new T.BufferAttribute(colors,3));return out;}

/** Le tether physique historique est conservé dans ce lot. Bâtis, bac et fret sont exclusivement Blender. */
export function makeCableRig(route:CableProfile){
 const root=new T.Group();
 const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92});
 const {upper:u,lower:l}=route;
 const direction=new T.Vector2(l.x-u.x,l.z-u.z).normalize();
 class Sag extends T.Curve<T.Vector3>{
   constructor(){super();}
   getPoint(t:number,target=new T.Vector3()){
     return target.set(T.MathUtils.lerp(u.x,l.x,t),T.MathUtils.lerp(u.y,l.y,t)-1.12*t*(1-t),T.MathUtils.lerp(u.z,l.z,t));
   }
 }
 const tether=new T.Mesh(palette(new T.TubeGeometry(new Sag(),18,.023,4,false),rope),mat);tether.name='Câble physique historique';tether.visible=false;root.add(tether);
 const basket=new T.Group();basket.name='Bac du Goulet';basket.visible=false;root.add(basket);
 const freight:T.Mesh[]=[];
 basket.rotation.y=Math.atan2(direction.x,direction.y);
 let basketModel:BasketModel|undefined;
 function setBasket(newModel:BasketModel){
   if(basketModel)return;
   basketModel=newModel;
   const add=(name:keyof BasketModel)=>{const part=newModel[name],m=new T.Mesh(part.geometry,part.material);m.name=name;basket.add(m);return m;};
   add('Basket');for(const name of ['Stone1','Stone2','Stone3','Stone4'] as const){const m=add(name);m.visible=false;freight.push(m);}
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
   root.add(animated);
   return true;
 }
 function update(p:CablePose,phase?:CableState['phase'],braked=false,reduced=false){
   tether.visible=!!model&&p.visible;basket.visible=!!basketModel&&!!model&&p.visible;basket.position.set(p.x,p.y,p.z);
   for(let i=0;i<freight.length;i++)freight[i].visible=p.visible&&i<p.load;
   if(!model||!wheel||!drum||!crank)return 'repos';
   const angles=cableMechanics(p.progress??0,phase,braked,reduced);
   wheel.rotation.x=angles.wheel;drum.rotation.x=angles.drum;crank.rotation.x=angles.crank;
   return angles.state;
 }
 return {root,update,setStations,setBasket,dispose:()=>{
   const ownedByLoader=new Set([...(model?Object.values(model).map(p=>p.geometry):[]),...(basketModel?Object.values(basketModel).map(p=>p.geometry):[])]);
   root.traverse(o=>{if(o instanceof T.Mesh&&!ownedByLoader.has(o.geometry))o.geometry.dispose();});
   mat.dispose();
 }};
}
