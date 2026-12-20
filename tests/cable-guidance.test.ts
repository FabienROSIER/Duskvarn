import assert from 'node:assert/strict';
import test from 'node:test';
import {discover,dist,gather,newWorld,objective,restore,serialize,step,useCable,worldCableGuidance,worldCableRoute,worldCableStatus} from '../src/world.ts';

function onShoal(){
  const s=newWorld(42);
  s.t=1030;s.dawn=true;s.axe=true;s.visits.ruins=true;
  s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
  Object.assign(s.player,s.chart.docks.shoal.land);
  return s;
}

test('le cap du Goulet n’intervient que pour le bac effectivement chargé',()=>{
  const s=onShoal(),route=worldCableRoute(s);
  assert.equal(worldCableGuidance(s),null);
  assert.equal(objective(s),'Goulet noir · exploration libre');
  Object.assign(s.player,s.shoal.plateau);
  assert.equal(worldCableGuidance(s),null);
  Object.assign(s.player,route.source);
  assert.equal(useCable(s,{kind:'rig'}).ok,true);
  assert.deepEqual(worldCableGuidance(s)?.target,route.source);
  assert.equal(objective(s),'Bac prêt · basalte disponible');
  Object.assign(s.player,route.receiver);
  assert.equal(useCable(s,{kind:'dispatch',amount:1}).ok,true);
  assert.equal(worldCableStatus(s).enTrajet,1);
  assert.equal(s.bag.pierre,0);
  assert.match(objective(s),/bac descend/i);
  assert.deepEqual(worldCableGuidance(s)?.target,route.receiver);
  assert.doesNotMatch(objective(s),/rentrer|retour/i);

  for(let i=0;i<Math.ceil((route.downSeconds+.1)/.05);i++)step(s,.05,{x:0,z:0});
  assert.equal(worldCableStatus(s).auQuai,1);
  assert.equal(s.bag.pierre,0);
  assert.match(objective(s),/récupère la charge/i);
  assert.deepEqual(worldCableGuidance(s)?.target,route.receiver);
  assert.doesNotMatch(objective(s),/rentrer|retour/i);

  assert.equal(useCable(s,{kind:'collect'}).ok,true);
  assert.equal(s.bag.pierre,1);
  assert.equal(objective(s),'Goulet noir · exploration libre');
  assert.equal(worldCableGuidance(s),null);
});

test('la récolte à la main ne rend pas le câble obligatoire',()=>{
  const s=onShoal();
  Object.assign(s.player,s.shoal.reserve);
  assert.equal(gather(s).ok,true);
  assert.equal(s.bag.pierre,1);
  assert.equal(s.cable,undefined);
  const bytes=serialize(s);
  assert.equal(objective(s),'3 pierres restantes');
  assert.equal(worldCableGuidance(s)?.label,'Ramasser encore');
  assert.equal(serialize(s),bytes,'le repère ne change pas la partie');

  const resumed=restore(bytes)!;
  assert.equal(resumed.shoal.nodes[0].left,3);
  assert.match(objective(resumed),/3 pierres restantes/i);
  Object.assign(resumed.player,resumed.chart.docks.shoal.land);
  assert.equal(worldCableGuidance(resumed),null);
  assert.equal(objective(resumed),'Goulet noir · exploration libre');
  assert.equal(resumed.shoal.nodes[0].left,3,'le retour reste facultatif et la réserve attend');
  Object.assign(resumed.player,resumed.shoal.reserve);
  assert.ok(gather(resumed).ok);assert.ok(gather(resumed).ok);
  assert.match(objective(resumed),/1 pierre restante/i);
  assert.ok(gather(resumed).ok);
  assert.equal(worldCableGuidance(resumed),null);
  assert.equal(objective(resumed),'Goulet noir · exploration libre');
});

test('le vrai accès au plateau reste praticable sur 32 graines sans cap de carrière ni carte devinée',()=>{
  for(let seed=0;seed<32;seed++){
    const s=newWorld(seed);
    s.axe=s.dawn=s.visits.ruins=s.shoalVisited=true;s.t=1030;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
    const land=s.chart.docks.shoal.land,plateau=s.shoal.plateau;
    Object.assign(s.player,land);
    assert.equal(worldCableGuidance(s),null);
    const dx=plateau.x-land.x,dz=plateau.z-land.z,r=Math.hypot(dx,dz);
    for(let i=0;i<360&&dist(s.player,plateau)>1.4;i++)step(s,1/60,{x:dx/r,z:dz/r});
    assert.ok(dist(s.player,plateau)<=1.4,'plateau inaccessible, graine '+seed);
    assert.equal(worldCableGuidance(s),null);
    assert.equal(s.shoalReserveSeen,undefined);
    Object.assign(s.player,s.shoal.reserve);discover(s);
    assert.equal(s.shoalReserveSeen,true);
    assert.equal(worldCableGuidance(s)?.label,'Réserve haute');
    Object.assign(s.player,land);
    assert.equal(worldCableGuidance(s),null,'un repère connu reste sur la carte, pas en ordre de marche');
    assert.equal(s.shoal.reserve.left,4);
  }
});

test('un bac vide arrêté au retour indique le frein à la cale si la réserve peut encore servir',()=>{
  const s=onShoal(),route=worldCableRoute(s);
  Object.assign(s.player,route.source);
  assert.equal(useCable(s,{kind:'rig'}).ok,true);
  Object.assign(s.player,route.receiver);
  assert.equal(useCable(s,{kind:'dispatch',amount:1}).ok,true);
  for(let i=0;i<Math.ceil((route.downSeconds+.1)/.05);i++)step(s,.05,{x:0,z:0});
  assert.equal(useCable(s,{kind:'collect'}).ok,true);
  assert.equal(worldCableGuidance(s),null);
  const stopped=useCable(s,{kind:'brake'});
  assert.equal(stopped.ok,true);
  assert.match(stopped.why,/bac vide/i);
  assert.match(worldCableStatus(s).message,/au frein.*desserre/i);
  assert.deepEqual(worldCableStatus(s).actions,['resume']);
  Object.assign(s.player,s.shoal.plateau);
  assert.deepEqual(worldCableGuidance(s)?.target,route.receiver);
  assert.match(objective(s),/desserre le frein à la cale/i);
  assert.deepEqual(worldCableStatus(s).actions,[]);
  Object.assign(s.player,route.receiver);
  assert.equal(useCable(s,{kind:'resume'}).ok,true);
  assert.equal(worldCableGuidance(s),null);
  assert.equal(objective(s),'Goulet noir · exploration libre');
});

test('après la dernière charge, le frein du bac vide ne crée pas une fausse tâche',()=>{
  const s=onShoal(),route=worldCableRoute(s);
  Object.assign(s.player,route.source);
  assert.equal(useCable(s,{kind:'rig'}).ok,true);
  Object.assign(s.player,route.receiver);
  assert.equal(useCable(s,{kind:'dispatch',amount:route.reserveMax}).ok,true);
  for(let i=0;i<Math.ceil((route.downSeconds+.1)/.05);i++)step(s,.05,{x:0,z:0});
  assert.equal(useCable(s,{kind:'collect'}).ok,true);
  assert.equal(useCable(s,{kind:'brake'}).ok,true);
  assert.equal(worldCableStatus(s).reserve,0);
  assert.equal(worldCableGuidance(s),null);
  assert.equal(objective(s),'Goulet noir · exploration libre');
});
