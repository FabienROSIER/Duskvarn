/** Read-only transport of the exact archived Blender assets. No route, actor, scheduler or placement. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {constructionDeadline} from './construction-blender.ts';
import contracts from './alpine-assets.contract.json' with {type:'json'};
export type AlpineAssetKey=keyof typeof contracts;
export type AlpineAssetStatus='attente'|'chargement'|'blender'|'indisponible';
export type AlpineUnit=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
const urls:Record<AlpineAssetKey,string>={
 dent:new URL('../art/dent-blanche/dent-blanche.glb',import.meta.url).href,
 refuges:new URL('./assets/refuge-alpin.glb',import.meta.url).href,
 balise:new URL('./assets/balise-cotiere.glb',import.meta.url).href,
 combe:new URL('../art/massif-combe/CombeAlpine.glb',import.meta.url).href,
 toit:new URL('../art/abri-alpin-m3-prospectif/AbriAlpinM3.glb',import.meta.url).href,
 feu:new URL('./assets/foyer.glb',import.meta.url).href,
 panels:new URL('./assets/ancien-chantier.glb',import.meta.url).href,
 kit:new URL('./assets/assises-massif.glb',import.meta.url).href,
 bench:new URL('./assets/etabli.glb',import.meta.url).href,
};
export const alpineAssetKeys=Object.keys(contracts) as AlpineAssetKey[];
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<=1e-5;
const identity=new T.Matrix4().elements;
const sha256=async(b:ArrayBuffer)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const mapNames=['map','roughnessMap','metalnessMap','aoMap','normalMap','emissiveMap'] as const;
const cleanIdentity=(o:T.Object3D)=>o.matrixWorld.elements.every((v,i)=>near(v,identity[i]!));
const dimensions=(tex:T.Texture|null|undefined)=>tex?.image as {width?:number;height?:number}|undefined;
type UnitRecord={mesh:AlpineUnit;geometry:T.BufferGeometry;material:T.MeshStandardMaterial;attributes:{attribute:T.BufferAttribute|T.InterleavedBufferAttribute;version:number;values:number[]}[];surface:string;pose:string;shape:string;maps:{name:typeof mapNames[number];texture:T.Texture|null;image:unknown;signature:string}[]};
const poseSignature=(o:T.Object3D)=>JSON.stringify([o.position.toArray(),o.quaternion.toArray(),o.scale.toArray(),o.matrix.toArray(),o.matrixAutoUpdate,o.matrixWorldAutoUpdate,o.visible,o.layers.mask]);
const shapeSignature=(g:T.BufferGeometry)=>JSON.stringify([Object.keys(g.attributes).sort(),g.groups,g.drawRange]);
const materialSignature=(m:T.MeshStandardMaterial)=>JSON.stringify([m.color.toArray(),m.emissive.toArray(),m.emissiveIntensity,m.roughness,m.metalness,m.opacity,m.transparent,m.side,m.flatShading,m.alphaTest,m.depthWrite,m.depthTest,m.visible,m.vertexColors,m.normalScale.toArray(),m.aoMapIntensity]);
const textureSignature=(t:T.Texture|null)=>t?JSON.stringify([t.colorSpace,t.flipY,t.wrapS,t.wrapT,t.minFilter,t.magFilter,t.offset.toArray(),t.repeat.toArray(),t.center.toArray(),t.rotation,t.channel,dimensions(t)?.width,dimensions(t)?.height]):'';
const version=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>a instanceof T.InterleavedBufferAttribute?a.data.version:a.version;
export type AuthenticatedAlpineAsset={readonly key:AlpineAssetKey;readonly scene:T.Object3D;part(name:string):AlpineUnit|undefined;dispose():void};
type Proof={key:AlpineAssetKey;scene:T.Object3D;units:Map<string,UnitRecord>;pose:string;live:boolean};
const accepted=new WeakMap<AuthenticatedAlpineAsset,Proof>();
function validateScene(scene:T.Object3D,key:AlpineAssetKey){
 const c=contracts[key],units=new Map<string,UnitRecord>(),materials=new Map<number,T.MeshStandardMaterial>();
 if(scene.children.length!==c.nodes.length)throw Error('Unités alpines manquantes : '+key);
 scene.updateWorldMatrix(true,true);if(!cleanIdentity(scene))throw Error('Pivot de scène alpin');
 for(const n of c.nodes){
  const matches=scene.children.filter(o=>o.name===n.name),m=matches[0];
  if(matches.length!==1||!(m instanceof T.Mesh)||m instanceof T.SkinnedMesh||m instanceof T.InstancedMesh||m.children.length||!cleanIdentity(m)||!(m.material instanceof T.MeshStandardMaterial))throw Error('Unité Blender non conforme : '+n.name);
  const g=m.geometry as T.BufferGeometry,mat=m.material,p=g.getAttribute('position'),normal=g.getAttribute('normal'),uv=g.getAttribute('uv'),index=g.index;
  if(!p||p.itemSize!==3||!normal||normal.itemSize!==3||!uv||uv.itemSize!==2||normal.count!==p.count||uv.count!==p.count||!index||index.count!==n.tris*3||
    [p,normal,uv].some(a=>Array.from(a.array).some(v=>!Number.isFinite(v)))||Array.from(uv.array).some(v=>v<0||v>1)||Array.from(index.array).some(v=>!Number.isInteger(v)||v<0||v>=p.count))throw Error('Attributs GLB alpins invalides : '+n.name);
  g.computeBoundingBox();const b=g.boundingBox!;if(![...b.min.toArray(),...b.max.toArray()].every((v,i)=>near(v,n.bounds[i]!)))throw Error('Enveloppe Blender alpine invalide : '+n.name);
  if(mat.transparent||mat.opacity!==1||mat.emissive.r!==0||mat.emissive.g!==0||mat.emissive.b!==0)throw Error('Matériau alpin invalide : '+n.name);
  const defined=n.maps as Record<string,number[]>;
  for(const name of mapNames){const map=mat[name],want=defined[name],image=dimensions(map);
   if(want?!(map instanceof T.Texture)||image?.width!==want[0]||image.height!==want[1]:!!map)throw Error('Atlas alpin non conforme : '+n.name+' '+name);
  }
  if(materials.has(n.material)&&materials.get(n.material)!==mat||!materials.has(n.material)&&[...materials.values()].includes(mat))throw Error('Matériau partagé non conforme : '+n.name);
  materials.set(n.material,mat);
  if(key==='feu')mat.flatShading=true; // Same authored hearth policy as the canonical loader.
  units.set(n.name,{mesh:m as AlpineUnit,geometry:g,material:mat,attributes:[p,normal,uv,index].map(attribute=>({attribute,version:version(attribute),values:Array.from(attribute.array)})),surface:materialSignature(mat),pose:poseSignature(m),shape:shapeSignature(g),maps:mapNames.map(name=>({name,texture:mat[name],image:mat[name]?.image,signature:textureSignature(mat[name])}))});
 }
 return units;
}
export function isAuthenticAlpineAsset(asset:AuthenticatedAlpineAsset|null|undefined,key:AlpineAssetKey,deep=true):boolean{
 if(!asset)return false;const record=accepted.get(asset);if(!record?.live||record.key!==key||asset.scene!==record.scene||record.scene.parent||record.scene.children.length!==record.units.size)return false;
 record.scene.updateWorldMatrix(true,true);if(!cleanIdentity(record.scene)||poseSignature(record.scene)!==record.pose)return false;
 for(const [name,r] of record.units){const m=r.mesh,g=r.geometry,mat=r.material;
  if(m.parent!==record.scene||m.name!==name||m.children.length||m.geometry!==g||m.material!==mat||!cleanIdentity(m)||poseSignature(m)!==r.pose||shapeSignature(g)!==r.shape||materialSignature(mat)!==r.surface||r.maps.some(x=>mat[x.name]!==x.texture||mat[x.name]?.image!==x.image||textureSignature(mat[x.name])!==x.signature))return false;
  const actual=[g.getAttribute('position'),g.getAttribute('normal'),g.getAttribute('uv'),g.index];if(r.attributes.some((a,i)=>actual[i]!==a.attribute||version(a.attribute)!==a.version||a.attribute.array.length!==a.values.length||deep&&a.values.some((v,j)=>v!==a.attribute.array[j])))return false;
 }
 return true;
}
export async function loadAuthenticatedAlpineAsset(key:AlpineAssetKey,url=urls[key],signal?:AbortSignal):Promise<AuthenticatedAlpineAsset>{
 const c=contracts[key];if(!c||!url)throw Error('Modèle alpin absent');
 const response=await fetch(url,{cache:'no-store',signal});if(!response.ok)throw Error('Modèle alpin indisponible : '+key);
 const bytes=await response.arrayBuffer();if(bytes.byteLength!==c.bytes||await sha256(bytes)!==c.sha256)throw Error('Octets GLB alpins non attestés : '+key);if(signal?.aborted)throw Error('Chargeur alpin annulé');
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes,'');
 try{
  if(signal?.aborted||animations.length)throw Error('Chargeur alpin annulé ou scène animée inattendue');
  const units=validateScene(scene,key),record:Proof={key,scene,units,pose:poseSignature(scene),live:true};
  // Retire only the resource identities actually decoded here, even if a caller has since
  // replaced a mesh/material or attached a foreign object. Never dispose foreign resources.
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>(),images=new Set<ImageBitmap>();for(const u of units.values()){geometries.add(u.geometry);materials.add(u.material);for(const t of Object.values(u.material))if(t instanceof T.Texture){textures.add(t);if(typeof ImageBitmap!=='undefined'&&t.image instanceof ImageBitmap)images.add(t.image);}}
  const result=Object.freeze({key,scene,part:(name:string)=>record.live?units.get(name)?.mesh:undefined,dispose(){if(!record.live)return;record.live=false;scene.removeFromParent();scene.clear();for(const t of textures)t.dispose();for(const im of images)im.close();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();}});
  accepted.set(result,record);return result;
 }catch(e){releaseStaticModel(scene);throw e;}
}
/** An asset slot is private territory for one stage, one model generation at a time. */
export function createAlpineAssetSlot(key:AlpineAssetKey,{url,timeout=12000}:{url?:string|null;timeout?:number}={}){
 let state:AlpineAssetStatus='attente',asset:AuthenticatedAlpineAsset|null=null,dead=false,generation:object={},attempt=0,pending:Promise<AuthenticatedAlpineAsset|null>|null=null,controller:AbortController|null=null;
 function value(){if(asset&&!isAuthenticAlpineAsset(asset,key)){asset.dispose();asset=null;generation={};state='indisponible';}return asset;}
 function request(retry=false):Promise<AuthenticatedAlpineAsset|null>{
  if(dead)return Promise.resolve(null);const loaded=value();if(loaded)return Promise.resolve(loaded);if(pending)return pending;if(state==='indisponible'&&!retry)return Promise.resolve(null);
  state='chargement';const n=++attempt;generation={};const controllerNow=new AbortController();controller=controllerNow;const started=performance.now();
  const promise=constructionDeadline(async()=>{const raw=url===undefined?urls[key]:url;if(!raw)throw Error('Modèle alpin absent');const actual=new URL(raw,import.meta.url);if(n>1&&['http:','https:'].includes(actual.protocol))actual.searchParams.set('alpineAttempt',String(n));return loadAuthenticatedAlpineAsset(key,actual.href,controllerNow.signal);},timeout)
   .then(a=>{if(dead||n!==attempt||controllerNow.signal.aborted){a.dispose();return null;}asset=a;state='blender';console.log('[native-gate-trace] alpine asset ready',key,Math.round(performance.now()-started),timeout);return a;})
   .catch((e)=>{console.log('[native-gate-trace] alpine asset error',key,String(e),Math.round(performance.now()-started),timeout);controllerNow.abort();if(!dead&&n===attempt)state='indisponible';return null;})
   .finally(()=>{if(pending===promise){pending=null;controller=null;}});
  pending=promise;return promise;
 }
 return {request,value,status:()=>{value();return state;},generation:()=>generation,dispose(){if(dead)return;dead=true;generation={};state='indisponible';controller?.abort();asset?.dispose();asset=null;}};
}
