import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCounterweightSite, initialCounterweight, operateCounterweight, stepCounterweight,
  readCounterweight, counterweightMotion, counterweightOwnsCable, counterweightCanEmbark,
  counterweightCablePose, counterweightNet, recoverCounterweight,
  type CounterweightAction, type CounterweightLedger, type CounterweightOperator, type CounterweightState,
} from '../src/contrepoids.ts';
import { shoalHeight, shoalLandmarks, type ShoalPoint } from '../src/shoal.ts';
import type { CableState } from '../src/cable.ts';

const range = (p: ShoalPoint, q: ShoalPoint) => Math.hypot(p.x - q.x, p.z - q.z);
const initialSite = (seed = 233) => {
  const value = createCounterweightSite(seed);
  assert.ok(value);
  return value;
};
const site = initialSite();
const ready = { phase: 'pret' } as const;
const op = (at = site.block, stoneCable: CableState = ready, onShoal = true): CounterweightOperator =>
  ({ at, onShoal, stoneCable });
const start = (rope = 0): CounterweightLedger => ({ state: initialCounterweight(site), rope });
const save = (s: CounterweightState): unknown => JSON.parse(JSON.stringify(s));
function act(ledger: CounterweightLedger, operator: CounterweightOperator, action: CounterweightAction) {
  const result = operateCounterweight(site, ledger, operator, action);
  assert.ok(result.ok, result.why);
  return result;
}
function refused(ledger: CounterweightLedger, operator: CounterweightOperator, action: CounterweightAction) {
  const result = operateCounterweight(site, ledger, operator, action);
  assert.equal(result.ok, false, JSON.stringify({ action, state: ledger.state }));
  assert.equal(result.next, ledger);
}
function tick(s: CounterweightState, t: number, operator: CounterweightOperator, active = true) {
  for (let elapsed = 0; elapsed < t - 1e-9; elapsed += .05)
    s = stepCounterweight(site, s, operator, Math.min(.05, t - elapsed), active);
  return s;
}
const lift = (rope = 0) => act(start(rope), op(), 'lift').next;
const riggedLoad = () => act(lift(1), op(site.cable.source), 'dispatch').next;
const installed = () => act(lift(), op(site.lever), 'install').next;
const restored = (s: CounterweightState, operator: CounterweightOperator) => {
  const raw = save(s);
  const next = readCounterweight(site, raw, operator);
  assert.ok(next, JSON.stringify(raw));
  return next;
};

test('sur 42/233/317, bloc à terre hors portée de réserve et levier hors passage du canot ou réception', () => {
  for (const seed of [42, 233, 317]) {
    const current = initialSite(seed), marks = shoalLandmarks(seed);
    assert.deepEqual(createCounterweightSite(seed), current);
    assert.ok(range(current.block, marks.reserve) > 2.65);
    assert.ok(shoalHeight(seed, current.block.x, current.block.z) > 3.5);
    assert.ok(shoalHeight(seed, current.lever.x, current.lever.z) > .3);
    assert.equal(shoalHeight(seed, current.net.x, current.net.z), 0);
    assert.ok(range(current.lever, marks.landing) >= 8);
    assert.ok(range(current.lever, current.cable.receiver) > 6);
    assert.ok(range(current.net, marks.dock) > 8);
  }
  assert.equal(createCounterweightSite(233, () => false), null);
  const shifted = createCounterweightSite(233, p => range(p, site.lever) > .8);
  assert.ok(shifted);
  assert.ok(range(shifted.lever, site.lever) > .8);
  assert.deepEqual(createCounterweightSite(233, () => false, shifted.anchor), shifted);
  assert.equal(createCounterweightSite(233, () => true, 99), null);
  assert.equal(readCounterweight(site, save(initialCounterweight(shifted)), op()), null);
});

