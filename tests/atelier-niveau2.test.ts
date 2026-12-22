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
