import {planBenchAssises} from './etabli-assises-v3.ts';
import {createAuthority,previewAuthority,commitAuthority,authorityGeometry,type AuthorityIntent,type AuthorityTicket,type AuthorityReceipt,type AuthorityReference,type AuthorityState,type AuthorityContext,type AuthorityGeometry,type AuthorityInit,type LegacySummary,type Funds,type Cost} from './construction-mezzanine-authority.ts';
import {checkJ6Route} from './construction-mezzanine-crate-route-lab.ts';
import {qualifyAssemblyTraversal,type AssemblyFailure,type AssemblyFailureSink} from './construction-mezzanine-assembly.ts';
import {J6,worldPoint as j6WorldPoint,localPoint as j6LocalPoint,sweepLevelVolumes as j6Sweep,sweepLevelVolumesForBody as j6SweepBody,type Pose as J6Pose,type Volume as J6Volume} from './construction-mezzanine.ts';
import type {FoundationMode as J6Mode} from './construction-mezzanine-terrain.ts';
import {J3,planExtension,advanceTerrace,terraceHeight,type ExtensionPlatform} from './construction-extension.ts';
import {CANOPY_COVER,CANOPY_POSTS,CANOPY_POST_RADIUS,CANOPY_POST_CENTRES,canopyPoint,canopyAreas,canopyConflict,canopyGroundValid,canopySocketFits,polygonsOverlap,rectWorld,constructionEnvelope} from './construction-auvent.ts';
import {J2,planPlatform,advancePlatform,footHeight,worldPoint,type Platform,type ElevationFailure,type ElevationFailureSink} from './construction-elevation.ts';
import {floorContains,floorSurface,supportFor,supportDependents,validateSupportGraph,SQUARE_WALK_SURFACE} from './construction-support.ts';
import {angleAigu,conflit,contour,resolveJoint,triangle,paroi,paroiFixe,type JointAnchor,type JointResolution} from './jonctions.ts';
import {aulnaieDeck,veillemerDeck,VEILLEMER_CLAIE,VEILLEMER_CORDAGE,PONTON_AULNAIE,DIGUE_MANIVELLE,type DiguePosition} from './aulnaie.ts';
import {aiguillesDeck,aiguillesService} from './aiguilles.ts';
import {CHANTIER,dansChantierCite,dansJardinsCite,heightOuvrageCite,siteCite,
  type ChantierCite,type CiteAchevee,type OuvrageCite} from './cite.ts';
import {lisiereSite,stepLisiere,type Lisiere} from './bete-lisiere.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import { generate,heightAt,radiusAt,WORLD_GENERATOR_VERSION } from './terrain.ts';
import { shoalWorldHeight,shoalLandmarks,shoalRadius,SHOAL_GENERATOR_VERSION,type ShoalLandmarks } from './shoal.ts';
import { decodeNavigation,initialNavigation,islandCenters,launch,makeNavigationMap,navigationPose,
  rivageGouletBuoys,rivageGouletLeg,rivageGouletLine,stepNavigation,tryDock,waterExposure,BERTH_RANGE,
  type Dock,type Helm,type IslandId,type NavigationMap,type NavigationPorts,type NavigationState,type Passage,type Weather } from './navigation.ts';
import { cablePose,cableStatus,cableStock,createCableRoute,initialCableState,operateCable,restoreCableLedger,stepCable,
  type CableAction,type CableLedger,type CableRoute,type CableState } from './cable.ts';
import {createCounterweightSite,initialCounterweight,operateCounterweight,stepCounterweight,readCounterweight,
  COUNTERWEIGHT_ROPE_COST,counterweightMotion,counterweightOwnsCable,counterweightCanEmbark,counterweightCablePose,counterweightNet,recoverCounterweight,
  type CounterweightAction,type CounterweightSite,type CounterweightState,type CounterweightOperator} from './contrepoids.ts';
import {VESTIGES_BODIES,furnitureBody} from './solides-usage.ts';
import {CREATURE_CLEARANCE,PLAYER_CLEARANCE,REFUGE,WALL,rectangle,footprint as polygon,frame,lineBlocked,occupied,sweep,type Hit} from './solides.ts';
import {advancePatelle,createPatelleSite,hurtPatelle,initialPatelle,PATELLE_HP,PATELLE_TERRITORY,PATELLE_TRIGGER_RANGE,PATELLE_GUARD_HALF_ANGLE,type PatelleSite,type PatelleState} from './patelle.ts';
import {courantCoupe} from './brise-vent.ts';
import {MATERIAL_LIMIT,resourceNames as names,materialQuantity,usesPick,regrowDelay,regrowSavedLimit,shortenRegrowTimer,solidRadius,planSelectedResourceGather,applySelectedResourceGather} from './resource-gather.ts';
export { heightAt,radiusAt };
export type { CableAction,Helm,IslandId,Passage };
export type P={x:number,z:number};
export type Resource='bois'|'pierre'|'fibre'|'baies';
export type Node=P&{id:string,kind:Resource,left:number,max:number,regrowAt?:number};
export type Build='jardin'|'scierie'|'etabli'|'feu'|'mur'|'porte'|'fenetre'|'toit'|'casier'|'caillebotis'|'auvent';
export type Repere='refuge'|'treuil'|'stèle'|'camp';
const reperes:Repere[]=['refuge','treuil','stèle','camp'];
export const crateResources=['bois','pierre','fibre'] as const;
export const CRATE_LIMIT=12;
type CrateResource=typeof crateResources[number];
type Crate=Record<CrateResource,number>;
export type Building=P&{benchBasic?:true;floorBearing?:true;support?:{floors:string[]};angleSol?:number;id:string,kind:Build,a:number;crate?:Crate;roofPaid?:true;doorOpen?:true;windowShutters?:'open'|'closed';improved?:true;braced?:true;batch?:{job:Job;start:number;covered?:true}};
type Enemy=P&{a:number,phase:'traque'|'alerte'|'charge'|'fuite',hp:number,timer:number,spent:boolean,wallIntercepted?:true};
type Result={ok:boolean,why:string};
type Bag=Record<Resource,number>;
export type VoyageStatus={
  unlocked:boolean;atSea:boolean;passage:Passage;target:P;targetKind:'quai'|'balise'|'mouillage';destination:IslandId;
  action:'embark'|'dock'|'return'|'slow'|'none';exposure:number;speed:number;pontonCite?:true;rockAhead?:true;
};
export type WorldCableStatus=ReturnType<typeof cableStock>&{
  phase:CableState['phase'];installed:boolean;station:'source'|'receiver'|null;actions:CableAction['kind'][];
  message:string;braked:boolean;maxDispatch:number;
};
type WorldShoal=ShoalLandmarks&{nodes:Node[]};
type J2Kit=P&{id:string,a:number,ramp?:true,extension?:{id:string}};
type J2State={kits:J2Kit[],on?:{id:string,part:"ramp"|"deck"|"extension"}};
export type J6NativeRecord={version:1;references:AuthorityReference[]};
export type J6LiveOccupation={refId:string;surfaceId:string};
export type J6LiveRecord={version:2;references:AuthorityReference[];on?:J6LiveOccupation};
type J6Record=J6NativeRecord|J6LiveRecord;
export type J6CodecOptions={j6LabCodec?:true;j6LiveLabCodec?:true};
export type State={
  j2?:J2State;
  j6?:J6Record;
  seed:number,t:number,player:P&{a:number,hp:number,stamina:number,temp:number},nodes:Node[],
  buildings:Building[],enemy:Enemy|null,shelter:P,ruins:P,rack:P,spawn:P,
  choice:null|'toit'|'treuil',sailCarried?:true,cargo:'absent'|'enRoute'|'livre'|'pris', cameraMode?:'joueur'|'construction', hit?:number,
  atelier?:Workshop,bag:Bag,axe:boolean,visits:{ruins:boolean},dawn:boolean,died:number,meal:number,fight:number,
  launchAt:number,enemySeen:boolean,enemyNight?:number,lisiere?:Lisiere,lisiereImpact?:number,serial:number,condition:string, seen:Repere[],
  chart:NavigationMap,nav:NavigationState,region:IslandId,shoal:WorldShoal,passage:Passage,shoalVisited:boolean,
  aulnaieDigue?:DiguePosition,veillemerPassage?:true,veillemerPonton?:true,aulnaieDocked?:true,aiguillesServiceOpen?:true,aiguillesCitySeen?:true,cite?:CiteAchevee,chantierCite?:ChantierCite,shoalReserveSeen?:true,cable?:CableState,patelle?:PatelleState,patelleImpact?:number,shoalWindKnown?:true,carrelet?:{state:CounterweightState;caught:boolean}
};
const VERSION=1, VOYAGE_VERSION=2, CABLE_VERSION=3, CARRELET_VERSION=4, OPEN_SEA_VERSION=5, DOOR_VERSION=6, GENERATOR=WORLD_GENERATOR_VERSION;
// J5 transient, never part of State/save. Invalidate confirmed-intent epochs
// on gameplay commands, including a stock or pose ABA with identical bytes.
const localSupplyEpochs=new WeakMap<State,object>();
/** Discard transient quotes on commands owned by another native shore. No saved state is changed. */
export function invalidateLocalSupply(s:State){localSupplyEpochs.delete(s);}
function localSupplyEpoch(s:State){let e=localSupplyEpochs.get(s);if(!e){e=Object.freeze({});localSupplyEpochs.set(s,e);}return e;}

export const INITIAL_TIME=498;
export const WINCH_SECONDS=12;
export const WINCH_HAUL={bois:5,pierre:3,fibre:2} as const;
export const WALL_CHARGE_CONFIRMED='La palissade arrête la charge.';
export const costs:Record<Build,Bag>={auvent:{bois:6,pierre:0,fibre:4,baies:0},caillebotis:{bois:3,pierre:1,fibre:0,baies:0},casier:{bois:3,pierre:0,fibre:1,baies:0},jardin:{bois:3,pierre:1,fibre:2,baies:0},scierie:{bois:6,pierre:4,fibre:2,baies:0},etabli:{bois:5,pierre:2,fibre:2,baies:0},feu:{bois:3,pierre:3,fibre:0,baies:0},mur:{bois:3,pierre:0,fibre:1,baies:0},porte:{bois:4,pierre:0,fibre:1,baies:0},fenetre:{bois:4,pierre:0,fibre:1,baies:0},toit:{bois:4,pierre:0,fibre:3,baies:0}};
export const toolsCost:Bag={bois:2,pierre:2,fibre:1,baies:0};
const resources=['bois','pierre','fibre','baies'] as const;
const empty=():Bag=>({bois:0,pierre:0,fibre:0,baies:0});
const range=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const dist=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
const accepted=(why:string):Result=>({ok:true,why});
const refused=(why:string):Result=>({ok:false,why});
export const isWet=(t:number)=>t%900>=610&&t%900<873;
export const isNight=(t:number)=>t%900>=694;
export const isDarkening=(t:number)=>t%900>=595&&t%900<694;

export const islandHeight=(seed:number,id:IslandId,x:number,z:number)=>id==='home'?heightAt(seed,x,z):shoalWorldHeight(seed,x,z);
export const islandRadius=(seed:number,id:IslandId,angle:number)=>id==='home'?radiusAt(seed,angle):shoalRadius(seed,angle);
export function islandToWorld(seed:number,id:IslandId,p:P):P{
  const c=islandCenters(seed)[id];
  return {x:p.x+c.x,z:p.z+c.z};
}
export function islandToLocal(seed:number,id:IslandId,p:P):P{
  const c=islandCenters(seed)[id];
  return {x:p.x-c.x,z:p.z-c.z};
}
/** The original island is unchanged. The two bounding boxes do not overlap. */
export function worldHeight(seed:number,x:number,z:number):number{
  if(x>=-74&&x<=74&&z>=-74&&z<=74)return heightAt(seed,x,z);
  if(x<118||x>200||Math.abs(z)>60)return 0;
  const p=islandToLocal(seed,'shoal',{x,z});
  return shoalWorldHeight(seed,p.x,p.z);
}
function groundWithCite(seed:number,x:number,z:number,ouvrage?:OuvrageCite){
  const ground=worldHeight(seed,x,z);
  if(!ouvrage||x<184||x>200)return ground;
  const p=islandToLocal(seed,'shoal',{x,z});
  return Math.max(ground,heightOuvrageCite(seed,p.x,p.z,ouvrage));
}
export const constructionGround=(s:State,x:number,z:number)=>groundWithCite(s.seed,x,z,s.cite?.ouvrage);
export type PlacementSurface={kind:'ground'}|{kind:'floor';ids:string[]};
export function buildingBaseHeight(s:State,b:Building){
  const floor=b.support&&s.buildings.find(o=>o.id===b.support!.floors[0]&&o.floorBearing);
  return floor?constructionGround(s,floor.x,floor.z)+SQUARE_WALK_SURFACE.y:constructionGround(s,b.x,b.z);
}
const floorIndexes=new WeakMap<State,{serial:number,count:number,floors:Building[]}>();
function bearingFloors(s:State){
 const cached=floorIndexes.get(s);
 if(cached&&cached.serial===s.serial&&cached.count===s.buildings.length)return cached.floors;
 const floors=s.buildings.filter(b=>b.floorBearing);
 floorIndexes.set(s,{serial:s.serial,count:s.buildings.length,floors});return floors;
}
function canopyCiteAllowed(seed:number,p:P&{a:number},ouvrage?:OuvrageCite){
  const [x0,x1,z0,z1]=CHANTIER,sign=(seed>>>0)%2===0?1:-1;
  const chantier=[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}].map(q=>islandToWorld(seed,'shoal',{x:q.x,z:q.z*sign}));
  return !canopyAreas(p).some(poly=>polygonsOverlap(poly,chantier)&&!poly.every(q=>{const l=islandToLocal(seed,'shoal',q);return ouvrage==='terrasses'&&dansJardinsCite(seed,l.x,l.z);}));
}

export function walkingHeight(s:State,x:number,z:number){
  const p=islandToLocal(s.seed,'shoal',{x,z});
  let floorY=0;
  for(const b of bearingFloors(s))if(legacyBuildingShore(b)===s.region&&dist(b,{x,z})<1.1&&floorContains(b,{x,z}))floorY=Math.max(floorY,constructionGround(s,b.x,b.z)+SQUARE_WALK_SURFACE.y);
  return Math.max(floorY,constructionGround(s,x,z),s.aiguillesServiceOpen?aiguillesDeck(s.seed,p.x,p.z):0,s.aulnaieDigue?aulnaieDeck(s.aulnaieDigue,p.x,p.z):0,s.veillemerPassage?veillemerDeck(p.x,p.z):0);
}
function terrainPorts(seed:number,canDock:NavigationPorts['canDock']=()=>true):NavigationPorts{
  return {radiusAt:(id,a)=>islandRadius(seed,id,a),heightAt:(id,p)=>islandHeight(seed,id,p.x,p.z),
    isLand:p=>worldHeight(seed,p.x,p.z)>0,canDock};
}
function shoalInWorld(seed:number):WorldShoal{
  const g=shoalLandmarks(seed), at=<T extends P>(p:T):T=>({...p,...islandToWorld(seed,'shoal',p)});
  const reserve=at(g.reserve);
  return {...g,dock:at(g.dock),landing:at(g.landing),plateau:at(g.plateau),
    ridge:at(g.ridge),lee:at(g.lee),reserve,nodes:[reserve]};
}
export const atSea=(s:State)=>s.nav.mode==='sailing';
/** Le relief ralentit le refroidissement, sans constituer un toit. */
export const underLee=(s:State)=>s.region==='shoal'&&!atSea(s)&&dist(s.shoal.lee,s.player)<s.shoal.lee.radius;
const legacyVoyage=(s:State)=>s.axe&&s.dawn&&s.visits.ruins;
// A first departure needs the actual first sunrise, not just a discovered landmark.
// Historical v2–v4 already afloat/returned must stay playable even with a pre-dawn clock.
export const navigationUnlocked=(s:State)=>s.dawn&&(s.t>=900||
  (legacyVoyage(s)&&(atSea(s)||s.shoalVisited||s.passage!=='large')));
const citeCharts=new WeakMap<NavigationMap,{eastern:NavigationMap;ponton:NavigationMap}>();
function chartsCite(s:State){
  const old=citeCharts.get(s.chart);if(old)return old;
  const site=siteCite(s.seed);
  const at=(p:P)=>islandToWorld(s.seed,'shoal',p);
  const eastern=coastalChart(s);
  const dock:Dock={island:'shoal',land:at(site.jetee),berth:at(site.mouillage),departHeading:Math.PI/2,shoreArc:[]};
  const maps={eastern,ponton:{...eastern,docks:{...eastern.docks,shoal:dock}}};
  citeCharts.set(s.chart,maps);return maps;
}
// The old rectangle was a passage corridor, cutting the Goulet in two.
const easternCharts=new WeakMap<NavigationMap,NavigationMap>();
// The home generator stops at radius 74; six metres of surrounding water
// preserve a real passage even at its theoretical outer limit.
const HOME_COASTAL_RADIUS=80;
function coastalChart(s:State):NavigationMap{
  let map=easternCharts.get(s.chart);
  if(!map){
    const corridor={...s.chart.bounds,maxX:s.chart.centers.shoal.x+54};
    // Union the existing east-facing sea corridor with a disk around Rivage.
    // The disk never reaches the independent Cloches excursion (x>=97).
    map={...s.chart,bounds:{minX:-HOME_COASTAL_RADIUS,maxX:corridor.maxX,minZ:-HOME_COASTAL_RADIUS,maxZ:HOME_COASTAL_RADIUS},
      allowsWater:p=>Math.hypot(p.x,p.z)<=HOME_COASTAL_RADIUS||
        p.x>=corridor.minX&&p.x<=corridor.maxX&&p.z>=corridor.minZ&&p.z<=corridor.maxZ};
    easternCharts.set(s.chart,map);
  }
  return map;
}
const sailingChart=(s:State)=>s.cite?.ouvrage==='ponton'?chartsCite(s).eastern:coastalChart(s);
export const COASTAL_NAV_CAPABILITY='coastal-nav.v1';
export const HOME_COASTAL_CAPABILITY='coastal-home.v1';
export const REFUGE_SAIL_CARRY_CAPABILITY='refuge-sail-carry.v1';
export const WORKBENCH_LOCAL_CAPABILITY='workbench-local-tier.v1';
export const CONSTRUCTION_J2_CAPABILITY='construction-j2-060.v1';
export const CONSTRUCTION_J3_CAPABILITY='construction-j3-extension-060.v1';
export const CONSTRUCTION_FLOOR_CAPABILITY='construction-floor-support.v1';
export const CONSTRUCTION_ANGLE_CAPABILITY='construction-angle.v1';
export const CONSTRUCTION_CANOPY_CAPABILITY='construction-work-canopy.v1';
export const CONSTRUCTION_WINDOW_CAPABILITY='construction-window-wall.v1';
export const CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY='construction-window-shutters.v1';
export const CONSTRUCTION_MEZZANINE_CAPABILITY='construction-mezzanine.v1';
export const CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY='construction-mezzanine.v2';
export const isJ6Capability=(t:unknown):t is typeof CONSTRUCTION_MEZZANINE_CAPABILITY|typeof CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY=>t===CONSTRUCTION_MEZZANINE_CAPABILITY||t===CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY;
export const allowsJ6Capability=(t:unknown,o:J6CodecOptions)=>t===CONSTRUCTION_MEZZANINE_CAPABILITY&&o.j6LabCodec===true||t===CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY&&o.j6LiveLabCodec===true;
export const CANOPY_SAWING_CAPABILITY='construction-canopy-sawing.v1';
export const isCoastalCapability=(v:unknown)=>v===COASTAL_NAV_CAPABILITY||v===HOME_COASTAL_CAPABILITY;
const offshoreExtension=(s:State)=>{
  if(s.nav.mode!=='sailing')return undefined;
  const {minX,minZ,maxZ,maxX}=s.chart.bounds;
  if(s.nav.x<minX||s.nav.z<minZ||s.nav.z>maxZ)return HOME_COASTAL_CAPABILITY;
  return s.cite?.ouvrage!=='ponton'&&s.nav.x>maxX?COASTAL_NAV_CAPABILITY:undefined;
};
const mooringChart=(s:State)=>s.cite?.auPonton?chartsCite(s).ponton:s.aulnaieDocked?pontoonChart(s):sailingChart(s);
export const boatPose=(s:State)=>navigationPose(mooringChart(s),s.nav);
/** A moored rescue boat can be seen before the first legal departure. */
export const canotDisplayExpected=(s:State)=>navigationUnlocked(s)||s.region==='home'&&!atSea(s)&&dist(s.player,s.chart.docks.home.land)<38;
export const nodesOn=(s:State,id:IslandId):Node[]=>id==='home'?s.nodes:s.shoal.nodes;
export const seaWeather=(t:number):Weather=>isWet(t)?{storm:.92,wind:.78}:isNight(t)?{storm:.33,wind:.6}:{storm:.16,wind:.41};

const cableGeometry=new WeakMap<NavigationMap,CableRoute>();
// Convenience for controls only. operateCable() independently enforces the station radius.
const CABLE_STATION_RANGE=2.45;
const HARVEST_RANGE=2.65;
const canHandleCable=(s:State)=>s.region==='shoal'&&s.shoalVisited&&!atSea(s);
const activeCable=(s:State)=>s.cable&&s.cable.phase!=='aReparer'?s.cable:undefined;


const CARRELET_REACH=2.1, COUNTERWEIGHT_FOOT_REACH=1.55;
const carreletSites=new WeakMap<State,{anchor:number|undefined;serial:number;count:number;site:CounterweightSite|null}>();
const shoalP=(s:State,p:Readonly<P>):P=>({x:p.x-s.chart.centers.shoal.x,z:p.z-s.chart.centers.shoal.z});
const worldP=(s:State,p:Readonly<P>):P=>({x:p.x+s.chart.centers.shoal.x,z:p.z+s.chart.centers.shoal.z});
function counterweightSite(s:State,anchor=s.carrelet?.state.anchor){
  const before=carreletSites.get(s);
  if(before&&before.anchor===anchor&&before.serial===s.serial&&before.count===s.buildings.length)return before.site;
  // Do not relocate existing camps, or switch an anchor already used by the player.
  const available=(local:P)=>{
    const p=worldP(s,local);
    return !s.buildings.some(b=>dist(p,b)<1.32)&&
      !s.shoal.nodes.some(n=>dist(p,n)<Math.max(.95,solidRadius(n)));
  };
  const site=createCounterweightSite(s.seed,available,anchor);
  carreletSites.set(s,{anchor,serial:s.serial,count:s.buildings.length,site});
  return site;
}
function counterweightOperator(s:State):CounterweightOperator{
  return {onShoal:canHandleCable(s),at:shoalP(s,s.player),stoneCable:activeCable(s)??initialCableState(),
    canSetDown:local=>{
      const p=worldP(s,local);
      return worldHeight(s.seed,p.x,p.z)>=.30&&!insideSolid(s,p,PLAYER_CLEARANCE+.14)&&
        !s.shoal.nodes.some(n=>n.left>0&&dist(n,p)<solidRadius(n)+.26);
    }};
}
/** Noter seulement un bloc que la zone de prise d’origine ne permet plus de trouver. */
export function placedCounterweightMark(s:State):P|null{
  const block=s.carrelet?.state.block;
  if(!s.shoalVisited||block?.place!=='ground')return null;
  const site=counterweightSite(s);
  return site&&dist(block.at,site.block)>COUNTERWEIGHT_FOOT_REACH?worldP(s,block.at):null;
}
const heldCounterweight=(s:State)=>s.carrelet?.state.block.place==='held';
const heavyCable=(s:State)=>!!s.carrelet&&counterweightOwnsCable(s.carrelet.state);
function heavyCablePose(s:State){
  if(!s.carrelet||!heavyCable(s))return null;
  const site=counterweightSite(s);
  const local=site&&counterweightCablePose(site,s.carrelet.state);
  return local?{...local,...worldP(s,local)}:null;
}
type CarreletControls={
  readonly action:CounterweightAction;
  readonly label:string;
  readonly disabled?:true;
};
export function worldCarreletStatus(s:State){
  if(!s.shoalVisited)return null;
  const site=counterweightSite(s);if(!site)return null;
  const state=s.carrelet?.state??initialCounterweight(site),block=state.block;
  const stationSite={anchor:site.anchor,block:worldP(s,site.block),lever:worldP(s,site.lever),net:worldP(s,site.net)};
  const pose=heavyCablePose(s);
  const blockAt=block.place==='ground'?worldP(s,block.at):
    block.place==='held'?{x:s.player.x,z:s.player.z}:
    block.place==='mounted'?stationSite.lever:pose?{x:pose.x,z:pose.z}:null;
  const haul:(CarreletControls|null)=canHandleCable(s)?carreletCableControl(s,site,state):null;
  return {site:stationSite,phase:block.place,blockAt,pose,net:counterweightNet(state),haul,
    atLever:canHandleCable(s)&&dist(s.player,stationSite.lever)<=CARRELET_REACH,
    carrying:block.place==='held',ownsCable:counterweightOwnsCable(state),
    braked:block.place==='descending'?block.braked:state.returning?.braked??false,
    returning:state.returning!==null,caught:s.carrelet?.caught??false} as const;
}
function carreletCableOption(s:State,rel:CounterweightState){
  const cable=activeCable(s);
  if(!cable)return 'unrigged';
  if(cable.phase!=='pret'||counterweightOwnsCable(rel))return 'occupied';
  return stock(s).corde<COUNTERWEIGHT_ROPE_COST?'no-rope':'ready';
}
function carreletCableControl(s:State,site:CounterweightSite,rel:CounterweightState):CarreletControls|null{
  const at=shoalP(s,s.player);
  if(dist(at,site.cable.receiver)<=CABLE_STATION_RANGE){
    if(rel.block.place==='received')return {action:'lift',label:'Soulever le contrepoids'};
    const movement=rel.block.place==='descending'?rel.block:rel.returning;
    if(movement)return movement.braked?{action:'resume',label:'Desserrer le frein'}:{action:'brake',label:'Serrer le frein'};
  }
  if(rel.block.place==='held'&&dist(at,site.cable.source)<=CABLE_STATION_RANGE){
    const option=carreletCableOption(s,rel);
    if(option==='ready'||option==='no-rope')
      return {action:'dispatch',label:`Sangler · ${COUNTERWEIGHT_ROPE_COST} corde`,...(option==='no-rope'?{disabled:true as const}:{})};
  }
  return null;
}
/** Avis de prise en main, sans promettre un bouton hors de portée ni interrompre une urgence. */
export function counterweightCarryTip(s:State):string|undefined{
  const rel=s.carrelet?.state;
  if(rel?.block.place!=='held')return;
  if(s.player.temp<=35){const cover=warmth(s);if(!cover.covered||!cover.fire)return;}
  if((s.patelle?.phase==='redressement'||s.patelle?.phase==='souffle')&&patelleNear(s))return;
  switch(carreletCableOption(s,rel)){
    case 'ready':return `Pour le filet : porte le bloc ou sangle-le au bac libre (${COUNTERWEIGHT_ROPE_COST} corde).`;
    case 'unrigged':return 'Filet : à bras (bac non monté).';
    case 'occupied':return 'Pour le filet : porte le bloc. Le bac est occupé.';
    case 'no-rope':return `Filet : à bras. Manque ${COUNTERWEIGHT_ROPE_COST-stock(s).corde} corde.`;
  }
}
function heldFishHint(s:State):string{
  return 'Poisson en réserve · braise-le au foyer. Fabrication → Survie.';
}
export function useCarrelet(s:State,action:CounterweightAction):Result{
  invalidateLocalSupply(s);
  if(!canHandleCable(s))return refused('Approche le carrelet à pied, au Goulet noir.');
  const site=counterweightSite(s);
  if(!site)return refused('Le carrelet est inaccessible depuis les ouvrages de cette rive.');
  if(action==='lower-net'&&s.carrelet?.caught)return refused(heldFishHint(s));
  const atelier=stock(s),result=operateCounterweight(site,{state:s.carrelet?.state??initialCounterweight(site),rope:atelier.corde},
    counterweightOperator(s),action);
  if(!result.ok)return result;
  // The rope and exclusive block delivery commit in one synchronous transition.
  if(result.next.rope!==atelier.corde)s.atelier={...atelier,corde:result.next.rope};
  const caught=result.event==='filet-sur-banc';
  s.carrelet={state:result.next.state,caught:caught||s.carrelet?.caught===true};
  if(!caught)return accepted(result.why);
  return accepted('Un poisson dans le filet, gardé en réserve. Braise-le au foyer pour récupérer vie et souffle.');
}
export const CARRELET_FISH_HEAL=22;
export function carreletFishBlocker(s:State):string{
  if(!s.carrelet?.caught)return 'Pas de poisson';
  if(atSea(s)||!warmth(s).fire)return 'Foyer allumé requis';
  if(s.player.hp>=100&&s.player.stamina>=100&&s.meal>=55)return 'Déjà rassasié et en forme';
  return '';
}
/** Observation only: use the same clamped native effects as the meal, not its maximums.
 * mealSeconds is the new remaining duration (0 when it would not be refreshed). */
function carreletFishPlan(s:State){
  const why=carreletFishBlocker(s);
  if(why)return {why,next:null};
  return {why,next:{hp:Math.min(100,s.player.hp+CARRELET_FISH_HEAL),stamina:Math.min(100,s.player.stamina+22),meal:55}};
}
function fishGainText(value:number,unit:string):string{
  const integer=Math.round(value);
  if(integer>0&&Math.abs(value-integer)<1e-8)return '+'+integer+' '+unit;
  // Vitals are continuous; do not round a tiny positive effect to a fictitious +0.
  const rounded=Math.round(value*10)/10;
  return rounded===0?'moins de 0,1 '+unit:'≈+'+String(rounded).replace('.',',')+' '+unit;
}
function describeFishPlan(s:State,plan:ReturnType<typeof carreletFishPlan>){
  const next=plan.next;
  if(!next)return {why:plan.why,gain:null,text:plan.why};
  const gain={health:next.hp-s.player.hp,stamina:next.stamina-s.player.stamina,mealSeconds:s.meal<next.meal?next.meal:0};
  const text=[gain.health>0?fishGainText(gain.health,'vie'):'',gain.stamina>0?fishGainText(gain.stamina,'souffle'):'',
    gain.mealSeconds?'Récupération portée à '+gain.mealSeconds+' s':''].filter(Boolean).join(' · ');
  return {why:'',gain,text};
}
export function carreletFishPreview(s:State){return describeFishPlan(s,carreletFishPlan(s));}
export function releaseCarreletFish(s:State):Result{
  invalidateLocalSupply(s);
  const c=s.carrelet;
  if(!c?.caught)return refused('Pas de poisson');
  if(!worldCarreletStatus(s)?.atLever)return refused('Approche le levier pour relâcher le poisson.');
  s.carrelet={...c,caught:false};
  return accepted('Poisson relâché. Le filet est prêt.');
}
export function eatCarreletFish(s:State):Result{
  invalidateLocalSupply(s);
  const plan=carreletFishPlan(s),c=s.carrelet;
  if(!plan.next||!c)return refused(plan.why||'Pas de poisson');
  const text=describeFishPlan(s,plan).text;
  s.player.hp=plan.next.hp;s.player.stamina=plan.next.stamina;s.meal=plan.next.meal;
  s.carrelet={...c,caught:false};
  return accepted('Poisson braisé · '+text+'.');
}
function advanceCarrelet(s:State,dt:number){
  const current=s.carrelet;
  if(!current)return;
  const site=counterweightSite(s);
  if(!site)return;
  const next=stepCounterweight(site,current.state,counterweightOperator(s),dt,true);
  if(next!==current.state)s.carrelet={...current,state:next};
}
function dropCarreletAtDeath(s:State){
  const current=s.carrelet;
  if(!current)return;
  const site=counterweightSite(s);
  if(site)s.carrelet={...current,state:recoverCounterweight(site,current.state,counterweightOperator(s),'death')};
}
function carriedCarreletCap(s:State,site:CounterweightSite){
  const plateau=s.shoal.plateau,lever=worldP(s,site.lever),receiver=worldCableRoute(s).receiver;
  if(s.player.x>plateau.x+2.55)return {target:plateau,reach:2.55,label:'Plateau sous le vent',objective:'Contrepoids · passe par le plateau'};
  if(s.player.x>receiver.x+3.1)return {target:receiver,reach:2.55,label:'Descente vers le quai',objective:'Contrepoids · descends vers le carrelet'};
  return {target:lever,reach:CARRELET_REACH,label:'Support du carrelet',objective:'Contrepoids · monte-le au carrelet'};
}

/** Presentation of a held block. The route and optional station action are native. */
export function carriedCounterweightPresentation(s:State){
 if(!canHandleCable(s)||!heldCounterweight(s))return null;
 const rel=s.carrelet!.state,guide=worldCableGuidance(s),controls=worldCableStatus(s),haul=worldCarreletStatus(s)?.haul;
 let cableReason='';
 if(controls.station==='source'){
   const option=carreletCableOption(s,rel);
   cableReason=option==='unrigged'?'Câble facultatif · bac non monté':option==='occupied'?'Bac occupé : transporte le bloc à bras':haul?.disabled?'Il manque 1 corde':haul?.action==='dispatch'?'Câble facultatif':'';
 }
 return {label:'Tu portes le bloc · à bras',guide,cableReason};
}

/** Global anchors and physical basket endpoints, cached with the immutable island chart. */
export function worldCableRoute(s:State):CableRoute{
  const cached=cableGeometry.get(s.chart);
  if(cached)return cached;
  const raw=createCableRoute(s.seed),center=s.chart.centers.shoal;
  const translate=<T extends P>(p:T):T=>({...p,x:p.x+center.x,z:p.z+center.z});
  const route={...raw,source:translate(raw.source),receiver:translate(raw.receiver),upper:translate(raw.upper),lower:translate(raw.lower)};
  cableGeometry.set(s.chart,route);
  return route;
}
export function worldCablePose(s:State){
  const heavy=heavyCablePose(s);
  return heavy?{...heavy,load:0,visible:true}:cablePose(worldCableRoute(s),activeCable(s)??initialCableState());
}
function cableReserve(s:State,route:CableRoute):Node|undefined{
  return s.shoal.nodes.find(n=>n.id===route.reserveId&&n.kind==='pierre'&&n.max===route.reserveMax);
}
function readCableLedger(s:State,route:CableRoute,reserve:Node):CableLedger{
  return {cable:activeCable(s)??initialCableState(),reserveId:route.reserveId,reserveLeft:reserve.left,stone:s.bag.pierre};
}

export function worldCableStatus(s:State):WorldCableStatus{
  const route=worldCableRoute(s),node=cableReserve(s,route),cable=activeCable(s)??initialCableState();
  const ledger=node?restoreCableLedger(route,readCableLedger(s,route,node)):null;
  const station=canHandleCable(s)?
    dist(s.player,route.source)<=CABLE_STATION_RANGE?'source':dist(s.player,route.receiver)<=CABLE_STATION_RANGE?'receiver':null:null;
  const actions:CableAction['kind'][]=[];
  let message=ledger?(cable.phase==='aReparer'?'Bac hors service · départ près de la réserve haute.':cableStatus(route,ledger)):
    'La réserve n’est pas raccordée à ce câble.';
  let maxDispatch=0;
  const braked=(cable.phase==='descente'||cable.phase==='retour')&&cable.braked;
  if(ledger&&station==='source'&&cable.phase==='aReparer'&&(ledger.reserveLeft>0||heldCounterweight(s))){
    actions.push('rig');
    message=heldCounterweight(s)?'Remets le câble en service pour descendre le contrepoids au ponton.':
      'Le bac transporte le basalte de la réserve au ponton.';
  }
  if(ledger&&station==='source'&&cable.phase==='pret'&&ledger.reserveLeft>0){
    actions.push('dispatch');maxDispatch=ledger.reserveLeft;
    message='Charge le bac ici : le basalte t’attend au ponton, hors du sac et disponible au chantier.';
  }
  if(ledger&&station==='receiver'){
    if(cable.phase==='pret'&&ledger.reserveLeft>0)message='Bac vide en haut · charge-le à la réserve haute.';
    if(cable.phase==='descente'||cable.phase==='retour')actions.push(braked?'resume':'brake');
    else if(cable.phase==='reception'){
      if(ledger.stone+cable.load<=MATERIAL_LIMIT)actions.push('collect');
      else message='Sac plein. La charge reste au quai.';
    }
  }
  if(station&&heavyCable(s)){actions.length=0;message='Bac réservé au contrepoids.';maxDispatch=0;}
  const stock=ledger?cableStock(ledger):{reserve:0,enTrajet:0,auQuai:0,dansSac:s.bag.pierre};
  return {...stock,phase:cable.phase,installed:cable.phase!=='aReparer',station,actions,message,braked,maxDispatch};
}

/** Follow committed transport; otherwise describe only an opportunity actually within reach. */
export function worldCableGuidance(s:State):{target:P;reach:number;label:string;objective:string}|null{
  if(!canHandleCable(s))return null;
  const route=worldCableRoute(s),reserve=cableReserve(s,route),cable=activeCable(s);
  if(!reserve)return null;
  const receiver={target:route.receiver,reach:CABLE_STATION_RANGE};
  const heavy=s.carrelet?.state;
  if(heavy){
    const site=counterweightSite(s);
    if(heldCounterweight(s)&&site)return carriedCarreletCap(s,site);
    if(heavy.block.place==='descending'||heavy.block.place==='received'){
      if(heavy.block.place==='descending'&&heavy.block.braked)
        return {...receiver,label:'Manivelle',objective:'Carrelet · desserre le frein'};
      return {...receiver,label:'Réception du contrepoids',objective:heavy.block.place==='received'?'Carrelet · récupère le contrepoids au quai':'Carrelet · le contrepoids descend'};
    }
    if(heldCounterweight(s))return null;
    // Un retour vide bloqué immobilise aussi le bac à pierres. Ne crée pas
    // d’objectif supplémentaire lorsque la réserve a déjà été épuisée.
    if(heavy.returning?.braked&&reserve.left>0)
      return {...receiver,label:'Frein à la cale',objective:'Goulet noir · desserre le frein à la cale'};
  }
  if(!cable){
    // Leave the island open until the player reaches the actual harvest range.
    if(reserve.left<=0||reach(s)!==reserve)return null;
    const full=reserve.left===reserve.max;
    const count=reserve.left===1?'1 pierre restante':reserve.left+' pierres restantes';
    return {target:reserve,reach:HARVEST_RANGE,label:full?'Réserve haute':usesPick(s,reserve)?'Miner encore':'Ramasser encore',
      objective:full?'Réserve haute · basalte disponible':count};
  }
  if(cable.phase==='pret'&&reserve.left>0&&dist(s.player,route.source)<=CABLE_STATION_RANGE)
    return {target:route.source,reach:CABLE_STATION_RANGE,label:'Départ du bac',objective:'Bac prêt · basalte disponible'};
  if(cable.phase==='descente')
    return {...receiver,label:cable.braked?'Manivelle':'Réception du bac',
      objective:cable.braked?'Goulet noir · desserre le frein':'Goulet noir · le bac descend'};
  if(cable.phase==='reception')
    return {...receiver,label:'Bac chargé',objective:'Goulet noir · récupère la charge'};
  // A stopped empty basket matters only if there are still stones worth another trip.
  if(cable.phase==='retour'&&cable.braked&&reserve.left>0)
    return {...receiver,label:'Frein à la cale',objective:'Goulet noir · desserre le frein à la cale'};
  return null;
}

