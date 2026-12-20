import assert from 'node:assert/strict';
import test from 'node:test';
import {navigationUnlocked,objective,serialize,warmth} from '../src/world.ts';
import {avancer,bouche,marcher,sousRoche} from './premiere-nuit-fixture.ts';
import {matinAuCamp,matinSansHache} from './cap-camp-fixture.ts';

for(const lire of [false,true]){
  test('le camp habité prime sans fermer le cap de '+(lire?'la cale':'la stèle'),()=>{
    const s=matinAuCamp(lire);
    assert.equal(s.visits.ruins,lire);
    assert.equal(navigationUnlocked(s),lire);
    const avant=serialize(s);
    assert.equal(objective(s),'Première aube · camp abrité');
    assert.equal(serialize(s),avant);
    marcher(s,bouche(s),.52);
    assert.equal(warmth(s).covered,false);
    assert.equal(objective(s),lire?'Canot au quai · cap sur le basalte du Goulet':'Première aube · trouve la stèle des ruines');
    sousRoche(s);
    avancer(s,30);
    assert.equal(objective(s),'Camp abrité · feu allumé');
  });
}

test('un survivant qui a monté son feu à mains nues n’a pas à fabriquer une hache pour être chez lui',()=>{
  const s=matinSansHache();
  assert.equal(objective(s),'Première aube · camp abrité');
  assert.equal(navigationUnlocked(s),false);
  marcher(s,bouche(s),.52);
  assert.equal(objective(s),'Première aube · trouve la stèle des ruines');
});
