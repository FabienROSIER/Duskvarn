
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contrepoidsDescendantAuQuai} from "./cale-contrepoids-fixture.ts";
import {marcher} from "./premiere-nuit-fixture.ts";
import * as world from '../src/world.ts';
import { COUNTERWEIGHT_CARRY_SPEED } from '../src/contrepoids.ts';
import type { State, P } from '../src/world.ts';

type API=typeof world & {
  worldCarreletStatus:typeof world.worldCarreletStatus;
  useCarrelet:typeof world.useCarrelet;
};
const w=world as API;
const Z={x:0,z:0};
function ready(seed=233){
  const s=w.newWorld(seed);
  Object.assign(s,{t:1000,axe:true,dawn:true,shoalVisited:true,region:'shoal'});
  s.visits.ruins=true;s.nav={version:1,mode:'moored',dock:'shoal'};
  Object.assign(s.player,s.chart.docks.shoal.land,{temp:80});
  return s;
}
function at(s:State,p:P){Object.assign(s.player,p);return s;}
function status(s:State){
  assert.equal(typeof w.worldCarreletStatus,'function','adaptateur réel du carrelet absent');
  const f=w.worldCarreletStatus(s);assert.ok(f);return f;
}
function passes(r:{ok:boolean;why:string}){assert.ok(r.ok,r.why);return r;}
function sample(s:State,seconds:number,dir=Z,sprint=false){
  const dt=1/60;
  for(let t=0;t<seconds-1e-8;t+=dt)w.step(s,Math.min(dt,seconds-t),dir,sprint);
}
const restored=(s:State)=>{const copy=w.restore(w.serialize(s));assert.ok(copy);return copy;};
function mount(s:State){
  const site=status(s).site;
  at(s,site.block);passes(w.useCarrelet(s,'lift'));
  at(s,site.lever);passes(w.useCarrelet(s,'install'));
  return site;
}

test('quatre pierres ordinaires ne réarment pas le carrelet et un carnet simplement visité reste v2',()=>{
  const s=ready(),q=status(s);
  s.bag.pierre=4;
  assert.equal(q.phase,'ground');
  assert.equal(JSON.parse(w.serialize(s)).version,2);
  assert.equal(w.useCarrelet(at(s,q.site.lever),'install').ok,false);
  assert.equal(w.useCarrelet(s,'lower-net').ok,false);
  assert.equal(s.bag.pierre,4);
  assert.equal(status(s).phase,'ground');
  assert.equal(JSON.parse(w.serialize(s)).version,2);
});

test('vrai portage : vitesse et demi-tour, pas de sprint ni pierre, bloc posé près de la cale, rembarquement normal',()=>{
  const s=ready(),q=status(s);
  at(s,q.site.block);
  passes(w.useCarrelet(s,'lift'));
  assert.equal(w.footInteraction(s).kind,'carrelet');
  const before={...s.player},p={x:s.player.x,z:s.player.z};
  sample(s,1,{x:-1,z:0},true);
  assert.ok(Math.abs(w.dist(p,s.player)-4.7*COUNTERWEIGHT_CARRY_SPEED)<.15);
  assert.ok(s.player.stamina>=before.stamina);
  sample(s,.45,{x:1,z:0},true);
  assert.ok(s.player.x>p.x-4.7*COUNTERWEIGHT_CARRY_SPEED);
  assert.equal(s.bag.pierre,0);
  assert.equal(s.shoal.reserve.left,4);
  at(s,s.chart.docks.shoal.land);
  assert.equal(w.footInteraction(s).label,'Poser');
  assert.equal(w.useCarrelet(s,'set-down').ok,true);
  const a=restored(s);
  assert.equal(status(a).phase,'ground');
  assert.ok(w.dist(status(a).blockAt!,a.player)<.001);
  assert.equal(w.footInteraction(a).label,'Rembarquer');
  passes(w.act(a) as {ok:boolean;why:string});assert.ok(w.atSea(a));
});

