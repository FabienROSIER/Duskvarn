import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {readClochesSession,presentationCloches,saveClochesSession} from '../src/cloches-session.ts';
import {excursionShoalDetail} from '../src/cloches-shore-visual.ts';
const raw=readFileSync(new URL('./fixtures/cloches-goulet-butee.v8.json',import.meta.url),'utf8').trim();
test('le vrai retour Cloches utilise sa pose actuelle et pas l’ancienne position gelée du monde',()=>{
 const s=readClochesSession(raw)!;const v=presentationCloches(s)!;
 assert.equal(saveClochesSession(s),raw);assert.equal(v.atSea,true);
 const c=s.world.chart.centers.shoal;
 assert.ok(Math.hypot(s.world.player.x-c.x,s.world.player.z-c.z)>61);
 assert.ok(Math.hypot(v.player.x-c.x,v.player.z-c.z)<26);
 assert.equal(excursionShoalDetail(v.player,c,28), 'visite');
 assert.equal(saveClochesSession(s),raw);
});
test('la rive visible garde une silhouette à distance, le vrai relief de visite à proximité et aucun lot hors de portée',()=>{
 const c={x:155,z:-2.858};
 assert.equal(excursionShoalDetail({x:c.x-67,z:c.z},c,25),'silhouette');
 assert.equal(excursionShoalDetail({x:c.x-65,z:c.z},c,25,'visite'),'visite');
 assert.equal(excursionShoalDetail({x:c.x-50,z:c.z},c,25),'visite');
 assert.equal(excursionShoalDetail({x:c.x-200,z:c.z+180},c,25),'absent');
 assert.equal(excursionShoalDetail({x:c.x-43,z:c.z+76},c,15),'absent');
 // Large camera keeps the actual coastline of southern Aulnaie in range, even near Cloches.
 assert.equal(excursionShoalDetail({x:c.x-43,z:c.z+76},c,38),'silhouette');
});
