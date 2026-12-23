/** Optional LAB view. Caller MUST prove current native Combe GLB is mounted.
 * The carried galet is inventory-owned (not a falsely mounted second copy).
 * No public renderer calls this view. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {heatStonePresentation} from './massif-pierre.ts';
import type {MassifSession} from './massif.ts';
const ASSET=new URL('../art/massif-pierre-chauffe/PierreChauffe.glb',import.meta.url).href;
export function makeHeatStoneView(assetUrl:string|null=ASSET,deadlineMs=12000){
 const group=new T.Group();group.name='massif-pierre-chauffe';group.visible=false;
 let state:'loading'|'blender'|'missing'='loading',source:T.Object3D|undefined,dead=false,expired=false;
 let last:MassifSession|null=null,baseModel:string|null=null;
 function sync(s:MassifSession|null,combeModel:string|null){
  if(dead)return;last=s;baseModel=combeModel;
  const p=s?.massif?.trip&&heatStonePresentation(s)?.source;
  group.visible=state==='blender'&&!!p&&combeModel==='GisementAlpin';
  if(p)group.position.set(p.x,p.y,p.z);
 }
 const select=(scene:T.Object3D)=>{
  scene.updateWorldMatrix(true,true);const meshes:T.Mesh[]=[];scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});if(meshes.length!==2)throw Error('Deux objets Blender distincts requis.');
  const identity=new T.Matrix4().elements;
  const v=scene.getObjectByName('VeineFerrugineuse'),g=scene.getObjectByName('GaletChauffe');
  if(!(v instanceof T.Mesh)||!(g instanceof T.Mesh)||meshes.some(m=>!(m.material instanceof T.MeshStandardMaterial)||!m.material.map||m.material.emissive.getHex()!==0||m.matrixWorld.elements.some((x,i)=>Math.abs(x-identity[i])>1e-6)||!m.geometry.hasAttribute('uv')))throw Error('Pierre Blender invalide.');
  const a=v.geometry.getAttribute('position');for(let i=0;i<a.count;i++)if(Math.hypot(a.getX(i),a.getZ(i))>1.15||a.getY(i)<0||a.getY(i)>1.1)throw Error('Veine hors gisement.');
  g.geometry.computeBoundingBox();const b=g.geometry.boundingBox!,dim=b.getSize(new T.Vector3());if(dim.distanceTo(new T.Vector3(.14,.06,.09))>1e-5)throw Error('Galet hors gabarit.');
  g.visible=false;v.castShadow=false;v.receiveShadow=true;
 };
 let finish!:()=>void;const ready=new Promise<void>(r=>finish=r);
 const timer=setTimeout(()=>{expired=true;state='missing';group.visible=false;finish();},deadlineMs);
 async function load(){
  if(!assetUrl){state='missing';return;}let scene:T.Object3D|undefined;
  try{scene=(await new GLTFLoader().loadAsync(assetUrl)).scene;if(dead||expired){releaseStaticModel(scene);return;}select(scene);source=scene;group.add(scene);state='blender';sync(last,baseModel);}
  catch{if(scene&&scene!==source)releaseStaticModel(scene);if(!dead&&!expired)state='missing';}
 }
 void load().then(()=>{clearTimeout(timer);finish();});
 return {group,ready,status:()=>state,sync,dispose(){if(dead)return;dead=true;clearTimeout(timer);finish();group.visible=false;if(source){releaseStaticModel(source);source.removeFromParent();}group.removeFromParent();last=null;baseModel=null;}};
}
