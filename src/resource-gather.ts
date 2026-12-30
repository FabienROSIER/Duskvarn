/** Internal resource rules shared between independently guarded shore and Combe actions.
 * This module does not select a node or authorize an action. Both callers own that boundary. */
import type {Node,Resource,State} from './world.ts';

export const MATERIAL_LIMIT=1_000_000;
export const resourceNames:Record<Resource,string>={bois:'bois',pierre:'pierre',fibre:'fibre',baies:'baie'};
export type MaterialName=Resource|'planche'|'corde';
const materialSingular:Record<MaterialName,string>={...resourceNames,planche:'planche',corde:'corde'};
export function materialName(kind:MaterialName,amount:number):string{
 return materialSingular[kind]+(kind!=='bois'&&amount>1?'s':'');
}
export function materialQuantity(kind:MaterialName,amount:number):string{return amount+' '+materialName(kind,amount);}
export function usesPick(s:State,n:Node):boolean{return n.kind==='pierre'&&s.atelier?.pic===true;}
export function regrowDelay(n:Node):number{
  if(n.kind==='fibre'||n.kind==='baies')return 900;
  if(n.max<5||n.id.includes('basalte')||Number(n.id.split('-').at(-1))%3===0)return 0;
  return n.kind==='bois'?300:2700;
}
/** Legacy .146 saves can contain a 30-minute wood deadline. Preserve the
 * serialized absolute deadline during restore; the next world tick shortens
 * only its remaining wait. No wall-clock progress or instant stock refill. */
export function regrowSavedLimit(n:Node):number{
 const delay=regrowDelay(n);return delay&&n.kind==='bois'?1800:delay;
}
export function shortenRegrowTimer(n:Node,t:number):void{
 const delay=regrowDelay(n);if(delay&&n.kind==='bois'&&n.regrowAt!==undefined)n.regrowAt=Math.min(n.regrowAt,t+delay);
}
export function solidRadius(n:Node):number{
  return n.left>0&&n.max>=5?(n.kind==='pierre'?1.15:n.kind==='bois'?.64:0):0;
}

type Result={ok:boolean;why:string};
type GatherPlan=Result|{ok:true;n:Node;amount:number;staminaCost:number};
/** Planning is read-only. The caller must pass its current, reachable native node. */
export function planSelectedResourceGather(s:State,n:Node):GatherPlan{
  const staminaCost=n.kind==='bois'&&s.axe?(s.atelier?.axe2?5:s.atelier?.lame?6:7):n.kind==='pierre'&&s.atelier?.pic&&s.atelier.pick2&&n.id!==s.shoal.reserve.id&&regrowDelay(n)>0?3:4;
  if(s.player.stamina<staminaCost)return {ok:false,why:'Reprends ton souffle.'};
  const renewable=n.id!==s.shoal.reserve.id&&regrowDelay(n)>0;
  const amount=Math.min(n.left,n.kind==='bois'&&s.axe?(renewable&&s.atelier?.axe2?4:3):usesPick(s,n)?(renewable&&s.atelier?.pick2?4:3):1);
  if(s.bag[n.kind]+amount>MATERIAL_LIMIT)return {ok:false,why:'Le sac ne peut pas prendre cette récolte.'};
  return {ok:true,n,amount,staminaCost};
}
/** Synchronous transaction, only called immediately after the native reach guard and plan.
 * Kept outside the public world action API; no arbitrary-node gather command. */
export function applySelectedResourceGather(s:State,plan:GatherPlan):Result{
  if(!('n' in plan))return plan;
  const {n,amount,staminaCost}=plan;
  s.player.stamina-=staminaCost;
  n.left-=amount;s.bag[n.kind]+=amount;
  const delay=regrowDelay(n);if(!n.left&&delay&&n.id!==s.shoal.reserve.id)n.regrowAt=s.t+delay;
  return {ok:true,why:'+'+materialQuantity(n.kind,amount)};
}
