import assert from 'node:assert/strict';
import {actualMassifDockGate} from './identified-massif-travel-fixture.ts';
import {massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {createIdentifiedMassifTravelPreparation} from '../src/adventure-massif-commands.ts';
import {mountCommittedMassifTravel,type MountedIdentifiedMassifOwner} from '../src/adventure-massif-runtime.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {combeGeometry,nativeChantierGeometry,reachNativeCombe,previewNativeChantierRepair} from '../src/expedition-massif-camp.ts';
export const repairFixtureOptions={urls:massifFixtureUrls,timeout:12000};
const opts=repairFixtureOptions,idle={steer:0,throttle:0};
function walk(m:MountedIdentifiedMassifOwner,q:{x:number;z:number},gap=.045,dt=.25){
 let stagnant=0;for(let i=0;i<2200;i++){const p=presentationNativeMassif(m.session)!.player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;
 const a=Math.min(1,L/(4.7*dt));assert.ok(m.step(dt,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a}),'actual mounted walk');assert.equal(m.session.cloches.world.died,0);
 const after=presentationNativeMassif(m.session)!.player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001)assert.ok(++stagnant<12,'actual walk blocked '+JSON.stringify({p,q}));else stagnant=0;}
 assert.fail('actual walk endpoint '+JSON.stringify(q));
}
export async function actualRepairRamp(options?:Parameters<typeof actualMassifDockGate>[0]){
 const f=await actualMassifDockGate(options);let m=f.m;const dock=createIdentifiedMassifTravelPreparation(m,opts).offer();assert.ok(dock);
 try{const p=await dock.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('prepare');const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'committed');if(r.kind!=='committed')throw Error('commit');
 const mounted=await mountCommittedMassifTravel(r,p.ticket,p.prepared,opts);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')throw Error('mount');m=mounted.owner;await dock.cancel();
 const w=m.session.cloches.world,site=massifIsland(w.seed,m.session.massif!.profile),shelter=site.shelters[2],combe=combeGeometry(site),g=nativeChantierGeometry(m.session)!,ramp=g.full.ramp!;
 const warm=()=>{walk(m,shelter.approach);walk(m,shelter.center);for(let i=0;w.player.temp<96&&i<400;i++){assert.ok(m.step(.25,idle));assert.equal(w.died,0);}assert.ok(w.player.temp>=96);walk(m,shelter.approach);};
 warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse(),combe.approaches[0],combe.center])walk(m,q);
 const node=m.session.massifCamp!.nodes![0];walk(m,{x:node.x+1.6,z:node.z});assert.equal(reachNativeCombe(m.session)?.id,node.id);assert.equal(w.bag.bois,0);
 for(let i=0;w.bag.bois<3&&i<150;i++){if(!m.gather(node.id).ok)assert.ok(m.step(.25,idle));}
 assert.equal(w.bag.bois,3);assert.equal(node.left,3);
 for(const q of [combe.center,combe.approaches[0],site.west[4],site.west[5],site.west[6],site.at(0,122)])walk(m,q);
 warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse()])walk(m,q);
 const detour=[{x:ramp.approach.x+3,z:ramp.approach.z+5},{x:ramp.approach.x+3,z:ramp.approach.z},ramp.approach,{x:ramp.inner.x,z:ramp.inner.z-.45}];
 for(const q of detour)walk(m,q,.035,.05);
 const quote=previewNativeChantierRepair(m.session);assert.ok(quote.ok);assert.equal(quote.cost,3);assert.equal(w.died,0);
 return {...f,m,w,quote,async close(){await dock.cancel();await m.abandon();await f.close();}};
 }catch(e){await dock.cancel();await m.abandon();await f.close();throw e;}
}
