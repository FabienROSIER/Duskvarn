import assert from 'node:assert/strict';
import test from 'node:test';
import { generate, heightAt, radiusAt } from '../src/terrain.ts';
import {
  decodeNavigation, initialNavigation, islandCenters, launch, makeNavigationMap, navigationPose,
  stepNavigation, tryDock, waterExposure,
  type IslandId, type NavPoint, type NavigationMap, type NavigationPorts, type NavigationState,
  type Sailing, type Weather,
} from '../src/navigation.ts';

const TICK = 0.025;
const CALM = { storm: 0, wind: 0 };
const SQUALL = { storm: 0.9, wind: 0.78 };
const NEUTRAL = { throttle: 0, steer: 0 };
const FORWARD = { throttle: 1, steer: 0 };
const REVERSE = { throttle: -1, steer: 0 };
const distance = (a: NavPoint, b: NavPoint) => Math.hypot(a.x - b.x, a.z - b.z);
const offset = (p: NavPoint, v: NavPoint, meters: number) => ({ x: p.x + v.x * meters, z: p.z + v.z * meters });
const towards = (p: NavPoint, q: NavPoint) => Math.atan2(q.x - p.x, q.z - p.z);
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (n: number) => Math.max(-1, Math.min(1, n));

// Real island-one sampling; a small scaled island is an isolated maritime fixture,
// not the final second-island terrain or its 32-seed walking validation.
function fixture(seed = 42) {
  const centers = islandCenters(seed);
  const scale = (id: IslandId) => id === 'home' ? 1 : 0.43;
  const islandSeed = (id: IslandId) => id === 'home' ? seed : seed ^ 0x8632f11b;
  const sample = (id: IslandId, p: NavPoint) =>
    heightAt(islandSeed(id), p.x / scale(id), p.z / scale(id)) * (id === 'home' ? 1 : 0.58);
  const ports: NavigationPorts = {
    radiusAt: (id, a) => radiusAt(islandSeed(id), a) * scale(id),
    heightAt: sample,
    isLand: (p) => (['home', 'shoal'] as const).some((id) =>
      sample(id, { x: p.x - centers[id].x, z: p.z - centers[id].z }) > 0.08),
    canDock: () => true,
  };
  const homeLand = generate(seed).rack;
  const map = makeNavigationMap(seed, ports, { homeLand });
  return { map, ports, homeLand };
}

function sailing(s: NavigationState): Sailing {
  assert.equal(s.mode, 'sailing');
  if (s.mode !== 'sailing') throw Error('Canot attendu en mer');
  return s;
}

function depart(map: NavigationMap, ports: NavigationPorts): Sailing {
  const start = launch(map, ports, initialNavigation(), map.docks.home.land);
  assert.ok(start.ok, start.ok ? undefined : start.reason);
  return sailing(start.state);
}

test('des quais de part et d’autre séparent le vrai terrain du mouillage, sans régénérer la première île', () => {
  for (const seed of [0, 1, 42, 233, 4294967294]) {
    const { map, ports, homeLand } = fixture(seed);
    assert.deepEqual(map.centers.home, { x: 0, z: 0 });
    assert.ok(map.centers.shoal.x > 135);
    assert.deepEqual(map.docks.home.land, homeLand);
    assert.deepEqual(map, fixture(seed).map);
    for (const dock of Object.values(map.docks)) {
      assert.equal(ports.isLand(dock.land), true);
      assert.equal(ports.isLand(dock.berth), false);
      assert.ok(dock.shoreArc.length >= 5);
      assert.ok(distance(dock.berth, dock.land) > 2);
    }
    assert.ok(map.docks.shoal.berth.x - map.docks.home.berth.x > 32);
  }
});

