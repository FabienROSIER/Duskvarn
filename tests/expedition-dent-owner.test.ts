import {test} from 'node:test';import {handoffDentOwner,resumeDentOwner} from '../src/expedition-dent-owner.ts';import {makeDentScene} from '../src/dent-render-lab.ts';import {makeDentBlender} from '../src/dent-blender.ts';import {poseNativeDent} from '../src/expedition-dent.ts';import {mountExpeditionForApp} from '../src/expedition-app-mount.ts';import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import {makeExpeditionRepository,readExpeditionCopies,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-store.ts';
import {makeDentLabRepository,readDentLabCopies} from '../src/expedition-dent-store.ts';
import {readExpeditionSave,readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';
import {dist} from '../src/world.ts';
const f=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
function db(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),fail=false,hook:(()=>void)|undefined;
 return {force(r:ExpeditionRecord){sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);},fail(){fail=true;},beforeWrite(cb:()=>void){hook=cb;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const work=tail.then(async()=>{if(write&&hook){const h=hook;hook=undefined;h();}sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});if(write&&fail){fail=false;throw Error('SQL rollback');}sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=work.then(()=>{},()=>{});return work;}};
}
function gate(s:ExpeditionSession){const w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
 }
 assert.ok(nativeDentPassage(s));return saveExpedition(s);
}
const key='duskvarn-v1-1';
function oldAtGate(){const r=readExpeditionSave(f.backup);assert.ok(r.kind==='legacy');const raw=gate(r.session),observed={raw,backup:f.backup},m=new Map([[key,raw],[key+'-backup',f.backup]]);return {observed,m,source:{getItem:(k:string)=>m.get(k)??null}};}
function legacySource(){
 const x=oldAtGate(),r=readExpeditionSave(x.observed.raw);assert.ok(r.kind==='legacy');
 let leaves=0;return {...x,sourceSpec:{kind:'legacy' as const,session:r.session,origin:'1',source:x.source,observed:x.observed,selected:'primary' as 'primary'|'backup',leave:async()=>{leaves++;return true;}},leaves:()=>leaves};
}
const options=()=>({id:'dent-a',explicit:true,current:()=>true,locked:()=>true,ensureModels:async()=>true});
// Real GLB geometry/loader; image bitmap decoding shim identical to DA CPU test, browser proof separate.
const bytes=readFileSync(new URL('../art/dent-blanche/dent-blanche.glb',import.meta.url));
async function actual(){
 const g=globalThis as any,old={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.createImageBitmap=async()=>({width:512,height:512});g.ProgressEvent??=class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}};
 try{return await makeDentBlender('data:model/gltf-binary;base64,'+bytes.toString('base64'));}finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete g[k];else g[k]=v;}}
}
const ownerOptions=()=>({id:'dent-a',explicit:true,current:()=>true,locked:()=>true});
const idle={steer:0,throttle:0};
test('actual scene request/status required for handoff; wrong seed/load refusal and ticket disposal never activate',async()=>{
 for(const cause of ['wrong-seed','refused','disposed'] as const){
  const x=legacySource(),store=makeDentLabRepository(db()),seed=x.sourceSpec.session.cloches.world.seed;
  let scene:ReturnType<typeof makeDentScene>;
  scene=makeDentScene(cause==='wrong-seed'?seed+1:seed,{load:async()=>{if(cause==='refused')throw Error('GLB refused');const a=await actual();if(cause==='disposed')scene.dispose();return a;}});
  const result=await handoffDentOwner(x.sourceSpec,store,ownerOptions(),scene);
  assert.equal(result.kind,'refused');assert.equal(await store.get('dent-a'),null);assert.equal(x.leaves(),0);scene.dispose();
 }
 const x=legacySource(),repo=makeDentLabRepository(db()),scene=makeDentScene(x.sourceSpec.session.cloches.world.seed,{load:actual});
 const result=await handoffDentOwner(x.sourceSpec,repo,ownerOptions(),scene);
 assert.equal(result.kind,'ready');assert.equal(scene.status().model,'blender');assert.equal(x.leaves(),1);assert.deepEqual([...x.m.values()],[x.observed.raw,x.observed.backup]);
 if(result.kind!=='ready')throw Error('owner not ready');
 const t=result.owner.session.cloches.world.t;result.owner.frame(.25,idle);assert.equal(result.owner.session.cloches.world.t,t+.25);assert.ok(await result.owner.leave());scene.dispose();
});
test('Dent owner queues exact snapshots, leave blocks further frames/actions and CAS conflict stops clock',async()=>{
 const x=legacySource(),d=db(),repo=makeDentLabRepository(d),scene=makeDentScene(x.sourceSpec.session.cloches.world.seed,{load:actual});
 const mounted=await handoffDentOwner(x.sourceSpec,repo,ownerOptions(),scene);assert.equal(mounted.kind,'ready');if(mounted.kind!=='ready')throw Error('mount');
 const o=mounted.owner,initial=o.acknowledged(),t=o.session.cloches.world.t;
 o.frame(.25,{steer:1,throttle:.7});const a=saveExpedition(o.session),first=o.save();
 o.frame(.25,{steer:-1,throttle:.7});const b=saveExpedition(o.session),second=o.save();
 assert.ok(await first);assert.ok(await second);const saved=(await repo.get(initial.id))!;assert.equal(saved.revision,3);assert.equal(saved.primary,b);assert.equal(saved.backup,a);assert.equal(o.session.cloches.world.t,t+.5);
 o.frame(.25,idle);const c=saveExpedition(o.session),leave=o.leave();o.frame(.25,idle);assert.equal(o.action().ok,false);assert.equal(saveExpedition(o.session),c);
 assert.ok(await leave);assert.equal(await o.save(),false);assert.equal((await repo.get(initial.id))!.primary,c);assert.equal((await repo.get(initial.id))!.backup,b);
 const resumed=await resumeDentOwner((await repo.get(initial.id))!,repo,true,()=>true,()=>true,scene);assert.ok(resumed);
 const durable=resumed.acknowledged(),r=readNativeDentSave(durable.primary);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.25,{steer:-1,throttle:.8});const winner=await repo.save(durable,saveExpedition(r.session));
 resumed.frame(.25,{steer:1,throttle:.9});assert.equal(await resumed.save(),false);const stopped=saveExpedition(resumed.session);resumed.frame(.25,idle);assert.equal(saveExpedition(resumed.session),stopped);assert.equal(await resumed.leave(),false);assert.deepEqual(await repo.get(initial.id),winner);scene.dispose();
});
test('explicit prior Dent resume with refused model still allows real quay embark, no new derive and no default reader',async()=>{
 const x=legacySource(),repo=makeDentLabRepository(db()),row=await repo.deriveLegacy('dent-a','1',x.source,x.observed,'primary',true,()=>true);
 const scene=makeDentScene(x.sourceSpec.session.cloches.world.seed,{load:async()=>{throw Error('refused');}});
 assert.equal(await resumeDentOwner(row,repo,false,()=>true,()=>true,scene),null);
 assert.equal(await resumeDentOwner(row,repo,true,()=>false,()=>true,scene),null);
 assert.equal(await resumeDentOwner(row,repo,true,()=>true,()=>false,scene),null);
 const owner=await resumeDentOwner(row,repo,true,()=>true,()=>true,scene);assert.ok(owner);assert.equal(scene.status().model,'indisponible');
 const site=dentIsland(owner.session.cloches.world.seed),q=site.dock.berth;
 let reached=false;for(let i=0;i<18000;i++){const p=poseNativeDent(owner.session),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));owner.frame(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}
 assert.ok(reached);assert.ok(owner.action().ok);assert.equal(owner.session.dent?.trip?.nav.mode,'moored');assert.ok(owner.action().ok);assert.equal(owner.session.dent?.trip?.nav.mode,'sailing');
 assert.ok(await owner.leave());const saved=(await repo.get(row.id))!;assert.equal(saved.revision,2);assert.equal(saved.backup,row.primary);assert.equal(readExpeditionSave(saved.primary).kind,'future');assert.equal((await readExpeditionCopies(saved)).kind,'preserve');assert.deepEqual([...x.m.values()],[x.observed.raw,x.observed.backup]);scene.dispose();
});
test('post-commit real scene disposal yields created without owner; failed save/leave retains pair and freezes frame',async()=>{
 const x=legacySource(),d=db(),scene=makeDentScene(x.sourceSpec.session.cloches.world.seed,{load:actual});
 const hooked=makeDentLabRepository({run:async(w,fn)=>{const r=await d.run(w,fn);if(w)scene.dispose();return r;}});
 const result=await handoffDentOwner(x.sourceSpec,hooked,ownerOptions(),scene);
 assert.equal(result.kind,'created');assert.equal('owner' in result,false);assert.equal(x.leaves(),0);
 const durable=(await hooked.get('dent-a'))!;assert.ok(durable);assert.equal((await readDentLabCopies(durable)).kind,'stable');
 const repo=makeDentLabRepository(d),nextScene=makeDentScene(x.sourceSpec.session.cloches.world.seed,{load:actual});
 const o=await resumeDentOwner(durable,repo,true,()=>true,()=>true,nextScene);assert.ok(o);
 o.frame(.25,idle);d.fail();assert.equal(await o.leave(),false);assert.equal(o.conflict(),true);assert.deepEqual(await repo.get(durable.id),durable);
 const raw=saveExpedition(o.session);o.frame(.25,idle);assert.equal(saveExpedition(o.session),raw);assert.equal(await o.save(),false);nextScene.dispose();
});
