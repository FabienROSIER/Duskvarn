import { cablePose, createCableRoute, type CableRoute, type CableState } from './cable.ts';
import { shoalHeight, shoalLandmarks, type ShoalPoint } from './shoal.ts';

type Point = Readonly<ShoalPoint>;
type Travel = Readonly<{ elapsed: number; braked: boolean }>;
export type CounterweightBlock =
  | Readonly<{ place: 'ground'; at: Point }>
  | Readonly<{ place: 'held'; safe: Point }>
  | (Readonly<{ place: 'descending' }> & Travel)
  | Readonly<{ place: 'received' | 'mounted' }>;
export type CounterweightSite = Readonly<{
  seed: number; anchor: number; block: Point; lever: Point; net: Point; cable: CableRoute;
}>;
export type CounterweightState = Readonly<{
  version: 1;
  seed: number;
  anchor: number;
  block: CounterweightBlock;
  returning: Travel | null;
  net: Readonly<{ elapsed: number }> | null;
}>;
/** Dispatch commits both fields together. The block never has an item id or an inventory count. */
export type CounterweightLedger = Readonly<{ state: CounterweightState; rope: number }>;
export type CounterweightOperator = Readonly<{
  onShoal: boolean;
  at: Point;
  /** Existing .80 basket state. Its idle upper pose is borrowed exclusively while this module owns it. */
  stoneCable: CableState;
  canSetDown?: (at: Point) => boolean;
}>;
export type CounterweightAction =
  'lift' | 'set-down' | 'dispatch' | 'brake' | 'resume' | 'install' | 'lower-net' | 'raise-net';
export type CounterweightOutcome =
  | Readonly<{ ok: false; why: string; next: CounterweightLedger }>
  | Readonly<{ ok: true; why: string; next: CounterweightLedger; event?: 'filet-sur-banc' | 'filet-vide' }>;

export const COUNTERWEIGHT_ROPE_COST = 1;
export const COUNTERWEIGHT_CARRY_SPEED = .56;
const stationReach = 2.45;
const groundReach = 1.55;
const leverReach = 2.1;
const netPeriod = 11;
const schoolStarts = 3.5;
const schoolLeaves = 6.5;

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const point = (p: Point): Point => ({ x: p.x, z: p.z });
const finite = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.z);
function stableGround(seed: number, p: Point): boolean {
  if (!finite(p) || shoalHeight(seed, p.x, p.z) < .24) return false;
  const samples = [[-.6, 0], [.6, 0], [0, -.6], [0, .6]].map(([x, z]) => shoalHeight(seed, p.x + x, p.z + z));
  return Math.min(...samples) > .12 && Math.max(...samples) - Math.min(...samples) <= .63;
}
/** Island-local coordinates only. The caller chooses a free anchor once, then reuses that stored id. */
export function createCounterweightSite(
  seed: number, available: (p: Point) => boolean = () => true, pinnedAnchor?: number,
): CounterweightSite | null {
  seed >>>= 0;
  const cable = createCableRoute(seed);
  const { landing } = shoalLandmarks(seed);
  const offsets = [{ x: -2.85, z: .95 }, { x: -3.1, z: -1.6 }, { x: -4, z: .9 }];
  for (const [i, offset] of offsets.entries()) {
    const block = { x: cable.source.x + offset.x, z: cable.source.z + offset.z };
    if (!stableGround(seed, block) || (pinnedAnchor === undefined && !available(block))) continue;
    for (let j = 0; j < 3; j++) {
      const anchor = i * 3 + j;
      if (pinnedAnchor !== undefined && pinnedAnchor !== anchor) continue;
      const z = landing.z - (8 + 1.6 * j);
      let lo = landing.x - 17, hi = landing.x + 13;
      if (shoalHeight(seed, lo, z) > 0 || !shoalHeight(seed, hi, z)) continue;
      for (let k = 0; k < 28; k++) {
        const mid = (lo + hi) / 2;
        if (shoalHeight(seed, mid, z) > 0) hi = mid;
        else lo = mid;
      }
      const edge = (lo + hi) / 2;
      const lever = { x: edge + 2.2, z }, net = { x: edge - 2.45, z };
      if (stableGround(seed, lever) && !shoalHeight(seed, net.x, net.z) &&
          (pinnedAnchor !== undefined || available(lever))) return { seed, anchor, block, lever, net, cable };
    }
  }
  return null;
}

