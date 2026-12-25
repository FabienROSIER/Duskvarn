import assert from 'node:assert/strict';
import * as g from '../../src/world.ts';
import {auxOuvrages,agir} from '../../tests/goulet-ouvrages-fixture.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
import {aiguillesService} from '../../src/aiguilles.ts';
import {siteCite} from '../../src/cite.ts';
import {archipelagoSheet,shoreRelays} from '../../src/carnet.ts';
function w(s,p){return g.islandToWorld(s.seed,'shoal',p);}
function to(s,p,r=.28){marcher(s,w(s,p),r);}
function paths(s,coords){for(const [x,z] of coords)to(s,{x,z},.38);}
function finish(s,mode){const site=siteCite(s.seed);assert.ok(agir(s).ok);to(s,site.appuis[mode],.25);assert.ok(agir(s).ok);assert.equal(g.act(s),'fixer-caisson');assert.ok(g.fixerCaisson(s,mode).ok);assert.equal(s.cite.ouvrage,mode);assert.equal(g.serialize(g.restore(g.serialize(s))),g.serialize(s));return s;}
function returnDock(s){
 const site=siteCite(s.seed),service=aiguillesService(s.seed);
 paths(s,[[39,8.5*site.sign],[36.8,8.5*site.sign],[36.8,3*site.sign]]);
 to(s,service.lever);paths(s,[[21,0],[19,0],[17,0],[10,0],[0,2],[-10,2],[-19,2]]);
 marcher(s,s.chart.docks.shoal.land,.4);assert.equal(g.footInteraction(s).kind,'boat');
}
function walkHalle(s){
 const site=siteCite(s.seed),service=aiguillesService(s.seed);
 paths(s,[[-19,2],[-10,2],[0,2],[10,0],[17,0],[19,0],[21,0]]);to(s,service.lever);
 paths(s,[[36.8,3*site.sign],[36.8,8.5*site.sign]]);to(s,site.halle);
}
function steer(s,p){
 for(let i=0;i<3200;i++){
 const b=g.boatPose(s),dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);
 if(d<.6&&Math.abs(b.speed)<.5)return;
 const arc=Math.atan2(Math.sin(Math.atan2(dx,dz)-b.heading),Math.cos(Math.atan2(dx,dz)-b.heading));
 g.step(s,.06,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,arc*2.7)),throttle:Math.abs(arc)>.66||d<.48?0:Math.min(.88,d/2.5)});
 }assert.fail('boat blocked '+JSON.stringify(p));
}
function workshop(s,target){
 const before={...s.bag};assert.ok(g.canPlace(s,'etabli',target,0).ok,g.canPlace(s,'etabli',target,0).why);
 const build=g.place(s,'etabli',target,0);assert.ok(build.ok,build.why);assert.ok(g.workshopNear(s));
 for(const action of ['corde','corde','cape']){const r=g.assemble(s,action);assert.ok(r.ok,r.why);}
 assert.equal(g.stock(s).cape,true);assert.equal(g.serialize(g.restore(g.serialize(s))),g.serialize(s));
 return {paid:Object.fromEntries(Object.keys(before).map(k=>[k,before[k]-s.bag[k]])),cape:g.stock(s).cape,planche:g.stock(s).planche,site:g.islandToLocal(s.seed,'shoal',target),owner:s.buildings.at(-1).id,hp:s.player.hp,died:s.died};
}
import {avancer} from '../../tests/premiere-nuit-fixture.ts';
import {counterweightCanEmbark} from '../../src/contrepoids.ts';
function good(r){assert.ok(r.ok,r.why);return r;}
function waitFish(s){good(g.useCarrelet(s,'lower-net'));avancer(s,4.2);good(g.useCarrelet(s,'raise-net'));assert.ok(s.carrelet.caught);}
for(const seed of [42,233]){
 const mode=seed===42?'terrasses':'ponton';
 const s=finish(structuredClone(auxOuvrages(seed,'halle').s),mode);returnDock(s);
 const q=g.worldCarreletStatus(s);assert.equal(q.phase,'ground');
 marcher(s,s.shoal.lee,.7);marcher(s,q.site.block,1.05);assert.equal(g.footInteraction(s).kind,'carrelet');good(g.useCarrelet(s,'lift'));
 // Real hold from both actual post-finale journeys, equal test-only finance
 // of the rope; no real fixture resource collection or new object.
 s.bag.fibre=2;
 const m=structuredClone(s),c=structuredClone(s),t0=m.t;
 marcher(m,m.shoal.lee,.7);marcher(m,q.site.lever,1.7);good(g.useCarrelet(m,'install'));const manualAt=m.t;waitFish(m);
 const t1=c.t;good(g.assemble(c,'corde'));const route=g.worldCableRoute(c);
 marcher(c,route.source,1.55);good(g.useCable(c,{kind:'rig'}));good(g.useCarrelet(c,'dispatch'));const launch=c.t;
 marcher(c,c.shoal.lee,.7);marcher(c,route.receiver,1.55);const arrived=c.t;
 let count=0;while(g.worldCarreletStatus(c).phase!=='received'&&count++<1800)g.step(c,1/60,{x:0,z:0});
 assert.equal(g.worldCarreletStatus(c).phase,'received');const delivered=c.t;
 good(g.useCarrelet(c,'lift'));marcher(c,q.site.lever,1.7);good(g.useCarrelet(c,'install'));const cableAt=c.t;waitFish(c);
 assert.equal(g.serialize(g.restore(g.serialize(m))),g.serialize(m));assert.equal(g.serialize(g.restore(g.serialize(c))),g.serialize(c));
 console.log(JSON.stringify({seed,mode,manualInstallSec:manualAt-t0,manualFishSec:m.t-t0,cableInstallSec:cableAt-t1,cableFishSec:c.t-t1,autonomousTransitSec:delivered-launch,parallelWalkSec:arrived-launch,waitingSec:Math.max(0,delivered-arrived),manualFish:m.carrelet.caught,cableFish:c.carrelet.caught,fibreManual:m.bag.fibre,fibreCable:c.bag.fibre,ropeCable:g.stock(c).corde,manualHP:m.player.hp,cableHP:c.player.hp,manualDied:m.died,cableDied:c.died}));
 const test=structuredClone(s);
 marcher(test,test.shoal.lee,.7);marcher(test,test.chart.docks.shoal.land,.4);
 assert.equal(counterweightCanEmbark(test.carrelet.state),false);const heldBag={...test.bag};const before=g.footInteraction(test);
 const drop=agir(test);assert.equal(g.worldCarreletStatus(test).phase,'ground');assert.equal(g.atSea(test),false);
 assert.equal(counterweightCanEmbark(test.carrelet.state),true);const boarded=agir(test);assert.ok(g.atSea(test));assert.equal(g.worldCarreletStatus(test).phase,'ground');assert.deepEqual(test.bag,heldBag);
 console.log(JSON.stringify({seed,carriedAtQuay:before.label,drop:drop.why,board:boarded.why,wholeBlockNotBoarded:true,ordinaryBagIntact:true}));
}