/** An explicit station action; never replaces ordinary harvest, boarding or landing. */
export function useCable(s:State,action:CableAction):Result{
  invalidateLocalSupply(s);if(j6On(s))return refused('Redescends au sol pour agir.');
  if(!action||!['rig','dispatch','collect','brake','resume'].includes(action.kind))return refused('Manœuvre inconnue.');
  if(heavyCable(s))return refused('Le contrepoids utilise le bac. Les pierres n’ont pas bougé.');
  const route=worldCableRoute(s),reserve=cableReserve(s,route);
  if(!reserve)return refused('La réserve n’est pas raccordée à ce câble.');
  if(action.kind==='rig'&&reserve.left===0&&!heldCounterweight(s))return refused('Réserve vide. Le câble reste utile pour le contrepoids.');
  const result=operateCable(route,readCableLedger(s,route,reserve),{onShoal:canHandleCable(s),at:s.player},action);
  if(!result.ok)return refused(result.why);
  // The validated transition commits synchronously as one state change.
  reserve.left=result.next.reserveLeft;
  s.bag.pierre=result.next.stone;
  s.cable=result.next.cable;
  return accepted(action.kind==='rig'&&heldCounterweight(s)?'Câble prêt. Sangle le contrepoids avec une corde ou porte-le jusqu’au carrelet.':result.why);
}

export function newWorld(seed:number):State{
  seed=seed>>>0;
  const g=generate(seed);
  const shoal=shoalInWorld(seed),chart=makeNavigationMap(seed,terrainPorts(seed),
    {homeLand:g.rack,shoalLand:shoal.landing,shoalBerth:shoal.dock});
  return {...g,seed,t:INITIAL_TIME,player:{...g.spawn,a:Math.PI,hp:100,stamina:100,temp:75},
    buildings:[],enemy:null,choice:null,cargo:'absent',bag:empty(),axe:false,visits:{ruins:false},
    dawn:false,died:0,meal:0,fight:0,launchAt:0,enemySeen:false,serial:0,condition:'',seen:[],
    chart,nav:initialNavigation(),region:'home',shoal,passage:'large',shoalVisited:false};
}
/** The direct gathering gesture cannot cross a constructed wall. Use the
 * actual current outlines, including the open door's posts and leaf, without
 * enlarging them to the movement radius or inventing a pathfinding rule. */
function paroiLineClear(s:State,from:P,to:P,owner?:Building):boolean{
  const max=dist(from,to)+3;
  return !s.buildings.some(b=>b!==owner&&paroi(b.kind)&&legacyBuildingShore(b)===s.region&&dist(b,from)<=max&&(()=>{
    const f=buildingFrame(b,b.kind,b.a),a=f.local(from),z=f.local(to);
    return buildingBodies(b).some(body=>lineBlocked(body,a,z));
  })());
}
// A construction itself is a legitimate target from either side. Only an
// intervening distinct partition may intercept its centre-directed gesture.
const doorPartitionHint='Une paroi bloque la porte. Fais le tour ou ouvre la porte devant toi.';
export function paroiActionReason(s:State,b:Building):string{
  if(!paroi(b.kind)||paroiLineClear(s,s.player,b,b))return '';
  return b.kind==='porte'?doorPartitionHint:b.kind==='fenetre'?'Une paroi bloque la fenêtre. Fais le tour ou ouvre la porte.':'Une paroi bloque ce mur. Fais le tour ou ouvre la porte.';
}
function harvestLineClear(s:State,n:Node):boolean{return paroiLineClear(s,s.player,n);}
// For the historical ground crate keep the short-distance gesture, but do not
// let its contents pass through a built partition. A visible actual side of
// the crate suffices; no extra terrain/walking restriction is introduced.
function crateWallClear(s:State,b:Building):boolean{
  if(paroiLineClear(s,s.player,b))return true;
  const body=furnitureBody('casier')!,axis=buildingFrame(b,b.kind,b.a);
  return [[body.minX,0],[body.maxX,0],[0,body.minZ],[0,body.maxZ]].some(([x,z])=>{
    const d=axis.normal(x,z);return paroiLineClear(s,s.player,{x:b.x+d.x,z:b.z+d.z});
  });
}
// Production stations keep their historic 3.5 m reach. A real accessible
// face suffices, but a closed built partition cannot pass materials or goods.
export function stationPartitionReason(s:State,b:Building):string{
  if(b.kind!=='scierie'&&b.kind!=='jardin'&&b.kind!=='etabli')return '';
  if(paroiLineClear(s,s.player,b))return '';
  const shape=furnitureBody(b.kind),axis=buildingFrame(b,b.kind,b.a);
  const corners=contour(b);
  const sides=shape?[[shape.minX,0],[shape.maxX,0],[0,shape.minZ],[0,shape.maxZ]].map(([x,z])=>{
    const d=axis.normal(x,z);return {x:b.x+d.x,z:b.z+d.z};
  }):corners.map((p,i)=>{const q=corners[(i+1)%corners.length];return {x:(p.x+q.x)/2,z:(p.z+q.z)/2};});
  return sides.some(p=>paroiLineClear(s,s.player,p))?'':'Une paroi bloque '+(b.kind==='scierie'?'la scierie':b.kind==='jardin'?'le potager':'l’établi')+'. Fais le tour ou ouvre la porte.';
}
const nearHarvest=(s:State,n:Node)=>n.left>0&&dist(n,s.player)<=HARVEST_RANGE;
const obstructedHarvest=(s:State)=>!atSea(s)&&nodesOn(s,s.region).some(n=>nearHarvest(s,n)&&!harvestLineClear(s,n));
const harvestObstruction='Une paroi bloque la récolte. Fais le tour ou ouvre la porte.';
export function reach(s:State):Node|undefined{
  if(atSea(s))return undefined;
  return nodesOn(s,s.region).filter(n=>nearHarvest(s,n)&&harvestLineClear(s,n)).sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
}
export function discover(s:State){
  if(atSea(s))return;
  if(s.region==='shoal'){
    const reserve=s.shoal.reserve;
    if(s.shoalVisited&&!s.shoalReserveSeen&&dist(s.player,reserve)<=2.65&&
      Math.abs(worldHeight(s.seed,s.player.x,s.player.z)-worldHeight(s.seed,reserve.x,reserve.z))<=.9)
      s.shoalReserveSeen=true;
    return;
  }
  const firstFire=s.buildings.find(b=>b.kind==='feu'&&heightAt(s.seed,b.x,b.z)>=.36);
  const sites:[Repere,P|undefined][]=[['refuge',s.shelter],['treuil',s.rack],['stèle',s.ruins],['camp',firstFire]];
  for(const [id,p] of sites)if(p&&!s.seen.includes(id)&&dist(s.player,p)<(id==='camp'?25:11))s.seen.push(id);
}
function costText(cost:Bag):string{return resources.filter(k=>cost[k]).map(k=>materialQuantity(k,cost[k])).join(' · ');}
function pay(s:State,c:Bag):boolean{
  invalidateLocalSupply(s);
  if(resources.some(k=>s.bag[k]<c[k]))return false;
  for(const k of resources)s.bag[k]-=c[k];
  return true;
}
export {costText};
const regenerates=(s:State,n:Node)=>n.id!==s.shoal.reserve.id&&regrowDelay(n)>0;
const playerBlocksRegrowth=(s:State,shore:IslandId,n:Node)=>!atSea(s)&&s.region===shore&&dist(s.player,n)<2;
const structureBlocksRegrowth=(b:P,shore:IslandId,n:Node)=>legacyBuildingShore(b)===shore&&dist(b,n)<4;
const buildingBlocksRegrowth=(s:State,shore:IslandId,n:Node)=>s.buildings.some(b=>structureBlocksRegrowth(b,shore,n));
function prospectiveRegrowth(s:State,p:P):ConstructionRegrowthWarning[]{
  const shore=legacyBuildingShore(p);
  return nodesOn(s,shore).filter(n=>regenerates(s,n)&&structureBlocksRegrowth(p,shore,n)&&!buildingBlocksRegrowth(s,shore,n))
    .map(n=>({id:n.id,kind:n.kind,point:{x:n.x,z:n.z}}));
}
function stepRegrowth(s:State){
  for(const shore of ['home','shoal'] as const)for(const n of nodesOn(s,shore)){
    if(n.left!==0||n.id===s.shoal.reserve.id)continue;
    const delay=regrowDelay(n);if(!delay)continue;
    n.regrowAt??=s.t+delay; // Historical saves start the clock on their next world tick.
    shortenRegrowTimer(n,s.t);
    if(n.regrowAt>s.t||playerBlocksRegrowth(s,shore,n)||buildingBlocksRegrowth(s,shore,n))continue;
    n.left=n.max;delete n.regrowAt;
  }
}
function regrowthTimers(nodes:Node[]){
  const entries=nodes.filter(n=>n.regrowAt!==undefined).map(n=>[n.id,n.regrowAt]);
  return entries.length?{regrowth:Object.fromEntries(entries)}:{};
}
function applyRegrowth(nodes:Node[],raw:unknown,t:number){
  if(raw===undefined)return true;
  if(!record(raw)||Object.keys(raw).length>nodes.length)return false;
  const byID=new Map(nodes.map(n=>[n.id,n]));
  for(const [id,at] of Object.entries(raw)){
    const n=byID.get(id),delay=n?regrowDelay(n):0;
    if(!n||n.left!==0||!delay||!finite(at,delay,t+regrowSavedLimit(n)))return false;
    n.regrowAt=at;
  }
  return true;
}
function gatherPlan(s:State){
  if(j6On(s))return refused('Redescends au sol pour récolter.');
  if(atSea(s))return refused('Il faut être à terre pour récolter.');
  const n=reach(s);
  if(!n)return refused(obstructedHarvest(s)?harvestObstruction:'Approche une branche, un amas de pierre ou une touffe de fibres.');
  return planSelectedResourceGather(s,n);
}
export function gather(s:State):Result{
  invalidateLocalSupply(s);
  return applySelectedResourceGather(s,gatherPlan(s));
}
export function craft(s:State):Result{
  invalidateLocalSupply(s);
  if(atSea(s))return refused('Il faut être à terre pour fabriquer.');
  if(s.axe)return refused('Tu possèdes déjà une hache de silex.');
  if(!pay(s,toolsCost))return refused('Hache : '+costText(toolsCost));
  s.axe=true;return accepted('Hache de silex fabriquée. Les branches cèdent plus vite.');
}
const berryRecoveryFull=(s:State)=>s.player.stamina>=100&&s.meal>=55;
export function eat(s:State,aboard=atSea(s)):Result{
  invalidateLocalSupply(s);
  if(aboard)return refused('Rejoins une grève pour te restaurer.');
  if(!s.bag.baies)return refused('Aucune baie dans le sac.');
  if(berryRecoveryFull(s))return refused('Déjà rassasié et en forme');
  s.bag.baies--;s.meal=55;s.player.stamina=Math.min(100,s.player.stamina+22);
  return accepted('Baie mangée. Ton endurance revient plus vite pendant un moment.');
}

/** At the reception station only, material can go straight from a delivered basket into a nearby build. */
export function constructionFromCable(s:State,kind:Build,p:P):number{
  const c=s.cable,cost=costs[kind];
  if(!cost||c?.phase!=='reception'||s.bag.pierre>=cost.pierre||!canHandleCable(s))return 0;
  const r=worldCableRoute(s).receiver;
  if(dist(r,s.player)>CABLE_STATION_RANGE||dist(r,p)>3.5)return 0;
  return Math.min(c.load,cost.pierre-s.bag.pierre);
}

function constructionPayment(s:State,kind:Build,p:P,allowCrate:boolean){
  const fromCable=constructionFromCable(s,kind,p);
  const fromBag={...costs[kind],pierre:costs[kind].pierre-fromCable};
  const fromCrate=empty();
  const site=allowCrate&&legacyBuildingShore(p)===s.region?s.buildings.find(b=>
    b.kind==='casier'&&legacyBuildingShore(b)===s.region&&b.crate&&dist(s.player,b)<=3.5&&dist(p,b)<=3.5&&(b.support?crateAccess(s,b,true):crateWallClear(s,b))):undefined;
  if(site?.crate)for(const k of crateResources){
    fromCrate[k]=Math.min(site.crate[k],Math.max(0,fromBag[k]-s.bag[k]));
    fromBag[k]-=fromCrate[k];
  }
  return {fromCable,fromBag,fromCrate,site};
}
/** Read only: same source selection as canPlace/place, never reserves or pays. */
export function constructionShortfall(s:State,kind:Build,p:P,allowCrate:boolean){
 const {fromBag}=constructionPayment(s,kind,p,allowCrate);
 return Object.fromEntries(resources.map(k=>[k,Math.max(0,fromBag[k]-s.bag[k])])) as Bag;
}
export function constructionCrateText(s:State,kind:Build,p:P){
  return costText(constructionPayment(s,kind,p,true).fromCrate);
}

// Assises de Mur.glb, à partir de son pivot au sol (+X le long du mur).
const WALL_POSTS=[[-1.266,.134],[1.254,.134]] as const;
const WALL_POST_DEPTH=.22, WALL_SEATING_MARGIN=.15;
export type ConstructionFailureCause='elevated'|'sea'|'surface'|'support'|'capability'|'range'|'protected'|'terrain'|'collision'|'access'|'wall-foot'|'ferrure'|'limit'|'stock'|'player'|'unknown';
export type ConstructionFailure={cause:ConstructionFailureCause;why:string;point?:P;buildingId?:string;nodeId?:string;floorId?:string;foot?:{ground:number;delta:number};runner?:{index:number;area:number;bands:number;halves:number[];polygon:P[]}};
export type ConstructionPaymentFacts={fromBag:Bag;fromCrate:Bag;fromCable:number;crateId?:string;shortfall:Bag};
export type ConstructionRegrowthWarning={id:string;kind:Resource;point:P};
export type ConstructionInspection={result:Result;failure?:ConstructionFailure;payment?:ConstructionPaymentFacts;feet?:FerrureFoot[];regrowth:ConstructionRegrowthWarning[]};
type PlacementObservation=Omit<ConstructionInspection,'result'|'regrowth'>;
type FailureDetail=Omit<ConstructionFailure,'cause'|'why'>;
function observedRefusal(o:PlacementObservation|undefined,cause:ConstructionFailureCause,why:string,detail?:FailureDetail):Result{
  if(o)o.failure={cause,why,...detail};return refused(why);
}
function wallPostsContact(s:State,p:P,a:number,h=constructionGround(s,p.x,p.z),failed?:(detail:FailureDetail)=>void){
  const axis=frame(p,range(a,-100,100));
  return WALL_POSTS.every(([x,z])=>{
    const offset=axis.normal(x,z),point={x:p.x+offset.x,z:p.z+offset.z},ground=constructionGround(s,point.x,point.z);
    const valid=ground>0&&h-ground<=WALL_POST_DEPTH+WALL_SEATING_MARGIN;
    if(!valid)failed?.({point,foot:{ground,delta:h-ground}});return valid;
  });
}
function windowGroundValid(s:State,b:Building){
  const h=constructionGround(s,b.x,b.z),corners=[[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]]
    .map(([x,z])=>constructionGround(s,b.x+x,b.z+z));
  return Math.min(h,...corners)>=.36&&Math.max(h,...corners)-Math.min(h,...corners)<=.67&&wallPostsContact(s,b,b.a,h);
}

export type FerrureFoot=P&{ground:number;delta:number;length:number;normal:{x:number;y:number;z:number}};
/** The native posts stay where they were. A vertical metal extension ends at the actual dry
 * ground; its small articulated plate follows the sampled, locally planar ground normal.
 * No terrain, walking surface, footprint, wind or combat rule changes with this variant. */
export function ferrureSupports(s:State,p:P,a:number,failed?:(detail:FailureDetail)=>void):Result&{feet:FerrureFoot[]}{
  const feet:FerrureFoot[]=[];
  const fail=(why:string,detail?:FailureDetail)=>{if(detail)failed?.(detail);return {...refused(why),feet};};
  if(!Number.isFinite(p.x+p.z+a))return fail('Assise invalide.');
  const h=constructionGround(s,p.x,p.z),axis=frame(p,range(a,-100,100));
  // Repeat the immutable native ground footprint here: the v9 reader can recheck an installed
  // wall without pretending to place it again (player, occupancy and paid materials have changed).
  const corners=[[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]].map(([x,z])=>constructionGround(s,p.x+x,p.z+z));
  if(![h,...corners].every(Number.isFinite)||Math.min(h,...corners)<.36)return fail('Les sabots demandent un sol sec.');
  if(Math.max(h,...corners)-Math.min(h,...corners)>.67)return fail('Terrain trop incliné');
  for(const [x,z] of WALL_POSTS){
    const offset=axis.normal(x,z),px=p.x+offset.x,pz=p.z+offset.z;
    const ground=(dx:number,dz:number)=>constructionGround(s,px+dx,pz+dz);
    const y=ground(0,0),gx=(ground(.09,0)-ground(-.09,0))/.18,gz=(ground(0,.09)-ground(0,-.09))/.18;
    const norm=Math.hypot(gx,1,gz),delta=h-y;
    if(!Number.isFinite(y+gx+gz)||delta>.85+1e-8||delta<-.25-1e-8)return fail('La course du sabot ne suffit pas.',{point:{x:px,z:pz},foot:{ground:y,delta}});
    if(Math.hypot(gx,gz)>1.55)return fail('Le rocher est trop raide pour le sabot.',{point:{x:px,z:pz},foot:{ground:y,delta}});
    // Pad corners follow the same horizontal yaw as the wall, then the articulated plate follows
    // this local plane. Checking the horizontal footprint is conservative for an inclined plate.
    for(const dx of [-.09,0,.09])for(const dz of [-.09,0,.09]){
      const r=axis.normal(dx,dz),sample=ground(r.x,r.z);
      if(!Number.isFinite(sample)||sample<.36)return fail('Un sabot serait dans l’eau.',{point:{x:px+r.x,z:pz+r.z}});
      if(Math.abs(sample-y-gx*r.x-gz*r.z)>.035)return fail('Le sabot ne peut pas porter sur cette surface.',{point:{x:px+r.x,z:pz+r.z}});
    }
    feet.push({x:px,z:pz,ground:y,delta,length:Math.max(0,delta-WALL_POST_DEPTH),normal:{x:-gx/norm,y:1/norm,z:-gz/norm}});
  }
  if(!feet.some(f=>f.delta>WALL_POST_DEPTH+WALL_SEATING_MARGIN))return fail('Aucun sabot nécessaire ici.');
  return {...accepted('Les deux sabots portent sur le sol sec.'),feet};
}

/** The opening choice puts a free, non-solid sail over the exact refuge
 * anchor without using paid placement (even if a deck was built first).
 * Only this quest-owned, most recent exact roof may coexist with supported floors.
 */
function isQuestSailRoof(s:State,b:Building){
  return s.choice==='toit'&&b.kind==='toit'&&!b.roofPaid&&b.x===s.shelter.x&&b.z===s.shelter.z&&b.a===0&&
    !s.buildings.some(o=>o.kind==='toit'&&o.x===b.x&&o.z===b.z&&o.a===0&&Number(o.id.slice(5))>Number(b.id.slice(5)));
}
function bearingPairConflicts(s:State,a:Building,b:Building){
  if(a===b||a.support?.floors.includes(b.id)||b.support?.floors.includes(a.id))return false;
  // A quest sail is overhead, has no native horizontal obstacle and cannot
  // be blocked by a player's earlier construction. Other roofs are unchanged.
  if(isQuestSailRoof(s,a)||isQuestSailRoof(s,b))return false;
  return canopyConflict(a,b,(x,z)=>constructionGround(s,x,z))??conflit(a,b)??dist(a,b)<(a.kind===b.kind?1.7:1.04);
}
// J2 native LAB: one grounded 060 kit and one optional matching ramp.
const J2_DECK=rectangle(-J2.half,J2.half,-J2.half,J2.half);
const J3_DECK=rectangle(-J2.half,J2.half,-J2.half,J3.offset+J2.half);
const j2Deck=(k:J2Kit)=>k.extension?J3_DECK:J2_DECK;
const J2_RAMP=rectangle(-J2.rampHalf,J2.rampHalf,J2.toe,J2.portal);
const J2_ACCESS=rectangle(-J2.rampHalf,J2.rampHalf,J2.toe-.40,J2.portal);
const j2Ground=(s:State)=>(x:number,z:number)=>constructionGround(s,x,z);
const j2Cache=new WeakMap<J2Kit,Platform>();
function j2Plan(s:State,k:J2Kit){
  let p=j2Cache.get(k);
  if(!p){const r=planPlatform(k,j2Ground(s));if(!r.ok)return;p=r.platform;j2Cache.set(k,p);}
  return p;
}
const j3Cache=new WeakMap<J2Kit,ExtensionPlatform>();
function j3Plan(s:State,k:J2Kit){
  if(!k.extension)return;
  let e=j3Cache.get(k);
  if(!e){const p=j2Plan(s,k);if(!p)return;const r=planExtension(p,j2Ground(s));if(!r.ok)return;e=r.platform;j3Cache.set(k,e);}
  return e;
}
function j2Parts(s:State){return s.j2?.kits.reduce((n,k)=>n+1+Number(!!k.ramp)+Number(!!k.extension),0)??0;}
/** Paid cap includes each persisted logical J6 member, not its physical segments. */
function paidConstructionCount(s:State){return s.buildings.length+j2Parts(s)+(s.j6?.references.reduce((n,r)=>n+r.members.length,0)??0);}
/** LAB-only reverse guard. Re-use the codec validation, never invent old heights. */
function j6ProspectiveValid(s:State){return s.j6===undefined||!!validateJ6NativeRecord(s,s.j6);}
function j2Reserved(k:J2Kit,p:P,r:number){
  const q=frame(k,-k.a).local(p);
  return occupied(j2Deck(k),q,r)||occupied(J2_ACCESS,q,r);
}
/** Both creation orders share the same authored envelopes. The low deck,
 * future ramp and dry toe approach reserve standing clearance; no circle
 * guessed from an unrelated piece's center. */
function j2Envelope(k:P&{a:number,extension?:{id:string}}){
  const r=PLAYER_CLEARANCE;
  return [rectWorld(k,[-J2.half-r,J2.half+r,-J2.half-r,J2.half+r+(k.extension?J3.offset:0)]),
    rectWorld(k,[-J2.rampHalf-r,J2.rampHalf+r,J2.toe-.40-r,J2.portal+r])];
}
function j2BuildingConflict(k:P&{a:number,extension?:{id:string}},b:Pick<Building,'kind'|'x'|'z'|'a'|'angleSol'>){
  return j2Envelope(k).some(p=>constructionEnvelope(b).some(q=>polygonsOverlap(p,q)));
}
function j2Protected(s:State,p:P,ignore?:J2Kit){
  return legacyBuildingShore(p)!=='home'||dist(p,s.chart.docks.home.land)<4.4||dist(p,s.shelter)<4||
    dist(p,s.ruins)<3||dist(p,s.rack)<3||
    s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,p)<1.17)||
    !!s.j2?.kits.some(k=>k!==ignore&&j2Reserved(k,p,.4));
}
function j2ValidPlan(s:State,k:J2Kit,observe?:ElevationFailureSink){
  const obstruction=s.buildings.find(b=>j2BuildingConflict(k,b));if(obstruction){const why='Laisse le palier et son accès dégagés.';observe?.({cause:'access',why,buildingId:obstruction.id});return {ok:false as const,why};}
  const ground=j2Ground(s),protectedArea=(x:number,z:number)=>j2Protected(s,{x,z},k);
  const r=planPlatform(k,ground,{protectedArea},observe);
  if(r.ok&&k.extension){
    if(!k.ramp)return {ok:false as const,why:'Rampe mère requise.'};
    const child=planExtension(r.platform,ground,{protectedArea},observe);if(!child.ok)return child;
  }
  return r;
}
const J2_COST={kit:{bois:7,pierre:3,planche:2,corde:1},ramp:{bois:3,pierre:0,planche:0,corde:1}} as const;
type J2Part=keyof typeof J2_COST;
type J2Preview=Result&{platform?:Platform};
export function j2CostText(kind:J2Part){
  const c=J2_COST[kind];return [c.bois&&materialQuantity('bois',c.bois),c.pierre&&materialQuantity('pierre',c.pierre),c.planche&&materialQuantity('planche',c.planche),c.corde&&materialQuantity('corde',c.corde)].filter(Boolean).join(', ');
}
function j2CanPay(s:State,kind:J2Part,refund=false){
  if(!s.atelier?.bench2)return false;
  const c=J2_COST[kind],a=s.atelier,b=s.bag;
  return refund?(b.bois+c.bois<=MATERIAL_LIMIT&&b.pierre+c.pierre<=MATERIAL_LIMIT&&a.planche+c.planche<=99&&a.corde+c.corde<=99):
    (b.bois>=c.bois&&b.pierre>=c.pierre&&a.planche>=c.planche&&a.corde>=c.corde);
}
function j2Payment(s:State,kind:J2Part,refund=false){
  if(!j2CanPay(s,kind,refund))return false;
  const c=J2_COST[kind],a=s.atelier!,b=s.bag,d=refund?1:-1;
  b.bois+=d*c.bois;b.pierre+=d*c.pierre;a.planche+=d*c.planche;a.corde+=d*c.corde;return true;
}
export function previewJ2Kit(s:State,pose:P&{a:number},observe?:ElevationFailureSink):J2Preview{
  const no=(cause:ElevationFailure['cause'],why:string)=>{observe?.({cause,why});return refused(why);};
  if(atSea(s)||s.region!=='home'||s.j2?.on||j6On(s)||dist(s.player,pose)>9||!Number.isFinite(pose.x+pose.z+pose.a)||Math.abs(pose.a)>100)return no('authority','Assise J2 sur le Rivage requise.');
  const k:J2Kit={id:'pose-'+(s.serial+1),x:pose.x,z:pose.z,a:pose.a};
  const physical=planPlatform(k,j2Ground(s),{},observe);if(!physical.ok)return refused(physical.why);
  const platform=physical.platform,fail=(cause:ElevationFailure['cause'],why:string,point?:P)=>{observe?.({cause,why,...(point?{point}:{})});return {...refused(why),platform};};
  if(paidConstructionCount(s)>=100)return fail('limit','Limite de construction atteinte');
  const plan=j2ValidPlan(s,k,observe);if(!plan.ok)return {...refused(plan.why),platform};
  const probe:State={...s,j2:{kits:[...(s.j2?.kits??[]),k]}};
  if(probe.j2!.kits.some(o=>o!==k&&!j2ValidPlan(probe,o).ok))return fail('access','Laisse chaque accès dégagé.');
  if(!j6ProspectiveValid({...probe,serial:s.serial+1}))return fail('access','Laisse les ouvrages J6 et leurs accès dégagés.');
  if(lastCrateApproachLost(s,probe,k,6))return fail('access','Laisse un accès praticable au casier.');
  if(occupied(J2_DECK,frame(k,-k.a).local(s.player),PLAYER_CLEARANCE))return fail('player','Quitte le palier.',{x:s.player.x,z:s.player.z});
  if(!j2CanPay(s,'kit'))return fail('stock','Établi II et matériaux requis.');
  return {...accepted('Assise sur quatre pilotis.'),platform};
}
export function placeJ2Kit(s:State,pose:P&{a:number}):Result{
  invalidateLocalSupply(s);
  const check=previewJ2Kit(s,pose);if(!check.ok||!check.platform)return check;
  if(!j2Payment(s,'kit'))return refused('Établi II et matériaux requis.');
  const k:J2Kit={id:'pose-'+ ++s.serial,x:pose.x,z:pose.z,a:pose.a};
  (s.j2??={kits:[]}).kits.push(k);j2Cache.set(k,check.platform);return accepted('Palier et quatre pilotis posés.');
}
export function previewJ2Ramp(s:State,id:string,observe?:ElevationFailureSink):J2Preview{
  const k=s.j2?.kits.find(k=>k.id===id);
  if(!k||k.ramp||s.region!=='home'||atSea(s)||s.j2?.on||j6On(s)||dist(s.player,k)>3.5||paidConstructionCount(s)>=100){const why='Rampe indisponible.';observe?.({cause:'authority',why});return refused(why);}
  const plan=j2ValidPlan(s,k,observe);if(!plan.ok)return refused(plan.why);
  const platform=plan.platform,fail=(cause:ElevationFailure['cause'],why:string,point?:P)=>{observe?.({cause,why,...(point?{point}:{})});return {...refused(why),platform};};
  if(occupied(J2_RAMP,frame(k,-k.a).local(s.player),PLAYER_CLEARANCE))return fail('player','Quitte la rampe.',{x:s.player.x,z:s.player.z});
  const prospective:State={...s,j2:{kits:s.j2!.kits.map(o=>o===k?{...o,ramp:true}:o)}};
  if(!j6ProspectiveValid(prospective))return fail('access','Laisse les ouvrages J6 et leurs accès dégagés.');
  if(lastCrateApproachLost(s,prospective,k,6))return fail('access','Laisse un accès praticable au casier.');
  if(!j2CanPay(s,'ramp'))return fail('stock','Matériaux requis.');
  return {...accepted('Rampe prête à relier.'),platform};
}

/** Same preview, no payment and no route marker on a rejected platform. */
export function inspectJ2Kit(s:State,p:P&{a:number}){
 let failure:ElevationFailure|undefined;const result=previewJ2Kit(s,p,d=>{failure??=d;});
 return {result,...(failure?{failure}:{}),ramp:undefined};
}
export function inspectJ2Ramp(s:State,id:string){
 let failure:ElevationFailure|undefined;const result=previewJ2Ramp(s,id,d=>{failure??=d;});
 const p=result.ok?result.platform?.pose:undefined;
 return {result,...(failure?{failure}:{}),...(p?{ramp:{foot:worldPoint(p,0,J2.toe),top:worldPoint(p,0,J2.portal),exit:worldPoint(p,0,J2.toe-.4)}}:{})};
}
export function attachJ2Ramp(s:State,id:string):Result{
  invalidateLocalSupply(s);
  const check=previewJ2Ramp(s,id);if(!check.ok)return check;
  const k=s.j2!.kits.find(k=>k.id===id)!;
  if(!j2Payment(s,'ramp'))return refused('Matériaux requis.');
  k.ramp=true;return accepted('Rampe reliée au palier.');
}
export function canRemoveJ2(s:State,id:string,part:J2Part):Result{
  const k=s.j2?.kits.find(k=>k.id===id);
  if(!k||k.extension||s.region!=='home'||atSea(s)||j6On(s)||dist(s.player,k)>3.5||s.j2?.on?.id===id||
    (part==='kit'?!!k.ramp:part!=='ramp'||!k.ramp))return refused('Ouvrage occupé ou dépendant.');
  return j2CanPay(s,part,true)?accepted('Démontage possible.'):refused('Stock plein.');
}
export function removeJ2(s:State,id:string,part:J2Part):Result{
  invalidateLocalSupply(s);
  const check=canRemoveJ2(s,id,part);if(!check.ok)return check;
  const k=s.j2!.kits.find(k=>k.id===id)!;
  if(!j2Payment(s,part,true))return refused('Stock plein.');
  if(part==='ramp')delete k.ramp;
  else {s.j2!.kits=s.j2!.kits.filter(o=>o!==k);if(!s.j2!.kits.length)delete s.j2;}
  return accepted('Ouvrage démonté.');
}
/** Native isolated LAB only: no catalogue action or render binding yet. */
export function previewJ3Extension(s:State,id:string,observe?:ElevationFailureSink):J2Preview{
  const no=(why:string)=>{observe?.({cause:'authority',why});return refused(why);};
  const k=s.j2?.kits.find(k=>k.id===id);
  if(!k||!k.ramp||k.extension||s.region!=='home'||atSea(s)||s.j2?.on||j6On(s)||
    dist(s.player,k)>3.5||paidConstructionCount(s)>=100)return no('Extension indisponible.');
  const parent=j2Plan(s,k);if(!parent)return no('Palier parent invalide.');
  const physical=planExtension(parent,j2Ground(s),{},observe);if(!physical.ok)return refused(physical.why);
  const platform=physical.platform,fail=(cause:ElevationFailure['cause'],why:string,point?:P)=>{observe?.({cause,why,...(point?{point}:{})});return {...refused(why),platform};};
  if(dist(s.player,platform.pose)>3.5)return fail('authority','Approche du prolongement.');
  const extended={...k,extension:{id:'pose-'+(s.serial+1)}};
  const probe:State={...s,j2:{kits:s.j2!.kits.map(o=>o===k?extended:o)}};
  const valid=j2ValidPlan(probe,extended,observe);if(!valid.ok)return {...refused(valid.why),platform};
  if(probe.j2!.kits.some(o=>o!==extended&&!j2ValidPlan(probe,o).ok))return fail('access','Laisse chaque accès dégagé.');
  if(!j6ProspectiveValid({...probe,serial:s.serial+1}))return fail('access','Laisse les ouvrages J6 et leurs accès dégagés.');
  if(lastCrateApproachLost(s,probe,platform.pose,6))return fail('access','Laisse un accès praticable au casier.');
  if(occupied(j2Deck(extended),frame(k,-k.a).local(s.player),PLAYER_CLEARANCE))return fail('player','Quitte le palier.',{x:s.player.x,z:s.player.z});
  if(!j2CanPay(s,'kit'))return fail('stock','Établi II et matériaux requis.');
  return {...accepted('Extension sur quatre pilotis.'),platform};
}

export function inspectJ3Extension(s:State,id:string){
 let failure:ElevationFailure|undefined;const result=previewJ3Extension(s,id,d=>{failure??=d;});
 const k=result.ok?s.j2?.kits.find(k=>k.id===id):undefined;
 return {result,...(failure?{failure}:{}),...(k&&result.platform?{connection:{point:worldPoint(k,0,J3.seam),height:result.platform.top},ramp:{foot:worldPoint(k,0,J2.toe),top:worldPoint(k,0,J2.portal),exit:worldPoint(k,0,J2.toe-.4)}}:{})};
}
export function attachJ3Extension(s:State,id:string):Result{
  invalidateLocalSupply(s);
  const check=previewJ3Extension(s,id);if(!check.ok||!check.platform)return check;
  const k=s.j2!.kits.find(k=>k.id===id)!;
  if(!j2Payment(s,'kit'))return refused('Matériaux requis.');
  k.extension={id:'pose-'+ ++s.serial};j3Cache.set(k,check.platform as ExtensionPlatform);
  return accepted('Extension reliée au palier.');
}
export function canRemoveJ3Extension(s:State,id:string):Result{
  const k=s.j2?.kits.find(k=>k.id===id);
  if(!k?.extension||s.region!=='home'||atSea(s)||s.j2?.on||j6On(s)||dist(s.player,k)>3.5||
    dist(s.player,worldPoint(k,0,J3.offset))>3.5||
    occupied(j2Deck(k),frame(k,-k.a).local(s.player),PLAYER_CLEARANCE))return refused('Ouvrage occupé ou inaccessible.');
  return j2CanPay(s,'kit',true)?accepted('Démontage possible.'):refused('Stock plein.');
}
export function removeJ3Extension(s:State,id:string):Result{
  invalidateLocalSupply(s);
  const check=canRemoveJ3Extension(s,id);if(!check.ok)return check;
  const k=s.j2!.kits.find(k=>k.id===id)!;
  if(!j2Payment(s,'kit',true))return refused('Stock plein.');
  delete k.extension;j3Cache.delete(k);
  return accepted('Extension démontée.');
}
function legacyPlayerFootHeight(s:State){
  const on=s.j2?.on,k=s.j2?.kits.find(k=>k.id===on?.id);
  const p=k&&j2Plan(s,k);
  const e=k&&j3Plan(s,k);
  return (on&&p?(e?terraceHeight(p,e,{...s.player,surface:on.part},j2Ground(s)):
    on.part!=='extension'?footHeight(p,{...s.player,surface:on.part},j2Ground(s)):undefined):undefined)??walkingHeight(s,s.player.x,s.player.z);
}
export function readJ6OccupiedSupport(s:State){
 const on=j6On(s);if(!on||s.region!=='home'||atSea(s)||s.j2?.on)return;
 const e=getJ6Runtime(s)?.find(e=>e.refId===on.refId);if(!e)return;const w={x:s.player.x,z:s.player.z,surfaceId:on.surfaceId};
 const y=e.motion.height(w);if(y===undefined||!Number.isFinite(y))return;
 return Object.freeze({refId:on.refId,surfaceId:on.surfaceId,y});
}
export function playerFootHeight(s:State){return j6On(s)?readJ6OccupiedSupport(s)?.y??NaN:legacyPlayerFootHeight(s);}
/** Read-only visual sole support for the exact occupied native J2/J3 kit.
 * Uses the authored top/ramp footprint, not the narrower actor-centre domain.
 * Outside that footprint the caller keeps its historical terrain callback.
 * Never a gameplay height, and never raises a player or any other entity. */
