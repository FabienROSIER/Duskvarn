import assert from 'node:assert/strict';
import test from 'node:test';
import {
  act, atSea, attack, boatPose, canPlace, choosePassage, craft, discover, dist, gather,
  heightAt, islandHeight, islandToLocal, islandToWorld, navigationUnlocked, newWorld, passagePreview, place,
  restore, serialize, step, warmth, worldHeight, type P, type State,
} from '../src/world.ts';

const TICK = 0.025;
const STILL = { x: 0, z: 0 };
const clamp = (n: number) => Math.min(1, Math.max(-1, n));
const SEEDS = [
  0, 1, 2, 3, 5, 8, 13, 21, 34, 42, 55, 89, 144, 233, 377, 610,
  987, 1597, 2584, 4181, 6765, 10946, 17711, 28657, 65535, 80917, 1073741824,
  2147483647, -2147483648, -32127, -1, 4294967294,
];

function ready(seed: number) {
  const s = newWorld(seed);
  // A prequalified first-island save at the actual quay; no shortcuts after casting off.
  Object.assign(s.player, s.rack);
  Object.assign(s.bag, { bois: 4, pierre: 0, fibre: 3, baies: 0 });
  s.t = 1520;
  s.dawn = true;
  s.axe = true;
  s.visits.ruins = true;
  discover(s);
  return s;
}

function action(s: State) {
  const result = act(s);
  assert.notEqual(result, 'voile');
  if (result === 'voile') throw Error('Action voyage attendue');
  assert.ok(result.ok, result.why);
  return result;
}

function walk(s: State, goal: P) {
  for (let i = 0; i < 850; i++) {
    const gap = dist(s.player, goal);
    if (gap < 0.15) return;
    step(s, TICK, { x: (goal.x - s.player.x) / gap, z: (goal.z - s.player.z) / gap });
  }
  assert.fail(`Trajet à pied bloqué vers ${JSON.stringify(goal)}, joueur ${JSON.stringify(s.player)}`);
}

function drive(s: State, targets: readonly P[], saveAtSea = false): State {
  let reopened = false, moves = 0;
  for (let i = 0; i < targets.length; i++) {
    const point = targets[i];
    const berth = i === targets.length - 1;
    let done = false;
    for (let j = 0; j < 1400; j++) {
      assert.ok(atSea(s));
      const boat = boatPose(s), delta = dist(boat, point);
      if ((!berth && delta < 1.8) || (berth && delta < 2.15 && Math.abs(boat.speed) < 0.58)) {
        done = true;
        break;
      }
      const desired = Math.atan2(point.x - boat.x, point.z - boat.z) - boat.heading;
      const turn = Math.atan2(Math.sin(desired), Math.cos(desired));
      const throttle = (Math.abs(turn) > 0.63 || (berth && delta < 2.05)) ? 0
        : berth && delta < 7 ? Math.max(0.28, Math.min(0.65, (delta - 1.4) / 5)) : 1;
      step(s, TICK, STILL, false, { steer: clamp(turn * 2.8), throttle });
      moves++;
      assert.ok(dist(boat, boatPose(s)) < 0.19, 'une trame ne téléporte pas le canot');
      assert.equal(worldHeight(s.seed, s.player.x, s.player.z), 0);
      assert.ok(dist(s.player, boatPose(s)) < 1e-8, 'joueur et canot doivent rester ensemble');
      if (saveAtSea && !reopened && moves > 175) {
        const raw = serialize(s), next = restore(raw);
        assert.ok(next, 'la sauvegarde doit se rouvrir en pleine mer');
        assert.equal(serialize(next), raw, 'ni temps, ni inventaire, ni pose modifiés à la reprise');
        assert.deepEqual(boatPose(next), boatPose(s));
        s = next;
        reopened = true;
      }
    }
    assert.ok(done, `Graine ${s.seed} : le canot n’atteint pas le repère ${i} : ${JSON.stringify(boatPose(s))}, cible ${JSON.stringify(point)}`);
  }
  assert.ok(!saveAtSea || reopened, 'la fermeture en mer a effectivement eu lieu');
  return s;
}

