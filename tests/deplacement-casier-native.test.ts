import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {frame,WALL} from '../src/solides.ts';
import {contour} from '../src/jonctions.ts';
import {hacheEtMateriaux,marcher} from './premiere-nuit-fixture.ts';
import {premierAccostage} from './defile-fixture.ts';
import {worldPoint} from '../src/construction-elevation.ts';

// Declared synthetic starter supply/stance; every building, stock transfer and
// production in the fixture is a real native transaction.
function camp(block?:'mur'|'porte',loaded=true){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
 const b=block?{x:-7.5,z:20}:{x:-9,z:17},c=block?{x:-9,z:17}:{x:-7,z:18};
 assert.ok(W.place(s,'etabli',b,block?3*Math.PI/2:0).ok);assert.ok(W.place(s,'casier',c,0).ok);
 const [bench,box]=s.buildings;
 if(loaded)for(const [k,n] of [['bois',5],['pierre',4],['fibre',3]] as const)for(let i=0;i<n;i++)assert.ok(W.transferCrate(s,box.id,k,'deposit').ok);
 if(block)assert.ok(W.place(s,block,{x:-9,z:18.5},0).ok);return {s,bench,box};
}
const prepare=(s:W.State,b:W.Building,p:W.P=b,a=Math.PI/2,linked=false)=>{const before=W.serialize(s),r=W.previewBuildingMove(s,b.id,p,a,linked);assert.equal(W.serialize(s),before);assert.ok(r.ok&&r.plan,r.why);return r.plan;};
const deny=(s:W.State,b:W.Building,p:W.P,a:number,why:RegExp)=>{const before=W.serialize(s),r=W.previewBuildingMove(s,b.id,p,a,false);assert.equal(r.ok,false,r.why);assert.equal(r.plan,undefined);assert.match(r.why,why);assert.equal(W.serialize(s),before);};
const stale=(s:W.State,p:W.BuildingMovePlan)=>{const raw=W.serialize(s);assert.equal(W.commitBuildingMove(s,p).ok,false);assert.equal(W.serialize(s),raw);};
const tick=(s:W.State,n:number)=>{for(let i=0;i<n;i++)W.step(s,.25,{x:0,z:0});};

test('casier payé vide puis rotation au sol, vrai sac de départ sans dépense ni nouvel ID',()=>{
 const s=hacheEtMateriaux(true);assert.ok(W.place(s,'casier',{x:6,z:25},0).ok);const b=s.buildings[0],before=structuredClone(s);
 assert.equal(b.crate,undefined);const p=prepare(s,b);assert.ok(W.commitBuildingMove(s,p).ok);
 before.buildings[0].a=Math.PI/2;assert.deepEqual(s,before);assert.equal(s.buildings[0],b);assert.equal(b.crate,undefined);assert.equal(s.serial,1);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);assert.equal(JSON.parse(raw).version,1);stale(s,p);
});

test('casier chargé 12/12, sac plein de pierre : déplacement et pivot conservent exactement objet, stock, ordre, solde et carnet',()=>{
 const {s,box}=camp();s.bag.pierre=1_000_000;assert.equal(W.crateTotal(box.crate),12);
 const originalRef=box.crate,originalBuildings=[...s.buildings],raw=W.serialize(s);assert.equal(W.withdrawCrate(s,box.id).ok,false);assert.equal(W.manage(s,box.id,'remove').ok,false);assert.equal(W.serialize(s),raw);
 const p=prepare(s,box,{x:-6.5,z:20},Math.PI/2);const old=structuredClone(s);assert.ok(W.commitBuildingMove(s,p).ok);
 Object.assign(old.buildings[1],p.pose);assert.deepEqual(s,old);assert.equal(s.buildings[1],box);assert.equal(box.crate,originalRef);assert.ok(s.buildings.every((b,i)=>b===originalBuildings[i]));
 assert.deepEqual(box.crate,{bois:5,pierre:4,fibre:3});const next=W.serialize(s);assert.equal(W.serialize(W.restore(next)!),next);assert.equal(JSON.parse(next).version,JSON.parse(raw).version);stale(s,p);
});

