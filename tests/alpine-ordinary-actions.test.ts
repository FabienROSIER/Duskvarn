import {test} from 'node:test';import assert from 'node:assert/strict';
import {makeTrialOrdinaryFieldRow} from './alpine-trial-fixture.ts';
import {readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';
import {act,attack,reach,stock} from '../src/world.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
const api=()=>import('../src/alpine-ordinary-actions.ts');
test('Après vrai retour et marche au Rivage, le port ordinaire récolte puis paie exactement une corde native',async()=>{
 const row=await makeTrialOrdinaryFieldRow(),read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world;
 const {ordinaryFieldRecipes,applyOrdinaryFieldCommand}=await api();
 assert.ok(ordinaryFieldRecipes(s).find(x=>x.id==='corde')?.why);assert.equal(w.bag.fibre,0);const before=saveExpedition(s);
 assert.equal(applyOrdinaryFieldCommand(s,{kind:'recipe',id:'corde'}).ok,false);assert.equal(saveExpedition(s),before);
 const node=reach(w)!;assert.equal(node.kind,'fibre');const left=node.left;
 for(let i=0;i<2;i++){const cloned=readNativeDentSave(saveExpedition(s));assert.ok(cloned.kind==='composite');const expected=act(cloned.session.cloches.world);assert.ok(typeof expected!=='string'&&expected.ok);assert.deepEqual(applyOrdinaryFieldCommand(s,{kind:'gather'}),expected);assert.equal(saveExpedition(s),saveExpedition(cloned.session));stepExpeditionSession(s,.75,{steer:0,throttle:0});}
 assert.equal(node.left,left-2);assert.equal(w.bag.fibre,2);const recipe=ordinaryFieldRecipes(s).find(x=>x.id==='corde')!;assert.equal(recipe.why,'');assert.deepEqual(recipe.parts,[{key:'fibre',have:2,need:2}]);assert.equal(stock(w).corde,0);
 assert.equal(applyOrdinaryFieldCommand(s,{kind:'recipe',id:'corde'}).ok,true);assert.equal(w.bag.fibre,0);assert.equal(stock(w).corde,1);const paid=saveExpedition(s);assert.equal(applyOrdinaryFieldCommand(s,{kind:'recipe',id:'corde'}).ok,false);assert.equal(saveExpedition(s),paid);assert.equal(s.dent?.trip,undefined);assert.equal(s.massif,undefined);
});
test('Le port ordinaire de combat conserve la dépense de souffle et le cooldown du coup natif même dans le vide',async()=>{
 const row=await makeTrialOrdinaryFieldRow(),a=readNativeDentSave(row.primary),b=readNativeDentSave(row.primary);assert.ok(a.kind==='composite'&&b.kind==='composite');const {applyOrdinaryFieldCommand}=await api();const x=applyOrdinaryFieldCommand(a.session,{kind:'attack'}),y=attack(b.session.cloches.world);
 assert.deepEqual(x,y);assert.equal(saveExpedition(a.session),saveExpedition(b.session));assert.equal(a.session.cloches.world.player.stamina,88);assert.equal(a.session.cloches.world.fight,.60);
 const before=saveExpedition(a.session);assert.equal(applyOrdinaryFieldCommand(a.session,{kind:'attack'}).ok,false);assert.equal(saveExpedition(a.session),before);
});

import {makeTrialOrdinaryFieldRepo,makeTrialMassifOrdinaryFieldRepo} from './alpine-trial-fixture.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {createCanonicalDentResume} from '../src/expedition-dent-admission.ts';
import {createMassifTargetAdoption} from '../src/expedition-massif-adoption.ts';
for(const mode of ['dent','massif'] as const)test('Carnet '+mode+' : récolte, fabrication et combat natifs conservent le même owner, frame, coût et writer',async()=>{
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:1500}),q=mode==='dent'?await makeTrialOrdinaryFieldRepo():await makeTrialMassifOrdinaryFieldRepo();
 try{
  const d=mode==='dent'?createCanonicalDentResume(q.repo as Awaited<ReturnType<typeof makeTrialOrdinaryFieldRepo>>['repo'],host):null,m=mode==='massif'?createMassifTargetAdoption(q.repo as Awaited<ReturnType<typeof makeTrialMassifOrdinaryFieldRepo>>['repo'],host):null;
  const dent=d&&await d.open(q.row,true),massif=m&&await m.open(q.row,true),owner=dent??massif;assert.ok(owner);const rt=dent?dent.activateRuntime():massif?.runtime;assert.ok(rt&&host.draw(rt,0));if(massif)assert.ok(m!.activate(massif,true));
  const s=owner.session,w=s.cloches.world,bag=w.bag.fibre,rope=stock(w).corde,camp=structuredClone(s.massifCamp),apply=(command:import('../src/alpine-ordinary-actions.ts').OrdinaryFieldCommand)=>dent?(rt as NonNullable<ReturnType<typeof dent.activateRuntime>>).ordinaryField(command):m!.ordinaryField(massif!,command),save=()=>dent?(rt as NonNullable<ReturnType<typeof dent.activateRuntime>>).save():m!.save(massif!);
  assert.equal(apply({kind:'gather'}).applied,true);assert.ok(host.draw(rt,0));assert.equal(apply({kind:'gather'}).applied,true);assert.ok(host.draw(rt,0));assert.equal(w.bag.fibre,bag+2);assert.equal((await q.repo.get(q.row.id))?.revision,q.row.revision);
  assert.equal(apply({kind:'recipe',id:'corde'}).applied,true);assert.equal(w.bag.fibre,bag);assert.equal(stock(w).corde,rope+1);assert.ok(host.draw(rt,0));assert.ok(await save());assert.ok(host.draw(rt,0));const paid=await q.repo.get(q.row.id);assert.ok(paid);assert.equal(paid.revision,q.row.revision+1);assert.equal(paid.backup,q.row.primary);assert.equal(paid.primary,saveExpedition(s));
  const stamina=w.player.stamina,attack=apply({kind:'attack'});assert.equal(attack.applied,true);assert.equal(w.player.stamina,stamina-12);assert.equal(w.fight,.60);assert.ok(host.draw(rt,0));assert.ok(await save());assert.ok(host.draw(rt,0));const afterAttack=await q.repo.get(q.row.id);assert.ok(afterAttack);assert.equal(afterAttack.revision,paid.revision+1);assert.equal(afterAttack.backup,paid.primary);assert.equal(apply({kind:'attack'}).applied,false);assert.equal(w.player.stamina,stamina-12);assert.equal(w.fight,.60);assert.equal(s,owner.session);assert.equal(rt.session,s);assert.equal(d?d.current():m!.current(),owner);assert.deepEqual(s.massifCamp,camp);
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});

