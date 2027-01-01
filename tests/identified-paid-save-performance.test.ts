import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

// Count actual native calls in this test process only. No replacement return
// values, fake guards or production instrumentation. This is a deterministic
// work budget rather than a wall-clock assertion on variable CI hardware.
type Counters={serialize:number;restore:number;validate:number;derive:number};
const counters:Counters={serialize:0,restore:0,validate:0,derive:0};
const name='__duskPaidSaveWork';
Object.defineProperty(globalThis,name,{value:counters,configurable:true});
const entries=[
 ['export function serialize(s:State):string{','serialize'],
 ['export function restore(raw:string,options:J6CodecOptions={}):State|null{','restore'],
 ['function validateJ6NativeRecord(s:State,j:unknown,onGeometry?:(g:AuthorityGeometry)=>void):J6Record|undefined{','validate'],
 ['function deriveJ6NativeGeometry(s:State,refs:AuthorityReference[],v2:boolean):{geometry:AuthorityGeometry;context:AuthorityContext}|undefined{','derive'],
] as const;
let observed=false;
const hook=registerHooks({load(url,ctx,next){const r=next(url,ctx);if(!url.endsWith('/src/world.ts'))return r;
 let source=String(r.source);assert.equal(observed,false);observed=true;
 for(const [entry,key] of entries){assert.equal(source.split(entry).length,2,'native counter location '+key);source=source.replace(entry,entry+'(globalThis as any).'+name+'.'+key+'++;');}
 return {...r,source};
}});
const W=await import('../src/world.ts');
const {campJ6,P42,stand}=await import('./j6-codec-fixture.ts');
const {worldPoint}=await import('../src/construction-mezzanine.ts');
const {stageIdFor,encodeIdentityEnvelope}=await import('../src/adventure-identity.ts');
const {identityOf,readIdentifiedClochesSession,saveIdentifiedClochesSession,saveClochesPayload}=await import('../src/adventure-codec.ts');
const {createAdventureOwnership}=await import('../src/adventure-ownership.ts');
const {slotAddress}=await import('../src/adventure-storage.ts');
const {createIdentifiedSlotWriter,createIdentifiedOrdinaryGate}=await import('../src/identified-ordinary-writer.ts');
const {stepClochesSession}=await import('../src/cloches-session.ts');
const {captureFrozenNativeFacts}=await import('../src/identified-native-facts.ts');
assert.ok(observed);
hook.deregister();

