import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {planBenchAssises,type BenchPose,type BenchTerrain,type BenchAssisePlan} from './etabli-assises-v3.ts';
const sha='865419dcd78866cc00435a64ef9694f958b8d7d26a1c3bc584fc7f2ec1743e4d';
const names=[...Array.from({length:41},(_,i)=>'Assise_'+String(i).padStart(2,'0')),'Patin_056','Patin_108'];
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Pack=Readonly<Record<string,Part>>;
const live=new WeakSet<Pack>();
const near=(a:number,b:number)=>Math.abs(a-b)<.00001;
function select(scene:T.Object3D):Pack|null{
 const parts:Record<string,Part>={};let material:T.MeshStandardMaterial|undefined,seen=0;
 scene.updateWorldMatrix(true,true);
 for(const o of scene.children){
  if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||!names.includes(o.name)||parts[o.name]||o.children.length||!o.visible||!(o.material instanceof T.MeshStandardMaterial)||!o.material.map||material&&o.material!==material||!o.matrixWorld.equals(new T.Matrix4()))return null;
  const g=o.geometry,position=g.getAttribute('position'),normal=g.getAttribute('normal'),uv=g.getAttribute('uv');
  if(!position||normal?.count!==position.count||uv?.count!==position.count||(g.index?.count??position.count)!==180)return null;
  const pad=o.name.startsWith('Patin'),h=pad?Number(o.name.slice(6))*.001:.04+Number(o.name.slice(7))*.02;
  g.computeBoundingBox();const b=g.boundingBox;if(!b||![b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].every(Number.isFinite)||!near(b.min.x,pad?-.092:-.074)||!near(b.min.y,0)||!near(b.min.z,pad?-.081:-.066)||!near(b.max.x,pad?.092:.074)||!near(b.max.y,h)||!near(b.max.z,pad?.081:.066))return null;
  material=o.material;parts[o.name]=o as Part;seen++;
 }
 return seen===43?Object.freeze(parts):null;
}
export async function makeBenchAssises(url:string){
 const res=await fetch(url);if(!res.ok)throw Error('Assises Blender : transport indisponible');
 const raw=await res.arrayBuffer(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');
 if(raw.byteLength!==246068||digest!==sha)throw Error('Assises Blender : empreinte invalide');
 const {scene,animations}=await new GLTFLoader().parseAsync(raw,''),pack=select(scene);
 if(!pack||animations.length){releaseStaticModel(scene);throw Error('Assises Blender : contrat géométrique invalide');}
 live.add(pack);return Object.freeze({pack,dispose(){if(live.delete(pack))releaseStaticModel(scene);}});
}
const vector=(v:{x:number;y:number;z:number})=>new T.Vector3(v.x,v.y,v.z);
export function createBenchAssiseGroup(pack:Pack,p:BenchPose,plan:BenchAssisePlan,material?:T.Material){
 if(!live.has(pack)||!plan.ok)return null;const root=new T.Group();
 for(const f of plan.feet){
  const source=pack[f.padHeight===.056?'Patin_056':'Patin_108'];if(!source)return null;
  const pad=new T.Mesh(source.geometry,material??source.material);pad.name=source.name;pad.userData.foot=f.id;pad.position.set(f.x,f.padY,f.z);
  pad.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vector(f.right),vector(f.up),vector(f.forward)));
  pad.castShadow=pad.receiveShadow=!material;root.add(pad);
  if(f.lengthIndex!==null&&f.moduleY!==null){const source=pack['Assise_'+String(f.lengthIndex).padStart(2,'0')];if(!source)return null;const body=new T.Mesh(source.geometry,material??source.material);body.name=source.name;body.userData.foot=f.id;body.position.set(f.x,f.moduleY,f.z);body.rotation.y=p.a;body.castShadow=body.receiveShadow=!material;root.add(body);}
 }
 return root;
}
/** One cached group per native owner/pose; both preview and placed use the
 * identical plan. Dispose clones by detaching, never release shared meshes. */
export function createBenchAssiseDisplay(stage:T.Object3D){
 type Entry={key:string;group:T.Group;pack:Pack;plan:BenchAssisePlan;terrainIdentity:unknown};
 const entries=new Map<string,Entry>();
 function remove(id:string){entries.get(id)?.group.removeFromParent();entries.delete(id);}
 return {mount(id:string,pack:Pack|undefined,p:BenchPose,base:number,terrain:BenchTerrain,material?:T.Material,terrainKey?:string){
  const key=JSON.stringify([p.x,p.z,p.a,base]),terrainIdentity=terrainKey??terrain,old=entries.get(id);
  if(old&&old.key===key&&old.terrainIdentity===terrainIdentity&&old.pack===pack&&old.group.parent===stage){old.group.visible=true;return {plan:old.plan,mounted:old.group.children.length};}
  const plan=planBenchAssises(p,base,terrain);if(!plan.ok||!plan.feet.length||!pack){remove(id);return {plan,mounted:0};}
  remove(id);const group=createBenchAssiseGroup(pack,p,plan,material);if(!group)return {plan,mounted:0};stage.add(group);entries.set(id,{key,group,pack,plan,terrainIdentity});return {plan,mounted:group.children.length};
 },remove,retain(ids:ReadonlySet<string>){for(const id of entries.keys())if(id!=='preview'&&!ids.has(id))remove(id);},clear(){for(const id of entries.keys())remove(id);}};
}
