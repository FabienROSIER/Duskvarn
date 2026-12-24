import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {clochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {previewLocalSupplySession,commitLocalSupplySession,clearLocalSupplySession} from '../src/approvisionnement-session.ts';
function camp(door?:'mur'|'porte'){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
 const b=door?{x:-7.5,z:20}:{x:-9,z:17},c=door?{x:-9,z:17}:{x:-7,z:18};
 assert.ok(W.place(s,'etabli',b,door?3*Math.PI/2:0).ok);assert.ok(W.place(s,'casier',c,0).ok);const bench=s.buildings[0],box=s.buildings[1];
 for(const [k,n] of [['bois',3],['pierre',1],['fibre',2]] as const)for(let i=0;i<n;i++)assert.ok(W.transferCrate(s,box.id,k,'deposit').ok);
 if(door)assert.ok(W.place(s,door,{x:-9,z:18.5},0).ok);
 // Declared initial fixture resources after real construction/deposit. No modification inside native preview/commit.
 s.bag={bois:1,pierre:4,fibre:0,baies:3};return {s,bench,box};
}
const quote=(f:ReturnType<typeof camp>,id='planche')=>W.previewLocalSupply(f.s,id,f.bench.id,f.box.id);
function plan(f:ReturnType<typeof camp>,id='planche'){const q=quote(f,id);assert.ok(q.ok&&q.plan,q.why);return q.plan;}
test('appoint bois sac prioritaire : coûts/source/output explicites, preview pure, paiement atomique une fois',()=>{
 const f=camp(),{s,bench,box}=f,before=W.serialize(s);const p=plan(f);
 assert.deepEqual({recipe:p.recipe,benchId:p.benchId,crateId:p.crateId,fromBag:p.fromBag,fromCrate:p.fromCrate,output:p.output},
 {recipe:'planche',benchId:bench.id,crateId:box.id,fromBag:{bois:1},fromCrate:{bois:1},output:{planche:1}});
 assert.equal(W.serialize(s),before);assert.equal(W.assemble(s,'planche').ok,false);const fresh=plan(f);assert.ok(W.commitLocalSupply(s,fresh).ok);
 assert.deepEqual(s.bag,{bois:0,pierre:4,fibre:0,baies:3});assert.deepEqual(box.crate,{bois:2,pierre:1,fibre:2});assert.equal(W.stock(s).planche,1);
 const after=W.serialize(s);assert.equal(W.commitLocalSupply(s,fresh).ok,false);assert.equal(W.commitLocalSupply(s,p).ok,false);assert.equal(W.serialize(s),after);
 assert.equal(W.serialize(W.restore(after)!),after);assert.equal(JSON.parse(after).version,JSON.parse(before).version);assert.equal(JSON.parse(after).requires,undefined);
});
test('corde déficit complet, aucune pierre/bois ni extra, sac suffisant sans retrait',()=>{
 const f=camp(),{s,box}=f,p=plan(f,'corde');assert.deepEqual(p.fromBag,{fibre:0});assert.deepEqual(p.fromCrate,{fibre:2});assert.ok(W.commitLocalSupply(s,p).ok);assert.deepEqual(box.crate,{bois:3,pierre:1,fibre:0});assert.equal(W.stock(s).corde,1);
 s.bag.bois=2;const q=plan(f);assert.deepEqual(q.fromBag,{bois:2});assert.deepEqual(q.fromCrate,{bois:0});assert.ok(W.commitLocalSupply(s,q).ok);assert.deepEqual(box.crate,{bois:3,pierre:1,fibre:0});
});
test('sans hache, plein, manque, mauvais ID/recette et mer : aucune mutation',()=>{
 for(const reason of ['axe','full','short','id','recipe','sea','far','shore'] as const){const f=camp(),{s,bench,box}=f;
  if(reason==='axe')s.axe=false;if(reason==='full')s.atelier={...W.stock(s),planche:99};if(reason==='short'){s.bag.bois=0;box.crate!.bois=1;}
  if(reason==='far')Object.assign(s.player,{x:-20,z:20});if(reason==='shore'){s.region='shoal';s.shoalVisited=true;s.nav={version:1,mode:'moored',dock:'shoal'};}
  if(reason==='sea'){s.dawn=s.visits.ruins=true;s.t=901;Object.assign(s.player,s.chart.docks.home.land);assert.ok(W.choosePassage(s,'chenal').ok);assert.ok(W.act(s).ok);assert.ok(W.atSea(s));}
  // Compare real stock/structure state, including the native departure checkpoint.
  const before=JSON.stringify({bag:s.bag,buildings:s.buildings,atelier:s.atelier});const r=W.previewLocalSupply(s,reason==='recipe'?'pic':'planche',reason==='id'?'pose-999':bench.id,box.id);assert.equal(r.ok,false,reason);assert.equal(JSON.stringify({bag:s.bag,buildings:s.buildings,atelier:s.atelier}),before,reason);
 }
});
test('refus strict mur et porte fermée; vraie ouverture et marche donnent accès, fermeture rétablit le refus',()=>{
 const wall=camp('mur');assert.equal(quote(wall).ok,false);const f=camp('porte'),{s}=f,closed=W.serialize(s);assert.equal(quote(f).ok,false);assert.equal(W.serialize(s),closed);
 assert.ok(W.act(s).ok);assert.ok(quote(f).ok);const opened=W.serialize(s),walk=W.restore(opened)!;
 for(let i=0;i<40;i++)W.step(walk,1/60,{x:0,z:-1});assert.ok(walk.player.z<18.5,'vrai passage de la porte');
 const p=plan(f);assert.ok(W.act(s).ok);assert.equal(quote(f).ok,false);const after=W.serialize(s);assert.equal(W.commitLocalSupply(s,p).ok,false);assert.equal(W.serialize(s),after);
});
test('ABA stock, pose, ouverture/fermeture, objet remplacé, restore et annulation refusés sans perte',()=>{
 for(const reason of ['stock-aba','move-aba','object','restore','cancel','output-full','remove'] as const){const f=camp(),{s,bench,box}=f,p=plan(f),before=W.serialize(s);
  if(reason==='stock-aba'){assert.ok(W.transferCrate(s,box.id,'bois','withdraw').ok);assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);assert.equal(W.serialize(s),before);}
  if(reason==='move-aba'){for(const a of [Math.PI/2,0]){const q=W.previewBuildingMove(s,bench.id,bench,a,false);assert.ok(q.plan,q.why);assert.ok(W.commitBuildingMove(s,q.plan).ok);}assert.equal(W.serialize(s),before);}
  if(reason==='object'){s.buildings[1]={...box};assert.equal(W.serialize(s),before);}
  if(reason==='cancel')W.cancelLocalSupply(s,p);
  if(reason==='output-full')s.atelier={...W.stock(s),planche:99};
  if(reason==='remove'){assert.ok(W.withdrawCrate(s,box.id).ok);assert.ok(W.manage(s,box.id,'remove').ok);}
  const target=reason==='restore'?W.restore(before)!:s,current=W.serialize(target);assert.equal(W.commitLocalSupply(target,p).ok,false,reason);assert.equal(W.serialize(target),current,reason);
 }
 const f=camp('porte');assert.ok(W.act(f.s).ok);const p=plan(f),raw=W.serialize(f.s);assert.ok(W.act(f.s).ok);assert.ok(W.act(f.s).ok);assert.equal(W.serialize(f.s),raw);assert.equal(W.commitLocalSupply(f.s,p).ok,false);assert.equal(W.serialize(f.s),raw);
});
test('fabrication historique seule, sans établi ni casier et sans changement de format',()=>{
 const s=W.newWorld(42);s.axe=true;s.bag.bois=2;s.bag.fibre=2;assert.ok(W.assemble(s,'planche').ok);assert.ok(W.assemble(s,'corde').ok);assert.equal(W.stock(s).planche,1);assert.equal(W.stock(s).corde,1);assert.equal(s.buildings.length,0);assert.equal(JSON.parse(W.serialize(s)).version,1);
 for(const file of ['carnet-0.1.8.json','bac-halte-233.v5.json','fours-ancien-dans-four.v7.json','cloches-retour-neutre.v8.json','fours-abri-neutre.v9.json']){const raw=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8').trim();const c=readClochesSession(raw)!;assert.equal(saveClochesSession(c),raw);}
});
test('adaptateur session fail-closed : excursion ou modèles non prêts, même après une preview',()=>{
 const {s,bench,box}=camp(),session=clochesSession(s),ready={bench:true,crate:true,floor:true};const raw=W.serialize(s);
 assert.equal(previewLocalSupplySession(session,'planche',bench.id,box.id,{...ready,crate:false}).ok,false);
 const p=previewLocalSupplySession(session,'planche',bench.id,box.id,ready);assert.ok(p.plan,p.why);
 assert.equal(commitLocalSupplySession(session,p.plan,{...ready,bench:false}).ok,false);assert.equal(commitLocalSupplySession(session,p.plan,ready).ok,false);assert.equal(W.serialize(s),raw);
 const q=previewLocalSupplySession(session,'planche',bench.id,box.id,ready);assert.ok(q.plan,q.why);session.excursion={nav:{version:1,mode:'moored',dock:'home'}} as any;
 assert.equal(previewLocalSupplySession(session,'planche',bench.id,box.id,ready).ok,false);assert.equal(commitLocalSupplySession(session,q.plan,ready).ok,false);assert.equal(W.serialize(s),raw);
});
test('une source choisie sur la bonne rive, jamais le casier plein de l’autre rive',()=>{
 const s=W.newWorld(42);Object.assign(s.player,{x:-21,z:8.5});s.axe=s.dawn=s.visits.ruins=true;s.bag={bois:100,pierre:100,fibre:100,baies:3};
 assert.ok(W.place(s,'casier',{x:-21,z:6.5},0).ok);const home=s.buildings[0];for(let i=0;i<3;i++)assert.ok(W.transferCrate(s,home.id,'bois','deposit').ok);
 // Declared after-landing checkpoint on the other shore, not an invented world/collision.
 s.region='shoal';s.shoalVisited=true;s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,{x:s.shoal.plateau.x,z:s.shoal.plateau.z});
 assert.ok(W.place(s,'etabli',{x:s.player.x-2,z:s.player.z-2},0).ok);const bench=s.buildings.at(-1)!;
 assert.ok(W.place(s,'casier',{x:s.player.x-2,z:s.player.z},0).ok);const box=s.buildings.at(-1)!;s.bag.bois=1;
 const raw=W.serialize(s);assert.equal(W.previewLocalSupply(s,'planche',bench.id,home.id).ok,false);assert.equal(W.previewLocalSupply(s,'planche',bench.id,box.id).ok,false);assert.equal(W.serialize(s),raw);
 s.bag.bois=2;assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);const r=W.previewLocalSupply(s,'planche',bench.id,box.id);assert.ok(r.plan,r.why);assert.ok(W.commitLocalSupply(s,r.plan).ok);assert.deepEqual(home.crate,{bois:3,pierre:0,fibre:0});assert.equal(box.crate,undefined);assert.equal(W.stock(s).planche,1);
 const saved=W.serialize(s);assert.equal(W.serialize(W.restore(saved)!),saved);
});
test('les tickets sont opaques; deux confirmations concurrentes, une seule prise, une nouvelle recette peut payer',()=>{
 const f=camp(),{s,box}=f,p=plan(f),q=plan(f);const raw=W.serialize(s);assert.equal(W.commitLocalSupply(s,{...p}).ok,false);assert.equal(W.serialize(s),raw);assert.ok(W.commitLocalSupply(s,p).ok);const after=W.serialize(s);assert.equal(W.commitLocalSupply(s,q).ok,false);assert.equal(W.serialize(s),after);const next=plan(f);assert.ok(W.commitLocalSupply(s,next).ok);assert.equal(W.stock(s).planche,2);assert.deepEqual(box.crate,{bois:0,pierre:1,fibre:2});
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('casier sur vrai plancher, session v'+version+' : contrôle modèle, sortie et carnet sans nouveau jeton',()=>{
 const original=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8').trim(),session=readClochesSession(original)!;assert.equal(saveClochesSession(session),original);
 // Declared checkpoint after return to home. Keep the legacy cloches/survey/metal ledger.
 const s=session.world;delete session.excursion;session.seen=true;s.region='home';s.nav={version:1,mode:'moored',dock:'home'};Object.assign(s.player,{x:-21,z:8.5});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:3};s.atelier={...W.stock(s),bench2:true};
 assert.ok(W.place(s,'etabli',{x:-19,z:8.5},3*Math.PI/2).ok);const bench=s.buildings.at(-1)!;
 assert.ok(W.place(s,'caillebotis',{x:-21,z:6.5},0).ok);const floor=s.buildings.at(-1)!;
 assert.ok(W.place(s,'casier',floor,0,false,false,{kind:'floor',ids:[floor.id]}).ok);const box=s.buildings.at(-1)!;
 assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);s.bag.bois=1;const before=saveClochesSession(session),j=JSON.parse(before);assert.equal(j.version,version);assert.equal(saveClochesSession(readClochesSession(before)!),before);
 const ready={bench:true,crate:true,floor:true};assert.equal(previewLocalSupplySession(session,'planche',bench.id,box.id,{...ready,floor:false}).ok,false);const p=previewLocalSupplySession(session,'planche',bench.id,box.id,ready);assert.ok(p.plan,p.why);assert.equal(saveClochesSession(session),before);
 assert.ok(commitLocalSupplySession(session,p.plan,ready).ok);const after=saveClochesSession(session),k=JSON.parse(after);assert.deepEqual(k.requires,j.requires);assert.equal(k.version,version);assert.deepEqual(k.cloches,j.cloches);assert.equal(k.choice,j.choice);assert.equal(k.t,j.t);assert.equal(k.serial,j.serial);assert.equal(k.atelier.planche,j.atelier.planche+1);assert.equal(box.crate,undefined);assert.equal(s.bag.bois,0);assert.equal(saveClochesSession(readClochesSession(after)!),after);assert.equal(W.manage(s,floor.id,'remove').ok,false);
});

