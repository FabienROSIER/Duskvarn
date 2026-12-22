import {test} from 'node:test';
import assert from 'node:assert/strict';
import {anchorCandidate,goBench,recoverPair} from './frein-ancrage-fixture.ts';
import {saveMassifSession,readMassifSession} from '../src/massif.ts';
import {saveClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {stock} from '../src/world.ts';
import {canPlaceFerrure,ferrureStock,placeFerrure,manageClochesSession} from '../src/fours.ts';
import {sailFoursToGoulet} from './fours-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
async function api(){const m=await import('../src/massif-frein.ts').catch(()=>undefined);assert.ok(m,'Transactions griffe absentes');return m;}
test('bois réellement payé au vrai établi, repli de base, lecture LAB104 et remboursement exclusif',async()=>{
 const m=await api(),{s,before}=anchorCandidate('bois');
 const native=saveMassifSession(s);assert.equal(JSON.parse(native).version,101);
 assert.ok(m.previewInstallAnchor(s,'bois').ok);assert.equal(saveMassifSession(s),native);
 assert.ok(m.installAnchor(s,'bois').ok);assert.equal(stock(s.core.world).planche,before.stock.planche-1);assert.equal(stock(s.core.world).corde,before.stock.corde-1);assert.equal(s.core.world.bag.pierre,before.bag.pierre-1);
 const installed=saveMassifSession(s);assert.equal(JSON.parse(installed).version,104);assert.equal(saveMassifSession(readMassifSession(installed)!),installed);
 assert.equal(m.installAnchor(s,'fer').ok,false);assert.equal(saveMassifSession(s),installed);
 const full=readMassifSession(installed)!;full.core.world.bag.pierre=1e6;const raw=saveMassifSession(full);assert.equal(m.removeAnchor(full).ok,false);assert.equal(saveMassifSession(full),raw);
 assert.ok(m.removeAnchor(s).ok);assert.deepEqual(stock(s.core.world),before.stock);assert.deepEqual(s.core.world.bag,before.bag);assert.equal(s.anchor,undefined);
 const removed=saveMassifSession(s);assert.equal(JSON.parse(removed).version,101);assert.equal(m.removeAnchor(s).ok,false);assert.equal(saveMassifSession(s),removed);
});
test('vraie paire des Cloches réservée : projection historique canonique sans doublon, rendue puis utilisée sur vrai mur',async()=>{
 const m=await api(),{s,before}=anchorCandidate('fer');assert.equal(before.kits,1);
 assert.ok(m.installAnchor(s,'fer').ok);assert.equal(stock(s.core.world).corde,before.stock.corde-1);assert.equal(ferrureStock(s.core),0);assert.equal(m.freinFerrageAppris(s),true);
 assert.equal(canPlaceFerrure(s.core,{x:145.989,z:5.064},3*Math.PI/4).ok,false);
 assert.equal(readClochesSession(saveClochesSession(s.core)),null,'noyau runtime réservé ne doit pas exporter un deuxième kit');
 const raw=saveMassifSession(s),outer=JSON.parse(raw);assert.equal(outer.version,104);
 const projected=readClochesSession(outer.native)!;assert.ok(projected);assert.equal(ferrureStock(projected),1);
 const r=readMassifSession(raw)!;assert.equal(ferrureStock(r.core),0);assert.equal(r.anchor?.method,'fer');assert.equal(saveMassifSession(r),raw);
 assert.equal(ferrureStock(s.core),0,'encoder n’a pas muté les kits libres');
 assert.ok(m.removeAnchor(r).ok);assert.equal(ferrureStock(r.core),1);assert.equal(stock(r.core.world).corde,before.stock.corde);assert.equal(m.removeAnchor(r).ok,false);
 const w=r.core.world;sailFoursToGoulet(r.core);
 const point={x:145.989,z:5.064},angle=3*Math.PI/4;marcher(w,w.shoal.plateau,.6);marcher(w,{x:point.x-1.6,z:point.z-1},.35);
 assert.ok(placeFerrure(r.core,point,angle).ok);assert.equal(ferrureStock(r.core),0);const id=r.core.ferrage!.walls[0];
 assert.ok(manageClochesSession(r.core,id,'remove').ok);assert.equal(ferrureStock(r.core),1);assert.ok(readMassifSession(saveMassifSession(r)));
});
test('deuxième paire réellement forgée pendant première liée, pas perte de capacité ou duplication',async()=>{
 const m=await api(),{s}=anchorCandidate('fer');assert.ok(m.installAnchor(s,'fer').ok);assert.equal(ferrureStock(s.core),0);
 recoverPair(s,true);goBench(s);assert.equal(ferrureStock(s.core),1);assert.equal(s.core.ferrage!.rawLeft,1);
 const raw=saveMassifSession(s),r=readMassifSession(raw)!;assert.equal(ferrureStock(r.core),1);assert.equal(r.anchor?.method,'fer');assert.equal(saveMassifSession(r),raw);
 assert.ok(m.removeAnchor(r).ok);assert.equal(ferrureStock(r.core),2);assert.equal(r.core.ferrage!.rawLeft,1);assert.ok(readClochesSession(saveClochesSession(r.core)));
});
test('LAB104 malformé ne fuit jamais son stock projeté en carnet ancien',async()=>{
 const m=await api(),{s}=anchorCandidate('fer');assert.ok(m.installAnchor(s,'fer').ok);
 const bad={...s,sled:undefined},raw=saveMassifSession(bad);
 assert.equal(JSON.parse(raw).version,104);assert.equal(readMassifSession(raw),null);
});
import {anchorJourney,arriveAnchored} from './frein-ancrage-journey-fixture.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {readFileSync} from 'node:fs';
import {enableAncienChantier,reparerAncienChantier,atelierAncienAccessible} from '../src/ancien-chantier.ts';
import {approachOldYard,reachYard} from './ancien-chantier-journey-fixture.ts';
import {walkMassif} from './massif-recovery-fixture.ts';
for(const [seed,method] of [[42,'bois'],[317,'fer']] as const)test('expédition réelle '+seed+' '+method+' : freinage, reprise explicite, réutilisation autre pente et comparateur doux',async()=>{
 const m=await api(),r=anchorJourney(seed,method);
 assert.equal(r.a.s.anchor?.method,method);assert.ok(r.r.beforeBrake.speed>1.5);
 assert.equal(r.r.held.speed,0);assert.ok(r.r.drift.speed>.5&&r.r.braking>60&&r.r.distance>1&&r.r.distance<2);
 assert.ok(r.r.after.hp===100&&r.ret.second.after.hp===100);
 assert.ok(r.ret.second.startGrade<-.60);assert.ok(r.ret.second.braking>60&&r.ret.second.distance>1);
 assert.ok(r.compare.successfulHeadings>=1);assert.ok(r.compare.gentler.seconds<(r.r.braking+r.r.releaseTicks)/60);assert.ok(r.compare.direct.seconds<r.compare.gentler.seconds);
 const riding=readMassifSession(r.r.mounted)!;assert.equal(m.removeAnchor(riding).ok,false);
 assert.equal(saveMassifSession(riding),r.r.mounted);
 const stopped=readMassifSession(r.r.stoppedRaw)!;assert.equal(m.removeAnchor(stopped).ok,false,'aucun établi sur pente');
 assert.equal(saveMassifSession(stopped),r.r.stoppedRaw);
 for(const raw of [r.a.quai,r.r.at,r.r.mounted,r.r.mid,r.r.stoppedRaw,r.ret.out,r.ret.second.stoppedRaw])assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
 const files=seed===42?{'42-quai':r.a.quai,'42-mid':r.r.mid,'42-stop':r.r.stoppedRaw,'42-retour-dent':r.ret.out,'42-revisite':r.ret.second.stoppedRaw}:{'317-quai-fer':r.a.quai,'317-mid-fer':r.r.mid,'317-retour-dent-fer':r.ret.out,'317-revisite-fer':r.ret.second.stoppedRaw};
 for(const [name,raw] of Object.entries(files))assert.equal(raw,readFileSync(new URL('../experiments/massif-frein-ancrage/fixtures/'+name+'.json',import.meta.url),'utf8'),'rejeu '+name);
});
test('coexistence LAB103, atelier ancien réel : réparation, retrait/réinstallation sans perte et version après retrait',async()=>{
 const m=await api(),{s}=arriveAnchored(317,'bois');assert.ok(enableAncienChantier(s).ok);
 approachOldYard(s);const g=reachYard(s);assert.ok(reparerAncienChantier(s).ok);walkMassif(s,{x:g.full.assise.x,z:g.full.assise.z-.43},.04);assert.ok(atelierAncienAccessible(s));
 assert.ok(m.fitsAnchorAtBench(s));const before=saveMassifSession(s),bag={...s.core.world.bag},a={...stock(s.core.world)};
 assert.ok(m.removeAnchor(s).ok);const removed=saveMassifSession(s);
 assert.equal(JSON.parse(removed).version,103);assert.equal(s.chantier?.phase,'restaure');
 assert.equal(stock(s.core.world).corde,a.corde+1);assert.equal(stock(s.core.world).planche,a.planche+1);assert.equal(s.core.world.bag.pierre,bag.pierre+1);
 assert.ok(m.installAnchor(s,'bois').ok);assert.equal(saveMassifSession(s),before);
});
test('LAB104 canonique et protection anciennes copies, mauvais token/kit/champ rejetés',async()=>{
 const m=await api(),{s}=anchorCandidate('fer');assert.ok(m.installAnchor(s,'fer').ok);
 const raw=saveMassifSession(s),old=readFileSync(new URL('../experiments/massif-ancien-chantier/fixtures/317-repare.json',import.meta.url),'utf8');
 assert.equal(saveMassifSession(readMassifSession(old)!),old);
 for(const edit of [(x:any)=>x.anchor.method='inconnu',(x:any)=>x.anchor.free=999,(x:any)=>x.requires.pop(),(x:any)=>x.version=103,
   (x:any)=>{delete x.sled;},(x:any)=>{delete x.anchor;},(x:any)=>{const inner=JSON.parse(x.native);inner.cloches.ferrage.kits=0;x.native=JSON.stringify(inner);},
   (x:any)=>{const inner=JSON.parse(x.native);inner.cloches.ferrage.kits=2;x.native=JSON.stringify(inner);}]){const bad=JSON.parse(raw);edit(bad);assert.equal(readMassifSession(JSON.stringify(bad)),null);}
 for(const [a,b] of [[old,raw],[raw,old]]){
  const key='duskvarn-v1-1',bytes=new Map([[key,a],[key+'-backup',b]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
  try{const item=readCarnet('1',true);assert.equal(item.future,true);assert.equal(item.selectedRaw,null);assert.equal(item.canRotate(a),false);assert.equal(bytes.get(key),a);assert.equal(bytes.get(key+'-backup'),b);}
  finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});
