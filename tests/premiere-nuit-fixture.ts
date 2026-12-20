import assert from 'node:assert/strict';
import {craft,dist,gather,newWorld,reach,step,warmth,type P,type State} from '../src/world.ts';
const immobile={x:0,z:0};

// Les scènes commencent réellement à t=498. Pas de drapeau d'aube, d'ennemi ou de stock attribué.
export function avancer(s:State,seconds:number){
  for(let left=seconds;left>1e-8;left-=1/60)step(s,Math.min(left,1/60),immobile);
}
export function jusqua(s:State,time:number){assert.ok(time>=s.t);avancer(s,time-s.t);}
export function marcher(s:State,goal:P,range=.52){
  let stuck=0,shift=0,side=1;
  for(let i=0;i<480;i++){
    const gap=dist(s.player,goal);if(gap<=range)return;
    if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}
    if(stuck===0&&i%20===0)shift*=.36;
    const a=shift+Math.atan2(goal.x-s.player.x,goal.z-s.player.z);
    step(s,1/30,{x:Math.sin(a),z:Math.cos(a)});
    stuck=dist(s.player,goal)<gap-.008?Math.max(0,stuck-1):stuck+1;
  }
  throw Error(`Accès au terrain introuvable : ${JSON.stringify({goal,position:s.player})}`);
}
function recolter(s:State,id:string,n:number){
  const node=s.nodes.find(v=>v.id===id)!;marcher(s,node,2.1);
  for(let i=0;i<n;i++){
    assert.equal(reach(s)?.id,id);assert.ok(gather(s).ok);avancer(s,.1);
  }
}
export function hacheEtMateriaux(toit=false){
  const s=newWorld(42);
  recolter(s,'start-0',4);recolter(s,'start-3',4);recolter(s,'start-6',1);
  assert.ok(craft(s).ok);
  recolter(s,'start-1',1);recolter(s,'start-4',1);
  if(toit){recolter(s,'start-2',1);recolter(s,'start-5',3);}
  return s;
}
export const bouche=(s:State,dist=4.4):P=>({x:s.shelter.x,z:s.shelter.z+dist});
export function sousRoche(s:State,range=1.10){
  marcher(s,bouche(s),.45);marcher(s,s.shelter,range);assert.ok(warmth(s).covered);
}
export function premierFroid(s=hacheEtMateriaux()){
  sousRoche(s);jusqua(s,609.85);
  marcher(s,bouche(s,4.6),.42);
  while(s.player.temp>35){assert.ok(s.t<660);avancer(s,1/60);}
  assert.deepEqual(warmth(s),{covered:false,fire:false});
  return s;
}
