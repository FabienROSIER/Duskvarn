import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {createJ6NativeReadOnlyCasLab} from '../src/construction-mezzanine-native-cas-lab.ts';
import {type CasPorts} from '../src/construction-mezzanine-cas-lab.ts';
import {type AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {campJ6,addFixtureJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';

const D={action:'new',kind:'D',pose:P42,mode:'toe'} as const;
const L={action:'new',kind:'L',pose:P42,mode:'toe',perimeter:'left'} as const;
// Test transport only: {“loaded”} is never the real Blender readiness witness.
function assets(){
 let ready=true,generation=1;
 const ports:Pick<CasPorts<g.State>,'requirements'|'registry'>={
  requirements:(_owner,ticket)=>ticket.preview.units.map(u=>({id:u.id,artifact:'test-only-not-GLB-'+u.kind,sha256:'1'.repeat(64)})),
  registry:(_owner,required)=>({generation,entries:ready?required.map(r=>({...r,loaded:true})):[]})
 };
 return {ports,setReady:(v:boolean)=>{ready=v;},advance:()=>{generation++;}};
}
function site(i:typeof D|typeof L=D){const s=campJ6();stand(s,i.kind==='D'?worldPoint(P42,3.5,0):worldPoint(P42,-3.3,-6.42));return s;}
function crateSite(){const s=site();const p={x:s.player.x-3,z:s.player.z-1};assert.ok(g.place(s,'casier',p,0).ok);const crate=s.buildings.at(-1)!;assert.equal(crate.kind,'casier');assert.ok(g.previewJ6NativeReadOnly(s,{kind:'D',pose:P42,mode:'toe'}).ok);return {s,crate};}
const capture=(s:g.State)=>[g.serialize(s),JSON.stringify(s)];

test('native LAB first D/L actual quote and guard, pure CAS candidate only, State byte-identical',()=>{
 for(const i of [D,L] as const){const s=site(i),cas=createJ6NativeReadOnlyCasLab(assets().ports);assert.ok(cas.bind(s));const before=capture(s),{action,...native}=i;const expected=g.previewJ6NativeReadOnly(s,native);assert.ok(expected.ok,expected.why);
 const q=cas.preview(s,i);assert.ok(q.ok,JSON.stringify(q));assert.deepEqual(q.quote.cost,expected.quote?.cost);assert.equal(q.quote.memberId,expected.quote?.memberId);assert.equal(q.quote.refId,expected.quote?.refId);
 const c=cas.confirm(s,q.token);assert.ok(c.ok,JSON.stringify(c));assert.equal(c.candidate.references[0].members[0].kind,i.kind);assert.equal(c.candidate.references[0].reference.datum,expected.quote?.datum);assert.equal(c.candidate.stock.bag.bois,s.bag.bois-q.quote.cost.bois);assert.equal(s.j6,undefined);assert.deepEqual(capture(s),before);assert.equal(cas.confirm(s,q.token).ok,false);}
});
test('actual native transfer deposit→withdraw returns exact A bytes but invalidates J6 revision; no explicit test invalidation',()=>{
 const {s,crate}=crateSite(),cas=createJ6NativeReadOnlyCasLab(assets().ports);assert.ok(cas.bind(s));const before=capture(s),epoch=g.readJ6NativeLabEpoch(s),q=cas.preview(s,D);assert.ok(q.ok);
 assert.ok(g.transferCrate(s,crate.id,'bois','deposit').ok);assert.equal(s.bag.bois,JSON.parse(before[0]).bag.bois-1);assert.ok(g.transferCrate(s,crate.id,'bois','withdraw').ok);assert.deepEqual(capture(s),before);
 assert.notEqual(g.readJ6NativeLabEpoch(s),epoch);assert.equal(cas.confirm(s,q.token).ok,false);assert.deepEqual(capture(s),before);
 const fresh=cas.preview(s,D);assert.ok(fresh.ok);assert.ok(cas.confirm(s,fresh.token).ok);assert.deepEqual(capture(s),before);
});
test('identical clone and owner replacement/back reject old candidate; actual step/no-op native command invalidates',()=>{
 const s=site(),cas=createJ6NativeReadOnlyCasLab(assets().ports);cas.bind(s);const before=capture(s);let q=cas.preview(s,D);assert.ok(q.ok);const clone=structuredClone(s);assert.deepEqual(capture(clone),before);
 assert.equal(cas.confirm(clone,q.token).ok,false);cas.bind(clone);cas.bind(s);assert.equal(cas.confirm(s,q.token).ok,false);assert.deepEqual(capture(s),before);
 q=cas.preview(s,D);assert.ok(q.ok);g.step(s,0,{x:0,z:0});assert.deepEqual(capture(s),before);assert.equal(cas.confirm(s,q.token).ok,false);
 q=cas.preview(s,D);assert.ok(q.ok);assert.equal(g.transferCrate(s,'absent','bois','deposit').ok,false);assert.deepEqual(capture(s),before);assert.equal(cas.confirm(s,q.token).ok,false);
});
test('direct non-wire change caught by complete facts, unavailable asset or changed generation refuses, existing J6 and protected pose refuse',()=>{
 const s=site(),a=assets(),cas=createJ6NativeReadOnlyCasLab(a.ports);cas.bind(s);const raw=g.serialize(s);let q=cas.preview(s,D);assert.ok(q.ok);const epoch=g.readJ6NativeLabEpoch(s);s.cameraMode='construction';assert.equal(g.serialize(s),raw);assert.equal(g.readJ6NativeLabEpoch(s),epoch);assert.equal(cas.confirm(s,q.token).ok,false);delete s.cameraMode;
 a.setReady(false);assert.equal(cas.preview(s,D).ok,false);a.setReady(true);q=cas.preview(s,D);assert.ok(q.ok);a.advance();assert.equal(cas.confirm(s,q.token).ok,false);
 const forbidden:AuthorityIntent={...D,pose:{...s.shelter,a:0}};assert.equal(g.previewJ6NativeReadOnly(s,{kind:'D',pose:forbidden.pose,mode:'toe'}).ok,false);assert.equal(cas.preview(s,forbidden).ok,false);
 const j6=addFixtureJ6(site());cas.bind(j6);const marked=capture(j6);assert.equal(cas.preview(j6,D).ok,false);assert.deepEqual(capture(j6),marked);assert.equal(cas.preview(j6,{action:'remove',memberId:j6.j6!.references[0].members[0].id}).ok,false);assert.equal(g.serialize(s),raw);
});
test('read-only epoch witness preserves existing J5 confirmed ticket; historical native ABA still refuses it',()=>{
 const s=g.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};assert.ok(g.place(s,'etabli',{x:-9,z:17},0).ok);assert.ok(g.place(s,'casier',{x:-7,z:18},0).ok);const [bench,crate]=s.buildings;for(let i=0;i<3;i++)assert.ok(g.transferCrate(s,crate.id,'bois','deposit').ok);s.bag.bois=1;
 const raw=capture(s);let q=g.previewLocalSupply(s,'planche',bench.id,crate.id);assert.ok(q.plan);const e=g.readJ6NativeLabEpoch(s);assert.equal(g.readJ6NativeLabEpoch(s),e);assert.deepEqual(capture(s),raw);assert.ok(g.commitLocalSupply(s,q.plan).ok);assert.equal(g.stock(s).planche,1);assert.equal(crate.crate?.bois,2);
 q=g.previewLocalSupply(s,'planche',bench.id,crate.id);assert.ok(q.plan);const raw2=capture(s),e2=g.readJ6NativeLabEpoch(s);assert.ok(g.transferCrate(s,crate.id,'bois','withdraw').ok);assert.ok(g.transferCrate(s,crate.id,'bois','deposit').ok);assert.deepEqual(capture(s),raw2);assert.notEqual(g.readJ6NativeLabEpoch(s),e2);assert.equal(g.commitLocalSupply(s,q.plan).ok,false);assert.deepEqual(capture(s),raw2);
});

test('native CAS enforces actual paid wall coexistence guard; unguarded pure control would accept',async()=>{
 const s=site();assert.ok(g.place(s,'mur',P42,P42.a).ok);const before=capture(s),snapshot=g.readJ6NativeLabSnapshot(s,1,1);assert.ok(snapshot);const {previewAuthority}=await import('../src/construction-mezzanine-authority.ts');
 const native=g.previewJ6NativeReadOnly(s,{kind:'D',pose:P42,mode:'toe'});assert.equal(native.ok,false);assert.match(native.why,/historique/);
 const control=previewAuthority(snapshot.authority,D,{...snapshot.context,guard:()=>true});assert.ok(control.ok,JSON.stringify(control));
 const cas=createJ6NativeReadOnlyCasLab(assets().ports);cas.bind(s);assert.equal(cas.preview(s,D).ok,false);assert.deepEqual(capture(s),before);
});
