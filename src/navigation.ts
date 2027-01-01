/** Continuous, deterministic XZ navigation. Terrain and land-side access stay in the caller. */
export type NavPoint = Readonly<{ x: number; z: number }>;
export type IslandId = 'home' | 'shoal';
export type Passage = 'large' | 'chenal';
export type Dock = Readonly<{
  island: IslandId;
  land: NavPoint;
  berth: NavPoint;
  /** Heading uses atan2(dx, dz) like the player in world.ts. */
  departHeading: number;
  shoreArc: readonly NavPoint[];
}>;
export type NavigationPorts = Readonly<{
  /** Coast angle uses atan2(localZ, localX), not the boat's heading convention. */
  radiusAt(island: IslandId, angle: number): number;
  heightAt(island: IslandId, localPoint: NavPoint): number;
  isLand(worldPoint: NavPoint): boolean;
  canDock(dock: Dock): boolean;
}>;
export type NavigationMap = Readonly<{
  centers: Readonly<Record<IslandId, NavPoint>>;
  docks: Readonly<Record<IslandId, Dock>>;
  forward: NavPoint;
  side: NavPoint;
  reef: Readonly<{ center: NavPoint; alongRadius: number; acrossRadius: number }>;
  routes: Readonly<Record<Passage, readonly NavPoint[]>>;
  bounds: Readonly<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
  /** Optional nonrectangular coastal extent; independent of physical land and reefs. */
  allowsWater?: (point:NavPoint)=>boolean;
}>;
// L'unique liaison actuelle. Les bouées du générateur restent rangées du Rivage vers le Goulet.
const RIVAGE_GOULET = {
  home: { origin: 'home', destination: 'shoal', sign: 1 },
  shoal: { origin: 'shoal', destination: 'home', sign: -1 },
} as const;
type RivageGouletLeg = typeof RIVAGE_GOULET[IslandId];

export function rivageGouletLeg(origin: IslandId): RivageGouletLeg {
  return RIVAGE_GOULET[origin];
}
export function rivageGouletBuoys(map: NavigationMap, leg: RivageGouletLeg, passage: Passage): readonly NavPoint[] {
  const buoys = map.routes[passage];
  return leg.sign === 1 ? buoys : [...buoys].reverse();
}
export function rivageGouletLine(map: NavigationMap, leg: RivageGouletLeg, passage: Passage): readonly NavPoint[] {
  return [map.docks[leg.origin].berth, ...rivageGouletBuoys(map, leg, passage), map.docks[leg.destination].berth];
}

export type Weather = Readonly<{ storm: number; wind: number }>;
export type Helm = Readonly<{ throttle: number; steer: number }>;
export const NAVIGATION_VERSION = 1;
export type Sailing = Readonly<{
  version: typeof NAVIGATION_VERSION;
  mode: 'sailing';
  x: number;
  z: number;
  heading: number;
  /** Signed metres per second. Reverse is negative; yaw is independent. */
  speed: number;
  lastDock: IslandId;
}>;
type Moored = Readonly<{ version: typeof NAVIGATION_VERSION; mode: 'moored'; dock: IslandId }>;
export type NavigationState = Moored | Sailing;
export type NavigationPose = NavPoint & Readonly<{ heading: number; speed: number }>;
export type DockResult =
  | Readonly<{ ok: true; state: NavigationState; dock: Dock }>
  | Readonly<{ ok: false; reason: 'wrong-mode' | 'too-far' | 'too-fast' | 'berth-closed' }>;

const ISLANDS: readonly IslandId[] = ['home', 'shoal'];
const HULL = 0.46;
const BOARD_RANGE = 2.8;
export const BERTH_RANGE = 2.55;
const DOCK_SPEED = 0.62;
const FORWARD_MAX = 5.55;
const REVERSE_MAX = 2.3;
const TAU = 2 * Math.PI;

const clamp = (n: number, lo: number, hi: number) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : 0;
const smooth = (n: number) => { const t = clamp(n, 0, 1); return t * t * (3 - 2 * t); };
const distance = (a: NavPoint, b: NavPoint) => Math.hypot(a.x - b.x, a.z - b.z);
const offset = (p: NavPoint, v: NavPoint, m: number): NavPoint => ({ x: p.x + v.x * m, z: p.z + v.z * m });
const relative = (p: NavPoint, origin: NavPoint): NavPoint => ({ x: p.x - origin.x, z: p.z - origin.z });
const dot = (a: NavPoint, b: NavPoint) => a.x * b.x + a.z * b.z;
const finitePoint = (p: NavPoint) => Number.isFinite(p.x) && Number.isFinite(p.z);
const wrap = (heading: number) => ((heading + Math.PI) % TAU + TAU) % TAU - Math.PI;
const isIsland = (id: unknown): id is IslandId => id === 'home' || id === 'shoal';

