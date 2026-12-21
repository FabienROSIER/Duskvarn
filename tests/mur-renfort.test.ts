import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,manage,restore,serialize,step,place,stock} from '../src/world.ts';
test('rénover un mur à l’établi paie une fois et repousse la charge sans déplacer la pose',()=>{
 const s=newWorld(118),p={x:-9,z:17};
 Object.assign(s.player,{x:-9,z:14.3});s.bag={bois:6,pierre:0,fibre:2,baies:0};
 assert.ok(place(s,'mur',p,0).ok);
 const wall=s.buildings[0],atelier={...stock(s),planche:3,corde:1};s.atelier=atelier;
 assert.equal(manage(s,wall.id,'brace').ok,false);
 s.buildings.push({id:'pose-2',kind:'etabli',x:-11,z:15,a:0});
 assert.equal(manage(s,wall.id,'brace').ok,true);
 assert.equal(manage(s,wall.id,'brace').ok,false);
 assert.equal(atelier.planche,1);assert.equal(atelier.corde,0);
 assert.deepEqual(s.buildings[0],{id:wall.id,kind:'mur',a:0,...p,braced:true});
 const next=restore(serialize(s))!;
 assert.equal(next.buildings[0].braced,true);
 for(const braced of [false,true]){
  const trial=restore(serialize(next))!;
  if(!braced)delete trial.buildings[0].braced;
  Object.assign(trial.player,{x:-9,z:16.26});trial.t=719;trial.enemySeen=true;
  trial.enemy={x:-9,z:18.6,a:Math.PI,phase:'charge',hp:42,timer:.67,spent:false};
  for(let n=0;n<20;n++)step(trial,1/60,{x:0,z:0});
  assert.equal(trial.player.hp,100);
  assert.equal(trial.enemy?.phase,braced?'fuite':'charge');
 }
});
