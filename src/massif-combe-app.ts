import {enableCombe,presentationCombe} from './massif-combe.ts';
import {presentationMassif,type MassifSession} from './massif.ts';
import {resourceGatherPlan} from './world.ts';
export function combeActivationPreview(s:MassifSession){return enableCombe({...s});}
export function combeActionView(s:MassifSession,assetsReady:boolean){
 if(!assetsReady||!s.combe)return null;
 const v=presentationMassif(s);if(v?.mode!=='walking'||!v.combe?.targetId)return null;
 const n=s.combe.nodes.find(n=>n.id===v.combe!.targetId);if(!n||n.left<=0)return null;
 const plan=resourceGatherPlan(s.core.world,n);const name=n.kind==='bois'?'Pin · bois':n.kind==='pierre'?'Affleurement · pierre':'Touffe · fibres';
 const label=n.kind==='bois'?'Bois':n.kind==='pierre'?'Pierre':'Fibres';
 return {id:n.id,kind:n.kind,label,ready:v.combe.ready,point:{x:n.x,z:n.z},hint:name+' · '+(v.combe.ready&&'amount' in plan?'+ '+plan.amount+' à récolter':!plan.ok?plan.why:'Approche à pied')};
}
type ScreenBox={left:number;right:number;top:number;bottom:number};
export function combeNoticeShouldLift(base:ScreenBox,alternative:ScreenBox,subjects:ScreenBox[]){
 const meets=(a:ScreenBox,b:ScreenBox)=>Math.max(a.left,b.left)<Math.min(a.right,b.right)&&Math.max(a.top,b.top)<Math.min(a.bottom,b.bottom);
 return subjects.some(b=>meets(base,b))&&!subjects.some(b=>meets(alternative,b));
}
