import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cableMechanics,stationOrigins,type StationSet} from './stations-modele.ts';
import type {CableState} from './cable.ts';
import type {BasketModel} from './bac-cable-blender.ts';
import {tetherMatrices,TETHER_SEGMENTS,type TetherModel} from './tether-goulet-modele.ts';

type Anchor=Readonly<{x:number;y:number;z:number}>;
type CableProfile=Readonly<{upper:Anchor;lower:Anchor}>;
type CablePose=Anchor&{load:number;visible:boolean;progress?:number};
/** Tous les objets physiques de la ligne sont des pièces Blender validées. */
export function makeCableRig(route:CableProfile){
 const root=new T.Group();
 const {upper:u,lower:l}=route;
 const direction=new T.Vector2(l.x-u.x,l.z-u.z).normalize();
 let tether:T.InstancedMesh|undefined,tetherModel:TetherModel|undefined;
 function setTether(source:TetherModel){
   if(tether)return;
   tetherModel=source;tether=new T.InstancedMesh(source.geometry,source.material,TETHER_SEGMENTS);
   tether.name='Câble physique du Goulet · segments Blender';tether.visible=false;
   tetherMatrices(route).forEach((m,i)=>tether!.setMatrixAt(i,m));tether.instanceMatrix.needsUpdate=true;tether.computeBoundingBox();tether.computeBoundingSphere();root.add(tether);
 }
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
   if(tether)tether.visible=!!model&&p.visible;basket.visible=!!basketModel&&!!model&&!!tether&&p.visible;basket.position.set(p.x,p.y,p.z);
   for(let i=0;i<freight.length;i++)freight[i].visible=p.visible&&i<p.load;
   if(!model||!wheel||!drum||!crank)return 'repos';
   const angles=cableMechanics(p.progress??0,phase,braked,reduced);
   wheel.rotation.x=angles.wheel;drum.rotation.x=angles.drum;crank.rotation.x=angles.crank;
   return angles.state;
 }
 return {root,update,setStations,setBasket,setTether,dispose:()=>{
   const ownedByLoader=new Set([...(model?Object.values(model).map(p=>p.geometry):[]),...(basketModel?Object.values(basketModel).map(p=>p.geometry):[]),...(tetherModel?[tetherModel.geometry]:[])]);
   root.traverse(o=>{if(o instanceof T.Mesh&&!ownedByLoader.has(o.geometry))o.geometry.dispose();});
   tether?.dispose();
 }};
}
