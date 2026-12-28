import {MATERIAL_LIMIT} from './resource-gather.ts';
import {clochesIsland} from './cloches-island-trial.ts';
import {atSea,canPlace,coveredSawing,dist,ferrureSupports,inspectConstruction,manage,place,type ConstructionInspection,type P,type State} from './world.ts';
import type {ClochesSession} from './cloches-session.ts';
import {frame,rectangle,sweep,PLAYER_CLEARANCE} from './solides.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
export {ferrureSupports};
export const METAL_CAPABILITY='metal-feet.v1';
export const FOURS_RAW_COUNT=3;
export const FORGE_LOCAL={latte:{x:-9,z:-1.2},tas:{x:-8.5,z:1.3},four:{x:-6.8,z:3.8},enclume:{x:-9.5,z:4.5},abri:{x:-8,z:7.5}} as const;
export const FOURS_SHELTER={halfX:1,halfZ:1.25,fireReach:1.3};
// The two authored solid bodies only; do not make the entire shelter or decorative rubble solid.
export const FOURS_BODIES={four:{halfX:.8,halfZ:.65},enclume:{halfX:.7,halfZ:.4}} as const;
const forgeBodies=(Object.entries(FOURS_BODIES) as [keyof typeof FOURS_BODIES,{halfX:number;halfZ:number}][]).map(([id,e])=>({id,shape:rectangle(-e.halfX,e.halfX,-e.halfZ,e.halfZ)}));
function makeSites(seed:number){const c=clochesIsland(seed).center,at=(p:P)=>Object.freeze({x:c.x+p.x,z:c.z+p.z});return Object.freeze({latte:at(FORGE_LOCAL.latte),tas:at(FORGE_LOCAL.tas),four:at(FORGE_LOCAL.four),enclume:at(FORGE_LOCAL.enclume),abri:at(FORGE_LOCAL.abri)});}
// Cloches centre depends on parity, not the full seed; no 72-point island outline construction per walking sub-step.
const sitesByParity=[makeSites(0),makeSites(1)] as const;
export const forgeSites=(seed:number)=>sitesByParity[(seed>>>0)&1];
export type Ferrage={latteTaken:boolean;rawLeft:number;work:'cold'|'prepared'|null;kits:number;shelterInstalled:boolean;hearthLit:boolean;walls:string[]};
export type ForgeAction={kind:'latte'|'prepare'|'heat'|'form'|'shelter'|'light';label:string;hint:string;ready:boolean};
type Result={ok:boolean;why:string};
const refuse=(why:string):Result=>({ok:false,why}),ok=(why:string):Result=>({ok:true,why});
const initial=():Ferrage=>({latteTaken:false,rawLeft:FOURS_RAW_COUNT,work:null,kits:0,shelterInstalled:false,hearthLit:false,walls:[]});
const untouchedVisuals=Object.freeze(initial());Object.freeze(untouchedVisuals.walls);
/** The initial visual inventory is a read-only value; merely rendering/discovering the forge does not advance a save. */
export function forgeView(s:ClochesSession):Readonly<Ferrage>{return s.ferrage??untouchedVisuals;}
export const ferrureStock=(s:ClochesSession)=>s.ferrage?.kits??0;
export const ferrureWallIds=(s:ClochesSession):readonly string[]=>s.ferrage?.walls??[];
export const forgeLearned=(s:ClochesSession)=>!!s.ferrage&&(s.ferrage.kits+s.ferrage.walls.length+Number(s.ferrage.shelterInstalled)>0);
const foot=(s:ClochesSession)=>s.seen&&s.excursion?.nav.mode==='moored'?s.excursion.foot??null:null;
const REACH=1.4;
/** Before any invisible collision, work or thermal benefit; distant and sea play remain free. */
export function foursAssetBarrier(s:ClochesSession,ready:boolean){
  const p=foot(s);return !ready&&!!p&&Object.values(forgeSites(s.world.seed)).some(site=>dist(p,site)<=3.5);
}
/** Only the furnace/anvil base blocks walking. Native sweep allows a historic pose inside a new
 * solid to leave rather than trapping or relocating the player when an old carnet is resumed. */
