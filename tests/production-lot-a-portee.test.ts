import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act,dist,footInteraction,manage,production,reach,restore,serialize,stock,transferCrate,type State} from '../src/world.ts';
import {avancer} from './premiere-nuit-fixture.ts';

// Graine 3014 : caisse et bois réellement récoltés, 32 lots mûrs récupérés et une planche taillée.
const raw=readFileSync(new URL('./fixtures/lot-retirable-stock-3014.v1.json',import.meta.url),'utf8');
function camp(){
  const s=restore(raw)!;
  const saw=s.buildings.find(b=>b.kind==='scierie')!,garden=s.buildings.find(b=>b.kind==='jardin')!;
  assert.ok(!reach(s)&&dist(saw,s.player)<dist(garden,s.player)&&dist(garden,s.player)<3.5);
  assert.equal(stock(s).planche,97);assert.equal(production(saw,s.t)?.remaining,0);assert.equal(production(garden,s.t)?.remaining,0);
  return {s,saw,garden};
}
function noAction(s:State){const before=serialize(s);footInteraction(s);footInteraction(s);assert.equal(serialize(s),before);}

test('la scierie plus proche mais pleine ne prend pas le geste du potager mûr',()=>{
  const {s,saw,garden}=camp();noAction(s);
  const target=footInteraction(s);
  assert.equal(target.kind,'production');if(target.kind!=='production')throw Error('Lot attendu');
  assert.equal(target.building,garden,'deux lots à portée : seul le lin passe dans le sac');
  assert.equal(target.canCollect,true);
  assert.deepEqual(act(s),{ok:true,why:'Récolte · +5 fibres'});
  assert.equal(s.bag.fibre,5);assert.equal(stock(s).planche,97);assert.ok(saw.batch);assert.equal(garden.batch,undefined);
});

test('le seul lot bloqué conserve le bon refus et se récupère après une vraie dépense de planches',()=>{
  const {s,saw,garden}=camp();assert.ok(manage(s,garden.id,'collect').ok);
  const target=footInteraction(s);
  assert.equal(target.kind,'production');if(target.kind!=='production')throw Error('Lot attendu');
  assert.equal(target.building,saw);assert.equal(target.canCollect,false);
  const before=serialize(s);
  assert.deepEqual(act(s),{ok:false,why:'Utilise des planches pour libérer de la place.'});assert.equal(serialize(s),before);
  const box=s.buildings.find(b=>b.kind==='casier')!;assert.ok(transferCrate(s,box.id,'bois','deposit').ok);
  assert.equal(stock(s).planche,97);assert.equal(s.bag.bois,5);assert.ok(saw.batch);
  assert.ok(manage(s,garden.id,'improve').ok);assert.equal(stock(s).planche,95);
  assert.deepEqual(act(s),{ok:true,why:'Récolte · +3 planches'});assert.equal(stock(s).planche,98);assert.equal(saw.batch,undefined);
  assert.notDeepEqual(act(s),{ok:true,why:'Récolte · +3 planches'});
  assert.equal(stock(restore(serialize(s))!).planche,98);
});

test('quand les deux lots sont retirables, le plus proche reste prioritaire',()=>{
  const {s,saw,garden}=camp();assert.ok(manage(s,garden.id,'collect').ok);assert.ok(manage(s,garden.id,'improve').ok);
  assert.ok(manage(s,garden.id,'lin').ok);avancer(s,37.55);assert.equal(production(garden,s.t)?.remaining,0);
  noAction(s);assert.equal(stock(s).planche,95);
  const target=footInteraction(s);assert.equal(target.kind,'production');if(target.kind!=='production')throw Error('Lot attendu');
  assert.equal(target.building,saw);assert.equal(target.canCollect,true);
  assert.deepEqual(act(s),{ok:true,why:'Récolte · +3 planches'});assert.ok(garden.batch);
  assert.deepEqual(act(s),{ok:true,why:'Récolte · +5 fibres'});
});
