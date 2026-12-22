import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arriveMassif,walkMassif} from './massif-recovery-fixture.ts';
import {assemble,stock} from '../src/world.ts';
import {massifBaseSite,saveMassifSession,readMassifSession,presentationMassif,stepMassifSession} from '../src/massif.ts';
import {ancienChantierGeometry} from '../src/ancien-chantier-geometry.ts';
async function api(){const m=await import('../src/ancien-chantier.ts').catch(()=>undefined);assert.ok(m,'Transactions ancien chantier absentes');return m;}
const idle={steer:0,throttle:0};
function prepared(seed:number){
 return arriveMassif(seed,true,true,s=>{
   assert.ok(assemble(s.core.world,'planche').ok);
   assert.ok(assemble(s.core.world,'corde').ok);
 });
}
test('vrai quai : opt-in LAB103, pas de paiement/atelier à distance; ancien carnet identique',async()=>{
 const m=await api(),{s,quai}=prepared(317);
 assert.equal(JSON.parse(quai).version,101);assert.equal(saveMassifSession(readMassifSession(quai)!),quai);
 const bag={...s.core.world.bag};assert.ok(m.enableAncienChantier(s).ok);
 assert.deepEqual(s.core.world.bag,bag);
 const raw=saveMassifSession(s);assert.equal(JSON.parse(raw).version,103);assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
 assert.equal(m.enableAncienChantier(s).ok,false);assert.equal(m.reparerAncienChantier(s).ok,false);
 assert.equal(m.deposerPlanchesChantier(s).ok,false);assert.equal(m.assembleAncienChantier(s,'pic').ok,false);
 assert.equal(saveMassifSession(s),raw);
});
test('action au vrai site : payer 3 bois, fabriquer réellement au même niveau, retirer seulement nos planches, reconstruire',async()=>{
 const m=await api(),{s}=prepared(317),f=massifBaseSite(s),g=ancienChantierGeometry(f)!;
 assert.ok(m.enableAncienChantier(s).ok);
 const route=f.east,abri=f.shelters[2];walkMassif(s,abri.approach);walkMassif(s,abri.center);
 while(s.core.world.player.temp<99.99)stepMassifSession(s,.25,idle);
 walkMassif(s,abri.approach);walkMassif(s,f.at(0,122));
 for(let i=route.length-1;i>=3;i--)walkMassif(s,route[i]);
 walkMassif(s,g.full.ramp!.approach,.05);
 const before=saveMassifSession(s),b={...s.core.world.bag};
 const preview=m.previewReparerAncienChantier(s);assert.ok(preview.ok,JSON.stringify(preview));assert.equal(saveMassifSession(s),before);
 assert.ok(m.reparerAncienChantier(s).ok);assert.equal(s.core.world.bag.bois,b.bois-3);
 const paid=saveMassifSession(s);assert.equal(m.reparerAncienChantier(s).ok,false);assert.equal(saveMassifSession(s),paid);
 const p={x:g.full.assise.x,z:g.full.assise.z-.43};walkMassif(s,p,.04);
 assert.ok(presentationMassif(s)!.site.deckAt?.(presentationMassif(s)!.player));
 assert.equal(m.deposerPlanchesChantier(s).ok,false);
 const r=m.assembleAncienChantier(s,'pic');assert.ok(r.ok,JSON.stringify(r));assert.equal(stock(s.core.world).pic,true);
 assert.equal(s.core.world.bag.pierre,b.pierre-3);
 const repaired=saveMassifSession(s),restored=readMassifSession(repaired)!;
 assert.equal(saveMassifSession(restored),repaired);
 walkMassif(s,g.full.ramp!.approach,.05);
 assert.ok(m.deposerPlanchesChantier(s).ok);assert.equal(s.core.world.bag.bois,b.bois);
 const removed=saveMassifSession(s);assert.equal(m.deposerPlanchesChantier(s).ok,false);assert.equal(saveMassifSession(s),removed);
 assert.ok(m.reparerAncienChantier(s).ok);assert.equal(s.core.world.bag.bois,b.bois-3);
});
