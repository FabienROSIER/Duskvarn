import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeExpeditionRepository,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-store.ts';
import {readExpeditionSave,saveExpedition} from '../src/expedition-save.ts';
import {mountExpeditionForApp} from '../src/expedition-app-mount.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {chargeMoulin} from '../src/moulin.ts';
const f=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
async function fixture(){
 let rows=new Map<string,ExpeditionRecord>(),tail=Promise.resolve();
 const repo=makeExpeditionRepository({run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){
  const task=tail.then(async()=>{const draft=new Map([...rows].map(([k,v])=>[k,structuredClone(v)]));const r=await fn({get:async k=>draft.get(k),all:async()=>[...draft.values()],insert:async row=>{draft.set(row.id,row);},put:async row=>{draft.set(row.id,row);}});if(write)rows=draft;return r;});
  tail=task.then(()=>{},()=>{});return task;
 }});
 const prefix='duskvarn-v1-1',source={getItem:(k:string)=>k===prefix?f.raw:k===prefix+'-backup'?f.backup:null};
 const row=await repo.derive('mounted','1',source,{raw:f.raw,backup:f.backup},'backup',f.saw,f.box,true);
 return {repo,row};
}
const wait=()=>{let go=()=>{};const promise=new Promise<void>(r=>go=r);return {promise,go};};
test('explicit mount requires current request and real asset ready; no async stale mount',async()=>{
 const {repo,row}=await fixture(),write=repo.save;let ready=false;
 assert.equal(await mountExpeditionForApp(row,()=>true,async()=>ready,write),null);
 ready=true;const m=await mountExpeditionForApp(row,()=>true,async()=>ready,write);assert.ok(m);assert.equal(saveExpedition(m.session),row.primary);
 const gate=wait();let current=true,entered=false;const pending=mountExpeditionForApp(row,()=>current,async()=>{entered=true;await gate.promise;return true;},write);
 while(!entered)await new Promise(r=>setTimeout(r,1));current=false;gate.go();assert.equal(await pending,null);assert.deepEqual(await repo.get(row.id),row);
});
test('one mounted session, ordered byte snapshots, leave waits for durable ack',async()=>{
 const {repo,row}=await fixture(),gate=wait();let launched=0;
 const mount=await mountExpeditionForApp(row,()=>true,async()=>true,async(expected,raw)=>{launched++;if(launched===1)await gate.promise;return repo.save(expected,raw);});assert.ok(mount);
 const s=mount.session,w=s.cloches.world,before=w.t;assert.ok(chargeMoulin(s,3).ok);const firstRaw=saveExpedition(s);
 const first=mount.save();stepExpeditionSession(s,.25,{steer:0,throttle:0});assert.equal(w.t,before+.25);const lastRaw=saveExpedition(s);
 let left=false;const leave=mount.leave().then(ok=>{left=ok;return ok;});await Promise.resolve();assert.equal(left,false);assert.equal(launched,1);
 gate.go();assert.equal(await first,true);assert.equal(await leave,true);const latest=(await repo.get(row.id))!;
 assert.deepEqual([latest.primary,latest.backup,latest.revision],[lastRaw,firstRaw,3]);
 assert.equal(await mount.save(),false);assert.equal(launched,2);
});
test('failed CAS sticks, leave denied, mounted state remains exportable without overwrite',async()=>{
 const {repo,row}=await fixture(),mount=await mountExpeditionForApp(row,()=>true,async()=>true,repo.save);assert.ok(mount);
 const competing=readExpeditionSave(row.primary);assert.ok(competing.kind==='composite');assert.ok(chargeMoulin(competing.session,3).ok);const winning=await repo.save(row,saveExpedition(competing.session));
 stepExpeditionSession(mount.session,.25,{steer:0,throttle:0});const raw=saveExpedition(mount.session);
 assert.equal(await mount.save(),false);assert.equal(mount.conflict(),true);assert.equal(await mount.leave(),false);
 assert.equal(saveExpedition(mount.session),raw);assert.deepEqual(await repo.get(row.id),winning);
});
