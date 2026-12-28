/** Payment is synchronous native state only; UI owner supplies live mounted
 * model evidence and the existing owner remains the only save writer. */
import {saveClochesPayload,type ClochesSession} from './cloches-session.ts';
import {previewSawmill,commitSawmill,cancelSawmill,type SawmillPlan,type SawmillAction,type SawmillPreview,type State} from './world.ts';
export type SawmillPaymentAssets=Readonly<{saw:boolean;crate:boolean;floor:boolean;canopy:boolean}>;
type Entry={session:ClochesSession;world:State;payload:string;plan:SawmillPlan};
const active=new WeakMap<ClochesSession,Entry>(),owners=new WeakMap<SawmillPlan,Entry>();
function blocker(s:ClochesSession,p:SawmillPlan,ready:SawmillPaymentAssets){return s.excursion?'Aucun ouvrage de ce camp ici.':!ready.saw?'Scierie en attente du modèle · Réessayer.':p.quote.crateId&&(!ready.crate||!ready.floor)?'Casier ou appui en attente du modèle · Réessayer.':p.quote.covered&&!ready.canopy?'Auvent de travail : attends le vrai modèle avant de débiter sous l’auvent.':'';}
function drop(e:Entry){owners.delete(e.plan);if(active.get(e.session)===e)active.delete(e.session);cancelSawmill(e.world,e.plan);}
export function clearSawmillSession(s:ClochesSession){const e=active.get(s);if(e)drop(e);}
export function previewSawmillSession(s:ClochesSession,id:string,action:SawmillAction,crateId:string|undefined,ready:SawmillPaymentAssets):SawmillPreview{
 clearSawmillSession(s);if(s.excursion)return {ok:false,why:'Aucun ouvrage de ce camp ici.'};const r=previewSawmill(s.world,id,action,crateId);if(!r.plan)return r;const reason=blocker(s,r.plan,ready);if(reason){cancelSawmill(s.world,r.plan);return {ok:false,why:reason};}
 try{const e={session:s,world:s.world,payload:saveClochesPayload(s),plan:r.plan};owners.set(r.plan,e);active.set(s,e);return r;}catch{cancelSawmill(s.world,r.plan);return {ok:false,why:'Carnet incohérent.'};}
}
export function commitSawmillSession(s:ClochesSession,p:SawmillPlan,ready:SawmillPaymentAssets){const e=owners.get(p);if(!e)return {ok:false,why:'Aucun devis préparé.'};try{if(e.session!==s||e.world!==s.world||active.get(s)!==e||saveClochesPayload(s)!==e.payload){drop(e);return {ok:false,why:'Le carnet a changé. Reprends le devis.'};}}catch{drop(e);return {ok:false,why:'Carnet incohérent.'};}const reason=blocker(s,p,ready);if(reason){drop(e);return {ok:false,why:reason};}owners.delete(p);active.delete(s);return commitSawmill(s.world,p);}
