import {aiguillesService} from './aiguilles.ts';
import {DIGUE_MANIVELLE,VEILLEMER_CLAIE,VEILLEMER_CORDAGE} from './aulnaie.ts';
import {siteCite} from './cite.ts';
import {islandToWorld,type footInteraction,type P,type State} from './world.ts';

type FootGesture={kind:'use'|'pickup';target?:P};
/** Called only after a successful native action at footInteraction's actual target.
 * Reading and observation do not pretend to manipulate a remote object. */
export function footActionGesture(s:State,action:ReturnType<typeof footInteraction>|null):FootGesture|null{
 if(!action)return null;
 const local=(p:P):FootGesture=>({kind:'use',target:islandToWorld(s.seed,'shoal',p)});
 switch(action.kind){
  case 'production':return {kind:'pickup',target:action.building};
  case 'porte':return {kind:'use',target:action.building};
  case 'carrelet':return {kind:action.action==='lift'?'pickup':'use'};
  case 'service-aiguilles':return local(aiguillesService(s.seed).leverModel);
  case 'digue-aulnaie':return local(DIGUE_MANIVELLE);
  case 'veillemer':return local(VEILLEMER_CLAIE);
  case 'veillemer-ponton':return local(VEILLEMER_CORDAGE);
  case 'cite-caisson':{
   const site=siteCite(s.seed),appui=s.chantierCite?.appui;
   // Match the actual treuil / anneau / muret mesh anchors in cite-scene.
   return local({x:appui?site.appuis[appui].x:site.halle.x,z:(appui?9.52:9.31)*site.sign});
  }
  case 'cargo':case 'wait':case 'boat':case 'sailcloth':case 'stele':case 'vestige':case 'ville-aiguilles':case 'gather':case 'none':
   return null;
 }
 return null;
}
