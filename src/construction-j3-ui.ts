import {atSea,dist,type State,type previewJ3Extension} from './world.ts';
import {worldPoint} from './construction-elevation.ts';
import {J3} from './construction-extension.ts';
import {j3PreviewKey} from './construction-j3-render.ts';
/** A nearby real parent makes the plan useful, even when its native preview
 * refuses stock or terrain. The native operation remains the authority. */
export function j3Candidates(s:State,excursion=false){
 if(excursion||atSea(s)||s.region!=='home'||!s.atelier?.bench2||s.j2?.on)return [];
 return (s.j2?.kits??[]).filter(k=>k.ramp&&!k.extension&&dist(k,s.player)<=3.5&&dist(worldPoint(k,0,J3.offset),s.player)<=3.5)
   .sort((a,b)=>dist(a,s.player)-dist(b,s.player)||a.id.localeCompare(b.id));
}
/** This is only the render/preview gate; callers still invoke the native
 * transaction after recomputing the valid preview immediately. */
export function j3ConfirmationReady(s:State,id:string,check:ReturnType<typeof previewJ3Extension>,d:Record<string,string|undefined>,browsing:boolean){
 const stamp=check.platform&&j3PreviewKey(s,id,check.platform);
 return !!stamp&&check.ok&&!browsing&&d.j2Model==='blender'&&d.j3Model==='blender'&&d.j3Preview==='valide'&&
   d.j3PreviewParent===id&&d.j3PreviewKey===stamp&&d.j3PreviewFrame==='visible';
}
