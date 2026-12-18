import { heightAt, radiusAt } from './terrain.ts';
import { atSea, boatPose, islandRadius, navigationUnlocked, type IslandId, type Passage, type P, type State } from './world.ts';

export type CarnetRepere = 'refuge' | 'treuil' | 'stèle' | 'camp';
type Mark = { id: string; x: number; y: number; label: string };
type Geometry = { coast: string; contours: readonly string[] };
type Sample = P & { h: number };

const width = 200, height = 180, radius = 74;
const scale = (height - 24) / (radius * 2);
const seenLabels = { refuge: 'Refuge', treuil: 'Treuil', stèle: 'Stèle', camp: 'Camp' } as const;
const geometryBySeed = new Map<number, Geometry>();

function axis(value: number, size: number) {
  // Keep the marker visible on an imported save whose position falls outside the island.
  const pixel = Number.isFinite(value) ? size / 2 + value * scale : size / 2;
  return Math.round(Math.max(6, Math.min(size - 6, pixel)) * 100) / 100;
}

function project({ x, z }: P) {
  return { x: axis(x, width), y: axis(z, height) }; // The world uses negative Z for north.
}

function coords(point: P) {
  const { x, y } = project(point);
  return `${x} ${y}`;
}

function traceTriangle(sides: readonly Sample[], level: number, path: string[]) {
  const crossing: string[] = [];
  for (let i = 0; i < 3; i++) {
    const a = sides[i], b = sides[(i + 1) % 3];
    if ((a.h < level) === (b.h < level)) continue;
    const f = (level - a.h) / (b.h - a.h);
    crossing.push(coords({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f }));
  }
  if (crossing.length === 2 && crossing[0] !== crossing[1]) path.push(`M${crossing[0]}L${crossing[1]}`);
}

function relief(seed: number) {
  // One coarse height grid for both elevations, only calculated when a seed first needs the map.
  const extent = 72, step = 3, size = 1 + 2 * extent / step;
  const grid = Array.from({ length: size * size }, (_, i) => {
    const x = (i % size) * step - extent, z = Math.floor(i / size) * step - extent;
    return { x, z, h: heightAt(seed, x, z) };
  });
  return [4, 7].map(level => {
    const path: string[] = [];
    for (let row = 0; row < size - 1; row++) {
      for (let col = 0; col < size - 1; col++) {
        const i = row * size + col;
        const a = grid[i], b = grid[i + 1], c = grid[i + size], d = grid[i + size + 1];
        if (Math.max(a.h, b.h, c.h, d.h) < level || Math.min(a.h, b.h, c.h, d.h) >= level) continue;
        traceTriangle([a, b, d], level, path);
        traceTriangle([a, d, c], level, path);
      }
    }
    return path.join('');
  });
}

function geometry(seed: number): Geometry {
  const previous = geometryBySeed.get(seed);
  if (previous) return previous;
  const coast = Array.from({ length: 96 }, (_, i) => {
    const angle = i * Math.PI / 48, r = radiusAt(seed, angle);
    return `${i === 0 ? 'M' : 'L'}${coords({ x: Math.cos(angle) * r, z: Math.sin(angle) * r })}`;
  }).join('') + 'Z';
  const fresh = { coast, contours: relief(seed) };
  geometryBySeed.set(seed, fresh);
  if (geometryBySeed.size > 12) {
    const oldest = geometryBySeed.keys().next();
    if (!oldest.done) geometryBySeed.delete(oldest.value);
  }
  return fresh;
}

/** Supplies geometry and fixed labels, not markup or positional information about undiscovered landmarks. */
export function mapSheet(s: State, seen: ReadonlySet<CarnetRepere>): { coast: string; contours: string[]; marks: Mark[] } {
  const { coast, contours } = geometry(s.seed >>> 0);
  const marks: Mark[] = [{ id: 'joueur', label: 'Toi', ...project(s.player) }];
  const add = (id: CarnetRepere, point: P) => {
    if (seen.has(id)) marks.push({ id, label: seenLabels[id], ...project(point) });
  };
  add('refuge', s.shelter);
  add('treuil', s.rack);
  add('stèle', s.ruins);
  if (seen.has('camp')) {
    const camp = s.buildings.find(b => b.kind === 'feu' && heightAt(s.seed, b.x, b.z) >= 0.36);
    if (camp) add('camp', camp);
  }
  // The caller can restyle or replace its own contour list without mutating the cache.
  return { coast, contours: [...contours], marks };
}

const atlasWidth = 286, atlasHeight = 176;
// World metres mapped uniformly to SVG units; north is negative Z on both sheets.
function atlasPoint(p: P) { return { x: 82 + p.x, y: 88 + p.z }; }

function atlasPath(points: readonly P[], closed = false) {
  const round = (n: number) => Math.round(n * 100) / 100;
  return points.map((p, i) => {
    const { x, y } = atlasPoint(p);
    return `${i === 0 ? 'M' : 'L'}${round(x)} ${round(y)}`;
  }).join('') + (closed ? 'Z' : '');
}

export type ArchipelagoSheet = {
  width: number;
  height: number;
  coasts: { id: IslandId; path: string }[];
  reef: string;
  route: { passage: Passage; path: string; label: string };
  marks: Mark[];
};

/** Navigation overview. The detailed shoreline sheet keeps its own projection and discoveries. */
export function archipelagoSheet(s: State): ArchipelagoSheet | null {
  if (!navigationUnlocked(s)) return null;
  const { centers, docks, reef, forward, side, routes } = s.chart;
  const coasts = (['home', 'shoal'] as const).map(id => ({
    id,
    path: atlasPath(Array.from({ length: 96 }, (_, i) => {
      const a = i * Math.PI / 48, r = islandRadius(s.seed, id, a), c = centers[id];
      return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r };
    }), true),
  }));
  const reefPath = atlasPath(Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12;
    const u = Math.cos(a) * reef.alongRadius, v = Math.sin(a) * reef.acrossRadius;
    return { x: reef.center.x + forward.x * u + side.x * v, z: reef.center.z + forward.z * u + side.z * v };
  }), true);
  const route = [docks.home.berth, ...routes[s.passage], docks.shoal.berth];
  if ((s.nav.mode === 'sailing' ? s.nav.lastDock : s.region) === 'shoal') route.reverse();
  return {
    width: atlasWidth, height: atlasHeight, coasts, reef: reefPath,
    route: { passage: s.passage, path: atlasPath(route),
      label: s.passage === 'large' ? 'Passe du large' : 'Chenal sous le vent' },
    marks: [
      { id: 'joueur', label: 'Toi', ...atlasPoint(atSea(s) ? boatPose(s) : s.player) },
      { id: 'rivage', label: 'Le Rivage', ...atlasPoint(centers.home) },
      { id: 'autre-cote', label: s.shoalVisited ? s.shoal.name : 'Côte inconnue', ...atlasPoint(centers.shoal) },
    ],
  };
}
