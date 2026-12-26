import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {planAssembly} from '../src/construction-mezzanine-assembly.ts';
import {checkJ6Route} from '../src/construction-mezzanine-crate-route-lab.ts';
import {addFixtureJ6,campJ6,stand} from './j6-codec-fixture.ts';
const LAB={j6LabCodec:true} as const;
const x=-21,z=6.5,p={x:x+.65,z:z+1.42-5.02,a:Math.PI},blocked={x:-23,z:9.1},around={x:x-2.4,z:z-1.6};
function fixture(supported=false,filled=false){
 const s=campJ6();stand(s,{x:x+2.4,z:z+2.4});let floor:g.Building|undefined;
 if(supported){assert.ok(g.place(s,'caillebotis',{x,z},0).ok);floor=s.buildings.at(-1)!;assert.ok(g.place(s,'casier',{x,z},0,false,false,{kind:'floor',ids:[floor.id]}).ok);}
 else assert.ok(g.place(s,'casier',{x,z},0).ok);
 const box=s.buildings.at(-1)!;assert.equal(box.kind,'casier');assert.equal(!!box.support,supported);if(filled)assert.ok(g.transferCrate(s,box.id,'bois','deposit').ok);
 addFixtureJ6(s,'L',p,false,'fixed');stand(s,blocked);const raw=g.serialize(s);assert.equal(g.restore(raw),null);const live=g.restore(raw,LAB)!;assert.ok(live);assert.equal(g.serialize(live),raw);
 const ref=live.j6!.references[0],terrain=(x:number,z:number)=>{const y=g.constructionGround(live,x,z);return {y,dry:y>=.36};},derived=planAssembly(ref.reference,['L'],terrain,{perimeter:'left'});assert.ok(derived.ok);
 const targets=[[.9,0],[-.9,0],[0,.7],[0,-.7]].map(([a,b])=>({x:x+a,z:z+b}));const h=(q:g.P)=>g.walkingHeight(live,q.x,q.z),rays=targets.map(to=>checkJ6Route([derived.plan],live.player,to,h,4.7/60)),clear=targets.map(to=>checkJ6Route([derived.plan],around,to,h,4.7/60));
 assert.ok(rays.every(r=>!r.clear&&r.hit?.id==='landing:high-slab'),JSON.stringify(rays));assert.ok(clear.every(r=>r.clear),JSON.stringify(clear));return {live,boxId:box.id,floorId:floor?.id,rays,clear};
}
const capture=(s:g.State)=>[g.serialize(s),JSON.stringify(s)];
function refundOnce(s:g.State,id:string,lab:boolean){
 const before={...s.bag},atelier=JSON.stringify(g.stock(s)),serial=s.serial;assert.ok(g.manage(s,id,'remove').ok);assert.equal(s.buildings.some(b=>b.id===id),false);assert.deepEqual(s.bag,{...before,bois:before.bois+3,fibre:before.fibre+1});assert.equal(JSON.stringify(g.stock(s)),atelier);assert.equal(s.serial,serial);
 const after=capture(s);assert.equal(g.manage(s,id,'remove').ok,false);assert.deepEqual(capture(s),after);assert.equal(g.serialize(g.restore(after[0],lab?LAB:{})!),after[0]);return {before,after:s.bag};
}
test('J6 direct empty ground casier dismantling through real slab refuses, exact live bytes unchanged',()=>{
 const {live,boxId}=fixture(),before=capture(live);const r=g.manage(live,boxId,'remove');assert.equal(r.ok,false,r.why);assert.deepEqual(capture(live),before);assert.ok(live.buildings.some(b=>b.id===boxId));assert.equal(g.serialize(g.restore(before[0],LAB)!),before[0]);
});
test('J6 direct ground casier valid alternate permits native dismantle and exact unique refund',()=>{
 const {live,boxId,rays,clear}=fixture();stand(live,around);const trace=refundOnce(live,boxId,true);console.log('J6-GROUND-REMOVE-TRACE '+JSON.stringify({seed:live.seed,blocked,around,blockedRays:rays,alternateRays:clear,stockBefore:trace.before,stockAfter:trace.after,syntheticJ6Record:true}));
});
test('no-J6 historical empty ground casier same gesture still refunds exact once, ordinary save roundtrip',()=>{
 const {live,boxId}=fixture(),old=structuredClone(live);delete old.j6;refundOnce(old,boxId,false);
});
test('supported casier original direct access guard preserved and floor remains after actual alternate dismantle',()=>{
 const {live,boxId,floorId}=fixture(true),before=capture(live);assert.equal(g.manage(live,boxId,'remove').ok,false);assert.deepEqual(capture(live),before);stand(live,around);refundOnce(live,boxId,true);assert.ok(live.buildings.find(b=>b.id===floorId)?.floorBearing);
});
test('ground casier with stock cannot be dismantled from a valid alternate until emptied; no refund on refusal',()=>{
 const {live,boxId}=fixture(false,true);stand(live,around);const before=capture(live),r=g.manage(live,boxId,'remove');assert.equal(r.ok,false);assert.match(r.why,/Vide le casier/);assert.deepEqual(capture(live),before);assert.ok(g.withdrawCrate(live,boxId).ok);refundOnce(live,boxId,true);
});
