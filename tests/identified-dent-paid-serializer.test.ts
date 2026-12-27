import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as C from '../src/adventure-codec.ts';
import {encodeIdentityEnvelope,stageIdFor,parseIdentityEnvelope,type Identity} from '../src/adventure-identity.ts';
import {deriveDentCopy,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {expeditionNeedsJ6} from '../src/expedition-j6-codec.ts';
import {makeJ6OrdinaryDentGateFixture} from './j6-massif-cross-fixture.ts';
const uuid='11111111-2222-4333-8444-555555555555',identity:Identity={adventureId:uuid,stage:'dent',stageId:stageIdFor(uuid,'dent'),parent:{relation:'dent',adventureId:uuid,stageId:stageIdFor(uuid,'ordinary'),evidence:{kind:'ordinary-pair',digest:'a'.repeat(64),selected:'primary',revision:null}}};
const live={j6LiveLabCodec:true} as const,idle={steer:0,throttle:0};
let raw:string|undefined,steps=0,expectedCalls=0;
function paidRaw(){
 if(!raw){const f=makeJ6OrdinaryDentGateFixture(),d=deriveDentCopy(f.ordinaryPrior,true,()=>live);assert.ok(d.ok);steps=f.steps;raw=encodeIdentityEnvelope(identity,saveExpedition(d.session,()=>live));assert.ok(expeditionNeedsJ6(raw));}
 return raw;
}
function open(){const r=C.readIdentifiedDentSave(paidRaw(),()=>live);assert.equal(r.kind,'composite');assert.ok('session'in r);assert.equal(r.session.cloches.world.j6?.version,2);return r.session;}
function actualNoopCalls(){if(!expectedCalls){const s=open();assert.equal(C.saveIdentifiedExpedition(s,()=>{expectedCalls++;return live;}),paidRaw());}return expectedCalls;}
const sha=(s:string)=>createHash('sha256').update(s).digest('hex');
test('genuine paid Dent identical and changed native saves preserve exact chronology and provenance; measured same CPU path',()=>{
 const s=open(),before=s.cloches.world.t,funds=JSON.stringify(s.cloches.world.bag),refs=JSON.stringify(s.cloches.world.j6?.references),start=performance.now();
 let calls=0;const same=C.saveIdentifiedExpedition(s,()=>{calls++;return live;}),noopMs=performance.now()-start;assert.equal(same,paidRaw());assert.ok(calls>=2);expectedCalls=calls;
 stepExpeditionSession(s,1/30,idle);assert.ok(s.cloches.world.t>before);const nextStart=performance.now();let nextCalls=0;
 const changed=C.saveIdentifiedExpedition(s,()=>{nextCalls++;return live;}),changedMs=performance.now()-nextStart;assert.notEqual(changed,same);assert.ok(nextCalls>=2);
 const p=parseIdentityEnvelope(changed,'dent');assert.equal(p.kind,'identified');assert.ok('payload'in p);assert.deepEqual(p.identity,identity);assert.equal(JSON.parse(p.payload).version,11);assert.ok(JSON.parse(JSON.parse(p.payload).prior).version<=9);
 const reread=C.readIdentifiedDentSave(changed,()=>live);assert.equal(reread.kind,'composite');assert.ok('session'in reread);assert.equal(reread.session.cloches.world.t,s.cloches.world.t);assert.equal(JSON.stringify(reread.session.cloches.world.bag),funds);assert.equal(JSON.stringify(reread.session.cloches.world.j6?.references),refs);
 console.log('paid Dent serializer exact',JSON.stringify({steps,rawHash:sha(same),changedHash:sha(changed),noopMs,changedMs,calls,nextCalls,refs:JSON.parse(refs).length}));
});
for(const when of ['first','last'] as const)test(`paid Dent ${when} real provider mutation of omitted native geometry refuses despite exact unchanged native bytes`,()=>{
 const s=open(),before=C.saveExpeditionPayload(s,()=>live),x=s.cloches.world.shelter.x,n=when==='first'?1:actualNoopCalls();let calls=0,refused=false;
 try{C.saveIdentifiedExpedition(s,()=>{if(++calls===n)s.cloches.world.shelter.x+=.00001;return live;});}catch{refused=true;}
 assert.ok(calls>=n);assert.notEqual(s.cloches.world.shelter.x,x);assert.equal(C.saveExpeditionPayload(s,()=>live),before);assert.equal(refused,true,'hidden native mutation was accepted as an exact save');
});
test('paid Dent live J6 readiness revoked at first or last actual callback never returns a save',()=>{
 for(const n of [1,actualNoopCalls()]){const s=open();let calls=0;assert.throws(()=>C.saveIdentifiedExpedition(s,()=>++calls===n?{}:live));assert.ok(calls>=n);}
});
test('paid Dent unsupported native accessor before save or installed by provider refuses without executing it',()=>{
 for(const during of [false,true]){const s=open(),d=s.dent;let invoked=0,calls=0;
  const install=()=>Object.defineProperty(s,'dent',{get(){invoked++;return d;},enumerable:true,configurable:true});
  if(!during)install();let refused=false;try{C.saveIdentifiedExpedition(s,()=>{if(++calls===1&&during)install();return live;});}catch{refused=true;}
  assert.equal(invoked,0);assert.equal(refused,true);if(!during)assert.equal(calls,0);else assert.ok(calls>=1);
 }
});
for(const field of ['j6','version'] as const)test(`originally nonpaid native Dent cannot bypass classification with ${field} accessor`,async()=>{
 const {readFileSync}=await import('node:fs');const {readNativeMassifCampSave}=await import('../src/expedition-save.ts');
 const fixture=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['42-sea'];
 const legacy=readNativeMassifCampSave(fixture);assert.ok('session'in legacy);const outer=encodeIdentityEnvelope(identity,saveExpedition({...legacy.session,massif:undefined,massifCamp:undefined,massifChantier:undefined}));assert.equal(expeditionNeedsJ6(outer),false);
 const r=C.readIdentifiedDentSave(outer);assert.ok('session'in r);const w=r.session.cloches.world;assert.equal(w.j6,undefined);let invoked=0,calls=0;
  if(field==='j6')Object.defineProperty(w,'j6',{get(){invoked++;return undefined;},enumerable:true,configurable:true});
  else{const invalid={};Object.defineProperty(invalid,'version',{get(){invoked++;return 2;},enumerable:true,configurable:true});Object.defineProperty(w,'j6',{value:invalid,enumerable:true,configurable:true,writable:true});}
  let refused=false;try{C.saveIdentifiedExpedition(r.session,()=>{calls++;return live;});}catch{refused=true;}
  assert.equal(invoked,0,field);assert.equal(calls,0,field);assert.equal(refused,true,field);
});
