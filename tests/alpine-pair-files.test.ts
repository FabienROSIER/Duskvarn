import {test} from 'node:test';import assert from 'node:assert/strict';
import {inspectAlpinePairFile,preserveAlpinePairFile,MAX_ALPINE_PAIR_FILE} from '../src/alpine-pair-files.ts';
import {makeTrialBorrowFullUiRepo} from './alpine-trial-fixture.ts';
import {readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';import {stepExpeditionSession} from '../src/expedition-session.ts';
test('real sealed pair preservation roundtrip, newer occupied origin refuses importing earlier bytes',async()=>{
 const q=await makeTrialBorrowFullUiRepo();try{const old=await q.repo.exportCopy(q.row),read=readNativeDentSave(q.row.primary);assert.ok(read.kind==='composite');assert.deepEqual(inspectAlpinePairFile(old),{kind:'dent',needsJ6:false});assert.equal(preserveAlpinePairFile('dent',q.row),old);
 stepExpeditionSession(read.session,.5,{steer:0,throttle:0});const newer=await q.repo.save(q.row,saveExpedition(read.session));assert.ok(newer.revision>q.row.revision);const newerBundle=await q.repo.exportCopy(newer);await assert.rejects(q.repo.importCopy(old,true));assert.deepEqual(await q.repo.get(newer.id),newer);await assert.rejects(q.repo.importCopy(newerBundle,true));assert.deepEqual(await q.repo.get(newer.id),newer);
 const tampered={...newer,primary:newer.primary+' '};const raw=preserveAlpinePairFile('dent',tampered);assert.deepEqual(inspectAlpinePairFile(raw),{kind:'dent',needsJ6:false});await assert.rejects(q.repo.importCopy(raw,true));assert.deepEqual(await q.repo.get(newer.id),newer);
 }finally{q.close();}
});
test('format discrimination never qualifies a nested J6 marker and preserves untouched strings',()=>{
 const claimed=JSON.stringify({version:11,prior:JSON.stringify({j6:{version:2}})}),row={id:'opaque',origin:'legacy-1',revision:2,primary:claimed,backup:'opaque old bytes'};const raw=preserveAlpinePairFile('massif',row);assert.deepEqual(inspectAlpinePairFile(raw),{kind:'massif',needsJ6:true});assert.deepEqual(JSON.parse(raw).record,row);assert.equal(inspectAlpinePairFile('x'.repeat(MAX_ALPINE_PAIR_FILE+1)),null);assert.equal(inspectAlpinePairFile(JSON.stringify({format:'other',record:row})),null);assert.equal(inspectAlpinePairFile(JSON.stringify({format:'duskvarn-dent-pair.v1',record:row,extra:1})),null);
});
