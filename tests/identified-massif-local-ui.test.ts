import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {actualRepairRamp,repairFixtureOptions} from './identified-massif-repair-fixture.ts';
import {actualCampPlacementReplat,campPlacementOptions} from './identified-massif-camp-placement-fixture.ts';
import {createIdentifiedAlpineController} from '../src/identified-alpine-controller.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {catalogueDatabase} from '../src/adventure-storage.ts';
import {nativeCampGeometry} from '../src/expedition-massif-camp.ts';
const idle={steer:0,throttle:0};
async function controller(f:Awaited<ReturnType<typeof actualCampPlacementReplat>>|Awaited<ReturnType<typeof actualRepairRamp>>,opts=campPlacementOptions){
 // The native fixture reaches the real location and pays no local cost. Its
 // actual final save/close is the only handoff, through the real catalogue.
 const closed=await f.m.close();assert.equal(closed.kind,'closed');let locked=false;
 const app=createIdentifiedAlpineController({ordinary:()=>null,dentRepo:f.dent,massifRepo:f.massif,host:async()=>f.host,title:()=>true,beginTitleLock:()=>{if(locked)return false;locked=true;return true;},endTitleLock:()=>{locked=false;},returnToTitle:()=>{},j6Enabled:false,viewAngle:()=>0,turn:()=>{},zoom:delta=>{if('camera' in f){f.camera.zoom+=delta*.1;f.camera.updateProjectionMatrix();}},...opts});
 const entry=(await app.refreshRows()).find(e=>e.kind==='massif'&&e.resume);assert.ok(entry?.resume,'native Massif title row');assert.ok(await app.resume(entry.resume),app.snapshot().notice);return app;
}
test('identified field repair asks native price and confirmed action alone performs one actual durable mounted repair',async()=>{const f=await actualRepairRamp();let app:Awaited<ReturnType<typeof controller>>|undefined;try{
 app=await controller(f,repairFixtureOptions);const s=app.snapshot().session!,row=app.snapshot().row!,clock=s.cloches.world.t,origin=f.db.names.get(f.dentDBName)!.rows[0],name=catalogueDatabase('identified','massif',f.massif.profile)!,writes=f.db.writes.length;
 assert.equal(s.cloches.world.bag.bois,3);assert.equal(s.massifChantier?.phase,'ruine');assert.deepEqual(app.actionState().repair,{ok:true,cost:3,why:'Trois planches à réparer.'},'native actionable price must be shown');
 assert.equal(await app.repair(false),false);assert.equal(f.db.writes.length,writes);assert.equal(s.cloches.world.bag.bois,3);
 assert.ok(await app.repair(true),app.snapshot().notice);const after=app.snapshot();assert.equal(after.phase,'active');assert.equal(after.session?.massifChantier?.phase,'restaure');assert.equal(after.session?.cloches.world.bag.bois,0);assert.equal(after.session?.cloches.world.t,clock);assert.equal(after.row?.revision,row.revision+1);
 assert.deepEqual(f.db.writes.slice(writes),[name]);assert.ok(sameIdentifiedPair(f.db.names.get(name)!.rows[0],after.row));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],origin));assert.equal(await app.repair(true),false);assert.equal(f.db.writes.length,writes+1);assert.equal(app.actionState().repair,null);
 }finally{await app?.abandon();await f.close();}});

