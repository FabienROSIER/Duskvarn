import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize,dist,step,footInteraction,act} from '../src/world.ts';
import {vestigesAssetBarrier as g} from '../src/lisiere-display.ts';
test('la lecture et les obstacles des ruines ne sont pas invisibles ; garde locale même après lecture',()=>{
 const s=newWorld(317),site=s.ruins;
 Object.assign(s.player,{x:site.x,z:site.z+3.3});const before=serialize(s);
 assert.equal(g(s,false,false),true);assert.equal(serialize(s),before);assert.equal(g(s,true,false),false);assert.equal(g(s,false,true),false);
 s.player.z=site.z+3.2;assert.equal(footInteraction(s).kind,'stele');assert.equal(g(s,true,false),false);assert.equal(act(s).ok,true);assert.equal(s.visits.ruins,true);assert.equal(g(s,false,false),true);
 Object.assign(s.player,{x:site.x,z:site.z+6.01});assert.equal(g(s,false,false),false);
 s.region='shoal';assert.equal(g(s,false,false),false);
});

test('la marche sprint franchit la marge de six mètres avant la lecture et tout obstacle natif',()=>{
 let passed=false;
 for(const angle of Array.from({length:24},(_,i)=>i*Math.PI/12)){
  const s=newWorld(317),site=s.ruins;Object.assign(s.player,{x:site.x+Math.sin(angle)*6.01,z:site.z+Math.cos(angle)*6.01});
  assert.equal(g(s,false,false),false);const before={...s.player};step(s,1/60,{x:-Math.sin(angle),z:-Math.cos(angle)},true);
  assert.ok(dist(before,s.player)<.123);
  if(dist(site,s.player)<=6){assert.ok(dist(site,s.player)>3.3);assert.equal(g(s,false,false),true);passed=true;break;}
 }
 assert.equal(passed,true);
});
