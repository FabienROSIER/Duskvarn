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
