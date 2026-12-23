import {atSea,type State} from './world.ts';
import type {HeroStatus} from './hero-strict-slot.ts';
export type AxeUse={kind:'strike'}|{kind:'gather',resource:string}|{kind:'recipe',id:string};
/** Presentation barrier only: native eligibility and all native resource mutations remain unchanged. */
export function axeRequired(s:State,use:AxeUse){
  if(atSea(s))return false;
  if(use.kind==='recipe')return use.id==='axe'?!s.axe:s.axe&&['planche','lame','axe2'].includes(use.id);
  return s.axe&&(use.kind==='strike'||use.resource==='bois');
}
export function axeUnavailable(s:State,use:AxeUse,status:HeroStatus){return status!=='blender'&&axeRequired(s,use);}
