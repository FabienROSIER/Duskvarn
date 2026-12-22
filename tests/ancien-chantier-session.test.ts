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
import {yardJourney,approachOldYard,reachYard} from './ancien-chantier-journey-fixture.ts';
import {slopeProject,constructProject,supply} from './assises-journey-fixture.ts';
import {placeMassifAssise,previewMassifAssise,previewMassifBench,removeMassifBench} from '../src/massif-assises.ts';
import {previewMassifCamp} from '../src/massif-camp.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {readFileSync} from 'node:fs';
for(const seed of [42,317])test('vrai lieu '+seed+' : chantier/atelier naturel, deux sorties, deuxième recette payée et reprise',()=>{
 const r=yardJourney(seed),{b,a,natural:n,returning:t}=r;
 assert.deepEqual({bois:b.start.bag.bois-a.after.bag.bois,pierre:b.start.bag.pierre-a.after.bag.pierre,fibre:b.start.bag.fibre-a.after.bag.fibre},{bois:3,pierre:3,fibre:0});
 assert.deepEqual({bois:n.begin.bag.bois-n.after.bag.bois,pierre:n.begin.bag.pierre-n.after.bag.pierre,fibre:n.begin.bag.fibre-n.after.bag.fibre},{bois:5,pierre:5,fibre:2});
 assert.ok(a.after.hp===100&&n.after.hp===100&&t.second.hp===100);assert.ok(a.failed.t>a.approach.t&&a.after.t>a.failed.t);
 assert.equal(t.second.bag.pierre,t.beforeSecond.bag.pierre-4);assert.equal(t.second.stock.lame,true);assert.equal(t.second.stock.pic,true);
 assert.equal(t.second.stock.corde,0);assert.equal(t.second.stock.planche,0);
 assert.equal(t.after.bag.bois,a.after.bag.bois);assert.equal(t.after.bag.pierre,a.after.bag.pierre-4);
 assert.ok((b.baseCraft as any).pic&&(b.baseCraft as any).lame); // Both recipes are possible before sailing.
 for(const raw of [b.quai,b.approach,a.repaired,n.raw,t.out,t.revisited])assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
 for(const [name,raw] of Object.entries(seed===42?{'42-repare':a.repaired,'42-retour-dent':t.out,'42-revisite':t.revisited}:{'317-quai':b.quai,'317-repare':a.repaired,'317-retour-dent':t.out,'317-revisite':t.revisited})){
   const fixture=readFileSync(new URL('../experiments/massif-ancien-chantier/fixtures/'+name+'.json',import.meta.url),'utf8');
   assert.equal(raw,fixture,'rejeu du vrai carnet '+name);
 }
});
test('bâtisseur libre : vraie terrasse déjà prouvée, sans visiter ni restaurer vestige de l’autre versant',async()=>{
 const m=await api(),p=slopeProject(317);assert.ok(m.enableAncienChantier(p.s).ok);
 const r=constructProject(p);
 assert.ok(p.s.assises?.bench);assert.equal(stock(p.s.core.world).pic,true);assert.equal(p.s.chantier?.phase,'ruine');
 assert.ok(r.first.cost.bois>=5);assert.ok(p.s.assises?.decks.length===2);
 assert.equal(saveMassifSession(readMassifSession(r.deck)!),r.deck);
});
test('concept activable sans déplacer un chantier v102 existant ; refus d’activation si vrai volume déjà occupé',async()=>{
 const m=await api(),{s}=arriveMassif(317,true,true,ss=>{supply(ss);});
 const f=massifBaseSite(s),g=ancienChantierGeometry(f)!;
 approachOldYard(s);reachYard(s);
 assert.ok(placeMassifAssise(s,{x:g.full.assise.x,z:g.full.assise.z,a:0,kind:'bois',entry:'south'}).ok);
 const route=f.east;walkMassif(s,route[3]);for(let i=4;i<route.length;i++)walkMassif(s,route[i]);walkMassif(s,f.at(0,122));walkMassif(s,f.dock.land);
 const raw=saveMassifSession(s);assert.equal(JSON.parse(raw).version,102);
 assert.equal(m.enableAncienChantier(s).ok,false);assert.equal(saveMassifSession(s),raw);assert.equal(s.chantier,undefined);
});
test('pas de double occupation des vrais appuis/atelier ; ancien bois ne peut pas être démonté en matériel gratuit',async()=>{
 const m=await api(),{s}=arriveMassif(317,true,true,ss=>{supply(ss);});assert.ok(m.enableAncienChantier(s).ok);
 approachOldYard(s);const g=reachYard(s);const before=saveMassifSession(s);
 assert.equal(previewMassifAssise(s,{...g.full.assise,a:0,kind:'bois',entry:'south'}).ok,false);
 assert.equal(previewMassifBench(s,g.bench,0).ok,false);assert.equal(previewMassifCamp(s,'feu',{x:g.full.assise.x,z:g.full.assise.z-.43}).ok,false);
 assert.equal(removeMassifBench(s).ok,false);assert.equal(m.deposerPlanchesChantier(s).ok,false);
 assert.equal(saveMassifSession(s),before);
});
test('LAB103 canonique, ancien carnet v102 et primary/backup protégés, état forgé rejeté',async()=>{
 const m=await api(),{s}=prepared(317);assert.ok(m.enableAncienChantier(s).ok);
 const raw=saveMassifSession(s),old=readFileSync(new URL('../experiments/assises-pente/fixtures/terrasse.json',import.meta.url),'utf8');
 assert.equal(saveMassifSession(readMassifSession(old)!),old);
 for(const edit of [(x:any)=>x.chantier.phase='fake',(x:any)=>x.chantier.free=999,(x:any)=>x.requires.pop(),(x:any)=>x.version=102,
   (x:any)=>{delete x.massif.seen;},(x:any)=>{delete x.chantier;},(x:any)=>{const a=ancienChantierGeometry(massifBaseSite(s))!.full.assise;x.assises={decks:[a]};x.requires.splice(x.requires.length-1,0,'massif-assises.lab1');}]){
   const bad=JSON.parse(raw);edit(bad);assert.equal(readMassifSession(JSON.stringify(bad)),null);
 }
 for(const [a,b] of [[old,raw],[raw,old]]){
  const key='duskvarn-v1-1',bytes=new Map([[key,a],[key+'-backup',b]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
  try{const item=readCarnet('1',true);assert.equal(item.future,true);assert.equal(item.selectedRaw,null);assert.equal(item.canRotate(a),false);assert.equal(bytes.get(key),a);assert.equal(bytes.get(key+'-backup'),b);}
  finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});
test('assemblage juxtaposé non connecté : refuse la duplication des deux poteaux historiques même si bords se touchent',async()=>{
 const m=await api(),{s}=arriveMassif(317,true,true,ss=>{supply(ss);});assert.ok(m.enableAncienChantier(s).ok);
 approachOldYard(s);const g=reachYard(s),a=g.full.assise,raw=saveMassifSession(s);
 const candidate={x:a.x-2.2,z:a.z,a:0,kind:'bois' as const,entry:'south' as const};
 const {previewAssise}=await import('../src/assises-pente.ts');
 const pure=previewAssise(massifBaseSite(s),[],candidate);assert.ok(pure.ok,'assise indépendante physiquement valide');
 assert.ok(pure.geometry.feet.some(q=>g.full.feet.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<1e-5)));
 const r=previewMassifAssise(s,candidate);assert.equal(r.ok,false,'deux poteaux identiques occupent le même support');
 assert.equal(saveMassifSession(s),raw);
});
test('deux vrais points d’observation abordables librement, aucun effet de découverte ou paiement',async()=>{
 const m=await api(),{s}=prepared(317);assert.ok(m.enableAncienChantier(s).ok);
 approachOldYard(s);const g=ancienChantierGeometry(massifBaseSite(s))!,bag={...s.core.world.bag};
 for(const o of g.sight){assert.ok(o.visible);walkMassif(s,o,.08);assert.ok(Math.hypot(presentationMassif(s)!.player.x-o.x,presentationMassif(s)!.player.z-o.z)<.09);}
 assert.deepEqual(s.core.world.bag,bag);assert.equal(s.chantier?.phase,'ruine');
});
