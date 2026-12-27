import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
test('cumul LAB: casier porté accessible, établi déplacé, dalle angulaire et capacités conjointes',()=>{
 const s=W.newWorld(42);
 s.atelier={...W.stock(s),bench2:true};s.bag={bois:50,pierre:50,fibre:50,baies:0};
 const f={x:-21,z:6.5};Object.assign(s.player,{x:-21,z:4.5});
 assert.ok(W.place(s,'caillebotis',f,0).ok);
 assert.ok(W.place(s,'casier',f,0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 assert.ok(W.place(s,'etabli',{x:-24,z:3},0).ok);
 const floor=s.buildings[0],crate=s.buildings[1],bench=s.buildings[2];
 const h=W.walkingHeight(s,f.x,f.z);
 assert.equal(W.buildingMoveEligibility(s,crate.id).ok,false);
 assert.equal(W.buildingMoveEligibility(s,floor.id).ok,false);
 assert.ok(W.transferCrate(s,crate.id,'bois','deposit').ok);
 const before=W.serialize(s),p=W.previewBuildingMove(s,bench.id,bench,Math.PI/4,false);
 assert.ok(p.plan,p.why);assert.equal(W.serialize(s),before);
 assert.ok(W.commitBuildingMove(s,p.plan).ok);
 assert.equal(W.walkingHeight(s,f.x,f.z),h);
 assert.deepEqual(crate.support,{floors:[floor.id]});
 assert.ok(W.withdrawCrate(s,crate.id).ok);
 assert.equal(W.manage(s,floor.id,'remove').ok,false);
 // A distinct, valid triangle can coexist with the explicit support envelope.
 let placed=false;
 outer:for(let dx=-6;dx<=6;dx+=.5)for(let dz=-6;dz<=6;dz+=.5){
   const q={x:s.player.x+dx,z:s.player.z+dz,angleSol:90};
   if(!W.canPlace(s,'caillebotis',q,0).ok)continue;
   assert.ok(W.place(s,'caillebotis',q,0).ok);placed=true;break outer;
 }
 assert.ok(placed);
 const raw=W.serialize(s),j=JSON.parse(raw);
 assert.deepEqual(j.requires,['construction-angle.v1','construction-floor-support.v1',W.WORKBENCH_LOCAL_CAPABILITY]);assert.equal(bench.benchBasic,true);
 assert.equal(W.serialize(W.restore(raw)!),raw);
 assert.equal(s.buildings[2].id,'pose-3');
 assert.equal(s.buildings[2].a,Math.PI/4);
});
