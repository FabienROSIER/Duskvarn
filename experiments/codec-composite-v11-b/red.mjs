import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import path from 'node:path';import {pathToFileURL} from 'node:url';import {stripTypeScriptTypes} from 'node:module';
const base=process.cwd(),labRoot=process.env.MASSIF_EXACT_ROOT??path.resolve(base,'../duskvarn-massif-lisibilite'),moulinRoot=process.env.MOULIN_V10_ROOT??path.resolve(base,'../duskvarn-lab-moulin-migration');
const get=(root,name)=>import(pathToFileURL(path.join(root,name)).href);
const legacy=await get(base,'src/cloches-session.ts'), privateCore=await get(labRoot,'src/cloches-session.ts'),alpine=await get(labRoot,'src/massif.ts'),world=await get(labRoot,'src/world.ts'),dent=await get(labRoot,'src/dent.ts'),terrain=await get(labRoot,'src/dent-terrain.ts'),combe=await get(labRoot,'src/massif-combe.ts'),migration=await get(moulinRoot,'src/moulin-migration.ts'),moulin=await get(moulinRoot,'src/lab-moulin-relais.ts'),fixture=await get(moulinRoot,'tests/moulin-migration-fixture.ts');
const idle={steer:0,throttle:0},zero={x:0,z:0},sha=x=>createHash('sha256').update(x).digest('hex');
const source=readFileSync(path.join(moulinRoot,'src/lab-moulin-relais.ts'),'utf8');assert.equal(sha(source),'43f6f518a4d799c3490b36b255f9b8132e9e8805f338cf5edef898f548088732');
function paidFresh(){
 const f=fixture.moulinMigrationFixture(),original=migration.prepareMoulinDerivation(f.s,f.saw,f.box,true);assert.ok(original.ok);assert.equal(migration.saveStableMoulin(original.session),original.raw);
 const mill=original.session,pay=JSON.parse(original.raw);assert.equal(f.s.world.bag.bois-mill.cloches.world.bag.bois,2);assert.equal(f.s.world.bag.pierre-mill.cloches.world.bag.pierre,2);const raw=JSON.stringify(pay.prior),core=privateCore.readClochesSession(raw);assert.ok(core,'same world reader');assert.equal(privateCore.saveClochesSession(core),raw,'lossless private reader');
 assert.ok(moulin.validMoulinMachine(core.world,mill.moulin));
 const s=alpine.massifSession(core);mill.cloches=core;assert.equal(s.core.world,mill.cloches.world);
 return {s,mill,f,raw};
}
const nativeWood=({s,mill})=>({bag:s.core.world.bag.bois,crate:s.core.world.buildings.find(b=>b.id===mill.moulin.crateId).crate?.bois??0,rack:mill.moulin.rack,issued:mill.moulin.issued,pending:mill.moulin.job?3:0});
const h=paidFresh();assert.ok(moulin.chargeMoulin(h.mill,12).ok);assert.ok(moulin.setMoulinEnabled(h.mill,true).ok);const start=h.s.core.world.t;alpine.stepMassifSession(h.s,.25,idle);moulin.stepMoulinSession(h.mill,.25,idle);const elapsed=h.s.core.world.t-start;console.log(JSON.stringify({start,elapsed,expected:.25,wood:nativeWood(h)}));assert.ok(Math.abs(elapsed-.25)<1e-8,'native exported APIs advance the same clock twice');