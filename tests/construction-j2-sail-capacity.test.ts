import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
const pose={x:-20,z:9,a:3*Math.PI/2};
function fullCamp(legacy:g.State['buildings']=[],ramp=true){
 const s=g.newWorld(42);s.atelier={...g.stock(s),bench2:true,corde:10,planche:10};s.bag={bois:1000,pierre:1000,fibre:100,baies:0};
 s.buildings=structuredClone(legacy);s.serial=Math.max(0,...legacy.map(b=>Number(b.id.slice(5))));
 Object.assign(s.player,worldPoint(pose,0,-2.65));g.discover(s);
 assert.equal(g.placeJ2Kit(s,pose).ok,true);if(ramp)assert.equal(g.attachJ2Ramp(s,s.j2!.kits[0].id).ok,true);
 const ordinaryLimit=ramp?98:99;
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){
   if(s.buildings.length===ordinaryLimit)break outer;
   const p={x,z};
   if(g.constructionGround(s,x,z)<.5||g.dist(p,pose)<7||g.dist(p,s.rack)<5||g.dist(p,s.shelter)<5)continue;
   Object.assign(s.player,p);g.place(s,'feu',p,0);
 }
 assert.equal(s.buildings.length,ordinaryLimit); // An indivisible four-post kit is one paid part; the ramp is another.
 Object.assign(s.player,s.rack);g.discover(s);return s;
}
function sail(s:g.State){
 const before={...s.bag},a={...g.stock(s)};
 assert.equal(chooseAndInstallSailFixture(s).ok,true);
 assert.deepEqual(s.bag,before);assert.deepEqual(g.stock(s),a);
 const roof=s.buildings.at(-1)!;assert.deepEqual(roof,{id:'pose-'+s.serial,kind:'toit',x:s.shelter.x,z:s.shelter.z,a:0});
 return roof;
}
test('J2: le choix historique de la voile gratuite à 100 pièces ne rend pas le carnet illisible',()=>{
 const s=fullCamp(),raw100=g.serialize(s);assert.equal(g.serialize(g.restore(raw100)!),raw100);
 const atCap=g.serialize(s);assert.equal(g.place(s,'feu',s.player,0).ok,false);assert.equal(g.serialize(s),atCap);
 const roof=sail(s),raw101=g.serialize(s),loaded=g.restore(raw101)!;
 assert.ok(loaded,'le seul 101e ouvrage payé zéro par la quête doit rester rechargeable');
 assert.equal(g.serialize(loaded),raw101);assert.equal(g.place(loaded,'feu',loaded.player,0).ok,false);
 Object.assign(loaded.player,{x:loaded.shelter.x,z:loaded.shelter.z+.5});
 const bag={...loaded.bag};assert.equal(g.manage(loaded,roof.id,'remove').ok,true);
 assert.deepEqual(loaded.bag,bag);assert.equal(loaded.buildings.length,98);
 const rawAgain=g.serialize(loaded);assert.equal(g.serialize(g.restore(rawAgain)!),rawAgain);
 assert.equal(g.place(loaded,'feu',loaded.player,0).ok,false,'le quota payé reste 100');
 const ordinary=loaded.buildings[0];Object.assign(loaded.player,ordinary);assert.equal(g.manage(loaded,ordinary.id,'remove').ok,true);assert.equal(g.place(loaded,'feu',ordinary,0).ok,true);
 assert.equal(loaded.buildings.length,98);
});
test('J2: carnet à 101 refuse toit payé, absent, déplacé, identifiant non canonique et 102 pièces',()=>{
 const s=fullCamp();sail(s);const raw=g.serialize(s);
 const bad=(mutate:(j:any)=>void)=>{const j=JSON.parse(raw);mutate(j);assert.equal(g.restore(JSON.stringify(j)),null);};
 bad(j=>j.buildings.at(-1).roofPaid=true);
 bad(j=>j.buildings.at(-1).x+=.001);
 bad(j=>j.buildings.at(-1).a=.01);
 bad(j=>j.buildings.at(-1).kind='feu');
 bad(j=>j.choice='treuil');
 bad(j=>j.choice=null);
 bad(j=>{j.serial++;});
 bad(j=>{j.buildings.at(-1).id='pose-0';});
 bad(j=>j.buildings.at(-1).forged='roof');
 bad(j=>{j.serial++;j.buildings.push({id:'pose-'+j.serial,kind:'feu',x:0,z:0,a:0});});
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('J2: exception historique de capacité conservée dans session Cloches v'+version,()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;
 assert.equal(saveClochesSession(session),old);
 const past=fullCamp(session.world.buildings);sail(past);
 const w=session.world;w.buildings=past.buildings;w.j2=past.j2;w.serial=past.serial;w.choice=past.choice;w.atelier=past.atelier;
 const raw=saveClochesSession(session);assert.equal(JSON.parse(raw).version,version);
 const restored=readClochesSession(raw)!;assert.ok(restored);assert.equal(saveClochesSession(restored),raw);
 const forged=JSON.parse(raw);forged.buildings.at(-1).roofPaid=true;assert.equal(readClochesSession(JSON.stringify(forged)),null);
});

test('J2: quatre pilotis et palier indivisibles comptent un, rampe séparée refusée à 100 payés',()=>{
 const s=fullCamp([],false);assert.equal(s.buildings.length,99);const id=s.j2!.kits[0].id;
 Object.assign(s.player,worldPoint(pose,0,-2.65));const before=g.serialize(s);
 assert.equal(g.attachJ2Ramp(s,id).ok,false);assert.equal(g.serialize(s),before);
 Object.assign(s.player,s.rack);sail(s);assert.equal(s.buildings.length,100);
 const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
});
test('un carnet ordinaire historique de 101 ouvrages sans J2 reste identique',()=>{
 const s=g.newWorld(42);s.bag={bois:1000,pierre:1000,fibre:100,baies:0};
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){
  if(s.buildings.length===100)break outer;const p={x,z};
  if(g.constructionGround(s,x,z)<.5||g.dist(p,s.rack)<5||g.dist(p,s.shelter)<5)continue;
  Object.assign(s.player,p);g.place(s,'feu',p,0);
 }
 assert.equal(s.buildings.length,100);Object.assign(s.player,s.rack);g.discover(s);sail(s);
 assert.equal(s.buildings.length,101);assert.equal(s.j2,undefined);
 const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
});
test('toit payé antérieur au refuge : la voile gratuite plus récente demeure le seul supplément admissible',()=>{
 const s=fullCamp(),old=s.buildings[0];
 Object.assign(s.player,old);assert.equal(g.manage(s,old.id,'remove').ok,true);
 Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+.5});
 assert.equal(g.place(s,'toit',s.shelter,0).ok,true);
 const paid=s.buildings.at(-1)!;assert.equal(paid.roofPaid,true);
 Object.assign(s.player,s.rack);g.discover(s);const free=sail(s),raw=g.serialize(s),loaded=g.restore(raw)!;
 assert.ok(loaded);assert.equal(g.serialize(loaded),raw);assert.ok(Number(free.id.slice(5))>Number(paid.id.slice(5)));
 assert.equal(loaded.buildings.find(b=>b.id===paid.id)?.roofPaid,true);
 // Discarding the newest free sail must not silently turn the paid ancestor
 // into the cap exception or into a free/no-refund roof.
 Object.assign(loaded.player,{x:loaded.shelter.x,z:loaded.shelter.z+.5});
 const bag={...loaded.bag};assert.equal(g.manage(loaded,free.id,'remove').ok,true);assert.deepEqual(loaded.bag,bag);
 assert.equal(g.manage(loaded,paid.id,'remove').ok,true);
 assert.deepEqual(loaded.bag,{...bag,bois:bag.bois+g.costs.toit.bois,fibre:bag.fibre+g.costs.toit.fibre});
});
