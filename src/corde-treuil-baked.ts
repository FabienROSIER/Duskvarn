import {BufferAttribute,BufferGeometry,DataTexture,MeshStandardMaterial,RGBAFormat,SRGBColorSpace,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,DoubleSide} from 'three';
import {data,rgba} from './corde-treuil-data.ts';
const decode=(b64:string)=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
/** Exact authored Blender segment/atlas; available before any network transport. */
export function makeCordeTreuil(){
 const geometry=new BufferGeometry();
 for(const [key,[component,size,b64]] of Object.entries(data)){
  const b=decode(b64),array=component===5126?new Float32Array(b.buffer):new Uint16Array(b.buffer);
  const attr=new BufferAttribute(array,size);
  if(key==='index')geometry.setIndex(attr);else geometry.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'} as Record<string,string>)[key]!,attr);
 }
 const atlas=new DataTexture(decode(rgba),64,64,RGBAFormat);
 atlas.colorSpace=SRGBColorSpace;atlas.wrapS=atlas.wrapT=RepeatWrapping;atlas.magFilter=LinearFilter;atlas.minFilter=LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true;
 const material=new MeshStandardMaterial({map:atlas,roughness:1,metalness:0,side:DoubleSide});
 return {geometry,material};
}
