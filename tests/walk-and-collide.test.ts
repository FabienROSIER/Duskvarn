import assert from 'node:assert/strict';
import test from 'node:test';
import { craft, dist, gather, newWorld, place, reach, restore, serialize, step, warmth } from '../src/world.ts';
import type { Node, P, State } from '../src/world.ts';

const SEED = 42;
const TICK = 0.02;
const STILL = { x: 0, z: 0 };

function walkTo(state: State, point: P) {
  for (let n = 0; n < 520; n++) {
    const gap = dist(state.player, point);
    if (gap <= 0.14) return;
    step(state, TICK, { x: (point.x - state.player.x) / gap, z: (point.z - state.player.z) / gap });
  }
  assert.fail(`Trajet bloqué : (${point.x}, ${point.z}), distance restante ${dist(state.player, point)} m`);
}

function harvest(state: State, node: Node) {
  for (let n = 0; n < node.max && node.left > 0; n++) {
    assert.equal(reach(state)?.id, node.id, `Le joueur doit atteindre ${node.id} à pied`);
    const action = gather(state);
    assert.ok(action.ok, action.why);
  }
  assert.equal(node.left, 0);
}

test('seed 42 : marcher, récolter, fabriquer, s’abriter et retrouver la partie intacte', () => {
  const state = newWorld(SEED);
  const starters = state.nodes.filter((node) => node.id.startsWith('start-') && node.kind !== 'baies');
  const firstTools = (['bois', 'pierre', 'fibre'] as const).map((kind) => {
    const node = starters.find((candidate) => candidate.kind === kind);
    assert.ok(node, kind);
    return node;
  });
  for (const node of firstTools) {
    walkTo(state, node);
    harvest(state, node);
  }
  assert.ok(craft(state).ok);
  assert.ok(state.axe);
  for (const node of starters.filter((candidate) => !firstTools.includes(candidate))) {
    walkTo(state, node);
    harvest(state, node);
  }
  assert.deepEqual(state.bag, { bois: 10, pierre: 6, fibre: 5, baies: 0 });

  walkTo(state, state.shelter);
  // Hors surplomb naturel : c’est bien le toit construit qui couvre le joueur.
  const camp = { x: state.shelter.x + 2.7, z: state.shelter.z + 0.1 };
  walkTo(state, camp);
  assert.equal(warmth(state).covered, false);
  for (const [kind, point] of [
    ['feu', camp],
    ['toit', camp],
    ['mur', { x: camp.x + 2, z: camp.z }],
  ] as const) {
    const action = place(state, kind, point, 0);
    assert.ok(action.ok, action.why);
  }
  assert.deepEqual(state.bag, { bois: 0, pierre: 3, fibre: 1, baies: 0 });
  while (state.t < 700) step(state, 0.25, STILL);
  assert.deepEqual(warmth(state), { covered: true, fire: true });

  const saved = restore(serialize(state));
  assert.ok(saved);
  assert.equal(saved.t, state.t);
  assert.deepEqual(saved.player, state.player);
  assert.deepEqual(saved.buildings, state.buildings);
  assert.deepEqual(saved.bag, state.bag);
  assert.ok(saved.axe);
  assert.deepEqual(saved.nodes.map((node) => node.left), state.nodes.map((node) => node.left));
});

for (const angle of [0, Math.PI / 4]) {
  test(`un rocher bloque la marche à ${angle === 0 ? 0 : 45}°, puis libère le passage après la récolte`, () => {
    const state = newWorld(SEED);
    const rock = state.nodes
      .filter((node) => node.kind === 'pierre' && node.max >= 5)
      .sort((a, b) => dist(a, state.spawn) - dist(b, state.spawn))[0];
    assert.ok(rock, 'Le terrain témoin doit fournir un rocher solide');
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    // Position initiale du cas collision uniquement ; la suite utilise la marche du jeu.
    const begin = { x: rock.x + dx * 3.1, z: rock.z + dz * 3.1 };
    Object.assign(state.player, begin);
    const approach = () => {
      let closest = Infinity;
      for (let n = 0; n < 38; n++) {
        step(state, TICK, { x: -dx, z: -dz });
        closest = Math.min(closest, dist(state.player, rock));
      }
      return closest;
    };
    const blocked = approach();
    assert.ok(blocked >= 1.15 && blocked < 1.38, `Distance au rocher solide : ${blocked} m`);
    harvest(state, rock);
    walkTo(state, begin);
    const clear = approach();
    assert.ok(clear < 0.2, `Le passage n’est pas libéré : ${clear} m`);
  });
}

function fendSelApproach(withWall: boolean, phase: 'traque' | 'charge' = 'traque') {
  const state = newWorld(SEED);
  const wall = { x: state.spawn.x, z: state.spawn.z + 1.3 };
  if (withWall) {
    state.bag.bois = 3;
    state.bag.fibre = 1;
    assert.ok(place(state, 'mur', wall, 0).ok);
  }
  for (let n = 0; n < 8; n++) step(state, TICK, { x: 0, z: 1 });
  // Ennemi placé pour reproduire le même alignement, avec/sans paroi.
  state.t = 720;
  state.enemySeen = true;
  state.enemy = { x: wall.x, z: wall.z + 1.6, a: Math.PI, phase, hp: 42, timer: 0.67, spent: false };
  return state;
}

test('à découvert le Fend-Sel vise puis touche bien le joueur témoin', () => {
  const state = fendSelApproach(false);
  step(state, TICK, STILL);
  assert.equal(state.enemy?.phase, 'alerte');
  for (let n = 0; n < 100; n++) step(state, TICK, STILL);
  assert.equal(state.player.hp, 80);
});

test('une paroi empêche le Fend-Sel de viser directement à travers elle', () => {
  const state = fendSelApproach(true);
  // 0,4 s, le temps de voir un verrouillage immédiat sans attendre le détour autorisé.
  for (let n = 0; n < 20; n++) {
    step(state, TICK, STILL);
    assert.ok(!['alerte', 'charge'].includes(state.enemy?.phase ?? ''), 'Le Fend-Sel cible à travers le mur');
  }
});

test('une paroi intercepte le coup d’une charge déjà lancée', () => {
  const exposed = fendSelApproach(false, 'charge');
  const shielded = fendSelApproach(true, 'charge');
  for (let n = 0; n < 20; n++) {
    step(exposed, TICK, STILL);
    step(shielded, TICK, STILL);
  }
  assert.equal(exposed.player.hp, 80);
  assert.equal(shielded.player.hp, 100, 'Le Fend-Sel inflige des dégâts à travers le mur');
});
