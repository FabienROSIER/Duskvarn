import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Mesh,Vector3,Raycaster} from 'three';
import {dentIsland} from '../src/dent-terrain.ts';
import {makeDentBlender,selectDent} from '../src/dent-blender.ts';
import {makeDentScene,dentMarkerPoint,DENT_TERRAIN_BUDGET} from '../src/dent-render-lab.ts';
import {dentAssetBarrier,guardedDentFrame,guardedDentAction} from '../src/dent-render-guard.ts';
import {expeditionSession,stepExpeditionSession} from '../src/expedition-session.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {newWorld} from '../src/world.ts';
const bytes=readFileSync(new URL('../art/dent-blanche/dent-blanche.glb',import.meta.url)),url='data:model/gltf-binary;base64,'+bytes.toString('base64');
async function actual(){
 const g=globalThis as any,old={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.createImageBitmap=async()=>({width:512,height:512});g.ProgressEvent??=class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}};
 try{return await makeDentBlender(url);}finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete g[k];else g[k]=v;}}
}
const meshes=(o:any)=>{const m:Mesh[]=[];o.traverse((v:any)=>{if(v instanceof Mesh)m.push(v);});return m;};
const idle={steer:0,throttle:0};
test('exact GLB Dent original; no false mesh, native surface and real vertices in protected footprint',async()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'539c4a2061c7f727e89cc549b755529fdcbd9dc5a2bca1bf1d67411b489aaaa9');
 for(const seed of [42,317]){
  const site=dentIsland(seed),asset=await actual(),source=asset.parts.wall.geometry.getAttribute('position').array.slice();
  assert.equal(selectDent(asset.scene)?.marker,asset.parts.marker);const scene=makeDentScene(seed,{load:async()=>asset});
  assert.equal(scene.status().model,'attente');assert.deepEqual(meshes(scene.group).map(m=>m.name),['dent-relief-native']);
  const relief=meshes(scene.group)[0],p=relief.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-site.height({x:p.getX(i),z:p.getZ(i)}))<.00004);
  assert.ok(relief.geometry.index!.count/3<=DENT_TERRAIN_BUDGET);
  let deviation=0;for(let i=0;i<36;i++)for(let j=1;j<=20;j++){const a=i*Math.PI/18+.037,k=j/21,x=site.center.x+site.rx*k*Math.cos(a),z=site.center.z+site.rz*k*Math.sin(a);const hit=new Raycaster(new Vector3(x,40,z),new Vector3(0,-1,0)).intersectObject(relief)[0];assert.ok(hit);deviation=Math.max(deviation,Math.abs(hit.point.y-site.height({x,z})));}
  assert.ok(deviation<.12);
  await scene.request();assert.equal(scene.status().model,'blender');
  scene.sync(site.shelter.center,true,false); // covered, not seen: marker hidden
  const walls=meshes(scene.group).filter(m=>m.name.startsWith('dent-wall-'));assert.equal(walls.length,3);
  for(const [i,m] of walls.entries()){
   const w=site.shelter.walls[i],p=m.geometry.getAttribute('position');
   for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);assert.ok(Math.abs(x-w.x)<=w.hx+2e-5&&Math.abs(z-w.z)<=w.hz+2e-5);assert.equal(site.standable({x,z}),false);assert.ok(y>=site.height({x,z})-3e-5&&y<=site.shelter.roofY+2e-5);}
  }
  assert.deepEqual(asset.parts.wall.geometry.getAttribute('position').array,source);
  const roof=scene.group.getObjectByName('dent-roof')!;assert.equal(roof.visible,false);scene.sync(site.dock.land,false,true);assert.equal(roof.visible,true);
  const mark=scene.group.getObjectByName('dent-amer')!;assert.equal(mark.visible,true);assert.deepEqual(mark.position.toArray(),[dentMarkerPoint(site)!.x,dentMarkerPoint(site)!.y,dentMarkerPoint(site)!.z]);
  const count=meshes(scene.group).reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3,0);assert.ok(count<=10000);
  scene.dispose();assert.equal(scene.status().model,'indisponible');assert.equal(meshes(scene.group).length,0);
 }
});
test('delay/retry distinct URL; old response cannot mount and is disposed; refusal stays relief only',async()=>{
 let lateResolve:(a:any)=>void=()=>{};const calls:string[]=[],late=await actual(),real=await actual();let dropped=0;
 const load=(u:string)=>{calls.push(u);if(calls.length===1)return new Promise<any>(r=>lateResolve=r);return Promise.resolve(real);};
 const scene=makeDentScene(42,{load,timeout:5,url:'https://example.test/dent.glb'});
 await scene.request();assert.equal(scene.status().model,'indisponible');assert.equal(meshes(scene.group).length,1);
 await scene.request(true);assert.equal(scene.status().model,'blender');assert.equal(new URL(calls[1]).searchParams.get('retry'),'2');const old=late.dispose;lateResolve({...late,dispose(){dropped++;old();}});
 await new Promise(r=>setTimeout(r,1));assert.equal(dropped,1);assert.equal(scene.status().model,'blender');assert.equal(meshes(scene.group).length,6);
 scene.dispose();
});
test('local guard freezes exact state only before native refuge; quay return and outside Dent not blocked',()=>{
 const s=expeditionSession(clochesSession(newWorld(42))),site=dentIsland(42),bad={seed:42,model:'indisponible' as const};
 s.dent={seen:true,trip:{nav:{version:1,mode:'moored',dock:'shoal'},foot:site.shelter.approach,wind:'east'}};
 const raw=JSON.stringify(s);assert.equal(dentAssetBarrier(s,bad),true);assert.equal(guardedDentAction(s,bad).ok,false);guardedDentFrame(s,bad,.25,idle,{x:0,z:-1});assert.equal(JSON.stringify(s),raw);
 s.dent.trip!.foot=site.dock.land;assert.equal(dentAssetBarrier(s,bad),false);assert.equal(guardedDentAction(s,bad).ok,true);assert.equal(s.dent.trip!.nav.mode,'sailing');
 assert.equal(dentAssetBarrier(s,bad),false);delete s.dent.trip;assert.equal(dentAssetBarrier(s,bad),false);
 const before=s.cloches.world.t;guardedDentFrame(s,bad,.25,idle);assert.ok(s.cloches.world.t>before);
});