export function initialCounterweight(site: CounterweightSite): CounterweightState {
  return { version: 1, seed: site.seed, anchor: site.anchor,
    block: { place: 'ground', at: point(site.block) }, returning: null, net: null };
}
export const counterweightMotion = (s: CounterweightState) => s.block.place === 'held' ? COUNTERWEIGHT_CARRY_SPEED : 1;
export const counterweightCanEmbark = (s: CounterweightState) => s.block.place !== 'held';
export const counterweightOwnsCable = (s: CounterweightState) =>
  s.block.place === 'descending' || s.block.place === 'received' || s.returning !== null;

function physicalBasket(s: CounterweightState): CableState | null {
  if (s.block.place === 'descending')
    return { phase: 'descente', elapsed: s.block.elapsed, braked: s.block.braked, load: 0 };
  if (s.block.place === 'received') return { phase: 'reception', load: 0 };
  return s.returning ? { phase: 'retour', ...s.returning } : null;
}
/** Geometry only: no fictional mineral cargo is exposed or written to the .80 ledger. */
export function counterweightCablePose(site: CounterweightSite, s: CounterweightState) {
  const transit = physicalBasket(s);
  if (!transit) return null;
  const { x, y, z, progress } = cablePose(site.cable, transit);
  return { x, y, z, progress, hasBlock: s.block.place === 'descending' || s.block.place === 'received' };
}

export function counterweightNet(s: CounterweightState): Readonly<{
  phase: 'unavailable' | 'raised' | 'submerged'; school: null | 'approche' | 'sur-filet' | 'éloigné';
}> {
  if (s.block.place !== 'mounted') return { phase: 'unavailable', school: null };
  if (!s.net) return { phase: 'raised', school: null };
  return { phase: 'submerged', school: s.net.elapsed < schoolStarts ? 'approche' :
    s.net.elapsed < schoolLeaves ? 'sur-filet' : 'éloigné' };
}
const sameSite = (site: CounterweightSite, s: CounterweightState) => s.seed === site.seed && s.anchor === site.anchor;
const close = (operator: CounterweightOperator, where: Point, reach: number) =>
  operator.onShoal && distance(operator.at, where) <= reach;
const canPut = (site: CounterweightSite, operator: CounterweightOperator) =>
  operator.onShoal && stableGround(site.seed, operator.at) && (operator.canSetDown?.(operator.at) ?? true);