test('soulever, tourner, poser, reprendre : un seul bloc et aucun stock modifié', () => {
  const fresh = start(2);
  assert.equal(counterweightMotion(fresh.state), 1);
  assert.equal(counterweightCanEmbark(fresh.state), true);
  refused(fresh, op(site.lever), 'lift');
  refused(fresh, op(site.block, ready, false), 'lift');
  const held = act(fresh, op(), 'lift').next;
  assert.equal(held.rope, 2);
  assert.equal(counterweightMotion(held.state), .56);
  assert.equal(counterweightCanEmbark(held.state), false);
  assert.equal(held.state.block.place, 'held');
  assert.equal(fresh.state.block.place, 'ground');
  refused(held, op(), 'lift');
  refused(held, op(site.net), 'set-down');
  refused(held, { ...op(site.cable.source), canSetDown: () => false }, 'set-down');
  const down = act(held, op(site.cable.source), 'set-down').next;
  assert.deepEqual(down.state.block, { place: 'ground', at: site.cable.source });
  assert.equal(counterweightMotion(down.state), 1);
  assert.equal(counterweightCanEmbark(down.state), true);
  refused(down, op(site.lever), 'lift');
  refused(down, op(), 'lift');
  assert.equal(act(down, op(site.cable.source), 'lift').next.state.block.place, 'held');
  assert.equal(down.rope, 2);
});

test('la mort repose le bloc près du point précédent, jamais au lit, en mer ni dans le sac', () => {
  const held = lift(1);
  const walked = stepCounterweight(site, held.state, op(site.cable.source), .05, true);
  const onDeath = recoverCounterweight(site, walked, op(site.lever), 'death');
  assert.deepEqual(onDeath.block, { place: 'ground', at: site.lever });
  const blocked = recoverCounterweight(site, walked, { ...op(site.lever), canSetDown: () => false }, 'death');
  assert.deepEqual(blocked.block, { place: 'ground', at: site.cable.source });
  assert.deepEqual(recoverCounterweight(site, walked, op(site.net, ready, false), 'at-sea').block, blocked.block);
  assert.equal(restored(walked, op(site.net, ready, false)).block.place, 'ground');
  assert.deepEqual(restored(walked, op(site.net, ready, false)).block, blocked.block);
  const already = recoverCounterweight(site, onDeath, op(site.block), 'death');
  assert.equal(already, onDeath);
});

test('le bac ne charge que le bloc porté, une corde entière, au départ haut et quand les pierres ne l’occupent pas', () => {
  refused(start(1), op(site.cable.source), 'dispatch');
  refused(lift(), op(site.cable.source), 'dispatch');
  refused(lift(1), op(site.cable.receiver), 'dispatch');
  refused(lift(1), op(site.cable.source, ready, false), 'dispatch');
  for (const cable of [{ phase: 'aReparer' }, { phase: 'reception', load: 1 },
    { phase: 'descente', load: 3, elapsed: 0, braked: false }, { phase: 'retour', elapsed: 0, braked: false }] as CableState[])
    refused(lift(1), op(site.cable.source, cable), 'dispatch');
  const held = lift(2), loaded = act(held, op(site.cable.source), 'dispatch').next;
  assert.equal(held.rope, 2);
  assert.equal(loaded.rope, 1);
  assert.equal(loaded.state.block.place, 'descending');
  refused(loaded, op(site.cable.source), 'dispatch');
  assert.equal(counterweightCanEmbark(loaded.state), true);
  assert.equal(counterweightOwnsCable(loaded.state), true);
  assert.equal(counterweightCablePose(site, loaded.state)?.progress, 0);
});

test('pas d’instantané : descente, frein, reprise et réception explicite par le vrai temps mécanique', () => {
  let load = riggedLoad();
  refused(load, op(site.cable.receiver), 'lift');
  refused(load, op(site.cable.source), 'brake');
  const early = tick(load.state, site.cable.downSeconds - .1, op(site.cable.receiver));
  assert.equal(early.block.place, 'descending');
  const before = counterweightCablePose(site, early)!;
  assert.ok(before.progress > .9 && before.progress < 1);
  load = act({ ...load, state: early }, op(site.cable.receiver), 'brake').next;
  const paused = restored(load.state, op(site.cable.receiver));
  assert.deepEqual(tick(paused, 10, op(site.cable.receiver)), paused);
  assert.deepEqual(counterweightCablePose(site, paused), before);
  const moving = act(load, op(site.cable.receiver), 'resume').next;
  const arrived = tick(moving.state, .101, op(site.cable.receiver));
  assert.equal(arrived.block.place, 'received');
  assert.equal(counterweightCablePose(site, arrived)?.progress, 1);
  assert.equal(counterweightOwnsCable(arrived), true);
  refused({ ...moving, state: arrived }, op(site.cable.source), 'lift');
  const lifted = act({ ...moving, state: arrived }, op(site.cable.receiver), 'lift').next;
  assert.equal(lifted.state.block.place, 'held');
  assert.equal(lifted.rope, 0);
  assert.equal(counterweightOwnsCable(lifted.state), true);
  refused(lifted, op(site.cable.receiver), 'install');
  const mounted = act(lifted, op(site.lever), 'install').next;
  assert.equal(mounted.state.block.place, 'mounted');
  assert.equal(counterweightOwnsCable(mounted.state), true);
  assert.equal(counterweightCablePose(site, mounted.state)?.progress, 1);
  const free = tick(mounted.state, site.cable.returnSeconds + .001, op(site.lever));
  assert.equal(counterweightOwnsCable(free), false);
  assert.equal(counterweightCablePose(site, free), null);
  refused({ ...mounted, state: free }, op(site.lever), 'install');
  refused({ ...mounted, state: free }, op(site.lever), 'lift');
});

