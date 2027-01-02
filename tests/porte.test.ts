import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,canPlace,newWorld,place,restore,serialize,step} from '../src/world.ts';
test('une porte ouverte se conserve, un carnet ancien reste identique',()=>{
 const s=newWorld(42), old=serialize(s);assert.equal(serialize(restore(old)!),old);
 Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
 const p={x:s.player.x+3,z:s.player.z}, bench={x:s.player.x,z:s.player.z-3};
 assert.equal(place(s,'etabli',bench,0).ok,true);assert.equal(canPlace(s,'porte',p,0).ok,true);
 assert.equal(place(s,'porte',p,0).ok,true);
 assert.equal(JSON.parse(serialize(s)).version,6);
 Object.assign(s.player,{x:p.x,z:p.z-1.1});assert.equal(act(s).ok,true);
 assert.equal(restore(serialize(s))?.buildings.find(b=>b.kind==='porte')?.doorOpen,true);
});
test('passage fermé de chaque côté, ouvert traversable puis fermeture depuis l’autre côté',()=>{
 const s=newWorld(42); const p={x:s.player.x+3,z:s.player.z}, bench={x:s.player.x,z:s.player.z-3};
 Object.assign(s.bag,{bois:60,pierre:20,fibre:20});assert.ok(place(s,'etabli',bench,0).ok);
 assert.ok(place(s,'porte',p,0).ok);
 const walk=(z:number)=>{for(let i=0;i<80;i++)step(s,1/60,{x:0,z});};
 for(const dir of [-1,1]){
  Object.assign(s.player,{x:p.x,z:p.z-dir*1.1});walk(dir);
  assert.ok((s.player.z-p.z)*dir<-.3,'fermé, reste du côté initial');
 }
 Object.assign(s.player,{x:p.x,z:p.z-1.1});assert.notEqual(act(s),'voile');assert.ok(s.buildings.at(-1)?.doorOpen);
 Object.assign(s.player,{x:p.x,z:p.z});act(s);assert.ok(s.buildings.at(-1)?.doorOpen,'ne ferme pas sur joueur');
 Object.assign(s.player,{x:p.x,z:p.z-1.1});walk(1);assert.ok(s.player.z>p.z+1);
 Object.assign(s.player,{x:p.x,z:p.z+1.1});act(s);assert.equal(s.buildings.at(-1)?.doorOpen,undefined);
});
test('une porte ne perd pas le volet de voyage v5 et le carnet historique est exact',()=>{
 const raw=readFileSync(new URL('./fixtures/bac-halte-233.v5.json',import.meta.url),'utf8').trim();
 const s=restore(raw)!;
 assert.equal(serialize(s),raw);
 // Le test d’enveloppe injecte uniquement un ouvrage valide, les gestes étant testés séparément.
 Object.assign(s,{serial:s.serial+1});
 s.buildings.push({id:'pose-'+s.serial,kind:'porte',x:s.rack.x,z:s.rack.z,a:0});
 const saved=serialize(s), v=JSON.parse(saved);
 assert.equal(v.version,6); assert.equal(v.baseVersion,5);
 assert.equal(serialize(restore(saved)!),saved);
});

test('porte réellement posée derrière une autre paroi : aucun geste à travers le mur, ouvre après accès',async()=>{
 const W=await import('../src/world.ts');
 // Budget et pose de départ déclarés; tous les ouvrages et gestes qui suivent sont natifs.
 let s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});Object.assign(s.bag,{bois:50,pierre:20,fibre:20});s.axe=true;W.discover(s);
 assert.ok(W.place(s,'etabli',{x:-11.6,z:19.1},0).ok);
 assert.ok(W.place(s,'porte',{x:-9,z:17.4},0).ok);const door=s.buildings.at(-1)!;
 assert.ok(W.place(s,'mur',{x:-9,z:18.5},0).ok);const wall=s.buildings.at(-1)!;
 for(let i=0;i<60;i++)W.step(s,1/60,{x:0,z:-1});
 assert.ok(s.player.z>19&&W.dist(s.player,door)<1.85);
 const raw=W.serialize(s),f=W.footInteraction(s),r=W.act(s);
 assert.equal(typeof r==='string'?r:r.ok,false,JSON.stringify(r));
 assert.match(typeof r==='string'?r:r.why,/paroi/);assert.match(f.hint,/paroi/);assert.equal(W.footActionReady(s,f),false);
 assert.equal(W.serialize(s),raw);assert.equal(door.doorOpen,undefined);
 assert.ok(W.manage(s,wall.id,'remove').ok);assert.equal(W.footInteraction(s).kind,'porte');
 assert.ok(W.act(s).ok);assert.equal(door.doorOpen,true);assert.ok(W.act(s).ok);assert.equal(door.doorOpen,undefined);
 s=W.restore(W.serialize(s))!;assert.equal(W.serialize(W.restore(W.serialize(s))!),W.serialize(s));
});

for(const kind of ['porte','fenetre','mur'] as const)test(`démontage ${kind} : une autre paroi ne peut pas rendre ses matériaux`,async()=>{
 const W=await import('../src/world.ts');const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:0};s.atelier={...W.stock(s),planche:6,corde:4};s.axe=true;W.discover(s);
 assert.ok(W.place(s,'etabli',kind==='porte'?{x:-11.6,z:19.1}:{x:-11,z:19.5},0).ok);
 assert.ok(W.place(s,kind,{x:-9,z:kind==='porte'?17.4:kind==='mur'?16.7:17},0).ok);const target=s.buildings.at(-1)!;
 assert.ok(W.place(s,'mur',{x:-9,z:18.5},0).ok);const barrier=s.buildings.at(-1)!;
 for(let i=0;i<60;i++)W.step(s,1/60,{x:0,z:-1});assert.ok(s.player.z>19&&W.dist(s.player,target)<3.5);
 const raw=W.serialize(s);assert.match(W.paroiActionReason(s,target),/Une paroi bloque/);assert.equal(W.paroiActionReason(s,barrier),'');
 const failure=W.manage(s,target.id,'remove');assert.equal(failure.ok,false);assert.match(failure.why,/Une paroi bloque/);assert.equal(W.serialize(s),raw);
 assert.ok(W.manage(s,barrier.id,'remove').ok);const before={...s.bag},serial=s.serial;assert.equal(W.paroiActionReason(s,target),'');
 assert.ok(W.manage(s,target.id,'remove').ok);assert.equal(s.bag.bois,before.bois+W.costs[kind].bois);assert.equal(s.bag.fibre,before.fibre+W.costs[kind].fibre);assert.equal(s.serial,serial);assert.equal(s.buildings.some(b=>b.id===target.id),false);
 const saved=W.serialize(s);assert.equal(W.serialize(W.restore(saved)!),saved);assert.equal(W.manage(s,target.id,'remove').ok,false);assert.equal(W.serialize(s),saved);
});