test('identified field exact canonical quote, explicit confirmation, stale refusal and paid toit/foyer cuts',async()=>{const f=await actualCampPlacementReplat();let app:Awaited<ReturnType<typeof controller>>|undefined;try{
 app=await controller(f);const s=app.snapshot().session!,row=app.snapshot().row!,origin=f.db.names.get(f.dentDBName)!.rows[0],writes=f.db.writes.length;
 assert.deepEqual(s.cloches.world.bag,{bois:11,pierre:5,fibre:3,baies:0});assert.equal(app.actionState().camp?.toit,true,'native camp actions must be offered on foot');
 const aim=()=>{const v=presentationNativeMassif(app!.snapshot().session!)!,p=new T.Vector3(f.target.x,v.height(f.target.x,f.target.z),f.target.z).project(f.camera);return {x:(p.x+1)/2*f.rect.width,y:(1-p.y)/2*f.rect.height};};
 const quote=(kind:'toit'|'feu',angle=0)=>{const a=aim(),r=app!.quoteCamp(kind,a.x,a.y,angle);assert.ok(r.ok,r.why);if(!r.ok)throw Error('real native quote');return r.quote;};
 const q=quote('toit',Math.PI/4);assert.deepEqual(q.cost,{bois:4,pierre:0,fibre:3});assert.equal(await app.placeCamp({...q},true),false);assert.equal(await app.placeCamp(q,false),false);assert.equal(f.db.writes.length,writes);assert.ok(app.campQuoteCurrent(q));
 assert.ok(app.step(.25,idle));assert.equal(app.campQuoteCurrent(q),false);assert.equal(await app.placeCamp(q,true),false);assert.equal(f.db.writes.length,writes);
 const q2=quote('toit',Math.PI/4);app.pause();assert.equal(app.campQuoteCurrent(q2),false);app.pause();assert.equal(await app.placeCamp(q2,true),false);
 const q3=quote('toit',Math.PI/4);app.cancelCamp();assert.equal(app.campQuoteCurrent(q3),false);assert.equal(await app.placeCamp(q3,true),false);
 const cameraQuote=quote('toit',Math.PI/4),cameraTime=app.snapshot().session!.cloches.world.t;assert.ok(app.refreshCampCamera('cam-in'),'real camera refresh without stepping');assert.equal(app.snapshot().session!.cloches.world.t,cameraTime);assert.equal(app.campQuoteCurrent(cameraQuote),false);assert.equal(await app.placeCamp(cameraQuote,true),false);assert.equal(f.db.writes.length,writes);
 const ready=quote('toit',Math.PI/4),t=app.snapshot().session!.cloches.world.t;assert.ok(await app.placeCamp(ready,true),app.snapshot().notice);assert.equal(app.snapshot().session!.cloches.world.t,t);assert.equal(app.snapshot().row!.revision,row.revision+1);assert.equal(app.actionState().camp?.toit,false);assert.equal(nativeCampGeometry(app.snapshot().session!)?.roof?.a,Math.PI/4);assert.ok(f.rig.scene.getObjectByName('massif-camp-cloth'));
 assert.equal(await app.placeCamp(ready,true),false);const hearth=quote('feu');assert.ok(await app.placeCamp(hearth,true),app.snapshot().notice);const end=app.snapshot();assert.equal(end.row!.revision,row.revision+2);assert.deepEqual(end.session!.cloches.world.bag,{bois:4,pierre:2,fibre:0,baies:0});assert.equal(end.session!.cloches.world.player.hp,100);assert.ok(f.rig.scene.getObjectByName('massif-hearth'));
 assert.deepEqual(f.db.writes.slice(writes),[f.name,f.name]);assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],end.row));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],origin));
 }finally{await app?.abandon();await f.close();}});

test('identified repair UI pagehide during actual pre-put transaction terminates exact owner without new payment',async()=>{const f=await actualRepairRamp();let app:Awaited<ReturnType<typeof controller>>|undefined;try{
 app=await controller(f,repairFixtureOptions);const name=catalogueDatabase('identified','massif',f.massif.profile)!,row=app.snapshot().row!,parent=f.db.names.get(f.dentDBName)!.rows[0],writes=f.db.writes.length;let hidden=false;
 f.db.beforeWriteTransaction=n=>{if(n===name&&!hidden){hidden=true;app!.pagehide();}};
 assert.equal(await app.repair(true),false);assert.ok(hidden,'real write boundary');assert.equal(app.snapshot().phase,'disposed');assert.equal(f.db.writes.length,writes);assert.ok(sameIdentifiedPair(f.db.names.get(name)!.rows[0],row));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],parent));assert.equal(f.rig.scene.children.length,2,'actual mounted stage detached');
 }finally{await app?.abandon();await f.close();}});
