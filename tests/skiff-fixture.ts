import {readFileSync} from 'node:fs';
import {Float32BufferAttribute} from 'three';
import {makeSkiff} from '../src/skiff-visual.ts';
export function blenderSkiffFixture(){
 const skiff=makeSkiff(),b=readFileSync(new URL('../src/assets/canot.glb',import.meta.url));
 const n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+n)),base=28+n;
 const accessor=(i:number)=>{const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],items=a.type==='VEC3'?3:1,size=a.componentType===5126||a.componentType===5125?4:2,offset=base+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??size*items;
 return Array.from({length:a.count*items},(_,j)=>{const at=offset+Math.floor(j/items)*stride+j%items*size;return a.componentType===5126?b.readFloatLE(at):a.componentType===5125?b.readUInt32LE(at):b.readUInt16LE(at);});};
 for(const [name,mesh] of [['hull',skiff.rooflessHull],['port',skiff.oars[0]],['starboard',skiff.oars[1]]] as const){const node=doc.nodes.find((x:any)=>x.name===name),primitive=doc.meshes[node.mesh].primitives[0];mesh.geometry.setAttribute('position',new Float32BufferAttribute(accessor(primitive.attributes.POSITION),3));mesh.geometry.setIndex(accessor(primitive.indices));}
 return skiff;
}
