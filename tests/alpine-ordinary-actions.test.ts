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
