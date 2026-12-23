import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createExpeditionStage,openExpeditionStage,activateStageMoulin} from '../src/expedition-staging.ts';
import {makeExpeditionRepository,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-store.ts';
import {saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {stock} from '../src/world.ts';
const f=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
const key='duskvarn-v1-1';
function memory(){let m=new Map([[key,f.raw],[key+'-backup',f.backup]]);return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>m.set(k,v),snapshot:()=>[m.get(key),m.get(key+'-backup')]};}
function repo(){let rows=new Map<string,ExpeditionRecord>();return makeExpeditionRepository({async run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const d=new Map(rows),r=await fn({get:async id=>d.get(id),all:async()=>[...d.values()],put:async row=>{d.set(row.id,row);},insert:async row=>{d.set(row.id,row);}});if(write)rows=d;return r;}});}
test('explicit staging selection preserves originals; one-key pair and stale writer refuses',()=>{
 const storage=memory(),original=storage.snapshot();assert.equal(createExpeditionStage(storage,'1','backup',false),null);
 const stage=createExpeditionStage(storage,'1','backup',true);assert.ok(stage);assert.equal(saveExpedition(stage.session),f.backup);assert.deepEqual(storage.snapshot(),original);
 assert.equal(createExpeditionStage(storage,'1','primary',true),null);
 const other=openExpeditionStage(storage,'1');assert.ok(other);stepExpeditionSession(stage.session,.25,{steer:0,throttle:0});assert.ok(stage.save());assert.equal(stage.pair().backup,f.backup);
 stepExpeditionSession(other.session,.5,{steer:0,throttle:0});assert.equal(other.save(),false);
 assert.deepEqual(storage.snapshot(),original);assert.deepEqual(openExpeditionStage(storage,'1')!.pair(),stage.pair());
});
test('staging activation pays only v11 clone, model readiness and exact consent snapshot required',async()=>{
 const storage=memory(),stage=createExpeditionStage(storage,'1','primary',true)!,db=repo(),original=storage.snapshot(),before=stage.pair();
 const gate=()=>true;
 assert.equal((await activateStageMoulin(stage,db,'copy',f.saw,f.box,before,false,gate,async()=>true)).kind,'refused');
 assert.equal((await activateStageMoulin(stage,db,'copy',f.saw,f.box,before,true,gate,async()=>false)).kind,'refused');
 assert.equal(await db.get('copy'),null);assert.deepEqual(stage.pair(),before);
 stepExpeditionSession(stage.session,.25,{steer:0,throttle:0});assert.ok(stage.save());
 assert.equal((await activateStageMoulin(stage,db,'copy',f.saw,f.box,before,true,gate,async()=>true)).kind,'refused');
 const confirmed=stage.pair(),mounted=await activateStageMoulin(stage,db,'copy',f.saw,f.box,confirmed,true,gate,async()=>true);assert.ok(mounted.kind==='mounted');
 const a=stage.session.cloches.world,b=mounted.mount.session.cloches.world;
 assert.equal(a.bag.bois-b.bag.bois,2);assert.equal(a.bag.pierre-b.bag.pierre,2);assert.equal(stock(a).planche-stock(b).planche,2);assert.equal(stock(a).corde-stock(b).corde,1);
 assert.deepEqual(stage.pair(),confirmed);assert.deepEqual(storage.snapshot(),original);
});
test('commit after request invalidation stays separate; no automatic mount or mutation',async()=>{
 const storage=memory(),stage=createExpeditionStage(storage,'1','primary',true)!,db=repo(),original=storage.snapshot(),before=stage.pair();
 let current=true;
 const wrapper={...db,derive:async(...args:Parameters<typeof db.derive>)=>{const row=await db.derive(...args);current=false;return row;}};
 const result=await activateStageMoulin(stage,wrapper,'copy',f.saw,f.box,before,true,()=>current,async()=>true);
 assert.equal(result.kind,'created');assert.ok(await db.get('copy'));assert.deepEqual(stage.pair(),before);assert.deepEqual(storage.snapshot(),original);
});
