import assert from 'node:assert/strict';
import test from 'node:test';
import {newWorld,step,attack,restore,serialize,warmth} from '../src/world.ts';
const tick=(s:ReturnType<typeof newWorld>)=>step(s,1/60,{x:0,z:0});
test('retours espacés du Fend-Sel : nuit de grâce, un passage par nuit, reprise, autre nuit',()=>{
 for(const seed of [42,233]){
  const s=newWorld(seed);s.enemySeen=true;s.dawn=true;
  assert.equal(warmth(s).covered,false);
  s.t=900+750;tick(s);assert.equal(s.enemy,null);
  s.t=1800+750;tick(s);assert.ok(s.enemy);
  const e=s.enemy!;
  assert.ok(Math.hypot(s.player.x-e.x,s.player.z-e.z)>10);
  e.hp=1; Object.assign(s.player,{x:e.x,z:e.z});
  assert.equal(attack(s).ok,true);assert.equal(s.enemy,null);
  const copy=restore(serialize(s))!;assert.ok(copy);tick(copy);assert.equal(copy.enemy,null);
  copy.t=2700+750;tick(copy);assert.equal(copy.enemy,null);
  copy.t=3600+750;tick(copy);assert.ok(copy.enemy);
 }
});
test('aucune rencontre récurrente sous le refuge ou après la fenêtre',()=>{
 const s=newWorld(42);s.dawn=true;s.enemySeen=true;s.t=1800+750;
 Object.assign(s.player,s.shelter);assert.ok(warmth(s).covered);tick(s);assert.equal(s.enemy,null);
 Object.assign(s.player,s.spawn);s.t=1800+851;tick(s);assert.equal(s.enemy,null);
});
test('fenêtre récurrente : seuils absolus 2535 inclus et 2640 exclu, puis répit',()=>{
 for(const [t,expected] of [[2534.9,false],[2535,true],[2639.9,true],[2640,false],[3435,false],[4335,true]] as const){
  const s=newWorld(42);s.dawn=true;s.enemySeen=true;s.t=t;
  tick(s);assert.equal(Boolean(s.enemy),expected,'temps du monde '+s.t);
 }
});