test('transport : 1 corde validée au départ haut, exclusivité pierre, frein/reprise, unique prise puis montage',()=>{
  let s=ready(),q=status(s),route=w.worldCableRoute(s);
  s.bag.fibre=2;passes(w.assemble(s,'corde'));assert.equal(w.stock(s).corde,1);
  at(s,q.site.block);passes(w.useCarrelet(s,'lift'));
  assert.equal(w.useCarrelet(s,'dispatch').ok,false);
  assert.equal(w.stock(s).corde,1);
  at(s,route.source);passes(w.useCable(s,{kind:'rig'}));
  passes(w.useCarrelet(s,'dispatch'));
  assert.equal(w.stock(s).corde,0);
  assert.equal(w.worldCableStatus(s).reserve,4);
  assert.equal(w.useCable(s,{kind:'dispatch',amount:3}).ok,false);
  assert.equal(w.worldCableStatus(s).enTrajet+w.worldCableStatus(s).auQuai,0);
  sample(s,2);
  assert.equal(status(s).phase,'descending');
  assert.ok(w.worldCablePose(s).progress>0);
  at(s,route.receiver);passes(w.useCarrelet(s,'brake'));s=restored(s);
  const stayed=w.worldCablePose(s).progress;
  sample(s,10);assert.equal(w.worldCablePose(s).progress,stayed);
  passes(w.useCarrelet(s,'resume'));
  sample(s,9);
  assert.equal(status(s).phase,'received');
  assert.equal(w.worldCablePose(s).progress,1);
  passes(w.useCarrelet(s,'lift'));
  assert.equal(w.useCarrelet(s,'lift').ok,false);
  assert.equal(w.useCarrelet(s,'install').ok,false);
  at(s,q.site.lever);passes(w.useCarrelet(s,'install'));
  s=restored(s);assert.equal(status(s).phase,'mounted');
  sample(s,12);
  assert.equal(s.cable?.phase,'pret');
  assert.equal(w.worldCableStatus(s).reserve,4);
  assert.equal(s.bag.pierre,0);
  at(s,route.source);passes(w.useCable(s,{kind:'dispatch',amount:1}));
  assert.equal(w.worldCableStatus(s).reserve,3);
  assert.equal(w.worldCableStatus(s).enTrajet,1);
});

test('filet actif : levée vide, réussite sur le banc, pas de stock et le carnet conserve le premier poisson',()=>{
  let s=ready();mount(s);
  passes(w.useCarrelet(s,'lower-net'));
  sample(s,1);
  passes(w.useCarrelet(s,'raise-net'));
  assert.equal(s.carrelet?.caught,false);
  const oldBag={...s.bag};
  passes(w.useCarrelet(s,'lower-net'));
  sample(s,3.8);
  assert.equal(status(s).net.school,'sur-filet');
  s=restored(s);assert.equal(status(s).net.school,'sur-filet');
  const oldTemp=s.player.temp;
  const landed=passes(w.useCarrelet(s,'raise-net'));
  assert.match(landed.why,/Un poisson dans le filet/);
  assert.equal(s.carrelet?.caught,true);
  assert.equal(s.carrelet.state.net,null);
  assert.equal(w.useCarrelet(s,'raise-net').ok,false);
  assert.equal(restored(s).carrelet?.caught,true);
  assert.equal(s.player.temp,oldTemp);
  assert.deepEqual(s.bag,oldBag);
});

test('vieux v1/v2/v3 conservés ; un v4 manuel n’invente pas de câble pierre, ambiguïtés refusées',()=>{
  const v1=w.newWorld(233),v2=ready(),v3=ready();
  passes(w.useCable(at(v3,w.worldCableRoute(v3).source),{kind:'rig'}));
  sample(v3,1/60); // The original engine records the reserve when actually approached.
  for(const [old,version] of [[v1,1],[v2,2],[v3,3]] as const){
    const raw=w.serialize(old);assert.equal(JSON.parse(raw).version,version);
    assert.equal(w.serialize(w.restore(raw)!),raw);
  }
  mount(v2);const active=JSON.parse(w.serialize(v2));
  assert.equal(active.version,4);assert.equal(active.cable,undefined);
  assert.equal(w.restore(JSON.stringify(active))?.carrelet?.state.block.place,'mounted');
  for(const tamper of [
    {...active,carrelet:undefined},
    {...active,version:2},
    {...active,carrelet:{...active.carrelet,caught:true,state:{...active.carrelet.state,block:{place:'ground',at:{x:12,z:2}}}}},
    {...active,carrelet:{...active.carrelet,caught:true,state:{...active.carrelet.state,seed:42}}},
    {...active,carrelet:{...active.carrelet,rope:17}},
  ])assert.equal(w.restore(JSON.stringify(tamper)),null);
  const q=status(v3);at(v3,q.site.block);passes(w.useCarrelet(v3,'lift'));
  const loaded=JSON.parse(w.serialize(v3));assert.equal(loaded.version,4);assert.equal(loaded.cable.cable.phase,'pret');
  assert.equal(w.restore(JSON.stringify(loaded))?.cable?.phase,'pret');
});

