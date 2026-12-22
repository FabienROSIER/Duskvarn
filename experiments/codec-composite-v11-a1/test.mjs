import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
const base=process.cwd();
const legacy=await import(pathToFileURL(path.resolve(base,'src/cloches-session.ts')).href),world=await import(pathToFileURL(path.resolve(base,'src/world.ts')).href);
const moulinRoot=process.env.MOULIN_V10_ROOT??path.resolve(base,'../duskvarn-lab-moulin-migration');
const migration=await import(pathToFileURL(path.join(moulinRoot,'src/moulin-migration.ts')).href),moulin=await import(pathToFileURL(path.join(moulinRoot,'src/lab-moulin-relais.ts')).href),fixture=await import(pathToFileURL(path.join(moulinRoot,'tests/moulin-migration-fixture.ts')).href);
const digest=raw=>createHash('sha256').update(raw).digest('hex');
const f=fixture.moulinMigrationFixture(),original=legacy.saveClochesSession(f.s);
const candidate=migration.prepareMoulinDerivation(f.s,f.saw,f.box,true);assert.ok(candidate.ok);
const v10=candidate.raw;assert.equal(legacy.saveClochesSession(f.s),original);

import {makeCompositeCodec} from './codec.mjs';
const codec=makeCompositeCodec({legacy,migration,moulin});
const results=[];
function collect(dir,out=[]){for(const x of readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,x.name);if(x.isDirectory())collect(p,out);else if(p.endsWith('.json')){const raw=readFileSync(p,'utf8');try{const j=JSON.parse(raw);if(Number.isInteger(j.version)&&j.version>=1&&j.version<=9)out.push({p,raw});}catch{}}}return out;}
const hist=collect('tests/fixtures');
// Real paid native v6 via public API (synthetic fixture, follows native costs).
const v6w=world.newWorld(42);Object.assign(v6w.bag,{bois:60,pierre:20,fibre:20});
assert.ok(world.place(v6w,'etabli',{x:v6w.player.x,z:v6w.player.z-3},0).ok);
assert.ok(world.place(v6w,'porte',{x:v6w.player.x+3,z:v6w.player.z},0).ok);
const six=world.serialize(v6w);assert.equal(JSON.parse(six).version,6);
hist.push({p:'synthetic native-paid v6',raw:six});
for(const {p,raw} of hist){
 const before=digest(raw),j=JSON.parse(raw),r=codec.inspect(raw);assert.equal(r.raw,raw);assert.equal(digest(r.raw),before);
 assert.equal(r.kind,j.version===1?'legacy-preserve':'legacy',p+' '+r.kind);
 assert.deepEqual(codec.deriveV10(raw,true),{ok:false,why:'source-preserved'});
 if(j.version>=2){const frame=codec.legacyFrame(raw);assert.ok(frame);assert.equal(frame.raw,raw);}
 results.push({p,version:j.version,kind:r.kind,sha:before,framedExact:r.raw===raw});
}
assert.deepEqual([...new Set(results.filter(r=>r.version>=2).map(r=>r.version))].sort(),[2,3,4,5,6,7,8,9]);
const legacy9=original;
const formatted=JSON.stringify(JSON.parse(legacy9),null,2)+'\n';assert.equal(codec.inspect(formatted).kind,'legacy');assert.equal(codec.legacyFrame(formatted).raw,formatted);
const smuggled=JSON.stringify({...JSON.parse(legacy9),futureModule:{data:1}});
assert.equal(codec.legacyFrame(smuggled),null);assert.notEqual(codec.inspect(smuggled).kind,'legacy');
const duplicate=legacy9.replace('"version":9','"version":9,"version":9');assert.notEqual(duplicate,legacy9);assert.equal(codec.legacyFrame(duplicate),null);
assert.equal(codec.inspect(v10).kind,'moulin-v10');assert.equal(codec.deriveV10(v10,false).ok,false);
const migrated=codec.deriveV10(v10,true);assert.ok(migrated.ok);assert.equal(migrated.source,v10);assert.equal(codec.backForProof(migrated.raw),v10);
const comp=codec.inspect(migrated.raw);assert.equal(comp.kind,'composite-v11');assert.equal(comp.prior,JSON.stringify(JSON.parse(v10).prior));assert.deepEqual(comp.modules.moulin.data,JSON.parse(v10).moulin);
assert.equal(legacy.readClochesSession(migrated.raw),null);assert.equal(legacy.futureClochesSession(migrated.raw),true);assert.equal(world.restore(migrated.raw),null);assert.equal(moulin.readMoulinSession(migrated.raw),null);assert.equal(migration.inspectStableMoulin(migrated.raw).kind,'future');
assert.equal(legacy.saveClochesSession(f.s),original);
// Work actual moulin with paid input, output and unfinished lot from fixture's real native modules.
const session=candidate.session;assert.ok(moulin.chargeMoulin(session,6).ok);assert.ok(moulin.setMoulinEnabled(session,true).ok);
for(let n=0;n<8000;n++){moulin.stepMoulinSession(session,.25,{steer:0,throttle:0});if(session.moulin.completed>=1&&session.moulin.job?.dose>0)break;}
assert.ok(session.moulin.completed>=1&&session.moulin.job?.dose>0);
assert.ok(moulin.takeMoulinPlanks(session,1).ok);assert.equal(session.moulin.rack,3*session.moulin.completed-session.moulin.issued);
const productive=migration.saveStableMoulin(session), productiveSha=digest(productive), pworld=legacy.saveClochesSession(session.cloches),ledger=moulin.moulinView(session);
const c2=codec.deriveV10(productive,true);assert.ok(c2.ok);const frame2=codec.inspect(c2.raw);assert.equal(frame2.prior,pworld);assert.deepEqual(frame2.modules.moulin.data,session.moulin);assert.equal(codec.backForProof(c2.raw),productive);
const restored=migration.inspectStableMoulin(codec.backForProof(c2.raw));assert.equal(restored.kind,'stable');assert.deepEqual(moulin.moulinView(restored.session),ledger);
assert.equal(digest(productive),productiveSha);assert.equal(migration.saveStableMoulin(session),productive);assert.equal(legacy.saveClochesSession(f.s),original);
// Already activated v10 with machine dismantled: module stays null, no implicit creation.
const dismantled=migration.inspectStableMoulin(v10);assert.equal(dismantled.kind,'stable');assert.ok(moulin.uninstallMoulin(dismantled.session).ok);
const empty=migration.saveStableMoulin(dismantled.session),c3=codec.deriveV10(empty,true);assert.ok(c3.ok);assert.equal(codec.inspect(c3.raw).modules.moulin.data,null);assert.equal(codec.backForProof(c3.raw),empty);
// Unknown/private/reserved modules and tamper are never accepted as stable.
for(const v of [101,102,103,104,105,120])assert.equal(codec.inspect(JSON.stringify({version:v,requires:['lab-x.v1'],native:legacy9})).kind,'lab-private');
assert.equal(codec.inspect(JSON.stringify({version:10,requires:['dent-nav.rebuild1'],dent:{}})).kind,'lab-private');
assert.equal(codec.inspect(JSON.stringify({version:12,requires:[]})).kind,'future');
for(const [edit,expected] of [
 [j=>{j.requires=['moulin-relais.v1','dent-nav.v1'];j.modules.dent={schema:1,data:{seen:true}}},'future'],
 [j=>{j.requires=['moulin-relais.v1','massif-nav.v1'];j.modules.massif={schema:1,data:{seen:true}}},'future'],
 [j=>{j.requires=['moulin-relais.v1','future-cap.v1'];j.modules.future={schema:1,data:null}},'future'],
 [j=>{j.requires=['moulin-relais.v1','moulin-relais.v1']},'invalid'],
 [j=>{j.requires=[];j.modules={}},'invalid'],
 [j=>{delete j.modules.moulin},'invalid'],
 [j=>{j.modules.dent={schema:1,data:null}},'invalid'],
 [j=>{j.modules.moulin.schema=2},'invalid'],
 [j=>{j.modules.moulin.data.rack+=1},'invalid'],
 [j=>{j.modules.moulin.data.sawId='pose-99999'},'invalid'],
 [j=>{j.prior=JSON.stringify(j)},'invalid'],
 [j=>{j.prior=v10},'invalid'],
 [j=>{j.extra=true},'invalid'],
 [j=>{j.requires=['lab-moulin-relais.v1']},'future']
]){const j=JSON.parse(c2.raw);edit(j);assert.equal(codec.inspect(JSON.stringify(j)).kind,expected);}
assert.equal(codec.inspect(c2.raw.replace('"version":11','"version":11,"version":11')).kind,'invalid');
assert.equal(codec.inspect(JSON.stringify(JSON.parse(c2.raw),null,2)).kind,'invalid'); // outer canonical required.
assert.equal(codec.inspect(JSON.stringify(JSON.parse(v10),null,2)).kind,'v10-preserve');
assert.equal(codec.deriveV10(JSON.stringify(JSON.parse(v10),null,2),true).ok,false);
assert.equal(codec.inspect('é'.repeat(210000)).kind,'invalid');
const nativeAccueil=await import(pathToFileURL(path.resolve(base,'src/carnets-accueil.ts')).href);
const map=new Map();const mem={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};Object.defineProperty(globalThis,'localStorage',{value:mem,configurable:true});
for(const [raw,backup] of [[c2.raw,legacy9],[legacy9,c2.raw]]){const key=nativeAccueil.saveKey('1');mem.setItem(key,raw);mem.setItem(key+'-backup',backup);for(const withCloches of [false,true]){const read=nativeAccueil.readCarnet('1',withCloches);assert.equal(read.future,true);assert.equal(read.state,null);assert.equal(read.selectedRaw,null);assert.equal(read.canRotate(legacy9),false);}assert.equal(mem.getItem(key),raw);assert.equal(mem.getItem(key+'-backup'),backup);}
const {atomicMemory,makeStableMoulinRepository}=await import(pathToFileURL(path.join(moulinRoot,'tests/moulin-store-fixture.ts')).href);
const storeApi=await import(pathToFileURL(path.join(moulinRoot,'src/moulin-store.ts')).href);
const db=atomicMemory(),repo=makeStableMoulinRepository(db),row=await repo.create('synthetic-v10',productive,'test-origin');const beforeRow=JSON.stringify(row);assert.equal((await storeApi.readStableCopies(row)).kind,'stable');
const converted=codec.deriveV10(row.primary,true);assert.ok(converted.ok);assert.equal(codec.backForProof(converted.raw),row.primary);assert.equal(JSON.stringify(await repo.get(row.id)),beforeRow);
await assert.rejects(repo.save(row,converted.raw));await assert.rejects(repo.create('synthetic-v11',converted.raw,'test-origin2'));assert.equal(await repo.get('synthetic-v11'),null);assert.equal(JSON.stringify(await repo.get(row.id)),beforeRow);
assert.equal((await storeApi.readStableCopies({...row,primary:converted.raw})).kind,'preserve');
const massifRoot=process.env.MASSIF_LAB_ROOT??path.resolve(base,'../duskvarn-recovery-massif-combe-app');
const realPrivateFiles=['experiments/dent-recovery/fixtures/42-abri.json','experiments/massif-camp-recovery/fixtures/317-camp.json','experiments/assises-pente/fixtures/retour-dent.json','experiments/massif-ancien-chantier/fixtures/317-quai.json','experiments/massif-frein-ancrage/fixtures/317-quai-fer.json','experiments/massif-combe/fixtures/42-work.json'];
const privateChecks=[];for(const p of realPrivateFiles){const raw=readFileSync(path.join(massifRoot,p),'utf8'),j=JSON.parse(raw);assert.equal(codec.inspect(raw).kind,'lab-private');assert.equal(codec.deriveV10(raw,true).ok,false);privateChecks.push({p,v:j.version,sha:digest(raw),classification:'lab-private'});}
const real120=moulin.saveMoulinSession(session);assert.equal(JSON.parse(real120).version,120);assert.equal(codec.inspect(real120).kind,'lab-private');privateChecks.push({v:120,sha:digest(real120),classification:'lab-private'});
console.log(JSON.stringify({privateChecks,oldPairProtected:true,oldV10StoreExact:true,fixtures:results.length,versions:[...new Set(results.map(r=>r.version))].sort(),fixturesDetails:results,paidV10:digest(v10),productiveSha,productiveComposite:digest(c2.raw),ledger,priorSha:digest(pworld),emptyModule:digest(empty),legacy9Exact:true},null,2));
