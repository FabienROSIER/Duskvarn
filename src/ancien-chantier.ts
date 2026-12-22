/** Laboratory transactions for one inherited construction. No free salvage,
 * no unlocked-by-visit recipe and no automatic legacy collision migration. */
import {ancienChantierGeometry,ancienChantierSite,chantierMayUseBench,chantierMissingOverlaps,chantierOverlaps,type ChantierPhase} from './ancien-chantier-geometry.ts';
import type {MassifSite} from './massif-terrain.ts';
import {assiseBoxes,validateAssises,rectsOverlap,type AssiseGeometry} from './assises-pente.ts';
import {massifBaseSite,massifActiveSite,type MassifSession} from './massif.ts';
import {assemble,recipes,dist} from './world.ts';
export const CHANTIER_CAPABILITY='massif-old-yard.lab1';
export type AncienChantier={phase:ChantierPhase};
const no=(why:string)=>({ok:false as const,why}),ok=(why:string)=>({ok:true as const,why});
const foot=(s:MassifSession)=>s.massif?.seen&&s.massif.trip?.nav.mode==='moored'&&s.sled?.mode!=='riding'?s.massif.trip.foot:null;
export const massifChantierGeometry=(s:MassifSession)=>s.chantier?ancienChantierGeometry(massifBaseSite(s)):null;
export function chantierConflict(s:MassifSession,p:{x:number;z:number},a:number,hx:number,hz:number){
 return chantierOverlaps(massifChantierGeometry(s),p,a,hx,hz);
}
export function withMassifChantier(s:MassifSession,f:MassifSite):MassifSite{
 const g=massifChantierGeometry(s);return g&&s.chantier?ancienChantierSite(f,g,s.chantier.phase):f;
}
/** No physically double uprights on adjoining edges. A future real joint must
 * explicitly account for inherited member ownership instead of duplicating feet. */
export function chantierAssiseConflict(s:MassifSession,newDeck:AssiseGeometry){
 const g=massifChantierGeometry(s);if(!g)return false;
 if(assiseBoxes(newDeck).some(box=>assiseBoxes(g.full).some(old=>rectsOverlap(box,old))))return true;
 const previous=[...g.full.feet,...(g.full.ramp?.feet??[])];
 return newDeck.feet.some(q=>previous.some(p=>dist(p,q)<(newDeck.assise.kind==='pierre'?.33:.22)-1e-6))||
   !!newDeck.ramp?.feet.some(q=>previous.some(p=>dist(p,q)<.22-1e-6));
}
export function validateAncienChantier(s:MassifSession){
 if(!s.chantier)return true;
 if(!s.massif?.seen||Object.keys(s.chantier).length!==1||!['ruine','restaure'].includes(s.chantier.phase))return false;
 const f=massifBaseSite(s),g=ancienChantierGeometry(f);
 if(!g)return false;
 const gs=validateAssises(f,s.assises?.decks??[]);
 if(!gs||gs.some(ds=>chantierAssiseConflict(s,ds)))return false;
 const bench=s.assises?.bench,roof=s.camp?.roof,fire=s.camp?.fire;
 return !(bench&&chantierOverlaps(g,bench,bench.a,1.015,.415)||
    roof&&chantierOverlaps(g,roof,roof.a,1.85,1.34)||fire&&chantierOverlaps(g,fire,0,.48,.48));
}
/** Lab-only opt-in at the actual quay. Old sessions are not reinterpreted.
 * Future UI uses a qualified migration/initial default, never a gameplay key. */
export function enableAncienChantier(s:MassifSession){
 const p=foot(s),f=massifBaseSite(s);
 if(s.chantier||!p||dist(p,f.dock.land)>3||!f.standable(p))return no('Activation technique seulement au quai sûr.');
 const next={...s,chantier:{phase:'ruine'} as AncienChantier};
 if(!validateAncienChantier(next)||!massifActiveSite(next).standable(p))return no('Un ouvrage existant occupe le vestige.');
 s.chantier=next.chantier;return ok('Le vieux chantier est présent sur le versant.');
}
function repairPreview(s:MassifSession,target:ChantierPhase){
 const p=foot(s),g=massifChantierGeometry(s);
 if(!p||!g||!s.chantier||dist(p,g.full.assise)>3.5)return no('Approche le vieux chantier à pied.');
 if(s.chantier.phase===target)return no(target==='restaure'?'Plancher déjà restauré.':'Les planches ajoutées sont déjà retirées.');
 const current=massifActiveSite(s),next={...s,chantier:{phase:target} as AncienChantier},dest=massifActiveSite(next);
 if(!validateAncienChantier(next)||chantierMissingOverlaps(g,p,.29)||!current.standable(p)||!dest.standable(p)||
   Math.abs(current.height(p)-dest.height(p))>1e-6)return no('Libère les planches et ton appui actuel.');
 const b=s.core.world.bag;
 if(target==='restaure'&&b.bois<g.repairCost)return no('Il faut 3 bois pour les planches manquantes.');
 if(target==='ruine'&&b.bois+g.repairCost>1e6)return no('Sac plein.');
 return {ok:true as const,why:target==='restaure'?'Remplacer les trois planches manquantes.':'Retirer uniquement les trois planches ajoutées.',wood:g.repairCost,phase:target};
}
export const previewReparerAncienChantier=(s:MassifSession)=>repairPreview(s,'restaure');
export const previewDeposerPlanchesChantier=(s:MassifSession)=>repairPreview(s,'ruine');
function apply(s:MassifSession,target:ChantierPhase){
 const r=repairPreview(s,target);if(!r.ok)return r;
 s.core.world.bag.bois+=target==='restaure'?-r.wood:r.wood;
 s.chantier={phase:target};
 return ok(target==='restaure'?'Plancher rétabli.':'Trois planches ajoutées récupérées ; l’ancien ouvrage reste en place.');
}
export const reparerAncienChantier=(s:MassifSession)=>apply(s,'restaure');
export const deposerPlanchesChantier=(s:MassifSession)=>apply(s,'ruine');
export function atelierAncienAccessible(s:MassifSession){
 const p=foot(s),g=massifChantierGeometry(s);
 return !!p&&!!g&&chantierMayUseBench(massifActiveSite(s),g,p);
}
export function assembleAncienChantier(s:MassifSession,id:string){
 if(!atelierAncienAccessible(s))return no('Approche l’établi ancien au bon niveau et sur un appui réel.');
 if(!recipes.find(r=>r.id===id&&r.bench))return no('Cette recette ne relève pas de l’établi.');
 return assemble(s.core.world,id,'local-bench');
}
