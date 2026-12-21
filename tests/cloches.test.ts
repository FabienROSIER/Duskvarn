import {test} from 'node:test';
import assert from 'node:assert/strict';
import {islandToWorld,newWorld,restore,serialize,step,worldHeight} from '../src/world.ts';
import {clochesDrift,clochesRoute} from '../src/cloches.ts';
for(const seed of [42,233])test('Cloches : montée, descente et reprise à pied '+seed,()=>{
 let s=newWorld(seed);s.t=1050;s.region='shoal';s.dawn=s.shoalVisited=true;s.nav={version:1,mode:'moored',dock:'shoal'};
 const point=({x,z}:{x:number;z:number})=>islandToWorld(seed,'shoal',{x,z});
 const foot=(p:{x:number;z:number})=>worldHeight(seed,p.x,p.z);
 const route=clochesRoute.map(point);
 Object.assign(s.player,route[0]);
 assert.ok(foot(route[4])>=4.5&&foot(route[4])>foot(route[0])+2);
 function walk(p:{x:number;z:number}){
  for(let i=0;i<500;i++){const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);if(d<.17)return;step(s,1/60,{x:dx/d,z:dz/d});}
  assert.fail('accès bloqué '+JSON.stringify(p)+' depuis '+JSON.stringify(s.player));
 }
 route.slice(1,6).forEach(walk);
 const raw=serialize(s);assert.equal(JSON.parse(raw).version,5);s=restore(raw)!;assert.ok(s);assert.equal(serialize(s),raw);
 route.slice(6).forEach(walk);
});
test('les grains suivent le souffle ; leur direction reste visible en mouvement réduit',()=>{
 assert.ok(clochesDrift(.6,0).x<clochesDrift(.1,0).x);
 assert.deepEqual(clochesDrift(.1,0,true),clochesDrift(10,0,true));
 assert.ok(clochesDrift(0,1,true).x<clochesDrift(0,0,true).x);
});