export function operateCounterweight(
  site: CounterweightSite, current: CounterweightLedger, op: CounterweightOperator, action: CounterweightAction,
): CounterweightOutcome {
  const refuse = (why: string): CounterweightOutcome => ({ ok: false, why, next: current });
  const s = current.state, b = s.block;
  const finish = (why: string, state: CounterweightState, rope = current.rope,
                  event?: 'filet-sur-banc' | 'filet-vide'): CounterweightOutcome =>
    ({ ok: true, why, next: { state, rope }, ...(event ? { event } : {}) });
  if (!sameSite(site, s) || !Number.isInteger(current.rope) || current.rope < 0 || current.rope > 99)
    return refuse('Registre du carrelet incohérent.');
  if (!op.onShoal || !finite(op.at) || shoalHeight(site.seed, op.at.x, op.at.z) <= 0)
    return refuse('Approche à pied, au Goulet noir.');
  if (counterweightOwnsCable(s) && op.stoneCable.phase !== 'pret')
    return refuse('Le bac à pierres est déjà engagé.');
  switch (action) {
    case 'lift': {
      if (b.place === 'ground' && close(op, b.at, groundReach))
        return finish('Tu portes le contrepoids.', { ...s, block: { place: 'held', safe: point(b.at) } });
      if (b.place === 'received' && close(op, site.cable.receiver, stationReach))
        return finish('Tu portes le contrepoids. Le bac remonte à vide.', {
          ...s, block: { place: 'held', safe: point(site.cable.receiver) }, returning: { elapsed: 0, braked: false },
        });
      return refuse('Approche le contrepoids quand il est posé ou arrivé.');
    }
    case 'set-down':
      if (b.place !== 'held' || !canPut(site, op)) return refuse('Cherche un sol stable pour poser le bloc.');
      return finish('Contrepoids posé.', { ...s, block: { place: 'ground', at: point(op.at) } });
    case 'dispatch':
      if (b.place !== 'held' || !close(op, site.cable.source, stationReach))
        return refuse('Porte le contrepoids jusqu’au départ haut du bac.');
      if (op.stoneCable.phase !== 'pret' || counterweightOwnsCable(s))
        return refuse('Attends que le bac libre soit en haut.');
      if (current.rope < COUNTERWEIGHT_ROPE_COST) return refuse('Il faut une corde pour sangler le bloc.');
      return finish('Contrepoids sanglé : le bac descend.', {
        ...s, block: { place: 'descending', elapsed: 0, braked: false },
      }, current.rope - COUNTERWEIGHT_ROPE_COST);
    case 'brake':
    case 'resume': {
      const traveling = b.place === 'descending' ? b : s.returning, braked = action === 'brake';
      if (!traveling || traveling.braked === braked || !close(op, site.cable.receiver, stationReach))
        return refuse('Manœuvre le frein à la réception pendant le trajet.');
      return finish(braked ? 'Frein serré.' : 'Le bac reprend au même endroit.', b.place === 'descending' ?
        { ...s, block: { ...b, braked } } : { ...s, returning: { elapsed: traveling.elapsed, braked } });
    }
    case 'install':
      if (b.place !== 'held' || !close(op, site.lever, leverReach)) return refuse('Pose le bloc dans son support au carrelet.');
      return finish('Contrepoids installé. Le filet peut s’abaisser.', { ...s, block: { place: 'mounted' } });
    case 'lower-net':
      if (b.place !== 'mounted' || s.net || !close(op, site.lever, leverReach)) return refuse('Approche le levier du carrelet en état de marche.');
      return finish('Filet abaissé. Observe le banc.', { ...s, net: { elapsed: 0 } });
    case 'raise-net': {
      if (!s.net || !close(op, site.lever, leverReach)) return refuse('Approche le levier du filet abaissé.');
      const caught = counterweightNet(s).school === 'sur-filet';
      return finish(caught ? 'Tu relèves le filet sur le passage du banc.' : 'Le filet remonte vide.', { ...s, net: null },
        current.rope, caught ? 'filet-sur-banc' : 'filet-vide');
    }
  }
  return refuse('Manœuvre du contrepoids inconnue.');
}

/** Called before respawn, or if an impossible onboard hold appears when loading. */
export function recoverCounterweight(
  site: CounterweightSite, s: CounterweightState, op: CounterweightOperator, reason: 'death' | 'at-sea',
): CounterweightState {
  if (s.block.place !== 'held') return s.net ? { ...s, net: null } : s;
  const at = reason === 'death' && canPut(site, op) ? op.at : s.block.safe;
  return { ...s, block: { place: 'ground', at: point(at) }, net: null };
}

