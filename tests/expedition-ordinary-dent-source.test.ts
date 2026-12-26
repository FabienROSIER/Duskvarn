import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readExpeditionSave,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';import {dentIsland} from '../src/dent-terrain.ts';
import {dist} from '../src/world.ts';import {saveKey,readCarnet} from '../src/carnets-accueil.ts';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionAtomicDriver,type ExpeditionRecord} from '../src/expedition-dent-store.ts';
const api=async()=>{const m=await import('../src/expedition-ordinary-dent-source.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('expedition-ordinary-dent-source.ts'))return null;throw e;});assert.ok(m,'ordinary selected slot adapter required');return m;};
const f=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
function gate(s:ExpeditionSession){const w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
 }assert.ok(nativeDentPassage(s));return saveExpedition(s);
}
let readyRaw:string;function raw(){if(!readyRaw){const r=readExpeditionSave(f.backup);assert.ok(r.kind==='legacy');readyRaw=gate(r.session);}return readyRaw;}
function scenario(id:string,backup:string|null=f.backup,primary=raw()){
 const data=new Map<string,string>();for(const n of ['1','2','3']){data.set(saveKey(n),f.backup);data.set(saveKey(n)+'-backup',f.backup);}
 data.set(saveKey(id),primary);if(backup===null)data.delete(saveKey(id)+'-backup');else data.set(saveKey(id)+'-backup',backup);
 let writes=0,leaves=0,locked=true;const storage={getItem:(k:string)=>data.get(k)??null,setItem:()=>{writes++;throw Error('ordinary source is read-only');}};
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
 const session=readClochesSession(primary)??readClochesSession(raw())!;let active:{id:string;session:typeof session}|null={id,session};
 const host={active:()=>active,locked:()=>locked,leave:async()=>{leaves++;return true;}};
 return {data,session,host,ack:{raw:primary,backup},restore:()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');},writes:()=>writes,leaves:()=>leaves,change:(next:typeof active|null)=>{active=next;},lock:(v:boolean)=>{locked=v;}};
}
function target(){const rows=new Map<string,ExpeditionRecord>();const driver:ExpeditionAtomicDriver={async run(_write,fn){return fn({get:async id=>rows.get(id),all:async()=>[...rows.values()],insert:async r=>{assert.ok(!rows.has(r.id));rows.set(r.id,r);},put:async r=>{rows.set(r.id,r);}});}};return makeDentLabRepository(driver);}
test('every actual selected slot can consent to a Dent copy; no original bytes or backup rotation',async()=>{
 const m=await api();for(const id of ['1','2','3']){const s=scenario(id,id==='2'?null:f.backup);try{
 const before=[...s.data],repo=target();const ticket=m.openOrdinaryDentSource(id,s.session,s.ack,s.host);assert.ok(ticket);
 assert.equal(ticket.confirm(false),false);assert.equal((await ticket.handoff(repo,'dent-'+id,async()=>true)).kind,'refused');assert.equal(ticket.confirm(true),true);
 const result=await ticket.handoff(repo,'dent-'+id,async()=>true);assert.equal(result.kind,'ready');if(result.kind!=='ready')throw Error('no owner');
 assert.equal(result.row.origin,'legacy-'+id);assert.equal(result.session.cloches.world.t,s.session.world.t);assert.equal((await readDentLabCopies(result.row)).kind,'stable');
 assert.equal((await ticket.handoff(repo,'different',async()=>true)).kind,'refused');assert.equal(s.leaves(),1);assert.equal(s.writes(),0);assert.deepEqual([...s.data],before);
 }finally{s.restore();}}
});
test('refuse protected/future/invalid pairs, selected mismatch, unsaved or stale ACK',async()=>{
 const m=await api();const future=JSON.stringify({...JSON.parse(raw()),version:10});for(const backup of [future,'broken']){const s=scenario('2',backup);try{assert.equal(m.openOrdinaryDentSource('2',s.session,s.ack,s.host),null);assert.equal(s.writes(),0);}finally{s.restore();}}
 const s=scenario('3');try{assert.equal(m.openOrdinaryDentSource('1',s.session,s.ack,s.host),null);assert.equal(m.openOrdinaryDentSource('4',s.session,s.ack,s.host),null);assert.equal(m.openOrdinaryDentSource('3',s.session,{...s.ack,backup:null},s.host),null);
 s.data.set(saveKey('3'),f.backup);assert.equal(m.openOrdinaryDentSource('3',s.session,s.ack,s.host),null);assert.equal(s.writes(),0);
 }finally{s.restore();}
});
test('consent cancel, lock and failed asset request preserve exact original pair; fresh explicit retry',async()=>{
 const m=await api(),s=scenario('2');try{const before=[...s.data],repo=target(),open=()=>m.openOrdinaryDentSource('2',s.session,s.ack,s.host)!;
 let t=open();assert.ok(t);s.lock(false);assert.equal(t.confirm(true),false);s.lock(true);assert.equal(t.confirm(true),true);t.cancel();
 assert.equal((await t.handoff(repo,'dent-2',async()=>true)).kind,'refused');
 t=open();assert.equal(t.confirm(true),true);assert.equal((await t.handoff(repo,'dent-2',async()=>false)).kind,'refused');
 assert.equal(t.confirm(true),false);assert.equal(await repo.get('dent-2'),null);assert.equal(s.leaves(),0);assert.deepEqual([...s.data],before);
 t=open();assert.equal(t.confirm(true),true);assert.equal((await t.handoff(repo,'dent-2',async()=>true)).kind,'ready');assert.deepEqual([...s.data],before);assert.equal(s.writes(),0);
 }finally{s.restore();}
});
test('during model await, mutation of primary, backup, live session or selected identity refuses before target creation',async()=>{
 const m=await api();for(const fault of ['primary','backup','live','identity','cancel'] as const){const s=scenario('2');try{const repo=target(),t=m.openOrdinaryDentSource('2',s.session,s.ack,s.host)!;assert.ok(t);assert.ok(t.confirm(true));
 const result=await t.handoff(repo,'dent-2',async()=>{if(fault==='primary')s.data.set(saveKey('2'),f.backup);if(fault==='backup')s.data.delete(saveKey('2')+'-backup');if(fault==='live')s.session.world.t+=.25;if(fault==='identity')s.change({id:'1',session:s.session});if(fault==='cancel')t.cancel();return true;});
 assert.equal(result.kind,'refused',fault);assert.equal(await repo.get('dent-2'),null);assert.equal(s.leaves(),0);assert.equal(s.writes(),0);
 }finally{s.restore();}}
});

test('readCarnet rejects protected v7 backup and divergent v8/v9 capability copies even at valid gate',async()=>{
 const m=await api(),atGate=readClochesSession(raw())!;atGate.seen=true;const seen=saveClochesSession(atGate),chalk=saveClochesSession({...atGate,arpentage:{traits:[]}}),forge=saveClochesSession({...atGate,ferrage:{latteTaken:true,rawLeft:3,work:null,kits:0,shelterInstalled:false,hearthLit:false,walls:[]}});
 assert.ok(readClochesSession(seen)?.seen);assert.ok(readClochesSession(chalk)?.arpentage);assert.ok(readClochesSession(forge)?.ferrage);
 for(const [primary,backup] of [[raw(),seen],[chalk,forge],[forge,chalk]]){const s=scenario('2',backup,primary);try{const before=[...s.data],found=readCarnet('2',true);assert.ok(found.divergent||found.selectedRaw===backup);assert.equal(found.canRotate(primary),false);assert.equal(m.openOrdinaryDentSource('2',s.session,s.ack,s.host),null);assert.deepEqual([...s.data],before);assert.equal(s.writes(),0);}finally{s.restore();}}
});
test('duplicate handoff invocation is refused without cancelling the original in flight',async()=>{
 const m=await api(),s=scenario('2');try{const repo=target(),t=m.openOrdinaryDentSource('2',s.session,s.ack,s.host)!;assert.ok(t.confirm(true));
 let resolve!:()=>void;const wait=new Promise<void>(r=>{resolve=r;});const first=t.handoff(repo,'dent-2',async()=>{await wait;return true;});
 assert.equal((await t.handoff(repo,'dent-other',async()=>true)).kind,'refused');resolve();
 assert.equal((await first).kind,'ready');assert.equal(await repo.get('dent-other'),null);assert.equal(s.leaves(),1);assert.equal(s.writes(),0);
 }finally{s.restore();}
});

import * as W from '../src/world.ts';
import {mixedCoveredCamp} from './auvent-debit-fixture.ts';
const constructionTokens=[W.CONSTRUCTION_ANGLE_CAPABILITY,W.CONSTRUCTION_FLOOR_CAPABILITY,W.CONSTRUCTION_CANOPY_CAPABILITY,W.CONSTRUCTION_J2_CAPABILITY,W.CONSTRUCTION_J3_CAPABILITY,W.CANOPY_SAWING_CAPABILITY];
for(const [version,file] of [[6,null],[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('native P0 copy from actual north passage with all six paid construction tokens in v'+version,async()=>{
 const m=await api(),r=readExpeditionSave(f.backup);assert.ok(r.kind==='legacy');const session=r.session.cloches,w=session.world;
 const {s:paid,saw}=mixedCoveredCamp(W);assert.equal(w.seed,paid.seed);
 // Declared synthetic upstream checkpoint: retain the actual Goulet mooring and replace only
 // its camp ledger by the complete independently paid native .129 fixture. No route setter.
 for(const field of ['buildings','j2','serial','atelier','bag','axe'] as const)Object.assign(w,{[field]:paid[field]});
 if(file){const old=readClochesSession(readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'))!;
  assert.ok(old.seen);session.seen=old.seen;session.arpentage=old.arpentage;session.ferrage=old.ferrage;}
 const pre=saveExpedition(r.session),before=JSON.parse(pre);assert.equal(before.version,version);assert.deepEqual(before.requires.slice(-6),constructionTokens);
 assert.equal(saveClochesSession(readClochesSession(pre)!),pre);assert.equal(saw.batch!.covered,true);
 const atGate=gate(r.session),j=JSON.parse(atGate);assert.equal(j.version,version);assert.deepEqual(j.requires.slice(-6),constructionTokens);
 assert.deepEqual(j.buildings,before.buildings);assert.deepEqual(j.j2,before.j2);assert.equal(j.serial,before.serial);
 const s=scenario(String(version%3+1),pre,atGate);try{const bytes=[...s.data],repo=target(),t=m.openOrdinaryDentSource(String(version%3+1),s.session,s.ack,s.host);assert.ok(t);assert.ok(t.confirm(true));
  const result=await t.handoff(repo,'dent-mixed-'+version,async()=>true);assert.equal(result.kind,'ready');if(result.kind!=='ready')throw Error('no owner');
  assert.equal(JSON.parse(result.row.primary).prior,atGate);assert.equal(result.row.primary,result.row.backup);assert.deepEqual([...s.data],bytes);assert.equal(s.writes(),0);
  assert.equal(saveExpedition(result.session),result.row.primary);assert.equal(readClochesSession(result.row.primary),null);
  assert.equal(W.gatherResourceNode,undefined,'no arbitrary-node world action export');
 }finally{s.restore();}
});
