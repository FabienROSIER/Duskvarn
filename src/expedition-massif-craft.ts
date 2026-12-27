/** Native LAB Cape I only, at the genuinely restored inherited bench.
 * No application/runtime caller, alternate world anchor or generic bench override. */
import type {ExpeditionSession} from './expedition-session.ts';
import {readNativeMassifChantierSave,saveExpedition} from './expedition-save.ts';
import {expeditionCodecFor} from './expedition-j6-codec.ts';
import {nativeChantierGeometry,nativeCampSite} from './expedition-massif-camp.ts';
import {chantierMayUseBench} from './ancien-chantier-geometry.ts';
import {invalidateLocalSupply,recipeState,recipes,stock} from './world.ts';
const no=(code:string,why:string)=>({ok:false as const,code,why});
export function previewNativeChantierCape(s:ExpeditionSession){
 const p=s.massif?.trip?.nav.mode==='moored'&&s.massif.seen?s.massif.trip.foot:undefined,w=s.cloches.world;
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(w.player.hp)||w.player.hp<=0||!Number.isSafeInteger(w.died)||w.died<0)return no('foot','Accoste et rejoins l’établi à pied.');
 if(s.massifChantier?.phase!=='restaure')return no('phase','Répare d’abord le plancher.');
 try{const provider=expeditionCodecFor(s);if(readNativeMassifChantierSave(saveExpedition(s,provider),provider).kind!=='composite')return no('foot','Carnet Chantier natif requis.');}catch{return no('foot','Carnet Chantier natif requis.');}
 const g=nativeChantierGeometry(s);if(!g||!chantierMayUseBench(nativeCampSite(s),g,p))return no('reach','Approche l’établi par le plancher restauré.');
 const candidates=recipes.filter(r=>r.id==='cape'),r=candidates[0];
 if(candidates.length!==1||!r||r.bench!==true||Object.keys(r).sort().join(',')!=='bench,cost,effect,id,name'||Object.keys(r.cost).sort().join(',')!=='corde,fibre'||r.cost.corde!==2||r.cost.fibre!==2)return no('recipe','Recette de cape à vérifier.');
 // Ordinary quote always computes parts even when the dormant historical nav
 // refuses. The guard above owns native land/bench reach; never change nav/player.
 const quote=recipeState(w,r),a=stock(w);
 if(quote.why!=='Accoste d’abord'||quote.parts.length!==2||quote.parts[0].key!=='corde'||quote.parts[0].need!==2||quote.parts[0].have!==a.corde||quote.parts[1].key!=='fibre'||quote.parts[1].need!==2||quote.parts[1].have!==w.bag.fibre)return no('recipe','Recette de cape à vérifier.');
 if(a.cape)return no('equipped','Équipé');
 if(quote.parts.some(p=>!Number.isSafeInteger(p.have)||p.have<p.need))return no('materials','Matériaux manquants · '+quote.parts.map(p=>p.have+'/'+p.need+' '+(p.key==='corde'?'cordes':'fibres')).join(' · '));
 return {ok:true as const,code:'ready',why:r.name+' · '+r.effect,parts:quote.parts};
}
export function craftNativeChantierCape(s:ExpeditionSession,explicit:boolean){
 if(explicit!==true)return no('declined','Fabrication non confirmée.');
 const plan=previewNativeChantierCape(s);if(!plan.ok)return plan;
 const w=s.cloches.world,a=stock(w);
 // Same two stock targets as ordinary assemble for this exact recipe.
 a.corde-=plan.parts[0].need;w.bag.fibre-=plan.parts[1].need;a.cape=true;w.atelier=a;invalidateLocalSupply(w);
 return {ok:true as const,code:'crafted',why:plan.why};
}
