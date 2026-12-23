/** Isolated LAB106 prospective heat store. No UI activation or public migration. */
import {massifBaseSite,type MassifSession} from './massif.ts';
import {combeNodes,reachCombe} from './massif-combe.ts';
import {massifCampExposure} from './massif-camp.ts';
import {dist,stock,gatherResourceNode,isWet} from './world.ts';
export const HEAT_STONE_CAP=18,HEAT_STONE_VERSION=106,HEAT_STONE_CAPABILITY='massif-pierre-chauffe.lab1';
export type HeatStone={kind:'source'}|{kind:'carried';heat:number;charging:boolean};
const no=(why:string)=>({ok:false as const,why}),ok=(why:string)=>({ok:true as const,why});
function foot(s:MassifSession){const e=s.massif?.trip;return s.massif?.seen&&e?.nav.mode==='moored'&&s.sled?.mode!=='riding'?e.foot:null;}
function source(s:MassifSession){return combeNodes(s).find(n=>n.id==='combe-pierre-4'&&n.left>0);}
function nearFire(s:MassifSession){const p=foot(s),e=s.massif?.trip;return !!p&&!!e&&massifCampExposure(s,p,e.wind).fire;}
export function enableHeatStone(s:MassifSession){const p=foot(s);if(s.heatStone||!s.combe||!p||dist(p,massifBaseSite(s).dock.land)>3)return no('Activation technique au quai sûr uniquement.');s.heatStone={kind:'source'};return ok('Lentille alpine présente.');}
export function extractHeatStone(s:MassifSession){const n=source(s);if(s.heatStone?.kind!=='source'||!n||reachCombe(s)!==n||!stock(s.core.world).pic)return no('Approche la lentille à pied avec le pic.');const r=gatherResourceNode(s.core.world,n);if(!r.ok)return r;s.core.world.bag.pierre-=1;s.heatStone={kind:'carried',heat:0,charging:false};return ok('Galet extrait : une pierre de la récolte est conservée pour la chauffe.');}
export function beginHeatCharge(s:MassifSession){if(s.heatStone?.kind!=='carried'||!nearFire(s)||s.heatStone.heat>=HEAT_STONE_CAP)return no('Foyer réellement allumé à portée, galet non chargé requis.');s.heatStone.charging=true;return ok('Tu répartis la chaleur du foyer avec le galet.');}
export function stopHeatCharge(s:MassifSession){if(s.heatStone?.kind==='carried')s.heatStone.charging=false;}
export function heatStonePresentation(s:MassifSession){if(!s.heatStone)return null;const n=s.heatStone.kind==='source'?source(s):undefined;
 return {source:n?{id:n.id,x:n.x,z:n.z,y:massifBaseSite(s).height(n)}:null,carried:s.heatStone.kind==='carried',heat:s.heatStone.kind==='carried'?s.heatStone.heat:0,charging:s.heatStone.kind==='carried'&&s.heatStone.charging,ready:!!n&&reachCombe(s)===n&&stock(s.core.world).pic};}
function passive(s:MassifSession,dt:number){const a=s.heatStone;if(a?.kind!=='carried'||dt<=0)return;a.heat=Math.max(0,a.heat-dt*(isWet(s.core.world.t)?.03:.015));}
export function outsideHeatStone(s:MassifSession,dt:number,died=false){stopHeatCharge(s);if(died&&s.heatStone?.kind==='carried')s.heatStone.heat=0;else passive(s,dt);}
export function stoneThermalDelta(s:MassifSession,rate:number,h:number,fire:boolean,moving:boolean){
 const a=s.heatStone;if(a?.kind!=='carried')return rate*h;
 if(a.charging&&(!fire||moving||s.sled?.mode==='riding'))a.charging=false;
 const native=rate*h;
 if(a.charging&&fire&&native>0){
  // Divert actual positive native input, never increase native body+stone heat.
  const dose=Math.min(6*h,native,HEAT_STONE_CAP-a.heat);
  a.heat=Math.min(HEAT_STONE_CAP,a.heat+dose);
  if(a.heat>=HEAT_STONE_CAP)a.charging=false;
  return native-dose;
 }
 if(!fire)passive(s,h);
 if(native>=0)return native;
 const release=Math.min(a.heat,-native,.9*h);a.heat-=release;
 return native+release;
}
export function readHeatStone(s:MassifSession,raw:unknown):raw is HeatStone{
 if(!s.combe||!s.massif?.seen||!raw||typeof raw!=='object'||Array.isArray(raw))return false;
 const q=raw as Record<string,unknown>;
 if(q.kind==='source')return Object.keys(q).length===1;
 return q.kind==='carried'&&Object.keys(q).length===3&&typeof q.heat==='number'&&Number.isFinite(q.heat)&&q.heat>=0&&q.heat<=HEAT_STONE_CAP&&typeof q.charging==='boolean'&&(!q.charging||q.heat<HEAT_STONE_CAP&&nearFire(s));
}
