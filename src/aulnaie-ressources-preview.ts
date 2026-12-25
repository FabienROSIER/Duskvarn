/**
 * Tranche B, LAB **non raccordé** : vrai modèle Blender réemployé, mesures
 * et aperçu CPU hors scène. Ce module ne crée aucun node de récolte, ne
 * modifie pas le State, ne monte pas de mesh dans le jeu et ne paie/récolte rien.
 */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {selectRivageResources} from './ressources-rivage-modele.ts';
import {releaseStaticModel} from './detruire-maillage.ts';
import {constructionEnvelope,polygonsOverlap,rectWorld} from './construction-auvent.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {atSea,constructionGround,dist,islandToWorld,restore,serialize,step,type State,type P} from './world.ts';
import {AULNAIE_FIBRE_ID,encodeAulnaieCarnet,type AulnaieFamily} from './aulnaie-ressources-codec.ts';
import {PLAYER_CLEARANCE} from './solides.ts';
import {PONTON_AULNAIE,VEILLEMER_PASSAGE} from './aulnaie.ts';

const SHA='46e467661a171811ac69c1b437867306c41c0856c6a9a5d25b651489dd8443b1';
export const AULNAIE_PREVIEW_SITE=Object.freeze({x:-15,z:31.55});
const MODE='aulnaie-reeds-lab';
type Reed=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Attr=T.BufferAttribute|T.InterleavedBufferAttribute;
type Handle=Readonly<{dispose:()=>void}>;
type Snapshot=Readonly<{ref:Attr;values:readonly number[]}>;
type Accepted={scene:T.Object3D;source:Reed;geometry:T.BufferGeometry;material:T.MeshStandardMaterial;
 map:T.Texture;image:unknown;attributes:Record<string,Snapshot>;index:Snapshot};
const models=new WeakMap<object,Accepted>();
const identity=new T.Matrix4().elements;
const atlasSize=(image:unknown)=>!!image&&typeof image==='object'&&'width' in image&&'height' in image&&image.width===768&&image.height===384;
const snapshot=(ref:Attr):Snapshot=>({ref,values:Array.from(ref.array)});
const identical=(attr:Attr|undefined,old:Snapshot)=>!!attr&&attr===old.ref&&attr.array.length===old.values.length&&old.values.every((v,i)=>attr.array[i]===v);
const neutral=(mesh:Reed)=>{mesh.updateWorldMatrix(true,false);return mesh.matrixWorld.elements.every((v,i)=>Math.abs(v-identity[i])<1e-8);};
function accepted(handle:unknown):Accepted|null{
 if(!handle||typeof handle!=='object')return null;
 const a=models.get(handle);
 if(!a||a.source.parent!==a.scene||!neutral(a.source)||a.source.geometry!==a.geometry||a.source.material!==a.material||
 a.material.map!==a.map||a.map.image!==a.image||!atlasSize(a.map.image)||!a.material.vertexColors||a.material.transparent||a.material.opacity!==1||
 !identical(a.geometry.index??undefined,a.index)||Object.keys(a.geometry.attributes).length!==Object.keys(a.attributes).length||
 Object.entries(a.attributes).some(([k,v])=>!identical(a.geometry.getAttribute(k),v)))return null;
 return a;
}

/** Only the byte-verified authored GLB can issue a private receipt.
 * createImageBitmap is a CPU test shim only; the true browser mount is a future task.
 */
