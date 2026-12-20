import { shoalHeight, shoalLandmarks, type ShoalPoint } from './shoal.ts';

type Point3 = ShoalPoint & { y: number };
export type CableRoute = Readonly<{
  id: 'goulet-noir:cable'; reserveId: string; reserveMax: number;
  source: ShoalPoint; receiver: ShoalPoint; upper: Point3; lower: Point3;
  downSeconds: number; returnSeconds: number;
}>;

export type CableState =
  | Readonly<{ phase: 'aReparer' | 'pret' }>
  | Readonly<{ phase: 'descente'; elapsed: number; braked: boolean; load: number }>
  | Readonly<{ phase: 'reception'; load: number }>
  | Readonly<{ phase: 'retour'; elapsed: number; braked: boolean }>;

/** Use the live reserve and bag amounts on every action; these three fields must be saved/applied together. */
export type CableLedger = Readonly<{ cable: CableState; reserveId: string; reserveLeft: number; stone: number }>;
export type CableOperator = Readonly<{ onShoal: boolean; at: ShoalPoint }>;
export type CableAction = Readonly<{ kind: 'rig' | 'collect' | 'brake' | 'resume' } | { kind: 'dispatch'; amount: number }>;
export type CableOutcome = Readonly<{ ok: boolean; why: string; next: CableLedger }>;

const touchRadius = 2.45;
const bagLimit = 1_000_000; // Current world persistence accepts the same capacity for each material.
const distance = (a: ShoalPoint, b: ShoalPoint) => Math.hypot(a.x - b.x, a.z - b.z);
const stones = (amount: number) => `${amount} pierre${amount > 1 ? 's' : ''}`;

/** Fixed physical route on the Goulet. Translate local positions only in the world/render adapter. */
export function createCableRoute(seed: number): CableRoute {
  const { reserve, landing } = shoalLandmarks(seed);
  const source = { x: reserve.x, z: reserve.z };
  const receiver = { x: landing.x + 0.94, z: landing.z - 1.62 };
  const upper = { ...source, y: shoalHeight(seed, source.x, source.z) + 2.55 };
  const lower = { ...receiver, y: shoalHeight(seed, receiver.x, receiver.z) + 2.05 };
  const length = Math.hypot(distance(upper, lower), upper.y - lower.y);
  return { id: 'goulet-noir:cable', reserveId: reserve.id, reserveMax: reserve.max, source, receiver, upper, lower,
    downSeconds: length / 4.65, returnSeconds: length / 3.95 };
}

export function initialCableState(): CableState { return { phase: 'aReparer' }; }

function traveling(c: CableState): c is Extract<CableState, { phase: 'descente' | 'retour' }> {
  return c.phase === 'descente' || c.phase === 'retour';
}

function inBasket(c: CableState) { return c.phase === 'descente' || c.phase === 'reception' ? c.load : 0; }
export function cableStock({ cable, reserveLeft, stone }: CableLedger) {
  return { reserve: reserveLeft, enTrajet: cable.phase === 'descente' ? cable.load : 0,
    auQuai: cable.phase === 'reception' ? cable.load : 0, dansSac: stone };
}

const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const count = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/** Decode the atomic snapshot only: never invent cargo, reconstruct spent reserve, or run real-time catch-up. */
export function restoreCableLedger(route: CableRoute, value: unknown): CableLedger | null {
  if (!object(value) || value.reserveId !== route.reserveId || !count(value.reserveLeft, 0, route.reserveMax) ||
    !count(value.stone, 0, bagLimit) || !object(value.cable)) return null;
  const c = value.cable, phase = c.phase;
  let cable: CableState;
  if (phase === 'aReparer' || phase === 'pret') cable = { phase };
  else if (phase === 'reception') {
    if (!count(c.load, 1, route.reserveMax - value.reserveLeft)) return null;
    cable = { phase, load: c.load };
  } else if (phase === 'descente' || phase === 'retour') {
    const duration = phase === 'descente' ? route.downSeconds : route.returnSeconds;
    if (typeof c.elapsed !== 'number' || !Number.isFinite(c.elapsed) || c.elapsed < 0 || c.elapsed >= duration ||
      typeof c.braked !== 'boolean') return null;
    if (phase === 'descente') {
      if (!count(c.load, 1, route.reserveMax - value.reserveLeft)) return null;
      cable = { phase, load: c.load, elapsed: c.elapsed, braked: c.braked };
    } else cable = { phase, elapsed: c.elapsed, braked: c.braked };
  } else return null;
  return { cable, reserveId: route.reserveId, reserveLeft: value.reserveLeft, stone: value.stone };
}

export function cableStatus(route: CableRoute, ledger: CableLedger): string {
  if (ledger.reserveId !== route.reserveId) return 'La réserve n’est pas raccordée à ce câble.';
  const { cable: c, reserveLeft } = ledger;
  if (traveling(c) && c.braked) return c.phase === 'descente'
    ? `Bac au frein : ${stones(c.load)} à bord.` : 'Bac vide au frein. Desserre-le à la cale pour le faire remonter.';
  switch (c.phase) {
    case 'aReparer': return 'Remets le câble en service à la réserve haute.';
    case 'pret': return reserveLeft > 0 ? `Bac en haut · ${stones(reserveLeft)} dans la réserve.` : 'Bac en haut · réserve épuisée.';
    case 'descente': return `Le bac descend avec ${stones(c.load)}. Rien à récupérer encore.`;
    case 'reception': return `${stones(c.load)} à récupérer dans le bac, à la cale.`;
    case 'retour': return 'Le bac remonte à vide vers la réserve.';
  }
}

