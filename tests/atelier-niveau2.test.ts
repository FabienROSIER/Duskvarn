import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assemble,newWorld,restore,serialize,stock,gather,step} from '../src/world.ts';
test('palier II et trois recettes payantes, anciens carnets intacts et améliorations persistantes',()=>{
 const s=newWorld(42); const old=serialize(s);assert.equal(serialize(restore(old)!),old);
 s.axe=true;s.atelier={...stock(s),planche:20,corde:20,pic:true,lame:true,cape:true};s.bag={bois:0,pierre:20,fibre:20,baies:0};
 assert.equal(assemble(s,'bench2').ok,false);
 s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+1,z:s.player.z,a:0});
 assert.equal(assemble(s,'axe2').ok,false);
 assert.equal(assemble(s,'bench2').ok,true);assert.equal(assemble(s,'bench2').ok,false);
 assert.equal(stock(s).planche,16);assert.equal(stock(s).corde,18);
 for(const id of ['axe2','pick2','jacket2']){assert.equal(assemble(s,id).ok,true);assert.equal(assemble(s,id).ok,false);}
 const raw=serialize(s),next=restore(raw)!;assert.equal(JSON.parse(raw).version,6);
 assert.deepEqual(next.atelier,s.atelier);assert.equal(serialize(next),raw);
});
test('outils II spécialisés et veste utile sous la pluie sans annuler le refroidissement',()=>{
 for(const kind of ['bois','pierre'] as const){
  const normal=newWorld(42);normal.axe=true;normal.atelier={...stock(normal),pic:true};
  const node=normal.nodes.find(n=>n.kind===kind&&n.max>=5&&Number(n.id.split('-').at(-1))%3!==0)!;
  normal.nodes=[node];Object.assign(normal.player,{x:node.x+.6,z:node.z});
  const better=structuredClone(normal);better.atelier={...stock(better),bench2:true,axe2:true,pick2:true};
  assert.ok(gather(normal).ok);assert.ok(gather(better).ok);
  assert.equal(normal.bag[kind],3);assert.equal(better.bag[kind],4);
 }
 const s=newWorld(42);s.t=650;Object.assign(s.player,{x:-25,z:15,temp:68});s.atelier={...stock(s),cape:true};
 const better=structuredClone(s);better.atelier={...stock(better),bench2:true,jacket2:true};
 step(s,.1,{x:0,z:0});step(better,.1,{x:0,z:0});
 assert.ok(s.player.temp<better.player.temp&&better.player.temp<68);
});

// A34 : budget/position synthétiques déclarés, ouvrages et achats natifs.
import * as W from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';
function parti(){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:4};
 s.atelier={...W.stock(s),planche:6,corde:4};s.axe=true;
 assert.ok(W.place(s,'etabli',{x:-9,z:17},0).ok);const hidden=s.buildings.at(-1)!;
 assert.ok(W.place(s,'mur',{x:-9,z:18.5},0).ok);return {s,hidden,wall:s.buildings.at(-1)!};
}
function blocked(s:W.State,act:()=>W.Result){const raw=W.serialize(s),r=act();assert.equal(r.ok,false,r.why);assert.match(r.why,/paroi/);assert.equal(W.serialize(s),raw);}
test('établi seul derrière mur payé : recette locale et ouverture à fabriquer refusées, travail manuel préservé',()=>{
 const {s,hidden,wall}=parti();
 for(let i=0;i<60;i++)W.step(s,1/60,{x:0,z:-1});assert.ok(s.player.z>19);
 assert.equal(W.workshopNear(s),false);assert.equal(W.trainingBench(s),undefined);
 for(const id of ['pic','bench2'])blocked(s,()=>W.assemble(s,id));
 blocked(s,()=>W.canPlace(s,'porte',{x:-11,z:21},Math.PI/2));
 blocked(s,()=>W.manage(s,wall.id,'brace'));
 assert.ok(W.assemble(s,'corde').ok);assert.ok(W.assemble(s,'planche').ok);
 for(const p of [{x:-11.3,z:19.8},{x:-11.3,z:17},{x:-10.7,z:17}])marcher(s,p,.1);
 assert.equal(W.trainingBench(s),hidden);assert.ok(W.assemble(s,'pic').ok);assert.ok(W.assemble(s,'bench2').ok);assert.equal(W.benchPhysicalII(s,hidden),true);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);
});
test('deux établis payés : le plus proche derrière mur ne reçoit pas la rénovation II',()=>{
 const {s,hidden}=parti();assert.ok(W.place(s,'etabli',{x:-12.1,z:19.8},0).ok);
 const visible=s.buildings.at(-1)!;assert.ok(W.dist(s.player,hidden)<W.dist(s.player,visible)&&W.dist(s.player,visible)<3.5);
 assert.equal(W.trainingBench(s),visible);assert.ok(W.assemble(s,'bench2').ok);
 assert.equal(W.benchPhysicalII(s,visible),true);assert.equal(W.benchPhysicalII(s,hidden),false);
 assert.equal(W.stock(s).planche,2);assert.equal(W.stock(s).corde,2);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);assert.equal(W.assemble(s,'bench2').ok,false);
});
