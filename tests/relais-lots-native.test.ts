import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import * as carnet from '../src/carnet.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {returnLot,sailRelais} from './relais-lots-fixture.ts';
import {avancer,marcher} from './premiere-nuit-fixture.ts';
import {mixedCoveredCamp} from './auvent-debit-fixture.ts';
const lot=(remaining:number,amount=3,count=1)=>({job:'sciage',name:'Débit',output:'planche',amount,count,minSeconds:remaining,maxSeconds:remaining});
function exact(raw:string){const s=g.restore(raw)!;assert.ok(s);assert.equal(g.serialize(s),raw);return s;}
function relays(s:g.State,excursion=false){const raw=g.serialize(s),v=carnet.shoreRelays(s,excursion);assert.equal(g.serialize(s),raw);return v;}
function lots(s:g.State){return relays(s)?.[1].lots;}
for(const seed of [42,233])test('retour payé Goulet '+seed+' : lot lancé, maturation, reprise, retrait local et disparition exacte',()=>{
 const r=returnLot(seed,s=>assert.equal(relays(s),null));
 const before=exact(r.before),running=exact(r.running),pending=exact(r.pending),mature=exact(r.mature);
 assert.equal(lots(before),undefined);assert.deepEqual(lots(running),[lot(45)]);
 const remaining=Math.ceil(g.production(pending.buildings.find(b=>b.id===r.id)!,pending.t)!.remaining);
 assert.deepEqual(lots(pending),[lot(remaining)]);
 assert.deepEqual(lots(mature),[lot(0)]);
 assert.equal(relays(mature)?.[0].lots,undefined);
 const bytes=g.serialize(mature);assert.ok(!g.manage(mature,r.id,'collect').ok);assert.equal(g.serialize(mature),bytes);
 sailRelais(mature,'shoal',s=>assert.equal(relays(s),null));
 const saw=mature.buildings.find(b=>b.id===r.id)!;marcher(mature,saw,2.7);
 assert.equal(g.stock(mature).planche,0);assert.ok(g.manage(mature,saw.id,'collect').ok);assert.equal(g.stock(mature).planche,3);
 assert.equal(lots(mature),undefined);const final=g.serialize(mature);assert.ok(!g.manage(mature,saw.id,'collect').ok);assert.equal(g.serialize(mature),final);
 assert.equal(g.serialize(g.restore(final)!),final);assert.equal(mature.player.hp,100);assert.equal(mature.died,0);
});
test('le carnet n’annonce rien avant découverte, en excursion réelle et ne promet aucun retrait avec stock saturé',()=>{
 // Authentic 3014 fixture with real mature lots and 97 acquired planks.
 const raw=readFileSync(new URL('./fixtures/lot-retirable-stock-3014.v1.json',import.meta.url),'utf8').trimEnd(),s=exact(raw);
 assert.equal(s.shoalVisited,false);assert.equal(relays(s),null);
 const summary=carnet.relayLots(s.buildings,s.t);assert.deepEqual(summary,[lot(0),{job:'lin',name:'Lin',output:'fibre',amount:5,count:1,minSeconds:0,maxSeconds:0}]);
 assert.equal(carnet.relayLotText(summary[0]),'Lot mûr · Débit · 3 planches · Retrait sur place, selon place disponible.');
 const saw=s.buildings.find(b=>b.kind==='scierie')!;assert.equal(g.stock(s).planche,97);
 assert.ok(!g.manage(s,saw.id,'collect').ok);assert.equal(g.serialize(s),raw);
 const excerpt=readFileSync(new URL('./fixtures/cloches-goulet-butee.v8.json',import.meta.url),'utf8'),session=readClochesSession(excerpt)!;
 assert.ok(session.excursion);assert.equal(saveClochesSession(session),excerpt);
 assert.equal(relays(session.world,true),null);assert.equal(saveClochesSession(session),excerpt);
});
test('durée effective native sous auvent et amélioration II, pas d’arrondi prématuré',()=>{
 // Existing focused synthetic setup with true paid structures and real paid batch;
 // not a claim of campaign journey. No new flags or stock assignment in this test.
 const {s,saw}=mixedCoveredCamp(g);
 assert.equal(g.production(saw,s.t)?.remaining,40.5);assert.deepEqual(carnet.relayLots([saw],s.t),[lot(41)]);
 avancer(s,40.25);assert.deepEqual(carnet.relayLots([saw],s.t),[lot(1)]);
 avancer(s,.26);assert.deepEqual(carnet.relayLots([saw],s.t),[lot(0)]);
 // Move via actual native walking, not teleporting at time of transaction.
 marcher(s,saw,2.7);assert.ok(g.manage(s,saw.id,'collect').ok);
 assert.ok(g.manage(s,saw.id,'improve').ok);assert.ok(g.manage(s,saw.id,'sciage').ok);
 assert.equal(g.production(saw,s.t)?.remaining,20.25);assert.deepEqual(carnet.relayLots([saw],s.t),[lot(21)]);
 const raw=g.serialize(s);assert.deepEqual(carnet.relayLots([saw],s.t),[lot(21)]);assert.equal(g.serialize(s),raw);
 assert.equal(carnet.relayLotText(lot(45)),'Lot en cours · Débit · 3 planches · 45 s jeu');
});
test('deux vrais lots de débit payés sur la même rive groupés par maturité sans additionner le stock',()=>{
 // Focused native fixture, no new stock/position assignment. Second saw is actually paid.
 const {s,saw}=mixedCoveredCamp(g),wood=s.bag.bois,plans=g.stock(s).planche;
 assert.ok(g.place(s,'scierie',{x:-38,z:.5},0).ok);
 const second=s.buildings.at(-1)!;assert.ok(g.manage(s,second.id,'sciage').ok);
 assert.equal(s.bag.bois,wood-9);assert.equal(g.stock(s).planche,plans);
 const grouped={...lot(41,6,2),maxSeconds:45};
 assert.deepEqual(carnet.relayLots([saw,second],s.t),[grouped]);
 assert.equal(carnet.relayLotText(grouped),'2 lots en cours · Débit · 6 planches · 41–45 s jeu');
 avancer(s,40.6);const split=carnet.relayLots([saw,second],s.t);
 assert.deepEqual(split,[lot(0),lot(5)]);
 assert.equal(g.stock(s).planche,plans);
});
