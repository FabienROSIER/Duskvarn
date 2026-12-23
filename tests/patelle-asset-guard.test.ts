import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,worldPatelleSite,serialize,step,dist} from '../src/world.ts';
import {initialPatelle,hurtPatelle} from '../src/patelle.ts';
import {patelleAssetBarrier as g} from '../src/lisiere-display.ts';
test('la menace Patelle et sa collision ne peuvent être invisibles, ni le pare-vent interactif sans vrai vestige',()=>{
 const s=newWorld(42);
 const site=worldPatelleSite(s); Object.assign(s,{region:'shoal',shoalVisited:true,nav:{mode:'moored',version:1,dock:'shoal'}});
 Object.assign(s.player,site.origin);const bytes=serialize(s);
 assert.equal(g(s,false,true,false),'patelle');assert.equal(serialize(s),bytes);assert.equal(g(s,true,true,false),null);assert.equal(g(s,false,true,true),null);
 s.patelle=hurtPatelle(initialPatelle(),100);assert.equal(s.patelle.phase,'vaincue');assert.equal(g(s,false,true,false),'patelle');
 Object.assign(s.player,{x:site.origin.x+7.5,z:site.origin.z});assert.equal(g(s,false,true,false),'patelle');
 Object.assign(s.player,site.relic);assert.equal(g(s,true,false,false),'vestige');
 s.shoalWindKnown=true;assert.equal(g(s,true,false,false),null);
 s.region='home';assert.equal(g(s,false,false,false),null);

});

test('la marge Patelle couvre un vrai pas sprint UI, même si plusieurs pas tombent dans la même frame',()=>{
 let passed=false;
 for(const angle of Array.from({length:24},(_,i)=>i*Math.PI/12)){
  const s=newWorld(233),site=worldPatelleSite(s);
  Object.assign(s,{region:'shoal',shoalVisited:true,nav:{mode:'moored',version:1,dock:'shoal'}});
  Object.assign(s.player,{x:site.origin.x+Math.sin(angle)*8.01,z:site.origin.z+Math.cos(angle)*8.01});
  assert.equal(g(s,false,true,false),null);
  const before={...s.player},hp=s.player.hp;
  step(s,1/60,{x:-Math.sin(angle),z:-Math.cos(angle)},true);
  assert.ok(dist(before,s.player)<.123);assert.equal(s.player.hp,hp);
  if(dist(site.origin,s.player)<=8){assert.ok(dist(site.origin,s.player)>7);assert.equal(g(s,false,true,false),'patelle');passed=true;break;}
 }
 assert.equal(passed,true,'une vraie approche du relief doit franchir la marge, pas le territoire');
});
