import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';import {createHash} from 'node:crypto';
const base=process.cwd();
const legacy=await import(pathToFileURL(path.resolve(base,'src/cloches-session.ts')).href),world=await import(pathToFileURL(path.resolve(base,'src/world.ts')).href);
const labRoot=process.env.MASSIF_EXACT_ROOT??path.resolve(base,'../duskvarn-massif-lisibilite');
const alpine=await import(pathToFileURL(path.join(labRoot,'src/massif.ts')).href);
const privateCore=await import(pathToFileURL(path.join(labRoot,'src/cloches-session.ts')).href);
const moulinRoot=process.env.MOULIN_V10_ROOT??path.resolve(base,'../duskvarn-lab-moulin-migration');
const migration=await import(pathToFileURL(path.join(moulinRoot,'src/moulin-migration.ts')).href),moulin=await import(pathToFileURL(path.join(moulinRoot,'src/lab-moulin-relais.ts')).href),fixture=await import(pathToFileURL(path.join(moulinRoot,'tests/moulin-migration-fixture.ts')).href);
const digest=raw=>createHash('sha256').update(raw).digest('hex');
const fRoot=process.env.F_ARCHIVE_ROOT??path.resolve(base,'../.qa-massif-neutre/F-continuation');
const files=['evaluator-only-initial.json','evaluator-only-save.json'];
const F=files.flatMap(p=>Object.entries(JSON.parse(readFileSync(path.join(fRoot,p),'utf8')).bytes).map(([k,raw])=>({p,k,raw})));
const expected=['bb3df8524443b392d72e8de3e3d556037f34147c95f0656661c3cc947bd576ec','dba8d0ba08ca353a7139e8d9f7829ec9ce44de42f2aa81b7c03ffd5fcee1e7f6','a192ab8b361683f257ecf7a43541c0549e334247124844187147383a4e1a4c12','9ed6b3f5dab84db72759bf3848657f09db3be77f0337a6211e04abcbf7c5250a'];
F.forEach((f,i)=>assert.equal(digest(f.raw),expected[i],'exact F proof archive bytes'));

