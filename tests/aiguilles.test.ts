import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aiguillesLanding,walkAiguilles} from '../src/aiguilles.ts';
for(const seed of [42,233])test('Aiguilles '+seed+' : corniche et pont de service réellement distincts et réversibles',()=>{
 const site=aiguillesLanding(seed),m=seed%2===0?1:-1;
 const north=[site.shore,{x:-10,z:-6*m},{x:7,z:-6*m},{x:7,z:0},site.destination];
 const service=[site.shore,site.winch,{x:7,z:3*m},site.destination];
 const follows=(route:typeof north,open:boolean)=>route.slice(1).every((p,i)=>assert.deepEqual(walkAiguilles(site,route[i],p,open),p)===undefined);
 follows(north,false); follows([...north].reverse(),false);
 const interrupted=walkAiguilles(site,service[1],service[2],false);
 assert.ok(interrupted.x<=-8&&interrupted.x>=-8.3);
 follows(service,true); follows([...service].reverse(),true);
});

import {islandToWorld,newWorld,restore,serialize,step} from '../src/world.ts';
for(const seed of [42,233])test('traversée physique des Aiguilles dans le Goulet '+seed,()=>{
  const s=newWorld(seed);
  s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
  const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
  Object.assign(s.player,world(19,0));
  const sign=seed%2===0?1:-1;
  const route=[world(21,0),world(20,-6*sign),world(37,-6*sign),world(37,0),world(40,0)];
  function go(p:{x:number;z:number}){
    for(let i=0;i<800;i++){
      const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);
      if(d<.15)return;
      step(s,1/60,{x:dx/d,z:dz/d});
    }
    assert.fail('passage bloqué vers '+JSON.stringify(p)+' depuis '+JSON.stringify(s.player));
  }
  route.forEach(go);
  const resumed=restore(serialize(s));
  assert.ok(resumed);assert.ok(Math.abs(resumed.player.x-world(40,0).x)<.15);
  [...route].reverse().forEach(go);go(world(19,0));
});

import {act,footInteraction,stock} from '../src/world.ts';
for(const seed of [42,233])test('pont de service et découverte de la ville : '+seed,()=>{
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 const sign=seed%2===0?1:-1;
 Object.assign(s.player,world(19,0));
 const initial=serialize(s);assert.equal(serialize(restore(initial)!),initial);assert.notEqual(JSON.parse(initial).version,6);
 assert.notEqual(footInteraction(s).kind,'service-aiguilles');
 Object.assign(s.player,world(21,3*sign));assert.equal(footInteraction(s).kind,'service-aiguilles');
 for(let i=0;i<160;i++)step(s,1/60,{x:1,z:0});
 assert.ok(s.player.x<world(34,0).x);
 while(s.player.x>world(21.3,0).x)step(s,1/60,{x:-1,z:0});
 assert.deepEqual(act(s),{ok:true,why:'Le tablier relie les deux rives. Le retour reste ouvert.'});
 for(let i=0;i<110;i++)step(s,1/60,{x:1,z:0});
 const raw=serialize(s), resumed=restore(raw)!; assert.ok(resumed);assert.equal(JSON.parse(raw).version,6);assert.equal(resumed.aiguillesServiceOpen,true);
 for(let i=0;i<280&&resumed.player.x<world(40.9,0).x;i++)step(resumed,1/60,{x:1,z:0});
 assert.ok(resumed.player.x>=world(39,0).x);
 for(let i=0;i<37;i++)step(resumed,1/60,{x:0,z:-sign});
 assert.equal(resumed.cite,undefined);assert.equal(resumed.aiguillesCitySeen,undefined);
 assert.deepEqual(footInteraction(resumed),{kind:'ville-aiguilles',label:'Observer',hint:'Observer les toits sous la mer'});
 const preObservation=JSON.parse(serialize(resumed));
 assert.deepEqual(act(resumed),{ok:true,why:'Des toits sont visibles sous l’eau.'});
 const observed=serialize(resumed);assert.deepEqual(JSON.parse(observed),{...preObservation,aiguilles:{...preObservation.aiguilles,city:true}});
 assert.equal(restore(observed)?.aiguillesCitySeen,true);assert.equal(serialize(restore(observed)!),observed);
});

test('porte, établi II et pont partagent la v6 sans perdre leurs états',()=>{
 const s=newWorld(42);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(s.player,islandToWorld(42,'shoal',{x:21,z:3}));
 s.buildings.push({id:'pose-1',kind:'porte',x:s.spawn.x,z:s.spawn.z,a:0,doorOpen:true});
 s.atelier={...stock(s),bench2:true};
 assert.equal(footInteraction(s).kind,'service-aiguilles');act(s);
 const raw=serialize(s), resumed=restore(raw);
 assert.equal(JSON.parse(raw).version,6);assert.equal(JSON.parse(raw).baseVersion,5);
 assert.equal(resumed?.aiguillesServiceOpen,true);assert.equal(resumed?.buildings[0]?.doorOpen,true);assert.equal(resumed?.atelier?.bench2,true);assert.equal(serialize(resumed!),raw);
});
