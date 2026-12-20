import test from 'node:test';
import assert from 'node:assert/strict';
import {act,footInteraction,manage,newWorld,place,production,reach,restore,serialize,stock} from '../src/world.ts';

function stations(){
  const s=newWorld(42);
  Object.assign(s,{t:1010,axe:true,dawn:true,choice:'toit',shoalVisited:true,bag:{bois:40,pierre:20,fibre:20,baies:2}});
  s.visits.ruins=true;Object.assign(s.player,{x:-1,z:10});
  assert.equal(place(s,'scierie',{x:-1,z:8},0).ok,true);
  assert.equal(place(s,'jardin',{x:.48,z:10},0).ok,true);
  assert.equal(manage(s,s.buildings[0].id,'sciage').ok,true);
  assert.equal(manage(s,s.buildings[1].id,'lin').ok,true);
  return s;
}
test('aucune cueillette depuis le monde avant maturité puis seule la station mûre la plus proche peut être récoltée',()=>{
  const s=stations();
  Object.assign(s.player,{x:.9,z:10});assert.equal(reach(s),undefined);
  assert.equal(footInteraction(s).kind,'none');
  s.t+=76;
  const previousFiber=s.bag.fibre;
  assert.equal(footInteraction(s).hint,'Récolter 5 fibres au potager');
  assert.match(JSON.stringify(act(s)),/"ok":true/);
  assert.equal(s.bag.fibre,previousFiber+5);assert.equal(stock(s).planche,0);
  assert.equal(production(s.buildings[0],s.t)?.remaining,0);
  assert.equal(footInteraction(s).hint,'Retirer 3 planches de la scierie');
  assert.match(JSON.stringify(act(s)),/"ok":true/);
  assert.equal(stock(s).planche,3);assert.equal(footInteraction(s).kind,'none');
  assert.equal(stock(restore(serialize(s))!).planche,3);
});
test('le ramassage naturel prime, et ni l’autre rive ni une station éloignée ne permettent de retrait',()=>{
  const s=stations();s.t+=76;
  const target=reach(s);assert.equal(target?.kind,'pierre');
  assert.equal(footInteraction(s).kind,'gather');
  assert.match(JSON.stringify(act(s)),/"ok":true/);
  assert.equal(production(s.buildings[0],s.t)?.remaining,0);
  Object.assign(s.player,{x:2,z:16});assert.doesNotMatch(footInteraction(s).hint,/scierie|potager/);
  s.region='shoal';Object.assign(s.player,{x:.9,z:10});
  assert.doesNotMatch(footInteraction(s).hint,/scierie|potager/);
});
test('un retrait depuis le monde refuse le lot entier sans modifier le carnet si le stock est plein',()=>{
  const s=stations();s.t+=46;Object.assign(s.player,{x:.9,z:10});
  s.atelier={...stock(s),planche:98};
  const before=serialize(s);
  assert.equal(footInteraction(s).hint,'Retirer 3 planches de la scierie');
  assert.deepEqual(act(s),{ok:false,why:'Utilise des planches pour libérer de la place.'});
  assert.equal(serialize(s),before);
  s.atelier.planche=96;
  assert.match(JSON.stringify(act(s)),/"ok":true/);
  assert.equal(s.atelier.planche,99);
});
