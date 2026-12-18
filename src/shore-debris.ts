import { Color,InstancedMesh,Matrix4,type BufferGeometry,type Material } from 'three';

const TILE_METRES=17;

/** Split static shoreline debris in the existing island-local coordinate space. */
export function tileShoreDebris<G extends BufferGeometry,M extends Material|Material[]>(source:InstancedMesh<G,M>):InstancedMesh<G,M>[]{
  const cells=new Map<string,number[]>(),matrix=new Matrix4(),tint=new Color();
  for(let i=0;i<source.count;i++){
    source.getMatrixAt(i,matrix);
    const x=Math.floor(matrix.elements[12]/TILE_METRES),z=Math.floor(matrix.elements[14]/TILE_METRES);
    const key=`${x}:${z}`,cell=cells.get(key);
    if(cell)cell.push(i);else cells.set(key,[i]);
  }
  return Array.from(cells.values(),indices=>{
    const batch=new InstancedMesh(source.geometry,source.material,indices.length);
    indices.forEach((index,i)=>{
      source.getMatrixAt(index,matrix);
      batch.setMatrixAt(i,matrix);
      if(source.instanceColor){
        source.getColorAt(index,tint);
        batch.setColorAt(i,tint);
      }
    });
    batch.instanceMatrix.needsUpdate=true;
    if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
    // Bounds cover the transformed geometry, not just its cell or the instance origins.
    batch.computeBoundingSphere();
    return batch;
  });
}
