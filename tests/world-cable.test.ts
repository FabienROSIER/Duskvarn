import assert from 'node:assert/strict';
import test from 'node:test';
import { createCableRoute } from '../src/cable.ts';
import {
  act, atSea, canPlace, place, dist, gather, isNight, islandToWorld, newWorld, restore, serialize, step, useCable,
  worldCablePose, worldCableRoute, worldCableStatus, type P, type State,
} from '../src/world.ts';

const still = { x: 0, z: 0 };
const dt = 1/60;

function onShoal(seed=42):State {
  const s=newWorld(seed);
  s.dawn=true;s.axe=true;s.visits.ruins=true;s.shoalVisited=true;s.t=1_000;
  s.nav={version:1,mode:'moored',dock:'shoal'};s.region='shoal';
  Object.assign(s.player,worldCableRoute(s).receiver);
  return s;
}

function walk(s:State,goal:P) {
  for(let i=0;i<1_250;i++){
    const gap=dist(s.player,goal);
    if(gap<.15)return;
    step(s,dt,{x:(goal.x-s.player.x)/gap,z:(goal.z-s.player.z)/gap});
  }
  assert.fail(`Destination bloquée : ${JSON.stringify(goal)}, joueur ${JSON.stringify(s.player)}`);
}

function shipped(amount=1):State {
  const s=onShoal();
  const route=worldCableRoute(s);
  // Isolated fixture for ledger/security tests; the walking loop below uses step.
  Object.assign(s.player,route.source);
  assert.ok(useCable(s,{kind:'rig'}).ok);
  assert.ok(useCable(s,{kind:'dispatch',amount}).ok);
  Object.assign(s.player,route.receiver);
  return s;
}

test('les slots v1/v2 restent exacts et la version 3 n’apparaît qu’après le montage réel',()=>{
  const home=newWorld(42),homeRaw=serialize(home);
  const old=restore(homeRaw);assert.ok(old);
  assert.equal(serialize(old),homeRaw);
  assert.equal(old.cable,undefined);
  const s=onShoal(),raw=serialize(s);
  assert.equal(JSON.parse(raw).version,2);
  assert.equal(JSON.parse(raw).cable,undefined);
  assert.equal(worldCableStatus(s).installed,false);
  assert.equal(worldCablePose(s).visible,false);
  assert.equal(useCable(s,{kind:'rig'}).ok,false);
  assert.equal(serialize(s),raw);
  const r=restore(raw);assert.ok(r);
  assert.equal(serialize(r),raw);
  assert.equal(r.shoal.nodes[0],r.shoal.reserve);
  const route=worldCableRoute(r),local=createCableRoute(r.seed);
  assert.deepEqual(route.source,islandToWorld(r.seed,'shoal',local.source));
  assert.equal(route.upper.y,local.upper.y);
  Object.assign(r.player,route.source);
  assert.deepEqual(worldCableStatus(r).actions,['rig']);
  assert.ok(useCable(r,{kind:'rig'}).ok);
  assert.equal(JSON.parse(serialize(r)).version,3);
  assert.equal(worldCablePose(r).visible,true);
});

test('seuls la réserve haute et la réception autorisent l’action précise ; ailleurs rien ne change',()=>{
  const s=onShoal(),r=worldCableRoute(s);
  assert.deepEqual(worldCableStatus(s).actions,[]);
  assert.equal(useCable(s,{kind:'dispatch',amount:1}).ok,false);
  Object.assign(s.player,r.source);
  assert.ok(useCable(s,{kind:'rig'}).ok);
  Object.assign(s.player,r.receiver);
  assert.deepEqual(worldCableStatus(s).actions,[]);
  const ready=serialize(s);assert.equal(useCable(s,{kind:'dispatch',amount:1}).ok,false);
  for(const amount of [0,5,2.1,NaN])assert.equal(useCable(s,{kind:'dispatch',amount}).ok,false);
  assert.equal(serialize(s),ready);
  s.player.x+=2.46;
  assert.equal(worldCableStatus(s).station,null);
  assert.deepEqual(worldCableStatus(s).actions,[]);
  assert.equal(useCable(s,{kind:'dispatch',amount:2}).ok,false);
  Object.assign(s.player,r.source);
  assert.ok(useCable(s,{kind:'dispatch',amount:2}).ok);
  Object.assign(s.player,r.receiver); // fixture de commande de frein, distincte du trajet réel
  assert.deepEqual(worldCableStatus(s).actions,['brake']);
  assert.ok(useCable(s,{kind:'brake'}).ok);
  assert.deepEqual(worldCableStatus(s).actions,['resume']);
  assert.equal(useCable(s,{kind:'invalid'} as never).ok,false);
  assert.equal(s.cable?.phase==='descente'&&s.cable.braked,true);
});

