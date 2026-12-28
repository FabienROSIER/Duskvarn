import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as world from '../src/world.ts';

function camp(){
  const s=world.newWorld(42);
  s.bag.bois=1;
  s.buildings.push(
    {id:'pose-1',kind:'scierie',x:s.spawn.x+1,z:s.spawn.z+1,a:0},
    {id:'pose-2',kind:'casier',x:s.spawn.x-1,z:s.spawn.z+1,a:0,crate:{bois:4,pierre:2,fibre:1}}
  );
  s.serial=2;
  return s;
}

test('la scierie ne prend que le bois qui manque, une seule fois et sans changer de format',()=>{
  let s=camp();
  const version=JSON.parse(world.serialize(s)).version;
  assert.equal(world.scierieCrateWood(s,'pose-1','pose-2'),2);
  assert.equal(world.manage(s,'pose-1','sciage').ok,false);
  assert.equal(s.bag.bois,1);
  const q=world.previewSawmill(s,'pose-1','launch','pose-2');assert.ok(q.plan,q.why);assert.equal(world.commitSawmill(s,q.plan).ok,true);
  assert.equal(s.bag.bois,0);
  assert.deepEqual(s.buildings[1].crate,{bois:2,pierre:2,fibre:1});
  assert.equal(world.scierieCrateWood(s,'pose-1','pose-2'),0);
  assert.equal(world.manage(s,'pose-1','sciage-casier').ok,false);
  const raw=world.serialize(s);
  s=world.restore(raw)!;
  assert.equal(JSON.parse(raw).version,version);
  assert.equal(world.serialize(s),raw);
  for(let i=0;i<180;i++)world.step(s,.25,{x:0,z:0});
  assert.equal(world.manage(s,'pose-1','collect').ok,true);
  assert.equal(world.stock(s).planche,3);
  assert.deepEqual(s.buildings[1].crate,{bois:2,pierre:2,fibre:1});
  assert.equal(world.manage(s,'pose-1','collect').ok,false);
});

test('casier trop loin de la scierie, du joueur ou insuffisant : aucun prélèvement',()=>{
  for(const reason of ['machine','joueur','stock','sac'] as const){
    const s=camp(),machine=s.buildings[0],box=s.buildings[1];
    if(reason==='machine'){machine.x=s.player.x+2;box.x=s.player.x-2;}
    if(reason==='joueur'){machine.x=s.player.x+2.5;box.x=s.player.x+4;}
    if(reason==='stock')box.crate!.bois=1;
    if(reason==='sac')s.bag.bois=3;
    const before=world.serialize(s);
    assert.equal(world.scierieCrateWood(s,'pose-1','pose-2'),0,reason);
    assert.equal(world.manage(s,'pose-1','sciage-casier').ok,false,reason);
    assert.equal(world.serialize(s),before,reason);
  }
});
