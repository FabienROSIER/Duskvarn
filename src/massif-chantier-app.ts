/** Read-only local UX for inherited Alpine worksite. No discovery flag, route or reward. */
import {massifBaseSite,presentationMassif,type MassifSession} from './massif.ts';
import {atelierAncienAccessible,enableAncienChantier,massifChantierGeometry,previewReparerAncienChantier,previewDeposerPlanchesChantier} from './ancien-chantier.ts';
import {dist,recipeState,recipes} from './world.ts';
export function chantierActivationPreview(s:MassifSession){return enableAncienChantier({...s});}
export function chantierView(s:MassifSession){
 const v=presentationMassif(s),g=massifChantierGeometry(s);if(!v||v.mode!=='walking'||!g||!s.chantier)return null;
 const p=v.player,q=g.full.assise,L=dist(p,q);if(L>8)return null;
 const terrain=massifBaseSite(s),eye=v.height(p.x,p.z)+1.55,target=q.top+.65,n=Math.max(1,Math.ceil(L/.2));
 let visible=terrain.standable(p);
 for(let i=1;i<n&&visible;i++){const t=i/n;if(terrain.height({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t})>eye+(target-eye)*t-.1)visible=false;}
 const workbench=atelierAncienAccessible(s);if(!visible&&!workbench)return null;
 const repair=previewReparerAncienChantier(s),remove=previewDeposerPlanchesChantier(s),phase=s.chantier.phase,change=phase==='ruine'?repair:remove;
 const hint=phase==='ruine'?'Ancien chantier · les appuis tiennent, trois planches manquent':'Ancien chantier · trois planches ajoutées';
 const action=workbench||change.ok;
 return {phase,repair,remove,workbench,action,hint:hint+(workbench?' · établi à portée':change.ok?(phase==='ruine'?' · réparer 3 bois':' · retirer 3 bois'):' · '+change.why)};
}
export function chantierRecipes(s:MassifSession){if(!atelierAncienAccessible(s))return [];return recipes.filter(r=>r.bench===true).map(r=>({id:r.id,recipe:r,state:recipeState(s.core.world,r,'local-bench')}));}
