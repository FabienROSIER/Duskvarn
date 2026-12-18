import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,manage,restore,serialize,production,stock,step} from '../src/world.ts';

function camp(){
  const s=newWorld(42);
  s.bag.baies=1;s.bag.bois=3;s.bag.fibre=1;
  s.buildings.push({id:'pose-1',kind:'jardin',x:s.player.x+1,z:s.player.z,a:0},
    {id:'pose-2',kind:'scierie',x:s.player.x-1,z:s.player.z,a:0});
  s.serial=2;
  return s;
}
test('le temps du jeu fait pousser une seule récolte même après une reprise',()=>{
  const s=camp();
  assert.ok(manage(s,'pose-1','fruit').ok);
  for(const action of ['lin','collect','remove','improve'] as const)assert.ok(!manage(s,'pose-1',action).ok);
  for(let i=0;i<100;i++)step(s,.05,{x:0,z:0},false);
  const loaded=restore(serialize(s))!;
  assert.ok(Math.abs(production(loaded.buildings[0],loaded.t)!.remaining-85)<.01);
  loaded.t+=86;
  assert.ok(manage(loaded,'pose-1','collect').ok);
  assert.equal(loaded.bag.baies,4);
  assert.ok(!manage(loaded,'pose-1','collect').ok);
  assert.ok(manage(loaded,'pose-1','remove').ok);
  assert.ok(!manage(loaded,'pose-1','remove').ok);
  assert.equal(loaded.bag.bois,4);
});
test('les planches améliorent le potager et la distance bloque la collecte',()=>{
  const s=camp();
  assert.ok(manage(s,'pose-2','sciage').ok);
  s.t+=45;s.player.x+=10;
  assert.ok(!manage(s,'pose-2','collect').ok);
  s.player.x-=10;
  assert.ok(manage(s,'pose-2','collect').ok);
  assert.equal(stock(s).planche,3);
  assert.ok(!manage(s,'pose-1','improve').ok);
  s.atelier!.corde++;
  assert.ok(manage(s,'pose-1','improve').ok);
  assert.ok(manage(s,'pose-1','lin').ok);
  assert.equal(production(s.buildings[0],s.t)?.remaining,37.5);
  const data=JSON.parse(serialize(s));data.buildings[0].batch.job='sciage';
  assert.equal(restore(JSON.stringify(data)),null);
});
