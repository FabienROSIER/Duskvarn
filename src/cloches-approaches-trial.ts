import {clochesLeg} from './cloches-island-trial.ts';
import {stepNavigation,type Helm,type NavigationMap,type NavigationState,type NavPoint} from './navigation.ts';

export function clochesApproaches(seed:number,existing:NavigationMap,priorHeight:(p:NavPoint)=>number){
  const base=clochesLeg(seed,existing,priorHeight);
  const x=base.site.center.x-2,z=base.site.center.z-21;
  const stack={x,z,r:2.45,h:7};
  const needle=(p:NavPoint)=>Math.max(0,1-Math.hypot(p.x-x,p.z-z)/stack.r)*stack.h;
  const ports={...base.ports,isLand:(p:NavPoint)=>base.ports.isLand(p)||needle(p)>0};
  const mouth={x,z:z-7};
  const merge={x,z:z+3.9};
  const branches={
    west:[mouth,{x:x-5.3,z:z-3.8},{x:x-4.1,z:z+.35},{x:x-2.6,z:z+2.9},merge],
    east:[mouth,{x:x+5.3,z:z-3.8},{x:x+4.1,z:z+.35},{x:x+2.6,z:z+2.9},merge],
  };
  function localWind(p:NavPoint,from:'west'|'east'){
    if(Math.hypot(p.x-x,p.z-z)>12)return 0;
    const dx=p.x-x,dz=p.z-z,lee=from==='west'?dx:-dx;
    const shadow=Math.abs(dz)<2.05&&lee>0&&lee<7;
    return shadow?.12:1;
  }
  function advance(nav:NavigationState,dt:number,helm:Helm,from:'west'|'east',onLandBlocked?:()=>void){
    const wind=nav.mode==='sailing'?localWind(nav,from):0;
    // The local rock shadow changes the crosswind; no new gates or corrections to player input.
    const side=wind?{x:from==='west'?1:-1,z:0}:base.chart.side;
    return stepNavigation(base.chart,ports,nav,dt,helm,{wind,storm:.63*wind},side,onLandBlocked);
  }
  const height=(p:NavPoint)=>Math.max(priorHeight(p),base.site.height(p),needle(p));
  function visible(from:NavPoint&{y:number},target:NavPoint){
    for(let i=1;i<200;i++){
      const t=i/200,p={x:from.x+(target.x-from.x)*t,z:from.z+(target.z-from.z)*t};
      if(height(p)>from.y*(1-t)+.2*t)return false;
    }
    return true;
  }
  return {...base,ports,branches,stack,mouth,merge,advance,localWind,visible};
}
