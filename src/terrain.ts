export type ResourceKind = 'bois' | 'pierre' | 'fibre' | 'baies';
export type Point = { x: number; z: number };
export type ResourceNode = Point & { id: string; kind: ResourceKind; left: number; max: number };
export type Terrain = { spawn: Point; shelter: Point; ruins: Point; rack: Point; nodes: ResourceNode[] };

/** Bump when an established seed no longer regenerates the same geometry or node IDs. */
export const WORLD_GENERATOR_VERSION = 1;
const MAX_RADIUS = 74;
const WATER_CLEARANCE = 0.32;
const PLAYER_RADIUS = 0.46;
const WALKABLE_GRADE = 0.55;

function roll(seed: number, slot: number): number {
  let x = (seed + Math.imul(slot + 1, 0x9e3779b9)) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

type Profile = {
  seed: number;
  coast0: number; coast1: number; coast2: number; coast3: number;
  ridgeX: number; ridgeZ: number; ridgeH: number;
  knollX: number; knollZ: number; ripples: number;
};
let latestProfile: Profile | undefined;

function profileFor(seed: number): Profile {
  seed >>>= 0;
  if (latestProfile?.seed === seed) return latestProfile;
  const signed = (slot: number) => 2 * roll(seed, slot) - 1;
  latestProfile = {
    seed,
    coast0: 0.4 + signed(0) * 0.45,
    coast1: -0.5 + signed(1) * 0.7,
    coast2: 1.05 + signed(2) * 0.7,
    coast3: signed(3) * Math.PI,
    ridgeX: -26 + signed(4) * 2.4,
    ridgeZ: -23 + signed(5) * 2.7,
    ridgeH: 8.6 + signed(6) * 0.9,
    knollX: 27 + signed(7) * 2.2,
    knollZ: -16 + signed(8) * 2.1,
    ripples: Math.PI * signed(9),
  };
  return latestProfile;
}

function coast(p: Profile, angle: number): number {
  return 59.4 + 5.2 * Math.cos(angle + p.coast0) + 3.7 * Math.sin(2 * angle + p.coast1)
    + 3.7 * Math.cos(3 * angle + p.coast2) + 1.6 * Math.sin(5 * angle + p.coast3);
}

/** Angle convention matches atan2(z, x): zero faces east (+X). */
export function radiusAt(seed: number, angle: number): number {
  return coast(profileFor(seed), angle);
}

function smooth(t: number): number {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}

function mound(x: number, z: number, cx: number, cz: number, sx: number, sz: number): number {
  const dx = (x - cx) / sx;
  const dz = (z - cz) / sz;
  const t = 1 - dx * dx - dz * dz;
  return t > 0 ? t * t * t : 0;
}

function sample(p: Profile, x: number, z: number): number {
  const r2 = x * x + z * z;
  if (r2 >= MAX_RADIUS * MAX_RADIUS) return 0;
  const inland = coast(p, Math.atan2(z, x)) - Math.sqrt(r2);
  if (inland <= 0) return 0;

  // Wide beaches rise to a low plateau; most of the vertical drama is inland.
  const beach = 0.66 * smooth(inland / 5.7);
  const terrace = 2.35 * smooth((inland - 3.0) / 21);
  const relief = p.ridgeH * mound(x, z, p.ridgeX, p.ridgeZ, 27, 31)
    + 4.0 * mound(x, z, p.knollX, p.knollZ, 27, 21)
    + 1.9 * mound(x, z, -32, 23, 24, 21);
  const grain = 0.22 * Math.sin(x * 0.185 + p.ripples) * Math.cos(z * 0.152)
    + 0.13 * Math.sin((x + z) * 0.15 - p.ripples);
  return beach + terrace + (relief + grain) * smooth(inland / 12);
}

export function heightAt(seed: number, x: number, z: number): number {
  return sample(profileFor(seed), x, z);
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function feet(p: Profile, x: number, z: number): number | undefined {
  const mid = sample(p, x, z);
  if (mid < WATER_CLEARANCE) return undefined;
  const n = sample(p, x, z - PLAYER_RADIUS);
  const s = sample(p, x, z + PLAYER_RADIUS);
  const w = sample(p, x - PLAYER_RADIUS, z);
  const e = sample(p, x + PLAYER_RADIUS, z);
  if (Math.min(n, s, w, e) < WATER_CLEARANCE) return undefined;
  const span = 2 * PLAYER_RADIUS;
  return (s - n) ** 2 + (e - w) ** 2 <= (WALKABLE_GRADE * span) ** 2 ? mid : undefined;
}

// Prove a continuous sampled route, not merely a dry endpoint. Straight segments
// through verified waypoints are conservative; no per-frame pathfinding is needed.
function walk(p: Profile, a: Point, b: Point): boolean {
  const length = distance(a, b);
  const steps = Math.max(1, Math.ceil(length / 0.9));
  const maxRise = WALKABLE_GRADE * (length / steps) + 1e-8;
  let previous = feet(p, a.x, a.z);
  if (previous === undefined) return false;
  for (let i = 1; i <= steps; i++) {
    const fraction = i / steps;
    const h = feet(p, a.x + (b.x - a.x) * fraction, a.z + (b.z - a.z) * fraction);
    if (h === undefined || Math.abs(h - previous) > maxRise) return false;
    previous = h;
  }
  return true;
}

function buildingGround(p: Profile, point: Point): boolean {
  let low = Infinity;
  let high = -Infinity;
  for (let dx = -2; dx <= 2; dx += 2) {
    for (let dz = -2; dz <= 2; dz += 2) {
      const h = feet(p, point.x + dx, point.z + dz);
      if (h === undefined) return false;
      low = Math.min(low, h);
      high = Math.max(high, h);
    }
  }
  return high - low <= 0.75;
}

function near(p: Profile, slot: number, c: Point, nudge: number): Point[] {
  const dx = (roll(p.seed, slot) - 0.5) * 2 * nudge;
  const dz = (roll(p.seed, slot + 1) - 0.5) * 2 * nudge;
  return [
    { x: c.x + dx, z: c.z + dz },
    c,
    { x: c.x - dz, z: c.z + dx },
    { x: c.x + dz, z: c.z - dx },
  ];
}

function site(name: string, seed: number, choices: readonly Point[], accept: (p: Point) => boolean): Point {
  const found = choices.find(accept);
  if (found) return found;
  throw new Error(`Terrain ${seed}: aucun emplacement jouable (${name})`);
}

type StartSlot = { kind: ResourceKind; x: number; z: number; max: number };
const STARTERS: readonly StartSlot[] = [
  { kind: 'bois', x: -6, z: 4, max: 4 },
  { kind: 'bois', x: 7, z: -7, max: 4 },
  { kind: 'bois', x: -14, z: 7, max: 4 },
  { kind: 'pierre', x: -3.8, z: -7, max: 4 },
  { kind: 'pierre', x: 12, z: 2, max: 4 },
  { kind: 'fibre', x: 4, z: 6, max: 3 },
  { kind: 'fibre', x: -4, z: -10.5, max: 3 },
  { kind: 'baies', x: 9.5, z: 8.5, max: 3 },
];
const WILD_KINDS: readonly ResourceKind[] = ['bois', 'fibre', 'pierre', 'bois', 'baies', 'pierre', 'fibre'];

export function generate(seed: number): Terrain {
  const p = profileFor(seed);
  const spawn = site('départ', p.seed, near(p, 32, { x: 0, z: 18 }, 1.1), (candidate) =>
    feet(p, candidate.x, candidate.z) !== undefined);
  const shelter = site('clairière', p.seed, [
    ...near(p, 42, { x: -10, z: 12.5 }, 1.4),
    { x: -10, z: 15 },
    { x: -8, z: 13 },
  ], (candidate) => buildingGround(p, candidate) && walk(p, spawn, candidate));
  const waypoints = [spawn];
  for (const point of [{ x: 9, z: -7 }, { x: 18, z: 11 }, { x: -15, z: 25 }, { x: -12, z: -4 }]) {
    if (waypoints.some((mid) => walk(p, mid, point))) waypoints.push(point);
  }
  const connected = (candidate: Point) => waypoints.some((mid) => walk(p, mid, candidate));
  const ruins = site('ruines', p.seed, [
    ...near(p, 50, { x: -6, z: -18.5 }, 1.5),
    { x: -4, z: -19 },
    { x: 7, z: -19 },
  ], connected);
  waypoints.push(ruins);

  const rackChoices: Point[] = [];
  for (const angle of [0.09 + (roll(p.seed, 56) - 0.5) * 0.15, 0.1, 0.23, -0.15]) {
    for (const inset of [6.8, 8.2, 9.6]) {
      const r = coast(p, angle) - inset;
      rackChoices.push({ x: Math.cos(angle) * r, z: Math.sin(angle) * r });
    }
  }
  const rack = site('côte est', p.seed, rackChoices, connected);
  waypoints.push(rack);

  const nodes: ResourceNode[] = [];
  const room = (candidate: Point, spacing: number) => distance(candidate, spawn) > 2.4 &&
    distance(candidate, shelter) >= 4 && distance(candidate, ruins) >= 4 && distance(candidate, rack) >= 4 &&
    !nodes.some((other) => distance(other, candidate) < spacing);
  const add = (id: string, kind: ResourceKind, anchor: Point, max: number) => {
    nodes.push({ id, kind, x: anchor.x, z: anchor.z, left: max, max });
  };
  for (const [i, slot] of STARTERS.entries()) {
    const target = { x: spawn.x + slot.x, z: spawn.z + slot.z };
    const anchor = site(slot.kind, p.seed, near(p, 70 + 2 * i, target, 0.92), (candidate) =>
      distance(candidate, spawn) <= 22 && room(candidate, 2.35) && connected(candidate));
    add(`start-${i}`, slot.kind, anchor, slot.max);
  }

  // Slot identities remain stable when individual candidates need a terrain-aware retry.
  // After the opening, sidetrips reveal different patches rather than a uniform resource grid.
  for (let i = 0; i < 56; i++) {
    const seedSlot = 100 + i * 19;
    const kind = WILD_KINDS[i % WILD_KINDS.length];
    for (let retry = 0; retry < 9; retry++) {
      const angle = 2 * Math.PI * roll(p.seed, seedSlot + retry * 2);
      const r = (0.32 + 0.60 * Math.sqrt(roll(p.seed, seedSlot + retry * 2 + 1))) * coast(p, angle);
      const candidate = { x: Math.cos(angle) * r, z: Math.sin(angle) * r };
      if (distance(candidate, spawn) < 19 || !room(candidate, 3.9) || !connected(candidate)) continue;
      // Small branches and loose stone stay nonblocking in the opening. Full
      // pines and boulders are larger stocks visibly met further from camp.
      const solid = (kind === 'bois' || kind === 'pierre') && distance(candidate, spawn) > 22;
      const max = (solid ? 5 : 2) + Math.floor(roll(p.seed, seedSlot + 18) * 3);
      add(`wild-${i}`, kind, candidate, max);
      break;
    }
  }
  return { spawn, shelter, ruins, rack, nodes };
}
