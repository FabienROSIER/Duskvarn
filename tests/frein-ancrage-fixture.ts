import assert from 'node:assert/strict';
import {paidSled,arriveMassif} from './massif-recovery-fixture.ts';
import {sailFoursToGoulet,sailFoursBackCloches,retourFoursRivage,approachFoursPost} from './fours-fixture.ts';
import {interactClochesSession} from '../src/cloches-session.ts';
import {ferrureStock} from '../src/fours.ts';
import {assemble,stock,workshopNear} from '../src/world.ts';
import {marcher,sousRoche,avancer} from './premiere-nuit-fixture.ts';
import type {MassifSession} from '../src/massif.ts';
import type {AnchorMethod} from '../src/massif-frein-geometry.ts';
export function goBench(s:MassifSession){
 const w=s.core.world,bench=w.buildings.find(b=>b.kind==='etabli')!;
 marcher(w,bench,1.9);assert.ok(workshopNear(w));return bench;
}
export function recoverPair(s:MassifSession,again=false){
 const w=s.core.world,c=s.core,seed=w.seed,previous=ferrureStock(c);
 sailFoursToGoulet(c);const dock=w.chart.docks.shoal,x=110+(seed%2===0?0:4),side=seed===42?-1:1,bypass={x:dock.berth.x-12,z:dock.berth.z},south={x:bypass.x,z:40},cap={x:x+side*3.1,z:54.9};
 const route={session:c,dock,x,side,bypass,south,cap};
 sailFoursBackCloches(c,route);
 for(const kind of again?['prepare','heat','form'] as const:['latte','prepare','heat','form'] as const){
  approachFoursPost(c,kind);assert.ok(interactClochesSession(c).ok);
 }
 assert.equal(ferrureStock(c),previous+1);
 retourFoursRivage(route);
}
export function prepareAnchorAtHome(s:MassifSession,method:AnchorMethod){
 const w=s.core.world;
 if(method==='fer')recoverPair(s);else assert.ok(assemble(w,'planche').ok);
 assert.ok(assemble(w,'corde').ok);goBench(s);
 return {bag:{...w.bag},stock:{...stock(w)},kits:ferrureStock(s.core)};
}
export function anchorCandidate(method:AnchorMethod,seed=42){
 const s=paidSled(seed,true,true),before=prepareAnchorAtHome(s,method);return {s,before};
}
export function warmAtHome(s:MassifSession){
 const w=s.core.world;sousRoche(w);while(w.player.temp<99.99)avancer(w,.25);
}