export type VisualFootPlane=Readonly<{height:number;slopeX:number;slopeZ:number}>;
export type VisualFootSupport=((x:number,z:number)=>number|undefined)&Readonly<{part:'ramp'|'deck'|'extension'|'j6';planeAt:(x:number,z:number)=>VisualFootPlane|undefined}>;
export function visualFootSupport(s:State):VisualFootSupport|undefined{
  const j6=j6On(s);
  if(j6){
    const entry=getJ6Runtime(s)?.find(e=>e.refId===j6.refId);if(!entry||!readJ6OccupiedSupport(s))return;
    const plan=entry.motion.plan,on=j6.surfaceId;
    const adjacent=new Set(plan.portals.filter(p=>p.from===on||p.to===on).map(p=>p.from===on?p.to:p.from));adjacent.add(on);
    const surfaces=plan.surfaces.filter(p=>adjacent.has(p.id)).sort((a,b)=>a.id===on?-1:b.id===on?1:0);
    const planeAt=(x:number,z:number):VisualFootPlane|undefined=>{
     if(!Number.isFinite(x+z)||j6On(s)!==j6||getJ6Runtime(s)?.find(e=>e.refId===j6.refId)!==entry)return;
     const q=j6LocalPoint(plan.pose,x,z);
     const surface=surfaces.find(v=>q.x>=v.bounds.xMin&&q.x<=v.bounds.xMax&&q.z>=v.bounds.zMin&&q.z<=v.bounds.zMax);return surface?{height:surface.y,slopeX:0,slopeZ:0}:undefined;
    };
    return Object.assign((x:number,z:number)=>planeAt(x,z)?.height,{part:'j6' as const,planeAt});
  }
  const on=s.j2?.on;if(!on||s.region!=='home'||atSea(s))return;
  const k=s.j2!.kits.find(k=>k.id===on.id&&k.ramp);if(!k)return;
  const p=j2Plan(s,k),e=j3Plan(s,k);if(!p||k.extension&&!e)return;
  const ground=j2Ground(s),part=on.part;
  const height=e?terraceHeight(p,e,{...s.player,surface:part},ground):part==='extension'?undefined:footHeight(p,{...s.player,surface:part},ground);
  if(height===undefined)return;
  const axis=frame(p.pose,-p.pose.a),extension=k.extension?.id,last=e?J3.offset+J2.half:J2.half;
  const uphill=axis.normal(0,1),slope=J2.rise/J2.rampLength;
  const planeAt=(x:number,z:number):VisualFootPlane|undefined=>{
    // An obsolete frame/owner must not lift a sole after leaving the support.
    if(!Number.isFinite(x+z)||s.j2?.on!==on||on.part!==part||s.region!=='home'||atSea(s)||
       !s.j2.kits.includes(k)||!k.ramp||k.extension?.id!==extension)return;
    const q=axis.local({x,z});
    if(Math.abs(q.x)<=J2.half&&q.z>=-J2.half&&q.z<=last)return {height:p.top,slopeX:0,slopeZ:0};
    if(Math.abs(q.x)<=J2.rampHalf&&q.z>=J2.toe&&q.z<=J2.portal)return {height:p.datum+(q.z-J2.toe)*slope,slopeX:uphill.x*slope,slopeZ:uphill.z*slope};
  };
  return Object.assign((x:number,z:number)=>planeAt(x,z)?.height,{part,planeAt});
}
function j2PlayerMove(s:State,target:P):boolean{
  const state=s.j2!,on=state.on;
  const ground=j2Ground(s),from=s.player,dx=target.x-from.x,dz=target.z-from.z;
  let selected=on;
  for(const k of state.kits){
    if(on&&on.id!==k.id)continue;
    if(!on&&dist(k,from)>3.5&&dist(k,target)>3.5)continue;
    const q=frame(k,-k.a),a=q.local(from),b=q.local(target),deck=j2Deck(k);
    if(!on&&!occupied(deck,a,PLAYER_CLEARANCE)&&!occupied(deck,b,PLAYER_CLEARANCE)&&
      !sweep(deck,a,b,PLAYER_CLEARANCE)&&(!k.ramp||(!occupied(J2_RAMP,a,PLAYER_CLEARANCE)&&
      !occupied(J2_RAMP,b,PLAYER_CLEARANCE)&&!sweep(J2_RAMP,a,b,PLAYER_CLEARANCE))))continue;
    if(!k.ramp){
      if(occupied(deck,b,PLAYER_CLEARANCE)||sweep(deck,a,b,PLAYER_CLEARANCE))return false;
      continue;
    }
    const p=j2Plan(s,k);if(!p)return false;
    const surface=on?.part??'ground',e=j3Plan(s,k);
    if(k.extension&&!e||!e&&surface==='extension')return false;
    const r=e?advanceTerrace(p,e,{...from,surface},dx,dz,ground):advancePlatform(p,{...from,surface:surface as 'ground'|'deck'|'ramp'},dx,dz,ground);
    if(r.blocked)return false;
    if(r.walker.surface!=='ground')selected={id:k.id,part:r.walker.surface};
    else if(on)selected=undefined;
  }
  if(!selected&&!on&&!terrainWalkable(s,from,target))return false;
  if(selected)state.on=selected;else delete state.on;
  return true;
}
function canPlaceGeometry(s:State,kind:Build,p:P&{angleSol?:number},a:number,metalFeet=false,placementSurface:PlacementSurface={kind:'ground'},observation?:PlacementObservation):Result{
  const no=(cause:ConstructionFailureCause,why:string,detail?:FailureDetail)=>observedRefusal(observation,cause,why,detail);
  if(j6On(s))return no('elevated','Redescends au sol pour construire.');
  if(atSea(s))return no('sea','Accoste avant de construire.');
  if(!Number.isFinite(a)||!placementSurface||!['ground','floor'].includes(placementSurface.kind))return no('surface','Surface ou orientation invalide.');
  let supportDetail:FailureDetail|undefined;
  const support=placementSurface.kind==='floor'?supportFor(kind,{...p,a:range(a,-100,100)},s.buildings,(x,z)=>constructionGround(s,x,z),placementSurface.ids,observation?d=>{supportDetail=d;}:undefined):null;
  if(support&&!support.ok)return no('support',support.why,supportDetail);
  if(support&&legacyBuildingShore(p)!==s.region)return no('support','Choisis un appui sur cette rive.');
  if(support?.ok){
    const floor=s.buildings.find(b=>b.id===support.ids[0])!;
    if(!floor.floorBearing&&floorContains(floor,s.player))return no('support','Quitte le plancher avant de l’activer.',{floorId:floor.id});
    const blocked=floorActivationBlocker(s,floor);
    if(blocked)return no('support',blocked,{floorId:floor.id});
    const proposed={...p,id:'preview',kind,a:range(a,-100,100),support:{floors:support.ids}};
    if(!crateAccess(s,proposed,false,floor))return no('access','Laisse un accès praticable au casier.',{floorId:floor.id});
  }
  if(metalFeet&&kind!=='mur')return no('capability','Les sabots de cette tranche sont réservés au mur.');
  if(kind!=='jardin'&&kind!=='scierie'&&kind!=='etabli'&&kind!=='feu'&&kind!=='mur'&&kind!=='porte'&&kind!=='fenetre'&&kind!=='toit'&&kind!=='casier'&&kind!=='caillebotis'&&kind!=='auvent')return no('unknown','Ouvrage inconnu.');
  if(!Number.isFinite(p.x+p.z)||dist(s.player,p)>9)return no('range','Terrain hors de portée');
  if(kind==='casier'&&s.buildings.some(b=>b.kind==='casier'&&legacyBuildingShore(b)===legacyBuildingShore(p)))
    return no('limit','Tu as déjà un casier sur cette rive.');
  const local=islandToLocal(s.seed,'shoal',p);
  if(dansChantierCite(s.seed,local.x,local.z)&&!(s.cite?.ouvrage==='terrasses'&&dansJardinsCite(s.seed,local.x,local.z)))
    return no('protected','Laisse libres le chantier et le quai haut.');
  const h=constructionGround(s,p.x,p.z);
  const ground=(x:number,z:number)=>constructionGround(s,x,z);
  if(kind==='auvent'){
    if(!s.atelier?.bench2)return no('capability','Apprends ce plan à l’Établi II.');
    if(!canopyGroundValid({...p,a},ground))return no('terrain','Les quatre pieds, le socle et le passage de travail demandent un sol sec et presque plat.');
    if(!canopyCiteAllowed(s.seed,{...p,a},s.cite?.ouvrage))return no('protected','Laisse libres le chantier et le quai haut.');
    const pose={...p,a};
    if((!s.choice||s.sailCarried)&&legacyBuildingShore(p)==='home'&&canopyConflict({...pose,kind:'auvent'},{...s.shelter,a:0,kind:'toit'},ground))
      return no('protected','Laisse libre la future voile du refuge.');
    const hitPost=CANOPY_POST_CENTRES.find(q=>insideSolid(s,canopyPoint(pose,q.x,q.z),Math.SQRT2*.16));
    if(hitPost)return no('collision','Un pied de l’auvent rencontre un obstacle.',{point:canopyPoint(pose,hitPost.x,hitPost.z)});
    const from=canopyPoint(pose,0,2.1),target=canopyPoint(pose,0,.39);
    if(insideSolid(s,target,PLAYER_CLEARANCE)||solidHit(s,from,target,PLAYER_CLEARANCE))
      return no('access','Laisse libre le passage de travail.');
    let last=from;
    for(let i=1,n=Math.ceil(dist(from,target)/TERRAIN_PROBE);i<=n;i++){
      const q=canopyPoint(pose,0,2.1+( .39-2.1)*i/n);
      if(!terrainWalkable(s,last,q))return no('access','Le passage de travail doit rester praticable.');last=q;
    }
  }
  if(p.angleSol!==undefined&&(kind!=='caillebotis'||!Number.isInteger(p.angleSol)||p.angleSol<40||p.angleSol>140))return no('surface','Angle de sol invalide.');
  const piece={...p,kind,a:range(a,-100,100)};
  // Unlike the legacy square probe, stations follow their actual oriented
  // envelope. Sample the perimeter (including the side midpoints); the centre
  // is already included in the unchanged terrain relief and dry checks.
  const station=kind==='jardin'||kind==='scierie';
  const outline=station||kind==='caillebotis'?contour(piece):null;
  const samples=outline?station?outline.flatMap((q,i)=>{
    const next=outline[(i+1)%outline.length];return [q,{x:(q.x+next.x)/2,z:(q.z+next.z)/2}];
  }):outline:[[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]].map(([x,z])=>({x:p.x+x,z:p.z+z}));
  const corners=samples.map(q=>constructionGround(s,q.x,q.z));
  if(Math.min(h,...corners)<.36)return no('terrain','Sol trop près de l’eau');
  if(Math.max(h,...corners)-Math.min(h,...corners)>.67)return no('terrain','Terrain trop incliné');
  if(kind==='etabli'&&!support?.ok){const seat=planBenchAssises({x:p.x,z:p.z,a},h,(x,z)=>constructionGround(s,x,z));if(!seat.ok)return no('support',seat.why);}
  if(kind==='caillebotis'){
    if(!s.atelier?.bench2)return no('capability','Apprends ce plan à l’Établi II.');
    const checks=corners;
    if(Math.min(...checks)<.36||Math.max(...checks.map(y=>Math.abs(y-h)))>.15)return no('terrain','Le caillebotis demande un sol presque plat.');
    const deck=s.buildings.find(b=>b.kind==='caillebotis'&&conflit(piece,b));if(deck)return no('collision','Laisse chaque caillebotis dégagé.',{buildingId:deck.id});
    if(deckRockConflict(s,piece))return no('collision','Rocher sur l’emplacement.');
  }
  if((kind==='porte'||kind==='fenetre')&&!workshopNear(s))return no('capability',workshopPartitionReason(s)||'Établi à proximité requis.');
  if(paroi(kind)){
    let detail:FailureDetail|undefined;
    if(metalFeet){const supported=ferrureSupports(s,p,a,d=>{detail=d;});if(!supported.ok)return no('ferrure',supported.why,detail);if(observation)observation.feet=supported.feet;}
    else if(!wallPostsContact(s,p,a,h,d=>{detail=d;}))return no('wall-foot','Un pied du mur ne touche pas le sol',detail);
  }
  if(paidConstructionCount(s)>=100)return no('limit','Limite de construction atteinte');
  const j2Conflict=s.j2?.kits.find(k=>j2BuildingConflict(k,piece));if(j2Conflict)return no('access','Laisse le palier et son accès dégagés.',{buildingId:j2Conflict.id});
  const obstruction=s.buildings.find(b=>!(support?.ok&&(support.ids.includes(b.id)||isQuestSailRoof(s,b)))&&(canopyConflict(piece,b,ground)??conflit(piece,b)??(dist(p,b)<(b.kind===kind?1.7:1.04)&&
    !((b.kind==='feu'&&kind==='toit')||(b.kind==='toit'&&kind==='feu')))));
  if(obstruction)return no('collision','Emplacement occupé',{buildingId:obstruction.id});
  const swing=s.buildings.find(b=>doorLeafConflict(piece,b));if(swing)return no('access','Laisse libre le battant de la porte.',{buildingId:swing.id});
  if(s.veillemerPonton&&s.region==='shoal'&&dist(p,pontoonChart(s).docks.shoal.land)<3.35)
    return no('access','Laisse la sortie du ponton de l’Aulnaie dégagée.');
  if(paroi(kind)&&dist(p,s.player)<.9)return no('player','Tu te tiens sur l’emplacement');
  const bodies=kind==='auvent'?CANOPY_POSTS:buildingFootprint(kind)?[buildingFootprint(kind)!]:[];
  const footprint=bodies.length?buildingFrame(p,kind,range(a,-100,100)):null;
  const blocks=(q:P,r=PLAYER_CLEARANCE)=>!!footprint&&bodies.some(body=>occupied(body,footprint.local(q),r));
  if(blocks(s.player))
    return no('player','Tu te tiens sur l’emplacement');
  if(footprint&&s.region==='shoal'&&s.shoalVisited){
    // Reserve the actual command and one native walking line on the future
    // or lowered service deck, including its short approaches. Not the whole
    // terrace: decorative floors and free plots outside this line remain legal.
    const site=aiguillesService(s.seed),bridge=site.bridge,toWorld=(q:P)=>islandToWorld(s.seed,'shoal',q);
    const from=toWorld({x:bridge.x-bridge.width/2-1,z:bridge.z});
    const to=toWorld({x:bridge.x+bridge.width/2+.5,z:bridge.z});
    // Clearance .29 m also encloses the authored lever base (±.20 m in X/Z).
    if(blocks(toWorld(site.leverModel))||blocks(from)||blocks(to)||
      bodies.some(body=>sweep(body,footprint.local(from),footprint.local(to),PLAYER_CLEARANCE)))
      return no('protected','Laisse libres le levier et le passage de service des Aiguilles.');
  }
  if(paroi(kind)&&(s.region==='shoal'||navigationUnlocked(s))&&dist(p,s.chart.docks[s.region].land)<3.35)
    return no('access','Garde la cale dégagée.');
  if(s.region==='shoal'&&s.shoalVisited){
    const site=worldPatelleSite(s);
    if(dist(p,site.origin)<2.1||dist(p,site.relic)<1.9||kind==='auvent'&&CANOPY_POST_CENTRES.some(q=>{const v=canopyPoint({...p,a},q.x,q.z);return dist(v,site.origin)<2.1+.23||dist(v,site.relic)<1.9+.23;}))return no('protected','Laisse la crête et son vestige dégagés.');
  }
  const linkedCounterweight=s.carrelet?.state;
  if(footprint&&linkedCounterweight&&s.region==='shoal'){
    const site=counterweightSite(s);
    if(site&&blocks(worldP(s,site.lever)))
      return no('access','Laisse l’accès au levier du carrelet.');
    if(linkedCounterweight.block.place==='ground'&&
      blocks(worldP(s,linkedCounterweight.block.at),.4))
      return no('access','Laisse l’accès au contrepoids.');
  }
  const dock=s.chart.docks[s.region];
  if(footprint&&dist(p,dock.land)<(kind==='auvent'?5.6:4.4)){
    // Only veto a placement that removes the last usable landing, not an entire waterfront.
    if(landingFoot(s,dock)&&!landingFoot(s,dock,q=>dist(p,q)<(kind==='auvent'?CANOPY_POST_RADIUS:2)&&blocks(q)))return no('access','Laisse un passage libre à la cale.');
  }
  if(footprint&&s.veillemerPonton&&s.region==='shoal'){
    const ponton=pontoonChart(s).docks.shoal;
    if(landingFoot(s,ponton)&&!landingFoot(s,ponton,q=>dist(p,q)<(kind==='auvent'?CANOPY_POST_RADIUS:2)&&blocks(q)))return no('access','Laisse un passage libre au ponton de l’Aulnaie.');
  }
  // The centre clearance alone misses a live pine intersecting the end of
  // a wall or the actual oriented furniture footprint. Keep the historical
  // minimum and canopy envelope, and reuse the native trunk radius/body.
  const trunk=nodesOn(s,s.region).find(n=>n.kind==='bois'&&solidRadius(n)>0&&(dist(n,p)<1.17||
    kind==='auvent'&&(()=>{const q=frame(p,-a).local(n);return Math.abs(q.x)<2.10+.64&&q.z>-1.90-.64&&q.z<2.10+.64;})()||
    !!footprint&&bodies.some(body=>occupied(body,footprint.local(n),solidRadius(n)))));if(trunk)return no('collision','Tronc sur l’emplacement',{nodeId:trunk.id,point:{x:trunk.x,z:trunk.z}});
  // Ordinary solid buildings must not occupy a still-active physical rock.
  // Reuse the walking footprint and radius; the destination-only check keeps
  // old overlapping saves readable and allows leaving that historic overlap.
  const rock=kind!=='auvent'&&footprint?nodesOn(s,s.region).find(n=>n.kind==='pierre'&&solidRadius(n)>0&&occupied(bodies[0],footprint.local(n),solidRadius(n))):undefined;
  if(rock)return no('collision','Rocher sur l’emplacement.',{nodeId:rock.id,point:{x:rock.x,z:rock.z}});
  // New doors must reserve their actual open leaf, just as they already do
  // against other construction. A clear closed hull is not sufficient.
  // The old record/door action remains readable and operable; only new poses
  // are checked. The existing 4 m regrowth blocker covers the full leaf.
  const leafObstacle=kind==='porte'&&footprint?nodesOn(s,s.region).find(n=>solidRadius(n)>0&&occupied(OPEN_DOOR[2],footprint.local(n),solidRadius(n))):undefined;
  if(leafObstacle)return no('access',leafObstacle.kind==='bois'?'Le battant rencontre un tronc.':'Le battant rencontre un rocher.',{nodeId:leafObstacle.id,point:{x:leafObstacle.x,z:leafObstacle.z}});
  return accepted('Emplacement valide');
}
function checkPlacement(s:State,kind:Build,p:P&{angleSol?:number},a:number,allowCrate:boolean,metalFeet:boolean,placementSurface:PlacementSurface,observation?:PlacementObservation):Result{
  const no=(cause:ConstructionFailureCause,why:string,detail?:FailureDetail)=>observedRefusal(observation,cause,why,detail);
  const check=canPlaceGeometry(s,kind,p,a,metalFeet,placementSurface,observation);if(!check.ok)return check;
  if((kind==='auvent'||buildingFootprint(kind))&&kind!=='casier'){
    const proposed:Building={id:'pose-'+(s.serial+1),kind,x:p.x,z:p.z,a:range(a,-100,100)};
    if(lastCrateApproachLost(s,{...s,buildings:[...s.buildings,proposed]},p,kind==='auvent'?6:5))return no('access','Laisse un accès praticable au casier.');
  }
  if(s.j6!==undefined){
    const support=placementSurface.kind==='floor'?{floors:[...placementSurface.ids]}:undefined;
    const proposed:Building={id:'pose-'+(s.serial+1),kind,x:p.x,z:p.z,a:range(a,-100,100),...(p.angleSol?{angleSol:p.angleSol}:{}),...(support?{support}:{}),...(kind==='toit'?{roofPaid:true as const}:{})};
    const buildings=s.buildings.map(b=>support?.floors[0]===b.id?{...b,floorBearing:true as const}:b);
    if(!j6ProspectiveValid({...s,serial:s.serial+1,buildings:[...buildings,proposed]}))return no('access','Laisse les ouvrages J6 et leurs accès dégagés.');
  }
  const {fromBag,fromCrate,fromCable,site}=constructionPayment(s,kind,p,allowCrate);
  if(observation)observation.payment={fromBag,fromCrate,fromCable,...(site?{crateId:site.id}:{}),shortfall:Object.fromEntries(resources.map(k=>[k,Math.max(0,fromBag[k]-s.bag[k])])) as Bag};
  if(resources.some(k=>s.bag[k]<fromBag[k]))return no('stock','Il faut '+costText(costs[kind]));
  return check;
}
export function canPlace(s:State,kind:Build,p:P&{angleSol?:number},a=0,allowCrate=false,metalFeet=false,placementSurface:PlacementSurface={kind:'ground'}):Result{
  return checkPlacement(s,kind,p,a,allowCrate,metalFeet,placementSurface);
}
/** Pure, same first refusal and payment calculation as canPlace. No new placement authority. */
export function inspectConstruction(s:State,kind:Build,p:P&{angleSol?:number},a=0,allowCrate=false,metalFeet=false,placementSurface:PlacementSurface={kind:'ground'}):ConstructionInspection{
  const observation:PlacementObservation={},result=checkPlacement(s,kind,p,a,allowCrate,metalFeet,placementSurface,observation);
  return {result,...observation,regrowth:result.ok?prospectiveRegrowth(s,p):[]};
}
export function place(s:State,kind:Build,p:P&{angleSol?:number},a:number,allowCrate=false,metalFeet=false,placementSurface:PlacementSurface={kind:'ground'}):Result{
  invalidateLocalSupply(s);
  if(!Number.isFinite(a))return refused('Orientation invalide.');
  const ret=canPlace(s,kind,p,a,allowCrate,metalFeet,placementSurface);if(!ret.ok)return ret;
  const {fromCable,fromBag,fromCrate,site}=constructionPayment(s,kind,p,allowCrate),c=s.cable;
  if(!pay(s,fromBag))return refused('Matériaux indisponibles.');
  if(site?.crate){
    for(const k of crateResources)site.crate[k]-=fromCrate[k];
    if(crateResources.some(k=>fromCrate[k]>0))moveEpochs.delete(site);
    if(!crateTotal(site.crate))delete site.crate;
  }
  if(fromCable&&c?.phase==='reception'){
    const load=c.load-fromCable;
    s.cable=load?{phase:'reception',load}:{phase:'retour',elapsed:0,braked:false};
  }
  const support=placementSurface.kind==='floor'?{floors:[...placementSurface.ids]}:undefined;
  if(support){s.buildings.find(b=>b.id===support.floors[0])!.floorBearing=true;floorIndexes.delete(s);}
  s.buildings.push({id:'pose-'+ ++s.serial,kind,...(support?{support}:{}),...(p.angleSol?{angleSol:p.angleSol}:{}),x:p.x,z:p.z,a:range(a,-100,100),...(kind==='toit'?{roofPaid:true as const}:{}),...(kind==='etabli'&&s.atelier?.bench2?{benchBasic:true as const}:{})});discover(s);

  const installed={...p,a},ground=(x:number,z:number)=>constructionGround(s,x,z);
  const linked=kind==='auvent'||kind==='scierie'?s.buildings.some(b=>kind==='auvent'?b.kind==='scierie'&&canopySocketFits(installed,b,ground):b.kind==='auvent'&&canopySocketFits(b,installed,ground)):false;
  const notice=kind==='feu'&&!hearthBurns(s,p)?'Foyer posé. Sous la pluie, abrite-le sous un toit.':
    ({auvent:linked?'Auvent de travail posé · scierie alignée à son emplacement.':'Auvent de travail posé · emplacement de scierie disponible.',caillebotis:'Caillebotis posé · réduit le froid humide sur les lattes.',casier:'Casier posé · Fabriquer → Camp pour ranger.',jardin:'Potager installé · Fabriquer → Camp pour semer.',scierie:linked?'Scierie alignée sous l’auvent · Fabriquer → Camp pour débiter.':'Scierie installée · Fabriquer → Camp pour débiter.',etabli:'Établi installé. Ouvre Fabriquer à proximité.',feu:'Le foyer est allumé.',mur:'Paroi de bois posée.',porte:'Porte installée. Approche-toi pour l’ouvrir.',fenetre:'Mur à fenêtre I posé. Ne se traverse pas.',toit:'L’abri coupe la pluie.'})[kind];
  return accepted(notice+(fromCable?' Pierres prises dans le bac.':'')+(costText(fromCrate)?' Appoint pris dans le casier.':''));
}
/** Short relocation: ordinary workbench, idle standalone sawmill or grounded Rivage crate. */
type MovePose=P&{a:number};
export type BuildingMovePlan=Readonly<{id:string;origin:Readonly<MovePose>;pose:Readonly<MovePose>;epoch:object}>;
export type BuildingMovePreview=Result&{pose?:MovePose;plan?:BuildingMovePlan;anchor?:JointAnchor;regrowth?:ConstructionRegrowthWarning[];releasedRegrowth?:ConstructionRegrowthWarning[]};
const MOVE_REACH=3.5;
// Ephemeral owner token, never serialized: an A→B→A move or a fresh loaded
// world must not revive an old confirmation, even when coordinates match.
const moveEpochs=new WeakMap<Building,object>();
// Sawmill plans are exact issued capabilities, not caller-recomposed poses.
const sawmillMovePlans=new WeakMap<BuildingMovePlan,{state:State;building:Building}>();
const crateMovePlans=new WeakMap<BuildingMovePlan,{state:State;building:Building;crate:Crate|undefined;stock:string|undefined;nav:NavigationState;died:number}>();
const CRATE_MOVE_APPROACHES=[[.9,0],[-.9,0],[0,.70],[0,-.70]] as const;
function crateMoveStockValid(b:Building){
  const c=b.crate;
  return c===undefined||!!c&&Object.keys(c).length===crateResources.length&&crateResources.every(k=>Number.isInteger(c[k])&&c[k]>=0&&c[k]<=CRATE_LIMIT)&&crateTotal(c)>0&&crateTotal(c)<=CRATE_LIMIT;
}
function crateFloorOverlap(s:State,p:MovePose){
  return s.buildings.some(b=>b.kind==='caillebotis'&&conflit({...p,kind:'casier'},b));
}
function moveEpoch(b:Building){
  let epoch=moveEpochs.get(b);
  if(!epoch){epoch=Object.freeze({});moveEpochs.set(b,epoch);}
  return epoch;
}
const movePose=(p:MovePose):MovePose=>({x:p.x,z:p.z,a:p.a});
function sawmillUnderCanopy(s:State,p:MovePose){
  return s.buildings.some(b=>b.kind==='auvent'&&legacyBuildingShore(b)==='home'&&
    constructionEnvelope({...p,kind:'scierie'}).some(q=>canopyAreas(b).some(c=>polygonsOverlap(q,c))));
}
function movableWorkshop(s:State,id:string):{check:Result;building?:Building}{
  if(j6On(s))return {check:refused('Redescends au sol avant de déplacer.')};
  if(atSea(s)||s.player.hp<=0)return {check:refused('Accoste ou reprends des forces avant de déplacer.')};
  const b=s.buildings.find(o=>o.id===id);
  if(!b||!/^pose-\d{1,7}$/.test(id)||Number(id.slice(5))<1||Number(id.slice(5))>s.serial||(b.kind!=='etabli'&&b.kind!=='scierie'&&b.kind!=='casier'))
    return {check:refused('Seul un établi construit peut être déplacé.')};
  if(b.kind==='casier'){
    if(s.region!=='home'||s.j2?.on||legacyBuildingShore(s.player)!=='home'||legacyBuildingShore(b)!=='home'||b.support||b.floorBearing||crateFloorOverlap(s,b)||
       s.buildings.some(f=>f.floorBearing&&floorContains(f,s.player)))return {check:refused('Déplacement de casier au sol du Rivage uniquement.')};
    if(b.improved||b.windowShutters!==undefined||!crateMoveStockValid(b)||s.buildings.filter(o=>o.id===id).length!==1)return {check:refused('Casier ou stock invalide.')};
    if(dist(b,s.chart.docks.home.land)<3.35)return {check:refused('Laisse le casier de la cale en place.')};
    if(!localSupplyApproach(s,b,CRATE_MOVE_APPROACHES))return {check:refused('Approche le casier par un accès court libre.')};
  }
  if(b.floorBearing||b.support||b.angleSol!==undefined||b.kind!=='casier'&&b.crate||b.batch||b.kind==='etabli'&&b.improved||b.braced||b.roofPaid||b.doorOpen)
    return {check:refused('Cet ouvrage reste lié à son installation.')};
  if(b.kind==='scierie'){
    if(s.region!=='home'||s.j2?.on||legacyBuildingShore(b)!=='home')return {check:refused('Déplacement de scierie au sol du Rivage uniquement.')};
    if(sawmillUnderCanopy(s,b))return {check:refused('Laisse la scierie sous auvent en place.')};
    if(occupied(buildingFootprint('scierie')!,buildingFrame(b,b.kind,b.a).local(s.player),PLAYER_CLEARANCE))return {check:refused('Quitte la scierie avant de la déplacer.')};
  }
  if(legacyBuildingShore(b)!==s.region||dist(s.player,b)>MOVE_REACH)
    return {check:refused(b.kind==='casier'?'Approche-toi du casier à moins de 3,5 m.':b.kind==='scierie'?'Approche-toi de ta scierie à moins de 3,5 m.':'Approche-toi de ton établi à moins de 3,5 m.')};
  const partition=stationPartitionReason(s,b);if(partition)return {check:refused(partition)};
  // A built counterweight anchor depends on nearby building positions. Do not
  // relocate a workshop on the Goulet while this linked system is present.
  if(s.region==='shoal'&&s.carrelet)return {check:refused('Laisse les ouvrages du carrelet en place.')};
  return {check:accepted(b.kind==='casier'?'Casier déplaçable':b.kind==='scierie'?'Scierie déplaçable':'Établi déplaçable'),building:b};
}
export function buildingMoveEligibility(s:State,id:string):Result{return movableWorkshop(s,id).check;}
function moveView(s:State,b:Building):State{return {...s,buildings:s.buildings.filter(other=>other!==b)};}
function validMovePose(s:State,b:Building,q:MovePose):Result{
  if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z)||!Number.isFinite(q.a)||q.a < -100||q.a > 100)
    return refused('Pose invalide.');
  if(legacyBuildingShore(q)!==s.region||dist(s.player,q)>MOVE_REACH||dist(b,q)>MOVE_REACH)
    return refused(b.kind==='casier'?'Déplace le casier sur cette rive, à moins de 3,5 m.':b.kind==='scierie'?'Déplace la scierie sur cette rive, à moins de 3,5 m.':'Déplace l’établi sur cette rive, à moins de 3,5 m.');
  return accepted('Dans la zone de déplacement');
}
function checkBuildingMove(s:State,b:Building,view:State,q:MovePose):Result{
  const valid=validMovePose(s,b,q);if(!valid.ok)return valid;
  const delta=q.a-b.a;
  if(dist(b,q)<1e-8&&Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<1e-8)return refused('La pose reste inchangée.');
  // The very same ground, collision, player and landing guards as paid placement.
  // Exclude only the source, with no transient mutation and no artificial budget.
  if(b.kind==='scierie'&&sawmillUnderCanopy(s,q))return refused('Déplace la scierie hors de l’auvent.');
  if(b.kind==='casier'){
    if(dist(q,s.chart.docks.home.land)<3.35)return refused('Laisse la cale dégagée.');
    if(crateFloorOverlap(view,q))return refused('Déplace le casier au sol, hors plancher.');
  }
  const geometry=canPlaceGeometry(view,b.kind,q,q.a);if(!geometry.ok)return geometry;
  // P1 supported storage must keep at least one native approach. Do not
  // worsen a legacy inaccessible site; check only the finished arrangement.
  const relocated={...b,...q},placed:State={...view,buildings:[...view.buildings,relocated]};
  if(b.kind==='casier'&&!localSupplyApproach(placed,relocated,CRATE_MOVE_APPROACHES))return refused('Laisse un accès court libre au casier déplacé.');
  const partition=stationPartitionReason(placed,relocated);if(partition)return refused(partition);
  if(!j6ProspectiveValid(placed))return refused('Laisse les ouvrages J6 et leurs accès dégagés.');
  if(lastCrateApproachLost(s,placed,q))return refused('Laisse un accès praticable au casier.');
  return geometry;
}
export function previewBuildingMove(s:State,id:string,p:P,a:number,linked=true):BuildingMovePreview{
  const {check,building:b}=movableWorkshop(s,id);if(!b)return check;
  const requested={x:p?.x,z:p?.z,a};
  const valid=validMovePose(s,b,requested);if(!valid.ok)return valid;
  const view=moveView(s,b);
  const resolved:JointResolution=linked?resolveJoint(view,b.kind,p,a):{pose:requested};
  const pose=movePose(resolved.pose);
  const result=checkBuildingMove(s,b,view,pose);
  const plan=result.ok?Object.freeze({id,origin:Object.freeze(movePose(b)),pose:Object.freeze(movePose(pose)),epoch:moveEpoch(b)}):undefined;
  if(plan&&b.kind==='scierie')sawmillMovePlans.set(plan,{state:s,building:b});
  if(plan&&b.kind==='casier')crateMovePlans.set(plan,{state:s,building:b,crate:b.crate,stock:JSON.stringify(b.crate),nav:s.nav,died:s.died});
  // Compare the actual original arrangement with the proposed destination.
  // The source is removed only in the read-only view; existing other blockers
  // and a move within the same exclusion radius must not promise a release.
  const shore=legacyBuildingShore(pose),regrowth:ConstructionRegrowthWarning[]=[],releasedRegrowth:ConstructionRegrowthWarning[]=[];
  if(result.ok&&(pose.x!==b.x||pose.z!==b.z))for(const n of nodesOn(s,shore)){
    if(!regenerates(s,n))continue;const was=structureBlocksRegrowth(b,shore,n),next=structureBlocksRegrowth(pose,shore,n);
    if(was===next||buildingBlocksRegrowth(view,shore,n))continue;
    (next?regrowth:releasedRegrowth).push({id:n.id,kind:n.kind,point:{x:n.x,z:n.z}});
  }
  return {...result,pose,anchor:resolved.anchor,...(plan?{plan,regrowth,releasedRegrowth}:{})};
}
export function commitBuildingMove(s:State,plan:BuildingMovePlan):Result{
  invalidateLocalSupply(s);
  if(!plan||!plan.origin||!plan.pose)return refused('Aucun déplacement préparé.');
  const cratePlan=crateMovePlans.get(plan);
  if(cratePlan?.state===s)crateMovePlans.delete(plan); // one-shot in the issuing world only
  const {check,building:b}=movableWorkshop(s,plan.id);if(!b)return check;
  if(b.kind==='scierie'){
    const issued=sawmillMovePlans.get(plan);
    if(issued?.state!==s||issued.building!==b)return refused('Reprends l’aperçu de la scierie.');
  }
  if(b.kind==='casier'&&(cratePlan?.state!==s||cratePlan.building!==b||cratePlan.crate!==b.crate||cratePlan.stock!==JSON.stringify(b.crate)||cratePlan.nav!==s.nav||cratePlan.died!==s.died))
    return refused('Reprends l’aperçu du casier : stock ou carnet changé.');
  if(!plan.epoch||moveEpochs.get(b)!==plan.epoch||b.x!==plan.origin.x||b.z!==plan.origin.z||b.a!==plan.origin.a)return refused(b.kind==='casier'?'Le casier a changé. Reprends l’aperçu.':'L’établi a déjà bougé ou le carnet a changé. Reprends l’aperçu.');
  const result=checkBuildingMove(s,b,moveView(s,b),plan.pose);if(!result.ok)return result;
  // Only the confirmed transform changes: same object and id, no refund,
  // no purchase, no serial increment, no player relocation and no new save fields.
  Object.assign(b,movePose(plan.pose));
  if(b.kind==='scierie')sawmillMovePlans.delete(plan);
  moveEpochs.set(b,Object.freeze({}));
  carreletSites.delete(s);
  return accepted(b.kind==='casier'?'Casier déplacé · stock conservé · aucun matériau consommé.':b.kind==='scierie'?'Scierie déplacée · aucun matériau consommé.':'Établi déplacé · aucun matériau consommé.');
}
// The sail itself is free; distinguish an existing fire sheltered by that roof from the next build.
export function sailRoofCoverage(s:State):'already'|'future'|'none'{
  const fires=s.buildings.filter(b=>b.kind==='feu'&&dist(b,s.shelter)<FIRE_COVER_RADIUS);
  if(fires.some(b=>!hearthSheltered(s,b)))return 'future';
  return fires.length?'already':'none';
}
export function sailRoofPreparation(s:State){
  const fireAtRefuge=sailRoofCoverage(s)!=='none';
  return {fireAtRefuge,missing:{
    bois:fireAtRefuge?0:Math.max(0,costs.feu.bois-s.bag.bois),
    pierre:fireAtRefuge?0:Math.max(0,costs.feu.pierre-s.bag.pierre)
  }};
}
export function choose(s:State,c:'toit'|'treuil'):Result{
  invalidateLocalSupply(s);
  if(s.j2?.on||j6On(s)||atSea(s)||s.region!=='home'||(c!=='toit'&&c!=='treuil'))return refused('La voile reste au treuil du premier rivage.');
  if(dist(s.player,s.rack)>4.4)return refused('Approche le vieux treuil sur la grève.');
  if(s.choice||s.sailCarried)return refused('La voile est déjà en service.');
  if(c==='toit'&&s.cargo!=='absent')return refused('La voile est déjà en service.');
  if(c==='toit'&&s.buildings.some(b=>historicalSailAtRefuge(s,b)))return refused('Une toile existe déjà au refuge.');
  if(s.j6!==undefined){
    const buildings=c==='toit'?[...s.buildings,{id:'pose-'+(s.serial+1),kind:'toit' as const,x:s.shelter.x,z:s.shelter.z,a:0}]:s.buildings;
    if(!j6ProspectiveValid({...s,choice:c,serial:s.serial+Number(c==='toit'),buildings}))return refused('Laisse les ouvrages J6 et leurs accès dégagés.');
  }
  s.choice=c;discover(s);
  if(c==='treuil'){s.cargo='enRoute';s.launchAt=s.t;return accepted('Le vent tire sur la voile. La caisse sera là dans douze secondes.');}
  s.sailCarried=true;
  return accepted('Toile emportée · tends-la au refuge pour protéger ton foyer de la pluie.');
}
function historicalSailAtRefuge(s:Pick<State,'shelter'>,b:Building){return b.kind==='toit'&&!b.roofPaid&&b.x===s.shelter.x&&b.z===s.shelter.z&&b.a===0;}
function validCarriedSail(s:Pick<State,'choice'|'cargo'|'sailCarried'|'buildings'|'shelter'>){return s.sailCarried===undefined||(s.sailCarried===true&&s.choice==='toit'&&s.cargo==='absent'&&!s.buildings.some(b=>historicalSailAtRefuge(s,b)));}
export function installSailBlocker(s:State):string|null{
  if(s.sailCarried!==true||!validCarriedSail(s))return 'Aucune toile à tendre.';
  if(s.j2?.on||j6On(s)||atSea(s)||s.region!=='home')return 'Reviens au refuge à pied.';
  if(dist(s.player,s.shelter)>4)return 'Approche le refuge sous roche.';
  if(solidHit(s,s.player,s.shelter,PLAYER_CLEARANCE))return 'Approche par l’entrée du refuge.';
  const n=Math.max(1,Math.ceil(dist(s.player,s.shelter)/.28));let from:P=s.player;
  for(let i=1;i<=n;i++){const f=i/n,to={x:s.player.x+(s.shelter.x-s.player.x)*f,z:s.player.z+(s.shelter.z-s.player.z)*f};if(!terrainWalkable(s,from,to))return 'Approche par l’entrée du refuge.';from=to;}
  if(s.buildings.length+j2Parts(s)>100)return 'Le camp est plein.';
  const roof:Building={id:'pose-'+(s.serial+1),kind:'toit',...s.shelter,a:0};
  // Newly built canopies reserve the refuge. A pre-guard canopy remains compatible
  // with the historical gratuitous sail exactly as in the old placement rule.
  if(!j6ProspectiveValid({...s,sailCarried:undefined,buildings:[...s.buildings,roof],serial:s.serial+1}))return 'Laisse les ouvrages J6 et leurs accès dégagés.';
  return null;
}
export function installSail(s:State):Result{
  invalidateLocalSupply(s);
  const why=installSailBlocker(s);if(why)return refused(why);
  s.buildings.push({id:'pose-'+ ++s.serial,kind:'toit',...s.shelter,a:0});delete s.sailCarried;discover(s);
  return accepted(sailRoofPreparation(s).fireAtRefuge
    ?'Toile tendue au refuge. Ton foyer est à l’abri de la pluie.'
    :'Toile tendue au refuge. Installe ton foyer dessous pour le garder au sec.');
}
function cargoCapacityReason(s:State):string|null{
  return (['bois','pierre','fibre'] as const).some(k=>s.bag[k]+WINCH_HAUL[k]>MATERIAL_LIMIT)
    ?'Libère de la place dans le sac. La caisse reste au quai.':null;
}
export function useCargo(s:State):Result{
  invalidateLocalSupply(s);
  if(j6On(s)||atSea(s)||s.region!=='home')return refused('La caisse est au quai du premier rivage.');
  if(s.cargo!=='livre'||dist(s.player,s.rack)>4.4)return refused('Aucune caisse à ouvrir ici.');
  const why=cargoCapacityReason(s);if(why)return refused(why);
  s.cargo='pris';
  for(const k of ['bois','pierre','fibre'] as const)s.bag[k]+=WINCH_HAUL[k];
  return accepted(`Caisse ouverte : +${WINCH_HAUL.bois} bois, +${materialQuantity('pierre',WINCH_HAUL.pierre)}, +${WINCH_HAUL.fibre} fibres.`);
}
export const FIRE_COVER_RADIUS=2.65;
export const REFUGE_FIRE_RADIUS=1.85, REFUGE_COVER_RADIUS=1.58;
// The refuge and the Goulet are farther apart than either protection radius.
function hearthSheltered(s:State,fire:P):boolean{
  return dist(s.shelter,fire)<REFUGE_FIRE_RADIUS||
    s.buildings.some(b=>b.kind==='toit'&&dist(b,fire)<FIRE_COVER_RADIUS);
}
/** State of a particular hearth, irrespective of how far away the player stands. */
export function hearthBurns(s:State,fire:P):boolean{
  return !isWet(s.t)||hearthSheltered(s,fire);
}
function naturallyCoveredAtRefuge(s:State):boolean{
  return s.region==='home'&&dist(s.shelter,s.player)<REFUGE_COVER_RADIUS;
}
function canopyShelters(b:Building,p:P){const q=frame(b,-b.a).local(p),[x0,x1,z0,z1]=CANOPY_COVER;return q.x>x0&&q.x<x1&&q.z>z0&&q.z<z1;}
export function warmth(s:State){
  if(atSea(s))return {covered:false,fire:false};
  const covered=s.buildings.some(b=>b.kind==='toit'&&dist(b,s.player)<2.45||b.kind==='auvent'&&!j6On(s)&&!s.j2?.on&&legacyBuildingShore(b)===s.region&&canopyShelters(b,s.player))||naturallyCoveredAtRefuge(s);
  const fire=s.buildings.some(b=>b.kind==='feu'&&dist(b,s.player)<5.4&&hearthBurns(s,b));
  return {covered,fire};
}
const OPEN_DOOR=[rectangle(-1.385,-1.11,-.195,.265),rectangle(1.11,1.385,-.195,.265),rectangle(-1.22,-1.03,-2.14,.12)];
// Exact difference of the open leaf and its own left hinge post: both
// rectangles share their edge; no clearance margin or new tolerance.
const OPEN_DOOR_FREE_LEAF=[rectangle(-1.22,-1.03,-2.14,-.195),rectangle(-1.11,-1.03,-.195,.12)];
function buildingFootprint(kind:Build){return paroi(kind)?WALL:furnitureBody(kind);}
function buildingBodies(b:Building){const body=buildingFootprint(b.kind);return b.kind==='auvent'?CANOPY_POSTS:b.kind==='porte'&&b.doorOpen?OPEN_DOOR:body?[body]:[];}
function buildingFrame(p:P,kind:Build,a:number){return frame(p,paroi(kind)?a:-a);}
/** Reserve the exact open leaf against either order of new construction.
 * Both leaves are checked when two doors meet. Actual posts are contained
 * in WALL, so checking both the closed hull and open leaf covers both states
 * without inventing a larger swing area. Historical records stay readable. */
