import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,step,atSea} from '../src/world.ts';
import {clochesSession,interactClochesSession,saveClochesSession,readClochesSession,stepClochesSession,whereClochesSession} from '../src/cloches-session.ts';
import {clochesIsland} from '../src/cloches-island-trial.ts';
const idle={throttle:0,steer:0},calm={x:0,z:0};
function fixture(seed:number){
 const s=newWorld(seed);
 s.shoalVisited=s.dawn=true;s.t=1540;s.region='shoal';
 // Historical projection parked afloat within its original domain, at a real berth.
 const berth=s.chart.docks.shoal.berth;
 s.nav={...berth,version:1,mode:'sailing',heading:0,speed:0,lastDock:'shoal'};
 Object.assign(s.player,berth,{a:0,temp:27,hp:96});
 return s;
}
for(const seed of [42,233])test('Cloches : même noyau froid en mer et sur roc sans abri '+seed,()=>{
 const s=fixture(seed),site=clochesIsland(seed),before=s.t;
 const trip=clochesSession(s);trip.excursion={nav:{...site.cap,version:1,mode:'sailing',heading:0,speed:0,lastDock:'home'}};
 for(let i=0;i<60;i++)stepClochesSession(trip,1/60,idle);
 assert.ok(s.player.temp<27);
 assert.ok(Math.abs(s.t-before-1)<1e-8);
 assert.equal(s.player.hp,96);
 const legacy=fixture(seed);legacy.t=s.t;legacy.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(legacy.player,{x:176,z:8,temp:25,hp:96});
 s.player.temp=25;
 trip.seen=true;trip.excursion={nav:{version:1,mode:'moored',dock:'shoal'},foot:site.dock.land};
 step(legacy,.25,calm);
 stepClochesSession(trip,.25,idle);
 assert.equal(s.player.temp,legacy.player.temp);
 assert.ok(s.player.temp<25);
});

for(const seed of [42,233])test('Cloches : mort réelle et réveil sec au quai de la région '+seed,()=>{
 const s=fixture(seed),site=clochesIsland(seed);
 s.player.temp=5;s.player.hp=.5;s.bag.bois=9;s.bag.pierre=6;s.axe=true;
 const trip=clochesSession(s),foot={x:site.center.x-3,z:site.center.z};
 trip.seen=true;trip.excursion={nav:{version:1,mode:'moored',dock:'shoal'},foot};
 const before=s.t;
 stepClochesSession(trip,.25,idle);
 assert.equal(s.died,1);
 assert.equal(s.player.hp,85);assert.equal(s.player.temp,62);assert.equal(s.player.stamina,90);
 assert.equal(s.bag.bois,7);assert.equal(s.bag.pierre,5);assert.equal(s.axe,true);
 assert.ok(Math.abs(s.t-before-.25)<1e-8);
 assert.ok(atSea(s)); // Only the retained legacy projection stays afloat.
 assert.deepEqual(whereClochesSession(trip),{kind:'land',region:'cloches',dock:'cloches-anse'});
 assert.deepEqual(trip.excursion.foot,site.dock.land);
 assert.ok(site.height(trip.excursion.foot)>.35);
 const resumed=readClochesSession(saveClochesSession(trip));
 assert.deepEqual(resumed?.excursion?.foot,site.dock.land);
 assert.equal(resumed?.world.died,1);
 assert.equal(interactClochesSession(resumed!).ok,true);
 assert.equal(whereClochesSession(resumed!).kind,'cloches-sea');
});
