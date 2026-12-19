import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/world.ts';

function shoal(){
  const s=game.newWorld(42);
  Object.assign(s,{t:1720,region:'shoal',axe:true,dawn:true,shoalVisited:true,nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;
  const site={...s.shoal.plateau};
  Object.assign(s.player,site,{temp:28});
  s.bag={bois:40,pierre:20,fibre:20,baies:1};
  assert.ok(game.place(s,'toit',site,0).ok);
  assert.ok(game.place(s,'feu',site,0).ok);
  for(let dx=7;dx>=-7;dx--){
    const point={x:site.x+dx,z:site.z+5};
    if(game.worldHeight(s.seed,point.x,point.z)<.36)continue;
    Object.assign(s.player,point);
    return {s,site};
  }
  throw Error('Aucun terrain découvert près du camp');
}
test('froid sous la pluie : seule une halte réellement chaude reçoit un cap, sans changer l’objectif',()=>{
  const {s,site}=shoal(),before=game.serialize(s),objective=game.objective(s);
  const target=game.shoalColdHalt(s);
  assert.ok(target);
  assert.ok(game.dist(target,site)<2.45);
  assert.equal(game.objective(s),objective);
  assert.equal(game.serialize(s),before);
  const withCamp=s.buildings;
  s.buildings=withCamp.filter(b=>b.kind!=='toit');
  assert.equal(game.shoalColdHalt(s),null);
  s.buildings=withCamp.filter(b=>b.kind!=='feu');
  assert.equal(game.shoalColdHalt(s),null);
  s.buildings=withCamp;
  s.player.x+=40;
  assert.equal(game.shoalColdHalt(s),null);
});
test('le repère disparaît au vrai couvert, par temps clément, avec de la chaleur ou sur une autre rive',()=>{
  const {s,site}=shoal();
  const prior={...s.player};
  Object.assign(s.player,site);
  assert.equal(game.shoalColdHalt(s),null);
  Object.assign(s.player,prior,{temp:36});
  assert.equal(game.shoalColdHalt(s),null);
  assert.ok(game.shoalColdHalt(s,true),'un cap déjà ouvert ne disparaît pas dans la chaleur du foyer avant le toit');
  s.player.temp=60;
  assert.equal(game.shoalColdHalt(s,true),null);
  s.player.temp=28;s.t=988;
  assert.equal(game.shoalColdHalt(s),null);
  s.t=1720;s.region='home';
  assert.equal(game.shoalColdHalt(s),null);
});
test('si un meuble occupe le centre du toit, le repère aboutit sur un autre point chaud',()=>{
  const {s,site}=shoal();
  s.buildings.push({id:'pose-3',kind:'etabli',...site,a:0});
  const target=game.shoalColdHalt(s);
  assert.ok(target);
  assert.ok(game.dist(site,target)>.4&&game.dist(site,target)<2.45,target&&JSON.stringify(target));
  Object.assign(s.player,target);
  assert.deepEqual(game.warmth(s),{covered:true,fire:true});
});
