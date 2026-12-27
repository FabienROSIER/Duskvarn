import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/adventure-ownership.ts';
import type {OwnershipLockManager,OwnerLease,StageClaim} from '../src/adventure-ownership.ts';
const A='12345678-9abc-4def-8123-456789abcdef',B='12345678-9abc-4def-9123-456789abcdef';
const O='o-'+A,D='dent-'+A,M='massif-'+A;
const deferred=<T>()=>{let resolve!:(v:T)=>void,reject!:(e:unknown)=>void;const promise=new Promise<T>((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
type Callback=Parameters<OwnershipLockManager['request']>[2];
type Req={name:string;callback:Callback;finish:ReturnType<typeof deferred<void>>};
/** Explicit test-only cooperative Web Locks analog. Holds are occupied until
 * the supplied callback settles; each request is independently acknowledged.
 * This is not a simulation of browser lifecycle, scheduler, or durable CAS. */
class Locks implements OwnershipLockManager{
 readonly held=new Map<string,Req>();
 readonly log:string[]=[];
 readonly requests:Req[]=[];
 next?:'throw'|'reject'|'null'|'delay'|'wrong-lock'|'callback-throw'|'early-resolve';
 request(name:string,options:{mode:'exclusive';ifAvailable:true},cb:Callback):Promise<void>{
  assert.deepEqual(options,{mode:'exclusive',ifAvailable:true});this.log.push('request:'+name);
  const finish=deferred<void>(),req={name,callback:cb,finish};this.requests.push(req);
  const mode=this.next;this.next=undefined;
  if(mode==='throw')throw Error('synchronous request denial');
  if(mode==='reject'){finish.reject(Error('request rejected'));return finish.promise;}
  if(mode==='delay')return finish.promise;
  if(mode==='null'||this.held.has(name)){void Promise.resolve(cb(null)).then(()=>finish.resolve(),finish.reject);return finish.promise;}
  if(mode==='wrong-lock'){void Promise.resolve(cb({name:'wrong',mode:'exclusive'})).then(()=>finish.resolve(),finish.reject);return finish.promise;}
  if(mode==='callback-throw'){this.start(req);throw Error('throws after callback');}
  this.start(req);
  if(mode==='early-resolve')finish.resolve();
  return finish.promise;
 }
 start(req:Req){
  assert.ok(!this.held.has(req.name));this.held.set(req.name,req);this.log.push('grant:'+req.name);
  void Promise.resolve(req.callback({name:req.name,mode:'exclusive'})).then(()=>{
   if(this.held.get(req.name)===req)this.held.delete(req.name);this.log.push('release:'+req.name);req.finish.resolve();
  },e=>{if(this.held.get(req.name)===req)this.held.delete(req.name);req.finish.reject(e);});
 }
 lose(name:string){
  const r=this.held.get(name);assert.ok(r);this.held.delete(name);r.finish.reject(Error('lock lost'));
 }
}
const turn=()=>new Promise<void>(resolve=>setImmediate(resolve));
async function acquired(owner:ReturnType<typeof api.createAdventureOwnership>,id:string,slot?:string){const lease=await owner.acquire(id,slot);assert.ok(lease);return lease;}
async function close(lease:OwnerLease){lease.retire();assert.equal(await lease.releaseAfterRetire(),true);}
const newClaim=(lease:OwnerLease,id:string)=>{const session={},writer={},claim=lease.claim(id,session,writer);assert.ok(claim);assert.equal(claim.matches(id,session,writer),true);return {claim,session,writer};};

test('acquisition validates UUID, physical slot and locks namespace; no API means no authority',async()=>{
 const absent=api.createAdventureOwnership(null);assert.equal(await absent.acquire(A,'1'),null);
 const locks=new Locks(),own=api.createAdventureOwnership(locks);
 for(const id of ['','42',A.toUpperCase(),A.replace('-4','-5'),A.replace('-8','-7'),A+'\n'])assert.equal(await own.acquire(id,'1'),null);
 for(const slot of ['','0','4','01','1\n'])assert.equal(await own.acquire(A,slot),null);
 assert.deepEqual(locks.log,[]);
 const l=await acquired(own,A,'1');assert.equal(l.slot(),'1');
 assert.deepEqual(locks.log,['request:duskvarn-identity:slot:1','grant:duskvarn-identity:slot:1','request:duskvarn-identity:adventure:'+A,'grant:duskvarn-identity:adventure:'+A]);
 assert.equal(api.isOwnerLease(l),true);assert.equal(api.isOwnerLease({...l}),false);assert.equal(Object.isFrozen(l),true);
 await close(l);assert.equal(locks.held.size,0);
});
test('opposing contexts compete before activation, partial slot grant is returned and unrelated branches can coexist',async()=>{
 const locks=new Locks(),left=api.createAdventureOwnership(locks),right=api.createAdventureOwnership(locks);
 const first=await acquired(left,A,'1');assert.equal(await right.acquire(B,'1'),null);
 assert.equal(await right.acquire(A,'2'),null,'same adventure must not have a second owner even in a different slot');
 assert.equal(locks.held.has('duskvarn-identity:slot:2'),false,'failed second acquisition must return the partial grant');
 const branch=await acquired(right,B,'2');assert.equal(first.current()&&branch.current(),true);
 assert.equal(await left.acquire(B),null);assert.equal(await right.acquire(A),null);
 await close(first);const replacement=await acquired(right,A,'1');assert.equal(first.current(),false);await close(replacement);await close(branch);
});
test('concurrent double-click acquires exactly one lease before any stage mount',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks);
 const result=await Promise.all([own.acquire(A,'1'),own.acquire(A,'1')]);
 assert.equal(result.filter(Boolean).length,1);const first=result.find(l=>l!==null)!;await close(first);
});
test('only one exact opaque stage claim can be active, freeze/retire invalidates immediately',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),lease=await acquired(own,A,'1');
 assert.equal(lease.claim(D,{},{}),null,'must not mount a composite with ordinary slot still owned');
 assert.equal(lease.claim('o-'+B,{},{}),null);assert.equal(lease.claim('slot-1',{},{}),null);
 const {claim,session,writer}=newClaim(lease,O);
 assert.equal(api.isStageClaim(claim),true);assert.equal(api.isStageClaim({...claim}),false);
 assert.equal(Object.isFrozen(claim),true);assert.equal(claim.matches(O,{},writer),false);assert.equal(claim.matches(O,session,{}),false);
 assert.equal(lease.claim(O,session,writer),null);assert.equal(await lease.releaseAfterRetire(),false);
 assert.equal(await claim.drain(),false,'drain only after retirement');
 assert.equal(await lease.releaseSlotAfterRetire(),false);
 claim.retire();assert.equal(claim.current(),false);assert.equal(claim.matches(O,session,writer),false);
 assert.equal(lease.current(),true,'adventure lock outlives prior claim');
 assert.equal(lease.claim(O,session,writer),null,'explicit drain required');
 assert.equal(await claim.drain(),true);
 const replacement=newClaim(lease,O);assert.equal(replacement.claim.current(),true);assert.equal(claim.current(),false);
 await close(lease);assert.equal(replacement.claim.current(),false);
});
test('retire → drain → release ordering, stale async result never authorizes or publishes after retirement',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),other=api.createAdventureOwnership(locks),l=await acquired(own,A,'1');
 const {claim}=newClaim(l,O),end=deferred<void>();let executed=0;
 const operation=claim.run(async current=>{assert.equal(current(),true);executed++;await end.promise;assert.equal(current(),false);return 'late';});
 assert.equal(executed,1);
 l.retire();assert.equal(l.current(),false);assert.equal(claim.current(),false);
 assert.equal(await claim.run(()=>{throw Error('retired callback executed');}),null);
 let released=false;const releasing=l.releaseAfterRetire().then(v=>{released=true;return v;});
 await turn();assert.equal(released,false);assert.equal(locks.held.size,2);
 assert.equal(await other.acquire(A,'2'),null);
 end.resolve();assert.equal(await operation,null);assert.equal(await releasing,true);assert.equal(locks.held.size,0);
 assert.equal(await l.releaseAfterRetire(),true,'release idempotent');const after=await acquired(other,A,'1');await close(after);
});
test('ordinary → alpine transfer drains stage before slot release, retains adventure lock until whole owner retired',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),other=api.createAdventureOwnership(locks),l=await acquired(own,A,'1');
 const {claim}=newClaim(l,O),end=deferred<void>();
 const pending=claim.run(async()=>{await end.promise;return true;});
 claim.retire();assert.equal(await l.releaseSlotAfterRetire(),false);assert.equal(l.claim(D,{},{}),null);
 const drained=claim.drain();assert.equal(await l.releaseSlotAfterRetire(),false);
 assert.equal(await other.acquire(B,'1'),null);end.resolve();assert.equal(await pending,null);assert.equal(await drained,true);
 assert.equal(await l.releaseSlotAfterRetire(),true);assert.equal(l.slot(),null);assert.equal(l.current(),true);
 const newOwner=await acquired(other,B,'1');assert.equal(await other.acquire(A),null);
 const dent=newClaim(l,D);assert.equal(dent.claim.current(),true);dent.claim.retire();assert.equal(await dent.claim.drain(),true);
 const massif=newClaim(l,M);assert.equal(massif.claim.current(),true);assert.equal(dent.claim.current(),false);
 await close(l);await close(newOwner);
});
for(const mode of ['throw','reject','null','wrong-lock','callback-throw','early-resolve'] as const)test('request '+mode+' fails closed, no grant or stage persists',async()=>{
 const locks=new Locks(),owner=api.createAdventureOwnership(locks);locks.next=mode;
 const lease=await owner.acquire(A,'1');assert.equal(lease,null);await turn();assert.equal(locks.held.size,0);
 const retry=await acquired(owner,A,'1');await close(retry);
});
test('lost adventure lock retires claim synchronously on rejection observation, keeps other lock through drain',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),l=await acquired(own,A,'1'),{claim}=newClaim(l,O),end=deferred<void>();
 const pending=claim.run(async()=>{await end.promise;return 7;});
 locks.lose('duskvarn-identity:adventure:'+A);await turn();assert.equal(l.current(),false);assert.equal(claim.current(),false);assert.equal(locks.held.has('duskvarn-identity:slot:1'),true);
 end.resolve();assert.equal(await pending,null);assert.equal(await l.releaseAfterRetire(),false,'lost authority must not report graceful release');assert.equal(locks.held.size,0);
});
test('pagehide / bfcache invalidation permanently retires coordinator, stale delayed callback cannot acquire after page return',async()=>{
 const locks=new Locks(),old=api.createAdventureOwnership(locks);locks.next='delay';
 const pending=old.acquire(A,'1');const delayed=locks.requests[0]!;old.invalidatePage();
 assert.equal(await pending,null);assert.equal(await old.acquire(A,'1'),null);
 // Browser/fake may deliver the callback after the application has invalidated
 // the page generation. It must return immediately, not publish ownership.
 locks.start(delayed);await turn();assert.equal(locks.held.size,0);
 const fresh=api.createAdventureOwnership(locks),l=await acquired(fresh,A,'1');const {claim}=newClaim(l,O);
 fresh.invalidatePage();assert.equal(l.current(),false);assert.equal(claim.current(),false);assert.equal(await fresh.acquire(B,'2'),null);
 assert.equal(await l.releaseAfterRetire(),true);await turn();assert.equal(locks.held.size,0);
 const returned=api.createAdventureOwnership(locks),next=await acquired(returned,A,'1');await close(next);
});
test('operation exception drains, reentrant retire cannot race a late async operation',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),l=await acquired(own,A),{claim}=newClaim(l,D),end=deferred<void>();
 assert.equal(await claim.run(()=>{throw Error('synchronous work failure');}),null);
 assert.equal(await claim.run(async()=>{throw Error('async work failure');}),null);
 let release!:Promise<boolean>;
 const result=claim.run(async()=>{l.retire();release=l.releaseAfterRetire();await end.promise;return 'late';});
 await turn();assert.equal(locks.held.size,1);end.resolve();assert.equal(await result,null);assert.equal(await release,true);assert.equal(locks.held.size,0);
});