test('câble et retour à vide continuent sur des ticks exécutés même hors île, jamais hors jeu', () => {
  const load = riggedLoad().state, away = op(site.net, ready, false);
  assert.equal(stepCounterweight(site, load, away, 9, true), load);
  assert.equal(stepCounterweight(site, load, away, NaN, true), load);
  assert.equal(tick(load, 9, away, false), load);
  const arrived = tick(load, site.cable.downSeconds, away);
  assert.equal(arrived.block.place, 'received');
  const held = act({ state: arrived, rope: 0 }, op(site.cable.receiver), 'lift').next;
  const mounted = act(held, op(site.lever), 'install').next;
  const braked = act(mounted, op(site.cable.receiver), 'brake').next;
  assert.equal(tick(braked.state, 15, away), braked.state);
  assert.equal(tick(restored(braked.state, op(site.cable.receiver)), 15, away).returning?.braked, true);
  const resumed = act(braked, op(site.cable.receiver), 'resume').next;
  assert.equal(counterweightOwnsCable(tick(resumed.state, site.cable.returnSeconds, away)), false);
});

test('les mêmes effets réels après portage ou bac, sans inventer ni consommer de pierre', () => {
  const fromBac = riggedLoad();
  const arrived = tick(fromBac.state, site.cable.downSeconds, op(site.cable.receiver));
  const held = act({ ...fromBac, state: arrived }, op(site.cable.receiver), 'lift').next;
  const mounted = act(held, op(site.lever), 'install').next;
  const after = tick(mounted.state, site.cable.returnSeconds, op(site.lever));
  assert.deepEqual(after, installed().state);
  const stoneCable: CableState = Object.freeze({ phase: 'reception', load: 3 });
  const manual = act(lift(2), op(site.lever, stoneCable), 'install').next;
  assert.equal(manual.rope, 2);
  assert.deepEqual(manual.state, after);
  assert.deepEqual(stoneCable, { phase: 'reception', load: 3 });
});

test('le décodage refuse doublon, pierre déguisée, temps invalide, position irréelle ou autre graine', () => {
  const base = start().state, load = riggedLoad().state;
  assert.equal(readCounterweight(site, { ...base, block: { place: 'ground', at: { x: 0, z: Infinity } } }, op()), null);
  assert.equal(readCounterweight(site, { ...base, block: { place: 'ground', at: site.net } }, op()), null);
  assert.equal(readCounterweight(site, { ...base, block: { place: 'sac' } }, op()), null);
  assert.equal(readCounterweight(site, { ...base, rope: 17 }, op()), null);
  assert.equal(readCounterweight(site, { ...base, seed: 42 }, op()), null);
  assert.equal(readCounterweight(site, { ...base, net: { elapsed: 0 } }, op()), null);
  assert.equal(readCounterweight(site, { ...load, block: { ...load.block, elapsed: site.cable.downSeconds } }, op()), null);
  assert.equal(readCounterweight(site, { ...load, returning: { elapsed: 0, braked: false } }, op()), null);
  assert.equal(readCounterweight(site, { ...load, block: { ...load.block, bagAmount: 2 } }, op()), null);
  assert.equal(readCounterweight(site, load, op(site.cable.source, { phase: 'reception', load: 3 })), null);
});