import {makeCompositeCodec} from '../codec-composite-v11-a1/codec.mjs';import {makeAlpineProofCodec} from './proof.mjs';
const a1=makeCompositeCodec({legacy,migration,moulin}),a2=makeAlpineProofCodec({a1,legacy,privateCore,alpine,moulin});
let report=[];
for(const f of F){
 assert.equal(a1.inspect(f.raw).kind,'lab-private');
 assert.equal(a2.inspectProof(f.raw).kind,'invalid');
 assert.equal(a2.partitionFixture(f.raw,false).ok,false);
 const r=a2.partitionFixture(f.raw,true);assert.ok(r.ok,r.why);
 const j=JSON.parse(r.raw),q=a2.inspectProof(r.raw);assert.equal(q.kind,'alpine-proof');assert.equal(q.privateRaw,f.raw);assert.equal(q.active,'massif');
 assert.equal(JSON.parse(j.prior).version,5);assert.equal(j.modules.dent.data.prior,undefined);
 assert.ok(!Object.hasOwn(j.modules.dent.data,'world')&&!Object.hasOwn(j.modules.massif.data,'world'));
 assert.equal(a1.inspect(r.raw).kind,'future');assert.equal(legacy.readClochesSession(r.raw),null);assert.equal(legacy.futureClochesSession(r.raw),true);
 assert.equal(privateCore.readClochesSession(r.raw),null);assert.equal(alpine.readMassifSession(r.raw),null);assert.equal(migration.inspectStableMoulin(r.raw).kind,'future');
 const original=alpine.readMassifSession(f.raw);assert.ok(original);
 assert.equal(q.session.core.world.t,original.core.world.t);assert.deepEqual(q.session.core.world.bag,original.core.world.bag);assert.deepEqual(q.session.core.world.atelier,original.core.world.atelier);
 assert.deepEqual(q.session.massif,original.massif);assert.deepEqual(q.session.camp,original.camp);assert.deepEqual(q.session.sled,original.sled);assert.deepEqual(q.session.chantier,original.chantier);assert.deepEqual(q.session.combe,original.combe);
 report.push({p:f.p,k:f.k,sourceSha:digest(f.raw),compositeSha:digest(r.raw),priorSha:digest(j.prior),priorVersion:JSON.parse(j.prior).version,t:q.session.core.world.t,bag:q.session.core.world.bag,active:q.active,chantier:q.session.chantier?.phase,exact:q.privateRaw===f.raw});
}
const more=[];
for(const p of readdirSync(path.join(labRoot,'experiments/massif-combe/fixtures'))){
 if(!p.endsWith('.json'))continue;const raw=readFileSync(path.join(labRoot,'experiments/massif-combe/fixtures',p),'utf8'),j=JSON.parse(raw);if(j.version!==105)continue;
 const r=a2.partitionFixture(raw,true);more.push({p,kind:r.ok?'alpine-proof':r.why,exact:r.ok&&a2.inspectProof(r.raw).privateRaw===raw});if(r.ok)assert.equal(a1.inspect(r.raw).kind,'future');
}
const dent=[];
for(const p of readdirSync(path.join(labRoot,'experiments/dent-recovery/fixtures'))){
 if(!p.endsWith('.json'))continue;const raw=readFileSync(path.join(labRoot,'experiments/dent-recovery/fixtures',p),'utf8'),j=JSON.parse(raw);if(j.version!==10)continue;
 const r=a2.partitionFixture(raw,true);dent.push({p,kind:r.ok?'dent-proof':r.why,exact:r.ok&&a2.inspectProof(r.raw).privateRaw===raw});if(r.ok)assert.equal(a1.inspect(r.raw).kind,'future');
}
assert.equal(more.length,14);assert.ok(more.every(x=>x.exact));assert.equal(dent.length,8);assert.ok(dent.every(x=>x.exact));
const ok=a2.partitionFixture(F.at(-1).raw,true);assert.ok(ok.ok);
const originalProof=ok.raw;
const invalids=[
 [j=>{j.prior=readFileSync('tests/fixtures/retour-camp-resseme-42.v5.json','utf8')},'dent-refused'],
 [j=>{j.modules.dent.data.seen=false},'dent-refused'],
 [j=>{j.modules.dent.data.excursion.pose.z=0},'dent-refused'],
 [j=>{delete j.modules.dent.data.excursion},'massif-refused'],
 [j=>{j.modules.massif.data.massif.profile='invented'},'massif-refused'],
 [j=>{j.modules.massif.data.massif.trip.foot.x=99999},'massif-refused'],
 [j=>{j.modules.massif.data.combe['combe-bois-1'].left=1000},'massif-refused'],
 [j=>{j.modules.massif.data.camp={fire:{x:9999,z:9999}}},'massif-refused'],
 [j=>{j.modules.massif.data.world={bag:{bois:1000}}},'massif-refused'],
 [j=>{j.modules.dent.data.world={t:0}},'dent-refused'],
 [j=>{j.requires=['massif-nav.v1'];delete j.modules.dent;},'unsupported'],
 [j=>{j.requires.push('unknown.v1');j.modules.unknown={schema:1,data:null}},'unsupported'],
 [j=>{j.modules.massif.schema=2},'invalid'],
 [j=>{j.modules.massif.data.anchor={method:'fer'}},'reservation-unproven']
];
for(const [edit,expected] of invalids){const j=JSON.parse(originalProof);edit(j);const r=a2.inspectProof(JSON.stringify(j));assert.equal(r.kind,expected,JSON.stringify(j.modules).slice(-200));}
const mf=fixture.moulinMigrationFixture(),paid=migration.prepareMoulinDerivation(mf.s,mf.saw,mf.box,true);assert.ok(paid.ok);
const wrong=JSON.parse(originalProof);wrong.requires.push('moulin-relais.v1');wrong.modules.moulin={schema:1,data:JSON.parse(paid.raw).moulin};assert.equal(a2.inspectProof(JSON.stringify(wrong)).kind,'conflicting-moulin');
wrong.modules.moulin.data=null;assert.equal(a2.inspectProof(JSON.stringify(wrong)).kind,'coexist-unproven');
const accueil=await import(pathToFileURL(path.resolve(base,'src/carnets-accueil.ts')).href),map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
for(const [raw,backup] of [[originalProof,ok.prior],[ok.prior,originalProof]]){const key=accueil.saveKey('1');storage.setItem(key,raw);storage.setItem(key+'-backup',backup);const c=accueil.readCarnet('1',true);assert.equal(c.future,true);assert.equal(c.state,null);assert.equal(c.canRotate(ok.prior),false);assert.equal(storage.getItem(key),raw);assert.equal(storage.getItem(key+'-backup'),backup);}
console.log(JSON.stringify({F:report,more,dent,oldReadersProtected:true,coexistence:'not proven/conflict refused'},null,2));