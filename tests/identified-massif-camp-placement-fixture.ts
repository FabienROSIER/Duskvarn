/** Real native recorded Dent gate -> durable mounted Massif -> true Combe
 * harvest and a native camp replat. Canonical CPU witness uses real terrain
 * mesh raycast with real camera matrices, never a supplied world-point quote. */
import * as T from 'three';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createIdentifiedDentResume} from '../src/adventure-dent-preparation.ts';
import {createIdentifiedMassifPreparation} from '../src/adventure-massif-preparation.ts';
import * as R from '../src/adventure-massif-runtime.ts';
import {createIdentifiedMassifTravelPreparation} from '../src/adventure-massif-commands.ts';
import * as P from '../src/adventure-pair-store.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {readNativeMassifCampSave,saveExpedition} from '../src/expedition-save.ts';
import {nativeMassifPassage,nativeMassifDockTarget,poseNativeMassif,presentationNativeMassif} from '../src/expedition-massif.ts';
import {encodeIdentityEnvelope,proofOfOrdinary,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import type {CanonicalLabAssetKey} from '../src/canonical-lab-assets.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import {PairBoundary,U} from './identified-dent-mount-fixture.ts';
import {massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {catalogueDatabase} from '../src/adventure-storage.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {combeGeometry,reachNativeCombe} from '../src/expedition-massif-camp.ts';
import {pickMountainTerrain} from '../src/massif-camera-overview.ts';
const idle={steer:0,throttle:0};
export const campPlacementOptions={urls:massifFixtureUrls,timeout:12000};
const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
export async function actualCampPlacementReplat(options:{dentRaw?:string;ordinaryRaw?:string;gearUrls?:Partial<Record<CanonicalLabAssetKey,string|null>>;provider?:import('../src/expedition-j6-codec.ts').ExpeditionCodecProvider}={}){
 const db=new PairBoundary(),r=readNativeMassifCampSave(fixtures['42-sea']);assert.equal(r.kind,'composite');assert.ok('session'in r);
 assert.equal(options.dentRaw===undefined,options.ordinaryRaw===undefined);const raw=options.dentRaw??saveExpedition({...r.session,massif:undefined,massifCamp:undefined,massifChantier:undefined}),uuid=U[0],identity:Identity={adventureId:uuid,stage:'dent',stageId:stageIdFor(uuid,'dent'),parent:{relation:'dent',adventureId:uuid,stageId:stageIdFor(uuid,'ordinary'),evidence:options.ordinaryRaw?await proofOfOrdinary({raw:options.ordinaryRaw,backup:options.ordinaryRaw},'primary'):{kind:'ordinary-pair',digest:'a'.repeat(64),selected:'primary',revision:null}}};
 const provider=options.provider??(()=>({})),historical=await P.prepareIdentifiedDentGenesis(encodeIdentityEnvelope(identity,raw),'production',provider);assert.ok(historical);
 const dentDBName=catalogueDatabase('identified','dent','production')!,name=catalogueDatabase('identified','massif','production')!;db.putFixture(dentDBName,[historical]);
 const dent=P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(db.factory,'production','dent'),provider),massif=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,'production','massif'),provider);
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(options.gearUrls),camera=new T.OrthographicCamera(-12,12,8,-8,.1,176),rect={left:0,top:0,width:844,height:390};
 const host=createCanonicalAlpineHost({...rig,
  draw(...args:Parameters<typeof rig.draw>){const [,v]=args,y=v.height(v.player.x,v.player.z);camera.position.set(v.player.x,y+44,v.player.z+44);camera.lookAt(v.player.x,y+.39,v.player.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return rig.draw(...args);},
  campCamera:()=>({cameraId:camera.uuid,projection:camera.projectionMatrix.toArray(),inverse:camera.matrixWorldInverse.toArray(),width:rect.width,height:rect.height}),
  campHit:(x:number,y:number)=>{const terrain=rig.scene.getObjectByName('massif-terrain-layer');return terrain?pickMountainTerrain(terrain,camera,rect,x,y):null;}
 },{timeout:12000}),resume=createIdentifiedDentResume(dent,massif,host,{...campPlacementOptions,codec:provider});
 let m:R.MountedIdentifiedMassifOwner|undefined,initial:R.MountedIdentifiedMassifOwner|undefined,dOwner:any;
 const close=async()=>{await m?.abandon();await initial?.abandon();await dOwner?.abandon();resume.cancel();host.dispose();rig.dispose();shim.restore();};
 try{
  const open=await resume.open(historical,true);assert.equal(open.kind,'mounted');if(open.kind!=='mounted')throw Error('real Dent gate');dOwner=open.owner;assert.ok(nativeMassifPassage(dOwner.session));
  const prepare=createIdentifiedMassifPreparation(dOwner,campPlacementOptions).offer();assert.ok(prepare);try{const p=await prepare.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('target prep');const committed=await massif.deriveDent(p.ticket,p.prepared);assert.equal(committed.kind,'committed');if(committed.kind!=='committed')throw Error('genesis');const opened=await R.mountPreparedIdentifiedMassif(committed,p.ticket,p.prepared,campPlacementOptions);assert.equal(opened.kind,'mounted');if(opened.kind!=='mounted')throw Error('initial mount');initial=m=opened.owner;}finally{await prepare.cancel();}
  const site=massifIsland(m.session.cloches.world.seed,m.session.massif!.profile),q=site.dock.berth;let steps=0;
  for(let i=0;nativeMassifDockTarget(m.session)!=='massif'&&i<1400;i++){const p=poseNativeMassif(m.session),L=Math.hypot(q.x-p.x,q.z-p.z),delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));assert.ok(m.step(.25,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0}));assert.equal(m.session.cloches.world.died,0);steps++;}
  assert.equal(nativeMassifDockTarget(m.session),'massif');assert.ok(steps>0);const travel=createIdentifiedMassifTravelPreparation(m,campPlacementOptions).offer();assert.ok(travel);
  try{const p=await travel.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('travel prep');const ack=await m.repo.reviseMounted(p.ticket);assert.equal(ack.kind,'committed');if(ack.kind!=='committed')throw Error('travel CAS');const out=await R.mountCommittedMassifTravel(ack,p.ticket,p.prepared,campPlacementOptions);assert.equal(out.kind,'mounted');if(out.kind!=='mounted')throw Error('landing');m=out.owner;}finally{await travel.cancel();}
  assert.deepEqual(m.session.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);
  const w=m.session.cloches.world,v=()=>presentationNativeMassif(m!.session)!,combe=combeGeometry(site),shelter=site.shelters[2];
  const tick=(dt=.25,dir={x:0,z:0})=>{assert.ok(m!.step(dt,idle,dir));assert.equal(w.died,0);steps++;};
  const walk=(q:{x:number;z:number},gap=.045)=>{let stagnant=0;for(let i=0;i<2200;i++){const p=v().player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const a=Math.min(1,L/(4.7*.25));tick(.25,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const after=v().player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001)assert.ok(++stagnant<12,'actual walk blocked '+JSON.stringify({p,q}));else stagnant=0;}assert.fail('native waypoint '+JSON.stringify(q));};
  walk(shelter.approach);walk(shelter.center);for(let i=0;w.player.temp<96&&i<400;i++)tick();assert.ok(w.player.temp>=96);walk(shelter.approach);
  for(const p of [site.at(0,122),...site.west.slice(4).reverse(),combe.approaches[0],combe.center])walk(p);
  assert.deepEqual(w.bag,{bois:0,pierre:0,fibre:0,baies:0});
  for(let i=0;i<4;i++){const n=m.session.massifCamp!.nodes![i];walk(combe.center);walk(i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6},.04);assert.equal(reachNativeCombe(m.session)?.id,n.id);let acts=0;while(n.left){if(!m.gather(n.id).ok)tick();assert.ok(++acts<150);}}
  assert.deepEqual(w.bag,{bois:11,pierre:5,fibre:3,baies:0});walk(combe.center);walk(combe.approaches[0]);walk(site.west[4]);const target=site.west[4],stand={x:target.x+2.7,z:target.z};walk(stand);
  const aim=(owner:R.MountedIdentifiedMassifOwner,point:{x:number;z:number}=target)=>{const v=presentationNativeMassif(owner.session)!,p=new T.Vector3(point.x,v.height(point.x,point.z),point.z).project(camera);return {x:(p.x+1)/2*rect.width,y:(1-p.y)/2*rect.height};};
  const owner=m;return {db,dent,massif,dentDBName,name,historical,rig,host,m:owner,camera,rect,site,target,aim,steps,close};
 }catch(e){await close();throw e;}
}