export function islandCenters(seed: number): Readonly<Record<IslandId, NavPoint>> {
  let sway = Math.imul((seed >>> 0) ^ 0x562b7b17, 0x9e3779b9);
  sway = Math.imul(sway ^ (sway >>> 16), 0x85ebca6b);
  const stripe = ((sway ^ (sway >>> 13)) >>> 0) / 4294967296;
  return { home: { x: 0, z: 0 }, shoal: { x: 155, z: (stripe - 0.5) * 19 } };
}

function wetAt(ports: NavigationPorts, point: NavPoint) {
  return !ports.isLand(point) && !ports.isLand({ x: point.x + HULL, z: point.z })
    && !ports.isLand({ x: point.x - HULL, z: point.z }) && !ports.isLand({ x: point.x, z: point.z + HULL })
    && !ports.isLand({ x: point.x, z: point.z - HULL });
}

/** Direct bearing only: uses the same hull clearance as a real step. No route finding. */
export function landBlocksDirectRoute(ports:NavigationPorts,from:NavPoint,to:NavPoint):boolean{
  const slices=Math.max(1,Math.ceil(distance(from,to)/(.5*HULL)));
  for(let i=1;i<=slices;i++)if(!wetAt(ports,{x:from.x+(to.x-from.x)*i/slices,z:from.z+(to.z-from.z)*i/slices}))return true;
  return false;
}

function findDock(
  island: IslandId, center: NavPoint, opposite: NavPoint, ports: NavigationPorts,
  preferredLand?: NavPoint, preferredBerth?: NavPoint,
): Dock {
  const face = (point: NavPoint) => Math.atan2(point.z - center.z, point.x - center.x);
  const radial = (angle: number, r: number) => ({ x: center.x + Math.cos(angle) * r, z: center.z + Math.sin(angle) * r });
  const dry = (point: NavPoint) => {
    if (!ports.isLand(point)) return false;
    const { x, z } = relative(point, center);
    if (ports.heightAt(island, { x, z }) < 0.4) return false;
    const e = ports.heightAt(island, { x: x + HULL, z });
    const w = ports.heightAt(island, { x: x - HULL, z });
    const s = ports.heightAt(island, { x, z: z + HULL });
    const n = ports.heightAt(island, { x, z: z - HULL });
    return Math.min(e, w, s, n) >= 0.32 && Math.hypot(e - w, s - n) / (2 * HULL) <= 0.55;
  };
  const shoreline = (angle: number) => Array.from({ length: 7 }, (_, i) => {
    const theta = angle + (i - 3) * 0.045;
    return radial(theta, ports.radiusAt(island, theta));
  });
  function candidate(angle: number, land: NavPoint, berth: NavPoint): Dock | null {
    if (!finitePoint(land) || !finitePoint(berth) || !dry(land) || !wetAt(ports, berth)) return null;
    const gap = distance(land, berth);
    if (gap < 2.1 || gap > 15) return null;
    return { island, land: { x: land.x, z: land.z }, berth: { x: berth.x, z: berth.z },
      departHeading: Math.atan2(berth.x - land.x, berth.z - land.z), shoreArc: shoreline(angle) };
  }
  if (preferredLand && finitePoint(preferredLand)) {
    const angle = face(preferredLand);
    const berth = preferredBerth ?? radial(angle, ports.radiusAt(island, angle) + 3.15);
    const result = candidate(angle, preferredLand, berth);
    if (result) return result;
  }
  const facing = face(opposite);
  for (const fan of [0, 0.075, -0.075, 0.16, -0.16, 0.29, -0.29]) {
    const angle = facing + fan;
    const coast = ports.radiusAt(island, angle);
    if (!Number.isFinite(coast) || coast < 10) continue;
    for (const inset of [5.4, 6.8, 8.3, 10.1]) {
      const result = candidate(angle, radial(angle, coast - inset), radial(angle, coast + 3.15));
      if (result) return result;
    }
  }
  throw new Error(`Navigation : aucune grève accostable (${island})`);
}