test('le câble se sert du nœud de récolte vivant, même si les métadonnées de la réserve sont copiées',()=>{
  const s=onShoal(),r=worldCableRoute(s);
  const live=s.shoal.nodes[0];
  s.shoal.reserve={...s.shoal.reserve};
  live.left=2;
  assert.equal(s.shoal.reserve.left,4);
  Object.assign(s.player,r.source);
  assert.ok(useCable(s,{kind:'rig'}).ok);
  assert.equal(worldCableStatus(s).maxDispatch,2);
  assert.ok(useCable(s,{kind:'dispatch',amount:1}).ok);
  assert.equal(live.left,1);
  assert.equal(s.bag.pierre,0);
  const resumed=restore(serialize(s));assert.ok(resumed);
  assert.equal(resumed.shoal.reserve,resumed.shoal.nodes[0]);
  assert.equal(resumed.shoal.reserve.left,1);
});

test('boucle marchée : frein, reprise sans avance et récolte manuelle sans recréer la charge',()=>{
  let s=onShoal(),r=worldCableRoute(s);
  walk(s,s.shoal.plateau);walk(s,r.source);
  assert.ok(useCable(s,{kind:'rig'}).ok);
  assert.ok(useCable(s,{kind:'dispatch',amount:2}).ok);
  // Un témoin séparé de frein en cours, position basse d'un ancien carnet.
  Object.assign(s.player,r.receiver);
  for(let i=0;i<50;i++)step(s,dt,still);
  assert.ok(useCable(s,{kind:'brake'}).ok);
  const brakedPose=worldCablePose(s);
  walk(s,s.shoal.plateau);walk(s,r.source);
  assert.ok(gather(s).ok);
  assert.deepEqual(worldCablePose(s),brakedPose);
  assert.deepEqual([s.shoal.nodes[0].left,s.bag.pierre,worldCableStatus(s).enTrajet],[1,1,2]);
  const paused=serialize(s),resumed=restore(paused);assert.ok(resumed);
  assert.equal(serialize(resumed),paused);
  assert.deepEqual(worldCablePose(resumed),brakedPose);
  s=resumed;r=worldCableRoute(s);
  walk(s,s.shoal.plateau);walk(s,r.receiver);
  assert.ok(useCable(s,{kind:'resume'}).ok);
  for(let i=0;i<110&&s.cable?.phase==='descente';i++)step(s,.25,still);
  assert.equal(s.cable?.phase,'reception');
  assert.deepEqual([s.bag.pierre,s.shoal.nodes[0].left,worldCableStatus(s).auQuai],[1,1,2]);
  assert.ok(useCable(s,{kind:'collect'}).ok);
  assert.equal(useCable(s,{kind:'collect'}).ok,false);
  assert.deepEqual([s.bag.pierre,s.shoal.nodes[0].left,worldCableStatus(s).auQuai],[3,1,0]);
  const received=restore(serialize(s));assert.ok(received);
  assert.equal(useCable(received,{kind:'collect'}).ok,false);
  assert.equal(received.bag.pierre,3);
});

test('le câble termine sa descente et son retour sans joueur à la station, même la nuit et en mer',()=>{
  const s=shipped(2),r=worldCableRoute(s);
  s.t=1_593.1;
  const castOff=act(s);assert.ok(castOff!=='voile'&&castOff.ok);
  assert.ok(atSea(s));
  for(let i=0;i<86&&s.cable?.phase==='descente';i++)step(s,.25,still,false,{throttle:1,steer:0});
  const status=worldCableStatus(s);
  assert.ok(isNight(s.t)&&dist(s.player,r.receiver)>14);
  assert.equal(status.phase,'reception');
  assert.equal(status.station,null);
  assert.deepEqual(status.actions,[]);
  assert.equal(status.auQuai,2);
  assert.equal(s.bag.pierre,0);
  assert.equal(useCable(s,{kind:'collect'}).ok,false);

  const returnTrip=shipped(2);
  for(let i=0;i<86&&returnTrip.cable?.phase==='descente';i++)step(returnTrip,.25,still);
  assert.ok(useCable(returnTrip,{kind:'collect'}).ok);
  Object.assign(returnTrip.player,returnTrip.shoal.plateau);
  for(let i=0;i<86&&returnTrip.cable?.phase==='retour';i++)step(returnTrip,.25,still);
  assert.equal(worldCableStatus(returnTrip).phase,'pret');
  assert.equal(returnTrip.bag.pierre,2);
});

