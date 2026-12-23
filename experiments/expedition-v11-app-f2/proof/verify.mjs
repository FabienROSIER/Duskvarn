import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {readExpeditionSave,saveExpedition} from '../../../src/expedition-save.ts';
import {moulinView} from '../../../src/moulin.ts';
const raw=JSON.parse(readFileSync(new URL('./snapshots-44.json',import.meta.url),'utf8')),ledger=JSON.parse(readFileSync(new URL('./ledger-44.json',import.meta.url),'utf8'));assert.equal(raw.length,44);
for(const [i,r] of raw.entries()){const e=ledger[i];assert.equal(createHash('sha256').update(r.raw).digest('hex'),e.sha256);assert.equal(r.revision,e.revision);const q=readExpeditionSave(r.raw);assert.ok(q.kind==='composite');assert.equal(saveExpedition(q.session),r.raw);const v=moulinView(q.session);assert.equal(v.source+v.rack+v.issued+(q.session.moulin.job?3:0),12);assert.equal(v.dose,e.dose);assert.equal(v.rack,e.rack);assert.equal(q.session.cloches.world.t,e.t);assert.equal(q.session.cloches.world.player.hp,100);}
assert.ok(ledger.some(r=>r.region==='home'&&r.nav.mode==='moored'));assert.ok(ledger.slice(ledger.findIndex(r=>r.region==='home'&&r.nav.mode==='moored')+1).some(r=>r.region==='shoal'&&r.nav.mode==='moored'));assert.equal(ledger.at(-1).rack,9);assert.equal(ledger.at(-1).issued,0);
console.log('44/44 native exact snapshots and twelve-wood ledger; true outward/return; observed nine plank rack, not twelve.');