test('reprise de tous les états, en charge comme à vide, sans avancer le temps ou dupliquer', () => {
  const opHigh = op(site.cable.source), opLow = op(site.cable.receiver);
  const load = riggedLoad();
  const above = tick(load.state, site.cable.downSeconds - 1.5, opHigh);
  const arrived = tick(above, 1.5, opLow);
  const held = act({ ...load, state: arrived }, op(site.cable.receiver), 'lift').next;
  const mounted = act(held, op(site.lever), 'install').next;
  for (const state of [start().state, lift().state, load.state, above, arrived, held.state, mounted.state,
    tick(mounted.state, .72, opLow), installed().state]) {
    assert.deepEqual(restored(state, opHigh), state);
    assert.deepEqual(readCounterweight(site, save(restored(state, opHigh)), opLow), state);
  }
});

test('filet actif : aucune prise sans montage, filet abaissé et levée pendant la fenêtre lisible', () => {
  const near = op(site.lever);
  refused(start(), near, 'lower-net');
  refused(installed(), near, 'raise-net');
  refused(installed(), op(site.block), 'lower-net');
  refused(installed(), op(site.lever, ready, false), 'lower-net');
  const down = act(installed(), near, 'lower-net').next;
  refused(down, near, 'lower-net');
  assert.deepEqual(counterweightNet(down.state), { phase: 'submerged', school: 'approche' });
  assert.equal(act(down, near, 'raise-net').event, 'filet-vide');
  const open = tick(down.state, 3.8, near);
  assert.deepEqual(counterweightNet(open), { phase: 'submerged', school: 'sur-filet' });
  assert.equal(counterweightNet(tick(open, 2.5, near)).school, 'sur-filet');
  const caught = act({ ...down, state: open }, near, 'raise-net');
  assert.equal(caught.event, 'filet-sur-banc');
  assert.equal(caught.next.rope, 0);
  assert.equal(counterweightNet(caught.next.state).phase, 'raised');
  refused(caught.next, near, 'raise-net');
  assert.equal(act({ ...down, state: tick(open, 3.15, near) }, near, 'raise-net').event, 'filet-vide');
});

test('échec sans consommation, réessai, pas de progression hors jeu ni de pêche oisive à distance', () => {
  const near = op(site.lever), another = op(site.block);
  const down = act(installed(), near, 'lower-net').next;
  const early = act({ ...down, state: tick(down.state, 2, near) }, near, 'raise-net');
  assert.equal(early.event, 'filet-vide');
  const tryAgain = act(early.next, near, 'lower-net').next;
  const readyOn = tick(tryAgain.state, 4, near);
  assert.equal(counterweightNet(readyOn).school, 'sur-filet');
  const reopened = restored(readyOn, near);
  assert.deepEqual(reopened, readyOn);
  assert.equal(tick(reopened, 10, near, false), reopened);
  const away = stepCounterweight(site, reopened, another, .05, true);
  assert.equal(counterweightNet(away).phase, 'raised');
  assert.equal(counterweightNet(restored(reopened, another)).phase, 'raised');
  assert.equal(counterweightNet(restored(reopened, op(site.net, ready, false))).phase, 'raised');
  const recurring = tick(tryAgain.state, 15, near);
  assert.equal(counterweightNet(recurring).school, 'sur-filet');
  assert.equal(act({ ...tryAgain, state: recurring }, near, 'raise-net').event, 'filet-sur-banc');
});

test('64 graines : la réception reste stable, prête à sauver le bloc porté et sans dépendre de la réserve', () => {
  for (let seed = 0; seed < 64; seed++) {
    const current = initialSite(seed);
    const at = (p: ShoalPoint): CounterweightOperator => ({ at: p, onShoal: true, stoneCable: ready });
    const lifted = operateCounterweight(current, { state: initialCounterweight(current), rope: 1 }, at(current.block), 'lift');
    assert.ok(lifted.ok);
    const dispatched = operateCounterweight(current, lifted.next, at(current.cable.source), 'dispatch');
    assert.ok(dispatched.ok);
    let s = dispatched.next.state;
    const receiver = at(current.cable.receiver);
    for (let t = 0; t < current.cable.downSeconds + .25; t += .25)
      s = stepCounterweight(current, s, receiver, .25, true);
    assert.equal(s.block.place, 'received');
    const take = operateCounterweight(current, { ...dispatched.next, state: s }, receiver, 'lift');
    assert.ok(take.ok);
    assert.deepEqual(readCounterweight(current, save(take.next.state), receiver), take.next.state);
  }
});
