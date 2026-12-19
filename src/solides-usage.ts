import {footprint} from './solides.ts';

/** Footing under the two Ashlar stacks and the stela, local to the ruins' anchor.
 * Keep the lintel, the central doorway and the low pavement clear. */
export const VESTIGES_BODIES=[
  footprint([[-1.80,-1.84],[-1.65,-1.96],[-1.18,-1.96],[-.99,-1.79],[-1.00,-1.37],[-1.19,-1.24],[-1.62,-1.25],[-1.78,-1.39]]),
  footprint([[.99,-1.50],[1.16,-1.64],[1.61,-1.63],[1.80,-1.49],[1.79,-1.09],[1.60,-.95],[1.16,-.95],[1.00,-1.11]]),
  footprint([[-.44,-.23],[-.30,-.39],[.26,-.39],[.41,-.24],[.39,.22],[.23,.33],[-.29,.34],[-.43,.20]]),
] as const;

const corners=(length:number,depth:number,tip:number)=>footprint([
  [-length,-depth+tip],[-length+tip,-depth],[length-tip,-depth],[length,-depth+tip],
  [length,depth-tip],[length-tip,depth],[-length+tip,depth],[-length,depth-tip],
]);

/** Furniture footprints leave out tools, planks in process and the raised blade.
 * Rotate by the negative of the Three.js bearing when building a collision frame. */
const WORKBENCH=corners(1.015,.415,.095), SAWMILL=corners(1.075,.435,.100), CRATE=corners(.558,.335,.06);
export function furnitureBody(kind:string){
  return kind==='etabli'?WORKBENCH:kind==='scierie'?SAWMILL:kind==='casier'?CRATE:undefined;
}