test('embarquement à la cale et accostage proche, lent et autorisé', () => {
  const { map, ports } = fixture();
  const start = initialNavigation();
  const shore = map.docks.home.land;
  const locked = { ...ports, canDock: () => false };
  assert.equal(launch(map, ports, start, { ...shore, z: shore.z + 7 }).ok, false);
  assert.equal(launch(map, locked, start, shore).ok, false);
  const adjacent = { ...shore, z: shore.z + 1.25 };
  const gap = { ...ports, isLand: (p: NavPoint) => distance(p, adjacent) > 0.2 && ports.isLand(p) };
  assert.equal(launch(map, gap, start, adjacent).ok, false, 'on ne monte pas depuis l’eau');
  assert.deepEqual(navigationPose(map, start), { ...map.docks.home.berth, heading: map.docks.home.departHeading, speed: 0 });
  const boat = depart(map, ports);
  assert.equal(start.mode, 'moored');
  assert.equal(tryDock(map, locked, boat).ok, false);
  const immediate = tryDock(map, ports, boat);
  assert.ok(immediate.ok);
  assert.deepEqual(immediate.state, start);
  let underway = boat;
  for (let i = 0; i < 21; i++) underway = sailing(stepNavigation(map, ports, underway, TICK, FORWARD, CALM));
  assert.ok(distance(underway, boat) < 1.5 && underway.speed > 1);
  assert.equal(tryDock(map, ports, underway).ok, false, 'ne pas sauter sur le quai en passant à vitesse');
  for (let i = 0; i < 100; i++) underway = sailing(stepNavigation(map, ports, underway, TICK, FORWARD, CALM));
  assert.equal(tryDock(map, ports, underway).ok, false, 'la cale n’est plus à portée');
});

test('inertie, barre et vraie marche arrière sans translation au repos', () => {
  const { map, ports } = fixture();
  const launchPosition = depart(map, ports);
  const snapshot = { ...launchPosition };
  const forward = { x: Math.sin(launchPosition.heading), z: Math.cos(launchPosition.heading) };
  const projected = (p: NavPoint) => (p.x - launchPosition.x) * forward.x + (p.z - launchPosition.z) * forward.z;
  let s = launchPosition;
  for (let i = 0; i < 120; i++) s = sailing(stepNavigation(map, ports, s, TICK, NEUTRAL, SQUALL));
  assert.equal(distance(s, launchPosition), 0);
  const first = sailing(stepNavigation(map, ports, s, TICK, FORWARD, CALM));
  assert.ok(first.speed > 0 && first.speed < 0.5);
  for (let i = 0; i < 140; i++) s = sailing(stepNavigation(map, ports, s, TICK, FORWARD, CALM));
  assert.ok(projected(s) > 9);
  const ahead = s;
  s = sailing(stepNavigation(map, ports, s, TICK, REVERSE, CALM));
  assert.ok(s.speed > 0 && projected(s) > projected(ahead), 'l’inertie doit précéder la marche arrière');
  for (let i = 0; i < 155; i++) s = sailing(stepNavigation(map, ports, s, TICK, REVERSE, CALM));
  assert.ok(s.speed < -1 && projected(s) < projected(ahead) - 0.6, 'la marche arrière change la position');
  const beforeTurn = s;
  for (let i = 0; i < 68; i++) s = sailing(stepNavigation(map, ports, s, TICK, { throttle: 0, steer: 1 }, CALM));
  assert.ok(Math.abs(turn(s.heading - beforeTurn.heading)) > Math.PI / 2);
  for (let i = 0; i < 76; i++) s = sailing(stepNavigation(map, ports, s, TICK, FORWARD, CALM));
  assert.ok(projected(s) < projected(beforeTurn) - 3, 'après le demi-tour, avancer revient côté départ');
  assert.deepEqual(launchPosition, snapshot, 'le pas ne doit pas muter l’état précédent');
});

// Inputs as a player would use them; no writing to state or snapping to waypoints.
function drive(
  map: NavigationMap, ports: NavigationPorts, start: Sailing, targets: readonly NavPoint[], weather: Weather,
) {
  let s = start;
  let time = 0, exposure = 0;
  for (let i = 0; i < targets.length; i++) {
    const goal = targets[i];
    const berth = i === targets.length - 1;
    let done = false;
    for (let f = 0; f < 1400; f++) {
      const gap = distance(s, goal);
      if ((!berth && gap < 1.8) || (berth && gap < 2.15 && Math.abs(s.speed) < 0.58)) {
        done = true;
        break;
      }
      const angle = turn(towards(s, goal) - s.heading);
      const throttle = (Math.abs(angle) > 0.63 || (berth && gap < 2.05)) ? 0
        : berth && gap < 7 ? Math.max(0.28, Math.min(0.65, (gap - 1.4) / 5)) : 1;
      const next = sailing(stepNavigation(map, ports, s, TICK, { throttle, steer: clamp(angle * 2.8) }, weather));
      assert.ok(distance(s, next) < 0.19, 'une trame ne doit pas téléporter le canot');
      assert.equal(ports.isLand(next), false);
      s = next;
      time += TICK;
      exposure += waterExposure(map, s, weather) * TICK;
    }
    assert.ok(done, `repère ${i} inatteignable, canot ${JSON.stringify(s)}, repère ${JSON.stringify(goal)}`);
  }
  return { s, time, exposure };
}

