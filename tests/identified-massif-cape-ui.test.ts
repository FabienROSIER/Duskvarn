import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualCapeBench} from './identified-massif-cape-fixture.ts';
import {createIdentifiedAlpineController} from '../src/identified-alpine-controller.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
import {massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {stock} from '../src/world.ts';
const idle={steer:0,throttle:0};
test('identified field Cape requires exact real bench quote and confirmation, one durable debit and real mounted gear',async()=>{const f=await actualCapeBench();let app:ReturnType<typeof createIdentifiedAlpineController>|undefined;try{
 const closed=await f.m.close();assert.equal(closed.kind,'closed');let locked=false;
 app=createIdentifiedAlpineController({ordinary:()=>null,dentRepo:f.dent,massifRepo:f.massif,host:async()=>f.host,title:()=>true,beginTitleLock:()=>{if(locked)return false;locked=true;return true;},endTitleLock:()=>{locked=false;},returnToTitle:()=>{},j6Enabled:false,viewAngle:()=>0,turn:()=>{},zoom:()=>{},urls:massifFixtureUrls,timeout:12000});
 const entry=(await app.refreshRows()).find(e=>e.kind==='massif'&&e.resume);assert.ok(entry?.resume);assert.ok(await app.resume(entry.resume),app.snapshot().notice);
 const s=app.snapshot().session!,row=app.snapshot().row!,w=s.cloches.world,history=f.historical,writes=f.db.writes.length;assert.equal(s.massifChantier?.phase,'restaure');assert.equal(stock(w).corde,2);assert.equal(w.bag.fibre,3);assert.equal(stock(w).cape,false);assert.equal(f.rig.hero().actualGear.cape,'none');
 assert.equal(app.actionState().cape,true,'real restored native bench offers Cape');
 assert.equal(await app.craftCape({},true),false,'no arbitrary quote');
 const r=app.capeQuote();assert.ok(r.ok,r.why);if(!r.ok)throw Error('actual quote');assert.deepEqual(r.parts.map(x=>[x.key,x.have,x.need]),[['corde',2,2],['fibre',3,2]]);
 assert.equal(await app.craftCape({...r},true),false);assert.equal(await app.craftCape(r,false),false);assert.equal(f.db.writes.length,writes);assert.equal(stock(w).cape,false);
 assert.ok(app.step(.05,idle));assert.equal(await app.craftCape(r,true),false,'stale quote after genuine native movement-frame');assert.equal(f.db.writes.length,writes);
 const r2=app.capeQuote();assert.ok(r2.ok);app.pause();app.pause();assert.equal(await app.craftCape(r2,true),false,'pause cancels exact quote');
 const ready=app.capeQuote();assert.ok(ready.ok);app.cancelCape();assert.equal(await app.craftCape(ready,true),false);
 const finalQuote=app.capeQuote();assert.ok(finalQuote.ok);const clock=w.t,bag={...w.bag};assert.ok(await app.craftCape(finalQuote,true),app.snapshot().notice);
 const end=app.snapshot(),nw=end.session!.cloches.world;assert.equal(end.phase,'active');assert.equal(end.row!.revision,row.revision+1);assert.equal(nw.t,clock);assert.equal(stock(nw).corde,0);assert.equal(stock(nw).cape,true);assert.deepEqual(nw.bag,{...bag,fibre:bag.fibre-2});assert.equal(nw.player.hp,100);assert.notEqual(f.rig.hero().actualGear.cape,'none');assert.equal(app.actionState().cape,false);
 assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],end.row));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],history));assert.equal(await app.craftCape(finalQuote,true),false);assert.equal(f.db.writes.length,writes+1);
 }finally{await app?.abandon();await f.close();}});

test('Cape UI pagehide at real pre-put boundary revokes owner and preserves exact original rows',async()=>{const f=await actualCapeBench();let app:ReturnType<typeof createIdentifiedAlpineController>|undefined;try{
 const closed=await f.m.close();assert.equal(closed.kind,'closed');let locked=false;
 app=createIdentifiedAlpineController({ordinary:()=>null,dentRepo:f.dent,massifRepo:f.massif,host:async()=>f.host,title:()=>true,beginTitleLock:()=>{if(locked)return false;locked=true;return true;},endTitleLock:()=>{locked=false;},returnToTitle:()=>{},j6Enabled:false,viewAngle:()=>0,turn:()=>{},zoom:()=>{},urls:massifFixtureUrls,timeout:12000});
 const entry=(await app.refreshRows()).find(e=>e.kind==='massif'&&e.resume);assert.ok(entry?.resume);assert.ok(await app.resume(entry.resume),app.snapshot().notice);
 const row=app.snapshot().row!,parent=f.historical,writes=f.db.writes.length,q=app.capeQuote();assert.ok(q.ok);let hidden=false;
 f.db.beforeWriteTransaction=n=>{if(n===f.name&&!hidden){hidden=true;app!.pagehide();}};
 assert.equal(await app.craftCape(q,true),false);assert.ok(hidden,'actual pre-put boundary');assert.equal(app.snapshot().phase,'disposed');assert.equal(f.db.writes.length,writes);assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],parent));assert.equal(f.rig.scene.children.length,2);
 }finally{await app?.abandon();await f.close();}});
