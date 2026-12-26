/** Read-only CPU integrity seal for the accepted static D/L pack, never a
 * generator, renderer or GPU pixel check. Copies private bytes once at load. */
import {BufferAttribute,MeshStandardMaterial,Texture} from 'three';
import type {J6BHPack} from './construction-j6-bh-loader.ts';
import type {J6DLPack} from './construction-j6-dl-loader.ts';
const same=(a:readonly unknown[],b:readonly unknown[])=>a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
function values(o:object,keys:readonly string[]){const r=o as Record<string,unknown>;return keys.map(k=>r[k]);}
function attributeSeal(a:unknown){
 if(!(a instanceof BufferAttribute)||!ArrayBuffer.isView(a.array))return null;
 const arr=a.array,copy=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength).slice();
 const metadata=[a.count,a.itemSize,a.normalized,a.gpuType];
 return {bytes:copy.byteLength,verify(){
  if(a.array!==arr||!same(metadata,[a.count,a.itemSize,a.normalized,a.gpuType])||arr.byteLength!==copy.byteLength)return false;
  const view=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength);
  for(let i=0;i<copy.length;i++)if(copy[i]!==view[i])return false;
  return true;
 }};
}
const MATERIAL='visible roughness metalness emissiveIntensity opacity transparent alphaTest alphaHash side vertexColors wireframe wireframeLinewidth wireframeLinecap wireframeLinejoin flatShading depthTest depthWrite depthFunc colorWrite blending blendSrc blendDst blendEquation blendSrcAlpha blendDstAlpha blendEquationAlpha blendAlpha premultipliedAlpha alphaToCoverage dithering toneMapped fog polygonOffset polygonOffsetFactor polygonOffsetUnits precision stencilWrite stencilWriteMask stencilFunc stencilRef stencilFuncMask stencilFail stencilZFail stencilZPass clipIntersection clipShadows shadowSide lightMapIntensity aoMapIntensity bumpScale normalMapType displacementScale displacementBias envMapIntensity forceSinglePass allowOverride'.split(' ');
const MAPS='map lightMap aoMap emissiveMap bumpMap normalMap displacementMap roughnessMap metalnessMap alphaMap envMap'.split(' ');
function materialValues(m:MeshStandardMaterial){return [...values(m,MATERIAL),...values(m,MAPS),...m.color.toArray(),...m.emissive.toArray(),...m.blendColor.toArray(),...m.normalScale.toArray(),...m.envMapRotation.toArray(),m.clippingPlanes,...(m.clippingPlanes??[]).flatMap(p=>[p,...p.normal.toArray(),p.constant]),m.onBeforeCompile,m.customProgramCacheKey,JSON.stringify(Object.entries(m.defines??{}).sort(([a],[b])=>a.localeCompare(b)))];}
const TEXTURE='mapping channel wrapS wrapT magFilter minFilter anisotropy format internalFormat type rotation matrixAutoUpdate generateMipmaps mipmapsAutoUpdate premultiplyAlpha flipY unpackAlignment colorSpace normalized'.split(' ');
function textureValues(t:Texture){return [...values(t,TEXTURE),t.source,t.image,t.source.data,(t.image as ImageBitmap|undefined)?.width,(t.image as ImageBitmap|undefined)?.height,...t.offset.toArray(),...t.repeat.toArray(),...t.center.toArray(),...t.matrix.elements,t.mipmaps.length,...t.mipmaps];}
function createJ6PackContentSeal(pack:J6DLPack|J6BHPack,count:number){
 try{
  const meshes=Object.values(pack);if(meshes.length!==count)return null;
  const checks:(()=>boolean)[]=[],materials=new Set<MeshStandardMaterial>(),textures=new Set<Texture>();let bytes=0;
  for(const mesh of meshes){
   const geometry=mesh.geometry,material=mesh.material,index=geometry.index,keys=Object.keys(geometry.attributes).sort().join(','),morphKeys=Object.keys(geometry.morphAttributes).sort().join(','),morphRelative=geometry.morphTargetsRelative,morphInfluences=mesh.morphTargetInfluences;
   if(!(material instanceof MeshStandardMaterial)||keys!=='normal,position,uv'||morphKeys||!index)return null;
   materials.add(material);
   const groups=()=>geometry.groups.flatMap(g=>[g.start,g.count,g.materialIndex]),initialGroups=groups(),range=[geometry.drawRange.start,geometry.drawRange.count];
   for(const name of ['position','normal','uv','index'] as const){
    const get=()=>name==='index'?geometry.index:geometry.getAttribute(name),a=get(),seal=attributeSeal(a);if(!seal)return null;bytes+=seal.bytes;checks.push(()=>get()===a&&seal.verify());
   }
   checks.push(()=>mesh.geometry===geometry&&mesh.material===material&&Object.keys(geometry.attributes).sort().join(',')===keys&&Object.keys(geometry.morphAttributes).sort().join(',')===morphKeys&&geometry.morphTargetsRelative===morphRelative&&mesh.morphTargetInfluences===morphInfluences&&same(initialGroups,groups())&&same(range,[geometry.drawRange.start,geometry.drawRange.count]));
  }
  if(materials.size!==1)return null;
  for(const m of materials){
   if(!(m.map instanceof Texture))return null;
   textures.add(m.map);const initial=materialValues(m);checks.push(()=>same(initial,materialValues(m)));
  }
  if(textures.size!==1)return null;
  for(const t of textures){
   // The strict GLB loader has verified encoded authored PNG bytes. Only an
   // immutable ImageBitmap data source is qualified here, not mutable canvas
   // or arbitrary image objects. No CPU/GPU decoded pixel equivalence claim.
   const image=t.image;
   if(typeof ImageBitmap==='undefined'||!(image instanceof ImageBitmap)||t.source.data!==image||image.width!==512||image.height!==192||t.mipmaps.length!==0)return null;
   // Three.js refreshes automatic UV matrices before the first real draw;
   // compute that same deterministic matrix before recording its signed zeros.
   // Explicit authored matrices (matrixAutoUpdate=false) stay untouched.
   if(t.matrixAutoUpdate)t.updateMatrix();
   const initial=textureValues(t);checks.push(()=>t.image===image&&same(initial,textureValues(t)));
  }
  return Object.freeze({bytes,verify(){try{return checks.every(q=>q());}catch{return false;}}});
 }catch{return null;}
}

export const createJ6DLContentSeal=(pack:J6DLPack)=>createJ6PackContentSeal(pack,13);
export const createJ6BHContentSeal=(pack:J6BHPack)=>createJ6PackContentSeal(pack,10);
