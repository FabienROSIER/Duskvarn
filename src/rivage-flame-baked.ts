import {BufferAttribute,BufferGeometry} from 'three';
import {flameData} from './rivage-flame-baked-data.ts';

/** An existing Blender FX, byte-identical to the old successful network load.
 * No UV/texture: the original flame uses normalized vertex colors. The
 * renderer owns one geometry for all real hearths and its placement ghost. */
export function makeRivageFlame(){
 const geometry=new BufferGeometry();
 for(const [name,[component,items,normalized,b64]] of Object.entries(flameData)){
  const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  const attr=new BufferAttribute(component===5126?new Float32Array(bytes.buffer):new Uint16Array(bytes.buffer),items,normalized);
  if(name==='index')geometry.setIndex(attr);
  else geometry.setAttribute(({POSITION:'position',NORMAL:'normal',COLOR_0:'color'} as Record<string,string>)[name]!,attr);
 }
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}