export function makeNavigationMap(
  seed: number, ports: NavigationPorts,
  anchors: Readonly<{ homeLand?: NavPoint; shoalLand?: NavPoint; shoalBerth?: NavPoint }> = {},
): NavigationMap {
  const centers = islandCenters(seed);
  const home = findDock('home', centers.home, centers.shoal, ports, anchors.homeLand);
  const shoal = findDock('shoal', centers.shoal, centers.home, ports, anchors.shoalLand, anchors.shoalBerth);
  const length = distance(home.berth, shoal.berth);
  if (length < 34) throw new Error('Navigation : passage trop étroit pour les deux routes');
  const v = relative(shoal.berth, home.berth);
  const forward = { x: v.x / length, z: v.z / length };
  const side = { x: -forward.z, z: forward.x };
  const at = (fraction: number, cross: number) => offset(offset(home.berth, forward, fraction * length), side, cross);
  const acrossRadius = 7.2;
  const reefCross = 9.7;
  const channelCross = reefCross + acrossRadius + 4.1;
  return {
    centers, docks: { home, shoal }, forward, side,
    reef: { center: at(0.52, reefCross), alongRadius: Math.min(11.6, length * 0.19), acrossRadius },
    routes: {
      large: [at(0.48, -1.4)],
      chenal: [at(0.24, channelCross * 0.88), at(0.52, channelCross), at(0.79, channelCross * 0.88)],
    },
    bounds: {
      minX: Math.min(home.berth.x, shoal.berth.x) - 25,
      maxX: Math.max(home.berth.x, shoal.berth.x) + 29,
      minZ: Math.min(home.berth.z, shoal.berth.z) - 41,
      maxZ: Math.max(home.berth.z, shoal.berth.z) + 49,
    },
  };
}

export function initialNavigation(): NavigationState {
  return { version: NAVIGATION_VERSION, mode: 'moored', dock: 'home' };
}

export function navigationPose(map: NavigationMap, state: NavigationState): NavigationPose {
  if (state.mode === 'sailing') return { x: state.x, z: state.z, heading: state.heading, speed: state.speed };
  const dock = map.docks[state.dock];
  return { ...dock.berth, heading: dock.departHeading, speed: 0 };
}

function reefCoordinates(map: NavigationMap, point: NavPoint): NavPoint {
  const delta = relative(point, map.reef.center);
  return { x: dot(delta, map.forward) / (map.reef.alongRadius + HULL),
    z: dot(delta, map.side) / (map.reef.acrossRadius + HULL) };
}

/** Le segment jusqu’à la balise, pas l’orientation du canot ni le contour dessiné. */
export function reefBlocksDirectRoute(map: NavigationMap, from: NavPoint, to: NavPoint): boolean {
  const a = reefCoordinates(map, from), delta = relative(reefCoordinates(map, to), a);
  const length2 = dot(delta, delta);
  if (length2 === 0) return false;
  const t = clamp(-dot(a, delta) / length2, 0, 1), closest = offset(a, delta, t);
  return dot(closest, closest) < 1;
}

function navigable(map: NavigationMap, ports: NavigationPorts, point: NavPoint): boolean {
  const { minX, maxX, minZ, maxZ } = map.bounds;
  if (point.x < minX || point.x > maxX || point.z < minZ || point.z > maxZ || !finitePoint(point) || map.allowsWater&&!map.allowsWater(point)) return false;
  const p = reefCoordinates(map, point);
  return dot(p, p) >= 1 && wetAt(ports, point);
}

export function launch(map: NavigationMap, ports: NavigationPorts, state: NavigationState, walker: NavPoint): DockResult {
  if (state.mode !== 'moored') return { ok: false, reason: 'wrong-mode' };
  const dock = map.docks[state.dock];
  if (!finitePoint(walker) || distance(walker, dock.land) > BOARD_RANGE) return { ok: false, reason: 'too-far' };
  if (!ports.isLand(walker) || !ports.canDock(dock) || !navigable(map, ports, dock.berth))
    return { ok: false, reason: 'berth-closed' };
  return { ok: true, dock, state: { version: NAVIGATION_VERSION, mode: 'sailing',
    ...dock.berth, heading: wrap(dock.departHeading), speed: 0, lastDock: dock.island } };
}

export function tryDock(map: NavigationMap, ports: NavigationPorts, state: NavigationState): DockResult {
  if (state.mode !== 'sailing') return { ok: false, reason: 'wrong-mode' };
  const island = ISLANDS.find((id) => distance(state, map.docks[id].berth) <= BERTH_RANGE);
  if (!island) return { ok: false, reason: 'too-far' };
  if (!Number.isFinite(state.speed) || Math.abs(state.speed) > DOCK_SPEED) return { ok: false, reason: 'too-fast' };
  const dock = map.docks[island];
  if (!ports.canDock(dock) || !navigable(map, ports, state)) return { ok: false, reason: 'berth-closed' };
  // The capture circle must not shortcut across a land lip or breakwater.
  const hit = relative(dock.berth, state);
  const slices = Math.max(1, Math.ceil(distance(state, dock.berth) / HULL));
  for (let i = 1; i <= slices; i++) {
    if (!navigable(map, ports, offset(state, hit, i / slices))) return { ok: false, reason: 'berth-closed' };
  }
  return { ok: true, dock, state: { version: NAVIGATION_VERSION, mode: 'moored', dock: island } };
}

