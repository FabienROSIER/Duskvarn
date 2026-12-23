import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {readDentLabCopies} from '../../../src/expedition-dent-store.ts';
import {readExpeditionCopies} from '../../../src/expedition-store.ts';
import {readExpeditionSave,saveExpedition} from '../../../src/expedition-save.ts';
import {nativeDentDockTarget} from '../../../src/expedition-dent.ts';
import {pontonModelBlocker} from '../../../src/world.ts';
const load=f=>JSON.parse(gunzipSync(readFileSync(new URL(f,import.meta.url))));
const long=load('long-pairs.json.gz'),ponton=load('ponton-pairs.json.gz'),short=load('short-pairs.json.gz');
const sha=x=>createHash('sha256').update(x).digest('hex');
async function dent(row){
 const checked=await readDentLabCopies(row);assert.equal(checked.kind,'stable');assert.equal(saveExpedition(checked.session),row.primary);
 assert.equal(readExpeditionSave(row.primary).kind,'future');assert.equal((await readExpeditionCopies(row)).kind,'preserve');return checked.session;
}
let stages=0,dents=0;
for(const s of long.snapshots){
 const row=s.observed,a=row.raw??row.primary,b=row.backup;assert.equal(sha(a),s.primarySha256);assert.equal(sha(b),s.backupSha256);
 if(s.type==='dent'){await dent(row);dents++;}
 else {for(const raw of [a,b]){const r=readExpeditionSave(raw);assert.equal(r.kind,'legacy');assert.equal(saveExpedition(r.session),raw);}stages++;}
}
const stage=long.snapshots.filter(s=>s.type==='stage'),rows=long.snapshots.filter(s=>s.type==='dent'),last=rows.at(-1),origin=stage.at(-1);
assert.deepEqual(origin.observed,stage.at(-2).observed);
assert.equal(rows[0].observed.revision,2);assert.equal(JSON.parse(rows[0].observed.backup).prior,origin.observed.raw);
assert.equal(rows[1].observed.revision,4);assert.deepEqual(rows[1].observed,rows[2].observed);
assert.equal(long.originals.length,3);assert.ok(long.originals.every(x=>JSON.stringify(x)===JSON.stringify(long.originals[0])));
assert.equal(last.dent.data.seen,true);assert.equal(last.dent.data.trip,null);assert.equal(last.voyage.region,'shoal');assert.equal(last.voyage.nav.mode,'moored');assert.equal(last.died,0);assert.equal(last.hp,100);
console.log('long trace',long.traceSha256,'stage',stages,'Dent',dents,'legacy pairs 3 unchanged; exact source pair, genesis prior, reload rev4');
console.log('gate source t',origin.t,'final rev',last.observed.revision,'t',last.t,'HP',last.hp,'deaths',last.died,'primary',last.primarySha256,'backup',last.backupSha256);
assert.equal(ponton.snapshots.length,2);const blocked=await dent(ponton.snapshots[0].row),landed=await dent(ponton.snapshots[1].row);
assert.equal(nativeDentDockTarget(blocked),'goulet');assert.equal(pontonModelBlocker(blocked.cloches.world,false),false);assert.equal(blocked.dent.trip.nav.mode,'sailing');
assert.equal(landed.dent.trip,undefined);assert.equal(landed.cloches.world.nav.mode,'moored');assert.equal(landed.cloches.world.region,'shoal');assert.equal(landed.cloches.world.died,0);assert.deepEqual(ponton.originals[0],ponton.originals[1]);
console.log('ponton trace',ponton.traceSha256,'real target Goulet while prior dock blocker false; rev',ponton.snapshots[0].row.revision,'refused → rev',ponton.snapshots[1].row.revision,'moored; source unchanged');
const old=short.moulin.snapshots.filter(s=>s.type==='moulin'),copy=short.moulin.snapshots.find(s=>s.type==='dent');
for(const s of old){const r=await readExpeditionCopies(s.row);assert.equal(r.kind,'stable');assert.equal(saveExpedition(r.session),s.row.primary);}
await dent(copy.row);assert.deepEqual(old[0].row,old[1].row);
const e1=JSON.parse(old[0].row.primary),genesis=JSON.parse(copy.row.backup);assert.equal(copy.row.revision,2);assert.equal(genesis.prior,e1.prior);assert.deepEqual(genesis.modules.moulin,e1.modules.moulin);
const original=short.moulin.other[0].fixture.old;assert.deepEqual(short.moulin.originals[0],[original.raw,original.backup]);
console.log('moulin trace',short.moulin.traceSha256,'source rev',old[0].row.revision,'exact; Dent genesis prior/module exact; source legacy exact');
const h=short.hud.other[0].metrics;assert.equal(h.controls.length,6);assert.ok(h.controls.every(c=>c.enabled&&c.width>=44&&c.height>=44));assert.ok(h.messages.every(m=>m.solid&&!m.overflow&&m.ratio>=4.5));assert.ok(h.noIntersection&&h.inside&&h.documentFits);
console.log('HUD trace',short.hud.traceSha256,'6 controls >=44px, ratios',h.messages.map(m=>m.ratio),'zero intersection / overflow');
