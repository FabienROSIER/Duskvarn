import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cablePose, cableStatus, cableStock, createCableRoute, initialCableState, operateCable, restoreCableLedger, stepCable,
  type CableLedger, type CableOperator, type CableRoute,
} from '../src/cable.ts';
import { shoalHeight, shoalLandmarks } from '../src/shoal.ts';
import { dist, gather, islandToWorld, newWorld, restore, serialize, step, type P, type State } from '../src/world.ts';

const dt = 1 / 60;
const keySeeds = [
  0, 1, 2, 3, 5, 8, 13, 21, 34, 42, 55, 89, 144, 233, 377, 610,
  987, 1597, 2584, 4181, 6765, 10946, 17711, 28657, 65535, 80917, 1073741824,
  2147483647, -2147483648, -32127, -1, 4294967294,
];

function local(route: CableRoute, station: 'source' | 'receiver'): CableOperator {
  return { onShoal: true, at: route[station] };
}

function newLedger(seed = 42): CableLedger {
  const { reserve } = newWorld(seed).shoal;
  return { cable: initialCableState(), reserveId: reserve.id, reserveLeft: reserve.left, stone: 0 };
}

function commissioned(route: CableRoute, ledger = newLedger()): CableLedger {
  const result = operateCable(route, ledger, local(route, 'source'), { kind: 'rig' });
  assert.ok(result.ok, result.why);
  return result.next;
}

function runToEnd(route: CableRoute, ledger: CableLedger): CableLedger {
  for (let i = 0; i < 1_500; i++) {
    const cable = stepCable(route, ledger.cable, dt, true);
    if (cable === ledger.cable || cable.phase !== ledger.cable.phase) return { ...ledger, cable };
    ledger = { ...ledger, cable };
  }
  assert.fail('Le bac n’a pas atteint sa station en pas fixes.');
}

test('32 graines : la ligne reste locale, part de la vraie réserve et réceptionne hors du passage du canot', () => {
  for (const seed of keySeeds) {
    const route = createCableRoute(seed), site = shoalLandmarks(seed);
    assert.deepEqual(route, createCableRoute(seed));
    assert.deepEqual(route.source, { x: site.reserve.x, z: site.reserve.z });
    assert.equal(route.reserveId, site.reserve.id);
    assert.ok(route.receiver.x <= site.plateau.x - 6 && route.receiver.x > site.dock.x + 5);
    assert.ok(dist(route.receiver, site.landing) >= 1.15 && dist(route.receiver, site.landing) <= 2.8);
    assert.ok(shoalHeight(seed, route.receiver.x, route.receiver.z) >= 0.4);
    for (let i = 0; i <= 30; i++) {
      const pose = cablePose(route, { phase: 'descente', load: 1, elapsed: route.downSeconds * i / 30, braked: false });
      assert.ok(pose.x >= route.receiver.x - 1e-8 && pose.x <= route.source.x + 1e-8);
      assert.ok(pose.y - shoalHeight(seed, pose.x, pose.z) >= 0.55, `graine ${seed}: bac traversant le sol`);
    }
  }
});

test('mise en service à pied en haut, chargement au poste haut seulement, choix entre garder trois pierres et tout expédier', () => {
  const route = createCableRoute(42), initial = newLedger();
  const top = local(route, 'source'), bottom = local(route, 'receiver');
  assert.equal(operateCable(route, initial, bottom, { kind: 'dispatch', amount: 1 }).ok, false);
  assert.equal(operateCable(route, initial, bottom, { kind: 'rig' }).ok, false);
  assert.equal(operateCable(route, initial, { ...top, onShoal: false }, { kind: 'rig' }).ok, false);
  const ready = commissioned(route);
  assert.equal(operateCable(route, ready, top, { kind: 'dispatch', amount: 1 }).ok, true);
  const denied=operateCable(route, ready, bottom, {kind:'dispatch',amount:1});assert.equal(denied.ok,false);assert.equal(denied.next,ready);
  for (const amount of [0, -1, 1.5, 5, NaN]) assert.equal(operateCable(route, ready, top, { kind: 'dispatch', amount }).ok, false);
  const single = operateCable(route, ready, top, { kind: 'dispatch', amount: 1 });
  const whole = operateCable(route, ready, top, { kind: 'dispatch', amount: 4 });
  assert.ok(single.ok && whole.ok);
  assert.deepEqual([single.next.reserveLeft, single.next.stone], [3, 0]);
  assert.deepEqual([whole.next.reserveLeft, whole.next.stone], [0, 0]);
  assert.deepEqual(cableStock(single.next), { reserve: 3, enTrajet: 1, auQuai: 0, dansSac: 0 });
  assert.match(cableStatus(route, single.next), /descend/i);
  assert.equal(ready.reserveLeft, 4);
  assert.equal(operateCable(route, single.next, bottom, { kind: 'dispatch', amount: 1 }).ok, false);
});

