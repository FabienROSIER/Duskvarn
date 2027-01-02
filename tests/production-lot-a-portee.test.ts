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

// A33 : pose et consommation effectives, budget/point de départ isolés
// pour reproduire une partition native sans perturber la progression.
import * as W from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';
function partitionCamp(kind:'jardin'|'scierie',barrier:'mur'|'porte',ripe:boolean){
  const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});
  s.bag={bois:50,pierre:20,fibre:20,baies:4};
  s.atelier={...W.stock(s),planche:3,corde:2};
  if(barrier==='porte')assert.ok(W.place(s,'etabli',{x:-7.5,z:20},3*Math.PI/2).ok);
  assert.ok(W.place(s,kind,{x:-9,z:17},0).ok);const b=s.buildings.at(-1)!;
  const job=kind==='jardin'?'lin':'sciage';
  if(ripe){assert.ok(W.manage(s,b.id,job).ok);avancer(s,76);assert.equal(W.production(b,s.t)?.remaining,0);}
  assert.ok(W.place(s,barrier,{x:-9,z:18.5},0).ok);
  return {s,b,job};
}
function blockedTransaction(s:W.State,act:()=>W.Result){
  const raw=W.serialize(s),r=act();assert.equal(r.ok,false,r.why);assert.match(r.why,/paroi/);assert.equal(W.serialize(s),raw);
}
for(const kind of ['jardin','scierie'] as const){
 test(kind+' : un mur payé interdit semis/débit et amélioration; détour réel puis paiement exact',()=>{
  const {s,b,job}=partitionCamp(kind,'mur',false);
  for(let i=0;i<60;i++)W.step(s,1/60,{x:0,z:-1});assert.ok(s.player.z>19);
  blockedTransaction(s,()=>W.manage(s,b.id,job));blockedTransaction(s,()=>W.manage(s,b.id,'improve'));
  if(kind==='scierie')blockedTransaction(s,()=>W.quoteSawmill(s,b.id,'launch'));
  for(const p of [{x:-11.3,z:19.8},{x:-11.3,z:17},{x:-10.7,z:17}])marcher(s,p,.1);
  const old={...s.bag};assert.ok(W.manage(s,b.id,job).ok);
  assert.equal(s.bag[kind==='jardin'?'fibre':'bois'],old[kind==='jardin'?'fibre':'bois']-(kind==='jardin'?1:3));
 });
 test(kind+' : lot mûr derrière mur payé, geste de terrain et actions du carnet bloqués sans pertes',()=>{
  const {s,b}=partitionCamp(kind,'mur',true);
  assert.notEqual(W.footInteraction(s).kind,'production');
  const raw=W.serialize(s);assert.equal((W.act(s) as W.Result).ok,false);assert.equal(W.serialize(s),raw);
  for(const action of ['collect','collect-restart','cancel-production'] as const)blockedTransaction(s,()=>W.manage(s,b.id,action,b.batch));
  for(const p of [{x:-11.3,z:19.8},{x:-11.3,z:17},{x:-10.7,z:17}])marcher(s,p,.1);
  const output=kind==='jardin'?s.bag.fibre:W.stock(s).planche;
  assert.ok(W.manage(s,b.id,'collect').ok);assert.equal(kind==='jardin'?s.bag.fibre:W.stock(s).planche,output+(kind==='jardin'?5:3));
  assert.equal(W.manage(s,b.id,'collect').ok,false);
  const end=W.serialize(s);assert.equal(W.serialize(W.restore(end)!),end);
 });
 if(kind==='jardin')test(kind+' : porte fermée puis ouverte par le vrai geste, aucune modification du lot',()=>{
  const {s,b}=partitionCamp(kind,'porte',true);
  blockedTransaction(s,()=>W.manage(s,b.id,'collect'));
  assert.equal(W.footInteraction(s).kind,'porte');assert.ok((W.act(s) as W.Result).ok);
  assert.equal(s.buildings.at(-1)?.doorOpen,true);
  const before=kind==='jardin'?s.bag.fibre:W.stock(s).planche;
  assert.ok(W.manage(s,b.id,'collect').ok);assert.equal(kind==='jardin'?s.bag.fibre:W.stock(s).planche,before+(kind==='jardin'?5:3));
 });
}
