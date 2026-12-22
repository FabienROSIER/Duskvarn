import {type BufferGeometry,type Matrix4,Vector2} from 'three';
export const skiffWaterCount=13;
export const skiffWaterMin=-1.60,skiffWaterMax=1.62,seaHeight=.024;
export type Slice=number[][];

export function skiffSlices(geometry:BufferGeometry):Slice[]{
 const p=geometry.getAttribute('position'),index=geometry.index;
 const out:Slice[]=Array.from({length:skiffWaterCount},()=>[]);
 for(let i=0;i<out.length;i++){
  const z=skiffWaterMin+i*(skiffWaterMax-skiffWaterMin)/(out.length-1);
  for(let j=0;j<(index?.count??p.count);j+=3){
   const points:number[][]=[];
   for(let k=0;k<3;k++){
    const a=index?.getX(j+k)??j+k,b=index?.getX(j+(k+1)%3)??j+(k+1)%3;
    const za=p.getZ(a),zb=p.getZ(b);
    if((za<z)===(zb<z))continue;
    const t=(z-za)/(zb-za);
    points.push([p.getX(a)+(p.getX(b)-p.getX(a))*t,p.getY(a)+(p.getY(b)-p.getY(a))*t]);
   }
   if(points.length===2)out[i].push([...points[0],...points[1]]);
  }
 }
 return out;
}

export function skiffWaterSpans(slices:Slice[],matrix:Matrix4,spans:Vector2[]){
 const m=matrix.elements;
 for(let i=0;i<slices.length;i++){
  const z=skiffWaterMin+i*(skiffWaterMax-skiffWaterMin)/(slices.length-1);
  const plane=m[9]*z+m[13]-seaHeight;
  let left=Infinity,right=-Infinity;
  for(const [ax,ay,bx,by] of slices[i]){
   const a=m[1]*ax+m[5]*ay+plane,b=m[1]*bx+m[5]*by+plane;
   if((a<0)===(b<0))continue;
   const x=ax+(bx-ax)*a/(a-b);left=Math.min(left,x);right=Math.max(right,x);
  }
  // No section if the boat only touches the surface at this station.
  // Leave the actual hull edge to the depth buffer rather than cutting outside it.
  spans[i].set(left+.015<right-.015?left+.015:0,left+.015<right-.015?right-.015:0);
 }
}
