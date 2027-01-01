import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
// Actual native calls counted in this isolated test process, never product.
const count={restore:0,serialize:0,derive:0};Object.defineProperty(globalThis,'__paidInvocationWork',{value:count,configurable:true});
const hook=registerHooks({load(url,ctx,next){const r=next(url,ctx);if(!url.endsWith('/src/world.ts'))return r;let source=String(r.source);for(const [x,k] of [
 ['export function serialize(s:State):string{','serialize'],
 ['export function restore(raw:string,options:J6CodecOptions={}):State|null{','restore'],
 ['function deriveJ6NativeGeometry(s:State,refs:AuthorityReference[],v2:boolean):{geometry:AuthorityGeometry;context:AuthorityContext}|undefined{','derive'],
]){assert.equal(source.split(x).length,2,'counter location '+k);source=source.replace(x,x+'(globalThis as any).__paidInvocationWork.'+k+'++;');}return {...r,source};}});
const W=await import('../src/world.ts');
const {campJ6,P42,stand}=await import('./j6-codec-fixture.ts');
const {worldPoint}=await import('../src/construction-mezzanine.ts');
const {encodeIdentityEnvelope,stageIdFor,proofOfOrdinary}=await import('../src/adventure-identity.ts');
const {readIdentifiedClochesSession,saveIdentifiedClochesSession,saveClochesPayload}=await import('../src/adventure-codec.ts');
const {readIdentifiedCarnetBytes,readCarnetBytes}=await import('../src/carnets-accueil.ts');
const {stepClochesSession}=await import('../src/cloches-session.ts');
hook.deregister();
const id='11111111-2222-4333-8444-555555555555',other='aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee';
const identity=(a=id)=>({adventureId:a,stage:'ordinary',stageId:stageIdFor(a,'ordinary'),parent:null});
const wrap=(p:string,a=id)=>encodeIdentityEnvelope(identity(a),p);
const opts=()=>({guardedEntry:true,modelReady:true,shuttersReady:true,j6LiveLabCodec:true as const});
const w=campJ6(42);stand(w,worldPoint(P42,3.5,0));const unPaid=W.serialize(w);const q=W.previewJ6LiveLab(w,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok,q.why);assert.ok(W.commitJ6LiveLab(w,q.ticket).ok);
const paid=wrap(W.serialize(w)),native=readIdentifiedClochesSession(paid,opts())!;assert.ok(native);stepClochesSession(native,.15,{steer:0,throttle:0});const primary=saveIdentifiedClochesSession(native,opts),pair={raw:primary,backup:paid};
stepClochesSession(native,.15,{steer:0,throttle:0});const next=saveIdentifiedClochesSession(native,opts);assert.notEqual(next,primary);
function measured<T>(label:string,run:()=>T){count.restore=count.serialize=count.derive=0;const t=performance.now(),r=run(),counts={...count};console.log('[paid-invocation-work]',JSON.stringify({label,ms:Math.round(performance.now()-t),...counts}));return {r,counts};}
test('paid exact distinct pair classification reuses only native reads from this invocation, rotation still validates different raw anew',async()=>{
 const before=await proofOfOrdinary(pair,'primary'),o=opts();
 const r=measured('paid pair',()=>readIdentifiedCarnetBytes(pair,o,true)),v=r.r;
 assert.equal(v.selectedRaw,primary);assert.equal(v.preserve,false);assert.equal(v.future,false);assert.equal(v.divergent,false);assert.deepEqual(v.bytes,pair);
 assert.equal(v.session?.world.serial,w.serial);assert.deepEqual(v.session?.world.j6,w.j6);assert.deepEqual(v.session?.world.bag,w.bag);
 const rotate=measured('paid different rotation',()=>v.canRotate(next));assert.equal(rotate.r,true);
 assert.equal(v.canRotate(wrap(W.serialize(w),other)),false);assert.equal(v.canRotate(paid),false,'older native clock');
 assert.deepEqual(await proofOfOrdinary(pair,'primary'),before);assert.deepEqual(v.bytes,pair);
 // Actual live option change is sampled anew by the next native pair read.
 delete (o as any).j6LiveLabCodec;assert.equal(v.canRotate(next),false);
 assert.equal(readIdentifiedCarnetBytes(pair,o,true).session,null);
 assert.ok(r.counts.restore<=2,'paid duplicate native pair decode '+JSON.stringify(r.counts));
 assert.ok(rotate.counts.restore<=4,'paid duplicate candidate decode '+JSON.stringify(rotate.counts));
});
test('accessor options and invalid or divergent pairs retain fail-closed native path; no prior invocation authorizes model loss',()=>{
 let samples=0;const unstable={guardedEntry:true,modelReady:true,shuttersReady:true,get j6LiveLabCodec(){samples++;return samples===1?true as const:undefined;}};
 const a=readIdentifiedCarnetBytes(pair,unstable,true);assert.ok(samples>=2);assert.equal(a.session,null);assert.equal(a.canRotate(next),false);
 const accessor={...opts(),get j6LiveLabCodec(){return true as const;}};
 const fallbackRead=measured('paid accessor entry fallback',()=>readIdentifiedCarnetBytes(pair,accessor,true));
 assert.equal(fallbackRead.r.selectedRaw,primary);assert.equal(fallbackRead.counts.restore,4);
 const fallbackRotate=measured('paid accessor rotation fallback',()=>fallbackRead.r.canRotate(next));assert.equal(fallbackRotate.r,true);assert.equal(fallbackRotate.counts.restore,5);
 const inherited=Object.assign(Object.create({j6LiveLabCodec:true}),{guardedEntry:true,modelReady:true,shuttersReady:true});
 const inheritedRead=measured('paid inherited entry fallback',()=>readIdentifiedCarnetBytes(pair,inherited,true));assert.equal(inheritedRead.r.selectedRaw,primary);assert.equal(inheritedRead.counts.restore,4);

 const live={...opts()};const valid=readIdentifiedCarnetBytes(pair,live,true);assert.ok(valid.session);
 const changed={...pair,raw:next};assert.equal(readIdentifiedCarnetBytes(changed,live,true).selectedRaw,next);
 assert.equal(valid.canRotate('opaque'),false);assert.equal(valid.canRotate(wrap(unPaid,other)),false);
 const bad=[{raw:'invalid primary',backup:paid},{raw:primary,backup:'invalid backup'},{raw:primary,backup:wrap(W.serialize(w),other)},{raw:primary,backup:wrap(W.serialize(W.newWorld(317)))}];
 for(const bytes of bad){const r=readIdentifiedCarnetBytes(bytes,live,true);assert.equal(r.session,null);assert.equal(r.canRotate(next),false);assert.deepEqual(r.bytes,bytes);}
 const historical={raw:unPaid,backup:null};const l=readCarnetBytes(historical,true,live,true);assert.ok(l.session);assert.deepEqual(l.bytes,historical);assert.ok(l.canRotate(unPaid));
 const protectedPair={raw:wrap(unPaid),backup:paid},p=readIdentifiedCarnetBytes(protectedPair,live,true);assert.equal(p.selectedRaw,paid);assert.equal(p.canRotate(primary),false,'newer paid backup is protected');
});
test('paid codec refuses hidden native mutation at last provider; unchanged unsupported graph keeps full codec comparisons',()=>{
 const r=readIdentifiedClochesSession(primary,opts())!;const before=saveClochesPayload(r),node=r.world.nodes.find(n=>n.kind==='fibre')!;assert.ok(node);
 let calls=0;assert.throws(()=>saveIdentifiedClochesSession(r,()=>{if(++calls===2)node.x+=.125;return opts();}),/modifié/);
 assert.equal(calls,2);assert.equal(saveClochesPayload(r),before);
 const fresh=readIdentifiedClochesSession(primary,opts())!;
 const same=measured('paid codec supported',()=>saveIdentifiedClochesSession(fresh,opts));assert.equal(same.r,primary);assert.ok(same.counts.serialize<=3);
 (fresh.world as any).unsupportedDiagnostic=()=>{};
 const fallback=measured('paid codec fallback',()=>saveIdentifiedClochesSession(fresh,opts));assert.equal(fallback.r,primary);assert.equal(fallback.counts.serialize,4);
 let reads=0;assert.throws(()=>saveIdentifiedClochesSession(fresh,()=>++reads===1?opts():{}),/non admis/);
});

