import assert from 'node:assert/strict';
import test from 'node:test';
import { generate, heightAt, radiusAt } from '../src/terrain.ts';

type Point = { x: number; z: number };
type Obstacle = Point & { radius: number };
const DISTANCE = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const SEEDS = [
  0, 1, 2, 3, 5, 8, 13, 21, 34, 42, 55, 89, 144, 233, 377, 610,
  987, 1597, 2584, 4181, 6765, 10946, 17711, 28657, 65535, 80917, 1073741824,
  2147483647, -2147483648, -32127, -1, 4294967294,
];

test('a seed reconstructs the same coast and node IDs without sharing mutable state', () => {
  const first = generate(42);
  const untouched = generate(42);
  assert.deepEqual(first, untouched);
  assert.ok(new Set(first.nodes.map((node) => node.id)).size === first.nodes.length);
  assert.ok(first.nodes.length > 10);
  first.nodes[0].left = 0;
  assert.deepEqual(generate(42), untouched);
  assert.notDeepEqual(generate(233).nodes.map(({ x, z }) => [x, z]), untouched.nodes.map(({ x, z }) => [x, z]));
  assert.notEqual(radiusAt(42, 0.4), radiusAt(233, 0.4));
});

test('the angular coast separates usable land from water and the island has relief', () => {
  for (const seed of SEEDS) {
    let low = Infinity;
    let high = 0;
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI) / 8;
      const radius = radiusAt(seed, angle);
      assert.ok(radius >= 45 && radius <= 74, `seed ${seed}, radius ${radius}`);
      low = Math.min(low, radius);
      high = Math.max(high, radius);
      const x = Math.cos(angle);
      const z = Math.sin(angle);
      assert.equal(heightAt(seed, (radius + 0.5) * x, (radius + 0.5) * z), 0);
      assert.ok(heightAt(seed, (radius - 6) * x, (radius - 6) * z) >= 0.32);
    }
    assert.ok(high - low > 8, `seed ${seed}: coast too circular`);
    const altitudes = [];
    for (let x = -44; x <= 44; x += 4) {
      for (let z = -44; z <= 44; z += 4) altitudes.push(heightAt(seed, x, z));
    }
    assert.ok(Math.max(...altitudes) >= 8 && Math.max(...altitudes) <= 13, `seed ${seed}: relief`);
  }
});

// Independent walking probe: 1.5 m grid, step midpoint and player-width clearance.
// Swept centre tests reject paths that clip a solid trunk/boulder between samples.
function walker(seed: number, start: Point, obstacles: readonly Obstacle[]) {
  const step = 1.5;
  const cells = 51;
  const width = cells * 2 + 1;
  const point = (ix: number, iz: number): Point => ({ x: start.x + ix * step, z: start.z + iz * step });
  const visited = new Uint8Array(width * width);
  const stand = ({ x, z }: Point) => {
    if (obstacles.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < o.radius ** 2)) return undefined;
    const h = heightAt(seed, x, z);
    const spread = 0.46;
    const n = heightAt(seed, x, z - spread);
    const s = heightAt(seed, x, z + spread);
    const e = heightAt(seed, x + spread, z);
    const w = heightAt(seed, x - spread, z);
    if (Math.min(h, n, s, w, e) < 0.32) return undefined;
    if (Math.hypot(s - n, e - w) > 2 * spread * 0.55) return undefined;
    return h;
  };
  const canStep = (a: Point, b: Point) => {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const square = dx * dx + dz * dz;
    if (square > 0 && obstacles.some((o) => {
      const fraction = Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / square));
      return (o.x - a.x - fraction * dx) ** 2 + (o.z - a.z - fraction * dz) ** 2 < o.radius ** 2;
    })) return false;
    const distance = Math.sqrt(square) * 0.5;
    const sa = stand(a);
    const sb = stand(b);
    const mid = stand({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
    return sa !== undefined && sb !== undefined && mid !== undefined &&
      Math.max(Math.abs(sa - mid), Math.abs(sb - mid)) <= distance * 0.55 + 1e-8;
  };
  const index = (ix: number, iz: number) => (iz + cells) * width + ix + cells;
  assert.notEqual(stand(start), undefined, `seed ${seed}: spawn not walkable`);
  const queue = [[0, 0]];
  visited[index(0, 0)] = 1;
  for (let i = 0; i < queue.length; i++) {
    const [ix, iz] = queue[i];
    for (const [nx, nz] of [[ix + 1, iz], [ix - 1, iz], [ix, iz + 1], [ix, iz - 1]]) {
      if (Math.max(Math.abs(nx), Math.abs(nz)) > cells || visited[index(nx, nz)]) continue;
      if (canStep(point(ix, iz), point(nx, nz))) {
        visited[index(nx, nz)] = 1;
        queue.push([nx, nz]);
      }
    }
  }
  return (goal: Point, interaction = 0) => {
    const ix = Math.round((goal.x - start.x) / step);
    const iz = Math.round((goal.z - start.z) / step);
    const search = interaction ? Math.ceil(interaction / step) : 1;
    for (let nx = ix - search; nx <= ix + search; nx++) {
      for (let nz = iz - search; nz <= iz + search; nz++) {
        if (Math.max(Math.abs(nx), Math.abs(nz)) > cells || !visited[index(nx, nz)]) continue;
        const from = point(nx, nz);
        const distance = DISTANCE(goal, from);
        if (interaction ? distance <= interaction : distance < 2 * step && canStep(from, goal)) return true;
      }
    }
    return false;
  };
}

