import {test} from 'node:test';
import assert from 'node:assert/strict';
import {premierAccostage} from './defile-fixture.ts';
import {row} from './arpenteur-fixture.ts';
import {clochesSession,saveClochesSession,readClochesSession,interactClochesSession,clochesPassageDisponible} from '../src/cloches-session.ts';
import {atSea,boatPose,worldHeight,voyageStatus} from '../src/world.ts';
import {archipelagoSheet,atlasPoint} from '../src/carnet.ts';
for(const seed of [42,233])test('tour complet du Goulet, vraie navigation et reprise '+seed,()=>{
 const s=clochesSession(premierAccostage(seed)),b=s.world.chart.docks.shoal.berth,c=s.world.chart.centers.shoal;
 assert.ok(interactClochesSession(s).ok);
 const points=[{x:b.x-12,z:b.z},{x:b.x-12,z:c.z-34},{x:205,z:c.z-34},{x:205,z:c.z+43},{x:b.x-12,z:c.z+43},{x:b.x-12,z:b.z},b];
 for(const p of points){
   row(s,p);assert.ok(atSea(s.world));assert.equal(s.excursion,undefined);
   const v=boatPose(s.world);assert.equal(worldHeight(seed,v.x,v.z),0);
   const raw=saveClochesSession(s),r=readClochesSession(raw);
   assert.ok(r,'reprise de la vraie pose '+JSON.stringify(v));
   assert.equal(saveClochesSession(r),raw);
   assert.deepEqual(boatPose(r.world),v);
   const atlas=archipelagoSheet(r.world)!;
   assert.ok(atlas.width-atlasPoint(v).x>=6,'marqueur à l’intérieur de l’atlas');
 }
 assert.ok(interactClochesSession(s).ok);assert.equal(atSea(s.world),false);assert.equal(s.world.region,'shoal');
});

import {fixtureMurFerrure} from './fours-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {COASTAL_NAV_CAPABILITY,restore,serialize} from '../src/world.ts';
test('capacité uniquement dans la nouvelle bande, emballage v9 ferrage/craie et refus sans jeton',()=>{
 const s=readClochesSession(fixtureMurFerrure(42,true).raw)!;
 assert.ok(s.arpentage&&s.ferrage);const b=s.world.chart.docks.shoal.berth,c=s.world.chart.centers.shoal;
 marcher(s.world,s.world.chart.docks.shoal.land,1.3);
 assert.ok(interactClochesSession(s).ok);
 for(const p of [{x:b.x-12,z:b.z},{x:b.x-12,z:c.z-34},{x:205,z:c.z-34}])row(s,p);
 const raw=saveClochesSession(s),j=JSON.parse(raw);
 assert.equal(j.version,9);assert.ok(j.requires.includes(COASTAL_NAV_CAPABILITY));
 const r=readClochesSession(raw)!;assert.ok(r);assert.equal(saveClochesSession(r),raw);
 assert.deepEqual(r.ferrage,s.ferrage);assert.deepEqual(r.arpentage,s.arpentage);
 assert.equal(readClochesSession(JSON.stringify({...j,requires:j.requires.filter((p:string)=>p!==COASTAL_NAV_CAPABILITY)})),null);
 const w=JSON.parse(serialize(s.world));assert.equal(w.version,6);assert.equal(restore(JSON.stringify({...w,requires:[]})),null);
 // Move south outside east coast, then attempt direct penetration of its dry tip.
 row(s,{x:205,z:c.z});
 const before=boatPose(s.world);
 assert.throws(()=>row(s,{x:190,z:c.z}),/trajet bloqué/);
 const pose=boatPose(s.world);assert.ok(pose.x<before.x&&pose.x>190);assert.equal(worldHeight(42,pose.x,pose.z),0);
 // Seeking a coastline is not a request for the Cloches expedition.
 assert.equal(clochesPassageDisponible(s),false);assert.equal(s.excursion,undefined);
});
