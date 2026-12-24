/** Future UI entry points. Native world storage cannot know a Cloches excursion or asset status. */
import {type ClochesSession,saveClochesSession} from './cloches-session.ts';
import {previewLocalSupply,commitLocalSupply,cancelLocalSupply,type State,type LocalSupplyPlan,type LocalSupplyPreview} from './world.ts';
export type LocalSupplyAssets=Readonly<{bench:boolean;crate:boolean;floor:boolean}>;
type Owner={session:ClochesSession;world:State;raw:string};
const owners=new WeakMap<LocalSupplyPlan,Owner>(),active=new WeakMap<ClochesSession,LocalSupplyPlan>();
const refused=(why:string)=>({ok:false,why});
function blocker(s:ClochesSession,crateId:string,ready:LocalSupplyAssets){
 if(s.excursion)return 'Aucun ouvrage de ce camp ici.';
 if(!ready||ready.bench!==true||ready.crate!==true||s.world.buildings.find(b=>b.id===crateId&&b.kind==='casier')?.support&&ready.floor!==true)
  return 'Modèles du poste et du casier indisponibles.';
 return null;
}
function drop(plan:LocalSupplyPlan,owner:Owner){
 owners.delete(plan);if(active.get(owner.session)===plan)active.delete(owner.session);
 cancelLocalSupply(owner.world,plan);
}
/** Clear on book close, source/recipe change, model loss, or excursion transition. No save field. */
export function clearLocalSupplySession(s:ClochesSession){const p=active.get(s);if(p){const owner=owners.get(p);if(owner)drop(p,owner);else active.delete(s);}}
export function previewLocalSupplySession(s:ClochesSession,id:string,benchId:string,crateId:string,ready:LocalSupplyAssets):LocalSupplyPreview{
 clearLocalSupplySession(s);
 const why=blocker(s,crateId,ready);if(why)return refused(why);
 const q=previewLocalSupply(s.world,id,benchId,crateId);
 if(q.plan){try{owners.set(q.plan,{session:s,world:s.world,raw:saveClochesSession(s)});active.set(s,q.plan);}catch{cancelLocalSupply(s.world,q.plan);return refused('Carnet incohérent. Reprends l’aperçu.');}}
 return q;
}
export function cancelLocalSupplySession(s:ClochesSession,plan:LocalSupplyPlan){const owner=owners.get(plan);if(owner?.session===s)drop(plan,owner);}
export function commitLocalSupplySession(s:ClochesSession,plan:LocalSupplyPlan,ready:LocalSupplyAssets){
 const owner=owners.get(plan);if(!owner)return refused('Aucun appoint préparé dans ce camp.');
 if(owner.session!==s||owner.world!==s.world||active.get(s)!==plan){drop(plan,owner);return refused('Le carnet a changé. Reprends l’aperçu.');}
 const why=blocker(s,plan.crateId,ready);if(why){drop(plan,owner);return refused(why);}
 try{if(saveClochesSession(s)!==owner.raw){drop(plan,owner);return refused('Le carnet a changé. Reprends l’aperçu.');}}catch{drop(plan,owner);return refused('Carnet incohérent. Reprends l’aperçu.');}
 owners.delete(plan);active.delete(s);return commitLocalSupply(s.world,plan);
}
