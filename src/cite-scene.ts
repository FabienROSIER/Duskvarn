import * as T from 'three';
import {siteCite} from './cite.ts';
import type {State} from './world.ts';
import {makeDockLantern} from './goulet-ouvrages-visual.ts';
import type {CiteModel} from './cite-blender.ts';

import type {HalleModel} from './halle-blender.ts';

/** Le même caisson change d’orientation et devient réellement l’ouvrage choisi. */
export function makeCiteScene(seed:number){
  const site=siteCite(seed),root=new T.Group();root.name='Halle et caisson de Duskvarn';
  let halleAttached:HalleModel|undefined;
  const hallMeshes:T.Mesh[]=[],roofMeshes:T.Mesh[]=[];
  let garden:T.Mesh|undefined,roofOverlap:boolean[]=[];
  function detachHalle(){
    for(const mesh of hallMeshes)mesh.removeFromParent();
    hallMeshes.length=0;roofMeshes.length=0;garden=undefined;roofOverlap=[];halleAttached=undefined;
  }
  function useHalle(model:HalleModel){
    if(halleAttached===model)return true;
    detachHalle();
    const part=(key:keyof HalleModel,name:string,x:number,y:number,z:number)=>{
      const source=model[key],mesh=new T.Mesh(source.geometry,source.material);mesh.name=name;mesh.position.set(x,y,z);mesh.raycast=()=>{};root.add(mesh);hallMeshes.push(mesh);return mesh;
    };
    part('HallePortique','HallePortique',32.15,0,8.28*site.sign).scale.z=site.sign;
    part('HalleFragments','HalleFragments',32.15,0,8.28*site.sign).scale.z=site.sign;
    const poses=[[34.8,-.25,14.2*site.sign,Math.PI/4],[36.3,-.25,15.77*site.sign,Math.PI/4],[38.8,-.25,15.66*site.sign,Math.PI/4],[45.45,.25,-6.4,.53]];
    for(const [i,[x,y,z,angle]] of poses.entries()){
      const mesh=part('CiteToitNoye','CiteToitNoye'+i,x,y,z);mesh.rotation.y=angle;
      if(i===3)mesh.scale.set(1.46,.63,1.17);
      mesh.updateMatrix();
      // Real vertices above the exact floating caisson deck/bounds. Local matrix
      // independent of island offset or camera; never hide a non-overlapping roof.
      const pos=mesh.geometry.getAttribute('position'),v=new T.Vector3();let overlaps=false;
      for(let j=0;j<pos.count;j++){v.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrix);
        if(v.y>.465+1e-5&&Math.abs(v.x-site.flotte.x)<3.885&&Math.abs(v.z-site.flotte.z)<1.21){overlaps=true;break;}
      }
      roofOverlap.push(overlaps);roofMeshes.push(mesh);
    }
    garden=part('CiteJardinInlay','CiteJardinInlay',37.025,1.25,13.725*site.sign);garden.scale.z=site.sign;garden.visible=false;
    halleAttached=model;return true;
  }
  // The moving anchor exists even during loading; it carries no fake geometry.
  const caisson=new T.Group();caisson.name='CiteCaisson';
  let attached:CiteModel|undefined,lampWanted=false;const models:T.Mesh[]=[];
  function detachBlender(){for(const mesh of models)mesh.removeFromParent();models.length=0;attached=undefined;lamp.group.visible=false;lamp.detachOptique();}
  function useBlender(model:CiteModel){
    if(attached===model)return true;
    detachBlender();
    const part=(key:keyof CiteModel,name:string,x:number,y:number,z:number,parent:T.Object3D=root)=>{
      const source=model[key],mesh=new T.Mesh(source.geometry,source.material);mesh.name=name;mesh.position.set(x,y,z);mesh.raycast=()=>{};parent.add(mesh);models.push(mesh);return mesh;
    };
    part('CiteCaisson','CiteCaissonModele',0,0,0,caisson);
    part('CiteAnneauAppui','CiteAnneau',site.appuis.ponton.x,2.175,9.52*site.sign);
    part('CiteMuretAppui','CiteMuret',42,1.31,9.52*site.sign);
    part('CiteTreuilAppui','CiteTreuil',34,1.25,9.31*site.sign);
    attached=model;lamp.group.visible=lampWanted;return true;
  }
  const lamp=makeDockLantern('AmerCite',site.caisson.ponton.x+3.38,1.275,site.caisson.ponton.z+.73*site.sign);
  lamp.group.visible=false;caisson.name='CiteCaisson';root.add(caisson,lamp.group);
  function sync(s:State,lantern?:T.BufferGeometry,optic?:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>){
    root.visible=s.player.x>s.chart.centers.shoal.x+7;
    const fixed=s.cite?.ouvrage, etape=fixed??s.chantierCite?.appui;
    const where=etape?site.caisson[etape]:site.flotte;
    caisson.position.set(where.x,fixed?(fixed==='ponton'?.925:1.55):.05,where.z);
    caisson.rotation.y=etape==='terrasses'?Math.PI/2:0;
    lampWanted=fixed==='ponton';lamp.group.visible=lampWanted&&!!attached;if(lamp.group.visible)lamp.useBlender(lantern,optic);
    const drained=fixed==='terrasses';if(garden)garden.visible=drained;
    for(const [i,roof] of roofMeshes.entries())roof.visible=!drained&&!(!!attached&&!etape&&roofOverlap[i]);
    return fixed??(etape?'essai-'+etape:'flottant');
  }
  return {root,sync,useBlender,detachBlender,useHalle,detachHalle,halleModele:()=>halleAttached?'blender':'attente',toitsVisibles:()=>roofMeshes.map(o=>o.visible?1:0).join(''),modele:()=>attached?'blender':'attente'};
}