/** Presentation only: an actual native speed refusal during an approach.
 * Do not warn during normal acceleration away from the previous dock. */
export function approachingDockTooFast(map:NavigationMap,state:NavigationState,result:DockResult):boolean{
  return state.mode==='sailing'&&!result.ok&&result.reason==='too-fast'&&ISLANDS.some(id=>{
    const berth=map.docks[id].berth,dx=berth.x-state.x,dz=berth.z-state.z;
    return Math.hypot(dx,dz)<=BERTH_RANGE&&state.speed*(dx*Math.sin(state.heading)+dz*Math.cos(state.heading))>0;
  });
}

/** Local wind shadow of the reef; zero on the exposed side, regardless of selected buoys. */
export function reefShelter(map:NavigationMap,point:NavPoint):number{
  if(!finitePoint(point))return 0;
  const delta = relative(point, map.reef.center);
  const along = Math.abs(dot(delta, map.forward));
  const cross = dot(delta, map.side);
  const lengthShadow = 1 - smooth((along - map.reef.alongRadius) / 22);
  const widthShadow = smooth((cross - map.reef.acrossRadius + 2.2) / 4.5)
    * (1 - smooth((cross - map.reef.acrossRadius - 10) / 12));
  return lengthShadow * widthShadow;
}

/** Spray in [0,1], sampled where the hull actually sails. Wind blows toward map.side. */
export function waterExposure(map: NavigationMap, point: NavPoint, weather: Weather): number {
  const squall = 0.82 * clamp(weather.storm, 0, 1) + 0.18 * clamp(weather.wind, 0, 1);
  if (squall === 0 || !finitePoint(point)) return 0;
  const nearest = Math.min(distance(point, map.docks.home.berth), distance(point, map.docks.shoal.berth));
  return squall * smooth(nearest / 13) * (1 - 0.91 * reefShelter(map,point));
}

export function stepNavigation(
  map: NavigationMap, ports: NavigationPorts, state: NavigationState,
  dt: number, input: Helm, weather: Weather, localDrift: NavPoint = map.side,
  onLandBlocked?:()=>void,
): NavigationState {
  dt = clamp(dt, 0, 0.25);
  if (state.mode === 'moored' || dt === 0) return state;
  const steer = clamp(input.steer, -1, 1);
  const throttle = clamp(input.throttle, -1, 1);
  const wind = clamp(weather.wind, 0, 1);
  const target = throttle * (throttle >= 0 ? FORWARD_MAX : REVERSE_MAX);
  const slices = Math.ceil(dt / 0.035);
  const h = dt / slices;
  let { x, z, speed, heading } = state;
  for (let i = 0; i < slices; i++) {
    heading = wrap(heading + steer * 1.72 * h);
    const braking = Math.abs(target) < Math.abs(speed) || speed * target < 0;
    const limit = (braking ? 5.1 : 3.85) * h;
    speed += clamp(target - speed, -limit, limit);
    if (Math.abs(speed) < 1e-8) { speed = 0; continue; }
    const drift = wind * 0.48 * Math.min(1, Math.abs(speed)) * waterExposure(map, { x, z }, weather);
    const next = {
      x: x + (Math.sin(heading) * speed + localDrift.x * drift) * h,
      z: z + (Math.cos(heading) * speed + localDrift.z * drift) * h,
    };
    if (navigable(map, ports, next)) { x = next.x; z = next.z; }
    else {
      if(onLandBlocked&&!wetAt(ports,next))onLandBlocked();
      speed = 0; // No bounce, inertia advance or invisible push through the shore.
    }
  }
  return { ...state, x, z, speed, heading };
}

/** Decode a bounded simulation snapshot; does not launch, advance or repair it. */
export function decodeNavigation(map: NavigationMap, ports: NavigationPorts, value: unknown): NavigationState | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (raw.version !== NAVIGATION_VERSION) return null;
  if (raw.mode === 'moored' && isIsland(raw.dock)) return { version: NAVIGATION_VERSION, mode: 'moored', dock: raw.dock };
  if (raw.mode !== 'sailing' || !isIsland(raw.lastDock)) return null;
  const { x, z, heading, speed } = raw;
  if (typeof x !== 'number' || typeof z !== 'number' || typeof heading !== 'number' || typeof speed !== 'number'
    || !Number.isFinite(heading) || !Number.isFinite(speed) || heading < -Math.PI || heading > Math.PI
    || speed < -REVERSE_MAX || speed > FORWARD_MAX || !navigable(map, ports, { x, z })) return null;
  return { version: NAVIGATION_VERSION, mode: 'sailing', x, z, heading, speed, lastDock: raw.lastDock };
}
