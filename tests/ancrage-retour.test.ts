import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {resolveJoint,joindre} from '../src/jonctions.ts';
import {anchorFeedback} from '../src/construction-ancrage.ts';
function camp(){
 const s=W.newWorld(118);
 Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:20,pierre:20,fibre:20,baies:0};
 assert.ok(W.place(s,'mur',{x:-9,z:17},0).ok);
 return s;
}
test('mode Lié distingue exactement l’extrémité gagnante et une visée libre valide',()=>{
 const s=camp(),a=0,near={x:-6.45,z:17.2},far={x:-4,z:16};
 const attached=W.resolveWallJoint(s,near,a),unattached=W.resolveWallJoint(s,far,a);
 assert.deepEqual(attached.pose,{x:-6.4,z:17,a:0});assert.deepEqual(unattached.pose,{...far,a:0});
 assert.deepEqual(attached.anchor,{kind:'extrémité',ids:['pose-1'],point:{x:-7.7,z:17}});
 assert.equal(unattached.anchor,undefined);
 assert.ok(W.canPlace(s,'mur',attached.pose,a).ok);assert.ok(W.canPlace(s,'mur',unattached.pose,a).ok);
 // The previous main HUD returned "Jonction auto" for both.
 assert.equal(anchorFeedback(true,attached.anchor,true).state,'confirme');
 assert.deepEqual(anchorFeedback(true,unattached.anchor,true),{state:'aucun',label:'Lié — aucun ancrage'});
 assert.equal(anchorFeedback(false,attached.anchor,true).state,'libre');
 const exact=W.resolveWallJoint(s,attached.pose,a);
 assert.deepEqual(exact.anchor,attached.anchor,'zero spatial delta still has a native winner');
 for(const p of [{x:-5.46,z:17},{x:-5.45,z:17}]){
   const outside=W.resolveWallJoint(s,p,0);assert.equal(outside.anchor,undefined);
   assert.deepEqual(outside.pose,{...p,a:0});
 }
 assert.deepEqual(W.joinWall(s,near,a),{x:-6.4,z:17});
 const initial={...s.bag};assert.ok(W.place(s,'mur',attached.pose,a).ok);
 assert.equal(s.bag.bois,initial.bois-3);assert.equal(s.bag.fibre,initial.fibre-1);
});
test('un ancrage détecté mais refusé ne promet aucune pose et ne dépense rien',()=>{
 const s=camp(),p=W.resolveWallJoint(s,{x:-6.45,z:17.2},0);
 s.bag={bois:0,pierre:0,fibre:0,baies:0};
 const before=W.serialize(s),check=W.canPlace(s,'mur',p.pose,p.pose.a);
 assert.equal(check.ok,false);assert.equal(anchorFeedback(true,p.anchor,check.ok).state,'refuse');
 assert.equal(W.place(s,'mur',p.pose,p.pose.a).ok,false);assert.equal(W.serialize(s),before);
});
test('adossement, angle et prolongement de dalle rapportent leur véritable référence',()=>{
 const s=camp(),p={x:-8.9,z:16.4};
 const bench=resolveJoint(s,'etabli',p,0);
 assert.deepEqual(bench.pose,joindre(s,'etabli',p,0));assert.equal(bench.anchor?.kind,'paroi');
 assert.deepEqual(bench.anchor?.ids,['pose-1']);
 assert.ok(W.canPlace(s,'etabli',bench.pose,bench.pose.a).ok);
 const corner=W.newWorld(118);Object.assign(corner.player,{x:-9,z:14.2});
 corner.bag={bois:30,pierre:30,fibre:30,baies:0};corner.atelier={...W.stock(corner),bench2:true};
 corner.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10,z:17.3,a:Math.PI/2}];corner.serial=2;
 const q=resolveJoint(corner,'caillebotis',{x:-9.38,z:16.62},0);
 assert.equal(q.pose.angleSol,90);assert.equal(q.anchor?.kind,'angle');assert.deepEqual(q.anchor?.ids,['pose-1','pose-2']);
 assert.ok(W.place(corner,'caillebotis',q.pose,q.pose.a).ok);
 const floor=W.newWorld(118);Object.assign(floor.player,{x:-9,z:14.2});floor.bag={bois:30,pierre:30,fibre:30,baies:0};floor.atelier={...W.stock(floor),bench2:true};
 assert.ok(W.place(floor,'caillebotis',{x:-9,z:17},0).ok);
 const adjacent=resolveJoint(floor,'caillebotis',{x:-7.7,z:17},0);
 assert.equal(adjacent.anchor?.kind,'caillebotis');assert.deepEqual(adjacent.pose,{x:-7.5,z:17,a:0});
});
