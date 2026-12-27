import * as T from 'three';
import {constructionDeadline,constructionRetryUrl} from './construction-blender.ts';
import type {FoursPart} from './fours-modele.ts';
type Point={x:number;z:number};
type Sites=Readonly<Record<'latte'|'tas'|'four'|'enclume'|'abri',Readonly<Point>>>;
export type FoursView=Readonly<{latteTaken:boolean;rawLeft:number;work:'cold'|'prepared'|null;shelterInstalled:boolean;hearthLit:boolean}>;
type LocalPart=Exclude<FoursPart,'Pair'|'FootStem'|'FootPlate'>;
const initial:FoursView={latteTaken:false,rawLeft:3,work:null,shelterInstalled:false,hearthLit:false};
const visibleNames:readonly LocalPart[]=['Furnace','Anvil','Iron1','Iron2','Iron3','Slat','WorkCold','WorkHot','ShelterBroken','ShelterFixed','HearthOld'];
type LocalModel=Record<LocalPart,T.Object3D>;
export function makeFoursScene(ground:(x:number,z:number)=>number,sites:Sites,assetUrl=new URL('./assets/fours-cloches.glb',import.meta.url).href){
  const group=new T.Group();group.name='Fours des Cloches';
  let parts:LocalModel|undefined,dead=false,modelStatus:'chargement'|'indisponible'|'blender'='chargement';
  let pending:Promise<boolean>|undefined,attempt=0;
  let loaded:Awaited<ReturnType<typeof import('./fours-blender.ts')['makeFoursBlender']>>|undefined;
  let actual:T.Group|undefined,spareSlat:T.Object3D|undefined,last:FoursView=initial;
  const fireMaterial=new T.MeshBasicMaterial({color:0xf0a046});
  const fire=new T.Mesh(new T.ConeGeometry(.12,.29,5),fireMaterial);fire.name='ForgeFlame';
  const light=new T.PointLight(0xff9d49,.65,2.7,2);light.name='ForgeLight';light.castShadow=false;group.add(fire,light);
  function put(n:LocalPart,p:Point,lift=0,offsetZ=0){
    parts?.[n].position.set(p.x,ground(p.x,p.z)+lift,p.z+offsetZ);
  }
  function position(){
    put('Furnace',sites.four);put('Anvil',sites.enclume);
    put('Iron1',sites.tas);put('Iron2',sites.tas);put('Iron3',sites.tas);put('Slat',sites.latte);
    if(spareSlat)spareSlat.position.set(sites.latte.x,ground(sites.latte.x,sites.latte.z+.38),sites.latte.z+.38);
    put('WorkCold',sites.four,1.23,.38);put('WorkHot',sites.enclume,.82);
    put('ShelterBroken',sites.abri);put('ShelterFixed',sites.abri);put('HearthOld',sites.abri);
    const y=ground(sites.abri.x,sites.abri.z);
    fire.position.set(sites.abri.x,y+.18,sites.abri.z);light.position.set(sites.abri.x,y+.32,sites.abri.z);
  }
  function sync(view:FoursView=initial){
    if(dead)return;last={latteTaken:view.latteTaken,rawLeft:view.rawLeft,work:view.work,shelterInstalled:view.shelterInstalled,hearthLit:view.hearthLit};
    const ore=Math.max(0,Math.min(3,Number.isInteger(last.rawLeft)?last.rawLeft:0));
    if(!parts){fire.visible=light.visible=false;return;}
    parts.Iron1.visible=ore>=1;parts.Iron2.visible=ore>=2;parts.Iron3.visible=ore>=3;
    parts.Slat.visible=!last.latteTaken;if(spareSlat)spareSlat.visible=!last.latteTaken;
    parts.WorkCold.visible=last.work==='cold';parts.WorkHot.visible=last.work==='prepared';
    parts.ShelterBroken.visible=!last.shelterInstalled;parts.ShelterFixed.visible=last.shelterInstalled;
    fire.visible=light.visible=last.shelterInstalled&&last.hearthLit;
  }
  position();sync();
  function start(){if(dead||loaded||pending)return pending??Promise.resolve(!!loaded);
    if(!assetUrl){modelStatus='indisponible';return Promise.resolve(false);}
    modelStatus='chargement';const n=++attempt;
    pending=import('./fours-blender.ts').then(async({makeFoursBlender})=>{
    const mesh=await constructionDeadline(()=>makeFoursBlender(constructionRetryUrl(assetUrl,n)));
    if(dead){mesh.dispose();return false;}
    loaded=mesh;actual=new T.Group();
    // Clone display nodes only; the validated source retains ownership of its one atlas and geometry.
    const next={} as LocalModel;
    for(const k of visibleNames){const clone=mesh.model[k].clone();actual.add(clone);next[k]=clone;}
    spareSlat=mesh.model.Slat.clone();spareSlat.name='SlatSpare';actual.add(spareSlat);
    parts=next;
    group.add(actual);position();sync(last);modelStatus='blender';return true;
  }).catch(()=>{if(!dead)modelStatus='indisponible';return false;}).finally(()=>{pending=undefined;});return pending;
  }
  const ready=start();
  function dispose(){
    if(dead)return;dead=true;
    if(actual){actual.removeFromParent();actual.clear();loaded?.dispose();}
    fire.geometry.dispose();fireMaterial.dispose();light.dispose();group.clear();group.removeFromParent();
  }
  return {group,sync,dispose,ready,retry:start,status:()=>modelStatus};
}
