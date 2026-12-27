import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as C from '../src/adventure-codec.ts';
import * as R from '../src/carnets-accueil.ts';
import {encodeIdentityEnvelope,parseIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {readNativeDentSave,readNativeMassifCampSave,saveExpedition,deriveDentCopy,readExpeditionSave} from '../src/expedition-save.ts';
import {expeditionSession} from '../src/expedition-session.ts';
import {expeditionNeedsJ6} from '../src/expedition-j6-codec.ts';
import {newWorld,serialize,restore,commitJ6LiveLab,previewJ6LiveLab} from '../src/world.ts';
import {readDentLabCopies} from '../src/expedition-dent-store.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';

const id='11111111-2222-4333-8444-555555555555',other='aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee';
const ordinary:Identity={adventureId:id,stage:'ordinary',stageId:stageIdFor(id,'ordinary'),parent:null};
const dent:Identity={adventureId:id,stage:'dent',stageId:stageIdFor(id,'dent'),parent:{relation:'dent',adventureId:id,stageId:ordinary.stageId,evidence:{kind:'ordinary-pair',digest:'a'.repeat(64),selected:'primary',revision:null}}};
const wrap=(p:string,i=ordinary)=>encodeIdentityEnvelope(i,p);
const raw=(seed=42)=>serialize(newWorld(seed));
const pair=(raw:string|null,backup:string|null)=>R.readIdentifiedCarnetBytes(raw===null&&backup===null?{raw,backup}:{raw,backup},{},false);
const nativeDent=()=>{
 const fixture=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['42-sea'];
 const r=readNativeMassifCampSave(fixture);assert.equal(r.kind,'composite');assert.ok('session'in r);
 return saveExpedition({...r.session,massif:undefined,massifCamp:undefined,massifChantier:undefined});
};
test('ordinary wrapper is native qualified; identity private by session reference, unchanged framing retained',()=>{
 const payload=' \n'+raw()+'\n',outer=wrap(payload);
 const s=C.readIdentifiedClochesSession(outer);
 assert.ok(s);assert.deepEqual(C.identityOf(s),ordinary);assert.ok(Object.isFrozen(C.identityOf(s)));
 assert.equal(C.saveIdentifiedClochesSession(s),outer);
 assert.equal(C.identityOf({...s}),null);assert.throws(()=>C.saveIdentifiedClochesSession({...s}));
 assert.equal(C.readIdentifiedClochesSession(wrap('{"version":1}')),null);
 s.world.bag.bois++;
 const changed=C.saveIdentifiedClochesSession(s);assert.notEqual(changed,outer);
 const decoded=C.readIdentifiedClochesSession(changed);assert.ok(decoded);assert.equal(decoded.world.bag.bois,s.world.bag.bois);assert.deepEqual(C.identityOf(decoded),ordinary);
 assert.equal(readClochesSession(outer),null);assert.equal(restore(outer),null);
 assert.throws(()=>saveClochesSession(s)); // no accidental identity stripping
 assert.equal(C.saveClochesPayload(s),serialize(s.world));
});
test('ordinary adapter preserves exact reference metadata; no composite by adding module to ordinary',()=>{
 const outer=wrap(raw()),core=C.readIdentifiedClochesSession(outer);assert.ok(core);
 const session=expeditionSession(core);assert.deepEqual(C.identityOf(session),ordinary);
 assert.equal(C.saveIdentifiedExpedition(session),outer);assert.throws(()=>saveExpedition(session));
 session.dent={seen:false};assert.throws(()=>C.saveIdentifiedExpedition(session));
 const r=C.readIdentifiedExpeditionSave(outer);assert.equal(r.kind,'legacy');assert.ok('session'in r);assert.equal(C.saveIdentifiedExpedition(r.session),outer);
 assert.equal(readExpeditionSave(outer).kind,'future');
});
test('Dent façade uses actual native composite and preserves native prior; no legacy derivation or generic load of v12',()=>{
 const payload=nativeDent(),j=JSON.parse(payload);j.prior=' '+j.prior+'\n';const lexical=JSON.stringify(j),outer=wrap(lexical,dent);
 const r=C.readIdentifiedDentSave(outer);assert.equal(r.kind,'composite');assert.ok('session'in r);
 assert.throws(()=>saveExpedition(r.session));assert.ok(r.session.dent);assert.equal(C.identityOf(r.session.cloches),null);assert.deepEqual(C.identityOf(r.session),dent);assert.equal(C.saveIdentifiedExpedition(r.session),outer);
 assert.equal(C.readIdentifiedClochesSession(outer),null);assert.notEqual(C.readIdentifiedExpeditionSave(outer).kind,'composite');assert.notEqual(readNativeDentSave(outer).kind,'composite');
 assert.equal(deriveDentCopy(wrap(raw()),true).ok,false);
 assert.equal(C.readIdentifiedDentSave(wrap(JSON.stringify({...j,modules:{dent:{schema:1,data:{seen:'yes',trip:null}}}}),dent)).kind,'invalid');
 r.session.cloches.world.bag.bois++;
 const changed=C.saveIdentifiedExpedition(r.session),parsed=parseIdentityEnvelope(changed,'dent');assert.equal(parsed.kind,'identified');assert.ok('payload'in parsed);
 assert.equal(JSON.parse(parsed.payload).version,11);assert.ok(JSON.parse(JSON.parse(parsed.payload).prior).version<=9);assert.deepEqual(parsed.identity,dent);
});
test('identified pair only returns qualified selected exact wrapper and refuses mixed/opaque or temporal rollback',()=>{
 const a=wrap(raw()),b=wrap(raw(317)),q=pair(a,a);
 assert.equal(q.preserve,false);assert.equal(q.selectedRaw,a);assert.ok(q.session);assert.deepEqual(C.identityOf(q.session),ordinary);assert.deepEqual(q.identity,ordinary);assert.equal(q.canRotate(a),true);
 assert.equal(pair(a,null).selectedRaw,a);
 const alt=wrap(raw(),{...ordinary,adventureId:other,stageId:stageIdFor(other,'ordinary')});
 const parent=wrap(raw(),{...ordinary,parent:{relation:'copy',adventureId:null,stageId:null,evidence:{kind:'ordinary-pair',selected:'primary',digest:'b'.repeat(64),revision:null}}});
 const later=newWorld(42);later.t+=10;const newer=wrap(serialize(later));
 for(const [x,y] of [[a,b],[a,alt],[a,parent],[a,raw()],[raw(),a],[a,'{"version":99}'],['bad',a],[a,'bad'],[null,a],[a,newer]]) {
  const xq=pair(x,y);assert.equal(xq.preserve,true,JSON.stringify([x?.slice(0,30),y?.slice(0,30)]));assert.equal(xq.session,null);assert.equal(xq.selectedRaw,null);assert.equal(xq.canRotate(a),false);assert.deepEqual(xq.bytes,{raw:x,backup:y});
 }
 assert.equal(q.canRotate(alt),false);assert.equal(q.canRotate(b),false);assert.equal(pair(newer,newer).canRotate(a),false);
 assert.equal(pair(null,null).preserve,false);assert.equal(pair(null,null).session,null);
});
test('real .144 ordinary/alpine readers preserve legal wrapper opposite legacy copies, even correctly sealed under old domains',async()=>{
 const p=raw(),o=wrap(p);
 for(const [raw,backup] of [[o,p],[p,o]]){
  const read=R.readCarnetBytes({raw,backup},true);assert.equal(read.future,true);assert.equal(read.session,null);assert.equal(read.canRotate(p),false);assert.deepEqual(read.bytes,{raw,backup});
 }
 const n=nativeDent(),d=wrap(n,dent),domain='duskvarn-dent-v11-pair-v1',rid='dent-legacy',origin='legacy-1';
 for(const [primary,backup] of [[n,n],[d,n],[n,d]]){
  const b=createHash('sha256').update(JSON.stringify([domain,rid,origin,1,null,backup])).digest('hex');
  const p=createHash('sha256').update(JSON.stringify([domain,rid,origin,2,b,primary])).digest('hex');
  const row={schema:1 as const,id:rid,origin,revision:2,primary,backup,primarySeal:{revision:2,parent:b,digest:p},backupSeal:{revision:1,parent:null,digest:b}};
  assert.equal((await readDentLabCopies(row)).kind,primary===n&&backup===n?'stable':'preserve');
 }
});
function paid(){const s=campJ6(42);stand(s,worldPoint(P42,3.5,0));const q=previewJ6LiveLab(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok,q.why);assert.ok(commitJ6LiveLab(s,q.ticket).ok);return s;}
test('identified paid J6 hints and no-op save re-evaluate actual native codec options; no persisted snapshot of readiness',()=>{
 const p=serialize(paid()),o=wrap(p),opts={j6LiveLabCodec:true} as const;
 assert.equal(expeditionNeedsJ6(o),true);assert.equal(C.readIdentifiedClochesSession(o),null);assert.equal(R.j6LiveModelRequired(o),true);
 const s=C.readIdentifiedClochesSession(o,opts);assert.ok(s);assert.throws(()=>C.saveIdentifiedClochesSession(s));
 let calls=0;assert.equal(C.saveIdentifiedClochesSession(s,()=>{calls++;return opts;}),o);assert.ok(calls>=2);
 calls=0;assert.throws(()=>C.saveIdentifiedClochesSession(s,()=>++calls===1?opts:{}));
 assert.throws(()=>C.saveIdentifiedClochesSession(s,()=>{throw Error('provider lost');}));
 const loaded=C.readIdentifiedExpeditionSave(o,()=>opts);assert.equal(loaded.kind,'legacy');assert.ok('session'in loaded);assert.throws(()=>C.saveIdentifiedExpedition(loaded.session,()=>({})));
 assert.equal(R.readIdentifiedCarnetBytes({raw:o,backup:o},{},true).preserve,true);
 assert.equal(R.readIdentifiedCarnetBytes({raw:o,backup:o},{j6LiveLabCodec:true},true).selectedRaw,o);
});
test('private association cannot move to another core or native world by mutating a reference',()=>{
 const s=C.readIdentifiedClochesSession(wrap(raw()));assert.ok(s);s.world=newWorld(317);
 assert.throws(()=>C.saveIdentifiedClochesSession(s));
 const d=C.readIdentifiedDentSave(wrap(nativeDent(),dent));assert.ok('session'in d);
 const other=C.readIdentifiedDentSave(wrap(nativeDent(),dent));assert.ok('session'in other);
 d.session.cloches=other.session.cloches;assert.throws(()=>C.saveIdentifiedExpedition(d.session));
});
test('identified pair preserves protected J6 backup as the exact bound selected session, no rotation',()=>{
 const s=campJ6(42);stand(s,worldPoint(P42,3.5,0));const old=wrap(serialize(s));
 const q=previewJ6LiveLab(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok,q.why);assert.ok(commitJ6LiveLab(s,q.ticket).ok);
 const paid=wrap(serialize(s)),options={j6LiveLabCodec:true} as const;
 const entry=R.readIdentifiedCarnetBytes({raw:old,backup:paid},options,true);
 assert.equal(entry.selectedRaw,paid);assert.ok(entry.session);assert.deepEqual(C.identityOf(entry.session),ordinary);
 assert.equal(C.saveIdentifiedClochesSession(entry.session,()=>options),paid);
 assert.equal(entry.canRotate(old),false);assert.equal(entry.canRotate(paid),false);
});
test('window model hint sees real native I construction inside wrapper; model gate preserves both bytes',async()=>{
 const W=await import('../src/world.ts'),s=W.newWorld(42);s.bag={bois:100,pierre:100,fibre:100,baies:0};
 assert.ok(W.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
 const p={x:s.spawn.x,z:s.spawn.z+2.2};
 assert.ok(W.place(s,'fenetre',p,Math.PI/4).ok);
 const o=wrap(W.serialize(s)),plain=wrap(raw());
 assert.equal(R.windowWallModelUnavailable(o),true);assert.equal(R.windowIModelRequired(o),true);assert.equal(R.windowWallModelUnavailable(plain),false);
 const blocked=R.readIdentifiedCarnetBytes({raw:o,backup:plain},{guardedEntry:true,modelReady:false});
 assert.equal(blocked.preserve,true);assert.equal(blocked.windowModelBlocked,true);assert.equal(blocked.selectedRaw,null);assert.deepEqual(blocked.bytes,{raw:o,backup:plain});
 const ready=R.readIdentifiedCarnetBytes({raw:o,backup:plain},{guardedEntry:true,modelReady:true});
 assert.equal(ready.selectedRaw,o);assert.ok(ready.session);assert.deepEqual(C.identityOf(ready.session),ordinary);assert.equal(ready.canRotate(o),true);
});
test('ordinary first and final options callbacks cannot substitute same-seed world or mutate payload during serialization',()=>{
 for(const when of [1,2])for(const swap of [true,false]){
  const s=C.readIdentifiedClochesSession(wrap(raw()));assert.ok(s);let calls=0;
  assert.throws(()=>C.saveIdentifiedClochesSession(s,()=>{if(++calls===when){if(swap)s.world=newWorld(42);s.world.bag.bois=39;}return {};}));
  assert.equal(calls,when);assert.equal(s.world.bag.bois,39);
 }
});
test('ordinary expedition adapter provider cannot swap the adapter core or attach Dent during final callback',()=>{
 for(const change of ['swap','module']){
  const r=C.readIdentifiedExpeditionSave(wrap(raw()));assert.ok('session'in r);
  const other=C.readIdentifiedClochesSession(wrap(raw()));assert.ok(other);other.world.bag.bois=51;let calls=0;
  assert.throws(()=>C.saveIdentifiedExpedition(r.session,()=>{if(++calls===2){if(change==='swap')r.session.cloches=other;else r.session.dent={seen:false};}return {};}));
  assert.ok(calls>=2);
 }
});
test('Dent provider callback cannot substitute core or mutate same-world payload during native qualification',()=>{
 const o=wrap(nativeDent(),dent);
 for(const change of ['core','world','bag']){
  const r=C.readIdentifiedDentSave(o),other=C.readIdentifiedDentSave(o);assert.ok('session'in r&&'session'in other);other.session.cloches.world.bag.bois=51;let calls=0;
  assert.throws(()=>C.saveIdentifiedExpedition(r.session,()=>{if(++calls===1){if(change==='core')r.session.cloches=other.session.cloches;else if(change==='world')r.session.cloches.world=other.session.cloches.world;else r.session.cloches.world.bag.bois=51;}return {};}));
  assert.ok(calls>=1);
 }
});
test('identified Dent forbids adding/removing Moulin module; historical activated module remains readable and exact',()=>{
 const native=nativeDent(),plain=C.readIdentifiedDentSave(wrap(native,dent));assert.ok('session'in plain);plain.session.activated=true;
 assert.throws(()=>C.saveIdentifiedExpedition(plain.session));
 const historical=readNativeDentSave(native);assert.ok('session'in historical);historical.session.activated=true;
 const historicalRaw=saveExpedition(historical.session),o=wrap(historicalRaw,dent);
 const restored=C.readIdentifiedDentSave(o);assert.ok('session'in restored);assert.equal(restored.session.activated,true);assert.equal(C.saveIdentifiedExpedition(restored.session),o);
 delete restored.session.activated;assert.throws(()=>C.saveIdentifiedExpedition(restored.session));
});
test('real paid native Dent checkpoint in v12 wrapper requires current provider throughout byte-identical save',async()=>{
 const {makeJ6MassifCrossFixture}=await import('./j6-massif-cross-fixture.ts');
 const f=await makeJ6MassifCrossFixture(),o=wrap(f.dentRow.primary,dent),opts={j6LiveLabCodec:true} as const;
 assert.ok(expeditionNeedsJ6(o));assert.equal(C.readIdentifiedDentSave(o).kind,'future');
 const read=C.readIdentifiedDentSave(o,()=>opts);assert.ok('session'in read);assert.equal(read.session.cloches.world.j6?.version,2);
 assert.equal(JSON.stringify(read.session.cloches.world.j6?.references),f.refs);
 assert.equal(C.saveIdentifiedExpedition(read.session,()=>opts),o);
 let calls=0;assert.throws(()=>C.saveIdentifiedExpedition(read.session,()=>++calls===1?opts:{}));assert.ok(calls>=2);
 calls=0;assert.throws(()=>C.saveIdentifiedExpedition(read.session,()=>{if(++calls===2)read.session.cloches.world.bag.bois++;return opts;}));assert.ok(calls>=2);
});
