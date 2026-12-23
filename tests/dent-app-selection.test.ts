import {test} from 'node:test';import {openDentSelection} from '../src/dent-app-selection.ts';import assert from 'node:assert/strict';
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
test('only true passage, exact owner and explicit one-shot confirm can mint working ticket',()=>{
 const x=legacySource(),source={session:x.sourceSpec.session};let current:typeof source|null=source,ready=true;
 const old=readExpeditionSave(f.backup);assert.ok(old.kind==='legacy');assert.equal(openDentSelection({session:old.session},()=>source,()=>true),null);
 assert.equal(openDentSelection(source,()=>current,()=>false),null);
 const ticket=openDentSelection(source,()=>current,()=>ready);assert.ok(ticket);assert.equal(ticket.locked(),false);assert.equal(ticket.confirm(false),false);assert.equal(ticket.confirm(true),true);assert.equal(ticket.locked(),true);assert.equal(ticket.confirm(true),false);
 ready=false;assert.equal(ticket.current(),false);ready=true;current=null;assert.equal(ticket.current(),false);current=source;
 ticket.invalidate();assert.equal(ticket.current(),false);assert.equal(ticket.locked(),false);
 const next=openDentSelection(source,()=>current,()=>ready);assert.ok(next);assert.ok(next.confirm(true));stepExpeditionSession(source.session,.25,{steer:1,throttle:.7});assert.equal(next.current(),false);
});
