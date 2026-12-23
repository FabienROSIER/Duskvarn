import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,step,dist,serialize,restore,warmth} from '../src/world.ts';
import {refugeAssetBarrier as g} from '../src/lisiere-display.ts';
test('la garde du refuge est locale, protège le socle et le vrai couvert sans mutation',()=>{
 const s=newWorld(42);Object.assign(s.player,s.shelter);
 const before=serialize(s),heat=warmth(s);assert.equal(g(s,false,false),true);assert.equal(serialize(s),before);assert.deepEqual(warmth(s),heat);const old=restore(before)!,oldBytes=serialize(old);assert.equal(g(old,false,false),true);assert.deepEqual(warmth(old),heat);assert.equal(serialize(old),oldBytes); // la restauration native peut découvrir le refuge ; la garde ne le fait pas.
 assert.equal(g(s,true,false),false);assert.equal(g(s,false,true),false);
 Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+7.01});assert.equal(g(s,false,false),false);
 Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+6.9});assert.equal(g(s,false,false),true);
 s.region='shoal';assert.equal(g(s,false,false),false);
});

test('la marche sprint franchit la garde de 7m bien avant les obstacles/couvert du refuge',()=>{
 let passed=false;
 for(const angle of Array.from({length:24},(_,i)=>i*Math.PI/12)){
  const s=newWorld(42),site=s.shelter;Object.assign(s.player,{x:site.x+Math.sin(angle)*7.01,z:site.z+Math.cos(angle)*7.01});
  assert.equal(g(s,false,false),false);const before={...s.player},hp=s.player.hp;
  step(s,1/60,{x:-Math.sin(angle),z:-Math.cos(angle)},true);
  assert.ok(dist(before,s.player)<.123);assert.equal(s.player.hp,hp);
  if(dist(site,s.player)<=7){assert.ok(dist(site,s.player)>5);assert.equal(g(s,false,false),true);passed=true;break;}
 }
 assert.equal(passed,true);
});
