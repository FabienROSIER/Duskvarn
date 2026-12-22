import assert from 'node:assert/strict';
import {arriveMassif,walkMassif,returnMassif,rowMassif} from './massif-recovery-fixture.ts';
import {supply} from './assises-journey-fixture.ts';
import {massifBaseSite,massifActiveSite,saveMassifSession,readMassifSession,presentationMassif,stepMassifSession,interactMassifSession,massifPassageDisponible,type MassifSession} from '../src/massif.ts';
import {ancienChantierGeometry} from '../src/ancien-chantier-geometry.ts';
import {enableAncienChantier,reparerAncienChantier,atelierAncienAccessible,assembleAncienChantier,chantierConflict,deposerPlanchesChantier} from '../src/ancien-chantier.ts';
import {benchGeometry,placeMassifBench,assembleMassifBench} from '../src/massif-assises.ts';
import {assemble,stock,dist,workshopNear} from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {interactDentSession} from '../src/dent.ts';
import {row} from './arpenteur-fixture.ts';
type P={x:number;z:number};
const idle={steer:0,throttle:0};
const measure=(s:MassifSession)=>({t:s.core.world.t,temp:s.core.world.player.temp,hp:s.core.world.player.hp,bag:{...s.core.world.bag},stock:{...stock(s.core.world)},player:{...presentationMassif(s)?.player}});
function leg(site:ReturnType<typeof massifActiveSite>,a:P,b:P){
 const len=dist(a,b),n=Math.max(1,Math.ceil(len/.05));let p=a;if(!site.standable(p))return false;
 for(let i=1;i<=n;i++){const q={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};if(!site.walkable(p,q))return false;p=q;}
 return true;
}
function routeFor(s:MassifSession){const f=massifBaseSite(s);return f.profile==='bifurque'?f.east:f.west;}
export function approachOldYard(s:MassifSession){
 const f=massifBaseSite(s),route=routeFor(s),abri=f.shelters[2];
 walkMassif(s,abri.approach);walkMassif(s,abri.center);
 while(s.core.world.player.temp<99.99)stepMassifSession(s,.25,idle);
 walkMassif(s,abri.approach);walkMassif(s,f.at(0,122));
 for(let i=route.length-1;i>=3;i--)walkMassif(s,route[i]);
}
function downYard(s:MassifSession){
 const f=massifBaseSite(s),g=ancienChantierGeometry(f)!,route=routeFor(s);
 walkMassif(s,g.full.ramp!.approach,.05);walkMassif(s,route[3]);
 for(let i=4;i<route.length;i++)walkMassif(s,route[i]);
}
export function reachYard(s:MassifSession){
 const g=ancienChantierGeometry(massifBaseSite(s))!;
 walkMassif(s,g.full.ramp!.approach,.05);
 return g;
}
export function beginYard(seed=317){
 let supplies:ReturnType<typeof supply>|undefined,baseCraft:unknown;
 const {s}=arriveMassif(seed,true,true,ss=>{
  supplies=supply(ss);
  // Reserve a second ordinary recipe before the trip; no local free inputs.
  assert.ok(assemble(ss.core.world,'planche').ok);assert.ok(assemble(ss.core.world,'corde').ok);
  // Best already-paid bench before voyage: a counterexample to any alleged
  // unique recipe of the ruined workshop, from exactly the same resource state.
  const alt=readMassifSession(saveMassifSession(ss))!,w=alt.core.world,bench=w.buildings.find(b=>b.kind==='etabli')!;
  const start=w.t,bag={...w.bag};marcher(w,bench,1.9);assert.ok(workshopNear(w));assert.ok(assemble(w,'pic').ok);assert.ok(assemble(w,'lame').ok);
  baseCraft={elapsed:w.t-start,bagBefore:bag,bagAfter:w.bag,pic:stock(w).pic,lame:stock(w).lame,hp:w.player.hp};
 });
 assert.ok(supplies);assert.ok(enableAncienChantier(s).ok);
 const quai=saveMassifSession(s),start=measure(s);approachOldYard(s);
 return {s,quai,start,approach:saveMassifSession(s),supplies,baseCraft};
}
export function repairYard(s:MassifSession){
 const g=reachYard(s),a=g.full.assise,approach=measure(s),start=saveMassifSession(s),p={x:a.x,z:a.z-.43};
 assert.equal(atelierAncienAccessible(s),false);
 // Try the same actual direction before repair, without a long artificial wait.
 for(let i=0;i<60;i++){const q=presentationMassif(s)!.player,L=dist(q,p);if(L<.05)break;stepMassifSession(s,1/60,idle,{x:(p.x-q.x)/L,z:(p.z-q.z)/L});}
 const failed=measure(s);assert.equal(atelierAncienAccessible(s),false);
 assert.ok(!presentationMassif(s)!.site.deckAt?.(p),'no floor on missing boards before restoration');
 walkMassif(s,g.full.ramp!.approach,.05);
 const prePay=measure(s);assert.ok(reparerAncienChantier(s).ok);
 walkMassif(s,p,.04);assert.ok(atelierAncienAccessible(s));assert.ok(presentationMassif(s)!.site.deckAt?.(presentationMassif(s)!.player));
 assert.ok(assembleAncienChantier(s,'pic').ok);assert.equal(stock(s.core.world).pic,true);
 const after=measure(s),repaired=saveMassifSession(s);
 assert.equal(saveMassifSession(readMassifSession(repaired)!),repaired);
 return {g,start,approach,failed,prePay,after,repaired};
}
/** Same unlocked ingredients, same position in the route, no old yard repair.
 * Compare the shortest sampled actual straight walk to a valid ordinary bench. */
