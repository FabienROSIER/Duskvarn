import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gather,newWorld,reach,restore,serialize} from '../src/world.ts';

function near(kind:'bois'|'pierre'|'fibre',axe:boolean,stamina:number){
  const s=newWorld(317);
  const node=s.nodes.find(n=>n.kind===kind)!;
  Object.assign(s.player,{x:node.x,z:node.z,stamina});
  s.axe=axe;
  assert.equal(reach(s),node);
  return {s,node};
}

test('la hache exige son vrai coût et le refus n’écrit ni bois ni souffle négatif',()=>{
  const {s,node}=near('bois',true,6.99),before=serialize(s);
  assert.deepEqual(gather(s),{ok:false,why:'Reprends ton souffle.'});
  assert.equal(serialize(s),before);
  s.player.stamina=7;
  assert.equal(gather(s).ok,true);
  assert.equal(s.player.stamina,0);
  assert.equal(s.bag.bois,3);
  assert.equal(node.left,node.max-3);
  const resumed=restore(serialize(s));
  assert.equal(resumed?.player.stamina,0);
  assert.equal(resumed?.bag.bois,3);
  assert.equal(resumed?.nodes.find(n=>n.id===node.id)?.left,node.left);
});

for(const [kind,axe] of [['bois',false],['pierre',true],['fibre',true]] as const){
  test(kind+' conserve son coût de 4 points exactement',()=>{
    const {s,node}=near(kind,axe,3.99),before=serialize(s);
    assert.deepEqual(gather(s),{ok:false,why:'Reprends ton souffle.'});
    assert.equal(serialize(s),before);
    s.player.stamina=4;
    assert.equal(gather(s).ok,true);
    assert.equal(s.player.stamina,0);
    assert.equal(s.bag[kind],1);
    assert.equal(node.left,node.max-1);
  });
}
