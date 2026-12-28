import assert from 'node:assert/strict';
import {actualCapeDentGate} from './identified-massif-cape-gate.ts';
import {actualCampPlacementReplat,campPlacementOptions as opts} from './identified-massif-camp-placement-fixture.ts';
import {createIdentifiedMassifRepairPreparation} from '../src/adventure-massif-repair-preparation.ts';
import {mountCommittedMassifRepair,type MountedIdentifiedMassifOwner} from '../src/adventure-massif-runtime.ts';
import {nativeChantierGeometry} from '../src/expedition-massif-camp.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {chantierMayUseBench} from '../src/ancien-chantier-geometry.ts';
import {stock} from '../src/world.ts';
import type {CanonicalLabAssetKey} from '../src/canonical-lab-assets.ts';
const idle={steer:0,throttle:0};
export async function actualCapeBench(gearUrls?:Partial<Record<CanonicalLabAssetKey,string|null>>,provider?:import('../src/expedition-j6-codec.ts').ExpeditionCodecProvider){
 const route=actualCapeDentGate(),f=await actualCampPlacementReplat({...route,gearUrls,provider});let m=f.m,steps=f.steps;
 try{
  assert.equal(stock(m.session.cloches.world).corde,2);assert.equal(stock(m.session.cloches.world).cape,false);assert.deepEqual(m.session.cloches.world.bag,{bois:11,pierre:5,fibre:3,baies:0});
  const site=f.site,shelter=site.shelters[2],g=nativeChantierGeometry(m.session)!,ramp=g.full.ramp!;
  const tick=(dt=.25,dir={x:0,z:0})=>{assert.ok(m.step(dt,idle,dir));assert.equal(m.session.cloches.world.died,0);steps++;};
  const walk=(q:{x:number;z:number},gap=.045,dt=.25)=>{let stagnant=0;for(let i=0;i<2200;i++){const p=presentationNativeMassif(m.session)!.player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const a=Math.min(1,L/(4.7*dt));tick(dt,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const after=presentationNativeMassif(m.session)!.player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001)assert.ok(++stagnant<12,'actual walk blocked '+JSON.stringify({p,q}));else stagnant=0;}assert.fail('native waypoint '+JSON.stringify(q));};
  for(const q of [site.west[4],site.west[5],site.west[6],site.at(0,122),shelter.approach,shelter.center])walk(q);
  for(let i=0;m.session.cloches.world.player.temp<96&&i<400;i++)tick();assert.ok(m.session.cloches.world.player.temp>=96);walk(shelter.approach);
  for(const q of [site.at(0,122),...site.west.slice(4).reverse()])walk(q);
  const detour=[{x:ramp.approach.x+3,z:ramp.approach.z+5},{x:ramp.approach.x+3,z:ramp.approach.z},ramp.approach,{x:ramp.inner.x,z:ramp.inner.z-.45}];for(const q of detour)walk(q,.035,.05);
  const offer=createIdentifiedMassifRepairPreparation(m,opts).offer();assert.ok(offer);
  try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('real repair prep');const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'committed');if(r.kind!=='committed')throw Error('real repair CAS');const out=await mountCommittedMassifRepair(r,p.ticket,p.prepared,opts);assert.equal(out.kind,'mounted');if(out.kind!=='mounted')throw Error('real repair cut');m=out.owner;}finally{await offer.cancel();}
  assert.equal(m.session.massifChantier?.phase,'restaure');assert.equal(m.session.cloches.world.bag.bois,8);walk({x:g.full.assise.x,z:g.full.assise.z-.5},.025,.05);assert.ok(chantierMayUseBench(presentationNativeMassif(m.session)!.site,g,presentationNativeMassif(m.session)!.player));
  return {...f,m,route,steps,async close(){await m.abandon();await f.close();}};
 }catch(e){await m.abandon();await f.close();throw e;}
}
