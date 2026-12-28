import type {ConstructionInspection,P,State} from './world.ts';
import type {ElevationFailure,Platform} from './construction-elevation.ts';
import type {AssemblyFailure} from './construction-mezzanine-assembly.ts';
import type {resourceNames} from './resource-gather.ts';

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
export function constructionNotice(q:ConstructionInspection):string{
 if(!q.result.ok)return q.result.why;
 if(!q.regrowth.length)return '';
 return 'Repousse bloquée par cette pose : '+[...new Set(q.regrowth.map(n=>resourceLabel[n.kind]))].join(', ')+' ('+q.regrowth.length+(q.regrowth.length===1?' gisement).':' gisements).');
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