test('un ancien slot reste v1 et conserve exactement ses données et son relief', () => {
  const initial = ready(42);
  initial.choice = 'treuil';
  initial.cargo = 'pris';
  initial.nodes[0].left = 1;
  initial.buildings.push({ id: 'pose-1', kind: 'feu', x: initial.spawn.x, z: initial.spawn.z, a: 0 });
  initial.serial = 1;
  const raw = JSON.stringify({
    version: 1, generator: 1, seed: initial.seed, t: initial.t, player: initial.player,
    bag: initial.bag, buildings: initial.buildings, enemy: initial.enemy, choice: initial.choice,
    cargo: initial.cargo, launchAt: initial.launchAt, axe: initial.axe, visits: initial.visits,
    dawn: initial.dawn, died: initial.died, meal: initial.meal, enemySeen: initial.enemySeen,
    serial: initial.serial, seen: initial.seen, delta: { [initial.nodes[0].id]: 1 },
  });
  const decoded = restore(raw);
  assert.ok(decoded);
  assert.equal(serialize(decoded), raw);
  assert.deepEqual(decoded.nodes, initial.nodes);
  for (const x of [-70, -34, 0, 5, 37, 68]) for (const z of [-55, -12, 0, 24, 58]) {
    assert.equal(worldHeight(42, x, z), heightAt(42, x, z));
  }
  const local = islandToLocal(42, 'shoal', decoded.shoal.plateau);
  assert.equal(worldHeight(42, decoded.shoal.plateau.x, decoded.shoal.plateau.z), islandHeight(42, 'shoal', local.x, local.z));
  assert.deepEqual(islandToWorld(42, 'shoal', local), { x: decoded.shoal.plateau.x, z: decoded.shoal.plateau.z });
});

test('au quai : première aube requise mais ni hache ni stèle, caisse initiale prioritaire, aucune seconde toile', () => {
  for (const [axe,ruins] of [[false,false],[false,true],[true,false],[true,true]]) {
    const s = ready(42);
    s.axe=axe;s.visits.ruins=ruins;s.dawn=false;
    assert.equal(navigationUnlocked(s),false);
    assert.equal(choosePassage(s,'chenal').ok,false);
    act(s);assert.equal(atSea(s),false);
    s.dawn=true;
    assert.ok(navigationUnlocked(s));assert.ok(choosePassage(s,'chenal').ok);
    action(s);assert.ok(atSea(s));
  }
  const s = ready(42);
  Object.assign(s, { choice: 'treuil', cargo: 'livre' });
  assert.ok(action(s).why.includes('Caisse ouverte'));
  assert.equal(s.cargo, 'pris');
  assert.equal(atSea(s), false);
  assert.ok(choosePassage(s, 'chenal').ok);
  action(s);
  assert.ok(atSea(s));
  assert.equal(s.cargo, 'pris');
  assert.equal(s.choice, 'treuil');
  assert.equal(gather(s).ok, false);
  assert.equal(craft(s).ok, false);
  assert.equal(attack(s).ok, false);
  assert.equal(canPlace(s, 'toit', s.player).ok, false);
  const land = ready(42);
  const bag = { ...land.bag };
  assert.equal(place(land, 'toit', land.player, NaN).ok, false);
  assert.deepEqual(land.bag, bag, 'un placement invalide ne doit pas consommer le stock');
});