function doorLeafConflict(a:Pick<Building,'kind'|'x'|'z'|'a'>,b:Pick<Building,'kind'|'x'|'z'|'a'>){
  const points=(p:typeof a,h:typeof WALL)=>{
    const axis=buildingFrame(p,p.kind,p.a);
    return h.edges.map(({a:[x,z]})=>{const q=axis.normal(x,z);return {x:p.x+q.x,z:p.z+q.z};});
  };
  const conflicts=(door:typeof a,other:typeof a)=>{
    if(door.kind!=='porte')return false;
    const body=buildingFootprint(other.kind);
    if(!body)return false;
    // The 5 mm overlap at a collinear shared endpoint belongs to the
    // permanent hinge post, not an obstruction of the moving leaf. For
    // parois only, test the precise leaf area outside its own post
    // (the two rectangles partition leaf minus post). Keep the original
    // full reservation for furniture.
    const leaf=points(door,OPEN_DOOR[2]);
    const leaves=paroi(other.kind)?OPEN_DOOR_FREE_LEAF.map(h=>points(door,h)):[leaf];
    return leaves.some(l=>polygonsOverlap(l,points(other,body)))||
      other.kind==='porte'&&leaves.some(l=>OPEN_DOOR_FREE_LEAF.some(h=>polygonsOverlap(l,points(other,h))));
  };
  return conflicts(a,b)||conflicts(b,a);
}
/** Same convex outline as the rendered deck, and same native physical radius
 * as walking. occupied uses strict positive penetration, not tangency. */
function deckRockConflict(s:State,p:Pick<Building,'kind'|'x'|'z'|'a'|'angleSol'>){
  const body=polygon(contour(p).map(q=>[q.x,q.z] as const));
  return nodesOn(s,s.region).some(n=>n.kind==='pierre'&&solidRadius(n)>0&&occupied(body,n,solidRadius(n)));
}
function insideSolid(s:State,p:P,r:number):boolean{
  for(const b of s.buildings){
    if(dist(b,p)<(b.kind==='auvent'?CANOPY_POST_RADIUS:b.kind==='porte'?3:2)&&buildingBodies(b).some(body=>occupied(body,buildingFrame(b,b.kind,b.a).local(p),r)))return true;
  }
  if(s.region!=='home')return false;
  if(s.j2?.kits.some(k=>{const q=frame(k,-k.a).local(p);return occupied(j2Deck(k),q,r)||!!k.ramp&&occupied(J2_RAMP,q,r);}))return true;
  return (dist(s.shelter,p)<5&&REFUGE.some(h=>occupied(h,frame(s.shelter).local(p),r)))||
    (dist(s.ruins,p)<2.7&&VESTIGES_BODIES.some(h=>occupied(h,frame(s.ruins).local(p),r)));
}
export function firstStormCold(s:State):boolean{
  return s.region==='home'&&!s.dawn&&!atSea(s)&&isWet(s.t)&&s.player.temp<=35;
}
/** A discovered rock shelter is useful even without a hearth, but never point through its solid back. */
export function homeColdRefuge(s:State):P|null{
  if(!firstStormCold(s)||!s.seen.includes('refuge'))return null;
  const {covered,fire}=warmth(s);
  const target=s.shelter,length=dist(s.player,target);
  if(covered||fire||length>11||solidHit(s,s.player,target,PLAYER_CLEARANCE))return null;
  // Bound route validation to the known local refuge; use the same substep as walking.
  const samples=Math.ceil(length/.28);
  let from:P=s.player;
  for(let i=1;i<=samples;i++){
    const t=i/samples;
    const to={x:s.player.x+(target.x-s.player.x)*t,z:s.player.z+(target.z-s.player.z)*t};
    if(!terrainWalkable(s,from,to))return null;
    from=to;
  }
  return target;
}
/** Give a cold survivor a local landmark, not a new task or an automatic trip. */
export function shoalColdHalt(s:State,following=false):P|null{
  if(s.region!=='shoal'||atSea(s)||(following?s.player.temp>=60:s.player.temp>35)||(!isWet(s.t)&&!isNight(s.t)))return null;
  const current=warmth(s);
  if(current.covered&&current.fire)return null;
  const candidates=s.buildings.filter(b=>b.kind==='toit'&&legacyBuildingShore(b)==='shoal'&&dist(b,s.player)<=28&&
    s.buildings.some(f=>f.kind==='feu'&&dist(b,f)<FIRE_COVER_RADIUS))
    .sort((a,b)=>dist(a,s.player)-dist(b,s.player));
  for(const roof of candidates){
    for(const [x,z] of [[0,0],[1.35,0],[-1.35,0],[0,1.35],[0,-1.35],[1.25,1.25],[-1.25,1.25],[1.25,-1.25],[-1.25,-1.25]]){
      const p={x:roof.x+x,z:roof.z+z};
      if(worldHeight(s.seed,p.x,p.z)<.36||insideSolid(s,p,PLAYER_CLEARANCE)||
        nodesOn(s,'shoal').some(n=>dist(n,p)<solidRadius(n)))continue;
      return p;
    }
  }
  return null;
}
const WALK_SPEED=4.7;
const TERRAIN_PROBE=WALK_SPEED/60, TERRAIN_RISE=.13+TERRAIN_PROBE*.60;
function terrainWalkable(s:State,from:P,p:P){
  if(walkingHeight(s,p.x,p.z)<.30)return false;
  const dx=p.x-from.x,dz=p.z-from.z,length=Math.hypot(dx,dz);
  if(length>1e-8){
    // Même pente dans le même sens à plein manche, à mi-course ou avec un pas subdivisé.
    // Prendre la pente dans le sens du pas conserve les traversées en biais sur une épaule.
    const d=TERRAIN_PROBE/length;
    const ahead=walkingHeight(s,from.x+dx*d,from.z+dz*d);
    if(Math.abs(ahead-walkingHeight(s,from.x,from.z))>TERRAIN_RISE)return false;
  }
  for(const n of nodesOn(s,s.region)){
    const r=solidRadius(n);
    if(r>0&&dist(n,p)<r&&dist(n,p)<=dist(n,from))return false;
  }
  return true;
}
function floorCiteAllowed(s:State,f:Building){
  const local=islandToLocal(s.seed,'shoal',f);
  const axis=frame(f,-f.a);
  // Toute l'emprise et son rayon de dégagement doivent rester dans les jardins
  // asséchés après la finale ; jamais sur le quai, la halle ou les ponts mobiles.
  const corners=[-.749-PLAYER_CLEARANCE,.749+PLAYER_CLEARANCE].flatMap(x=>[-.7335-PLAYER_CLEARANCE,.7335+PLAYER_CLEARANCE].map(z=>{
    const q=axis.normal(x,z);return {x:local.x+q.x,z:local.z+q.z};
  }));
  const [x0,x1,z0,z1]=CHANTIER,sign=s.seed%2===0?1:-1;
  const xs=corners.map(p=>p.x),zs=corners.map(p=>p.z*sign);
  const touches=Math.max(...xs)>=x0&&Math.min(...xs)<=x1&&Math.max(...zs)>=z0&&Math.min(...zs)<=z1;
  return !touches||s.cite?.ouvrage==='terrasses'&&corners.every(p=>dansJardinsCite(s.seed,p.x,p.z));
}
function floorActivationBlocker(s:State,f:Building):string|null{
  if(atSea(s)||legacyBuildingShore(f)!==s.region||!floorSurface(f,(x,z)=>constructionGround(s,x,z)))return 'Sol sec presque plat requis sur cette rive.';
  if(dist(f,s.chart.docks[s.region].land)<3.35)return 'Garde la cale dégagée.';
  if(!floorCiteAllowed(s,f))return 'Laisse libres le chantier et le quai haut.';
  const axis=frame(f,-f.a);
  if(nodesOn(s,s.region).some(n=>n.left>0&&n.kind==='bois'&&n.max>=5&&dist(f,n)<1.17))return 'Tronc sur le plancher.';
  if(deckRockConflict(s,f))return 'Rocher sur le plancher.';
  if(s.region==='shoal'&&s.shoalVisited){const site=worldPatelleSite(s);if(dist(f,site.origin)<2.1||dist(f,site.relic)<1.9)return 'Laisse la crête et son vestige dégagés.';}
  if(s.buildings.some(b=>bearingPairConflicts(s,f,b)))return 'Le plancher doit rester dégagé.';
  // Occupied scenery and approaches use the existing native collision hulls.
  for(const x of [-.70,0,.70])for(const z of [-.67,0,.67]){const n=axis.normal(x,z);if(insideSolid(s,{x:f.x+n.x,z:f.z+n.z},PLAYER_CLEARANCE))return 'Le plancher doit rester dégagé.';}
  return null;
}
function crateAccess(s:State,b:Building,fromPlayer:boolean,floor?:Building,reversibleDoors=false,extraRouteBlocked?:(from:P,to:P,height:(p:P)=>number)=>boolean):boolean{
  if(legacyBuildingShore(b)!==s.region||fromPlayer&&(j6On(s)||atSea(s)||dist(s.player,b)>3.5))return false;
  const axis=frame(b,-b.a);
  const point=(x:number,z:number)=>{const d=axis.normal(x,z);return {x:b.x+d.x,z:b.z+d.z};};
  const h=(p:P)=>floor&&floorContains(floor,p)?constructionGround(s,floor.x,floor.z)+SQUARE_WALK_SURFACE.y:walkingHeight(s,p.x,p.z);
  let j6Plans:AuthorityGeometry['plans']|undefined;
  if(fromPlayer&&s.region==='home'&&s.j6!==undefined){
    const valid=validateJ6NativeRecord(s,s.j6,g=>{j6Plans=g.plans;});
    if(!valid||!j6Plans)return false;
  }
  // For irreversible construction validation only, a native door may be in
  // either of its actual states. Check each door independently along THIS
  // straight approach; avoid an exponential search or treating doors as air.
  const doors=reversibleDoors?s.buildings.filter(o=>o.kind==='porte'&&dist(o,b)<5):[];
  const fixed=doors.length?{...s,buildings:s.buildings.filter(o=>!doors.includes(o))}:s;
  function doorPassable(door:Building,from:P,to:P){
    const axis=buildingFrame(door,door.kind,door.a),a=axis.local(from),z=axis.local(to);
    return [[WALL],OPEN_DOOR].some(bodies=>bodies.every(body=>
      !occupied(body,a,PLAYER_CLEARANCE)&&!occupied(body,z,PLAYER_CLEARANCE)&&!sweep(body,a,z,PLAYER_CLEARANCE)));
  }
  function route(from:P,to:P){
    if(j6Plans&&!checkJ6Route(j6Plans.map(p=>p.plan),from,to,h,TERRAIN_PROBE).clear)return false;
    if(insideSolid(fixed,to,PLAYER_CLEARANCE)||solidHit(fixed,from,to,PLAYER_CLEARANCE)||
      reversibleDoors&&(insideSolid(fixed,from,PLAYER_CLEARANCE)||doors.some(d=>!doorPassable(d,from,to))))return false;
    if(extraRouteBlocked?.(from,to,h))return false;
    const steps=Math.max(1,Math.ceil(dist(from,to)/TERRAIN_PROBE));
    let before=from;
    for(let i=1;i<=steps;i++){const p={x:from.x+(to.x-from.x)*i/steps,z:from.z+(to.z-from.z)*i/steps};
      if(h(p)<.30||Math.abs(h(p)-h(before))>TERRAIN_RISE||nodesOn(s,s.region).some(n=>solidRadius(n)>0&&dist(n,p)<solidRadius(n)+PLAYER_CLEARANCE))return false;
      before=p;
    }return true;
  }
  for(const [x,z,dx,dz] of [[.9,0,1,0],[-.9,0,-1,0],[0,.70,0,1],[0,-.70,0,-1]]){
    const target=point(x,z),from=fromPlayer?s.player:point(x+dx*.7,z+dz*.7);
    if(route(from,target))return true;
  }return false;
}
/** Do not worsen a previously inaccessible legacy arrangement. Existing
 * bytes remain readable and dismantling still restores access normally. */
function lastCrateApproachLost(before:State,after:State,p:P,radius=5){
  return before.buildings.some(crate=>crate.kind==='casier'&&crate.support&&legacyBuildingShore(crate)===before.region&&dist(crate,p)<radius&&
    crateAccess(before,crate,false,undefined,true)&&!crateAccess(after,crate,false,undefined,true));
}
export function setFloorBearing(s:State,id:string,active:boolean):Result{
  invalidateLocalSupply(s);
 const b=s.buildings.find(o=>o.id===id);
 if(!b||b.kind!=='caillebotis'||b.angleSol!==undefined||j6On(s)||atSea(s)||legacyBuildingShore(b)!==s.region||dist(s.player,b)>3.5)return refused('Approche du caillebotis carré.');
 if(active){if(b.floorBearing)return accepted('Plancher déjà porteur.');const why=floorActivationBlocker(s,b);if(why)return refused(why);if(floorContains(b,s.player))return refused('Quitte le plancher.');if(s.j6?.version===2&&!j6ProspectiveValid({...s,buildings:s.buildings.map(o=>o===b?{...o,floorBearing:true}:o)}))return refused('Laisse les accès J6 dégagés.');b.floorBearing=true;}
 else{if(supportDependents(id,s.buildings).length)return refused('Un casier repose sur ce plancher.');if(floorContains(b,s.player))return refused('Quitte le plancher.');const next={...b};delete next.floorBearing;if(s.j6?.version===2&&!j6ProspectiveValid({...s,buildings:s.buildings.map(o=>o===b?next:o)}))return refused('Laisse les accès J6 dégagés.');delete b.floorBearing;}
 floorIndexes.delete(s);
 return accepted(active?'Plancher porteur activé.':'Plancher déclassé.');
}
function landingFoot(s:State,dock:Dock,blocked?:(p:P)=>boolean):P|null{
  // A v1 wall on the old quay does not need to be removed or ignored.
  const dx=Math.sin(dock.departHeading),dz=Math.cos(dock.departHeading);
  for(const [across,inland] of [[0,0],[1.25,0],[-1.25,0],[0,1.3],[2.25,.25],[-2.25,.25],[0,2.4]]){
    const p={x:dock.land.x+dz*across-dx*inland,z:dock.land.z-dx*across-dz*inland};
    const h=constructionGround(s,p.x,p.z);
    if(h<.36||blocked?.(p)||insideSolid(s,p,PLAYER_CLEARANCE))continue;
    if(nodesOn(s,dock.island).some(n=>dist(n,p)<solidRadius(n)))continue;
    if([[-.4,0],[.4,0],[0,-.4],[0,.4]].every(([x,z])=>constructionGround(s,p.x+x,p.z+z)>=.30))return p;
  }
  return null;
}
const sailingPorts=(s:State):NavigationPorts=>({...terrainPorts(s.seed,dock=>!!landingFoot(s,dock)),
  isLand:p=>constructionGround(s,p.x,p.z)>0});
const nearMooring=(s:State)=>dist(s.player,mooringChart(s).docks[s.region].land)<=2.8;
const nearCale=(s:State)=>dist(s.player,s.chart.docks[s.region].land)<=2.8;
function pontoonChart(s:State):NavigationMap{
  const c=s.chart.centers.shoal;
  const local=(p:P):P=>({x:c.x+p.x,z:c.z+p.z});
  const land=local(PONTON_AULNAIE.land),berth=local(PONTON_AULNAIE.berth);
  const dock:Dock={island:'shoal',land,berth,departHeading:0,shoreArc:[]};
  const chart=sailingChart(s);
  return {...chart,docks:{...chart.docks,shoal:dock}};
}
function pontonChoiceBlocker(s:State):string|null{
  return landingFoot(s,pontoonChart(s).docks.shoal)?null:'Dégage la sortie du futur ponton (démonte un obstacle) ou choisis la passerelle.';
}
/** La prise au sol reste possible quand le geste principal de la cale est Rembarquer. */
export function canLiftQuayCounterweight(s:State):boolean{
  const block=s.carrelet?.state.block;
  return block?.place==='ground'&&canHandleCable(s)&&!s.aulnaieDocked&&nearCale(s)&&
    dist(s.player,worldP(s,block.at))<=COUNTERWEIGHT_FOOT_REACH&&counterweightSite(s)!==null;
}

/** Only promise cover that a survivor can reach directly from the actual landing spot.
 * The natural refuge/camp further inland remains useful but doesn't qualify as a quay repli. */
function hasQuayShelter(s:State,shore:IslandId):boolean{
  const local=s.region===shore?s:{...s,region:shore};
  const land=landingFoot(local,s.chart.docks[shore]);
  if(!land)return false;
  const radius=8, onShore=(b:Building)=>legacyBuildingShore(b)===shore;
  const fires=s.buildings.filter(b=>b.kind==='feu'&&onShore(b)&&dist(b,land)<=radius+5.4&&hearthBurns(s,b));
  for(const roof of s.buildings){
    if(roof.kind!=='toit'||!onShore(roof)||dist(roof,land)>radius+1.35)continue;
    const fire=fires.find(b=>dist(b,roof)<FIRE_COVER_RADIUS);
    if(!fire)continue;
    for(const [x,z] of [[0,0],[1.35,0],[-1.35,0],[0,1.35],[0,-1.35]]){
      const p={x:roof.x+x,z:roof.z+z},length=dist(p,land);
      // The sampled points are inside warmth()'s roof and heating radii.
      if(length>radius||worldHeight(s.seed,p.x,p.z)<.36||
        insideSolid(local,p,PLAYER_CLEARANCE)||solidHit(local,land,p,PLAYER_CLEARANCE))continue;
      let from=land,clear=true;const steps=Math.max(1,Math.ceil(length/.08));
      for(let i=1;i<=steps;i++){
        const to={x:land.x+(p.x-land.x)*i/steps,z:land.z+(p.z-land.z)*i/steps};
        if(!terrainWalkable(local,from,to)){clear=false;break;}
        from=to;
      }
      if(clear)return true;
    }
  }
  return false;
}

export function quayShelterAdvice(s:State):'prepare'|'prepared'|'arrival'|null{
  if(!navigationUnlocked(s)||s.nav.mode!=='moored'||s.nav.dock!==s.region||!nearCale(s))return null;
  if(s.region==='home'&&!s.shoalVisited)return hasQuayShelter(s,'home')?'prepared':'prepare';
  if(s.shoalVisited&&hasQuayShelter(s,s.region==='shoal'?'home':'shoal'))return 'arrival';
  return null;
}

const chillAt=(s:State,p:P,weather:Weather)=>.2+waterExposure(s.chart,p,weather)*3.9;
export function stepSeaThermalVitals(s:State,dt:number,chart:NavigationMap,pose:P,weather=seaWeather(s.t)){
  const cold=.2+waterExposure(chart,pose,weather)*3.9;
  // Sea chill matters on landing; it never sinks the only way back or heals a cold player.
  s.player.temp=Math.max(Math.min(s.player.temp,18),s.player.temp-dt*cold);
}
/** Indicative unbounded loss along the buoy line, holding the current weather and a steady oar. */
export function passagePreview(s:State){
  const weather=seaWeather(s.t);
  // Les deux cales affichent la même estimation, intégrée dans l'ordre historique.
  const leg=rivageGouletLeg('home');
  const estimate=(passage:Passage)=>{
    const points=rivageGouletLine(s.chart,leg,passage);
    let distance=0,cooling=0;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],length=dist(a,b),samples=Math.max(1,Math.ceil(length/2));
      distance+=length;
      for(let j=0;j<samples;j++){
        const f=(j+.5)/samples;
        cooling+=chillAt(s,{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f},weather)*length/(samples*4.45);
      }
    }
    return {distance,cooling};
  };
  return {large:estimate('large'),chenal:estimate('chenal'),recommended:(isWet(s.t)?'chenal':'large') as Passage};
}

export function choosePassage(s:State,passage:Passage):Result{
  invalidateLocalSupply(s);
  if(passage!=='large'&&passage!=='chenal')return refused('Passe inconnue.');
  if(!navigationUnlocked(s))return refused('Le canot sera accessible à la première aube.');
  if(atSea(s))return refused('Choisis la passe à la cale. Suis les bouées à la rame.');
  if(!nearMooring(s)||s.nav.mode!=='moored'||s.nav.dock!==s.region)return refused('Approche le canot à la cale.');
  s.passage=passage;
  return accepted(passage==='large'?'Passe du large : plus courte, aux embruns.':'Chenal sous le vent : un détour à l’abri du récif.');
}

/** En mer l'origine reste le dernier quai, pas le rivage le plus proche. */
export const currentRivageGouletLeg=(s:State)=>rivageGouletLeg(s.nav.mode==='sailing'?s.nav.lastDock:s.region);

function dockingAt(s:State){
  const cite=s.cite?.ouvrage==='ponton'?chartsCite(s).ponton:undefined;
  const aulnaie=s.veillemerPonton?pontoonChart(s):undefined;
  const dCite=cite?dist(s.player,cite.docks.shoal.berth):Infinity;
  const dAulnaie=aulnaie?dist(s.player,aulnaie.docks.shoal.berth):Infinity;
  const kind=dCite<3&&(dCite<=dAulnaie||dAulnaie>=4)?'cite':dAulnaie<4?'aulnaie':undefined;
  const local=kind==='cite'?cite:kind==='aulnaie'?aulnaie:undefined;
  return {kind,dock:local?.docks.shoal,trip:tryDock(local??sailingChart(s),sailingPorts(s),s.nav)};
}
// Garde de présentation : ne modifie ni la navigation ni la sauvegarde native.
export function pontonModelBlocker(s:State,ready:boolean):boolean{
  if(ready)return false;
  if(atSea(s)){const {kind,trip}=dockingAt(s);return !kind&&trip.ok&&trip.dock.island==='shoal';}
  return s.region==='shoal'&&!s.cite?.auPonton&&!s.aulnaieDocked&&footInteraction(s).kind==='boat'&&footActionReady(s,footInteraction(s));
}
// Retour d’interface éphémère, jamais enregistré dans un carnet.
const ROCK_HINT_DELAY=.35,shoreRockPress=new WeakMap<State,number>();
/** Guidage seulement : cette lecture ne pilote pas le canot ni l'accostage. */
export function voyageStatus(s:State):VoyageStatus{
  const sea=atSea(s),leg=currentRivageGouletLeg(s),{origin,destination,sign}=leg;
  const forward=(p:P)=>p.x*s.chart.forward.x+p.z*s.chart.forward.z;
  const nextBuoy=sea?rivageGouletBuoys(s.chart,leg,s.passage).find(p=>(forward(p)-forward(s.player))*sign>1.5):undefined;
  const atDock=sea?dockingAt(s):null,docking=atDock?.trip;
  const port=sea&&s.cite?.ouvrage==='ponton'&&s.player.x>s.chart.centers.shoal.x+35;
  const portTarget=atDock?.dock?.berth??(port?chartsCite(s).ponton.docks.shoal.berth:undefined);
  // The actual docking guard also allows cancelling a departure at its
  // origin. Warn only while moving towards that berth: normal outward
  // acceleration inside the same capture radius must retain the buoy guide.
  const originBerth=s.chart.docks[origin].berth;
  const returningFast=s.nav.mode==='sailing'&&!atDock?.kind&&docking?.ok===false&&docking.reason==='too-fast'&&
    dist(s.player,originBerth)<=BERTH_RANGE&&
    ((originBerth.x-s.player.x)*Math.sin(s.nav.heading)+(originBerth.z-s.player.z)*Math.cos(s.nav.heading))*s.nav.speed>0;
  const target=sea?(returningFast?originBerth:portTarget??nextBuoy??s.chart.docks[destination].berth):mooringChart(s).docks[s.region].land;
  const targetKind=!sea?'quai':nextBuoy&&!portTarget&&!returningFast?'balise':'mouillage';
  const action=!sea?(nearMooring(s)&&navigationUnlocked(s)?'embark':'none')
    : docking?.ok?(atDock?.kind||docking.dock.island!==origin?'dock':'return')
    : docking?.reason==='too-fast'&&(returningFast||dist(s.player,portTarget??s.chart.docks[destination].berth)<3)?'slow':'none';
  return {unlocked:navigationUnlocked(s),atSea:sea,passage:s.passage,target,targetKind,destination,action,
    ...(port?{pontonCite:true as const}:{}),...(sea&&action==='none'&&(shoreRockPress.get(s)??0)>=ROCK_HINT_DELAY?{rockAhead:true as const}:{}),exposure:sea?waterExposure(s.chart,s.player,seaWeather(s.t)):0,speed:boatPose(s).speed};
}

function sailAction(s:State):Result{
  if(!navigationUnlocked(s))return refused('Le canot sera accessible à la première aube.');
  if(s.j2?.on||j6On(s))return refused('Redescends du palier avant de rejoindre le canot.');
  if(s.nav.mode==='sailing'){
    const {trip,kind}=dockingAt(s);
    if(!trip.ok)return refused(trip.reason==='too-fast'?'Ralentis pour accoster.':
      trip.reason==='berth-closed'?'La cale est obstruée.':'Approche le mouillage avant d’accoster.');
    const land=landingFoot(s,trip.dock);
    if(!land)return refused('La cale est obstruée.');
    s.nav=trip.state;shoreRockPress.delete(s);
    if(s.cite?.ouvrage==='ponton')s.cite=kind==='cite'?{ouvrage:'ponton',auPonton:true}:{ouvrage:'ponton'};
    s.region=trip.dock.island;
    if(kind==='aulnaie')s.aulnaieDocked=true;else delete s.aulnaieDocked;
    Object.assign(s.player,land,{a:Math.atan2(-Math.sin(trip.dock.departHeading),-Math.cos(trip.dock.departHeading))});
    if(s.region==='shoal')s.shoalVisited=true;
    discover(s);
    return accepted(kind==='cite'?'Tu accostes au ponton de Duskvarn.':kind==='aulnaie'?'Tu accostes au ponton de l’Aulnaie.':s.region==='shoal'?'Tu accostes au Goulet noir.':'Tu accostes au premier rivage.');
  }
  if(s.carrelet&&!counterweightCanEmbark(s.carrelet.state))return refused('Pose le contrepoids avant de rembarquer.');
  if(s.nav.dock!==s.region)return refused('Le canot n’est pas à cette cale.');
  const atPonton=s.cite?.auPonton;
  const trip=launch(mooringChart(s),sailingPorts(s),s.nav,s.player);
  if(!trip.ok)return refused(trip.reason==='too-far'?'Approche la cale du canot.':'La cale est obstruée.');
  s.nav=trip.state;shoreRockPress.delete(s);delete s.aulnaieDocked;
  if(atPonton)s.cite={ouvrage:'ponton'};
  syncBoatPlayer(s);
  if(atPonton)return accepted('Tu largues l’amarre du ponton. Sors de la passe vers le large.');
  return accepted(s.passage==='large'?'En mer · passe du large.':'En mer · chenal sous le vent.');
}

function syncBoatPlayer(s:State){
  if(s.j2)delete s.j2.on;setJ6Occupation(s,undefined);
  const b=boatPose(s);
  Object.assign(s.player,{x:b.x,z:b.z,a:b.heading});
}
function solidHit(s:State,from:P,to:P,r:number,raised=true):Hit|undefined{
  let next:Hit|undefined;
  const length=dist(from,to);
  const earlier=(hit:Hit|undefined)=>hit&&(!next||hit.fraction<next.fraction);
  for(const b of s.buildings){
    if(dist(b,from)>(b.kind==='auvent'?CANOPY_POST_RADIUS:b.kind==='porte'?3:2)+length)continue;
    const f=buildingFrame(b,b.kind,b.a);
    for(const body of buildingBodies(b)){
    const hit=sweep(body,f.local(from),f.local(to),r);
    if(hit&&earlier(hit)){
      const n=f.normal(hit.nx,hit.nz);next={fraction:hit.fraction,nx:n.x,nz:n.z};
    }}
  }
  if(raised&&s.region==='home')for(const k of s.j2?.kits??[]){
    const f=frame(k,-k.a);
    for(const body of k.ramp?[j2Deck(k),J2_RAMP]:[j2Deck(k)]){
      const hit=sweep(body,f.local(from),f.local(to),r);
      if(hit&&earlier(hit)){const n=f.normal(hit.nx,hit.nz);next={fraction:hit.fraction,nx:n.x,nz:n.z};}
    }
  }
  if(s.region==='shoal'&&s.shoalVisited){
    const {origin}=worldPatelleSite(s);
    if(dist(origin,from)<1.8+length){
      const f=frame(origin),hit=sweep(PATELLE_FOOT,f.local(from),f.local(to),r);
      if(hit&&earlier(hit))next=hit;
    }
  }
  if(s.region==='home'&&dist(s.shelter,from)<5+length){
    const f=frame(s.shelter),a=f.local(from),b=f.local(to);
    for(const rock of REFUGE){const hit=sweep(rock,a,b,r);if(hit&&earlier(hit))next=hit;}
  }
  if(s.region==='home'&&dist(s.ruins,from)<2.7+length){
    const f=frame(s.ruins),a=f.local(from),b=f.local(to);
    for(const stone of VESTIGES_BODIES){const hit=sweep(stone,a,b,r);if(hit&&earlier(hit))next=hit;}
  }
  return next;
}
function move(s:State,entity:P,x:number,z:number){
  const n=Math.max(1,Math.ceil(Math.hypot(x,z)/.28)),r=entity===s.player?PLAYER_CLEARANCE:CREATURE_CLEARANCE;
  x/=n;z/=n;
  const tryMove=(dx:number,dz:number)=>{
    const target={x:entity.x+dx,z:entity.z+dz};
    const nativeJ6=entity===s.player&&s.region==='home'&&s.j6?.version===2,entries=nativeJ6?getJ6Runtime(s):undefined;
    if(nativeJ6&&!entries)return {pass:false,hit:undefined};
    const j6Near=!!entries&&(!!j6On(s)||entries.some(e=>nearJ6(e,entity,target)));
    if(j6Near&&s.j2?.on)return {pass:false,hit:undefined};
    const j2=entity===s.player&&s.region==='home'&&!!s.j2&&!j6Near;
    const hit=solidHit(s,entity,target,r,!j2),t=hit?.fraction??1;
    const next=t===1?target:{x:entity.x+dx*t,z:entity.z+dz*t};
    if(j6Near&&entries){
      const candidate=planJ6Motion(s,next,entries);if(!candidate||!j6MotionWritable(s,candidate.on))return {pass:false,hit};
      entity.x=candidate.point.x;entity.z=candidate.point.z;setJ6Occupation(s,candidate.on);return {pass:true,hit};
    }
    const pass=(entity!==s.player&&entity===s.enemy&&j6GroundBlocked(s,entity,next,CREATURE_CLEARANCE,J6_FEND_HEIGHT,true))?false:j2?j2PlayerMove(s,next):terrainWalkable(s,entity,next);
    if(pass){entity.x=next.x;entity.z=next.z;}
    return {pass,hit};
  };
  for(let i=0;i<n;i++){
    const {pass,hit}=tryMove(x,z);
    if(hit&&pass){
      // Projeter le reste sur la tangente locale, pas sur les axes du monde.
      const normal=Math.min(0,x*hit.nx+z*hit.nz),remain=1-hit.fraction;
      const dx=(x-normal*hit.nx)*remain,dz=(z-normal*hit.nz)*remain;
      if(Math.hypot(dx,dz)>1e-6)tryMove(dx,dz);
    }else if(!pass){
      if(x)tryMove(x,0);
      if(z)tryMove(0,z);
    }
  }
}
function wallBetween(s:State,from:P,to:P):Building|undefined{
  const reach=1.5+dist(from,to);
  for(const b of s.buildings){
    if((b.kind!=='mur'&&(b.kind!=='porte'||b.doorOpen))||dist(b,from)>reach)continue;
    const f=frame(b,b.a);
    if(lineBlocked(WALL,f.local(from),f.local(to)))return b;
  }
}
/** Only a nearby, unresolved charge is a current threat. */
export function nearbyCharge(s:State):Enemy|null{
  const e=s.enemy;
  return s.region==='home'&&!atSea(s)&&e&&!e.spent&&(e.phase==='alerte'||e.phase==='charge')&&dist(e,s.player)<=7?e:null;
}
/** Read the present line of contact, not a guarantee about the rest of the charge. */
export function chargeWallCover(s:State){
  const e=nearbyCharge(s);
  return !!(e&&wallBetween(s,e,s.player));
}
function stoneBetween(s:State,from:P,to:P){
  if(s.region!=='home')return false;
  const length=dist(from,to);
  if(dist(s.shelter,from)<4+length){
    const f=frame(s.shelter),a=f.local(from),b=f.local(to);
    if(REFUGE.some(h=>lineBlocked(h,a,b)))return true;
  }
  if(dist(s.ruins,from)>2.7+length)return false;
  const f=frame(s.ruins),a=f.local(from),b=f.local(to);
  return VESTIGES_BODIES.some(h=>lineBlocked(h,a,b));
}
function furnitureBetween(s:State,from:P,to:P):Building|undefined{
  const reach=1.3+dist(from,to);
  for(const b of s.buildings){
    const shape=furnitureBody(b.kind);
    if(!shape||dist(b,from)>reach)continue;
    const f=frame(b,-b.a);
    if(lineBlocked(shape,f.local(from),f.local(to)))return b;
  }
}
const PATELLE_FOOT=polygon([[-.77,-.7],[0,-1.05],[.77,-.7],[.88,0],[.67,.85],[0,1.08],[-.67,.85],[-.88,0]]);
const sitesPatelle=new WeakMap<NavigationMap,PatelleSite>();
export function worldPatelleSite(s:State):PatelleSite {
  const found=sitesPatelle.get(s.chart);
  if(found)return found;
  const site=createPatelleSite(s.seed);
  const placed={...site,origin:islandToWorld(s.seed,'shoal',site.origin),relic:islandToWorld(s.seed,'shoal',site.relic)};
  sitesPatelle.set(s.chart,placed);
  return placed;
}
function patelleOnLand(s:State){
  return s.region==='shoal'&&s.shoalVisited&&!atSea(s);
}
export function patelleNear(s:State){
  return patelleOnLand(s)&&s.patelle?.phase!=='vaincue'&&dist(worldPatelleSite(s).origin,s.player)<=PATELLE_TERRITORY;
}
export function patelleWatchDanger(s:State){
  if(!patelleNear(s))return false;
  const site=worldPatelleSite(s),phase=s.patelle?.phase;
  if(wallBetween(s,site.origin,s.player)||furnitureBetween(s,site.origin,s.player))return false;
  if(phase==='redressement'||phase==='souffle')return true;
  return dist(site.origin,s.player)<=PATELLE_TRIGGER_RANGE&&
    Math.cos(Math.atan2(s.player.x-site.origin.x,s.player.z-site.origin.z)-site.guardHeading)>=Math.cos(PATELLE_GUARD_HALF_ANGLE);
}
function patelleStep(s:State,dt:number){
  if(!patelleOnLand(s)&&!s.patelle)return;
  const site=worldPatelleSite(s),current=s.patelle??initialPatelle();
  const target=patelleNear(s)?s.player:null;
  if(!target&&(current.phase==='calme'||current.phase==='vaincue'))return;
  const blocked=!!target&&!!(wallBetween(s,site.origin,target)||furnitureBetween(s,site.origin,target));
  const next=advancePatelle(site,current,dt,{target,blocked});
  s.patelle=next.state;
  if(current.phase!=='redressement'&&next.state.phase==='redressement')
    s.condition='La Patelle se redresse. Écarte-toi sur le côté !';
  if(next.strike?.hit){
    s.player.hp-=14;
    s.patelleImpact=(s.patelleImpact??0)+1;
    s.condition='Le souffle de la Patelle te percute.';
  }
}
function attackPatelle(s:State):Result{
  const at=worldPatelleSite(s).origin,d=dist(s.player,at);
  if(patelleOnLand(s)&&s.patelle?.phase==='vaincue'&&d<=2.7)return refused('La Patelle est déjà vaincue.');
  if(!patelleNear(s))return refused('Il n’y a pas de combat ici.');
  if(d>2.7)return refused('Approche-toi de la Patelle.');
  if(s.fight>0||s.player.stamina<12)return refused('Reprends ton souffle avant de frapper.');
  s.fight=.60;s.player.stamina-=12;s.hit=.25;
  if(wallBetween(s,s.player,at)||furnitureBetween(s,s.player,at))return refused('Un obstacle intercepte le coup.');
  if(d>.7&&Math.cos(Math.atan2(at.x-s.player.x,at.z-s.player.z)-s.player.a)<.12)
    return refused('Oriente-toi vers la Patelle.');
  s.patelle=hurtPatelle(s.patelle??initialPatelle(),s.atelier?.lame?34:s.axe?23:9);
  return accepted(s.patelle.phase==='vaincue'?'La Patelle est vaincue.':'Ton coup heurte la Patelle.');
}
export function attack(s:State):Result{
  invalidateLocalSupply(s);
  if(!atSea(s)&&s.region==='shoal')return attackPatelle(s);
  if(atSea(s)||s.region!=='home')return refused('Il n’y a pas de combat ici.');
  if(s.fight>0||s.player.stamina<12)return refused('Reprends ton souffle avant de frapper.');
  s.fight=.60;s.player.stamina-=12;s.hit=.25;
  const e=s.enemy;
  if(!e||j6CombatDistance(s,e)>2.7){
    const site=activeLisiere(s),d=site?j6CombatDistance(s,site):Infinity;
    if(!site||d>2.7||(s.lisiere?.rest??0)>10)return refused('Coup dans le vide.');
    if(j6CombatBlocked(s,site)||wallBetween(s,s.player,site)||stoneBetween(s,s.player,site)||furnitureBetween(s,s.player,site))
      return refused('Un obstacle intercepte le coup.');
    if(d>.7&&Math.cos(Math.atan2(site.x-s.player.x,site.z-s.player.z)-s.player.a)<.12)
      return refused('Oriente-toi vers la Bête de lisière.');
    s.lisiere={warning:0,rest:60};
    return accepted('La Bête de lisière se cache sous les racines.');
  }
  if(j6CombatBlocked(s,e))return refused('Le palier intercepte le coup.');
  if(wallBetween(s,s.player,e))return refused('Le mur intercepte le coup.');
  if(stoneBetween(s,s.player,e))return refused('La roche intercepte le coup.');
  if(furnitureBetween(s,s.player,e))return refused('Le meuble intercepte le coup.');
  if(dist(e,s.player)>.7){const a=Math.atan2(e.x-s.player.x,e.z-s.player.z); if(Math.cos(a-s.player.a)<.12)return refused('Oriente-toi vers le Fend-Sel.');}
  e.hp-=s.atelier?.lame?34:s.axe?23:9;
  if(e.hp<=0){
    s.enemy=null;
    const loot=Math.max(0,Math.min(2,MATERIAL_LIMIT-s.bag.fibre));
    s.bag.fibre+=loot;
    return accepted(loot===2?'Le Fend-Sel se brise : +2 fibres.':
      loot===1?'Le Fend-Sel se brise : +1 fibre. Sac plein, une fibre perdue.':
      'Le Fend-Sel se brise. Sac plein, aucune fibre récupérée.');
  }
  e.phase='fuite';e.timer=.65;e.spent=true;delete e.wallIntercepted;
  return accepted('Fend-Sel repoussé.');
}