test('Lié au mur payé : un seul casier, vrai alignement, puis reprise exacte',()=>{
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:50,pierre:50,fibre:50,baies:0};assert.ok(W.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);assert.ok(W.place(s,'casier',{x:-7.5,z:15},0).ok);const [wall,b]=s.buildings;
 assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);const before=structuredClone(s),ref=b.crate;
 const r=W.previewBuildingMove(s,b.id,{x:-8.5,z:16.5},0,true);assert.ok(r.ok&&r.plan,r.why);assert.deepEqual(r.anchor?.ids,[wall.id]);
 const f=frame(wall,wall.a),bounds=contour({...r.plan.pose,kind:'casier'}).map(q=>f.local(q).z);assert.ok(Math.abs(Math.max(...bounds)-WALL.minZ)<1e-8);
 assert.ok(W.commitBuildingMove(s,r.plan).ok);Object.assign(before.buildings[1],r.plan.pose);assert.deepEqual(s,before);assert.equal(b.crate,ref);
 assert.equal(s.buildings.filter(x=>x.kind==='casier').length,1);const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);
});

test('no-op step, échec de dépôt au casier plein et wrong-owner clone ne périment pas le vrai aperçu',()=>{
 const {s,box}=camp(),p=prepare(s,box),raw=W.serialize(s);
 W.step(s,0,{x:0,z:0});assert.equal(W.serialize(s),raw);assert.equal(W.transferCrate(s,box.id,'bois','deposit').ok,false);assert.equal(W.serialize(s),raw);
 stale({...s},p);stale(s,{...p});stale(s,{...p,pose:{...p.pose,x:p.pose.x+1}});assert.equal(W.serialize(s),raw);assert.ok(W.commitBuildingMove(s,p).ok);stale(s,p);
});

test('dépôt/retrait ABA même objet et mêmes octets révoque le plan, ainsi que l’aller-retour de pose',()=>{
 const {s,box}=camp(),p=prepare(s,box),ref=box.crate,raw=W.serialize(s);
 assert.ok(W.transferCrate(s,box.id,'bois','withdraw').ok);assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);assert.equal(box.crate,ref);assert.equal(W.serialize(s),raw);stale(s,p);
 const a=prepare(s,box),other=prepare(s,box);assert.ok(W.commitBuildingMove(s,a).ok);const back=prepare(s,box,box,0);assert.ok(W.commitBuildingMove(s,back).ok);assert.equal(W.serialize(s),raw);stale(s,other);
 const current=prepare(s,box),loaded=W.restore(raw)!;stale(loaded,current);
});

test('reprise totale et remise 12/12 retire/rétablit le champ crate, ne ressuscite pas l’aperçu',()=>{
 const {s,box}=camp(),p=prepare(s,box),raw=W.serialize(s);assert.ok(W.withdrawCrate(s,box.id).ok);assert.equal(box.crate,undefined);
 for(const [k,n] of [['bois',5],['pierre',4],['fibre',3]] as const)for(let i=0;i<n;i++)assert.ok(W.transferCrate(s,box.id,k,'deposit').ok);
 assert.equal(W.serialize(s),raw);stale(s,p);
});