test('les trois sites sont hors du mouillage, un ouvrage ancien force un autre ancrage sans être effacé',()=>{
  for(const seed of [42,233,317]){
    const s=ready(seed),q=status(s);
    assert.ok(w.dist(q.site.net,s.chart.docks.shoal.berth)>8);
    assert.ok(w.dist(q.site.lever,s.chart.docks.shoal.land)>7.8);
    assert.ok(w.dist(q.site.block,s.shoal.reserve)>2.65);
    const fireAt=q.site.block;
    s.bag.bois=3;s.bag.pierre=3;
    at(s,fireAt);passes(w.place(s,'feu',fireAt,0));
    const previous=s.buildings.map(x=>({...x})),slot=status(s);
    assert.notEqual(slot.site.anchor,q.site.anchor);
    assert.deepEqual(s.buildings,previous);
    assert.deepEqual(status(restored(s)).site,slot.site);
  }
});

test('un repli par le froid repose le bloc au dernier sol sûr ; le regain ne le transporte pas à la cale',()=>{
  let s=ready(),q=status(s);s.t=1540;
  at(s,q.site.block);passes(w.useCarrelet(s,'lift'));
  s.player.temp=2;s.player.hp=.21;
  sample(s,.25,{x:-1,z:0});
  assert.equal(s.died,1);
  s=restored(s);
  assert.equal(status(s).phase,'ground');
  assert.ok(w.dist(status(s).blockAt!,q.site.block)<1);
  assert.ok(w.dist(status(s).blockAt!,s.player)>15);
  assert.equal(s.bag.pierre,0);
});

test('un poisson relevé au bon moment permet de repartir du foyer sans attendre la guérison passive',()=>{
  const s=ready(),site=mount(s);
  passes(w.useCarrelet(s,'lower-net'));
  sample(s,3.8);
  passes(w.useCarrelet(s,'raise-net'));
  assert.equal(s.carrelet?.caught,true);
  assert.equal(w.useCarrelet(s,'lower-net').ok,false,'pas d’empilement de poissons');
  const injured=restored(s);
  injured.player.hp=77;
  assert.equal(w.eatCarreletFish(injured).ok,false,'le poisson doit passer au foyer');
  assert.equal(injured.carrelet?.caught,true);

  // Position et foyer valides sur la rive actuelle, sans modifier l’état du carrelet.
  const camp={x:Math.round(s.shoal.lee.x),z:Math.round(s.shoal.lee.z)};
  const fire={...camp,id:'pose-1',kind:'feu' as const,a:0};
  injured.buildings.push(fire);injured.serial=1;
  at(injured,camp);
  assert.equal(w.warmth(injured).fire,true);
  const control=restored(injured),meal=restored(injured);
  const bag={...meal.bag};
  passes(w.eatCarreletFish(meal));
  assert.equal(meal.player.hp,99);
  assert.deepEqual(meal.bag,bag);
  assert.equal(restored(meal).carrelet?.caught,false);
  assert.equal(w.eatCarreletFish(meal).ok,false);
  sample(control,27);
  assert.ok(control.player.hp<meal.player.hp,'le foyer seul ne permet pas de repartir aussi vite');

  const healthy=restored(injured);
  healthy.player.hp=100;
  healthy.player.stamina=80;healthy.meal=0;
  assert.equal(w.eatCarreletFish(healthy).ok,true);
  assert.equal(healthy.carrelet?.caught,false);assert.equal(healthy.player.hp,100);assert.equal(healthy.player.stamina,100);assert.equal(healthy.meal,55);
  assert.equal(restored(healthy).meal,55);sample(healthy,1);assert.ok(healthy.meal<55);
  const full=restored(injured);full.player.hp=full.player.stamina=100;full.meal=55;const raw=w.serialize(full);assert.equal(w.eatCarreletFish(full).ok,false);assert.equal(w.serialize(full),raw);
  assert.ok(w.dist(camp,site.lever)>2);
});

test('une réserve épuisée ne condamne pas le câble si le bloc est réellement porté',()=>{
  const s=ready(),site=status(s).site,route=w.worldCableRoute(s);
  s.shoal.reserve.left=0;s.bag.pierre=4;
  at(s,route.source);assert.equal(w.worldCableStatus(s).actions.includes('rig'),false);
  s.bag.fibre=2;passes(w.assemble(s,'corde'));
  at(s,site.block);passes(w.useCarrelet(s,'lift'));
  at(s,route.source);
  const controls=w.worldCableStatus(s);
  assert.deepEqual(controls.actions,['rig']);
  assert.match(controls.message,/contrepoids/);
  passes(w.useCable(s,{kind:'rig'}));passes(w.useCarrelet(s,'dispatch'));
  assert.equal(w.worldCableStatus(s).reserve,0);
  assert.equal(w.worldCableStatus(s).auQuai,0);
  assert.equal(w.stock(restored(s)).corde,0);
  assert.equal(restored(s).bag.pierre,4);
});

