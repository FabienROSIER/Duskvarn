import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {J2,worldPoint,type Platform} from './construction-elevation.ts';
import {J3} from './construction-extension.ts';
import type {J2Pack} from './construction-j2-render.ts';
import {atSea,dist,type State} from './world.ts';
const J3_SHA='be4dc4f9b48359797adf00367c7575ed8152f319c1200902ad890e2cc9471fa5';
const contract={Palier150_RaccordArriere:1728,Palier150_ExtensionAvant:1872} as const;
type Name=keyof typeof contract;
export type J3Pack=Record<Name,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>>;
const near=(a:number,b:number)=>Number.isFinite(a+b)&&Math.abs(a-b)<1e-5;
/** The authored binary itself is verified before parsing. No substitute GLB or geometry. */
export async function verifyJ3Bytes(raw:ArrayBuffer){
 if(raw.byteLength!==207996||!globalThis.crypto?.subtle)return false;
 const hash=await crypto.subtle.digest('SHA-256',raw);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===J3_SHA;
}
export function selectJ3Pack(scene:T.Object3D):J3Pack|null{
 if(scene.children.length!==2)return null;scene.updateWorldMatrix(true,true);
 const identity=new T.Matrix4().elements,parts={} as J3Pack;let material:T.MeshStandardMaterial|undefined;
 for(const name of Object.keys(contract) as Name[]){
  const matches=scene.children.filter(n=>n.name===name),m=matches[0];
  if(matches.length!==1||!(m instanceof T.Mesh)||m.children.length||m instanceof T.InstancedMesh||m instanceof T.SkinnedMesh||m.morphTargetInfluences?.length||
    ![scene,m].every(o=>o.matrixWorld.elements.every((v,i)=>near(v,identity[i]))))return null;
  const g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),mat=m.material;
  if(!(mat instanceof T.MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||mat.emissiveMap||mat.emissive.r||mat.emissive.g||mat.emissive.b||material&&material!==mat||
   !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||g.index?.count!==contract[name]||
   ![p,n,uv].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(g.index.array).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||
   Array.from(uv.array).some(v=>v<-.00001||v>1.00001))return null;
  g.computeBoundingBox();const b=g.boundingBox;
  if(!b||!b.min.toArray().every((v,i)=>near(v,[-.75,-.18,-.75][i]))||!b.max.toArray().every((v,i)=>near(v,[.75,.96,.75][i])))return null;
  material=mat;parts[name]=m as J3Pack[Name];
 }
 return parts;
}
export async function makeJ3Pack(url:string){
 const response=await fetch(url);if(!response.ok)throw Error('Terrasse J3 Blender indisponible.');
 const raw=await response.arrayBuffer();if(!await verifyJ3Bytes(raw))throw Error('Terrasse J3 Blender : fichier auteur hors contrat.');
 const {scene,animations}=await new GLTFLoader().parseAsync(raw,new URL('.',url).href),model=selectJ3Pack(scene);
 if(!model||animations.length){releaseStaticModel(scene);throw Error('Terrasse J3 Blender hors contrat.');}
 let disposed=false;return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
function deckShape(p:Platform){
 if(!p?.pose||!Number.isFinite(p.pose.x+p.pose.z+p.pose.a+p.datum)||!near(p.top,p.datum+J2.rise)||!Array.isArray(p.feet)||p.feet.length!==4)return false;
 let i=0;for(const x of [-J2.footOffset,J2.footOffset])for(const z of [-J2.footOffset,J2.footOffset]){const f=p.feet[i++],q=worldPoint(p.pose,x,z),socket=p.datum+J2.socket;
  if(!f||f.variant!=='Pilotis060'||!near(f.x,q.x)||!near(f.z,q.z)||!near(f.socketY,socket)||!near(f.tipY,socket-.60)||!Number.isFinite(f.embedMin+f.embedMax)||f.embedMin<J2.embedMin-1e-8||f.embedMax>J2.embedMax+1e-8||f.embedMin>f.embedMax)return false;
 }
 return true;
}
function pairShape(parent:Platform,child:Platform){
 if(!deckShape(parent)||!deckShape(child)||'extension' in parent||!('extension' in child)||child.extension!==true)return false;
 const p=worldPoint(parent.pose,0,J3.offset);return near(p.x,child.pose.x)&&near(p.z,child.pose.z)&&near(parent.pose.a,child.pose.a)&&near(parent.datum,child.datum)&&near(parent.top,child.top);
}
/** An indivisible pair with eight real 060s and one existing ramp. Children are
 * clones of exact authored geometry/material, never cut or stretched. */
export function mountJ3(root:T.Group,j2:J2Pack|undefined,j3:J3Pack|undefined,parent:Platform|undefined,child:Platform|undefined,ghost?:T.Material){
 root.clear();if(!j2||!j3||!parent||!child||!pairShape(parent,child))return false;
 const add=(part:T.Mesh,x:number,y:number,z:number,a:number,addition=false)=>{const m=part.clone() as T.Mesh;m.position.set(x,y,z);m.rotation.y=a;m.castShadow=m.receiveShadow=!(ghost&&addition);if(ghost&&addition)m.material=ghost;root.add(m);};
 for(const f of parent.feet)add(j2.Pilotis060,f.x,f.socketY,f.z,parent.pose.a);
 add(j3.Palier150_RaccordArriere,parent.pose.x,parent.top,parent.pose.z,parent.pose.a);
 const toe=worldPoint(parent.pose,0,J2.toe);add(j2.Rampe150_072,toe.x,parent.datum,toe.z,parent.pose.a);
 for(const f of child.feet)add(j2.Pilotis060,f.x,f.socketY,f.z,child.pose.a,true);
 add(j3.Palier150_ExtensionAvant,child.pose.x,child.top,child.pose.z,child.pose.a,true);
 return true;
}
/** Hide paid closed parent only when the complete prospective pair exists. */
export function mountJ3Preview(root:T.Group,closed:T.Group|undefined,j2:J2Pack|undefined,j3:J3Pack|undefined,parent:Platform|undefined,child:Platform|undefined,ghost:T.Material){
 clearJ3Preview(root,closed);if(!closed||!mountJ3(root,j2,j3,parent,child,ghost))return false;closed.visible=false;return true;
}
export function clearJ3Preview(root:T.Group,closed:T.Group|undefined){root.clear();if(closed)closed.visible=true;}
export function j3AssetBarrier(s:State,ready:boolean,excursion:boolean){
 return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&!!s.j2?.kits.some(k=>k.extension&&(dist(k,s.player)<=6||dist(worldPoint(k,0,J3.offset),s.player)<=6||s.j2?.on?.id===k.id));
}
/** Separate stamp for extended assemblies; old J2-only mount key stays byte identical. */
export function j3MountKey(s:State){return JSON.stringify([s.seed,...(s.j2?.kits.filter(k=>k.extension).map(k=>[k.id,k.x,k.z,k.a,!!k.ramp,k.extension!.id])??[])]);}
export function j3PreviewKey(s:State,parentId:string,child:Platform){
 const p=s.j2?.kits.find(k=>k.id===parentId);if(!p?.ramp||p.extension||!('extension' in child)||child.extension!==true)return;
 return JSON.stringify([s.seed,p.id,p.x,p.z,p.a,s.serial+1,child.pose,child.datum,child.top,child.feet]);
}
