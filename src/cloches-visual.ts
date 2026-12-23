import * as T from 'three';
import {mountCalcaire,detachCalcaire,lameCalcaireName} from './calcaire-visual.ts';
import type {CalcairePart} from './calcaire-blender.ts';
import {clochesDrift} from './cloches.ts';

type LocalPoint={x:number;z:number};
type Site={
  /** Behind or beside the walking lane: these silhouettes do not make collision. */
  fins:readonly {at:LocalPoint;height:number;width:number;yaw:number}[];
  /** Jets start above the visible fissures; bearing is local radians from +Z. */
  vents:readonly {at:LocalPoint;bearing:number}[];
  ground:(x:number,z:number)=>number;
};

/** Standalone décor for the separate island. No navigation, world clock or state dependency. */
export function makeClochesVisual(site:Site,detail:'distant'|'near'){
  const group=new T.Group();group.name='Cloches distinctes · lames calcaires';
  const position=new T.Object3D();
  const matrices=site.fins.map(({at,height,width,yaw})=>{
    position.position.set(at.x,site.ground(at.x,at.z)+height*.46,at.z);
    position.rotation.set(0,yaw,0);position.scale.set(width,height,width*.46);position.updateMatrix();return position.matrix.clone();
  });
  // Atlas already supplies the limestone tint; preserving the original color as a
  // second multiplier would darken authored pigments. Keep silhouette/pose exactly.
  function useCalcaire(part:CalcairePart){return mountCalcaire(group,part,lameCalcaireName,matrices);}
  const detach=()=>detachCalcaire(group,lameCalcaireName);
  const dust=detail==='near'?new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({color:0xffe6a3}),site.vents.length*4):undefined;
  if(dust){dust.raycast=()=>{};dust.frustumCulled=false;group.add(dust);}
  let wasReduced=false;
  function update(elapsed:number,reduced:boolean){
    if(!dust||(reduced&&wasReduced))return;
    wasReduced=reduced;
    site.vents.forEach(({at,bearing},i)=>{
      const h=site.ground(at.x,at.z);
      for(let j=0;j<4;j++){
        const d=clochesDrift(elapsed+i*.5,j,reduced);
        position.position.set(at.x-d.x*Math.sin(bearing)+d.z*Math.cos(bearing),h+d.y,
          at.z-d.x*Math.cos(bearing)-d.z*Math.sin(bearing));
        position.rotation.set(0,bearing,0);position.scale.set(d.scale*.65,d.scale*.42,d.scale*1.65);
        position.updateMatrix();dust!.setMatrixAt(i*4+j,position.matrix);
      }
    });
    dust.instanceMatrix.needsUpdate=true;
  }
  update(0,true);
  function dispose(){
    detach();
    if(dust){dust.dispose();dust.geometry.dispose();dust.material.dispose();}
    group.removeFromParent();
  }
  return {group,update,dispose,useCalcaire,detachCalcaire:detach};
}

/** One relief shared by both views, sampled from the candidate's actual collision surface. */
export function makeClochesRelief(center:LocalPoint,ground:Site['ground'],detail:'distant'|'near',chalkSource?:LocalPoint){
  const spacing=detail==='near'?1:1.55,nx=Math.ceil(36/spacing)+1,nz=Math.ceil(42/spacing)+1;
  const vertices:number[]=[],colors:number[]=[],indices:number[]=[];
  const low=new T.Color(0xdac591),high=new T.Color(0xffedbb),shade=new T.Color(),calcite=new T.Color(0xf4f1dc),grain=new T.Color(0xb8b09a);
  function vertex(x:number,z:number,y:number){
    const id=vertices.length/3,band=Math.sin(y*7+x*.15)*.11+.55;
    shade.copy(low).lerp(high,Math.min(1,band+y*.05));
    // Une lentille de calcite décolorée et irrégulière sur le vrai relief, sans volume ni balise.
    if(detail==='near'&&chalkSource&&y>=.36){
      const dx=x-chalkSource.x,dz=z-chalkSource.z;
      const r=Math.hypot(dx,dz);
      if(r<2.1){
        const seam=Math.abs(dz-dx*.36+Math.sin(dx*2)*.15);
        const alpha=Math.max(0,1-r/2.1)*.92;
        shade.lerp(seam<.65?calcite:grain,alpha);
      }
    }
    vertices.push(x,y,z);colors.push(shade.r,shade.g,shade.b);
    return id;
  }
  const lattice=Array.from({length:nx*nz},(_,i)=>{
    const x=center.x-18+(i%nx)*spacing,z=center.z-25+Math.floor(i/nx)*spacing;
    const y=ground(x,z);
    return {x,z,y,id:y>0?vertex(x,z,y):-1};
  });
  const ends=new Map<number,number>();
  function edge(a:number,b:number){
    const key=Math.min(a,b)*lattice.length+Math.max(a,b),old=ends.get(key);
    if(old!==undefined)return old;
    let [inside,outside]=lattice[a].y>0?[lattice[a],lattice[b]]:[lattice[b],lattice[a]];
    for(let i=0;i<10;i++){
      const x=(inside.x+outside.x)/2,z=(inside.z+outside.z)/2,y=ground(x,z),p={x,z,y,id:-1};
      if(y>0)inside=p;else outside=p;
    }
    const id=vertex(inside.x,inside.z,inside.y);ends.set(key,id);return id;
  }
  function face(a:number,b:number,c:number){
    const triangle=[a,b,c],cut:number[]=[];
    for(let i=0;i<3;i++){
      const j=triangle[i],k=triangle[(i+1)%3],id=lattice[j].id;
      if(id>=0)cut.push(id);
      if((id>=0)!==(lattice[k].id>=0))cut.push(edge(j,k));
    }
    if(cut.length>=3)indices.push(cut[0],cut[1],cut[2]);
    if(cut.length===4)indices.push(cut[0],cut[2],cut[3]);
  }
  for(let z=0;z<nz-1;z++)for(let x=0;x<nx-1;x++){const a=z*nx+x;face(a,a+nx,a+1);face(a+1,a+nx,a+nx+1);}
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.985,flatShading:true}));
  mesh.name='Cloches distinctes · relief calcaire';
  return mesh;
}