test('abandoned partial two-lock acquisition returns granted slot and ignores delayed adventure callback',async()=>{
 const locks=new Locks(),manager:OwnershipLockManager={request(name,options,callback){
  if(name.endsWith('adventure:'+A))locks.next='delay';return locks.request(name,options,callback);
 }},abandoned=api.createAdventureOwnership(manager),other=api.createAdventureOwnership(locks);
 const pending=abandoned.acquire(A,'1');await turn();
 assert.equal(locks.held.has('duskvarn-identity:slot:1'),true);
 const stale=locks.requests.find(r=>r.name.endsWith('adventure:'+A))!;assert.ok(stale);
 abandoned.invalidatePage();assert.equal(await pending,null);assert.equal(locks.held.size,0);
 const fresh=await acquired(other,B,'1');locks.start(stale);await turn();
 assert.equal(locks.held.has(stale.name),false);assert.equal(fresh.current(),true);assert.equal(await abandoned.acquire(A,'2'),null);
 await close(fresh);
});
test('second lock rejection returns first slot before acquisition resolves',async()=>{
 const locks=new Locks(),manager:OwnershipLockManager={request(name,options,callback){
  if(name.endsWith('adventure:'+A))locks.next='reject';return locks.request(name,options,callback);
 }},own=api.createAdventureOwnership(manager),other=api.createAdventureOwnership(locks);
 assert.equal(await own.acquire(A,'3'),null);assert.equal(locks.held.size,0);
 const replacement=await acquired(other,B,'3');await close(replacement);
});
test('invalidating page with pending operation retires synchronously, blocks returned coordinator until drain',async()=>{
 const locks=new Locks(),old=api.createAdventureOwnership(locks),replacement=api.createAdventureOwnership(locks),lease=await acquired(old,A,'1'),{claim}=newClaim(lease,O),end=deferred<void>();
 const work=claim.run(async guard=>{await end.promise;assert.equal(guard(),false);return 17;});
 old.invalidatePage();assert.equal(lease.current(),false);assert.equal(claim.current(),false);
 assert.equal(await replacement.acquire(A,'2'),null);assert.equal(await replacement.acquire(B,'1'),null);
 end.resolve();assert.equal(await work,null);assert.equal(await lease.releaseAfterRetire(),true);
 const newLease=await acquired(replacement,A,'1');await close(newLease);
});
test('loss of slot lock revokes claim and retains adventure lock until in-flight work drains',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),other=api.createAdventureOwnership(locks),lease=await acquired(own,A,'1'),{claim}=newClaim(lease,O),end=deferred<void>();
 const work=claim.run(async()=>{await end.promise;return true;});
 locks.lose('duskvarn-identity:slot:1');await turn();
 assert.equal(lease.current(),false);assert.equal(claim.current(),false);assert.equal(await other.acquire(A,'2'),null);
 end.resolve();assert.equal(await work,null);assert.equal(await lease.releaseAfterRetire(),false);assert.equal(locks.held.size,0);
});
test('rejected request with stale late grant does not resurrect owner',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks);locks.next='delay';
 const pending=own.acquire(A),stale=locks.requests[0]!;stale.finish.reject(Error('cancelled by browser'));
 assert.equal(await pending,null);locks.start(stale);await turn();assert.equal(locks.held.size,0);
 const retry=await acquired(own,A);await close(retry);
});

test('request rejection while callback remains held retires immediately but releases surviving callback only after drain',async()=>{
 const locks=new Locks(),own=api.createAdventureOwnership(locks),other=api.createAdventureOwnership(locks),lease=await acquired(own,A),{claim}=newClaim(lease,D),end=deferred<void>();
 const work=claim.run(async()=>{await end.promise;return true;});
 // Adversarial adapter: acknowledgement rejected, but callback is still held.
 const name='duskvarn-identity:adventure:'+A,req=locks.held.get(name)!;
 req.finish.reject(Error('uncertain request acknowledgement'));await turn();
 assert.equal(lease.current(),false);assert.equal(claim.current(),false);
 assert.equal(locks.held.has(name),true,'do not signal callback release before retiring and draining work');
 assert.equal(await other.acquire(A),null);
 end.resolve();assert.equal(await work,null);assert.equal(await lease.releaseAfterRetire(),false);await turn();assert.equal(locks.held.size,0);
});
