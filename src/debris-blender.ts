import {BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute} from 'three';
import {debrisBaked} from './debris-baked.ts';
export function makeDebris(){
  const parts={} as Record<keyof typeof debrisBaked,BufferGeometry>;
  for(const name of Object.keys(debrisBaked) as (keyof typeof debrisBaked)[]){
    const d=debrisBaked[name],g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(d.positions,3));
    g.setAttribute('normal',new Float32BufferAttribute(d.normals,3));
    g.setAttribute('uv',new Float32BufferAttribute(d.uvs,2));
    g.setAttribute('color',new Uint16BufferAttribute(d.colors,4,true));
    g.setIndex(new Uint16BufferAttribute(d.indices,1));
    g.computeBoundingSphere();parts[name]=g;
  }
  return parts;
}
export type DebrisParts=ReturnType<typeof makeDebris>;
