import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as world from '../src/world.ts';

test('la toile ne livre pas de foyer : le devis indique ce qui manque vraiment dans le sac',()=>{
  const s=world.newWorld(42);
  s.bag.bois=1;
  s.buildings.push({id:'pose-1',kind:'feu',x:s.shelter.x+4,z:s.shelter.z,a:0});
  const save=world.serialize(s);
  assert.deepEqual(world.sailRoofPreparation(s),{fireAtRefuge:false,missing:{bois:2,pierre:3}});
  assert.equal(world.serialize(s),save);
  s.bag.bois=3;s.bag.pierre=3;
  assert.deepEqual(world.sailRoofPreparation(s),{fireAtRefuge:false,missing:{bois:0,pierre:0}});
});

test('la toile couvre un foyer existant à portée du futur toit, sans en facturer un second',()=>{
  const s=world.newWorld(42);
  const a={id:'pose-1',kind:'feu',x:s.shelter.x+2.55,z:s.shelter.z,a:0} as const;
  s.buildings.push(a);
  assert.deepEqual(world.sailRoofPreparation(s),{fireAtRefuge:true,missing:{bois:0,pierre:0}});
  s.buildings[0]={...a,x:s.shelter.x+2.70};
  assert.deepEqual(world.sailRoofPreparation(s),{fireAtRefuge:false,missing:{bois:3,pierre:3}});
});
