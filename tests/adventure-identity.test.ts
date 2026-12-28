import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseIdentityEnvelope,encodeIdentityEnvelope,validateIdentity,stageIdFor,proofOfOrdinary,proofOfSealed,OUTER_ORDINARY_MAX,OUTER_COMPOSITE_MAX,PAIR_12_MAX} from '../src/adventure-identity.ts';
import {readCarnetBytes} from '../src/carnets-accueil.ts';
import {readNativeDentSave,readNativeMassifChantierSave} from '../src/expedition-save.ts';
import {newWorld,serialize} from '../src/world.ts';

const id='11111111-2222-4333-8444-555555555555',other='aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee';
const digest='a'.repeat(64);
const ordinary={adventureId:id,stage:'ordinary',stageId:'o-'+id,parent:null} as const;
const evidence={kind:'ordinary-pair',digest,selected:'primary',revision:null} as const;
const dent={adventureId:id,stage:'dent',stageId:'dent-'+id,parent:{relation:'dent',adventureId:id,stageId:'o-'+id,evidence}} as const;
const massif={adventureId:id,stage:'massif',stageId:'massif-'+id,parent:{relation:'massif',adventureId:id,stageId:'dent-'+id,evidence:{kind:'sealed-pair',digest,selected:'primary',revision:2}}} as const;
const payload=' { "version": 1, "other": "é" } ';
const dtoken='dent-nav.v1',mtoken='massif-nav.v1',ctoken='massif-camp-combe.v1',htoken='massif-chantier.v1';
function composite(requires:string[],modules:Record<string,unknown>,prior=payload){return JSON.stringify({version:11,requires,prior,modules});}
const dp=composite([dtoken],{dent:{schema:1,data:{}}});
const mp=composite([dtoken,mtoken,ctoken,htoken],{dent:{schema:1,data:{}},massif:{schema:1,data:{}},massifCamp:{schema:1,data:{}},massifChantier:{schema:1,data:{}}});
const raw=(identity:unknown,p=payload)=>JSON.stringify({version:12,requires:['adventure-identity.v1'],identity,payload:p});
const kind=(s:string)=>parseIdentityEnvelope(s).kind;

