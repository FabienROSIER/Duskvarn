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
