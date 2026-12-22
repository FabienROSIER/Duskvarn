import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixtureEtapesFours} from './fours-fixture.ts';
import {forgeAction,forgeView} from '../src/fours.ts';
import {saveClochesSession,interactClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {fourSansPreparation} from './four-hint-fixture.ts';
for(const seed of [42,233])test('four froid sans préparation : nommer le fer tordu au sol, sans action ni dépense '+seed,()=>{
 const s=fourSansPreparation(seed),raw=saveClochesSession(s),a=forgeAction(s)!;
 assert.equal(a.kind,'heat');assert.equal(a.label,'Chauffer');assert.equal(a.ready,false);
 assert.equal(a.hint,'Four · prépare le fer tordu au sol.');
 assert.deepEqual(interactClochesSession(s),{ok:false,why:a.hint});assert.equal(saveClochesSession(s),raw);
 // Le même cycle natif conserve les étapes et coûts, sans déduire une recette du seul texte.
 const stages=fixtureEtapesFours(seed),ready=readClochesSession(stages.four)!;
 assert.equal(forgeAction(ready)?.hint,'Chauffer le fer · 1 bois.');assert.equal(forgeAction(ready)?.ready,true);
 const wood=ready.world.bag.bois;assert.ok(interactClochesSession(ready).ok);assert.equal(ready.world.bag.bois,wood-1);
 assert.equal(forgeView(ready).work,'prepared');assert.equal(forgeAction(ready)?.hint,'La pièce est prête pour l’enclume.');
});
