import * as T from 'three';

/** Contrat métrique des pièces de la forge, GLB Y vertical, origine de chaque mesh identique.
 * Les coordonnées des postes et toute interaction restent la responsabilité du moteur. */
export const foursParts={
  Furnace:[1484,[-.77,0,-.614468],[.77,1.41,.61]],
  Anvil:[172,[-.67,0,-.335745],[.64,.8175,.335745]],
  Iron1:[36,[-.59528,-.022004,-.370755],[-.166891,.133634,.162319]],
  Iron2:[36,[-.26028,-.022004,-.135755],[.168109,.133634,.397319]],
  Iron3:[36,[.07972,-.022004,-.340755],[.508109,.133634,.192319]],
  Slat:[28,[-.388407,0,-.162941],[.388407,.11,.162941]],
  WorkCold:[24,[-.273909,-.000024,-.116427],[.207275,.125024,.14858]],
  WorkHot:[24,[-.273909,-.000024,-.116427],[.207275,.125024,.14858]],
  Pair:[168,[-.225,.0075,-.115],[.225,.175,.115]],
  ShelterBroken:[84,[-.926309,-.527626,-1.35],[.92254,2.084773,1.35]],
  ShelterFixed:[316,[-.985,-.515,-1.35],[.985,2.1925,1.4]],
  HearthOld:[252,[-.395,0,-.395],[.395,.13,.395]],
  FootPlate:[28,[-.09,0,-.09],[.09,.07,.09]],
  FootStem:[84,[-.09,0,-.085],[.09,1,.085]],
} as const;
export type FoursPart=keyof typeof foursParts;
type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type FoursModel=Record<FoursPart,Piece>;
export function selectFours(scene:T.Object3D):FoursModel|null{
  const parts:Partial<FoursModel>={};let valid=true;
  const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
  const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=Object.hasOwn(foursParts,o.name)?o.name as FoursPart:undefined,g=o.geometry as T.BufferGeometry,m=o.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!k||parts[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
        !(m instanceof T.MeshStandardMaterial)||!m.map||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||
        !uv||uv.itemSize!==2||uv.count!==p.count||o.matrixWorld.elements.some((v,i)=>!near(v,identity[i]))){
      valid=false;return;
    }
    const [triangles,lo,hi]=foursParts[k];
    if((g.index?.count??p.count)!==3*triangles||Array.from(p.array).some(v=>!Number.isFinite(v))){valid=false;return;}
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    valid=min.toArray().every((v,i)=>near(v,lo[i]))&&max.toArray().every((v,i)=>near(v,hi[i]));
    if(valid)parts[k]=o as Piece;
  });
  const first=parts.Furnace;
  if(!valid||!first||(Object.keys(foursParts) as FoursPart[]).some(k=>parts[k]?.material!==first.material))return null;
  first.material.flatShading=true;
  return parts as FoursModel;
}