/** A trip may continue on normal world ticks off island; a fishing attempt may not. */
export function stepCounterweight(
  site: CounterweightSite, s: CounterweightState, op: CounterweightOperator, dt: number, active: boolean,
): CounterweightState {
  if (!active || !(dt > 0 && dt <= .25) || !sameSite(site, s)) return s;
  let next = s, b = s.block;
  if (b.place === 'held') {
    if (!op.onShoal) next = recoverCounterweight(site, s, op, 'at-sea');
    else if (canPut(site, op) && distance(op.at, b.safe) >= .15)
      next = { ...s, block: { ...b, safe: point(op.at) } };
  }
  if (op.stoneCable.phase === 'pret') {
    if (b.place === 'descending' && !b.braked) {
      const elapsed = b.elapsed + dt;
      next = { ...next, block: elapsed + 1e-8 >= site.cable.downSeconds ? { place: 'received' } : { ...b, elapsed } };
    }
    if (s.returning && !s.returning.braked) {
      const elapsed = s.returning.elapsed + dt;
      next = { ...next, returning: elapsed + 1e-8 >= site.cable.returnSeconds ? null : { ...s.returning, elapsed } };
    }
  }
  if (s.net) next = { ...next, net: close(op, site.lever, leverReach) ?
    { elapsed: (s.net.elapsed + dt) % netPeriod } : null };
  return next;
}

const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v: Record<string, unknown>, expected: string[]) =>
  Object.keys(v).length === expected.length && expected.every(k => Object.hasOwn(v, k));
const time = (v: unknown, limit: number): v is number => typeof v === 'number' && Number.isFinite(v) && 0 <= v && v < limit;
function readPoint(site: CounterweightSite, raw: unknown): Point | null {
  if (!object(raw) || !keys(raw, ['x', 'z']) || typeof raw.x !== 'number' || typeof raw.z !== 'number') return null;
  const at = { x: raw.x, z: raw.z };
  return stableGround(site.seed, at) ? at : null;
}
function readTravel(raw: Record<string, unknown>, duration: number): Travel | null {
  return time(raw.elapsed, duration) && typeof raw.braked === 'boolean' ?
    { elapsed: raw.elapsed, braked: raw.braked } : null;
}

/** Decode the one snapshot only. No fallback to a new block on corrupt data and no offline time. */
export function readCounterweight(site: CounterweightSite, raw: unknown, op: CounterweightOperator): CounterweightState | null {
  if (!object(raw) || !keys(raw, ['version', 'seed', 'anchor', 'block', 'returning', 'net']) ||
      raw.version !== 1 || raw.seed !== site.seed || raw.anchor !== site.anchor || !object(raw.block)) return null;
  const b = raw.block, place = b.place;
  let block: CounterweightBlock, returning: Travel | null = null, net: CounterweightState['net'] = null;
  if (place === 'ground' || place === 'held') {
    const property = place === 'ground' ? 'at' : 'safe';
    const at = keys(b, ['place', property]) && readPoint(site, b[property]);
    if (!at) return null;
    block = place === 'ground' ? { place, at } : { place, safe: at };
  } else if (place === 'descending') {
    const travel = keys(b, ['place', 'elapsed', 'braked']) && readTravel(b, site.cable.downSeconds);
    if (!travel) return null;
    block = { place, ...travel };
  } else if ((place === 'received' || place === 'mounted') && keys(b, ['place'])) block = { place };
  else return null;
  if (raw.returning !== null) {
    if (!object(raw.returning) || !keys(raw.returning, ['elapsed', 'braked']) || place === 'descending' || place === 'received')
      return null;
    returning = readTravel(raw.returning, site.cable.returnSeconds);
    if (!returning) return null;
  }
  if (raw.net !== null) {
    if (place !== 'mounted' || !object(raw.net) || !keys(raw.net, ['elapsed']) || !time(raw.net.elapsed, netPeriod)) return null;
    if (close(op, site.lever, leverReach)) net = { elapsed: raw.net.elapsed };
  }
  const state: CounterweightState = { version: 1, seed: site.seed, anchor: site.anchor, block, returning, net };
  if (counterweightOwnsCable(state) && op.stoneCable.phase !== 'pret') return null;
  return block.place === 'held' && !op.onShoal ? recoverCounterweight(site, state, op, 'at-sea') : state;
}
