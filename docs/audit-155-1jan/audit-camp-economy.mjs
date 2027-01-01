// Run from candidate root: node --experimental-strip-types docs/audit-155-1jan/audit-camp-economy.mjs
// Player starts with no awarded resources or state: real first fire, dawn,
// harvest, craft, place, production, storage, reloading and upgrade.
// The scripted movement is an audit route, not a human playtest.
import * as W from '../../src/world.ts';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer} from '../../tests/premiere-nuit-fixture.ts';
import assert from 'node:assert/strict';
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610];
function harvestTo(s,kind,count){
 let gestures=0;
 while(s.bag[kind]<count){
  const n=s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(s.player,a)-W.dist(s.player,b));
  assert.ok(n.length,'aucun dépôt '+kind);let picked=false;
  for(const node of n.slice(0,8)){
   try{marcher(s,node,2.1);}catch{continue;}
   const r=W.reach(s);if(!r||r.kind!==kind)continue;
   if(s.player.stamina<8)avancer(s,3);
   const before=s.bag[kind],remaining=r.left;
   if(W.gather(s).ok&&s.bag[kind]>before){
    assert.equal(s.bag[kind]-before,remaining-r.left);picked=true;gestures++;break;
   }
  }
  if(!picked||gestures>100)throw Error('récolte '+kind+' '+s.bag[kind]+'/'+count);
 }
 return gestures;
}
function placeNear(s,kind){
 for(const radius of [1.8,2.3,2.7,3.15])for(let i=0;i<16;i++){
  const a=i*Math.PI/8,p={x:s.player.x+radius*Math.cos(a),z:s.player.z+radius*Math.sin(a)};
  if(!W.canPlace(s,kind,p,0).ok)continue;
  const before={...s.bag};assert.ok(W.place(s,kind,p,0).ok);
  for(const k of Object.keys(before))assert.equal(s.bag[k],before[k]-W.costs[kind][k]);
  return s.buildings.at(-1).id;
 }
 throw Error('pas de pose '+kind);
}
const successes=[],failures=[];
for(const seed of seeds){let phase='aube';try{
 let s=matinSansHache(seed);const start=s.t;assert.equal(s.died,0);assert.equal(s.axe,false);assert.equal(s.atelier,undefined);
 phase='hache';let gestures=harvestTo(s,'bois',2)+harvestTo(s,'pierre',2)+harvestTo(s,'fibre',1);
 assert.ok(W.assemble(s,'axe').ok);
 phase='récolte';gestures+=harvestTo(s,'bois',26)+harvestTo(s,'pierre',12)+harvestTo(s,'fibre',14)+harvestTo(s,'baies',1);
 phase='camp';marcher(s,s.spawn,.6);const benchId=placeNear(s,'etabli'),sawId=placeNear(s,'scierie'),gardenId=placeNear(s,'jardin'),boxId=placeNear(s,'casier');
 const bag={...s.bag};assert.ok(W.transferCrate(s,boxId,'bois','deposit',3).ok);assert.equal(s.bag.bois,bag.bois-3);assert.equal(s.buildings.find(b=>b.id===boxId).crate.bois,3);assert.ok(W.transferCrate(s,boxId,'bois','withdraw',3).ok);assert.deepEqual(s.bag,bag);
 phase='production';assert.ok(W.manage(s,sawId,'sciage').ok);assert.ok(W.manage(s,gardenId,'lin').ok);
 assert.deepEqual(s.bag,{...bag,bois:bag.bois-3,fibre:bag.fibre-1});
 avancer(s,15);const inProgress=W.serialize(s),back=W.restore(inProgress);assert.ok(back);assert.equal(W.serialize(back),inProgress);s=back;
 const saw=s.buildings.find(b=>b.id===sawId),garden=s.buildings.find(b=>b.id===gardenId);
 assert.ok(W.production(saw,s.t).remaining>0);assert.ok(W.production(garden,s.t).remaining>0);
 avancer(s,30.05);assert.equal(W.production(saw,s.t).remaining,0);assert.ok(W.manage(s,sawId,'collect-restart',saw.batch).ok);assert.equal(W.stock(s).planche,3);
 assert.equal(s.bag.bois,bag.bois-6);avancer(s,45.05);assert.ok(W.manage(s,sawId,'collect').ok);assert.ok(W.manage(s,gardenId,'collect').ok);assert.equal(W.stock(s).planche,6);assert.equal(s.bag.fibre,bag.fibre+4);
 phase='amélioration';assert.ok(W.assemble(s,'corde').ok);assert.ok(W.assemble(s,'corde').ok);assert.ok(W.assemble(s,'bench2').ok);
 assert.ok(W.benchPhysicalII(s,s.buildings.find(b=>b.id===benchId)));assert.equal(W.stock(s).planche,2);assert.equal(W.stock(s).corde,0);assert.deepEqual(s.bag,{...bag,bois:bag.bois-6,pierre:bag.pierre-5});
 assert.equal(s.died,0);const final=W.serialize(s);assert.equal(W.serialize(W.restore(final)),final);
 const upgraded={seed,gestures,secondsFromDawn:Math.round((s.t-start)*100)/100,bag:{...s.bag},planks:W.stock(s).planche,died:s.died};
 // Genuine local A3: store surplus wood, retain one in the bag, supply the
 // two missing pieces from the specific accessible casier. Refuse replay.
 phase='appoint scierie';const wood=s.bag.bois;assert.ok(wood>=3);
 assert.ok(W.transferCrate(s,boxId,'bois','deposit',wood-1).ok);const a3=W.previewSawmill(s,sawId,'launch',boxId);
 assert.ok(a3.ok&&a3.plan,a3.why);assert.equal(a3.plan.quote.fromBag,1);assert.equal(a3.plan.quote.fromCrate,2);
 assert.ok(W.commitSawmill(s,a3.plan).ok);assert.equal(s.bag.bois,0);assert.equal(s.buildings.find(b=>b.id===boxId).crate?.bois??0,wood-3);
 const batchRaw=W.serialize(s);assert.equal(W.commitSawmill(s,a3.plan).ok,false);assert.equal(W.serialize(s),batchRaw);
 const fresh=W.restore(batchRaw);assert.ok(fresh);assert.equal(W.serialize(fresh),batchRaw);s=fresh;
 avancer(s,45.05);assert.ok(W.manage(s,sawId,'collect').ok);assert.equal(W.stock(s).planche,5);const collected=W.serialize(s);
 assert.equal(W.manage(s,sawId,'collect').ok,false);assert.equal(W.serialize(s),collected);assert.equal(s.died,0);
 successes.push({...upgraded,localSawmillPaid:true,localSawmillPlanksAfter:W.stock(s).planche});
}catch(e){failures.push({seed,phase,error:e.message});}}
console.log(JSON.stringify({seeds:seeds.length,successes,failures},null,2));
assert.equal(failures.length,0);assert.equal(successes.length,seeds.length);