test('trois graines : les deux passes ont un coût différent et la traversée fonctionne dans les deux sens', () => {
  for (const seed of [1, 42, 233]) {
    const { map, ports } = fixture(seed);
    const destination = map.docks.shoal.berth;
    const open = drive(map, ports, depart(map, ports), [...map.routes.large, destination], SQUALL);
    const lee = drive(map, ports, depart(map, ports), [...map.routes.chenal, destination], SQUALL);
    assert.ok(open.time + 0.8 < lee.time, `seed ${seed}: la passe au large doit être plus courte`);
    assert.ok(open.exposure > lee.exposure + 0.35, `seed ${seed}: le chenal doit couper les embruns (${open.exposure} / ${lee.exposure})`);
    assert.equal(waterExposure(map, map.routes.large[0], CALM), 0);
    const ashore = tryDock(map, ports, lee.s);
    assert.ok(ashore.ok);
    assert.equal(ashore.dock.island, 'shoal');
    const fromShoal = launch(map, ports, ashore.state, ashore.dock.land);
    assert.ok(fromShoal.ok);
    const back = drive(map, ports, sailing(fromShoal.state),
      [...map.routes.large.slice().reverse(), map.docks.home.berth], CALM);
    const returnHome = tryDock(map, ports, back.s);
    assert.ok(returnHome.ok);
    assert.deepEqual(returnHome.state, initialNavigation());
  }
});

test('le récif reste un obstacle même sur le plus gros pas admis', () => {
  const { map, ports } = fixture(42);
  const approach = offset(map.reef.center, map.forward, -map.reef.alongRadius - 2.4);
  let s = sailing({ ...depart(map, ports), ...approach, heading: towards(approach, map.reef.center) });
  for (let i = 0; i < 20; i++) {
    s = sailing(stepNavigation(map, ports, s, 0.25, FORWARD, CALM));
    const relative = (s.x - map.reef.center.x) * map.forward.x + (s.z - map.reef.center.z) * map.forward.z;
    assert.ok(relative < -map.reef.alongRadius, 'le canot a franchi le récif');
  }
  assert.ok(distance(s, approach) > 0.6, 'l’approche doit réellement bouger avant le choc');
  assert.ok(s.speed < 1.2);
});

test('accoster ne saute pas un rebord qui coupe l’accès au mouillage', () => {
  const { map, ports } = fixture();
  const docked = depart(map, ports);
  const outward = { x: Math.sin(docked.heading), z: Math.cos(docked.heading) };
  const atSea = { ...docked, ...offset(docked, outward, 2.26) };
  const lip = offset(docked, outward, 1.13);
  const coast = { ...ports, isLand: (p: NavPoint) => distance(p, lip) < 0.31 || ports.isLand(p) };
  assert.ok(decodeNavigation(map, coast, atSea), 'la coque elle-même est en eau libre');
  assert.ok(tryDock(map, ports, atSea).ok);
  assert.equal(tryDock(map, coast, atSea).ok, false);
});

test('reprise JSON exacte en mer, avec rejet des poses impossibles', () => {
  const { map, ports } = fixture(42);
  const first = depart(map, ports);
  let s = first;
  for (let i = 0; i < 180; i++) s = sailing(stepNavigation(map, ports, s, TICK, FORWARD, SQUALL));
  assert.ok(distance(first, s) > 14 && distance(s, map.docks.shoal.berth) > 8);
  const snapshot = JSON.parse(JSON.stringify(s));
  const decoded = decodeNavigation(map, ports, snapshot);
  assert.ok(decoded);
  assert.deepEqual(decoded, s);
  for (const invalid of [
    { ...snapshot, version: 3 }, { ...snapshot, x: Infinity }, { ...snapshot, speed: 99 },
    { ...snapshot, heading: -400 }, { ...snapshot, lastDock: 'autre' }, { ...snapshot, x: map.bounds.maxX + 1 },
    { ...snapshot, ...map.docks.home.land }, { ...snapshot, ...map.reef.center }, { mode: 'moored', dock: 'autre' },
  ]) assert.equal(decodeNavigation(map, ports, invalid), null);
  const advance = (start: NavigationState) => {
    for (let i = 0; i < 23; i++) start = stepNavigation(map, ports, start, TICK, { throttle: 0.7, steer: .12 }, SQUALL);
    return start;
  };
  assert.deepEqual(advance(decoded), advance(s));
});
