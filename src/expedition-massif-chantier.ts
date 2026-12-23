/** Native inherited chantier transactions, not mounted by the application yet. */
import type {ExpeditionSession} from './expedition-session.ts';
import {nativeCampSite,nativeChantierGeometry,validateNativeChantier} from './expedition-massif-camp.ts';
import {chantierMayUseBench,chantierMissingOverlaps,type ChantierPhase} from './ancien-chantier-geometry.ts';
import {dist,assembleAtVerifiedLocalBench} from './world.ts';
const no=(why:string)=>({ok:false as const,why});
const foot=(s:ExpeditionSession)=>s.massif?.seen&&s.massif.trip?.nav.mode==='moored'?s.massif.trip.foot:null;
export function nativeChantierBenchAccessible(s:ExpeditionSession){
 const p=foot(s),g=nativeChantierGeometry(s);return !!p&&!!g&&chantierMayUseBench(nativeCampSite(s),g,p);
}
export function previewNativeChantier(s:ExpeditionSession,phase:ChantierPhase){
 const p=foot(s),g=nativeChantierGeometry(s);if(!p||!g||!s.massifChantier||dist(p,g.full.assise)>3.5)return no('Approche le vieux chantier à pied.');
 if(!['ruine','restaure'].includes(phase)||phase===s.massifChantier.phase)return no('Plancher déjà dans cet état.');
 const current=nativeCampSite(s),next={...s,massifChantier:{phase}},dest=nativeCampSite(next);
 if(!validateNativeChantier(next)||chantierMissingOverlaps(g,p,.29)||!current.standable(p)||!dest.standable(p)||Math.abs(current.height(p)-dest.height(p))>1e-6)return no('Libère les planches et ton appui actuel.');
 const b=s.cloches.world.bag;
 if(phase==='restaure'&&b.bois<g.repairCost)return no('Il faut 3 bois pour les planches manquantes.');
 if(phase==='ruine'&&b.bois+g.repairCost>1e6)return no('Sac plein.');
 return {ok:true as const,why:phase==='restaure'?'Remplacer les trois planches manquantes.':'Retirer uniquement les trois planches ajoutées.',wood:g.repairCost,phase};
}
function change(s:ExpeditionSession,phase:ChantierPhase){const result=previewNativeChantier(s,phase);if(!result.ok)return result;s.cloches.world.bag.bois+=phase==='restaure'?-result.wood:result.wood;s.massifChantier={phase};return result;}
export const repairNativeChantier=(s:ExpeditionSession)=>change(s,'restaure');
export const removeNativeChantier=(s:ExpeditionSession,explicit:boolean)=>explicit===true?change(s,'ruine'):no('Confirme le retrait des trois planches ajoutées.');

/** Same ordinary recipe cost/transaction; only the real active foot/appui is authoritative. */
export function assembleNativeChantier(s:ExpeditionSession,id:string){
 if(!nativeChantierBenchAccessible(s))return no('Approche l’établi ancien au bon niveau et sur un appui réel.');
 return assembleAtVerifiedLocalBench(s.cloches.world,id);
}
