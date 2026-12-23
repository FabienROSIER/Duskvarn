import {BufferAttribute,BufferGeometry} from 'three';
import {data} from './rivage-resources-data.ts';
/** The unchanged Blender-authored mesh data is available before any network transport. */
export function rivageBakedGeometry(name:keyof typeof data):BufferGeometry{
 const g=new BufferGeometry(),attrs=data[name];
 for(const [key,[component,size,normalized,b64]] of Object.entries(attrs)){
  const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  const array=component===5126?new Float32Array(bytes.buffer):component===5123?new Uint16Array(bytes.buffer):new Uint32Array(bytes.buffer);
  const attr=new BufferAttribute(array,size,normalized);
  if(key==='index')g.setIndex(attr);else g.setAttribute(({POSITION:'position',NORMAL:'normal',COLOR_0:'color'} as Record<string,string>)[key]!,attr);
 }
 return g;
}
