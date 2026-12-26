/** LAB presentation only. All decisions use the native current owner and do not write its world. */
import type {ExpeditionSession} from './expedition-session.ts';
import {presentationNativeMassif} from './expedition-massif.ts';
import {previewNativeMassifCamp,reachNativeCombe,type CampKind} from './expedition-massif-camp.ts';
import {dist,type Node} from './world.ts';
import type {NavPoint} from './navigation.ts';
type Controls={action:'none'|'dock'|'embark'|'gather'; build:'none'|'discover'|'camp';resource?:Node};
export function massifFieldControls(s:ExpeditionSession,ready:boolean):Controls{
 const v=presentationNativeMassif(s);
 if(!ready||!v)return {action:'none',build:'none'};
 if(v.atSea)return {action:v.action?'dock':'none',build:'none'};
 const resource=reachNativeCombe(s),build=s.massifCamp?.nodes?'camp':s.massifCamp&&dist(v.player,v.site.dock.land)<=3&&v.site.standable(v.player)?'discover':'none';
 return resource?{action:'gather',build,resource}:{action:v.action?'embark':'none',build};
}
export function massifCampDraft(s:ExpeditionSession,ready:boolean,kind:CampKind,p:NavPoint,a=0){
 if(!ready)return {ok:false as const,why:'Modèles alpins indisponibles.',code:'models'};
 return previewNativeMassifCamp(s,kind,p,a);
}
export type MassifDraft={kind:CampKind;p:NavPoint;a:number};

export const massifDraftKey=(draft:MassifDraft)=>[draft.kind,draft.p.x,draft.p.z,draft.a].join(':');
