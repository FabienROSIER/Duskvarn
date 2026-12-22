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
export function makeCompositeCodec({legacy,migration,moulin}){
 const MAX=400_000,LEGACY_MAX=170_000,V10_MAX=340_000,encoder=new TextEncoder();
 const token='moulin-relais.v1',reserved=new Set(['dent-nav.v1','massif-nav.v1']);
 const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const exact=(x,keys)=>record(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
 const bounded=(x,n)=>typeof x==='string'&&x.length<=n&&encoder.encode(x).length<=n;
 const validToken=t=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,62}\.v[1-9][0-9]{0,3}$/.test(t);
 const preserve=(kind,raw)=>({kind,raw});
 // JSON whitespace outside strings only; does not remove duplicate keys, reorder data or change escapes.
 function compactLexical(raw){let quoted=false,escaped=false,out='';
  for(const c of raw){if(quoted){out+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;}
   else if(c==='"'){quoted=true;out+=c;}else if(c!==' '&&c!=='\n'&&c!=='\r'&&c!=='\t')out+=c;}
  return out;
 }
 function legacyFrame(raw){
  if(!bounded(raw,LEGACY_MAX))return null;
  try{const j=JSON.parse(raw);if(!record(j)||!Number.isSafeInteger(j.version)||j.version<2||j.version>9)return null;
   const session=legacy.readClochesSession(raw);if(!session)return null;
   const canonical=legacy.saveClochesSession(session);
   if(compactLexical(raw)!==canonical)return null;
   return {session,raw};
  }catch{return null;}
 }
 function moduleShape(m){return exact(m,['schema','data'])&&m.schema===1;}
 function validateMoulin(frame,entry){
  if(!moduleShape(entry))return false;
  return entry.data===null||moulin.validMoulinMachine(frame.session.world,entry.data);
 }
 function pack(prior,modules){return JSON.stringify({version:11,requires:[token],prior,modules:{moulin:modules.moulin}});}
 function inspect(raw){
  if(!bounded(raw,MAX))return preserve('invalid',raw);
  try{
   const j=JSON.parse(raw);
   if(!record(j)||!Number.isSafeInteger(j.version)||j.version<1)return preserve('invalid',raw);
   if([101,102,103,104,105,120].includes(j.version))return preserve('lab-private',raw);
   if(j.version<=9){
    const session=bounded(raw,LEGACY_MAX)?legacy.readClochesSession(raw):null;
    if(!session)return preserve(legacy.futureClochesSession(raw)?'future':'invalid',raw);
    return preserve(legacyFrame(raw)?'legacy':'legacy-preserve',raw); // opening never creates a module or serializes a save
   }
   if(j.version===10){
    if(Array.isArray(j.requires)&&j.requires.some(t=>typeof t==='string'&&t.endsWith('.rebuild1')))return preserve('lab-private',raw);
    if(!bounded(raw,V10_MAX))return preserve('invalid',raw);
    const v=migration.inspectStableMoulin(raw);
    if(v.kind!=='stable')return preserve(v.kind==='future'?'future':v.kind==='lab120'?'lab-private':'invalid',raw);
    if(migration.saveStableMoulin(v.session)!==raw)return preserve('v10-preserve',raw);
    const prior=JSON.stringify(j.prior),frame=legacyFrame(prior);
    if(!frame)return preserve('v10-preserve',raw);
    const entry={schema:1,data:j.moulin};
    if(!validateMoulin(frame,entry))return preserve('invalid',raw);
    return {kind:'moulin-v10',raw,prior,modules:{moulin:entry}};
   }
   if(j.version!==11)return preserve('future',raw);
   if(!exact(j,['version','requires','prior','modules'])||!Array.isArray(j.requires)||!j.requires.length||j.requires.length>3||!j.requires.every(validToken)||new Set(j.requires).size!==j.requires.length)return preserve('invalid',raw);
   if(j.requires.some(t=>t!==token)){
    // Reserved names are schema design, NOT implemented stable modules.
    return preserve('future',raw);
   }
   if(j.requires.length!==1||!exact(j.modules,['moulin']))return preserve('invalid',raw);
   const frame=legacyFrame(j.prior);
   if(!frame||!validateMoulin(frame,j.modules.moulin)||pack(j.prior,j.modules)!==raw)return preserve('invalid',raw);
   return {kind:'composite-v11',raw,prior:j.prior,modules:j.modules};
  }catch{return preserve('invalid',raw);}
 }
 // Test-only explicit conversion of already activated, canonical v10. No activation/install API.
 function deriveV10(raw,explicit=false){
  if(explicit!==true)return {ok:false,why:'explicit-copy-required'};
  const r=inspect(raw);if(r.kind!=='moulin-v10')return {ok:false,why:'source-preserved'};
  const next=pack(r.prior,r.modules),v=inspect(next);
  if(v.kind!=='composite-v11'||backForProof(next)!==raw)return {ok:false,why:'lossless-proof-failed'};
  return {ok:true,raw:next,source:raw};
 }
 // Equality witness only, not a production downgrade. No save sink.
 function backForProof(raw){
  const r=inspect(raw);if(r.kind!=='composite-v11')return null;
  const old=JSON.stringify({version:10,requires:[token],prior:JSON.parse(r.prior),moulin:r.modules.moulin.data});
  return inspect(old).kind==='moulin-v10'?old:null;
 }
 return {inspect,deriveV10,backForProof,legacyFrame};
}
const s=alpine.readMassifSession(F[0].raw);assert.ok(s);const v=JSON.parse(F[0].raw);const inner=JSON.parse(v.native);const prior={...s.core};delete prior.dentEngaged;delete prior.dentSeen;if(prior.excursion?.kind==='dent')delete prior.excursion;const priorRaw=privateCore.saveClochesSession(prior);const {prior:ignore,...dent}=inner.dent;const {native,version,requires,...massif}=v;const candidate=JSON.stringify({version:11,requires:['dent-nav.v1','massif-nav.v1'],prior:priorRaw,modules:{dent:{schema:1,data:dent},massif:{schema:1,data:massif}}});const a1=makeCompositeCodec({legacy,migration,moulin});assert.equal(a1.inspect(candidate).kind,'alpine-proof','A1 correctly refuses future modules; proof adapter needed');