export function foursBlocked(seed:number,from:P,to:P):boolean{
  const sites=forgeSites(seed);for(const {id,shape} of forgeBodies){
    const p=sites[id],r=PLAYER_CLEARANCE;
    if(Math.max(from.x,to.x)<p.x+shape.minX-r||Math.min(from.x,to.x)>p.x+shape.maxX+r||
      Math.max(from.z,to.z)<p.z+shape.minZ-r||Math.min(from.z,to.z)>p.z+shape.maxZ+r)continue;
    const f=frame(p);if(sweep(shape,f.local(from),f.local(to),r))return true;
  }return false;
}
export function forgeAction(s:ClochesSession):ForgeAction|null{
  const p=foot(s);if(!p)return null;
  const sites=forgeSites(s.world.seed),f=forgeView(s),keys=Object.keys(sites) as (keyof typeof sites)[];
  const near=keys.filter(k=>dist(p,sites[k])<=REACH).sort((a,b)=>dist(p,sites[a])-dist(p,sites[b]))[0];
  const action=(kind:ForgeAction['kind'],label:string,ready:boolean,hint:string,why:string):ForgeAction=>({kind,label,ready,hint:ready?hint:why});
  switch(near){
    case 'latte':return f.latteTaken?null:action('latte','Ramasser',s.world.bag.bois<=MATERIAL_LIMIT-2,'Ramasser les deux dernières chutes de bois.','Le sac ne peut pas recevoir de bois.');
    case 'tas':return action('prepare','Préparer',f.rawLeft>0&&f.work===null,'Préparer un fer tordu.',f.work?'Une pièce est déjà en travail.':'Plus de fer tordu aux Fours.');
    case 'four':return action('heat','Chauffer',f.work==='cold'&&s.world.bag.bois>=1,'Chauffer le fer · 1 bois.',f.work==='prepared'?'La pièce est prête pour l’enclume.':f.work==='cold'?'Il faut 1 bois pour chauffer.':'Four · prépare le fer tordu au sol.');
    case 'enclume':return action('form','Former',f.work==='prepared','Former une paire de sabots.',f.work==='cold'?'Chauffe d’abord le fer.':'Aucune pièce préparée à façonner.');
    case 'abri':return f.shelterInstalled?f.hearthLit?null:action('light','Allumer',s.world.bag.bois>=1,'Allumer l’ancien foyer · 1 bois.','Il faut 1 bois pour allumer le foyer.'):
      action('shelter','Restaurer',f.kits>0,'Restaurer les appuis de l’abri · 1 paire de sabots.','Il faut une paire de sabots pour redresser l’abri.');
    default:return null;
  }
}
/** Caller confirms any allocation of the portable pair in the UI; backend rechecks the exact actual action. */
export function useForge(s:ClochesSession,expected?:ForgeAction['kind']):Result{
  const a=forgeAction(s);if(!a)return refuse('Approche un poste des Fours.');
  if(expected!==undefined&&a.kind!==expected)return refuse('Le poste actif a changé.');
  if(!a.ready)return refuse(a.hint);
  const f=s.ferrage??initial();
  switch(a.kind){
    case 'latte':f.latteTaken=true;s.world.bag.bois+=2;break;
    case 'prepare':f.rawLeft--;f.work='cold';break;
    case 'heat':s.world.bag.bois--;f.work='prepared';break;
    case 'form':f.work=null;f.kits++;break;
    case 'shelter':f.kits--;f.shelterInstalled=true;break;
    case 'light':s.world.bag.bois--;f.hearthLit=true;break;
  }
  s.ferrage=f;
  const messages:Record<ForgeAction['kind'],string>={latte:'Deux chutes récupérées · +2 bois.',prepare:'Fer tordu préparé.',heat:'Fer chauffé · façonne-le à l’enclume.',form:'Une paire de sabots formée. Tu sais ferrer les assises.',shelter:'Appuis restaurés · halte couverte, sans foyer allumé.',light:'L’ancien foyer des Fours est allumé.'};
  return ok(messages[a.kind]);
}
export function forgeWarmth(s:ClochesSession):{covered:boolean;fire:boolean}{
  const p=foot(s);if(!p||!s.ferrage?.shelterInstalled)return {covered:false,fire:false};
  const c=forgeSites(s.world.seed).abri,covered=Math.abs(p.x-c.x)<=FOURS_SHELTER.halfX&&Math.abs(p.z-c.z)<=FOURS_SHELTER.halfZ;
  return {covered,fire:covered&&s.ferrage.hearthLit&&dist(p,c)<=FOURS_SHELTER.fireReach};
}
/** Le mur natif reste solide : protéger les assises invisibles seulement à proximité. */
export function ferrureAssetBarrier(s:ClochesSession,ready:boolean){
  if(ready||s.excursion||atSea(s.world))return false;
  const w=s.world;return w.buildings.some(b=>b.kind==='mur'&&ferrureWallIds(s).includes(b.id)&&legacyBuildingShore(b)===w.region&&dist(w.player,b)<=6);
}
function ferrureCapability(s:ClochesSession):Result|undefined{
  if(s.excursion||atSea(s.world))return refuse('Les sabots servent aux murs des autres rives constructibles.');
  if(!ferrureStock(s))return refuse('Il faut une paire de sabots des Fours.');
}
export function canPlaceFerrure(s:ClochesSession,p:P,a=0,allowCrate=false):Result{
  return ferrureCapability(s)??canPlace(s.world,'mur',p,a,allowCrate,true);
}
/** Session capability first, then the same native metal footprint/payment observation. */
export function inspectFerrureConstruction(s:ClochesSession,p:P,a=0,allowCrate=false):ConstructionInspection&{kits:number}{
  const kits=ferrureStock(s),denied=ferrureCapability(s);
  if(denied)return {result:denied,failure:{cause:'capability',why:denied.why},kits,regrowth:[]};
  return {...inspectConstruction(s.world,'mur',p,a,allowCrate,true),kits};
}
export function placeFerrure(s:ClochesSession,p:P,a=0,allowCrate=false):Result{
  const r=canPlaceFerrure(s,p,a,allowCrate);if(!r.ok||!s.ferrage)return r;
  const placed=place(s.world,'mur',p,a,allowCrate,true);if(!placed.ok)return placed;
  s.ferrage.kits--;s.ferrage.walls.push(s.world.buildings.at(-1)!.id);
  return ok(placed.why+' Paire de sabots fixée aux assises.');
}
export function manageClochesSession(s:ClochesSession,id:string,action:Parameters<typeof manage>[2],canopyReady=true,expectedBatch?:Parameters<typeof manage>[3]):Result{
  if(s.excursion)return refuse('Aucun ouvrage de ce camp ici.');
  if(!canopyReady&&(action==='sciage'||action==='sciage-casier'||action==='collect-restart')){
    const b=s.world.buildings.find(o=>o.id===id);
    if(b&&(!b.batch||action==='collect-restart')&&!atSea(s.world)&&legacyBuildingShore(b)===s.world.region&&dist(s.world.player,b)<=3.5&&coveredSawing(s.world,b))return refuse('Auvent de travail : attends le vrai modèle avant de débiter sous l’auvent.');
  }
  const attached=action==='remove'&&s.ferrage?.walls.includes(id);
  const r=manage(s.world,id,action,expectedBatch);if(!r.ok||!attached||!s.ferrage)return r;
  s.ferrage.walls.splice(s.ferrage.walls.indexOf(id),1);s.ferrage.kits++;
  return ok(r.why+' Paire de sabots récupérée.');
}
/** The v9 capability is the only persistence authority for the metal feet. No extra field in the historical world Building. */
export function readFerrage(raw:unknown,s:State):Ferrage|null{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const f=raw as Ferrage,keys=['latteTaken','rawLeft','work','kits','shelterInstalled','hearthLit','walls'];
  if(Object.keys(f).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(f,k))||
    typeof f.latteTaken!=='boolean'||typeof f.shelterInstalled!=='boolean'||typeof f.hearthLit!=='boolean'||f.hearthLit&&!f.shelterInstalled||
    !Number.isInteger(f.rawLeft)||f.rawLeft<0||f.rawLeft>FOURS_RAW_COUNT||!Number.isInteger(f.kits)||f.kits<0||f.kits>FOURS_RAW_COUNT||
    ![null,'cold','prepared'].includes(f.work)||!Array.isArray(f.walls)||f.walls.length>FOURS_RAW_COUNT||new Set(f.walls).size!==f.walls.length||
    f.rawLeft+Number(f.work!==null)+f.kits+Number(f.shelterInstalled)+f.walls.length!==FOURS_RAW_COUNT||(!f.latteTaken&&f.rawLeft===FOURS_RAW_COUNT))return null;
  for(const id of f.walls){if(typeof id!=='string')return null;const wall=s.buildings.find(b=>b.id===id);if(!wall||wall.kind!=='mur'||!ferrureSupports(s,wall,wall.a).ok)return null;}
  // Reconstruct in canonical insertion order for byte-stable round trips generated by saveClochesSession.
  return {latteTaken:f.latteTaken,rawLeft:f.rawLeft,work:f.work,kits:f.kits,shelterInstalled:f.shelterInstalled,hearthLit:f.hearthLit,walls:[...f.walls]};
}
