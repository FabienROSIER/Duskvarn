import assert from 'node:assert/strict';
import test from 'node:test';
import { archipelagoSheet, mapSheet } from '../src/carnet.ts';
import { act, boatPose, islandRadius, newWorld, step, type State } from '../src/world.ts';

function ready(seed = 42) {
  const s = newWorld(seed);
  s.dawn = true;
  s.axe = true;
  s.visits.ruins = true;
  s.t = 920;
  return s;
}

function sheet(s: State) {
  const view = archipelagoSheet(s);
  assert.ok(view);
  return view;
}

const firstPoint = (path: string) => {
  const hit = /^M(-?[\d.]+) (-?[\d.]+)/.exec(path);
  assert.ok(hit, path);
  return { x: Number(hit[1]), y: Number(hit[2]) };
};
const rounded = (n: number) => Math.round(n * 100) / 100;

test('l’archipel est visible après la première aube et ne remplace pas la carte détaillée du Rivage', () => {
  const s = ready(42);
  const detail = mapSheet(s, new Set(['stèle', 'refuge']));
  for (const [axe,ruins] of [[false,false],[false,true],[true,false],[true,true]]) {
    const other=ready(42);other.axe=axe;other.visits.ruins=ruins;
    other.dawn=false;assert.equal(archipelagoSheet(other),null);
    other.dawn=true;assert.ok(archipelagoSheet(other));assert.doesNotMatch(JSON.stringify(archipelagoSheet(other)),/Goulet/);
  }
  assert.ok(archipelagoSheet(s));
  assert.deepEqual(mapSheet(s, new Set(['stèle', 'refuge'])), detail);
  assert.deepEqual(detail.marks.map(m => m.id), ['joueur', 'refuge', 'stèle']);
});

test('les deux profils et le récif utilisent la même projection et les vraies dimensions', () => {
  const one = ready(42), two = ready(233);
  const a = sheet(one), b = sheet(two);
  assert.equal(a.coasts.length, 2);
  assert.equal(a.width, 286);
  assert.equal(a.height, 176);
  assert.notEqual(a.coasts[0].path, b.coasts[0].path);
  assert.notEqual(a.coasts[1].path, b.coasts[1].path);
  for (const coast of a.coasts) {
    const c = one.chart.centers[coast.id];
    assert.deepEqual(firstPoint(coast.path), { x: rounded(82 + c.x + islandRadius(one.seed, coast.id, 0)), y: rounded(88 + c.z) });
    assert.match(coast.path, /Z$/);
  }
  const { center, alongRadius } = one.chart.reef;
  assert.deepEqual(firstPoint(a.reef), {
    x: rounded(82 + center.x + one.chart.forward.x * alongRadius),
    y: rounded(88 + center.z + one.chart.forward.z * alongRadius),
  });
  assert.match(a.reef, /Z$/);
});

test('aucun nom du Goulet avant débarquement ; seul le tracé du passage actif est rendu', () => {
  const s = ready();
  const before = sheet(s);
  assert.doesNotMatch(JSON.stringify(before), /Goulet/i);
  assert.ok(before.marks.some(m => m.label === 'Côte inconnue'));
  assert.equal(before.route.passage, 'large');
  assert.equal((before.route.path.match(/L/g) ?? []).length, s.chart.routes.large.length + 1);
  s.passage = 'chenal';
  const lee = sheet(s);
  assert.equal(lee.route.passage, 'chenal');
  assert.notEqual(lee.route.path, before.route.path);
  assert.equal((lee.route.path.match(/L/g) ?? []).length, s.chart.routes.chenal.length + 1);
  s.shoalVisited = true;
  const after = sheet(s);
  assert.ok(after.marks.some(m => m.label === 'Le Goulet noir'));
  assert.deepEqual(after.coasts, lee.coasts);
});

test('la position marine est exacte, sans rabattement au bord de la carte détaillée', () => {
  const s = ready();
  Object.assign(s.player, s.rack);
  const castOff = act(s);
  assert.ok(castOff !== 'voile' && castOff.ok);
  const buoy = s.chart.routes.large[0];
  for (let i = 0; i < 310; i++) {
    const b = boatPose(s);
    const a = Math.atan2(buoy.x - b.x, buoy.z - b.z) - b.heading;
    step(s, 1/60, { x: 0, z: 0 }, false, { steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(a), Math.cos(a)) * 2.8)), throttle: 1 });
  }
  const nav = boatPose(s), me = sheet(s).marks.find(m => m.id === 'joueur');
  assert.ok(nav.x > 90 && nav.x < 130);
  assert.ok(me);
  assert.equal(me.x, 82 + nav.x);
  assert.equal(me.y, 88 + nav.z);
  assert.ok(me.x > 156 && me.x < 223);
  assert.equal(mapSheet(s, new Set()).marks.find(m => m.id === 'joueur')?.x, 194);
});
