import * as T from 'three';
import type {makeFoursBlender} from './fours-blender.ts';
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
 let fallback:{stem:T.BufferGeometry;plate:T.BufferGeometry;mat:T.Material}|undefined;
 let previewMat:T.MeshBasicMaterial|undefined,loaded:Loaded|undefined,pending:Promise<boolean>|undefined,dead=false,previous:string|undefined;
 function freeFallback(){if(!fallback)return;fallback.stem.dispose();fallback.plate.dispose();fallback.mat.dispose();fallback=undefined;}
 function setup(){
   const stem=new T.CylinderGeometry(.075,.082,1,6).translate(0,.5,0),plate=new T.BoxGeometry(.18,.07,.18).translate(0,.035,0);
   const mat=new T.MeshStandardMaterial({color:0x666c62,roughness:.88,flatShading:true});fallback={stem,plate,mat};
   previewMat=new T.MeshBasicMaterial({color:0x58d9a8,transparent:true,opacity:.43,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
   meshes=[new T.InstancedMesh(stem,mat,CAP_PLACED),new T.InstancedMesh(plate,mat,CAP_PLACED),new T.InstancedMesh(stem,previewMat,CAP_PREVIEW),new T.InstancedMesh(plate,previewMat,CAP_PREVIEW)];
   const names=['Ferrures · tige','Ferrures · plaque','Ferrures aperçu · tige','Ferrures aperçu · plaque'];
   meshes.forEach((m,i)=>{m.name=names[i];m.count=0;m.visible=false;stage.add(m);});
 }
 function start(){if(pending||!assetUrl)return;
   // A loader error is only a cosmetic failure, the native measured feet stay visible.
   pending=loader(assetUrl).then(model=>{
     if(dead){model.dispose();return false;}
     loaded=model;const stem=model.model.FootStem,plate=model.model.FootPlate;
     meshes!.forEach((m,i)=>{const part=i%2?plate:stem;m.geometry=part.geometry;if(i<2)m.material=part.material;m.computeBoundingSphere();});
     freeFallback();return true;
   }).catch(()=>false);
 }
 function fill(pair:number,feet:readonly NonNullable<ReturnType<typeof ferrureMatrices>>[]){
   if(!meshes)return;
   for(let j=0;j<2;j++){
     const m=meshes[pair*2+j];m.count=feet.length;m.visible=feet.length>0;
     feet.forEach((f,i)=>m.setMatrixAt(i,j===0?f.stem:f.plate));
     m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
   }
 }
 return {
  set(placedFeet:readonly FerrureVisualFoot[],previewFeet:readonly FerrureVisualFoot[],valid:boolean,key:string){
   if(dead)return;
   // The key describes the caller's region/preview, the values catch a changed foot even on the same key.
   const snapshot=JSON.stringify([key,valid,placedFeet,previewFeet]);if(snapshot===previous)return;previous=snapshot;
   const actual=placedFeet.map(ferrureMatrices).filter((m):m is NonNullable<typeof m>=>m!==null).slice(0,CAP_PLACED);
   const ghost=previewFeet.map(ferrureMatrices).filter((m):m is NonNullable<typeof m>=>m!==null).slice(0,CAP_PREVIEW);
   if(!meshes){if(actual.length+ghost.length===0)return;setup();}
   previewMat!.color.setHex(valid?0x58d9a8:0xe37c6c);fill(0,actual);fill(1,ghost);
   if(actual.length+ghost.length>0)start();
  },
  counts:()=>({placedCount:meshes?.[0].count??0,previewCount:meshes?.[2].count??0}),
  ready:()=>pending??Promise.resolve(false),status:(): 'secours'|'blender'=>loaded?'blender':'secours',
  dispose(){if(dead)return;dead=true;meshes?.forEach(m=>{m.removeFromParent();m.dispose();});meshes=undefined;freeFallback();previewMat?.dispose();loaded?.dispose();loaded=undefined;}
 };
}
