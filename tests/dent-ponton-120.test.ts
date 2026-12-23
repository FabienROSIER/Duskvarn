import {test} from 'node:test';import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-dent-store.ts';
import {resumeDentOwner,type DentOwner} from '../src/expedition-dent-owner.ts';
import {makeDentScene} from '../src/dent-render-lab.ts';
import {poseNativeDent,presentationNativeDent} from '../src/expedition-dent.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {saveExpedition} from '../src/expedition-save.ts';
import {pontonModelBlocker} from '../src/world.ts';
function db(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),fail=false,hook:(()=>void)|undefined;
 return {force(r:ExpeditionRecord){sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);},fail(){fail=true;},beforeWrite(cb:()=>void){hook=cb;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const work=tail.then(async()=>{if(write&&hook){const h=hook;hook=undefined;h();}sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});if(write&&fail){fail=false;throw Error('SQL rollback');}sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=work.then(()=>{},()=>{});return work;}};
}
const fixtures=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
function sail(o:DentOwner,q:{x:number;z:number}){
 for(let i=0;i<18000;i++){
  const v=poseNativeDent(o.session),dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);
  if(L<.87&&Math.abs(v.speed)<.35)return;
  const a=Math.atan2(dx,dz)-v.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
  o.frame(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
 }
 assert.fail('native Dent voyage did not reach '+JSON.stringify(q));
}
test('.120 true Goulet ponton gate uses projected Dent navigation, not dormant prior; native Dent quay remains available',async()=>{
 const f=fixtures.find((x:any)=>x.seed===317),raw=f.source,backup=f.backup,key='duskvarn-v1-1';
 const source={getItem:(k:string)=>k===key?raw:k===key+'-backup'?backup:null},repo=makeDentLabRepository(db());
 const row=await repo.deriveLegacy('dent-317','1',source,{raw,backup},'primary',true,()=>true);
 const scene=makeDentScene(317,{load:async()=>{throw Error('Dent GLB refused');}});
 try{
  const owner=await resumeDentOwner(row,repo,true,()=>true,()=>true,scene);assert.ok(owner);assert.equal(scene.status().model,'indisponible');
  const s=owner.session,w=s.cloches.world,site=dentIsland(w.seed),dock=w.chart.docks.shoal;
  sail(owner,site.dock.berth);assert.ok(presentationNativeDent(s)?.action);
  assert.ok(owner.action(false).ok);assert.equal(s.dent?.trip?.nav.mode,'moored');
  assert.ok(owner.action(false).ok,'Dent quay must not require Goulet model');assert.equal(s.dent?.trip?.nav.mode,'sailing');
  for(const q of [{x:site.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])sail(owner,q);
  assert.ok(presentationNativeDent(s)?.action,'real origin berth is dockable');
  assert.equal(pontonModelBlocker(w,false),false,'dormant base pose is not at the Goulet berth');
  const before=saveExpedition(s),time=w.t;
  assert.equal(owner.action(false).ok,false,'must refuse real Goulet landing while .120 ponton model is absent');
  assert.equal(saveExpedition(s),before);assert.equal(w.t,time);assert.equal(s.dent?.trip?.nav.mode,'sailing');
  assert.ok(owner.action(true).ok);assert.equal(s.dent?.trip,undefined);assert.equal(w.nav.mode,'moored');assert.equal(w.region,'shoal');assert.equal(w.died,0);
  assert.ok(await owner.leave());const saved=(await repo.get(row.id))!;assert.equal(saved.backup,row.primary);assert.equal((await readDentLabCopies(saved)).kind,'stable');assert.deepEqual([source.getItem(key),source.getItem(key+'-backup')],[raw,backup]);
 }finally{scene.dispose();}
});
