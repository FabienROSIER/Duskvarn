import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act,atSea,boatPose,choosePassage,dist,manage,production,restore,serialize,step,type P,type State} from '../src/world.ts';
import {avancer,marcher} from './premiere-nuit-fixture.ts';
const prior=JSON.parse(readFileSync(new URL('./fixtures/relais-bac-retour.v5.json',import.meta.url),'utf8'));
const STILL={x:0,z:0},dt=.025,clamp=(n:number)=>Math.min(1,Math.max(-1,n));
function action(s:State){const r=act(s);assert.ok(typeof r!=='string'&&r.ok,JSON.stringify(r));}
function drive(s:State,targets:readonly P[]){
 for(let i=0;i<targets.length;i++){
  const point=targets[i],berth=i===targets.length-1;let ok=false;
  for(let j=0;j<1400;j++){
   assert.ok(atSea(s));const b=boatPose(s),d=dist(b,point);
   if(!berth&&d<1.8||berth&&d<2.15&&Math.abs(b.speed)<.58){ok=true;break;}
   const desired=Math.atan2(point.x-b.x,point.z-b.z)-b.heading,turn=Math.atan2(Math.sin(desired),Math.cos(desired));
   const throttle=Math.abs(turn)>.63||berth&&d<2.05?0:berth&&d<7?Math.max(.28,Math.min(.65,(d-1.4)/5)):1;
   step(s,dt,STILL,false,{steer:clamp(turn*2.8),throttle});
  }
  assert.ok(ok,'trajet réel '+i);
 }
}
export function sailRelais(s:State,target:'home'|'shoal',onSea?:(s:State)=>void){
 const from=s.region;
 if(dist(s.player,s.chart.docks[from].land)>1)marcher(s,s.chart.docks[from].land,1);
 assert.ok(choosePassage(s,'large').ok);action(s);assert.ok(atSea(s));onSea?.(s);
 drive(s,[...(from==='home'?s.chart.routes.large:s.chart.routes.large.slice().reverse()),s.chart.docks[target].berth]);action(s);
 assert.equal(s.region,target);assert.ok(!atSea(s));
}
/** Authentic earlier return/cable/production fixture with its real paid saw.
 * No fixture attributes set: the entire subsequent loop uses native actions. */
export function returnLot(seed:number,onSea?:(s:State)=>void){
 const raw=JSON.stringify(prior[seed].vide),s=restore(raw)!;assert.ok(s);assert.equal(serialize(s),raw);
 const saw=s.buildings.find(b=>b.kind==='scierie')!;assert.ok(saw&&!saw.batch);
 const before=serialize(s);
 sailRelais(s,'shoal',onSea);marcher(s,saw,2.7);assert.equal(s.bag.bois,3);
 const start=manage(s,saw.id,'sciage');assert.ok(start.ok,start.why);
 assert.equal(s.bag.bois,0);assert.equal(production(saw,s.t)?.remaining,45);
 const running=serialize(s);
 sailRelais(s,'home',onSea);
 const pending=serialize(s),remaining=production(saw,s.t)!.remaining;
 assert.ok(remaining>0);avancer(s,remaining+.1);assert.equal(production(saw,s.t)?.remaining,0);
 return {before,running,pending,mature:serialize(s),id:saw.id};
}
