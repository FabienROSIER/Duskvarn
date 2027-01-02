import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {contour} from '../src/jonctions.ts';
import {frame,WALL} from '../src/solides.ts';
import {premierAccostage} from './defile-fixture.ts';
function camp(){
 const s=W.newWorld(118);
 Object.assign(s.player,{x:-9,z:14.2});
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 s.atelier={...W.stock(s),bench2:true,planche:3,corde:3};
 assert.ok(W.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);
 assert.ok(W.place(s,'etabli',{x:-7.5,z:15},0).ok);
 const wall=s.buildings[0],bench=s.buildings[1],f=frame(wall,wall.a),d=f.normal(0,-.6);
 return {s,wall,bench,aim:{x:wall.x+d.x,z:wall.z+d.z}};
}
test('déplace un établi payé sans matériaux, conserve id, palier II, inventaire et série',()=>{
 const {s,wall,bench,aim}=camp();
 s.bag={bois:0,pierre:0,fibre:0,baies:0};
 const bytes=W.serialize(s),atelier={...W.stock(s)},player={...s.player},serial=s.serial,id=bench.id;
 const preview=W.previewBuildingMove(s,id,aim,0,true);
 assert.ok(preview.ok&&preview.plan,preview.why);
 assert.equal(W.serialize(s),bytes,'aperçu pur');
 const pose=preview.plan.pose;
 assert.ok(Math.abs(Math.cos(pose.a+wall.a)+1)<1e-8);
 const f=frame(wall,wall.a),gap=Math.min(...contour({...pose,kind:'etabli'}).map(q=>-f.local(q).z));
 assert.ok(Math.abs(gap+WALL.minZ)<1e-8,'dos en contact réel');
 assert.ok(W.commitBuildingMove(s,preview.plan).ok);
 assert.equal(s.buildings.length,2);
 assert.equal(s.buildings[1].id,id);
 assert.deepEqual({x:s.buildings[1].x,z:s.buildings[1].z,a:s.buildings[1].a},pose);
 assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});
 assert.deepEqual(W.stock(s),atelier);
 assert.equal(s.serial,serial);assert.deepEqual(s.player,player);
 const saved=W.serialize(s),restored=W.restore(saved)!;
 assert.equal(W.serialize(restored),saved);
 // Contact physique sur la face de travail, recette possible après l'approche.
 const front=frame(pose,-pose.a).normal(0,1.8);
 Object.assign(restored.player,{x:pose.x+front.x,z:pose.z+front.z});
 for(let i=0;i<60;i++)W.step(restored,1/60,{x:-front.x/1.8,z:-front.z/1.8});
 const local=frame(pose,-pose.a).local(restored.player);
 assert.ok(local.z>.6&&local.z<.9);
 restored.bag.pierre=3;
 assert.ok(W.workshopNear(restored)&&W.assemble(restored,'pic').ok);
});
test('rotation sur place et mode Libre gardent l’orientation demandée, sans refaire ni démolir',()=>{
 const {s,bench}=camp();
 const prior=W.serialize(s);
 assert.equal(W.previewBuildingMove(s,bench.id,bench,bench.a,false).ok,false);
 assert.equal(W.serialize(s),prior);
 const turn=W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false);
 assert.ok(turn.ok&&turn.plan,turn.why);
 assert.ok(W.commitBuildingMove(s,turn.plan).ok);
 assert.equal(s.buildings[1].a,Math.PI/2);
 assert.equal(s.buildings[1].x,-7.5);assert.equal(s.buildings[1].z,15);
});
test('aucune mutation pour plan refusé, pose occupée, arrivée trop loin, orientation ou identifiant invalide',()=>{
 const {s,wall,bench}=camp(),before=W.serialize(s);
 for(const [id,p,a] of [
   [bench.id,wall,0],[bench.id,s.player,0],[bench.id,{x:99,z:99},0],
   [bench.id,{x:-8,z:15},NaN],[bench.id,{x:NaN,z:15},0],
   ['pose-999',{x:-8,z:15},0],[wall.id,{x:-8,z:15},0]
 ] as const){
   assert.equal(W.previewBuildingMove(s,id,p,a,false).ok,false);
   assert.equal(W.serialize(s),before);
 }
 Object.assign(s.player,{x:-20,z:15});
 const distant=W.serialize(s);
 assert.equal(W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false).ok,false);
 assert.equal(W.serialize(s),distant);
});
test('le plan est revalidé avant paiement nul, ne peut confirmer deux fois ni déplacer une autre origine',()=>{
 const {s,bench,aim}=camp();
 const first=W.previewBuildingMove(s,bench.id,aim,0,true);
 const stale=W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false);
 assert.ok(first.plan&&stale.plan);
 assert.ok(W.commitBuildingMove(s,first.plan).ok);
 const after=W.serialize(s);
 assert.equal(W.commitBuildingMove(s,first.plan).ok,false);
 assert.equal(W.commitBuildingMove(s,stale.plan).ok,false);
 assert.equal(W.serialize(s),after);
 const next=W.previewBuildingMove(s,bench.id,{x:-7.5,z:15},0,false);
 assert.ok(next.plan);
 Object.assign(s.player,{x:-7.5,z:15}); // The destination is now occupied.
 const blocked=W.serialize(s);
 assert.equal(W.commitBuildingMove(s,next.plan).ok,false);
 assert.equal(W.serialize(s),blocked);
});
test('seul l’établi ordinaire peut être déplacé : les productions et ouvrages protégés ne bougent pas',()=>{
 const {s}=camp();
 assert.ok(W.place(s,'scierie',{x:-11,z:14.5},0).ok);
 const saw=s.buildings.at(-1)!;
 assert.ok(W.manage(s,saw.id,'sciage').ok);
 const before=W.serialize(s);
 assert.equal(W.previewBuildingMove(s,saw.id,{x:-10,z:14},0,false).ok,false);
 assert.equal(W.serialize(s),before);
 assert.equal(W.previewBuildingMove(s,s.buildings[0].id,{x:-10,z:14},0,false).ok,false);
 assert.equal(W.serialize(s),before);
});
test('un plan ancien ne se réactive pas après un aller-retour sur la pose originale',()=>{
 const {s,bench,aim}=camp(),original={x:bench.x,z:bench.z,a:bench.a};
 const first=W.previewBuildingMove(s,bench.id,aim,0,true);
 const stale=W.previewBuildingMove(s,bench.id,aim,0,true);
 assert.ok(first.plan&&stale.plan);
 assert.ok(W.commitBuildingMove(s,first.plan).ok);
 const back=W.previewBuildingMove(s,bench.id,original,original.a,false);
 assert.ok(back.plan);assert.ok(W.commitBuildingMove(s,back.plan).ok);
 assert.deepEqual({x:bench.x,z:bench.z,a:bench.a},original);
 const raw=W.serialize(s);
 assert.equal(W.commitBuildingMove(s,stale.plan).ok,false);
 assert.equal(W.commitBuildingMove(s,first.plan).ok,false);
 assert.equal(W.serialize(s),raw);
});
test('le plan est éphémère, immuable et ne confirme pas dans un autre carnet rechargé',()=>{
 const {s,bench,aim}=camp(),preview=W.previewBuildingMove(s,bench.id,aim,0,true);
 assert.ok(preview.plan&&preview.pose);
 const loaded=W.restore(W.serialize(s))!,raw=W.serialize(loaded);
 assert.equal(W.commitBuildingMove(loaded,preview.plan).ok,false);
 assert.equal(W.serialize(loaded),raw);
 assert.ok(Object.isFrozen(preview.plan)&&Object.isFrozen(preview.plan.pose));
 const expect={...preview.plan.pose};
 preview.pose.x+=1; // The visual scratch value is separate from the confirmed plan.
 assert.ok(W.commitBuildingMove(s,preview.plan).ok);
 assert.deepEqual({x:bench.x,z:bench.z,a:bench.a},expect);
});
function goulet(){
 const s=premierAccostage(42),dock={x:s.player.x,z:s.player.z};
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 assert.ok(W.place(s,'etabli',{x:dock.x-1,z:dock.z+3},0).ok);
 const bench=s.buildings.at(-1)!;
 assert.ok(W.buildingMoveEligibility(s,bench.id).ok);
 return {s,dock,bench};
}
test('une traversée réelle invalide le déplacement préparé à la cale',()=>{
 const {s,bench}=goulet();
 const preview=W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false);
 assert.ok(preview.plan,preview.why);
 assert.ok(W.act(s)!=='voile'&&W.atSea(s));
 const bytes=W.serialize(s);
 assert.equal(W.buildingMoveEligibility(s,bench.id).ok,false);
 assert.equal(W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false).ok,false);
 assert.equal(W.commitBuildingMove(s,preview.plan).ok,false);
 assert.equal(W.serialize(s),bytes);
});
test('un contrepoids activé interdit au Goulet la confirmation d’un déplacement préparé avant son usage',()=>{
 const {s,dock,bench}=goulet();
 const p=W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false);
 assert.ok(p.plan,p.why);
 const site=W.worldCarreletStatus(s)!.site;
 Object.assign(s.player,site.block);
 assert.ok(W.useCarrelet(s,'lift').ok);
 Object.assign(s.player,dock);
 assert.ok(s.carrelet);
 const bytes=W.serialize(s);
 assert.equal(W.buildingMoveEligibility(s,bench.id).ok,false);
 assert.equal(W.previewBuildingMove(s,bench.id,bench,Math.PI/2,false).ok,false);
 assert.equal(W.commitBuildingMove(s,p.plan).ok,false);
 assert.equal(W.serialize(s),bytes);
});

