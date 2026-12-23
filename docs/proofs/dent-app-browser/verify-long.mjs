import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {readDentLabCopies} from '../../../src/expedition-dent-store.ts';
import {readExpeditionSave,readNativeDentSave,saveExpedition} from '../../../src/expedition-save.ts';
const proof=JSON.parse(gunzipSync(readFileSync(new URL('long-green-pairs.json.gz',import.meta.url))));
const sha=x=>createHash('sha256').update(x).digest('hex');
let stage=0,dent=0;
for(const snap of proof.snapshots){
 const row=snap.observed,a=row.raw??row.primary,b=row.backup;
 assert.equal(sha(a),snap.primarySha256);assert.equal(sha(b),snap.backupSha256);
 if(snap.type==='dent'){
  const checked=await readDentLabCopies(row);assert.equal(checked.kind,'stable');
  assert.equal(readExpeditionSave(a).kind,'future');assert.equal(saveExpedition(checked.session),a);dent++;
 }else{
  for(const raw of [a,b]){const read=readExpeditionSave(raw);assert.equal(read.kind,'legacy');assert.equal(saveExpedition(read.session),raw);}stage++;
 }
}
assert.equal(proof.originals.length,3);assert.ok(proof.originals.every(p=>JSON.stringify(p)===JSON.stringify(proof.originals[0])));
const rows=proof.snapshots.filter(x=>x.type==='dent'),last=rows.at(-1),initial=rows[0],prior=JSON.parse(initial.observed.backup).prior;
const stages=proof.snapshots.filter(x=>x.type==='stage'),source=stages.at(-1);
assert.deepEqual(source.observed,stages.at(-2).observed);
assert.equal(rows[1].observed.revision,4);assert.deepEqual(rows[1].observed,rows[2].observed);
assert.equal(prior,source.observed.raw);
assert.equal(last.dent.data.seen,true);assert.equal(last.dent.data.trip,null);assert.equal(last.voyage.region,'shoal');assert.equal(last.voyage.nav.mode,'moored');assert.equal(last.died,0);
console.log('trace SHA256',proof.traceSha256);
console.log('exact snapshots',proof.snapshots.length,'stage',stage,'Dent',dent,'original observations',proof.originals.length,'unchanged');
console.log('source pair exact before/after; reload pair rev4 exact before explicit resume');
console.log('consent prior exact',sha(prior),'stage time',source.t,'first Dent rev',initial.observed.revision,'t',initial.t);
console.log('final rev',last.observed.revision,'t',last.t,'HP',last.hp,'deaths',last.died,'primary',last.primarySha256,'backup',last.backupSha256);
