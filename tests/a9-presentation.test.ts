import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
import {applySelectedResourceGather,planSelectedResourceGather} from '../src/resource-gather.ts';
import {floorVisualLabel} from '../src/floor-bearing-visual.ts';

test('prix de construction : les quantités natives commandent le pluriel, zéro reste omis',()=>{
 assert.equal(W.costText({bois:0,pierre:0,fibre:0,baies:0}),'');
 assert.equal(W.costText({bois:1,pierre:1,fibre:1,baies:1}),'1 bois · 1 pierre · 1 fibre · 1 baie');
 assert.equal(W.costText({bois:2,pierre:2,fibre:10,baies:3}),'2 bois · 2 pierres · 10 fibres · 3 baies');
 assert.equal(W.j2CostText('kit'),'7 bois, 3 pierres, 2 planches, 1 corde');
});
test('geste au pic, reçu exact et stock inchangé par sa présentation',()=>{
 const s=W.newWorld(42);s.atelier={...W.stock(s),pic:true};const n=s.nodes.find(n=>n.kind==='pierre'&&n.left>=3)!;
 const bag=s.bag.pierre,left=n.left;const q=planSelectedResourceGather(s,n);
 assert.equal(applySelectedResourceGather(s,q).why,'+3 pierres');
 assert.equal(s.bag.pierre,bag+3);assert.equal(n.left,left-3);
});
test('le reçu du transfert de deux fibres reflète le débit et le crédit natifs',()=>{
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
 assert(W.place(s,'casier',{x:-7,z:18},0).ok);const b=s.buildings.at(-1)!,before=s.bag.fibre;
 assert.equal(W.transferCrate(s,b.id,'fibre','deposit',2).why,'Déposé : 2 fibres.');
 assert.equal(s.bag.fibre,before-2);assert.equal(b.crate!.fibre,2);
 assert.equal(W.transferCrate(s,b.id,'fibre','withdraw',2).why,'Retiré : 2 fibres.');
 assert.equal(s.bag.fibre,before);assert.equal(b.crate,undefined);
});
test('plancher ordinaire : l’état visible est compréhensible sans nom technique',()=>{
 assert.equal(floorVisualLabel(true,'porteur'),'Porteur actif · modèle prêt');
 assert.equal(floorVisualLabel(true,'provisoire'),'Porteur actif · ancien modèle provisoire');
 assert.match(floorVisualLabel(true,'aucun'),/indisponible/);
});
test('le son initial expose l’état réel non coupé',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<button[^>]*id="mute"[^>]*aria-pressed="false"[^>]*>Son activé<\/button>/);
});

import * as diagnostic from '../src/construction-diagnostic-presentation.ts';
import {worldPoint as j2Point} from '../src/construction-elevation.ts';
import {stand} from './j6-codec-fixture.ts';
test('détails de structure : les quatre appuis et la sortie proviennent du vrai aperçu J2',()=>{
 const s=W.newWorld(42),pose={x:-20,z:9,a:3*Math.PI/2};s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 stand(s,j2Point(pose,0,-2.65));assert(W.placeJ2Kit(s,pose).ok);const raw=W.serialize(s),id=s.j2!.kits[0].id,q=W.inspectJ2Ramp(s,id);
 assert(q.result.ok&&q.ramp);
 assert.deepEqual(diagnostic.elevationDetails(q),['4 appuis trouvés.','Pied, haut et sortie de rampe dégagés.']);
 assert.equal(W.serialize(s),raw);
 const refusal=W.inspectJ2Ramp(s,'introuvable');assert(!refusal.result.ok);
 assert.doesNotMatch(diagnostic.elevationDetails(refusal).join(' '),/dégagés|appuis trouvés/);
});
test('détail d’ancrage : indique la paroi effectivement choisie, pas une promesse si refus',()=>{
 const s=W.newWorld(118),wall={id:'pose-1',kind:'mur' as const,x:-9,z:17,a:0};s.buildings.push(wall);
 const anchor={kind:'paroi' as const,ids:[wall.id],point:wall};
 const good={result:{ok:true,why:''},regrowth:[]};
 assert.deepEqual(diagnostic.constructionDetails(s,good,anchor),['Ancrage : Mur n° 1.']);
 const bad={result:{ok:false,why:'Rocher sur l’emplacement.'},failure:{cause:'collision' as const,why:'Rocher sur l’emplacement.'},regrowth:[]};
 assert.deepEqual(diagnostic.constructionDetails(s,bad,anchor),['Rocher sur l’emplacement.']);
});

import {campJ6,P42} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
test('J6 sans rampe : les appuis du L préparé restent consultables, sans débit',()=>{
 const s=campJ6(42);for(let i=0;i<4;i++)assert(W.assemble(s,'planche').ok);stand(s,worldPoint(P42,-3.3,-6.42));const before=W.serialize(s,{j6LiveLabCodec:true});
 const q=W.previewJ6LiveLab(s,{action:'new',kind:'L',pose:P42,mode:'toe',perimeter:'left'});assert(q.ok,q.why);if(!q.ok)throw Error(q.why);const plan=q.ticket.preview.plans.find(x=>x.refId===q.ticket.refId)!.plan;
 assert(plan.feet.length>0);assert.equal(diagnostic.assemblyDetails(plan)[0],plan.feet.length+' appuis de l’ouvrage repérés.');
 W.cancelJ6LiveLab(s,q.ticket);assert.equal(W.serialize(s,{j6LiveLabCodec:true}),before);
});