test('actual paid ordinary admission never publishes stale physical pair or revoked capability despite local decoder reuse',async()=>{
 const {PairBoundary}=await import('./identified-dent-mount-fixture.ts'),{createOrdinaryAdmission}=await import('../src/adventure-ordinary-admission.ts'),{slotAddress}=await import('../src/adventure-storage.ts'),{createAdventureOwnership}=await import('../src/adventure-ownership.ts');
 const address=slotAddress('identified','production','1')!,historical='duskvarn-v1-1';
 for(const fault of ['physical','revoked','success'] as const){
  const db=new PairBoundary(),data=new Map([[address.primary,primary],[address.backup,paid],[historical,'historical raw'],[historical+'-backup','historical backup']]),writes:string[]=[];
  const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{writes.push(k);data.set(k,v);},removeItem:(k:string)=>{writes.push(k);data.delete(k);},clear:()=>data.clear(),key:(i:number)=>[...data.keys()][i]??null,get length(){return data.size;}};
  const install=(k:string,v:unknown)=>{const old=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{configurable:true,value:v});return ()=>{if(old)Object.defineProperty(globalThis,k,old);else Reflect.deleteProperty(globalThis,k);};};
  const restore=[install('localStorage',storage),install('indexedDB',db.factory)];let calls=0;
  const admission=createOrdinaryAdmission({profile:'production',j6Enabled:true,entryOptions:()=>{
   ++calls;if(fault==='physical'&&calls===1)data.set(address.backup,'foreign after title observation');
   return fault==='revoked'&&calls>=2?{}:opts();
  }});
  try{const ticket=admission.prepareResume(admission.observe('identified','1'));assert.ok(ticket);const r=await admission.confirm(ticket,true);
   if(fault==='success'){assert.equal(r.kind,'qualified');if(r.kind!=='qualified')throw Error('genuine paid resume');assert.deepEqual(r.row,pair);assert.deepEqual(r.subject.session.world.j6,w.j6);assert.equal(r.subject.writer.ackGeneration(),0);r.subject.lease.retire();assert.equal(await r.subject.lease.releaseAfterRetire(),true);}
   else {assert.equal(r.kind,'refused');assert.equal('subject'in r,false);const otherLease=await createAdventureOwnership().acquire(other,'1');assert.ok(otherLease);otherLease.retire();assert.equal(await otherLease.releaseAfterRetire(),true);}
   assert.ok(calls>=1);assert.deepEqual(writes,[]);assert.deepEqual(db.writes,[]);assert.equal(data.get(address.primary),primary);assert.equal(data.get(address.backup),fault==='physical'?'foreign after title observation':paid);assert.equal(data.get(historical),'historical raw');assert.equal(data.get(historical+'-backup'),'historical backup');
  }finally{admission.invalidatePage();for(const f of restore.reverse())f();}
 }
});
