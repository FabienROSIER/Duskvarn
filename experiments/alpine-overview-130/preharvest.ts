/** Explicit native walk from an authenticated historical quay fixture; no save,
 * teleport, harvesting or invented scenery. This is diagnostic-only. */
import {presentationNativeMassif} from '../../src/expedition-massif.ts';
import {combeGeometry} from '../../src/expedition-massif-camp.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../../src/expedition-session.ts';
export function walkPreharvest(s:ExpeditionSession){
 const v=presentationNativeMassif(s),w=s.cloches.world,nodes=s.massifCamp?.nodes;
 if(!v||v.atSea||!nodes||!nodes.every(n=>n.left===n.max)||Math.hypot(v.player.x-v.site.dock.land.x,v.player.z-v.site.dock.land.z)>.01)throw Error('Fixture de quai historique avant récolte attendue');
 const g=combeGeometry(v.site),idle={steer:0,throttle:0},start=w.t,died=w.died,stock=JSON.stringify(nodes),bag=JSON.stringify(w.bag);
 let steps=0;
 const tick=(dt:number,dir={x:0,z:0})=>{
  const t=w.t;stepExpeditionSession(s,dt,idle,dir);
  if(Math.abs(w.t-t-dt)>1e-8||w.died!==died)throw Error('Pas natif non exact');
 };
 const walk=(goal:{x:number;z:number})=>{
  for(let i=0;i<10000;i++){
   const p=presentationNativeMassif(s)!.player,dx=goal.x-p.x,dz=goal.z-p.z,L=Math.hypot(dx,dz);
   if(L<.11)return;
   tick(1/60,{x:dx/L,z:dz/L});steps++;
  }
  throw Error('Parcours natif bloqué');
 };
 const shelter=v.site.shelters[2];walk(shelter.approach);walk(shelter.center);
 for(let i=0;w.player.temp<99.99&&i<1600;i++)tick(.25);
 if(w.player.temp<96)throw Error('Refuge réel non chauffant');
 walk(shelter.approach);
 for(const goal of [v.site.at(0,122),...v.site.west.slice(4).reverse(),g.approaches[0],g.center])walk(goal);
 if(JSON.stringify(s.massifCamp?.nodes)!==stock||JSON.stringify(w.bag)!==bag)throw Error('Pré-récolte modifiée');
 return {steps,elapsed:w.t-start};
}
