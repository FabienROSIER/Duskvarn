type Point={x:number;z:number};
export type GouletExcursionDetail='visite'|'silhouette'|'absent';
/** A conservative visibility test using the real historical Goulet mesh's 90×85m
 * clipping envelope and the current excursion camera's ground reach.
 * Camera pitch projects elevated terrain towards the viewer: leave a 12m margin.
 * This only governs drawing/LOD; it cannot change the shoreline or navigation. */
export function excursionShoalDetail(observer:Point,center:Point,viewReach:number,previous?:GouletExcursionDetail|null,enteringExcursion=false):GouletExcursionDetail{
  const x=Math.abs(observer.x-center.x),z=Math.abs(observer.z-center.z);
  const reach=Number.isFinite(viewReach)?Math.max(0,viewReach):0;
  if(Math.hypot(Math.max(0,x-45),Math.max(0,z-42.5))>reach+12)return 'absent';
  const d=Math.hypot(x,z);
  return d<61||(!enteringExcursion&&previous==='visite'&&d<68)?'visite':'silhouette';
}

/** Présentation tardive du ponton, uniquement une fois la vraie scène assemblée. */
export function presentLatePierFrame(current:boolean,detail:GouletExcursionDetail,published:string|undefined,render:()=>void,publish:(d:GouletExcursionDetail)=>void):boolean{
  if(!current||detail==='absent'||detail===published)return false;
  render();publish(detail);return true;
}
