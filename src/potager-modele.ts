import * as T from 'three';

type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Garden={bed:Piece;flax:Piece;berries:Piece;ripe:Piece};
const roles={Bed:'bed',GrowFlax:'flax',GrowBerries:'berries',RipeBerries:'ripe'} as const;

/** Calage du modèle : le bac est posé au sol et chaque culture s'enracine à +0,31 m. */
export const gardenSoil=.31;

export function selectGarden(scene:T.Object3D):Garden|null{
  const parts:Partial<Garden>={};
  let valid=true;
  const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const role=Object.hasOwn(roles,o.name)?roles[o.name as keyof typeof roles]:undefined;
    const material=o.material,g=o.geometry,p=g.getAttribute('position');
    if(!role||parts[role]||o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||
      !(material instanceof T.MeshStandardMaterial)||!material.map||
      !p||!g.hasAttribute('uv')||!g.hasAttribute('normal')||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)){
      valid=false;return;
    }
    const count=g.index?.count??p.count;
    if(count<3||count%3!==0||count>4500){valid=false;return;}
    g.computeBoundingBox();
    const b=g.boundingBox!;
    const size=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
    if(![...b.min.toArray(),...b.max.toArray()].every(Number.isFinite)){valid=false;return;}
    const centered=Math.abs(center.x)<=.14&&Math.abs(center.z)<=.14;
    if(role==='bed'){
      valid=centered&&size.x>=2&&size.x<=2.23&&size.z>=1.36&&size.z<=1.60&&
        b.min.y>=-.15&&b.min.y<=.03&&b.max.y>=.48&&b.max.y<=.65;
    }else{
      valid=centered&&b.min.x>=-1.10&&b.max.x<=1.10&&b.min.z>=-.70&&b.max.z<=.70&&
        (role==='ripe'?b.min.y>=.22&&b.max.y<=.72:b.min.y>=-.11&&b.min.y<=.015&&b.max.y>=.33&&b.max.y<=.90);
    }
    if(valid)parts[role]=o as Piece;
  });
  const {bed,flax,berries,ripe}=parts;
  if(!valid||!bed||!flax||!berries||!ripe||
    [flax,berries,ripe].some(p=>p.material!==bed.material))return null;
  const indices=(p:Piece)=>p.geometry.index?.count??p.geometry.getAttribute('position').count;
  if(indices(bed)+Math.max(indices(flax),indices(berries)+indices(ripe))>4500)return null;
  return {bed,flax,berries,ripe};
}
