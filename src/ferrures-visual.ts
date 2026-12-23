import * as T from 'three';
import type {makeFoursBlender} from './fours-blender.ts';
import {constructionDeadline,constructionRetryUrl} from './construction-blender.ts';
export type FerrureVisualFoot=Readonly<{x:number;z:number;ground:number;delta:number;length:number;normal:Readonly<{x:number;y:number;z:number}>}>;
const UP=new T.Vector3(0,1,0),identity=new T.Quaternion(),ANCHOR=.006,PLATE_HEIGHT=.07;
/** The native stem pivot is at its bottom and ends at length = H-ground-.22.
 * The plate rests on the local tangent plane, embedded just 6mm (not a new walkable surface). */
export function ferrureMatrices(f:FerrureVisualFoot):{stem:T.Matrix4;plate:T.Matrix4}|null{
 if(!Number.isFinite(f.x+f.z+f.ground+f.delta+f.length+f.normal.x+f.normal.y+f.normal.z)||f.ground<.36||f.length<=0||f.normal.y<=0)return null;
 const n=new T.Vector3(f.normal.x,f.normal.y,f.normal.z).normalize(),p=new T.Vector3(f.x,f.ground,f.z);
 return {stem:new T.Matrix4().compose(p,identity,new T.Vector3(1,f.length,1)),
   plate:new T.Matrix4().compose(p.clone().addScaledVector(n,-ANCHOR),new T.Quaternion().setFromUnitVectors(UP,n),new T.Vector3(1,Math.min(1,f.length/PLATE_HEIGHT),1))};
}
const CAP_PLACED=6,CAP_PREVIEW=2;
type Loaded=Awaited<ReturnType<typeof makeFoursBlender>>;
type Loader=(url:string)=>Promise<Loaded>;
const defaultLoader:Loader=async(url)=>(await import('./fours-blender.ts')).makeFoursBlender(url);
/** One stem batch + one plate batch per actual/ghost state. Nothing is loaded or allocated
 * before the first necessary foot; the ghost uses the existing construction tint/opacity. */
export function makeFerrureBatch(stage:T.Object3D,assetUrl=new URL('./assets/fours-cloches.glb',import.meta.url).href,loader:Loader=defaultLoader){
 let meshes:T.InstancedMesh<T.BufferGeometry,T.Material>[]|undefined;
 let previewMat:T.MeshBasicMaterial|undefined,loaded:Loaded|undefined,pending:Promise<boolean>|undefined,dead=false,previous:string|undefined;
 let wanted=false,attempt=0,modelStatus:'chargement'|'indisponible'|'blender'='chargement';
 type Matrix=NonNullable<ReturnType<typeof ferrureMatrices>>;
 let actual:Matrix[]=[],ghost:Matrix[]=[],valid=true;
 function setup(model:Loaded){
   const stem=model.model.FootStem,plate=model.model.FootPlate;
   previewMat=new T.MeshBasicMaterial({color:0x58d9a8,transparent:true,opacity:.43,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
   meshes=[new T.InstancedMesh(stem.geometry,stem.material,CAP_PLACED),new T.InstancedMesh(plate.geometry,plate.material,CAP_PLACED),new T.InstancedMesh(stem.geometry,previewMat,CAP_PREVIEW),new T.InstancedMesh(plate.geometry,previewMat,CAP_PREVIEW)];
   const names=['Ferrures · tige','Ferrures · plaque','Ferrures aperçu · tige','Ferrures aperçu · plaque'];
   meshes.forEach((m,i)=>{m.name=names[i];m.count=0;m.visible=false;stage.add(m);});
 }
 function start(retry=false){
   if(dead||loaded||pending||attempt&&!retry)return pending??Promise.resolve(!!loaded);
   if(!assetUrl){modelStatus='indisponible';return Promise.resolve(false);}
   modelStatus='chargement';const n=++attempt;
   pending=constructionDeadline(()=>loader(constructionRetryUrl(assetUrl,n))).then(model=>{
     if(dead){model.dispose();return false;}
     loaded=model;setup(model);apply();modelStatus='blender';return true;
   }).catch(()=>{if(!dead)modelStatus='indisponible';return false;}).finally(()=>{pending=undefined;});return pending;
 }
 function fill(pair:number,feet:readonly Matrix[]){
   if(!meshes)return;
   for(let j=0;j<2;j++){
     const m=meshes[pair*2+j];m.count=feet.length;m.visible=feet.length>0;
     feet.forEach((f,i)=>m.setMatrixAt(i,j===0?f.stem:f.plate));
     m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
   }
 }
 function apply(){if(!meshes)return;previewMat!.color.setHex(valid?0x58d9a8:0xe37c6c);fill(0,actual);fill(1,ghost);}
 return {
  set(placedFeet:readonly FerrureVisualFoot[],previewFeet:readonly FerrureVisualFoot[],isValid:boolean,key:string){
   if(dead)return;
   const snapshot=JSON.stringify([key,isValid,placedFeet,previewFeet]);if(snapshot===previous)return;previous=snapshot;
   actual=placedFeet.map(ferrureMatrices).filter((m):m is Matrix=>m!==null).slice(0,CAP_PLACED);
   ghost=previewFeet.map(ferrureMatrices).filter((m):m is Matrix=>m!==null).slice(0,CAP_PREVIEW);valid=isValid;
   apply();if(actual.length+ghost.length>0){wanted=true;void start();}
  },
  counts:()=>({placedCount:meshes?.[0].count??0,previewCount:meshes?.[2].count??0}),
  ready:()=>pending??Promise.resolve(!!loaded),status:()=>modelStatus,wanted:()=>wanted,retry:()=>wanted?start(true):Promise.resolve(false),
  dispose(){if(dead)return;dead=true;meshes?.forEach(m=>{m.removeFromParent();m.dispose();});meshes=undefined;previewMat?.dispose();loaded?.dispose();loaded=undefined;}
 };
}
