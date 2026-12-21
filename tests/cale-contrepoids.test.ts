import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as world from '../src/world.ts';
import {arriverAuGoulet,blocPorteAuQuai} from './cale-contrepoids-fixture.ts';

test('bloc déjà posé dans les deux portées : proposer la prise séparément sans changer Rembarquer',()=>{
  const s=blocPorteAuQuai(),a=world.act(s);
  assert.ok(a!=='voile'&&a.ok);
  const after=world.restore(world.serialize(s))!;
  assert.equal(world.footInteraction(after).label,'Rembarquer');
  assert.equal(world.canLiftQuayCounterweight(after),true);
  assert.equal(world.worldCarreletStatus(after)?.phase,'ground');
  const before=world.serialize(after);
  assert.equal(world.canLiftQuayCounterweight(after),true);
  assert.equal(world.serialize(after),before,'Indiquer le geste ne modifie pas le carnet');
  assert.ok(world.useCarrelet(after,'lift').ok);
  assert.equal(world.worldCarreletStatus(after)?.phase,'held');
  assert.equal(world.canLiftQuayCounterweight(after),false);
});

test('ni prise secondaire hors portée, ni à flot ; le départ laisse le bloc posé',()=>{
  const s=blocPorteAuQuai(),a=world.act(s);
  assert.ok(a!=='voile'&&a.ok);
  const other=world.restore(world.serialize(s))!;
  assert.ok(world.dist(s.player,s.chart.docks.shoal.land)<.4);
  for(let i=0;i<82;i++)world.step(other,1/60,{x:1,z:0});
  assert.ok(world.dist(other.player,world.worldCarreletStatus(other)!.blockAt!)>1.55);
  assert.equal(world.canLiftQuayCounterweight(other),false);
  const depart=world.act(s);
  assert.ok(depart!=='voile'&&depart.ok);assert.ok(world.atSea(s));
  assert.equal(world.worldCarreletStatus(s)?.phase,'ground');
  assert.equal(world.canLiftQuayCounterweight(s),false);
});

test('première arrivée au Goulet : sans bloc à la cale, seul Rembarquer est proposé',()=>{
  const s=arriverAuGoulet();
  assert.equal(s.carrelet,undefined);
  assert.equal(world.footInteraction(s).label,'Rembarquer');
  assert.ok(world.dist(s.player,world.worldCarreletStatus(s)!.blockAt!)>1.55);
  assert.equal(world.canLiftQuayCounterweight(s),false);
  const depart=world.act(s);
  assert.ok(depart!=='voile'&&depart.ok);assert.ok(world.atSea(s));
});
