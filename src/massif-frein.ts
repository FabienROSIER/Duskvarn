/** Native lab equipment. The finite forged pair is removed from available stock
 * while mounted; a protected outer codec projects the historical inner ledger. */
import {ANCHOR_PROPERTIES,type AnchorMethod,type AnchorContact} from './massif-frein-geometry.ts';
import {massifActiveSite,type MassifSession} from './massif.ts';
import {massifFoundationSite,benchGeometry} from './massif-assises.ts';
import {atelierAncienAccessible} from './ancien-chantier.ts';
import {atSea,dist,stock,workshopNear} from './world.ts';
import {ferrureStock,forgeLearned,FOURS_RAW_COUNT} from './fours.ts';
import {saveClochesSession} from './cloches-session.ts';
export const ANCHOR_CAPABILITY='massif-snow-anchor.lab1';
export type AnchorEquipment={method:AnchorMethod};
// Actual last simulated contact, never encoded and never inferred from button state.
const appliedAnchor=new WeakMap<MassifSession,AnchorContact>();
export function clearAnchorVisual(s:MassifSession){appliedAnchor.delete(s);}
export function reflectAnchorStep(s:MassifSession,contact?:AnchorContact){
 if(s.anchor&&s.sled?.mode==='riding'&&contact?.engaged)appliedAnchor.set(s,contact);else clearAnchorVisual(s);
}
export function massifAnchorVisual(s:MassifSession){return s.anchor?{method:s.anchor.method,contact:s.sled?.mode==='riding'?appliedAnchor.get(s)??null:null}:null;}
const no=(why:string)=>({ok:false as const,why}),ok=(why:string)=>({ok:true as const,why});
export function anchorCost(method:AnchorMethod){
 return method==='bois'?{planche:1,corde:1,pierre:1,ferrure:0}:{planche:0,corde:1,pierre:0,ferrure:1};
}
export function fitsAnchorAtBench(s:MassifSession){
 if(s.sled?.mode!=='carried')return false;
 if(s.massif?.trip){
   const trip=s.massif.trip,p=trip.nav.mode==='moored'?trip.foot:null,b=s.assises?.bench;
   if(!p||!massifActiveSite(s).standable(p))return false;
   if(atelierAncienAccessible(s))return true;
   if(!b||dist(p,b)>3.5)return false;
   const site=massifFoundationSite(s),g=benchGeometry(site,b);
   return g.ok&&(!site.deckAt?.(b)||Math.abs(site.height(p)-g.geometry.y)<=.35);
 }
 return !s.core.excursion&&!atSea(s.core.world)&&workshopNear(s.core.world);
}
export const freinFerrageAppris=(s:MassifSession)=>forgeLearned(s.core)||s.anchor?.method==='fer';
export function validateAnchor(s:MassifSession){
 if(!s.anchor)return true;
 if(!s.sled||Object.keys(s.anchor).length!==1||!['bois','fer'].includes(s.anchor.method))return false;
 if(s.anchor.method==='fer'){
   const f=s.core.ferrage;
   return !!f&&!!s.core.seen&&Number.isInteger(f.kits)&&f.kits>=0&&f.kits<FOURS_RAW_COUNT&&
     f.rawLeft+Number(f.work!==null)+f.kits+Number(f.shelterInstalled)+f.walls.length+1===FOURS_RAW_COUNT;
 }
 return true;
}
export function previewInstallAnchor(s:MassifSession,method:AnchorMethod){
 if(!['bois','fer'].includes(method))return no('Méthode inconnue.');
 if(s.anchor)return no('Démonte d’abord la griffe existante.');
 if(!fitsAnchorAtBench(s))return no('Approche un établi à pied, traîneau porté.');
 const price=anchorCost(method),a=stock(s.core.world),bag=s.core.world.bag,f=s.core.ferrage;
 if(a.planche<price.planche||a.corde<price.corde||bag.pierre<price.pierre||ferrureStock(s.core)<price.ferrure)return no('Matériaux manquants.');
 if(price.ferrure&&(!f||!s.core.seen||f.rawLeft+Number(f.work!==null)+f.kits+Number(f.shelterInstalled)+f.walls.length!==FOURS_RAW_COUNT))return no('La ferrure doit être réellement libre.');
 return {ok:true as const,why:'Griffe montée avec de vrais composants.',price,method,mass:ANCHOR_PROPERTIES[method].mass};
}
export function installAnchor(s:MassifSession,method:AnchorMethod){
 const r=previewInstallAnchor(s,method);if(!r.ok)return r;
 const w=s.core.world,a=stock(w),p=r.price;
 w.atelier={...a,planche:a.planche-p.planche,corde:a.corde-p.corde};
 w.bag.pierre-=p.pierre;
 if(p.ferrure)s.core.ferrage!.kits--;
 s.anchor={method};clearAnchorVisual(s);return ok('Griffe de neige montée · déploie-la avec le frein.');
}
export function previewRemoveAnchor(s:MassifSession){
 if(!s.anchor)return no('Aucune griffe montée.');
 if(!fitsAnchorAtBench(s))return no('Approche un établi à pied, traîneau porté.');
 if(!validateAnchor(s))return no('Composants de griffe invalides.');
 const price=anchorCost(s.anchor.method),w=s.core.world,a=stock(w);
 if(a.planche+price.planche>99||a.corde+price.corde>99||w.bag.pierre+price.pierre>1e6)return no('Libère de la place dans le stock.');
 return {ok:true as const,why:'Démonter uniquement les composants montés.',refund:price};
}
export function removeAnchor(s:MassifSession){
 const r=previewRemoveAnchor(s);if(!r.ok)return r;
 const w=s.core.world,a=stock(w),p=r.refund;
 w.atelier={...a,planche:a.planche+p.planche,corde:a.corde+p.corde};
 w.bag.pierre+=p.pierre;
 if(p.ferrure)s.core.ferrage!.kits++;
 delete s.anchor;clearAnchorVisual(s);return ok('Composants de griffe rendus.');
}
/** The inner historical ledger is encoded canonically in a copy; this copy is
 * never available as an independent export from this lab. The outer capability
 * makes the extra reservation mandatory and old readers reject it. */
export function saveAnchorCore(s:MassifSession){
 const c=s.core,f=c.ferrage;
 return s.anchor?.method==='fer'&&f?saveClochesSession({...c,ferrage:{...f,kits:f.kits+1}}):saveClochesSession(c);
}
export function readAnchorEquipment(s:MassifSession,q:unknown){
 if(!q||typeof q!=='object'||Array.isArray(q)||Object.keys(q).length!==1||!('method' in q)||
    (q.method!=='bois'&&q.method!=='fer')||!s.sled)return false;
 if(q.method==='fer'){
   const f=s.core.ferrage;if(!f||f.kits<1)return false;
   f.kits--;
 }
 s.anchor={method:q.method};
 return validateAnchor(s);
}
