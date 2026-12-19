import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {boardTilt,pierLayout,selectPier,types,type Pier} from './ponton-modele.ts';
import type {Dock} from './navigation.ts';

export async function makePier(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectPier(scene);
  if(!model){releaseStaticModel(scene);throw Error('Ponton du Goulet : pièces, atlas ou dimensions non conformes');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}

export function pierGeometry(model:Pier,dock:Dock){
  const {boards,stringers,piles}=pierLayout(dock);
  const local=(v:[number,number,number])=>new T.Vector3(v[0]-dock.land.x,v[1],v[2]-dock.land.z);
  const boardFacing=new T.Quaternion().setFromEuler(new T.Euler(...boardTilt));
  const beamFacing=new T.Vector3(0,1,0);
  const mat=new T.Matrix4(),unit=new T.Vector3(1,1,1);
  function stage(g:T.BufferGeometry){
    const piece=g.index?g.toNonIndexed():g.clone();
    return piece.applyMatrix4(mat);
  }
  const geo=boards.map(b=>{
    mat.compose(local(b.at),boardFacing,unit);
    return stage(model[b.part].geometry);
  });
  for(const [role,list] of [['Stringer',stringers],['Pile',piles]] as const)for(const p of list){
    const a=local(p.from),b=local(p.to),axis=b.clone().sub(a);
    const q=new T.Quaternion().setFromUnitVectors(beamFacing,axis.clone().normalize());
    mat.compose(a.clone().lerp(b,.5),q,new T.Vector3(1,axis.length()/types[role][1],1));
    geo.push(stage(model[role].geometry));
  }
  const merged=mergeGeometries(geo);
  for(const g of geo)g.dispose();
  if(!merged)throw Error('Ponton du Goulet : assemblage non compatible');
  merged.computeBoundingSphere();
  return merged;
}
