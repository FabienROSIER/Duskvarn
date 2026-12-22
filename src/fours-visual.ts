import * as T from 'three';
import {releaseStaticModel} from './detruire-maillage.ts';
import type {FoursPart} from './fours-modele.ts';
type Point={x:number;z:number};
type Sites=Readonly<Record<'latte'|'tas'|'four'|'enclume'|'abri',Readonly<Point>>>;
export type FoursView=Readonly<{latteTaken:boolean;rawLeft:number;work:'cold'|'prepared'|null;shelterInstalled:boolean;hearthLit:boolean}>;
type LocalPart=Exclude<FoursPart,'Pair'|'FootStem'|'FootPlate'>;
const initial:FoursView={latteTaken:false,rawLeft:3,work:null,shelterInstalled:false,hearthLit:false};
const visibleNames:readonly LocalPart[]=['Furnace','Anvil','Iron1','Iron2','Iron3','Slat','WorkCold','WorkHot','ShelterBroken','ShelterFixed','HearthOld'];
type LocalModel=Record<LocalPart,T.Object3D>;
/** Minimal silhouettes used only on a failed or pending Blender load. The real art is the
 * supplied atlas GLB; no collider, state change, resource or permanent direction marker here. */
function fallback(){
  const root=new T.Group(),parts={} as LocalModel;
  const colors={
    stone:new T.MeshStandardMaterial({color:0x5d5547,flatShading:true,roughness:.96}),
    soot:new T.MeshStandardMaterial({color:0x322c25,flatShading:true,roughness:1}),
    wood:new T.MeshStandardMaterial({color:0x9b6940,flatShading:true,roughness:.96}),
    iron:new T.MeshStandardMaterial({color:0x7d8171,flatShading:true,roughness:.9}),
    rust:new T.MeshStandardMaterial({color:0x925432,flatShading:true,roughness:.9}),
    hot:new T.MeshStandardMaterial({color:0xe37832,flatShading:true,roughness:.9}),
    roof:new T.MeshStandardMaterial({color:0xb9955c,flatShading:true,roughness:.96})
  };
  function group(name:LocalPart){const g=new T.Group();g.name=name;root.add(g);parts[name]=g;return g;}
  function block(g:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,mat:keyof typeof colors,rz=0){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),colors[mat]);mesh.position.set(x,y,z);mesh.rotation.z=rz;g.add(mesh);return mesh;
  }
  const f=group('Furnace');block(f,0,.09,0,1.54,.18,1.2,'stone');
  for(const x of [-.54,.54])block(f,x,.55,0,.38,.84,1.10,'stone');
  block(f,0,.6,-.46,.90,.86,.24,'soot');block(f,0,1.10,-.04,1.4,.28,1.05,'stone');block(f,0,1.32,-.24,.45,.18,.45,'soot');
  const a=group('Anvil');block(a,0,.21,0,.64,.42,.64,'wood');block(a,0,.53,0,.42,.22,.35,'iron');block(a,.13,.74,0,1.0,.13,.37,'iron');block(a,-.52,.72,0,.24,.1,.18,'iron');
  for(const [i,x,z] of [[1,-.335,-.13],[2,0,.105],[3,.34,-.1]] as const){
    const g=group(('Iron'+i) as LocalPart);for(const dx of [-.12,.12]){const m=block(g,x+dx,.06,z,.26,.09,.09,'rust');m.rotation.y=dx<0?.65:-.65;}
  }
  const slat=group('Slat');block(slat,0,.055,0,.76,.11,.25,'wood').rotation.y=.11;
  for(const name of ['WorkCold','WorkHot'] as const){const g=group(name);block(g,0,.06,0,.45,.09,.14,name==='WorkCold'?'rust':'hot');}
  const ruined=group('ShelterBroken'),fixed=group('ShelterFixed');
  for(const g of [ruined,fixed]){
    block(g,0,1.02,-1.25,.18,1.94,.18,'wood');
    if(g===fixed)block(g,0,.73,1.25,.18,2.48,.18,'wood');
    else block(g,-.14,.20,1.25,.18,1.43,.18,'wood',.2);
  }
  block(ruined,-.22,1.47,-.03,.15,.15,2.50,'wood').rotation.x=-.40;
  for(const sign of [-1,1])block(ruined,sign*.40,1.55,-.9,.9,.13,.12,'wood',-sign*.60);
  for(const sign of [-1,1])block(fixed,sign*.5,1.95,0,1.06,.08,2.5,'roof',-sign*.29);
  block(fixed,0,-.45,1.25,.31,.12,.30,'iron');block(fixed,0,-.19,1.25,.23,.46,.24,'iron');
  const h=group('HearthOld');
  const ring=new T.Mesh(new T.TorusGeometry(.30,.085,5,12),colors.stone);ring.rotation.x=Math.PI/2;ring.position.y=.07;h.add(ring);
  const cinders=new T.Mesh(new T.CylinderGeometry(.24,.24,.04,8),colors.soot);cinders.position.y=.025;h.add(cinders);
  return {root,parts,dispose:()=>releaseStaticModel(root)};
}

