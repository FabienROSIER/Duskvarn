import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as Menu from '../src/identified-carnets-accueil.ts';
import * as W from '../src/world.ts';
import {encodeIdentityEnvelope,stageIdFor} from '../src/adventure-identity.ts';
import {slotAddress} from '../src/adventure-storage.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
const A='31229431-8191-4a00-8d70-101d0f0b3154',B='31229431-8191-4a00-8d70-101d0f0b3155';
const id=(adventureId:string)=>({adventureId,stage:'ordinary' as const,stageId:stageIdFor(adventureId,'ordinary'),parent:null});
const entry={guardedEntry:true,modelReady:true,shuttersReady:true} as const;
const ready={...entry,j6LiveLabCodec:true} as const;
function pairFixture(){const s=campJ6(42);stand(s,worldPoint(P42,3.5,0));const q=W.previewJ6LiveLab(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok);assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);const raw=encodeIdentityEnvelope(id(A),W.serialize(s));return {raw,backup:raw};}
function cache(){assert.equal(typeof (Menu as any).createIdentifiedTitleHints,'function','missing presentation-only exact-byte title hints');let pair:{raw:string|null;backup:string|null}|null=pairFixture(),reads=0;const get=(Menu as any).createIdentifiedTitleHints((slot:string)=>{reads++;return pair?{kind:'observed',address:slotAddress('identified','production',slot),pair:{...pair}}:{kind:'unknown',reason:'error'};});return {get,set:(p:typeof pair)=>{pair=p},pair:()=>pair,reads:()=>reads};}
 test('title hints deduplicate only exact bytes + exact model context and always reobserve',()=>{const f=cache();const missing=f.get('1',entry,true);assert.equal(missing.j6ModelBlocked,true);assert.equal(missing.hasWorld,false);assert.equal(f.get('1',entry,true),missing);assert.equal(f.reads(),2);
 const present=f.get('1',ready,true);assert.notEqual(present,missing);assert.equal(present.j6ModelBlocked,false);assert.equal(present.hasWorld,true);assert.equal(present.needsAxe,true);assert.equal(Object.isFrozen(present),true);assert.ok(!('state'in present)&&!('session'in present)&&!('canRotate'in present)&&!('identity'in present));assert.equal(f.get('1',ready,true),present);assert.equal(f.reads(),4);
 const missingAgain=f.get('1',entry,true);assert.equal(missingAgain.hasWorld,false);assert.equal(missingAgain.j6ModelBlocked,true);assert.notEqual(missingAgain,present);assert.equal(f.reads(),5);});
 test('title hints fail closed on changed bytes, mixed identity and unavailable observation',()=>{const f=cache(),p=f.pair()!;const original=f.get('1',ready,true);assert.equal(original.hasWorld,true);f.set({raw:p.raw,backup:encodeIdentityEnvelope(id(B),W.serialize(W.newWorld(42)))});const mixed=f.get('1',ready,true);assert.equal(mixed.hasWorld,false);assert.notEqual(mixed,original);f.set(null);assert.equal(f.get('1',ready,true),null);f.set(p);const again=f.get('1',ready,true);assert.equal(again.hasWorld,true);assert.notEqual(again,original);assert.equal(f.reads(),4);f.set({raw:'broken',backup:p.backup});assert.equal(f.get('1',ready,true).hasWorld,false);});