test('deterministic canonical v4 IDs and strict cross-fields',()=>{
 assert.equal(stageIdFor(id,'ordinary'),'o-'+id);assert.equal(stageIdFor(id,'dent'),'dent-'+id);assert.equal(stageIdFor(id,'massif'),'massif-'+id);
 for(const bad of [other.toUpperCase(),id.replace('4333','5333'),id.replace('8444','7444'),'42',''])assert.throws(()=>stageIdFor(bad,'ordinary'));
 for(const bad of ['foo','Ordinary',null])assert.throws(()=>stageIdFor(id,bad));
 for(const good of [ordinary,dent,massif,{...ordinary,adventureId:other,stageId:'o-'+other,parent:{relation:'copy',adventureId:id,stageId:'o-'+id,evidence:{...evidence,selected:'backup'}}},{...dent,parent:{relation:'copy',adventureId:null,stageId:null,evidence:{kind:'sealed-pair',digest,selected:'backup',revision:1}}}])assert.equal(validateIdentity(good),true);
 for(const bad of [
 {...ordinary,stageId:'o-'+other},{...ordinary,adventureId:other.toUpperCase()}, {...dent,parent:null},{...dent,parent:{...dent.parent,stageId:'dent-'+id}}, {...dent,parent:{...dent.parent,adventureId:other}}, {...dent,parent:{...dent.parent,evidence:{...evidence,selected:'backup'}}}, {...massif,parent:{...massif.parent,evidence:{...massif.parent.evidence,revision:0}}}, {...massif,parent:{...massif.parent,evidence:{...massif.parent.evidence,revision:1.5}}}, {...massif,parent:{...massif.parent,evidence:{...massif.parent.evidence,revision:Number.MAX_SAFE_INTEGER+1}}}, {...ordinary,parent:{relation:'copy',adventureId:id,stageId:'o-'+id,evidence}}, {...ordinary,parent:{relation:'copy',adventureId:null,stageId:'o-'+id,evidence}}, {...dent,parent:{relation:'copy',adventureId:other,stageId:'o-'+other,evidence}}, {...ordinary,parent:{relation:'copy',adventureId:null,stageId:null,evidence:{...evidence,revision:1}}}, {...ordinary,extra:0}, {...dent,parent:{...dent.parent,evidence:{...evidence,digest:'A'.repeat(64)}}}
 ])assert.equal(validateIdentity(bad),false,JSON.stringify(bad));
});
test('canonical outer only, fixed order encoder, detached readonly metadata, lexical payload exact',()=>{
 const reordered={stageId:ordinary.stageId,parent:null,stage:'ordinary',adventureId:id};
 assert.equal(encodeIdentityEnvelope(reordered,payload),raw(ordinary));
 const result=parseIdentityEnvelope(raw(ordinary));assert.equal(result.kind,'identified');
 if(result.kind==='identified'){assert.equal(result.payload,payload);assert.deepEqual(result.identity,ordinary);assert.ok(Object.isFrozen(result.identity));}
 const child=parseIdentityEnvelope(raw(dent,dp));assert.equal(child.kind,'identified');if(child.kind==='identified'){assert.ok(Object.isFrozen(child.identity.parent));assert.ok(Object.isFrozen(child.identity.parent!.evidence));}
 for(const bad of [' '+raw(ordinary),raw(reordered),raw(ordinary).replace('"version":12','"version":12,"version":12'),raw(dent,dp).replace('"relation":"dent"','"relation":"dent","relation":"dent"'),raw(dent,dp).replace('"revision":null','"revision":null,"revision":null'),raw(ordinary).replace('"payload":','"extra":1,"payload":'),raw(ordinary).replace('"adventureId"','"adventure\\u0049d"')])assert.equal(kind(bad),'invalid');
 assert.throws(()=>encodeIdentityEnvelope({...ordinary,stageId:'o-'+other},payload));
 assert.equal(parseIdentityEnvelope(raw(dent,dp),'massif').kind,'invalid');
});
test('version classifications and stage-specific structural composite; never native admission',()=>{
 for(let v=1;v<=9;v++){const p=' {"version":'+v+'} ';assert.deepEqual(parseIdentityEnvelope(p),{kind:'legacy',raw:p});assert.equal(kind(raw(ordinary,p)),'identified');}
 for(const v of [10,13,99])assert.equal(kind(JSON.stringify({version:v})),'future');
 assert.equal(kind(dp),'legacy');assert.equal(kind(raw(dent,dp)),'identified');assert.equal(kind(raw(massif,mp)),'identified');
 assert.notEqual(readNativeDentSave(dp).kind,'composite'); // deliberately minimal non-playable payload
 for(const p of [raw(ordinary),'{"version":10}',dp,mp])assert.notEqual(kind(raw(ordinary,p)),'identified');
 for(const p of [payload,mp,composite(['moulin-relais.v1'],{moulin:{schema:1,data:null}}),composite([dtoken],{massif:{}}),composite([dtoken,dtoken],{dent:{}}),composite([dtoken],{dent:{}},raw(ordinary))])assert.notEqual(kind(raw(dent,p)),'identified');
 for(const p of [dp,composite([dtoken,mtoken,htoken],{dent:{},massif:{},massifChantier:{}})])assert.notEqual(kind(raw(massif,p)),'identified');
 assert.equal(kind(raw(dent,composite([dtoken,'unknown.v1'],{dent:{schema:1,data:{}},unknown:{schema:1,data:{}}}))),'future');
 assert.equal(kind('[]'),'invalid');
});
test('bounds independent code units and UTF-8 bytes; legal maximal metadata overhead',()=>{
 assert.equal(OUTER_ORDINARY_MAX,1021024);assert.equal(OUTER_COMPOSITE_MAX,2401024);assert.equal(PAIR_12_MAX,28814336);
 const prefix='{"version":1,"pad":"',suffix='"}';
 const ascii=prefix+'x'.repeat(170000-prefix.length-suffix.length)+suffix;
 assert.equal(kind(raw(ordinary,ascii)),'identified');assert.equal(kind(raw(ordinary,ascii+' ')),'invalid');
 const multibyte=prefix+'é'.repeat(85000)+suffix;assert.ok(multibyte.length<170000);assert.equal(kind(raw(ordinary,multibyte)),'invalid');
 const c=dp.replace('é','e');const max=c+' '.repeat(400000-c.length);assert.equal(kind(raw(dent,max)),'identified');assert.equal(kind(raw(dent,max+' ')),'invalid');
 const metadata={...massif,parent:{...massif.parent,evidence:{...massif.parent.evidence,revision:Number.MAX_SAFE_INTEGER}}};assert.ok(raw(metadata,'').length<1024);
 assert.equal(kind(' '.repeat(OUTER_COMPOSITE_MAX+1)),'invalid');
});
test('ordinary proof binds two exact values and choice, synchronously snapshots before await',async()=>{
 const pair={raw:payload,backup:'{"version":1}'};const primary=pair.raw,backup=pair.backup;
 const promise=proofOfOrdinary(pair,'primary');pair.raw='{"version":2}';pair.backup='{"version":3}';
 const proof=await promise;
 const expected=createHash('sha256').update(JSON.stringify(['duskvarn-adventure-checkpoint-ordinary.v1',primary,backup,'primary'])).digest('hex');
 assert.deepEqual(proof,{kind:'ordinary-pair',digest:expected,selected:'primary',revision:null});
 assert.notEqual((await proofOfOrdinary({raw:primary,backup},'backup')).digest,proof.digest);
 await assert.rejects(proofOfOrdinary({raw:primary,backup:null},'backup'));
 await assert.rejects(proofOfOrdinary({raw:primary,backup:'x'.repeat(OUTER_ORDINARY_MAX+1)},'primary'));
});
test('sealed proof binds entire observation including both seals and row revision before await',async()=>{
 const row={schema:1,id:'dent-1',origin:'legacy-1',revision:2,primary:dp,backup:dp+' ',primarySeal:{revision:2,parent:digest,digest:'b'.repeat(64)},backupSeal:{revision:1,parent:null,digest}};
 const snapshot=structuredClone(row);const promise=proofOfSealed(row,'backup');row.revision=7;row.primarySeal.digest='c'.repeat(64);row.backup='changed';
 const s=snapshot;
 const expected=createHash('sha256').update(JSON.stringify(['duskvarn-adventure-checkpoint-sealed.v1',s.schema,s.id,s.origin,s.revision,s.primary,s.backup,[s.primarySeal.revision,s.primarySeal.parent,s.primarySeal.digest],[s.backupSeal.revision,s.backupSeal.parent,s.backupSeal.digest],'backup'])).digest('hex');
 assert.deepEqual(await promise,{kind:'sealed-pair',digest:expected,selected:'backup',revision:2});
 assert.notEqual((await proofOfSealed(snapshot,'primary')).digest,expected);
 await assert.rejects(proofOfSealed({...snapshot,revision:3},'primary'));
 await assert.rejects(proofOfSealed({...snapshot,primarySeal:{...snapshot.primarySeal,parent:'d'.repeat(64)}},'backup'));
});
test('actual old .144 readers preserve future ordinary in both copy positions and reject composite',()=>{
 const old=serialize(newWorld(42));const modern=encodeIdentityEnvelope(ordinary,old);
 for(const bytes of [{raw:modern,backup:old},{raw:old,backup:modern}]){
 const r=readCarnetBytes(bytes,true);assert.equal(r.future,true);assert.equal(r.state,null);assert.equal(r.selectedRaw,null);assert.equal(r.canRotate(old),false);assert.deepEqual(r.bytes,bytes);}
 assert.equal(readNativeDentSave(raw(dent,dp)).kind,'future');assert.equal(readNativeMassifChantierSave(raw(massif,mp)).kind,'future');
});
test('structural caps include escaped control framing and UTF8 independently',()=>{
 const inner=JSON.stringify({version:1,body:'"\\\u0000'.repeat(16000)});
 assert.equal(kind(raw(ordinary,inner)),'identified');
 assert.equal(encodeIdentityEnvelope(ordinary,inner),raw(ordinary,inner));
 const mixed=composite([dtoken,mtoken],{dent:{schema:1,data:{}},massif:{schema:1,data:{}}});
 assert.equal(kind(raw(massif,mixed)),'identified');assert.equal(kind(raw(dent,mixed)),'invalid');
 const bad=composite([dtoken,'unknown.v1\r'],{dent:{schema:1,data:{}},unknown:{schema:1,data:{}}});
 assert.equal(kind(raw(dent,bad)),'invalid');
 const max=dp.replace('é','e')+' '.repeat(400000-dp.length);
 assert.equal(kind(raw(dent,max)),'identified');assert.equal(kind(raw(dent,max.slice(0,-1)+'é')),'invalid');
 assert.throws(()=>encodeIdentityEnvelope(dent,raw(ordinary)));
});
test('proofs distinguish exact framing and seal alteration, reject invalid row key and genesis',async()=>{
 const p={raw:'{"version":1}',backup:'{"version":1} '};
 assert.notEqual((await proofOfOrdinary(p,'primary')).digest,(await proofOfOrdinary({...p,backup:p.raw},'primary')).digest);
 const seal={revision:1,parent:null,digest},row={schema:1,id:'dent-1',origin:'legacy-1',revision:1,primary:dp,backup:dp,primarySeal:seal,backupSeal:seal};
 const x=await proofOfSealed(row,'primary');assert.equal(x.revision,1);assert.ok(Object.isFrozen(x));
 for(const k of ['dent-1\r','dent-1\n','dent-1\u2028',''])await assert.rejects(proofOfSealed({...row,id:k},'primary'));
 await assert.rejects(proofOfSealed({...row,backup:dp+' '},'primary'));
 const distinct={...row,primarySeal:{...seal,digest:'b'.repeat(64)},backupSeal:{...seal,digest:'b'.repeat(64)}};
 assert.notEqual((await proofOfSealed(distinct,'primary')).digest,x.digest);
});
test('historical origin boundaries use actual legacy repository policy prefixes, not row id limit',async()=>{
 const seal={revision:1,parent:null,digest},row={schema:1,id:'d'.repeat(72),origin:'legacy-3',revision:1,primary:dp,backup:dp,primarySeal:seal,backupSeal:seal};
 for(const origin of ['legacy-1','legacy-2','legacy-3','moulin-'+'m'.repeat(72),'dent-'+'d'.repeat(72),'avent-'+id]){
  const p=await proofOfSealed({...row,origin},'primary');assert.equal(p.kind,'sealed-pair');assert.equal(p.revision,1);
 }
 for(const origin of ['moulin-'+'m'.repeat(73),'dent-'+'d'.repeat(73),'legacy-4','any-origin','moulin-','dent-','avent-'+other.toUpperCase(),'avent-'+id.replace('4333','5333')])
  await assert.rejects(proofOfSealed({...row,origin},'primary'),undefined,origin);
 await assert.rejects(proofOfSealed({...row,id:'d'.repeat(73)},'primary'));
});
test('ordinary checkpoint hashes bounded opaque unselected bytes, rejects empty selected and oversized opaque',async()=>{
 const backup='oops:'+'é'.repeat(100000);assert.ok(backup.length<170000);assert.ok(Buffer.byteLength(backup)>170000);
 const proof=await proofOfOrdinary({raw:payload,backup},'primary');
 assert.equal(proof.digest,createHash('sha256').update(JSON.stringify(['duskvarn-adventure-checkpoint-ordinary.v1',payload,backup,'primary'])).digest('hex'));
 assert.equal((await proofOfOrdinary({raw:'',backup:payload},'backup')).kind,'ordinary-pair');
 await assert.rejects(proofOfOrdinary({raw:'',backup:payload},'primary'));
 await assert.rejects(proofOfOrdinary({raw:payload,backup:'é'.repeat(OUTER_ORDINARY_MAX/2+1)},'primary'));
});
test('actual .144 sealed readers accept max-length historical origins and checkpoint proof preserves them',async()=>{
 const {readFileSync}=await import('node:fs');
 const {readNativeMassifCampSave,saveExpedition}=await import('../src/expedition-save.ts');
 const {readDentLabCopies}=await import('../src/expedition-dent-store.ts');
 const {readMassifCampLabCopies}=await import('../src/expedition-massif-store.ts');
 const fixture=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['42-sea'];
 const read=readNativeMassifCampSave(fixture);assert.equal(read.kind,'composite');if(read.kind!=='composite')assert.fail('native fixture');
 const nativeDent=saveExpedition({...read.session,massif:undefined,massifCamp:undefined,massifChantier:undefined});
 for(const [domain,origin,raw,reader] of [
  ['duskvarn-dent-v11-pair-v1','moulin-'+'m'.repeat(72),nativeDent,readDentLabCopies],
  ['duskvarn-massif-camp-v11-pair-v1','dent-'+'d'.repeat(72),fixture,readMassifCampLabCopies]
 ] as const){
  const rowId='f'.repeat(72),hash=createHash('sha256').update(JSON.stringify([domain,rowId,origin,1,null,raw])).digest('hex'),seal={revision:1,parent:null,digest:hash};
  const record={schema:1 as const,id:rowId,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
  assert.equal((await reader(record)).kind,'stable');
  const proof=await proofOfSealed(record,'primary');
  assert.equal(proof.digest,createHash('sha256').update(JSON.stringify(['duskvarn-adventure-checkpoint-sealed.v1',1,rowId,origin,1,raw,raw,[1,null,hash],[1,null,hash],'primary'])).digest('hex'));
 }
});
