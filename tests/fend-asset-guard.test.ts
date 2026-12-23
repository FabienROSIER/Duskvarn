import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,step,dist,serialize} from '../src/world.ts';
import {fendAssetBarrier as g} from '../src/lisiere-display.ts';
test('la garde Fend-Sel couvre carapace, frappe et charge sans bloquer toute la nuit',()=>{
 const s=newWorld(42);
 s.t=752;s.enemySeen=true;s.enemy={x:s.player.x,z:s.player.z+4.8,a:Math.PI,hp:42,phase:'charge',timer:.5,spent:false};
 const before=serialize(s);assert.equal(g(s,false,false),true);assert.equal(serialize(s),before);assert.equal(g(s,true,false),false);assert.equal(g(s,false,true),false);
 s.enemy.z=s.player.z+5.1;assert.equal(g(s,false,false),false);
 s.enemy.z=s.player.z+2.7;assert.equal(g(s,false,false),true);
 s.region='shoal';assert.equal(g(s,false,false),false);s.region='home';s.enemy=null;assert.equal(g(s,false,false),false);
});

test('la charge et le sprint ne franchissent pas la garde locale en un pas natif UI',()=>{
 const s=newWorld(42);s.t=752;s.enemySeen=true;s.axe=true;
 let passed=false;
 for(const a of Array.from({length:24},(_,i)=>i*Math.PI/12)){
  const w=newWorld(42);w.t=752;w.enemySeen=true;w.enemy={x:w.player.x+Math.sin(a)*5.01,z:w.player.z+Math.cos(a)*5.01,a:a+Math.PI,hp:42,phase:'charge',timer:.5,spent:false};
  const before=dist(w.player,w.enemy),hp=w.player.hp;assert.equal(g(w,false,false),false);
  step(w,1/60,{x:Math.sin(a),z:Math.cos(a)},true);
  const after=dist(w.player,w.enemy!);assert.ok(before-after<.254);assert.equal(w.player.hp,hp);
  if(after<=5){assert.ok(after>3.5);assert.equal(g(w,false,false),true);passed=true;break;}
 }
 assert.equal(passed,true);
});