function initEnemy(s:State){
  const direction=((s.seed*19)%360)*Math.PI/180;
  for(let i=0;i<16;i++){
    const a=direction+i*.7,p={x:s.player.x+Math.sin(a)*11,z:s.player.z+Math.cos(a)*11};
    if(heightAt(s.seed,p.x,p.z)>.65&&!insideSolid(s,p,CREATURE_CLEARANCE)&&!j6GroundBlocked(s,p,p,CREATURE_CLEARANCE,J6_FEND_HEIGHT,true)){
      s.enemy={...p,a:a+Math.PI,phase:'traque',hp:42,timer:0,spent:false};
      s.enemySeen=true;s.condition='Un grincement vient des buissons. Le Fend-Sel se montre.';return;
    }
  }
}
function enemyStep(s:State,dt:number){
  const e=s.enemy;
  if(!e)return;
  if(!isNight(s.t)&&s.dawn){s.enemy=null;return;}
  const dx=s.player.x-e.x,dz=s.player.z-e.z,d=Math.hypot(dx,dz);
  e.timer-=dt;
  const a=Math.atan2(dx,dz);
  const fire=warmth(s).fire, wall=wallBetween(s,e,s.player);
  if(e.phase==='traque'){
    e.a=a;
    const furniture=d<3.5&&!wall?furnitureBetween(s,e,s.player):undefined;
    const obstacle=wall??furniture;
    if(j6CombatDistance(s,e)<3.5&&!j6CombatBlocked(s,e)&&!fire&&!obstacle&&!stoneBetween(s,e,s.player)){e.phase='alerte';e.timer=1.05;e.spent=false;s.condition='Le Fend-Sel ouvre sa carapace. Écarte-toi !';}
    else if(obstacle){
      const angle=wall?obstacle.a:-obstacle.a;
      const vx=Math.cos(angle),vz=Math.sin(angle),width=wall?1.95:1.62;
      const side=((e.x-obstacle.x)*vx+(e.z-obstacle.z)*vz<0?-1:1);
      const tx=obstacle.x+vx*side*width,tz=obstacle.z+vz*side*width;
      const around=Math.atan2(tx-e.x,tz-e.z);
      e.a=around;move(s,e,Math.sin(around)*dt*1.8,Math.cos(around)*dt*1.8);
    }else if(d>2.9&&(d>6||!fire))move(s,e,Math.sin(a)*dt*2,Math.cos(a)*dt*2);
  } else if(e.phase==='alerte'){
    if(e.timer<=0){e.phase='charge';e.timer=.67;}
  } else if(e.phase==='charge'){
    move(s,e,Math.sin(e.a)*dt*7.9,Math.cos(e.a)*dt*7.9);
    const chargeGap=j6CombatDistance(s,e);
    if(!e.spent&&chargeGap<1.65){
      const shield=wallBetween(s,e,s.player);
      if(shield?.braced){
        e.phase='fuite';e.timer=1.35;e.spent=true;delete e.wallIntercepted;
        s.condition='Le mur renforcé repousse le Fend-Sel.';
        return;
      }
      if(chargeGap<1.23){
        if(shield)e.wallIntercepted=true;
        else if(!j6CombatBlocked(s,e)&&!stoneBetween(s,e,s.player)&&!furnitureBetween(s,e,s.player)){s.player.hp-=20;e.spent=true;delete e.wallIntercepted;s.condition='Le choc te coupe le souffle.';}
      }
    }
    if(e.timer<=0){
      // Confirmer seulement à la fin : la bête peut contourner le bout du mur et toucher ensuite.
      if(e.wallIntercepted&&!e.spent)s.condition+=(s.condition?' ':'')+WALL_CHARGE_CONFIRMED;
      delete e.wallIntercepted;
      e.phase='fuite';e.timer=1.35;
    }
  } else if(e.phase==='fuite'){
    if(d<4)move(s,e,-Math.sin(a)*dt*1.6,-Math.cos(a)*dt*1.6);
    if(e.timer<=0)e.phase='traque';
  }
}
export function shoalWindShelter(s:State,w=warmth(s)):'relief'|'mur'|null{
  if(s.region!=='shoal'||atSea(s)||w.covered||w.fire||(!isWet(s.t)&&!isNight(s.t)))return null;
  if(underLee(s))return 'relief';
  return courantCoupe(s.player,{x:0,z:-1},s.buildings.filter(b=>b.kind==='mur'||(b.kind==='porte'&&!b.doorOpen)||(b.kind==='fenetre'&&b.windowShutters==='closed')),
    p=>constructionGround(s,p.x,p.z))?'mur':null;
}
/** Pas déjà validé, après l’horloge et la décroissance du repas. Le propriétaire du déplacement à terre est l’appelant. */
export function applyLandEndurance(s:State,dt:number,running=false){
  s.player.stamina=range(s.player.stamina+dt*(running?-14:s.meal>0?16:9),0,100);
}
type LandThermalSite={covered:boolean;fire:boolean;away:boolean;leeward:boolean;deck:boolean};
// Same local health rule on every land route, including the alpine rates.
export const landHealthRate=(temperature:number,fire:boolean)=>temperature<=14?-2.8:fire?.6:0;
export function applyLandThermalVitals(s:State,dt:number,site:LandThermalSite){
  const {covered,fire,away,leeward,deck}=site,outside=!covered;
  const wet=isWet(s.t),night=isNight(s.t);
  const thermal=fire?14:(wet&&outside?(away?(leeward?-.68:-3.6):-3.1):
    night&&outside?(away?(leeward?-.22:-1.6):-1.35):covered?2.8:.95);
  const coat=thermal<0&&s.atelier?.cape?(wet&&s.atelier.jacket2? .3 : .5):1;
  s.player.temp=range(s.player.temp+dt*thermal*coat*(thermal<0&&wet&&deck ? .75 : 1),0,100);
  s.player.hp=range(s.player.hp+dt*landHealthRate(s.player.temp,fire),0,100);
}
function stepLandThermalVitals(s:State,dt:number){
  const w=warmth(s),leeward=shoalWindShelter(s,w)!==null;
  const deck=isWet(s.t)&&!w.covered&&!w.fire&&s.buildings.some(b=>{
    if(b.kind!=='caillebotis'||dist(b,s.player)>1.07)return false;
    const r=frame(b,-b.a).local(s.player);
    if(b.angleSol){
      const {demi,largeur}=triangle(b.angleSol);
      return Math.abs(r.z)<=demi&&Math.abs(r.x)<=largeur*(r.z+demi)/(2*demi);
    }
    return Math.abs(r.x)<=.75&&Math.abs(r.z)<=.75;
  });
  applyLandThermalVitals(s,dt,{covered:w.covered,fire:w.fire,away:s.region==='shoal',leeward,deck});
}
/** Read-only next thermal exchange at the current place, using the actual
 * native thermal rules, including clamps. Not a prediction of combat or motion. */
export function thermalForecast(s:State,dt:number){
  if(!Number.isFinite(dt)||dt<=0||s.player.hp<=0)return null;
  dt=Math.min(.25,dt);
  const next={...s,t:s.t+dt,player:{...s.player}};
  if(atSea(s))stepSeaThermalVitals(next,dt,s.chart,s.player);
  else stepLandThermalVitals(next,dt);
  return {temperature:next.player.temp-s.player.temp,health:next.player.hp-s.player.hp};
}
/** Échange thermique du prochain pas à pied, immobile à la sortie du carnet. */
export function thermalCare(s:State,dt:number):'froid'|'feu'|null{
  if(atSea(s))return null;
  const next=thermalForecast(s,dt);
  return !next?null:next.health<0?'froid':next.health>0?'feu':null;
}
// Ordre fixe : centre, puis petits écarts de distance croissante. Aucun déplacement de l’ouvrage.
const DIAGONAL=Math.SQRT1_2;
const RESPAWN_DIRECTIONS=[[0,1],[0,-1],[1,0],[-1,0],
  [DIAGONAL,DIAGONAL],[-DIAGONAL,DIAGONAL],[DIAGONAL,-DIAGONAL],[-DIAGONAL,-DIAGONAL]] as const;
function canWakeAt(s:State,p:P):boolean{
  if(legacyBuildingShore(p)!==s.region||constructionGround(s,p.x,p.z)<.36||
    insideSolid(s,p,PLAYER_CLEARANCE)||!terrainWalkable(s,p,p)||j6GroundBlocked(s,p,p,PLAYER_CLEARANCE,J6.bodyHeight))return false;
  if(s.region==='shoal'&&s.shoalVisited&&
    occupied(PATELLE_FOOT,frame(worldPatelleSite(s).origin).local(p),PLAYER_CLEARANCE))return false;
  // Une courte sortie en ligne droite, avec les contrôles de terrain et de collision de la marche.
  return RESPAWN_DIRECTIONS.some(([x,z])=>{
    let from=p;
    for(let i=1;i<=3;i++){
      const to={x:p.x+x*.28*i,z:p.z+z*.28*i};
      if(solidHit(s,from,to,PLAYER_CLEARANCE)||!terrainWalkable(s,from,to)||j6GroundBlocked(s,from,to,PLAYER_CLEARANCE,J6.bodyHeight))return false;
      from=to;
    }
    return true;
  });
}
function wakeNear(s:State,p:P,rings:number,first=1):P|null{
  if(first===1&&canWakeAt(s,p))return p;
  for(let i=first;i<=rings;i++)for(const [x,z] of RESPAWN_DIRECTIONS){
    const candidate={x:p.x+x*.65*i,z:p.z+z*.65*i};
    if(canWakeAt(s,candidate))return candidate;
  }
  return null;
}
function wakePoint(s:State):P{
  for(const roof of s.buildings){
    if(roof.kind!=='toit'||legacyBuildingShore(roof)!==s.region)continue;
    const sheltered=wakeNear(s,roof,3); // Au plus 1,95 m, toujours sous ce toit.
    if(sheltered)return sheltered;
  }
  const away=s.region==='shoal',bay=away?landingFoot(s,s.chart.docks.shoal):null;
  const fallback=away?s.shoal.landing:s.spawn;
  const anchor=bay??fallback;
  const nearby=wakeNear(s,anchor,6)??wakeNear(s,away?s.shoal.lee:s.shelter,8);
  if(nearby)return nearby;
  if(canWakeAt(s,s.player))return s.player;
  // Rare carnet où les deux replis sont cernés : encore 80 points, dans les 10,4 m de la cale/plage.
  return wakeNear(s,anchor,16,7)??(s.j6?.version===2&&!away?wakeNear(s,fallback,48,17):null)??fallback;
}
export function activeLisiere(s:State){
  return s.dawn&&s.region==='home'&&!atSea(s)&&!isNight(s.t)?lisiereSite(s):null;
}
function lisiereStep(s:State,dt:number){
  const site=activeLisiere(s);
  if(!site&&!s.lisiere)return;
  const d=site?j6CombatDistance(s,site):Infinity,old=s.lisiere;
  if(d>4.5&&(!old||(!old.warning&&!old.rest)))return;
  const blocked=!!site&&d<=4.5&&(j6CombatBlocked(s,site)||warmth(s).covered||wallBetween(s,s.player,site)||stoneBetween(s,s.player,site)||furnitureBetween(s,s.player,site));
  const result=stepLisiere(old,dt,d,!!site,!!blocked);
  s.lisiere=result.state;
  if(result.state.warning>0&&!old?.warning)s.condition='La Bête de lisière hérisse sa collerette. Ne t’approche pas.';
  if(result.hit){s.player.hp-=12;s.lisiereImpact=(s.lisiereImpact??0)+1;s.condition='La Bête de lisière pince, puis se replie.';}
}
function advanceWorldClock(s:State,dt:number){
  const wasDay=Math.floor(s.t/900),wasSecond=Math.floor(s.t);
  s.t+=dt;
  if(Math.floor(s.t)>wasSecond)stepRegrowth(s);
  const cable=activeCable(s);
  if(cable&&(cable.phase==='descente'||cable.phase==='retour'))
    s.cable=stepCable(worldCableRoute(s),cable,dt,true);
  if(Math.floor(s.t/900)>wasDay){const first=!s.dawn;s.dawn=true;s.condition=first&&navigationUnlocked(s)?'Le jour se lève. Le canot peut partir.':'Le jour se lève.';}
  // The Rivage encounter ends at dawn even while the player is on another
  // shore or expedition. A legacy recurrent encounter from an earlier
  // explicitly recorded night is expired too; never guess a missing marker.
  // Keep enemySeen/enemyNight as the encounter history.
  if(s.dawn&&s.enemy&&(!isNight(s.t)||(s.enemyNight!==undefined&&s.enemyNight<Math.floor(s.t/900))))s.enemy=null;
  if(s.cargo==='enRoute'&&s.t-s.launchAt>=WINCH_SECONDS){s.cargo='livre';s.condition='La caisse du treuil a touché le quai.';}
  s.hit=Math.max(0,(s.hit??0)-dt);s.fight=Math.max(0,s.fight-dt);s.meal=Math.max(0,s.meal-dt);
}
/** The expedition owns the player/boat; old shores keep clocks and persistent stations only. */
export function stepOffshoreClock(s:State,dt:number){
  invalidateLocalSupply(s);
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.25,dt);
  advanceWorldClock(s,dt);
  if(s.shoalVisited)advanceCarrelet(s,dt);
}
/** Common consequences, independent of the region that chooses the safe return point. */
export function recoverDeathVitals(s:State){
  invalidateLocalSupply(s);disarmOuvrage(s);
  s.player.hp=85;s.player.temp=62;s.player.stamina=90;
  let lost=0;
  for(const k of resources){
    const amount=Math.floor(s.bag[k]*.33);
    s.bag[k]-=amount;lost+=amount;
  }
  s.died++;
  s.condition=lost>0
    ?'Tu reprends connaissance. Outils gardés, une partie du sac perdue.'
    :'Tu reprends connaissance. Sac et outils intacts.';
}
export function step(s:State,dt:number,dir:P,sprint=false,helm?:Helm){
  invalidateLocalSupply(s);if(dir.x||dir.z||helm?.steer||helm?.throttle)disarmOuvrage(s);
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.25,dt);
  advanceWorldClock(s,dt);
  if(atSea(s)){
    lisiereStep(s,dt);
    if(s.patelle)patelleStep(s,dt);
    const weather=seaWeather(s.t);
    const before=boatPose(s);let landBlocked=false;
    const chart=sailingChart(s);
    s.nav=stepNavigation(chart,sailingPorts(s),s.nav,dt,helm??{steer:0,throttle:0},weather,chart.side,
      (helm?.throttle??0)>.25?()=>{landBlocked=true;}:undefined);
    const after=boatPose(s);
    if(landBlocked&&before.x===after.x&&before.z===after.z)
      shoreRockPress.set(s,Math.min(ROCK_HINT_DELAY,(shoreRockPress.get(s)??0)+dt));
    else shoreRockPress.delete(s);
    syncBoatPlayer(s);
    stepSeaThermalVitals(s,dt,s.chart,s.player,weather);
    advanceCarrelet(s,dt);
    return;
  }
  const length=Math.hypot(dir.x,dir.z);
  const carry=s.carrelet?counterweightMotion(s.carrelet.state):1;
  const running=carry===1&&length>.1&&sprint&&s.player.stamina>10;
  if(length>.025){
    const speed=(running?7.3:WALK_SPEED)*Math.min(1,length)*carry;
    const unit={x:dir.x/length,z:dir.z/length};
    s.player.a=Math.atan2(unit.x,unit.z);
    move(s,s.player,unit.x*speed*dt,unit.z*speed*dt);
  }
  applyLandEndurance(s,dt,running);
  const away=s.region==='shoal';
  stepLandThermalVitals(s,dt);
  if(!away){
    if(isNight(s.t)&&!s.enemySeen&&s.t%900>=707&&!s.dawn)initEnemy(s);
    const night=Math.floor(s.t/900),phase=s.t%900;
    if(s.dawn&&!s.enemy&&night>=2&&night%2===0&&phase>=735&&phase<840&&s.enemyNight!==night&&!warmth(s).covered){
      initEnemy(s);
      // A blocked terrain search is not a consumed encounter.
      if(s.enemy)s.enemyNight=night;
    }
    enemyStep(s,dt);
  }
  lisiereStep(s,dt);
  if(away||s.patelle)patelleStep(s,dt);
  discover(s);
  advanceCarrelet(s,dt);
  if(s.player.hp<=0){
    dropCarreletAtDeath(s);
    // Seule une fraction du stock de matériaux est perdue ; les ouvrages et choix persistent.
    const last=wakePoint(s);
    s.player.x=last.x;s.player.z=last.z;if(s.j2)delete s.j2.on;setJ6Occupation(s,undefined);
    recoverDeathVitals(s);
    s.enemy=null;
    if(s.patelle&&s.patelle.phase!=='vaincue')s.patelle={phase:'calme',hp:s.patelle.hp};
  }
}
function winchETA(s:State){return Math.max(1,Math.ceil(WINCH_SECONDS-(s.t-s.launchAt)));}
export function quayCargoReady(s:State){
  return s.cargo==='livre'&&s.region==='home'&&!atSea(s)&&dist(s.player,s.rack)<4.4;
}
export const CAMP_REACH=3.5;
type FootInteractionName={label:string;hint:string};
type FootInteraction=FootInteractionName&({kind:'cargo'|'wait'|'boat'|'sailcloth'|'install-sail'|'stele'|'vestige'|'service-aiguilles'|'ville-aiguilles'|'cite-caisson'|'digue-aulnaie'|'veillemer'|'veillemer-ponton'|'gather'|'none'}|{kind:'production';building:Building;canCollect:boolean}|{kind:'carrelet';action:CounterweightAction}|{kind:'porte';building:Building});
function readyStation(s:State):FootInteraction|undefined{
  if(atSea(s))return;
  let best:Extract<FootInteraction,{kind:'production'}>|undefined,nearest=Infinity;
  for(const b of s.buildings){
    if(!b.batch||legacyBuildingShore(b)!==s.region)continue;
    const distance=dist(b,s.player);
    if(distance>CAMP_REACH||stationPartitionReason(s,b))continue;
    const lot=production(b,s.t);
    if(!lot||lot.remaining>0)continue;
    const {amount,output}=lot.recipe;
    const canCollect=productionCollectionRejection(s,output,amount)===null;
    // Un lot bloqué ne prend pas le geste d’un lot retirable à portée.
    if(best&&(canCollect===best.canCollect?distance>=nearest:!canCollect))continue;
    nearest=distance;
    best=output==='planche'
      ?{kind:'production',building:b,canCollect,label:'Retirer',hint:'Retirer '+amount+' planches de la scierie'}
      :{kind:'production',building:b,canCollect,label:'Récolter',hint:'Récolter '+amount+' '+(output==='fibre'?'fibres':'baies')+' au potager'};
  }
  return best;
}
export function footInteraction(s:State):FootInteraction{
  if(j6On(s))return {kind:'none',label:'Agir',hint:'Redescends au sol pour agir.'};
  if(quayCargoReady(s))return {kind:'cargo',label:'Ouvrir',hint:cargoCapacityReason(s)??'Ouvrir la caisse du quai'};
  if(s.region==='home'&&dist(s.player,s.rack)<4.4&&s.cargo==='enRoute')
    return {kind:'wait',label:'Agir',hint:'Treuil · arrivée dans '+winchETA(s)+' s'};
  if(heldCounterweight(s)){
    const site=counterweightSite(s);
    if(site&&dist(s.player,worldP(s,site.lever))<=CARRELET_REACH)
      return {kind:'carrelet',action:'install',label:'Installer',hint:'Installer le contrepoids au carrelet'};
    return {kind:'carrelet',action:'set-down',label:'Poser',hint:'Poser le contrepoids sur sol stable'};
  }
  if(nearMooring(s)&&navigationUnlocked(s))
    return {kind:'boat',label:s.region==='home'?'Embarquer':'Rembarquer',hint:s.cite?.auPonton?'Rembarquer au ponton de Duskvarn':s.region==='home'?(s.shoalVisited?'Embarquer vers le Goulet noir':'Embarquer vers l’autre rive'):s.aulnaieDocked?'Rembarquer au ponton de l’Aulnaie':'Rembarquer vers le premier rivage'};
  if(sailclothNearby(s))return {kind:'sailcloth',label:'Choisir',hint:'Choisir quoi faire de la voile'};
  if(s.sailCarried&&s.region==='home'&&!s.j2?.on&&dist(s.player,s.shelter)<=4)return {kind:'install-sail',label:'Tendre',hint:installSailBlocker(s)??'Tendre la toile au refuge'};
  if(s.region==='home'&&dist(s.player,s.ruins)<3.3&&!s.visits.ruins)return {kind:'stele',label:'Lire',hint:'Lire la stèle brisée'};
  if(s.region==='shoal'&&s.shoalVisited&&!atSea(s)){
    const actionCite=lectureChantierCite(s);
    if(actionCite){
      if(actionCite==='saisir')return {kind:'cite-caisson',label:'Examiner',hint:'Examiner le treuil du caisson'};
      return {kind:'cite-caisson',label:'Aperçu',hint:actionCite==='ponton'?'Ponton · accoster en canot':'Terrasses · bâtir à pied'};
    }
    if(!s.veillemerPassage&&!s.veillemerPonton&&dist(s.player,islandToWorld(s.seed,'shoal',VEILLEMER_CORDAGE))<.8)
      return {kind:'veillemer-ponton',label:'Amarrer',hint:pontonChoiceBlocker(s)??'Amarrer la claie au ponton sud'};
    if(!s.veillemerPassage&&!s.veillemerPonton&&dist(s.player,islandToWorld(s.seed,'shoal',VEILLEMER_CLAIE))<1.1)
      return {kind:'veillemer',label:'Abaisser',hint:'Abaisser la claie en passerelle'};
    if(dist(s.player,islandToWorld(s.seed,'shoal',DIGUE_MANIVELLE))<1.6)
      return {kind:'digue-aulnaie',label:'Orienter',hint:s.aulnaieDigue==='oseraie'?'Orienter la digue vers la mare':'Orienter la digue vers l’oseraie'};
    const site=aiguillesService(s.seed);
    if(!s.aiguillesServiceOpen&&dist(s.player,islandToWorld(s.seed,'shoal',site.lever))<2.1)
      return {kind:'service-aiguilles',label:'Abaisser',hint:'Abaisser le tablier du passage de service'};
    if((!s.aiguillesCitySeen||s.cite?.ouvrage==='terrasses')&&dist(s.player,islandToWorld(s.seed,'shoal',site.terrace))<2.6)
      return {kind:'ville-aiguilles',label:'Observer',hint:s.cite?.ouvrage==='terrasses'?'Observer les jardins asséchés':'Observer les toits sous la mer'};
  }
  const n=reach(s);
  if(canHandleCable(s)){
    const site=counterweightSite(s);
    if(site){
      const rel=s.carrelet?.state??initialCounterweight(site),block=rel.block;
      if(block.place==='ground'){
        // Le bloc posé et l’amas n’ont pas la même portée : comparer leur proximité dans leur zone.
        // À égalité, conserver la récolte plutôt que changer de cible à cause d’un arrondi.
        const blockProximity=dist(s.player,worldP(s,block.at))/COUNTERWEIGHT_FOOT_REACH;
        if(blockProximity<=1&&(!n||blockProximity+1e-6<dist(n,s.player)/HARVEST_RANGE))
          return {kind:'carrelet',action:'lift',label:'Soulever',hint:'Soulever le contrepoids du carrelet'};
      }
      if(dist(s.player,worldP(s,site.lever))<=CARRELET_REACH){
        if(block.place!=='mounted')return {kind:'none',label:'Agir',hint:placedCounterweightMark(s)?
          'Contrepoids posé · emplacement sur la carte.':block.place==='ground'&&!s.aiguillesCitySeen&&!s.aiguillesServiceOpen&&!s.cite?
          'Carrelet cassé · bloc taillé : réserve haute. Défilé bas vers l’est.':'Carrelet cassé · le bloc taillé est près de la réserve haute.'};
        if(rel.net)return {kind:'carrelet',action:'raise-net',label:'Relever',hint:'Relever le filet du carrelet'};
        if(s.carrelet?.caught)return {kind:'none',label:'Agir',hint:heldFishHint(s)};
        return {kind:'carrelet',action:'lower-net',label:'Abaisser',hint:'Abaisser le filet du carrelet'};
      }
    }
  }
  const doors=s.buildings.filter(b=>b.kind==='porte'&&legacyBuildingShore(b)===s.region&&dist(b,s.player)<=1.85);
  const door=doors.filter(b=>!paroiActionReason(s,b)).sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
  if(door){const label=door.doorOpen?'Fermer':'Ouvrir';return {kind:'porte',building:door,label,hint:label+' la porte'};}
  if(!n&&patelleOnLand(s)&&!s.shoalWindKnown&&dist(s.player,worldPatelleSite(s).relic)<1.65)
    return {kind:'vestige',label:'Étudier',hint:'Étudier le pare-vent de la crête'};
  if(!n)return readyStation(s)??(s.region==='home'&&s.visits.ruins&&dist(s.player,s.ruins)<3.3?{kind:'stele',label:'Relire',hint:'Relire la stèle brisée'}:{kind:'none',label:'Agir',hint:obstructedHarvest(s)?harvestObstruction:doors.length?doorPartitionHint:s.buildings.filter(b=>legacyBuildingShore(b)===s.region&&dist(b,s.player)<=CAMP_REACH&&production(b,s.t)?.remaining===0).map(b=>stationPartitionReason(s,b)).find(Boolean)||'Explore le littoral et les sous-bois.'});
  const [label,hint]=({
    bois:s.axe?['Couper','Couper le bois']:['Ramasser','Ramasser du bois'],
    pierre:usesPick(s,n)?['Miner','Miner la pierre']:['Ramasser','Ramasser des pierres'],fibre:['Cueillir','Cueillir des fibres'],baies:['Cueillir','Cueillir des baies'],
  })[n.kind];
  return {kind:'gather',label,hint};
}
/** Local read-only resource observation. The same native target, yield,
 * regrowth rule and blockers as harvesting/ticking, not a new action. */
type ResourceCycleInfo={id:string;resource:Resource;remaining:number;renewable:boolean;amount:number|null;staminaCost:number|null;gesturesToExhaust:number|null;
  regrowth:null|'none'|'unstarted'|'waiting'|'due';seconds:number|null;blockedBy:null|'player'|'building'|'both';label:string};
const neutralFootHint='Explore le littoral et les sous-bois.';
function resourceCycleFor(s:State,foot:FootInteraction):ResourceCycleInfo|null{
  if(atSea(s))return null;
  const active=foot.kind==='gather';
  if(!active&&(foot.kind!=='none'||foot.hint!==neutralFootHint))return null;
  const n=active?reach(s):nodesOn(s,s.region).filter(n=>n.left===0&&dist(n,s.player)<=HARVEST_RANGE)
    .sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
  if(!n)return null;
  const renewable=regenerates(s,n),building=renewable&&buildingBlocksRegrowth(s,s.region,n),base={id:n.id,resource:n.kind,remaining:n.left,renewable,amount:null,staminaCost:null,gesturesToExhaust:null,regrowth:null,seconds:null,blockedBy:null} satisfies Omit<ResourceCycleInfo,'label'>;
  if(active){
    const plan=gatherPlan(s),current='n' in plan&&plan.n===n?plan:null;
    const amount=current?.amount??null,staminaCost=current?.staminaCost??null;
    // Conditional count with this tool and the entire remainder fitting in the bag.
    // Future stamina/route are not predicted; the actual action keeps its own guard.
    const gesturesToExhaust=current&&current.amount>0&&MATERIAL_LIMIT-s.bag[n.kind]>=n.left?Math.ceil(n.left/current.amount):null;
    const label=(building?'repousse bloquée':renewable?'repousse':'non renouvelable')+(current?' · +'+amount+'/geste · −'+staminaCost+' de souffle'+
      (gesturesToExhaust===null?'':' · '+gesturesToExhaust+' geste'+(gesturesToExhaust===1?'':'s')):'');
    return {...base,amount,staminaCost,gesturesToExhaust,blockedBy:building?'building':null,label};
  }
  const name=names[n.kind][0].toUpperCase()+names[n.kind].slice(1);
  if(!renewable)return {...base,regrowth:'none',label:name+(n.kind==='bois'?' épuisé définitivement':' épuisée définitivement')};
  // A fixed obstruction already guarantees the resource cannot regrow here.
  // Preserve the actual timer and only report transient player blockage once due.
  if(n.regrowAt===undefined)return {...base,regrowth:'unstarted',blockedBy:building?'building':null,label:name+(building?' · ouvrage bloque la repousse':' · repousse à venir')};
  const seconds=Math.max(0,Math.ceil(n.regrowAt-s.t));
  if(seconds>0)return {...base,regrowth:'waiting',seconds,blockedBy:building?'building':null,label:name+(building?' · ouvrage bloque la repousse':' · repousse : '+Math.ceil(seconds/60)+' min jeu')};
  const player=playerBlocksRegrowth(s,s.region,n);
  return {...base,regrowth:'due',seconds,blockedBy:building?(player?'both':'building'):player?'player':null,
    label:name+(building?' · ouvrage bloque la repousse':player?' · repousse : éloigne-toi':' · repousse à venir')};
}
export function resourceCycleInfo(s:State):ResourceCycleInfo|null{return resourceCycleFor(s,footInteraction(s));}
/** Existing HUD strip only, when its caller has no competing priority hint.
 * Keep every action label and the tutorial unchanged. */