test('relâcher la prise est un geste local, sans coût ni récupération artificielle',()=>{
 const s=ready(),site=mount(s);
 passes(w.useCarrelet(s,'lower-net'));sample(s,4.2);passes(w.useCarrelet(s,'raise-net'));
 assert.equal(s.carrelet?.caught,true);
 at(s,s.chart.docks.shoal.land);
 const before=w.serialize(s);assert.equal(w.releaseCarreletFish(s).ok,false);assert.equal(w.serialize(s),before);
 at(s,site.lever);const bag={...s.bag},hp=s.player.hp;
 passes(w.releaseCarreletFish(s));assert.equal(s.carrelet?.caught,false);assert.deepEqual(s.bag,bag);assert.equal(s.player.hp,hp);
 assert.equal(restored(s).carrelet?.caught,false);assert.equal(w.releaseCarreletFish(s).ok,false);
 passes(w.useCarrelet(s,'lower-net'));sample(s,4.2);passes(w.useCarrelet(s,'raise-net'));
 assert.equal(s.carrelet?.caught,true);
});

test('le vrai contrepoids freiné à la réception indique de desserrer le frein, même après reprise',()=>{
  let s=contrepoidsDescendantAuQuai(),route=w.worldCableRoute(s);
  assert.match(w.objective(s),/contrepoids descend/);
  const bag={...s.bag},rope=w.stock(s).corde;
  passes(w.useCarrelet(s,'brake'));
  const raw=w.serialize(s);s=restored(s);
  assert.equal(w.serialize(s),raw);
  const stopped=w.worldCablePose(s).progress;
  sample(s,3);assert.equal(w.worldCablePose(s).progress,stopped);
  assert.equal(status(s).haul?.action,'resume');
  assert.equal(w.objective(s),'Carrelet · desserre le frein');
  assert.deepEqual(w.worldCableGuidance(s),{target:route.receiver,reach:2.45,label:'Manivelle',objective:'Carrelet · desserre le frein'});
  passes(w.useCarrelet(s,'resume'));
  assert.match(w.objective(s),/contrepoids descend/);
  sample(s,route.downSeconds);assert.match(w.objective(s),/récupère le contrepoids/);
  passes(w.useCarrelet(s,'lift'));
  assert.deepEqual(s.bag,bag);assert.equal(w.stock(s).corde,rope);
  assert.equal(s.died,0);
});

test('après le montage, le vrai bac vide au frein indique le retour utile à la cale',()=>{
  let s=contrepoidsDescendantAuQuai(),route=w.worldCableRoute(s);
  sample(s,route.downSeconds);passes(w.useCarrelet(s,'lift'));passes(w.useCarrelet(s,'brake'));
  assert.equal(status(s).carrying,true);assert.match(w.objective(s),/Contrepoids ·/);
  marcher(s,status(s).site.lever,1.3);passes(w.useCarrelet(s,'install'));
  assert.equal(status(s).phase,'mounted');assert.equal(status(s).braked,true);
  const bag={...s.bag},rope=w.stock(s).corde;
  s=restored(s);
  assert.equal(w.objective(s),'Goulet noir · desserre le frein à la cale');
  assert.deepEqual(w.worldCableGuidance(s)?.target,route.receiver);
  marcher(s,route.receiver,1.6);assert.equal(status(s).haul?.action,'resume');
  passes(w.useCarrelet(s,'resume'));sample(s,route.returnSeconds+.1);
  assert.equal(w.objective(s),'Goulet noir · exploration libre');
  assert.equal(status(s).ownsCable,false);assert.deepEqual(s.bag,bag);assert.equal(w.stock(s).corde,rope);
});

test('bac vide du contrepoids freiné : aucune tâche si la réserve est réellement épuisée',()=>{
  const s=contrepoidsDescendantAuQuai(),route=w.worldCableRoute(s);
  sample(s,route.downSeconds);passes(w.useCarrelet(s,'lift'));passes(w.useCarrelet(s,'brake'));
  marcher(s,status(s).site.lever,1.3);passes(w.useCarrelet(s,'install'));
  marcher(s,s.shoal.lee,.7);marcher(s,s.shoal.reserve,2.1);
  assert.equal(w.reach(s),s.shoal.reserve);
  for(let i=0;i<4;i++)passes(w.gather(s));
  assert.equal(s.shoal.reserve.left,0);assert.equal(status(s).braked,true);
  assert.equal(w.worldCableGuidance(s),null);
  assert.equal(w.objective(s),'Goulet noir · exploration libre');
});
