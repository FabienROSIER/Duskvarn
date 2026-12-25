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
for(const seed of [42,233]){
 const prefix=auxOuvrages(seed,'halle').s,site=siteCite(seed);
 const before=g.serialize(prefix),baseBag={...prefix.bag},baseBuildings=structuredClone(prefix.buildings);
 const terr=finish(structuredClone(prefix),'terrasses'),pier=finish(structuredClone(prefix),'ponton');
 assert.deepEqual(terr.bag,baseBag);assert.deepEqual(pier.bag,baseBag);assert.deepEqual(terr.buildings,baseBuildings);assert.deepEqual(pier.buildings,baseBuildings);
 const marked=p=>archipelagoSheet(p).marks.map(x=>x.label);
 const target=w(terr,{x:37,z:13.4*site.sign});
 console.log(JSON.stringify({seed,choice:[terr.cite,pier.cite],objectives:[g.objective(terr),g.objective(pier)],map:[marked(terr),marked(pier)],terrain:[g.constructionGround(terr,target.x,target.z),g.constructionGround(pier,target.x,target.z)],paidChoice:false}));
 // Matched synthetic finance for native local workshop transaction; no
 // invented player motion, terrain or award. Ordinary candidate on old route.
 const A=structuredClone(terr),B=structuredClone(pier);
 for(const s of [A,B])s.bag={bois:30,pierre:30,fibre:30,baies:0};
 paths(A,[[39,8.5*site.sign],[39,13.4*site.sign]]);
 const a=workshop(A,target);
 paths(B,[[39,8.5*site.sign],[36.8,8.5*site.sign],[36.8,3*site.sign]]);to(B,aiguillesService(seed).lever);
 paths(B,[[21,0],[19,0],[17,0],[10,0],[0,2]]);
 let found=null;
 for(const dx of [-2.5,-2,-1.5,0,1.5,2,2.5])for(const dz of [-2,-1,0,1,2]){const q={x:Math.round(B.player.x+dx),z:Math.round(B.player.z+dz)};if(g.dist(q,B.player)<=2.7&&g.canPlace(B,'etabli',q,0).ok&&!found)found=q;}
 assert.ok(found,'no ordinary native camp at route');const b=workshop(B,found);
 assert.deepEqual(a.paid,b.paid);assert.equal(a.cape,b.cape);
 console.log(JSON.stringify({seed,matchedFinance:true,terrace:a,ordinary:b,identicalWorkshopCostAndOutput:true}));
 const dock=structuredClone(pier);returnDock(dock);
 const foot=structuredClone(dock),boat=structuredClone(dock),t0=foot.t;
 walkHalle(foot);
 const t1=boat.t;assert.ok(agir(boat).ok);assert.ok(g.atSea(boat));
 for(const p of [{x:-39,z:0},{x:-39,z:-28},{x:49,z:-28},{x:49,z:13.3*site.sign},site.mouillage])steer(boat,w(boat,p));
 assert.match(agir(boat).why,/ponton de Duskvarn/);paths(boat,[[41,8.5*site.sign]]);to(boat,site.halle);
 assert.equal(g.serialize(g.restore(g.serialize(boat))),g.serialize(boat));assert.equal(g.serialize(g.restore(g.serialize(foot))),g.serialize(foot));
 console.log(JSON.stringify({seed,oldQuayToHalleFootSeconds:foot.t-t0,oldQuayToHallePontonSeconds:boat.t-t1,footHP:foot.player.hp,boatHP:boat.player.hp,footDied:foot.died,boatDied:boat.died,boatAtCite:boat.cite}));
 assert.equal(g.serialize(prefix),before,'same pre-finale source not mutated');
}