test('le frein, une pause et les gros pas ne font ni avancer ni créditer le bac', () => {
  const route = createCableRoute(42), bottom = local(route, 'receiver');
  const sent = operateCable(route, commissioned(route), local(route,'source'), { kind: 'dispatch', amount: 1 }).next;
  const moving = { ...sent, cable: stepCable(route, sent.cable, dt, true) };
  const x = cablePose(route, moving.cable).x;
  assert.ok(x < route.source.x && x > route.receiver.x);
  const brake = operateCable(route, moving, bottom, { kind: 'brake' });
  assert.ok(brake.ok);
  assert.match(cableStatus(route, brake.next), /frein/);
  const pose = cablePose(route, brake.next.cable);
  assert.deepEqual(cablePose(route, stepCable(route, brake.next.cable, dt, true)), pose);
  assert.equal(stepCable(route, moving.cable, 1_000, true), moving.cable);
  assert.equal(stepCable(route, moving.cable, dt, false), moving.cable);
  assert.equal(operateCable(route, moving, bottom, { kind: 'collect' }).ok, false);
  const resume = operateCable(route, brake.next, bottom, { kind: 'resume' });
  assert.ok(resume.ok);
  assert.deepEqual(cablePose(route, resume.next.cable), pose);
  assert.ok(cablePose(route, stepCable(route, resume.next.cable, dt, true)).x < pose.x);
  assert.equal(resume.next.stone, 0);
});

