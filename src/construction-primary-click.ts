import {constructionAssistanceContext,inspectConstructionAssistance,type ConstructionAssistanceIntent} from './construction-assistance.ts';
import type {State} from './world.ts';
type Ticket=ReturnType<typeof inspectConstructionAssistance>['primary'];
export type OrdinaryPrimaryClickFacts=Readonly<{s:State;scope:object;ticket:Ticket;intent:ConstructionAssistanceIntent;crate:boolean;camera:string;at:Readonly<{x:number;y:number}>}>;
type Reserved=OrdinaryPrimaryClickFacts&Readonly<{context:string;intentKey:string}>;
/** One explicit ordinary desktop click may await only its immediately following
 * real draw. This stores identity/facts, never an action, callback or authority.
 * The caller owns genuine input, actual renderer witness and native payment. */
export function createConstructionPrimaryClick(){
 let pending:Reserved|undefined,frame:Reserved|undefined;
 const diag=(stage:string,x:unknown)=>console.log('SERIES-GATE '+JSON.stringify({stage,...(x as object)}));
 const clear=()=>{if(pending||frame)diag('helper-clear',{pending:!!pending,frame:!!frame});pending=frame=undefined;};
 function reserve(f:OrdinaryPrimaryClickFacts){
  if(pending||frame||!f.ticket.inspection.result.ok||!f.intent.linked||!f.camera||![f.at.x,f.at.y,f.intent.raw.x,f.intent.raw.z,f.intent.angle].every(Number.isFinite))return false;
  diag('reserve',{camera:f.camera,at:f.at,intent:f.intent});pending=Object.freeze({...f,intent:Object.freeze({...f.intent,raw:Object.freeze({...f.intent.raw})}),at:Object.freeze({...f.at}),intentKey:JSON.stringify(f.intent),context:constructionAssistanceContext(f.s)});return true;
 }
 // Take at the beginning of the existing RAF, even if it later returns early.
 function beginFrame(){frame=pending;pending=undefined;if(frame)diag('begin-frame',{camera:frame.camera,at:frame.at,intent:frame.intent});return frame;}
 function consume(r:Reserved,current:OrdinaryPrimaryClickFacts|undefined,drawn:boolean){
  const owned=frame===r;frame=undefined;
  diag('consume',{owned,drawn,current:!!current,owner:current?.s===r.s,scope:current?.scope===r.scope,ticket:current?.ticket===r.ticket,crate:current?.crate===r.crate,camera:current?.camera===r.camera,oldCamera:r.camera,newCamera:current?.camera,intent:current&&JSON.stringify(current.intent)===r.intentKey,context:current&&constructionAssistanceContext(current.s)===r.context,oldAt:r.at,newAt:current?.at});
  return owned&&drawn&&!!current&&current.s===r.s&&current.scope===r.scope&&current.ticket===r.ticket&&current.ticket.inspection.result.ok&&current.crate===r.crate&&
   current.camera===r.camera&&current.at.x===r.at.x&&current.at.y===r.at.y&&JSON.stringify(current.intent)===r.intentKey&&constructionAssistanceContext(current.s)===r.context;
 }
 function endFrame(){frame=undefined;}
 return {reserve,beginFrame,consume,clear,endFrame};
}
