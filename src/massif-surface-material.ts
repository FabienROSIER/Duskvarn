/** Authored Blender RG mask; native terrain geometry and base pigment remain unchanged. */
import * as T from 'three';
import {MASSIF_SURFACE_SIZE,MASSIF_SURFACE_BASE64,MASSIF_SURFACE_SHA} from './massif-surface-baked.ts';
type Frame={renderer:T.WebGLRenderer;scene:T.Scene;camera:T.Camera;count:number};
type Surface={data:Uint8Array;texture:T.DataTexture;source:T.DataTexture['source'];image:unknown;version:number;compile:T.Material['onBeforeCompile'];key:T.Material['customProgramCacheKey'];compiled:boolean;frame:Frame|null;dead:boolean};
const issued=new WeakMap<T.MeshStandardMaterial,Surface>(),callbacks=new WeakMap<T.Object3D,T.Object3D['onAfterRender']>();
let original:Uint8Array|undefined;
function bytes(){return original??=Uint8Array.from(atob(MASSIF_SURFACE_BASE64),c=>c.charCodeAt(0));}
export const MASSIF_SURFACE_PERIOD=12;
export const massifSurfaceSourceSHA=MASSIF_SURFACE_SHA;
export function createMassifSurfaceMaterial(){
 const data=bytes().slice(),texture=new T.DataTexture(data,MASSIF_SURFACE_SIZE,MASSIF_SURFACE_SIZE,T.RGFormat,T.UnsignedByteType);
 texture.name='Blender Massif RG';texture.colorSpace=T.NoColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.flipY=false;texture.unpackAlignment=1;texture.needsUpdate=true;
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:false});
 const record:Surface={data,texture,source:texture.source,image:texture.image,version:texture.version,compile:m.onBeforeCompile,key:m.customProgramCacheKey,compiled:false,frame:null,dead:false};
 const compile:T.Material['onBeforeCompile']=(shader)=>{
  const vertex=shader.vertexShader,fragment=shader.fragmentShader;const vmark='#include <begin_vertex>',fmark='#include <color_fragment>';
  if(!vertex.includes(vmark)||!fragment.includes(fmark))throw Error('Massif surface shader seam unavailable');
  shader.uniforms.uMassifSurface={value:texture};
  shader.vertexShader='attribute vec2 massifUv; attribute vec2 massifWeights; varying vec2 vMassifUv; varying vec2 vMassifWeights;\n'+vertex.replace(vmark,vmark+'\nvMassifUv=massifUv; vMassifWeights=massifWeights;');
  shader.fragmentShader='uniform sampler2D uMassifSurface; varying vec2 vMassifUv; varying vec2 vMassifWeights;\n'+fragment.replace(fmark,fmark+'\nvec2 masqueAlpin=texture2D(uMassifSurface,vMassifUv).rg; float nuanceAlpine=mix(1.0+0.48*(masqueAlpin.g-0.5),1.0+0.30*(masqueAlpin.r-0.5),clamp(vMassifWeights.x,0.0,1.0)); diffuseColor.rgb*=mix(nuanceAlpine,1.0,clamp(vMassifWeights.y,0.0,1.0));');
  record.compiled=true;
 };
 m.onBeforeCompile=compile;m.customProgramCacheKey=()=>MASSIF_SURFACE_SHA;record.compile=compile;record.key=m.customProgramCacheKey;
 issued.set(m,record);
 m.addEventListener('dispose',()=>{if(!record.dead){record.dead=true;record.frame=null;texture.dispose();}});
 return m;
}
export function hasMassifSurface(m:T.Material){return m instanceof T.MeshStandardMaterial&&issued.has(m);}
export function massifMaterialCurrent(m:T.Material,deep=false){
 if(!(m instanceof T.MeshStandardMaterial))return true;const r=issued.get(m);if(!r)return true;
 const t=r.texture,i=t.image as {data:Uint8Array;width:number;height:number};
 return !r.dead&&m.onBeforeCompile===r.compile&&m.customProgramCacheKey===r.key&&m.map===null&&t.source===r.source&&t.image===r.image&&i.data===r.data&&i.width===MASSIF_SURFACE_SIZE&&i.height===MASSIF_SURFACE_SIZE&&t.version===r.version&&t.format===T.RGFormat&&t.type===T.UnsignedByteType&&t.colorSpace===T.NoColorSpace&&t.wrapS===T.RepeatWrapping&&t.wrapT===T.RepeatWrapping&&t.magFilter===T.LinearFilter&&t.minFilter===T.LinearMipmapLinearFilter&&t.generateMipmaps&&!t.flipY&&t.unpackAlignment===1&&(!deep||r.data.every((v,k)=>v===bytes()[k]));
}
export function attachMassifSurfaceWitness(mesh:T.Mesh,material:T.MeshStandardMaterial){
 const r=issued.get(material);if(!r)return;
 const callback:T.Object3D['onAfterRender']=(renderer,scene,camera,geometry,mat)=>{
  const f=r.frame;if(f&&r.compiled&&!r.dead&&f.renderer===renderer&&f.scene===scene&&f.camera===camera&&geometry===mesh.geometry&&mat===material&&mesh.visible&&massifMaterialCurrent(material))f.count++;
 };
 mesh.onAfterRender=callback;callbacks.set(mesh,callback);
}
export function massifSurfaceMeshCurrent(o:T.Object3D){const cb=callbacks.get(o);return !cb||o.onAfterRender===cb;}
export function beginMassifSurfaceFrame(root:T.Object3D,renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera){
 const materials=new Set<Surface>();root.traverse(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial){const r=issued.get(o.material);if(r&&massifMaterialCurrent(o.material))materials.add(r);}});
 for(const r of materials)r.frame={renderer,scene,camera,count:0};
 return ()=>{let count=0;for(const r of materials){count+=r.frame?.count??0;r.frame=null;}return count;};
}
