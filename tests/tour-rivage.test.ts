import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
import {row} from './arpenteur-fixture.ts';
import {clochesSession,saveClochesSession,readClochesSession,interactClochesSession} from '../src/cloches-session.ts';
import {HOME_COASTAL_CAPABILITY,atSea,boatPose,worldHeight,radiusAt} from '../src/world.ts';
import {archipelagoSheet,atlasPoint} from '../src/carnet.ts';
for(const seed of [42,233])test('tour Rivage par des points côtiers réels, reprise à l’ouest et retour '+seed,()=>{
 const w=matinSansHache(seed),s=clochesSession(w),b=w.chart.docks.home.berth;
 marcher(w,bouche(w),.52);marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);
 assert.ok(interactClochesSession(s).ok);
 const a0=Math.atan2(b.z,b.x);
 const ring=Array.from({length:36},(_,i)=>{const a=a0+(seed===42?1:-1)*i*Math.PI/18;const r=radiusAt(seed,a)+5;return {x:r*Math.cos(a),z:r*Math.sin(a)};});
 const westIndex=ring.reduce((index,p,i)=>p.x<ring[index].x?i:index,0);
 ring.splice(westIndex+1,0,{x:-79,z:0},ring[westIndex]);
 for(const p of [...ring,b]){
  row(s,p);assert.equal(s.excursion,undefined);assert.ok(atSea(s.world));const v=boatPose(w);
  assert.equal(worldHeight(seed,v.x,v.z),0);
  const raw=saveClochesSession(s),r=readClochesSession(raw);assert.ok(r);assert.equal(saveClochesSession(r),raw);assert.deepEqual(boatPose(r.world),v);
  const atlas=archipelagoSheet(w)!,mark=atlasPoint(v);assert.ok(mark.x>=(atlas.left??0)+6&&mark.y>=6&&mark.x<=(atlas.left??0)+atlas.width-6&&mark.y<=atlas.height-6);
  if(p.x===-79){
    assert.equal(JSON.parse(raw).requires[0],HOME_COASTAL_CAPABILITY);assert.equal(atlas.left,-8);
    const j=JSON.parse(raw);delete j.requires;assert.equal(readClochesSession(JSON.stringify(j)),null);
  }
 }
 assert.ok(interactClochesSession(s).ok);assert.equal(atSea(w),false);assert.equal(w.region,'home');assert.equal(w.died,0);
});
