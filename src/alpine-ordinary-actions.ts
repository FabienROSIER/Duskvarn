/** Native field actions available while the sealed composite visits the
 * ordinary world. No second State, recipe table, payment or simulation.
 * Commands are data, not caller-issued callbacks. Equipment acquisition and
 * construction previews remain excluded until their real assets have receipts. */
import type {ExpeditionSession} from './expedition-session.ts';
import {presentationNativeAlpineOrdinary} from './alpine-ordinary-projection.ts';
import {archipelagoSheet,mapSheet,shoalSheet} from './carnet.ts';
import {act,attack,assemble,footInteraction,recipeState,recipes,objective,context,aideOuvrageGoulet} from './world.ts';
export const ordinaryFieldRecipeIds=['corde','planche','bandage','soup','meal'] as const;
export type OrdinaryFieldRecipeId=typeof ordinaryFieldRecipeIds[number];
export type OrdinaryFieldCommand=Readonly<{kind:'gather'}|{kind:'attack'}|{kind:'recipe';id:OrdinaryFieldRecipeId}>;
export type OrdinaryFieldReceipt=Readonly<{ok:boolean;why:string;applied:boolean}>;
export const refuseOrdinaryField=(why='Geste ordinaire indisponible.'):OrdinaryFieldReceipt=>Object.freeze({ok:false,why,applied:false});
const ordinaryFoot=(s:ExpeditionSession)=>{const v=presentationNativeAlpineOrdinary(s);return v&&!v.atSea?s.cloches.world:null;};
const refused=(why:string)=>({ok:false,why});
export function isOrdinaryFieldCommand(o:unknown):o is OrdinaryFieldCommand{
 if(!o||typeof o!=='object')return false;const c=o as Record<string,unknown>,keys=Object.keys(c);
 return (c.kind==='attack'||c.kind==='gather')&&keys.length===1||c.kind==='recipe'&&keys.length===2&&ordinaryFieldRecipeIds.includes(c.id as OrdinaryFieldRecipeId);
}
export function ordinaryFieldRecipes(s:ExpeditionSession){
 const w=ordinaryFoot(s);return !w?[]:ordinaryFieldRecipeIds.map(id=>{
  const r=recipes.find(q=>q.id===id)!;const {why,parts}=recipeState(w,r);
  return {id,name:r.name,effect:r.effect,why,parts};
 });
}
export function applyOrdinaryFieldCommand(s:ExpeditionSession,command:OrdinaryFieldCommand):{ok:boolean;why:string}{
 const w=ordinaryFoot(s);if(!w)return refused('Rejoins une rive ordinaire.');
 if(!isOrdinaryFieldCommand(command))return refused('Geste ordinaire inconnu.');
 if(command.kind==='recipe')return assemble(w,command.id);
 if(command.kind==='attack')return attack(w);
 if(footInteraction(w).kind!=='gather')return refused('Approche une ressource à récolter.');
 const result=act(w);return typeof result==='string'?refused('Choix contextuel requis.'):result;
}

/** Read-only ordinary journal: existing native objective, context and map
 * visibility rules. It never advances a mission or reveals hidden markers. */
export function ordinaryJournalSnapshot(s:ExpeditionSession){
 const v=presentationNativeAlpineOrdinary(s);if(!v)return null;const w=s.cloches.world;
 return {objective:objective(w),context:aideOuvrageGoulet(w)?.hint??context(w),local:v.atSea?null:w.region==='shoal'?shoalSheet(w):mapSheet(w,new Set(w.seen)),atlas:archipelagoSheet(w),region:w.region,atSea:v.atSea};
}
