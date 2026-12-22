import {previewMassifCamp,type CampKind} from './massif-camp.ts';
import type {MassifSession} from './massif.ts';
import type {MassifCampPreview} from './massif-camp-visual.ts';
import type {NavPoint} from './navigation.ts';
import {costs} from './world.ts';
export const campName=(kind:CampKind)=>kind==='toit'?'Abri de toile':'Foyer';
export const campCost=(kind:CampKind)=>{const c=costs[kind];return [c.bois&&`${c.bois} bois`,c.pierre&&`${c.pierre} pierre`,c.fibre&&`${c.fibre} fibre`].filter(Boolean).join(' + ');};
function calculateCampPlacement(s:MassifSession,kind:CampKind,point:NavPoint|null,a:number){if(!point)return {ok:false,why:'Vise un emplacement au sol (6 m maximum).',ghost:null};const r=previewMassifCamp(s,kind,point,a);if(!r.ok)return {ok:false,why:r.why,ghost:null};const g=r.geometry;const ghost:MassifCampPreview='feet' in g?{kind:'toit',geometry:g}:{kind:'feu',geometry:g};return {ok:true,why:r.why,ghost};}

const previews=new WeakMap<MassifSession,{key:string;view:ReturnType<typeof calculateCampPlacement>}>();
export function campPlacementView(s:MassifSession,kind:CampKind,point:NavPoint|null,a:number){const e=s.massif?.trip,b=s.core.world.bag,key=JSON.stringify([kind,point,a,e?.foot,e?.nav.mode,s.sled?.mode,s.camp,s.assises,s.massif?.profile,b.bois,b.pierre,b.fibre]);const prior=previews.get(s);if(prior?.key===key)return prior.view;const view=calculateCampPlacement(s,kind,point,a);previews.set(s,{key,view});return view;}
