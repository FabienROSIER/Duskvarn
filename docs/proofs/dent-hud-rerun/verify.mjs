import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {readDentLabCopies} from '../../../src/expedition-dent-store.ts';
import {readExpeditionCopies} from '../../../src/expedition-store.ts';
import {readExpeditionSave,saveExpedition} from '../../../src/expedition-save.ts';
const p=JSON.parse(gunzipSync(readFileSync(new URL('actual-pairs.json.gz',import.meta.url))));
const sha=x=>createHash('sha256').update(x).digest('hex');
for(const [name,result] of Object.entries(p)){
 const count={stage:0,dent:0,moulin:0};
 for(const s of result.snapshots){
  const row=s.observed,a=row.raw??row.primary,b=row.backup;
  assert.equal(sha(a),s.primarySha256);assert.equal(sha(b),s.backupSha256);count[s.type]++;
  if(s.type==='dent'){
   const checked=await readDentLabCopies(row);assert.equal(checked.kind,'stable');assert.equal(saveExpedition(checked.session),a);
   assert.equal(readExpeditionSave(a).kind,'future');assert.equal((await readExpeditionCopies(row)).kind,'preserve');
  }else if(s.type==='moulin'){
   const checked=await readExpeditionCopies(row);assert.equal(checked.kind,'stable');assert.equal(saveExpedition(checked.session),a);
  }else for(const raw of [a,b]){const checked=readExpeditionSave(raw);assert.equal(checked.kind,'legacy');assert.equal(saveExpedition(checked.session),raw);}
 }
 console.log(name,'trace',result.traceSha256,'observations',count);
}
const stage=p.long.snapshots.filter(s=>s.type==='stage'),dent=p.long.snapshots.filter(s=>s.type==='dent'),last=dent.at(-1),origin=stage.at(-1);
assert.deepEqual(origin.observed,stage.at(-2).observed);
// First observation is rev3 (backup rev2), not genesis. Do not pretend its prior is the genesis.
const sourceWorld=JSON.parse(origin.observed.raw),firstPrior=JSON.parse(JSON.parse(dent[0].observed.backup).prior);
const firstDelta=firstPrior.t-sourceWorld.t;
assert.equal(dent[0].observed.revision,3);assert.ok(firstDelta>0&&firstDelta<1);
assert.deepEqual(firstPrior.voyage,sourceWorld.voyage);assert.deepEqual(firstPrior.bag,sourceWorld.bag);
assert.equal(firstPrior.seed,sourceWorld.seed);assert.equal(firstPrior.player.x,sourceWorld.player.x);assert.equal(firstPrior.player.z,sourceWorld.player.z);assert.equal(firstPrior.player.a,sourceWorld.player.a);
console.log('first observed Dent rev3 backup rev2, native elapsed from stage',firstDelta,'identical pose/bag/nav; genesis unobserved in this rerun');
assert.deepEqual(dent[1].observed,dent[2].observed);
assert.equal(p.long.originals.length,3);assert.ok(p.long.originals.every(x=>JSON.stringify(x)===JSON.stringify(p.long.originals[0])));
assert.equal(last.dent.data.seen,true);assert.equal(last.dent.data.trip,null);assert.equal(last.voyage.region,'shoal');assert.equal(last.voyage.nav.mode,'moored');assert.equal(last.died,0);assert.equal(last.hp,100);
console.log('long source exact, reload exact rev',dent[1].observed.revision,'gate t',origin.t,'final rev',last.observed.revision,'t',last.t,'HP',last.hp,'deaths',last.died,'primary',last.primarySha256,'backup',last.backupSha256);
const old=p.moulin.snapshots.filter(s=>s.type==='moulin'),copy=p.moulin.snapshots.find(s=>s.type==='dent');
assert.deepEqual(old[0].observed,old[1].observed);
const e1=JSON.parse(old[0].observed.primary),genesis=JSON.parse(copy.observed.backup);
assert.equal(genesis.prior,e1.prior);assert.deepEqual(genesis.modules.moulin,e1.modules.moulin);
const original=p.moulin.other[0].fixture.old;assert.deepEqual(p.moulin.originals[0],[original.raw,original.backup]);
console.log('paid Moulin exact source rev',old[0].observed.revision,'prior/module genesis exact; historical primary & backup exact');
const h=p.hud.other[0].metrics;assert.equal(h.controls.length,6);assert.ok(h.controls.every(c=>c.enabled&&c.width>=44&&c.height>=44));assert.ok(h.messages.every(m=>m.solid&&!m.overflow&&m.ratio>=4.5));assert.ok(h.noIntersection&&h.inside&&h.documentFits);
console.log('HUD 6 controls >=44px, solid contrast',h.messages.map(m=>m.ratio),'intersections/overflow zero');
