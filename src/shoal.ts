import {aulnaieHeight,aulnaieInland} from './aulnaie.ts';
import {clochesInset,clochesHeight} from './cloches.ts';
import {aiguillesCoast} from './aiguilles.ts';
import {coteCite} from './cite.ts';
export type ShoalPoint = { x: number; z: number };
type Site = ShoalPoint & { id: string };

export const SHOAL_ID = 'goulet-noir';
/** Change if a saved seed no longer reconstructs the same shoal or resource slots. */
export const SHOAL_GENERATOR_VERSION = 1;

export type ShoalLandmarks = {
  id: typeof SHOAL_ID;
  name: string;
  dock: Site;
  landing: Site & { facing: ShoalPoint; surface: 'galets' };
  plateau: Site & { halfWidth: number; halfDepth: number };
  ridge: Site & { bearing: number; span: number; surface: 'basalte' };
  lee: Site & { radius: number; windFrom: ShoalPoint };
  reserve: Site & { kind: 'pierre'; surface: 'basalte'; left: number; max: number };
};

const padHalfWidth = 3.4, padHalfDepth = 2.9;
const ridgeSlope = -0.105, ridgeHalfSpan = 19;
const grade = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

function roll(seed: number, slot: number) {
  let x = (seed ^ Math.imul(slot + 1, 0x85ebca6b)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function makeProfile(seed: number) {
  const signed = (slot: number) => 2 * roll(seed, slot) - 1;
  return {
    seed, length: 28.4 + signed(0) * 1.2, width: 15.75 + signed(1) * 0.8,
    fractures: signed(2) * 0.7, approachZ: 1.85 + signed(3) * 0.43,
    ridgeX: 1.1 + signed(4) * 0.7, ridgeZ: -8.45 + signed(5) * 0.42,
    ridgeHeight: 8.3 + signed(6) * 0.6, padX: -9.3 + signed(7) * 0.42,
    reserveX: 14.7 + signed(8) * 0.65, reserveZ: 2.55 + signed(9) * 0.46,
  };
}

type Profile = ReturnType<typeof makeProfile>;
let lastProfile: Profile | undefined;

function profileFor(seed: number) {
  seed >>>= 0;
  if (lastProfile?.seed === seed) return lastProfile;
  return lastProfile = makeProfile(seed);
}

function coastline(p: Profile, angle: number) {
  const oval = p.length * p.width / Math.hypot(p.width * Math.cos(angle), p.length * Math.sin(angle));
  const westBite = Math.max(0, -Math.cos(angle + 0.08)) ** 22;
  const southernClef = Math.max(0, Math.cos(angle - 0.94)) ** 14;
  return oval - 2.45 * westBite - 1.65 * southernClef + 1.05 * Math.sin(3 * angle + p.fractures)
    + 0.85 * Math.cos(5 * angle - 0.67) + 0.42 * Math.cos(9 * angle + p.fractures);
}

/** Local island radius; angle 0 points east, +π/2 points south, as in atan2(z,x). */
export function shoalRadius(seed: number, angle: number) {
  return coastline(profileFor(seed), angle);
}

function inland(p: Profile, x: number, z: number) {
  return coastline(p, Math.atan2(z, x)) - Math.hypot(x, z);
}

function bank(dx: number, dz: number, length: number, width: number) {
  return Math.max(0, 1 - (dx / length) ** 2 - (dz / width) ** 2) ** 2;
}

/** Terrain height (metres), in island-local X/Z; 0 outside the actual beach line. */
export function shoalHeight(seed: number, x: number, z: number) {
  const p = profileFor(seed);
  const inset = inland(p, x, z);
  if (!(inset > 0)) return 0;

  const gravel = 0.76 * grade(inset / 4.15) + 0.79 * grade((inset - 2.7) / 10.75);
  // Two unequal banks frame the cut. Only the northern one forms a high basalt crest.
  const along = x - p.ridgeX;
  const north = p.ridgeHeight * bank(along, z - p.ridgeZ - ridgeSlope * along, ridgeHalfSpan, 4.85);
  const south = 4.5 * bank(x + 6.3, z - 8.3 - (x + 6.3) * 0.08, 14.8, 3.85);
  // The cut climbs gently eastward to the small upper reserve, without climbing either wall.
  const ramp = 2.58 * grade((x + 1.5) / 15.4) * (1 - grade((Math.abs(z - p.reserveZ) - 2) / 4.3));
  const grain = 0.08 * Math.sin(x * 0.61 + p.fractures) * Math.cos(z * 0.58);
  const natural = gravel + (north + south + ramp + grain) * grade(inset / 4.2);

  const outsidePad = Math.max((Math.abs(x - p.padX) - padHalfWidth) / 2.75,
    (Math.abs(z - p.approachZ) - padHalfDepth) / 2.1, 0);
  const pad = 1 - grade(outsidePad);
  return natural * (1 - pad) + 1.56 * pad;
}

export function shoalInland(seed:number,x:number,z:number){
  return Math.max(inland(profileFor(seed),x,z),aiguillesCoast(seed,x,z),aulnaieInland(seed,x,z),clochesInset(x,z),coteCite(seed,x,z));
}
export function shoalWorldHeight(seed:number,x:number,z:number){
  return Math.max(shoalHeight(seed,x,z),1.25*grade(Math.max(aiguillesCoast(seed,x,z),coteCite(seed,x,z))/1.2),aulnaieHeight(seed,x,z),clochesHeight(x,z));
}

function westEdge(p: Profile) {
  // Intersect the actual shoreline along the entry line z = approachZ.
  let sea = -40, land = 0;
  for (let i = 0; i < 24; i++) {
    const x = (sea + land) / 2;
    if (inland(p, x, p.approachZ) > 0) land = x;
    else sea = x;
  }
  return Math.round((sea + land) * 500) / 1000;
}

/** Local anchors. Add the future archipelago centre only at the integration boundary. */
export function shoalLandmarks(seed: number): ShoalLandmarks {
  const p = profileFor(seed), edge = westEdge(p);
  return {
    id: SHOAL_ID,
    name: 'Le Goulet noir',
    dock: { id: 'goulet-noir:mouillage', x: edge - 3.4, z: p.approachZ },
    landing: { id: 'goulet-noir:grève', x: edge + 3.4, z: p.approachZ, facing: { x: 1, z: 0 }, surface: 'galets' },
    plateau: { id: 'goulet-noir:plateau', x: p.padX, z: p.approachZ, halfWidth: padHalfWidth, halfDepth: padHalfDepth },
    ridge: { id: 'goulet-noir:crête', x: p.ridgeX, z: p.ridgeZ, bearing: Math.atan2(ridgeSlope, 1), span: 2 * ridgeHalfSpan, surface: 'basalte' },
    lee: { id: 'goulet-noir:sous-le-vent', x: p.padX + 1, z: p.approachZ, radius: 4.6, windFrom: { x: 0, z: -1 } },
    reserve: { id: 'goulet-noir:basalte-haut', x: p.reserveX, z: p.reserveZ, kind: 'pierre', surface: 'basalte', left: 4, max: 4 },
  };
}
