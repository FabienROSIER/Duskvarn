import {test} from 'node:test';import assert from 'node:assert/strict';
import {newWorld} from '../src/world.ts';import {clochesSession,saveClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {slotWriter,slotBytes} from '../src/carnet-ecriture.ts';
const api=async()=>{const m=await import('../src/canonical-transfer-lock.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('canonical-transfer-lock.ts'))return null;throw e;});assert.ok(m,'real canonical transfer lock required');return m;};
async function fixture(mode:'normal'|'lie'|'fail'|'throw'|'freeze-throw'='normal'){
 const m=await api(),session=clochesSession(newWorld(42)),key='duskvarn-v1-1',raw=saveClochesSession(session),map=new Map([[key,raw],[key+'-backup',raw]]);let writes=0,stops=0,resumes=0,checkpoints=0,mayFreeze=true;
 const store={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{writes++;map.set(k,v);}},writer=slotWriter(key,slotBytes(store,key));
 let subject:{slotId:string;session:typeof session;writer:typeof writer}|null={slotId:'1',session,writer};let seenPermit:symbol|undefined;
 const gate=m.createCanonicalTransferLock({subject:()=>subject,mayFreeze:()=>mayFreeze,pause:()=>{stops++;if(mode==='freeze-throw')throw Error('capture installation failed');},resume:()=>{resumes++;},checkpoint:permit=>{
  checkpoints++;seenPermit=permit;assert.equal(gate.authorizeSave(),false,'ordinary save never gets through frozen checkpoint');
  if(mode==='lie')return true;if(mode==='throw')throw Error('quota');if(mode==='fail')return false;
  assert.equal(gate.authorizeSave(permit),true);assert.equal(gate.authorizeSave(permit),false,'private permit consumed once');assert.equal(gate.authorizeSave(Symbol()),false);
  return writer.write(store,saveClochesSession(session),()=>true,r=>!!readClochesSession(r));
 }});
 return {gate,store,map,raw,session,writer,key,counts:()=>({writes,stops,resumes,checkpoints}),normalSave:()=>gate.authorizeSave()&&writer.write(store,saveClochesSession(session),()=>true,r=>!!readClochesSession(r)),seenPermit:()=>seenPermit,allow:(v:boolean)=>mayFreeze=v,replace:(s:typeof subject)=>subject=s};
}

test('ordinary gate inert without transfer, save and import ticket usable, no freeze on unauthorized subject',async()=>{
 const f=await fixture(),g=f.gate,o=g.host.current()!;assert.ok(o);assert.equal(g.locked(),false);assert.equal(g.quarantined(),false);assert.equal(g.authorizeSave(Symbol()),false);assert.ok(f.normalSave());assert.equal(f.writer.ackGeneration(),1);const op=g.captureOperation()!;assert.ok(g.operationCurrent(op));f.allow(false);assert.equal(g.host.freeze(o),false);assert.equal(g.locked(),false);assert.deepEqual(f.counts(),{writes:0,stops:0,resumes:0,checkpoints:0});
});
test('only the single private checkpoint can save while frozen, released source keeps barrier and cannot thaw',async()=>{
 const f=await fixture(),g=f.gate,o=g.host.current()!;assert.ok(g.host.freeze(o));assert.equal(g.host.freeze(o),false);assert.ok(g.host.frozen(o));assert.equal(g.locked(),true);assert.equal(f.normalSave(),false);assert.equal(g.captureOperation(),null);assert.equal(await g.host.release(o),false,'release before checkpoint refused');
 assert.ok(g.host.checkpoint(o));assert.equal(f.writer.ackGeneration(),1);assert.equal(g.host.checkpoint(o),false);assert.equal(g.authorizeSave(f.seenPermit()),false);assert.equal(f.normalSave(),false);assert.deepEqual(slotBytes(f.store,f.key),{raw:f.raw,backup:f.raw});
 assert.ok(await g.host.release(o));assert.equal(g.host.current()!.epoch,o.epoch);assert.ok(g.host.frozen(o));g.host.thaw(o);assert.ok(g.locked());assert.equal(f.normalSave(),false);assert.deepEqual(f.counts(),{writes:0,stops:1,resumes:0,checkpoints:1});
});
test('epoch invalidates prior owner even A→A without intermediate observation; implicit session/writer replacement also invalidates',async()=>{
 const f=await fixture(),g=f.gate,old=g.host.current()!;g.ownerChanged();const same=g.host.current()!;assert.notEqual(same.epoch,old.epoch);assert.equal(g.host.freeze(old),false);
 const other=clochesSession(newWorld(317)),w=slotWriter('duskvarn-v1-2',{raw:null,backup:null});f.replace({slotId:'2',session:other,writer:w});const next=g.host.current()!;assert.notEqual(next.epoch,same.epoch);assert.equal(g.host.freeze(same),false);f.replace({slotId:'1',session:f.session,writer:f.writer});const back=g.host.current()!;assert.notEqual(back.epoch,same.epoch);assert.equal(g.host.freeze(same),false);assert.ok(g.host.freeze(back));
});
test('asynchronous operation begun before freeze is invalid even after same owner thaw; normal no-op resume unchanged',async()=>{
 const f=await fixture(),g=f.gate,o=g.host.current()!,asyncTicket=g.captureOperation()!;assert.ok(g.operationCurrent(asyncTicket));assert.ok(g.host.freeze(o));assert.equal(g.operationCurrent(asyncTicket),false);assert.equal(g.captureOperation(),null);g.host.thaw(o);assert.equal(g.locked(),false);assert.equal(g.host.current()!.epoch,o.epoch,'same owner can safely resume');assert.equal(g.operationCurrent(asyncTicket),false);const next=g.captureOperation()!;assert.notEqual(next,asyncTicket);assert.ok(g.operationCurrent(next));assert.ok(f.normalSave());assert.deepEqual(f.counts(),{writes:0,stops:1,resumes:1,checkpoints:0});
});
for(const reason of ['storage','owner','implicit-owner'] as const)test('quarantine keeps freeze but retires owner proof on '+reason,async()=>{
 const f=await fixture(),g=f.gate,o=g.host.current()!;assert.ok(g.host.freeze(o));if(reason==='storage')g.quarantine();else if(reason==='owner')g.ownerChanged();else {f.replace(null);assert.equal(g.host.current(),null);}
 assert.ok(g.locked());assert.ok(g.quarantined());assert.equal(g.host.current(),null);assert.equal(g.host.frozen(o),false);assert.equal(g.host.checkpoint(o),false);assert.equal(await g.host.release(o),false);g.host.thaw(o);assert.ok(g.locked());assert.equal(f.normalSave(),false);assert.deepEqual(f.counts(),{writes:0,stops:1,resumes:0,checkpoints:0});
});
for(const mode of ['lie','fail','throw'] as const)test('checkpoint callback '+mode+' cannot mint a permit receipt or retry in one lock',async()=>{
 const f=await fixture(mode),g=f.gate,o=g.host.current()!;assert.ok(g.host.freeze(o));assert.equal(g.host.checkpoint(o),false);assert.equal(g.host.checkpoint(o),false);assert.equal(await g.host.release(o),false);assert.equal(f.writer.ackGeneration(),0);assert.equal(f.normalSave(),false);g.host.thaw(o);assert.equal(g.locked(),false);assert.deepEqual(f.counts(),{writes:0,stops:1,resumes:1,checkpoints:1});
});
test('failed native input-capture setup keeps lock quarantined without any checkpoint',async()=>{
 const f=await fixture('freeze-throw'),g=f.gate,o=g.host.current()!;assert.equal(g.host.freeze(o),false);assert.ok(g.locked());assert.ok(g.quarantined());assert.equal(g.host.current(),null);assert.equal(g.host.checkpoint(o),false);assert.equal(f.normalSave(),false);assert.deepEqual(f.counts(),{writes:0,stops:1,resumes:0,checkpoints:0});
});