export function naturalYard(raw:string){
 const s=readMassifSession(raw)!,f=massifBaseSite(s),site=massifActiveSite(s),origin=presentationMassif(s)!.player,begin=measure(s);
 let best:{q:P;a:number;stand:P;d:number}|undefined;
 for(let dx=-12;dx<=12;dx+=.5)for(let dz=-12;dz<=12;dz+=.5){
  const q={x:origin.x+dx,z:origin.z+dz};
  if(dist(origin,q)>12||best&&dist(origin,q)>best.d+2)continue;
  for(const a of [0,Math.PI/4,Math.PI/2,3*Math.PI/4]){
   if(chantierConflict(s,q,a,1.015,.415)||!benchGeometry(f,{...q,a}).ok)continue;
   for(const [u,v] of [[1.7,0],[-1.7,0],[0,1.1],[0,-1.1]]){
    const stand={x:q.x+u*Math.cos(a)+v*Math.sin(a),z:q.z-u*Math.sin(a)+v*Math.cos(a)},d=dist(origin,stand);
    if(best&&d>=best.d||dist(q,stand)>3.5||!leg(site,origin,stand))continue;
    best={q,a,stand,d};
   }
  }
 }
 assert.ok(best,'no natural alternative near site');
 walkMassif(s,best.stand,.04);assert.ok(placeMassifBench(s,best.q,best.a).ok,JSON.stringify(best));
 const r=assembleMassifBench(s,'pic');assert.ok(r.ok,JSON.stringify(r));
 const after=measure(s);assert.equal(stock(s.core.world).pic,true);
 return {s,best,begin,after,raw:saveMassifSession(s)};
}
export function revisitYard(s:MassifSession){
 const g=ancienChantierGeometry(massifBaseSite(s))!;
 downYard(s);const out=returnMassif(s),next=readMassifSession(out)!;assert.equal(next.chantier?.phase,'restaure');
 const site=dentIsland(next.core.world.seed);assert.ok(interactDentSession(next.core).ok);
 for(const q of [{x:site.center.x+26,z:site.dock.berth.z},{x:site.center.x+26,z:-126}])row(next.core,q);
 assert.ok(massifPassageDisponible(next));assert.ok(interactMassifSession(next).ok);
 rowMassif(next,massifBaseSite(next).dock.berth);assert.ok(interactMassifSession(next).ok);
 approachOldYard(next);reachYard(next);walkMassif(next,{x:g.full.assise.x,z:g.full.assise.z-.43},.04);
 assert.ok(atelierAncienAccessible(next));assert.ok(stock(next.core.world).pic);
 const beforeSecond=measure(next);assert.ok(assembleAncienChantier(next,'lame').ok);assert.ok(stock(next.core.world).lame);
 const second=measure(next);
 const revisited=saveMassifSession(next);assert.equal(saveMassifSession(readMassifSession(revisited)!),revisited);
 walkMassif(next,g.full.ramp!.approach,.05);
 const before=next.core.world.bag.bois;assert.ok(deposerPlanchesChantier(next).ok);
 assert.equal(next.core.world.bag.bois,before+3);assert.equal(deposerPlanchesChantier(next).ok,false);
 assert.ok(reparerAncienChantier(next).ok);assert.equal(next.core.world.bag.bois,before);
 return {next,out,revisited,beforeSecond,second,after:measure(next)};
}
export function yardJourney(seed:number){
 const b=beginYard(seed),a=repairYard(b.s),natural=naturalYard(b.approach),returning=revisitYard(b.s);
 return {b,a,natural,returning};
}