export function resourceCycleHud(s:State,description:string,allowed:boolean):string{
  if(!allowed||atSea(s))return description;
  const foot=footInteraction(s);
  // The field button still names its actual gesture. Explain why a mature
  // local lot cannot fit before the player attempts it; never claim a remote delivery.
  if(foot.kind==='production'&&!foot.canCollect&&description===foot.hint){
    const lot=production(foot.building,s.t);
    if(lot&&lot.remaining===0){
      const {amount,output}=lot.recipe;
      if(productionCollectionRejection(s,output,amount))return amount+' '+(output==='planche'?'planches prêtes · place insuffisante dans le stock':
        (output==='fibre'?'fibres':'baies')+' prêtes · place insuffisante dans le sac');
    }
  }
  const info=resourceCycleFor(s,foot);
  if(!info)return description;
  if(foot.kind==='gather')return description===foot.hint?description+' · '+info.remaining+' rest. · '+info.label:description;
  if(description===foot.hint)return info.label;
  return s.region==='shoal'&&description==='À pied sur le Goulet'?description+' · '+info.label:description;
}
// Keep the refusal/help behavior available; only describe executable gestures as ready.
function doorCanMove(s:State,b:Building){
  const f=buildingFrame(b,b.kind,b.a);
  const touches=(body:typeof WALL)=>occupied(body,f.local(s.player),PLAYER_CLEARANCE)||
    (!!s.enemy&&occupied(body,f.local(s.enemy),CREATURE_CLEARANCE));
  return !(b.doorOpen?[WALL]:OPEN_DOOR).some(touches);
}
export function footActionReady(s:State,target:FootInteraction):boolean{
  switch(target.kind){
    case 'none':case 'wait':return false;
    case 'cargo':return cargoCapacityReason(s)===null;
    case 'install-sail':return installSailBlocker(s)===null;
    case 'gather':return 'n' in gatherPlan(s);
    case 'porte':return !paroiActionReason(s,target.building)&&doorCanMove(s,target.building);
    case 'production':return target.canCollect;
    case 'veillemer-ponton':return !s.j2?.on; // Consultation remains possible even when the future landing is blocked.
    case 'boat':return s.nav.mode==='moored'&&!(s.carrelet&&!counterweightCanEmbark(s.carrelet.state))&&s.nav.dock===s.region&&
      launch(mooringChart(s),sailingPorts(s),s.nav,s.player).ok;
    case 'carrelet':{
      const site=counterweightSite(s);
      return !!site&&operateCounterweight(site,{state:s.carrelet?.state??initialCounterweight(site),rope:stock(s).corde},
        counterweightOperator(s),target.action).ok;
    }
    default:return true;
  }
}
export function context(s:State):string{
  if(!atSea(s)){const foot=footInteraction(s);return foot.kind==='none'&&!navigationUnlocked(s)&&s.region==='home'&&nearMooring(s)?'Canot amarré · attends l’aube pour voir la côte.':foot.hint;}
  const v=voyageStatus(s);
  if(v.pontonCite)return v.action==='dock'?'Accoster au ponton de Duskvarn':v.action==='slow'?'Ralentis au ponton':'Ponton de Duskvarn · approche par la passe';
  if(v.action==='dock')return 'Accoster';
  if(v.action==='return')return 'Écarte-toi de la cale';
  if(v.action==='slow')return 'Ralentis pour accoster';
  return v.passage==='large'?'Suis les bouées du large':'Longe le récif côté abrité';
}
export function lectureChantierCite(s:State):'saisir'|OuvrageCite|null{
  if(s.cite||!s.shoalVisited||s.region!=='shoal'||atSea(s)||s.j2?.on||j6On(s))return null;
  const site=siteCite(s.seed),p=islandToLocal(s.seed,'shoal',s.player);
  if(dist(p,site.appuis.ponton)<1.65)return 'ponton';
  if(dist(p,site.appuis.terrasses)<1.65)return 'terrasses';
  return dist(p,site.halle)<1.9?'saisir':null;
}
type AideOuvrage={hint:string}&({label:string;actionName:string}|{label?:never;actionName?:never});
/** Local reading of already reachable mechanisms. No change to action, position or discoveries. */
export function aideOuvrageGoulet(s:State,foot=footInteraction(s)):AideOuvrage|null{
  if(s.region!=='shoal'||!s.shoalVisited||atSea(s))return null;
  switch(foot.kind){
    case 'cite-caisson': {
      const position=lectureChantierCite(s);
      if(position==='saisir')return {label:'Examiner',actionName:'Examiner le treuil',hint:'Le treuil du caisson relie deux appuis, sans matériaux.'};
      if(!position)return null;
      const name=position==='ponton'?'du ponton':'des terrasses';
      if(s.chantierCite?.appui===position)return {label:'Aperçu',actionName:'Aperçu '+name,
        hint:position==='ponton'?'Essai : ponton pour le canot. Rien n’est fixé.':'Essai : terrain à bâtir. Rien n’est fixé.'};
      return {label:'Aperçu',actionName:'Aperçu '+name,hint:position==='ponton'?
        'Anneau : ici, un ponton pour accoster en canot.':'Muret : ici, le caisson couperait l’eau pour bâtir.'};
    }
    case 'digue-aulnaie': {
      const versMare=s.aulnaieDigue==='oseraie';
      return {label:versMare?'Mare':'Saules',actionName:foot.hint,
        hint:versMare?(s.veillemerPassage?'Tourne vers la mare. La claie relie déjà les saules.':
          s.veillemerPonton?'Digue : des saules vers la mare. Les saules restent accessibles par le ponton en canot.':
          'Digue : des saules vers la mare. Le passage à pied vers les saules disparaît.'):
          s.aulnaieDigue==='mare'?'Digue : de la mare vers les saules. Le passage à pied vers la mare disparaît.':
          'Digue : passage à pied vers les saules. Réversible, sans matériaux.'};
    }
    case 'veillemer':return {label:'Baisser',actionName:'Baisser la claie en passerelle',
      hint:'À pied vers les saules. Pas de ponton. Choix définitif, sans matériaux.'};
    case 'veillemer-ponton':return {label:'Amarrer',actionName:'Amarrer la claie au ponton',
      hint:pontonChoiceBlocker(s)??'Ponton sud pour le canot. Pas de passerelle. Choix définitif, sans matériaux.'};
    case 'none':
      // Do not steal a warning from the carrelet or name props from outside their immediate sites.
      if(foot.hint!=='Explore le littoral et les sous-bois.')return null;
      if(!s.cite&&surLeChantierCite(s))return {hint:'Anneau près du treuil, muret bas au bout du même quai.'};
      if(s.veillemerPassage&&dist(s.player,islandToWorld(s.seed,'shoal',VEILLEMER_CLAIE))<1.1)
        return {hint:'La claie relie les saules à pied. La digue pivote séparément.'};
      if(s.veillemerPonton&&dist(s.player,islandToWorld(s.seed,'shoal',VEILLEMER_CORDAGE))<.8)
        return {hint:'Ponton au sud : retrouve ton canot pour y accoster.'};
  }
  return null;
}
export type ClaieChoice='passerelle'|'ponton';
export type OuvrageChoice='cite-ponton'|'cite-terrasses'|'claie-passerelle'|'claie-ponton';
const claieIntent=new WeakMap<State,ClaieChoice>();
export const apercuClaie=(s:State)=>claieIntent.get(s);
export function annulerClaie(s:State){claieIntent.delete(s);}
export function annulerFixation(s:State){invalidateLocalSupply(s);delete s.chantierCite;}
function disarmOuvrage(s:State){delete s.chantierCite;claieIntent.delete(s);}
/** Detached, read-only view for native map/landing queries. Never installed or saved. */
export function projectOuvrage(s:State,choice:OuvrageChoice):State{
  switch(choice){
    case 'cite-ponton': return {...s,cite:{ouvrage:'ponton'}};
    case 'cite-terrasses': return {...s,cite:{ouvrage:'terrasses'}};
    case 'claie-passerelle':return {...s,veillemerPassage:true,veillemerPonton:undefined};
    case 'claie-ponton':return {...s,veillemerPonton:true,veillemerPassage:undefined};
  }
}
export function ouvrageFacts(s:State,choice:OuvrageChoice){
  const projected=projectOuvrage(s,choice),dock=choice==='cite-ponton'?chartsCite(projected).ponton.docks.shoal:choice==='claie-ponton'?pontoonChart(projected).docks.shoal:null;
  const landing=dock?landingFoot(projected,dock):null;
  const boat=boatPose(s),boatLabel=s.nav.mode==='sailing'?'En mer':s.nav.dock==='home'?'Rivage':s.cite?.auPonton?'Ponton de Duskvarn':s.aulnaieDocked?'Ponton de l’Aulnaie':'Cale du Goulet noir';
  return {boat,boatLabel,dock,landing,blocked:!!dock&&!landing};
}
export function fixerClaie(s:State,choice:ClaieChoice):Result{
  invalidateLocalSupply(s);
  const intent=claieIntent.get(s);claieIntent.delete(s);
  const target=footInteraction(s).kind;
  if(intent!==choice||s.region!=='shoal'||atSea(s)||j6On(s)||s.j2?.on||heldCounterweight(s)||s.veillemerPonton||s.veillemerPassage||
    target!==(choice==='ponton'?'veillemer-ponton':'veillemer'))return refused('Reviens à l’appui de la claie et ouvre un nouvel aperçu.');
  if(choice==='ponton'){
    const blocked=pontonChoiceBlocker(s);if(blocked)return refused(blocked);
    s.veillemerPonton=true;
    return accepted('La claie est amarrée au ponton sud de l’oseraie : tu peux y accoster en canot. Les poissons s’écartent.');
  }
  s.veillemerPassage=true;
  return accepted('La claie couchée forme un passage sec vers l’oseraie. Les poissons s’écartent.');
}
export function fixerCaisson(s:State,appui:OuvrageCite):Result{
  invalidateLocalSupply(s);
  const intent=s.chantierCite;
  if(!intent?.appui||intent.confirmation!==intent.appui||lectureChantierCite(s)!==intent.confirmation||heldCounterweight(s)||j6On(s)||s.j2?.on){
    delete s.chantierCite;return refused('Reviens à l’appui du caisson et confirme la fixation.');
  }
  // An alternative choice is consultation/refusal, not cancellation of the valid current appui.
  // Actual movement, lost control or a failed physical commit still retire the intent.
  if(intent.confirmation!==appui)return refused('Reviens à l’appui du caisson et confirme la fixation.');
  delete s.chantierCite;
  if(appui==='ponton'&&ouvrageFacts(s,'cite-ponton').blocked)
    return refused('Dégage la sortie du futur ponton avant de fixer le caisson.');
  s.cite={ouvrage:appui};
  return accepted('Chapitre de la Cité accompli · '+(appui==='ponton'?'La passe est ouverte. Le canot peut accoster au ponton.':'Les terrasses sont asséchées et constructibles à pied.'));
}
export function act(s:State):Result|'voile'|'fixer-caisson'|'fixer-claie'{
  invalidateLocalSupply(s);disarmOuvrage(s);if(j6On(s))return refused('Redescends au sol pour agir.');
  if(atSea(s))return sailAction(s);
  const target=footInteraction(s);
  if(target.kind==='veillemer-ponton'||target.kind==='veillemer'){
    if(s.j2?.on)return refused('Redescends au sol pour agir.');
    claieIntent.set(s,target.kind==='veillemer-ponton'?'ponton':'passerelle');
    return 'fixer-claie';
  }
  if(target.kind==='digue-aulnaie'){
    s.aulnaieDigue=s.aulnaieDigue==='oseraie'?'mare':'oseraie';
    return accepted(s.aulnaieDigue==='oseraie'?'La digue rejoint l’oseraie. La mare reste séparée par l’eau.':
      'La digue rejoint la mare. '+(s.veillemerPassage?'Les saules restent accessibles par la claie.':
        s.veillemerPonton?'Les saules restent accessibles en canot au ponton.':'L’oseraie reste séparée par l’eau.'));
  }
  if(target.kind==='cite-caisson'){
    const action=lectureChantierCite(s);
    if(!action)return refused('Approche du chantier.');
    if(action==='saisir')return accepted('Deux appuis : anneau en cuivre pour le ponton, muret pour les terrasses. Rien n’est déplacé.');
    s.chantierCite={appui:action,confirmation:action};
    return 'fixer-caisson';
  }
  if(target.kind==='service-aiguilles'){s.aiguillesServiceOpen=true;return accepted('Le tablier relie les deux rives. Le retour reste ouvert.');}
  if(target.kind==='ville-aiguilles'){s.aiguillesCitySeen=true;return accepted(s.cite?.ouvrage==='terrasses'?'Le caisson retient l’eau. Le sol du chantier est dégagé.':'Des toits sont visibles sous l’eau.');}
  if(target.kind==='porte'){
    const b=target.building;
    if(!doorCanMove(s,b))return refused('Dégage le passage de la porte.');
    if(b.doorOpen){delete b.doorOpen;return accepted('Porte fermée.');}
    b.doorOpen=true;return accepted('Porte ouverte.');
  }
  if(target.kind==='production')return manage(s,target.building.id,'collect');
  if(target.kind==='carrelet')return useCarrelet(s,target.action);
  if(target.kind==='none'&&canHandleCable(s)&&target.hint!=='Explore le littoral et les sous-bois.')return refused(target.hint);
  if(target.kind==='cargo')return useCargo(s);
  if(target.kind==='wait')return refused('Caisse en route · encore '+winchETA(s)+' s.');
  if(target.kind==='boat')return sailAction(s);
  if(target.kind==='sailcloth')return 'voile';
  if(target.kind==='install-sail')return installSail(s);
  if(target.kind==='stele'){
    s.visits.ruins=true;
    return accepted(steleInscription(s));
  }
  if(target.kind==='vestige'){
    s.shoalWindKnown=true;
    return accepted('Pare-vent : au Goulet, une palissade au nord de toi, en travers du vent, ralentit le froid. Elle ne remplace ni un toit ni un feu.');
  }
  if(target.kind==='none'&&target.hint===doorPartitionHint)return refused(target.hint);
  return gather(s);
}
export function steleInscription(s:State){return 'Stèle : « Quand la ligne de sel pâlit, les îles envoient leurs gardiens. »'+(s.aiguillesCitySeen?' La stèle évoque les gardiens des îles. Leur lien avec Duskvarn reste incertain.':'');}
/** Preparation is inferred from real shelter, not from standing beside a fire. */
export function firstNightPreparation(s:State):'froid'|'camp'|'voile'|null{
  if(s.dawn||s.region!=='home'||atSea(s)||isNight(s.t))return null;
  if(firstStormCold(s))return 'froid';
  if(s.choice)return null;
  return s.buildings.some(b=>b.kind==='feu'&&legacyBuildingShore(b)==='home'&&hearthSheltered(s,b))?'camp':'voile';
}
/** Un vrai camp chaud et occupé passe avant les repères distants, mais pas avant la cale. */
export function settledCampContext(s:State):boolean{
  if((!s.dawn&&isNight(s.t))||s.region!=='home'||atSea(s)||
    s.cargo==='enRoute'||s.cargo==='livre'||dist(s.player,s.rack)<4.4||nearCale(s))return false;
  const {covered,fire}=warmth(s);
  return covered&&fire;
}
// Un repère de proximité après l'aube n'est pas un ordre de mission.
// Le refuge donne un point de vue reconnaissable vers les ruines.
export const morningSteleNearby=(s:State)=>s.dawn&&s.region==='home'&&!atSea(s)&&!s.visits.ruins&&
  (dist(s.player,s.shelter)<=14||dist(s.player,s.ruins)<=24);
export const sailclothNearby=(s:State)=>s.region==='home'&&!atSea(s)&&!s.choice&&dist(s.player,s.rack)<4.4;
export const OPEN_QUAY_CAP='Canot au quai · traversée possible';
/** Local suggestion at the fork, not a discovery flag or navigation target. */
export function bifurcationHalle(s:State):boolean{
  return s.shoalVisited&&!s.cite&&s.region==='shoal'&&!atSea(s)&&
    dist(s.player,islandToWorld(s.seed,'shoal',aiguillesService(s.seed).lever))<5.6;
}
export function surLeChantierCite(s:State){
  if(s.region!=='shoal'||atSea(s))return false;
  const p=islandToLocal(s.seed,'shoal',s.player);
  return dansChantierCite(s.seed,p.x,p.z);
}
export function objective(s:State){
  if(atSea(s))return 'En mer · '+(voyageStatus(s).pontonCite?'passe de Duskvarn':s.passage==='large'?'passe du large':'chenal sous le vent');
  if(s.sailCarried&&s.region==='home'&&!s.dawn&&!isNight(s.t)&&!settledCampContext(s)&&!firstStormCold(s))return 'Toile emportée · tends-la au refuge pour abriter le foyer';
  if(surLeChantierCite(s))return 'Duskvarn · '+(s.cite?.ouvrage==='ponton'?'ponton ouvert':s.cite?.ouvrage==='terrasses'?'terrasses sèches':'chantier de la halle');
  if(s.region==='shoal')return worldCableGuidance(s)?.objective??'Goulet noir · exploration libre';
  if(settledCampContext(s)){
    if(!s.dawn)return 'Camp abrité · feu prêt pour la nuit';
    return s.t>=900&&s.t<930?'Première aube · camp abrité':'Camp abrité · feu allumé';
  }
  if(s.dawn){
    if(nearCale(s)){
      if(s.cargo==='livre')return 'Au quai · caisse à ouvrir';
      if(s.cargo==='enRoute')return 'Au quai · caisse en route';
      return OPEN_QUAY_CAP;
    }
    if(morningSteleNearby(s))return 'Ruines · stèle brisée';
    if(s.cargo==='livre')return 'Au Rivage · caisse au quai';
    if(s.shoalVisited){
      if(!s.buildings.some(b=>b.kind==='scierie')&&resources.every(k=>s.bag[k]>=costs.scierie[k]))
        return 'Option : bâtis une scierie pour débiter des planches';
      return 'De retour · le Goulet noir reste accessible';
    }
    return s.t>=900&&s.t<930?'Première aube · rivage libre':'Au Rivage · exploration libre';
  }
  if(isNight(s.t)){
    const seconds=Math.max(1,Math.ceil(900-(s.t%900)));
    const duration=seconds>=60?Math.floor(seconds/60)+' min '+String(seconds%60).padStart(2,'0')+' s':seconds+' s';
    return 'Aube dans '+duration;
  }
  const preparation=firstNightPreparation(s);
  if(preparation==='froid'){
    const {covered,fire}=warmth(s);
    return !covered?'Froid · trouve un abri':fire?'Au sec · foyer allumé':'Au sec · pas de foyer allumé';
  }
  if(preparation==='camp')return 'Camp abrité · feu prêt pour la nuit';
  if(preparation==='voile')return 'La nuit sera froide. Un feu à l’abri aide à tenir.';
  if(s.cargo==='enRoute'&&dist(s.player,s.rack)<11)return 'Caisse en route · '+winchETA(s)+' s';
  if(s.cargo==='livre')return 'Récupère la caisse au quai';
  if(!s.buildings.some(b=>b.kind==='feu'))return 'Un feu à l’abri aide à tenir · 3 bois, 3 pierres';
  if(!s.buildings.some(b=>b.kind==='toit')){
    if(!naturallyCoveredAtRefuge(s))return 'Prépare un toit ou gagne le refuge sous roche';
    return isWet(s.t)&&!warmth(s).fire?'Au sec · pas de foyer allumé':'À l’abri sous roche · reprends des forces';
  }
  // A separate roof is not a sheltered hearth: use the same rain rule as
  // the actual fire, rather than counting unrelated buildings on the island.
  if(!s.buildings.some(b=>b.kind==='feu'&&legacyBuildingShore(b)==='home'&&hearthSheltered(s,b)))
    return 'Foyer exposé · protège-le de la pluie';
  return 'L’abri est prêt · explore ou prends des réserves';
}
export function serialize(s:State):string{
  if(!validCarriedSail(s))throw new Error('Sauvegarde de la toile incohérente.');
  const j6=s.j6===undefined?undefined:validateJ6NativeRecord(s,s.j6);
  if(s.j6!==undefined&&!j6)throw new Error('Sauvegarde J6 LAB incohérente.');
  const delta=Object.fromEntries(s.nodes.filter(n=>n.left!==n.max).map(n=>[n.id,n.left]));
  const active=activeCable(s);
  const carrelet=s.carrelet;
  const voyage=!!active||!!carrelet||atSea(s)||s.region==='shoal'||s.shoalVisited||s.passage!=='large';
  const baseVersion=voyage&&!legacyVoyage(s)?OPEN_SEA_VERSION:carrelet?CARRELET_VERSION:active?CABLE_VERSION:voyage?VOYAGE_VERSION:VERSION;
  const door=s.buildings.some(b=>b.kind==='porte');
  const windowWall=s.buildings.some(b=>b.kind==='fenetre');
  const windowShutters=s.buildings.some(b=>b.kind==='fenetre'&&b.windowShutters!==undefined);
  const coastal=offshoreExtension(s);
  const coveredLot=s.buildings.some(b=>b.batch?.covered===true);
  const benchLocal=s.buildings.some(b=>b.benchBasic===true);
  const campaign=s.aiguillesServiceOpen||s.aiguillesCitySeen,extendedEnvelope=benchLocal||!!s.sailCarried||!!j6||coveredLot||coastal||door||windowWall||campaign||!!s.atelier?.bench2||!!s.aulnaieDigue||!!s.veillemerPassage||!!s.veillemerPonton||!!s.cite;
  // A square-only reader cannot safely open a triangular floor. Preserve old ordinary bytes.
  const requires=[...(coastal?[coastal]:[]),...(s.buildings.some(b=>b.kind==='caillebotis'&&b.angleSol!==undefined)?[CONSTRUCTION_ANGLE_CAPABILITY]:[]),...(s.buildings.some(b=>b.floorBearing||b.support)?[CONSTRUCTION_FLOOR_CAPABILITY]:[]),...(s.buildings.some(b=>b.kind==='auvent')?[CONSTRUCTION_CANOPY_CAPABILITY]:[]),...(s.j2?.kits.length?[CONSTRUCTION_J2_CAPABILITY]:[]),...(s.j2?.kits.some(k=>k.extension)?[CONSTRUCTION_J3_CAPABILITY]:[]),...(coveredLot?[CANOPY_SAWING_CAPABILITY]:[]),...(windowWall?[CONSTRUCTION_WINDOW_CAPABILITY]:[]),...(windowShutters?[CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY]:[]),...(j6?[j6.version===2?CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY:CONSTRUCTION_MEZZANINE_CAPABILITY]:[]),...(s.sailCarried?[REFUGE_SAIL_CARRY_CAPABILITY]:[]),...(benchLocal?[WORKBENCH_LOCAL_CAPABILITY]:[])];
  const core={...(s.atelier?{atelier:s.atelier}:{}),version:extendedEnvelope?DOOR_VERSION:baseVersion,...(extendedEnvelope?{baseVersion}:{}),...(requires.length?{requires}:{}),
    ...(s.veillemerPonton?{veillemerPonton:true}:{}),...(s.aulnaieDocked?{aulnaieDocked:true}:{}),
    ...(s.veillemerPassage?{veillemerPassage:true}:{}),
    ...(s.aulnaieDigue?{aulnaieDigue:s.aulnaieDigue}:{}),
    ...(s.cite?{cite:s.cite}:{}),...(campaign?{aiguilles:{...(s.aiguillesServiceOpen?{service:true}:{}),...(s.aiguillesCitySeen?{city:true}:{})}}:{}),generator:GENERATOR,seed:s.seed,t:s.t,...(s.j2?.kits.length?{j2:s.j2}:{}),...(j6?{j6}:{}),player:s.player,bag:s.bag,buildings:s.buildings,enemy:s.enemy,
    choice:s.choice,...(s.sailCarried?{sailCarried:true}:{}),cargo:s.cargo,launchAt:s.launchAt,axe:s.axe,visits:s.visits,dawn:s.dawn,died:s.died,meal:s.meal,enemySeen:s.enemySeen,...(s.enemyNight!==undefined?{enemyNight:s.enemyNight}:{}),serial:s.serial,seen:s.seen,delta,...regrowthTimers(s.nodes)};
  if(!voyage)return JSON.stringify(core);
  const traveled={...core,...(carrelet?{carrelet:{version:1,...carrelet}}:{}),voyage:{shoalGenerator:SHOAL_GENERATOR_VERSION,region:s.region,passage:s.passage,
    shoalVisited:s.shoalVisited,...(s.shoalReserveSeen?{reserveSeen:true}:{}),
    ...(s.shoalVisited&&s.patelle&&s.patelle.hp<PATELLE_HP?{patelleHp:s.patelle.hp}:{}),
    ...(s.shoalVisited&&s.shoalWindKnown?{briseVent:true}:{}),nav:s.nav,delta:Object.fromEntries(s.shoal.nodes.filter(n=>n.left!==n.max).map(n=>[n.id,n.left])),...regrowthTimers(s.shoal.nodes)}};
  if(!active)return JSON.stringify(traveled);
  const route=worldCableRoute(s),reserve=cableReserve(s,route);
  const cable=reserve?restoreCableLedger(route,readCableLedger(s,route,reserve)):null;
  if(!cable||!s.shoalVisited||(!legacyVoyage(s)&&!navigationUnlocked(s)))throw new Error('Sauvegarde du câble incohérente.');
  return JSON.stringify({...traveled,cable});
}
const finite=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const point=(p:unknown,extended=false,ponton=false):p is P=>!!p&&typeof p==='object'&&'x'in p&&'z'in p&&finite(p.x,-150,ponton?209:extended?200:150)&&finite(p.z,-150,150);
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function futureJ6Envelope(j:unknown,o:J6CodecOptions){return record(j)&&(Object.hasOwn(j,'j6')&&o.j6LabCodec!==true&&o.j6LiveLabCodec!==true||Array.isArray(j.requires)&&j.requires.some(t=>isJ6Capability(t)&&!allowsJ6Capability(t,o)));}
const readableV6Bases:readonly unknown[]=[VERSION,VOYAGE_VERSION,CABLE_VERSION,CARRELET_VERSION,OPEN_SEA_VERSION];
// A token can only be added here alongside lossless reading and writing of its state.
const readableV6Capabilities:ReadonlySet<string>=new Set([COASTAL_NAV_CAPABILITY,HOME_COASTAL_CAPABILITY,CONSTRUCTION_ANGLE_CAPABILITY,CONSTRUCTION_FLOOR_CAPABILITY,CONSTRUCTION_CANOPY_CAPABILITY,CONSTRUCTION_J2_CAPABILITY,CONSTRUCTION_J3_CAPABILITY,CANOPY_SAWING_CAPABILITY,CONSTRUCTION_WINDOW_CAPABILITY,CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY,CONSTRUCTION_MEZZANINE_CAPABILITY,CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY,REFUGE_SAIL_CARRY_CAPABILITY,WORKBENCH_LOCAL_CAPABILITY]);
function capabilityStatus(requires:unknown,options:J6CodecOptions={}):'readable'|'future'|'invalid'{
  if(requires===undefined)return 'readable';
  if(!Array.isArray(requires)||requires.length>32)return 'invalid';
  let unknown=false;
  for(const token of requires){
    if(typeof token!=='string'||token.length>64||!token.trim())return 'invalid';
    if(!readableV6Capabilities.has(token)||isJ6Capability(token)&&!allowsJ6Capability(token,options))unknown=true;
  }
  return unknown?'future':'readable';
}
// Versions 1–5 never encoded capabilities. An empty declaration is harmless,
// but a nonempty well-formed requirement cannot be read losslessly in them.
function legacyCapabilityStatus(requires:unknown):'readable'|'future'|'invalid'{
  if(requires===undefined)return 'readable';
  if(capabilityStatus(requires)==='invalid')return 'invalid';
  return Array.isArray(requires)&&requires.length>0?'future':'readable';
}
// A known newer envelope isn't corruption: it must not be repaired with an older backup.
export function futureCarnet(raw:string|null,options:J6CodecOptions={}):boolean{
  if(raw===null)return false;
  try{
    const j:unknown=JSON.parse(raw);
    if(futureJ6Envelope(j,options))return true;
    return record(j)&&typeof j.version==='number'&&Number.isSafeInteger(j.version)&&
      (j.version>DOOR_VERSION||(readableV6Bases.includes(j.version)&&legacyCapabilityStatus(j.requires)==='future')||(j.version===DOOR_VERSION&&
        (j.baseVersion===undefined||readableV6Bases.includes(j.baseVersion)&&capabilityStatus(j.requires,options)==='future')));
  }catch{return false;}
}
function applyDelta(nodes:Node[],delta:unknown):boolean{
  if(!record(delta))return false;
  const entries=Object.entries(delta);
  if(entries.length>nodes.length)return false;
  const byID=new Map(nodes.map(n=>[n.id,n]));
  for(const [id,left] of entries){
    const n=byID.get(id);
    if(!n||!finite(left,0,n.max)||!Number.isInteger(left))return false;
    n.left=left;
  }
  return true;
}
/** Paid placement still stops at 100 parts. The historical opening choice
 * may append one free quest sail even at that cap. At 101 this must be the
 * exact, last-issued unpaid refuge roof, not a paid or anonymous extra part.
 * Ordinary historical saves without J2 retain their own existing reader. */
function j2CapValid(s:State){
  const total=s.buildings.length+j2Parts(s);
  if(total<=100)return true;
  if(total!==101||s.choice!=='toit'||!Number.isSafeInteger(s.serial))return false;
  const sail=s.buildings.find(b=>b.id==='pose-'+s.serial);
  return !!sail&&sail.kind==='toit'&&sail.roofPaid===undefined&&sail.x===s.shelter.x&&sail.z===s.shelter.z&&sail.a===0&&
    Object.keys(sail).every(k=>['id','kind','x','z','a'].includes(k))&&
    s.buildings.every(b=>b===sail||Number(b.id.slice(5))<s.serial)&&
    (!s.j2||s.j2.kits.every(k=>Number(k.id.slice(5))<s.serial&&(!k.extension||Number(k.extension.id.slice(5))<s.serial)));
}
function readJ2(s:State,j:unknown,ids:Set<string>,j3Cap:boolean){
  if(!s.atelier?.bench2||!record(j)||Object.keys(j).some(k=>k!=='kits'&&k!=='on')||!Array.isArray(j.kits)||!j.kits.length||j.kits.length>100)return false;
  s.j2={kits:[]};
  for(const k of j.kits){
    if(!record(k)||Object.keys(k).some(key=>!['id','x','z','a','ramp','extension'].includes(key))||
      typeof k.id!=='string'||!/^pose-[1-9]\d{0,6}$/.test(k.id)||ids.has(k.id)||Number(k.id.slice(5))>s.serial||
      !finite(k.a,-100,100)||(k.ramp!==undefined&&k.ramp!==true)||!point(k))return false;
    const kit=k as J2Kit;ids.add(kit.id);
    if(kit.extension!==undefined){
      const e=kit.extension;
      if(!j3Cap||kit.ramp!==true||!record(e)||Object.keys(e).length!==1||typeof e.id!=='string'||!/^pose-[1-9]\d{0,6}$/.test(e.id)||ids.has(e.id)||
        Number(e.id.slice(5))<=Number(kit.id.slice(5))||Number(e.id.slice(5))>s.serial)return false;
      ids.add(e.id);
    }
    s.j2.kits.push(kit);
  }
  if(j3Cap!==s.j2.kits.some(k=>!!k.extension)||!j2CapValid(s)||s.j2.kits.some(k=>!j2ValidPlan(s,k).ok))return false;
  if(j.on!==undefined){
    if(!record(j.on)||Object.keys(j.on).length!==2||s.region!=='home'||atSea(s)||
      (j.on.part!=='ramp'&&j.on.part!=='deck'&&j.on.part!=='extension'))return false;
    const id=j.on.id;const k=s.j2.kits.find(k=>k.id===id&&k.ramp),p=k&&j2Plan(s,k);
    const e=k&&j3Plan(s,k);
    if(!p||(e?terraceHeight(p,e,{...s.player,surface:j.on.part},j2Ground(s)):
      j.on.part==='extension'?undefined:footHeight(p,{...s.player,surface:j.on.part},j2Ground(s)))===undefined)return false;
    s.j2.on=j.on as J2State['on'];
  }else if(s.region==='home'&&!atSea(s)&&s.j2.kits.some(k=>{
    const q=frame(k,-k.a).local(s.player);
    if(!k.ramp)return occupied(j2Deck(k),q,PLAYER_CLEARANCE);
    const p=j2Plan(s,k),e=j3Plan(s,k);return dist(s.player,k)<3.5&&(!p||(e?terraceHeight(p,e,{...s.player,surface:'ground'},j2Ground(s)):footHeight(p,{...s.player,surface:'ground'},j2Ground(s)))===undefined);
  }))return false;
  return true;
}
export function restore(raw:string,options:J6CodecOptions={}):State|null{
  if(typeof raw!=='string'||raw.length>170_000)return null;
  try{
    const j=JSON.parse(raw);
    const doorVersion=j?.version===DOOR_VERSION;
    const sailTokens=Array.isArray(j?.requires)?j.requires.filter((v:unknown)=>v===REFUGE_SAIL_CARRY_CAPABILITY):[],sailCap=doorVersion&&sailTokens.length===1;
    if(sailTokens.length>1||!doorVersion&&sailTokens.length||sailCap!==(j?.sailCarried!==undefined)||sailCap&&(j.sailCarried!==true||j.choice!=='toit'||j.cargo!=='absent'))return null;
    const benchCap=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(WORKBENCH_LOCAL_CAPABILITY);
    if(benchCap!==Boolean(Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b?.benchBasic!==undefined)))return null;
    if(benchCap&&j.atelier?.bench2!==true)return null;
    const j6Tokens=Array.isArray(j?.requires)?j.requires.filter(isJ6Capability):[],j6Token=j6Tokens[0],j6Cap=doorVersion&&j6Tokens.length===1;
    if(j6Tokens.length>1||!doorVersion&&j6Tokens.length||j6Cap!==(j?.j6!==undefined)||j6Cap&&(!allowsJ6Capability(j6Token,options)||j.j6?.version!==(j6Token===CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY?2:1)))return null;
    if(doorVersion&&(!readableV6Bases.includes(j.baseVersion)||capabilityStatus(j.requires,options)!=='readable'))return null;
    if(!doorVersion&&legacyCapabilityStatus(j?.requires)!=='readable')return null;
    const version=doorVersion?j.baseVersion:j?.version;
    const coastal=doorVersion&&Array.isArray(j.requires)?j.requires.find(isCoastalCapability):undefined;
    const constructionAngle=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_ANGLE_CAPABILITY);
    const j2Cap=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_J2_CAPABILITY);
    if(j2Cap!==(j.j2!==undefined)||(!doorVersion&&j.requires?.includes(CONSTRUCTION_J2_CAPABILITY)))return null;
    const j3Cap=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_J3_CAPABILITY);
    if(j3Cap&&!j2Cap||!doorVersion&&j.requires?.includes(CONSTRUCTION_J3_CAPABILITY))return null;
    const floorCap=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_FLOOR_CAPABILITY);
    if(!doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_FLOOR_CAPABILITY))return null;
    if(floorCap!==Boolean(Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b&&(b.floorBearing!==undefined||b.support!==undefined))))return null;
    const canopy=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_CANOPY_CAPABILITY);
    if(!doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_CANOPY_CAPABILITY))return null;
    if(canopy!==Boolean(Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b?.kind==='auvent')))return null;
    const windowWall=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_WINDOW_CAPABILITY);
    if(!doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_WINDOW_CAPABILITY))return null;
    if(windowWall!==Boolean(Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b?.kind==='fenetre')))return null;
    const windowShutters=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY);
    if(!doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY))return null;
    if(windowShutters&&!windowWall||windowShutters!==Boolean(Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b?.windowShutters!==undefined)))return null;
    const coveredLot=doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CANOPY_SAWING_CAPABILITY);
    if(!doorVersion&&Array.isArray(j.requires)&&j.requires.includes(CANOPY_SAWING_CAPABILITY))return null;
    if(coveredLot!==Boolean(Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b?.batch&&b.batch.covered!==undefined)))return null;
    // Only the original, pre-capability angle save may omit its angle token.
    if((floorCap||canopy||j2Cap||coveredLot||windowWall||j6Cap||sailCap||benchCap)&&!constructionAngle&&Array.isArray(j.buildings)&&j.buildings.some((b:Building)=>b?.kind==='caillebotis'&&b.angleSol!==undefined))return null;
    if(floorCap||canopy||j2Cap||coveredLot||windowWall||j6Cap||sailCap||benchCap){const expected=[...(coastal?[coastal]:[]),...(constructionAngle?[CONSTRUCTION_ANGLE_CAPABILITY]:[]),...(floorCap?[CONSTRUCTION_FLOOR_CAPABILITY]:[]),...(canopy?[CONSTRUCTION_CANOPY_CAPABILITY]:[]),...(j2Cap?[CONSTRUCTION_J2_CAPABILITY]:[]),...(j3Cap?[CONSTRUCTION_J3_CAPABILITY]:[]),...(coveredLot?[CANOPY_SAWING_CAPABILITY]:[]),...(windowWall?[CONSTRUCTION_WINDOW_CAPABILITY]:[]),...(windowShutters?[CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY]:[]),...(j6Cap?[j6Token!]:[]),...(sailCap?[REFUGE_SAIL_CARRY_CAPABILITY]:[]),...(benchCap?[WORKBENCH_LOCAL_CAPABILITY]:[])];if(j.requires.length!==expected.length||expected.some((v,i)=>v!==j.requires[i]))return null;}
    if(coastal&&(j.requires.length!==1+Number(constructionAngle)+Number(floorCap)+Number(canopy)+Number(j2Cap)+Number(j3Cap)+Number(coveredLot)+Number(windowWall)+Number(windowShutters)+Number(j6Cap)+Number(sailCap)+Number(benchCap)||j.voyage?.nav?.mode!=='sailing'))return null;
    if(constructionAngle&&(!Array.isArray(j.buildings)||!j.buildings.some((b:Building)=>b?.kind==='caillebotis'&&b.angleSol!==undefined)||j.requires.length!==1+Number(!!coastal)+Number(floorCap)+Number(canopy)+Number(j2Cap)+Number(j3Cap)+Number(coveredLot)+Number(windowWall)+Number(windowShutters)+Number(j6Cap)+Number(sailCap)+Number(benchCap)))return null;
    if((canopy||coveredLot)&&(!record(j.atelier)||j.atelier.bench2!==true))return null;
    const data=j?.aiguilles;
    const digue=j?.aulnaieDigue;
    const veillemer=j?.veillemerPassage;
    const ponton=j?.veillemerPonton,pontonAmarre=j?.aulnaieDocked;
    if(ponton!==undefined&&(!doorVersion||version===VERSION||ponton!==true||veillemer!==undefined))return null;
    if(pontonAmarre!==undefined&&(!ponton||pontonAmarre!==true))return null;
    if(veillemer!==undefined&&(!doorVersion||version===VERSION||veillemer!==true))return null;
    if(digue!==undefined&&(!doorVersion||version===VERSION||(digue!=='oseraie'&&digue!=='mare')))return null;
    if(data!==undefined&&(!doorVersion||version===VERSION||!record(data)||
       (!data.service&&!data.city)||Object.entries(data).some(([k,v])=>!['service','city'].includes(k)||v!==true)))return null;
    const cite:unknown=j?.cite;
    if(cite!==undefined&&(!doorVersion||version===VERSION||!record(cite)||
       (cite.ouvrage!=='ponton'&&cite.ouvrage!=='terrasses')||Object.keys(cite).some(k=>k!=='ouvrage'&&k!=='auPonton')||
       (cite.auPonton!==undefined&&(cite.auPonton!==true||cite.ouvrage!=='ponton'||pontonAmarre===true))))return null;
    const ouvrage=(cite as CiteAchevee|undefined)?.ouvrage;
    const openSea=version===OPEN_SEA_VERSION;
    const withCarrelet=version===CARRELET_VERSION||(openSea&&j.carrelet!==undefined);
    const withCable=version===CABLE_VERSION||((openSea||withCarrelet)&&j.cable!==undefined);
    const extended=openSea||withCarrelet||withCable||version===VOYAGE_VERSION;
    if(!j||(!extended&&version!==VERSION)||(!extended&&j.voyage!==undefined)||(!withCable&&j.cable!==undefined)||
      (!withCarrelet&&j.carrelet!==undefined)||j.generator!==GENERATOR||
      !Number.isInteger(j.seed)||!finite(j.seed,0,0xffffffff)||!finite(j.t,0,1e9)||
      !point(j.player,extended,ouvrage==='ponton'||!!coastal)||!j.bag||!Array.isArray(j.buildings)||j.buildings.length>101||!j.delta||
      !finite(j.serial,0,1e6)||!finite(j.died,0,1e6)||!finite(j.meal,0,55)||!finite(j.launchAt,0,j.t)||
      ![null,'toit','treuil'].includes(j.choice)||!['absent','enRoute','livre','pris'].includes(j.cargo)||
      typeof j.axe!=='boolean'||typeof j.dawn!=='boolean'||typeof j.visits?.ruins!=='boolean'||typeof j.enemySeen!=='boolean')return null;
    const pl=j.player as State['player'];
    if(!finite(pl.a,-10,10)||!finite(pl.hp,0,100)||!finite(pl.temp,0,100)||!finite(pl.stamina,0,100))return null;
    if(!resources.every(k=>Number.isInteger(j.bag[k])&&finite(j.bag[k],0,MATERIAL_LIMIT)))return null;
    const ids=new Set<string>(), crateShores=new Set<IslandId>();
    for(const b of j.buildings){
      const id=b?.id;
      if(!b||typeof id!=='string'||!/^pose-\d{1,7}$/.test(id)||ids.has(id)||!(['mur','feu','toit','etabli','scierie','jardin','casier'].includes(b.kind)||(doorVersion&&(b.kind==='porte'||(b.kind==='fenetre'&&windowWall)||(b.kind==='auvent'&&canopy)||(b.kind==='caillebotis'&&record(j.atelier)&&j.atelier.bench2===true))))||!finite(b.a,-100,100)||!point(b,extended))return null;
      if(extended&&groundWithCite(j.seed,b.x,b.z,ouvrage)<.36)return null;
      const site=b as Building;
      if(site.benchBasic!==undefined&&(site.kind!=='etabli'||site.benchBasic!==true||!benchCap))return null;
      // Windows have no door, production, bracing, support or metal-foot state.
      if(site.windowShutters!==undefined&&(site.kind!=='fenetre'||(site.windowShutters!=='open'&&site.windowShutters!=='closed')||!windowShutters))return null;
      if(site.kind==='fenetre'&&(!Number.isSafeInteger(j.serial)||Number(id.slice(5))<=0||Number(id.slice(5))>j.serial||Object.keys(site).some(k=>!['id','kind','x','z','a','windowShutters'].includes(k))))return null;
      if(site.angleSol!==undefined&&(site.kind!=='caillebotis'||!Number.isInteger(site.angleSol)||site.angleSol<40||site.angleSol>140))return null;
      if(site.doorOpen!==undefined&&(site.kind!=='porte'||site.doorOpen!==true))return null;
      if(site.kind==='casier'){
        const shore=legacyBuildingShore(site);
        if(crateShores.has(shore))return null;
        crateShores.add(shore);
      }
      if(site.crate!==undefined){
        const c=site.crate;
        if(site.kind!=='casier'||!record(c)||Object.keys(c).length!==crateResources.length||
          !crateResources.every(k=>Number.isInteger(c[k])&&finite(c[k],0,CRATE_LIMIT))||
          crateTotal(c)<1||crateTotal(c)>CRATE_LIMIT)return null;
      }
      if(site.braced!==undefined&&(site.kind!=='mur'||site.braced!==true))return null;
      if(site.roofPaid!==undefined&&(site.kind!=='toit'||site.roofPaid!==true))return null;
      if(site.batch!==undefined||site.improved!==undefined){
        if(site.kind!=='scierie'&&site.kind!=='jardin')return null;
        if(site.improved!==undefined&&site.improved!==true)return null;
        if(site.batch!==undefined&&(!site.batch||!finite(site.batch.start,0,j.t)||
          !jobs.some(r=>r.job===site.batch?.job&&r.kind===site.kind)))return null;
        if(site.batch?.covered!==undefined&&(!coveredLot||site.kind!=='scierie'||site.batch.job!=='sciage'||site.batch.covered!==true||
            Object.keys(site.batch).some(k=>!['job','start','covered'].includes(k))))return null;
      }
      ids.add(id);
    }
    if(j.enemyNight!==undefined&&(!Number.isInteger(j.enemyNight)||j.enemyNight<2||j.enemyNight%2!==0||j.enemyNight>Math.floor(j.t/900)))return null;
    if(doorVersion&&!sailCap&&!coastal&&data===undefined&&digue===undefined&&veillemer===undefined&&ponton===undefined&&cite===undefined&&!windowWall&&!j.buildings.some((b:Building)=>b.kind==='porte')&&(!record(j.atelier)||j.atelier.bench2!==true))return null;
    const e=j.enemy as Enemy|null;
    if(e&&(!point(e)||!finite(e.hp,1,42)||!finite(e.a,-10,10)||!finite(e.timer,-1e9,5)||!['traque','alerte','charge','fuite'].includes(e.phase)||typeof e.spent!=='boolean'))return null;
    if(e?.wallIntercepted!==undefined&&(e.wallIntercepted!==true||e.phase!=='charge'||e.spent))return null;
    const s=newWorld(j.seed);
    if(!applyDelta(s.nodes,j.delta)||!applyRegrowth(s.nodes,j.regrowth,j.t))return null;
    const known=j.seen===undefined?[]:j.seen;
    if(!Array.isArray(known)||known.length>4||known.some(id=>!reperes.includes(id))||new Set(known).size!==known.length)return null;
    const next:State={...s,seen:known,t:j.t,player:pl,bag:j.bag,buildings:j.buildings,enemy:e,choice:j.choice,...(sailCap?{sailCarried:true as const}:{}),cargo:j.cargo,launchAt:j.launchAt,
      axe:j.axe,visits:j.visits,dawn:j.dawn,died:j.died,meal:j.meal,enemySeen:j.enemySeen,...(j.enemyNight!==undefined?{enemyNight:j.enemyNight}:{}),serial:j.serial};
    if(!validCarriedSail(next))return null;
    if(j.atelier!==undefined){
      const a=j.atelier;
      if(!record(a)||
        Object.keys(a).some(k=>!['corde','planche','pic','cape','lame',...workshopUpgrades].includes(k))||
        workshopUpgrades.some(k=>a[k]!==undefined&&(!doorVersion||a[k]!==true||a.bench2!==true))||
        (a.axe2===true&&(!j.axe||a.lame!==true))||(a.pick2===true&&a.pic!==true)||(a.jacket2===true&&a.cape!==true)||

        !['corde','planche'].every(k=>Number.isInteger(a[k])&&finite(a[k],0,99))||
        !['pic','cape','lame'].every(k=>typeof a[k]==='boolean'))return null;
      next.atelier=a as Workshop;
    }
    if(canopy){
      const g=(x:number,z:number)=>groundWithCite(j.seed,x,z,ouvrage);
      if(next.buildings.some(b=>b.kind==='auvent'&&(!canopyGroundValid(b,g)||!canopyCiteAllowed(j.seed,b,ouvrage)||next.buildings.some(other=>other!==b&&!(isQuestSailRoof(next,other)&&Number(other.id.slice(5))>Number(b.id.slice(5)))&&canopyConflict(b,other,g)))))return null;
    }
    if(digue)next.aulnaieDigue=digue;
    if(veillemer)next.veillemerPassage=true;
    if(ponton)next.veillemerPonton=true;
    if(data){if(data.service===true)next.aiguillesServiceOpen=true;if(data.city===true)next.aiguillesCitySeen=true;}
    if(cite!==undefined)next.cite=cite as CiteAchevee;
    if(floorCap&&(!validateSupportGraph(next.buildings,(x,z)=>constructionGround(next,x,z))||
      next.buildings.some(b=>b.floorBearing&&(!floorCiteAllowed(next,b)||dist(b,next.chart.docks[legacyBuildingShore(b)].land)<3.35))||
      next.buildings.some(b=>(b.floorBearing||b.support)&&next.buildings.some(o=>bearingPairConflicts(next,b,o)))))return null;
    if(extended){
      const v:unknown=j.voyage;
      if(!record(v)||v.shoalGenerator!==SHOAL_GENERATOR_VERSION||pl.hp<=0||
        (openSea?(!navigationUnlocked(next)||legacyVoyage(next)):!legacyVoyage(next))||
        ((data!==undefined||digue!==undefined||veillemer!==undefined||ponton!==undefined||cite!==undefined)&&!v.shoalVisited)||(v.region!=='home'&&v.region!=='shoal')||(v.passage!=='large'&&v.passage!=='chenal')||
        typeof v.shoalVisited!=='boolean'||(v.region==='shoal'&&!v.shoalVisited)||
        (v.reserveSeen!==undefined&&(v.reserveSeen!==true||!v.shoalVisited))||!applyDelta(next.shoal.nodes,v.delta)||!applyRegrowth(next.shoal.nodes,v.regrowth,next.t))return null;
      if(!v.shoalVisited&&(next.shoal.nodes.some(n=>n.left!==n.max)||next.buildings.some(b=>legacyBuildingShore(b)==='shoal')))return null;
      const nav=decodeNavigation(sailingChart(next),sailingPorts(next),v.nav);
      if(!nav||(openSea&&!v.shoalVisited&&nav.mode==='moored'&&v.passage==='large'))return null;
      if((pontonAmarre||next.cite?.auPonton)&&(nav.mode!=='moored'||nav.dock!=='shoal'||v.region!=='shoal'))return null;
      if(pontonAmarre)next.aulnaieDocked=true;
      if(nav.mode==='sailing'){
        if(nav.lastDock!==v.region||dist(nav,pl)>1e-8||Math.abs(pl.a-nav.heading)>1e-8)return null;
      }else{
        next.region=v.region;
        // La validation historique du joueur à pied est distincte du classement des ouvrages.
        if(nav.dock!==v.region||walkingHeight(next,pl.x,pl.z)<.30||(pl.x>110)!==(v.region==='shoal'))return null;
      }
      next.region=v.region;next.passage=v.passage;next.shoalVisited=v.shoalVisited;next.nav=nav;
      if(offshoreExtension(next)!==coastal)return null;
      if(v.reserveSeen===true)next.shoalReserveSeen=true;
      if(v.briseVent!==undefined){
        if(!v.shoalVisited||v.briseVent!==true)return null;
        next.shoalWindKnown=true;
      }
      if(v.patelleHp!==undefined){
        if(!v.shoalVisited||!finite(v.patelleHp,0,PATELLE_HP)||!Number.isInteger(v.patelleHp))return null;
        next.patelle=hurtPatelle(initialPatelle(),PATELLE_HP-v.patelleHp);
      }
    }
    if(withCable){
      const route=worldCableRoute(next),reserve=cableReserve(next,route);
      const cable=restoreCableLedger(route,j.cable);
      if(!next.shoalVisited||!reserve||!cable||cable.cable.phase==='aReparer'||
        cable.reserveLeft!==reserve.left||cable.stone!==next.bag.pierre)return null;
      next.cable=cable.cable;
    }
    if(withCarrelet){
      const c:unknown=j.carrelet;
      if(!next.shoalVisited||!record(c)||Object.keys(c).length!==3||c.version!==1||
        typeof c.caught!=='boolean'||!record(c.state)||
        !Number.isInteger(c.state.anchor)||!finite(c.state.anchor,0,8))return null;
      const site=counterweightSite(next,c.state.anchor);
      if(!site)return null;
      const state=readCounterweight(site,c.state,counterweightOperator(next));
      if(!state||(c.caught&&state.block.place!=='mounted'))return null;
      next.carrelet={state,caught:c.caught};
    }
    if(j2Cap&&!readJ2(next,j.j2,ids,j3Cap))return null;
    if(windowWall&&(!j2Cap&&!j2CapValid(next)||next.buildings.some(b=>b.kind==='fenetre'&&(!windowGroundValid(next,b)||next.buildings.some(o=>o!==b&&paroi(o.kind)&&conflit(b,o))))))return null;
    if(j6Cap){const j6=validateJ6NativeRecord(next,j.j6);if(!j6)return null;next.j6=j6;}
    discover(next);return next;
  }catch{return null;}
}


