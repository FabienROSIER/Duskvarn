import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mapSheet} from '../src/carnet.ts';
import {restore,serialize} from '../src/world.ts';

const fixtures=JSON.parse(readFileSync(new URL('./fixtures/carte-atelier-rivage.v1.json',import.meta.url),'utf8'));
// Vrais carnets du Rivage : aube, achats du camp, deux lots, sortie puis reprise.
function chart(saved:unknown){
  const before=JSON.stringify(saved),s=restore(before)!;
  assert.ok(s);assert.equal(serialize(s),before);
  assert.equal(s.shoalVisited,false);assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);
  const marks=mapSheet(s,new Set(s.seen)).marks;
  assert.equal(serialize(s),before);
  return marks;
}
const workshop={id:'atelier-rivage',label:'Atelier du Rivage',x:135.84,y:74.19};
const camp=(s:ReturnType<typeof chart>)=>s.find(m=>m.id==='camp');
function worksite(marks:ReturnType<typeof chart>){return marks.filter(m=>m.id==='atelier-rivage');}
test('le vrai atelier couvert distinct est noté sans déplacer le premier Camp',()=>{
  for(const [seed,x,y] of [[42,90.29,103.56],[233,88.67,102.19]]){
    const marks=chart(fixtures[seed].loin);
    assert.deepEqual(camp(marks),{id:'camp',label:'Camp',x,y});
    assert.deepEqual(worksite(marks),[workshop]);
  }
});

test('la collecte et un nouveau semis ne font pas clignoter ni déplacer le repère',()=>{
  for(const seed of [42,233]){
    const before=chart(fixtures[seed].loin),after=chart(fixtures[seed].apres);
    assert.deepEqual(worksite(after),[workshop]);
    assert.deepEqual(before.slice(1),after.slice(1));
  }
});

test('pas de doublon près de Camp, ni de repère sans atelier ou sans couvert réel',()=>{
  const points=[[42,233].map(seed=>fixtures[seed].proche),[fixtures.memeCamp,fixtures.sansToit,fixtures.sansAtelier]].flat();
  for(const saved of points){
    const pins=chart(saved);assert.ok(camp(pins));assert.deepEqual(worksite(pins),[]);
  }
});

test('près d’un troisième foyer, un seul atelier est noté dans l’ordre des poses',()=>{
  const raw=fixtures.deuxAteliers;
  assert.ok(raw.player.x<-29); // le dernier atelier est plus proche du joueur
  assert.deepEqual(worksite(chart(raw)),[workshop]);
});

test('un atelier naturellement abrité sous le refuge compte aussi quand le premier Camp est distinct',()=>{
  const pins=chart(fixtures.naturel);
  assert.deepEqual(camp(pins),{...workshop,id:'camp',label:'Camp'});
  assert.deepEqual(worksite(pins),[{...workshop,x:90.29,y:103.56}]);
});
