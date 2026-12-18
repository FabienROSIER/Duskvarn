import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld, step, gather, craft, place, choose, useCargo, serialize, restore, attack, canPlace, warmth, objective} from '../src/world.ts';
test('récolte, outil et coûts de construction sont réels', () => {
  const s=newWorld(421);
  const wood=s.nodes.find(n=>n.kind==='bois')!;
  s.player.x=wood.x;s.player.z=wood.z;
  const stock=wood.left;
  assert.ok(gather(s).ok);assert.equal(s.bag.bois,1);assert.equal(wood.left,stock-1);
  assert.equal(craft(s).ok,false);
  Object.assign(s.bag,{bois:10,pierre:8,fibre:4});
  assert.ok(craft(s).ok);assert.equal(s.bag.bois,8);assert.ok(s.axe);
  const spot=site(s,'feu'); assert.ok(place(s,'feu',spot,0).ok);
  assert.equal(s.bag.bois,5);assert.equal(s.bag.pierre,3); assert.equal(s.buildings.length,1);
  assert.equal(place(s,'feu',spot,0).ok,false);assert.equal(s.bag.bois,5);
});
function site(s: ReturnType<typeof newWorld>,kind:'feu'|'mur'|'toit'){
  for(let ix=-4;ix<=4;ix++)for(let iz=-4;iz<=4;iz++){
    const p={x:Math.round(s.player.x+ix),z:Math.round(s.player.z+iz)};
    if(canPlace(s,kind,p).ok)return p;
  }
  throw Error('Aucun terrain disponible');
}
test('choisir la toile puis changer de camp ne duplique pas la cargaison', () => {
  const s=newWorld(620);s.player.x=s.rack.x;s.player.z=s.rack.z;
  assert.ok(choose(s,'treuil').ok); assert.equal(choose(s,'toit').ok,false);
  for(let i=0;i<80;i++)step(s,0.2,{x:0,z:0});
  assert.equal(s.cargo,'livre');assert.equal(s.bag.pierre,0);
  assert.ok(useCargo(s).ok);assert.equal(s.bag.pierre,3);assert.equal(useCargo(s).ok,false);
  assert.equal(restore(serialize(s))?.cargo,'pris');
});
test('le toit coupe la pluie, le foyer réchauffe même sous un temps froid', () => {
  const s=newWorld(620);
  s.t=585; s.bag.bois=20;s.bag.pierre=10;s.bag.fibre=10;
  const p=site(s,'feu');
  assert.equal(warmth(s).covered,false);
  place(s,'feu',p,0);s.player.x=p.x;s.player.z=p.z;
  assert.equal(warmth(s).fire,true);
  assert.equal(warmth(s).covered,false);
  s.t=700; assert.equal(warmth(s).fire,false);
  place(s,'toit',p,0);
  assert.equal(warmth(s).covered,true);
  assert.equal(warmth(s).fire,true);
});
test('l’alerte précède la charge et la hache modifie vraiment le combat', () => {
  const s=newWorld(12); s.t=720;
  step(s,0.1,{x:0,z:0});assert.ok(s.enemy);
  const e=s.enemy!;e.x=s.player.x;e.z=s.player.z+2.4;
  step(s,0.1,{x:0,z:0});assert.equal(e.phase,'alerte');
  s.axe=true;s.player.a=0;assert.ok(attack(s).ok);assert.ok(e.hp<42);
  for(let i=0;i<22;i++)step(s,0.1,{x:1,z:0});
  assert.ok(s.player.hp>0);
});
test('restaurer valide les données, le temps fermé ne s’écoule pas', () => {
  const s=newWorld(91);s.t=755.25;s.bag.bois=8;
  const clean=serialize(s);
  assert.equal(restore(clean)?.t,755.25);assert.equal(restore(clean)?.bag.bois,8);
  assert.equal(restore('{}'),null);assert.equal(restore(clean.replace('755.25','1e999')),null);
  const bad=JSON.parse(clean); bad.delta={'inconnu':0};
  assert.equal(restore(JSON.stringify(bad)),null);
});
test('un survivant peut atteindre le matin sans tuer le Fend-Sel', () => {
  const s=newWorld(91); s.t=899.95; s.visits.ruins=true;
  step(s,0.1,{x:0,z:0});assert.ok(s.dawn);
  assert.match(objective(s),/aube|ruines/i);
});
