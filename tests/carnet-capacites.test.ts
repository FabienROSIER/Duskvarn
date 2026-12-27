import {test} from 'node:test';
import assert from 'node:assert/strict';
import {futureCarnet,newWorld,restore,serialize} from '../src/world.ts';

function v6(){
  const s=newWorld(42);
  s.buildings.push({id:'pose-1',kind:'porte',x:s.spawn.x,z:s.spawn.z+3,a:0});
  s.serial=1;
  return serialize(s);
}

test('une capacité requise inconnue rend une enveloppe v6 valide future et non réécrivable',()=>{
  const base=v6();
  const raw=JSON.stringify({...JSON.parse(base),requires:['future-progress.v1'],futureProgress:{turn:7}});
  const direct=restore(raw);
  assert.deepEqual({future:futureCarnet(raw),restorable:!!direct,rewritten:!!direct&&serialize(direct)!==raw},
    {future:true,restorable:false,rewritten:false});
});

test('la déclaration optionnelle ne change pas les octets historiques v1 à v6',()=>{
  const base=v6(), prior=serialize(newWorld(233));
  assert.equal(JSON.parse(base).version,6);
  assert.equal(JSON.parse(base).baseVersion,1);
  for(const raw of [prior,base]){
    assert.equal(futureCarnet(raw),false);
    assert.equal(serialize(restore(raw)!),raw);
    assert.ok(!('requires' in JSON.parse(raw)));
  }
  const empty=JSON.stringify({...JSON.parse(base),requires:[]});
  assert.equal(futureCarnet(empty),false);
  assert.equal(serialize(restore(empty)!),base);
});

test('une déclaration v6 mal formée est invalide, pas une capacité future valide',()=>{
  const base=JSON.parse(v6());
  for(const requires of [null,'future-progress.v1',{},[''],['  '],[42],['x'.repeat(65)],Array(33).fill('future.v1')]){
    const raw=JSON.stringify({...base,requires});
    assert.equal(futureCarnet(raw),false);
    assert.equal(restore(raw),null);
  }
  const withSameVersionButOlderEnvelope=JSON.stringify({...JSON.parse(serialize(newWorld(42))),requires:['opaque-metadata']});
  // QA04 : ignorer un token legacy déclaratif perdrait silencieusement
  // une histoire incompatible. Protéger ses octets comme une version future.
  assert.equal(futureCarnet(withSameVersionButOlderEnvelope),true);
  assert.equal(restore(withSameVersionButOlderEnvelope),null);
});

test('un faux numéro de version ou de base ne devient pas un carnet futur',()=>{
  const base=JSON.parse(v6()), requires=['future-progress.v1'];
  for(const envelope of [{version:'6'},{version:6.5},{baseVersion:'1'},{baseVersion:1.5}]){
    const raw=JSON.stringify({...base,requires,...envelope});
    assert.equal(futureCarnet(raw),false);
    assert.equal(restore(raw),null);
  }
  assert.equal(futureCarnet(JSON.stringify({...base,version:99,requires})),true);
});
