import type {State} from './world.ts';

type Phase=NonNullable<State['enemy']>['phase'];

/** Visual pose only; the telegraph uses the simulation phase, never a separate timer. */
export function sampleFendSelPose(phase:Phase,elapsed:number,reduced:boolean){
  const cue=phase==='alerte', charge=phase==='charge', withdraw=phase==='fuite';
  const bob=cue||reduced?0:Math.sin(elapsed*(charge?17:8));
  return {
    cue,seam:cue||charge,seamScale:cue?1.18:1.03,
    height:(cue?.095:charge?-.15:.025)+bob*.047,
    pitch:charge?-.23:cue?.106:.02,
    shellSpread:cue?.43:charge?.205:-.046,
    claws:cue?.26:charge?.033:withdraw?.17:.096,
    steps:bob*(charge?.30:.131),
  };
}

export function fendVisualMaySwap(phase:Phase|undefined){
  return phase===undefined||phase==='traque';
}