test('approvisionnement local : ancien ticket invalidé par déplacement et retour, nouveau ticket recalcule la portée et paie une fois',()=>{
 const {s,bench,box}=camp();s.bag.bois=1;let old=W.previewLocalSupply(s,'planche',bench.id,box.id);assert.ok(old.plan,old.why);const raw=W.serialize(s),p=prepare(s,box,{x:-6.5,z:20},0);
 assert.ok(W.commitBuildingMove(s,p).ok);assert.equal(W.previewLocalSupply(s,'planche',bench.id,box.id).ok,false);const after=W.serialize(s);assert.equal(W.commitLocalSupply(s,old.plan).ok,false);assert.equal(W.serialize(s),after);
 const back=prepare(s,box,p.origin,p.origin.a);assert.ok(W.commitBuildingMove(s,back).ok);assert.equal(W.serialize(s),raw);assert.equal(W.commitLocalSupply(s,old.plan).ok,false);
 old=W.previewLocalSupply(s,'planche',bench.id,box.id);assert.ok(old.plan,old.why);assert.ok(W.commitLocalSupply(s,old.plan).ok);assert.equal(W.stock(s).planche,1);assert.deepEqual(box.crate,{bois:4,pierre:4,fibre:3});assert.equal(s.bag.bois,0);assert.equal(W.commitLocalSupply(s,old.plan).ok,false);
});

test('appoint local réellement débité puis rechargé : ancien aperçu casier rejeté malgré stock rétabli',()=>{
 const {s,bench,box}=camp();s.bag.bois=1;const ticket=W.previewLocalSupply(s,'planche',bench.id,box.id);assert.ok(ticket.plan,ticket.why);const p=prepare(s,box),stock={...box.crate!};
 assert.ok(W.commitLocalSupply(s,ticket.plan).ok);assert.equal(box.crate?.bois,4);s.bag.bois=1; // declared material for the subsequent real transfer
 assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);assert.deepEqual(box.crate,stock);stale(s,p);assert.ok(prepare(s,box));
});

test('vrai paiement de construction depuis casier, remboursement et remise du bois invalident un aperçu même stock restauré',()=>{
 const {s,box}=camp();s.bag.bois=1;const p=prepare(s,box),ref=box.crate,stock={...ref!};
 assert.ok(W.place(s,'mur',{x:-7.5,z:20.5},0,true).ok);const wall=s.buildings.at(-1)!;assert.equal(box.crate?.bois,3);assert.ok(W.manage(s,wall.id,'remove').ok);
 for(let i=0;i<2;i++)assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);assert.equal(box.crate,ref);assert.deepEqual(box.crate,stock);stale(s,p);assert.ok(prepare(s,box));
});

test('vrai sciage avec casier chargé : débit du déficit, remise du stock et aperçu périmé, lot récupéré une fois',()=>{
 const {s,box}=camp();assert.ok(W.place(s,'scierie',{x:-6.5,z:20.5},0).ok);const saw=s.buildings.at(-1)!;s.bag.bois=1;
 const p=prepare(s,box),ref=box.crate,stock={...ref!};assert.equal(W.scierieCrateWood(s,saw.id,box.id),2);const q=W.previewSawmill(s,saw.id,'launch',box.id);assert.ok(q.plan,q.why);assert.ok(W.commitSawmill(s,q.plan).ok);assert.equal(box.crate?.bois,3);assert.equal(s.bag.bois,0);
 s.bag.bois=2; // declared material for the subsequent real transfer
 for(let i=0;i<2;i++)assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);assert.equal(box.crate,ref);assert.deepEqual(box.crate,stock);stale(s,p);
 const fresh=prepare(s,box);assert.ok(W.commitBuildingMove(s,fresh).ok);tick(s,180);assert.ok(W.manage(s,saw.id,'collect').ok);assert.equal(W.stock(s).planche,3);assert.equal(W.manage(s,saw.id,'collect').ok,false);
});

test('source derrière mur ou porte fermée refusée, vraie ouverture rend la rotation possible',()=>{
 for(const kind of ['mur','porte'] as const){const {s,box}=camp(kind);deny(s,box,box,Math.PI/2,/accès|approche|passage/i);if(kind==='porte'){assert.ok((W.act(s) as {ok:boolean}).ok);const p=prepare(s,box);assert.ok(W.commitBuildingMove(s,p).ok);}}
});

