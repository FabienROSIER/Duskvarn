import {legacyBuildingShore} from './rive-ouvrages.ts';
import { generate,heightAt,radiusAt,WORLD_GENERATOR_VERSION } from './terrain.ts';
import { shoalHeight,shoalLandmarks,shoalRadius,SHOAL_GENERATOR_VERSION,type ShoalLandmarks } from './shoal.ts';
import { decodeNavigation,initialNavigation,islandCenters,launch,makeNavigationMap,navigationPose,
  rivageGouletBuoys,rivageGouletLeg,rivageGouletLine,stepNavigation,tryDock,waterExposure,
  type Dock,type Helm,type IslandId,type NavigationMap,type NavigationPorts,type NavigationState,type Passage,type Weather } from './navigation.ts';
import { cablePose,cableStatus,cableStock,createCableRoute,initialCableState,operateCable,restoreCableLedger,stepCable,
  type CableAction,type CableLedger,type CableRoute,type CableState } from './cable.ts';
import {createCounterweightSite,initialCounterweight,operateCounterweight,stepCounterweight,readCounterweight,
  COUNTERWEIGHT_ROPE_COST,counterweightMotion,counterweightOwnsCable,counterweightCanEmbark,counterweightCablePose,counterweightNet,recoverCounterweight,
  type CounterweightAction,type CounterweightSite,type CounterweightState,type CounterweightOperator} from './contrepoids.ts';
import {VESTIGES_BODIES,furnitureBody} from './solides-usage.ts';
import {CREATURE_CLEARANCE,PLAYER_CLEARANCE,REFUGE,WALL,footprint as polygon,frame,lineBlocked,occupied,sweep,type Hit} from './solides.ts';
import {advancePatelle,createPatelleSite,hurtPatelle,initialPatelle,PATELLE_HP,PATELLE_TERRITORY,PATELLE_TRIGGER_RANGE,PATELLE_GUARD_HALF_ANGLE,type PatelleSite,type PatelleState} from './patelle.ts';
import {courantCoupe} from './brise-vent.ts';
export { heightAt,radiusAt };
export type { CableAction,Helm,IslandId,Passage };
export type P={x:number,z:number};
export type Resource='bois'|'pierre'|'fibre'|'baies';
export type Node=P&{id:string,kind:Resource,left:number,max:number};
export type Build='jardin'|'scierie'|'etabli'|'feu'|'mur'|'toit'|'casier';
export type Repere='refuge'|'treuil'|'stèle'|'camp';
const reperes:Repere[]=['refuge','treuil','stèle','camp'];
export const crateResources=['bois','pierre','fibre'] as const;
export const CRATE_LIMIT=12;
type CrateResource=typeof crateResources[number];
type Crate=Record<CrateResource,number>;
type Building=P&{id:string,kind:Build,a:number;crate?:Crate;roofPaid?:true;improved?:true;batch?:{job:Job;start:number}};
type Enemy=P&{a:number,phase:'traque'|'alerte'|'charge'|'fuite',hp:number,timer:number,spent:boolean,wallIntercepted?:true};
type Result={ok:boolean,why:string};
type Bag=Record<Resource,number>;
export type VoyageStatus={
  unlocked:boolean;atSea:boolean;passage:Passage;target:P;targetKind:'quai'|'balise'|'mouillage';destination:IslandId;
  action:'embark'|'dock'|'return'|'slow'|'none';exposure:number;speed:number;
};
export type WorldCableStatus=ReturnType<typeof cableStock>&{
  phase:CableState['phase'];installed:boolean;station:'source'|'receiver'|null;actions:CableAction['kind'][];
  message:string;braked:boolean;maxDispatch:number;
};
type WorldShoal=ShoalLandmarks&{nodes:Node[]};
export type State={
  seed:number,t:number,player:P&{a:number,hp:number,stamina:number,temp:number},nodes:Node[],
  buildings:Building[],enemy:Enemy|null,shelter:P,ruins:P,rack:P,spawn:P,
  choice:null|'toit'|'treuil',cargo:'absent'|'enRoute'|'livre'|'pris', cameraMode?:'joueur'|'construction', hit?:number,
  atelier?:Workshop,bag:Bag,axe:boolean,visits:{ruins:boolean},dawn:boolean,died:number,meal:number,fight:number,
  launchAt:number,enemySeen:boolean,serial:number,condition:string, seen:Repere[],
  chart:NavigationMap,nav:NavigationState,region:IslandId,shoal:WorldShoal,passage:Passage,shoalVisited:boolean,
  shoalReserveSeen?:true,cable?:CableState,patelle?:PatelleState,patelleImpact?:number,shoalWindKnown?:true,carrelet?:{state:CounterweightState;caught:boolean}
};
const VERSION=1, VOYAGE_VERSION=2, CABLE_VERSION=3, CARRELET_VERSION=4, OPEN_SEA_VERSION=5, GENERATOR=WORLD_GENERATOR_VERSION;
const MATERIAL_LIMIT=1_000_000;
export const INITIAL_TIME=498;
export const WINCH_SECONDS=12;
export const WINCH_HAUL={bois:5,pierre:3,fibre:2} as const;
export const WALL_CHARGE_CONFIRMED='La palissade arrête la charge.';
export const costs:Record<Build,Bag>={casier:{bois:3,pierre:0,fibre:1,baies:0},jardin:{bois:3,pierre:1,fibre:2,baies:0},scierie:{bois:6,pierre:4,fibre:2,baies:0},etabli:{bois:5,pierre:2,fibre:2,baies:0},feu:{bois:3,pierre:3,fibre:0,baies:0},mur:{bois:3,pierre:0,fibre:1,baies:0},toit:{bois:4,pierre:0,fibre:3,baies:0}};
export const toolsCost:Bag={bois:2,pierre:2,fibre:1,baies:0};
const resources=['bois','pierre','fibre','baies'] as const;
const names:Record<Resource,string>={bois:'bois',pierre:'pierre',fibre:'fibre',baies:'baie'};
const empty=():Bag=>({bois:0,pierre:0,fibre:0,baies:0});
const range=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const dist=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
const accepted=(why:string):Result=>({ok:true,why});
const refused=(why:string):Result=>({ok:false,why});
export const isWet=(t:number)=>t%900>=610&&t%900<873;
export const isNight=(t:number)=>t%900>=694;
export const isDarkening=(t:number)=>t%900>=595&&t%900<694;

