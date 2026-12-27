import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act,carreletFishBlocker,eatCarreletFish,footInteraction,restore,serialize,useCarrelet,warmth,worldCarreletStatus} from '../src/world.ts';

const raw:Record<string,string>=JSON.parse(readFileSync(new URL('./fixtures/premier-poisson-etats.json',import.meta.url),'utf8'));
function ouvrir(key:string){const s=restore(raw[key]);assert(s);assert.equal(serialize(s),raw[key]);return s;}

test('en bonne santé, un premier poisson va en réserve sans promettre de cuisson immédiate',()=>{
  const s=ouvrir('banc');
  assert.equal(s.player.hp,100);assert.equal(warmth(s).fire,false);
  assert.equal(worldCarreletStatus(s)?.net.school,'sur-filet');
  assert.equal(carreletFishBlocker(s),'Pas de poisson');
  const prise=act(s);assert(prise!=='voile'&&prise.ok);
  assert.equal(s.carrelet?.caught,true);assert.equal(s.carrelet.state.net,null);
  const dur=serialize(s);
  const relance=act(s);assert(relance!=='voile'&&!relance.ok);
  const direct=useCarrelet(s,'lower-net');assert(!direct.ok);
  const repas=eatCarreletFish(s);assert(!repas.ok);
  assert.deepEqual({prise:prise.why,presDuLevier:footInteraction(s).hint,relance:relance.why,direct:direct.why,repas:repas.why},
    {prise:'Un poisson dans le filet, gardé en réserve. Braise-le au foyer pour récupérer vie et souffle.',presDuLevier:'Poisson en réserve · braise-le au foyer. Fabrication → Survie.',
      relance:'Poisson en réserve · braise-le au foyer. Fabrication → Survie.',direct:'Poisson en réserve · braise-le au foyer. Fabrication → Survie.',repas:'Foyer allumé requis'});
  assert.equal(serialize(s),dur);assert.equal(ouvrir('sainFoyer').player.hp,100);
});

test('la consommation donne un repas même à vie pleine, mais exige le vrai foyer allumé',()=>{
  const sain=ouvrir('sainFoyer'),blesseSansFoyer=ouvrir('blesseSansFoyer'),blesseFoyer=ouvrir('blesseFoyer');
  assert(warmth(sain).fire&&sain.player.hp===100);
  assert.equal(carreletFishBlocker(sain),'');
  assert.ok(eatCarreletFish(sain).ok);assert.equal(sain.player.hp,100);assert.equal(sain.meal,55);assert.equal(sain.carrelet?.caught,false);assert.equal(eatCarreletFish(sain).ok,false);
  assert(blesseSansFoyer.player.hp<100&&!warmth(blesseSansFoyer).fire);
  assert.equal(carreletFishBlocker(blesseSansFoyer),'Foyer allumé requis');
  assert(!eatCarreletFish(blesseSansFoyer).ok);assert.equal(serialize(blesseSansFoyer),raw.blesseSansFoyer);
  assert(blesseFoyer.player.hp<100&&warmth(blesseFoyer).fire);
  const pv=blesseFoyer.player.hp,sac={...blesseFoyer.bag};
  assert(eatCarreletFish(blesseFoyer).ok);assert.equal(blesseFoyer.player.hp,Math.min(pv+22,100));
  assert.equal(blesseFoyer.carrelet?.caught,false);assert.deepEqual(blesseFoyer.bag,sac);
  assert(!eatCarreletFish(blesseFoyer).ok);
});