test('guard is crossed before collision even at max native dt, and an old local position is frozen until exact seed ready',()=>{
 for(const seed of [42,317]){
  const s=expeditionSession(clochesSession(newWorld(seed))),site=dentIsland(seed),c=site.shelter.center;
  let p:{x:number;z:number}|undefined;
  for(let i=0;i<72&&!p;i++){const a=i*Math.PI/36,from={x:c.x+7.1*Math.cos(a),z:c.z+7.1*Math.sin(a)},to={x:c.x+6.02*Math.cos(a),z:c.z+6.02*Math.sin(a)};if(site.standable(from)&&site.standable(to))p=from;}
  assert.ok(p);s.dent={seen:true,trip:{nav:{version:1,mode:'moored',dock:'shoal'},foot:p,wind:'east'}};
  const loading={seed,model:'chargement' as const};assert.equal(dentAssetBarrier(s,loading),false);
  const t=s.cloches.world.t;guardedDentFrame(s,loading,.25,idle,{x:(c.x-p.x)/7.1,z:(c.z-p.z)/7.1});
  const q=s.dent.trip!.foot!,distance=Math.hypot(q.x-c.x,q.z-c.z);assert.ok(distance<=7&&distance>=7.1-4.7*.25-1e-8&&distance>3);assert.ok(Math.abs(s.cloches.world.t-t-.25)<1e-9);
  const raw=JSON.stringify(s);assert.equal(dentAssetBarrier(s,{seed:seed+1,model:'blender'}),true);
  guardedDentFrame(s,loading,2,idle,{x:(c.x-q.x)/distance,z:(c.z-q.z)/distance});assert.equal(JSON.stringify(s),raw);
  guardedDentFrame(s,{seed,model:'blender'},.25,idle);assert.ok(Math.abs(s.cloches.world.t-t-.5)<1e-9);
 }
});

test('explicit refusal never invents shelter, invalid atlas rejects, disposed pending never mounts',async()=>{
 const bad=await actual(),uv=bad.parts.wall.geometry.getAttribute('uv');uv.setX(0,2);assert.equal(selectDent(bad.scene),null);bad.dispose();
 const scene=makeDentScene(42,{load:async()=>{throw Error('refus');}});await scene.request();assert.equal(scene.status().model,'indisponible');assert.equal(meshes(scene.group).length,1);scene.dispose();
 const late=await actual(),dropped={count:0};let release:(a:any)=>void=()=>{};
 const s=makeDentScene(42,{load:()=>new Promise(r=>release=r),timeout:100});const wait=s.request();await Promise.resolve();s.dispose();release({...late,dispose(){dropped.count++;late.dispose();}});await wait;assert.equal(dropped.count,1);assert.equal(meshes(s.group).length,0);
});

test('real Goulet→Dent→Goulet with transport unavailable: native quay embark/return remains possible',async()=>{
 const {premierAccostage}=await import('./defile-fixture.ts'),{saveClochesSession,poseClochesSession,interactClochesSession}=await import('../src/cloches-session.ts'),
 {readExpeditionSave,deriveDentCopy,saveExpedition,readNativeDentSave}=await import('../src/expedition-save.ts'),{poseNativeDent,nativeDentPassage}=await import('../src/expedition-dent.ts');
 const r=readExpeditionSave(saveClochesSession(clochesSession(premierAccostage(317))));assert.ok(r.kind==='legacy');let s=r.session;
 const site=dentIsland(317),dock=s.cloches.world.chart.docks.shoal,absent={seed:317,model:'indisponible' as const};
 assert.ok(interactClochesSession(s.cloches).ok);
 function row(q:{x:number;z:number}){
  for(let i=0;i<18000;i++){const p=s.dent?.trip?poseNativeDent(s):poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));guardedDentFrame(s,absent,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}
  assert.fail('native return blocked');
 }
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:site.center.x,z:-30}])row(q);
 assert.ok(nativeDentPassage(s));const copy=deriveDentCopy(saveExpedition(s),true);assert.ok(copy.ok);s=copy.session;
 row(site.dock.berth);assert.ok(guardedDentAction(s,absent).ok);assert.ok(s.dent?.seen);assert.deepEqual(s.dent?.trip?.foot,site.dock.land);
 const raw=saveExpedition(s),loaded=readNativeDentSave(raw);assert.ok(loaded.kind==='composite');s=loaded.session;assert.equal(saveExpedition(s),raw);
 assert.ok(guardedDentAction(s,absent).ok);
 for(const q of [{x:site.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);
 assert.ok(guardedDentAction(s,absent).ok);assert.equal(s.dent?.trip,undefined);assert.equal(s.cloches.world.region,'shoal');assert.equal(s.cloches.world.died,0);
});