const id='11111111-2222-4333-8444-555555555555',identity={adventureId:id,stage:'ordinary',stageId:stageIdFor(id,'ordinary'),parent:null},opts={guardedEntry:true,modelReady:true,shuttersReady:true,j6LiveLabCodec:true} as const;
function makePaid(){
 const s=campJ6(42);for(let n=0;n<4;n++)assert.ok(W.assemble(s,'planche').ok);
 let ref='';const poses={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;
 for(const k of ['D','L','B','H'] as const){stand(s,worldPoint(P42,...poses[k]));const q=W.previewJ6LiveLab(s,k==='D'?{action:'new',kind:k,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind:k,...(k==='L'?{perimeter:'left' as const}:{})});assert.ok(q.ok,q.why);ref=q.ticket.refId;assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);}
 stand(s,worldPoint(P42,-1.37,-2.05));return encodeIdentityEnvelope(identity,W.serialize(s));
}
class Store implements Storage {
 data=new Map<string,string>();writes:string[]=[];afterSet?:(key:string)=>void;afterGet?:(key:string)=>void;
 get length(){return this.data.size;}clear(){this.data.clear();}key(i:number){return [...this.data.keys()][i]??null;}
 getItem(k:string){const value=this.data.get(k)??null;this.afterGet?.(k);return value;}removeItem(k:string){this.data.delete(k);}
 setItem(k:string,v:string){this.writes.push(k);this.data.set(k,v);this.afterSet?.(k);}
}
const raw=makePaid(),oldRaw=encodeIdentityEnvelope(identity,W.serialize(W.newWorld(42)));
async function setup(paid=true){
 const input=paid?raw:oldRaw,address=slotAddress('identified','production','1')!,storage=new Store(),pair={raw:input,backup:input};
 storage.data.set(address.primary,input);storage.data.set(address.backup,input);
 storage.data.set('duskvarn-v1-1','legacy raw');storage.data.set('duskvarn-v1-1-backup','legacy backup');
 const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
 const native=readIdentifiedClochesSession(input,opts)!;assert.ok(native);
 const writer=createIdentifiedSlotWriter(address,pair,storage,native)!;assert.ok(writer);
 const lease=await createAdventureOwnership().acquire(id,'1');assert.ok(lease);const claim=lease.claim(identity.stageId,native,writer);assert.ok(claim);
 const subject={mode:'identified' as const,slotId:'1' as const,address,identity:identityOf(native)!,session:native,writer,lease,claim};
 let provider=()=>opts;
 const gate=createIdentifiedOrdinaryGate({subject:()=>subject,profile:'production',j6Enabled:true,entryOptions:()=>provider(),mayFreeze:()=>true,pause:()=>{},checkpoint:()=>false,resume:()=>{}});
 return {input,address,storage,pair,native,writer,lease,gate,setProvider:(cb:typeof provider)=>{provider=cb;},read:()=>({raw:storage.getItem(address.primary),backup:storage.getItem(address.backup)}),legacy:()=>[storage.getItem('duskvarn-v1-1'),storage.getItem('duskvarn-v1-1-backup')],close:async()=>{lease.retire();await lease.releaseAfterRetire();if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete (globalThis as any).localStorage;}};
}
function observe<T>(label:string,fn:()=>T){
 for(const key of Object.keys(counters) as (keyof Counters)[])counters[key]=0;
 const t=performance.now(),value=fn(),counts={...counters};console.log('[paid-native-work]',JSON.stringify({label,ms:Math.round(performance.now()-t),...counts}));return {value,counts};
}
test('real paid ordinary mount and synchronous save do not reserialize the same unchanged native graph at each boundary',async()=>{
 const results:Record<string,Counters>={};
 for(const paid of [false,true]){const f=await setup(paid);try{
  if(paid)assert.ok(captureFrozenNativeFacts(f.native)?.(),'actual paid graph supported');
  const mount=observe((paid?'paid':'ordinary')+' mount',()=>f.gate.host.current());assert.ok(mount.value);
  const same=observe((paid?'paid':'ordinary')+' same',()=>f.gate.write(mount.value!));assert.equal(same.value,true);
  assert.deepEqual(f.read(),f.pair);assert.deepEqual(f.storage.writes,[]);assert.equal(f.writer.ackGeneration(),1);
  stepClochesSession(f.native,.15,{steer:0,throttle:0});
  const expected=saveIdentifiedClochesSession(f.native,()=>opts);
  assert.notEqual(expected,f.input);
  const changed=observe((paid?'paid':'ordinary')+' advance',()=>f.gate.write(mount.value!));assert.equal(changed.value,true);
  assert.deepEqual(f.read(),{raw:expected,backup:f.input});assert.deepEqual(f.storage.writes,[f.address.primary]);
  assert.equal(f.writer.ackGeneration(),2);assert.deepEqual(f.writer.acknowledged(f.storage),f.read());
  assert.deepEqual(f.legacy(),['legacy raw','legacy backup']);
  const noOp=observe((paid?'paid':'ordinary')+' same after rotation',()=>f.gate.write(mount.value!));assert.equal(noOp.value,true);
  assert.deepEqual(f.storage.writes,[f.address.primary]);assert.equal(f.writer.ackGeneration(),3);
  assert.deepEqual(f.read(),{raw:expected,backup:f.input});assert.deepEqual(f.legacy(),['legacy raw','legacy backup']);
  // Now raw and backup are physically distinct. The next genuine native
  // advance must rotate the old primary into backup AND write a new primary.
  stepClochesSession(f.native,.15,{steer:0,throttle:0});
  const expected2=saveIdentifiedClochesSession(f.native,()=>opts);
  assert.notEqual(expected2,expected);
  const twoWrites=observe((paid?'paid':'ordinary')+' second advance (two physical writes)',()=>f.gate.write(mount.value!));assert.equal(twoWrites.value,true);
  assert.deepEqual(f.read(),{raw:expected2,backup:expected});assert.deepEqual(f.storage.writes,[f.address.primary,f.address.backup,f.address.primary]);
  assert.equal(f.writer.ackGeneration(),4);assert.deepEqual(f.writer.acknowledged(f.storage),f.read());
  assert.deepEqual(f.legacy(),['legacy raw','legacy backup']);
  const actual=readIdentifiedClochesSession(f.read().raw!,opts)!;assert.ok(actual);
  assert.equal(actual.world.t,f.native.world.t);assert.equal(actual.world.serial,f.native.world.serial);assert.deepEqual(actual.world.bag,f.native.world.bag);assert.deepEqual(actual.world.j6,f.native.world.j6);
  if(paid)Object.assign(results,{mount:mount.counts,same:same.counts,changed:changed.counts,noOp:noOp.counts,twoWrites:twoWrites.counts});
 }finally{await f.close();}}
 // At least the actual native derivations remain; no geometry validation
 // bypass. Bounds count only genuine (de)serialization, not machine latency.
 // Include the untouched saveIdentified codec (4 full serializers per call),
 // fresh pair qualification and one final canonical check at a physical
 // boundary; only redundant equality observations should disappear.
 for(const [name,max] of Object.entries({mount:16,same:13,changed:22,noOp:13,twoWrites:31})){assert.ok(results[name].derive>0&&results[name].validate>0);assert.ok(results[name].serialize<=max,name+' repeated full paid serializer work: '+JSON.stringify(results[name]));}
});
test('paid writer refuses a provider mutation of native data not represented in ordinary save bytes',async()=>{
 for(const phase of ['initial','save','physical-read'] as const){const f=await setup();try{
  const owner=phase==='initial'?null:f.gate.host.current();if(phase!=='initial')assert.ok(owner);
  const before=saveClochesPayload(f.native),node=f.native.world.nodes.find(n=>n.kind==='fibre')!;assert.ok(node);
  let mutated=false;const mutate=()=>{if(!mutated){mutated=true;node.x+=.125;}};
  if(phase==='physical-read')f.storage.afterGet=mutate;else f.setProvider(()=>{mutate();return opts;});
  const result=phase==='initial'?f.gate.host.current():f.gate.write(owner!);
  assert.equal(mutated,true);assert.equal(saveClochesPayload(f.native),before,'generator-derived native position omitted from saved bytes');
  assert.equal(result,phase==='initial'?null:false);assert.deepEqual(f.read(),f.pair);assert.equal(f.writer.ackGeneration(),0);assert.deepEqual(f.storage.writes,[]);assert.deepEqual(f.legacy(),['legacy raw','legacy backup']);
 }finally{await f.close();}}
});
test('unsupported paid graph retains full canonical provider validation, stale old bytes still fail closed',async()=>{
 const f=await setup();try{
  // This extra non-serialized function deliberately excludes the graph from
  // cheap plain-data comparison. The old canonical validation is the fallback.
  (f.native.world as any).unsupportedDiagnostic=()=>{};
  assert.equal(captureFrozenNativeFacts(f.native),null);
  const owner=f.gate.host.current();assert.ok(owner);
  const first=observe('paid fallback same',()=>f.gate.write(owner));assert.equal(first.value,true);
  assert.ok(first.counts.serialize>10,'unsupported graph retained repeated full native serialization');
  assert.equal(f.writer.ackGeneration(),1);assert.deepEqual(f.read(),f.pair);assert.deepEqual(f.storage.writes,[]);
  f.storage.data.set(f.address.primary,'opaque old primary');
  assert.equal(f.gate.write(owner),false);assert.equal(f.writer.acknowledged(f.storage),null);
  assert.equal(f.writer.ackGeneration(),1);assert.deepEqual(f.storage.writes,[]);assert.deepEqual(f.read(),{raw:'opaque old primary',backup:f.input});assert.deepEqual(f.legacy(),['legacy raw','legacy backup']);
 }finally{await f.close();}
});
