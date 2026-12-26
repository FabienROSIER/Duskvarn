import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,Object3D,SkinnedMesh} from 'three';
import {createStrictHeroSlot,type HeroStatus} from './hero-strict-slot.ts';
const authored={Hache1:{tri:278,vertices:598,bounds:[-.086,-.439,-.0896,.22508,.468,.2872]},Hache2:{tri:324,vertices:700,bounds:[-.19736,-.439,-.2504,.22244,.486,.292]},Pic:{tri:232,vertices:472,bounds:[-.3255,-.180,-.154908,.4185,.605,.188724]},Veste:{tri:1008,vertices:1252,bounds:[-.519,1.336067,-.24435,.519,1.885039,.361789]}} as const;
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
  const image=m instanceof MeshStandardMaterial?m.map?.image:undefined;
  const atlas=typeof image==='object'&&image!==null&&'width' in image&&'height' in image&&image.width===512&&image.height===256;
  if(!(m instanceof MeshStandardMaterial)||!m.map||!atlas||m.transparent||m.opacity!==1||m.emissiveMap||m.emissive.r||m.emissive.g||m.emissive.b||
    g.index?.count!==authored[name].tri*3||!p||!n||!u||p.count!==authored[name].vertices||p.itemSize!==3||n.itemSize!==3||u.itemSize!==2||n.count!==p.count||u.count!==p.count||
    ![p,n,u].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(g.index.array as ArrayLike<number>).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||
    Array.from(u.array as ArrayLike<number>).some(v=>v<-.00001||v>1.00001))return false;
  if([root,mesh].some(o=>o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)))return false;
  const box=new Box3().setFromObject(mesh);if([...box.min.toArray(),...box.max.toArray()].some((v,i)=>Math.abs(v-authored[name].bounds[i])>.0001))return false;
  materials.add(m);
 }
 return materials.size===1;
}
/** Art B10: open the native upper-arm roll only for a mounted, visible I/II.
 * Walking speed is already continuously filtered by the renderer. The action
 * lead-in/recovery blend is independent of reduced animation strength and is
 * exactly zero throughout the existing strike/contact phase. No tool offset. */
export function heroAxeCarryOpening(mounted:string,visible:boolean,speed:number,ready:number,action?:{kind:string;t:number}){
 if((mounted!=='Hache1'&&mounted!=='Hache2')||!visible||!Number.isFinite(speed)||speed<0||!Number.isFinite(ready))return 0;
 const clamp=(n:number)=>Math.max(0,Math.min(1,n)),smooth=(n:number)=>{const u=clamp(n);return u*u*(3-2*u);};
 let gesture=1;
 if(action){
  if(!['chop','slash'].includes(action.kind)||!Number.isFinite(action.t)||action.t<0||action.t>1)return 0;
  const t=action.t;gesture=t<1/12?1-smooth(t*12):t>11/12?smooth((t-11/12)*12):0;
 }
 return Math.PI/18*clamp(1-speed/2)*smooth(ready)*gesture;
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
