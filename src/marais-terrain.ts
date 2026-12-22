import {BASIN_FLOOR,BASIN_RIM,BASIN_WIDTH,BASIN_LENGTH,RAMP_WIDTH,RAMP_SLOPE,basinDepth,type Hydraulics} from './marais-hydraulics.ts';
import {dist,type P} from './world.ts';
import type {Dock} from './navigation.ts';

const X_RADIUS=18,Z_RADIUS=20,PLAYER_CLEARANCE=.29,WALK_SPEED=4.7;
const floorStartZ=2,floorEndZ=floorStartZ+BASIN_LENGTH;
const rampStartZ=floorStartZ-(BASIN_RIM-BASIN_FLOOR)/RAMP_SLOPE;
const halfBasin=BASIN_WIDTH/2,halfRamp=RAMP_WIDTH/2;
const inRoom=(p:P)=>Math.abs(p.x)<=halfBasin&&p.z>=floorStartZ&&p.z<=floorEndZ;
const inRamp=(p:P)=>Math.abs(p.x)<=halfRamp&&p.z>=rampStartZ&&p.z<floorStartZ;
const disk=(p:P)=>Math.hypot(p.x/X_RADIUS,p.z/Z_RADIUS);
const crank={x:2.1,z:-4.6},lever={x:4.2,z:-4.6},wheel={x:3.3,z:-4.5},wheelRadius=.55;
export function maraisSite(seed:number){
  const center={x:214+2*(seed&1),z:80};
  const toWorld=(p:P):P=>({x:center.x+p.x,z:center.z+p.z});
  const local=(p:P):P=>({x:p.x-center.x,z:p.z-center.z});
  const contains=(p:P)=>disk(local(p))<1;
  const land=toWorld({x:-8,z:-14}),berth=toWorld({x:-8,z:-22});
  const dock:Dock={island:'shoal',land,berth,departHeading:Math.atan2(berth.x-land.x,berth.z-land.z),shoreArc:[]};
  const anchors={a:toWorld({x:-.55,z:3}),b:toWorld({x:.55,z:3})};
  return {center,toWorld,local,contains,dock,gate:{x:190,z:50},crank:toWorld(crank),lever:toWorld(lever),wheel:toWorld(wheel),anchors,
    rampTop:toWorld({x:0,z:rampStartZ-.65}),rampBottom:toWorld({x:0,z:floorStartZ+.35})};
}
export function maraisTerrainHeight(seed:number,p:P):number{
  const s=maraisSite(seed),q=s.local(p),r=disk(q);
  if(r>=1)return 0;
  if(inRoom(q))return BASIN_FLOOR;
  if(inRamp(q))return BASIN_FLOOR+(floorStartZ-q.z)*RAMP_SLOPE;
  // Berm and natural shallow reed banks, no hidden passage through the rim.
  return Math.min(BASIN_RIM,(1-r)*5.5);
}
function drySurface(seed:number,h:Hydraulics,p:P):boolean{
  const s=maraisSite(seed),q=s.local(p);
  if(!s.contains(p)||dist(q,wheel)<wheelRadius)return false;
  const y=maraisTerrainHeight(seed,p);
  if(inRoom(q)||inRamp(q)){
    if(h.basin===0)return true;
    const surface=BASIN_FLOOR+basinDepth(h.basin);
    return y>=surface-.08;
  }
  return y>=.36;
}
/** Body-footprint checks prevent corner crossings, railing/solid-wheel penetration and wall climbing. */
export function standableMarais(seed:number,h:Hydraulics,p:P):boolean{
  if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||!drySurface(seed,h,p))return false;
  const y=maraisTerrainHeight(seed,p),site=maraisSite(seed);
  if(dist(p,site.wheel)<wheelRadius+PLAYER_CLEARANCE)return false;
  for(const [x,z] of [[-1,0],[1,0],[0,-1],[0,1],[-.707,-.707],[.707,-.707],[-.707,.707],[.707,.707]]){
    const q={x:p.x+x*PLAYER_CLEARANCE,z:p.z+z*PLAYER_CLEARANCE};
    if(!drySurface(seed,h,q)||Math.abs(maraisTerrainHeight(seed,q)-y)>.23)return false;
  }
  return true;
}
export function walkMarais(seed:number,h:Hydraulics,from:P,dir:P,dt:number):P{
  const L=Math.hypot(dir.x,dir.z);if(!Number.isFinite(L)||L<.025||!Number.isFinite(dt)||dt<=0)return from;
  const distance=WALK_SPEED*Math.min(1,L)*Math.min(.25,dt),n=Math.max(1,Math.ceil(distance/.08));
  let p=from;
  for(let i=0;i<n;i++){
    const q={x:p.x+dir.x/L*distance/n,z:p.z+dir.z/L*distance/n};
    if(!standableMarais(seed,h,q)||Math.abs(maraisTerrainHeight(seed,q)-maraisTerrainHeight(seed,p))>.18)break;
    p=q;
  }
  return p;
}
// The service socket protrudes 2 cm above the floor; water must be below its actual top.
export const MARAIS_ANCHOR_RISE=.02;
export const atMaraisAnchor=(seed:number,h:Hydraulics,p:P,anchor:'a'|'b')=>
  basinDepth(h.basin)<MARAIS_ANCHOR_RISE&&standableMarais(seed,h,p)&&dist(p,maraisSite(seed).anchors[anchor])<=.45;
