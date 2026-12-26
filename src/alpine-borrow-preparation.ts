/** Prepare the already presented Massif owner for transfer to ordinary UI.
 * An unchanged committed owner needs no intermediate write: the real borrow
 * protocol independently requalifies both sealed copies, frame and owner.
 * Never retry a refused borrow by saving; only a known dirty snapshot may
 * enter the normal save/CAS path. No manufactured acknowledgement. */
import type {ExpeditionSession} from './expedition-session.ts';
import type {ExpeditionRecord} from './expedition-dent-store.ts';
import type {OrdinaryCompositeLease} from './expedition-ordinary-borrow.ts';
import {saveExpedition} from './expedition-save.ts';
type Ports={session:ExpeditionSession;acknowledged():ExpeditionRecord;draw():boolean;save():Promise<boolean>;borrow():Promise<OrdinaryCompositeLease|null>};
export async function prepareMassifOrdinaryBorrow(p:Ports):Promise<{kind:'ready';lease:OrdinaryCompositeLease}|{kind:'render-refused'|'save-refused'|'borrow-refused'}>{
 if(!p.draw())return {kind:'render-refused'};
 let raw:string;let expected:ExpeditionRecord;
 try{expected=p.acknowledged();raw=saveExpedition(p.session);}catch{return {kind:'borrow-refused'};}
 if(raw!==expected.primary){
  if(!await p.save())return {kind:'save-refused'};
  if(!p.draw())return {kind:'render-refused'};
  try{const ack=p.acknowledged();if(ack.id!==expected.id||ack.origin!==expected.origin||ack.revision!==expected.revision+1||ack.primary!==raw||ack.backup!==expected.primary||saveExpedition(p.session)!==raw)return {kind:'save-refused'};}catch{return {kind:'save-refused'};}
 }
 const lease=await p.borrow();return lease?{kind:'ready',lease}:{kind:'borrow-refused'};
}
