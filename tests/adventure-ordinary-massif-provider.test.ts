import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createOrdinaryAdmission} from '../src/adventure-ordinary-admission.ts';
import {computeIdentifiedPairSeal,type SealedPair} from '../src/adventure-pair-store.ts';
import {encodeIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {expeditionNeedsJ6} from '../src/expedition-j6-codec.ts';
import {PairBoundary,massifName,U} from './identified-dent-mount-fixture.ts';
import {makeJ6MassifCrossFixture} from './j6-massif-cross-fixture.ts';

test('ordinary admission Massif reader uses same live actual J6 provider, paid native stable only while qualified',async()=>{
 const actual=await makeJ6MassifCrossFixture(),uuid=U[0],id=stageIdFor(uuid,'massif'),origin='avent-'+uuid;
 const identity:Identity={adventureId:uuid,stage:'massif',stageId:id,parent:{relation:'massif',adventureId:uuid,stageId:stageIdFor(uuid,'dent'),evidence:{kind:'sealed-pair',digest:'a'.repeat(64),selected:'primary',revision:3}}};
 const primary=encodeIdentityEnvelope(identity,actual.row.primary),backup=encodeIdentityEnvelope(identity,actual.row.backup);
 assert.ok(expeditionNeedsJ6(primary)&&expeditionNeedsJ6(backup));
 const backupSeal=await computeIdentifiedPairSeal('production','massif',id,origin,1,null,backup),primarySeal=await computeIdentifiedPairSeal('production','massif',id,origin,2,backupSeal.digest,primary);
 const row:SealedPair=Object.freeze({schema:1,id,origin,revision:2,primary,backup,backupSeal,primarySeal});
 const db=new PairBoundary(),old=Object.getOwnPropertyDescriptor(globalThis,'indexedDB');Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:db.factory});db.putFixture(massifName,[row]);
 let live=false,reads=0;
 const provider=()=>{reads++;return live?{j6LiveLabCodec:true as const}:{};};
 const admission=createOrdinaryAdmission({profile:'production',j6Enabled:true,entryOptions:provider});
 try{
  assert.equal((await admission.massifRepo.lookup(uuid)).kind,'preserve');
  live=true;const observed=await admission.massifRepo.lookup(uuid);assert.equal(observed.kind,'stable','actual ordinary-owned catalogue must use live paid model provider');
  assert.ok(reads>0);if(observed.kind==='stable'){assert.equal(observed.session.cloches.world.j6?.version,2);assert.equal(observed.session.massifChantier?.phase,'restaure');assert.deepEqual(observed.row,row);}
  live=false;assert.equal((await admission.massifRepo.lookup(uuid)).kind,'preserve');
  live=true;const disabled=createOrdinaryAdmission({profile:'production',j6Enabled:false,entryOptions:provider});
  try{assert.equal((await disabled.massifRepo.lookup(uuid)).kind,'preserve');}finally{disabled.invalidatePage();}
  assert.deepEqual(db.names.get(massifName)?.rows,[row]);assert.deepEqual(db.writes,[]);assert.equal(db.handles,0);
 }finally{admission.invalidatePage();if(old)Object.defineProperty(globalThis,'indexedDB',old);else Reflect.deleteProperty(globalThis,'indexedDB');}
});