test('32 aller-retours : navigation, reprise en mer, réserve, toit utile, retour sans budget', () => {
  for (const [i,seed] of SEEDS.entries()) {
    const [outward,inward]=i%2===0?['large','chenal'] as const:['chenal','large'] as const;
    let s = ready(seed);
    assert.ok(choosePassage(s, outward).ok);
    action(s);
    const firstTemp = s.player.temp;
    const homeChoice = s.choice;
    s = drive(s, [...s.chart.routes[outward], s.chart.docks.shoal.berth], true);
    assert.ok(s.player.temp < firstTemp);
    action(s);
    assert.equal(s.region, 'shoal');
    assert.equal(s.shoalVisited, true);
    assert.equal(atSea(s), false);
    assert.equal(worldHeight(seed, s.player.x, s.player.z) >= 0.4, true);
    walk(s, s.shoal.plateau);
    assert.equal(warmth(s).covered, false);
    const roof = place(s, 'toit', s.shoal.plateau, 0);
    assert.ok(roof.ok, roof.why);
    assert.equal(warmth(s).covered, true);
    const temperature = s.player.temp;
    for (let i = 0; i < 6; i++) step(s, 0.25, STILL);
    assert.ok(s.player.temp > temperature, 'le toit construit permet de se réchauffer sous la pluie');
    walk(s, s.shoal.reserve);
    const left = s.shoal.reserve.left;
    assert.ok(gather(s).ok);
    assert.equal(s.shoal.reserve.left, left - 1);
    assert.equal(s.bag.pierre, 1);
    walk(s, s.chart.docks.shoal.land);
    assert.equal(s.bag.bois + s.bag.fibre + s.bag.baies, 0);
    assert.ok(choosePassage(s, inward).ok);
    action(s);
    assert.ok(atSea(s));
    s = drive(s, [...s.chart.routes[inward].slice().reverse(), s.chart.docks.home.berth], true);
    action(s);
    assert.equal(s.region, 'home');
    assert.equal(s.choice, homeChoice);
    assert.equal(s.bag.pierre, 1, 'la pierre du Goulet est revenue');
    const after = restore(serialize(s));
    assert.ok(after);
    assert.equal(after.shoal.reserve.left, left - 1, 'une reprise ne régénère pas la réserve');
    assert.equal(after.buildings.filter((b) => b.kind === 'toit' && dist(b, after.shoal.plateau) < 0.1).length, 1);
  }
});

test('à graine et météo identiques : le large est plus court, le chenal refroidit moins', () => {
  const travel = (passage: 'large'|'chenal') => {
    let s = ready(42);
    const warm = s.player.temp, depart = s.t;
    assert.ok(choosePassage(s, passage).ok);
    action(s);
    s = drive(s, [...s.chart.routes[passage], s.chart.docks.shoal.berth]);
    return { time: s.t - depart, cold: warm - s.player.temp };
  };
  const large = travel('large'), lee = travel('chenal');
  assert.ok(large.time + 0.8 < lee.time, `le détour doit prendre du temps : ${large.time} / ${lee.time}`);
  assert.ok(large.cold > lee.cold + 1.5, `le chenal doit protéger du froid : ${large.cold} / ${lee.cold}`);
});


test('le choix au quai prévient d’une perte estimée qui correspond aux deux traversées réelles',()=>{
  for(const seed of [0,42,317])for(const t of [1010,1550]){
    const s=ready(seed);s.t=t;
    const hint=passagePreview(s);
    assert.equal(hint.recommended,t===1010?'large':'chenal');
    assert.ok(hint.large.distance<hint.chenal.distance);
    assert.ok(hint.large.cooling>hint.chenal.cooling);
    for(const passage of ['large','chenal'] as const){
      const trip=structuredClone(s);
      assert.ok(choosePassage(trip,passage).ok);
      action(trip);
      assert.ok(!choosePassage(trip,passage==='large'?'chenal':'large').ok);
      assert.equal(trip.passage,passage);
      const arrived=drive(trip,[...trip.chart.routes[passage],trip.chart.docks.shoal.berth],true);
      assert.equal(arrived.passage,passage);
      const lost=s.player.temp-arrived.player.temp;
      assert.ok(Math.abs(hint[passage].cooling-lost)<8,JSON.stringify({seed,t,passage,estimate:hint[passage].cooling,lost}));
    }
  }
});

test('un slot voyage corrompu ne déplace ni le joueur ni le canot sur un sol impossible', () => {
  const s = ready(42);
  action(s);
  for (let i = 0; i < 170; i++) step(s, TICK, STILL, false, { throttle: 1, steer: 0 });
  const raw = serialize(s);
  assert.ok(restore(raw));
  const reject = (change: (bad: any) => void) => {
    const bad = JSON.parse(raw);
    change(bad);
    assert.equal(restore(JSON.stringify(bad)), null);
  };
  reject((b) => b.player.x += 2);
  reject((b) => { b.player.x = b.voyage.nav.x = s.shoal.landing.x; b.player.z = b.voyage.nav.z = s.shoal.landing.z; });
  reject((b) => b.voyage.nav.lastDock = 'shoal');
  reject((b) => b.voyage.shoalGenerator++);
  reject((b) => b.voyage.delta = { 'goulet-noir:basalte-haut': 9 });
  reject((b) => b.voyage.passage = 'arbitraire');
  reject((b) => b.axe = false);
});
