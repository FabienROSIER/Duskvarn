/** Authored quay only; berth, terrain and all actions belong exclusively to the native engine. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import type {presentationCloches} from './cloches-session.ts';
import type {CiteAssetStatus} from './cite-asset-slot.ts';

type QuayModel=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Point={x:number;z:number};
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
export function selectQuaiCloches(scene:T.Object3D):QuayModel|null{
 if(scene.children.length!==1)return null;scene.updateWorldMatrix(true,true);
 const m=scene.children[0],identity=new T.Matrix4().elements;
 if(!(m instanceof T.Mesh)||m instanceof T.InstancedMesh||m instanceof T.SkinnedMesh||m.name!=='QuaiCloches'||m.children.length||m.matrixWorld.elements.some((x,i)=>!near(x,identity[i])))return null;
 const g=m.geometry as T.BufferGeometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
 if(!(mat instanceof T.MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==796*3||Array.from(p.array).some(x=>!Number.isFinite(x))||Array.from(uv.array).some(x=>!Number.isFinite(x)||x<0||x>1))return null;
 g.computeBoundingBox();const b=g.boundingBox!;if(!b.min.toArray().every((x,i)=>near(x,[-.95,-.1,1.86][i]))||!b.max.toArray().every((x,i)=>near(x,[.95,.654,6.5][i])))return null;
 return m as QuayModel;
}
export async function makeQuaiCloches(url:string){
 const {scene}=await new GLTFLoader().loadAsync(url),model=selectQuaiCloches(scene);
 if(!model){releaseStaticModel(scene);throw Error('Quai Cloches : maillage, pivot ou atlas hors contrat.');}
 let dead=false;return {model,dispose(){if(!dead){dead=true;releaseStaticModel(scene);}}};
}
/** A view borrows the slot's immutable geometry/material. It never owns them or creates a fallback. */
export function makeClochesQuayView(berth:Point){
 const group=new T.Group();group.name='quai-cloches';group.position.set(berth.x,0,berth.z);
 let asset:QuayModel|null=null,mesh:QuayModel|undefined;
 function sync(model:QuayModel|null|undefined){if((model??null)===asset)return;mesh?.removeFromParent();mesh=undefined;asset=model??null;if(!asset)return;mesh=new T.Mesh(asset.geometry,asset.material);mesh.name='quai-cloches-vrai';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 return {group,sync,model:()=>mesh,dispose(){sync(null);group.removeFromParent();}};
}
/** Local status only; no target or action is supplied/modified. */
export function clochesQuayStatusHint(v:NonNullable<ReturnType<typeof presentationCloches>>|null,status:CiteAssetStatus|string|undefined){
 if(!v||status==='blender'||v.rockAhead||v.atSea&&v.cap==='goulet')return null;
 const q=v.atSea?v.site.dock.berth:v.site.dock.land;if(Math.hypot(v.player.x-q.x,v.player.z-q.z)>12)return null;
 return status==='erreur'?'Quai non affiché':'Quai en chargement';
}
