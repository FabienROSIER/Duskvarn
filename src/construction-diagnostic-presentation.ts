import type {BuildingMovePreview,ConstructionInspection,ConstructionRegrowthWarning,P,State} from './world.ts';
import type {ElevationFailure,Platform} from './construction-elevation.ts';
import {assemblyRampMarkers,type AssemblyFailure,type AssemblyPlan} from './construction-mezzanine-assembly.ts';
import type {resourceNames} from './resource-gather.ts';
import type {ClochesSession} from './cloches-session.ts';
import {canPlaceFerrure} from './fours.ts';

export type ConstructionClue={kind:'failure'|'support'|'route'|'regrowth';point:P;y?:number;entityId?:string;polygon?:P[]};
const point=(p:P):P=>({x:p.x,z:p.z});
const entity=(s:State,id?:string)=>id?s.buildings.find(b=>b.id===id)??s.j2?.kits.find(k=>k.id===id):undefined;
const valid=(p:P|undefined):p is P=>!!p&&Number.isFinite(p.x+p.z);
function refusedClue(s:State,p?:P,id?:string,polygon?:P[]):ConstructionClue[]{
 const known=entity(s,id),target=valid(p)?p:known;
 return valid(target)?[{kind:'failure',point:point(target),...(id?{entityId:id}:{}),...(polygon?{polygon:polygon.map(point)}:{})}]:[];
}
export function constructionClues(s:State,q:ConstructionInspection):ConstructionClue[]{
 if(!q.result.ok){const f=q.failure;if(!f)return [];
  if(f.runner?.polygon.length){const p=f.runner.polygon[0];return refusedClue(s,p,f.floorId,f.runner.polygon);}
  return refusedClue(s,f.point,f.buildingId??f.floorId??f.nodeId);
 }
 return [...(q.feet??[]).map(f=>({kind:'support' as const,point:point(f),y:f.ground})),
  ...q.regrowth.map(n=>({kind:'regrowth' as const,point:point(n.point),entityId:n.id}))];
}
const resourceLabel:Record<keyof typeof resourceNames,string>={bois:'bois',pierre:'pierre',fibre:'fibres',baies:'baies'};
const regrowthSummary=(nodes:readonly ConstructionRegrowthWarning[])=>[...new Set(nodes.map(n=>resourceLabel[n.kind]))].join(', ')+' ('+nodes.length+(nodes.length===1?' ressource)':' ressources)');
/** These are the differences in the same native obstruction rule, not a
 * promise of immediate renewal before the timer or while a player is close. */
export function moveRegrowthNotice(q:BuildingMovePreview):string{
 if(!q.ok)return '';const blocked=q.regrowth??[],freed=q.releasedRegrowth??[];
 return [blocked.length?'Repousse bloquée : '+regrowthSummary(blocked):'',freed.length?'Repousse rendue possible : '+regrowthSummary(freed):''].filter(Boolean).join(' · ');
}
export function constructionNotice(q:ConstructionInspection):string{
 if(!q.result.ok)return q.result.why;
 if(!q.regrowth.length)return '';
 return 'Repousse bloquée par cette pose : '+[...new Set(q.regrowth.map(n=>resourceLabel[n.kind]))].join(', ')+' ('+q.regrowth.length+(q.regrowth.length===1?' gisement).':' gisements).');
}
// A suggestion only, using the same native metal placement/capability rules.
export function wallFerrureAdvice(session:ClochesSession,q:Readonly<ConstructionInspection>,p:P,a:number,allowCrate=false):string{
 if(q.result.ok||q.failure?.cause!=='wall-foot')return '';
 return canPlaceFerrure(session,p,a,allowCrate).ok?'Des sabots permettent cette pose.':'';
}
type Ramp={foot:P;top:P;exit:P};
export function elevationClues(s:State,q:{result:{ok:boolean;platform?:Platform};failure?:ElevationFailure;ramp?:Ramp;connection?:{point:P;height:number}}):ConstructionClue[]{
 if(!q.result.ok)return q.failure?refusedClue(s,q.failure.point,q.failure.buildingId):[];
 const p=q.result.platform;if(!p)return [];
 const clues:ConstructionClue[]=p.feet.map(f=>({kind:'support',point:point(f),y:f.tipY+f.embedMin}));
 if(q.ramp)clues.push({kind:'route',point:point(q.ramp.foot),y:p.datum},{kind:'route',point:point(q.ramp.top),y:p.top},{kind:'route',point:point(q.ramp.exit)});
 if(q.connection)clues.push({kind:'route',point:point(q.connection.point),y:q.connection.height});
 return clues;
}
export function a6AssemblyFailureClues(s:State,f:AssemblyFailure|undefined):ConstructionClue[]{
 if(!f)return [];
 return refusedClue(s,f.point,f.obstructionId);
}

// Presentation only: no second geometry evaluation or inferred support count.
import type {JointAnchor} from './jonctions.ts';
import {buildingNames} from './world.ts';
const physicalCauses=new Set(['terrain','support','collision','access','wall-foot','ferrure','surface','protected','sea','foot','approach','player']);
export function constructionDetails(s:State,q:Readonly<ConstructionInspection>,anchor?:JointAnchor):string[]{
 if(!q.result.ok)return q.failure&&physicalCauses.has(q.failure.cause)?[q.failure.why]:[];
 const details:string[]=[];
 if(anchor){const labels=anchor.ids.map(id=>s.buildings.find(b=>b.id===id)).filter(b=>b!==undefined).map(b=>buildingNames[b.kind]+' n° '+b.id.slice(5));if(labels.length)details.push('Ancrage : '+labels.join(', ')+'.');}
 const count=q.feet?.length??0;
 if(count)details.push(count+(count===1?' appui trouvé.':' appuis trouvés.'));
 if(q.regrowth.length)details.push(constructionNotice(q));
 return details;
}
export function elevationDetails(q:{result:{ok:boolean;platform?:Platform};failure?:ElevationFailure;ramp?:Ramp;connection?:{point:P;height:number}}):string[]{
 if(!q.result.ok)return q.failure&&physicalCauses.has(q.failure.cause)?[q.failure.why]:[];
 const count=q.result.platform?.feet.length??0,rows:string[]=[];
 if(count)rows.push(count+(count===1?' appui trouvé.':' appuis trouvés.'));
 if(q.ramp)rows.push('Pied, haut et sortie de rampe dégagés.');
 if(q.connection)rows.push('Jonction du palier repérée.');
 return rows;
}

export function assemblyDetails(plan?:AssemblyPlan,failure?:AssemblyFailure):string[]{
 if(failure)return [failure.why];
 if(!plan)return [];
 const count=plan.feet.length,rows:string[]=[];
 if(count)rows.push(count+(count===1?' appui de l’ouvrage repéré.':' appuis de l’ouvrage repérés.'));
 if(assemblyRampMarkers(plan))rows.push('Pied, haut et sortie de rampe dégagés.');
 return rows;
}