test('aperçu de déplacement : source II réelle, source I avec savoir II, nouvelle pose I',async()=>{
 const {benchPreviewII}=await import('../src/ateliers-display.ts');
 for(const upgraded of [true,false]){
  const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.3,a:0});s.bag={bois:50,pierre:55,fibre:50,baies:0};s.atelier={...W.stock(s),...(upgraded?{}:{bench2:true as const}),planche:7,corde:4};
  assert.ok(W.place(s,'etabli',{x:-7.5,z:15},0).ok);if(upgraded)assert.ok(W.assemble(s,'bench2').ok);
  const b=s.buildings.at(-1)!,raw=W.serialize(s);assert.equal(benchPreviewII(s),false,'nouveau plan = I, sans coût de rénovation');assert.equal(benchPreviewII(s,b.id),upgraded);assert.equal(benchPreviewII(s,'absent'),false);assert.equal(W.serialize(s),raw);
  const preview=W.previewBuildingMove(s,b.id,b,Math.PI/4,false);assert.ok(preview.ok&&preview.plan);assert.ok(W.commitBuildingMove(s,preview.plan).ok);assert.equal(benchPreviewII(s,b.id),upgraded);const restored=W.restore(W.serialize(s))!;assert.equal(benchPreviewII(restored,b.id),upgraded);
 }
});