test('32 seeds connect the spawn, shelter, ruin, east shore and opening recipe resources', () => {
  for (const seed of SEEDS) {
    const { spawn, shelter, ruins, rack, nodes } = generate(seed);
    const solids = nodes.filter((node) => (node.kind === 'pierre' || node.kind === 'bois') && node.max >= 5);
    for (const kind of ['bois', 'pierre']) {
      assert.ok(solids.filter((node) => node.kind === kind && DISTANCE(node, spawn) > 22).length >= 3,
        `seed ${seed}: no distant solid ${kind} formations`);
    }
    const reachable = walker(seed, spawn, solids.map((node) => ({ ...node, radius: node.kind === 'pierre' ? 1.4 : 0.64 })));
    assert.ok(DISTANCE(spawn, { x: 0, z: 18 }) < 4, `seed ${seed}: unexpected spawn`);
    assert.ok(DISTANCE(spawn, shelter) < 18 && reachable(shelter), `seed ${seed}: shelter unconnected`);
    assert.ok(ruins.z < -12 && reachable(ruins), `seed ${seed}: ruin unconnected`);
    const coasting = radiusAt(seed, Math.atan2(rack.z, rack.x)) - Math.hypot(rack.x, rack.z);
    assert.ok(rack.x > 40 && coasting > 0 && coasting < 11 && reachable(rack), `seed ${seed}: rack unconnected`);
    const floor = [];
    for (let x = -2; x <= 2; x += 2) {
      for (let z = -2; z <= 2; z += 2) floor.push(heightAt(seed, shelter.x + x, shelter.z + z));
    }
    assert.ok(Math.max(...floor) - Math.min(...floor) <= 0.8, `seed ${seed}: shelter floor is uneven`);
    assert.ok(nodes.every((node) => node.left === node.max && node.max > 0), `seed ${seed}: invalid capacity`);
    assert.ok(nodes.every((node) => DISTANCE(node, shelter) >= 4), `seed ${seed}: shelter obstructed`);
    const local = nodes.filter((node) => DISTANCE(node, spawn) <= 22 && reachable(node));
    for (const [kind, count, units] of [['bois', 3, 12], ['pierre', 2, 7], ['fibre', 2, 5]] as const) {
      const matches = local.filter((node) => node.kind === kind);
      assert.ok(matches.length >= count, `seed ${seed}: too few reachable ${kind} nodes`);
      assert.ok(matches.reduce((sum, node) => sum + node.left, 0) >= units, `seed ${seed}: insufficient ${kind}`);
      assert.ok(nodes.some((node) => node.kind === kind && DISTANCE(node, spawn) > 22 && reachable(node, 2.65)),
        `seed ${seed}: no further reachable ${kind}`);
    }
    assert.ok(solids.every((node) => reachable(node, 2.65)), `seed ${seed}: solid resource outside interaction range`);
    assert.ok(local.some((node) => node.kind === 'baies'), `seed ${seed}: berries unreachable`);
  }
});