/** The caller must commit `next` as one change, not commit only bag or only cable. */
export function operateCable(route: CableRoute, current: CableLedger, operator: CableOperator, action: CableAction): CableOutcome {
  const refuse = (why: string): CableOutcome => ({ ok: false, why, next: current });
  const ledger = restoreCableLedger(route, current);
  if (!ledger) return refuse('Le stock du câble ne correspond plus à la réserve.');
  const { cable, reserveLeft, stone } = ledger;
  const finish = (why: string, c: CableState, remaining = reserveLeft, bag = stone): CableOutcome =>
    ({ ok: true, why, next: { cable: c, reserveId: route.reserveId, reserveLeft: remaining, stone: bag } });
  if (!operator.onShoal) return refuse('Accoste au Goulet noir pour manœuvrer le câble.');
  const sourceGap = distance(operator.at, route.source), receiverGap = distance(operator.at, route.receiver);
  const closeTo = (gap: number) => Number.isFinite(gap) && gap <= touchRadius;
  if (action.kind === 'rig' && !closeTo(sourceGap)) return refuse('Approche la réserve haute.');
  if (action.kind === 'dispatch' && !closeTo(sourceGap) && !closeTo(receiverGap))
    return refuse('Approche de la réserve ou de la manivelle au ponton.');
  if (action.kind !== 'rig' && action.kind !== 'dispatch' && !closeTo(receiverGap))
    return refuse('Approche la réception à la cale.');

  if (action.kind === 'rig') {
    if (cable.phase !== 'aReparer') return refuse('Le câble est déjà monté.');
    return finish('Câble prêt. Envoie tes pierres au ponton ou ramasse-les ici.', { phase: 'pret' });
  }
  if (action.kind === 'dispatch') {
    if (cable.phase !== 'pret') return refuse(cableStatus(route, ledger));
    if (reserveLeft === 0) return refuse('La réserve haute est épuisée. Le bac reste vide.');
    if (!count(action.amount, 1, reserveLeft)) return refuse(`Il reste ${stones(reserveLeft)} dans la réserve.`);
    return finish(`Le bac se charge de ${stones(action.amount)} et descend vers la cale.`,
      { phase: 'descente', load: action.amount, elapsed: 0, braked: false }, reserveLeft - action.amount);
  }
  if (action.kind === 'collect') {
    if (cable.phase !== 'reception') return refuse(cableStatus(route, ledger));
    if (stone + cable.load > bagLimit) return refuse('Le sac ne peut pas prendre toute la charge. Elle reste au quai.');
    return finish(`Tu prends ${stones(cable.load)}. Le bac repart à vide.`,
      { phase: 'retour', elapsed: 0, braked: false }, reserveLeft, stone + cable.load);
  }
  if (!traveling(cable)) return refuse(cableStatus(route, ledger));
  const braked = action.kind === 'brake';
  if (cable.braked === braked) return refuse(braked ? 'Le frein est déjà serré.' : 'Le bac roule déjà.');
  const message = braked
    ? cable.phase === 'retour' ? 'Frein serré. Le bac vide s’arrête.' : 'Frein serré. La charge ne bouge plus.'
    : 'Frein desserré. Le bac reprend au même endroit.';
  return finish(message, { ...cable, braked });
}

/** Advance only on executed simulation ticks; no elapsed wall-clock time, resource effect, or implicit restart. */
export function stepCable(route: CableRoute, cable: CableState, dt: number, active: boolean): CableState {
  if (!active || !(dt > 0 && dt <= 0.25) || !traveling(cable) || cable.braked) return cable;
  const elapsed = cable.elapsed + dt;
  if (elapsed < (cable.phase === 'descente' ? route.downSeconds : route.returnSeconds)) return { ...cable, elapsed };
  return cable.phase === 'descente' ? { phase: 'reception', load: cable.load } : { phase: 'pret' };
}

/** Basket pose along a shallow sag. No interaction is based on the visual pose. */
export function cablePose(route: CableRoute, cable: CableState) {
  let progress = cable.phase === 'reception' ? 1 : 0;
  if (traveling(cable)) {
    const t = Math.max(0, Math.min(1, cable.elapsed / (cable.phase === 'descente' ? route.downSeconds : route.returnSeconds)));
    const ease = t * t * (3 - 2 * t);
    progress = cable.phase === 'descente' ? ease : 1 - ease;
  }
  const { upper, lower } = route;
  const mix = (a: number, b: number) => a + (b - a) * progress;
  return { x: mix(upper.x, lower.x), z: mix(upper.z, lower.z), y: mix(upper.y, lower.y) - 0.58 - 1.12 * progress * (1 - progress),
    progress, load: inBasket(cable), visible: cable.phase !== 'aReparer' };
}
