import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as g from '../src/world.ts';
import {planAssembly} from '../src/construction-mezzanine-assembly.ts';
import {checkJ6Route} from '../src/construction-mezzanine-crate-route-lab.ts';
import {addFixtureJ6,campJ6,stand} from './j6-codec-fixture.ts';

test('isolated J6 route verdict sees four real blocked casier rays and real alternate route; no mutation',()=>{
 const s=campJ6(),x=-21,z=6.5,p={x:x+.65,z:z+1.42-5.02,a:Math.PI};
 stand(s,{x:x+2.4,z:z+2.4});assert.ok(g.place(s,'caillebotis',{x,z},0).ok);const floor=s.buildings.at(-1)!;assert.ok(g.place(s,'casier',{x,z},0,false,false,{kind:'floor',ids:[floor.id]}).ok);const box=s.buildings.at(-1)!;assert.ok(g.transferCrate(s,box.id,'bois','deposit').ok);
 addFixtureJ6(s,'L',p,false,'fixed');stand(s,{x:-23,z:9.1});const live=g.restore(g.serialize(s),{j6LabCodec:true})!;
 const terrain=(x:number,z:number)=>{const y=g.constructionGround(live,x,z);return {y,dry:y>=.36};},r=live.j6!.references[0];const derived=planAssembly(r.reference,['L'],terrain,{perimeter:'left'});assert.ok(derived.ok);const plans=[derived.plan];
 const before=g.serialize(live),height=(q:g.P)=>g.walkingHeight(live,q.x,q.z),targets=[[.9,0],[-.9,0],[0,.7],[0,-.7]].map(([a,b])=>({x:x+a,z:z+b}));
 const rays=targets.map(to=>checkJ6Route(plans,live.player,to,height,4.7/60));assert.ok(rays.every(r=>!r.clear&&r.hit),JSON.stringify(rays));assert.equal(g.serialize(live),before);
 const alternate={x:x-2.4,z:z-1.6};const clear=targets.map(to=>checkJ6Route(plans,alternate,to,height,4.7/60));assert.ok(clear.some(r=>r.clear),JSON.stringify(clear));assert.equal(g.serialize(live),before);
 // The original LAB proof recorded the pre-fix bug on its immutable parent.
 // Keep the genuine legacy/no-J6 control positive; the integrated guard must
 // now refuse the same blocked route with J6, without changing its bytes.
 const old=structuredClone(live);delete old.j6;assert.ok(g.transferCrate(old,box.id,'bois','withdraw').ok);
 const blocked=structuredClone(live),blockedBefore=g.serialize(blocked);
 assert.equal(g.transferCrate(blocked,box.id,'bois','withdraw').ok,false);assert.equal(g.serialize(blocked),blockedBefore);assert.deepEqual(blocked,live);
 const around=structuredClone(live);stand(around,alternate);assert.ok(g.transferCrate(around,box.id,'bois','withdraw').ok);
 const sha=(raw:string)=>createHash('sha256').update(raw).digest('hex');
 console.log('J6-LAB-TRACE '+JSON.stringify({seed:live.seed,from:{x:live.player.x,z:live.player.z},targets,rays,alternate,clear,before:{sha256:sha(before),bytes:Buffer.byteLength(before),crate:live.buildings.find(b=>b.id===box.id)?.crate,bag:live.bag},oldWithdrawal:{sha256:sha(g.serialize(old)),crate:old.buildings.find(b=>b.id===box.id)?.crate,bag:old.bag}}));
});
test('isolated route verdict fails closed on invalid height, step or no geometry contract',()=>{
 const a={x:0,z:0},b={x:1,z:0};
 assert.equal(checkJ6Route([],a,b,()=>NaN,4.7/60).clear,false);
 assert.equal(checkJ6Route([],a,b,()=>.5,0).clear,false);
 assert.equal(checkJ6Route([],a,b,()=>.5,.4).clear,false);
 assert.equal(checkJ6Route([],a,b,()=>.5,4.7/60).clear,false);
});
