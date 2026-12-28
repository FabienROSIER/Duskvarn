import assert from 'node:assert/strict';
import test from 'node:test';
import {dist,navigationUnlocked,newWorld,objective,restore,serialize,settledCampContext,warmth} from '../src/world.ts';
import {bouche,jusqua,marcher} from './premiere-nuit-fixture.ts';
import {premierFoyerSansHache} from './foyer-avant-hache-fixture.ts';

test('un vrai foyer sous roche fait reconnaître le camp avant la hache',()=>{
  const s=premierFoyerSansHache();
  assert.equal(s.axe,false);assert.equal(s.choice,null);
  assert.deepEqual(warmth(s),{covered:true,fire:true});
  assert.equal(navigationUnlocked(s),false);
  assert.equal(settledCampContext(s),true);
  assert.equal(objective(s),'Camp abrité · feu prêt pour la nuit');
  const reprise=restore(serialize(s))!;
  assert.equal(objective(reprise),objective(s));
  marcher(reprise,bouche(reprise,5),.44);
  assert.ok(dist(reprise.player,reprise.shelter)>4.4);
  assert.equal(settledCampContext(reprise),false);
  assert.equal(objective(reprise),'Camp abrité · feu prêt pour la nuit');
});

test('un camp sans hache ne remplace ni le premier conseil ni le vrai compteur de nuit',()=>{
  const s=premierFoyerSansHache();
  assert.equal(objective(newWorld(42)),'La nuit sera froide. Un feu à l’abri aide à tenir.');
  jusqua(s,696);
  assert.deepEqual(warmth(s),{covered:true,fire:true});
  assert.match(objective(s),/^Aube dans/);
  assert.equal(navigationUnlocked(s),false);
  jusqua(s,900.02);
  assert.equal(navigationUnlocked(s),true);
  assert.equal(s.axe,false);assert.equal(s.died,0);
  assert.equal(objective(s),'Première aube · camp abrité');
});


test('la voie du premier foyer est jouable depuis le départ sur sept graines',()=>{
  for(const seed of [0,1,42,99,233,317,4294967295]){
    const s=premierFoyerSansHache(seed);
    assert.equal(s.axe,false,`graine ${seed}`);
    assert.equal(navigationUnlocked(s),false);
    assert.equal(objective(s),'Camp abrité · feu prêt pour la nuit');
  }
});