test('le slot v3 rejette un sac, une réserve, un temps ou une charge incompatibles',()=>{
  const s=shipped(2),raw=serialize(s);
  function reject(change:(o:any)=>void){
    const invalid=JSON.parse(raw);
    change(invalid);
    assert.equal(restore(JSON.stringify(invalid)),null);
  }
  assert.ok(restore(raw));
  reject(o=>{delete o.cable;});
  reject(o=>o.version=2);
  reject(o=>{o.cable.cable={phase:'aReparer'};});
  reject(o=>o.cable.reserveId='autre');
  reject(o=>o.cable.reserveLeft=4);
  reject(o=>{delete o.voyage.delta[s.shoal.nodes[0].id];});
  reject(o=>o.bag.pierre++);
  reject(o=>o.cable.cable.load=3);
  reject(o=>o.cable.cable.elapsed=worldCableRoute(s).downSeconds);
  reject(o=>o.cable.cable.braked='ok');
  reject(o=>o.voyage.shoalVisited=false);
});

test('un foyer à la cale peut prendre ses pierres dans le bac, sans récolte préalable ni gain en sac',()=>{
  const s=shipped(4),route=worldCableRoute(s);
  s.bag.bois=3;
  const p={x:Math.round(s.player.x),z:Math.round(s.player.z)};
  assert.equal(canPlace(s,'feu',p).ok,false);
  for(let i=0;i<Math.ceil((route.downSeconds+.1)/dt);i++)step(s,dt,still);
  assert.equal(worldCableStatus(s).auQuai,4);
  const loaded=restore(serialize(s))!;
  assert.ok(canPlace(loaded,'feu',p).ok,'le bac arrivé fournit les pierres manquantes');
  assert.equal(worldCableStatus(loaded).auQuai,4,'l’aperçu ne retire rien');
  const before=serialize(loaded);
  assert.equal(place(loaded,'feu',route.source,0).ok,false);
  assert.equal(serialize(loaded),before,'un placement refusé ne retire rien');
  assert.ok(place(loaded,'feu',p,0).ok);
  assert.deepEqual([loaded.bag.bois,loaded.bag.pierre,worldCableStatus(loaded).auQuai],[0,0,1]);
  const reopened=restore(serialize(loaded))!;
  assert.equal(worldCableStatus(reopened).auQuai,1);
  assert.ok(useCable(reopened,{kind:'collect'}).ok);
  assert.equal(reopened.bag.pierre,1);
  assert.equal(reopened.cable?.phase,'retour');
});
test('un bac épuisé par la pose repart à vide et ne peut pas être retiré deux fois',()=>{
  const s=shipped(3),route=worldCableRoute(s);
  s.bag.bois=3;
  for(let i=0;i<Math.ceil((route.downSeconds+.1)/dt);i++)step(s,dt,still);
  const p={x:Math.round(s.player.x),z:Math.round(s.player.z)};
  assert.ok(place(s,'feu',p,0).ok);
  assert.equal(s.cable?.phase,'retour');
  const loaded=restore(serialize(s))!;
  assert.equal(worldCableStatus(loaded).auQuai,0);
  assert.equal(useCable(loaded,{kind:'collect'}).ok,false);
});

for(const seed of [42,233])test('source haute et retour vraiment marchés, livraison hors du sac sans télécommande '+seed,()=>{
 const s=onShoal(seed),r=worldCableRoute(s);const untouched=serialize(s);assert.equal(useCable(s,{kind:'dispatch',amount:4}).ok,false);assert.equal(serialize(s),untouched);
 walk(s,s.shoal.plateau);walk(s,r.source);assert.ok(useCable(s,{kind:'rig'}).ok);assert.ok(useCable(s,{kind:'dispatch',amount:4}).ok);assert.equal(s.shoal.reserve.left,0);
 walk(s,s.shoal.plateau);walk(s,r.receiver);for(let i=0;i<200&&s.cable?.phase==='descente';i++)step(s,.1,still);
 assert.equal(s.bag.pierre,0);assert.equal(worldCableStatus(s).auQuai,4);assert.ok(useCable(s,{kind:'collect'}).ok);assert.equal(s.bag.pierre,4);assert.equal(s.shoal.reserve.left,0);assert.equal(useCable(s,{kind:'collect'}).ok,false);assert.equal(serialize(restore(serialize(s))!),serialize(s));
});
