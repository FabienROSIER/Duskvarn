import test from 'node:test';
import assert from 'node:assert/strict';
import {gather,newWorld,restore,serialize,step} from '../src/world.ts';
for(const seed of [42,233])test('récoltes renouvelables au temps du monde et à la reprise '+seed,()=>{
 const s=newWorld(seed);s.axe=true;
 for(const [kind,max] of [['bois',5],['pierre',5],['fibre',0],['baies',0]] as const){
  const n=s.nodes.find(n=>n.kind===kind&&n.max>=max&&(!max||Number(n.id.split('-').at(-1))%3!==0))!;
  assert.ok(n,kind);Object.assign(s.player,n);
  while(n.left){s.player.stamina=100;assert.ok(gather(s).ok);}
 }
 const targets=s.nodes.filter(n=>!n.left);assert.equal(targets.length,4);
 const past=serialize(s);const back=restore(past)!;assert.equal(serialize(back),past);
 // No elapsed wall clock or load instantly refills the places.
 assert.equal(back.nodes.filter(n=>!n.left).length,4);
 Object.assign(back.player,targets[0]);back.t=Math.floor(back.t)+2800.9;step(back,.25,{x:0,z:0});
 assert.equal(back.nodes.find(n=>n.id===targets[0].id)!.left,0);
 Object.assign(back.player,back.spawn);back.t=Math.floor(back.t)+1.9;step(back,.25,{x:0,z:0});
 for(const n of targets)assert.equal(back.nodes.find(x=>x.id===n.id)!.left,n.max);
});
test('un vieux carnet reste identique avant son premier pas et préserve le gisement de basalte',()=>{
 const s=newWorld(42);s.nodes.find(n=>n.kind==='baies')!.left=0;
 const legacy=serialize(s);const back=restore(legacy)!;assert.equal(serialize(back),legacy);
 Object.assign(back.player,back.spawn);back.shoal.nodes.find(n=>n.id===back.shoal.reserve.id)!.left=0;
 step(back,.25,{x:0,z:0});back.t=Math.floor(back.t)+1.9;step(back,.25,{x:0,z:0});back.t=Math.floor(back.t)+4000.9;step(back,.25,{x:0,z:0});
 assert.ok(back.nodes.every(n=>n.left>0));assert.equal(back.shoal.nodes.find(n=>n.id===back.shoal.reserve.id)!.left,0);
});
test('une construction garde sa place même après le délai écoulé',()=>{
 const s=newWorld(42),n=s.nodes.find(n=>n.kind==='baies')!;
 n.left=0;n.regrowAt=s.t+900;
 s.buildings.push({id:'b1',kind:'mur',x:n.x,z:n.z,a:0});
 s.t=Math.floor(s.t)+1200.9;step(s,.25,{x:0,z:0});assert.equal(n.left,0);
 s.buildings=[];s.t=Math.floor(s.t)+.9;step(s,.25,{x:0,z:0});assert.equal(n.left,n.max);
});
