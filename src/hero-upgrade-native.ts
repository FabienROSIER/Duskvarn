import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,Object3D,SkinnedMesh} from 'three';
import {createStrictHeroSlot,type HeroStatus} from './hero-strict-slot.ts';
const authored={Hache1:{tri:268,bounds:[-.0836,-.439,-.0896,.206,.456,.2544]},Hache2:{tri:320,bounds:[-.2036,-.439,-.2504,.2144,.486,.268]},Pic:{tri:232,bounds:[-.3255,-.180,-.154908,.4185,.605,.188724]},Veste:{tri:1008,bounds:[-.519,1.336067,-.24435,.519,1.885039,.361789]}} as const;
type Name=keyof typeof authored;
type Gear='axe'|'pic'|'cape';
const gears=['axe','pic','cape'] as const;
type GearMap<T>=Record<Gear,T>;
export type HeroGearFrame={armed:boolean;lame?:boolean;axe2?:boolean;pick2?:boolean;jacket2?:boolean;equippedPic?:boolean;equippedCape?:boolean;seated?:boolean;carryWeight?:boolean;action?:{kind:string;showAxe:boolean}};
/** La propriété, pas une ressource chargée seule, autorise la variante. */
export function desiredAxeUpgrade(armed:boolean,lame?:boolean,axe2?:boolean):'Hache1'|'Hache2'|null{
 return armed?(axe2?'Hache2':lame?'Hache1':null):null;
}
function asHeroStatus(value:string|undefined):HeroStatus{return value==='blender'||value==='indisponible'||value==='chargement'?value:'attente';}
/** Une hache complète possédée et validée remplit exactement le contrat de présence.
 * Le téléchargement du pack ne fabrique jamais une hache de base pour un nouveau joueur. */
export function effectiveAxeStatus(baseValue:string|undefined,packValue:string|undefined,desired:ReturnType<typeof desiredAxeUpgrade>):HeroStatus{
 const base=asHeroStatus(baseValue),pack=asHeroStatus(packValue);
 if(!desired||base==='blender')return base;
 if(pack==='blender')return pack;
 if(base==='chargement'||pack==='chargement')return 'chargement';
 if(base==='attente'||pack==='attente')return 'attente';
 return 'indisponible';
}
export function heroGearSelection(f:HeroGearFrame){
 const handsFree=!f.seated&&!f.carryWeight;
 return {axe:desiredAxeUpgrade(f.armed,f.lame,f.axe2),
 pic:(f.equippedPic&&f.pick2?'Pic':null) as 'Pic'|null,cape:(f.equippedCape&&f.jacket2?'Veste':null) as 'Veste'|null,
 showAxe:!!(f.armed&&handsFree&&(!f.action||f.action.showAxe)&&f.action?.kind!=='mine'),showPic:!!(f.equippedPic&&handsFree&&f.action?.kind==='mine'),showCape:!!f.equippedCape};
}
/** Export art validé : exactement quatre modèles complets, un seul atlas, ancrages neutres. */
export function inspectHeroUpgradePack(root:Object3D){
 if(root.children.length!==4)return false;
 root.updateMatrixWorld(true);const identity=new Matrix4().elements;
 const materials=new Set<MeshStandardMaterial>();
 for(const name of Object.keys(authored) as Name[]){
  const matches=root.children.filter(n=>n.name===name);if(matches.length!==1)return false;
  const mesh=matches[0];if(!(mesh instanceof Mesh)||mesh instanceof SkinnedMesh||mesh instanceof InstancedMesh||mesh.children.length||mesh.morphTargetInfluences?.length)return false;
  const {geometry:g,material:m}=mesh,p=g.getAttribute('position'),n=g.getAttribute('normal'),u=g.getAttribute('uv');
  if(!(m instanceof MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||m.emissiveMap||m.emissive.r||m.emissive.g||m.emissive.b||
    g.index?.count!==authored[name].tri*3||!p||!n||!u||p.itemSize!==3||n.itemSize!==3||u.itemSize!==2||n.count!==p.count||u.count!==p.count||
    ![p,n,u].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(g.index.array as ArrayLike<number>).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||
    Array.from(u.array as ArrayLike<number>).some(v=>v<-.00001||v>1.00001))return false;
  if([root,mesh].some(o=>o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)))return false;
  const box=new Box3().setFromObject(mesh);if([...box.min.toArray(),...box.max.toArray()].some((v,i)=>Math.abs(v-authored[name].bounds[i])>.0001))return false;
  materials.add(m);
 }
 return materials.size===1;
}
export function isHeroUpgradeRecipe(id:string){return ['lame','axe2','pick2','jacket2'].includes(id);}
/** Le pack reste hors scène. Les clones partagent son atlas; un seul modèle par ancrage. */
export function createHeroUpgradePack(carriers:GearMap<Object3D>,load:(attempt:number)=>Promise<Object3D>,release:(model:Object3D)=>void,timeout=12000,onStatus:(status:HeroStatus)=>void=()=>{}){
 const owner=new Object3D(),slot=createStrictHeroSlot(owner,load,release,timeout,onStatus);
 const clones:Partial<GearMap<Object3D>>={};let dead=false;
 function clear(gear:Gear){const old=clones[gear];if(old){carriers[gear].remove(old);delete clones[gear];}}
 function apply(selection:ReturnType<typeof heroGearSelection>,base:GearMap<Object3D|undefined>){
  const actual={} as GearMap<Name|'base'|'none'>;
  const show={axe:selection.showAxe,pic:selection.showPic,cape:selection.showCape};
  for(const gear of gears){
   const desired=selection[gear];const authoredModel=!dead&&desired?slot.model()?.getObjectByName(desired):undefined;
   if(clones[gear]?.name!==authoredModel?.name){clear(gear);if(authoredModel){const copy=authoredModel.clone();copy.castShadow=copy.receiveShadow=true;carriers[gear].add(copy);clones[gear]=copy;}}
   const clone=clones[gear];const original=base[gear];if(original)original.visible=!clone;if(clone)clone.visible=true;
   carriers[gear].visible=!dead&&show[gear]&&!!(clone||original);actual[gear]=clone?clone.name as Name:original?'base':'none';
  }
  return actual;
 }
 return {request:slot.request,status:slot.status,source:slot.model,mounted:(gear:Gear)=>clones[gear],apply,dispose(){if(dead)return;dead=true;for(const gear of gears)clear(gear);slot.dispose();}};
}