function atelierParoi(kind:'etabli'|'scierie',hidden:boolean,wall=true){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:0};s.atelier={...W.stock(s),bench2:true};
 assert.ok(W.place(s,kind,hidden?{x:-9,z:17}:{x:-10.75,z:17.75},0).ok);
 const station=s.buildings.at(-1)!;
 if(wall)assert.ok(W.place(s,'mur',{x:-9,z:18.5},0).ok);
 return {s,station};
}
for(const kind of ['etabli','scierie'] as const){
 test(`${kind} déplacé : accès à la source derrière une paroi`,()=>{
  const {s,station}=atelierParoi(kind,true),raw=W.serialize(s);
  assert.match(W.stationPartitionReason(s,station),/Une paroi bloque/);
  assert.match(W.buildingMoveEligibility(s,station.id).why,/Une paroi bloque/);
  assert.equal(W.buildingMoveEligibility(s,station.id).ok,false);
  const blocked=W.previewBuildingMove(s,station.id,station,Math.PI/4,false);
  assert.equal(blocked.ok,false);assert.equal(blocked.plan,undefined);assert.equal(W.serialize(s),raw);
  assert.ok(W.manage(s,s.buildings.at(-1)!.id,'remove').ok);
  const before=W.serialize(s),bag={...s.bag},atelier=W.stock(s),serial=s.serial;
  const q=W.previewBuildingMove(s,station.id,station,Math.PI/4,false);assert.ok(q.ok&&q.plan,q.why);assert.equal(W.serialize(s),before);
  assert.ok(W.commitBuildingMove(s,q.plan).ok);assert.equal(station.a,Math.PI/4);assert.deepEqual(s.bag,bag);assert.deepEqual(W.stock(s),atelier);assert.equal(s.serial,serial);
  const final=W.serialize(s);assert.equal(W.serialize(W.restore(final)!),final);
 });
 test(`${kind} déplacé : destination masquée et confirmation devenue inaccessible`,()=>{
  const {s,station}=atelierParoi(kind,false,false),dest={x:-9,z:17},q=W.previewBuildingMove(s,station.id,dest,0,false);
  assert.ok(q.ok&&q.plan,q.why);assert.ok(W.place(s,'mur',{x:-9,z:18.5},0).ok);
  assert.equal(W.stationPartitionReason(s,station),'');assert.match(W.stationPartitionReason(s,{...station,...dest}),/Une paroi bloque/);
  const raw=W.serialize(s);const blocked=W.previewBuildingMove(s,station.id,dest,0,false);
  assert.equal(blocked.ok,false);assert.match(blocked.why,/paroi/);assert.equal(blocked.plan,undefined);assert.equal(W.serialize(s),raw);
  assert.equal(W.commitBuildingMove(s,q.plan).ok,false);assert.equal(W.serialize(s),raw);
  assert.ok(W.manage(s,s.buildings.at(-1)!.id,'remove').ok);
  const before={...s.bag},serial=s.serial,next=W.previewBuildingMove(s,station.id,dest,0,false);
  assert.ok(next.ok&&next.plan,next.why);assert.ok(W.commitBuildingMove(s,next.plan).ok);assert.equal(station.x,dest.x);assert.equal(station.z,dest.z);assert.equal(s.serial,serial);assert.deepEqual(s.bag,before);
 });
}
