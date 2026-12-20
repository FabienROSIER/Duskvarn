export type PatellePhase='calme'|'redressement'|'souffle'|'recuperation'|'vaincue';
export const patellePoseTimes={redressement:1.15,souffle:.18,recuperation:1.65} as const;

export type PatellePose=Readonly<{
  shellPitch:number;shellHeight:number;shellDrop:number;
  lipPitch:number;lipHeight:number;lipLift:number;
}>;

const unit=(n:number)=>Math.min(1,Math.max(0,n));
const smooth=(n:number)=>{const u=unit(n);return u*u*(3-2*u);};
const progress=(duration:number,remaining:number)=>Number.isFinite(remaining)?unit(1-remaining/duration):0;

/** Presentation only: one rise, one low settle, no change to position, timing or hitbox. */
export function patellePose(phase:PatellePhase,remaining=0,reduced=false):PatellePose{
  let rise=0,settle=0,bloom=0;
  if(phase==='redressement'){
    const p=progress(patellePoseTimes.redressement,remaining);
    // Brief stable start, then visible tilt, with the final silhouette held.
    rise=smooth((p-.075)/.795);
  }else if(phase==='souffle'){
    rise=1;
    if(!reduced)bloom=Math.sin(Math.PI*progress(patellePoseTimes.souffle,remaining));
  }else if(phase==='recuperation'){
    const elapsed=patellePoseTimes.recuperation*progress(patellePoseTimes.recuperation,remaining);
    const fall=smooth(elapsed/.23);
    rise=1-fall;
    settle=fall*(1-smooth((elapsed-1.28)/.37));
  }else if(phase==='vaincue'){
    settle=1.27;
  }
  return {
    shellPitch:rise===0?0:-.49*rise,
    shellHeight:1-.28*settle,
    shellDrop:-.038*settle,
    lipPitch:rise===0?0:-.20*rise,
    lipHeight:1-.35*settle+.035*bloom,
    lipLift:.045*rise-.021*settle+.018*bloom,
  };
}