export async function loadAulnaieReedsLab(bytes:ArrayBuffer):Promise<Handle|null>{
 if(bytes.byteLength!==112060)return null;
 const exact=bytes.slice(0);
 let scene:T.Object3D|undefined;
 try{
  const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',exact)),b=>b.toString(16).padStart(2,'0')).join('');
  if(sum!==SHA)return null;
  const gltf=await new GLTFLoader().parseAsync(exact,'');scene=gltf.scene;
  const model=selectRivageResources(scene);
  if(!model){releaseStaticModel(scene);return null;}
  const source=model.parts.reeds,geometry=source.geometry,material=source.material,index=geometry.index,map=material.map;
  if(!index||index.count!==476*3||geometry.getAttribute('position').count!==435||!map||!atlasSize(map.image)||source.parent!==scene||!neutral(source)){
   releaseStaticModel(scene);return null;
  }
  material.vertexColors=true;
  let disposed=false;
  const handle=Object.freeze({dispose(){if(disposed)return;disposed=true;models.delete(handle);releaseStaticModel(scene!);}});
  const attributes=Object.fromEntries(Object.entries(geometry.attributes).map(([k,v])=>[k,snapshot(v)]));
  models.set(handle,{scene,source,geometry,material,map,image:map.image,attributes,index:snapshot(index)});
  geometry.addEventListener('dispose',()=>models.delete(handle));
  return handle;
 }catch{if(scene)releaseStaticModel(scene);return null;}
}
type Box={x0:number;x1:number;z0:number;z1:number};
function rectDistance(a:Box,b:Box){return Math.hypot(Math.max(0,b.x0-a.x1,a.x0-b.x1),Math.max(0,b.z0-a.z1,a.z0-b.z1));}
function rectangle(b:Box):P[]{return [{x:b.x0,z:b.z0},{x:b.x1,z:b.z0},{x:b.x1,z:b.z1},{x:b.x0,z:b.z1}];}
function envelope(loc:P,bounds:T.Box3):Box{return {x0:loc.x+bounds.min.x,x1:loc.x+bounds.max.x,z0:loc.z+bounds.min.z,z1:loc.z+bounds.max.z};}
type Metrics={samples:number;envelopeSamples:number;minEnvelope:number;minVertex:number;rootMin:number;rootMax:number;deckMargin:number;pontonMargin:number;pivotY:number};
type TerrainProbe=({ok:true;reason:''}|{ok:false;reason:string})&Metrics;
/** Read-only geometry certificate, separate from gameplay reach or progression. */
export function probeAulnaieTerrain(owner:State,handle:unknown,loc:P=AULNAIE_PREVIEW_SITE):TerrainProbe{
 const failed:TerrainProbe={ok:false,reason:'Modèle indisponible',samples:0,envelopeSamples:0,minEnvelope:0,minVertex:0,rootMin:0,rootMax:0,deckMargin:0,pontonMargin:0,pivotY:0};
 const a=accepted(handle);if(!a||!Number.isFinite(loc.x+loc.z))return failed;
 const position=a.geometry.getAttribute('position'),bounds=a.geometry.boundingBox!;
 const p=islandToWorld(owner.seed,'shoal',loc),y=constructionGround(owner,p.x,p.z);
 const b=envelope(loc,bounds),dig=loc.x<0?{x0:-15,x1:2,z0:32.6,z1:35.4}:{x0:0,x1:15,z0:32.6,z1:35.4};
 const c=VEILLEMER_PASSAGE,claie={x0:c.x-c.width/2,x1:c.x+c.width/2,z0:c.z-c.depth/2,z1:c.z+c.depth/2};
 const land=PONTON_AULNAIE.land,deckMargin=Math.min(rectDistance(b,dig),rectDistance(b,claie));
 const pontonMargin=rectDistance(b,{x0:land.x,x1:land.x,z0:land.z,z1:land.z});
 let minVertex=Infinity,minEnvelope=Infinity,rootMin=Infinity,rootMax=-Infinity;
 for(let i=0;i<position.count;i++){
  const h=constructionGround(owner,p.x+position.getX(i),p.z+position.getZ(i)),relative=y+position.getY(i)-h;
  minVertex=Math.min(minVertex,h);rootMin=Math.min(rootMin,relative);
  if(position.getY(i)<.02)rootMax=Math.max(rootMax,relative);
 }
 for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
  const h=constructionGround(owner,p.x+bounds.min.x+(bounds.max.x-bounds.min.x)*i/16,p.z+bounds.min.z+(bounds.max.z-bounds.min.z)*j/16);
  minEnvelope=Math.min(minEnvelope,h);
 }
 const metrics={samples:position.count,envelopeSamples:289,minEnvelope,minVertex,rootMin,rootMax,deckMargin,pontonMargin,pivotY:y};
 const fail=(reason:string):TerrainProbe=>({...metrics,ok:false,reason});
 if(!Object.values(metrics).every(Number.isFinite)||Math.min(y,minEnvelope,minVertex)<.36)return fail('Emprise trop près de l’eau');
 if(deckMargin<PLAYER_CLEARANCE||pontonMargin<3.35+PLAYER_CLEARANCE)return fail('Emprise trop proche de la digue, claie ou ponton');
 if(rootMin<-.08||rootMax>.05)return fail('Les pieds réels ne portent pas suffisamment');
 return {...metrics,ok:true,reason:''};
}
function historicObstruction(owner:State,point:P,bounds:T.Box3){
 const b=envelope(point,bounds),margin=.05;
 const shape=rectangle({x0:b.x0-margin,x1:b.x1+margin,z0:b.z0-margin,z1:b.z1+margin});
 return owner.buildings.some(o=>{
  if(legacyBuildingShore(o)!=='shoal')return false;
  const polys=constructionEnvelope(o);
  if(o.kind==='scierie')polys.push(rectWorld(o,[-1.125,1.125,-.942,.51])); // conservative rear tool extent
  return polys.some(poly=>polygonsOverlap(shape,poly));
 });
}
function reachable(owner:State,p:P,raw:string){
 if(dist(owner.player,p)>2.65||owner.player.hp<=0)return false; // original native harvest range
 const clone=restore(raw);if(!clone)return false;
 const a=clone.player,len=dist(a,p),count=Math.max(1,Math.ceil(len/.08));
 // No remote picking across water or a raised bridge. End must be approached on land.
 for(let i=0;i<=count;i++){
  const q={x:a.x+(p.x-a.x)*i/count,z:a.z+(p.z-a.z)*i/count};
  if(constructionGround(clone,q.x,q.z)<.36)return false;
 }
 for(let i=0;i<90;i++){
  const gap=dist(clone.player,p);
  if(gap<=.18)return clone.died===owner.died&&clone.player.hp>0;
  step(clone,1/60,{x:(p.x-clone.player.x)/gap,z:(p.z-clone.player.z)/gap});
 }
 return false;
}
type Ready=Readonly<{status:'preview';ready:false;canHarvest:false;id:typeof AULNAIE_FIBRE_ID;owner:State;left:number;mesh:Reed}>;
type Refusal={status:'blocked'|'unavailable'|'empty';reason:string;ready:false;canHarvest:false};
type Slot=Ready|Refusal;
type Receipt={owner:State;raw:string;family:AulnaieFamily;asset:object;point:P;y:number;mesh:Reed};
const receipts=new WeakMap<Ready,Receipt>();
const refusal=(status:Refusal['status'],reason:string):Refusal=>({status,reason,ready:false,canHarvest:false});
/** Only a read-only CPU preview, never permission to display/harvest in game. */
export function prepareAulnaiePreview(owner:State,family:AulnaieFamily,handle:unknown):Slot{
 const model=accepted(handle);if(!model)return refusal('unavailable','Modèle original indisponible');
 if(owner.region!=='shoal'||atSea(owner)||!owner.shoalVisited||
 !(owner.aulnaieDigue==='oseraie'||owner.veillemerPassage||owner.veillemerPonton))return refusal('blocked','Approche de l’îlot à terre');
 let raw:string;
 try{raw=serialize(owner);}catch{return refusal('blocked','Carnet invalide');}
 if(!encodeAulnaieCarnet(raw,family))return refusal('blocked','État de famille non validé');
 if(family.left===0)return refusal('empty','Ressource épuisée');
 const metrics=probeAulnaieTerrain(owner,handle);if(!metrics.ok)return refusal('blocked',metrics.reason);
 const point=islandToWorld(owner.seed,'shoal',AULNAIE_PREVIEW_SITE);
 if(historicObstruction(owner,point,model.geometry.boundingBox!))return refusal('blocked','Emprise d’un ouvrage existant');
 if(!reachable(owner,point,raw))return refusal('blocked','Approche à terre non démontrée');
 const mesh=new T.Mesh(model.geometry,model.material);mesh.name=MODE;mesh.position.set(point.x,metrics.pivotY,point.z);mesh.updateMatrix();
 const slot=Object.freeze({status:'preview',ready:false,canHarvest:false,id:AULNAIE_FIBRE_ID,owner,left:family.left,mesh} as const);
 receipts.set(slot,{owner,raw,family:Object.freeze({...family}),asset:handle as object,point,y:metrics.pivotY,mesh});
 return slot;
}
/** CPU receipt must still match owner, pose, stock and exact original source.
 * Deliberately rejects a parented mesh; actual mounted scene is outside B.
 */
export function validateAulnaiePreview(owner:State,family:AulnaieFamily,slot:Slot,handle:unknown){
 if(slot.status!=='preview')return false;
 const receipt=receipts.get(slot),model=accepted(handle);
 if(!receipt||!model||receipt.asset!==handle||receipt.owner!==owner||
 receipt.family.id!==family.id||receipt.family.left!==family.left||receipt.family.regrowAt!==family.regrowAt||
 slot.mesh!==receipt.mesh)return false;
 try{if(serialize(owner)!==receipt.raw)return false;}catch{return false;}
 const m=receipt.mesh;
 return m.parent===null&&m.geometry===model.geometry&&m.material===model.material&&m.name===MODE&&m.visible&&m.matrixAutoUpdate&&
 m.position.x===receipt.point.x&&m.position.y===receipt.y&&m.position.z===receipt.point.z&&
 m.rotation.x===0&&m.rotation.y===0&&m.rotation.z===0&&m.scale.x===1&&m.scale.y===1&&m.scale.z===1;
}