import {makeTrialOrdinaryHearthRepo} from './alpine-trial-fixture.ts';
test('Foyer ordinaire : pose native seulement avec devis hôte courant post-rendu, même propriétaire et paiement une fois',async()=>{
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),q=await makeTrialOrdinaryHearthRepo();let camera='A',preview=false,visual=false;
 // CPU witness is an explicitly synthetic preview port; the real browser
 // test below must exercise the actual authored renderer and canvas gesture.
 const host=createCanonicalAlpineHost({...rig,ordinaryHearth:{camera:()=>camera,pick:()=>q.target,preview(){preview=true;return true;},current:()=>preview&&visual,clear(){preview=false;visual=false;}},draw(...args:Parameters<typeof rig.draw>){const r=rig.draw(...args);visual=!!r&&preview;return r;}},{timeout:1500});
 try{const control=createCanonicalDentResume(q.repo,host),owner=await control.open(q.row,true);assert.ok(owner);const rt=owner.activateRuntime()!;assert.ok(rt&&host.draw(rt,0));const s=rt.session,w=s.cloches.world,bag={...w.bag},fires=w.buildings.filter(b=>b.kind==='feu').length,serial=w.serial;
  assert.equal(rt.ordinaryHearth({kind:'feu',point:q.target,angle:0} as any).applied,false);
  const first=host.quoteOrdinaryHearth(rt,100,100,0);assert.ok(first.ok);assert.deepEqual(first.quote.cost,{bois:3,pierre:3});assert.deepEqual(w.bag,bag);camera='B';assert.equal(rt.ordinaryHearth(first.quote).applied,false);assert.deepEqual(w.bag,bag);
  const second=host.quoteOrdinaryHearth(rt,100,100,0);assert.ok(second.ok);assert.ok(host.draw(rt,0));assert.equal(rt.ordinaryHearth(second.quote).applied,false);
  const fresh=host.quoteOrdinaryHearth(rt,100,100,0);assert.ok(fresh.ok);assert.equal(rt.ordinaryHearth(fresh.quote).applied,true);assert.equal(rt.ordinaryHearth(fresh.quote).applied,false);assert.equal(w.bag.bois,0);assert.equal(w.bag.pierre,0);assert.equal(w.buildings.filter(b=>b.kind==='feu').length,fires+1);assert.equal(w.serial,serial+1);assert.deepEqual(w.buildings.find(b=>b.id==='pose-'+(serial+1))&&{x:w.buildings.find(b=>b.id==='pose-'+(serial+1))!.x,z:w.buildings.find(b=>b.id==='pose-'+(serial+1))!.z},q.target);assert.equal(control.current(),owner);assert.equal(owner.session,s);host.cancelOrdinaryHearth(rt);assert.ok(host.draw(rt,0));assert.ok(await rt.save());assert.ok(host.draw(rt,0));const saved=await q.repo.get(q.row.id);assert.ok(saved);assert.equal(saved.revision,q.row.revision+1);assert.equal(saved.backup,q.row.primary);assert.equal(saved.primary,saveExpedition(s));
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});

