import {axeUiPresentation,type AxeUiInput} from './axe-ui.ts';
import {desiredAxeUpgrade,effectiveAxeStatus} from './hero-upgrade-native.ts';
type OwnedGear={owned:boolean;improved:boolean;actual?:string;status?:string;visible?:boolean};
export type GearHudInput={axe:AxeUiInput;pic:OwnedGear;cape:OwnedGear;inactive:boolean};
export type GearHudItem={kind:'axe'|'pic'|'cape';icon:string;level:'base'|'I'|'II';state:string;description:string};
const pending=(status?:string)=>status==='indisponible'?'indispo.':'attente';
/** Acquisition et réalité visuelle sont distinctes : aucune déduction de prise
 * en main à partir d'une pièce montée sur un ancrage invisible. */
export function gearHud({axe,pic,cape,inactive}:GearHudInput):GearHudItem[]{
 const items:GearHudItem[]=[];
 const view=axeUiPresentation({...axe,inactive});
 if(view.owned!=='none'){
  const level=view.owned==='Hache2'?'II':view.owned==='Hache1'?'I':'base';
  const state=inactive?'hors usage':view.mounted===view.owned?'3D prête':view.mounted==='base'?'base provis.':view.mounted==='Hache1'?'I provis.':pending(effectiveAxeStatus(axe.baseStatus,axe.packStatus,desiredAxeUpgrade(axe.armed,axe.lame,axe.axe2)));
  items.push({kind:'axe',icon:level==='II'?'woodcut-axe2':'woodcut-axe',level,state,description:`Hache ${level==='base'?'de base':level} acquise · ${state}`});
 }
 for(const [kind,g] of [['pic',pic],['cape',cape]] as const){
  if(!g.owned)continue;
  const desired=g.improved?(kind==='pic'?'Pic':'Veste'):'base';
  const level=g.improved?'II':'I';
  const exact=g.status==='blender'&&g.actual===desired;
  const provisional=g.status==='blender'&&g.improved&&g.actual==='base';
  const condition=kind==='pic'?(g.visible===true?'en main':g.visible===false?'rangé':'non visible'):(g.visible===true?'portée':'non visible');
  const state=inactive?'hors usage':exact?condition:provisional?'I '+condition:pending(g.status);
  const name=kind==='pic'?'Pic '+level:g.improved?'Veste II':'Cape I';
  const icon=kind==='pic'?(g.improved?'woodcut-pick2':'woodcut-pic'):(g.improved?'woodcut-jacket2':'woodcut-cape');
  const acquired=kind==='pic'?'acquis':'acquise';
  items.push({kind,icon,level,state,description:`${name} ${acquired} · ${state}${provisional&&!inactive?' (modèle de niveau I provisoire)':''}`});
 }
 return items;
}