test('adaptateur: sélection plus récente, annulation UI et session rechargée détruisent l’ancien ticket',()=>{
 const {s,bench,box}=camp(),session=clochesSession(s),ready={bench:true,crate:true,floor:true};const raw=saveClochesSession(session);
 const a=previewLocalSupplySession(session,'planche',bench.id,box.id,ready).plan!;assert.ok(a);
 const b=previewLocalSupplySession(session,'corde',bench.id,box.id,ready).plan!;assert.ok(b);assert.equal(commitLocalSupplySession(session,a,ready).ok,false);clearLocalSupplySession(session);assert.equal(commitLocalSupplySession(session,b,ready).ok,false);
 const c=previewLocalSupplySession(session,'planche',bench.id,box.id,ready).plan!;const restored=readClochesSession(raw)!;assert.equal(commitLocalSupplySession(restored,c,ready).ok,false);assert.equal(commitLocalSupplySession(session,c,ready).ok,false);assert.equal(saveClochesSession(session),raw);
 const d=previewLocalSupplySession(session,'planche',bench.id,box.id,ready).plan!;assert.equal(previewLocalSupplySession(session,'planche',bench.id,box.id,{...ready,crate:false}).ok,false);assert.equal(commitLocalSupplySession(session,d,ready).ok,false);assert.equal(saveClochesSession(session),raw);
});
test('aucun appoint sur un support absent ou un casier ancien hors sol; pas de réparation implicite',()=>{
 const f=camp(),{s,box}=f;box.support={floors:['pose-999']};const malformed=W.serialize(s);assert.equal(quote(f).ok,false);assert.equal(W.serialize(s),malformed);delete box.support;
 Object.assign(box,{x:110,z:0});const old=W.serialize(s);assert.equal(quote(f).ok,false);assert.equal(W.serialize(s),old);
});