const workshopUpgrades=['bench2','axe2','pick2','jacket2'] as const;
type WorkshopUpgrade=typeof workshopUpgrades[number];
type Workshop=Partial<Record<WorkshopUpgrade,true>>&{corde:number;planche:number;pic:boolean;cape:boolean;lame:boolean};
export function stock(s:State):Workshop{
  return s.atelier??{corde:0,planche:0,pic:false,cape:false,lame:false};
}
type Material=Resource|'corde'|'planche';
type Recipe={id:'axe'|'meal'|'soup'|'bandage'|keyof Workshop;name:string;effect:string;cost:Partial<Record<Material,number>>;bench?:boolean};
export const recipes:Recipe[]=[
  {id:'axe',name:'Hache de silex',cost:toolsCost,effect:'Coupe jusqu’à 3 bois par geste.'},
  {id:'corde',name:'Corde tressée',cost:{fibre:2},effect:'Lie les outils et les vêtements.'},
  {id:'planche',name:'Planche taillée',cost:{bois:2},effect:'Débite du bois avec la hache.'},
  {id:'pic',name:'Pic de carrier',bench:true,cost:{planche:1,corde:1,pierre:3},effect:'Récolte jusqu’à 3 pierres par geste.'},
  {id:'cape',name:'Cape doublée',bench:true,cost:{corde:2,fibre:2},effect:'Réduit de moitié le froid à terre.'},
  {id:'lame',name:'Tranchant renforcé',bench:true,cost:{planche:1,corde:1,pierre:4},effect:'La hache inflige 34 dégâts au lieu de 23 et économise 1 souffle par coupe.'},
  {id:'bandage',name:'Pansement',cost:{fibre:2,baies:1},effect:'Soigne immédiatement 25 points de vie.'},
  {id:'soup',name:'Infusion chaude',cost:{baies:2,bois:1},effect:'Rend 40 de chaleur et 35 de souffle au feu.'},
  {id:'meal',name:'Manger une baie',cost:{baies:1},effect:'Rend jusqu’à 22 de souffle et accélère sa récupération pendant 55 s.'},
  {id:'bench2',name:'Établi II',bench:true,cost:{planche:4,corde:2,pierre:5},effect:'Rénove l’établi accessible le plus proche et apprend les plans II, utilisables à chaque établi. Les anciennes recettes restent disponibles.'},
  {id:'axe2',name:'Hache II · Coin de fendage',bench:true,cost:{planche:2,corde:1,pierre:3},effect:'Jusqu’à 4 bois par geste sur les pins qui repoussent, 5 souffle par coupe ; combat inchangé.'},
  {id:'pick2',name:'Pic II · Pointe ajustée',bench:true,cost:{planche:2,corde:1,pierre:4},effect:'Jusqu’à 4 pierres et 3 souffle dans les gisements ordinaires renouvelables ; réserve de basalte inchangée.'},
  {id:'jacket2',name:'Veste II · Surcape huilée',bench:true,cost:{planche:1,corde:2,fibre:4},effect:'Sous la pluie, réduit encore de 40 % le froid qui passe la cape. Ne réchauffe pas et n’arrête pas le froid.'}
];
export function benchPhysicalII(s:State,b:Building){return b.kind==='etabli'&&!!s.atelier?.bench2&&!b.benchBasic;}
function benchInReach(s:State,b:Building){return b.kind==='etabli'&&legacyBuildingShore(b)===s.region&&dist(b,s.player)<=CAMP_REACH;}
export function benchAccessible(s:State,b:Building){return !j6On(s)&&benchInReach(s,b)&&!stationPartitionReason(s,b);}
export function workshopPartitionReason(s:State){
  if(j6On(s)||workshopNear(s))return '';
  return s.buildings.filter(b=>benchInReach(s,b)).map(b=>stationPartitionReason(s,b)).find(Boolean)??'';
}
export function trainingBench(s:State){return s.buildings.filter(b=>benchAccessible(s,b)).sort((a,b)=>dist(a,s.player)-dist(b,s.player)||a.id.localeCompare(b.id))[0];}
export function workshopNear(s:State){return s.buildings.some(b=>benchAccessible(s,b));}
export function recipeState(s:State,r:Recipe){
  const a=stock(s),items={...s.bag,corde:a.corde,planche:a.planche};
  const parts=(Object.keys(r.cost) as Material[]).filter(k=>r.cost[k]).map(k=>({key:k,have:items[k],need:r.cost[k]!}));
  const id=r.id;
  const upgrade=workshopUpgrades.find(key=>key===id);
  const why=atSea(s)?'Accoste d’abord':
    (id==='axe'?s.axe:id==='pic'||id==='cape'||id==='lame'?a[id]:upgrade?a[upgrade]:false)?'Équipé':
    (id==='corde'||id==='planche')&&a[id]>=99?'Stock plein':
    (id==='planche'||id==='lame')&&!s.axe?'Hache requise':
    r.bench&&!workshopNear(s)||id==='bench2'&&!trainingBench(s)?(workshopPartitionReason(s)||'Établi à proximité requis'):
    upgrade&&upgrade!=='bench2'&&!a.bench2?'Établi II requis':
    id==='axe2'&&(!s.axe||!a.lame)?'Hache et tranchant renforcé requis':
    id==='pick2'&&!a.pic?'Pic de carrier requis':
    id==='jacket2'&&!a.cape?'Cape doublée requise':
    id==='bandage'&&s.player.hp>=100?'Vie pleine':
    id==='meal'&&s.bag.baies>0&&berryRecoveryFull(s)?'Déjà rassasié et en forme':
    id==='soup'&&!warmth(s).fire?'Feu allumé requis':
    id==='soup'&&s.player.temp>=100&&s.player.stamina>=100?'Déjà en forme':
    parts.some(p=>p.have<p.need)?'Matériaux manquants':'';
  return {why,parts};
}
export function assemble(s:State,id:string):Result{
  invalidateLocalSupply(s);
  const r=recipes.find(item=>item.id===id);
  if(!r)return refused('Recette inconnue');
  const {why,parts}=recipeState(s,r);
  if(why)return refused(why);
  if(id==='axe')return craft(s);
  if(id==='meal')return eat(s);
  const a=stock(s);
  for(const {key,need} of parts){
    if(key==='planche'||key==='corde')a[key]-=need;
    else s.bag[key]-=need;
  }
  if(id==='bandage')s.player.hp=Math.min(100,s.player.hp+25);
  else if(id==='soup'){
    s.player.temp=Math.min(100,s.player.temp+40);
    s.player.stamina=Math.min(100,s.player.stamina+35);
  }else{
    if(id==='corde'||id==='planche')a[id]++;
    if(id==='lame'||id==='cape'||id==='pic')a[id]=true;
    const upgrade=workshopUpgrades.find(key=>key===id);if(upgrade)a[upgrade]=true;
    if(id==='bench2'){const chosen=trainingBench(s);for(const b of s.buildings)if(b.kind==='etabli'&&b!==chosen)b.benchBasic=true;}
    s.atelier=a;
  }
  return accepted(r.name+' · '+r.effect);
}

/** J5: optional, explicit, short and physically reachable local supply.
 * No change to assemble(), historical storage gestures or saved fields. */
type LocalSupplyRecipe='planche'|'corde';
type LocalSupplyResource='bois'|'fibre';
export type LocalSupplyPlan=Readonly<{recipe:LocalSupplyRecipe;benchId:string;crateId:string;
  fromBag:Readonly<Partial<Record<LocalSupplyResource,number>>>;fromCrate:Readonly<Partial<Record<LocalSupplyResource,number>>>;
  output:Readonly<Partial<Record<LocalSupplyRecipe,number>>>}>;
export type LocalSupplyPreview=Result&{plan?:LocalSupplyPlan};
type LocalSupplyQuote={bench:Building;box:Building;recipe:LocalSupplyRecipe;resource:LocalSupplyResource;fromBag:number;fromCrate:number};
type LocalSupplyRecord={state:State;epoch:object;raw:string;quote:LocalSupplyQuote};
const localSupplyPlans=new WeakMap<LocalSupplyPlan,LocalSupplyRecord>();
const SUPPLY_REACH=3.5;
function localSupplyRoute(s:State,from:P,to:P){
  if(legacyBuildingShore(from)!==s.region||legacyBuildingShore(to)!==s.region||dist(from,to)>SUPPLY_REACH||
    insideSolid(s,from,PLAYER_CLEARANCE)||insideSolid(s,to,PLAYER_CLEARANCE)||solidHit(s,from,to,PLAYER_CLEARANCE)||solidHit(s,to,from,PLAYER_CLEARANCE))return false;
  const steps=Math.max(1,Math.ceil(dist(from,to)/TERRAIN_PROBE)),nodes=nodesOn(s,s.region);
  let previous=from;
  const dryClear=(p:P)=>walkingHeight(s,p.x,p.z)>=.30&&legacyBuildingShore(p)===s.region&&
    !nodes.some(n=>solidRadius(n)>0&&dist(n,p)<solidRadius(n)+PLAYER_CLEARANCE);
  if(!dryClear(from))return false;
  for(let i=1;i<=steps;i++){
    const p={x:from.x+(to.x-from.x)*i/steps,z:from.z+(to.z-from.z)*i/steps};
    if(!dryClear(p)||j6GroundBlocked(s,previous,p,PLAYER_CLEARANCE,J6.bodyHeight)||Math.abs(walkingHeight(s,p.x,p.z)-walkingHeight(s,previous.x,previous.z))>TERRAIN_RISE||
      !terrainWalkable(s,previous,p)||!terrainWalkable(s,p,previous))return false;
    previous=p;
  }
  return true;
}
function localSupplyApproach(s:State,b:Building,points:readonly (readonly [number,number])[]){
  const axis=frame(b,-b.a);return points.some(([x,z])=>{const q=axis.normal(x,z);return localSupplyRoute(s,s.player,{x:b.x+q.x,z:b.z+q.z});});
}
function quoteLocalSupply(s:State,id:string,benchId:string,crateId:string):Result&{quote?:LocalSupplyQuote}{
  if(id!=='planche'&&id!=='corde')return refused('L’appoint local est réservé aux planches et cordes.');
  if(s.j2?.on||j6On(s))return refused('Redescends au sol et approche le poste et le casier.');
  if(atSea(s)||s.player.hp<=0||!Number.isFinite(s.player.x+s.player.z)||legacyBuildingShore(s.player)!==s.region)return refused('Accoste et approche du poste de cette rive.');
  const find=(key:string,kind:Build)=>{
    if(typeof key!=='string'||!/^pose-\d{1,7}$/.test(key)||Number(key.slice(5))<1||Number(key.slice(5))>s.serial)return;
    const matches=s.buildings.filter(b=>b.id===key);return matches.length===1&&matches[0].kind===kind?matches[0]:undefined;
  };
  const bench=find(benchId,'etabli'),box=find(crateId,'casier');
  if(!bench||!box)return refused('Choisis un établi construit et un casier précis.');
  if([bench,box].some(b=>!Number.isFinite(b.x+b.z+b.a)||Math.abs(b.a)>100||constructionGround(s,b.x,b.z)<.36)||bench.support)
    return refused('Le poste et le casier doivent reposer sur cette rive.');
  if(box.support){
    const ids=box.support.floors;
    if(!Array.isArray(ids)||ids.length!==1||!s.buildings.some(f=>f.id===ids[0]&&f.floorBearing===true)||
      !supportFor('casier',box,s.buildings,(x,z)=>constructionGround(s,x,z),ids).ok)return refused('Appui du casier indisponible.');
  }
  if(legacyBuildingShore(bench)!==s.region||legacyBuildingShore(box)!==s.region||dist(s.player,bench)>SUPPLY_REACH||
    dist(s.player,box)>SUPPLY_REACH||dist(bench,box)>SUPPLY_REACH)return refused('Le poste et le casier doivent être sur cette rive, chacun à moins de 3,5 m.');
  // Strictly use the *current* door collision. No hypothetical open gate, no global pathfinding.
  if(!localSupplyApproach(s,bench,[[0,.80],[-.70,.80],[.70,.80]]))return refused('Approche la face de travail de l’établi par un passage libre.');
  if(!localSupplyApproach(s,box,[[.9,0],[-.9,0],[0,.70],[0,-.70]])||box.support&&!crateAccess(s,box,true))
    return refused('Aucun accès court libre au casier : ouvre la porte ou approche-toi.');
  const r=recipes.find(r=>r.id===id)!,resource:LocalSupplyResource=id==='planche'?'bois':'fibre';
  const need=r.cost[resource];
  if(need!==2||Object.values(r.cost).filter(n=>n).length!==1)return refused('Recette locale non disponible.');
  const have=s.bag[resource],c=box.crate,output=stock(s)[id];
  if(!Number.isInteger(have)||have<0||have>MATERIAL_LIMIT||!Number.isInteger(output)||output<0||output>99||
    c&&(!crateResources.every(k=>Number.isInteger(c[k])&&c[k]>=0&&c[k]<=CRATE_LIMIT)||crateTotal(c)>CRATE_LIMIT))return refused('Stock invalide.');
  const state=recipeState(s,r);if(state.why&&state.why!=='Matériaux manquants')return refused(state.why);
  const fromBag=Math.min(have,need),fromCrate=need-fromBag;
  if(fromCrate>(c?.[resource]??0))return refused('Le casier choisi ne contient pas l’appoint manquant.');
  return {...accepted('Appoint local prêt à confirmer.'),quote:{bench,box,recipe:id,resource,fromBag,fromCrate}};
}
export function previewLocalSupply(s:State,id:string,benchId:string,crateId:string):LocalSupplyPreview{
  const r=quoteLocalSupply(s,id,benchId,crateId),q=r.quote;if(!q)return {ok:r.ok,why:r.why};
  let raw:string;try{raw=serialize(s);}catch{return refused('Carnet incohérent. Reprends l’aperçu.');}
  const plan:LocalSupplyPlan=Object.freeze({recipe:q.recipe,benchId:q.bench.id,crateId:q.box.id,
    fromBag:Object.freeze({[q.resource]:q.fromBag}),fromCrate:Object.freeze({[q.resource]:q.fromCrate}),output:Object.freeze({[q.recipe]:1})});
  localSupplyPlans.set(plan,{state:s,epoch:localSupplyEpoch(s),raw,quote:q});
  return {...accepted('Appoint local prêt à confirmer.'),plan};
}
export function cancelLocalSupply(s:State,plan:LocalSupplyPlan){if(localSupplyPlans.get(plan)?.state===s)localSupplyPlans.delete(plan);}
export function commitLocalSupply(s:State,plan:LocalSupplyPlan):Result{
  const saved=localSupplyPlans.get(plan);if(!saved)return refused('Aucun appoint préparé. Reprends l’aperçu.');
  localSupplyPlans.delete(plan); // A confirmation is single-use, including failed/replayed ones.
  if(saved.state!==s||localSupplyEpochs.get(s)!==saved.epoch)return refused('Le camp ou le carnet a changé. Reprends l’aperçu.');
  const r=quoteLocalSupply(s,plan.recipe,plan.benchId,plan.crateId),q=r.quote;if(!q)return {ok:r.ok,why:r.why};
  let raw:string;try{raw=serialize(s);}catch{return refused('Carnet incohérent. Reprends l’aperçu.');}
  const old=saved.quote;
  if(raw!==saved.raw||q.bench!==old.bench||q.box!==old.box||q.recipe!==old.recipe||q.resource!==old.resource||q.fromBag!==old.fromBag||q.fromCrate!==old.fromCrate)
    return refused('Le camp ou le stock a changé. Reprends l’aperçu.');
  // Run the unchanged recipe against a private draft of both inventories.
  // No temporary deposit into the live bag, no partial live debit or output.
  const draft:State={...s,bag:{...s.bag,[q.resource]:s.bag[q.resource]+q.fromCrate},atelier:{...stock(s)}};
  const result=assemble(draft,q.recipe);if(!result.ok)return result;
  const nextCrate=q.fromCrate?{...q.box.crate!,[q.resource]:q.box.crate![q.resource]-q.fromCrate}:undefined;
  invalidateLocalSupply(s);
  s.bag[q.resource]=draft.bag[q.resource];s.atelier=draft.atelier;
  if(nextCrate){if(crateTotal(nextCrate))q.box.crate=nextCrate;else delete q.box.crate;moveEpochs.delete(q.box);}
  return accepted(result.why+(q.fromCrate?' · '+materialQuantity(q.resource,q.fromCrate)+' du casier choisi.':''));
}

// Endpoints follow the local X axis of the rendered wall.
export function resolveWallJoint(s:State,p:P,a:number):JointResolution{
  let nearest=p,limit=.94,anchor:JointAnchor|undefined;
  for(const b of s.buildings)if(paroi(b.kind)){
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=b.x+1.3*(i*Math.cos(b.a)+j*Math.cos(a));
      const z=b.z+1.3*(i*Math.sin(b.a)+j*Math.sin(a));
      const gap=dist(p,{x,z});
      if(gap<limit&&(dist(b,{x,z})>=1.7||paroiFixe(b.kind)&&angleAigu(b,{x,z,a}))){nearest={x,z};limit=gap;anchor={kind:'extrémité',ids:[b.id],point:{x:b.x+1.3*i*Math.cos(b.a),z:b.z+1.3*i*Math.sin(b.a)}};}
    }
  }
  return {pose:{...nearest,a},...(anchor?{anchor}:{})};
}
export function joinWall(s:State,p:P,a:number):P{const {pose}=resolveWallJoint(s,p,a);return {x:pose.x,z:pose.z};}

export const jobs=[
  {kind:'jardin',job:'fruit',name:'Baies',input:'baies',cost:1,output:'baies',amount:4,seconds:90},
  {kind:'jardin',job:'lin',name:'Lin',input:'fibre',cost:1,output:'fibre',amount:5,seconds:75},
  {kind:'scierie',job:'sciage',name:'Débit',input:'bois',cost:3,output:'planche',amount:3,seconds:45}
] as const;
type Job=typeof jobs[number]['job'];
export const buildingNames:Record<Build,string>={auvent:'Auvent de travail',caillebotis:'Caillebotis',casier:'Casier de repli',jardin:'Potager',scierie:'Scierie',feu:'Feu',toit:'Abri',mur:'Mur',porte:'Porte',fenetre:'Mur à fenêtre I',etabli:'Établi'};
export const CANOPY_SAWING_FACTOR=.9;
/** Only the exact authored, dry-ground work socket applies. A nearby or
 * misaligned ordinary roof never changes an outside batch. */
export function coveredSawing(s:State,b:Building){
  if(b.kind!=='scierie'||!s.atelier?.bench2||atSea(s)||legacyBuildingShore(b)!==s.region)return false;
  const ground=(x:number,z:number)=>constructionGround(s,x,z);
  return s.buildings.some(c=>c.kind==='auvent'&&legacyBuildingShore(c)===legacyBuildingShore(b)&&
    canopySocketFits(c,b,ground)&&canopyGroundValid(c,ground));
}
function batchDuration(b:Building,recipe:typeof jobs[number],covered:boolean){
  return recipe.seconds/(b.improved?2:1)*(covered&&recipe.job==='sciage'?CANOPY_SAWING_FACTOR:1);
}
export function nextProductionDuration(s:State,b:Building,job:Job){
  const recipe=jobs.find(j=>j.job===job&&j.kind===b.kind);
  return recipe?batchDuration(b,recipe,job==='sciage'&&coveredSawing(s,b)):undefined;
}
function newBatch(s:State,b:Building,job:Job):NonNullable<Building['batch']>{
  return {job,start:s.t,...(job==='sciage'&&coveredSawing(s,b)?{covered:true as const}:{})};
}
export function production(b:Building,time:number){
  const batch=b.batch;
  if(!batch)return;
  const recipe=jobs.find(j=>j.job===batch.job&&j.kind===b.kind)!;
  const duration=batchDuration(b,recipe,batch.covered===true);
  const remaining=Math.max(0,duration-(time-batch.start));
  return {recipe,remaining,progress:1-remaining/duration};
}
export function salvage(s:State,b:Building){
  // Historic saves did not distinguish the roof made from the free sail from a paid roof.
  const possibleSail=b.kind==='toit'&&!b.roofPaid&&s.choice==='toit'&&b.a===0&&dist(b,s.shelter)<1e-6;
  // Mur II stores the paid reinforcement as braced, independently of ferrage
  // and of the improved flag used by production buildings.
  const parts=b.kind==='fenetre'&&b.windowShutters!==undefined?WINDOW_SHUTTERS_COST:b.kind==='mur'&&b.braced?BRACE_COST:b.improved?{planche:2,corde:1}:{planche:0,corde:0};
  return {materials:possibleSail?empty():{...costs[b.kind]},...parts};
}
export function salvageText(s:State,b:Building){
  const r=salvage(s,b);
  const part=(n:number,name:string)=>n?n+' '+name+(n>1?'s':''):'';
  return [costText(r.materials),part(r.planche,'planche'),part(r.corde,'corde')].filter(Boolean).join(' · ');
}
export function crateTotal(c?:Crate){
  return c?crateResources.reduce((sum,k)=>sum+c[k],0):0;
}
// Supported and J6 crates retain their qualified approach; ordinary grounded
// crates use their historical reach with the actual current partition check.
function qualifiedCrateApproach(s:State,b:Building){return !!b.support||s.j6!==undefined&&s.region==='home'&&legacyBuildingShore(b)==='home';}
function directCrateAccess(s:State,b:Building){
  return qualifiedCrateApproach(s,b)?crateAccess(s,b,true):crateWallClear(s,b);
}
export function cratePartitionReason(s:State,b:Building){
  return b.kind==='casier'&&!qualifiedCrateApproach(s,b)&&!crateWallClear(s,b)?'Une paroi bloque le casier. Fais le tour ou ouvre la porte.':'';
}
export function transferCrate(s:State,id:string,resource:CrateResource,direction:'deposit'|'withdraw',amount=1):Result{
  invalidateLocalSupply(s);
  const b=s.buildings.find(o=>o.id===id&&o.kind==='casier');
  if(!b||atSea(s)||dist(s.player,b)>3.5||!directCrateAccess(s,b))return refused(b&&cratePartitionReason(s,b)||'Approche du casier par un accès libre à moins de 3,5 m.');
  if(amount>1&&legacyBuildingShore(b)!==s.region)return refused('Approche du casier de cette rive.');
  if(!crateResources.includes(resource)||!Number.isSafeInteger(amount)||amount<1||amount>CRATE_LIMIT)return refused('Ce matériau ou cette quantité ne se range pas ici.');
  const c=b.crate??{bois:0,pierre:0,fibre:0};
  if(direction==='deposit'){
    if(crateTotal(c)+amount>CRATE_LIMIT)return refused('Casier plein.');
    if(s.bag[resource]<amount)return refused('Ce matériau manque dans le sac.');
    s.bag[resource]-=amount;c[resource]+=amount;
  }else if(direction==='withdraw'){
    if(c[resource]<amount)return refused('Ce matériau manque dans le casier.');
    if(s.bag[resource]+amount>MATERIAL_LIMIT)return refused('Le sac ne peut pas prendre ce matériau.');
    s.bag[resource]+=amount;c[resource]-=amount;
  }else return refused('Opération indisponible.');
  if(crateTotal(c)>0)b.crate=c;else delete b.crate;
  moveEpochs.delete(b);
  return accepted(direction==='deposit'?'Déposé : '+materialQuantity(resource,amount)+'.':'Retiré : '+materialQuantity(resource,amount)+'.');
}
export function withdrawCrate(s:State,id:string):Result{
  invalidateLocalSupply(s);
  const b=s.buildings.find(o=>o.id===id&&o.kind==='casier');
  if(!b||atSea(s)||dist(s.player,b)>3.5||!directCrateAccess(s,b))return refused(b&&cratePartitionReason(s,b)||'Approche du casier par un accès libre à moins de 3,5 m.');
  const c=b.crate;
  if(!c||!crateTotal(c))return refused('Le casier est vide.');
  if(crateResources.some(k=>s.bag[k]+c[k]>MATERIAL_LIMIT))return refused('Le sac ne peut pas prendre tout le contenu. Retire les matériaux séparément.');
  for(const k of crateResources)s.bag[k]+=c[k];
  delete b.crate;moveEpochs.delete(b);
  return accepted('Dans le sac : '+costText({...c,baies:0})+'.');
}
/** A3: one native price for launch and mature collect+restart. The optional
 * crate is a precise explicit choice, never the first nearby inventory. */
export type SawmillAction='launch'|'collect-restart';
export type SawmillQuote=Readonly<{action:SawmillAction;sawId:string;sawPose:Readonly<P&{a:number}>;crateId:string|null;cratePose:Readonly<P&{a:number}>|null;lot:Readonly<NonNullable<Building['batch']>>|null;bagBefore:number;crateBefore:number;planksBefore:number;fromBag:number;fromCrate:number;output:number;collect:number;duration:number;covered:boolean}>;
export type SawmillPlan=Readonly<{quote:SawmillQuote}>;
export type SawmillPreview=Result&{plan?:SawmillPlan};
type SawmillNative={quote:SawmillQuote;saw:Building;box?:Building;crate?:Crate;support?:Building;bag:Bag;atelier:State['atelier'];lot:Building['batch'];batch:NonNullable<Building['batch']>};
const sawmillPlans=new WeakMap<SawmillPlan,{state:State;epoch:object;raw:string;native:SawmillNative}>();
function sawmillPrice(s:State,id:string,action:SawmillAction,crateId?:string):Result&{native?:SawmillNative}{
 const find=(key:string,kind:Build)=>{if(typeof key!=='string'||!/^pose-\d{1,7}$/.test(key)||Number(key.slice(5))<1||Number(key.slice(5))>s.serial)return;const a=s.buildings.filter(b=>b.id===key);return a.length===1&&a[0].kind===kind?a[0]:undefined;};
 const saw=find(id,'scierie');
 if(!saw||!Number.isFinite(s.player.x+s.player.z+saw.x+saw.z+saw.a)||atSea(s)||j6On(s)||s.player.hp<=0||legacyBuildingShore(saw)!==s.region||legacyBuildingShore(s.player)!==s.region||dist(s.player,saw)>CAMP_REACH)return refused('Approche la scierie de cette rive.');
 const partition=stationPartitionReason(s,saw);if(partition)return refused(partition);
 const lot=saw.batch,collect=action==='collect-restart'?3:0;
 if(action!=='launch'&&action!=='collect-restart')return refused('Débit indisponible.');
 if(action==='launch'&&lot)return refused('Termine et récupère la production.');
 if(collect&&(!lot||lot.job!=='sciage'||production(saw,s.t)?.remaining!==0))return refused('Lot non prêt ou périmé.');
 const bag=s.bag.bois,planks=stock(s).planche;
 if(!Number.isInteger(bag)||bag<0||bag>MATERIAL_LIMIT||!Number.isInteger(planks)||planks<0||planks>99)return refused('Stock invalide.');
 if(collect&&planks+collect>99)return refused('Libère de la place pour 3 planches.');
 const fromBag=Math.min(3,bag),fromCrate=3-fromBag;let box:Building|undefined,support:Building|undefined;
 if(fromCrate){
  if(!crateId)return refused('Il manque '+fromCrate+' bois dans le sac. Choisis un casier à portée.');
  box=find(crateId,'casier');
  if(!box||!Number.isFinite(box.x+box.z+box.a)||s.buildings.filter(o=>o.kind==='casier'&&legacyBuildingShore(o)===s.region).length!==1||legacyBuildingShore(box)!==s.region||s.j2?.on||dist(s.player,box)>SUPPLY_REACH||dist(saw,box)>SUPPLY_REACH)return refused('Choisis un casier de cette rive, à moins de 3,5 m de toi et de la scierie.');
  if(box.support){const ids=box.support.floors;if(!Array.isArray(ids)||ids.length!==1||!(support=s.buildings.find(f=>f.id===ids[0]&&f.floorBearing===true))||!supportFor('casier',box,s.buildings,(x,z)=>constructionGround(s,x,z),ids).ok)return refused('Appui du casier indisponible.');}
  if(!localSupplyApproach(s,saw,[[0,.85],[-.7,.85],[.7,.85],[0,-.85],[-1.4,0],[1.4,0]])||!localSupplyApproach(s,box,[[.9,0],[-.9,0],[0,.70],[0,-.70]])||!crateAccess(s,box,true))return refused('Aucun accès court libre au casier et à la scierie : ouvre la porte ou approche-toi.');
  const c=box.crate;if(!c||!crateResources.every(k=>Number.isInteger(c[k])&&c[k]>=0&&c[k]<=CRATE_LIMIT)||crateTotal(c)>CRATE_LIMIT||c.bois<fromCrate)return refused('Le casier choisi ne contient pas les '+fromCrate+' bois manquants.');
 }else if(crateId)return refused('Le sac suffit : aucun appoint nécessaire.');
 const batch=newBatch(s,saw,'sciage'),duration=nextProductionDuration(s,saw,'sciage')!;
 const pose=(b:Building)=>Object.freeze({x:b.x,z:b.z,a:b.a}),quote:SawmillQuote=Object.freeze({action,sawId:id,sawPose:pose(saw),crateId:box?.id??null,cratePose:box?pose(box):null,lot:lot?Object.freeze({...lot}):null,bagBefore:bag,crateBefore:box?.crate?.bois??0,planksBefore:planks,fromBag,fromCrate,output:3,collect,duration,covered:batch.covered===true});
 return {...accepted('Débit prêt à confirmer.'),native:{quote,saw,box,crate:box?.crate,support,bag:s.bag,atelier:s.atelier,lot,batch}};
}
export function quoteSawmill(s:State,id:string,action:SawmillAction,crateId?:string):Result&{quote?:SawmillQuote}{const r=sawmillPrice(s,id,action,crateId);return r.native?{ok:true,why:r.why,quote:r.native.quote}:{ok:false,why:r.why};}
export function scierieCrateWood(s:State,id:string,crateId?:string){return crateId?quoteSawmill(s,id,'launch',crateId).quote?.fromCrate??0:0;}
export function previewSawmill(s:State,id:string,action:SawmillAction,crateId?:string):SawmillPreview{
 const r=sawmillPrice(s,id,action,crateId);if(!r.native)return {ok:false,why:r.why};let raw:string;try{raw=serialize(s);}catch{return refused('Carnet incohérent.');}
 const plan=Object.freeze({quote:r.native.quote});sawmillPlans.set(plan,{state:s,epoch:localSupplyEpoch(s),raw,native:r.native});return {...accepted(r.why),plan};
}
export function cancelSawmill(s:State,plan:SawmillPlan){if(sawmillPlans.get(plan)?.state===s)sawmillPlans.delete(plan);}
function applySawmill(s:State,n:SawmillNative):Result{
 const q=n.quote;invalidateLocalSupply(s);
 s.bag.bois-=q.fromBag;
 if(n.box){const c=n.box.crate!;c.bois-=q.fromCrate;if(!crateTotal(c))delete n.box.crate;moveEpochs.delete(n.box);}
 if(q.collect){const a=stock(s);a.planche+=q.collect;s.atelier=a;}
 n.saw.batch=n.batch;moveEpochs.delete(n.saw);
 return accepted((q.collect?'Récolte · +3 planches · Nouveau lot lancé.':n.batch.covered?'Débit sous auvent · durée −10% verrouillée.':'Débit en cours.')+(q.fromCrate?' '+q.fromCrate+' bois pris dans le casier.':'')+' Ferme le carnet pour laisser passer le temps.');
}
export function commitSawmill(s:State,plan:SawmillPlan):Result{
 const old=sawmillPlans.get(plan);if(!old)return refused('Aucun devis préparé.');sawmillPlans.delete(plan);
 if(old.state!==s||localSupplyEpochs.get(s)!==old.epoch)return refused('Le camp a changé. Reprends le devis.');
 const q=old.native.quote,r=sawmillPrice(s,q.sawId,q.action,q.crateId??undefined),n=r.native;if(!n)return {ok:false,why:r.why};let raw:string;try{raw=serialize(s);}catch{return refused('Carnet incohérent.');}
 if(raw!==old.raw||n.saw!==old.native.saw||n.box!==old.native.box||n.crate!==old.native.crate||n.support!==old.native.support||n.bag!==old.native.bag||n.atelier!==old.native.atelier||n.lot!==old.native.lot||JSON.stringify(n.quote)!==JSON.stringify(q))return refused('Le lot, le camp ou le stock a changé. Reprends le devis.');
 return applySawmill(s,n);
}
function productionCollectionRejection(s:State,output:Resource|'planche',amount:number):string|null{
  if(output==='planche')return stock(s).planche+amount>99?'Utilise des planches pour libérer de la place.':null;
  return s.bag[output]+amount>MATERIAL_LIMIT?'Sac plein.':null;
}
/** Un vrai lot de scierie récupérable dans Camp, même quand le bouton de terrain sert au canot. */
export function readyPlanksNearby(s:State):number{
  if(atSea(s))return 0;
  for(const b of s.buildings){
    if(b.kind!=='scierie'||legacyBuildingShore(b)!==s.region||dist(s.player,b)>CAMP_REACH||stationPartitionReason(s,b))continue;
    const lot=production(b,s.t);
    if(lot&&lot.remaining===0&&!productionCollectionRejection(s,lot.recipe.output,lot.recipe.amount))return lot.recipe.amount;
  }
  return 0;
}
const BRACE_COST={planche:2,corde:1};
const WINDOW_SHUTTERS_COST={planche:2,corde:1};
export function windowShuttersUpgradeBlocker(s:State,id:string):string|null{
  const b=s.buildings.find(o=>o.id===id);
  if(!b||b.kind!=='fenetre'||b.windowShutters!==undefined)return 'Cette fenêtre ne peut pas être améliorée.';
  if(atSea(s)||legacyBuildingShore(b)!==s.region||dist(s.player,b)>CAMP_REACH)return 'Approche-toi de la fenêtre.';
  const partition=paroiActionReason(s,b);if(partition)return partition;
  if(!s.buildings.some(o=>benchAccessible(s,o)&&dist(o,b)<=CAMP_REACH))return workshopPartitionReason(s)||'Il faut un établi à proximité de la fenêtre et du joueur.';
  const a=stock(s);return a.planche<WINDOW_SHUTTERS_COST.planche||a.corde<WINDOW_SHUTTERS_COST.corde?'Il faut 2 planches et 1 corde.':null;
}
export function wallBraceBlocker(s:State,id:string):string|null{
  const wall=s.buildings.find(b=>b.id===id);
  if(!wall||wall.kind!=='mur'||wall.braced)return 'Ce mur ne peut pas être renforcé.';
  if(atSea(s)||legacyBuildingShore(wall)!==s.region||dist(s.player,wall)>CAMP_REACH)return 'Approche-toi du mur.';
  const partition=paroiActionReason(s,wall);if(partition)return partition;
  if(!s.buildings.some(b=>benchAccessible(s,b)&&dist(b,wall)<=CAMP_REACH))
    return workshopPartitionReason(s)||'Il faut un établi à proximité du mur et du joueur.';
  const a=stock(s);
  return a.planche<BRACE_COST.planche||a.corde<BRACE_COST.corde?'Il faut 2 planches et 1 corde.':null;
}
export function manage(s:State,id:string,action:Job|'collect'|'collect-restart'|'cancel-production'|'improve'|'brace'|'remove'|'sciage-casier'|'upgrade-window'|'open-window'|'close-window',expectedBatch?:Building['batch']):Result{
  invalidateLocalSupply(s);
  const b=s.buildings.find(o=>o.id===id);
  if(!b||j6On(s)||atSea(s)||dist(s.player,b)>CAMP_REACH)return refused('Approche-toi à moins de 3,5 m.');
  const partition=stationPartitionReason(s,b);if(partition)return refused(partition);
  if(action==='sciage-casier')return refused('Choisis un casier et confirme le devis.');
  if(b.kind==='scierie'&&(action==='sciage'||action==='collect-restart')){
    if(action==='collect-restart'&&(!expectedBatch||expectedBatch!==b.batch))return refused('Lot sélectionné périmé.');
    const r=sawmillPrice(s,id,action==='sciage'?'launch':'collect-restart');return r.native?applySawmill(s,r.native):{ok:false,why:r.why};
  }
  if(action==='upgrade-window'){
    const why=windowShuttersUpgradeBlocker(s,id);if(why)return refused(why);
    const a=stock(s);a.planche-=WINDOW_SHUTTERS_COST.planche;a.corde-=WINDOW_SHUTTERS_COST.corde;s.atelier=a;
    b.windowShutters='open';return accepted('Mur à fenêtre II · Volets ouverts. Fermés, ils coupent le vent du Goulet dans les conditions usuelles.');
  }
  if(action==='open-window'||action==='close-window'){
    if(b.kind!=='fenetre'||b.windowShutters===undefined||legacyBuildingShore(b)!==s.region)return refused('Approche d’un mur à fenêtre II.');
    const partition=paroiActionReason(s,b);if(partition)return refused(partition);
    const state=action==='open-window'?'open':'closed';
    if(b.windowShutters===state)return refused('Les volets sont déjà dans cette position.');
    b.windowShutters=state;return accepted(state==='open'?'Volets ouverts · pas de pare-vent.':'Volets fermés · pare-vent du Goulet selon la position.');
  }
  if(action==='brace'){
    const why=wallBraceBlocker(s,id);
    if(why)return refused(why);
    const a=stock(s);a.planche-=BRACE_COST.planche;a.corde-=BRACE_COST.corde;
    b.braced=true;
    return accepted('Mur II · Repousse le Fend-Sel si le mur intercepte sa charge.');
  }
  const current=production(b,s.t);
  if(current){
    if(action==='cancel-production'){if(!expectedBatch||expectedBatch!==b.batch)return refused('Lot sélectionné périmé.');if(legacyBuildingShore(b)!==s.region)return refused('Approche de la station.');delete b.batch;if(b.kind==='scierie')moveEpochs.delete(b);return accepted('Lot abandonné · aucun matériau rendu.');}
    if((action!=='collect'&&action!=='collect-restart')||current.remaining>0)return refused('Termine et récupère la production.');
    const {amount,output,input,cost,job}=current.recipe,blocked=productionCollectionRejection(s,output,amount);
    if(blocked)return refused(blocked);
    const restart=action==='collect-restart';
    if(restart&&(!expectedBatch||expectedBatch!==b.batch))return refused('Lot sélectionné périmé.');
    if(restart&&(legacyBuildingShore(b)!==s.region||s.bag[input]+(output===input?amount:0)<cost))return refused('Intrant manquant pour relancer le lot.');
    const next=restart?newBatch(s,b,job):undefined;
    if(output==='planche'){
      const a=stock(s);
      a.planche+=amount;s.atelier=a;
    }else s.bag[output]+=amount;
    delete b.batch;
    if(next){s.bag[input]-=cost;b.batch=next;}
    if(b.kind==='scierie')moveEpochs.delete(b);
    return accepted('Récolte · +'+materialQuantity(output,amount)+(restart?' · Nouveau lot lancé.':''));
  }
  if(action==='remove'){
    const partition=paroiActionReason(s,b);if(partition)return refused(partition);
    if(b.floorBearing){const dependents=supportDependents(b.id,s.buildings);if(dependents.length)return refused('Casier '+dependents.join(', ')+' repose ici · démonte-le d’abord.');if(floorContains(b,s.player))return refused('Quitte le plancher avant de le démonter.');}
    if((b.support||b.kind==='casier')&&!directCrateAccess(s,b))return refused(cratePartitionReason(s,b)||'Approche du casier par un accès libre.');
    if(crateTotal(b.crate))return refused('Vide le casier avant de le démonter.');
    const refund=salvage(s,b),a=stock(s),description=salvageText(s,b);
    if(resources.some(k=>s.bag[k]+refund.materials[k]>MATERIAL_LIMIT)||
      a.planche+refund.planche>99||a.corde+refund.corde>99)return refused('Libère de la place avant de démonter.');
    for(const k of resources)s.bag[k]+=refund.materials[k];
    if(refund.planche||refund.corde){a.planche+=refund.planche;a.corde+=refund.corde;s.atelier=a;}
    if(b.kind==='casier')moveEpochs.delete(b);
    s.buildings.splice(s.buildings.indexOf(b),1);
    return accepted(description?'Matériaux rendus : '+description+'.':'Abri démonté · aucun matériau de fabrication à rendre.');
  }
  if(action==='improve'&&!b.improved&&(b.kind==='jardin'||b.kind==='scierie')){
    const a=stock(s);
    if(a.planche<2||a.corde<1)return refused('Il faut 2 planches et 1 corde.');
    a.planche-=2;a.corde--;b.improved=true;
    if(b.kind==='scierie')moveEpochs.delete(b);
    return accepted('Amélioration terminée · Temps de production divisé par deux.');
  }
  const job=jobs.find(j=>j.kind===b.kind&&j.job===action);
  if(!job)return refused('Opération indisponible.');
  if(s.bag[job.input]<job.cost)return refused('Pas assez de matériaux.');
  const batch=newBatch(s,b,job.job);
  s.bag[job.input]-=job.cost;
  b.batch=batch;
  if(b.kind==='scierie')moveEpochs.delete(b);
  return accepted((batch.covered?'Débit sous auvent · durée −10% verrouillée':job.name+' en cours')+' · Ferme le carnet pour laisser passer le temps.');
}

