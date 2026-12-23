import * as T from 'three';
import {siteCite} from './cite.ts';
import type {State} from './world.ts';
import {makeDockLantern} from './goulet-ouvrages-visual.ts';
import type {CiteModel} from './cite-blender.ts';

type Bloc=readonly [x:number,y:number,z:number,largeur:number,hauteur:number,longueur:number,teinte:number];

/** Le même caisson change d’orientation et devient réellement l’ouvrage choisi. */
export function makeCiteScene(seed:number){
  const site=siteCite(seed),root=new T.Group();root.name='Halle et caisson de Duskvarn';
  const box=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial({roughness:.88});
  const color=new T.Color(),local=new T.Object3D();
  function lots(blocs:readonly Bloc[],symetrie=site.sign){
    const batch=new T.InstancedMesh(box,mat,blocs.length);
    for(const [i,[x,y,z,sx,sy,sz,tint]] of blocs.entries()){
      local.position.set(x,y,z*symetrie);local.scale.set(sx,sy,sz);local.updateMatrix();
      batch.setMatrixAt(i,local.matrix);batch.setColorAt(i,color.setHex(tint));
    }
    batch.computeBoundingSphere();batch.raycast=()=>{};return batch;
  }
  const pierre=0x9b8e73,socle=0x666253;
  const hall=lots([
    [32.15,2.1,7.15,.62,1.8,.61,pierre],[32.15,2.1,9.42,.62,1.8,.61,pierre],
    [32.15,3.04,8.28,.72,.44,2.8,socle],[32.15,3.28,8.28,.85,.08,2.82,pierre],
    [38.95,1.40,6.2,.19,.3,2.13,pierre],[33.5,1.31,7.0,2.55,.18,.24,socle],
    [41.6,1.36,17.4,2.4,.33,.41,socle],[43.0,1.6,17.45,.36,.83,.36,pierre],
  ]);
  const eaves=[[-.90,-.55,-.67],[.90,-.55,-.67],[-.90,-.55,.67],[.90,-.55,.67]];
  const ridgeEnds=[[-.90,.57,0],[.90,.57,0]];
  const vertices=[...eaves,...ridgeEnds];
  const tiles=[0,4,5,0,5,1,2,3,5,2,5,4,0,2,4,1,5,3];
  const chimneySource=new T.BoxGeometry(.28,.65,.3);
  const chimney=chimneySource.toNonIndexed().translate(.54,.65,0);
  const roofPositions=tiles.flatMap(i=>vertices[i]), chimneyPositions=[...chimney.getAttribute('position').array];
  const roofs=new T.BufferGeometry();
  roofs.setAttribute('position',new T.Float32BufferAttribute([...roofPositions,...chimneyPositions],3));
  const slate=new T.Color(0x668483),stone=new T.Color(0xa58f72);
  roofs.setAttribute('color',new T.Float32BufferAttribute([
    ...tiles.flatMap(()=>slate.toArray()),
    ...Array.from({length:chimneyPositions.length/3},()=>stone.toArray()).flat(),
  ],3));
  roofs.computeVertexNormals();chimney.dispose();chimneySource.dispose();
  const roof=new T.InstancedMesh(roofs,new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),4);
  for(const [i,[x,z]] of [[34.8,14.2],[36.3,15.77],[38.8,15.66]].entries()){
    const o=new T.Object3D();o.position.set(x,-.25,z*site.sign);o.rotation.y=Math.PI/4;o.updateMatrix();roof.setMatrixAt(i,o.matrix);
  }
  // A submerged roof ridge near the belvedere, beyond the walkable ledge.
  // Same instancing batch; an environmental glimpse, not a waypoint.
  const ridge=new T.Object3D();
  ridge.position.set(45.45,.25,-6.4);ridge.rotation.y=.53;
  ridge.scale.set(1.46,.63,1.17);ridge.updateMatrix();roof.setMatrixAt(3,ridge.matrix);
  roof.computeBoundingSphere();root.add(hall,roof);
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
  // Coïncide avec la partie plane du sol moteur, pas avec les pans noyés autour.
  const gardens=lots([
    [36.62,.64,13.43,8.65,1.25,7.2,0x716b4c],
    [36.72,1.249,13.93,6.65,.045,2.34,0x6a7950],
    [36.72,1.268,12.79,6.62,.035,.062,0xa39a5d],
    [36.72,1.268,15.07,6.62,.035,.062,0xa39a5d],
  ]);
  root.add(gardens);
  function sync(s:State,lantern?:T.BufferGeometry,optic?:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>){
    root.visible=s.player.x>s.chart.centers.shoal.x+7;
    const fixed=s.cite?.ouvrage, etape=fixed??s.chantierCite?.appui;
    const where=etape?site.caisson[etape]:site.flotte;
    caisson.position.set(where.x,fixed?(fixed==='ponton'?.925:1.55):.05,where.z);
    caisson.rotation.y=etape==='terrasses'?Math.PI/2:0;
    lampWanted=fixed==='ponton';lamp.group.visible=lampWanted&&!!attached;if(lamp.group.visible)lamp.useBlender(lantern,optic);
    const drained=fixed==='terrasses';gardens.visible=drained;roof.visible=!drained;
    return fixed??(etape?'essai-'+etape:'flottant');
  }
  return {root,sync,useBlender,detachBlender,modele:()=>attached?'blender':'attente'};
}