test('récolte manuelle et reprise JSON ne dupliquent pas une pierre chargée ni déposée', () => {
  const route = createCableRoute(42), bottom = local(route, 'receiver');
  const s = newWorld(42);
  Object.assign(s, { region: 'shoal', shoalVisited: true, dawn: true, axe: true, t: 1_000 });
  s.nav = { version: 1, mode: 'moored', dock: 'shoal' };
  s.visits.ruins = true;
  const ready = commissioned(route);
  const sent = operateCable(route, ready, local(route,'source'), { kind: 'dispatch', amount: 1 }).next;
  s.shoal.reserve.left = sent.reserveLeft; // The same reserve node that gather() reads.
  Object.assign(s.player, { x: s.shoal.reserve.x, z: s.shoal.reserve.z });
  assert.ok(gather(s).ok);
  assert.deepEqual([s.shoal.reserve.left, s.bag.pierre], [2, 1]);
  const traveling = { ...sent, cable: stepCable(route, sent.cable, dt, true), reserveLeft: s.shoal.reserve.left, stone: s.bag.pierre };
  // Adapter contract: both entries sit inside one save, using the existing world serialization for stock.
  const saved = JSON.parse(JSON.stringify({ world: serialize(s), cable: traveling.cable }));
  const world = restore(saved.world);
  assert.ok(world);
  assert.equal(world.shoal.reserve, world.shoal.nodes[0]);
  const reload = restoreCableLedger(route, { cable: saved.cable, reserveId: world.shoal.reserve.id,
    reserveLeft: world.shoal.reserve.left, stone: world.bag.pierre });
  assert.ok(reload);
  assert.deepEqual(cablePose(route, reload.cable), cablePose(route, traveling.cable));
  assert.equal(restoreCableLedger(route, { ...reload, reserveLeft: 4 }), null);
  assert.equal(restoreCableLedger(route, { ...reload, reserveId: 'home:reserved' }), null);

  const delivered = runToEnd(route, reload);
  assert.equal(delivered.cable.phase, 'reception');
  assert.equal(delivered.stone, 1);
  assert.deepEqual(cableStock(delivered), { reserve: 2, enTrajet: 0, auQuai: 1, dansSac: 1 });
  const received = restoreCableLedger(route, JSON.parse(JSON.stringify(delivered)));
  assert.ok(received);
  assert.equal(operateCable(route, received, local(route, 'source'), { kind: 'collect' }).ok, false);
  const once = operateCable(route, received, bottom, { kind: 'collect' });
  assert.ok(once.ok);
  assert.deepEqual([once.next.cable.phase, once.next.reserveLeft, once.next.stone], ['retour', 2, 2]);
  assert.deepEqual(cableStock(once.next), { reserve: 2, enTrajet: 0, auQuai: 0, dansSac: 2 });
  assert.equal(operateCable(route, once.next, bottom, { kind: 'collect' }).ok, false);
  world.shoal.reserve.left = once.next.reserveLeft;
  world.bag.pierre = once.next.stone;
  const saveAfterPickup = JSON.parse(JSON.stringify({ world: serialize(world), cable: once.next.cable }));
  const replay = restore(saveAfterPickup.world);
  assert.ok(replay);
  const picked = restoreCableLedger(route, { cable: saveAfterPickup.cable, reserveId: replay.shoal.reserve.id,
    reserveLeft: replay.shoal.reserve.left, stone: replay.bag.pierre });
  assert.ok(picked);
  assert.equal(operateCable(route, picked, bottom, { kind: 'collect' }).ok, false);
  assert.equal(picked.stone, 2);
  assert.deepEqual(cablePose(route, once.next.cable).x, cablePose(route, received.cable).x);
  assert.equal(runToEnd(route, once.next).cable.phase, 'pret');
});

function walk(s: State, goal: P, range: number) {
  let length = 0;
  for (let i = 0; i < 1_300; i++) {
    const gap = dist(s.player, goal);
    if (gap <= range) return length;
    const start = { ...s.player };
    step(s, dt, { x: (goal.x - s.player.x) / gap, z: (goal.z - s.player.z) / gap });
    length += dist(start, s.player);
  }
  assert.fail('Le trajet manuel témoin n’est pas praticable.');
}

test('la réserve haute alimente réellement le chantier au quai sans transporter les quatre pierres dans le sac', () => {
  const seed = 42, route = createCableRoute(seed), bottom = local(route, 'receiver');
  const manual = newWorld(seed);
  const receiver = islandToWorld(seed, 'shoal', route.receiver);
  manual.t = 1_000;
  manual.region = 'shoal';
  Object.assign(manual.player, receiver);
  const before = manual.t;
  const outbound = walk(manual, manual.shoal.reserve, 2.6);
  for (let i = 0; i < 4; i++) assert.ok(gather(manual).ok);
  const inbound = walk(manual, receiver, 0.1);
  assert.ok(outbound > 30 && inbound > 30);

  const dispatch = operateCable(route, commissioned(route), local(route,'source'), { kind: 'dispatch', amount: 4 });
  assert.ok(dispatch.ok);
  assert.ok(route.downSeconds>0);assert.ok(manual.t>before);
  const received = runToEnd(route, dispatch.next);
  const collected = operateCable(route, received, bottom, { kind: 'collect' });
  assert.ok(collected.ok);
  assert.equal(collected.next.stone, manual.bag.pierre);
  assert.equal(collected.next.reserveLeft, manual.shoal.reserve.left);
  const empty = runToEnd(route, collected.next);
  assert.equal(operateCable(route, empty, bottom, { kind: 'dispatch', amount: 1 }).ok, false);
  assert.match(cableStatus(route, empty), /épuisée/);
});
