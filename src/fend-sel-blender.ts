import {Material,Mesh,Object3D,SkinnedMesh,Texture,type BufferGeometry,type Skeleton} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {bindFendActor} from './fend-sel-actor.ts';
import {inspectFendSelRig} from './fend-sel-rig.ts';

function actorDisposer(root:Object3D){
  const textures=new Set<Texture>(), mats=new Set<Material>(), skel=new Set<Skeleton>(), geo=new Set<BufferGeometry>();
  root.traverse(ob=>{
    if(ob instanceof SkinnedMesh)skel.add(ob.skeleton);
    if(!(ob instanceof Mesh))return;
    geo.add(ob.geometry);
    for(const material of Array.isArray(ob.material)?ob.material:[ob.material]){
      mats.add(material);
      for(const value of Object.values(material))if(value instanceof Texture)textures.add(value);
    }
  });
  return ()=>{
    root.removeFromParent();
    for(const x of textures){x.dispose();if(typeof ImageBitmap!=='undefined'&&x.image instanceof ImageBitmap)x.image.close();}
    for(const x of mats)x.dispose();
    for(const x of skel)x.dispose();
    for(const x of geo)x.dispose();
  };
}

export async function makeBlenderFend(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const dispose=actorDisposer(scene);
  try{
    const rig=inspectFendSelRig(scene);
    if(!rig.ok)throw Error(rig.reason);
    // Keep an explicit margin for the fully open plates when the creature is near the screen edge.
    rig.mesh.frustumCulled=false;
    const update=bindFendActor(scene);
    return {scene,update,dispose,triangles:rig.triangles};
  }catch(e){dispose();throw e;}
}