// Native paid kit plus a real approachable bench and crate, seed42.
const raisedPose={x:-18.5,z:7.5,a:0};
function raisedCamp(){
 const s=W.newWorld(42);s.axe=true;s.atelier={...W.stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:30,baies:10};Object.assign(s.player,worldPoint(raisedPose,0,-2.65));W.discover(s);
 assert.ok(W.placeJ2Kit(s,raisedPose).ok);const id=s.j2!.kits[0].id;
 assert.ok(W.place(s,'etabli',{x:-19.8,z:3.5},0).ok);assert.ok(W.place(s,'casier',{x:-16.5,z:3.5},0).ok);const [bench,box]=s.buildings;
 for(let i=0;i<2;i++)assert.ok(W.transferCrate(s,box.id,'fibre','deposit').ok);s.bag.fibre=0;
 return {s,id,bench,box};
}
test('J5 : véritable rampe payée/remboursée ABA brise le ticket même si les octets sont identiques',()=>{
 const {s,id,bench,box}=raisedCamp(),p=W.previewLocalSupply(s,'corde',bench.id,box.id).plan!;assert.ok(p);assert.deepEqual(p.fromCrate,{fibre:2});const before=W.serialize(s),corde=W.stock(s).corde;
 assert.ok(W.attachJ2Ramp(s,id).ok);assert.ok(W.removeJ2(s,id,'ramp').ok);assert.equal(W.serialize(s),before);
 assert.equal(W.commitLocalSupply(s,p).ok,false);assert.equal(W.serialize(s),before);assert.equal(W.commitLocalSupply(s,p).ok,false);
 const q=W.previewLocalSupply(s,'corde',bench.id,box.id).plan!;assert.ok(q);assert.ok(W.commitLocalSupply(s,q).ok);assert.equal(box.crate,undefined);assert.equal(W.stock(s).corde,corde+1);
});
test('J5 : vrai acteur en rampe, palier et extension doit redescendre, sans aucune mutation',()=>{
 const {s,id,bench,box}=raisedCamp();assert.ok(W.attachJ2Ramp(s,id).ok);Object.assign(s.player,worldPoint(raisedPose,1.35,.75));W.discover(s);
 s.bag.fibre=20;assert.ok(W.attachJ3Extension(s,id).ok);
 const dir=(x:number,z:number)=>worldPoint({...raisedPose,x:0,z:0},x,z);
 for(let i=0;i<45;i++)W.step(s,1/60,dir(0,-1));for(let i=0;i<17;i++)W.step(s,1/60,dir(-1,0));
 const seen=new Set<string>();for(let i=0;i<60;i++){W.step(s,1/60,dir(0,1));const on=s.j2?.on;if(!on||seen.has(on.part))continue;seen.add(on.part);const before=W.serialize(s),q=W.previewLocalSupply(s,'corde',bench.id,box.id);assert.equal(q.ok,false);assert.match(q.why,/Redescends au sol/);assert.equal(q.plan,undefined);assert.equal(W.serialize(s),before);}
 assert.deepEqual([...seen],['ramp','deck','extension']);
});

test('J5 : chacun des cinq mutateurs J2/J3 invalide un ancien ticket, même si sa tentative est refusée',()=>{
 for(const name of ['kit','ramp','remove','extension','remove-extension'] as const){
  const {s,bench,box}=raisedCamp(),p=W.previewLocalSupply(s,'corde',bench.id,box.id).plan!;assert.ok(p);const before=W.serialize(s);
  const rejected=name==='kit'?W.placeJ2Kit(s,raisedPose):name==='ramp'?W.attachJ2Ramp(s,'pose-999'):name==='remove'?W.removeJ2(s,'pose-999','ramp'):name==='extension'?W.attachJ3Extension(s,'pose-999'):W.removeJ3Extension(s,'pose-999');
  assert.equal(rejected.ok,false,name);assert.equal(W.serialize(s),before,name);assert.equal(W.commitLocalSupply(s,p).ok,false,name);assert.equal(W.serialize(s),before,name);
 }
});