/** J6 P1b LAB only: native read-only adapter, never called by gameplay/UI.
 * No State fields, paid command, J6 capability, epoch or ticket exported here.
 * Legacy heights are not all qualified for 3D coexistence. Exact historical
 * polygons/reservations are explicit conservative NO-GO for projected overlap,
 * NOT fabricated vertical colliders or a promise of passage under old roofs. */
export type J6LegacyObstruction={owner:string;family:string;source:'construction-envelope'|'movement-hull'|'J2/J3-envelope'|'future-sail';policy:'native-projection-unqualified-height';polygon:P[]};
export type J6NativeAudit=Result&{legacy?:LegacySummary;stock?:Funds;obstructions?:J6LegacyObstruction[]};
function j6LegacySummary(s:State):LegacySummary|undefined{
  const count=s.buildings.length+j2Parts(s),ids=[...s.buildings.map(b=>b.id),...(s.j2?.kits.flatMap(k=>k.extension?[k.id,k.extension.id]:[k.id])??[])];
  if(!Number.isSafeInteger(s.serial)||s.serial<0||ids.some(id=>!/^pose-[1-9][0-9]*$/.test(id)||!Number.isSafeInteger(Number(id.slice(5)))||Number(id.slice(5))>s.serial)||new Set(ids).size!==ids.length||!j2CapValid(s))return;
  const last=s.buildings.find(b=>b.id==='pose-'+s.serial),free=last&&s.choice==='toit'&&last.kind==='toit'&&last.roofPaid===undefined&&last.x===s.shelter.x&&last.z===s.shelter.z&&last.a===0&&Object.keys(last).every(k=>['id','kind','x','z','a'].includes(k))&&ids.every(id=>id===last.id||Number(id.slice(5))<s.serial);
  return {count,ids,...(free?{freeSailLastId:last!.id}:{})};
}
function j6HullPoints(body:ReturnType<typeof rectangle>,origin:P,angle=0){const f=frame(origin,angle);return body.edges.map(e=>{const q=f.normal(e.a[0],e.a[1]);return {x:origin.x+q.x,z:origin.z+q.z};});}
function j6NativeObstructions(s:State,reserveBothDoors=false):J6LegacyObstruction[]|undefined{
  const out:J6LegacyObstruction[]=[];
  const add=(owner:string,family:string,source:J6LegacyObstruction['source'],p:P[])=>{if(p.length<3||p.some(q=>!Number.isFinite(q.x+q.z)))return false;out.push({owner,family,source,policy:'native-projection-unqualified-height',polygon:p});return true;};
  for(const b of s.buildings){
    // A future/unknown build cannot silently be treated as a point or air.
    if(!Object.hasOwn(costs,b.kind)||!Number.isFinite(b.x+b.z+b.a))return;
    if(legacyBuildingShore(b)!=='home')continue;
    for(const p of constructionEnvelope(b))if(!add(b.id,b.kind,'construction-envelope',p))return;
    for(const body of reserveBothDoors&&b.kind==='porte'?[WALL,...OPEN_DOOR]:buildingBodies(b))if(!add(b.id,b.kind,'movement-hull',j6HullPoints(body,b,paroi(b.kind)?b.a:-b.a)))return;
  }
  for(const k of s.j2?.kits??[]){
    if(!Number.isFinite(k.x+k.z+k.a)||!j2ValidPlan(s,k).ok)return;
    for(const p of j2Envelope(k))if(!add(k.id,'J2/J3','J2/J3-envelope',p))return;
    for(const body of k.ramp?[j2Deck(k),J2_RAMP]:[j2Deck(k)])if(!add(k.id,'J2/J3','movement-hull',j6HullPoints(body,k,-k.a)))return;
  }
  for(const h of REFUGE)if(!add('refuge','refuge','movement-hull',j6HullPoints(h,s.shelter)))return;
  for(const h of VESTIGES_BODIES)if(!add('vestiges','vestiges','movement-hull',j6HullPoints(h,s.ruins)))return;
  if(!s.choice||s.sailCarried)for(const p of constructionEnvelope({...s.shelter,a:0,kind:'toit'}))if(!add('voile-future','toit','future-sail',p))return;
  return out;
}
/** Audit uses the actual native bag and atelier, no player inventory proxy or
 * free-sail boolean supplied by callers. Snapshot is newly copied data. */
export function auditJ6NativeReadOnly(s:State):J6NativeAudit{return j6NativeAudit(s);}
function j6NativeAudit(s:State,reserveBothDoors=false):J6NativeAudit{
  try{const legacy=j6LegacySummary(s),obstructions=j6NativeObstructions(s,reserveBothDoors);if(!legacy||!obstructions)return refused('État ou géométrie historique non qualifiés.');
    const a=stock(s),funds:Funds={bag:{bois:s.bag.bois,pierre:s.bag.pierre},atelier:{planche:a.planche,corde:a.corde}};
    if(![funds.bag.bois,funds.bag.pierre].every(n=>Number.isInteger(n)&&n>=0&&n<=MATERIAL_LIMIT)||![funds.atelier.planche,funds.atelier.corde].every(n=>Number.isInteger(n)&&n>=0&&n<=99))return refused('Stock historique invalide.');
    return {...accepted('Audit J6 LAB : projection historique uniquement.'),legacy,stock:funds,obstructions};
  }catch{return refused('État ou géométrie historique non qualifiés.');}
}
function j6VolumePolygon(p:J6Pose,v:J6Volume){const b=v.bounds;return [j6WorldPoint(p,b.xMin,b.zMin),j6WorldPoint(p,b.xMax,b.zMin),j6WorldPoint(p,b.xMax,b.zMax),j6WorldPoint(p,b.xMin,b.zMax)];}
function j6NativeGuard(s:State,geometry:AuthorityGeometry,obstructions:J6LegacyObstruction[],observe?:AssemblyFailureSink):string|null{
  const deny=(d:AssemblyFailure)=>{observe?.(d);return d.why;};
  // Polygons are exact native projections, not arbitrary AABB approximations.
  // Refuse intersecting unqualified height, even a hypothetical vertical fit.
  for(const o of obstructions){
    const p=o.polygon,area=p.reduce((n,q,i)=>{const next=p[(i+1)%p.length];return n+q.x*next.z-next.x*q.z;},0);
    if(!Number.isFinite(area)||Math.abs(area)<1e-7)return 'Géométrie historique non qualifiée : '+o.family;
    const hull=polygon((area>0?p:[...p].reverse()).map(q=>[q.x,q.z] as const));
    for(const {refId,plan} of geometry.plans){
      const volume=plan.volumes.find(v=>polygonsOverlap(j6VolumePolygon(plan.pose,v),p));
      if(volume)return deny({cause:'legacy-volume',why:'Coexistence historique non qualifiée : '+o.family,obstructionId:o.owner,memberId:volume.id,referenceId:refId});
      for(const route of plan.routes){
        let point:P|undefined;
        const hit=route.sweeps.find(v=>{if(occupied(hull,v.from,PLAYER_CLEARANCE)){point={x:v.from.x,z:v.from.z};return true;}
          if(occupied(hull,v.to,PLAYER_CLEARANCE)){point={x:v.to.x,z:v.to.z};return true;}
          return !!sweep(hull,v.from,v.to,PLAYER_CLEARANCE);
        });
        if(hit)return deny({cause:'legacy-route',why:'Accès historique non qualifié : '+o.family,obstructionId:o.owner,referenceId:refId,routeId:route.id,...(point?{point}:{}),segment:{from:{x:hit.from.x,z:hit.from.z},to:{x:hit.to.x,z:hit.to.z}}});
      }
    }
  }
  // Preserve the actual native crate access criterion (including native door
  // alternatives, support floor height, terrain and solid collisions). The
  // candidate adds only its actual XZ×Y sweep; never inserts fake Buildings.
  const blocks=(from:P,to:P,h:(p:P)=>number)=>{
    const steps=Math.max(1,Math.ceil(dist(from,to)/TERRAIN_PROBE));let prev=from,y=h(prev);if(!Number.isFinite(y))return true;
    for(let i=1;i<=steps;i++){const q={x:from.x+(to.x-from.x)*i/steps,z:from.z+(to.z-from.z)*i/steps},ny=h(q);if(!Number.isFinite(ny))return true;
      for(const {plan} of geometry.plans){const a=j6LocalPoint(plan.pose,prev.x,prev.z),b=j6LocalPoint(plan.pose,q.x,q.z);if(j6Sweep(a,b,y,ny,plan.volumes)||j6Sweep(a,b,y+.05,ny+.05,plan.volumes))return true;}prev=q;y=ny;
    }return false;
  };
  const crate=s.buildings.find(b=>b.kind==='casier'&&legacyBuildingShore(b)==='home'&&crateAccess(s,b,false,undefined,true)&&!crateAccess(s,b,false,undefined,true,blocks));if(crate)return deny({cause:'access',why:'Laisse un accès praticable au casier.',obstructionId:crate.id});
  return null;
}
export type J6NativeReadOnlyPreview=Result&{quote?:{cost:Cost;memberId:string;refId:string;datum:number};legacy?:LegacySummary};
function j6ReadOnlyActor(s:State){
  return !(s.region!=='home'||atSea(s)||s.j2?.on||heldCounterweight(s)||!s.atelier?.bench2||!s.buildings.some(b=>b.kind==='etabli')||Math.abs(playerFootHeight(s)-constructionGround(s,s.player.x,s.player.z))>1e-8||insideSolid(s,s.player,PLAYER_CLEARANCE));
}
function j6ReadOnlyContext(s:State,obstructions:J6LegacyObstruction[],revision:number,report?:(reason:string|null)=>void,observe?:AssemblyFailureSink):AuthorityContext{
  return {revision,terrain:(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};},options:()=>({obstacles:[],permitted:(x,z)=>!j2Protected(s,{x,z})}),guard:(_before,_after,geometry)=>{const reason=j6NativeGuard(s,geometry,obstructions,observe);report?.(reason);return reason===null;}};
}
/** LAB read-only witness of the existing native J5 invalidation. It proves
 * only commands already invalidating this epoch, not unhooked direct writes. */
export function readJ6NativeLabEpoch(s:State){return localSupplyEpoch(s);}
/** Pure candidate inputs, never a native purchase or an activated J6 record.
 * No caller-supplied cost, terrain, eligibility or guard. */
export function readJ6NativeLabSnapshot(s:State,epoch:number,revision:number){
  if(s.j6!==undefined||!j6ReadOnlyActor(s)||!Number.isSafeInteger(revision)||revision<0)return;
  const a=auditJ6NativeReadOnly(s);if(!a.ok||!a.legacy||!a.stock||!a.obstructions)return;
  const snap=createAuthority({epoch,serial:s.serial,stock:a.stock,legacy:a.legacy,player:{owner:'player',x:s.player.x,z:s.player.z,region:s.region,atSea:atSea(s),bench2:!!s.atelier?.bench2,occupation:null}});
  if(!snap.ok)return;
  return {bytes:serialize(s),facts:JSON.stringify(s),authority:snap.state,context:j6ReadOnlyContext(s,a.obstructions,revision)};
}
/** D/L first placement only. No ticket or mutable authority returned: no paid
 * native entrypoint until separate State/CAS/legacy-save integration approval. */
export function previewJ6NativeReadOnly(s:State,intent:{kind:'D'|'L';pose:J6Pose;mode:J6Mode;perimeter?:'left'|'right'}):J6NativeReadOnlyPreview{
  if(s.j6!==undefined)return refused('Carnet J6 LAB : aucune pose native activée.');
  if(!intent||!['D','L'].includes(intent.kind)||Object.keys(intent).some(k=>!['kind','pose','mode','perimeter'].includes(k)))return refused('Plan J6 LAB non qualifié.');
  if(!j6ReadOnlyActor(s))return refused('Assise J6 sur le sol du Rivage, Établi II acquis et joueur à terre requis.');
  const a=auditJ6NativeReadOnly(s);if(!a.ok||!a.legacy||!a.stock||!a.obstructions)return refused(a.why);
  const init:AuthorityInit={epoch:0,serial:s.serial,stock:a.stock,legacy:a.legacy,player:{owner:'player',x:s.player.x,z:s.player.z,region:s.region,atSea:atSea(s),bench2:!!s.atelier?.bench2,occupation:null}};
  const snap=createAuthority(init);if(!snap.ok)return refused(snap.why);let reason:string|null=null;
  const context=j6ReadOnlyContext(s,a.obstructions,0,r=>{reason=r;});
  const q=previewAuthority(snap.state,{action:'new',kind:intent.kind,pose:intent.pose,mode:intent.mode,...(intent.perimeter?{perimeter:intent.perimeter}:{})},context);
  if(!q.ok)return refused(reason??q.why);
  const ticket=q.ticket,datum=ticket.preview.plans[0].plan.datum;
  return {...accepted('Plan J6 LAB : devis en lecture seule, pose indisponible.'),legacy:a.legacy,quote:{cost:{...ticket.cost},memberId:ticket.memberId,refId:ticket.refId,datum}};
}

/** Codec-LAB opt-in only. A valid record is *not* a playable J6 state: default
 * restore/future readers, including title and import, block this capability.
 * Re-derive every real D/L support/price/route from immutable reference records. */
function validateJ6NativeRecord(s:State,j:unknown,onGeometry?:(g:AuthorityGeometry)=>void):J6Record|undefined{
  if(!record(j)||(j.version!==1&&j.version!==2)||Object.keys(j).some(k=>!['version','references',...(j.version===2?['on']:[])].includes(k))||Object.keys(j).length!==(j.version===2&&Object.hasOwn(j,'on')?3:2)||!Array.isArray(j.references)||!j.references.length||j.references.length>100||!s.atelier?.bench2||!Number.isSafeInteger(s.serial)||s.serial<0||s.serial>1e6)return;
  const v2=j.version===2;if(Object.hasOwn(j,'on')&&(!v2||!record(j.on)||Object.keys(j.on).length!==2||typeof j.on.refId!=='string'||typeof j.on.surfaceId!=='string'))return;let previous=0;
  for(const r of j.references){
    if(!record(r)||Object.keys(r).some(k=>!['reference','owner','perimeter','members'].includes(k))||r.owner!=='player'||!record(r.reference)||typeof r.reference.id!=='string'||!/^j6-[1-9]\d{0,6}$/.test(r.reference.id)||!point(r.reference.pose)||!record(r.reference.pose)||!finite((r.reference.pose as P&{a?:unknown}).a,-100,100)||!finite(r.reference.datum,.36,150)||!Array.isArray(r.members)||!r.members.length||r.members.length>(v2?4:2))return;
    const id=Number(r.reference.id.slice(3));if(id<=previous||id>s.serial)return;previous=id;
    if(r.members.some(m=>!record(m)||!(m.kind==='D'||m.kind==='L'||v2&&(m.kind==='B'||m.kind==='H'))))return;
  }
  const derived=deriveJ6NativeGeometry(s,j.references as AuthorityReference[],v2);if(!derived)return;
  const {geometry,context}=derived,refs=j.references as AuthorityReference[];
  const on=v2&&record(j.on)?j.on as unknown as J6LiveOccupation:undefined;
  if(on){
    if(s.region!=='home'||atSea(s)||s.j2?.on||heldCounterweight(s)||s.player.hp<=0||on.surfaceId==='ground')return;
    const entry=qualifyNativePlan(geometry,context,refs,on.refId);if(!entry)return;
    const w={x:s.player.x,z:s.player.z,surfaceId:on.surfaceId},y=entry.motion.height(w);if(y===undefined||!entry.motion.occupies(w))return;
    for(const {refId,plan} of geometry.plans)if(refId!==on.refId){const q=j6LocalPoint(plan.pose,w.x,w.z);if(j6Sweep(q,q,y,y,plan.volumes))return;}
  }else if(s.region==='home'&&!atSea(s)){
    const y=legacyPlayerFootHeight(s);if(!Number.isFinite(y))return;
    for(const {refId,plan} of geometry.plans){const q=j6LocalPoint(plan.pose,s.player.x,s.player.z);if(j6Sweep(q,q,y,y,plan.volumes)){
      if(!v2||s.j2?.on||Math.abs(y-constructionGround(s,s.player.x,s.player.z))>1e-8)return;
      const e=qualifyNativePlan(geometry,context,refs,refId);if(!e||e.motion.advance({x:s.player.x,z:s.player.z,surfaceId:'ground'},0,0).blocked)return;
    }}
  }
  const copy=structuredClone(j) as J6Record;
  function freeze<T>(v:T):T{if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
  onGeometry?.(geometry);
  return freeze(copy);
}

/** V2 LAB only: a real native-world payment, separate from read-only V1.
 * Ground-only actor; no runtime/UI importer or production release. */
export type J6LiveTicket=Readonly<Pick<AuthorityTicket,'intent'|'memberId'|'refId'|'cost'|'direction'|'preview'>>;
type J6LivePreview={ok:true;why:string;ticket:J6LiveTicket}|{ok:false;why:string};
type J6LiveWitness={owner:State;epoch:object;bytes:string;facts:string;bag:State['bag'];atelier:State['atelier'];player:State['player'];j2:State['j2'];j6:State['j6'];buildings:State['buildings'];members:Building[];native:AuthorityTicket};
const j6LiveWitnesses=new WeakMap<J6LiveTicket,J6LiveWitness>(),j6LiveLatest=new WeakMap<State,J6LiveTicket>();
const j6LiveRefuse=(why:string)=>({ok:false as const,why});
function revokeJ6Live(s:State){const t=j6LiveLatest.get(s);if(t)j6LiveWitnesses.delete(t);j6LiveLatest.delete(s);}
export function cancelJ6LiveLab(s:State,ticket:J6LiveTicket){if(j6LiveLatest.get(s)===ticket)revokeJ6Live(s);}
function j6LiveInputs(s:State,observe?:AssemblyFailureSink){
 if(s.j6?.version===1||j6On(s)||s.player.hp<=0||!j6ReadOnlyActor(s))return;
 if(s.j6!==undefined&&!validateJ6NativeRecord(s,s.j6))return;
 const a=j6NativeAudit(s,true);if(!a.ok||!a.legacy||!a.stock||!a.obstructions)return;
 const snap=createAuthority({epoch:0,serial:s.serial,stock:a.stock,legacy:a.legacy,player:{owner:'player',x:s.player.x,z:s.player.z,region:s.region,atSea:atSea(s),bench2:!!s.atelier?.bench2,occupation:null}});if(!snap.ok)return;
 const authority:AuthorityState={...snap.state,references:s.j6?.references??[]};
 return {authority,context:j6ReadOnlyContext(s,a.obstructions,0,undefined,observe)};
}
function j6Current(s:State,w:J6LiveWitness){
 return s===w.owner&&localSupplyEpoch(s)===w.epoch&&s.bag===w.bag&&s.atelier===w.atelier&&s.player===w.player&&s.j2===w.j2&&s.j6===w.j6&&s.buildings===w.buildings&&s.buildings.length===w.members.length&&w.members.every((b,i)=>s.buildings[i]===b)&&JSON.stringify(s)===w.facts&&serialize(s)===w.bytes;
}
export function previewJ6LiveLab(s:State,intent:AuthorityIntent,observe?:AssemblyFailureSink):J6LivePreview{
 revokeJ6Live(s);let detail:AssemblyFailure|undefined;const capture:AssemblyFailureSink=d=>{detail??=d;};
 const deny=(why:string)=>{observe?.(detail??{cause:'authority',why});return j6LiveRefuse(why);};
 try{
  const epoch=localSupplyEpoch(s),input=j6LiveInputs(s,observe?capture:undefined);if(!input)return deny('Assise J6 sur le sol du Rivage, Établi II acquis et joueur à terre requis.');
  const q=previewAuthority(input.authority,intent,input.context,observe?capture:undefined);if(!q.ok)return deny(q.why);
  const native=q.ticket,ticket:J6LiveTicket=Object.freeze({intent:native.intent,memberId:native.memberId,refId:native.refId,cost:native.cost,direction:native.direction,preview:native.preview});
  const w:J6LiveWitness={owner:s,epoch,bytes:serialize(s),facts:JSON.stringify(s),bag:s.bag,atelier:s.atelier,player:s.player,j2:s.j2,j6:s.j6,buildings:s.buildings,members:[...s.buildings],native};if(!j6Current(s,w))return deny('Aperçu périmé.');
  j6LiveWitnesses.set(ticket,w);j6LiveLatest.set(s,ticket);return {ok:true,why:'Devis J6 LAB natif.',ticket};
 }catch{return deny('Contexte J6 indisponible.');}
}
function j6CanWrite(s:State,record:J6Record|undefined){
 const writable=(o:object,k:string)=>{const d=Object.getOwnPropertyDescriptor(o,k);return !!d&&'value'in d&&d.writable===true;};
 const j=Object.getOwnPropertyDescriptor(s,'j6');
 return writable(s,'serial')&&['bois','pierre'].every(k=>writable(s.bag,k))&&!!s.atelier&&['planche','corde'].every(k=>writable(s.atelier!,k))&&
  (record?j?writable(s,'j6'):Object.isExtensible(s):!j||j.configurable===true);
}
export function commitJ6LiveLab(s:State,ticket:J6LiveTicket):Result&{receipt?:AuthorityReceipt}{
 const w=j6LiveWitnesses.get(ticket);if(!w||w.owner!==s||j6LiveLatest.get(s)!==ticket)return refused('Aperçu périmé.');
 revokeJ6Live(s); // consume before revalidation; no replay even if it fails
 try{
  if(!j6Current(s,w))return refused('Aperçu périmé.');const input=j6LiveInputs(s);if(!input)return refused('Contexte J6 indisponible.');
  const r=commitAuthority(input.authority,w.native,input.context);if(!r.ok)return r;
  const native=r.state,after:State={...s,bag:{...s.bag,...native.stock.bag},atelier:{...s.atelier!,...native.stock.atelier},serial:native.serial};
  if(native.references.length){const record:J6LiveRecord={version:2,references:structuredClone(native.references)};after.j6=record;const checked=validateJ6NativeRecord(after,record);if(!checked||checked.version!==2)return refused('Carnet J6 incohérent.');after.j6=checked;}else delete after.j6;
  serialize(after);if(!j6Current(s,w)||!j6CanWrite(s,after.j6))return refused('Aperçu périmé.');
  invalidateLocalSupply(s);Object.assign(s.bag,native.stock.bag);Object.assign(s.atelier!,native.stock.atelier);s.serial=after.serial;
  if(after.j6)s.j6=after.j6;else delete s.j6;
  return {...accepted(r.receipt.direction==='debit'?'Ouvrage J6 LAB posé.':'Ouvrage J6 LAB démonté.'),receipt:r.receipt};
 }catch{return refused('Contexte J6 indisponible.');}
}

/** Actual native J6 geometry once per stable immutable record and geometry key. */
type J6Motion=NonNullable<ReturnType<typeof qualifyAssemblyTraversal>>;
type J6Entry={refId:string;motion:J6Motion};
function deriveJ6NativeGeometry(s:State,refs:AuthorityReference[],v2:boolean):{geometry:AuthorityGeometry;context:AuthorityContext}|undefined{
 const home=s.region==='home'?s:{...s,region:'home' as const};
 const audit=j6NativeAudit(home,v2);if(!audit.ok||!audit.legacy||!audit.stock||!audit.obstructions)return;
 const state:AuthorityState={serial:s.serial,epoch:0,stock:audit.stock,legacy:audit.legacy,player:{owner:'player',x:s.player.x,z:s.player.z,region:s.region,atSea:atSea(s),bench2:true,occupation:null},references:refs};
 const context:AuthorityContext={revision:0,terrain:(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};},options:()=>({obstacles:[],permitted:(x,z)=>!j2Protected(home,{x,z})}),guard:()=>false};
 const d=authorityGeometry(state,context);if(!d.ok)return;const geometry={plans:d.plans,units:d.units};if(j6NativeGuard(home,geometry,audit.obstructions))return;
 return {geometry,context};
}
function qualifyNativePlan(g:AuthorityGeometry,c:AuthorityContext,refs:AuthorityReference[],refId:string):J6Entry|undefined{
 const p=g.plans.find(e=>e.refId===refId),ref=refs.find(r=>r.reference.id===refId);if(!p||!ref)return;
 const motion=qualifyAssemblyTraversal(p.plan,c.terrain,{...c.options(ref.reference),...(ref.perimeter?{perimeter:ref.perimeter}:{})});return motion?{refId,motion}:undefined;
}
const j6RuntimeCache=new WeakMap<State,{refs:AuthorityReference[];key:string;entries:J6Entry[]}>();
function j6RuntimeKey(s:State){
 return JSON.stringify([s.seed,s.serial,s.choice,!!s.atelier?.bench2,s.shelter,s.ruins,s.rack,s.chart.docks.home.land,
  s.buildings.filter(b=>legacyBuildingShore(b)==='home').map(b=>[b.id,b.kind,b.x,b.z,b.a,b.angleSol,b.floorBearing,b.support?.floors,b.doorOpen,b.roofPaid,b.improved,b.braced,b.windowShutters]),
  s.j2?.kits.map(k=>[k.id,k.x,k.z,k.a,k.ramp,k.extension?.id]),s.nodes.filter(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')).map(n=>[n.id,n.kind,n.x,n.z,n.max])]);
}
function getJ6Runtime(s:State):J6Entry[]|undefined{
 const j=s.j6;if(j?.version!==2||s.region!=='home'||!Object.isFrozen(j.references))return;
 try{const key=j6RuntimeKey(s),old=j6RuntimeCache.get(s);if(old&&old.refs===j.references&&old.key===key)return old.entries;
  j6RuntimeCache.delete(s);const d=deriveJ6NativeGeometry(s,j.references,true);if(!d)return;
  const entries:J6Entry[]=[];for(const {refId} of d.geometry.plans){const entry=qualifyNativePlan(d.geometry,d.context,j.references,refId);if(!entry)return;entries.push(entry);}
  j6RuntimeCache.set(s,{refs:j.references,key,entries});return entries;
 }catch{j6RuntimeCache.delete(s);return;}
}
/** LAB renderer derives the same immutable certified paid assemblies, never
 * coordinates or costs supplied by the UI. No placement or capability mint. */
export function readJ6LiveVisualPlans(s:State){
 if(s.region!=='home'||s.j6?.version===1)return;
 const entries=s.j6?.version===2?getJ6Runtime(s):[];if(!entries)return;
 return Object.freeze({plans:Object.freeze(entries.map(e=>Object.freeze({refId:e.refId,plan:e.motion.plan}))),
  terrain:(x:number,z:number)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};},
  options:(p:J6Motion['plan'])=>({obstacles:[],permitted:(x:number,z:number)=>!j2Protected(s,{x,z}),...(p.perimeter?{perimeter:p.perimeter}:{})})});
}
function j6On(s:State){return s.j6?.version===2?s.j6.on:undefined;}
function setJ6Occupation(s:State,on:J6LiveOccupation|undefined){const j=s.j6;if(j?.version!==2||(!j.on&&!on)||(j.on&&on&&j.on.refId===on.refId&&j.on.surfaceId===on.surfaceId))return;s.j6=Object.freeze({version:2,references:j.references,...(on?{on:Object.freeze({...on})}:{})});}
function j6MotionWritable(s:State,on:J6LiveOccupation|undefined){const writable=(o:object,k:string)=>{const d=Object.getOwnPropertyDescriptor(o,k);return !!d&&'value'in d&&d.writable===true;};const old=j6On(s),same=(!old&&!on)||!!old&&!!on&&old.refId===on.refId&&old.surfaceId===on.surfaceId;return writable(s.player,'x')&&writable(s.player,'z')&&(same||writable(s,'j6'));}
function nearJ6(e:J6Entry,a:P,b:P,r:number=J6.radius){const p=e.motion.plan,q=j6LocalPoint(p.pose,a.x,a.z),t=j6LocalPoint(p.pose,b.x,b.z);return p.volumes.some(({bounds:v})=>Math.min(q.x,t.x)<=v.xMax+r&&Math.max(q.x,t.x)>=v.xMin-r&&Math.min(q.z,t.z)<=v.zMax+r&&Math.max(q.z,t.z)>=v.zMin-r);}
function planJ6Motion(s:State,target:P,entries:readonly J6Entry[]):{point:P;on?:J6LiveOccupation}|undefined{
 if(s.j2?.on)return;
 const from=s.player,old=j6On(s),near=entries.filter(e=>e.refId===old?.refId||nearJ6(e,from,target));
 const dx=target.x-from.x,dz=target.z-from.z;
 let chosen:{entry:J6Entry;result:ReturnType<J6Motion['advance']>}|undefined,blocked=false;
 const start={x:from.x,z:from.z,surfaceId:old?.surfaceId??'ground'};
 for(const entry of near){if(old&&entry.refId!==old.refId)continue;const result=entry.motion.advance(start,dx,dz);if(result.blocked){if(old)return;blocked=true;continue;}if(old||result.walker.surfaceId!=='ground'){if(chosen)return;chosen={entry,result};}}
 if(!chosen){if(old||blocked||!terrainWalkable(s,from,target))return;return {point:target};}
 const {entry,result}=chosen,w=result.walker;if(heldCounterweight(s)&&w.surfaceId!=='ground')return;if(Math.hypot(w.x-target.x,w.z-target.z)>1e-7)return;
 const h0=entry.motion.height(start),nativeY=old?h0:legacyPlayerFootHeight(s);if(h0===undefined||nativeY===undefined||!Number.isFinite(nativeY)||Math.abs(h0-nativeY)>1e-8)return;
 const trace=[{...start,y:h0},...result.samples];
 for(let i=1;i<trace.length;i++){
  const a=trace[i-1],b=trace[i];if(a.surfaceId==='ground'&&b.surfaceId==='ground'&&!terrainWalkable(s,a,b))return;
  if(a.surfaceId!=='ground'&&b.surfaceId==='ground'&&nodesOn(s,s.region).some(n=>solidRadius(n)>0&&dist(n,b)<solidRadius(n)))return;
  for(const other of near){if(other===entry)continue;const p=other.motion.plan;if(j6Sweep(j6LocalPoint(p.pose,a.x,a.z),j6LocalPoint(p.pose,b.x,b.z),a.y,b.y,p.volumes))return;}
 }
 if(w.surfaceId!=='ground'&&!entry.motion.occupies(w))return;
 const on=w.surfaceId==='ground'?undefined:{refId:entry.refId,surfaceId:w.surfaceId};return {point:{x:w.x,z:w.z},on};
}

/** Actual authored Fend-Sel actor sampled at 12,707,520 real skinned vertices
 * across four phases, reduced/full motion and seeds42/233: max height1.92446m
 * including renderer root offset; retain native .31 radius and 0.175m margin.
 * This only changes collisions with actual paid v2 J6 volumes. */
const J6_FEND_HEIGHT=2.1;
function j6GroundBlocked(s:State,from:P,to:P,radius:number,height:number,creature=false){
 if(s.region!=='home'||s.j6?.version!==2)return false;
 const entries=getJ6Runtime(s);if(!entries)return true;
 const ground=(p:P)=>creature?heightAt(s.seed,p.x,p.z):walkingHeight(s,p.x,p.z),a=ground(from),b=ground(to);if(!Number.isFinite(a+b))return true;
 return entries.some(e=>{if(!nearJ6(e,from,to,radius))return false;const p=e.motion.plan;
  return !!j6SweepBody(j6LocalPoint(p.pose,from.x,from.z),j6LocalPoint(p.pose,to.x,to.z),a,b,p.volumes,radius,height);});
}
function j6CombatDistance(s:State,target:P){
 if(s.region!=='home'||s.j6?.version!==2)return dist(s.player,target);
 const entries=getJ6Runtime(s);if(!entries)return Infinity;
 if(!j6On(s)&&!entries.some(e=>nearJ6(e,s.player,target)))return dist(s.player,target);
 return Math.hypot(s.player.x-target.x,s.player.z-target.z,playerFootHeight(s)-heightAt(s.seed,target.x,target.z));
}
function j6CombatBlocked(s:State,target:P){
 if(s.region!=='home'||s.j6?.version!==2)return false;
 const entries=getJ6Runtime(s);if(!entries)return true;
 const a=playerFootHeight(s)+1,b=heightAt(s.seed,target.x,target.z)+1;if(!Number.isFinite(a+b))return true;
 return entries.some(e=>{if(!nearJ6(e,s.player,target,.07))return false;const p=e.motion.plan;
  return !!j6SweepBody(j6LocalPoint(p.pose,s.player.x,s.player.z),j6LocalPoint(p.pose,target.x,target.z),a,b,p.volumes,.07,.12);});
}
