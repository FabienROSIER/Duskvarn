import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createIdentifiedMassifOrdinaryBorrow,inspectBorrowedIdentifiedMassif} from '../src/adventure-massif-runtime.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
import {presentationNativeAlpineBorrowable} from '../src/alpine-ordinary-projection.ts';
import {mountedMassifRuntime} from './identified-massif-runtime-fixture.ts';

test('real active Massif sea owner cannot borrow ordinary field; forged renderer callbacks never called',async()=>{
 const f=await mountedMassifRuntime();try{
  const m=f.m,row=m.row,writes=f.db.writes.length,scene=f.rig.scene.children.slice();assert.equal(presentationNativeAlpineBorrowable(m.session),null);assert.ok(m.current());
  let calls=0;const forged={prepare:async()=>{calls++;return Object.freeze({});},current:()=>{calls++;return true;},retire:()=>{calls++;return true;}};
  assert.equal(createIdentifiedMassifOrdinaryBorrow({...m},forged),null);assert.equal(inspectBorrowedIdentifiedMassif(m),null);
  const offer=createIdentifiedMassifOrdinaryBorrow(m,forged);assert.ok(offer);
  const out=await offer.confirm(true);assert.deepEqual(out,{kind:'refused',reason:'not-ordinary'});assert.equal(calls,0);assert.ok(m.current());assert.ok(m.claim.current());assert.ok(m.lease.current());assert.equal(m.row,row);assert.deepEqual(f.rig.scene.children,scene);assert.equal(f.db.writes.length,writes);assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],f.sourceRow));
  assert.equal(await offer.cancel(),false);assert.equal(await offer.invalidatePage(),false);assert.ok(m.current());
 }finally{await f.close();}
});
