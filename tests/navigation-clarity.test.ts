import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as UI from '../src/carte-ui.ts';
import {clochesSession,readClochesSession,saveClochesSession,interactClochesSession} from '../src/cloches-session.ts';
import {boatPose,choosePassage,voyageStatus} from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
import {premierAccostage} from './defile-fixture.ts';
import {row} from './arpenteur-fixture.ts';
import {trace233} from './fixtures/cloches-rock.ts';

for(const origin of ['home','shoal'] as const)test('les deux passes sont des repères facultatifs depuis '+origin,()=>{
 const w=origin==='home'?matinSansHache(42):premierAccostage(42),s=clochesSession(w);
 if(origin==='home'){marcher(w,bouche(w),.52);marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);}
 assert.equal(typeof UI.maritimeChartCopy,'function','la carte doit expliquer la liberté de navigation');
 for(const passage of ['large','chenal'] as const){assert.ok(choosePassage(w,passage).ok);const before=saveClochesSession(s),copy=UI.maritimeChartCopy(s,false);assert.match(copy.note,/repères conseillés/i);assert.match(copy.aria,/pas obligatoires/i);assert.equal(saveClochesSession(s),before);}
 assert.ok(interactClochesSession(s).ok);const b=boatPose(w),outside={x:b.x+(origin==='home'?8:-8),z:b.z-12};row(s,outside);const before=saveClochesSession(s),v=voyageStatus(w),copy=UI.maritimeChartCopy(s,true);
 assert.match(copy.note,/Navigation libre près des côtes/i);assert.match(copy.aria,/repères conseillés/i);
 assert.match(UI.maritimePassageDirection(v),origin==='home'?/vers le Goulet/:/vers le Rivage/);assert.equal(saveClochesSession(s),before);assert.deepEqual(voyageStatus(w),v);
});
test('la carte conserve le secret de la première excursion et sépare les Cloches de la liaison historique',()=>{
 const unknown=trace233(),known=readClochesSession(readFileSync(new URL('./fixtures/cloches-retour-neutre.v8.json',import.meta.url),'utf8'))!;
 for(const s of [unknown,known]){const raw=saveClochesSession(s),copy=UI.maritimeChartCopy(s,true);assert.match(copy.note,/ne guide pas ce trajet/);assert.equal(saveClochesSession(s),raw);if(!s.seen)assert.doesNotMatch(copy.aria,/Cloches/);else assert.match(copy.aria,/Cloches/);}
});
test('les textes sont reliés aux surfaces réelles et conservent le guidage natif',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),map=readFileSync(new URL('../src/carte-ui.ts',import.meta.url),'utf8');
 assert.match(html,/Itinéraires conseillés/);assert.match(main,/maritimePassageDirection\(voyage\)/);assert.match(map,/maritimeChartCopy\(active,sea\)/);assert.match(main,/Roche · recule puis longe le bord/);assert.match(main,/direct\(voyage.target,tip\+targetLabel/);
});

import * as W from '../src/world.ts';
import {fastReturnToOrigin} from './audit-155-return-fixture.ts';
for(const seed of [42,233])for(const origin of ['home','shoal'] as const)test('annuler le départ en revenant trop vite vers la cale '+origin+' · graine '+seed,()=>{
 const s=fastReturnToOrigin(seed,origin),raw=W.serialize(s),berth=s.chart.docks[origin].berth;
 const denied=W.act(s);assert.deepEqual(denied,{ok:false,why:'Ralentis pour accoster.'});assert.equal(W.serialize(s),raw);
 const v=W.voyageStatus(s);assert.equal(v.action,'slow');assert.equal(v.targetKind,'mouillage');assert.deepEqual(v.target,berth);assert.equal(W.context(s),'Ralentis pour accoster');
 assert.equal(v.destination,origin==='home'?'shoal':'home','le trajet conseillé ne change pas');assert.equal(W.serialize(s),raw);
 const r=W.restore(raw)!;assert.ok(r);assert.deepEqual(W.voyageStatus(r),v);assert.equal(W.serialize(r),raw);
 for(let i=0;i<90&&W.voyageStatus(r).action!=='return';i++)W.step(r,1/60,{x:0,z:0},false,{steer:0,throttle:0});
 assert.equal(W.voyageStatus(r).action,'return');const bag={...r.bag},died=r.died;const dock=W.act(r);assert.ok(typeof dock!=='string'&&dock.ok);
 assert.equal(W.atSea(r),false);assert.equal(r.region,origin);assert.deepEqual(r.bag,bag);assert.equal(r.died,died);assert.equal(died,0);
});
