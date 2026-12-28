/** DEV-only optional transport for the *existing* canonical hero/canot loaders.
 * Actual archived GLB bytes, real GLTFLoader, scoped decoded resource identities.
 * No object construction, actor duplication, renderer, game owner or route. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
const contracts={
 hero:[336792,'89af1be18f078441acbfab88f2aad7cb42e09ae6d3a73249a36970ec61af5590'],
 boat:[154720,'455fd835b1e5ac5983b03d47f199eda2a598edb9679b986f29f668685ed002a7'],
 axe:[39016,'81bb0e425bf894b77e3016e85daf4ae6d6324573d649401ce32ea5c5cd34ac33'],
 upgrades:[190864,'9923d9181663e8878a758140b47a3e186313edaff26d0bdf24c6d0479d0179f0'],
 pic:[46224,'3076783315d7371383d467b7c9b7fefce9daa8d99f326355dc2337e3e17d32fe'],
 cape:[26364,'6df3061befa26dc129203ff2c8c6511ef87500a5dd0b8f9f9a62e5e733aaa37a']
} as const;
export type CanonicalLabAssetKey=keyof typeof contracts;
type Attr=T.BufferAttribute|T.InterleavedBufferAttribute;
const version=(a:Attr)=>a instanceof T.InterleavedBufferAttribute?a.data.version:a.version;
// Dense GLB vertex buffers: the same exact numeric equality, without the
// generic typed-array callback overhead. Plain/pose arrays keep their old path.
const equalNumbers=(a:ArrayLike<number>,b:ArrayLike<number>)=>{if(a.length!==b.length)return false;if(ArrayBuffer.isView(a)&&!(a instanceof DataView)){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;}return Array.prototype.every.call(a,(v:number,i:number)=>v===b[i]);};
const lineage=(o:T.Object3D,root:T.Object3D)=>{const a:T.Object3D[]=[];for(let p:T.Object3D|null=o;p;p=p.parent){a.push(p);if(p===root)return a;}return [];};
const pose=(o:T.Object3D)=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()];
const texProps=(m:T.Material)=>Object.entries(m).filter(([,v])=>v instanceof T.Texture) as [string,T.Texture][];
const texSig=(t:T.Texture)=>JSON.stringify([t.colorSpace,t.flipY,t.wrapS,t.wrapT,t.offset.toArray(),t.repeat.toArray(),t.center.toArray(),t.rotation,(t.image as {width?:number}|null)?.width,(t.image as {height?:number}|null)?.height]);
const matSig=(m:T.Material)=>m instanceof T.MeshStandardMaterial?JSON.stringify([m.color.toArray(),m.emissive.toArray(),m.emissiveIntensity,m.opacity,m.transparent,m.side,m.roughness,m.metalness,m.alphaTest,m.vertexColors,m.depthWrite,m.depthTest]):JSON.stringify([m.opacity,m.transparent,m.side]);
const hash=async(b:ArrayBuffer)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
type MeshEvidence={mesh:T.Mesh;path:T.Object3D[];name:string;geometry:T.BufferGeometry;material:T.Material|T.Material[];pose:number[];skeleton?:T.Skeleton;bones?:T.Bone[]};
type ModelRecord={key:CanonicalLabAssetKey;root:T.Object3D;live:boolean;meshes:MeshEvidence[];geometries:Map<T.BufferGeometry,{attrs:[string,Attr,number,number[]][];shape:string}>;materials:Map<T.Material,{sig:string;maps:[string,T.Texture,unknown,string][]}>;textures:Set<T.Texture>;images:Set<ImageBitmap>};
const issued=new WeakSet<object>();
export const isCanonicalLabReader=(o:unknown):o is CanonicalLabReader=>!!o&&typeof o==='object'&&issued.has(o);
const geometryShape=(g:T.BufferGeometry)=>JSON.stringify([Object.keys(g.attributes).sort(),g.groups,g.drawRange]);
function capture(key:CanonicalLabAssetKey,root:T.Object3D):ModelRecord{
 const r:ModelRecord={key,root,live:true,meshes:[],geometries:new Map(),materials:new Map(),textures:new Set(),images:new Set()};
 root.traverse(o=>{if(!(o instanceof T.Mesh))return;const g=o.geometry as T.BufferGeometry,material=o.material,mesh:MeshEvidence={mesh:o,path:lineage(o,root),name:o.name,geometry:g,material,pose:pose(o)};if(o instanceof T.SkinnedMesh){mesh.skeleton=o.skeleton;mesh.bones=o.skeleton.bones.slice();}r.meshes.push(mesh);
  if(!r.geometries.has(g)){const attrs=Object.entries(g.attributes).map(([name,a])=>[name,a,version(a),Array.from(a.array)] as [string,Attr,number,number[]]);if(g.index)attrs.push(['$index',g.index,version(g.index),Array.from(g.index.array)]);r.geometries.set(g,{attrs,shape:geometryShape(g)});}
  for(const mat of Array.isArray(material)?material:[material]){if(r.materials.has(mat))continue;const maps=texProps(mat).map(([name,t])=>{r.textures.add(t);if(typeof ImageBitmap!=='undefined'&&t.image instanceof ImageBitmap)r.images.add(t.image);return [name,t,t.image,texSig(t)] as [string,T.Texture,unknown,string];});r.materials.set(mat,{sig:matSig(mat),maps});}
 });
 if(!r.meshes.length||r.materials.size===0||r.textures.size===0)throw Error('Modèle canonique sans maillage ou atlas');
 return r;
}
export type CanonicalLabReader={load(key:CanonicalLabAssetKey,url:string):Promise<T.Object3D>;valid(scene:T.Object3D|null|undefined,key:CanonicalLabAssetKey,deep?:boolean):boolean;sourceMeshes(scene:T.Object3D):readonly T.Mesh[];dispose(scene:T.Object3D):void};
export function createCanonicalLabReader({urls={},timeout=12000}:{urls?:Partial<Record<CanonicalLabAssetKey,string|null>>;timeout?:number}={}):CanonicalLabReader{
 const proofs=new WeakMap<T.Object3D,ModelRecord>();
 function dispose(scene:T.Object3D){const r=proofs.get(scene);if(!r?.live)return;r.live=false;scene.removeFromParent();scene.clear();for(const t of r.textures)t.dispose();for(const im of r.images)im.close();for(const m of r.materials.keys())m.dispose();for(const g of r.geometries.keys())g.dispose();}
 function valid(scene:T.Object3D|null|undefined,key:CanonicalLabAssetKey,deep=true){
  if(!scene)return false;const r=proofs.get(scene);if(!r?.live||r.key!==key||scene!==r.root)return false;
  if(key!=='hero'){let count=0;scene.traverse(o=>{if(o instanceof T.Mesh)count++;});if(count!==r.meshes.length)return false;}
  for(const m of r.meshes){const path=lineage(m.mesh,scene);if(path.length!==m.path.length||path.some((p,i)=>p!==m.path[i])||m.mesh.name!==m.name||m.mesh.geometry!==m.geometry||m.mesh.material!==m.material||!equalNumbers(pose(m.mesh),m.pose))return false;
   if(m.skeleton&&(!(m.mesh instanceof T.SkinnedMesh)||m.mesh.skeleton!==m.skeleton||m.mesh.skeleton.bones.length!==m.bones!.length||m.mesh.skeleton.bones.some((b,i)=>b!==m.bones![i])))return false;}
  for(const [g,{attrs,shape}] of r.geometries)if(geometryShape(g)!==shape||attrs.some(([name,a,v,values])=>(name==='$index'?g.index:g.getAttribute(name))!==a||version(a)!==v||a.array.length!==values.length||deep&&!equalNumbers(a.array,values)))return false;
  for(const [mat,{sig,maps}] of r.materials){const actual=texProps(mat);if(matSig(mat)!==sig||actual.length!==maps.length||maps.some(([name,t,image,s])=>actual.find(([n])=>n===name)?.[1]!==t||t.image!==image||texSig(t)!==s))return false;}
  return true;
 }
 function load(key:CanonicalLabAssetKey,url:string):Promise<T.Object3D>{
  const contract=contracts[key],raw=urls[key]===undefined?url:urls[key];if(!contract||!raw)return Promise.reject(Error('Modèle canonique requis indisponible.'));
  const resolved=new URL(raw,import.meta.url),original=new URL(url,import.meta.url);if(['http:','https:'].includes(resolved.protocol)&&original.searchParams.has('retry'))resolved.searchParams.set('retry',original.searchParams.get('retry')!);
  const controller=new AbortController();
  return new Promise<T.Object3D>((resolve,reject)=>{
   let expired=false;const started=performance.now();
   const timer=setTimeout(()=>{expired=true;console.log('[native-gate-trace] canonical asset timeout',key,Math.round(performance.now()-started),timeout);controller.abort();reject(Error('Délai du modèle canonique dépassé.'));},timeout);
   void (async()=>{const response=await fetch(resolved.href,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Modèle canonique indisponible.');const bytes=await response.arrayBuffer();if(bytes.byteLength!==contract[0]||await hash(bytes)!==contract[1])throw Error('Octets GLB canoniques non attestés.');if(expired)throw Error('Chargeur canonique annulé.');
    const {scene,animations}=await new GLTFLoader().parseAsync(bytes,'');try{if(animations.length!==0)throw Error('Animations GLB canoniques inattendues.');proofs.set(scene,capture(key,scene));return scene;}catch(e){releaseStaticModel(scene);throw e;}
   })().then(scene=>{if(expired){dispose(scene);return;}clearTimeout(timer);console.log('[native-gate-trace] canonical asset ready',key,Math.round(performance.now()-started),timeout);resolve(scene);},e=>{clearTimeout(timer);if(!expired){console.log('[native-gate-trace] canonical asset error',key,String(e),Math.round(performance.now()-started));reject(e);}});
  });
 }
 const reader=Object.freeze({load,valid,sourceMeshes:(scene:T.Object3D)=>proofs.get(scene)?.live?proofs.get(scene)!.meshes.map(m=>m.mesh):[],dispose});issued.add(reader);return reader;
}
