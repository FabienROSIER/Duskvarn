import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as C from '../src/adventure-codec.ts';
import {deriveMassifCopy,deriveMassifCampCopy,deriveMassifChantierCopy,readNativeDentSave,readNativeMassifSave,readNativeMassifCampSave,readNativeMassifChantierSave,readExpeditionSave,saveExpedition} from '../src/expedition-save.ts';
import {encodeIdentityEnvelope,parseIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {nativeMassifPassage,poseNativeMassif,nativeMassifDockTarget,interactNativeMassif} from '../src/expedition-massif.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {readMassifChantierLabCopies} from '../src/expedition-massif-store.ts';
import {expeditionNeedsJ6} from '../src/expedition-j6-codec.ts';
const uuid='11111111-2222-4333-8444-555555555555',other='aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee';
const massif:Identity={adventureId:uuid,stage:'massif',stageId:stageIdFor(uuid,'massif'),parent:{relation:'massif',adventureId:uuid,stageId:stageIdFor(uuid,'dent'),evidence:{kind:'sealed-pair',digest:'a'.repeat(64),selected:'primary',revision:3}}};
const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
const idle={steer:0,throttle:0};
function gate(seed=42){
 const r=readNativeMassifCampSave(fixtures[seed+'-sea']);assert.equal(r.kind,'composite');assert.ok('session'in r);
 // Existing real fixture as used by the historical native repair suite; only the
 // separate Massif modules are omitted to recover its original Dent passage.
 const raw=saveExpedition({...r.session,massif:undefined,massifCamp:undefined,massifChantier:undefined});
 const dent=readNativeDentSave(raw);assert.equal(dent.kind,'composite');assert.ok('session'in dent);assert.ok(nativeMassifPassage(dent.session));return raw;
}
function chantier(seed=42){const result=deriveMassifChantierCopy(gate(seed),true);assert.ok(result.ok);return saveExpedition(result.session);}
function open(raw:string){const result=C.readIdentifiedMassifChantierSave(raw);assert.equal(result.kind,'composite');assert.ok('session'in result);return result.session;}
function dock(s:ExpeditionSession){
 const q=massifIsland(s.cloches.world.seed,s.massif!.profile).dock.berth;let reached=false;
 for(let i=0;i<22000;i++){const p=poseNativeMassif(s),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});assert.equal(s.cloches.world.died,0);}
 assert.ok(reached,'native Massif route reached genuine berth');assert.equal(nativeMassifDockTarget(s),'massif');assert.ok(interactNativeMassif(s).ok);
}
test('identified chantier exact native read, actual route and camp arrival, identity and legacy readers remain separated',()=>{
 const raw=chantier(),j=JSON.parse(raw);j.prior=' '+j.prior+'\n';const lexical=JSON.stringify(j),outer=encodeIdentityEnvelope(massif,lexical),s=open(outer);
 assert.equal(C.saveIdentifiedExpedition(s),outer);assert.deepEqual(C.identityOf(s),massif);assert.equal(C.identityOf(s.cloches),null);assert.ok(Object.isFrozen(C.identityOf(s)));assert.ok(Object.isFrozen(C.identityOf(s)?.parent?.evidence));assert.equal(s.massifChantier?.phase,'ruine');assert.equal(s.massifCamp?.nodes,undefined);
 assert.equal(C.identityOf({...s}),null);assert.throws(()=>C.saveIdentifiedExpedition({...s}));assert.throws(()=>saveExpedition(s));
 for(const legacy of [readExpeditionSave,readNativeDentSave,readNativeMassifSave,readNativeMassifCampSave,readNativeMassifChantierSave])assert.equal(legacy(outer).kind,'future');
 assert.notEqual(C.readIdentifiedDentSave(outer).kind,'composite');assert.notEqual(C.readIdentifiedExpeditionSave(outer).kind,'composite');
 // Actual native arrival replaces the existing camp ref through enableNativeCombe.
 // It is legal before save; a provider substitution DURING a save is not.
 const camp=s.massifCamp!;dock(s);assert.notEqual(s.massifCamp,camp);assert.deepEqual(s.massifCamp?.nodes?.map(n=>n.left),[6,5,5,3]);
 const before=s.cloches.world.t;stepExpeditionSession(s,1/60,idle);assert.ok(s.cloches.world.t>before);
 const changed=C.saveIdentifiedExpedition(s),parsed=parseIdentityEnvelope(changed,'massif');assert.equal(parsed.kind,'identified');assert.ok('payload'in parsed);assert.deepEqual(parsed.identity,massif);assert.equal(JSON.parse(parsed.payload).version,11);assert.ok(JSON.parse(JSON.parse(parsed.payload).prior).version<=9);assert.equal(C.saveIdentifiedExpedition(open(changed)),changed);assert.notEqual(changed,outer);
});
test('old Massif route and camp stay native legacy capabilities; identified chantier never promotes them',()=>{
 const before=gate(317),route=deriveMassifCopy(before,true),camp=deriveMassifCampCopy(before,true);assert.ok(route.ok&&camp.ok);
 for(const x of [route.session,camp.session]){const raw=saveExpedition(x),outer=encodeIdentityEnvelope(massif,raw);assert.equal(readNativeMassifChantierSave(raw).kind,'composite');assert.notEqual(C.readIdentifiedMassifChantierSave(outer).kind,'composite');assert.equal(C.identityOf(x),null);assert.throws(()=>C.saveIdentifiedExpedition(x));assert.equal(saveExpedition(x),raw);}
 assert.notEqual(C.readIdentifiedMassifChantierSave(chantier()).kind,'composite');
});
test('identified full identity metadata is immutable and missing stage modules cannot be replaced by a weaker route codec',()=>{
 const identities:Identity[]=[massif,{adventureId:other,stage:'massif',stageId:stageIdFor(other,'massif'),parent:{relation:'copy',adventureId:uuid,stageId:massif.stageId,evidence:{kind:'sealed-pair',digest:'b'.repeat(64),selected:'backup',revision:4}}}];
 const raw=chantier();for(const id of identities){const outer=encodeIdentityEnvelope(id,raw),s=open(outer);assert.deepEqual(C.identityOf(s),id);assert.equal(C.saveIdentifiedExpedition(s),outer);for(const key of ['dent','massif','massifCamp','massifChantier'] as const){const r=open(outer);delete r[key];assert.throws(()=>C.saveIdentifiedExpedition(r));}}
 const o=encodeIdentityEnvelope(massif,raw);const s=open(o);s.activated=true;assert.throws(()=>C.saveIdentifiedExpedition(s));
});
test('actual provider mutation of native core, world, data and same-byte Massif module ref is rejected',()=>{
 const o=encodeIdentityEnvelope(massif,chantier());
 for(const change of ['core','world','bag','massif','camp','chantier','dent'] as const){const s=open(o),other=open(o);let calls=0;
  assert.throws(()=>C.saveIdentifiedExpedition(s,()=>{if(++calls===1){if(change==='core')s.cloches=other.cloches;else if(change==='world')s.cloches.world=other.cloches.world;else if(change==='bag')s.cloches.world.bag.bois++;else if(change==='camp')s.massifCamp={...s.massifCamp};else if(change==='chantier')s.massifChantier={...s.massifChantier!};else if(change==='massif')s.massif={...s.massif!};else s.dent={...s.dent!};}return {};}));assert.ok(calls>=1);
 }
});
test('legacy chantier pair with valid old seal still preserves v12, never rotates it under old domain',async()=>{
 const p=chantier(),o=encodeIdentityEnvelope(massif,p),id='massif-old',origin='dent-old',domain='duskvarn-massif-chantier-v11-pair-v1';
 for(const [primary,backup] of [[p,p],[p,o],[o,p]]){const b=createHash('sha256').update(JSON.stringify([domain,id,origin,1,null,backup])).digest('hex'),a=createHash('sha256').update(JSON.stringify([domain,id,origin,2,b,primary])).digest('hex');const r=await readMassifChantierLabCopies({schema:1,id,origin,revision:2,primary,backup,primarySeal:{revision:2,parent:b,digest:a},backupSeal:{revision:1,parent:null,digest:b}});assert.equal(r.kind,primary===p&&backup===p?'stable':'preserve');}
});
test('real J6 D/L/B/H paid native Massif repaired chantier survives v12 exact roundtrip and live-provider revocation',async()=>{
 const {makeJ6MassifCrossFixture}=await import('./j6-massif-cross-fixture.ts');const f=await makeJ6MassifCrossFixture(),outer=encodeIdentityEnvelope(massif,f.row.primary),opts={j6LiveLabCodec:true} as const;
 assert.ok(expeditionNeedsJ6(outer));assert.equal(C.readIdentifiedMassifChantierSave(outer).kind,'future');
 let admissionCalls=0;assert.notEqual(C.readIdentifiedMassifChantierSave(outer,()=>++admissionCalls===2?{}:opts).kind,'composite');assert.ok(admissionCalls>=2);
 const read=C.readIdentifiedMassifChantierSave(outer,()=>opts);assert.ok('session'in read);const s=read.session;assert.equal(s.massifChantier?.phase,'restaure');assert.equal(s.cloches.world.j6?.version,2);assert.equal(JSON.stringify(s.cloches.world.j6?.references),f.refs);assert.deepEqual(s.cloches.world.bag,f.bag);
 assert.equal(C.saveIdentifiedExpedition(s,()=>opts),outer);
 let calls=0;assert.throws(()=>C.saveIdentifiedExpedition(s,()=>++calls===1?opts:{}));assert.ok(calls>=2);
 calls=0;assert.throws(()=>C.saveIdentifiedExpedition(s,()=>{if(++calls===2)s.massifCamp={...s.massifCamp};return opts;}));assert.ok(calls>=2);
});
test('provider cannot change an omitted geometric native fact even when full native payload stays identical',()=>{
 const s=open(encodeIdentityEnvelope(massif,chantier())),bytes=C.saveExpeditionPayload(s),x=s.cloches.world.shelter.x;let calls=0;
 assert.throws(()=>C.saveIdentifiedExpedition(s,()=>{if(++calls===1)s.cloches.world.shelter.x+=.00001;return {};}));assert.ok(calls>=1);assert.notEqual(s.cloches.world.shelter.x,x);assert.equal(C.saveExpeditionPayload(s),bytes);
});
test('provider installing a native module accessor invalidates the save without evaluating that accessor',()=>{
 const s=open(encodeIdentityEnvelope(massif,chantier())),original=s.massif;let invoked=0,calls=0;
 assert.throws(()=>C.saveIdentifiedExpedition(s,()=>{if(++calls===1)Object.defineProperty(s,'massif',{get(){invoked++;return original;},enumerable:true,configurable:true});return {};}));assert.ok(calls>=1);assert.equal(invoked,0);
});
