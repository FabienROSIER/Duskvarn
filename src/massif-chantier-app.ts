/** Native-local read-only UX, no marker, instructions or discovery reward. */
import type {ExpeditionSession} from './expedition-session.ts';
import {presentationNativeMassif} from './expedition-massif.ts';
import {nativeChantierGeometry} from './expedition-massif-camp.ts';
import {previewNativeChantier,nativeChantierBenchAccessible} from './expedition-massif-chantier.ts';
import {dist,recipes,localWorkshopRecipeState} from './world.ts';
export function chantierView(s:ExpeditionSession,ready:boolean){
 const v=presentationNativeMassif(s),g=nativeChantierGeometry(s);if(!ready||!v||v.atSea||!g||!s.massifChantier)return null;
 const p=v.player,q=g.full.assise,L=dist(p,q);if(L>8)return null;
 const eye=v.height(p.x,p.z)+1.55,target=q.top+.65,n=Math.max(1,Math.ceil(L/.2));let visible=v.site.standable(p);
 for(let i=1;i<n&&visible;i++){const t=i/n;if(v.height(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t)>eye+(target-eye)*t-.1)visible=false;}
 const workbench=nativeChantierBenchAccessible(s);if(!visible&&!workbench)return null;
 const phase=s.massifChantier.phase,change=previewNativeChantier(s,phase==='ruine'?'restaure':'ruine');
 const available=workbench?recipes.filter(r=>['pic','cape','lame'].includes(r.id)).map(r=>({id:r.id,name:r.name,effect:r.effect,...localWorkshopRecipeState(s.cloches.world,r)})):[];
 const hint=phase==='ruine'?'Ancien chantier · trois planches manquent':'Ancien chantier · trois planches ajoutées';
 return {phase,change,workbench,recipes:available,wood:g.repairCost,action:workbench||change.ok,hint:hint+(workbench?' · établi à portée':change.ok?(phase==='ruine'?' · réparer 3 bois':' · retirer 3 bois'):' · '+change.why)};
}
