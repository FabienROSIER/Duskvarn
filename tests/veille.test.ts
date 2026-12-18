import assert from 'node:assert/strict';
import test from 'node:test';
import { WATCH_MULTIPLIER, watchAvailability, watchSnapshot, watchStop } from '../src/veille.ts';
import { dist, newWorld, place, serialize, step, warmth, type State } from '../src/world.ts';

const dt = 1 / 60;
const still = { x: 0, z: 0 };

function camp(t: number, awayFromRock = false) {
  const s = newWorld(42);
  s.t = t;
  Object.assign(s.player, s.shelter);
  Object.assign(s.bag, { bois: 13, pierre: 9, fibre: 4, baies: 2 });
  const hearth = { x: s.shelter.x + (awayFromRock ? 3 : 0), z: s.shelter.z };
  assert.equal(place(s, 'feu', hearth, 0).ok, true);
  if (!awayFromRock) assert.equal(place(s, 'toit', s.shelter, 0).ok, true);
  return s;
}

// Models the caller's fixed tick loop, not a time jump: every event gets its own check.
function advanceFrame(s: State) {
  for (let i = 0; i < WATCH_MULTIPLIER; i++) {
    const before = watchSnapshot(s);
    step(s, dt, still);
    const stop = watchStop(s, before);
    if (stop) return stop;
  }
  return null;
}

test('la veille n’est possible qu’au crépuscule ou de nuit, au sec près d’un vrai foyer', () => {
  const s = camp(594.99);
  assert.equal(watchAvailability(s).ok, false);
  s.t = 595;
  assert.equal(watchAvailability(s).ok, true);
  s.t = 760;
  assert.equal(watchAvailability(s).ok, true);
  s.player.x += 3;
  assert.deepEqual(warmth(s), { fire: true, covered: false });
  assert.equal(watchAvailability(s).ok, false);
  s.player.x -= 3;
  s.buildings = s.buildings.filter(b => b.kind !== 'feu');
  assert.equal(watchAvailability(s).ok, false);
});

test('la première apparition interrompt exactement son pas, puis une reprise volontaire permet de vivre l’aube', () => {
  const s = camp(706.98);
  const unchanged = { bag: { ...s.bag }, grounds: s.nodes.map(n => n.left), buildings: structuredClone(s.buildings) };
  assert.equal(watchAvailability(s).ok, true);
  const first = advanceFrame(s);
  assert.equal(first?.code, 'apparition');
  assert.ok(s.enemySeen && s.enemy?.phase === 'traque');
  assert.ok(s.t >= 707 && s.t < 707 + dt, `pas accélérés pris après la première apparition : ${s.t}`);

  // The new explicit activation acknowledges this appearance and there is no immediate threat in dry cover.
  assert.equal(watchAvailability(s).ok, true);
  let end = null;
  for (let i = 0; i < 4_000; i++) {
    end = advanceFrame(s);
    if (end) break;
  }
  assert.equal(end?.code, 'aube');
  assert.ok(s.dawn && s.t >= 900 && s.t < 900 + dt);
  assert.equal(s.player.hp, 100);
  assert.deepEqual({ bag: s.bag, grounds: s.nodes.map(n => n.left), buildings: s.buildings }, unchanged);
});

test('pluie, perte de l’abri ou du foyer et froid dangereux ont un motif distinct', () => {
  const s = camp(609.99, true);
  assert.equal(watchAvailability(s).ok, true);
  assert.equal(advanceFrame(s)?.code, 'pluie');
  assert.ok(s.t >= 610 && s.t < 610 + dt);
  assert.deepEqual(warmth(s), { fire: false, covered: true });

  const covered = camp(700);
  covered.player.x += 3;
  assert.equal(watchStop(covered)?.code, 'couverture');
  covered.player.x -= 3;
  covered.buildings = covered.buildings.filter(b => b.kind !== 'feu');
  assert.equal(watchStop(covered)?.code, 'foyer');
  const cold = camp(700);
  cold.player.temp = 9;
  assert.equal(watchStop(cold)?.code, 'froid');
  assert.equal(watchAvailability(cold).ok, false);
});

test('alerte, charge et traque trop proche empêchent la veille malgré le feu', () => {
  const s = camp(707);
  step(s, dt, still);
  const enemy = s.enemy;
  assert.ok(enemy && dist(s.player, enemy) > 6);
  assert.equal(watchAvailability(s).ok, true);
  for (const phase of ['alerte', 'charge'] as const) {
    enemy.phase = phase;
    assert.equal(watchAvailability(s).ok, false);
    assert.equal(watchStop(s)?.code, 'danger');
  }
  enemy.phase = 'traque';
  enemy.x = s.player.x + 1.6;
  enemy.z = s.player.z;
  assert.equal(watchAvailability(s).ok, false);
  assert.equal(watchStop(s)?.code, 'danger');
});

test('commandes manuelles et onglet masqué arrêtent en précontrôle sans modifier la partie', () => {
  const s = camp(650);
  const original = serialize(s), before = watchSnapshot(s);
  for (const [command, code] of [[{ move: true }, 'mouvement'], [{ attack: true }, 'attaque'],
    [{ paused: true }, 'pause'], [{ hidden: true }, 'masque']] as const) {
    assert.equal(watchStop(s, before, command)?.code, code);
    assert.equal(serialize(s), original);
  }
});

test('la caisse livrée et l’aube suivante interrompent dans l’état réel du monde', () => {
  const s = camp(649.99);
  s.cargo = 'enRoute';
  s.launchAt = 638;
  assert.equal(advanceFrame(s)?.code, 'caisse');
  assert.equal(s.cargo, 'livre');
  s.dawn = true; // Persistent trophy state: subsequent evenings are still eligible.
  s.t = 1799.99;
  assert.equal(watchAvailability(s).ok, true);
  assert.equal(advanceFrame(s)?.code, 'aube');
  assert.ok(s.t >= 1800 && s.t < 1800 + dt);
});
