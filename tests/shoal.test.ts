import assert from 'node:assert/strict';
import test from 'node:test';
import { shoalHeight, shoalLandmarks, shoalRadius, type ShoalPoint } from '../src/shoal.ts';
import { generate } from '../src/terrain.ts';

const seeds = [
  0, 1, 2, 3, 5, 8, 13, 21, 34, 42, 55, 89, 144, 233, 377, 610,
  987, 1597, 2584, 4181, 6765, 10946, 17711, 28657, 65535, 80917, 1073741824,
  2147483647, -2147483648, -32127, -1, 4294967294,
];
const radius = 0.46, minGround = 0.32, maxGrade = 0.55;
const distance = (a: ShoalPoint, b: ShoalPoint) => Math.hypot(a.x - b.x, a.z - b.z);

function stand(seed: number, x: number, z: number) {
  const y = shoalHeight(seed, x, z);
  const [e, w, s, n] = [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]
    .map(([dx, dz]) => shoalHeight(seed, x + dx, z + dz));
  if (Math.min(y, e, w, s, n) < minGround) return undefined;
  if (Math.hypot(e - w, s - n) > (2 * radius) * maxGrade) return undefined;
  return y;
}

function sweep(seed: number, a: ShoalPoint, b: ShoalPoint) {
  const length = distance(a, b);
  const steps = Math.max(1, Math.ceil(length / 0.35));
  let prev = stand(seed, a.x, a.z);
  if (prev === undefined) return false;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const h = stand(seed, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t);
    if (h === undefined || Math.abs(h - prev) > maxGrade * (length / steps) + 1e-8) return false;
    prev = h;
  }
  return true;
}

// Independent search on the actual height field, including the final segment to the exact goal.
function reachable(seed: number, from: ShoalPoint, to: ShoalPoint) {
  const step = 1.25;
  const queue = [{ i: 0, j: 0 }];
  const visited = new Set(['0,0']);
  for (let p = 0; p < queue.length; p++) {
    const { i, j } = queue[p];
    const a = { x: from.x + i * step, z: from.z + j * step };
    if (distance(a, to) <= 1.25 * step && sweep(seed, a, to)) return true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj, key = `${ni},${nj}`;
      if (visited.has(key)) continue;
      const b = { x: from.x + ni * step, z: from.z + nj * step };
      if (sweep(seed, a, b)) {
        visited.add(key);
        queue.push({ i: ni, j: nj });
      }
    }
  }
  return false;
}

test('mêmes graines : mêmes formes, positions et identifiants, sans modification de l’île du départ', () => {
  const homeBefore = generate(42), first = shoalLandmarks(42);
  const coast = Array.from({ length: 64 }, (_, i) => shoalRadius(42, Math.PI * i / 32));
  const other = shoalLandmarks(21);
  assert.notDeepEqual(first, other);
  assert.notEqual(coast[0], shoalRadius(21, 0));
  assert.deepEqual(first, shoalLandmarks(42));
  assert.deepEqual(first, shoalLandmarks(4294967338));
  const ids = (s: typeof first) => [s.dock, s.landing, s.ridge, s.plateau, s.lee, s.reserve].map(p => p.id);
  assert.equal(new Set(ids(first)).size, 6);
  assert.deepEqual(ids(first), ids(other));
  assert.notStrictEqual(first.reserve, shoalLandmarks(42).reserve);
  assert.deepEqual(generate(42), homeBefore);
});

test('un vrai trait de côte allongé et une crête qui domine le goulet', () => {
  for (const seed of seeds) {
    const { plateau, ridge, lee, reserve } = shoalLandmarks(seed);
    const east = shoalRadius(seed, 0) + shoalRadius(seed, Math.PI);
    const north = shoalRadius(seed, -Math.PI / 2) + shoalRadius(seed, Math.PI / 2);
    assert.ok(east > north * 1.45, `graine ${seed}: silhouette trop ronde`);
    for (let i = 0; i < 32; i++) {
      const angle = Math.PI * i / 16, r = shoalRadius(seed, angle);
      assert.ok(Math.abs(r - shoalRadius(seed, angle - 2 * Math.PI)) < 1e-8);
      assert.equal(shoalHeight(seed, (r + 0.5) * Math.cos(angle), (r + 0.5) * Math.sin(angle)), 0);
      assert.ok(shoalHeight(seed, (r - 3.5) * Math.cos(angle), (r - 3.5) * Math.sin(angle)) > 0.36);
    }
    const floor = shoalHeight(seed, plateau.x, plateau.z);
    assert.ok(ridge.z < lee.z - 5, `graine ${seed}: crête pas au nord du refuge sous le vent`);
    assert.ok(shoalHeight(seed, ridge.x, ridge.z) >= floor + 5, `graine ${seed}: crête trop faible`);
    const acrossNorth = Array.from({ length: 22 }, (_, i) => shoalHeight(seed, plateau.x, plateau.z - 4 - i / 2));
    assert.ok(Math.max(...acrossNorth) >= floor + 2.5, `graine ${seed}: pas de paroi dans l’axe du plateau`);
    assert.ok(shoalHeight(seed, reserve.x, reserve.z) >= floor + 1.5, `graine ${seed}: réserve pas en hauteur`);
    assert.ok(reserve.max > 0 && reserve.max <= 4 && reserve.left === reserve.max);
  }
});

test('32 graines : mouillage ouest, sortie sèche, plateau constructible et réserve réellement accessibles', () => {
  for (const seed of seeds) {
    const { dock, landing, plateau, reserve } = shoalLandmarks(seed);
    assert.ok(dock.x < landing.x && landing.x < -15 && dock.z === landing.z, `graine ${seed}: quai hors de l’ouest`);
    for (const [x, z] of [[0, 0], [0, radius], [0, -radius], [radius, 0], [-radius, 0], [2.5, 0]]) {
      assert.equal(shoalHeight(seed, dock.x + x, dock.z + z), 0, `graine ${seed}: mouillage trop près du bord`);
    }
    assert.ok(shoalHeight(seed, landing.x, landing.z) >= 0.4 && stand(seed, landing.x, landing.z) !== undefined,
      `graine ${seed}: débarquement trop bas ou trop pentu`);
    const landDistance = shoalRadius(seed, Math.atan2(landing.z, landing.x)) - Math.hypot(landing.x, landing.z);
    assert.ok(landDistance >= 2 && landDistance <= 5, `graine ${seed}: débarquement éloigné de la grève`);
    const heights: number[] = [];
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
      heights.push(shoalHeight(seed, plateau.x + dx, plateau.z + dz));
    }
    assert.ok(Math.min(...heights) >= 0.36 && Math.max(...heights) - Math.min(...heights) <= 0.16,
      `graine ${seed}: sol du plateau accidenté`);
    assert.ok(reachable(seed, landing, plateau), `graine ${seed}: plateau inaccessible depuis la grève`);
    assert.ok(reachable(seed, plateau, reserve), `graine ${seed}: réserve inaccessible depuis le plateau`);
  }
});