export const islandHeight=(seed:number,id:IslandId,x:number,z:number)=>id==='home'?heightAt(seed,x,z):shoalHeight(seed,x,z);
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
  if(x<118||x>192||Math.abs(z)>48)return 0;
  const p=islandToLocal(seed,'shoal',{x,z});
  return shoalHeight(seed,p.x,p.z);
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
export const boatPose=(s:State)=>navigationPose(s.chart,s.nav);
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
export function useCarrelet(s:State,action:CounterweightAction):Result{
  if(!canHandleCable(s))return refused('Approche le carrelet à pied, au Goulet noir.');
  const site=counterweightSite(s);
  if(!site)return refused('Le carrelet est inaccessible depuis les ouvrages de cette rive.');
  if(action==='lower-net'&&s.carrelet?.caught)return refused('Tu as déjà un poisson. Prépare-le à un feu allumé quand tu seras blessé.');
  const atelier=stock(s),result=operateCounterweight(site,{state:s.carrelet?.state??initialCounterweight(site),rope:atelier.corde},
    counterweightOperator(s),action);
  if(!result.ok)return result;
  // The rope and exclusive block delivery commit in one synchronous transition.
  if(result.next.rope!==atelier.corde)s.atelier={...atelier,corde:result.next.rope};
  const caught=result.event==='filet-sur-banc';
  s.carrelet={state:result.next.state,caught:caught||s.carrelet?.caught===true};
  return caught?accepted('Un poisson dans le filet. Braise-le au feu pour te soigner.'):accepted(result.why);
}
export const CARRELET_FISH_HEAL=22;
export function carreletFishBlocker(s:State):string{
  if(!s.carrelet?.caught)return 'Pas de poisson';
  if(atSea(s)||!warmth(s).fire)return 'Foyer allumé requis';
  if(s.player.hp>=100)return 'Vie pleine';
  return '';
}
export function eatCarreletFish(s:State):Result{
  const blocked=carreletFishBlocker(s);
  const c=s.carrelet;
  if(blocked||!c)return refused(blocked||'Pas de poisson');
  const before=s.player.hp;
  s.player.hp=Math.min(100,before+CARRELET_FISH_HEAL);
  s.carrelet={...c,caught:false};
  return accepted('Poisson braisé · +'+Math.round(s.player.hp-before)+' vie.');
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
  if(ledger&&station&&cable.phase==='pret'&&ledger.reserveLeft>0){
    actions.push('dispatch');maxDispatch=ledger.reserveLeft;
    if(station==='source')message='Le basalte envoyé t’attend au ponton, hors du sac.';
  }
  if(ledger&&station==='receiver'){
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
    if(heavy.block.place==='descending'||heavy.block.place==='received')
      return {...receiver,label:'Réception du contrepoids',objective:heavy.block.place==='received'?'Carrelet · récupère le contrepoids au quai':'Carrelet · le contrepoids descend'};
    if(heldCounterweight(s))return null;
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
export function reach(s:State):Node|undefined{
  if(atSea(s))return undefined;
  return nodesOn(s,s.region).filter(n=>n.left>0&&dist(n,s.player)<=HARVEST_RANGE).sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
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
function costText(cost:Bag):string{return resources.filter(k=>cost[k]).map(k=>cost[k]+' '+names[k]).join(' · ');}
function pay(s:State,c:Bag):boolean{
  if(resources.some(k=>s.bag[k]<c[k]))return false;
  for(const k of resources)s.bag[k]-=c[k];
  return true;
}
export {costText};
function usesPick(s:State,n:Node):boolean{return n.kind==='pierre'&&s.atelier?.pic===true;}
export function gather(s:State):Result{
  if(atSea(s))return refused('Il faut être à terre pour récolter.');
  const n=reach(s);
  if(!n)return refused('Approche une branche, un amas de pierre ou une touffe de fibres.');
  const staminaCost=n.kind==='bois'&&s.axe?7:4;
  if(s.player.stamina<staminaCost)return refused('Reprends ton souffle.');
  const amount=Math.min(n.left,n.kind==='bois'&&s.axe?3:usesPick(s,n)?3:1);
  if(s.bag[n.kind]+amount>MATERIAL_LIMIT)return refused('Le sac ne peut pas prendre cette récolte.');
  s.player.stamina-=staminaCost;
  n.left-=amount;s.bag[n.kind]+=amount;
  return accepted('+'+amount+' '+names[n.kind]);
}
export function craft(s:State):Result{
  if(atSea(s))return refused('Il faut être à terre pour fabriquer.');
  if(s.axe)return refused('Tu possèdes déjà une hache de silex.');
  if(!pay(s,toolsCost))return refused('Hache : '+costText(toolsCost));
  s.axe=true;return accepted('Hache de silex fabriquée. Les branches cèdent plus vite.');
}
export function eat(s:State):Result{
  if(atSea(s))return refused('Rejoins une grève pour te restaurer.');
  if(!s.bag.baies)return refused('Aucune baie dans le sac.');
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
    b.kind==='casier'&&legacyBuildingShore(b)===s.region&&b.crate&&dist(s.player,b)<=3.5&&dist(p,b)<=3.5):undefined;
  if(site?.crate)for(const k of crateResources){
    fromCrate[k]=Math.min(site.crate[k],Math.max(0,fromBag[k]-s.bag[k]));
    fromBag[k]-=fromCrate[k];
  }
  return {fromCable,fromBag,fromCrate,site};
}
export function constructionCrateText(s:State,kind:Build,p:P){
  return costText(constructionPayment(s,kind,p,true).fromCrate);
}

// Assises de Mur.glb, à partir de son pivot au sol (+X le long du mur).
const WALL_POSTS=[[-1.266,.134],[1.254,.134]] as const;
const WALL_POST_DEPTH=.22, WALL_SEATING_MARGIN=.15;

export function canPlace(s:State,kind:Build,p:P,a=0,allowCrate=false):Result{
  if(atSea(s))return refused('Accoste avant de construire.');
  if(kind!=='jardin'&&kind!=='scierie'&&kind!=='etabli'&&kind!=='feu'&&kind!=='mur'&&kind!=='toit'&&kind!=='casier')return refused('Ouvrage inconnu.');
  if(!Number.isFinite(p.x+p.z)||dist(s.player,p)>9)return refused('Terrain hors de portée');
  if(kind==='casier'&&s.buildings.some(b=>b.kind==='casier'&&legacyBuildingShore(b)===legacyBuildingShore(p)))
    return refused('Tu as déjà un casier sur cette rive.');
  const h=worldHeight(s.seed,p.x,p.z);
  const corners=[[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]].map(([x,z])=>worldHeight(s.seed,p.x+x,p.z+z));
  if(Math.min(h,...corners)<.36)return refused('Sol trop près de l’eau');
  if(Math.max(h,...corners)-Math.min(h,...corners)>.67)return refused('Terrain trop incliné');
  if(kind==='mur'){
    const axis=frame(p,range(a,-100,100));
    for(const [x,z] of WALL_POSTS){
      const offset=axis.normal(x,z), ground=worldHeight(s.seed,p.x+offset.x,p.z+offset.z);
      if(ground<=0||h-ground>WALL_POST_DEPTH+WALL_SEATING_MARGIN)
        return refused('Un pied du mur ne touche pas le sol');
    }
  }
  if(s.buildings.length>=100)return refused('Limite de construction atteinte');
  if(s.buildings.some(b=>dist(p,b)<(b.kind===kind?1.7:1.04)&&
    !((b.kind==='feu'&&kind==='toit')||(b.kind==='toit'&&kind==='feu'))))return refused('Emplacement occupé');
  if(kind==='mur'&&dist(p,s.player)<.9)return refused('Tu te tiens sur l’emplacement');
  const body=buildingFootprint(kind);
  const footprint=body?buildingFrame(p,kind,range(a,-100,100)):null;
  if(body&&footprint&&occupied(body,footprint.local(s.player),PLAYER_CLEARANCE))
    return refused('Tu te tiens sur l’emplacement');
  if(kind==='mur'&&(s.region==='shoal'||navigationUnlocked(s))&&dist(p,s.chart.docks[s.region].land)<3.35)
    return refused('Garde la cale dégagée.');
  if(s.region==='shoal'&&s.shoalVisited){
    const site=worldPatelleSite(s);
    if(dist(p,site.origin)<2.1||dist(p,site.relic)<1.9)return refused('Laisse la crête et son vestige dégagés.');
  }
  const linkedCounterweight=s.carrelet?.state;
  if(body&&footprint&&linkedCounterweight&&s.region==='shoal'){
    const site=counterweightSite(s);
    if(site&&occupied(body,footprint.local(worldP(s,site.lever)),PLAYER_CLEARANCE))
      return refused('Laisse l’accès au levier du carrelet.');
    if(linkedCounterweight.block.place==='ground'&&
      occupied(body,footprint.local(worldP(s,linkedCounterweight.block.at)),.4))
      return refused('Laisse l’accès au contrepoids.');
  }
  const dock=s.chart.docks[s.region];
  if(body&&footprint&&dist(p,dock.land)<4.4){
    const blocks=(q:P)=>dist(p,q)<2&&occupied(body,footprint.local(q),PLAYER_CLEARANCE);
    // Only veto a placement that removes the last usable landing, not an entire waterfront.
    if(landingFoot(s,dock)&&!landingFoot(s,dock,blocks))return refused('Laisse un passage libre à la cale.');
  }
  if(nodesOn(s,s.region).some(n=>n.left>0&&n.kind==='bois'&&n.max>=5&&dist(n,p)<1.17))return refused('Tronc sur l’emplacement');
  const {fromBag}=constructionPayment(s,kind,p,allowCrate);
  if(resources.some(k=>s.bag[k]<fromBag[k]))return refused('Il faut '+costText(costs[kind]));
  return accepted('Emplacement valide');
}
export function place(s:State,kind:Build,p:P,a:number,allowCrate=false):Result{
  if(!Number.isFinite(a))return refused('Orientation invalide.');
  const ret=canPlace(s,kind,p,a,allowCrate);if(!ret.ok)return ret;
  const {fromCable,fromBag,fromCrate,site}=constructionPayment(s,kind,p,allowCrate),c=s.cable;
  if(!pay(s,fromBag))return refused('Matériaux indisponibles.');
  if(site?.crate){
    for(const k of crateResources)site.crate[k]-=fromCrate[k];
    if(!crateTotal(site.crate))delete site.crate;
  }
  if(fromCable&&c?.phase==='reception'){
    const load=c.load-fromCable;
    s.cable=load?{phase:'reception',load}:{phase:'retour',elapsed:0,braked:false};
  }
  s.buildings.push({id:'pose-'+ ++s.serial,kind,x:p.x,z:p.z,a:range(a,-100,100),...(kind==='toit'?{roofPaid:true as const}:{})});discover(s);
  const notice=kind==='feu'&&!hearthBurns(s,p)?'Foyer posé. Sous la pluie, abrite-le sous un toit.':
    ({casier:'Casier posé · Fabriquer → Camp pour ranger.',jardin:'Potager installé · Fabriquer → Camp pour semer.',scierie:'Scierie installée · Fabriquer → Camp pour débiter.',etabli:'Établi installé. Ouvre Fabriquer à proximité.',feu:'Le foyer est allumé.',mur:'Paroi de bois posée.',toit:'L’abri coupe la pluie.'})[kind];
  return accepted(notice+(fromCable?' Pierres prises dans le bac.':'')+(costText(fromCrate)?' Appoint pris dans le casier.':''));
}
// The sail itself is free; distinguish an existing fire sheltered by that roof from the next build.
export function sailRoofPreparation(s:State){
  const fireAtRefuge=s.buildings.some(b=>b.kind==='feu'&&dist(b,s.shelter)<FIRE_COVER_RADIUS);
  return {fireAtRefuge,missing:{
    bois:fireAtRefuge?0:Math.max(0,costs.feu.bois-s.bag.bois),
    pierre:fireAtRefuge?0:Math.max(0,costs.feu.pierre-s.bag.pierre)
  }};
}
export function choose(s:State,c:'toit'|'treuil'):Result{
  if(atSea(s)||s.region!=='home'||(c!=='toit'&&c!=='treuil'))return refused('La voile reste au treuil du premier rivage.');
  if(dist(s.player,s.rack)>4.4)return refused('Approche le vieux treuil sur la grève.');
  if(s.choice)return refused('La voile est déjà en service.');
  s.choice=c;discover(s);
  if(c==='treuil'){s.cargo='enRoute';s.launchAt=s.t;return accepted('Le vent tire sur la voile. La caisse sera là dans douze secondes.');}
  const p={x:s.shelter.x,z:s.shelter.z};
  s.buildings.push({id:'pose-'+ ++s.serial,kind:'toit',...p,a:0});
  return accepted(sailRoofPreparation(s).fireAtRefuge
    ?'Toile tendue au refuge. Ton foyer est à l’abri de la pluie.'
    :'Toile tendue au refuge. Installe ton foyer dessous pour le garder au sec.');
}
export function useCargo(s:State):Result{
  if(atSea(s)||s.region!=='home')return refused('La caisse est au quai du premier rivage.');
  if(s.cargo!=='livre'||dist(s.player,s.rack)>4.4)return refused('Aucune caisse à ouvrir ici.');
  s.cargo='pris';
  for(const k of ['bois','pierre','fibre'] as const)s.bag[k]+=WINCH_HAUL[k];
  return accepted(`Caisse ouverte : +${WINCH_HAUL.bois} bois, +${WINCH_HAUL.pierre} pierre, +${WINCH_HAUL.fibre} fibres.`);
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
export function warmth(s:State){
  if(atSea(s))return {covered:false,fire:false};
  const covered=s.buildings.some(b=>b.kind==='toit'&&dist(b,s.player)<2.45)||naturallyCoveredAtRefuge(s);
  const fire=s.buildings.some(b=>b.kind==='feu'&&dist(b,s.player)<5.4&&hearthBurns(s,b));
  return {covered,fire};
}
function buildingFootprint(kind:Build){return kind==='mur'?WALL:furnitureBody(kind);}
function buildingFrame(p:P,kind:Build,a:number){return frame(p,kind==='mur'?a:-a);}
function insideSolid(s:State,p:P,r:number):boolean{
  for(const b of s.buildings){
    const body=buildingFootprint(b.kind);
    if(body&&dist(b,p)<2&&occupied(body,buildingFrame(b,b.kind,b.a).local(p),r))return true;
  }
  if(s.region!=='home')return false;
  return (dist(s.shelter,p)<5&&REFUGE.some(h=>occupied(h,frame(s.shelter).local(p),r)))||
    (dist(s.ruins,p)<2.7&&VESTIGES_BODIES.some(h=>occupied(h,frame(s.ruins).local(p),r)));
}
function solidRadius(n:Node):number{
  return n.left>0&&n.max>=5?(n.kind==='pierre'?1.15:n.kind==='bois'?.64:0):0;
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
  if(worldHeight(s.seed,p.x,p.z)<.30)return false;
  const dx=p.x-from.x,dz=p.z-from.z,length=Math.hypot(dx,dz);
  if(length>1e-8){
    // Même pente dans le même sens à plein manche, à mi-course ou avec un pas subdivisé.
    // Prendre la pente dans le sens du pas conserve les traversées en biais sur une épaule.
    const d=TERRAIN_PROBE/length;
    const ahead=worldHeight(s.seed,from.x+dx*d,from.z+dz*d);
    if(Math.abs(ahead-worldHeight(s.seed,from.x,from.z))>TERRAIN_RISE)return false;
  }
  for(const n of nodesOn(s,s.region)){
    const r=solidRadius(n);
    if(r>0&&dist(n,p)<r&&dist(n,p)<=dist(n,from))return false;
  }
  return true;
}
function landingFoot(s:State,dock:Dock,blocked?:(p:P)=>boolean):P|null{
  // A v1 wall on the old quay does not need to be removed or ignored.
  const dx=Math.sin(dock.departHeading),dz=Math.cos(dock.departHeading);
  for(const [across,inland] of [[0,0],[1.25,0],[-1.25,0],[0,1.3],[2.25,.25],[-2.25,.25],[0,2.4]]){
    const p={x:dock.land.x+dz*across-dx*inland,z:dock.land.z-dx*across-dz*inland};
    const h=worldHeight(s.seed,p.x,p.z);
    if(h<.36||blocked?.(p)||insideSolid(s,p,PLAYER_CLEARANCE))continue;
    if(nodesOn(s,dock.island).some(n=>dist(n,p)<solidRadius(n)))continue;
    if([[-.4,0],[.4,0],[0,-.4],[0,.4]].every(([x,z])=>worldHeight(s.seed,p.x+x,p.z+z)>=.30))return p;
  }
  return null;
}
const sailingPorts=(s:State)=>terrainPorts(s.seed,dock=>!!landingFoot(s,dock));
const nearCale=(s:State)=>dist(s.player,s.chart.docks[s.region].land)<=2.8;
/** La prise au sol reste possible quand le geste principal de la cale est Rembarquer. */
export function canLiftQuayCounterweight(s:State):boolean{
  const block=s.carrelet?.state.block;
  return block?.place==='ground'&&canHandleCable(s)&&nearCale(s)&&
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
  if(passage!=='large'&&passage!=='chenal')return refused('Passe inconnue.');
  if(!navigationUnlocked(s))return refused('Le canot sera accessible à la première aube.');
  if(atSea(s))return refused('Choisis la passe à la cale. Suis les bouées à la rame.');
  if(!nearCale(s)||s.nav.mode!=='moored'||s.nav.dock!==s.region)return refused('Approche le canot à la cale.');
  s.passage=passage;
  return accepted(passage==='large'?'Passe du large : plus courte, aux embruns.':'Chenal sous le vent : un détour à l’abri du récif.');
}

/** En mer l'origine reste le dernier quai, pas le rivage le plus proche. */
export const currentRivageGouletLeg=(s:State)=>rivageGouletLeg(s.nav.mode==='sailing'?s.nav.lastDock:s.region);

/** Guidage seulement : cette lecture ne pilote pas le canot ni l'accostage. */
export function voyageStatus(s:State):VoyageStatus{
  const sea=atSea(s),leg=currentRivageGouletLeg(s),{origin,destination,sign}=leg;
  const forward=(p:P)=>p.x*s.chart.forward.x+p.z*s.chart.forward.z;
  const nextBuoy=sea?rivageGouletBuoys(s.chart,leg,s.passage).find(p=>(forward(p)-forward(s.player))*sign>1.5):undefined;
  const target=sea?(nextBuoy??s.chart.docks[destination].berth):s.chart.docks[s.region].land;
  const targetKind=!sea?'quai':nextBuoy?'balise':'mouillage';
  const docking=sea?tryDock(s.chart,sailingPorts(s),s.nav):null;
  const action=!sea?(nearCale(s)&&navigationUnlocked(s)?'embark':'none')
    : docking?.ok?(docking.dock.island===origin?'return':'dock')
    : docking?.reason==='too-fast'&&dist(s.player,s.chart.docks[destination].berth)<3?'slow':'none';
  return {unlocked:navigationUnlocked(s),atSea:sea,passage:s.passage,target,targetKind,destination,action,
    exposure:sea?waterExposure(s.chart,s.player,seaWeather(s.t)):0,speed:boatPose(s).speed};
}

function sailAction(s:State):Result{
  if(!navigationUnlocked(s))return refused('Le canot sera accessible à la première aube.');
  if(s.nav.mode==='sailing'){
    const trip=tryDock(s.chart,sailingPorts(s),s.nav);
    if(!trip.ok)return refused(trip.reason==='too-fast'?'Ralentis pour accoster.':
      trip.reason==='berth-closed'?'La cale est obstruée.':'Approche le mouillage avant d’accoster.');
    const land=landingFoot(s,trip.dock);
    if(!land)return refused('La cale est obstruée.');
    s.nav=trip.state;
    s.region=trip.dock.island;
    Object.assign(s.player,land,{a:Math.atan2(-Math.sin(trip.dock.departHeading),-Math.cos(trip.dock.departHeading))});
    if(s.region==='shoal')s.shoalVisited=true;
    discover(s);
    return accepted(s.region==='shoal'?'Tu accostes au Goulet noir.':'Tu accostes au premier rivage.');
  }
  if(s.carrelet&&!counterweightCanEmbark(s.carrelet.state))return refused('Pose le contrepoids avant de rembarquer.');
  if(s.nav.dock!==s.region)return refused('Le canot n’est pas à cette cale.');
  const trip=launch(s.chart,sailingPorts(s),s.nav,s.player);
  if(!trip.ok)return refused(trip.reason==='too-far'?'Approche la cale du canot.':'La cale est obstruée.');
  s.nav=trip.state;
  syncBoatPlayer(s);
  return accepted(s.passage==='large'?'En mer · passe du large.':'En mer · chenal sous le vent.');
}

function syncBoatPlayer(s:State){
  const b=boatPose(s);
  Object.assign(s.player,{x:b.x,z:b.z,a:b.heading});
}
function solidHit(s:State,from:P,to:P,r:number):Hit|undefined{
  let next:Hit|undefined;
  const length=dist(from,to);
  const earlier=(hit:Hit|undefined)=>hit&&(!next||hit.fraction<next.fraction);
  for(const b of s.buildings){
    const body=buildingFootprint(b.kind);
    if(!body||dist(b,from)>2+length)continue;
    const f=buildingFrame(b,b.kind,b.a),hit=sweep(body,f.local(from),f.local(to),r);
    if(hit&&earlier(hit)){
      const n=f.normal(hit.nx,hit.nz);next={fraction:hit.fraction,nx:n.x,nz:n.z};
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
    const hit=solidHit(s,entity,target,r),t=hit?.fraction??1;
    const next=t===1?target:{x:entity.x+dx*t,z:entity.z+dz*t};
    const pass=terrainWalkable(s,entity,next);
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
    if(b.kind!=='mur'||dist(b,from)>reach)continue;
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
  if(!patelleNear(s))return refused('Il n’y a pas de combat ici.');
  const at=worldPatelleSite(s).origin,d=dist(s.player,at);
  if(d>2.7)return refused('Approche-toi de la Patelle.');
  if(s.fight>0||s.player.stamina<12)return refused('Reprends ton souffle avant de frapper.');
  s.fight=.60;s.player.stamina-=12;s.hit=.25;
  if(wallBetween(s,s.player,at)||furnitureBetween(s,s.player,at))return refused('Un obstacle intercepte le coup.');
  if(d>.7&&Math.cos(Math.atan2(at.x-s.player.x,at.z-s.player.z)-s.player.a)<.12)
    return refused('Oriente-toi vers la Patelle.');
  s.patelle=hurtPatelle(s.patelle??initialPatelle(),s.atelier?.lame?34:s.axe?23:9);
  return accepted(s.patelle.phase==='vaincue'?'La Patelle cesse de souffler.':'Ton coup heurte la Patelle.');
}
export function attack(s:State):Result{
  if(!atSea(s)&&s.region==='shoal')return attackPatelle(s);
  if(atSea(s)||s.region!=='home')return refused('Il n’y a pas de combat ici.');
  if(s.fight>0||s.player.stamina<12)return refused('Reprends ton souffle avant de frapper.');
  s.fight=.60;s.player.stamina-=12;s.hit=.25;
  const e=s.enemy;
  if(!e||dist(e,s.player)>2.7)return refused('Coup dans le vide.');
  if(wallBetween(s,s.player,e))return refused('Le mur intercepte le coup.');
  if(stoneBetween(s,s.player,e))return refused('La roche intercepte le coup.');
  if(furnitureBetween(s,s.player,e))return refused('Le meuble intercepte le coup.');
  if(dist(e,s.player)>.7){const a=Math.atan2(e.x-s.player.x,e.z-s.player.z); if(Math.cos(a-s.player.a)<.12)return refused('Oriente-toi vers le Fend-Sel.');}
  e.hp-=s.atelier?.lame?34:s.axe?23:9;
  if(e.hp<=0){s.enemy=null;s.bag.fibre+=2;return accepted('Le Fend-Sel se brise : +2 fibres.');}
  e.phase='fuite';e.timer=.65;e.spent=true;delete e.wallIntercepted;
  return accepted('Fend-Sel repoussé.');
}

function initEnemy(s:State){
  const direction=((s.seed*19)%360)*Math.PI/180;
  for(let i=0;i<16;i++){
    const a=direction+i*.7,p={x:s.player.x+Math.sin(a)*11,z:s.player.z+Math.cos(a)*11};
    if(heightAt(s.seed,p.x,p.z)>.65&&!insideSolid(s,p,CREATURE_CLEARANCE)){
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
    if(d<3.5&&!fire&&!obstacle&&!stoneBetween(s,e,s.player)){e.phase='alerte';e.timer=1.05;e.spent=false;s.condition='Le Fend-Sel ouvre sa carapace. Écarte-toi !';}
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
    if(!e.spent&&dist(e,s.player)<1.23){
      if(wallBetween(s,e,s.player))e.wallIntercepted=true;
      else if(!stoneBetween(s,e,s.player)&&!furnitureBetween(s,e,s.player)){s.player.hp-=20;e.spent=true;delete e.wallIntercepted;s.condition='Le choc te coupe le souffle.';}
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
  return courantCoupe(s.player,{x:0,z:-1},s.buildings.filter(b=>b.kind==='mur'),
    p=>worldHeight(s.seed,p.x,p.z))?'mur':null;
}
function stepLandThermalVitals(s:State,dt:number){
  const w=warmth(s),outside=!w.covered,away=s.region==='shoal';
  const wet=isWet(s.t),night=isNight(s.t);
  const leeward=shoalWindShelter(s,w)!==null;
  const thermal=w.fire?14:(wet&&outside?(away?(leeward?-.68:-3.6):-3.1):
    night&&outside?(away?(leeward?-.22:-1.6):-1.35):w.covered?2.8:.95);
  s.player.temp=range(s.player.temp+dt*thermal*(thermal<0&&s.atelier?.cape ? .5 : 1),0,100);
  s.player.hp=range(s.player.hp+dt*(s.player.temp<=14?-2.8:w.fire?.6:0),0,100);
}
/** Échange thermique du prochain pas à pied, immobile à la sortie du carnet. */
export function thermalCare(s:State,dt:number):'froid'|'feu'|null{
  if(atSea(s)||s.player.hp<=0)return null;
  const next={...s,t:s.t+dt,player:{...s.player}};
  stepLandThermalVitals(next,dt);
  return next.player.hp<s.player.hp?'froid':next.player.hp>s.player.hp?'feu':null;
}
// Ordre fixe : centre, puis petits écarts de distance croissante. Aucun déplacement de l’ouvrage.
const DIAGONAL=Math.SQRT1_2;
const RESPAWN_DIRECTIONS=[[0,1],[0,-1],[1,0],[-1,0],
  [DIAGONAL,DIAGONAL],[-DIAGONAL,DIAGONAL],[DIAGONAL,-DIAGONAL],[-DIAGONAL,-DIAGONAL]] as const;
function canWakeAt(s:State,p:P):boolean{
  if(legacyBuildingShore(p)!==s.region||worldHeight(s.seed,p.x,p.z)<.36||
    insideSolid(s,p,PLAYER_CLEARANCE)||!terrainWalkable(s,p,p))return false;
  if(s.region==='shoal'&&s.shoalVisited&&
    occupied(PATELLE_FOOT,frame(worldPatelleSite(s).origin).local(p),PLAYER_CLEARANCE))return false;
  // Une courte sortie en ligne droite, avec les contrôles de terrain et de collision de la marche.
  return RESPAWN_DIRECTIONS.some(([x,z])=>{
    let from=p;
    for(let i=1;i<=3;i++){
      const to={x:p.x+x*.28*i,z:p.z+z*.28*i};
      if(solidHit(s,from,to,PLAYER_CLEARANCE)||!terrainWalkable(s,from,to))return false;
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
  return wakeNear(s,anchor,16,7)??fallback;
}
export function step(s:State,dt:number,dir:P,sprint=false,helm?:Helm){
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.25,dt);
  const wasDay=Math.floor(s.t/900);
  s.t+=dt;
  const cable=activeCable(s);
  if(cable&&(cable.phase==='descente'||cable.phase==='retour'))
    s.cable=stepCable(worldCableRoute(s),cable,dt,true);
  if(Math.floor(s.t/900)>wasDay){s.dawn=true;s.condition='Tu as tenu jusqu’à l’aube. La grève te rend le jour.';}
  if(s.cargo==='enRoute'&&s.t-s.launchAt>=WINCH_SECONDS){s.cargo='livre';s.condition='La caisse du treuil a touché le quai.';}
  s.hit=Math.max(0,(s.hit??0)-dt);s.fight=Math.max(0,s.fight-dt);s.meal=Math.max(0,s.meal-dt);
  if(atSea(s)){
    if(s.patelle)patelleStep(s,dt);
    const weather=seaWeather(s.t);
    s.nav=stepNavigation(s.chart,sailingPorts(s),s.nav,dt,helm??{steer:0,throttle:0},weather);
    syncBoatPlayer(s);
    const cold=chillAt(s,s.player,weather);
    // Sea chill matters on landing; it never sinks the only way back or heals a cold player.
    s.player.temp=Math.max(Math.min(s.player.temp,18),s.player.temp-dt*cold);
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
  s.player.stamina=range(s.player.stamina+dt*(running?-14:s.meal>0?16:9),0,100);
  const away=s.region==='shoal';
  stepLandThermalVitals(s,dt);
  if(!away){
    if(isNight(s.t)&&!s.enemySeen&&s.t%900>=707&&!s.dawn)initEnemy(s);
    enemyStep(s,dt);
  }
  if(away||s.patelle)patelleStep(s,dt);
  discover(s);
  advanceCarrelet(s,dt);
  if(s.player.hp<=0){
    dropCarreletAtDeath(s);
    // Seule une fraction du stock de matériaux est perdue ; les ouvrages et choix persistent.
    const last=wakePoint(s);
    s.player.x=last.x;s.player.z=last.z;s.player.hp=85;s.player.temp=62;s.player.stamina=90;
    let lost=0;
    for(const k of resources){
      const amount=Math.floor(s.bag[k]*.33);
      s.bag[k]-=amount;lost+=amount;
    }
    s.died++;s.enemy=null;
    if(s.patelle&&s.patelle.phase!=='vaincue')s.patelle={phase:'calme',hp:s.patelle.hp};
    s.condition=lost>0
      ?'Tu reprends connaissance. Outils gardés, une partie du sac perdue.'
      :'Tu reprends connaissance. Sac et outils intacts.';
  }
}
function winchETA(s:State){return Math.max(1,Math.ceil(WINCH_SECONDS-(s.t-s.launchAt)));}
export function quayCargoReady(s:State){
  return s.cargo==='livre'&&s.region==='home'&&!atSea(s)&&dist(s.player,s.rack)<4.4;
}
const CAMP_REACH=3.5;
type FootInteractionName={label:string;hint:string};
type FootInteraction=FootInteractionName&({kind:'cargo'|'wait'|'boat'|'sailcloth'|'stele'|'vestige'|'gather'|'none'}|{kind:'production';building:Building;canCollect:boolean}|{kind:'carrelet';action:CounterweightAction});
function readyStation(s:State):FootInteraction|undefined{
  if(atSea(s))return;
  let best:Extract<FootInteraction,{kind:'production'}>|undefined,nearest=Infinity;
  for(const b of s.buildings){
    if(!b.batch||legacyBuildingShore(b)!==s.region)continue;
    const distance=dist(b,s.player);
    if(distance>CAMP_REACH)continue;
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
  if(quayCargoReady(s))return {kind:'cargo',label:'Ouvrir',hint:'Ouvrir la caisse du quai'};
  if(s.region==='home'&&dist(s.player,s.rack)<4.4&&s.cargo==='enRoute')
    return {kind:'wait',label:'Agir',hint:'Treuil · arrivée dans '+winchETA(s)+' s'};
  if(heldCounterweight(s)){
    const site=counterweightSite(s);
    if(site&&dist(s.player,worldP(s,site.lever))<=CARRELET_REACH)
      return {kind:'carrelet',action:'install',label:'Installer',hint:'Installer le contrepoids au carrelet'};
    return {kind:'carrelet',action:'set-down',label:'Poser',hint:'Poser le contrepoids sur sol stable'};
  }
  if(nearCale(s)&&navigationUnlocked(s))
    return {kind:'boat',label:s.region==='home'?'Embarquer':'Rembarquer',hint:s.region==='home'?(s.shoalVisited?'Embarquer vers le Goulet noir':'Embarquer vers l’autre rive'):'Rembarquer vers le premier rivage'};
  if(sailclothNearby(s))return {kind:'sailcloth',label:'Choisir',hint:'Choisir quoi faire de la voile'};
  if(s.region==='home'&&dist(s.player,s.ruins)<3.3&&!s.visits.ruins)return {kind:'stele',label:'Lire',hint:'Lire la stèle brisée'};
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
          'Contrepoids posé · emplacement sur la carte.':'Carrelet cassé · le bloc taillé est près de la réserve haute.'};
        if(rel.net)return {kind:'carrelet',action:'raise-net',label:'Relever',hint:'Relever le filet du carrelet'};
        if(s.carrelet?.caught)return {kind:'none',label:'Agir',hint:'Poisson dans le sac · braise-le au foyer dans Fabrication → Survie.'};
        return {kind:'carrelet',action:'lower-net',label:'Abaisser',hint:'Abaisser le filet du carrelet'};
      }
    }
  }
  if(!n&&patelleOnLand(s)&&!s.shoalWindKnown&&dist(s.player,worldPatelleSite(s).relic)<1.65)
    return {kind:'vestige',label:'Étudier',hint:'Étudier le pare-vent de la crête'};
  if(!n)return readyStation(s)??{kind:'none',label:'Agir',hint:'Explore le littoral et les sous-bois.'};
  const [label,hint]=({
    bois:s.axe?['Couper','Couper le bois']:['Ramasser','Ramasser du bois'],
    pierre:usesPick(s,n)?['Miner','Miner la pierre']:['Ramasser','Ramasser des pierres'],fibre:['Cueillir','Cueillir des fibres'],baies:['Cueillir','Cueillir des baies'],
  })[n.kind];
  return {kind:'gather',label,hint};
}
export function context(s:State):string{
  if(!atSea(s))return footInteraction(s).hint;
  const v=voyageStatus(s);
  if(v.action==='dock')return 'Accoster';
  if(v.action==='return')return 'Écarte-toi de la cale';
  if(v.action==='slow')return 'Ralentis pour accoster';
  return v.passage==='large'?'Suis les bouées du large':'Longe le récif côté abrité';
}
export function act(s:State):Result|'voile'{
  if(atSea(s))return sailAction(s);
  const target=footInteraction(s);
  if(target.kind==='production')return manage(s,target.building.id,'collect');
  if(target.kind==='carrelet')return useCarrelet(s,target.action);
  if(target.kind==='none'&&canHandleCable(s)&&target.hint!=='Explore le littoral et les sous-bois.')return refused(target.hint);
  if(target.kind==='cargo')return useCargo(s);
  if(target.kind==='wait')return refused('Caisse en route · encore '+winchETA(s)+' s.');
  if(target.kind==='boat')return sailAction(s);
  if(target.kind==='sailcloth')return 'voile';
  if(target.kind==='stele'){
    s.visits.ruins=true;
    return accepted('Stèle : « Quand la ligne de sel pâlit, les îles envoient leurs gardiens. »');
  }
  if(target.kind==='vestige'){
    s.shoalWindKnown=true;
    return accepted('Pare-vent : au Goulet, une palissade au nord de toi, en travers du vent, ralentit le froid. Elle ne remplace ni un toit ni un feu.');
  }
  return gather(s);
}
function axeObjective(s:State){
  const missing=resources.filter(k=>s.bag[k]<toolsCost[k]);
  return 'Fabrique une hache · '+(missing.length?'manque '+missing.map(k=>(toolsCost[k]-s.bag[k])+' '+names[k]).join(', '):'les matériaux sont prêts');
}
/** Preparation is inferred from real shelter, not from standing beside a fire. */
export function firstNightPreparation(s:State):'froid'|'camp'|'voile'|null{
  if(!s.axe||s.choice||s.dawn||s.region!=='home'||atSea(s)||isNight(s.t))return null;
  if(firstStormCold(s))return 'froid';
  return s.buildings.some(b=>b.kind==='feu'&&legacyBuildingShore(b)==='home'&&hearthSheltered(s,b))?'camp':'voile';
}
/** Un vrai camp chaud et occupé passe avant les repères distants, mais pas avant la cale. */
export function settledCampContext(s:State):boolean{
  if((!s.dawn&&(s.axe||isNight(s.t)))||s.region!=='home'||atSea(s)||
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
export function objective(s:State){
  if(atSea(s))return 'En mer · '+(s.passage==='large'?'passe du large':'chenal sous le vent');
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
  if(!s.axe)return axeObjective(s);
  const preparation=firstNightPreparation(s);
  if(preparation==='froid'){
    const {covered,fire}=warmth(s);
    return !covered?'Froid · trouve un abri':fire?'Au sec · foyer allumé':'Au sec · pas de foyer allumé';
  }
  if(preparation==='camp')return 'Camp abrité · feu prêt pour la nuit';
  if(preparation==='voile')return 'Option : voile de l’épave à l’est';
  if(s.cargo==='enRoute'&&dist(s.player,s.rack)<11)return 'Caisse en route · '+winchETA(s)+' s';
  if(s.cargo==='livre')return 'Récupère la caisse au quai';
  if(!s.buildings.some(b=>b.kind==='feu'))return 'Bâtis un foyer · 3 bois, 3 pierre';
  if(!s.buildings.some(b=>b.kind==='toit')){
    if(!naturallyCoveredAtRefuge(s))return 'Prépare un toit ou gagne le refuge sous roche';
    return isWet(s.t)&&!warmth(s).fire?'Au sec · pas de foyer allumé':'À l’abri sous roche · reprends des forces';
  }
  return 'L’abri est prêt · explore ou prends des réserves';
}
export function serialize(s:State):string{
  const delta=Object.fromEntries(s.nodes.filter(n=>n.left!==n.max).map(n=>[n.id,n.left]));
  const active=activeCable(s);
  const carrelet=s.carrelet;
  const voyage=!!active||!!carrelet||atSea(s)||s.region==='shoal'||s.shoalVisited||s.passage!=='large';
  const core={...(s.atelier?{atelier:s.atelier}:{}),version:voyage&&!legacyVoyage(s)?OPEN_SEA_VERSION:carrelet?CARRELET_VERSION:active?CABLE_VERSION:voyage?VOYAGE_VERSION:VERSION,generator:GENERATOR,seed:s.seed,t:s.t,player:s.player,bag:s.bag,buildings:s.buildings,enemy:s.enemy,
    choice:s.choice,cargo:s.cargo,launchAt:s.launchAt,axe:s.axe,visits:s.visits,dawn:s.dawn,died:s.died,meal:s.meal,enemySeen:s.enemySeen,serial:s.serial,seen:s.seen,delta};
  if(!voyage)return JSON.stringify(core);
  const traveled={...core,...(carrelet?{carrelet:{version:1,...carrelet}}:{}),voyage:{shoalGenerator:SHOAL_GENERATOR_VERSION,region:s.region,passage:s.passage,
    shoalVisited:s.shoalVisited,...(s.shoalReserveSeen?{reserveSeen:true}:{}),
    ...(s.shoalVisited&&s.patelle&&s.patelle.hp<PATELLE_HP?{patelleHp:s.patelle.hp}:{}),
    ...(s.shoalVisited&&s.shoalWindKnown?{briseVent:true}:{}),nav:s.nav,delta:Object.fromEntries(s.shoal.nodes.filter(n=>n.left!==n.max).map(n=>[n.id,n.left]))}};
  if(!active)return JSON.stringify(traveled);
  const route=worldCableRoute(s),reserve=cableReserve(s,route);
  const cable=reserve?restoreCableLedger(route,readCableLedger(s,route,reserve)):null;
  if(!cable||!s.shoalVisited||(!legacyVoyage(s)&&!navigationUnlocked(s)))throw new Error('Sauvegarde du câble incohérente.');
  return JSON.stringify({...traveled,cable});
}
const finite=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const point=(p:unknown,extended=false):p is P=>!!p&&typeof p==='object'&&'x'in p&&'z'in p&&finite(p.x,-150,extended?200:150)&&finite(p.z,-150,150);
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
// A known newer envelope isn't corruption: it must not be repaired with an older backup.
export function futureCarnet(raw:string|null):boolean{
  if(raw===null)return false;
  try{
    const j:unknown=JSON.parse(raw);
    return record(j)&&typeof j.version==='number'&&Number.isSafeInteger(j.version)&&j.version>OPEN_SEA_VERSION;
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
export function restore(raw:string):State|null{
  if(typeof raw!=='string'||raw.length>170_000)return null;
  try{
    const j=JSON.parse(raw);
    const openSea=j?.version===OPEN_SEA_VERSION;
    const withCarrelet=j?.version===CARRELET_VERSION||(openSea&&j.carrelet!==undefined);
    const withCable=j?.version===CABLE_VERSION||((openSea||withCarrelet)&&j.cable!==undefined);
    const extended=openSea||withCarrelet||withCable||j?.version===VOYAGE_VERSION;
    if(!j||(!extended&&j.version!==VERSION)||(!extended&&j.voyage!==undefined)||(!withCable&&j.cable!==undefined)||
      (!withCarrelet&&j.carrelet!==undefined)||j.generator!==GENERATOR||
      !Number.isInteger(j.seed)||!finite(j.seed,0,0xffffffff)||!finite(j.t,0,1e9)||
      !point(j.player,extended)||!j.bag||!Array.isArray(j.buildings)||j.buildings.length>101||!j.delta||
      !finite(j.serial,0,1e6)||!finite(j.died,0,1e6)||!finite(j.meal,0,55)||!finite(j.launchAt,0,j.t)||
      ![null,'toit','treuil'].includes(j.choice)||!['absent','enRoute','livre','pris'].includes(j.cargo)||
      typeof j.axe!=='boolean'||typeof j.dawn!=='boolean'||typeof j.visits?.ruins!=='boolean'||typeof j.enemySeen!=='boolean')return null;
    const pl=j.player as State['player'];
    if(!finite(pl.a,-10,10)||!finite(pl.hp,0,100)||!finite(pl.temp,0,100)||!finite(pl.stamina,0,100))return null;
    if(!resources.every(k=>Number.isInteger(j.bag[k])&&finite(j.bag[k],0,MATERIAL_LIMIT)))return null;
    const ids=new Set<string>(), crateShores=new Set<IslandId>();
    for(const b of j.buildings){
      const id=b?.id;
      if(!b||typeof id!=='string'||!/^pose-\d{1,7}$/.test(id)||ids.has(id)||!['mur','feu','toit','etabli','scierie','jardin','casier'].includes(b.kind)||!finite(b.a,-100,100)||!point(b,extended))return null;
      if(extended&&worldHeight(j.seed,b.x,b.z)<.36)return null;
      const site=b as Building;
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
      if(site.roofPaid!==undefined&&(site.kind!=='toit'||site.roofPaid!==true))return null;
      if(site.batch!==undefined||site.improved!==undefined){
        if(site.kind!=='scierie'&&site.kind!=='jardin')return null;
        if(site.improved!==undefined&&site.improved!==true)return null;
        if(site.batch!==undefined&&(!site.batch||!finite(site.batch.start,0,j.t)||
          !jobs.some(r=>r.job===site.batch?.job&&r.kind===site.kind)))return null;
      }
      ids.add(id);
    }
    const e=j.enemy as Enemy|null;
    if(e&&(!point(e)||!finite(e.hp,1,42)||!finite(e.a,-10,10)||!finite(e.timer,-1e9,5)||!['traque','alerte','charge','fuite'].includes(e.phase)||typeof e.spent!=='boolean'))return null;
    if(e?.wallIntercepted!==undefined&&(e.wallIntercepted!==true||e.phase!=='charge'||e.spent))return null;
    const s=newWorld(j.seed);
    if(!applyDelta(s.nodes,j.delta))return null;
    const known=j.seen===undefined?[]:j.seen;
    if(!Array.isArray(known)||known.length>4||known.some(id=>!reperes.includes(id))||new Set(known).size!==known.length)return null;
    const next:State={...s,seen:known,t:j.t,player:pl,bag:j.bag,buildings:j.buildings,enemy:e,choice:j.choice,cargo:j.cargo,launchAt:j.launchAt,
      axe:j.axe,visits:j.visits,dawn:j.dawn,died:j.died,meal:j.meal,enemySeen:j.enemySeen,serial:j.serial};
    if(j.atelier!==undefined){
      const a=j.atelier;
      if(!record(a)||Object.keys(a).length!==5||
        !['corde','planche'].every(k=>Number.isInteger(a[k])&&finite(a[k],0,99))||
        !['pic','cape','lame'].every(k=>typeof a[k]==='boolean'))return null;
      next.atelier=a as Workshop;
    }
    if(extended){
      const v:unknown=j.voyage;
      if(!record(v)||v.shoalGenerator!==SHOAL_GENERATOR_VERSION||pl.hp<=0||
        (openSea?(!navigationUnlocked(next)||legacyVoyage(next)):!legacyVoyage(next))||
        (v.region!=='home'&&v.region!=='shoal')||(v.passage!=='large'&&v.passage!=='chenal')||
        typeof v.shoalVisited!=='boolean'||(v.region==='shoal'&&!v.shoalVisited)||
        (v.reserveSeen!==undefined&&(v.reserveSeen!==true||!v.shoalVisited))||!applyDelta(next.shoal.nodes,v.delta))return null;
      if(!v.shoalVisited&&(next.shoal.nodes.some(n=>n.left!==n.max)||next.buildings.some(b=>legacyBuildingShore(b)==='shoal')))return null;
      const nav=decodeNavigation(next.chart,terrainPorts(j.seed),v.nav);
      if(!nav||(openSea&&!v.shoalVisited&&nav.mode==='moored'&&v.passage==='large'))return null;
      if(nav.mode==='sailing'){
        if(nav.lastDock!==v.region||dist(nav,pl)>1e-8||Math.abs(pl.a-nav.heading)>1e-8)return null;
      }else{
        // La validation historique du joueur à pied est distincte du classement des ouvrages.
        if(nav.dock!==v.region||worldHeight(j.seed,pl.x,pl.z)<.30||(pl.x>110)!==(v.region==='shoal'))return null;
      }
      next.region=v.region;next.passage=v.passage;next.shoalVisited=v.shoalVisited;next.nav=nav;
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
    discover(next);return next;
  }catch{return null;}
}


type Workshop={corde:number;planche:number;pic:boolean;cape:boolean;lame:boolean};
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
  {id:'lame',name:'Tranchant renforcé',bench:true,cost:{planche:1,corde:1,pierre:4},effect:'La hache inflige 34 dégâts au lieu de 23.'},
  {id:'bandage',name:'Pansement',cost:{fibre:2,baies:1},effect:'Soigne immédiatement 25 points de vie.'},
  {id:'soup',name:'Infusion chaude',cost:{baies:2,bois:1},effect:'Rend 40 de chaleur et 35 de souffle au feu.'},
  {id:'meal',name:'Manger une baie',cost:{baies:1},effect:'Rend 22 de souffle et accélère sa récupération.'}
];
export function workshopNear(s:State){
  return s.buildings.some(b=>b.kind==='etabli'&&dist(b,s.player)<=3.5);
}
export function recipeState(s:State,r:Recipe){
  const a=stock(s),items={...s.bag,corde:a.corde,planche:a.planche};
  const parts=(Object.keys(r.cost) as Material[]).filter(k=>r.cost[k]).map(k=>({key:k,have:items[k],need:r.cost[k]!}));
  const id=r.id;
  const why=atSea(s)?'Accoste d’abord':
    (id==='axe'?s.axe:id==='pic'||id==='cape'||id==='lame'?a[id]:false)?'Équipé':
    (id==='corde'||id==='planche')&&a[id]>=99?'Stock plein':
    (id==='planche'||id==='lame')&&!s.axe?'Hache requise':
    r.bench&&!workshopNear(s)?'Établi à proximité requis':
    id==='bandage'&&s.player.hp>=100?'Vie pleine':
    id==='soup'&&!warmth(s).fire?'Feu allumé requis':
    id==='soup'&&s.player.temp>=100&&s.player.stamina>=100?'Déjà en forme':
    parts.some(p=>p.have<p.need)?'Matériaux manquants':'';
  return {why,parts};
}
export function assemble(s:State,id:string):Result{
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
    s.atelier=a;
  }
  return accepted(r.name+' · '+r.effect);
}

// Endpoints follow the local X axis of the rendered wall.
export function joinWall(s:State,p:P,a:number):P{
  let nearest=p,limit=.94;
  for(const b of s.buildings)if(b.kind==='mur'){
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=b.x+1.3*(i*Math.cos(b.a)+j*Math.cos(a));
      const z=b.z+1.3*(i*Math.sin(b.a)+j*Math.sin(a));
      const gap=dist(p,{x,z});
      if(gap<limit&&dist(b,{x,z})>=1.7){nearest={x,z};limit=gap;}
    }
  }
  return nearest;
}


export const jobs=[
  {kind:'jardin',job:'fruit',name:'Baies',input:'baies',cost:1,output:'baies',amount:4,seconds:90},
  {kind:'jardin',job:'lin',name:'Lin',input:'fibre',cost:1,output:'fibre',amount:5,seconds:75},
  {kind:'scierie',job:'sciage',name:'Débit',input:'bois',cost:3,output:'planche',amount:3,seconds:45}
] as const;
type Job=typeof jobs[number]['job'];
export const buildingNames:Record<Build,string>={casier:'Casier de repli',jardin:'Potager',scierie:'Scierie',feu:'Foyer',toit:'Abri',mur:'Mur',etabli:'Établi'};
export function production(b:Building,time:number){
  const batch=b.batch;
  if(!batch)return;
  const recipe=jobs.find(j=>j.job===batch.job&&j.kind===b.kind)!;
  const duration=recipe.seconds/(b.improved?2:1);
  const remaining=Math.max(0,duration-(time-batch.start));
  return {recipe,remaining,progress:1-remaining/duration};
}
export function salvage(s:State,b:Building){
  // Historic saves did not distinguish the roof made from the free sail from a paid roof.
  const possibleSail=b.kind==='toit'&&!b.roofPaid&&s.choice==='toit'&&b.a===0&&dist(b,s.shelter)<1e-6;
  return {materials:possibleSail?empty():{...costs[b.kind]},planche:b.improved?2:0,corde:b.improved?1:0};
}
export function salvageText(s:State,b:Building){
  const r=salvage(s,b);
  return [costText(r.materials),r.planche?'2 planches':'',r.corde?'1 corde':''].filter(Boolean).join(' · ');
}
export function crateTotal(c?:Crate){
  return c?crateResources.reduce((sum,k)=>sum+c[k],0):0;
}
export function transferCrate(s:State,id:string,resource:CrateResource,direction:'deposit'|'withdraw'):Result{
  const b=s.buildings.find(o=>o.id===id&&o.kind==='casier');
  if(!b||atSea(s)||dist(s.player,b)>3.5)return refused('Approche du casier à moins de 3,5 m.');
  if(!crateResources.includes(resource))return refused('Ce matériau ne se range pas ici.');
  const c=b.crate??{bois:0,pierre:0,fibre:0};
  if(direction==='deposit'){
    if(crateTotal(c)>=CRATE_LIMIT)return refused('Casier plein.');
    if(s.bag[resource]<1)return refused('Ce matériau manque dans le sac.');
    s.bag[resource]--;c[resource]++;
  }else if(direction==='withdraw'){
    if(c[resource]<1)return refused('Ce matériau manque dans le casier.');
    if(s.bag[resource]>=MATERIAL_LIMIT)return refused('Le sac ne peut pas prendre ce matériau.');
    s.bag[resource]++;c[resource]--;
  }else return refused('Opération indisponible.');
  if(crateTotal(c)>0)b.crate=c;else delete b.crate;
  return accepted(direction==='deposit'?'Déposé : 1 '+names[resource]+'.':'Retiré : 1 '+names[resource]+'.');
}
export function withdrawCrate(s:State,id:string):Result{
  const b=s.buildings.find(o=>o.id===id&&o.kind==='casier');
  if(!b||atSea(s)||dist(s.player,b)>3.5)return refused('Approche du casier à moins de 3,5 m.');
  const c=b.crate;
  if(!c||!crateTotal(c))return refused('Le casier est vide.');
  if(crateResources.some(k=>s.bag[k]+c[k]>MATERIAL_LIMIT))return refused('Le sac ne peut pas prendre tout le contenu. Retire les matériaux séparément.');
  for(const k of crateResources)s.bag[k]+=c[k];
  delete b.crate;
  return accepted('Dans le sac : '+costText({...c,baies:0})+'.');
}
function scierieCratePayment(s:State,id:string){
  const job=jobs.find(j=>j.job==='sciage')!;
  const b=s.buildings.find(o=>o.id===id&&o.kind==='scierie');
  const part=job.cost-s.bag.bois;
  if(!b||b.batch||part<=0||atSea(s)||dist(s.player,b)>3.5)return null;
  if(legacyBuildingShore(b)!==s.region)return null;
  const box=s.buildings.find(o=>o.kind==='casier'&&legacyBuildingShore(o)===s.region&&
    o.crate&&o.crate.bois>=part&&dist(s.player,o)<=3.5&&dist(b,o)<=3.5);
  return box?{box,part}:null;
}
export function scierieCrateWood(s:State,id:string){
  return scierieCratePayment(s,id)?.part??0;
}
function productionCollectionRejection(s:State,output:Resource|'planche',amount:number):string|null{
  if(output==='planche')return stock(s).planche+amount>99?'Utilise des planches pour libérer de la place.':null;
  return s.bag[output]+amount>MATERIAL_LIMIT?'Sac plein.':null;
}
/** Un vrai lot de scierie récupérable dans Camp, même quand le bouton de terrain sert au canot. */
export function readyPlanksNearby(s:State):number{
  if(atSea(s))return 0;
  for(const b of s.buildings){
    if(b.kind!=='scierie'||legacyBuildingShore(b)!==s.region||dist(s.player,b)>CAMP_REACH)continue;
    const lot=production(b,s.t);
    if(lot&&lot.remaining===0&&!productionCollectionRejection(s,lot.recipe.output,lot.recipe.amount))return lot.recipe.amount;
  }
  return 0;
}
export function manage(s:State,id:string,action:Job|'collect'|'improve'|'remove'|'sciage-casier'):Result{
  const b=s.buildings.find(o=>o.id===id);
  if(!b||atSea(s)||dist(s.player,b)>CAMP_REACH)return refused('Approche-toi à moins de 3,5 m.');
  const current=production(b,s.t);
  if(current){
    if(action!=='collect'||current.remaining>0)return refused('Termine et récupère la production.');
    const {amount,output}=current.recipe,blocked=productionCollectionRejection(s,output,amount);
    if(blocked)return refused(blocked);
    if(output==='planche'){
      const a=stock(s);
      a.planche+=amount;s.atelier=a;
    }else s.bag[output]+=amount;
    delete b.batch;
    return accepted('Récolte · +'+amount+' '+(output==='planche'?'planches':output));
  }
  if(action==='remove'){
    if(crateTotal(b.crate))return refused('Vide le casier avant de le démonter.');
    const refund=salvage(s,b),a=stock(s),description=salvageText(s,b);
    if(resources.some(k=>s.bag[k]+refund.materials[k]>MATERIAL_LIMIT)||
      a.planche+refund.planche>99||a.corde+refund.corde>99)return refused('Libère de la place avant de démonter.');
    for(const k of resources)s.bag[k]+=refund.materials[k];
    if(refund.planche||refund.corde){a.planche+=refund.planche;a.corde+=refund.corde;s.atelier=a;}
    s.buildings.splice(s.buildings.indexOf(b),1);
    return accepted(description?'Matériaux rendus : '+description+'.':'Abri démonté · aucun matériau de fabrication à rendre.');
  }
  if(action==='improve'&&!b.improved&&(b.kind==='jardin'||b.kind==='scierie')){
    const a=stock(s);
    if(a.planche<2||a.corde<1)return refused('Il faut 2 planches et 1 corde.');
    a.planche-=2;a.corde--;b.improved=true;
    return accepted('Amélioration terminée · Temps de production divisé par deux.');
  }
  if(action==='sciage-casier'){
    const payment=scierieCratePayment(s,id);
    if(!payment)return refused('Le bois manque dans un casier à portée de la scierie.');
    const {box,part}=payment,crate=box.crate!;
    crate.bois-=part;
    if(!crateTotal(crate))delete box.crate;
    s.bag.bois=0;
    b.batch={job:'sciage',start:s.t};
    return accepted('Débit en cours · '+part+' bois pris dans le casier. Ferme le carnet pour laisser passer le temps.');
  }
  const job=jobs.find(j=>j.kind===b.kind&&j.job===action);
  if(!job)return refused('Opération indisponible.');
  if(s.bag[job.input]<job.cost)return refused('Pas assez de matériaux.');
  s.bag[job.input]-=job.cost;
  b.batch={job:job.job,start:s.t};
  return accepted(job.name+' en cours · Ferme le carnet pour laisser passer le temps.');
}
