import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/adventure-preservation.ts';
import {readClochesSession,readIdentifiedClochesSession} from '../src/cloches-session.ts';
import {readIdentifiedDentSave} from '../src/adventure-codec.ts';
import {inspectAlpinePairFile} from '../src/alpine-pair-files.ts';
import {parseIdentityEnvelope,PAIR_12_MAX} from '../src/adventure-identity.ts';
import {readIdentifiedDentPair} from '../src/adventure-pair-store.ts';
const ordinary={namespace:'legacy',profile:'production',stage:'ordinary',slot:'1'} as const;
const dent={namespace:'identified',profile:'j6-lab',stage:'dent'} as const;
function encoded(r:ReturnType<typeof p.encodeOrdinaryPreservation>){assert.equal(r.kind,'encoded');if(r.kind!=='encoded')throw Error('preservation refused');return r.raw;}
test('exact ordinary copies preserve BOM, CRLF, NUL, lone high and low surrogates, null and empty distinctly',()=>{
 const raw='\uFEFF{\r\n\u0000\uD800X\uDC00}',out=encoded(p.encodeOrdinaryPreservation({raw,backup:''},ordinary));
 assert.ok(out.includes('\\ud800')&&out.includes('\\udc00'));
 assert.deepEqual(p.inspectPreservation(out)?.copies,{primary:{kind:'value',value:raw},backup:{kind:'value',value:''}});
 const empty=encoded(p.encodeOrdinaryPreservation({raw:null,backup:''},ordinary));
 assert.deepEqual(p.inspectPreservation(empty)?.copies,{primary:{kind:'value',value:null},backup:{kind:'value',value:''}});
});
test('opaque alpine preserves exact available copies and JSON-safe row metadata, including dangerous key as plain data',()=>{
 const record=JSON.parse('{"primary":"\ud800","backup":"","id":"opaque","revision":4,"primarySeal":{"digest":"unknown"},"__proto__":{"safe":true},"extra":[1,null,"x"]}');
 const r=p.encodeAlpinePreservation(record,dent);assert.equal(r.kind,'encoded');if(r.kind!=='encoded')throw Error('refused');
 const v=p.inspectPreservation(r.raw);assert.ok(v);assert.deepEqual(v.copies,{primary:{kind:'value',value:'\uD800'},backup:{kind:'value',value:''}});
 assert.equal(v.metadata.kind,'complete');if(v.metadata.kind==='complete'){assert.equal((v.metadata.value as any).id,'opaque');assert.equal(Object.hasOwn(v.metadata.value as object,'__proto__'),true);assert.deepEqual((v.metadata.value as any).extra,[1,null,'x']);}
 assert.equal(({} as any).safe,undefined);
});
test('unrepresentable row metadata is explicit, never silently normalized and getters never execute',()=>{
 let getters=0;const r=p.encodeAlpinePreservation({primary:'kept\uD800',backup:null,extra:1n,typed:new Uint8Array([1,2]),get trapped(){getters++;return 'secret';}},dent);
 assert.equal(r.kind,'encoded');if(r.kind!=='encoded')throw Error('refused');const v=p.inspectPreservation(r.raw);assert.equal(v?.metadata.kind,'unsupported');assert.equal(v?.copies.primary.kind,'value');assert.equal(v?.copies.backup.kind,'value');assert.equal(getters,0);
 const inaccessible=p.encodeAlpinePreservation({get primary(){getters++;return 'no';},backup:'preserved'},dent);assert.equal(inaccessible.kind,'encoded');if(inaccessible.kind==='encoded')assert.deepEqual(p.inspectPreservation(inaccessible.raw)?.copies.primary,{kind:'unsupported'});assert.equal(getters,0);
});
test('metadata-only JSON row remains distinguishable from unavailable payload; entirely unreadable row refused',()=>{
 const r=p.encodeAlpinePreservation({id:'migration',opaque:true},dent);assert.equal(r.kind,'encoded');if(r.kind==='encoded'){const v=p.inspectPreservation(r.raw);assert.deepEqual(v?.copies,{primary:{kind:'missing'},backup:{kind:'missing'}});assert.equal(v?.metadata.kind,'complete');}
 assert.equal(p.encodeAlpinePreservation({big:1n},dent).kind,'refused');
 assert.equal(p.encodeOrdinaryPreservation({raw:'yes',backup:undefined} as any,ordinary).kind,'refused');
});
test('all preserved packages are explicitly nonplayable by legacy and identified readers',async()=>{
 const raw=encoded(p.encodeOrdinaryPreservation({raw:'{"version":9}',backup:null},ordinary));
 assert.equal(readClochesSession(raw),null);assert.equal(readIdentifiedClochesSession(raw),null);assert.equal(inspectAlpinePairFile(raw),null);assert.equal(parseIdentityEnvelope(raw).kind,'invalid');assert.notEqual(readIdentifiedDentSave(raw).kind,'composite');assert.equal((await readIdentifiedDentPair(JSON.parse(raw),'production')).kind,'preserve');
});
test('reject duplicate keys, alternate lexical form, malformed discriminants and over-bound input instead of truncating',()=>{
 const raw=encoded(p.encodeOrdinaryPreservation({raw:'payload',backup:null},ordinary));
 assert.equal(p.inspectPreservation(raw.replace('"format":','"format":"forged","format":')),null);
 assert.equal(p.inspectPreservation(' '+raw),null);
 assert.equal(p.inspectPreservation(raw.replace('"ordinary"','"invalid"')),null);
 const large=p.encodeOrdinaryPreservation({raw:'a'.repeat(PAIR_12_MAX+1),backup:'not truncated'},ordinary);assert.equal(large.kind,'refused');
});
test('legacy alpine scope reflects historical shared catalogue, and nonstring JSON copies remain explicit data',()=>{
 const scope={namespace:'legacy',profile:null,stage:'massif'} as const;
 const r=p.encodeAlpinePreservation({primary:{version:99},backup:42,revision:7},scope);assert.equal(r.kind,'encoded');if(r.kind==='encoded'){
  const v=p.inspectPreservation(r.raw);assert.deepEqual(v?.copies,{primary:{kind:'json',value:{version:99}},backup:{kind:'json',value:42}});assert.deepEqual(v?.scope,scope);assert.equal(v?.metadata.kind,'complete');
 }
 assert.equal(p.encodeAlpinePreservation({primary:'a'}, {...scope,profile:'production'}).kind,'refused');
});
test('metadata with nonfinite values, negative zero, cycles or shared alias is explicitly unsupported rather than lossy',()=>{
 const a:any={};a.self=a;const shared={x:1};for(const extra of [Infinity,-0,a,{a:shared,b:shared},new Date(0)]){
  const r=p.encodeAlpinePreservation({primary:'raw',backup:null,extra},dent);assert.equal(r.kind,'encoded');if(r.kind==='encoded')assert.equal(p.inspectPreservation(r.raw)?.metadata.kind,'unsupported');
 }
});
test('inspection rejects alternate copy key order and UTF8 excess before accepting a complete format',()=>{
 const raw=encoded(p.encodeOrdinaryPreservation({raw:'p',backup:null},ordinary));
 assert.equal(p.inspectPreservation(raw.replace('{"kind":"value","value":"p"}','{"value":"p","kind":"value"}')),null);
 const utf8TooLarge=p.encodeOrdinaryPreservation({raw:'é'.repeat(Math.floor(PAIR_12_MAX/2)+1),backup:null},ordinary);assert.deepEqual(utf8TooLarge,{kind:'refused',reason:'oversized'});
});
test('genuine identified reader opaque observation can be preserved without misrepresenting metadata',async()=>{
 const observed={primary:'opaque\uD800',backup:'other\uDC00',id:'future',schema:88,extra:{counter:1n,typed:new Uint8Array([0,255])}};
 const outcome=await readIdentifiedDentPair(observed,'production');assert.equal(outcome.kind,'preserve');if(outcome.kind!=='preserve')throw Error('not preserved');
 const r=p.encodeAlpinePreservation(outcome.observed,{namespace:'identified',profile:'production',stage:'dent'});assert.equal(r.kind,'encoded');if(r.kind==='encoded'){
  const v=p.inspectPreservation(r.raw);assert.deepEqual(v?.copies,{primary:{kind:'value',value:observed.primary},backup:{kind:'value',value:observed.backup}});assert.equal(r.complete,false);assert.equal(v?.metadata.kind,'unsupported');
 }
});
