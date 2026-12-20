import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,assemble,counterweightCarryTip,newWorld,patelleNear,step,useCable,worldCableRoute,worldCarreletStatus,worldPatelleSite} from '../src/world.ts';

test('la consigne de portage s’efface devant le vrai relèvement de la Patelle',()=>{
  const s=newWorld(42);
  Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
  s.visits.ruins=true;s.player.temp=80;s.bag.fibre=2;
  assert.ok(assemble(s,'corde').ok);
  Object.assign(s.player,worldCableRoute(s).source);assert.ok(useCable(s,{kind:'rig'}).ok);
  Object.assign(s.player,worldCarreletStatus(s)!.site.block);
  assert.deepEqual(act(s),{ok:true,why:'Tu portes le contrepoids.'});
  assert.match(counterweightCarryTip(s)!,/sangle/);
  // Reprendre un pas déjà à l’entrée frontale, puis déclencher le vrai événement moteur.
  const {origin,guardHeading}=worldPatelleSite(s);
  Object.assign(s.player,{x:origin.x+3.4*Math.sin(guardHeading),z:origin.z+3.4*Math.cos(guardHeading)});
  assert.ok(patelleNear(s));step(s,1/60,{x:0,z:0});
  assert.equal(s.patelle?.phase,'redressement');
  assert.match(s.condition,/La Patelle se redresse/);
  assert.equal(s.carrelet?.state.block.place,'held');
  assert.equal(counterweightCarryTip(s),undefined);
});
