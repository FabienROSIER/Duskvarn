import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lisiereSite,stepLisiere} from '../src/bete-lisiere.ts';
import {newWorld,step,serialize,restore} from '../src/world.ts';
test('une bête de lisière prévient, frappe seulement au contact, puis laisse un répit',()=>{
 let r=stepLisiere(undefined,1,1,true,false);assert.equal(r.hit,false);assert.ok(r.state.warning>0);
 r=stepLisiere(r.state,.5,2,true,false);assert.equal(r.hit,false);
 r=stepLisiere(r.state,.1,1,true,false);assert.equal(r.hit,true);assert.equal(r.state.rest,10);
 assert.equal(stepLisiere(r.state,4,1,true,false).hit,false);
 assert.equal(stepLisiere({warning:1.35,rest:0},.2,1,true,true).hit,false);
 assert.equal(stepLisiere({warning:1.35,rest:0},.2,1,false,false).hit,false);
});
for(const seed of [42,233])test('lisière diurne, hors des routes usuelles et sauvegarde héritée '+seed,()=>{
 const s=newWorld(seed); const site=lisiereSite(s);assert.ok(site);
 s.t=930;s.dawn=true; Object.assign(s.player,site);
 const before=s.player.hp; step(s,.25,{x:0,z:0});assert.equal(s.player.hp,before);
 for(let i=0;i<6;i++)step(s,.25,{x:0,z:0});
 assert.equal(s.player.hp,before-12);
 const saved=serialize(s);assert.ok(!saved.includes('lisiere'));assert.ok(restore(saved));
});
test('un coup à portée fait fuir la bête sans donner de ressources',async()=>{
 const {attack}=await import('../src/world.ts');
 const s=newWorld(42);s.t=930;s.dawn=true; Object.assign(s.player,lisiereSite(s)!);
 const before={...s.bag};assert.equal(attack(s).ok,true);assert.equal(s.lisiere?.rest,60);
 assert.deepEqual(s.bag,before);
 for(let i=0;i<8;i++)step(s,.25,{x:0,z:0});
 assert.equal(s.player.hp,100);
});
