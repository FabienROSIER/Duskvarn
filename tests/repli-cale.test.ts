import test from 'node:test';
import assert from 'node:assert/strict';
import * as world from '../src/world.ts';

function home(){
  const s=world.newWorld(42);
  s.t=1550;s.dawn=s.axe=s.visits.ruins=true;
  s.bag={bois:40,pierre:20,fibre:20,baies:0};
  Object.assign(s.player,s.chart.docks.home.land);
  return s;
}
function returnFromGoulet(s:world.State){
  s.region='shoal';s.shoalVisited=true;s.nav={mode:'moored',version:1,dock:'shoal'};
  Object.assign(s.player,s.chart.docks.shoal.land);
  return s;
}
function add(s:world.State,kind:world.Build,x:number,z:number,a=0){
  const r=world.place(s,kind,{x,z},a);assert.ok(r.ok,r.why);
}
function advice(s:world.State){
  const before=world.serialize(s);
  const got=world.quayShelterAdvice(s);
  assert.equal(world.serialize(s),before);
  return got;
}

test('premier quai : la préparation est facultative puis reconnue si le repli est réellement utilisable',()=>{
  const s=home();
  assert.equal(advice(s),'prepare');
  add(s,'toit',58,4);assert.equal(advice(s),'prepare');
  add(s,'feu',58,4);assert.equal(advice(s),'prepared');
  assert.equal(s.buildings.length,2);
  s.shoalVisited=true;assert.equal(advice(s),null);
});
test('retour : seul le foyer protégé, sur la rive d’arrivée et près de la sortie réelle, remplace le conseil météo',()=>{
  const s=home();
  add(s,'toit',58,4);add(s,'feu',58,4);
  returnFromGoulet(s);
  assert.equal(advice(s),'arrival');
  s.t=1000;assert.equal(advice(s),'arrival');
  s.player.x+=10;assert.equal(advice(s),null);
});
test('jamais de repli annoncé pour un toit seul, un feu exposé ou le refuge lointain',()=>{
  const only=home();add(only,'toit',58,4);assert.equal(advice(returnFromGoulet(only)),null);
  const uncovered=home();add(uncovered,'toit',58,4);add(uncovered,'feu',55,4);
  assert.equal(world.hearthBurns(uncovered,{x:55,z:4}),false);
  assert.equal(advice(returnFromGoulet(uncovered)),null);
  uncovered.t=1000;assert.equal(advice(uncovered),null);
  const far=home();Object.assign(far.player,far.shelter);
  add(far,'feu',far.shelter.x,far.shelter.z);
  assert.equal(world.hearthBurns(far,far.shelter),true);
  assert.equal(advice(returnFromGoulet(far)),null);
});

test('un ancien mur sur le trajet direct invalide un foyer protégé qui brûle pourtant',()=>{
  const s=home();add(s,'toit',58,4);add(s,'feu',58,4);
  assert.equal(world.hearthBurns(s,{x:58,z:4}),true);
  assert.equal(advice(s),'prepared');
  // Une palissade d’avant la stèle est légale près de la future cale.
  s.visits.ruins=false;add(s,'mur',59,5,Math.PI/2);s.visits.ruins=true;
  assert.equal(world.hearthBurns(s,{x:58,z:4}),true);
  const departure=world.act(world.restore(world.serialize(s))!);
  assert.notEqual(departure,'voile');
  assert.equal(typeof departure!=='string'&&departure.ok,true);
  assert.equal(advice(returnFromGoulet(s)),null);
});

test('à l’aller suivant, annonce uniquement un foyer au Goulet si c’est bien la rive d’arrivée',()=>{
  const s=returnFromGoulet(home());add(s,'toit',138,-1);add(s,'feu',138,-1);
  assert.equal(advice(s),null);
  s.region='home';s.nav={mode:'moored',version:1,dock:'home'};
  Object.assign(s.player,s.chart.docks.home.land);
  assert.equal(advice(s),'arrival');
});
