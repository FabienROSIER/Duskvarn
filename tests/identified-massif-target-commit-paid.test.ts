import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/adventure-pair-store.ts';
import * as M from '../src/adventure-massif-preparation.ts';
import {mountedMassifGate,massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {catalogueDatabase} from '../src/adventure-storage.ts';
import {parseIdentityEnvelope,proofOfSealed} from '../src/adventure-identity.ts';

test('actual paid native Dent gate creates durable Massif genesis, dynamic paid provider revoke before add preserves target',async()=>{
 const {makeJ6MassifCrossFixture}=await import('./j6-massif-cross-fixture.ts'),native=await makeJ6MassifCrossFixture();console.log('actual paid outward cross steps',native.steps);const live={j6LiveLabCodec:true} as const;
 // One actual full paid traversal supplies its real saved native Dent gate;
 // two genuinely mounted owners/Blender candidates exercise control and revoke.
 for(const fault of [false,true]){let admitted=true;const provider=()=>admitted?live:{},f=await mountedMassifGate({raw:native.dentRow.primary,provider}),owner=f.owner,name=catalogueDatabase('identified','massif','j6-lab')!;try{
  assert.ok(owner.step(.05,{steer:0,throttle:0}));const offer=M.createIdentifiedMassifPreparation(owner,{urls:massifFixtureUrls,timeout:12000}).offer();assert.ok(offer);
  try{let started=performance.now();const prep=await offer.confirm(true);console.log('paid native Massif prep',fault,prep.kind,'reason' in prep?prep.reason:null,Math.round(performance.now()-started));assert.equal(prep.kind,'prepared');if(prep.kind!=='prepared')return;const q=M.inspectPreparedMassifTransition(prep.ticket,prep.prepared)!;assert.ok(q);assert.equal(q.session.cloches.world.j6?.version,2);assert.equal(JSON.stringify(q.session.cloches.world.j6?.references),native.refs);assert.deepEqual(q.session.cloches.world.bag,owner.session.cloches.world.bag);const source=q.source;
   let adds=0;f.db.beforeAdd=n=>{if(n===name)adds++;};if(fault)f.db.beforeWriteTransaction=n=>{if(n===name)admitted=false;};started=performance.now();const result=await f.massif.deriveDent(prep.ticket,prep.prepared);console.log('paid native Massif target',fault,result.kind,'reason' in result?result.reason:null,Math.round(performance.now()-started));
   if(!fault){assert.equal(result.kind,'committed');if(result.kind!=='committed')return;assert.equal(adds,1);const got=await f.massif.lookup(q.identity.adventureId);assert.equal(got.kind,'stable');if(got.kind==='stable'){assert.equal(JSON.stringify(got.session.cloches.world.j6?.references),native.refs);assert.deepEqual(got.session.cloches.world.bag,owner.session.cloches.world.bag);assert.deepEqual(got.identity.parent?.evidence,await proofOfSealed(source,'primary'));}const src=parseIdentityEnvelope(source.primary,'dent'),target=parseIdentityEnvelope(result.row.primary,'massif');assert.ok(src.kind==='identified'&&target.kind==='identified');assert.equal(JSON.parse(src.payload).prior,JSON.parse(target.payload).prior);assert.ok(P.consumeCommittedMassifGenesis(result,prep.ticket,prep.prepared,f.massif));assert.deepEqual(f.db.writes.filter(n=>n===name),[name]);}
   else{assert.equal(result.kind,'recovery');assert.equal(adds,0);assert.equal(admitted,false);assert.equal(f.db.names.get(name)?.rows.length,0);assert.deepEqual(f.db.writes.filter(n=>n===name),[]);admitted=true;assert.equal((await f.massif.deriveDent(prep.ticket,prep.prepared)).kind,'refused');assert.equal(P.inspectCommittedMassifGenesis(result,prep.ticket,prep.prepared,f.massif),null);}
   assert.deepEqual(f.db.names.get(f.dentDBName)!.rows,[source]);assert.equal(owner.current(),false);
  }finally{await offer.cancel();}
 }finally{admitted=true;await f.close();}}
});