export function makeFoursScene(ground:(x:number,z:number)=>number,sites:Sites,assetUrl=new URL('./assets/fours-cloches.glb',import.meta.url).href){
  const group=new T.Group();group.name='Fours des Cloches';
  const base=fallback();let parts=base.parts,dead=false,modelStatus:'secours'|'blender'='secours';
  let loaded:Awaited<ReturnType<typeof import('./fours-blender.ts')['makeFoursBlender']>>|undefined;
  let actual:T.Group|undefined,last:FoursView=initial;
  group.add(base.root);
  const fireMaterial=new T.MeshBasicMaterial({color:0xf0a046});
  const fire=new T.Mesh(new T.ConeGeometry(.12,.29,5),fireMaterial);fire.name='ForgeFlame';
  const light=new T.PointLight(0xff9d49,.65,2.7,2);light.name='ForgeLight';light.castShadow=false;group.add(fire,light);
  function put(n:LocalPart,p:Point,lift=0,offsetZ=0){
    parts[n].position.set(p.x,ground(p.x,p.z)+lift,p.z+offsetZ);
  }
  function position(){
    put('Furnace',sites.four);put('Anvil',sites.enclume);
    put('Iron1',sites.tas);put('Iron2',sites.tas);put('Iron3',sites.tas);put('Slat',sites.latte);
    put('WorkCold',sites.four,1.23,.38);put('WorkHot',sites.enclume,.82);
    put('ShelterBroken',sites.abri);put('ShelterFixed',sites.abri);put('HearthOld',sites.abri);
    const y=ground(sites.abri.x,sites.abri.z);
    fire.position.set(sites.abri.x,y+.18,sites.abri.z);light.position.set(sites.abri.x,y+.32,sites.abri.z);
  }
  function sync(view:FoursView=initial){
    if(dead)return;last={latteTaken:view.latteTaken,rawLeft:view.rawLeft,work:view.work,shelterInstalled:view.shelterInstalled,hearthLit:view.hearthLit};
    const ore=Math.max(0,Math.min(3,Number.isInteger(last.rawLeft)?last.rawLeft:0));
    parts.Iron1.visible=ore>=1;parts.Iron2.visible=ore>=2;parts.Iron3.visible=ore>=3;
    parts.Slat.visible=!last.latteTaken;
    parts.WorkCold.visible=last.work==='cold';parts.WorkHot.visible=last.work==='prepared';
    parts.ShelterBroken.visible=!last.shelterInstalled;parts.ShelterFixed.visible=last.shelterInstalled;
    fire.visible=light.visible=last.shelterInstalled&&last.hearthLit;
  }
  position();sync();
  const ready=assetUrl?import('./fours-blender.ts').then(async({makeFoursBlender})=>{
    const mesh=await makeFoursBlender(assetUrl);
    if(dead){mesh.dispose();return false;}
    loaded=mesh;actual=new T.Group();
    // Clone display nodes only; the validated source retains ownership of its one atlas and geometry.
    const next={} as LocalModel;
    for(const k of visibleNames){const clone=mesh.model[k].clone();actual.add(clone);next[k]=clone;}
    parts=next;
    base.root.removeFromParent();base.dispose();
    group.add(actual);position();sync(last);modelStatus='blender';return true;
  }).catch(()=>false):Promise.resolve(false);
  function dispose(){
    if(dead)return;dead=true;
    if(actual){actual.removeFromParent();actual.clear();loaded?.dispose();}
    else{base.root.removeFromParent();base.dispose();}
    fire.geometry.dispose();fireMaterial.dispose();light.dispose();group.clear();group.removeFromParent();
  }
  return {group,sync,dispose,ready,status:()=>modelStatus};
}
