import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld} from '../src/world.ts';
import {clochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {readNativeDentSave,readNativeMassifCampSave,saveExpedition} from '../src/expedition-save.ts';
import {ordinaryResumeDestination,alpineResumeDestination,resumeLabels} from '../src/verified-resume-destination.ts';
test('ordinary new Rivage and actual sailing to northern gate have truthful destinations without native mutation',()=>{
 const ordinary=clochesSession(newWorld(42));assert.equal(ordinaryResumeDestination(ordinary),'rivage');
 const fixtures=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
 for(const f of fixtures){const s=readClochesSession(f.source);assert.ok(s);const before=saveClochesSession(s);assert.equal(ordinaryResumeDestination(s),'sea');assert.equal(saveClochesSession(s),before);}
});
test('actual native Dent/Massif ground and sailing fixtures (seeds 42/317), not storage stage, predict the place',()=>{
 const dent=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
 for(const f of dent){const native=readNativeDentSave(f.quay);assert.equal(native.kind,'composite');if(native.kind!=='composite')throw Error('real Dent');const b=saveExpedition(native.session);assert.equal(alpineResumeDestination(native.session),'dent');assert.equal(saveExpedition(native.session),b);}
 const massif=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
 for(const seed of [42,317])for(const [kind,dest] of [['sea','sea'],['quay','massif']] as const){const native=readNativeMassifCampSave(massif[seed+'-'+kind]);assert.equal(native.kind,'composite');if(native.kind!=='composite')throw Error('real Massif');const b=saveExpedition(native.session);assert.equal(alpineResumeDestination(native.session),dest);assert.equal(saveExpedition(native.session),b);}
 assert.equal(resumeLabels.goulet,'Reprendre au Goulet');assert.equal(resumeLabels.sea,'Reprendre en mer');
});
