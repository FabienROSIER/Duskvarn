import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {shoreRelays} from '../src/carnet.ts';
import {act,assemble,newWorld,restore,serialize,useCable,useCarrelet,worldCableRoute,worldCableStatus,worldCarreletStatus,type State} from '../src/world.ts';
import {avancer,marcher} from './premiere-nuit-fixture.ts';

const raw=(name:string)=>readFileSync(new URL('./fixtures/'+name+'.json',import.meta.url),'utf8');
// Deux branches de la même pêche réelle, après aube et retour : pierres intactes
// dans le bac, ou utilisées au Goulet pour la scierie. Aucun sac modifié pour ce test.
const saves=JSON.parse(raw('relais-bac-retour.v5'));
function canonical(bytes:string):State{
  const s=restore(bytes);assert.ok(s);assert.equal(serialize(s),bytes);return s;
}
function relay(s:State){
  const before=serialize(s),both=shoreRelays(s);
  assert.ok(both);assert.equal(both[0].id,'home');assert.equal(both[1].id,'shoal');
  assert.equal(serialize(s),before);
  return both;
}
function good(r:ReturnType<typeof act>){assert.ok(r!=='voile'&&r.ok,JSON.stringify(r));}

test('la réserve haute épuisée ne fait pas disparaître les pierres qui attendent au quai',()=>{
  const ready=canonical(JSON.stringify(saves[42].charge)),empty=canonical(JSON.stringify(saves[42].vide));
  assert.deepEqual(ready.bag,empty.bag);
  assert.equal(ready.region,'home');assert.equal(ready.carrelet?.caught,true);
  const known=relay(ready),used=relay(empty);
  assert.deepEqual(known[0],used[0]);assert.equal(known[0].dockStones,undefined);
  assert.equal(known[1].basalt,0);assert.equal(known[1].stock,null);
  assert.equal(known[1].dockStones,4);
  assert.equal(used[1].dockStones,undefined);
});

test('la charge disponible évolue sans être additionnée à la réserve ni au sac',()=>{
  const s=canonical(JSON.stringify(saves.arrivee)),route=worldCableRoute(s);
  marcher(s,s.shoal.lee,.7);marcher(s,route.source,1.75);good(useCable(s,{kind:'rig'}));
  good(useCable(s,{kind:'dispatch',amount:1}));
  Object.assign(s.player,route.receiver); // témoin de lecture du bac au quai en cours de trajet
  assert.deepEqual({reserve:relay(s)[1].basalt,cale:relay(s)[1].dockStones},{reserve:3,cale:undefined});
  good(useCable(s,{kind:'brake'}));avancer(s,route.downSeconds+.25);
  assert.equal(worldCableStatus(s).braked,true);assert.equal(relay(s)[1].dockStones,undefined);
  good(useCable(s,{kind:'resume'}));avancer(s,route.downSeconds+.25);
  assert.equal(relay(s)[1].basalt,3);assert.equal(relay(s)[1].dockStones,1);assert.equal(s.bag.pierre,0);
  good(useCable(s,{kind:'collect'}));assert.equal(s.bag.pierre,1);
  assert.equal(relay(s)[1].basalt,3);assert.equal(relay(s)[1].dockStones,undefined);
});

test('pas de charge de pierres affichée pour un contrepoids livré',()=>{
  const s=restore(raw('carnets-historiques/v4-contrepoids'))!;
  assert.ok(s);
  good(assemble(s,'corde'));marcher(s,worldCableRoute(s).source,1.75);
  good(useCable(s,{kind:'rig'}));good(useCarrelet(s,'dispatch'));
  avancer(s,worldCableRoute(s).downSeconds+.25);assert.equal(worldCarreletStatus(s)?.phase,'received');
  assert.equal(relay(s)[1].basalt,4);assert.equal(relay(s)[1].dockStones,undefined);
});

test('le volet facultatif n’expose pas de charge avant la découverte ni en mer',()=>{
  const s=canonical(JSON.stringify(saves[233].charge)),unvisited=newWorld(s.seed);
  unvisited.t=s.t;unvisited.dawn=true;
  assert.equal(shoreRelays(unvisited),null);
  good(act(s));assert.equal(shoreRelays(s),null);
});
