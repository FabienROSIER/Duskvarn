import {stepNavigation,type Dock,type Helm,type NavigationMap,type NavigationPorts,type NavigationState,type NavPoint} from './navigation.ts';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const eased=(v:number)=>{const a=clamp(v);return a*a*(3-2*a);};
const distance=(a:NavPoint,b:NavPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x:number,z:number)=>({x,z});

/** Trial geometry only. Production keeps its original identities. */
export function clochesIsland(seed:number){
  const center=point(112+(seed%2===0?0:4),73);
  const markers=[point(center.x-8,center.z-14.6),point(center.x+3,center.z-15.5)] as const;
  const radii={x:15,z:13};
  const outline=Array.from({length:72},(_,i)=>{const a=i*Math.PI/36;return point(center.x+Math.cos(a)*radii.x,center.z+Math.sin(a)*radii.z);});
  const inland=(p:NavPoint)=>{
    const x=p.x-center.x,z=p.z-center.z;
    return Math.max((1-Math.hypot(x/radii.x,z/radii.z))*13,2.7-distance(p,markers[0]),2.8-distance(p,markers[1]));
  };
  const height=(p:NavPoint)=>{
    const inset=inland(p),x=p.x-center.x,z=p.z-center.z;
    if(inset<=0)return 0;
    const ti=(v:number)=>Math.max(0,1-v*v);
    const needles=Math.max(5.1*eased(1-distance(p,markers[0])/2.7),7.2*eased(1-distance(p,markers[1])/2.8));
    return Math.max(needles,1.35*eased(inset/3.3)+6.9*ti((x-4)/8.5)*ti((z-3)/6.7)*eased(inset/5));
  };
  const cap=point(center.x-2,center.z-19),land=point(center.x-2,center.z-9.2),berth=point(center.x-2,center.z-15.7);
  const dock:Dock={island:'shoal',land,berth,departHeading:Math.PI,shoreArc:markers};
  const wind=(p:NavPoint)=>eased((p.x-(center.x-3))/6)*eased(1-Math.abs(p.z-(center.z-18))/12);
  return {center,outline,height,dock,markers,cap,wind};
}

/** Prototype leg aliases navigation slots; eventual caller must retain global identities separately. */
export function clochesLeg(seed:number,existing:NavigationMap,priorHeight:(p:NavPoint)=>number){
  const site=clochesIsland(seed),origin:Dock={...existing.docks.shoal,island:'home'};
  const b=site.dock.berth;
  const chart:NavigationMap={...existing,docks:{home:origin,shoal:site.dock},bounds:{
    minX:existing.bounds.minX,maxX:Math.max(existing.bounds.maxX,b.x+30),
    minZ:existing.bounds.minZ,maxZ:Math.max(existing.bounds.maxZ,b.z+33),
  }};
  const height=(p:NavPoint)=>Math.max(priorHeight(p),site.height(p));
  const ports:NavigationPorts={radiusAt:()=>0,heightAt:(_id,p)=>height(p),isLand:p=>height(p)>0,canDock:dock=>height(dock.land)>=.36};
  return {site,origin,chart,ports,advance(nav:NavigationState,dt:number,helm:Helm){
    const wind=nav.mode==='sailing'?site.wind(nav):0;
    return stepNavigation(chart,ports,nav,dt,helm,{storm:.55*wind,wind});
  }};
}