test('destination derrière un mur reste rouge même avec géométrie constructible, source reste à portée',()=>{
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:100,pierre:100,fibre:100,baies:0};assert.ok(W.place(s,'casier',{x:-10.5,z:20},0).ok);const b=s.buildings[0];assert.ok(W.place(s,'mur',{x:-9,z:18.5},0).ok);
 const dest={x:-9,z:17},view={...s,buildings:s.buildings.filter(x=>x!==b)};assert.ok(W.canPlace(view,'casier',dest,0).ok);deny(s,b,dest,0,/accès|approche|passage/i);deny(s,b,s.player,0,/emplacement/i);
});

test('source porteur, destination carré, acteur sur plancher : refus sans désactiver ou changer le carnet',()=>{
 const s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true};s.bag={bois:100,pierre:50,fibre:50,baies:0};Object.assign(s.player,{x:-21,z:8.5});const p={x:-21,z:6.5};assert.ok(W.place(s,'caillebotis',p,0).ok);const floor=s.buildings[0];
 const src={x:-23.2,z:7};assert.ok(W.place(s,'casier',src,0).ok);let b=s.buildings[1];deny(s,b,p,0,/sol|plancher|emplacement/i);assert.ok(W.setFloorBearing(s,floor.id,true).ok);Object.assign(s.player,{x:p.x,z:p.z});deny(s,b,b,Math.PI/2,/sol|plancher/i);Object.assign(s.player,{x:-21,z:8.5});
 assert.ok(W.manage(s,b.id,'remove').ok);assert.ok(W.place(s,'casier',p,0,false,false,{kind:'floor',ids:[floor.id]}).ok);b=s.buildings[1];assert.ok(W.transferCrate(s,b.id,'fibre','deposit').ok);const raw=W.serialize(s);deny(s,b,src,0,/sol|plancher|porteur/i);assert.equal(W.manage(s,floor.id,'remove').ok,false);assert.equal(W.setFloorBearing(s,floor.id,false).ok,false);assert.equal(W.serialize(s),raw);assert.equal(W.serialize(W.restore(raw)!),raw);
});

test('départ/retour natif sur Rivage change l’identité navigation et ne ressuscite pas le ticket',()=>{
 const s=W.newWorld(42);s.dawn=true;s.t=901;s.axe=true;s.visits.ruins=true;s.bag={bois:100,pierre:100,fibre:100,baies:0};const d=s.chart.docks.home.land,a=3*Math.PI/8,where=(r:number)=>({x:d.x+Math.cos(a)*r,z:d.z+Math.sin(a)*r});
 Object.assign(s.player,where(2));assert.ok(W.place(s,'casier',where(4.2),0).ok);const b=s.buildings[0],p=prepare(s,b);deny(s,b,where(3),0,/cale|quai/i);
 assert.equal(W.footInteraction(s).kind,'boat');assert.ok((W.act(s) as {ok:boolean}).ok);assert.ok(W.atSea(s));deny(s,b,b,Math.PI/2,/accoste/i);assert.ok((W.act(s) as {ok:boolean}).ok);assert.equal(s.region,'home');assert.equal(W.atSea(s),false);
 marcher(s,where(2),.12);assert.ok(prepare(s,b));stale(s,p);
});

test('mort réelle, retour à portée et ancien aperçu périmé, casier plein préservé',()=>{
 const {s,box}=camp(),p=prepare(s,box),before={...s.player},stock={...box.crate};s.player.hp=.01;s.player.temp=0;W.step(s,.25,{x:0,z:0});assert.equal(s.died,1);assert.deepEqual(box.crate,stock);
 marcher(s,before,.18);assert.ok(prepare(s,box));stale(s,p);
});

