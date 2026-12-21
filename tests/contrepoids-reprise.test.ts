import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {archipelagoSheet,shoalSheet} from '../src/carnet.ts';
import {act,canLiftQuayCounterweight,dist,footInteraction,isWet,newWorld,restore,serialize,useCarrelet,worldCarreletStatus,type State} from '../src/world.ts';
import {avancer,jusqua,marcher,sousRoche} from './premiere-nuit-fixture.ts';

// Portage joué sous la pluie sur 233, puis attente immobile du vrai moteur. Rien n'est attribué au carnet.
const last=readFileSync(new URL('./fixtures/contrepoids-dernier-souffle-233.v5.json',import.meta.url),'utf8');
const marker=(s:State)=>shoalSheet(s)?.marks.find(m=>m.id==='contrepoids');
function reveil(){
  const s=restore(last)!;
  assert.ok(isWet(s.t)&&!s.died&&worldCarreletStatus(s)?.carrying&&s.player.hp>0);
  avancer(s,.50);assert.equal(s.died,1);assert.equal(s.region,'shoal');return s;
}
const bank={x:132.86,z:.10}; // Dalle côté lever, à pied et hors des 2,8 m du canot.

test('la carte note la position réelle du bloc tombé et non celle de la réserve',()=>{
  const s=reveil(),r=restore(serialize(s))!;
  const bloc=worldCarreletStatus(r)!;
  assert.ok(dist(bloc.blockAt!,bloc.site.block)>9);
  assert.ok(dist(bloc.blockAt!,r.shoal.reserve)>12);
  const point=marker(r);
  assert.ok(point,'le point déplacé reste consultable après réouverture');
  // Projection à 3 px/m du vrai relevé (156.406329, 7.985992), centre d'île (155, 0).
  assert.deepEqual(point,{id:'contrepoids',label:'Contrepoids posé',x:104.22,y:75.14});
});

test('le levier renvoie le joueur à la carte après la chute, pas au lieu de prise original',()=>{
  const s=reveil();marcher(s,bank,.16);
  assert.match(footInteraction(s).hint,/contrepoids posé.*carte/i);
  assert.doesNotMatch(footInteraction(s).hint,/près de la réserve haute/);
});

test('seul le bloc laissé au sol est marqué et les deux gestes restent vrais à la cale',()=>{
  const before=restore(last)!;assert.equal(marker(before),undefined);
  const s=reveil(), fish=worldCarreletStatus(s)!;
  marcher(s,s.shoal.plateau,1.1);marcher(s,fish.blockAt!,1.27);
  assert.ok(act(s).ok);assert.equal(worldCarreletStatus(s)?.phase,'held');assert.equal(marker(s),undefined);
  marcher(s,s.shoal.plateau,1.1);marcher(s,s.chart.docks.shoal.land,.34);
  assert.ok(useCarrelet(s,'set-down').ok);
  assert.equal(footInteraction(s).label,'Rembarquer');
  assert.ok(canLiftQuayCounterweight(s));
  assert.ok(marker(s),'un dépôt volontaire loin du point initial est aussi noté');
  assert.ok(useCarrelet(s,'lift').ok);
  marcher(s,fish.site.lever,1.47);assert.ok(act(s).ok);
  assert.equal(worldCarreletStatus(s)?.phase,'mounted');assert.equal(marker(s),undefined);
  assert.equal(s.died,1);
});

test('poser le bloc dans sa zone d’origine ne dévoile aucun nouveau repère',()=>{
  const s=reveil(), fish=worldCarreletStatus(s)!;
  marcher(s,s.shoal.plateau,1.13);marcher(s,fish.blockAt!,1.23);
  assert.ok(act(s).ok);marcher(s,fish.site.block,.42);
  assert.ok(useCarrelet(s,'set-down').ok);assert.equal(worldCarreletStatus(s)?.phase,'ground');
  assert.equal(marker(s),undefined);
});

test('la carte de l’archipel ne dévoile pas le Goulet avant le premier accostage',()=>{
  const s=newWorld(233);sousRoche(s);jusqua(s,900.01);
  assert.ok(s.dawn&&!s.shoalVisited);
  assert.equal(shoalSheet(s),null);
  assert.deepEqual(archipelagoSheet(s)?.marks.map(({id,label})=>[id,label]),[
    ['joueur','Toi'],['rivage','Le Rivage'],['autre-cote','Côte inconnue']
  ]);
});