test('Carnet du propriétaire revenu : mêmes objectif, contexte et repères naturels connus, aucune écriture ni révélation',async()=>{
 const row=await makeTrialOrdinaryFieldRow(),read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,before=saveExpedition(s),{ordinaryJournalSnapshot}=await api(),{objective,context}=await import('../src/world.ts'),{mapSheet,archipelagoSheet}=await import('../src/carnet.ts');
 assert.equal(s.dent?.seen,true);assert.equal(s.cloches.seen,undefined);
 const journal=ordinaryJournalSnapshot(s);assert.ok(journal);assert.equal(journal.objective,objective(w));assert.equal(journal.context,context(w));assert.deepEqual(journal.local,mapSheet(w,new Set(w.seen)));
 const {atlasCloches}=await import('../src/cloches-atlas.ts'),knownNorth=atlasCloches(s.cloches,true),unknownNorth=atlasCloches(s.cloches);assert.ok(journal.atlas&&knownNorth&&unknownNorth);assert.deepEqual(journal.atlas,knownNorth);
 assert.equal(journal.atlas.explorationHint,'Piste libre · Au sud du Goulet, une passe vers d’autres terres. En canot, cherche « Prendre la passe ». Dent Blanche · Retour par la passe au nord du Goulet.');
 // A known northern destination changes the local clue only; the southern land stays uncharted.
 assert.deepEqual(journal.atlas,{...unknownNorth,explorationHint:journal.atlas.explorationHint});assert.equal(journal.atlas.coasts.some(c=>c.id==='cloches'),false);assert.equal(journal.atlas.marks.some(m=>m.id==='cloches'||m.id==='cloches-quai'),false);assert.equal(saveExpedition(s),before);
 const sailing=await makeTrialDentReturnRowForJournal();assert.equal(ordinaryJournalSnapshot(sailing),null);
});
async function makeTrialDentReturnRowForJournal(){const {makeTrialDentReturnRow}=await import('./alpine-trial-fixture.ts'),row=await makeTrialDentReturnRow(),read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');return read.session;}

import {makeTrialOrdinaryCiteRepo} from './alpine-trial-fixture.ts';
test('Mission Cité du même Dent revenu : essai/cancel/confirmation native sans perte de l’état transitoire ni coût ni autre writer',async()=>{
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),q=await makeTrialOrdinaryCiteRepo();let mounted=false;const host=createCanonicalAlpineHost({...rig,ordinaryCiteCurrent:()=>mounted},{timeout:1500});
 try{const control=createCanonicalDentResume(q.repo,host),owner=await control.open(q.row,true);assert.ok(owner);const rt=owner.activateRuntime()!;assert.ok(rt&&host.draw(rt,0));const s=rt.session,w=s.cloches.world,bag={...w.bag},buildings=structuredClone(w.buildings);const raw=saveExpedition(s);
  assert.equal(rt.ordinaryField({kind:'cite-caisson'}).applied,false);assert.equal(saveExpedition(s),raw);assert.equal(w.chantierCite,undefined);mounted=true;const examine=rt.ordinaryField({kind:'cite-caisson'});assert.equal(examine.ok,true);assert.equal(examine.applied,false);assert.equal(w.chantierCite,undefined);assert.ok(host.draw(rt,0));
  const {islandToWorld,dist,footInteraction}=await import('../src/world.ts');const goal=islandToWorld(w.seed,'shoal',q.site.appuis.terrasses);let reached=false;for(let i=0;i<10000;i++){const p=w.player,L=dist(goal,p);if(L<.2){reached=true;break;}assert.ok(rt.step(1/60,{steer:0,throttle:0},{x:(goal.x-p.x)/L,z:(goal.z-p.z)/L}));if(i%15===0)assert.ok(host.draw(rt,0));}assert.ok(reached);assert.ok(host.draw(rt,0));assert.equal(footInteraction(w).kind,'cite-caisson');
  assert.equal(rt.ordinaryField({kind:'cite-confirm',option:'terrasses'}).applied,false);
  assert.equal(rt.ordinaryField({kind:'cite-caisson'}).confirmation,'terrasses');assert.ok(host.draw(rt,0));assert.equal(rt.ordinaryField({kind:'cite-confirm',option:'ponton'}).applied,false);assert.equal(rt.ordinaryField({kind:'cite-cancel'}).applied,true);assert.ok(host.draw(rt,0));assert.equal(rt.ordinaryField({kind:'cite-confirm',option:'terrasses'}).applied,false);
  assert.equal(rt.ordinaryField({kind:'cite-caisson'}).confirmation,'terrasses');assert.ok(host.draw(rt,0));mounted=false;assert.equal(rt.ordinaryField({kind:'cite-confirm',option:'terrasses'}).applied,false);assert.equal(w.cite,undefined);mounted=true;assert.equal(rt.ordinaryField({kind:'cite-confirm',option:'terrasses'}).applied,true);assert.deepEqual(w.cite,{ouvrage:'terrasses'});assert.equal(w.chantierCite,undefined);assert.deepEqual(w.bag,bag);assert.deepEqual(w.buildings,buildings);assert.equal(control.current(),owner);assert.equal(rt.session,s);
  assert.ok(host.draw(rt,0));assert.ok(await rt.save());assert.ok(host.draw(rt,0));const paid=await q.repo.get(q.row.id);assert.ok(paid);assert.equal(paid.revision,q.row.revision+1);assert.equal(paid.backup,q.row.primary);assert.ok(await rt.abandon(true));const resumed=await control.open(paid,true);assert.ok(resumed);assert.deepEqual(resumed.session.cloches.world.cite,{ouvrage:'terrasses'});assert.equal(resumed.session.dent?.trip,undefined);
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});
