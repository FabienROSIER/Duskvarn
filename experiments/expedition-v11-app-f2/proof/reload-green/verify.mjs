import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {readExpeditionSave,saveExpedition} from '../../../../src/expedition-save.ts';
import {moulinView} from '../../../../src/moulin.ts';
const raw=JSON.parse(readFileSync(new URL('./snapshots.json',import.meta.url),'utf8')),ledger=JSON.parse(readFileSync(new URL('./ledger.json',import.meta.url),'utf8'));assert.equal(raw.length,51);
const sha=s=>createHash('sha256').update(s).digest('hex');
for(const [i,r] of raw.entries()){const e=ledger[i];assert.equal(sha(r.raw),e.sha256);assert.equal(sha(r.backup),e.backupSha256);assert.equal(r.revision,e.revision);
 for(const bytes of [r.raw,r.backup]){const q=readExpeditionSave(bytes);assert.ok(q.kind==='composite');assert.equal(saveExpedition(q.session),bytes);}
 const q=readExpeditionSave(r.raw),v=moulinView(q.session);assert.equal(v.source+v.rack+v.issued+(q.session.moulin.job?3:0),12);assert.equal(v.dose,e.dose);assert.equal(v.rack,e.rack);assert.equal(q.session.cloches.world.t,e.t);assert.equal(q.session.cloches.world.player.hp,100);
}
const home=ledger.findIndex(r=>r.region==='home'&&r.nav.mode==='moored');assert.ok(home>=0);assert.ok(ledger.slice(home+1).some(r=>r.region==='shoal'&&r.nav.mode==='moored'));
const full=ledger.find(r=>r.rack===12),last=ledger.at(-1);assert.equal(full.completed,4);assert.equal(last.rack,0);assert.equal(last.issued,12);assert.equal(last.planches-full.planches,12);assert.equal(last.backupSha256,full.sha256);
console.log('51/51 exact primary/backup snapshots;12 wood conserved; real outward/return; rack12 -> issued12, stock +12, backup exact.');
