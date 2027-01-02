import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {hacheEtMateriaux,marcher} from './premiere-nuit-fixture.ts';
function immutableRefusal(s:W.State,act:(s:W.State)=>W.Result){
 const raw=W.serialize(s),r=act(s);assert.equal(r.ok,false,r.why);assert.equal(W.serialize(s),raw);assert.match(r.why,/accès|approche|paroi|Il faut/i);
}
function paidWall(loaded=true){
 const s=hacheEtMateriaux(true),o={...s.player},p={x:o.x,z:o.z+2.8};assert.ok(W.place(s,'casier',p,0).ok);
 const box=s.buildings.at(-1)!;if(loaded)assert.ok(W.transferCrate(s,box.id,'bois','deposit',1).ok);
 assert.ok(W.place(s,'mur',{x:o.x,z:o.z+1.3},0).ok);
 assert.equal(W.previewBuildingMove(s,box.id,box,Math.PI/2,false).ok,false);
 return {s,o,box};
}
test('casier au sol vraiment payé : une paroi empêche dépôt, retrait unitaire/tout et détour rétablit accès',()=>{
 const {s,o,box}=paidWall();
 const raw=W.serialize(s);for(const action of [
  (x:W.State)=>W.transferCrate(x,box.id,'fibre','deposit'),
  (x:W.State)=>W.transferCrate(x,box.id,'bois','withdraw'),
  (x:W.State)=>W.withdrawCrate(x,box.id),
 ])immutableRefusal(W.restore(raw)!,action);
 assert.equal(W.serialize(W.restore(raw)!),raw);
 for(const q of [{x:o.x+2,z:o.z},{x:o.x+2,z:o.z+2.8},{x:box.x+1.1,z:box.z}])marcher(s,q,.1);
 assert.ok(W.previewBuildingMove(s,box.id,box,Math.PI/2,false).ok);
 const before={...s.bag};assert.ok(W.withdrawCrate(s,box.id).ok);assert.equal(s.bag.bois,before.bois+1);
 assert.equal(box.crate,undefined);assert.ok(W.transferCrate(s,box.id,'fibre','deposit').ok);
 assert.ok(W.transferCrate(s,box.id,'fibre','withdraw').ok);const final=W.serialize(s);assert.equal(W.serialize(W.restore(final)!),final);
});
test('casier vide payé derrière mur : démontage interdit puis récupération normale en contournant',()=>{
 const {s,o,box}=paidWall(false);
 immutableRefusal(s,x=>W.manage(x,box.id,'remove'));
 for(const q of [{x:o.x+2,z:o.z},{x:o.x+2,z:o.z+2.8},{x:box.x+1.1,z:box.z}])marcher(s,q,.1);
 const before={...s.bag};assert.ok(W.manage(s,box.id,'remove').ok);assert.deepEqual(s.bag,{...before,bois:before.bois+3,fibre:before.fibre+1});assert.equal(s.buildings.length,1);
});
function paidBarrier(kind:'mur'|'porte'){
 // Explicit synthetic placement budget/pose to isolate a paid crate and passage.
 // All building and stock operations are native and paid; zero wood remains in bag.
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:kind==='porte'?15:9,pierre:20,fibre:20,baies:0};
 if(kind==='porte')assert.ok(W.place(s,'etabli',{x:-7.5,z:20},3*Math.PI/2).ok);
 assert.ok(W.place(s,'casier',{x:-9,z:17},0).ok);const box=s.buildings.at(-1)!;assert.ok(W.transferCrate(s,box.id,'bois','deposit',3).ok);
 assert.ok(W.place(s,kind,{x:-9,z:18.5},0).ok);assert.equal(s.bag.bois,0);
 assert.equal(W.previewBuildingMove(s,box.id,box,Math.PI/2,false).ok,false);
 return {s,box};
}
for(const kind of ['mur','porte'] as const)test('casier au sol : paiement chantier bloqué par '+kind+', accès réel rétabli',()=>{
 const {s,box}=paidBarrier(kind),p={x:-11,z:18.8},a=Math.PI/2;
 const raw=W.serialize(s);
 assert.equal(W.constructionCrateText(s,'mur',p),'');
 assert.equal(W.constructionShortfall(s,'mur',p,true).bois,3);
 assert.equal(W.canPlace(s,'mur',p,a,true).ok,false);
 immutableRefusal(s,x=>W.place(x,'mur',p,a,true));
 immutableRefusal(s,x=>W.transferCrate(x,box.id,'bois','withdraw',2));
 assert.equal(W.serialize(s),raw);
 if(kind==='porte'){assert.equal(W.footInteraction(s).kind,'porte');assert.ok((W.act(s) as W.Result).ok);assert.equal(s.buildings.at(-1)?.doorOpen,true);}
 else{for(const q of [{x:-11.3,z:19.8},{x:-11.3,z:17},{x:-10.1,z:17}])marcher(s,q,.12);}
 assert.equal(W.constructionCrateText(s,'mur',p),'3 bois');assert.equal(W.constructionShortfall(s,'mur',p,true).bois,0);
 assert.ok(W.place(s,'mur',p,a,true).ok);assert.equal(box.crate,undefined);assert.equal(s.bag.bois,0);assert.equal(s.buildings.at(-1)?.kind,'mur');
 const final=W.serialize(s);assert.equal(W.serialize(W.restore(final)!),final);
});
