import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {planAssembly} from '../src/construction-mezzanine-assembly.ts';
import {checkJ6Route} from '../src/construction-mezzanine-crate-route-lab.ts';
import {addFixtureJ6,campJ6,stand} from './j6-codec-fixture.ts';
const LAB={j6LabCodec:true} as const;
const x=-21,z=6.5,p={x:x+.65,z:z+1.42-5.02,a:Math.PI},blocked={x:-23,z:9.1},around={x:x-2.4,z:z-1.6};
function fixture(){
 const s=campJ6();stand(s,{x:x+2.4,z:z+2.4});assert.ok(g.place(s,'casier',{x,z},0).ok);const box=s.buildings.at(-1)!;assert.equal(box.kind,'casier');assert.equal(box.support,undefined);
 assert.ok(g.transferCrate(s,box.id,'bois','deposit').ok);assert.ok(g.transferCrate(s,box.id,'fibre','deposit').ok);
 addFixtureJ6(s,'L',p,false,'fixed');stand(s,blocked);const raw=g.serialize(s);assert.equal(g.restore(raw),null);const live=g.restore(raw,LAB)!;assert.ok(live);assert.equal(g.serialize(live),raw);
 const ref=live.j6!.references[0],terrain=(x:number,z:number)=>{const y=g.constructionGround(live,x,z);return {y,dry:y>=.36};},derived=planAssembly(ref.reference,['L'],terrain,{perimeter:'left'});assert.ok(derived.ok);
 const targets=[[.9,0],[-.9,0],[0,.7],[0,-.7]].map(([a,b])=>({x:x+a,z:z+b}));const h=(q:g.P)=>g.walkingHeight(live,q.x,q.z),rays=targets.map(to=>checkJ6Route([derived.plan],live.player,to,h,4.7/60)),clear=targets.map(to=>checkJ6Route([derived.plan],around,to,h,4.7/60));
 assert.ok(rays.every(r=>!r.clear&&r.hit?.id==='landing:high-slab'),JSON.stringify(rays));assert.ok(clear.every(r=>r.clear),JSON.stringify(clear));
 return {live,boxId:box.id,rays,clear};
}
const capture=(s:g.State)=>[g.serialize(s),JSON.stringify(s)];
const one=(s:g.State,id:string)=>g.transferCrate(s,id,'bois','withdraw'),all=(s:g.State,id:string)=>g.withdrawCrate(s,id),deposit=(s:g.State,id:string)=>g.transferCrate(s,id,'pierre','deposit');
for(const [name,act] of [['one withdrawal',one],['multiple withdrawal',all],['one deposit',deposit]] as const){
 test(`J6 direct ground casier ${name} through real slab refuses, exact live bytes unchanged`,()=>{
  const {live,boxId}=fixture(),before=capture(live);const r=act(live,boxId);assert.equal(r.ok,false,r.why);assert.deepEqual(capture(live),before);assert.equal(g.serialize(g.restore(before[0],LAB)!),before[0]);
 });
}
test('J6 ground casier valid alternate permits native transfer and exact stock movement once; no debit on exhausted repeat',()=>{
 const {live,boxId,rays,clear}=fixture();stand(live,around);const original={...live.bag},box=live.buildings.find(b=>b.id===boxId)!;assert.deepEqual(box.crate,{bois:1,pierre:0,fibre:1});
 assert.ok(deposit(live,boxId).ok);assert.deepEqual(live.bag,{...original,pierre:original.pierre-1});assert.deepEqual(box.crate,{bois:1,pierre:1,fibre:1});
 assert.ok(one(live,boxId).ok);assert.deepEqual(live.bag,{...original,bois:original.bois+1,pierre:original.pierre-1});assert.deepEqual(box.crate,{bois:0,pierre:1,fibre:1});
 assert.ok(all(live,boxId).ok);assert.deepEqual(live.bag,{...original,bois:original.bois+1,fibre:original.fibre+1});assert.equal(box.crate,undefined);const after=capture(live);assert.equal(all(live,boxId).ok,false);assert.equal(one(live,boxId).ok,false);assert.deepEqual(capture(live),after);assert.equal(g.serialize(g.restore(after[0],LAB)!),after[0]);
 console.log('J6-GROUND-CRATE-TRACE '+JSON.stringify({seed:live.seed,blocked,around,blockedRays:rays,alternateRays:clear,stockBefore:original,stockAfter:live.bag,crateAfter:box.crate??null,syntheticJ6Record:true}));
});
test('no-J6 historical unsupported crate retains the direct native behavior and exact resulting ordinary save',()=>{
 const {live,boxId}=fixture(),old=structuredClone(live);delete old.j6;const original={...old.bag},before=capture(old);assert.equal(old.buildings.find(b=>b.id===boxId)?.support,undefined);
 assert.ok(deposit(old,boxId).ok);assert.ok(one(old,boxId).ok);assert.ok(all(old,boxId).ok);assert.deepEqual(old.bag,{...original,bois:original.bois+1,fibre:original.fibre+1});assert.notEqual(g.serialize(old),before[0]);const after=capture(old);assert.equal(g.serialize(g.restore(after[0])!),after[0]);assert.equal(all(old,boxId).ok,false);assert.deepEqual(capture(old),after);
});
