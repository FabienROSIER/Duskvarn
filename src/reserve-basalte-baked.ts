import {BufferAttribute,BufferGeometry,DataTexture,MeshPhysicalMaterial,Mesh,RGBAFormat,SRGBColorSpace,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,DoubleSide} from 'three';
import {data,rgba} from './reserve-basalte-data.ts';
const decode=(base64:string)=>Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
/** Exact dedicated authored geometry and canonical RGBA decoded from its own
 * embedded JPEG. No network or procedural primitive needed to see/harvest it. */
export function makeReserveBasalteBaked(){
 const geometry=new BufferGeometry();
 for(const [key,[component,size,b64]] of Object.entries(data)){
  const bytes=decode(b64),array=component===5126?new Float32Array(bytes.buffer):new Uint16Array(bytes.buffer),attribute=new BufferAttribute(array,size);
  if(key==='index')geometry.setIndex(attribute);else geometry.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'} as Record<string,string>)[key]!,attribute);
 }
 geometry.computeBoundingSphere();
 // Same GLTFLoader sampler, color space and orientation as the dedicated JPEG.
 const atlas=new DataTexture(decode(rgba),288,192,RGBAFormat);
 atlas.name='basalte-web';atlas.colorSpace=SRGBColorSpace;atlas.flipY=false;atlas.unpackAlignment=4;
 atlas.wrapS=atlas.wrapT=RepeatWrapping;atlas.magFilter=LinearFilter;atlas.minFilter=LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.userData.mimeType='image/jpeg';atlas.needsUpdate=true;
 // KHR_materials_specular requires a physical material, not a standard stand-in.
 const material=new MeshPhysicalMaterial({name:'Basalte du Goulet · coupe mate',map:atlas,metalness:0,roughness:.9200000166893005,specularIntensity:.5199999809265137,side:DoubleSide});
 const mesh=new Mesh(geometry,material);mesh.name='ReserveBasalte';return mesh;
}
