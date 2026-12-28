import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atlasCloches} from '../src/cloches-atlas.ts';
import {archipelagoSheet} from '../src/carnet.ts';
import {clochesIsland} from '../src/cloches-island-trial.ts';
import {clochesSession,readClochesSession,saveClochesSession,poseClochesSession,clochesPassageDisponible,interactClochesSession,presentationCloches,chooseClochesCap,type ClochesSession} from '../src/cloches-session.ts';
import {forgeSites,forgeLearned,forgeAction} from '../src/fours.ts';
import {serialize} from '../src/world.ts';
import {journey,row,walkCloches} from './arpenteur-fixture.ts';
import {fixtureEtapesFours} from './fours-fixture.ts';
import {trace233} from './fixtures/cloches-rock.ts';

const hint=(s:ClochesSession)=>atlasCloches(s)?.explorationHint;
const before=(s:ClochesSession)=>({raw:saveClochesSession(s),pose:poseClochesSession(s),possible:clochesPassageDisponible(s),work:forgeAction(s)?.kind,cap:presentationCloches(s)?.cap});
const pure=(s:ClochesSession)=>{const a=before(s);const value=hint(s);assert.deepEqual(before(s),a);return value;};
const old=(seed:number)=>readClochesSession(readFileSync(new URL('./fixtures/fours-apres-cite-'+seed+'.v7.json',import.meta.url),'utf8'))!;
for(const seed of [42,233])test('après la Cité, une piste facultative vers un atelier sur les Cloches déjà repérées '+seed,()=>{
 const s=old(seed),raw=saveClochesSession(s);assert.ok(s.world.cite);assert.equal(s.seen,true);assert.equal(forgeLearned(s),false);assert.equal(s.excursion,undefined);
 const a=atlasCloches(s)!;assert.ok(a.marks.some(m=>m.id==='cloches'));
 assert.match(pure(s)??'',/atelier.*ouest.*Cloches.*sud du Goulet.*Prendre la passe/);
 assert.doesNotMatch(hint(s)??'',/fer tordu|chauffer|enclume|sabots|restaurer|1 bois/i);
 assert.equal(saveClochesSession(s),raw);
 // Le même carnet moteur sans l'enveloppe de découverte Cloches est le parcours historique.
 const plain=clochesSession(s.world);assert.equal(saveClochesSession(plain),serialize(s.world));
 assert.match(pure(plain)??'',/sud du Goulet.*autres terres.*Prendre la passe/);
 assert.doesNotMatch(hint(plain)??'',/Cloches|Fours|atelier/i);
 const unknown=atlasCloches(plain)!;assert.deepEqual(unknown.coasts,archipelagoSheet(plain.world)!.coasts);
 assert.deepEqual(unknown.marks,archipelagoSheet(plain.world)!.marks);
 assert.equal(chooseClochesCap(plain,'cloches'),false);
});
test('première traversée inconnue déjà engagée : pas de nouvelle révélation ni de rappel de la passe prise',()=>{
 const s=trace233();assert.equal(s.seen,undefined);assert.equal(presentationCloches(s)?.atSea,true);
 assert.equal(pure(s),undefined);assert.equal(atlasCloches(s)?.coasts.some(c=>c.id==='cloches'),false);
 assert.equal(chooseClochesCap(s,'cloches'),false);
});
for(const seed of [42,233])test('atelier réellement à l’ouest du quai après vrai premier accostage, indice sud disparu après apprentissage, nord conservé '+seed,()=>{
 const {session:s}=journey(seed);assert.ok(s.seen);assert.equal(s.world.cite,undefined);assert.equal(forgeLearned(s),false);
 const dock=clochesIsland(seed).dock.land,sites=forgeSites(seed);
 assert.ok(Object.values(sites).every(p=>p.x<dock.x));
 assert.match(pure(s)??'',/atelier.*ouest.*quai/);assert.doesNotMatch(hint(s)??'',/Prendre la passe/);
 // Une vraie marche du quai à la latte, sans téléportation ni chemin imposé.
 walkCloches(s,{x:sites.four.x,z:sites.latte.z-2},.8);walkCloches(s,sites.latte,.45);
 assert.equal(forgeAction(s)?.kind,'latte');assert.equal(forgeAction(s)?.ready,true);
 const learned=fixtureEtapesFours(seed).session;assert.ok(forgeLearned(learned));
 assert.match(pure(learned)??'',/nord du Goulet/);assert.doesNotMatch(hint(learned)??'',/atelier.*ouest/);
});
test('le feuillet réserve une note passive, cachée par défaut, avant le comparateur et après les caps',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),key=html.slice(html.indexOf('class="chart-key"'),html.indexOf('id="map-relays"'));
 assert.match(key,/id="map-cloches-cap".*<p id="map-exploration-hint"[^>]*hidden[^>]*><\/p>.*id="map-legend"/);
});