test('Goulet natif et acteur vraiment sur J2 refusés hors de cette tranche',()=>{
 const t=premierAccostage(42);t.bag={bois:50,pierre:50,fibre:50,baies:0};const dock={...t.player};assert.ok(W.place(t,'casier',{x:dock.x-1,z:dock.z+3},0).ok);deny(t,t.buildings.at(-1)!,t.buildings.at(-1)!,Math.PI/2,/Rivage|sol/i);
 const s=W.newWorld(42),p={x:-18.5,z:7.5,a:0};s.atelier={...W.stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:30,baies:10};Object.assign(s.player,worldPoint(p,0,-2.65));assert.ok(W.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0].id;assert.ok(W.place(s,'casier',{x:-16.5,z:3.5},0).ok);const b=s.buildings[0];assert.ok(W.attachJ2Ramp(s,id).ok);Object.assign(s.player,worldPoint(p,0,-2.6));for(let i=0;i<25&&!s.j2?.on;i++)W.step(s,1/60,{x:0,z:1});assert.ok(s.j2?.on);deny(s,b,b,Math.PI/2,/sol|palier|rampe/i);
});

test('casier chargé : bord du gros rocher actif refusé, tangence gratuite et sortie du carnet historique',()=>{
 const s=hacheEtMateriaux(true),n=s.nodes.find(n=>n.id==='wild-47')!;
 marcher(s,n,2.1);assert.equal(W.reach(s)?.id,n.id);assert.equal(n.left,6);assert.equal(n.max,6);
 const source={x:n.x+1.65*Math.cos(3*Math.PI/8),z:n.z+1.65*Math.sin(3*Math.PI/8)};
 const overlap={x:n.x,z:n.z+1.15},tangent={x:n.x,z:n.z+1.15+.335};
 assert.ok(W.place(s,'casier',source,0).ok);const b=s.buildings[0];
 assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);const before=structuredClone(s),stock=b.crate;
 deny(s,b,overlap,0,/rocher/i);assert.deepEqual(s,before);assert.equal(b.crate,stock);assert.equal(n.left,6);
 const p=prepare(s,b,tangent,0);assert.ok(W.commitBuildingMove(s,p).ok);
 Object.assign(before.buildings[0],p.pose);assert.deepEqual(s,before);assert.equal(s.buildings[0],b);assert.equal(b.crate,stock);assert.equal(n.left,6);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);
 // This exact v1 record is the actual generated old Stage B result: the same
 // paid crate was moved and committed to the overlapping edge before the rock guard.
 const legacyRaw='{"version":1,"generator":1,"seed":42,"t":519.6666666666688,"player":{"x":23.054220873351447,"z":16.85368891613836,"a":1.9543013353541985,"hp":100,"stamina":100,"temp":95.58333333333309},"bag":{"bois":4,"pierre":3,"fibre":2,"baies":0},"buildings":[{"id":"pose-1","kind":"casier","x":24.927730002456318,"z":17.247760581359024,"a":0,"crate":{"bois":1,"pierre":0,"fibre":0}}],"enemy":null,"choice":null,"cargo":"absent","launchAt":0,"axe":true,"visits":{"ruins":false},"dawn":false,"died":0,"meal":0,"enemySeen":false,"serial":1,"seen":["refuge"],"delta":{"start-0":0,"start-1":1,"start-2":1,"start-3":0,"start-4":3,"start-5":0,"start-6":2},"regrowth":{"start-5":1415.066666666673}}';
 const legacy=W.restore(legacyRaw)!;assert.equal(W.serialize(legacy),legacyRaw);const old=legacy.buildings[0],oldStock=old.crate,legacyBefore=structuredClone(legacy);
 assert.ok(W.buildingMoveEligibility(legacy,old.id).ok);
 assert.ok(W.commitBuildingMove(legacy,prepare(legacy,old,tangent,0)).ok);
 Object.assign(legacyBefore.buildings[0],tangent);assert.deepEqual(legacy,legacyBefore);assert.equal(old.crate,oldStock);assert.equal(W.serialize(legacy),raw);
});
