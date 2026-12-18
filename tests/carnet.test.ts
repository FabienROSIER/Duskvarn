import assert from 'node:assert/strict';
import test from 'node:test';
import { mapSheet, type CarnetRepere } from '../src/carnet.ts';
import { newWorld, place, type State } from '../src/world.ts';
import { heightAt, radiusAt } from '../src/terrain.ts';

const unknown = new Set<CarnetRepere>();
const all = new Set<CarnetRepere>(['refuge', 'treuil', 'stèle', 'camp']);
const points = (d: string) => [...d.matchAll(/[ML]\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)/g)]
  .map(([, x, y]) => ({ x: Number(x), y: Number(y) }));

function playerAt(s: State, x: number, z: number) {
  return mapSheet({ ...s, player: { ...s.player, x, z } }, unknown).marks[0];
}

test('la côte et les contours changent avec la graine mais pas avec la visite', () => {
  const first = mapSheet(newWorld(42), unknown);
  const same = mapSheet(newWorld(42), all);
  const other = mapSheet(newWorld(21), unknown);
  assert.equal(first.coast, same.coast);
  assert.deepEqual(first.contours, same.contours);
  assert.notEqual(first.coast, other.coast);
  assert.notDeepEqual(first.contours, other.contours);
  const drawn = [...first.contours];
  first.contours[0] = 'modification locale';
  assert.deepEqual(mapSheet(newWorld(42), unknown).contours, drawn);
});

test('le tracé suit le vrai littoral et les lignes suivent le relief du terrain', () => {
  const s = newWorld(42);
  const sheet = mapSheet(s, unknown);
  const origin = playerAt(s, 0, 0);
  const pixelsPerMetre = (playerAt(s, 40, 0).x - origin.x) / 40;
  const toLand = ({ x, y }: { x: number; y: number }) => ({
    x: (x - origin.x) / pixelsPerMetre,
    z: (y - origin.y) / pixelsPerMetre,
  });
  assert.match(sheet.coast, /^M[\d. ]+(?:L[\d. ]+){24,}Z$/);
  for (const pt of points(sheet.coast)) {
    const { x, z } = toLand(pt);
    assert.ok(Math.abs(Math.hypot(x, z) - radiusAt(s.seed, Math.atan2(z, x))) < 0.1);
  }
  assert.equal(sheet.contours.length, 2);
  for (const [index, path] of sheet.contours.entries()) {
    assert.match(path, /^(?:M[\d. ]+L[\d. ]+){2,}$/);
    for (const pt of points(path)) {
      const { x, z } = toLand(pt);
      assert.ok(Math.abs(heightAt(s.seed, x, z) - [4, 7][index]) < 0.23);
    }
  }
});

test('les positions de génération et l’état de visite ne révèlent rien sans marque découverte', () => {
  const s = newWorld(42);
  s.visits.ruins = true;
  Object.assign(s.player, s.rack);
  assert.deepEqual(mapSheet(s, unknown).marks.map(m => m.id), ['joueur']);
  assert.deepEqual(mapSheet(s, new Set(['treuil'])).marks.map(m => m.id), ['joueur', 'treuil']);
  assert.deepEqual(mapSheet(s, all).marks.map(m => m.id).sort(), ['joueur', 'refuge', 'stèle', 'treuil']);
});

test('les repères nommés suivent leur vraie position, jamais le contenu des données chargées', () => {
  const s = newWorld(21);
  const markSet = new Set<CarnetRepere>([...all, '<nom importé>' as CarnetRepere]);
  s.bag.bois = s.bag.pierre = 3;
  Object.assign(s.player, s.shelter);
  assert.equal(place(s, 'feu', s.shelter, 0).ok, true);
  const camp = s.buildings[0];
  Object.assign(camp, { label: '<texte importé>' });
  assert.ok(!mapSheet(s, unknown).marks.some(m => m.id === 'camp'));
  const sheet = mapSheet(s, markSet);
  for (const [id, point] of [['refuge', s.shelter], ['treuil', s.rack], ['stèle', s.ruins], ['camp', camp]] as const) {
    const found = sheet.marks.find(m => m.id === id);
    const { x, y } = playerAt(s, point.x, point.z);
    assert.deepEqual([found?.x, found?.y], [x, y]);
  }
  assert.ok(!JSON.stringify(sheet).includes('<'));
});

test('nord en haut, est à droite, joueur visible dans le cadre y compris pour un import hors île', () => {
  const s = newWorld(21);
  const centre = playerAt(s, 0, 0);
  const north = playerAt(s, 0, -20);
  const east = playerAt(s, 20, 0);
  assert.deepEqual([centre.x, centre.y], [100, 90]);
  assert.equal(north.x, centre.x);
  assert.equal(east.y, centre.y);
  assert.ok(north.y < centre.y && east.x > centre.x);
  assert.equal(Math.round((centre.y - north.y) * 100), Math.round((east.x - centre.x) * 100));
  for (const [x, z] of [[74, 74], [-74, -74], [150, -150], [-150, 150]]) {
    const mark = playerAt(s, x, z);
    assert.ok(mark.x >= 4 && mark.x <= 196 && mark.y >= 4 && mark.y <= 176);
    assert.equal(mark.id, 'joueur');
  }
});
