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

/** Diagonal pairs; the one-frame difference never changes the enemy simulation. */
export function makeFendStride(){
  let px=NaN,pz=NaN,phase=0,intensity=0,stopped=0;
  let previous:Phase|undefined;
  const output:[number,number,number,number]=[0,0,0,0];
  return (x:number,z:number,state:Phase,reduced:boolean,dt=0)=>{
    const d=Math.hypot(x-px,z-pz);px=x;pz=z;
    if(reduced||state==='alerte'||!Number.isFinite(d)||d>1.3){
      phase=0;intensity=0;stopped=0;previous=state;output.fill(0);return output;
    }
    const sign=state==='fuite'?-1:1;
    const stride=state==='charge'?2.1:1.55;
    if(previous!==state&&previous==='alerte')phase=0;
    phase=(phase+sign*d/stride)%1;previous=state;
    if(d>1e-5){stopped=0;intensity=Math.min(1,intensity+d*5);}
    else{
      stopped+=Number.isFinite(dt)?Math.max(0,dt):0;
      if(stopped>.06)intensity*=Math.exp(-Math.max(0,dt)*12);
      if(intensity<.003){intensity=0;phase=0;}
    }
    const step=Math.sin(phase*Math.PI*2)*intensity*(state==='charge'?.20:.13);
    if(step===0)output.fill(0);
    else{output[0]=output[3]=step;output[1]=output[2]=-step;}
    return output;
  };
}
