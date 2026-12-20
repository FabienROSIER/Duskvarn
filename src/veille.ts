import { patelleWatchDanger, dist, isDarkening, isNight, isWet, warmth, type State } from './world.ts';

/** More fixed simulation steps per real second, not a larger step or a yield multiplier. */
export const WATCH_MULTIPLIER = 4;
export const RAIN_WATCH_LABEL = 'Attendre la fin de la pluie';

const messages = {
  jour: 'Tu peux veiller à partir du crépuscule.',
  couverture: 'Mets-toi à couvert pour veiller.',
  foyer: 'Reste près d’un foyer allumé pour veiller.',
  froid: 'Le froid te gagne. Réchauffe-toi avant de reprendre la veille.',
  apparition: 'Un grincement dans les buissons : le Fend-Sel se montre.',
  danger: 'Le Fend-Sel menace le camp. La veille s’arrête.',
  patelle: 'La Patelle menace la crête. La veille s’arrête.',
  pluie: 'La pluie a éteint le foyer. La veille s’arrête.',
  'pluie-fin': 'La pluie s’arrête.',
  choc: 'Tu as perdu de la vie. La veille s’arrête.',
  aube: 'Le jour se lève. La veille est terminée.',
  caisse: 'La caisse du treuil vient d’arriver au quai.',
  mouvement: 'Tu reprends la marche.',
  attaque: 'Tu interromps la veille pour frapper.',
  pause: 'Veille interrompue par la pause.',
  masque: 'Veille interrompue : l’onglet n’était plus visible.',
} as const;

export type WatchStop = { code: keyof typeof messages; why: string };
export type WatchMode = 'veille' | 'pluie';
export type WatchAvailability = { ok: true; why: string; mode: WatchMode } | ({ ok: false } & WatchStop);
export type WatchInput = Readonly<{ move?: boolean; attack?: boolean; paused?: boolean; hidden?: boolean; mode?: WatchMode }>;

const reason = (code: WatchStop['code']): WatchStop => ({ code, why: messages[code] });
const expeditionCamp=(s:State)=>s.region==='shoal'||s.shoalVisited;

function danger(s: State) {
  const enemy = s.enemy;
  // A Fend-Sel circling a lit fire need not deny a second voluntary watch indefinitely.
  return !!enemy && (enemy.phase === 'alerte' || enemy.phase === 'charge' || dist(s.player, enemy) < 3.5);
}

function protection(s: State, before?: WatchSnapshot): WatchStop | null {
  const heat = warmth(s);
  if (!heat.covered) return reason('couverture');
  if (!heat.fire) return reason(before?.fire && !isWet(before.t) && isWet(s.t) ? 'pluie' : 'foyer');
  if (s.player.temp <= 14 || (before && s.player.temp < before.temp - 0.01)) return reason('froid');
  return null;
}

export function watchAvailability(s: State): WatchAvailability {
  if (!isDarkening(s.t) && !isNight(s.t)) return { ok: false, ...reason('jour') };
  if(patelleWatchDanger(s))return {ok:false,...reason('patelle')};
  const refused = danger(s) ? reason('danger') : protection(s);
  if (refused) return { ok: false, ...refused };
  const mode=expeditionCamp(s)&&isWet(s.t)?'pluie':'veille';
  const label=mode==='pluie'?RAIN_WATCH_LABEL:'Veiller près du feu';
  return { ok: true, mode, why: `${label} (temps ×${WATCH_MULTIPLIER}).` };
}

export function watchSnapshot(s: State) {
  return { t: s.t, x: s.player.x, z: s.player.z, hp: s.player.hp, temp: s.player.temp, died: s.died,
    dawn: s.dawn, enemySeen: s.enemySeen, hasEnemy: s.enemy !== null, cargo: s.cargo, fire: warmth(s).fire, hit: s.hit ?? 0 } as const;
}

export type WatchSnapshot = ReturnType<typeof watchSnapshot>;

/** Precheck with no snapshot; during watch, also check after each individual fixed step. */
export function watchStop(s: State, before?: WatchSnapshot, input: WatchInput = {}): WatchStop | null {
  if (input.hidden) return reason('masque');
  if (input.paused) return reason('pause');
  if (input.attack || (before && (s.hit ?? 0) > before.hit)) return reason('attaque');
  if (input.move) return reason('mouvement');
  if (before && ((isNight(before.t) && !isNight(s.t)) || (!before.dawn && s.dawn))) return reason('aube');
  if (before && ((!before.enemySeen && s.enemySeen) || (!before.hasEnemy && s.enemy))) return reason('apparition');
  if (patelleWatchDanger(s)) return reason('patelle');
  if (danger(s)) return reason('danger');
  if (before && (s.died > before.died || s.player.hp < before.hp)) return reason('choc');
  if (before && (s.player.x !== before.x || s.player.z !== before.z)) return reason('mouvement');
  if (!isDarkening(s.t) && !isNight(s.t)) return reason('jour');
  const refused = protection(s, before);
  if (refused) return refused;
  if (before?.cargo === 'enRoute' && s.cargo === 'livre') return reason('caisse');
  if (input.mode==='pluie'&&expeditionCamp(s)&&!isWet(s.t)) return reason('pluie-fin');
  return null;
}
