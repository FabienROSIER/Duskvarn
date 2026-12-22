import {Mesh,MeshStandardMaterial,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
const parts={LisiereCorps:[636,null],LisiereCollerette:[182,'Alerte'],LisiereMandibules:[64,'Pince']} as const;
type PartName=keyof typeof parts;
const near=(x:number,y:number)=>Number.isFinite(x)&&Math.abs(x-y)<1e-5;

/** Only the authored topology, shared atlas, morph dictionaries and neutral transforms qualify. */
export function selectLisiereRig(scene:Object3D){
  if(scene.children.length!==3)return null;
  let common:MeshStandardMaterial|undefined;
  const meshes={} as Record<PartName,Mesh>;
  for(const name of Object.keys(parts) as PartName[]){
    const [triangles,morph]=parts[name];
    const found=scene.children.filter(n=>n.name===name);
    const m=found[0];
    if(found.length!==1||!(m instanceof Mesh)||m.children.length||
      !m.position.toArray().every(x=>near(x,0))||!m.scale.toArray().every(x=>near(x,1))||
      !m.quaternion.toArray().every((x,i)=>near(x,i===3?1:0)))return null;
    const g=m.geometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!(mat instanceof MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||
      common&&common!==mat||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||
      !uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==3*triangles)return null;
    common=mat;
    if(morph){
      const mp=g.morphAttributes.position,mn=g.morphAttributes.normal;
      if(!g.morphTargetsRelative||mp?.length!==1||mn?.length!==1||
        mp[0].count!==p.count||mn[0].count!==p.count||mp[0].itemSize!==3||mn[0].itemSize!==3||
        Object.keys(m.morphTargetDictionary??{}).length!==1||m.morphTargetDictionary?.[morph]!==0||
        m.morphTargetInfluences?.length!==1||m.morphTargetInfluences[0]!==0)return null;
    }else if(m.morphTargetInfluences?.length)return null;
    meshes[name]=m; m.castShadow=true;m.receiveShadow=true;
  }
  meshes.LisiereCorps.geometry.computeBoundingBox();
  if(!near(meshes.LisiereCorps.geometry.boundingBox!.min.y,0))return null;
  return meshes;
}

export async function makeLisiereBlender(url:string){
  const {scene,animations}=await new GLTFLoader().loadAsync(url);
  const rig=selectLisiereRig(scene);
  if(!rig||animations.length){releaseStaticModel(scene);throw Error('Bête de lisière : maillage, atlas ou morph hors contrat.');}
  let disposed=false;
  return {scene,pose(p:{alert:number;pinch:number}){
    if(disposed)return;
    rig.LisiereCollerette.morphTargetInfluences![0]=p.alert;
    rig.LisiereMandibules.morphTargetInfluences![0]=p.pinch;
  },dispose(){if(!disposed){disposed=true;scene.removeFromParent();releaseStaticModel(scene);}}};
}

/** Three FileLoader shares pending requests by URL: a retry must be a new transport. */
export function lisiereRetryUrl(source:string,attempt:number){if(attempt<=1)return source;const url=new URL(source);url.searchParams.set('retry',String(attempt));return url.href;}

/** Ne jamais laisser une requête bloquée interdire un nouveau chargement.
 * Un ancien chargement qui termine plus tard ne peut ni monter un modèle ni fuir ses ressources.
 */
export function lisiereDeadline<A extends {dispose():void}>(load:()=>Promise<A>,ms=12000):Promise<A>{
  return new Promise((resolve,reject)=>{
    let expired=false;
    const timer=setTimeout(()=>{expired=true;reject(Error('Délai du modèle de lisière dépassé.'));},ms);
    void Promise.resolve().then(load).then(asset=>{
      if(expired)asset.dispose();
      else{clearTimeout(timer);resolve(asset);}
    },error=>{clearTimeout(timer);if(!expired)reject(error);});
  });
}
